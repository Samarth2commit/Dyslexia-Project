"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getChapterRoute } from "@/lib/chapterStudyBuilder";
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Folder,
  FolderOpen,
  Play,
  X,
} from "lucide-react";
import { Chapter, Subject } from "@/data/ssc-syllabus";

interface SubjectDetailDrawerProps {
  subject: Subject | null;
  onClose: () => void;
  isChapterCompleted: (chapterId: string) => boolean;
  onToggleChapter: (chapterId: string) => void;
  completedCount: number;
  totalCount: number;
  percentage: number;
}

export function SubjectDetailDrawer({
  subject,
  onClose,
  isChapterCompleted,
  onToggleChapter,
  completedCount,
  totalCount,
  percentage,
}: SubjectDetailDrawerProps) {
  const [expandedUnits, setExpandedUnits] = useState<Record<string, boolean>>({
    "eng-unit-1": true,
    "eng-unit-2": true,
    "eng-unit-3": true,
    "eng-unit-4": true,
  });
  const [activeChapter, setActiveChapter] = useState<Chapter | null>(null);

  // Close drawer on Escape key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (activeChapter) {
          setActiveChapter(null);
        } else {
          onClose();
        }
      }
    }
    if (subject) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [subject, activeChapter, onClose]);

  if (!subject) return null;

  const toggleUnit = (unitId: string) => {
    setExpandedUnits((prev) => ({
      ...prev,
      [unitId]: !prev[unitId],
    }));
  };

  const renderChapterRow = (chapter: Chapter) => {
    const completed = isChapterCompleted(chapter.id);
    const isSelected = activeChapter?.id === chapter.id;

    return (
      <div
        key={chapter.id}
        className={`group rounded-2xl border p-3.5 transition-all duration-200 ${
          isSelected
            ? "border-[#FF8C69] bg-[#FFF8F2]"
            : completed
            ? "border-[#E5EFEA] bg-[#F7FBF9]"
            : "border-[#F3ECE6] bg-white hover:border-[#E5DDD5]"
        }`}
      >
        <div className="flex items-start gap-3">
          {/* Accessible Completion Checkbox */}
          <button
            type="button"
            role="checkbox"
            aria-checked={completed}
            aria-label={`Mark "${chapter.title}" as ${
              completed ? "incomplete" : "completed"
            }`}
            onClick={() => onToggleChapter(chapter.id)}
            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition-all duration-150 ${
              completed
                ? "border-[#2E8B57] bg-[#2E8B57] text-white"
                : "border-[#D1D5DB] bg-white text-transparent hover:border-[#FF8C69]"
            }`}
          >
            <Check className="h-3.5 w-3.5" strokeWidth={3} />
          </button>

          {/* Chapter Number Badge + Exact Title */}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span
                style={{
                  backgroundColor: subject.bgColor,
                  color: "#111827",
                }}
                className="inline-flex items-center rounded-md px-2 py-0.5 text-xs font-bold"
              >
                Ch. {chapter.number}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#6B7280]">
                <Clock className="h-3 w-3" />
                {chapter.estimatedMinutes} min
              </span>
            </div>
            <p
              className={`text-[15px] font-semibold leading-[1.5] ${
                completed ? "text-[#4B5563] line-through decoration-[#9CA3AF]/70" : "text-[#111827]"
              }`}
            >
              {chapter.title}
            </p>
          </div>

          {/* Launch Chapter Button */}
          <button
            type="button"
            onClick={() =>
              setActiveChapter(isSelected ? null : chapter)
            }
            aria-label={`Open chapter ${chapter.title}`}
            className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all duration-200 ${
              isSelected
                ? "bg-[#111827] text-white"
                : "bg-[#FFF2EC] text-[#D95D39] hover:bg-[#FF8C69] hover:text-white"
            }`}
          >
            <Play className="h-3 w-3 fill-current" />
            <span>{isSelected ? "Close" : "Study"}</span>
          </button>
        </div>

        {/* Inline Calm Chapter Focus Card when launched */}
        {isSelected && (
          <div className="mt-3 pt-3 border-t border-[#F0E4DA] space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D95D39]">
              <BookOpen className="h-3.5 w-3.5" />
              <span>Balbharati Guided Study Mode</span>
            </div>
            <p className="text-sm text-[#374151] leading-[1.6]">
              Calm, step-by-step reading mode for{" "}
              <strong className="text-[#111827]">{chapter.title}</strong>. Take
              your time with key concepts, solved examples, and revision notes.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Link
                href={getChapterRoute(subject.id, chapter.id)}
                className="rounded-full bg-[#111827] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#1F2937] transition-colors"
              >
                Open Full Study Mode →
              </Link>
              <button
                type="button"
                onClick={() => onToggleChapter(chapter.id)}
                className="rounded-full bg-[#FF8C69] px-4 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-[#F57C57] transition-colors"
              >
                {completed ? "Mark as In Progress" : "Complete Chapter"}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-subject-title"
      className="fixed inset-0 z-50 flex justify-end"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 bg-[#111827]/25 backdrop-blur-[2px] transition-opacity"
      />

      {/* Slide-Over Panel */}
      <div className="relative z-10 flex h-full w-full max-w-xl flex-col bg-[#FFF8F2] shadow-[-12px_0_40px_rgba(0,0,0,0.08)]">
        {/* Drawer Header */}
        <div
          style={{ backgroundColor: subject.bgColor }}
          className="px-6 py-6 sm:px-7 border-b border-black/5"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center rounded-full bg-white/70 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#374151]">
                {subject.category} • 10th SSC
              </span>
              <h2
                id="drawer-subject-title"
                className="mt-2.5 text-2xl font-bold text-[#111827] leading-tight"
              >
                {subject.name}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close chapter drawer"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/80 text-[#111827] shadow-xs transition-colors hover:bg-white"
            >
              <X className="h-5 w-5" strokeWidth={2.2} />
            </button>
          </div>

          {/* Live Subject Progress Bar */}
          <div className="mt-5 space-y-2">
            <div className="flex items-center justify-between text-sm font-semibold text-[#1F2937]">
              <span>
                {completedCount} of {totalCount} chapters completed
              </span>
              <span>{percentage}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/60">
              <div
                style={{
                  width: `${percentage}%`,
                  backgroundColor: subject.progressFill,
                }}
                className="h-full rounded-full transition-all duration-300 ease-out"
              />
            </div>
          </div>
        </div>

        {/* Scrollable Chapter Folders / List */}
        <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-7 space-y-4">
          {subject.units ? (
            subject.units.map((unit) => {
              const isOpen = !!expandedUnits[unit.id];
              const unitDone = unit.chapters.filter((ch) =>
                isChapterCompleted(ch.id)
              ).length;

              return (
                <div
                  key={unit.id}
                  className="rounded-3xl bg-white p-3 shadow-[0_2px_12px_rgba(0,0,0,0.02)] border border-[#F3ECE6]"
                >
                  <button
                    type="button"
                    onClick={() => toggleUnit(unit.id)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between rounded-2xl px-3 py-2.5 text-left transition-colors hover:bg-[#FFF8F2]"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        style={{ backgroundColor: subject.bgColor }}
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-[#111827]"
                      >
                        {isOpen ? (
                          <FolderOpen className="h-4 w-4" strokeWidth={2.2} />
                        ) : (
                          <Folder className="h-4 w-4" strokeWidth={2.2} />
                        )}
                      </span>
                      <div>
                        <p className="text-base font-bold text-[#111827]">
                          {unit.title}
                        </p>
                        <p className="text-xs font-medium text-[#6B7280]">
                          {unitDone} / {unit.chapters.length} lessons completed
                        </p>
                      </div>
                    </div>

                    {isOpen ? (
                      <ChevronDown className="h-5 w-5 text-[#6B7280]" />
                    ) : (
                      <ChevronRight className="h-5 w-5 text-[#6B7280]" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="mt-2 space-y-2.5 px-1 pb-1">
                      {unit.chapters.map(renderChapterRow)}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="space-y-3">
              {subject.chapters?.map(renderChapterRow)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
