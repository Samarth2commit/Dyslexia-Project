from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routers import companion, textbook

app = FastAPI(
    title="Book Studio — Interactive Textbook Ingestion Engine",
    version="1.0.0",
    description="Rate-limit-safe RAG + Gemini API backend for dyslexia-friendly Maharashtra SSC textbooks.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(textbook.router)
app.include_router(companion.router)


@app.get("/health")
def health_check() -> dict[str, str]:
    return {
        "status": "ok",
        "model": settings.GEMINI_MODEL,
        "storage": "local" if settings.USE_LOCAL_STORAGE else "supabase",
    }
