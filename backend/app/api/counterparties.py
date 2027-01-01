from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status

from backend.app.api.deps import get_current_user
from backend.app.exceptions.exceptions import (
    CounterpartyAlreadyExists,
    CounterpartyHasContracts,
    CounterpartyHasRelatedRecords,
    CounterpartyNotFound,
)
from backend.app.schemas.counterparty import CounterpartyCreate, CounterpartyResponse
from backend.app.services.counterparty_service import CounterpartyService
from backend.dependencies.dependencies import get_counterparty_service

counterparty_router = APIRouter(
    prefix="/counterparties",
    tags=["counterparties"],
    dependencies=[Depends(get_current_user)],
)


@counterparty_router.post(
    "/",
    response_model=CounterpartyResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_counterparty(
    counterparty_data: CounterpartyCreate,
    counterparty_service: CounterpartyService = Depends(get_counterparty_service),
):
    try:
        return counterparty_service.create(counterparty_data)
    except CounterpartyAlreadyExists:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Counterparty with this INN or OGRN already exists",
        )


@counterparty_router.get("/", response_model=list[CounterpartyResponse])
def get_counterparties(
    skip: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    counterparty_service: CounterpartyService = Depends(get_counterparty_service),
):
    return counterparty_service.get_all(skip, limit)


@counterparty_router.get("/{counterparty_id}", response_model=CounterpartyResponse)
def get_counterparty(
    counterparty_id: int,
    counterparty_service: CounterpartyService = Depends(get_counterparty_service),
):
    try:
        return counterparty_service.get_by_id(counterparty_id)
    except CounterpartyNotFound:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Counterparty not found",
        )


@counterparty_router.delete(
    "/{counterparty_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    response_class=Response,
)
def delete_counterparty(
    counterparty_id: int,
    counterparty_service: CounterpartyService = Depends(get_counterparty_service),
):
    try:
        counterparty_service.delete(counterparty_id)
    except CounterpartyNotFound:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Counterparty not found",
        )
    except CounterpartyHasContracts:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Cannot delete a counterparty that has contracts",
        )
    except CounterpartyHasRelatedRecords:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Cannot delete a counterparty because related history records exist",
        )
    return Response(status_code=status.HTTP_204_NO_CONTENT)
