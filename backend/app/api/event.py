from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status

from backend.app.api.deps import get_current_user
from backend.app.enums.enums import Severity
from backend.app.exceptions.exceptions import EventForbidden, EventNotFound
from backend.app.models.user import User
from backend.app.schemas.event import EventResponse
from backend.app.services.event_service import EventService
from backend.dependencies.dependencies import get_event_service


event_router = APIRouter(
    prefix="/events",
    tags=["events"],
    dependencies=[Depends(get_current_user)],
)


def _raise_event_error(exc: Exception) -> None:
    if isinstance(exc, EventNotFound):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found",
        )
    if isinstance(exc, EventForbidden):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(exc),
        )
    raise exc


@event_router.get("/", response_model=list[EventResponse])
def get_events(
    skip: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    counterparty_id: Annotated[int | None, Query(gt=0)] = None,
    contract_id: Annotated[int | None, Query(gt=0)] = None,
    severity: Severity | None = None,
    acknowledged: bool | None = None,
    current_user: User = Depends(get_current_user),
    service: EventService = Depends(get_event_service),
):
    return service.get_all(
        skip=skip,
        limit=limit,
        current_user=current_user,
        counterparty_id=counterparty_id,
        contract_id=contract_id,
        severity=severity,
        acknowledged=acknowledged,
    )


@event_router.get("/{event_id}", response_model=EventResponse)
def get_event(
    event_id: int,
    current_user: User = Depends(get_current_user),
    service: EventService = Depends(get_event_service),
):
    try:
        return service.get_by_id(event_id, current_user)
    except (EventNotFound, EventForbidden) as exc:
        _raise_event_error(exc)


@event_router.patch(
    "/{event_id}/acknowledge",
    response_model=EventResponse,
)
def acknowledge_event(
    event_id: int,
    current_user: User = Depends(get_current_user),
    service: EventService = Depends(get_event_service),
):
    try:
        return service.acknowledge(event_id, current_user)
    except (EventNotFound, EventForbidden) as exc:
        _raise_event_error(exc)
