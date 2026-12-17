from fastapi import APIRouter, HTTPException

from app.db import db
from app.models import SignalCreate, SignalResponse, UnderstandingGraphResponse

router = APIRouter(prefix="/api", tags=["signals & understanding graph"])


@router.post("/signals", response_model=SignalResponse)
def record_signal(payload: SignalCreate):
    concept = db.get_concept(payload.concept_id, payload.student_id)
    if not concept:
        raise HTTPException(
            status_code=404, detail=f"Concept '{payload.concept_id}' not found"
        )

    result = db.record_signal(
        student_id=payload.student_id,
        concept_id=payload.concept_id,
        signal_type=payload.signal_type,
        word=payload.word,
        dwell_ms=payload.dwell_ms,
    )
    return result


@router.get(
    "/understanding-graph/{student_id}",
    response_model=UnderstandingGraphResponse,
)
def get_understanding_graph(student_id: str):
    return db.get_understanding_graph(student_id)
