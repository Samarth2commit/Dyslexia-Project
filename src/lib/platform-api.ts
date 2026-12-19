import { BACKEND_URL } from "@/lib/textbook-api";

const LONG_ROUTE_PATTERN = /\/(adapt|visuals|companion|tts|mock-exam|rescue|wellbeing|textbook)/;

async function apiFetch<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const method = (options?.method ?? "GET").toUpperCase();
  const timeoutMs = LONG_ROUTE_PATTERN.test(path) ? 45_000 : 15_000;
  const maxAttempts = method === "GET" ? 2 : 1;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(`${BACKEND_URL}${path}`, {
        ...options,
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          ...(options?.headers ?? {}),
        },
      });
      clearTimeout(timer);

      if (
        method === "GET" &&
        attempt === 0 &&
        (res.status === 502 || res.status === 503 || res.status === 504)
      ) {
        await new Promise((r) => setTimeout(r, 800));
        continue;
      }

      if (!res.ok) {
        let message = `API error ${res.status}`;
        try {
          const errJson = (await res.json()) as { detail?: unknown };
          if (typeof errJson.detail === "string") message = errJson.detail;
          else if (errJson.detail) message = JSON.stringify(errJson.detail);
        } catch {
          const text = await res.text().catch(() => "");
          if (text) message = text;
        }
        throw new Error(message);
      }
      return (await res.json()) as T;
    } catch (err) {
      clearTimeout(timer);
      if (err instanceof Error && err.name === "AbortError") {
        throw new Error("Request timed out — please try again.");
      }
      if (attempt < maxAttempts - 1) {
        await new Promise((r) => setTimeout(r, 800));
        continue;
      }
      throw err;
    }
  }
  throw new Error("Unexpected API fetch failure.");
}

export interface BookPyqItem {
  id: string;
  chapter_number: number;
  chapter_id: string;
  exam_year: string;
  marks: number;
  question_type: string;
  question: string;
  structured_answer: Array<{ point: string; mark_allocation: string }>;
  source: string;
}

export interface BookVideoItem {
  id: string;
  book_id: string;
  chapter_number: number;
  topic_id: string;
  title: string;
  channel: string;
  youtube_id: string;
  search_query?: string;
  duration: string;
  is_one_shot: boolean;
  language: string;
}

export async function fetchBookPyqs(
  bookId: string,
  chapterNumber?: number,
  year?: string
): Promise<{ book_id: string; years: string[]; total: number; pyqs: BookPyqItem[] }> {
  const params = new URLSearchParams();
  if (chapterNumber !== undefined) params.set("chapter_number", String(chapterNumber));
  if (year) params.set("year", year);
  const qs = params.toString() ? `?${params.toString()}` : "";
  return apiFetch(`/api/textbook/books/${encodeURIComponent(bookId)}/pyqs${qs}`);
}

export async function fetchBookVideos(
  bookId: string,
  chapterNumber: number
): Promise<{ book_id: string; chapter_number: number; videos: BookVideoItem[] }> {
  return apiFetch(
    `/api/textbook/books/${encodeURIComponent(bookId)}/videos?chapter_number=${chapterNumber}`
  );
}

// Progress
export interface BackendProgress {
  student_id: string;
  completed_topics: string[];
  completed_chapters: string[];
  quiz_scores: Record<
    string,
    { score: number; total: number; percentage: number; completedAt: string }
  >;
  streak_days: number;
  last_active_date: string;
  total_study_minutes: number;
}

export async function fetchBackendProgress(): Promise<BackendProgress> {
  return apiFetch("/api/progress");
}

export async function syncBackendTopic(
  topicId: string,
  completed?: boolean,
  studyMinutes = 0
): Promise<BackendProgress> {
  return apiFetch("/api/progress/topic", {
    method: "POST",
    body: JSON.stringify({ topic_id: topicId, completed, study_minutes: studyMinutes }),
  });
}

export async function syncBackendChapter(
  chapterId: string,
  completed?: boolean
): Promise<BackendProgress> {
  return apiFetch("/api/progress/chapter", {
    method: "POST",
    body: JSON.stringify({ chapter_id: chapterId, completed }),
  });
}

export async function syncBackendQuiz(
  chapterId: string,
  score: number,
  total: number
): Promise<BackendProgress> {
  return apiFetch("/api/progress/quiz", {
    method: "POST",
    body: JSON.stringify({ chapter_id: chapterId, score, total }),
  });
}

// Calendar & Planner
export interface BackendDeadline {
  id: string;
  title: string;
  subject_id: string;
  due_date: string;
  priority: "low" | "medium" | "high";
  completed: boolean;
  notes: string;
}

export interface BackendPlannerTask {
  id: string;
  title: string;
  subject_id: string;
  chapter_id: string;
  scheduled_date: string;
  start_time: string;
  duration_minutes: number;
  tag: string;
  completed: boolean;
  source: string;
}

export async function fetchBackendDeadlines(): Promise<BackendDeadline[]> {
  return apiFetch("/api/calendar/deadlines");
}

export async function createBackendDeadline(payload: {
  title: string;
  subject_id: string;
  due_date: string;
  priority?: "low" | "medium" | "high";
  notes?: string;
}): Promise<BackendDeadline> {
  return apiFetch("/api/calendar/deadlines", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateBackendDeadline(
  id: string,
  patch: Partial<BackendDeadline>
): Promise<BackendDeadline> {
  return apiFetch(`/api/calendar/deadlines/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
}

export async function deleteBackendDeadline(id: string): Promise<void> {
  await apiFetch(`/api/calendar/deadlines/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function fetchBackendPlannerTasks(
  scheduledDate?: string
): Promise<BackendPlannerTask[]> {
  const qs = scheduledDate ? `?scheduled_date=${encodeURIComponent(scheduledDate)}` : "";
  return apiFetch(`/api/planner/tasks${qs}`);
}

export async function createBackendPlannerTask(payload: {
  title: string;
  subject_id: string;
  chapter_id?: string;
  scheduled_date: string;
  start_time?: string;
  duration_minutes?: number;
  tag?: "CHAPTER" | "PRACTICE" | "REVISION" | "MOCK";
}): Promise<BackendPlannerTask> {
  return apiFetch("/api/planner/tasks", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateBackendPlannerTask(
  id: string,
  patch: Partial<BackendPlannerTask>
): Promise<BackendPlannerTask> {
  return apiFetch(`/api/planner/tasks/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
}

export async function generateSmartPlanner(payload: {
  daily_hours: number;
  focus_subjects?: string[];
}): Promise<{ generated_count: number; tasks: BackendPlannerTask[] }> {
  return apiFetch("/api/planner/generate", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// Focus Studio
export async function logBackendFocusSession(payload: {
  subject_id: string;
  chapter_title: string;
  duration_minutes: number;
  completed: boolean;
}) {
  return apiFetch("/api/focus/sessions", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchBackendFocusSessions() {
  return apiFetch<{
    sessions: Array<Record<string, unknown>>;
    total_minutes: number;
    total_xp: number;
    tree_level: number;
  }>("/api/focus/sessions");
}

// Well-being Mirror
export async function createBackendWellbeingCheckin(payload: {
  mood: string;
  energy: number;
  stress: number;
  note?: string;
}) {
  return apiFetch<{
    id: string;
    mood: string;
    energy: number;
    stress: number;
    note: string;
    ai_advice: string;
    created_at: string;
  }>("/api/wellbeing/checkins", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchBackendWellbeingCheckins() {
  return apiFetch<Array<Record<string, unknown>>>("/api/wellbeing/checkins");
}

// Mock Exam Studio
export async function generateBackendMockExam(payload: {
  book_id: string;
  chapter_number?: number;
  exam_mode?: "chapter" | "full_syllabus" | "pyq_sprint";
  question_count?: number;
}) {
  return apiFetch<{
    book_id: string;
    subject_name: string;
    exam_mode: string;
    total_marks: number;
    questions: Array<Record<string, unknown>>;
  }>("/api/mock-exam/generate", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function submitBackendMockExam(payload: {
  book_id: string;
  subject_name: string;
  exam_mode: string;
  questions: Array<Record<string, unknown>>;
  answers: Record<string, unknown>;
  duration_seconds: number;
}) {
  return apiFetch<Record<string, unknown>>("/api/mock-exam/submit", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchBackendMockExamHistory() {
  return apiFetch<Array<Record<string, unknown>>>("/api/mock-exam/history");
}

// Rescue My Plan
export async function generateBackendRescuePlan(payload: {
  missed_days: number;
  exam_date?: string;
  hours_per_day: number;
  focus_subjects?: string[];
}) {
  return apiFetch<Record<string, unknown>>("/api/rescue/generate", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function applyBackendRescuePlan(planId: string) {
  return apiFetch<{ applied: boolean; tasks_added: number }>("/api/rescue/apply", {
    method: "POST",
    body: JSON.stringify({ plan_id: planId }),
  });
}

// Dashboard
export async function fetchBackendDashboardSummary() {
  return apiFetch<{
    today: string;
    progress: BackendProgress;
    stats: {
      completed_topics_count: number;
      completed_chapters_count: number;
      quizzes_passed: number;
      streak_days: number;
      total_study_minutes: number;
      books_ready: number;
    };
    tasks_today: BackendPlannerTask[];
    upcoming_deadlines: BackendDeadline[];
    recent_focus_minutes: number;
    latest_wellbeing: Record<string, unknown> | null;
    recent_mock_exams: Array<Record<string, unknown>>;
  }>("/api/dashboard/summary");
}

// Unified Subjects & Library
export interface BackendSubjectItem {
  book_id: string;
  title: string;
  subject: string;
  grade: string;
  board: string;
  doc_type: string;
  is_core_ssc: boolean;
  chapter_count: number;
  chunk_count: number;
  status: string;
  ready: boolean;
  completion_percentage: number;
}

export async function fetchBackendSubjects(): Promise<BackendSubjectItem[]> {
  return apiFetch("/api/subjects");
}

export async function fetchBackendLibrary(): Promise<BackendSubjectItem[]> {
  return apiFetch("/api/library");
}

// Companion History
export interface BackendCompanionMessage {
  id: string;
  student_id: string;
  book_id: string;
  chapter_number: number | null;
  role: "user" | "assistant";
  content: string;
  payload: Record<string, unknown>;
  created_at: string;
}

export async function fetchBackendCompanionHistory(
  bookId?: string,
  limit = 50
): Promise<BackendCompanionMessage[]> {
  const params = new URLSearchParams({ limit: String(limit) });
  if (bookId) params.set("book_id", bookId);
  return apiFetch(`/api/companion/history?${params.toString()}`);
}

// TTS
export async function generateBackendTts(payload: {
  text: string;
  voice?: string;
  rate?: string;
  cache_key?: string;
}): Promise<{ audio_url: string; cache_key: string; cached: boolean }> {
  return apiFetch("/api/tts/generate", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// Adaptive Reading & Visuals
export interface AdaptiveReadingResponse {
  book_id: string;
  chapter_id: string;
  chapter_number: number;
  chapter_title: string;
  chunks: Array<{ heading: string; text: string; analogy: string }>;
  key_terms: Array<{ term: string; definition: string }>;
  revision_summary: string[];
  grounded: boolean;
}

export interface ChapterVisualsResponse {
  book_id: string;
  chapter_id: string;
  chapter_number: number;
  title: string;
  caption: string;
  steps: Array<{ step: number; label: string; detail: string }>;
  grounded: boolean;
}

export async function fetchAdaptiveChapter(
  bookId: string,
  chapterId: string
): Promise<AdaptiveReadingResponse> {
  return apiFetch(
    `/api/study/${encodeURIComponent(bookId)}/chapters/${encodeURIComponent(chapterId)}/adapt`,
    { method: "POST" }
  );
}

export async function fetchChapterVisuals(
  bookId: string,
  chapterId: string
): Promise<ChapterVisualsResponse> {
  return apiFetch(
    `/api/study/${encodeURIComponent(bookId)}/chapters/${encodeURIComponent(chapterId)}/visuals`
  );
}

// Settings
export interface BackendUserSettings {
  student_id: string;
  theme: "paper" | "sage" | "mist" | "midnight" | "warm" | "dark";
  dyslexic_mode: boolean;
  dyslexia_font: "lexend" | "atkinson";
  letter_spacing: number;
  line_height: number;
  reading_speed: number;
  tts_voice: string;
  sidebar_expanded: boolean;
}

export async function fetchBackendSettings(): Promise<BackendUserSettings> {
  return apiFetch("/api/settings");
}

export async function updateBackendSettings(
  patch: Partial<BackendUserSettings>
): Promise<BackendUserSettings> {
  return apiFetch("/api/settings", {
    method: "PUT",
    body: JSON.stringify(patch),
  });
}

// On-Demand Glossary Lookup
export interface GlossaryLookupResponse {
  word: string;
  syllables: string;
  phonetic: string;
  ipa: string;
  part_of_speech: string;
  grammar_hint: string;
  general_meaning: string;
  context_meaning: string;
  visual_cue: string;
  cached?: boolean;
  fallback?: boolean;
}

export async function lookupBackendGlossaryWord(payload: {
  word: string;
  sentence: string;
  chapter_title: string;
  subject: string;
}): Promise<GlossaryLookupResponse> {
  return apiFetch("/api/glossary/lookup", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
