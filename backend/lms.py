import hashlib
import secrets
from datetime import datetime

from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from database import get_db
from models import User, StudySession, LmsKey, LmsEvent
from auth import require_role, get_current_user

router = APIRouter(prefix="/api/lms", tags=["LMS API"])

# Only teachers can create, list and revoke keys.
teacher_only = require_role("teacher")


def hash_key(raw_key: str) -> str:
    return hashlib.sha256(raw_key.encode("utf-8")).hexdigest()


def key_out(key: LmsKey) -> dict:
    return {
        "id": key.id,
        "name": key.name,
        "prefix": key.key_prefix,
        "created_at": key.created_at.isoformat() if key.created_at else None,
        "last_used_at": key.last_used_at.isoformat() if key.last_used_at else None,
        "revoked": key.revoked,
    }


def event_out(event: LmsEvent) -> dict:
    return {
        "id": event.id,
        "platform": event.platform,
        "topic": event.topic,
        "active_minutes": round(event.active_seconds / 60),
        "idle_minutes": round(event.idle_seconds / 60),
        "tab_switches": event.tab_switches,
        "difficulty": event.difficulty,
        "created_at": event.created_at.isoformat(),
    }


class KeyIn(BaseModel):
    name: str = Field(min_length=2, max_length=100)


class LmsEventIn(BaseModel):
    student_email: str = Field(min_length=5, max_length=255)
    topic: str = Field(min_length=2, max_length=100)
    active_seconds: int = Field(ge=0, le=86400)
    idle_seconds: int = Field(ge=0, le=86400)
    tab_switches: int = Field(default=0, ge=0, le=1000)
    difficulty: int = Field(ge=1, le=5)


class LmsBatch(BaseModel):
    events: list[LmsEventIn] = Field(min_length=1, max_length=200)


# ---------- Teacher routes: create, list and revoke keys ----------

@router.post("/keys", status_code=201)
def create_key(
    data: KeyIn,
    teacher: User = Depends(teacher_only),
    db: Session = Depends(get_db),
):
    raw_key = "cgn_" + secrets.token_urlsafe(24)
    key = LmsKey(
        owner_id=teacher.id,
        name=data.name.strip(),
        key_prefix=raw_key[:12],
        key_hash=hash_key(raw_key),
    )
    db.add(key)
    db.commit()
    db.refresh(key)

    # The full key is shown only once. Only its hash is stored.
    return {"key": raw_key, **key_out(key)}


@router.get("/keys")
def list_keys(
    teacher: User = Depends(teacher_only),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(LmsKey)
        .filter(LmsKey.owner_id == teacher.id)
        .order_by(LmsKey.created_at.desc())
        .all()
    )
    return {"keys": [key_out(r) for r in rows]}


@router.post("/keys/{key_id}/revoke")
def revoke_key(
    key_id: int,
    teacher: User = Depends(teacher_only),
    db: Session = Depends(get_db),
):
    key = db.get(LmsKey, key_id)
    if key is None or key.owner_id != teacher.id:
        raise HTTPException(status_code=404, detail="Key not found.")

    key.revoked = True
    db.commit()
    return key_out(key)


# ---------- Student route: the student's own platform activity ----------

@router.get("/me")
def my_platform_activity(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(LmsEvent)
        .filter(LmsEvent.student_id == user.id)
        .order_by(LmsEvent.created_at.desc())
        .limit(50)
        .all()
    )

    return {
        "summary": {
            "events": len(rows),
            "minutes": round(sum(r.active_seconds for r in rows) / 60),
            "platforms": sorted({r.platform for r in rows}),
            "topics": sorted({r.topic for r in rows}),
        },
        "events": [event_out(r) for r in rows],
    }


# ---------- Platform routes: authenticated with the X-API-Key header ----------

def platform_client(
    x_api_key: str | None = Header(default=None, alias="X-API-Key"),
    db: Session = Depends(get_db),
) -> LmsKey:
    if not x_api_key:
        raise HTTPException(status_code=401, detail="Missing X-API-Key header.")

    key = (
        db.query(LmsKey)
        .filter(LmsKey.key_hash == hash_key(x_api_key), LmsKey.revoked.is_(False))
        .first()
    )
    if key is None:
        raise HTTPException(status_code=401, detail="Invalid or revoked API key.")

    key.last_used_at = datetime.utcnow()
    db.commit()
    return key


@router.get("/ping")
def ping(key: LmsKey = Depends(platform_client)):
    return {"ok": True, "key_name": key.name}


@router.post("/events")
def receive_events(
    batch: LmsBatch,
    key: LmsKey = Depends(platform_client),
    db: Session = Depends(get_db),
):
    accepted = 0
    skipped = []

    for index, event in enumerate(batch.events):
        email = event.student_email.lower().strip()
        student = (
            db.query(User)
            .filter(User.email == email, User.role == "student")
            .first()
        )

        if student is None:
            skipped.append({
                "index": index,
                "email": email,
                "reason": "No student account with this email.",
            })
            continue

        # Saved as a study session, so it shows on the dashboard and progress charts.
        db.add(StudySession(
            user_id=student.id,
            topic=event.topic.strip(),
            active_seconds=event.active_seconds,
            idle_seconds=event.idle_seconds,
            tab_switches=event.tab_switches,
            questions_answered=0,
            wrong_answers=0,
            retries=0,
            difficulty=event.difficulty,
        ))

        # Saved again with the platform name, so the student can see where it came from.
        db.add(LmsEvent(
            key_id=key.id,
            student_id=student.id,
            platform=key.name,
            topic=event.topic.strip(),
            active_seconds=event.active_seconds,
            idle_seconds=event.idle_seconds,
            tab_switches=event.tab_switches,
            difficulty=event.difficulty,
        ))
        accepted += 1

    db.commit()
    return {"accepted": accepted, "skipped": skipped}