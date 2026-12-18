from __future__ import annotations

import re
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

import pdfplumber
from pypdf import PdfReader

from app.schemas import DetectedChapter

CALLOUT_PATTERNS = [
    ("Try this", re.compile(r"\bTry\s+this\b", re.IGNORECASE)),
    ("Use your brain power!", re.compile(r"\bUse\s+your\s+brain\s+power!?", re.IGNORECASE)),
    ("Do you know?", re.compile(r"\bDo\s+you\s+know\??", re.IGNORECASE)),
    ("Always remember", re.compile(r"\bAlways\s+remember\b", re.IGNORECASE)),
    ("Can you recall?", re.compile(r"\bCan\s+you\s+recall\??", re.IGNORECASE)),
]

FIGURE_PATTERN = re.compile(r"(Fig\.?\s*\d+\.\d+[^\n]*)", re.IGNORECASE)
CHAPTER_HEADER_PATTERN = re.compile(
    r"^\s*(?:Chapter|Unit|Lesson)?\s*(\d{1,2})\s*[.:|\-]\s*([A-Z][A-Za-z0-9 ,\-&:()]{3,70})\s*$",
    re.MULTILINE,
)


@dataclass
class ExtractedPage:
    page_number: int
    text: str
    tables: list[list[list[str]]] = field(default_factory=list)
    callouts: list[str] = field(default_factory=list)
    figure_captions: list[str] = field(default_factory=list)


def extract_pdf_pages(pdf_path: Path) -> list[ExtractedPage]:
    """Extract page-by-page text, tables, callouts, and figure captions."""
    pages: list[ExtractedPage] = []

    with pdfplumber.open(str(pdf_path)) as pdf:
        for idx, page in enumerate(pdf.pages, start=1):
            raw_text = page.extract_text() or ""
            cleaned_text = re.sub(r"\n{3,}", "\n\n", raw_text).strip()

            extracted_tables: list[list[list[str]]] = []
            try:
                raw_tables = page.extract_tables() or []
                for tbl in raw_tables:
                    cleaned_rows = [
                        [(cell or "").strip() for cell in row]
                        for row in tbl
                        if any((cell or "").strip() for cell in row)
                    ]
                    if len(cleaned_rows) >= 2:
                        extracted_tables.append(cleaned_rows)
            except Exception:
                extracted_tables = []

            callouts = [
                label
                for label, pattern in CALLOUT_PATTERNS
                if pattern.search(cleaned_text)
            ]
            captions = [
                m.group(1).strip() for m in FIGURE_PATTERN.finditer(cleaned_text)
            ]

            pages.append(
                ExtractedPage(
                    page_number=idx,
                    text=cleaned_text,
                    tables=extracted_tables,
                    callouts=callouts,
                    figure_captions=captions,
                )
            )

    return pages


def detect_chapters(
    pdf_path: Path, pages: list[ExtractedPage]
) -> list[DetectedChapter]:
    """Detect chapter boundaries from PDF bookmarks or page headings."""
    total_pages = len(pages)
    if total_pages == 0:
        return []

    # 1. Try PDF outlines / bookmarks first
    try:
        reader = PdfReader(str(pdf_path))
        outlines = reader.outline or []
        outline_chapters: list[tuple[int, str, int]] = []
        for idx, item in enumerate(outlines, start=1):
            if isinstance(item, list):
                continue
            title = getattr(item, "title", None) or (
                item.get("/Title") if isinstance(item, dict) else None
            )
            if not title:
                continue
            try:
                page_idx = reader.get_destination_page_number(item) + 1
            except Exception:
                continue
            clean_title = re.sub(r"^\d+[\.\s\-:]+", "", str(title)).strip()
            if clean_title and 1 <= page_idx <= total_pages:
                outline_chapters.append((idx, clean_title, page_idx))

        if len(outline_chapters) >= 2:
            outline_chapters.sort(key=lambda x: x[2])
            detected: list[DetectedChapter] = []
            for i, (num, title, start_p) in enumerate(outline_chapters):
                end_p = (
                    outline_chapters[i + 1][2] - 1
                    if i + 1 < len(outline_chapters)
                    else total_pages
                )
                detected.append(
                    DetectedChapter(
                        chapter_number=i + 1,
                        title=title,
                        start_page=start_p,
                        end_page=max(start_p, end_p),
                    )
                )
            return detected
    except Exception:
        pass

    # 2. Scan page headers for Balbharati-style numbered chapters
    candidates: dict[int, tuple[str, int]] = {}
    for page in pages:
        top_slice = "\n".join(page.text.splitlines()[:12])
        for match in CHAPTER_HEADER_PATTERN.finditer(top_slice):
            num = int(match.group(1))
            title = match.group(2).strip()
            if 1 <= num <= 25 and num not in candidates and page.page_number > 1:
                candidates[num] = (title, page.page_number)

    if len(candidates) >= 2:
        sorted_nums = sorted(candidates.keys())
        detected = []
        for idx, num in enumerate(sorted_nums):
            title, start_p = candidates[num]
            end_p = (
                candidates[sorted_nums[idx + 1]][1] - 1
                if idx + 1 < len(sorted_nums)
                else total_pages
            )
            detected.append(
                DetectedChapter(
                    chapter_number=num,
                    title=title,
                    start_page=start_p,
                    end_page=max(start_p, end_p),
                )
            )
        return detected

    # 3. Clean fallback: split into ~12-page chapters
    chunk_size = 12 if total_pages > 15 else total_pages
    fallback: list[DetectedChapter] = []
    chap_num = 1
    for start_p in range(1, total_pages + 1, chunk_size):
        end_p = min(start_p + chunk_size - 1, total_pages)
        fallback.append(
            DetectedChapter(
                chapter_number=chap_num,
                title=f"Section {chap_num} (Pages {start_p}-{end_p})",
                start_page=start_p,
                end_page=end_p,
            )
        )
        chap_num += 1
    return fallback


def format_page_for_llm(page: ExtractedPage) -> str:
    """Render a page's text, tables, and figure captions for LLM ingestion."""
    parts = [f"=== PAGE {page.page_number} ===", page.text]
    if page.tables:
        for t_idx, tbl in enumerate(page.tables, start=1):
            parts.append(f"[TABLE {t_idx} ON PAGE {page.page_number}]")
            for row in tbl:
                parts.append(" | ".join(row))
    if page.figure_captions:
        parts.append(
            "Figures on page: " + "; ".join(page.figure_captions)
        )
    return "\n".join(parts)
