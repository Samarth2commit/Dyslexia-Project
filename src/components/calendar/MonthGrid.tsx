"use client";

import React, { useMemo } from "react";
import type {
  DailyPlannerSnapshot,
  DeadlineItem,
  LearningLogEntry,
} from "@/types/calendar";
import { getDaySummary, toDateKey } from "@/lib/calendarSync";

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

interface MonthGridProps {
  viewYear: number;
  viewMonth: number; // 0-11
  selectedDate: string;
  todayKey: string;
  logs: LearningLogEntry[];
  deadlines: DeadlineItem[];
  snapshots: Record<string, DailyPlannerSnapshot>;
  onSelectDate: (dateKey: string, openDayView?: boolean) => void;
}

export function MonthGrid({
  viewYear,
  viewMonth,
  selectedDate,
  todayKey,
  logs,
  deadlines,
  snapshots,
  onSelectDate,
}: MonthGridProps) {
  const cells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const startOffset = (firstDay.getDay() + 6) % 7; // Monday=0
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrev = new Date(viewYear, viewMonth, 0).getDate();

    const grid: Array<{
      dateKey: string;
      day: number;
      inCurrentMonth: boolean;
    }> = [];

    for (let i = startOffset - 1; i >= 0; i--) {
      const d = new Date(viewYear, viewMonth - 1, daysInPrev - i);
      grid.push({
        dateKey: toDateKey(d),
        day: d.getDate(),
        inCurrentMonth: false,
      });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(viewYear, viewMonth, day);
      grid.push({
        dateKey: toDateKey(d),
        day,
        inCurrentMonth: true,
      });
    }

    const trailing = (7 - (grid.length % 7)) % 7;
    for (let i = 1; i <= trailing; i++) {
      const d = new Date(viewYear, viewMonth + 1, i);
      grid.push({
        dateKey: toDateKey(d),
        day: d.getDate(),
        inCurrentMonth: false,
      });
    }

    return grid;
  }, [viewYear, viewMonth]);

  return (
    <section
      aria-label="Monthly calendar grid"
      data-demo="monthly-heatmap"
      className="rounded-3xl bg-white border border-[#F0E8E0] p-4 sm:p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)]"
    >
      <div className="grid grid-cols-7 gap-2 text-center mb-3">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="text-xs font-extrabold uppercase tracking-wider text-[#9CA3AF] py-1"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {cells.map((cell) => {
          const isSelected = cell.dateKey === selectedDate;
          const isToday = cell.dateKey === todayKey;
          const dayLogs = logs.filter((l) => l.date === cell.dateKey);
          const dayDeadlines = deadlines.filter(
            (d) => d.dueDate === cell.dateKey && !d.completed
          );
          const hasOverride = Boolean(snapshots[cell.dateKey]);
          const summary = getDaySummary(cell.dateKey, logs, snapshots);

          // Clean neutral calendar cells (60-30-10 rule)
          const heatmapClass = !cell.inCurrentMonth
            ? "bg-[var(--bg-surface)] opacity-45"
            : isSelected
            ? "bg-[var(--bg-surface-elevated)]"
            : "bg-[var(--bg-surface)]";

          return (
            <button
              key={cell.dateKey}
              type="button"
              onClick={() => onSelectDate(cell.dateKey, false)}
              onDoubleClick={() => onSelectDate(cell.dateKey, true)}
              aria-label={`${cell.dateKey}: ${dayLogs.length} topics logged, ${dayDeadlines.length} deadlines`}
              aria-pressed={isSelected}
              className={`min-h-[86px] sm:min-h-[104px] rounded-2xl border p-2 text-left flex flex-col justify-between transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] ${heatmapClass} ${
                isSelected
                  ? "border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]/25"
                  : "border-[var(--border-subtle)] hover:border-[var(--accent-primary)]/50"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs sm:text-sm font-bold ${
                    isSelected
                      ? "bg-[var(--accent-primary)] text-[var(--accent-on-primary)]"
                      : isToday
                      ? "bg-[var(--accent-soft)] text-[var(--accent-soft-text)] border border-[var(--accent-primary)]/40"
                      : "text-[var(--text-primary)]"
                  }`}
                >
                  {cell.day}
                </span>

                <div className="flex items-center gap-1">
                  {dayLogs.length > 0 && (
                    <span
                      title={`${dayLogs.length} topic(s) learned`}
                      className="h-2 w-2 rounded-full bg-[var(--accent-primary)]/70"
                    />
                  )}
                  {hasOverride && (
                    <span
                      title="Custom day planner saved"
                      className="h-2 w-2 rounded-full bg-[var(--text-secondary)]/60"
                    />
                  )}
                </div>
              </div>

              <div className="space-y-1 mt-1">
                {dayDeadlines.slice(0, 2).map((dl) => (
                  <span
                    key={dl.id}
                    className="block truncate rounded-lg bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--accent-soft-text)]"
                  >
                    {dl.type === "test" ? "Test: " : "HW: "}
                    {dl.subject}
                  </span>
                ))}
                {dayLogs.length > 0 && dayDeadlines.length === 0 && (
                  <span className="block truncate text-[10px] font-semibold text-[var(--text-secondary)]">
                    {dayLogs.length} {dayLogs.length === 1 ? "topic" : "topics"}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
