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

interface LiveStatCounts {
  dueToday: number;
  chaptersToRevise: number;
  freeSlots: number;
  activeSubjects: number;
}

export function StatCards({ stats }: { stats?: LiveStatCounts }) {
  const cards: StatCardConfig[] = [
    {
      id: "due-today",
      href: "/calendar",
      value: stats?.dueToday ?? 0,
      label: "Tasks & deadlines due",
      actionHint: "Open Calendar",
      bgColor: "",
      iconColor: "",
      icon: AlertTriangle,
    },
    {
      id: "to-revise",
      href: "/rescue",
      value: stats?.chaptersToRevise ?? 0,
      label: "Chapters completed",
      actionHint: "Rescue Plan",
      bgColor: "",
      iconColor: "",
      icon: FileCheck2,
    },
    {
      id: "free-slots",
      href: "/focus",
      value: stats?.freeSlots ?? 0,
      label: "Focus mins today",
      actionHint: "Start Focus",
      bgColor: "",
      iconColor: "",
      icon: Clock,
    },
    {
      id: "active-subjects",
      href: "/study",
      value: stats?.activeSubjects ?? 6,
      label: "Books ready",
      actionHint: "Browse Subjects",
      bgColor: "",
      iconColor: "",
      icon: CalendarDays,
    },
  ];

  return (
    <section
      aria-label="Daily study overview"
      className="grid grid-cols-2 lg:grid-cols-4 gap-3.5"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Link
            key={card.id}
            href={card.href}
            className="group relative overflow-hidden rounded-3xl bg-[var(--bg-surface)] p-4 sm:p-5 min-h-[124px] flex flex-col justify-between border border-[var(--border-subtle)] shadow-xs transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[var(--accent-primary)]/50"
          >
            <div className="relative z-10 flex items-start justify-between gap-2">
              <p className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)] leading-none">
                {card.value}
              </p>
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>

            <div className="relative z-10 space-y-0.5">
              <p className="text-xs sm:text-sm font-bold text-[var(--text-primary)] leading-[1.35]">
                {card.label}
              </p>
              <p className="text-[11px] font-semibold text-[var(--text-secondary)]">
                {card.actionHint} →
              </p>
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-2 -right-2 flex h-14 w-14 items-center justify-center rounded-2xl text-[var(--text-secondary)] opacity-15 group-hover:scale-105 transition-transform"
            >
              <Icon className="h-10 w-10" strokeWidth={1.75} />
            </div>
          </Link>
        );
      })}
    </section>
  );
}
