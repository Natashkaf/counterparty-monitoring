from sqlalchemy.orm import Session
from backend.app.enums.enums import Role
from backend.app.exceptions.exceptions import UserNotFound, NotEnoughAdmins
from backend.app.repository.user_repository import UserRepository
from backend.app.schemas.user import UserResponse
from typing import List

class AdminService:
    def __init__(self, db: Session):
        self.db = db
        self.user_repository = UserRepository(db)

    def get_users(self, skip: int, limit: int) -> List[UserResponse]:
        users = self.user_repository.get_all_users(skip, limit)
        return [UserResponse.model_validate(user) for user in users]

    def change_role(self, user_id: int, new_role: Role) -> UserResponse:
        user = self.user_repository.get_user_by_id(user_id)

        if user is None:
            raise UserNotFound("User with that id not found")

        if user.role == Role.ADMIN and new_role != Role.ADMIN:
            active_admins = self.user_repository.count_active_admins()

            if active_admins <= 1:
                raise NotEnoughAdmins("Cannot demote the last active administrator")

        user.role = new_role

        try:
            self.db.commit()
            self.db.refresh(user)
        except Exception:
            self.db.rollback()
            raise

        return UserResponse.model_validate(user)

    def change_active(self, user_id: int, new_active: bool) -> UserResponse:
        user = self.user_repository.get_user_by_id(user_id)

        if user is None:
            raise UserNotFound("User with that id not found")

        if (
                user.role == Role.ADMIN
                and user.active
                and not new_active
        ):
            active_admins = self.user_repository.count_active_admins()

            if active_admins <= 1:
                raise NotEnoughAdmins(
                    "Cannot deactivate the last active administrator"
                )

        user.active = new_active

        try:
            self.db.commit()
            self.db.refresh(user)
        except Exception:
            self.db.rollback()
            raise

        return UserResponse.model_validate(user)