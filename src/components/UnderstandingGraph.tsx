"use client";

import React from "react";
import {
  Network,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  Headphones,
  Eye,
  BookOpen,
  ArrowRight,
} from "lucide-react";
import { ConceptNode, MasteryState, MasteryStatus } from "@/types/udl";

interface UnderstandingGraphProps {
  concepts: ConceptNode[];
  masteryStates: MasteryState[];
  selectedConceptId: string;
  onSelectConcept: (conceptId: string) => void;
  onOpenInReader: (conceptId: string) => void;
}

const STATUS_META: Record<
  MasteryStatus,
  { label: string; dot: string; badge: string; border: string }
> = {
  "exam-ready": {
    label: "Exam-Ready",
    dot: "bg-[#2F6B4F]",
    badge: "bg-[#DCE8D5] text-[#11221A] border-[#B8CFA9]",
    border: "border-[#2F6B4F]",
  },
  recovering: {
    label: "Recovering",
    dot: "bg-[#D99B26]",
    badge: "bg-[#F3C853]/25 text-[#11221A] border-[#D99B26]/50",
    border: "border-[#D99B26]",
  },
  exploring: {
    label: "Exploring",
    dot: "bg-[#D97757]",
    badge: "bg-[#D97757]/15 text-[#11221A] border-[#D97757]/40",
    border: "border-[#D97757]",
  },
  "gap-detected": {
    label: "Prerequisite Gap",
    dot: "bg-[#C2410C]",
    badge: "bg-[#C2410C]/15 text-[#7C2D12] border-[#C2410C]/40",
    border: "border-[#C2410C]",
  },
};

export function UnderstandingGraph({
  concepts,
  masteryStates,
  selectedConceptId,
  onSelectConcept,
  onOpenInReader,
}: UnderstandingGraphProps) {
  const selectedConcept =
    concepts.find((c) => c.id === selectedConceptId) ?? concepts[0];
  const selectedMastery = masteryStates.find(
    (m) => m.conceptId === selectedConcept.id
  );

  const prereqNodes = selectedConcept.prerequisiteIds
    .map((pid) => ({
      concept: concepts.find((c) => c.id === pid),
      mastery: masteryStates.find((m) => m.conceptId === pid),
    }))
    .filter((item) => item.concept);

  const unreadyPrereq = prereqNodes.find(
    (p) => p.mastery?.status !== "exam-ready"
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCE8D5] text-[#11221A] text-xs font-medium mb-2.5">
            <Network className="w-3.5 h-3.5 text-[#2F6B4F]" />
            Understanding Graph &amp; Implicit Signals
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#11221A]">
            Concept Mastery &amp; Prerequisite Map
            <span className="text-[#D97757]">.</span>
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#5A6B61]">
          {(["exam-ready", "recovering", "exploring"] as MasteryStatus[]).map(
            (st) => (
              <span key={st} className="inline-flex items-center gap-1.5">
                <span className={`w-2.5 h-2.5 rounded-full ${STATUS_META[st].dot}`} />
                {STATUS_META[st].label}
              </span>
            )
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Interactive Node Graph Canvas */}
        <div className="lg:col-span-7 rounded-3xl bg-white border border-[#E6E0D4] p-6 relative overflow-hidden min-h-[360px] shadow-[0_2px_12px_rgba(17,34,26,0.03)]">
          <p className="text-xs text-[#5A6B61] mb-4">
            Click any concept node to inspect prerequisite links and adaptive modality signals.
          </p>

          <div className="relative w-full h-[290px] rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] overflow-hidden">
            <div
              className="absolute inset-0 opacity-45"
              style={{
                backgroundImage:
                  "radial-gradient(#D5CEBE 1px, transparent 1px)",
                backgroundSize: "20px 20px",
              }}
            />

            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              {concepts.map((node) =>
                node.prerequisiteIds.map((pid) => {
                  const parent = concepts.find((c) => c.id === pid);
                  if (!parent) return null;
                  const isHighlighted =
                    selectedConcept.id === node.id ||
                    selectedConcept.id === parent.id;
                  return (
                    <line
                      key={`${pid}-${node.id}`}
                      x1={parent.position.x + 12}
                      y1={parent.position.y + 4}
                      x2={node.position.x + 2}
                      y2={node.position.y + 4}
                      stroke={isHighlighted ? "#2F6B4F" : "#CFC7B6"}
                      strokeWidth={isHighlighted ? "0.8" : "0.45"}
                      strokeDasharray={isHighlighted ? "none" : "1.5 1.5"}
                    />
                  );
                })
              )}
            </svg>

            {concepts.map((node) => {
              const mastery = masteryStates.find((m) => m.conceptId === node.id);
              const meta = STATUS_META[mastery?.status ?? "exploring"];
              const isSelected = node.id === selectedConcept.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => onSelectConcept(node.id)}
                  style={{
                    left: `${node.position.x}%`,
                    top: `${node.position.y}%`,
                  }}
                  className={`absolute -translate-y-1/2 px-3.5 py-2.5 rounded-2xl border text-left transition-all cursor-pointer max-w-[190px] ${
                    isSelected
                      ? `bg-[#13281F] text-[#FBF8F1] ${meta.border} ring-2 ring-[#F3C853]/60 shadow-md`
                      : "bg-white border-[#E6E0D4] text-[#11221A] hover:border-[#2F6B4F]/50"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`w-2 h-2 rounded-full ${meta.dot}`} />
                    <span
                      className={`text-[10px] font-semibold uppercase tracking-wider ${
                        isSelected ? "text-[#F3C853]" : "text-[#5A6B61]"
                      }`}
                    >
                      {meta.label}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-bold leading-snug">
                    {node.title}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Node Details & Implicit Signals */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-3xl bg-white border border-[#E6E0D4] p-6 space-y-4 shadow-[0_2px_12px_rgba(17,34,26,0.03)]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold text-[#5A6B61] uppercase tracking-wider">
                  Selected Concept
                </p>
                <h3 className="text-lg font-bold text-[#11221A] mt-0.5">
                  {selectedConcept.title}
                </h3>
              </div>
              {selectedMastery && (
                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold border ${
                    STATUS_META[selectedMastery.status].badge
                  }`}
                >
                  {STATUS_META[selectedMastery.status].label}
                </span>
              )}
            </div>

            {prereqNodes.length > 0 && (
              <div
                className={`rounded-2xl p-4 border ${
                  unreadyPrereq
                    ? "bg-[#F3C853]/15 border-[#D99B26]/40"
                    : "bg-[#DCE8D5]/60 border-[#B8CFA9]"
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {unreadyPrereq ? (
                    <AlertCircle className="w-4 h-4 text-[#B7791F] shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-[#2F6B4F] shrink-0 mt-0.5" />
                  )}
                  <div className="text-xs space-y-1.5">
                    <p className="font-bold text-[#11221A]">
                      {unreadyPrereq
                        ? `Gentle Checkpoint: "${unreadyPrereq.concept?.title}" is still recovering`
                        : "All prerequisites are solid"}
                    </p>
                    <p className="text-[#5A6B61]">
                      {unreadyPrereq
                        ? "A quick 2-minute analogy refresher on this prerequisite can make the current topic click faster."
                        : "Your foundation is ready—feel free to dive straight into the reader or exam bridge."}
                    </p>
                    {unreadyPrereq?.concept && (
                      <button
                        type="button"
                        onClick={() => onOpenInReader(unreadyPrereq.concept!.id)}
                        className="inline-flex items-center gap-1 text-[#11221A] font-bold underline cursor-pointer"
                      >
                        Review {unreadyPrereq.concept.title}
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {selectedMastery && (
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#11221A]">
                    Learned Modality Affinity
                  </span>
                  <span className="text-[#5A6B61]">
                    {selectedMastery.wordLookups} lookups ·{" "}
                    {selectedMastery.recoveryCount} recoveries
                  </span>
                </div>

                {[
                  {
                    label: "Visual Diagrams",
                    value: selectedMastery.visualAffinity,
                    color: "bg-[#2F6B4F]",
                    icon: Eye,
                  },
                  {
                    label: "Everyday Analogies",
                    value: selectedMastery.analogyAffinity,
                    color: "bg-[#F3C853]",
                    icon: Sparkles,
                  },
                  {
                    label: "Voice & Audio",
                    value: selectedMastery.audioAffinity,
                    color: "bg-[#D97757]",
                    icon: Headphones,
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  const pct = Math.round(item.value * 100);
                  return (
                    <div key={item.label} className="space-y-1">
                      <div className="flex items-center justify-between text-xs text-[#5A6B61]">
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          <Icon className="w-3.5 h-3.5" />
                          {item.label}
                        </span>
                        <span className="font-mono font-semibold text-[#11221A]">
                          {pct}%
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[#F4EFE4] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${item.color} transition-all duration-300`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={() => onOpenInReader(selectedConcept.id)}
              className="w-full py-3 px-4 rounded-full bg-[#13281F] hover:bg-[#1B362A] text-[#FBF8F1] text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#F3C853]" />
              Open {selectedConcept.title} in Adaptive Reader
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
