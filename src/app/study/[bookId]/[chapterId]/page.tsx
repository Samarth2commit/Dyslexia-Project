"use client";

import React, { Suspense, use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Calculator,
  CheckCircle2,
  Library,
  MessageSquareText,
  Rocket,
  Trophy,
  Video,
} from "lucide-react";
import type { ScienceChapter, TrickyWord } from "@/data/science1-data";
import { useScience1Progress } from "@/hooks/useScience1Progress";
import {
  adaptBackendChapter,
  adaptGlossaryList,
  fetchBookStructure,
  type BackendBookStructure,
} from "@/lib/textbook-api";
import { RocketTrajectory } from "@/components/science/RocketTrajectory";
import { LibraryModeGrid } from "@/components/science/LibraryModeGrid";
import { AdaptiveReader } from "@/components/science/AdaptiveReader";
import { TrickyWordModal } from "@/components/science/TrickyWordModal";
import { SolvedExampleCard } from "@/components/science/SolvedExampleCard";
import { MasteryToolkit } from "@/components/science/MasteryToolkit";
import { TopicVideoPlayer } from "@/components/science/TopicVideoPlayer";
import { RagTutorDrawer } from "@/components/ingest/RagTutorDrawer";
import { buildChapterForStaticSubject } from "@/lib/chapterStudyBuilder";

type WorkspaceTab = "notes" | "examples" | "videos";

function DynamicChapterWorkspaceContent({
  params,
}: {
  params: Promise<{ bookId: string; chapterId: string }>;
}) {
  const { bookId, chapterId } = use(params);
  const staticChapter = useMemo(
    () => buildChapterForStaticSubject(bookId, chapterId),
    [bookId, chapterId]
  );
  const [book, setBook] = useState<BackendBookStructure | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (staticChapter) return;
    let active = true;
    fetchBookStructure(bookId)
      .then((data) => {
        if (active) setBook(data);
      })
      .catch((err) => {
        if (active)
          setError(err instanceof Error ? err.message : "Failed to load chapter.");
      });
    return () => {
      active = false;
    };
  }, [bookId, staticChapter]);

  const rawChapter = useMemo(
    () => book?.chapters.find((c) => c.id === chapterId) ?? null,
    [book, chapterId]
  );

  const chapter: ScienceChapter | null = useMemo(
    () => staticChapter ?? (rawChapter ? adaptBackendChapter(rawChapter) : null),
    [staticChapter, rawChapter]
  );

  const glossaryMap = useMemo(
    () => (rawChapter ? adaptGlossaryList(rawChapter) : {}),
    [rawChapter]
  );

  const {
    completedTopicIds,
    preferredMode,
    weakTopicIds,
    toggleTopicComplete,
    setPreferredMode,
    saveQuizResult,
    isTopicCompleted,
    getChapterStats,
  } = useScience1Progress();

  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>("notes");
  const [topicWindowOpen, setTopicWindowOpen] = useState<boolean>(false);
  const [activeTrickyWord, setActiveTrickyWord] = useState<TrickyWord | null>(
    null
  );
  const [highlightWords, setHighlightWords] = useState<string[]>([]);
  const [toolkitOpen, setToolkitOpen] = useState(false);
  const [toolkitInitialTab, setToolkitInitialTab] = useState<
    "lmr" | "formulas" | "pyqs" | "audio" | "quiz"
  >("lmr");
  const [tutorOpen, setTutorOpen] = useState(false);

  if (error) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <h1 className="text-xl font-bold text-[#111827]">{error}</h1>
        <Link
          href={`/study/${bookId}`}
          className="inline-flex items-center gap-2 rounded-full bg-[#FF8C69] px-5 py-2.5 text-sm font-bold text-white"
        >
          Back to Book Overview
        </Link>
      </main>
    );
  }

  if (!book || !chapter) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center text-sm font-semibold text-[#6B7280]">
        Loading chapter workspace...
      </main>
    );
  }

  const activeTopic =
    chapter.topics.find((t) => t.id === selectedTopicId) ??
    chapter.topics[0] ??
    null;

  const stats = getChapterStats(chapter.topics.map((t) => t.id));

  return (
    <main className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10 py-6 lg:py-9 space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/study/${bookId}`}
          className="inline-flex items-center gap-2 text-sm font-bold text-[#4B5563] hover:text-[#111827]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to {book.subject_name}</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTutorOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#DCEEFB] px-4 py-2 text-xs font-bold text-[#1E4E79]"
          >
            <MessageSquareText className="h-3.5 w-3.5" />
            <span>Ask Textbook (RAG)</span>
          </button>

          <div
            role="tablist"
            aria-label="Learning Mode Switcher"
            className="inline-flex rounded-full bg-white p-1 border border-[#ECE4DA]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={preferredMode === "guided"}
              onClick={() => setPreferredMode("guided")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold ${
                preferredMode === "guided"
                  ? "bg-[#111827] text-white"
                  : "text-[#4B5563]"
              }`}
            >
              <Rocket className="h-3.5 w-3.5" />
              <span>Guided Route</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={preferredMode === "library"}
              onClick={() => setPreferredMode("library")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold ${
                preferredMode === "library"
                  ? "bg-[#111827] text-white"
                  : "text-[#4B5563]"
              }`}
            >
              <Library className="h-3.5 w-3.5" />
              <span>Library Mode</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setToolkitInitialTab("lmr");
              setToolkitOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FF8C69] px-4 py-2 text-xs font-bold text-white"
          >
            <Trophy className="h-3.5 w-3.5" />
            <span>Mastery Toolkit &amp; Quiz</span>
          </button>
        </div>
      </div>

      <header className="rounded-3xl bg-white p-6 border border-[#F0E8E0] shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#FF8C69]">
          Chapter {chapter.number} • {stats.percentage}% Complete
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#111827] mt-1">
          {chapter.title}
        </h1>
        <p className="text-sm text-[#6B7280] mt-1">{chapter.subtitle}</p>
      </header>

      {!topicWindowOpen && (
        preferredMode === "guided" ? (
          <RocketTrajectory
            topics={chapter.topics}
            completedTopicIds={completedTopicIds}
            activeTopicId={activeTopic?.id ?? null}
            onSelectTopic={(t) => {
              setSelectedTopicId(t.id);
              setWorkspaceTab("notes");
              setTopicWindowOpen(true);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onOpenMasteryToolkit={() => {
              setToolkitInitialTab("lmr");
              setToolkitOpen(true);
            }}
          />
        ) : (
          <LibraryModeGrid
            topics={chapter.topics}
            completedTopicIds={completedTopicIds}
            weakTopicIds={weakTopicIds}
            activeTopicId={activeTopic?.id ?? null}
            onSelectTopic={(t, tab) => {
              setSelectedTopicId(t.id);
              if (tab === "examples") setWorkspaceTab("examples");
              else if (tab === "videos") setWorkspaceTab("videos");
              else setWorkspaceTab("notes");
              setTopicWindowOpen(true);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        )
      )}

      {topicWindowOpen && activeTopic && (
        <section className="space-y-5">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setTopicWindowOpen(false)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#ECE4DA] px-4 py-1.5 text-xs font-bold text-[#111827] hover:border-[#FF8C69]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to {preferredMode === "guided" ? "Mission Map" : "Topic Library"}</span>
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-white border border-[#F0E8E0] p-5">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#D95D39]">
                Topic {activeTopic.number} • {activeTopic.readMinutes} min read
              </p>
              <h2 className="text-xl font-bold text-[#111827]">
                {activeTopic.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => toggleTopicComplete(activeTopic.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold ${
                isTopicCompleted(activeTopic.id)
                  ? "bg-[#E8F8EE] text-[#237A4B]"
                  : "bg-[#111827] text-white"
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {isTopicCompleted(activeTopic.id)
                  ? "Completed"
                  : "Mark Topic Complete"}
              </span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: "notes", label: "Adaptive Notes", icon: BookOpen },
              {
                id: "examples",
                label: `Solved Examples (${activeTopic.solvedExamples.length})`,
                icon: Calculator,
              },
              { id: "videos", label: "Video Lectures", icon: Video },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setWorkspaceTab(item.id as WorkspaceTab)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold ${
                    workspaceTab === item.id
                      ? "bg-[#111827] text-white"
                      : "bg-white border border-[#ECE4DA] text-[#374151]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {workspaceTab === "notes" && (
            <AdaptiveReader
              blocks={activeTopic.blocks}
              highlightWords={highlightWords}
              extraTrickyWords={glossaryMap}
              onSelectTrickyWord={setActiveTrickyWord}
            />
          )}

          {workspaceTab === "examples" && (
            <div className="space-y-4">
              {activeTopic.solvedExamples.length === 0 ? (
                <div className="rounded-3xl bg-white p-8 text-center text-sm text-[#6B7280] border border-[#F0E8E0]">
                  No numerical solved examples extracted for this topic.
                </div>
              ) : (
                activeTopic.solvedExamples.map((ex) => (
                  <SolvedExampleCard key={ex.id} example={ex} />
                ))
              )}
            </div>
          )}

          {workspaceTab === "videos" && (
            <TopicVideoPlayer
              videos={activeTopic.youtubeVideos}
              topicTitle={activeTopic.title}
              topicId={activeTopic.id}
            />
          )}

          {/* Previous / Next Topic Navigation */}
          {(() => {
            const idx = chapter.topics.findIndex((t) => t.id === activeTopic.id);
            const prev = idx > 0 ? chapter.topics[idx - 1] : null;
            const next = idx >= 0 && idx < chapter.topics.length - 1 ? chapter.topics[idx + 1] : null;
            return (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#ECE4DA]">
                {prev ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTopicId(prev.id);
                      setWorkspaceTab("notes");
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-white border border-[#ECE4DA] px-4 py-2 text-xs font-bold text-[#111827] hover:border-[#FF8C69]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Previous: {prev.title}</span>
                  </button>
                ) : (
                  <span />
                )}
                {next ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTopicId(next.id);
                      setWorkspaceTab("notes");
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-[#FF8C69] hover:bg-[#F57C57] px-5 py-2 text-xs font-extrabold text-white"
                  >
                    <span>Next: {next.title} →</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setTopicWindowOpen(false)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#111827] px-5 py-2 text-xs font-extrabold text-white"
                  >
                    <span>Finish &amp; Return to Map</span>
                  </button>
                )}
              </div>
            );
          })()}
        </section>
      )}

      <TrickyWordModal
        word={activeTrickyWord}
        onClose={() => setActiveTrickyWord(null)}
        onOpenInteractiveModel={() => setWorkspaceTab("notes")}
        onLearnMore={() => setWorkspaceTab("videos")}
      />

      <MasteryToolkit
        key={toolkitInitialTab}
        open={toolkitOpen}
        initialTab={toolkitInitialTab}
        chapter={chapter}
        onClose={() => setToolkitOpen(false)}
        onSaveQuizResult={saveQuizResult}
        onReviseTopic={(topicId, words) => {
          setSelectedTopicId(topicId);
          setHighlightWords(words);
          setWorkspaceTab("notes");
          setToolkitOpen(false);
        }}
      />

      <RagTutorDrawer
        open={tutorOpen}
        onClose={() => setTutorOpen(false)}
        bookId={bookId}
        bookTitle={book.subject_name}
        chapterId={chapter.id}
      />
    </main>
  );
}

export default function DynamicChapterWorkspacePage({
  params,
}: {
  params: Promise<{ bookId: string; chapterId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="p-10 text-center text-sm font-semibold text-[#6B7280]">
          Loading chapter workspace...
        </div>
      }
    >
      <DynamicChapterWorkspaceContent params={params} />
    </Suspense>
  );
}
