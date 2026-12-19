#!/usr/bin/env python3
"""Generate synced Edge-TTS narration clips (~2.7 min total) and timings.json."""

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
VOICE = os.getenv("DEMO_VOICE", "en-US-AndrewMultilingualNeural")
RATE = os.getenv("DEMO_RATE", "-2%")

SEGMENTS: list[dict[str, str]] = [
    {
        "id": "seg_00_intro",
        "title": "Intro Card",
        "text": (
            "For a dyslexic student, dense textbooks create glare, word crowding, and constant exhaustion. "
            "In the next two and a half minutes, watch how our platform turns Maharashtra tenth SSC Science "
            "into a seamless, stress-free journey."
        ),
    },
    {
        "id": "seg_01_setup_home",
        "title": "1 • Calm Sensory Setup & Home",
        "text": (
            "Every session opens in Calm Sage—a low-strain green paired with Dyslexia Mode for wide spacing. "
            "Following the W3C COGA three-data-point rule, the home screen stays clutter-free so students "
            "never feel overwhelmed."
        ),
    },
    {
        "id": "seg_02_rocket_route",
        "title": "2 • Science 1 & Rocket Progress",
        "text": (
            "Inside Science and Technology Part 1, instead of a boring checklist, students follow a visual "
            "Rocket Route. As each module is completed, the rocket climbs to the next milestone—giving "
            "dyslexic learners clear, motivating visual progress. Let's open Gravitation."
        ),
    },
    {
        "id": "seg_03_popout",
        "title": "3 • Wikipedia-Style Tricky-Word Pop-out",
        "text": (
            "Dense textbook walls become bite-sized notes. Whenever a dyslexic student gets stuck on a word, "
            "one hover or click opens a Wikipedia-style pop-out with syllable splits, slow audio pronunciation, "
            "grammar hints, and plain-English meaning right in context—so reading never stalls."
        ),
    },
    {
        "id": "seg_04_visual_models",
        "title": "4 • Interactive Model & Visual Concept Map",
        "text": (
            "Because dyslexic learners excel visually, every chapter includes a live interactive model and "
            "graphical concept mapping. Instead of memorizing walls of text, the student explores how gravity "
            "actually works and sees every concept connected visually—building real, lasting understanding."
        ),
    },
    {
        "id": "seg_05_sparky",
        "title": "5 • Sparky AI Companion & Board Prep",
        "text": (
            "If a doubt still pops up, Sparky—our AI Study Companion—explains it in simple, friendly language, "
            "paired with isolated formulas and real SSC board questions for stress-free revision."
        ),
    },
    {
        "id": "seg_06_streak_wellbeing",
        "title": "6 • Monthly Effort Heatmap & Wellbeing",
        "text": (
            "The monthly effort heatmap visually maps every day of study—turning quiet daily effort "
            "into visible motivation, backed by our Streak Maintainer, Wellbeing Mirror, and guilt-free "
            "Grace Days so taking a break never breaks a streak."
        ),
    },
    {
        "id": "seg_07_exam_ingest",
        "title": "7 • Mock Exams & PDF Book Studio",
        "text": (
            "Before exams, students practice in Mock Exam Studio, recover missed days with Rescue My Plan, "
            "or upload any new PDF in Book Studio to turn it into an interactive chapter."
        ),
    },
    {
        "id": "seg_08_outro",
        "title": "8 • Student Impact & Outro",
        "text": (
            "By replacing text overload with visual models, instant pronunciation, rocket progress, and "
            "guilt-free streaks, dyslexic students don't just read—they truly understand, seamlessly and "
            "stress-free. Thank you."
        ),
    },
]


def _probe_duration_ffprobe(mp3_path: Path) -> float | None:
    ffprobe = shutil.which("ffprobe")
    if ffprobe:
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
            pass
    try:
        import imageio_ffmpeg  # type: ignore
        import re

        proc = subprocess.run(
            [imageio_ffmpeg.get_ffmpeg_exe(), "-i", str(mp3_path)],
            capture_output=True,
            text=True,
        )
        m = re.search(r"Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)", proc.stderr or "")
        if m:
            return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3))
    except Exception:
        pass
    return None


async def _synth_segment(seg: dict[str, str]) -> dict[str, Any]:
    out_file = AUDIO_DIR / f"{seg['id']}.mp3"
    voices_to_try = [VOICE, "en-IN-NeerjaNeural", "en-US-AriaNeural"]
    last_end_sec = 0.0

    if not (out_file.exists() and out_file.stat().st_size > 4096):
        last_err: Exception | None = None
        for attempt in range(4):
            v = voices_to_try[min(attempt, len(voices_to_try) - 1)]
            try:
                communicate = edge_tts.Communicate(seg["text"], v, rate=RATE)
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
                if out_file.exists() and out_file.stat().st_size > 1024:
                    break
            except Exception as exc:
                last_err = exc
                print(f"  retry {attempt + 1} ({v}) due to: {type(exc).__name__}")
                await asyncio.sleep(1.5)
        else:
            if last_err:
                raise last_err

    probed = _probe_duration_ffprobe(out_file)
    duration = round((probed if probed else last_end_sec + 0.30), 3)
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
        cursor += info["duration_sec"] + 0.25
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
