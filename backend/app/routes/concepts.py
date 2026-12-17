import io
import re
from urllib.parse import quote_plus

from fastapi import APIRouter, File, Form, HTTPException, Query, Request, UploadFile
from fastapi.responses import FileResponse

from app.config import settings
from app.db import db
from app.models import (
    ConceptResponse,
    GlossaryTermResponse,
    TTSRequest,
    TTSResponse,
)
from app.topic_generator import (
    build_concept_from_notes,
    build_dynamic_topic_concept,
    call_llm_json,
    find_online_diagram,
)
from app.tts import clean_tts_text, generate_tts_audio, resolve_audio_path

router = APIRouter(prefix="/api", tags=["concepts & glossary"])


def _build_audio_url(request: Request, relative_url: str) -> str:
    if not relative_url:
        return ""
    base = str(request.base_url).rstrip("/")
    return f"{base}{relative_url}"


async def _enrich_concept(concept: dict, student: dict, request: Request) -> dict:
    if not concept.get("audio_summary_url"):
        chunk_texts = [c.get("text", "") for c in concept.get("chunks", [])]
        summary_script = f"{concept['title']}. {concept.get('summary', '')} " + " ".join(
            chunk_texts
        )
        _, rel_url = await generate_tts_audio(summary_script, rate=0.9)
        if rel_url:
            concept["audio_summary_url"] = _build_audio_url(request, rel_url)

    # Apply online-image-first, Mermaid-only-as-fallback rule if not already resolved
    if "visual_source" not in concept:
        online_img = await find_online_diagram(concept.get("title", ""))
        if online_img:
            concept["visual_diagram_url"] = online_img
            concept["visual_source"] = "online_image"
            concept["mermaid_code"] = ""
        else:
            concept["visual_source"] = "mermaid_fallback"

    concept["auto_animate_diagram"] = (
        concept.get("recommended_format") == "visual_first"
        or student.get("preferred_mode") == "visual_first"
    )
    return concept


def _matches_topic(concept: dict, query: str) -> bool:
    q = query.strip().lower()
    if not q:
        return True
    tokens = [t for t in re.split(r"\s+", q) if len(t) >= 2] or [q]
    haystack_parts = [
        concept.get("title", ""),
        concept.get("summary", ""),
        " ".join(c.get("text", "") for c in concept.get("chunks", [])),
        " ".join(v.get("title", "") for v in concept.get("related_videos", [])),
    ]
    haystack = " ".join(haystack_parts).lower()
    return any(tok in haystack for tok in tokens)


async def _persist_dynamic_concept_and_glossary(concept: dict) -> None:
    db.save_concept(concept)
    for g in concept.get("glossary_terms", []) or []:
        word = str(g.get("word", "")).strip()
        if not word:
            continue
        label = str(g.get("display_label", word.replace("_", " ").title()))
        diag = await find_online_diagram(label)
        db.upsert_glossary_term(
            {
                "word": word,
                "display_label": label,
                "simple_meaning": str(g.get("simple_meaning", f"{label} is a key term in {concept.get('title', 'this lesson')}.")),
                "visual_url": diag or f"https://placehold.co/360x200/eef2ff/1e293b?text={quote_plus(label)}",
                "audio_url": "",
                "pronunciation_hint": str(g.get("pronunciation_hint", label.lower())),
                "learn_more_url": f"https://en.wikipedia.org/wiki/Special:Search?search={quote_plus(label)}",
                "interactive_model_id": concept["id"] if any(k in concept.get("title", "").lower() for k in ("packet", "photo", "electric", "refract", "osmosis", "dns", "tcp")) else "",
                "concept_id": concept["id"],
            }
        )


@router.get("/concepts", response_model=list[ConceptResponse])
async def list_concepts(
    request: Request,
    student_id: str = Query(default="demo-visual", description="Student profile ID"),
    topic_query: str | None = Query(
        default=None,
        description="Optional topic filter or custom topic to generate dynamically",
    ),
):
    student = db.get_or_create_student(student_id)
    concepts = db.list_concepts(student_id=student_id)

    if topic_query and topic_query.strip():
        matched = [c for c in concepts if _matches_topic(c, topic_query)]
        if matched:
            concepts = matched
        else:
            preferred = student.get("preferred_mode", "visual_first")
            if preferred not in ("visual_first", "audio_first", "balanced"):
                preferred = "visual_first"
            dynamic_concept = await build_dynamic_topic_concept(
                topic_query=topic_query,
                recommended_format=preferred,
            )
            await _persist_dynamic_concept_and_glossary(dynamic_concept)
            concepts = [dynamic_concept]

    enriched = []
    for concept in concepts:
        enriched.append(await _enrich_concept(concept, student, request))
    return enriched


@router.post("/concepts/ingest-notes", response_model=ConceptResponse)
async def ingest_notes_or_pdf(
    request: Request,
    student_id: str = Form(default="demo-visual"),
    title: str = Form(default="My Study Notes"),
    notes_text: str = Form(default=""),
    file: UploadFile | None = File(default=None),
):
    extracted_text = notes_text.strip()
    effective_title = title.strip() or "My Study Notes"

    if file is not None:
        raw_bytes = await file.read()
        filename = (file.filename or "").lower()
        if filename.endswith(".pdf"):
            try:
                from pypdf import PdfReader

                reader = PdfReader(io.BytesIO(raw_bytes))
                pages_text = [page.extract_text() or "" for page in reader.pages[:25]]
                pdf_text = "\n".join(pages_text).strip()
                if pdf_text:
                    extracted_text = f"{extracted_text}\n{pdf_text}".strip()
                if effective_title == "My Study Notes" and file.filename:
                    effective_title = file.filename.rsplit(".", 1)[0].replace("_", " ").replace("-", " ").title()
            except Exception as exc:
                raise HTTPException(status_code=400, detail=f"Could not read PDF: {exc}")
        else:
            try:
                decoded = raw_bytes.decode("utf-8", errors="ignore").strip()
                if decoded:
                    extracted_text = f"{extracted_text}\n{decoded}".strip()
            except Exception:
                pass

    if not extracted_text:
        raise HTTPException(status_code=400, detail="Please provide study notes text or upload a readable PDF.")

    student = db.get_or_create_student(student_id)
    preferred = student.get("preferred_mode", "visual_first")
    if preferred not in ("visual_first", "audio_first", "balanced"):
        preferred = "visual_first"

    concept = await build_concept_from_notes(
        title=effective_title,
        notes_text=extracted_text,
        recommended_format=preferred,
    )
    await _persist_dynamic_concept_and_glossary(concept)
    return await _enrich_concept(concept, student, request)


@router.get("/concepts/{concept_id}", response_model=ConceptResponse)
async def get_concept(
    concept_id: str,
    request: Request,
    student_id: str = Query(default="demo-visual", description="Student profile ID"),
):
    student = db.get_or_create_student(student_id)
    concept = db.get_concept(concept_id=concept_id, student_id=student_id)
    if not concept:
        raise HTTPException(status_code=404, detail=f"Concept '{concept_id}' not found")
    return await _enrich_concept(concept, student, request)


@router.get("/glossary/{word}", response_model=GlossaryTermResponse)
async def get_glossary_term(word: str, request: Request):
    term = db.get_glossary_term(word)
    if term.get("is_fallback") and settings.has_llm_config:
        label = term["display_label"]
        parsed = await call_llm_json(
            f"Explain the term '{label}' for a dyslexic student in 1-2 very simple, friendly sentences.\n"
            "Return ONLY valid JSON: {simple_meaning, pronunciation_hint (syllable breakdown like fo-to-sin-thuh-sis)}",
            temperature=0.25,
        )
        if parsed and parsed.get("simple_meaning"):
            term["simple_meaning"] = str(parsed["simple_meaning"])
            term["pronunciation_hint"] = str(parsed.get("pronunciation_hint", term["pronunciation_hint"]))
            term["is_fallback"] = False
            diag = await find_online_diagram(label)
            if diag:
                term["visual_url"] = diag
            db.upsert_glossary_term(term)

    if not term.get("audio_url"):
        speak_text = f"{term['display_label']}. {term['simple_meaning']}"
        _, rel_url = await generate_tts_audio(speak_text, rate=0.9)
        if rel_url:
            term["audio_url"] = _build_audio_url(request, rel_url)
    return term


@router.get("/tts/audio/{filename}")
def serve_tts_audio(filename: str):
    audio_path = resolve_audio_path(filename)
    if not audio_path:
        raise HTTPException(status_code=404, detail="Audio file not found")
    return FileResponse(
        path=audio_path,
        media_type="audio/mpeg",
        filename=filename,
    )


@router.post("/tts", response_model=TTSResponse)
async def prepare_tts_audio(payload: TTSRequest, request: Request):
    raw_text = payload.text.strip()
    pronunciation_hint = ""
    audio_url = ""

    if payload.word:
        term = db.get_glossary_term(payload.word)
        pronunciation_hint = term.get("pronunciation_hint", "")
        audio_url = term.get("audio_url", "")
        if not raw_text:
            raw_text = f"{term['display_label']}. {term['simple_meaning']}"
    elif payload.concept_id:
        concept = db.get_concept(payload.concept_id)
        if not concept:
            raise HTTPException(
                status_code=404, detail=f"Concept '{payload.concept_id}' not found"
            )
        audio_url = concept.get("audio_summary_url", "")
        if not raw_text:
            chunk_texts = [c.get("text", "") for c in concept.get("chunks", [])]
            raw_text = f"{concept['title']}. {concept.get('summary', '')} " + " ".join(
                chunk_texts
            )

    if not raw_text:
        raise HTTPException(
            status_code=400,
            detail="Provide 'text', 'word', or 'concept_id' for TTS playback.",
        )

    clean_text = clean_tts_text(raw_text)
    segments = [
        seg.strip()
        for seg in re.split(r"(?<=[.!?])\s+", clean_text)
        if seg.strip()
    ]

    if not audio_url:
        _, rel_url = await generate_tts_audio(clean_text, rate=payload.rate)
        if rel_url:
            audio_url = _build_audio_url(request, rel_url)

    if audio_url:
        tts_mode = "edge_tts"
    elif settings.tts_api_key.strip():
        tts_mode = "configured"
    else:
        tts_mode = "browser_speech_synthesis_fallback"

    return {
        "ok": True,
        "clean_text": clean_text,
        "segments": segments or [clean_text],
        "speech_rate": round(min(1.25, max(0.65, payload.rate)), 2),
        "pronunciation_hint": pronunciation_hint,
        "audio_url": audio_url,
        "tts_mode": tts_mode,
    }
