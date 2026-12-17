"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Bell,
  Plus,
  Trash2,
  Check,
  LogOut,
  Move,
  Palette,
  Image as ImageIcon,
  Eye,
  EyeOff,
  ExternalLink,
  Sparkles,
} from "lucide-react";
import { ConceptNode, CoStudyPeer, FocusNote } from "@/types/udl";
import { deleteNoteApi, fetchNotes, saveNote } from "@/lib/api";
import { FocusTree } from "@/components/FocusTree";

interface CalmCoStudyProps {
  studentId: string;
  peers: CoStudyPeer[];
  concepts: ConceptNode[];
  selectedConcept: ConceptNode | null;
  initialMinutes?: number;
  autoStartSignal?: number;
  onExitFocus?: () => void;
  onCompleteFocusBlock?: (minutes: number) => void;
  isStandaloneRoute?: boolean;
}

type AmbientSound = "silent" | "soft-rain" | "pink-noise" | "binaural-lofi";

const NOTE_COLORS = [
  { name: "Butter", hex: "#FEF08A" },
  { name: "Rose", hex: "#FECACA" },
  { name: "Sky", hex: "#BFDBFE" },
  { name: "Mint", hex: "#BBF7D0" },
  { name: "Lavender", hex: "#E9D5FF" },
];

export function CalmCoStudy({
  studentId,
  peers,
  concepts,
  selectedConcept,
  initialMinutes = 45,
  autoStartSignal = 0,
  onExitFocus,
  onCompleteFocusBlock,
  isStandaloneRoute = false,
}: CalmCoStudyProps) {
  const [blockMinutes, setBlockMinutes] = useState<number>(initialMinutes);
  const [breakMinutes, setBreakMinutes] = useState<number>(10);
  const [numBlocks, setNumBlocks] = useState<number>(2);
  const [guidedBreaks, setGuidedBreaks] = useState<boolean>(true);
  const [customBlockInput, setCustomBlockInput] = useState<string>(String(initialMinutes));
  const [showCustomBlock, setShowCustomBlock] = useState<boolean>(false);
  const [customBreakInput, setCustomBreakInput] = useState<string>("10");
  const [showCustomBreak, setShowCustomBreak] = useState<boolean>(false);

  const totalFocusMinutes = blockMinutes * numBlocks;
  const [secondsLeft, setSecondsLeft] = useState<number>(totalFocusMinutes * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  const [taskInput, setTaskInput] = useState<string>(
    selectedConcept?.title ?? ""
  );
  const [ifTrigger, setIfTrigger] = useState<string>("YouTube");
  const [thenAction, setThenAction] = useState<string>(
    "take a breath and come back to my task"
  );

  const [ambientMode, setAmbientMode] = useState<AmbientSound>("silent");
  const [ambientVol, setAmbientVol] = useState<number>(40);
  const [ambientMuted, setAmbientMuted] = useState<boolean>(false);
  const [bellOn, setBellOn] = useState<boolean>(true);
  const [bellVol, setBellVol] = useState<number>(75);
  const [timerFinishedBanner, setTimerFinishedBanner] = useState<boolean>(false);
  const [focusHours, setFocusHours] = useState<number>(0);

  const [activeSwatch, setActiveSwatch] = useState<string>(NOTE_COLORS[0].hex);
  const [boardHidden, setBoardHidden] = useState<boolean>(false);

  const activeTaskTitle =
    taskInput.trim() || selectedConcept?.title || concepts[0]?.title || "Study";
  const storageKey = `ryze_focus_notes_${studentId}`;

  const [notes, setNotes] = useState<FocusNote[]>([]);
  const [openPaletteId, setOpenPaletteId] = useState<string | null>(null);
  const draggingRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);
  const canvasRef = useRef<HTMLDivElement | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceNodesRef = useRef<AudioNode[]>([]);
  const gainNodeRef = useRef<GainNode | null>(null);

  // Load persistent notes from backend with localStorage fallback
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetchNotes(studentId);
        if (!cancelled && res.notes && res.notes.length > 0) {
          setNotes(res.notes);
          if (typeof window !== "undefined") {
            window.localStorage.setItem(storageKey, JSON.stringify(res.notes));
          }
          return;
        }
      } catch {
        // Fallback to localStorage
      }
      if (typeof window !== "undefined") {
        try {
          const raw = window.localStorage.getItem(storageKey);
          if (!cancelled && raw) {
            const parsed = JSON.parse(raw) as FocusNote[];
            if (Array.isArray(parsed)) {
              setNotes(parsed);
            }
          }
        } catch {
          // ignore
        }
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [studentId, storageKey]);

  const persistNote = useCallback(
    (note: FocusNote, updatedList: FocusNote[]) => {
      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem(storageKey, JSON.stringify(updatedList));
        } catch {
          // ignore
        }
      }
      void saveNote(studentId, note).catch(() => {});
    },
    [studentId, storageKey]
  );

  const updateNote = (id: string, patch: Partial<FocusNote>, syncBackend = true) => {
    setNotes((prev) => {
      const next = prev.map((n) => (n.id === id ? { ...n, ...patch } : n));
      const target = next.find((n) => n.id === id);
      if (target && syncBackend) {
        persistNote(target, next);
      } else if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {
          // ignore
        }
      }
      return next;
    });
  };

  const addNoteAt = (x?: number, y?: number) => {
    const idx = notes.length;
    const newNote: FocusNote = {
      id: `note-${Date.now()}`,
      student_id: studentId,
      title: `Study Note ${idx + 1}`,
      description: "Write a formula, key takeaway, or reminder…",
      color: activeSwatch,
      linked_topic: activeTaskTitle,
      completed: false,
      x: x ?? 28 + (idx % 3) * 36,
      y: y ?? 28 + (idx % 3) * 28,
      width: 260,
      height: 195,
    };
    const next = [...notes, newNote];
    setNotes(next);
    persistNote(newNote, next);
  };

  const removeNote = (id: string) => {
    const next = notes.filter((n) => n.id !== id);
    setNotes(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    }
    void deleteNoteApi(studentId, id).catch(() => {});
  };

  const clearNotes = () => {
    notes.forEach((n) => {
      void deleteNoteApi(studentId, n.id).catch(() => {});
    });
    setNotes([]);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(storageKey, JSON.stringify([]));
    }
  };

  const playBellAndVibrate = useCallback(() => {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate([220, 100, 220]);
      } catch {
        // ignore
      }
    }
    if (!bellOn || typeof window === "undefined") return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(528, ctx.currentTime);
      gain.gain.setValueAtTime((bellVol / 100) * 0.22, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.6);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.6);
    } catch {
      // ignore
    }
  }, [bellOn, bellVol]);

  // Sync timer when plan settings change while paused
  useEffect(() => {
    if (!isRunning) {
      setSecondsLeft(blockMinutes * numBlocks * 60);
    }
  }, [blockMinutes, numBlocks, isRunning]);

  useEffect(() => {
    if (autoStartSignal > 0) {
      setBlockMinutes(initialMinutes);
      setNumBlocks(1);
      setCustomBlockInput(String(initialMinutes));
      setSecondsLeft(initialMinutes * 60);
      setIsRunning(true);
      setTimerFinishedBanner(false);
    }
  }, [autoStartSignal, initialMinutes]);

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          setTimerFinishedBanner(true);
          playBellAndVibrate();
          const completedMins = blockMinutes * numBlocks;
          setFocusHours((h) => Number((h + completedMins / 60).toFixed(2)));
          onCompleteFocusBlock?.(completedMins);
          return completedMins * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, blockMinutes, numBlocks, onCompleteFocusBlock, playBellAndVibrate]);

  useEffect(() => {
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = ambientMuted ? 0 : (ambientVol / 100) * 0.09;
    }
  }, [ambientVol, ambientMuted]);

  useEffect(() => {
    const stopAudio = () => {
      for (const node of sourceNodesRef.current) {
        if ("stop" in node) {
          try {
            (node as AudioBufferSourceNode | OscillatorNode).stop();
          } catch {
            // ignore
          }
        }
      }
      sourceNodesRef.current = [];
      gainNodeRef.current = null;
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    };

    stopAudio();
    if (ambientMode === "silent" || typeof window === "undefined") return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    audioCtxRef.current = ctx;
    const gain = ctx.createGain();
    gain.gain.value = ambientMuted ? 0 : (ambientVol / 100) * 0.09;
    gain.connect(ctx.destination);
    gainNodeRef.current = gain;

    if (ambientMode === "pink-noise" || ambientMode === "soft-rain") {
      const bufferSize = ctx.sampleRate * 3;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
        b6 = white * 0.115926;
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;

      if (ambientMode === "soft-rain") {
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = 950;
        filter.Q.value = 0.65;
        src.connect(filter);
        filter.connect(gain);
      } else {
        src.connect(gain);
      }
      src.start();
      sourceNodesRef.current.push(src);
    } else if (ambientMode === "binaural-lofi") {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = "sine";
      osc2.type = "sine";
      osc1.frequency.value = 200;
      osc2.frequency.value = 210;
      osc1.connect(gain);
      osc2.connect(gain);
      osc1.start();
      osc2.start();
      sourceNodesRef.current.push(osc1, osc2);
    }

    return stopAudio;
  }, [ambientMode, ambientVol, ambientMuted]);

  const formatTimer = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (h > 0) {
      return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const totalSecs = Math.max(1, totalFocusMinutes * 60);
  const progressRatio = Math.min(1, Math.max(0, secondsLeft / totalSecs));
  const ringRadius = 104;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = ringCircumference * (1 - progressRatio);

  const summaryHours = Math.floor(totalFocusMinutes / 60);
  const summaryRemMins = totalFocusMinutes % 60;
  const totalFormatted =
    summaryHours > 0
      ? `${summaryHours} h ${summaryRemMins > 0 ? `${summaryRemMins} min` : ""}`.trim()
      : `${summaryRemMins} min`;

  return (
    <div
      className={`${
        isStandaloneRoute ? "min-h-screen" : "rounded-3xl"
      } bg-gradient-to-br from-[#101D16] via-[#14231B] to-[#1A2D23] text-[#FBF8F1] p-5 sm:p-7 border border-white/10`}
    >
      {/* Top Studio Header Bar (matches Ryze Focus Space) */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <span className="text-2xl font-extrabold tracking-tight text-white">
            ryze<span className="text-[#F3C853]">.</span>
          </span>
          {!isStandaloneRoute && (
            <Link
              href="/focus"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-[11px] font-semibold text-[#D6DFD9]"
            >
              <ExternalLink className="w-3 h-3 text-[#F3C853]" />
              Full Route (/focus)
            </Link>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#243528] border border-[#F3C853]/30 text-xs font-semibold text-[#E8E2C8]">
            <Sparkles className="w-3.5 h-3.5 text-[#F3C853]" />
            Get Ryze Focus
          </span>
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/15 text-xs font-semibold text-[#D6DFD9]">
            <span className="w-2 h-2 rounded-full bg-[#F3C853]" />
            Focus Mode: {peers.length} quiet peers
          </span>
          {onExitFocus ? (
            <button
              type="button"
              onClick={onExitFocus}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-[#FBF8F1] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Exit
            </button>
          ) : (
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-[#FBF8F1]"
            >
              <LogOut className="w-3.5 h-3.5" /> Exit
            </Link>
          )}
        </div>
      </div>

      {/* Main Two-Column Ryze Focus Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 pt-6 items-start">
        {/* LEFT COLUMN: Timer, Task, If-Then Plan, Session Planner, Audio & Bell */}
        <div className="lg:col-span-4 space-y-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#98A89E]">
              FOCUS SPACE
            </p>
            <p className="text-xs text-[#98A89E] mt-1">
              Independent session · {activeTaskTitle}
            </p>
            <h2 className="text-2xl font-extrabold tracking-tight text-white mt-1.5">
              {isRunning ? "Focusing calmly…" : "Ready when you are"}
            </h2>
          </div>

          {/* Circular Glowing Timer Ring */}
          <div className="flex flex-col items-center justify-center py-2">
            <div className="relative w-60 h-60 flex items-center justify-center">
              <svg className="w-60 h-60 -rotate-90" viewBox="0 0 240 240">
                <circle
                  cx="120"
                  cy="120"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(216, 223, 200, 0.14)"
                  strokeWidth="12"
                />
                <circle
                  cx="120"
                  cy="120"
                  r={ringRadius}
                  fill="none"
                  stroke="#D8DFC8"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-500 drop-shadow-[0_0_16px_rgba(216,223,200,0.4)]"
                />
              </svg>
              <div className="absolute top-1.5 w-2.5 h-2.5 rounded-full bg-[#D8DFC8] shadow-[0_0_10px_#D8DFC8]" />
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-4xl font-extrabold tracking-tight font-mono text-white">
                  {formatTimer(secondsLeft)}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#98A89E] mt-1.5">
                  TOTAL FOCUS
                </span>
              </div>
            </div>
          </div>

          {timerFinishedBanner && (
            <div className="rounded-2xl bg-[#F3C853] text-[#11221A] px-4 py-2.5 text-xs font-extrabold text-center">
              Focus block complete! Your Focus Tree grew by {(totalFocusMinutes / 60).toFixed(1)}h.
            </div>
          )}

          {/* TASK Input */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-[#98A89E]">
              TASK
            </label>
            <input
              type="text"
              value={taskInput}
              onChange={(e) => setTaskInput(e.target.value)}
              placeholder="e.g. Physics Q1-5"
              className="w-full rounded-xl bg-[#18271F] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-[#7E9085] outline-none focus:border-[#F3C853]"
            />
          </div>

          {/* YOUR IF-THEN PLAN */}
          <div className="rounded-2xl bg-[#16251D] border border-white/10 p-4 space-y-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#98A89E]">
              YOUR IF-THEN PLAN
            </p>
            <div className="space-y-1">
              <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#7E9085]">
                IF I FEEL LIKE OPENING…
              </label>
              <input
                type="text"
                value={ifTrigger}
                onChange={(e) => setIfTrigger(e.target.value)}
                className="w-full rounded-xl bg-[#122019] border border-white/10 px-3 py-2 text-xs text-white outline-none focus:border-[#F3C853]"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#7E9085]">
                THEN I WILL…
              </label>
              <input
                type="text"
                value={thenAction}
                onChange={(e) => setThenAction(e.target.value)}
                className="w-full rounded-xl bg-[#122019] border border-white/10 px-3 py-2 text-xs text-white outline-none focus:border-[#F3C853]"
              />
            </div>
          </div>

          {/* Plan your session */}
          <div className="rounded-2xl bg-[#16251D] border border-white/10 p-4 space-y-4">
            <h3 className="text-sm font-bold text-white">Plan your session</h3>

            {/* Focus length */}
            <div className="space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#98A89E]">
                FOCUS LENGTH (EACH BLOCK)
              </p>
              <div className="flex flex-wrap gap-2">
                {[15, 25, 45, 60, 90].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setBlockMinutes(m);
                      setShowCustomBlock(false);
                      setIsRunning(false);
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      !showCustomBlock && blockMinutes === m
                        ? "bg-[#F3C853] text-[#11221A]"
                        : "bg-white/5 border border-white/15 text-[#D6DFD9] hover:bg-white/10"
                    }`}
                  >
                    {m} min
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setShowCustomBlock((v) => !v)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                    showCustomBlock
                      ? "bg-[#F3C853] text-[#11221A]"
                      : "bg-white/5 border border-white/15 text-[#D6DFD9] hover:bg-white/10"
                  }`}
                >
                  Custom
                </button>
              </div>
              {showCustomBlock && (
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="number"
                    min={1}
                    max={180}
                    value={customBlockInput}
                    onChange={(e) => setCustomBlockInput(e.target.value)}
                    className="w-20 rounded-lg bg-[#101D16] border border-white/15 px-2.5 py-1 text-xs text-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const val = Math.min(180, Math.max(1, Number(customBlockInput) || 25));
                      setBlockMinutes(val);
                      setIsRunning(false);
                    }}
                    className="px-3 py-1 rounded-lg bg-[#F3C853] text-[#11221A] text-xs font-bold cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
              )}
            </div>

            {/* Break length */}
            <div className="space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#98A89E]">
                BREAK LENGTH
              </p>
              <div className="flex flex-wrap gap-2">
                {[5, 10, 15].map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => {
                      setBreakMinutes(b);
                      setShowCustomBreak(false);
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                      !showCustomBreak && breakMinutes === b
                        ? "bg-[#F3C853] text-[#11221A]"
                        : "bg-white/5 border border-white/15 text-[#D6DFD9] hover:bg-white/10"
                    }`}
                  >
                    {b} min
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setShowCustomBreak((v) => !v)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                    showCustomBreak
                      ? "bg-[#F3C853] text-[#11221A]"
                      : "bg-white/5 border border-white/15 text-[#D6DFD9] hover:bg-white/10"
                  }`}
                >
                  Custom
                </button>
              </div>
              {showCustomBreak && (
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={customBreakInput}
                    onChange={(e) => setCustomBreakInput(e.target.value)}
                    className="w-20 rounded-lg bg-[#101D16] border border-white/15 px-2.5 py-1 text-xs text-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setBreakMinutes(Math.min(60, Math.max(1, Number(customBreakInput) || 10)))
                    }
                    className="px-3 py-1 rounded-lg bg-[#F3C853] text-[#11221A] text-xs font-bold cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
              )}
            </div>

            {/* Number of Focus Blocks */}
            <div className="space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#98A89E]">
                NUMBER OF FOCUS BLOCKS
              </p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setNumBlocks((n) => Math.max(1, n - 1))}
                  className="w-8 h-8 rounded-full bg-white/5 border border-white/15 flex items-center justify-center text-sm font-bold hover:bg-white/10 cursor-pointer"
                >
                  −
                </button>
                <span className="text-sm font-bold w-6 text-center">{numBlocks}</span>
                <button
                  type="button"
                  onClick={() => setNumBlocks((n) => Math.min(8, n + 1))}
                  className="w-8 h-8 rounded-full bg-white/5 border border-white/15 flex items-center justify-center text-sm font-bold hover:bg-white/10 cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            {/* Ryze Guided Breaks toggle card */}
            <div className="rounded-xl bg-[#202F21] border border-[#F3C853]/30 p-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-white">Ryze Guided Breaks</p>
                <p className="text-[11px] text-[#98A89E]">
                  A quick pen-and-paper reset (1–5 min) in each break. Always skippable.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setGuidedBreaks((v) => !v)}
                aria-label="Toggle Ryze Guided Breaks"
                className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer ${
                  guidedBreaks ? "bg-[#F3C853]" : "bg-white/20"
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-[#11221A] transition-transform ${
                    guidedBreaks ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {/* Timeline Bar + Summary */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-1 h-2">
                {Array.from({ length: numBlocks }).map((_, idx) => (
                  <React.Fragment key={idx}>
                    <div className="flex-1 h-full rounded-full bg-[#86C98A]" />
                    {idx < numBlocks - 1 && (
                      <div className="w-7 h-full rounded-full bg-[#F3C853]" />
                    )}
                  </React.Fragment>
                ))}
              </div>
              <p className="text-[11px] text-[#D6DFD9]">
                <span className="font-bold text-[#F3C853]">
                  {numBlocks} × {blockMinutes} min
                </span>{" "}
                of focus ({totalFormatted}) with {breakMinutes} min break{" "}
                {guidedBreaks ? "(guided)." : "."}
              </p>
            </div>
          </div>

          {/* Start focusing & Reset */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setTimerFinishedBanner(false);
                setIsRunning((r) => !r);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#9A8D4C] hover:bg-[#F3C853] text-[#11221A] text-xs font-extrabold transition-colors cursor-pointer"
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isRunning ? "Pause focusing" : "Start focusing"}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRunning(false);
                setSecondsLeft(blockMinutes * numBlocks * 60);
                setTimerFinishedBanner(false);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-[#D6DFD9] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
          <p className="text-[11px] text-[#7E9085]">
            Plan your blocks, then start. You can pause or stop whenever you need.
          </p>
        </div>

        {/* RIGHT COLUMN: Dotted Dark-Forest Focus Board + Bottom Controls & Focus Tree */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Focus Board */}
          <div className="rounded-2xl bg-[#16241C] border border-white/15 overflow-hidden">
            {/* Board Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-white/10 bg-[#14221A]">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs font-bold text-white">Focus Board</span>
                <button
                  type="button"
                  onClick={() => addNoteAt()}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F3C853] hover:bg-[#e5b93f] text-[#11221A] text-xs font-extrabold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Note
                </button>
                <button
                  type="button"
                  onClick={() => addNoteAt()}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-[#D6DFD9] cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5" /> Image
                </button>
                <div className="flex items-center gap-1.5 pl-1">
                  {NOTE_COLORS.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setActiveSwatch(c.hex)}
                      style={{ backgroundColor: c.hex }}
                      aria-label={`Select ${c.name} note color`}
                      className={`w-5 h-5 rounded-full cursor-pointer transition-transform ${
                        activeSwatch === c.hex
                          ? "ring-2 ring-white scale-110"
                          : "opacity-80 hover:opacity-100"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={clearNotes}
                  className="px-3 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-[11px] font-semibold text-[#98A89E] hover:text-white cursor-pointer"
                >
                  Clear notes
                </button>
                <button
                  type="button"
                  onClick={() => setBoardHidden((h) => !h)}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-[11px] font-semibold text-[#D6DFD9] cursor-pointer"
                >
                  {boardHidden ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  {boardHidden ? "Show" : "Hide"}
                </button>
              </div>
            </div>

            {/* Dotted Canvas */}
            {!boardHidden && (
              <div
                ref={canvasRef}
                onDoubleClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  addNoteAt(
                    Math.max(16, e.clientX - rect.left - 80),
                    Math.max(16, e.clientY - rect.top - 40)
                  );
                }}
                onPointerMove={(e) => {
                  if (!draggingRef.current) return;
                  const d = draggingRef.current;
                  updateNote(
                    d.id,
                    {
                      x: Math.max(8, d.origX + (e.clientX - d.startX)),
                      y: Math.max(8, d.origY + (e.clientY - d.startY)),
                    },
                    false
                  );
                }}
                onPointerUp={() => {
                  if (!draggingRef.current) return;
                  const id = draggingRef.current.id;
                  draggingRef.current = null;
                  const target = notes.find((n) => n.id === id);
                  if (target) persistNote(target, notes);
                }}
                className="relative w-full min-h-[540px] bg-[#16241C] overflow-auto"
                style={{
                  backgroundImage:
                    "radial-gradient(rgba(255,255,255,0.14) 1px, transparent 1px)",
                  backgroundSize: "18px 18px",
                }}
              >
                {notes.length === 0 && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 pointer-events-none">
                    <div className="flex items-center -space-x-2 mb-4">
                      <div className="w-10 h-10 rounded-lg bg-[#FEF08A] -rotate-6 shadow-md" />
                      <div className="w-10 h-10 rounded-lg bg-[#BFDBFE] rotate-3 shadow-md" />
                      <div className="w-10 h-10 rounded-lg bg-[#FBF8F1] rotate-6 shadow-md" />
                    </div>
                    <p className="text-sm font-bold text-white max-w-xs">
                      Paste a formula sheet, add a sticky note, or drop an image here.
                    </p>
                    <p className="text-xs text-[#98A89E] mt-1.5">
                      Double-click anywhere to start a note
                    </p>
                  </div>
                )}

                {notes.map((note) => {
                  const cardBg = note.completed ? "#BBF7D0" : note.color || "#FEF08A";
                  return (
                    <div
                      key={note.id}
                      style={{
                        left: note.x,
                        top: note.y,
                        width: note.width,
                        minHeight: note.height,
                        backgroundColor: cardBg,
                      }}
                      className={`absolute rounded-2xl border p-3.5 shadow-lg flex flex-col gap-2 resize overflow-auto ${
                        note.completed
                          ? "border-[#2F6B4F] ring-2 ring-[#2F6B4F]/40"
                          : "border-[#11221A]/15"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <button
                          type="button"
                          onPointerDown={(e) => {
                            draggingRef.current = {
                              id: note.id,
                              startX: e.clientX,
                              startY: e.clientY,
                              origX: note.x,
                              origY: note.y,
                            };
                          }}
                          className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-[#11221A]/60 cursor-grab active:cursor-grabbing"
                        >
                          <Move className="w-3 h-3" /> Drag
                        </button>

                        <div className="flex items-center gap-1.5 relative">
                          <button
                            type="button"
                            onClick={() =>
                              setOpenPaletteId((cur) => (cur === note.id ? null : note.id))
                            }
                            aria-label="Pick card color"
                            className="p-1 rounded-full bg-white/60 hover:bg-white text-[#11221A] cursor-pointer"
                          >
                            <Palette className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeNote(note.id)}
                            aria-label="Delete note"
                            className="p-1 rounded-full bg-white/60 hover:bg-white text-[#B91C1C] cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>

                          {openPaletteId === note.id && (
                            <div className="absolute right-0 top-7 z-20 flex items-center gap-1 bg-white rounded-full p-1.5 shadow-lg border border-[#E6E0D4]">
                              {NOTE_COLORS.map((c) => (
                                <button
                                  key={c.hex}
                                  type="button"
                                  onClick={() => {
                                    updateNote(note.id, { color: c.hex });
                                    setOpenPaletteId(null);
                                  }}
                                  style={{ backgroundColor: c.hex }}
                                  className="w-4 h-4 rounded-full border border-[#11221A]/20 cursor-pointer"
                                  title={c.name}
                                />
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      <input
                        type="text"
                        value={note.title}
                        onChange={(e) => updateNote(note.id, { title: e.target.value })}
                        placeholder="Note Title…"
                        className="w-full bg-transparent text-sm font-extrabold text-[#11221A] border-b border-[#11221A]/15 pb-1 outline-none"
                      />

                      <textarea
                        rows={3}
                        value={note.description}
                        onChange={(e) => updateNote(note.id, { description: e.target.value })}
                        placeholder="Write key idea…"
                        className="w-full bg-transparent text-xs text-[#11221A]/90 outline-none resize-none leading-relaxed flex-1"
                      />

                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#11221A]/10">
                        <select
                          value={note.linked_topic}
                          onChange={(e) => updateNote(note.id, { linked_topic: e.target.value })}
                          className="bg-white/65 rounded-full px-2 py-0.5 text-[10px] font-bold text-[#11221A] outline-none max-w-[120px]"
                        >
                          {concepts.map((c) => (
                            <option key={c.id} value={c.title}>
                              {c.title}
                            </option>
                          ))}
                          {!concepts.some((c) => c.title === note.linked_topic) && (
                            <option value={note.linked_topic}>{note.linked_topic}</option>
                          )}
                        </select>

                        <button
                          type="button"
                          onClick={() => updateNote(note.id, { completed: !note.completed })}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold cursor-pointer ${
                            note.completed
                              ? "bg-[#13281F] text-[#FBF8F1]"
                              : "bg-white/75 text-[#11221A] hover:bg-white"
                          }`}
                        >
                          <Check className="w-3 h-3" />
                          {note.completed ? "Completed" : "Mark Completed"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Bottom Row beneath Focus Board: Audio/Bell/Focus Mode (left) + Growing Focus Tree (bottom right) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            <div className="flex flex-col justify-between gap-4">
              {/* Ambient sound */}
              <div className="rounded-2xl bg-[#16251D] border border-white/10 p-4 space-y-3">
                <p className="text-xs font-bold text-white">Ambient sound</p>
                <select
                  value={ambientMode}
                  onChange={(e) => setAmbientMode(e.target.value as AmbientSound)}
                  className="w-full rounded-xl bg-[#111E17] border border-white/15 px-3 py-2 text-xs text-white outline-none"
                >
                  <option value="silent">Off</option>
                  <option value="soft-rain">Soft Rain</option>
                  <option value="pink-noise">Pink Noise (1/f)</option>
                  <option value="binaural-lofi">Alpha Binaural (10Hz)</option>
                </select>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (ambientMode === "silent") setAmbientMode("soft-rain");
                      setAmbientMuted(false);
                    }}
                    className="px-3 py-1 rounded-full bg-white/5 border border-white/15 text-[11px] font-semibold text-[#D6DFD9] hover:bg-white/10 whitespace-nowrap cursor-pointer"
                  >
                    Play
                  </button>
                  <button
                    type="button"
                    onClick={() => setAmbientMuted((m) => !m)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/5 border border-white/15 text-[11px] font-semibold text-[#D6DFD9] hover:bg-white/10 whitespace-nowrap cursor-pointer"
                  >
                    {ambientMuted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                    {ambientMuted ? "Unmute" : "Mute"}
                  </button>
                  <input
                    type="range"
                    min={5}
                    max={100}
                    value={ambientVol}
                    onChange={(e) => setAmbientVol(Number(e.target.value))}
                    className="flex-1 min-w-[60px] accent-[#3B82F6]"
                    aria-label="Ambient volume"
                  />
                </div>
                <p className="text-[11px] text-[#7E9085]">
                  Sound starts only when you press Play.
                </p>
              </div>

              {/* Bell */}
              <div className="rounded-2xl bg-[#16251D] border border-white/10 p-4 space-y-3">
                <p className="text-xs font-bold text-white">Bell</p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setBellOn((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/15 text-[11px] font-semibold text-white whitespace-nowrap cursor-pointer"
                  >
                    <Bell className={`w-3 h-3 ${bellOn ? "text-[#F3C853]" : "opacity-40"}`} />
                    Bell: {bellOn ? "On" : "Off"}
                  </button>
                  <span className="text-[11px] text-[#98A89E] whitespace-nowrap">Bell volume</span>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={bellVol}
                    onChange={(e) => setBellVol(Number(e.target.value))}
                    className="flex-1 min-w-[60px] accent-[#3B82F6]"
                    aria-label="Bell volume"
                  />
                  <button
                    type="button"
                    onClick={playBellAndVibrate}
                    className="px-3 py-1 rounded-full bg-white/5 border border-white/15 text-[11px] font-semibold text-white hover:bg-white/10 whitespace-nowrap cursor-pointer"
                  >
                    Test bell
                  </button>
                </div>
                <p className="text-[11px] text-[#7E9085]">
                  The bell rings when breaks start and end, separate from ambient sound.
                </p>
              </div>

              {/* Ryze Focus Mode */}
              <div className="rounded-2xl bg-[#16251D] border border-white/10 p-4 space-y-1.5">
                <p className="text-xs font-bold text-white">Ryze Focus Mode</p>
                <p className="text-[11px] text-[#98A89E]">
                  Install or connect the Ryze Focus extension to block distracting sites here.
                </p>
                <p className="text-[11px] text-[#7E9085]">
                  Emergency bypasses: 2 of 2 this week · resets Monday
                </p>
              </div>
            </div>

            {/* Growing Focus Tree at bottom-right beneath Focus Board */}
            <div className="flex flex-col justify-end">
              <FocusTree
                focusHours={focusHours}
                onAddHours={(h) => setFocusHours((v) => v + h)}
                onResetHours={() => setFocusHours(0)}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
