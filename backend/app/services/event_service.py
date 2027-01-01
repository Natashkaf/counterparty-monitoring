from sqlalchemy.orm import Session

from backend.app.enums.enums import Role, Severity
from backend.app.exceptions.exceptions import EventForbidden, EventNotFound
from backend.app.models.event import Event
from backend.app.models.user import User
from backend.app.repository.event_repository import EventRepository
from backend.app.schemas.event import EventResponse


class EventService:
    def __init__(self, db: Session):
        self.db = db
        self.event_repository = EventRepository(db)

    @staticmethod
    def _ensure_access(event: Event, current_user: User) -> None:
        if (
            current_user.role != Role.ADMIN
            and event.contract.owner_user_id != current_user.id
        ):
            raise EventForbidden("You cannot access an event from another user's contract")

    def get_all(
        self,
        skip: int,
        limit: int,
        current_user: User,
        counterparty_id: int | None = None,
        contract_id: int | None = None,
        severity: Severity | None = None,
        acknowledged: bool | None = None,
    ) -> list[EventResponse]:
        owner_id = None if current_user.role == Role.ADMIN else current_user.id
        events = self.event_repository.get_all(
            skip=skip,
            limit=limit,
            owner_user_id=owner_id,
            counterparty_id=counterparty_id,
            contract_id=contract_id,
            severity=severity,
            acknowledged=acknowledged,
        )
        return [EventResponse.model_validate(event) for event in events]

    def get_by_id(self, event_id: int, current_user: User) -> EventResponse:
        event = self.event_repository.get_by_id(event_id)
        if event is None:
            raise EventNotFound("Event not found")
        self._ensure_access(event, current_user)
        return EventResponse.model_validate(event)

    def acknowledge(self, event_id: int, current_user: User) -> EventResponse:
        event = self.event_repository.get_by_id(event_id)
        if event is None:
            raise EventNotFound("Event not found")
        self._ensure_access(event, current_user)

        if not event.acknowledged:
            event.acknowledged = True
            try:
                self.db.commit()
                self.db.refresh(event)
            except Exception:
                self.db.rollback()
                raise

        return EventResponse.model_validate(event)
