from typing import Annotated, List

from fastapi import APIRouter, Depends, Query, HTTPException
from starlette.status import HTTP_404_NOT_FOUND, HTTP_409_CONFLICT

from backend.app.api.deps import required_role, get_current_user
from backend.app.enums.enums import Role
from backend.app.exceptions.exceptions import TaskIsNotFound, TaskIsAlreadyDone
from backend.app.schemas.task import TaskResponse, TaskCompletedResponse
from backend.app.schemas.user import CurrentUser
from backend.app.services.task_service import TaskService
from backend.dependencies.dependencies import get_task_service

task_router = APIRouter(prefix="/tasks", tags=["Tasks"],
                        dependencies=[Depends(required_role(Role.EMPLOYEE, Role.ADMIN))])

@task_router.get("/", response_model=List[TaskResponse])
def get_all_tasks(task_service: TaskService = Depends(get_task_service),
                  current_user: CurrentUser = Depends(get_current_user),
                  skip: Annotated[int, Query(ge=0)] = 0,
                  limit: Annotated[int, Query(ge=1, le=100)] = 20):
    tasks = task_service.get_all_tasks(skip=skip, limit=limit, current_user=current_user)
    return tasks

@task_router.get("/{task_id}", response_model=TaskResponse)
def get_task(task_id: int,
             current_user: CurrentUser = Depends(get_current_user),
             task_service: TaskService = Depends(get_task_service)):
    try:
        found_task = task_service.get_task_by_id(task_id, current_user=current_user)
    except TaskIsNotFound:
        raise HTTPException(status_code=HTTP_404_NOT_FOUND, detail="Task not found")

    return found_task

@task_router.patch("/{task_id}/complete", response_model=TaskCompletedResponse)
def complete_task(
    task_id: int,
    current_user: CurrentUser = Depends(get_current_user),
    task_service: TaskService = Depends(get_task_service)
):
    try:
        return task_service.complete_task(task_id, current_user)
    except TaskIsNotFound:
        raise HTTPException(HTTP_404_NOT_FOUND, "Task not found")
    except TaskIsAlreadyDone:
        raise HTTPException(
            HTTP_409_CONFLICT,
            "Task is already completed"
        )


@task_router.patch("/{task_id}/reopen", response_model=TaskCompletedResponse)
def reopen_task(
    task_id: int,
    current_user: CurrentUser = Depends(get_current_user),
    task_service: TaskService = Depends(get_task_service)
):
    try:
        return task_service.reopen_task(task_id, current_user)
    except TaskIsNotFound:
        raise HTTPException(HTTP_404_NOT_FOUND, "Task not found")
