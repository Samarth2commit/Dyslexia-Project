"use client";

import React from "react";
import { Plus, RotateCcw, Sparkles } from "lucide-react";

interface FocusTreeProps {
  focusHours: number;
  onAddHours?: (hours: number) => void;
  onResetHours?: () => void;
}

export function FocusTree({
  focusHours,
  onAddHours,
  onResetHours,
}: FocusTreeProps) {
  const stage =
    focusHours >= 10
      ? {
          level: 4,
          name: "Flourishing Tree",
          nextTarget: null as number | null,
          caption: "10+ hours of calm focus! Your tree is in full golden bloom.",
        }
      : focusHours >= 5
      ? {
          level: 3,
          name: "Growing Tree",
          nextTarget: 10,
          caption: `${(10 - focusHours).toFixed(1)}h more to reach Flourishing Tree (10h).`,
        }
      : focusHours >= 2
      ? {
          level: 2,
          name: "Young Sapling",
          nextTarget: 5,
          caption: `${(5 - focusHours).toFixed(1)}h more to reach Growing Tree (5h).`,
        }
      : {
          level: 1,
          name: "Seedling Sprout",
          nextTarget: 2,
          caption: `${(2 - focusHours).toFixed(1)}h more to reach Young Sapling (2h).`,
        };

  const prevTarget =
    stage.level === 4 ? 10 : stage.level === 3 ? 5 : stage.level === 2 ? 2 : 0;
  const pct =
    stage.nextTarget === null
      ? 100
      : Math.min(
          100,
          Math.round(
            ((focusHours - prevTarget) / (stage.nextTarget - prevTarget)) * 100
          )
        );

  return (
    <div className="rounded-3xl bg-white border border-[#F0E8E0] p-5 sm:p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-block rounded-full bg-[#D6F3EE] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#0F766E]">
            Focus Growth Tree • Stage {stage.level} of 4
          </span>
          <h3 className="text-base font-bold text-[#111827] mt-1.5">
            {stage.name} ({focusHours.toFixed(1)} hrs focused)
          </h3>
        </div>

        <div className="flex items-center gap-1.5">
          {onAddHours && (
            <button
              type="button"
              onClick={() => onAddHours(0.5)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FF8C69] hover:bg-[#F57C57] text-white text-xs font-bold transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              30m Focus
            </button>
          )}
          {onResetHours && (
            <button
              type="button"
              onClick={onResetHours}
              aria-label="Reset tree hours"
              className="p-2 rounded-full bg-[#F3ECE6] hover:bg-[#E8DFD6] text-[#4B5563]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Warm Pastel SVG Tree Canvas */}
      <div className="rounded-2xl bg-gradient-to-b from-[#FFF8F2] to-[#EAF8F1] border border-[#CBEAD9]/70 p-3 flex items-center justify-center">
        <svg
          viewBox="0 0 320 170"
          className="w-full h-44"
          role="img"
          aria-label={`Focus tree at stage ${stage.level}: ${stage.name}`}
        >
          {/* Warm Sun */}
          <circle cx="268" cy="34" r="18" fill="#FFE5CC" />
          <circle cx="268" cy="34" r="10" fill="#FF8C69" opacity="0.7" />

          {/* Soil Mound */}
          <ellipse cx="160" cy="152" rx="95" ry="12" fill="#D6C7B8" />
          <ellipse cx="160" cy="149" rx="75" ry="7" fill="#E5D8CB" />

          {/* Stage 1: Sprout (0-2h) */}
          {stage.level === 1 && (
            <g>
              <path
                d="M160 148 Q160 124 160 108"
                stroke="#2E8B57"
                strokeWidth="4.5"
                strokeLinecap="round"
                fill="none"
              />
              <ellipse
                cx="148"
                cy="112"
                rx="13"
                ry="7"
                transform="rotate(-25 148 112)"
                fill="#74C9BC"
              />
              <ellipse
                cx="172"
                cy="110"
                rx="13"
                ry="7"
                transform="rotate(25 172 110)"
                fill="#52B788"
              />
            </g>
          )}

          {/* Stage 2: Young Sapling (2-5h) */}
          {stage.level === 2 && (
            <g>
              <path
                d="M160 148 Q158 115 160 80"
                stroke="#8D6E63"
                strokeWidth="6"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="160" cy="72" r="26" fill="#74C9BC" />
              <circle cx="142" cy="82" r="18" fill="#B7E8CE" />
              <circle cx="178" cy="82" r="18" fill="#52B788" />
            </g>
          )}

          {/* Stage 3: Growing Tree (5-10h) */}
          {stage.level === 3 && (
            <g>
              <path
                d="M160 148 L160 72"
                stroke="#795548"
                strokeWidth="10"
                strokeLinecap="round"
              />
              <path
                d="M160 106 L136 86 M160 98 L184 78"
                stroke="#795548"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <circle cx="160" cy="58" r="34" fill="#52B788" />
              <circle cx="130" cy="76" r="24" fill="#74C9BC" />
              <circle cx="190" cy="76" r="24" fill="#B7E8CE" />
              <circle cx="160" cy="74" r="26" fill="#68C3A3" />
            </g>
          )}

          {/* Stage 4: Flourishing Tree (10h+) */}
          {stage.level === 4 && (
            <g>
              <path
                d="M160 148 L160 66"
                stroke="#6D4C41"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <path
                d="M160 108 L130 82 M160 98 L192 76"
                stroke="#6D4C41"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <circle cx="160" cy="52" r="40" fill="#52B788" />
              <circle cx="124" cy="74" r="28" fill="#74C9BC" />
              <circle cx="196" cy="74" r="28" fill="#B7E8CE" />
              <circle cx="160" cy="72" r="30" fill="#40916C" />
              {/* Coral & Amber Blossoms */}
              <circle cx="138" cy="48" r="4.5" fill="#FF8C69" />
              <circle cx="176" cy="44" r="4.5" fill="#EBC46A" />
              <circle cx="192" cy="70" r="4.5" fill="#FF8C69" />
              <circle cx="125" cy="76" r="4.5" fill="#F39BC1" />
              <circle cx="160" cy="64" r="4.5" fill="#EBC46A" />
            </g>
          )}
        </svg>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-semibold text-[#4B5563]">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
            {stage.caption}
          </span>
          <span className="font-bold text-[#111827]">{pct}%</span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-[#F3ECE6] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#74C9BC] transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
