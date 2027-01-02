import re

from llm.schemas import DiffPayload, SummaryRequest


INN_IN_TEXT = re.compile(r"\b\d{10}(?:\d{2})?\b")


def explain_is_grounded(text: str, diff: DiffPayload) -> bool:
    cleaned = " ".join(text.split())
    if not cleaned or len(cleaned) > 500:
        return False
    return diff.old_value in cleaned and diff.new_value in cleaned


def summary_is_grounded(text: str, request: SummaryRequest) -> bool:
    cleaned = " ".join(text.split())
    if not cleaned or len(cleaned) > 1200:
        return False
    allowed = {event.inn for event in request.events if event.inn}
    found = set(INN_IN_TEXT.findall(cleaned))
    return found.issubset(allowed) if allowed else not found


def advise_is_usable(text: str | None) -> bool:
    if text is None:
        return True
    cleaned = " ".join(text.split())
    return 8 <= len(cleaned) <= 600
