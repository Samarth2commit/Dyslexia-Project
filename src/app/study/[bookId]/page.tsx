"use client";

import React, { Suspense, use, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  MessageSquareText,
  Sparkles,
} from "lucide-react";
import {
  fetchBookStructure,
  type BackendBookStructure,
} from "@/lib/textbook-api";
import { RagTutorDrawer } from "@/components/ingest/RagTutorDrawer";

function DynamicBookOverviewContent({
  params,
}: {
  params: Promise<{ bookId: string }>;
}) {
  const { bookId } = use(params);
  const [book, setBook] = useState<BackendBookStructure | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tutorOpen, setTutorOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetchBookStructure(bookId)
      .then((data) => {
        if (active) setBook(data);
      })
      .catch((err) => {
        if (active)
          setError(
            err instanceof Error ? err.message : "Could not load textbook."
          );
      });
    return () => {
      active = false;
    };
  }, [bookId]);

  if (error) {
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

  if (!book) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-16 text-center text-sm font-semibold text-[#6B7280]">
        Loading interactive textbook...
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10 py-6 lg:py-9 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/study"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#4B5563] hover:text-[#111827]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Study Subjects</span>
        </Link>

        <button
          type="button"
          onClick={() => setTutorOpen(true)}
          className="inline-flex items-center gap-2 rounded-full bg-[#111827] px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-[#374151]"
        >
          <MessageSquareText className="w-4 h-4" />
          <span>Ask Textbook (RAG Tutor)</span>
        </button>
      </div>

      <header className="rounded-3xl bg-white p-6 sm:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-[#F0E8E0] space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF2EC] px-3 py-1 text-xs font-bold text-[#D95D39]">
          <Sparkles className="w-3.5 h-3.5" />
          {book.board} • {book.grade}
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#111827]">
          {book.subject_name}
        </h1>
        <p className="text-sm text-[#6B7280]">
          {book.chapters.length} processed chapters ({book.total_pages} pages).
          Select any chapter to open Guided Rocket Mode or Library Mode.
        </p>
      </header>

      {book.chapters.length === 0 ? (
        <div className="rounded-3xl bg-white p-10 text-center border border-[#F0E8E0] space-y-3">
          <BookOpen className="w-8 h-8 mx-auto text-[#FF8C69]" />
          <p className="text-base font-bold text-[#111827]">
            No chapters processed yet
          </p>
          <p className="text-sm text-[#6B7280]">
            Go to Book Studio to process chapters from this PDF.
          </p>
          <Link
            href="/ingest"
            className="inline-flex items-center gap-2 rounded-full bg-[#FF8C69] px-5 py-2.5 text-sm font-bold text-white"
          >
            Open Book Studio
          </Link>
        </div>
      ) : (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {book.chapters.map((chap) => (
            <Link
              key={chap.id}
              href={`/study/${book.book_id}/${chap.id}`}
              className="group rounded-[28px] bg-white border border-[#F0E8E0] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:border-[#FF8C69] transition-all flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-block rounded-full bg-[#DCEEFB] px-3 py-0.5 text-[11px] font-bold text-[#1E4E79]">
                    Chapter {chap.number}
                  </span>
                  <h2 className="text-lg font-bold text-[#111827] mt-2 group-hover:text-[#D95D39]">
                    {chap.title}
                  </h2>
                  <p className="text-xs text-[#6B7280] mt-1">
                    {chap.topics?.length ?? 0} topics •{" "}
                    {chap.formulas?.length ?? 0} formulas
                  </p>
                </div>
                <span className="w-9 h-9 rounded-full bg-[#FFF2EC] text-[#D95D39] flex items-center justify-center shrink-0">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          ))}
        </section>
      )}

      <RagTutorDrawer
        open={tutorOpen}
        onClose={() => setTutorOpen(false)}
        bookId={book.book_id}
        bookTitle={book.subject_name}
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
