import { PlannerConfig, ScheduleBlock, TimeSlot } from "@/types/planner";

export const PLANNER_CONFIG_KEY = "smart-day-planner-config";
export const PLANNER_SCHEDULE_KEY = "smart-day-planner-schedule";

export const DEFAULT_PLANNER_CONFIG: PlannerConfig = {
  wakeTime: "05:30",
  sleepTime: "22:30",
  schoolSlots: [{ start: "11:00", end: "17:00" }],
  tuitionSlots: [{ start: "06:00", end: "07:00" }],
  commuteBuffer: 30,
  studyTargetHours: 2.75,
  wellbeingMinutes: 45,
  sportsMinutes: 60,
  socialMinutes: 60,
};

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export function minutesToTime(minutes: number): string {
  const normalized = ((minutes % 1440) + 1440) % 1440;
  return `${String(Math.floor(normalized / 60)).padStart(2, "0")}:${String(normalized % 60).padStart(2, "0")}`;
}

export function formatTime(time: string): string {
  const [rawH, m] = time.split(":").map(Number);
  let h = rawH;
  h = ((h % 24) + 24) % 24;
  const suffix = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, "0")} ${suffix}`;
}

export function durationMinutes(start: string, end: string): number {
  const startM = timeToMinutes(start);
  let endM = timeToMinutes(end);
  if (endM <= startM) endM += 1440;
  return endM - startM;
}

export const DEFAULT_SCHEDULE: ScheduleBlock[] = [
  { id: "wake", title: "Wake up, hydrate & get ready for tuition", start: "05:30", end: "06:00", category: "Well-being", alarmEnabled: true, leadMinutes: 0 },
  { id: "tuition", title: "Morning Tuition Class", start: "06:00", end: "07:00", category: "Tuition", locked: true, alarmEnabled: true, leadMinutes: 5 },
  { id: "yoga", title: "Yoga & Morning Breathing", start: "07:00", end: "07:30", category: "Well-being", alarmEnabled: true, leadMinutes: 5 },
  { id: "study-morning", title: "Morning Self-Study — Algebra / Science 1", start: "07:30", end: "09:15", category: "Study", subject: "Algebra", alarmEnabled: true, leadMinutes: 5, description: "45 min focus • 15 min break • 45 min revision" },
  { id: "breakfast", title: "Breakfast, Get Ready & Prepare for School", start: "09:15", end: "10:30", category: "Livelihood", alarmEnabled: true, leadMinutes: 10 },
  { id: "commute-school", title: "Leave & Commute to School", start: "10:30", end: "11:00", category: "Commute", alarmEnabled: true, leadMinutes: 10 },
  { id: "school", title: "School / College Hours", start: "11:00", end: "17:00", category: "School", locked: true },
  { id: "recharge", title: "Post-School Recharge, Snack & Rest", start: "17:00", end: "17:45", category: "Break", alarmEnabled: true, leadMinutes: 5 },
  { id: "sports", title: "Sports, Outdoor & Meeting Friends", start: "17:45", end: "19:00", category: "Sports & Social", alarmEnabled: true, leadMinutes: 10 },
  { id: "freshen", title: "Freshen up & Relax", start: "19:00", end: "19:30", category: "Break" },
  { id: "study-evening", title: "Evening Self-Study / Homework", start: "19:30", end: "20:30", category: "Study", subject: "Geometry", alarmEnabled: true, leadMinutes: 5, description: "Light revision, flashcards or an audio summary" },
  { id: "dinner", title: "Dinner & Family Time", start: "20:30", end: "21:15", category: "Livelihood" },
  { id: "winddown", title: "Wind-Down & Tomorrow's Prep", start: "21:15", end: "22:15", category: "Well-being" },
  { id: "sleep", title: "Sleep", start: "22:15", end: "29:30", category: "Rest", locked: true },
];

export function generateBalancedSchedule(config: PlannerConfig): ScheduleBlock[] {
  void config;
  return DEFAULT_SCHEDULE.map((block) => ({ ...block }));
}

export function findFreeGaps(blocks: ScheduleBlock[], awakeStart = "05:30", awakeEnd = "22:15"): TimeSlot[] {
  const occupied = blocks
    .filter((b) => timeToMinutes(b.start) >= timeToMinutes(awakeStart) && timeToMinutes(b.start) < timeToMinutes(awakeEnd))
    .map((b) => ({ start: timeToMinutes(b.start), end: timeToMinutes(b.end) <= timeToMinutes(b.start) ? timeToMinutes(b.end) + 1440 : timeToMinutes(b.end) }))
    .sort((a, b) => a.start - b.start);
  const gaps: TimeSlot[] = [];
  let cursor = timeToMinutes(awakeStart);
  const end = timeToMinutes(awakeEnd);
  for (const slot of occupied) {
    if (slot.start > cursor) gaps.push({ start: minutesToTime(cursor), end: minutesToTime(slot.start) });
    cursor = Math.max(cursor, slot.end);
  }
  if (cursor < end) gaps.push({ start: minutesToTime(cursor), end: minutesToTime(end) });
  return gaps;
}

