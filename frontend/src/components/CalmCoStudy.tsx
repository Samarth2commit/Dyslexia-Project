"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Volume2,
  Play,
  Pause,
  RotateCcw,
  Plus,
  Bell,
  Sparkles,
  LogOut,
  Trash2,
} from "lucide-react";
import { ConceptNode, CoStudyPeer } from "@/types/udl";

interface StickyNote {
  id: string;
  text: string;
  color: string;
  x: number;
  y: number;
}

const NOTE_COLORS = [
  { name: "Butter", bg: "bg-[#FDE68A]", border: "border-[#F59E0B]/40" },
  { name: "Rose", bg: "bg-[#FECDD3]", border: "border-[#FB7185]/40" },
  { name: "Sky", bg: "bg-[#BFDBFE]", border: "border-[#60A5FA]/40" },
  { name: "Mint", bg: "bg-[#BBF7D0]", border: "border-[#34D399]/40" },
  { name: "Sand", bg: "bg-[#F5EFE6]", border: "border-[#D6CFC2]" },
];

interface CalmCoStudyProps {
  peers: CoStudyPeer[];
  concepts: ConceptNode[];
  selectedConcept?: ConceptNode;
  initialMinutes?: number;
  autoStartSignal?: number;
  onExitFocus?: () => void;
  onCompleteFocusBlock?: (minutes: number) => void;
}

export function CalmCoStudy({
  peers,
  concepts,
  selectedConcept,
  initialMinutes = 15,
  autoStartSignal = 0,
  onExitFocus,
  onCompleteFocusBlock,
}: CalmCoStudyProps) {
  const [durationMins, setDurationMins] = useState<number>(initialMinutes);
  const [blocksCount, setBlocksCount] = useState<number>(2);
  const [guidedBreaks, setGuidedBreaks] = useState<boolean>(true);
  const [secondsLeft, setSecondsLeft] = useState<number>(initialMinutes * 60);
  const [isRunning, setIsRunning] = useState<boolean>(autoStartSignal > 0);
  const [ambientMode, setAmbientMode] = useState<"silent" | "brown-noise" | "calm-hum">("silent");
  const [ambientVol, setAmbientVol] = useState<number>(40);
  const [bellOn, setBellOn] = useState<boolean>(true);
  const [bellVol, setBellVol] = useState<number>(65);

  const activeTaskTitle = selectedConcept?.title ?? concepts[0]?.title ?? "Study";
  const [activeNoteColor, setActiveNoteColor] = useState<number>(0);
  const [notes, setNotes] = useState<StickyNote[]>([
    {
      id: "note-1",
      text: `${activeTaskTitle}: Focus on the 1 core visual + plain meaning first.`,
      color: NOTE_COLORS[0].bg,
      x: 24,
      y: 28,
    },
  ]);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  useEffect(() => {
    if (autoStartSignal > 0) {
      setDurationMins(initialMinutes);
      setSecondsLeft(initialMinutes * 60);
      setAmbientMode("brown-noise");
      setIsRunning(true);
    }
  }, [autoStartSignal, initialMinutes]);

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          onCompleteFocusBlock?.(durationMins);
          return durationMins * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, durationMins, onCompleteFocusBlock]);

  useEffect(() => {
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = (ambientVol / 100) * 0.08;
    }
  }, [ambientVol]);

  useEffect(() => {
    const stopAudio = () => {
      if (sourceNodeRef.current && "stop" in sourceNodeRef.current) {
        try {
          (sourceNodeRef.current as AudioBufferSourceNode | OscillatorNode).stop();
        } catch {
          // ignore
        }
      }
      sourceNodeRef.current = null;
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
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    audioCtxRef.current = ctx;
    const gain = ctx.createGain();
    gain.gain.value = (ambientVol / 100) * 0.08;
    gain.connect(ctx.destination);
    gainNodeRef.current = gain;

    if (ambientMode === "brown-noise") {
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 2.5;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;
      noise.connect(gain);
      noise.start();
      sourceNodeRef.current = noise;
    } else {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = 174;
      osc.connect(gain);
      osc.start();
      sourceNodeRef.current = osc;
    }

    return stopAudio;
  }, [ambientMode]);

  const playTestBell = () => {
    if (typeof window === "undefined") return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    gain.gain.setValueAtTime((bellVol / 100) * 0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1.2);
  };

  const addNote = () => {
    const color = NOTE_COLORS[activeNoteColor] ?? NOTE_COLORS[0];
    setNotes((prev) => [
      ...prev,
      {
        id: `note-${Date.now()}`,
        text: "Type a quick formula, keyword, or reminder...",
        color: color.bg,
        x: 30 + (prev.length * 18) % 120,
        y: 35 + (prev.length * 22) % 110,
      },
    ]);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");
  const progressPct = Math.round(
    ((durationMins * 60 - secondsLeft) / Math.max(1, durationMins * 60)) * 100
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0F2119] via-[#13281F] to-[#1A3327] text-[#FBF8F1] p-5 sm:p-8 flex flex-col gap-6">
      {/* Top Bar matching Screenshot 130155 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExitFocus}
          className="text-2xl font-extrabold tracking-tight text-white cursor-pointer"
        >
          ryze<span className="text-[#F3C853]">.</span>
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-[#DCE8D5] inline-flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#F3C853] animate-calm-pulse" />
            {peers.length + 1} studying quietly
          </span>
          {onExitFocus && (
            <button
              type="button"
              onClick={onExitFocus}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Exit
            </button>
          )}
        </div>
      </div>

      {/* Main 2-Column Focus Studio Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start flex-1">
        {/* Left: Timer, Blocks, Guided Breaks, Ambient Sound, Bell */}
        <div className="lg:col-span-5 space-y-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#9BB0A4]">
              FOCUS SPACE
            </p>
            <p className="text-xs text-[#B8C7BE] mt-1">
              Independent session · {activeTaskTitle}
            </p>
            <h1 className="text-2xl font-extrabold text-white mt-1">
              {isRunning ? "Stay in your calm flow" : "Ready when you are"}
            </h1>
          </div>

          {/* Glowing Circular Ring Timer */}
          <div className="flex items-center gap-6">
            <div
              className="w-48 h-48 rounded-full flex items-center justify-center relative shadow-[0_0_40px_rgba(243,200,83,0.12)]"
              style={{
                background: `conic-gradient(#F3C853 ${progressPct}%, rgba(220,232,213,0.22) 0)`,
              }}
            >
              <div className="w-40 h-40 rounded-full bg-[#12261D] flex flex-col items-center justify-center text-center">
                <span className="text-4xl font-extrabold font-mono text-white tracking-tight">
                  {mm}:{ss}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#9BB0A4] mt-1.5">
                  TOTAL FOCUS
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#9BB0A4]">
                Block Length
              </p>
              <div className="flex flex-col gap-1.5">
                {[10, 15, 25, 45].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setIsRunning(false);
                      setDurationMins(m);
                      setSecondsLeft(m * 60);
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold border text-left cursor-pointer ${
                      durationMins === m
                        ? "bg-[#F3C853] border-[#F3C853] text-[#11221A]"
                        : "bg-white/5 border-white/15 text-[#D6DFD9] hover:bg-white/10"
                    }`}
                  >
                    {m} min
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Number of Focus Blocks + Ryze Guided Breaks */}
          <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#9BB0A4]">
                Number of focus blocks
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBlocksCount((b) => Math.max(1, b - 1))}
                  className="w-7 h-7 rounded-full bg-white/10 text-sm font-bold text-white cursor-pointer"
                >
                  -
                </button>
                <span className="text-sm font-bold w-4 text-center">{blocksCount}</span>
                <button
                  type="button"
                  onClick={() => setBlocksCount((b) => Math.min(4, b + 1))}
                  className="w-7 h-7 rounded-full bg-white/10 text-sm font-bold text-white cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            <div className="rounded-xl bg-[#193528] border border-[#F3C853]/30 p-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-white">Ryze Guided Breaks</p>
                <p className="text-[11px] text-[#B8C7BE]">
                  A quick pen-and-paper reset (1–5 min) in each break.
                </p>
              </div>
              <button
                type="button"
                aria-pressed={guidedBreaks}
                onClick={() => setGuidedBreaks((v) => !v)}
                className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 ${
                  guidedBreaks ? "bg-[#F3C853]" : "bg-white/20"
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-[#11221A] transition-transform ${
                    guidedBreaks ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            <p className="text-xs text-[#F3C853] font-semibold">
              {blocksCount} × {durationMins} min of focus ({blocksCount * durationMins} min){" "}
              {guidedBreaks ? "with guided break." : ""}
            </p>
          </div>

          {/* Start / Auto-Start Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsRunning((r) => !r)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#F3C853] hover:bg-[#e5b93f] text-[#11221A] text-xs font-bold cursor-pointer"
            >
              {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isRunning ? "Pause focusing" : "Start focusing"}
            </button>
            <button
              type="button"
              onClick={() => {
                setDurationMins(15);
                setSecondsLeft(15 * 60);
                setAmbientMode("brown-noise");
                setIsRunning(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#F3C853]" />
              Auto-Start Smart Focus
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRunning(false);
                setSecondsLeft(durationMins * 60);
              }}
              className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-xs text-[#B8C7BE] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          {/* Ambient Sound + Bell Cards (exact Screenshot 130207) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-2.5">
              <p className="text-xs font-bold text-white flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5 text-[#F3C853]" />
                Ambient sound
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: "silent", label: "Off" },
                    { id: "brown-noise", label: "Brown Noise" },
                    { id: "calm-hum", label: "Warm Hum" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAmbientMode(opt.id)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${
                      ambientMode === opt.id
                        ? "bg-[#F3C853] border-[#F3C853] text-[#11221A]"
                        : "bg-white/5 border-white/15 text-[#B8C7BE]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={ambientVol}
                aria-label="Ambient sound volume"
                onChange={(e) => setAmbientVol(Number(e.target.value))}
                className="w-full accent-[#F3C853]"
              />
            </div>

            <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Bell className="w-3.5 h-3.5 text-[#F3C853]" />
                  Bell
                </p>
                <button
                  type="button"
                  onClick={playTestBell}
                  className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-white cursor-pointer"
                >
                  Test bell
                </button>
              </div>
              <button
                type="button"
                onClick={() => setBellOn((v) => !v)}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${
                  bellOn
                    ? "bg-[#DCE8D5] border-[#DCE8D5] text-[#11221A]"
                    : "bg-white/5 border-white/15 text-[#B8C7BE]"
                }`}
              >
                Bell: {bellOn ? "On" : "Off"}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={bellVol}
                aria-label="Bell volume"
                onChange={(e) => setBellVol(Number(e.target.value))}
                className="w-full accent-[#F3C853]"
              />
            </div>
          </div>
        </div>

        {/* Right: Interactive Sticky-Note Focus Board (exact Screenshot 130155) */}
        <div className="lg:col-span-7 rounded-3xl bg-[#10231B] border border-white/15 overflow-hidden flex flex-col min-h-[480px]">
          <div className="px-5 py-3.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-[#132920]">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-sm font-bold text-white">Focus Board</span>
              <button
                type="button"
                onClick={addNote}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#F3C853] hover:bg-[#e5b93f] text-[#11221A] text-xs font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Note
              </button>
              <div className="flex items-center gap-1.5 pl-1">
                {NOTE_COLORS.map((c, idx) => (
                  <button
                    key={c.name}
                    type="button"
                    aria-label={`Select ${c.name} sticky note color`}
                    onClick={() => setActiveNoteColor(idx)}
                    className={`w-5 h-5 rounded-full ${c.bg} border-2 cursor-pointer ${
                      activeNoteColor === idx ? "border-white scale-110" : "border-transparent"
                    }`}
                  />
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setNotes([])}
              className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/15 text-[11px] font-semibold text-[#D6DFD9] cursor-pointer"
            >
              Clear board
            </button>
          </div>

          <div
            onDoubleClick={addNote}
            className="relative flex-1 p-5 min-h-[410px]"
            style={{
              backgroundImage: "radial-gradient(rgba(255,255,255,0.14) 1px, transparent 1px)",
              backgroundSize: "22px 22px",
            }}
          >
            {notes.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-20 px-4">
                <p className="text-base font-bold text-white">
                  Paste a formula, add a sticky note, or jot a reminder here.
                </p>
                <p className="text-xs text-[#9BB0A4] mt-1">
                  Double-click anywhere or click + Note to start.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {notes.map((n) => (
                  <div
                    key={n.id}
                    className={`${n.color} text-[#11221A] rounded-2xl p-3.5 shadow-md flex flex-col justify-between gap-2`}
                  >
                    <textarea
                      rows={3}
                      value={n.text}
                      aria-label="Sticky note text"
                      onChange={(e) =>
                        setNotes((prev) =>
                          prev.map((item) =>
                            item.id === n.id ? { ...item, text: e.target.value } : item
                          )
                        )
                      }
                      className="w-full bg-transparent text-xs font-semibold text-[#11221A] resize-none focus:outline-none leading-relaxed"
                    />
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          setNotes((prev) => prev.filter((item) => item.id !== n.id))
                        }
                        aria-label="Delete note"
                        className="text-[#11221A]/60 hover:text-[#11221A] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
