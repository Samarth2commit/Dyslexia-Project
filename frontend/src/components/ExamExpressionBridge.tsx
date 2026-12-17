"use client";

import React, { useState } from "react";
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
} from "lucide-react";
import { ConceptNode, ExamPracticeAttempt } from "@/types/udl";
import { postExamEvaluate } from "@/lib/api";

interface ExamExpressionBridgeProps {
  concept: ConceptNode;
  studentId?: string;
  onCompleteAttempt: (attempt: ExamPracticeAttempt) => void;
}

type BridgeMode = "voice" | "blocks" | "viva";

export function ExamExpressionBridge({
  concept,
  studentId = "demo-visual",
  onCompleteAttempt,
}: ExamExpressionBridgeProps) {
  const [mode, setMode] = useState<BridgeMode>("voice");
  const [brainDump, setBrainDump] = useState<string>("");
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [selectedBlockIds, setSelectedBlockIds] = useState<string[]>([]);
  const [vivaAnswer, setVivaAnswer] = useState<string>("");
  const [showVivaHint, setShowVivaHint] = useState<boolean>(false);
  const [result, setResult] = useState<ExamPracticeAttempt | null>(null);
  const [copiedAnswer, setCopiedAnswer] = useState<boolean>(false);

  const startVoiceCapture = () => {
    if (typeof window === "undefined") return;
    const SpeechRec =
      (
        window as unknown as {
          SpeechRecognition?: new () => unknown;
          webkitSpeechRecognition?: new () => unknown;
        }
      ).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown })
        .webkitSpeechRecognition;

    if (!SpeechRec) {
      setBrainDump(
        `Basically in ${concept.title.toLowerCase()}, ${concept.plainSummary} It reminds me of: ${concept.analogySummary}`
      );
      return;
    }

    const recognition = new SpeechRec() as {
      lang: string;
      interimResults: boolean;
      onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: () => void;
      onend: () => void;
      start: () => void;
    };
    recognition.lang = "en-US";
    recognition.interimResults = false;
    setIsListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? "";
      setBrainDump((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const evaluateTextInto4Step = async (
    rawText: string,
    inputMode: ExamPracticeAttempt["inputMode"]
  ) => {
    setIsEvaluating(true);
    const orderedBlockLabels = selectedBlockIds
      .map((id) => concept.visualBlocks.find((b) => b.id === id)?.label)
      .filter((x): x is string => Boolean(x));

    try {
      const apiRes = await postExamEvaluate({
        student_id: studentId,
        concept_id: concept.id,
        transcript: rawText,
        ordered_blocks: orderedBlockLabels,
        input_mode:
          inputMode === "visual-blocks"
            ? "blocks"
            : orderedBlockLabels.length > 0
            ? "mixed"
            : "voice",
      });

      const attempt: ExamPracticeAttempt = {
        id: `att-${Date.now()}`,
        studentId,
        conceptId: concept.id,
        inputMode,
        rawTranscriptOrBlocks: rawText,
        detectedValidPoints: apiRes.what_you_got_right,
        missingKeywords: apiRes.gentle_missing_keywords,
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
      // Offline fallback to local deterministic evaluator
    }

    const lower = rawText.toLowerCase();
    const detected = concept.expectedKeywords.filter((kw) =>
      lower.includes(kw.toLowerCase())
    );
    const missing = concept.expectedKeywords.filter(
      (kw) => !lower.includes(kw.toLowerCase())
    );

    const blocks = concept.visualBlocks;
    const attempt: ExamPracticeAttempt = {
      id: `att-${Date.now()}`,
      studentId,
      conceptId: concept.id,
      inputMode,
      rawTranscriptOrBlocks: rawText,
      detectedValidPoints:
        detected.length > 0
          ? detected.map((d) => `Accurately connected "${d}"`)
          : ["Captured the core cause-and-effect idea in plain words"],
      missingKeywords: missing,
      structuredExamAnswer: {
        step1Define: blocks[0]?.sentenceFragment ?? concept.plainSummary,
        step2Mechanism: blocks[1]?.sentenceFragment ?? "",
        step3ExampleOrLink: blocks[2]?.sentenceFragment ?? "",
        step4Conclusion: blocks[3]?.sentenceFragment ?? "",
      },
      createdAt: "Just now",
    };

    setResult(attempt);
    onCompleteAttempt(attempt);
    setIsEvaluating(false);
  };

  const toggleBlock = (id: string) => {
    setSelectedBlockIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const assembledSentence = selectedBlockIds
    .map((id) => concept.visualBlocks.find((b) => b.id === id)?.sentenceFragment)
    .filter(Boolean)
    .join(" ");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCE8D5] text-[#11221A] text-xs font-medium mb-2.5">
            <Sparkles className="w-3.5 h-3.5 text-[#2F6B4F]" />
            Exam Expression Bridge
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#11221A]">
            {concept.title} — Exam Bridge
            <span className="text-[#D97757]">.</span>
          </h2>
        </div>

        {/* Mode Switcher */}
        <div className="inline-flex rounded-full bg-white border border-[#E6E0D4] p-1">
          {[
            { id: "voice" as const, label: "Voice Brain-Dump", icon: Mic },
            { id: "blocks" as const, label: "Visual Block Builder", icon: Blocks },
            { id: "viva" as const, label: "Calm Viva Sim", icon: MessageSquareHeart },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setMode(tab.id);
                  setResult(null);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  mode === tab.id
                    ? "bg-[#13281F] text-[#FBF8F1]"
                    : "text-[#5A6B61] hover:text-[#11221A]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Prompt Card */}
      <div className="rounded-3xl bg-gradient-to-br from-[#13281F] to-[#1B362A] text-[#FBF8F1] p-5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#F3C853] mb-1">
          Practice Prompt (Untimed)
        </p>
        <p className="text-sm sm:text-base font-medium leading-relaxed">
          {concept.examPrompt}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Input Workspace */}
        <div className="lg:col-span-6 rounded-3xl bg-white border border-[#E6E0D4] p-6 space-y-4 shadow-[0_2px_12px_rgba(17,34,26,0.03)]">
          {mode === "voice" && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#5A6B61]">
                  Speak or type messy thoughts—spelling &amp; grammar don&apos;t matter here.
                </span>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setBrainDump(
                        `First, ${concept.title.toLowerCase()} starts when... Next, ... Finally, the outcome is...`
                      )
                    }
                    className="text-[11px] font-semibold text-[#D97757] hover:underline cursor-pointer"
                  >
                    AI Sentence Starter
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setBrainDump(
                        `In ${concept.title.toLowerCase()}, ${concept.plainSummary} Key parts include ${concept.expectedKeywords.slice(0, 3).join(", ")}.`
                      )
                    }
                    className="text-[11px] font-semibold text-[#2F6B4F] hover:underline cursor-pointer"
                  >
                    Fill Sample Thought
                  </button>
                </div>
              </div>

              <textarea
                rows={5}
                value={brainDump}
                onChange={(e) => setBrainDump(e.target.value)}
                placeholder="Tap the mic and explain it like you're telling a friend..."
                className="w-full rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] p-4 text-sm text-[#11221A] placeholder-[#8B9890] focus:outline-none focus:border-[#2F6B4F] leading-relaxed"
              />

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={startVoiceCapture}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    isListening
                      ? "bg-[#D97757]/15 border-[#D97757] text-[#B45309]"
                      : "bg-[#FBF8F1] border-[#E6E0D4] text-[#11221A] hover:bg-[#F4EFE4]"
                  }`}
                >
                  {isListening ? (
                    <>
                      <MicOff className="w-3.5 h-3.5" />
                      Listening...
                    </>
                  ) : (
                    <>
                      <Mic className="w-3.5 h-3.5 text-[#D97757]" />
                      Record Voice Brain-Dump
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={!brainDump.trim() || isEvaluating}
                  onClick={() => evaluateTextInto4Step(brainDump, "voice-brain-dump")}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#13281F] hover:bg-[#1B362A] disabled:opacity-40 text-[#FBF8F1] text-xs font-bold transition-colors cursor-pointer"
                >
                  {isEvaluating ? "Structuring..." : "Structure into 4-Step Answer"}
                </button>
              </div>
            </>
          )}

          {mode === "blocks" && (
            <>
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#5A6B61]">
                  Tap blocks in order to assemble a crisp exam paragraph:
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedBlockIds(concept.visualBlocks.map((b) => b.id))
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#2F6B4F] hover:underline cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" />
                    AI Suggest Order
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedBlockIds([])}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#5A6B61] hover:text-[#11221A] cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Reset
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {concept.visualBlocks.map((block) => {
                  const orderIdx = selectedBlockIds.indexOf(block.id);
                  const isPicked = orderIdx !== -1;
                  return (
                    <button
                      key={block.id}
                      type="button"
                      onClick={() => toggleBlock(block.id)}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        isPicked
                          ? "bg-[#13281F] border-[#13281F] text-[#FBF8F1]"
                          : "bg-[#FBF8F1] border-[#E6E0D4] text-[#5A6B61] hover:border-[#2F6B4F]/50"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider ${
                            isPicked ? "text-[#F3C853]" : "text-[#2F6B4F]"
                          }`}
                        >
                          {block.role}
                        </span>
                        {isPicked && (
                          <span className="w-5 h-5 rounded-full bg-[#F3C853] text-[#11221A] text-[10px] font-bold flex items-center justify-center">
                            {orderIdx + 1}
                          </span>
                        )}
                      </div>
                      <p
                        className={`text-xs font-bold ${
                          isPicked ? "text-[#FBF8F1]" : "text-[#11221A]"
                        }`}
                      >
                        {block.label}
                      </p>
                      <p
                        className={`text-[11px] mt-1 line-clamp-2 ${
                          isPicked ? "text-[#B8C7BE]" : "text-[#5A6B61]"
                        }`}
                      >
                        {block.sentenceFragment}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] p-4 min-h-[76px]">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#5A6B61] mb-1">
                  Assembled Sentence Preview
                </p>
                <p className="text-sm text-[#11221A] leading-relaxed">
                  {assembledSentence || "Tap blocks above to build your answer..."}
                </p>
              </div>

              <button
                type="button"
                disabled={selectedBlockIds.length === 0}
                onClick={() => evaluateTextInto4Step(assembledSentence, "visual-blocks")}
                className="w-full py-3 px-4 rounded-full bg-[#13281F] hover:bg-[#1B362A] disabled:opacity-40 text-[#FBF8F1] text-xs font-bold transition-colors cursor-pointer"
              >
                Check Block Sequence &amp; Generate Outline
              </button>
            </>
          )}

          {mode === "viva" && (
            <>
              <div className="rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] p-4 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#D97757]">
                  Low-Pressure Viva Question
                </p>
                <p className="text-sm font-medium text-[#11221A] leading-relaxed">
                  {concept.vivaQuestion}
                </p>
                <button
                  type="button"
                  onClick={() => setShowVivaHint((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2F6B4F] hover:underline pt-1 cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  {showVivaHint ? "Hide Gentle Hint" : "Need a Gentle Hint?"}
                </button>
                {showVivaHint && (
                  <p className="text-xs text-[#5A6B61] bg-white rounded-xl p-3 border border-[#E6E0D4]">
                    {concept.vivaHint}
                  </p>
                )}
              </div>

              <textarea
                rows={4}
                value={vivaAnswer}
                onChange={(e) => setVivaAnswer(e.target.value)}
                placeholder="Answer calmly in 1-2 short sentences..."
                className="w-full rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] p-4 text-sm text-[#11221A] placeholder-[#8B9890] focus:outline-none focus:border-[#2F6B4F]"
              />

              <button
                type="button"
                disabled={!vivaAnswer.trim()}
                onClick={() => evaluateTextInto4Step(vivaAnswer, "viva-sim")}
                className="w-full py-3 px-4 rounded-full bg-[#13281F] hover:bg-[#1B362A] disabled:opacity-40 text-[#FBF8F1] text-xs font-bold transition-colors cursor-pointer"
              >
                Get &ldquo;What You Got Right&rdquo; Feedback
              </button>
            </>
          )}
        </div>

        {/* Right: "What You Got Right" + 4-Step Exam Output */}
        <div className="lg:col-span-6 rounded-3xl bg-white border border-[#E6E0D4] p-6 shadow-[0_2px_12px_rgba(17,34,26,0.03)]">
          {result ? (
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#DCE8D5]/70 border border-[#B8CFA9] p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#11221A]">
                  <CheckCircle2 className="w-4 h-4 text-[#2F6B4F]" />
                  What You Got Right
                </div>
                <ul className="space-y-1.5">
                  {result.detectedValidPoints.map((pt, i) => (
                    <li
                      key={i}
                      className="text-xs sm:text-sm text-[#11221A] flex items-start gap-2"
                    >
                      <span className="text-[#2F6B4F] font-bold mt-0.5">•</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
                {result.missingKeywords.length > 0 && (
                  <p className="text-xs text-[#5A6B61] pt-1">
                    <span className="text-[#B7791F] font-bold">
                      Bonus keywords to sprinkle in:{" "}
                    </span>
                    {result.missingKeywords.join(", ")}
                  </p>
                )}
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#5A6B61]">
                    Your 4-Step Exam-Ready Outline
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const full = [
                        result.structuredExamAnswer.step1Define,
                        result.structuredExamAnswer.step2Mechanism,
                        result.structuredExamAnswer.step3ExampleOrLink,
                        result.structuredExamAnswer.step4Conclusion,
                      ]
                        .filter(Boolean)
                        .join(" ");
                      void navigator.clipboard?.writeText(full);
                      setCopiedAnswer(true);
                      window.setTimeout(() => setCopiedAnswer(false), 2000);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FBF8F1] border border-[#E6E0D4] text-[11px] font-semibold text-[#11221A] hover:bg-[#DCE8D5] cursor-pointer"
                  >
                    {copiedAnswer ? (
                      <>
                        <Check className="w-3 h-3 text-[#2F6B4F]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        Copy Answer
                      </>
                    )}
                  </button>
                </div>
                {[
                  {
                    step: "1. Define / Trigger",
                    text: result.structuredExamAnswer.step1Define,
                  },
                  {
                    step: "2. Core Process",
                    text: result.structuredExamAnswer.step2Mechanism,
                  },
                  {
                    step: "3. Mechanism / Link",
                    text: result.structuredExamAnswer.step3ExampleOrLink,
                  },
                  {
                    step: "4. Outcome",
                    text: result.structuredExamAnswer.step4Conclusion,
                  },
                ].map((row) => (
                  <div
                    key={row.step}
                    className="rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] p-3.5"
                  >
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#2F6B4F] mb-0.5">
                      {row.step}
                    </p>
                    <p className="text-xs sm:text-sm text-[#11221A] leading-relaxed">
                      {row.text}
                    </p>
                  </div>
                ))}
              </div>
              {result.encouragingFeedback && (
                <p className="text-xs text-[#2F6B4F] font-medium pt-1">
                  {result.encouragingFeedback}
                  {result.milestoneUnlocked && (
                    <span className="ml-2 inline-flex px-2 py-0.5 rounded-full bg-[#F3C853]/30 text-[#11221A] text-[10px] font-bold">
                      Badge: {result.milestoneUnlocked}
                    </span>
                  )}
                </p>
              )}
            </div>
          ) : (
            <div className="text-center py-12 px-4">
              <p className="text-sm font-bold text-[#11221A] mb-1.5">
                Your structured exam outline appears here
              </p>
              <p className="text-xs text-[#5A6B61] leading-relaxed max-w-sm mx-auto">
                We highlight what you already understand first, then organize your thoughts into a clean 4-step exam answer—never penalizing spelling or pauses.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
