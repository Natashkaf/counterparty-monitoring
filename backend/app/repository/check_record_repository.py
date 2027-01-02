from datetime import datetime

from sqlalchemy import select

from backend.app.enums.enums import SyncStatus
from backend.app.models.check_record import CheckRecord
from backend.app.models.contract import Contract
from backend.app.repository.base_repository import BaseRepository


class CheckRecordRepository(BaseRepository):
    def get_all(
        self,
        skip: int,
        limit: int,
        owner_user_id: int | None = None,
        counterparty_id: int | None = None,
        result: SyncStatus | None = None,
        checked_from: datetime | None = None,
        checked_to: datetime | None = None,
    ) -> list[CheckRecord]:
        statement = select(CheckRecord)

        if owner_user_id is not None:
            owned_counterparties = select(Contract.counterparty_id).where(
                Contract.owner_user_id == owner_user_id
            )
            statement = statement.where(
                CheckRecord.counterparty_id.in_(owned_counterparties)
            )

        if counterparty_id is not None:
            statement = statement.where(
                CheckRecord.counterparty_id == counterparty_id
            )
        if result is not None:
            statement = statement.where(CheckRecord.result == result)
        if checked_from is not None:
            statement = statement.where(CheckRecord.checked_at >= checked_from)
        if checked_to is not None:
            statement = statement.where(CheckRecord.checked_at <= checked_to)

        statement = (
            statement
            .order_by(CheckRecord.checked_at.desc(), CheckRecord.id.desc())
            .offset(skip)
            .limit(limit)
        )
        return list(self.db.scalars(statement).all())

    def get_by_id(
        self,
        check_record_id: int,
        owner_user_id: int | None = None,
    ) -> CheckRecord | None:
        statement = select(CheckRecord).where(CheckRecord.id == check_record_id)

        if owner_user_id is not None:
            owned_counterparties = select(Contract.counterparty_id).where(
                Contract.owner_user_id == owner_user_id
            )
            statement = statement.where(
                CheckRecord.counterparty_id.in_(owned_counterparties)
            )

        return self.db.scalar(statement)
