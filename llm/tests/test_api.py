from fastapi.testclient import TestClient

from llm.app import app


client = TestClient(app)


def test_health_and_explain_endpoints() -> None:
    health = client.get("/health")
    assert health.status_code == 200
    assert health.json()["status"] == "ok"

    explained = client.post(
        "/explain",
        json={
            "field": "director",
            "field_label": "руководитель",
            "old_value": "Иванов И. И.",
            "new_value": "Петров П. П.",
            "counterparty_name": "ООО Вектор",
        },
    )
    assert explained.status_code == 200
    body = explained.json()
    assert "Иванов И. И." in body["llm_text"]
    assert "Петров П. П." in body["llm_text"]
