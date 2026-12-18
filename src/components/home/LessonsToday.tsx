"use client";

import Link from "next/link";
import { BookOpen, ChevronRight, FlaskConical, Sigma } from "lucide-react";
import { LESSONS_TODAY, LessonItem } from "@/data/ssc-syllabus";
import { getChapterRoute } from "@/lib/chapterStudyBuilder";
import type { BackendPlannerTask } from "@/lib/platform-api";

function SubjectMiniIcon({ subjectId }: { subjectId: string }) {
  if (subjectId === "algebra" || subjectId === "geometry") {
    return <Sigma className="h-3.5 w-3.5" strokeWidth={2.2} />;
  }
  if (subjectId === "science-1" || subjectId === "science-2") {
    return <FlaskConical className="h-3.5 w-3.5" strokeWidth={2.2} />;
  }
  return <BookOpen className="h-3.5 w-3.5" strokeWidth={2.2} />;
}

export function LessonsToday({ tasksToday = [] }: { tasksToday?: BackendPlannerTask[] }) {
  const displayLessons: LessonItem[] =
    tasksToday.length > 0
      ? tasksToday.map((t) => ({
          id: t.id,
          subjectId: t.subject_id || "science-1",
          chapterId: t.chapter_id || "sci1-1",
          timeSlot: `${t.start_time} (${t.duration_minutes} min)`,
          gradeLabel: "Grade 10 SSC",
          title: t.title,
          subjectLabel: (t.subject_id || "STUDY").toUpperCase(),
          subjectBadgeBg: "#EDF6FD",
          subjectBadgeText: "#1E5F8F",
          tag: (t.tag === "PRACTICE" || t.tag === "REVISION" ? t.tag : "CHAPTER") as LessonItem["tag"],
          tagBg: "#E9F7EF",
          tagText: "#237A4B",
        }))
      : LESSONS_TODAY;

  return (
    <section aria-label="Lessons scheduled for today" className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#374151]">
          LESSONS TODAY
        </h2>
        <Link
          href="/study"
          className="inline-flex items-center gap-1 text-sm font-semibold text-[#6B7280] transition-colors duration-200 hover:text-[#111827]"
        >
          <span>View all</span>
          <ChevronRight className="h-4 w-4" strokeWidth={2.2} />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {displayLessons.map((lesson: LessonItem) => (
          <Link
            key={lesson.id}
            href={getChapterRoute(lesson.subjectId, lesson.chapterId)}
            aria-label={`Open ${lesson.title} in ${lesson.subjectLabel}`}
            className="group flex flex-col justify-between rounded-3xl bg-white p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)]"
          >
            <div className="space-y-2.5">
              <p className="text-xs font-medium text-[#6B7280]">
                {lesson.timeSlot} &nbsp;•&nbsp; {lesson.gradeLabel}
              </p>
              <h3 className="text-base sm:text-[17px] font-bold text-[#111827] leading-snug">
                {lesson.title}
              </h3>
            </div>

            <div className="mt-5 flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  style={{
                    backgroundColor: lesson.subjectBadgeBg,
                    color: lesson.subjectBadgeText,
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tracking-wide"
                >
                  <SubjectMiniIcon subjectId={lesson.subjectId} />
                  {lesson.subjectLabel}
                </span>
                <span
                  style={{
                    backgroundColor: lesson.tagBg,
                    color: lesson.tagText,
                  }}
                  className="inline-flex items-center rounded-full px-3 py-1 text-xs font-bold tracking-wide"
                >
                  {lesson.tag}
                </span>
              </div>

              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FF8C69] text-white shadow-[0_4px_12px_rgba(255,140,105,0.3)] transition-transform duration-200 group-hover:translate-x-0.5">
                <ChevronRight className="h-4 w-4" strokeWidth={2.5} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
