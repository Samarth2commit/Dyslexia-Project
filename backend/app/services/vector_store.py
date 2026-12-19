from __future__ import annotations

import gc
import json
import logging
import time
from pathlib import Path
from typing import Any, Optional

logger = logging.getLogger(__name__)

from app.config import settings
from app.services.chunker import TextChunk
from app.services.embeddings import cosine_similarity, embed_texts


def _get_supabase_client() -> Any | None:
    if settings.USE_LOCAL_STORAGE or not settings.SUPABASE_URL or not settings.SUPABASE_KEY:
        return None
    try:
        from supabase import create_client

        return create_client(settings.SUPABASE_URL, settings.SUPABASE_KEY)
    except Exception:
        return None


def _vector_file(book_id: str) -> Path:
    return settings.VECTORS_DIR / f"{book_id}.json"


def index_chunks(book_id: str, chunks: list[TextChunk]) -> int:
    """Embed and store chunks in Supabase pgvector or local JSON fallback."""
    if not chunks:
        return 0

    embeddings = embed_texts([c.content for c in chunks], prefer_gemini=False)
    records = []
    for chunk, emb in zip(chunks, embeddings):
        records.append(
            {
                "id": chunk.id,
                "book_id": chunk.book_id,
                "chapter_number": chunk.chapter_number,
                "topic_title": chunk.topic_title,
                "page_number": chunk.page_number,
                "content_hash": chunk.content_hash,
                "content": chunk.content,
                "embedding": emb,
            }
        )

    client = _get_supabase_client()
    supabase_ok = False
    if client is not None:
        batch_size = 25
        all_batches_ok = True
        for i in range(0, len(records), batch_size):
            batch = records[i : i + batch_size]
            batch_ok = False
            for attempt in range(3):
                try:
                    client.table("textbook_chunks").upsert(batch, on_conflict="id").execute()
                    batch_ok = True
                    break
                except Exception as exc:
                    if attempt == 2:
                        logger.warning(
                            "Failed to upsert textbook_chunks batch %d-%d for %s: %s",
                            i,
                            i + len(batch),
                            book_id,
                            exc,
                        )
                    else:
                        time.sleep(0.5 * (attempt + 1))
            if not batch_ok:
                all_batches_ok = False
        supabase_ok = all_batches_ok

    # Only write local JSON vector cache when Supabase is unavailable or upsert failed
    if not supabase_ok:
        _vector_file(book_id).write_text(
            json.dumps(records, ensure_ascii=False), encoding="utf-8"
        )
    count = len(records)
    del records, embeddings
    gc.collect()
    return count


def query_similar_chunks(
    book_id: str,
    query: str,
    top_k: int = 5,
    chapter_number: Optional[int] = None,
) -> list[dict[str, Any]]:
    """Retrieve top-k textbook chunks with page citations."""
    query_vec = embed_texts([query], prefer_gemini=False)[0]

    client = _get_supabase_client()
    if client is not None:
        try:
            res = client.rpc(
                "match_textbook_chunks",
                {
                    "query_book_id": book_id,
                    "query_embedding": query_vec,
                    "match_count": top_k,
                    "filter_chapter": chapter_number,
                },
            ).execute()
            if res.data:
                return [
                    r for r in res.data
                    if not r.get("book_id") or r.get("book_id") == book_id
                ]
        except Exception:
            pass

    vfile = _vector_file(book_id)
    if not vfile.exists():
        return []

    records = json.loads(vfile.read_text(encoding="utf-8"))
    scored: list[dict[str, Any]] = []
    for rec in records:
        if rec.get("book_id") and rec.get("book_id") != book_id:
            continue
        if chapter_number is not None and rec.get("chapter_number") != chapter_number:
            continue
        emb = rec.get("embedding")
        if not emb:
            continue
        sim = cosine_similarity(query_vec, emb)
        scored.append(
            {
                "id": rec["id"],
                "book_id": rec["book_id"],
                "chapter_number": rec["chapter_number"],
                "topic_title": rec["topic_title"],
                "page_number": rec["page_number"],
                "content": rec["content"],
                "similarity": round(sim, 4),
            }
        )

    scored.sort(key=lambda x: x["similarity"], reverse=True)
    return scored[:top_k]


def delete_vectors(book_id: str) -> None:
    vfile = _vector_file(book_id)
    if vfile.exists():
        vfile.unlink()
    client = _get_supabase_client()
    if client is not None:
        try:
            client.table("textbook_chunks").delete().eq("book_id", book_id).execute()
        except Exception:
            pass
