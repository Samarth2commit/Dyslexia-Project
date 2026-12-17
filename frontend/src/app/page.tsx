"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Home,
  BookOpen,
  Heart,
  Timer,
  FileText,
  Network,
  LifeBuoy,
  Search,
  Calendar,
  Wifi,
  WifiOff,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  GraduationCap,
  Coffee,
  X,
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
  CalendarPlanEntry,
  ConceptNode,
  ExamPracticeAttempt,
  GamificationSummary,
  GrowthMilestone,
  MasteryState,
  OnboardingProfile,
  ReaderPreferences,
  Student,
  SyllabusTopic,
  WellbeingResponse,
} from "@/types/udl";
import {
  fetchCalendar,
  fetchConcepts,
  fetchGamification,
  fetchOnboarding,
  fetchUnderstandingGraph,
  logStudySession,
  mapApiConceptToNode,
  mapGraphToMasteryStates,
  postSignal,
  postWellbeing,
} from "@/lib/api";
import { AdaptiveReader } from "@/components/AdaptiveReader";
import { UnderstandingGraph } from "@/components/UnderstandingGraph";
import { ExamExpressionBridge } from "@/components/ExamExpressionBridge";
import { PrivateGrowthMirror } from "@/components/PrivateGrowthMirror";
import { CalmCoStudy } from "@/components/CalmCoStudy";
import { CalendarView, RescuePlanView } from "@/components/CalendarAndRescue";
import { MascotAvatar, MascotDrawer } from "@/components/MascotDrawer";
import { OnboardingWizard } from "@/components/OnboardingWizard";
import { MaterialLoader } from "@/components/MaterialLoader";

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
  { id: "graph", label: "Journey Map", icon: Network },
  { id: "calendar", label: "Calendar", icon: Calendar },
  { id: "exam", label: "Mock Exam", icon: FileText },
  { id: "focus", label: "Focus Space", icon: Timer },
  { id: "wellbeing", label: "Wellbeing", icon: Heart },
  { id: "rescue", label: "Rescue Plan", icon: LifeBuoy },
];

const DEFAULT_GAMIFICATION: GamificationSummary = {
  student_id: "demo-visual",
  active_streak: 4,
  streak_freezes: 1,
  grace_days: 2,
  mascot_state: "happy",
  total_learning_hours: 2.5,
  total_learning_minutes: 150,
  unlocked_badges: ["Diagram Navigator"],
  recovery_badges: ["Steady Return"],
  modality_breakdown: { visual: 65, audio: 25, text: 10 },
  heatmap: [],
};

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("home");
  const [concepts, setConcepts] = useState<ConceptNode[]>(CONCEPT_NODES);
  const [selectedConceptId, setSelectedConceptId] = useState<string>(CONCEPT_NODES[0].id);
  const [student, setStudent] = useState<Student>({
    ...INITIAL_STUDENT,
    id: "demo-visual",
    name: "Maya",
  });
  const [masteryStates, setMasteryStates] = useState<MasteryState[]>(INITIAL_MASTERY);
  const [milestones, setMilestones] = useState<GrowthMilestone[]>(INITIAL_MILESTONES);
  const [topicInput, setTopicInput] = useState<string>("");
  const [apiConnected, setApiConnected] = useState<boolean>(false);
  const [isLoadingTopic, setIsLoadingTopic] = useState<boolean>(false);
  const [dyslexicMode, setDyslexicMode] = useState<boolean>(true);

  const [onboarding, setOnboarding] = useState<OnboardingProfile | null>(null);
  const [showOnboarding, setShowOnboarding] = useState<boolean>(false);
  const [calendarPlans, setCalendarPlans] = useState<CalendarPlanEntry[]>([]);
  const [gamification, setGamification] = useState<GamificationSummary>(DEFAULT_GAMIFICATION);
  const [showMascotDrawer, setShowMascotDrawer] = useState<boolean>(false);
  const [mascotPos, setMascotPos] = useState<{ x: number; y: number } | null>(null);
  const suppressMascotClickRef = React.useRef<boolean>(false);
  const mascotDragRef = React.useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    width: number;
    height: number;
    moved: boolean;
  } | null>(null);

  const [wellbeingState, setWellbeingState] = useState<WellbeingResponse | null>(null);
  const [homeMood, setHomeMood] = useState<"rough" | "low" | "okay" | "good" | "great">("good");
  const [focusLaunchMinutes, setFocusLaunchMinutes] = useState<number>(15);
  const [focusAutoSignal, setFocusAutoSignal] = useState<number>(0);

  // Active study session break prompt after 45 minutes
  const [sessionSeconds, setSessionSeconds] = useState<number>(0);
  const [showBreakPrompt, setShowBreakPrompt] = useState<boolean>(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSessionSeconds((s) => {
        const next = s + 1;
        if (next === 45 * 60) {
          setShowBreakPrompt(true);
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Load saved reader preferences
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
      // ignore
    }
  }, []);

  // Global Dyslexia Mode CSS application across ALL routes
  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    root.classList.toggle("dyslexia-mode", dyslexicMode);
    const prefs = student.readerPreferences;
    root.style.setProperty(
      "--dyslexia-line-height",
      String(dyslexicMode ? Math.max(1.8, prefs.lineHeight) : prefs.lineHeight)
    );
    root.style.setProperty(
      "--dyslexia-letter-spacing",
      `${dyslexicMode ? Math.max(0.04, prefs.letterSpacing) : prefs.letterSpacing}em`
    );
    root.style.setProperty(
      "--dyslexia-word-spacing",
      `${dyslexicMode ? 0.14 : 0.04}em`
    );
    root.style.setProperty(
      "--dyslexia-font-family",
      prefs.font === "lexend"
        ? "var(--font-lexend), sans-serif"
        : prefs.font === "jakarta"
        ? "var(--font-jakarta), sans-serif"
        : "var(--font-atkinson), var(--font-lexend), sans-serif"
    );

    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(
          "ryze_udl_prefs",
          JSON.stringify({ dyslexicMode, readerPreferences: prefs })
        );
      } catch {
        // ignore
      }
    }
  }, [dyslexicMode, student.readerPreferences]);

  const hydrateFromBackend = useCallback(async (studentId: string) => {
    try {
      const [apiConcepts, graph, ob, cal, gam] = await Promise.all([
        fetchConcepts(studentId),
        fetchUnderstandingGraph(studentId),
        fetchOnboarding(studentId),
        fetchCalendar(studentId),
        fetchGamification(studentId),
      ]);
      if (apiConcepts.length > 0) {
        const mapped = apiConcepts.map((c, idx) => mapApiConceptToNode(c, idx));
        setConcepts(mapped);
        setSelectedConceptId(mapped[0].id);
      }
      setMasteryStates(mapGraphToMasteryStates(graph));
      setOnboarding(ob);
      setStudent((prev) => ({ ...prev, name: ob.display_name || prev.name }));
      if (!ob.onboarding_completed && !window.localStorage.getItem("ryze_onboarded_once")) {
        setShowOnboarding(true);
      }
      setCalendarPlans(cal.plans);
      setGamification(gam);
      setApiConnected(true);
    } catch {
      setApiConnected(false);
    }
  }, []);

  useEffect(() => {
    void hydrateFromBackend("demo-visual");
  }, [hydrateFromBackend]);

  const selectedConcept = useMemo(
    () => concepts.find((c) => c.id === selectedConceptId) ?? concepts[0],
    [concepts, selectedConceptId]
  );

  const handleTopicSearch = async (queryText: string) => {
    const q = queryText.trim();
    if (!q) return;
    setIsLoadingTopic(true);
    setActiveTab("study");
    try {
      const apiConcepts = await fetchConcepts(student.id, q);
      if (apiConcepts.length > 0) {
        const mapped = apiConcepts.map((c, idx) => mapApiConceptToNode(c, idx));
        setConcepts((prev) => {
          const existingIds = new Set(mapped.map((m) => m.id));
          return [...mapped, ...prev.filter((p) => !existingIds.has(p.id))];
        });
        setSelectedConceptId(mapped[0].id);
        setApiConnected(true);
      }
    } catch {
      setApiConnected(false);
    } finally {
      setIsLoadingTopic(false);
    }
  };

  const handleStartSyllabusTopic = async (topic: SyllabusTopic) => {
    await handleTopicSearch(topic.title);
  };

  const handleSignal = async (
    signal: "word_lookup" | "audio_play" | "visual_dwell",
    word?: string
  ) => {
    try {
      const signalMap = {
        word_lookup: "word_tap",
        audio_play: "audio_play",
        visual_dwell: "visual_focus",
      } as const;
      await postSignal({
        student_id: student.id,
        concept_id: selectedConcept.id,
        signal_type: signalMap[signal],
        word,
        dwell_ms: 1500,
      });
    } catch {
      // ignore offline
    }
  };

  const handleCompleteExamAttempt = (attempt: ExamPracticeAttempt) => {
    if (attempt.verdict === "Correct") {
      setMasteryStates((prev) =>
        prev.map((m) =>
          m.conceptId === attempt.conceptId ? { ...m, status: "exam-ready" } : m
        )
      );
      if (attempt.milestoneUnlocked) {
        setMilestones((prev) => [
          {
            id: `ms-${Date.now()}`,
            studentId: student.id,
            badgeType: "bridge",
            title: attempt.milestoneUnlocked!,
            reflectionNote: `Mastered ${selectedConcept.title}.`,
            unlockedAt: "Just now",
          },
          ...prev,
        ]);
      }
    }
    void fetchGamification(student.id).then(setGamification).catch(() => {});
  };

  const handleHomeMoodCheck = async (mood: "rough" | "low" | "okay" | "good" | "great") => {
    setHomeMood(mood);
    const levelMap = { rough: 1, low: 2, okay: 3, good: 4, great: 5 };
    try {
      const res = await postWellbeing(student.id, {
        mood,
        energy_level: levelMap[mood],
      });
      setWellbeingState(res);
      if (res.shorter_chunks || res.calmer_spacing) {
        setDyslexicMode(true);
        setStudent((prev) => ({
          ...prev,
          readerPreferences: {
            ...prev.readerPreferences,
            readingRuler: true,
            lineHeight: 2.05,
          },
        }));
      }
    } catch {
      // ignore
    }
  };

  const todayIso = new Date().toISOString().slice(0, 10);
  const todaysPlans = calendarPlans.filter((p) => p.plan_date === todayIso && !p.is_exam_day);
  const nextTopicPlan =
    todaysPlans.find((p) => !p.completed) ??
    calendarPlans.find((p) => !p.completed && !p.is_exam_day);

  const completedTopicIds = useMemo(
    () => calendarPlans.filter((p) => p.completed).map((p) => p.topic_id),
    [calendarPlans]
  );

  return (
    <div className="min-h-screen flex bg-[#FBF8F1] text-[#11221A]">
      {/* Left Navigation Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col bg-[#0F2119] text-[#FBF8F1] p-5 justify-between shrink-0">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-2xl font-extrabold tracking-tight">
              ryze<span className="text-[#F3C853]">.</span>
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                apiConnected ? "bg-[#2F6B4F] text-white" : "bg-white/10 text-[#B8C7BE]"
              }`}
            >
              {apiConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
              {apiConnected ? "Live AI" : "Offline"}
            </span>
          </div>

          <nav className="space-y-1.5">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#1B362A] text-[#F3C853]"
                      : "text-[#B8C7BE] hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 pt-4 border-t border-white/10">
          <button
            type="button"
            onClick={() => setDyslexicMode((v) => !v)}
            className={`w-full px-3.5 py-2.5 rounded-2xl text-xs font-bold border transition-colors cursor-pointer ${
              dyslexicMode
                ? "bg-[#F3C853] border-[#F3C853] text-[#11221A]"
                : "bg-white/5 border-white/15 text-[#FBF8F1]"
            }`}
          >
            Dyslexia Mode: {dyslexicMode ? "ON (Global)" : "OFF"}
          </button>
          <button
            type="button"
            onClick={() => setShowOnboarding(true)}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded-2xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-[#D6DFD9] cursor-pointer"
          >
            <GraduationCap className="w-3.5 h-3.5 text-[#F3C853]" />
            Syllabus &amp; Exam Setup
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Floating Draggable Global Mascot Overlay (move freely anywhere on screen) */}
        <div
          style={
            mascotPos
              ? { left: mascotPos.x, top: mascotPos.y }
              : { top: 16, right: 20 }
          }
          onPointerDown={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            mascotDragRef.current = {
              startX: e.clientX,
              startY: e.clientY,
              origX: rect.left,
              origY: rect.top,
              width: rect.width,
              height: rect.height,
              moved: false,
            };
          }}
          onPointerMove={(e) => {
            const d = mascotDragRef.current;
            if (!d) return;
            const dx = e.clientX - d.startX;
            const dy = e.clientY - d.startY;
            if (!d.moved && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) {
              d.moved = true;
              if (!e.currentTarget.hasPointerCapture(e.pointerId)) {
                e.currentTarget.setPointerCapture(e.pointerId);
              }
            }
            if (!d.moved) return;
            const maxX = Math.max(8, window.innerWidth - d.width - 8);
            const maxY = Math.max(8, window.innerHeight - d.height - 8);
            setMascotPos({
              x: Math.min(maxX, Math.max(8, d.origX + dx)),
              y: Math.min(maxY, Math.max(8, d.origY + dy)),
            });
          }}
          onPointerUp={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              e.currentTarget.releasePointerCapture(e.pointerId);
            }
            const wasMoved = mascotDragRef.current?.moved ?? false;
            suppressMascotClickRef.current = wasMoved;
            mascotDragRef.current = null;
          }}
          className="fixed z-30 flex items-center gap-2.5 select-none touch-none cursor-grab active:cursor-grabbing"
        >
          <button
            type="button"
            onClick={() => {
              if (suppressMascotClickRef.current) {
                suppressMascotClickRef.current = false;
                return;
              }
              setDyslexicMode((v) => !v);
            }}
            className="md:hidden px-3 py-1.5 rounded-full bg-[#F3C853] text-[#11221A] text-[11px] font-bold shadow-md"
          >
            {dyslexicMode ? "Dyslexia ON" : "Dyslexia OFF"}
          </button>

          {/* Global Mascot Button (Drag anywhere, Click to open Streak Drawer) */}
          <button
            type="button"
            onClick={() => {
              if (suppressMascotClickRef.current) {
                suppressMascotClickRef.current = false;
                return;
              }
              setShowMascotDrawer(true);
            }}
            className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-white/95 backdrop-blur-md border border-[#E6E0D4] hover:border-[#2F6B4F] transition-colors cursor-grab active:cursor-grabbing shadow-md"
            title="Drag anywhere or click to open Streak Heatmap & Progress"
          >
            <MascotAvatar mood={gamification.mascot_state} size={34} />
            <div className="hidden sm:block text-left">
              <p className="text-xs font-extrabold text-[#11221A] leading-none">
                {gamification.active_streak}d Streak
              </p>
              <p className="text-[10px] text-[#5A6B61]">
                {gamification.streak_freezes} Freeze · {gamification.total_learning_hours}h
              </p>
            </div>
          </button>
        </div>

        {/* Gentle 45-Min Session Break Prompt */}
        {showBreakPrompt && (
          <div className="mx-4 sm:mx-8 mt-4 rounded-2xl bg-[#DCE8D5] border border-[#2F6B4F] px-5 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-[#11221A]">
              <Coffee className="w-4 h-4 text-[#2F6B4F] shrink-0" />
              <span>
                You&apos;ve been studying steadily for {Math.round(sessionSeconds / 60)} minutes! Take a gentle 5-minute water &amp; eye break.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowBreakPrompt(false)}
              className="p-1 rounded-full hover:bg-white/60 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Main Workspace */}
        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto space-y-6">
          {isLoadingTopic && (
            <MaterialLoader
              label="Generating your calm, dyslexia-friendly lesson…"
              sublabel="Building custom chunks, [[glossary]] pop-outs, edge-tts audio, and visual steps"
            />
          )}

          {activeTab === "home" && (
            <div className="space-y-6">
              {/* Calm Guided Hero: Today's Goal, Target Time, Clear Visual CTA */}
              <div className="rounded-3xl bg-gradient-to-br from-[#13281F] to-[#1B362A] text-[#FBF8F1] p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#F3C853] text-xs font-bold mb-3">
                      <Sparkles className="w-3.5 h-3.5" />
                      {onboarding?.board_class || "Maharashtra State Board Class 10 SSC"}
                    </span>
                    <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                      Welcome back, {student.name}
                      <span className="text-[#F3C853]">.</span>
                    </h1>
                    <p className="text-sm text-[#D6DFD9] mt-1.5 max-w-xl">
                      One calm step at a time. Here is your guided plan for today—no clutter, no overwhelm.
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-3 text-right">
                    <p className="text-[11px] uppercase tracking-wider text-[#B8C7BE]">
                      Target Study Time
                    </p>
                    <p className="text-2xl font-extrabold text-[#F3C853]">
                      {wellbeingState?.shorter_chunks
                        ? "10–15 min"
                        : `${onboarding?.daily_goal_minutes || 30} min`}
                    </p>
                  </div>
                </div>

                {/* Guided 3-Step Flow CTA */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="rounded-2xl bg-white/10 border border-white/15 p-4 space-y-1">
                    <span className="text-[10px] font-bold uppercase text-[#F3C853]">
                      Step 1 · Today&apos;s Lesson
                    </span>
                    <p className="text-sm font-bold">
                      {nextTopicPlan?.topic_title || selectedConcept.title}
                    </p>
                    <p className="text-xs text-[#B8C7BE]">
                      {nextTopicPlan?.subject || selectedConcept.subject}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white/10 border border-white/15 p-4 space-y-1">
                    <span className="text-[10px] font-bold uppercase text-[#DCE8D5]">
                      Step 2 · Quick Check
                    </span>
                    <p className="text-sm font-bold">Voice / Visual Exam Bridge</p>
                    <p className="text-xs text-[#B8C7BE]">
                      Honest feedback + prerequisite links
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white/10 border border-white/15 p-4 flex flex-col justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase text-[#DCE8D5]">
                      Step 3 · Next Topic
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (nextTopicPlan) {
                          void handleTopicSearch(nextTopicPlan.topic_title);
                        } else {
                          setActiveTab("study");
                        }
                      }}
                      className="w-full py-2.5 px-4 rounded-full bg-[#F3C853] hover:bg-[#e5b93f] text-[#11221A] text-xs font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      Start Today&apos;s Lesson <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* 1-Tap Wellbeing Check-In with Real Adaptation */}
              <div className="rounded-3xl bg-white border border-[#E6E0D4] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#2F6B4F]">
                      Today&apos;s Energy Check-In
                    </p>
                    <p className="text-sm font-bold text-[#11221A]">
                      How are you feeling right now? We&apos;ll adapt your lesson pace automatically.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(["rough", "low", "okay", "good", "great"] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => handleHomeMoodCheck(m)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold capitalize border cursor-pointer ${
                          homeMood === m
                            ? "bg-[#13281F] border-[#13281F] text-[#F3C853]"
                            : "bg-[#FBF8F1] border-[#E6E0D4] text-[#5A6B61]"
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
                {wellbeingState && (
                  <div className="rounded-2xl bg-[#EFF6EB] border border-[#CFE0C5] px-4 py-2.5 text-xs text-[#11221A] flex flex-wrap items-center justify-between gap-2">
                    <span>{wellbeingState.adaptation_applied}</span>
                    {wellbeingState.suggest_breathing && (
                      <button
                        type="button"
                        onClick={() => setActiveTab("wellbeing")}
                        className="font-bold text-[#2F6B4F] underline cursor-pointer"
                      >
                        Open 4-4-4 Breathing Reset →
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Today's Plan Snapshot */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-3xl bg-white border border-[#E6E0D4] p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-[#11221A]">Today&apos;s Plan</h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab("calendar")}
                      className="text-xs font-bold text-[#2F6B4F] cursor-pointer"
                    >
                      Full Calendar →
                    </button>
                  </div>
                  {(todaysPlans.length > 0 ? todaysPlans : calendarPlans.slice(0, 3)).map((p) => (
                    <div
                      key={p.id}
                      className="rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] p-3 flex items-center justify-between gap-2"
                    >
                      <div>
                        <p className="text-xs font-bold text-[#11221A]">{p.topic_title}</p>
                        <p className="text-[11px] text-[#5A6B61]">
                          {p.subject} · {p.duration_minutes}m
                        </p>
                      </div>
                      {p.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-[#2F6B4F]" />
                      ) : (
                        <button
                          type="button"
                          onClick={() => void handleTopicSearch(p.topic_title)}
                          className="px-3 py-1 rounded-full bg-[#13281F] text-[#FBF8F1] text-[11px] font-bold cursor-pointer"
                        >
                          Start
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <div className="rounded-3xl bg-white border border-[#E6E0D4] p-5 flex flex-col justify-between space-y-3">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#11221A]">
                      Visual Journey Map
                    </h3>
                    <p className="text-xs text-[#5A6B61] mt-1">
                      See your Subject → Unit → Topic progression and unlock prerequisites step by step.
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <MascotAvatar mood={gamification.mascot_state} size={44} />
                    <button
                      type="button"
                      onClick={() => setActiveTab("graph")}
                      className="flex-1 py-2.5 px-4 rounded-full bg-[#DCE8D5] hover:bg-[#cde0c3] text-[#11221A] text-xs font-extrabold cursor-pointer"
                    >
                      Open Journey Map →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "study" && (
            <AdaptiveReader
              concept={selectedConcept}
              studentId={student.id}
              glossaryTerms={GLOSSARY_TERMS}
              preferences={student.readerPreferences}
              studyContext={{
                previousTopic: concepts[1]?.title,
                whyItMatters: `Mastering ${selectedConcept.title} builds your foundation for upcoming exam questions.`,
              }}
              onUpdatePreferences={(prefs) =>
                setStudent((prev) => ({
                  ...prev,
                  readerPreferences: { ...prev.readerPreferences, ...prefs },
                }))
              }
              onLogSignal={handleSignal}
              onProceedToBridge={() => setActiveTab("exam")}
              onLoadIngestedConcept={(node) => {
                setConcepts((prev) => [node, ...prev.filter((p) => p.id !== node.id)]);
                setSelectedConceptId(node.id);
              }}
            />
          )}

          {activeTab === "graph" && (
            <UnderstandingGraph
              concepts={concepts}
              masteryStates={masteryStates}
              selectedConceptId={selectedConcept.id}
              syllabus={onboarding?.syllabus}
              completedTopicIds={completedTopicIds}
              onSelectConcept={setSelectedConceptId}
              onOpenInReader={(cid) => {
                setSelectedConceptId(cid);
                setActiveTab("study");
              }}
              onStartSyllabusTopic={handleStartSyllabusTopic}
            />
          )}

          {activeTab === "exam" && (
            <ExamExpressionBridge
              concept={selectedConcept}
              learnedConcepts={concepts}
              studentId={student.id}
              onSelectConcept={setSelectedConceptId}
              onOpenPrerequisite={(cid) => {
                setSelectedConceptId(cid);
                setActiveTab("study");
              }}
              onCompleteAttempt={handleCompleteExamAttempt}
            />
          )}

          {activeTab === "wellbeing" && (
            <PrivateGrowthMirror
              student={student}
              milestones={milestones}
              currentMood={homeMood}
              onUseGraceDay={() =>
                setStudent((prev) => ({
                  ...prev,
                  graceDaysRemaining: Math.max(0, prev.graceDaysRemaining - 1),
                }))
              }
              onWellbeingAdapted={(res) => setWellbeingState(res)}
            />
          )}

          {activeTab === "focus" && (
            <CalmCoStudy
              studentId={student.id}
              peers={CO_STUDY_PEERS}
              concepts={concepts}
              selectedConcept={selectedConcept}
              initialMinutes={focusLaunchMinutes}
              autoStartSignal={focusAutoSignal}
              onExitFocus={() => setActiveTab("home")}
              onCompleteFocusBlock={(mins) => {
                void logStudySession(student.id, {
                  minutes: mins,
                  modality: "visual",
                  topic_id: selectedConcept.id,
                })
                  .then(setGamification)
                  .catch(() => {});
              }}
            />
          )}

          {activeTab === "calendar" && (
            <CalendarView
              studentId={student.id}
              plans={calendarPlans}
              concepts={concepts}
              onPlansUpdated={setCalendarPlans}
              onStartStudyTopic={(title) => void handleTopicSearch(title)}
              onOpenRescue={() => setActiveTab("rescue")}
            />
          )}

          {activeTab === "rescue" && (
            <RescuePlanView
              studentId={student.id}
              plans={calendarPlans}
              concepts={concepts}
              onPlansUpdated={setCalendarPlans}
              onApplyRescue={(title) => void handleTopicSearch(title)}
            />
          )}
        </main>
      </div>

      {/* Global Mascot Streak & Progress Drawer */}
      <MascotDrawer
        open={showMascotDrawer}
        onClose={() => setShowMascotDrawer(false)}
        summary={gamification}
        studentName={student.name}
      />

      {/* First-Time Onboarding Wizard */}
      {showOnboarding && (
        <OnboardingWizard
          studentId={student.id}
          initialProfile={onboarding}
          onComplete={(profile) => {
            setOnboarding(profile);
            setStudent((prev) => ({ ...prev, name: profile.display_name || prev.name }));
            setShowOnboarding(false);
            if (typeof window !== "undefined") {
              window.localStorage.setItem("ryze_onboarded_once", "1");
            }
            void fetchCalendar(student.id).then((res) => setCalendarPlans(res.plans)).catch(() => {});
          }}
          onClose={() => {
            setShowOnboarding(false);
            if (typeof window !== "undefined") {
              window.localStorage.setItem("ryze_onboarded_once", "1");
            }
          }}
        />
      )}
    </div>
  );
}
