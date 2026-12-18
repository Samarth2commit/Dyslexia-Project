from __future__ import annotations

import threading
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routers import (
    companion,
    dashboard,
    focus,
    mock_exam,
    planner,
    progress,
    rescue,
    settings_router,
    study,
    subjects,
    textbook,
    tts,
    wellbeing,
)
from app.services.seed_books import seed_all_core_books


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Seed any unindexed core SSC PDFs in a background thread so startup is instant
    threading.Thread(target=seed_all_core_books, daemon=True).start()
    yield


app = FastAPI(
    title="Book Studio — Interactive Textbook Ingestion & SSC Learning Engine",
    version="2.0.0",
    description="Rate-limit-safe RAG + Gemini + Supabase pgvector backend for Maharashtra SSC platform.",
    lifespan=lifespan,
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
app.include_router(progress.router)
app.include_router(planner.router)
app.include_router(focus.router)
app.include_router(wellbeing.router)
app.include_router(mock_exam.router)
app.include_router(rescue.router)
app.include_router(dashboard.router)
app.include_router(subjects.router)
app.include_router(tts.router)
app.include_router(study.router)
app.include_router(settings_router.router)


@app.get("/health")
@app.get("/api/health")
def health_check() -> dict[str, str]:
    return {
        "status": "ok",
        "model": settings.GEMINI_MODEL,
        "storage": "local" if settings.USE_LOCAL_STORAGE else "supabase",
    }
