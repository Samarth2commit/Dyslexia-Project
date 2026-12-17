import { ConceptNode } from "@/types/udl";

export const RICH_TOPIC_LIBRARY: Record<string, ConceptNode> = {
  photosynthesis: {
    id: "concept-photosynthesis",
    title: "Photosynthesis",
    subject: "Bioenergetics · Guided Step",
    plainSummary:
      "Plants use green chlorophyll to trap sunlight, turning water and carbon dioxide into glucose sugar (food) and oxygen.",
    analogySummary:
      "Think of a leaf as a tiny solar-powered kitchen: sunlight is the stove, water and air are the ingredients, and sugar is the meal.",
    audioSummaryScript:
      "Photosynthesis is how plants make their own food. Green chlorophyll in leaves traps sunlight. That energy splits water and combines carbon dioxide into glucose sugar, releasing fresh oxygen into the air.",
    prerequisiteIds: ["concept-osmosis"],
    position: { x: 45, y: 30 },
    visualSource: "mermaid_fallback",
    autoAnimateDiagram: true,
    mermaidCode:
      "flowchart LR\n  A[Sunlight + Chlorophyll] --> B[Split Water Molecules]\n  B --> C[Capture CO2 Gas]\n  C --> D[Make Glucose + Oxygen]",
    animationSteps: [
      {
        step: 1,
        nodeId: "A",
        title: "Trap Sunlight",
        caption: "Green chlorophyll inside leaf chloroplasts absorbs sunlight energy.",
        analogy: "Like solar panels on a roof charging a battery.",
      },
      {
        step: 2,
        nodeId: "B",
        title: "Split Water (H2O)",
        caption: "Light energy splits water from the roots and releases oxygen gas.",
        analogy: "Like using electricity to split water into clean bubbles.",
      },
      {
        step: 3,
        nodeId: "C",
        title: "Pull in CO2",
        caption: "Tiny leaf pores (stomata) breathe in carbon dioxide from the air.",
        analogy: "Like opening a kitchen window to bring in fresh ingredients.",
      },
      {
        step: 4,
        nodeId: "D",
        title: "Bake Glucose Sugar",
        caption: "Hydrogen and CO2 combine to form glucose fuel for the plant.",
        analogy: "Baking simple ingredients into an energy bar the plant can store.",
      },
    ],
    microCards: [
      {
        id: "mc-pho-1",
        stepLabel: "Card 1 of 3 · Light Capture",
        title: "Solar Panels in Leaves (Chlorophyll)",
        plainMeaning:
          "Chlorophyll is the green pigment inside plant cells that catches sunlight energy and starts the food-making process.",
        analogyLine: "Roof solar panels turning bright sunbeams into usable power.",
        trickyWords: ["chlorophyll"],
        visualDiagramType: "atp-cycle",
      },
      {
        id: "mc-pho-2",
        stepLabel: "Card 2 of 3 · Splitting Water",
        title: "Water In, Oxygen Out",
        plainMeaning:
          "Using trapped sunlight, the plant splits water molecules—keeping the energy and releasing oxygen gas into the air for us to breathe.",
        analogyLine: "A clean kitchen exhaust fan letting out fresh air while cooking.",
        trickyWords: ["semi-permeable"],
        visualDiagramType: "osmosis-flow",
      },
      {
        id: "mc-pho-3",
        stepLabel: "Card 3 of 3 · Making Glucose",
        title: "Turning Air into Sugar Fuel",
        plainMeaning:
          "The plant combines carbon dioxide from the air with stored energy to build glucose sugar, which powers its growth.",
        analogyLine: "Packing solar energy into a portable lunchbox (glucose).",
        trickyWords: ["adenosine triphosphate"],
        visualDiagramType: "glycolysis",
      },
    ],
    examPrompt:
      "Explain the inputs, energy source, and outputs of photosynthesis in simple steps.",
    expectedKeywords: [
      "chlorophyll",
      "sunlight",
      "water",
      "carbon dioxide",
      "glucose",
      "oxygen",
    ],
    visualBlocks: [
      {
        id: "vb-pho-1",
        label: "Light Capture",
        role: "Trigger",
        sentenceFragment: "Chlorophyll in leaf chloroplasts absorbs sunlight energy",
      },
      {
        id: "vb-pho-2",
        label: "Water & Air",
        role: "Process",
        sentenceFragment: "to split water from the roots and combine it with carbon dioxide from the air,",
      },
      {
        id: "vb-pho-3",
        label: "Sugar Assembly",
        role: "Mechanism",
        sentenceFragment: "storing that light energy inside chemical bonds",
      },
      {
        id: "vb-pho-4",
        label: "Glucose & Oxygen",
        role: "Outcome",
        sentenceFragment: "to produce glucose food for the plant and release oxygen gas.",
      },
    ],
    vivaQuestion:
      "What happens to a plant's sugar production if you place it in a dark closet, even if you water it?",
    vivaHint: "Think about which step needs sunlight to power the whole kitchen.",
  },
};

export function findRichTopicMatch(query: string): ConceptNode | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  if (q.includes("photo")) return RICH_TOPIC_LIBRARY.photosynthesis;
  return null;
}

export function isGenericDynamicResponse(concept: ConceptNode): boolean {
  return (
    concept.plainSummary.includes("A calm, step-by-step visual and audio walkthrough") ||
    concept.mermaidCode?.includes("Break Into Parts") === true
  );
}
