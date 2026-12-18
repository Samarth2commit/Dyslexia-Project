"use client";

import React, { Suspense, use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  FileText,
  FolderOpen,
  MessageSquareText,
  Rocket,
  Sparkles,
} from "lucide-react";
import {
  fetchBookStructure,
  type BackendBookStructure,
} from "@/lib/textbook-api";
import { fetchBookPyqs, type BookPyqItem } from "@/lib/platform-api";
import { getSubjectChapters, SSC_SUBJECTS } from "@/data/ssc-syllabus";
import { useScience1Progress } from "@/hooks/useScience1Progress";
import { RagTutorDrawer } from "@/components/ingest/RagTutorDrawer";

function DynamicBookOverviewContent({
  params,
}: {
  params: Promise<{ bookId: string }>;
}) {
  const { bookId } = use(params);
  const staticSubject = useMemo(
    () => SSC_SUBJECTS.find((s) => s.id === bookId) ?? null,
    [bookId]
  );

  const [book, setBook] = useState<BackendBookStructure | null>(null);
  const [pyqs, setPyqs] = useState<BookPyqItem[]>([]);
  const [years, setYears] = useState<string[]>([]);
  const [selectedYear, setSelectedYear] = useState<string>("All");
  const [activeTab, setActiveTab] = useState<"chapters" | "pyqs">("chapters");
  const [error, setError] = useState<string | null>(null);
  const [tutorOpen, setTutorOpen] = useState(false);

  const { isTopicCompleted, quizScores } = useScience1Progress();

  useEffect(() => {
    let active = true;
    fetchBookStructure(bookId)
      .then((data) => {
        if (active) setBook(data);
      })
      .catch((err) => {
        if (active && !staticSubject) {
          setError(
            err instanceof Error ? err.message : "Could not load textbook."
          );
        }
      });

    fetchBookPyqs(bookId)
      .then((res) => {
        if (active) {
          setPyqs(res.pyqs);
          setYears(res.years);
        }
      })
      .catch(() => {
        // Optional when backend is offline
      });

    return () => {
      active = false;
    };
  }, [bookId, staticSubject]);

  const chapters = useMemo(() => {
    if (book && book.chapters.length > 0) {
      return book.chapters.map((ch) => ({
        id: ch.id,
        number: ch.number,
        title: ch.title,
        subtitle: ch.subtitle || ch.page_range || "Textbook Chapter",
        topicIds: (ch.topics ?? []).map((t) => t.id),
        topicsCount: (ch.topics ?? []).length,
        accentBg: ch.accent_bg || "#DCEEFB",
        accentFill: ch.accent_fill || "#74B4E6",
      }));
    }
    if (staticSubject) {
      return getSubjectChapters(staticSubject).map((ch, idx) => ({
        id: ch.id,
        number: Number(ch.number) || idx + 1,
        title: ch.title,
        subtitle: `${staticSubject.name} · ${ch.estimatedMinutes} min calm study`,
        topicIds: [`${ch.id}-t1`, `${ch.id}-t2`],
        topicsCount: 2,
        accentBg: staticSubject.badgeBg,
        accentFill: staticSubject.progressFill,
      }));
    }
    return [];
  }, [book, staticSubject]);

  const totalTopics = useMemo(
    () => chapters.reduce((acc, c) => acc + c.topicIds.length, 0),
    [chapters]
  );
  const completedTopicsCount = useMemo(
    () =>
      chapters.reduce(
        (acc, c) =>
          acc + c.topicIds.filter((tid) => isTopicCompleted(tid)).length,
        0
      ),
    [chapters, isTopicCompleted]
  );
  const completedChaptersCount = useMemo(
    () =>
      chapters.filter(
        (c) =>
          c.topicIds.length > 0 &&
          c.topicIds.every((tid) => isTopicCompleted(tid))
      ).length,
    [chapters, isTopicCompleted]
  );
  const overallPct =
    totalTopics > 0 ? Math.round((completedTopicsCount / totalTopics) * 100) : 0;

  const continueChapter =
    chapters.find(
      (c) => !c.topicIds.every((tid) => isTopicCompleted(tid))
    ) ?? chapters[0];

  const filteredPyqs = useMemo(() => {
    if (selectedYear === "All") return pyqs;
    return pyqs.filter((q) => q.exam_year === selectedYear);
  }, [pyqs, selectedYear]);

  if (error && !staticSubject) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#111827]">{error}</h1>
        <Link
          href="/ingest"
          className="inline-flex items-center gap-2 rounded-full bg-[#FF8C69] px-5 py-2.5 text-sm font-bold text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Book Studio
        </Link>
      </main>
    );
  }

  if (!book && !staticSubject) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-16 text-center text-sm font-semibold text-[#6B7280]">
        Loading interactive textbook...
      </main>
    );
  }

  const subjectTitle = book?.subject_name ?? staticSubject?.name ?? bookId;
  const boardLabel = book
    ? `${book.grade} · ${book.board}`
    : "STD 10 MAHARASHTRA STATE BOARD (BALBHARATI)";

  return (
    <main className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10 py-6 lg:py-9 space-y-7">
      {/* Top Breadcrumb + AI Tutor */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/study"
          className="inline-flex items-center gap-2 rounded-full bg-[#F8F1E5] border border-[#DCC9B0] px-4 py-2 text-xs font-bold text-[#4B5563] hover:text-[#111827]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Study Subjects</span>
        </Link>

        <button
          type="button"
          onClick={() => setTutorOpen(true)}
          className="inline-flex items-center gap-2 rounded-full bg-[#1F2937] px-4 py-2 text-xs font-bold text-white hover:bg-[#111827]"
        >
          <MessageSquareText className="w-4 h-4 text-[#FF8C69]" />
          <span>Ask Sparky AI ({subjectTitle})</span>
        </button>
      </div>

      {/* Hero Progress Banner (matches Science 1 UI) */}
      <section className="rounded-[28px] bg-gradient-to-br from-[#DCEEFB] via-[#EAF4FC] to-[#F8F1E5] border border-[#C6DDF0] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-[#1E5F8F]">
            <BookOpen className="w-3.5 h-3.5" />
            <span>{boardLabel}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827]">
            {subjectTitle}
          </h1>
          <p className="text-sm text-[#4B5563] leading-relaxed">
            Dyslexia-friendly adaptive notes, tricky-word pop-outs, one-shot YouTube lectures,
            year-wise Board PYQs, and guided rocket missions.
          </p>
        </div>

        <div className="rounded-[22px] bg-[#FAF6EE] border border-[#DCC9B0] p-4 sm:p-5 min-w-[270px] space-y-3 shadow-sm">
          <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wider text-[#645A4F]">
            <span>Overall Progress</span>
            <span className="text-[#111827]">{overallPct}%</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-[#E7D8C3] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#1E5F8F] transition-all"
              style={{ width: `${overallPct}%` }}
            />
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-[#EDF6FD] py-2 px-1">
              <div className="text-sm font-extrabold text-[#111827]">
                {completedTopicsCount}/{totalTopics}
              </div>
              <div className="text-[10px] font-semibold text-[#4B5563]">Topics</div>
            </div>
            <div className="rounded-xl bg-[#E9F7EF] py-2 px-1">
              <div className="text-sm font-extrabold text-[#111827]">
                {completedChaptersCount}/{chapters.length}
              </div>
              <div className="text-[10px] font-semibold text-[#4B5563]">Chapters</div>
            </div>
            <div className="rounded-xl bg-[#FEF5E7] py-2 px-1">
              <div className="text-sm font-extrabold text-[#111827]">
                {pyqs.length}
              </div>
              <div className="text-[10px] font-semibold text-[#4B5563]">Board PYQs</div>
            </div>
          </div>
          {continueChapter && (
            <Link
              href={`/study/${bookId}/${continueChapter.id}`}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1E4F7A] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#173D5E]"
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>
                Continue Ch. {continueChapter.number}: {continueChapter.title}
              </span>
            </Link>
          )}
        </div>
      </section>

      {/* Chapters vs Year-wise PYQ Folder Switcher */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("chapters")}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-extrabold transition ${
            activeTab === "chapters"
              ? "bg-[#111827] text-white"
              : "bg-[#F8F1E5] border border-[#DCC9B0] text-[#4B5563]"
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Chapters ({chapters.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("pyqs")}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-extrabold transition ${
            activeTab === "pyqs"
              ? "bg-[#111827] text-white"
              : "bg-[#F8F1E5] border border-[#DCC9B0] text-[#4B5563]"
          }`}
        >
          <FolderOpen className="w-3.5 h-3.5 text-[#E87D5B]" />
          <span>Year-wise PYQ Folder ({pyqs.length})</span>
        </button>
      </div>

      {activeTab === "chapters" ? (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {chapters.map((ch) => {
            const doneCount = ch.topicIds.filter((tid) =>
              isTopicCompleted(tid)
            ).length;
            const pct =
              ch.topicsCount > 0
                ? Math.round((doneCount / ch.topicsCount) * 100)
                : 0;
            const quiz = quizScores[ch.id];

            return (
              <Link
                key={ch.id}
                href={`/study/${bookId}/${ch.id}`}
                className="group rounded-[24px] bg-[#FAF6EE] border border-[#DCC9B0] p-6 flex flex-col justify-between gap-4 hover:shadow-md transition"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span
                      className="rounded-full px-3 py-1 text-xs font-extrabold text-[#111827]"
                      style={{ backgroundColor: ch.accentBg }}
                    >
                      Chapter {ch.number}
                    </span>
                    <span className="w-8 h-8 rounded-full bg-[#EFE4D4] flex items-center justify-center text-[#111827] group-hover:bg-[#E87D5B] group-hover:text-white transition">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                  <h2 className="text-lg font-extrabold text-[#111827] leading-snug">
                    {ch.title}
                  </h2>
                  <p className="text-xs text-[#645A4F] leading-relaxed line-clamp-2">
                    {ch.subtitle}
                  </p>
                </div>

                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between text-xs font-bold text-[#4B5563]">
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      {doneCount}/{ch.topicsCount} topics
                    </span>
                    <span>
                      {quiz && quiz.total > 0
                        ? `Quiz: ${Math.round((quiz.score / quiz.total) * 100)}% · `
                        : ""}
                      {pct}%
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#E7D8C3] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: ch.accentFill,
                      }}
                    />
                  </div>
                </div>
              </Link>
            );
          })}
        </section>
      ) : (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {["All", ...years].map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => setSelectedYear(yr)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  selectedYear === yr
                    ? "bg-[#E87D5B] text-white"
                    : "bg-[#F8F1E5] border border-[#DCC9B0] text-[#4B5563]"
                }`}
              >
                {yr}
              </button>
            ))}
          </div>

          {filteredPyqs.length === 0 ? (
            <div className="rounded-[24px] bg-[#FAF6EE] border border-[#DCC9B0] p-8 text-center text-sm text-[#645A4F]">
              No Board PYQs found for this filter yet.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredPyqs.map((q) => (
                <div
                  key={q.id}
                  className="rounded-[22px] bg-[#FAF6EE] border border-[#DCC9B0] p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[#EDF6FD] px-3 py-1 text-xs font-extrabold text-[#1E5F8F]">
                        {q.exam_year}
                      </span>
                      <span className="rounded-full bg-[#FEF5E7] px-3 py-1 text-xs font-bold text-[#8A6314]">
                        {q.marks} Marks · {q.question_type}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-[#645A4F] inline-flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5" />
                      Ch. {q.chapter_number}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-[#111827]">
                    {q.question}
                  </p>
                  {q.structured_answer.length > 0 && (
                    <ul className="space-y-1.5 border-t border-[#E7D8C3] pt-3">
                      {q.structured_answer.map((pt, idx) => (
                        <li
                          key={idx}
                          className="text-xs text-[#374151] flex items-start justify-between gap-3"
                        >
                          <span>• {pt.point}</span>
                          <span className="shrink-0 font-bold text-[#237A4B]">
                            {pt.mark_allocation}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      <RagTutorDrawer
        bookId={bookId}
        bookTitle={subjectTitle}
        open={tutorOpen}
        onClose={() => setTutorOpen(false)}
      />
    </main>
  );
}

export default function DynamicBookOverviewPage({
  params,
}: {
  params: Promise<{ bookId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="p-10 text-center text-sm font-semibold text-[#6B7280]">
          Loading textbook...
        </div>
      }
    >
      <DynamicBookOverviewContent params={params} />
    </Suspense>
  );
}
