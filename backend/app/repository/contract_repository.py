from sqlalchemy import exists, select
from backend.app.models.contract import Contract
from backend.app.models.event import Event
from backend.app.repository.base_repository import BaseRepository


class ContractRepository(BaseRepository):
    def create(self, data: dict) -> Contract:
        contract = Contract(**data)
        self.db.add(contract)
        return contract

    def get_all(
        self, skip: int, limit: int, owner_user_id: int | None = None
    ) -> list[Contract]:
        statement = select(Contract).order_by(Contract.id).offset(skip).limit(limit)
        if owner_user_id is not None:
            statement = statement.where(Contract.owner_user_id == owner_user_id)
        return list(self.db.scalars(statement).all())

    def get_by_id(self, contract_id: int) -> Contract | None:
        return self.db.scalar(select(Contract).where(Contract.id == contract_id))

    def get_by_number(
        self, counterparty_id: int, number: str, exclude_id: int | None = None
    ) -> Contract | None:
        statement = select(Contract).where(
            Contract.counterparty_id == counterparty_id,
            Contract.number == number,
        )
        if exclude_id is not None:
            statement = statement.where(Contract.id != exclude_id)
        return self.db.scalar(statement)

    def has_events(self, contract_id: int) -> bool:
        return bool(
            self.db.scalar(
                select(exists().where(Event.contract_id == contract_id))
            )
        )

    def delete(self, contract: Contract) -> None:
        self.db.delete(contract)
