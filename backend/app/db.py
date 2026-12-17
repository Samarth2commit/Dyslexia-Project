import copy
import logging
from datetime import date, datetime, timedelta, timezone
from typing import Any
from urllib.parse import quote_plus

from app.config import settings
from app.seed_data import (
    SEED_CONCEPTS,
    SEED_GLOSSARY,
    SEED_MASTERY,
    SEED_STUDENTS,
)
from app.syllabus_presets import (
    MAHARASHTRA_SSC_SYLLABUS,
    build_initial_calendar_plan,
)

logger = logging.getLogger("dyslexia_backend.db")

# Canonical SQL schema is also stored in backend/schema.sql for Supabase SQL Editor.
SUPABASE_TABLES = (
    "students",
    "concepts",
    "glossary_terms",
    "student_signals",
    "mastery_states",
    "exam_attempts",
)


def _normalize_word(raw_word: str) -> str:
    return raw_word.strip().lower().replace("-", "_").replace(" ", "_")


def _compute_recommended_format(
    visual_affinity: float, audio_affinity: float
) -> str:
    diff = visual_affinity - audio_affinity
    if diff >= 0.12:
        return "visual_first"
    if diff <= -0.12:
        return "audio_first"
    return "balanced"


def _compute_mastery_status(confidence_score: float, signal_count: int) -> str:
    if confidence_score >= 0.78:
        return "exam_ready"
    if confidence_score >= 0.45 or signal_count >= 2:
        return "connecting"
    return "exploring"


class DataStore:
    """Data access layer with Supabase read/write support and automatic in-memory fallback."""

    def __init__(self) -> None:
        self._supabase: Any = None
        self._mode: str = "in_memory_fallback"

        self._students: dict[str, dict] = copy.deepcopy(SEED_STUDENTS)
        self._concepts: dict[str, dict] = copy.deepcopy(SEED_CONCEPTS)
        self._glossary: dict[str, dict] = copy.deepcopy(SEED_GLOSSARY)
        self._mastery: dict[tuple[str, str], dict] = copy.deepcopy(SEED_MASTERY)
        self._signals: list[dict] = []
        self._exam_attempts: list[dict] = []
        self._syllabi: dict[str, dict] = {}
        self._calendar_plans: dict[str, list[dict]] = {}
        self._notes: dict[str, list[dict]] = {}
        self._wellbeing_logs: dict[str, list[dict]] = {}
        self._study_sessions: dict[str, list[dict]] = {}

        self._init_supabase()

    def _init_supabase(self) -> None:
        if not settings.has_supabase_config:
            logger.warning(
                "Supabase credentials not configured (or placeholder values detected). "
                "Using seeded in-memory fallback store."
            )
            return

        try:
            from supabase import create_client

            client = create_client(
                settings.supabase_url, settings.active_supabase_secret_key
            )
            # Lightweight connectivity & schema check
            client.table("concepts").select("id").limit(1).execute()
            self._supabase = client
            self._mode = "supabase"
            logger.info("Connected to Supabase successfully.")
            self._seed_supabase_if_empty()
        except Exception as exc:
            logger.warning(
                "Supabase unavailable or schema not initialized (%s). "
                "Falling back to seeded in-memory store.",
                exc,
            )
            self._supabase = None
            self._mode = "in_memory_fallback"

    def _seed_supabase_if_empty(self) -> None:
        """Seed initial students, concepts, glossary terms, and mastery states if tables are empty."""
        if self._supabase is None:
            return
        try:
            if not self._supabase.table("students").select("id").limit(1).execute().data:
                self._supabase.table("students").upsert(
                    list(SEED_STUDENTS.values())
                ).execute()
                logger.info("Seeded initial students into Supabase.")

            if not self._supabase.table("concepts").select("id").limit(1).execute().data:
                self._supabase.table("concepts").upsert(
                    list(SEED_CONCEPTS.values())
                ).execute()
                logger.info("Seeded initial concepts into Supabase.")

            if (
                not self._supabase.table("glossary_terms")
                .select("word")
                .limit(1)
                .execute()
                .data
            ):
                self._supabase.table("glossary_terms").upsert(
                    list(SEED_GLOSSARY.values())
                ).execute()
                logger.info("Seeded initial glossary_terms into Supabase.")

            if (
                not self._supabase.table("mastery_states")
                .select("student_id")
                .limit(1)
                .execute()
                .data
            ):
                self._supabase.table("mastery_states").upsert(
                    list(SEED_MASTERY.values())
                ).execute()
                logger.info("Seeded initial mastery_states into Supabase.")
        except Exception as exc:
            logger.warning(
                "Supabase auto-seed skipped or failed (%s). Queries will still fall back cleanly if needed.",
                exc,
            )

    @property
    def db_mode(self) -> str:
        return self._mode

    def get_or_create_student(self, student_id: str) -> dict:
        if self._supabase is not None:
            try:
                res = (
                    self._supabase.table("students")
                    .select("*")
                    .eq("id", student_id)
                    .limit(1)
                    .execute()
                )
                if res.data:
                    self._students[student_id] = res.data[0]
                    return res.data[0]

                new_student = {
                    "id": student_id,
                    "display_name": f"Learner ({student_id})",
                    "preferred_mode": "balanced",
                    "visual_affinity": 0.50,
                    "audio_affinity": 0.50,
                    "grace_days": 1,
                    "recovery_badges": ["Fresh Start"],
                    "what_improved": ["Started exploring adaptive concept cards"],
                    "unlocked_badges": [],
                }
                inserted = (
                    self._supabase.table("students").upsert(new_student).execute()
                )
                row = inserted.data[0] if inserted.data else new_student
                self._students[student_id] = row
                return row
            except Exception as exc:
                logger.warning("Supabase get_or_create_student failed, using fallback: %s", exc)

        if student_id not in self._students:
            self._students[student_id] = {
                "id": student_id,
                "display_name": f"Learner ({student_id})",
                "preferred_mode": "balanced",
                "visual_affinity": 0.50,
                "audio_affinity": 0.50,
                "grace_days": 1,
                "recovery_badges": ["Fresh Start"],
                "what_improved": ["Started exploring adaptive concept cards"],
                "unlocked_badges": [],
            }
        return self._students[student_id]

    def _get_or_init_mastery(self, student_id: str, concept_id: str) -> dict:
        student = self.get_or_create_student(student_id)
        key = (student_id, concept_id)

        if self._supabase is not None:
            try:
                res = (
                    self._supabase.table("mastery_states")
                    .select("*")
                    .eq("student_id", student_id)
                    .eq("concept_id", concept_id)
                    .limit(1)
                    .execute()
                )
                if res.data:
                    self._mastery[key] = res.data[0]
                    return res.data[0]

                vis = float(student.get("visual_affinity", 0.5))
                aud = float(student.get("audio_affinity", 0.5))
                new_mastery = {
                    "student_id": student_id,
                    "concept_id": concept_id,
                    "status": "exploring",
                    "confidence_score": 0.25,
                    "signal_count": 0,
                    "visual_affinity": vis,
                    "audio_affinity": aud,
                    "recommended_format": _compute_recommended_format(vis, aud),
                }
                inserted = (
                    self._supabase.table("mastery_states").upsert(new_mastery).execute()
                )
                row = inserted.data[0] if inserted.data else new_mastery
                self._mastery[key] = row
                return row
            except Exception as exc:
                logger.warning("Supabase _get_or_init_mastery failed, using fallback: %s", exc)

        if key not in self._mastery:
            vis = float(student.get("visual_affinity", 0.5))
            aud = float(student.get("audio_affinity", 0.5))
            self._mastery[key] = {
                "student_id": student_id,
                "concept_id": concept_id,
                "status": "exploring",
                "confidence_score": 0.25,
                "signal_count": 0,
                "visual_affinity": vis,
                "audio_affinity": aud,
                "recommended_format": _compute_recommended_format(vis, aud),
            }
        return self._mastery[key]

    def list_concepts(self, student_id: str = "demo-visual") -> list[dict]:
        concepts_source = list(self._concepts.values())
        mastery_by_concept: dict[str, dict] = {}

        if self._supabase is not None:
            try:
                res = self._supabase.table("concepts").select("*").execute()
                if res.data:
                    concepts_source = res.data
                m_res = (
                    self._supabase.table("mastery_states")
                    .select("*")
                    .eq("student_id", student_id)
                    .execute()
                )
                for row in m_res.data or []:
                    mastery_by_concept[row["concept_id"]] = row
                    self._mastery[(student_id, row["concept_id"])] = row
            except Exception as exc:
                logger.warning("Supabase list_concepts failed, using fallback: %s", exc)

        results: list[dict] = []
        for concept in concepts_source:
            cid = concept["id"]
            mastery = mastery_by_concept.get(cid) or self._get_or_init_mastery(
                student_id, cid
            )
            item = copy.deepcopy(concept)
            item["recommended_format"] = mastery["recommended_format"]
            results.append(item)
        return results

    def get_concept(self, concept_id: str, student_id: str = "demo-visual") -> dict | None:
        concept = self._concepts.get(concept_id)
        if self._supabase is not None:
            try:
                res = (
                    self._supabase.table("concepts")
                    .select("*")
                    .eq("id", concept_id)
                    .limit(1)
                    .execute()
                )
                if res.data:
                    concept = res.data[0]
            except Exception as exc:
                logger.warning("Supabase get_concept failed, using fallback: %s", exc)

        if not concept:
            return None

        mastery = self._get_or_init_mastery(student_id, concept_id)
        item = copy.deepcopy(concept)
        item["recommended_format"] = mastery["recommended_format"]
        return item

    def get_glossary_term(self, raw_word: str) -> dict:
        normalized = _normalize_word(raw_word)

        if self._supabase is not None:
            try:
                res = (
                    self._supabase.table("glossary_terms")
                    .select("*")
                    .eq("word", normalized)
                    .limit(1)
                    .execute()
                )
                if res.data:
                    row = dict(res.data[0])
                    row["is_fallback"] = False
                    return row
            except Exception as exc:
                logger.warning("Supabase get_glossary_term failed, using fallback: %s", exc)

        if normalized in self._glossary:
            item = copy.deepcopy(self._glossary[normalized])
            item["is_fallback"] = False
            if not item.get("learn_more_url"):
                item["learn_more_url"] = f"https://en.wikipedia.org/wiki/Special:Search?search={quote_plus(item['display_label'])}"
            return item

        # Clean fallback definition if not in seed dictionary
        pretty_label = normalized.replace("_", " ").title() or "Term"
        return {
            "word": normalized,
            "display_label": pretty_label,
            "simple_meaning": (
                f"{pretty_label} is a key concept term in this lesson. "
                "Try pairing it with the diagram or listening to the audio cue."
            ),
            "visual_url": f"https://placehold.co/360x200/f1f5f9/1e293b?text={pretty_label.replace(' ', '+')}",
            "audio_url": "",
            "pronunciation_hint": pretty_label.lower(),
            "learn_more_url": f"https://en.wikipedia.org/wiki/Special:Search?search={quote_plus(pretty_label)}",
            "interactive_model_id": "",
            "concept_id": None,
            "is_fallback": True,
        }

    def save_concept(self, concept: dict) -> dict:
        cid = concept["id"]
        self._concepts[cid] = copy.deepcopy(concept)
        if self._supabase is not None:
            try:
                self._supabase.table("concepts").upsert(
                    {
                        "id": cid,
                        "title": concept.get("title", ""),
                        "subject": concept.get("subject", "General"),
                        "unit": concept.get("unit", "Core Unit"),
                        "summary": concept.get("summary", ""),
                        "visual_diagram_url": concept.get("visual_diagram_url", ""),
                        "audio_summary_url": concept.get("audio_summary_url", ""),
                        "prerequisite_ids": concept.get("prerequisite_ids", []),
                        "recommended_format": concept.get("recommended_format", "balanced"),
                        "chunks": concept.get("chunks", []),
                        "keyword_checks": concept.get("keyword_checks", []),
                        "four_step_template": concept.get("four_step_template", {}),
                        "visual_source": concept.get("visual_source", "mermaid_fallback"),
                        "mermaid_code": concept.get("mermaid_code", ""),
                        "animation_steps": concept.get("animation_steps", []),
                        "visual_slides": concept.get("visual_slides", []),
                        "related_videos": concept.get("related_videos", []),
                    }
                ).execute()
            except Exception as exc:
                logger.warning("Supabase save_concept skipped/failed: %s", exc)
        return concept

    def upsert_glossary_term(self, term: dict) -> dict:
        word = _normalize_word(term.get("word", ""))
        if not word:
            return term
        term["word"] = word
        self._glossary[word] = copy.deepcopy(term)
        if self._supabase is not None:
            try:
                self._supabase.table("glossary_terms").upsert(
                    {
                        "word": word,
                        "display_label": term.get("display_label", word.title()),
                        "simple_meaning": term.get("simple_meaning", ""),
                        "visual_url": term.get("visual_url", ""),
                        "audio_url": term.get("audio_url", ""),
                        "pronunciation_hint": term.get("pronunciation_hint", ""),
                        "learn_more_url": term.get("learn_more_url", ""),
                        "interactive_model_id": term.get("interactive_model_id", ""),
                        "concept_id": term.get("concept_id"),
                    }
                ).execute()
            except Exception as exc:
                logger.warning("Supabase upsert_glossary_term skipped/failed: %s", exc)
        return term

    def record_signal(
        self,
        student_id: str,
        concept_id: str,
        signal_type: str,
        word: str | None = None,
        dwell_ms: int = 0,
    ) -> dict:
        student = self.get_or_create_student(student_id)
        mastery = self._get_or_init_mastery(student_id, concept_id)

        sig = signal_type.strip().lower()
        vis = float(mastery["visual_affinity"])
        aud = float(mastery["audio_affinity"])
        confidence = float(mastery["confidence_score"])

        # Adapt modality affinity based on learner friction/engagement signals
        if sig in ("word_hover", "word_tap", "checkpoint_retry", "visual_focus"):
            boost = 0.08 if dwell_ms >= 1500 else 0.05
            vis = min(0.95, round(vis + boost, 3))
            aud = round(1.0 - vis, 3)
        elif sig in ("audio_play", "audio_replay", "voice_note"):
            boost = 0.08 if dwell_ms >= 1500 else 0.06
            aud = min(0.95, round(aud + boost, 3))
            vis = round(1.0 - aud, 3)

        if sig in ("chunk_complete", "visual_focus", "audio_play"):
            confidence = min(0.95, round(confidence + 0.12, 3))
        elif sig in ("word_hover", "word_tap"):
            confidence = min(0.95, round(confidence + 0.05, 3))
        elif sig == "checkpoint_retry":
            # Gentle adjustment without harsh penalty
            confidence = max(0.15, round(confidence + 0.02, 3))
        else:
            confidence = min(0.95, round(confidence + 0.04, 3))

        signal_count = int(mastery["signal_count"]) + 1
        recommended_format = _compute_recommended_format(vis, aud)
        status = _compute_mastery_status(confidence, signal_count)

        mastery.update(
            {
                "status": status,
                "confidence_score": confidence,
                "signal_count": signal_count,
                "visual_affinity": vis,
                "audio_affinity": aud,
                "recommended_format": recommended_format,
            }
        )
        student["visual_affinity"] = vis
        student["audio_affinity"] = aud
        student["preferred_mode"] = recommended_format

        signal_record = {
            "student_id": student_id,
            "concept_id": concept_id,
            "signal_type": signal_type,
            "word": word,
            "dwell_ms": dwell_ms,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        self._signals.append(signal_record)

        if self._supabase is not None:
            try:
                self._supabase.table("student_signals").insert(
                    {
                        "student_id": student_id,
                        "concept_id": concept_id,
                        "signal_type": signal_type,
                        "word": word,
                        "dwell_ms": dwell_ms,
                    }
                ).execute()
                self._supabase.table("mastery_states").upsert(
                    {
                        "student_id": student_id,
                        "concept_id": concept_id,
                        "status": status,
                        "confidence_score": confidence,
                        "signal_count": signal_count,
                        "visual_affinity": vis,
                        "audio_affinity": aud,
                        "recommended_format": recommended_format,
                        "updated_at": datetime.now(timezone.utc).isoformat(),
                    }
                ).execute()
                self._supabase.table("students").update(
                    {
                        "visual_affinity": vis,
                        "audio_affinity": aud,
                        "preferred_mode": recommended_format,
                    }
                ).eq("id", student_id).execute()
            except Exception as exc:
                logger.warning("Supabase record_signal failed, stored in-memory: %s", exc)

        return {
            "ok": True,
            "updated_mastery": {
                "student_id": student_id,
                "concept_id": concept_id,
                "status": status,
                "confidence_score": confidence,
                "signal_count": signal_count,
                "visual_affinity": vis,
                "audio_affinity": aud,
            },
            "recommended_next_format": recommended_format,
        }

    def get_understanding_graph(self, student_id: str) -> dict:
        student = self.get_or_create_student(student_id)
        concepts = self.list_concepts(student_id)

        nodes: list[dict] = []
        edges: list[dict] = []

        for concept in concepts:
            cid = concept["id"]
            mastery = self._get_or_init_mastery(student_id, cid)
            nodes.append(
                {
                    "id": cid,
                    "title": concept["title"],
                    "mastery_status": mastery["status"],
                    "confidence_score": mastery["confidence_score"],
                    "recommended_format": mastery["recommended_format"],
                    "signal_count": mastery["signal_count"],
                    "prerequisite_ids": concept.get("prerequisite_ids", []),
                }
            )
            for prereq_id in concept.get("prerequisite_ids", []):
                edges.append(
                    {
                        "source": prereq_id,
                        "target": cid,
                        "relation": "prerequisite",
                    }
                )

        return {
            "student_id": student_id,
            "preferred_mode": student.get("preferred_mode", "balanced"),
            "nodes": nodes,
            "edges": edges,
            "personal_growth_milestones": {
                "grace_days": student.get("grace_days", 2),
                "recovery_badges": student.get("recovery_badges", []),
                "what_improved": student.get("what_improved", []),
                "unlocked_badges": student.get("unlocked_badges", []),
            },
            "quiet_co_study_summary": {
                "active_peers_nearby": 4,
                "shared_calm_minutes_today": 28,
                "session_mode": "quiet_presence",
                "gentle_note": "4 learners are quietly studying nearby at their own pace—no timers or leaderboards.",
            },
        }

    def record_exam_attempt(
        self,
        student_id: str,
        concept_id: str,
        input_mode: str,
        transcript: str,
        ordered_blocks: list[str],
        evaluation: dict,
        modality_used: str = "text",
    ) -> None:
        student = self.get_or_create_student(student_id)
        verdict = evaluation.get("verdict", "Needs Review")
        milestone = evaluation.get("milestone_unlocked", "")
        unlocked = list(student.get("unlocked_badges", []))
        if milestone and verdict != "Needs Review" and milestone not in unlocked:
            unlocked.append(milestone)
        student["unlocked_badges"] = unlocked

        what_improved = list(student.get("what_improved", []))
        if verdict == "Correct":
            improvement = f"Mastered exam bridge for {concept_id} ({modality_used})"
        elif verdict == "Partially Correct":
            improvement = f"Practiced exam bridge for {concept_id} — building clarity"
        else:
            improvement = f"Reviewed prerequisite gaps for {concept_id}"
        if improvement not in what_improved:
            what_improved.append(improvement)
        student["what_improved"] = what_improved

        mastery = self._get_or_init_mastery(student_id, concept_id)
        if verdict == "Correct":
            mastery["confidence_score"] = max(float(mastery["confidence_score"]), 0.85)
            mastery["status"] = "exam_ready"
        elif verdict == "Partially Correct":
            mastery["confidence_score"] = max(float(mastery["confidence_score"]), 0.58)
            mastery["status"] = "connecting"
        else:
            mastery["confidence_score"] = min(float(mastery["confidence_score"]), 0.38)
            mastery["status"] = "exploring"

        # Adaptive modality tracking across visual, audio, text
        vis = float(mastery.get("visual_affinity", 0.5))
        aud = float(mastery.get("audio_affinity", 0.5))
        txt = float(mastery.get("text_affinity", student.get("text_affinity", 0.5)))
        delta = 0.08 if verdict == "Correct" else 0.03 if verdict == "Partially Correct" else -0.02
        if modality_used == "visual":
            vis = round(min(0.95, max(0.15, vis + delta)), 3)
        elif modality_used == "audio":
            aud = round(min(0.95, max(0.15, aud + delta)), 3)
        else:
            txt = round(min(0.95, max(0.15, txt + delta)), 3)

        mastery["visual_affinity"] = vis
        mastery["audio_affinity"] = aud
        mastery["text_affinity"] = txt
        mastery["recommended_format"] = _compute_recommended_format(vis, aud)
        student["visual_affinity"] = vis
        student["audio_affinity"] = aud
        student["text_affinity"] = txt
        student["preferred_mode"] = mastery["recommended_format"]

        self._exam_attempts.append(
            {
                "student_id": student_id,
                "concept_id": concept_id,
                "input_mode": input_mode,
                "modality_used": modality_used,
                "transcript": transcript,
                "ordered_blocks": ordered_blocks,
                "evaluation": evaluation,
                "created_at": datetime.now(timezone.utc).isoformat(),
            }
        )

        if self._supabase is not None:
            try:
                self._supabase.table("exam_attempts").insert(
                    {
                        "student_id": student_id,
                        "concept_id": concept_id,
                        "input_mode": input_mode,
                        "transcript": transcript,
                        "ordered_blocks": ordered_blocks,
                        "evaluation": evaluation,
                        "milestone_unlocked": milestone,
                    }
                ).execute()
                self._supabase.table("mastery_states").upsert(
                    {
                        "student_id": student_id,
                        "concept_id": concept_id,
                        "status": mastery["status"],
                        "confidence_score": mastery["confidence_score"],
                        "signal_count": mastery["signal_count"],
                        "visual_affinity": vis,
                        "audio_affinity": aud,
                        "recommended_format": mastery["recommended_format"],
                        "updated_at": datetime.now(timezone.utc).isoformat(),
                    }
                ).execute()
                self._supabase.table("students").update(
                    {
                        "unlocked_badges": unlocked,
                        "what_improved": what_improved,
                        "visual_affinity": vis,
                        "audio_affinity": aud,
                        "preferred_mode": mastery["recommended_format"],
                    }
                ).eq("id", student_id).execute()
            except Exception as exc:
                logger.warning("Supabase record_exam_attempt failed, stored in-memory: %s", exc)

    # --- Onboarding & Syllabus ---

    def get_onboarding(self, student_id: str) -> dict:
        student = self.get_or_create_student(student_id)
        syllabus = self.get_syllabus(student_id)
        return {
            "student_id": student_id,
            "display_name": student.get("display_name", "Learner"),
            "board_class": student.get("board_class", "Maharashtra State Board Class 10 SSC"),
            "exam_dates": student.get("exam_dates", []),
            "learning_style": student.get("learning_style", "visual"),
            "daily_goal_minutes": student.get("daily_goal_minutes", 30),
            "onboarding_completed": student.get("onboarding_completed", False),
            "current_mood": student.get("current_mood", "good"),
            "syllabus": syllabus,
        }

    def save_onboarding(self, student_id: str, payload: dict) -> dict:
        student = self.get_or_create_student(student_id)
        if payload.get("display_name"):
            student["display_name"] = payload["display_name"]
        student["board_class"] = payload.get("board_class", "Maharashtra State Board Class 10 SSC")
        student["exam_dates"] = payload.get("exam_dates", [])
        student["learning_style"] = payload.get("learning_style", "visual")
        student["daily_goal_minutes"] = payload.get("daily_goal_minutes", 30)
        student["onboarding_completed"] = True

        style = student["learning_style"]
        if style == "visual":
            student["preferred_mode"] = "visual_first"
            student["visual_affinity"] = 0.72
            student["audio_affinity"] = 0.28
        elif style == "audio":
            student["preferred_mode"] = "audio_first"
            student["visual_affinity"] = 0.30
            student["audio_affinity"] = 0.70
        else:
            student["preferred_mode"] = "balanced"

        if payload.get("preset") == "maharashtra_ssc_10":
            syllabus = copy.deepcopy(MAHARASHTRA_SSC_SYLLABUS)
        else:
            custom_topics = payload.get("custom_topics") or ["Core Foundations", "Key Concepts", "Applied Practice"]
            syllabus = {
                "board_name": student["board_class"],
                "subjects": [
                    {
                        "id": "custom-subj-1",
                        "name": student["board_class"],
                        "color": "#2F6B4F",
                        "units": [
                            {
                                "id": "custom-unit-1",
                                "title": "Unit 1: Core Syllabus",
                                "topics": [
                                    {
                                        "id": f"custom-{idx+1}",
                                        "title": t,
                                        "summary": f"Adaptive dyslexia-friendly guide for {t}.",
                                        "prerequisites": [f"custom-{idx}"] if idx > 0 else [],
                                        "estimated_minutes": 25,
                                    }
                                    for idx, t in enumerate(custom_topics)
                                ],
                            }
                        ],
                    }
                ],
            }

        self.save_syllabus(student_id, syllabus)
        plans = build_initial_calendar_plan(syllabus, student["exam_dates"])
        self._calendar_plans[student_id] = plans
        self._persist_calendar(student_id, plans)

        if self._supabase is not None:
            try:
                self._supabase.table("students").update(
                    {
                        "display_name": student["display_name"],
                        "preferred_mode": student["preferred_mode"],
                        "visual_affinity": student["visual_affinity"],
                        "audio_affinity": student["audio_affinity"],
                        "board_class": student["board_class"],
                        "exam_dates": student["exam_dates"],
                        "learning_style": student["learning_style"],
                        "daily_goal_minutes": student["daily_goal_minutes"],
                        "onboarding_completed": True,
                    }
                ).eq("id", student_id).execute()
            except Exception as exc:
                logger.warning("Supabase save_onboarding update skipped: %s", exc)

        return self.get_onboarding(student_id)

    def get_syllabus(self, student_id: str) -> dict:
        if student_id in self._syllabi:
            return self._syllabi[student_id]
        if self._supabase is not None:
            try:
                res = (
                    self._supabase.table("syllabi")
                    .select("*")
                    .eq("student_id", student_id)
                    .limit(1)
                    .execute()
                )
                if res.data:
                    row = res.data[0]
                    syl = {"board_name": row["board_name"], "subjects": row["subjects"]}
                    self._syllabi[student_id] = syl
                    return syl
            except Exception as exc:
                logger.warning("Supabase get_syllabus skipped: %s", exc)
        default_syl = copy.deepcopy(MAHARASHTRA_SSC_SYLLABUS)
        self._syllabi[student_id] = default_syl
        return default_syl

    def save_syllabus(self, student_id: str, syllabus: dict) -> dict:
        self._syllabi[student_id] = copy.deepcopy(syllabus)
        if self._supabase is not None:
            try:
                self._supabase.table("syllabi").upsert(
                    {
                        "student_id": student_id,
                        "board_name": syllabus.get("board_name", "Custom Syllabus"),
                        "subjects": syllabus.get("subjects", []),
                        "updated_at": datetime.now(timezone.utc).isoformat(),
                    },
                    on_conflict="student_id",
                ).execute()
            except Exception as exc:
                logger.warning("Supabase save_syllabus skipped: %s", exc)
        return self._syllabi[student_id]

    # --- Calendar & Rescue My Plan ---

    def _persist_calendar(self, student_id: str, plans: list[dict]) -> None:
        if self._supabase is not None:
            try:
                self._supabase.table("calendar_plans").delete().eq("student_id", student_id).execute()
                if plans:
                    rows = [
                        {
                            "student_id": student_id,
                            "plan_date": p["plan_date"],
                            "topic_id": p["topic_id"],
                            "topic_title": p["topic_title"],
                            "subject": p.get("subject", "General"),
                            "duration_minutes": p.get("duration_minutes", 25),
                            "mode": p.get("mode", "standard"),
                            "completed": p.get("completed", False),
                            "is_exam_day": p.get("is_exam_day", False),
                            "flashcards": p.get("flashcards", []),
                        }
                        for p in plans
                    ]
                    self._supabase.table("calendar_plans").insert(rows).execute()
            except Exception as exc:
                logger.warning("Supabase _persist_calendar skipped: %s", exc)

    def get_calendar(self, student_id: str) -> list[dict]:
        if student_id in self._calendar_plans:
            return self._calendar_plans[student_id]
        if self._supabase is not None:
            try:
                res = (
                    self._supabase.table("calendar_plans")
                    .select("*")
                    .eq("student_id", student_id)
                    .order("plan_date")
                    .execute()
                )
                if res.data:
                    self._calendar_plans[student_id] = res.data
                    return res.data
            except Exception as exc:
                logger.warning("Supabase get_calendar skipped: %s", exc)

        syllabus = self.get_syllabus(student_id)
        student = self.get_or_create_student(student_id)
        plans = build_initial_calendar_plan(syllabus, student.get("exam_dates", []))
        self._calendar_plans[student_id] = plans
        return plans

    def toggle_calendar_item(self, student_id: str, plan_id: str) -> list[dict]:
        plans = self.get_calendar(student_id)
        for p in plans:
            if p["id"] == plan_id or p["topic_id"] == plan_id:
                p["completed"] = not p.get("completed", False)
                break
        self._calendar_plans[student_id] = plans
        self._persist_calendar(student_id, plans)
        return plans

    def apply_rescue_plan(
        self,
        student_id: str,
        exam_date_str: str | None = None,
        remaining_topics: list[str] | None = None,
        rescued_items: list[dict] | None = None,
    ) -> dict:
        student = self.get_or_create_student(student_id)
        plans = self.get_calendar(student_id)
        today = date.today()
        target_exam = date.fromisoformat(exam_date_str) if exam_date_str else (today + timedelta(days=2))
        days_left = max(1, (target_exam - today).days)

        # Keep completed items; reschedule incomplete items into fast-track revision before exam
        completed = [p for p in plans if p.get("completed")]
        incomplete = [p for p in plans if not p.get("completed") and not p.get("is_exam_day")]

        if rescued_items:
            new_incomplete = rescued_items
        else:
            new_incomplete = []
            source_topics = (
                [{"topic_id": f"rescue-{i}", "topic_title": t, "subject": "Fast-Track Revision"} for i, t in enumerate(remaining_topics)]
                if remaining_topics
                else incomplete[:8]
            )
            for idx, item in enumerate(source_topics):
                day_offset = idx % days_left
                plan_day = (today + timedelta(days=day_offset)).isoformat()
                title = item["topic_title"]
                new_incomplete.append(
                    {
                        "id": f"rescue-{idx+1}",
                        "plan_date": plan_day,
                        "topic_id": item.get("topic_id", f"rescue-{idx+1}"),
                        "topic_title": title,
                        "subject": item.get("subject", "Revision"),
                        "duration_minutes": 10,
                        "mode": "fast_track",
                        "completed": False,
                        "is_exam_day": False,
                        "flashcards": [
                            {
                                "front": f"Core idea of {title}?",
                                "back": f"{title}: focus on definition + 1 key diagram/formula + 1 example.",
                            },
                            {
                                "front": f"Exam keyword cue for {title}",
                                "back": "Write in 4 crisp bullet steps: Define -> Diagram -> Mechanism -> Result.",
                            },
                        ],
                    }
                )

        exam_marker = {
            "id": f"exam-{target_exam.isoformat()}",
            "plan_date": target_exam.isoformat(),
            "topic_id": "exam-target",
            "topic_title": "Exam Day",
            "subject": "Exam",
            "duration_minutes": 180,
            "mode": "standard",
            "completed": False,
            "is_exam_day": True,
            "flashcards": [],
        }

        updated = completed + new_incomplete + [exam_marker]
        updated.sort(key=lambda x: x["plan_date"])
        self._calendar_plans[student_id] = updated
        self._persist_calendar(student_id, updated)

        # Protect streak with a Grace Day
        student["grace_days"] = max(1, int(student.get("grace_days", 1)))
        badges = list(student.get("recovery_badges", []))
        if "Rescue Plan Reset" not in badges:
            badges.append("Rescue Plan Reset")
        student["recovery_badges"] = badges

        return {
            "ok": True,
            "message": f"Rescheduled {len(new_incomplete)} topics into 10-minute Fast-Track Revision + Flashcards before {target_exam.isoformat()}.",
            "fast_track_count": len(new_incomplete),
            "grace_day_activated": True,
            "updated_plans": updated,
        }

    # --- Wellbeing ---

    def record_wellbeing(self, student_id: str, mood: str, energy_level: int) -> dict:
        student = self.get_or_create_student(student_id)
        student["current_mood"] = mood

        shorter_chunks = mood in ("rough", "low") or energy_level <= 2
        calmer_spacing = mood in ("rough", "low", "okay")
        suggest_breathing = mood in ("rough", "low")

        if shorter_chunks:
            adaptation = "Gentle mode active: switched to shorter 10-minute chunks, calmer UI spacing, and a 4-4-4 breathing pause."
        elif mood == "great":
            adaptation = "High-focus window: full interactive models and Exam Bridge ready."
        else:
            adaptation = "Balanced pace: standard micro-cards with optional audio support."

        entry = {
            "student_id": student_id,
            "mood": mood,
            "energy_level": energy_level,
            "adaptation_applied": adaptation,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        self._wellbeing_logs.setdefault(student_id, []).append(entry)

        if self._supabase is not None:
            try:
                self._supabase.table("wellbeing_logs").insert(
                    {
                        "student_id": student_id,
                        "mood": mood,
                        "energy_level": energy_level,
                        "adaptation_applied": adaptation,
                    }
                ).execute()
                self._supabase.table("students").update({"current_mood": mood}).eq("id", student_id).execute()
            except Exception as exc:
                logger.warning("Supabase record_wellbeing skipped: %s", exc)

        return {
            "ok": True,
            "mood": mood,
            "energy_level": energy_level,
            "adaptation_applied": adaptation,
            "suggest_breathing": suggest_breathing,
            "shorter_chunks": shorter_chunks,
            "calmer_spacing": calmer_spacing,
        }

    # --- Focus Space Persistent Notes ---

    def list_notes(self, student_id: str) -> list[dict]:
        if student_id in self._notes:
            return self._notes[student_id]
        if self._supabase is not None:
            try:
                res = (
                    self._supabase.table("focus_notes")
                    .select("*")
                    .eq("student_id", student_id)
                    .execute()
                )
                if res.data is not None and len(res.data) > 0:
                    self._notes[student_id] = res.data
                    return res.data
            except Exception as exc:
                logger.warning("Supabase list_notes skipped: %s", exc)

        default_notes = [
            {
                "id": "note-1",
                "student_id": student_id,
                "title": "Packet Switching Visual Cue",
                "description": "Message splits into numbered packets -> routers pick clear paths -> reassembles in order.",
                "color": "#FDE68A",
                "linked_topic": "How Packet Switching Works",
                "completed": False,
                "x": 24,
                "y": 24,
                "width": 270,
                "height": 195,
            }
        ]
        self._notes[student_id] = default_notes
        return default_notes

    def upsert_note(self, student_id: str, note: dict) -> list[dict]:
        notes = self.list_notes(student_id)
        note["student_id"] = student_id
        idx = next((i for i, n in enumerate(notes) if n["id"] == note["id"]), None)
        if idx is not None:
            notes[idx] = note
        else:
            notes.append(note)
        self._notes[student_id] = notes

        if self._supabase is not None:
            try:
                self._supabase.table("focus_notes").upsert(
                    {
                        "id": note["id"],
                        "student_id": student_id,
                        "title": note.get("title", "Study Note"),
                        "description": note.get("description", ""),
                        "color": note.get("color", "#FDE68A"),
                        "linked_topic": note.get("linked_topic", ""),
                        "completed": bool(note.get("completed", False)),
                        "x": float(note.get("x", 24)),
                        "y": float(note.get("y", 24)),
                        "width": float(note.get("width", 260)),
                        "height": float(note.get("height", 190)),
                        "updated_at": datetime.now(timezone.utc).isoformat(),
                    }
                ).execute()
            except Exception as exc:
                logger.warning("Supabase upsert_note skipped: %s", exc)
        return notes

    def delete_note(self, student_id: str, note_id: str) -> list[dict]:
        notes = [n for n in self.list_notes(student_id) if n["id"] != note_id]
        self._notes[student_id] = notes
        if self._supabase is not None:
            try:
                self._supabase.table("focus_notes").delete().eq("id", note_id).eq("student_id", student_id).execute()
            except Exception as exc:
                logger.warning("Supabase delete_note skipped: %s", exc)
        return notes

    # --- Gamification, Streak Heatmap & Modality Stats ---

    def _ensure_seed_sessions(self, student_id: str) -> list[dict]:
        if student_id in self._study_sessions:
            return self._study_sessions[student_id]
        today = date.today()
        seeded: list[dict] = []
        # 12 weeks of gentle realistic activity
        for offset in range(84):
            d = today - timedelta(days=offset)
            if offset in (0, 1, 2, 4, 5, 8, 10, 12, 15, 19, 22, 27, 31, 36, 42, 48, 55, 61, 68, 74):
                seeded.append(
                    {
                        "study_date": d.isoformat(),
                        "minutes": 25 if offset % 2 == 0 else 40,
                        "modality": "visual" if offset % 3 != 0 else "audio",
                        "topic_id": "concept-1",
                    }
                )
        self._study_sessions[student_id] = seeded
        return seeded

    def log_study_session(self, student_id: str, minutes: int, modality: str, topic_id: str = "") -> dict:
        student = self.get_or_create_student(student_id)
        sessions = self._ensure_seed_sessions(student_id)
        today_str = date.today().isoformat()
        sessions.append(
            {
                "study_date": today_str,
                "minutes": minutes,
                "modality": modality,
                "topic_id": topic_id,
            }
        )
        student["total_learning_minutes"] = int(student.get("total_learning_minutes", 145)) + minutes
        student["active_streak"] = max(1, int(student.get("active_streak", 3)))

        if self._supabase is not None:
            try:
                self._supabase.table("study_sessions").insert(
                    {
                        "student_id": student_id,
                        "study_date": today_str,
                        "minutes": minutes,
                        "modality": modality,
                        "topic_id": topic_id,
                    }
                ).execute()
            except Exception as exc:
                logger.warning("Supabase log_study_session skipped: %s", exc)
        return self.get_gamification_summary(student_id)

    def get_gamification_summary(self, student_id: str) -> dict:
        student = self.get_or_create_student(student_id)
        sessions = self._ensure_seed_sessions(student_id)
        by_day: dict[str, int] = {}
        for s in sessions:
            d = s["study_date"]
            by_day[d] = by_day.get(d, 0) + int(s.get("minutes", 0))

        today = date.today()
        heatmap: list[dict] = []
        for i in range(83, -1, -1):
            d = (today - timedelta(days=i)).isoformat()
            mins = by_day.get(d, 0)
            level = 0 if mins == 0 else 1 if mins < 20 else 2 if mins < 40 else 3
            heatmap.append({"date": d, "minutes": mins, "level": level})

        active_days = len([d for d, m in by_day.items() if m > 0])
        completed_months = max(1, active_days // 20)
        streak_freezes = max(int(student.get("streak_freezes", 1)), completed_months)
        total_minutes = sum(by_day.values())

        # Compute current streak (allowing today or yesterday)
        streak = 0
        for i in range(0, 84):
            d = (today - timedelta(days=i)).isoformat()
            if by_day.get(d, 0) > 0:
                streak += 1
            elif i == 0:
                continue
            else:
                break

        mood = student.get("current_mood", "good")
        mascot_state = "gentle" if streak == 0 or mood in ("rough", "low") else "happy"

        return {
            "student_id": student_id,
            "active_streak": max(streak, int(student.get("active_streak", 1))),
            "streak_freezes": streak_freezes,
            "grace_days": int(student.get("grace_days", 2)),
            "mascot_state": mascot_state,
            "total_learning_hours": round(total_minutes / 60, 1),
            "total_learning_minutes": total_minutes,
            "unlocked_badges": student.get("unlocked_badges", []),
            "recovery_badges": student.get("recovery_badges", []),
            "modality_breakdown": {
                "visual": round(float(student.get("visual_affinity", 0.5)) * 100),
                "audio": round(float(student.get("audio_affinity", 0.5)) * 100),
                "text": round(float(student.get("text_affinity", 0.5)) * 100),
            },
            "heatmap": heatmap,
        }


db = DataStore()
