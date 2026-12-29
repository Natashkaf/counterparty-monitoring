from datetime import datetime, timezone
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, Enum, ForeignKey, String, Text, Boolean, func, false
from sqlalchemy.orm import Mapped, mapped_column, relationship

from backend.app.enums.enums import enum_values, Severity, NotificationChannel
from backend.app.models.base import Base


if TYPE_CHECKING:
    from backend.app.models.user import User
    from backend.app.models.event import Event
    from backend.app.models.counterparty import Counterparty


class Notification(Base):
    __tablename__ = "notifications"

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    event_id: Mapped[int | None] = mapped_column(
        ForeignKey("events.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    counterparty_id: Mapped[int | None] = mapped_column(
        ForeignKey("counterparties.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    title: Mapped[str] = mapped_column(String(255), nullable=False)
    body: Mapped[str] = mapped_column(Text, nullable=False)
    severity: Mapped[Severity] = mapped_column(
        Enum(Severity, name="notification_severity", values_callable=enum_values),
        nullable=False,
    )
    channel: Mapped[NotificationChannel] = mapped_column(
        Enum(NotificationChannel, name="notification_channel", values_callable=enum_values),
        nullable=False,
        default=NotificationChannel.IN_APP,
    )
    read: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False, server_default=false()
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
    )
    read_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    user: Mapped["User"] = relationship("User", back_populates="notifications")
    event: Mapped["Event | None"] = relationship(
        "Event", back_populates="notifications"
    )
    counterparty: Mapped["Counterparty | None"] = relationship(
        "Counterparty", back_populates="notifications"
    )
