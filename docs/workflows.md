# Hackathon Workflows & 5-Stage Pre-Submission Refinement

## Workflow 1: 2-Minute Live Judge Pitch (`Run Demo`)
1. Open `http://localhost:3000` (verify `Live API` badge is green).
2. Click **`Run Demo`** in the top bar (Auto-Play advances every 5s across 6 steps):
   - **Step 1 (Home):** Show `Today's Calm Plan` + `Next Exam` + zero-shame Momentum.
   - **Step 2 (Study):** Show **Seed → Germination → Leaf Zoom → Photosynthesis** playable lab + **Dyslexic Mode** + **Focus Card Reader**.
   - **Step 3 (Guided Path):** Show `Step 1 → Step 2 → Step 3` simplified prerequisite path.
   - **Step 4 (Focus Space):** Click `Auto-Start Smart Focus` to show 15m timer + Brown Noise + Quiet Room.
   - **Step 5 (Exam Bridge):** Click `AI Sentence Starter` / `AI Suggest Order` → `What You Got Right` + 4-step outline.
   - **Step 6 (Wellbeing):** Show `1-Tap Energy Check-In`, `Streak Maintainer`, and `Confidence Win`.
3. Click **`Reset Demo`** between judges to restore the clean initial state.

## Workflow 2: Pre-Submission Verification (`verification-before-completion` + `webapp-testing`)
1. Backend check: `GET http://127.0.0.1:8000/health` returns `{"status": "ok", "db_mode": "supabase"}`.
2. Frontend check: `cd frontend; npx tsc --noEmit` exits with `0` errors.
3. Production build check (when dev server is stopped): `cd frontend; npm run build` exits with `0` errors.
4. Browser check: Walk Desktop + Mobile (`390×844`) with zero console/runtime errors.

---

## 5-Stage Pre-Submission Refinement Plan (Optional Polish Before Submitting)
*(You can submit as-is today—all core flows work end-to-end—or run these 5 targeted refinement stages using the `skills/` above:)*

1. **Stage 1 — Accessibility & Dyslexia Audit (`wcag-audit-patterns` + `ui-a11y`):** Audit keyboard tab order, ARIA labels on all sliders/SVG diagrams, and contrast ratios across all 4 paper tints.
2. **Stage 2 — UX Friction & Copy Polish (`ux-audit`):** Tighten micro-copy, add empty/error states if backend restarts mid-demo, and verify every button gives instant visual feedback.
3. **Stage 3 — Supabase Schema & Data Sync (`supabase-postgres-best-practices`):** Run the updated `backend/schema.sql` in Supabase SQL Editor to clear `PGRST204` warnings and verify clean `mastery_states` persistence.
4. **Stage 4 — End-to-End Automated Test Pass (`webapp-testing` + `verification-before-completion`):** Run a clean production `npm run build` + full browser click-through of every route and playable model.
5. **Stage 5 — Winning Pitch & README Polish (`master-pitcher` + `pitch-psychologist`):** Add a crisp 60-second pitch script, architecture highlights, and demo screenshots to `README.md` for hackathon judges.
