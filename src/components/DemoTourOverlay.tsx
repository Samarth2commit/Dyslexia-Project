"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Sparkles, X } from "lucide-react";
import { useDemoTour } from "@/context/DemoContext";

export function DemoTourOverlay() {
  const demo = useDemoTour();
  if (!demo || !demo.isActive) return null;

  const {
    currentStep,
    totalSteps,
    stepConfig,
    nextStep,
    prevStep,
    goToStep,
    endDemo,
    applyCalmSagePreview,
    triggerSparkyDemoQuestion,
  } = demo;

  const progressPct = Math.round(((currentStep + 1) / totalSteps) * 100);
  const isLast = currentStep === totalSteps - 1;

  return (
    <aside
      role="region"
      aria-label="Guided Live Demo Walkthrough"
      data-testid="demo-tour-bar"
      className="fixed bottom-5 max-sm:bottom-20 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-1.5rem)] max-w-[640px] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md shadow-lg text-[var(--text-primary)]">
        {/* Thin Progress Bar */}
        <div className="h-1 w-full bg-[var(--border-subtle)]">
          <div
            style={{ width: `${progressPct}%` }}
            className="h-full bg-[var(--accent-primary)] transition-all duration-300"
          />
        </div>

        <div className="p-4 space-y-3">
          {/* Header: Step Title + Exit */}
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <h2 className="text-sm font-extrabold text-[var(--accent-text)] tracking-tight">
                {stepConfig.title}
              </h2>
              <p className="text-xs sm:text-[13px] font-medium text-[var(--text-primary)] leading-relaxed">
                {stepConfig.caption}
              </p>
            </div>
            <button
              type="button"
              onClick={() => endDemo(true)}
              aria-label="Exit Guided Demo"
              className="shrink-0 flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Optional Contextual Action Row */}
          {(currentStep === 0 || currentStep === 3 || currentStep === 6) && (
            <div className="flex flex-wrap items-center gap-2">
              {currentStep === 0 && (
                <button
                  type="button"
                  onClick={applyCalmSagePreview}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-bold text-[var(--accent-soft-text)] hover:opacity-90 transition-opacity"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Apply Calm Sage + Dyslexia Mode</span>
                </button>
              )}
              {currentStep === 3 && (
                <button
                  type="button"
                  onClick={triggerSparkyDemoQuestion}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-bold text-[var(--accent-soft-text)] hover:opacity-90 transition-opacity"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Ask Demo Question</span>
                </button>
              )}
              {currentStep === 6 && (
                <Link
                  href="/planner"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-bold text-[var(--accent-soft-text)] hover:opacity-90 transition-opacity"
                >
                  <span>Open Planner →</span>
                </Link>
              )}
            </div>
          )}

          {/* Footer: Back, Clickable Step Dots, Next / Finish */}
          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={prevStep}
              disabled={currentStep === 0}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] disabled:opacity-40 hover:border-[var(--accent-primary)] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back</span>
            </button>

            <div className="flex items-center gap-1.5" role="tablist" aria-label="Demo steps">
              {Array.from({ length: totalSteps }).map((_, idx) => {
                const active = idx === currentStep;
                return (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Go to step ${idx + 1}`}
                    onClick={() => goToStep(idx)}
                    className={`h-2 rounded-full transition-all ${
                      active
                        ? "w-5 bg-[var(--accent-primary)]"
                        : "w-2 bg-[var(--border-subtle)] hover:bg-[var(--text-secondary)]"
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={nextStep}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-primary)] px-4 py-1.5 text-xs font-extrabold text-[var(--accent-on-primary)] hover:opacity-95 transition-opacity"
            >
              {isLast ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Finish Demo</span>
                </>
              ) : (
                <>
                  <span>Next</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
