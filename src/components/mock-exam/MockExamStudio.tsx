"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Mic,
  MicOff,
  Blocks,
  MessageSquareHeart,
  CheckCircle2,
  Sparkles,
  RotateCcw,
  Lightbulb,
  Copy,
  Check,
  FileText,
  Clock,
  Award,
  ChevronRight,
  Loader2,
  ArrowLeft,
} from "lucide-react";
import { SCIENCE1_CHAPTERS, ScienceChapter, ScienceTopic } from "@/data/science1-data";
import { getSubjectChapters, SSC_SUBJECTS } from "@/data/ssc-syllabus";
import { buildChapterForStaticSubject } from "@/lib/chapterStudyBuilder";
import { adaptBackendChapter, fetchBookStructure } from "@/lib/textbook-api";
import {
  fetchBackendMockExamHistory,
  fetchBackendSubjects,
  generateBackendMockExam,
  submitBackendMockExam,
  type BackendSubjectItem,
} from "@/lib/platform-api";

type ExamMode = "mcq" | "voice" | "blocks" | "viva";

interface StructuredEval {
  detectedPoints: string[];
  missingKeywords: string[];
  fourStepAnswer: string[];
  scoreLabel: string;
}

export function MockExamStudio() {
  const [selectedBookId, setSelectedBookId] = useState<string>("science-1");
  const [subjectsList, setSubjectsList] = useState<BackendSubjectItem[]>([]);
  const [dynamicChapters, setDynamicChapters] = useState<ScienceChapter[]>([]);
  const [examHistory, setExamHistory] = useState<Array<Record<string, unknown>>>([]);
  const [generatedQuestions, setGeneratedQuestions] = useState<Array<Record<string, unknown>>>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [examError, setExamError] = useState<string | null>(null);

  const availableChapters = useMemo(() => {
    if (selectedBookId === "science-1") {
      return SCIENCE1_CHAPTERS.filter((ch) => ch.topics.length > 0);
    }
    return dynamicChapters.length > 0
      ? dynamicChapters
      : SCIENCE1_CHAPTERS.filter((ch) => ch.topics.length > 0);
  }, [selectedBookId, dynamicChapters]);

  const [chapterId, setChapterId] = useState<string>(availableChapters[0]?.id ?? "");
  const activeChapter: ScienceChapter = useMemo(
    () => availableChapters.find((c) => c.id === chapterId) ?? availableChapters[0],
    [availableChapters, chapterId]
  );

  const [topicId, setTopicId] = useState<string>(activeChapter?.topics[0]?.id ?? "");
  const activeTopic: ScienceTopic = useMemo(
    () =>
      activeChapter?.topics.find((t) => t.id === topicId) ?? activeChapter?.topics[0],
    [activeChapter, topicId]
  );

  useEffect(() => {
    fetchBackendSubjects()
      .then((items) => {
        if (items.length > 0) setSubjectsList(items);
      })
      .catch(() => {});
    fetchBackendMockExamHistory()
      .then((rows) => setExamHistory(rows))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (selectedBookId === "science-1") return;
    let active = true;
    fetchBookStructure(selectedBookId)
      .then((book) => {
        if (!active) return;
        const adapted = (book.chapters || []).map((c) => adaptBackendChapter(c));
        setDynamicChapters(adapted);
        if (adapted[0]) setChapterId(adapted[0].id);
      })
      .catch(() => {
        if (!active) return;
        const subj = SSC_SUBJECTS.find((s) => s.id === selectedBookId);
        if (subj) {
          const built = getSubjectChapters(subj)
            .map((ch) => buildChapterForStaticSubject(selectedBookId, ch.id))
            .filter((x): x is ScienceChapter => x !== null);
          setDynamicChapters(built);
          if (built[0]) setChapterId(built[0].id);
        }
      });
    return () => {
      active = false;
    };
  }, [selectedBookId]);

  const [mode, setMode] = useState<ExamMode>("mcq");
  const [examPhase, setExamPhase] = useState<"setup" | "generating" | "active">("setup");
  const [questionFocus, setQuestionFocus] = useState<"balanced" | "weak-topics" | "quick-5">("balanced");

  const startGeneratingExam = () => {
    setExamPhase("generating");
    generateBackendMockExam({
      book_id: selectedBookId,
      chapter_number: activeChapter?.number,
      exam_mode: questionFocus === "quick-5" ? "pyq_sprint" : "chapter",
      question_count: questionFocus === "quick-5" ? 5 : 8,
    })
      .then((res) => {
        setGeneratedQuestions(res.questions || []);
      })
      .catch(() => {
        setGeneratedQuestions([]);
      })
      .finally(() => {
        setMcqAnswers({});
        setMcqSubmitted(false);
        setSecondsElapsed(0);
        setExamPhase("active");
      });
  };

  // 1. Timed MCQ Mock State
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [mcqSubmitted, setMcqSubmitted] = useState<boolean>(false);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [secondsElapsed, setSecondsElapsed] = useState<number>(0);

  // 2. Voice Brain-Dump -> 4-Step Board Answer
  const [brainDump, setBrainDump] = useState<string>("");
  const [interimText, setInterimText] = useState<string>("");
  const [voiceLang, setVoiceLang] = useState<"en-IN" | "en-US">("en-IN");
  const [isListening, setIsListening] = useState<boolean>(false);
  const [voiceEval, setVoiceEval] = useState<StructuredEval | null>(null);
  const [copiedAnswer, setCopiedAnswer] = useState<boolean>(false);

  // 3. Visual Sentence Block Builder
  const [selectedBlockIds, setSelectedBlockIds] = useState<string[]>([]);
  const [blocksChecked, setBlocksChecked] = useState<boolean>(false);

  // 4. Low-Pressure Viva & PYQ Practice
  const [vivaAnswer, setVivaAnswer] = useState<string>("");
  const [showVivaHint, setShowVivaHint] = useState<boolean>(false);
  const [revealedPyqs, setRevealedPyqs] = useState<Record<string, boolean>>({});

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (activeChapter?.topics[0]) {
      setTopicId(activeChapter.topics[0].id);
    }
    setMcqAnswers({});
    setMcqSubmitted(false);
    setSecondsElapsed(0);
    setTimerRunning(false);
  }, [activeChapter]);

  useEffect(() => {
    setVoiceEval(null);
    setSelectedBlockIds([]);
    setBlocksChecked(false);
    setBrainDump("");
    setInterimText("");
    setVivaAnswer("");
    setShowVivaHint(false);
  }, [activeTopic?.id]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => setSecondsElapsed((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  const stopVoiceCapture = () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    setIsListening(false);
    setInterimText("");
  };

  const toggleVoiceCapture = () => {
    if (isListening) {
      stopVoiceCapture();
      return;
    }
    if (typeof window === "undefined") return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = window as any;
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;

    if (!SpeechRec) {
      setBrainDump(
        `In ${activeTopic?.title ?? "this topic"}, ${activeTopic?.summary ?? ""}`
      );
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = voiceLang;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognitionRef.current = recognition;

    setIsListening(true);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      let finalChunk = "";
      let interimChunk = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        const transcript = (res?.[0]?.transcript ?? "").trim();
        if (!transcript) continue;
        if (res.isFinal) {
          finalChunk += (finalChunk ? " " : "") + transcript;
        } else {
          interimChunk += (interimChunk ? " " : "") + transcript;
        }
      }
      if (finalChunk) {
        setBrainDump((prev) => (prev ? `${prev.trim()} ${finalChunk}` : finalChunk));
      }
      setInterimText(interimChunk);
    };

    recognition.onerror = () => {
      setIsListening(false);
      setInterimText("");
    };
    recognition.onend = () => {
      setIsListening(false);
      setInterimText("");
    };
    recognition.start();
  };

  // Sentence blocks from activeTopic blocks
  const sentenceBlocks = useMemo(() => {
    const blocks = activeTopic?.blocks ?? [];
    return blocks.slice(0, 4).map((b, idx) => ({
      id: b.id || `blk-${idx}`,
      order: idx + 1,
      heading: b.heading || `Step ${idx + 1}`,
      text: b.text.replace(/\[\[([^|\]]+)\|?([^\]]*)\]\]/g, (_, k, d) => d || k),
    }));
  }, [activeTopic]);

  const scrambledBlocks = useMemo(() => {
    return [...sentenceBlocks].reverse();
  }, [sentenceBlocks]);

  const evaluateBrainDump = () => {
    stopVoiceCapture();
    const raw = brainDump.trim();
    if (!raw || !activeTopic) return;

    const lower = raw.toLowerCase();
    const candidateTerms = [
      activeTopic.title,
      ...activeChapter.formulas.map((f) => f.name),
      ...activeTopic.blocks.map((b) => b.heading ?? "").filter(Boolean),
    ];

    const detected: string[] = [];
    const missing: string[] = [];

    for (const term of candidateTerms) {
      const tokens = term
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length > 3);
      if (tokens.some((tok) => lower.includes(tok))) {
        detected.push(term);
      } else if (missing.length < 3) {
        missing.push(term);
      }
    }

    if (detected.length === 0) {
      detected.push("Clear core intuition in your own words");
    }

    const formulaHint = activeChapter.formulas[0]
      ? `${activeChapter.formulas[0].name}: ${activeChapter.formulas[0].formula} (${activeChapter.formulas[0].siUnit})`
      : activeTopic.blocks[0]?.analogy ?? activeTopic.summary;

    const fourStepAnswer = [
      `1. Core Definition: ${activeTopic.title} — ${activeTopic.summary}`,
      `2. Key Principle / Formula: ${formulaHint}`,
      `3. Student Explanation: ${raw}`,
      `4. Board Exam Conclusion: Always state units/conditions clearly to secure full step-marking.`,
    ];

    setVoiceEval({
      detectedPoints: detected,
      missingKeywords: missing,
      fourStepAnswer,
      scoreLabel: detected.length >= 2 ? "Exam-Ready Structure" : "Strong Start",
    });
  };

  const chapterQuizzes = useMemo(() => {
    const backendMcqs = generatedQuestions
      .filter((q) => q.type === "MCQ" && Array.isArray(q.options))
      .map((q) => ({
        id: String(q.id),
        topicId: activeTopic?.id ?? "",
        question: String(q.question),
        options: q.options as string[],
        correctIndex: Number(q.correct_index ?? 0),
        explanation: String(q.explanation ?? ""),
        trickyWords: [] as string[],
      }));
    return backendMcqs.length > 0 ? backendMcqs : (activeChapter?.quiz ?? []);
  }, [generatedQuestions, activeChapter, activeTopic?.id]);

  const chapterPyqs = useMemo(() => {
    const backendPyqs = generatedQuestions
      .filter((q) => q.type !== "MCQ")
      .map((q) => ({
        id: String(q.id),
        chapterId: activeChapter?.id ?? "",
        topicId: "",
        examYear: String(q.exam_year ?? "Board PYQ"),
        marks: (Number(q.marks ?? 2) as 1 | 2 | 3 | 5),
        questionType: "Long Answer" as const,
        question: String(q.question),
        structuredAnswer: Array.isArray(q.structured_answer)
          ? (q.structured_answer as Array<{ point: string; mark_allocation?: string; markAllocation?: string }>).map((pt) => ({
              point: pt.point,
              markAllocation: pt.markAllocation ?? pt.mark_allocation ?? "1 Mark",
            }))
          : [],
        verifiedSource: "Maharashtra SSC Board Paper" as const,
      }));
    return backendPyqs.length > 0 ? backendPyqs : (activeChapter?.pyqs ?? []);
  }, [generatedQuestions, activeChapter]);

  const mcqCorrectCount = useMemo(() => {
    return chapterQuizzes.reduce(
      (acc, q) => (mcqAnswers[q.id] === q.correctIndex ? acc + 1 : acc),
      0
    );
  }, [chapterQuizzes, mcqAnswers]);

  const minsStr = String(Math.floor(secondsElapsed / 60)).padStart(2, "0");
  const secsStr = String(secondsElapsed % 60).padStart(2, "0");

  return (
    <div className="space-y-6">
      {examPhase === "setup" && (
        <section className="rounded-3xl bg-white border border-[#F3ECE6] p-6 sm:p-8 space-y-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          <div className="space-y-1">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#FF8C69]">
              Step 1 · Configure Your Mock Exam
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#111827]">
              Choose Chapter, Topic &amp; Exam Style
            </h2>
            <p className="text-xs sm:text-sm text-[#6B7280] max-w-[65ch]">
              We tailor questions from your selected chapter and study progress—nothing launches until you&apos;re ready.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#6B7280] mb-1.5">
                Subject / Book
              </label>
              <select
                value={selectedBookId}
                onChange={(e) => setSelectedBookId(e.target.value)}
                className="w-full rounded-2xl bg-[#FFF8F2] border border-[#F3ECE6] px-4 py-2.5 text-sm font-bold text-[#111827] outline-none"
              >
                {(subjectsList.length > 0
                  ? subjectsList
                  : SSC_SUBJECTS.map((s) => ({ book_id: s.id, title: s.name }))
                ).map((s) => (
                  <option key={s.book_id} value={s.book_id}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#6B7280] mb-1.5">
                Chapter
              </label>
              <select
                value={activeChapter?.id ?? ""}
                onChange={(e) => setChapterId(e.target.value)}
                className="w-full rounded-2xl bg-[#FFF8F2] border border-[#F3ECE6] px-4 py-2.5 text-sm font-bold text-[#111827] outline-none"
              >
                {availableChapters.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    Ch {ch.number}: {ch.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#6B7280] mb-1.5">
                Focus Topic
              </label>
              <select
                value={activeTopic?.id ?? ""}
                onChange={(e) => setTopicId(e.target.value)}
                className="w-full rounded-2xl bg-[#FFF8F2] border border-[#F3ECE6] px-4 py-2.5 text-sm font-bold text-[#111827] outline-none"
              >
                {(activeChapter?.topics ?? []).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.number} {t.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#6B7280]">
              Exam Mode &amp; Progress Focus
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { id: "balanced" as const, label: "Balanced Chapter Mix" },
                { id: "weak-topics" as const, label: "Prioritize Weak Topics" },
                { id: "quick-5" as const, label: "Calm 5-Min Sprint" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setQuestionFocus(opt.id)}
                  className={`px-4 py-2 rounded-full text-xs font-bold border ${
                    questionFocus === opt.id
                      ? "bg-[#111827] text-white border-[#111827]"
                      : "bg-[#FFF8F2] text-[#111827] border-[#F3ECE6]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#F3ECE6]">
            <p className="text-xs text-[#6B7280]">
              Selected: <strong>Ch {activeChapter?.number}: {activeChapter?.title}</strong> ({chapterQuizzes.length} MCQs · {chapterPyqs.length} Board PYQs)
            </p>
            <button
              type="button"
              onClick={startGeneratingExam}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FF8C69] hover:bg-[#F57C57] text-white text-sm font-extrabold shadow-[0_6px_16px_rgba(255,140,105,0.35)]"
            >
              <Sparkles className="w-4 h-4" />
              <span>Generate Mock Exam</span>
            </button>
          </div>

          {examHistory.length > 0 && (
            <div className="pt-4 border-t border-[#F3ECE6] space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#6B7280]">
                Recent Mock Attempts ({examHistory.length})
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {examHistory.slice(0, 4).map((att, idx) => (
                  <div
                    key={String(att.id ?? idx)}
                    className="rounded-2xl bg-[#FFF8F2] border border-[#F3ECE6] px-4 py-2.5 flex items-center justify-between text-xs"
                  >
                    <span className="font-bold text-[#111827] truncate">
                      {String(att.subject_name ?? att.book_id ?? "Mock Exam")}
                    </span>
                    <span className="font-extrabold text-[#2F6B4F] shrink-0">
                      {String(att.obtained_marks ?? 0)} / {String(att.total_marks ?? 0)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {examPhase === "generating" && (
        <section className="rounded-3xl bg-white border border-[#F3ECE6] p-12 text-center space-y-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          <Loader2 className="w-10 h-10 mx-auto text-[#FF8C69] animate-spin" />
          <h2 className="text-lg font-extrabold text-[#111827]">
            Generating Your Personalized Mock Exam…
          </h2>
          <p className="text-xs sm:text-sm text-[#6B7280] max-w-md mx-auto">
            Building {questionFocus === "weak-topics" ? "targeted weak-topic" : "balanced"} questions for{" "}
            <strong>{activeChapter?.title}</strong> ({activeTopic?.title}).
          </p>
        </section>
      )}

      {examPhase === "active" && (
        <>
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setExamPhase("setup")}
              className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#F3ECE6] px-4 py-2 text-xs font-bold text-[#111827] hover:border-[#FF8C69]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Change Exam Setup</span>
            </button>
            <span className="text-xs font-bold text-[#6B7280]">
              Active: Ch {activeChapter?.number} · {activeTopic?.title}
            </span>
          </div>

          {/* Chapter & Topic Selector Card */}
      <section className="rounded-3xl bg-white border border-[#F3ECE6] p-5 sm:p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#6B7280] mb-1.5">
              SSC Science Chapter
            </label>
            <select
              value={activeChapter?.id ?? ""}
              onChange={(e) => setChapterId(e.target.value)}
              className="w-full rounded-2xl bg-[#FFF8F2] border border-[#F3ECE6] px-4 py-2.5 text-sm font-bold text-[#111827] outline-none"
            >
              {availableChapters.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  Ch {ch.number}: {ch.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#6B7280] mb-1.5">
              Focus Topic
            </label>
            <select
              value={activeTopic?.id ?? ""}
              onChange={(e) => setTopicId(e.target.value)}
              className="w-full rounded-2xl bg-[#FFF8F2] border border-[#F3ECE6] px-4 py-2.5 text-sm font-bold text-[#111827] outline-none"
            >
              {(activeChapter?.topics ?? []).map((t) => (
                <option key={t.id} value={t.id}>
                  {t.number} {t.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Mode Switcher Pills */}
        <div className="flex flex-wrap gap-2 pt-1">
          {[
            { id: "mcq" as const, label: "MCQ Mock Test", icon: FileText },
            { id: "voice" as const, label: "Voice Brain-Dump → 4-Step Answer", icon: Mic },
            { id: "blocks" as const, label: "Visual Block Builder", icon: Blocks },
            { id: "viva" as const, label: "Board PYQs & Viva", icon: MessageSquareHeart },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? "bg-[#FF8C69] text-white shadow-[0_4px_12px_rgba(255,140,105,0.35)]"
                    : "bg-[#FFF8F2] text-[#6B7280] border border-[#F3ECE6] hover:text-[#111827]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* MODE 1: TIMED MCQ MOCK TEST */}
      {mode === "mcq" && (
        <section className="rounded-3xl bg-white border border-[#F3ECE6] p-6 space-y-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#F3ECE6]">
            <div>
              <h2 className="text-lg font-extrabold text-[#111827]">
                {activeChapter?.title} — Quick Mock Test
              </h2>
              <p className="text-xs text-[#6B7280]">
                {chapterQuizzes.length} Board-style MCQs · Calm, zero-shame feedback
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FFF8F2] border border-[#F3ECE6] text-xs font-bold text-[#111827]">
                <Clock className="w-3.5 h-3.5 text-[#FF8C69]" />
                {minsStr}:{secsStr}
              </span>
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className="px-3.5 py-1.5 rounded-full bg-[#FFF2EC] text-[#FF8C69] text-xs font-bold cursor-pointer"
              >
                {timerRunning ? "Pause Timer" : "Start Timer"}
              </button>
            </div>
          </div>

          {chapterQuizzes.length === 0 ? (
            <p className="text-sm text-[#6B7280]">
              No MCQ items in this chapter yet—try the Voice Brain-Dump or Board PYQs tab!
            </p>
          ) : (
            <div className="space-y-4">
              {chapterQuizzes.map((q, qIdx) => {
                const chosen = mcqAnswers[q.id];
                return (
                  <div
                    key={q.id}
                    className="rounded-2xl bg-[#FFF8F2] border border-[#F3ECE6] p-4 space-y-3"
                  >
                    <p className="text-sm font-bold text-[#111827]">
                      Q{qIdx + 1}. {q.question}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, oIdx) => {
                        const isSelected = chosen === oIdx;
                        const isCorrect = q.correctIndex === oIdx;
                        let style =
                          "bg-white border-[#F3ECE6] text-[#111827] hover:border-[#FF8C69]";
                        if (mcqSubmitted) {
                          if (isCorrect) {
                            style = "bg-[#ECFDF5] border-[#10B981] text-[#065F46]";
                          } else if (isSelected && !isCorrect) {
                            style = "bg-[#FEF2F2] border-[#EF4444] text-[#991B1B]";
                          }
                        } else if (isSelected) {
                          style = "bg-[#FFF2EC] border-[#FF8C69] text-[#111827]";
                        }
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={mcqSubmitted}
                            onClick={() =>
                              setMcqAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                            }
                            className={`text-left rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-all cursor-pointer ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {mcqSubmitted && (
                      <p className="text-xs text-[#374151] bg-white rounded-xl p-3 border border-[#F3ECE6]">
                        <strong className="text-[#FF8C69]">Explanation: </strong>
                        {q.explanation}
                      </p>
                    )}
                  </div>
                );
              })}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                {mcqSubmitted ? (
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#ECFDF5] border border-[#10B981]/30 text-xs font-extrabold text-[#065F46]">
                    <Award className="w-4 h-4" />
                    What You Got Right: {mcqCorrectCount} / {chapterQuizzes.length}
                  </div>
                ) : (
                  <span className="text-xs text-[#6B7280]">
                    Answered {Object.keys(mcqAnswers).length} of {chapterQuizzes.length}
                  </span>
                )}

                <div className="flex gap-2">
                  {mcqSubmitted && (
                    <button
                      type="button"
                      onClick={() => {
                        setMcqAnswers({});
                        setMcqSubmitted(false);
                        setSecondsElapsed(0);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FFF8F2] border border-[#F3ECE6] text-xs font-bold text-[#111827] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Retake Mock
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => {
                      setExamError(null);
                      setIsSubmitting(true);
                      setTimerRunning(false);
                      submitBackendMockExam({
                        book_id: selectedBookId,
                        subject_name:
                          subjectsList.find((s) => s.book_id === selectedBookId)?.title ??
                          selectedBookId,
                        exam_mode: "chapter",
                        questions: chapterQuizzes.map((q) => ({
                          id: q.id,
                          chapter_number: activeChapter.number,
                          chapter_title: activeChapter.title,
                          type: "MCQ",
                          marks: 1,
                          question: q.question,
                          options: q.options,
                          correct_index: q.correctIndex,
                          explanation: q.explanation,
                        })),
                        answers: mcqAnswers,
                        duration_seconds: secondsElapsed,
                      })
                        .then(() => fetchBackendMockExamHistory())
                        .then((rows) => {
                          setExamHistory(rows);
                          setMcqSubmitted(true);
                        })
                        .catch(() => {
                          setMcqSubmitted(true);
                          setExamError("Couldn't sync exam result to server — showing local score.");
                        })
                        .finally(() => {
                          setIsSubmitting(false);
                        });
                    }}
                    className="px-6 py-2.5 rounded-full bg-[#C84B24] hover:bg-[#B03E1B] text-white text-xs font-extrabold shadow-[0_4px_12px_rgba(200,75,36,0.35)] cursor-pointer disabled:opacity-60 inline-flex items-center gap-2"
                  >
                    {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>{isSubmitting ? "Grading..." : "Submit Mock Test"}</span>
                  </button>
                </div>
              </div>
              {examError && (
                <div className="rounded-2xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-2.5 flex items-center justify-between text-xs text-[#991B1B]">
                  <span>{examError}</span>
                  <button type="button" onClick={() => setExamError(null)} className="font-bold underline">
                    Dismiss
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* MODE 2: VOICE BRAIN-DUMP -> 4-STEP BOARD ANSWER */}
      {mode === "voice" && (
        <section className="rounded-3xl bg-white border border-[#F3ECE6] p-6 space-y-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-[#111827]">
                Speak Your Answer — We Structure It Into 4 Board Steps
              </h2>
              <p className="text-xs text-[#6B7280]">
                Explain <strong>{activeTopic?.title}</strong> in your own words without worrying about spelling.
              </p>
            </div>
            <select
              value={voiceLang}
              onChange={(e) => setVoiceLang(e.target.value as "en-IN" | "en-US")}
              className="rounded-full bg-[#FFF8F2] border border-[#F3ECE6] px-3 py-1.5 text-xs font-bold text-[#111827]"
            >
              <option value="en-IN">English (India)</option>
              <option value="en-US">English (US)</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={toggleVoiceCapture}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-extrabold cursor-pointer transition-all ${
                isListening
                  ? "bg-[#EF4444] text-white animate-pulse"
                  : "bg-[#FF8C69] text-white shadow-[0_4px_12px_rgba(255,140,105,0.35)]"
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              {isListening ? "Stop Recording" : "Start Voice Brain-Dump"}
            </button>
            <span className="text-xs text-[#6B7280]">
              {interimText ? `Hearing: "${interimText}"` : "Or type your rough thoughts below."}
            </span>
          </div>

          <textarea
            rows={4}
            value={brainDump}
            onChange={(e) => setBrainDump(e.target.value)}
            placeholder={`Explain ${activeTopic?.title ?? "the topic"} in simple words…`}
            className="w-full rounded-2xl bg-[#FFF8F2] border border-[#F3ECE6] p-4 text-sm text-[#111827] outline-none focus:border-[#FF8C69]"
          />

          <div className="flex justify-end">
            <button
              type="button"
              onClick={evaluateBrainDump}
              disabled={!brainDump.trim()}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#111827] hover:bg-[#1F2937] disabled:opacity-40 text-white text-xs font-extrabold cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#FF8C69]" />
              Convert to 4-Step Exam Answer
            </button>
          </div>

          {voiceEval && (
            <div className="rounded-2xl bg-[#FFF8F2] border border-[#F3ECE6] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#065F46]">
                  <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                  {voiceEval.scoreLabel}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard?.writeText(voiceEval.fourStepAnswer.join("\n"));
                    setCopiedAnswer(true);
                    window.setTimeout(() => setCopiedAnswer(false), 1800);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#F3ECE6] text-xs font-bold text-[#111827] cursor-pointer"
                >
                  {copiedAnswer ? <Check className="w-3.5 h-3.5 text-[#10B981]" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedAnswer ? "Copied" : "Copy 4-Step Answer"}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#ECFDF5] border border-[#10B981]/25 p-3.5">
                  <p className="text-[11px] font-extrabold uppercase text-[#065F46] mb-1">
                    What You Got Right
                  </p>
                  <ul className="text-xs text-[#065F46] list-disc pl-4 space-y-0.5">
                    {voiceEval.detectedPoints.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
                {voiceEval.missingKeywords.length > 0 && (
                  <div className="rounded-xl bg-[#FFF2EC] border border-[#FF8C69]/30 p-3.5">
                    <p className="text-[11px] font-extrabold uppercase text-[#9A3412] mb-1">
                      Bonus Keywords to Add
                    </p>
                    <ul className="text-xs text-[#9A3412] list-disc pl-4 space-y-0.5">
                      {voiceEval.missingKeywords.map((m) => (
                        <li key={m}>{m}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                {voiceEval.fourStepAnswer.map((step, i) => (
                  <p
                    key={i}
                    className="rounded-xl bg-white border border-[#F3ECE6] p-3 text-xs font-semibold text-[#111827]"
                  >
                    {step}
                  </p>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* MODE 3: VISUAL SENTENCE BLOCK BUILDER */}
      {mode === "blocks" && (
        <section className="rounded-3xl bg-white border border-[#F3ECE6] p-6 space-y-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          <div>
            <h2 className="text-lg font-extrabold text-[#111827]">
              Visual Sentence Block Builder
            </h2>
            <p className="text-xs text-[#6B7280]">
              Tap the cards in logical exam order to assemble a high-scoring answer without blank-page stress.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2.5">
              <p className="text-xs font-bold uppercase text-[#6B7280]">Available Idea Blocks</p>
              {scrambledBlocks.map((b) => {
                const picked = selectedBlockIds.includes(b.id);
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() =>
                      setSelectedBlockIds((prev) =>
                        prev.includes(b.id)
                          ? prev.filter((id) => id !== b.id)
                          : [...prev, b.id]
                      )
                    }
                    className={`w-full text-left rounded-2xl border p-3.5 transition-all cursor-pointer ${
                      picked
                        ? "bg-[#FFF2EC] border-[#FF8C69] opacity-60"
                        : "bg-[#FFF8F2] border-[#F3ECE6] hover:border-[#FF8C69]"
                    }`}
                  >
                    <p className="text-xs font-extrabold text-[#FF8C69]">{b.heading}</p>
                    <p className="text-xs text-[#111827] mt-1 line-clamp-2">{b.text}</p>
                  </button>
                );
              })}
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-bold uppercase text-[#6B7280]">
                Your Assembled Answer ({selectedBlockIds.length}/{sentenceBlocks.length})
              </p>
              <div className="min-h-[200px] rounded-2xl bg-[#FFF8F2] border border-dashed border-[#E5DDD5] p-4 space-y-2">
                {selectedBlockIds.length === 0 ? (
                  <p className="text-xs text-[#6B7280]">
                    Tap blocks on the left in order (1 → {sentenceBlocks.length}).
                  </p>
                ) : (
                  selectedBlockIds.map((id, idx) => {
                    const blk = sentenceBlocks.find((s) => s.id === id);
                    if (!blk) return null;
                    const inOrder = blk.order === idx + 1;
                    return (
                      <div
                        key={id}
                        className={`rounded-xl border p-3 text-xs ${
                          blocksChecked
                            ? inOrder
                              ? "bg-[#ECFDF5] border-[#10B981]"
                              : "bg-[#FEF2F2] border-[#EF4444]"
                            : "bg-white border-[#F3ECE6]"
                        }`}
                      >
                        <span className="font-extrabold text-[#FF8C69]">
                          Step {idx + 1}: {blk.heading}
                        </span>
                        <p className="text-[#111827] mt-0.5 line-clamp-2">{blk.text}</p>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBlockIds([]);
                    setBlocksChecked(false);
                  }}
                  className="px-4 py-2 rounded-full bg-[#FFF8F2] border border-[#F3ECE6] text-xs font-bold text-[#111827] cursor-pointer"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setBlocksChecked(true)}
                  disabled={selectedBlockIds.length === 0}
                  className="px-5 py-2 rounded-full bg-[#FF8C69] text-white text-xs font-extrabold cursor-pointer disabled:opacity-40"
                >
                  Check Sequence
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* MODE 4: LOW-PRESSURE VIVA & BOARD PYQS */}
      {mode === "viva" && (
        <section className="rounded-3xl bg-white border border-[#F3ECE6] p-6 space-y-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold text-[#111827]">
                Low-Pressure Viva &amp; SSC Board PYQs
              </h2>
              <p className="text-xs text-[#6B7280]">
                Practice real board questions with step-by-step marking schemes.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowVivaHint((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FFF2EC] text-[#FF8C69] text-xs font-bold cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              {showVivaHint ? "Hide Gentle Hint" : "Need a Gentle Hint?"}
            </button>
          </div>

          {showVivaHint && activeTopic && (
            <div className="rounded-2xl bg-[#FFF8F2] border border-[#FF8C69]/30 p-4 text-xs text-[#111827]">
              <strong>Hint:</strong> Start with the core idea: {activeTopic.summary}
            </div>
          )}

          <div className="space-y-3">
            {chapterPyqs.slice(0, 4).map((pyq) => {
              const revealed = !!revealedPyqs[pyq.id];
              return (
                <div
                  key={pyq.id}
                  className="rounded-2xl bg-[#FFF8F2] border border-[#F3ECE6] p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#F3ECE6] text-[10px] font-extrabold text-[#FF8C69]">
                      {pyq.examYear} · {pyq.marks} Marks · {pyq.questionType}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedPyqs((prev) => ({ ...prev, [pyq.id]: !prev[pyq.id] }))
                      }
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#111827] hover:text-[#FF8C69] cursor-pointer"
                    >
                      {revealed ? "Hide Marking Scheme" : "Reveal Marking Scheme"}
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-sm font-bold text-[#111827]">{pyq.question}</p>

                  {revealed && (
                    <div className="space-y-1.5 pt-2 border-t border-[#F3ECE6]">
                      {pyq.structuredAnswer.map((ans, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl bg-white border border-[#F3ECE6] p-2.5 flex items-start justify-between gap-2 text-xs"
                        >
                          <span className="text-[#111827]">{ans.point}</span>
                          <span className="px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#065F46] font-bold shrink-0">
                            {ans.markAllocation}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <textarea
            rows={2}
            value={vivaAnswer}
            onChange={(e) => setVivaAnswer(e.target.value)}
            placeholder="Jot down your oral or rough practice answer here…"
            className="w-full rounded-2xl bg-[#FFF8F2] border border-[#F3ECE6] p-3.5 text-xs text-[#111827] outline-none focus:border-[#FF8C69]"
          />
        </section>
      )}
        </>
      )}
    </div>
  );
}
