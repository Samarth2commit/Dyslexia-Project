"use client";

import React from "react";
import { MockExamStudio } from "@/components/mock-exam/MockExamStudio";

export default function MockExamPage() {
  return (
    <main className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10 py-6 lg:py-9 space-y-7">
      <header className="space-y-1.5">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#FF8C69]">
          Exam Expression Bridge &amp; Mock Simulator
        </p>
        <h1 className="text-2xl sm:text-[30px] font-bold tracking-tight text-[#111827]">
          Mock Exam Studio
        </h1>
        <p className="text-sm sm:text-[15px] font-medium text-[#6B7280] max-w-2xl leading-[1.6]">
          Practice timed MCQs, speak your brain-dump into a 4-step SSC Board answer, build answers visually with idea blocks, or rehearse real PYQ marking schemes.
        </p>
      </header>

      <MockExamStudio />
    </main>
  );
}
