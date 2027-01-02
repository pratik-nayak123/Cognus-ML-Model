from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, Float, Boolean
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False, default="student")
    created_at = Column(DateTime, default=datetime.utcnow)


class StudySession(Base):
    __tablename__ = "study_sessions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    topic = Column(String(100), nullable=False)
    active_seconds = Column(Integer, nullable=False)
    idle_seconds = Column(Integer, nullable=False)
    tab_switches = Column(Integer, nullable=False)
    questions_answered = Column(Integer, nullable=False)
    wrong_answers = Column(Integer, nullable=False)
    retries = Column(Integer, nullable=False)
    difficulty = Column(Integer, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class Feedback(Base):
    __tablename__ = "feedback"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    category = Column(String(20), nullable=False)
    rating = Column(Integer, nullable=False)
    message = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class LearningCheck(Base):
    __tablename__ = "learning_checks"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    risk_level = Column(String(10), nullable=False)
    overload_probability = Column(Float, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class RiskAlert(Base):
    __tablename__ = "risk_alerts"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    risk_level = Column(String(10), nullable=False)
    overload_probability = Column(Float, nullable=False)
    status = Column(String(10), nullable=False, default="open", index=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow)
    reviewed_at = Column(DateTime, nullable=True)


class LmsKey(Base):
    __tablename__ = "lms_keys"

    id = Column(Integer, primary_key=True, index=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    name = Column(String(100), nullable=False)
    key_prefix = Column(String(12), nullable=False)
    key_hash = Column(String(64), nullable=False, unique=True, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    last_used_at = Column(DateTime, nullable=True)
    revoked = Column(Boolean, nullable=False, default=False)


class LmsEvent(Base):
    __tablename__ = "lms_events"

    id = Column(Integer, primary_key=True, index=True)
    key_id = Column(Integer, ForeignKey("lms_keys.id"), nullable=False, index=True)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    platform = Column(String(100), nullable=False)
    topic = Column(String(100), nullable=False)
    active_seconds = Column(Integer, nullable=False)
    idle_seconds = Column(Integer, nullable=False)
    tab_switches = Column(Integer, nullable=False)
    difficulty = Column(Integer, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)