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
  Calendar,
  Eye,
  CheckCircle2,
  Play,
  Square,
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
  findRichTopicMatch,
  isGenericDynamicResponse,
} from "@/data/richTopics";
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
import { CalendarView, RescuePlanView } from "@/components/CalendarAndRescue";

type ActiveTab =
  | "home"
  | "study"
  | "wellbeing"
  | "focus"
  | "exam"
  | "graph"
  | "calendar"
  | "rescue";

const PRIMARY_NAV: { id: ActiveTab; label: string; icon: React.ElementType }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "study", label: "Study", icon: BookOpen },
  { id: "wellbeing", label: "Wellbeing", icon: Heart },
  { id: "focus", label: "Focus Space", icon: Timer },
  { id: "exam", label: "Mock Exam", icon: FileText },
];

const DEMO_STEPS: {
  tab: ActiveTab;
  phaseLabel: string;
  title: string;
  caption: string;
  impactNote: string;
  selectPhotosynthesis?: boolean;
  simulateSignal?: boolean;
  simulateExamPass?: boolean;
}[] = [
  {
    tab: "home",
    phaseLabel: "1 · Calm Entry",
    title: "Zero Clutter, Zero Shame",
    caption:
      "Maya opens Ryze. Instead of a wall of deadlines, AI auto-builds Today's 3-Step Calm Plan and protects her momentum.",
    impactNote: "Cognitive load reduced before studying even begins.",
  },
  {
    tab: "study",
    phaseLabel: "2 · Playable Concept",
    title: "Photosynthesis: Seed → Leaf → Lab",
    caption:
      "Maya searches Photosynthesis. The 4-stage animated model (Seed → Sprout → Leaf Zoom → Chloroplast) makes the concept visual and playable.",
    impactNote: "Dyslexic Mode ON · Focus Card Reader active.",
    selectPhotosynthesis: true,
  },
  {
    tab: "study",
    phaseLabel: "3 · Understanding Happening",
    title: "Silent Signal Tracking & Word Pop-Outs",
    caption:
      "Now Maya taps tricky words and audio cues. Ryze silently logs her visual/audio affinity—no pop quizzes or red marks.",
    impactNote: "+1 Word Lookup & Audio Signal logged automatically.",
    selectPhotosynthesis: true,
    simulateSignal: true,
  },
  {
    tab: "graph",
    phaseLabel: "4 · Guided Path",
    title: "Clear Step 1 → Step 2 → Step 3 Path",
    caption:
      "The Guided Path shows exactly what foundation comes first, so slow learners never feel lost in a complex map.",
    impactNote: "Prerequisite gap checked · Next step auto-picked.",
  },
  {
    tab: "exam",
    phaseLabel: "5 · Low-Pressure Test",
    title: "Exam Bridge: Plain Words → 4-Step Answer",
    caption:
      "Maya takes a calm test on Photosynthesis. AI highlights 'What You Got Right' first and structures her thoughts into a 4-step exam outline.",
    impactNote: "Photosynthesis status upgraded to Exam-Ready!",
    selectPhotosynthesis: true,
    simulateExamPass: true,
  },
  {
    tab: "wellbeing",
    phaseLabel: "6 · Measurable Impact",
    title: "Confidence & Milestone Unlocked",
    caption:
      "Look at the impact: Photosynthesis is Exam-Ready, a new milestone badge is unlocked, and Maya's streak is protected with Grace Days.",
    impactNote: "100% calm, measurable progress—ready to Reset Demo.",
  },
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
  const [dyslexicMode, setDyslexicMode] = useState<boolean>(true);
  const [demoStepIdx, setDemoStepIdx] = useState<number | null>(null);
  const [demoAutoPlay, setDemoAutoPlay] = useState<boolean>(true);
  const [showFirstWin, setShowFirstWin] = useState<boolean>(true);
  const [homeMood, setHomeMood] = useState<string>("Good");
  const [focusLaunchMinutes, setFocusLaunchMinutes] = useState<number>(15);
  const [focusAutoSignal, setFocusAutoSignal] = useState<number>(0);

  // Phase 3: Persist reader preferences & dyslexicMode per browser session
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = window.localStorage.getItem("ryze_udl_prefs");
      if (saved) {
        const parsed = JSON.parse(saved) as {
          dyslexicMode?: boolean;
          readerPreferences?: ReaderPreferences;
        };
        if (typeof parsed.dyslexicMode === "boolean") {
          setDyslexicMode(parsed.dyslexicMode);
        }
        if (parsed.readerPreferences) {
          setStudent((prev) => ({
            ...prev,
            readerPreferences: parsed.readerPreferences!,
          }));
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(
        "ryze_udl_prefs",
        JSON.stringify({
          dyslexicMode,
          readerPreferences: student.readerPreferences,
        })
      );
    } catch {
      // ignore storage errors
    }
  }, [dyslexicMode, student.readerPreferences]);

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
        const richMatch = topicQuery ? findRichTopicMatch(topicQuery) : null;
        if (richMatch && (mappedConcepts.length === 0 || isGenericDynamicResponse(mappedConcepts[0]))) {
          setConcepts([richMatch]);
          setSelectedConceptId(richMatch.id);
        } else if (mappedConcepts.length > 0) {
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
        const richMatch = topicQuery ? findRichTopicMatch(topicQuery) : null;
        if (richMatch) {
          setConcepts([richMatch]);
          setSelectedConceptId(richMatch.id);
        } else if (!topicQuery) {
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

  const handleToggleDyslexicMode = () => {
    const next = !dyslexicMode;
    setDyslexicMode(next);
    setStudent((prev) => ({
      ...prev,
      readerPreferences: next
        ? {
            ...prev.readerPreferences,
            font: "lexend",
            tint: "warm-cream",
            fontSize: 18,
            lineHeight: 1.9,
            letterSpacing: 0.04,
            readingRuler: true,
          }
        : {
            ...prev.readerPreferences,
            font: "jakarta",
            tint: "warm-cream",
            fontSize: 16,
            lineHeight: 1.55,
            letterSpacing: 0,
            readingRuler: false,
          },
    }));
  };

  const applyDemoStep = useCallback((idx: number) => {
    const step = DEMO_STEPS[idx];
    if (!step) return;
    setDemoStepIdx(idx);
    if (step.selectPhotosynthesis) {
      const rich = findRichTopicMatch("photosynthesis");
      if (rich) {
        setConcepts((prev) =>
          prev.some((c) => c.id === rich.id) ? prev : [rich, ...prev]
        );
        setSelectedConceptId(rich.id);
      }
    }
    if (step.simulateSignal) {
      setMasteryStates((prev) =>
        prev.map((m) =>
          m.conceptId === "concept-photosynthesis"
            ? {
                ...m,
                wordLookups: m.wordLookups + 1,
                visualAffinity: Math.min(1, Number((m.visualAffinity + 0.05).toFixed(2))),
              }
            : m
        )
      );
    }
    if (step.simulateExamPass) {
      setMasteryStates((prev) => {
        const exists = prev.some((m) => m.conceptId === "concept-photosynthesis");
        if (!exists) {
          return [
            ...prev,
            {
              studentId: "demo-visual",
              conceptId: "concept-photosynthesis",
              status: "exam-ready",
              visualAffinity: 0.85,
              audioAffinity: 0.6,
              analogyAffinity: 0.8,
              recoveryCount: 1,
              wordLookups: 3,
            },
          ];
        }
        return prev.map((m) =>
          m.conceptId === "concept-photosynthesis"
            ? { ...m, status: "exam-ready" }
            : m
        );
      });
      setMilestones((prev) => {
        if (prev.some((m) => m.id === "gm-demo-photo")) return prev;
        return [
          {
            id: "gm-demo-photo",
            studentId: "demo-visual",
            badgeType: "bridge",
            title: "Exam-Ready: Photosynthesis",
            reflectionNote:
              "Explained chlorophyll, sunlight, water, and glucose in plain words and structured a 4-step exam answer.",
            unlockedAt: "Just now (Live Demo)",
          },
          ...prev,
        ];
      });
    }
    setActiveTab(step.tab);
  }, []);

  useEffect(() => {
    if (demoStepIdx === null || !demoAutoPlay) return;
    const timer = window.setTimeout(() => {
      if (demoStepIdx < DEMO_STEPS.length - 1) {
        applyDemoStep(demoStepIdx + 1);
      } else {
        setDemoAutoPlay(false);
      }
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [demoStepIdx, demoAutoPlay, applyDemoStep]);

  const handleToggleDemo = () => {
    if (demoStepIdx !== null) {
      setDemoStepIdx(null);
      return;
    }
    setDemoAutoPlay(true);
    applyDemoStep(0);
  };

  const handleResetDemo = () => {
    setDemoStepIdx(null);
    setDemoAutoPlay(true);
    setDyslexicMode(true);
    setConcepts(CONCEPT_NODES);
    setSelectedConceptId(CONCEPT_NODES[0].id);
    setMasteryStates(INITIAL_MASTERY);
    setMilestones(INITIAL_MILESTONES);
    setStudent({
      ...INITIAL_STUDENT,
      id: "demo-visual",
      name: "Maya (Visual)",
    });
    setActiveTopicQuery("");
    setTopicInput("");
    setActiveTab("home");
    void loadBackendData("demo-visual");
  };

  if (activeTab === "focus") {
    return (
      <div className="relative">
        <CalmCoStudy
          peers={CO_STUDY_PEERS}
          concepts={concepts}
          selectedConcept={selectedConcept}
          initialMinutes={focusLaunchMinutes}
          autoStartSignal={focusAutoSignal}
          onExitFocus={() => setActiveTab("home")}
          onCompleteFocusBlock={(mins) => {
            setStudent((prev) => ({
              ...prev,
              activeDaysCount: prev.activeDaysCount + 1,
            }));
            setMilestones((prev) => [
              {
                id: `gm-focus-${Date.now()}`,
                studentId: student.id,
                badgeType: "calm-focus",
                title: `${mins}m Calm Focus Block`,
                reflectionNote: `Completed a zero-pressure focus block on ${selectedConcept.title}.`,
                unlockedAt: "Just now",
              },
              ...prev,
            ]);
          }}
        />
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen bg-[#FBF8F1] text-[#11221A] flex flex-col md:flex-row ${
        dyslexicMode
          ? "font-[family-name:var(--font-lexend)] tracking-[0.02em]"
          : "font-[family-name:var(--font-jakarta)]"
      }`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-full focus:bg-[#13281F] focus:text-[#F3C853] focus:text-xs focus:font-bold"
      >
        Skip to main content
      </a>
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
          <nav aria-label="Primary navigation" className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-1 gap-1.5">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? "page" : undefined}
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
                onClick={() => setActiveTab("calendar")}
                className={`w-full px-3 py-2 rounded-xl text-left text-sm flex items-center gap-3 transition-colors cursor-pointer ${
                  activeTab === "calendar"
                    ? "bg-[#FBF8F1] text-[#11221A] font-bold"
                    : "text-[#C4CFC8] hover:text-white hover:bg-white/5"
                }`}
              >
                <Calendar className="w-4 h-4 text-[#9BB0A4]" />
                <span>Calendar</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("rescue")}
                className={`w-full px-3 py-2 rounded-xl text-left text-sm flex items-center gap-3 transition-colors cursor-pointer ${
                  activeTab === "rescue"
                    ? "bg-[#FBF8F1] text-[#11221A] font-bold"
                    : "text-[#C4CFC8] hover:text-white hover:bg-white/5"
                }`}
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
                aria-label="Search or enter any topic to learn"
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

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleToggleDemo}
              className={`h-10 px-3.5 rounded-full border inline-flex items-center gap-1.5 text-xs font-bold transition-colors cursor-pointer ${
                demoStepIdx !== null
                  ? "bg-[#D97757] border-[#D97757] text-white"
                  : "bg-[#F3C853] border-[#D99B26]/50 text-[#11221A] hover:bg-[#e5b93f]"
              }`}
            >
              {demoStepIdx !== null ? (
                <>
                  <Square className="w-3 h-3 fill-current" />
                  <span>Stop Demo</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Run Demo</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleToggleDyslexicMode}
              aria-pressed={dyslexicMode}
              title="Switch between Dyslexic-friendly reading mode and Standard mode"
              className={`h-10 px-3.5 rounded-full border inline-flex items-center gap-1.5 text-xs font-bold transition-colors cursor-pointer ${
                dyslexicMode
                  ? "bg-[#13281F] border-[#13281F] text-[#F3C853]"
                  : "bg-white border-[#E6E0D4] text-[#11221A] hover:bg-[#F4EFE4]"
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{dyslexicMode ? "Dyslexic Mode: ON" : "Standard Mode"}</span>
            </button>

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
        <main id="main-content" className="flex-1 px-6 sm:px-10 py-6 max-w-6xl w-full mx-auto">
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

                  {/* 7-Day Week Strip (from ryzeapp.org YOUR STREAK) */}
                  <div className="pt-2 grid grid-cols-7 gap-1.5 max-w-md">
                    {[
                      { day: "Mon", state: "done" },
                      { day: "Tue", state: "done" },
                      { day: "Wed", state: "rest" },
                      { day: "Thu", state: "today" },
                      { day: "Fri", state: "ahead" },
                      { day: "Sat", state: "ahead" },
                      { day: "Sun", state: "ahead" },
                    ].map((d) => (
                      <button
                        key={d.day}
                        type="button"
                        onClick={() => setActiveTab("calendar")}
                        className={`py-1.5 px-1 rounded-xl text-center text-[10px] font-bold border transition-colors cursor-pointer ${
                          d.state === "today"
                            ? "bg-[#F3C853] border-[#F3C853] text-[#11221A]"
                            : d.state === "done"
                            ? "bg-white/15 border-white/15 text-white"
                            : d.state === "rest"
                            ? "bg-white/5 border-white/10 text-[#9BB0A4]"
                            : "bg-transparent border-white/10 text-[#6D8276]"
                        }`}
                      >
                        <span className="block">{d.day}</span>
                        <span className="text-[9px] font-normal">
                          {d.state === "today"
                            ? "Today"
                            : d.state === "done"
                            ? "✓"
                            : d.state === "rest"
                            ? "Rest"
                            : "·"}
                        </span>
                      </button>
                    ))}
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

              {/* YOUR FIRST WIN + 5-Mood Check-In (from ryzeapp.org/home) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {showFirstWin && (
                  <div className="lg:col-span-6 rounded-3xl bg-white border border-[#E6E0D4] p-5 flex flex-wrap items-center justify-between gap-3 shadow-[0_2px_12px_rgba(17,34,26,0.03)]">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-[#D97757]">
                        Your First Win
                      </p>
                      <h3 className="text-sm font-bold text-[#11221A] mt-0.5">
                        Try one 10-minute focus session
                      </h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setFocusLaunchMinutes(10);
                          setFocusAutoSignal((s) => s + 1);
                          setActiveTab("focus");
                        }}
                        className="px-4 py-2 rounded-full bg-[#13281F] text-[#F3C853] text-xs font-bold cursor-pointer"
                      >
                        Start 10 minutes
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowFirstWin(false)}
                        className="px-3 py-2 rounded-full text-xs font-semibold text-[#5A6B61] hover:text-[#11221A] cursor-pointer"
                      >
                        Not now
                      </button>
                    </div>
                  </div>
                )}

                <div
                  className={`${
                    showFirstWin ? "lg:col-span-6" : "lg:col-span-12"
                  } rounded-3xl bg-white border border-[#E6E0D4] p-5 flex flex-wrap items-center justify-between gap-3 shadow-[0_2px_12px_rgba(17,34,26,0.03)]`}
                >
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#2F6B4F]">
                      Wellbeing Check-In
                    </p>
                    <p className="text-xs font-bold text-[#11221A] mt-0.5">
                      How are you feeling right now?
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {["Rough", "Low", "Okay", "Good", "Great"].map((mood) => (
                      <button
                        key={mood}
                        type="button"
                        onClick={() => setHomeMood(mood)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                          homeMood === mood
                            ? "bg-[#13281F] border-[#13281F] text-[#F3C853]"
                            : "bg-[#FBF8F1] border-[#E6E0D4] text-[#5A6B61] hover:text-[#11221A]"
                        }`}
                      >
                        {mood}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Study Today's Plan + Next Exam (AI Auto-Generated) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-7 rounded-3xl bg-white border border-[#E6E0D4] p-6 space-y-4 shadow-[0_2px_12px_rgba(17,34,26,0.03)]">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#2F6B4F]">
                        Study · Today&apos;s Calm Plan (AI Auto-Picked)
                      </p>
                      <h3 className="text-lg font-bold text-[#11221A] mt-0.5">
                        3 Light Steps — Zero Manual Setup
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab("rescue")}
                      className="text-xs font-bold text-[#D97757] hover:underline cursor-pointer"
                    >
                      Rescue plan →
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {[
                      {
                        step: "1. Visual & Playable Lab (10m)",
                        detail: selectedConcept.title,
                        action: () => setActiveTab("study"),
                      },
                      {
                        step: "2. 15m Calm Focus Block",
                        detail: "Gentle timer + quiet room",
                        action: () => setActiveTab("focus"),
                      },
                      {
                        step: "3. 1-Minute Confidence Check",
                        detail: "Speak or tap blocks—no blank page",
                        action: () => setActiveTab("exam"),
                      },
                    ].map((row) => (
                      <button
                        key={row.step}
                        type="button"
                        onClick={row.action}
                        className="w-full rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] hover:border-[#2F6B4F] px-4 py-3 flex items-center justify-between text-left transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <CheckCircle2 className="w-4 h-4 text-[#2F6B4F] shrink-0" />
                          <div>
                            <p className="text-xs font-bold text-[#11221A]">{row.step}</p>
                            <p className="text-[11px] text-[#5A6B61]">{row.detail}</p>
                          </div>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-[#5A6B61]" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 rounded-3xl bg-white border border-[#E6E0D4] p-6 flex flex-col justify-between space-y-4 shadow-[0_2px_12px_rgba(17,34,26,0.03)]">
                  <div className="space-y-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F3C853]/30 text-[#11221A] text-[11px] font-bold">
                      Next Exam · Mon, Dec 21
                    </span>
                    <h3 className="text-lg font-bold text-[#11221A]">
                      {selectedConcept.title} Check-In
                    </h3>
                    <p className="text-xs text-[#5A6B61] leading-relaxed">
                      Readiness: <strong className="text-[#11221A]">{ringPct}%</strong>. Practice explaining it out loud in 60 seconds to boost confidence.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab("exam")}
                      className="flex-1 py-2.5 px-4 rounded-full bg-[#13281F] text-[#FBF8F1] text-xs font-bold cursor-pointer"
                    >
                      Quick Mock Exam
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("calendar")}
                      className="py-2.5 px-4 rounded-full bg-[#FBF8F1] border border-[#E6E0D4] text-[#11221A] text-xs font-bold cursor-pointer"
                    >
                      Calendar
                    </button>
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
              onConfidenceBoost={(note) => {
                setMilestones((prev) => [
                  {
                    id: `gm-win-${Date.now()}`,
                    studentId: student.id,
                    badgeType: "effort",
                    title: "Daily Confidence Win",
                    reflectionNote: note,
                    unlockedAt: "Just now",
                  },
                  ...prev,
                ]);
              }}
            />
          )}

          {activeTab === "calendar" && (
            <CalendarView
              concepts={concepts}
              onStartStudy={(id) => {
                setSelectedConceptId(id);
                setActiveTab("study");
              }}
            />
          )}

          {activeTab === "rescue" && (
            <RescuePlanView
              concepts={concepts}
              onApplyRescue={(id) => {
                handleUseGraceDay();
                setSelectedConceptId(id);
                setActiveTab("study");
              }}
            />
          )}
        </main>

        {/* Floating Interactive Demo Walkthrough Controller */}
        {demoStepIdx !== null && (
          <div
            role="region"
            aria-live="polite"
            aria-label="Guided demo controller"
            className="fixed bottom-5 right-5 z-50 max-w-sm w-[calc(100%-2.5rem)] rounded-3xl bg-[#13281F] text-[#FBF8F1] border border-[#254436] p-4 shadow-xl space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#F3C853]">
                Automated Demo · Step {demoStepIdx + 1} of {DEMO_STEPS.length}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDemoAutoPlay((v) => !v)}
                  className="text-[11px] font-semibold text-[#F3C853] hover:underline cursor-pointer"
                >
                  {demoAutoPlay ? "Pause" : "Auto-Play"}
                </button>
                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="text-[11px] font-semibold text-[#D97757] hover:underline cursor-pointer"
                >
                  Reset Demo
                </button>
              </div>
            </div>
            <div className="h-1 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full bg-[#F3C853] transition-all duration-500"
                style={{
                  width: `${Math.round(((demoStepIdx + 1) / DEMO_STEPS.length) * 100)}%`,
                }}
              />
            </div>
            <div>
              <span className="inline-flex px-2 py-0.5 rounded-full bg-white/10 text-[#F3C853] text-[10px] font-bold mb-1">
                {DEMO_STEPS[demoStepIdx].phaseLabel}
              </span>
              <p className="text-sm font-bold text-white">
                {DEMO_STEPS[demoStepIdx].title}
              </p>
              <p className="text-xs text-[#D6DFD9] mt-0.5 leading-relaxed">
                {DEMO_STEPS[demoStepIdx].caption}
              </p>
              <p className="text-[11px] font-semibold text-[#DCE8D5] mt-1.5">
                ✓ Impact: {DEMO_STEPS[demoStepIdx].impactNote}
              </p>
            </div>
            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                disabled={demoStepIdx === 0}
                onClick={() => {
                  setDemoAutoPlay(false);
                  applyDemoStep(demoStepIdx - 1);
                }}
                className="px-3 py-1.5 rounded-full bg-white/10 text-xs font-semibold text-white disabled:opacity-40 cursor-pointer"
              >
                ← Prev
              </button>
              <button
                type="button"
                onClick={() => {
                  setDemoAutoPlay(false);
                  if (demoStepIdx < DEMO_STEPS.length - 1) {
                    applyDemoStep(demoStepIdx + 1);
                  } else {
                    handleResetDemo();
                  }
                }}
                className="px-4 py-1.5 rounded-full bg-[#F3C853] text-[#11221A] text-xs font-bold cursor-pointer"
              >
                {demoStepIdx < DEMO_STEPS.length - 1 ? "Next Step →" : "Reset & Finish ✓"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
