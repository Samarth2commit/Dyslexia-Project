from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from app.config import settings
from app.schemas import BookSummaryItem, ChapterSchema, JobStatusResponse
from app.services.supabase_client import get_supabase_client
from app.services.vector_store import delete_vectors


def _book_file(book_id: str) -> Path:
    return settings.BOOKS_DIR / f"{book_id}.json"


def _job_file(book_id: str) -> Path:
    return settings.JOBS_DIR / f"{book_id}.json"


def save_book_record(record: dict[str, Any]) -> None:
    book_id = record["book_id"]
    _book_file(book_id).write_text(
        json.dumps(record, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    client = get_supabase_client()
    if client is not None:
        try:
            client.table("textbooks").upsert(
                {
                    "id": book_id,
                    "subject_name": record.get("subject_name", book_id),
                    "grade": record.get("grade", "10th SSC"),
                    "board": record.get("board", "Maharashtra State Board"),
                    "doc_type": record.get("doc_type", "textbook"),
                    "total_pages": record.get("total_pages", 0),
                    "status": record.get("status", "uploaded"),
                    "detected_chapters": record.get("detected_chapters", []),
                    "structure": record,
                },
                on_conflict="id",
            ).execute()
        except Exception:
            pass


def load_book_record(book_id: str) -> dict[str, Any] | None:
    path = _book_file(book_id)
    if not path.exists():
        return None
    return json.loads(path.read_text(encoding="utf-8"))


def list_book_records() -> list[BookSummaryItem]:
    items: list[BookSummaryItem] = []
    for path in sorted(settings.BOOKS_DIR.glob("*.json"), key=lambda p: p.stat().st_mtime, reverse=True):
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
            chapters = data.get("chapters", [])
            topics_count = sum(len(c.get("topics", [])) for c in chapters)
            formulas_count = sum(len(c.get("formulas", [])) for c in chapters)
            glossary_count = sum(len(c.get("glossary", [])) for c in chapters)
            job = load_job_status(data["book_id"])
            items.append(
                BookSummaryItem(
                    book_id=data["book_id"],
                    subject_name=data["subject_name"],
                    grade=data["grade"],
                    board=data["board"],
                    doc_type=data.get("doc_type", "textbook"),
                    total_pages=data.get("total_pages", 0),
                    status=job.status if job else data.get("status", "uploaded"),
                    chapters_count=len(chapters) or len(data.get("detected_chapters", [])),
                    topics_count=topics_count,
                    formulas_count=formulas_count,
                    glossary_count=glossary_count,
                    detected_chapters=data.get("detected_chapters", []),
                )
            )
        except Exception:
            continue
    return items


def save_job_status(status: JobStatusResponse) -> None:
    _job_file(status.book_id).write_text(
        status.model_dump_json(indent=2), encoding="utf-8"
    )


def load_job_status(book_id: str) -> JobStatusResponse | None:
    path = _job_file(book_id)
    if not path.exists():
        return None
    return JobStatusResponse.model_validate_json(path.read_text(encoding="utf-8"))


def upsert_chapter_in_book(book_id: str, chapter: ChapterSchema) -> None:
    record = load_book_record(book_id)
    if not record:
        return
    chapters: list[dict[str, Any]] = record.get("chapters", [])
    chap_dict = chapter.model_dump()
    replaced = False
    for idx, existing in enumerate(chapters):
        if existing.get("number") == chapter.number:
            chapters[idx] = chap_dict
            replaced = True
            break
    if not replaced:
        chapters.append(chap_dict)
    chapters.sort(key=lambda c: c.get("number", 0))
    record["chapters"] = chapters
    save_book_record(record)

    client = get_supabase_client()
    if client is not None:
        try:
            client.table("textbook_chapters").upsert(
                {
                    "id": f"{book_id}-ch{chapter.number}",
                    "book_id": book_id,
                    "chapter_number": chapter.number,
                    "title": chapter.title,
                    "subtitle": chapter.subtitle,
                    "chapter_json": chap_dict,
                },
                on_conflict="id",
            ).execute()
        except Exception:
            pass


def delete_book_artifacts(book_id: str) -> bool:
    deleted = False
    for path in (
        _book_file(book_id),
        _job_file(book_id),
        settings.UPLOADS_DIR / f"{book_id}.pdf",
    ):
        if path.exists():
            path.unlink()
            deleted = True
    delete_vectors(book_id)
    client = get_supabase_client()
    if client is not None:
        try:
            client.table("textbooks").delete().eq("id", book_id).execute()
        except Exception:
            pass
    return deleted
