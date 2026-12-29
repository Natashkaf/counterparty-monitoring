from datetime import datetime, timezone
from typing import TYPE_CHECKING

from sqlalchemy import Boolean, DateTime, Enum, ForeignKey, String, Text, func, false
from sqlalchemy.orm import Mapped, mapped_column, relationship

from backend.app.enums.enums import enum_values, Severity
from backend.app.models.base import Base


if TYPE_CHECKING:
    from backend.app.models.counterparty import Counterparty
    from backend.app.models.contract import Contract
    from backend.app.models.notification import Notification


class Event(Base):
    __tablename__ = "events"

    contract_id: Mapped[int] = mapped_column(
        ForeignKey("contracts.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    counterparty_id: Mapped[int] = mapped_column(
        ForeignKey("counterparties.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )

    field: Mapped[str] = mapped_column(String(100), nullable=False)
    field_label: Mapped[str] = mapped_column(String(255), nullable=False)
    old_value: Mapped[str] = mapped_column(Text, nullable=False)
    new_value: Mapped[str] = mapped_column(Text, nullable=False)

    severity: Mapped[Severity] = mapped_column(
        Enum(Severity, name="event_severity", values_callable=enum_values),
        nullable=False,
    )
    detected_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
    )
    llm_text: Mapped[str] = mapped_column(Text, nullable=False)
    llm_hint: Mapped[str | None] = mapped_column(Text, nullable=True)
    acknowledged: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False, server_default=false()
    )

    contract: Mapped["Contract"] = relationship("Contract", back_populates="events")
    counterparty: Mapped["Counterparty"] = relationship(
        "Counterparty", back_populates="events"
    )
    notifications: Mapped[list["Notification"]] = relationship(
        "Notification", back_populates="event"
    )
