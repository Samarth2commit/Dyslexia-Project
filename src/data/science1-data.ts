export interface TrickyWord {
  key: string;
  word: string;
  syllables?: string;
  phonetic: string;
  ipa?: string;
  part_of_speech?: string;
  grammar_hint?: string;
  general_meaning?: string;
  context_meaning?: string;
  visual_cue?: string;
  plainMeaning: string;
  mentalPicture: string;
  pronunciationHint: string;
}

export interface TextbookCallout {
  type: "Try this" | "Use your brain power!" | "Do you know?" | "Always remember" | "Can you recall?";
  title: string;
  body: string;
}

export interface TextbookTable {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface AdaptiveBlock {
  id: string;
  heading?: string;
  /** Use [[key]] or [[key|displayText]] to mark clickable tricky words inline */
  text: string;
  analogy: string;
  derivationSteps?: string[];
  callout?: TextbookCallout;
  table?: TextbookTable;
}

export interface SolvedExample {
  id: string;
  title: string;
  problem: string;
  given: string[];
  formula: string;
  steps: string[];
  answer: string;
  markingBreakdown: {
    given: string;
    formula: string;
    substitution: string;
    finalAnswer: string;
  };
}

export interface DirectVideoEntry {
  id: string;
  title: string;
  channel: string;
  duration: string;
  videoId: string | null;
  videoUrl: string | null;
}

export type DiagramType =
  | "gravitation-apple-moon"
  | "circular-tangent"
  | "kepler-ellipse"
  | "universal-gravitation"
  | "tides-earth-moon"
  | "free-fall"
  | "periodic-triads"
  | "modern-periodic-blocks"
  | "periodic-trends"
  | "mass-conservation-flask"
  | "equation-balancer"
  | "reaction-types"
  | "redox-rusting"
  | "joule-heating"
  | "solenoid-field"
  | "electric-motor"
  | "ac-dc-wave"
  | "heat-phase-graph"
  | "regelation-wire"
  | "anomalous-water"
  | "calorimeter-exchange"
  | "glass-slab-refraction"
  | "prism-dispersion"
  | "total-internal-reflection"
  | "convex-ray-diagram"
  | "eye-defects"
  | "reactivity-series"
  | "froth-floatation"
  | "math-step-flow"
  | "algebra-linear-graph"
  | "algebra-quadratic-parabola"
  | "algebra-ap-jumps"
  | "algebra-probability-spinner"
  | "central-dogma"
  | "cellular-respiration-atp"
  | "green-energy-solar"
  | "food-chain-trophic"
  | "disaster-management-cycle";

export type SimulationType =
  | "gravity-calculator"
  | "earth-moon-jump"
  | "periodic-trend-slider"
  | "equation-balancer-sim"
  | "motor-polarity-sim"
  | "heat-phase-slider"
  | "tir-angle-slider"
  | "lens-object-slider"
  | "ore-separation-sim"
  | "math-formula-explorer"
  | "algebra-linear-sim"
  | "algebra-quadratic-sim"
  | "algebra-ap-sim"
  | "algebra-probability-sim"
  | "science2-codon-sim"
  | "science2-atp-sim"
  | "science2-solar-sim"
  | "science2-trophic-sim"
  | "science2-disaster-sim";

export interface ScienceTopic {
  id: string;
  number: string;
  title: string;
  readMinutes: number;
  summary: string;
  blocks: AdaptiveBlock[];
  diagramType: DiagramType;
  diagramTitle: string;
  diagramCaption: string;
  simulationType: SimulationType;
  simulationTitle: string;
  solvedExamples: SolvedExample[];
  youtubeVideos: DirectVideoEntry[];
}

export interface FormulaItem {
  name: string;
  formula: string;
  siUnit: string;
  symbols: string;
}

export interface PyqItem {
  id: string;
  chapterId: string;
  topicId: string;
  examYear: string;
  marks: 1 | 2 | 3 | 5;
  questionType:
    | "MCQ"
    | "Scientific Reason"
    | "Numerical"
    | "Diagram"
    | "Long Answer"
    | "Distinguish Between";
  question: string;
  structuredAnswer: { point: string; markAllocation: string }[];
  verifiedSource: "Maharashtra SSC Board Paper" | "Balbharati Textbook Exercise";
}

export interface QuizQuestion {
  id: string;
  topicId: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  trickyWords: string[];
}

export interface ScienceChapter {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  accentBg: string;
  accentFill: string;
  isStub?: boolean;
  topics: ScienceTopic[];
  lmrNotes: string[];
  formulas: FormulaItem[];
  pyqs: PyqItem[];
  audioSummary: string;
  quiz: QuizQuestion[];
}

export const TRICKY_WORDS: Record<string, TrickyWord> = {
  vertically: {
    key: "vertically",
    word: "vertically",
    syllables: "ver · ti · cal · ly",
    phonetic: "VER-tih-kuh-lee",
    ipa: "/ˈvɜː.tɪ.kəl.i/",
    part_of_speech: "Adverb",
    grammar_hint: "Describes HOW or in what direction an object moves.",
    general_meaning: "Going straight up and down, like a standing pole.",
    context_meaning: "In Gravitation: falling straight down toward Earth's centre.",
    visual_cue: "↕️",
    plainMeaning: "Going straight up and down, toward Earth's centre.",
    mentalPicture: "A plumb line or chalk falling straight down to the floor.",
    pronunciationHint: "VER-tih-kuh-lee",
  },
  phenomenon: {
    key: "phenomenon",
    word: "phenomenon",
    syllables: "phe · nom · e · non",
    phonetic: "fih-NOM-uh-non",
    ipa: "/fɪˈnɒm.ɪ.nən/",
    part_of_speech: "Noun",
    grammar_hint: "Names an observable natural event or fact.",
    general_meaning: "Something interesting that happens in nature and can be studied.",
    context_meaning: "In Gravitation: the natural pull that drops apples and guides planets.",
    visual_cue: "✨",
    plainMeaning: "An observable natural event that science can study.",
    mentalPicture: "Watching a rainbow form or an apple fall and asking why.",
    pronunciationHint: "fih-NOM-uh-non",
  },
  attractive: {
    key: "attractive",
    word: "attractive",
    syllables: "at · trac · tive",
    phonetic: "uh-TRAK-tiv",
    ipa: "/əˈtræk.tɪv/",
    part_of_speech: "Adjective",
    grammar_hint: "Describes a force that pulls objects together.",
    general_meaning: "Pulling things closer instead of pushing them away.",
    context_meaning: "In Gravitation: Earth always pulls masses inward, never repels them.",
    visual_cue: "🧲",
    plainMeaning: "Pulling things closer together rather than pushing apart.",
    mentalPicture: "Two magnets snapping toward each other across a desk.",
    pronunciationHint: "uh-TRAK-tiv",
  },
  perpendicular: {
    key: "perpendicular",
    word: "perpendicular",
    syllables: "per · pen · dic · u · lar",
    phonetic: "pur-pun-DIK-yuh-ler",
    ipa: "/ˌpɜː.pənˈdɪk.jʊ.lər/",
    part_of_speech: "Adjective",
    grammar_hint: "Describes the 90° angle between two lines or directions.",
    general_meaning: "Meeting or crossing at a square 90-degree corner.",
    context_meaning: "In Gravitation: a tangent meets the radius at 90°, and weight acts at 90° to the ground.",
    visual_cue: "📐",
    plainMeaning: "Meeting at an exact 90° right angle.",
    mentalPicture: "The corner of a notebook page where two edges meet squarely.",
    pronunciationHint: "pur-pun-DIK-yuh-ler",
  },
  tangential: {
    key: "tangential",
    word: "tangential",
    syllables: "tan · gen · tial",
    phonetic: "tan-JEN-shul",
    ipa: "/tænˈdʒen.ʃəl/",
    part_of_speech: "Adjective",
    grammar_hint: "Describes motion skimming along the outer edge of a curve.",
    general_meaning: "Moving straight along the edge of a circle at one point.",
    context_meaning: "In Circular Motion: the straight path a stone takes if the string breaks.",
    visual_cue: "↗️",
    plainMeaning: "Directed straight along the edge of a circle.",
    mentalPicture: "Water drops flying straight off a spinning bicycle tyre.",
    pronunciationHint: "tan-JEN-shul",
  },
  inversely: {
    key: "inversely",
    word: "inversely",
    syllables: "in · verse · ly",
    phonetic: "in-VURS-lee",
    ipa: "/ɪnˈvɜːs.li/",
    part_of_speech: "Adverb",
    grammar_hint: "Shows an opposite relationship: when one goes up, the other goes down.",
    general_meaning: "Changing in the opposite direction.",
    context_meaning: "In Newton's Law: as distance increases, gravitational force drops sharply.",
    visual_cue: "⚖️",
    plainMeaning: "Moving in the opposite way: one rises as the other falls.",
    mentalPicture: "A seesaw — when one side goes up, the other side goes down.",
    pronunciationHint: "in-VURS-lee",
  },
  proportional: {
    key: "proportional",
    word: "proportional",
    syllables: "pro · por · tion · al",
    phonetic: "pruh-POR-shun-ul",
    ipa: "/prəˈpɔː.ʃən.əl/",
    part_of_speech: "Adjective",
    grammar_hint: "Describes two quantities that scale together in a fixed ratio.",
    general_meaning: "Growing or shrinking at the same steady rate as something else.",
    context_meaning: "In Gravitation: doubling mass doubles the gravitational pull.",
    visual_cue: "📈",
    plainMeaning: "Changing at a matching steady ratio with another quantity.",
    mentalPicture: "Buying 2 samosas costs twice as much as 1 samosa.",
    pronunciationHint: "pruh-POR-shun-ul",
  },
  magnitude: {
    key: "magnitude",
    word: "magnitude",
    syllables: "mag · ni · tude",
    phonetic: "MAG-nih-tood",
    ipa: "/ˈmæɡ.nɪ.tjuːd/",
    part_of_speech: "Noun",
    grammar_hint: "Names the numerical size or strength of a quantity.",
    general_meaning: "How big or strong something is, as a number.",
    context_meaning: "In Gravitation: the strength of force (in Newtons) regardless of direction.",
    visual_cue: "📏",
    plainMeaning: "The size or numerical strength of a physical quantity.",
    mentalPicture: "The number on a weighing scale showing how heavy a bag is.",
    pronunciationHint: "MAG-nih-tood",
  },
  velocity: {
    key: "velocity",
    word: "velocity",
    syllables: "ve · loc · i · ty",
    phonetic: "vuh-LOS-ih-tee",
    ipa: "/vəˈlɒs.ə.ti/",
    part_of_speech: "Noun",
    grammar_hint: "Names speed combined with a specific direction.",
    general_meaning: "How fast something moves and which way it is going.",
    context_meaning: "In Gravitation: speed + direction changing continuously during free fall or orbit.",
    visual_cue: "🚀",
    plainMeaning: "Speed of an object in a specific direction.",
    mentalPicture: "A car speedometer (60 km/h) plus a compass arrow pointing North.",
    pronunciationHint: "vuh-LOS-ih-tee",
  },
  uniform: {
    key: "uniform",
    word: "uniform",
    syllables: "u · ni · form",
    phonetic: "YOO-nih-form",
    ipa: "/ˈjuː.nɪ.fɔːm/",
    part_of_speech: "Adjective",
    grammar_hint: "Describes something that stays steady and unchanging.",
    general_meaning: "Stayingly the same without sudden jumps or changes.",
    context_meaning: "In Circular Motion: moving at a constant speed around a circle.",
    visual_cue: "🔄",
    plainMeaning: "Steady and unchanged throughout.",
    mentalPicture: "The tip of a clock's second hand ticking at a steady pace.",
    pronunciationHint: "YOO-nih-form",
  },
  constant: {
    key: "constant",
    word: "constant",
    syllables: "con · stant",
    phonetic: "KON-stunt",
    ipa: "/ˈkɒn.stənt/",
    part_of_speech: "Adjective",
    grammar_hint: "Describes a value that never changes anywhere.",
    general_meaning: "Staying fixed at the exact same value all the time.",
    context_meaning: "In Gravitation: G (6.67 × 10⁻¹¹) stays identical across the entire universe.",
    visual_cue: "🔒",
    plainMeaning: "A fixed value that never changes.",
    mentalPicture: "Your house number stays the same even when you travel.",
    pronunciationHint: "KON-stunt",
  },
  equilibrium: {
    key: "equilibrium",
    word: "equilibrium",
    syllables: "e · qui · lib · ri · um",
    phonetic: "ee-kwih-LIB-ree-um",
    ipa: "/ˌiː.kwɪˈlɪb.ri.əm/",
    part_of_speech: "Noun",
    grammar_hint: "Names a state where opposing forces balance out.",
    general_meaning: "A state of perfect balance where nothing tips over.",
    context_meaning: "When upward normal force balances downward gravitational weight.",
    visual_cue: "⚖️",
    plainMeaning: "A balanced state where opposite forces cancel out.",
    mentalPicture: "A tug-of-war rope staying completely still when both teams pull equally.",
    pronunciationHint: "ee-kwih-LIB-ree-um",
  },
  gravitation: {
    key: "gravitation",
    word: "Gravitation",
    phonetic: "grav-ih-TAY-shun",
    plainMeaning:
      "The universal attractive force acting between any two objects that have mass anywhere in the universe.",
    mentalPicture:
      "Imagine Earth holding onto the Moon with an invisible elastic string so it never floats away.",
    pronunciationHint: "Pronounced: grav-ih-TAY-shun",
  },
  centripetal: {
    key: "centripetal",
    word: "Centripetal Force",
    phonetic: "sen-TRIP-ih-tul",
    plainMeaning:
      "A centre-seeking force acting on any object moving along a circle, directed towards the centre of the circle.",
    mentalPicture:
      "Spinning a stone tied to a string around your finger — your hand pulls inward toward the centre.",
    pronunciationHint: "Pronounced: sen-TRIP-ih-tul",
  },
  tangent: {
    key: "tangent",
    word: "Tangent",
    phonetic: "TAN-junt",
    plainMeaning:
      "A straight line touching a circle at a single point; it shows the velocity direction if the centripetal force stops.",
    mentalPicture:
      "Sparks flying straight off a rotating Diwali chakri at the exact outer edge.",
    pronunciationHint: "Pronounced: TAN-junt",
  },
  ellipse: {
    key: "ellipse",
    word: "Ellipse",
    phonetic: "ih-LIPS",
    plainMeaning:
      "A closed curve obtained when a cone is cut by an inclined plane; the sum of distances to its two focal points is constant.",
    mentalPicture:
      "A slightly stretched circle, like a running track or a planet's orbit around the Sun.",
    pronunciationHint: "Pronounced: ih-LIPS",
  },
  foci: {
    key: "foci",
    word: "Foci",
    phonetic: "FOH-sigh",
    plainMeaning:
      "The two fixed focal points inside an ellipse; in our solar system, the Sun sits at one of the foci.",
    mentalPicture:
      "Two pins fixed on a board with a loose loop of thread stretched around them to draw an oval.",
    pronunciationHint: "Pronounced: FOH-sigh (plural of focus)",
  },
  acceleration: {
    key: "acceleration",
    word: "Gravitational Acceleration (g)",
    phonetic: "ak-sel-uh-RAY-shun",
    plainMeaning:
      "The acceleration produced in any object due to Earth's gravitational force, directed vertically downwards (≈ 9.8 m/s²).",
    mentalPicture:
      "Dropping a cricket ball from a terrace — its speed increases by ~9.8 m/s every single second.",
    pronunciationHint: "Pronounced: ak-sel-uh-RAY-shun",
  },
  freefall: {
    key: "freefall",
    word: "Free Fall",
    phonetic: "FREE-fawl",
    plainMeaning:
      "Motion of an object when it moves solely under the influence of Earth's gravitational force (true free fall occurs in vacuum).",
    mentalPicture:
      "A stone and a feather dropped inside a vacuum tube hitting the bottom at the exact same instant.",
    pronunciationHint: "Pronounced: FREE-fawl",
  },
  escapevelocity: {
    key: "escapevelocity",
    word: "Escape Velocity",
    phonetic: "es-KAYP veh-LOS-ih-tee",
    plainMeaning:
      "The minimum initial upward velocity (11.2 km/s on Earth) needed for an object to overcome Earth's gravity forever.",
    mentalPicture:
      "Launching a spacecraft fast enough that Earth's gravity can never pull it back down.",
    pronunciationHint: "Pronounced: es-KAYP veh-LOS-ih-tee",
  },
  triads: {
    key: "triads",
    word: "Triads",
    phonetic: "TRY-adz",
    plainMeaning:
      "Dobereiner's groups of three chemically similar elements where the middle element's atomic mass equals the mean of the other two.",
    mentalPicture:
      "Three weights in a row (7, 23, 39) where the middle one equals the exact average of the ends.",
    pronunciationHint: "Pronounced: TRY-adz",
  },
  octaves: {
    key: "octaves",
    word: "Law of Octaves",
    phonetic: "OK-tivz",
    plainMeaning:
      "Newlands' observation that when elements are arranged by increasing atomic mass, every eighth element resembles the first.",
    mentalPicture:
      "Just like musical notes Sa, Re, Ga, Ma, Pa, Dha, Ni repeat at the eighth note Sa.",
    pronunciationHint: "Pronounced: OK-tivz",
  },
  valency: {
    key: "valency",
    word: "Valency",
    phonetic: "VAY-len-see",
    plainMeaning:
      "The combining capacity of an element, determined by the number of electrons present in its outermost (valence) shell.",
    mentalPicture:
      "Think of valency as the number of free hands an atom has to bond with other atoms.",
    pronunciationHint: "Pronounced: VAY-len-see",
  },
  electronegativity: {
    key: "electronegativity",
    word: "Electronegativity",
    phonetic: "ih-lek-troh-neg-uh-TIV-ih-tee",
    plainMeaning:
      "The tendency of an atom to attract electrons toward itself and form an anion (nonmetallic character).",
    mentalPicture:
      "A tug-of-war where fluorine and chlorine pull the electron rope hardest.",
    pronunciationHint: "Pronounced: ih-lek-troh-neg-uh-TIV-ih-tee",
  },
  precipitate: {
    key: "precipitate",
    word: "Precipitate",
    phonetic: "prih-SIP-ih-tayt",
    plainMeaning:
      "An insoluble solid formed during a chemical reaction in solution, indicated by a downward arrow (↓).",
    mentalPicture:
      "Adding lemon juice to warm milk — solid white curds separate out and settle down.",
    pronunciationHint: "Pronounced: prih-SIP-ih-tayt",
  },
  catalyst: {
    key: "catalyst",
    word: "Catalyst",
    phonetic: "KAT-uh-list",
    plainMeaning:
      "A substance in whose presence the rate of a chemical reaction increases without undergoing any chemical change itself.",
    mentalPicture:
      "A referee in a football match — speeds up the game cleanly without scoring or getting changed.",
    pronunciationHint: "Pronounced: KAT-uh-list",
  },
  endothermic: {
    key: "endothermic",
    word: "Endothermic",
    phonetic: "en-doh-THUR-mik",
    plainMeaning:
      "A process or chemical reaction in which heat is absorbed from the surroundings (making the container feel cool).",
    mentalPicture:
      "An ice cube melting on your palm — it absorbs heat from your skin, making your hand feel cold.",
    pronunciationHint: "Pronounced: en-doh-THUR-mik",
  },
  oxidation: {
    key: "oxidation",
    word: "Oxidation",
    phonetic: "ok-sih-DAY-shun",
    plainMeaning:
      "A chemical reaction in which a reactant combines with oxygen, loses hydrogen, or loses one or more electrons.",
    mentalPicture:
      "An iron gate forming reddish rust or a cut apple turning brown in air.",
    pronunciationHint: "Pronounced: ok-sih-DAY-shun",
  },
  corrosion: {
    key: "corrosion",
    word: "Corrosion",
    phonetic: "kuh-ROH-zhun",
    plainMeaning:
      "Damage to metals caused by oxidation from atmospheric moisture, oxygen, or gases (e.g., rusting of iron).",
    mentalPicture:
      "Reddish rust flaking off old iron railings after the monsoon season.",
    pronunciationHint: "Pronounced: kuh-ROH-zhun",
  },
  solenoid: {
    key: "solenoid",
    word: "Solenoid",
    phonetic: "SOH-luh-noyd",
    plainMeaning:
      "A copper wire with resistive coating wound in a chain of loops like a spring; produces a uniform magnetic field inside.",
    mentalPicture:
      "A notebook spiral wire carrying current — one end acts as North pole and the other as South pole.",
    pronunciationHint: "Pronounced: SOH-luh-noyd",
  },
  induction: {
    key: "induction",
    word: "Electromagnetic Induction",
    phonetic: "in-DUK-shun",
    plainMeaning:
      "Faraday's discovery that whenever magnetic lines of force passing through a coil change, an electric current is induced in it.",
    mentalPicture:
      "Moving a magnet near a copper coil generates electricity without any battery!",
    pronunciationHint: "Pronounced: in-DUK-shun",
  },
  latentheat: {
    key: "latentheat",
    word: "Latent Heat",
    phonetic: "LAY-tent heet",
    plainMeaning:
      "Heat energy absorbed or released at constant temperature during a change of state (solid↔liquid or liquid↔gas).",
    mentalPicture:
      "Heating ice at 0°C — the thermometer stays stuck at 0°C while all heat breaks solid bonds.",
    pronunciationHint: "Pronounced: LAY-tent heet",
  },
  regelation: {
    key: "regelation",
    word: "Regelation",
    phonetic: "ree-jeh-LAY-shun",
    plainMeaning:
      "The phenomenon in which ice converts to liquid due to applied pressure and re-converts to ice once pressure is removed.",
    mentalPicture:
      "Pressing shredded ice tightly around a stick to make a solid ice-ball (gola).",
    pronunciationHint: "Pronounced: ree-jeh-LAY-shun",
  },
  anomalous: {
    key: "anomalous",
    word: "Anomalous Behaviour",
    phonetic: "uh-NOM-uh-lus",
    plainMeaning:
      "Water's exceptional behaviour between 0°C and 4°C where it contracts on heating and reaches maximum density at 4°C.",
    mentalPicture:
      "In frozen lakes, 4°C heavy water stays at the bottom so fish survive safely under the ice.",
    pronunciationHint: "Pronounced: uh-NOM-uh-lus",
  },
  calorimeter: {
    key: "calorimeter",
    word: "Calorimeter",
    phonetic: "kal-uh-RIM-ih-ter",
    plainMeaning:
      "An insulated copper vessel used to measure specific heat capacity via the Principle of Heat Exchange.",
    mentalPicture:
      "A mini insulated cup with a thermometer used in school labs to measure heat transfer.",
    pronunciationHint: "Pronounced: kal-uh-RIM-ih-ter",
  },
  refraction: {
    key: "refraction",
    word: "Refraction",
    phonetic: "rih-FRAK-shun",
    plainMeaning:
      "The change in direction of light when passing obliquely from one transparent medium into another.",
    mentalPicture:
      "A pencil dipped in a glass of water appearing bent or broken at the water surface.",
    pronunciationHint: "Pronounced: rih-FRAK-shun",
  },
  dispersion: {
    key: "dispersion",
    word: "Dispersion",
    phonetic: "dis-PUR-zhun",
    plainMeaning:
      "The process of separation of white light into its seven component colours (VIOLET to RED) while passing through a medium.",
    mentalPicture:
      "Holding a transparent plastic scale against sunlight and seeing a rainbow on your notebook.",
    pronunciationHint: "Pronounced: dis-PUR-zhun",
  },
  criticalangle: {
    key: "criticalangle",
    word: "Critical Angle",
    phonetic: "KRIT-ih-kul ANG-gul",
    plainMeaning:
      "The angle of incidence in a denser medium for which the angle of refraction in the rarer medium is exactly 90°.",
    mentalPicture:
      "Tilting an underwater light until the beam stops exiting into air and reflects back inside.",
    pronunciationHint: "Pronounced: KRIT-ih-kul ANG-gul",
  },
  accommodation: {
    key: "accommodation",
    word: "Power of Accommodation",
    phonetic: "uh-kom-uh-DAY-shun",
    plainMeaning:
      "The capacity of the crystalline eye lens to adjust its focal length as needed to focus on near and distant objects.",
    mentalPicture:
      "A phone camera auto-focusing smoothly when switching from a book to a distant tree.",
    pronunciationHint: "Pronounced: uh-kom-uh-DAY-shun",
  },
  myopia: {
    key: "myopia",
    word: "Myopia (Nearsightedness)",
    phonetic: "my-OH-pee-uh",
    plainMeaning:
      "A vision defect where nearby objects are clear but distant objects appear indistinct; corrected with a concave lens.",
    mentalPicture:
      "A student squinting at the classroom blackboard, fixed immediately with minus-power specs.",
    pronunciationHint: "Pronounced: my-OH-pee-uh",
  },
  gangue: {
    key: "gangue",
    word: "Gangue",
    phonetic: "GANG",
    plainMeaning:
      "Unwanted impurities such as soil, sand, and rocky substances mixed with metal compounds in natural ores.",
    mentalPicture:
      "Tiny stones and husk mixed in raw rice that you wash away before cooking.",
    pronunciationHint: "Pronounced: GANG",
  },
  froth: {
    key: "froth",
    word: "Froth Floatation",
    phonetic: "frawth floh-TAY-shun",
    plainMeaning:
      "A method for concentrating sulphide ores using pine oil and air bubbles: hydrophobic ore floats in froth while gangue sinks.",
    mentalPicture:
      "Soap foam lifting light particles to the top of a bucket while heavy sand settles down.",
    pronunciationHint: "Pronounced: frawth floh-TAY-shun",
  },
};

export const SCIENCE1_CHAPTERS: ScienceChapter[] = [
  {
    id: "ch1",
    number: 1,
    title: "Gravitation",
    subtitle: "Forces, Kepler's laws, Newton's law, free fall & escape velocity",
    accentBg: "#DCEEFB",
    accentFill: "#74B4E6",
    topics: [
      {
        id: "ch1-t1",
        number: "1.1",
        title: "Gravitation (Force & Motion, Apple & Moon)",
        readMinutes: 6,
        summary: "How Newton discovered that the same vertical pull drops an apple and guides the Moon.",
        diagramType: "gravitation-apple-moon",
        diagramTitle: "Fig 1.1: Gravitational Force on Apple & Moon",
        diagramCaption:
          "The force on an apple on the tree is towards the centre of the Earth (perpendicular to the surface). The same force acts between Earth and Moon.",
        simulationType: "gravity-calculator",
        simulationTitle: "Explore Gravitational Pull",
        blocks: [
          {
            id: "ch1-t1-b1",
            heading: "Discovery of Gravitation (Textbook Page 1)",
            text: "The [[phenomenon]] of gravitation was discovered by Sir Isaac Newton when he saw an apple fall [[vertically]] downward from a tree. He wondered why all apples fall [[vertically]] downward and never fly off at an angle or horizontally.",
            analogy:
              "Whether you drop a chalk piece or a heavy duster, both fall straight down toward the floor — never sideways.",
            callout: {
              type: "Can you recall?",
              title: "Textbook Recall (Page 1)",
              body: "1. What are the effects of a force acting on an object? (It changes speed, direction, or shape.) 2. What types of forces are you familiar with? (Muscular, frictional, magnetic, electrostatic, gravitational.)",
            },
          },
          {
            id: "ch1-t1-b2",
            heading: "Direction Towards the Centre of the Earth",
            text: "Newton concluded that the Earth must be attracting the apple towards itself, and this [[attractive]] force is directed towards the centre of the Earth. The direction from the apple to Earth's centre is the [[vertically|vertical]] direction at that position.",
            analogy:
              "Imagine a powerful magnet buried at the exact centre of a globe — every pin on the surface is pulled straight inward.",
          },
          {
            id: "ch1-t1-b3",
            heading: "From Apples to the Moon & Planets",
            text: "Newton reasoned that if this [[attractive]] pull acts on apples at different heights, it can also act on objects much farther away — like the Moon, other planets, and the Sun. Force is always required to change the [[velocity|speed or direction]] of motion of an object.",
            analogy:
              "The Moon is like a giant apple so high up that Earth's pull keeps bending its path around us instead of letting it fly away.",
          },
        ],
        solvedExamples: [],
        youtubeVideos: [
          {
            id: "yt-1-1-jr",
            title: "10th Science 1 | Chapter 1 | Gravitation | Lecture 1",
            channel: "JR Tutorials",
            duration: "Lecture 1",
            videoId: "D4ppU8ud_y8",
            videoUrl: "https://www.youtube.com/watch?v=D4ppU8ud_y8",
          },
          {
            id: "yt-1-1-vedantu",
            title: "Gravitation One Shot Revision | Maharashtra SSC",
            channel: "Vedantu Maharashtra",
            duration: "One Shot",
            videoId: "V50bHyqxqPE",
            videoUrl: "https://www.youtube.com/watch?v=V50bHyqxqPE",
          },
        ],
      },
      {
        id: "ch1-t2",
        number: "1.2",
        title: "Circular Motion and Centripetal Force",
        readMinutes: 6,
        summary: "Why planets stay in circular/curved orbits instead of flying off along a tangent.",
        diagramType: "circular-tangent",
        diagramTitle: "Fig 1.2: Stone Tied to a String & Tangential Velocity",
        diagramCaption:
          "Holding the string applies centripetal force towards the centre; releasing it sends the stone flying along the tangent.",
        simulationType: "gravity-calculator",
        simulationTitle: "Test Centripetal Pull & Mass",
        blocks: [
          {
            id: "ch1-t2-b1",
            heading: "Activity: Stone Tied to a String (Textbook Page 2)",
            text: "As long as we hold the string and whirl a stone in a circle, we pull the stone towards us — towards the centre of the circle. This centre-seeking force acting on any object moving along a circle is called [[centripetal|centripetal force]].",
            analogy:
              "Your hand is the Sun and the tight string is gravity; without your pull, the stone cannot turn in a circle.",
            callout: {
              type: "Try this",
              title: "Textbook Activity (Page 2)",
              body: "Tie a stone to a string and rotate it in a circle. Release the string — the stone flies off along a straight line tangent to the circle at that instant, just like a 5-rupee coin on a spinning circular disk.",
            },
          },
          {
            id: "ch1-t2-b2",
            heading: "Tangential Velocity & Planetary Motion",
            text: "When the string is released, the stone flies off along the [[tangent]] to the circle because that is the direction of its velocity at that instant. Similarly, the Moon and planets constantly change direction because Earth and the Sun exert [[centripetal|centripetal force]] on them.",
            analogy:
              "Water drops flying straight off a fast-spinning bicycle tyre always leave along the tangent!",
          },
        ],
        solvedExamples: [],
        youtubeVideos: [
          {
            id: "yt-1-2-jr",
            title: "10th Science 1 | Chapter 1 | Gravitation | Lecture 1",
            channel: "JR Tutorials",
            duration: "Lecture 1",
            videoId: "D4ppU8ud_y8",
            videoUrl: "https://www.youtube.com/watch?v=D4ppU8ud_y8",
          },
        ],
      },
      {
        id: "ch1-t3",
        number: "1.3",
        title: "Kepler's Laws (1st, 2nd & 3rd Law)",
        readMinutes: 7,
        summary: "The three geometric laws of planetary motion discovered by Johannes Kepler.",
        diagramType: "kepler-ellipse",
        diagramTitle: "Fig 1.3 & 1.4: Ellipse & Equal Areas Swept by Planet",
        diagramCaption:
          "Kepler's 1st Law: Elliptical orbit with Sun at S. 2nd Law: Area ASB = Area CSD in equal time intervals.",
        simulationType: "gravity-calculator",
        simulationTitle: "Explore Distance vs. Force (Inverse Square)",
        blocks: [
          {
            id: "ch1-t3-b1",
            heading: "What is an Ellipse? & Kepler's First Law (Page 3)",
            text: "An [[ellipse]] is the curve obtained when a cone is cut by an inclined plane, having two [[foci]] (F₁ and F₂) such that AF₁ + AF₂ = BF₁ + BF₂ = constant. Kepler's First Law states: The orbit of a planet is an [[ellipse]] with the Sun at one of the [[foci]].",
            analogy:
              "Instead of a perfectly round bangle, a planet's path is shaped like a slightly stretched oval running track.",
            callout: {
              type: "Do you know?",
              title: "Ellipse Geometry (Fig 1.3)",
              body: "For any point A, B, or C on an ellipse with foci F₁ and F₂: AF₁ + AF₂ = BF₁ + BF₂ = CF₁ + CF₂.",
            },
          },
          {
            id: "ch1-t3-b2",
            heading: "Kepler's Second & Third Laws",
            text: "Kepler's Second Law: The line joining the planet and the Sun sweeps equal areas in equal intervals of time (Area ASB = Area CSD). Kepler's Third Law: The square of its period of revolution around the Sun is directly proportional to the cube of the mean distance of a planet from the Sun (T² ∝ r³).",
            analogy:
              "A planet moves faster when close to the Sun (sweeping a wide triangle) and slower when far away (sweeping a long thin triangle of equal area).",
            derivationSteps: [
              "Let r = average distance of planet from Sun, T = period of revolution.",
              "T² ∝ r³  ⇒  T² / r³ = constant = K   ... Equation (1)",
            ],
          },
        ],
        solvedExamples: [],
        youtubeVideos: [
          {
            id: "yt-1-3-vedantu",
            title: "Gravitation One Shot Revision | Maharashtra SSC",
            channel: "Vedantu Maharashtra",
            duration: "One Shot",
            videoId: "V50bHyqxqPE",
            videoUrl: "https://www.youtube.com/watch?v=V50bHyqxqPE",
          },
        ],
      },
      {
        id: "ch1-t4",
        number: "1.4",
        title: "Newton's Universal Law of Gravitation & Inverse Square Law",
        readMinutes: 8,
        summary: "F = G m₁m₂ / d², SI unit of G, and how Newton derived F ∝ 1/r² from Kepler's 3rd Law.",
        diagramType: "universal-gravitation",
        diagramTitle: "Fig 1.5: Gravitational Force Between Two Objects",
        diagramCaption:
          "Force is directly proportional to m₁ × m₂ and inversely proportional to d², acting along the line joining their centres of mass.",
        simulationType: "gravity-calculator",
        simulationTitle: "Interactive Gravity Calculator (F = Gm₁m₂/d²)",
        blocks: [
          {
            id: "ch1-t4-b1",
            heading: "Universal Law of Gravitation (Textbook Page 4)",
            text: "Every object in the Universe attracts every other object with a definite force. This [[gravitation|gravitational force]] is directly proportional to the product of the masses of the two objects and inversely proportional to the square of the distance between them: F = G·m₁·m₂ / d².",
            analogy:
              "If you double one mass, the pull doubles; if you double the distance between them, the pull drops to one-fourth (1/4).",
            callout: {
              type: "Use your brain power!",
              title: "Value & SI Unit of G (Page 4)",
              body: "G = (F·d²)/(m₁·m₂) gives SI unit N·m²/kg². First measured by Henry Cavendish: G = 6.673 × 10⁻¹¹ N·m²·kg⁻².",
            },
          },
          {
            id: "ch1-t4-b2",
            heading: "Derivation of Inverse Square Law from Kepler's 3rd Law (Page 5)",
            text: "Assuming a circular orbit of radius r and period T, speed v = 2πr / T. Substituting v into [[centripetal|centripetal force]] F = mv² / r and applying Kepler's 3rd Law (T² / r³ = K) proves that F ∝ 1 / r².",
            analogy:
              "Newton used Kepler's planetary timetable to prove mathematically that gravity weakens with the square of distance.",
            derivationSteps: [
              "v = distance / time = 2πr / T",
              "F = mv² / r = m(2πr / T)² / r = 4mπ²r / T²",
              "Multiply and divide by r²:  F = (4mπ² / r²) × (r³ / T²)",
              "Since T² / r³ = K (Kepler's 3rd Law),  F = 4mπ² / (r² · K)",
              "Because 4mπ² / K is constant:  F ∝ 1 / r²",
            ],
          },
        ],
        solvedExamples: [
          {
            id: "ex-1-1",
            title: "Textbook Example 1 (Page 6): Mahendra & Virat",
            problem:
              "Mahendra and Virat are sitting at a distance of 1 metre from each other. Their masses are 75 kg and 80 kg respectively. What is the gravitational force between them?",
            given: [
              "r = 1 m",
              "m₁ = 75 kg, m₂ = 80 kg",
              "G = 6.67 × 10⁻¹¹ N·m²/kg²",
            ],
            formula: "F = (G × m₁ × m₂) / r²",
            steps: [
              "F = (6.67 × 10⁻¹¹ × 75 × 80) / 1²",
              "F = 6.67 × 10⁻¹¹ × 6000",
              "F = 4.002 × 10⁻⁷ N",
            ],
            answer: "4.002 × 10⁻⁷ N",
            markingBreakdown: {
              given: "½ Mark",
              formula: "½ Mark",
              substitution: "1 Mark",
              finalAnswer: "1 Mark (with unit N)",
            },
          },
          {
            id: "ex-1-1b",
            title: "Textbook Example 2 (Page 6): Mahendra's Acceleration & Velocity",
            problem:
              "Assuming the bench on which Mahendra (75 kg) sits is frictionless, find his acceleration and velocity after 1 s under F = 4.002 × 10⁻⁷ N.",
            given: ["F = 4.002 × 10⁻⁷ N", "m = 75 kg, u = 0, t = 1 s"],
            formula: "a = F / m  and  v = u + at",
            steps: [
              "a = (4.002 × 10⁻⁷) / 75 = 5.34 × 10⁻⁹ m/s²",
              "v = 0 + 5.34 × 10⁻⁹ × 1 = 5.34 × 10⁻⁹ m/s",
            ],
            answer: "v = 5.34 × 10⁻⁹ m/s (increases as distance decreases)",
            markingBreakdown: {
              given: "½ Mark",
              formula: "½ Mark",
              substitution: "1 Mark",
              finalAnswer: "1 Mark (with m/s)",
            },
          },
        ],
        youtubeVideos: [
          {
            id: "yt-1-4-jr",
            title: "10th Science 1 | Chapter 1 | Gravitation | Lecture 1",
            channel: "JR Tutorials",
            duration: "Lecture 1",
            videoId: "D4ppU8ud_y8",
            videoUrl: "https://www.youtube.com/watch?v=D4ppU8ud_y8",
          },
        ],
      },
      {
        id: "ch1-t5",
        number: "1.5",
        title: "Earth's Gravitational Acceleration (g), Variation & Mass vs. Weight",
        readMinutes: 8,
        summary: "g = GM/R² = 9.77 m/s², variation along surface/height/depth, and Mass vs. Weight.",
        diagramType: "tides-earth-moon",
        diagramTitle: "Fig 1.6 & Table 1.7: High/Low Tides & Variation of g",
        diagramCaption:
          "Moon's gravity creates high tides directly under it and low tides at 90°; g varies with latitude, height, and depth.",
        simulationType: "earth-moon-jump",
        simulationTitle: "Earth vs. Moon Gravity Jump Comparator",
        blocks: [
          {
            id: "ch1-t5-b1",
            heading: "Value of g on Earth's Surface (Textbook Page 8)",
            text: "Earth's gravitational force causes [[acceleration|gravitational acceleration]] (g) directed vertically downwards. Equating F = GMm/R² with F = mg gives g = GM/R² = 9.77 m/s², which depends only on Earth's mass M and radius R — not on the falling object's mass.",
            analogy:
              "Whether you drop a 1 kg iron ball or a 5 kg stone, Earth accelerates both at the same rate g.",
            derivationSteps: [
              "mg = G·M·m / R²   ⇒   g = G·M / R²",
              "g = (6.67 × 10⁻¹¹ × 6 × 10²⁴) / (6.4 × 10⁶)² = 9.77 m/s²",
            ],
          },
          {
            id: "ch1-t5-b2",
            heading: "Variation of g: Surface, Height & Depth (Pages 8–9)",
            text: "A. Along surface: Earth bulges at the equator and is flat at poles, so g is highest at poles (9.832 m/s²) and lowest at equator (9.78 m/s²). B. With height: as r increases, g decreases. C. With depth: inside Earth, contributing mass M decreases so g decreases and becomes zero at the centre.",
            analogy:
              "At the exact centre of Earth, mass pulls equally from all 360° directions, cancelling out to g = 0.",
            table: {
              caption: "Table 1.7: Change of g with height above Earth's surface",
              headers: ["Place", "Height (km)", "g (m/s²)"],
              rows: [
                ["Surface of Earth (average)", "0", "9.8"],
                ["Mount Everest", "8.8", "9.8"],
                ["Max height of man-made balloon", "36.6", "9.77"],
                ["Typical weather satellite", "400", "8.7"],
                ["Communication satellite", "35,700", "0.225"],
              ],
            },
          },
          {
            id: "ch1-t5-b3",
            heading: "Mass vs. Weight (Textbook Page 9)",
            text: "Mass is the amount of matter (scalar, SI unit kg, constant everywhere, measure of inertia). Weight is the gravitational force W = mg (vector, SI unit Newton, changes with g). On the Moon, g is 1/6th of Earth's value, so you can jump 6 times higher.",
            analogy:
              "When we say Rajeev weighs 75 kg in daily life, we mean his mass is 75 kg; his true scientific weight on Earth is 75 × 9.8 = 735 N.",
          },
        ],
        solvedExamples: [
          {
            id: "ex-1-2",
            title: "Textbook Example (Page 10): Weight on the Moon",
            problem:
              "If a person weighs 750 N on Earth, how much would be his weight on the Moon given M_E / M_M = 81 and R_E / R_M = 3.7?",
            given: [
              "Weight on Earth = 750 N",
              "M_E / M_M = 81  ⇒  M_M / M_E = 1/81",
              "R_E / R_M = 3.7",
            ],
            formula: "W_moon = W_earth × (R_E / R_M)² × (M_M / M_E)",
            steps: [
              "W_moon = 750 × (3.7)² × (1 / 81)",
              "W_moon = 750 × 13.69 / 81 = 126.8 N",
            ],
            answer: "126.8 N (nearly 1/6th of Earth's weight)",
            markingBreakdown: {
              given: "½ Mark",
              formula: "½ Mark",
              substitution: "1 Mark",
              finalAnswer: "1 Mark (with unit N)",
            },
          },
        ],
        youtubeVideos: [
          {
            id: "yt-1-5-vedantu",
            title: "Gravitation One Shot Revision | Maharashtra SSC",
            channel: "Vedantu Maharashtra",
            duration: "One Shot",
            videoId: "V50bHyqxqPE",
            videoUrl: "https://www.youtube.com/watch?v=V50bHyqxqPE",
          },
        ],
      },
      {
        id: "ch1-t6",
        number: "1.6",
        title: "Free Fall, Gravitational Potential Energy & Escape Velocity",
        readMinutes: 8,
        summary: "Newton's equations for free fall, negative potential energy, weightlessness, and v_esc = 11.2 km/s.",
        diagramType: "free-fall",
        diagramTitle: "Free Fall & Escape Velocity (11.2 km/s)",
        diagramCaption:
          "In vacuum, all objects fall with identical acceleration g. To escape Earth forever, initial velocity must be ≥ 11.2 km/s.",
        simulationType: "earth-moon-jump",
        simulationTitle: "Compare Earth vs. Moon Escape & Jump",
        blocks: [
          {
            id: "ch1-t6-b1",
            heading: "Free Fall & Weightlessness in Space (Pages 11 & 14)",
            text: "Whenever an object moves under the influence of gravity alone, it is in [[freefall|free fall]] (u = 0, a = g; for upward throw a = −g). Space travellers float not because g is zero (it is only 11% less at the space station), but because they and their spacecraft are in continuous [[freefall|free fall]].",
            analogy:
              "Air friction slows down a feather in a room, but inside a vacuum tube a feather and stone hit the floor together!",
            derivationSteps: [
              "v = g·t",
              "s = ½ g·t²",
              "v² = 2·g·s",
            ],
          },
          {
            id: "ch1-t6-b2",
            heading: "Gravitational Potential Energy & Escape Velocity (Pages 13–14)",
            text: "At height h above Earth, potential energy is −GMm/(R+h) (taken as 0 at infinite distance). By conservation of energy (½mv²_esc − GMm/R = 0), the [[escapevelocity|escape velocity]] on Earth is v_esc = √(2GM/R) = √(2gR) = 11.2 km/s.",
            analogy:
              "Spacecrafts sent to the Moon or Mars must exceed 11.2 km/s so Earth's gravity can never pull them back.",
            derivationSteps: [
              "On Earth's surface: Total Energy E₁ = ½ m·v²_esc − GMm / R",
              "At infinity: Total Energy E₂ = 0 + 0 = 0",
              "Equating E₁ = E₂:  ½ m·v²_esc = GMm / R  ⇒  v_esc = √(2GM / R) = √(2gR)",
              "v_esc = √(2 × 9.8 × 6.4 × 10⁶) = 11.2 km/s",
            ],
          },
        ],
        solvedExamples: [
          {
            id: "ex-1-3",
            title: "Textbook Example 1 (Page 12): Iron Ball Free Fall",
            problem:
              "An iron ball of mass 3 kg is released from a height of 125 m and falls freely (g = 10 m/s²). Find (i) time to reach ground, (ii) final velocity, (iii) height at half time.",
            given: ["m = 3 kg, s = 125 m", "u = 0 m/s, a = g = 10 m/s²"],
            formula: "s = ut + ½at²  |  v = u + at",
            steps: [
              "(i) 125 = 0 + ½ × 10 × t² ⇒ 5t² = 125 ⇒ t² = 25 ⇒ t = 5 s",
              "(ii) v = 0 + 10 × 5 = 50 m/s",
              "(iii) At t = 2.5 s: s_fallen = ½ × 10 × (2.5)² = 31.25 m ⇒ Height = 125 − 31.25 = 93.75 m",
            ],
            answer: "(i) 5 s, (ii) 50 m/s, (iii) 93.75 m",
            markingBreakdown: {
              given: "½ Mark",
              formula: "½ Mark",
              substitution: "1 Mark",
              finalAnswer: "1 Mark (all 3 parts with units)",
            },
          },
          {
            id: "ex-1-4",
            title: "Textbook Example (Page 14): Escape Velocity on Moon",
            problem:
              "Calculate the escape velocity on the surface of the Moon (M = 7.34 × 10²² kg, R = 1.74 × 10⁶ m).",
            given: [
              "G = 6.67 × 10⁻¹¹ N·m²/kg²",
              "M = 7.34 × 10²² kg, R = 1.74 × 10⁶ m",
            ],
            formula: "v_esc = √(2GM / R)",
            steps: [
              "v_esc = √((2 × 6.67 × 10⁻¹¹ × 7.34 × 10²²) / (1.74 × 10⁶))",
              "v_esc = 2.37 km/s",
            ],
            answer: "2.37 km/s",
            markingBreakdown: {
              given: "½ Mark",
              formula: "½ Mark",
              substitution: "1 Mark",
              finalAnswer: "1 Mark (with km/s)",
            },
          },
        ],
        youtubeVideos: [
          {
            id: "yt-1-6-vedantu",
            title: "Gravitation One Shot Revision | Maharashtra SSC",
            channel: "Vedantu Maharashtra",
            duration: "One Shot",
            videoId: "V50bHyqxqPE",
            videoUrl: "https://www.youtube.com/watch?v=V50bHyqxqPE",
          },
        ],
      },
    ],
    lmrNotes: [
      "Centripetal force (mv²/r) acts towards the centre; released objects fly along the tangent.",
      "Kepler's Laws: (1) Elliptical orbit with Sun at a focus, (2) Equal areas in equal times, (3) T² ∝ r³.",
      "Newton's Law: F = Gm₁m₂/d², G = 6.673 × 10⁻¹¹ N·m²/kg² (Henry Cavendish).",
      "g = GM/R² ≈ 9.8 m/s²; highest at poles (9.832), lowest at equator (9.78), zero at Earth's centre.",
      "Mass is scalar & constant (kg); Weight W = mg is vector & varies (N). Moon g = 1/6 Earth g.",
      "Escape velocity on Earth = √(2gR) = 11.2 km/s; on Moon = 2.37 km/s.",
    ],
    formulas: [
      {
        name: "Universal Law of Gravitation",
        formula: "F = G·m₁·m₂ / d²",
        siUnit: "Newton (N)",
        symbols: "G = 6.67 × 10⁻¹¹ N·m²/kg², m₁ & m₂ = masses, d = distance",
      },
      {
        name: "Gravitational Acceleration",
        formula: "g = G·M / R²",
        siUnit: "m/s²",
        symbols: "M = Earth mass (6×10²⁴ kg), R = Earth radius (6.4×10⁶ m)",
      },
      {
        name: "Free Fall Equations (u = 0)",
        formula: "v = gt  |  s = ½gt²  |  v² = 2gs",
        siUnit: "m/s, m",
        symbols: "t = time, s = height/distance",
      },
      {
        name: "Escape Velocity",
        formula: "v_esc = √(2GM / R) = √(2gR)",
        siUnit: "m/s (11.2 km/s)",
        symbols: "Minimum initial velocity to escape planet",
      },
    ],
    pyqs: [
      {
        id: "pyq-1-1",
        chapterId: "ch1",
        topicId: "ch1-t4",
        examYear: "Textbook Exercise",
        marks: 1,
        questionType: "MCQ",
        question: "The SI unit of Universal Gravitational Constant (G) is _____.",
        structuredAnswer: [
          { point: "N·m²/kg² (derived from G = F·d² / m₁·m₂).", markAllocation: "1 Mark" },
        ],
        verifiedSource: "Balbharati Textbook Exercise",
      },
      {
        id: "pyq-1-2",
        chapterId: "ch1",
        topicId: "ch1-t5",
        examYear: "Textbook Exercise",
        marks: 2,
        questionType: "Scientific Reason",
        question: "Explain why the value of g is zero at the centre of the Earth.",
        structuredAnswer: [
          {
            point: "As we go deep inside Earth, the mass M contributing to gravitational pull decreases with depth.",
            markAllocation: "1 Mark",
          },
          {
            point: "At the exact centre, Earth's surrounding mass pulls equally in all directions, so net force and g become zero.",
            markAllocation: "1 Mark",
          },
        ],
        verifiedSource: "Balbharati Textbook Exercise",
      },
      {
        id: "pyq-1-3",
        chapterId: "ch1",
        topicId: "ch1-t6",
        examYear: "Textbook Exercise",
        marks: 3,
        questionType: "Numerical",
        question: "An object takes 5 s to reach the ground from a height of 5 m on a planet. What is the value of g on the planet?",
        structuredAnswer: [
          { point: "Given: s = 5 m, t = 5 s, u = 0 m/s.", markAllocation: "½ Mark" },
          { point: "Formula: s = ut + ½gt²", markAllocation: "½ Mark" },
          { point: "Substitution: 5 = 0 + ½ × g × (5)² ⇒ 5 = 12.5 g", markAllocation: "1 Mark" },
          { point: "Final Answer: g = 5 / 12.5 = 0.4 m/s².", markAllocation: "1 Mark" },
        ],
        verifiedSource: "Balbharati Textbook Exercise",
      },
    ],
    audioSummary:
      "Chapter 1 Gravitation: Every object attracts every other object with Newton's inverse square law F equals G m1 m2 upon d squared. Centripetal force keeps planets moving in elliptical orbits as described by Kepler's three laws. Earth's gravity produces acceleration g equal to 9.8 metres per second squared, highest at the poles and zero at the centre. Mass stays constant everywhere while weight equals m g. Finally, spacecraft need 11.2 kilometres per second escape velocity to leave Earth.",
    quiz: [
      {
        id: "q1-1",
        topicId: "ch1-t2",
        question: "If you release a stone whirled in a circle, in which direction does it fly?",
        options: [
          "Towards the centre",
          "Along the tangent to the circle",
          "Straight upward",
          "It stops immediately",
        ],
        correctIndex: 1,
        explanation:
          "Once centripetal force stops, the stone continues along the straight tangent at that instant.",
        trickyWords: ["centripetal", "tangent"],
      },
      {
        id: "q1-2",
        topicId: "ch1-t4",
        question: "If the distance between two masses is doubled, the gravitational force becomes:",
        options: ["Double", "Half", "One-fourth (1/4)", "Four times"],
        correctIndex: 2,
        explanation:
          "By the inverse square law (F ∝ 1/d²), doubling d makes F = 1/2² = 1/4.",
        trickyWords: ["gravitation"],
      },
      {
        id: "q1-3",
        topicId: "ch1-t5",
        question: "Where is the value of Earth's gravitational acceleration (g) highest?",
        options: ["At the Equator", "At the Poles", "At the Centre of Earth", "At 400 km height"],
        correctIndex: 1,
        explanation:
          "Earth is slightly flat at the poles (smaller radius R), so g = 9.832 m/s² is highest there.",
        trickyWords: ["acceleration"],
      },
      {
        id: "q1-4",
        topicId: "ch1-t5",
        question: "A boy's mass on Earth is 30 kg. What is his mass on the Moon?",
        options: ["5 kg", "30 kg", "180 kg", "0 kg"],
        correctIndex: 1,
        explanation: "Mass is the amount of matter and never changes with location (only weight changes).",
        trickyWords: ["acceleration"],
      },
      {
        id: "q1-5",
        topicId: "ch1-t6",
        question: "What is the escape velocity from the surface of the Earth?",
        options: ["2.37 km/s", "9.8 km/s", "11.2 km/s", "42 km/s"],
        correctIndex: 2,
        explanation: "Using v_esc = √(2gR), Earth's escape velocity is 11.2 km/s.",
        trickyWords: ["escapevelocity", "freefall"],
      },
    ],
  },
  {
    id: "ch2",
    number: 2,
    title: "Periodic Classification of Elements",
    subtitle: "Dobereiner, Newlands, Mendeleev & Modern Periodic Trends",
    accentBg: "#E6F8F5",
    accentFill: "#74C9BC",
    topics: [
      {
        id: "ch2-t1",
        number: "2.1",
        title: "Dobereiner's Triads & Newlands' Law of Octaves",
        readMinutes: 6,
        summary: "Early classification of elements by atomic mass.",
        diagramType: "periodic-triads",
        diagramTitle: "Fig 2.1 & 2.2: Dobereiner's Triads & Newlands' Octaves",
        diagramCaption:
          "In a triad, the middle element's atomic mass approximates the mean of the first and third; Newlands compared every 8th element to musical octaves.",
        simulationType: "periodic-trend-slider",
        simulationTitle: "Explore Atomic Size Across a Period",
        blocks: [
          {
            id: "ch2-t1-b1",
            heading: "Dobereiner's Triads (1817, Textbook Page 16)",
            text: "German scientist Dobereiner made groups of three chemically similar elements called [[triads]]. Arranged in increasing atomic mass, the middle element's mass was approximately the mean of the other two.",
            analogy:
              "Like three weights 6.9, 23.0, and 39.1 where the middle one equals the average (6.9 + 39.1) / 2 = 23.0.",
            table: {
              caption: "Table 2.1: Dobereiner's Triads",
              headers: ["Triad", "Element 1 (a)", "Element 2 Mean (a+c)/2", "Element 3 (c)"],
              rows: [
                ["Li, Na, K", "Li (6.9)", "Na = 23.0 (Actual 23.0)", "K (39.1)"],
                ["Ca, Sr, Ba", "Ca (40.1)", "Sr = 88.7 (Actual 87.6)", "Ba (137.3)"],
                ["Cl, Br, I", "Cl (35.5)", "Br = 81.2 (Actual 79.9)", "I (126.9)"],
              ],
            },
          },
          {
            id: "ch2-t1-b2",
            heading: "Newlands' Law of Octaves (1866, Textbook Page 17)",
            text: "John Newlands arranged 56 elements by atomic mass from Hydrogen to Thorium and found every eighth element shared properties with the first — the Law of [[octaves]]. Limitations: worked only up to Calcium, placed two elements in one box (Co & Ni), and left no room for new elements.",
            analogy:
              "Just like the 7 Indian musical notes Sa, Re, Ga, Ma, Pa, Dha, Ni repeat at the 8th note Sa.",
          },
        ],
        solvedExamples: [],
        youtubeVideos: [
          {
            id: "yt-2-1-jr",
            title: "10th Science 1 | Chapter 2 | Periodic Classification of Elements | Lecture 1",
            channel: "JR Tutorials",
            duration: "Lecture 1",
            videoId: "D7vc8meucf4",
            videoUrl: "https://www.youtube.com/watch?v=D7vc8meucf4",
          },
          {
            id: "yt-2-1-yogesh",
            title: "Periodic Classification of Elements | Lecture 1",
            channel: "Yogesh Sir's Backbenchers",
            duration: "Lecture 1",
            videoId: "B38bx7qlI7o",
            videoUrl: "https://www.youtube.com/watch?v=B38bx7qlI7o",
          },
        ],
      },
      {
        id: "ch2-t2",
        number: "2.2",
        title: "Mendeleev's Periodic Table (Merits & Demerits)",
        readMinutes: 6,
        summary: "Mendeleev's periodic law, predicted elements (Gallium), and demerits.",
        diagramType: "periodic-triads",
        diagramTitle: "Table 2.4: Mendeleev's Predictions vs Actual Gallium",
        diagramCaption:
          "Eka-aluminium predicted by Mendeleev (atomic mass 68) matched Gallium (69.7) when discovered.",
        simulationType: "periodic-trend-slider",
        simulationTitle: "Explore Period 2 Elements",
        blocks: [
          {
            id: "ch2-t2-b1",
            heading: "Merits of Mendeleev's Periodic Table (Pages 18–19)",
            text: "Mendeleev arranged 63 elements by atomic mass and hydride/oxide formulae: 'Properties of elements are a periodic function of their atomic masses.' He revised Beryllium's mass (14.09 → 9.4), reserved a 'zero' group for noble gases, and predicted Eka-boron (Scandium), Eka-aluminium (Gallium), and Eka-silicon (Germanium).",
            analogy:
              "Leaving empty seats in a theatre row because you already know the exact height of guests arriving later.",
            table: {
              caption: "Table 2.4: Eka-aluminium vs Actual Gallium",
              headers: ["Property", "Eka-aluminium (Predicted)", "Gallium (Actual)"],
              rows: [
                ["Atomic Mass", "68", "69.7"],
                ["Density (g/cm³)", "5.9", "5.94"],
                ["Formula of Chloride / Oxide", "ECl₃ / E₂O₃", "GaCl₃ / Ga₂O₃"],
              ],
            },
          },
          {
            id: "ch2-t2-b2",
            heading: "Demerits of Mendeleev's Periodic Table (Page 20)",
            text: "1. Ambiguity in Cobalt (59) & Nickel (59) sequence. 2. Isotopes (Cl-35, Cl-37) had different atomic masses but identical chemical properties. 3. Non-uniform rise in atomic mass made predicting elements between heavy atoms impossible. 4. Hydrogen's position (Group I alkali vs Group VII halogens) was uncertain.",
            analogy:
              "Sorting students by weight instead of roll number gets confusing when two students weigh the exact same!",
          },
        ],
        solvedExamples: [],
        youtubeVideos: [
          {
            id: "yt-2-2-jr",
            title: "10th Science 1 | Chapter 2 | Periodic Classification | Lecture 1",
            channel: "JR Tutorials",
            duration: "Lecture 1",
            videoId: "D7vc8meucf4",
            videoUrl: "https://www.youtube.com/watch?v=D7vc8meucf4",
          },
        ],
      },
      {
        id: "ch2-t3",
        number: "2.3",
        title: "Modern Periodic Law & Structure (Periods, Groups, s/p/d/f Blocks)",
        readMinutes: 6,
        summary: "Atomic number (Z) organized 118 elements into 7 periods, 18 groups, and 4 blocks.",
        diagramType: "modern-periodic-blocks",
        diagramTitle: "Fig 2.7: Modern Periodic Table Blocks (s, p, d, f)",
        diagramCaption:
          "18 vertical Groups, 7 horizontal Periods, and a zig-zag line separating Metals (left), Metalloids (border), and Nonmetals (right).",
        simulationType: "periodic-trend-slider",
        simulationTitle: "Interactive Period & Shell Explorer",
        blocks: [
          {
            id: "ch2-t3-b1",
            heading: "Modern Periodic Law & Blocks (Pages 20–21)",
            text: "In 1913, Henry Moseley proved Atomic Number (Z) is more fundamental than atomic mass: 'Properties of elements are a periodic function of their atomic numbers.' The table has 7 periods, 18 groups, and 4 blocks: s (Groups 1–2), p (13–18), d (3–12 transition elements), and f (Lanthanides & Actinides).",
            analogy:
              "Giving every student a unique Roll Number (Atomic Number) instead of sorting by weight.",
            table: {
              caption: "Table 2.9: Electron Capacity of Shells (2n²)",
              headers: ["Shell", "n", "2n²", "Electron Capacity"],
              rows: [
                ["K", "1", "2 × 1²", "2"],
                ["L", "2", "2 × 2²", "8"],
                ["M", "3", "2 × 3²", "18"],
                ["N", "4", "2 × 4²", "32"],
              ],
            },
          },
        ],
        solvedExamples: [],
        youtubeVideos: [
          {
            id: "yt-2-3-yogesh",
            title: "Periodic Classification of Elements | Lecture 1",
            channel: "Yogesh Sir's Backbenchers",
            duration: "Lecture 1",
            videoId: "B38bx7qlI7o",
            videoUrl: "https://www.youtube.com/watch?v=B38bx7qlI7o",
          },
        ],
      },
      {
        id: "ch2-t4",
        number: "2.4",
        title: "Periodic Trends: Valency, Atomic Size & Metallic–Nonmetallic Character",
        readMinutes: 7,
        summary: "How valency, atomic radius, electropositivity, and electronegativity vary across periods & down groups.",
        diagramType: "periodic-trends",
        diagramTitle: "Fig 2.10: Periodic Trends in Elements",
        diagramCaption:
          "Across a period (L→R): atomic radius ↓, metallic character ↓, electronegativity ↑. Down a group (T→B): atomic radius ↑, metallic character ↑.",
        simulationType: "periodic-trend-slider",
        simulationTitle: "Interactive Period 2 Atomic Radius Slider",
        blocks: [
          {
            id: "ch2-t4-b1",
            heading: "Valency & Atomic Size (Pages 24–25)",
            text: "[[valency|Valency]] depends on outermost electrons and stays identical down a group. Across a period, atomic radius (measured in picometres, 1 pm = 10⁻¹² m) decreases because nuclear charge increases while electrons enter the same shell. Down a group, new shells are added so atomic size increases.",
            analogy:
              "Putting on more winter jackets (shells) makes you bigger down a group; pulling a belt tighter (nuclear charge) shrinks size across a period.",
          },
          {
            id: "ch2-t4-b2",
            heading: "Metallic–Nonmetallic Character & Halogen Gradation (Pages 26–27)",
            text: "Metals lose electrons easily (electropositivity); nonmetals accept electrons ([[electronegativity]]). Going down Group 17 (Halogens: X₂), physical state grades from gas (F₂, Cl₂) to liquid (Br₂) to solid (I₂).",
            analogy:
              "In a tug-of-war for electrons, nonmetals on the right (like Fluorine) pull hardest.",
            callout: {
              type: "Always remember",
              title: "Periodic Trends Summary (Page 27)",
              body: "1. Down a group: Electropositivity ↑, Electronegativity ↓. 2. Across a period (L→R): Electronegativity ↑, Electropositivity ↓. 3. Larger electropositivity or electronegativity means higher reactivity.",
            },
          },
        ],
        solvedExamples: [],
        youtubeVideos: [
          {
            id: "yt-2-4-jr",
            title: "10th Science 1 | Chapter 2 | Periodic Classification | Lecture 1",
            channel: "JR Tutorials",
            duration: "Lecture 1",
            videoId: "D7vc8meucf4",
            videoUrl: "https://www.youtube.com/watch?v=D7vc8meucf4",
          },
        ],
      },
    ],
    lmrNotes: [
      "Dobereiner's Triads: Middle atomic mass ≈ mean of 1st and 3rd (Li, Na, K).",
      "Mendeleev's Law: Properties are periodic functions of atomic masses.",
      "Modern Periodic Law (Moseley): Properties are periodic functions of atomic numbers (Z).",
      "7 Periods (horizontal), 18 Groups (vertical), 4 Blocks (s, p, d, f).",
      "Across a Period (L→R): Atomic radius ↓, Metallic character ↓, Electronegativity ↑.",
      "Down a Group (T→B): Shells ↑, Atomic radius ↑, Metallic character ↑, Valency stays same.",
    ],
    formulas: [
      {
        name: "Shell Electron Capacity",
        formula: "Max electrons = 2n²",
        siUnit: "electrons",
        symbols: "n = shell number (K=1→2, L=2→8, M=3→18, N=4→32)",
      },
      {
        name: "Dobereiner Triad Mean",
        formula: "Atomic mass (B) ≈ (A + C) / 2",
        siUnit: "u (amu)",
        symbols: "A, B, C = three elements in increasing atomic mass",
      },
    ],
    pyqs: [
      {
        id: "pyq-2-1",
        chapterId: "ch2",
        topicId: "ch2-t3",
        examYear: "Textbook Exercise",
        marks: 1,
        questionType: "MCQ",
        question: "In which block of the modern periodic table are the nonmetals found?",
        structuredAnswer: [
          { point: "p-block (Groups 13 to 18, on the right side of the zig-zag line).", markAllocation: "1 Mark" },
        ],
        verifiedSource: "Balbharati Textbook Exercise",
      },
      {
        id: "pyq-2-2",
        chapterId: "ch2",
        topicId: "ch2-t4",
        examYear: "Textbook Exercise",
        marks: 2,
        questionType: "Scientific Reason",
        question: "Atomic radius goes on decreasing while going from left to right in a period.",
        structuredAnswer: [
          {
            point: "Within a period, additional electrons enter the same outermost shell while nuclear positive charge increases by +1.",
            markAllocation: "1 Mark",
          },
          {
            point: "The increased effective nuclear charge pulls valence electrons closer, shrinking the atomic radius.",
            markAllocation: "1 Mark",
          },
        ],
        verifiedSource: "Balbharati Textbook Exercise",
      },
    ],
    audioSummary:
      "Chapter 2 Periodic Classification: Dobereiner's triads and Newlands' octaves grouped elements by atomic mass, and Mendeleev predicted undiscovered elements like Gallium. Henry Moseley introduced the Modern Periodic Law based on Atomic Number Z, creating 7 periods and 18 groups. Moving left to right, atomic radius shrinks and electronegativity rises; moving down a group, new shells are added so size and metallic character increase.",
    quiz: [
      {
        id: "q2-1",
        topicId: "ch2-t3",
        question: "The Modern Periodic Law is based on:",
        options: ["Atomic mass", "Atomic number", "Neutron count", "Density"],
        correctIndex: 1,
        explanation: "Henry Moseley showed atomic number (Z) is the fundamental property.",
        trickyWords: ["valency"],
      },
      {
        id: "q2-2",
        topicId: "ch2-t4",
        question: "Going down Group 1 (Li → Na → K), the atomic radius:",
        options: ["Decreases", "Increases", "Stays the same", "Becomes zero"],
        correctIndex: 1,
        explanation: "Each step down a group adds a brand-new electron shell, increasing size.",
        trickyWords: ["electronegativity"],
      },
      {
        id: "q2-3",
        topicId: "ch2-t4",
        question: "An element has electronic configuration 2, 8, 2. Which group and period is it in?",
        options: ["Group 2, Period 3", "Group 3, Period 2", "Group 12, Period 3", "Group 2, Period 2"],
        correctIndex: 0,
        explanation: "3 shells = Period 3; 2 valence electrons = Group 2 (Magnesium).",
        trickyWords: ["valency"],
      },
      {
        id: "q2-4",
        topicId: "ch2-t1",
        question: "Newlands' Law of Octaves was found applicable only up to:",
        options: ["Sodium", "Calcium", "Iron", "Thorium"],
        correctIndex: 1,
        explanation: "Beyond Calcium, the 8th-element similarity no longer held true.",
        trickyWords: ["octaves"],
      },
    ],
  },
  {
    id: "ch3",
    number: 3,
    title: "Chemical Reactions and Equations",
    subtitle: "Balancing equations, reaction types, rates, redox & corrosion",
    accentBg: "#F7DFEA",
    accentFill: "#F39BC1",
    topics: [
      {
        id: "ch3-t1",
        number: "3.1",
        title: "Chemical Reactions, Word Equations & Writing Conventions",
        readMinutes: 5,
        summary: "Reactants → Products with physical states (s), (l), (g), (aq), ↑, ↓, and Δ.",
        diagramType: "mass-conservation-flask",
        diagramTitle: "Fig 3.4: Reaction of NaCl with AgNO₃ (Mass Conservation)",
        diagramCaption:
          "AgNO₃(aq) + NaCl(aq) → AgCl↓ (white precipitate) + NaNO₃(aq); total flask mass stays 300.23 g.",
        simulationType: "equation-balancer-sim",
        simulationTitle: "Practice Balancing Equations",
        blocks: [
          {
            id: "ch3-t1-b1",
            heading: "Writing a Chemical Equation (Pages 31–33)",
            text: "In a chemical reaction, old bonds break and new substances form. Reactants sit on the left, products on the right, with states (s), (l), (g), (aq), ↑ for gas, ↓ for an insoluble [[precipitate]], and Δ above the arrow for heating.",
            analogy:
              "Like baking rotis from flour and water — you cannot un-bake a roti back into raw flour!",
            callout: {
              type: "Do you know?",
              title: "Silver Nitrate in Daily Life (Page 33)",
              body: "Silver nitrate (AgNO₃) is used in voters' ink because it leaves a long-lasting dark mark on skin.",
            },
          },
        ],
        solvedExamples: [],
        youtubeVideos: [
          {
            id: "yt-3-1-placeholder",
            title: "Chemical Reactions & Equations — Lecture",
            channel: "Maharashtra SSC Science",
            duration: "Curated Slot",
            videoId: null,
            videoUrl: null,
          },
        ],
      },
      {
        id: "ch3-t2",
        number: "3.2",
        title: "Balancing a Chemical Equation (Step-by-Step)",
        readMinutes: 6,
        summary: "Making atom counts equal on both sides without altering chemical formulas.",
        diagramType: "equation-balancer",
        diagramTitle: "Balancing Steps: 2NaOH + H₂SO₄ → Na₂SO₄ + 2H₂O",
        diagramCaption:
          "Start with the compound containing the maximum atoms (Na₂SO₄), balance Na first, then H and O.",
        simulationType: "equation-balancer-sim",
        simulationTitle: "Interactive Equation Balancer",
        blocks: [
          {
            id: "ch3-t2-b1",
            heading: "Law of Conservation of Mass & Trial-and-Error Steps (Pages 34–35)",
            text: "By the Law of Conservation of Mass, total atoms of each element on the reactant side must equal the product side. Never change the formula of a compound (e.g., NaOH cannot become Na₂OH) — only apply front coefficients.",
            analogy:
              "Just like a balanced weighing scale — if you put 2 apples on the right pan, you must put 2 on the left.",
          },
        ],
        solvedExamples: [
          {
            id: "ex-3-1",
            title: "Textbook Balancing (Page 34–35): NaOH + H₂SO₄ → Na₂SO₄ + H₂O",
            problem: "Balance the neutralization equation step-by-step.",
            given: ["Unbalanced: NaOH + H₂SO₄ → Na₂SO₄ + H₂O"],
            formula: "Reactant atoms = Product atoms",
            steps: [
              "Select Na₂SO₄ (7 atoms). Na is 1 on left, 2 on right → put 2 before NaOH.",
              "2NaOH + H₂SO₄ → Na₂SO₄ + H₂O (Now H = 4 on left, 2 on right).",
              "Put 2 before H₂O → 2NaOH + H₂SO₄ → Na₂SO₄ + 2H₂O.",
              "Check: Na(2=2), S(1=1), H(4=4), O(6=6).",
            ],
            answer: "2NaOH + H₂SO₄ → Na₂SO₄ + 2H₂O",
            markingBreakdown: {
              given: "½ Mark",
              formula: "½ Mark",
              substitution: "1 Mark",
              finalAnswer: "1 Mark (final balanced equation)",
            },
          },
        ],
        youtubeVideos: [
          {
            id: "yt-3-2-placeholder",
            title: "Balancing Chemical Equations — Lecture",
            channel: "Maharashtra SSC Science",
            duration: "Curated Slot",
            videoId: null,
            videoUrl: null,
          },
        ],
      },
      {
        id: "ch3-t3",
        number: "3.3",
        title: "Types of Chemical Reactions",
        readMinutes: 6,
        summary: "Combination, Decomposition, Displacement, and Double Displacement.",
        diagramType: "reaction-types",
        diagramTitle: "Fig 3.6: Decomposition of Calcium Carbonate & Reaction Types",
        diagramCaption:
          "Combination (2Mg + O₂ → 2MgO), Decomposition (CaCO₃ → CaO + CO₂↑), Displacement (CuSO₄ + Zn), Double Displacement (AgNO₃ + NaCl).",
        simulationType: "equation-balancer-sim",
        simulationTitle: "Balance Neutralization Reaction",
        blocks: [
          {
            id: "ch3-t3-b1",
            heading: "Combination & Decomposition (Pages 35–37)",
            text: "Combination joins two or more reactants into a single product (NH₃ + HCl → NH₄Cl). Decomposition splits a single reactant into two or more products (CaCO₃ → CaO + CO₂↑, turning lime water milky; electrolysis of water: 2H₂O → 2H₂↑ + O₂↑).",
            analogy:
              "Combination is snapping two Lego bricks together; decomposition is breaking one big Lego block apart.",
          },
          {
            id: "ch3-t3-b2",
            heading: "Displacement & Double Displacement (Page 38)",
            text: "In Displacement, a more reactive element replaces a less reactive ion (CuSO₄ + Zn → ZnSO₄ + Cu). In Double Displacement, ions in reactants exchange partners to form a [[precipitate]] (AgNO₃ + NaCl → AgCl↓ + NaNO₃).",
            analogy:
              "Double displacement is two friends swapping their tiffin boxes.",
          },
        ],
        solvedExamples: [],
        youtubeVideos: [
          {
            id: "yt-3-3-placeholder",
            title: "Types of Chemical Reactions — Lecture",
            channel: "Maharashtra SSC Science",
            duration: "Curated Slot",
            videoId: null,
            videoUrl: null,
          },
        ],
      },
      {
        id: "ch3-t4",
        number: "3.4",
        title: "Endothermic/Exothermic Processes & Rate of Reaction Factors",
        readMinutes: 5,
        summary: "Heat absorbed vs. heat released, and 5 factors controlling reaction speed.",
        diagramType: "reaction-types",
        diagramTitle: "5 Factors Affecting Rate of Reaction",
        diagramCaption:
          "Nature of reactants (Al > Zn), particle size (powder > pieces), concentration, temperature, and catalyst (MnO₂).",
        simulationType: "equation-balancer-sim",
        simulationTitle: "Test Balanced Equations",
        blocks: [
          {
            id: "ch3-t4-b1",
            heading: "Endothermic vs. Exothermic & Rate Factors (Pages 38–41)",
            text: "[[endothermic|Endothermic]] processes absorb heat (KNO₃ in water cools down), while exothermic processes release heat (NaOH in water warms up). Rate increases with reactive metals, smaller particle size, higher concentration, higher temperature, and adding a [[catalyst]] (like MnO₂ in 2KClO₃ → 2KCl + 3O₂).",
            analogy:
              "Powdered jaggery dissolves in tea much faster than a solid block because smaller pieces have more surface area!",
          },
        ],
        solvedExamples: [],
        youtubeVideos: [
          {
            id: "yt-3-4-placeholder",
            title: "Rate of Chemical Reactions — Lecture",
            channel: "Maharashtra SSC Science",
            duration: "Curated Slot",
            videoId: null,
            videoUrl: null,
          },
        ],
      },
      {
        id: "ch3-t5",
        number: "3.5",
        title: "Oxidation, Reduction (Redox), Corrosion & Rancidity",
        readMinutes: 6,
        summary: "Electron/oxygen transfer, electrochemical rusting (Fe₂O₃·H₂O), and rancidity.",
        diagramType: "redox-rusting",
        diagramTitle: "Fig 3.7: Rusting of Iron (Electrochemical Redox)",
        diagramCaption:
          "Anode: Fe → Fe²⁺ + 2e⁻; Cathode: O₂ + 4H⁺ + 4e⁻ → 2H₂O; Rust: Fe₂O₃·H₂O.",
        simulationType: "equation-balancer-sim",
        simulationTitle: "Practice Balancing",
        blocks: [
          {
            id: "ch3-t5-b1",
            heading: "Redox Reactions (Pages 41–43)",
            text: "[[oxidation|Oxidation]] means gaining oxygen, losing hydrogen, or losing electrons (Fe²⁺ → Fe³⁺). Reduction is gaining hydrogen, losing oxygen, or gaining electrons. When both occur simultaneously (CuO + H₂ → Cu + H₂O), it is a Redox reaction.",
            analogy:
              "In a bank transfer, one account loses money (oxidation) while the other gains it (reduction) at the same time.",
          },
          {
            id: "ch3-t5-b2",
            heading: "Corrosion & Rancidity (Pages 44–45)",
            text: "Both water and air are needed for [[corrosion]] of iron (rust: Fe₂O₃·H₂O), which speeds up in salt water. Leftover cooking oil oxidises and smells foul (rancidity), prevented by antioxidants and airtight containers.",
            analogy:
              "Storing namkeen in an airtight dabba stops oxygen from making it stale and rancid.",
          },
        ],
        solvedExamples: [],
        youtubeVideos: [
          {
            id: "yt-3-5-placeholder",
            title: "Redox, Corrosion & Rancidity — Lecture",
            channel: "Maharashtra SSC Science",
            duration: "Curated Slot",
            videoId: null,
            videoUrl: null,
          },
        ],
      },
    ],
    lmrNotes: [
      "Balanced equation follows Law of Conservation of Mass (never change subscripts).",
      "4 Types: Combination, Decomposition, Displacement, Double Displacement.",
      "Endothermic absorbs heat; Exothermic releases heat.",
      "5 Rate Factors: Nature of reactants, Particle size, Concentration, Temperature, Catalyst.",
      "Oxidation = +O₂ / −H₂ / −e⁻; Reduction = −O₂ / +H₂ / +e⁻.",
      "Rust formula: Fe₂O₃·H₂O; Rancidity prevented by antioxidants & airtight containers.",
    ],
    formulas: [
      {
        name: "Balanced Neutralization",
        formula: "2NaOH + H₂SO₄ → Na₂SO₄ + 2H₂O",
        siUnit: "Ratio 2:1:1:2",
        symbols: "Base + Acid → Salt + Water",
      },
      {
        name: "Rusting of Iron",
        formula: "2Fe³⁺ + 4H₂O → Fe₂O₃·H₂O + 6H⁺",
        siUnit: "Electrochemical Redox",
        symbols: "Fe₂O₃·H₂O = Hydrated ferric oxide (Rust)",
      },
    ],
    pyqs: [
      {
        id: "pyq-3-1",
        chapterId: "ch3",
        topicId: "ch3-t5",
        examYear: "Textbook Exercise",
        marks: 1,
        questionType: "MCQ",
        question: "The conversion of ferrous sulphate to ferric sulphate is _____ reaction.",
        structuredAnswer: [
          { point: "Oxidation reaction (Fe²⁺ loses an electron to become Fe³⁺).", markAllocation: "1 Mark" },
        ],
        verifiedSource: "Balbharati Textbook Exercise",
      },
      {
        id: "pyq-3-2",
        chapterId: "ch3",
        topicId: "ch3-t4",
        examYear: "Textbook Exercise",
        marks: 2,
        questionType: "Scientific Reason",
        question: "It takes time for pieces of Shahabad tile to disappear in HCl, but its powder disappears rapidly.",
        structuredAnswer: [
          {
            point: "The rate of a chemical reaction depends on the size of the reactant particles.",
            markAllocation: "1 Mark",
          },
          {
            point: "Smaller particles (powder) provide a larger surface area for HCl to react, making effervescence of CO₂ much faster.",
            markAllocation: "1 Mark",
          },
        ],
        verifiedSource: "Balbharati Textbook Exercise",
      },
    ],
    audioSummary:
      "Chapter 3 Chemical Reactions: Every balanced equation keeps atom counts equal on both sides. The four main types are combination, decomposition, displacement, and double displacement. Catalysts speed up reactions without being consumed. Oxidation is losing electrons or gaining oxygen, while reduction is the opposite. Together they cause rusting of iron and rancidity in oily food.",
    quiz: [
      {
        id: "q3-1",
        topicId: "ch3-t3",
        question: "CaO + H₂O → Ca(OH)₂ + Heat is an example of:",
        options: [
          "Decomposition & Endothermic",
          "Combination & Exothermic",
          "Displacement",
          "Double Displacement",
        ],
        correctIndex: 1,
        explanation: "Two reactants combine into one product and release heat.",
        trickyWords: ["endothermic"],
      },
      {
        id: "q3-2",
        topicId: "ch3-t4",
        question: "Which substance speeds up KClO₃ decomposition without changing itself?",
        options: ["Water", "MnO₂ (Catalyst)", "NaCl", "H₂SO₄"],
        correctIndex: 1,
        explanation: "Manganese dioxide (MnO₂) acts as a catalyst.",
        trickyWords: ["catalyst"],
      },
      {
        id: "q3-3",
        topicId: "ch3-t5",
        question: "In CuO + H₂ → Cu + H₂O, which substance undergoes reduction?",
        options: ["H₂", "CuO", "H₂O", "Cu"],
        correctIndex: 1,
        explanation: "CuO loses oxygen to form Cu, so CuO is reduced.",
        trickyWords: ["oxidation"],
      },
      {
        id: "q3-4",
        topicId: "ch3-t5",
        question: "Rancidity in stored cooking oil can be prevented by:",
        options: [
          "Keeping it in open sunlight",
          "Adding water",
          "Using airtight containers & antioxidants",
          "Heating it daily",
        ],
        correctIndex: 2,
        explanation: "Airtight containers and antioxidants slow down air oxidation.",
        trickyWords: ["corrosion", "oxidation"],
      },
    ],
  },
  {
    id: "ch4",
    number: 4,
    title: "Effects of Electric Current",
    subtitle: "Joule's heating, solenoid, electric motor, Faraday's induction & AC/DC",
    accentBg: "#F5ECD7",
    accentFill: "#EBC46A",
    topics: [
      {
        id: "ch4-t1",
        number: "4.1",
        title: "Energy Transfer in Electric Circuit & Joule's Law of Heating",
        readMinutes: 7,
        summary: "H = I²Rt, 1 kWh = 3.6 × 10⁶ J, Nichrome vs Tungsten, fuse & MCB.",
        diagramType: "joule-heating",
        diagramTitle: "Fig 4.2 & 4.3: Electric Circuit & Nichrome Heating Coil",
        diagramCaption:
          "Heat produced H = I²Rt; Nichrome alloy is used in heaters while Tungsten (3400°C) is used in bulbs.",
        simulationType: "motor-polarity-sim",
        simulationTitle: "Explore Current & Polarity Effects",
        blocks: [
          {
            id: "ch4-t1-b1",
            heading: "Joule's Law of Heating & Power (Pages 48–49)",
            text: "Power P = V·I (Watt). Heat produced in a resistor in time t is H = P·t = V·I·t = I²Rt (Joule's Law of Heating). 1 unit of electrical energy = 1 kWh = 1000 W × 3600 s = 3.6 × 10⁶ J. Home supply uses Live, Neutral (220 V PD), and Earth wires protected by a fuse or MCB.",
            analogy:
              "Electrons pushing through high-resistance Nichrome wire create heat just like rubbing your palms fast!",
          },
        ],
        solvedExamples: [
          {
            id: "ex-4-1",
            title: "Textbook Example 1 (Page 50): Nichrome Coil",
            problem:
              "A 6 m Nichrome coil (R = 22 Ω) is connected to 220 V. Compare power if cut in half (R = 11 Ω).",
            given: ["V = 220 V", "R₁ = 22 Ω (full), R₂ = 11 Ω (half)"],
            formula: "P = V² / R",
            steps: [
              "Full wire: P₁ = 220² / 22 = 2200 W",
              "Half wire: P₂ = 220² / 11 = 4400 W",
            ],
            answer: "2200 W (full) and 4400 W (half — more heat)",
            markingBreakdown: {
              given: "½ Mark",
              formula: "½ Mark",
              substitution: "1 Mark",
              finalAnswer: "1 Mark (with Watts)",
            },
          },
          {
            id: "ex-4-2",
            title: "Textbook Example 4 (Page 51): Tungsten Bulb",
            problem:
              "A bulb draws 0.45 A at 220 V for 10 hours. Find its wattage and units consumed.",
            given: ["V = 220 V, I = 0.45 A, t = 10 h"],
            formula: "P = V × I  |  Energy = P × t",
            steps: [
              "P = 220 × 0.45 = 99 W",
              "Energy = 99 W × 10 h = 990 Wh = 0.99 kWh",
            ],
            answer: "99 W, 0.99 kWh (units)",
            markingBreakdown: {
              given: "½ Mark",
              formula: "½ Mark",
              substitution: "1 Mark",
              finalAnswer: "1 Mark",
            },
          },
        ],
        youtubeVideos: [
          {
            id: "yt-4-1-placeholder",
            title: "Joule's Law of Heating — Lecture",
            channel: "Maharashtra SSC Science",
            duration: "Curated Slot",
            videoId: null,
            videoUrl: null,
          },
        ],
      },
      {
        id: "ch4-t2",
        number: "4.2",
        title: "Magnetic Effect of Current, Right-Hand Thumb Rule & Solenoid",
        readMinutes: 5,
        summary: "Oersted's discovery, Right-Hand Thumb Rule, and uniform field inside a solenoid.",
        diagramType: "solenoid-field",
        diagramTitle: "Fig 4.7 & 4.9: Right-Hand Thumb Rule & Solenoid",
        diagramCaption:
          "Inside a solenoid, magnetic lines of force are parallel, meaning the magnetic field is uniform.",
        simulationType: "motor-polarity-sim",
        simulationTitle: "Flip Battery Polarity & Magnetic Needle",
        blocks: [
          {
            id: "ch4-t2-b1",
            heading: "Right-Hand Thumb Rule & Solenoid (Pages 52–54)",
            text: "Hold a conductor in your right hand with thumb along the current; curled fingers show the magnetic field direction. A copper wire wound in a chain of loops is a [[solenoid]], producing a uniform magnetic field inside just like a bar magnet.",
            analogy:
              "An electromagnet crane in a scrapyard is a giant solenoid lifting heavy iron!",
          },
        ],
        solvedExamples: [],
        youtubeVideos: [
          {
            id: "yt-4-2-placeholder",
            title: "Magnetic Effect & Solenoid — Lecture",
            channel: "Maharashtra SSC Science",
            duration: "Curated Slot",
            videoId: null,
            videoUrl: null,
          },
        ],
      },
      {
        id: "ch4-t3",
        number: "4.3",
        title: "Force on Conductor, Fleming's Left-Hand Rule & Electric Motor",
        readMinutes: 6,
        summary: "Converting electrical energy into mechanical rotation using split rings.",
        diagramType: "electric-motor",
        diagramTitle: "Fig 4.13: Electric Motor (Split Rings X & Y)",
        diagramCaption:
          "Split rings reverse current in the loop every half rotation so the axle keeps rotating continuously.",
        simulationType: "motor-polarity-sim",
        simulationTitle: "Interactive Motor & Polarity Reverser",
        blocks: [
          {
            id: "ch4-t3-b1",
            heading: "Fleming's Left-Hand Rule & Electric Motor (Pages 55–56)",
            text: "Stretch left-hand thumb (Force), index finger (Magnetic Field), and middle finger (Current) mutually perpendicular. An electric motor uses split rings (X, Y) and carbon brushes (E, F) to reverse loop current every half turn, keeping rotation anticlockwise.",
            analogy:
              "Just like pushing a swing at the right moment each half-cycle keeps it swinging!",
          },
        ],
        solvedExamples: [],
        youtubeVideos: [
          {
            id: "yt-4-3-placeholder",
            title: "Electric Motor Principle & Working — Lecture",
            channel: "Maharashtra SSC Science",
            duration: "Curated Slot",
            videoId: null,
            videoUrl: null,
          },
        ],
      },
      {
        id: "ch4-t4",
        number: "4.4",
        title: "Electromagnetic Induction, Faraday's Law & Fleming's Right-Hand Rule",
        readMinutes: 5,
        summary: "Inducing current in a coil by changing magnetic lines of force.",
        diagramType: "solenoid-field",
        diagramTitle: "Fig 4.15 & 4.17: Faraday's Induction & Right-Hand Rule",
        diagramCaption:
          "Whenever magnetic lines of force passing through a coil change, current is induced.",
        simulationType: "motor-polarity-sim",
        simulationTitle: "Test Magnetic Direction",
        blocks: [
          {
            id: "ch4-t4-b1",
            heading: "Faraday's Law & Fleming's Right-Hand Rule (Pages 57–58)",
            text: "Michael Faraday showed in 1831 that changing magnetic lines of force through a coil produces [[induction|electromagnetic induction]]. Fleming's Right-Hand Rule (Thumb = Motion, Index = Field, Middle = Induced Current) gives the induced current direction.",
            analogy:
              "Moving a magnet past a copper coil pushes electrons like an invisible pump.",
          },
        ],
        solvedExamples: [],
        youtubeVideos: [
          {
            id: "yt-4-4-placeholder",
            title: "Electromagnetic Induction — Lecture",
            channel: "Maharashtra SSC Science",
            duration: "Curated Slot",
            videoId: null,
            videoUrl: null,
          },
        ],
      },
      {
        id: "ch4-t5",
        number: "4.5",
        title: "AC vs DC & Electric Generator (AC/DC)",
        readMinutes: 5,
        summary: "Alternating current (50 Hz in India) vs Direct current and generators.",
        diagramType: "ac-dc-wave",
        diagramTitle: "Fig 4.19 & 4.20: AC vs DC & Electric Generator",
        diagramCaption:
          "DC flows in one direction; AC reverses periodically (50 Hz in India = 50 cycles per second).",
        simulationType: "motor-polarity-sim",
        simulationTitle: "Flip Current Direction Live",
        blocks: [
          {
            id: "ch4-t5-b1",
            heading: "AC, DC & Electric Generator (Pages 59–60)",
            text: "DC flows in one direction; AC oscillates sinusoidally at 50 Hz in India (1 cycle every 1/50 s) for minimum power loss in transmission. An AC generator uses two full conducting rings (R₁, R₂), while a DC generator uses a split ring.",
            analogy:
              "DC is like traffic on a one-way road; AC is like a pendulum swinging smoothly back and forth.",
          },
        ],
        solvedExamples: [],
        youtubeVideos: [
          {
            id: "yt-4-5-placeholder",
            title: "AC & DC Generator — Lecture",
            channel: "Maharashtra SSC Science",
            duration: "Curated Slot",
            videoId: null,
            videoUrl: null,
          },
        ],
      },
    ],
    lmrNotes: [
      "Joule's Law: H = I²Rt = VIt = (V²/R)t. 1 kWh = 3.6 × 10⁶ J.",
      "Home supply: 220 V AC, 50 Hz; fuse/MCB protects against short circuit & overloading.",
      "Fleming's Left-Hand Rule → Electric Motor (Electrical → Mechanical energy).",
      "Fleming's Right-Hand Rule → Electric Generator (Mechanical → Electrical energy).",
      "AC generator uses two full rings; DC generator uses a split ring.",
    ],
    formulas: [
      {
        name: "Electrical Power",
        formula: "P = V·I = I²R = V²/R",
        siUnit: "Watt (W)",
        symbols: "V = voltage (V), I = current (A), R = resistance (Ω)",
      },
      {
        name: "Joule's Law of Heating",
        formula: "H = I²·R·t",
        siUnit: "Joule (J)",
        symbols: "t = time in seconds",
      },
      {
        name: "Commercial Energy Unit",
        formula: "1 kWh = 3.6 × 10⁶ J",
        siUnit: "kWh (1 Unit)",
        symbols: "1000 W used for 1 hour",
      },
    ],
    pyqs: [
      {
        id: "pyq-4-1",
        chapterId: "ch4",
        topicId: "ch4-t1",
        examYear: "Textbook Exercise",
        marks: 2,
        questionType: "Scientific Reason",
        question: "Tungsten metal is used to make a solenoid type coil in an electric bulb.",
        structuredAnswer: [
          {
            point: "Tungsten has a very high melting point (~3400°C) and high resistivity.",
            markAllocation: "1 Mark",
          },
          {
            point: "When current passes, it gets heated to high temperature and emits bright light without melting.",
            markAllocation: "1 Mark",
          },
        ],
        verifiedSource: "Balbharati Textbook Exercise",
      },
      {
        id: "pyq-4-2",
        chapterId: "ch4",
        topicId: "ch4-t1",
        examYear: "Textbook Exercise",
        marks: 3,
        questionType: "Numerical",
        question: "An electric iron of 1100 W is operated for 2 hrs daily in April. Find electrical expenses at Rs 5 per unit.",
        structuredAnswer: [
          { point: "Given: P = 1100 W = 1.1 kW, t = 2 h/day, Days in April = 30.", markAllocation: "½ Mark" },
          { point: "Formula: Energy = P × t × days", markAllocation: "½ Mark" },
          { point: "Substitution: Energy = 1.1 × 2 × 30 = 66 kWh (units).", markAllocation: "1 Mark" },
          { point: "Final Answer: Cost = 66 × 5 = Rs 330.", markAllocation: "1 Mark" },
        ],
        verifiedSource: "Balbharati Textbook Exercise",
      },
    ],
    audioSummary:
      "Chapter 4 Effects of Electric Current: Current flowing through a resistor produces heat H equals I squared R t. A coil of wire called a solenoid creates a uniform magnetic field inside. Motors use Fleming's Left-Hand Rule and split rings to spin, while generators use Faraday's induction and Fleming's Right-Hand Rule to produce 50 Hertz AC electricity.",
    quiz: [
      {
        id: "q4-1",
        topicId: "ch4-t1",
        question: "1 kilowatt-hour (1 kWh) is equal to:",
        options: ["3.6 × 10³ J", "3.6 × 10⁶ J", "1000 J", "220 J"],
        correctIndex: 1,
        explanation: "1000 W × 3600 s = 3.6 × 10⁶ Joules.",
        trickyWords: ["solenoid"],
      },
      {
        id: "q4-2",
        topicId: "ch4-t3",
        question: "Which rule is used to find the direction of force on a motor coil?",
        options: [
          "Right-Hand Thumb Rule",
          "Fleming's Left-Hand Rule",
          "Fleming's Right-Hand Rule",
          "Snell's Law",
        ],
        correctIndex: 1,
        explanation: "Motors convert electrical to mechanical energy using Fleming's Left-Hand Rule.",
        trickyWords: ["solenoid"],
      },
      {
        id: "q4-3",
        topicId: "ch4-t5",
        question: "What is the frequency of AC electricity supplied to homes in India?",
        options: ["25 Hz", "50 Hz", "100 Hz", "220 Hz"],
        correctIndex: 1,
        explanation: "Indian power stations generate AC at 50 cycles per second (50 Hz).",
        trickyWords: ["induction"],
      },
      {
        id: "q4-4",
        topicId: "ch4-t2",
        question: "Inside a current-carrying solenoid, the magnetic field lines are:",
        options: ["Zero", "Parallel and uniform", "Circular", "Random"],
        correctIndex: 1,
        explanation: "Parallel lines inside a solenoid indicate a uniform magnetic field.",
        trickyWords: ["solenoid"],
      },
    ],
  },
  {
    id: "ch5",
    number: 5,
    title: "Heat",
    subtitle: "Latent heat, regelation, anomalous water (4°C), humidity & calorimetry",
    accentBg: "#FBE4D8",
    accentFill: "#F09D75",
    topics: [
      {
        id: "ch5-t1",
        number: "5.1",
        title: "Latent Heat of Fusion & Vaporization",
        readMinutes: 5,
        summary: "Why temperature stays flat at 0°C and 100°C while ice melts or water boils.",
        diagramType: "heat-phase-graph",
        diagramTitle: "Fig 5.2: Temperature vs Time Graph",
        diagramCaption:
          "Flat lines AB (0°C) and CD (100°C) show latent heat breaking molecular bonds without raising temperature.",
        simulationType: "heat-phase-slider",
        simulationTitle: "Interactive Phase & Heat Slider (0°C → 100°C)",
        blocks: [
          {
            id: "ch5-t1-b1",
            heading: "Specific Latent Heat of Fusion & Vaporization (Pages 62–63)",
            text: "During melting (0°C) or boiling (100°C), heat is absorbed at constant temperature to weaken/break molecular bonds. This hidden energy is [[latentheat|latent heat]] (ice fusion = 80 cal/g or 333 kJ/kg; water vaporization = 540 cal/g or 2256 kJ/kg).",
            analogy:
              "All heat energy goes into unlocking tightly held ice molecules, like paying a toll before the car moves forward.",
          },
        ],
        solvedExamples: [
          {
            id: "ex-5-1",
            title: "Textbook Example 3 (Page 70): Steam Melting Ice",
            problem: "80 g steam at 97°C is released on 0°C ice. How much ice melts?",
            given: ["m_steam = 80 g, L_vap = 540 cal/g, L_melt = 80 cal/g"],
            formula: "Q_released = m·L_vap + m·c·ΔT = m_ice · L_melt",
            steps: [
              "Steam → water at 97°C: 80 × 540 = 43,200 cal",
              "97°C → 0°C water: 80 × 1 × 97 = 7,760 cal",
              "Total heat = 50,960 cal ⇒ m_ice = 50,960 / 80 = 637 g",
            ],
            answer: "637 g of ice melts",
            markingBreakdown: {
              given: "½ Mark",
              formula: "½ Mark",
              substitution: "1 Mark",
              finalAnswer: "1 Mark",
            },
          },
        ],
        youtubeVideos: [
          {
            id: "yt-5-1-placeholder",
            title: "Latent Heat of Fusion & Vaporization — Lecture",
            channel: "Maharashtra SSC Science",
            duration: "Curated Slot",
            videoId: null,
            videoUrl: null,
          },
        ],
      },
      {
        id: "ch5-t2",
        number: "5.2",
        title: "Regelation",
        readMinutes: 4,
        summary: "Ice melting under pressure and re-freezing when pressure is removed.",
        diagramType: "regelation-wire",
        diagramTitle: "Fig 5.3: Wire Passing Through Ice Slab",
        diagramCaption:
          "Weighted wire melts ice below it due to pressure; water above re-freezes so the slab never breaks.",
        simulationType: "heat-phase-slider",
        simulationTitle: "Explore Water & Ice Transitions",
        blocks: [
          {
            id: "ch5-t2-b1",
            heading: "Regelation Experiment (Page 64)",
            text: "Pressure lowers ice's melting point below 0°C. In [[regelation]], ice melts under pressure and turns back into solid ice once pressure is removed.",
            analogy:
              "When you squeeze shredded ice tightly around a stick, it melts slightly and freezes into a solid ice-ball (gola)!",
          },
        ],
        solvedExamples: [],
        youtubeVideos: [
          {
            id: "yt-5-2-placeholder",
            title: "Regelation — Lecture",
            channel: "Maharashtra SSC Science",
            duration: "Curated Slot",
            videoId: null,
            videoUrl: null,
          },
        ],
      },
      {
        id: "ch5-t3",
        number: "5.3",
        title: "Anomalous Behaviour of Water & Hope's Apparatus",
        readMinutes: 6,
        summary: "Why water is densest at 4°C and how fish survive under frozen lakes.",
        diagramType: "anomalous-water",
        diagramTitle: "Fig 5.4 & 5.5: Volume vs Temperature Curve & Hope's Apparatus",
        diagramCaption:
          "Water contracts from 0°C to 4°C (minimum volume, maximum density at 4°C), then expands above 4°C.",
        simulationType: "heat-phase-slider",
        simulationTitle: "Interactive 0°C–10°C Density Peak at 4°C",
        blocks: [
          {
            id: "ch5-t3-b1",
            heading: "Anomalous Behaviour & Hope's Apparatus (Pages 64–66)",
            text: "Water shows [[anomalous|anomalous behaviour]] between 0°C and 4°C: on heating from 0°C to 4°C, it contracts instead of expanding, reaching maximum density at 4°C. In Hope's apparatus, lower thermometer T₁ stabilizes at 4°C while upper thermometer T₂ drops to 0°C first.",
            analogy:
              "Because 4°C water is heaviest, it stays at the bottom of frozen lakes, keeping aquatic plants and fish alive!",
          },
        ],
        solvedExamples: [],
        youtubeVideos: [
          {
            id: "yt-5-3-placeholder",
            title: "Anomalous Behaviour of Water — Lecture",
            channel: "Maharashtra SSC Science",
            duration: "Curated Slot",
            videoId: null,
            videoUrl: null,
          },
        ],
      },
      {
        id: "ch5-t4",
        number: "5.4",
        title: "Dew Point, Humidity & Units of Heat",
        readMinutes: 4,
        summary: "Relative humidity, morning dew droplets, and 1 cal = 4.18 J.",
        diagramType: "anomalous-water",
        diagramTitle: "Dew Point & Relative Humidity",
        diagramCaption:
          "Air becomes 100% saturated at the dew point; >60% feels humid, <60% feels dry.",
        simulationType: "heat-phase-slider",
        simulationTitle: "Temperature & State Explorer",
        blocks: [
          {
            id: "ch5-t4-b1",
            heading: "Dew Point, Relative Humidity & 1 cal = 4.18 J (Pages 66–67)",
            text: "Dew point is the temperature at which unsaturated air becomes saturated (100% relative humidity). Heat is measured in Joules (SI) or calories (1 cal = 4.18 J, defined for heating 1 g water from 14.5°C to 15.5°C).",
            analogy:
              "Droplets on a cold water bottle form because air touching the cold glass cools below its dew point!",
          },
        ],
        solvedExamples: [],
        youtubeVideos: [
          {
            id: "yt-5-4-placeholder",
            title: "Dew Point & Humidity — Lecture",
            channel: "Maharashtra SSC Science",
            duration: "Curated Slot",
            videoId: null,
            videoUrl: null,
          },
        ],
      },
      {
        id: "ch5-t5",
        number: "5.5",
        title: "Specific Heat Capacity, Principle of Heat Exchange & Calorimeter",
        readMinutes: 6,
        summary: "Heat lost by hot object = Heat gained by cold object (Q = m·c·ΔT).",
        diagramType: "calorimeter-exchange",
        diagramTitle: "Fig 5.10: Principle of Heat Exchange",
        diagramCaption:
          "In an isolated heat-resistant box, heat lost by the hot object equals heat gained by the cold object.",
        simulationType: "heat-phase-slider",
        simulationTitle: "Explore Thermal States",
        blocks: [
          {
            id: "ch5-t5-b1",
            heading: "Specific Heat & Calorimetry (Pages 68–70)",
            text: "Specific heat capacity (c) is the heat needed to raise unit mass by 1°C (Q = m·c·ΔT). Using a [[calorimeter]], heat lost by a hot solid equals heat gained by water + calorimeter.",
            analogy:
              "Water has high specific heat (1 cal/g°C), so coastal cities like Mumbai stay milder than inland cities.",
          },
        ],
        solvedExamples: [
          {
            id: "ex-5-2",
            title: "Textbook Example 2 (Page 70): Copper Sphere in Calorimeter",
            problem:
              "100 g copper at 100°C is dropped into 195 g water at 20°C inside a 50 g copper calorimeter (c_Cu = 0.1 cal/g°C). Find final temperature T.",
            given: [
              "m_ball = 100 g, T₁ = 100°C, c_Cu = 0.1",
              "m_water = 195 g, m_cal = 50 g, T₂ = 20°C",
            ],
            formula: "Q_lost = Q_water + Q_calorimeter",
            steps: [
              "100 × 0.1 × (100 − T) = 195 × 1 × (T − 20) + 50 × 0.1 × (T − 20)",
              "10(100 − T) = 200(T − 20) ⇒ 210T = 5000",
              "T = 23.8°C",
            ],
            answer: "23.8°C",
            markingBreakdown: {
              given: "½ Mark",
              formula: "½ Mark",
              substitution: "1 Mark",
              finalAnswer: "1 Mark",
            },
          },
        ],
        youtubeVideos: [
          {
            id: "yt-5-5-placeholder",
            title: "Specific Heat & Calorimeter — Lecture",
            channel: "Maharashtra SSC Science",
            duration: "Curated Slot",
            videoId: null,
            videoUrl: null,
          },
        ],
      },
    ],
    lmrNotes: [
      "Latent heat changes state at constant temperature (L_fusion ice = 80 cal/g, L_vap steam = 540 cal/g).",
      "Regelation: melting under pressure, refreezing on release.",
      "Anomalous behaviour of water: contracts from 0°C to 4°C; max density at 4°C.",
      "Relative humidity > 60% feels humid; 100% at dew point.",
      "Heat Q = m·c·ΔT; 1 cal = 4.18 J; Heat lost = Heat gained.",
    ],
    formulas: [
      {
        name: "Heat Absorbed / Lost",
        formula: "Q = m · c · ΔT",
        siUnit: "Joule (J) or cal",
        symbols: "m = mass, c = specific heat, ΔT = temp change",
      },
      {
        name: "Latent Heat",
        formula: "Q = m · L",
        siUnit: "J or cal",
        symbols: "L = specific latent heat",
      },
      {
        name: "Relative Humidity",
        formula: "% RH = (Actual vapour / Saturated vapour) × 100",
        siUnit: "%",
        symbols: "100% at dew point",
      },
    ],
    pyqs: [
      {
        id: "pyq-5-1",
        chapterId: "ch5",
        topicId: "ch5-t3",
        examYear: "Textbook Exercise",
        marks: 2,
        questionType: "Scientific Reason",
        question: "In cold regions in winter, the rocks crack due to anomalous expansion of water.",
        structuredAnswer: [
          {
            point: "Water trapped in rock crevices cools below 4°C and expands anomalously until 0°C.",
            markAllocation: "1 Mark",
          },
          {
            point: "Because it cannot expand freely inside the narrow crack, it exerts huge outward pressure, cracking the rock.",
            markAllocation: "1 Mark",
          },
        ],
        verifiedSource: "Balbharati Textbook Exercise",
      },
    ],
    audioSummary:
      "Chapter 5 Heat: Latent heat changes state without changing temperature, like ice melting at 0 degrees Celsius. Regelation is ice melting under pressure and freezing again. Water behaves anomalously between 0 and 4 degrees Celsius, reaching maximum density at 4 degrees Celsius to protect aquatic life. Specific heat Q equals m c delta T governs calorimetry.",
    quiz: [
      {
        id: "q5-1",
        topicId: "ch5-t3",
        question: "At what temperature does water have its maximum density?",
        options: ["0°C", "4°C", "10°C", "100°C"],
        correctIndex: 1,
        explanation: "Water has minimum volume and maximum density at 4°C.",
        trickyWords: ["anomalous"],
      },
      {
        id: "q5-2",
        topicId: "ch5-t1",
        question: "While ice melts at 0°C, the thermometer reading:",
        options: ["Rises steadily", "Drops to -4°C", "Remains constant at 0°C", "Jumps to 100°C"],
        correctIndex: 2,
        explanation: "Heat goes into latent heat of fusion to break solid bonds.",
        trickyWords: ["latentheat"],
      },
      {
        id: "q5-3",
        topicId: "ch5-t4",
        question: "1 calorie is equal to how many Joules?",
        options: ["1.8 J", "4.18 J", "9.8 J", "80 J"],
        correctIndex: 1,
        explanation: "1 cal = 4.18 Joules.",
        trickyWords: ["calorimeter"],
      },
      {
        id: "q5-4",
        topicId: "ch5-t2",
        question: "Preparing a solid ice-ball (gola) by pressing shredded ice uses:",
        options: ["Vaporization", "Regelation", "Sublimation", "Dispersion"],
        correctIndex: 1,
        explanation: "Pressure melts ice slightly, and releasing pressure re-freezes it together.",
        trickyWords: ["regelation"],
      },
    ],
  },
  {
    id: "ch6",
    number: 6,
    title: "Refraction of Light",
    subtitle: "Snell's law, refractive index, mirage, dispersion & total internal reflection",
    accentBg: "#DCEEFB",
    accentFill: "#74B4E6",
    topics: [
      {
        id: "ch6-t1",
        number: "6.1",
        title: "Refraction Through a Glass Slab & Laws of Refraction (Snell's Law)",
        readMinutes: 5,
        summary: "Why light bends across media and sin i / sin r = constant.",
        diagramType: "glass-slab-refraction",
        diagramTitle: "Fig 6.1: Refraction Through a Glass Slab",
        diagramCaption:
          "Emergent ray MD is parallel to incident ray AN (i = e), but laterally displaced.",
        simulationType: "tir-angle-slider",
        simulationTitle: "Interactive Ray & Angle Simulator",
        blocks: [
          {
            id: "ch6-t1-b1",
            heading: "Laws of Refraction & Snell's Law (Pages 73–74)",
            text: "Light changes direction when going from one transparent medium to another — this is [[refraction]]. Laws: (1) Incident ray, refracted ray, and normal lie in the same plane; (2) sin(i) / sin(r) = constant = n (Snell's Law).",
            analogy:
              "Like a bicycle wheel hitting mud at an angle — one side slows down first, turning the wheel!",
          },
        ],
        solvedExamples: [],
        youtubeVideos: [
          {
            id: "yt-6-1-placeholder",
            title: "Laws of Refraction — Lecture",
            channel: "Maharashtra SSC Science",
            duration: "Curated Slot",
            videoId: null,
            videoUrl: null,
          },
        ],
      },
      {
        id: "ch6-t2",
        number: "6.2",
        title: "Refractive Index (n = v₁ / v₂)",
        readMinutes: 5,
        summary: "Comparing light speed in vacuum, air, water (1.33), glass (1.52), and diamond (2.42).",
        diagramType: "glass-slab-refraction",
        diagramTitle: "Fig 6.4: Bending Towards vs Away from Normal",
        diagramCaption:
          "Rarer → Denser bends towards normal; Denser → Rarer bends away from normal.",
        simulationType: "tir-angle-slider",
        simulationTitle: "Test Incident Angle & Critical Angle",
        blocks: [
          {
            id: "ch6-t2-b1",
            heading: "Absolute & Relative Refractive Index (Page 75)",
            text: "Refractive index ₁n₂ = v₁ / v₂. Rarer to denser bends towards the normal; denser to rarer bends away from the normal. Diamond has the highest natural refractive index (2.42).",
            analogy:
              "Running on a smooth road (rarer) vs wading into water (denser) — water slows you down.",
          },
        ],
        solvedExamples: [
          {
            id: "ex-6-1",
            title: "Textbook Example 1 (Page 79): Velocity of Light in Water",
            problem: "Absolute refractive index of water is 1.36. Find velocity of light in water (v₁ = 3 × 10⁸ m/s).",
            given: ["v₁ = 3 × 10⁸ m/s", "n = 1.36"],
            formula: "n = v₁ / v₂",
            steps: [
              "1.36 = (3 × 10⁸) / v₂",
              "v₂ = (3 × 10⁸) / 1.36 = 2.21 × 10⁸ m/s",
            ],
            answer: "2.21 × 10⁸ m/s",
            markingBreakdown: {
              given: "½ Mark",
              formula: "½ Mark",
              substitution: "1 Mark",
              finalAnswer: "1 Mark",
            },
          },
        ],
        youtubeVideos: [
          {
            id: "yt-6-2-placeholder",
            title: "Refractive Index & Numericals — Lecture",
            channel: "Maharashtra SSC Science",
            duration: "Curated Slot",
            videoId: null,
            videoUrl: null,
          },
        ],
      },
      {
        id: "ch6-t3",
        number: "6.3",
        title: "Atmospheric Refraction (Mirage, Twinkling of Stars, Early Sunrise/Sunset)",
        readMinutes: 5,
        summary: "Why stars twinkle while planets don't, and why we see the Sun 2 minutes early.",
        diagramType: "glass-slab-refraction",
        diagramTitle: "Fig 6.6 & 6.7: Atmospheric Refraction",
        diagramCaption:
          "Changing air density bends starlight continuously, making stars appear slightly higher and twinkle.",
        simulationType: "tir-angle-slider",
        simulationTitle: "Explore Ray Bending",
        blocks: [
          {
            id: "ch6-t3-b1",
            heading: "Mirage, Twinkling & Early Sunrise (Pages 76–77)",
            text: "Stars are distant point sources, so shifting air density changes their apparent position and brightness (twinkling). Planets are closer collections of point sources whose average brightness stays steady.",
            analogy:
              "A single tiny candle flickers in wind, while a floodlight of 100 bulbs stays steady.",
          },
        ],
        solvedExamples: [],
        youtubeVideos: [
          {
            id: "yt-6-3-placeholder",
            title: "Atmospheric Refraction — Lecture",
            channel: "Maharashtra SSC Science",
            duration: "Curated Slot",
            videoId: null,
            videoUrl: null,
          },
        ],
      },
      {
        id: "ch6-t4",
        number: "6.4",
        title: "Dispersion of Light (Spectrum ROYGBIV)",
        readMinutes: 4,
        summary: "Splitting white light into seven colours through a glass prism.",
        diagramType: "prism-dispersion",
        diagramTitle: "Fig 6.8: Dispersion of Sunlight by a Glass Prism",
        diagramCaption:
          "Red (700 nm) bends the least and Violet (400 nm) bends the most, forming ROYGBIV.",
        simulationType: "tir-angle-slider",
        simulationTitle: "Explore Light Angles",
        blocks: [
          {
            id: "ch6-t4-b1",
            heading: "Dispersion Through a Prism (Page 77)",
            text: "[[dispersion|Dispersion]] is the separation of white light into seven colours (Violet to Red). Red light (700 nm) bends the least while violet (400 nm) bends the most.",
            analogy:
              "Different runners slowing down differently on sand, spreading out into a colourful line.",
          },
        ],
        solvedExamples: [],
        youtubeVideos: [
          {
            id: "yt-6-4-placeholder",
            title: "Dispersion of Light — Lecture",
            channel: "Maharashtra SSC Science",
            duration: "Curated Slot",
            videoId: null,
            videoUrl: null,
          },
        ],
      },
      {
        id: "ch6-t5",
        number: "6.5",
        title: "Partial & Total Internal Reflection (Critical Angle & Rainbow)",
        readMinutes: 5,
        summary: "How water droplets combine refraction, dispersion, and internal reflection to form rainbows.",
        diagramType: "total-internal-reflection",
        diagramTitle: "Fig 6.9 & 6.10: Critical Angle & Total Internal Reflection",
        diagramCaption:
          "When angle i exceeds the critical angle i_c, all light reflects back into the denser medium.",
        simulationType: "tir-angle-slider",
        simulationTitle: "Interactive Critical Angle & TIR Slider",
        blocks: [
          {
            id: "ch6-t5-b1",
            heading: "Critical Angle & Rainbow Formation (Page 78)",
            text: "At the [[criticalangle|critical angle]] (i_c), r = 90°. For i > i_c, Total Internal Reflection occurs. A rainbow combines dispersion, refraction, and internal reflection inside water droplets.",
            analogy:
              "Diamond sparkles because its small critical angle traps light bouncing inside like a hall of mirrors.",
          },
        ],
        solvedExamples: [],
        youtubeVideos: [
          {
            id: "yt-6-5-placeholder",
            title: "Total Internal Reflection & Rainbow — Lecture",
            channel: "Maharashtra SSC Science",
            duration: "Curated Slot",
            videoId: null,
            videoUrl: null,
          },
        ],
      },
    ],
    lmrNotes: [
      "Snell's Law: sin(i) / sin(r) = n = v₁ / v₂.",
      "Rarer → Denser bends towards normal; Denser → Rarer bends away.",
      "Dispersion: Red bends least (700 nm), Violet bends most (400 nm).",
      "Total Internal Reflection happens when denser → rarer and i > i_c.",
      "Rainbow = Refraction + Dispersion + Total Internal Reflection.",
    ],
    formulas: [
      {
        name: "Snell's Law",
        formula: "n = sin(i) / sin(r)",
        siUnit: "No unit (ratio)",
        symbols: "i = angle of incidence, r = angle of refraction",
      },
      {
        name: "Refractive Index & Velocity",
        formula: "₁n₂ = v₁ / v₂",
        siUnit: "No unit",
        symbols: "v₁, v₂ = speed of light in medium 1 and 2",
      },
      {
        name: "Critical Angle",
        formula: "₁n₂ = sin(i_c)  (when r = 90°)",
        siUnit: "degrees (°)",
        symbols: "i_c = critical angle",
      },
    ],
    pyqs: [
      {
        id: "pyq-6-1",
        chapterId: "ch6",
        topicId: "ch6-t3",
        examYear: "Textbook Exercise",
        marks: 2,
        questionType: "Scientific Reason",
        question: "We can see the Sun even when it is little below the horizon.",
        structuredAnswer: [
          {
            point: "Sunlight entering Earth's atmosphere travels from rarer to denser air layers.",
            markAllocation: "1 Mark",
          },
          {
            point: "Continuous atmospheric refraction bends the rays along a curved path, making the Sun visible before sunrise and after sunset.",
            markAllocation: "1 Mark",
          },
        ],
        verifiedSource: "Balbharati Textbook Exercise",
      },
    ],
    audioSummary:
      "Chapter 6 Refraction of Light: Light bends when crossing between transparent media according to Snell's law. Atmospheric refraction causes mirages, twinkling of stars, and early sunrise. A prism disperses white light into seven colours with violet bending most. Beyond the critical angle, total internal reflection occurs, which together with dispersion creates rainbows.",
    quiz: [
      {
        id: "q6-1",
        topicId: "ch6-t4",
        question: "Which colour bends the MOST when white light passes through a glass prism?",
        options: ["Red", "Yellow", "Green", "Violet"],
        correctIndex: 3,
        explanation: "Violet has the smallest wavelength (400 nm) and bends the most.",
        trickyWords: ["dispersion"],
      },
      {
        id: "q6-2",
        topicId: "ch6-t5",
        question: "At the critical angle (i = i_c), what is the angle of refraction (r)?",
        options: ["0°", "45°", "90°", "180°"],
        correctIndex: 2,
        explanation: "At the critical angle, the refracted ray skims the boundary at r = 90°.",
        trickyWords: ["criticalangle"],
      },
      {
        id: "q6-3",
        topicId: "ch6-t2",
        question: "When light enters glass (denser) from air (rarer), it bends:",
        options: [
          "Towards the normal",
          "Away from the normal",
          "Straight back",
          "Does not bend",
        ],
        correctIndex: 0,
        explanation: "Light slows down in glass and bends towards the normal.",
        trickyWords: ["refraction"],
      },
      {
        id: "q6-4",
        topicId: "ch6-t5",
        question: "A rainbow is produced by which combination of phenomena?",
        options: [
          "Only reflection",
          "Dispersion, refraction & internal reflection",
          "Only scattering",
          "Only absorption",
        ],
        correctIndex: 1,
        explanation: "Water droplets refract, disperse, and internally reflect sunlight.",
        trickyWords: ["dispersion", "refraction"],
      },
    ],
  },
  {
    id: "ch7",
    number: 7,
    title: "Lenses",
    subtitle: "Convex/concave ray diagrams, lens formula, power & eye defects",
    accentBg: "#EAE4FA",
    accentFill: "#9E8AE8",
    topics: [
      {
        id: "ch7-t1",
        number: "7.1",
        title: "Types of Lenses, Optical Centre, Principal Focus & Focal Length",
        readMinutes: 4,
        summary: "Converging convex lenses vs diverging concave lenses.",
        diagramType: "convex-ray-diagram",
        diagramTitle: "Fig 7.5: Principal Focus of Convex & Concave Lenses",
        diagramCaption:
          "Optical centre O passes rays straight; focal length f is distance between O and F.",
        simulationType: "lens-object-slider",
        simulationTitle: "Interactive Convex Lens Ray Simulator",
        blocks: [
          {
            id: "ch7-t1-b1",
            heading: "Convex vs Concave Lenses (Pages 80–81)",
            text: "A convex lens is thicker at the centre and converges parallel rays to a real focus. A concave lens is thinner at the centre and diverges parallel rays.",
            analogy:
              "A convex lens acts like a magnifying glass focusing sunlight to a bright hot dot.",
          },
        ],
        solvedExamples: [],
        youtubeVideos: [
          {
            id: "yt-7-1-placeholder",
            title: "Types of Lenses — Lecture",
            channel: "Maharashtra SSC Science",
            duration: "Curated Slot",
            videoId: null,
            videoUrl: null,
          },
        ],
      },
      {
        id: "ch7-t2",
        number: "7.2",
        title: "Ray Diagrams & Images Formed by Convex & Concave Lenses",
        readMinutes: 6,
        summary: "6 object positions for convex lenses and always-virtual images for concave lenses.",
        diagramType: "convex-ray-diagram",
        diagramTitle: "Fig 7.7: Real & Inverted Image by Convex Lens",
        diagramCaption:
          "Use 2 rules: parallel ray → F₂, and ray through O → goes straight.",
        simulationType: "lens-object-slider",
        simulationTitle: "Move Object Position Live (Beyond 2F₁ → O)",
        blocks: [
          {
            id: "ch7-t2-b1",
            heading: "Image Formation Rules (Pages 82–84)",
            text: "Convex lenses form real, inverted images beyond F₁ and a virtual, erect, magnified image between F₁ and O. Concave lenses always form virtual, erect, smaller images.",
            analogy:
              "Moving a candle closer to a magnifying glass flips the image from small & upside-down on a wall to huge & upright!",
          },
        ],
        solvedExamples: [],
        youtubeVideos: [
          {
            id: "yt-7-2-placeholder",
            title: "Ray Diagrams for Lenses — Lecture",
            channel: "Maharashtra SSC Science",
            duration: "Curated Slot",
            videoId: null,
            videoUrl: null,
          },
        ],
      },
      {
        id: "ch7-t3",
        number: "7.3",
        title: "Cartesian Sign Convention, Lens Formula, Magnification & Power (P = 1/f)",
        readMinutes: 6,
        summary: "1/v − 1/u = 1/f, M = v/u, and lens power in Dioptre (D).",
        diagramType: "convex-ray-diagram",
        diagramTitle: "Fig 7.10: Cartesian Sign Convention",
        diagramCaption:
          "Object is always on the left (u is negative); convex f is positive, concave f is negative.",
        simulationType: "lens-object-slider",
        simulationTitle: "Explore Image Distance & Magnification",
        blocks: [
          {
            id: "ch7-t3-b1",
            heading: "Lens Formula & Power (Pages 84–85)",
            text: "Lens formula: 1/v − 1/u = 1/f. Magnification M = h₂/h₁ = v/u. Power P = 1 / f(m) in Dioptre (D); for touching lenses, P = P₁ + P₂.",
            analogy:
              "On an eye prescription, '+' means convex lens; '-' means concave lens.",
          },
        ],
        solvedExamples: [
          {
            id: "ex-7-1",
            title: "Textbook Example 1 (Page 86): Convex Lens Image",
            problem:
              "A 5 cm tall object is placed 20 cm from a convex lens of focal length 10 cm. Find v, h₂, and M.",
            given: ["h₁ = 5 cm, f = +10 cm, u = −20 cm"],
            formula: "1/v − 1/u = 1/f  |  M = v/u = h₂/h₁",
            steps: [
              "1/v = 1/10 + 1/(−20) = 1/20 ⇒ v = +20 cm",
              "M = 20 / (−20) = −1 ⇒ h₂ = −5 cm (inverted, same size)",
            ],
            answer: "v = 20 cm, h₂ = −5 cm (Real, inverted, same size)",
            markingBreakdown: {
              given: "½ Mark",
              formula: "½ Mark",
              substitution: "1 Mark",
              finalAnswer: "1 Mark",
            },
          },
        ],
        youtubeVideos: [
          {
            id: "yt-7-3-placeholder",
            title: "Lens Formula & Power — Lecture",
            channel: "Maharashtra SSC Science",
            duration: "Curated Slot",
            videoId: null,
            videoUrl: null,
          },
        ],
      },
      {
        id: "ch7-t4",
        number: "7.4",
        title: "Human Eye Working & Power of Accommodation",
        readMinutes: 5,
        summary: "Cornea, iris, pupil, crystalline lens, retina, and 25 cm near point.",
        diagramType: "eye-defects",
        diagramTitle: "Fig 7.11 & 7.12: Human Eye & Accommodation",
        diagramCaption:
          "Ciliary muscles flatten the lens for distant objects and round it for nearby objects (near point = 25 cm).",
        simulationType: "lens-object-slider",
        simulationTitle: "Explore Focal Adjustment",
        blocks: [
          {
            id: "ch7-t4-b1",
            heading: "Human Eye & Accommodation (Pages 86–87)",
            text: "Light enters the cornea, passes the pupil (controlled by iris), and focuses on the retina. The eye lens's ability to adjust focal length is [[accommodation|power of accommodation]]; normal near point is 25 cm.",
            analogy:
              "The pupil acts like camera curtains, widening in dim rooms and shrinking in bright sunlight.",
          },
        ],
        solvedExamples: [],
        youtubeVideos: [
          {
            id: "yt-7-4-placeholder",
            title: "Human Eye & Accommodation — Lecture",
            channel: "Maharashtra SSC Science",
            duration: "Curated Slot",
            videoId: null,
            videoUrl: null,
          },
        ],
      },
      {
        id: "ch7-t5",
        number: "7.5",
        title: "Defects of Vision (Myopia, Hypermetropia, Presbyopia) & Uses of Lenses",
        readMinutes: 6,
        summary: "Concave for Myopia, Convex for Hypermetropia, Bifocal for Presbyopia.",
        diagramType: "eye-defects",
        diagramTitle: "Fig 7.13 & 7.14: Myopia vs Hypermetropia Correction",
        diagramCaption:
          "Myopia focuses in front of retina (fixed by concave lens); Hypermetropia focuses behind (fixed by convex lens).",
        simulationType: "lens-object-slider",
        simulationTitle: "Compare Converging Ray Paths",
        blocks: [
          {
            id: "ch7-t5-b1",
            heading: "Defects of Vision (Pages 88–89)",
            text: "In [[myopia]] (nearsightedness), distant objects focus in front of the retina — corrected by a concave lens. In hypermetropia (farsightedness), nearby objects focus behind the retina — corrected by a convex lens. Presbyopia uses bifocal lenses.",
            analogy:
              "Myopia = short word = near is clear; Hypermetropia = long word = far is clear!",
          },
        ],
        solvedExamples: [],
        youtubeVideos: [
          {
            id: "yt-7-5-placeholder",
            title: "Defects of Vision — Lecture",
            channel: "Maharashtra SSC Science",
            duration: "Curated Slot",
            videoId: null,
            videoUrl: null,
          },
        ],
      },
    ],
    lmrNotes: [
      "Lens formula: 1/v − 1/u = 1/f; Magnification M = v/u = h₂/h₁.",
      "Power P = 1 / f(in metres), unit Dioptre (D). Convex P > 0, Concave P < 0.",
      "Normal eye near point = 25 cm, far point = infinity; persistence of vision = 1/16 s.",
      "Myopia (nearsighted) → Concave lens; Hypermetropia (farsighted) → Convex lens; Presbyopia → Bifocal.",
    ],
    formulas: [
      {
        name: "Lens Formula",
        formula: "1/v − 1/u = 1/f",
        siUnit: "m or cm",
        symbols: "u = object distance (−ve), v = image distance, f = focal length",
      },
      {
        name: "Power of Lens",
        formula: "P = 1 / f(m)",
        siUnit: "Dioptre (D)",
        symbols: "Combined power P = P₁ + P₂",
      },
    ],
    pyqs: [
      {
        id: "pyq-7-1",
        chapterId: "ch7",
        topicId: "ch7-t5",
        examYear: "Textbook Exercise",
        marks: 3,
        questionType: "Numerical",
        question: "Doctor has prescribed a lens having power +1.5 D. What is the focal length, type of lens, and defect of vision?",
        structuredAnswer: [
          { point: "Given: P = +1.5 D.", markAllocation: "½ Mark" },
          { point: "Formula: f = 1 / P = 1 / 1.5 = +0.67 m.", markAllocation: "1 Mark" },
          { point: "Type: Positive power indicates a Convex (converging) lens.", markAllocation: "½ Mark" },
          { point: "Defect: Used to correct Farsightedness (Hypermetropia).", markAllocation: "1 Mark" },
        ],
        verifiedSource: "Balbharati Textbook Exercise",
      },
    ],
    audioSummary:
      "Chapter 7 Lenses: Convex lenses converge light and can form real or virtual images, while concave lenses always form virtual, smaller images. The lens formula is 1 by v minus 1 by u equals 1 by f, and power equals 1 by focal length in metres. Our eye accommodates from 25 centimetres to infinity; myopia is fixed with concave lenses and hypermetropia with convex lenses.",
    quiz: [
      {
        id: "q7-1",
        topicId: "ch7-t5",
        question: "Which lens is used to correct Myopia (nearsightedness)?",
        options: ["Convex lens", "Concave lens", "Bifocal lens", "Plane glass"],
        correctIndex: 1,
        explanation: "A concave lens diverges light rays so they focus back onto the retina.",
        trickyWords: ["myopia"],
      },
      {
        id: "q7-2",
        topicId: "ch7-t3",
        question: "What is the power of a convex lens with focal length 20 cm (0.2 m)?",
        options: ["+2 D", "+5 D", "-5 D", "+20 D"],
        correctIndex: 1,
        explanation: "P = 1 / 0.2 m = +5 D.",
        trickyWords: ["accommodation"],
      },
      {
        id: "q7-3",
        topicId: "ch7-t2",
        question: "A concave lens ALWAYS forms an image that is:",
        options: [
          "Real, inverted, larger",
          "Virtual, erect, smaller",
          "Real, erect, same size",
          "At infinity",
        ],
        correctIndex: 1,
        explanation: "Concave lenses diverge rays, always forming virtual, erect, diminished images.",
        trickyWords: ["myopia"],
      },
      {
        id: "q7-4",
        topicId: "ch7-t4",
        question: "Persistence of vision on the human retina lasts for:",
        options: ["1 second", "1/16th of a second", "1/2 second", "5 seconds"],
        correctIndex: 1,
        explanation: "An image stays imprinted on our retina for 1/16th of a second.",
        trickyWords: ["accommodation"],
      },
    ],
  },
  {
    id: "ch8",
    number: 8,
    title: "Metallurgy",
    subtitle: "Metals, reactivity series, ionic compounds & ore concentration",
    accentBg: "#D6F3EE",
    accentFill: "#74C9BC",
    topics: [
      {
        id: "ch8-t1",
        number: "8.1",
        title: "Physical & Chemical Properties of Metals & Nonmetals",
        readMinutes: 5,
        summary: "Lustre, ductility, malleability, exceptions (Hg, Ga, Br, Diamond, Graphite).",
        diagramType: "reactivity-series",
        diagramTitle: "Metals vs Nonmetals & Key Exceptions",
        diagramCaption:
          "Metals lose electrons (electropositive); Mercury & Gallium are liquid metals; Graphite conducts electricity.",
        simulationType: "ore-separation-sim",
        simulationTitle: "Explore Ore Concentration Methods",
        blocks: [
          {
            id: "ch8-t1-b1",
            heading: "Metals & Nonmetals (Pages 93–95)",
            text: "Metals are lustrous, ductile, malleable, and good conductors (exceptions: Na/K are soft; Hg/Ga are liquid). Nonmetals are generally dull and poor conductors (exceptions: Iodine is shiny; Graphite conducts electricity).",
            analogy:
              "Copper wires carry electricity into your home, while plastic/rubber wrap around them safely!",
          },
        ],
        solvedExamples: [],
        youtubeVideos: [
          {
            id: "yt-8-1-placeholder",
            title: "Properties of Metals & Nonmetals — Lecture",
            channel: "Maharashtra SSC Science",
            duration: "Curated Slot",
            videoId: null,
            videoUrl: null,
          },
        ],
      },
      {
        id: "ch8-t2",
        number: "8.2",
        title: "Reactivity Series of Metals & Ionic Compounds",
        readMinutes: 5,
        summary: "K > Na > Ca > Mg > Al > Zn > Fe > Cu > Ag > Au and properties of ionic salts.",
        diagramType: "reactivity-series",
        diagramTitle: "Fig 8.5: Reactivity Series of Metals",
        diagramCaption:
          "More reactive metals displace less reactive ones from salt solutions (e.g., Fe displaces Cu from CuSO₄).",
        simulationType: "ore-separation-sim",
        simulationTitle: "Interactive Ore Separation Explorer",
        blocks: [
          {
            id: "ch8-t2-b1",
            heading: "Reactivity Series & Ionic Compounds (Pages 96–99)",
            text: "The Reactivity Series ranks metals from Potassium (highest) down to Gold (lowest). Ionic compounds (like NaCl) are crystalline solids with high melting points that conduct electricity only when molten or dissolved in water.",
            analogy:
              "Solid salt crystals lock ions like parked cars; dissolve them in water and ions move freely to conduct current!",
          },
        ],
        solvedExamples: [],
        youtubeVideos: [
          {
            id: "yt-8-2-placeholder",
            title: "Reactivity Series & Ionic Compounds — Lecture",
            channel: "Maharashtra SSC Science",
            duration: "Curated Slot",
            videoId: null,
            videoUrl: null,
          },
        ],
      },
      {
        id: "ch8-t3",
        number: "8.3",
        title: "Occurrence of Metals & Concentration of Ores",
        readMinutes: 6,
        summary: "Wilfley table, hydraulic separation, magnetic separation, and froth floatation.",
        diagramType: "froth-floatation",
        diagramTitle: "Fig 8.8 & 8.11: Wilfley Table & Froth Floatation",
        diagramCaption:
          "Hydrophobic sulphide ore sticks to pine oil froth and floats, while hydrophilic gangue sinks.",
        simulationType: "ore-separation-sim",
        simulationTitle: "Interactive Ore Concentration Selector",
        blocks: [
          {
            id: "ch8-t3-b1",
            heading: "Concentration of Ores (Pages 100–102)",
            text: "Ores contain earthy impurities called [[gangue]]. Heavy ores separate from light gangue on Wilfley tables; magnetic ores (FeWO₄) use magnetic rollers; sulphide ores (ZnS, CuFeS₂) use [[froth|froth floatation]] with pine oil; Bauxite uses leaching.",
            analogy:
              "Oil and air bubbles act like tiny life-jackets lifting sulphide ore particles to the surface!",
          },
        ],
        solvedExamples: [],
        youtubeVideos: [
          {
            id: "yt-8-3-placeholder",
            title: "Concentration of Ores — Lecture",
            channel: "Maharashtra SSC Science",
            duration: "Curated Slot",
            videoId: null,
            videoUrl: null,
          },
        ],
      },
    ],
    lmrNotes: [
      "Reactivity order: K > Na > Ca > Mg > Al > Zn > Fe > Sn > Pb > Cu > Hg > Ag > Au.",
      "Aqua Regia = 3 parts conc. HCl + 1 part conc. HNO₃ (dissolves Gold & Platinum).",
      "Ionic compounds conduct electricity in molten/aqueous state (electrolytes).",
      "Concentration: Wilfley/Hydraulic (gravity), Magnetic (FeWO₄), Froth Floatation (sulphide ores + pine oil), Leaching (Bauxite).",
    ],
    formulas: [
      {
        name: "Bauxite Leaching (Bayer's)",
        formula: "Al₂O₃·2H₂O + 2NaOH → 2NaAlO₂ + 3H₂O",
        siUnit: "Leaching",
        symbols: "Alumina dissolves in NaOH; gangue stays undissolved",
      },
      {
        name: "Thermit Welding Reaction",
        formula: "Fe₂O₃ + 2Al → 2Fe + Al₂O₃ + Heat",
        siUnit: "Exothermic",
        symbols: "Used to weld railway tracks",
      },
    ],
    pyqs: [
      {
        id: "pyq-8-1",
        chapterId: "ch8",
        topicId: "ch8-t3",
        examYear: "Textbook Exercise",
        marks: 2,
        questionType: "Scientific Reason",
        question: "Pine oil is used in froth floatation.",
        structuredAnswer: [
          {
            point: "Sulphide ore particles are hydrophobic and get preferentially wetted by pine oil.",
            markAllocation: "1 Mark",
          },
          {
            point: "When air is blown, they float to the top with the foam while hydrophilic gangue sinks.",
            markAllocation: "1 Mark",
          },
        ],
        verifiedSource: "Balbharati Textbook Exercise",
      },
    ],
    audioSummary:
      "Chapter 8 Metallurgy: Metals lose electrons to form cations, ranked in the reactivity series from potassium to gold. Ores contain impurities called gangue, separated by Wilfley tables, magnetic rollers, froth floatation using pine oil, or leaching for bauxite.",
    quiz: [
      {
        id: "q8-1",
        topicId: "ch8-t3",
        question: "Which ore concentration method uses pine oil and compressed air?",
        options: ["Wilfley table", "Magnetic separation", "Froth floatation", "Leaching"],
        correctIndex: 2,
        explanation: "Sulphide ores stick to pine oil bubbles and float as froth.",
        trickyWords: ["froth", "gangue"],
      },
      {
        id: "q8-2",
        topicId: "ch8-t2",
        question: "Why do solid ionic compounds NOT conduct electricity?",
        options: [
          "They have no ions",
          "Ions are locked in place and cannot move",
          "They are nonmetals",
          "They melt at 0°C",
        ],
        correctIndex: 1,
        explanation: "Ions can only move and conduct current when molten or dissolved in water.",
        trickyWords: ["gangue"],
      },
      {
        id: "q8-3",
        topicId: "ch8-t1",
        question: "Which nonmetal is an exception because it conducts electricity?",
        options: ["Sulphur", "Diamond", "Graphite", "Iodine"],
        correctIndex: 2,
        explanation: "Graphite (an allotrope of carbon) is a good conductor of electricity.",
        trickyWords: ["gangue"],
      },
    ],
  },
  {
    id: "ch9",
    number: 9,
    title: "Carbon Compounds",
    subtitle: "Covalent bonding, hydrocarbons, functional groups, IUPAC & polymers",
    accentBg: "#F7DFEA",
    accentFill: "#F39BC1",
    isStub: true,
    topics: [],
    lmrNotes: ["Full textbook lessons for Carbon Compounds coming soon."],
    formulas: [],
    pyqs: [],
    audioSummary: "Chapter 9 Carbon Compounds covers covalent bonding, hydrocarbons, and IUPAC naming.",
    quiz: [],
  },
  {
    id: "ch10",
    number: 10,
    title: "Space Missions",
    subtitle: "Artificial satellites, LEO/MEO/HEO orbits, PSLV/GSLV & ISRO",
    accentBg: "#EAE4FA",
    accentFill: "#9E8AE8",
    isStub: true,
    topics: [],
    lmrNotes: ["Full textbook lessons for Space Missions coming soon."],
    formulas: [],
    pyqs: [],
    audioSummary: "Chapter 10 Space Missions covers artificial satellites, orbits, and Indian space programs.",
    quiz: [],
  },
];
