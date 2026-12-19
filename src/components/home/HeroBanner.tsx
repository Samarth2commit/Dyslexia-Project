"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useDemoTour } from "@/context/DemoContext";

interface HeroBannerProps {
  algebraProgress: number;
  nextLesson?: {
    title: string;
    subjectLabel: string;
    timeSlot: string;
    href: string;
    progressPct: number;
  };
}

export function HeroBanner({ algebraProgress, nextLesson }: HeroBannerProps) {
  const demo = useDemoTour();
  const highlightHero = Boolean(demo?.isActive && demo.currentStep === 1);
  const title = nextLesson?.title ?? "Linear Equations in Two Variables";
  const subjectLabel = nextLesson?.subjectLabel ?? "Algebra (Part 1)";
  const timeSlot = nextLesson?.timeSlot ?? "9:00 AM - 10:00 AM";
  const href = nextLesson?.href ?? "/study/algebra/alg-1";
  const progressPct = nextLesson?.progressPct ?? algebraProgress;
  return (
    <div className="space-y-3.5">
      <section
        id="hero-up-next-card"
        data-demo="hero-card"
        aria-label="Up next study session"
        className={`hero-banner-surface relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#F7DEC0] via-[#F2CCA4] to-[#ECB88A] p-6 sm:p-7 shadow-[0_4px_20px_rgba(0,0,0,0.04)] border border-[#E2BA90]/60 transition-all ${
          highlightHero ? "ring-2 ring-[var(--accent-primary)] ring-offset-2" : ""
        }`}
      >
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="flex-1 max-w-xl space-y-4">
            {/* Status Badge + Time */}
            <div className="flex flex-wrap items-center gap-2.5 text-sm font-medium text-[var(--text-secondary)]">
              <span className="inline-flex items-center rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-bold tracking-wide text-[var(--accent-soft-text)]">
                UP NEXT
              </span>
              <span className="font-medium text-[var(--text-primary)]">
                {timeSlot}
              </span>
            </div>

            {/* Headline */}
            <h2 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[var(--text-primary)] leading-[1.25]">
              {title}
            </h2>

            {/* Subject Badge + Visual Progress Bar */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center rounded-full bg-[var(--bg-surface-elevated)] px-3.5 py-1.5 text-xs font-bold text-[var(--text-primary)] border border-[var(--border-subtle)]">
                {subjectLabel}
              </span>
              <div data-demo="hero-progress" className="flex-1 min-w-[160px] max-w-xs flex items-center gap-2.5">
                <div
                  role="progressbar"
                  aria-valuenow={progressPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Chapter progress"
                  className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)]"
                >
                  <div
                    className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300"
                    style={{ width: `${Math.max(4, progressPct)}%` }}
                  />
                </div>
                <span className="inline-flex items-center rounded-full bg-[var(--bg-surface-elevated)] px-2.5 py-0.5 text-xs font-extrabold text-[var(--text-primary)] border border-[var(--border-subtle)]">
                  {progressPct}%
                </span>
              </div>
            </div>

            {/* Primary CTA */}
            <div className="pt-1">
              <Link
                href={href}
                data-demo="hero-start-studying"
                className="group inline-flex items-center gap-3 rounded-full bg-[var(--accent-primary)] pl-5 pr-2 py-2 text-sm font-semibold text-white shadow-sm transition-all duration-200 ease-out hover:opacity-95"
              >
                <span>Start studying</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[var(--accent-text)] transition-transform duration-200 group-hover:translate-x-0.5">
                  <ChevronRight className="h-4 w-4" strokeWidth={2.5} />
                </span>
              </Link>
            </div>
          </div>

        {/* Minimal Geometric Study Illustration */}
        <div
          aria-hidden="true"
          className="hidden sm:flex items-center justify-center lg:pr-2"
        >
          <svg
            width="180"
            height="170"
            viewBox="0 0 180 170"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="drop-shadow-[0_14px_24px_rgba(180,105,55,0.22)]"
          >
            {/* Soft rotated calculator/notebook body */}
            <g transform="rotate(8 90 85)">
              <rect
                x="28"
                y="14"
                width="120"
                height="144"
                rx="22"
                fill="#E89E65"
              />
              <rect
                x="32"
                y="10"
                width="120"
                height="144"
                rx="22"
                fill="#F5B37E"
              />
              {/* Display screen */}
              <rect
                x="46"
                y="24"
                width="92"
                height="30"
                rx="8"
                fill="#D6E0CA"
              />
              <rect
                x="54"
                y="34"
                width="44"
                height="5"
                rx="2.5"
                fill="#7B8B70"
                opacity="0.7"
              />
              <rect
                x="110"
                y="34"
                width="18"
                height="5"
                rx="2.5"
                fill="#7B8B70"
                opacity="0.5"
              />

              {/* Top accent keys */}
              <rect x="46" y="64" width="26" height="10" rx="5" fill="#D97B48" />
              <rect x="79" y="64" width="26" height="10" rx="5" fill="#D97B48" />
              <rect x="112" y="64" width="26" height="10" rx="5" fill="#FF8C69" />

              {/* Keypad grid */}
              <rect x="46" y="82" width="19" height="14" rx="5" fill="#3F3A36" />
              <rect x="70" y="82" width="19" height="14" rx="5" fill="#3F3A36" />
              <rect x="94" y="82" width="19" height="14" rx="5" fill="#3F3A36" />
              <rect x="118" y="82" width="20" height="14" rx="5" fill="#A0623A" />

              <rect x="46" y="102" width="19" height="14" rx="5" fill="#3F3A36" />
              <rect x="70" y="102" width="19" height="14" rx="5" fill="#3F3A36" />
              <rect x="94" y="102" width="19" height="14" rx="5" fill="#3F3A36" />
              <rect x="118" y="102" width="20" height="14" rx="5" fill="#A0623A" />

              <rect x="46" y="122" width="19" height="14" rx="5" fill="#3F3A36" />
              <rect x="70" y="122" width="19" height="14" rx="5" fill="#3F3A36" />
              <rect x="94" y="122" width="19" height="14" rx="5" fill="#3F3A36" />
              <rect x="118" y="122" width="20" height="14" rx="5" fill="#FF8C69" />
            </g>
          </svg>
        </div>
      </div>
      </section>
    </div>
  );
}
