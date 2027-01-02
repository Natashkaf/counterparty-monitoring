from datetime import datetime

from sqlalchemy.orm import Session

from backend.app.enums.enums import Role, SyncStatus
from backend.app.exceptions.exceptions import CheckRecordNotFound
from backend.app.repository.check_record_repository import CheckRecordRepository
from backend.app.schemas.check_record import CheckRecordResponse
from backend.app.schemas.user import CurrentUser


class CheckRecordService:
    def __init__(self, db: Session):
        self.db = db
        self.check_record_repository = CheckRecordRepository(db)

    def get_all(
        self,
        skip: int,
        limit: int,
        current_user: CurrentUser,
        counterparty_id: int | None = None,
        result: SyncStatus | None = None,
        checked_from: datetime | None = None,
        checked_to: datetime | None = None,
    ) -> list[CheckRecordResponse]:
        owner_user_id = (
            None if current_user.role == Role.ADMIN else current_user.id
        )

        records = self.check_record_repository.get_all(
            skip=skip,
            limit=limit,
            owner_user_id=owner_user_id,
            counterparty_id=counterparty_id,
            result=result,
            checked_from=checked_from,
            checked_to=checked_to,
        )
        return [CheckRecordResponse.model_validate(record) for record in records]

    def get_by_id(
        self,
        check_record_id: int,
        current_user: CurrentUser,
    ) -> CheckRecordResponse:
        owner_user_id = (
            None if current_user.role == Role.ADMIN else current_user.id
        )
        record = self.check_record_repository.get_by_id(
            check_record_id=check_record_id,
            owner_user_id=owner_user_id,
        )

        if record is None:
            raise CheckRecordNotFound("Check record not found")

        return CheckRecordResponse.model_validate(record)
