# Implementation Plan & Phase Tracker

> **Project:** Ryze — Accessible UDL Learning Platform (`Dyslexia-Project`)  
> **Stack:** Next.js 15 + TypeScript + Tailwind CSS v4 (`frontend/`) · FastAPI + Python (`backend/`) · Supabase + Google GenAI (`gemma-4-31b-it`)

---

## 6-Phase Hackathon Roadmap

| Phase | Name | Status | Key Deliverables |
|---|---|---|---|
| **Phase 1** | Foundation, Ryze UI & Guided Demo | **Done** | Exact `ryze.` forest-green & warm-cream design system, `Dyslexic Mode` toggle, `Run Demo` 6-step tour, Focus Space timer, Wellbeing, Calendar, Rescue My Plan |
| **Phase 2** | AI Automation & Dynamic Playable Models | **Done** | Project docs (`docs/`), Gemma JSON fallback fix in `topic_generator.py`, dynamic `PlayableModel` for any searched topic |
| **Phase 3** | Adaptive Reader & Audio Polish | **Done** | Seed→Germination→Leaf Zoom→Photosynthesis playable model, `localStorage` preference persistence, Automated Demo + Reset Demo, Auto-Start Smart Focus |
| **Phase 4** | Exam Expression Bridge & Confidence Loop | **Done** | `AI Sentence Starter`, `AI Suggest Order`, `Copy Answer`, live `/api/exam-bridge/evaluate` + Wellbeing milestone auto-unlock |
| **Phase 5** | Database & Persistence Sync | **Done** | Verified `/health` (`supabase` + `llm`), tested `POST /api/signals`, added idempotent `ALTER TABLE` migrations to `backend/schema.sql` |
| **Phase 6** | Final QA & Pitch Readiness | **Done** | TypeScript check passed, desktop + mobile QA verified in Chrome, 6-step `Run Demo` + `Reset Demo` pitch-ready |

---

## How Frontend & Backend Connect
1. **Frontend (`http://localhost:3000`)** calls `NEXT_PUBLIC_API_URL` (`http://localhost:8000`) via [frontend/src/lib/api.ts](../frontend/src/lib/api.ts).
2. **Backend (`http://127.0.0.1:8000`)** serves `/api/concepts`, `/api/glossary/{word}`, `/api/signals`, `/api/understanding-graph/{student_id}`, `/api/exam-bridge/evaluate`, and `/api/tts`.
3. **Graceful Resilience:** If Supabase or Gemini is unreachable, the backend falls back to seeded data and the frontend upgrades generic dynamic responses with rich local playable models.
