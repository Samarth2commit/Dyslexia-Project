import type { ScheduleBlock } from "@/types/planner";

export type LearningSource =
  | "study_tab"
  | "science_1"
  | "science_2"
  | "planner_block"
  | "manual";

export interface LearningLogEntry {
  id: string;
  date: string; // "YYYY-MM-DD"
  timestamp: string; // ISO string
  subject: string; // e.g., "Science And Technology 1"
  chapterTitle: string; // e.g., "1. Gravitation"
  subTopicTitle: string; // e.g., "Kepler's Laws"
  minutesSpent?: number;
  source: LearningSource;
  note?: string;
}

export interface DeadlineItem {
  id: string;
  title: string; // e.g., "Unit Test: Gravitation & Heat"
  type: "test" | "assignment";
  subject: string;
  dueDate: string; // "YYYY-MM-DD"
  dueTime?: string; // "11:00"
  priority: "low" | "medium" | "high";
  completed: boolean;
  notes?: string;
}

export interface DailyPlannerSnapshot {
  date: string; // "YYYY-MM-DD"
  completedBlockIds: string[];
  customBlocks: ScheduleBlock[];
}

export interface StreakDayStatus {
  date: string;
  label: string; // M, T, W, T, F, S, S
  active: boolean;
}

export interface StreakStats {
  currentStreak: number;
  longestStreak: number;
  activeToday: boolean;
  last7Days: StreakDayStatus[];
}

export interface DaySummary {
  studyMinutes: number;
  topicsMastered: number;
  subTopicsDone: number;
  plannerAdherence: number;
  completedBlocks: number;
  totalBlocks: number;
}
