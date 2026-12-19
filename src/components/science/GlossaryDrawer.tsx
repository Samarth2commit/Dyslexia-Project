"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ArrowRight, BookOpen, Search, Star, Volume2, X } from "lucide-react";
import { TRICKY_WORDS, type ScienceChapter, type TrickyWord } from "@/data/science1-data";
import { useSavedTrickyWords } from "@/hooks/useSavedTrickyWords";

interface GlossaryDrawerProps {
  open: boolean;
  onClose: () => void;
  chapter: ScienceChapter;
  onJumpToTopic: (topicId: string, wordKey: string) => void;
  extraTrickyWords?: Record<string, TrickyWord>;
}

interface GlossaryEntry {
  word: TrickyWord;
  topics: { id: string; number: string; title: string }[];
}

export function GlossaryDrawer({
  open,
  onClose,
  chapter,
  onJumpToTopic,
  extraTrickyWords,
}: GlossaryDrawerProps) {
  const [query, setQuery] = useState("");
  const [drawerTab, setDrawerTab] = useState<"chapter" | "saved">("chapter");
  const { savedWords, toggleSaveWord } = useSavedTrickyWords();
  const mergedTrickyWords = useMemo(
    () => ({ ...TRICKY_WORDS, ...extraTrickyWords }),
    [extraTrickyWords]
  );

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose]);

  const entries = useMemo<GlossaryEntry[]>(() => {
    const map = new Map<string, GlossaryEntry>();

    for (const topic of chapter.topics) {
      const textChunks: string[] = [];
      for (const block of topic.blocks) {
        textChunks.push(block.text, block.analogy);
        if (block.derivationSteps) textChunks.push(...block.derivationSteps);
        if (block.callout) textChunks.push(block.callout.body);
      }
      const combined = textChunks.join(" ");
      const tokenRegex = /\[\[([a-zA-Z0-9_-]+)(?:\|[^\]]+)?\]\]/g;
      for (const match of combined.matchAll(tokenRegex)) {
        const key = match[1];
        const word = mergedTrickyWords[key];
        if (!word) continue;
        const existing = map.get(key);
        const topicRef = { id: topic.id, number: topic.number, title: topic.title };
        if (existing) {
          if (!existing.topics.some((t) => t.id === topic.id)) {
            existing.topics.push(topicRef);
          }
        } else {
          map.set(key, { word, topics: [topicRef] });
        }
      }
    }

    return Array.from(map.values()).sort((a, b) =>
      a.word.word.localeCompare(b.word.word)
    );
  }, [chapter, mergedTrickyWords]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      ({ word }) =>
        word.word.toLowerCase().includes(q) ||
        word.plainMeaning.toLowerCase().includes(q) ||
        word.phonetic.toLowerCase().includes(q)
    );
  }, [entries, query]);

  const speakWord = (word: TrickyWord) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      `${word.word}. ${word.plainMeaning}`
    );
    utterance.rate = 0.85;
    utterance.lang = "en-IN";
    window.speechSynthesis.speak(utterance);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`Chapter ${chapter.number} Glossary`}
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <aside className="relative z-10 w-full max-w-lg bg-[var(--bg-app)] text-[var(--text-primary)] h-[100dvh] overscroll-y-contain pb-[env(safe-area-inset-bottom)] shadow-2xl border-l border-[var(--border-subtle)] flex flex-col">
        {/* Header */}
        <div className="p-6 bg-[var(--bg-surface-elevated)] border-b border-[var(--border-subtle)] flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[var(--accent-text)]">
              Interactive Chapter Glossary
            </p>
            <h2 className="text-xl font-bold text-[var(--text-primary)] mt-1">
              Ch {chapter.number}: {chapter.title}
            </h2>
            <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">
              {entries.length} chapter words • {savedWords.length} saved
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close glossary"
            className="w-9 h-9 rounded-full bg-[var(--bg-surface)] hover:opacity-80 flex items-center justify-center text-[var(--text-primary)] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs + Search */}
        <div className="px-6 py-3 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] space-y-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setDrawerTab("chapter")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                drawerTab === "chapter"
                  ? "bg-[var(--accent-primary)] text-[var(--accent-on-primary)]"
                  : "bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)]"
              }`}
            >
              Chapter ({entries.length})
            </button>
            <button
              type="button"
              onClick={() => setDrawerTab("saved")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                drawerTab === "saved"
                  ? "bg-[var(--accent-primary)] text-[var(--accent-on-primary)]"
                  : "bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)]"
              }`}
            >
              <Star className="w-3.5 h-3.5" />
              <span>My Tricky Words ({savedWords.length})</span>
            </button>
          </div>
          <div className="relative">
            <Search
              className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search word or plain meaning..."
              aria-label="Search chapter glossary"
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
            />
          </div>
        </div>

        {/* Entries */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {drawerTab === "saved" ? (
            savedWords.length === 0 ? (
              <div className="text-center py-12 text-[var(--text-secondary)]">
                <Star className="w-8 h-8 mx-auto mb-2 opacity-60" aria-hidden="true" />
                <p className="text-[14px] font-semibold">No saved words yet.</p>
                <p className="text-xs mt-1">Tap any word and click &ldquo;Save to My Tricky Words&rdquo;.</p>
              </div>
            ) : (
              savedWords
                .filter(
                  (w) =>
                    !query.trim() ||
                    w.word.toLowerCase().includes(query.toLowerCase()) ||
                    (w.context_meaning || w.plainMeaning).toLowerCase().includes(query.toLowerCase())
                )
                .map((word) => (
                  <div
                    key={word.key || word.word}
                    className="rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-[16px] font-bold text-[var(--text-primary)]">
                          {word.visual_cue ? `${word.visual_cue} ` : ""}
                          {word.word}
                        </h3>
                        <p className="text-[13px] font-semibold text-[var(--accent-text)]">
                          {word.syllables || word.word} • /{word.phonetic}/
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => speakWord(word)}
                          aria-label={`Pronounce ${word.word}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent-soft-text)] text-[12px] font-bold"
                        >
                          <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Listen
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleSaveWord(word)}
                          aria-label={`Remove ${word.word} from saved`}
                          className="px-2.5 py-1.5 rounded-full border border-[var(--border-subtle)] text-[11px] font-bold text-[var(--text-secondary)]"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                    <p className="text-[13px] text-[var(--text-primary)] leading-[1.6]">
                      {word.context_meaning || word.plainMeaning}
                    </p>
                  </div>
                ))
            )
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 text-[#6B7280]">
              <BookOpen className="w-8 h-8 mx-auto mb-2 text-[#9CA3AF]" aria-hidden="true" />
              <p className="text-[14px] font-semibold">No matching glossary terms found.</p>
            </div>
          ) : (
            filtered.map(({ word, topics }) => (
              <div
                key={word.key}
                className="rounded-2xl bg-white border border-[#E5E7EB] p-4 shadow-[0_2px_10px_rgba(0,0,0,0.02)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-[16px] font-bold text-[#111827]">{word.word}</h3>
                    <p className="text-[13px] font-semibold text-[#D97757]">
                      {word.phonetic}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakWord(word)}
                    aria-label={`Pronounce ${word.word}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FFF8F2] border border-[#F3D9B1] text-[#92400E] text-[12px] font-bold hover:bg-[#FEF3C7] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C69]"
                  >
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Listen
                  </button>
                </div>

                <p className="text-[14px] text-[#374151] leading-[1.6] mt-2">
                  {word.plainMeaning}
                </p>

                <p className="text-[12px] text-[#6B7280] mt-2 bg-[#F9FAFB] rounded-xl px-3 py-2 border border-[#F3F4F6]">
                  <span className="font-bold text-[#374151]">Mental Picture: </span>
                  {word.mentalPicture}
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  {topics.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onJumpToTopic(t.id, word.key)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#111827] text-white text-[12px] font-bold hover:bg-[#374151] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C69]"
                    >
                      <span>
                        {t.number} {t.title}
                      </span>
                      <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
