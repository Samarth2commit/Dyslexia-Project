"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Flame, Snowflake, ChevronDown, ArrowUpRight, Settings } from "lucide-react";
import { useThemeAndAccessibility } from "@/components/providers/ThemeAndAccessibilityProvider";

const HEATMAP_DAYS = [
  { day: "M1", level: 2, mins: 35 },
  { day: "T1", level: 3, mins: 50 },
  { day: "W1", level: 1, mins: 20 },
  { day: "T2", level: 0, mins: 0 },
  { day: "F1", level: 2, mins: 40 },
  { day: "S1", level: 3, mins: 55 },
  { day: "S2", level: 2, mins: 30 },
  { day: "M2", level: 3, mins: 60 },
  { day: "T3", level: 2, mins: 45 },
  { day: "W2", level: 1, mins: 25 },
  { day: "T4", level: 3, mins: 50 },
  { day: "F2", level: 2, mins: 40 },
  { day: "S3", level: 3, mins: 65 },
  { day: "Today", level: 2, mins: 45 },
];

export function StudentProfileCard({ streakDays = 4 }: { streakDays?: number }) {
  const [open, setOpen] = useState(false);
  const { setSettingsOpen } = useThemeAndAccessibility();

  const levelBg = (lvl: number) =>
    lvl === 3
      ? "bg-[#2F6B4F]"
      : lvl === 2
      ? "bg-[#65A382]"
      : lvl === 1
      ? "bg-[#B8D8C5]"
      : "bg-[var(--surface-soft)]";

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="inline-flex items-center gap-3 rounded-full bg-[var(--surface-card)] border border-[var(--surface-border)] hover:border-[#FF8C69] pl-2 pr-4 py-1.5 shadow-sm transition-all"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#FF8C69] to-[#E67E22] text-sm font-extrabold text-white">
          S
        </span>
        <div className="text-left">
          <div className="flex items-center gap-2">
            <span className="text-sm font-extrabold text-[var(--foreground)] leading-none">
              Sam
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-bold text-[#92400E]">
              <Flame className="w-3 h-3 text-[#EA580C]" />
              {streakDays}d
            </span>
          </div>
          <p className="text-xs text-[var(--muted)] leading-none mt-1">
            10th SSC · 2 Freezes
          </p>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-[var(--muted)] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          data-testid="sam-profile-popover"
          className="absolute right-0 mt-2.5 z-40 w-80 sm:w-96 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 shadow-2xl space-y-4 text-[var(--text-primary)]"
        >
          {/* Student Info */}
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF8C69] to-[#E67E22] text-base font-extrabold text-white">
                S
              </span>
              <div>
                <p className="text-sm font-extrabold text-[var(--text-primary)]">
                  Sam (Visual Explorer)
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Maharashtra SSC · Class 10
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setSettingsOpen(true);
              }}
              aria-label="Open settings"
              className="p-2 rounded-full bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:opacity-80"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>

          {/* Streak & Day Freezes */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] p-3">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent-text)]">
                <Flame className="w-3.5 h-3.5" /> Active Streak
              </span>
              <p className="text-lg font-extrabold text-[var(--text-primary)] mt-0.5">
                4 Days
              </p>
            </div>
            <div className="rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] p-3">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent-text)]">
                <Snowflake className="w-3.5 h-3.5" /> Day Freezes
              </span>
              <p className="text-lg font-extrabold text-[var(--text-primary)] mt-0.5">
                2 Protected
              </p>
            </div>
          </div>

          {/* 14-Day Study Consistency Heatmap */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--foreground)]">
                14-Day Study Heatmap
              </span>
              <span className="text-xs text-[var(--muted)]">6.5 hrs total</span>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {HEATMAP_DAYS.map((d) => (
                <div
                  key={d.day}
                  title={`${d.day}: ${d.mins} mins`}
                  className={`h-7 rounded-lg ${levelBg(d.level)} border border-black/5 flex items-center justify-center text-[10px] font-bold ${
                    d.level >= 2 ? "text-white" : "text-[var(--muted)]"
                  }`}
                >
                  {d.day === "Today" ? "★" : ""}
                </div>
              ))}
            </div>
          </div>

          <Link
            href="/wellbeing"
            onClick={() => setOpen(false)}
            className="flex items-center justify-between w-full rounded-2xl bg-[#FF8C69] hover:bg-[#F57C57] px-4 py-2.5 text-xs font-extrabold text-white transition-colors"
          >
            <span>Open Full Well-being &amp; Streak Badges</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      )}
    </div>
  );
}
