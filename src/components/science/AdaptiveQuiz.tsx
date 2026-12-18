"use client";

import { useState } from "react";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react";
import {
  QuizQuestion,
  ScienceTopic,
  TRICKY_WORDS,
} from "@/data/science1-data";
import { useSparkyCompanion } from "@/components/companion/CompanionProvider";

interface AdaptiveQuizProps {
  chapterId: string;
  questions: QuizQuestion[];
  topics: ScienceTopic[];
  onSaveResult: (
    chapterId: string,
    score: number,
    total: number,
    wrongTopicIds: string[]
  ) => void;
  onReviseTopic: (topicId: string, trickyWords: string[]) => void;
}

export function AdaptiveQuiz({
  chapterId,
  questions,
  topics,
  onSaveResult,
  onReviseTopic,
}: AdaptiveQuizProps) {
  const sparky = useSparkyCompanion();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  if (questions.length === 0) {
    return (
      <div className="rounded-3xl bg-white p-6 text-center text-sm text-[#6B7280]">
        Quiz questions for this chapter are being added soon.
      </div>
    );
  }

  const allAnswered = questions.every((q) => answers[q.id] !== undefined);

  const handleSubmit = () => {
    const wrongTopicIds: string[] = [];
    let score = 0;

    for (const q of questions) {
      if (answers[q.id] === q.correctIndex) {
        score += 1;
      } else {
        wrongTopicIds.push(q.topicId);
      }
    }

    setSubmitted(true);
    onSaveResult(chapterId, score, questions.length, wrongTopicIds);
  };

  const handleRetry = () => {
    setAnswers({});
    setSubmitted(false);
  };

  const score = questions.filter((q) => answers[q.id] === q.correctIndex).length;
  const wrongQuestions = questions.filter(
    (q) => answers[q.id] !== q.correctIndex
  );

  return (
    <div className="space-y-5">
      {!submitted ? (
        <>
          {questions.map((q, qIdx) => (
            <div
              key={q.id}
              className="rounded-3xl bg-white border border-[#F0E8E0] p-5 space-y-3 shadow-[0_2px_12px_rgba(0,0,0,0.02)]"
            >
              <p className="text-sm sm:text-base font-bold text-[#111827] leading-snug">
                Q{qIdx + 1}. {q.question}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt, optIdx) => {
                  const isSelected = answers[q.id] === optIdx;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                      }
                      className={`text-left rounded-2xl border px-4 py-3 text-sm font-medium transition-all ${
                        isSelected
                          ? "border-[#FF8C69] bg-[#FFF2EC] text-[#111827] font-bold"
                          : "border-[#ECE4DA] bg-[#FAF8F5] text-[#374151] hover:bg-white"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <button
            type="button"
            disabled={!allAnswered}
            onClick={handleSubmit}
            className="w-full rounded-full bg-[#111827] px-6 py-3.5 text-sm font-bold text-white shadow-sm disabled:opacity-40 hover:bg-[#374151] transition-colors"
          >
            {allAnswered
              ? "Check My Answers"
              : `Answer all ${questions.length} questions to submit`}
          </button>
        </>
      ) : (
        <div className="space-y-5">
          {/* Encouraging Score Banner */}
          <div className="rounded-3xl bg-gradient-to-br from-[#E6F8F5] to-[#DCEEFB] p-6 text-center space-y-2">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#2E8B57] shadow-xs">
              <Award className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold text-[#111827]">
              You scored {score} out of {questions.length}!
            </h3>
            <p className="text-sm font-medium text-[#374151]">
              {score === questions.length
                ? "Fantastic work! You mastered every concept in this chapter."
                : "Great effort! Every mistake is just a clue showing which topic to revise quickly."}
            </p>
          </div>

          {/* Wrong Answer Smart Revision Cards */}
          {wrongQuestions.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#B91C1C]">
                Topics to Revise ({wrongQuestions.length})
              </h4>
              {wrongQuestions.map((q) => {
                const topic = topics.find((t) => t.id === q.topicId);
                return (
                  <div
                    key={q.id}
                    className="rounded-3xl bg-white border border-[#FECACA] p-5 space-y-3"
                  >
                    <div className="flex items-start gap-2.5">
                      <XCircle className="h-5 w-5 shrink-0 text-[#DC2626] mt-0.5" />
                      <div>
                        <p className="text-sm font-bold text-[#111827]">
                          {q.question}
                        </p>
                        <p className="mt-1 text-sm font-medium text-[#374151]">
                          {q.explanation}
                        </p>
                        {q.trickyWords.length > 0 && (
                          <p className="mt-1 text-xs font-semibold text-[#92400E]">
                            Key words:{" "}
                            {q.trickyWords
                              .map((k) => TRICKY_WORDS[k]?.word || k)
                              .join(", ")}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {topic && (
                        <button
                          type="button"
                          onClick={() => onReviseTopic(topic.id, q.trickyWords)}
                          className="inline-flex items-center gap-2 rounded-full bg-[#FF8C69] px-4 py-2 text-xs font-bold text-white hover:bg-[#F57C57] transition-colors"
                        >
                          <span>Revise &ldquo;{topic.title}&rdquo;</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {sparky && (
                        <button
                          type="button"
                          onClick={() =>
                            sparky.openWithPrompt(
                              `I got this quiz question wrong, please explain it simply: "${q.question}"`,
                              "encouraging"
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] border border-[#F59E0B]/40 px-4 py-2 text-xs font-bold text-[#92400E] hover:bg-[#FDE68A] transition-colors"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>Ask Sparky</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Correct Answers Summary */}
          {score > 0 && (
            <div className="rounded-2xl bg-[#F4FBF7] border border-[#D1FAE5] p-4 flex items-center gap-2.5 text-sm font-semibold text-[#065F46]">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>{score} question(s) answered accurately on the first try!</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-2 rounded-full bg-white border border-[#E5DDD5] px-5 py-2.5 text-sm font-bold text-[#111827] hover:bg-[#FAF8F5] transition-colors"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Retake Quiz</span>
          </button>
        </div>
      )}
    </div>
  );
}
