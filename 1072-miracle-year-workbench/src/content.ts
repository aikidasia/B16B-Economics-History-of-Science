import { DialogueCard, ExperimentId, PaperMeta } from './types';

export const PAPER_ORDER: ExperimentId[] = [
  'photoelectric',
  'brownian',
  'relativity',
  'mass_energy',
];

export const TUTORIAL_CARDS: DialogueCard[] = [
  {
    id: 'tut_1',
    speaker: 'Lukas Halden • Guided Tutorial (1/3)',
    title: 'Welcome to the 1905 Bern Patent Office!',
    body: 'I’m Lukas Halden, a patent clerk who loves solving physics puzzles between reviewing inventions. Today, you will recreate four revolutionary 1905 papers right here on my chalkboard workbench. Complete all four to earn your Miracle Year wax seals!',
    vocab: [
      {
        term: 'Miracle Year (1905)',
        definition: 'A famous year in science history when four short physics papers transformed how we understand light, atoms, time, and energy.',
      },
    ],
    actionLabel: 'Next: Meet Your Desk Tools →',
    stepHint: 'Tutorial Step 1 of 3',
  },
  {
    id: 'tut_2',
    speaker: 'Lukas Halden • Guided Tutorial (2/3)',
    title: 'Your Two Precision Desk Tools',
    body: 'Keep an eye on the top toolbar and desk! You have a Ticking Pocket Watch to measure time intervals and a Brass Compass to measure distances and angles. You can toggle either tool on or off anytime during an experiment.',
    vocab: [
      {
        term: 'Pocket Watch',
        definition: 'Measures steady seconds and lets you compare how fast two different clocks tick.',
      },
      {
        term: 'Brass Compass',
        definition: 'Measures geometric paths, random-walk trails, and triangle angles on the chalkboard.',
      },
    ],
    actionLabel: 'Next: Choosing a Paper →',
    stepHint: 'Tutorial Step 2 of 3',
  },
  {
    id: 'tut_3',
    speaker: 'Lukas Halden • Guided Tutorial (3/3)',
    title: 'Pick Any Paper to Begin!',
    body: 'Four parchment dossiers sit ready on the workbench. Tap any dossier—or click Paper I below—to start. Whenever a new physics idea appears, I’ll pop up with a friendly plain-language guide. Finish an experiment to press the crimson wax stamp!',
    vocab: [
      {
        term: 'Scientific Method',
        definition: 'Test a prediction, observe what really happens, and adjust your model—just like a real 1905 physicist!',
      },
    ],
    actionLabel: 'Open the Workbench!',
    stepHint: 'Tutorial Step 3 of 3',
  },
];

export const PAPERS: Record<ExperimentId, PaperMeta> = {
  photoelectric: {
    id: 'photoelectric',
    roman: 'I',
    shortTitle: 'Quantum Light',
    fullTitle: 'Paper I: The Photoelectric Effect',
    subtitle: 'Knock electrons off metal with light packets',
    formula: 'E = h·f',
    introCard: {
      id: 'intro_photoelectric',
      speaker: 'Lukas Halden • Paper I Guide',
      title: 'Does Light Act Like Waves or Tiny Packets?',
      body: 'Aim the brass lamp at the zinc metal plate. First, test bright Red light and watch if any electrons escape. Then switch to Blue/UV light! You’ll discover that light’s color (energy per packet)—not just its brightness—decides whether electrons pop loose.',
      vocab: [
        {
          term: 'Photon (Light Quantum)',
          definition: 'A tiny individual packet of light energy. Blue/UV photons pack more punch than red photons.',
        },
        {
          term: 'Frequency',
          definition: 'How fast a light wave vibrates. Higher frequency means higher energy per photon.',
        },
        {
          term: 'Electron',
          definition: 'A tiny negatively charged particle bound inside metal atoms that can be knocked free by a strong enough photon.',
        },
      ],
      actionLabel: 'Start Experiment I',
      stepHint: 'Paper I • Quantum Light',
    },
    completionSummary:
      'Brilliant! Even blindingly bright red light could not free a single electron, yet blue/UV photons knocked electrons loose immediately. That proves light delivers energy in discrete packets called photons—the birth of quantum physics!',
  },
  brownian: {
    id: 'brownian',
    roman: 'II',
    shortTitle: 'Atomic Jitters',
    fullTitle: 'Paper II: Brownian Motion',
    subtitle: 'Track jittering pollen to prove atoms exist',
    formula: '⟨x²⟩ ∝ t',
    introCard: {
      id: 'intro_brownian',
      speaker: 'Lukas Halden • Paper II Guide',
      title: 'Why Do Pollen Grains Dance in Still Water?',
      body: 'Peer through the brass microscope at tiny pollen grains floating in a drop of water. Even though the water looks calm, the pollen jitters wildly! Use the Brass Compass tracker to trace its zig-zag path, then turn on Atomic Vision to reveal the invisible culprit.',
      vocab: [
        {
          term: 'Atom & Molecule',
          definition: 'Microscopic building blocks of matter too small to see directly, constantly zipping around with heat energy.',
        },
        {
          term: 'Random Walk',
          definition: 'A jagged, unpredictable zig-zag path caused by millions of tiny random bumps from every direction.',
        },
      ],
      actionLabel: 'Start Experiment II',
      stepHint: 'Paper II • Atomic Theory',
    },
    completionSummary:
      'Superb! By tracing the pollen grain’s jagged random walk and revealing the invisible water molecules bumping it from all sides, you proved that matter really is made of tiny moving atoms and molecules!',
  },
  relativity: {
    id: 'relativity',
    roman: 'III',
    shortTitle: 'Light-Clocks',
    fullTitle: 'Paper III: Special Relativity',
    subtitle: 'Compare a station clock with a speeding train',
    formula: 'Δt′ = γ·Δt',
    introCard: {
      id: 'intro_relativity',
      speaker: 'Lukas Halden • Paper III Guide',
      title: 'Can Speed Actually Slow Down Time?',
      body: 'Here are two identical light-clocks: a pulse of light bouncing between two mirrors. One sits still at Bern Station; the other rides a super-fast train. Because the speed of light never changes, watch what happens to the diagonal path and the Pocket Watch when you speed up the train!',
      vocab: [
        {
          term: 'Speed of Light (c)',
          definition: 'The universe’s ultimate speed limit (~300,000 km/s). Every observer always measures light moving at the exact same speed.',
        },
        {
          term: 'Time Dilation',
          definition: 'Because light must travel a longer diagonal path on the moving train at the same speed c, each tick takes longer—so time runs slower on the moving train!',
        },
      ],
      actionLabel: 'Start Experiment III',
      stepHint: 'Paper III • Special Relativity',
    },
    completionSummary:
      'Extraordinary! As the train approached the speed of light, the bouncing beam traced a longer diagonal triangle, making the train’s clock tick noticeably slower than the station clock. Space and time are woven together!',
  },
  mass_energy: {
    id: 'mass_energy',
    roman: 'IV',
    shortTitle: 'E = mc²',
    fullTitle: 'Paper IV: Mass-Energy Equivalence',
    subtitle: 'Weigh a mass defect and unlock cosmic energy',
    formula: 'E = m·c²',
    introCard: {
      id: 'intro_mass_energy',
      speaker: 'Lukas Halden • Paper IV Guide',
      title: 'Is Matter Actually Frozen Energy?',
      body: 'Place a split atom’s pieces onto our precision brass balance scale. Notice something astonishing: the pieces weigh slightly less than the original whole atom! Where did that missing sliver of mass go? Multiply it by c² to find out!',
      vocab: [
        {
          term: 'Mass Defect (Δm)',
          definition: 'A tiny amount of missing mass that transforms directly into pure energy during nuclear reactions.',
        },
        {
          term: 'E = mc²',
          definition: 'Energy equals mass times the speed of light squared (a gigantic number: 90,000,000,000,000,000!). Even a speck of mass holds tremendous energy.',
        },
      ],
      actionLabel: 'Start Experiment IV',
      stepHint: 'Paper IV • Mass & Energy',
    },
    completionSummary:
      'Magnificent! Multiplying even a tiny fraction of a gram by the speed of light squared releases enough energy to power an entire city. Mass and energy are two sides of the exact same coin!',
  },
};

export const VICTORY_CARD: DialogueCard = {
  id: 'victory_all_four',
  speaker: 'Lukas Halden • 1905 Miracle Year Complete!',
  title: 'All Four Breakthrough Papers Stamped!',
  body: 'Congratulations, physicist! You have mastered Quantum Light (Photons), Atomic Theory (Brownian Motion), Special Relativity (Time Dilation), and Mass-Energy Equivalence (E = mc²). Your Bern workbench has reshaped modern physics—feel free to revisit any experiment anytime!',
  vocab: [
    {
      term: 'Your 1905 Achievement',
      definition: '4 of 4 Miracle Year Papers Stamped • Master of Classical & Modern Physics Foundations.',
    },
  ],
  actionLabel: 'Return to Workbench',
  stepHint: '4/4 Papers Complete ★',
};
