"use client";

import { useRouter } from "next/navigation";
import { ActiveAlarm } from "@/hooks/usePlannerAlarms";

export function AlarmModal({ alarm, onSnooze, onDismiss }: { alarm: ActiveAlarm | null; onSnooze: () => void; onDismiss: () => void }) {
  const router = useRouter();
  if (!alarm) return null;
  const study = alarm.block.category === "Study";
  const prompt = alarm.block.category === "Study"
    ? `⏰ Time to Study! Let's focus on ${alarm.block.subject ?? alarm.block.title} now.`
    : alarm.block.category === "Well-being"
      ? "🧘 Well-being time! Step away from screens for Yoga & breathing."
      : alarm.block.category === "Sports & Social"
        ? "⚽ Move & recharge! Time for sports, fresh air, or meeting friends."
        : alarm.block.category === "Livelihood"
          ? "🎒 Prep time! Get ready and take care of what’s next."
          : `⏰ ${alarm.block.title}`;

  return (
    <div className="fixed bottom-5 left-1/2 z-[90] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 rounded-3xl border border-[#F0C8B8] bg-white p-5 shadow-[0_20px_60px_rgba(17,24,39,0.2)]" role="dialog" aria-live="assertive">
      <p className="text-lg font-bold">{prompt}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {study && <button onClick={() => router.push("/study")} className="rounded-xl bg-[#FF8C69] px-4 py-2 text-sm font-bold text-white">Open Study Tab →</button>}
        <button onClick={onDismiss} className="rounded-xl bg-[#EAF8F1] px-4 py-2 text-sm font-bold">Start Now</button>
        <button onClick={onSnooze} className="rounded-xl bg-[#FFF2EC] px-4 py-2 text-sm font-bold">Snooze 5 min</button>
        <button onClick={onDismiss} className="rounded-xl px-3 py-2 text-sm font-bold text-[#6B7280]">Dismiss</button>
      </div>
    </div>
  );
}

