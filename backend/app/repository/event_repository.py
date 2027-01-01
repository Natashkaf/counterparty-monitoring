from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.app.enums.enums import Severity
from backend.app.models.contract import Contract
from backend.app.models.event import Event
from backend.app.repository.base_repository import BaseRepository


class EventRepository(BaseRepository):
    def get_all(
        self,
        skip: int,
        limit: int,
        owner_user_id: int | None = None,
        counterparty_id: int | None = None,
        contract_id: int | None = None,
        severity: Severity | None = None,
        acknowledged: bool | None = None,
    ) -> list[Event]:
        statement = select(Event)

        if owner_user_id is not None:
            statement = statement.join(Contract, Event.contract_id == Contract.id)
            statement = statement.where(Contract.owner_user_id == owner_user_id)
        if counterparty_id is not None:
            statement = statement.where(Event.counterparty_id == counterparty_id)
        if contract_id is not None:
            statement = statement.where(Event.contract_id == contract_id)
        if severity is not None:
            statement = statement.where(Event.severity == severity)
        if acknowledged is not None:
            statement = statement.where(Event.acknowledged == acknowledged)

        statement = statement.order_by(Event.detected_at.desc(), Event.id.desc())
        statement = statement.offset(skip).limit(limit)
        return list(self.db.scalars(statement).all())

    def get_by_id(self, event_id: int) -> Event | None:
        return self.db.scalar(select(Event).where(Event.id == event_id))
