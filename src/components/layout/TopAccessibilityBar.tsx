"use client";

import React from "react";
import { Menu, Moon, Sun, Eye, Settings } from "lucide-react";
import { useThemeAndAccessibility } from "@/components/providers/ThemeAndAccessibilityProvider";

export function TopAccessibilityBar() {
  const {
    theme,
    toggleTheme,
    dyslexicMode,
    toggleDyslexicMode,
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
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 flex-nowrap md:flex-wrap">
          {/* Prominent Global Dyslexia Mode Toggle */}
          <button
            type="button"
            onClick={toggleDyslexicMode}
            aria-pressed={dyslexicMode}
            className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 max-md:min-h-[44px] rounded-full text-xs font-extrabold border transition-all active:scale-[0.98] ${
              dyslexicMode
                ? "bg-[var(--accent-primary)] text-[var(--accent-on-primary)] border-[var(--accent-primary)] shadow-xs"
                : "bg-[var(--surface-card)] text-[var(--foreground)] border-[var(--surface-border)] hover:border-[var(--accent-primary)]"
            }`}
          >
            <Eye className="w-3.5 h-3.5 shrink-0" />
            <span className="sm:hidden">Dyslexia {dyslexicMode ? "ON" : "OFF"}</span>
            <span className="hidden sm:inline">Dyslexia Mode: {dyslexicMode ? "ON" : "OFF"}</span>
          </button>

          {/* Compact Icon-Only Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme !== "midnight" ? "Switch to Midnight Slate Mode" : "Switch to Soft Paper Mode"}
            title={theme !== "midnight" ? "Switch to Midnight Slate Mode" : "Switch to Soft Paper Mode"}
            className="inline-flex items-center justify-center h-9 w-9 max-md:min-h-[44px] max-md:min-w-[44px] rounded-full bg-[var(--surface-card)] border border-[var(--surface-border)] text-[var(--foreground)] hover:border-[var(--accent-primary)] active:scale-[0.98] transition-transform"
          >
            {theme !== "midnight" ? (
              <Moon className="w-4 h-4 text-[var(--accent-text)]" />
            ) : (
              <Sun className="w-4 h-4 text-[var(--accent-text)]" />
            )}
          </button>

          {/* Settings & Parent Report Button */}
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 max-md:min-h-[44px] max-md:min-w-[44px] justify-center rounded-full bg-[var(--surface-card)] border border-[var(--surface-border)] text-xs font-bold text-[var(--foreground)] hover:border-[var(--accent-primary)]"
          >
            <Settings className="w-3.5 h-3.5 text-[var(--accent-text)]" />
            <span className="hidden sm:inline">Settings</span>
          </button>
        </div>
      </div>
    </header>
  );
}
