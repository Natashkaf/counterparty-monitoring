from typing import Literal

from pydantic import BaseModel, Field


Severity = Literal["critical", "high", "low"]
Source = Literal["template", "model"]
Period = Literal["daily", "weekly"]


class ExtractRequest(BaseModel):
    text: str = Field(min_length=1)


class ExtractedFields(BaseModel):
    inn: str | None = None
    ogrn: str | None = None
    kpp: str | None = None
    name: str | None = None
    short_name: str | None = None
    legal_address: str | None = None
    director: str | None = None
    status: str | None = None
    status_date: str | None = None


class ExtractResponse(BaseModel):
    ok: bool
    fields: ExtractedFields
    errors: list[str]
    source: Source = "template"


class DiffPayload(BaseModel):
    field: str
    field_label: str
    old_value: str
    new_value: str
    counterparty_name: str
    contract_number: str | None = None
    status_date: str | None = None


class ExplainResponse(BaseModel):
    llm_text: str
    source: Source


class PrioritizeResponse(BaseModel):
    severity: Severity
    score: float
    reason: str


class AdviseRequest(BaseModel):
    status: str
    counterparty_name: str
    contract_number: str | None = None
    field: str | None = None


class AdviseResponse(BaseModel):
    llm_hint: str | None
    actions: list[str]
    source: Source


class SummaryEvent(BaseModel):
    counterparty_name: str
    contract_number: str
    field_label: str
    old_value: str
    new_value: str
    severity: Severity
    acknowledged: bool = False
    inn: str | None = None


class SummaryRequest(BaseModel):
    period: Period
    events: list[SummaryEvent]
    scope_label: str = "вашим договорам"


class SummaryResponse(BaseModel):
    summary_text: str
    source: Source


class HealthResponse(BaseModel):
    status: str
    model_enabled: bool
    model: str | None = None
