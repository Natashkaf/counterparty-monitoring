from pydantic_settings import BaseSettings, SettingsConfigDict


class LlmSettings(BaseSettings):
    llm_api_key: str = ""
    llm_base_url: str = "http://127.0.0.1:11434/v1"
    llm_model: str = "qwen2.5:7b"
    llm_timeout_seconds: float = 180
    llm_host: str = "127.0.0.1"
    llm_port: int = 8010

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def model_enabled(self) -> bool:
        return bool(self.llm_api_key.strip())


settings = LlmSettings()
