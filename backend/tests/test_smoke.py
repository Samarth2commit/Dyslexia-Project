from __future__ import annotations

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_endpoints() -> None:
    for path in ("/health", "/api/health"):
        res = client.get(path)
        assert res.status_code == 200
        data = res.json()
        assert data["status"] == "ok"


def test_dashboard_summary() -> None:
    res = client.get("/api/dashboard/summary")
    assert res.status_code == 200
    data = res.json()
    assert "stats" in data
    assert "progress" in data


def test_textbook_list_contains_seeded_books() -> None:
    res = client.get("/api/textbook/list")
    assert res.status_code == 200
    books = res.json()
    assert isinstance(books, list)
    book_ids = {b["book_id"] for b in books}
    expected = {"science-1", "science-2", "algebra", "geometry", "geography", "english"}
    assert expected.issubset(book_ids), f"Missing seeded books: {expected - book_ids}"


def test_progress_read() -> None:
    res = client.get("/api/progress")
    assert res.status_code == 200
    data = res.json()
    assert "completed_topics" in data
    assert "completed_chapters" in data


def test_calendar_and_planner() -> None:
    dl = client.get("/api/calendar/deadlines")
    assert dl.status_code == 200
    assert isinstance(dl.json(), list)

    tasks = client.get("/api/planner/tasks")
    assert tasks.status_code == 200
    assert isinstance(tasks.json(), list)


def test_focus_and_wellbeing() -> None:
    foc = client.get("/api/focus/sessions")
    assert foc.status_code == 200
    assert "sessions" in foc.json()

    wb = client.get("/api/wellbeing/checkins")
    assert wb.status_code == 200
    assert isinstance(wb.json(), list)


def test_mock_exam_history() -> None:
    res = client.get("/api/mock-exam/history")
    assert res.status_code == 200
    assert isinstance(res.json(), list)


def test_companion_ask_grounded() -> None:
    res = client.post(
        "/api/companion/ask",
        json={
            "question": "What is Kepler's first law of planetary motion?",
            "book_id": "science-1",
            "chapter_number": 1,
            "scope": "chapter",
            "mode": "simple",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data.get("answer")
    assert data.get("offline_fallback") is False, f"Fell back to offline: {data}"
    assert len(data.get("citations", [])) > 0


def test_companion_ask_algebra_grounded_and_history() -> None:
    res = client.post(
        "/api/companion/ask",
        json={
            "question": "What is Cramer's rule for solving linear equations?",
            "book_id": "algebra",
            "chapter_number": 1,
            "scope": "chapter",
            "mode": "simple",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data.get("answer")
    assert data.get("offline_fallback") is False, f"Algebra fell back to offline: {data}"
    assert len(data.get("citations", [])) > 0

    hist = client.get("/api/companion/history", params={"book_id": "algebra", "limit": 10})
    assert hist.status_code == 200
    msgs = hist.json()
    assert isinstance(msgs, list)
    assert len(msgs) >= 2


def test_subjects_and_library_endpoints() -> None:
    expected = {"science-1", "science-2", "algebra", "geometry", "geography", "english"}
    for path in ("/api/subjects", "/api/library"):
        res = client.get(path)
        assert res.status_code == 200
        items = res.json()
        assert isinstance(items, list)
        by_id = {item["book_id"]: item for item in items}
        assert expected.issubset(by_id.keys()), f"Missing books in {path}: {expected - set(by_id.keys())}"
        for bid in expected:
            assert by_id[bid]["chunk_count"] > 0
            assert by_id[bid]["chapter_count"] > 0
            assert "completion_percentage" in by_id[bid]


def test_tts_generate_and_audio_serve() -> None:
    import httpx

    res = client.post(
        "/api/tts/generate",
        json={"text": "Gravitation pulls every object toward the centre of the Earth.", "rate": "-10%"},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["audio_url"].endswith(".mp3")
    if data["audio_url"].startswith("http"):
        audio_res = httpx.get(data["audio_url"], timeout=15)
    else:
        audio_res = client.get(data["audio_url"])
    assert audio_res.status_code == 200
    assert "audio/mpeg" in audio_res.headers.get("content-type", "")
    assert len(audio_res.content) > 500


def test_study_adapt_and_visuals() -> None:
    adapt_res = client.post("/api/study/science-1/chapters/sci1-1/adapt")
    assert adapt_res.status_code == 200
    adapt_data = adapt_res.json()
    assert len(adapt_data.get("chunks", [])) > 0
    assert len(adapt_data.get("revision_summary", [])) > 0

    vis_res = client.get("/api/study/science-1/chapters/sci1-1/visuals")
    assert vis_res.status_code == 200
    vis_data = vis_res.json()
    assert len(vis_data.get("steps", [])) > 0


def test_settings_get_and_put() -> None:
    get_res = client.get("/api/settings")
    assert get_res.status_code == 200
    orig = get_res.json()
    assert "theme" in orig

    put_res = client.put("/api/settings", json={"dyslexic_mode": True, "reading_speed": 0.85})
    assert put_res.status_code == 200
    updated = put_res.json()
    assert updated["reading_speed"] == 0.85


def test_reject_invalid_non_pdf_upload() -> None:
    res = client.post(
        "/api/textbook/upload",
        files={"file": ("not_a_pdf.txt", b"hello world", "text/plain")},
        data={"subject_name": "Invalid Test"},
    )
    assert res.status_code == 400

    fake_pdf = client.post(
        "/api/textbook/upload",
        files={"file": ("fake.pdf", b"NOT_A_PDF_HEADER", "application/pdf")},
        data={"subject_name": "Fake PDF Test"},
    )
    assert fake_pdf.status_code == 400


def test_reject_oversized_pdf_upload() -> None:
    oversized = b"%PDF-1.4\n" + (b"A" * (5 * 1024 * 1024 + 128))
    res = client.post(
        "/api/textbook/upload",
        files={"file": ("oversized.pdf", oversized, "application/pdf")},
        data={"subject_name": "Oversized Test"},
    )
    assert res.status_code == 413


def test_glossary_lookup() -> None:
    res = client.post(
        "/api/glossary/lookup",
        json={
            "word": "attracted",
            "sentence": "Newton concluded Earth attracted the apple towards itself.",
            "chapter_title": "Gravitation",
            "subject": "Science and Technology Part 1",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["word"].lower() == "attracted"
    assert data["syllables"]
    assert data["phonetic"]
    assert data["part_of_speech"]
    assert data["general_meaning"]
    assert data["context_meaning"]

    # Second call should hit cache
    res_cached = client.post(
        "/api/glossary/lookup",
        json={
            "word": "attracted",
            "sentence": "Newton concluded Earth attracted the apple towards itself.",
            "chapter_title": "Gravitation",
            "subject": "Science and Technology Part 1",
        },
    )
    assert res_cached.status_code == 200
    assert res_cached.json()["cached"] is True
