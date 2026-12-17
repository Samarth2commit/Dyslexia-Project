import logging
import re
from fastapi import APIRouter, HTTPException

from app.config import settings
from app.db import db
from app.models import ExamEvaluateRequest, ExamEvaluateResponse
from app.topic_generator import call_llm_json

logger = logging.getLogger("dyslexia_backend.exam_bridge")

router = APIRouter(prefix="/api/exam-bridge", tags=["exam bridge"])

_DONT_KNOW_PATTERNS = re.compile(
    r"^\s*(i\s*don'?t\s*know|idk|no\s*idea|not\s*sure|skip|nothing|none|pata\s*nahi|nahi\s*pata|malum\s*nahi|\?+)\s*\.?!?\s*$",
    re.IGNORECASE,
)


def _is_unsure_or_empty(transcript: str, ordered_blocks: list[str]) -> bool:
    t = transcript.strip()
    if ordered_blocks:
        return False
    if not t:
        return True
    if _DONT_KNOW_PATTERNS.match(t):
        return True
    if len(t) < 8:
        return True
    return False


def _resolve_prereqs(concept: dict) -> list[dict]:
    prereqs: list[dict] = []
    for pid in concept.get("prerequisite_ids", []) or []:
        p = db.get_concept(pid)
        prereqs.append(
            {
                "concept_id": pid,
                "title": p["title"] if p else pid.replace("-", " ").title(),
                "reason": "Review this foundation concept first before re-attempting.",
            }
        )
    if not prereqs:
        prereqs.append(
            {
                "concept_id": concept["id"],
                "title": concept["title"],
                "reason": "Walk through the visual chunks and audio summary of this lesson once more.",
            }
        )
    return prereqs


def _deterministic_evaluate(
    concept: dict,
    transcript: str,
    ordered_blocks: list[str],
    input_mode: str,
    modality_used: str,
) -> dict:
    combined_text = " ".join([transcript.strip(), *ordered_blocks]).strip().lower()
    checks = concept.get("keyword_checks", [])
    template = concept.get("four_step_template", {})
    prereqs = _resolve_prereqs(concept)

    if _is_unsure_or_empty(transcript, ordered_blocks):
        return {
            "verdict": "Needs Review",
            "what_you_got_right": [],
            "what_was_wrong_or_missing": [
                f"No core explanation of {concept['title']} was provided yet.",
                "Key cause-and-effect terms from the lesson are missing.",
            ],
            "gentle_missing_keywords": [
                c.get("missing_hint", "") for c in checks[:3] if c.get("missing_hint")
            ]
            or [f"Core definition of {concept['title']}", "Step-by-step mechanism"],
            "prerequisite_concepts_to_relearn": prereqs,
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
            "encouraging_feedback": (
                "Thank you for being honest! Saying 'I don't know' helps us pinpoint what to review without guessing. "
                "Let's revisit the prerequisite lesson below and try again whenever you feel ready."
            ),
            "milestone_unlocked": "",
            "modality_used": modality_used,
        }

    what_right: list[str] = []
    what_wrong_or_missing: list[str] = []
    missing_keywords: list[str] = []

    for check in checks:
        keywords = check.get("keywords", [])
        if any(kw.lower() in combined_text for kw in keywords):
            what_right.append(check["point"])
        else:
            missing_keywords.append(check["missing_hint"])
            what_wrong_or_missing.append(f"Missing idea: {check['missing_hint']}")

    # If concept has no seed keyword_checks (e.g. dynamic concept), check word overlap with summary/title
    if not checks:
        ref_words = {
            w.lower()
            for w in re.findall(r"[a-zA-Z]{4,}", f"{concept.get('title', '')} {concept.get('summary', '')}")
            if w.lower() not in {"this", "that", "with", "from", "into", "step", "steps", "concept"}
        }
        matched_words = [w for w in ref_words if w in combined_text]
        if len(matched_words) >= 2:
            what_right.append(f"Connected key ideas: {', '.join(matched_words[:4])}")
        else:
            what_wrong_or_missing.append(
                f"Your answer didn't yet mention the core mechanism of {concept['title']}."
            )
            missing_keywords.extend(list(ref_words)[:3] or ["Core definition", "Key process"])

    if ordered_blocks and len(ordered_blocks) >= 2:
        what_right.append(
            f"Organized {len(ordered_blocks)} logical steps into a sequence"
        )

    if len(what_right) >= 2 and not what_wrong_or_missing:
        verdict = "Correct"
        encouraging = "Great work! Your explanation captures the key concepts accurately and clearly."
        milestone = (
            "Visual Sequence Architect"
            if input_mode == "blocks"
            else "Voice-to-Structure Builder"
        )
    elif len(what_right) >= 1:
        verdict = "Partially Correct"
        encouraging = (
            "You're on the right track with some parts, though a few important details are still missing. "
            "Check the missing points below and review the prerequisite if needed."
        )
        milestone = "Steady Builder"
    else:
        verdict = "Needs Review"
        encouraging = (
            "This answer doesn't match the core concept yet—and that's completely okay. "
            "Review the prerequisite concepts below first, then give it another try."
        )
        milestone = ""

    return {
        "verdict": verdict,
        "what_you_got_right": what_right,
        "what_was_wrong_or_missing": what_wrong_or_missing,
        "gentle_missing_keywords": missing_keywords,
        "prerequisite_concepts_to_relearn": prereqs if verdict != "Correct" else [],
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
        "modality_used": modality_used,
    }


async def _llm_evaluate(
    concept: dict,
    transcript: str,
    ordered_blocks: list[str],
    input_mode: str,
    modality_used: str,
) -> dict | None:
    if not settings.has_llm_config:
        return None

    # Never send "I don't know" to LLM and risk accidental praise
    if _is_unsure_or_empty(transcript, ordered_blocks):
        return None

    prereqs = _resolve_prereqs(concept)

    prompt = (
        "You are an honest, supportive tutor evaluating a student's answer.\n"
        "CRITICAL RULE: NEVER falsely say the student got it right if their answer is wrong, off-topic, nonsensical, or 'I don't know'. "
        "Be kind, clear, and completely honest about what is right vs. what is wrong or missing.\n\n"
        f"Concept Title: {concept['title']}\n"
        f"Concept Summary: {concept.get('summary', '')}\n"
        f"Input Mode: {input_mode}\n"
        f"Student Transcript: {transcript or '(none)'}\n"
        f"Ordered Blocks: {ordered_blocks}\n\n"
        "Return ONLY valid JSON with these exact keys:\n"
        "- verdict: exact string 'Correct', 'Partially Correct', or 'Needs Review'\n"
        "- what_you_got_right: list of accurate points (MUST be [] empty list if nothing was right)\n"
        "- what_was_wrong_or_missing: list of 1-3 clear, honest points explaining what was wrong or missing\n"
        "- gentle_missing_keywords: list of 1-3 short helpful terms to include\n"
        "- four_step_exam_answer: object with keys 1_definition, 2_diagram_cue, 3_working_steps, 4_conclusion\n"
        "- encouraging_feedback: 1-2 warm, honest sentences\n"
        "- milestone_unlocked: short badge name ONLY if verdict is Correct or Partially Correct, else empty string ''\n"
    )

    try:
        parsed = await call_llm_json(prompt, temperature=0.25)
        if not parsed:
            return None
        verdict = parsed.get("verdict", "Needs Review")
        if verdict not in ("Correct", "Partially Correct", "Needs Review"):
            verdict = "Needs Review"
        parsed["verdict"] = verdict
        parsed["modality_used"] = modality_used
        parsed["prerequisite_concepts_to_relearn"] = prereqs if verdict != "Correct" else []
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
        clean_title = payload.concept_title.strip() or (
            payload.concept_id.replace("dynamic-", "")
            .replace("concept-", "")
            .replace("ssc-", "")
            .replace("-", " ")
            .strip()
            .title()
            or "Concept"
        )
        concept = {
            "id": payload.concept_id,
            "title": clean_title,
            "summary": payload.concept_summary.strip() or f"Core explanation of {clean_title}.",
            "prerequisite_ids": [],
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
        modality_used=payload.modality_used,
    )
    if result is None:
        result = _deterministic_evaluate(
            concept=concept,
            transcript=payload.transcript,
            ordered_blocks=payload.ordered_blocks,
            input_mode=payload.input_mode,
            modality_used=payload.modality_used,
        )

    db.record_exam_attempt(
        student_id=payload.student_id,
        concept_id=payload.concept_id,
        input_mode=payload.input_mode,
        transcript=payload.transcript,
        ordered_blocks=payload.ordered_blocks,
        evaluation=result,
        modality_used=payload.modality_used,
    )
    return result
