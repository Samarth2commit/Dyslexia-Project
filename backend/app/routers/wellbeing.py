from __future__ import annotations

import uuid
from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, Request
from pydantic import BaseModel, Field

from app.rate_limit import limiter

from app.services.llm_engine import _call_gemini_text
from app.services.state_store import list_records, upsert_record

router = APIRouter(prefix="/api/wellbeing", tags=["wellbeing-mirror"])


class WellbeingCheckinCreate(BaseModel):
    mood: str
    energy: int = 3
    stress: int = 2
    note: str = Field(default="", max_length=3000)
    student_id: str = "default"


def _build_gentle_advice(mood: str, energy: int, stress: int, note: str) -> str:
    prompt = (
        "You are Sparky, a warm, empathetic study-wellbeing coach for a 10th SSC student. "
        f"Mood: {mood}, Energy: {energy}/5, Stress: {stress}/5, Note: '{note}'. "
        "Give 2 short, practical, encouraging sentences (under 45 words) suggesting a balanced next step."
    )
    try:
        reply = _call_gemini_text(prompt, response_mime_type="text/plain")
        if reply.strip():
            return reply.strip()
    except Exception:
        pass

    if stress >= 4 or energy <= 2:
        return (
            "Take a 10-minute screen-free breather with water and gentle stretching before opening any book. "
            "Switch to a light 15-minute LMR review or audio summary today instead of heavy numericals."
        )
    return (
        "You're in a steady headspace—ride this calm momentum with one focused 25-minute topic block, "
        "followed by a 5-minute break to keep your energy fresh."
    )


@router.get("/checkins")
def list_wellbeing_checkins(student_id: str = "default") -> list[dict[str, Any]]:
    return list_records(
        "wellbeing_checkins",
        filters={"student_id": student_id},
        order_by="created_at",
        desc=True,
        limit=30,
    )


@router.post("/checkins")
@limiter.limit("10/minute")
def create_wellbeing_checkin(request: Request, req: WellbeingCheckinCreate) -> dict[str, Any]:
    advice = _build_gentle_advice(req.mood, req.energy, req.stress, req.note)
    record = {
        "id": f"wb-{uuid.uuid4().hex[:8]}",
        "student_id": req.student_id,
        "mood": req.mood,
        "energy": max(1, min(5, req.energy)),
        "stress": max(1, min(5, req.stress)),
        "note": req.note.strip(),
        "ai_advice": advice,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    return upsert_record("wellbeing_checkins", record)
