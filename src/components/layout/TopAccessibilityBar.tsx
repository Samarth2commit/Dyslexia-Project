"use client";

import React from "react";
import { Menu, Moon, Sun, Eye, Settings, Type } from "lucide-react";
import { useThemeAndAccessibility } from "@/components/providers/ThemeAndAccessibilityProvider";

export function TopAccessibilityBar() {
  const {
    theme,
    toggleTheme,
    dyslexicMode,
    toggleDyslexicMode,
    dyslexiaFont,
    setDyslexiaFont,
    setMobileNavOpen,
    setSettingsOpen,
  } = useThemeAndAccessibility();

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--surface-border)] glass-surface px-3 sm:px-6 lg:px-10 py-2.5">
      <div className="mx-auto max-w-[1320px] flex items-center justify-between gap-2 sm:gap-3 flex-nowrap md:flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open navigation menu"
            className="md:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] h-11 w-11 rounded-xl bg-[var(--surface-card)] border border-[var(--surface-border)] text-[var(--foreground)]"
          >
            <Menu className="h-4 w-4" />
          </button>

          <span className="hidden sm:inline text-xs font-extrabold uppercase tracking-wider text-[var(--muted)] truncate">
            {dyslexicMode ? "Dyslexic Reader Active" : "Standard Reader"}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 flex-nowrap md:flex-wrap">
          {/* Prominent Global Dyslexia Mode Toggle */}
          <button
            type="button"
            onClick={toggleDyslexicMode}
            aria-pressed={dyslexicMode}
            className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 max-md:min-h-[44px] rounded-full text-xs font-extrabold border transition-all active:scale-[0.98] ${
              dyslexicMode
                ? "bg-[#C84B24] text-white border-[#C84B24] shadow-[0_3px_10px_rgba(200,75,36,0.3)]"
                : "bg-[var(--surface-card)] text-[var(--foreground)] border-[var(--surface-border)] hover:border-[#C84B24]"
            }`}
          >
            <Eye className="w-3.5 h-3.5 shrink-0" />
            <span className="sm:hidden">Dyslexia {dyslexicMode ? "ON" : "OFF"}</span>
            <span className="hidden sm:inline">Dyslexia Mode: {dyslexicMode ? "ON" : "OFF"}</span>
          </button>

          {/* Font Switcher when Dyslexia Mode is ON */}
          {dyslexicMode && (
            <button
              type="button"
              onClick={() =>
                setDyslexiaFont(dyslexiaFont === "lexend" ? "atkinson" : "lexend")
              }
              title="Switch dyslexia-friendly font"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--surface-card)] border border-[var(--surface-border)] text-xs font-bold text-[var(--foreground)] hover:border-[#FF8C69]"
            >
              <Type className="w-3.5 h-3.5 text-[#FF8C69]" />
              {dyslexiaFont === "lexend" ? "Lexend" : "Atkinson"}
            </button>
          )}

          {/* Warm Light / Balanced Dark Mode Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "warm" ? "Switch to Dark Mode" : "Switch to Warm Mode"}
            className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 max-md:min-h-[44px] max-md:min-w-[44px] justify-center rounded-full bg-[var(--surface-card)] border border-[var(--surface-border)] text-xs font-bold text-[var(--foreground)] hover:border-[#C84B24] active:scale-[0.98] transition-transform"
          >
            {theme === "warm" ? (
              <>
                <Moon className="w-3.5 h-3.5 text-[#FF8C69]" />
                <span className="hidden md:inline">Dark Mode</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5 text-[#FF8C69]" />
                <span className="hidden md:inline">Warm Paper</span>
              </>
            )}
          </button>

          {/* Settings & Parent Report Button */}
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 max-md:min-h-[44px] max-md:min-w-[44px] justify-center rounded-full bg-[var(--surface-card)] border border-[var(--surface-border)] text-xs font-bold text-[var(--foreground)] hover:border-[#C84B24]"
          >
            <Settings className="w-3.5 h-3.5 text-[#FF8C69]" />
            <span className="hidden sm:inline">Settings</span>
          </button>
        </div>
      </div>
    </header>
  );
}
