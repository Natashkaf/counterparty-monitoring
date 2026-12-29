from sqlalchemy import select
from sqlalchemy.orm import Session
from backend.app.enums.enums import Role
from backend.app.models import User


class AuthRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_user_by_email(self, email: str) -> User | None:
        return self.db.scalar(select(User).where(User.email == email))

    def create_user(self, full_name: str, password_hash: str, email: str, role: Role = Role.EMPLOYEE) -> User:
        new_user = User(full_name=full_name, email=email, role=role, password_hash=password_hash)
        self.db.add(new_user)
        return new_user