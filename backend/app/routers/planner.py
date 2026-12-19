from __future__ import annotations

import uuid
from datetime import datetime, timedelta, timezone
from typing import Annotated, Any, Literal, Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field, StringConstraints

from app.routers.progress import get_student_progress
from app.services.storage import list_book_records, load_book_record
from app.services.state_store import delete_record, list_records, upsert_record

router = APIRouter(tags=["calendar-and-planner"])


class DeadlineCreate(BaseModel):
    title: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]
    subject_id: str = "general"
    due_date: str
    priority: Literal["low", "medium", "high"] = "medium"
    notes: str = ""
    student_id: str = "default"


class DeadlineUpdate(BaseModel):
    title: Optional[str] = None
    due_date: Optional[str] = None
    priority: Optional[Literal["low", "medium", "high"]] = None
    completed: Optional[bool] = None
    notes: Optional[str] = None


class PlannerTaskCreate(BaseModel):
    title: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]
    subject_id: str = "general"
    chapter_id: str = ""
    scheduled_date: str
    start_time: str = Field(default="09:00", pattern=r"^([01]\d|2[0-3]):[0-5]\d$")
    duration_minutes: int = Field(default=30, ge=5, le=480)
    tag: Literal["CHAPTER", "PRACTICE", "REVISION", "MOCK"] = "CHAPTER"
    source: str = "manual"
    student_id: str = "default"


class PlannerTaskUpdate(BaseModel):
    title: Optional[str] = None
    scheduled_date: Optional[str] = None
    start_time: Optional[str] = None
    duration_minutes: Optional[int] = None
    completed: Optional[bool] = None


class GeneratePlanRequest(BaseModel):
    daily_hours: float = 2.5
    start_date: Optional[str] = None
    focus_subjects: list[str] = Field(default_factory=list)
    student_id: str = "default"


@router.get("/api/calendar/deadlines")
def list_deadlines(student_id: str = "default") -> list[dict[str, Any]]:
    return list_records(
        "calendar_deadlines", filters={"student_id": student_id}, order_by="due_date"
    )


@router.post("/api/calendar/deadlines")
def create_deadline(req: DeadlineCreate) -> dict[str, Any]:
    record = {
        "id": f"dl-{uuid.uuid4().hex[:8]}",
        "student_id": req.student_id,
        "title": req.title.strip(),
        "subject_id": req.subject_id,
        "due_date": req.due_date,
        "priority": req.priority,
        "completed": False,
        "notes": req.notes,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    return upsert_record("calendar_deadlines", record)


@router.patch("/api/calendar/deadlines/{deadline_id}")
def update_deadline(deadline_id: str, req: DeadlineUpdate) -> dict[str, Any]:
    rows = list_records("calendar_deadlines", filters={"id": deadline_id})
    if not rows:
        raise HTTPException(status_code=404, detail="Deadline not found.")
    updated = dict(rows[0])
    for k, v in req.model_dump(exclude_none=True).items():
        updated[k] = v
    return upsert_record("calendar_deadlines", updated)


@router.delete("/api/calendar/deadlines/{deadline_id}")
def remove_deadline(deadline_id: str) -> dict[str, str]:
    if not delete_record("calendar_deadlines", "id", deadline_id):
        raise HTTPException(status_code=404, detail="Deadline not found.")
    return {"status": "deleted", "id": deadline_id}


@router.get("/api/planner/tasks")
def list_planner_tasks(
    student_id: str = "default", scheduled_date: str | None = None
) -> list[dict[str, Any]]:
    filters: dict[str, Any] = {"student_id": student_id}
    if scheduled_date:
        filters["scheduled_date"] = scheduled_date
    return list_records("planner_tasks", filters=filters, order_by="scheduled_date")


@router.post("/api/planner/tasks")
def create_planner_task(req: PlannerTaskCreate) -> dict[str, Any]:
    record = {
        "id": f"task-{uuid.uuid4().hex[:8]}",
        "student_id": req.student_id,
        "title": req.title.strip(),
        "subject_id": req.subject_id,
        "chapter_id": req.chapter_id,
        "scheduled_date": req.scheduled_date,
        "start_time": req.start_time,
        "duration_minutes": req.duration_minutes,
        "tag": req.tag,
        "completed": False,
        "source": req.source,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    return upsert_record("planner_tasks", record)


@router.patch("/api/planner/tasks/{task_id}")
def update_planner_task(task_id: str, req: PlannerTaskUpdate) -> dict[str, Any]:
    rows = list_records("planner_tasks", filters={"id": task_id})
    if not rows:
        raise HTTPException(status_code=404, detail="Task not found.")
    updated = dict(rows[0])
    for k, v in req.model_dump(exclude_none=True).items():
        updated[k] = v
    return upsert_record("planner_tasks", updated)


@router.delete("/api/planner/tasks/{task_id}")
def remove_planner_task(task_id: str) -> dict[str, str]:
    if not delete_record("planner_tasks", "id", task_id):
        raise HTTPException(status_code=404, detail="Task not found.")
    return {"status": "deleted", "id": task_id}


@router.post("/api/planner/generate")
def generate_smart_plan(req: GeneratePlanRequest) -> dict[str, Any]:
    """Generate a 5-day personalized SSC study schedule from incomplete chapters."""
    prog = get_student_progress(req.student_id)
    done_chapters = set(prog.get("completed_chapters", []))
    start_dt = (
        datetime.strptime(req.start_date, "%Y-%m-%d").date()
        if req.start_date
        else datetime.now(timezone.utc).date()
    )

    books = list_book_records()
    target_ids = req.focus_subjects or [b.book_id for b in books]
    candidate_chapters: list[dict[str, Any]] = []

    for bid in target_ids:
        rec = load_book_record(bid)
        if not rec:
            continue
        for ch in rec.get("chapters", []):
            ch_id = ch.get("id", f"{bid}-ch{ch.get('number')}")
            if ch_id not in done_chapters:
                candidate_chapters.append(
                    {
                        "subject_id": bid,
                        "chapter_id": ch_id,
                        "title": f"{rec.get('subject_name', bid)}: Ch. {ch.get('number')} — {ch.get('title')}",
                    }
                )

    slots_per_day = max(1, min(4, int(round(req.daily_hours / 0.75))))
    time_slots = ["09:00", "11:00", "15:00", "17:30"]
    created: list[dict[str, Any]] = []

    idx = 0
    for day_offset in range(5):
        day_str = (start_dt + timedelta(days=day_offset)).isoformat()
        for s_idx in range(slots_per_day):
            if idx >= len(candidate_chapters):
                break
            item = candidate_chapters[idx]
            idx += 1
            task = upsert_record(
                "planner_tasks",
                {
                    "id": f"task-{uuid.uuid4().hex[:8]}",
                    "student_id": req.student_id,
                    "title": item["title"],
                    "subject_id": item["subject_id"],
                    "chapter_id": item["chapter_id"],
                    "scheduled_date": day_str,
                    "start_time": time_slots[s_idx % len(time_slots)],
                    "duration_minutes": 45,
                    "tag": "CHAPTER",
                    "completed": False,
                    "source": "ai_planner",
                    "created_at": datetime.now(timezone.utc).isoformat(),
                },
            )
            created.append(task)

    return {"generated_count": len(created), "tasks": created}
