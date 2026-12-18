from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter

from app.routers.progress import get_student_progress
from app.services.state_store import list_records
from app.services.storage import list_book_records

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("/summary")
def get_dashboard_summary(student_id: str = "default") -> dict[str, Any]:
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    progress = get_student_progress(student_id)
    books = list_book_records()
    deadlines = list_records(
        "calendar_deadlines", filters={"student_id": student_id}, order_by="due_date"
    )
    tasks_today = list_records(
        "planner_tasks",
        filters={"student_id": student_id, "scheduled_date": today},
        order_by="start_time",
    )
    focus_sessions = list_records(
        "focus_sessions",
        filters={"student_id": student_id},
        order_by="created_at",
        desc=True,
        limit=10,
    )
    wellbeing = list_records(
        "wellbeing_checkins",
        filters={"student_id": student_id},
        order_by="created_at",
        desc=True,
        limit=1,
    )
    mock_exams = list_records(
        "mock_exam_attempts",
        filters={"student_id": student_id},
        order_by="created_at",
        desc=True,
        limit=5,
    )

    quiz_scores = progress.get("quiz_scores", {})
    quizzes_passed = sum(
        1 for q in quiz_scores.values() if float(q.get("percentage", 0)) >= 70
    )

    return {
        "today": today,
        "progress": progress,
        "stats": {
            "completed_topics_count": len(progress.get("completed_topics", [])),
            "completed_chapters_count": len(progress.get("completed_chapters", [])),
            "quizzes_passed": quizzes_passed,
            "streak_days": progress.get("streak_days", 1),
            "total_study_minutes": progress.get("total_study_minutes", 0),
            "books_ready": len(books),
        },
        "tasks_today": tasks_today,
        "upcoming_deadlines": [d for d in deadlines if not d.get("completed")][:5],
        "recent_focus_minutes": sum(
            int(s.get("duration_minutes", 0)) for s in focus_sessions if s.get("completed", True)
        ),
        "latest_wellbeing": wellbeing[0] if wellbeing else None,
        "recent_mock_exams": mock_exams,
    }
