"use client";

import { useEffect, useState } from "react";
import { ExternalLink, Play, Sparkles, Square, X } from "lucide-react";
import { TrickyWord } from "@/data/science1-data";

interface TrickyWordModalProps {
  word: TrickyWord | null;
  onClose: () => void;
  onOpenInteractiveModel: () => void;
  onLearnMore: () => void;
}

export function TrickyWordModal({
  word,
  onClose,
  onOpenInteractiveModel,
  onLearnMore,
}: TrickyWordModalProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    if (word) {
      document.addEventListener("keydown", handleKey);
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prevOverflow;
        document.removeEventListener("keydown", handleKey);
        if (typeof window !== "undefined" && "speechSynthesis" in window) {
          window.speechSynthesis.cancel();
        }
      };
    }
    return () => {
      document.removeEventListener("keydown", handleKey);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [word, onClose]);

  if (!word) return null;

  const handlePlayAudio = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      `${word.word}. ${word.plainMeaning}`
    );
    utterance.rate = 0.85;
    utterance.lang = "en-IN";
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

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
        className="fixed inset-0 bg-[#111827]/30 backdrop-blur-[2px]"
      />

      <div className="relative z-10 w-full max-w-md max-md:max-w-none rounded-[28px] max-md:rounded-b-none max-md:rounded-t-3xl bg-[#FFFDF9] border border-[#ECE4DA] p-6 max-md:pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-[0_20px_50px_rgba(0,0,0,0.14)] space-y-4">
        {/* Top Row: Header tag + Close */}
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#2E5E4E]">
            TRICKY WORD POP-OUT
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tricky word modal"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#4B5563] hover:bg-[#F3ECE6] hover:text-[#111827] transition-colors"
          >
            <X className="h-4 w-4" strokeWidth={2.2} />
          </button>
        </div>

        {/* Overlapping Mint + Coral Dots + Word Title + Coral Phonetic */}
        <div className="flex items-start gap-3.5 pt-1">
          <div aria-hidden="true" className="relative mt-1.5 flex items-center shrink-0">
            <span className="h-5 w-5 rounded-full bg-[#649D89]" />
            <span className="-ml-2 h-5 w-5 rounded-full bg-[#DF856C] opacity-90" />
          </div>
          <div>
            <h3
              id="tricky-word-title"
              className="text-2xl font-bold text-[#111827] leading-tight"
            >
              {word.word}
            </h3>
            <p className="mt-0.5 text-sm font-semibold text-[#D96B4F]">
              {word.phonetic}
            </p>
          </div>
        </div>

        {/* Soft Neutral Box 1: PLAIN MEANING */}
        <div className="rounded-2xl bg-[#F7F3EC] border border-[#EBE3D8] p-4 space-y-1.5">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#4B5563]">
            PLAIN MEANING
          </p>
          <p className="text-[15px] font-medium text-[#1F2937] leading-[1.6]">
            {word.plainMeaning}
          </p>
        </div>

        {/* Soft Neutral Box 2: MENTAL PICTURE + Sky-to-Ground Visual for Gravity */}
        <div className="rounded-2xl bg-[#F7F3EC] border border-[#EBE3D8] p-4 space-y-2">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#C87A19]">
            MENTAL PICTURE
          </p>
          <p className="text-sm font-medium text-[#1F2937] leading-[1.55]">
            {word.mentalPicture}
          </p>
          {/grav|fall|accel/i.test(word.word) && (
            <svg viewBox="0 0 280 90" className="w-full h-24 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE]">
              <rect width="280" height="90" fill="#EFF6FF" />
              <circle cx="46" cy="22" r="12" fill="#FDE68A" />
              <text x="70" y="25" fontSize="10" fontWeight="700" fill="#1E3A8A">Sky (Drop Height)</text>
              <line x1="140" y1="18" x2="140" y2="62" stroke="#DC2626" strokeWidth="2.5" strokeDasharray="4 3" />
              <circle cx="140" cy="22" r="6" fill="#EF4444" />
              <polygon points="140,66 135,57 145,57" fill="#DC2626" />
              <text x="154" y="46" fontSize="10" fontWeight="700" fill="#991B1B">Free Fall (9.8 m/s²)</text>
              <rect x="0" y="68" width="280" height="22" fill="#34D399" />
              <text x="140" y="83" textAnchor="middle" fontSize="10" fontWeight="700" fill="#064E3B">
                Ground (Pulled toward Earth&apos;s centre)
              </text>
            </svg>
          )}
          <p className="text-xs font-medium text-[#6B7280] pt-0.5">
            {word.pronunciationHint}
          </p>
        </div>

        {/* Primary Dark Pill Button: Play Pronunciation & Meaning */}
        <button
          type="button"
          onClick={handlePlayAudio}
          className="w-full flex items-center justify-center gap-2.5 rounded-full bg-[#14281D] px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#1E3B2B]"
        >
          {isSpeaking ? (
            <>
              <Square className="h-4 w-4 fill-current text-[#FBBF24]" />
              <span>Stop Audio</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4 fill-current text-[#FBBF24]" />
              <span>Play Pronunciation &amp; Meaning</span>
            </>
          )}
        </button>

        {/* Bottom 2-Button Row */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={() => {
              onClose();
              onLearnMore();
            }}
            className="flex items-center justify-center gap-2 rounded-full bg-[#F7F3EC] border border-[#E5DDD0] px-4 py-2.5 text-sm font-semibold text-[#111827] hover:bg-[#EFE8DC] transition-colors"
          >
            <ExternalLink className="h-4 w-4 text-[#2E5E4E]" />
            <span>Learn More</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenInteractiveModel();
            }}
            className="flex items-center justify-center gap-2 rounded-full bg-[#FCEFD2] border border-[#E8C87A] px-4 py-2.5 text-sm font-semibold text-[#111827] hover:bg-[#F9E4B8] transition-colors"
          >
            <Sparkles className="h-4 w-4 text-[#C87A19]" />
            <span>Interactive Model</span>
          </button>
        </div>
      </div>
    </div>
  );
}
