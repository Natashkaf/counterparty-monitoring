from sqlalchemy import select
from backend.app.models import Counterparty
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
