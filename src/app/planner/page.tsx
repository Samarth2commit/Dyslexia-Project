"use client";

import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { PlannerSetupDrawer } from "@/components/planner/PlannerSetupDrawer";
import { PlannerTimeline } from "@/components/planner/PlannerTimeline";
import { AlarmModal } from "@/components/planner/AlarmModal";
import { usePlannerAlarms } from "@/hooks/usePlannerAlarms";
import { DEFAULT_PLANNER_CONFIG, DEFAULT_SCHEDULE, PLANNER_CONFIG_KEY, PLANNER_SCHEDULE_KEY, generateBalancedSchedule, durationMinutes } from "@/lib/plannerEngine";
import {
  fetchBackendPlannerTasks,
  generateSmartPlanner,
  updateBackendPlannerTask,
} from "@/lib/platform-api";
import { PlannerConfig, ScheduleBlock } from "@/types/planner";

function minutesLabel(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours ? `${hours}h` : ""}${hours && mins ? " " : ""}${mins ? `${mins}m` : ""}` || "0m";
}

export default function PlannerPage() {
  const [blocks, setBlocks] = useState<ScheduleBlock[]>(DEFAULT_SCHEDULE);
  const [config, setConfig] = useState<PlannerConfig>(DEFAULT_PLANNER_CONFIG);
  const [setupOpen, setSetupOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    window.queueMicrotask(() => {
      try {
        const savedBlocks = localStorage.getItem(PLANNER_SCHEDULE_KEY);
        const savedConfig = localStorage.getItem(PLANNER_CONFIG_KEY);
        if (savedBlocks) setBlocks(JSON.parse(savedBlocks));
        if (savedConfig) setConfig(JSON.parse(savedConfig));
      } catch {}
      setHydrated(true);
    });

    fetchBackendPlannerTasks()
      .then((tasks) => {
        if (!tasks || tasks.length === 0) return;
        setBlocks((prev) => {
          const existingIds = new Set(prev.map((b) => b.id));
          const extra: ScheduleBlock[] = tasks
            .filter((t) => !existingIds.has(t.id))
            .map((t) => {
              const [hh, mm] = (t.start_time || "09:00").split(":").map(Number);
              const startMins = (hh || 9) * 60 + (mm || 0);
              const endMins = startMins + (t.duration_minutes || 45);
              const endStr = `${String(Math.floor(endMins / 60) % 24).padStart(2, "0")}:${String(endMins % 60).padStart(2, "0")}`;
              return {
                id: t.id,
                title: t.title,
                start: t.start_time || "09:00",
                end: endStr,
                category: "Study",
                done: t.completed,
                subject: t.subject_id,
                tag: t.tag,
              };
            });
          return extra.length > 0 ? [...prev, ...extra] : prev;
        });
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(PLANNER_SCHEDULE_KEY, JSON.stringify(blocks));
    window.dispatchEvent(new Event("planner-schedule-updated"));
  }, [blocks, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(PLANNER_CONFIG_KEY, JSON.stringify(config));
  }, [config, hydrated]);

  const alarm = usePlannerAlarms(blocks, muted);
  const durations = (category: string) => blocks.filter((b) => b.category === category).reduce((sum, b) => sum + durationMinutes(b.start, b.end), 0);
  const studyMinutes = durations("Study");
  const wellbeingMinutes = durations("Well-being");
  const sportsMinutes = durations("Sports & Social");
  const sleepMinutes = durations("Rest");
  const doneCount = blocks.filter((b) => b.done).length;
  const progress = blocks.length ? Math.round((doneCount / blocks.length) * 100) : 0;

  const warnings: string[] = [];
  if (sleepMinutes < 420) warnings.push("This plan protects less than 7 hours of sleep. Consider shifting a fixed commitment earlier.");
  if (durations("Sports & Social") + durations("Break") < 60) warnings.push("There is little sport or break time. A short movement or rest block can help.");

  const saveConfig = (next: PlannerConfig) => {
    setSyncError(null);
    setConfig(next);
    setBlocks(generateBalancedSchedule(next));
    generateSmartPlanner({ daily_hours: 2.5 }).catch(() => {
      setSyncError("Couldn't sync schedule to server — saved locally.");
    });
  };

  const handleBlocksChange = (nextBlocks: ScheduleBlock[]) => {
    setBlocks(nextBlocks);
    for (const b of nextBlocks) {
      if (b.id.startsWith("task-")) {
        const prev = blocks.find((p) => p.id === b.id);
        if (prev && prev.done !== b.done) {
          updateBackendPlannerTask(b.id, { completed: b.done }).catch(() => {
            setSyncError("Couldn't sync task completion — saved locally.");
          });
        }
      }
    }
  };

  const reset = () => {
    setConfig(DEFAULT_PLANNER_CONFIG);
    setBlocks(DEFAULT_SCHEDULE.map((b) => ({ ...b })));
  };

  return (
    <main className="mx-auto max-w-[1180px] px-4 py-6 sm:px-6 lg:px-8">
      <PlannerSetupDrawer open={setupOpen} config={config} onClose={() => setSetupOpen(false)} onSave={saveConfig} />
      <AlarmModal alarm={alarm.activeAlarm} onSnooze={alarm.snooze} onDismiss={alarm.dismiss} />

      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-bold text-[#D56F50]">Today&apos;s balanced plan</p>
          <h1 className="text-3xl font-bold tracking-tight">Smart Day Planner</h1>
          <p className="mt-1 text-sm text-[#6B7280]">Small steps, clear reminders, and room to breathe.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={alarm.enableReminders} className="rounded-xl bg-white px-4 py-2.5 text-sm font-bold shadow-sm">Enable Reminders</button>
          <button onClick={alarm.testAlarm} className="rounded-xl bg-white px-4 py-2.5 text-sm font-bold shadow-sm">Test Alarm</button>
          <button onClick={() => setMuted((value) => !value)} className="rounded-xl bg-white p-2.5 shadow-sm" aria-label={muted ? "Unmute alarms" : "Mute alarms"}>{muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}</button>
          <button onClick={() => setSetupOpen(true)} className="rounded-xl bg-[#FF8C69] px-4 py-2.5 text-sm font-bold text-white">Customize My Schedule</button>
        </div>
      </header>

      {warnings.map((warning) => <div key={warning} className="mt-5 rounded-2xl border border-[#F2D39A] bg-[#FFF6D8] px-4 py-3 text-sm font-medium text-[#7C5910]">⚠ {warning}</div>)}
      {syncError && (
        <div className="mt-4 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 flex items-center justify-between text-xs text-[#991B1B]">
          <span>{syncError}</span>
          <button type="button" onClick={() => setSyncError(null)} className="font-bold underline">
            Dismiss
          </button>
        </div>
      )}

      <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Focus", "Study", minutesLabel(studyMinutes)],
          ["Restore", "Well-being & Yoga", minutesLabel(wellbeingMinutes)],
          ["Move", "Sports & Social", minutesLabel(sportsMinutes)],
          ["Rest", "Sleep Protected", minutesLabel(sleepMinutes)],
        ].map(([accent, label, value]) => (
          <div key={label} className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5">
            <p className="text-xs font-bold text-[var(--text-secondary)]">{accent}</p>
            <p className="mt-3 text-2xl font-bold text-[var(--text-primary)]">{value}</p>
            <p className="mt-1 text-sm font-semibold text-[var(--text-secondary)]">{label}</p>
          </div>
        ))}
      </section>

      <section className="mt-6 rounded-3xl bg-white p-5">
        <div className="flex items-center justify-between text-sm"><span className="font-bold">Daily completion</span><span>{progress}%</span></div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#F1ECE8]"><div className="h-full rounded-full bg-[#FF8C69] transition-all" style={{ width: `${progress}%` }} /></div>
      </section>

      <div className="mt-6 flex justify-end gap-3">
        <button onClick={reset} className="rounded-xl bg-white px-4 py-2 text-sm font-bold">Reset to Default Example</button>
      </div>
      <section className="mt-4">
        <PlannerTimeline blocks={blocks} onChange={handleBlocksChange} />
      </section>
    </main>
  );
}

