"use client";

import React from "react";
import { Sparkles, RotateCcw, Plus } from "lucide-react";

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
    <div className="rounded-3xl bg-[#10231B] border border-white/15 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#F3C853]">
            Focus Growth Tree · Stage {stage.level} of 4
          </span>
          <h3 className="text-sm font-bold text-white mt-0.5">
            {stage.name} ({focusHours.toFixed(1)} hrs focused)
          </h3>
        </div>

        <div className="flex items-center gap-1.5">
          {onAddHours && (
            <button
              type="button"
              onClick={() => onAddHours(2)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F3C853] hover:bg-[#e5b93f] text-[#11221A] text-[11px] font-bold cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              2h Focus
            </button>
          )}
          {onResetHours && (
            <button
              type="button"
              onClick={onResetHours}
              aria-label="Reset tree hours"
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[#D6DFD9] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Rich SVG Tree Canvas */}
      <div className="rounded-2xl bg-[#0D1D16] border border-white/10 p-3 flex items-center justify-center">
        <svg
          viewBox="0 0 320 170"
          className="w-full h-44"
          role="img"
          aria-label={`Focus tree at stage ${stage.level}: ${stage.name}`}
        >
          {/* Soft Moon / Glow */}
          <circle cx="268" cy="34" r="16" fill="#F3C853" opacity="0.18" />
          <circle cx="268" cy="34" r="9" fill="#F3C853" opacity="0.45" />

          {/* Soil Mound */}
          <ellipse cx="160" cy="152" rx="95" ry="12" fill="#2A2018" />
          <ellipse cx="160" cy="149" rx="75" ry="7" fill="#3B2D22" />

          {/* Stage 1: Sprout (0-2h) */}
          {stage.level === 1 && (
            <g>
              <path
                d="M160 148 Q160 124 160 108"
                stroke="#4A8B68"
                strokeWidth="4"
                strokeLinecap="round"
                fill="none"
              />
              <ellipse
                cx="146"
                cy="114"
                rx="14"
                ry="7"
                transform="rotate(-25 146 114)"
                fill="#6BA37B"
              />
              <ellipse
                cx="174"
                cy="110"
                rx="14"
                ry="7"
                transform="rotate(25 174 110)"
                fill="#4A8B68"
              />
            </g>
          )}

          {/* Stage 2: Young Sapling (2-5h) */}
          {stage.level === 2 && (
            <g>
              <path
                d="M160 149 L160 88"
                stroke="#8B6F47"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <path
                d="M160 116 L136 96 M160 106 L184 88"
                stroke="#8B6F47"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <circle cx="134" cy="92" r="16" fill="#4A8B68" />
              <circle cx="186" cy="84" r="18" fill="#2F6B4F" />
              <circle cx="160" cy="74" r="22" fill="#6BA37B" />
            </g>
          )}

          {/* Stage 3: Growing Tree (5-10h) */}
          {stage.level === 3 && (
            <g>
              <path
                d="M155 150 Q157 110 156 76 L164 76 Q163 110 165 150 Z"
                fill="#8B6F47"
              />
              <path
                d="M158 104 L126 78 M162 98 L194 74"
                stroke="#8B6F47"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <circle cx="122" cy="74" r="24" fill="#2F6B4F" />
              <circle cx="198" cy="72" r="24" fill="#2F6B4F" />
              <circle cx="142" cy="54" r="26" fill="#4A8B68" />
              <circle cx="178" cy="54" r="26" fill="#4A8B68" />
              <circle cx="160" cy="42" r="28" fill="#6BA37B" />
            </g>
          )}

          {/* Stage 4: Flourishing Tree (10+h) */}
          {stage.level === 4 && (
            <g>
              <path
                d="M151 150 Q156 105 154 68 L166 68 Q164 105 169 150 Z"
                fill="#8B6F47"
              />
              <path
                d="M156 105 L118 76 M164 98 L202 72 M160 84 L160 54"
                stroke="#8B6F47"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <circle cx="114" cy="72" r="28" fill="#2F6B4F" />
              <circle cx="206" cy="70" r="28" fill="#2F6B4F" />
              <circle cx="136" cy="48" r="30" fill="#4A8B68" />
              <circle cx="184" cy="48" r="30" fill="#4A8B68" />
              <circle cx="160" cy="36" r="32" fill="#6BA37B" />
              {/* Golden Blossoms */}
              {[
                [112, 66],
                [142, 42],
                [164, 28],
                [188, 52],
                [206, 68],
                [152, 60],
              ].map(([bx, by], i) => (
                <circle key={i} cx={bx} cy={by} r="4.5" fill="#F3C853" />
              ))}
            </g>
          )}
        </svg>
      </div>

      {/* Milestone Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-[#DCE8D5] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#F3C853]" />
            {stage.caption}
          </span>
          <span className="font-mono font-bold text-[#F3C853]">{pct}%</span>
        </div>
        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full bg-[#F3C853] transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="flex justify-between text-[10px] text-[#9BB0A4] font-semibold">
          <span>0h Sprout</span>
          <span>2h Sapling</span>
          <span>5h Growing</span>
          <span>10h+ Bloom</span>
        </div>
      </div>
    </div>
  );
}
