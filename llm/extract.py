import html
import json
import re

from llm.schemas import ExtractedFields, ExtractResponse
from llm.validate import (
    digits_only,
    inn_is_valid,
    kpp_is_valid,
    normalize_date,
    normalize_status,
    ogrn_is_valid,
)


LABELS = {
    "inn": (r"инн",),
    "ogrn": (r"огрн(?:ип)?",),
    "kpp": (r"кпп",),
    "name": (
        r"полное наименование",
        r"наименование юридического лица",
        r"наименование",
    ),
    "short_name": (r"сокращенное наименование", r"краткое наименование"),
    "legal_address": (
        r"адрес юридического лица",
        r"юридический адрес",
        r"место нахождения",
        r"адрес",
    ),
    "director": (
        r"лицо, имеющее право без доверенности действовать от имени юридического лица",
        r"руководитель",
        r"директор",
        r"фио",
    ),
    "status": (r"статус(?: юридического лица)?", r"состояние"),
    "status_date": (r"дата присвоения статуса", r"дата статуса", r"дата"),
}


def strip_markup(text: str) -> str:
    without_tags = re.sub(r"(?is)<(script|style).*?>.*?</\1>", " ", text)
    with_breaks = re.sub(r"(?i)<br\s*/?>|</p>|</div>|</li>|</h\d>", "\n", without_tags)
    without_tags = re.sub(r"(?s)<[^>]+>", " ", with_breaks)
    unescaped = html.unescape(without_tags)
    lines = [re.sub(r"[ \t]+", " ", line).strip() for line in unescaped.replace("\r", "\n").split("\n")]
    return "\n".join(line for line in lines if line)


def _from_json(text: str) -> ExtractedFields | None:
    try:
        payload = json.loads(text)
    except json.JSONDecodeError:
        return None
    if not isinstance(payload, dict):
        return None
    aliases = {
        "inn": ("inn", "инн"),
        "ogrn": ("ogrn", "огрн"),
        "kpp": ("kpp", "кпп"),
        "name": ("name", "наименование", "полное_наименование"),
        "short_name": ("short_name", "shortName", "краткое_наименование"),
        "legal_address": ("legal_address", "legalAddress", "адрес"),
        "director": ("director", "руководитель"),
        "status": ("status", "статус"),
        "status_date": ("status_date", "statusDate", "дата_статуса"),
    }
    values: dict[str, str | None] = {}
    lowered = {str(key).strip().lower(): value for key, value in payload.items()}
    for field, keys in aliases.items():
        raw = next((lowered[key] for key in keys if key in lowered), None)
        values[field] = str(raw).strip() if raw not in (None, "") else None
    return ExtractedFields(**values)


def _capture(text: str, labels: tuple[str, ...]) -> str | None:
    for label in labels:
        pattern = rf"(?im)(?:^|\n)\s*{label}\s*[:\-–]\s*(.+)$"
        match = re.search(pattern, text)
        if match:
            value = match.group(1).strip(" .;")
            if value:
                return value
    return None


def _first_digits(value: str, lengths: tuple[int, ...]) -> str:
    digits = digits_only(value)
    for length in lengths:
        if len(digits) >= length:
            return digits[:length]
    return digits


def parse_extract_text(text: str) -> ExtractedFields:
    parsed_json = _from_json(text.strip())
    if parsed_json:
        return parsed_json

    clean = strip_markup(text)
    values = {field: _capture(clean, labels) for field, labels in LABELS.items()}
    if values["inn"]:
        values["inn"] = _first_digits(values["inn"], (10, 12))
    if values["ogrn"]:
        values["ogrn"] = _first_digits(values["ogrn"], (13, 15))
    if values["kpp"]:
        values["kpp"] = _first_digits(values["kpp"], (9,))
    values["status"] = normalize_status(values["status"])
    values["status_date"] = normalize_date(values["status_date"])
    return ExtractedFields(**values)


def validate_fields(fields: ExtractedFields) -> list[str]:
    errors: list[str] = []
    if not fields.inn:
        errors.append("Не найден ИНН")
    elif not inn_is_valid(fields.inn):
        errors.append("ИНН не проходит проверку контрольной суммы")
    if not fields.name:
        errors.append("Не найдено наименование")
    if fields.ogrn and not ogrn_is_valid(fields.ogrn):
        errors.append("ОГРН не проходит проверку контрольной суммы")
    if fields.kpp and not kpp_is_valid(fields.kpp):
        errors.append("КПП должен содержать 9 цифр")
    if fields.status_date is None and fields.status:
        # status without a date is allowed, a broken date is not silently invented
        pass
    return errors


def extract_fields(text: str) -> ExtractResponse:
    fields = parse_extract_text(text)
    errors = validate_fields(fields)
    if fields.status_date is None:
        raw_date = _capture(strip_markup(text), LABELS["status_date"])
        if raw_date and normalize_date(raw_date) is None and not _from_json(text.strip()):
            errors.append("Дата статуса указана в нераспознанном формате")
    return ExtractResponse(ok=not errors, fields=fields, errors=errors, source="template")
