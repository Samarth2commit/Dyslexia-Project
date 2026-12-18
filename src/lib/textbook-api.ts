import type {
  AdaptiveBlock,
  PyqItem,
  ScienceChapter,
  ScienceTopic,
  TrickyWord,
} from "@/data/science1-data";

export const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL?.replace(/\/$/, "") ||
  "http://localhost:8000";

export interface DetectedChapter {
  chapter_number: number;
  title: string;
  start_page: number;
  end_page: number;
}

export interface UploadResponse {
  book_id: string;
  subject_name: string;
  grade: string;
  board: string;
  doc_type: string;
  total_pages: number;
  detected_chapters: DetectedChapter[];
  status: string;
}

export interface BookSummaryItem {
  book_id: string;
  subject_name: string;
  grade: string;
  board: string;
  doc_type: "textbook" | "pyq_paper" | string;
  total_pages: number;
  status: string;
  chapters_count: number;
  topics_count: number;
  formulas_count: number;
  glossary_count: number;
  detected_chapters: DetectedChapter[];
}

export interface JobStatusResponse {
  book_id: string;
  status:
    | "uploaded"
    | "processing"
    | "paused"
    | "rate_limit_paused"
    | "completed"
    | "failed";
  current_chapter: number;
  current_page: number;
  total_pages: number;
  percent_complete: number;
  processed_chapters: number[];
  extracted_topics_count: number;
  formulas_count: number;
  glossary_count: number;
  rate_limit_paused: boolean;
  last_error?: string | null;
}

export interface CitationChunk {
  page_number: number;
  chapter_number: number;
  topic_title: string;
  excerpt: string;
  similarity: number;
}

export interface AskResponse {
  answer: string;
  citations: CitationChunk[];
  grounded: boolean;
}

export interface BackendBookStructure {
  book_id: string;
  subject_name: string;
  grade: string;
  board: string;
  doc_type: string;
  total_pages: number;
  status: string;
  detected_chapters: DetectedChapter[];
  chapters: BackendChapterRaw[];
}

export interface BackendChapterRaw {
  id: string;
  number: number;
  title: string;
  subtitle?: string;
  page_range?: string;
  accent_bg?: string;
  accent_fill?: string;
  topics?: {
    id: string;
    number: string;
    title: string;
    page_range?: string;
    read_minutes?: number;
    summary: string;
    blocks?: {
      id: string;
      heading?: string;
      text: string;
      analogy: string;
      derivation_steps?: string[];
      callout?: AdaptiveBlock["callout"];
      table?: AdaptiveBlock["table"];
    }[];
    diagrams?: {
      figure_code: string;
      caption: string;
      description: string;
      labels?: string[];
    }[];
    solved_examples?: {
      id: string;
      title: string;
      problem: string;
      given: string[];
      formula: string;
      steps: string[];
      answer: string;
      marking_breakdown?: {
        given: string;
        formula: string;
        substitution: string;
        final_answer: string;
      };
    }[];
  }[];
  glossary?: {
    key: string;
    word: string;
    phonetic: string;
    plain_meaning: string;
    textbook_definition?: string;
    mental_picture: string;
    pronunciation_hint?: string;
  }[];
  formulas?: {
    name: string;
    formula: string;
    si_unit: string;
    symbols: string;
  }[];
  exercises?: {
    id: string;
    chapter_id: string;
    topic_id: string;
    exam_year: string;
    marks: 1 | 2 | 3 | 5;
    question_type: PyqItem["questionType"];
    question: string;
    structured_answer: { point: string; mark_allocation: string }[];
    source: string;
  }[];
  pyqs?: {
    id: string;
    chapter_id: string;
    topic_id: string;
    exam_year: string;
    marks: 1 | 2 | 3 | 5;
    question_type: PyqItem["questionType"];
    question: string;
    structured_answer: { point: string; mark_allocation: string }[];
    source: string;
  }[];
  lmr?: string[];
  audio_summary?: string;
  quiz?: {
    id: string;
    topic_id: string;
    question: string;
    options: string[];
    correct_index: number;
    explanation: string;
    tricky_words?: string[];
  }[];
}

export async function listUploadedBooks(): Promise<BookSummaryItem[]> {
  const res = await fetch(`${BACKEND_URL}/api/textbook/list`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to fetch uploaded textbooks.");
  return (await res.json()) as BookSummaryItem[];
}

export async function fetchBookStructure(
  bookId: string
): Promise<BackendBookStructure> {
  const res = await fetch(`${BACKEND_URL}/api/textbook/${bookId}/structure`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Textbook not found.");
  return (await res.json()) as BackendBookStructure;
}

export async function askBookTutor(
  bookId: string,
  question: string,
  chapterId?: string
): Promise<AskResponse> {
  const res = await fetch(`${BACKEND_URL}/api/textbook/${bookId}/ask`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      question,
      chapter_id: chapterId,
      dyslexia_friendly: true,
    }),
  });
  if (!res.ok) throw new Error("RAG Tutor request failed.");
  return (await res.json()) as AskResponse;
}

export function adaptGlossaryList(
  raw: BackendChapterRaw
): Record<string, TrickyWord> {
  const map: Record<string, TrickyWord> = {};
  for (const item of raw.glossary ?? []) {
    map[item.key] = {
      key: item.key,
      word: item.word,
      phonetic: item.phonetic,
      plainMeaning: item.plain_meaning,
      mentalPicture: item.mental_picture,
      pronunciationHint: item.pronunciation_hint || item.phonetic,
    };
  }
  return map;
}

export function adaptBackendChapter(raw: BackendChapterRaw): ScienceChapter {
  const topics: ScienceTopic[] = (raw.topics ?? []).map((t) => ({
    id: t.id,
    number: t.number,
    title: t.title,
    readMinutes: t.read_minutes ?? 5,
    summary: t.summary,
    blocks: (t.blocks ?? []).map((b) => ({
      id: b.id,
      heading: b.heading,
      text: b.text,
      analogy: b.analogy,
      derivationSteps: b.derivation_steps,
      callout: b.callout,
      table: b.table,
    })),
    diagramType: "gravitation-apple-moon",
    diagramTitle: t.diagrams?.[0]?.figure_code
      ? `${t.diagrams[0].figure_code}: ${t.diagrams[0].caption}`
      : `${t.title} — Concept Figure`,
    diagramCaption:
      t.diagrams?.[0]?.description ||
      "Extracted from the uploaded textbook PDF.",
    simulationType: "gravity-calculator",
    simulationTitle: `${t.title} — Interactive Explorer`,
    solvedExamples: (t.solved_examples ?? []).map((ex) => ({
      id: ex.id,
      title: ex.title,
      problem: ex.problem,
      given: ex.given ?? [],
      formula: ex.formula,
      steps: ex.steps ?? [],
      answer: ex.answer,
      markingBreakdown: {
        given: ex.marking_breakdown?.given || "½ Mark",
        formula: ex.marking_breakdown?.formula || "½ Mark",
        substitution: ex.marking_breakdown?.substitution || "1 Mark",
        finalAnswer: ex.marking_breakdown?.final_answer || "1 Mark",
      },
    })),
    youtubeVideos: [
      {
        id: `${t.id}-vid-slot`,
        title: `${t.title} — Video Lecture`,
        channel: "Add Direct YouTube URL",
        duration: "Custom",
        videoId: null,
        videoUrl: null,
      },
    ],
  }));

  const combinedPyqs = [...(raw.exercises ?? []), ...(raw.pyqs ?? [])].map(
    (p): PyqItem => ({
      id: p.id,
      chapterId: p.chapter_id,
      topicId: p.topic_id,
      examYear: p.exam_year || "Textbook Exercise",
      marks: p.marks,
      questionType: p.question_type,
      question: p.question,
      structuredAnswer: (p.structured_answer ?? []).map((sa) => ({
        point: sa.point,
        markAllocation: sa.mark_allocation,
      })),
      verifiedSource:
        p.source === "official_paper"
          ? "Maharashtra SSC Board Paper"
          : "Balbharati Textbook Exercise",
    })
  );

  return {
    id: raw.id,
    number: raw.number,
    title: raw.title,
    subtitle: raw.subtitle || raw.page_range || "Uploaded Textbook Chapter",
    accentBg: raw.accent_bg || "#DCEEFB",
    accentFill: raw.accent_fill || "#74B4E6",
    topics,
    lmrNotes: raw.lmr ?? [],
    formulas: (raw.formulas ?? []).map((f) => ({
      name: f.name,
      formula: f.formula,
      siUnit: f.si_unit,
      symbols: f.symbols,
    })),
    pyqs: combinedPyqs,
    audioSummary:
      raw.audio_summary ||
      `Chapter ${raw.number}: ${raw.title} is ready for audio revision.`,
    quiz: (raw.quiz ?? []).map((q) => ({
      id: q.id,
      topicId: q.topic_id,
      question: q.question,
      options: q.options,
      correctIndex: q.correct_index,
      explanation: q.explanation,
      trickyWords: q.tricky_words ?? [],
    })),
  };
}
