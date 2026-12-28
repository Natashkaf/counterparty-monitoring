from datetime import datetime, timezone
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, Enum, ForeignKey, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from backend.app.enums.enums import SyncStatus, enum_values
from backend.app.models.base import Base


if TYPE_CHECKING:
    from backend.app.models.counterparty import Counterparty


class CheckRecord(Base):
    __tablename__ = "check_records"

    counterparty_id: Mapped[int] = mapped_column(
        ForeignKey("counterparties.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    inn: Mapped[str] = mapped_column(String(12), nullable=False)
    checked_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False
    )
    result: Mapped[SyncStatus] = mapped_column(
        Enum(SyncStatus, name="check_result", values_callable=enum_values),
        nullable=False,
    )
    source: Mapped[str] = mapped_column(String(100), nullable=False)

    counterparty: Mapped["Counterparty"] = relationship(
        "Counterparty", back_populates="checks"
    )
