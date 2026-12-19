"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Copy,
  RotateCcw,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from "lucide-react";
import { PlannerTimeline } from "@/components/planner/PlannerTimeline";
import { PlannerSetupDrawer } from "@/components/planner/PlannerSetupDrawer";
import { AlarmModal } from "@/components/planner/AlarmModal";
import { usePlannerAlarms } from "@/hooks/usePlannerAlarms";
import {
  DEFAULT_PLANNER_CONFIG,
  PLANNER_CONFIG_KEY,
  PLANNER_SCHEDULE_KEY,
  generateBalancedSchedule,
} from "@/lib/plannerEngine";
import type { PlannerConfig, ScheduleBlock } from "@/types/planner";
import { useCalendarData } from "@/hooks/useCalendarData";
import {
  addDays,
  formatReadableDate,
  getBlocksForDate,
  getDaySummary,
  getTodayKey,
  parseDateKey,
  toDateKey,
} from "@/lib/calendarSync";
import { StreakBanner } from "@/components/calendar/StreakBanner";
import { MonthGrid } from "@/components/calendar/MonthGrid";
import { WeekStrip } from "@/components/calendar/WeekStrip";
import { DailySummaryPanel } from "@/components/calendar/DailySummaryPanel";
import { DeadlinesCard } from "@/components/calendar/DeadlinesCard";
import { DeadlineModal } from "@/components/calendar/DeadlineModal";

type CalendarView = "month" | "week" | "day";

function CalendarHubContent() {
  const searchParams = useSearchParams();
  const initialViewParam = searchParams.get("view");
  const initialDateParam = searchParams.get("date");

  const todayKey = useMemo(() => getTodayKey(), []);
  const [viewMode, setViewMode] = useState<CalendarView>(
    initialViewParam === "month" ||
      initialViewParam === "week" ||
      initialViewParam === "day"
      ? initialViewParam
      : "month"
  );
  const [selectedDate, setSelectedDate] = useState<string>(
    initialDateParam && /^\d{4}-\d{2}-\d{2}$/.test(initialDateParam)
      ? initialDateParam
      : todayKey
  );

  const [deadlineModalOpen, setDeadlineModalOpen] = useState(false);
  const [setupOpen, setSetupOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [plannerConfig, setPlannerConfig] = useState<PlannerConfig>(() => {
    if (typeof window === "undefined") return DEFAULT_PLANNER_CONFIG;
    try {
      const saved = window.localStorage.getItem(PLANNER_CONFIG_KEY);
      return saved ? (JSON.parse(saved) as PlannerConfig) : DEFAULT_PLANNER_CONFIG;
    } catch {
      return DEFAULT_PLANNER_CONFIG;
    }
  });

  const {
    logs,
    deadlines,
    snapshots,
    baseSchedule,
    streak,
    addManualLog,
    deleteLog,
    addDeadline,
    toggleDeadline,
    deleteDeadline,
    updateDayBlocks,
    resetDayBlocks,
    copyYesterdayBlocks,
    addRevisionBlockForDeadline,
  } = useCalendarData();

  const dayBlocks: ScheduleBlock[] = useMemo(
    () => getBlocksForDate(selectedDate, snapshots, baseSchedule),
    [selectedDate, snapshots, baseSchedule]
  );

  const alarm = usePlannerAlarms(
    selectedDate === todayKey ? dayBlocks : [],
    muted
  );

  const selectedDateObj = parseDateKey(selectedDate);
  const viewYear = selectedDateObj.getFullYear();
  const viewMonth = selectedDateObj.getMonth();

  const headerDateLabel =
    viewMode === "month"
      ? selectedDateObj.toLocaleDateString("en-US", {
          month: "long",
          year: "numeric",
        })
      : formatReadableDate(selectedDate);

  const stepNavigation = (direction: -1 | 1) => {
    if (viewMode === "month") {
      const next = new Date(viewYear, viewMonth + direction, 1);
      setSelectedDate(toDateKey(next));
    } else if (viewMode === "week") {
      setSelectedDate(addDays(selectedDate, direction * 7));
    } else {
      setSelectedDate(addDays(selectedDate, direction));
    }
  };

  const handleSavePlannerConfig = (nextConfig: PlannerConfig) => {
    setPlannerConfig(nextConfig);
    const nextSchedule = generateBalancedSchedule(nextConfig);
    try {
      window.localStorage.setItem(
        PLANNER_CONFIG_KEY,
        JSON.stringify(nextConfig)
      );
      window.localStorage.setItem(
        PLANNER_SCHEDULE_KEY,
        JSON.stringify(nextSchedule)
      );
      window.dispatchEvent(new Event("planner-schedule-updated"));
    } catch {
      // ignore
    }
  };

  const daySummary = useMemo(
    () => getDaySummary(selectedDate, logs, snapshots, baseSchedule),
    [selectedDate, logs, snapshots, baseSchedule]
  );

  const dayLogs = useMemo(
    () => logs.filter((l) => l.date === selectedDate),
    [logs, selectedDate]
  );

  return (
    <main className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10 py-6 lg:py-9 space-y-6">
      <PlannerSetupDrawer
        open={setupOpen}
        config={plannerConfig}
        onClose={() => setSetupOpen(false)}
        onSave={handleSavePlannerConfig}
      />
      <AlarmModal
        alarm={alarm.activeAlarm}
        onSnooze={alarm.snooze}
        onDismiss={alarm.dismiss}
      />
      <DeadlineModal
        key={selectedDate}
        open={deadlineModalOpen}
        defaultDate={selectedDate}
        onClose={() => setDeadlineModalOpen(false)}
        onSave={addDeadline}
      />

      {/* Top Bar: Title, View Switcher, Date Nav & Actions */}
      <header className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#FF8C69]">
            Calendar &amp; Progress Hub
          </p>
          <h1 className="text-2xl sm:text-[30px] font-bold tracking-tight text-[#111827]">
            Schedule, Streak &amp; Learning Log
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* View Mode Switcher */}
          <div
            role="tablist"
            aria-label="Calendar view mode"
            className="inline-flex rounded-full bg-white p-1 border border-[#F0E8E0] shadow-xs"
          >
            {(["month", "week", "day"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                role="tab"
                aria-selected={viewMode === mode}
                onClick={() => setViewMode(mode)}
                className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-bold capitalize transition-colors ${
                  viewMode === mode
                    ? "bg-[#111827] text-white"
                    : "text-[#4B5563] hover:text-[#111827]"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          {/* Date Navigation */}
          <div className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-1 border border-[#F0E8E0] shadow-xs">
            <button
              type="button"
              onClick={() => stepNavigation(-1)}
              aria-label="Previous"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#4B5563] hover:bg-[#FFF2EC]"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 text-xs sm:text-sm font-bold text-[#111827] min-w-[130px] text-center">
              {headerDateLabel}
            </span>
            <button
              type="button"
              onClick={() => stepNavigation(1)}
              aria-label="Next"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#4B5563] hover:bg-[#FFF2EC]"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setSelectedDate(todayKey)}
              className="rounded-full bg-transparent border border-[var(--border-subtle)] px-3 py-1 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)]"
            >
              Today
            </button>
          </div>

          {/* Action Buttons */}
          <button
            type="button"
            onClick={() => setDeadlineModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-primary)] px-4 py-2 text-xs sm:text-sm font-bold text-[var(--accent-on-primary)] shadow-xs hover:opacity-95"
          >
            <CalendarPlus className="w-4 h-4" />
            <span>Add Deadline</span>
          </button>

          <button
            type="button"
            onClick={() => setSetupOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-transparent border border-[var(--border-subtle)] px-4 py-2 text-xs sm:text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)]"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Customize Routine</span>
          </button>
        </div>
      </header>

      {/* Always-Visible Live Streak Banner */}
      <StreakBanner streak={streak} />

      {/* Month View */}
      {viewMode === "month" && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-8">
            <MonthGrid
              viewYear={viewYear}
              viewMonth={viewMonth}
              selectedDate={selectedDate}
              todayKey={todayKey}
              logs={logs}
              deadlines={deadlines}
              snapshots={snapshots}
              onSelectDate={(dateKey, openDayView) => {
                setSelectedDate(dateKey);
                if (openDayView) setViewMode("day");
              }}
            />
          </div>
          <div className="xl:col-span-4 space-y-5">
            <div className="flex items-center justify-between rounded-3xl bg-white border border-[#F0E8E0] px-5 py-3.5">
              <span className="text-sm font-bold text-[#111827]">
                {formatReadableDate(selectedDate)}
              </span>
              <button
                type="button"
                onClick={() => setViewMode("day")}
                className="text-xs font-bold text-[#D95D39] hover:underline"
              >
                Open Full Day Planner →
              </button>
            </div>
            <DeadlinesCard
              selectedDate={selectedDate}
              todayKey={todayKey}
              deadlines={deadlines}
              onToggleDeadline={toggleDeadline}
              onDeleteDeadline={deleteDeadline}
              onAddRevisionBlock={(dl) =>
                addRevisionBlockForDeadline(selectedDate, dl)
              }
              onOpenNewDeadline={() => setDeadlineModalOpen(true)}
            />
            <DailySummaryPanel
              dateKey={selectedDate}
              summary={daySummary}
              dayLogs={dayLogs}
              onAddManualLog={addManualLog}
              onDeleteLog={deleteLog}
            />
          </div>
        </div>
      )}

      {/* Week View */}
      {viewMode === "week" && (
        <WeekStrip
          selectedDate={selectedDate}
          todayKey={todayKey}
          logs={logs}
          deadlines={deadlines}
          snapshots={snapshots}
          baseSchedule={baseSchedule}
          onSelectDate={(dateKey) => {
            setSelectedDate(dateKey);
            setViewMode("day");
          }}
        />
      )}

      {/* Day View (Integrated Smart Day Planner + Learning Log + Deadlines) */}
      {viewMode === "day" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left ~60%: Integrated Smart Day Planner */}
          <section
            aria-label="Integrated Smart Day Planner"
            className="lg:col-span-7 rounded-3xl bg-white border border-[#F0E8E0] p-5 sm:p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F3ECE6] pb-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#D95D39]">
                  {selectedDate === todayKey
                    ? "Today's Balanced Plan"
                    : `Plan for ${formatReadableDate(selectedDate)}`}
                </p>
                <h2 className="text-lg sm:text-xl font-bold text-[#111827]">
                  Smart Day Planner
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {selectedDate === todayKey && (
                  <>
                    <button
                      type="button"
                      onClick={alarm.enableReminders}
                      className="rounded-full bg-[#FFF8F2] border border-[#F0E8E0] px-3 py-1.5 text-xs font-bold text-[#374151]"
                    >
                      Enable Reminders
                    </button>
                    <button
                      type="button"
                      onClick={() => setMuted((m) => !m)}
                      aria-label={muted ? "Unmute alarms" : "Mute alarms"}
                      className="rounded-full bg-[#FFF8F2] border border-[#F0E8E0] p-2 text-[#374151]"
                    >
                      {muted ? (
                        <VolumeX className="w-4 h-4" />
                      ) : (
                        <Volume2 className="w-4 h-4" />
                      )}
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => copyYesterdayBlocks(selectedDate)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#F3ECE6] px-3 py-1.5 text-xs font-bold text-[#374151] hover:bg-[#E8DFD6]"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Yesterday</span>
                </button>

                <button
                  type="button"
                  onClick={() => resetDayBlocks(selectedDate)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#F3ECE6] px-3 py-1.5 text-xs font-bold text-[#374151] hover:bg-[#E8DFD6]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Routine</span>
                </button>
              </div>
            </div>

            <PlannerTimeline
              blocks={dayBlocks}
              showNowLine={selectedDate === todayKey}
              onChange={(updated) => updateDayBlocks(selectedDate, updated)}
            />
          </section>

          {/* Right ~40%: Daily Learning Log + Summary + Deadlines */}
          <div className="lg:col-span-5 space-y-5">
            <DailySummaryPanel
              dateKey={selectedDate}
              summary={daySummary}
              dayLogs={dayLogs}
              onAddManualLog={addManualLog}
              onDeleteLog={deleteLog}
            />
            <DeadlinesCard
              selectedDate={selectedDate}
              todayKey={todayKey}
              deadlines={deadlines}
              onToggleDeadline={toggleDeadline}
              onDeleteDeadline={deleteDeadline}
              onAddRevisionBlock={(dl) =>
                addRevisionBlockForDeadline(selectedDate, dl)
              }
              onOpenNewDeadline={() => setDeadlineModalOpen(true)}
            />
          </div>
        </div>
      )}
    </main>
  );
}

export default function CalendarPage() {
  return (
    <Suspense
      fallback={
        <div className="p-10 text-center text-sm font-semibold text-[#6B7280]">
          Loading Calendar &amp; Progress Hub...
        </div>
      }
    >
      <CalendarHubContent />
    </Suspense>
  );
}
