from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from database import get_db
from models import User, StudySession, LearningCheck, RiskAlert
from auth import require_role
from activity import session_out, summarize

router = APIRouter(prefix="/api/teacher", tags=["Teacher"])

# Only logged-in users with the teacher role can use these routes.
teacher_only = require_role("teacher")


def utc_iso(value):
    return value.isoformat() if value else None


def latest_check_for(db: Session, student_id: int):
    return (
        db.query(LearningCheck)
        .filter(LearningCheck.user_id == student_id)
        .order_by(LearningCheck.created_at.desc())
        .first()
    )


def student_summary(student: User, rows: list[StudySession], latest_check) -> dict:
    summary = summarize(rows)
    return {
        "id": student.id,
        "name": student.name,
        "email": student.email,
        "total_sessions": summary["total_sessions"],
        "total_active_minutes": summary["total_active_minutes"],
        "average_difficulty": summary["average_difficulty"] if rows else None,
        "last_active": utc_iso(rows[0].created_at) if rows else None,
        "latest_risk": latest_check.risk_level if latest_check else None,
        "latest_probability": round(latest_check.overload_probability * 100) if latest_check else None,
    }


def alert_out(alert: RiskAlert, student: User | None) -> dict:
    return {
        "id": alert.id,
        "student_id": student.id if student else None,
        "name": student.name if student else "Unknown student",
        "email": student.email if student else "",
        "risk_level": alert.risk_level,
        "probability": round(alert.overload_probability * 100),
        "status": alert.status,
        "created_at": utc_iso(alert.created_at),
        "reviewed_at": utc_iso(alert.reviewed_at),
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
        result.append(student_summary(student, rows, latest_check_for(db, student.id)))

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


@router.get("/alerts")
def list_alerts(
    status: str = Query("open", pattern="^(open|reviewed|all)$"),
    teacher: User = Depends(teacher_only),
    db: Session = Depends(get_db),
):
    query = db.query(RiskAlert, User).outerjoin(User, User.id == RiskAlert.student_id)
    if status != "all":
        query = query.filter(RiskAlert.status == status)

    rows = query.order_by(RiskAlert.created_at.desc()).limit(100).all()
    open_count = db.query(RiskAlert).filter(RiskAlert.status == "open").count()

    return {
        "alerts": [alert_out(alert, student) for alert, student in rows],
        "open_count": open_count,
    }


@router.post("/alerts/{alert_id}/review")
def review_alert(
    alert_id: int,
    teacher: User = Depends(teacher_only),
    db: Session = Depends(get_db),
):
    alert = db.get(RiskAlert, alert_id)
    if alert is None:
        raise HTTPException(status_code=404, detail="Alert not found.")

    alert.status = "reviewed"
    alert.reviewed_at = datetime.utcnow()
    db.commit()

    return alert_out(alert, db.get(User, alert.student_id))