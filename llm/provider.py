import json

import httpx

from llm.config import settings


class ModelError(RuntimeError):
    pass


SYSTEM_PROMPT = (
    "Ты помощник сотрудника договорного отдела. "
    "Пиши кратко по-русски. Используй только факты из входного JSON. "
    "Не добавляй ИНН, даты, суммы, имена и причины, которых нет во входе. "
    "Не решай, изменилось ли поле: изменение уже найдено сравнением реквизитов."
)


def complete(user_prompt: str) -> str:
    if not settings.model_enabled:
        raise ModelError("Модель не настроена")

    payload = {
        "model": settings.llm_model,
        "temperature": 0,
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_prompt},
        ],
    }
    headers = {
        "Authorization": f"Bearer {settings.llm_api_key}",
        "Content-Type": "application/json",
    }
    try:
        response = httpx.post(
            f"{settings.llm_base_url.rstrip('/')}/chat/completions",
            headers=headers,
            json=payload,
            timeout=settings.llm_timeout_seconds,
        )
        response.raise_for_status()
        data = response.json()
        text = data["choices"][0]["message"]["content"]
    except (httpx.HTTPError, KeyError, IndexError, TypeError, json.JSONDecodeError) as exc:
        raise ModelError("Модель недоступна") from exc

    cleaned = str(text).strip()
    if not cleaned:
        raise ModelError("Модель вернула пустой ответ")
    return cleaned
