"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Calendar as CalendarIcon,
  LifeBuoy,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Zap,
  RotateCw,
  Plus,
  SlidersHorizontal,
  Trash2,
  ChevronRight,
  ChevronLeft,
  Wand2,
} from "lucide-react";
import { CalendarPlanEntry, ConceptNode } from "@/types/udl";
import { postRescuePlan, toggleCalendarPlan } from "@/lib/api";
import { MaterialLoader } from "@/components/MaterialLoader";

export type ExamType = "UT" | "Semester End Exam" | "Prelim Exam" | "Board Exam" | "Custom";
export type ExamSense = "Written / Theory" | "MCQ / Objective" | "Practical / Viva" | "Mixed";

export interface PlannedExam {
  id: string;
  subject: string;
  examType: ExamType;
  customTypeName?: string;
  examDate: string;
  marks: number;
  sense: ExamSense;
  topicIds: string[];
  dailyMinutes: number;
}

const EXAM_DEFAULTS: Record<ExamType, { marks: number; scopeRatio: number; hint: string }> = {
  UT: { marks: 20, scopeRatio: 0.35, hint: "Focused unit-test syllabus (first 1–2 chapters)" },
  "Semester End Exam": { marks: 70, scopeRatio: 0.75, hint: "Core semester units weighted by marks" },
  "Prelim Exam": { marks: 80, scopeRatio: 0.85, hint: "Pre-board / prelim full-mock syllabus" },
  "Board Exam": { marks: 100, scopeRatio: 1.0, hint: "Entire syllabus included automatically" },
  Custom: { marks: 50, scopeRatio: 0.5, hint: "Pick exact topics, date & marks" },
};

function autoScopeTopicIds(concepts: ConceptNode[], examType: ExamType): string[] {
  if (concepts.length === 0) return [];
  const ratio = EXAM_DEFAULTS[examType].scopeRatio;
  const count = Math.max(1, Math.ceil(concepts.length * ratio));
  return concepts.slice(0, count).map((c) => c.id);
}

function buildDistributedPlans(
  exam: PlannedExam,
  concepts: ConceptNode[],
  totalHoursOverride?: number
): CalendarPlanEntry[] {
  const selected = concepts.filter((c) => exam.topicIds.includes(c.id));
  const today = new Date();
  const target = new Date(exam.examDate + "T00:00:00");
  const diffDays = Math.max(
    1,
    Math.min(21, Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)))
  );
  const entries: CalendarPlanEntry[] = [];
  const totalAvailableMins = totalHoursOverride
    ? Math.round(totalHoursOverride * 60)
    : exam.dailyMinutes * diffDays;
  const perTopicMins = Math.max(
    15,
    Math.min(90, Math.round(totalAvailableMins / Math.max(1, selected.length)))
  );

  selected.forEach((c, idx) => {
    const dayOffset = Math.min(diffDays - 1, Math.floor((idx * diffDays) / Math.max(1, selected.length)));
    const d = new Date(today);
    d.setDate(today.getDate() + dayOffset);
    entries.push({
      id: `plan-${exam.id}-${c.id}-${idx}`,
      plan_date: d.toISOString().slice(0, 10),
      topic_id: c.id,
      topic_title: c.title,
      subject: exam.subject,
      duration_minutes: perTopicMins,
      completed: false,
      is_exam_day: false,
      mode: totalHoursOverride && totalHoursOverride <= 5 ? "fast_track" : "standard",
      flashcards: [
        { front: `Key concept in ${c.title}?`, back: c.plainSummary.slice(0, 120) },
      ],
    });
  });

  entries.push({
    id: `exam-${exam.id}`,
    plan_date: exam.examDate,
    topic_id: selected[0]?.id ?? "exam",
    topic_title: `${exam.examType === "Custom" ? exam.customTypeName || "Custom Exam" : exam.examType} (${exam.marks} marks · ${exam.sense})`,
    subject: exam.subject,
    duration_minutes: 0,
    completed: false,
    is_exam_day: true,
    mode: "standard",
    flashcards: [],
  });

  return entries;
}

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
  concepts,
  onPlansUpdated,
  onStartStudyTopic,
  onOpenRescue,
}: CalendarViewProps) {
  const todayIso = new Date().toISOString().slice(0, 10);
  const [selectedDate, setSelectedDate] = useState<string>(todayIso);
  const [showBuilder, setShowBuilder] = useState<boolean>(false);

  const defaultExamDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 5);
    return d.toISOString().slice(0, 10);
  }, []);

  const subjects = useMemo(() => {
    const unique = Array.from(new Set(concepts.map((c) => c.subject || "General Study")));
    return unique.length > 0 ? unique : ["Biology", "Physics", "Computer Architecture"];
  }, [concepts]);

  const [subject, setSubject] = useState<string>(subjects[0]);
  const [examType, setExamType] = useState<ExamType>("UT");
  const [customTypeName, setCustomTypeName] = useState<string>("");
  const [examDate, setExamDate] = useState<string>(defaultExamDate);
  const [marks, setMarks] = useState<number>(EXAM_DEFAULTS.UT.marks);
  const [sense, setSense] = useState<ExamSense>("Written / Theory");
  const [dailyMinutes, setDailyMinutes] = useState<number>(120);
  const [showAvailability, setShowAvailability] = useState<boolean>(false);
  const [selectedTopicIds, setSelectedTopicIds] = useState<string[]>(() =>
    autoScopeTopicIds(concepts, "UT")
  );

  useEffect(() => {
    setSelectedTopicIds(autoScopeTopicIds(concepts, examType));
    setMarks(EXAM_DEFAULTS[examType].marks);
  }, [examType, concepts]);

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

  const handleBuildPlan = () => {
    const newExam: PlannedExam = {
      id: `exam-${Date.now()}`,
      subject,
      examType,
      customTypeName: examType === "Custom" ? customTypeName : undefined,
      examDate,
      marks,
      sense,
      topicIds: selectedTopicIds.length > 0 ? selectedTopicIds : concepts.map((c) => c.id),
      dailyMinutes,
    };

    if (typeof window !== "undefined") {
      try {
        const key = `ryze_exams_${studentId}`;
        const existing = JSON.parse(window.localStorage.getItem(key) || "[]") as PlannedExam[];
        window.localStorage.setItem(key, JSON.stringify([newExam, ...existing.slice(0, 6)]));
      } catch {
        // ignore
      }
    }

    const generated = buildDistributedPlans(newExam, concepts);
    onPlansUpdated(generated);
    setSelectedDate(examDate);
    setShowBuilder(false);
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

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowBuilder((v) => !v)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F3C853] hover:bg-[#e5b93f] text-[#11221A] text-xs font-extrabold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {showBuilder ? "Close Day Planner" : "Build Exam Day Plan"}
          </button>
          <button
            type="button"
            onClick={onOpenRescue}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#13281F] hover:bg-[#1B362A] text-[#FBF8F1] text-xs font-bold cursor-pointer"
          >
            <LifeBuoy className="w-3.5 h-3.5 text-[#F3C853]" />
            Rescue My Plan
          </button>
        </div>
      </div>

      {/* Ryze "Build a plan that feels doable." Day Planner Card */}
      {showBuilder && (
        <div className="rounded-3xl bg-white border border-[#E6E0D4] p-6 sm:p-7 space-y-5 shadow-sm">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#D97757]">
              YOUR STUDY DASHBOARD
            </p>
            <h3 className="text-2xl font-extrabold text-[#11221A] mt-1">
              Build a plan that feels doable.
            </h3>
            <p className="text-xs text-[#5A6B61] mt-1">
              Tell Ryze your exam type, date, marks, and format—syllabus topics auto-scope and distribute evenly.
            </p>
          </div>

          <div className="rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-[#11221A] mb-1">Subject</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full rounded-xl bg-white border border-[#E6E0D4] px-3 py-2 text-xs font-semibold text-[#11221A] outline-none"
                >
                  {subjects.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#11221A] mb-1">
                  Exam / Assessment Type
                </label>
                <select
                  value={examType}
                  onChange={(e) => setExamType(e.target.value as ExamType)}
                  className="w-full rounded-xl bg-white border border-[#E6E0D4] px-3 py-2 text-xs font-semibold text-[#11221A] outline-none"
                >
                  <option value="UT">UT (Unit Test)</option>
                  <option value="Semester End Exam">Semester End Exam</option>
                  <option value="Prelim Exam">Prelim Exam</option>
                  <option value="Board Exam">Board Exam (Full Syllabus)</option>
                  <option value="Custom">Custom</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#11221A] mb-1">Exam date</label>
                <input
                  type="date"
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                  className="w-full rounded-xl bg-white border border-[#E6E0D4] px-3 py-2 text-xs font-semibold text-[#11221A] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-[#11221A] mb-1">Marks</label>
                  <input
                    type="number"
                    min={5}
                    max={500}
                    value={marks}
                    onChange={(e) => setMarks(Number(e.target.value) || 20)}
                    className="w-full rounded-xl bg-white border border-[#E6E0D4] px-3 py-2 text-xs font-semibold text-[#11221A] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#11221A] mb-1">Test Sense</label>
                  <select
                    value={sense}
                    onChange={(e) => setSense(e.target.value as ExamSense)}
                    className="w-full rounded-xl bg-white border border-[#E6E0D4] px-2.5 py-2 text-xs font-semibold text-[#11221A] outline-none"
                  >
                    <option value="Written / Theory">Written</option>
                    <option value="MCQ / Objective">MCQ</option>
                    <option value="Practical / Viva">Practical</option>
                    <option value="Mixed">Mixed</option>
                  </select>
                </div>
              </div>
            </div>

            {examType === "Custom" && (
              <div>
                <label className="block text-xs font-bold text-[#11221A] mb-1">
                  Custom Exam Name
                </label>
                <input
                  type="text"
                  value={customTypeName}
                  onChange={(e) => setCustomTypeName(e.target.value)}
                  placeholder="e.g. Surprise Quiz / Viva Check"
                  className="w-full max-w-sm rounded-xl bg-white border border-[#E6E0D4] px-3 py-2 text-xs text-[#11221A] outline-none"
                />
              </div>
            )}

            {/* Auto-scoped syllabus topics */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#11221A]">
                  Topics Covered ({selectedTopicIds.length}/{concepts.length}) ·{" "}
                  <span className="font-normal text-[#5A6B61]">
                    {EXAM_DEFAULTS[examType].hint}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedTopicIds(concepts.map((c) => c.id))}
                  className="text-[11px] font-bold text-[#2F6B4F] hover:underline cursor-pointer"
                >
                  Select All
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {concepts.map((c) => {
                  const active = selectedTopicIds.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() =>
                        setSelectedTopicIds((prev) =>
                          prev.includes(c.id)
                            ? prev.filter((id) => id !== c.id)
                            : [...prev, c.id]
                        )
                      }
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                        active
                          ? "bg-[#13281F] text-[#FBF8F1] border-[#13281F]"
                          : "bg-white text-[#5A6B61] border-[#E6E0D4]"
                      }`}
                    >
                      {c.title}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Availability bar */}
            <div className="rounded-2xl bg-[#EEF3EB] border border-[#D4E2CD] p-4 space-y-2">
              <p className="text-xs text-[#11221A]">
                Ryze will use your saved availability: <strong>{dailyMinutes} minutes/day</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowAvailability((v) => !v)}
                className="text-xs font-bold text-[#11221A] underline cursor-pointer"
              >
                {showAvailability ? "▼ Hide availability" : "▶ Adjust availability"}
              </button>
              {showAvailability && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {[30, 60, 90, 120, 180].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setDailyMinutes(m)}
                      className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                        dailyMinutes === m
                          ? "bg-[#13281F] text-[#F3C853]"
                          : "bg-white text-[#11221A] border border-[#E6E0D4]"
                      }`}
                    >
                      {m} min
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => setShowBuilder(false)}
              className="text-xs font-bold text-[#5A6B61] underline cursor-pointer"
            >
              Maybe later
            </button>
            <button
              type="button"
              onClick={handleBuildPlan}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#F3C853] hover:bg-[#e5b93f] text-[#11221A] text-xs font-extrabold cursor-pointer"
            >
              Build my plan <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Calendar Grid + Day Detail */}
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
                    <span className="text-xs font-extrabold">{d.dayNum}</span>
                    {d.isExam && <span className="text-[10px]">🎯</span>}
                    {d.isToday && !d.isExam && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#D97757]" />
                    )}
                  </div>
                  {d.dayPlans.length > 0 && (
                    <span className="text-[10px] font-semibold opacity-90 truncate">
                      {d.isExam ? "Exam Day" : `${d.totalMins}m`}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-4 rounded-3xl bg-white border border-[#E6E0D4] p-5 space-y-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#2F6B4F]">
              Day Plan · {selectedDate}
            </p>
            <h3 className="text-base font-bold text-[#11221A]">
              {selectedPlans.length > 0
                ? `${selectedPlans.length} Scheduled Block${selectedPlans.length > 1 ? "s" : ""}`
                : "Rest / Buffer Day"}
            </h3>
          </div>

          {selectedPlans.length === 0 ? (
            <p className="text-xs text-[#5A6B61] leading-relaxed">
              No heavy study blocks scheduled here. Click &ldquo;Build Exam Day Plan&rdquo; above to distribute your syllabus automatically.
            </p>
          ) : (
            <div className="space-y-3">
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
  concepts,
  onPlansUpdated,
  onApplyRescue,
}: RescuePlanViewProps) {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 3);
  const defaultDate = tomorrow.toISOString().slice(0, 10);

  // 3-step Ryze Rescue Wizard state
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [savedExams, setSavedExams] = useState<PlannedExam[]>([]);
  const [selectedExamId, setSelectedExamId] = useState<string>("");
  const [showAddExam, setShowAddExam] = useState<boolean>(false);

  // New exam inline form
  const [newExamType, setNewExamType] = useState<ExamType>("UT");
  const [newExamDate, setNewExamDate] = useState<string>(defaultDate);
  const [newExamMarks, setNewExamMarks] = useState<number>(EXAM_DEFAULTS.UT.marks);
  const [newExamSense, setNewExamSense] = useState<ExamSense>("Written / Theory");
  const [newExamSubject, setNewExamSubject] = useState<string>(
    concepts[0]?.subject ?? "Biology"
  );
  const [newExamTopics, setNewExamTopics] = useState<string[]>(() =>
    autoScopeTopicIds(concepts, "UT")
  );

  // Time budget before exam
  const [timeBudget, setTimeBudget] = useState<"usual" | "2h" | "5h" | "10h" | "custom">("usual");
  const [customHours, setCustomHours] = useState<number>(4);

  // Step 2: Topic confidence ratings ("need-help" | "shaky" | "solid" | "skip")
  const [topicRatings, setTopicRatings] = useState<
    Record<string, "need-help" | "shaky" | "solid" | "skip">
  >({});

  // Step 3: Custom editable draft plan & AI recommendations
  const [draftEntries, setDraftEntries] = useState<CalendarPlanEntry[]>([]);
  const [isRescuing, setIsRescuing] = useState<boolean>(false);
  const [rescueMsg, setRescueMsg] = useState<string>("");
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(`ryze_exams_${studentId}`);
      if (raw) {
        const parsed = JSON.parse(raw) as PlannedExam[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSavedExams(parsed);
          setSelectedExamId(parsed[0].id);
        }
      }
    } catch {
      // ignore
    }
  }, [studentId]);

  const activeExam = useMemo(
    () => savedExams.find((e) => e.id === selectedExamId) ?? null,
    [savedExams, selectedExamId]
  );

  const scopedConcepts = useMemo(() => {
    if (!activeExam) return concepts;
    const filtered = concepts.filter((c) => activeExam.topicIds.includes(c.id));
    return filtered.length > 0 ? filtered : concepts;
  }, [activeExam, concepts]);

  const handleSaveNewExam = () => {
    const created: PlannedExam = {
      id: `exam-${Date.now()}`,
      subject: newExamSubject,
      examType: newExamType,
      examDate: newExamDate,
      marks: newExamMarks,
      sense: newExamSense,
      topicIds: newExamTopics.length > 0 ? newExamTopics : concepts.map((c) => c.id),
      dailyMinutes: 90,
    };
    const nextList = [created, ...savedExams];
    setSavedExams(nextList);
    setSelectedExamId(created.id);
    setShowAddExam(false);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(`ryze_exams_${studentId}`, JSON.stringify(nextList));
    }
  };

  const generateDraftPlan = () => {
    const examToUse: PlannedExam = activeExam ?? {
      id: "default-rescue",
      subject: newExamSubject,
      examType: newExamType,
      examDate: newExamDate,
      marks: newExamMarks,
      sense: newExamSense,
      topicIds: scopedConcepts.map((c) => c.id),
      dailyMinutes: 90,
    };

    const budgetHours =
      timeBudget === "2h"
        ? 2
        : timeBudget === "5h"
        ? 5
        : timeBudget === "10h"
        ? 10
        : timeBudget === "custom"
        ? customHours
        : undefined;

    const keptConcepts = scopedConcepts.filter(
      (c) => topicRatings[c.id] !== "skip"
    );
    const built = buildDistributedPlans(
      { ...examToUse, topicIds: keptConcepts.map((c) => c.id) },
      keptConcepts.length > 0 ? keptConcepts : scopedConcepts,
      budgetHours
    ).map((entry) => {
      if (entry.is_exam_day) return entry;
      const rating = topicRatings[entry.topic_id];
      const adjustedMins =
        rating === "need-help"
          ? Math.min(60, entry.duration_minutes + 15)
          : rating === "solid"
          ? 15
          : entry.duration_minutes;
      return {
        ...entry,
        duration_minutes: adjustedMins,
        mode: (rating === "solid" || (budgetHours && budgetHours <= 5)
          ? "fast_track"
          : "standard") as "fast_track" | "standard",
      };
    });
    setDraftEntries(built);
    setStep(3);
  };

  const handleApplyFinalPlan = async () => {
    setIsRescuing(true);
    setRescueMsg("");
    try {
      const targetDate = activeExam?.examDate ?? newExamDate;
      await postRescuePlan(studentId, {
        exam_date: targetDate,
        hours_available_per_day: 1.5,
      });
    } catch {
      // Fallback to local distributed draft
    } finally {
      onPlansUpdated(draftEntries);
      setRescueMsg(
        `Applied your custom ${activeExam?.examType ?? newExamType} Rescue Plan (${draftEntries.length} blocks) to your Calendar!`
      );
      setIsRescuing(false);
    }
  };

  const fastTrackItems = useMemo(
    () => plans.filter((p) => p.mode === "fast_track" && !p.is_exam_day),
    [plans]
  );

  return (
    <div className="space-y-6">
      {/* 3-Step Ryze Rescue Wizard Card */}
      <div className="rounded-3xl bg-[#FBF8F1] border border-[#E6E0D4] p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#5A6B61]">
            <span className="w-2 h-2 rounded-full bg-[#D97757]" />
            RESCUE MY PLAN
          </span>

          {/* Stepper Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 1 as const, label: "Choose exam" },
              { id: 2 as const, label: "Rate topics" },
              { id: 3 as const, label: "Review & apply" },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStep(s.id)}
                className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  step === s.id
                    ? "bg-[#13281F] text-[#FBF8F1] border-[#13281F]"
                    : "bg-white text-[#5A6B61] border-[#E6E0D4]"
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full text-[11px] font-extrabold flex items-center justify-center ${
                    step === s.id
                      ? "bg-[#F3C853] text-[#11221A]"
                      : "bg-[#EFEAE0] text-[#11221A]"
                  }`}
                >
                  {s.id}
                </span>
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* STEP 1: Choose exam + Time budget */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#11221A]">
                Which exam are you rescuing?
              </h2>
              <p className="text-xs text-[#5A6B61] mt-1">
                Pick the exam and how much time you have. Ryze builds a realistic plan you can customize before anything changes.
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-[#E6E0D4] p-5 space-y-4">
              {savedExams.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-[#11221A]">Your Saved Exams</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {savedExams.map((ex) => (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() => setSelectedExamId(ex.id)}
                        className={`text-left rounded-2xl border p-3.5 transition-all cursor-pointer ${
                          selectedExamId === ex.id
                            ? "bg-[#DCE8D5]/70 border-[#2F6B4F] ring-2 ring-[#2F6B4F]/30"
                            : "bg-[#FBF8F1] border-[#E6E0D4]"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold text-[#11221A]">
                            {ex.subject} · {ex.examType}
                          </span>
                          <span className="text-[10px] font-bold text-[#2F6B4F]">
                            {ex.marks} marks
                          </span>
                        </div>
                        <p className="text-[11px] text-[#5A6B61] mt-1">
                          Date: {ex.examDate} · {ex.sense} · {ex.topicIds.length} topics
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {!showAddExam ? (
                <button
                  type="button"
                  onClick={() => setShowAddExam(true)}
                  className="w-full rounded-full border border-[#D8D1C3] bg-[#FBF8F1] hover:bg-[#F3EFE6] py-2.5 text-xs font-bold text-[#11221A] cursor-pointer"
                >
                  + Add an exam
                </button>
              ) : (
                <div className="rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] p-4 space-y-3">
                  <p className="text-xs font-extrabold text-[#11221A]">Add Exam Details</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-[#5A6B61] mb-1">
                        Exam Type
                      </label>
                      <select
                        value={newExamType}
                        onChange={(e) => {
                          const t = e.target.value as ExamType;
                          setNewExamType(t);
                          setNewExamMarks(EXAM_DEFAULTS[t].marks);
                          setNewExamTopics(autoScopeTopicIds(concepts, t));
                        }}
                        className="w-full rounded-xl bg-white border border-[#E6E0D4] px-3 py-2 text-xs font-semibold text-[#11221A]"
                      >
                        <option value="UT">UT</option>
                        <option value="Semester End Exam">Semester End Exam</option>
                        <option value="Prelim Exam">Prelim Exam</option>
                        <option value="Board Exam">Board Exam (Full Syllabus)</option>
                        <option value="Custom">Custom</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#5A6B61] mb-1">
                        Exam Date
                      </label>
                      <input
                        type="date"
                        value={newExamDate}
                        onChange={(e) => setNewExamDate(e.target.value)}
                        className="w-full rounded-xl bg-white border border-[#E6E0D4] px-3 py-2 text-xs font-semibold text-[#11221A]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#5A6B61] mb-1">
                        Marks
                      </label>
                      <input
                        type="number"
                        value={newExamMarks}
                        onChange={(e) => setNewExamMarks(Number(e.target.value) || 20)}
                        className="w-full rounded-xl bg-white border border-[#E6E0D4] px-3 py-2 text-xs font-semibold text-[#11221A]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#5A6B61] mb-1">
                        Test Sense
                      </label>
                      <select
                        value={newExamSense}
                        onChange={(e) => setNewExamSense(e.target.value as ExamSense)}
                        className="w-full rounded-xl bg-white border border-[#E6E0D4] px-3 py-2 text-xs font-semibold text-[#11221A]"
                      >
                        <option value="Written / Theory">Written / Theory</option>
                        <option value="MCQ / Objective">MCQ / Objective</option>
                        <option value="Practical / Viva">Practical / Viva</option>
                        <option value="Mixed">Mixed</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {concepts.map((c) => {
                      const active = newExamTopics.includes(c.id);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() =>
                            setNewExamTopics((prev) =>
                              prev.includes(c.id)
                                ? prev.filter((id) => id !== c.id)
                                : [...prev, c.id]
                            )
                          }
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${
                            active
                              ? "bg-[#13281F] text-[#FBF8F1] border-[#13281F]"
                              : "bg-white text-[#5A6B61] border-[#E6E0D4]"
                          }`}
                        >
                          {c.title}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleSaveNewExam}
                      className="px-4 py-1.5 rounded-full bg-[#13281F] text-[#F3C853] text-xs font-bold cursor-pointer"
                    >
                      Save Exam
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddExam(false)}
                      className="px-4 py-1.5 rounded-full bg-white border border-[#E6E0D4] text-xs font-bold text-[#5A6B61] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Time you have before the exam */}
            <div className="space-y-2.5">
              <p className="text-xs font-bold text-[#11221A]">Time you have before the exam</p>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: "usual" as const, label: "My usual time" },
                  { id: "2h" as const, label: "2 h total" },
                  { id: "5h" as const, label: "5 h total" },
                  { id: "10h" as const, label: "10 h total" },
                  { id: "custom" as const, label: "Custom…" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTimeBudget(opt.id)}
                    className={`px-4 py-2 rounded-full text-xs font-bold border cursor-pointer ${
                      timeBudget === opt.id
                        ? "bg-[#13281F] text-[#FBF8F1] border-[#13281F]"
                        : "bg-white text-[#11221A] border-[#E6E0D4]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {timeBudget === "custom" && (
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="number"
                    min={1}
                    max={40}
                    value={customHours}
                    onChange={(e) => setCustomHours(Number(e.target.value) || 4)}
                    className="w-20 rounded-xl bg-white border border-[#E6E0D4] px-3 py-1.5 text-xs font-bold"
                  />
                  <span className="text-xs text-[#5A6B61]">hours total before exam</span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setStep(2)}
              className="w-full py-3 rounded-full bg-[#13281F] hover:bg-[#1B362A] text-[#F3C853] text-xs font-extrabold cursor-pointer flex items-center justify-center gap-2"
            >
              Next: Rate Topics <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* STEP 2: Rate topics */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-2xl font-extrabold text-[#11221A]">
                How confident do you feel on each topic?
              </h2>
              <p className="text-xs text-[#5A6B61] mt-1">
                AI boosts time for &ldquo;Need Help&rdquo; topics, compresses &ldquo;Solid&rdquo; topics into 15-min sprints, and skips anything you already know.
              </p>
            </div>

            <div className="space-y-2.5">
              {scopedConcepts.map((c) => {
                const current = topicRatings[c.id] ?? "shaky";
                return (
                  <div
                    key={c.id}
                    className="rounded-2xl bg-white border border-[#E6E0D4] p-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-extrabold text-[#11221A]">{c.title}</p>
                      <p className="text-[11px] text-[#5A6B61]">{c.subject}</p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { id: "need-help" as const, label: "Need Help" },
                        { id: "shaky" as const, label: "Shaky" },
                        { id: "solid" as const, label: "Solid (15m)" },
                        { id: "skip" as const, label: "Skip" },
                      ].map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() =>
                            setTopicRatings((prev) => ({ ...prev, [c.id]: r.id }))
                          }
                          className={`px-3 py-1 rounded-full text-xs font-bold border cursor-pointer ${
                            current === r.id
                              ? "bg-[#13281F] text-[#F3C853] border-[#13281F]"
                              : "bg-[#FBF8F1] text-[#5A6B61] border-[#E6E0D4]"
                          }`}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1 px-5 py-2.5 rounded-full bg-white border border-[#E6E0D4] text-xs font-bold text-[#11221A] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              <button
                type="button"
                onClick={generateDraftPlan}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#F3C853] hover:bg-[#e5b93f] text-[#11221A] text-xs font-extrabold cursor-pointer"
              >
                <Wand2 className="w-4 h-4" /> Build &amp; Customize Plan
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: AI Recommendations + Custom User Editable Layer */}
        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-2xl font-extrabold text-[#11221A]">
                Review AI Recommendations &amp; Customize Your Plan
              </h2>
              <p className="text-xs text-[#5A6B61] mt-1">
                Edit dates, adjust minutes, or remove any block before applying to your Calendar.
              </p>
            </div>

            {/* AI Recommended Changes */}
            <div className="rounded-2xl bg-[#DCE8D5]/70 border border-[#B8CFA9] p-4 space-y-2">
              <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#11221A]">
                <Sparkles className="w-4 h-4 text-[#2F6B4F]" />
                AI Recommended Changes
              </p>
              <ul className="text-xs text-[#11221A] space-y-1 list-disc pl-5">
                <li>
                  Scoped syllabus to <strong>{scopedConcepts.length} topics</strong> for{" "}
                  <strong>{activeExam?.examType ?? newExamType}</strong> ({activeExam?.marks ?? newExamMarks} marks, {activeExam?.sense ?? newExamSense}).
                </li>
                <li>
                  Allocated extra revision minutes to &ldquo;Need Help&rdquo; topics and switched &ldquo;Solid&rdquo; topics to 15-min Fast-Track sprints.
                </li>
              </ul>
            </div>

            {/* Custom User Editable Layer */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#11221A]">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#2F6B4F]" />
                  Custom Plan Layer ({draftEntries.length} blocks)
                </span>
              </div>

              {draftEntries.map((entry) => (
                <div
                  key={entry.id}
                  className={`rounded-2xl border p-3.5 flex flex-wrap items-center justify-between gap-3 ${
                    entry.is_exam_day
                      ? "bg-[#D97757]/15 border-[#D97757]"
                      : "bg-white border-[#E6E0D4]"
                  }`}
                >
                  <div>
                    <p className="text-xs font-extrabold text-[#11221A]">{entry.topic_title}</p>
                    <p className="text-[11px] text-[#5A6B61]">
                      {entry.subject} {entry.mode === "fast_track" ? "· ⚡ Fast-Track" : ""}
                    </p>
                  </div>

                  {!entry.is_exam_day && (
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="date"
                        value={entry.plan_date}
                        onChange={(e) =>
                          setDraftEntries((prev) =>
                            prev.map((item) =>
                              item.id === entry.id
                                ? { ...item, plan_date: e.target.value }
                                : item
                            )
                          )
                        }
                        className="rounded-lg bg-[#FBF8F1] border border-[#E6E0D4] px-2 py-1 text-[11px] font-semibold"
                      />
                      <input
                        type="number"
                        min={10}
                        max={180}
                        value={entry.duration_minutes}
                        onChange={(e) =>
                          setDraftEntries((prev) =>
                            prev.map((item) =>
                              item.id === entry.id
                                ? { ...item, duration_minutes: Number(e.target.value) || 15 }
                                : item
                            )
                          )
                        }
                        className="w-16 rounded-lg bg-[#FBF8F1] border border-[#E6E0D4] px-2 py-1 text-[11px] font-bold text-center"
                      />
                      <span className="text-[11px] text-[#5A6B61]">min</span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraftEntries((prev) => prev.filter((item) => item.id !== entry.id))
                        }
                        aria-label="Remove block"
                        className="p-1.5 rounded-full hover:bg-[#FEF2F2] text-[#B91C1C] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {isRescuing && (
              <MaterialLoader
                label="Applying your custom Rescue Plan to Calendar…"
                sublabel="Saving blocks and flashcards"
                compact
              />
            )}

            {rescueMsg && (
              <div className="rounded-2xl bg-[#13281F] text-[#FBF8F1] p-4 text-xs flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#F3C853] shrink-0" />
                <span>{rescueMsg}</span>
              </div>
            )}

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-1 px-5 py-2.5 rounded-full bg-white border border-[#E6E0D4] text-xs font-bold text-[#11221A] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              <button
                type="button"
                onClick={handleApplyFinalPlan}
                disabled={isRescuing}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#13281F] hover:bg-[#1B362A] text-[#F3C853] text-xs font-extrabold cursor-pointer"
              >
                <Zap className="w-4 h-4" />
                {isRescuing ? "Applying…" : "Apply Rescue Plan to Calendar"}
              </button>
            </div>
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
                    ⚡ {item.duration_minutes}-min Fast-Track · {item.plan_date}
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
