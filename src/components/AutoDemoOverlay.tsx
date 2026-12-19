"use client";

import React from "react";
import { Pause, Play, RotateCcw, SkipForward, Volume2, VolumeX, X } from "lucide-react";
import { useAutoDemo } from "@/context/AutoDemoContext";

export function AutoDemoOverlay() {
  const demo = useAutoDemo();
  if (!demo || !demo.isActive) return null;

  const {
    sceneIndex,
    sceneMeta,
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
  } = demo;

  return (
    <>
      {/* Scene 0: Full-Screen Branded Intro Card */}
      {sceneIndex === 0 && (
        <div
          data-testid="auto-demo-intro"
          className="fixed inset-0 z-[9998] flex items-center justify-center p-6 bg-gradient-to-br from-[#121A17] via-[#17241F] to-[#1E2E27] text-[#F4F7F5]"
        >
          <div className="max-w-2xl w-full text-center space-y-6">
            <span className="inline-block rounded-full bg-[#52B788]/15 border border-[#52B788]/40 px-4 py-1.5 text-xs font-extrabold uppercase tracking-widest text-[#8CE0B8]">
              Maharashtra 10th SSC • Accessibility-First
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Balbharati SSC Adaptive Studio
            </h1>
            <p className="text-base sm:text-xl text-[#C6D4CD]">
              Seamless, stress-free learning built for dyslexic minds
            </p>
            <div className="flex flex-wrap justify-center gap-2.5">
              {[
                "Calm Sage UI",
                "Rocket Progress",
                "Wikipedia Pop-outs",
                "Interactive Models",
                "Streak Maintainer",
              ].map((pill) => (
                <span
                  key={pill}
                  className="rounded-full bg-white/8 border border-white/15 px-3.5 py-1.5 text-xs font-semibold text-[#E8F1EC]"
                >
                  {pill}
                </span>
              ))}
            </div>
            <div className="mx-auto max-w-sm h-1.5 rounded-full bg-white/15 overflow-hidden">
              <div
                style={{ width: `${progressPct}%` }}
                className="h-full bg-[#52B788] transition-[width] duration-100"
              />
            </div>
          </div>
        </div>
      )}

      {/* Scene 8: Student Impact & Outro Modal */}
      {sceneIndex === 8 && (
        <div
          data-testid="auto-demo-outro"
          className="fixed inset-0 z-[9998] flex items-center justify-center p-6 bg-gradient-to-br from-[#121A17] via-[#17241F] to-[#1E2E27] text-[#F4F7F5]"
        >
          <div className="max-w-2xl w-full text-center space-y-6">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#8CE0B8]">
              Built for Dyslexic Learners • Maharashtra 10th SSC
            </p>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
              Seamless. Visual. Stress-Free.
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
              {[
                "✓ Rocket Visual Progress",
                "✓ Wikipedia Pronunciation Pop-outs",
                "✓ Interactive Models & Concept Maps",
                "✓ Streak Maintainer & Grace Days",
              ].map((item) => (
                <div
                  key={item}
                  className="rounded-2xl bg-[#52B788]/15 border border-[#52B788]/40 px-4 py-3 text-sm font-bold text-[#D8F5E5]"
                >
                  {item}
                </div>
              ))}
            </div>
            <p className="text-sm font-bold tracking-wide text-[#8CE0B8]">
              dyslexia-project-eta.vercel.app
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={startAutoDemo}
                className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/25 px-5 py-2.5 text-sm font-bold text-white hover:bg-white/20 transition-colors"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Replay Demo</span>
              </button>
              <button
                type="button"
                onClick={exitAutoDemo}
                className="inline-flex items-center gap-2 rounded-full bg-[#52B788] px-6 py-2.5 text-sm font-extrabold text-[#0F1E17] hover:bg-[#6AC79B] transition-colors"
              >
                <span>Explore App</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top-Center Step Pill */}
      {sceneIndex > 0 && sceneIndex < 8 && (
        <div
          data-testid="auto-demo-top-pill"
          className="fixed top-3.5 left-1/2 -translate-x-1/2 z-[9999] pointer-events-none rounded-full bg-[rgba(22,24,28,0.90)] backdrop-blur-[10px] border border-[#52B788]/55 px-4 py-1.5 text-xs sm:text-sm font-bold text-white shadow-lg whitespace-nowrap"
        >
          {sceneMeta.title}
        </div>
      )}

      {/* Bottom-Center Narration & Control Bar */}
      <aside
        role="region"
        aria-label="Automated Demo Controls"
        data-testid="auto-demo-bottom-bar"
        className="fixed bottom-5 max-sm:bottom-20 left-1/2 -translate-x-1/2 z-[9999] w-[calc(100%-1.5rem)] max-w-[680px]"
      >
        <div className="overflow-hidden rounded-2xl bg-[rgba(22,24,28,0.90)] backdrop-blur-[10px] border border-[#52B788]/45 text-white shadow-2xl">
          <div className="h-1 w-full bg-white/15">
            <div
              style={{ width: `${progressPct}%` }}
              className="h-full bg-[#52B788] transition-[width] duration-100"
            />
          </div>
          <div className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs sm:text-[13px] font-medium text-[#E8F1EC] leading-snug">
              {sceneMeta.caption}
            </p>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={togglePause}
                aria-label={isPaused ? "Resume auto demo" : "Pause auto demo"}
                className="inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-white/20 px-2.5 py-1 text-[11px] font-bold transition-colors"
              >
                {isPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
                <span>{isPaused ? "Resume" : "Pause"}</span>
              </button>
              <button
                type="button"
                onClick={skipScene}
                aria-label="Skip to next scene"
                className="inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-white/20 px-2.5 py-1 text-[11px] font-bold transition-colors"
              >
                <SkipForward className="h-3 w-3" />
                <span>Skip</span>
              </button>
              <button
                type="button"
                onClick={toggleVoice}
                aria-label={voiceEnabled ? "Mute demo voice" : "Enable demo voice"}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  voiceEnabled ? "bg-[#52B788] text-[#0F1E17]" : "bg-white/10 hover:bg-white/20"
                }`}
              >
                {voiceEnabled ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />}
                <span>Voice</span>
              </button>
              <button
                type="button"
                onClick={exitAutoDemo}
                aria-label="Exit Auto Demo"
                className="inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-red-500/80 px-2.5 py-1 text-[11px] font-bold transition-colors"
              >
                <X className="h-3 w-3" />
                <span>Exit</span>
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Virtual Pointer Cursor & Click Halo */}
      {sceneIndex > 0 && sceneIndex < 8 && (
        <div className="fixed inset-0 z-[9999] pointer-events-none" aria-hidden="true">
          <div
            data-testid="auto-demo-cursor"
            style={{
              transform: `translate3d(${cursorPos.x}px, ${cursorPos.y}px, 0) translate(-50%, -50%)`,
              transition: "transform 750ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            className="fixed top-0 left-0 h-5 w-5 rounded-full bg-[#52B788] border-2 border-white shadow-[0_4px_16px_rgba(0,0,0,0.4)]"
          />
          {clickHalo && (
            <div
              key={clickHalo.key}
              style={{ left: clickHalo.x, top: clickHalo.y }}
              className="fixed h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#F59E0B] animate-ping"
            />
          )}
        </div>
      )}
    </>
  );
}
