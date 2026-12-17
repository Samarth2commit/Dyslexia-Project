import json
import logging
from fastapi import APIRouter, HTTPException

from app.config import settings
from app.db import db
from app.models import ExamEvaluateRequest, ExamEvaluateResponse

logger = logging.getLogger("dyslexia_backend.exam_bridge")

router = APIRouter(prefix="/api/exam-bridge", tags=["exam bridge"])


def _deterministic_evaluate(
    concept: dict,
    transcript: str,
    ordered_blocks: list[str],
    input_mode: str,
) -> dict:
    combined_text = " ".join([transcript.strip(), *ordered_blocks]).strip().lower()
    checks = concept.get("keyword_checks", [])
    template = concept.get("four_step_template", {})

    what_right: list[str] = []
    missing_keywords: list[str] = []

    for check in checks:
        keywords = check.get("keywords", [])
        if any(kw in combined_text for kw in keywords):
            what_right.append(check["point"])
        else:
            missing_keywords.append(check["missing_hint"])

    if ordered_blocks and len(ordered_blocks) >= 2:
        what_right.append(
            f"Organized {len(ordered_blocks)} logical steps into a clear sequence"
        )

    if not what_right:
        what_right.append(
            f"You started explaining {concept['title']} in your own words—great first step!"
        )

    if not missing_keywords:
        missing_keywords = ["Brief real-world example"]

    milestone = (
        "Visual Sequence Architect"
        if input_mode == "blocks"
        else "Voice-to-Structure Builder"
    )

    if len(what_right) >= 2:
        encouraging = (
            "Nice work! Your core intuition is spot-on. "
            "We shaped your ideas into a clean 4-step exam answer without changing your voice."
        )
    else:
        encouraging = (
            "Great start—getting your thoughts out first is the hardest part. "
            "Try adding one or two of the gentle keyword hints below when you're ready."
        )

    return {
        "what_you_got_right": what_right,
        "gentle_missing_keywords": missing_keywords,
        "four_step_exam_answer": {
            "1_definition": template.get(
                "1_definition", f"{concept['title']}: {concept.get('summary', '')}"
            ),
            "2_diagram_cue": template.get(
                "2_diagram_cue", f"Input -> [{concept['title']}] -> Output"
            ),
            "3_working_steps": template.get(
                "3_working_steps",
                "Step-by-step flow connecting the core components in order.",
            ),
            "4_conclusion": template.get(
                "4_conclusion",
                f"This summarizes why {concept['title']} matters in practice.",
            ),
        },
        "encouraging_feedback": encouraging,
        "milestone_unlocked": milestone,
    }


async def _llm_evaluate(
    concept: dict,
    transcript: str,
    ordered_blocks: list[str],
    input_mode: str,
) -> dict | None:
    if not settings.has_llm_config:
        return None

    prompt = (
        "You are a warm, supportive tutor helping a dyslexic or slow-paced learner "
        "turn rough spoken thoughts or ordered concept blocks into a clear 4-step exam answer.\n"
        f"Concept Title: {concept['title']}\n"
        f"Concept Summary: {concept.get('summary', '')}\n"
        f"Input Mode: {input_mode}\n"
        f"Student Transcript: {transcript or '(none)'}\n"
        f"Ordered Blocks: {ordered_blocks}\n\n"
        "Return ONLY valid JSON with these exact keys:\n"
        "- what_you_got_right: list of 1-4 encouraging, accurate points the student captured\n"
        "- gentle_missing_keywords: list of 1-3 short helpful terms to consider\n"
        "- four_step_exam_answer: object with keys 1_definition, 2_diagram_cue, 3_working_steps, 4_conclusion\n"
        "- encouraging_feedback: 1-2 warm, non-punitive sentences\n"
        "- milestone_unlocked: short badge name like 'Voice-to-Structure Builder'\n"
    )

    try:
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=settings.llm_api_key)
        response = await client.aio.models.generate_content(
            model=settings.llm_model,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.4,
            ),
        )
        raw_text = (response.text or "").strip()
        parsed = json.loads(raw_text)
        validated = ExamEvaluateResponse.model_validate(parsed)
        return validated.model_dump(by_alias=True)
    except Exception as exc:
        logger.warning(
            "Google GenAI evaluation failed (%s); falling back to deterministic evaluation.",
            exc,
        )
    return None


@router.post("/evaluate", response_model=ExamEvaluateResponse)
async def evaluate_exam_answer(payload: ExamEvaluateRequest):
    concept = db.get_concept(payload.concept_id, payload.student_id)
    if not concept:
        clean_title = (
            payload.concept_id.replace("dynamic-", "")
            .replace("concept-", "")
            .replace("-", " ")
            .strip()
            .title()
            or "Concept"
        )
        concept = {
            "id": payload.concept_id,
            "title": clean_title,
            "summary": f"Core explanation of {clean_title}.",
            "keyword_checks": [],
            "four_step_template": {
                "1_definition": f"{clean_title} is a core process explained step by step.",
                "2_diagram_cue": "Visualize the input, core transformation, and output.",
                "3_working_steps": payload.transcript.strip() or "Connect each block in sequence.",
                "4_conclusion": f"This completes the main outcome of {clean_title}.",
            },
        }

    if not payload.transcript.strip() and not payload.ordered_blocks:
        raise HTTPException(
            status_code=400,
            detail="Please provide a voice transcript or at least one ordered block.",
        )

    result = await _llm_evaluate(
        concept=concept,
        transcript=payload.transcript,
        ordered_blocks=payload.ordered_blocks,
        input_mode=payload.input_mode,
    )
    if result is None:
        result = _deterministic_evaluate(
            concept=concept,
            transcript=payload.transcript,
            ordered_blocks=payload.ordered_blocks,
            input_mode=payload.input_mode,
        )

    db.record_exam_attempt(
        student_id=payload.student_id,
        concept_id=payload.concept_id,
        input_mode=payload.input_mode,
        transcript=payload.transcript,
        ordered_blocks=payload.ordered_blocks,
        evaluation=result,
    )
    return result
