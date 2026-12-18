from __future__ import annotations

import hashlib
import re
from pathlib import Path
from typing import Optional

import edge_tts
from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

from app.config import BASE_DIR, settings
from app.rate_limit import limiter
from app.services.supabase_client import get_supabase_client

router = APIRouter(prefix="/api/tts", tags=["tts"])

AUDIO_DIR: Path = BASE_DIR / "storage" / "audio"
AUDIO_DIR.mkdir(parents=True, exist_ok=True)
TTS_BUCKET = "tts-audio"


class TtsGenerateRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=3000)
    voice: str = "en-IN-NeerjaNeural"
    rate: str = "-10%"
    cache_key: Optional[str] = None


def _sanitize_key(raw: str) -> str:
    cleaned = re.sub(r"[^a-zA-Z0-9_-]", "", raw)
    return cleaned[:64] or "tts-audio"


def _try_supabase_storage_url(key: str, local_path: Path | None = None) -> str | None:
    if settings.USE_LOCAL_STORAGE or not settings.USE_SUPABASE_STORAGE:
        return None
    sb = get_supabase_client()
    if sb is None:
        return None
    obj_name = f"{key}.mp3"
    try:
        bucket = sb.storage.from_(TTS_BUCKET)
        if local_path is None:
            existing = bucket.list(options={"search": obj_name})
            if any(item.get("name") == obj_name for item in (existing or [])):
                return bucket.get_public_url(obj_name)
            return None

        data = local_path.read_bytes()
        bucket.upload(
            path=obj_name,
            file=data,
            file_options={"content-type": "audio/mpeg", "upsert": "true"},
        )
        return bucket.get_public_url(obj_name)
    except Exception:
        return None


@router.post("/generate")
@limiter.limit("30/minute")
async def generate_tts(request: Request, req: TtsGenerateRequest) -> dict[str, object]:
    text = req.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Text must not be empty.")

    if req.cache_key:
        key = _sanitize_key(req.cache_key)
    else:
        digest = hashlib.sha256(f"{req.voice}:{req.rate}:{text}".encode("utf-8")).hexdigest()[:24]
        key = f"tts-{digest}"

    # 1. Check Supabase Storage bucket first if enabled
    existing_public = _try_supabase_storage_url(key, local_path=None)
    if existing_public:
        return {"audio_url": existing_public, "cache_key": key, "cached": True}

    out_path = AUDIO_DIR / f"{key}.mp3"
    if not (out_path.exists() and out_path.stat().st_size > 0):
        try:
            communicate = edge_tts.Communicate(text=text[:3000], voice=req.voice, rate=req.rate)
            await communicate.save(str(out_path))
        except Exception as exc:
            if out_path.exists():
                out_path.unlink(missing_ok=True)
            raise HTTPException(status_code=503, detail=f"TTS generation failed: {exc}") from exc
        was_cached = False
    else:
        was_cached = True

    # 2. Upload to Supabase Storage if enabled, otherwise serve local /api/tts/audio/{key}.mp3
    uploaded_url = _try_supabase_storage_url(key, local_path=out_path)
    return {
        "audio_url": uploaded_url or f"/api/tts/audio/{key}.mp3",
        "cache_key": key,
        "cached": was_cached,
    }


@router.get("/audio/{cache_key}.mp3")
def serve_tts_audio(cache_key: str) -> FileResponse:
    key = _sanitize_key(cache_key)
    path = AUDIO_DIR / f"{key}.mp3"
    if not path.exists():
        raise HTTPException(status_code=404, detail="Audio file not found.")
    return FileResponse(
        path=str(path),
        media_type="audio/mpeg",
        filename=f"{key}.mp3",
        headers={"Accept-Ranges": "bytes"},
    )
