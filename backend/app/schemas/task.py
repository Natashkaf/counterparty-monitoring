from datetime import date, datetime

from pydantic import BaseModel, ConfigDict


class BaseTask(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class TaskResponse(BaseTask):
    id: int
    title: str
    due_at: date
    related_path: str
    done: bool
    created_at: datetime
    completed_at: datetime | None


class TaskCompletedResponse(BaseTask):
    done: bool
