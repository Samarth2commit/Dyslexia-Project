"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, FileUp, Sparkles } from "lucide-react";
import {
  getSubjectChapters,
  SSC_SUBJECTS,
  Subject,
  SubjectCategory,
} from "@/data/ssc-syllabus";
import {
  listUploadedBooks,
  type BookSummaryItem,
} from "@/lib/textbook-api";
import { useStudyProgress } from "@/hooks/useStudyProgress";
import { SortOption, StudyFilterBar } from "@/components/study/StudyFilterBar";
import { SubjectCard } from "@/components/study/SubjectCard";
import { SubjectDetailDrawer } from "@/components/study/SubjectDetailDrawer";

function StudyPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialSubjectId = searchParams.get("subject");

  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<"All" | SubjectCategory>(
    "All"
  );
  const [sortBy, setSortBy] = useState<SortOption>("default");
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(() => {
    if (!initialSubjectId) return null;
    return SSC_SUBJECTS.find((s) => s.id === initialSubjectId) ?? null;
  });

  const { toggleChapter, isChapterCompleted, getSubjectProgress } =
    useStudyProgress();

  const [uploadedBooks, setUploadedBooks] = useState<BookSummaryItem[]>([]);

  useEffect(() => {
    let active = true;
    listUploadedBooks()
      .then((books) => {
        if (active) setUploadedBooks(books.filter((b) => b.doc_type !== "pyq_paper"));
      })
      .catch(() => {
        // Backend optional; silently ignore if FastAPI is not running
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredAndSortedSubjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = SSC_SUBJECTS.filter((subject) => {
      const matchesCategory =
        activeCategory === "All" || subject.category === activeCategory;
      if (!matchesCategory) return false;

      if (!query) return true;

      const matchesSubjectName =
        subject.name.toLowerCase().includes(query) ||
        subject.shortName.toLowerCase().includes(query);

      const matchesChapter = getSubjectChapters(subject).some((ch) =>
        ch.title.toLowerCase().includes(query)
      );

      return matchesSubjectName || matchesChapter;
    });

    if (sortBy === "default") return filtered;

    return [...filtered].sort((a, b) => {
      if (sortBy === "alpha-asc") {
        return a.name.localeCompare(b.name);
      }
      const progA = getSubjectProgress(a).percentage;
      const progB = getSubjectProgress(b).percentage;
      return sortBy === "progress-desc" ? progB - progA : progA - progB;
    });
  }, [searchQuery, activeCategory, sortBy, getSubjectProgress]);

  const selectedProgress = selectedSubject
    ? getSubjectProgress(selectedSubject)
    : { completedCount: 0, totalCount: 0, percentage: 0 };

  return (
    <main className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10 py-6 lg:py-9 space-y-8">
      {/* Page Header */}
      <header className="space-y-1.5">
        <p className="text-xs font-bold uppercase tracking-wider text-[#FF8C69]">
          10th Standard Maharashtra State Board (SSC)
        </p>
        <h1 className="text-2xl sm:text-[30px] font-bold tracking-tight text-[#111827] leading-tight">
          Your Study Subjects
        </h1>
        <p className="text-sm sm:text-[15px] font-medium text-[#6B7280] max-w-2xl">
          Pick a subject below to explore Balbharati chapters, track your
          progress, and study at your own pace.
        </p>
      </header>

      {/* Top Filter & Search Bar */}
      <StudyFilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        sortBy={sortBy}
        onSortChange={setSortBy}
      />

      {/* Subject Cards Grid */}
      {filteredAndSortedSubjects.length > 0 ? (
        <section
          aria-label="SSC Subjects"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {filteredAndSortedSubjects.map((subject) => {
            const { completedCount, totalCount, percentage } =
              getSubjectProgress(subject);
            return (
              <SubjectCard
                key={subject.id}
                subject={subject}
                completedCount={completedCount}
                totalCount={totalCount}
                percentage={percentage}
                onSelect={(subj) => {
                  if (subj.id === "science-1") {
                    router.push("/study/science-1");
                  } else {
                    setSelectedSubject(subj);
                  }
                }}
              />
            );
          })}
        </section>
      ) : (
        <div className="rounded-3xl bg-white p-10 text-center shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          <p className="text-lg font-bold text-[#111827]">
            No matching subjects or chapters found
          </p>
          <p className="mt-1.5 text-sm text-[#6B7280]">
            Try clearing your search or switching back to &ldquo;All&rdquo;
            categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setActiveCategory("All");
              setSortBy("default");
            }}
            className="mt-5 rounded-full bg-[#FF8C69] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#F57C57] transition-colors"
          >
            Reset filters
          </button>
        </div>
      )}

      {/* Uploaded Textbooks from Book Studio */}
      <section className="space-y-4 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#FF8C69] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              Book Studio Library
            </p>
            <h2 className="text-lg sm:text-xl font-bold text-[#111827]">
              Uploaded Interactive Textbooks
            </h2>
          </div>
          <Link
            href="/ingest"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-4 py-2 text-xs font-bold text-white hover:bg-[#374151] transition-colors"
          >
            <FileUp className="w-3.5 h-3.5" />
            <span>Upload Textbook PDF</span>
          </Link>
        </div>

        {uploadedBooks.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {uploadedBooks.map((book) => (
              <Link
                key={book.book_id}
                href={`/study/${book.book_id}`}
                className="group rounded-[28px] bg-[#D6F3EE]/60 border border-[#74C9BC]/40 p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:border-[#74C9BC] transition-all flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-block rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-bold text-[#0F766E]">
                      {book.board} • {book.grade}
                    </span>
                    <h3 className="text-lg font-bold text-[#111827] mt-2">
                      {book.subject_name}
                    </h3>
                  </div>
                  <span className="w-9 h-9 rounded-full bg-white/90 text-[#111827] flex items-center justify-center shrink-0">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>
                <p className="text-xs font-semibold text-[#374151]">
                  {book.chapters_count} Chapters • {book.topics_count} Topics •{" "}
                  {book.total_pages} Pages
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl bg-white/80 border border-[#F0E8E0] p-6 text-sm text-[#6B7280] flex flex-wrap items-center justify-between gap-3">
            <span>
              Upload any Balbharati or SSC PDF in Book Studio to convert it into
              interactive dyslexia-friendly chapters.
            </span>
            <Link
              href="/ingest"
              className="text-xs font-bold text-[#D95D39] hover:underline"
            >
              Open Book Studio →
            </Link>
          </div>
        )}
      </section>

      {/* Slide-Over Chapter Folder Drawer */}
      <SubjectDetailDrawer
        subject={selectedSubject}
        onClose={() => setSelectedSubject(null)}
        isChapterCompleted={isChapterCompleted}
        onToggleChapter={toggleChapter}
        completedCount={selectedProgress.completedCount}
        totalCount={selectedProgress.totalCount}
        percentage={selectedProgress.percentage}
      />
    </main>
  );
}

export default function StudyPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10 py-8">
          <div className="h-8 w-56 rounded-xl bg-white/70 animate-pulse" />
        </main>
      }
    >
      <StudyPageContent />
    </Suspense>
  );
}
