from __future__ import annotations

import uuid
from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter
from pydantic import BaseModel, Field

from app.routers.progress import get_student_progress
from app.services.state_store import list_records, upsert_record

router = APIRouter(prefix="/api/focus", tags=["focus-studio"])


class FocusSessionCreate(BaseModel):
    subject_id: str = "general"
    chapter_title: str = ""
    duration_minutes: int = Field(default=25, ge=1, le=240)
    completed: bool = True
    student_id: str = "default"


@router.get("/sessions")
def list_focus_sessions(student_id: str = "default") -> dict[str, Any]:
    sessions = list_records(
        "focus_sessions",
        filters={"student_id": student_id},
        order_by="created_at",
        desc=True,
        limit=50,
    )
    total_minutes = sum(
        int(s.get("duration_minutes", 0)) for s in sessions if s.get("completed", True)
    )
    total_xp = sum(int(s.get("xp_earned", 0)) for s in sessions)
    tree_level = 1 + (total_xp // 100)
    return {
        "sessions": sessions,
        "total_minutes": total_minutes,
        "total_xp": total_xp,
        "tree_level": tree_level,
    }


@router.post("/sessions")
def log_focus_session(req: FocusSessionCreate) -> dict[str, Any]:
    xp = req.duration_minutes if req.completed else max(5, req.duration_minutes // 3)
    tree_stage = min(5, max(1, req.duration_minutes // 15 + 1))
    record = {
        "id": f"foc-{uuid.uuid4().hex[:8]}",
        "student_id": req.student_id,
        "subject_id": req.subject_id,
        "chapter_title": req.chapter_title,
        "duration_minutes": req.duration_minutes,
        "completed": req.completed,
        "tree_stage": tree_stage,
        "xp_earned": xp,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    upsert_record("focus_sessions", record)

    if req.completed and req.duration_minutes > 0:
        prog = get_student_progress(req.student_id)
        prog["total_study_minutes"] = int(prog.get("total_study_minutes", 0)) + req.duration_minutes
        prog["updated_at"] = datetime.now(timezone.utc).isoformat()
        upsert_record("student_progress", prog, conflict_key="student_id")

    return record
