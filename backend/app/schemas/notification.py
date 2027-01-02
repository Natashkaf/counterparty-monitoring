from datetime import datetime

from pydantic import BaseModel, ConfigDict

from backend.app.enums.enums import NotificationChannel, Severity


class NotificationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    event_id: int | None
    counterparty_id: int | None
    title: str
    body: str
    severity: Severity
    channel: NotificationChannel
    read: bool
    created_at: datetime
    read_at: datetime | None
