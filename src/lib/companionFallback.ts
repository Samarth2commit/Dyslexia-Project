import { SCIENCE1_CHAPTERS, TRICKY_WORDS } from "@/data/science1-data";
import { getSubjectChapters, SSC_SUBJECTS } from "@/data/ssc-syllabus";
import { buildChapterForStaticSubject } from "@/lib/chapterStudyBuilder";
import type {
  Citation,
  CompanionContext,
  CompanionMode,
  FormulaBlock,
  MascotMood,
} from "@/types/companion";

function stripTrickyTokens(raw: string): string {
  return raw.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, k, label) =>
    label || TRICKY_WORDS[k]?.word || k
  );
}

export interface FallbackCompanionResult {
  answer: string;
  analogy: string;
  formulaBlock: FormulaBlock | null;
  mascotMood: MascotMood;
  citations: Citation[];
  followUpQuestions: string[];
}

export function buildOfflineCompanionAnswer(
  question: string,
  context: CompanionContext,
  mode: CompanionMode
): FallbackCompanionResult {
  const qLower = question.toLowerCase();
  const isConfused =
    qLower.includes("don't get") ||
    qLower.includes("dont get") ||
    qLower.includes("confused") ||
    qLower.includes("simpler") ||
    qLower.includes("wrong");

  const tokens = qLower
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3);

  // Route non-science-1 subjects to their own SSC chapters so Science 1 never leaks into Algebra/etc.
  const activeBookId = context.bookId || "science-1";
  let sourceChapters = SCIENCE1_CHAPTERS;
  if (activeBookId !== "science-1") {
    const subj = SSC_SUBJECTS.find((s) => s.id === activeBookId);
    if (subj) {
      const built = getSubjectChapters(subj)
        .map((c) => buildChapterForStaticSubject(activeBookId, c.id))
        .filter((c): c is NonNullable<typeof c> => c !== null);
      if (built.length > 0) {
        sourceChapters = built;
      }
    }
  }

  // Score topics from the active subject ONLY, prioritizing the active chapter/topic
  let bestChapter =
    sourceChapters.find((c) => c.number === context.chapterNumber) ??
    sourceChapters[0];
  let bestTopic =
    bestChapter.topics.find((t) => t.id === context.topicId) ??
    bestChapter.topics[0];
  let bestScore = -1;

  for (const chap of sourceChapters) {
    for (const topic of chap.topics) {
      const haystack = `${chap.title} ${topic.title} ${topic.summary} ${topic.blocks
        .map((b) => `${b.heading ?? ""} ${b.text} ${b.analogy}`)
        .join(" ")}`.toLowerCase();

      let score = 0;
      for (const tok of tokens) {
        if (haystack.includes(tok)) score += 2;
      }
      if (chap.number === context.chapterNumber) score += 2;
      if (topic.id === context.topicId) score += 3;

      if (score > bestScore) {
        bestScore = score;
        bestChapter = chap;
        bestTopic = topic;
      }
    }
  }

  const firstBlock = bestTopic?.blocks[0];
  const rawParagraph = firstBlock
    ? stripTrickyTokens(firstBlock.text).split("\n\n")[0]
    : bestTopic?.summary || bestChapter.subtitle;

  const answer =
    mode === "simple"
      ? `${isConfused ? "That's totally okay! Let's take it one tiny step at a time. " : ""}${rawParagraph}`
      : `${rawParagraph}\n\n${
          bestTopic?.blocks[1]
            ? stripTrickyTokens(bestTopic.blocks[1].text).split("\n\n")[0]
            : bestChapter.lmrNotes[0] || ""
        }`.trim();

  const analogy = firstBlock?.analogy
    ? stripTrickyTokens(firstBlock.analogy)
    : "Imagine each concept as a stepping stone—master one small step before hopping to the next.";

  const matchingFormula = bestChapter.formulas[0];
  const formulaBlock: FormulaBlock | null = matchingFormula
    ? {
        equation: matchingFormula.formula,
        meaning: `${matchingFormula.name} (${matchingFormula.siUnit}) — ${matchingFormula.symbols}`,
      }
    : null;

  return {
    answer,
    analogy,
    formulaBlock,
    mascotMood: isConfused ? "encouraging" : "explaining",
    citations: [
      {
        book: "Science And Technology 1",
        chapter: bestChapter.number,
        page: bestChapter.number === 1 ? 1 : bestChapter.number * 15,
        section: bestTopic?.title || bestChapter.title,
        href: `/study/science-1/${bestChapter.id}`,
      },
    ],
    followUpQuestions: [
      "Explain this in super simple words",
      "Solve an example step-by-step",
      "What Board exam questions come from here?",
    ],
  };
}
