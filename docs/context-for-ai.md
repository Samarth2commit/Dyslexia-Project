# Context for AI & Developers

Use this file to onboard any AI assistant or developer onto `Dyslexia-Project` in under 2 minutes.

## 1. Design System (`ryze.` Theme — Strict)
Do **not** introduce purple/indigo hues. Stick strictly to the `ryze.` palette:
- **Sidebar:** `#0F2119` (Deep Forest Pine), active pill `#FBF8F1` with `#F3C853` icon badge
- **Main Canvas:** `#FBF8F1` (Warm Cream), cards `#FFFFFF` with `#E6E0D4` border
- **Hero / Featured Dark Cards:** `linear-gradient(#13281F → #1B362A)` with `#F3C853` gold labels
- **Accents:** `#F3C853` (Gold), `#D97757` (Terracotta), `#2F6B4F` (Sage), `#DCE8D5` (Sage Pill)
- **Curves:** `rounded-3xl` (main cards), `rounded-2xl` (inner blocks), `rounded-full` (buttons, pills, badges)

## 2. Repo Layout
- `frontend/` — Next.js 15 App Router (`src/app/page.tsx`, `src/components/`, `src/data/`, `src/lib/api.ts`)
- `backend/` — FastAPI (`app/main.py`, `app/routes/`, `app/topic_generator.py`, `app/db.py`, `app/tts.py`)
- `docs/` — Living project documentation (`implementation.md`, `features.md`, `user.md`, `learnings.md`, `future-scope.md`)

## 3. Running Locally
- **Backend:** `cd backend; .\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000`
- **Frontend:** `cd frontend; npm run dev`
- **Type Check:** `cd frontend; npx tsc --noEmit` *(avoid running `npm run build` while `npm run dev` is active, as it overwrites `.next` chunks)*

## 4. Core UX Principles
- **Zero-shame motivation:** Never show red "streak broken" warnings or public leaderboards. Use Grace Days and Streak Maintainer shields.
- **Zero-blank-page anxiety:** Provide 1-click sentence starters, Visual Blocks, Voice Brain-Dump, and AI auto-picked plans.
- **Guided over overwhelming:** Present a linear `Step 1 → Step 2 → Step 3` Guided Path by default; keep complex node graphs optional.
