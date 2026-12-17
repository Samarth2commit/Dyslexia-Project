import logging
from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

logger = logging.getLogger("dyslexia_backend")

_PLACEHOLDER_PREFIXES = ("your-", "https://your-", "changeme", "placeholder")


def _clean_value(value: str) -> str:
    cleaned = (value or "").strip()
    if len(cleaned) >= 2 and (
        (cleaned[0] == '"' and cleaned[-1] == '"')
        or (cleaned[0] == "'" and cleaned[-1] == "'")
    ):
        cleaned = cleaned[1:-1].strip()
    return cleaned


def _is_configured(value: str) -> bool:
    cleaned = _clean_value(value)
    if not cleaned:
        return False
    lower = cleaned.lower()
    return not any(lower.startswith(prefix) for prefix in _PLACEHOLDER_PREFIXES)


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "Dyslexia Adaptive Learning API"
    app_env: str = "development"
    cors_origins: str = "http://localhost:3000"

    supabase_url: str = ""
    supabase_secret_key: str = ""
    supabase_service_role_key: str = ""
    supabase_publishable_key: str = ""
    supabase_jwks_url: str = ""

    llm_api_key: str = ""
    llm_model: str = "gemini-2.5-flash"
    tts_api_key: str = ""

    @field_validator(
        "app_env",
        "cors_origins",
        "supabase_url",
        "supabase_secret_key",
        "supabase_service_role_key",
        "supabase_publishable_key",
        "supabase_jwks_url",
        "llm_api_key",
        "llm_model",
        "tts_api_key",
        mode="before",
    )
    @classmethod
    def _strip_quotes_and_whitespace(cls, v: object) -> object:
        if isinstance(v, str):
            return _clean_value(v)
        return v

    @property
    def cors_origin_list(self) -> list[str]:
        origins = [o.strip() for o in self.cors_origins.split(",") if o.strip()]
        if "http://localhost:3000" not in origins:
            origins.insert(0, "http://localhost:3000")
        return origins

    @property
    def active_supabase_secret_key(self) -> str:
        if _is_configured(self.supabase_secret_key):
            return self.supabase_secret_key
        if _is_configured(self.supabase_service_role_key):
            return self.supabase_service_role_key
        return ""

    @property
    def has_supabase_config(self) -> bool:
        return _is_configured(self.supabase_url) and bool(
            self.active_supabase_secret_key
        )

    @property
    def has_llm_config(self) -> bool:
        return _is_configured(self.llm_api_key)


settings = Settings()
