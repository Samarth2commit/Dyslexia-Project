"use client";

import React, { useEffect, useState } from "react";
import {
  X,
  User,
  Award,
  ShieldCheck,
  LogOut,
  Copy,
  Check,
  Eye,
} from "lucide-react";
import { useThemeAndAccessibility, type AppTheme } from "@/components/providers/ThemeAndAccessibilityProvider";

const THEME_SWATCHES: Array<{
  id: AppTheme;
  name: string;
  desc: string;
  dots: [string, string, string];
}> = [
  {
    id: "paper",
    name: "Soft Paper",
    desc: "Matte warm stone, low glare",
    dots: ["#F3F1EC", "#FAF9F6", "#355C7D"],
  },
  {
    id: "sage",
    name: "Calm Sage",
    desc: "Easiest on tired eyes",
    dots: ["#E8EFEA", "#F3F7F4", "#2B6A58"],
  },
  {
    id: "mist",
    name: "Nordic Mist",
    desc: "Reduces word crowding",
    dots: ["#EAEFF5", "#F5F8FB", "#375A8C"],
  },
  {
    id: "midnight",
    name: "Midnight Slate",
    desc: "Soft dark, zero halation",
    dots: ["#0F172A", "#1E293B", "#273449"],
  },
];

export function SettingsModal() {
  const {
    theme,
    setTheme,
    dyslexicMode,
    setDyslexicMode,
    dyslexiaFont,
    setDyslexiaFont,
    settingsOpen,
    setSettingsOpen,
  } = useThemeAndAccessibility();

  const [studentName, setStudentName] = useState<string>("Aarav (SSC Class 10)");
  const [safeBreakLock, setSafeBreakLock] = useState<boolean>(true);
  const [dailyCapMins, setDailyCapMins] = useState<number>(120);
  const [copiedReport, setCopiedReport] = useState<boolean>(false);
  const [signedOutBanner, setSignedOutBanner] = useState<boolean>(false);

  useEffect(() => {
    if (!settingsOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [settingsOpen]);

  if (!settingsOpen) return null;

  const parentReportText = `Parent Progress Report — ${studentName}
• Weekly Study Rhythm: 4 active days · 6.5 hrs calm focus
• Preferred Learning Modality: Visual Diagrams + Audio Support
• Dyslexia Support Mode: ${dyslexicMode ? `Active (${dyslexiaFont})` : "Off"}
• Gentle Break Enforcement: ${safeBreakLock ? "Enabled (every 45 min)" : "Off"}
• Daily Study Cap: ${dailyCapMins} mins/day`;

  const handleCopyReport = () => {
    void navigator.clipboard?.writeText(parentReportText);
    setCopiedReport(true);
    window.setTimeout(() => setCopiedReport(false), 2000);
  };

  const handleSignOut = () => {
    try {
      window.localStorage.removeItem("ssc_theme");
      window.localStorage.removeItem("ssc_dyslexia_mode");
    } catch {
      // ignore
    }
    setSignedOutBanner(true);
    window.setTimeout(() => {
      setSignedOutBanner(false);
      setSettingsOpen(false);
    }, 1400);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Settings and Parent Report"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        onClick={() => setSettingsOpen(false)}
        className="fixed inset-0 bg-black/50 backdrop-blur-xs"
        aria-hidden="true"
      />

      <div
        data-testid="settings-modal-card"
        className="relative z-10 w-full max-w-2xl max-h-[90dvh] overflow-y-auto overscroll-y-contain rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-7 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-2xl space-y-6 text-[var(--text-primary)]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--accent-text)]">
              Account, Accessibility &amp; Parent Overview
            </p>
            <h2 className="text-xl font-extrabold text-[var(--text-primary)] mt-0.5">
              Settings &amp; Learning Snapshot
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setSettingsOpen(false)}
            aria-label="Close settings"
            className="p-2 rounded-full bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:opacity-80"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 1. Profile & Reader Preferences */}
        <section className="rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] p-4 space-y-4">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--accent-text)]">
            <User className="w-4 h-4" />
            Profile &amp; Accessibility
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
              Student Name &amp; Board
            </label>
            <input
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className="w-full rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3 py-2 text-sm font-semibold text-[var(--text-primary)] outline-none"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-bold text-[var(--text-secondary)]">
              Reading Theme
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {THEME_SWATCHES.map((swatch) => {
                const active = theme === swatch.id;
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    onClick={() => setTheme(swatch.id)}
                    aria-pressed={active}
                    className={`flex items-center justify-between gap-3 rounded-2xl border p-3 text-left transition-all ${
                      active
                        ? "border-[var(--accent-primary)] bg-[var(--accent-soft)] ring-2 ring-[var(--accent-primary)]/30"
                        : "border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] hover:border-[var(--accent-primary)]/50"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[var(--text-primary)] leading-tight">
                        {swatch.name}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                        {swatch.desc}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
                      {swatch.dots.map((dot, idx) => (
                        <span
                          key={idx}
                          className="h-4 w-4 rounded-full border border-black/15"
                          style={{ backgroundColor: dot }}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-[#FF8C69]" />
              <span className="text-sm font-bold">
                Global Dyslexia Reader ({dyslexiaFont === "lexend" ? "Lexend" : "Atkinson"})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={dyslexiaFont}
                onChange={(e) =>
                  setDyslexiaFont(e.target.value as "lexend" | "atkinson")
                }
                className="rounded-xl bg-[var(--surface-card)] border border-[var(--surface-border)] px-3 py-1.5 text-xs font-bold"
              >
                <option value="lexend">Lexend</option>
                <option value="atkinson">Atkinson Hyperlegible</option>
              </select>
              <button
                type="button"
                onClick={() => setDyslexicMode(!dyslexicMode)}
                className={`px-4 py-1.5 rounded-full text-xs font-extrabold ${
                  dyslexicMode
                    ? "bg-[#FF8C69] text-white"
                    : "bg-[var(--surface-card)] border border-[var(--surface-border)]"
                }`}
              >
                {dyslexicMode ? "ON" : "OFF"}
              </button>
            </div>
          </div>
        </section>

        {/* 2. Personal Learning Progress Snapshot */}
        <section className="rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--accent-text)]">
            <Award className="w-4 h-4" />
            Personal Learning Progress Snapshot
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              { label: "Active Streak", val: "4 Days" },
              { label: "Focus Logged", val: "6.5 hrs" },
              { label: "Chapters Read", val: "5 / 10" },
              { label: "Mock Accuracy", val: "82%" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3"
              >
                <p className="text-xs font-semibold text-[var(--text-secondary)]">{stat.label}</p>
                <p className="text-base font-extrabold text-[var(--text-primary)] mt-0.5">{stat.val}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Parental Control & Parent Progress Report Overview */}
        <section className="rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#FF8C69]">
              <ShieldCheck className="w-4 h-4" />
              Parental Control &amp; Parent Progress Report
            </div>
            <button
              type="button"
              onClick={handleCopyReport}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--surface-card)] border border-[var(--surface-border)] text-xs font-bold"
            >
              {copiedReport ? (
                <Check className="w-3.5 h-3.5 text-[#10B981]" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-[#FF8C69]" />
              )}
              {copiedReport ? "Copied Report" : "Copy Parent Report"}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="flex items-center justify-between gap-2 rounded-xl bg-[var(--surface-card)] border border-[var(--surface-border)] p-3">
              <span className="font-bold">Enforce 45-min Eye &amp; Rest Breaks</span>
              <input
                type="checkbox"
                checked={safeBreakLock}
                onChange={(e) => setSafeBreakLock(e.target.checked)}
                className="accent-[#FF8C69] w-4 h-4"
              />
            </label>

            <div className="flex items-center justify-between gap-2 rounded-xl bg-[var(--surface-card)] border border-[var(--surface-border)] p-3">
              <span className="font-bold">Daily Study Cap</span>
              <select
                value={dailyCapMins}
                onChange={(e) => setDailyCapMins(Number(e.target.value))}
                className="rounded-lg bg-[var(--surface-soft)] px-2.5 py-1 font-bold text-xs"
              >
                <option value={60}>60 min</option>
                <option value={90}>90 min</option>
                <option value={120}>120 min</option>
                <option value={180}>180 min</option>
              </select>
            </div>
          </div>

          <p className="text-xs text-[var(--muted)] leading-relaxed">
            Weekly summary: Consistent visual + audio engagement across Science 1 &amp; Mock Exam practice with zero burnout flags.
          </p>
        </section>

        {/* 4. Sign Out */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--surface-border)]">
          {signedOutBanner ? (
            <span className="text-xs font-bold text-[#10B981]">
              Session preferences cleared — signing out…
            </span>
          ) : (
            <span className="text-xs text-[var(--muted)]">
              Changes apply immediately across all study routes.
            </span>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#FEF2F2] border border-[#FCA5A5] text-[#991B1B] text-xs font-extrabold hover:bg-[#FEE2E2]"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
