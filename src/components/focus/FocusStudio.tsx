"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Bell,
  Check,
  Eye,
  EyeOff,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Shield,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
} from "lucide-react";
import { SSC_SUBJECTS } from "@/data/ssc-syllabus";
import { logLearningActivity } from "@/lib/calendarSync";
import {
  fetchBackendFocusSessions,
  logBackendFocusSession,
} from "@/lib/platform-api";
import { FocusTree } from "@/components/focus/FocusTree";

type AmbientSound = "silent" | "soft-rain" | "pink-noise" | "warm-lofi";

interface StickyNote {
  id: string;
  text: string;
  color: string;
}

const NOTE_COLORS = [
  { name: "Butter", hex: "#FEF08A" },
  { name: "Rose", hex: "#F9C5C8" },
  { name: "Sky", hex: "#DCEEFB" },
  { name: "Mint", hex: "#D6F3EE" },
  { name: "Lavender", hex: "#EAE4FA" },
];

const NOTES_STORAGE_KEY = "ssc_focus_sticky_notes_v1";
const HOURS_STORAGE_KEY = "ssc_focus_hours_v1";
const DISTRACTION_STORAGE_KEY = "ssc_focus_distraction_plan_v1";

export function FocusStudio() {
  const [blockMinutes, setBlockMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);
  const [numBlocks, setNumBlocks] = useState(2);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [completedBanner, setCompletedBanner] = useState(false);

  const [selectedSubject, setSelectedSubject] = useState(
    SSC_SUBJECTS[0]?.name || "Algebra (Mathematics Part 1)"
  );
  const [taskInput, setTaskInput] = useState(
    "Linear Equations — Practice Set 1.1"
  );
  const [ifTrigger, setIfTrigger] = useState("my phone or YouTube");
  const [thenAction, setThenAction] = useState(
    "take 3 slow breaths and return to my current step"
  );

  const [ambientMode, setAmbientMode] = useState<AmbientSound>("silent");
  const [ambientVol, setAmbientVol] = useState(35);
  const [ambientMuted, setAmbientMuted] = useState(false);
  const [bellOn, setBellOn] = useState(true);

  const [focusHours, setFocusHours] = useState<number>(1.5);
  const [notes, setNotes] = useState<StickyNote[]>([]);
  const hydratedFocusRef = useRef(false);
  const [newNoteText, setNewNoteText] = useState("");
  const [activeSwatch, setActiveSwatch] = useState(NOTE_COLORS[0].hex);
  const [boardHidden, setBoardHidden] = useState(false);
  const [customMinutes, setCustomMinutes] = useState<string>("25");
  const [planSavedBanner, setPlanSavedBanner] = useState(false);
  const [calmTriggeredBanner, setCalmTriggeredBanner] = useState(false);
  const [gentleMoodActive, setGentleMoodActive] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceNodesRef = useRef<AudioNode[]>([]);
  const gainNodeRef = useRef<GainNode | null>(null);

  useEffect(() => {
    try {
      const savedMood = window.localStorage.getItem("ssc_wellbeing_mood");
      if (savedMood === "rough" || savedMood === "low") {
        setBlockMinutes(15);
        setSecondsLeft(15 * 60);
        setCustomMinutes("15");
        setGentleMoodActive(true);
      }

      const rawPlan = window.localStorage.getItem(DISTRACTION_STORAGE_KEY);
      if (rawPlan) {
        const parsedPlan = JSON.parse(rawPlan) as { ifTrigger?: string; thenAction?: string };
        if (parsedPlan.ifTrigger) setIfTrigger(parsedPlan.ifTrigger);
        if (parsedPlan.thenAction) setThenAction(parsedPlan.thenAction);
      }

      const rawHours = window.localStorage.getItem(HOURS_STORAGE_KEY);
      if (rawHours) setFocusHours(Number(rawHours));
      const rawNotes = window.localStorage.getItem(NOTES_STORAGE_KEY);
      setNotes(
        rawNotes
          ? (JSON.parse(rawNotes) as StickyNote[])
          : [
              {
                id: "n-1",
                text: "Focus on 1 small sub-topic at a time. No rush!",
                color: "#D6F3EE",
              },
            ]
      );
    } catch {
      // ignore
    } finally {
      hydratedFocusRef.current = true;
    }

    fetchBackendFocusSessions()
      .then((res) => {
        if (res.total_minutes > 0) {
          setFocusHours(Number((res.total_minutes / 60).toFixed(2)));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!hydratedFocusRef.current) return;
    try {
      window.localStorage.setItem(HOURS_STORAGE_KEY, String(focusHours));
    } catch {
      // ignore
    }
  }, [focusHours]);

  useEffect(() => {
    if (!hydratedFocusRef.current) return;
    try {
      window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
    } catch {
      // ignore
    }
  }, [notes]);

  // Procedural Web Audio ambient soundscape
  useEffect(() => {
    const stopAudio = () => {
      for (const node of sourceNodesRef.current) {
        try {
          if ("stop" in node && typeof (node as AudioScheduledSourceNode).stop === "function") {
            (node as AudioScheduledSourceNode).stop();
          }
          node.disconnect();
        } catch {
          // ignore
        }
      }
      sourceNodesRef.current = [];
    };

    stopAudio();

    if (ambientMode === "silent" || ambientMuted) {
      return () => stopAudio();
    }

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        void ctx.resume();
      }

      const masterGain = ctx.createGain();
      masterGain.gain.value = (ambientVol / 100) * 0.25;
      masterGain.connect(ctx.destination);
      gainNodeRef.current = masterGain;

      if (ambientMode === "soft-rain" || ambientMode === "pink-noise") {
        const bufferSize = ctx.sampleRate * 2;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99765 * b0 + white * 0.099046;
          b1 = 0.963 * b1 + white * 0.2965164;
          b2 = 0.57 * b2 + white * 1.0526913;
          data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.08;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = ambientMode === "soft-rain" ? 900 : 450;

        noise.connect(filter);
        filter.connect(masterGain);
        noise.start();
        sourceNodesRef.current = [noise, filter, masterGain];
      } else {
        // Warm Lo-Fi pad chord (filtered triangle triad)
        const freqs = [220, 277.18, 329.63, 415.3];
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 680;
        filter.connect(masterGain);

        const oscNodes: AudioNode[] = [];
        for (const f of freqs) {
          const osc = ctx.createOscillator();
          const oscGain = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.value = f;
          oscGain.gain.value = 0.08;
          osc.connect(oscGain);
          oscGain.connect(filter);
          osc.start();
          oscNodes.push(osc, oscGain);
        }
        sourceNodesRef.current = [...oscNodes, filter, masterGain];
      }
    } catch {
      // ignore audio restrictions
    }

    return () => stopAudio();
  }, [ambientMode, ambientMuted, ambientVol]);

  // Countdown timer
  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          setCompletedBanner(true);
          setFocusHours((h) => Number((h + blockMinutes / 60).toFixed(2)));
          logLearningActivity({
            subject: selectedSubject,
            chapterTitle: "Focus Session",
            subTopicTitle: taskInput.trim() || "Deep Focus Block",
            minutesSpent: blockMinutes,
            source: "planner_block",
          });
          logBackendFocusSession({
            subject_id: selectedSubject,
            chapter_title: taskInput.trim() || "Deep Focus Block",
            duration_minutes: blockMinutes,
            completed: true,
          }).catch(() => {});
          if (bellOn) {
            try {
              const ctx = audioCtxRef.current || new AudioContext();
              const osc = ctx.createOscillator();
              const g = ctx.createGain();
              osc.type = "sine";
              osc.frequency.value = 528;
              g.gain.setValueAtTime(0.25, ctx.currentTime);
              g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
              osc.connect(g);
              g.connect(ctx.destination);
              osc.start();
              osc.stop(ctx.currentTime + 1.2);
            } catch {
              // ignore
            }
          }
          return blockMinutes * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning, blockMinutes, bellOn, selectedSubject, taskInput]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  const handleSelectDuration = (m: number) => {
    const clamped = Math.max(1, Math.min(120, Math.round(m)));
    setBlockMinutes(clamped);
    setCustomMinutes(String(clamped));
    setIsRunning(false);
    setSecondsLeft(clamped * 60);
    setCompletedBanner(false);
  };

  const addNote = () => {
    const trimmed = newNoteText.trim();
    if (!trimmed) return;
    setNotes((prev) => [
      { id: `n-${Date.now()}`, text: trimmed, color: activeSwatch },
      ...prev,
    ]);
    setNewNoteText("");
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    addNote();
  };

  const handleSaveDistractionPlan = () => {
    try {
      window.localStorage.setItem(
        DISTRACTION_STORAGE_KEY,
        JSON.stringify({ ifTrigger: ifTrigger.trim(), thenAction: thenAction.trim() })
      );
      setPlanSavedBanner(true);
      window.setTimeout(() => setPlanSavedBanner(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      {completedBanner && (
        <div className="rounded-3xl bg-[#D6F3EE] border border-[#74C9BC] p-4 flex items-center justify-between gap-3">
          <p className="text-sm font-bold text-[#0F766E] flex items-center gap-2">
            <Check className="w-4 h-4" />
            Awesome! {blockMinutes}-minute focus block completed and logged to your Calendar streak.
          </p>
          <button
            type="button"
            onClick={() => setCompletedBanner(false)}
            className="text-xs font-bold text-[#111827] underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Focus Timer + If-Then Shield + Soundscape */}
        <div className="lg:col-span-7 space-y-6">
          <section className="rounded-3xl bg-white border border-[#F0E8E0] p-6 sm:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#FF8C69]">
                  Calm Focus Timer
                </p>
                <h2 className="text-xl font-bold text-[#111827] mt-0.5">
                  {taskInput || "Focused Study Session"}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {[15, 25, 45, 60].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => handleSelectDuration(m)}
                    className={`rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                      blockMinutes === m
                        ? "bg-[var(--accent-primary)] text-[var(--accent-on-primary)]"
                        : "bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                    }`}
                  >
                    {m}m
                  </button>
                ))}
                <label className="inline-flex items-center gap-1 text-xs font-bold text-[var(--text-secondary)] ml-1">
                  <span>Custom:</span>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={customMinutes}
                    onChange={(e) => {
                      setCustomMinutes(e.target.value);
                      const val = Number(e.target.value);
                      if (Number.isFinite(val) && val >= 1 && val <= 120) {
                        handleSelectDuration(val);
                      }
                    }}
                    aria-label="Custom focus duration in minutes"
                    className="w-16 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2.5 py-1 text-xs font-bold text-[var(--text-primary)]"
                  />
                </label>
              </div>
            </div>

            {gentleMoodActive && (
              <div className="rounded-2xl bg-[var(--accent-soft)] border border-[var(--border-subtle)] px-4 py-2.5 text-xs font-bold text-[var(--accent-soft-text)]">
                Gentle 15-minute focus preset active based on your Well-being check-in.
              </div>
            )}

            {/* Big Calm Countdown Display */}
            <div className="rounded-3xl bg-gradient-to-br from-[#FFF8F2] to-[#FFE5CC]/55 border border-[#F0E8E0] py-10 px-6 text-center space-y-5">
              <div className="text-5xl sm:text-6xl font-extrabold tracking-tight text-[#111827] tabular-nums">
                {mins}:{secs}
              </div>
              <p className="text-xs font-semibold text-[#6B7280]">
                {numBlocks} blocks planned • {breakMinutes}m gentle break between blocks
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsRunning((r) => !r)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#FF8C69] px-7 py-3 text-sm font-bold text-white shadow-[0_6px_18px_rgba(255,140,105,0.35)] hover:bg-[#F57C57] transition-all"
                >
                  {isRunning ? (
                    <>
                      <Pause className="w-4 h-4" />
                      <span>Pause Focus</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      <span>Start Focus</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsRunning(false);
                    setSecondsLeft(blockMinutes * 60);
                  }}
                  aria-label="Reset timer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E5E7EB] px-4 py-3 text-xs font-bold text-[#374151] hover:bg-[#F9FAFB]"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset</span>
                </button>

                <button
                  type="button"
                  onClick={() => setBellOn((b) => !b)}
                  aria-label={bellOn ? "Disable completion chime" : "Enable completion chime"}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-3 text-xs font-bold border ${
                    bellOn
                      ? "bg-[#EAF8F1] border-[#74C9BC]/50 text-[#0F766E]"
                      : "bg-white border-[#E5E7EB] text-[#6B7280]"
                  }`}
                >
                  <Bell className="w-4 h-4" />
                  <span>{bellOn ? "Chime On" : "Chime Off"}</span>
                </button>
              </div>
            </div>

            {/* Subject & Task Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#374151] mb-1">
                  SSC Subject
                </label>
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="w-full rounded-2xl border border-[#E5E7EB] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#111827]"
                >
                  {SSC_SUBJECTS.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#374151] mb-1">
                  What will I finish in this block?
                </label>
                <input
                  type="text"
                  value={taskInput}
                  onChange={(e) => setTaskInput(e.target.value)}
                  placeholder="e.g. Ch 1: Kepler's Laws"
                  className="w-full rounded-2xl border border-[#E5E7EB] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#111827]"
                />
              </div>
            </div>

            {/* Ambient Soundscape Controls */}
            <div className="rounded-2xl bg-[#FFF8F2] border border-[#F0E8E0] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#6B7280]">
                  Calm Ambient Soundscape
                </p>
                <button
                  type="button"
                  onClick={() => setAmbientMuted((m) => !m)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#374151]"
                >
                  {ambientMuted ? (
                    <>
                      <VolumeX className="w-4 h-4" /> Muted
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-4 h-4" /> {ambientVol}%
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: "silent", label: "Silent" },
                    { id: "soft-rain", label: "Soft Rain" },
                    { id: "pink-noise", label: "Pink Noise" },
                    { id: "warm-lofi", label: "Warm Lo-Fi" },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setAmbientMode(s.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                      ambientMode === s.id
                        ? "bg-[#111827] text-white"
                        : "bg-white border border-[#E5E7EB] text-[#374151]"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
                <input
                  type="range"
                  min={5}
                  max={100}
                  value={ambientVol}
                  onChange={(e) => setAmbientVol(Number(e.target.value))}
                  aria-label="Ambient sound volume"
                  className="ml-auto w-24 accent-[#FF8C69]"
                />
              </div>
            </div>
          </section>

          {/* If-Then Distraction Shield */}
          <section className="rounded-3xl bg-white border border-[#F0E8E0] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3">
            <h3 className="text-base font-bold text-[#111827] flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#6B4CE6]" />
              If-Then Distraction Plan
            </h3>
            <p className="text-xs text-[#6B7280]">
              Pre-decide a calm response so distractions don&apos;t derail your study block.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#4B5563] mb-1">
                  If I feel pulled toward...
                </label>
                <input
                  type="text"
                  value={ifTrigger}
                  onChange={(e) => setIfTrigger(e.target.value)}
                  className="w-full rounded-2xl border border-[#E5E7EB] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#111827]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#4B5563] mb-1">
                  Then I will gently...
                </label>
                <input
                  type="text"
                  value={thenAction}
                  onChange={(e) => setThenAction(e.target.value)}
                  className="w-full rounded-2xl border border-[#E5E7EB] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#111827]"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <label className="text-xs font-bold text-[#4B5563]">
                Blocks per session
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={numBlocks}
                  onChange={(e) => setNumBlocks(Math.max(1, Number(e.target.value)))}
                  className="mt-1 block w-full rounded-xl border border-[#E5E7EB] px-3 py-1.5 text-sm text-[#111827]"
                />
              </label>
              <label className="text-xs font-bold text-[#4B5563]">
                Break length (mins)
                <input
                  type="number"
                  min={3}
                  max={20}
                  value={breakMinutes}
                  onChange={(e) => setBreakMinutes(Math.max(3, Number(e.target.value)))}
                  className="mt-1 block w-full rounded-xl border border-[#E5E7EB] px-3 py-1.5 text-sm text-[#111827]"
                />
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <button
                type="button"
                onClick={handleSaveDistractionPlan}
                className="rounded-full bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-[var(--accent-on-primary)]"
              >
                {planSavedBanner ? "Saved ✓" : "Save Plan"}
              </button>
              <button
                type="button"
                onClick={() => setCalmTriggeredBanner((v) => !v)}
                className="rounded-full bg-transparent border border-[var(--border-subtle)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface)]"
              >
                Trigger Calm Reset
              </button>
            </div>
            {calmTriggeredBanner && (
              <div className="rounded-2xl bg-[var(--accent-soft)] border border-[var(--border-subtle)] p-3 text-xs font-bold text-[var(--accent-soft-text)]">
                Calm Plan Active: Pause, take 3 slow breaths, and {thenAction || "return to your current step"}.
              </div>
            )}
          </section>
        </div>

        {/* Right: Focus Growth Tree + Sticky Notes Board */}
        <div className="lg:col-span-5 space-y-6">
          <FocusTree
            focusHours={focusHours}
            onResetHours={() => setFocusHours(0)}
          />

          <section className="rounded-3xl bg-white border border-[#F0E8E0] p-5 sm:p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-[#111827] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#FF8C69]" />
                  Brain-Dump Sticky Notes
                </h3>
                <p className="text-xs text-[#6B7280]">
                  Park stray thoughts here so your mind stays calm.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBoardHidden((h) => !h)}
                className="inline-flex items-center gap-1 rounded-full bg-[#F3ECE6] px-3 py-1.5 text-xs font-bold text-[#374151]"
              >
                {boardHidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>{boardHidden ? "Show" : "Hide"}</span>
              </button>
            </div>

            {!boardHidden && (
              <>
                <form onSubmit={handleAddNote} className="space-y-2.5">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newNoteText}
                      onChange={(e) => setNewNoteText(e.target.value)}
                      placeholder="Jot down a formula or reminder..."
                      className="flex-1 rounded-2xl border border-[#E5E7EB] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#111827]"
                    />
                    <button
                      type="button"
                      onClick={addNote}
                      className="inline-flex items-center gap-1 rounded-2xl bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-bold text-[var(--accent-on-primary)]"
                    >
                      <Plus className="w-4 h-4" />
                      Add
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {NOTE_COLORS.map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        onClick={() => setActiveSwatch(c.hex)}
                        aria-label={`Select ${c.name} note color`}
                        style={{ backgroundColor: c.hex }}
                        className={`w-6 h-6 rounded-full border transition-transform ${
                          activeSwatch === c.hex
                            ? "scale-115 border-[#111827] ring-2 ring-[#FF8C69]"
                            : "border-[#D1D5DB]"
                        }`}
                      />
                    ))}
                  </div>
                </form>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {notes.map((n) => (
                    <div
                      key={n.id}
                      style={{ backgroundColor: n.color }}
                      className="rounded-2xl p-3.5 border border-black/5 flex items-start justify-between gap-2"
                    >
                      <p className="text-xs sm:text-sm font-semibold text-[#111827] leading-[1.5]">
                        {n.text}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setNotes((prev) => prev.filter((item) => item.id !== n.id))
                        }
                        aria-label="Delete sticky note"
                        className="text-[#4B5563] hover:text-[#B91C1C] shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
