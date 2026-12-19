"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Volume2,
  VolumeX,
  X,
  Maximize2,
  Minimize2,
  Flame,
} from "lucide-react";
import { TRICKY_WORDS, type TrickyWord } from "@/data/science1-data";
import type {
  CompanionContext,
  CompanionMessage,
  CompanionMode,
  CompanionScope,
  MascotMood,
} from "@/types/companion";
import { MascotAvatar } from "@/components/companion/MascotAvatar";
import { TrickyWordModal } from "@/components/science/TrickyWordModal";

interface StudyCompanionDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  mood: MascotMood;
  onMoodChange: (mood: MascotMood) => void;
  context: CompanionContext;
  scope: CompanionScope;
  onScopeChange: (scope: CompanionScope) => void;
  mode: CompanionMode;
  onModeChange: (mode: CompanionMode) => void;
  messages: CompanionMessage[];
  isLoading: boolean;
  isListeningVoice: boolean;
  speakingMessageId: string | null;
  onAsk: (question: string) => void;
  onFeedback: (id: string, rating: "up" | "down") => void;
  onSpeak: (msg: CompanionMessage) => void;
  onToggleVoice: (onTranscript: (text: string) => void) => void;
  onClearChat: () => void;
}

const STARTER_CHIPS = [
  "Explain this in super simple words",
  "Give me an everyday analogy",
  "Solve an example step-by-step",
  "What Board exam questions come from here?",
  "Quiz me on this topic",
];

export function StudyCompanionDrawer({
  isOpen,
  onClose,
  mood,
  onMoodChange,
  context,
  scope,
  onScopeChange,
  mode,
  onModeChange,
  messages,
  isLoading,
  isListeningVoice,
  speakingMessageId,
  onAsk,
  onFeedback,
  onSpeak,
  onToggleVoice,
  onClearChat,
}: StudyCompanionDrawerProps) {
  const [input, setInput] = useState("");
  const [slowWaitHint, setSlowWaitHint] = useState(false);

  useEffect(() => {
    const handleDemoPrefill = (e: Event) => {
      const detail = (e as CustomEvent<{ prompt?: string; autoSend?: boolean }>).detail;
      if (detail?.prompt && !detail.autoSend) {
        setInput(detail.prompt);
      } else if (detail?.autoSend) {
        setInput("");
      }
    };
    window.addEventListener("demo:open-sparky", handleDemoPrefill);
    return () => {
      window.removeEventListener("demo:open-sparky", handleDemoPrefill);
    };
  }, []);

  useEffect(() => {
    if (!isLoading) {
      const t = window.setTimeout(() => setSlowWaitHint(false), 0);
      return () => window.clearTimeout(t);
    }
    const timer = window.setTimeout(() => setSlowWaitHint(true), 4000);
    return () => window.clearTimeout(timer);
  }, [isLoading]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTrickyWord, setActiveTrickyWord] = useState<TrickyWord | null>(
    null
  );
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [isOpen, messages.length, isLoading]);

  useEffect(() => {
    if (!isOpen) return;
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const statusLine = isLoading
    ? context.chapterTitle
      ? `Searching Ch ${context.chapterNumber}: ${context.chapterTitle}...`
      : "Searching Balbharati textbooks..."
    : isListeningVoice
    ? "Listening to your voice..."
    : mood === "celebrating"
    ? "Woohoo! Keep going!"
    : mood === "encouraging"
    ? "Take your time—I'm right here with you."
    : "Ask me any doubt from your textbook!";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    const q = input;
    setInput("");
    onAsk(q);
  };

  const renderInlineTricky = (text: string) => {
    const parts = text.split(/(\[\[[^\]]+\]\]|\[[^\]]+\]\([^)]+\)|https?:\/\/[^\s)]+)/g);
    return parts.map((part, idx) => {
      const mdLink = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (mdLink) {
        const [, linkLabel, url] = mdLink;
        const isInternal = url.startsWith("/");
        if (isInternal) {
          return (
            <Link
              key={idx}
              href={url}
              className="mx-0.5 inline-flex items-center rounded-lg bg-[#FFF2EC] border border-[#FF8C69]/40 px-2 py-0.5 text-xs font-bold text-[#C2410C] underline underline-offset-2"
            >
              {linkLabel}
            </Link>
          );
        }
        return (
          <a
            key={idx}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="mx-0.5 inline-flex items-center rounded-lg bg-[#FFF2EC] border border-[#FF8C69]/40 px-2 py-0.5 text-xs font-bold text-[#C2410C] underline underline-offset-2"
          >
            {linkLabel}
          </a>
        );
      }

      if (/^https?:\/\//.test(part)) {
        return (
          <a
            key={idx}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="mx-0.5 underline font-semibold text-[#C2410C] break-all"
          >
            {part}
          </a>
        );
      }

      const m = part.match(/^\[\[([^\]|]+)(?:\|([^\]]+))?\]\]$/);
      if (!m) return <span key={idx}>{part}</span>;
      const key = m[1];
      const wordObj = TRICKY_WORDS[key];
      const label = m[2] || wordObj?.word || key;
      if (!wordObj) return <span key={idx}>{label}</span>;
      return (
        <button
          key={idx}
          type="button"
          onClick={() => setActiveTrickyWord(wordObj)}
          className="mx-0.5 inline-flex items-center rounded-lg bg-[#FEF3C7] border border-[#F59E0B]/45 px-1.5 py-0.5 text-xs font-bold text-[#92400E] underline decoration-dotted underline-offset-2"
        >
          {label}
        </button>
      );
    });
  };

  return (
    <>
      <aside
        role="dialog"
        aria-label="Sparky AI Study Companion"
        className={`fixed bottom-4 right-4 max-md:bottom-2 max-md:right-2 max-md:left-2 z-50 rounded-3xl glass-surface shadow-2xl border border-[var(--surface-border)] flex flex-col overflow-hidden overscroll-y-contain transition-all duration-200 ${
          isExpanded
            ? "w-[680px] max-w-[calc(100vw-2rem)] max-md:max-w-none max-md:w-auto h-[650px] max-h-[88dvh]"
            : "w-[395px] max-w-[calc(100vw-2rem)] max-md:max-w-none max-md:w-auto h-[540px] max-h-[82dvh]"
        }`}
      >
        {/* Header with Animated Sparky */}
        <header className="bg-[var(--surface-card)] border-b border-[var(--surface-border)] px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <MascotAvatar mood={mood} size={44} />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-extrabold text-[var(--foreground)]">
                  Sparky
                </h2>
                <span className="rounded-full bg-[#FFF2EC] px-2 py-0.5 text-[10px] font-bold text-[#D95D39]">
                  SSC Tutor
                </span>
              </div>
              <p className="text-[11px] font-medium text-[var(--muted)] truncate">
                {statusLine}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <Link
              href="/calendar"
              onClick={onClose}
              title="Open Topic Mastery Heatmap"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-[11px] font-bold text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors"
            >
              <Flame className="w-3 h-3 text-[var(--accent-text)]" />
              <span>Heatmap</span>
            </Link>
            <button
              type="button"
              onClick={() => setIsExpanded((v) => !v)}
              aria-label={isExpanded ? "Compact Sparky window" : "Expand Sparky window"}
              title={isExpanded ? "Compact view" : "Expand for diagrams & links"}
              className="w-8 h-8 rounded-full bg-[var(--surface-soft)] hover:opacity-80 flex items-center justify-center text-[var(--foreground)]"
            >
              {isExpanded ? (
                <Minimize2 className="w-3.5 h-3.5" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )}
            </button>
            {messages.length > 0 && (
              <button
                type="button"
                onClick={onClearChat}
                aria-label="Clear chat history"
                title="Clear chat"
                className="w-8 h-8 rounded-full bg-[var(--surface-soft)] hover:opacity-80 flex items-center justify-center text-[var(--foreground)]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Sparky Companion"
              data-demo="sparky-close"
              className="w-8 h-8 rounded-full bg-[var(--surface-soft)] hover:opacity-80 flex items-center justify-center text-[var(--foreground)]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Context Badge Strip & Scope Switcher */}
        <div className="bg-white/85 border-b border-[#F0E8E0] px-5 py-3 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#1E4E79]">
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              {context.subjectName}
              {context.chapterNumber ? ` • Ch ${context.chapterNumber}` : ""}
              {context.topicTitle ? ` • ${context.topicTitle}` : ""}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-full bg-[#F3ECE6] p-0.5">
              {(
                [
                  { id: "topic", label: "This Topic" },
                  { id: "chapter", label: "Full Chapter" },
                  { id: "all_books", label: "All SSC Books" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onScopeChange(item.id)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                    scope === item.id
                      ? "bg-[#111827] text-white"
                      : "text-[#4B5563] hover:text-[#111827]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                onModeChange(mode === "simple" ? "in_depth" : "simple")
              }
              className={`rounded-full px-3 py-1 text-[11px] font-bold border transition-colors ${
                mode === "simple"
                  ? "bg-[#D6F3EE] border-[#74C9BC] text-[#0F766E]"
                  : "bg-[#EAE4FA] border-[#9E8AE8] text-[#4C1D95]"
              }`}
            >
              {mode === "simple" ? "🐢 Simple Mode" : "📖 Full Depth Mode"}
            </button>
          </div>
        </div>

        {/* Chat Stream */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {messages.length === 0 && (
            <div className="rounded-3xl bg-white border border-[#F0E8E0] p-5 space-y-3 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
              <p className="text-sm font-bold text-[#111827]">
                Hi! I&apos;m Sparky — your patient SSC study buddy.
              </p>
              <p className="text-xs text-[#4B5563] leading-[1.6]">
                Pick a quick prompt below or speak/type any question from your
                Balbharati textbook:
              </p>
              <div className="flex flex-wrap gap-2">
                {STARTER_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => onAsk(chip)}
                    className="rounded-full bg-[#FFF8F2] border border-[#E5E7EB] px-3 py-1.5 text-xs font-semibold text-[#111827] hover:border-[#FF8C69] hover:bg-[#FFF2EC] transition-colors text-left"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg) =>
            msg.role === "user" ? (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-[85%] rounded-3xl rounded-br-md bg-[#111827] px-4 py-3 text-sm font-medium text-white leading-[1.6]">
                  {msg.content}
                </div>
              </div>
            ) : (
              <div
                key={msg.id}
                className="rounded-3xl bg-white border border-[#F0E8E0] p-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3"
              >
                {msg.offlineFallback && (
                  <span className="inline-block rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[10px] font-bold text-[#92400E]">
                    Rate limit / offline mode — answering from textbook notes
                  </span>
                )}

                <div
                  data-demo="sparky-reply"
                  className="text-[14px] font-medium text-[#111827] leading-[1.8] tracking-[0.015em] whitespace-pre-line"
                >
                  {renderInlineTricky(msg.content)}
                </div>

                {msg.analogy && (
                  <div className="rounded-2xl bg-[#FFFBEB] border border-[#F59E0B]/30 px-3.5 py-2.5 text-xs text-[#78350F] leading-[1.6] flex items-start gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-[#D97706] shrink-0 mt-0.5" />
                    <span>
                      <strong>Everyday Analogy: </strong>
                      {msg.analogy}
                    </span>
                  </div>
                )}

                {msg.formulaBlock && msg.formulaBlock.equation && (
                  <div className="rounded-2xl bg-[#EEF6FF] border border-[#74B4E6]/40 px-3.5 py-2.5 space-y-1">
                    <p className="font-mono text-xs font-bold text-[#1E4E79]">
                      {msg.formulaBlock.equation}
                    </p>
                    <p className="text-[11px] text-[#374151]">
                      {msg.formulaBlock.meaning}
                    </p>
                  </div>
                )}

                {msg.citations && msg.citations.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {msg.citations.map((cit, cIdx) => (
                      <Link
                        key={cIdx}
                        href={cit.href || "/study/science-1"}
                        onClick={onClose}
                        className="rounded-full bg-[#F3ECE6] hover:bg-[#FFE3D6] px-2.5 py-1 text-[11px] font-bold text-[#374151] transition-colors"
                      >
                        Source: {cit.book}, Ch {cit.chapter}, p.{cit.page} •{" "}
                        {cit.section}
                      </Link>
                    ))}
                  </div>
                )}

                {/* Read Aloud + Feedback */}
                <div className="flex items-center justify-between pt-2 border-t border-[#F3ECE6]">
                  <button
                    type="button"
                    onClick={() => onSpeak(msg)}
                    aria-label="Read answer aloud"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F8F5] px-3 py-1 text-[11px] font-bold text-[#1F6F65]"
                  >
                    {speakingMessageId === msg.id ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5" />
                        <span>Stop</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Read Aloud</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onFeedback(msg.id, "up")}
                      aria-label="Helpful answer"
                      className={`p-1.5 rounded-full ${
                        msg.rating === "up"
                          ? "bg-[#E8F8EE] text-[#237A4B]"
                          : "text-[#9CA3AF] hover:text-[#111827]"
                      }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onFeedback(msg.id, "down")}
                      aria-label="Needs simpler explanation"
                      className={`p-1.5 rounded-full ${
                        msg.rating === "down"
                          ? "bg-[#FEE2E2] text-[#B91C1C]"
                          : "text-[#9CA3AF] hover:text-[#111827]"
                      }`}
                    >
                      <ThumbsDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Rufus-Style Follow-Up Action Chips */}
                {msg.followUpQuestions && msg.followUpQuestions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {msg.followUpQuestions.map((fq, fIdx) => (
                      <button
                        key={fIdx}
                        type="button"
                        onClick={() => onAsk(fq)}
                        className="rounded-full border border-[#ECE4DA] bg-[#FFFDF9] px-2.5 py-1 text-[11px] font-semibold text-[#4B5563] hover:border-[#FF8C69] hover:text-[#D95D39]"
                      >
                        {fq}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )
          )}

          {isLoading && (
            <div className="rounded-3xl bg-white border border-[#F0E8E0] p-4 flex items-center gap-3">
              <MascotAvatar mood="thinking" size={36} />
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-[#6B7280]">
                  Sparky is reading your Balbharati textbook...
                </p>
                {slowWaitHint && (
                  <p className="text-[11px] text-[#9E3B1B] font-semibold">
                    Waking up AI server (may take up to 40s on first load)...
                  </p>
                )}
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Multi-Modal Input Bar */}
        <form
          onSubmit={handleSubmit}
          className="bg-white border-t border-[#E5E7EB] p-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))] flex items-center gap-2"
        >
          <button
            type="button"
            onClick={() => onToggleVoice((text) => setInput(text))}
            aria-label={isListeningVoice ? "Stop voice input" : "Speak your doubt"}
            className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center transition-colors ${
              isListeningVoice
                ? "bg-[#FF8C69] text-white"
                : "bg-[#F3ECE6] text-[#374151] hover:bg-[#E8DFD6]"
            }`}
          >
            {isListeningVoice ? (
              <MicOff className="w-4 h-4" />
            ) : (
              <Mic className="w-4 h-4" />
            )}
          </button>

          <input
            type="text"
            value={input}
            onFocus={() => onMoodChange("listening")}
            onBlur={() => {
              if (!isLoading && !isListeningVoice) onMoodChange("idle");
            }}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask any doubt or tap the mic..."
            data-demo="sparky-input"
            aria-label="Ask Sparky a question"
            className="flex-1 rounded-full border border-[#E5E7EB] bg-[#FFFDF9] px-4 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#FF8C69]"
          />

          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            aria-label="Send question"
            data-demo="sparky-send"
            className="w-10 h-10 shrink-0 rounded-full bg-[#111827] text-white flex items-center justify-center hover:bg-[#374151] disabled:opacity-45"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </aside>

      <TrickyWordModal
        word={activeTrickyWord}
        onClose={() => setActiveTrickyWord(null)}
        onOpenInteractiveModel={onClose}
        onLearnMore={onClose}
      />
    </>
  );
}
