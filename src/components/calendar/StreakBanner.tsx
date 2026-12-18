"use client";

import { Flame, Sparkles, Trophy } from "lucide-react";
import type { StreakStats } from "@/types/calendar";

interface StreakBannerProps {
  streak: StreakStats;
}

export function StreakBanner({ streak }: StreakBannerProps) {
  const { currentStreak, longestStreak, activeToday, last7Days } = streak;

  const message =
    currentStreak >= 7
      ? `You learned something every day for the past ${currentStreak} days!`
      : activeToday
      ? "Awesome job! Today's learning is locked into your streak."
      : "Complete 1 topic or study block today to keep your streak alive.";

  return (
    <section
      aria-label="Learning Streak Tracker"
      className="rounded-3xl bg-white border border-[#F0E8E0] p-5 sm:p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
    >
      <div className="flex items-start sm:items-center gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF8C69] to-[#FFB38E] text-white shadow-[0_4px_14px_rgba(255,140,105,0.35)]">
          <Flame className="h-6 w-6" strokeWidth={2.2} />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-lg sm:text-xl font-bold text-[#111827]">
              {currentStreak}-Day Streak
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF2EC] px-2.5 py-0.5 text-xs font-bold text-[#D95D39]">
              <Trophy className="h-3.5 w-3.5" />
              Longest: {longestStreak} {longestStreak === 1 ? "day" : "days"}
            </span>
          </div>
          <p className="mt-1 text-sm font-medium text-[#4B5563] flex items-center gap-1.5 leading-[1.6]">
            <Sparkles className="h-3.5 w-3.5 text-[#D97706] shrink-0" />
            <span>{message}</span>
          </p>
        </div>
      </div>

      {/* 7-Day Mini Visual Tracker */}
      <div
        className="flex items-center gap-2 self-start lg:self-center rounded-2xl bg-[#FFF8F2] border border-[#F0E8E0] px-4 py-2.5"
        aria-label="Last 7 days activity"
      >
        {last7Days.map((day) => (
          <div key={day.date} className="flex flex-col items-center gap-1">
            <span className="text-[11px] font-bold text-[#6B7280]">
              {day.label}
            </span>
            <span
              title={`${day.date}: ${day.active ? "Studied" : "Rest / Not logged"}`}
              className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold transition-colors ${
                day.active
                  ? "bg-[#B7E8CE] text-[#14532D] border border-[#2E8B57]/30"
                  : "bg-white text-[#9CA3AF] border border-[#E5E7EB]"
              }`}
            >
              {day.active ? "✓" : "·"}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
