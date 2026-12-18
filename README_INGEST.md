# Book Studio — Interactive Textbook Ingestion Engine

Convert any **Maharashtra State Board (Balbharati)** or **SSC PYQ Paper** PDF into a full-depth, dyslexia-friendly interactive textbook powered by **FastAPI + Free-Tier Gemini API + RAG (`pgvector` or local JSON fallback)**.

---

## 1. Backend Setup (Windows PowerShell)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `backend\.env` and add your Gemini API key:
```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
REQUEST_DELAY_SECONDS=4.0
USE_LOCAL_STORAGE=true
```

*(Optional)* To use Supabase `pgvector` instead of local JSON storage:
1. Run `backend/sql/supabase_schema.sql` in your Supabase SQL Editor.
2. Set `USE_LOCAL_STORAGE=false`, `SUPABASE_URL=...`, and `SUPABASE_KEY=...` in `backend/.env`.

Start the FastAPI server:
```powershell
uvicorn app.main:app --reload --port 8000
```

Verify health: `http://localhost:8000/health`

---

## 2. Frontend Setup (Next.js App Router)

In the project root:
```powershell
npm install
npm run dev
```

Open `http://localhost:3000/ingest` (or click the **Upload Textbook** icon in the left sidebar).

---

## 3. Free-Tier Rate-Limit Protection

- **SHA-256 Chunk & Prompt Caching** (`backend/data/cache/`): The same chapter/chunk is never sent to Gemini twice.
- **Zero-Quota Local Embeddings** (`backend/app/services/embeddings.py`): Uses a 768-dim deterministic feature-hashed vector by default so PDF indexing consumes **0 Gemini API requests**.
- **Single-Chapter Mode & Resume**: Select *Process 1 Chapter Now* in `/ingest` to stay comfortably within free-tier RPM/RPD limits. If HTTP `429` occurs, the pipeline pauses cleanly and resumes from the last completed chapter.
