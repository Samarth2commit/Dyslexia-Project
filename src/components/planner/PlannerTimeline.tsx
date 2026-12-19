"use client";

import { useEffect, useState } from "react";
import { Bell, BellOff, Pencil, Plus, Trash2 } from "lucide-react";
import { ScheduleBlock } from "@/types/planner";
import { formatTime } from "@/lib/plannerEngine";

const colors: Record<string, string> = {
  Study: "bg-[#EAF8F1] border-[#CBEAD9]",
  School: "bg-[#EAF2FF] border-[#CADAF7]",
  Tuition: "bg-[#FFF0E8] border-[#F5CDBA]",
  "Well-being": "bg-[#F1ECFF] border-[#DDD3F7]",
  "Sports & Social": "bg-[#FFE8DF] border-[#F5C4B3]",
  Livelihood: "bg-[#FFF8DA] border-[#E9DEA5]",
  Break: "bg-[#EEF7F8] border-[#C8DEE1]",
  Commute: "bg-[#E8F4FF] border-[#BED8EF]",
  Rest: "bg-[#EDF5FF] border-[#CADDF4]",
  Custom: "bg-[#F5F3F0] border-[#DDD8D2]",
};

interface Props {
  blocks: ScheduleBlock[];
  onChange: (blocks: ScheduleBlock[]) => void;
  showNowLine?: boolean;
}

export function PlannerTimeline({ blocks, onChange, showNowLine = true }: Props) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const initial = window.setTimeout(() => setNow(new Date()), 0);
    const timer = window.setInterval(() => setNow(new Date()), 15_000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(timer);
    };
  }, []);

  const update = (id: string, patch: Partial<ScheduleBlock>) => onChange(blocks.map((b) => b.id === id ? { ...b, ...patch } : b));
  const nowMinutes = now ? now.getHours() * 60 + now.getMinutes() : -1;
  const dayStart = 330;
  const dayEnd = 1770;
  const nowPercent = nowMinutes >= dayStart && nowMinutes <= dayEnd ? ((nowMinutes - dayStart) / (dayEnd - dayStart)) * 100 : -1;

  const addBlock = () => {
    const title = window.prompt("Block title", "Reading time");
    if (!title) return;
    onChange([...blocks, { id: `custom-${Date.now()}`, title, start: "13:00", end: "13:30", category: "Custom" }]);
  };

  const editBlock = (block: ScheduleBlock) => {
    const title = window.prompt("Edit block title", block.title);
    if (title) update(block.id, { title });
  };

  return (
    <div className="relative space-y-3">
      {showNowLine && nowPercent >= 0 && <div className="pointer-events-none absolute left-[-8px] right-0 z-10 flex items-center" style={{ top: `${nowPercent}%` }}><span className="h-3 w-3 rounded-full bg-[#EF5B46]" /><span className="h-0.5 flex-1 bg-[#EF5B46]" /><span className="rounded-full bg-[#EF5B46] px-2 py-0.5 text-[10px] font-bold text-white">Now</span></div>}
      {blocks.map((block) => (
        <article key={block.id} className={`rounded-3xl border p-4 sm:p-5 ${colors[block.category] ?? colors.Custom}`}>
          <div className="flex gap-3">
            <input type="checkbox" checked={Boolean(block.done)} onChange={(e) => update(block.id, { done: e.target.checked })} className="mt-1 h-5 w-5 accent-[#FF8C69]" aria-label={`Mark ${block.title} done`} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">{block.category}{block.locked ? " • Locked" : ""}</p>
                  <h3 className="mt-1 font-bold text-[#111827]">{block.title}</h3>
                  <p className="text-sm font-medium text-[#4B5563]">{formatTime(block.start)} – {formatTime(block.end)}</p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button onClick={() => update(block.id, { alarmEnabled: !block.alarmEnabled })} className="rounded-full bg-white/80 p-2" aria-label={block.alarmEnabled ? "Disable alarm" : "Enable alarm"}>{block.alarmEnabled ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}</button>
                  <select aria-label={`Lead time for ${block.title}`} value={block.leadMinutes ?? 0} onChange={(e) => update(block.id, { leadMinutes: Number(e.target.value) as 0 | 5 | 10 })} className="rounded-xl bg-white/80 px-2 py-2 text-xs"><option value={0}>At time</option><option value={5}>5 min before</option><option value={10}>10 min before</option></select>
                  <button onClick={() => editBlock(block)} className="rounded-full bg-white/80 p-2" aria-label={`Edit ${block.title}`}><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => onChange(blocks.filter((b) => b.id !== block.id))} className="rounded-full bg-white/80 p-2" aria-label={`Delete ${block.title}`}><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
              {block.description && <p className="mt-2 text-sm text-[#4B5563]">{block.description}</p>}
            </div>
          </div>
        </article>
      ))}
      <button onClick={addBlock} className="flex w-full items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-[#E8BFAF] py-4 font-bold text-[#D56F50]"><Plus className="h-5 w-5" /> Add custom block</button>
    </div>
  );
}

