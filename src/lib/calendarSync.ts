import {
  DEFAULT_SCHEDULE,
  durationMinutes,
} from "@/lib/plannerEngine";
import type { ScheduleBlock } from "@/types/planner";
import type {
  DailyPlannerSnapshot,
  DaySummary,
  DeadlineItem,
  LearningLogEntry,
  StreakDayStatus,
  StreakStats,
} from "@/types/calendar";

export const CALENDAR_LOGS_KEY = "ssc_calendar_learning_logs_v1";
export const CALENDAR_DEADLINES_KEY = "ssc_calendar_deadlines_v1";
export const CALENDAR_SNAPSHOTS_KEY = "ssc_calendar_planner_snapshots_v1";
export const CALENDAR_SEEDED_KEY = "ssc_calendar_seeded_v1";
export const CALENDAR_EVENT = "ssc-calendar-data-change";

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getTodayKey(): string {
  return toDateKey(new Date());
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(dateKey: string, delta: number): string {
  const d = parseDateKey(dateKey);
  d.setDate(d.getDate() + delta);
  return toDateKey(d);
}

export function formatReadableDate(dateKey: string): string {
  return parseDateKey(dateKey).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function buildSeedLogs(todayKey: string): LearningLogEntry[] {
  const seeds: Omit<LearningLogEntry, "id" | "date" | "timestamp">[] = [
    {
      subject: "Science And Technology 1",
      chapterTitle: "1. Gravitation",
      subTopicTitle: "Gravitation & Centripetal Force",
      minutesSpent: 35,
      source: "science_1",
      note: "Completed Guided Route Rocket Step 1 & 2",
    },
    {
      subject: "Algebra (Mathematics Part 1)",
      chapterTitle: "1. Linear Equations in Two Variables",
      subTopicTitle: "Cramer's Rule Practice Set 1.3",
      minutesSpent: 40,
      source: "study_tab",
    },
    {
      subject: "Geometry (Mathematics Part 2)",
      chapterTitle: "1. Similarity",
      subTopicTitle: "Basic Proportionality Theorem (BPT)",
      minutesSpent: 30,
      source: "study_tab",
    },
    {
      subject: "Science And Technology 1",
      chapterTitle: "1. Gravitation",
      subTopicTitle: "Kepler's Three Laws of Planetary Motion",
      minutesSpent: 45,
      source: "science_1",
    },
    {
      subject: "English (English Kumarbharati)",
      chapterTitle: "Unit 1",
      subTopicTitle: "1.1 Where the mind is without fear",
      minutesSpent: 25,
      source: "study_tab",
    },
    {
      subject: "Geography",
      chapterTitle: "2. Location and Extent",
      subTopicTitle: "India vs Brazil Map Comparison",
      minutesSpent: 30,
      source: "planner_block",
    },
    {
      subject: "Science And Technology 1",
      chapterTitle: "2. Periodic Classification of Elements",
      subTopicTitle: "Dobereiner's Triads & Newlands' Octaves",
      minutesSpent: 35,
      source: "science_1",
      note: "Reviewed tricky words & atomic mass triads",
    },
  ];

  return seeds.map((item, idx) => {
    const dayOffset = -(seeds.length - 1 - idx);
    const dateKey = addDays(todayKey, dayOffset);
    return {
      ...item,
      id: `seed-log-${idx + 1}`,
      date: dateKey,
      timestamp: `${dateKey}T17:30:00.000Z`,
    };
  });
}

export function buildSeedDeadlines(todayKey: string): DeadlineItem[] {
  return [
    {
      id: "seed-dl-1",
      title: "Assignment: Quadratic Equations (Practice Set 2.2)",
      type: "assignment",
      subject: "Algebra (Part 1)",
      dueDate: addDays(todayKey, 1),
      dueTime: "18:00",
      priority: "medium",
      completed: false,
      notes: "Solve Q1 to Q6 by factorization method.",
    },
    {
      id: "seed-dl-2",
      title: "Unit Test: Gravitation & Periodic Classification",
      type: "test",
      subject: "Science And Technology 1",
      dueDate: addDays(todayKey, 3),
      dueTime: "10:00",
      priority: "high",
      completed: false,
      notes: "Revise Kepler's Laws, escape velocity & modern periodic trends.",
    },
    {
      id: "seed-dl-3",
      title: "English Appreciation: Where the mind is without fear",
      type: "assignment",
      subject: "English",
      dueDate: todayKey,
      dueTime: "20:00",
      priority: "low",
      completed: false,
      notes: "Write 5-point poem appreciation.",
    },
  ];
}

export function ensureSeededCalendarData(todayKey: string): void {
  if (typeof window === "undefined") return;
  try {
    if (window.localStorage.getItem(CALENDAR_SEEDED_KEY)) return;
    if (!window.localStorage.getItem(CALENDAR_LOGS_KEY)) {
      window.localStorage.setItem(
        CALENDAR_LOGS_KEY,
        JSON.stringify(buildSeedLogs(todayKey))
      );
    }
    if (!window.localStorage.getItem(CALENDAR_DEADLINES_KEY)) {
      window.localStorage.setItem(
        CALENDAR_DEADLINES_KEY,
        JSON.stringify(buildSeedDeadlines(todayKey))
      );
    }
    window.localStorage.setItem(CALENDAR_SEEDED_KEY, "1");
  } catch {
    // Ignore storage errors
  }
}

export function logLearningActivity(
  entry: Omit<LearningLogEntry, "id" | "date" | "timestamp"> & {
    date?: string;
  }
): void {
  if (typeof window === "undefined") return;
  const dateKey = entry.date || getTodayKey();
  ensureSeededCalendarData(getTodayKey());

  const newEntry: LearningLogEntry = {
    ...entry,
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    date: dateKey,
    timestamp: new Date().toISOString(),
  };

  try {
    const raw = window.localStorage.getItem(CALENDAR_LOGS_KEY);
    const current: LearningLogEntry[] = raw ? JSON.parse(raw) : [];
    const next = [newEntry, ...current];
    window.localStorage.setItem(CALENDAR_LOGS_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(CALENDAR_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export function getActiveDatesSet(
  logs: LearningLogEntry[],
  snapshots: Record<string, DailyPlannerSnapshot>
): Set<string> {
  const active = new Set<string>();
  for (const log of logs) {
    active.add(log.date);
  }
  for (const [dateKey, snap] of Object.entries(snapshots)) {
    if (snap.completedBlockIds.length > 0) {
      active.add(dateKey);
    }
  }
  return active;
}

export function calculateStreak(
  logs: LearningLogEntry[],
  snapshots: Record<string, DailyPlannerSnapshot>,
  todayKey: string = getTodayKey()
): StreakStats {
  const activeDates = getActiveDatesSet(logs, snapshots);
  const activeToday = activeDates.has(todayKey);

  // Current streak: count backwards from today (or yesterday if today not logged yet)
  let currentStreak = 0;
  let cursor = activeToday ? todayKey : addDays(todayKey, -1);
  while (activeDates.has(cursor)) {
    currentStreak += 1;
    cursor = addDays(cursor, -1);
  }

  // Longest streak across all active dates
  const sortedDates = Array.from(activeDates).sort();
  let longestStreak = currentStreak;
  let run = 0;
  let prev: string | null = null;
  for (const d of sortedDates) {
    if (prev && addDays(prev, 1) === d) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longestStreak) longestStreak = run;
    prev = d;
  }

  const weekdayLabels = ["S", "M", "T", "W", "T", "F", "S"];
  const last7Days: StreakDayStatus[] = [];
  for (let offset = -6; offset <= 0; offset++) {
    const dKey = addDays(todayKey, offset);
    const dayIdx = parseDateKey(dKey).getDay();
    last7Days.push({
      date: dKey,
      label: weekdayLabels[dayIdx],
      active: activeDates.has(dKey),
    });
  }

  return {
    currentStreak,
    longestStreak,
    activeToday,
    last7Days,
  };
}

export function getBlocksForDate(
  dateKey: string,
  snapshots: Record<string, DailyPlannerSnapshot>,
  baseSchedule: ScheduleBlock[] = DEFAULT_SCHEDULE
): ScheduleBlock[] {
  const snap = snapshots[dateKey];
  if (!snap) {
    return baseSchedule.map((b) => ({ ...b, done: false }));
  }

  const doneSet = new Set(snap.completedBlockIds);
  const baseWithDone = baseSchedule.map((b) => ({
    ...b,
    done: doneSet.has(b.id),
  }));
  const customWithDone = (snap.customBlocks || []).map((b) => ({
    ...b,
    done: doneSet.has(b.id) || Boolean(b.done),
  }));

  return [...baseWithDone, ...customWithDone].sort((a, b) =>
    a.start.localeCompare(b.start)
  );
}

export function getDaySummary(
  dateKey: string,
  logs: LearningLogEntry[],
  snapshots: Record<string, DailyPlannerSnapshot>,
  baseSchedule: ScheduleBlock[] = DEFAULT_SCHEDULE
): DaySummary {
  const dayLogs = logs.filter((l) => l.date === dateKey);
  const blocks = getBlocksForDate(dateKey, snapshots, baseSchedule);

  const completedStudyBlockMinutes = blocks
    .filter((b) => b.done && (b.category === "Study" || b.category === "Tuition"))
    .reduce((sum, b) => sum + durationMinutes(b.start, b.end), 0);

  const loggedMinutes = dayLogs.reduce(
    (sum, l) => sum + (l.minutesSpent ?? 20),
    0
  );

  const studyMinutes = Math.max(completedStudyBlockMinutes, loggedMinutes);

  const uniqueChapters = new Set(
    dayLogs.map((l) => `${l.subject}::${l.chapterTitle}`)
  );
  const completedBlocks = blocks.filter((b) => b.done).length;
  const totalBlocks = blocks.length;
  const plannerAdherence = totalBlocks
    ? Math.round((completedBlocks / totalBlocks) * 100)
    : 0;

  return {
    studyMinutes,
    topicsMastered: uniqueChapters.size,
    subTopicsDone: dayLogs.length,
    plannerAdherence,
    completedBlocks,
    totalBlocks,
  };
}
