from __future__ import annotations

from functools import lru_cache
from typing import Any

from app.config import settings


@lru_cache(maxsize=1)
def get_supabase_client() -> Any | None:
    """Return a cached Supabase client when remote storage is enabled and configured."""
    if settings.USE_LOCAL_STORAGE or not settings.SUPABASE_URL or not settings.SUPABASE_KEY:
        return None
    try:
        from supabase import create_client

        return create_client(settings.SUPABASE_URL, settings.SUPABASE_KEY)
    except Exception:
        return None
