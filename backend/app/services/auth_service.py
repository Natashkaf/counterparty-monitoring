from typing import Any

from sqlalchemy.orm import Session
from sqlalchemy.sql.functions import current_user

from backend.app.core.security import hash_password, verify_password, create_access_token
from backend.app.exceptions.exceptions import UserAlreadyExists, UserInactive, InvalidCredentials
from backend.app.repository.auth_repository import AuthRepository
from backend.app.schemas.token import Token
from backend.app.schemas.user import UserResponse, UserCreate, UserLogin


class AuthService:
    def __init__(self, db: Session):
        self.db = db
        self.auth_repository = AuthRepository(db)

    def register(self, user: UserCreate) -> UserResponse:
        existing_user = self.auth_repository.get_user_by_email(user.email)
        if existing_user:
            raise UserAlreadyExists("Email already registered")

        password_hash = hash_password(user.password)
        new_user = self.auth_repository.create_user(
            **{
                **user.model_dump(exclude={"password"}),
                "password_hash": password_hash,
            }
        )
        try:
            self.db.commit()
            self.db.refresh(new_user)
        except Exception:
            self.db.rollback()
            raise

        return UserResponse.model_validate(new_user)

    def login(self, user: UserLogin) -> Token:
        found_user = self.auth_repository.get_user_by_email(user.email)
        if found_user is None:
            raise InvalidCredentials("Wrong email")
        if not found_user.active:
            raise UserInactive("User is not active")

        if not verify_password(user.password, found_user.password_hash):
            raise InvalidCredentials("Wrong password")

        access_token = create_access_token(found_user.id)
        return Token(access_token=access_token)

