"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink, Sparkles, Star, Volume2, X } from "lucide-react";
import { TrickyWord } from "@/data/science1-data";
import { useSavedTrickyWords } from "@/hooks/useSavedTrickyWords";
import { generateBackendTts } from "@/lib/platform-api";

interface TrickyWordModalProps {
  word: TrickyWord | null;
  isLoading?: boolean;
  onClose: () => void;
  onOpenInteractiveModel: () => void;
  onLearnMore: () => void;
}

function buildFallbackSyllables(raw: string): string {
  const core = raw.replace(/[^a-zA-Z]/g, "");
  if (core.length < 5) return raw;
  const chunks = core.match(
    /[^aeiouyAEIOUY]*[aeiouyAEIOUY]+(?:[^aeiouyAEIOUY](?![aeiouyAEIOUY]))?/g
  );
  if (!chunks || chunks.length <= 1) return raw;
  return chunks.join(" · ");
}

export function TrickyWordModal({
  word,
  isLoading = false,
  onClose,
  onOpenInteractiveModel,
  onLearnMore,
}: TrickyWordModalProps) {
  const [activeSpeed, setActiveSpeed] = useState<"normal" | "slow" | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { isSaved, toggleSaveWord } = useSavedTrickyWords();

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setActiveSpeed(null);
  };

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (word || isLoading) {
      document.addEventListener("keydown", handleKey);
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prevOverflow;
        document.removeEventListener("keydown", handleKey);
        stopAudio();
      };
    }
    return () => {
      document.removeEventListener("keydown", handleKey);
      stopAudio();
    };
  }, [word, isLoading, onClose]);

  if (!word && !isLoading) return null;

  const speakWord = async (mode: "normal" | "slow") => {
    if (!word) return;
    if (activeSpeed === mode) {
      stopAudio();
      return;
    }
    stopAudio();
    const rate = mode === "slow" ? 0.65 : 1.0;

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(word.word);
      utterance.rate = rate;
      utterance.lang = "en-IN";
      utterance.onend = () => setActiveSpeed(null);
      utterance.onerror = () => setActiveSpeed(null);
      setActiveSpeed(mode);
      window.speechSynthesis.speak(utterance);
      return;
    }

    try {
      setActiveSpeed(mode);
      const res = await generateBackendTts({
        text: word.word,
        rate: mode === "slow" ? "-35%" : "+0%",
        cache_key: `word_${word.key}_${mode}`,
      });
      const audio = new Audio(res.audio_url);
      audioRef.current = audio;
      audio.onended = () => setActiveSpeed(null);
      audio.onerror = () => setActiveSpeed(null);
      await audio.play();
    } catch {
      setActiveSpeed(null);
    }
  };

  const syllablesDisplay = word ? word.syllables || buildFallbackSyllables(word.word) : "";
  const contextText = word ? word.context_meaning || word.plainMeaning : "";
  const generalText = word ? word.general_meaning || word.mentalPicture || word.plainMeaning : "";
  const saved = word ? isSaved(word.key || word.word) : false;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tricky-word-title"
      className="fixed inset-0 z-50 flex items-center max-md:items-end justify-center p-4 max-md:p-0"
    >
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
      />

      <div
        data-demo="tricky-word-popover"
        className="relative z-10 w-full max-w-md max-md:max-w-none rounded-[28px] max-md:rounded-b-none max-md:rounded-t-3xl bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)] p-6 max-md:pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-[0_20px_50px_rgba(0,0,0,0.18)] space-y-4"
      >
        {isLoading && !word ? (
          <div className="space-y-4 animate-pulse" data-testid="tricky-word-skeleton">
            <div className="flex items-center justify-between">
              <div className="h-4 w-32 rounded-full bg-[var(--bg-surface)]" />
              <button
                type="button"
                data-demo="tricky-close-btn"
                onClick={onClose}
                aria-label="Close tricky word modal"
                className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="h-8 w-48 rounded-xl bg-[var(--bg-surface)]" />
            <div className="h-12 w-full rounded-2xl bg-[var(--bg-surface)]" />
            <div className="h-20 w-full rounded-2xl bg-[var(--bg-surface)]" />
            <div className="h-16 w-full rounded-2xl bg-[var(--bg-surface)]" />
          </div>
        ) : word ? (
          <>
            {/* Top Row */}
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--accent-text)]">
                Word Decoder
              </span>
              <button
                type="button"
                data-demo="tricky-close-btn"
                onClick={onClose}
                aria-label="Close tricky word modal"
                className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] transition-colors"
              >
                <X className="h-4 w-4" strokeWidth={2.2} />
              </button>
            </div>

            {/* 1. Header Row: Word + Part of Speech Pill + Visual Cue */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                {word.visual_cue && (
                  <span aria-hidden="true" className="text-2xl leading-none">
                    {word.visual_cue}
                  </span>
                )}
                <h3
                  id="tricky-word-title"
                  className="text-2xl font-bold text-[var(--text-primary)] leading-tight"
                >
                  {word.word}
                </h3>
                {word.part_of_speech && (
                  <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent-soft-text)]">
                    {word.part_of_speech}
                  </span>
                )}
              </div>
            </div>

            {/* 2. Wikipedia-Style Pronunciation Strip */}
            <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <span className="text-sm font-bold text-[var(--text-primary)] tracking-wide">
                  {syllablesDisplay}
                </span>
                <span className="text-xs font-semibold text-[var(--accent-text)]">
                  /{word.phonetic}/
                </span>
                {word.ipa && (
                  <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                    {word.ipa}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => speakWord("normal")}
                  aria-label="Listen at normal speed"
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    activeSpeed === "normal"
                      ? "bg-[var(--accent-primary)] text-[var(--accent-on-primary)]"
                      : "bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                  }`}
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>{activeSpeed === "normal" ? "Playing..." : "🔊 Listen"}</span>
                </button>
                <button
                  type="button"
                  data-demo="tricky-word-slow-audio"
                  onClick={() => speakWord("slow")}
                  aria-label="Listen slowly for syllable decoding"
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    activeSpeed === "slow"
                      ? "bg-[var(--accent-primary)] text-[var(--accent-on-primary)]"
                      : "bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                  }`}
                >
                  <span>{activeSpeed === "slow" ? "Slow..." : "🐢 Slow (0.65x)"}</span>
                </button>
              </div>
            </div>

            {/* 3. Meaning & Grammar Body (Max 3 Scannable Blocks) */}
            <div className="space-y-2.5">
              <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] border-l-4 border-l-[var(--accent-primary)] p-3.5 space-y-1">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--accent-text)]">
                  In this concept
                </p>
                <p className="text-sm font-medium text-[var(--text-primary)] leading-[1.6]">
                  {contextText}
                </p>
              </div>

              <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3.5 space-y-1">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-secondary)]">
                  Everyday meaning
                </p>
                <p className="text-sm font-medium text-[var(--text-primary)] leading-[1.55]">
                  {generalText}
                </p>
              </div>

              {word.grammar_hint && (
                <p className="px-1 text-xs font-medium text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-primary)]">Grammar:</strong>{" "}
                  {word.grammar_hint}
                </p>
              )}
            </div>

            {/* 4. Footer Actions */}
            <div className="pt-1 space-y-2">
              <button
                type="button"
                onClick={() => toggleSaveWord(word)}
                className={`flex w-full items-center justify-center gap-2 rounded-full py-2.5 px-4 text-xs sm:text-sm font-bold transition-colors ${
                  saved
                    ? "bg-[var(--accent-primary)] text-[var(--accent-on-primary)]"
                    : "bg-[var(--accent-soft)] text-[var(--accent-soft-text)] hover:opacity-90"
                }`}
              >
                <Star className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
                <span>{saved ? "Saved in My Tricky Words" : "☆ Save to My Tricky Words"}</span>
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenInteractiveModel();
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 px-3 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                  <span>Interactive Model</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onLearnMore();
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 px-3 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors"
                >
                  <span>Topic Videos</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
