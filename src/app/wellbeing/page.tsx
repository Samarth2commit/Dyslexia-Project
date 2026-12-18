"use client";

import React, { Suspense } from "react";
import { WellbeingMirror } from "@/components/wellbeing/WellbeingMirror";

export default function WellbeingPage() {
  return (
    <main className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10 py-6 lg:py-9 space-y-7">
      <header className="space-y-1.5">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#FF8C69]">
          Private Growth Mirror
        </p>
        <h1 className="text-2xl sm:text-[30px] font-bold tracking-tight text-[#111827]">
          Well-being, Energy &amp; Gentle Pace
        </h1>
        <p className="text-sm sm:text-[15px] font-medium text-[#6B7280] max-w-2xl leading-[1.6]">
          Check in with your energy, protect your streak with Grace Days, and
          reset your mind with calm 1-minute breathing.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="rounded-3xl bg-white p-8 text-center text-sm font-semibold text-[#6B7280]">
            Loading Well-being Mirror...
          </div>
        }
      >
        <WellbeingMirror />
      </Suspense>
    </main>
  );
}
