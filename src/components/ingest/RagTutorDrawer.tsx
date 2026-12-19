"use client";

import React, { useEffect, useState } from "react";
import { BookOpen, Loader2, MessageSquareText, Send, X } from "lucide-react";
import { askBookTutor, type AskResponse } from "@/lib/textbook-api";

interface RagTutorDrawerProps {
  open: boolean;
  onClose: () => void;
  bookId: string;
  bookTitle: string;
  chapterId?: string;
}

export function RagTutorDrawer({
  open,
  onClose,
  bookId,
  bookTitle,
  chapterId,
}: RagTutorDrawerProps) {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AskResponse | null>(null);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = question.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    try {
      const res = await askBookTutor(bookId, trimmed, chapterId);
      setResult(res);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not reach the FastAPI RAG Tutor."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`Ask ${bookTitle}`}
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <aside className="relative z-10 w-full max-w-lg bg-[#FFF8F2] h-[100dvh] overscroll-y-contain pb-[env(safe-area-inset-bottom)] shadow-2xl border-l border-[#E5E7EB] flex flex-col">
        <div className="p-6 bg-white border-b border-[#E5E7EB] flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#FF8C69] flex items-center gap-1.5">
              <MessageSquareText className="w-3.5 h-3.5" aria-hidden="true" />
              Grounded RAG Textbook Tutor
            </p>
            <h2 className="text-xl font-bold text-[#111827] mt-1">{bookTitle}</h2>
            <p className="text-[13px] text-[#6B7280] mt-0.5">
              Answers strictly from your uploaded PDF with exact page citations.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close RAG Tutor"
            className="w-9 h-9 rounded-full bg-[#F3F4F6] hover:bg-[#E5E7EB] flex items-center justify-center text-[#374151]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleAsk} className="p-5 bg-white border-b border-[#E5E7EB] space-y-3">
          <label className="block text-xs font-bold text-[#374151]">
            Ask a question from this textbook
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g. State Newton's Universal Law of Gravitation..."
              className="flex-1 rounded-2xl border border-[#E5E7EB] bg-[#FFFDF9] px-4 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#FF8C69]"
            />
            <button
              type="submit"
              disabled={loading || !question.trim()}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-[#111827] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#374151] disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              <span>Ask</span>
            </button>
          </div>
        </form>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {error && (
            <div className="rounded-2xl bg-[#FEF2F2] border border-[#FCA5A5] p-4 text-sm font-semibold text-[#B91C1C]">
              {error}
            </div>
          )}

          {!result && !loading && !error && (
            <div className="rounded-3xl bg-white border border-[#F0E8E0] p-6 text-center text-[#6B7280] space-y-2">
              <BookOpen className="w-8 h-8 mx-auto text-[#FF8C69]" />
              <p className="text-sm font-bold text-[#111827]">
                Zero-Hallucination Study Assistant
              </p>
              <p className="text-xs leading-[1.6]">
                Every answer is grounded in the textbook&apos;s vector index and
                shows the exact page number where the concept appears.
              </p>
            </div>
          )}

          {result && (
            <>
              <div className="rounded-3xl bg-white border border-[#F0E8E0] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-2">
                <span
                  className={`inline-block rounded-full px-3 py-0.5 text-[11px] font-bold ${
                    result.grounded
                      ? "bg-[#E8F8EE] text-[#237A4B]"
                      : "bg-[#FEF3C7] text-[#92400E]"
                  }`}
                >
                  {result.grounded
                    ? "Grounded in Uploaded PDF"
                    : "Not Found in Uploaded PDF"}
                </span>
                <p className="text-[15px] font-medium text-[#111827] leading-[1.8] tracking-[0.015em] whitespace-pre-line">
                  {result.answer}
                </p>
              </div>

              {result.citations.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#6B7280]">
                    Page Citations ({result.citations.length})
                  </p>
                  {result.citations.map((cit, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl bg-white border border-[#E5E7EB] p-4 space-y-1"
                    >
                      <div className="flex items-center justify-between text-xs font-bold text-[#9A3412]">
                        <span>
                          Source: Page {cit.page_number} • Ch {cit.chapter_number} (
                          {cit.topic_title})
                        </span>
                        <span className="text-[#6B7280]">
                          {Math.round(cit.similarity * 100)}% match
                        </span>
                      </div>
                      <p className="text-xs text-[#4B5563] leading-[1.6]">
                        &ldquo;{cit.excerpt}...&rdquo;
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
