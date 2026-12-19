"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { TrickyWord } from "@/data/science1-data";

const SAVED_WORDS_KEY = "ssc_saved_tricky_words_v1";
const SAVED_WORDS_EVENT = "ssc-saved-tricky-words-change";

function subscribe(callback: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === SAVED_WORDS_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(SAVED_WORDS_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(SAVED_WORDS_EVENT, callback);
  };
}

function getSnapshot(): string {
  try {
    return window.localStorage.getItem(SAVED_WORDS_KEY) || "[]";
  } catch {
    return "[]";
  }
}

function getServerSnapshot(): string {
  return "[]";
}

function parseWords(raw: string): TrickyWord[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useSavedTrickyWords() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const savedWords = parseWords(raw);

  const isSaved = useCallback(
    (wordKeyOrText: string) => {
      const target = wordKeyOrText.trim().toLowerCase();
      return savedWords.some(
        (w) => w.key.toLowerCase() === target || w.word.toLowerCase() === target
      );
    },
    [savedWords]
  );

  const toggleSaveWord = useCallback((wordObj: TrickyWord) => {
    const current = parseWords(getSnapshot());
    const target = wordObj.word.trim().toLowerCase();
    const exists = current.some(
      (w) =>
        w.key.toLowerCase() === wordObj.key.toLowerCase() ||
        w.word.toLowerCase() === target
    );
    const next = exists
      ? current.filter(
          (w) =>
            w.key.toLowerCase() !== wordObj.key.toLowerCase() &&
            w.word.toLowerCase() !== target
        )
      : [wordObj, ...current];
    try {
      window.localStorage.setItem(SAVED_WORDS_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(SAVED_WORDS_EVENT));
    } catch {
      // Ignore storage errors
    }
  }, []);

  return { savedWords, isSaved, toggleSaveWord };
}
