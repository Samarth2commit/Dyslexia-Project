# Feature Breakdown, Verification Guide & Remaining Scope

> **Project:** `ryze.` — Accessible UDL Learning Platform (`Dyslexia-Project`)

---

## 1. Highlighting Features (Hackathon Differentiators)
1. **6-Phase Automated Impact Demo (`Run Demo` + `Reset Demo`)**
   - **What it does:** Auto-plays every 5s through a live learner story on **Photosynthesis**, showing `Calm Entry → Playable Concept → Understanding Happening → Guided Path → Low-Pressure Test → Measurable Impact` (unlocking `Exam-Ready: Photosynthesis` live).
   - **How to verify:** Click **`Run Demo`** in the top bar → watch Steps 1–6 (or click `Next Step →`) → confirm `Exam-Ready: Photosynthesis` unlocks on Step 6 → click **`Reset Demo`** to restore initial state.
2. **4-Stage Animated & Modulated Playable Models**
   - **What it does:** **Photosynthesis Lab** animates **`1. Seed in Soil` → `2. Germination & Sprout` → `3. Zoom Into Leaf` → `4. Photosynthesis Active`** while letting learners modulate **Sunlight**, **Water (H₂O)**, and **CO₂** sliders in real time. Includes interactive models for Packet Switching, DNS, TCP Handshake, Osmosis, and dynamic topic labs.
   - **How to verify:** Search `photosynthesis` → click **Explore** → switch between stages 1–4 and drag any slider to watch glucose & O₂ bubbles change immediately.
3. **Exam Expression Bridge (Zero-Blank-Page Testing)**
   - **What it does:** Converts **Voice Brain-Dump**, **Visual Block Builder** (`AI Suggest Order`), or **Calm Viva Sim** into **"What You Got Right"** feedback + a **4-Step Exam-Ready Outline** (`Copy Answer` included).
   - **How to verify:** Open **Mock Exam** → click **`AI Sentence Starter`** or **`Fill Sample Thought`** → click **`Structure into 4-Step Answer`** → confirm `What You Got Right` and 4-step outline render.
4. **Simplified Guided Learning Path (Anti-Overwhelm)**
   - **What it does:** Replaces intimidating scatter graphs with a linear **`Step 1 → Step 2 → Step 3`** path and an AI-picked **Recommended Next Step** banner (with optional `Visual Map` toggle).
   - **How to verify:** Open **Understanding Map** → confirm `Recommended Next Step` banner and numbered step cards appear → toggle `Visual Map`.

---

## 2. Core / MVP Features
- **Dyslexic Mode vs Standard Mode Toggle:** 1-click top-bar switch between `Lexend` + wide spacing + Focus Card Ruler and standard `Ryze Sans` (`persisted in localStorage`).
  - *Verify:* Click `Dyslexic Mode: ON` in top bar → confirm it toggles to `Standard Mode` and typography tightens; reload page and confirm preference persists.
- **Adaptive Reading Canvas & Tricky Word Pop-Out:** 4 paper tints (`Ryze Cream`, `Soft Sage`, `Calm Sand`, `Forest Dark`), font/size/spacing sliders, **Focus Card Reader** (`Prev/Next Card` spotlight), Web Speech / `edge-tts` audio, and inline **Tricky Word Pop-Out** with syllables & analogies.
  - *Verify:* Open **Study** → click any highlighted tricky word → confirm Pop-Out opens with syllables + audio; click `Next Card →` in Focus Card Reader.
- **Implicit Signal Tracking:** Clicking tricky words, playing audio, or dwelling on cards silently updates `visualAffinity` / `audioAffinity` via `POST /api/signals`.
  - *Verify:* Open **Understanding Map** → note `How You Learn Best Here` percentages update after interacting in **Study**.
- **Ryze Focus Space:** `15m Gentle` / `25m Focus` / `45m Deep` countdown ring, **`Auto-Start Smart Focus`** (1-click timer + **Brown Noise** + **Quiet Room**), and Structured Analogy Cards.
  - *Verify:* Open **Focus Space** → click `Auto-Start Smart Focus` → confirm timer counts down (`14:59...`), `Brown Noise` is active, and `In Quiet Room` is selected.
- **Wellbeing & Streak Maintainer:** **1-Tap Energy Check-In** (`Low/Tired`, `Steady`, `Focused`), **Streak Shield**, **Rest & Grace Days**, and **1-Minute Confidence Win**.
  - *Verify:* Open **Wellbeing** → click `Low / Tired` → confirm AI adapts advice; click `Claim 1-Minute Confidence Win` → confirm new badge appears.

---

## 3. Basic / Supporting Features
- **`ryze.` Design System & Responsive Shell:** Deep forest sidebar (`#0F2119`), warm cream canvas (`#FBF8F1`), gold/terracotta/sage accents, `Shortcuts` (`Understanding Map`, `Calendar`, `Rescue my plan`), and `390×844` mobile layout.
- **Calendar & AI Rescue My Plan:** 5-day calm schedule (`AI Auto-Schedule Week`) and 1-click **`AI Rescue My Plan Now`** (cuts overload to one 10m refresher + protects streak).
- **WCAG 2.2 AA Accessibility:** `Skip to main content` link, `focus-visible` gold rings, `aria-label`s on sliders/SVGs, and `prefers-reduced-motion` support.
- **Live Backend + Offline Resilience:** FastAPI (`http://127.0.0.1:8000`) + Supabase (`Live API` badge) with automatic offline fallback.

---

## 4. Features Left to Implement (Post-Hackathon / Remaining)
1. **Run `backend/schema.sql` in Supabase SQL Editor:** Apply the idempotent `ALTER TABLE` statements in [backend/schema.sql](../backend/schema.sql) on your live Supabase dashboard so `concepts.animation_steps` and `mastery_states.audio_affinity` persist without `PGRST204` fallback warnings.
2. **Standard Gemini AI Studio Key for Arbitrary New Topics:** Replace `LLM_API_KEY` in `backend/.env` with a standard Google AI Studio key if you want live Gemini generation for arbitrary unseeded topics (currently *Photosynthesis* and networking topics use rich curated + playable labs).
3. **Production Whisper / Deepgram Speech-to-Text:** Upgrade browser Web Speech API for noisy-room or accent-heavy Voice Brain-Dumps.
4. **Custom PDF / Textbook Note Uploader:** Auto-convert uploaded class PDFs into chunked micro-cards and playable models.
5. **Production Deployment:** Deploy `frontend/` to Vercel and `backend/` to Render/Railway with production `CORS_ORIGINS` and `NEXT_PUBLIC_API_URL`.
