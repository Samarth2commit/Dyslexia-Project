"use client";

import { SSC_SUBJECTS } from "@/data/ssc-syllabus";
import { useStudyProgress } from "@/hooks/useStudyProgress";
import { HeroBanner } from "@/components/home/HeroBanner";
import { StatCards } from "@/components/home/StatCards";
import { LessonsToday } from "@/components/home/LessonsToday";
import { CalendarSchedulePanel } from "@/components/home/CalendarSchedulePanel";

export default function HomePage() {
  const { getSubjectProgress } = useStudyProgress();
  const algebraSubject = SSC_SUBJECTS.find((s) => s.id === "algebra");
  const algebraProgress = algebraSubject
    ? getSubjectProgress(algebraSubject).percentage
    : 0;

  return (
    <main className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 lg:gap-7 items-start">
        {/* Main Column (~70% width on xl: 8 of 12 cols) */}
        <div className="xl:col-span-8 space-y-6">
          {/* Greeting Header */}
          <header className="space-y-1 pt-1">
            <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#111827] leading-tight">
              Hi, Student
            </h1>
            <p className="text-sm sm:text-[15px] font-medium text-[#6B7280]">
              Let&apos;s take a look at your schedule
            </p>
          </header>

          {/* Hero Banner */}
          <HeroBanner algebraProgress={algebraProgress} />

          {/* 4 Pastel KPI Stat Cards */}
          <StatCards />

          {/* Lessons Today Grid */}
          <LessonsToday />
        </div>

        {/* Right Schedule Panel (~30% width on xl: 4 of 12 cols) */}
        <div className="xl:col-span-4">
          <CalendarSchedulePanel />
        </div>
      </div>
    </main>
  );
}
