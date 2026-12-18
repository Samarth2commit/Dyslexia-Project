from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter
from pydantic import BaseModel, Field

from app.services.state_store import list_records, upsert_record

router = APIRouter(prefix="/api/progress", tags=["progress"])


def _today_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%d")


def get_student_progress(student_id: str = "default") -> dict[str, Any]:
    rows = list_records("student_progress", filters={"student_id": student_id})
    if rows:
        row = rows[0]
        return {
            "student_id": row.get("student_id", student_id),
            "completed_topics": list(row.get("completed_topics", [])),
            "completed_chapters": list(row.get("completed_chapters", [])),
            "quiz_scores": dict(row.get("quiz_scores", {})),
            "streak_days": int(row.get("streak_days", 1)),
            "last_active_date": row.get("last_active_date", _today_iso()),
            "total_study_minutes": int(row.get("total_study_minutes", 0)),
        }
    return {
        "student_id": student_id,
        "completed_topics": [],
        "completed_chapters": [],
        "quiz_scores": {},
        "streak_days": 1,
        "last_active_date": _today_iso(),
        "total_study_minutes": 0,
    }


def _save_progress(progress: dict[str, Any]) -> dict[str, Any]:
    today = _today_iso()
    last = progress.get("last_active_date", "")
    if last and last != today:
        try:
            prev_dt = datetime.strptime(last, "%Y-%m-%d").date()
            curr_dt = datetime.strptime(today, "%Y-%m-%d").date()
            delta = (curr_dt - prev_dt).days
            if delta == 1:
                progress["streak_days"] = int(progress.get("streak_days", 1)) + 1
            elif delta > 1:
                progress["streak_days"] = 1
        except ValueError:
            pass
    progress["last_active_date"] = today
    progress["updated_at"] = datetime.now(timezone.utc).isoformat()
    upsert_record("student_progress", progress, conflict_key="student_id")
    return progress


class TopicToggleRequest(BaseModel):
    topic_id: str
    completed: bool | None = None
    study_minutes: int = 0
    student_id: str = "default"


class ChapterToggleRequest(BaseModel):
    chapter_id: str
    completed: bool | None = None
    student_id: str = "default"


class QuizScoreRequest(BaseModel):
    chapter_id: str
    score: int
    total: int
    student_id: str = "default"


class BulkSyncRequest(BaseModel):
    completed_topics: list[str] = Field(default_factory=list)
    completed_chapters: list[str] = Field(default_factory=list)
    quiz_scores: dict[str, dict[str, Any]] = Field(default_factory=dict)
    student_id: str = "default"


@router.get("")
def read_progress(student_id: str = "default") -> dict[str, Any]:
    return get_student_progress(student_id)


@router.post("/topic")
def toggle_topic(req: TopicToggleRequest) -> dict[str, Any]:
    prog = get_student_progress(req.student_id)
    topics: list[str] = list(prog["completed_topics"])
    is_done = req.topic_id in topics
    target = (not is_done) if req.completed is None else req.completed
    if target and not is_done:
        topics.append(req.topic_id)
    elif not target and is_done:
        topics = [t for t in topics if t != req.topic_id]
    prog["completed_topics"] = topics
    if req.study_minutes > 0:
        prog["total_study_minutes"] = int(prog.get("total_study_minutes", 0)) + req.study_minutes
    return _save_progress(prog)


@router.post("/chapter")
def toggle_chapter(req: ChapterToggleRequest) -> dict[str, Any]:
    prog = get_student_progress(req.student_id)
    chapters: list[str] = list(prog["completed_chapters"])
    is_done = req.chapter_id in chapters
    target = (not is_done) if req.completed is None else req.completed
    if target and not is_done:
        chapters.append(req.chapter_id)
    elif not target and is_done:
        chapters = [c for c in chapters if c != req.chapter_id]
    prog["completed_chapters"] = chapters
    return _save_progress(prog)


@router.post("/quiz")
def save_quiz_score(req: QuizScoreRequest) -> dict[str, Any]:
    prog = get_student_progress(req.student_id)
    scores = dict(prog["quiz_scores"])
    pct = round((req.score / req.total) * 100) if req.total > 0 else 0
    scores[req.chapter_id] = {
        "score": req.score,
        "total": req.total,
        "percentage": pct,
        "completedAt": datetime.now(timezone.utc).isoformat(),
    }
    prog["quiz_scores"] = scores
    return _save_progress(prog)


@router.post("/sync")
def sync_progress(req: BulkSyncRequest) -> dict[str, Any]:
    prog = get_student_progress(req.student_id)
    prog["completed_topics"] = sorted(
        set(prog["completed_topics"]) | set(req.completed_topics)
    )
    prog["completed_chapters"] = sorted(
        set(prog["completed_chapters"]) | set(req.completed_chapters)
    )
    merged_scores = dict(prog["quiz_scores"])
    merged_scores.update(req.quiz_scores)
    prog["quiz_scores"] = merged_scores
    return _save_progress(prog)
