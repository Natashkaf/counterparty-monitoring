from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from backend.app.enums.enums import Role
from backend.app.exceptions.exceptions import (
    ContractAlreadyExists,
    ContractHasEvents,
    ContractNotFound,
    CounterpartyNotFound,
    ContractForbidden,
)
from backend.app.models.contract import Contract
from backend.app.models.user import User
from backend.app.repository.contract_repository import ContractRepository
from backend.app.repository.сounterparty_repository import CounterpartyRepository
from backend.app.schemas.contract import (
    ContractCreate,
    ContractResponse,
    ContractUpdate,
)


class ContractService:
    def __init__(self, db: Session):
        self.db = db
        self.contract_repository = ContractRepository(db)
        self.counterparty_repository = CounterpartyRepository(db)

    @staticmethod
    def _ensure_access(contract: Contract, current_user: User) -> None:
        if current_user.role != Role.ADMIN and contract.owner_user_id != current_user.id:
            raise ContractForbidden("You cannot access another user's contract")

    def create(self, data: ContractCreate, current_user: User) -> ContractResponse:
        if self.counterparty_repository.get_by_id(data.counterparty_id) is None:
            raise CounterpartyNotFound("Counterparty not found")

        if self.contract_repository.get_by_number(data.counterparty_id, data.number):
            raise ContractAlreadyExists("Contract number already exists for this counterparty")

        values = data.model_dump(exclude={"uploaded_at"})
        if data.uploaded_at is not None:
            values["uploaded_at"] = data.uploaded_at
        values["owner_user_id"] = current_user.id
        contract = self.contract_repository.create(values)
        try:
            self.db.commit()
            self.db.refresh(contract)
        except IntegrityError as exc:
            self.db.rollback()
            raise ContractAlreadyExists(
                "Contract number already exists for this counterparty"
            ) from exc
        except Exception:
            self.db.rollback()
            raise
        return ContractResponse.model_validate(contract)

    def get_all(
        self, skip: int, limit: int, current_user: User
    ) -> list[ContractResponse]:
        owner_id = None if current_user.role == Role.ADMIN else current_user.id
        contracts = self.contract_repository.get_all(skip, limit, owner_id)
        return [ContractResponse.model_validate(item) for item in contracts]

    def get_by_id(self, contract_id: int, current_user: User) -> ContractResponse:
        contract = self.contract_repository.get_by_id(contract_id)
        if contract is None:
            raise ContractNotFound("Contract not found")
        self._ensure_access(contract, current_user)
        return ContractResponse.model_validate(contract)

    def update(
        self, contract_id: int, data: ContractUpdate, current_user: User
    ) -> ContractResponse:
        contract = self.contract_repository.get_by_id(contract_id)
        if contract is None:
            raise ContractNotFound("Contract not found")
        self._ensure_access(contract, current_user)

        changes = data.model_dump(exclude_unset=True, exclude_none=True)
        if not changes:
            return ContractResponse.model_validate(contract)

        new_counterparty_id = changes.get("counterparty_id", contract.counterparty_id)
        new_number = changes.get("number", contract.number)

        if "counterparty_id" in changes:
            if self.counterparty_repository.get_by_id(new_counterparty_id) is None:
                raise CounterpartyNotFound("Counterparty not found")

        duplicate = self.contract_repository.get_by_number(
            new_counterparty_id, new_number, exclude_id=contract.id
        )
        if duplicate is not None:
            raise ContractAlreadyExists(
                "Contract number already exists for this counterparty"
            )

        for field, value in changes.items():
            setattr(contract, field, value)

        try:
            self.db.commit()
            self.db.refresh(contract)
        except IntegrityError as exc:
            self.db.rollback()
            raise ContractAlreadyExists(
                "Contract number already exists for this counterparty"
            ) from exc
        except Exception:
            self.db.rollback()
            raise
        return ContractResponse.model_validate(contract)

    def delete(self, contract_id: int, current_user: User) -> None:
        contract = self.contract_repository.get_by_id(contract_id)
        if contract is None:
            raise ContractNotFound("Contract not found")
        self._ensure_access(contract, current_user)

        if self.contract_repository.has_events(contract_id):
            raise ContractHasEvents("Cannot delete a contract that has events")

        try:
            self.contract_repository.delete(contract)
            self.db.commit()
        except IntegrityError as exc:
            self.db.rollback()
            raise ContractHasEvents(
                "Cannot delete a contract because related records exist"
            ) from exc
        except Exception:
            self.db.rollback()
            raise
