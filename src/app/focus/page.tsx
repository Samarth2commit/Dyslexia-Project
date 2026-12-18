"use client";

import React from "react";
import { FocusStudio } from "@/components/focus/FocusStudio";

export default function FocusPage() {
  return (
    <main className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10 py-6 lg:py-9 space-y-7">
      <header className="space-y-1.5">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#FF8C69]">
          Calm Co-Study &amp; Focus Studio
        </p>
        <h1 className="text-2xl sm:text-[30px] font-bold tracking-tight text-[#111827]">
          Gentle Focus Timer &amp; Growth Tree
        </h1>
        <p className="text-sm sm:text-[15px] font-medium text-[#6B7280] max-w-2xl leading-[1.6]">
          Study in calm, distraction-free intervals with ambient soundscapes,
          brain-dump sticky notes, and your growing Focus Tree.
        </p>
      </header>

      <FocusStudio />
    </main>
  );
}
