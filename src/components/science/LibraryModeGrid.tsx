"use client";

import {
  BookOpen,
  Calculator,
  CheckCircle2,
  Clock,
  Sliders,
  Video,
} from "lucide-react";
import { ScienceTopic } from "@/data/science1-data";

interface LibraryModeGridProps {
  topics: ScienceTopic[];
  completedTopicIds: string[];
  weakTopicIds: string[];
  activeTopicId: string | null;
  onSelectTopic: (topic: ScienceTopic, initialTab?: "notes" | "model" | "examples" | "videos") => void;
}

export function LibraryModeGrid({
  topics,
  completedTopicIds,
  weakTopicIds,
  activeTopicId,
  onSelectTopic,
}: LibraryModeGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {topics.map((topic) => {
        const isDone = completedTopicIds.includes(topic.id);
        const isWeak = weakTopicIds.includes(topic.id);
        const isActive = activeTopicId === topic.id;

        return (
          <div
            key={topic.id}
            className={`rounded-3xl border p-5 transition-all duration-200 flex flex-col justify-between bg-white shadow-[0_4px_20px_rgba(0,0,0,0.03)] ${
              isActive
                ? "border-[#FF8C69] ring-2 ring-[#FF8C69]/20"
                : "border-[#F0E8E0] hover:border-[#DFD5CA]"
            }`}
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6B7280]">
                  <Clock className="h-3.5 w-3.5" />
                  Topic {topic.number} • {topic.readMinutes} min
                </span>

                {isWeak ? (
                  <span className="rounded-full bg-[#FEE2E2] px-2.5 py-0.5 text-[11px] font-bold text-[#B91C1C]">
                    Needs Revision
                  </span>
                ) : isDone ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#D1FAE5] px-2.5 py-0.5 text-[11px] font-bold text-[#065F46]">
                    <CheckCircle2 className="h-3 w-3" />
                    Mastered
                  </span>
                ) : (
                  <span className="rounded-full bg-[#F3F4F6] px-2.5 py-0.5 text-[11px] font-bold text-[#4B5563]">
                    Not Started
                  </span>
                )}
              </div>

              <h3 className="text-base sm:text-lg font-bold text-[#111827] leading-snug">
                {topic.title}
              </h3>
              <p className="text-sm text-[#4B5563] leading-[1.55]">
                {topic.summary}
              </p>
            </div>

            {/* Quick-Launch Action Row */}
            <div className="mt-4 pt-3.5 border-t border-[#F5EFE9] flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onSelectTopic(topic, "notes")}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF2EC] px-3 py-1.5 text-xs font-bold text-[#D95D39] hover:bg-[#FF8C69] hover:text-white transition-colors"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Notes</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectTopic(topic, "model")}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F8EE] px-3 py-1.5 text-xs font-bold text-[#237A4B] hover:bg-[#2E8B57] hover:text-white transition-colors"
              >
                <Sliders className="h-3.5 w-3.5" />
                <span>Model</span>
              </button>
              {topic.solvedExamples.length > 0 && (
                <button
                  type="button"
                  onClick={() => onSelectTopic(topic, "examples")}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#DCEEFB] px-3 py-1.5 text-xs font-bold text-[#1E5F8F] hover:bg-[#2563EB] hover:text-white transition-colors"
                >
                  <Calculator className="h-3.5 w-3.5" />
                  <span>Solved</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onSelectTopic(topic, "videos")}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#F3F4F6] px-3 py-1.5 text-xs font-bold text-[#374151] hover:bg-[#111827] hover:text-white transition-colors"
              >
                <Video className="h-3.5 w-3.5" />
                <span>Video</span>
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
