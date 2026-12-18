from __future__ import annotations

import json
from typing import Any

from fastapi import APIRouter

from app.config import settings
from app.routers.progress import get_student_progress
from app.services.seed_books import CORE_SSC_BOOKS
from app.services.storage import list_book_records, load_book_record
from app.services.supabase_client import get_supabase_client

router = APIRouter(tags=["subjects-and-library"])

CORE_BOOK_IDS = {b["book_id"] for b in CORE_SSC_BOOKS}


def _count_chunks(book_id: str) -> int:
    sb = get_supabase_client()
    if sb is not None:
        try:
            res = (
                sb.table("textbook_chunks")
                .select("id", count="exact")
                .eq("book_id", book_id)
                .execute()
            )
            if res.count is not None:
                return int(res.count)
        except Exception:
            pass
    vfile = settings.VECTORS_DIR / f"{book_id}.json"
    if vfile.exists():
        try:
            return len(json.loads(vfile.read_text(encoding="utf-8")))
        except Exception:
            return 0
    return 0


def _build_unified_books(student_id: str = "default") -> list[dict[str, Any]]:
    progress = get_student_progress(student_id)
    done_topics = set(progress.get("completed_topics", []))
    done_chapters = set(progress.get("completed_chapters", []))

    rows_by_id: dict[str, dict[str, Any]] = {}
    sb = get_supabase_client()
    if sb is not None:
        try:
            res = sb.table("textbooks").select("*").execute()
            for r in res.data or []:
                bid = r.get("id")
                if bid:
                    rows_by_id[bid] = r
        except Exception:
            pass

    if not rows_by_id:
        for b in list_book_records():
            rows_by_id[b.book_id] = {
                "id": b.book_id,
                "subject_name": b.subject_name,
                "grade": b.grade,
                "board": b.board,
                "doc_type": b.doc_type,
                "total_pages": b.total_pages,
                "status": b.status,
                "detected_chapters": [c.model_dump() for c in b.detected_chapters],
                "structure": load_book_record(b.book_id),
            }

    items: list[dict[str, Any]] = []
    for bid, row in rows_by_id.items():
        structure = row.get("structure") or load_book_record(bid) or {}
        chapters = structure.get("chapters", [])
        detected = row.get("detected_chapters", [])
        chapter_count = len(chapters) or len(detected)
        chunk_count = _count_chunks(bid)

        # Compute completion % from completed topics (or chapters if no topics)
        all_topic_ids = [
            t.get("id")
            for ch in chapters
            for t in ch.get("topics", [])
            if t.get("id")
        ]
        if all_topic_ids:
            completed_count = sum(1 for tid in all_topic_ids if tid in done_topics)
            completion_pct = round((completed_count / len(all_topic_ids)) * 100)
        elif chapters:
            chap_ids = [ch.get("id") for ch in chapters if ch.get("id")]
            completed_ch = sum(1 for cid in chap_ids if cid in done_chapters)
            completion_pct = round((completed_ch / max(1, len(chap_ids))) * 100)
        else:
            completion_pct = 0

        status = row.get("status", "uploaded")
        items.append(
            {
                "book_id": bid,
                "title": row.get("subject_name", bid),
                "subject": row.get("subject_name", bid),
                "grade": row.get("grade", "10th SSC"),
                "board": row.get("board", "Maharashtra State Board"),
                "doc_type": row.get("doc_type", "textbook"),
                "is_core_ssc": bid in CORE_BOOK_IDS,
                "chapter_count": chapter_count,
                "chunk_count": chunk_count,
                "status": status,
                "ready": status == "completed" and chunk_count > 0,
                "completion_percentage": completion_pct,
            }
        )

    # Sort core 6 SSC books first, then user-uploaded books
    order = {spec["book_id"]: idx for idx, spec in enumerate(CORE_SSC_BOOKS)}
    items.sort(key=lambda x: (0 if x["is_core_ssc"] else 1, order.get(x["book_id"], 999), x["title"]))
    return items


@router.get("/api/subjects")
def list_subjects(student_id: str = "default") -> list[dict[str, Any]]:
    """Return all 6 core SSC books + uploaded textbooks with progress & chunk readiness."""
    return _build_unified_books(student_id)


@router.get("/api/library")
def list_library(student_id: str = "default") -> list[dict[str, Any]]:
    """Alias for unified book library returning core SSC + uploaded books."""
    return _build_unified_books(student_id)
