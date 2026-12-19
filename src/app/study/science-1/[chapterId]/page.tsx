"use client";

import { Suspense, use, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Calculator,
  CheckCircle2,
  Library,
  Rocket,
  Sliders,
  Trophy,
  Video,
  Download,
  Lock,
} from "lucide-react";
import { AdaptiveQuiz } from "@/components/science/AdaptiveQuiz";
import { downloadBundledRevisionPdf } from "@/lib/revisionPdfExport";
import {
  SCIENCE1_CHAPTERS,
  ScienceTopic,
  TrickyWord,
} from "@/data/science1-data";
import { useScience1Progress } from "@/hooks/useScience1Progress";
import { RocketTrajectory } from "@/components/science/RocketTrajectory";
import { LibraryModeGrid } from "@/components/science/LibraryModeGrid";
import { AdaptiveReader } from "@/components/science/AdaptiveReader";
import { TrickyWordModal } from "@/components/science/TrickyWordModal";
import { InteractiveModel } from "@/components/science/InteractiveModel";
import { SolvedExampleCard } from "@/components/science/SolvedExampleCard";
import { MasteryToolkit } from "@/components/science/MasteryToolkit";
import { TopicVideoPlayer } from "@/components/science/TopicVideoPlayer";
import { GlossaryDrawer } from "@/components/science/GlossaryDrawer";

type WorkspaceTab = "notes" | "model" | "examples" | "videos" | "quiz";

function ChapterWorkspaceContent({
  params,
}: {
  params: Promise<{ chapterId: string }>;
}) {
  const { chapterId } = use(params);
  const chapter = SCIENCE1_CHAPTERS.find(
    (c) =>
      c.id === chapterId ||
      c.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") ===
        chapterId.toLowerCase()
  );

  const {
    completedTopicIds,
    preferredMode,
    weakTopicIds,
    toggleTopicComplete,
    setPreferredMode,
    saveQuizResult,
    quizScores,
    isTopicCompleted,
    getChapterStats,
  } = useScience1Progress();

  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(
    chapter?.topics[0]?.id ?? null
  );
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>("notes");
  const [topicWindowOpen, setTopicWindowOpen] = useState<boolean>(false);
  const [quizInProgress, setQuizInProgress] = useState<boolean>(false);
  const [guidedGateNotice, setGuidedGateNotice] = useState<string | null>(null);
  const [activeTrickyWord, setActiveTrickyWord] = useState<TrickyWord | null>(null);
  const [wordLookupLoading, setWordLookupLoading] = useState(false);
  const [highlightWords, setHighlightWords] = useState<string[]>([]);
  const [toolkitOpen, setToolkitOpen] = useState(false);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [toolkitInitialTab, setToolkitInitialTab] = useState<
    "lmr" | "formulas" | "pyqs" | "audio" | "quiz"
  >("lmr");

  if (!chapter) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#111827]">Chapter not found</h1>
        <Link
          href="/study/science-1"
          className="inline-flex items-center gap-2 rounded-full bg-[#FF8C69] px-5 py-2.5 text-sm font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Science Part 1
        </Link>
      </main>
    );
  }

  if (chapter.isStub) {
    return (
      <main className="mx-auto max-w-4xl px-4 sm:px-6 py-8 space-y-6">
        <Link
          href="/study/science-1"
          className="inline-flex items-center gap-2 rounded-full bg-white border border-[#ECE4DA] px-4 py-2 text-xs font-bold text-[#374151]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Chapters
        </Link>
        <div className="rounded-3xl bg-white border border-[#F0E8E0] p-8 text-center space-y-3">
          <span
            style={{ backgroundColor: chapter.accentBg }}
            className="inline-block rounded-full px-3.5 py-1 text-xs font-bold text-[#111827]"
          >
            Chapter {chapter.number}
          </span>
          <h1 className="text-2xl font-bold text-[#111827]">{chapter.title}</h1>
          <p className="text-sm text-[#6B7280] max-w-lg mx-auto">
            {chapter.subtitle}. Interactive dyslexia-friendly lessons and diagrams for this chapter are queued next.
          </p>
        </div>
      </main>
    );
  }

  const activeTopic: ScienceTopic | undefined =
    chapter.topics.find((t) => t.id === selectedTopicId) ?? chapter.topics[0];
  const activeTopicIdx = activeTopic
    ? chapter.topics.findIndex((t) => t.id === activeTopic.id)
    : -1;
  const prevTopic = activeTopicIdx > 0 ? chapter.topics[activeTopicIdx - 1] : null;
  const nextTopic =
    activeTopicIdx >= 0 && activeTopicIdx < chapter.topics.length - 1
      ? chapter.topics[activeTopicIdx + 1]
      : null;

  const stats = getChapterStats(chapter.topics.map((t) => t.id));
  const isChapterMastered = stats.percentage === 100;
  const savedQuiz = quizScores[chapter.id];
  const hasPassedQuiz =
    !!savedQuiz &&
    savedQuiz.total > 0 &&
    savedQuiz.score / savedQuiz.total >= 0.7;
  const isQuizLocked = workspaceTab === "quiz" && quizInProgress;

  const handleSelectTopic = (
    topic: ScienceTopic,
    initialTab: WorkspaceTab = "notes"
  ) => {
    setSelectedTopicId(topic.id);
    setWorkspaceTab(initialTab);
    setHighlightWords([]);
    setTopicWindowOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleReviseFromQuiz = (topicId: string, trickyWords: string[]) => {
    setSelectedTopicId(topicId);
    setWorkspaceTab("notes");
    setHighlightWords(trickyWords);
    document
      .getElementById("topic-workspace")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <main className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10 py-6 lg:py-8 space-y-7">
      {/* Top Bar: Back + Mode Switcher + Toolkit/Quiz */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1.5">
          <Link
            href="/study/science-1"
            className="inline-flex items-center gap-2 text-xs font-bold text-[#6B7280] hover:text-[#111827]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Science Part 1 • All Chapters</span>
          </Link>
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#111827]">
            Ch. {chapter.number}: {chapter.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Mode Switcher */}
          <div
            role="tablist"
            aria-label="Learning mode"
            className="inline-flex rounded-full bg-white border border-[#ECE4DA] p-1 shadow-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={preferredMode === "guided"}
              onClick={() => setPreferredMode("guided")}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-all ${
                preferredMode === "guided"
                  ? "bg-[#14281D] text-white"
                  : "text-[#4B5563] hover:text-[#111827]"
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
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-all ${
                preferredMode === "library"
                  ? "bg-[#111827] text-white"
                  : "text-[#4B5563] hover:text-[#111827]"
              }`}
            >
              <Library className="h-3.5 w-3.5" />
              <span>Library Mode</span>
            </button>
          </div>

          {/* Dedicated Main-View Chapter Quiz Button */}
          <button
            type="button"
            onClick={() => {
              setToolkitOpen(false);
              setQuizInProgress(true);
              setWorkspaceTab("quiz");
              setTopicWindowOpen(true);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FF8C69] px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#F57C57] transition-colors"
          >
            <Trophy className="h-3.5 w-3.5" />
            <span>Chapter Quiz</span>
          </button>

          {isQuizLocked ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-soft)] border border-[var(--surface-border)] px-4 py-2.5 text-xs font-bold text-[var(--muted)]">
              <Lock className="h-3.5 w-3.5" />
              <span>LMR, Formulas &amp; PYQs Locked During Quiz</span>
            </span>
          ) : (
            (isChapterMastered || preferredMode === "library") && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setToolkitInitialTab("lmr");
                    setToolkitOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] border border-[#F59E0B]/40 px-4 py-2.5 text-xs font-bold text-[#92400E] hover:bg-[#FDE68A] transition-colors"
                >
                  <span>LMR, Formulas &amp; PYQs</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadBundledRevisionPdf(chapter)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#14281D] hover:bg-[#1E3B2B] px-4 py-2.5 text-xs font-bold text-white transition-colors"
                >
                  <Download className="h-3.5 w-3.5 text-[#F3C853]" />
                  <span>Revision PDF</span>
                </button>
              </>
            )
          )}
        </div>
      </div>

      {/* Mode A: Guided Route OR Mode B: Library Mode (shown when no topic window is launched) */}
      {!topicWindowOpen && (
        preferredMode === "guided" ? (
          <RocketTrajectory
            topics={chapter.topics}
            completedTopicIds={completedTopicIds}
            activeTopicId={activeTopic?.id ?? null}
            onSelectTopic={(t) => handleSelectTopic(t, "notes")}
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
            onSelectTopic={handleSelectTopic}
          />
        )
      )}

      {/* Independent Launched Topic Window */}
      {topicWindowOpen && activeTopic && (
        <section
          id="topic-workspace"
          aria-label={`Topic workspace: ${activeTopic.title}`}
          className="rounded-[28px] bg-[#FAF6F0] border border-[#ECE4DA] p-5 sm:p-7 space-y-6"
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#ECE4DA]">
            <button
              type="button"
              onClick={() => {
                setTopicWindowOpen(false);
                setQuizInProgress(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#ECE4DA] px-4 py-1.5 text-xs font-bold text-[#111827] hover:border-[#FF8C69]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to {preferredMode === "guided" ? "Mission Map" : "Topic Library"}</span>
            </button>
            <span className="text-xs font-bold text-[#6B7280]">
              Stop {activeTopicIdx + 1} of {chapter.topics.length}
            </span>
          </div>
          {/* Topic Workspace Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#FF8C69]">
                Topic {activeTopic.number} • {activeTopic.readMinutes} min study
              </span>
              <h2 className="mt-1 text-xl sm:text-2xl font-bold text-[#111827]">
                {activeTopic.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => {
                if (
                  preferredMode === "guided" &&
                  !isTopicCompleted(activeTopic.id) &&
                  !hasPassedQuiz
                ) {
                  setGuidedGateNotice(
                    "Guided Route requires passing the Chapter Quiz (≥70%) before marking this topic complete."
                  );
                  setToolkitOpen(false);
                  setQuizInProgress(true);
                  setWorkspaceTab("quiz");
                  return;
                }
                setGuidedGateNotice(null);
                toggleTopicComplete(activeTopic.id);
              }}
              className={`shrink-0 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-all ${
                isTopicCompleted(activeTopic.id)
                  ? "bg-[#2E8B57] text-white"
                  : "bg-white border-2 border-[#2E8B57] text-[#2E8B57] hover:bg-[#E8F8EE]"
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {isTopicCompleted(activeTopic.id)
                  ? "Topic Completed"
                  : preferredMode === "guided" && !hasPassedQuiz
                  ? "Pass Quiz (≥70%) to Complete"
                  : "Mark Topic Complete"}
              </span>
            </button>
          </div>

          {guidedGateNotice && (
            <div className="rounded-2xl bg-[#FEF3C7] border border-[#F59E0B]/40 px-4 py-3 text-xs font-bold text-[#92400E]">
              {guidedGateNotice}
            </div>
          )}

          {/* Workspace Section Tabs */}
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto whitespace-nowrap snap-x pb-1">
            {[
              { id: "notes", label: "Adaptive Notes", icon: BookOpen },
              { id: "model", label: "Diagram & Model", icon: Sliders },
              ...(activeTopic.solvedExamples.length > 0
                ? [{ id: "examples", label: "Solved Examples", icon: Calculator }]
                : []),
              { id: "videos", label: "YouTube Videos", icon: Video },
              { id: "quiz", label: "Chapter Quiz", icon: Trophy },
            ].map((item) => {
              const Icon = item.icon;
              const active = workspaceTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-demo={
                    item.id === "model"
                      ? "tab-visuals"
                      : item.id === "videos"
                      ? "tab-videos"
                      : undefined
                  }
                  onClick={() => {
                    const nextTab = item.id as WorkspaceTab;
                    setWorkspaceTab(nextTab);
                    if (nextTab === "quiz") {
                      setToolkitOpen(false);
                      setQuizInProgress(true);
                    } else {
                      setQuizInProgress(false);
                    }
                  }}
                  className={`shrink-0 snap-start inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-bold transition-all active:scale-[0.98] ${
                    active
                      ? "bg-[#111827] text-white shadow-xs"
                      : "bg-white text-[#374151] border border-[#ECE4DA] hover:bg-[#FFF2EC]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Workspace Tab Content */}
          {workspaceTab === "notes" && (
            <AdaptiveReader
              blocks={activeTopic.blocks}
              highlightWords={highlightWords}
              chapterTitle={chapter.title}
              subjectName="Science and Technology Part 1"
              onLookupStart={() => {
                setActiveTrickyWord(null);
                setWordLookupLoading(true);
              }}
              onSelectTrickyWord={(w) => {
                setWordLookupLoading(false);
                setActiveTrickyWord(w);
              }}
              onOpenGlossary={() => setGlossaryOpen(true)}
            />
          )}

          {workspaceTab === "model" && (
            <InteractiveModel
              diagramType={activeTopic.diagramType}
              diagramTitle={activeTopic.diagramTitle}
              diagramCaption={activeTopic.diagramCaption}
              simulationType={activeTopic.simulationType}
              simulationTitle={activeTopic.simulationTitle}
            />
          )}

          {workspaceTab === "examples" && (
            <div className="space-y-4">
              {activeTopic.solvedExamples.map((ex) => (
                <SolvedExampleCard key={ex.id} example={ex} />
              ))}
            </div>
          )}

          {workspaceTab === "videos" && (
            <TopicVideoPlayer
              videos={activeTopic.youtubeVideos}
              topicTitle={activeTopic.title}
              topicId={activeTopic.id}
            />
          )}

          {workspaceTab === "quiz" && (
            <div className="space-y-4">
              {quizInProgress && (
                <div className="rounded-2xl bg-[#14281D] text-[#FBF8F1] px-4 py-3 flex items-center justify-between gap-2 text-xs font-bold">
                  <span className="inline-flex items-center gap-2">
                    <Lock className="w-3.5 h-3.5 text-[#F3C853]" />
                    Closed-Book Quiz Mode Active — LMR, Formulas &amp; PYQs are locked until submission.
                  </span>
                  <span>Pass Baseline: 70%</span>
                </div>
              )}
              <AdaptiveQuiz
                chapterId={chapter.id}
                questions={chapter.quiz}
                topics={chapter.topics}
                onActiveStateChange={(active) => setQuizInProgress(active)}
                onSaveResult={(chId, score, total, wrongIds) => {
                  saveQuizResult(chId, score, total, wrongIds);
                  setQuizInProgress(false);
                  if (total > 0 && score / total >= 0.7) {
                    setGuidedGateNotice(null);
                    if (preferredMode === "guided" && !isTopicCompleted(activeTopic.id)) {
                      toggleTopicComplete(activeTopic.id);
                    }
                  }
                }}
                onReviseTopic={(tId, tricky) => {
                  setQuizInProgress(false);
                  setSelectedTopicId(tId);
                  setHighlightWords(tricky);
                  setWorkspaceTab("notes");
                }}
              />
            </div>
          )}
          {/* Previous / Next Topic Navigation Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#ECE4DA]">
            {prevTopic ? (
              <button
                type="button"
                onClick={() => handleSelectTopic(prevTopic, "notes")}
                className="inline-flex items-center gap-2 rounded-full bg-white border border-[#ECE4DA] px-4 py-2.5 text-xs font-bold text-[#111827] hover:border-[#FF8C69]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Previous: {prevTopic.title}</span>
              </button>
            ) : (
              <span />
            )}

            {nextTopic ? (
              <button
                type="button"
                onClick={() => handleSelectTopic(nextTopic, "notes")}
                className="inline-flex items-center gap-2 rounded-full bg-[#FF8C69] hover:bg-[#F57C57] px-5 py-2.5 text-xs font-extrabold text-white shadow-xs"
              >
                <span>Next: {nextTopic.title} →</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setTopicWindowOpen(false);
                  setQuizInProgress(false);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[#111827] px-5 py-2.5 text-xs font-extrabold text-white"
              >
                <span>Finish &amp; Return to Map</span>
              </button>
            )}
          </div>
        </section>
      )}

      {/* Tricky Word Pop-Out Modal */}
      <TrickyWordModal
        word={activeTrickyWord}
        isLoading={wordLookupLoading}
        onClose={() => {
          setWordLookupLoading(false);
          setActiveTrickyWord(null);
        }}
        onOpenInteractiveModel={() => setWorkspaceTab("model")}
        onLearnMore={() => setWorkspaceTab("videos")}
      />

      {/* Post-Completion Mastery Toolkit Drawer */}
      <MasteryToolkit
        key={toolkitInitialTab}
        open={toolkitOpen}
        initialTab={toolkitInitialTab}
        chapter={chapter}
        onClose={() => setToolkitOpen(false)}
        onSaveQuizResult={saveQuizResult}
        onReviseTopic={handleReviseFromQuiz}
      />

      {/* Interactive Chapter Glossary Drawer */}
      <GlossaryDrawer
        open={glossaryOpen}
        onClose={() => setGlossaryOpen(false)}
        chapter={chapter}
        onJumpToTopic={(topicId, wordKey) => {
          setSelectedTopicId(topicId);
          setWorkspaceTab("notes");
          setHighlightWords([wordKey]);
          setGlossaryOpen(false);
        }}
      />
    </main>
  );
}

export default function ChapterWorkspacePage({
  params,
}: {
  params: Promise<{ chapterId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10 py-8">
          <div className="h-10 w-64 rounded-2xl bg-white/70 animate-pulse" />
        </main>
      }
    >
      <ChapterWorkspaceContent params={params} />
    </Suspense>
  );
}
