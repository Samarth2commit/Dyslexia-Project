from __future__ import annotations

import uuid
from datetime import datetime, timezone
from typing import Any, Literal, Optional

from fastapi import APIRouter, Request
from pydantic import BaseModel, Field

from app.rate_limit import limiter

from app.services.pyq_and_videos import get_pyqs_for_book
from app.services.state_store import list_records, upsert_record
from app.services.storage import load_book_record

router = APIRouter(prefix="/api/mock-exam", tags=["mock-exam"])


class MockExamGenerateRequest(BaseModel):
    book_id: str = "science-1"
    chapter_number: Optional[int] = None
    exam_mode: Literal["chapter", "full_syllabus", "pyq_sprint"] = "chapter"
    question_count: int = 8


class MockExamSubmitRequest(BaseModel):
    book_id: str
    subject_name: str = ""
    exam_mode: str = "chapter"
    questions: list[dict[str, Any]] = Field(default_factory=list)
    answers: dict[str, Any] = Field(default_factory=dict)
    duration_seconds: int = 0
    student_id: str = "default"


@router.post("/generate")
@limiter.limit("10/minute")
def generate_mock_exam(request: Request, req: MockExamGenerateRequest) -> dict[str, Any]:
    record = load_book_record(req.book_id)
    subject_name = record.get("subject_name", req.book_id) if record else req.book_id
    questions: list[dict[str, Any]] = []

    # 1. Include chapter quiz MCQs from book structure
    if record:
        for ch in record.get("chapters", []):
            if req.chapter_number is not None and ch.get("number") != req.chapter_number:
                continue
            for q in ch.get("quiz", []):
                questions.append(
                    {
                        "id": q.get("id", f"mcq-{uuid.uuid4().hex[:6]}"),
                        "chapter_number": ch.get("number"),
                        "chapter_title": ch.get("title", ""),
                        "type": "MCQ",
                        "marks": 1,
                        "question": q.get("question", ""),
                        "options": q.get("options", []),
                        "correct_index": q.get("correct_index", 0),
                        "explanation": q.get("explanation", ""),
                        "exam_year": "Chapter Bank",
                    }
                )

    # 2. Include Board PYQs from SSC_PYQ_BANK
    pyqs = get_pyqs_for_book(req.book_id, chapter_number=req.chapter_number)
    for p in pyqs:
        questions.append(
            {
                "id": p.get("id", f"pyq-{uuid.uuid4().hex[:6]}"),
                "chapter_number": p.get("chapter_number", 1),
                "chapter_title": f"Chapter {p.get('chapter_number', 1)}",
                "type": p.get("question_type", "Short Answer"),
                "marks": int(p.get("marks", 2)),
                "question": p.get("question", ""),
                "structured_answer": p.get("structured_answer", []),
                "exam_year": p.get("exam_year", "Board PYQ"),
            }
        )

    selected = questions[: max(1, req.question_count)]
    total_marks = sum(int(q.get("marks", 1)) for q in selected)
    return {
        "book_id": req.book_id,
        "subject_name": subject_name,
        "exam_mode": req.exam_mode,
        "total_marks": total_marks,
        "questions": selected,
    }


@router.post("/submit")
def submit_mock_exam(req: MockExamSubmitRequest) -> dict[str, Any]:
    total_marks = 0
    obtained_marks = 0.0
    feedback: dict[str, Any] = {}
    weak_set: set[str] = set()

    for q in req.questions:
        qid = str(q.get("id", ""))
        marks = int(q.get("marks", 1))
        total_marks += marks
        ans = req.answers.get(qid)
        chap_label = q.get("chapter_title") or f"Chapter {q.get('chapter_number', 1)}"

        if q.get("type") == "MCQ":
            correct_idx = q.get("correct_index", 0)
            is_correct = ans is not None and str(ans) == str(correct_idx)
            earned = float(marks) if is_correct else 0.0
            obtained_marks += earned
            if not is_correct:
                weak_set.add(chap_label)
            feedback[qid] = {
                "earned": earned,
                "max": marks,
                "correct": is_correct,
                "explanation": q.get("explanation", ""),
            }
        else:
            # Score subjective/PYQ answer against marking-scheme keywords
            user_text = str(ans or "").strip().lower()
            points = q.get("structured_answer", [])
            if not user_text:
                earned = 0.0
            elif points:
                matched = 0
                for pt in points:
                    words = [w for w in pt.get("point", "").lower().split() if len(w) > 4]
                    if any(w in user_text for w in words[:6]):
                        matched += 1
                ratio = max(0.35, min(1.0, matched / max(1, len(points)))) if len(user_text) > 15 else 0.25
                earned = round(marks * ratio, 1)
            else:
                earned = float(marks) if len(user_text) >= 20 else round(marks * 0.5, 1)

            obtained_marks += earned
            if earned < marks * 0.6:
                weak_set.add(chap_label)
            feedback[qid] = {
                "earned": earned,
                "max": marks,
                "correct": earned >= marks * 0.6,
                "model_points": points,
            }

    attempt = {
        "id": f"exam-{uuid.uuid4().hex[:8]}",
        "student_id": req.student_id,
        "book_id": req.book_id,
        "subject_name": req.subject_name or req.book_id,
        "exam_mode": req.exam_mode,
        "total_marks": total_marks,
        "obtained_marks": round(obtained_marks, 1),
        "questions": req.questions,
        "answers": req.answers,
        "feedback": feedback,
        "weak_chapters": sorted(weak_set),
        "duration_seconds": req.duration_seconds,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    upsert_record("mock_exam_attempts", attempt)
    return attempt


@router.get("/history")
def list_mock_exam_history(student_id: str = "default") -> list[dict[str, Any]]:
    return list_records(
        "mock_exam_attempts",
        filters={"student_id": student_id},
        order_by="created_at",
        desc=True,
        limit=25,
    )
