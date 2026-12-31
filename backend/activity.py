from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field, model_validator
from sqlalchemy.orm import Session

from database import get_db
from models import User, StudySession
from auth import get_current_user

router = APIRouter(prefix="/api/activity", tags=["Activity"])


class SessionIn(BaseModel):
    topic: str = Field(min_length=2, max_length=100)
    active_seconds: int = Field(ge=0, le=86400)
    idle_seconds: int = Field(ge=0, le=86400)
    tab_switches: int = Field(ge=0, le=1000)
    questions_answered: int = Field(ge=0, le=100)
    wrong_answers: int = Field(ge=0, le=100)
    retries: int = Field(ge=0, le=500)
    difficulty: int = Field(ge=1, le=5)

    @model_validator(mode="after")
    def check_counts(self):
        if self.wrong_answers > self.questions_answered:
            raise ValueError("Wrong answers cannot be more than questions answered.")
        return self


def session_out(s: StudySession) -> dict:
    total_time = s.active_seconds + s.idle_seconds
    accuracy = 0
    if s.questions_answered > 0:
        accuracy = round((s.questions_answered - s.wrong_answers) / s.questions_answered * 100)

    return {
        "id": s.id,
        "topic": s.topic,
        "active_seconds": s.active_seconds,
        "idle_seconds": s.idle_seconds,
        "idle_ratio": round(s.idle_seconds / total_time, 2) if total_time else 0,
        "tab_switches": s.tab_switches,
        "questions_answered": s.questions_answered,
        "wrong_answers": s.wrong_answers,
        "accuracy": accuracy,
        "retries": s.retries,
        "difficulty": s.difficulty,
        "created_at": s.created_at.isoformat(),
    }


def summarize(rows: list[StudySession]) -> dict:
    if not rows:
        return {
            "total_sessions": 0,
            "total_active_minutes": 0,
            "average_accuracy": 0,
            "average_difficulty": 0,
        }

    answered = [r for r in rows if r.questions_answered > 0]
    accuracies = [session_out(r)["accuracy"] for r in answered]

    return {
        "total_sessions": len(rows),
        "total_active_minutes": round(sum(r.active_seconds for r in rows) / 60),
        "average_accuracy": round(sum(accuracies) / len(accuracies)) if accuracies else 0,
        "average_difficulty": round(sum(r.difficulty for r in rows) / len(rows), 1),
    }


@router.post("/sessions", status_code=201)
def save_session(
    data: SessionIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    session = StudySession(
        user_id=user.id,
        topic=data.topic.strip(),
        active_seconds=data.active_seconds,
        idle_seconds=data.idle_seconds,
        tab_switches=data.tab_switches,
        questions_answered=data.questions_answered,
        wrong_answers=data.wrong_answers,
        retries=data.retries,
        difficulty=data.difficulty,
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return session_out(session)


@router.get("/sessions/me")
def my_sessions(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(StudySession)
        .filter(StudySession.user_id == user.id)
        .order_by(StudySession.created_at.desc())
        .limit(50)
        .all()
    )
    return {
        "sessions": [session_out(r) for r in rows],
        "summary": summarize(rows),
    }