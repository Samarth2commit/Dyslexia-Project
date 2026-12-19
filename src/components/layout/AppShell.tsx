"use client";

import React from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopAccessibilityBar } from "@/components/layout/TopAccessibilityBar";
import { SettingsModal } from "@/components/layout/SettingsModal";
import { useThemeAndAccessibility } from "@/components/providers/ThemeAndAccessibilityProvider";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { sidebarExpanded } = useThemeAndAccessibility();

  return (
    <div className="min-h-[100dvh] flex bg-[var(--background)] text-[var(--foreground)]">
      <Sidebar />
      <div
        className={`flex-1 flex flex-col min-w-0 w-full transition-all duration-200 pb-10 ${
          sidebarExpanded ? "md:pl-[240px]" : "md:pl-[76px]"
        }`}
      >
        <TopAccessibilityBar />
        <div className="flex-1">{children}</div>
      </div>
      <SettingsModal />
    </div>
  );
}
