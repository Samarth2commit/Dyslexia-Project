"use client";

import { ArrowUpRight, BookOpen } from "lucide-react";
import { Subject } from "@/data/ssc-syllabus";

interface SubjectCardProps {
  subject: Subject;
  completedCount: number;
  totalCount: number;
  percentage: number;
  onSelect: (subject: Subject) => void;
}

export function SubjectCard({
  subject,
  completedCount,
  totalCount,
  percentage,
  onSelect,
}: SubjectCardProps) {
  return (
    <article
      style={{ backgroundColor: subject.bgColor }}
      onClick={() => onSelect(subject)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(subject);
        }
      }}
      aria-label={`${subject.name}, ${completedCount} of ${totalCount} chapters completed, ${percentage} percent. Click to open chapters.`}
      className="pastel-surface-dark-safe group relative cursor-pointer rounded-[28px] p-6 sm:p-7 min-h-[220px] flex flex-col justify-between border border-transparent shadow-[0_4px_20px_rgba(0,0,0,0.03)] transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(0,0,0,0.06)]"
    >
      {/* Subtle decorative open-book watermark matching Reference 2 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-5 top-5 opacity-[0.06] text-[#111827]"
      >
        <BookOpen className="h-24 w-24 -rotate-6" strokeWidth={1.3} />
      </div>

      {/* Signature Top-Right Notched Cutout Corner housing Circular ↗ Button */}
      <div className="absolute top-0 right-0 z-20 flex items-center justify-center rounded-bl-[30px] bg-[#FFF8F2] pl-3 pb-3">
        {/* Left concave fillet */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -left-5 top-0 h-5 w-5"
          style={{
            background: `radial-gradient(circle at 0 100%, transparent 20px, #FFF8F2 20.5px)`,
          }}
        />
        {/* Bottom concave fillet */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-0 -bottom-5 h-5 w-5"
          style={{
            background: `radial-gradient(circle at 0 100%, transparent 20px, #FFF8F2 20.5px)`,
          }}
        />

        <span
          style={{ backgroundColor: subject.bgColor }}
          className="flex h-12 w-12 items-center justify-center rounded-full text-[#111827] shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-transform duration-200 group-hover:scale-105"
        >
          <ArrowUpRight
            className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            strokeWidth={2}
          />
        </span>
      </div>

      {/* Top / Middle Content: Subject Name */}
      <div className="relative z-10 pr-14 pt-6">
        <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#4B5563] mb-2">
          {subject.category}
        </span>
        <h2 className="text-2xl sm:text-[26px] font-bold tracking-tight text-[#111827] leading-[1.2]">
          {subject.name}
        </h2>
      </div>

      {/* Bottom Progress Metadata + Flat Pill Progress Bar */}
      <div className="relative z-10 mt-6 space-y-2.5">
        <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-[#374151]">
          <span>
            {completedCount} of {totalCount} chapters
          </span>
          <span>{percentage}%</span>
        </div>

        <div
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${subject.shortName} completion progress`}
          className="h-2.5 w-full overflow-hidden rounded-full bg-white/55"
        >
          <div
            style={{
              width: `${percentage}%`,
              backgroundColor: subject.progressFill,
            }}
            className="h-full rounded-full transition-all duration-300 ease-out"
          />
        </div>
      </div>
    </article>
  );
}
