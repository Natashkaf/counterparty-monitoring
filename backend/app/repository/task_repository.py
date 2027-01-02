from typing import List
from sqlalchemy import select
from backend.app.models import Task
from backend.app.repository.base_repository import BaseRepository


class TaskRepository(BaseRepository):
    def get_all(self, skip: int, limit: int) -> List[Task]:
        tasks = self.db.scalars(select(Task).offset(skip).limit(limit)).all()
        return list(tasks)

    def get_by_id(self, task_id: int) -> Task | None:
        found_task = self.db.scalar(select(Task).where(Task.id == task_id))
        return found_task

    def get_by_user(self, user_id: int, skip: int, limit: int) -> List[Task]:
        tasks = self.db.scalars(
            select(Task)
            .where(Task.user_id == user_id)
            .offset(skip)
            .limit(limit)
        ).all()

        return list(tasks)
