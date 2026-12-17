import {
  ApiConcept,
  ApiExamEvaluateResponse,
  ApiGlossaryTerm,
  ApiSignalResponse,
  ApiTTSResponse,
  ApiUnderstandingGraph,
  CalendarPlanEntry,
  ConceptNode,
  FocusNote,
  GamificationSummary,
  GlossaryTerm,
  MasteryState,
  MasteryStatus,
  OnboardingProfile,
  RescuePlanResponse,
  SyllabusData,
  WellbeingResponse,
} from "@/types/udl";

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`API ${res.status}: ${text || res.statusText}`);
  }
  return (await res.json()) as T;
}

export async function fetchConcepts(
  studentId: string,
  topicQuery?: string
): Promise<ApiConcept[]> {
  const params = new URLSearchParams({ student_id: studentId });
  if (topicQuery && topicQuery.trim()) {
    params.set("topic_query", topicQuery.trim());
  }
  return apiRequest<ApiConcept[]>(`/api/concepts?${params.toString()}`);
}

export async function fetchGlossaryTerm(word: string): Promise<ApiGlossaryTerm> {
  return apiRequest<ApiGlossaryTerm>(`/api/glossary/${encodeURIComponent(word)}`);
}

export async function postSignal(payload: {
  student_id: string;
  concept_id: string;
  signal_type: string;
  word?: string;
  dwell_ms?: number;
}): Promise<ApiSignalResponse> {
  return apiRequest<ApiSignalResponse>("/api/signals", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchUnderstandingGraph(
  studentId: string
): Promise<ApiUnderstandingGraph> {
  return apiRequest<ApiUnderstandingGraph>(
    `/api/understanding-graph/${encodeURIComponent(studentId)}`
  );
}

export async function postExamEvaluate(payload: {
  student_id: string;
  concept_id: string;
  concept_title?: string;
  concept_summary?: string;
  transcript: string;
  ordered_blocks: string[];
  input_mode: "voice" | "blocks" | "mixed";
  modality_used?: "visual" | "audio" | "text";
}): Promise<ApiExamEvaluateResponse> {
  return apiRequest<ApiExamEvaluateResponse>("/api/exam-bridge/evaluate", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function ingestNotesOrPdf(payload: {
  studentId: string;
  title: string;
  notesText?: string;
  file?: File | null;
}): Promise<ApiConcept> {
  const form = new FormData();
  form.append("student_id", payload.studentId);
  form.append("title", payload.title);
  form.append("notes_text", payload.notesText || "");
  if (payload.file) {
    form.append("file", payload.file);
  }
  const res = await fetch(`${API_BASE_URL}/api/concepts/ingest-notes`, {
    method: "POST",
    body: form,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`API ${res.status}: ${text || res.statusText}`);
  }
  return (await res.json()) as ApiConcept;
}

export async function fetchOnboarding(studentId: string): Promise<OnboardingProfile> {
  return apiRequest<OnboardingProfile>(`/api/onboarding/${encodeURIComponent(studentId)}`);
}

export async function saveOnboarding(payload: {
  student_id: string;
  display_name: string;
  board_class: string;
  preset: "maharashtra_ssc_10" | "custom";
  custom_topics: string[];
  exam_dates: { subject: string; date: string }[];
  learning_style: "visual" | "audio" | "text";
  daily_goal_minutes: number;
}): Promise<OnboardingProfile> {
  return apiRequest<OnboardingProfile>("/api/onboarding", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function uploadSyllabusPdf(payload: {
  studentId: string;
  boardName: string;
  file: File;
}): Promise<{ ok: boolean; syllabus: SyllabusData }> {
  const form = new FormData();
  form.append("student_id", payload.studentId);
  form.append("board_name", payload.boardName);
  form.append("file", payload.file);
  const res = await fetch(`${API_BASE_URL}/api/syllabus/upload-pdf`, {
    method: "POST",
    body: form,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`API ${res.status}: ${text || res.statusText}`);
  }
  return (await res.json()) as { ok: boolean; syllabus: SyllabusData };
}

export async function fetchCalendar(
  studentId: string
): Promise<{ student_id: string; plans: CalendarPlanEntry[] }> {
  return apiRequest<{ student_id: string; plans: CalendarPlanEntry[] }>(
    `/api/calendar/${encodeURIComponent(studentId)}`
  );
}

export async function toggleCalendarPlan(
  studentId: string,
  planId: string
): Promise<{ ok: boolean; plans: CalendarPlanEntry[] }> {
  return apiRequest<{ ok: boolean; plans: CalendarPlanEntry[] }>(
    `/api/calendar/${encodeURIComponent(studentId)}/toggle/${encodeURIComponent(planId)}`,
    { method: "POST" }
  );
}

export async function postRescuePlan(
  studentId: string,
  payload: { exam_date?: string; remaining_topics?: string[]; hours_available_per_day?: number }
): Promise<RescuePlanResponse> {
  return apiRequest<RescuePlanResponse>(
    `/api/calendar/${encodeURIComponent(studentId)}/rescue`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}

export async function postWellbeing(
  studentId: string,
  payload: { mood: "rough" | "low" | "okay" | "good" | "great"; energy_level: number }
): Promise<WellbeingResponse> {
  return apiRequest<WellbeingResponse>(
    `/api/wellbeing/${encodeURIComponent(studentId)}`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}

export async function fetchNotes(
  studentId: string
): Promise<{ student_id: string; notes: FocusNote[] }> {
  return apiRequest<{ student_id: string; notes: FocusNote[] }>(
    `/api/notes/${encodeURIComponent(studentId)}`
  );
}

export async function saveNote(
  studentId: string,
  note: FocusNote
): Promise<{ ok: boolean; notes: FocusNote[] }> {
  return apiRequest<{ ok: boolean; notes: FocusNote[] }>(
    `/api/notes/${encodeURIComponent(studentId)}`,
    {
      method: "POST",
      body: JSON.stringify(note),
    }
  );
}

export async function deleteNoteApi(
  studentId: string,
  noteId: string
): Promise<{ ok: boolean; notes: FocusNote[] }> {
  return apiRequest<{ ok: boolean; notes: FocusNote[] }>(
    `/api/notes/${encodeURIComponent(studentId)}/${encodeURIComponent(noteId)}`,
    { method: "DELETE" }
  );
}

export async function fetchGamification(studentId: string): Promise<GamificationSummary> {
  return apiRequest<GamificationSummary>(
    `/api/gamification/${encodeURIComponent(studentId)}`
  );
}

export async function logStudySession(
  studentId: string,
  payload: { minutes: number; modality: "visual" | "audio" | "text"; topic_id?: string }
): Promise<GamificationSummary> {
  return apiRequest<GamificationSummary>(
    `/api/gamification/${encodeURIComponent(studentId)}/session`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}

export async function postTTS(payload: {
  text?: string;
  concept_id?: string;
  word?: string;
  rate?: number;
}): Promise<ApiTTSResponse> {
  return apiRequest<ApiTTSResponse>("/api/tts", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// --- Mapping helpers between Backend DTOs and UI models ---

function extractTrickyWords(rawText: string): { cleanText: string; trickyWords: string[] } {
  const trickyWords: string[] = [];
  const cleanText = rawText.replace(/\[\[([^\]]+)\]\]/g, (_, token: string) => {
    const readable = token.replace(/_/g, " ");
    if (!trickyWords.includes(readable)) {
      trickyWords.push(readable);
    }
    return readable;
  });
  return { cleanText, trickyWords };
}

const DEFAULT_POSITIONS = [
  { x: 12, y: 32 },
  { x: 52, y: 24 },
  { x: 52, y: 70 },
  { x: 24, y: 72 },
];

export function mapApiConceptToNode(api: ApiConcept, index: number): ConceptNode {
  const microCards = api.chunks.map((chunk, idx) => {
    const { cleanText, trickyWords } = extractTrickyWords(chunk.text);
    const slide = api.visual_slides?.[idx];
    return {
      id: chunk.id,
      stepLabel: `Step ${idx + 1}`,
      title: slide?.title ?? `${api.title} · Part ${idx + 1}`,
      plainMeaning: cleanText,
      analogyLine:
        slide?.analogy ??
        chunk.audio_cue ??
        "Picture this one small step at a time.",
      trickyWords,
      visualDiagramType: "glycolysis" as const,
    };
  });

  const allKeywords = Array.from(
    new Set(microCards.flatMap((m) => m.trickyWords))
  );

  const visualBlocks = (api.animation_steps?.length
    ? api.animation_steps.map((st, idx) => ({
        id: `blk-${api.id}-${idx + 1}`,
        label: st.title,
        role: (["Trigger", "Process", "Mechanism", "Outcome"] as const)[idx % 4],
        sentenceFragment: st.caption,
      }))
    : microCards.map((m, idx) => ({
        id: `blk-${api.id}-${idx + 1}`,
        label: m.title,
        role: (["Trigger", "Process", "Mechanism", "Outcome"] as const)[idx % 4],
        sentenceFragment: m.plainMeaning,
      })));

  return {
    id: api.id,
    title: api.title,
    subject: api.subject || (api.id.startsWith("dynamic-") ? "Topic Explorer" : "Core Concept"),
    unit: api.unit || "Core Unit",
    plainSummary: api.summary,
    analogySummary:
      api.visual_slides?.[0]?.analogy ??
      api.chunks[0]?.audio_cue ??
      api.summary,
    audioSummaryScript: `${api.title}. ${api.summary}`,
    audioSummaryUrl: api.audio_summary_url || "",
    visualDiagramUrl: api.visual_diagram_url || "",
    recommendedFormat: api.recommended_format,
    autoAnimateDiagram: Boolean(api.auto_animate_diagram),
    visualSource: api.visual_source ?? (api.mermaid_code ? "mermaid_fallback" : "online_image"),
    mermaidCode: api.mermaid_code || "",
    animationSteps: (api.animation_steps ?? []).map((s) => ({
      step: s.step,
      nodeId: s.node_id,
      title: s.title,
      caption: s.caption,
      analogy: s.analogy,
    })),
    visualSlides: (api.visual_slides ?? []).map((s) => ({
      step: s.step,
      title: s.title,
      caption: s.caption,
      analogy: s.analogy,
      imageUrl: s.image_url,
    })),
    relatedVideos: (api.related_videos ?? []).map((v) => ({
      title: v.title,
      channel: v.channel,
      url: v.url,
      embedUrl: v.embed_url,
      duration: v.duration,
    })),
    onlineVisualReference: api.online_visual_reference
      ? {
          title: api.online_visual_reference.title,
          source: api.online_visual_reference.source,
          url: api.online_visual_reference.url,
          previewImageUrl: api.online_visual_reference.preview_image_url,
          isFallback: api.online_visual_reference.is_fallback,
        }
      : null,
    prerequisiteIds: api.prerequisite_ids ?? [],
    microCards,
    examPrompt: `Explain "${api.title}" in your own words or arrange the blocks in order.`,
    expectedKeywords: allKeywords.length ? allKeywords : [api.title.split(" ")[0]],
    visualBlocks,
    vivaQuestion: `In 1–2 calm sentences, how does ${api.title} work?`,
    vivaHint: api.summary,
    position: DEFAULT_POSITIONS[index % DEFAULT_POSITIONS.length],
  };
}

export function mapApiGlossaryTerm(api: ApiGlossaryTerm): GlossaryTerm {
  return {
    id: `gl-${api.word}`,
    conceptId: api.concept_id ?? "",
    word: api.display_label || api.word.replace(/_/g, " "),
    displayLabel: api.display_label,
    syllables: api.pronunciation_hint || api.word,
    simpleDefinition: api.simple_meaning,
    analogy: api.pronunciation_hint
      ? `Pronounced: ${api.pronunciation_hint}`
      : "Tap Hear Pronunciation to listen calmly.",
    visualType: "catalyst",
    visualUrl: api.visual_url,
    audioUrl: api.audio_url,
    learnMoreUrl: api.learn_more_url || "",
    interactiveModelId: api.interactive_model_id || "",
    isFallback: api.is_fallback,
  };
}

export function mapApiMasteryStatus(
  status: "exploring" | "connecting" | "exam_ready"
): MasteryStatus {
  if (status === "exam_ready") return "exam-ready";
  if (status === "connecting") return "recovering";
  return "exploring";
}

export function mapGraphToMasteryStates(
  graph: ApiUnderstandingGraph
): MasteryState[] {
  return graph.nodes.map((node) => ({
    studentId: graph.student_id,
    conceptId: node.id,
    status: mapApiMasteryStatus(node.mastery_status),
    visualAffinity:
      node.recommended_format === "visual_first"
        ? 0.78
        : node.recommended_format === "audio_first"
        ? 0.25
        : 0.5,
    audioAffinity:
      node.recommended_format === "audio_first"
        ? 0.75
        : node.recommended_format === "visual_first"
        ? 0.22
        : 0.5,
    analogyAffinity: 0.5,
    recoveryCount: node.signal_count,
    wordLookups: node.signal_count,
  }));
}
