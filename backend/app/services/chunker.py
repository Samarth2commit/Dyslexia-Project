from __future__ import annotations

import hashlib
from dataclasses import dataclass

from app.schemas import DetectedChapter
from app.services.pdf_parser import ExtractedPage


@dataclass
class TextChunk:
    id: str
    book_id: str
    chapter_number: int
    topic_title: str
    page_number: int
    content_hash: str
    content: str


def sha256_text(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def _find_chapter_for_page(
    page_number: int, chapters: list[DetectedChapter]
) -> DetectedChapter | None:
    for chap in chapters:
        if chap.start_page <= page_number <= chap.end_page:
            return chap
    return chapters[0] if chapters else None


def chunk_pages(
    book_id: str,
    pages: list[ExtractedPage],
    chapters: list[DetectedChapter],
    target_words: int = 450,
    overlap_words: int = 80,
) -> list[TextChunk]:
    """Semantic sliding-window chunker preserving page numbers and SHA-256 hashes."""
    chunks: list[TextChunk] = []

    for page in pages:
        text = page.text.strip()
        if not text:
            continue

        chap = _find_chapter_for_page(page.page_number, chapters)
        chap_num = chap.chapter_number if chap else 1
        topic_title = chap.title if chap else f"Page {page.page_number}"

        words = text.split()
        if len(words) <= target_words:
            c_hash = sha256_text(f"{book_id}:{page.page_number}:{text}")
            chunks.append(
                TextChunk(
                    id=f"{book_id}_p{page.page_number}_0",
                    book_id=book_id,
                    chapter_number=chap_num,
                    topic_title=topic_title,
                    page_number=page.page_number,
                    content_hash=c_hash,
                    content=text,
                )
            )
            continue

        step = max(1, target_words - overlap_words)
        idx = 0
        for start in range(0, len(words), step):
            slice_words = words[start : start + target_words]
            if not slice_words:
                break
            chunk_str = " ".join(slice_words)
            c_hash = sha256_text(f"{book_id}:{page.page_number}:{idx}:{chunk_str}")
            chunks.append(
                TextChunk(
                    id=f"{book_id}_p{page.page_number}_{idx}",
                    book_id=book_id,
                    chapter_number=chap_num,
                    topic_title=topic_title,
                    page_number=page.page_number,
                    content_hash=c_hash,
                    content=chunk_str,
                )
            )
            idx += 1
            if start + target_words >= len(words):
                break

    return chunks
