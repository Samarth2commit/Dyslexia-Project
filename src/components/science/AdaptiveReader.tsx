"use client";

import { useEffect, useRef, useState } from "react";
import { BookMarked, ChevronDown, Eye, FlaskConical, HelpCircle, Lightbulb, Sparkles, Type, Volume2, VolumeX } from "lucide-react";
import { AdaptiveBlock, TextbookCallout, TRICKY_WORDS, TrickyWord } from "@/data/science1-data";
import { lookupBackendGlossaryWord } from "@/lib/platform-api";

interface AdaptiveReaderProps {
  blocks: AdaptiveBlock[];
  highlightWords?: string[];
  extraTrickyWords?: Record<string, TrickyWord>;
  chapterTitle?: string;
  subjectName?: string;
  onSelectTrickyWord: (word: TrickyWord) => void;
  onLookupStart?: () => void;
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

const KNOWN_SYLLABLES: Record<string, string> = {
  gravitation: "grav·i·ta·tion",
  gravitational: "grav·i·ta·tion·al",
  acceleration: "ac·cel·er·a·tion",
  centripetal: "cen·trip·e·tal",
  discriminant: "dis·crim·i·nant",
  factorization: "fac·tor·i·za·tion",
  progression: "pro·gres·sion",
  arithmetic: "a·rith·me·tic",
  probability: "prob·a·bil·i·ty",
  simultaneous: "si·mul·ta·ne·ous",
  determinant: "de·ter·mi·nant",
  quadratic: "quad·rat·ic",
  equation: "e·qua·tion",
  equations: "e·qua·tions",
  velocity: "ve·loc·i·ty",
  trajectory: "tra·jec·to·ry",
  refraction: "re·frac·tion",
  dispersion: "dis·per·sion",
  metallurgy: "met·al·lur·gy",
  financial: "fi·nan·cial",
  dividend: "div·i·dend",
  brokerage: "bro·ker·age",
  statistics: "sta·tis·tics",
  frequency: "fre·quen·cy",
  histogram: "his·to·gram",
  cumulative: "cu·mu·la·tive",
  percentage: "per·cent·age",
  coefficient: "co·ef·fi·cient",
  polynomial: "pol·y·no·mi·al",
  coordinate: "co·or·di·nate",
  elimination: "e·lim·i·na·tion",
  substitution: "sub·sti·tu·tion",
  denominator: "de·nom·i·na·tor",
  numerator: "nu·mer·a·tor",
  thermodynamics: "ther·mo·dy·nam·ics",
  electrolysis: "e·lec·trol·y·sis",
  hydrocarbon: "hy·dro·car·bon",
  covalent: "co·va·lent",
  wavelength: "wave·length",
  magnification: "mag·ni·fi·ca·tion",
};

function splitWordSyllables(word: string): string {
  const match = word.match(/^([^a-zA-Z]*)([a-zA-Z]+)([^a-zA-Z]*)$/);
  if (!match) return word;
  const [, prefix, core, suffix] = match;
  if (core.length < 6) return word;
  const lower = core.toLowerCase();
  if (KNOWN_SYLLABLES[lower]) {
    const mapped = KNOWN_SYLLABLES[lower];
    const cased = core[0] === core[0].toUpperCase()
      ? mapped[0].toUpperCase() + mapped.slice(1)
      : mapped;
    return `${prefix}${cased}${suffix}`;
  }
  const chunks = core.match(/[^aeiouyAEIOUY]*[aeiouyAEIOUY]+(?:[^aeiouyAEIOUY](?![aeiouyAEIOUY]))?/g);
  if (!chunks || chunks.length <= 1) return word;
  return `${prefix}${chunks.join("·")}${suffix}`;
}

function splitIntoSentenceChunks(text: string): string[] {
  const sentences = text.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g);
  if (!sentences || sentences.length <= 2) return [text];
  const groups: string[] = [];
  for (let i = 0; i < sentences.length; i += 2) {
    groups.push(sentences.slice(i, i + 2).join(" ").trim());
  }
  return groups;
}

type StressTint = "none" | "cream" | "sage" | "blue";
const STRESS_TINTS: Record<StressTint, { label: string; bg: string; text: string }> = {
  none: { label: "Default", bg: "", text: "" },
  cream: { label: "Warm Cream", bg: "#FAF3E0", text: "#231F1B" },
  sage: { label: "Soft Sage", bg: "#E6F0E8", text: "#1F2E27" },
  blue: { label: "Pale Blue", bg: "#E6EEF6", text: "#1F2A3A" },
};

export function AdaptiveReader({
  blocks,
  highlightWords = [],
  extraTrickyWords = {},
  chapterTitle = "",
  subjectName = "",
  onSelectTrickyWord,
  onLookupStart,
  onOpenGlossary,
}: AdaptiveReaderProps) {
  const mergedTrickyWords = { ...TRICKY_WORDS, ...extraTrickyWords };
  const [toolkitOpen, setToolkitOpen] = useState(true);
  const [bionicReading, setBionicReading] = useState(false);
  const [syllableSplit, setSyllableSplit] = useState(false);
  const [biteSizeChunking, setBiteSizeChunking] = useState(false);
  const [rulerEnabled, setRulerEnabled] = useState(false);
  const [rulerY, setRulerY] = useState<number>(320);
  const [stressTint, setStressTint] = useState<StressTint>("none");
  const [readerFont, setReaderFont] = useState<"lexend" | "atkinson">("lexend");
  const [letterSpacing, setLetterSpacing] = useState<number>(0.03);
  const [lineHeight, setLineHeight] = useState<number>(1.8);
  const [fontSize, setFontSize] = useState(17);
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
  const [isReadingAll, setIsReadingAll] = useState(false);
  const [readingBlockId, setReadingBlockId] = useState<string | null>(null);
  const [ttsSpeed, setTtsSpeed] = useState<0.75 | 1 | 1.25>(1);
  const [spokenRange, setSpokenRange] = useState<{
    blockId: string;
    start: number;
    end: number;
  } | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const boundaryTimerRef = useRef<number | null>(null);
  const fallbackIntervalRef = useRef<number | null>(null);
  const readCancelledRef = useRef(false);

  const clearKaraokeTimers = () => {
    if (boundaryTimerRef.current !== null) {
      window.clearTimeout(boundaryTimerRef.current);
      boundaryTimerRef.current = null;
    }
    if (fallbackIntervalRef.current !== null) {
      window.clearInterval(fallbackIntervalRef.current);
      fallbackIntervalRef.current = null;
    }
  };

  useEffect(() => {
    if (!rulerEnabled) return;
    const onMove = (e: PointerEvent) => setRulerY(e.clientY);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [rulerEnabled]);

  useEffect(() => {
    return () => {
      readCancelledRef.current = true;
      clearKaraokeTimers();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopAnyAudio = () => {
    readCancelledRef.current = true;
    clearKaraokeTimers();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpokenRange(null);
  };

  const speakKaraoke = (text: string, blockId: string, onEnd: () => void) => {
    clearKaraokeTimers();
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      onEnd();
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = ttsSpeed;
    utterance.lang = "en-IN";

    let boundaryFired = false;
    const words: Array<{ start: number; end: number }> = [];
    for (const m of text.matchAll(/\S+/g)) {
      if (m.index !== undefined) {
        words.push({ start: m.index, end: m.index + m[0].length });
      }
    }

    if (words.length > 0) {
      setSpokenRange({ blockId, start: words[0].start, end: words[0].end });
      boundaryTimerRef.current = window.setTimeout(() => {
        if (boundaryFired || readCancelledRef.current) return;
        let wIdx = 1;
        const msPerWord = Math.max(160, Math.round(60000 / (150 * ttsSpeed)));
        fallbackIntervalRef.current = window.setInterval(() => {
          if (readCancelledRef.current || wIdx >= words.length) {
            clearKaraokeTimers();
            return;
          }
          setSpokenRange({ blockId, start: words[wIdx].start, end: words[wIdx].end });
          wIdx++;
        }, msPerWord);
      }, 500);
    }

    utterance.onboundary = (event: SpeechSynthesisEvent) => {
      if (event.name === "word" || typeof event.charIndex === "number") {
        boundaryFired = true;
        if (fallbackIntervalRef.current !== null) {
          window.clearInterval(fallbackIntervalRef.current);
          fallbackIntervalRef.current = null;
        }
        const start = event.charIndex;
        const rest = text.slice(start);
        const match = rest.match(/^\S+/);
        const len = event.charLength || (match ? match[0].length : 1);
        setSpokenRange({ blockId, start, end: start + len });
      }
    };
    utterance.onend = () => {
      clearKaraokeTimers();
      setSpokenRange(null);
      onEnd();
    };
    utterance.onerror = () => {
      clearKaraokeTimers();
      setSpokenRange(null);
      onEnd();
    };
    window.speechSynthesis.speak(utterance);
  };

  const handleReadAloud = () => {
    if (isReadingAll) {
      stopAnyAudio();
      setIsReadingAll(false);
      setReadingBlockId(null);
      return;
    }

    stopAnyAudio();
    readCancelledRef.current = false;
    setReadingBlockId(null);
    setIsReadingAll(true);

    const speakBlockAt = (idx: number) => {
      if (readCancelledRef.current || idx >= blocks.length) {
        setIsReadingAll(false);
        setReadingBlockId(null);
        setSpokenRange(null);
        return;
      }
      const blk = blocks[idx];
      const plainText = blk.text.split("\n\n").map(stripTokens).join(" ");
      setReadingBlockId(blk.id);
      speakKaraoke(plainText, blk.id, () => {
        if (!readCancelledRef.current) {
          speakBlockAt(idx + 1);
        }
      });
    };

    speakBlockAt(0);
  };

  const handleReadBlock = (block: AdaptiveBlock) => {
    if (readingBlockId === block.id) {
      stopAnyAudio();
      setReadingBlockId(null);
      return;
    }

    stopAnyAudio();
    readCancelledRef.current = false;
    setIsReadingAll(false);
    const spokenText = block.text.split("\n\n").map(stripTokens).join(" ");
    setReadingBlockId(block.id);
    speakKaraoke(spokenText, block.id, () => setReadingBlockId(null));
  };

  const handleAnyWordLookup = async (rawWord: string, sentence: string) => {
    const clean = rawWord.replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g, "");
    if (clean.length < 3) return;

    const existing = mergedTrickyWords[clean.toLowerCase()];
    if (existing) {
      onSelectTrickyWord(existing);
      return;
    }

    onLookupStart?.();
    try {
      const res = await lookupBackendGlossaryWord({
        word: clean,
        sentence: stripTokens(sentence).slice(0, 400),
        chapter_title: chapterTitle,
        subject: subjectName,
      });
      onSelectTrickyWord({
        key: clean.toLowerCase(),
        word: res.word || clean,
        syllables: res.syllables,
        phonetic: res.phonetic,
        ipa: res.ipa,
        part_of_speech: res.part_of_speech,
        grammar_hint: res.grammar_hint,
        general_meaning: res.general_meaning,
        context_meaning: res.context_meaning,
        visual_cue: res.visual_cue,
        plainMeaning: res.context_meaning || res.general_meaning,
        mentalPicture: res.general_meaning,
        pronunciationHint: res.phonetic,
      });
    } catch {
      onSelectTrickyWord({
        key: clean.toLowerCase(),
        word: clean,
        syllables: splitWordSyllables(clean),
        phonetic: clean.toUpperCase(),
        part_of_speech: "Word",
        grammar_hint: "Tap Listen to hear this word pronounced.",
        general_meaning: `School reading term: "${clean}".`,
        context_meaning: chapterTitle
          ? `Used in ${chapterTitle} to explain this concept.`
          : "Used in this concept.",
        visual_cue: "📖",
        plainMeaning: `Used in ${chapterTitle || "this concept"}.`,
        mentalPicture: `School reading term: "${clean}".`,
        pronunciationHint: clean.toUpperCase(),
      });
    }
  };

  const renderFormattedWord = (
    word: string,
    keyPrefix: string,
    isKaraoke: boolean,
    sentenceContext: string
  ) => {
    const transformed = syllableSplit ? splitWordSyllables(word) : word;
    const isLookupCandidate = word.replace(/[^a-zA-Z]/g, "").length >= 3;
    const sharedProps = isLookupCandidate
      ? {
          onDoubleClick: () => handleAnyWordLookup(word, sentenceContext),
          title: "Double-click to decode this word",
        }
      : {};
    if (!bionicReading) {
      return (
        <span
          key={keyPrefix}
          {...sharedProps}
          className={`${isLookupCandidate ? "cursor-pointer hover:underline hover:decoration-dotted " : ""}${
            isKaraoke
              ? "rounded bg-[var(--accent-soft)] px-0.5 font-extrabold underline decoration-[var(--accent-primary)]"
              : ""
          }`}
        >
          {transformed}
        </span>
      );
    }
    const splitAt = Math.max(1, Math.ceil(transformed.length * 0.4));
    return (
      <span
        key={keyPrefix}
        {...sharedProps}
        className={`${isLookupCandidate ? "cursor-pointer hover:underline hover:decoration-dotted " : ""}${
          isKaraoke
            ? "rounded bg-[var(--accent-soft)] px-0.5 underline decoration-[var(--accent-primary)]"
            : ""
        }`}
      >
        <strong className="font-extrabold">{transformed.slice(0, splitAt)}</strong>
        <span className="font-normal opacity-90">{transformed.slice(splitAt)}</span>
      </span>
    );
  };

  const renderBlockText = (rawText: string, blockId?: string, globalOffset = 0) => {
    const parts = rawText.split(/(\[\[[^\]]+\]\])/g);
    let cursor = globalOffset;
    return parts.map((part, idx) => {
      const match = part.match(/^\[\[([^\]|]+)(?:\|([^\]]+))?\]\]$/);
      if (!match) {
        const tokens = part.split(/(\s+)/);
        return (
          <span key={idx}>
            {tokens.map((tok, tIdx) => {
              const start = cursor;
              cursor += tok.length;
              if (!tok || /^\s+$/.test(tok)) return tok;
              const isKaraoke = Boolean(
                blockId &&
                  spokenRange &&
                  spokenRange.blockId === blockId &&
                  start >= spokenRange.start &&
                  start < spokenRange.end
              );
              return renderFormattedWord(tok, `${idx}-${tIdx}`, isKaraoke, rawText);
            })}
          </span>
        );
      }

      const key = match[1];
      const display = match[2] || mergedTrickyWords[key]?.word || key;
      cursor += display.length;
      const wordObj = mergedTrickyWords[key];
      const isQuizHighlighted = highlightWords.includes(key);

      if (!wordObj) {
        return <span key={idx}>{display}</span>;
      }

      return (
        <button
          key={idx}
          type="button"
          data-demo="tricky-word"
          onClick={() => onSelectTrickyWord(wordObj)}
          aria-label={`Explain tricky word: ${wordObj.word}`}
          className={`mx-0.5 inline-flex items-center rounded-lg px-2 py-0.5 font-semibold underline decoration-dotted underline-offset-4 transition-all duration-150 ${
            isQuizHighlighted
              ? "bg-[var(--accent-soft)] border-2 border-[var(--accent-primary)] text-[var(--accent-soft-text)]"
              : "bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--accent-text)] hover:border-[var(--accent-primary)]"
          }`}
        >
          {syllableSplit ? splitWordSyllables(display) : display}
        </button>
      );
    });
  };

  const tintStyle = STRESS_TINTS[stressTint];

  return (
    <div className="space-y-4 relative">
      {/* Cursor/Touch Reading Ruler / Focus Mask */}
      {rulerEnabled && (
        <div className="fixed inset-0 pointer-events-none z-40" aria-hidden="true">
          <div
            className="absolute inset-x-0 top-0 bg-black/35 transition-[height] duration-75"
            style={{ height: `${Math.max(0, rulerY - 28)}px` }}
          />
          <div
            className="absolute inset-x-0 border-y-2 border-[var(--accent-primary)]/70 bg-transparent"
            style={{ top: `${Math.max(0, rulerY - 28)}px`, height: "56px" }}
          />
          <div
            className="absolute inset-x-0 bottom-0 bg-black/35 transition-[top] duration-75"
            style={{ top: `${rulerY + 28}px` }}
          />
        </div>
      )}

      {/* Collapsible 6-Feature Dyslexia Toolkit */}
      <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-4 py-3 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setToolkitOpen((o) => !o)}
            aria-expanded={toolkitOpen}
            className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--text-primary)]"
          >
            <Eye className="h-4 w-4 text-[var(--accent-text)]" />
            <span>Dyslexia Reading Toolkit</span>
            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${toolkitOpen ? "rotate-180" : ""}`} />
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {([0.75, 1, 1.25] as const).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => setTtsSpeed(spd)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-bold border ${
                  ttsSpeed === spd
                    ? "bg-[var(--accent-primary)] text-[var(--accent-on-primary)] border-[var(--accent-primary)]"
                    : "bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)]"
                }`}
              >
                {spd}x
              </button>
            ))}

            <button
              type="button"
              onClick={handleReadAloud}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                isReadingAll
                  ? "bg-[var(--accent-primary)] text-[var(--accent-on-primary)]"
                  : "bg-[var(--accent-soft)] text-[var(--accent-soft-text)]"
              }`}
            >
              {isReadingAll ? (
                <>
                  <VolumeX className="h-3.5 w-3.5" />
                  <span>Stop Karaoke TTS</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Read Aloud ({ttsSpeed}x)</span>
                </>
              )}
            </button>
          </div>
        </div>

        {toolkitOpen && (
          <div className="pt-2 border-t border-[var(--border-subtle)] space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setBionicReading((v) => !v)}
                aria-pressed={bionicReading}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold border transition-colors ${
                  bionicReading
                    ? "bg-[var(--accent-primary)] text-[var(--accent-on-primary)] border-[var(--accent-primary)]"
                    : "bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] border-[var(--border-subtle)]"
                }`}
              >
                <Type className="h-3.5 w-3.5" />
                <span>Bionic Reading</span>
              </button>

              <button
                type="button"
                onClick={() => setRulerEnabled((v) => !v)}
                aria-pressed={rulerEnabled}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold border transition-colors ${
                  rulerEnabled
                    ? "bg-[var(--accent-primary)] text-[var(--accent-on-primary)] border-[var(--accent-primary)]"
                    : "bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] border-[var(--border-subtle)]"
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Reading Ruler</span>
              </button>

              <button
                type="button"
                onClick={() => setSyllableSplit((v) => !v)}
                aria-pressed={syllableSplit}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold border transition-colors ${
                  syllableSplit
                    ? "bg-[var(--accent-primary)] text-[var(--accent-on-primary)] border-[var(--accent-primary)]"
                    : "bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] border-[var(--border-subtle)]"
                }`}
              >
                <span>Syllable Splitter</span>
              </button>

              <button
                type="button"
                onClick={() => setBiteSizeChunking((v) => !v)}
                aria-pressed={biteSizeChunking}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold border transition-colors ${
                  biteSizeChunking
                    ? "bg-[var(--accent-primary)] text-[var(--accent-on-primary)] border-[var(--accent-primary)]"
                    : "bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] border-[var(--border-subtle)]"
                }`}
              >
                <span>Bite-Size Chunking</span>
              </button>

              <button
                type="button"
                onClick={() => setReaderFont((f) => (f === "lexend" ? "atkinson" : "lexend"))}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold border bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] border-[var(--border-subtle)]"
              >
                <span>Font: {readerFont === "lexend" ? "Lexend" : "Atkinson"}</span>
              </button>

              {onOpenGlossary && (
                <button
                  type="button"
                  onClick={onOpenGlossary}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold border bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--accent-primary)]"
                >
                  <BookMarked className="h-3.5 w-3.5" />
                  <span>Chapter Glossary</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[var(--text-secondary)]">
              <div className="flex items-center gap-1.5">
                <span>Tint:</span>
                {(Object.keys(STRESS_TINTS) as StressTint[]).map((tKey) => (
                  <button
                    key={tKey}
                    type="button"
                    onClick={() => setStressTint(tKey)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold border ${
                      stressTint === tKey
                        ? "border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-soft-text)]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-primary)]"
                    }`}
                  >
                    {STRESS_TINTS[tKey].label}
                  </button>
                ))}
              </div>

              <label className="flex items-center gap-1.5">
                <span>Size {fontSize}px</span>
                <input
                  type="range"
                  min={15}
                  max={21}
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  aria-label="Adjust reading text size"
                  className="w-16 accent-[var(--accent-primary)]"
                />
              </label>

              <label className="flex items-center gap-1.5">
                <span>Spacing</span>
                <input
                  type="range"
                  min={0}
                  max={8}
                  value={Math.round(letterSpacing * 100)}
                  onChange={(e) => setLetterSpacing(Number(e.target.value) / 100)}
                  aria-label="Adjust letter spacing"
                  className="w-16 accent-[var(--accent-primary)]"
                />
              </label>

              <label className="flex items-center gap-1.5">
                <span>Line {lineHeight}</span>
                <input
                  type="range"
                  min={15}
                  max={22}
                  value={Math.round(lineHeight * 10)}
                  onChange={(e) => setLineHeight(Number(e.target.value) / 10)}
                  aria-label="Adjust line height"
                  className="w-16 accent-[var(--accent-primary)]"
                />
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Full-Depth Textbook Concept Sections */}
      <div className="space-y-5">
        {blocks.map((block) => {
          const isFocused = rulerEnabled && activeBlockId === block.id;
          const isBlockReading = readingBlockId === block.id;
          const calloutStyle = block.callout
            ? CALLOUT_STYLES[block.callout.type]
            : null;
          const paragraphs = block.text.split("\n\n");
          const displayChunks = biteSizeChunking
            ? paragraphs.flatMap((p) => splitIntoSentenceChunks(p))
            : paragraphs;
          const chunkOffsets: number[] = [];
          let runningOffset = 0;
          for (const ch of displayChunks) {
            chunkOffsets.push(runningOffset);
            runningOffset += stripTokens(ch).length + 1;
          }

          return (
            <section
              key={block.id}
              onMouseEnter={() => setActiveBlockId(block.id)}
              onFocus={() => setActiveBlockId(block.id)}
              style={{
                backgroundColor: tintStyle.bg || undefined,
                color: tintStyle.text || undefined,
              }}
              className={`rounded-3xl border p-5 sm:p-6 transition-all duration-200 ${
                stressTint !== "none" ? "dyslexia-tint-active " : ""
              }${
                isFocused
                  ? "border-[var(--accent-primary)] shadow-md"
                  : "bg-[var(--bg-surface)] border-[var(--border-subtle)] shadow-xs"
              }`}
            >
              <div className="flex items-start justify-between gap-3 mb-2">
                {block.heading ? (
                  <h3
                    className="text-[17px] sm:text-[18px] font-bold leading-[1.4]"
                    style={{ color: tintStyle.text || "var(--text-primary)" }}
                  >
                    {block.heading}
                  </h3>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={() => handleReadBlock(block)}
                  aria-label={
                    isBlockReading
                      ? `Stop reading ${block.heading || "section"}`
                      : `Listen to ${block.heading || "section"}`
                  }
                  className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-bold transition-colors border ${
                    isBlockReading
                      ? "bg-[var(--accent-primary)] text-[var(--accent-on-primary)] border-[var(--accent-primary)]"
                      : "bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] border-[var(--border-subtle)]"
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
                style={{
                  fontSize: `${fontSize}px`,
                  letterSpacing: `${letterSpacing}em`,
                  lineHeight,
                  fontFamily:
                    readerFont === "atkinson"
                      ? "var(--font-atkinson), ui-sans-serif, system-ui, sans-serif"
                      : "var(--font-lexend), ui-sans-serif, system-ui, sans-serif",
                  color: tintStyle.text || "var(--text-primary)",
                }}
                className="space-y-3 font-medium"
              >
                {displayChunks.map((para, pIdx) => (
                  <p
                    key={pIdx}
                    className={
                      biteSizeChunking
                        ? "rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/80 p-3.5"
                        : undefined
                    }
                  >
                    {renderBlockText(para, block.id, chunkOffsets[pIdx] ?? 0)}
                  </p>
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
