from datetime import datetime

from sqlalchemy.orm import Session

from backend.app.enums.enums import SyncJobStatus
from backend.app.exceptions.exceptions import SyncJobNotFound
from backend.app.repository.sync_job_repository import SyncJobRepository
from backend.app.schemas.sync_job import SyncJobResponse


class SyncJobService:
    def __init__(self, db: Session):
        self.db = db
        self.sync_job_repository = SyncJobRepository(db)

    def get_all(
        self,
        skip: int,
        limit: int,
        status: SyncJobStatus | None = None,
        started_from: datetime | None = None,
        started_to: datetime | None = None,
    ) -> list[SyncJobResponse]:
        jobs = self.sync_job_repository.get_all(
            skip=skip,
            limit=limit,
            status=status,
            started_from=started_from,
            started_to=started_to,
        )
        return [SyncJobResponse.model_validate(job) for job in jobs]

    def get_by_id(self, sync_job_id: int) -> SyncJobResponse:
        job = self.sync_job_repository.get_by_id(sync_job_id)

        if job is None:
            raise SyncJobNotFound("Sync job not found")

        return SyncJobResponse.model_validate(job)
