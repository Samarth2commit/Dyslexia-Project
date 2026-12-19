"use client";

import Link from "next/link";
import { ArrowLeft, ArrowUpRight, BookOpen, CheckCircle2, Rocket } from "lucide-react";
import { SCIENCE2_CHAPTERS } from "@/data/science2-data";
import { useScience2Progress } from "@/hooks/useScience2Progress";

export default function Science2DashboardPage() {
  const { getChapterStats, quizScores } = useScience2Progress();

  const allTopicIds = SCIENCE2_CHAPTERS.flatMap((ch) =>
    ch.topics.map((t) => t.id)
  );
  const overall = getChapterStats(allTopicIds);
  const passedQuizzes = Object.values(quizScores).filter(
    (q) => q.total > 0 && q.score / q.total >= 0.7
  ).length;
  const completedChapters = SCIENCE2_CHAPTERS.filter((ch) => {
    const s = getChapterStats(ch.topics.map((t) => t.id));
    return s.total > 0 && s.completed === s.total;
  }).length;

  return (
    <main className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10 py-6 lg:py-9 space-y-8">
      {/* Back Breadcrumb + Subject Header */}
      <div className="space-y-4">
        <Link
          href="/study"
          className="inline-flex items-center gap-2 rounded-full bg-white border border-[#ECE4DA] px-4 py-2 text-xs font-bold text-[#374151] hover:text-[#111827] hover:shadow-xs transition-all"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Study Subjects</span>
        </Link>

        <header className="rounded-3xl bg-gradient-to-br from-[#D1FAE5] via-[#E8F8F0] to-[#F4FBF7] p-6 sm:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#065F46]">
              <BookOpen className="h-3.5 w-3.5" />
              Std 10 Maharashtra State Board (Balbharati)
            </span>
            <h1 className="text-2xl sm:text-[32px] font-bold tracking-tight text-[#111827] leading-tight">
              Science and Technology Part 2
            </h1>
            <p className="text-sm sm:text-[15px] font-medium text-[#374151] leading-[1.6]">
              Adaptive notes, diagrams, simulations, and guided rocket missions.
            </p>
          </div>

          <div className="rounded-2xl bg-[var(--surface-card)]/90 backdrop-blur-xs p-5 min-w-[280px] space-y-3 border border-white/60">
            <div className="flex items-center justify-between text-xs font-bold text-[#4B5563]">
              <span>OVERALL PROGRESS</span>
              <span className="text-[#111827]">{overall.percentage}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#D1FAE5]">
              <div
                style={{ width: `${overall.percentage}%` }}
                className="h-full rounded-full bg-[#059669] transition-all duration-300"
              />
            </div>
            <div className="grid grid-cols-3 gap-2 pt-1 text-center">
              <div className="rounded-xl bg-[#ECFDF5] px-2 py-1.5">
                <p className="text-sm font-extrabold text-[#065F46]">{overall.completed}/{overall.total}</p>
                <p className="text-[10px] font-bold text-[#4B5563]">Topics</p>
              </div>
              <div className="rounded-xl bg-[#EEF6FD] px-2 py-1.5">
                <p className="text-sm font-extrabold text-[#1E3A8A]">{completedChapters}/10</p>
                <p className="text-[10px] font-bold text-[#4B5563]">Chapters</p>
              </div>
              <div className="rounded-xl bg-[#FEF3C7] px-2 py-1.5">
                <p className="text-sm font-extrabold text-[#92400E]">{passedQuizzes}</p>
                <p className="text-[10px] font-bold text-[#4B5563]">Quizzes ≥70%</p>
              </div>
            </div>
            <Link
              href="/study/science-2/heredity-and-evolution"
              className="flex items-center justify-center gap-1.5 w-full rounded-xl bg-[#065F46] hover:bg-[#047857] py-2 text-xs font-extrabold text-white transition-colors"
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>Continue Ch. 1: Heredity &amp; Evolution</span>
            </Link>
          </div>
        </header>
      </div>

      {/* 10 Official Textbook Chapters Grid */}
      <section aria-label="Science Part 2 Chapters" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {SCIENCE2_CHAPTERS.map((chapter) => {
          const topicIds = chapter.topics.map((t) => t.id);
          const stats = getChapterStats(topicIds);
          const quiz = quizScores[chapter.id];

          return (
            <Link
              key={chapter.id}
              href={`/study/science-2/${chapter.id}`}
              className="group rounded-[26px] bg-white border border-[#F0E8E0] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(0,0,0,0.06)] flex flex-col justify-between min-h-[210px]"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    style={{ backgroundColor: chapter.accentBg }}
                    className="pastel-surface-dark-safe inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-[#111827] border border-transparent"
                  >
                    Chapter {chapter.number}
                  </span>

                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FAF8F5] text-[#111827] group-hover:bg-[#FF8C69] group-hover:text-white transition-colors">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>

                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-[#111827] leading-snug">
                    {chapter.title}
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm font-medium text-[#6B7280] leading-[1.5]">
                    {chapter.subtitle}
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-2">
                {chapter.isStub ? (
                  <span className="inline-block rounded-full bg-[#F3F4F6] px-3 py-1 text-xs font-bold text-[#6B7280]">
                    Syllabus Preview Ready
                  </span>
                ) : (
                  <>
                    <div className="flex items-center justify-between text-xs font-bold text-[#374151]">
                      <span className="inline-flex items-center gap-1">
                        {stats.percentage === 100 ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#2E8B57]" />
                        ) : (
                          <Rocket className="h-3.5 w-3.5 text-[#FF8C69]" />
                        )}
                        {stats.completed}/{stats.total} topics
                      </span>
                      <span>
                        {quiz ? `Quiz: ${quiz.score}/${quiz.total} • ` : ""}
                        {stats.percentage}%
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#F3ECE6]">
                      <div
                        style={{
                          width: `${stats.percentage}%`,
                          backgroundColor: chapter.accentFill,
                        }}
                        className="h-full rounded-full transition-all duration-300"
                      />
                    </div>
                  </>
                )}
              </div>
            </Link>
          );
        })}
      </section>
    </main>
  );
}
