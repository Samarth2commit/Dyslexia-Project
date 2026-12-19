from __future__ import annotations

import tempfile
import time
from pathlib import Path

from fastapi.testclient import TestClient
from pypdf import PdfReader, PdfWriter

from app.config import settings
from app.main import app

client = TestClient(app)


def test_fresh_pdf_e2e_pipeline() -> None:
    src_pdf = settings.BOOKS_DIR / "C10EEscience1.pdf"
    assert src_pdf.exists(), "Core C10EEscience1.pdf missing"

    reader = PdfReader(str(src_pdf))
    writer = PdfWriter()
    for i in range(10, 15):
        writer.add_page(reader.pages[i])

    tmp_pdf = Path(tempfile.gettempdir()) / "pytest_hackathon_e2e.pdf"
    with open(tmp_pdf, "wb") as f:
        writer.write(f)

    book_id = None
    try:
        with open(tmp_pdf, "rb") as f:
            up_res = client.post(
                "/api/textbook/upload",
                files={"file": ("pytest_hackathon_e2e.pdf", f, "application/pdf")},
                data={
                    "subject_name": "Pytest E2E Physics",
                    "grade": "10th SSC",
                    "board": "Maharashtra State Board",
                    "doc_type": "textbook",
                },
            )
        assert up_res.status_code == 200
        up_data = up_res.json()
        book_id = up_data["book_id"]
        assert up_data["total_pages"] == 5
        assert len(up_data["detected_chapters"]) >= 1

        first_chap = up_data["detected_chapters"][0]["chapter_number"]
        proc_res = client.post(
            f"/api/textbook/{book_id}/process",
            json={"mode": "single_chapter", "chapter_number": first_chap},
        )
        assert proc_res.status_code == 200

        # Wait briefly for background task in TestClient
        final_status = None
        for _ in range(25):
            st_res = client.get(f"/api/textbook/{book_id}/status")
            assert st_res.status_code == 200
            final_status = st_res.json()["status"]
            if final_status in ("completed", "paused", "rate_limit_paused", "failed"):
                break
            time.sleep(1)
        assert final_status == "completed", f"Unexpected job status: {final_status}"

        lib_res = client.get("/api/library")
        assert lib_res.status_code == 200
        assert any(b["book_id"] == book_id for b in lib_res.json())

        adapt_res = client.post(f"/api/study/{book_id}/chapters/1/adapt")
        assert adapt_res.status_code == 200
        assert len(adapt_res.json().get("chunks", [])) > 0

        vis_res = client.get(f"/api/study/{book_id}/chapters/1/visuals")
        assert vis_res.status_code == 200
        assert len(vis_res.json().get("steps", [])) > 0

        tts_res = client.post(
            "/api/tts/generate",
            json={"text": "Gravitation test sentence.", "rate": "-10%"},
        )
        assert tts_res.status_code == 200
        assert tts_res.json().get("audio_url")
    finally:
        if book_id:
            client.delete(f"/api/textbook/{book_id}")
        tmp_pdf.unlink(missing_ok=True)
