"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Lock,
  ArrowRight,
  Compass,
  BookOpen,
  Sparkles,
} from "lucide-react";
import {
  ConceptNode,
  MasteryState,
  SyllabusData,
  SyllabusTopic,
} from "@/types/udl";
import { MascotAvatar } from "@/components/MascotDrawer";

interface UnderstandingGraphProps {
  concepts: ConceptNode[];
  masteryStates: MasteryState[];
  selectedConceptId: string;
  syllabus?: SyllabusData | null;
  completedTopicIds?: string[];
  onSelectConcept: (conceptId: string) => void;
  onOpenInReader: (conceptId: string) => void;
  onStartSyllabusTopic?: (topic: SyllabusTopic, subjectName: string, unitTitle: string) => void;
}

export function UnderstandingGraph({
  concepts,
  masteryStates,
  selectedConceptId,
  syllabus,
  completedTopicIds = [],
  onSelectConcept,
  onOpenInReader,
  onStartSyllabusTopic,
}: UnderstandingGraphProps) {
  const subjects = syllabus?.subjects ?? [];
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(
    subjects[0]?.id ?? ""
  );
  const [viewMode, setViewMode] = useState<"journey" | "syllabus">("journey");

  const activeSubject = useMemo(
    () => subjects.find((s) => s.id === selectedSubjectId) ?? subjects[0] ?? null,
    [subjects, selectedSubjectId]
  );

  // Build ordered journey nodes from activeSubject or fallback to concepts
  const journeyNodes = useMemo(() => {
    if (activeSubject) {
      const list: {
        id: string;
        title: string;
        summary: string;
        unitTitle: string;
        prerequisites: string[];
        estimatedMinutes: number;
        raw?: SyllabusTopic;
      }[] = [];
      for (const unit of activeSubject.units) {
        for (const t of unit.topics) {
          list.push({
            id: t.id,
            title: t.title,
            summary: t.summary,
            unitTitle: unit.title,
            prerequisites: t.prerequisites ?? [],
            estimatedMinutes: t.estimated_minutes ?? 25,
            raw: t,
          });
        }
      }
      return list;
    }

    return concepts.map((c) => ({
      id: c.id,
      title: c.title,
      summary: c.plainSummary,
      unitTitle: c.unit ?? "Core Unit",
      prerequisites: c.prerequisiteIds ?? [],
      estimatedMinutes: 20,
      raw: undefined,
    }));
  }, [activeSubject, concepts]);

  const completedSet = useMemo(() => {
    const s = new Set(completedTopicIds);
    for (const m of masteryStates) {
      if (m.status === "exam-ready") s.add(m.conceptId);
    }
    return s;
  }, [completedTopicIds, masteryStates]);

  const currentNodeIndex = useMemo(() => {
    const idx = journeyNodes.findIndex((n) => !completedSet.has(n.id));
    return idx === -1 ? Math.max(0, journeyNodes.length - 1) : idx;
  }, [journeyNodes, completedSet]);

  const handleOpenNode = (node: (typeof journeyNodes)[number]) => {
    const prereqUnmet = node.prerequisites.find((pid) => !completedSet.has(pid));
    if (prereqUnmet) return;
    if (node.raw && activeSubject && onStartSyllabusTopic) {
      onStartSyllabusTopic(node.raw, activeSubject.name, node.unitTitle);
    } else {
      onSelectConcept(node.id);
      onOpenInReader(node.id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCE8D5] text-[#11221A] text-xs font-medium mb-2.5">
            <Compass className="w-3.5 h-3.5 text-[#2F6B4F]" />
            {syllabus?.board_name || "Structured Syllabus & Journey Map"}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#11221A]">
            Your Guided Learning Journey
            <span className="text-[#D97757]">.</span>
          </h2>
        </div>

        <div className="inline-flex rounded-full bg-white border border-[#E6E0D4] p-1">
          <button
            type="button"
            onClick={() => setViewMode("journey")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              viewMode === "journey"
                ? "bg-[#13281F] text-[#FBF8F1]"
                : "text-[#5A6B61] hover:text-[#11221A]"
            }`}
          >
            Visual Journey Map
          </button>
          <button
            type="button"
            onClick={() => setViewMode("syllabus")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              viewMode === "syllabus"
                ? "bg-[#13281F] text-[#FBF8F1]"
                : "text-[#5A6B61] hover:text-[#11221A]"
            }`}
          >
            Subject → Unit → Topic
          </button>
        </div>
      </div>

      {/* Subject Pills */}
      {subjects.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {subjects.map((subj) => {
            const active = activeSubject?.id === subj.id;
            return (
              <button
                key={subj.id}
                type="button"
                onClick={() => setSelectedSubjectId(subj.id)}
                className={`px-3.5 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  active
                    ? "bg-[#13281F] border-[#13281F] text-[#F3C853]"
                    : "bg-white border-[#E6E0D4] text-[#11221A] hover:border-[#2F6B4F]"
                }`}
              >
                {subj.name}
              </button>
            );
          })}
        </div>
      )}

      {viewMode === "journey" ? (
        /* Byju's-style Connected Circular Nodes / Spheres with Mascot advancing */
        <div className="rounded-3xl bg-gradient-to-b from-[#FFFFFF] to-[#F4EFE4] border border-[#E6E0D4] p-6 sm:p-8 shadow-[0_2px_12px_rgba(17,34,26,0.03)]">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#2F6B4F]">
                {activeSubject?.name || "Learning Path"}
              </p>
              <p className="text-xs text-[#5A6B61]">
                Sprout advances along each sphere as you complete prerequisites.
              </p>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#DCE8D5] text-[#11221A]">
              {journeyNodes.filter((n) => completedSet.has(n.id)).length} / {journeyNodes.length} Completed
            </span>
          </div>

          <div className="relative flex flex-col items-center gap-6 py-2">
            {journeyNodes.map((node, idx) => {
              const isDone = completedSet.has(node.id);
              const isCurrent = idx === currentNodeIndex && !isDone;
              const unmetPrereqId = node.prerequisites.find((pid) => !completedSet.has(pid));
              const unmetTitle = unmetPrereqId
                ? journeyNodes.find((x) => x.id === unmetPrereqId)?.title || unmetPrereqId
                : "";
              const isLocked = Boolean(unmetPrereqId);
              const offsetClass =
                idx % 2 === 0 ? "sm:-translate-x-12" : "sm:translate-x-12";

              return (
                <div
                  key={node.id}
                  className={`relative flex flex-col items-center w-full max-w-md transition-transform ${offsetClass}`}
                >
                  {/* Connecting line to next node */}
                  {idx < journeyNodes.length - 1 && (
                    <div
                      className={`w-1 h-8 -mb-2 rounded-full ${
                        isDone ? "bg-[#2F6B4F]" : "bg-[#D8D1C3]"
                      }`}
                    />
                  )}

                  <div className="flex items-center gap-4 w-full">
                    {/* Circular Sphere Node */}
                    <button
                      type="button"
                      disabled={isLocked}
                      onClick={() => handleOpenNode(node)}
                      className={`relative w-16 h-16 rounded-full shrink-0 flex items-center justify-center border-4 transition-all ${
                        isDone
                          ? "bg-[#2F6B4F] border-[#DCE8D5] text-white shadow-md cursor-pointer hover:scale-105"
                          : isCurrent
                          ? "bg-[#13281F] border-[#F3C853] text-[#F3C853] shadow-lg ring-4 ring-[#F3C853]/30 cursor-pointer hover:scale-105"
                          : isLocked
                          ? "bg-[#EFE9DC] border-[#D8D1C3] text-[#8C9A92] cursor-not-allowed"
                          : "bg-white border-[#2F6B4F]/40 text-[#11221A] cursor-pointer hover:border-[#2F6B4F]"
                      }`}
                    >
                      {isCurrent ? (
                        <MascotAvatar mood="happy" size={44} />
                      ) : isDone ? (
                        <CheckCircle2 className="w-7 h-7" />
                      ) : isLocked ? (
                        <Lock className="w-5 h-5" />
                      ) : (
                        <span className="text-base font-extrabold">{idx + 1}</span>
                      )}
                    </button>

                    {/* Node Card */}
                    <div
                      onClick={() => !isLocked && handleOpenNode(node)}
                      className={`flex-1 rounded-2xl border p-4 transition-all ${
                        isLocked
                          ? "bg-[#FBF8F1] border-[#E6E0D4] opacity-75"
                          : isCurrent
                          ? "bg-white border-[#F3C853] shadow-md cursor-pointer"
                          : "bg-white border-[#E6E0D4] hover:border-[#2F6B4F] cursor-pointer"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#5A6B61]">
                          {node.unitTitle} · {node.estimatedMinutes} min
                        </span>
                        {isCurrent && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F3C853]/30 text-[10px] font-bold text-[#11221A]">
                            <Sparkles className="w-2.5 h-2.5" /> Up Next
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-[#11221A] mt-0.5">
                        {node.title}
                      </h3>
                      <p className="text-xs text-[#5A6B61] mt-1 line-clamp-2">
                        {node.summary}
                      </p>
                      {isLocked ? (
                        <p className="text-[11px] font-semibold text-[#C2410C] mt-2 flex items-center gap-1">
                          <Lock className="w-3 h-3" /> Complete prerequisite first: {unmetTitle}
                        </p>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#2F6B4F] mt-2">
                          <BookOpen className="w-3.5 h-3.5" />
                          {isDone ? "Review Lesson" : "Start Lesson"}
                          <ArrowRight className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Structured Subject -> Unit -> Topic Tree */
        <div className="space-y-4">
          {(activeSubject?.units ?? []).map((unit) => (
            <div
              key={unit.id}
              className="rounded-3xl bg-white border border-[#E6E0D4] p-5 space-y-3"
            >
              <h3 className="text-sm font-extrabold text-[#11221A]">{unit.title}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {unit.topics.map((topic) => {
                  const isDone = completedSet.has(topic.id);
                  const unmet = (topic.prerequisites || []).find(
                    (pid) => !completedSet.has(pid)
                  );
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      disabled={Boolean(unmet)}
                      onClick={() =>
                        activeSubject &&
                        onStartSyllabusTopic?.(topic, activeSubject.name, unit.title)
                      }
                      className={`text-left rounded-2xl border p-4 transition-all ${
                        unmet
                          ? "bg-[#FBF8F1] border-[#E6E0D4] opacity-70 cursor-not-allowed"
                          : selectedConceptId === topic.id
                          ? "bg-[#DCE8D5]/50 border-[#2F6B4F] cursor-pointer"
                          : "bg-[#FBF8F1] border-[#E6E0D4] hover:border-[#2F6B4F] cursor-pointer"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#11221A]">
                          {topic.title}
                        </span>
                        {isDone ? (
                          <CheckCircle2 className="w-4 h-4 text-[#2F6B4F] shrink-0" />
                        ) : unmet ? (
                          <Lock className="w-4 h-4 text-[#8C9A92] shrink-0" />
                        ) : (
                          <ArrowRight className="w-4 h-4 text-[#2F6B4F] shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-[#5A6B61] mt-1">{topic.summary}</p>
                      {unmet && (
                        <p className="text-[11px] font-semibold text-[#C2410C] mt-2">
                          Requires: {unmet.replace("ssc-", "").replace(/-/g, " ")}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
