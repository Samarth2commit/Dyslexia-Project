# Project Learnings & Decisions

1. **Guided Path > Scatter Graph for New & Slow Learners**
   - *Observation:* A 2D floating node map felt overwhelming when users didn't yet know the topics.
   - *Decision:* Made a numbered `1 → 2 → 3` **Guided Learning Path** with an AI-picked **Recommended Next Step** the default view, keeping the 2D `Visual Map` as a secondary toggle.

2. **Next.js Dev Server `.next` Cache Collision**
   - *Observation:* Running `npm run build` while `npm run dev` is running overwrites `.next` chunk hashes, causing `404`s on `/_next/static/*`.
   - *Decision:* Use `npx tsc --noEmit` for fast verification while `npm run dev` is live, or clear `.next` and restart `npm run dev` after a production build.

3. **Supabase Schema Cache Mismatch (`PGRST204`)**
   - *Observation:* `backend/schema.sql` defines `concepts.animation_steps` and `mastery_states.audio_affinity`, which were not yet applied to the live Supabase project.
   - *Decision:* The backend's `_get_or_init_mastery` fallback keeps the app running smoothly, and Phase 5 tracks syncing `schema.sql` in Supabase.

4. **Generic Fallback Topics Feel Broken Without Playable Models**
   - *Observation:* Searching `"photosynthesis"` returned generic `"Break Into Parts"` text and a placeholder image when the LLM key/model didn't return structured JSON.
   - *Decision:* Built domain-rich content + interactive SVG Playable Models (`PlayableModel.tsx`) and upgraded `topic_generator.py` in Phase 2.

5. **Focus Card Reader Needs Active Spotlight Controls**
   - *Observation:* Simply dimming cards to `opacity-55` wasn't obvious enough as a reading aid.
   - *Decision:* Added a `Focus Card Reader Active — Card X of Y` control strip with `Prev/Next Card` buttons, a gold left accent bar, and clear dimming of non-focused cards.
