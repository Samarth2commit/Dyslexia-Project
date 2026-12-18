"use client";

import React, { Suspense } from "react";
import { RescuePlanWizard } from "@/components/rescue/RescuePlanWizard";

export default function RescuePage() {
  return (
    <main className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10 py-6 lg:py-9 space-y-7">
      <header className="space-y-1.5">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#FF8C69]">
          Exam Triage &amp; Fast-Track Revision
        </p>
        <h1 className="text-2xl sm:text-[30px] font-bold tracking-tight text-[#111827]">
          Rescue My Plan
        </h1>
        <p className="text-sm sm:text-[15px] font-medium text-[#6B7280] max-w-2xl leading-[1.6]">
          Falling behind before a test? Pick your remaining chapters and turn
          them into calm 10–15 minute revision blocks with flip flashcards.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="rounded-3xl bg-white p-8 text-center text-sm font-semibold text-[#6B7280]">
            Loading Rescue Plan Wizard...
          </div>
        }
      >
        <RescuePlanWizard />
      </Suspense>
    </main>
  );
}
