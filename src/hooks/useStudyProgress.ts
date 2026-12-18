"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { getSubjectChapters, SSC_SUBJECTS, Subject } from "@/data/ssc-syllabus";
import { logLearningActivity } from "@/lib/calendarSync";
import { fetchBackendProgress, syncBackendChapter } from "@/lib/platform-api";

let hasHydratedStudyProgress = false;

const STORAGE_KEY = "ssc_10th_completed_chapters_v1";
const PROGRESS_EVENT = "ssc-study-progress-change";

// Sensible starter progress so first-time visitors see meaningful progress bars
const DEFAULT_COMPLETED_CHAPTERS: string[] = [
  "alg-1",
  "alg-2",
  "geo-1",
  "geo-2",
  "geo-3",
  "eng-1-1",
  "eng-1-2",
  "eng-1-3",
  "eng-2-1",
  "geog-1",
  "geog-2",
  "sci1-1",
  "sci1-2",
  "sci1-3",
  "sci2-1",
  "sci2-2",
];

const DEFAULT_SNAPSHOT = JSON.stringify(DEFAULT_COMPLETED_CHAPTERS);

function subscribe(callback: () => void) {
  const handleStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === STORAGE_KEY) {
      callback();
    }
  };
  window.addEventListener("storage", handleStorage);
  window.addEventListener(PROGRESS_EVENT, callback);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(PROGRESS_EVENT, callback);
  };
}

function getSnapshot(): string {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== null) {
      return raw;
    }
    window.localStorage.setItem(STORAGE_KEY, DEFAULT_SNAPSHOT);
    return DEFAULT_SNAPSHOT;
  } catch {
    return DEFAULT_SNAPSHOT;
  }
}

function getServerSnapshot(): string {
  return DEFAULT_SNAPSHOT;
}

function parseCompletedIds(raw: string): string[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.every((item) => typeof item === "string")) {
      return parsed;
    }
  } catch {
    // Fallback to default snapshot if malformed
  }
  return DEFAULT_COMPLETED_CHAPTERS;
}

export function useStudyProgress() {
  const rawSnapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );
  const completedIds = parseCompletedIds(rawSnapshot);

  useEffect(() => {
    if (hasHydratedStudyProgress) return;
    hasHydratedStudyProgress = true;
    fetchBackendProgress()
      .then((prog) => {
        if (!prog.completed_chapters || prog.completed_chapters.length === 0) return;
        try {
          window.localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(Array.from(new Set(prog.completed_chapters)))
          );
          window.dispatchEvent(new Event(PROGRESS_EVENT));
        } catch {
          // Ignore storage errors
        }
      })
      .catch(() => {
        // Backend offline; keep localStorage fallback
      });
  }, []);

  const toggleChapter = useCallback((chapterId: string) => {
    const current = parseCompletedIds(getSnapshot());
    const exists = current.includes(chapterId);
    const next = exists
      ? current.filter((id) => id !== chapterId)
      : [...current, chapterId];

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(PROGRESS_EVENT));
      syncBackendChapter(chapterId, !exists).catch(() => {});
      if (!exists) {
        for (const subj of SSC_SUBJECTS) {
          const match = getSubjectChapters(subj).find((c) => c.id === chapterId);
          if (match) {
            logLearningActivity({
              subject: subj.name,
              chapterTitle: `${match.number}. ${match.title}`,
              subTopicTitle: match.title,
              minutesSpent: 30,
              source: "study_tab",
            });
            break;
          }
        }
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, []);

  const isChapterCompleted = useCallback(
    (chapterId: string) => completedIds.includes(chapterId),
    [completedIds]
  );

  const getSubjectProgress = useCallback(
    (subject: Subject) => {
      const chapters = getSubjectChapters(subject);
      const totalCount = chapters.length;
      if (totalCount === 0) {
        return { completedCount: 0, totalCount: 0, percentage: 0 };
      }
      const completedCount = chapters.filter((ch) =>
        completedIds.includes(ch.id)
      ).length;
      const percentage = Math.round((completedCount / totalCount) * 100);
      return { completedCount, totalCount, percentage };
    },
    [completedIds]
  );

  return {
    completedIds,
    toggleChapter,
    isChapterCompleted,
    getSubjectProgress,
  };
}
