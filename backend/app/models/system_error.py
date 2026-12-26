from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, String, Text, func, false
from sqlalchemy.orm import Mapped, mapped_column

from backend.app.models.base import Base


class SystemError(Base):
    __tablename__ = "system_errors"

    at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
    )
    source: Mapped[str] = mapped_column(String(100), nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    resolved: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False, server_default=false()
    )
    resolved_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
