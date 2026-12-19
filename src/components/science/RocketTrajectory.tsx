"use client";

import { CheckCircle2, Lock, Rocket, Sparkles, Trophy } from "lucide-react";
import { ScienceTopic } from "@/data/science1-data";

interface RocketTrajectoryProps {
  topics: ScienceTopic[];
  completedTopicIds: string[];
  activeTopicId: string | null;
  onSelectTopic: (topic: ScienceTopic) => void;
  onOpenMasteryToolkit: () => void;
}

export function RocketTrajectory({
  topics,
  completedTopicIds,
  activeTopicId,
  onSelectTopic,
  onOpenMasteryToolkit,
}: RocketTrajectoryProps) {
  const total = topics.length;
  const completedCount = topics.filter((t) =>
    completedTopicIds.includes(t.id)
  ).length;
  const altitudePct = total > 0 ? Math.round((completedCount / total) * 100) : 0;
  const isAllComplete = total > 0 && completedCount === total;

  // Find the first uncompleted topic as the "Current Mission"
  const nextMissionIndex = topics.findIndex(
    (t) => !completedTopicIds.includes(t.id)
  );

  // Rocket vertical position from bottom (90%) to top (10%)
  const rocketBottomPct = Math.min(88, Math.max(8, 8 + altitudePct * 0.78));

  return (
    <div className="space-y-6">
      {/* Altitude & Launch Status Header */}
      <div className="rounded-3xl bg-gradient-to-r from-[#14281D] via-[#1E3B2B] to-[#264935] p-5 sm:p-6 text-white shadow-[0_10px_30px_rgba(20,40,29,0.16)]">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
              <Rocket className="h-3.5 w-3.5" />
              Guided Trajectory Mode
            </div>
            <h2 className="text-xl sm:text-2xl font-bold">
              Topic {completedCount} of {total} &nbsp;•&nbsp; {altitudePct}% Altitude
            </h2>
            <p className="text-xs sm:text-sm text-white/80">
              Complete each mission stop to launch your rocket to 100% and unlock the Mastery Toolkit.
            </p>
          </div>

          {isAllComplete && (
            <button
              type="button"
              onClick={onOpenMasteryToolkit}
              className="shrink-0 inline-flex items-center gap-2 rounded-full bg-[#FF8C69] px-5 py-3 text-sm font-bold text-white shadow-lg hover:bg-[#F57C57] transition-all"
            >
              <Trophy className="h-4 w-4" />
              <span>Open Mastery Toolkit</span>
            </button>
          )}
        </div>

        {/* Altitude Progress Bar */}
        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-white/20">
          <div
            style={{ width: `${altitudePct}%` }}
            className="h-full rounded-full bg-gradient-to-r from-[#FF8C69] to-[#FBBF24] transition-all duration-500 ease-out"
          />
        </div>
      </div>

      {/* 100% Celebratory Banner */}
      {isAllComplete && (
        <div className="rounded-3xl bg-[#FFFBEB] border-2 border-[#F59E0B]/50 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FEF3C7] text-[#D97706]">
              <Sparkles className="h-6 w-6" />
            </span>
            <div>
              <h3 className="text-base font-bold text-[#111827]">
                Orbit Reached! 100% Trajectory Complete
              </h3>
              <p className="text-sm text-[#4B5563]">
                You unlocked the Last Minute Revision Sheet, Formula Sheet, PYQs, Audio Summary &amp; Adaptive Quiz.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenMasteryToolkit}
            className="shrink-0 rounded-full bg-[#111827] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#374151] transition-colors"
          >
            Launch Toolkit →
          </button>
        </div>
      )}

      {/* Trajectory Track + Orbit Milestone Nodes */}
      <div className="relative rounded-3xl bg-white border border-[#F0E8E0] p-5 sm:p-7 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          {/* Left Animated Rocket Track */}
          <div className="hidden md:flex md:col-span-3 relative flex-col items-center justify-between rounded-2xl bg-gradient-to-b from-[#0F172A] via-[#1E293B] to-[#334155] py-6 px-3 overflow-hidden min-h-[360px]">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#93C5FD]">
              100% Orbit
            </span>

            {/* Vertical Trajectory Dashed Line */}
            <div className="absolute top-12 bottom-12 left-1/2 -translate-x-1/2 w-0.5 border-l-2 border-dashed border-white/25" />

            {/* Animated Rocket */}
            <div
              style={{ bottom: `${rocketBottomPct}%` }}
              className="absolute left-1/2 -translate-x-1/2 transition-all duration-700 ease-out flex flex-col items-center"
            >
              <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-[#FF8C69] text-white shadow-[0_0_24px_rgba(255,140,105,0.7)]">
                <Rocket className="h-6 w-6 -rotate-45" strokeWidth={2.2} />
              </div>
              {/* Thrust glow */}
              <div className="mt-1 h-4 w-2 rounded-full bg-gradient-to-b from-[#FBBF24] to-transparent blur-[1px]" />
            </div>

            <span className="text-[11px] font-bold uppercase tracking-wider text-[#94A3B8]">
              Launchpad (0%)
            </span>
          </div>

          {/* Right Milestone Nodes List */}
          <div className="md:col-span-9 space-y-3">
            {topics.map((topic, idx) => {
              const isDone = completedTopicIds.includes(topic.id);
              const isCurrent = idx === nextMissionIndex;
              const isActive = activeTopicId === topic.id;
              const isLocked = !isDone && nextMissionIndex !== -1 && idx > nextMissionIndex;

              return (
                <button
                  key={topic.id}
                  type="button"
                  data-demo={idx === 0 ? "rocket-stop-1" : undefined}
                  onClick={() => onSelectTopic(topic)}
                  className={`w-full text-left rounded-2xl border p-4 transition-all duration-200 flex items-center justify-between gap-4 ${
                    isActive
                      ? "border-[#FF8C69] bg-[#FFF8F2] shadow-sm"
                      : isCurrent
                      ? "border-[#F59E0B] bg-[#FFFBEB] hover:shadow-sm"
                      : isDone
                      ? "border-[#D1FAE5] bg-[#F4FBF7] hover:border-[#6EE7B7]"
                      : "border-[#F3ECE6] bg-[#FAF8F5] hover:bg-white"
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                        isDone
                          ? "bg-[#2E8B57] text-white"
                          : isCurrent
                          ? "bg-[#FF8C69] text-white"
                          : "bg-white border border-[#E5DDD5] text-[#6B7280]"
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="h-5 w-5" />
                      ) : isLocked ? (
                        <Lock className="h-4 w-4" />
                      ) : (
                        topic.number
                      )}
                    </span>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-[#6B7280]">
                          Stop {idx + 1} • {topic.readMinutes} min
                        </span>
                        {isCurrent && (
                          <span className="rounded-full bg-[#FF8C69] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                            Current Mission
                          </span>
                        )}
                        {isDone && (
                          <span className="rounded-full bg-[#D1FAE5] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#065F46]">
                            Completed
                          </span>
                        )}
                      </div>
                      <p className="text-sm sm:text-base font-bold text-[#111827] truncate mt-0.5">
                        {topic.title}
                      </p>
                    </div>
                  </div>

                  <span className="shrink-0 rounded-full bg-white border border-[#E5DDD5] px-3.5 py-1.5 text-xs font-bold text-[#111827]">
                    {isActive ? "Open" : "Launch →"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
