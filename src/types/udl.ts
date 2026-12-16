export type ReaderFont = "lexend" | "atkinson" | "jakarta" | "opendyslexic-style";
export type ReaderTint = "rise-dark" | "warm-cream" | "soft-mint" | "pale-sky";
export type Modality = "visual" | "audio" | "analogy";
export type MasteryStatus = "exam-ready" | "recovering" | "exploring" | "gap-detected";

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
  syllables: string;
  simpleDefinition: string;
  analogy: string;
  visualType: "membrane" | "battery" | "catalyst" | "sunlight" | "gradient";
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
  plainSummary: string;
  analogySummary: string;
  audioSummaryScript: string;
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
  rawTranscriptOrBlocks: string;
  detectedValidPoints: string[];
  missingKeywords: string[];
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
