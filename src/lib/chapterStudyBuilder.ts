import {
  SCIENCE1_CHAPTERS,
  type DiagramType,
  type ScienceChapter,
  type SimulationType,
} from "@/data/science1-data";

function resolveChapterModelTypes(
  subjectId: string,
  chapterId: string,
  cleanTitle: string
): { diagramType: DiagramType; simulationType: SimulationType } {
  const lower = `${chapterId} ${cleanTitle}`.toLowerCase();
  if (subjectId === "algebra") {
    if (lower.includes("alg-1") || lower.includes("linear")) {
      return { diagramType: "algebra-linear-graph", simulationType: "algebra-linear-sim" };
    }
    if (lower.includes("alg-2") || lower.includes("quadratic")) {
      return { diagramType: "algebra-quadratic-parabola", simulationType: "algebra-quadratic-sim" };
    }
    if (lower.includes("alg-3") || lower.includes("arithmetic") || lower.includes("progression")) {
      return { diagramType: "algebra-ap-jumps", simulationType: "algebra-ap-sim" };
    }
    if (lower.includes("alg-4") || lower.includes("alg-5") || lower.includes("probab")) {
      return { diagramType: "algebra-probability-spinner", simulationType: "algebra-probability-sim" };
    }
    return { diagramType: "math-step-flow", simulationType: "math-formula-explorer" };
  }
  if (subjectId === "geometry") {
    return { diagramType: "math-step-flow", simulationType: "math-formula-explorer" };
  }
  return { diagramType: "heat-phase-graph", simulationType: "gravity-calculator" };
}
import { SCIENCE2_CHAPTERS } from "@/data/science2-data";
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
  if (subjectId === "science-2") {
    const subj = SSC_SUBJECTS.find((s) => s.id === "science-2");
    const ch = subj ? getSubjectChapters(subj).find((c) => c.id === chapterId) : null;
    if (ch) {
      const matched = SCIENCE2_CHAPTERS.find(
        (sc) =>
          String(sc.number) === String(ch.number) ||
          sc.title.toLowerCase() === ch.title.toLowerCase()
      );
      if (matched) return `/study/science-2/${matched.id}`;
    }
    const direct = SCIENCE2_CHAPTERS.find((sc) => sc.id === chapterId);
    if (direct) return `/study/science-2/${direct.id}`;
    return `/study/science-2/heredity-and-evolution`;
  }
  return `/study/${subjectId}/${chapterId}`;
}

/**
 * Builds a complete, dyslexia-friendly Study Mode chapter workspace
 * for any built-in SSC subject (Algebra, Geometry, English, Geography, etc.).
 */
const ALGEBRA_CHAPTER_PRESETS: Record<
  string,
  {
    summary: string;
    heading1: string;
    text1: string;
    analogy1: string;
    heading2: string;
    text2: string;
    analogy2: string;
    formulaName: string;
    formula: string;
    symbols: string;
    exampleProblem: string;
    exampleGiven: string[];
    exampleSteps: string[];
    exampleAnswer: string;
    quizQuestion: string;
    quizOptions: string[];
    quizCorrect: number;
    quizExplanation: string;
  }
> = {
  "alg-1": {
    summary:
      "Solve two-variable linear equations (ax + by = c) using elimination, Cramer's determinant rule, and graphical intersection.",
    heading1: "Standard Form & Simultaneous Elimination",
    text1:
      "A linear equation in two variables has the form ax + by = c where a, b are not both zero. To solve two equations together, match the coefficient of one variable and add or subtract the equations to eliminate it.",
    analogy1:
      "Think of buying 2 notebooks + 1 pen for ₹50 and 1 notebook + 1 pen for ₹30 — subtracting the two bills immediately reveals 1 notebook costs ₹20!",
    heading2: "Cramer's Rule (Determinant Method)",
    text2:
      "Write equations as a₁x + b₁y = c₁ and a₂x + b₂y = c₂. Compute D = a₁b₂ - a₂b₁, Dx = c₁b₂ - c₂b₁, and Dy = a₁c₂ - a₂c₁. Then x = Dx / D and y = Dy / D (provided D ≠ 0).",
    analogy2:
      "Cramer's rule is like a 3-slot vending machine: plug coefficients into D, Dx, Dy and divide to get x and y directly.",
    formulaName: "Cramer's Rule",
    formula: "D = a₁b₂ − a₂b₁ ,  x = Dx / D ,  y = Dy / D",
    symbols: "a₁, b₁, c₁ from eq (1); a₂, b₂, c₂ from eq (2); D ≠ 0",
    exampleProblem: "Find D for 3x + 2y = 29 and 5x − y = 18.",
    exampleGiven: ["a₁ = 3, b₁ = 2", "a₂ = 5, b₂ = −1"],
    exampleSteps: [
      "Write determinant D = |3  2; 5  −1| (½ Mark).",
      "Cross-multiply: D = (3 × −1) − (2 × 5) = −3 − 10 (1 Mark).",
      "Therefore D = −13 (½ Mark).",
    ],
    exampleAnswer: "D = −13",
    quizQuestion: "In Cramer's rule, what condition is required for a unique solution (x, y)?",
    quizOptions: ["D = 0", "D ≠ 0", "Dx = 0", "c₁ = c₂"],
    quizCorrect: 1,
    quizExplanation: "Since x = Dx / D and y = Dy / D, division requires D ≠ 0.",
  },
  "alg-2": {
    summary:
      "Solve quadratic equations (ax² + bx + c = 0) by factorization, formula method, and check root nature with discriminant Δ = b² − 4ac.",
    heading1: "Standard Form & Factorization",
    text1:
      "Any equation of the form ax² + bx + c = 0 (a ≠ 0) is a quadratic equation. To factorize, split the middle term bx into two numbers whose product equals a × c and sum equals b.",
    analogy1:
      "Finding two split numbers is like finding two friends whose ages add up to b and multiply to a×c.",
    heading2: "Quadratic Formula & Discriminant (Δ)",
    text2:
      "When factorization is tricky, use x = (−b ± √(b² − 4ac)) / 2a. The discriminant Δ = b² − 4ac tells root nature: Δ > 0 gives real & unequal roots, Δ = 0 gives real & equal roots, and Δ < 0 gives non-real roots.",
    analogy2:
      "The discriminant Δ acts like a traffic light for roots: green (>0) means two distinct roots, amber (=0) means one repeated root, red (<0) means no real roots.",
    formulaName: "Quadratic Formula & Discriminant",
    formula: "x = (−b ± √(b² − 4ac)) / 2a   |   Δ = b² − 4ac",
    symbols: "a = coeff of x², b = coeff of x, c = constant term (a ≠ 0)",
    exampleProblem: "Find the discriminant Δ of x² + 5x + 6 = 0 and state root nature.",
    exampleGiven: ["a = 1, b = 5, c = 6"],
    exampleSteps: [
      "State Δ = b² − 4ac (½ Mark).",
      "Substitute: Δ = 5² − 4(1)(6) = 25 − 24 = 1 (1 Mark).",
      "Since Δ > 0, roots are real and unequal (½ Mark).",
    ],
    exampleAnswer: "Δ = 1 (Real and unequal roots)",
    quizQuestion: "If Δ = b² − 4ac = 0 for a quadratic equation, its roots are:",
    quizOptions: ["Not real", "Real and unequal", "Real and equal", "Always zero"],
    quizCorrect: 2,
    quizExplanation: "When Δ = 0, √Δ = 0, so both roots equal −b / 2a (real and equal).",
  },
  "alg-3": {
    summary:
      "Identify Arithmetic Progressions with common difference d, find the nth term tₙ, and compute the sum of n terms Sₙ.",
    heading1: "Common Difference (d) & nth Term (tₙ)",
    text1:
      "In an Arithmetic Progression (A.P.), each term after the first increases or decreases by a constant difference d = t₂ − t₁. Any nth term is found directly using tₙ = a + (n − 1)d.",
    analogy1:
      "Imagine saving ₹100 on day 1 and adding ₹20 every day — d = 20 is your fixed daily step!",
    heading2: "Sum of First n Terms (Sₙ)",
    text2:
      "To add the first n terms quickly without adding one by one, use Sₙ = (n / 2)[2a + (n − 1)d], or Sₙ = (n / 2)(t₁ + tₙ) when the last term is known.",
    analogy2:
      "Pairing the first and last terms is like folding a number line in half so every pair adds to the exact same total.",
    formulaName: "A.P. nth Term & Sum",
    formula: "tₙ = a + (n − 1)d   |   Sₙ = (n/2)[2a + (n − 1)d]",
    symbols: "a = first term (t₁), d = common difference, n = term count",
    exampleProblem: "Find the 10th term of the A.P. 3, 7, 11, 15, ...",
    exampleGiven: ["a = 3", "d = 7 − 3 = 4", "n = 10"],
    exampleSteps: [
      "State tₙ = a + (n − 1)d (½ Mark).",
      "Substitute: t₁₀ = 3 + (10 − 1) × 4 = 3 + 36 (1 Mark).",
      "Therefore t₁₀ = 39 (½ Mark).",
    ],
    exampleAnswer: "t₁₀ = 39",
    quizQuestion: "For the A.P. 10, 7, 4, 1, ..., what is the common difference d?",
    quizOptions: ["3", "−3", "7", "10"],
    quizCorrect: 1,
    quizExplanation: "d = t₂ − t₁ = 7 − 10 = −3.",
  },
  "alg-4": {
    summary:
      "Calculate GST (CGST & SGST) on goods and services, Input Tax Credit (ITC), and returns on shares and mutual funds.",
    heading1: "GST, CGST & SGST Calculation",
    text1:
      "GST is split equally between Central GST (CGST) and State GST (SGST), so CGST = SGST = GST / 2. Input Tax Credit (ITC) reduces payable GST: Payable GST = Output Tax − Input Tax Credit.",
    analogy1:
      "Think of a shopkeeper paying ₹100 tax when buying stock and collecting ₹150 from a customer — they only pay the ₹50 difference to the government!",
    heading2: "Shares, Dividend & Mutual Funds",
    text2:
      "Face Value (FV) is printed on the share certificate, while Market Value (MV) is its trading price. Dividend is always calculated on Face Value, and Rate of Return = (Dividend Income / Sum Invested) × 100%.",
    analogy2:
      "Face Value is like the MRP printed on a ticket, while Market Value is what buyers actually pay today.",
    formulaName: "GST & Rate of Return",
    formula: "Payable GST = Output Tax − ITC   |   RoR = (Dividend / Investment) × 100",
    symbols: "CGST = SGST = ½ GST; Dividend is always computed on Face Value (FV)",
    exampleProblem: "If total GST rate on a watch is 18% and taxable value is ₹2,000, find CGST and SGST.",
    exampleGiven: ["Taxable value = ₹2,000", "GST rate = 18%"],
    exampleSteps: [
      "CGST rate = SGST rate = 18% / 2 = 9% (½ Mark).",
      "CGST = 9% of ₹2,000 = ₹180 (1 Mark).",
      "Therefore CGST = ₹180 and SGST = ₹180 (½ Mark).",
    ],
    exampleAnswer: "CGST = ₹180, SGST = ₹180",
    quizQuestion: "On which value is a company's dividend on shares always calculated?",
    quizOptions: ["Market Value (MV)", "Face Value (FV)", "Brokerage", "CGST"],
    quizCorrect: 1,
    quizExplanation: "Dividend is always declared as a percentage of the share's Face Value (FV).",
  },
  "alg-5": {
    summary:
      "List sample spaces S for coins, dice, and cards, count event outcomes n(A), and compute probability P(A) = n(A) / n(S).",
    heading1: "Random Experiment & Sample Space (S)",
    text1:
      "A random experiment has known possible outcomes that cannot be predicted with certainty. The set of all possible outcomes is the sample space S, and its count is written n(S).",
    analogy1:
      "Before rolling a Ludo die, S = {1, 2, 3, 4, 5, 6} is the full menu of 6 possible landings, so n(S) = 6.",
    heading2: "Probability Formula & Range",
    text2:
      "For an event A, P(A) = n(A) / n(S). Probability is always between 0 and 1 (0% to 100%). An impossible event has P = 0 and a sure event has P = 1.",
    analogy2:
      "Think of probability as the slice of a pizza: n(A) slices out of n(S) total equal slices.",
    formulaName: "Probability of Event A",
    formula: "P(A) = n(A) / n(S)   (0 ≤ P(A) ≤ 1)",
    symbols: "n(A) = outcomes favorable to event A, n(S) = total outcomes",
    exampleProblem: "One die is rolled. Find the probability of getting an even number.",
    exampleGiven: ["S = {1, 2, 3, 4, 5, 6}, n(S) = 6", "Event A (even) = {2, 4, 6}, n(A) = 3"],
    exampleSteps: [
      "Write S and n(S) = 6, Event A and n(A) = 3 (1 Mark).",
      "Apply P(A) = n(A) / n(S) = 3 / 6 = 1 / 2 (1 Mark).",
    ],
    exampleAnswer: "P(A) = 1/2",
    quizQuestion: "Two coins are tossed simultaneously. What is n(S)?",
    quizOptions: ["2", "3", "4", "6"],
    quizCorrect: 2,
    quizExplanation: "S = {HH, HT, TH, TT}, so there are n(S) = 4 outcomes.",
  },
  "alg-6": {
    summary:
      "Compute Mean (direct, assumed mean, step-deviation), Median, and Mode for grouped frequency data, and read Histograms and Pie Diagrams.",
    heading1: "Mean by Direct & Assumed Mean Methods",
    text1:
      "For grouped data, find class marks xᵢ = (Lower + Upper) / 2. Direct Mean x̄ = Σ(fᵢxᵢ) / Σfᵢ. For large numbers, use Assumed Mean: x̄ = A + (Σfᵢdᵢ / Σfᵢ) where dᵢ = xᵢ − A.",
    analogy1:
      "Assumed Mean is like guessing everyone scored around 50 marks and only adding up the small differences (+2, -3) instead of huge numbers.",
    heading2: "Median, Mode & Pie Diagrams",
    text2:
      "Median splits sorted data in half using cumulative frequency (cf). Mode is the class with highest frequency. In a Pie Diagram, central angle θ = (Component / Total) × 360°.",
    analogy2:
      "A Pie Diagram is a 360° circular cake where each category gets a slice proportional to its share of the total.",
    formulaName: "Mean & Pie Central Angle",
    formula: "x̄ = Σ(fᵢxᵢ) / Σfᵢ   |   θ = (Component / Total) × 360°",
    symbols: "xᵢ = class mark, fᵢ = frequency, θ = pie chart central angle",
    exampleProblem: "In a pie diagram, 25% of students prefer Algebra. Find the central angle θ.",
    exampleGiven: ["Share = 25 out of 100"],
    exampleSteps: [
      "State θ = (Component / Total) × 360° (½ Mark).",
      "Substitute: θ = (25 / 100) × 360° = 90° (1½ Marks).",
    ],
    exampleAnswer: "Central angle θ = 90°",
    quizQuestion: "What is the sum of all central angles in a complete Pie Diagram?",
    quizOptions: ["100°", "180°", "270°", "360°"],
    quizCorrect: 3,
    quizExplanation: "A full circle has 360°, so all sector angles in a pie diagram sum to 360°.",
  },
};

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
  const preset = ALGEBRA_CHAPTER_PRESETS[chapter.id];

  return {
    id: chapter.id,
    number: chapterNum,
    title: cleanTitle,
    subtitle: `${subject.name} · Ch ${chapter.number} (${chapter.estimatedMinutes} min calm study)`,
    accentBg: subject.bgColor,
    accentFill: "#FF8C69",
    audioSummary: preset
      ? preset.summary
      : `Calm step-by-step overview of ${cleanTitle} in ${subject.name}.`,
    topics: [
      {
        id: `${chapter.id}-t1`,
        number: `${chapter.number}.1`,
        title: preset ? preset.heading1 : `Core Intuition: ${cleanTitle}`,
        readMinutes: Math.max(4, Math.round(chapter.estimatedMinutes / 4)),
        summary: preset
          ? preset.summary
          : `Plain-language foundation for ${cleanTitle} in ${subject.name}, broken into short, calm chunks with everyday examples.`,
        blocks: [
          {
            id: `${chapter.id}-b1`,
            heading: preset ? preset.heading1 : "What is the Big Idea?",
            text: preset
              ? preset.text1
              : `${cleanTitle} is a foundational concept in ${subject.name} (10th SSC). Instead of memorizing long paragraphs, focus on the 1 core relationship and how each step connects.`,
            analogy: preset
              ? preset.analogy1
              : `Think of ${cleanTitle} like building with numbered LEGO blocks—once block 1 is locked in, block 2 fits naturally.`,
          },
          {
            id: `${chapter.id}-b2`,
            heading: preset ? preset.heading2 : "Step-by-Step Breakdown",
            text: preset
              ? preset.text2
              : `Break every problem or question in ${cleanTitle} into 3 short checkpoints: (1) Identify what is given, (2) Pick the matching rule or format, and (3) Write a crisp conclusion.`,
            analogy: preset
              ? preset.analogy2
              : "Just like following a 3-step recipe card without skipping any ingredient.",
          },
        ],
        ...resolveChapterModelTypes(subjectId, chapter.id, cleanTitle),
        diagramTitle: `${cleanTitle} — Visual Concept Map`,
        diagramCaption: `Visual step flow for ${cleanTitle} in ${subject.name}.`,
        simulationTitle: `${cleanTitle} Interactive Explorer`,
        solvedExamples: [
          {
            id: `${chapter.id}-ex1`,
            title: `Guided SSC Example: ${cleanTitle}`,
            problem: preset
              ? preset.exampleProblem
              : `Explain and apply the key rule of ${cleanTitle} cleanly for 2 Board marks.`,
            given: preset ? preset.exampleGiven : [`Chapter: ${cleanTitle}`, `Subject: ${subject.name}`],
            formula: preset
              ? preset.formula
              : "Step 1: State core rule -> Step 2: Apply clearly -> Step 3: Conclude",
            steps: preset
              ? preset.exampleSteps
              : [
                  `Write the plain definition or formula for ${cleanTitle} (½ Mark).`,
                  "Substitute or illustrate with a clear example (1 Mark).",
                  "Highlight the final answer with proper units or keywords (½ Mark).",
                ],
            answer: preset
              ? preset.exampleAnswer
              : `Complete 3-step Board-ready solution for ${cleanTitle}.`,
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
        ...resolveChapterModelTypes(subjectId, chapter.id, cleanTitle),
        diagramTitle: `${cleanTitle} — Exam Pattern`,
        diagramCaption: `How marks are awarded in ${cleanTitle}.`,
        simulationTitle: `${cleanTitle} Practice Check`,
        solvedExamples: [],
        youtubeVideos: [],
      },
    ],
    lmrNotes: [
      `Core Focus: Master ${preset ? preset.formulaName : cleanTitle} and 1 worked example.`,
      `Write answers in 3–4 short bullet steps for full SSC Board marking.`,
      `Estimated calm study time: ${chapter.estimatedMinutes} minutes.`,
    ],
    formulas: [
      {
        name: preset ? preset.formulaName : `${cleanTitle} Key Rule`,
        formula: preset ? preset.formula : "Given -> Rule / Method -> Final Answer",
        siUnit: "Board Standard",
        symbols: preset ? preset.symbols : `${subject.shortName} · Ch ${chapter.number}`,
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
        question: preset
          ? preset.exampleProblem
          : `State the main concept of ${cleanTitle} and write two key points from ${subject.name}.`,
        structuredAnswer: [
          { point: preset ? preset.formula : `Clear definition or core rule of ${cleanTitle}.`, markAllocation: "1 Mark" },
          { point: preset ? preset.exampleAnswer : "Supporting step, example, or neat conclusion.", markAllocation: "1 Mark" },
        ],
        verifiedSource: "Balbharati Textbook Exercise",
      },
    ],
    quiz: [
      {
        id: `${chapter.id}-q1`,
        topicId: `${chapter.id}-t1`,
        question: preset
          ? preset.quizQuestion
          : `What is the best dyslexia-friendly strategy to solve questions in ${cleanTitle}?`,
        options: preset
          ? preset.quizOptions
          : [
              "Write a single long paragraph without breaks",
              "Break into Given -> Rule -> Step-by-step Answer",
              "Skip the opening rule",
              "Memorize without understanding",
            ],
        correctIndex: preset ? preset.quizCorrect : 1,
        explanation: preset
          ? preset.quizExplanation
          : "Breaking answers into short, numbered steps earns full SSC Board marks and reduces cognitive load.",
        trickyWords: [],
      },
    ],
  };
}
