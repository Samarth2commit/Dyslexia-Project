"use client";

import React from "react";
import {
  Flame,
  Snowflake,
  ShieldCheck,
  Clock,
  Award,
  X,
  Sparkles,
} from "lucide-react";
import { GamificationSummary } from "@/types/udl";

export function MascotAvatar({
  mood = "happy",
  size = 38,
}: {
  mood?: "happy" | "gentle";
  size?: number;
}) {
  const isHappy = mood === "happy";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-label={isHappy ? "Ryze Mascot (Happy)" : "Ryze Mascot (Gentle Support)"}
      className="shrink-0"
    >
      {/* Warm circular badge background */}
      <circle
        cx="32"
        cy="32"
        r="30"
        fill={isHappy ? "#F3C853" : "#DCE8D5"}
        stroke="#13281F"
        strokeWidth="2.5"
      />
      {/* Sprout / Leaf antenna */}
      <path
        d="M32 14 C32 7, 40 5, 42 10 C43 13, 37 16, 32 14 Z"
        fill="#2F6B4F"
        stroke="#13281F"
        strokeWidth="1.5"
      />
      {/* Friendly Owl/Sprout face */}
      <ellipse cx="32" cy="36" rx="18" ry="16" fill="#FBF8F1" stroke="#13281F" strokeWidth="2" />
      {/* Rosy cheeks */}
      <circle cx="20" cy="39" r="3" fill="#D97757" opacity="0.45" />
      <circle cx="44" cy="39" r="3" fill="#D97757" opacity="0.45" />
      {/* Eyes */}
      {isHappy ? (
        <>
          <circle cx="24" cy="33" r="3" fill="#13281F" />
          <circle cx="25" cy="32" r="1" fill="#FFFFFF" />
          <circle cx="40" cy="33" r="3" fill="#13281F" />
          <circle cx="41" cy="32" r="1" fill="#FFFFFF" />
        </>
      ) : (
        <>
          <path d="M21 34 Q24 31 27 34" stroke="#13281F" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <path d="M37 34 Q40 31 43 34" stroke="#13281F" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </>
      )}
      {/* Smile */}
      {isHappy ? (
        <path
          d="M26 40 Q32 46 38 40"
          stroke="#13281F"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />
      ) : (
        <path
          d="M28 42 Q32 40 36 42"
          stroke="#13281F"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />
      )}
    </svg>
  );
}

interface MascotDrawerProps {
  open: boolean;
  onClose: () => void;
  summary: GamificationSummary;
  studentName: string;
}

export function MascotDrawer({
  open,
  onClose,
  summary,
  studentName,
}: MascotDrawerProps) {
  if (!open) return null;

  // Group 84 days into 12 columns of 7 days (GitHub-style grid)
  const weeks: GamificationSummary["heatmap"][] = [];
  for (let i = 0; i < summary.heatmap.length; i += 7) {
    weeks.push(summary.heatmap.slice(i, i + 7));
  }

  const levelColor = (level: 0 | 1 | 2 | 3) => {
    if (level === 0) return "bg-[#EFE9DC]";
    if (level === 1) return "bg-[#DCE8D5]";
    if (level === 2) return "bg-[#6BA382]";
    return "bg-[#13281F]";
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#11221A]/40 backdrop-blur-[2px]">
      <div className="w-full max-w-md bg-[#FBF8F1] h-full overflow-y-auto border-l border-[#E6E0D4] p-6 space-y-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <MascotAvatar mood={summary.mascot_state} size={52} />
            <div>
              <h2 className="text-lg font-extrabold text-[#11221A]">{studentName}</h2>
              <p className="text-xs text-[#5A6B61]">
                {summary.mascot_state === "happy"
                  ? "Sprout is cheering! Your steady pace is paying off."
                  : "Sprout is right here with you—take a gentle step today."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close progress drawer"
            className="p-2 rounded-full bg-white border border-[#E6E0D4] text-[#5A6B61] hover:text-[#11221A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-2xl bg-white border border-[#E6E0D4] p-3.5 text-center">
            <Flame className="w-4 h-4 text-[#D97757] mx-auto mb-1" />
            <p className="text-xl font-extrabold text-[#11221A]">{summary.active_streak}d</p>
            <p className="text-[11px] text-[#5A6B61]">Active Streak</p>
          </div>
          <div className="rounded-2xl bg-white border border-[#E6E0D4] p-3.5 text-center">
            <Snowflake className="w-4 h-4 text-[#2F6B4F] mx-auto mb-1" />
            <p className="text-xl font-extrabold text-[#11221A]">{summary.streak_freezes}</p>
            <p className="text-[11px] text-[#5A6B61]">Streak Freezes</p>
          </div>
          <div className="rounded-2xl bg-white border border-[#E6E0D4] p-3.5 text-center">
            <Clock className="w-4 h-4 text-[#D99B26] mx-auto mb-1" />
            <p className="text-xl font-extrabold text-[#11221A]">{summary.total_learning_hours}h</p>
            <p className="text-[11px] text-[#5A6B61]">Total Hours</p>
          </div>
        </div>

        {/* GitHub-style Contribution Heatmap */}
        <div className="rounded-3xl bg-white border border-[#E6E0D4] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#2F6B4F]">
              12-Week Study Heatmap
            </h3>
            <span className="text-[11px] text-[#5A6B61]">
              {summary.total_learning_minutes} mins total
            </span>
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {weeks.map((week, wIdx) => (
              <div key={wIdx} className="flex flex-col gap-1.5">
                {week.map((day) => (
                  <div
                    key={day.date}
                    title={`${day.date}: ${day.minutes} mins`}
                    className={`w-4 h-4 rounded-[4px] ${levelColor(day.level)} transition-transform hover:scale-110`}
                  />
                ))}
              </div>
            ))}
          </div>

          <div className="flex items-center justify-end gap-1.5 text-[10px] text-[#5A6B61]">
            <span>Less</span>
            <span className="w-3 h-3 rounded-[3px] bg-[#EFE9DC]" />
            <span className="w-3 h-3 rounded-[3px] bg-[#DCE8D5]" />
            <span className="w-3 h-3 rounded-[3px] bg-[#6BA382]" />
            <span className="w-3 h-3 rounded-[3px] bg-[#13281F]" />
            <span>More</span>
          </div>
        </div>

        {/* Streak Freezes & Grace Days Explanation */}
        <div className="rounded-3xl bg-[#EFF6EB] border border-[#CFE0C5] p-4 space-y-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#2F6B4F]" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#11221A]">
              Streak Freezes &amp; Grace Days ({summary.grace_days} Grace Days Left)
            </h3>
          </div>
          <p className="text-xs text-[#3C4E44] leading-relaxed">
            <strong>1 Streak Freeze is awarded per completed month</strong> of steady learning. If you miss a day or need a rest day, a Freeze or Grace Day automatically protects your streak—zero guilt, zero reset!
          </p>
        </div>

        {/* Modality Adaptation Breakdown */}
        <div className="rounded-3xl bg-white border border-[#E6E0D4] p-4 space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#5A6B61]">
            How You Learn Best (Adaptive Modality)
          </h3>
          {[
            { label: "Visual Models", pct: summary.modality_breakdown.visual, color: "bg-[#2F6B4F]" },
            { label: "Audio Walkthroughs", pct: summary.modality_breakdown.audio, color: "bg-[#D99B26]" },
            { label: "Structured Text", pct: summary.modality_breakdown.text, color: "bg-[#D97757]" },
          ].map((m) => (
            <div key={m.label} className="space-y-1">
              <div className="flex justify-between text-xs font-semibold text-[#11221A]">
                <span>{m.label}</span>
                <span>{m.pct}%</span>
              </div>
              <div className="h-2 rounded-full bg-[#F4EFE4] overflow-hidden">
                <div className={`h-full rounded-full ${m.color}`} style={{ width: `${m.pct}%` }} />
              </div>
            </div>
          ))}
        </div>

        {/* Unlocked Badges */}
        <div className="rounded-3xl bg-white border border-[#E6E0D4] p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-[#D99B26]" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#11221A]">
              Unlocked Badges
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {[...summary.unlocked_badges, ...summary.recovery_badges].length > 0 ? (
              [...summary.unlocked_badges, ...summary.recovery_badges].map((b, i) => (
                <span
                  key={`${b}-${i}`}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#F3C853]/25 border border-[#D99B26]/40 text-xs font-semibold text-[#11221A]"
                >
                  <Sparkles className="w-3 h-3 text-[#D99B26]" />
                  {b}
                </span>
              ))
            ) : (
              <p className="text-xs text-[#5A6B61]">Complete a lesson or exam bridge to unlock your first badge.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
