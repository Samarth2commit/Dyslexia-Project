"use client";

import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import {
  DEFAULT_SCHEDULE,
  PLANNER_SCHEDULE_KEY,
} from "@/lib/plannerEngine";
import type { ScheduleBlock } from "@/types/planner";
import type {
  DailyPlannerSnapshot,
  DeadlineItem,
  LearningLogEntry,
} from "@/types/calendar";
import {
  addDays,
  CALENDAR_DEADLINES_KEY,
  CALENDAR_EVENT,
  CALENDAR_LOGS_KEY,
  CALENDAR_SNAPSHOTS_KEY,
  calculateStreak,
  ensureSeededCalendarData,
  getBlocksForDate,
  getTodayKey,
  logLearningActivity,
} from "@/lib/calendarSync";
import {
  createBackendDeadline,
  deleteBackendDeadline,
  fetchBackendDeadlines,
  updateBackendDeadline,
} from "@/lib/platform-api";

let hasHydratedDeadlines = false;

interface CalendarStoreSnapshot {
  logs: LearningLogEntry[];
  deadlines: DeadlineItem[];
  snapshots: Record<string, DailyPlannerSnapshot>;
  baseSchedule: ScheduleBlock[];
}

let cachedRaw = "";
let cachedParsed: CalendarStoreSnapshot = {
  logs: [],
  deadlines: [],
  snapshots: {},
  baseSchedule: DEFAULT_SCHEDULE,
};

const EMPTY_SERVER_SNAPSHOT: CalendarStoreSnapshot = {
  logs: [],
  deadlines: [],
  snapshots: {},
  baseSchedule: DEFAULT_SCHEDULE,
};

function subscribe(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(CALENDAR_EVENT, handler);
  window.addEventListener("planner-schedule-updated", handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(CALENDAR_EVENT, handler);
    window.removeEventListener("planner-schedule-updated", handler);
  };
}

function getClientSnapshot(): CalendarStoreSnapshot {
  if (typeof window === "undefined") return EMPTY_SERVER_SNAPSHOT;
  try {
    const rawLogs = window.localStorage.getItem(CALENDAR_LOGS_KEY) || "[]";
    const rawDeadlines =
      window.localStorage.getItem(CALENDAR_DEADLINES_KEY) || "[]";
    const rawSnapshots =
      window.localStorage.getItem(CALENDAR_SNAPSHOTS_KEY) || "{}";
    const rawBase =
      window.localStorage.getItem(PLANNER_SCHEDULE_KEY) || "";

    const combined = `${rawLogs}|${rawDeadlines}|${rawSnapshots}|${rawBase}`;
    if (combined === cachedRaw) return cachedParsed;

    cachedRaw = combined;
    cachedParsed = {
      logs: JSON.parse(rawLogs) as LearningLogEntry[],
      deadlines: JSON.parse(rawDeadlines) as DeadlineItem[],
      snapshots: JSON.parse(rawSnapshots) as Record<
        string,
        DailyPlannerSnapshot
      >,
      baseSchedule: rawBase
        ? (JSON.parse(rawBase) as ScheduleBlock[])
        : DEFAULT_SCHEDULE,
    };
    return cachedParsed;
  } catch {
    return EMPTY_SERVER_SNAPSHOT;
  }
}

function getServerSnapshot(): CalendarStoreSnapshot {
  return EMPTY_SERVER_SNAPSHOT;
}

function writeJson(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event(CALENDAR_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export function useCalendarData() {
  const store = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  useEffect(() => {
    ensureSeededCalendarData(getTodayKey());
    window.dispatchEvent(new Event(CALENDAR_EVENT));

    if (hasHydratedDeadlines) return;
    hasHydratedDeadlines = true;
    fetchBackendDeadlines()
      .then((remote) => {
        if (!remote || remote.length === 0) return;
        const mapped: DeadlineItem[] = remote.map((d) => ({
          id: d.id,
          title: d.title,
          type: "test",
          subject: d.subject_id,
          dueDate: d.due_date,
          priority: d.priority,
          completed: d.completed,
          notes: d.notes,
        }));
        writeJson(CALENDAR_DEADLINES_KEY, mapped);
      })
      .catch(() => {});
  }, []);

  const streak = useMemo(
    () => calculateStreak(store.logs, store.snapshots, getTodayKey()),
    [store.logs, store.snapshots]
  );

  const addManualLog = useCallback(
    (entry: Omit<LearningLogEntry, "id" | "timestamp">) => {
      logLearningActivity(entry);
    },
    []
  );

  const deleteLog = useCallback((logId: string) => {
    const current = getClientSnapshot().logs;
    writeJson(
      CALENDAR_LOGS_KEY,
      current.filter((l) => l.id !== logId)
    );
  }, []);

  const addDeadline = useCallback(
    (item: Omit<DeadlineItem, "id" | "completed">) => {
      const current = getClientSnapshot().deadlines;
      const tempId = `dl-${Date.now()}`;
      const next: DeadlineItem = {
        ...item,
        id: tempId,
        completed: false,
      };
      writeJson(CALENDAR_DEADLINES_KEY, [...current, next]);

      createBackendDeadline({
        title: item.title,
        subject_id: item.subject || "general",
        due_date: item.dueDate,
        priority: item.priority,
        notes: item.notes,
      })
        .then((created) => {
          const latest = getClientSnapshot().deadlines;
          writeJson(
            CALENDAR_DEADLINES_KEY,
            latest.map((d) => (d.id === tempId ? { ...d, id: created.id } : d))
          );
        })
        .catch(() => {});
    },
    []
  );

  const toggleDeadline = useCallback((id: string) => {
    const current = getClientSnapshot().deadlines;
    const target = current.find((d) => d.id === id);
    writeJson(
      CALENDAR_DEADLINES_KEY,
      current.map((d) => (d.id === id ? { ...d, completed: !d.completed } : d))
    );
    if (target) {
      updateBackendDeadline(id, { completed: !target.completed }).catch(() => {});
    }
  }, []);

  const deleteDeadline = useCallback((id: string) => {
    const current = getClientSnapshot().deadlines;
    writeJson(
      CALENDAR_DEADLINES_KEY,
      current.filter((d) => d.id !== id)
    );
    deleteBackendDeadline(id).catch(() => {});
  }, []);

  const updateDayBlocks = useCallback(
    (dateKey: string, updatedBlocks: ScheduleBlock[]) => {
      const { snapshots, baseSchedule } = getClientSnapshot();
      const baseIds = new Set(baseSchedule.map((b) => b.id));
      const completedBlockIds = updatedBlocks
        .filter((b) => b.done)
        .map((b) => b.id);
      const customBlocks = updatedBlocks.filter((b) => !baseIds.has(b.id));

      // Auto-sync newly completed Study/Tuition blocks into today's Learning Log
      const prevSnap = snapshots[dateKey];
      const prevDone = new Set(prevSnap?.completedBlockIds ?? []);
      for (const b of updatedBlocks) {
        if (
          b.done &&
          !prevDone.has(b.id) &&
          (b.category === "Study" || b.category === "Tuition")
        ) {
          logLearningActivity({
            date: dateKey,
            subject: b.subject || b.category,
            chapterTitle: b.title,
            subTopicTitle: b.description || "Planned Study Block",
            minutesSpent: 45,
            source: "planner_block",
          });
        }
      }

      const nextSnapshots: Record<string, DailyPlannerSnapshot> = {
        ...snapshots,
        [dateKey]: {
          date: dateKey,
          completedBlockIds,
          customBlocks,
        },
      };
      writeJson(CALENDAR_SNAPSHOTS_KEY, nextSnapshots);
    },
    []
  );

  const resetDayBlocks = useCallback((dateKey: string) => {
    const { snapshots } = getClientSnapshot();
    const next = { ...snapshots };
    delete next[dateKey];
    writeJson(CALENDAR_SNAPSHOTS_KEY, next);
  }, []);

  const copyYesterdayBlocks = useCallback((dateKey: string) => {
    const { snapshots, baseSchedule } = getClientSnapshot();
    const yesterdayKey = addDays(dateKey, -1);
    const yesterdayBlocks = getBlocksForDate(
      yesterdayKey,
      snapshots,
      baseSchedule
    );
    const baseIds = new Set(baseSchedule.map((b) => b.id));
    const customBlocks = yesterdayBlocks
      .filter((b) => !baseIds.has(b.id))
      .map((b) => ({
        ...b,
        id: `copy-${Date.now()}-${b.id}`,
        done: false,
      }));
    const nextSnapshots: Record<string, DailyPlannerSnapshot> = {
      ...snapshots,
      [dateKey]: {
        date: dateKey,
        completedBlockIds: [],
        customBlocks,
      },
    };
    writeJson(CALENDAR_SNAPSHOTS_KEY, nextSnapshots);
  }, []);

  const addRevisionBlockForDeadline = useCallback(
    (dateKey: string, deadline: DeadlineItem) => {
      const { snapshots, baseSchedule } = getClientSnapshot();
      const existing = getBlocksForDate(dateKey, snapshots, baseSchedule);
      const newBlock: ScheduleBlock = {
        id: `rev-${deadline.id}-${Date.now()}`,
        title: `Revision: ${deadline.title}`,
        start: "19:30",
        end: "20:15",
        category: "Study",
        subject: deadline.subject,
        description: `45 min targeted prep for ${deadline.type}`,
        alarmEnabled: true,
        leadMinutes: 5,
      };
      const baseIds = new Set(baseSchedule.map((b) => b.id));
      const prevSnap = snapshots[dateKey];
      const nextCustom = [
        ...existing.filter((b) => !baseIds.has(b.id)),
        newBlock,
      ];
      writeJson(CALENDAR_SNAPSHOTS_KEY, {
        ...snapshots,
        [dateKey]: {
          date: dateKey,
          completedBlockIds: prevSnap?.completedBlockIds ?? [],
          customBlocks: nextCustom,
        },
      });
    },
    []
  );

  return {
    logs: store.logs,
    deadlines: store.deadlines,
    snapshots: store.snapshots,
    baseSchedule: store.baseSchedule,
    streak,
    addManualLog,
    deleteLog,
    addDeadline,
    toggleDeadline,
    deleteDeadline,
    updateDayBlocks,
    resetDayBlocks,
    copyYesterdayBlocks,
    addRevisionBlockForDeadline,
  };
}
