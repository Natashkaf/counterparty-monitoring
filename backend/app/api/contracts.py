from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status

from backend.app.api.deps import get_current_user
from backend.app.exceptions.exceptions import (
    ContractAlreadyExists,
    ContractForbidden,
    ContractHasEvents,
    ContractNotFound,
    CounterpartyNotFound,
)
from backend.app.models.user import User
from backend.app.schemas.contract import (
    ContractCreate,
    ContractResponse,
    ContractUpdate,
)
from backend.app.services.contract_service import ContractService
from backend.dependencies.dependencies import get_contract_service


contract_router = APIRouter(
    prefix="/contracts",
    tags=["contracts"],
    dependencies=[Depends(get_current_user)],
)


def _raise_contract_error(exc: Exception) -> None:
    if isinstance(exc, ContractNotFound):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Contract not found")
    if isinstance(exc, CounterpartyNotFound):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Counterparty not found")
    if isinstance(exc, ContractAlreadyExists):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc))
    if isinstance(exc, ContractHasEvents):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc))
    if isinstance(exc, ContractForbidden):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail=str(exc))
    raise exc


@contract_router.post("/", response_model=ContractResponse, status_code=status.HTTP_201_CREATED)
def create_contract(
    data: ContractCreate,
    current_user: User = Depends(get_current_user),
    service: ContractService = Depends(get_contract_service),
):
    try:
        return service.create(data, current_user)
    except (ContractAlreadyExists, CounterpartyNotFound) as exc:
        _raise_contract_error(exc)


@contract_router.get("/", response_model=list[ContractResponse])
def get_contracts(
    skip: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    current_user: User = Depends(get_current_user),
    service: ContractService = Depends(get_contract_service),
):
    return service.get_all(skip, limit, current_user)


@contract_router.get("/{contract_id}", response_model=ContractResponse)
def get_contract(
    contract_id: int,
    current_user: User = Depends(get_current_user),
    service: ContractService = Depends(get_contract_service),
):
    try:
        return service.get_by_id(contract_id, current_user)
    except (ContractNotFound, ContractForbidden) as exc:
        _raise_contract_error(exc)


@contract_router.patch("/{contract_id}", response_model=ContractResponse)
def update_contract(
    contract_id: int,
    data: ContractUpdate,
    current_user: User = Depends(get_current_user),
    service: ContractService = Depends(get_contract_service),
):
    try:
        return service.update(contract_id, data, current_user)
    except (
        ContractNotFound,
        ContractForbidden,
        ContractAlreadyExists,
        CounterpartyNotFound,
    ) as exc:
        _raise_contract_error(exc)


@contract_router.delete("/{contract_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_contract(
    contract_id: int,
    current_user: User = Depends(get_current_user),
    service: ContractService = Depends(get_contract_service),
):
    try:
        service.delete(contract_id, current_user)
    except (ContractNotFound, ContractForbidden, ContractHasEvents) as exc:
        _raise_contract_error(exc)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
