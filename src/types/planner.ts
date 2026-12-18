export type BlockCategory =
  | "Study"
  | "School"
  | "Tuition"
  | "Well-being"
  | "Sports & Social"
  | "Livelihood"
  | "Break"
  | "Commute"
  | "Rest"
  | "Custom";

export interface ScheduleBlock {
  id: string;
  title: string;
  start: string;
  end: string;
  category: BlockCategory;
  locked?: boolean;
  done?: boolean;
  alarmEnabled?: boolean;
  leadMinutes?: 0 | 5 | 10;
  subject?: string;
  description?: string;
}

export interface TimeSlot {
  start: string;
  end: string;
}

export interface PlannerConfig {
  wakeTime: string;
  sleepTime: string;
  schoolSlots: TimeSlot[];
  tuitionSlots: TimeSlot[];
  commuteBuffer: 15 | 30 | 45;
  studyTargetHours: number;
  wellbeingMinutes: number;
  sportsMinutes: number;
  socialMinutes: number;
}

