from __future__ import annotations

import hashlib
import re
from pathlib import Path
from typing import Optional

import edge_tts
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel

from app.config import BASE_DIR

router = APIRouter(prefix="/api/tts", tags=["tts"])

AUDIO_DIR: Path = BASE_DIR / "storage" / "audio"
AUDIO_DIR.mkdir(parents=True, exist_ok=True)


class TtsGenerateRequest(BaseModel):
    text: str
    voice: str = "en-IN-NeerjaNeural"
    rate: str = "-10%"
    cache_key: Optional[str] = None


def _sanitize_key(raw: str) -> str:
    cleaned = re.sub(r"[^a-zA-Z0-9_-]", "", raw)
    return cleaned[:64] or "tts-audio"


@router.post("/generate")
async def generate_tts(req: TtsGenerateRequest) -> dict[str, object]:
    text = req.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Text must not be empty.")

    if req.cache_key:
        key = _sanitize_key(req.cache_key)
    else:
        digest = hashlib.sha256(f"{req.voice}:{req.rate}:{text}".encode("utf-8")).hexdigest()[:24]
        key = f"tts-{digest}"

    out_path = AUDIO_DIR / f"{key}.mp3"
    if out_path.exists() and out_path.stat().st_size > 0:
        return {
            "audio_url": f"/api/tts/audio/{key}.mp3",
            "cache_key": key,
            "cached": True,
        }

    try:
        communicate = edge_tts.Communicate(text=text[:3000], voice=req.voice, rate=req.rate)
        await communicate.save(str(out_path))
    except Exception as exc:
        if out_path.exists():
            out_path.unlink(missing_ok=True)
        raise HTTPException(status_code=503, detail=f"TTS generation failed: {exc}") from exc

    return {
        "audio_url": f"/api/tts/audio/{key}.mp3",
        "cache_key": key,
        "cached": False,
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
