from datetime import date, datetime
from pydantic import BaseModel, ConfigDict, Field
from backend.app.enums.enums import CounterpartyStatus, EntityType, SyncStatus


class CounterpartyBase(BaseModel):
    entity_type: EntityType
    inn: str = Field(min_length=10, max_length=12, pattern=r"^\d+$")
    ogrn: str | None = Field(default=None, min_length=13, max_length=15, pattern=r"^\d+$")
    kpp: str | None = Field(default=None, min_length=9, max_length=9, pattern=r"^\d+$")
    name: str = Field(min_length=1, max_length=255)
    short_name: str | None = Field(default=None, max_length=255)
    legal_address: str | None = None
    director: str | None = Field(default=None, max_length=255)
    status: CounterpartyStatus
    status_date: date | None = None


class CounterpartyCreate(CounterpartyBase):
    pass


class CounterpartyResponse(CounterpartyBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    last_sync_at: datetime | None
    last_reconciled_at: datetime | None
    sync_status: SyncStatus
    llm_hint: str | None
    created_at: datetime
