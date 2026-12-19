from __future__ import annotations

import logging
import threading
import time
import uuid
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware

from app.config import settings, validate_startup_env
from app.rate_limit import limiter
from app.routers import (
    companion,
    dashboard,
    focus,
    glossary,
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

logger = logging.getLogger(__name__)
START_TIME = time.monotonic()


def _seed_if_needed() -> None:
    try:
        from app.services.supabase_client import get_supabase_client

        client = get_supabase_client()
        if client is not None:
            res = client.table("textbooks").select("book_id", count="exact").execute()
            if (res.count or len(res.data or [])) >= 6:
                logger.info("Skipping startup seeding: %s books already in Supabase.", res.count)
                return
    except Exception as exc:
        logger.warning("Startup book count check failed (%s); falling back to seed_all_core_books.", exc)
    seed_all_core_books()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    validate_startup_env()
    # Seed any unindexed core SSC PDFs in a background thread so startup is instant
    threading.Thread(target=_seed_if_needed, daemon=True).start()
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


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    req_id = getattr(request.state, "request_id", uuid.uuid4().hex[:12])
    logger.exception("Unhandled error [%s] on %s %s: %s", req_id, request.method, request.url.path, exc)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error", "request_id": req_id},
        headers={"X-Request-ID": req_id},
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
async def request_context_and_security_headers(request: Request, call_next):
    req_id = request.headers.get("X-Request-ID") or uuid.uuid4().hex[:12]
    request.state.request_id = req_id
    t0 = time.perf_counter()
    response = await call_next(request)
    duration_ms = round((time.perf_counter() - t0) * 1000, 1)

    response.headers["X-Request-ID"] = req_id
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    logger.info("%s %s %s %.1fms %s", request.method, request.url.path, response.status_code, duration_ms, req_id)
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
app.include_router(glossary.router)


@app.get("/health")
@app.get("/api/health")
def health_check() -> dict[str, object]:
    return {
        "status": "ok",
        "model": settings.GEMINI_MODEL,
        "storage": "local" if settings.USE_LOCAL_STORAGE else "supabase",
        "uptime_seconds": round(time.monotonic() - START_TIME, 1),
        "environment": "production" if not settings.ENABLE_DOCS else "development",
    }
