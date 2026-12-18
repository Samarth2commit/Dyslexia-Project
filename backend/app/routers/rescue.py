from __future__ import annotations

import uuid
from datetime import datetime, timedelta, timezone
from typing import Any

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field

from app.rate_limit import limiter

from app.routers.progress import get_student_progress
from app.services.state_store import list_records, upsert_record
from app.services.storage import list_book_records, load_book_record

router = APIRouter(prefix="/api/rescue", tags=["rescue-my-plan"])


class RescueGenerateRequest(BaseModel):
    missed_days: int = 3
    exam_date: str = ""
    hours_per_day: float = 2.5
    focus_subjects: list[str] = Field(default_factory=list)
    student_id: str = "default"


class RescueApplyRequest(BaseModel):
    plan_id: str
    student_id: str = "default"


@router.post("/generate")
@limiter.limit("10/minute")
def generate_rescue_plan(request: Request, req: RescueGenerateRequest) -> dict[str, Any]:
    prog = get_student_progress(req.student_id)
    done_chapters = set(prog.get("completed_chapters", []))
    books = list_book_records()
    target_ids = req.focus_subjects or [b.book_id for b in books]

    pending: list[dict[str, Any]] = []
    for bid in target_ids:
        rec = load_book_record(bid)
        if not rec:
            continue
        for ch in rec.get("chapters", []):
            cid = ch.get("id", f"{bid}-ch{ch.get('number')}")
            if cid not in done_chapters:
                pending.append(
                    {
                        "subject_id": bid,
                        "subject_name": rec.get("subject_name", bid),
                        "chapter_id": cid,
                        "chapter_number": ch.get("number", 1),
                        "title": ch.get("title", ""),
                    }
                )

    days_to_recover = max(3, min(14, req.missed_days + 2))
    slots_per_day = max(1, min(4, int(round(req.hours_per_day / 0.75))))
    start_dt = datetime.now(timezone.utc).date()

    daily_schedule: list[dict[str, Any]] = []
    idx = 0
    for day_i in range(days_to_recover):
        day_date = (start_dt + timedelta(days=day_i)).isoformat()
        day_tasks: list[dict[str, Any]] = []
        for s_i in range(slots_per_day):
            if idx >= len(pending):
                break
            ch = pending[idx]
            idx += 1
            day_tasks.append(
                {
                    "title": f"Catch-up: {ch['subject_name']} Ch. {ch['chapter_number']} — {ch['title']}",
                    "subject_id": ch["subject_id"],
                    "chapter_id": ch["chapter_id"],
                    "scheduled_date": day_date,
                    "start_time": ["08:30", "11:00", "16:00", "19:00"][s_i % 4],
                    "duration_minutes": 45,
                    "tag": "REVISION" if day_i % 2 == 1 else "CHAPTER",
                }
            )
        if day_tasks:
            daily_schedule.append({"date": day_date, "tasks": day_tasks})

    plan = {
        "id": f"rsc-{uuid.uuid4().hex[:8]}",
        "student_id": req.student_id,
        "missed_days": req.missed_days,
        "exam_date": req.exam_date,
        "hours_per_day": req.hours_per_day,
        "focus_subjects": target_ids,
        "plan_json": {
            "summary": f"Recovered {idx} pending chapters across {len(daily_schedule)} manageable days at {req.hours_per_day}h/day.",
            "days": daily_schedule,
        },
        "applied": False,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    upsert_record("rescue_plans", plan)
    return plan


@router.post("/apply")
def apply_rescue_plan(req: RescueApplyRequest) -> dict[str, Any]:
    rows = list_records("rescue_plans", filters={"id": req.plan_id})
    if not rows:
        raise HTTPException(status_code=404, detail="Rescue plan not found.")
    plan = dict(rows[0])
    days = plan.get("plan_json", {}).get("days", [])
    created_tasks: list[dict[str, Any]] = []
    for day in days:
        for t in day.get("tasks", []):
            task = upsert_record(
                "planner_tasks",
                {
                    "id": f"task-{uuid.uuid4().hex[:8]}",
                    "student_id": req.student_id,
                    "title": t["title"],
                    "subject_id": t["subject_id"],
                    "chapter_id": t["chapter_id"],
                    "scheduled_date": t["scheduled_date"],
                    "start_time": t["start_time"],
                    "duration_minutes": t["duration_minutes"],
                    "tag": t["tag"],
                    "completed": False,
                    "source": "rescue_plan",
                    "created_at": datetime.now(timezone.utc).isoformat(),
                },
            )
            created_tasks.append(task)
    plan["applied"] = True
    upsert_record("rescue_plans", plan)
    return {"applied": True, "tasks_added": len(created_tasks), "tasks": created_tasks}
