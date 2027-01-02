import json

from llm.extract import extract_fields
from llm.guard import advise_is_usable, explain_is_grounded, summary_is_grounded
from llm.provider import ModelError, complete
from llm.rules import prioritize
from llm.schemas import (
    AdviseRequest,
    AdviseResponse,
    DiffPayload,
    ExplainResponse,
    ExtractRequest,
    ExtractResponse,
    PrioritizeResponse,
    SummaryRequest,
    SummaryResponse,
)
from llm.templates import advise_template, explain_template, summary_template
from llm.validate import is_liquidated_status


def extract(request: ExtractRequest) -> ExtractResponse:
    return extract_fields(request.text)


def explain(diff: DiffPayload) -> ExplainResponse:
    fallback = explain_template(diff)
    try:
        text = complete(
            "Сформулируй одно предложение об уже найденном изменении. "
            "Обязательно повтори старое и новое значение без изменений.\n"
            + json.dumps(diff.model_dump(), ensure_ascii=False)
        )
        if explain_is_grounded(text, diff):
            return ExplainResponse(llm_text=text, source="model")
    except ModelError:
        pass
    return ExplainResponse(llm_text=fallback, source="template")


def rank(diff: DiffPayload) -> PrioritizeResponse:
    return prioritize(diff)


def advise(request: AdviseRequest) -> AdviseResponse:
    hint, actions = advise_template(request)
    if not is_liquidated_status(request.status) and request.field not in {
        "director",
        "legal_address",
    }:
        return AdviseResponse(llm_hint=hint, actions=actions, source="template")
    try:
        text = complete(
            "Дай короткую подсказку сотруднику, что сделать. "
            "Опирайся только на статус, название и номер договора из JSON.\n"
            + json.dumps(request.model_dump(), ensure_ascii=False)
        )
        if advise_is_usable(text):
            return AdviseResponse(llm_hint=text, actions=actions, source="model")
    except ModelError:
        pass
    return AdviseResponse(llm_hint=hint, actions=actions, source="template")


def summarize(request: SummaryRequest) -> SummaryResponse:
    fallback = summary_template(request)
    try:
        text = complete(
            "Собери сводку из 3–6 предложений по событиям сотрудника. "
            "Укажи число критичных, кого проверить первым и не добавляй новых фактов.\n"
            + json.dumps(request.model_dump(), ensure_ascii=False)
        )
        if summary_is_grounded(text, request):
            return SummaryResponse(summary_text=text, source="model")
    except ModelError:
        pass
    return SummaryResponse(summary_text=fallback, source="template")
