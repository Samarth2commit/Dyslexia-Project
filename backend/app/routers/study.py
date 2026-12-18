from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

from fastapi import APIRouter

from app.config import settings
from app.services.llm_engine import _call_gemini_text, _extract_json_object
from app.services.storage import load_book_record
from app.services.vector_store import query_similar_chunks

router = APIRouter(prefix="/api/study", tags=["study-adaptive"])


def _resolve_chapter(book_id: str, chapter_id: str) -> tuple[int, str]:
    record = load_book_record(book_id)
    if record:
        for ch in record.get("chapters", []):
            if str(ch.get("id")) == chapter_id:
                return int(ch.get("number", 1)), str(ch.get("title", chapter_id))
            slug = re.sub(r"[^a-z0-9]+", "-", str(ch.get("title", "")).lower()).strip("-")
            if slug == chapter_id.lower():
                return int(ch.get("number", 1)), str(ch.get("title", chapter_id))
    m = re.search(r"(\d+)$", chapter_id)
    chap_num = int(m.group(1)) if m else 1
    return chap_num, f"Chapter {chap_num}"


def _cache_file(kind: str, book_id: str, chapter_number: int) -> Path:
    safe_book = re.sub(r"[^a-zA-Z0-9_-]", "", book_id)
    return settings.CACHE_DIR / f"{kind}_{safe_book}_ch{chapter_number}.json"


@router.post("/{book_id}/chapters/{chapter_id}/adapt")
def adapt_chapter_reading(book_id: str, chapter_id: str) -> dict[str, Any]:
    """Return dyslexia-friendly chunked paragraphs, key terms, and 3-point summary."""
    chap_num, chap_title = _resolve_chapter(book_id, chapter_id)
    cpath = _cache_file("adapt", book_id, chap_num)
    if cpath.exists():
        try:
            return json.loads(cpath.read_text(encoding="utf-8"))
        except Exception:
            pass

    hits = query_similar_chunks(
        book_id=book_id,
        query=f"{chap_title} key concepts definitions summary",
        top_k=5,
        chapter_number=chap_num,
    )
    if not hits:
        hits = query_similar_chunks(book_id=book_id, query=chap_title, top_k=4, chapter_number=None)

    context = "\n\n".join(
        f"[Page {h.get('page_number', '?')}]: {h.get('content', '')[:500]}"
        for h in hits
    )

    prompt = f"""
You are an accessibility-focused 10th SSC Maharashtra Board tutor.
Using ONLY these textbook passages for {book_id} — {chap_title}:
{context}

Return ONLY valid JSON:
{{
  "chunks": [
    {{"heading": "Short Clear Heading", "text": "2-3 short, dyslexia-friendly sentences with simple words.", "analogy": "One everyday Indian student analogy."}}
  ],
  "key_terms": [
    {{"term": "Key Term", "definition": "Simple 1-sentence meaning."}}
  ],
  "revision_summary": [
    "Point 1",
    "Point 2",
    "Point 3"
  ]
}}
Provide 3 chunks, 4 key_terms, and 3 revision_summary points.
"""
    result: dict[str, Any] | None = None
    if context.strip():
        try:
            raw = _call_gemini_text(prompt, delay_seconds=1.0, response_mime_type="application/json")
            parsed = _extract_json_object(raw)
            if parsed.get("chunks"):
                result = {
                    "book_id": book_id,
                    "chapter_id": chapter_id,
                    "chapter_number": chap_num,
                    "chapter_title": chap_title,
                    "chunks": parsed.get("chunks", [])[:4],
                    "key_terms": parsed.get("key_terms", [])[:6],
                    "revision_summary": parsed.get("revision_summary", [])[:3],
                    "grounded": True,
                }
        except Exception:
            result = None

    if result is None:
        fallback_chunks = [
            {
                "heading": f"{chap_title} — Passage {idx + 1} (p. {h.get('page_number', '?')})",
                "text": str(h.get("content", ""))[:320].strip(),
                "analogy": "Read one short idea at a time and connect the bold keywords.",
            }
            for idx, h in enumerate(hits[:3])
        ] or [
            {
                "heading": chap_title,
                "text": f"Core concepts for {chap_title} broken into short, calm reading blocks.",
                "analogy": "Focus on one step before moving to the next.",
            }
        ]
        result = {
            "book_id": book_id,
            "chapter_id": chapter_id,
            "chapter_number": chap_num,
            "chapter_title": chap_title,
            "chunks": fallback_chunks,
            "key_terms": [
                {"term": chap_title, "definition": f"Main chapter topic in {book_id}."}
            ],
            "revision_summary": [
                f"Understand the core rule of {chap_title}.",
                "Review the textbook diagram and units.",
                "Practice 2–3 SSC Board PYQs for full marks.",
            ],
            "grounded": len(hits) > 0,
        }

    cpath.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    return result


@router.get("/{book_id}/chapters/{chapter_id}/visuals")
def get_chapter_visuals(book_id: str, chapter_id: str) -> dict[str, Any]:
    """Generate and cache a structured interactive diagram/step-animation payload."""
    chap_num, chap_title = _resolve_chapter(book_id, chapter_id)
    vpath = _cache_file("visuals", book_id, chap_num)
    if vpath.exists():
        try:
            return json.loads(vpath.read_text(encoding="utf-8"))
        except Exception:
            pass

    hits = query_similar_chunks(
        book_id=book_id,
        query=f"{chap_title} diagram figure process steps",
        top_k=4,
        chapter_number=chap_num,
    )
    context = "\n".join(str(h.get("content", ""))[:400] for h in hits)

    prompt = f"""
Create a simple visual concept flow for 10th SSC {book_id} — {chap_title}.
Textbook context:
{context}

Return ONLY valid JSON:
{{
  "title": "{chap_title} — Interactive Concept Map",
  "caption": "1-sentence visual summary",
  "steps": [
    {{"step": 1, "label": "Short Label", "detail": "1 short sentence explaining this stage"}}
  ]
}}
Provide 4 clear steps.
"""
    payload: dict[str, Any] | None = None
    if context.strip():
        try:
            raw = _call_gemini_text(prompt, delay_seconds=1.0, response_mime_type="application/json")
            parsed = _extract_json_object(raw)
            if parsed.get("steps"):
                payload = {
                    "book_id": book_id,
                    "chapter_id": chapter_id,
                    "chapter_number": chap_num,
                    "title": str(parsed.get("title", f"{chap_title} — Visual Guide")),
                    "caption": str(parsed.get("caption", f"Step-by-step concept flow for {chap_title}.")),
                    "steps": parsed.get("steps", [])[:5],
                    "grounded": True,
                }
        except Exception:
            payload = None

    if payload is None:
        payload = {
            "book_id": book_id,
            "chapter_id": chapter_id,
            "chapter_number": chap_num,
            "title": f"{chap_title} — Step-by-Step Concept Flow",
            "caption": f"Visual breakdown of {chap_title} from your Maharashtra SSC textbook.",
            "steps": [
                {"step": 1, "label": "Core Principle", "detail": f"Identify the main law or rule in {chap_title}."},
                {"step": 2, "label": "Key Variables / Terms", "detail": "Note the symbols, units, or key definitions."},
                {"step": 3, "label": "How It Works", "detail": "Connect cause and effect step by step."},
                {"step": 4, "label": "Board Exam Application", "detail": "Apply to a 2-mark or 3-mark SSC question."},
            ],
            "grounded": len(hits) > 0,
        }

    vpath.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    return payload
