from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Path, Query, status

from backend.app.api.deps import required_role
from backend.app.enums.enums import Role, SyncJobStatus
from backend.app.exceptions.exceptions import SyncJobNotFound
from backend.app.schemas.sync_job import SyncJobResponse
from backend.app.services.sync_job_service import SyncJobService
from backend.dependencies.dependencies import get_sync_job_service


sync_job_router = APIRouter(
    prefix="/sync-jobs",
    tags=["sync-jobs"],
    dependencies=[Depends(required_role(Role.ADMIN))],
)


@sync_job_router.get("/", response_model=list[SyncJobResponse])
def get_sync_jobs(
    skip: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    job_status: SyncJobStatus | None = Query(default=None, alias="status"),
    started_from: datetime | None = None,
    started_to: datetime | None = None,
    service: SyncJobService = Depends(get_sync_job_service),
):
    if (
        started_from is not None
        and started_to is not None
        and started_from > started_to
    ):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="started_from must be earlier than or equal to started_to",
        )

    return service.get_all(
        skip=skip,
        limit=limit,
        status=job_status,
        started_from=started_from,
        started_to=started_to,
    )


@sync_job_router.get("/{sync_job_id}", response_model=SyncJobResponse)
def get_sync_job(
    sync_job_id: Annotated[int, Path(gt=0)],
    service: SyncJobService = Depends(get_sync_job_service),
):
    try:
        return service.get_by_id(sync_job_id)
    except SyncJobNotFound:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Sync job not found",
        )
