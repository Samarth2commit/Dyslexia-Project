"use client";

import React, { useMemo, useState } from "react";
import {
  Calendar as CalendarIcon,
  LifeBuoy,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Zap,
  RotateCw,
} from "lucide-react";
import { CalendarPlanEntry, ConceptNode } from "@/types/udl";
import { postRescuePlan, toggleCalendarPlan } from "@/lib/api";
import { MaterialLoader } from "@/components/MaterialLoader";

interface CalendarViewProps {
  studentId: string;
  plans: CalendarPlanEntry[];
  concepts: ConceptNode[];
  onPlansUpdated: (plans: CalendarPlanEntry[]) => void;
  onStartStudyTopic: (topicTitle: string, topicId: string) => void;
  onOpenRescue: () => void;
}

export function CalendarView({
  studentId,
  plans,
  onPlansUpdated,
  onStartStudyTopic,
  onOpenRescue,
}: CalendarViewProps) {
  const todayIso = new Date().toISOString().slice(0, 10);
  const [selectedDate, setSelectedDate] = useState<string>(todayIso);

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = now.toLocaleString("en-US", { month: "long", year: "numeric" });

  const plansByDate = useMemo(() => {
    const map: Record<string, CalendarPlanEntry[]> = {};
    for (const p of plans) {
      map[p.plan_date] = map[p.plan_date] || [];
      map[p.plan_date].push(p);
    }
    return map;
  }, [plans]);

  const monthCells = useMemo(() => {
    return Array.from({ length: daysInMonth }, (_, i) => {
      const dayNum = i + 1;
      const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
      const dayPlans = plansByDate[iso] || [];
      const isToday = iso === todayIso;
      const isExam = dayPlans.some((p) => p.is_exam_day);
      const allDone = dayPlans.length > 0 && dayPlans.every((p) => p.completed);
      const totalMins = dayPlans.reduce((acc, p) => acc + (p.duration_minutes || 0), 0);
      return { dayNum, iso, dayPlans, isToday, isExam, allDone, totalMins };
    });
  }, [daysInMonth, year, month, plansByDate, todayIso]);

  const selectedPlans = plansByDate[selectedDate] || [];

  const handleToggle = async (planId: string) => {
    try {
      const res = await toggleCalendarPlan(studentId, planId);
      onPlansUpdated(res.plans);
    } catch {
      onPlansUpdated(
        plans.map((p) => (p.id === planId ? { ...p, completed: !p.completed } : p))
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCE8D5] text-[#11221A] text-xs font-medium mb-2.5">
            <CalendarIcon className="w-3.5 h-3.5 text-[#2F6B4F]" />
            Study Planner · {monthLabel}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#11221A]">
            {monthLabel}
            <span className="text-[#D97757]">.</span>
          </h2>
        </div>

        <button
          type="button"
          onClick={onOpenRescue}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#13281F] hover:bg-[#1B362A] text-[#FBF8F1] text-xs font-bold cursor-pointer"
        >
          <LifeBuoy className="w-3.5 h-3.5 text-[#F3C853]" />
          Behind Schedule? Rescue My Plan
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 rounded-3xl bg-white border border-[#E6E0D4] p-5 space-y-4 shadow-[0_2px_12px_rgba(17,34,26,0.03)]">
          <div className="grid grid-cols-7 gap-2">
            {monthCells.map((d) => {
              const isSelected = d.iso === selectedDate;
              return (
                <button
                  key={d.iso}
                  type="button"
                  onClick={() => setSelectedDate(d.iso)}
                  className={`rounded-2xl border p-2.5 text-left transition-all cursor-pointer min-h-[68px] flex flex-col justify-between ${
                    isSelected
                      ? "bg-[#13281F] border-[#13281F] text-[#FBF8F1] ring-2 ring-[#F3C853]"
                      : d.isExam
                      ? "bg-[#D97757]/15 border-[#D97757] text-[#11221A]"
                      : d.allDone
                      ? "bg-[#2F6B4F] border-[#2F6B4F] text-white"
                      : d.dayPlans.length > 0
                      ? "bg-[#DCE8D5]/70 border-[#B8CFA9] text-[#11221A]"
                      : "bg-[#FBF8F1] border-[#E6E0D4] text-[#5A6B61]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">{d.dayNum}</span>
                    {d.isToday && (
                      <span className="w-2 h-2 rounded-full bg-[#F3C853]" title="Today" />
                    )}
                  </div>
                  <span className="text-[10px] truncate font-medium">
                    {d.isExam
                      ? "🎯 Exam"
                      : d.allDone
                      ? "✓ Done"
                      : d.dayPlans.length > 0
                      ? `${d.totalMins}m`
                      : "—"}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[#E6E0D4] text-[11px] font-medium text-[#5A6B61]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-[#DCE8D5]" /> Planned
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-[#2F6B4F]" /> Completed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-[#D97757]/40 border border-[#D97757]" /> Exam Deadline
            </span>
          </div>
        </div>

        {/* Selected Day Agenda */}
        <div className="lg:col-span-4 rounded-3xl bg-white border border-[#E6E0D4] p-5 space-y-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#2F6B4F]">
              {selectedDate === todayIso ? "Today's Agenda" : `Plan for ${selectedDate}`}
            </p>
            <h3 className="text-base font-extrabold text-[#11221A]">
              {selectedPlans.length > 0
                ? `${selectedPlans.length} Scheduled Item${selectedPlans.length > 1 ? "s" : ""}`
                : "Rest & Catch-Up Day"}
            </h3>
          </div>

          {selectedPlans.length === 0 ? (
            <p className="text-xs text-[#5A6B61] bg-[#FBF8F1] rounded-2xl p-4 border border-[#E6E0D4]">
              Nothing scheduled for this date. Enjoy a calm rest day or pick any topic from your Journey Map!
            </p>
          ) : (
            <div className="space-y-2.5">
              {selectedPlans.map((item) => (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-3.5 space-y-2 ${
                    item.is_exam_day
                      ? "bg-[#D97757]/10 border-[#D97757]"
                      : item.completed
                      ? "bg-[#EFF6EB] border-[#2F6B4F]/40"
                      : "bg-[#FBF8F1] border-[#E6E0D4]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-[#5A6B61]">
                        {item.subject} · {item.duration_minutes} min
                        {item.mode === "fast_track" && " · ⚡ Fast-Track"}
                      </span>
                      <p className="text-xs font-bold text-[#11221A]">{item.topic_title}</p>
                    </div>
                    {!item.is_exam_day && (
                      <button
                        type="button"
                        onClick={() => handleToggle(item.id)}
                        className={`p-1 rounded-full cursor-pointer ${
                          item.completed ? "text-[#2F6B4F]" : "text-[#8C9A92]"
                        }`}
                        title="Toggle completed"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  {!item.is_exam_day && (
                    <button
                      type="button"
                      onClick={() => onStartStudyTopic(item.topic_title, item.topic_id)}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2F6B4F] cursor-pointer"
                    >
                      Open in Reader <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface RescuePlanViewProps {
  studentId: string;
  plans: CalendarPlanEntry[];
  concepts: ConceptNode[];
  onPlansUpdated: (plans: CalendarPlanEntry[]) => void;
  onApplyRescue: (topicTitle: string, topicId: string) => void;
}

export function RescuePlanView({
  studentId,
  plans,
  onPlansUpdated,
  onApplyRescue,
}: RescuePlanViewProps) {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const [examDate, setExamDate] = useState<string>(tomorrow.toISOString().slice(0, 10));
  const [isRescuing, setIsRescuing] = useState<boolean>(false);
  const [rescueMsg, setRescueMsg] = useState<string>("");
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});

  const fastTrackItems = useMemo(
    () => plans.filter((p) => p.mode === "fast_track" && !p.is_exam_day),
    [plans]
  );

  const handleRescue = async () => {
    setIsRescuing(true);
    setRescueMsg("");
    try {
      const res = await postRescuePlan(studentId, {
        exam_date: examDate,
        hours_available_per_day: 1.5,
      });
      onPlansUpdated(res.updated_plans);
      setRescueMsg(res.message);
    } catch {
      setRescueMsg("Switched remaining topics to 10-minute Fast-Track Revision.");
    } finally {
      setIsRescuing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F3C853]/30 text-[#11221A] text-xs font-medium mb-2.5">
          <LifeBuoy className="w-3.5 h-3.5 text-[#D99B26]" />
          Rescue My Plan · Zero-Guilt AI Rescheduler
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#11221A]">
          Behind Schedule? Switch to Fast-Track Revision
          <span className="text-[#D97757]">.</span>
        </h2>
      </div>

      <div className="rounded-3xl bg-gradient-to-br from-[#13281F] to-[#1B362A] text-[#FBF8F1] p-6 sm:p-7 space-y-5">
        <p className="text-sm text-[#D6DFD9] max-w-2xl leading-relaxed">
          Exam coming up soon with chapters still left? AI dynamically reschedules your calendar, protects your streak with a Grace Day, and converts heavy 2-hour lessons into <strong>10-minute Fast-Track Revision + Flashcards</strong>.
        </p>

        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#F3C853] mb-1">
              Target Exam Date
            </label>
            <input
              type="date"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
              className="rounded-full bg-white text-[#11221A] px-4 py-2 text-xs font-bold"
            />
          </div>
          <button
            type="button"
            onClick={handleRescue}
            disabled={isRescuing}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#F3C853] hover:bg-[#e5b93f] text-[#11221A] text-xs font-extrabold cursor-pointer"
          >
            <Zap className="w-4 h-4" />
            {isRescuing ? "Rescheduling…" : "Rescue My Plan Now"}
          </button>
        </div>

        {isRescuing && (
          <MaterialLoader
            label="Rebuilding your calendar into 10-minute Fast-Track sprints…"
            sublabel="Generating crisp revision flashcards for your remaining topics"
            compact
          />
        )}

        {rescueMsg && (
          <div className="rounded-2xl bg-white/10 border border-[#F3C853]/40 p-4 text-xs text-[#FBF8F1] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#F3C853] shrink-0" />
            <span>{rescueMsg}</span>
          </div>
        )}
      </div>

      {/* Fast-Track Flashcards & Quick Revision */}
      {fastTrackItems.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#2F6B4F]">
            Fast-Track Revision Sprints &amp; Flashcards ({fastTrackItems.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fastTrackItems.map((item) => (
              <div
                key={item.id}
                className="rounded-3xl bg-white border border-[#E6E0D4] p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F3C853]/30 text-[10px] font-bold text-[#11221A]">
                    ⚡ 10-min Fast-Track · {item.plan_date}
                  </span>
                  <button
                    type="button"
                    onClick={() => onApplyRescue(item.topic_title, item.topic_id)}
                    className="text-xs font-bold text-[#2F6B4F] cursor-pointer"
                  >
                    Open Lesson →
                  </button>
                </div>
                <h4 className="text-sm font-extrabold text-[#11221A]">{item.topic_title}</h4>
                <div className="space-y-2">
                  {(item.flashcards || []).map((fc, idx) => {
                    const key = `${item.id}-${idx}`;
                    const flipped = Boolean(flippedCards[key]);
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() =>
                          setFlippedCards((prev) => ({ ...prev, [key]: !prev[key] }))
                        }
                        className="w-full text-left rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] hover:border-[#2F6B4F] p-3 transition-all cursor-pointer"
                      >
                        <div className="flex items-center justify-between text-[10px] font-bold uppercase text-[#5A6B61] mb-1">
                          <span>{flipped ? "Answer Cue" : "Tap to Flip Flashcard"}</span>
                          <RotateCw className="w-3 h-3" />
                        </div>
                        <p className="text-xs font-semibold text-[#11221A]">
                          {flipped ? fc.back : fc.front}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
