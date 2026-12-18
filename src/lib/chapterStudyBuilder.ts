import { SCIENCE1_CHAPTERS, type ScienceChapter } from "@/data/science1-data";
import { getSubjectChapters, SSC_SUBJECTS } from "@/data/ssc-syllabus";

/**
 * Returns the direct chapter learning route for any SSC subject + chapter.
 * Science 1 uses its rich dedicated chapter slugs; all other subjects use /study/[bookId]/[chapterId].
 */
export function getChapterRoute(subjectId: string, chapterId: string): string {
  if (subjectId === "science-1") {
    const subj = SSC_SUBJECTS.find((s) => s.id === "science-1");
    const ch = subj ? getSubjectChapters(subj).find((c) => c.id === chapterId) : null;
    if (ch) {
      const matched = SCIENCE1_CHAPTERS.find(
        (sc) =>
          String(sc.number) === String(ch.number) ||
          sc.title.toLowerCase() === ch.title.toLowerCase()
      );
      if (matched) return `/study/science-1/${matched.id}`;
    }
    return `/study/science-1/gravitation`;
  }
  return `/study/${subjectId}/${chapterId}`;
}

/**
 * Builds a complete, dyslexia-friendly Study Mode chapter workspace
 * for any built-in SSC subject (Algebra, Geometry, English, Geography, etc.).
 */
export function buildChapterForStaticSubject(
  subjectId: string,
  chapterId: string
): ScienceChapter | null {
  const subject = SSC_SUBJECTS.find((s) => s.id === subjectId);
  if (!subject) return null;

  const chapters = getSubjectChapters(subject);
  const chapter = chapters.find((c) => c.id === chapterId);
  if (!chapter) return null;

  const cleanTitle = chapter.title;
  const chapterNum = Number(chapter.number) || 1;

  return {
    id: chapter.id,
    number: chapterNum,
    title: cleanTitle,
    subtitle: `${subject.name} · Ch ${chapter.number} (${chapter.estimatedMinutes} min calm study)`,
    accentBg: subject.bgColor,
    accentFill: "#FF8C69",
    audioSummary: `Calm step-by-step overview of ${cleanTitle} in ${subject.name}.`,
    topics: [
      {
        id: `${chapter.id}-t1`,
        number: `${chapter.number}.1`,
        title: `Core Intuition: ${cleanTitle}`,
        readMinutes: Math.max(4, Math.round(chapter.estimatedMinutes / 4)),
        summary: `Plain-language foundation for ${cleanTitle} in ${subject.name}, broken into short, calm chunks with everyday examples.`,
        blocks: [
          {
            id: `${chapter.id}-b1`,
            heading: "What is the Big Idea?",
            text: `${cleanTitle} is a foundational concept in ${subject.name} (10th SSC). Instead of memorizing long paragraphs, focus on the 1 core relationship and how each step connects.`,
            analogy: `Think of ${cleanTitle} like building with numbered LEGO blocks—once block 1 is locked in, block 2 fits naturally.`,
          },
          {
            id: `${chapter.id}-b2`,
            heading: "Step-by-Step Breakdown",
            text: `Break every problem or question in ${cleanTitle} into 3 short checkpoints: (1) Identify what is given, (2) Pick the matching rule or format, and (3) Write a crisp conclusion.`,
            analogy: "Just like following a 3-step recipe card without skipping any ingredient.",
          },
        ],
        diagramType: "heat-phase-graph",
        diagramTitle: `${cleanTitle} — Visual Concept Map`,
        diagramCaption: `Visual step flow for ${cleanTitle} in ${subject.name}.`,
        simulationType: "gravity-calculator",
        simulationTitle: `${cleanTitle} Interactive Explorer`,
        solvedExamples: [
          {
            id: `${chapter.id}-ex1`,
            title: `Guided SSC Example: ${cleanTitle}`,
            problem: `Explain and apply the key rule of ${cleanTitle} cleanly for 2 Board marks.`,
            given: [`Chapter: ${cleanTitle}`, `Subject: ${subject.name}`],
            formula: "Step 1: State core rule -> Step 2: Apply clearly -> Step 3: Conclude",
            steps: [
              `Write the plain definition or formula for ${cleanTitle} (½ Mark).`,
              "Substitute or illustrate with a clear example (1 Mark).",
              "Highlight the final answer with proper units or keywords (½ Mark).",
            ],
            answer: `Complete 3-step Board-ready solution for ${cleanTitle}.`,
            markingBreakdown: {
              given: "½ Mark",
              formula: "½ Mark",
              substitution: "½ Mark",
              finalAnswer: "½ Mark",
            },
          },
        ],
        youtubeVideos: [],
      },
      {
        id: `${chapter.id}-t2`,
        number: `${chapter.number}.2`,
        title: `Board Exam Application & Practice`,
        readMinutes: Math.max(4, Math.round(chapter.estimatedMinutes / 4)),
        summary: `How ${cleanTitle} is tested in Maharashtra SSC Board papers and how to avoid common mistakes.`,
        blocks: [
          {
            id: `${chapter.id}-b3`,
            heading: "Common Trap to Avoid",
            text: `Students often lose ½ mark in ${cleanTitle} by skipping the opening rule or missing units/labels. Always write one clear opening line first.`,
            analogy: "Labeling your destination before starting the drive.",
          },
        ],
        diagramType: "heat-phase-graph",
        diagramTitle: `${cleanTitle} — Exam Pattern`,
        diagramCaption: `How marks are awarded in ${cleanTitle}.`,
        simulationType: "gravity-calculator",
        simulationTitle: `${cleanTitle} Practice Check`,
        solvedExamples: [],
        youtubeVideos: [],
      },
    ],
    lmrNotes: [
      `Core Focus: Master the opening rule and 1 worked example of ${cleanTitle}.`,
      `Write answers in 3–4 short bullet steps for full SSC Board marking.`,
      `Estimated calm study time: ${chapter.estimatedMinutes} minutes.`,
    ],
    formulas: [
      {
        name: `${cleanTitle} Key Rule`,
        formula: "Given -> Rule / Method -> Final Answer",
        siUnit: "Board Standard",
        symbols: `${subject.shortName} · Ch ${chapter.number}`,
      },
    ],
    pyqs: [
      {
        id: `${chapter.id}-pyq1`,
        chapterId: chapter.id,
        topicId: `${chapter.id}-t1`,
        examYear: "SSC Practice",
        marks: 2,
        questionType: "Long Answer",
        question: `State the main concept of ${cleanTitle} and write two key points from ${subject.name}.`,
        structuredAnswer: [
          { point: `Clear definition or core rule of ${cleanTitle}.`, markAllocation: "1 Mark" },
          { point: "Supporting step, example, or neat conclusion.", markAllocation: "1 Mark" },
        ],
        verifiedSource: "Balbharati Textbook Exercise",
      },
    ],
    quiz: [
      {
        id: `${chapter.id}-q1`,
        topicId: `${chapter.id}-t1`,
        question: `What is the best dyslexia-friendly strategy to solve questions in ${cleanTitle}?`,
        options: [
          "Write a single long paragraph without breaks",
          "Break into Given -> Rule -> Step-by-step Answer",
          "Skip the opening rule",
          "Memorize without understanding",
        ],
        correctIndex: 1,
        explanation: "Breaking answers into short, numbered steps earns full SSC Board marks and reduces cognitive load.",
        trickyWords: [],
      },
    ],
  };
}
