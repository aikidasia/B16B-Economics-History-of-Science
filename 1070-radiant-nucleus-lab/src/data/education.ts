import { ConceptId, ConceptNote, GlossaryEntry, PatientCase } from '../types';

export interface TutorialStep {
  kicker: string;
  title: string;
  body: string;
  tip: string;
}

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    kicker: 'Mission Briefing • Step 1 of 3',
    title: 'Welcome, Chief Pioneer!',
    body: 'At the turn of the 20th century, scientists thought atoms were solid, unbreakable billiard balls. Your mission is to prove otherwise across three connected laboratory stages: purify glowing elements from pitchblende ore, fire alpha particles at gold foil, and operate a mobile X-ray ambulance.',
    tip: 'Complete each stage to unlock the next discovery and earn your Pioneer of the Atom medal.',
  },
  {
    kicker: 'Lab Safety & Field Notes • Step 2 of 3',
    title: 'Work Safely with Invisible Energy',
    body: 'Radioactive minerals emit invisible energy rays. Keep an eye on your Radiation Safety Meter in Stage 1 and equip Lead-Lined Gear to shield yourself. Whenever a new scientific step begins, a concise Field Note will explain how it works in plain language.',
    tip: 'You can interact directly with glassware on the bench OR use the clear action buttons along the bottom.',
  },
  {
    kicker: 'Science Glossary • Step 3 of 3',
    title: 'Plain-Language Terms Anytime',
    body: 'Curious what an Isotope, Alpha Particle, or Nucleus actually is? Tap the Glossary button in the top bar at any time to look up everyday definitions built for students and parents.',
    tip: 'Ready to begin? Step up to the chemistry bench and start processing raw pitchblende ore!',
  },
];

export const CONCEPT_NOTES: Record<ConceptId, ConceptNote> = {
  dissolve: {
    id: 'dissolve',
    kicker: 'Stage 1 • Step 1 of 4',
    title: 'Dissolving Ore in Sulfuric Acid',
    body: 'Raw pitchblende is a heavy black rock containing tiny traces of glowing radioactive elements locked inside solid mineral grains. By adding pitchblende chunks to warm sulfuric acid and stirring, we break the rock apart so the soluble minerals move into the liquid.',
    realWorld: 'Safety Tip: Toggle on your Lead Gear right away! Real radiation labs use lead aprons, shielding, and time-limits to keep exposure low.',
  },
  settle: {
    id: 'settle',
    kicker: 'Stage 1 • Step 2 of 4',
    title: 'Settling Heavy Mineral Residue',
    body: 'Most of the crushed pitchblende is ordinary rock and heavy waste that does not contain our target glow. By letting the heavy dark residue settle to the bottom and filtering it out, we keep the clear emerald-tinted liquid where the radioactive traces hide.',
    realWorld: 'Real-World Chemistry: Pioneers processed tons of ore just to extract a tiny pinch of pure radioactive salt!',
  },
  barium: {
    id: 'barium',
    kicker: 'Stage 1 • Step 3 of 4',
    title: 'Co-Precipitation with Barium Salts',
    body: 'There is so little radium in the flask that you cannot see or scoop it by itself. Adding Barium Chloride (BaCl2)—a chemically similar "helper" salt—causes white crystals to snow out of the liquid and carry the matching radium atoms down with them!',
    realWorld: 'Why it works: Barium and Radium sit in the same column of the Periodic Table, so they behave like chemical cousins.',
  },
  crystallize: {
    id: 'crystallize',
    kicker: 'Stage 1 • Step 4 of 4',
    title: 'Fractional Crystallization',
    body: 'Now radium and barium are mixed together. When we heat the solution until it dissolves and then slowly cool it, radium-rich crystals form slightly earlier than barium crystals. Repeating this Heat → Cool cycle concentrates the glowing emerald Radium & Polonium!',
    realWorld: 'Discovery Milestone: Pure radium salts glow softly in the dark—a clue that atoms themselves release energy from within.',
  },
  alpha_scattering: {
    id: 'alpha_scattering',
    kicker: 'Stage 2 • Atomic Structure',
    title: 'Gold-Foil Alpha Scattering',
    body: 'Now that we have a radioactive source, we can aim a beam of tiny, positively charged Alpha Particles at an ultra-thin sheet of gold foil. A glowing circular screen around the foil flashes wherever a particle lands.',
    realWorld: 'Watch closely! If atoms were solid balls, particles would stop or scatter evenly. Fire at least 50 particles and watch for rare Bounce-Backs!',
  },
  xray_triage: {
    id: 'xray_triage',
    kicker: 'Stage 3 • Medical Application',
    title: 'Mobile X-Ray Ambulance Triage',
    body: 'X-rays are invisible high-energy waves that pass easily through skin and muscle, but get blocked by dense bone and metal. Early mobile X-ray vans brought this life-saving imaging straight to field hospitals.',
    realWorld: 'Adjust the X-Ray Tube Voltage (kV) to match limb thickness: too low looks dark and foggy; too high washes out the plate and risks overexposure!',
  },
};

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    term: 'Radioactivity',
    definition: 'The natural process where unstable atoms release invisible energy or tiny particles from their center to become more stable.',
    example: 'Pitchblende ore glows faintly and makes a Geiger counter click because of radioactivity.',
  },
  {
    term: 'Isotope',
    definition: 'Different versions of the same chemical element that have the same number of protons, but different numbers of neutrons.',
    example: 'Some isotopes are completely stable, while heavier ones like Radium-226 are radioactive.',
  },
  {
    term: 'Alpha Particle',
    definition: 'A tiny, fast-moving, positively charged bundle of 2 protons and 2 neutrons shot out by certain radioactive atoms.',
    example: 'Pioneers used alpha particles like microscopic cannonballs to probe thin gold foil.',
  },
  {
    term: 'Nucleus',
    definition: 'The tiny, super-dense, positively charged core at the very center of an atom that holds almost all of its mass.',
    example: 'If an atom were a sports stadium, its nucleus would be smaller than a marble on the center field!',
  },
  {
    term: 'X-Ray',
    definition: 'A high-energy form of invisible light that travels through soft tissue like skin, but is absorbed by dense bone and metal.',
    example: 'Doctors use X-ray radiographs to spot broken bones or lodged metal fragments without surgery.',
  },
  {
    term: 'Co-Precipitation',
    definition: 'A clever chemistry trick where a plentiful helper chemical (like barium) forms solid crystals that pull invisible traces of a rare element out of liquid.',
    example: 'Adding BaCl2 drags microscopic radium atoms out of the sulfuric acid filtrate.',
  },
  {
    term: 'Fractional Crystallization',
    definition: 'Repeatedly heating and cooling a mixture so the less-soluble substance forms pure crystals first, separating two similar elements step by step.',
    example: 'Heating and cooling radium-barium salt concentrates the luminous emerald glow.',
  },
];

export const DEDUCTION_QUESTION = {
  prompt: 'Most alpha particles zipped straight through the gold foil, a few deflected at angles, and a rare few bounced straight back! What does this prove about the atom?',
  choices: [
    {
      id: 'billiard',
      text: 'Atoms are solid, indivisible billiard balls packed tightly with no empty space.',
      correct: false,
      feedback: 'Not quite! If atoms were solid billiard balls, almost every alpha particle would bounce off instead of passing straight through.',
    },
    {
      id: 'nucleus',
      text: 'Atoms are mostly empty space with a tiny, dense, positively charged nucleus at the center.',
      correct: true,
      feedback: 'Brilliant deduction! Empty space lets most alpha particles fly straight through, while a direct hit on the tiny positive nucleus repels them straight back!',
    },
    {
      id: 'holes',
      text: 'The gold foil was torn with visible holes, so the particles fell through cracks.',
      correct: false,
      feedback: 'Good guess, but the gold foil is a continuous sheet of gold atoms—the "empty space" is actually inside each individual atom!',
    },
  ],
};

export const PATIENT_CASES: PatientCase[] = [
  {
    id: 0,
    name: 'Courier — Forearm',
    limb: 'forearm',
    summary: 'Fell off a dispatch bicycle. Check the forearm bones for a hairline fracture.',
    minKv: 52,
    maxKv: 66,
    injuryType: 'fracture',
    injuryLabel: 'Radius Hairline Fracture',
    targetX: 0.46,
    targetY: 0.47,
    targetRadius: 0.13,
    treatmentNote: 'Clean radius fracture immobilized with a padded splint—excellent exposure control!',
  },
  {
    id: 1,
    name: 'Mechanic — Hand',
    limb: 'hand',
    summary: 'Workshop gear shattered nearby. Thin hand bones need gentler voltage to spot metal.',
    minKv: 38,
    maxKv: 52,
    injuryType: 'shrapnel',
    injuryLabel: 'Lodged Brass Fragment',
    targetX: 0.56,
    targetY: 0.54,
    targetRadius: 0.13,
    treatmentNote: 'Bright metallic shrapnel pinpointed between the metacarpals for quick, safe removal!',
  },
  {
    id: 2,
    name: 'Scout — Lower Leg',
    limb: 'shin',
    summary: 'Dense shinbone injury. Higher voltage is needed to penetrate the thicker leg tissue.',
    minKv: 68,
    maxKv: 84,
    injuryType: 'fracture',
    injuryLabel: 'Tibia Spiral Fracture',
    targetX: 0.52,
    targetY: 0.58,
    targetRadius: 0.13,
    treatmentNote: 'Tibia fracture accurately mapped on the radiograph plate—ready for field casting!',
  },
];
