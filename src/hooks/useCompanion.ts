"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { SCIENCE1_CHAPTERS } from "@/data/science1-data";
import { SCIENCE2_CHAPTERS } from "@/data/science2-data";
import { getSubjectChapters, SSC_SUBJECTS } from "@/data/ssc-syllabus";
import { BACKEND_URL } from "@/lib/textbook-api";
import { fetchBackendCompanionHistory } from "@/lib/platform-api";
import { buildOfflineCompanionAnswer } from "@/lib/companionFallback";
import type {
  CompanionContext,
  CompanionMessage,
  CompanionMode,
  CompanionScope,
  MascotMood,
} from "@/types/companion";

const CHAT_STORAGE_KEY = "ssc_sparky_companion_chat_v1";
const CHAT_EVENT = "ssc-sparky-chat-change";

let cachedRaw = "";
let cachedMessages: CompanionMessage[] = [];
const EMPTY_MESSAGES: CompanionMessage[] = [];

function subscribe(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(CHAT_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(CHAT_EVENT, handler);
  };
}

function getClientSnapshot(): CompanionMessage[] {
  if (typeof window === "undefined") return EMPTY_MESSAGES;
  try {
    const raw = window.localStorage.getItem(CHAT_STORAGE_KEY) || "[]";
    if (raw === cachedRaw) return cachedMessages;
    cachedRaw = raw;
    cachedMessages = JSON.parse(raw) as CompanionMessage[];
    return cachedMessages;
  } catch {
    return EMPTY_MESSAGES;
  }
}

function getServerSnapshot(): CompanionMessage[] {
  return EMPTY_MESSAGES;
}

function writeMessages(next: CompanionMessage[]) {
  try {
    window.localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(next.slice(-30)));
    window.dispatchEvent(new Event(CHAT_EVENT));
  } catch {
    // ignore storage errors
  }
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function useCompanion() {
  const pathname = usePathname() || "/";
  const messages = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  const [isOpen, setIsOpen] = useState(false);
  const [mood, setMood] = useState<MascotMood>("idle");
  const [scope, setScope] = useState<CompanionScope>("chapter");
  const [mode, setMode] = useState<CompanionMode>("simple");
  const [isLoading, setIsLoading] = useState(false);
  const [isListeningVoice, setIsListeningVoice] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [topicOverride, setTopicOverride] = useState<{
    topicId?: string;
    topicTitle?: string;
  }>({});

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const hydratedHistoryRef = useRef(false);

  useEffect(() => {
    if (hydratedHistoryRef.current) return;
    hydratedHistoryRef.current = true;
    fetchBackendCompanionHistory(undefined, 30)
      .then((rows) => {
        if (!rows || rows.length === 0) return;
        const mapped: CompanionMessage[] = rows.map((r) => {
          const p = (r.payload || {}) as Record<string, unknown>;
          return {
            id: r.id,
            role: r.role,
            content: r.content,
            timestamp: r.created_at,
            analogy: typeof p.analogy === "string" ? p.analogy : undefined,
            formulaBlock: (p.formula_block as CompanionMessage["formulaBlock"]) ?? null,
            citations: Array.isArray(p.citations) ? (p.citations as CompanionMessage["citations"]) : undefined,
            followUps: Array.isArray(p.follow_up_questions) ? (p.follow_up_questions as string[]) : undefined,
            offlineFallback: Boolean(p.offline_fallback),
          };
        });
        writeMessages(mapped);
      })
      .catch(() => {});
  }, []);

  // Auto-detect page/subject/chapter context from URL pathname
  const context: CompanionContext = useMemo(() => {
    const sci1Match = pathname.match(/^\/study\/science-1\/([^/]+)/);
    if (sci1Match) {
      const chapId = sci1Match[1];
      const chap = SCIENCE1_CHAPTERS.find((c) => c.id === chapId);
      return {
        pathname,
        bookId: "science-1",
        subjectName: "Science And Technology 1",
        chapterNumber: chap?.number,
        chapterTitle: chap?.title,
        topicId: topicOverride.topicId ?? chap?.topics[0]?.id,
        topicTitle: topicOverride.topicTitle ?? chap?.topics[0]?.title,
      };
    }
    if (pathname.startsWith("/study/science-1")) {
      return {
        pathname,
        bookId: "science-1",
        subjectName: "Science And Technology 1",
      };
    }
    const sci2Match = pathname.match(/^\/study\/science-2\/([^/]+)/);
    if (sci2Match) {
      const chapId = sci2Match[1];
      const chap = SCIENCE2_CHAPTERS.find((c) => c.id === chapId);
      return {
        pathname,
        bookId: "science-2",
        subjectName: "Science And Technology 2",
        chapterNumber: chap?.number,
        chapterTitle: chap?.title,
        topicId: topicOverride.topicId ?? chap?.topics[0]?.id,
        topicTitle: topicOverride.topicTitle ?? chap?.topics[0]?.title,
      };
    }
    if (pathname.startsWith("/study/science-2")) {
      return {
        pathname,
        bookId: "science-2",
        subjectName: "Science And Technology 2",
      };
    }
    const studyMatch = pathname.match(/^\/study\/([^/]+)(?:\/([^/]+))?/);
    if (studyMatch) {
      const bookId = decodeURIComponent(studyMatch[1]);
      const rawChap = studyMatch[2] ? decodeURIComponent(studyMatch[2]) : undefined;
      const subj = SSC_SUBJECTS.find((s) => s.id === bookId);
      const chapObj =
        subj && rawChap
          ? getSubjectChapters(subj).find((c) => c.id === rawChap || String(Number(c.number)) === rawChap)
          : undefined;
      const parsedNum = chapObj
        ? Number(chapObj.number)
        : rawChap
        ? Number(rawChap.replace(/\D+/g, "")) || undefined
        : undefined;
      return {
        pathname,
        bookId,
        subjectName: subj?.name || bookId.replace(/-/g, " "),
        chapterNumber: parsedNum,
        chapterTitle: chapObj?.title,
        topicId: topicOverride.topicId,
        topicTitle: topicOverride.topicTitle ?? chapObj?.title,
      };
    }
    if (pathname.startsWith("/study")) {
      return {
        pathname,
        bookId: "science-1",
        subjectName: "10th SSC Subjects",
      };
    }
    if (pathname.startsWith("/calendar") || pathname.startsWith("/planner")) {
      return {
        pathname,
        bookId: "science-1",
        subjectName: "Study Schedule & Streak",
      };
    }
    if (pathname.startsWith("/ingest")) {
      return {
        pathname,
        bookId: "science-1",
        subjectName: "Book Studio (PDF Ingestion)",
      };
    }
    return {
      pathname,
      bookId: "science-1",
      subjectName: "Balbharati 10th SSC",
    };
  }, [pathname, topicOverride]);

  const askQuestion = useCallback(
    async (questionText: string) => {
      const trimmed = questionText.trim();
      if (!trimmed) return;

      const userMsg: CompanionMessage = {
        id: `u-${Date.now()}`,
        role: "user",
        content: trimmed,
        timestamp: new Date().toISOString(),
      };
      const updatedWithUser = [...getClientSnapshot(), userMsg];
      writeMessages(updatedWithUser);

      setIsLoading(true);
      setMood("thinking");

      try {
        let wellbeingMood: string | null = null;
        try {
          wellbeingMood = window.localStorage.getItem("ssc_wellbeing_mood");
        } catch {}

        const res = await fetch(`${BACKEND_URL}/api/companion/ask`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: trimmed,
            book_id: context.bookId,
            chapter_number: context.chapterNumber ?? null,
            topic_id: context.topicId ?? null,
            topic_title: context.topicTitle ?? null,
            scope,
            mode,
            wellbeing_mood: wellbeingMood,
            chat_history: updatedWithUser.slice(-6).map((m) => ({
              role: m.role,
              content: m.content,
            })),
          }),
        });

        if (!res.ok) throw new Error("Companion API unavailable");

        const data = (await res.json()) as {
          answer: string;
          analogy?: string;
          formula_block?: { equation: string; meaning: string } | null;
          mascot_mood?: MascotMood;
          citations?: { book: string; chapter: number; page: number; section: string }[];
          follow_up_questions?: string[];
          offline_fallback?: boolean;
        };

        // If backend returned an empty vector fallback, enrich with client-side Balbharati data
        if (data.offline_fallback && (!data.citations || data.citations.length === 0)) {
          throw new Error("Use rich client fallback");
        }

        const assistantMsg: CompanionMessage = {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: data.answer,
          analogy: data.analogy,
          formulaBlock: data.formula_block ?? null,
          citations: (data.citations ?? []).map((c) => ({
            ...c,
            href:
              context.bookId === "science-1"
                ? `/study/science-1/ch-${c.chapter}`
                : `/study/${context.bookId}`,
          })),
          followUpQuestions: data.follow_up_questions,
          offlineFallback: Boolean(data.offline_fallback),
          timestamp: new Date().toISOString(),
        };

        writeMessages([...getClientSnapshot(), assistantMsg]);
        setMood(data.mascot_mood ?? "explaining");
      } catch {
        const offline = buildOfflineCompanionAnswer(trimmed, context, mode);
        const assistantMsg: CompanionMessage = {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: offline.answer,
          analogy: offline.analogy,
          formulaBlock: offline.formulaBlock,
          citations: offline.citations,
          followUpQuestions: offline.followUpQuestions,
          offlineFallback: true,
          timestamp: new Date().toISOString(),
        };
        writeMessages([...getClientSnapshot(), assistantMsg]);
        setMood(offline.mascotMood);
      } finally {
        setIsLoading(false);
      }
    },
    [context, mode, scope]
  );

  const openWithPrompt = useCallback(
    (promptText?: string, overrideMood?: MascotMood) => {
      setIsOpen(true);
      if (overrideMood) setMood(overrideMood);
      if (promptText) {
        void askQuestion(promptText);
      }
    },
    [askQuestion]
  );

  const sendFeedback = useCallback(
    async (messageId: string, rating: "up" | "down") => {
      const next = getClientSnapshot().map((m) =>
        m.id === messageId ? { ...m, rating } : m
      );
      writeMessages(next);
      setMood(rating === "up" ? "celebrating" : "encouraging");
      try {
        await fetch(`${BACKEND_URL}/api/companion/feedback`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message_id: messageId, rating }),
        });
      } catch {
        // ignore if offline
      }
    },
    []
  );

  const speakMessage = useCallback(
    (message: CompanionMessage) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      if (speakingMessageId === message.id) {
        window.speechSynthesis.cancel();
        setSpeakingMessageId(null);
        setMood("idle");
        return;
      }
      window.speechSynthesis.cancel();
      const text = [message.content, message.analogy ? `Analogy: ${message.analogy}` : ""]
        .filter(Boolean)
        .join(". ");
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = mode === "simple" ? 0.85 : 0.95;
      utterance.lang = "en-IN";
      utterance.onend = () => {
        setSpeakingMessageId(null);
        setMood("idle");
      };
      utterance.onerror = () => {
        setSpeakingMessageId(null);
        setMood("idle");
      };
      setSpeakingMessageId(message.id);
      setMood("explaining");
      window.speechSynthesis.speak(utterance);
    },
    [mode, speakingMessageId]
  );

  const toggleVoiceInput = useCallback(
    (onTranscript: (text: string) => void) => {
      if (typeof window === "undefined") return;
      if (isListeningVoice && recognitionRef.current) {
        recognitionRef.current.stop();
        setIsListeningVoice(false);
        setMood("idle");
        return;
      }

      const SpeechRecCtor =
        (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionInstance })
          .SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionInstance })
          .webkitSpeechRecognition;

      if (!SpeechRecCtor) return;

      const rec = new SpeechRecCtor();
      rec.lang = "en-IN";
      rec.interimResults = false;
      rec.onresult = (e) => {
        const transcript = e.results[0]?.[0]?.transcript || "";
        if (transcript) onTranscript(transcript);
      };
      rec.onerror = () => {
        setIsListeningVoice(false);
        setMood("idle");
      };
      rec.onend = () => {
        setIsListeningVoice(false);
        setMood("idle");
      };
      recognitionRef.current = rec;
      setIsListeningVoice(true);
      setMood("listening");
      rec.start();
    },
    [isListeningVoice]
  );

  const clearChat = useCallback(() => {
    writeMessages([]);
    setMood("idle");
  }, []);

  return {
    isOpen,
    setIsOpen,
    mood,
    setMood,
    scope,
    setScope,
    mode,
    setMode,
    context,
    setTopicOverride,
    messages,
    isLoading,
    isListeningVoice,
    speakingMessageId,
    askQuestion,
    openWithPrompt,
    sendFeedback,
    speakMessage,
    toggleVoiceInput,
    clearChat,
  };
}
