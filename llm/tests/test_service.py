import json
from pathlib import Path

from llm.schemas import AdviseRequest, DiffPayload, SummaryEvent, SummaryRequest
from llm.service import advise, explain, rank, summarize


DIFFS = json.loads(
    (Path(__file__).resolve().parents[1] / "examples" / "diffs.json").read_text(
        encoding="utf-8"
    )
)


def test_explain_keeps_old_and_new_values() -> None:
    for case in DIFFS:
        result = explain(DiffPayload(**case["input"]))
        assert result.source == "template"
        for item in case["must_contain"]:
            assert item in result.llm_text


def test_prioritize_matches_coursework_rules() -> None:
    for case in DIFFS:
        assert rank(DiffPayload(**case["input"])).severity == case["expected_severity"]


def test_liquidation_advise_contains_checklist() -> None:
    result = advise(
        AdviseRequest(
            status="Ликвидировано",
            counterparty_name="ООО Ромашка-Трейд",
            contract_number="Д-1004",
        )
    )
    assert result.llm_hint
    assert "оплат" in result.llm_hint.lower()
    assert len(result.actions) == 3


def test_summary_uses_only_given_events() -> None:
    result = summarize(
        SummaryRequest(
            period="daily",
            scope_label="вашим договорам",
            events=[
                SummaryEvent(
                    counterparty_name="ООО Ромашка-Трейд",
                    contract_number="Д-1004",
                    field_label="статус",
                    old_value="Действующее",
                    new_value="Ликвидировано",
                    severity="critical",
                    inn="7707083893",
                )
            ],
        )
    )
    assert "Ромашка-Трейд" in result.summary_text
    assert "критичных 1" in result.summary_text
