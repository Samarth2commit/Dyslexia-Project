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
} from "lucide-react";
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

type WorkspaceTab = "notes" | "model" | "examples" | "videos";

function ChapterWorkspaceContent({
  params,
}: {
  params: Promise<{ chapterId: string }>;
}) {
  const { chapterId } = use(params);
  const chapter = SCIENCE1_CHAPTERS.find((c) => c.id === chapterId);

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

  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(
    chapter?.topics[0]?.id ?? null
  );
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>("notes");
  const [activeTrickyWord, setActiveTrickyWord] = useState<TrickyWord | null>(null);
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

  const stats = getChapterStats(chapter.topics.map((t) => t.id));
  const isChapterMastered = stats.percentage === 100;

  const handleSelectTopic = (
    topic: ScienceTopic,
    initialTab: WorkspaceTab = "notes"
  ) => {
    setSelectedTopicId(topic.id);
    setWorkspaceTab(initialTab);
    setHighlightWords([]);
    document
      .getElementById("topic-workspace")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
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

          {/* Quiz & Mastery Toolkit Quick Access */}
          <button
            type="button"
            onClick={() => {
              setToolkitInitialTab("quiz");
              setToolkitOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FF8C69] px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#F57C57] transition-colors"
          >
            <Trophy className="h-3.5 w-3.5" />
            <span>Chapter Quiz</span>
          </button>

          {(isChapterMastered || preferredMode === "library") && (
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
          )}
        </div>
      </div>

      {/* Mode A: Guided Route OR Mode B: Library Mode */}
      {preferredMode === "guided" ? (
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
      )}

      {/* Active Topic Workspace */}
      {activeTopic && (
        <section
          id="topic-workspace"
          aria-label={`Topic workspace: ${activeTopic.title}`}
          className="rounded-[28px] bg-[#FAF6F0] border border-[#ECE4DA] p-5 sm:p-7 space-y-6"
        >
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
              onClick={() => toggleTopicComplete(activeTopic.id)}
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
                  : "Mark Topic Complete"}
              </span>
            </button>
          </div>

          {/* Workspace Section Tabs */}
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            {[
              { id: "notes", label: "Adaptive Notes", icon: BookOpen },
              { id: "model", label: "Diagram & Model", icon: Sliders },
              ...(activeTopic.solvedExamples.length > 0
                ? [{ id: "examples", label: "Solved Examples", icon: Calculator }]
                : []),
              { id: "videos", label: "YouTube Videos", icon: Video },
            ].map((item) => {
              const Icon = item.icon;
              const active = workspaceTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setWorkspaceTab(item.id as WorkspaceTab)}
                  className={`shrink-0 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-bold transition-all ${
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
              onSelectTrickyWord={setActiveTrickyWord}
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
        </section>
      )}

      {/* Tricky Word Pop-Out Modal */}
      <TrickyWordModal
        word={activeTrickyWord}
        onClose={() => setActiveTrickyWord(null)}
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
