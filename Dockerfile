FROM python:3.12-slim

# Рабочая директория
WORKDIR /app

# Устанавливаем uv
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/

# Отключаем создание виртуального окружения вне проекта
ENV UV_PROJECT_ENVIRONMENT=/opt/venv

# Сначала копируем файлы зависимостей
COPY pyproject.toml uv.lock ./

# Устанавливаем зависимости
RUN uv sync --frozen --no-dev

# Копируем исходный код
COPY . .

# Запускаем приложение
CMD ["/opt/venv/bin/uvicorn", "backend.app.main:app", "--host", "0.0.0.0", "--port", "8000"]