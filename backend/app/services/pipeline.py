from __future__ import annotations

import gc
import threading
from typing import Optional

from app.config import settings
from app.schemas import DetectedChapter, JobStatusResponse, ProcessRequest
from app.services.llm_engine import (
    RateLimitPausedError,
    extract_pyqs_from_paper_pages,
    synthesize_chapter_with_gemini,
)
from app.services.pdf_parser import extract_pdf_pages
from app.services.storage import (
    load_book_record,
    load_job_status,
    save_book_record,
    save_job_status,
    upsert_chapter_in_book,
)
from app.services.vector_store import query_similar_chunks

_PAUSE_FLAGS: dict[str, bool] = {}
_LOCK = threading.Lock()


def request_pause(book_id: str) -> None:
    with _LOCK:
        _PAUSE_FLAGS[book_id] = True


def clear_pause(book_id: str) -> None:
    with _LOCK:
        _PAUSE_FLAGS[book_id] = False


def is_pause_requested(book_id: str) -> bool:
    with _LOCK:
        return _PAUSE_FLAGS.get(book_id, False)


def run_processing_pipeline(book_id: str, req: ProcessRequest) -> None:
    """Resumable chapter-by-chapter PDF -> Interactive Textbook pipeline."""
    clear_pause(book_id)
    record = load_book_record(book_id)
    if not record:
        return

    pdf_path = settings.UPLOADS_DIR / f"{book_id}.pdf"
    if not pdf_path.exists():
        save_job_status(
            JobStatusResponse(
                book_id=book_id,
                status="failed",
                total_pages=record.get("total_pages", 0),
                last_error="Uploaded PDF file not found on disk.",
            )
        )
        return

    pages = extract_pdf_pages(pdf_path)
    total_pages = len(pages)

    # Handle official Board PYQ Paper ingestion via RAG matching
    if record.get("doc_type") == "pyq_paper":
        extracted_pyqs = extract_pyqs_from_paper_pages(book_id, pages)
        # Match against the latest processed textbook if available
        matched = []
        for item in extracted_pyqs:
            hits = query_similar_chunks(book_id, item.question, top_k=1)
            if hits:
                item.chapter_id = f"ch-{hits[0].get('chapter_number', 1)}"
            matched.append(item.model_dump())
        record["pyqs"] = matched
        record["status"] = "completed"
        save_book_record(record)
        save_job_status(
            JobStatusResponse(
                book_id=book_id,
                status="completed",
                current_page=total_pages,
                total_pages=total_pages,
                percent_complete=100.0,
            )
        )
        return

    detected = [
        DetectedChapter.model_validate(c)
        for c in record.get("detected_chapters", [])
    ]
    if not detected:
        return

    prev_job = load_job_status(book_id)
    already_done = set(prev_job.processed_chapters) if (prev_job and req.resume) else set()

    if req.chapter_numbers:
        target_chapters = [c for c in detected if c.chapter_number in req.chapter_numbers]
    elif req.mode == "single_chapter":
        remaining = [c for c in detected if c.chapter_number not in already_done]
        target_chapters = remaining[:1] if remaining else detected[:1]
    else:
        target_chapters = [c for c in detected if c.chapter_number not in already_done]

    processed_chapters = sorted(already_done)
    topics_count = prev_job.extracted_topics_count if (prev_job and req.resume) else 0
    formulas_count = prev_job.formulas_count if (prev_job and req.resume) else 0
    glossary_count = prev_job.glossary_count if (prev_job and req.resume) else 0

    for chap in target_chapters:
        if is_pause_requested(book_id):
            save_job_status(
                JobStatusResponse(
                    book_id=book_id,
                    status="paused",
                    current_chapter=chap.chapter_number,
                    current_page=chap.start_page,
                    total_pages=total_pages,
                    percent_complete=round(
                        (len(processed_chapters) / max(1, len(detected))) * 100, 1
                    ),
                    processed_chapters=processed_chapters,
                    extracted_topics_count=topics_count,
                    formulas_count=formulas_count,
                    glossary_count=glossary_count,
                )
            )
            return

        save_job_status(
            JobStatusResponse(
                book_id=book_id,
                status="processing",
                current_chapter=chap.chapter_number,
                current_page=chap.start_page,
                total_pages=total_pages,
                percent_complete=round(
                    (len(processed_chapters) / max(1, len(detected))) * 100, 1
                ),
                processed_chapters=processed_chapters,
                extracted_topics_count=topics_count,
                formulas_count=formulas_count,
                glossary_count=glossary_count,
            )
        )

        chap_pages = [
            p for p in pages if chap.start_page <= p.page_number <= chap.end_page
        ]
        try:
            chap_schema = synthesize_chapter_with_gemini(
                book_id=book_id,
                subject_name=record["subject_name"],
                grade=record["grade"],
                board=record["board"],
                chapter_meta=chap,
                pages=chap_pages,
                delay_seconds=req.delay_seconds,
            )
            upsert_chapter_in_book(book_id, chap_schema)

            if chap.chapter_number not in processed_chapters:
                processed_chapters.append(chap.chapter_number)
                processed_chapters.sort()

            # Recompute totals from saved book record
            updated_record = load_book_record(book_id) or {}
            saved_chaps = updated_record.get("chapters", [])
            topics_count = sum(len(c.get("topics", [])) for c in saved_chaps)
            formulas_count = sum(len(c.get("formulas", [])) for c in saved_chaps)
            glossary_count = sum(len(c.get("glossary", [])) for c in saved_chaps)

        except RateLimitPausedError as exc:
            save_job_status(
                JobStatusResponse(
                    book_id=book_id,
                    status="rate_limit_paused",
                    current_chapter=chap.chapter_number,
                    current_page=chap.start_page,
                    total_pages=total_pages,
                    percent_complete=round(
                        (len(processed_chapters) / max(1, len(detected))) * 100, 1
                    ),
                    processed_chapters=processed_chapters,
                    extracted_topics_count=topics_count,
                    formulas_count=formulas_count,
                    glossary_count=glossary_count,
                    rate_limit_paused=True,
                    last_error=f"Free-tier rate limit reached; checkpoint saved. {exc}",
                )
            )
            return
        except Exception as exc:
            save_job_status(
                JobStatusResponse(
                    book_id=book_id,
                    status="failed",
                    current_chapter=chap.chapter_number,
                    current_page=chap.start_page,
                    total_pages=total_pages,
                    processed_chapters=processed_chapters,
                    extracted_topics_count=topics_count,
                    formulas_count=formulas_count,
                    glossary_count=glossary_count,
                    last_error=str(exc),
                )
            )
            return

    all_done = len(processed_chapters) >= len(detected)
    final_status = "completed" if all_done else "paused"
    final_record = load_book_record(book_id)
    if final_record:
        final_record["status"] = final_status
        save_book_record(final_record)

    save_job_status(
        JobStatusResponse(
            book_id=book_id,
            status=final_status,
            current_chapter=target_chapters[-1].chapter_number if target_chapters else 0,
            current_page=target_chapters[-1].end_page if target_chapters else total_pages,
            total_pages=total_pages,
            percent_complete=round(
                (len(processed_chapters) / max(1, len(detected))) * 100, 1
            ),
            processed_chapters=processed_chapters,
            extracted_topics_count=topics_count,
            formulas_count=formulas_count,
            glossary_count=glossary_count,
        )
    )
    del pages
    gc.collect()
