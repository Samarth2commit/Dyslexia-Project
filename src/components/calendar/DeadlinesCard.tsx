"use client";

import React, { useState } from "react";
import { CalendarClock, ChevronDown, Plus, Trash2 } from "lucide-react";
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
  urgent: boolean;
} {
  if (dueDate < todayKey) {
    return { label: "Overdue", urgent: true };
  }
  if (dueDate === todayKey) {
    return { label: "Due Today", urgent: true };
  }
  const diffDays = Math.round(
    (parseDateKey(dueDate).getTime() - parseDateKey(todayKey).getTime()) /
      86_400_000
  );
  return {
    label: diffDays === 1 ? "Tomorrow" : `In ${diffDays} days`,
    urgent: false,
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
  const [expandedId, setExpandedId] = useState<string | null>(null);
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
        <div className="space-y-2.5">
          {relevantDeadlines.map((dl) => {
            const countdown = getCountdownBadge(dl.dueDate, todayKey);
            const isExpanded = expandedId === dl.id;
            return (
              <div
                key={dl.id}
                onClick={() => setExpandedId(isExpanded ? null : dl.id)}
                onDoubleClick={() => setExpandedId(dl.id)}
                className={`cursor-pointer rounded-2xl border p-3.5 space-y-2.5 transition-all ${
                  dl.completed
                    ? "bg-[var(--bg-surface)] border-[var(--border-subtle)] opacity-60"
                    : "bg-[var(--bg-surface-elevated)] border-[var(--border-subtle)] hover:border-[var(--accent-primary)]/50"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <input
                      type="checkbox"
                      checked={dl.completed}
                      onClick={(e) => e.stopPropagation()}
                      onChange={() => onToggleDeadline(dl.id)}
                      aria-label={`Mark ${dl.title} completed`}
                      className="h-4 w-4 shrink-0 accent-[var(--accent-primary)]"
                    />
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        countdown.urgent ? "bg-[var(--accent-primary)]" : "bg-[var(--text-secondary)]/50"
                      }`}
                    />
                    <p
                      className={`truncate text-sm font-bold text-[var(--text-primary)] ${
                        dl.completed ? "line-through" : ""
                      }`}
                    >
                      {dl.title}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold border ${
                        countdown.urgent
                          ? "bg-[var(--accent-soft)] text-[var(--accent-soft-text)] border-[var(--accent-primary)]/30"
                          : "bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]"
                      }`}
                    >
                      {countdown.label}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-[var(--text-secondary)] transition-transform ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                    />
                  </div>
                </div>

                {isExpanded && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="pt-2 border-t border-[var(--border-subtle)] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
                      <span>
                        {dl.subject} • Due {dl.dueDate}
                        {dl.dueTime ? ` at ${dl.dueTime}` : ""}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteDeadline(dl.id)}
                        aria-label={`Delete ${dl.title}`}
                        className="p-1 text-[var(--text-secondary)] hover:text-[#B91C1C]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {dl.notes && (
                      <p className="text-xs text-[var(--text-secondary)]">{dl.notes}</p>
                    )}
                    {!dl.completed && (
                      <button
                        type="button"
                        onClick={() => onAddRevisionBlock(dl)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-transparent border border-[var(--border-subtle)] px-3 py-1.5 text-[11px] font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors"
                      >
                        <CalendarClock className="w-3.5 h-3.5" />
                        <span>Add Revision Block →</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
