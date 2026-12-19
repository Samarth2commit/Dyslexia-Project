"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  fetchBackendSettings,
  updateBackendSettings,
} from "@/lib/platform-api";

export type AppTheme = "paper" | "sage" | "mist" | "midnight";
export type DyslexiaFontChoice = "lexend" | "atkinson";

export function normalizeTheme(raw: unknown): AppTheme {
  if (raw === "paper" || raw === "sage" || raw === "mist" || raw === "midnight") {
    return raw;
  }
  if (raw === "dark") return "midnight";
  return "paper";
}

interface ThemeAndAccessibilityContextValue {
  theme: AppTheme;
  setTheme: (theme: AppTheme) => void;
  toggleTheme: () => void;
  dyslexicMode: boolean;
  setDyslexicMode: (on: boolean) => void;
  toggleDyslexicMode: () => void;
  dyslexiaFont: DyslexiaFontChoice;
  setDyslexiaFont: (font: DyslexiaFontChoice) => void;
  sidebarExpanded: boolean;
  setSidebarExpanded: (expanded: boolean) => void;
  toggleSidebar: () => void;
  mobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
}

const ThemeAndAccessibilityContext =
  createContext<ThemeAndAccessibilityContextValue | null>(null);

export function ThemeAndAccessibilityProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [theme, setTheme] = useState<AppTheme>("paper");
  const [dyslexicMode, setDyslexicMode] = useState<boolean>(true);
  const [dyslexiaFont, setDyslexiaFont] = useState<DyslexiaFontChoice>("lexend");
  const [sidebarExpanded, setSidebarExpanded] = useState<boolean>(false);
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const hydratedSettingsRef = useRef(false);

  // Hydrate saved preferences once on mount (backend first, localStorage fallback)
  useEffect(() => {
    try {
      const savedTheme = window.localStorage.getItem("ssc_theme");
      if (savedTheme) setTheme(normalizeTheme(savedTheme));

      const savedDys = window.localStorage.getItem("ssc_dyslexia_mode");
      if (savedDys === "off") setDyslexicMode(false);
      else if (savedDys === "on") setDyslexicMode(true);

      const savedFont = window.localStorage.getItem("ssc_dyslexia_font") as DyslexiaFontChoice | null;
      if (savedFont === "lexend" || savedFont === "atkinson") setDyslexiaFont(savedFont);

      const savedSidebar = window.localStorage.getItem("ssc_sidebar_expanded");
      if (savedSidebar === "true") setSidebarExpanded(true);
    } catch {
      // ignore storage errors
    }

    fetchBackendSettings()
      .then((s) => {
        if (s.theme) setTheme(normalizeTheme(s.theme));
        if (typeof s.dyslexic_mode === "boolean") setDyslexicMode(s.dyslexic_mode);
        if (s.dyslexia_font === "lexend" || s.dyslexia_font === "atkinson") {
          setDyslexiaFont(s.dyslexia_font);
        }
        if (typeof s.sidebar_expanded === "boolean") setSidebarExpanded(s.sidebar_expanded);
      })
      .catch(() => {})
      .finally(() => {
        hydratedSettingsRef.current = true;
      });
  }, []);

  // Sync attributes onto <html> so CSS tokens & typography apply across ALL routes and modals
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    root.setAttribute("data-dyslexia", dyslexicMode ? "on" : "off");
    root.setAttribute("data-dyslexia-font", dyslexiaFont);

    try {
      window.localStorage.setItem("ssc_theme", theme);
      window.localStorage.setItem("ssc_dyslexia_mode", dyslexicMode ? "on" : "off");
      window.localStorage.setItem("ssc_dyslexia_font", dyslexiaFont);
      window.localStorage.setItem("ssc_sidebar_expanded", String(sidebarExpanded));
    } catch {
      // ignore
    }

    if (hydratedSettingsRef.current) {
      updateBackendSettings({
        theme,
        dyslexic_mode: dyslexicMode,
        dyslexia_font: dyslexiaFont,
        sidebar_expanded: sidebarExpanded,
      }).catch(() => {});
    }
  }, [theme, dyslexicMode, dyslexiaFont, sidebarExpanded]);

  return (
    <ThemeAndAccessibilityContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme: () => setTheme((t) => (t === "midnight" ? "paper" : "midnight")),
        dyslexicMode,
        setDyslexicMode,
        toggleDyslexicMode: () => setDyslexicMode((d) => !d),
        dyslexiaFont,
        setDyslexiaFont,
        sidebarExpanded,
        setSidebarExpanded,
        toggleSidebar: () => setSidebarExpanded((s) => !s),
        mobileNavOpen,
        setMobileNavOpen,
        settingsOpen,
        setSettingsOpen,
      }}
    >
      {children}
    </ThemeAndAccessibilityContext.Provider>
  );
}

export function useThemeAndAccessibility() {
  const ctx = useContext(ThemeAndAccessibilityContext);
  if (!ctx) {
    throw new Error(
      "useThemeAndAccessibility must be used inside ThemeAndAccessibilityProvider"
    );
  }
  return ctx;
}
