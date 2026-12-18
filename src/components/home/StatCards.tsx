"use client";

import { AlertTriangle, CalendarDays, Clock, FileCheck2 } from "lucide-react";

interface StatCardConfig {
  id: string;
  value: number;
  label: string;
  bgColor: string;
  iconColor: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

const STAT_CARDS: StatCardConfig[] = [
  {
    id: "due-today",
    value: 3,
    label: "Topics due today",
    bgColor: "#F9C5C8",
    iconColor: "#E05252",
    icon: AlertTriangle,
  },
  {
    id: "to-revise",
    value: 8,
    label: "Chapters to revise",
    bgColor: "#B7E8CE",
    iconColor: "#2E8B57",
    icon: FileCheck2,
  },
  {
    id: "free-slots",
    value: 2,
    label: "Free focus slots",
    bgColor: "#DCD3F9",
    iconColor: "#6B4CE6",
    icon: Clock,
  },
  {
    id: "active-subjects",
    value: 6,
    label: "SSC subjects active",
    bgColor: "#FFE5CC",
    iconColor: "#E67E22",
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
          <div
            key={card.id}
            style={{ backgroundColor: card.bgColor }}
            className="relative overflow-hidden rounded-3xl p-5 min-h-[146px] flex flex-col justify-between shadow-[0_4px_20px_rgba(0,0,0,0.03)] transition-all duration-200 ease-out hover:-translate-y-0.5"
          >
            <div className="relative z-10 max-w-[75%]">
              <p className="text-3xl font-extrabold tracking-tight text-[#111827] leading-none">
                {card.value}
              </p>
              <p className="mt-2.5 text-sm font-medium text-[#1F2937] leading-[1.45]">
                {card.label}
              </p>
            </div>

            {/* Decorative bottom-right icon matching Reference 1 */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-2 -right-2 flex h-16 w-16 items-center justify-center rounded-2xl opacity-90"
              style={{ color: card.iconColor }}
            >
              <Icon className="h-14 w-14" strokeWidth={1.75} />
            </div>
          </div>
        );
      })}
    </section>
  );
}
