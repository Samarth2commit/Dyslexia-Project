"use client";

import { useEffect, useState } from "react";
import {
  BookMarked,
  FileSpreadsheet,
  HelpCircle,
  Play,
  Square,
  Trophy,
  Volume2,
  X,
  Download,
} from "lucide-react";
import { ScienceChapter } from "@/data/science1-data";
import { AdaptiveQuiz } from "./AdaptiveQuiz";
import { downloadBundledRevisionPdf } from "@/lib/revisionPdfExport";

type ToolkitTab = "lmr" | "formulas" | "pyqs" | "audio" | "quiz";

interface MasteryToolkitProps {
  open: boolean;
  initialTab?: ToolkitTab;
  chapter: ScienceChapter;
  onClose: () => void;
  onSaveQuizResult: (
    chapterId: string,
    score: number,
    total: number,
    wrongTopicIds: string[]
  ) => void;
  onReviseTopic: (topicId: string, trickyWords: string[]) => void;
}

export function MasteryToolkit({
  open,
  initialTab = "lmr",
  chapter,
  onClose,
  onSaveQuizResult,
  onReviseTopic,
}: MasteryToolkitProps) {
  const [tab, setTab] = useState<ToolkitTab>(initialTab);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<0.75 | 1>(0.75);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [open]);

  if (!open) return null;

  const handleToggleAudio = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(chapter.audioSummary);
    utterance.rate = speed;
    utterance.lang = "en-IN";
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);
    setIsPlaying(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${chapter.title} Mastery Toolkit`}
      className="fixed inset-0 z-50 flex justify-end"
    >
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 bg-[#111827]/30 backdrop-blur-[2px]"
      />

      <div className="relative z-10 flex h-[100dvh] w-full max-w-2xl flex-col bg-[#FFF8F2] overscroll-y-contain pb-[env(safe-area-inset-bottom)] shadow-[-12px_0_40px_rgba(0,0,0,0.1)]">
        {/* Header */}
        <div className="bg-white border-b border-[#F0E8E0] px-6 py-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FEF3C7] text-[#D97706]">
              <Trophy className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#D97706]">
                Mastery Toolkit • Ch. {chapter.number}
              </p>
              <h2 className="text-lg sm:text-xl font-bold text-[#111827]">
                {chapter.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => downloadBundledRevisionPdf(chapter)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#14281D] hover:bg-[#1E3B2B] px-3.5 py-2 text-xs font-bold text-white"
            >
              <Download className="h-3.5 w-3.5 text-[#F3C853]" />
              <span>Revision PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Mastery Toolkit"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FAF8F5] text-[#111827] hover:bg-[#F0E8E0]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto px-6 py-3 bg-white/70 border-b border-[#F0E8E0]">
          {[
            { id: "lmr", label: "LMR Sheet", icon: BookMarked },
            { id: "formulas", label: "Formula Sheet", icon: FileSpreadsheet },
            { id: "pyqs", label: "Board PYQs", icon: HelpCircle },
            { id: "audio", label: "Audio Summary", icon: Volume2 },
            { id: "quiz", label: "Adaptive Quiz", icon: Trophy },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as ToolkitTab)}
                className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                  active
                    ? "bg-[#111827] text-white"
                    : "bg-white text-[#374151] border border-[#ECE4DA] hover:bg-[#FFF2EC]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {tab === "lmr" && (
            <div className="rounded-3xl bg-white border border-[#F0E8E0] p-6 space-y-3">
              <h3 className="text-base font-bold text-[#111827]">
                Last Minute Revision (LMR) Sheet
              </h3>
              <ul className="space-y-2.5 text-sm sm:text-[15px] font-medium text-[#1F2937] leading-[1.65]">
                {chapter.lmrNotes.map((note, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#FF8C69]" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {tab === "formulas" && (
            <div className="space-y-3">
              {chapter.formulas.map((f) => (
                <div
                  key={f.name}
                  className="rounded-3xl bg-white border border-[#F0E8E0] p-5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-[#111827]">
                      {f.name}
                    </h4>
                    <span className="rounded-full bg-[#DCEEFB] px-3 py-0.5 text-xs font-bold text-[#1E5F8F]">
                      SI: {f.siUnit}
                    </span>
                  </div>
                  <p className="rounded-2xl bg-[#FFF8F2] px-4 py-2.5 font-mono text-base font-bold text-[#111827]">
                    {f.formula}
                  </p>
                  <p className="text-xs font-medium text-[#4B5563]">
                    {f.symbols}
                  </p>
                </div>
              ))}
            </div>
          )}

          {tab === "pyqs" && (
            <div className="space-y-4">
              {chapter.pyqs.map((pyq) => (
                <div
                  key={pyq.id}
                  className="rounded-3xl bg-white border border-[#F0E8E0] p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-block rounded-full bg-[#EAE4FA] px-3 py-0.5 text-[11px] font-bold text-[#533BA6]">
                      {pyq.marks} {pyq.marks === 1 ? "Mark" : "Marks"} • {pyq.questionType}
                    </span>
                    <span className="inline-block rounded-full bg-[#FFF8F2] border border-[#F0E8E0] px-3 py-0.5 text-[11px] font-semibold text-[#6B7280]">
                      {pyq.examYear} • {pyq.verifiedSource}
                    </span>
                  </div>
                  <p className="text-sm sm:text-base font-bold text-[#111827] leading-[1.6]">
                    {pyq.question}
                  </p>
                  <div className="rounded-2xl bg-[#F4FBF7] border border-[#B7E8CE]/60 p-4 space-y-2">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#237A4B]">
                      SSC Board Marking-Scheme Answer
                    </p>
                    <ul className="space-y-2">
                      {pyq.structuredAnswer.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 text-sm font-medium text-[#1F2937] leading-[1.65]"
                        >
                          <span>• {item.point}</span>
                          <span className="shrink-0 self-start rounded-full bg-white border border-[#237A4B]/30 px-2.5 py-0.5 text-[11px] font-bold text-[#237A4B]">
                            {item.markAllocation}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "audio" && (
            <div className="rounded-3xl bg-white border border-[#F0E8E0] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-base font-bold text-[#111827]">
                  Quick Conclusion Audio Player
                </h3>
                <div className="flex items-center gap-2">
                  {([0.75, 1] as const).map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => setSpeed(rate)}
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        speed === rate
                          ? "bg-[#111827] text-white"
                          : "bg-[#F3ECE6] text-[#374151]"
                      }`}
                    >
                      {rate}x Speed
                    </button>
                  ))}
                </div>
              </div>

              <p
                className={`rounded-2xl p-4 text-[15px] font-medium leading-[1.8] transition-colors ${
                  isPlaying
                    ? "bg-[#FFFBEB] border border-[#F59E0B]/50 text-[#111827]"
                    : "bg-[#FAF8F5] text-[#374151]"
                }`}
              >
                {chapter.audioSummary}
              </p>

              <button
                type="button"
                onClick={handleToggleAudio}
                className="w-full flex items-center justify-center gap-2 rounded-full bg-[#14281D] px-5 py-3.5 text-sm font-bold text-white hover:bg-[#1E3B2B] transition-colors"
              >
                {isPlaying ? (
                  <>
                    <Square className="h-4 w-4 fill-current text-[#FBBF24]" />
                    <span>Pause Audio Summary</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current text-[#FBBF24]" />
                    <span>Play Chapter Summary ({speed}x)</span>
                  </>
                )}
              </button>
            </div>
          )}

          {tab === "quiz" && (
            <AdaptiveQuiz
              chapterId={chapter.id}
              questions={chapter.quiz}
              topics={chapter.topics}
              onSaveResult={onSaveQuizResult}
              onReviseTopic={(topicId, words) => {
                onClose();
                onReviseTopic(topicId, words);
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
