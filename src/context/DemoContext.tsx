"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  useThemeAndAccessibility,
  type AppTheme,
} from "@/components/providers/ThemeAndAccessibilityProvider";

export interface DemoStepConfig {
  id: number;
  route: string;
  title: string;
  caption: string;
}

export const DEMO_STEPS: DemoStepConfig[] = [
  {
    id: 0,
    route: "/",
    title: "1/10 • Calm Sensory Setup",
    caption:
      "Dyslexia Mode & Calm Sage theme reduce visual crowding and glare before reading begins—synced live to Supabase.",
  },
  {
    id: 1,
    route: "/",
    title: "2/10 • Zero-Clutter Home Orientation",
    caption:
      "W3C COGA 3-Data-Point rule: one clear 'Up Next' Hero card for Gravitation with a visual progress bar and single primary action.",
  },
  {
    id: 2,
    route: "/study/science-1/gravitation",
    title: "3/10 • Adaptive Reading & Pronunciation Pop-outs",
    caption:
      "Chunked textbook notes, Wikipedia-style pronunciation & contextual tricky-word pop-outs, neural edge-tts audio, visuals, formulas, and SSC PYQs.",
  },
  {
    id: 3,
    route: "/study/science-1/gravitation",
    title: "4/10 • Textbook-Grounded AI Tutor (Sparky)",
    caption:
      "Sparky retrieves exact SSC Science 1 textbook chunks from Supabase and answers in simple, dyslexia-friendly language with citations.",
  },
  {
    id: 4,
    route: "/focus",
    title: "5/10 • Calm Focus Studio",
    caption:
      "Short, pressure-free study sprints linked directly to Gravitation, automatically logging completed focus blocks.",
  },
  {
    id: 5,
    route: "/wellbeing",
    title: "6/10 • Emotional Regulation & Guilt-Free Pacing",
    caption:
      "2-tap energy check-in generates a Gentle Plan, paired with a 60s Breathing Circle and Grace Days so rest never breaks a streak.",
  },
  {
    id: 6,
    route: "/calendar",
    title: "7/10 • Deadlines & Smart Day Planner",
    caption:
      "Track Science 1 test deadlines, view completion dots, and push revision blocks straight into the Smart Day Planner.",
  },
  {
    id: 7,
    route: "/mock-exam",
    title: "8/10 • Board-Style Mock Exam Studio",
    caption:
      "Generate Maharashtra 10th SSC Science 1 practice tests with official marking-scheme feedback highlighting weak concepts.",
  },
  {
    id: 8,
    route: "/rescue",
    title: "9/10 • Rescue My Plan (Exam Recovery)",
    caption:
      "Fell behind before exams? Auto-builds a realistic, bite-sized recovery plan for pending Science 1 chapters and applies it to Calendar.",
  },
  {
    id: 9,
    route: "/ingest",
    title: "10/10 • Book Studio: Any PDF → Interactive Chapters",
    caption:
      "Upload any textbook or past board paper PDF. SHA-256 chunk hashing avoids duplicate Gemini calls and adds it live to the Study Library.",
  },
];

const DEMO_STORAGE_KEY = "ssc_live_demo_state_v1";

interface SavedDemoPrefs {
  theme: AppTheme;
  dyslexicMode: boolean;
}

interface StoredDemoState {
  isActive: boolean;
  currentStep: number;
  savedPrefs?: SavedDemoPrefs;
}

interface DemoContextValue {
  isActive: boolean;
  currentStep: number;
  totalSteps: number;
  stepConfig: DemoStepConfig;
  startDemo: () => void;
  nextStep: () => void;
  prevStep: () => void;
  goToStep: (index: number) => void;
  endDemo: (restorePreferences?: boolean) => void;
  applyCalmSagePreview: () => void;
  triggerSparkyDemoQuestion: () => void;
}

const DemoContext = createContext<DemoContextValue | null>(null);

export function useDemoTour() {
  return useContext(DemoContext);
}

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { theme, setTheme, dyslexicMode, setDyslexicMode } =
    useThemeAndAccessibility();

  const [isActive, setIsActive] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const savedPrefsRef = useRef<SavedDemoPrefs | null>(null);
  const hydratedRef = useRef(false);

  const persistState = useCallback(
    (active: boolean, step: number, prefs: SavedDemoPrefs | null) => {
      try {
        if (!active) {
          window.sessionStorage.removeItem(DEMO_STORAGE_KEY);
          return;
        }
        const payload: StoredDemoState = {
          isActive: active,
          currentStep: step,
          savedPrefs: prefs ?? undefined,
        };
        window.sessionStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(payload));
      } catch {
        // Ignore sessionStorage errors
      }
    },
    []
  );

  // Hydrate from sessionStorage on mount so route transitions never reset the tour
  useEffect(() => {
    if (hydratedRef.current) return;
    hydratedRef.current = true;
    try {
      const raw = window.sessionStorage.getItem(DEMO_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<StoredDemoState>;
      if (parsed.isActive && typeof parsed.currentStep === "number") {
        const clamped = Math.max(0, Math.min(DEMO_STEPS.length - 1, parsed.currentStep));
        if (parsed.savedPrefs) savedPrefsRef.current = parsed.savedPrefs;
        const t = window.setTimeout(() => {
          setIsActive(true);
          setCurrentStep(clamped);
        }, 0);
        return () => window.clearTimeout(t);
      }
    } catch {
      // Ignore parse errors
    }
  }, []);

  const runStepSideEffects = useCallback(
    (stepIdx: number) => {
      const step = DEMO_STEPS[stepIdx];
      if (!step) return;

      if (pathname !== step.route) {
        router.push(step.route);
      }

      if (stepIdx === 1) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }

      if (stepIdx === 3) {
        window.setTimeout(() => {
          window.dispatchEvent(
            new CustomEvent("demo:open-sparky", {
              detail: {
                prompt: "Why doesn't the moon fall on Earth? Explain simply.",
              },
            })
          );
        }, 180);
      } else {
        window.dispatchEvent(new CustomEvent("demo:close-sparky"));
      }
    },
    [pathname, router]
  );

  const startDemo = useCallback(() => {
    if (!isActive) {
      savedPrefsRef.current = { theme, dyslexicMode };
    }
    setIsActive(true);
    setCurrentStep(0);
    persistState(true, 0, savedPrefsRef.current);
    runStepSideEffects(0);
  }, [dyslexicMode, isActive, persistState, runStepSideEffects, theme]);

  const goToStep = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(DEMO_STEPS.length - 1, index));
      setCurrentStep(clamped);
      persistState(true, clamped, savedPrefsRef.current);
      runStepSideEffects(clamped);
    },
    [persistState, runStepSideEffects]
  );

  const endDemo = useCallback(
    (restorePreferences = true) => {
      window.dispatchEvent(new CustomEvent("demo:close-sparky"));
      if (restorePreferences && savedPrefsRef.current) {
        setTheme(savedPrefsRef.current.theme);
        setDyslexicMode(savedPrefsRef.current.dyslexicMode);
      }
      savedPrefsRef.current = null;
      setIsActive(false);
      setCurrentStep(0);
      persistState(false, 0, null);
      if (pathname !== "/") {
        router.push("/");
      }
    },
    [pathname, persistState, router, setDyslexicMode, setTheme]
  );

  const nextStep = useCallback(() => {
    if (currentStep >= DEMO_STEPS.length - 1) {
      endDemo(true);
      return;
    }
    goToStep(currentStep + 1);
  }, [currentStep, endDemo, goToStep]);

  const prevStep = useCallback(() => {
    if (currentStep <= 0) return;
    goToStep(currentStep - 1);
  }, [currentStep, goToStep]);

  const applyCalmSagePreview = useCallback(() => {
    setTheme("sage");
    setDyslexicMode(true);
  }, [setDyslexicMode, setTheme]);

  const triggerSparkyDemoQuestion = useCallback(() => {
    window.dispatchEvent(
      new CustomEvent("demo:open-sparky", {
        detail: {
          prompt: "Why doesn't the moon fall on Earth? Explain simply.",
          autoSend: true,
        },
      })
    );
  }, []);

  // Keyboard shortcuts: ArrowRight = Next, ArrowLeft = Back, Escape = Exit
  useEffect(() => {
    if (!isActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const active = document.activeElement as HTMLElement | null;
      if (
        active &&
        (active.tagName === "INPUT" ||
          active.tagName === "TEXTAREA" ||
          active.tagName === "SELECT" ||
          active.isContentEditable)
      ) {
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        nextStep();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prevStep();
      } else if (e.key === "Escape") {
        e.preventDefault();
        endDemo(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [endDemo, isActive, nextStep, prevStep]);

  return (
    <DemoContext.Provider
      value={{
        isActive,
        currentStep,
        totalSteps: DEMO_STEPS.length,
        stepConfig: DEMO_STEPS[currentStep] ?? DEMO_STEPS[0],
        startDemo,
        nextStep,
        prevStep,
        goToStep,
        endDemo,
        applyCalmSagePreview,
        triggerSparkyDemoQuestion,
      }}
    >
      {children}
    </DemoContext.Provider>
  );
}
