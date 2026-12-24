import type { BaseMetadata, BaseType, ConceptCard, ContributorNote, TutorialStep } from './types';

export const BASES: Record<BaseType, BaseMetadata> = {
  A: {
    code: 'A',
    name: 'Adenine',
    family: 'Purine',
    sizeHint: '2-ring (wide)',
    bonds: 2,
    complement: 'T',
    color: '#2ef2ff',
    glow: 'rgba(46, 242, 255, 0.7)',
  },
  T: {
    code: 'T',
    name: 'Thymine',
    family: 'Pyrimidine',
    sizeHint: '1-ring (compact)',
    bonds: 2,
    complement: 'A',
    color: '#ffb84d',
    glow: 'rgba(255, 184, 77, 0.7)',
  },
  C: {
    code: 'C',
    name: 'Cytosine',
    family: 'Pyrimidine',
    sizeHint: '1-ring (compact)',
    bonds: 3,
    complement: 'G',
    color: '#3dffb5',
    glow: 'rgba(61, 255, 181, 0.7)',
  },
  G: {
    code: 'G',
    name: 'Guanine',
    family: 'Purine',
    sizeHint: '2-ring (wide)',
    bonds: 3,
    complement: 'C',
    color: '#b688ff',
    glow: 'rgba(182, 136, 255, 0.7)',
  },
};

// 10 rungs = 1 full 360-degree helical turn (3.4 nm pitch, 0.34 nm rise per rung)
// Balanced sequence so final double-stranded totals show exact A=T (30%/30%) and C=G (20%/20%)
export const TEMPLATE_SEQUENCE: BaseType[] = [
  'A', 'G', 'C', 'T', 'A', 'T', 'C', 'G', 'A', 'T',
];

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    eyebrow: 'STEP 1 OF 3 · MISSION BRIEFING',
    title: 'Welcome, Molecular Detective!',
    body: 'It is 1952. Scientists know DNA carries the instructions for life, but nobody knows its 3D shape. Your mission is to shine X-rays through crystallized DNA fibers, capture the famous Photo 51, and assemble the Double Helix.',
    glossary: [
      {
        term: 'DNA (Deoxyribonucleic Acid)',
        definition: 'The microscopic molecule inside cells that stores genetic instructions like a chemical recipe book.',
      },
    ],
  },
  {
    eyebrow: 'STEP 2 OF 3 · X-RAY DARKROOM',
    title: 'Calibrate the X-Ray Beam',
    body: 'In Phase 1, adjust Beam Angle, Wave Frequency, and Fiber Hydration using the sliders or − / + buttons. Watch the oscilloscope wave lock into phase and the darkroom film plate sharpen into a crisp glowing "X".',
    glossary: [
      {
        term: 'X-Ray Diffraction',
        definition: 'Bouncing tiny X-ray waves off a crystal to create a shadow-and-band pattern that reveals hidden 3D geometry.',
      },
    ],
  },
  {
    eyebrow: 'STEP 3 OF 3 · HELIX & TIMELINE',
    title: 'Snap Rungs & Credit the Team',
    body: 'Once Photo 51 unlocks DNA\'s exact measurements, you will snap nucleotide bases (A, T, C, G) onto the glowing backbone using Chargaff\'s parity rules—then explore the Discovery Timeline to credit every scientist fairly.',
    glossary: [
      {
        term: 'Base Pair',
        definition: 'Two chemical letters linked across the center of DNA like rungs on a twisted ladder: A pairs with T, and C pairs with G.',
      },
    ],
  },
];

export const CONCEPTS: Record<string, ConceptCard> = {
  xray_diffraction: {
    id: 'xray_diffraction',
    eyebrow: 'CONCEPT UNLOCKED · OPTICS & CRYSTALLOGRAPHY',
    title: 'How X-Ray Diffraction Sees the Invisible',
    body: 'DNA is far too small for an ordinary light microscope. By shining a narrow beam of X-rays through damp, hair-thin DNA fibers, the waves scatter off the molecule\'s atoms and paint a glowing pattern onto darkroom film.',
    glossary: [
      {
        term: 'Fiber Hydration (B-Form DNA)',
        definition: 'Adding gentle humidity stretches DNA into its natural hydrated "B-form," producing the crystal-clear X-pattern Rosalind Franklin mastered.',
      },
      {
        term: 'Wave Interference',
        definition: 'When scattered X-ray peaks line up together, they glow brightly on the film plate.',
      },
    ],
    ctaLabel: 'Start Calibration',
  },
  photo_51_decoded: {
    id: 'photo_51_decoded',
    eyebrow: 'PHOTO 51 CAPTURED · HELICAL MEASUREMENTS',
    title: 'Why the "X" Proves DNA Is a Helix!',
    body: 'That crisp glowing "X" on the film is the unmistakable fingerprint of a spiral (helix)! Even better, the missing 4th horizontal band tells us there are TWO offset strands twisting around each other.',
    glossary: [
      {
        term: 'Helical Pitch (3.4 nm)',
        definition: 'The height of one complete 360° twist of the spiral—about 3.4 billionths of a meter.',
      },
      {
        term: 'Helix Diameter (2.0 nm) & 10 Bases/Turn',
        definition: 'Every full twist holds exactly 10 rungs (0.34 nm apart) and stays an even 2.0 nm wide from top to bottom.',
      },
    ],
    ctaLabel: 'Enter Helix Assembly',
  },
  chargaff_rules: {
    id: 'chargaff_rules',
    eyebrow: 'CONCEPT UNLOCKED · CHARGAFF\'S PARITY',
    title: 'Pairing Rungs: A=T and C=G',
    body: 'Biochemist Erwin Chargaff discovered a startling pattern: in every living thing, the amount of Adenine (A) always equals Thymine (T), and Cytosine (C) always equals Guanine (G). Why? Each wide 2-ring Purine must pair with a compact 1-ring Pyrimidine to keep the helix an exact 2.0 nm wide!',
    glossary: [
      {
        term: 'A ↔ T (2 Hydrogen Bonds)',
        definition: 'Adenine (Purine) snaps cleanly to Thymine (Pyrimidine) with 2 chemical bridges.',
      },
      {
        term: 'C ↔ G (3 Hydrogen Bonds)',
        definition: 'Cytosine (Pyrimidine) snaps cleanly to Guanine (Purine) with 3 stronger bridges.',
      },
    ],
    ctaLabel: 'Build the Helix',
  },
  discovery_team: {
    id: 'discovery_team',
    eyebrow: 'DISCOVERY COMPLETE · HISTORY OF SCIENCE',
    title: 'How the Pieces Came Together',
    body: 'Cracking the Double Helix was not a solo flash of luck—it took precise X-ray photography, chemical ratio math, fiber preparation, and 3D model building working together. Explore the Discovery Timeline to credit every contributor.',
    glossary: [
      {
        term: 'Scientific Collaboration',
        definition: 'Breakthroughs rely on combining experimental measurements (like Photo 51) with chemical data (Chargaff\'s ratios) and physical models.',
      },
    ],
    ctaLabel: 'View Discovery Timeline',
  },
};

export const CONTRIBUTORS: ContributorNote[] = [
  {
    id: 'chargaff',
    year: '1950',
    name: 'Erwin Chargaff',
    role: 'Biochemist · Columbia University',
    summary: 'Measured the chemical makeup of DNA across many species and proved that Adenine always matches Thymine (A=T) and Cytosine always matches Guanine (C=G).',
    clue: 'KEY EVIDENCE: A=T & C=G chemical parity rules.',
    unlockPhase: 2,
  },
  {
    id: 'franklin',
    year: '1952',
    name: 'Rosalind Franklin',
    role: 'X-Ray Crystallographer · King\'s College London',
    summary: 'Mastered DNA fiber humidity control and, with PhD student Raymond Gosling, captured Photo 51—proving DNA\'s hydrated B-form helix, external sugar-phosphate backbone, and exact 3.4 nm pitch & 2.0 nm width.',
    clue: 'KEY EVIDENCE: Photo 51 X-pattern, 3.4 nm pitch, 2.0 nm width.',
    unlockPhase: 1,
  },
  {
    id: 'wilkins',
    year: '1951–1953',
    name: 'Maurice Wilkins',
    role: 'Biophysicist · King\'s College London',
    summary: 'Produced early uniform crystalline DNA fibers, captured initial X-ray diffraction images, and spent years verifying the Double Helix model with further X-ray experiments.',
    clue: 'KEY EVIDENCE: Early crystalline DNA fibers & helical verification.',
    unlockPhase: 2,
  },
  {
    id: 'watson_crick',
    year: '1953',
    name: 'James Watson & Francis Crick',
    role: 'Molecular Modelers · Cavendish Lab, Cambridge',
    summary: 'Combined Franklin\'s Photo 51 helical dimensions with Chargaff\'s base-pairing ratios to construct the accurate 3D antiparallel Double Helix model showing how DNA copies itself.',
    clue: 'KEY EVIDENCE: 3D complementary Double Helix synthesis.',
    unlockPhase: 3,
  },
];
