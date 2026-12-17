"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Mic,
  MicOff,
  Blocks,
  MessageSquareHeart,
  CheckCircle2,
  Sparkles,
  RotateCcw,
  Lightbulb,
  Copy,
  Check,
  AlertTriangle,
  BookOpen,
  Eye,
  Headphones,
  FileText,
} from "lucide-react";
import { ConceptNode, ExamPracticeAttempt } from "@/types/udl";
import { postExamEvaluate } from "@/lib/api";
import { MaterialLoader } from "@/components/MaterialLoader";

interface ExamExpressionBridgeProps {
  concept: ConceptNode;
  learnedConcepts?: ConceptNode[];
  studentId?: string;
  onSelectConcept?: (conceptId: string) => void;
  onOpenPrerequisite?: (conceptId: string) => void;
  onCompleteAttempt: (attempt: ExamPracticeAttempt) => void;
}

type BridgeMode = "voice" | "blocks" | "viva";

export function ExamExpressionBridge({
  concept,
  learnedConcepts = [],
  studentId = "demo-visual",
  onSelectConcept,
  onOpenPrerequisite,
  onCompleteAttempt,
}: ExamExpressionBridgeProps) {
  const [mode, setMode] = useState<BridgeMode>("voice");
  const [modality, setModality] = useState<"visual" | "audio" | "text">("text");
  const [brainDump, setBrainDump] = useState<string>("");
  const [interimText, setInterimText] = useState<string>("");
  const [voiceLang, setVoiceLang] = useState<"en-IN" | "en-US">("en-IN");
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [selectedBlockIds, setSelectedBlockIds] = useState<string[]>([]);
  const [vivaAnswer, setVivaAnswer] = useState<string>("");
  const [showVivaHint, setShowVivaHint] = useState<boolean>(false);
  const [result, setResult] = useState<ExamPracticeAttempt | null>(null);
  const [copiedAnswer, setCopiedAnswer] = useState<boolean>(false);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    setResult(null);
    setSelectedBlockIds([]);
    setBrainDump("");
    setInterimText("");
    setVivaAnswer("");
  }, [concept.id]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  const stopVoiceCapture = () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    setIsListening(false);
    setInterimText("");
  };

  const toggleVoiceCapture = () => {
    if (isListening) {
      stopVoiceCapture();
      return;
    }
    if (typeof window === "undefined") return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = window as any;
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;

    if (!SpeechRec) {
      setBrainDump(
        `In ${concept.title}, ${concept.plainSummary}`
      );
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = voiceLang; // en-IN handles English + basic Hindi/Hinglish terms cleanly
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognitionRef.current = recognition;

    setIsListening(true);
    setModality("audio");

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      let finalChunk = "";
      let interimChunk = "";
      // Crucial fix: iterate ONLY from event.resultIndex to prevent triple-text duplication
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        const transcript = res[0]?.transcript ?? "";
        if (res.isFinal) {
          finalChunk += transcript + " ";
        } else {
          interimChunk += transcript;
        }
      }
      if (finalChunk.trim()) {
        setBrainDump((prev) => {
          const cleanPrev = prev.trim();
          const cleanNew = finalChunk.trim();
          if (cleanPrev.endsWith(cleanNew)) return cleanPrev;
          return cleanPrev ? `${cleanPrev} ${cleanNew}` : cleanNew;
        });
      }
      setInterimText(interimChunk);
    };

    recognition.onerror = () => {
      setIsListening(false);
      setInterimText("");
    };
    recognition.onend = () => {
      setIsListening(false);
      setInterimText("");
    };
    recognition.start();
  };

  const evaluateTextInto4Step = async (
    rawText: string,
    inputMode: ExamPracticeAttempt["inputMode"]
  ) => {
    stopVoiceCapture();
    if (!rawText.trim() && selectedBlockIds.length === 0) return;

    setIsEvaluating(true);
    const orderedBlockLabels = selectedBlockIds
      .map((id) => concept.visualBlocks.find((b) => b.id === id)?.label)
      .filter((x): x is string => Boolean(x));

    const effectiveModality: "visual" | "audio" | "text" =
      inputMode === "visual-blocks" ? "visual" : modality;

    try {
      const apiRes = await postExamEvaluate({
        student_id: studentId,
        concept_id: concept.id,
        concept_title: concept.title,
        concept_summary: concept.plainSummary,
        transcript: rawText,
        ordered_blocks: orderedBlockLabels,
        input_mode:
          inputMode === "visual-blocks"
            ? "blocks"
            : orderedBlockLabels.length > 0
            ? "mixed"
            : "voice",
        modality_used: effectiveModality,
      });

      const attempt: ExamPracticeAttempt = {
        id: `att-${Date.now()}`,
        studentId,
        conceptId: concept.id,
        inputMode,
        modalityUsed: apiRes.modality_used ?? effectiveModality,
        verdict: apiRes.verdict,
        rawTranscriptOrBlocks: rawText,
        detectedValidPoints: apiRes.what_you_got_right,
        wrongOrMissingPoints: apiRes.what_was_wrong_or_missing,
        missingKeywords: apiRes.gentle_missing_keywords,
        prerequisiteLinks: apiRes.prerequisite_concepts_to_relearn,
        encouragingFeedback: apiRes.encouraging_feedback,
        milestoneUnlocked: apiRes.milestone_unlocked,
        structuredExamAnswer: {
          step1Define: apiRes.four_step_exam_answer["1_definition"],
          step2Mechanism: apiRes.four_step_exam_answer["2_diagram_cue"],
          step3ExampleOrLink: apiRes.four_step_exam_answer["3_working_steps"],
          step4Conclusion: apiRes.four_step_exam_answer["4_conclusion"],
        },
        createdAt: "Just now",
      };
      setResult(attempt);
      onCompleteAttempt(attempt);
      setIsEvaluating(false);
      return;
    } catch {
      // Offline fallback: honest local check
    }

    const lower = rawText.toLowerCase().trim();
    const isDontKnow =
      !lower ||
      /^(i\s*don'?t\s*know|idk|no\s*idea|skip|pata\s*nahi)$/i.test(lower) ||
      lower.length < 8;

    const detected = isDontKnow
      ? []
      : concept.expectedKeywords.filter((kw) => lower.includes(kw.toLowerCase()));
    const missing = concept.expectedKeywords.filter(
      (kw) => !lower.includes(kw.toLowerCase())
    );

    const verdict: ExamPracticeAttempt["verdict"] = isDontKnow
      ? "Needs Review"
      : detected.length >= 2
      ? "Correct"
      : detected.length === 1
      ? "Partially Correct"
      : "Needs Review";

    const attempt: ExamPracticeAttempt = {
      id: `att-${Date.now()}`,
      studentId,
      conceptId: concept.id,
      inputMode,
      modalityUsed: effectiveModality,
      verdict,
      rawTranscriptOrBlocks: rawText,
      detectedValidPoints: detected.map((d) => `Accurately connected "${d}"`),
      wrongOrMissingPoints:
        verdict === "Correct"
          ? []
          : [
              isDontKnow
                ? "No explanation was provided yet—let's review the prerequisite lesson first."
                : `Missing core terms: ${missing.slice(0, 3).join(", ") || concept.title}`,
            ],
      missingKeywords: missing,
      prerequisiteLinks:
        verdict === "Correct"
          ? []
          : [
              {
                concept_id: concept.prerequisiteIds[0] || concept.id,
                title: concept.title,
                reason: "Review the visual chunks and try again.",
              },
            ],
      encouragingFeedback:
        verdict === "Correct"
          ? "Great job! Your explanation covers the core concept clearly."
          : "Thank you for giving an honest answer. Review the highlighted gaps below and try again!",
      milestoneUnlocked: verdict === "Correct" ? "Voice-to-Structure Builder" : "",
      structuredExamAnswer: {
        step1Define: `${concept.title}: ${concept.plainSummary}`,
        step2Mechanism: concept.visualBlocks[1]?.sentenceFragment ?? "Core mechanism",
        step3ExampleOrLink: concept.analogySummary,
        step4Conclusion: `This summarizes why ${concept.title} works reliably.`,
      },
      createdAt: "Just now",
    };

    setResult(attempt);
    onCompleteAttempt(attempt);
    setIsEvaluating(false);
  };

  const topicChoices = learnedConcepts.length > 0 ? learnedConcepts : [concept];

  const verdictStyle =
    result?.verdict === "Correct"
      ? "bg-[#DCE8D5] text-[#11221A] border-[#2F6B4F]"
      : result?.verdict === "Partially Correct"
      ? "bg-[#F3C853]/30 text-[#11221A] border-[#D99B26]"
      : "bg-[#FEE2E2] text-[#7F1D1D] border-[#DC2626]/40";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCE8D5] text-[#11221A] text-xs font-medium mb-2.5">
            <Sparkles className="w-3.5 h-3.5 text-[#2F6B4F]" />
            Mock Exam &amp; Exam Expression Bridge
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#11221A]">
            {concept.title}
            <span className="text-[#D97757]">.</span>
          </h2>
        </div>

        {/* Learned Topic Selector */}
        {onSelectConcept && topicChoices.length > 1 && (
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-[#5A6B61]">
              Topic:
            </label>
            <select
              value={concept.id}
              onChange={(e) => onSelectConcept(e.target.value)}
              className="rounded-full bg-white border border-[#E6E0D4] px-3.5 py-2 text-xs font-bold text-[#11221A]"
            >
              {topicChoices.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Active Topic & Evaluation Criteria Card */}
      <div className="rounded-3xl bg-[#F4EFE4] border border-[#E6E0D4] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-[#11221A] space-y-1">
          <p className="font-bold">
            Active Topic: {concept.title} ·{" "}
            <span className="text-[#2F6B4F]">Criteria: Core definition + mechanism + sequence</span>
          </p>
          <p className="text-[#5A6B61]">
            Honest feedback guaranteed—if something is missing or you say &ldquo;I don&apos;t know,&rdquo; we&apos;ll point you to the exact prerequisite to review.
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {[
            { id: "visual" as const, label: "Visual", icon: Eye },
            { id: "audio" as const, label: "Audio", icon: Headphones },
            { id: "text" as const, label: "Text", icon: FileText },
          ].map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setModality(m.id)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${
                  modality === m.id
                    ? "bg-[#13281F] border-[#13281F] text-[#F3C853]"
                    : "bg-white border-[#E6E0D4] text-[#5A6B61]"
                }`}
              >
                <Icon className="w-3 h-3" />
                {m.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mode Selector */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "voice" as const, label: "Voice / Text Brain-Dump", icon: Mic },
          { id: "blocks" as const, label: "Visual Block Sequencing", icon: Blocks },
          { id: "viva" as const, label: "Calm Viva Practice", icon: MessageSquareHeart },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                active
                  ? "bg-[#13281F] border-[#13281F] text-[#F3C853]"
                  : "bg-white border-[#E6E0D4] text-[#5A6B61] hover:text-[#11221A]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {isEvaluating ? (
        <MaterialLoader
          label="Checking your explanation honestly…"
          sublabel="Comparing against key concepts and preparing 4-step exam structure"
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Input Panel */}
          <div className="lg:col-span-6 rounded-3xl bg-white border border-[#E6E0D4] p-5 space-y-4">
            {mode === "voice" && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#2F6B4F]">
                    Speak or Type in Your Own Words
                  </p>
                  <select
                    value={voiceLang}
                    onChange={(e) => setVoiceLang(e.target.value as "en-IN" | "en-US")}
                    className="rounded-full bg-[#FBF8F1] border border-[#E6E0D4] px-3 py-1 text-[11px] font-semibold"
                    aria-label="Voice language"
                  >
                    <option value="en-IN">English / Hinglish (IN)</option>
                    <option value="en-US">English (US)</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleVoiceCapture}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold cursor-pointer transition-all ${
                      isListening
                        ? "bg-[#D97757] text-white animate-pulse"
                        : "bg-[#13281F] text-[#FBF8F1]"
                    }`}
                  >
                    {isListening ? (
                      <>
                        <MicOff className="w-3.5 h-3.5" /> Stop Listening
                      </>
                    ) : (
                      <>
                        <Mic className="w-3.5 h-3.5 text-[#F3C853]" /> Start Voice Capture
                      </>
                    )}
                  </button>
                  {brainDump && (
                    <button
                      type="button"
                      onClick={() => setBrainDump("")}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-full bg-[#FBF8F1] border border-[#E6E0D4] text-xs font-semibold text-[#5A6B61] cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" /> Clear
                    </button>
                  )}
                </div>

                <textarea
                  rows={5}
                  value={interimText ? `${brainDump} ${interimText}`.trim() : brainDump}
                  onChange={(e) => setBrainDump(e.target.value)}
                  placeholder={`Explain "${concept.title}" in your own words (or say "I don't know" if you want to review prerequisites)…`}
                  className="w-full rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] p-4 text-sm text-[#11221A]"
                />

                <button
                  type="button"
                  disabled={!brainDump.trim()}
                  onClick={() => evaluateTextInto4Step(brainDump, "voice-brain-dump")}
                  className="w-full py-3 rounded-full bg-[#2F6B4F] hover:bg-[#25573f] disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
                >
                  Check My Understanding →
                </button>
              </>
            )}

            {mode === "blocks" && (
              <>
                <p className="text-xs font-bold uppercase tracking-wider text-[#2F6B4F]">
                  Tap Concept Blocks in Order
                </p>
                <div className="space-y-2">
                  {concept.visualBlocks.map((blk) => {
                    const orderIdx = selectedBlockIds.indexOf(blk.id);
                    const picked = orderIdx !== -1;
                    return (
                      <button
                        key={blk.id}
                        type="button"
                        onClick={() =>
                          setSelectedBlockIds((prev) =>
                            prev.includes(blk.id)
                              ? prev.filter((id) => id !== blk.id)
                              : [...prev, blk.id]
                          )
                        }
                        className={`w-full text-left rounded-2xl border p-3.5 transition-all cursor-pointer flex items-center justify-between gap-3 ${
                          picked
                            ? "bg-[#DCE8D5] border-[#2F6B4F]"
                            : "bg-[#FBF8F1] border-[#E6E0D4] hover:border-[#2F6B4F]/50"
                        }`}
                      >
                        <div>
                          <span className="text-[10px] font-bold uppercase text-[#5A6B61]">
                            {blk.role}
                          </span>
                          <p className="text-sm font-bold text-[#11221A]">{blk.label}</p>
                        </div>
                        {picked && (
                          <span className="w-7 h-7 rounded-full bg-[#13281F] text-[#F3C853] text-xs font-extrabold flex items-center justify-center">
                            {orderIdx + 1}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  disabled={selectedBlockIds.length === 0}
                  onClick={() => {
                    const text = selectedBlockIds
                      .map((id) => concept.visualBlocks.find((b) => b.id === id)?.sentenceFragment)
                      .filter(Boolean)
                      .join(" ");
                    void evaluateTextInto4Step(text, "visual-blocks");
                  }}
                  className="w-full py-3 rounded-full bg-[#2F6B4F] disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
                >
                  Evaluate Sequence →
                </button>
              </>
            )}

            {mode === "viva" && (
              <>
                <p className="text-xs font-bold uppercase tracking-wider text-[#2F6B4F]">
                  Calm Viva Question
                </p>
                <p className="text-sm font-bold text-[#11221A] bg-[#FBF8F1] rounded-2xl p-4 border border-[#E6E0D4]">
                  {concept.vivaQuestion}
                </p>
                <button
                  type="button"
                  onClick={() => setShowVivaHint((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D99B26] cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  {showVivaHint ? "Hide Gentle Hint" : "Need a Gentle Hint?"}
                </button>
                {showVivaHint && (
                  <p className="text-xs text-[#5A6B61] bg-[#F4EFE4] rounded-xl p-3">
                    {concept.vivaHint}
                  </p>
                )}
                <textarea
                  rows={4}
                  value={vivaAnswer}
                  onChange={(e) => setVivaAnswer(e.target.value)}
                  placeholder="Write 1–3 calm sentences…"
                  className="w-full rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] p-4 text-sm"
                />
                <button
                  type="button"
                  disabled={!vivaAnswer.trim()}
                  onClick={() => evaluateTextInto4Step(vivaAnswer, "viva-sim")}
                  className="w-full py-3 rounded-full bg-[#2F6B4F] disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
                >
                  Check Viva Answer →
                </button>
              </>
            )}
          </div>

          {/* Right Honest Evaluation Panel */}
          <div className="lg:col-span-6 rounded-3xl bg-white border border-[#E6E0D4] p-5 space-y-4">
            {!result ? (
              <div className="text-center py-12 px-4">
                <Sparkles className="w-8 h-8 text-[#D99B26] mx-auto mb-2" />
                <p className="text-sm font-bold text-[#11221A]">
                  Your Honest Feedback &amp; 4-Step Exam Outline Appear Here
                </p>
                <p className="text-xs text-[#5A6B61] mt-1">
                  We celebrate what&apos;s accurate, clearly show what&apos;s missing, and link prerequisites if you need a quick refresher.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border text-xs font-extrabold ${verdictStyle}`}
                  >
                    {result.verdict === "Correct" ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5" />
                    )}
                    {result.verdict}
                  </span>
                  {result.milestoneUnlocked && (
                    <span className="text-[11px] font-bold text-[#2F6B4F]">
                      🏅 {result.milestoneUnlocked}
                    </span>
                  )}
                </div>

                {result.encouragingFeedback && (
                  <p className="text-xs text-[#11221A] bg-[#FBF8F1] border border-[#E6E0D4] rounded-2xl p-3.5 leading-relaxed">
                    {result.encouragingFeedback}
                  </p>
                )}

                {result.detectedValidPoints.length > 0 && (
                  <div className="rounded-2xl bg-[#EFF6EB] border border-[#CFE0C5] p-3.5 space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#2F6B4F]">
                      What You Got Right
                    </p>
                    <ul className="text-xs text-[#11221A] space-y-1 list-disc pl-4">
                      {result.detectedValidPoints.map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {result.wrongOrMissingPoints && result.wrongOrMissingPoints.length > 0 && (
                  <div className="rounded-2xl bg-[#FEF2F2] border border-[#FECACA] p-3.5 space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#B91C1C]">
                      What Was Wrong or Missing
                    </p>
                    <ul className="text-xs text-[#7F1D1D] space-y-1 list-disc pl-4">
                      {result.wrongOrMissingPoints.map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {result.prerequisiteLinks && result.prerequisiteLinks.length > 0 && (
                  <div className="rounded-2xl bg-[#F4EFE4] border border-[#E6E0D4] p-3.5 space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#D97757]">
                      Prerequisite Concepts to Relearn First
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {result.prerequisiteLinks.map((p) => (
                        <button
                          key={p.concept_id}
                          type="button"
                          onClick={() => onOpenPrerequisite?.(p.concept_id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E6E0D4] hover:border-[#2F6B4F] text-xs font-bold text-[#11221A] cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5 text-[#2F6B4F]" />
                          {p.title} →
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* 4-Step Exam Outline */}
                <div className="rounded-2xl bg-[#13281F] text-[#FBF8F1] p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#F3C853]">
                      4-Step Exam Answer Reference
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        const txt = [
                          `1. Definition: ${result.structuredExamAnswer.step1Define}`,
                          `2. Diagram Cue: ${result.structuredExamAnswer.step2Mechanism}`,
                          `3. Working Steps: ${result.structuredExamAnswer.step3ExampleOrLink}`,
                          `4. Conclusion: ${result.structuredExamAnswer.step4Conclusion}`,
                        ].join("\n");
                        void navigator.clipboard?.writeText(txt);
                        setCopiedAnswer(true);
                        setTimeout(() => setCopiedAnswer(false), 1800);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] text-[#F3C853] cursor-pointer"
                    >
                      {copiedAnswer ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      {copiedAnswer ? "Copied" : "Copy"}
                    </button>
                  </div>
                  <div className="text-xs space-y-1.5 text-[#D6DFD9]">
                    <p><strong className="text-white">1. Definition:</strong> {result.structuredExamAnswer.step1Define}</p>
                    <p><strong className="text-white">2. Diagram Cue:</strong> {result.structuredExamAnswer.step2Mechanism}</p>
                    <p><strong className="text-white">3. Working Steps:</strong> {result.structuredExamAnswer.step3ExampleOrLink}</p>
                    <p><strong className="text-white">4. Conclusion:</strong> {result.structuredExamAnswer.step4Conclusion}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
