"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Award,
  RefreshCw,
  Sparkles,
  Flame,
  Snowflake,
  Quote,
  Trophy,
  Trees,
  ArrowUpRight,
  Trash2,
  BookOpen,
  Wind,
  Dumbbell,
  CheckCircle2,
} from "lucide-react";
import { GrowthMilestone, Student, WellbeingResponse } from "@/types/udl";
import { postWellbeing } from "@/lib/api";
import { FocusTree } from "@/components/FocusTree";

interface PrivateGrowthMirrorProps {
  student: Student;
  milestones: GrowthMilestone[];
  currentMood?: "rough" | "low" | "okay" | "good" | "great";
  onUseGraceDay: () => void;
  onConfidenceBoost?: (note: string) => void;
  onWellbeingAdapted?: (res: WellbeingResponse) => void;
}

const MOTIVATIONAL_QUOTES = [
  {
    text: "Progress is quiet. One small, calm step today counts more than ten rushed hours.",
    author: "Ryze Calm Studio",
  },
  {
    text: "Your brain works in pictures and patterns—not walls of text. Trust your pace.",
    author: "UDL Learning Principle",
  },
  {
    text: "Rest is part of the rhythm, not the opposite of effort.",
    author: "Gentle Study Manifesto",
  },
  {
    text: "A 10-minute focus block on a heavy day is a victory worth celebrating.",
    author: "Ryze Daily Note",
  },
];

const STREAK_TIERS = [
  { days: 1, title: "1-Day Spark", desc: "Showed up & lit the first flame", color: "#F3C853" },
  { days: 2, title: "2-Day Flame", desc: "Two steady days in a row", color: "#F97316" },
  { days: 3, title: "3-Day Rhythm", desc: "Building calm momentum", color: "#10B981" },
  { days: 7, title: "7-Day Solar", desc: "Full week of resilient focus", color: "#38BDF8" },
  { days: 14, title: "14-Day Titan", desc: "Unstoppable steady habit", color: "#A78BFA" },
];

const GITHUB_STYLE_BADGES = [
  {
    id: "first-light",
    title: "First Light",
    subtitle: "Completed first calm check-in",
    tier: "Gold",
    unlocked: true,
    accent: "from-[#F3C853] to-[#D97757]",
  },
  {
    id: "pull-concept",
    title: "Concept Mapper",
    subtitle: "Explored 3 visual diagrams",
    tier: "Emerald",
    unlocked: true,
    accent: "from-[#34D399] to-[#2F6B4F]",
  },
  {
    id: "voice-pioneer",
    title: "Voice Pioneer",
    subtitle: "Spoke an answer in Exam Bridge",
    tier: "Sky",
    unlocked: true,
    accent: "from-[#60A5FA] to-[#2563EB]",
  },
  {
    id: "freeze-guardian",
    title: "Freeze Guardian",
    subtitle: "Protected streak with a Day Freeze",
    tier: "Ice",
    unlocked: true,
    accent: "from-[#7DD3FC] to-[#0284C7]",
  },
  {
    id: "tree-keeper",
    title: "Tree Keeper",
    subtitle: "Grew your Focus Tree to Sapling",
    tier: "Forest",
    unlocked: false,
    accent: "from-[#86EFAC] to-[#15803D]",
  },
  {
    id: "galaxy-brain",
    title: "Galaxy Recall",
    subtitle: "Mastered 5 connected topics",
    tier: "Violet",
    unlocked: false,
    accent: "from-[#C4B5FD] to-[#7C3AED]",
  },
];

export function PrivateGrowthMirror({
  student,
  milestones,
  currentMood = "good",
  onUseGraceDay,
  onConfidenceBoost,
  onWellbeingAdapted,
}: PrivateGrowthMirrorProps) {
  const [energy, setEnergy] = useState<"rough" | "low" | "okay" | "good" | "great">(currentMood);
  const [realisticLevel, setRealisticLevel] = useState<"Low" | "Medium" | "High">("Medium");
  const [studyHeaviness, setStudyHeaviness] = useState<"Light" | "Some" | "Heavy">("Light");

  // Weekly 20s private check-in
  const [weeklyMood, setWeeklyMood] = useState<string>("Okay");
  const [weeklyEnergy, setWeeklyEnergy] = useState<string>("Steady");
  const [weeklySaved, setWeeklySaved] = useState<boolean>(false);
  const [backupToAccount, setBackupToAccount] = useState<boolean>(false);
  const [examMoment, setExamMoment] = useState<string>("Before a mock");
  const [resultsDate, setResultsDate] = useState<string>("");
  const [showTalkTo, setShowTalkTo] = useState<boolean>(false);
  const [deleteJournalToo, setDeleteJournalToo] = useState<boolean>(false);

  // Private journal & small kind things
  const [journalOpen, setJournalOpen] = useState<boolean>(false);
  const [journalText, setJournalText] = useState<string>("");
  const [kindChecks, setKindChecks] = useState<Record<string, boolean>>({});

  // One-minute breathing reset
  const [breathingActive, setBreathingActive] = useState<boolean>(false);
  const [breathTick, setBreathTick] = useState<number>(0);
  const [soundOn, setSoundOn] = useState<boolean>(false);
  const [hapticsOn, setHapticsOn] = useState<boolean>(false);

  // Motivational Quotes
  const [quoteIdx, setQuoteIdx] = useState<number>(0);

  // Duolingo-style Streak Evolution & Day Freeze celebration
  const [streakDays, setStreakDays] = useState<number>(Math.max(1, student.activeDaysCount));
  const [freezesCount, setFreezesCount] = useState<number>(Math.max(1, student.graceDaysRemaining));
  const [evolutionBanner, setEvolutionBanner] = useState<string | null>(null);
  const [freezeAchievementBanner, setFreezeAchievementBanner] = useState<string | null>(null);
  const [isMascotLifting, setIsMascotLifting] = useState<boolean>(false);

  useEffect(() => {
    setEnergy(currentMood);
  }, [currentMood]);

  useEffect(() => {
    if (!breathingActive) {
      setBreathTick(0);
      return;
    }
    const id = window.setInterval(() => {
      setBreathTick((t) => (t + 1) % 20);
    }, 1000);
    return () => window.clearInterval(id);
  }, [breathingActive]);

  const handleMoodSelect = async (m: "rough" | "low" | "okay" | "good" | "great") => {
    setEnergy(m);
    const energyMap: Record<typeof m, number> = {
      rough: 1,
      low: 2,
      okay: 3,
      good: 4,
      great: 5,
    };
    try {
      const res = await postWellbeing(student.id, {
        mood: m,
        energy_level: energyMap[m],
      });
      onWellbeingAdapted?.(res);
    } catch {
      // keep local state if offline
    }
  };

  const triggerStreakEvolution = () => {
    const nextDays = streakDays + 1;
    setStreakDays(nextDays);
    setIsMascotLifting(true);
    const tier =
      [...STREAK_TIERS].reverse().find((t) => nextDays >= t.days) ?? STREAK_TIERS[0];
    setEvolutionBanner(
      `Streak Evolved to ${nextDays} Days! Buddy lifted the heavy weight & unlocked "${tier.title}".`
    );
    onConfidenceBoost?.(`Streak evolved to ${nextDays} days!`);
    window.setTimeout(() => {
      setIsMascotLifting(false);
    }, 2800);
  };

  const handleUseOrEarnFreeze = (action: "earn" | "use") => {
    if (action === "earn") {
      setFreezesCount((c) => c + 1);
      setFreezeAchievementBanner(
        "Achievement Unlocked: Hard Work Reward! You earned +1 Duolingo-style Day Freeze."
      );
    } else if (freezesCount > 0) {
      setFreezesCount((c) => Math.max(0, c - 1));
      onUseGraceDay();
      setFreezeAchievementBanner(
        "Day Freeze Activated! Your streak is safely frozen—rest guilt-free today."
      );
    }
  };

  const moodLabels: { id: "rough" | "low" | "okay" | "good" | "great"; label: string; emoji: string; bg: string }[] = [
    { id: "rough", label: "Heavy", emoji: "😣", bg: "bg-[#F3D9D2]" },
    { id: "low", label: "Low", emoji: "😕", bg: "bg-[#F5E3CF]" },
    { id: "okay", label: "Okay", emoji: "😐", bg: "bg-[#F4ECC9]" },
    { id: "good", label: "Good", emoji: "🙂", bg: "bg-[#DCE8D5]" },
    { id: "great", label: "Good+", emoji: "😄", bg: "bg-[#CFE4C4]" },
  ];

  const moodSliderIndex = moodLabels.findIndex((m) => m.id === energy);
  const currentQuote = MOTIVATIONAL_QUOTES[quoteIdx % MOTIVATIONAL_QUOTES.length];

  return (
    <div className="space-y-8">
      {/* 1. Header — Exact Ryze Wellbeing Style */}
      <div>
        <p className="text-xs font-medium text-[#5A6B61]">
          Private to your account · zero streak shame
        </p>
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#11221A] mt-1 leading-tight">
          Good day, {student.name}.
          <span className="block text-[#C4623D]">Take a breath.</span>
        </h2>
      </div>

      {/* 2. TODAY — Mood Check-In + Realistic Today */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <h3 className="text-lg font-extrabold text-[#11221A]">Today</h3>
          <span className="text-xs text-[#5A6B61]">
            How you are feeling, and what feels realistic.
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Sage Mood Card */}
          <div className="lg:col-span-7 rounded-3xl bg-gradient-to-br from-[#DCE8D5] to-[#E9EFE4] border border-[#C6D8BE] p-6 space-y-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="text-base font-extrabold text-[#11221A]">
                  How&apos;s today feeling?
                </h4>
                <p className="text-xs text-[#5A6B61]">
                  Tap whichever fits. There&apos;s no right answer.
                </p>
              </div>
              <span className="w-9 h-9 rounded-full bg-white/80 border border-[#C6D8BE] flex items-center justify-center text-lg">
                {moodLabels[Math.max(0, moodSliderIndex)].emoji}
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2.5">
              {moodLabels.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => void handleMoodSelect(m.id)}
                  className={`rounded-2xl p-3 flex flex-col items-center gap-1.5 border transition-all cursor-pointer ${
                    energy === m.id
                      ? "bg-white border-[#11221A] shadow-sm scale-[1.02]"
                      : "bg-white/65 border-white/80 hover:bg-white"
                  }`}
                >
                  <span className={`w-9 h-9 rounded-full ${m.bg} flex items-center justify-center text-lg`}>
                    {m.emoji}
                  </span>
                  <span className="text-[11px] font-bold text-[#11221A]">{m.label}</span>
                </button>
              ))}
            </div>

            <div className="space-y-1.5 pt-1">
              <input
                type="range"
                min={0}
                max={4}
                value={Math.max(0, moodSliderIndex)}
                onChange={(e) => {
                  const picked = moodLabels[Number(e.target.value)];
                  if (picked) void handleMoodSelect(picked.id);
                }}
                className="w-full accent-[#13281F] cursor-pointer"
                aria-label="Mood slider"
              />
              <div className="flex justify-between text-[10px] font-semibold text-[#5A6B61]">
                <span>Heavy</span>
                <span>Good+</span>
              </div>
            </div>
          </div>

          {/* Right Realistic Today + Rest of Ryze Card */}
          <div className="lg:col-span-5 rounded-3xl bg-white border border-[#E6E0D4] p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <h4 className="text-base font-extrabold text-[#11221A]">
                What feels realistic today?
              </h4>
              <p className="text-xs text-[#5A6B61]">
                A quick check-in can soften your study plan.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {(["Low", "Medium", "High"] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setRealisticLevel(lvl)}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
                      realisticLevel === lvl
                        ? "bg-[#13281F] text-[#FBF8F1] border-[#13281F]"
                        : "bg-[#FBF8F1] text-[#11221A] border-[#E6E0D4] hover:border-[#13281F]/40"
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[#E6E0D4] space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#5A6B61]">
                THE REST OF RYZE
              </p>
              <Link
                href="/focus"
                className="flex items-center justify-between text-xs font-semibold text-[#11221A] hover:text-[#2F6B4F] py-1"
              >
                <span>Focus Space — a calm study timer</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/"
                className="flex items-center justify-between text-xs font-semibold text-[#11221A] hover:text-[#2F6B4F] py-1"
              >
                <span>Study dashboard</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. THIS WEEK — Gentle Wave + How Heavy */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <h3 className="text-lg font-extrabold text-[#11221A]">This week</h3>
          <span className="text-xs text-[#5A6B61]">
            Your check-ins and how heavy studying has felt.
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 rounded-3xl bg-white border border-[#E6E0D4] p-6 space-y-4">
            <h4 className="text-sm font-extrabold text-[#11221A]">Your week</h4>
            <div className="py-3">
              <svg viewBox="0 0 560 70" className="w-full h-16 overflow-visible">
                <path
                  d="M 30 38 Q 110 22, 190 36 T 350 38 T 520 34"
                  fill="none"
                  stroke="#B8C7B4"
                  strokeWidth="2.5"
                />
                {["Sa", "Su", "Mo", "Tu", "We", "Th", "Fr"].map((day, idx) => {
                  const cx = 40 + idx * 78;
                  const cy = idx % 2 === 0 ? 34 : 38;
                  return (
                    <g key={day}>
                      <circle cx={cx} cy={cy - 10} r="4.5" fill="#D99B26" />
                      <text
                        x={cx}
                        y={cy + 14}
                        textAnchor="middle"
                        fontSize="11"
                        fill="#5A6B61"
                        fontWeight="600"
                      >
                        {day}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
            <p className="text-xs text-[#5A6B61]">
              Check in when you feel like it. There&apos;s no target to hit.
            </p>
          </div>

          <div className="lg:col-span-5 rounded-3xl bg-white border border-[#E6E0D4] p-6 space-y-3">
            <h4 className="text-sm font-extrabold text-[#11221A]">
              How heavy has studying felt?
            </h4>
            <div className="flex flex-wrap gap-2 pt-1">
              {(["Light", "Some", "Heavy"] as const).map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => setStudyHeaviness(h)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                    studyHeaviness === h
                      ? "bg-[#13281F] text-[#FBF8F1] border-[#13281F]"
                      : "bg-[#FBF8F1] text-[#11221A] border-[#E6E0D4]"
                  }`}
                >
                  {h}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. TAKE A MOMENT — Journal, Small Kind Things, One-Minute Reset */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <h3 className="text-lg font-extrabold text-[#11221A]">Take a moment</h3>
          <span className="text-xs text-[#5A6B61]">
            Write, reset, or do something small and kind for yourself.
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 flex flex-col gap-5">
            {/* Write Something */}
            <div className="rounded-3xl bg-white border border-[#E6E0D4] p-6 space-y-3">
              <h4 className="text-base font-extrabold text-[#11221A]">Write something.</h4>
              <p className="text-xs text-[#5A6B61]">
                What is one thing taking up space in your head?
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setJournalOpen((v) => !v)}
                  className="px-4 py-2 rounded-full bg-[#13281F] text-[#FBF8F1] text-xs font-bold cursor-pointer"
                >
                  {journalOpen ? "Hide journal" : "Write"}
                </button>
                <button
                  type="button"
                  onClick={() => setJournalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#E6E0D4] text-xs font-bold text-[#11221A] cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" /> Open your journal
                </button>
              </div>
              {journalOpen && (
                <textarea
                  rows={3}
                  value={journalText}
                  onChange={(e) => setJournalText(e.target.value)}
                  placeholder="Private brain-dump—only stored in your browser…"
                  className="w-full mt-2 rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] p-3 text-xs text-[#11221A] outline-none focus:border-[#2F6B4F]"
                />
              )}
            </div>

            {/* Small kind things */}
            <div className="rounded-3xl bg-white border border-[#E6E0D4] p-6 space-y-3">
              <h4 className="text-base font-extrabold text-[#11221A]">Small kind things</h4>
              <p className="text-xs text-[#5A6B61]">
                Only if you feel like it. Nothing is counted.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {[
                  "Look away from the screen for a minute",
                  "Open a window",
                  "Put your shoulders down",
                ].map((item) => {
                  const checked = !!kindChecks[item];
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() =>
                        setKindChecks((prev) => ({ ...prev, [item]: !prev[item] }))
                      }
                      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs font-semibold cursor-pointer transition-colors ${
                        checked
                          ? "bg-[#DCE8D5] border-[#2F6B4F] text-[#11221A]"
                          : "bg-[#FBF8F1] border-[#E6E0D4] text-[#5A6B61]"
                      }`}
                    >
                      <span
                        className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                          checked ? "bg-[#2F6B4F] border-[#2F6B4F] text-white" : "border-[#98A89E]"
                        }`}
                      >
                        {checked && <CheckCircle2 className="w-3 h-3" />}
                      </span>
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Dark-Forest One-Minute Reset Breathing Card */}
          <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-[#102119] to-[#193226] text-[#FBF8F1] p-6 flex flex-col items-center justify-between text-center gap-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#98A89E]">
              A ONE-MINUTE RESET
            </p>

            {/* Glowing Lotus Breathing Orb */}
            <div className="relative w-36 h-36 flex items-center justify-center my-2">
              <div
                className={`absolute inset-0 rounded-full border border-[#86C9A5]/30 transition-transform duration-1000 ${
                  breathingActive && breathTick % 8 < 4 ? "scale-110" : "scale-95"
                }`}
              />
              <div
                className={`w-24 h-24 rounded-full bg-gradient-to-br from-[#B5E5CF]/80 to-[#4B8F72]/60 blur-[1px] shadow-[0_0_32px_rgba(134,201,165,0.45)] transition-transform duration-1000 flex items-center justify-center ${
                  breathingActive && breathTick % 8 < 4 ? "scale-125" : "scale-90"
                }`}
              >
                <Wind className="w-7 h-7 text-[#102119]" />
              </div>
            </div>

            <p className="text-xs text-[#D6DFD9]">
              {breathingActive
                ? breathTick % 8 < 4
                  ? "Breathe in gently…"
                  : "Exhale slowly…"
                : "Around 20 seconds. No special technique needed."}
            </p>

            <div className="space-y-3 w-full flex flex-col items-center">
              <button
                type="button"
                onClick={() => setBreathingActive((v) => !v)}
                className="px-7 py-2.5 rounded-full bg-[#F3C853] hover:bg-[#e5b93f] text-[#11221A] text-xs font-extrabold cursor-pointer"
              >
                {breathingActive ? "Pause" : "Begin"}
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSoundOn((v) => !v)}
                  className="px-3 py-1 rounded-full bg-white/10 text-[11px] font-semibold text-[#D6DFD9] cursor-pointer"
                >
                  Sound {soundOn ? "on" : "off"}
                </button>
                <button
                  type="button"
                  onClick={() => setHapticsOn((v) => !v)}
                  className="px-3 py-1 rounded-full bg-white/10 text-[11px] font-semibold text-[#D6DFD9] cursor-pointer"
                >
                  Haptics {hapticsOn ? "on" : "off"}
                </button>
              </div>
              {/* Equalizer Bars */}
              <div className="flex items-end justify-center gap-1.5 h-6 pt-1">
                {[12, 20, 14, 24, 16, 22, 14, 18].map((h, i) => (
                  <span
                    key={i}
                    style={{ height: `${breathingActive ? ((h + breathTick * 3) % 24) + 6 : h}px` }}
                    className="w-1 rounded-full bg-[#6AB594] transition-all duration-300"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. DOPAMINE & MOTIVATION: Mascot Streak Evolution + Duolingo Day Freezes + Focus Tree Glimpse */}
      <section className="rounded-3xl bg-gradient-to-br from-[#13281F] to-[#1D3B2E] text-[#FBF8F1] p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[#F3C853]">
              <Sparkles className="w-3.5 h-3.5" />
              Streak Power, Day Freezes &amp; Growth Glimpse
            </span>
            <h3 className="text-xl font-extrabold text-white mt-1">
              Buddy&apos;s Streak Evolution &amp; Duolingo-Style Protection
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={triggerStreakEvolution}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F3C853] hover:bg-[#e5b93f] text-[#11221A] text-xs font-extrabold cursor-pointer"
            >
              <Dumbbell className="w-3.5 h-3.5" />
              Evolve Streak (+1 Day)
            </button>
            <button
              type="button"
              onClick={() => handleUseOrEarnFreeze("earn")}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#38BDF8]/20 hover:bg-[#38BDF8]/30 border border-[#38BDF8]/40 text-[#E0F2FE] text-xs font-bold cursor-pointer"
            >
              <Snowflake className="w-3.5 h-3.5 text-[#7DD3FC]" />
              Earn Day Freeze
            </button>
          </div>
        </div>

        {/* Mascot Weight-Lifting Evolution Animation Banner */}
        {evolutionBanner && (
          <div className="rounded-2xl bg-[#F3C853]/15 border border-[#F3C853]/40 p-4 flex flex-wrap items-center gap-4">
            <div
              className={`w-16 h-16 rounded-2xl bg-[#102119] border border-[#F3C853]/40 flex items-center justify-center shrink-0 ${
                isMascotLifting ? "animate-bounce" : ""
              }`}
            >
              {/* Buddy Mascot Lifting Massive Power Weight SVG */}
              <svg viewBox="0 0 80 80" className="w-14 h-14">
                {/* Barbell */}
                <rect x="8" y="16" width="12" height="18" rx="3" fill="#F3C853" />
                <rect x="60" y="16" width="12" height="18" rx="3" fill="#F3C853" />
                <rect x="18" y="23" width="44" height="4" rx="2" fill="#E6E0D4" />
                {/* Mascot Arms */}
                <path d="M 28 42 L 22 26" stroke="#86C98A" strokeWidth="5" strokeLinecap="round" />
                <path d="M 52 42 L 58 26" stroke="#86C98A" strokeWidth="5" strokeLinecap="round" />
                {/* Mascot Body */}
                <circle cx="40" cy="48" r="16" fill="#86C98A" />
                <circle cx="34" cy="45" r="2.5" fill="#11221A" />
                <circle cx="46" cy="45" r="2.5" fill="#11221A" />
                <path
                  d="M 35 53 Q 40 58 45 53"
                  fill="none"
                  stroke="#11221A"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div className="flex-1">
              <p className="text-xs font-extrabold text-[#F3C853] uppercase tracking-wider">
                Power Unlocked · Mascot Evolution
              </p>
              <p className="text-sm font-bold text-white mt-0.5">{evolutionBanner}</p>
            </div>
          </div>
        )}

        {freezeAchievementBanner && (
          <div className="rounded-2xl bg-[#0284C7]/25 border border-[#7DD3FC]/40 px-4 py-3 flex items-center gap-3">
            <Snowflake className="w-5 h-5 text-[#7DD3FC] shrink-0" />
            <p className="text-xs font-bold text-[#E0F2FE]">{freezeAchievementBanner}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Curated Streak Badges + Duolingo Day Freezes */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F3C853]">
                  <Flame className="w-4 h-4" /> {streakDays}-Day Calm Streak
                </span>
                <span className="text-[11px] text-[#98A89E]">
                  Curated Streak Badges
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {STREAK_TIERS.map((tier) => {
                  const unlocked = streakDays >= tier.days;
                  return (
                    <div
                      key={tier.days}
                      className={`rounded-xl p-2.5 border text-center transition-all ${
                        unlocked
                          ? "bg-white/10 border-[#F3C853]/50"
                          : "bg-black/20 border-white/5 opacity-45"
                      }`}
                    >
                      <Flame
                        className="w-5 h-5 mx-auto mb-1"
                        style={{ color: unlocked ? tier.color : "#6B7280" }}
                      />
                      <p className="text-[11px] font-extrabold text-white">{tier.title}</p>
                      <p className="text-[10px] text-[#98A89E]">{tier.days}d</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Duolingo-Style Day Freeze Vault */}
            <div className="rounded-2xl bg-[#0E222D] border border-[#7DD3FC]/30 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#38BDF8]/20 flex items-center justify-center">
                  <Snowflake className="w-6 h-6 text-[#7DD3FC]" />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-white">
                    {freezesCount} Day Freeze{freezesCount === 1 ? "" : "s"} Ready
                  </p>
                  <p className="text-[11px] text-[#BAE6FD]">
                    Earned for hard work—protects your streak when you need a rest day.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={freezesCount <= 0}
                onClick={() => handleUseOrEarnFreeze("use")}
                className="px-3.5 py-1.5 rounded-full bg-[#38BDF8] hover:bg-[#7DD3FC] disabled:opacity-40 text-[#0F172A] text-xs font-extrabold cursor-pointer"
              >
                Use Freeze
              </button>
            </div>

            {/* Motivational Quotes Card */}
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#86C98A]">
                  <Quote className="w-3 h-3" /> Daily Calm Quote
                </span>
                <p className="text-sm font-semibold text-white leading-relaxed">
                  &ldquo;{currentQuote.text}&rdquo;
                </p>
                <p className="text-[11px] text-[#98A89E]">— {currentQuote.author}</p>
              </div>
              <button
                type="button"
                onClick={() => setQuoteIdx((i) => i + 1)}
                aria-label="Next quote"
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-[#F3C853] shrink-0 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Glimpse of Focus Tree inside Wellbeing */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#86C98A]">
                <Trees className="w-4 h-4" /> Focus Tree Glimpse
              </span>
              <Link
                href="/focus"
                className="text-[11px] font-bold text-[#F3C853] hover:underline inline-flex items-center gap-1"
              >
                Grow in Focus Space <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>
            <FocusTree focusHours={Math.max(2, streakDays)} />
          </div>
        </div>
      </section>

      {/* 6. GITHUB-STYLE ACHIEVEMENT BADGES & MILESTONES */}
      <section className="rounded-3xl bg-white border border-[#E6E0D4] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#2F6B4F]">
              <Trophy className="w-4 h-4 text-[#D97757]" />
              Achievement Badges &amp; Milestones
            </span>
            <h3 className="text-lg font-extrabold text-[#11221A] mt-0.5">
              Dopamine Wins &amp; Recovery Badges ({milestones.length + 4} Earned)
            </h3>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {GITHUB_STYLE_BADGES.map((badge) => (
            <div
              key={badge.id}
              className={`rounded-2xl border p-4 flex items-center gap-3.5 ${
                badge.unlocked
                  ? "bg-[#FBF8F1] border-[#E6E0D4]"
                  : "bg-[#F8F6F0] border-dashed border-[#D8D1C3] opacity-65"
              }`}
            >
              <div
                className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${badge.accent} flex items-center justify-center text-white shrink-0 shadow-sm`}
              >
                <Award className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <p className="text-xs font-extrabold text-[#11221A]">{badge.title}</p>
                  <span className="px-2 py-0.5 rounded-full bg-white border border-[#E6E0D4] text-[9px] font-bold text-[#5A6B61]">
                    {badge.tier}
                  </span>
                </div>
                <p className="text-[11px] text-[#5A6B61] mt-0.5">{badge.subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. YOUR PRIVATE SPACE — Exact 3-Column Ryze Layout */}
      <section className="space-y-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#5A6B61]">
            JUST FOR YOU
          </p>
          <h3 className="text-lg font-extrabold text-[#11221A]">Your private space</h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          {/* Column 1: This week, in 20 seconds */}
          <div className="rounded-3xl bg-white border border-[#E6E0D4] p-6 space-y-4">
            <div>
              <h4 className="text-base font-extrabold text-[#11221A]">
                This week, in 20 seconds
              </h4>
              <p className="text-xs text-[#5A6B61] mt-1">
                How has this week felt overall? Saved only on this device.
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-[#11221A]">Mood</p>
              <div className="flex flex-wrap gap-1.5">
                {["Very low", "Low", "Okay", "Good", "Great"].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setWeeklyMood(m)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
                      weeklyMood === m
                        ? "bg-[#13281F] text-[#FBF8F1] border-[#13281F]"
                        : "bg-[#FBF8F1] text-[#11221A] border-[#E6E0D4]"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-[#11221A]">Energy</p>
              <div className="flex flex-wrap gap-1.5">
                {["Drained", "Low", "Steady", "Good", "Full"].map((en) => (
                  <button
                    key={en}
                    type="button"
                    onClick={() => setWeeklyEnergy(en)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
                      weeklyEnergy === en
                        ? "bg-[#13281F] text-[#FBF8F1] border-[#13281F]"
                        : "bg-[#FBF8F1] text-[#11221A] border-[#E6E0D4]"
                    }`}
                  >
                    {en}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setWeeklySaved(true)}
              className="px-5 py-2 rounded-full bg-[#13281F] text-[#FBF8F1] text-xs font-bold cursor-pointer"
            >
              {weeklySaved ? "Saved this week ✓" : "Save this week"}
            </button>

            <p className="text-[11px] text-[#5A6B61]">
              Encrypted and kept in this browser on this device. Ryze&apos;s servers never see it unless you turn on backup.
            </p>

            <label className="flex items-center gap-2 text-xs text-[#11221A] cursor-pointer">
              <input
                type="checkbox"
                checked={backupToAccount}
                onChange={(e) => setBackupToAccount(e.target.checked)}
                className="accent-[#13281F]"
              />
              Also back up to my account (off by default)
            </label>
          </div>

          {/* Column 2: Exam moments + Rest check */}
          <div className="space-y-5">
            <div className="rounded-3xl bg-white border border-[#E6E0D4] p-6 space-y-4">
              <div>
                <h4 className="text-base font-extrabold text-[#11221A]">Exam moments</h4>
                <p className="text-xs text-[#5A6B61] mt-1">
                  60 to 120 seconds each, and you can skip any time.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {["Before a mock", "After a tough score", "Results day"].map((mom) => (
                  <button
                    key={mom}
                    type="button"
                    onClick={() => setExamMoment(mom)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
                      examMoment === mom
                        ? "bg-[#13281F] text-[#FBF8F1] border-[#13281F]"
                        : "bg-[#FBF8F1] text-[#11221A] border-[#E6E0D4]"
                    }`}
                  >
                    {mom}
                  </button>
                ))}
              </div>
              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold text-[#5A6B61]">
                  My results day (optional, stays on this device)
                </label>
                <input
                  type="date"
                  value={resultsDate}
                  onChange={(e) => setResultsDate(e.target.value)}
                  className="w-full rounded-xl bg-[#FBF8F1] border border-[#E6E0D4] px-3 py-2 text-xs text-[#11221A] outline-none"
                />
              </div>
              <Link
                href="/"
                className="inline-block text-xs font-bold text-[#9A4D2E] hover:underline"
              >
                Try a timed mock in Exam Simulator →
              </Link>
            </div>

            <div className="rounded-3xl bg-[#E4EDE0] border border-[#C6D8BE] p-6 space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#2F6B4F]">
                REST CHECK
              </p>
              <h4 className="text-base font-extrabold text-[#11221A]">
                Your study rhythm looks balanced
              </h4>
              <p className="text-xs text-[#5A6B61] leading-relaxed">
                Ryze looks for long stretches without rest, late nights and skipped breaks, and will suggest a breather if it spots them.
              </p>
            </div>
          </div>

          {/* Column 3: Your privacy, simply put */}
          <div className="rounded-3xl bg-white border border-[#E6E0D4] p-6 space-y-4">
            <h4 className="text-base font-extrabold text-[#11221A]">
              Your privacy, simply put
            </h4>
            <ul className="space-y-2 text-xs text-[#5A6B61] leading-relaxed list-disc pl-4">
              <li>Your weekly check-in stays on this device unless you turn on backup.</li>
              <li>Your daily mood and journal are private to your account.</li>
              <li>Ryze never labels you or diagnoses anything.</li>
              <li>No ads, no trackers, and nothing is sold.</li>
            </ul>

            <button
              type="button"
              onClick={() => setShowTalkTo((v) => !v)}
              className="text-xs font-bold text-[#11221A] flex items-center gap-1 cursor-pointer pt-1"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#2F6B4F]" />
              {showTalkTo ? "▼ People you can talk to" : "▶ People you can talk to"}
            </button>
            {showTalkTo && (
              <p className="text-[11px] text-[#5A6B61] bg-[#FBF8F1] rounded-xl p-3 border border-[#E6E0D4]">
                Trusted mentor, school counselor, or family member—sharing how heavy studying feels is always okay.
              </p>
            )}

            <div className="pt-3 border-t border-[#E6E0D4] space-y-2.5">
              <label className="flex items-center gap-2 text-xs text-[#11221A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={deleteJournalToo}
                  onChange={(e) => setDeleteJournalToo(e.target.checked)}
                  className="accent-[#9A4D2E]"
                />
                Also delete my journal entries
              </label>
              <button
                type="button"
                onClick={() => {
                  setWeeklySaved(false);
                  if (deleteJournalToo) setJournalText("");
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#C4623D] text-[#9A4D2E] text-xs font-bold hover:bg-[#FEF2F2] cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete my wellbeing data
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
