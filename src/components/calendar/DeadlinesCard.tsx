"use client";

import React from "react";
import { CalendarClock, Plus, Trash2 } from "lucide-react";
import type { DeadlineItem } from "@/types/calendar";
import { addDays, parseDateKey } from "@/lib/calendarSync";

interface DeadlinesCardProps {
  selectedDate: string;
  todayKey: string;
  deadlines: DeadlineItem[];
  onToggleDeadline: (id: string) => void;
  onDeleteDeadline: (id: string) => void;
  onAddRevisionBlock: (deadline: DeadlineItem) => void;
  onOpenNewDeadline: () => void;
}

function getCountdownBadge(dueDate: string, todayKey: string): {
  label: string;
  className: string;
} {
  if (dueDate < todayKey) {
    return { label: "Overdue", className: "bg-[#FEE2E2] text-[#991B1B]" };
  }
  if (dueDate === todayKey) {
    return { label: "Due Today", className: "bg-[#F9C5C8] text-[#991B1B]" };
  }
  const diffDays = Math.round(
    (parseDateKey(dueDate).getTime() - parseDateKey(todayKey).getTime()) /
      86_400_000
  );
  return {
    label: diffDays === 1 ? "Tomorrow" : `In ${diffDays} days`,
    className: "bg-[#FFE5CC] text-[#9A3412]",
  };
}

export function DeadlinesCard({
  selectedDate,
  todayKey,
  deadlines,
  onToggleDeadline,
  onDeleteDeadline,
  onAddRevisionBlock,
  onOpenNewDeadline,
}: DeadlinesCardProps) {
  const windowEnd = addDays(selectedDate, 7);
  const relevantDeadlines = deadlines
    .filter(
      (d) =>
        d.dueDate === selectedDate ||
        (d.dueDate >= todayKey && d.dueDate <= windowEnd)
    )
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  return (
    <section
      aria-label="Tests and Assignment Deadlines"
      className="rounded-3xl bg-white border border-[#F0E8E0] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-[#111827]">
            Tests &amp; Deadlines
          </h2>
          <p className="text-xs text-[#6B7280]">
            Due on selected day &amp; next 7 days
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenNewDeadline}
          className="inline-flex items-center gap-1 rounded-full bg-[#FFF2EC] px-3 py-1.5 text-xs font-bold text-[#D95D39] hover:bg-[#FFE3D6]"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add</span>
        </button>
      </div>

      {relevantDeadlines.length === 0 ? (
        <div className="rounded-2xl bg-[#FFF8F2] border border-[#F0E8E0] p-4 text-center text-xs text-[#6B7280]">
          No tests or assignments due in the next 7 days.
        </div>
      ) : (
        <div className="space-y-3">
          {relevantDeadlines.map((dl) => {
            const countdown = getCountdownBadge(dl.dueDate, todayKey);
            return (
              <div
                key={dl.id}
                className={`rounded-2xl border p-3.5 space-y-2.5 transition-opacity ${
                  dl.completed
                    ? "bg-[#F9FAFB] border-[#E5E7EB] opacity-65"
                    : "bg-[#FFFDF9] border-[#F0E8E0]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dl.completed}
                      onChange={() => onToggleDeadline(dl.id)}
                      className="mt-1 h-4 w-4 accent-[#FF8C69]"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5 mb-1">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            dl.type === "test"
                              ? "bg-[#F9C5C8] text-[#991B1B]"
                              : "bg-[#FFE5CC] text-[#9A3412]"
                          }`}
                        >
                          {dl.type}
                        </span>
                        <span className="rounded-full bg-[#F3F4F6] px-2 py-0.5 text-[10px] font-bold text-[#374151]">
                          {dl.subject}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${countdown.className}`}
                        >
                          {countdown.label}
                        </span>
                      </div>
                      <p
                        className={`text-sm font-bold text-[#111827] ${
                          dl.completed ? "line-through" : ""
                        }`}
                      >
                        {dl.title}
                      </p>
                      <p className="text-xs text-[#6B7280] mt-0.5">
                        Due {dl.dueDate}
                        {dl.dueTime ? ` at ${dl.dueTime}` : ""}
                        {dl.notes ? ` • ${dl.notes}` : ""}
                      </p>
                    </div>
                  </label>

                  <button
                    type="button"
                    onClick={() => onDeleteDeadline(dl.id)}
                    aria-label={`Delete ${dl.title}`}
                    className="p-1 text-[#9CA3AF] hover:text-[#DC2626]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {!dl.completed && (
                  <button
                    type="button"
                    onClick={() => onAddRevisionBlock(dl)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF8F1] px-3 py-1.5 text-[11px] font-bold text-[#237A4B] hover:bg-[#D6F3EE] transition-colors"
                  >
                    <CalendarClock className="w-3.5 h-3.5" />
                    <span>
                      Add Revision Block for This{" "}
                      {dl.type === "test" ? "Test" : "Assignment"} →
                    </span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
