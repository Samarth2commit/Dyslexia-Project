"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Calendar,
  Clock,
  FileUp,
  Heart,
  Home,
  LifeBuoy,
  LogOut,
  Settings,
  GraduationCap,
  FileText,
} from "lucide-react";

interface NavItem {
  href?: string;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  isRoute?: boolean;
}

const PRIMARY_NAV: NavItem[] = [
  { href: "/", label: "Home Dashboard", icon: Home, isRoute: true },
  { href: "/study", label: "Study Subjects", icon: BookOpen, isRoute: true },
  { href: "/ingest", label: "Upload Textbook", icon: FileUp, isRoute: true },
  { href: "/calendar", label: "Calendar & Planner", icon: Calendar, isRoute: true },
  { href: "/focus", label: "Focus Studio", icon: Clock, isRoute: true },
  { href: "/wellbeing", label: "Well-being Mirror", icon: Heart, isRoute: true },
  { href: "/mock-exam", label: "Mock Exam Studio", icon: FileText, isRoute: true },
  { href: "/rescue", label: "Rescue My Plan", icon: LifeBuoy, isRoute: true },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop Slim Icon-Only Sidebar (76px) */}
      <aside
        aria-label="Primary Navigation"
        className="hidden md:flex fixed left-0 top-0 bottom-0 z-40 w-[76px] flex-col items-center justify-between py-6 px-3 bg-[#FFF8F2]"
      >
        {/* Top Brand Logo Mark */}
        <Link
          href="/"
          aria-label="Balbharati SSC Home"
          className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-[0_4px_20px_rgba(0,0,0,0.04)] transition-transform duration-200 hover:scale-105"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF8C69] to-[#FFB38E] text-white">
            <GraduationCap className="h-5 w-5" strokeWidth={2.2} />
          </div>
        </Link>

        {/* Center Navigation Pill Container */}
        <nav
          aria-label="Main menu"
          className="flex flex-col items-center gap-2 rounded-full bg-white/95 p-2 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-[#F3ECE6]"
        >
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const isActive = item.href ? pathname === item.href : false;

            if (item.href) {
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-label={item.label}
                  aria-current={isActive ? "page" : undefined}
                  title={item.label}
                  className={`flex h-11 w-11 items-center justify-center rounded-full transition-all duration-200 ease-out ${
                    isActive
                      ? "bg-[#FF8C69] text-white shadow-[0_4px_12px_rgba(255,140,105,0.35)]"
                      : "text-[#6B7280] hover:bg-[#FFF2EC] hover:text-[#111827]"
                  }`}
                >
                  <Icon className="h-5 w-5" strokeWidth={isActive ? 2.2 : 1.9} />
                </Link>
              );
            }

            return (
              <button
                key={item.label}
                type="button"
                aria-label={`${item.label} (coming soon)`}
                title={`${item.label} (coming soon)`}
                className="flex h-11 w-11 items-center justify-center rounded-full text-[#6B7280] transition-all duration-200 ease-out hover:bg-[#FFF2EC] hover:text-[#111827]"
              >
                <Icon className="h-5 w-5" strokeWidth={1.9} />
              </button>
            );
          })}
        </nav>

        {/* Bottom Settings & Sign Out */}
        <div className="flex flex-col items-center gap-2">
          <div className="flex flex-col items-center gap-1.5 rounded-full bg-white/95 p-2 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-[#F3ECE6]">
            <button
              type="button"
              aria-label="Accessibility and Settings"
              title="Settings"
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#6B7280] transition-all duration-200 ease-out hover:bg-[#FFF2EC] hover:text-[#111827]"
            >
              <Settings className="h-5 w-5" strokeWidth={1.9} />
            </button>
          </div>
          <button
            type="button"
            aria-label="Sign out"
            title="Sign out"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#6B7280] transition-all duration-200 ease-out hover:bg-white hover:text-[#111827]"
          >
            <LogOut className="h-5 w-5" strokeWidth={1.9} />
          </button>
        </div>
      </aside>

      {/* Mobile Compact Bottom Navigation */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-3 left-4 right-4 z-40 flex items-center justify-around rounded-full bg-white/95 px-4 py-2 shadow-[0_8px_30px_rgba(0,0,0,0.08)] border border-[#F3ECE6] backdrop-blur-md"
      >
        <Link
          href="/"
          aria-label="Home Dashboard"
          aria-current={pathname === "/" ? "page" : undefined}
          className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all duration-200 ${
            pathname === "/"
              ? "bg-[#FF8C69] text-white shadow-[0_4px_12px_rgba(255,140,105,0.35)]"
              : "text-[#6B7280] hover:text-[#111827]"
          }`}
        >
          <Home className="h-4 w-4" strokeWidth={2.1} />
          <span>Home</span>
        </Link>
        <Link
          href="/study"
          aria-label="Study Subjects"
          aria-current={pathname === "/study" ? "page" : undefined}
          className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all duration-200 ${
            pathname === "/study"
              ? "bg-[#FF8C69] text-white shadow-[0_4px_12px_rgba(255,140,105,0.35)]"
              : "text-[#6B7280] hover:text-[#111827]"
          }`}
        >
          <BookOpen className="h-4 w-4" strokeWidth={2.1} />
          <span>Study</span>
        </Link>
        <Link
          href="/planner"
          aria-label="Smart Day Planner"
          aria-current={pathname === "/planner" ? "page" : undefined}
          className={`flex h-10 w-10 items-center justify-center rounded-full ${
            pathname === "/planner" ? "bg-[#FF8C69] text-white" : "text-[#6B7280]"
          }`}
        >
          <Calendar className="h-5 w-5" />
        </Link>
        <button
          type="button"
          aria-label="Settings"
          className="flex h-10 w-10 items-center justify-center rounded-full text-[#6B7280] hover:bg-[#FFF2EC] hover:text-[#111827]"
        >
          <Settings className="h-5 w-5" strokeWidth={1.9} />
        </button>
      </nav>
    </>
  );
}
