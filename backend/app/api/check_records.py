from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status

from backend.app.api.deps import get_current_user
from backend.app.enums.enums import SyncStatus
from backend.app.exceptions.exceptions import CheckRecordNotFound
from backend.app.schemas.check_record import CheckRecordResponse
from backend.app.schemas.user import CurrentUser
from backend.app.services.check_record_service import CheckRecordService
from backend.dependencies.dependencies import get_check_record_service


check_record_router = APIRouter(
    prefix="/check-records",
    tags=["check-records"],
    dependencies=[Depends(get_current_user)],
)


@check_record_router.get("/", response_model=list[CheckRecordResponse])
def get_check_records(
    skip: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    counterparty_id: Annotated[int | None, Query(gt=0)] = None,
    result: SyncStatus | None = None,
    checked_from: datetime | None = None,
    checked_to: datetime | None = None,
    current_user: CurrentUser = Depends(get_current_user),
    service: CheckRecordService = Depends(get_check_record_service),
):
    if checked_from is not None and checked_to is not None and checked_from > checked_to:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="checked_from must be earlier than or equal to checked_to",
        )

    return service.get_all(
        skip=skip,
        limit=limit,
        current_user=current_user,
        counterparty_id=counterparty_id,
        result=result,
        checked_from=checked_from,
        checked_to=checked_to,
    )


@check_record_router.get("/{check_record_id}", response_model=CheckRecordResponse)
def get_check_record(
    check_record_id: int,
    current_user: CurrentUser = Depends(get_current_user),
    service: CheckRecordService = Depends(get_check_record_service),
):
    try:
        return service.get_by_id(check_record_id, current_user)
    except CheckRecordNotFound:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Check record not found",
        )
