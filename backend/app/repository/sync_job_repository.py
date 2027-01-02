from datetime import datetime

from sqlalchemy import select

from backend.app.enums.enums import SyncJobStatus
from backend.app.models.sync_job import SyncJob
from backend.app.repository.base_repository import BaseRepository


class SyncJobRepository(BaseRepository):
    def get_all(
        self,
        skip: int,
        limit: int,
        status: SyncJobStatus | None = None,
        started_from: datetime | None = None,
        started_to: datetime | None = None,
    ) -> list[SyncJob]:
        statement = select(SyncJob)

        if status is not None:
            statement = statement.where(SyncJob.status == status)
        if started_from is not None:
            statement = statement.where(SyncJob.started_at >= started_from)
        if started_to is not None:
            statement = statement.where(SyncJob.started_at <= started_to)

        statement = (
            statement
            .order_by(SyncJob.started_at.desc(), SyncJob.id.desc())
            .offset(skip)
            .limit(limit)
        )
        return list(self.db.scalars(statement).all())

    def get_by_id(self, sync_job_id: int) -> SyncJob | None:
        statement = select(SyncJob).where(SyncJob.id == sync_job_id)
        return self.db.scalar(statement)
