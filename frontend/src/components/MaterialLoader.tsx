"use client";

import React from "react";

interface MaterialLoaderProps {
  label?: string;
  sublabel?: string;
  compact?: boolean;
}

export function MaterialLoader({
  label = "Preparing your calm lesson…",
  sublabel = "Structuring chunks, glossary cards, and visual cues",
  compact = false,
}: MaterialLoaderProps) {
  return (
    <div
      className={`rounded-3xl bg-white border border-[#E6E0D4] shadow-[0_2px_12px_rgba(17,34,26,0.04)] overflow-hidden ${
        compact ? "p-4" : "p-6"
      }`}
      role="status"
      aria-live="polite"
    >
      {/* Material Indeterminate Linear Progress Track */}
      <div className="w-full h-1.5 bg-[#EFE9DC] rounded-full overflow-hidden mb-4">
        <div className="h-full w-1/2 bg-gradient-to-r from-[#2F6B4F] via-[#F3C853] to-[#D97757] rounded-full animate-material-bar" />
      </div>

      <div className="flex items-center gap-3.5">
        {/* Material Circular Spinner */}
        <div className="relative w-8 h-8 shrink-0">
          <svg className="w-8 h-8 animate-spin" viewBox="0 0 36 36">
            <circle
              cx="18"
              cy="18"
              r="14"
              fill="none"
              stroke="#E6E0D4"
              strokeWidth="3.5"
            />
            <circle
              cx="18"
              cy="18"
              r="14"
              fill="none"
              stroke="#2F6B4F"
              strokeWidth="3.5"
              strokeDasharray="56 32"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <div>
          <p className="text-sm font-bold text-[#11221A]">{label}</p>
          {sublabel && <p className="text-xs text-[#5A6B61] mt-0.5">{sublabel}</p>}
        </div>
      </div>
    </div>
  );
}
