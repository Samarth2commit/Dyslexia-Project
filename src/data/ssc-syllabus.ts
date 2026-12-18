export type SubjectCategory =
  | "Mathematics"
  | "Science"
  | "Languages"
  | "Social Science";

export interface Chapter {
  id: string;
  number: string;
  title: string;
  estimatedMinutes: number;
}

export interface UnitGroup {
  id: string;
  title: string;
  chapters: Chapter[];
}

export interface Subject {
  id: string;
  name: string;
  shortName: string;
  category: SubjectCategory;
  bgColor: string;
  progressFill: string;
  badgeBg: string;
  badgeText: string;
  chapters?: Chapter[];
  units?: UnitGroup[];
}

export interface LessonItem {
  id: string;
  subjectId: string;
  chapterId: string;
  timeSlot: string;
  gradeLabel: string;
  title: string;
  subjectLabel: string;
  subjectBadgeBg: string;
  subjectBadgeText: string;
  tag: "PRACTICE" | "REVISION" | "CHAPTER";
  tagBg: string;
  tagText: string;
}

export interface ScheduleSlot {
  id: string;
  subjectId: string;
  subjectShort: string;
  title: string;
  timeRange: string;
  startHour: number; // 24h decimal, e.g. 9 = 9:00 AM, 11 = 11:00 AM, 14 = 2:00 PM
  durationHours: number;
  cardBg: string;
  iconBg: string;
  iconColor: string;
}

export const SSC_SUBJECTS: Subject[] = [
  {
    id: "algebra",
    name: "Algebra (Mathematics Part 1)",
    shortName: "Algebra",
    category: "Mathematics",
    bgColor: "#D6F3EE",
    progressFill: "#74C9BC",
    badgeBg: "#E6F8F5",
    badgeText: "#1F6F65",
    chapters: [
      { id: "alg-1", number: "01", title: "Linear Equations in Two Variables", estimatedMinutes: 35 },
      { id: "alg-2", number: "02", title: "Quadratic Equations", estimatedMinutes: 40 },
      { id: "alg-3", number: "03", title: "Arithmetic Progression", estimatedMinutes: 35 },
      { id: "alg-4", number: "04", title: "Financial Planning", estimatedMinutes: 30 },
      { id: "alg-5", number: "05", title: "Probability", estimatedMinutes: 25 },
      { id: "alg-6", number: "06", title: "Statistics", estimatedMinutes: 35 },
    ],
  },
  {
    id: "geometry",
    name: "Geometry (Mathematics Part 2)",
    shortName: "Geometry",
    category: "Mathematics",
    bgColor: "#F5ECD7",
    progressFill: "#EBC46A",
    badgeBg: "#FBF5E6",
    badgeText: "#8A6314",
    chapters: [
      { id: "geo-1", number: "01", title: "Similarity", estimatedMinutes: 40 },
      { id: "geo-2", number: "02", title: "Pythagoras Theorem", estimatedMinutes: 35 },
      { id: "geo-3", number: "03", title: "Circle", estimatedMinutes: 45 },
      { id: "geo-4", number: "04", title: "Geometric Constructions", estimatedMinutes: 30 },
      { id: "geo-5", number: "05", title: "Co-ordinate Geometry", estimatedMinutes: 35 },
      { id: "geo-6", number: "06", title: "Trigonometry", estimatedMinutes: 40 },
      { id: "geo-7", number: "07", title: "Mensuration", estimatedMinutes: 40 },
    ],
  },
  {
    id: "english",
    name: "English (English Kumarbharati)",
    shortName: "English",
    category: "Languages",
    bgColor: "#F7DFEA",
    progressFill: "#F39BC1",
    badgeBg: "#FDF0F6",
    badgeText: "#9E3664",
    units: [
      {
        id: "eng-unit-1",
        title: "Unit 1",
        chapters: [
          { id: "eng-1-1", number: "1.1", title: "Where the mind is without fear", estimatedMinutes: 20 },
          { id: "eng-1-2", number: "1.2", title: "The Thief's Story", estimatedMinutes: 25 },
          { id: "eng-1-3", number: "1.3", title: "On Wings of Courage", estimatedMinutes: 25 },
          { id: "eng-1-4", number: "1.4", title: "All the World's a Stage", estimatedMinutes: 20 },
          { id: "eng-1-5", number: "1.5", title: "Joan of Arc", estimatedMinutes: 25 },
          { id: "eng-1-6", number: "1.6", title: "The Alchemy of Nature", estimatedMinutes: 20 },
        ],
      },
      {
        id: "eng-unit-2",
        title: "Unit 2",
        chapters: [
          { id: "eng-2-1", number: "2.1", title: "Animals", estimatedMinutes: 20 },
          { id: "eng-2-2", number: "2.2", title: "Three Questions", estimatedMinutes: 25 },
          { id: "eng-2-3", number: "2.3", title: "Connecting the Dots", estimatedMinutes: 25 },
          { id: "eng-2-4", number: "2.4", title: "The Pulley", estimatedMinutes: 20 },
          { id: "eng-2-5", number: "2.5", title: "Let's March", estimatedMinutes: 25 },
          { id: "eng-2-6", number: "2.6", title: "Science and Spirituality", estimatedMinutes: 25 },
        ],
      },
      {
        id: "eng-unit-3",
        title: "Unit 3",
        chapters: [
          { id: "eng-3-1", number: "3.1", title: "Night of the Scorpion", estimatedMinutes: 20 },
          { id: "eng-3-2", number: "3.2", title: "The Night I Met Einstein", estimatedMinutes: 25 },
          { id: "eng-3-3", number: "3.3", title: "Stephen Hawking", estimatedMinutes: 25 },
          { id: "eng-3-4", number: "3.4", title: "The Will to Win", estimatedMinutes: 20 },
          { id: "eng-3-5", number: "3.5", title: "Unbeatable Super Mom - Mary Kom", estimatedMinutes: 25 },
          { id: "eng-3-6", number: "3.6", title: "The Concert", estimatedMinutes: 25 },
        ],
      },
      {
        id: "eng-unit-4",
        title: "Unit 4",
        chapters: [
          { id: "eng-4-1", number: "4.1", title: "A Thing of Beauty is a Joy For Ever", estimatedMinutes: 20 },
          { id: "eng-4-2", number: "4.2", title: "The Luncheon", estimatedMinutes: 25 },
          { id: "eng-4-3", number: "4.3", title: "World Heritage", estimatedMinutes: 25 },
          { id: "eng-4-4", number: "4.4", title: "The Height of the Ridiculous", estimatedMinutes: 20 },
          { id: "eng-4-5", number: "4.5", title: "The Old Man and The Sea: Book Review", estimatedMinutes: 25 },
          { id: "eng-4-6", number: "4.6", title: "The Gift of the Magi", estimatedMinutes: 25 },
        ],
      },
    ],
  },
  {
    id: "geography",
    name: "Geography",
    shortName: "Geography",
    category: "Social Science",
    bgColor: "#FBE4D8",
    progressFill: "#F09D75",
    badgeBg: "#FDF1EB",
    badgeText: "#9E4C24",
    chapters: [
      { id: "geog-1", number: "01", title: "Field Visit", estimatedMinutes: 25 },
      { id: "geog-2", number: "02", title: "Location and Extent", estimatedMinutes: 30 },
      { id: "geog-3", number: "03", title: "Physiography and Drainage", estimatedMinutes: 35 },
      { id: "geog-4", number: "04", title: "Climate", estimatedMinutes: 30 },
      { id: "geog-5", number: "05", title: "Natural Vegetation and Wildlife", estimatedMinutes: 30 },
      { id: "geog-6", number: "06", title: "Population", estimatedMinutes: 25 },
      { id: "geog-7", number: "07", title: "Human Settlements", estimatedMinutes: 25 },
      { id: "geog-8", number: "08", title: "Economy and Occupations", estimatedMinutes: 30 },
      { id: "geog-9", number: "09", title: "Tourism, Transport and Communication", estimatedMinutes: 30 },
    ],
  },
  {
    id: "science-1",
    name: "Science And Technology 1",
    shortName: "Science 1",
    category: "Science",
    bgColor: "#DCEEFB",
    progressFill: "#74B4E6",
    badgeBg: "#EDF6FD",
    badgeText: "#1E5F8F",
    chapters: [
      { id: "sci1-1", number: "01", title: "Gravitation", estimatedMinutes: 35 },
      { id: "sci1-2", number: "02", title: "Periodic Classification of Element", estimatedMinutes: 35 },
      { id: "sci1-3", number: "03", title: "Chemical Reactions and Equations", estimatedMinutes: 40 },
      { id: "sci1-4", number: "04", title: "Effects of Electric Current", estimatedMinutes: 40 },
      { id: "sci1-5", number: "05", title: "Heat", estimatedMinutes: 30 },
      { id: "sci1-6", number: "06", title: "Refraction of Light", estimatedMinutes: 35 },
      { id: "sci1-7", number: "07", title: "Lenses", estimatedMinutes: 35 },
      { id: "sci1-8", number: "08", title: "Metallurgy", estimatedMinutes: 35 },
      { id: "sci1-9", number: "09", title: "Carbon Compounds", estimatedMinutes: 40 },
      { id: "sci1-10", number: "10", title: "Space Missions", estimatedMinutes: 25 },
    ],
  },
  {
    id: "science-2",
    name: "Science and Technology 2",
    shortName: "Science 2",
    category: "Science",
    bgColor: "#EAE4FA",
    progressFill: "#9E8AE8",
    badgeBg: "#F3EFFD",
    badgeText: "#533BA6",
    chapters: [
      { id: "sci2-1", number: "01", title: "Heredity and Evolution", estimatedMinutes: 35 },
      { id: "sci2-2", number: "02", title: "Life Processes in Living Organisms Part - 1", estimatedMinutes: 35 },
      { id: "sci2-3", number: "03", title: "Life Processes in Living Organisms Part - 2", estimatedMinutes: 35 },
      { id: "sci2-4", number: "04", title: "Environmental Management", estimatedMinutes: 30 },
      { id: "sci2-5", number: "05", title: "Towards Green Energy", estimatedMinutes: 30 },
      { id: "sci2-6", number: "06", title: "Animal Classification", estimatedMinutes: 40 },
      { id: "sci2-7", number: "07", title: "Introduction to Microbiology", estimatedMinutes: 30 },
      { id: "sci2-8", number: "08", title: "Cell Biology and Biotechnology", estimatedMinutes: 35 },
      { id: "sci2-9", number: "09", title: "Social Health", estimatedMinutes: 25 },
      { id: "sci2-10", number: "10", title: "Disaster Management", estimatedMinutes: 25 },
    ],
  },
];

export function getSubjectChapters(subject: Subject): Chapter[] {
  if (subject.chapters) return subject.chapters;
  if (subject.units) return subject.units.flatMap((u) => u.chapters);
  return [];
}

export const LESSONS_TODAY: LessonItem[] = [
  {
    id: "lesson-1",
    subjectId: "algebra",
    chapterId: "alg-1",
    timeSlot: "9:00 AM - 10:00 AM",
    gradeLabel: "Grade 10 SSC",
    title: "Linear Equations in Two Variables",
    subjectLabel: "ALGEBRA",
    subjectBadgeBg: "#E6F8F5",
    subjectBadgeText: "#1F6F65",
    tag: "PRACTICE",
    tagBg: "#FFF0EB",
    tagText: "#C95533",
  },
  {
    id: "lesson-2",
    subjectId: "science-1",
    chapterId: "sci1-1",
    timeSlot: "11:00 AM - 12:00 PM",
    gradeLabel: "Grade 10 SSC",
    title: "Gravitation",
    subjectLabel: "SCIENCE 1",
    subjectBadgeBg: "#EDF6FD",
    subjectBadgeText: "#1E5F8F",
    tag: "CHAPTER",
    tagBg: "#E9F7EF",
    tagText: "#237A4B",
  },
  {
    id: "lesson-3",
    subjectId: "geometry",
    chapterId: "geo-1",
    timeSlot: "1:30 PM - 2:30 PM",
    gradeLabel: "Grade 10 SSC",
    title: "Similarity",
    subjectLabel: "GEOMETRY",
    subjectBadgeBg: "#FBF5E6",
    subjectBadgeText: "#8A6314",
    tag: "REVISION",
    tagBg: "#F3EFFD",
    tagText: "#5B41B5",
  },
  {
    id: "lesson-4",
    subjectId: "english",
    chapterId: "eng-1-1",
    timeSlot: "3:00 PM - 4:00 PM",
    gradeLabel: "Grade 10 SSC",
    title: "Where the mind is without fear",
    subjectLabel: "ENGLISH",
    subjectBadgeBg: "#FDF0F6",
    subjectBadgeText: "#9E3664",
    tag: "CHAPTER",
    tagBg: "#E9F7EF",
    tagText: "#237A4B",
  },
];

export const TODAY_SCHEDULE_SLOTS: ScheduleSlot[] = [
  {
    id: "slot-1",
    subjectId: "algebra",
    subjectShort: "Algebra",
    title: "Linear Equations",
    timeRange: "9:00 AM - 10:00 AM",
    startHour: 9,
    durationHours: 1,
    cardBg: "#DCD3F9",
    iconBg: "#FFFFFF",
    iconColor: "#6B4CE6",
  },
  {
    id: "slot-2",
    subjectId: "geometry",
    subjectShort: "Geometry",
    title: "Similarity",
    timeRange: "11:00 AM - 12:30 PM",
    startHour: 11,
    durationHours: 1.5,
    cardBg: "#FFE5CC",
    iconBg: "#FFFFFF",
    iconColor: "#E67E22",
  },
  {
    id: "slot-3",
    subjectId: "science-1",
    subjectShort: "Science 1",
    title: "Gravitation",
    timeRange: "2:00 PM - 3:00 PM",
    startHour: 14,
    durationHours: 1,
    cardBg: "#B7E8CE",
    iconBg: "#FFFFFF",
    iconColor: "#2E8B57",
  },
];

export const STUDY_CATEGORIES: Array<"All" | SubjectCategory> = [
  "All",
  "Mathematics",
  "Science",
  "Languages",
  "Social Science",
];
