from __future__ import annotations

import threading
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware

from app.config import settings
from app.rate_limit import limiter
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
    docs_url="/docs" if settings.ENABLE_DOCS else None,
    redoc_url="/redoc" if settings.ENABLE_DOCS else None,
    openapi_url="/openapi.json" if settings.ENABLE_DOCS else None,
)

app.state.limiter = limiter


@app.exception_handler(RateLimitExceeded)
async def rate_limit_handler(_request: Request, exc: RateLimitExceeded) -> JSONResponse:
    return JSONResponse(
        status_code=429,
        content={
            "detail": "Too many requests. Please slow down and try again shortly.",
            "retry_after": str(exc.detail),
        },
    )


app.add_middleware(SlowAPIMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response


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
