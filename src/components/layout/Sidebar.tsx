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
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react";
import { useThemeAndAccessibility } from "@/components/providers/ThemeAndAccessibilityProvider";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

const PRIMARY_NAV: NavItem[] = [
  { href: "/", label: "Home Dashboard", icon: Home },
  { href: "/study", label: "Study Subjects", icon: BookOpen },
  { href: "/ingest", label: "Upload Textbook", icon: FileUp },
  { href: "/calendar", label: "Calendar & Planner", icon: Calendar },
  { href: "/focus", label: "Focus Studio", icon: Clock },
  { href: "/wellbeing", label: "Well-being Mirror", icon: Heart },
  { href: "/mock-exam", label: "Mock Exam Studio", icon: FileText },
  { href: "/rescue", label: "Rescue My Plan", icon: LifeBuoy },
];

export function Sidebar() {
  const pathname = usePathname();
  const {
    sidebarExpanded,
    toggleSidebar,
    mobileNavOpen,
    setMobileNavOpen,
    setSettingsOpen,
  } = useThemeAndAccessibility();

  const renderNavLinks = (expanded: boolean, onNavigate?: () => void) =>
    PRIMARY_NAV.map((item) => {
      const Icon = item.icon;
      const isActive =
        item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);

      return (
        <Link
          key={item.href}
          href={item.href}
          data-demo={`nav-${item.href === "/" ? "home" : item.href.replace(/^\//, "")}`}
          onClick={onNavigate}
          aria-label={item.label}
          aria-current={isActive ? "page" : undefined}
          title={expanded ? undefined : item.label}
          className={`flex items-center rounded-2xl transition-all duration-200 ease-out ${
            expanded ? "w-full gap-3 px-3.5 py-2.5" : "h-11 w-11 justify-center"
          } ${
            isActive
              ? "bg-[#FF8C69] text-white shadow-[0_4px_12px_rgba(255,140,105,0.35)]"
              : "text-[#5A625D] hover:bg-[#FFF2EC] hover:text-[#111827]"
          }`}
        >
          <Icon className="h-5 w-5 shrink-0" strokeWidth={isActive ? 2.2 : 1.9} />
          {expanded && (
            <span className="text-sm font-semibold truncate">{item.label}</span>
          )}
        </Link>
      );
    });

  return (
    <>
      {/* Desktop Expandable / Collapsible Sidebar */}
      <aside
        aria-label="Primary Navigation"
        className={`hidden md:flex fixed left-0 top-0 bottom-0 z-40 flex-col justify-between py-5 px-3 border-r border-[var(--surface-border)] glass-surface transition-all duration-200 ${
          sidebarExpanded ? "w-[240px]" : "w-[76px] items-center"
        }`}
      >
        {/* Top Brand + Collapse/Expand Toggle */}
        <div
          className={`flex items-center gap-2 ${
            sidebarExpanded ? "justify-between px-1" : "flex-col"
          }`}
        >
          <Link
            href="/"
            aria-label="Balbharati SSC Home"
            className="flex items-center gap-2.5 rounded-2xl bg-[var(--surface-card)] p-2 shadow-sm border border-[var(--surface-border)]"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF8C69] to-[#FFB38E] text-white shrink-0">
              <GraduationCap className="h-5 w-5" strokeWidth={2.2} />
            </div>
            {sidebarExpanded && (
              <span className="text-sm font-extrabold tracking-tight text-[var(--foreground)] pr-1">
                Balbharati SSC
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={sidebarExpanded ? "Collapse sidebar" : "Expand sidebar"}
            title={sidebarExpanded ? "Collapse sidebar" : "Expand sidebar"}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--surface-card)] border border-[var(--surface-border)] text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
          >
            {sidebarExpanded ? (
              <PanelLeftClose className="h-4 w-4" />
            ) : (
              <PanelLeftOpen className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Center Navigation */}
        <nav
          aria-label="Main menu"
          className={`flex flex-col gap-1.5 rounded-3xl bg-[var(--surface-card)] p-2 border border-[var(--surface-border)] shadow-sm overflow-y-auto no-scrollbar ${
            sidebarExpanded ? "w-full items-stretch" : "items-center"
          }`}
        >
          {renderNavLinks(sidebarExpanded)}
        </nav>

        {/* Bottom Settings & Sign Out */}
        <div
          className={`flex flex-col gap-2 ${
            sidebarExpanded ? "w-full" : "items-center"
          }`}
        >
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="Accessibility and Settings"
            title="Settings & Parent Report"
            className={`flex items-center rounded-2xl bg-[var(--surface-card)] border border-[var(--surface-border)] text-[var(--muted)] hover:text-[var(--foreground)] transition-colors ${
              sidebarExpanded ? "w-full gap-3 px-3.5 py-2.5" : "h-10 w-10 justify-center"
            }`}
          >
            <Settings className="h-5 w-5 shrink-0" strokeWidth={1.9} />
            {sidebarExpanded && <span className="text-sm font-semibold">Settings</span>}
          </button>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="Profile and Sign out"
            title="Profile & Sign out"
            className={`flex items-center rounded-2xl text-[var(--muted)] hover:bg-[var(--surface-card)] hover:text-[var(--foreground)] transition-colors ${
              sidebarExpanded ? "w-full gap-3 px-3.5 py-2.5" : "h-10 w-10 justify-center"
            }`}
          >
            <LogOut className="h-5 w-5 shrink-0" strokeWidth={1.9} />
            {sidebarExpanded && <span className="text-sm font-semibold">Sign out</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Slide-Over Navigation Drawer (replaces redundant bottom bar) */}
      {mobileNavOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            onClick={() => setMobileNavOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            aria-hidden="true"
          />
          <aside
            aria-label="Mobile Navigation Drawer"
            className="relative z-10 w-72 max-w-[82vw] h-full bg-[var(--surface-card)] border-r border-[var(--surface-border)] p-5 flex flex-col justify-between shadow-2xl"
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF8C69] to-[#FFB38E] text-white">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <span className="text-sm font-extrabold text-[var(--foreground)]">
                    Balbharati SSC
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  aria-label="Close navigation"
                  className="p-2 rounded-xl border border-[var(--surface-border)] text-[var(--muted)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <nav className="flex flex-col gap-1.5">
                {renderNavLinks(true, () => setMobileNavOpen(false))}
              </nav>
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileNavOpen(false);
                setSettingsOpen(true);
              }}
              className="flex items-center gap-3 w-full px-3.5 py-2.5 rounded-2xl bg-[var(--surface-soft)] text-[var(--foreground)] text-sm font-semibold"
            >
              <Settings className="h-5 w-5" />
              Settings &amp; Parent Report
            </button>
          </aside>
        </div>
      )}
    </>
  );
}
