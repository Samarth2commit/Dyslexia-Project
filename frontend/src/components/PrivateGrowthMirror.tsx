"use client";

import React, { useEffect, useState } from "react";
import {
  ShieldCheck,
  HeartHandshake,
  Award,
  RefreshCw,
  Sparkles,
  Sun,
  BatteryLow,
  Zap,
  Flame,
} from "lucide-react";
import { GrowthMilestone, Student, WellbeingResponse } from "@/types/udl";
import { postWellbeing } from "@/lib/api";

interface PrivateGrowthMirrorProps {
  student: Student;
  milestones: GrowthMilestone[];
  currentMood?: "rough" | "low" | "okay" | "good" | "great";
  onUseGraceDay: () => void;
  onConfidenceBoost?: (note: string) => void;
  onWellbeingAdapted?: (res: WellbeingResponse) => void;
}

const BADGE_STYLE: Record<
  GrowthMilestone["badgeType"],
  { label: string; color: string; bg: string }
> = {
  recovery: {
    label: "Recovery",
    color: "text-[#11221A]",
    bg: "bg-[#F3C853]/30 border-[#D99B26]/50",
  },
  bridge: {
    label: "Exam Bridge",
    color: "text-[#11221A]",
    bg: "bg-[#DCE8D5] border-[#B8CFA9]",
  },
  "calm-focus": {
    label: "Calm Focus",
    color: "text-[#11221A]",
    bg: "bg-[#F4EFE4] border-[#D8D1C3]",
  },
  effort: {
    label: "Steady Effort",
    color: "text-[#11221A]",
    bg: "bg-[#D97757]/20 border-[#D97757]/40",
  },
};

export function PrivateGrowthMirror({
  student,
  milestones,
  currentMood = "good",
  onUseGraceDay,
  onConfidenceBoost,
  onWellbeingAdapted,
}: PrivateGrowthMirrorProps) {
  const [energy, setEnergy] = useState<"rough" | "low" | "okay" | "good" | "great">(currentMood);
  const [streakProtected, setStreakProtected] = useState<boolean>(true);
  const [boostClaimed, setBoostClaimed] = useState<boolean>(false);
  const [breathingActive, setBreathingActive] = useState<boolean>(false);
  const [breathTick, setBreathTick] = useState<number>(0);
  const [kindChecks, setKindChecks] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setEnergy(currentMood);
  }, [currentMood]);

  // Smooth 4s In -> 4s Hold -> 4s Out breathing timer
  useEffect(() => {
    if (!breathingActive) {
      setBreathTick(0);
      return;
    }
    const id = window.setInterval(() => {
      setBreathTick((t) => (t + 1) % 12);
    }, 1000);
    return () => window.clearInterval(id);
  }, [breathingActive]);

  const breathPhase =
    breathTick < 4
      ? { label: `Breathe In — ${4 - breathTick}s`, scale: "scale-125" }
      : breathTick < 8
      ? { label: `Hold — ${8 - breathTick}s`, scale: "scale-125" }
      : { label: `Breathe Out — ${12 - breathTick}s`, scale: "scale-90" };

  const handleMoodSelect = async (opt: "rough" | "low" | "okay" | "good" | "great") => {
    setEnergy(opt);
    const levelMap = { rough: 1, low: 2, okay: 3, good: 4, great: 5 };
    try {
      const res = await postWellbeing(student.id, {
        mood: opt,
        energy_level: levelMap[opt],
      });
      onWellbeingAdapted?.(res);
    } catch {
      onWellbeingAdapted?.({
        ok: true,
        mood: opt,
        energy_level: levelMap[opt],
        adaptation_applied:
          opt === "rough" || opt === "low"
            ? "Gentle mode active: shorter chunks and calmer spacing applied."
            : "Balanced pace active.",
        suggest_breathing: opt === "rough" || opt === "low",
        shorter_chunks: opt === "rough" || opt === "low",
        calmer_spacing: opt === "rough" || opt === "low" || opt === "okay",
      });
    }
  };

  const energyAdvice =
    energy === "rough" || energy === "low"
      ? "Gentle mode active: AI switched today's goal to one 10-minute audio + visual card review. Your streak stays safe."
      : energy === "great"
      ? "High-energy window! Great time for a 25-minute Focus Block or a 4-Step Exam Bridge practice."
      : "Steady pace: 1 micro-card + 1 playable model interaction is plenty for today.";

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCE8D5] text-[#11221A] text-xs font-medium mb-2.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#2F6B4F]" />
          Wellbeing &amp; Private Growth Mirror
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#11221A]">
          Resilient Momentum — Streak Maintainer
          <span className="text-[#D97757]">.</span>
        </h2>
      </div>

      {/* 1-Tap Wellbeing Energy Check-In (Zero Typing) */}
      <div className="rounded-3xl bg-white border border-[#E6E0D4] p-6 space-y-4 shadow-[0_2px_12px_rgba(17,34,26,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#2F6B4F]">
              1-Tap Energy Check-In
            </p>
            <h3 className="text-base font-bold text-[#11221A]">
              How is your brain feeling right now? AI adapts your pace automatically.
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: "rough" as const, label: "Rough" },
              { id: "low" as const, label: "Low" },
              { id: "okay" as const, label: "Okay" },
              { id: "good" as const, label: "Good" },
              { id: "great" as const, label: "Great" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleMoodSelect(opt.id)}
                className={`px-3.5 py-2 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  energy === opt.id
                    ? "bg-[#13281F] border-[#13281F] text-[#F3C853]"
                    : "bg-[#FBF8F1] border-[#E6E0D4] text-[#5A6B61] hover:text-[#11221A]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        <p className="text-xs text-[#5A6B61] bg-[#FBF8F1] border border-[#E6E0D4] rounded-2xl px-4 py-3">
          {energyAdvice}
        </p>
      </div>

      {/* Streak Maintainer + Grace Days + Confidence Booster */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-3xl bg-gradient-to-br from-[#13281F] to-[#1B362A] text-[#FBF8F1] p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#F3C853]">
                Streak Maintainer
              </p>
              <Flame className="w-4 h-4 text-[#F3C853]" />
            </div>
            <p className="text-4xl font-extrabold mt-2">{student.activeDaysCount} days</p>
            <p className="text-xs text-[#B8C7BE] mt-1.5">
              {streakProtected
                ? "Auto-shield ON: 1 short win or grace day keeps your momentum alive."
                : "Shield paused."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setStreakProtected((v) => !v)}
            className="mt-4 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/15 text-xs font-bold text-[#F3C853] text-center cursor-pointer"
          >
            {streakProtected ? "✓ Streak Shield Active" : "Enable Streak Shield"}
          </button>
        </div>

        <div className="rounded-3xl bg-white border border-[#E6E0D4] p-6 flex flex-col justify-between shadow-[0_2px_12px_rgba(17,34,26,0.03)]">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#5A6B61]">Rest &amp; Grace Days</p>
              <HeartHandshake className="w-4 h-4 text-[#D97757]" />
            </div>
            <p className="text-4xl font-extrabold text-[#11221A] mt-2">
              {student.graceDaysRemaining}
            </p>
            <p className="text-xs text-[#5A6B61] mt-1.5">
              Need a breather? Use a grace day with zero penalty.
            </p>
          </div>
          <button
            type="button"
            disabled={student.graceDaysRemaining === 0}
            onClick={onUseGraceDay}
            className="mt-4 px-4 py-2 rounded-full bg-[#FBF8F1] border border-[#E6E0D4] hover:bg-[#DCE8D5] text-xs font-bold text-[#11221A] disabled:opacity-40 cursor-pointer"
          >
            {student.graceDaysRemaining > 0 ? "Use 1 Grace Day Now" : "All Grace Days Used"}
          </button>
        </div>

        {/* Confidence Booster Card */}
        <div className="rounded-3xl bg-white border border-[#E6E0D4] p-6 flex flex-col justify-between shadow-[0_2px_12px_rgba(17,34,26,0.03)]">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#5A6B61]">Confidence Booster</p>
              <Sparkles className="w-4 h-4 text-[#D99B26]" />
            </div>
            <p className="text-base font-bold text-[#11221A] mt-2">
              You understand more than exams show.
            </p>
            <p className="text-xs text-[#5A6B61] mt-1.5">
              Dyslexia only changes how text looks—never your ability to reason.
            </p>
          </div>
          <button
            type="button"
            disabled={boostClaimed}
            onClick={() => {
              setBoostClaimed(true);
              onConfidenceBoost?.("Claimed daily confidence win and stayed calm.");
            }}
            className="mt-4 px-4 py-2 rounded-full bg-[#13281F] hover:bg-[#1B362A] disabled:bg-[#DCE8D5] disabled:text-[#11221A] text-[#FBF8F1] text-xs font-bold cursor-pointer"
          >
            {boostClaimed ? "✓ Daily Win Recorded!" : "Claim 1-Minute Confidence Win"}
          </button>
        </div>
      </div>

      {/* Take a Moment: One-Minute Reset Orb + Small Kind Things (from Screenshot 130226) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 rounded-3xl bg-white border border-[#E6E0D4] p-6 space-y-4 shadow-[0_2px_12px_rgba(17,34,26,0.03)]">
          <div>
            <h3 className="text-base font-bold text-[#11221A]">Small kind things</h3>
            <p className="text-xs text-[#5A6B61]">
              Only if you feel like it. Nothing is counted.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              "Step outside for a moment",
              "Look away from the screen for a minute",
              "Open a window",
            ].map((item) => {
              const done = Boolean(kindChecks[item]);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() =>
                    setKindChecks((prev) => ({ ...prev, [item]: !prev[item] }))
                  }
                  className={`px-3.5 py-2 rounded-full border text-xs font-medium transition-colors cursor-pointer ${
                    done
                      ? "bg-[#DCE8D5] border-[#2F6B4F] text-[#11221A]"
                      : "bg-[#FBF8F1] border-[#E6E0D4] text-[#5A6B61] hover:text-[#11221A]"
                  }`}
                >
                  {done ? `✓ ${item}` : item}
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-[#13281F] to-[#1B362A] text-[#FBF8F1] p-6 flex flex-col items-center justify-center text-center space-y-4">
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#9BB0A4]">
            4-4-4 CALM BREATHING RESET
          </p>
          <div className="relative w-32 h-32 flex items-center justify-center">
            <div
              className={`w-24 h-24 rounded-full bg-gradient-to-br from-[#A7D7C5]/90 to-[#2F6B4F]/80 border-2 border-[#F3C853]/50 flex items-center justify-center transition-transform duration-1000 ease-in-out ${
                breathingActive ? breathPhase.scale : "scale-100"
              }`}
            >
              <span className="text-xs font-extrabold text-white px-2 text-center">
                {breathingActive ? breathPhase.label : "Ready (12s)"}
              </span>
            </div>
          </div>
          <p className="text-xs text-[#D6DFD9]">
            Breathe In 4s · Hold 4s · Breathe Out 4s
          </p>
          <button
            type="button"
            onClick={() => setBreathingActive((v) => !v)}
            className="px-5 py-2 rounded-full bg-[#F3C853] hover:bg-[#e5b93f] text-[#11221A] text-xs font-bold cursor-pointer"
          >
            {breathingActive ? "Pause Breathing" : "Begin 4-4-4 Breathing"}
          </button>
        </div>
      </div>

      {/* Effort & Recovery Badges */}
      <div className="rounded-3xl bg-white border border-[#E6E0D4] p-6 space-y-4 shadow-[0_2px_12px_rgba(17,34,26,0.03)]">
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4 text-[#D99B26]" />
          <h3 className="text-sm font-bold text-[#11221A]">
            Effort &amp; Recovery Milestones
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {milestones.map((m) => {
            const st = BADGE_STYLE[m.badgeType];
            return (
              <div
                key={m.id}
                className="rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${st.bg} ${st.color}`}
                  >
                    {st.label}
                  </span>
                  <span className="text-[11px] text-[#5A6B61]">{m.unlockedAt}</span>
                </div>
                <p className="text-sm font-bold text-[#11221A]">{m.title}</p>
                <p className="text-xs text-[#5A6B61] leading-relaxed">
                  {m.reflectionNote}
                </p>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] p-3.5 flex items-center gap-3 text-xs text-[#5A6B61]">
          <RefreshCw className="w-4 h-4 text-[#2F6B4F] shrink-0" />
          <span>
            No public leaderboards, no red streak-broken warnings. Progress is measured by concept recovery and clarity.
          </span>
        </div>
      </div>

      {/* Your Badges (from ryzeapp.org Streak Badges) */}
      <div className="rounded-3xl bg-white border border-[#E6E0D4] p-6 space-y-3 shadow-[0_2px_12px_rgba(17,34,26,0.03)]">
        <p className="text-xs font-bold uppercase tracking-wider text-[#5A6B61]">
          Your Streak Badges
        </p>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
          {[
            { label: "2-week", unlocked: true },
            { label: "4-week", unlocked: false },
            { label: "8-week", unlocked: false },
            { label: "12-week", unlocked: false },
            { label: "26-week", unlocked: false },
            { label: "52-week", unlocked: false },
          ].map((b) => (
            <div
              key={b.label}
              className={`rounded-2xl border p-3 text-center ${
                b.unlocked
                  ? "bg-[#13281F] border-[#13281F] text-[#F3C853]"
                  : "bg-[#FBF8F1] border-[#E6E0D4] text-[#5A6B61]"
              }`}
            >
              <p className="text-xs font-extrabold">{b.label}</p>
              <p className="text-[10px] mt-0.5">
                {b.unlocked ? "Unlocked" : "Ahead"}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
