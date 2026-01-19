from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.core.security import hash_password, verify_password, create_access_token
from app.repositories.user_repository import UserRepository
from app.core.deps import get_db

router = APIRouter(prefix="/api/auth", tags=["auth"])

class RegisterRequest(BaseModel):
    login: str
    password: str


class LoginRequest(BaseModel):
    login: str
    password: str


@router.post("/register")
def register(request: RegisterRequest, db=Depends(get_db)):
    repo = UserRepository(db)

    if repo.get_by_login(request.login):
        raise HTTPException(400, "User already exists")

    user = repo.create(request.login, hash_password(request.password))
    return {"id": user.user_id}


@router.post("/login")
def login(request: LoginRequest, db=Depends(get_db)):
    repo = UserRepository(db)
    user = repo.get_by_login(request.login)

    if not user or not verify_password(request.password, user.password):
        raise HTTPException(401, "Invalid credentials")

    token = create_access_token({"sub": str(user.user_id)})
    return {"access_token": token}