from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from database import get_db
from models import User, Feedback
from auth import get_current_user

router = APIRouter(prefix="/api/feedback", tags=["Feedback"])


class FeedbackIn(BaseModel):
    category: str = Field(pattern="^(general|bug|idea)$")
    rating: int = Field(ge=1, le=5)
    message: str = Field(min_length=1, max_length=1000)


def feedback_out(item: Feedback) -> dict:
    return {
        "id": item.id,
        "category": item.category,
        "rating": item.rating,
        "message": item.message,
        "created_at": item.created_at.isoformat(),
    }


@router.post("", status_code=201)
def submit_feedback(
    data: FeedbackIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    message = data.message.strip()
    if len(message) < 5:
        raise HTTPException(status_code=400, detail="Please write at least 5 characters.")

    item = Feedback(
        user_id=user.id,
        category=data.category,
        rating=data.rating,
        message=message,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return feedback_out(item)


@router.get("/me")
def my_feedback(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(Feedback)
        .filter(Feedback.user_id == user.id)
        .order_by(Feedback.created_at.desc())
        .limit(50)
        .all()
    )
    return {"items": [feedback_out(r) for r in rows], "total": len(rows)}