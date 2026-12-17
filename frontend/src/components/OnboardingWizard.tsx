"use client";

import React, { useState } from "react";
import {
  Sparkles,
  GraduationCap,
  Calendar,
  Eye,
  Headphones,
  FileText,
  Upload,
  CheckCircle2,
  X,
} from "lucide-react";
import { OnboardingProfile } from "@/types/udl";
import { saveOnboarding, uploadSyllabusPdf } from "@/lib/api";
import { MaterialLoader } from "@/components/MaterialLoader";

interface OnboardingWizardProps {
  studentId: string;
  initialProfile?: OnboardingProfile | null;
  onComplete: (profile: OnboardingProfile) => void;
  onClose?: () => void;
}

export function OnboardingWizard({
  studentId,
  initialProfile,
  onComplete,
  onClose,
}: OnboardingWizardProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [displayName, setDisplayName] = useState<string>(
    initialProfile?.display_name || "Maya"
  );
  const [preset, setPreset] = useState<"maharashtra_ssc_10" | "custom">(
    "maharashtra_ssc_10"
  );
  const [customBoard, setCustomBoard] = useState<string>(
    "CBSE / Custom Study Track"
  );
  const [customTopicsText, setCustomTopicsText] = useState<string>(
    "Foundations, Core Mechanisms, Practice Applications"
  );
  const [examSubject, setExamSubject] = useState<string>(
    "Science & Technology Part 1"
  );
  const [examDate, setExamDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().slice(0, 10);
  });
  const [learningStyle, setLearningStyle] = useState<"visual" | "audio" | "text">(
    initialProfile?.learning_style || "visual"
  );
  const [dailyGoal, setDailyGoal] = useState<number>(
    initialProfile?.daily_goal_minutes || 30
  );
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const handleFinish = async () => {
    setIsSaving(true);
    setError("");
    try {
      const boardClass =
        preset === "maharashtra_ssc_10"
          ? "Maharashtra State Board Class 10 SSC"
          : customBoard.trim() || "Custom Syllabus";

      const profile = await saveOnboarding({
        student_id: studentId,
        display_name: displayName.trim() || "Learner",
        board_class: boardClass,
        preset,
        custom_topics: customTopicsText
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        exam_dates: examDate ? [{ subject: examSubject, date: examDate }] : [],
        learning_style: learningStyle,
        daily_goal_minutes: dailyGoal,
      });

      if (pdfFile) {
        const uploaded = await uploadSyllabusPdf({
          studentId,
          boardName: boardClass,
          file: pdfFile,
        });
        profile.syllabus = uploaded.syllabus;
      }

      onComplete(profile);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Could not save onboarding right now—using local setup."
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#11221A]/50 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-2xl rounded-3xl bg-[#FBF8F1] border border-[#E6E0D4] shadow-2xl overflow-hidden">
        <div className="bg-[#13281F] text-[#FBF8F1] px-6 py-5 flex items-center justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#F3C853]">
              <Sparkles className="w-3.5 h-3.5" />
              Calm Setup · Step {step} of 3
            </span>
            <h2 className="text-xl font-extrabold mt-0.5">
              Personalize Your Learning Path
            </h2>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close setup"
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-[#FBF8F1] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="p-6 space-y-5">
          {isSaving ? (
            <MaterialLoader
              label="Building your personalized syllabus & calendar…"
              sublabel={
                pdfFile
                  ? "Parsing your uploaded syllabus PDF into structured units & prerequisites"
                  : "Organizing subjects, prerequisites, and daily study goals"
              }
            />
          ) : (
            <>
              {step === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5A6B61] mb-1.5">
                      Your Name
                    </label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full rounded-2xl bg-white border border-[#E6E0D4] px-4 py-2.5 text-sm text-[#11221A]"
                      placeholder="Enter your first name"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5A6B61] mb-2">
                      Choose Your Class / Syllabus
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setPreset("maharashtra_ssc_10")}
                        className={`text-left rounded-2xl border p-4 transition-all cursor-pointer ${
                          preset === "maharashtra_ssc_10"
                            ? "bg-[#DCE8D5] border-[#2F6B4F] ring-2 ring-[#2F6B4F]/20"
                            : "bg-white border-[#E6E0D4] hover:border-[#2F6B4F]/50"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <GraduationCap className="w-5 h-5 text-[#2F6B4F]" />
                          {preset === "maharashtra_ssc_10" && (
                            <CheckCircle2 className="w-4 h-4 text-[#2F6B4F]" />
                          )}
                        </div>
                        <p className="text-sm font-bold text-[#11221A] mt-2">
                          Maharashtra State Board Class 10 SSC
                        </p>
                        <p className="text-xs text-[#5A6B61] mt-1">
                          Math 1 &amp; 2, Science 1 &amp; 2, History, Geography, English, Marathi
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPreset("custom")}
                        className={`text-left rounded-2xl border p-4 transition-all cursor-pointer ${
                          preset === "custom"
                            ? "bg-[#DCE8D5] border-[#2F6B4F] ring-2 ring-[#2F6B4F]/20"
                            : "bg-white border-[#E6E0D4] hover:border-[#2F6B4F]/50"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <Upload className="w-5 h-5 text-[#D97757]" />
                          {preset === "custom" && (
                            <CheckCircle2 className="w-4 h-4 text-[#2F6B4F]" />
                          )}
                        </div>
                        <p className="text-sm font-bold text-[#11221A] mt-2">
                          Custom Class or Syllabus PDF
                        </p>
                        <p className="text-xs text-[#5A6B61] mt-1">
                          Enter any board/domain or upload your own syllabus PDF
                        </p>
                      </button>
                    </div>
                  </div>

                  {preset === "custom" && (
                    <div className="rounded-2xl bg-white border border-[#E6E0D4] p-4 space-y-3">
                      <input
                        type="text"
                        value={customBoard}
                        onChange={(e) => setCustomBoard(e.target.value)}
                        placeholder="Class / Board / Course Name"
                        className="w-full rounded-xl bg-[#FBF8F1] border border-[#E6E0D4] px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        value={customTopicsText}
                        onChange={(e) => setCustomTopicsText(e.target.value)}
                        placeholder="Comma-separated topics (or upload PDF below)"
                        className="w-full rounded-xl bg-[#FBF8F1] border border-[#E6E0D4] px-3 py-2 text-sm"
                      />
                      <label className="flex items-center gap-2 text-xs font-semibold text-[#2F6B4F] cursor-pointer">
                        <Upload className="w-4 h-4" />
                        <span>
                          {pdfFile ? `Selected: ${pdfFile.name}` : "Optional: Upload Syllabus PDF"}
                        </span>
                        <input
                          type="file"
                          accept=".pdf,.txt"
                          className="hidden"
                          onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                        />
                      </label>
                    </div>
                  )}
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-[#2F6B4F]">
                    <Calendar className="w-4 h-4" />
                    <p className="text-xs font-bold uppercase tracking-wider">
                      Upcoming Exam Date &amp; Daily Target
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#5A6B61] mb-1">
                        Next Exam Subject
                      </label>
                      <input
                        type="text"
                        value={examSubject}
                        onChange={(e) => setExamSubject(e.target.value)}
                        className="w-full rounded-2xl bg-white border border-[#E6E0D4] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#5A6B61] mb-1">
                        Exam Date
                      </label>
                      <input
                        type="date"
                        value={examDate}
                        onChange={(e) => setExamDate(e.target.value)}
                        className="w-full rounded-2xl bg-white border border-[#E6E0D4] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#5A6B61] mb-2">
                      Daily Target Study Time: <strong>{dailyGoal} minutes</strong>
                    </label>
                    <input
                      type="range"
                      min={15}
                      max={120}
                      step={5}
                      value={dailyGoal}
                      onChange={(e) => setDailyGoal(Number(e.target.value))}
                      className="w-full accent-[#2F6B4F]"
                    />
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#2F6B4F]">
                    Optional Quick Learning-Style Check
                  </p>
                  <p className="text-sm text-[#5A6B61]">
                    How do new concepts click fastest for you? (Ryze still adapts automatically as you study.)
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      {
                        id: "visual" as const,
                        label: "Visual Models",
                        desc: "Diagrams, animations & color-coded chunks",
                        icon: Eye,
                      },
                      {
                        id: "audio" as const,
                        label: "Audio First",
                        desc: "Calm narration & spoken cues before reading",
                        icon: Headphones,
                      },
                      {
                        id: "text" as const,
                        label: "Guided Text",
                        desc: "Short spaced cards & step-by-step notes",
                        icon: FileText,
                      },
                    ].map((opt) => {
                      const Icon = opt.icon;
                      const active = learningStyle === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setLearningStyle(opt.id)}
                          className={`text-left rounded-2xl border p-4 cursor-pointer transition-all ${
                            active
                              ? "bg-[#13281F] border-[#13281F] text-[#FBF8F1]"
                              : "bg-white border-[#E6E0D4] text-[#11221A]"
                          }`}
                        >
                          <Icon
                            className={`w-5 h-5 mb-2 ${
                              active ? "text-[#F3C853]" : "text-[#2F6B4F]"
                            }`}
                          />
                          <p className="text-sm font-bold">{opt.label}</p>
                          <p
                            className={`text-xs mt-1 ${
                              active ? "text-[#D6DFD9]" : "text-[#5A6B61]"
                            }`}
                          >
                            {opt.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {error && (
                <p className="text-xs text-[#C2410C] bg-[#C2410C]/10 rounded-xl px-3 py-2">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-[#E6E0D4]">
                <button
                  type="button"
                  onClick={() => (step > 1 ? setStep((s) => (s - 1) as 1 | 2 | 3) : onClose?.())}
                  className="px-4 py-2 rounded-full text-xs font-semibold text-[#5A6B61] hover:text-[#11221A] cursor-pointer"
                >
                  {step > 1 ? "← Back" : "Skip for now"}
                </button>
                {step < 3 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3)}
                    className="px-6 py-2.5 rounded-full bg-[#13281F] text-[#FBF8F1] text-xs font-bold cursor-pointer"
                  >
                    Continue →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleFinish}
                    className="px-6 py-2.5 rounded-full bg-[#2F6B4F] text-white text-xs font-bold cursor-pointer"
                  >
                    Build My Learning Journey ✓
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
