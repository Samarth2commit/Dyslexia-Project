"use client";

import { useRef, useState } from "react";
import { BookMarked, Eye, FlaskConical, HelpCircle, Lightbulb, Loader2, Sparkles, Type, Volume2, VolumeX } from "lucide-react";
import { AdaptiveBlock, TextbookCallout, TRICKY_WORDS, TrickyWord } from "@/data/science1-data";
import { generateBackendTts } from "@/lib/platform-api";
import { BACKEND_URL } from "@/lib/textbook-api";

interface AdaptiveReaderProps {
  blocks: AdaptiveBlock[];
  highlightWords?: string[];
  extraTrickyWords?: Record<string, TrickyWord>;
  onSelectTrickyWord: (word: TrickyWord) => void;
  onOpenGlossary?: () => void;
}

const CALLOUT_STYLES: Record<
  TextbookCallout["type"],
  { bg: string; border: string; badge: string; labelColor: string }
> = {
  "Try this": {
    bg: "bg-[#DCEEFB]/45",
    border: "border-[#74B4E6]/50",
    badge: "bg-[#DCEEFB] text-[#1E4E79]",
    labelColor: "text-[#1E4E79]",
  },
  "Use your brain power!": {
    bg: "bg-[#EAE4FA]/50",
    border: "border-[#9E8AE8]/50",
    badge: "bg-[#EAE4FA] text-[#4C1D95]",
    labelColor: "text-[#4C1D95]",
  },
  "Do you know?": {
    bg: "bg-[#D6F3EE]/45",
    border: "border-[#74C9BC]/50",
    badge: "bg-[#D6F3EE] text-[#115E59]",
    labelColor: "text-[#115E59]",
  },
  "Always remember": {
    bg: "bg-[#FBE4D8]/55",
    border: "border-[#F09D75]/55",
    badge: "bg-[#FBE4D8] text-[#9A3412]",
    labelColor: "text-[#9A3412]",
  },
  "Can you recall?": {
    bg: "bg-[#F5ECD7]/60",
    border: "border-[#EBC46A]/60",
    badge: "bg-[#F5ECD7] text-[#854D0E]",
    labelColor: "text-[#854D0E]",
  },
};

function stripTokens(raw: string): string {
  return raw.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, k, label) =>
    label || TRICKY_WORDS[k]?.word || k
  );
}

export function AdaptiveReader({
  blocks,
  highlightWords = [],
  extraTrickyWords = {},
  onSelectTrickyWord,
  onOpenGlossary,
}: AdaptiveReaderProps) {
  const mergedTrickyWords = { ...TRICKY_WORDS, ...extraTrickyWords };
  const [dyslexiaSpacing, setDyslexiaSpacing] = useState(true);
  const [fontSize, setFontSize] = useState(17);
  const [rulerEnabled, setRulerEnabled] = useState(false);
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
  const [isReadingAll, setIsReadingAll] = useState(false);
  const [readingBlockId, setReadingBlockId] = useState<string | null>(null);
  const [isLoadingAudio, setIsLoadingAudio] = useState<boolean>(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stopAnyAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  };

  const playWithTtsOrFallback = (text: string, onEnd: () => void) => {
    setIsLoadingAudio(true);
    generateBackendTts({ text, rate: "-10%" })
      .then((res) => {
        setIsLoadingAudio(false);
        const audioSrc = res.audio_url.startsWith("http")
          ? res.audio_url
          : `${BACKEND_URL}${res.audio_url}`;
        const audio = new Audio(audioSrc);
        audioRef.current = audio;
        audio.onended = onEnd;
        audio.onerror = onEnd;
        audio.play().catch(() => {
          onEnd();
        });
      })
      .catch(() => {
        setIsLoadingAudio(false);
        if (typeof window === "undefined" || !("speechSynthesis" in window)) {
          onEnd();
          return;
        }
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.85;
        utterance.lang = "en-IN";
        utterance.onend = onEnd;
        utterance.onerror = onEnd;
        window.speechSynthesis.speak(utterance);
      });
  };

  const handleReadAloud = () => {
    if (isReadingAll) {
      stopAnyAudio();
      setIsReadingAll(false);
      setReadingBlockId(null);
      return;
    }

    stopAnyAudio();
    setReadingBlockId(null);
    const plainText = blocks
      .map((b) => {
        const parts = [b.heading ? `${b.heading}.` : "", stripTokens(b.text)];
        if (b.derivationSteps?.length) {
          parts.push(b.derivationSteps.map(stripTokens).join(". "));
        }
        return parts.filter(Boolean).join(" ");
      })
      .join(" ");

    setIsReadingAll(true);
    playWithTtsOrFallback(plainText, () => setIsReadingAll(false));
  };

  const handleReadBlock = (block: AdaptiveBlock) => {
    if (readingBlockId === block.id) {
      stopAnyAudio();
      setReadingBlockId(null);
      return;
    }

    stopAnyAudio();
    setIsReadingAll(false);
    const parts = [
      block.heading ? `${block.heading}.` : "",
      stripTokens(block.text),
      block.derivationSteps ? block.derivationSteps.map(stripTokens).join(". ") : "",
      `Everyday analogy: ${stripTokens(block.analogy)}`,
    ];
    setReadingBlockId(block.id);
    playWithTtsOrFallback(parts.filter(Boolean).join(" "), () => setReadingBlockId(null));
  };

  const renderBlockText = (rawText: string) => {
    const parts = rawText.split(/(\[\[[^\]]+\]\])/g);
    return parts.map((part, idx) => {
      const match = part.match(/^\[\[([^\]|]+)(?:\|([^\]]+))?\]\]$/);
      if (!match) {
        return <span key={idx}>{part}</span>;
      }

      const key = match[1];
      const display = match[2] || mergedTrickyWords[key]?.word || key;
      const wordObj = mergedTrickyWords[key];
      const isQuizHighlighted = highlightWords.includes(key);

      if (!wordObj) {
        return <span key={idx}>{display}</span>;
      }

      return (
        <button
          key={idx}
          type="button"
          onClick={() => onSelectTrickyWord(wordObj)}
          aria-label={`Explain tricky word: ${wordObj.word}`}
          className={`mx-0.5 inline-flex items-center rounded-lg px-2 py-0.5 font-semibold underline decoration-dotted underline-offset-4 transition-all duration-150 ${
            isQuizHighlighted
              ? "bg-[#FDE68A] border-2 border-[#D97706] text-[#78350F] decoration-[#92400E]"
              : "bg-[#FEF3C7] border border-[#F59E0B]/45 text-[#92400E] decoration-[#D97706] hover:bg-[#FDE68A]"
          }`}
        >
          {display}
        </button>
      );
    });
  };

  return (
    <div className="space-y-4">
      {/* Dyslexia Reading Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FFFDF9] border border-[#EDE5DC] px-4 py-3 shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setDyslexiaSpacing((prev) => !prev)}
            aria-pressed={dyslexiaSpacing}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
              dyslexiaSpacing
                ? "bg-[#111827] text-white"
                : "bg-[#F3ECE6] text-[#374151] hover:bg-[#E8DFD6]"
            }`}
          >
            <Type className="h-3.5 w-3.5" />
            <span>{dyslexiaSpacing ? "Dyslexia Spacing: ON" : "Standard Spacing"}</span>
          </button>

          <button
            type="button"
            onClick={() => setRulerEnabled((prev) => !prev)}
            aria-pressed={rulerEnabled}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
              rulerEnabled
                ? "bg-[#FF8C69] text-white"
                : "bg-[#F3ECE6] text-[#374151] hover:bg-[#E8DFD6]"
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Reading Ruler</span>
          </button>

          {onOpenGlossary && (
            <button
              type="button"
              onClick={onOpenGlossary}
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]/40 hover:bg-[#FDE68A] transition-colors"
            >
              <BookMarked className="h-3.5 w-3.5" />
              <span>Chapter Glossary</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-semibold text-[#4B5563]">
            <span>Text Size</span>
            <input
              type="range"
              min={15}
              max={21}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              aria-label="Adjust reading text size"
              className="w-20 accent-[#FF8C69]"
            />
            <span className="w-8 text-right font-bold text-[#111827]">
              {fontSize}px
            </span>
          </label>

          <button
            type="button"
            disabled={isLoadingAudio}
            onClick={handleReadAloud}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors disabled:opacity-60 ${
              isReadingAll
                ? "bg-[#14281D] text-white"
                : "bg-[#E6F8F5] text-[#1F6F65] hover:bg-[#D1F2EC]"
            }`}
          >
            {isLoadingAudio && isReadingAll ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Preparing voice...</span>
              </>
            ) : isReadingAll ? (
              <>
                <VolumeX className="h-3.5 w-3.5" />
                <span>Stop Audio</span>
              </>
            ) : (
              <>
                <Volume2 className="h-3.5 w-3.5" />
                <span>Read Aloud (0.85x)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Full-Depth Textbook Concept Sections */}
      <div className="space-y-5">
        {blocks.map((block) => {
          const isFocused = rulerEnabled && activeBlockId === block.id;
          const isBlockReading = readingBlockId === block.id;
          const calloutStyle = block.callout
            ? CALLOUT_STYLES[block.callout.type]
            : null;

          return (
            <section
              key={block.id}
              onMouseEnter={() => setActiveBlockId(block.id)}
              onFocus={() => setActiveBlockId(block.id)}
              className={`rounded-3xl border p-5 sm:p-6 transition-all duration-200 ${
                isFocused
                  ? "bg-[#FFFBEB] border-[#F59E0B]/60 shadow-[0_6px_24px_rgba(245,158,11,0.12)]"
                  : "bg-white border-[#F0E8E0] shadow-[0_4px_20px_rgba(0,0,0,0.03)]"
              }`}
            >
              <div className="flex items-start justify-between gap-3 mb-2">
                {block.heading ? (
                  <h3 className="text-[17px] sm:text-[18px] font-bold text-[#111827] leading-[1.4]">
                    {block.heading}
                  </h3>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  disabled={isLoadingAudio}
                  onClick={() => handleReadBlock(block)}
                  aria-label={
                    isBlockReading
                      ? `Stop reading ${block.heading || "section"}`
                      : `Listen to ${block.heading || "section"}`
                  }
                  className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-bold transition-colors ${
                    isBlockReading
                      ? "bg-[#111827] text-white"
                      : "bg-[#F3ECE6] text-[#374151] hover:bg-[#E8DFD6]"
                  }`}
                >
                  {isBlockReading ? (
                    <>
                      <VolumeX className="h-3.5 w-3.5" />
                      <span>Stop</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>Listen</span>
                    </>
                  )}
                </button>
              </div>

              <div
                style={{ fontSize: `${fontSize}px` }}
                className={`space-y-3 font-medium text-[#111827] ${
                  dyslexiaSpacing
                    ? "leading-[1.85] tracking-[0.02em]"
                    : "leading-[1.7] tracking-normal"
                }`}
              >
                {block.text.split("\n\n").map((para, pIdx) => (
                  <p key={pIdx}>{renderBlockText(para)}</p>
                ))}
              </div>

              {block.derivationSteps && block.derivationSteps.length > 0 && (
                <div className="mt-4 rounded-2xl border border-[#DCEEFB] bg-[#DCEEFB]/30 p-4">
                  <p className="text-[12px] font-extrabold uppercase tracking-wider text-[#1E4E79] mb-2">
                    Step-by-Step Derivation
                  </p>
                  <ol className="space-y-2">
                    {block.derivationSteps.map((step, sIdx) => (
                      <li
                        key={sIdx}
                        className="flex items-start gap-2.5 text-[14px] sm:text-[15px] text-[#111827] leading-[1.7]"
                      >
                        <span className="shrink-0 mt-0.5 px-2 py-0.5 rounded-full bg-white border border-[#74B4E6]/50 text-[11px] font-bold text-[#1E4E79]">
                          Step {sIdx + 1}
                        </span>
                        <span>{renderBlockText(step)}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {block.table && (
                <div className="mt-4 overflow-x-auto rounded-2xl border border-[#E5E7EB]">
                  <table className="w-full text-left border-collapse text-[14px]">
                    <caption className="px-4 py-2.5 text-left text-[12px] font-extrabold uppercase tracking-wider text-[#4B5563] bg-[#F9FAFB] border-b border-[#E5E7EB]">
                      {block.table.caption}
                    </caption>
                    <thead>
                      <tr className="bg-[#FFF8F2] border-b border-[#E5E7EB]">
                        {block.table.headers.map((header, hIdx) => (
                          <th
                            key={hIdx}
                            className="px-4 py-2.5 font-bold text-[#111827]"
                          >
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F3F4F6] bg-white">
                      {block.table.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className="px-4 py-2.5 text-[#374151] leading-[1.6]"
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {block.callout && calloutStyle && (
                <div
                  className={`mt-4 rounded-2xl border p-4 ${calloutStyle.bg} ${calloutStyle.border}`}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider ${calloutStyle.badge}`}
                    >
                      {block.callout.type === "Try this" ? (
                        <FlaskConical className="h-3 w-3" />
                      ) : block.callout.type === "Use your brain power!" ||
                        block.callout.type === "Can you recall?" ? (
                        <HelpCircle className="h-3 w-3" />
                      ) : (
                        <Lightbulb className="h-3 w-3" />
                      )}
                      {block.callout.type}
                    </span>
                    <span className={`text-[14px] font-bold ${calloutStyle.labelColor}`}>
                      {block.callout.title}
                    </span>
                  </div>
                  <p className="text-[14px] text-[#1F2937] leading-[1.7]">
                    {renderBlockText(block.callout.body)}
                  </p>
                </div>
              )}

              <div className="mt-4 pt-3.5 border-t border-[#EFE7DF] flex items-start gap-2.5">
                <Sparkles
                  className="h-4 w-4 shrink-0 text-[#D97706] mt-1"
                  strokeWidth={2.2}
                />
                <p className="text-sm font-medium text-[#374151] leading-[1.65]">
                  <span className="font-bold text-[#B45309]">
                    Everyday Analogy:
                  </span>{" "}
                  {renderBlockText(block.analogy)}
                </p>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
