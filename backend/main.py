from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from database import Base, engine, get_db
from models import User
from auth import hash_password, verify_password, create_token, get_current_user
from activity import router as activity_router
from feedback import router as feedback_router
from analytics import router as analytics_router
from teacher import router as teacher_router
from ai_routes import router as ai_router
from lms import router as lms_router

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Cognus API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(activity_router)
app.include_router(feedback_router)
app.include_router(analytics_router)
app.include_router(teacher_router)
app.include_router(ai_router)
app.include_router(lms_router)


class SignUpRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: str = Field(min_length=5, max_length=255)
    password: str = Field(min_length=6, max_length=72)
    role: str = Field(pattern="^(student|teacher)$")


class LoginRequest(BaseModel):
    email: str
    password: str


def user_out(user: User) -> dict:
    return {"id": user.id, "name": user.name, "email": user.email, "role": user.role}


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/auth/signup", status_code=201)
def signup(data: SignUpRequest, db: Session = Depends(get_db)):
    email = data.email.lower().strip()
    if "@" not in email:
        raise HTTPException(status_code=400, detail="Enter a valid email address.")
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(status_code=409, detail="This email is already registered. Try logging in.")

    user = User(
        name=data.name.strip(),
        email=email,
        password_hash=hash_password(data.password),
        role=data.role,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    return {"access_token": create_token(user), "token_type": "bearer", "user": user_out(user)}


@app.post("/api/auth/login")
def login(data: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email.lower().strip()).first()
    if user is None or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Wrong email or password.")

    return {"access_token": create_token(user), "token_type": "bearer", "user": user_out(user)}


@app.get("/api/auth/me")
def me(user: User = Depends(get_current_user)):
    return user_out(user)