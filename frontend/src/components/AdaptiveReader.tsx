"use client";

import React, { useRef, useState } from "react";
import {
  Volume2,
  Eye,
  Sparkles,
  BookOpen,
  SlidersHorizontal,
  X,
  ArrowRight,
  CheckCircle2,
  Youtube,
  ExternalLink,
} from "lucide-react";
import {
  ConceptNode,
  GlossaryTerm,
  ReaderFont,
  ReaderPreferences,
  ReaderTint,
} from "@/types/udl";
import {
  ConceptDiagram,
  ConceptVisualPanel,
  GlossaryMiniIcon,
} from "@/components/ConceptDiagram";
import { PlayableModel } from "@/components/PlayableModel";
import {
  fetchGlossaryTerm,
  mapApiGlossaryTerm,
  postTTS,
} from "@/lib/api";

interface AdaptiveReaderProps {
  concept: ConceptNode;
  glossaryTerms: GlossaryTerm[];
  preferences: ReaderPreferences;
  onUpdatePreferences: (prefs: Partial<ReaderPreferences>) => void;
  onLogSignal: (
    signal: "word_lookup" | "audio_play" | "visual_dwell",
    word?: string
  ) => void;
  onProceedToBridge: () => void;
}

const TINT_STYLES: Record<
  ReaderTint,
  {
    label: string;
    cardBg: string;
    textMain: string;
    textMuted: string;
    border: string;
    swatch: string;
    isLight: boolean;
  }
> = {
  "warm-cream": {
    label: "Ryze Cream",
    cardBg: "bg-[#FFFFFF]",
    textMain: "text-[#11221A]",
    textMuted: "text-[#5A6B61]",
    border: "border-[#E6E0D4]",
    swatch: "bg-[#FBF8F1]",
    isLight: true,
  },
  "soft-mint": {
    label: "Soft Sage",
    cardBg: "bg-[#EFF6EB]",
    textMain: "text-[#11221A]",
    textMuted: "text-[#4A5E53]",
    border: "border-[#CFE0C5]",
    swatch: "bg-[#DCE8D5]",
    isLight: true,
  },
  "pale-sky": {
    label: "Calm Sand",
    cardBg: "bg-[#F6F1E5]",
    textMain: "text-[#11221A]",
    textMuted: "text-[#5A6B61]",
    border: "border-[#E3DAC6]",
    swatch: "bg-[#F4EFE4]",
    isLight: true,
  },
  "rise-dark": {
    label: "Forest Dark",
    cardBg: "bg-[#13281F]",
    textMain: "text-[#FBF8F1]",
    textMuted: "text-[#B8C7BE]",
    border: "border-[#254436]",
    swatch: "bg-[#13281F]",
    isLight: false,
  },
};

const FONT_CLASSES: Record<ReaderFont, { label: string; className: string }> = {
  lexend: { label: "Lexend", className: "font-[family-name:var(--font-lexend)]" },
  atkinson: { label: "Atkinson", className: "font-[family-name:var(--font-atkinson)]" },
  jakarta: { label: "Ryze Sans", className: "font-[family-name:var(--font-jakarta)]" },
  "opendyslexic-style": {
    label: "Wide Dyslexic",
    className: "font-[family-name:var(--font-atkinson)] tracking-wide font-medium",
  },
};

export function AdaptiveReader({
  concept,
  glossaryTerms,
  preferences,
  onUpdatePreferences,
  onLogSignal,
  onProceedToBridge,
}: AdaptiveReaderProps) {
  const [activeTerm, setActiveTerm] = useState<GlossaryTerm | null>(null);
  const [activeCardIndex, setActiveCardIndex] = useState<number>(0);
  const [showTypographyBar, setShowTypographyBar] = useState<boolean>(true);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const tint = TINT_STYLES[preferences.tint];
  const fontClass = FONT_CLASSES[preferences.font].className;

  const speakWithBrowserFallback = (text: string, id: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  };

  const speakText = async (
    text: string,
    id: string,
    directAudioUrl?: string,
    word?: string
  ) => {
    onLogSignal("audio_play", word);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    setSpeakingId(id);
    let url = directAudioUrl || "";

    if (!url) {
      try {
        const tts = await postTTS({ text, word, rate: 0.9 });
        url = tts.audio_url || "";
      } catch {
        // Offline or TTS endpoint unavailable -> fall back to browser speech
      }
    }

    if (url && typeof Audio !== "undefined") {
      try {
        const audio = new Audio(url);
        audioRef.current = audio;
        audio.onended = () => setSpeakingId(null);
        audio.onerror = () => speakWithBrowserFallback(text, id);
        await audio.play();
        return;
      } catch {
        // Autoplay or decode failed -> fall back to browser speech
      }
    }

    speakWithBrowserFallback(text, id);
  };

  const handleWordInspect = async (word: string) => {
    onLogSignal("word_lookup", word);
    const localMatch = glossaryTerms.find(
      (t) => t.word.toLowerCase() === word.toLowerCase()
    );
    if (localMatch) {
      setActiveTerm(localMatch);
    }

    try {
      const apiTerm = await fetchGlossaryTerm(word);
      setActiveTerm(mapApiGlossaryTerm(apiTerm));
    } catch {
      if (!localMatch) {
        setActiveTerm({
          id: `gl-local-${word}`,
          conceptId: concept.id,
          word,
          syllables: word.toLowerCase(),
          simpleDefinition: `${word} is a key term in ${concept.title}.`,
          analogy: "Pair this word with the visual diagram for a mental hook.",
          visualType: "catalyst",
        });
      }
    }
  };

  const renderTextWithTrickyWords = (text: string, trickyWords: string[]) => {
    if (!trickyWords.length) return text;
    const escaped = trickyWords.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const regex = new RegExp(`(${escaped.join("|")})`, "gi");
    const parts = text.split(regex);

    return parts.map((part, idx) => {
      const isTricky = trickyWords.some(
        (w) => w.toLowerCase() === part.toLowerCase()
      );
      if (!isTricky) return <React.Fragment key={idx}>{part}</React.Fragment>;
      return (
        <button
          key={idx}
          type="button"
          onClick={() => handleWordInspect(part)}
          className={`inline-flex items-center gap-1 mx-0.5 px-2 py-0.5 rounded-lg border transition-colors font-semibold underline decoration-dotted underline-offset-4 cursor-pointer ${
            tint.isLight
              ? "bg-[#F3C853]/30 text-[#11221A] border-[#D99B26]/50 hover:bg-[#F3C853]/50"
              : "bg-[#F3C853]/20 text-[#F3C853] border-[#F3C853]/40 hover:bg-[#F3C853]/30"
          }`}
          title="Tap for plain meaning & audio"
        >
          <span>{part}</span>
        </button>
      );
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls Toggle */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCE8D5] text-[#11221A] text-xs font-medium mb-2.5">
            <BookOpen className="w-3.5 h-3.5 text-[#2F6B4F]" />
            Adaptive Reader · {concept.subject}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#11221A]">
            {concept.title}
            <span className="text-[#D97757]">.</span>
          </h2>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              speakText(
                concept.audioSummaryScript,
                "concept-summary",
                concept.audioSummaryUrl
              )
            }
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              speakingId === "concept-summary"
                ? "bg-[#13281F] border-[#13281F] text-[#F3C853]"
                : "bg-white border-[#E6E0D4] text-[#11221A] hover:bg-[#F4EFE4]"
            }`}
          >
            <Volume2 className="w-3.5 h-3.5 text-[#2F6B4F]" />
            {speakingId === "concept-summary" ? "Playing Summary..." : "Listen to Summary"}
          </button>

          <button
            type="button"
            onClick={() => setShowTypographyBar((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold bg-white border border-[#E6E0D4] text-[#5A6B61] hover:text-[#11221A] hover:bg-[#F4EFE4] transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Reader Comfort
          </button>
        </div>
      </div>

      {/* Dyslexia Typography & Tint Bar */}
      {showTypographyBar && (
        <div className="rounded-3xl bg-white border border-[#E6E0D4] p-5 grid grid-cols-1 md:grid-cols-4 gap-5 shadow-[0_2px_12px_rgba(17,34,26,0.03)]">
          {/* Font Family */}
          <div>
            <label className="block text-[11px] font-semibold text-[#5A6B61] uppercase tracking-wider mb-2">
              Dyslexia Font
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {(Object.keys(FONT_CLASSES) as ReaderFont[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => onUpdatePreferences({ font: f })}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-medium border text-left transition-colors cursor-pointer ${
                    preferences.font === f
                      ? "bg-[#13281F] border-[#13281F] text-[#FBF8F1]"
                      : "bg-[#FBF8F1] border-[#E6E0D4] text-[#5A6B61] hover:text-[#11221A]"
                  }`}
                >
                  {FONT_CLASSES[f].label}
                </button>
              ))}
            </div>
          </div>

          {/* Reading Tint */}
          <div>
            <label className="block text-[11px] font-semibold text-[#5A6B61] uppercase tracking-wider mb-2">
              Paper Tint
            </label>
            <div className="flex items-center gap-2">
              {(Object.keys(TINT_STYLES) as ReaderTint[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => onUpdatePreferences({ tint: t })}
                  title={TINT_STYLES[t].label}
                  className={`flex-1 py-2 px-1.5 rounded-xl border text-[11px] font-medium flex flex-col items-center gap-1 transition-all cursor-pointer ${
                    preferences.tint === t
                      ? "border-[#13281F] bg-[#F4EFE4] text-[#11221A]"
                      : "border-[#E6E0D4] text-[#5A6B61] hover:border-[#C9C1B0]"
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full border border-black/15 ${TINT_STYLES[t].swatch}`}
                  />
                  <span className="truncate w-full text-center">
                    {TINT_STYLES[t].label.split(" ")[1] ?? TINT_STYLES[t].label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Spacing & Size */}
          <div>
            <label className="block text-[11px] font-semibold text-[#5A6B61] uppercase tracking-wider mb-2">
              Size ({preferences.fontSize}px) &amp; Spacing
            </label>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onUpdatePreferences({ fontSize: Math.max(15, preferences.fontSize - 1) })
                  }
                  className="px-2.5 py-1 rounded-lg bg-[#FBF8F1] border border-[#E6E0D4] text-xs font-semibold text-[#11221A] hover:bg-[#F4EFE4] cursor-pointer"
                >
                  A-
                </button>
                <input
                  type="range"
                  min={1.5}
                  max={2.2}
                  step={0.1}
                  value={preferences.lineHeight}
                  onChange={(e) =>
                    onUpdatePreferences({ lineHeight: parseFloat(e.target.value) })
                  }
                  className="flex-1 accent-[#2F6B4F]"
                  aria-label="Line height"
                />
                <button
                  type="button"
                  onClick={() =>
                    onUpdatePreferences({ fontSize: Math.min(23, preferences.fontSize + 1) })
                  }
                  className="px-2.5 py-1 rounded-lg bg-[#FBF8F1] border border-[#E6E0D4] text-xs font-semibold text-[#11221A] hover:bg-[#F4EFE4] cursor-pointer"
                >
                  A+
                </button>
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#5A6B61]">
                <span>Line height: {preferences.lineHeight.toFixed(1)}×</span>
                <span>Tracking: {(preferences.letterSpacing * 100).toFixed(0)}%</span>
              </div>
            </div>
          </div>

          {/* Reading Ruler */}
          <div className="flex flex-col justify-between">
            <label className="block text-[11px] font-semibold text-[#5A6B61] uppercase tracking-wider mb-2">
              Focus Aid
            </label>
            <button
              type="button"
              onClick={() =>
                onUpdatePreferences({ readingRuler: !preferences.readingRuler })
              }
              className={`w-full py-2.5 px-3.5 rounded-xl border text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                preferences.readingRuler
                  ? "bg-[#DCE8D5] border-[#B8CFA9] text-[#11221A]"
                  : "bg-[#FBF8F1] border-[#E6E0D4] text-[#5A6B61]"
              }`}
            >
              <span className="flex items-center gap-2">
                <Eye className="w-3.5 h-3.5 text-[#2F6B4F]" />
                Focus Card Ruler
              </span>
              <span className="text-[11px] font-bold">
                {preferences.readingRuler ? "ON" : "OFF"}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Concept-Level Visual Diagram / Mermaid Step Animator */}
      {(concept.visualDiagramUrl ||
        concept.mermaidCode ||
        (concept.animationSteps && concept.animationSteps.length > 0)) && (
        <ConceptVisualPanel
          title={concept.title}
          visualDiagramUrl={concept.visualDiagramUrl}
          visualSource={concept.visualSource}
          mermaidCode={concept.mermaidCode}
          animationSteps={concept.animationSteps}
          autoAnimateDiagram={concept.autoAnimateDiagram}
          onlineVisualReference={concept.onlineVisualReference}
          onStepInteract={() => onLogSignal("visual_dwell")}
        />
      )}

      {/* Interactive Playable Model */}
      <PlayableModel
        conceptTitle={concept.title}
        conceptId={concept.id}
        animationSteps={concept.animationSteps}
      />

      {/* Focus Card Reader Control Strip */}
      {preferences.readingRuler && concept.microCards.length > 0 && (
        <div
          role="region"
          aria-live="polite"
          aria-label="Focus Card Reader controls"
          className="rounded-2xl bg-[#DCE8D5]/70 border border-[#B8CFA9] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-[#11221A]">
            <Eye className="w-4 h-4 text-[#2F6B4F]" />
            <span>
              Focus Card Reader Active — Spotlight on Card{" "}
              {Math.min(activeCardIndex + 1, concept.microCards.length)} of{" "}
              {concept.microCards.length}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                setActiveCardIndex((i) => Math.max(0, i - 1))
              }
              disabled={activeCardIndex === 0}
              className="px-3 py-1 rounded-full bg-white border border-[#E6E0D4] text-xs font-semibold text-[#11221A] disabled:opacity-40 cursor-pointer"
            >
              ← Prev Card
            </button>
            <button
              type="button"
              onClick={() =>
                setActiveCardIndex((i) =>
                  Math.min(concept.microCards.length - 1, i + 1)
                )
              }
              disabled={activeCardIndex >= concept.microCards.length - 1}
              className="px-3 py-1 rounded-full bg-[#13281F] text-[#FBF8F1] text-xs font-semibold disabled:opacity-40 cursor-pointer"
            >
              Next Card →
            </button>
          </div>
        </div>
      )}

      {/* Chunked Micro-Cards + Pop-Out Side Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 space-y-4">
          {concept.microCards.map((card, index) => {
            const isFocused = !preferences.readingRuler || activeCardIndex === index;
            return (
              <div
                key={card.id}
                onClick={() => {
                  setActiveCardIndex(index);
                  onLogSignal("visual_dwell");
                }}
                className={`rounded-3xl border p-6 transition-all duration-200 shadow-[0_2px_12px_rgba(17,34,26,0.03)] ${tint.cardBg} ${tint.border} ${fontClass} ${
                  preferences.readingRuler && isFocused
                    ? "opacity-100 ring-2 ring-[#D99B26]/60 border-l-4 border-l-[#D99B26]"
                    : isFocused
                    ? "opacity-100"
                    : "opacity-35 blur-[0.4px] hover:opacity-75 hover:blur-none cursor-pointer"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className={`text-[11px] font-bold uppercase tracking-wider ${
                      tint.isLight ? "text-[#2F6B4F]" : "text-[#F3C853]"
                    }`}
                  >
                    {card.stepLabel}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      speakText(`${card.title}. ${card.plainMeaning}`, card.id);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                      tint.isLight
                        ? "bg-[#FBF8F1] border-[#E6E0D4] text-[#11221A] hover:bg-[#F4EFE4]"
                        : "bg-[#0F2119] border-[#254436] text-[#FBF8F1] hover:bg-[#1B362A]"
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5 text-[#D97757]" />
                    {speakingId === card.id ? "Speaking..." : "Read Aloud"}
                  </button>
                </div>

                <h3 className={`text-xl font-bold mb-3 ${tint.textMain}`}>
                  {card.title}
                </h3>

                <div
                  className={`rounded-2xl p-3.5 mb-4 border ${
                    tint.isLight
                      ? "bg-[#FBF8F1] border-[#E6E0D4]"
                      : "bg-[#0F2119] border-[#254436]"
                  }`}
                >
                  <ConceptDiagram type={card.visualDiagramType} isLightTint={tint.isLight} />
                </div>

                <p
                  className={`${tint.textMain}`}
                  style={{
                    fontSize: `${preferences.fontSize}px`,
                    lineHeight: preferences.lineHeight,
                    letterSpacing: `${preferences.letterSpacing}em`,
                  }}
                >
                  {renderTextWithTrickyWords(card.plainMeaning, card.trickyWords)}
                </p>

                <div
                  className={`mt-4 pt-3.5 border-t flex items-start gap-2.5 text-sm ${
                    tint.isLight ? "border-[#E6E0D4]" : "border-[#254436]"
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-[#D99B26] shrink-0 mt-0.5" />
                  <p className={tint.textMuted}>
                    <span
                      className={`font-semibold ${
                        tint.isLight ? "text-[#11221A]" : "text-[#F3C853]"
                      }`}
                    >
                      Everyday Analogy:{" "}
                    </span>
                    {card.analogyLine}
                  </p>
                </div>
              </div>
            );
          })}

          {/* Related YouTube Videos */}
          {concept.relatedVideos && concept.relatedVideos.length > 0 && (
            <div className="rounded-3xl bg-white border border-[#E6E0D4] p-5 space-y-3 shadow-[0_2px_12px_rgba(17,34,26,0.03)]">
              <div className="flex items-center gap-2">
                <Youtube className="w-4 h-4 text-[#D97757]" />
                <h3 className="text-sm font-bold text-[#11221A]">
                  Related Visual Videos
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {concept.relatedVideos.map((vid) => (
                  <a
                    key={vid.url}
                    href={vid.url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] p-3.5 hover:border-[#2F6B4F] transition-colors flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#11221A] line-clamp-2">
                        {vid.title}
                      </p>
                      <p className="text-[11px] text-[#5A6B61] mt-1">
                        {vid.channel} · {vid.duration}
                      </p>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-[#2F6B4F] shrink-0 mt-0.5" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* CTA to Exam Expression Bridge */}
          <div className="rounded-3xl bg-gradient-to-br from-[#13281F] to-[#1B362A] text-[#FBF8F1] p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#F3C853] text-[#11221A] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#FBF8F1]">
                  Ready to express this in your own words?
                </p>
                <p className="text-xs text-[#B8C7BE]">
                  Use Voice Brain-Dump or Visual Blocks—no blank-page anxiety.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onProceedToBridge}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F3C853] hover:bg-[#e5b93f] text-[#11221A] text-xs font-bold transition-colors cursor-pointer"
            >
              Open Exam Bridge
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Tricky Word Pop-Out Inspector */}
        <div className="lg:col-span-4 lg:sticky lg:top-6">
          <div className="rounded-3xl bg-white border border-[#E6E0D4] p-5 shadow-[0_2px_12px_rgba(17,34,26,0.03)]">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#2F6B4F]">
                Tricky Word Pop-Out
              </span>
              {activeTerm && (
                <button
                  type="button"
                  onClick={() => setActiveTerm(null)}
                  className="text-[#5A6B61] hover:text-[#11221A] cursor-pointer"
                  aria-label="Close word pop-out"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {activeTerm ? (
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <GlossaryMiniIcon type={activeTerm.visualType} />
                  <div>
                    <h4 className="text-lg font-bold text-[#11221A] capitalize">
                      {activeTerm.word}
                    </h4>
                    <p className="text-xs font-mono text-[#D97757] mt-0.5">
                      {activeTerm.syllables}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5A6B61] mb-1">
                    Plain Meaning
                  </p>
                  <p className="text-sm text-[#11221A] leading-relaxed">
                    {activeTerm.simpleDefinition}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D99B26] mb-1">
                    Mental Picture
                  </p>
                  <p className="text-sm text-[#5A6B61] leading-relaxed">
                    {activeTerm.analogy}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    speakText(
                      `${activeTerm.word}. ${activeTerm.simpleDefinition}`,
                      activeTerm.id,
                      activeTerm.audioUrl,
                      activeTerm.word
                    )
                  }
                  className="w-full py-2.5 px-4 rounded-full bg-[#13281F] hover:bg-[#1B362A] text-xs font-semibold text-[#FBF8F1] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-[#F3C853]" />
                  Hear Pronunciation &amp; Meaning
                </button>
              </div>
            ) : (
              <div className="text-center py-8 px-3">
                <p className="text-sm text-[#11221A] font-semibold mb-1.5">
                  Tap any highlighted word
                </p>
                <p className="text-xs text-[#5A6B61] leading-relaxed">
                  Unfamiliar terms open here with syllable chunks, a simple visual, and calm voice playback.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                  {glossaryTerms
                    .filter((g) => g.conceptId === concept.id)
                    .map((term) => (
                      <button
                        key={term.id}
                        type="button"
                        onClick={() => {
                          setActiveTerm(term);
                          onLogSignal("word_lookup");
                        }}
                        className="px-3 py-1 rounded-full bg-[#FBF8F1] border border-[#E6E0D4] text-xs font-medium text-[#11221A] hover:border-[#2F6B4F] cursor-pointer"
                      >
                        {term.word}
                      </button>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
