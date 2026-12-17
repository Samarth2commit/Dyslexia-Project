export type ReaderFont = "lexend" | "atkinson" | "jakarta" | "opendyslexic-style";
export type ReaderTint = "rise-dark" | "warm-cream" | "soft-mint" | "pale-sky";
export type Modality = "visual" | "audio" | "analogy";
export type MasteryStatus = "exam-ready" | "recovering" | "exploring" | "gap-detected";
export type RecommendedFormat = "visual_first" | "audio_first" | "balanced";
export type VisualSource = "online_image" | "mermaid_fallback";

export interface ReaderPreferences {
  font: ReaderFont;
  tint: ReaderTint;
  fontSize: number; // px, e.g. 17 - 22
  lineHeight: number; // e.g. 1.6 - 2.2
  letterSpacing: number; // em, e.g. 0.01 - 0.08
  readingRuler: boolean;
}

export interface Student {
  id: string;
  name: string;
  readerPreferences: ReaderPreferences;
  preferredModality: Modality;
  activeDaysCount: number;
  graceDaysRemaining: number;
}

export interface GlossaryTerm {
  id: string;
  conceptId: string;
  word: string;
  displayLabel?: string;
  syllables: string;
  simpleDefinition: string;
  analogy: string;
  visualType: "membrane" | "battery" | "catalyst" | "sunlight" | "gradient";
  visualUrl?: string;
  audioUrl?: string;
  learnMoreUrl?: string;
  interactiveModelId?: string;
  isFallback?: boolean;
}

export interface VisualSlide {
  step: number;
  title: string;
  caption: string;
  analogy: string;
  imageUrl: string;
}

export interface RelatedVideo {
  title: string;
  channel: string;
  url: string;
  embedUrl: string;
  duration: string;
}

export interface AnimationStep {
  step: number;
  nodeId: string;
  title: string;
  caption: string;
  analogy: string;
}

export interface OnlineVisualReference {
  title: string;
  source: string;
  url: string;
  previewImageUrl: string;
  isFallback: boolean;
}

export interface MicroCard {
  id: string;
  stepLabel: string;
  title: string;
  plainMeaning: string;
  analogyLine: string;
  trickyWords: string[]; // matches GlossaryTerm.word (case-insensitive)
  visualDiagramType: "glycolysis" | "mitochondria" | "atp-cycle" | "enzyme-lock" | "osmosis-flow";
}

export interface ConceptNode {
  id: string;
  title: string;
  subject: string;
  unit?: string;
  plainSummary: string;
  analogySummary: string;
  audioSummaryScript: string;
  audioSummaryUrl?: string;
  visualDiagramUrl?: string;
  recommendedFormat?: RecommendedFormat;
  autoAnimateDiagram?: boolean;
  visualSource?: VisualSource;
  mermaidCode?: string;
  animationSteps?: AnimationStep[];
  visualSlides?: VisualSlide[];
  relatedVideos?: RelatedVideo[];
  onlineVisualReference?: OnlineVisualReference | null;
  prerequisiteIds: string[];
  microCards: MicroCard[];
  examPrompt: string;
  expectedKeywords: string[];
  visualBlocks: {
    id: string;
    label: string;
    role: "Trigger" | "Process" | "Mechanism" | "Outcome";
    sentenceFragment: string;
  }[];
  vivaQuestion: string;
  vivaHint: string;
  position: { x: number; y: number }; // percentage for graph layout
}

export interface MasteryState {
  studentId: string;
  conceptId: string;
  status: MasteryStatus;
  visualAffinity: number; // 0 to 1
  audioAffinity: number; // 0 to 1
  analogyAffinity: number; // 0 to 1
  recoveryCount: number;
  wordLookups: number;
}

export interface ExamPracticeAttempt {
  id: string;
  studentId: string;
  conceptId: string;
  inputMode: "voice-brain-dump" | "visual-blocks" | "viva-sim";
  modalityUsed?: "visual" | "audio" | "text";
  verdict?: "Correct" | "Partially Correct" | "Needs Review";
  rawTranscriptOrBlocks: string;
  detectedValidPoints: string[];
  wrongOrMissingPoints?: string[];
  missingKeywords: string[];
  prerequisiteLinks?: { concept_id: string; title: string; reason?: string }[];
  encouragingFeedback?: string;
  milestoneUnlocked?: string;
  structuredExamAnswer: {
    step1Define: string;
    step2Mechanism: string;
    step3ExampleOrLink: string;
    step4Conclusion: string;
  };
  createdAt: string;
}

export interface GrowthMilestone {
  id: string;
  studentId: string;
  badgeType: "recovery" | "effort" | "bridge" | "calm-focus";
  title: string;
  reflectionNote: string;
  unlockedAt: string;
}

export interface CoStudyPeer {
  id: string;
  alias: string;
  focusTopic: string;
  status: "reading" | "listening" | "building-blocks";
  minutesQuiet: number;
}

// --- Backend REST API DTOs ---

export interface ApiConceptChunk {
  id: string;
  text: string;
  audio_cue?: string;
}

export interface ApiConcept {
  id: string;
  title: string;
  subject?: string;
  unit?: string;
  summary: string;
  visual_diagram_url: string;
  audio_summary_url: string;
  prerequisite_ids: string[];
  recommended_format: RecommendedFormat;
  auto_animate_diagram?: boolean;
  visual_source?: VisualSource;
  mermaid_code?: string;
  animation_steps?: {
    step: number;
    node_id: string;
    title: string;
    caption: string;
    analogy: string;
  }[];
  online_visual_reference?: {
    title: string;
    source: string;
    url: string;
    preview_image_url: string;
    is_fallback: boolean;
  } | null;
  chunks: ApiConceptChunk[];
  visual_slides?: {
    step: number;
    title: string;
    caption: string;
    analogy: string;
    image_url: string;
  }[];
  related_videos?: {
    title: string;
    channel: string;
    url: string;
    embed_url: string;
    duration: string;
  }[];
}

export interface ApiGlossaryTerm {
  word: string;
  display_label: string;
  simple_meaning: string;
  visual_url: string;
  audio_url: string;
  pronunciation_hint: string;
  learn_more_url?: string;
  interactive_model_id?: string;
  concept_id?: string | null;
  is_fallback?: boolean;
}

export interface ApiSignalResponse {
  ok: boolean;
  updated_mastery: {
    student_id: string;
    concept_id: string;
    status: "exploring" | "connecting" | "exam_ready";
    confidence_score: number;
    signal_count: number;
    visual_affinity: number;
    audio_affinity: number;
  };
  recommended_next_format: RecommendedFormat;
}

export interface ApiUnderstandingGraph {
  student_id: string;
  preferred_mode: string;
  nodes: {
    id: string;
    title: string;
    mastery_status: "exploring" | "connecting" | "exam_ready";
    confidence_score: number;
    recommended_format: RecommendedFormat;
    signal_count: number;
    prerequisite_ids: string[];
  }[];
  edges: {
    source: string;
    target: string;
    relation: string;
  }[];
  personal_growth_milestones: {
    grace_days: number;
    recovery_badges: string[];
    what_improved: string[];
    unlocked_badges: string[];
  };
  quiet_co_study_summary: {
    active_peers_nearby: number;
    shared_calm_minutes_today: number;
    session_mode: string;
    gentle_note: string;
  };
}

export interface ApiExamEvaluateResponse {
  verdict: "Correct" | "Partially Correct" | "Needs Review";
  what_you_got_right: string[];
  what_was_wrong_or_missing: string[];
  gentle_missing_keywords: string[];
  prerequisite_concepts_to_relearn: {
    concept_id: string;
    title: string;
    reason?: string;
  }[];
  four_step_exam_answer: {
    "1_definition": string;
    "2_diagram_cue": string;
    "3_working_steps": string;
    "4_conclusion": string;
  };
  encouraging_feedback: string;
  milestone_unlocked: string;
  modality_used?: "visual" | "audio" | "text";
}

export interface ApiTTSResponse {
  ok: boolean;
  clean_text: string;
  segments: string[];
  speech_rate: number;
  pronunciation_hint: string;
  audio_url: string;
  tts_mode: string;
}

// --- Platform Types: Syllabus, Onboarding, Calendar, Wellbeing, Focus Notes, Gamification ---

export interface SyllabusTopic {
  id: string;
  title: string;
  summary: string;
  prerequisites: string[];
  estimated_minutes: number;
}

export interface SyllabusUnit {
  id: string;
  title: string;
  topics: SyllabusTopic[];
}

export interface SyllabusSubject {
  id: string;
  name: string;
  color: string;
  units: SyllabusUnit[];
}

export interface SyllabusData {
  board_name: string;
  subjects: SyllabusSubject[];
}

export interface ExamDateEntry {
  subject: string;
  date: string;
}

export interface OnboardingProfile {
  student_id: string;
  display_name: string;
  board_class: string;
  exam_dates: ExamDateEntry[];
  learning_style: "visual" | "audio" | "text";
  daily_goal_minutes: number;
  onboarding_completed: boolean;
  current_mood: "rough" | "low" | "okay" | "good" | "great";
  syllabus: SyllabusData;
}

export interface FlashcardItem {
  front: string;
  back: string;
}

export interface CalendarPlanEntry {
  id: string;
  plan_date: string;
  topic_id: string;
  topic_title: string;
  subject: string;
  duration_minutes: number;
  mode: "standard" | "fast_track";
  completed: boolean;
  is_exam_day: boolean;
  flashcards: FlashcardItem[];
}

export interface RescuePlanResponse {
  ok: boolean;
  message: string;
  fast_track_count: number;
  grace_day_activated: boolean;
  updated_plans: CalendarPlanEntry[];
}

export interface WellbeingResponse {
  ok: boolean;
  mood: string;
  energy_level: number;
  adaptation_applied: string;
  suggest_breathing: boolean;
  shorter_chunks: boolean;
  calmer_spacing: boolean;
}

export interface FocusNote {
  id: string;
  student_id: string;
  title: string;
  description: string;
  color: string;
  linked_topic: string;
  completed: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface GamificationSummary {
  student_id: string;
  active_streak: number;
  streak_freezes: number;
  grace_days: number;
  mascot_state: "happy" | "gentle";
  total_learning_hours: number;
  total_learning_minutes: number;
  unlocked_badges: string[];
  recovery_badges: string[];
  modality_breakdown: {
    visual: number;
    audio: number;
    text: number;
  };
  heatmap: {
    date: string;
    minutes: number;
    level: 0 | 1 | 2 | 3;
  }[];
}
