"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DEFAULT_SCHEDULE, PLANNER_SCHEDULE_KEY, timeToMinutes } from "@/lib/plannerEngine";
import { toDateKey } from "@/lib/calendarSync";
import { ScheduleBlock } from "@/types/planner";

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const TIMELINE_HOURS = [
  { hour: 8, label: "8 AM" },
  { hour: 9, label: "9 AM" },
  { hour: 10, label: "10 AM" },
  { hour: 11, label: "11 AM" },
  { hour: 12, label: "12 PM" },
  { hour: 13, label: "1 PM" },
  { hour: 14, label: "2 PM" },
  { hour: 15, label: "3 PM" },
  { hour: 16, label: "4 PM" },
  { hour: 17, label: "5 PM" },
  { hour: 18, label: "6 PM" },
];

const HOUR_ROW_HEIGHT = 52; // px per hour row for accurate time-block alignment

// Study days with subtle indicator dots
const STUDY_DAYS = new Set([1, 3, 6, 8, 10, 11, 14, 15, 17, 18, 21, 22, 25, 28]);

function shortenScheduleTitle(title: string, category: string): string {
  const lower = title.toLowerCase();
  if (lower.includes("breakfast")) return "Breakfast";
  if (lower.includes("wake up") || lower.includes("hydrate")) return "Morning Routine";
  if (lower.includes("yoga") || lower.includes("breath")) return "Yoga & Breath";
  if (lower.includes("tuition")) return "Tuition Class";
  if (lower.includes("school")) return "School";
  if (lower.includes("self-study") || lower.includes("study")) {
    const words = title.replace(/morning|evening|self-study|—|-/gi, " ").trim().split(/\s+/).filter(Boolean);
    return words.length > 0 ? `${words.slice(0, 2).join(" ")} Study` : "Study Block";
  }
  const parts = title.split(/\s+/).filter(Boolean);
  if (parts.length <= 3) return title;
  return parts.slice(0, 2).join(" ") || category;
}

export function CalendarSchedulePanel() {
  const router = useRouter();
  const [viewDate, setViewDate] = useState(() => new Date(2026, 11, 1));
  const [selectedDay, setSelectedDay] = useState<number>(18);
  const [schedule, setSchedule] = useState<ScheduleBlock[]>(DEFAULT_SCHEDULE);

  const selectedDateKey = toDateKey(
    new Date(viewDate.getFullYear(), viewDate.getMonth(), selectedDay)
  );

  useEffect(() => {
    const load = () => {
      try {
        const saved = localStorage.getItem(PLANNER_SCHEDULE_KEY);
        if (saved) setSchedule(JSON.parse(saved));
      } catch {}
    };
    load();
    window.addEventListener("storage", load);
    window.addEventListener("planner-schedule-updated", load);
    return () => {
      window.removeEventListener("storage", load);
      window.removeEventListener("planner-schedule-updated", load);
    };
  }, []);

  const visibleSchedule = schedule.filter((block) => {
    const start = timeToMinutes(block.start);
    const end = timeToMinutes(block.end) <= start ? timeToMinutes(block.end) + 1440 : timeToMinutes(block.end);
    return start < 18 * 60 && end > 8 * 60;
  });

  const monthLabel = useMemo(() => {
    return viewDate.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
  }, [viewDate]);

  const calendarCells = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDayOfMonth = new Date(year, month, 1);
    // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
    const startOffset = (firstDayOfMonth.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const cells: Array<{
      day: number;
      inCurrentMonth: boolean;
      hasStudyDot: boolean;
    }> = [];

    for (let i = startOffset - 1; i >= 0; i--) {
      cells.push({
        day: daysInPrevMonth - i,
        inCurrentMonth: false,
        hasStudyDot: false,
      });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({
        day: d,
        inCurrentMonth: true,
        hasStudyDot: STUDY_DAYS.has(d),
      });
    }

    const remaining = (7 - (cells.length % 7)) % 7;
    for (let i = 1; i <= remaining; i++) {
      cells.push({
        day: i,
        inCurrentMonth: false,
        hasStudyDot: false,
      });
    }

    return cells;
  }, [viewDate]);

  const handlePrevMonth = () => {
    setViewDate(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
    );
  };

  const handleNextMonth = () => {
    setViewDate(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
    );
  };

  return (
    <aside
      aria-label="Study calendar and daily timeline"
      className="flex flex-col gap-5"
    >
      {/* Interactive Month Calendar Card */}
      <div className="rounded-3xl bg-white p-5 sm:p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
        <div className="flex items-center justify-between mb-5">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Previous month"
            className="flex h-8 w-8 max-md:h-11 max-md:w-11 items-center justify-center rounded-full text-[#4B5563] transition-colors hover:bg-[#FFF2EC] hover:text-[#111827]"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={2.2} />
          </button>

          <h2 className="text-base font-bold text-[#111827]">{monthLabel}</h2>

          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Next month"
            className="flex h-8 w-8 max-md:h-11 max-md:w-11 items-center justify-center rounded-full text-[#4B5563] transition-colors hover:bg-[#FFF2EC] hover:text-[#111827]"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={2.2} />
          </button>
        </div>

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 text-center text-xs font-medium text-[#645A4F] mb-2">
          {WEEKDAYS.map((day) => (
            <div key={day} className="py-1">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-y-1 text-center">
          {calendarCells.map((cell, index) => {
            const isSelected = cell.inCurrentMonth && cell.day === selectedDay;
            return (
              <div
                key={`${cell.day}-${index}`}
                className="flex flex-col items-center justify-center py-0.5"
              >
                <button
                  type="button"
                  disabled={!cell.inCurrentMonth}
                  onClick={() => {
                    if (!cell.inCurrentMonth) return;
                    setSelectedDay(cell.day);
                    const dateKey = toDateKey(
                      new Date(viewDate.getFullYear(), viewDate.getMonth(), cell.day)
                    );
                    router.push(`/calendar?date=${dateKey}&view=day`);
                  }}
                  aria-label={
                    cell.inCurrentMonth
                      ? `Select ${monthLabel} ${cell.day}`
                      : undefined
                  }
                  aria-pressed={isSelected}
                  className={`relative flex h-8 w-8 max-md:h-11 max-md:w-11 items-center justify-center rounded-full text-sm font-semibold transition-all duration-150 ${
                    !cell.inCurrentMonth
                      ? "text-[#D1D5DB] cursor-default"
                      : isSelected
                      ? "bg-[#C84B24] text-white shadow-[0_4px_10px_rgba(200,75,36,0.4)]"
                      : "text-[#1F2937] hover:bg-[#FFF2EC]"
                  }`}
                >
                  {cell.day}
                  {cell.hasStudyDot && (
                    <span
                      aria-hidden="true"
                      className={`absolute bottom-0.5 h-1 w-1 rounded-full ${
                        isSelected ? "bg-white" : "bg-[#FF8C69]"
                      }`}
                    />
                  )}
                </button>
              </div>
            );
          })}
        </div>

        <div className="mt-4 pt-3 border-t border-[#F3ECE6] flex justify-end">
          <Link
            href={`/calendar?date=${selectedDateKey}&view=day`}
            className="text-xs font-bold text-[#9E3B1B] hover:underline"
          >
            View full calendar &gt;
          </Link>
        </div>
      </div>

      {/* Vertical Hourly Timeline (8 AM - 4 PM) */}
      <div className="rounded-3xl bg-white p-5 sm:p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
        <div
          className="relative"
          style={{ height: `${TIMELINE_HOURS.length * HOUR_ROW_HEIGHT}px` }}
        >
          {/* Hour Grid Lines */}
          {TIMELINE_HOURS.map((slot, idx) => (
            <div
              key={slot.hour}
              style={{ top: `${idx * HOUR_ROW_HEIGHT}px`, height: `${HOUR_ROW_HEIGHT}px` }}
              className="absolute left-0 right-0 flex items-start"
            >
              <span className="w-12 shrink-0 text-xs font-medium text-[#645A4F] -mt-2">
                {slot.label}
              </span>
              <div className="flex-1 border-t border-dashed border-[#F3ECE6]" />
            </div>
          ))}

          {/* Scheduled Pastel Time-Blocked Cards */}
          {visibleSchedule.map((item) => {
            const start = Math.max(timeToMinutes(item.start), 8 * 60);
            const rawEnd = timeToMinutes(item.end) <= timeToMinutes(item.start)
              ? timeToMinutes(item.end) + 1440
              : timeToMinutes(item.end);
            const end = Math.min(rawEnd, 18 * 60);
            const topOffset = ((start - 8 * 60) / 60) * HOUR_ROW_HEIGHT + 4;
            const blockHeight = Math.max(((end - start) / 60) * HOUR_ROW_HEIGHT - 8, 42);
            const cardColors: Record<string, string> = {
              Study: "#EAF8F1", School: "#EAF2FF", Tuition: "#FFF0E8",
              "Well-being": "#F1ECFF", "Sports & Social": "#FFE8DF",
              Livelihood: "#FFF8DA", Break: "#EEF7F8", Commute: "#E8F4FF",
              Rest: "#EDF5FF", Custom: "#F5F3F0",
            };
            const dotColors: Record<string, string> = {
              Study: "#10B981", School: "#3B82F6", Tuition: "#E05D34",
              "Well-being": "#8B5CF6", "Sports & Social": "#F97316",
              Livelihood: "#D97706", Break: "#06B6D4", Commute: "#2563EB",
              Rest: "#6366F1", Custom: "#78716C",
            };
            const shortTitle = shortenScheduleTitle(item.title, item.category);
            return (
              <Link
                key={item.id}
                href={item.category === "Study" ? "/study" : `/calendar?date=${selectedDateKey}&view=day`}
                style={{ top: `${topOffset}px`, height: `${blockHeight}px`, backgroundColor: cardColors[item.category] ?? "#F5F3F0" }}
                aria-label={`${item.category}: ${item.title}`}
                className="timeline-block group absolute left-12 right-0 flex items-center gap-2 rounded-2xl px-3.5 py-2 shadow-[0_2px_10px_rgba(0,0,0,0.03)]"
              >
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: dotColors[item.category] ?? "#78716C" }}
                />
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-[#111827] leading-tight">{shortTitle}</p>
                  <p className="mt-0.5 text-[11px] font-medium text-[#4B5563]">{item.category}</p>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="mt-4 pt-3 border-t border-[#F3ECE6] flex justify-end">
          <Link
            href={`/calendar?date=${selectedDateKey}&view=day`}
            className="text-xs font-bold text-[#9E3B1B] hover:underline"
          >
            View full calendar &gt;
          </Link>
        </div>
      </div>
    </aside>
  );
}
