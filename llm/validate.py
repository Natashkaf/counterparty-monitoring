from datetime import datetime
import re


INN_RE = re.compile(r"^\d{10}(\d{2})?$")
OGRN_RE = re.compile(r"^\d{13}(\d{2})?$")
KPP_RE = re.compile(r"^\d{9}$")

STATUS_MAP = (
    (("прекрат",), "Прекратило деятельность"),
    (("банкрот",), "Банкротство"),
    (("в стадии ликвидац", "в процессе ликвидац", "ликвидируется"), "В стадии ликвидации"),
    (("ликвидир",), "Ликвидировано"),
    (("действующ",), "Действующее"),
)


def digits_only(value: str | None) -> str:
    return re.sub(r"\D", "", value or "")


def inn_is_valid(value: str | None) -> bool:
    inn = digits_only(value)
    if not INN_RE.fullmatch(inn):
        return False
    if len(set(inn)) == 1:
        return False
    digits = [int(char) for char in inn]
    if len(digits) == 10:
        checksum = (
            2 * digits[0]
            + 4 * digits[1]
            + 10 * digits[2]
            + 3 * digits[3]
            + 5 * digits[4]
            + 9 * digits[5]
            + 4 * digits[6]
            + 6 * digits[7]
            + 8 * digits[8]
        ) % 11 % 10
        return checksum == digits[9]
    checksum_11 = (
        7 * digits[0]
        + 2 * digits[1]
        + 4 * digits[2]
        + 10 * digits[3]
        + 3 * digits[4]
        + 5 * digits[5]
        + 9 * digits[6]
        + 4 * digits[7]
        + 6 * digits[8]
        + 8 * digits[9]
    ) % 11 % 10
    checksum_12 = (
        3 * digits[0]
        + 7 * digits[1]
        + 2 * digits[2]
        + 4 * digits[3]
        + 10 * digits[4]
        + 3 * digits[5]
        + 5 * digits[6]
        + 9 * digits[7]
        + 4 * digits[8]
        + 6 * digits[9]
        + 8 * digits[10]
    ) % 11 % 10
    return checksum_11 == digits[10] and checksum_12 == digits[11]


def ogrn_is_valid(value: str | None) -> bool:
    ogrn = digits_only(value)
    if not OGRN_RE.fullmatch(ogrn):
        return False
    body = int(ogrn[:-1])
    checksum = body % (11 if len(ogrn) == 13 else 13) % 10
    return checksum == int(ogrn[-1])


def kpp_is_valid(value: str | None) -> bool:
    if not value:
        return True
    return bool(KPP_RE.fullmatch(digits_only(value)))


def normalize_status(value: str | None) -> str | None:
    if not value:
        return None
    lowered = value.strip().lower().replace("ё", "е")
    for needles, status in STATUS_MAP:
        if any(needle in lowered for needle in needles):
            return status
    return value.strip()


def normalize_date(value: str | None) -> str | None:
    if not value:
        return None
    raw = value.strip()
    for fmt in ("%Y-%m-%d", "%d.%m.%Y", "%d/%m/%Y"):
        try:
            return datetime.strptime(raw[:10], fmt).date().isoformat()
        except ValueError:
            continue
    return None


def is_liquidated_status(status: str | None) -> bool:
    return normalize_status(status) in {
        "Ликвидировано",
        "Прекратило деятельность",
        "В стадии ликвидации",
        "Банкротство",
    }
