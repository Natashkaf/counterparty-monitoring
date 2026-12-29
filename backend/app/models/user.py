from datetime import datetime, timezone
from typing import TYPE_CHECKING

from sqlalchemy import Boolean, DateTime, Enum, String, func, true
from sqlalchemy.orm import Mapped, mapped_column, relationship

from backend.app.enums.enums import Role, enum_values
from backend.app.models.base import Base


if TYPE_CHECKING:
    from backend.app.models.contract import Contract
    from backend.app.models.task import Task
    from backend.app.models.notification import Notification
    from backend.app.models.upload_batch import UploadBatch


class User(Base):
    __tablename__ = "users"

    full_name: Mapped[str] = mapped_column(String(255), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False, unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[Role] = mapped_column(
        Enum(Role, name="user_role", values_callable=enum_values),
        nullable=False,
    )
    active: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=True, server_default=true()
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
    )

    contracts: Mapped[list["Contract"]] = relationship(
        "Contract", back_populates="owner"
    )
    tasks: Mapped[list["Task"]] = relationship(
        "Task", back_populates="user"
    )
    notifications: Mapped[list["Notification"]] = relationship(
        "Notification", back_populates="user"
    )
    uploads: Mapped[list["UploadBatch"]] = relationship(
        "UploadBatch", back_populates="uploaded_by_user"
    )
