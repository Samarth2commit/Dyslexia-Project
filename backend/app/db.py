import copy
import logging
from datetime import datetime, timezone
from typing import Any

from app.config import settings
from app.seed_data import (
    SEED_CONCEPTS,
    SEED_GLOSSARY,
    SEED_MASTERY,
    SEED_STUDENTS,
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
            "concept_id": None,
            "is_fallback": True,
        }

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
    ) -> None:
        student = self.get_or_create_student(student_id)
        milestone = evaluation.get("milestone_unlocked", "")
        unlocked = list(student.get("unlocked_badges", []))
        if milestone and milestone not in unlocked:
            unlocked.append(milestone)
        student["unlocked_badges"] = unlocked

        improvement = f"Completed structured exam bridge for {concept_id}"
        what_improved = list(student.get("what_improved", []))
        if improvement not in what_improved:
            what_improved.append(improvement)
        student["what_improved"] = what_improved

        mastery = self._get_or_init_mastery(student_id, concept_id)
        mastery["confidence_score"] = max(float(mastery["confidence_score"]), 0.82)
        mastery["status"] = "exam_ready"

        self._exam_attempts.append(
            {
                "student_id": student_id,
                "concept_id": concept_id,
                "input_mode": input_mode,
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
                        "visual_affinity": mastery["visual_affinity"],
                        "audio_affinity": mastery["audio_affinity"],
                        "recommended_format": mastery["recommended_format"],
                        "updated_at": datetime.now(timezone.utc).isoformat(),
                    }
                ).execute()
                self._supabase.table("students").update(
                    {
                        "unlocked_badges": unlocked,
                        "what_improved": what_improved,
                    }
                ).eq("id", student_id).execute()
            except Exception as exc:
                logger.warning("Supabase record_exam_attempt failed, stored in-memory: %s", exc)


db = DataStore()
