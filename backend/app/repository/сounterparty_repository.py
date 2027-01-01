from sqlalchemy import delete, exists, select
from backend.app.models import Counterparty
from backend.app.models.check_record import CheckRecord
from backend.app.models.contract import Contract
from backend.app.models.event import Event
from backend.app.repository.base_repository import BaseRepository


class CounterpartyRepository(BaseRepository):
    def get_all(self, skip: int, limit: int) -> list[Counterparty]:
        statement = (
            select(Counterparty)
            .order_by(Counterparty.id)
            .offset(skip)
            .limit(limit)
        )
        return list(self.db.scalars(statement).all())

    def get_by_id(self, counterparty_id: int) -> Counterparty | None:
        return self.db.scalar(
            select(Counterparty).where(Counterparty.id == counterparty_id)
        )

    def get_by_inn(self, inn: str) -> Counterparty | None:
        return self.db.scalar(
            select(Counterparty).where(Counterparty.inn == inn)
        )

    def get_by_ogrn(self, ogrn: str) -> Counterparty | None:
        return self.db.scalar(
            select(Counterparty).where(Counterparty.ogrn == ogrn)
        )

    def create(self, data: dict) -> Counterparty:
        counterparty = Counterparty(**data)
        self.db.add(counterparty)
        return counterparty

    def has_contracts(self, counterparty_id: int) -> bool:
        statement = select(
            exists().where(Contract.counterparty_id == counterparty_id)
        )
        return bool(self.db.scalar(statement))

    def has_other_restricting_records(self, counterparty_id: int) -> bool:
        statement = select(
            exists().where(Event.counterparty_id == counterparty_id)
            | exists().where(CheckRecord.counterparty_id == counterparty_id)
        )
        return bool(self.db.scalar(statement))

    def delete(self, counterparty_id: int) -> None:
        self.db.execute(
            delete(Counterparty).where(Counterparty.id == counterparty_id)
        )
