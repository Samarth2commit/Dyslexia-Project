import asyncio
import hashlib
import logging
import re
from pathlib import Path

logger = logging.getLogger("dyslexia_backend.tts")

AUDIO_CACHE_DIR = Path(__file__).resolve().parent.parent / "media" / "audio"
AUDIO_CACHE_DIR.mkdir(parents=True, exist_ok=True)

DEFAULT_VOICE = "en-US-AriaNeural"
_FILENAME_RE = re.compile(r"^[a-f0-9]{16,64}\.mp3$")


def clean_tts_text(raw: str) -> str:
    """Strip [[double_bracket]] markers and underscores for natural speech."""
    def _replace(match: re.Match[str]) -> str:
        return match.group(1).replace("_", " ")

    cleaned = re.sub(r"\[\[([^\]]+)\]\]", _replace, raw)
    return " ".join(cleaned.split())


def _format_edge_rate(rate: float) -> str:
    clamped = min(1.25, max(0.65, rate))
    pct = round((clamped - 1.0) * 100)
    return f"{pct:+d}%"


def _cache_key(clean_text: str, rate: float, voice: str) -> str:
    rate_str = _format_edge_rate(rate)
    digest = hashlib.sha256(
        f"{voice}|{rate_str}|{clean_text}".encode("utf-8")
    ).hexdigest()[:24]
    return f"{digest}.mp3"


async def generate_tts_audio(
    raw_text: str,
    rate: float = 0.9,
    voice: str = DEFAULT_VOICE,
) -> tuple[str, str]:
    """
    Generate (or return cached) MP3 audio via edge-tts.
    Returns (filename, relative_url) or ("", "") if generation fails.
    """
    clean = clean_tts_text(raw_text)
    if not clean:
        return "", ""

    filename = _cache_key(clean, rate, voice)
    target_path = AUDIO_CACHE_DIR / filename
    relative_url = f"/api/tts/audio/{filename}"

    if target_path.is_file() and target_path.stat().st_size > 0:
        return filename, relative_url

    tmp_path = AUDIO_CACHE_DIR / f".{filename}.tmp"
    try:
        import edge_tts

        communicate = edge_tts.Communicate(
            clean,
            voice=voice,
            rate=_format_edge_rate(rate),
        )
        await asyncio.wait_for(communicate.save(str(tmp_path)), timeout=12.0)
        if tmp_path.is_file() and tmp_path.stat().st_size > 0:
            tmp_path.replace(target_path)
            return filename, relative_url
    except Exception as exc:
        logger.warning("edge-tts generation failed (%s); falling back safely.", exc)
        if tmp_path.exists():
            try:
                tmp_path.unlink()
            except OSError:
                pass

    return "", ""


def resolve_audio_path(filename: str) -> Path | None:
    """Safely resolve a cached MP3 filename inside AUDIO_CACHE_DIR."""
    if not _FILENAME_RE.match(filename):
        return None
    candidate = AUDIO_CACHE_DIR / filename
    if candidate.is_file():
        return candidate
    return None
