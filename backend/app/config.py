from pathlib import Path
import logging
import os
from dotenv import load_dotenv

logger = logging.getLogger(__name__)

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")


class Settings:
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "").strip()
    GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip()
    GEMINI_EMBEDDING_MODEL: str = os.getenv(
        "GEMINI_EMBEDDING_MODEL", "text-embedding-004"
    ).strip()

    REQUEST_DELAY_SECONDS: float = float(os.getenv("REQUEST_DELAY_SECONDS", "4.0"))
    MAX_RETRIES: int = int(os.getenv("MAX_RETRIES", "5"))

    SUPABASE_URL: str = os.getenv("SUPABASE_URL", "").strip()
    SUPABASE_KEY: str = os.getenv("SUPABASE_KEY", "").strip()
    USE_LOCAL_STORAGE: bool = (
        os.getenv("USE_LOCAL_STORAGE", "true").strip().lower() == "true"
    )
    USE_SUPABASE_STORAGE: bool = (
        os.getenv(
            "USE_SUPABASE_STORAGE",
            "false" if os.getenv("USE_LOCAL_STORAGE", "true").strip().lower() == "true" else "true",
        )
        .strip()
        .lower()
        == "true"
    )
    ENABLE_DOCS: bool = os.getenv("ENABLE_DOCS", "true").strip().lower() == "true"

    CORS_ORIGINS: list[str] = [
        origin.strip().rstrip("/")
        for origin in os.getenv(
            "CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000"
        ).split(",")
        if origin.strip()
    ]

    UPLOADS_DIR: Path = BASE_DIR / "uploads"
    DATA_DIR: Path = BASE_DIR / "data"
    CACHE_DIR: Path = DATA_DIR / "cache"
    VECTORS_DIR: Path = DATA_DIR / "vectors"
    BOOKS_DIR: Path = DATA_DIR / "books"
    JOBS_DIR: Path = DATA_DIR / "jobs"

    def ensure_dirs(self) -> None:
        for path in (
            self.UPLOADS_DIR,
            self.DATA_DIR,
            self.CACHE_DIR,
            self.VECTORS_DIR,
            self.BOOKS_DIR,
            self.JOBS_DIR,
        ):
            path.mkdir(parents=True, exist_ok=True)


settings = Settings()
settings.ensure_dirs()


def validate_startup_env() -> None:
    """Log clear startup warnings if critical environment variables are missing or placeholders."""
    placeholders = ("your_", "placeholder", "changeme", "xxx")
    checks = [("GEMINI_API_KEY", settings.GEMINI_API_KEY)]
    if not settings.USE_LOCAL_STORAGE:
        checks.extend(
            [
                ("SUPABASE_URL", settings.SUPABASE_URL),
                ("SUPABASE_KEY", settings.SUPABASE_KEY),
            ]
        )
    for name, val in checks:
        if not val or any(p in val.lower() for p in placeholders):
            logger.warning("Startup env check: %s is missing or looks like a placeholder.", name)
