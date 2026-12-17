"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PrivateGrowthMirror } from "@/components/PrivateGrowthMirror";
import { Student } from "@/types/udl";

const INITIAL_STUDENT: Student = {
  id: "aarav-1",
  name: "Samarth",
  readerPreferences: {
    font: "lexend",
    tint: "warm-cream",
    fontSize: 18,
    lineHeight: 1.8,
    letterSpacing: 0.03,
    readingRuler: false,
  },
  preferredModality: "visual",
  activeDaysCount: 3,
  graceDaysRemaining: 2,
};

export default function WellbeingRoutePage() {
  const [student, setStudent] = useState<Student>(INITIAL_STUDENT);

  return (
    <main className="min-h-screen bg-[#FBF8F1] px-4 sm:px-8 py-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#E6E0D4] text-xs font-bold text-[#11221A] hover:border-[#13281F]"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
          </Link>
          <span className="text-xl font-extrabold tracking-tight text-[#11221A]">
            ryze<span className="text-[#F3C853]">.</span>
          </span>
        </div>

        <PrivateGrowthMirror
          student={student}
          milestones={[]}
          onUseGraceDay={() =>
            setStudent((prev) => ({
              ...prev,
              graceDaysRemaining: Math.max(0, prev.graceDaysRemaining - 1),
            }))
          }
        />
      </div>
    </main>
  );
}
