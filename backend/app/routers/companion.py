from __future__ import annotations

import json
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Annotated, Literal, Optional

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field, StringConstraints

from app.config import settings
from app.rate_limit import limiter
from app.services.llm_engine import (
    RateLimitPausedError,
    _call_gemini_text,
    _extract_json_object,
)
from app.services.state_store import list_records, upsert_record
from app.services.storage import list_book_records
from app.services.vector_store import query_similar_chunks

router = APIRouter(prefix="/api/companion", tags=["companion"])


class ChatHistoryItem(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class CompanionAskRequest(BaseModel):
    question: Annotated[
        str,
        StringConstraints(strip_whitespace=True, min_length=1, max_length=1000),
    ]
    book_id: str = "science-1"
    chapter_number: Optional[int] = None
    topic_id: Optional[str] = None
    topic_title: Optional[str] = None
    scope: Literal["topic", "chapter", "all_books"] = "chapter"
    mode: Literal["simple", "in_depth"] = "simple"
    chat_history: list[ChatHistoryItem] = Field(default_factory=list)
    student_id: str = "default"
    wellbeing_mood: Optional[str] = None


class FormulaBlock(BaseModel):
    equation: str
    meaning: str


class CompanionCitation(BaseModel):
    book: str
    chapter: int
    page: int
    section: str


class CompanionAskResponse(BaseModel):
    answer: str
    analogy: str = ""
    formula_block: Optional[FormulaBlock] = None
    mascot_mood: Literal["explaining", "celebrating", "encouraging"] = "explaining"
    citations: list[CompanionCitation] = Field(default_factory=list)
    follow_up_questions: list[str] = Field(default_factory=list)
    offline_fallback: bool = False


class CompanionFeedbackRequest(BaseModel):
    message_id: str
    rating: Literal["up", "down"]
    comment: Optional[str] = None


@router.post("/ask", response_model=CompanionAskResponse)
@limiter.limit("15/minute")
def ask_companion(request: Request, req: CompanionAskRequest) -> CompanionAskResponse:
    if not req.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")
    # 1. Semantic query expansion using active topic/chapter context
    expanded_query = req.question
    if req.topic_title:
        expanded_query = f"{req.topic_title}: {req.question}"
    elif req.chapter_number:
        expanded_query = f"Chapter {req.chapter_number}: {req.question}"

    chapter_filter = (
        req.chapter_number if req.scope in ("topic", "chapter") else None
    )

    retrieved: list[dict] = []
    if req.scope == "all_books":
        for book in list_book_records()[:5]:
            hits = query_similar_chunks(
                book_id=book.book_id,
                query=expanded_query,
                top_k=3,
                chapter_number=None,
            )
            for h in hits:
                h["book_label"] = book.subject_name
            retrieved.extend(hits)
        retrieved.sort(key=lambda x: x.get("similarity", 0.0), reverse=True)
        retrieved = retrieved[:6]
    else:
        hits = query_similar_chunks(
            book_id=req.book_id,
            query=expanded_query,
            top_k=5,
            chapter_number=chapter_filter,
        )
        # Strict subject isolation: if chapter-scoped search yields nothing, retry within the SAME book_id only
        if not hits and chapter_filter is not None:
            hits = query_similar_chunks(
                book_id=req.book_id,
                query=expanded_query,
                top_k=5,
                chapter_number=None,
            )
        for h in hits:
            h["book_label"] = req.book_id
        retrieved = hits

    citations = [
        CompanionCitation(
            book=str(h.get("book_label", req.book_id)),
            chapter=int(h.get("chapter_number", req.chapter_number or 1)),
            page=int(h.get("page_number", 1)),
            section=str(h.get("topic_title", "Textbook Section")),
        )
        for h in retrieved[:4]
    ]

    if not retrieved or not settings.GEMINI_API_KEY:
        return CompanionAskResponse(
            answer="I can only answer questions grounded in your Maharashtra 10th SSC textbook, and I don't have live AI access right now. Please try again in a few seconds!",
            analogy="Think of it step by step—each small idea builds on the previous one.",
            mascot_mood="encouraging",
            citations=citations,
            follow_up_questions=[
                "Explain this in super simple words",
                "Give me an everyday analogy",
                "What Board exam questions come from here?",
            ],
            offline_fallback=True,
        )

    context_text = "\n\n".join(
        f"[Book: {c.get('book_label', req.book_id)}, Ch {c.get('chapter_number')}, Page {c.get('page_number')}, Section: {c.get('topic_title')}]\n{c.get('content')}"
        for c in retrieved
    )
    history_text = "\n".join(
        f"{m.role.upper()}: {m.content}" for m in req.chat_history[-4:]
    )

    mode_instruction = (
        "SIMPLE MODE (for slow learners & dyslexic students): Use short 2-line paragraphs, zero unnecessary jargon, and a warm everyday analogy."
        if req.mode == "simple"
        else "FULL DEPTH MODE: Give the complete Balbharati textbook explanation including laws, derivations, formulas, SI units, and SSC Board marking points."
    )

    mood_note = ""
    if req.wellbeing_mood in ("rough", "low"):
        mood_note = "\nSUPPORTIVE TONE OVERRIDE: The student is having a low-energy or rough day. Be extra warm, reassuring, keep steps tiny (1-2 short sentences each), and avoid overwhelming them."

    prompt = f"""You are Sparky, a kind, patient, encouraging older-friend AI study companion for a 10th Standard Maharashtra State Board (SSC / Balbharati) student.
Answer STRICTLY using the retrieved Balbharati textbook chunks below (Subject: {req.book_id}). Never hallucinate facts not in the chunks, and never mix in unrelated subjects.
If the student's question is completely outside the 10th SSC syllabus or unrelated to the retrieved chunks (for example, sports, movies, or another unrelated subject), set "in_syllabus": false and politely say you can only help with their 10th SSC textbook topics.
{mode_instruction}{mood_note}

RECENT CHAT:
{history_text}

RETRIEVED TEXTBOOK CHUNKS:
{context_text}

STUDENT QUESTION:
{req.question}

Return ONLY valid JSON:
{{
  "in_syllabus": true,
  "answer": "clear dyslexia-friendly answer citing page numbers naturally",
  "analogy": "one simple everyday analogy tailored to an Indian 10th-grade student",
  "formula_block": {{"equation": "optional formula or empty", "meaning": "symbol legend"}} or null,
  "mascot_mood": "explaining",
  "follow_up_questions": ["follow-up 1", "follow-up 2", "follow-up 3"]
}}
"""
    try:
        raw = _call_gemini_text(prompt, delay_seconds=1.5, response_mime_type="application/json")
        parsed = _extract_json_object(raw)
        in_syllabus = parsed.get("in_syllabus", True) is not False
        fb = parsed.get("formula_block")
        formula_obj = (
            FormulaBlock(
                equation=str(fb.get("equation", "")),
                meaning=str(fb.get("meaning", "")),
            )
            if in_syllabus and isinstance(fb, dict) and fb.get("equation")
            else None
        )
        mood = parsed.get("mascot_mood", "explaining")
        if mood not in ("explaining", "celebrating", "encouraging"):
            mood = "explaining"

        resp = CompanionAskResponse(
            answer=str(parsed.get("answer", "")),
            analogy=str(parsed.get("analogy", "")) if in_syllabus else "",
            formula_block=formula_obj,
            mascot_mood=mood,
            citations=citations if in_syllabus else [],
            follow_up_questions=[
                str(q) for q in parsed.get("follow_up_questions", [])[:3]
            ]
            or [
                "Give a simpler example",
                "Test me with 1 MCQ",
                "Explain the formula",
            ],
            offline_fallback=False,
        )
    except (RateLimitPausedError, Exception):
        resp = CompanionAskResponse(
            answer="I'm pausing briefly due to AI rate limits, and I can only answer from your Maharashtra SSC textbook. Please try asking again in a few seconds!",
            analogy="Take a calm breath—let's revisit this concept together in a moment.",
            mascot_mood="encouraging",
            citations=citations,
            follow_up_questions=[
                "Explain this in super simple words",
                "Give me an everyday analogy",
                "Test me with 1 MCQ",
            ],
            offline_fallback=True,
        )

    now_iso = datetime.now(timezone.utc).isoformat()
    upsert_record(
        "companion_messages",
        {
            "id": f"msg-u-{uuid.uuid4().hex[:8]}",
            "student_id": req.student_id,
            "book_id": req.book_id,
            "chapter_number": req.chapter_number,
            "role": "user",
            "content": req.question,
            "payload": {},
            "created_at": now_iso,
        },
    )
    upsert_record(
        "companion_messages",
        {
            "id": f"msg-a-{uuid.uuid4().hex[:8]}",
            "student_id": req.student_id,
            "book_id": req.book_id,
            "chapter_number": req.chapter_number,
            "role": "assistant",
            "content": resp.answer,
            "payload": resp.model_dump(),
            "created_at": datetime.now(timezone.utc).isoformat(),
        },
    )
    return resp


@router.get("/history")
def get_companion_history(
    student_id: str = "default",
    book_id: Optional[str] = None,
    limit: int = 50,
) -> list[dict]:
    """Return persisted Sparky companion messages ordered chronologically."""
    filters: dict = {"student_id": student_id}
    if book_id:
        filters["book_id"] = book_id
    return list_records(
        "companion_messages",
        filters=filters,
        order_by="created_at",
        desc=False,
        limit=limit,
    )


@router.post("/feedback")
def submit_companion_feedback(req: CompanionFeedbackRequest) -> dict[str, str]:
    upsert_record(
        "companion_feedback",
        {
            "id": f"fb-{req.message_id}",
            "message_id": req.message_id,
            "rating": req.rating,
            "comment": req.comment or "",
            "created_at": datetime.now(timezone.utc).isoformat(),
        },
    )
    return {"status": "recorded", "message_id": req.message_id}
