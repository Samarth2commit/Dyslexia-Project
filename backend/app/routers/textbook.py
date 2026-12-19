from __future__ import annotations

import gc
import re
import uuid
from pathlib import Path
from typing import Any

from fastapi import APIRouter, BackgroundTasks, File, Form, HTTPException, Request, UploadFile

from app.config import settings
from app.rate_limit import limiter
from app.schemas import (
    AskRequest,
    AskResponse,
    BookSummaryItem,
    CitationChunk,
    JobStatusResponse,
    ProcessRequest,
    UploadResponse,
)
from app.services.chunker import chunk_pages
from app.services.llm_engine import answer_rag_question
from app.services.pdf_parser import detect_chapters, extract_pdf_pages
from app.services.pipeline import request_pause, run_processing_pipeline
from app.services.pyq_and_videos import get_pyqs_for_book, get_videos_for_chapter
from app.services.seed_books import seed_all_core_books
from app.services.storage import (
    delete_book_artifacts,
    list_book_records,
    load_book_record,
    load_job_status,
    save_book_record,
    save_job_status,
)
from app.services.vector_store import index_chunks, query_similar_chunks

router = APIRouter(prefix="/api/textbook", tags=["textbook"])


MAX_PDF_BYTES = 5 * 1024 * 1024  # 5 MB safety limit for Render 512 MB RAM tier
MAX_PDF_PAGES = 60
MAX_INDEXED_BOOKS = 15


def _slugify(value: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    return slug[:36] or "book"


def _sanitize_filename(filename: str) -> str:
    base = Path(filename).name
    cleaned = re.sub(r"[^a-zA-Z0-9._-]+", "_", base).strip("._")
    return cleaned[:80] or "upload.pdf"


def _infer_document_context(pages: list[Any], provided_grade: str, provided_board: str) -> tuple[str, str]:
    """Infer grade/level and board/domain from PDF text when left blank or Auto."""
    sample = " ".join((p.text or "")[:800] for p in pages[:3]).lower()
    inferred_grade = provided_grade.strip()
    inferred_board = provided_board.strip()

    if not inferred_grade or inferred_grade.lower() == "auto":
        if "10th" in sample or "class 10" in sample or "ssc" in sample or "std. x" in sample:
            inferred_grade = "10th Grade / SSC"
        elif "university" in sample or "bachelor" in sample or "semester" in sample or "ieee" in sample:
            inferred_grade = "University / Higher Ed"
        else:
            inferred_grade = "General / Self-Paced"

    if not inferred_board or inferred_board.lower() == "auto":
        if "balbharati" in sample or "maharashtra" in sample:
            inferred_board = "Maharashtra State Board"
        elif "ncert" in sample or "cbse" in sample:
            inferred_board = "NCERT / CBSE"
        else:
            inferred_board = "Document Context"

    return inferred_grade, inferred_board


@router.post("/upload", response_model=UploadResponse)
@limiter.limit("5/minute")
async def upload_textbook(
    request: Request,
    file: UploadFile = File(...),
    subject_name: str = Form(...),
    grade: str = Form("Auto"),
    board: str = Form("Auto"),
    doc_type: str = Form("textbook"),
) -> UploadResponse:
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
    safe_filename = _sanitize_filename(file.filename)

    existing_books = list_book_records()
    if len(existing_books) >= MAX_INDEXED_BOOKS:
        raise HTTPException(
            status_code=400,
            detail=f"Maximum indexed PDF limit ({MAX_INDEXED_BOOKS}) reached. Please delete an unused textbook first.",
        )

    buffer = bytearray()
    total_bytes = 0
    first_chunk = True
    while True:
        chunk = await file.read(65536)
        if not chunk:
            break
        if first_chunk:
            first_chunk = False
            if not chunk.startswith(b"%PDF-"):
                raise HTTPException(
                    status_code=400,
                    detail="Invalid PDF header. File does not appear to be a valid PDF document.",
                )
        total_bytes += len(chunk)
        if total_bytes > MAX_PDF_BYTES:
            del buffer
            gc.collect()
            raise HTTPException(
                status_code=413,
                detail="PDF exceeds the 5 MB limit for free-tier processing. Please upload a smaller or split PDF.",
            )
        buffer.extend(chunk)

    if total_bytes == 0:
        raise HTTPException(status_code=400, detail="Uploaded PDF file is empty.")

    book_id = f"{_slugify(subject_name)}-{uuid.uuid4().hex[:6]}"
    dest_path: Path = settings.UPLOADS_DIR / f"{book_id}.pdf"
    dest_path.write_bytes(bytes(buffer))
    del buffer
    gc.collect()

    try:
        pages = extract_pdf_pages(dest_path)
    except Exception as exc:
        dest_path.unlink(missing_ok=True)
        raise HTTPException(
            status_code=400,
            detail="Corrupted or unreadable PDF file.",
        ) from exc
    if len(pages) > MAX_PDF_PAGES:
        dest_path.unlink(missing_ok=True)
        raise HTTPException(
            status_code=400,
            detail=f"PDF exceeds the {MAX_PDF_PAGES}-page limit ({len(pages)} pages detected). Please upload a smaller chapter/section.",
        )
    total_chars = sum(len((p.text or "").strip()) for p in pages)
    if not pages or total_chars < 80:
        dest_path.unlink(missing_ok=True)
        raise HTTPException(
            status_code=400,
            detail="Could not extract enough readable text from this PDF (it may be a scanned image PDF).",
        )

    inferred_grade, inferred_board = _infer_document_context(pages, grade, board)
    detected_chapters = detect_chapters(dest_path, pages)
    chunks = chunk_pages(book_id, pages, detected_chapters)

    record: dict[str, Any] = {
        "book_id": book_id,
        "subject_name": subject_name.strip(),
        "source_filename": safe_filename,
        "grade": inferred_grade,
        "board": inferred_board,
        "doc_type": doc_type.strip(),
        "total_pages": len(pages),
        "status": "uploaded",
        "detected_chapters": [c.model_dump() for c in detected_chapters],
        "chapters": [],
    }
    save_book_record(record)
    index_chunks(book_id, chunks)
    save_job_status(
        JobStatusResponse(
            book_id=book_id,
            status="uploaded",
            total_pages=len(pages),
            percent_complete=0.0,
        )
    )

    return UploadResponse(
        book_id=book_id,
        subject_name=record["subject_name"],
        grade=record["grade"],
        board=record["board"],
        doc_type=record["doc_type"],
        total_pages=len(pages),
        detected_chapters=detected_chapters,
        status="uploaded",
    )


@router.post("/{book_id}/process", response_model=JobStatusResponse)
@limiter.limit("5/minute")
def process_textbook(
    request: Request,
    book_id: str,
    req: ProcessRequest,
    background_tasks: BackgroundTasks,
) -> JobStatusResponse:
    record = load_book_record(book_id)
    if not record:
        raise HTTPException(status_code=404, detail="Textbook not found.")

    initial_status = JobStatusResponse(
        book_id=book_id,
        status="processing",
        total_pages=record.get("total_pages", 0),
        processed_chapters=(load_job_status(book_id).processed_chapters if load_job_status(book_id) and req.resume else []),
    )
    save_job_status(initial_status)
    background_tasks.add_task(run_processing_pipeline, book_id, req)
    return initial_status


@router.post("/{book_id}/pause", response_model=JobStatusResponse)
def pause_textbook_job(book_id: str) -> JobStatusResponse:
    request_pause(book_id)
    job = load_job_status(book_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found.")
    job.status = "paused"
    save_job_status(job)
    return job


@router.get("/{book_id}/status", response_model=JobStatusResponse)
def get_textbook_status(book_id: str) -> JobStatusResponse:
    job = load_job_status(book_id)
    if not job:
        raise HTTPException(status_code=404, detail="Textbook status not found.")
    return job


@router.get("/{book_id}/structure")
def get_textbook_structure(book_id: str) -> dict[str, Any]:
    record = load_book_record(book_id)
    if not record:
        raise HTTPException(status_code=404, detail="Textbook not found.")
    return record


@router.get("/list", response_model=list[BookSummaryItem])
def list_textbooks() -> list[BookSummaryItem]:
    return list_book_records()


@router.post("/{book_id}/ask", response_model=AskResponse)
def ask_textbook_tutor(book_id: str, req: AskRequest) -> AskResponse:
    record = load_book_record(book_id)
    if not record:
        raise HTTPException(status_code=404, detail="Textbook not found.")

    chap_num: int | None = None
    if req.chapter_id and req.chapter_id.startswith("ch-"):
        try:
            chap_num = int(req.chapter_id.split("-")[1])
        except ValueError:
            chap_num = None

    hits = query_similar_chunks(
        book_id=book_id,
        query=req.question,
        top_k=5,
        chapter_number=chap_num,
    )
    answer, grounded = answer_rag_question(
        question=req.question,
        retrieved_chunks=hits,
        dyslexia_friendly=req.dyslexia_friendly,
    )
    citations = [
        CitationChunk(
            page_number=h["page_number"],
            chapter_number=h["chapter_number"],
            topic_title=h["topic_title"],
            excerpt=h["content"][:240].strip(),
            similarity=float(h.get("similarity", 0.0)),
        )
        for h in hits
    ]
    return AskResponse(answer=answer, citations=citations, grounded=grounded)


@router.delete("/{book_id}")
def delete_textbook(book_id: str) -> dict[str, str]:
    removed = delete_book_artifacts(book_id)
    if not removed:
        raise HTTPException(status_code=404, detail="Textbook not found.")
    return {"status": "deleted", "book_id": book_id}


@router.post("/seed-ssc")
def seed_ssc_books(force: bool = False) -> dict[str, Any]:
    """Seed and index all 6 core Maharashtra SSC PDFs from backend/data/books/."""
    return seed_all_core_books(force=force)


@router.get("/books/{book_id}/pyqs")
def get_book_pyqs(
    book_id: str,
    chapter_number: int | None = None,
    year: str | None = None,
) -> dict[str, Any]:
    """Return year-wise Board PYQs for a subject, plus available exam years."""
    all_pyqs = get_pyqs_for_book(book_id)
    filtered = get_pyqs_for_book(book_id, chapter_number=chapter_number, year=year)
    years = sorted(
        {q.get("exam_year", "") for q in all_pyqs if q.get("exam_year")},
        reverse=True,
    )
    return {
        "book_id": book_id,
        "years": years,
        "total": len(filtered),
        "pyqs": filtered,
    }


@router.get("/books/{book_id}/videos")
def get_book_videos(
    book_id: str,
    chapter_number: int | None = None,
) -> dict[str, Any]:
    """Return curated One-Shot YouTube video suggestions for a book or chapter."""
    record = load_book_record(book_id)
    if chapter_number is not None:
        chap_title = ""
        if record:
            for c in record.get("chapters", []):
                if c.get("number") == chapter_number:
                    chap_title = c.get("title", "")
                    break
        return {
            "book_id": book_id,
            "chapter_number": chapter_number,
            "videos": get_videos_for_chapter(book_id, chapter_number, chap_title),
        }

    chapters = record.get("chapters", []) if record else []
    by_chapter = {
        str(c.get("number")): get_videos_for_chapter(
            book_id, int(c.get("number", 1)), c.get("title", "")
        )
        for c in chapters
    }
    return {"book_id": book_id, "videos_by_chapter": by_chapter}
