#!/usr/bin/env python3
"""Assemble intro.webm + app_continuous.webm + outro.webm + Edge-TTS audio into demo_final_1080p.mp4."""

from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

OUT_DIR = Path(__file__).resolve().parent / "output"
VIDEO_DIR = OUT_DIR / "video"
TIMINGS_PATH = OUT_DIR / "timings.json"
FINAL_MP4 = OUT_DIR / "demo_final_1080p.mp4"


def _require_ffmpeg() -> str:
    found = shutil.which("ffmpeg")
    if found:
        return found
    try:
        import imageio_ffmpeg  # type: ignore

        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        pass
    print("ERROR: 'ffmpeg' was not found on PATH or via imageio_ffmpeg.", file=sys.stderr)
    sys.exit(1)


def _probe_duration(ffmpeg: str, path: Path) -> float:
    ffprobe = shutil.which("ffprobe")
    if ffprobe:
        out = subprocess.check_output(
            [
                ffprobe,
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "default=noprint_wrappers=1:nokey=1",
                str(path),
            ],
            text=True,
        ).strip()
        return float(out)
    proc = subprocess.run(
        [ffmpeg, "-i", str(path)],
        capture_output=True,
        text=True,
    )
    m = re.search(r"Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)", proc.stderr or "")
    if m:
        h, mins, secs = int(m.group(1)), int(m.group(2)), float(m.group(3))
        return h * 3600 + mins * 60 + secs
    return 10.0


def main() -> None:
    ffmpeg = _require_ffmpeg()

    if not TIMINGS_PATH.exists():
        print(f"ERROR: Missing {TIMINGS_PATH}. Run generate_audio.py first.", file=sys.stderr)
        sys.exit(1)

    intro = VIDEO_DIR / "intro.webm"
    app_vid = VIDEO_DIR / "app_continuous.webm"
    outro = VIDEO_DIR / "outro.webm"
    for p in (intro, app_vid, outro):
        if not p.exists():
            print(f"ERROR: Missing {p}. Run record_demo.mjs first.", file=sys.stderr)
            sys.exit(1)

    timings = json.loads(TIMINGS_PATH.read_text(encoding="utf-8"))
    segments = timings["segments"]

    concat_inputs: list[str] = []
    filter_parts: list[str] = []
    for idx, seg in enumerate(segments):
        mp3_path = OUT_DIR / seg["file"]
        concat_inputs.extend(["-i", str(mp3_path)])
        filter_parts.append(f"[{idx}:a]aresample=48000,apad=pad_dur=0.25[a{idx}]")

    a_labels = "".join(f"[a{i}]" for i in range(len(segments)))
    narration_wav = OUT_DIR / "narration_full.wav"
    subprocess.run(
        [
            ffmpeg,
            "-y",
            *concat_inputs,
            "-filter_complex",
            ";".join(filter_parts) + f";{a_labels}concat=n={len(segments)}:v=0:a=1[aout]",
            "-map",
            "[aout]",
            str(narration_wav),
        ],
        check=True,
    )

    d_intro = _probe_duration(ffmpeg, intro)
    d_app = _probe_duration(ffmpeg, app_vid)
    fade = 0.30
    offset1 = max(0.5, d_intro - fade)
    offset2 = max(1.0, offset1 + d_app - fade)

    v_filter = (
        "[0:v]fps=30,scale=1920:1080:force_original_aspect_ratio=decrease,"
        "pad=1920:1080:(ow-iw)/2:(oh-ih)/2,format=yuv420p[v0];"
        "[1:v]fps=30,scale=1920:1080:force_original_aspect_ratio=decrease,"
        "pad=1920:1080:(ow-iw)/2:(oh-ih)/2,format=yuv420p[v1];"
        "[2:v]fps=30,scale=1920:1080:force_original_aspect_ratio=decrease,"
        "pad=1920:1080:(ow-iw)/2:(oh-ih)/2,format=yuv420p[v2];"
        f"[v0][v1]xfade=transition=fade:duration={fade}:offset={offset1:.3f}[v01];"
        f"[v01][v2]xfade=transition=fade:duration={fade}:offset={offset2:.3f}[vout]"
    )

    bgm_path = os.getenv("DEMO_BGM_PATH", "").strip()
    if bgm_path and Path(bgm_path).exists():
        audio_cmd = [
            "-i",
            str(narration_wav),
            "-stream_loop",
            "-1",
            "-i",
            bgm_path,
            "-filter_complex",
            f"{v_filter};[4:a]volume=-26dB[bgm];[3:a][bgm]amix=inputs=2:duration=first[aout]",
            "-map",
            "[vout]",
            "-map",
            "[aout]",
        ]
    else:
        audio_cmd = [
            "-i",
            str(narration_wav),
            "-filter_complex",
            v_filter,
            "-map",
            "[vout]",
            "-map",
            "3:a",
        ]

    subprocess.run(
        [
            ffmpeg,
            "-y",
            "-i",
            str(intro),
            "-i",
            str(app_vid),
            "-i",
            str(outro),
            *audio_cmd,
            "-c:v",
            "libx264",
            "-preset",
            "medium",
            "-crf",
            "18",
            "-pix_fmt",
            "yuv420p",
            "-r",
            "30",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "-movflags",
            "+faststart",
            "-shortest",
            str(FINAL_MP4),
        ],
        check=True,
    )
    print(f"SUCCESS -> {FINAL_MP4}")


if __name__ == "__main__":
    main()
