from datetime import datetime, timezone, date
from typing import TYPE_CHECKING

from sqlalchemy import Date, DateTime, Enum, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from backend.app.enums.enums import EntityType, enum_values, CounterpartyStatus, SyncStatus
from backend.app.models.base import Base


if TYPE_CHECKING:
    from backend.app.models.contract import Contract
    from backend.app.models.event import Event
    from backend.app.models.notification import Notification
    from backend.app.models.check_record import CheckRecord


class Counterparty(Base):
    __tablename__ = "counterparties"

    entity_type: Mapped[EntityType] = mapped_column(
        Enum(EntityType, name="entity_type", values_callable=enum_values),
        nullable=False,
    )
    inn: Mapped[str] = mapped_column(String(12), nullable=False, unique=True, index=True)
    ogrn: Mapped[str | None] = mapped_column(String(15), nullable=True, unique=True)
    kpp: Mapped[str | None] = mapped_column(String(9), nullable=True)

    name: Mapped[str] = mapped_column(String(255), nullable=False)
    short_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    legal_address: Mapped[str | None] = mapped_column(Text, nullable=True)
    director: Mapped[str | None] = mapped_column(String(255), nullable=True)

    status: Mapped[CounterpartyStatus] = mapped_column(
        Enum(CounterpartyStatus, name="counterparty_status", values_callable=enum_values),
        nullable=False,
    )
    status_date: Mapped[date | None] = mapped_column(Date, nullable=True)

    last_sync_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    last_reconciled_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    sync_status: Mapped[SyncStatus] = mapped_column(
        Enum(SyncStatus, name="sync_status", values_callable=enum_values),
        nullable=False,
        default=SyncStatus.OK,
    )
    llm_hint: Mapped[str | None] = mapped_column(Text, nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
    )

    contracts: Mapped[list["Contract"]] = relationship(
        "Contract", back_populates="counterparty"
    )
    events: Mapped[list["Event"]] = relationship(
        "Event", back_populates="counterparty"
    )
    notifications: Mapped[list["Notification"]] = relationship(
        "Notification", back_populates="counterparty"
    )
    checks: Mapped[list["CheckRecord"]] = relationship(
        "CheckRecord", back_populates="counterparty"
    )
