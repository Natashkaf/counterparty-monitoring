from datetime import datetime

from pydantic import BaseModel, ConfigDict

from backend.app.enums.enums import Severity


class EventResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    contract_id: int
    counterparty_id: int
    field: str
    field_label: str
    old_value: str
    new_value: str
    severity: Severity
    detected_at: datetime
    llm_text: str
    llm_hint: str | None
    acknowledged: bool
