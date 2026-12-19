from __future__ import annotations

import json
import re
import time
from pathlib import Path
from typing import Any

from app.config import settings
from app.schemas import (
    AdaptiveBlockSchema,
    ChapterSchema,
    DetectedChapter,
    DiagramPromptSchema,
    PyqOrExerciseSchema,
    StructuredPointSchema,
    TopicSchema,
)
from app.services.chunker import sha256_text
from app.services.pdf_parser import ExtractedPage, format_page_for_llm


class RateLimitPausedError(RuntimeError):
    """Raised when Gemini HTTP 429 retries are exhausted so job can resume later."""


_LAST_CALL_TS: float = 0.0


def _cache_path(prompt_hash: str) -> Path:
    return settings.CACHE_DIR / f"{prompt_hash}.json"


def _respect_rate_limit(delay_seconds: float) -> None:
    global _LAST_CALL_TS
    now = time.monotonic()
    elapsed = now - _LAST_CALL_TS
    if _LAST_CALL_TS > 0 and elapsed < delay_seconds:
        time.sleep(delay_seconds - elapsed)
    _LAST_CALL_TS = time.monotonic()


def _call_gemini_text(
    prompt: str,
    delay_seconds: float | None = None,
    response_mime_type: str = "application/json",
) -> str:
    """Rate-limit-safe, SHA-256-cached Gemini API call with exponential backoff."""
    cache_key = sha256_text(f"{settings.GEMINI_MODEL}:{response_mime_type}:{prompt}")
    cpath = _cache_path(cache_key)
    if cpath.exists():
        cached = json.loads(cpath.read_text(encoding="utf-8"))
        return str(cached["response"])

    if not settings.GEMINI_API_KEY:
        raise RuntimeError("GEMINI_API_KEY_MISSING")

    from google import genai
    from google.genai import types

    client = genai.Client(api_key=settings.GEMINI_API_KEY)
    delay = delay_seconds if delay_seconds is not None else settings.REQUEST_DELAY_SECONDS

    last_exc: Exception | None = None
    for attempt in range(settings.MAX_RETRIES):
        _respect_rate_limit(delay)
        try:
            config = types.GenerateContentConfig(
                temperature=0.2,
                response_mime_type=response_mime_type,
            )
            response = client.models.generate_content(
                model=settings.GEMINI_MODEL,
                contents=prompt,
                config=config,
            )
            text = (response.text or "").strip()
            cpath.write_text(
                json.dumps({"response": text}, ensure_ascii=False),
                encoding="utf-8",
            )
            return text
        except Exception as exc:
            last_exc = exc
            msg = str(exc).lower()
            is_rate_limit = "429" in msg or "resource_exhausted" in msg or "quota" in msg
            if is_rate_limit:
                backoff = min(64.0, (2 ** (attempt + 1)) * 2.0)
                time.sleep(backoff)
                continue
            if attempt < 2:
                time.sleep(2.0)
                continue
            break

    if last_exc and (
        "429" in str(last_exc).lower()
        or "resource_exhausted" in str(last_exc).lower()
        or "quota" in str(last_exc).lower()
    ):
        raise RateLimitPausedError(str(last_exc))

    raise RuntimeError(f"Gemini call failed: {last_exc}")


def _extract_json_object(raw_text: str) -> dict[str, Any]:
    cleaned = raw_text.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    cleaned = re.sub(r",\s*([}\]])", r"\1", cleaned)
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        start = cleaned.find("{")
        end = cleaned.rfind("}")
        if start != -1 and end > start:
            snippet = re.sub(r",\s*([}\]])", r"\1", cleaned[start : end + 1])
            return json.loads(snippet)
        raise


def _fallback_chapter_from_pages(
    book_id: str,
    chapter_meta: DetectedChapter,
    pages: list[ExtractedPage],
) -> ChapterSchema:
    """
    Deterministic zero-LLM fallback used only when GEMINI_API_KEY is not configured.
    Preserves exact page text without fabricating content.
    """
    topics: list[TopicSchema] = []
    diagrams: list[DiagramPromptSchema] = []

    for idx, page in enumerate(pages, start=1):
        for cap in page.figure_captions:
            fig_code = cap.split()[0] + " " + (cap.split()[1] if len(cap.split()) > 1 else "")
            diagrams.append(
                DiagramPromptSchema(
                    figure_code=fig_code.strip(),
                    caption=cap,
                    description=f"Textbook figure on Page {page.page_number}: {cap}",
                    labels=[],
                )
            )

        paragraphs = [p.strip() for p in page.text.split("\n\n") if p.strip()]
        blocks = [
            AdaptiveBlockSchema(
                id=f"ch{chapter_meta.chapter_number}-p{page.page_number}-b{b_idx}",
                heading=f"Page {page.page_number} — Section {b_idx}",
                text=para,
                analogy="Configure GEMINI_API_KEY in backend/.env to generate everyday analogies & tricky-word pop-outs.",
            )
            for b_idx, para in enumerate(paragraphs[:8], start=1)
        ]

        topics.append(
            TopicSchema(
                id=f"{book_id}-ch{chapter_meta.chapter_number}-p{page.page_number}",
                number=f"{chapter_meta.chapter_number}.{idx}",
                title=f"Page {page.page_number} Study Content",
                page_range=f"Page {page.page_number}",
                read_minutes=max(3, len(page.text.split()) // 130),
                summary=f"Extracted verbatim from Page {page.page_number} of the uploaded PDF.",
                blocks=blocks,
                diagrams=diagrams if idx == 1 else [],
                solved_examples=[],
            )
        )

    return ChapterSchema(
        id=f"ch-{chapter_meta.chapter_number}",
        number=chapter_meta.chapter_number,
        title=chapter_meta.title,
        subtitle=f"Pages {chapter_meta.start_page}-{chapter_meta.end_page}",
        page_range=f"{chapter_meta.start_page}-{chapter_meta.end_page}",
        topics=topics,
        lmr=[
            f"Verbatim extraction completed for Pages {chapter_meta.start_page}-{chapter_meta.end_page}.",
            "Add GEMINI_API_KEY in backend/.env and click Retry Chapter to generate full dyslexia-friendly notes, glossary, formulas, and quizzes.",
        ],
        audio_summary=f"Chapter {chapter_meta.chapter_number}: {chapter_meta.title} covers pages {chapter_meta.start_page} to {chapter_meta.end_page}.",
    )


def synthesize_chapter_with_gemini(
    book_id: str,
    subject_name: str,
    grade: str,
    board: str,
    chapter_meta: DetectedChapter,
    pages: list[ExtractedPage],
    delay_seconds: float | None = None,
) -> ChapterSchema:
    """
    Convert raw PDF pages for one chapter into full-depth interactive textbook JSON
    using strict Pydantic schema validation and free-tier rate-limit protection.
    """
    if not settings.GEMINI_API_KEY:
        return _fallback_chapter_from_pages(book_id, chapter_meta, pages)

    joined_pages = "\n\n".join(format_page_for_llm(p) for p in pages)
    content_len = len(joined_pages)
    target_modules = (
        "2 focused modules"
        if content_len < 3000
        else "3 to 5 modules"
        if content_len < 12000
        else "6 to 10 modules"
    )
    # Keep prompt within safe context budget while preserving full chapter text
    if content_len > 48000:
        joined_pages = joined_pages[:48000]

    prompt = f"""You are a senior {board} ({grade}) educator and dyslexia-accessibility specialist.
Convert the following document pages from "{subject_name}" into a FULL-DEPTH interactive digital study JSON.

CRITICAL RULES:
1. NO flashcard summaries! Preserve EVERY concept, law, definition, derivation step, activity box ("Try this", "Use your brain power!", "Do you know?", "Always remember", "Can you recall?"), table, formula, figure caption ("Fig X.Y"), solved example, and exercise found in the source pages.
2. Dynamically structure "topics" into {target_modules} based on the actual depth and length of the provided pages (do NOT pad short texts or artificially cap rich chapters).
3. Make prose dyslexia-friendly: break explanations into clear 2-3 line paragraphs, wrap difficult terms inline as [[key]] (e.g., [[centripetal]]), and include an Everyday Analogy for every block.
4. For every [[key]] used inline, include a matching entry in "glossary".
5. Adapt all examples and context strictly to the document's actual domain ({board} / {grade}); do not force unrelated board labels.
6. Never invent facts not present in the source pages. Set exam_year to "Textbook Exercise" for document questions.

Chapter {chapter_meta.chapter_number}: {chapter_meta.title} (Pages {chapter_meta.start_page}-{chapter_meta.end_page})

Return ONLY valid JSON matching this exact structure:
{{
  "id": "ch-{chapter_meta.chapter_number}",
  "number": {chapter_meta.chapter_number},
  "title": "{chapter_meta.title}",
  "subtitle": "concise 1-line chapter subtitle",
  "page_range": "{chapter_meta.start_page}-{chapter_meta.end_page}",
  "topics": [
    {{
      "id": "ch{chapter_meta.chapter_number}-t1",
      "number": "{chapter_meta.chapter_number}.1",
      "title": "Exact Subtopic Title",
      "page_range": "Page X-Y",
      "read_minutes": 6,
      "summary": "1-sentence overview",
      "blocks": [
        {{
          "id": "b1",
          "heading": "Section Heading",
          "text": "Full explanation with [[tricky_key]] markers.",
          "analogy": "Everyday analogy for Indian 10th-grade students.",
          "derivation_steps": ["step 1", "step 2"],
          "callout": {{"type": "Try this", "title": "...", "body": "..."}}
        }}
      ],
      "diagrams": [
        {{"figure_code": "Fig X.Y", "caption": "...", "description": "...", "labels": ["label1", "label2"]}}
      ],
      "solved_examples": [
        {{
          "id": "ex1",
          "title": "...",
          "problem": "...",
          "given": ["..."],
          "formula": "...",
          "steps": ["..."],
          "answer": "...",
          "marking_breakdown": {{"given": "½ Mark", "formula": "½ Mark", "substitution": "1 Mark", "final_answer": "1 Mark"}}
        }}
      ]
    }}
  ],
  "glossary": [
    {{
      "key": "tricky_key",
      "word": "Word",
      "phonetic": "FO-net-ik",
      "plain_meaning": "Simple 1-sentence meaning",
      "textbook_definition": "Exact textbook definition",
      "mental_picture": "Visual cue",
      "pronunciation_hint": "How to say it",
      "everyday_analogy": "Simple real-life comparison"
    }}
  ],
  "formulas": [
    {{"name": "...", "formula": "...", "si_unit": "...", "cgs_unit": "...", "symbols": "...", "when_to_use": "..."}}
  ],
  "exercises": [
    {{
      "id": "q1",
      "chapter_id": "ch-{chapter_meta.chapter_number}",
      "topic_id": "ch{chapter_meta.chapter_number}-t1",
      "exam_year": "Textbook Exercise",
      "marks": 2,
      "question_type": "Scientific Reason",
      "question": "...",
      "structured_answer": [{{"point": "...", "mark_allocation": "1 Mark"}}],
      "source": "textbook_exercise"
    }}
  ],
  "lmr": ["High-yield revision bullet 1", "Give scientific reason summary 2"],
  "audio_summary": "Calm 3-4 sentence spoken chapter conclusion.",
  "quiz": [
    {{
      "id": "qz1",
      "topic_id": "ch{chapter_meta.chapter_number}-t1",
      "question": "...",
      "options": ["A", "B", "C", "D"],
      "correct_index": 0,
      "explanation": "1-line plain-English explanation",
      "tricky_words": ["tricky_key"]
    }}
  ]
}}

SOURCE TEXTBOOK PAGES:
{joined_pages}
"""

    try:
        raw = _call_gemini_text(prompt, delay_seconds=delay_seconds, response_mime_type="application/json")
        parsed = _extract_json_object(raw)
        return ChapterSchema.model_validate(parsed)
    except RateLimitPausedError:
        raise
    except Exception:
        return _fallback_chapter_from_pages(book_id, chapter_meta, pages)


def answer_rag_question(
    question: str,
    retrieved_chunks: list[dict[str, Any]],
    dyslexia_friendly: bool = True,
) -> tuple[str, bool]:
    """Answer strictly grounded in retrieved textbook chunks with page citations."""
    if not retrieved_chunks:
        return (
            "I could not find any matching passages in this uploaded textbook PDF. Try rephrasing with a chapter or topic keyword.",
            False,
        )

    context_blocks = "\n\n".join(
        f"[Source: Page {c['page_number']}, {c['topic_title']}]\n{c['content']}"
        for c in retrieved_chunks
    )

    if not settings.GEMINI_API_KEY:
        top = retrieved_chunks[0]
        return (
            f"Based on Page {top['page_number']} ({top['topic_title']}):\n\n{top['content'][:700]}...\n\n(Add GEMINI_API_KEY in backend/.env for synthesized dyslexia-friendly Q&A answers.)",
            True,
        )

    style_note = (
        "Use short 2-line paragraphs, simple plain English, and bullet points suitable for a dyslexic 10th-grade student."
        if dyslexia_friendly
        else "Be concise and accurate."
    )
    prompt = f"""You are a helpful SSC Board tutor. Answer the student's question STRICTLY using ONLY the textbook excerpts below.
- Always cite the exact page number and topic in brackets, e.g. (Source: Page 7, Newton's Universal Law).
- If the answer is NOT present in the excerpts, say: "This is not covered in the uploaded textbook pages I retrieved." Never invent information.
- {style_note}

TEXTBOOK EXCERPTS:
{context_blocks}

STUDENT QUESTION:
{question}
"""
    answer = _call_gemini_text(prompt, delay_seconds=1.0, response_mime_type="text/plain")
    return answer, True


def extract_pyqs_from_paper_pages(
    book_id: str,
    pages: list[ExtractedPage],
) -> list[PyqOrExerciseSchema]:
    """Extract questions from an official Board paper PDF without fabricating years."""
    pyqs: list[PyqOrExerciseSchema] = []
    q_counter = 1
    for page in pages:
        for line in page.text.splitlines():
            stripped = line.strip()
            if re.match(r"^(?:Q\.?\s*\d+|\(\d+\)|\d+\.)\s+.{15,}", stripped):
                pyqs.append(
                    PyqOrExerciseSchema(
                        id=f"{book_id}-pyq-{q_counter}",
                        chapter_id="ch-1",
                        topic_id="",
                        exam_year="Official Uploaded Paper",
                        marks=2,
                        question_type="Scientific Reason",
                        question=stripped,
                        structured_answer=[
                            StructuredPointSchema(
                                point=f"Extracted from Page {page.page_number} of uploaded Board paper.",
                                mark_allocation="2 Marks",
                            )
                        ],
                        source="official_paper",
                    )
                )
                q_counter += 1
    return pyqs
