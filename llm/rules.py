from llm.schemas import DiffPayload, PrioritizeResponse
from llm.validate import is_liquidated_status, normalize_status


def prioritize(diff: DiffPayload) -> PrioritizeResponse:
    field = diff.field
    new_status = normalize_status(diff.new_value) if field == "status" else None

    if field == "status" and is_liquidated_status(diff.new_value):
        return PrioritizeResponse(
            severity="critical",
            score=0.98,
            reason="Ликвидация, банкротство или прекращение деятельности",
        )
    if field == "status":
        return PrioritizeResponse(
            severity="high",
            score=0.8,
            reason=f"Смена статуса на «{new_status or diff.new_value}»",
        )
    if field in {"director", "legal_address"}:
        label = "руководителя" if field == "director" else "юридического адреса"
        return PrioritizeResponse(
            severity="high",
            score=0.74,
            reason=f"Смена {label}",
        )
    return PrioritizeResponse(
        severity="low",
        score=0.28,
        reason="Незначительная правка реквизита",
    )
