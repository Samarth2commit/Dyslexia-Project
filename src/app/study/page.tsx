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
import {
  fetchBackendLibrary,
  type BackendSubjectItem,
} from "@/lib/platform-api";
import { useStudyProgress } from "@/hooks/useStudyProgress";
import { SortOption, StudyFilterBar } from "@/components/study/StudyFilterBar";
import { SubjectCard } from "@/components/study/SubjectCard";
import { SubjectDetailDrawer } from "@/components/study/SubjectDetailDrawer";
import { getChapterRoute } from "@/lib/chapterStudyBuilder";
import { useSparkyCompanion } from "@/components/companion/CompanionProvider";

const OUT_OF_SYLLABUS_RECOMMENDATIONS = [
  {
    keywords: ["photosynthesis", "chlorophyll", "plant", "leaf", "botany", "seed"],
    recommendedTitle: "Life Processes & Germination (Science 2)",
    reason: "Photosynthesis isn't listed as a separate chapter in 10th SSC—try Life Processes / Germination instead!",
    subjectId: "science-2",
    chapterId: "sci2-2",
  },
  {
    keywords: ["rocket", "space", "orbit", "planet", "moon"],
    recommendedTitle: "Gravitation & Space Missions (Science 1)",
    reason: "Explore how Kepler's laws and escape velocity power rockets in Science 1.",
    subjectId: "science-1",
    chapterId: "sci1-1",
  },
];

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
  const sparky = useSparkyCompanion();

  const [uploadedBooks, setUploadedBooks] = useState<BookSummaryItem[]>([]);
  const [libraryItems, setLibraryItems] = useState<Record<string, BackendSubjectItem>>({});

  useEffect(() => {
    let active = true;
    listUploadedBooks()
      .then((books) => {
        if (active) setUploadedBooks(books.filter((b) => b.doc_type !== "pyq_paper"));
      })
      .catch(() => {
        // Backend optional; silently ignore if FastAPI is not running
      });

    fetchBackendLibrary()
      .then((items) => {
        if (!active) return;
        const map: Record<string, BackendSubjectItem> = {};
        for (const item of items) map[item.book_id] = item;
        setLibraryItems(map);
      })
      .catch(() => {});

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

  const matchingChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const hits: { subject: Subject; chapterId: string; chapterTitle: string; chapterNumber: string }[] = [];
    for (const subj of SSC_SUBJECTS) {
      for (const ch of getSubjectChapters(subj)) {
        if (ch.title.toLowerCase().includes(q)) {
          hits.push({
            subject: subj,
            chapterId: ch.id,
            chapterTitle: ch.title,
            chapterNumber: ch.number,
          });
        }
      }
    }
    return hits.slice(0, 6);
  }, [searchQuery]);

  const outOfSyllabusHint = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;
    return (
      OUT_OF_SYLLABUS_RECOMMENDATIONS.find((rec) =>
        rec.keywords.some((kw) => q.includes(kw))
      ) ?? null
    );
  }, [searchQuery]);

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

      {/* Direct Matching Syllabus Chapters when searching */}
      {matchingChapters.length > 0 && (
        <section className="rounded-3xl bg-[var(--surface-card)] border border-[var(--surface-border)] p-5 space-y-3 shadow-sm">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#FF8C69]">
            Matching Syllabus Topics ({matchingChapters.length})
          </p>
          <div className="flex flex-wrap gap-2.5">
            {matchingChapters.map((hit) => (
              <Link
                key={`${hit.subject.id}-${hit.chapterId}`}
                href={getChapterRoute(hit.subject.id, hit.chapterId)}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--surface-soft)] hover:bg-[#FF8C69] hover:text-white border border-[var(--surface-border)] px-4 py-2 text-xs font-bold text-[var(--foreground)] transition-colors"
              >
                <span>
                  {hit.subject.shortName} Ch.{hit.chapterNumber}: {hit.chapterTitle}
                </span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Subject Cards Grid */}
      {filteredAndSortedSubjects.length > 0 ? (
        <section
          aria-label="SSC Subjects"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {filteredAndSortedSubjects.map((subject) => {
            const { completedCount, totalCount, percentage } =
              getSubjectProgress(subject);
            const liveLib = libraryItems[subject.id];
            const displayPct = liveLib ? Math.max(percentage, liveLib.completion_percentage) : percentage;
            const displayTotal = liveLib && liveLib.chapter_count > 0 ? liveLib.chapter_count : totalCount;
            return (
              <SubjectCard
                key={subject.id}
                subject={subject}
                completedCount={completedCount}
                totalCount={displayTotal}
                percentage={displayPct}
                onSelect={(subj) => {
                  if (subj.id === "science-1") {
                    router.push("/study/science-1");
                  } else {
                    router.push(`/study/${subj.id}`);
                  }
                }}
              />
            );
          })}
        </section>
      ) : (
        <div className="rounded-3xl bg-[var(--surface-card)] border border-[var(--surface-border)] p-8 sm:p-10 text-center shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-4 max-w-2xl mx-auto">
          <p className="text-lg font-bold text-[var(--foreground)]">
            &ldquo;{searchQuery.trim()}&rdquo; isn&apos;t in the current 10th SSC syllabus list
          </p>

          {outOfSyllabusHint ? (
            <div className="rounded-2xl bg-[var(--surface-soft)]/70 border border-[var(--surface-border)] p-4 space-y-2.5 text-left">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#2F6B4F]">
                Recommended Available Syllabus Topic
              </p>
              <p className="text-sm text-[var(--foreground)]">
                {outOfSyllabusHint.reason}
              </p>
              <Link
                href={getChapterRoute(outOfSyllabusHint.subjectId, outOfSyllabusHint.chapterId)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#2F6B4F] hover:bg-[#24553E] px-4 py-2 text-xs font-extrabold text-white transition-colors"
              >
                Open {outOfSyllabusHint.recommendedTitle}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <p className="text-sm text-[var(--muted)]">
              Curiosity is awesome! You can explore this topic directly with Sparky AI Companion or reset your filters.
            </p>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {searchQuery.trim() && (
              <button
                type="button"
                onClick={() =>
                  sparky?.openWithPrompt(
                    `Explain "${searchQuery.trim()}" in super simple words and show how it relates to 10th SSC.`
                  )
                }
                className="inline-flex items-center gap-2 rounded-full bg-[#111827] hover:bg-[#1F2937] px-5 py-2.5 text-sm font-bold text-white transition-colors"
              >
                <Sparkles className="w-4 h-4 text-[#FF8C69]" />
                Ask Sparky About &ldquo;{searchQuery.trim()}&rdquo;
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveCategory("All");
                setSortBy("default");
              }}
              className="rounded-full bg-[#FF8C69] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#F57C57] transition-colors"
            >
              Reset filters
            </button>
          </div>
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
