"use client";

import { useState } from "react";
import { Calculator, ChevronDown, ChevronRight } from "lucide-react";
import { SolvedExample } from "@/data/science1-data";

interface SolvedExampleCardProps {
  example: SolvedExample;
}

export function SolvedExampleCard({ example }: SolvedExampleCardProps) {
  const [open, setOpen] = useState(true);

  return (
    <div className="rounded-3xl bg-white border border-[#F0E8E0] shadow-[0_4px_20px_rgba(0,0,0,0.03)] overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left hover:bg-[#FFFDF9] transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#DCEEFB] text-[#1E5F8F]">
            <Calculator className="h-4 w-4" strokeWidth={2.2} />
          </span>
          <div>
            <h4 className="text-sm sm:text-base font-bold text-[#111827]">
              {example.title}
            </h4>
            <p className="text-xs font-medium text-[#6B7280] mt-0.5">
              {example.problem}
            </p>
          </div>
        </div>
        {open ? (
          <ChevronDown className="h-5 w-5 shrink-0 text-[#6B7280]" />
        ) : (
          <ChevronRight className="h-5 w-5 shrink-0 text-[#6B7280]" />
        )}
      </button>

      {open && (
        <div className="px-5 pb-5 pt-2 space-y-3 border-t border-[#F5EFE9]">
          {/* Given */}
          <div className="rounded-2xl bg-[#EEF6FF] px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1E5F8F]">
                1. Given
              </p>
              <span className="rounded-full bg-white/90 border border-[#74B4E6]/50 px-2.5 py-0.5 text-[11px] font-bold text-[#1E5F8F]">
                {example.markingBreakdown.given}
              </span>
            </div>
            <ul className="mt-1.5 space-y-0.5 text-sm font-medium text-[#1F2937]">
              {example.given.map((item, idx) => (
                <li key={idx}>• {item}</li>
              ))}
            </ul>
          </div>

          {/* Formula */}
          <div className="rounded-2xl bg-[#FFF6E5] px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#B45309]">
                2. Formula
              </p>
              <span className="rounded-full bg-white/90 border border-[#F59E0B]/40 px-2.5 py-0.5 text-[11px] font-bold text-[#B45309]">
                {example.markingBreakdown.formula}
              </span>
            </div>
            <p className="mt-1.5 text-sm font-bold text-[#111827] font-mono">
              {example.formula}
            </p>
          </div>

          {/* Calculation Steps */}
          <div className="rounded-2xl bg-[#F8F5F0] px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#4B5563]">
                3. Calculation
              </p>
              <span className="rounded-full bg-white border border-[#D1D5DB] px-2.5 py-0.5 text-[11px] font-bold text-[#374151]">
                {example.markingBreakdown.substitution}
              </span>
            </div>
            <ol className="mt-1.5 space-y-1 text-sm font-medium text-[#1F2937]">
              {example.steps.map((step, idx) => (
                <li key={idx}>
                  {idx + 1}. {step}
                </li>
              ))}
            </ol>
          </div>

          {/* Final Answer */}
          <div className="rounded-2xl bg-[#E8F8EE] px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#237A4B]">
                4. Final Answer
              </p>
              <span className="rounded-full bg-white/90 border border-[#237A4B]/30 px-2.5 py-0.5 text-[11px] font-bold text-[#237A4B]">
                {example.markingBreakdown.finalAnswer}
              </span>
            </div>
            <p className="mt-1 text-sm sm:text-base font-bold text-[#111827]">
              {example.answer}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
