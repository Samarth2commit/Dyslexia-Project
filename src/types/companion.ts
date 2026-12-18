export type MascotMood =
  | "idle"
  | "listening"
  | "thinking"
  | "explaining"
  | "celebrating"
  | "encouraging";

export type CompanionScope = "topic" | "chapter" | "all_books";
export type CompanionMode = "simple" | "in_depth";

export interface Citation {
  book: string;
  chapter: number;
  page: number;
  section: string;
  href?: string;
}

export interface FormulaBlock {
  equation: string;
  meaning: string;
}

export interface CompanionMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  analogy?: string;
  formulaBlock?: FormulaBlock | null;
  citations?: Citation[];
  followUpQuestions?: string[];
  offlineFallback?: boolean;
  rating?: "up" | "down";
  timestamp: string;
}

export interface CompanionContext {
  pathname: string;
  bookId: string;
  subjectName: string;
  chapterNumber?: number;
  chapterTitle?: string;
  topicId?: string;
  topicTitle?: string;
}
