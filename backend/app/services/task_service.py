from datetime import datetime, timezone

from sqlalchemy.orm import Session
from backend.app.enums.enums import Role
from backend.app.exceptions.exceptions import TaskIsNotFound, TaskIsAlreadyDone
from backend.app.repository.task_repository import TaskRepository
from backend.app.schemas.task import TaskResponse, TaskCompletedResponse
from backend.app.schemas.user import CurrentUser


class TaskService:
    def __init__(self, db: Session):
        self.db = db
        self.task_repository = TaskRepository(db)

    def _check_task_access(self, task, current_user: CurrentUser):
        if current_user.role != Role.ADMIN and task.user_id != current_user.id:
            raise TaskIsNotFound("Task not found")

    def get_all_tasks(
            self,
            current_user: CurrentUser,
            skip: int,
            limit: int
    ):
        if current_user.role == Role.ADMIN:
            tasks = self.task_repository.get_all(skip, limit)
        else:
            tasks = self.task_repository.get_by_user(
                current_user.id,
                skip,
                limit
            )

        return [TaskResponse.model_validate(task) for task in tasks]

    def get_task_by_id(self, task_id: int, current_user: CurrentUser):
        task = self.task_repository.get_by_id(task_id)

        if task is None:
            raise TaskIsNotFound("Task not found")

        self._check_task_access(task, current_user)

        return TaskResponse.model_validate(task)


    def complete_task(
            self,
            task_id: int,
            current_user: CurrentUser
    ) -> TaskCompletedResponse:
        task = self.task_repository.get_by_id(task_id)

        if task is None:
            raise TaskIsNotFound("Task not found")

        self._check_task_access(task, current_user)

        if task.done:
            raise TaskIsAlreadyDone("Task already done")

        task.done = True
        task.completed_at = datetime.now(timezone.utc)

        try:
            self.db.commit()
            self.db.refresh(task)
        except Exception:
            self.db.rollback()
            raise

        return TaskCompletedResponse.model_validate(task)

    def reopen_task(
            self,
            task_id: int,
            current_user: CurrentUser
    ) -> TaskCompletedResponse:
        task = self.task_repository.get_by_id(task_id)

        if task is None:
            raise TaskIsNotFound("Task not found")

        self._check_task_access(task, current_user)

        if not task.done:
            return TaskCompletedResponse.model_validate(task)

        task.done = False
        task.completed_at = None

        try:
            self.db.commit()
            self.db.refresh(task)
        except Exception:
            self.db.rollback()
            raise

        return TaskCompletedResponse.model_validate(task)