from llm.schemas import AdviseRequest, DiffPayload, SummaryRequest
from llm.validate import is_liquidated_status, normalize_status


def explain_template(diff: DiffPayload) -> str:
    name = diff.counterparty_name
    old = diff.old_value
    new = diff.new_value
    field = diff.field

    if field == "director":
        return f"Руководитель {name} сменился с «{old}» на «{new}»."
    if field == "legal_address":
        return f"Юридический адрес {name} сменился с «{old}» на «{new}»."
    if field in {"name", "shortName", "short_name"}:
        return f"Наименование сменилось с «{old}» на «{new}»."
    if field == "status":
        date_part = f" Дата статуса: {diff.status_date}." if diff.status_date else ""
        return f"Статус {name} сменился с «{old}» на «{new}».{date_part}"
    if field == "kpp":
        return f"КПП {name} сменился с «{old}» на «{new}»."
    if field == "ogrn":
        return f"ОГРН {name} сменился с «{old}» на «{new}»."
    return f"У {name} изменилось поле «{diff.field_label}»: было «{old}», стало «{new}»."


def advise_template(request: AdviseRequest) -> tuple[str | None, list[str]]:
    status = normalize_status(request.status) or request.status
    if is_liquidated_status(status):
        actions = [
            "Остановить новые оплаты по договору.",
            "Сверить акты, счета и незакрытые обязательства.",
            "Передать договор юристу и ответственному сотруднику.",
        ]
        contract = f" по договору {request.contract_number}" if request.contract_number else ""
        hint = (
            f"{request.counterparty_name}{contract}: статус «{status}». "
            + " ".join(actions)
        )
        return hint, actions
    if request.field == "director":
        actions = ["Проверить полномочия нового подписанта в договоре."]
        return actions[0], actions
    if request.field == "legal_address":
        actions = ["Обновить юридический адрес в договоре и связанных документах."]
        return actions[0], actions
    return None, []


def summary_template(request: SummaryRequest) -> str:
    events = request.events
    horizon = "день" if request.period == "daily" else "неделю"
    if not events:
        return f"За {horizon} по {request.scope_label} новых изменений нет."

    critical = [event for event in events if event.severity == "critical"]
    unread = [event for event in events if not event.acknowledged]
    top = critical[0] if critical else unread[0] if unread else events[0]
    parts = [
        (
            f"За {horizon} по {request.scope_label}: событий {len(events)}, "
            f"непрочитанных {len(unread)}, критичных {len(critical)}."
        ),
        (
            f"В первую очередь проверьте {top.counterparty_name}: "
            f"{top.field_label}, договор {top.contract_number}."
        ),
    ]
    for event in events[:3]:
        parts.append(
            f"{event.counterparty_name}: {event.field_label} "
            f"«{event.old_value}» → «{event.new_value}»."
        )
    return " ".join(parts)
