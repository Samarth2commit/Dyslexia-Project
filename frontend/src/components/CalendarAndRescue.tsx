"use client";

import React, { useState } from "react";
import {
  Calendar as CalendarIcon,
  LifeBuoy,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Clock,
} from "lucide-react";
import { ConceptNode } from "@/types/udl";

interface CalendarViewProps {
  concepts: ConceptNode[];
  onStartStudy: (conceptId: string) => void;
}

export function CalendarView({ concepts, onStartStudy }: CalendarViewProps) {
  const [autoScheduled, setAutoScheduled] = useState<boolean>(false);

  const monthDays = Array.from({ length: 31 }, (_, i) => {
    const dayNum = i + 1;
    const isToday = dayNum === 17;
    const isExam = dayNum === 21;
    const isRest = dayNum === 19 || dayNum === 26;
    const isFocused = dayNum <= 16 && dayNum % 3 !== 0;
    const mins = isToday ? 20 : isRest ? 0 : isFocused ? (dayNum % 2 === 0 ? 95 : 25) : autoScheduled && dayNum > 17 ? 15 : 0;
    return { dayNum, isToday, isExam, isRest, mins };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCE8D5] text-[#11221A] text-xs font-medium mb-2.5">
            <CalendarIcon className="w-3.5 h-3.5 text-[#2F6B4F]" />
            Your Calendar · December 2026
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#11221A]">
            December 2026
            <span className="text-[#D97757]">.</span>
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setAutoScheduled(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#13281F] hover:bg-[#1B362A] text-[#FBF8F1] text-xs font-bold cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#F3C853]" />
          {autoScheduled ? "✓ AI Balanced December" : "AI Auto-Schedule Week"}
        </button>
      </div>

      {/* Month Grid mirroring ryzeapp.org */}
      <div className="rounded-3xl bg-white border border-[#E6E0D4] p-5 space-y-4 shadow-[0_2px_12px_rgba(17,34,26,0.03)]">
        <div className="grid grid-cols-7 gap-2 text-center text-[11px] font-bold uppercase tracking-wider text-[#5A6B61]">
          {["Tue", "Wed", "Thu", "Fri", "Sat", "Sun", "Mon"].map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {monthDays.map((d) => (
            <button
              key={d.dayNum}
              type="button"
              onClick={() => concepts[0] && onStartStudy(concepts[0].id)}
              className={`rounded-2xl border p-2.5 text-left transition-all cursor-pointer min-h-[64px] flex flex-col justify-between ${
                d.isToday
                  ? "bg-[#13281F] border-[#13281F] text-[#FBF8F1] ring-2 ring-[#F3C853]"
                  : d.isExam
                  ? "bg-[#D97757]/15 border-[#D97757] text-[#11221A]"
                  : d.isRest
                  ? "bg-[#F4EFE4] border-[#E6E0D4] text-[#5A6B61]"
                  : d.mins >= 90
                  ? "bg-[#2F6B4F] border-[#2F6B4F] text-white"
                  : d.mins > 0
                  ? "bg-[#DCE8D5] border-[#B8CFA9] text-[#11221A]"
                  : "bg-[#FBF8F1] border-[#E6E0D4] text-[#5A6B61]"
              }`}
            >
              <span className="text-xs font-bold">{d.dayNum}</span>
              <span className="text-[10px] truncate">
                {d.isExam
                  ? "Exam"
                  : d.isRest
                  ? "☾ Rest"
                  : d.mins > 0
                  ? `${d.mins}m`
                  : "—"}
              </span>
            </button>
          ))}
        </div>

        {/* Legend from ryzeapp.org */}
        <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[#E6E0D4] text-[11px] font-medium text-[#5A6B61]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-[#FBF8F1] border border-[#E6E0D4]" /> No focus
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-[#DCE8D5]" /> Some
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-[#2F6B4F]" /> 90+ min
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-[#F4EFE4] border border-[#E6E0D4]" /> ☾ Rest
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-[#D97757]/40 border border-[#D97757]" /> Next Exam
          </span>
        </div>
      </div>
    </div>
  );
}

interface RescuePlanViewProps {
  concepts: ConceptNode[];
  onApplyRescue: (conceptId: string) => void;
}

export function RescuePlanView({ concepts, onApplyRescue }: RescuePlanViewProps) {
  const [rescued, setRescued] = useState<boolean>(false);
  const starter = concepts[0];

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F3C853]/30 text-[#11221A] text-xs font-medium mb-2.5">
          <LifeBuoy className="w-3.5 h-3.5 text-[#D99B26]" />
          Rescue My Plan · Zero-Guilt Reset
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#11221A]">
          Feeling Behind? Let AI Rescue Your Plan
          <span className="text-[#D97757]">.</span>
        </h2>
      </div>

      <div className="rounded-3xl bg-gradient-to-br from-[#13281F] to-[#1B362A] text-[#FBF8F1] p-7 space-y-5">
        <p className="text-sm text-[#D6DFD9] max-w-2xl leading-relaxed">
          No manual rescheduling needed. With one click, AI clears overdue clutter, activates a Grace Day to protect your streak, and picks one gentle 10-minute prerequisite step.
        </p>

        {!rescued ? (
          <button
            type="button"
            onClick={() => setRescued(true)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#F3C853] hover:bg-[#e5b93f] text-[#11221A] text-xs font-bold cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            AI Rescue My Plan Now
          </button>
        ) : (
          <div className="rounded-2xl bg-white/10 border border-white/15 p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#F3C853]">
              <CheckCircle2 className="w-4 h-4" />
              Plan Rescued! Streak Protected &amp; Today&apos;s Load Cut by 70%
            </div>
            <p className="text-sm font-semibold text-white">
              Your only task today: 10-minute visual refresher on &ldquo;{starter?.title}&rdquo;
            </p>
            {starter && (
              <button
                type="button"
                onClick={() => onApplyRescue(starter.id)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F3C853] text-[#11221A] text-xs font-bold cursor-pointer"
              >
                Start 10-Minute Refresher
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
