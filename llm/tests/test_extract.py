import json
from pathlib import Path

from llm.extract import extract_fields


EXAMPLES = json.loads(
    (Path(__file__).resolve().parents[1] / "examples" / "extracts.json").read_text(
        encoding="utf-8"
    )
)


def test_extracts_labeled_text_and_html() -> None:
    for case in EXAMPLES:
        result = extract_fields(case["text"])
        assert result.ok is case.get("expected_ok", True)
        for field, value in case.get("expected", {}).items():
            assert getattr(result.fields, field) == value


def test_json_extract_still_validates_inn() -> None:
    result = extract_fields('{"inn":"7707083893","name":"ПАО Сбербанк","status":"Действующее"}')
    assert result.ok
    assert result.fields.inn == "7707083893"
