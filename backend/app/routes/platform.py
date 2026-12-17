import io
from datetime import date, timedelta
from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.db import db
from app.models import (
    FocusNoteItem,
    OnboardingPayload,
    RescuePlanRequest,
    RescuePlanResponse,
    StudySessionLogRequest,
    WellbeingCheckInRequest,
    WellbeingCheckInResponse,
)
from app.syllabus_presets import build_initial_calendar_plan
from app.topic_generator import call_llm_json

router = APIRouter(prefix="/api", tags=["platform"])


@router.get("/onboarding/{student_id}")
def get_onboarding(student_id: str):
    return db.get_onboarding(student_id)


@router.post("/onboarding")
def save_onboarding(payload: OnboardingPayload):
    return db.save_onboarding(payload.student_id, payload.model_dump())


@router.get("/syllabus/{student_id}")
def get_syllabus(student_id: str):
    return db.get_syllabus(student_id)


@router.post("/syllabus/upload-pdf")
async def upload_syllabus_pdf(
    student_id: str = Form(default="demo-visual"),
    board_name: str = Form(default="Custom Syllabus"),
    file: UploadFile = File(...),
):
    raw_bytes = await file.read()
    extracted = ""
    if (file.filename or "").lower().endswith(".pdf"):
        try:
            from pypdf import PdfReader

            reader = PdfReader(io.BytesIO(raw_bytes))
            extracted = "\n".join((p.extract_text() or "") for p in reader.pages[:20]).strip()
        except Exception as exc:
            raise HTTPException(status_code=400, detail=f"Unable to parse PDF: {exc}")
    else:
        extracted = raw_bytes.decode("utf-8", errors="ignore").strip()

    if not extracted:
        raise HTTPException(status_code=400, detail="Uploaded syllabus file appears empty.")

    prompt = (
        "Extract a structured Subject -> Unit -> Topic syllabus from the following syllabus text.\n"
        f"Board/Class: {board_name}\n"
        f"Text:\n{extracted[:5000]}\n\n"
        "Return ONLY valid JSON: {\n"
        '  "board_name": string,\n'
        '  "subjects": [{\n'
        '    "id": string, "name": string, "color": "#2F6B4F",\n'
        '    "units": [{"id": string, "title": string, "topics": [{"id": string, "title": string, "summary": string, "prerequisites": [string], "estimated_minutes": 25}]}]\n'
        "  }]\n"
        "}"
    )
    parsed = await call_llm_json(prompt, temperature=0.25)
    if parsed and parsed.get("subjects"):
        syllabus = {
            "board_name": parsed.get("board_name", board_name),
            "subjects": parsed["subjects"],
        }
    else:
        lines = [ln.strip() for ln in extracted.splitlines() if 4 <= len(ln.strip()) <= 80][:10]
        syllabus = {
            "board_name": board_name,
            "subjects": [
                {
                    "id": "pdf-subj-1",
                    "name": board_name,
                    "color": "#2F6B4F",
                    "units": [
                        {
                            "id": "pdf-unit-1",
                            "title": "Extracted Syllabus Topics",
                            "topics": [
                                {
                                    "id": f"pdf-topic-{i+1}",
                                    "title": ln,
                                    "summary": f"Adaptive walkthrough for {ln}.",
                                    "prerequisites": [f"pdf-topic-{i}"] if i > 0 else [],
                                    "estimated_minutes": 25,
                                }
                                for i, ln in enumerate(lines or ["Core Chapter 1", "Core Chapter 2"])
                            ],
                        }
                    ],
                }
            ],
        }

    saved = db.save_syllabus(student_id, syllabus)
    plans = build_initial_calendar_plan(saved)
    db._calendar_plans[student_id] = plans
    db._persist_calendar(student_id, plans)
    return {"ok": True, "syllabus": saved}


@router.get("/calendar/{student_id}")
def get_calendar(student_id: str):
    return {"student_id": student_id, "plans": db.get_calendar(student_id)}


@router.post("/calendar/{student_id}/toggle/{plan_id}")
def toggle_calendar_item(student_id: str, plan_id: str):
    plans = db.toggle_calendar_item(student_id, plan_id)
    return {"ok": True, "plans": plans}


@router.post("/calendar/{student_id}/rescue", response_model=RescuePlanResponse)
async def rescue_my_plan(student_id: str, payload: RescuePlanRequest):
    existing = db.get_calendar(student_id)
    incomplete = [p for p in existing if not p.get("completed") and not p.get("is_exam_day")]
    topics_to_rescue = payload.remaining_topics or [p["topic_title"] for p in incomplete[:6]]
    today = date.today()
    target_exam = payload.exam_date or (today + timedelta(days=2)).isoformat()
    days_left = max(1, (date.fromisoformat(target_exam) - today).days)

    rescued_items = None
    if topics_to_rescue:
        prompt = (
            "A student is behind on their exam schedule. Switch their remaining topics into "
            "10-minute Fast-Track Revision Mode + 2 crisp flashcards per topic.\n"
            f"Today: {today.isoformat()}, Exam Date: {target_exam} ({days_left} days left).\n"
            f"Topics: {topics_to_rescue[:8]}\n\n"
            "Return ONLY valid JSON: {\n"
            '  "items": [{\n'
            '    "topic_title": string,\n'
            '    "subject": string,\n'
            '    "day_offset": int (0 to days_left-1),\n'
            '    "flashcards": [{"front": string, "back": string}]\n'
            "  }]\n"
            "}"
        )
        parsed = await call_llm_json(prompt, temperature=0.3)
        if parsed and isinstance(parsed.get("items"), list) and parsed["items"]:
            rescued_items = []
            for idx, item in enumerate(parsed["items"]):
                offset = min(days_left - 1, max(0, int(item.get("day_offset", idx % days_left))))
                plan_day = (today + timedelta(days=offset)).isoformat()
                title = str(item.get("topic_title", f"Revision {idx+1}"))
                cards = [
                    {"front": str(fc.get("front", "")), "back": str(fc.get("back", ""))}
                    for fc in (item.get("flashcards") or [])[:3]
                    if fc.get("front") and fc.get("back")
                ]
                if not cards:
                    cards = [
                        {"front": f"Key idea of {title}?", "back": "Focus on definition + 1 diagram + 1 example."}
                    ]
                rescued_items.append(
                    {
                        "id": f"rescue-{idx+1}",
                        "plan_date": plan_day,
                        "topic_id": f"rescue-{idx+1}",
                        "topic_title": title,
                        "subject": str(item.get("subject", "Fast-Track Revision")),
                        "duration_minutes": 10,
                        "mode": "fast_track",
                        "completed": False,
                        "is_exam_day": False,
                        "flashcards": cards,
                    }
                )

    return db.apply_rescue_plan(
        student_id=student_id,
        exam_date_str=target_exam,
        remaining_topics=topics_to_rescue,
        rescued_items=rescued_items,
    )


@router.post("/wellbeing/{student_id}", response_model=WellbeingCheckInResponse)
def log_wellbeing(student_id: str, payload: WellbeingCheckInRequest):
    return db.record_wellbeing(student_id, payload.mood, payload.energy_level)


@router.get("/notes/{student_id}")
def list_notes(student_id: str):
    return {"student_id": student_id, "notes": db.list_notes(student_id)}


@router.post("/notes/{student_id}")
def upsert_note(student_id: str, note: FocusNoteItem):
    notes = db.upsert_note(student_id, note.model_dump())
    return {"ok": True, "notes": notes}


@router.delete("/notes/{student_id}/{note_id}")
def delete_note(student_id: str, note_id: str):
    notes = db.delete_note(student_id, note_id)
    return {"ok": True, "notes": notes}


@router.get("/gamification/{student_id}")
def get_gamification(student_id: str):
    return db.get_gamification_summary(student_id)


@router.post("/gamification/{student_id}/session")
def log_study_session(student_id: str, payload: StudySessionLogRequest):
    return db.log_study_session(
        student_id=student_id,
        minutes=payload.minutes,
        modality=payload.modality,
        topic_id=payload.topic_id,
    )
