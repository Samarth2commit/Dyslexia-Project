"use client";

import Link from "next/link";
import { AlertTriangle, ArrowUpRight, CalendarDays, Clock, FileCheck2 } from "lucide-react";

interface StatCardConfig {
  id: string;
  href: string;
  value: number;
  label: string;
  actionHint: string;
  bgColor: string;
  iconColor: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

const STAT_CARDS: StatCardConfig[] = [
  {
    id: "due-today",
    href: "/calendar",
    value: 3,
    label: "Topics due today",
    actionHint: "Open Calendar",
    bgColor: "#F5D0D2",
    iconColor: "#C84B4B",
    icon: AlertTriangle,
  },
  {
    id: "to-revise",
    href: "/rescue",
    value: 8,
    label: "Chapters to revise",
    actionHint: "Rescue Plan",
    bgColor: "#C9E8D6",
    iconColor: "#26734D",
    icon: FileCheck2,
  },
  {
    id: "free-slots",
    href: "/focus",
    value: 2,
    label: "Free focus slots",
    actionHint: "Start Focus",
    bgColor: "#DFD7F4",
    iconColor: "#6346CC",
    icon: Clock,
  },
  {
    id: "active-subjects",
    href: "/study",
    value: 6,
    label: "SSC subjects active",
    actionHint: "Browse Subjects",
    bgColor: "#F6DFC4",
    iconColor: "#C96D24",
    icon: CalendarDays,
  },
];

export function StatCards() {
  return (
    <section
      aria-label="Daily study overview"
      className="grid grid-cols-2 lg:grid-cols-4 gap-4"
    >
      {STAT_CARDS.map((card) => {
        const Icon = card.icon;
        return (
          <Link
            key={card.id}
            href={card.href}
            style={{ backgroundColor: card.bgColor }}
            className="group relative overflow-hidden rounded-3xl p-5 min-h-[152px] flex flex-col justify-between border border-black/5 shadow-[0_4px_18px_rgba(0,0,0,0.04)] transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)]"
          >
            <div className="relative z-10 flex items-start justify-between gap-2">
              <p className="text-3xl font-extrabold tracking-tight text-[#1F1B18] leading-none">
                {card.value}
              </p>
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/55 text-[#1F1B18] opacity-75 group-hover:opacity-100 transition-opacity">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>

            <div className="relative z-10 space-y-0.5 max-w-[82%]">
              <p className="text-sm font-bold text-[#1F1B18] leading-[1.35]">
                {card.label}
              </p>
              <p className="text-xs font-semibold text-[#3D352E]/80">
                {card.actionHint} →
              </p>
            </div>

            {/* Decorative bottom-right icon */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-2 -right-2 flex h-16 w-16 items-center justify-center rounded-2xl opacity-75 group-hover:scale-105 transition-transform"
              style={{ color: card.iconColor }}
            >
              <Icon className="h-13 w-13" strokeWidth={1.75} />
            </div>
          </Link>
        );
      })}
    </section>
  );
}
