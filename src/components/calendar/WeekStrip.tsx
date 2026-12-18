"use client";

import React from "react";
import { Flame } from "lucide-react";
import type {
  DailyPlannerSnapshot,
  DeadlineItem,
  LearningLogEntry,
} from "@/types/calendar";
import type { ScheduleBlock } from "@/types/planner";
import { addDays, getDaySummary, parseDateKey } from "@/lib/calendarSync";

interface WeekStripProps {
  selectedDate: string;
  todayKey: string;
  logs: LearningLogEntry[];
  deadlines: DeadlineItem[];
  snapshots: Record<string, DailyPlannerSnapshot>;
  baseSchedule: ScheduleBlock[];
  onSelectDate: (dateKey: string) => void;
}

function getMondayOfWeek(dateKey: string): string {
  const d = parseDateKey(dateKey);
  const offset = (d.getDay() + 6) % 7;
  return addDays(dateKey, -offset);
}

export function WeekStrip({
  selectedDate,
  todayKey,
  logs,
  deadlines,
  snapshots,
  baseSchedule,
  onSelectDate,
}: WeekStripProps) {
  const mondayKey = getMondayOfWeek(selectedDate);
  const days = Array.from({ length: 7 }, (_, i) => addDays(mondayKey, i));

  return (
    <section
      aria-label="Weekly overview"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3"
    >
      {days.map((dateKey) => {
        const d = parseDateKey(dateKey);
        const dayName = d.toLocaleDateString("en-US", { weekday: "short" });
        const dayNum = d.getDate();
        const isSelected = dateKey === selectedDate;
        const isToday = dateKey === todayKey;

        const dayLogs = logs.filter((l) => l.date === dateKey);
        const dayDeadlines = deadlines.filter(
          (dl) => dl.dueDate === dateKey && !dl.completed
        );
        const summary = getDaySummary(dateKey, logs, snapshots, baseSchedule);
        const hours = Math.floor(summary.studyMinutes / 60);
        const mins = summary.studyMinutes % 60;
        const timeLabel = `${hours ? `${hours}h ` : ""}${mins}m`;

        return (
          <button
            key={dateKey}
            type="button"
            onClick={() => onSelectDate(dateKey)}
            className={`rounded-3xl border p-4 text-left flex flex-col justify-between gap-3 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C69] ${
              isSelected
                ? "bg-[#FFF2EC] border-[#FF8C69] shadow-[0_6px_20px_rgba(255,140,105,0.16)]"
                : "bg-white border-[#F0E8E0] shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:border-[#FF8C69]/60"
            }`}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                    {dayName}
                    {isToday ? " • Today" : ""}
                  </p>
                  <p className="text-xl font-extrabold text-[#111827]">
                    {dayNum}
                  </p>
                </div>
                {dayLogs.length > 0 && (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FFE5CC] text-[#D95D39]">
                    <Flame className="h-4 w-4" />
                  </span>
                )}
              </div>

              <p className="text-xs font-bold text-[#374151]">
                {timeLabel} • {summary.completedBlocks}/{summary.totalBlocks}{" "}
                blocks
              </p>

              <div className="space-y-1">
                {dayLogs.slice(0, 2).map((log) => (
                  <span
                    key={log.id}
                    className="block truncate rounded-xl bg-[#D6F3EE]/60 px-2 py-1 text-[11px] font-semibold text-[#115E59]"
                  >
                    {log.subTopicTitle}
                  </span>
                ))}
                {dayDeadlines.map((dl) => (
                  <span
                    key={dl.id}
                    className={`block truncate rounded-xl px-2 py-1 text-[11px] font-bold ${
                      dl.type === "test"
                        ? "bg-[#F9C5C8] text-[#991B1B]"
                        : "bg-[#FFE5CC] text-[#9A3412]"
                    }`}
                  >
                    {dl.type === "test" ? "Test: " : "Due: "}
                    {dl.title}
                  </span>
                ))}
              </div>
            </div>

            <span className="text-[11px] font-bold text-[#D95D39]">
              Open Day View →
            </span>
          </button>
        );
      })}
    </section>
  );
}
