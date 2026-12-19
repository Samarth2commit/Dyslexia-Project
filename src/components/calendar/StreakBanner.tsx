"use client";

import { useState } from "react";
import { ChevronDown, Flame, Sparkles, Trophy } from "lucide-react";
import type { StreakStats } from "@/types/calendar";

interface StreakBannerProps {
  streak: StreakStats;
}

export function StreakBanner({ streak }: StreakBannerProps) {
  const { currentStreak, longestStreak, activeToday, last7Days } = streak;
  const [showDetails, setShowDetails] = useState(false);

  const message =
    currentStreak >= 7
      ? `Learned every day for ${currentStreak} days!`
      : activeToday
      ? "Today's study is locked into your streak."
      : "Complete 1 calm block today to keep your streak alive.";

  return (
    <section
      aria-label="Learning Streak Tracker"
      className="rounded-3xl bg-white border border-[#F0E8E0] p-4 sm:p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-soft-text)]">
            <Flame className="h-5 w-5" strokeWidth={2.2} />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#111827] leading-tight">
              {currentStreak}-Day Streak
            </h2>
            <button
              type="button"
              onClick={() => setShowDetails((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#6B7280] hover:text-[#111827]"
            >
              <span>{showDetails ? "Hide details" : "View streak details"}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  showDetails ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>
        </div>

        {/* Minimal 7-Day Visual Tracker */}
        <div
          className="flex items-center gap-1.5 rounded-2xl bg-[#FFF8F2] border border-[#F0E8E0] px-3 py-2"
          aria-label="Last 7 days activity"
        >
          {last7Days.map((day) => (
            <div key={day.date} className="flex flex-col items-center gap-0.5">
              <span className="text-[10px] font-bold text-[#6B7280]">
                {day.label}
              </span>
              <span
                title={`${day.date}: ${day.active ? "Studied" : "Rest"}`}
                className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold ${
                  day.active
                    ? "bg-[var(--accent-soft)] text-[var(--accent-soft-text)] border border-[var(--accent-primary)]/30"
                    : "bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]"
                }`}
              >
                {day.active ? "✓" : "·"}
              </span>
            </div>
          ))}
        </div>
      </div>

      {showDetails && (
        <div className="pt-2 border-t border-[#F0E8E0] flex flex-wrap items-center justify-between gap-2 text-xs text-[#4B5563]">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Sparkles className="h-3.5 w-3.5 text-[#D97706]" />
            {message}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] px-2.5 py-0.5 font-bold text-[var(--text-secondary)]">
            <Trophy className="h-3.5 w-3.5" />
            Best: {longestStreak} {longestStreak === 1 ? "day" : "days"}
          </span>
        </div>
      )}
    </section>
  );
}
