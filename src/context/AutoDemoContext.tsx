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
import { useThemeAndAccessibility } from "@/components/providers/ThemeAndAccessibilityProvider";

export interface AutoSceneMeta {
  index: number;
  title: string;
  caption: string;
  durationMs: number;
  voiceText: string;
}

export const AUTO_SCENES: AutoSceneMeta[] = [
  {
    index: 0,
    title: "Intro • Balbharati SSC Adaptive Studio",
    caption: "Seamless, stress-free learning built for dyslexic minds",
    durationMs: 7000,
    voiceText:
      "For a dyslexic student, dense textbooks create glare, word crowding, and constant exhaustion. In the next two and a half minutes, watch how our platform turns Maharashtra 10th SSC Science into a seamless, stress-free journey.",
  },
  {
    index: 1,
    title: "1 • Calm Sensory Setup & Home",
    caption: "Calm Sage theme + Dyslexia Mode eliminate glare and visual clutter",
    durationMs: 15000,
    voiceText:
      "Every session opens in Calm Sage, a low-strain green paired with Dyslexia Mode for wide spacing. Following the W3C COGA three-data-point rule, the home screen stays clutter-free so students never feel overwhelmed.",
  },
  {
    index: 2,
    title: "2 • Science 1 & Rocket Progress",
    caption: "Visual Rocket Route climbs step-by-step as each module is completed",
    durationMs: 18000,
    voiceText:
      "Inside Science and Technology Part 1, instead of a boring checklist, students follow a visual Rocket Route. As each module is completed, the rocket climbs to the next milestone, giving dyslexic learners clear visual progress. Let's open Gravitation.",
  },
  {
    index: 3,
    title: "3 • Wikipedia-Style Tricky-Word Pop-out",
    caption: "Hover or click any tricky word for syllables, slow 0.65x audio, grammar & meaning",
    durationMs: 22000,
    voiceText:
      "Dense textbook walls become bite-sized notes. Whenever a dyslexic student gets stuck on a word, one hover or click opens a Wikipedia-style pop-out with syllable splits, slow audio pronunciation, grammar hints, and plain-English meaning right in context.",
  },
  {
    index: 4,
    title: "4 • Interactive Model & YouTube Lectures",
    caption: "Explore live interactive models, visual concept maps, and curated SSC videos",
    durationMs: 22000,
    voiceText:
      "Because dyslexic learners excel visually, every chapter includes a live interactive model, graphical concept mapping, and topic-matched Maharashtra Board video lectures.",
  },
  {
    index: 5,
    title: "5 • Sparky AI Companion & Board Prep",
    caption: "Instant plain-language doubt solving, isolated formulas, and SSC PYQs",
    durationMs: 18000,
    voiceText:
      "If a doubt still pops up, Sparky, our AI Study Companion, explains it in simple, friendly language, paired with isolated formulas and real SSC board questions for stress-free revision.",
  },
  {
    index: 6,
    title: "6 • Monthly Effort Heatmap & Wellbeing",
    caption: "Monthly effort heatmap + 7-day streak visually celebrate every day of progress",
    durationMs: 26000,
    voiceText:
      "The monthly effort heatmap visually maps every day of study, turning quiet daily effort into visible motivation, backed by our Streak Maintainer, Wellbeing Mirror, and guilt-free Grace Days.",
  },
  {
    index: 7,
    title: "7 • Mock Exams & PDF Book Studio",
    caption: "Board-style practice tests and instant PDF-to-interactive-chapter conversion",
    durationMs: 12000,
    voiceText:
      "Before exams, students practice in Mock Exam Studio, recover missed days with Rescue My Plan, or upload any new PDF in Book Studio to turn it into an interactive chapter.",
  },
  {
    index: 8,
    title: "8 • Seamless. Visual. Stress-Free.",
    caption: "Built for Dyslexic Learners • Maharashtra 10th SSC",
    durationMs: 10000,
    voiceText:
      "By replacing text overload with visual models, instant pronunciation, rocket progress, and guilt-free streaks, dyslexic students don't just read, they truly understand, seamlessly and stress-free. Thank you.",
  },
];

const AUTO_DEMO_KEY = "ssc_auto_demo_v2";

interface AutoDemoContextValue {
  isActive: boolean;
  sceneIndex: number;
  sceneMeta: AutoSceneMeta;
  totalScenes: number;
  isPaused: boolean;
  voiceEnabled: boolean;
  progressPct: number;
  cursorPos: { x: number; y: number };
  clickHalo: { x: number; y: number; key: number } | null;
  startAutoDemo: () => void;
  togglePause: () => void;
  skipScene: () => void;
  toggleVoice: () => void;
  exitAutoDemo: () => void;
}

const AutoDemoContext = createContext<AutoDemoContextValue | null>(null);

export function useAutoDemo() {
  return useContext(AutoDemoContext);
}

export function AutoDemoProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { setTheme, setDyslexicMode } = useThemeAndAccessibility();

  const [isActive, setIsActive] = useState(false);
  const [sceneIndex, setSceneIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [progressPct, setProgressPct] = useState(0);
  const [cursorPos, setCursorPos] = useState({ x: 960, y: 420 });
  const [clickHalo, setClickHalo] = useState<{ x: number; y: number; key: number } | null>(null);

  const runIdRef = useRef(0);
  const pausedRef = useRef(false);
  const voiceRef = useRef(true);
  const pathnameRef = useRef(pathname);
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const speakTimerRef = useRef<number | null>(null);

  const speakDemoLine = useCallback((text: string) => {
    if (!voiceRef.current || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speakTimerRef.current !== null) {
      window.clearTimeout(speakTimerRef.current);
      speakTimerRef.current = null;
    }
    window.speechSynthesis.cancel();
    speakTimerRef.current = window.setTimeout(() => {
      if (!voiceRef.current || pausedRef.current) return;
      const utt = new SpeechSynthesisUtterance(text);
      utt.rate = 0.96;
      utt.lang = "en-IN";
      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((v) => /en[-_]IN/i.test(v.lang)) ||
        voices.find((v) => /^en/i.test(v.lang));
      if (preferred) utt.voice = preferred;
      activeUtteranceRef.current = utt;
      utt.onend = () => {
        if (activeUtteranceRef.current === utt) activeUtteranceRef.current = null;
      };
      utt.onerror = () => {
        if (activeUtteranceRef.current === utt) activeUtteranceRef.current = null;
      };
      window.speechSynthesis.speak(utt);
    }, 80);
  }, []);

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    voiceRef.current = voiceEnabled;
  }, [voiceEnabled]);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  const persist = useCallback((active: boolean, scene: number, voice: boolean) => {
    try {
      if (!active) {
        window.sessionStorage.removeItem(AUTO_DEMO_KEY);
        return;
      }
      window.sessionStorage.setItem(
        AUTO_DEMO_KEY,
        JSON.stringify({ isActive: active, sceneIndex: scene, voiceEnabled: voice })
      );
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(AUTO_DEMO_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        isActive?: boolean;
        sceneIndex?: number;
        voiceEnabled?: boolean;
      };
      if (parsed.isActive && typeof parsed.sceneIndex === "number") {
        const clamped = Math.max(0, Math.min(AUTO_SCENES.length - 1, parsed.sceneIndex));
        const t = window.setTimeout(() => {
          setVoiceEnabled(Boolean(parsed.voiceEnabled));
          setSceneIndex(clamped);
          setIsActive(true);
        }, 0);
        return () => window.clearTimeout(t);
      }
    } catch {
      // Ignore parse errors
    }
  }, []);

  const exitAutoDemo = useCallback(() => {
    runIdRef.current += 1;
    setIsActive(false);
    setIsPaused(false);
    setProgressPct(0);
    setClickHalo(null);
    persist(false, 0, voiceRef.current);
    if (typeof window !== "undefined") {
      if (speakTimerRef.current !== null) {
        window.clearTimeout(speakTimerRef.current);
        speakTimerRef.current = null;
      }
      window.dispatchEvent(new CustomEvent("demo:close-sparky"));
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    }
  }, [persist]);

  const startAutoDemo = useCallback(() => {
    runIdRef.current += 1;
    setTheme("sage");
    setDyslexicMode(true);
    setIsPaused(false);
    setProgressPct(0);
    setSceneIndex(0);
    setIsActive(true);
    persist(true, 0, voiceRef.current);
    if (pathnameRef.current !== "/") {
      router.push("/");
    }
  }, [persist, router, setDyslexicMode, setTheme]);

  const togglePause = useCallback(() => {
    setIsPaused((p) => {
      const next = !p;
      if (next && typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      return next;
    });
  }, []);

  const skipScene = useCallback(() => {
    runIdRef.current += 1;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsPaused(false);
    setProgressPct(0);
    setSceneIndex((prev) => {
      if (prev >= AUTO_SCENES.length - 1) {
        exitAutoDemo();
        if (pathnameRef.current !== "/") router.push("/");
        return 0;
      }
      const next = prev + 1;
      persist(true, next, voiceRef.current);
      return next;
    });
  }, [exitAutoDemo, persist, router]);

  const toggleVoice = useCallback(() => {
    setVoiceEnabled((v) => {
      const next = !v;
      if (!next && typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      persist(true, sceneIndex, next);
      return next;
    });
  }, [persist, sceneIndex]);

  const smartWait = useCallback(async (ms: number, myRunId: number): Promise<boolean> => {
    let elapsed = 0;
    const step = 100;
    while (elapsed < ms) {
      if (runIdRef.current !== myRunId) return false;
      await new Promise((r) => setTimeout(r, step));
      if (!pausedRef.current) elapsed += step;
    }
    return runIdRef.current === myRunId;
  }, []);

  const waitForEl = useCallback(
    async (selector: string, myRunId: number, timeoutMs = 3000): Promise<HTMLElement | null> => {
      let elapsed = 0;
      while (elapsed < timeoutMs) {
        if (runIdRef.current !== myRunId) return null;
        const el = document.querySelector(selector) as HTMLElement | null;
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) return el;
        }
        await new Promise((r) => setTimeout(r, 120));
        if (!pausedRef.current) elapsed += 120;
      }
      console.warn(`[AutoDemo] Target not found within ${timeoutMs}ms: ${selector}`);
      return null;
    },
    []
  );

  const glideToEl = useCallback(
    async (
      selector: string,
      myRunId: number,
      doClick = true,
      timeoutMs = 3000
    ): Promise<HTMLElement | null> => {
      const el = await waitForEl(selector, myRunId, timeoutMs);
      if (!el || runIdRef.current !== myRunId) return null;

      el.scrollIntoView({ behavior: "smooth", block: "center" });
      await smartWait(300, myRunId);
      if (runIdRef.current !== myRunId) return null;

      const rect = el.getBoundingClientRect();
      const x = Math.round(rect.left + rect.width / 2);
      const y = Math.round(rect.top + rect.height / 2);
      setCursorPos({ x, y });
      if (!(await smartWait(800, myRunId))) return null;

      if (doClick) {
        setClickHalo({ x, y, key: Date.now() });
        el.click();
        await smartWait(220, myRunId);
      }
      return el;
    },
    [smartWait, waitForEl]
  );

  const glideToTextButton = useCallback(
    async (pattern: RegExp, myRunId: number, doClick = true): Promise<HTMLElement | null> => {
      const btn = Array.from(document.querySelectorAll("button, a")).find((b) =>
        pattern.test(b.textContent?.trim() || "")
      ) as HTMLElement | undefined;
      if (!btn || runIdRef.current !== myRunId) return null;

      btn.scrollIntoView({ behavior: "smooth", block: "center" });
      await smartWait(250, myRunId);
      const r = btn.getBoundingClientRect();
      const x = Math.round(r.left + r.width / 2);
      const y = Math.round(r.top + r.height / 2);
      setCursorPos({ x, y });
      if (!(await smartWait(700, myRunId))) return null;

      if (doClick) {
        setClickHalo({ x, y, key: Date.now() });
        btn.click();
        await smartWait(220, myRunId);
      }
      return btn;
    },
    [smartWait]
  );

  const typeIntoEl = useCallback(
    async (selector: string, text: string, myRunId: number): Promise<void> => {
      const el = (await waitForEl(selector, myRunId, 3000)) as
        | HTMLInputElement
        | HTMLTextAreaElement
        | null;
      if (!el || runIdRef.current !== myRunId) return;

      el.focus();
      const proto =
        el instanceof HTMLTextAreaElement
          ? HTMLTextAreaElement.prototype
          : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;

      let acc = "";
      for (const ch of text) {
        if (runIdRef.current !== myRunId) return;
        while (pausedRef.current && runIdRef.current === myRunId) {
          await new Promise((r) => setTimeout(r, 100));
        }
        acc += ch;
        setter?.call(el, acc);
        el.dispatchEvent(new Event("input", { bubbles: true }));
        await new Promise((r) => setTimeout(r, 26));
      }
    },
    [waitForEl]
  );

  useEffect(() => {
    if (!isActive) return;
    const meta = AUTO_SCENES[sceneIndex];
    if (!meta) return;

    setProgressPct(0);
    speakDemoLine(meta.voiceText);

    let elapsed = 0;
    const interval = window.setInterval(() => {
      if (pausedRef.current) return;
      elapsed += 100;
      setProgressPct(Math.min(100, Math.round((elapsed / meta.durationMs) * 100)));
    }, 100);

    return () => window.clearInterval(interval);
  }, [isActive, sceneIndex, speakDemoLine]);

  useEffect(() => {
    if (!isActive) return;
    const myRunId = ++runIdRef.current;
    persist(true, sceneIndex, voiceRef.current);

    const advance = () => {
      if (runIdRef.current !== myRunId) return;
      if (sceneIndex >= AUTO_SCENES.length - 1) {
        exitAutoDemo();
        if (pathnameRef.current !== "/") router.push("/");
      } else {
        setSceneIndex((s) => s + 1);
      }
    };

    const runScene = async () => {
      switch (sceneIndex) {
        case 0: {
          if (pathnameRef.current !== "/") router.push("/");
          await smartWait(7000, myRunId);
          advance();
          break;
        }
        case 1: {
          // Scene 1: Calm Sage Setup & Zero-Clutter Home -> click Study in sidebar (NO Maths detour!)
          if (pathnameRef.current !== "/") router.push("/");
          await smartWait(600, myRunId);
          await glideToEl('[data-demo="theme-button"]', myRunId, true);
          await smartWait(2200, myRunId);
          await glideToEl('[data-demo="theme-sage"]', myRunId, true);
          await smartWait(1800, myRunId);
          const navStudy = await glideToEl('[data-demo="nav-study"]', myRunId, true, 2500);
          if (!navStudy) router.push("/study");
          await smartWait(2000, myRunId);
          advance();
          break;
        }
        case 2: {
          // Scene 2: Study -> Science 1 -> Rocket Route -> Gravitation
          if (!pathnameRef.current.startsWith("/study/science-1")) {
            const sci1Card = await glideToEl('a[href="/study/science-1"]', myRunId, true, 3000);
            if (!sci1Card) router.push("/study/science-1");
            await smartWait(1400, myRunId);
          }
          // Open Ch. 1: Gravitation to show the Rocket-Guided Route
          const ch1Card = await glideToEl(
            'a[href="/study/science-1/ch1"], a[href="/study/science-1/gravitation"]',
            myRunId,
            true,
            3000
          );
          if (!ch1Card) router.push("/study/science-1/gravitation");
          await smartWait(1500, myRunId);

          // Glide cursor along the Rocket Route nodes
          await glideToEl('[data-demo="rocket-stop-1"]', myRunId, false, 2500);
          await smartWait(1200, myRunId);
          await glideToEl('[data-demo="rocket-stop-1"]', myRunId, true, 2500);
          await waitForEl("#topic-workspace", myRunId, 3000);
          await smartWait(800, myRunId);
          advance();
          break;
        }
        case 3: {
          // FIX 1: Wikipedia-Style Tricky-Word Pop-out
          if (!pathnameRef.current.includes("/study/science-1/")) {
            router.push("/study/science-1/gravitation");
            await smartWait(1000, myRunId);
          }
          if (!document.querySelector("#topic-workspace")) {
            await glideToEl('[data-demo="rocket-stop-1"]', myRunId, true, 2500);
            await waitForEl("#topic-workspace", myRunId, 3000);
          }
          const wordEl = await glideToEl('[data-demo="tricky-word"]', myRunId, false, 3000);
          if (wordEl) {
            wordEl.dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }));
            setClickHalo({
              x: Math.round(wordEl.getBoundingClientRect().left + wordEl.getBoundingClientRect().width / 2),
              y: Math.round(wordEl.getBoundingClientRect().top + wordEl.getBoundingClientRect().height / 2),
              key: Date.now(),
            });
            wordEl.click();
            await waitForEl('[data-demo="tricky-word-popover"]', myRunId, 3000);
            await smartWait(4500, myRunId);
            await glideToEl('[data-demo="tricky-word-slow-audio"]', myRunId, true, 2500);
            await smartWait(2000, myRunId);
            await glideToEl('[data-demo="tricky-close-btn"]', myRunId, true, 2000);
          }
          await smartWait(800, myRunId);
          advance();
          break;
        }
        case 4: {
          // FIX 2: Interactive Model Showcase + FIX 3: Curated YouTube Video Display
          await glideToEl('[data-demo="tab-visuals"]', myRunId, true, 3000);
          const modelBox = await waitForEl('[data-demo="interactive-model"]', myRunId, 3000);
          if (modelBox) {
            modelBox.scrollIntoView({ behavior: "smooth", block: "center" });
            await smartWait(1000, myRunId);
            const slider = modelBox.querySelector('input[type="range"]') as HTMLInputElement | null;
            if (slider) {
              const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
              setter?.call(slider, "150");
              slider.dispatchEvent(new Event("input", { bubbles: true }));
              slider.dispatchEvent(new Event("change", { bubbles: true }));
            }
            await smartWait(5000, myRunId);
          }
          await glideToEl('[data-demo="tab-videos"]', myRunId, true, 3000);
          speakDemoLine(
            "Plus, curated Maharashtra Board video lectures load right inside the chapter without distracting search feeds."
          );
          const ytBox = await waitForEl('[data-demo="youtube-embed"]', myRunId, 3000);
          if (ytBox) {
            ytBox.scrollIntoView({ behavior: "smooth", block: "center" });
            await smartWait(4000, myRunId);
          }
          advance();
          break;
        }
        case 5: {
          // FIX 4: Sparky AI Companion — Clear Visible Response
          const sparkyPrompt = "Why doesn't the moon fall on Earth? Explain simply.";
          await glideToEl('[data-demo="sparky-toggle"]', myRunId, true, 3000);
          await smartWait(500, myRunId);
          await typeIntoEl('[data-demo="sparky-input"]', sparkyPrompt, myRunId);
          await glideToEl('[data-demo="sparky-send"]', myRunId, false, 2000);
          window.dispatchEvent(
            new CustomEvent("demo:sparky-ask", { detail: { prompt: sparkyPrompt } })
          );
          await waitForEl('[data-demo="sparky-reply"]', myRunId, 8000);
          await smartWait(4500, myRunId);
          await glideToEl('[data-demo="sparky-close"]', myRunId, true, 2000);
          await glideToTextButton(/LMR, Formulas/i, myRunId, true);
          await smartWait(2200, myRunId);
          const closeTk = document.querySelector('button[aria-label="Close toolkit"]') as HTMLElement | null;
          closeTk?.click();
          await smartWait(600, myRunId);
          advance();
          break;
        }
        case 6: {
          // FIX 5: Monthly Effort Heatmap + Wellbeing + Focus
          window.dispatchEvent(new CustomEvent("demo:close-sparky"));
          const navCal = await glideToEl('[data-demo="nav-calendar"]', myRunId, true, 2500);
          if (!navCal) router.push("/calendar");
          const heatmap = await waitForEl('[data-demo="monthly-heatmap"]', myRunId, 3000);
          if (heatmap) {
            heatmap.scrollIntoView({ behavior: "smooth", block: "center" });
            await smartWait(1500, myRunId);
            const activeCells = Array.from(heatmap.querySelectorAll("button")).slice(10, 14);
            for (const cell of activeCells) {
              if (runIdRef.current !== myRunId) break;
              const r = cell.getBoundingClientRect();
              setCursorPos({ x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) });
              await smartWait(900, myRunId);
            }
          } else {
            await smartWait(5000, myRunId);
          }

          const navWb = await glideToEl('[data-demo="nav-wellbeing"]', myRunId, true, 2500);
          if (!navWb) router.push("/wellbeing");
          speakDemoLine(
            "Wellbeing Mirror adapts today's load with a two-tap check-in, sixty-second breathing reset, and guilt-free Grace Days."
          );
          await smartWait(1500, myRunId);
          await glideToTextButton(/\bGood\b/i, myRunId, true);
          await smartWait(1200, myRunId);
          await glideToTextButton(/\bLight\b/i, myRunId, true);
          await smartWait(3000, myRunId);

          const navFocus = await glideToEl('[data-demo="nav-focus"]', myRunId, true, 2500);
          if (!navFocus) router.push("/focus");
          speakDemoLine(
            "And Focus Studio runs calm, distraction-free study sprints linked directly to your active chapter."
          );
          await smartWait(1500, myRunId);
          await glideToTextButton(/\bStart\b/i, myRunId, true);
          await smartWait(2800, myRunId);
          advance();
          break;
        }
        case 7: {
          // Scene 7: Mock Exams & Book Studio
          const navMock = await glideToEl('[data-demo="nav-mock-exam"]', myRunId, true, 2500);
          if (!navMock) router.push("/mock-exam");
          await smartWait(4500, myRunId);

          const navIngest = await glideToEl('[data-demo="nav-ingest"]', myRunId, true, 2500);
          if (!navIngest) router.push("/ingest");
          speakDemoLine(
            "In Book Studio, upload any textbook or board paper PDF to turn it into an interactive chapter automatically."
          );
          await smartWait(5000, myRunId);
          advance();
          break;
        }
        case 8: {
          // Scene 8: Student Impact & Outro Modal
          await smartWait(10000, myRunId);
          advance();
          break;
        }
      }
    };

    runScene();
    return () => {
      runIdRef.current += 1;
    };
  }, [exitAutoDemo, glideToEl, glideToTextButton, isActive, persist, router, sceneIndex, smartWait, speakDemoLine, typeIntoEl]);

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
        if (e.key === "Escape") {
          e.preventDefault();
          exitAutoDemo();
        }
        return;
      }
      if (e.key === " ") {
        e.preventDefault();
        togglePause();
      } else if (e.key === "Escape") {
        e.preventDefault();
        exitAutoDemo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [exitAutoDemo, isActive, togglePause]);

  return (
    <AutoDemoContext.Provider
      value={{
        isActive,
        sceneIndex,
        sceneMeta: AUTO_SCENES[sceneIndex] ?? AUTO_SCENES[0],
        totalScenes: AUTO_SCENES.length,
        isPaused,
        voiceEnabled,
        progressPct,
        cursorPos,
        clickHalo,
        startAutoDemo,
        togglePause,
        skipScene,
        toggleVoice,
        exitAutoDemo,
      }}
    >
      {children}
    </AutoDemoContext.Provider>
  );
}
