from datetime import datetime

from pydantic import BaseModel, ConfigDict

from backend.app.enums.enums import SyncJobStatus


class SyncJobResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    started_at: datetime
    finished_at: datetime | None
    status: SyncJobStatus
    checked: int
    changed: int
    failed: int
