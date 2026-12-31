import sys
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, field_validator
from sqlalchemy.orm import Session

from database import get_db
from models import User, LearningCheck
from auth import get_current_user

# The AI code lives in the Cognus-AI folder at the repository root.
AI_DIR = Path(__file__).resolve().parents[1] / "Cognus-AI"
if str(AI_DIR) not in sys.path:
    sys.path.insert(0, str(AI_DIR))

from cognus_ai import analyze_student  # noqa: E402

router = APIRouter(prefix="/api/learning", tags=["Learning check"])

FEATURE_NAMES = [
    "STUDY_HOURS",
    "LEARNING_MATERIALS",
    "PENDING_TASKS",
    "LEARNING_DIFFICULTY",
    "MENTAL_EFFORT",
    "DAILY_STRESS",
    "PRIORITIZATION_DIFFICULTY",
]


class CheckIn(BaseModel):
    STUDY_HOURS: float = Field(ge=0, le=12)
    LEARNING_MATERIALS: float = Field(ge=0, le=20)
    PENDING_TASKS: float = Field(ge=0, le=15)
    LEARNING_DIFFICULTY: float = Field(ge=1, le=5)
    MENTAL_EFFORT: float = Field(ge=1, le=5)
    DAILY_STRESS: float = Field(ge=1, le=5)
    PRIORITIZATION_DIFFICULTY: float = Field(ge=1, le=5)
    study_material: str = Field(default="", max_length=20000)
    topics: list[str] = Field(default_factory=list, max_length=10)

    @field_validator("topics")
    @classmethod
    def clean_topics(cls, value: list[str]) -> list[str]:
        cleaned = [topic.strip() for topic in value if topic and topic.strip()]
        for topic in cleaned:
            if len(topic) > 60:
                raise ValueError("Each topic must be 60 characters or less.")
        return cleaned


def history_out(item: LearningCheck) -> dict:
    return {
        "id": item.id,
        "risk_level": item.risk_level,
        "overload_probability": item.overload_probability,
        "created_at": item.created_at.isoformat(),
    }


@router.post("/check")
def run_check(
    data: CheckIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    student = {name: float(getattr(data, name)) for name in FEATURE_NAMES}

    try:
        result = analyze_student(student, data.study_material, data.topics)
    except (ValueError, TypeError) as error:
        raise HTTPException(status_code=400, detail=str(error))
    except FileNotFoundError as error:
        raise HTTPException(
            status_code=500,
            detail="The overload model file is missing on the server.",
        ) from error

    record = LearningCheck(
        user_id=user.id,
        risk_level=result["risk_level"],
        overload_probability=result["overload_probability"],
    )
    db.add(record)
    db.commit()

    return {
        "risk_level": result["risk_level"],
        "overload_probability": result["overload_probability"],
        "next_steps": result["next_steps"],
        "recommendations": result["recommendations"],
        "sections": result["sections"],
        "topic_resources": result["topic_resources"],
    }


@router.get("/history")
def check_history(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(LearningCheck)
        .filter(LearningCheck.user_id == user.id)
        .order_by(LearningCheck.created_at.desc())
        .limit(10)
        .all()
    )
    return {"items": [history_out(r) for r in rows]}