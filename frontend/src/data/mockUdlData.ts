import {
  ConceptNode,
  CoStudyPeer,
  GlossaryTerm,
  GrowthMilestone,
  MasteryState,
  Student,
} from "@/types/udl";

export const INITIAL_STUDENT: Student = {
  id: "stu-01",
  name: "Samarth",
  readerPreferences: {
    font: "lexend",
    tint: "warm-cream",
    fontSize: 18,
    lineHeight: 1.85,
    letterSpacing: 0.03,
    readingRuler: true,
  },
  preferredModality: "visual",
  activeDaysCount: 11,
  graceDaysRemaining: 2,
};

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: "gl-1",
    conceptId: "concept-cell-resp",
    word: "mitochondria",
    syllables: "mi · to · chon · dri · a",
    simpleDefinition:
      "Tiny power stations inside a cell that turn sugar into usable cell energy.",
    analogy: "Like a phone charger converting wall power into battery charge.",
    visualType: "battery",
  },
  {
    id: "gl-2",
    conceptId: "concept-cell-resp",
    word: "adenosine triphosphate",
    syllables: "a · den · o · sine  tri · phos · phate (ATP)",
    simpleDefinition:
      "The energy coin (ATP) that cells spend to move, grow, and repair.",
    analogy: "Like arcade tokens: food is cash, ATP is the token machines accept.",
    visualType: "battery",
  },
  {
    id: "gl-3",
    conceptId: "concept-cell-resp",
    word: "glycolysis",
    syllables: "gly · col · y · sis",
    simpleDefinition:
      "The first step where a 6-carbon sugar is split in half into two smaller pieces.",
    analogy: "Breaking a 6-square chocolate bar into two 3-square halves.",
    visualType: "catalyst",
  },
  {
    id: "gl-4",
    conceptId: "concept-enzymes",
    word: "substrate",
    syllables: "sub · strate",
    simpleDefinition:
      "The specific molecule that an enzyme grabs onto and transforms.",
    analogy: "The exact key that fits into a specific lock.",
    visualType: "catalyst",
  },
  {
    id: "gl-5",
    conceptId: "concept-enzymes",
    word: "denaturation",
    syllables: "de · na · tu · ra · tion",
    simpleDefinition:
      "When heat or acid bends an enzyme out of shape so it stops working.",
    analogy: "Melting a plastic key so it can no longer turn the lock.",
    visualType: "catalyst",
  },
  {
    id: "gl-6",
    conceptId: "concept-osmosis",
    word: "semi-permeable",
    syllables: "sem · i - per · me · a · ble",
    simpleDefinition:
      "A barrier with tiny holes that lets small water molecules pass, but blocks large ones.",
    analogy: "A kitchen strainer that lets water drain while keeping pasta inside.",
    visualType: "membrane",
  },
  {
    id: "gl-7",
    conceptId: "concept-osmosis",
    word: "concentration gradient",
    syllables: "con · cen · tra · tion  gra · di · ent",
    simpleDefinition:
      "A difference in how crowded molecules are between two sides of a barrier.",
    analogy: "People moving from a packed subway car into an empty car next door.",
    visualType: "gradient",
  },
  {
    id: "gl-8",
    conceptId: "concept-photosynthesis",
    word: "chlorophyll",
    syllables: "chlo · ro · phyll",
    simpleDefinition:
      "Green pigment in plant cells that captures light energy from the sun.",
    analogy: "Tiny green solar panels sitting on top of plant leaves.",
    visualType: "sunlight",
  },
];

export const CONCEPT_NODES: ConceptNode[] = [
  {
    id: "concept-osmosis",
    title: "Osmosis & Membranes",
    subject: "Cell Biology · Foundation",
    plainSummary:
      "Water naturally moves across a semi-permeable membrane from where water is plentiful to where solutes are crowded.",
    analogySummary:
      "Think of a crowded room opening a door to an empty hallway—things spread out until both sides feel balanced.",
    audioSummaryScript:
      "Osmosis is simply water moving across a semi-permeable membrane. Water travels from a less crowded area to a more crowded area to balance both sides, without using any cell energy.",
    prerequisiteIds: [],
    position: { x: 18, y: 28 },
    microCards: [
      {
        id: "mc-osm-1",
        stepLabel: "Card 1 of 2 · The Barrier",
        title: "Selective Gatekeeping",
        plainMeaning:
          "Cell membranes are semi-permeable: tiny water molecules slip through easily, while large salt or sugar particles stay behind.",
        analogyLine: "A window screen lets cool breeze in, but keeps bugs outside.",
        trickyWords: ["semi-permeable"],
        visualDiagramType: "osmosis-flow",
      },
      {
        id: "mc-osm-2",
        stepLabel: "Card 2 of 2 · The Flow",
        title: "Following the Gradient",
        plainMeaning:
          "Water follows the concentration gradient passively, moving toward the saltier or sweeter side until both sides reach balance.",
        analogyLine: "Like a dry sponge soaking up water from a puddle.",
        trickyWords: ["concentration gradient"],
        visualDiagramType: "osmosis-flow",
      },
    ],
    examPrompt: "Explain how water moves during osmosis and why no ATP is required.",
    expectedKeywords: ["semi-permeable", "membrane", "concentration gradient", "passive", "balance"],
    visualBlocks: [
      {
        id: "vb-osm-1",
        label: "Semi-Permeable Barrier",
        role: "Trigger",
        sentenceFragment: "Across a semi-permeable cell membrane,",
      },
      {
        id: "vb-osm-2",
        label: "Water Flow",
        role: "Process",
        sentenceFragment: "water molecules move down their concentration gradient",
      },
      {
        id: "vb-osm-3",
        label: "Zero Energy Cost",
        role: "Mechanism",
        sentenceFragment: "through passive transport without spending cellular ATP,",
      },
      {
        id: "vb-osm-4",
        label: "Equilibrium",
        role: "Outcome",
        sentenceFragment: "until solute levels on both sides reach equilibrium.",
      },
    ],
    vivaQuestion:
      "If you place a fresh grape into very salty water, what happens to the water inside the grape—and why?",
    vivaHint: "Compare where water is more crowded: inside the grape or in the salty cup.",
  },
  {
    id: "concept-enzymes",
    title: "Enzyme Catalysis",
    subject: "Biochemistry · Core",
    plainSummary:
      "Enzymes are protein helpers that speed up chemical reactions by lowering the starting energy needed.",
    analogySummary:
      "Like a tunnel through a mountain—you still reach the other side, just with way less climbing.",
    audioSummaryScript:
      "Enzymes are biological catalysts. Each enzyme has an active site shaped for one specific substrate. If temperature or pH gets too extreme, denaturation bends that shape and stops the reaction.",
    prerequisiteIds: [],
    position: { x: 18, y: 72 },
    microCards: [
      {
        id: "mc-enz-1",
        stepLabel: "Card 1 of 2 · Lock & Key",
        title: "One Enzyme, One Substrate",
        plainMeaning:
          "An enzyme's active site matches the exact 3D shape of its substrate, holding it in place so the reaction happens fast.",
        analogyLine: "Only the right key turns the deadbolt.",
        trickyWords: ["substrate"],
        visualDiagramType: "enzyme-lock",
      },
      {
        id: "mc-enz-2",
        stepLabel: "Card 2 of 2 · Heat Limits",
        title: "Shape Matters (Denaturation)",
        plainMeaning:
          "Excess heat causes denaturation—unfolding the enzyme's shape so the substrate no longer fits.",
        analogyLine: "An egg white turning solid in a hot pan cannot turn back.",
        trickyWords: ["denaturation", "substrate"],
        visualDiagramType: "enzyme-lock",
      },
    ],
    examPrompt: "Describe how an enzyme speeds up a reaction and what happens at very high temperatures.",
    expectedKeywords: ["active site", "substrate", "activation energy", "denaturation", "shape"],
    visualBlocks: [
      {
        id: "vb-enz-1",
        label: "Specific Binding",
        role: "Trigger",
        sentenceFragment: "A specific substrate binds to the enzyme's complementary active site,",
      },
      {
        id: "vb-enz-2",
        label: "Lower Energy Barrier",
        role: "Process",
        sentenceFragment: "which lowers the activation energy required for the reaction to proceed.",
      },
      {
        id: "vb-enz-3",
        label: "Thermal Disruption",
        role: "Mechanism",
        sentenceFragment: "However, excessive heat causes denaturation of the protein bonds,",
      },
      {
        id: "vb-enz-4",
        label: "Loss of Function",
        role: "Outcome",
        sentenceFragment: "altering the active site shape so the substrate can no longer bind.",
      },
    ],
    vivaQuestion:
      "Why does an enzyme get reused after a reaction finishes instead of being used up?",
    vivaHint: "Think about what happens to a key after it unlocks a door.",
  },
  {
    id: "concept-photosynthesis",
    title: "Photosynthesis",
    subject: "Bioenergetics · Input",
    plainSummary:
      "Plants use chlorophyll to trap sunlight, turning water and carbon dioxide into glucose sugar and oxygen.",
    analogySummary:
      "Solar-powered kitchens that bake sunlight, air, and water into sugar fuel.",
    audioSummaryScript:
      "Photosynthesis captures sunlight using green chlorophyll. Inside the chloroplast, light energy splits water and combines carbon dioxide into glucose sugar, releasing oxygen as a helpful byproduct.",
    prerequisiteIds: ["concept-osmosis"],
    position: { x: 52, y: 28 },
    microCards: [
      {
        id: "mc-pho-1",
        stepLabel: "Card 1 of 2 · Capturing Light",
        title: "Solar Panels in Leaves",
        plainMeaning:
          "Chlorophyll absorbs red and blue sunlight, powering the split of water molecules and releasing oxygen.",
        analogyLine: "Roof solar panels charging a home battery during the day.",
        trickyWords: ["chlorophyll"],
        visualDiagramType: "atp-cycle",
      },
    ],
    examPrompt: "Summarize the inputs, energy source, and outputs of photosynthesis.",
    expectedKeywords: ["chlorophyll", "sunlight", "carbon dioxide", "water", "glucose", "oxygen"],
    visualBlocks: [
      {
        id: "vb-pho-1",
        label: "Light Capture",
        role: "Trigger",
        sentenceFragment: "Chlorophyll pigments in leaf chloroplasts absorb sunlight energy",
      },
      {
        id: "vb-pho-2",
        label: "Raw Ingredients",
        role: "Process",
        sentenceFragment: "to combine water from the roots and carbon dioxide from the air",
      },
      {
        id: "vb-pho-3",
        label: "Chemical Storage",
        role: "Mechanism",
        sentenceFragment: "through enzyme-driven reactions in the stroma,",
      },
      {
        id: "vb-pho-4",
        label: "Sugar & Oxygen",
        role: "Outcome",
        sentenceFragment: "producing glucose for plant energy and releasing oxygen gas.",
      },
    ],
    vivaQuestion:
      "Where does the oxygen gas released by a plant actually come from—water or carbon dioxide?",
    vivaHint: "Remember what light energy splits during the very first step!",
  },
  {
    id: "concept-cell-resp",
    title: "Cellular Respiration",
    subject: "Bioenergetics · Core",
    plainSummary:
      "Cells break down glucose with oxygen inside mitochondria to mint usable adenosine triphosphate (ATP) energy coins.",
    analogySummary:
      "Like cashing a big paycheck (glucose) into small everyday coins (ATP) that every machine in the cell can spend.",
    audioSummaryScript:
      "Cellular respiration converts glucose into ATP. First, glycolysis splits sugar in the cytoplasm. Then, inside the mitochondria, oxygen helps generate a large burst of adenosine triphosphate, releasing carbon dioxide and water.",
    prerequisiteIds: ["concept-enzymes", "concept-photosynthesis"],
    position: { x: 64, y: 66 },
    microCards: [
      {
        id: "mc-cr-1",
        stepLabel: "Card 1 of 3 · Splitting Sugar",
        title: "Glycolysis in the Cytoplasm",
        plainMeaning:
          "Before entering the mitochondria, glycolysis splits one glucose molecule into two smaller pyruvate pieces, making a quick 2 ATP.",
        analogyLine: "Breaking a $10 bill into two $5 bills before entering the arcade.",
        trickyWords: ["glycolysis", "mitochondria", "adenosine triphosphate"],
        visualDiagramType: "glycolysis",
      },
      {
        id: "mc-cr-2",
        stepLabel: "Card 2 of 3 · The Powerhouse",
        title: "Mitochondria & Oxygen Boost",
        plainMeaning:
          "Inside the mitochondria, oxygen pulls electrons along a chain, multiplying energy output up to ~36 adenosine triphosphate molecules.",
        analogyLine: "A turbocharger boosting a small engine into high gear.",
        trickyWords: ["mitochondria", "adenosine triphosphate"],
        visualDiagramType: "mitochondria",
      },
      {
        id: "mc-cr-3",
        stepLabel: "Card 3 of 3 · Spending Energy",
        title: "Why Cells Need ATP",
        plainMeaning:
          "Cells cannot burn raw glucose directly for muscle contraction or nerve signals—they spend adenosine triphosphate (ATP) one reaction at a time.",
        analogyLine: "Vending machines only take coins, not whole gold bars.",
        trickyWords: ["adenosine triphosphate"],
        visualDiagramType: "atp-cycle",
      },
    ],
    examPrompt:
      "Explain the two main stages of aerobic cellular respiration and why cells convert glucose into ATP.",
    expectedKeywords: [
      "glycolysis",
      "cytoplasm",
      "mitochondria",
      "oxygen",
      "ATP",
      "glucose",
    ],
    visualBlocks: [
      {
        id: "vb-cr-1",
        label: "Glycolysis Split",
        role: "Trigger",
        sentenceFragment: "First, glycolysis splits glucose into pyruvate in the cytoplasm,",
      },
      {
        id: "vb-cr-2",
        label: "Mitochondrial Entry",
        role: "Process",
        sentenceFragment: "which enters the mitochondria where oxygen drives the electron transport chain,",
      },
      {
        id: "vb-cr-3",
        label: "ATP Minting",
        role: "Mechanism",
        sentenceFragment: "converting chemical bond energy into ~36 molecules of adenosine triphosphate (ATP)",
      },
      {
        id: "vb-cr-4",
        label: "Clean Byproducts",
        role: "Outcome",
        sentenceFragment: "while releasing carbon dioxide and water as cellular byproducts.",
      },
    ],
    vivaQuestion:
      "If a muscle cell suddenly runs low on oxygen during a sprint, which stage can still keep running briefly?",
    vivaHint: "Think about the first stage that happens outside the mitochondria!",
  },
];

export const INITIAL_MASTERY: MasteryState[] = [
  {
    studentId: "stu-01",
    conceptId: "concept-osmosis",
    status: "exam-ready",
    visualAffinity: 0.82,
    audioAffinity: 0.45,
    analogyAffinity: 0.76,
    recoveryCount: 1,
    wordLookups: 2,
  },
  {
    studentId: "stu-01",
    conceptId: "concept-enzymes",
    status: "recovering",
    visualAffinity: 0.68,
    audioAffinity: 0.61,
    analogyAffinity: 0.8,
    recoveryCount: 2,
    wordLookups: 4,
  },
  {
    studentId: "stu-01",
    conceptId: "concept-photosynthesis",
    status: "exam-ready",
    visualAffinity: 0.74,
    audioAffinity: 0.52,
    analogyAffinity: 0.69,
    recoveryCount: 0,
    wordLookups: 1,
  },
  {
    studentId: "stu-01",
    conceptId: "concept-cell-resp",
    status: "exploring",
    visualAffinity: 0.78,
    audioAffinity: 0.58,
    analogyAffinity: 0.72,
    recoveryCount: 0,
    wordLookups: 3,
  },
];

export const INITIAL_MILESTONES: GrowthMilestone[] = [
  {
    id: "gm-1",
    studentId: "stu-01",
    badgeType: "recovery",
    title: "Bounced Back on Enzymes",
    reflectionNote:
      "Took a 2-day break, used a grace day without losing momentum, and rebuilt Enzyme Catalysis from the Lock & Key analogy.",
    unlockedAt: "2 days ago",
  },
  {
    id: "gm-2",
    studentId: "stu-01",
    badgeType: "bridge",
    title: "Voice-to-Exam Translator",
    reflectionNote:
      "Spoke Osmosis in plain everyday words and turned it into a clean 4-step structured exam answer.",
    unlockedAt: "4 days ago",
  },
  {
    id: "gm-3",
    studentId: "stu-01",
    badgeType: "calm-focus",
    title: "Quiet 25m Co-Study",
    reflectionNote:
      "Completed a calm reading session in Warm Cream tint with zero timer pressure.",
    unlockedAt: "Yesterday",
  },
];

export const CO_STUDY_PEERS: CoStudyPeer[] = [
  {
    id: "peer-1",
    alias: "Quiet Owl",
    focusTopic: "Cellular Respiration",
    status: "reading",
    minutesQuiet: 18,
  },
  {
    id: "peer-2",
    alias: "Calm Cedar",
    focusTopic: "Enzyme Catalysis",
    status: "building-blocks",
    minutesQuiet: 32,
  },
  {
    id: "peer-3",
    alias: "Soft Tide",
    focusTopic: "Osmosis & Membranes",
    status: "listening",
    minutesQuiet: 11,
  },
];
