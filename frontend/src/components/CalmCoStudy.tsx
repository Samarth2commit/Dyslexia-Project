"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Volume2,
  Play,
  Pause,
  RotateCcw,
  Plus,
  Bell,
  LogOut,
  Trash2,
  CheckCircle2,
  Move,
  Palette,
} from "lucide-react";
import { ConceptNode, CoStudyPeer, FocusNote } from "@/types/udl";
import { deleteNoteApi, fetchNotes, saveNote } from "@/lib/api";

const NOTE_COLORS = [
  { name: "Butter", hex: "#FDE68A" },
  { name: "Rose", hex: "#FECDD3" },
  { name: "Sky", hex: "#BFDBFE" },
  { name: "Mint", hex: "#BBF7D0" },
  { name: "Sand", hex: "#F5EFE6" },
];

type AmbientSound = "silent" | "soft-rain" | "pink-noise" | "binaural-lofi";

interface CalmCoStudyProps {
  studentId?: string;
  peers: CoStudyPeer[];
  concepts: ConceptNode[];
  selectedConcept?: ConceptNode;
  initialMinutes?: number;
  autoStartSignal?: number;
  onExitFocus?: () => void;
  onCompleteFocusBlock?: (minutes: number) => void;
}

export function CalmCoStudy({
  studentId = "demo-visual",
  peers,
  concepts,
  selectedConcept,
  initialMinutes = 15,
  autoStartSignal = 0,
  onExitFocus,
  onCompleteFocusBlock,
}: CalmCoStudyProps) {
  const [durationMins, setDurationMins] = useState<number>(initialMinutes);
  const [customMinsInput, setCustomMinsInput] = useState<string>(String(initialMinutes));
  const [secondsLeft, setSecondsLeft] = useState<number>(initialMinutes * 60);
  const [isRunning, setIsRunning] = useState<boolean>(autoStartSignal > 0);
  const [ambientMode, setAmbientMode] = useState<AmbientSound>("silent");
  const [ambientVol, setAmbientVol] = useState<number>(40);
  const [bellOn, setBellOn] = useState<boolean>(true);
  const [timerFinishedBanner, setTimerFinishedBanner] = useState<boolean>(false);

  const activeTaskTitle = selectedConcept?.title ?? concepts[0]?.title ?? "Study";
  const storageKey = `ryze_focus_notes_${studentId}`;

  const [notes, setNotes] = useState<FocusNote[]>([
    {
      id: "note-1",
      student_id: studentId,
      title: "Core Idea",
      description: `${activeTaskTitle}: Focus on the 1 core visual + plain meaning first.`,
      color: NOTE_COLORS[0].hex,
      linked_topic: activeTaskTitle,
      completed: false,
      x: 24,
      y: 24,
      width: 270,
      height: 205,
    },
  ]);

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
            if (Array.isArray(parsed) && parsed.length > 0) {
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

  const addNote = () => {
    const idx = notes.length;
    const newNote: FocusNote = {
      id: `note-${Date.now()}`,
      student_id: studentId,
      title: `Study Card ${idx + 1}`,
      description: "Write a key takeaway, formula, or reminder…",
      color: NOTE_COLORS[idx % NOTE_COLORS.length].hex,
      linked_topic: activeTaskTitle,
      completed: false,
      x: 32 + (idx % 3) * 40,
      y: 32 + (idx % 3) * 32,
      width: 270,
      height: 205,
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
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(528, ctx.currentTime);
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.6);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.6);
    } catch {
      // ignore
    }
  }, [bellOn]);

  useEffect(() => {
    if (autoStartSignal > 0) {
      setDurationMins(initialMinutes);
      setCustomMinsInput(String(initialMinutes));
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
          onCompleteFocusBlock?.(durationMins);
          return durationMins * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, durationMins, onCompleteFocusBlock, playBellAndVibrate]);

  useEffect(() => {
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = (ambientVol / 100) * 0.09;
    }
  }, [ambientVol]);

  // Scientifically proven focus audio synthesis (Soft Rain, Pink Noise, Gentle Binaural Lo-Fi)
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
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    audioCtxRef.current = ctx;
    const gain = ctx.createGain();
    gain.gain.value = (ambientVol / 100) * 0.09;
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
      // Gentle 10Hz alpha binaural hum (200Hz + 210Hz)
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
  }, [ambientMode, ambientVol]);

  const minsDisplay = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secsDisplay = String(secondsLeft % 60).padStart(2, "0");

  const applyDuration = (mins: number) => {
    const clamped = Math.min(120, Math.max(1, mins));
    setDurationMins(clamped);
    setCustomMinsInput(String(clamped));
    setSecondsLeft(clamped * 60);
    setIsRunning(false);
    setTimerFinishedBanner(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCE8D5] text-[#11221A] text-xs font-medium mb-2.5">
            <Volume2 className="w-3.5 h-3.5 text-[#2F6B4F]" />
            Focus Space &amp; Persistent Spatial Notes
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#11221A]">
            Calm Focus &amp; Excalidraw-Style Notes
            <span className="text-[#D97757]">.</span>
          </h2>
        </div>

        {onExitFocus && (
          <button
            type="button"
            onClick={onExitFocus}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#E6E0D4] text-xs font-semibold text-[#5A6B61] hover:text-[#11221A] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Exit Focus
          </button>
        )}
      </div>

      {/* Timer + Focus Audio Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 rounded-3xl bg-gradient-to-br from-[#13281F] to-[#1B362A] text-[#FBF8F1] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#F3C853]">
              Flexible Focus Timer
            </span>
            <button
              type="button"
              onClick={() => setBellOn((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#D6DFD9] cursor-pointer"
            >
              <Bell className={`w-3.5 h-3.5 ${bellOn ? "text-[#F3C853]" : "opacity-40"}`} />
              {bellOn ? "Bell + Vibrate ON" : "Bell OFF"}
            </button>
          </div>

          <div className="text-5xl font-extrabold tracking-tight font-mono text-center py-2">
            {minsDisplay}:{secsDisplay}
          </div>

          {timerFinishedBanner && (
            <div className="rounded-2xl bg-[#F3C853] text-[#11221A] px-4 py-2.5 text-xs font-extrabold text-center">
              🔔 Focus block complete! Great calm effort—take a quick stretch.
            </div>
          )}

          {/* Presets + Custom Duration */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {[10, 15, 25, 45].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => applyDuration(m)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                  durationMins === m
                    ? "bg-[#F3C853] text-[#11221A]"
                    : "bg-white/10 text-[#FBF8F1] hover:bg-white/20"
                }`}
              >
                {m}m
              </button>
            ))}
            <div className="inline-flex items-center gap-1 bg-white/10 rounded-full px-2.5 py-1">
              <input
                type="number"
                min={1}
                max={120}
                value={customMinsInput}
                onChange={(e) => setCustomMinsInput(e.target.value)}
                className="w-12 bg-transparent text-xs font-bold text-white text-center outline-none"
                aria-label="Custom minutes"
              />
              <button
                type="button"
                onClick={() => applyDuration(Number(customMinsInput) || 15)}
                className="text-[11px] font-bold text-[#F3C853] cursor-pointer"
              >
                Set
              </button>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                setTimerFinishedBanner(false);
                setIsRunning((r) => !r);
              }}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#F3C853] hover:bg-[#e5b93f] text-[#11221A] text-xs font-extrabold cursor-pointer"
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isRunning ? "Pause" : "Start Focus"}
            </button>
            <button
              type="button"
              onClick={() => applyDuration(durationMins)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
        </div>

        {/* Scientifically Proven Focus Audio */}
        <div className="lg:col-span-6 rounded-3xl bg-white border border-[#E6E0D4] p-6 space-y-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#2F6B4F]">
              Science-Backed Focus Audio
            </p>
            <h3 className="text-base font-bold text-[#11221A]">
              Gentle Soundscapes (Zero Harsh Static)
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {[
              { id: "silent" as const, label: "Silent Mode", desc: "Pure quiet" },
              { id: "soft-rain" as const, label: "Soft Rain", desc: "Bandpass rain drops" },
              { id: "pink-noise" as const, label: "Pink Noise (1/f)", desc: "Deep focus masking" },
              { id: "binaural-lofi" as const, label: "Alpha Binaural", desc: "Calm 10Hz hum" },
            ].map((snd) => (
              <button
                key={snd.id}
                type="button"
                onClick={() => setAmbientMode(snd.id)}
                className={`text-left rounded-2xl border p-3 transition-all cursor-pointer ${
                  ambientMode === snd.id
                    ? "bg-[#DCE8D5] border-[#2F6B4F]"
                    : "bg-[#FBF8F1] border-[#E6E0D4] hover:border-[#2F6B4F]/50"
                }`}
              >
                <p className="text-xs font-bold text-[#11221A]">{snd.label}</p>
                <p className="text-[11px] text-[#5A6B61]">{snd.desc}</p>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 pt-1">
            <span className="text-xs font-semibold text-[#5A6B61]">Volume: {ambientVol}%</span>
            <input
              type="range"
              min={5}
              max={100}
              value={ambientVol}
              onChange={(e) => setAmbientVol(Number(e.target.value))}
              className="flex-1 accent-[#2F6B4F]"
            />
          </div>

          <p className="text-[11px] text-[#5A6B61]">
            {peers.length} quiet peers studying alongside you—no leaderboards, just calm presence.
          </p>
        </div>
      </div>

      {/* Excalidraw-Style Spatial Note Canvas */}
      <div className="rounded-3xl bg-white border border-[#E6E0D4] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#2F6B4F]">
              Persistent Visual Note Canvas (Auto-Saved)
            </p>
            <p className="text-xs text-[#5A6B61]">
              Drag cards anywhere, resize corners, pick colors, link syllabus topics, and mark completed.
            </p>
          </div>
          <button
            type="button"
            onClick={addNote}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#13281F] text-[#FBF8F1] text-xs font-bold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#F3C853]" /> Add Note Card
          </button>
        </div>

        <div
          ref={canvasRef}
          onPointerMove={(e) => {
            if (!draggingRef.current) return;
            const d = draggingRef.current;
            const dx = e.clientX - d.startX;
            const dy = e.clientY - d.startY;
            updateNote(
              d.id,
              {
                x: Math.max(8, d.origX + dx),
                y: Math.max(8, d.origY + dy),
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
          className="relative w-full min-h-[460px] rounded-2xl bg-[#FBF8F1] border border-dashed border-[#D8D1C3] overflow-auto"
          style={{
            backgroundImage: "radial-gradient(#D8D1C3 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        >
          {notes.map((note) => {
            const cardBg = note.completed ? "#BBF7D0" : note.color || "#FDE68A";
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
                className={`absolute rounded-2xl border p-3.5 shadow-md flex flex-col gap-2 resize overflow-auto ${
                  note.completed ? "border-[#2F6B4F] ring-2 ring-[#2F6B4F]/30" : "border-[#11221A]/15"
                }`}
              >
                {/* Top Bar: Drag Handle + Color Picker + Delete */}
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
                    title="Drag card"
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

                {/* Title */}
                <input
                  type="text"
                  value={note.title}
                  onChange={(e) => updateNote(note.id, { title: e.target.value })}
                  placeholder="Note Title…"
                  className="w-full bg-transparent text-sm font-extrabold text-[#11221A] border-b border-[#11221A]/15 pb-1 outline-none"
                />

                {/* Description */}
                <textarea
                  rows={3}
                  value={note.description}
                  onChange={(e) => updateNote(note.id, { description: e.target.value })}
                  placeholder="Description…"
                  className="w-full flex-1 bg-transparent text-xs text-[#11221A] leading-relaxed outline-none resize-none"
                />

                {/* Linked Syllabus Topic + Mark Completed */}
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#11221A]/10">
                  <select
                    value={note.linked_topic}
                    onChange={(e) => updateNote(note.id, { linked_topic: e.target.value })}
                    className="max-w-[125px] truncate rounded-full bg-white/70 px-2 py-1 text-[10px] font-bold text-[#11221A] outline-none"
                    aria-label="Linked syllabus topic"
                  >
                    <option value={activeTaskTitle}>{activeTaskTitle}</option>
                    {concepts.map((c) => (
                      <option key={c.id} value={c.title}>
                        {c.title}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => updateNote(note.id, { completed: !note.completed })}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold cursor-pointer transition-colors ${
                      note.completed
                        ? "bg-[#2F6B4F] text-white"
                        : "bg-white/80 text-[#11221A] hover:bg-white"
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    {note.completed ? "Completed" : "Mark Completed"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
