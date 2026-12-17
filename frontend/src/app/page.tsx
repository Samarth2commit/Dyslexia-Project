"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Home,
  BookOpen,
  Heart,
  Timer,
  FileText,
  Network,
  LifeBuoy,
  Search,
  Bell,
  ChevronDown,
  Flame,
  Snowflake,
  RotateCcw,
  ArrowRight,
  ChevronRight,
  Wifi,
  WifiOff,
} from "lucide-react";
import {
  CONCEPT_NODES,
  CO_STUDY_PEERS,
  GLOSSARY_TERMS,
  INITIAL_MASTERY,
  INITIAL_MILESTONES,
  INITIAL_STUDENT,
} from "@/data/mockUdlData";
import {
  ConceptNode,
  ExamPracticeAttempt,
  GrowthMilestone,
  MasteryState,
  ReaderPreferences,
  Student,
} from "@/types/udl";
import {
  fetchConcepts,
  fetchUnderstandingGraph,
  mapApiConceptToNode,
  mapApiMasteryStatus,
  mapGraphToMasteryStates,
  postSignal,
} from "@/lib/api";
import { AdaptiveReader } from "@/components/AdaptiveReader";
import { UnderstandingGraph } from "@/components/UnderstandingGraph";
import { ExamExpressionBridge } from "@/components/ExamExpressionBridge";
import { PrivateGrowthMirror } from "@/components/PrivateGrowthMirror";
import { CalmCoStudy } from "@/components/CalmCoStudy";

type ActiveTab = "home" | "study" | "wellbeing" | "focus" | "exam" | "graph";

const PRIMARY_NAV: { id: ActiveTab; label: string; icon: React.ElementType }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "study", label: "Study", icon: BookOpen },
  { id: "wellbeing", label: "Wellbeing", icon: Heart },
  { id: "focus", label: "Focus Space", icon: Timer },
  { id: "exam", label: "Mock Exam", icon: FileText },
];

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("home");
  const [concepts, setConcepts] = useState<ConceptNode[]>(CONCEPT_NODES);
  const [selectedConceptId, setSelectedConceptId] = useState<string>(
    CONCEPT_NODES[0].id
  );
  const [student, setStudent] = useState<Student>({
    ...INITIAL_STUDENT,
    id: "demo-visual",
    name: "Maya (Visual)",
  });
  const [masteryStates, setMasteryStates] = useState<MasteryState[]>(INITIAL_MASTERY);
  const [milestones, setMilestones] = useState<GrowthMilestone[]>(INITIAL_MILESTONES);
  const [topicInput, setTopicInput] = useState<string>("");
  const [activeTopicQuery, setActiveTopicQuery] = useState<string>("");
  const [apiConnected, setApiConnected] = useState<boolean>(false);
  const [isLoadingTopic, setIsLoadingTopic] = useState<boolean>(false);

  const loadBackendData = useCallback(
    async (studentId: string, topicQuery?: string) => {
      setIsLoadingTopic(true);
      try {
        const [apiConcepts, apiGraph] = await Promise.all([
          fetchConcepts(studentId, topicQuery),
          fetchUnderstandingGraph(studentId),
        ]);
        const mappedConcepts = apiConcepts.map((c, idx) =>
          mapApiConceptToNode(c, idx)
        );
        if (mappedConcepts.length > 0) {
          setConcepts(mappedConcepts);
          setSelectedConceptId((prev) =>
            mappedConcepts.some((c) => c.id === prev)
              ? prev
              : mappedConcepts[0].id
          );
        }
        setMasteryStates(mapGraphToMasteryStates(apiGraph));
        setStudent((prev) => ({
          ...prev,
          id: studentId,
          name: studentId === "demo-audio" ? "Leo (Audio)" : "Maya (Visual)",
          preferredModality:
            apiGraph.preferred_mode === "audio_first" ? "audio" : "visual",
          graceDaysRemaining: apiGraph.personal_growth_milestones.grace_days,
        }));
        const apiMilestones: GrowthMilestone[] = [
          ...apiGraph.personal_growth_milestones.unlocked_badges.map((b, i) => ({
            id: `api-badge-${i}`,
            studentId,
            badgeType: "bridge" as const,
            title: b,
            reflectionNote: "Unlocked through calm adaptive practice.",
            unlockedAt: "Recent",
          })),
          ...apiGraph.personal_growth_milestones.recovery_badges.map((b, i) => ({
            id: `api-rec-${i}`,
            studentId,
            badgeType: "recovery" as const,
            title: b,
            reflectionNote:
              apiGraph.personal_growth_milestones.what_improved[i] ??
              "Zero-pressure recovery pace.",
            unlockedAt: "Active",
          })),
        ];
        if (apiMilestones.length > 0) {
          setMilestones(apiMilestones);
        }
        setApiConnected(true);
      } catch {
        setApiConnected(false);
        if (!topicQuery) {
          setConcepts(CONCEPT_NODES);
        }
      } finally {
        setIsLoadingTopic(false);
      }
    },
    []
  );

  useEffect(() => {
    void loadBackendData(student.id, activeTopicQuery || undefined);
  }, [student.id, activeTopicQuery, loadBackendData]);

  const selectedConcept =
    concepts.find((c) => c.id === selectedConceptId) ?? concepts[0] ?? CONCEPT_NODES[0];

  const readyCount = masteryStates.filter((m) => m.status === "exam-ready").length;
  const totalConcepts = Math.max(1, concepts.length);
  const ringPct = Math.round((readyCount / totalConcepts) * 100);

  const handleTopicSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveTopicQuery(topicInput.trim());
    setActiveTab("study");
  };

  const handleSwitchProfile = () => {
    const nextId = student.id === "demo-visual" ? "demo-audio" : "demo-visual";
    setStudent((prev) => ({
      ...prev,
      id: nextId,
      name: nextId === "demo-audio" ? "Leo (Audio)" : "Maya (Visual)",
      preferredModality: nextId === "demo-audio" ? "audio" : "visual",
    }));
  };

  const handleUpdatePreferences = (prefs: Partial<ReaderPreferences>) => {
    setStudent((prev) => ({
      ...prev,
      readerPreferences: { ...prev.readerPreferences, ...prefs },
    }));
  };

  const handleLogSignal = async (
    signal: "word_lookup" | "audio_play" | "visual_dwell",
    word?: string
  ) => {
    setMasteryStates((prev) =>
      prev.map((m) => {
        if (m.conceptId !== selectedConceptId) return m;
        if (signal === "word_lookup") {
          return { ...m, wordLookups: m.wordLookups + 1 };
        }
        if (signal === "audio_play") {
          return {
            ...m,
            audioAffinity: Math.min(1, Number((m.audioAffinity + 0.04).toFixed(2))),
          };
        }
        return {
          ...m,
          visualAffinity: Math.min(1, Number((m.visualAffinity + 0.03).toFixed(2))),
        };
      })
    );

    try {
      const signalType =
        signal === "word_lookup"
          ? "word_tap"
          : signal === "audio_play"
          ? "audio_play"
          : "visual_focus";
      const res = await postSignal({
        student_id: student.id,
        concept_id: selectedConcept.id,
        signal_type: signalType,
        word,
        dwell_ms: signal === "visual_dwell" ? 1600 : 800,
      });
      setMasteryStates((prev) =>
        prev.map((m) =>
          m.conceptId === selectedConcept.id
            ? {
                ...m,
                status: mapApiMasteryStatus(res.updated_mastery.status),
                visualAffinity: res.updated_mastery.visual_affinity,
                audioAffinity: res.updated_mastery.audio_affinity,
                wordLookups: res.updated_mastery.signal_count,
              }
            : m
        )
      );
    } catch {
      // Keep local optimistic update when offline
    }
  };

  const handleCompleteBridgeAttempt = (attempt: ExamPracticeAttempt) => {
    setMasteryStates((prev) =>
      prev.map((m) =>
        m.conceptId === attempt.conceptId ? { ...m, status: "exam-ready" } : m
      )
    );

    const conceptTitle =
      concepts.find((c) => c.id === attempt.conceptId)?.title ?? "Concept";

    setMilestones((prev) => [
      {
        id: `gm-${Date.now()}`,
        studentId: student.id,
        badgeType: "bridge",
        title: `Exam-Ready: ${conceptTitle}`,
        reflectionNote: `Structured a 4-step exam answer via ${attempt.inputMode.replace("-", " ")}.`,
        unlockedAt: "Just now",
      },
      ...prev,
    ]);
  };

  const handleUseGraceDay = () => {
    if (student.graceDaysRemaining <= 0) return;
    setStudent((prev) => ({
      ...prev,
      graceDaysRemaining: prev.graceDaysRemaining - 1,
    }));
  };

  return (
    <div className="min-h-screen bg-[#FBF8F1] text-[#11221A] flex flex-col md:flex-row">
      {/* Ryze Deep Forest Sidebar */}
      <aside className="w-full md:w-64 shrink-0 bg-[#0F2119] text-[#FBF8F1] px-4 py-6 flex flex-col justify-between">
        <div className="space-y-8">
          {/* Brand Logo */}
          <div className="px-3">
            <button
              type="button"
              onClick={() => setActiveTab("home")}
              className="text-2xl font-extrabold tracking-tight text-white cursor-pointer"
            >
              ryze<span className="text-[#F3C853]">.</span>
            </button>
          </div>

          {/* Primary Navigation */}
          <nav className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-1 gap-1.5">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full px-3 py-2.5 rounded-2xl text-left flex items-center gap-3.5 transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#FBF8F1] text-[#11221A] font-bold shadow-sm"
                      : "text-[#C4CFC8] hover:text-white hover:bg-white/5 font-medium"
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                      isActive ? "bg-[#F3C853] text-[#11221A]" : "text-[#9BB0A4]"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="text-sm truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Shortcuts Section (exact Ryze structure) */}
          <div className="hidden md:block space-y-2 pt-4">
            <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-[#6D8276]">
              Shortcuts
            </p>
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => setActiveTab("graph")}
                className={`w-full px-3 py-2 rounded-xl text-left text-sm flex items-center gap-3 transition-colors cursor-pointer ${
                  activeTab === "graph"
                    ? "bg-[#FBF8F1] text-[#11221A] font-bold"
                    : "text-[#C4CFC8] hover:text-white hover:bg-white/5"
                }`}
              >
                <Network className="w-4 h-4 text-[#9BB0A4]" />
                <span>Understanding Map</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("wellbeing")}
                className="w-full px-3 py-2 rounded-xl text-left text-sm flex items-center gap-3 text-[#C4CFC8] hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
              >
                <LifeBuoy className="w-4 h-4 text-[#9BB0A4]" />
                <span>Rescue my plan</span>
              </button>
            </div>
          </div>
        </div>

        {/* Active Topic Switcher */}
        <div className="hidden md:block pt-6 border-t border-white/10 space-y-2">
          <p className="px-2 text-[10px] font-bold uppercase tracking-widest text-[#6D8276]">
            Active Topic
          </p>
          <div className="space-y-1">
            {concepts.map((node) => {
              const isSelected = node.id === selectedConcept.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedConceptId(node.id)}
                  className={`w-full px-3 py-2 rounded-xl text-left text-xs flex items-center justify-between transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-white/10 text-white font-semibold"
                      : "text-[#9BB0A4] hover:text-white"
                  }`}
                >
                  <span className="truncate">{node.title}</span>
                  {isSelected && <ChevronRight className="w-3.5 h-3.5 text-[#F3C853]" />}
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Warm Cream Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Utility Header Bar */}
        <header className="px-6 sm:px-10 pt-5 pb-2 flex flex-wrap items-center justify-between gap-2.5">
          <form onSubmit={handleTopicSearch} className="flex items-center gap-2 flex-1 max-w-md">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-[#5A6B61] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
                placeholder="Learn any topic (e.g. binary search, photosynthesis)..."
                className="w-full h-10 pl-9 pr-3 rounded-full bg-white border border-[#E6E0D4] text-xs text-[#11221A] placeholder-[#8B9890] focus:outline-none focus:border-[#2F6B4F]"
              />
            </div>
            <button
              type="submit"
              disabled={isLoadingTopic}
              className="h-10 px-4 rounded-full bg-[#13281F] hover:bg-[#1B362A] text-[#FBF8F1] text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {isLoadingTopic ? "Loading..." : "Explore"}
            </button>
          </form>

          <div className="flex items-center gap-2.5">
            <span
              className={`h-10 px-3 rounded-full border inline-flex items-center gap-1.5 text-[11px] font-semibold ${
                apiConnected
                  ? "bg-[#DCE8D5]/70 border-[#B8CFA9] text-[#11221A]"
                  : "bg-white border-[#E6E0D4] text-[#5A6B61]"
              }`}
              title={apiConnected ? "Connected to FastAPI backend" : "Using offline mock data"}
            >
              {apiConnected ? (
                <Wifi className="w-3.5 h-3.5 text-[#2F6B4F]" />
              ) : (
                <WifiOff className="w-3.5 h-3.5 text-[#D97757]" />
              )}
              <span className="hidden sm:inline">
                {apiConnected ? "Live API" : "Offline Demo"}
              </span>
            </span>

          <button
            type="button"
            onClick={() => setActiveTab("wellbeing")}
            className="h-10 px-3.5 rounded-full bg-white border border-[#E6E0D4] inline-flex items-center gap-1.5 text-xs font-semibold text-[#11221A] hover:bg-[#F4EFE4] transition-colors cursor-pointer"
          >
            <Flame className="w-3.5 h-3.5 text-[#5A6B61]" />
            <span>{student.activeDaysCount}d</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("wellbeing")}
            className="relative w-10 h-10 rounded-full bg-white border border-[#E6E0D4] flex items-center justify-center text-[#11221A] hover:bg-[#F4EFE4] transition-colors cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#D97757] text-white text-[10px] font-bold flex items-center justify-center">
              1
            </span>
          </button>

          <button
            type="button"
            onClick={handleSwitchProfile}
            title="Click to switch between demo-visual and demo-audio profiles"
            className="h-10 pl-1.5 pr-3 rounded-full bg-white border border-[#E6E0D4] inline-flex items-center gap-2 text-xs font-semibold text-[#11221A] hover:bg-[#F4EFE4] transition-colors cursor-pointer"
          >
            <span className="w-7 h-7 rounded-full bg-[#DCE8D5] text-[#11221A] font-bold flex items-center justify-center">
              {student.name[0]}
            </span>
            <span>{student.name}</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#5A6B61]" />
          </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 px-6 sm:px-10 py-6 max-w-6xl w-full mx-auto">
          {activeTab === "home" && (
            <div className="space-y-6">
              {/* Greeting Hero */}
              <div className="space-y-3">
                <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#11221A]">
                  Good morning, {student.name}
                  <span className="text-[#D97757]">.</span>
                </h1>
                <p className="text-base text-[#5A6B61]">
                  Two minutes to your calm study plan. Everything else builds from there.
                </p>
                <div>
                  <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-[#DCE8D5] text-[#11221A] text-xs font-medium">
                    Thursday, December 17, 2026
                  </span>
                </div>
              </div>

              {/* Hero Dark Forest Card (exact Ryze card aesthetic) */}
              <div className="rounded-3xl bg-gradient-to-br from-[#13281F] to-[#1B362A] text-[#FBF8F1] p-7 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                <div className="space-y-4">
                  <p className="text-[11px] font-bold uppercase tracking-widest text-[#F3C853]">
                    Your Momentum
                  </p>
                  <div className="flex items-baseline gap-3">
                    <span className="text-5xl font-extrabold tracking-tight text-white">
                      {student.activeDaysCount}
                    </span>
                    <span className="text-sm font-medium text-[#D6DFD9]">
                      calm active days
                    </span>
                  </div>
                  <p className="text-sm text-[#9BB0A4] max-w-md">
                    {student.graceDaysRemaining} rest &amp; grace days ready—no broken-streak shame. Pick up{" "}
                    <span className="text-white font-semibold">{selectedConcept.title}</span>{" "}
                    at your own pace.
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setActiveTab("study")}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F3C853] hover:bg-[#e5b93f] text-[#11221A] text-xs font-bold transition-colors cursor-pointer"
                    >
                      Open Adaptive Reader
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("exam")}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Try Exam Bridge
                    </button>
                  </div>
                </div>

                {/* Right Grace Icons + Circular Ring */}
                <div className="flex flex-col items-end gap-4 self-stretch justify-between">
                  <div className="flex items-center gap-2 text-[#9BB0A4]">
                    <Snowflake className="w-4 h-4 text-[#F3C853]" />
                    <span className="text-xs font-semibold text-white">
                      {student.graceDaysRemaining}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveTab("wellbeing")}
                      className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 cursor-pointer"
                      title="Open Wellbeing Mirror"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div
                    className="w-28 h-28 rounded-full flex items-center justify-center relative"
                    style={{
                      background: `conic-gradient(#F3C853 ${ringPct}%, rgba(255,255,255,0.12) 0)`,
                    }}
                  >
                    <div className="w-24 h-24 rounded-full bg-[#162E24] flex flex-col items-center justify-center text-center">
                      <span className="text-lg font-extrabold text-white">
                        {readyCount}/{totalConcepts}
                      </span>
                      <span className="text-[10px] text-[#9BB0A4]">exam-ready</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3 Quick-Launch Pillars */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  type="button"
                  onClick={() => setActiveTab("study")}
                  className="rounded-3xl bg-white border border-[#E6E0D4] p-6 text-left hover:border-[#2F6B4F]/50 transition-all cursor-pointer shadow-[0_2px_12px_rgba(17,34,26,0.03)]"
                >
                  <span className="inline-flex w-10 h-10 rounded-2xl bg-[#DCE8D5] text-[#2F6B4F] items-center justify-center mb-3">
                    <BookOpen className="w-5 h-5" />
                  </span>
                  <h3 className="text-base font-bold text-[#11221A]">
                    Adaptive Reader
                  </h3>
                  <p className="text-xs text-[#5A6B61] mt-1 leading-relaxed">
                    Dyslexia-friendly fonts, paper tints, chunked visuals, and instant word pop-outs.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("graph")}
                  className="rounded-3xl bg-white border border-[#E6E0D4] p-6 text-left hover:border-[#2F6B4F]/50 transition-all cursor-pointer shadow-[0_2px_12px_rgba(17,34,26,0.03)]"
                >
                  <span className="inline-flex w-10 h-10 rounded-2xl bg-[#F3C853]/25 text-[#B7791F] items-center justify-center mb-3">
                    <Network className="w-5 h-5" />
                  </span>
                  <h3 className="text-base font-bold text-[#11221A]">
                    Understanding Map
                  </h3>
                  <p className="text-xs text-[#5A6B61] mt-1 leading-relaxed">
                    Color-coded mastery nodes, gentle prerequisite checkpoints, and modality tracking.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("exam")}
                  className="rounded-3xl bg-white border border-[#E6E0D4] p-6 text-left hover:border-[#2F6B4F]/50 transition-all cursor-pointer shadow-[0_2px_12px_rgba(17,34,26,0.03)]"
                >
                  <span className="inline-flex w-10 h-10 rounded-2xl bg-[#D97757]/20 text-[#D97757] items-center justify-center mb-3">
                    <FileText className="w-5 h-5" />
                  </span>
                  <h3 className="text-base font-bold text-[#11221A]">
                    Exam Expression Bridge
                  </h3>
                  <p className="text-xs text-[#5A6B61] mt-1 leading-relaxed">
                    Voice brain-dump &amp; visual blocks turned into clean 4-step exam answers.
                  </p>
                </button>
              </div>
            </div>
          )}

          {activeTab === "study" && (
            <AdaptiveReader
              concept={selectedConcept}
              glossaryTerms={GLOSSARY_TERMS}
              preferences={student.readerPreferences}
              onUpdatePreferences={handleUpdatePreferences}
              onLogSignal={handleLogSignal}
              onProceedToBridge={() => setActiveTab("exam")}
            />
          )}

          {activeTab === "graph" && (
            <UnderstandingGraph
              concepts={concepts}
              masteryStates={masteryStates}
              selectedConceptId={selectedConcept.id}
              onSelectConcept={setSelectedConceptId}
              onOpenInReader={(id) => {
                setSelectedConceptId(id);
                setActiveTab("study");
              }}
            />
          )}

          {activeTab === "exam" && (
            <ExamExpressionBridge
              concept={selectedConcept}
              studentId={student.id}
              onCompleteAttempt={handleCompleteBridgeAttempt}
            />
          )}

          {activeTab === "wellbeing" && (
            <PrivateGrowthMirror
              student={student}
              milestones={milestones}
              onUseGraceDay={handleUseGraceDay}
            />
          )}

          {activeTab === "focus" && (
            <CalmCoStudy peers={CO_STUDY_PEERS} concepts={concepts} />
          )}
        </main>
      </div>
    </div>
  );
}
