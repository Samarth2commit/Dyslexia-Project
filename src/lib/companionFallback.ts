import { SCIENCE1_CHAPTERS, TRICKY_WORDS } from "@/data/science1-data";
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

  // Score topics from SCIENCE1_CHAPTERS, prioritizing the active chapter/topic
  let bestChapter =
    SCIENCE1_CHAPTERS.find((c) => c.number === context.chapterNumber) ??
    SCIENCE1_CHAPTERS[0];
  let bestTopic =
    bestChapter.topics.find((t) => t.id === context.topicId) ??
    bestChapter.topics[0];
  let bestScore = -1;

  for (const chap of SCIENCE1_CHAPTERS) {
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
