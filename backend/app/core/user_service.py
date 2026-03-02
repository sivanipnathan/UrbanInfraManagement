from sqlalchemy.orm import Session
from app.models.user import User

class UserService:
    @staticmethod
    def add_user(db: Session, username: str, password: str, department: str, role: str):
        user = User(username=username, password=password, department=department, role=role)
        db.add(user)
        db.commit()
        db.refresh(user)
        return user

    @staticmethod
    def modify_user(db: Session, user_id: int, **kwargs):
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            return None
        for key, value in kwargs.items():
            if hasattr(user, key):
                setattr(user, key, value)
        db.commit()
        db.refresh(user)
        return user

    @staticmethod
    def delete_user(db: Session, user_id: int):
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            return False
        db.delete(user)
        db.commit()
        return True

    @staticmethod
    def get_all_users(db: Session):
        return db.query(User).all()

    @staticmethod
    def validate_user(db: Session, username: str, password: str):
        user = db.query(User).filter(User.username == username, User.password == password).first()
        if user:
            return user
        return "Invalid username or password"
