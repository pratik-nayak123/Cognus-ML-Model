from collections import defaultdict
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from database import get_db
from models import User, StudySession
from auth import get_current_user

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])


@router.get("/progress")
def progress(
    days: int = Query(14, ge=7, le=90),
    tz_offset: int = Query(0, ge=-840, le=840),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # tz_offset is the browser's getTimezoneOffset() value, so each day matches the student's local date.
    local_now = datetime.utcnow() - timedelta(minutes=tz_offset)
    start_day = local_now.date() - timedelta(days=days - 1)
    window_start_utc = datetime.combine(start_day, datetime.min.time()) + timedelta(minutes=tz_offset)

    rows = (
        db.query(StudySession)
        .filter(
            StudySession.user_id == user.id,
            StudySession.created_at >= window_start_utc,
        )
        .order_by(StudySession.created_at)
        .all()
    )

    minutes_by_day = defaultdict(float)
    difficulty_by_day = defaultdict(list)
    topic_minutes = defaultdict(float)
    topic_scores = defaultdict(list)
    topic_names = {}
    active_total = 0
    idle_total = 0

    for r in rows:
        local_day = (r.created_at - timedelta(minutes=tz_offset)).date()
        key = r.topic.strip().lower()
        topic_names.setdefault(key, r.topic.strip())

        minutes_by_day[local_day] += r.active_seconds / 60
        difficulty_by_day[local_day].append(r.difficulty)

        topic_minutes[key] += r.active_seconds / 60
        topic_scores[key].append(r.difficulty)

        active_total += r.active_seconds
        idle_total += r.idle_seconds

    # One entry per day in the range, so charts have no gaps in the timeline.
    labels, minutes, difficulty = [], [], []
    for i in range(days):
        day = start_day + timedelta(days=i)
        labels.append(day.strftime("%d %b"))
        minutes.append(round(minutes_by_day.get(day, 0), 1))
        scores = difficulty_by_day.get(day)
        difficulty.append(round(sum(scores) / len(scores), 1) if scores else None)

    all_topics = []
    for key, mins in topic_minutes.items():
        scores = topic_scores[key]
        all_topics.append({
            "topic": topic_names[key],
            "minutes": round(mins, 1),
            "avg_difficulty": round(sum(scores) / len(scores), 1),
        })

    top_topics = sorted(all_topics, key=lambda t: t["minutes"], reverse=True)[:6]
    struggling = sorted(
        [t for t in all_topics if t["avg_difficulty"] >= 4],
        key=lambda t: (t["avg_difficulty"], t["minutes"]),
        reverse=True,
    )[:3]

    all_scores = [r.difficulty for r in rows]
    total_seconds = active_total + idle_total

    return {
        "days": days,
        "totals": {
            "sessions": len(rows),
            "minutes": round(active_total / 60),
            "avg_difficulty": round(sum(all_scores) / len(all_scores), 1) if all_scores else None,
            "idle_percent": round(idle_total / total_seconds * 100) if total_seconds else 0,
        },
        "series": {
            "labels": labels,
            "minutes": minutes,
            "difficulty": difficulty,
        },
        "topics": top_topics,
        "struggling": struggling,
    }