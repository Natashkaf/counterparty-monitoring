from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field


class ContractCreate(BaseModel):
    number: str = Field(min_length=1, max_length=64)
    title: str = Field(min_length=1, max_length=255)
    counterparty_id: int = Field(gt=0)
    uploaded_at: date | None = None


class ContractUpdate(BaseModel):
    number: str | None = Field(default=None, min_length=1, max_length=64)
    title: str | None = Field(default=None, min_length=1, max_length=255)
    counterparty_id: int | None = Field(default=None, gt=0)
    uploaded_at: date | None = None


class ContractResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    number: str
    title: str
    counterparty_id: int
    owner_user_id: int
    uploaded_at: date
    created_at: datetime
