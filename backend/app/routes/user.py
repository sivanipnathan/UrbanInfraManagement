from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.user_service import UserService
from app.core.db import SessionLocal
from app.models.user import User
from typing import List

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

router = APIRouter(prefix="/users", tags=["users"])

@router.get("/", response_model=List[dict])
def get_all_users(db: Session = Depends(get_db)):
    users = UserService.get_all_users(db)
    return [{"id": u.id, "username": u.username, "department": u.department, "role": u.role} for u in users]

@router.post("/", response_model=dict)
def create_user(username: str, password: str, department: str, role: str, db: Session = Depends(get_db)):
    user = UserService.add_user(db, username, password, department, role)
    return {"id": user.id, "username": user.username, "department": user.department, "role": user.role}

@router.put("/{user_id}", response_model=dict)
def update_user(user_id: int, username: str = None, password: str = None, department: str = None, role: str = None, db: Session = Depends(get_db)):
    data = {k: v for k, v in {"username": username, "password": password, "department": department, "role": role}.items() if v is not None}
    user = UserService.modify_user(db, user_id, **data)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {"id": user.id, "username": user.username, "department": user.department, "role": user.role}

@router.delete("/{user_id}", response_model=dict)
def delete_user(user_id: int, db: Session = Depends(get_db)):
    success = UserService.delete_user(db, user_id)
    if not success:
        raise HTTPException(status_code=404, detail="User not found")
    return {"detail": "User deleted"}

@router.post("/validate", response_model=dict)
def validate_user(username: str, password: str, db: Session = Depends(get_db)):
    result = UserService.validate_user(db, username, password)
    if isinstance(result, str):
        raise HTTPException(status_code=401, detail=result)
    return {"id": result.id, "username": result.username, "department": result.department, "role": result.role}
