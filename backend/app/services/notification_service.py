from datetime import datetime, timezone

from sqlalchemy.orm import Session

from backend.app.enums.enums import NotificationChannel, Severity
from backend.app.exceptions.exceptions import NotificationNotFound
from backend.app.models.notification import Notification
from backend.app.repository.notification_repository import NotificationRepository
from backend.app.schemas.notification import NotificationResponse


class NotificationService:
    def __init__(self, db: Session):
        self.db = db
        self.notification_repository = NotificationRepository(db)

    def get_all(
        self,
        user_id: int,
        skip: int,
        limit: int,
        read: bool | None = None,
        severity: Severity | None = None,
        channel: NotificationChannel | None = None,
        counterparty_id: int | None = None,
    ) -> list[NotificationResponse]:
        notifications = self.notification_repository.get_all(
            user_id=user_id,
            skip=skip,
            limit=limit,
            read=read,
            severity=severity,
            channel=channel,
            counterparty_id=counterparty_id,
        )
        return [
            NotificationResponse.model_validate(notification)
            for notification in notifications
        ]

    def get_by_id(self, notification_id: int, user_id: int) -> NotificationResponse:
        notification = self._get_owned_notification(notification_id, user_id)
        return NotificationResponse.model_validate(notification)

    def mark_as_read(
        self, notification_id: int, user_id: int
    ) -> NotificationResponse:
        notification = self._get_owned_notification(notification_id, user_id)

        # Idempotent: repeating the request does not change read_at.
        if not notification.read:
            notification.read = True
            notification.read_at = datetime.now(timezone.utc)
            try:
                self.db.commit()
                self.db.refresh(notification)
            except Exception:
                self.db.rollback()
                raise

        return NotificationResponse.model_validate(notification)

    def _get_owned_notification(
        self, notification_id: int, user_id: int
    ) -> Notification:
        notification = self.notification_repository.get_by_id(
            notification_id=notification_id,
            user_id=user_id,
        )
        if notification is None:
            raise NotificationNotFound("Notification not found")
        return notification
