# Accessible UDL Learning Platform (`Dyslexia-Project`)

An adaptive learning platform built for **Ryze Hacks 2026** designed for slow learners and students with dyslexia—reducing visual crowding and working-memory overload while bridging spoken/visual thoughts into structured exam answers.

## Key Features
- **Adaptive Chunked Reading & Glossary Pop-Outs:** Breaks topics into short chunks with on-demand definitions, pronunciation hints, and `edge-tts` audio playback.
- **Visual-First Diagrams & Animations:** Surfaces online diagrams when available or falls back to step-by-step diagrams/slides, plus concept-relevant YouTube learning videos.
- **Dynamic Understanding Graph:** Tracks interaction signals (`POST /api/signals`) and adapts recommended formats without high-anxiety timers or punitive streaks.
- **Exam Expression Bridge:** Converts voice/block brain-dumps (`POST /api/exam-bridge/evaluate`) into encouraging feedback and a structured 4-step exam response.
- **Private Growth Mirror & Calm Co-Study:** Highlights effort-based milestones and low-pressure co-study presence.

## Tech Stack
- **Frontend:** Next.js, TypeScript, Tailwind CSS
- **Backend:** FastAPI, Python, `edge-tts`, Google GenAI SDK (`google-genai`)
- **Database:** Supabase

## Setup & Run Locally

### 1. Backend (`backend/`)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
# Fill in SUPABASE_URL, SUPABASE_SECRET_KEY, LLM_API_KEY, and LLM_MODEL in backend/.env
# Run backend/schema.sql in your Supabase SQL Editor
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend (`frontend/`)
```powershell
cd frontend
npm install
# Set NEXT_PUBLIC_API_URL=[http://127.0.0.1:8000](http://127.0.0.1:8000)
npm run dev
```

## Core API Endpoints
- `GET /health` — Service, database, and LLM status check
- `GET /api/concepts` — Concept modules, audio summary URLs, diagrams/slides, and related videos
- `GET /api/glossary/{word}` — Simple meaning, pronunciation hint, visual, and audio URL
- `POST /api/signals` — Record student interaction signals and update mastery/format
- `GET /api/understanding-graph/{student_id}` — Concept nodes, edges, milestones, and co-study summary
- `POST /api/exam-bridge/evaluate` — Structure voice/block explanations into a 4-step exam answer
- `POST /api/tts` — Generate or segment speech audio