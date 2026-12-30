from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from backend.app.exceptions.exceptions import CounterpartyAlreadyExists, CounterpartyNotFound
from backend.app.repository.сounterparty_repository import CounterpartyRepository
from backend.app.schemas.counterparty import CounterpartyCreate, CounterpartyResponse


class CounterpartyService:
    def __init__(self, db: Session):
        self.db = db
        self.counterparty_repository = CounterpartyRepository(db)

    def create(self, data: CounterpartyCreate) -> CounterpartyResponse:
        if self.counterparty_repository.get_by_inn(data.inn) is not None:
            raise CounterpartyAlreadyExists("Counterparty with this INN already exists")

        if data.ogrn and self.counterparty_repository.get_by_ogrn(data.ogrn) is not None:
            raise CounterpartyAlreadyExists("Counterparty with this OGRN already exists")

        counterparty = self.counterparty_repository.create(data.model_dump())

        try:
            self.db.commit()
            self.db.refresh(counterparty)
        except IntegrityError as exc:
            self.db.rollback()
            raise CounterpartyAlreadyExists(
                "Counterparty with this INN or OGRN already exists"
            ) from exc
        except Exception:
            self.db.rollback()
            raise

        return CounterpartyResponse.model_validate(counterparty)

    def get_all(self, skip: int, limit: int) -> list[CounterpartyResponse]:
        counterparties = self.counterparty_repository.get_all(skip, limit)
        return [
            CounterpartyResponse.model_validate(counterparty)
            for counterparty in counterparties
        ]

    def get_by_id(self, counterparty_id: int) -> CounterpartyResponse:
        counterparty = self.counterparty_repository.get_by_id(counterparty_id)
        if counterparty is None:
            raise CounterpartyNotFound("Counterparty not found")
        return CounterpartyResponse.model_validate(counterparty)
