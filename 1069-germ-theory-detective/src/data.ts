import { CaseReport, GlossaryEntry, MicrobeOption, WaterPumpData } from './types';

export const GLOSSARY: GlossaryEntry[] = [
  {
    term: 'Miasma',
    plain: 'An old 1800s belief that diseases came from "bad night air" or foul-smelling fog rather than living germs.',
    example: 'In 1854, many doctors thought smelly London alleys caused cholera, until mapping proved the water pump was to blame.',
  },
  {
    term: 'Germ Theory',
    plain: 'The scientific discovery that tiny, invisible living organisms (microbes) cause many infectious diseases.',
    example: 'Washing hands, boiling drinking water, and sterilizing medical tools all come from Germ Theory.',
  },
  {
    term: 'Pathogen',
    plain: 'A microscopic germ—such as a bacterium or virus—that can enter a living body and make it sick.',
    example: 'The cholera pathogen spreads when contaminated drinking water is swallowed.',
  },
  {
    term: 'Epidemiology',
    plain: 'Medical detective work! Tracking where and when people get sick on maps to discover the true source of an outbreak.',
    example: 'Plotting every cholera case on a Soho street map revealed a tight cluster around Broad Street.',
  },
  {
    term: 'Sterile',
    plain: 'Completely free of living germs or microbes, usually achieved by boiling or high heat.',
    example: 'Boiling nutrient broth inside a glass flask kills any microbes already inside it.',
  },
  {
    term: 'Nutrient Broth',
    plain: 'A warm, food-rich liquid soup used in science labs so tiny microbes have food to grow and multiply.',
    example: 'Clear amber nutrient broth turns cloudy and murky when millions of bacteria grow inside it.',
  },
  {
    term: 'Culture',
    plain: 'Growing a group of microbes on purpose in a clean lab flask or dish so scientists can study them closely.',
    example: 'Doctors culture a drop of suspect water to gather enough bacteria to inspect under a microscope.',
  },
  {
    term: 'Postulates',
    plain: 'A strict 4-step scientific checklist used to prove that one specific microbe truly causes one specific disease.',
    example: 'Koch’s postulates require finding the germ in sick patients, culturing it pure, and identifying it clearly.',
  },
  {
    term: 'Vibrio cholerae',
    plain: 'The curved, comma-shaped bacterium with a tiny whip-like tail that causes cholera.',
    example: 'Under a focused microscope, Vibrio cholerae looks like tiny swimming commas.',
  },
];

export function createInitialCases(): CaseReport[] {
  return [
    {
      id: 'case_1',
      number: 1,
      title: 'Tailor’s Shop (40 Broad St.)',
      address: 'Broad St. & Cambridge St.',
      clue: 'Four members of the tailor’s household fell ill overnight. They drew all their drinking water just steps from their front door.',
      nx: 0.49,
      ny: 0.45,
      cases: 4,
      pinned: false,
    },
    {
      id: 'case_2',
      number: 2,
      title: 'Baker’s Family (Broad & Lexington)',
      address: 'Broad St. & Lexington St.',
      clue: 'Three illnesses reported above the bakery. The apprentice fetched cool morning water from the Broad Street pump.',
      nx: 0.56,
      ny: 0.50,
      cases: 3,
      pinned: false,
    },
    {
      id: 'case_3',
      number: 3,
      title: 'Print Shop (Poland & Broad St.)',
      address: 'Poland St. & Broad St.',
      clue: 'Two young printers drank cold water from Broad Street during their lunch break and fell sick by evening.',
      nx: 0.43,
      ny: 0.41,
      cases: 2,
      pinned: false,
    },
    {
      id: 'case_4',
      number: 4,
      title: 'Seamstress Flat (Marshall St.)',
      address: 'Marshall St. & Broad St.',
      clue: 'Three neighbors sharing one kettle all used water from the Broad Street pump—never from Carnaby Street.',
      nx: 0.42,
      ny: 0.55,
      cases: 3,
      pinned: false,
    },
    {
      id: 'case_5',
      number: 5,
      title: 'Coachmaker’s Yard (Berwick St.)',
      address: 'Berwick St. & Broad St.',
      clue: 'Five cases in one courtyard! Workers walked two minutes to Broad Street because they liked its crisp taste.',
      nx: 0.61,
      ny: 0.44,
      cases: 5,
      pinned: false,
    },
    {
      id: 'case_6',
      number: 6,
      title: 'Broad Street Brewery (Control Clue!)',
      address: 'East Broad St. — 0 Cases!',
      clue: '70 workers breathed the exact same Soho air—yet ZERO got cholera! Why? They drank boiled ale and used their own deep well, never the street pump.',
      nx: 0.68,
      ny: 0.52,
      cases: 0,
      isControl: true,
      pinned: false,
    },
  ];
}

export function createInitialPumps(): WaterPumpData[] {
  return [
    {
      id: 'pump_broad',
      name: 'Broad Street Pump',
      nx: 0.515,
      ny: 0.495,
      contaminated: true,
      sampled: false,
      handleRemoved: false,
    },
    {
      id: 'pump_carnaby',
      name: 'Carnaby Street Pump',
      nx: 0.25,
      ny: 0.54,
      contaminated: false,
      sampled: false,
      handleRemoved: false,
    },
    {
      id: 'pump_oxford',
      name: 'Oxford Market Pump',
      nx: 0.48,
      ny: 0.20,
      contaminated: false,
      sampled: false,
      handleRemoved: false,
    },
    {
      id: 'pump_warwick',
      name: 'Warwick Street Pump',
      nx: 0.30,
      ny: 0.78,
      contaminated: false,
      sampled: false,
      handleRemoved: false,
    },
  ];
}

export const MICROBE_OPTIONS: MicrobeOption[] = [
  {
    id: 'coccus',
    name: 'Staphylococcus',
    shapeLabel: 'Round Spheres',
    description: 'Clustered circular dots like tiny grapes.',
    isCholera: false,
  },
  {
    id: 'bacillus',
    name: 'Bacillus',
    shapeLabel: 'Straight Rods',
    description: 'Boxy, straight rectangular bars linked in chains.',
    isCholera: false,
  },
  {
    id: 'vibrio',
    name: 'Vibrio cholerae',
    shapeLabel: 'Curved Commas',
    description: 'Comma-shaped curved rods with a whip-like tail.',
    isCholera: true,
  },
  {
    id: 'spirillum',
    name: 'Spirillum',
    shapeLabel: 'Tight Corkscrews',
    description: 'Long, rigid wavy spirals twisted like a screw.',
    isCholera: false,
  },
];

export const KOCH_POSTULATES = [
  '1. Found in sick patients',
  '2. Grown in pure culture',
  '3. Matches disease symptoms',
  '4. Identified under lens',
];
