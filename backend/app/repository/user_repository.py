from sqlalchemy import select, func

from backend.app.enums.enums import Role
from backend.app.models import User
from backend.app.repository.base_repository import BaseRepository


class UserRepository(BaseRepository):
    def get_all_users(self, skip: int, limit: int) -> list[User]:
        users = self.db.scalars(select(User).order_by(User.id).offset(skip).limit(limit)).all()
        return list(users)

    def get_user_by_id(self, user_id: int) -> User | None:
        user = self.db.scalar(select(User).where(User.id == user_id))
        return user

    def count_active_admins(self) -> int:
        count = self.db.scalar(
            select(func.count())
            .select_from(User)
            .where(
                User.active.is_(True),
                User.role == Role.ADMIN
            )
        )
        return count or 0
