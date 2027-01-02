from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.app.enums.enums import NotificationChannel, Severity
from backend.app.models.notification import Notification
from backend.app.repository.base_repository import BaseRepository


class NotificationRepository(BaseRepository):
    def get_all(
        self,
        user_id: int,
        skip: int,
        limit: int,
        read: bool | None = None,
        severity: Severity | None = None,
        channel: NotificationChannel | None = None,
        counterparty_id: int | None = None,
    ) -> list[Notification]:
        statement = select(Notification).where(Notification.user_id == user_id)

        if read is not None:
            statement = statement.where(Notification.read == read)
        if severity is not None:
            statement = statement.where(Notification.severity == severity)
        if channel is not None:
            statement = statement.where(Notification.channel == channel)
        if counterparty_id is not None:
            statement = statement.where(Notification.counterparty_id == counterparty_id)

        statement = (
            statement
            .order_by(Notification.created_at.desc(), Notification.id.desc())
            .offset(skip)
            .limit(limit)
        )
        return list(self.db.scalars(statement).all())

    def get_by_id(self, notification_id: int, user_id: int) -> Notification | None:
        statement = select(Notification).where(
            Notification.id == notification_id,
            Notification.user_id == user_id,
        )
        return self.db.scalar(statement)
