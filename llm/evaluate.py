import json
from pathlib import Path

from llm.extract import extract_fields
from llm.rules import prioritize
from llm.schemas import DiffPayload
from llm.templates import explain_template


ROOT = Path(__file__).resolve().parent / "examples"


def evaluate() -> dict[str, float | int]:
    extracts = json.loads((ROOT / "extracts.json").read_text(encoding="utf-8"))
    diffs = json.loads((ROOT / "diffs.json").read_text(encoding="utf-8"))

    extract_ok = 0
    field_total = 0
    field_hit = 0
    for case in extracts:
        result = extract_fields(case["text"])
        expected_ok = case.get("expected_ok", True)
        if result.ok == expected_ok:
            extract_ok += 1
        for field, value in case.get("expected", {}).items():
            field_total += 1
            if getattr(result.fields, field) == value:
                field_hit += 1

    explain_ok = 0
    severity_ok = 0
    for case in diffs:
        diff = DiffPayload(**case["input"])
        text = explain_template(diff)
        if all(item in text for item in case["must_contain"]):
            explain_ok += 1
        if prioritize(diff).severity == case["expected_severity"]:
            severity_ok += 1

    return {
        "extract_cases": len(extracts),
        "extract_case_accuracy": extract_ok / len(extracts),
        "extract_field_exact_match": field_hit / field_total,
        "explain_grounded_share": explain_ok / len(diffs),
        "severity_rule_accuracy": severity_ok / len(diffs),
    }


if __name__ == "__main__":
    print(json.dumps(evaluate(), ensure_ascii=False, indent=2))
