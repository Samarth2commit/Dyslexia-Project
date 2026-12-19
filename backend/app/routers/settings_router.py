from __future__ import annotations

from datetime import datetime, timezone
from typing import Any, Optional

from fastapi import APIRouter
from pydantic import BaseModel

from app.services.state_store import list_records, upsert_record

router = APIRouter(prefix="/api/settings", tags=["settings"])

DEFAULT_SETTINGS: dict[str, Any] = {
    "student_id": "default",
    "theme": "paper",
    "dyslexic_mode": True,
    "dyslexia_font": "lexend",
    "letter_spacing": 0.04,
    "line_height": 1.7,
    "reading_speed": 0.9,
    "tts_voice": "en-IN-NeerjaNeural",
    "sidebar_expanded": False,
}


class UserSettingsUpdate(BaseModel):
    student_id: str = "default"
    theme: Optional[str] = None
    dyslexic_mode: Optional[bool] = None
    dyslexia_font: Optional[str] = None
    letter_spacing: Optional[float] = None
    line_height: Optional[float] = None
    reading_speed: Optional[float] = None
    tts_voice: Optional[str] = None
    sidebar_expanded: Optional[bool] = None


@router.get("")
def get_settings(student_id: str = "default") -> dict[str, Any]:
    rows = list_records("user_settings", filters={"student_id": student_id})
    if rows:
        return {**DEFAULT_SETTINGS, **rows[0]}
    return dict(DEFAULT_SETTINGS, student_id=student_id)


@router.put("")
def update_settings(req: UserSettingsUpdate) -> dict[str, Any]:
    current = get_settings(req.student_id)
    for k, v in req.model_dump(exclude_none=True).items():
        current[k] = v
    current["updated_at"] = datetime.now(timezone.utc).isoformat()
    upsert_record("user_settings", current, conflict_key="student_id")
    return current
