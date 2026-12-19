"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import type { CompanionContext, MascotMood } from "@/types/companion";
import { MascotAvatar } from "@/components/companion/MascotAvatar";

interface FloatingCompanionWidgetProps {
  mood: MascotMood;
  context: CompanionContext;
  isOpen: boolean;
  onOpen: () => void;
}

export function FloatingCompanionWidget({
  mood,
  context,
  isOpen,
  onOpen,
}: FloatingCompanionWidgetProps) {
  const [hintDismissed, setHintDismissed] = useState(false);

  if (isOpen) return null;

  const hintText = context.chapterTitle
    ? `Stuck on ${context.chapterTitle}? Tap Sparky!`
    : "Need a simpler example? Ask Sparky!";

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-40 flex flex-col items-end gap-2">
      {!hintDismissed && (
        <div className="flex items-center gap-2 rounded-2xl bg-white border border-[#F0E8E0] px-3.5 py-2 shadow-[0_6px_24px_rgba(0,0,0,0.08)] max-w-[230px]">
          <button
            type="button"
            onClick={onOpen}
            className="text-left text-xs font-bold text-[#111827] hover:text-[#D95D39] leading-[1.4]"
          >
            {hintText}
          </button>
          <button
            type="button"
            onClick={() => setHintDismissed(true)}
            aria-label="Dismiss Sparky hint"
            className="shrink-0 rounded-full p-0.5 text-[#9CA3AF] hover:text-[#111827]"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <button
        type="button"
        data-demo="sparky-toggle"
        onClick={onOpen}
        aria-label="Open Sparky AI Study Companion"
        className="group relative flex h-16 w-16 items-center justify-center rounded-full bg-white border-2 border-[#FF8C69]/50 shadow-[0_8px_28px_rgba(255,140,105,0.28)] transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C69]"
      >
        <MascotAvatar mood={mood} size={52} />
      </button>
    </div>
  );
}
