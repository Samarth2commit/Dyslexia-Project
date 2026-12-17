# Ryze App (`https://ryzeapp.org/home`) — Extracted Feature Reference

> Extracted live from **Tab 2 (`https://ryzeapp.org/home`)** in Chrome.  
> *(Note: `https://realrice.app.org` did not resolve — `ERR_NAME_NOT_RESOLVED`; the live Ryze app is hosted at `https://ryzeapp.org`.)*

---

## 1. Everything Extracted from `ryzeapp.org/home`

### Top Navigation & Header
- **Nav Links:** `Ryze home` (`/home`), `Study` (`/study-planner.html`), `Wellbeing` (`/wellbeing-dashboard.html`)
- **Action Controls:** `Focus` (expandable), `Search all Ryze features`, `Streak: 0 weeks`, `Notifications` badge, `User menu`
- **Greeting Hero:** `Good morning, Samarth.` / `Two minutes to your first plan. Everything else builds from there.` / `Thursday, December 17, 2026`

### Core Dashboard Regions
1. **`YOUR STREAK`:**
   - `1 freeze available` (`What are freezes?`), `Replay the animation`, `Your flame is waiting to be lit`
   - `Weekly goal: 0 of 3 days, 0 min focused` (`Change goal`), `See your calendar`, `Start a focus block`
   - **7-Day Week Strip (Mon Dec 14 – Sun Dec 20):** `0 min focused · 0 sessions` / `Still ahead`
2. **`Your calendar` Modal (`December 2026`):**
   - Full month grid (Dec 1 – Dec 31) with per-day focus minutes & session counts
   - Legend: `No focus`, `Some`, `90+ min`, `☾ Rest`, `Freeze week`
   - `Previous month` / `Next month` controls + `Sound for celebrations` setting
3. **`YOUR BADGES` (`Streak badges`):**
   - Interactive milestone cards: `2-week`, `4-week`, `8-week`, `12-week`, `26-week`, `52-week`
4. **`Today's plan`:**
   - `Edit plan`, `Build today's plan`
5. **`YOUR FIRST WIN`:**
   - `Try one 10-minute focus session` → `Start 10 minutes` (`/focus-space?minutes=10&title=My%20first%20focus%20session`) & `Not now`
6. **`Focus tools`:**
   - `FOCUS SPACE` — Timers, ambient sound, and a focus board
   - `MOCK EXAM` — Reading time, pace line, and exam simulator
7. **`Fix your mistakes` & `Topics to revisit`:**
   - `Add a mistake` (`/review?add=1`), `Open Study`, `Review a question paper`
8. **`YOUR SETUP` (`1 of 3 done`) & `Your subjects`:**
   - Saved subjects (`Computer Architecture`, `Machine Learning`, `Programming Fundamentals`)
9. **`WELLBEING` (`How are you feeling tonight?`):**
   - 5-level mood buttons: `Rough`, `Low`, `Okay`, `Good`, `Great`
   - `Full check-in` & `Need support now? Helplines`
10. **`Next exam`:**
    - `Add an exam`, `Manage exam sets`

*(Note: Subpages `/focus-space`, `/study-planner.html`, and `/wellbeing-dashboard.html` were behind session auth: `Sign in to use Focus Space`.)*

---

## 2. Implementation Mapping (What We Replicate vs Skip)

| `ryzeapp.org` Feature | Status in Our Project | Decision |
|---|---|---|
| `YOUR STREAK` + 7-Day Mon–Sun Strip + Freezes | **Implemented** (upgraded with 7-day strip) | Keep & enhance |
| `YOUR FIRST WIN` (10-min focus session) | **Implemented** (`Start 10 minutes` → Focus Space) | Replicate exact UX |
| `December 2026` Month Calendar + Legend | **Implemented** (upgraded from 5-day to full month grid) | Replicate exact UX |
| `YOUR BADGES` (`2w`, `4w`, `8w`, `12w`, `26w`, `52w`) | **Implemented** in Wellbeing | Replicate exact UX |
| `WELLBEING` 5-Mood Check-In (`Rough`..`Great`) | **Implemented** in Home & Wellbeing | Replicate exact UX |
| `FOCUS SPACE` (10m/15m/25m/45m + Focus Board + Sound) | **Implemented** (added Focus Board checklist) | Replicate exact UX |
| `Strict exam blocking` & `Settings → Academics` forms | **Skipped intentionally** | Too overwhelming for dyslexic/slow learners; we use zero-manual AI auto-setup instead |
