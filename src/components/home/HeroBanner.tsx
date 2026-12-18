"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface HeroBannerProps {
  algebraProgress: number;
}

export function HeroBanner({ algebraProgress }: HeroBannerProps) {
  return (
    <section
      aria-label="Up next study session"
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#FFE7CB] via-[#FFD9B3] to-[#FFCA9B] p-6 sm:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)]"
    >
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="max-w-xl space-y-5">
          {/* Status Badge + Time */}
          <div className="flex flex-wrap items-center gap-3 text-sm font-medium text-[#4B5563]">
            <span className="inline-flex items-center rounded-full bg-[#E6F8E8] px-3 py-1 text-xs font-bold tracking-wide text-[#237A4B]">
              UP NEXT
            </span>
            <span className="text-[#374151] font-medium">
              • &nbsp;9:00 AM - 10:00 AM
            </span>
          </div>

          {/* Headline */}
          <h2 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#111827] leading-[1.25]">
            Linear Equations in Two Variables
          </h2>

          {/* Metadata Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-white/45 backdrop-blur-xs px-4 py-2.5">
              <p className="text-xs font-medium text-[#6B7280]">Subject</p>
              <p className="text-sm font-semibold text-[#111827]">
                Algebra (Part 1)
              </p>
            </div>
            <div className="rounded-2xl bg-white/45 backdrop-blur-xs px-4 py-2.5">
              <p className="text-xs font-medium text-[#6B7280]">Grade</p>
              <p className="text-sm font-semibold text-[#111827]">10th SSC</p>
            </div>
            <div className="rounded-2xl bg-white/45 backdrop-blur-xs px-4 py-2.5">
              <p className="text-xs font-medium text-[#6B7280]">Progress</p>
              <p className="text-sm font-semibold text-[#111827]">
                {algebraProgress}% complete
              </p>
            </div>
          </div>

          {/* White Pill CTA with Circular Coral Arrow */}
          <div className="pt-1">
            <Link
              href="/study?subject=algebra"
              className="group inline-flex items-center gap-3 rounded-full bg-[#FF8C69] pl-5 pr-2 py-2 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(255,140,105,0.35)] transition-all duration-200 ease-out hover:bg-[#F57C57] hover:shadow-[0_8px_20px_rgba(255,140,105,0.45)]"
            >
              <span>Start studying</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#FF8C69] transition-transform duration-200 group-hover:translate-x-0.5">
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
  );
}
