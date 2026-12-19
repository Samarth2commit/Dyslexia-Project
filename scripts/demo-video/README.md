# Automated 2.7-Minute 1080p Demo Video Pipeline

Records the live platform (`https://dyslexia-project-eta.vercel.app` by default, or `http://localhost:3000` via `DEMO_BASE_URL`) at **1920x1080 @ 30fps** in **Calm Sage (`sage`)** with **Dyslexia Mode: ON**, synced to **Edge-TTS** narration (`en-US-AndrewMultilingualNeural`, rate `-2%`).

## Run All Steps in One Command (Windows PowerShell)

```powershell
.\scripts\demo-video\run_all.ps1
```

Or run step-by-step:

```powershell
.\backend\.venv\Scripts\python.exe scripts\demo-video\generate_audio.py
node scripts\demo-video\record_demo.mjs
.\backend\.venv\Scripts\python.exe scripts\demo-video\build_video.py
```

### Optional Environment Variables
- `DEMO_BASE_URL=http://localhost:3000` — record against local dev server.
- `DEMO_VOICE=en-IN-NeerjaNeural` — swap Edge-TTS voice.
- `DEMO_BGM_PATH=path/to/lofi.mp3` — mix optional `-26dB` ambient bed.
