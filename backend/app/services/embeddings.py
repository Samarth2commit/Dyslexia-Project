from __future__ import annotations

import hashlib
import math
import re
from typing import Sequence

import numpy as np

from app.config import settings

EMBEDDING_DIM = 768
WORD_RE = re.compile(r"[a-z0-9]{2,}")


def local_hash_embedding(text: str, dim: int = EMBEDDING_DIM) -> list[float]:
    """
    Zero-quota deterministic 768-dim feature-hashed embedding.
    Combines unigrams and character trigrams with L2 normalization so RAG works
    without consuming free-tier Gemini embedding quota.
    """
    vec = np.zeros(dim, dtype=np.float32)
    lowered = text.lower()
    tokens = WORD_RE.findall(lowered)

    for tok in tokens:
        digest = hashlib.blake2b(tok.encode("utf-8"), digest_size=8).digest()
        idx = int.from_bytes(digest[:4], "little") % dim
        sign = 1.0 if (digest[4] & 1) == 0 else -1.0
        vec[idx] += sign

        # Add character trigrams for robust science-term matching
        if len(tok) >= 4:
            for i in range(len(tok) - 2):
                tri = tok[i : i + 3]
                t_digest = hashlib.blake2b(tri.encode("utf-8"), digest_size=8).digest()
                t_idx = int.from_bytes(t_digest[:4], "little") % dim
                vec[t_idx] += 0.35

    norm = float(np.linalg.norm(vec))
    if norm > 0.0:
        vec /= norm
    return vec.tolist()


def embed_texts(texts: Sequence[str], prefer_gemini: bool = False) -> list[list[float]]:
    """
    Embed a batch of texts. Defaults to zero-quota local embeddings so free-tier
    Gemini RPM/TPM is reserved for full-depth chapter synthesis.
    """
    if not texts:
        return []

    if prefer_gemini and settings.GEMINI_API_KEY:
        try:
            from google import genai

            client = genai.Client(api_key=settings.GEMINI_API_KEY)
            vectors: list[list[float]] = []
            for text in texts:
                resp = client.models.embed_content(
                    model=settings.GEMINI_EMBEDDING_MODEL,
                    contents=text[:6000],
                )
                emb = getattr(resp, "embeddings", None)
                if emb and len(emb) > 0 and getattr(emb[0], "values", None):
                    vectors.append(list(emb[0].values))
                else:
                    vectors.append(local_hash_embedding(text))
            return vectors
        except Exception:
            pass

    return [local_hash_embedding(t) for t in texts]


def cosine_similarity(a: Sequence[float], b: Sequence[float]) -> float:
    va = np.asarray(a, dtype=np.float32)
    vb = np.asarray(b, dtype=np.float32)
    denom = float(np.linalg.norm(va) * np.linalg.norm(vb))
    if denom == 0.0 or math.isnan(denom):
        return 0.0
    return float(np.dot(va, vb) / denom)
