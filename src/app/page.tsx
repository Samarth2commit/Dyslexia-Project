"use client";

import { useEffect, useState } from "react";
import { SSC_SUBJECTS } from "@/data/ssc-syllabus";
import { useStudyProgress } from "@/hooks/useStudyProgress";
import {
  fetchBackendDashboardSummary,
  fetchBackendSubjects,
  type BackendPlannerTask,
} from "@/lib/platform-api";
import { HeroBanner } from "@/components/home/HeroBanner";
import { StatCards } from "@/components/home/StatCards";
import { LessonsToday } from "@/components/home/LessonsToday";
import { getChapterRoute } from "@/lib/chapterStudyBuilder";
import { CalendarSchedulePanel } from "@/components/home/CalendarSchedulePanel";
import { StudentProfileCard } from "@/components/home/StudentProfileCard";

export default function HomePage() {
  const { getSubjectProgress } = useStudyProgress();
  const algebraSubject = SSC_SUBJECTS.find((s) => s.id === "algebra");
  const localAlgebraProgress = algebraSubject
    ? getSubjectProgress(algebraSubject).percentage
    : 0;

  const [algebraProgress, setAlgebraProgress] = useState<number | null>(null);
  const [streakDays, setStreakDays] = useState<number>(4);
  const [tasksToday, setTasksToday] = useState<BackendPlannerTask[]>([]);
  const [statCounts, setStatCounts] = useState({
    dueToday: 0,
    chaptersToRevise: 0,
    freeSlots: 0,
    activeSubjects: 6,
  });

  useEffect(() => {
    let active = true;
    fetchBackendDashboardSummary()
      .then((summary) => {
        if (!active) return;
        setStreakDays(summary.stats.streak_days || 1);
        setTasksToday(summary.tasks_today || []);
        setStatCounts({
          dueToday: (summary.tasks_today?.length || 0) + (summary.upcoming_deadlines?.length || 0),
          chaptersToRevise: summary.stats.completed_chapters_count || 0,
          freeSlots: summary.recent_focus_minutes || 0,
          activeSubjects: summary.stats.books_ready || 6,
        });
      })
      .catch(() => {});

    fetchBackendSubjects()
      .then((subjects) => {
        if (!active) return;
        const alg = subjects.find((s) => s.book_id === "algebra");
        if (alg) setAlgebraProgress(alg.completion_percentage);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const resolvedProgress = algebraProgress ?? localAlgebraProgress;
  const firstTask = tasksToday.find((t) => !t.completed) ?? tasksToday[0];
  const nextLesson = firstTask
    ? {
        title: firstTask.title,
        subjectLabel: (firstTask.subject_id || "Algebra").toUpperCase(),
        timeSlot: `${firstTask.start_time} (${firstTask.duration_minutes} min)`,
        href: getChapterRoute(firstTask.subject_id || "algebra", firstTask.chapter_id || "alg-1"),
        progressPct: resolvedProgress,
      }
    : undefined;

  return (
    <main className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 lg:gap-7 items-start">
        <div className="xl:col-span-8 space-y-6">
          <header className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[var(--foreground)] leading-tight">
                Hi, Sam
              </h1>
              <p className="text-sm sm:text-[15px] font-medium text-[var(--muted)]">
                Let&apos;s take a look at your calm study schedule
              </p>
            </div>
            <StudentProfileCard streakDays={streakDays} />
          </header>

          <HeroBanner algebraProgress={resolvedProgress} nextLesson={nextLesson} />

          <StatCards stats={statCounts} />

          <LessonsToday tasksToday={tasksToday} />
        </div>

        <div className="xl:col-span-4">
          <CalendarSchedulePanel />
        </div>
      </div>
    </main>
  );
}
