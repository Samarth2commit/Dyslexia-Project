"use client";

import React, { useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Layers,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { SSC_SUBJECTS } from "@/data/ssc-syllabus";
import type { DaySummary, LearningLogEntry, LearningSource } from "@/types/calendar";

interface DailySummaryPanelProps {
  dateKey: string;
  summary: DaySummary;
  dayLogs: LearningLogEntry[];
  onAddManualLog: (entry: Omit<LearningLogEntry, "id" | "timestamp">) => void;
  onDeleteLog: (logId: string) => void;
}

const SOURCE_LABELS: Record<LearningSource, string> = {
  science_1: "Science 1",
  science_2: "Science 2",
  study_tab: "Study Tab",
  planner_block: "Planner Block",
  manual: "Manual Log",
};

export function DailySummaryPanel({
  dateKey,
  summary,
  dayLogs,
  onAddManualLog,
  onDeleteLog,
}: DailySummaryPanelProps) {
  const [showManualForm, setShowManualForm] = useState(false);
  const [subject, setSubject] = useState(SSC_SUBJECTS[0]?.name || "Algebra (Mathematics Part 1)");
  const [chapterTitle, setChapterTitle] = useState("");
  const [subTopicTitle, setSubTopicTitle] = useState("");
  const [minutesSpent, setMinutesSpent] = useState(30);
  const [note, setNote] = useState("");
  const [collapsedSubjects, setCollapsedSubjects] = useState<Record<string, boolean>>({});
  const [showLogs, setShowLogs] = useState(false);

  // Group logs by Subject -> Chapter -> Sub-topics
  const groupedTree = useMemo(() => {
    const bySubject = new Map<string, Map<string, LearningLogEntry[]>>();
    for (const log of dayLogs) {
      if (!bySubject.has(log.subject)) {
        bySubject.set(log.subject, new Map());
      }
      const chapMap = bySubject.get(log.subject)!;
      if (!chapMap.has(log.chapterTitle)) {
        chapMap.set(log.chapterTitle, []);
      }
      chapMap.get(log.chapterTitle)!.push(log);
    }
    return Array.from(bySubject.entries()).map(([subj, chapMap]) => ({
      subject: subj,
      chapters: Array.from(chapMap.entries()).map(([chap, items]) => ({
        chapterTitle: chap,
        items,
      })),
    }));
  }, [dayLogs]);

  const hours = Math.floor(summary.studyMinutes / 60);
  const mins = summary.studyMinutes % 60;
  const studyTimeLabel = `${hours ? `${hours}h ` : ""}${mins}m`;

  const handleSaveManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chapterTitle.trim() || !subTopicTitle.trim()) return;
    onAddManualLog({
      date: dateKey,
      subject,
      chapterTitle: chapterTitle.trim(),
      subTopicTitle: subTopicTitle.trim(),
      minutesSpent,
      source: "manual",
      note: note.trim() || undefined,
    });
    setChapterTitle("");
    setSubTopicTitle("");
    setNote("");
    setShowManualForm(false);
  };

  return (
    <div className="space-y-5">
      {/* Whole-Day Summary Card */}
      <section
        aria-label="Whole-day summary"
        className="rounded-3xl bg-white border border-[#F0E8E0] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-4"
      >
        <h2 className="text-base font-bold text-[#111827]">
          Whole-Day Learning Summary
        </h2>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-[#D6F3EE]/60 p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E] flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              Study Completed
            </p>
            <p className="mt-1 text-xl font-extrabold text-[#111827]">
              {studyTimeLabel}
            </p>
          </div>

          <div className="rounded-2xl bg-[#DCEEFB]/65 p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#1E4E79] flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5" />
              Topics Mastered
            </p>
            <p className="mt-1 text-xl font-extrabold text-[#111827]">
              {summary.topicsMastered}{" "}
              <span className="text-xs font-bold text-[#4B5563]">
                {summary.topicsMastered === 1 ? "Topic" : "Topics"}
              </span>
            </p>
          </div>

          <div className="rounded-2xl bg-[#F5ECD7]/70 p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#854D0E] flex items-center gap-1">
              <Layers className="w-3.5 h-3.5" />
              Sub-Topics Done
            </p>
            <p className="mt-1 text-xl font-extrabold text-[#111827]">
              {summary.subTopicsDone}
            </p>
          </div>

          <div className="rounded-2xl bg-[#EAE4FA]/65 p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#5B21B6] flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Planner Adherence
            </p>
            <p className="mt-1 text-xl font-extrabold text-[#111827]">
              {summary.plannerAdherence}%
            </p>
          </div>
        </div>
      </section>

      {/* What I Learned on This Date */}
      <section
        aria-label="What I learned on this date"
        className="rounded-3xl bg-white border border-[#F0E8E0] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#111827]">
              What I Learned on This Date
            </h2>
            <p className="text-xs text-[#6B7280]">
              Auto-synced from Study, Science 1 &amp; Day Planner
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowLogs((v) => !v)}
              className="inline-flex items-center gap-1 rounded-full bg-[#FFF2EC] px-3 py-2 text-xs font-bold text-[#D95D39]"
            >
              {showLogs ? "Hide Logs" : `Show Logs (${dayLogs.length})`}
            </button>
            <button
              type="button"
              onClick={() => setShowManualForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#374151]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Log</span>
            </button>
          </div>
        </div>

        {showManualForm && (
          <form
            onSubmit={handleSaveManual}
            className="rounded-2xl bg-[#FFF8F2] border border-[#F0E8E0] p-4 space-y-3"
          >
            <div>
              <label className="block text-xs font-bold text-[#374151] mb-1">
                Subject
              </label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827]"
              >
                {SSC_SUBJECTS.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                value={chapterTitle}
                onChange={(e) => setChapterTitle(e.target.value)}
                placeholder="Chapter (e.g. 1. Gravitation)"
                className="rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827]"
              />
              <input
                type="text"
                required
                value={subTopicTitle}
                onChange={(e) => setSubTopicTitle(e.target.value)}
                placeholder="Sub-topic (e.g. Escape Velocity)"
                className="rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="number"
                min={5}
                max={300}
                value={minutesSpent}
                onChange={(e) => setMinutesSpent(Number(e.target.value))}
                aria-label="Minutes spent"
                className="rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827]"
              />
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Short 1-line note (optional)"
                className="sm:col-span-2 rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827]"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowManualForm(false)}
                className="rounded-full px-4 py-1.5 text-xs font-bold text-[#6B7280]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#FF8C69] px-4 py-1.5 text-xs font-bold text-white"
              >
                Save Topic Log
              </button>
            </div>
          </form>
        )}

        {showLogs && (groupedTree.length === 0 ? (
          <div className="rounded-2xl bg-[#FFF8F2] border border-[#F0E8E0] p-5 text-center space-y-1.5">
            <Sparkles className="w-5 h-5 mx-auto text-[#FF8C69]" />
            <p className="text-sm font-bold text-[#111827]">
              Nothing logged yet
            </p>
            <p className="text-xs text-[#6B7280]">
              Start a study block in the Day Planner or log a topic above!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {groupedTree.map((group) => {
              const isCollapsed = Boolean(collapsedSubjects[group.subject]);
              return (
                <div
                  key={group.subject}
                  className="rounded-2xl border border-[#F0E8E0] bg-[#FFFDF9] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setCollapsedSubjects((prev) => ({
                        ...prev,
                        [group.subject]: !prev[group.subject],
                      }))
                    }
                    className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-[#FFF8F2]"
                  >
                    <span className="text-sm font-bold text-[#111827]">
                      {group.subject}
                    </span>
                    {isCollapsed ? (
                      <ChevronRight className="w-4 h-4 text-[#6B7280]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#6B7280]" />
                    )}
                  </button>

                  {!isCollapsed && (
                    <div className="px-4 pb-3.5 space-y-3 border-t border-[#F3ECE6] pt-2.5">
                      {group.chapters.map((chap) => (
                        <div key={chap.chapterTitle} className="space-y-1.5">
                          <p className="text-xs font-extrabold text-[#4B5563]">
                            {chap.chapterTitle}
                          </p>
                          <ul className="space-y-1.5">
                            {chap.items.map((item) => (
                              <li
                                key={item.id}
                                className="flex items-start justify-between gap-2 rounded-xl bg-white border border-[#F0E8E0] px-3 py-2"
                              >
                                <div className="min-w-0">
                                  <p className="text-xs sm:text-sm font-semibold text-[#111827]">
                                    ☑ {item.subTopicTitle}
                                  </p>
                                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-[#6B7280]">
                                    <span className="rounded-full bg-[#EAF8F1] px-2 py-0.5 font-bold text-[#237A4B]">
                                      {SOURCE_LABELS[item.source]}
                                    </span>
                                    {item.minutesSpent && (
                                      <span>{item.minutesSpent}m</span>
                                    )}
                                    {item.note && (
                                      <span className="italic">• {item.note}</span>
                                    )}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => onDeleteLog(item.id)}
                                  aria-label={`Delete ${item.subTopicTitle}`}
                                  className="p-1 text-[#9CA3AF] hover:text-[#DC2626]"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </section>
    </div>
  );
}
