#!/usr/bin/env python3
"""Generate synced Edge-TTS narration clips and timings.json for the 3-minute demo video."""

from __future__ import annotations

import asyncio
import json
import os
import shutil
import subprocess
from pathlib import Path
from typing import Any

import edge_tts

OUT_DIR = Path(__file__).resolve().parent / "output"
AUDIO_DIR = OUT_DIR / "audio"
VOICE = os.getenv("DEMO_VOICE", "en-US-AndrewNeural")
RATE = os.getenv("DEMO_RATE", "-4%")

SEGMENTS: list[dict[str, str]] = [
    {
        "id": "seg_01_intro",
        "title": "Intro Card",
        "text": (
            "Welcome to our dyslexia-first learning platform. In the next three minutes, "
            "we will follow one student, Sam, through an entire Maharashtra 10th SSC Science chapter—"
            "from first calm click to exam readiness."
        ),
    },
    {
        "id": "seg_02_setup",
        "title": "1 • Calm Sensory Setup",
        "text": (
            "Every session opens in Calm Sage—a desaturated botanical green proven to minimize "
            "eye-muscle strain—with Dyslexia Mode active for wide spacing and low crowding. "
            "Students can switch between four low-glare themes, synced live to Supabase."
        ),
    },
    {
        "id": "seg_03_home",
        "title": "2 • Zero-Clutter Home",
        "text": (
            "Following the W3C COGA three-data-point rule, the home screen removes text clutter. "
            "Sam immediately sees one clear next step—Science Part 1, Gravitation—with a visual "
            "progress bar, today's lessons, and a calm timeline."
        ),
    },
    {
        "id": "seg_04_study",
        "title": "3 • Adaptive Reader & Pronunciation",
        "text": (
            "Inside Gravitation, dense textbook walls become bite-sized notes. Instead of highlighting "
            "obvious titles, we highlight tricky academic words like 'vertically' or 'attracted'. "
            "One tap opens a Wikipedia-style pop-out with syllable breakdowns, slow audio pronunciation, "
            "grammar hints, and meaning tied directly to Gravitation—alongside isolated formulas and real SSC board questions."
        ),
    },
    {
        "id": "seg_05_sparky",
        "title": "4 • Sparky AI Tutor (RAG)",
        "text": (
            "Whenever Sam has a doubt, Sparky retrieves the exact chunk from the ingested SSC Science "
            "textbook in Supabase and explains it in simple, grounded language with textbook citations—"
            "saving chat history across sessions."
        ),
    },
    {
        "id": "seg_06_focus",
        "title": "5 • Calm Focus Studio",
        "text": (
            "To protect attention without pressure, Focus Studio runs short, distraction-free sprints "
            "linked directly to the active chapter, logging every completed block automatically."
        ),
    },
    {
        "id": "seg_07_wellbeing",
        "title": "6 • Wellbeing & Guilt-Free Pacing",
        "text": (
            "Dyslexic learners face real study fatigue. With a two-tap check-in, the Wellbeing Mirror "
            "adapts today's plan, offers a one-minute guided breathing reset, and provides Grace Days—"
            "so taking a needed break never breaks a streak."
        ),
    },
    {
        "id": "seg_08_calendar_exam",
        "title": "7 • Deadlines & Mock Exam Studio",
        "text": (
            "Calendar tracks upcoming board deadlines and pushes revision blocks straight into the "
            "Smart Day Planner. Before test day, Mock Exam Studio generates calm, board-style Science "
            "practice tests with official marking-scheme feedback."
        ),
    },
    {
        "id": "seg_09_rescue_ingest",
        "title": "8 • Exam Rescue & PDF Book Studio",
        "text": (
            "If Sam falls behind, Rescue My Plan rebuilds a realistic recovery schedule in one click. "
            "And in Book Studio, uploading any textbook or past board paper PDF hashes chunks with "
            "SHA-256 and turns it into an interactive chapter automatically."
        ),
    },
    {
        "id": "seg_10_outro",
        "title": "9 • Live System Check & Outro",
        "text": (
            "The live system runs end-to-end on Vercel, Render, and Supabase—powering seven SSC textbooks, "
            "Gemini RAG, neural audio, and live PDF ingestion. Calm, read, pronounce, focus, and master—"
            "all in one place. Thank you for watching."
        ),
    },
]


def _probe_duration_ffprobe(mp3_path: Path) -> float | None:
    ffprobe = shutil.which("ffprobe")
    if not ffprobe:
        return None
    try:
        out = subprocess.check_output(
            [
                ffprobe,
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "default=noprint_wrappers=1:nokey=1",
                str(mp3_path),
            ],
            text=True,
        ).strip()
        return float(out)
    except Exception:
        return None


async def _synth_segment(seg: dict[str, str]) -> dict[str, Any]:
    out_file = AUDIO_DIR / f"{seg['id']}.mp3"
    communicate = edge_tts.Communicate(seg["text"], VOICE, rate=RATE)
    last_end_sec = 0.0

    with open(out_file, "wb") as f:
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] in ("WordBoundary", "SentenceBoundary"):
                offset = chunk.get("offset", 0)
                dur = chunk.get("duration", 0)
                end_sec = (offset + dur) / 10_000_000.0
                if end_sec > last_end_sec:
                    last_end_sec = end_sec

    probed = _probe_duration_ffprobe(out_file)
    duration = round((probed if probed else last_end_sec + 0.35), 3)
    return {
        "id": seg["id"],
        "title": seg["title"],
        "file": str(out_file.relative_to(OUT_DIR)).replace("\\", "/"),
        "duration_sec": max(duration, 4.0),
        "text": seg["text"],
    }


async def main() -> None:
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    results: list[dict[str, Any]] = []
    cursor = 0.0
    for seg in SEGMENTS:
        print(f"Generating {seg['id']} ({VOICE}, {RATE})...")
        info = await _synth_segment(seg)
        info["start_sec"] = round(cursor, 3)
        cursor += info["duration_sec"] + 0.35
        info["end_sec"] = round(cursor, 3)
        results.append(info)
        print(f"  -> {info['duration_sec']:.2f}s")

    timings_path = OUT_DIR / "timings.json"
    timings_path.write_text(
        json.dumps(
            {
                "voice": VOICE,
                "rate": RATE,
                "total_duration_sec": round(cursor, 3),
                "segments": results,
            },
            indent=2,
        ),
        encoding="utf-8",
    )
    print(f"Saved timings -> {timings_path} (total {cursor:.2f}s)")


if __name__ == "__main__":
    asyncio.run(main())
