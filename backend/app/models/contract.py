from datetime import datetime, timezone, date
from typing import TYPE_CHECKING

from sqlalchemy import Date, DateTime, ForeignKey, String, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from backend.app.models.base import Base

if TYPE_CHECKING:
    from backend.app.models.user import User
    from backend.app.models.counterparty import Counterparty
    from backend.app.models.event import Event


class Contract(Base):
    __tablename__ = "contracts"
    __table_args__ = (
        UniqueConstraint("counterparty_id", "number", name="uq_contract_counterparty_number"),
    )

    number: Mapped[str] = mapped_column(String(64), nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)

    counterparty_id: Mapped[int] = mapped_column(
        ForeignKey("counterparties.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    owner_user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    uploaded_at: Mapped[date] = mapped_column(
        Date, nullable=False, default=lambda: datetime.now(timezone.utc).date()
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
    )

    counterparty: Mapped["Counterparty"] = relationship(
        "Counterparty", back_populates="contracts"
    )
    owner: Mapped["User"] = relationship(
        "User", back_populates="contracts"
    )
    events: Mapped[list["Event"]] = relationship(
        "Event", back_populates="contract"
    )
