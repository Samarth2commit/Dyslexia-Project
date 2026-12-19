"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { SCIENCE2_CHAPTERS } from "@/data/science2-data";
import { logLearningActivity } from "@/lib/calendarSync";
import {
  fetchBackendProgress,
  syncBackendQuiz,
  syncBackendTopic,
} from "@/lib/platform-api";

let hasHydratedScience2 = false;

const STORAGE_KEY = "ssc_10th_science2_progress_v1";
const PROGRESS_EVENT = "ssc-science2-progress-change";

export type LearningMode = "guided" | "library";

export interface Science2ProgressState {
  completedTopicIds: string[];
  preferredMode: LearningMode;
  quizScores: Record<string, { score: number; total: number }>;
  weakTopicIds: string[];
}

const DEFAULT_STATE: Science2ProgressState = {
  completedTopicIds: [],
  preferredMode: "guided",
  quizScores: {},
  weakTopicIds: [],
};

const DEFAULT_SNAPSHOT = JSON.stringify(DEFAULT_STATE);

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

function parseState(raw: string): Science2ProgressState {
  try {
    const parsed = JSON.parse(raw) as Partial<Science2ProgressState>;
    return {
      completedTopicIds: Array.isArray(parsed.completedTopicIds)
        ? parsed.completedTopicIds.filter((x): x is string => typeof x === "string")
        : DEFAULT_STATE.completedTopicIds,
      preferredMode:
        parsed.preferredMode === "library" || parsed.preferredMode === "guided"
          ? parsed.preferredMode
          : "guided",
      quizScores:
        parsed.quizScores && typeof parsed.quizScores === "object"
          ? parsed.quizScores
          : {},
      weakTopicIds: Array.isArray(parsed.weakTopicIds)
        ? parsed.weakTopicIds.filter((x): x is string => typeof x === "string")
        : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function writeState(next: Science2ProgressState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(PROGRESS_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export function useScience2Progress() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const state = parseState(raw);

  useEffect(() => {
    if (hasHydratedScience2) return;
    hasHydratedScience2 = true;
    fetchBackendProgress()
      .then((prog) => {
        const current = parseState(getSnapshot());
        const hasRemoteTopics = prog.completed_topics && prog.completed_topics.length > 0;
        const hasRemoteQuizzes = prog.quiz_scores && Object.keys(prog.quiz_scores).length > 0;
        if (!hasRemoteTopics && !hasRemoteQuizzes) return;

        const mappedQuizzes: Record<string, { score: number; total: number }> = {
          ...current.quizScores,
        };
        for (const [cid, q] of Object.entries(prog.quiz_scores || {})) {
          mappedQuizzes[cid] = { score: q.score, total: q.total };
        }
        writeState({
          ...current,
          completedTopicIds: hasRemoteTopics
            ? Array.from(new Set(prog.completed_topics))
            : current.completedTopicIds,
          quizScores: mappedQuizzes,
        });
      })
      .catch(() => {
        // Backend offline; keep localStorage fallback
      });
  }, []);

  const toggleTopicComplete = useCallback((topicId: string) => {
    const current = parseState(getSnapshot());
    const exists = current.completedTopicIds.includes(topicId);
    const nextTopics = exists
      ? current.completedTopicIds.filter((id) => id !== topicId)
      : [...current.completedTopicIds, topicId];
    writeState({
      ...current,
      completedTopicIds: nextTopics,
      weakTopicIds: current.weakTopicIds.filter((id) => id !== topicId),
    });
    syncBackendTopic(topicId, !exists, !exists ? 10 : 0).catch(() => {});
    if (!exists) {
      for (const chap of SCIENCE2_CHAPTERS) {
        const topic = chap.topics.find((t) => t.id === topicId);
        if (topic) {
          logLearningActivity({
            subject: "Science And Technology 2",
            chapterTitle: `${chap.number}. ${chap.title}`,
            subTopicTitle: `${topic.number} ${topic.title}`,
            minutesSpent: topic.readMinutes * 4,
            source: "science_2",
          });
          break;
        }
      }
    }
  }, []);

  const markTopicComplete = useCallback((topicId: string) => {
    const current = parseState(getSnapshot());
    if (current.completedTopicIds.includes(topicId)) return;
    writeState({
      ...current,
      completedTopicIds: [...current.completedTopicIds, topicId],
      weakTopicIds: current.weakTopicIds.filter((id) => id !== topicId),
    });
    syncBackendTopic(topicId, true, 10).catch(() => {});
    for (const chap of SCIENCE2_CHAPTERS) {
      const topic = chap.topics.find((t) => t.id === topicId);
      if (topic) {
        logLearningActivity({
          subject: "Science And Technology 2",
          chapterTitle: `${chap.number}. ${chap.title}`,
          subTopicTitle: `${topic.number} ${topic.title}`,
          minutesSpent: topic.readMinutes * 4,
          source: "science_2",
        });
        break;
      }
    }
  }, []);

  const setPreferredMode = useCallback((mode: LearningMode) => {
    const current = parseState(getSnapshot());
    writeState({ ...current, preferredMode: mode });
  }, []);

  const saveQuizResult = useCallback(
    (chapterId: string, score: number, total: number, wrongTopicIds: string[]) => {
      const current = parseState(getSnapshot());
      const mergedWeak = Array.from(
        new Set([...current.weakTopicIds, ...wrongTopicIds])
      );
      writeState({
        ...current,
        quizScores: {
          ...current.quizScores,
          [chapterId]: { score, total },
        },
        weakTopicIds: mergedWeak,
      });
      syncBackendQuiz(chapterId, score, total).catch(() => {});
    },
    []
  );

  const isTopicCompleted = useCallback(
    (topicId: string) => state.completedTopicIds.includes(topicId),
    [state.completedTopicIds]
  );

  const getChapterStats = useCallback(
    (topicIds: string[]) => {
      const total = topicIds.length;
      if (total === 0) return { completed: 0, total: 0, percentage: 0 };
      const completed = topicIds.filter((id) =>
        state.completedTopicIds.includes(id)
      ).length;
      return {
        completed,
        total,
        percentage: Math.round((completed / total) * 100),
      };
    },
    [state.completedTopicIds]
  );

  return {
    completedTopicIds: state.completedTopicIds,
    preferredMode: state.preferredMode,
    quizScores: state.quizScores,
    weakTopicIds: state.weakTopicIds,
    toggleTopicComplete,
    markTopicComplete,
    setPreferredMode,
    saveQuizResult,
    isTopicCompleted,
    getChapterStats,
  };
}
