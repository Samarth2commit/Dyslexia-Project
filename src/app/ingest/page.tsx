"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileUp,
  Loader2,
  MessageSquareText,
  Pause,
  Play,
  RefreshCw,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  BACKEND_URL,
  listUploadedBooks,
  type BookSummaryItem,
  type JobStatusResponse,
  type UploadResponse,
} from "@/lib/textbook-api";
import { RagTutorDrawer } from "@/components/ingest/RagTutorDrawer";

export default function BookStudioIngestPage() {
  const [books, setBooks] = useState<BookSummaryItem[]>([]);
  const [loadingBooks, setLoadingBooks] = useState(true);
  const [backendOffline, setBackendOffline] = useState(false);

  // Upload form state
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [subjectName, setSubjectName] = useState("");
  const [board, setBoard] = useState("Maharashtra State Board");
  const [grade, setGrade] = useState("10th SSC");
  const [docType, setDocType] = useState<"textbook" | "pyq_paper">("textbook");
  const [processMode, setProcessMode] = useState<"single_chapter" | "full">(
    "single_chapter"
  );
  const [delaySeconds, setDelaySeconds] = useState(4.0);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Active job polling state
  const [activeBookId, setActiveBookId] = useState<string | null>(null);
  const [activeStatus, setActiveStatus] = useState<JobStatusResponse | null>(
    null
  );

  // RAG Tutor Drawer state
  const [tutorBook, setTutorBook] = useState<{
    id: string;
    title: string;
  } | null>(null);

  const refreshBooks = useCallback(async () => {
    try {
      const data = await listUploadedBooks();
      setBooks(data);
      setBackendOffline(false);
    } catch {
      setBackendOffline(true);
    } finally {
      setLoadingBooks(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    listUploadedBooks()
      .then((data) => {
        if (!active) return;
        setBooks(data);
        setBackendOffline(false);
      })
      .catch(() => {
        if (active) setBackendOffline(true);
      })
      .finally(() => {
        if (active) setLoadingBooks(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Poll job status when a book is actively processing
  useEffect(() => {
    if (!activeBookId) return;
    let cancelled = false;

    const poll = async () => {
      try {
        const res = await fetch(
          `${BACKEND_URL}/api/textbook/${activeBookId}/status`,
          { cache: "no-store" }
        );
        if (!res.ok) return;
        const status = (await res.json()) as JobStatusResponse;
        if (cancelled) return;
        setActiveStatus(status);
        if (
          status.status === "completed" ||
          status.status === "failed" ||
          status.status === "paused" ||
          status.status === "rate_limit_paused"
        ) {
          void refreshBooks();
        }
      } catch {
        // ignore transient polling errors
      }
    };

    void poll();
    const timer = setInterval(() => {
      if (
        activeStatus?.status === "processing" ||
        activeStatus?.status === "uploaded"
      ) {
        void poll();
      }
    }, 2500);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [activeBookId, activeStatus?.status, refreshBooks]);

  const handleUploadAndStart = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !subjectName.trim()) {
      setUploadError("Please select a PDF file and enter a Subject Name.");
      return;
    }

    setUploading(true);
    setUploadError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("subject_name", subjectName.trim());
      formData.append("grade", grade.trim());
      formData.append("board", board.trim());
      formData.append("doc_type", docType);

      const uploadRes = await fetch(`${BACKEND_URL}/api/textbook/upload`, {
        method: "POST",
        body: formData,
      });

      if (!uploadRes.ok) {
        const errBody = await uploadRes.json().catch(() => ({}));
        throw new Error(errBody.detail || "Upload failed.");
      }

      const uploaded = (await uploadRes.json()) as UploadResponse;
      setActiveBookId(uploaded.book_id);

      const procRes = await fetch(
        `${BACKEND_URL}/api/textbook/${uploaded.book_id}/process`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: processMode,
            delay_seconds: delaySeconds,
            resume: true,
          }),
        }
      );

      if (procRes.ok) {
        const job = (await procRes.json()) as JobStatusResponse;
        setActiveStatus(job);
      }

      setFile(null);
      setSubjectName("");
      await refreshBooks();
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : "Could not upload PDF. Is FastAPI running on port 8000?"
      );
    } finally {
      setUploading(false);
    }
  };

  const handlePauseOrResume = async (
    bookId: string,
    action: "pause" | "resume" | "retry"
  ) => {
    try {
      if (action === "pause") {
        const res = await fetch(`${BACKEND_URL}/api/textbook/${bookId}/pause`, {
          method: "POST",
        });
        if (res.ok) setActiveStatus((await res.json()) as JobStatusResponse);
      } else {
        const res = await fetch(
          `${BACKEND_URL}/api/textbook/${bookId}/process`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              mode: processMode,
              delay_seconds: delaySeconds,
              resume: true,
            }),
          }
        );
        if (res.ok) {
          setActiveBookId(bookId);
          setActiveStatus((await res.json()) as JobStatusResponse);
        }
      }
      await refreshBooks();
    } catch {
      // ignore
    }
  };

  const handleDeleteBook = async (bookId: string) => {
    try {
      await fetch(`${BACKEND_URL}/api/textbook/${bookId}`, {
        method: "DELETE",
      });
      if (activeBookId === bookId) {
        setActiveBookId(null);
        setActiveStatus(null);
      }
      await refreshBooks();
    } catch {
      // ignore
    }
  };

  return (
    <main className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10 py-6 lg:py-9 space-y-8">
      {/* Header */}
      <header className="space-y-1.5">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#FF8C69] flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          Book Studio • Interactive Textbook Ingestion Engine
        </p>
        <h1 className="text-2xl sm:text-[30px] font-bold tracking-tight text-[#111827]">
          Upload Any Textbook PDF
        </h1>
        <p className="text-sm sm:text-[15px] font-medium text-[#6B7280] max-w-2xl leading-[1.6]">
          Convert Balbharati textbooks or official SSC Board PYQ papers into
          full-depth, dyslexia-friendly interactive chapters with RAG Q&amp;A,
          tricky-word pop-outs, and marking-scheme answers.
        </p>
      </header>

      {backendOffline && (
        <div className="rounded-3xl bg-[#FEF3C7] border border-[#F59E0B]/40 p-5 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
          <div className="text-sm text-[#78350F] leading-[1.6]">
            <p className="font-bold">
              FastAPI backend not detected at {BACKEND_URL}
            </p>
            <p className="mt-0.5">
              Start the ingestion server locally with{" "}
              <code className="px-1.5 py-0.5 rounded bg-white/80 font-mono text-xs">
                uvicorn app.main:app --reload --port 8000
              </code>{" "}
              inside <code className="font-mono text-xs">backend/</code> (see{" "}
              <code className="font-mono text-xs">README_INGEST.md</code>).
            </p>
          </div>
        </div>
      )}

      {/* Upload + Live Progress Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Drag-and-Drop Upload Form */}
        <form
          onSubmit={handleUploadAndStart}
          className="lg:col-span-7 rounded-3xl bg-white p-6 sm:p-7 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-[#F0E8E0] space-y-5"
        >
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const dropped = e.dataTransfer.files?.[0];
              if (dropped && dropped.name.toLowerCase().endsWith(".pdf")) {
                setFile(dropped);
                if (!subjectName) {
                  setSubjectName(dropped.name.replace(/\.pdf$/i, ""));
                }
              }
            }}
            className={`rounded-3xl border-2 border-dashed p-6 text-center transition-colors ${
              isDragging
                ? "border-[#FF8C69] bg-[#FFF2EC]"
                : "border-[#E5E7EB] bg-[#FFF8F2]/60"
            }`}
          >
            <div className="mx-auto w-12 h-12 rounded-2xl bg-[#FFE5CC] text-[#C2410C] flex items-center justify-center mb-3">
              <FileUp className="w-6 h-6" aria-hidden="true" />
            </div>
            <p className="text-sm font-bold text-[#111827]">
              {file
                ? `Selected: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`
                : "Drag & drop a Textbook PDF or Past Board Paper PDF"}
            </p>
            <p className="text-xs text-[#6B7280] mt-1">
              Supports Balbharati Std 10 PDFs &amp; official mahasscboard.in PYQ papers
            </p>
            <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#111827] px-5 py-2 text-xs font-bold text-white hover:bg-[#374151] transition-colors">
              <span>Choose PDF File</span>
              <input
                type="file"
                accept=".pdf,application/pdf"
                className="sr-only"
                onChange={(e) => {
                  const chosen = e.target.files?.[0] ?? null;
                  setFile(chosen);
                  if (chosen && !subjectName) {
                    setSubjectName(chosen.name.replace(/\.pdf$/i, ""));
                  }
                }}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#374151] mb-1">
                Subject Name
              </label>
              <input
                type="text"
                required
                value={subjectName}
                onChange={(e) => setSubjectName(e.target.value)}
                placeholder="e.g. Science and Technology Part 1"
                className="w-full rounded-2xl border border-[#E5E7EB] bg-[#FFFDF9] px-4 py-2.5 text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#FF8C69]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#374151] mb-1">
                Document Type
              </label>
              <select
                value={docType}
                onChange={(e) =>
                  setDocType(e.target.value as "textbook" | "pyq_paper")
                }
                className="w-full rounded-2xl border border-[#E5E7EB] bg-[#FFFDF9] px-4 py-2.5 text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#FF8C69]"
              >
                <option value="textbook">Textbook PDF (Full Chapters)</option>
                <option value="pyq_paper">
                  Official Board PYQ Paper (RAG Match)
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#374151] mb-1">
                Board
              </label>
              <input
                type="text"
                value={board}
                onChange={(e) => setBoard(e.target.value)}
                className="w-full rounded-2xl border border-[#E5E7EB] bg-[#FFFDF9] px-4 py-2.5 text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#FF8C69]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#374151] mb-1">
                Grade
              </label>
              <input
                type="text"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="w-full rounded-2xl border border-[#E5E7EB] bg-[#FFFDF9] px-4 py-2.5 text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#FF8C69]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div>
              <label className="block text-xs font-bold text-[#374151] mb-1">
                Processing Mode (Free-Tier Safe)
              </label>
              <select
                value={processMode}
                onChange={(e) =>
                  setProcessMode(e.target.value as "single_chapter" | "full")
                }
                className="w-full rounded-2xl border border-[#E5E7EB] bg-[#FFFDF9] px-4 py-2.5 text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#FF8C69]"
              >
                <option value="single_chapter">
                  Process 1 Chapter Now (Quota Safe)
                </option>
                <option value="full">
                  Process Full Book (Resumable Queue)
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#374151] mb-1">
                Gemini API Delay ({delaySeconds.toFixed(1)}s between calls)
              </label>
              <input
                type="range"
                min={1}
                max={10}
                step={0.5}
                value={delaySeconds}
                onChange={(e) => setDelaySeconds(Number(e.target.value))}
                className="w-full accent-[#FF8C69] mt-2"
              />
            </div>
          </div>

          {uploadError && (
            <p className="rounded-2xl bg-[#FEF2F2] border border-[#FCA5A5] px-4 py-2.5 text-xs font-bold text-[#B91C1C]">
              {uploadError}
            </p>
          )}

          <button
            type="submit"
            disabled={uploading || !file}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#FF8C69] px-6 py-3 text-sm font-bold text-white shadow-[0_4px_14px_rgba(255,140,105,0.35)] hover:bg-[#F57C57] disabled:opacity-50 transition-all"
          >
            {uploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Uploading &amp; Building RAG Index...</span>
              </>
            ) : (
              <>
                <FileUp className="w-4 h-4" />
                <span>Upload &amp; Start Interactive Conversion</span>
              </>
            )}
          </button>
        </form>

        {/* Live Processing Progress Card */}
        <section className="lg:col-span-5 rounded-3xl bg-white p-6 sm:p-7 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-[#F0E8E0] flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#111827]">
                Live Ingestion Pipeline
              </h2>
              {activeStatus && (
                <span
                  className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                    activeStatus.status === "completed"
                      ? "bg-[#E8F8EE] text-[#237A4B]"
                      : activeStatus.status === "rate_limit_paused"
                      ? "bg-[#FEF3C7] text-[#92400E]"
                      : activeStatus.status === "failed"
                      ? "bg-[#FEE2E2] text-[#B91C1C]"
                      : "bg-[#DCEEFB] text-[#1E4E79]"
                  }`}
                >
                  {activeStatus.status === "processing"
                    ? "Extracting & Building RAG"
                    : activeStatus.status === "rate_limit_paused"
                    ? "Paused — Rate Limit Cooldown"
                    : activeStatus.status === "completed"
                    ? "Completed"
                    : activeStatus.status}
                </span>
              )}
            </div>

            {!activeStatus ? (
              <div className="rounded-2xl bg-[#FFF8F2] border border-[#F0E8E0] p-6 text-center text-sm text-[#6B7280] space-y-1.5">
                <p className="font-bold text-[#111827]">Ready for PDF Upload</p>
                <p className="text-xs leading-[1.6]">
                  Every chunk is SHA-256 hashed so resumed or retried chapters
                  never waste Gemini API calls.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs font-bold text-[#374151] mb-1.5">
                    <span>
                      Chapter {activeStatus.current_chapter || 1} • Page{" "}
                      {activeStatus.current_page} of {activeStatus.total_pages}
                    </span>
                    <span>{activeStatus.percent_complete}%</span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-[#F3ECE6] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#FF8C69] transition-all duration-500"
                      style={{ width: `${activeStatus.percent_complete}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-2xl bg-[#D6F3EE]/50 p-3">
                    <p className="text-lg font-extrabold text-[#111827]">
                      {activeStatus.extracted_topics_count}
                    </p>
                    <p className="text-[11px] font-bold text-[#0F766E]">
                      Topics
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#DCEEFB]/60 p-3">
                    <p className="text-lg font-extrabold text-[#111827]">
                      {activeStatus.formulas_count}
                    </p>
                    <p className="text-[11px] font-bold text-[#1E4E79]">
                      Formulas
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#F5ECD7]/70 p-3">
                    <p className="text-lg font-extrabold text-[#111827]">
                      {activeStatus.glossary_count}
                    </p>
                    <p className="text-[11px] font-bold text-[#854D0E]">
                      Glossary
                    </p>
                  </div>
                </div>

                {activeStatus.last_error && (
                  <p className="rounded-2xl bg-[#FEF3C7] p-3 text-xs font-semibold text-[#92400E]">
                    {activeStatus.last_error}
                  </p>
                )}
              </div>
            )}
          </div>

          {activeBookId && activeStatus && (
            <div className="flex flex-wrap gap-2 pt-2">
              {activeStatus.status === "processing" ? (
                <button
                  type="button"
                  onClick={() => handlePauseOrResume(activeBookId, "pause")}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#111827] px-4 py-2.5 text-xs font-bold text-white"
                >
                  <Pause className="w-3.5 h-3.5" />
                  Pause Job
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handlePauseOrResume(activeBookId, "resume")}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#FF8C69] px-4 py-2.5 text-xs font-bold text-white"
                >
                  <Play className="w-3.5 h-3.5" />
                  {activeStatus.status === "completed"
                    ? "Process Next Chapter"
                    : "Resume from Checkpoint"}
                </button>
              )}
              <button
                type="button"
                onClick={() => handlePauseOrResume(activeBookId, "retry")}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-4 py-2.5 text-xs font-bold text-[#374151] hover:bg-[#FFF8F2]"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry Failed Chapter
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Generated Books Library */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg sm:text-xl font-bold text-[#111827]">
            Generated Books Library
          </h2>
          <span className="text-xs font-bold text-[#6B7280]">
            {books.length} {books.length === 1 ? "book" : "books"} indexed
          </span>
        </div>

        {loadingBooks ? (
          <div className="rounded-3xl bg-white p-8 text-center text-sm font-semibold text-[#6B7280]">
            Loading uploaded textbooks...
          </div>
        ) : books.length === 0 ? (
          <div className="rounded-3xl bg-white p-10 text-center border border-[#F0E8E0] space-y-2">
            <BookOpen className="w-8 h-8 mx-auto text-[#FF8C69]" />
            <p className="text-base font-bold text-[#111827]">
              No uploaded textbooks yet
            </p>
            <p className="text-sm text-[#6B7280]">
              Upload a Balbharati PDF above to build your first interactive
              chapter and RAG index.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {books.map((book) => (
              <div
                key={book.book_id}
                className="rounded-3xl bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-[#F0E8E0] flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-block rounded-full bg-[#FFF2EC] px-2.5 py-0.5 text-[11px] font-bold text-[#D95D39]">
                        {book.board} • {book.grade}
                      </span>
                      <h3 className="text-lg font-bold text-[#111827] mt-1.5">
                        {book.subject_name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteBook(book.book_id)}
                      aria-label={`Delete ${book.subject_name}`}
                      className="w-8 h-8 rounded-full bg-[#FEF2F2] text-[#B91C1C] flex items-center justify-center hover:bg-[#FEE2E2]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs font-semibold text-[#6B7280]">
                    {book.chapters_count} Chapters • {book.topics_count} Topics •{" "}
                    {book.formulas_count} Formulas • {book.glossary_count}{" "}
                    Glossary Words ({book.total_pages} Pages)
                  </p>
                  <p className="inline-flex items-center gap-1 text-xs font-bold text-[#237A4B]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Status: {book.status}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5 pt-2 border-t border-[#F3ECE6]">
                  <Link
                    href={`/study/${book.book_id}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-4 py-2 text-xs font-bold text-white hover:bg-[#374151] transition-colors"
                  >
                    <span>Open Interactive Textbook</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>

                  <button
                    type="button"
                    onClick={() =>
                      setTutorBook({
                        id: book.book_id,
                        title: book.subject_name,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#DCEEFB] px-4 py-2 text-xs font-bold text-[#1E4E79] hover:bg-[#C6E3F9] transition-colors"
                  >
                    <MessageSquareText className="w-3.5 h-3.5" />
                    <span>Ask Textbook (RAG Tutor)</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <RagTutorDrawer
        open={Boolean(tutorBook)}
        onClose={() => setTutorBook(null)}
        bookId={tutorBook?.id || ""}
        bookTitle={tutorBook?.title || ""}
      />
    </main>
  );
}
