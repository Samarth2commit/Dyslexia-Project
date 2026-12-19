from __future__ import annotations

import json
import re
from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, Request
from pydantic import BaseModel, Field

from app.rate_limit import limiter
from app.services.llm_engine import _call_gemini_text, _extract_json_object
from app.services.supabase_client import get_supabase_client

router = APIRouter(prefix="/api/glossary", tags=["glossary"])

_MEMORY_CACHE: dict[str, dict[str, Any]] = {}


class GlossaryLookupRequest(BaseModel):
    word: str = Field(..., min_length=1, max_length=80)
    sentence: str = Field(default="", max_length=1000)
    chapter_title: str = Field(default="", max_length=200)
    subject: str = Field(default="", max_length=200)


def _split_syllables(word: str) -> str:
    core = re.sub(r"[^a-zA-Z]", "", word)
    if len(core) < 5:
        return word
    chunks = re.findall(
        r"[^aeiouyAEIOUY]*[aeiouyAEIOUY]+(?:[^aeiouyAEIOUY](?![aeiouyAEIOUY]))?",
        core,
    )
    if not chunks or len(chunks) <= 1:
        return word
    return " · ".join(chunks)


def _fallback_entry(req: GlossaryLookupRequest) -> dict[str, Any]:
    clean = req.word.strip()
    syllables = _split_syllables(clean)
    lower = clean.lower()
    pos = "Noun"
    grammar_hint = "Names a key idea or thing in this topic."
    if lower.endswith("ly"):
        pos = "Adverb"
        grammar_hint = "Describes HOW or in what direction an action happens."
    elif lower.endswith(("ed", "ing", "es")):
        pos = "Verb"
        grammar_hint = "Describes an action or change taking place."
    elif lower.endswith(("ive", "al", "ous", "ic", "able")):
        pos = "Adjective"
        grammar_hint = "Describes a property or quality of something."

    chap_label = req.chapter_title.strip() or req.subject.strip() or "this chapter"
    return {
        "word": clean,
        "syllables": syllables,
        "phonetic": syllables.replace(" · ", "-").upper(),
        "ipa": "",
        "part_of_speech": pos,
        "grammar_hint": grammar_hint,
        "general_meaning": f"An important word meaning '{clean}' used in everyday and school reading.",
        "context_meaning": f"In {chap_label}: helps explain how the concept works in this sentence.",
        "visual_cue": "📖",
        "cached": False,
        "fallback": True,
    }


@router.post("/lookup")
@limiter.limit("30/minute")
def lookup_glossary_word(request: Request, req: GlossaryLookupRequest) -> dict[str, Any]:
    """Return Wikipedia-style pronunciation, grammar, and chapter-contextual meaning for any word."""
    clean_word = re.sub(r"[^\w'-]", "", req.word.strip()) or req.word.strip()
    if not clean_word:
        return _fallback_entry(req)

    cache_key = (
        f"glossary_{re.sub(r'[^a-z0-9]+', '_', clean_word.lower())}_"
        f"{re.sub(r'[^a-z0-9]+', '_', req.chapter_title.lower().strip())}"
    )

    if cache_key in _MEMORY_CACHE:
        return {**_MEMORY_CACHE[cache_key], "cached": True}

    sb = get_supabase_client()
    if sb is not None:
        try:
            res = sb.table("study_cache").select("payload").eq("cache_key", cache_key).limit(1).execute()
            if res.data and isinstance(res.data[0].get("payload"), dict):
                payload = {**res.data[0]["payload"], "cached": True}
                _MEMORY_CACHE[cache_key] = payload
                return payload
        except Exception:
            pass

    prompt = f"""
You are a dyslexia-friendly 10th SSC Maharashtra Board tutor.
Explain the word "{clean_word}" for a 15-year-old dyslexic student reading "{req.chapter_title or 'Science/Math'}" ({req.subject or '10th SSC'}).
Sentence context: "{req.sentence[:400]}"

Return ONLY valid JSON with these exact keys:
{{
  "word": "{clean_word}",
  "syllables": "dot-separated syllables like ver · ti · cal · ly",
  "phonetic": "Wikipedia-style plain respelling like VER-tih-kuh-lee",
  "ipa": "subtle IPA like /ˈvɜː.tɪ.kəl.i/",
  "part_of_speech": "Adverb | Verb | Noun | Adjective | Preposition",
  "grammar_hint": "1 short plain-English line, e.g. Describes HOW an object moves.",
  "general_meaning": "Simple everyday meaning in <= 12 words.",
  "context_meaning": "Meaning tied directly to {req.chapter_title or 'this chapter'} in <= 16 words.",
  "visual_cue": "1 matching emoji"
}}
"""
    raw = _call_gemini_text(prompt)
    parsed = _extract_json_object(raw) if raw else None

    if parsed and parsed.get("general_meaning") and parsed.get("context_meaning"):
        result: dict[str, Any] = {
            "word": str(parsed.get("word") or clean_word),
            "syllables": str(parsed.get("syllables") or _split_syllables(clean_word)),
            "phonetic": str(parsed.get("phonetic") or clean_word.upper()),
            "ipa": str(parsed.get("ipa") or ""),
            "part_of_speech": str(parsed.get("part_of_speech") or "Word"),
            "grammar_hint": str(parsed.get("grammar_hint") or ""),
            "general_meaning": str(parsed.get("general_meaning")),
            "context_meaning": str(parsed.get("context_meaning")),
            "visual_cue": str(parsed.get("visual_cue") or "📖"),
            "cached": False,
            "fallback": False,
        }
        _MEMORY_CACHE[cache_key] = result
        if sb is not None:
            try:
                sb.table("study_cache").upsert(
                    {
                        "cache_key": cache_key,
                        "payload": result,
                        "updated_at": datetime.now(timezone.utc).isoformat(),
                    },
                    on_conflict="cache_key",
                ).execute()
            except Exception:
                pass
        return result

    fallback = _fallback_entry(req)
    _MEMORY_CACHE[cache_key] = fallback
    return fallback
