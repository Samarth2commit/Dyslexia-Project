"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpDown, Search, SlidersHorizontal, X } from "lucide-react";
import { STUDY_CATEGORIES, SubjectCategory } from "@/data/ssc-syllabus";

export type SortOption =
  | "default"
  | "progress-desc"
  | "progress-asc"
  | "alpha-asc";

interface StudyFilterBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  activeCategory: "All" | SubjectCategory;
  onCategoryChange: (cat: "All" | SubjectCategory) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
}

const SORT_LABELS: Record<SortOption, string> = {
  default: "Default order",
  "progress-desc": "Progress: High to Low",
  "progress-asc": "Progress: Low to High",
  "alpha-asc": "Alphabetical (A–Z)",
};

export function StudyFilterBar({
  searchQuery,
  onSearchChange,
  activeCategory,
  onCategoryChange,
  sortBy,
  onSortChange,
}: StudyFilterBarProps) {
  const [searchExpanded, setSearchExpanded] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const sortMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (searchExpanded) {
      searchInputRef.current?.focus();
    }
  }, [searchExpanded]);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        sortMenuRef.current &&
        !sortMenuRef.current.contains(e.target as Node)
      ) {
        setSortOpen(false);
      }
    }
    if (sortOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [sortOpen]);

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Expandable Circular Search Button / Input */}
      <div
        className={`flex items-center rounded-full bg-white shadow-[0_4px_16px_rgba(0,0,0,0.03)] border border-[#F0E8E0] transition-all duration-200 ease-out ${
          searchExpanded || searchQuery ? "w-full sm:w-72 px-3.5 py-2" : "w-12 h-12 justify-center"
        }`}
      >
        <button
          type="button"
          onClick={() => setSearchExpanded(true)}
          aria-label="Search subjects and chapters"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#111827] hover:text-[#FF8C69] transition-colors"
        >
          <Search className="h-5 w-5" strokeWidth={2} />
        </button>

        {(searchExpanded || searchQuery) && (
          <>
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search subjects or chapters..."
              aria-label="Filter subjects and chapters"
              className="ml-2 w-full bg-transparent text-sm font-medium text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                onSearchChange("");
                setSearchExpanded(false);
              }}
              aria-label="Clear search"
              className="ml-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#6B7280] hover:bg-[#FFF2EC] hover:text-[#111827]"
            >
              <X className="h-4 w-4" strokeWidth={2.2} />
            </button>
          </>
        )}
      </div>

      {/* Circular Sort / Filter Button */}
      <div className="relative" ref={sortMenuRef}>
        <button
          type="button"
          onClick={() => setSortOpen((prev) => !prev)}
          aria-label="Sort subjects"
          aria-expanded={sortOpen}
          title="Sort subjects"
          className={`flex h-12 w-12 items-center justify-center rounded-full border shadow-[0_4px_16px_rgba(0,0,0,0.03)] transition-all duration-200 ${
            sortBy !== "default"
              ? "bg-[#FF8C69] border-[#FF8C69] text-white"
              : "bg-white border-[#F0E8E0] text-[#111827] hover:bg-[#FFF2EC]"
          }`}
        >
          <SlidersHorizontal className="h-5 w-5" strokeWidth={2} />
        </button>

        {sortOpen && (
          <div
            role="menu"
            aria-label="Sort options"
            className="absolute left-0 top-14 z-30 w-56 rounded-2xl bg-white p-2 shadow-[0_12px_32px_rgba(0,0,0,0.1)] border border-[#F3ECE6]"
          >
            <div className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#9CA3AF] flex items-center gap-1.5">
              <ArrowUpDown className="h-3.5 w-3.5" />
              Sort subjects
            </div>
            {(Object.keys(SORT_LABELS) as SortOption[]).map((option) => (
              <button
                key={option}
                type="button"
                role="menuitemradio"
                aria-checked={sortBy === option}
                onClick={() => {
                  onSortChange(option);
                  setSortOpen(false);
                }}
                className={`w-full text-left rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                  sortBy === option
                    ? "bg-[#FFF2EC] text-[#D95D39] font-semibold"
                    : "text-[#374151] hover:bg-[#F9FAFB]"
                }`}
              >
                {SORT_LABELS[option]}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Horizontal Scrollable Category Pills */}
      <div
        role="tablist"
        aria-label="Subject categories"
        className="no-scrollbar flex items-center gap-2.5 overflow-x-auto py-1"
      >
        {STUDY_CATEGORIES.map((category) => {
          const isActive = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onCategoryChange(category)}
              className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-200 ease-out ${
                isActive
                  ? "bg-[#111111] text-white shadow-[0_4px_12px_rgba(17,17,17,0.18)]"
                  : "bg-white/90 text-[#1F2937] border border-[#F0E8E0] hover:bg-white hover:shadow-xs"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>
    </div>
  );
}
