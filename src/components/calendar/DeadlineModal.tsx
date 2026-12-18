"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { SSC_SUBJECTS } from "@/data/ssc-syllabus";
import type { DeadlineItem } from "@/types/calendar";

interface DeadlineModalProps {
  open: boolean;
  defaultDate: string;
  onClose: () => void;
  onSave: (item: Omit<DeadlineItem, "id" | "completed">) => void;
}

export function DeadlineModal({
  open,
  defaultDate,
  onClose,
  onSave,
}: DeadlineModalProps) {
  const [title, setTitle] = useState("");
  const [type, setType] = useState<"test" | "assignment">("test");
  const [subject, setSubject] = useState(
    SSC_SUBJECTS[0]?.shortName || "Algebra"
  );
  const [dueDate, setDueDate] = useState(defaultDate);
  const [dueTime, setDueTime] = useState("10:00");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("high");
  const [notes, setNotes] = useState("");

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      title: title.trim(),
      type,
      subject,
      dueDate,
      dueTime,
      priority,
      notes: notes.trim() || undefined,
    });
    setTitle("");
    setNotes("");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/35 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Add Test or Assignment Deadline"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-md rounded-[28px] bg-[#FFF8F2] border border-[#E5E7EB] p-6 shadow-2xl space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#D95D39]">
              Deadline Tracker
            </p>
            <h2 className="text-xl font-bold text-[#111827] mt-0.5">
              Add Test or Assignment
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close deadline modal"
            className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-[#374151]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {(["test", "assignment"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`rounded-2xl py-2.5 text-xs font-bold capitalize transition-colors ${
                type === t
                  ? "bg-[#111827] text-white"
                  : "bg-white border border-[#E5E7EB] text-[#374151]"
              }`}
            >
              {t === "test" ? "Test / Exam" : "Assignment / HW"}
            </button>
          ))}
        </div>

        <div>
          <label className="block text-xs font-bold text-[#374151] mb-1">
            Title
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Unit Test: Gravitation & Heat"
            className="w-full rounded-2xl border border-[#E5E7EB] bg-white px-4 py-2.5 text-sm text-[#111827]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#374151] mb-1">
              Subject
            </label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-2xl border border-[#E5E7EB] bg-white px-3 py-2.5 text-sm text-[#111827]"
            >
              {SSC_SUBJECTS.map((s) => (
                <option key={s.id} value={s.shortName}>
                  {s.shortName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#374151] mb-1">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) =>
                setPriority(e.target.value as "low" | "medium" | "high")
              }
              className="w-full rounded-2xl border border-[#E5E7EB] bg-white px-3 py-2.5 text-sm text-[#111827]"
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#374151] mb-1">
              Due Date
            </label>
            <input
              type="date"
              required
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded-2xl border border-[#E5E7EB] bg-white px-3 py-2.5 text-sm text-[#111827]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#374151] mb-1">
              Due Time
            </label>
            <input
              type="time"
              value={dueTime}
              onChange={(e) => setDueTime(e.target.value)}
              className="w-full rounded-2xl border border-[#E5E7EB] bg-white px-3 py-2.5 text-sm text-[#111827]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#374151] mb-1">
            Notes / Syllabus Scope (optional)
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Revise Kepler's Laws & formulas"
            className="w-full rounded-2xl border border-[#E5E7EB] bg-white px-4 py-2.5 text-sm text-[#111827]"
          />
        </div>

        <button
          type="submit"
          className="w-full rounded-full bg-[#FF8C69] py-3 text-sm font-bold text-white shadow-[0_4px_14px_rgba(255,140,105,0.35)] hover:bg-[#F57C57]"
        >
          Save Deadline
        </button>
      </form>
    </div>
  );
}
