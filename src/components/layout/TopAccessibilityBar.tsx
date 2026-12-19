"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Eye, Menu, Play, Settings } from "lucide-react";
import {
  useThemeAndAccessibility,
  type AppTheme,
} from "@/components/providers/ThemeAndAccessibilityProvider";
import { useDemoTour } from "@/context/DemoContext";
import { useAutoDemo } from "@/context/AutoDemoContext";

const THEME_OPTIONS: Array<{
  id: AppTheme;
  label: string;
  dot: string;
  accent: string;
}> = [
  { id: "paper", label: "Soft Paper", dot: "#F3F1EC", accent: "#355C7D" },
  { id: "sage", label: "Calm Sage", dot: "#E8EFEA", accent: "#2B6A58" },
  { id: "mist", label: "Nordic Mist", dot: "#EAEFF5", accent: "#375A8C" },
  { id: "midnight", label: "Midnight Slate", dot: "#16181C", accent: "#3B6B96" },
];

export function TopAccessibilityBar() {
  const {
    theme,
    setTheme,
    dyslexicMode,
    toggleDyslexicMode,
    setMobileNavOpen,
    setSettingsOpen,
  } = useThemeAndAccessibility();

  const demo = useDemoTour();
  const autoDemo = useAutoDemo();
  const highlightSetup = Boolean(demo?.isActive && demo.currentStep === 0);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const activeTheme =
    THEME_OPTIONS.find((t) => t.id === theme) ?? THEME_OPTIONS[0];

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 sm:px-6 lg:px-10 py-2.5">
      <div className="mx-auto max-w-[1320px] flex items-center justify-between gap-2 sm:gap-3 flex-nowrap md:flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open navigation menu"
            className="md:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] h-11 w-11 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>

        <div className={`flex items-center gap-1.5 sm:gap-2 shrink-0 flex-nowrap md:flex-wrap ${highlightSetup ? "rounded-full ring-2 ring-[var(--accent-primary)] ring-offset-2 p-0.5" : ""}`}>
          {/* ▶ Auto Demo Trigger Button */}
          <button
            type="button"
            onClick={() => autoDemo?.startAutoDemo()}
            aria-label="Start Auto Demo"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 max-md:min-h-[44px] rounded-full text-xs font-bold border border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-soft-text)] hover:opacity-90 transition-all active:scale-[0.98]"
          >
            <Play className="w-3 h-3 fill-current shrink-0" />
            <span>Auto Demo</span>
          </button>

          {/* ▶ Demo Trigger Button */}
          <button
            type="button"
            onClick={() => demo?.startDemo()}
            aria-label="Start Guided Platform Demo"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 max-md:min-h-[44px] rounded-full text-xs font-bold border transition-all active:scale-[0.98] ${
              demo?.isActive
                ? "bg-[var(--accent-soft)] text-[var(--accent-soft-text)] border-[var(--accent-primary)]"
                : "bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--accent-primary)]"
            }`}
          >
            <Play className="w-3 h-3 fill-current shrink-0" />
            <span>Demo</span>
          </button>

          {/* Prominent Global Dyslexia Mode Toggle */}
          <button
            type="button"
            onClick={toggleDyslexicMode}
            aria-pressed={dyslexicMode}
            className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 max-md:min-h-[44px] rounded-full text-xs font-extrabold border transition-all active:scale-[0.98] ${
              dyslexicMode
                ? "bg-[var(--accent-primary)] text-[var(--accent-on-primary)] border-[var(--accent-primary)] shadow-xs"
                : "bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--accent-primary)]"
            }`}
          >
            <Eye className="w-3.5 h-3.5 shrink-0" />
            <span className="sm:hidden">Dyslexia {dyslexicMode ? "ON" : "OFF"}</span>
            <span className="hidden sm:inline">Dyslexia Mode: {dyslexicMode ? "ON" : "OFF"}</span>
          </button>

          {/* 1-Click Theme Picker Dropdown */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              data-demo="theme-button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              aria-label={`Reading theme: ${activeTheme.label}`}
              className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 max-md:min-h-[44px] rounded-full bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent-primary)] active:scale-[0.98] transition-all"
            >
              <span
                aria-hidden="true"
                className="h-3 w-3 rounded-full border border-black/15 shrink-0"
                style={{ backgroundColor: activeTheme.accent }}
              />
              <span className="hidden sm:inline">{activeTheme.label}</span>
              <ChevronDown className="w-3.5 h-3.5 text-[var(--text-secondary)] shrink-0" />
            </button>

            {menuOpen && (
              <div
                role="menu"
                aria-label="Choose reading theme"
                className="absolute right-0 mt-2 w-52 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] p-1.5 shadow-xl z-50 space-y-0.5"
              >
                {THEME_OPTIONS.map((opt) => {
                  const selected = opt.id === theme;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      data-demo={`theme-${opt.id}`}
                      role="menuitemradio"
                      aria-checked={selected}
                      onClick={() => {
                        setTheme(opt.id);
                        setMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-left transition-colors ${
                        selected
                          ? "bg-[var(--accent-soft)] text-[var(--accent-soft-text)]"
                          : "text-[var(--text-primary)] hover:bg-[var(--bg-surface)]"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span
                          aria-hidden="true"
                          className="h-3.5 w-3.5 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: opt.accent }}
                        />
                        <span className="truncate">{opt.label}</span>
                      </span>
                      {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Settings & Parent Report Button */}
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 max-md:min-h-[44px] max-md:min-w-[44px] justify-center rounded-full bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
          >
            <Settings className="w-3.5 h-3.5 text-[var(--accent-text)]" />
            <span className="hidden sm:inline">Settings</span>
          </button>
        </div>
      </div>
    </header>
  );
}
