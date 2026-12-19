"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  CheckCircle2,
  Flame,
  Heart,
  Loader2,
  Quote,
  RefreshCw,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Trash2,
  Wind,
} from "lucide-react";
import { useCalendarData } from "@/hooks/useCalendarData";
import { MascotAvatar } from "@/components/companion/MascotAvatar";
import {
  createBackendWellbeingCheckin,
  fetchBackendWellbeingCheckins,
} from "@/lib/platform-api";

type MoodLevel = "rough" | "low" | "okay" | "good" | "great";
type StudyLoad = "Light" | "Some" | "Heavy";

const MOOD_OPTIONS: { id: MoodLevel; label: string; hint: string; tip: string; bg: string }[] = [
  {
    id: "rough",
    label: "Rough",
    hint: "Exhausted or overwhelmed",
    tip: "Take a 10-minute gentle review or use a Grace Day. Resting protects your energy.",
    bg: "#F9C5C8",
  },
  {
    id: "low",
    label: "Low",
    hint: "Tired, need tiny steps",
    tip: "Try 1 short 15-minute topic with Read-Aloud audio on—no pressure.",
    bg: "#FBE4D8",
  },
  {
    id: "okay",
    label: "Okay",
    hint: "Steady, calm pace",
    tip: "A steady 25-minute block with a 5-minute break fits today nicely.",
    bg: "#F5ECD7",
  },
  {
    id: "good",
    label: "Good",
    hint: "Focused & ready",
    tip: "Great headspace for 1–2 concepts and a quick practice example.",
    bg: "#D6F3EE",
  },
  {
    id: "great",
    label: "Great",
    hint: "Energized & confident",
    tip: "You're feeling energized—try a full chapter step + quick quiz!",
    bg: "#DCEEFB",
  },
];

const CALM_QUOTES = [
  {
    text: "Progress is quiet. One small, calm step today counts more than ten rushed hours.",
    author: "Gentle Study Principle",
  },
  {
    text: "Your brain works in pictures and patterns—not walls of text. Trust your pace.",
    author: "UDL Learning Manifesto",
  },
  {
    text: "Rest is part of the rhythm, not the opposite of effort.",
    author: "Calm Daily Note",
  },
  {
    text: "A 10-minute focus block on a heavy day is a victory worth celebrating.",
    author: "SSC Student Care",
  },
];

const KIND_THINGS = [
  "Drank a glass of water",
  "Rested my eyes for 5 minutes",
  "Read 1 topic at my own pace",
  "Spoke kindly to myself today",
];

const GRACE_STORAGE_KEY = "ssc_wellbeing_grace_days_v1";
const JOURNAL_STORAGE_KEY = "ssc_wellbeing_journal_v1";

export function WellbeingMirror() {
  const { streak } = useCalendarData();

  const [mood, setMood] = useState<MoodLevel>("good");
  const [studyLoad, setStudyLoad] = useState<StudyLoad>("Light");
  const [graceDays, setGraceDays] = useState<number>(() => {
    if (typeof window === "undefined") return 2;
    try {
      const raw = window.localStorage.getItem(GRACE_STORAGE_KEY);
      return raw ? Number(raw) : 2;
    } catch {
      return 2;
    }
  });
  const [graceUsedBanner, setGraceUsedBanner] = useState(false);

  const [quoteIdx, setQuoteIdx] = useState(0);
  const [kindChecks, setKindChecks] = useState<Record<string, boolean>>({});
  const [journalText, setJournalText] = useState<string>("");
  const [journalSaved, setJournalSaved] = useState(false);
  const [isSavingNote, setIsSavingNote] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);

  useEffect(() => {
    let localNote = "";
    try {
      localNote = window.localStorage.getItem(JOURNAL_STORAGE_KEY) || "";
      if (localNote) setJournalText(localNote);
    } catch {
      // ignore
    }

    try {
      const savedMood = window.localStorage.getItem("ssc_wellbeing_mood") as MoodLevel | null;
      if (savedMood && ["rough", "low", "okay", "good", "great"].includes(savedMood)) {
        setMood(savedMood);
      }
    } catch {
      // ignore
    }

    fetchBackendWellbeingCheckins()
      .then((rows) => {
        if (!rows || rows.length === 0) return;
        const latest = rows[0];
        if (typeof latest.ai_advice === "string" && latest.ai_advice) {
          setAiAdvice(latest.ai_advice);
        }
        if (typeof latest.note === "string" && latest.note && !localNote) {
          setJournalText(latest.note);
        }
      })
      .catch(() => {});
  }, []);

  // 1-Minute Guided Breathing Reset
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathSeconds, setBreathSeconds] = useState(60);

  useEffect(() => {
    if (!breathingActive) return;
    const timer = window.setInterval(() => {
      setBreathSeconds((prev) => {
        if (prev <= 1) {
          setBreathingActive(false);
          return 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [breathingActive]);

  const breathPhase =
    breathSeconds % 12 >= 8
      ? "Inhale slowly…"
      : breathSeconds % 12 >= 4
      ? "Hold gently…"
      : "Exhale softly…";

  const selectedMoodObj =
    MOOD_OPTIONS.find((m) => m.id === mood) ?? MOOD_OPTIONS[3];

  const handleUseGraceDay = () => {
    if (graceDays <= 0) return;
    const next = graceDays - 1;
    setGraceDays(next);
    setGraceUsedBanner(true);
    try {
      window.localStorage.setItem(GRACE_STORAGE_KEY, String(next));
    } catch {
      // ignore
    }
  };

  const handleSaveJournal = () => {
    setSyncError(null);
    setJournalSaved(false);
    try {
      window.localStorage.setItem(JOURNAL_STORAGE_KEY, journalText);
    } catch {
      // ignore
    }
    setIsSavingNote(true);
    createBackendWellbeingCheckin({
      mood,
      energy: mood === "rough" || mood === "low" ? 2 : 4,
      stress: mood === "rough" ? 4 : mood === "low" ? 3 : 2,
      note: journalText,
    })
      .then((res) => {
        if (res.ai_advice) setAiAdvice(res.ai_advice);
        setJournalSaved(true);
        window.setTimeout(() => setJournalSaved(false), 3000);
      })
      .catch(() => {
        setSyncError("Couldn't sync with Sparky right now — saved locally.");
      })
      .finally(() => {
        setIsSavingNote(false);
      });
  };

  const handleDeleteJournal = () => {
    setJournalText("");
    try {
      window.localStorage.removeItem(JOURNAL_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const milestones = [
    {
      title: "1-Day Spark",
      desc: "Showed up & lit the flame",
      unlocked: streak.currentStreak >= 1,
      bg: "#FFE5CC",
    },
    {
      title: "3-Day Rhythm",
      desc: "Building calm momentum",
      unlocked: streak.currentStreak >= 3,
      bg: "#D6F3EE",
    },
    {
      title: "7-Day Solar",
      desc: "Full week of steady focus",
      unlocked: streak.currentStreak >= 7,
      bg: "#DCEEFB",
    },
    {
      title: "Freeze Guardian",
      desc: "Protected pace with care",
      unlocked: graceDays < 2 || streak.currentStreak >= 2,
      bg: "#EAE4FA",
    },
  ];

  const activeQuote = CALM_QUOTES[quoteIdx % CALM_QUOTES.length];

  return (
    <div className="space-y-6">
      {/* Sparky Mascot Supportive Banner tied to Streak & Mood */}
      <section className="rounded-3xl bg-[var(--bg-hero)] border border-[var(--border-subtle)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <MascotAvatar
            mood={mood === "great" || mood === "good" ? "celebrating" : "encouraging"}
            size={62}
          />
          <div className="space-y-0.5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--accent-text)]">
              Sparky&apos;s Calm Check · {streak.currentStreak}-Day Streak
            </p>
            <h2 className="text-base sm:text-lg font-extrabold text-[var(--text-primary)]">
              {streak.currentStreak >= 3
                ? `Amazing consistency! ${streak.currentStreak} calm days in a row.`
                : mood === "rough" || mood === "low"
                ? "Heavy day? One tiny 10-minute step is more than enough today."
                : "You're doing great—keep your pace gentle and steady."}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {graceDays} Streak Freeze{graceDays === 1 ? "" : "s"} ready · Zero guilt if you need rest.
            </p>
          </div>
        </div>
      </section>

      {/* Top Row: Energy Check-In (Primary Focal Point) + Streak Grace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 rounded-3xl bg-[var(--bg-surface-elevated)] border-2 border-[var(--border-subtle)] p-6 shadow-sm space-y-5">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--accent-text)]">
              Daily Check-In
            </p>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text-primary)] mt-0.5">
              How is your energy feeling today?
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {MOOD_OPTIONS.map((opt) => {
              const active = mood === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  title={opt.hint}
                  aria-pressed={active}
                  onClick={() => {
                    setMood(opt.id);
                    try {
                      window.localStorage.setItem("ssc_wellbeing_mood", opt.id);
                      window.dispatchEvent(new Event("ssc-wellbeing-mood-change"));
                    } catch {}
                  }}
                  className={`rounded-2xl px-3.5 py-2 text-left border transition-all ${
                    active
                      ? "bg-[var(--accent-primary)] text-[var(--accent-on-primary)] border-[var(--accent-primary)] shadow-xs"
                      : "bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]/50"
                  }`}
                >
                  <span className="block text-xs sm:text-sm font-bold">{opt.label}</span>
                  <span
                    className={`block text-[10px] font-medium ${
                      active ? "opacity-90" : "text-[var(--text-secondary)]"
                    }`}
                  >
                    {opt.hint}
                  </span>
                </button>
              );
            })}
          </div>

          <div>
            <p className="text-xs font-bold text-[#4B5563] mb-2">
              How heavy does studying feel right now?
            </p>
            <div className="flex flex-wrap gap-2">
              {(["Light", "Some", "Heavy"] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setStudyLoad(lvl)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold border transition-colors ${
                    studyLoad === lvl
                      ? "bg-[#111827] text-white border-[#111827]"
                      : "bg-white border-[#E5E7EB] text-[#4B5563]"
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#FFF8F2] border border-[#F0E8E0] p-4 space-y-2">
            <p className="text-sm font-bold text-[#111827] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#D97706]" />
              Gentle Plan for Today
            </p>
            <p className="text-sm text-[#374151] leading-[1.6]">
              {selectedMoodObj.tip}
            </p>
            {(studyLoad === "Heavy" || mood === "rough" || mood === "low") && (
              <div className="mt-2 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[var(--text-primary)]">
                  Need a lighter pace? Switch to a 10-min Rescue Plan or 15-min Gentle Focus.
                </span>
                <div className="flex items-center gap-2">
                  <Link
                    href="/rescue"
                    className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-primary)] px-3 py-1 text-xs font-bold text-[var(--accent-on-primary)]"
                  >
                    Rescue Plan <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    href="/focus"
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] px-3 py-1 text-xs font-bold text-[var(--text-primary)]"
                  >
                    15m Focus
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Streak & Day Freeze Card */}
        <section className="lg:col-span-5 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] px-3 py-1 text-xs font-bold text-[var(--text-secondary)]">
                <Flame className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                {streak.currentStreak}-Day Streak
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] px-3 py-1 text-xs font-bold text-[var(--text-secondary)]">
                <Snowflake className="w-3.5 h-3.5" />
                {graceDays} Grace Days Left
              </span>
            </div>

            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              Streak Freeze &amp; Gentle Pace
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-[1.6]">
              Having a tired or busy day? Use a Grace Day to pause pressure
              without losing your hard-earned rhythm.
            </p>

            {graceUsedBanner && (
              <div className="rounded-2xl bg-[var(--accent-soft)] border border-[var(--border-subtle)] p-3 text-xs font-bold text-[var(--accent-soft-text)]">
                Grace Day activated! Rest well—your streak is safe.
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={graceDays <= 0}
              onClick={handleUseGraceDay}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-transparent border border-[var(--border-subtle)] px-4 py-2.5 text-xs font-bold text-[var(--text-primary)] disabled:opacity-45 hover:bg-[var(--bg-surface-elevated)]"
            >
              <ShieldCheck className="w-4 h-4" />
              Use 1 Grace Day
            </button>
            <Link
              href="/focus"
              className="inline-flex items-center justify-center gap-1 rounded-full bg-transparent border border-[var(--border-subtle)] px-4 py-2.5 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)]"
            >
              10m Calm Focus →
            </Link>
          </div>
        </section>
      </div>

      {/* Middle Row: 1-Minute Breathing Reset + Milestones */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 text-center space-y-4">
          <div className="flex items-center justify-between text-left">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-secondary)]">
                1-Minute Reset
              </p>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Guided Breathing Circle
              </h2>
            </div>
            <Wind className="w-5 h-5 text-[var(--text-secondary)]" />
          </div>

          <div className="py-4 flex flex-col items-center justify-center gap-3">
            <div
              className={`w-32 h-32 rounded-full flex flex-col items-center justify-center border-4 transition-transform duration-1000 ${
                breathingActive
                  ? "scale-110 bg-[var(--accent-soft)] border-[var(--accent-primary)]"
                  : "scale-100 bg-[var(--bg-surface-elevated)] border-[var(--border-subtle)]"
              }`}
            >
              <span className="text-2xl font-extrabold text-[var(--text-primary)] tabular-nums">
                {breathSeconds}s
              </span>
              <span className="text-[11px] font-bold text-[var(--text-secondary)] mt-0.5">
                {breathingActive ? breathPhase : "Ready"}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                if (breathingActive) {
                  setBreathingActive(false);
                } else {
                  setBreathSeconds(60);
                  setBreathingActive(true);
                }
              }}
              className="rounded-full bg-transparent border border-[var(--border-subtle)] px-5 py-2 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)]"
            >
              {breathingActive ? "Pause Breathing" : "Start 1-Min Calm Breath"}
            </button>
          </div>
        </section>

        <section className="lg:col-span-7 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Award className="w-4 h-4 text-[var(--text-secondary)]" />
              Calm Growth Badges
            </h2>
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              Private to you — no leaderboards
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {milestones.map((m) => (
              <div
                key={m.title}
                className={`rounded-2xl bg-[var(--bg-surface-elevated)] p-4 border border-[var(--border-subtle)] transition-opacity ${
                  m.unlocked ? "opacity-100" : "opacity-60"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-[var(--text-primary)]">{m.title}</p>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      m.unlocked
                        ? "bg-[var(--accent-soft)] text-[var(--accent-soft-text)]"
                        : "text-[var(--text-secondary)]"
                    }`}
                  >
                    {m.unlocked ? "Unlocked ✓" : "Locked"}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)] mt-1">{m.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Bottom Row: Private Journal + Small Kind Things & Quote */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 rounded-3xl bg-white border border-[#F0E8E0] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#111827]">
                Private Reflection Journal
              </h2>
              <p className="text-xs text-[#6B7280]">
                Stored only on your device. Clear anytime.
              </p>
            </div>
            {journalText && (
              <button
                type="button"
                onClick={handleDeleteJournal}
                className="inline-flex items-center gap-1 rounded-full bg-[#FEF2F2] px-3 py-1 text-xs font-bold text-[#B91C1C]"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            )}
          </div>

          <textarea
            rows={4}
            value={journalText}
            onChange={(e) => setJournalText(e.target.value)}
            placeholder="Write 1–2 lines about what felt easy or tough today..."
            className="w-full rounded-2xl border border-[#E5E7EB] bg-[#FFFDF9] p-4 text-sm text-[#111827] leading-[1.7] focus:outline-none focus:ring-2 focus:ring-[#FF8C69]"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#2E8B57] inline-flex items-center gap-1.5">
              {isSavingNote ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#9E3B1B]" />
                  <span className="text-[#4E473F]">Sparky is writing a gentle note...</span>
                </>
              ) : journalSaved ? (
                "Saved & synced ✓"
              ) : null}
            </span>
            <button
              type="button"
              disabled={isSavingNote}
              onClick={handleSaveJournal}
              className="rounded-full bg-[#111827] px-5 py-2 text-xs font-bold text-white hover:bg-[#374151] disabled:opacity-60 inline-flex items-center gap-2"
            >
              {isSavingNote && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{isSavingNote ? "Saving..." : "Save Private Note"}</span>
            </button>
          </div>

          {syncError && (
            <div className="rounded-2xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-2.5 flex items-center justify-between gap-3 text-xs text-[#991B1B]">
              <span>{syncError}</span>
              <button
                type="button"
                onClick={handleSaveJournal}
                className="font-extrabold underline shrink-0"
              >
                Retry
              </button>
            </div>
          )}

          {aiAdvice && (
            <div className="rounded-2xl bg-[#F3EFFD] border border-[#D8CEF6] p-4 space-y-1">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#533BA6]">
                Sparky&apos;s Gentle Study Note
              </p>
              <p className="text-sm text-[#1F2937] leading-relaxed">{aiAdvice}</p>
            </div>
          )}
        </section>

        <div className="lg:col-span-5 space-y-5">
          <section className="rounded-3xl bg-white border border-[#F0E8E0] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3">
            <h2 className="text-base font-bold text-[#111827] flex items-center gap-2">
              <Heart className="w-4 h-4 text-[#E05252]" />
              Small Kind Things Today
            </h2>
            <div className="space-y-2">
              {KIND_THINGS.map((item) => {
                const checked = Boolean(kindChecks[item]);
                return (
                  <label
                    key={item}
                    className="flex items-center gap-2.5 rounded-2xl bg-[#FFF8F2] px-3.5 py-2.5 cursor-pointer text-sm font-medium text-[#111827]"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setKindChecks((prev) => ({
                          ...prev,
                          [item]: !prev[item],
                        }))
                      }
                      className="h-4 w-4 accent-[#FF8C69]"
                    />
                    <span className={checked ? "line-through text-[#6B7280]" : ""}>
                      {item}
                    </span>
                    {checked && (
                      <CheckCircle2 className="w-4 h-4 text-[#2E8B57] ml-auto" />
                    )}
                  </label>
                );
              })}
            </div>
          </section>

          <section className="rounded-3xl bg-[#F5ECD7]/75 border border-[#EBC46A]/50 p-5 space-y-2">
            <div className="flex items-center justify-between">
              <Quote className="w-4 h-4 text-[#854D0E]" />
              <button
                type="button"
                onClick={() => setQuoteIdx((i) => i + 1)}
                aria-label="Next calm quote"
                className="p-1.5 rounded-full bg-white/80 text-[#854D0E] hover:bg-white"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-sm font-semibold text-[#111827] leading-[1.65]">
              &ldquo;{activeQuote.text}&rdquo;
            </p>
            <p className="text-xs font-bold text-[#854D0E]">
              — {activeQuote.author}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
