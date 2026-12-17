from datetime import datetime, timezone
import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.db import db
from app.models import HealthResponse
from app.routes.concepts import router as concepts_router
from app.routes.exam_bridge import router as exam_bridge_router
from app.routes.platform import router as platform_router
from app.routes.signals import router as signals_router

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)

app = FastAPI(
    title=settings.app_name,
    version="0.2.0",
    description="Adaptive learning backend for slow and dyslexic learners.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(concepts_router)
app.include_router(signals_router)
app.include_router(exam_bridge_router)
app.include_router(platform_router)


@app.get("/health", response_model=HealthResponse, tags=["health"])
def health_check():
    return {
        "status": "ok",
        "db_mode": db.db_mode,
        "llm_mode": "configured" if settings.has_llm_config else "deterministic_fallback",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
