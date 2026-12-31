from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models import User, StudySession
from auth import require_role
from activity import session_out, summarize

router = APIRouter(prefix="/api/teacher", tags=["Teacher"])

# Only logged-in users with the teacher role can use these routes.
teacher_only = require_role("teacher")


def student_summary(student: User, rows: list[StudySession]) -> dict:
    summary = summarize(rows)
    return {
        "id": student.id,
        "name": student.name,
        "email": student.email,
        "total_sessions": summary["total_sessions"],
        "total_active_minutes": summary["total_active_minutes"],
        "average_difficulty": summary["average_difficulty"] if rows else None,
        "last_active": rows[0].created_at.isoformat() if rows else None,
    }


@router.get("/students")
def list_students(
    teacher: User = Depends(teacher_only),
    db: Session = Depends(get_db),
):
    students = (
        db.query(User)
        .filter(User.role == "student")
        .order_by(User.name)
        .all()
    )

    result = []
    for student in students:
        rows = (
            db.query(StudySession)
            .filter(StudySession.user_id == student.id)
            .order_by(StudySession.created_at.desc())
            .all()
        )
        result.append(student_summary(student, rows))

    return {"students": result, "total": len(result)}


@router.get("/students/{student_id}/sessions")
def student_sessions(
    student_id: int,
    teacher: User = Depends(teacher_only),
    db: Session = Depends(get_db),
):
    student = db.get(User, student_id)
    if student is None or student.role != "student":
        raise HTTPException(status_code=404, detail="Student not found.")

    rows = (
        db.query(StudySession)
        .filter(StudySession.user_id == student.id)
        .order_by(StudySession.created_at.desc())
        .all()
    )

    return {
        "student": {"id": student.id, "name": student.name, "email": student.email},
        "summary": summarize(rows),
        "sessions": [session_out(r) for r in rows[:20]],
    }