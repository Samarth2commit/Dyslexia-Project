"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { PlannerConfig, TimeSlot } from "@/types/planner";

interface Props {
  open: boolean;
  config: PlannerConfig;
  onClose: () => void;
  onSave: (config: PlannerConfig) => void;
}

export function PlannerSetupDrawer({ open, config, onClose, onSave }: Props) {
  const [draft, setDraft] = useState(config);
  if (!open) return null;

  const updateSlots = (key: "schoolSlots" | "tuitionSlots", index: number, field: keyof TimeSlot, value: string) => {
    setDraft((current) => ({
      ...current,
      [key]: current[key].map((slot, i) => i === index ? { ...slot, [field]: value } : slot),
    }));
  };

  const addSlot = (key: "schoolSlots" | "tuitionSlots") => {
    setDraft((current) => ({ ...current, [key]: [...current[key], { start: "09:00", end: "10:00" }] }));
  };

  return (
    <div className="fixed inset-0 z-[70] flex justify-end bg-[#111827]/25" role="dialog" aria-modal="true" aria-label="Customize my schedule">
      <button className="absolute inset-0 cursor-default" aria-label="Close setup" onClick={onClose} />
      <div className="relative h-full w-full max-w-xl overflow-y-auto bg-[#FFF8F2] p-6 shadow-2xl sm:p-8">
        <div className="mb-6 flex items-start justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#D56F50]">Student setup</p>
            <h2 className="mt-1 text-2xl font-bold">Customize My Schedule</h2>
            <p className="mt-2 text-sm text-[#6B7280]">Add only fixed parts of your day. We’ll keep the rest gentle and flexible.</p>
          </div>
          <button onClick={onClose} className="rounded-full bg-white p-2" aria-label="Close"><X className="h-5 w-5" /></button>
        </div>

        <div className="space-y-5">
          <section className="grid grid-cols-2 gap-3 rounded-3xl bg-white p-5">
            <label className="text-sm font-semibold">Wake-Up Time<input type="time" value={draft.wakeTime} onChange={(e) => setDraft({ ...draft, wakeTime: e.target.value })} className="mt-2 block w-full rounded-xl border border-[#E8DED7] p-3" /></label>
            <label className="text-sm font-semibold">Sleep / Bedtime<input type="time" value={draft.sleepTime} onChange={(e) => setDraft({ ...draft, sleepTime: e.target.value })} className="mt-2 block w-full rounded-xl border border-[#E8DED7] p-3" /></label>
          </section>

          {(["schoolSlots", "tuitionSlots"] as const).map((key) => (
            <section key={key} className="rounded-3xl bg-white p-5">
              <div className="mb-3 flex justify-between"><h3 className="font-bold">{key === "schoolSlots" ? "School / College" : "Tuition / Coaching"}</h3><button onClick={() => addSlot(key)} className="text-sm font-bold text-[#D56F50]">+ Add slot</button></div>
              {draft[key].map((slot, i) => (
                <div key={i} className="mb-2 grid grid-cols-2 gap-3">
                  <input aria-label={`${key} start ${i + 1}`} type="time" value={slot.start} onChange={(e) => updateSlots(key, i, "start", e.target.value)} className="rounded-xl border border-[#E8DED7] p-3" />
                  <input aria-label={`${key} end ${i + 1}`} type="time" value={slot.end} onChange={(e) => updateSlots(key, i, "end", e.target.value)} className="rounded-xl border border-[#E8DED7] p-3" />
                </div>
              ))}
            </section>
          ))}

          <section className="grid grid-cols-2 gap-3 rounded-3xl bg-white p-5">
            <label className="text-sm font-semibold">Commute buffer<select value={draft.commuteBuffer} onChange={(e) => setDraft({ ...draft, commuteBuffer: Number(e.target.value) as 15 | 30 | 45 })} className="mt-2 block w-full rounded-xl border border-[#E8DED7] p-3"><option value={15}>15 min</option><option value={30}>30 min</option><option value={45}>45 min</option></select></label>
            <label className="text-sm font-semibold">Study target<select value={draft.studyTargetHours} onChange={(e) => setDraft({ ...draft, studyTargetHours: Number(e.target.value) })} className="mt-2 block w-full rounded-xl border border-[#E8DED7] p-3"><option value={2.5}>2.5 hours</option><option value={2.75}>2.5–3 hours</option><option value={3}>3 hours</option></select></label>
          </section>
          <section className="rounded-3xl bg-white p-5 space-y-3">
            {[["wellbeingMinutes", "Well-being / Yoga", draft.wellbeingMinutes], ["sportsMinutes", "Sports / Outdoor", draft.sportsMinutes], ["socialMinutes", "Friends / Hobbies", draft.socialMinutes]] .map(([key, label, value]) => (
              <label key={String(key)} className="flex items-center justify-between gap-4 text-sm font-semibold"><span>{label}</span><input type="range" min={15} max={90} step={15} value={Number(value)} onChange={(e) => setDraft({ ...draft, [key as "wellbeingMinutes" | "sportsMinutes" | "socialMinutes"]: Number(e.target.value) })} /><span className="w-14 text-right">{value}m</span></label>
            ))}
          </section>
        </div>

        <button onClick={() => { onSave(draft); onClose(); }} className="mt-6 w-full rounded-2xl bg-[#FF8C69] px-5 py-4 font-bold text-white shadow-[0_8px_20px_rgba(255,140,105,0.25)]">✨ Auto-Generate My Balanced Day</button>
      </div>
    </div>
  );
}

