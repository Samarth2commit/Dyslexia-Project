"use client";

import React from "react";
import { ShieldCheck, HeartHandshake, Award, RefreshCw, Sparkles } from "lucide-react";
import { GrowthMilestone, Student } from "@/types/udl";

interface PrivateGrowthMirrorProps {
  student: Student;
  milestones: GrowthMilestone[];
  onUseGraceDay: () => void;
}

const BADGE_STYLE: Record<
  GrowthMilestone["badgeType"],
  { label: string; color: string; bg: string }
> = {
  recovery: {
    label: "Recovery",
    color: "text-[#11221A]",
    bg: "bg-[#F3C853]/30 border-[#D99B26]/50",
  },
  bridge: {
    label: "Exam Bridge",
    color: "text-[#11221A]",
    bg: "bg-[#DCE8D5] border-[#B8CFA9]",
  },
  "calm-focus": {
    label: "Calm Focus",
    color: "text-[#11221A]",
    bg: "bg-[#F4EFE4] border-[#D8D1C3]",
  },
  effort: {
    label: "Steady Effort",
    color: "text-[#11221A]",
    bg: "bg-[#D97757]/20 border-[#D97757]/40",
  },
};

export function PrivateGrowthMirror({
  student,
  milestones,
  onUseGraceDay,
}: PrivateGrowthMirrorProps) {
  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCE8D5] text-[#11221A] text-xs font-medium mb-2.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#2F6B4F]" />
          Private Growth Mirror (Visible Only to You)
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#11221A]">
          Resilient Momentum — No Streak Shame
          <span className="text-[#D97757]">.</span>
        </h2>
      </div>

      {/* Anti-Anxiety Momentum Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-3xl bg-gradient-to-br from-[#13281F] to-[#1B362A] text-[#FBF8F1] p-6">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#F3C853]">
            Total Active Days
          </p>
          <p className="text-4xl font-extrabold mt-2">{student.activeDaysCount}</p>
          <p className="text-xs text-[#B8C7BE] mt-2">
            Every day counts—even after a break.
          </p>
        </div>

        <div className="rounded-3xl bg-white border border-[#E6E0D4] p-6 flex flex-col justify-between shadow-[0_2px_12px_rgba(17,34,26,0.03)]">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#5A6B61]">Rest &amp; Grace Days</p>
              <HeartHandshake className="w-4 h-4 text-[#D97757]" />
            </div>
            <p className="text-4xl font-extrabold text-[#11221A] mt-2">
              {student.graceDaysRemaining}
            </p>
          </div>
          <button
            type="button"
            disabled={student.graceDaysRemaining === 0}
            onClick={onUseGraceDay}
            className="mt-3 text-left text-xs font-bold text-[#2F6B4F] hover:underline disabled:opacity-40 cursor-pointer"
          >
            Take a guilt-free rest day →
          </button>
        </div>

        <div className="rounded-3xl bg-white border border-[#E6E0D4] p-6 shadow-[0_2px_12px_rgba(17,34,26,0.03)]">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-[#5A6B61]">Adaptive Style</p>
            <Sparkles className="w-4 h-4 text-[#D99B26]" />
          </div>
          <p className="text-2xl font-extrabold text-[#11221A] mt-2 capitalize">
            {student.preferredModality}-First
          </p>
          <p className="text-xs text-[#5A6B61] mt-2">
            Silently tuned from your reader &amp; audio taps.
          </p>
        </div>
      </div>

      {/* Effort & Recovery Badges */}
      <div className="rounded-3xl bg-white border border-[#E6E0D4] p-6 space-y-4 shadow-[0_2px_12px_rgba(17,34,26,0.03)]">
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4 text-[#D99B26]" />
          <h3 className="text-sm font-bold text-[#11221A]">
            Effort &amp; Recovery Milestones
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {milestones.map((m) => {
            const st = BADGE_STYLE[m.badgeType];
            return (
              <div
                key={m.id}
                className="rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${st.bg} ${st.color}`}
                  >
                    {st.label}
                  </span>
                  <span className="text-[11px] text-[#5A6B61]">{m.unlockedAt}</span>
                </div>
                <p className="text-sm font-bold text-[#11221A]">{m.title}</p>
                <p className="text-xs text-[#5A6B61] leading-relaxed">
                  {m.reflectionNote}
                </p>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] p-3.5 flex items-center gap-3 text-xs text-[#5A6B61]">
          <RefreshCw className="w-4 h-4 text-[#2F6B4F] shrink-0" />
          <span>
            No public leaderboards, no red streak-broken warnings. Progress is measured by concept recovery and clarity.
          </span>
        </div>
      </div>
    </div>
  );
}
