import type { EducationPopup, ReformDef, ToolId, TutorialStep } from './types';

export const GRID_COLS = 16;
export const GRID_ROWS = 11;
export const TILE_SIZE = 64;

export const COSTS: Record<Exclude<ToolId, 'pan' | 'bulldoze'>, number> = {
  coal_mine: 60,
  textile_mill: 80,
  rail: 10,
  sewer: 12,
  clinic: 70,
};

export const GOALS = {
  industrialOutput: 100,
  livingStandards: 80,
  publicHealth: 80,
  reformsRequired: 2,
};

export const INITIAL_COAL_DEPOSITS: Array<{ x: number; y: number }> = [
  { x: 2, y: 2 },
  { x: 8, y: 1 },
  { x: 13, y: 2 },
];

export const INITIAL_DISTRICTS: Array<{
  id: string;
  name: string;
  x: number;
  y: number;
  population: number;
  initialHygiene: number;
}> = [
  { id: 'west', name: 'West Millquarter', x: 3, y: 6, population: 140, initialHygiene: 42 },
  { id: 'central', name: 'Central Market', x: 8, y: 5, population: 190, initialHygiene: 46 },
  { id: 'east', name: 'East Wharf', x: 12, y: 6, population: 160, initialHygiene: 40 },
];

export const INITIAL_OUTFALLS: Array<{ x: number; y: number }> = [
  { x: 4, y: 8 },
  { x: 11, y: 8 },
];

// River runs along the bottom of the map (y = 9..10, plus gentle bend at y = 8 on edges)
export function isWaterTile(x: number, y: number): boolean {
  if (y >= 9) return true;
  if (y === 8 && (x <= 1 || x >= 14)) return true;
  return false;
}

export const REFORMS: ReformDef[] = [
  {
    id: 'public_health_act',
    name: 'Public Health & Sanitation Act',
    cost: 120,
    description: 'Modernizes underground brick sewers and funds trained medical staff for town clinics.',
    effectSummary: '+20% Sewer & Clinic Hygiene • Faster Cholera Cure • +12 Living',
    historicalNote: 'Britain’s 1848 Public Health Act was the first major law to empower towns to build clean water and sewer systems.',
  },
  {
    id: 'child_schooling',
    name: 'Child-Schooling Laws',
    cost: 160,
    description: 'Replaces child factory labor with public schoolhouses, creating a healthier, more skilled workforce.',
    effectSummary: '+30% Mill Output Efficiency • Builds Schoolhouses • +22 Living',
    historicalNote: 'Factory Acts and compulsory schooling laws moved children out of dangerous textile looms and into classrooms.',
  },
  {
    id: 'clean_air_act',
    name: 'Clean Air & Smoke Abatement',
    cost: 180,
    description: 'Requires factory chimneys to burn coal cleanly, lifting thick soot and restoring golden sunlight.',
    effectSummary: '-75% Factory Soot • Clears Sky to Sunlight • +20 Living',
    historicalNote: 'Smoke-abatement reformers pushed for cleaner boilers and green parks to fight respiratory illness in mill towns.',
  },
  {
    id: 'labor_protections',
    name: 'Factory Labor Protections',
    cost: 200,
    description: 'Establishes safer 10-hour workdays, machine guards, and fair wages for industrial workers.',
    effectSummary: '+20% Industrial Stability • +10% District Hygiene • +22 Living',
    historicalNote: 'Ten-Hour Acts and safety inspections proved that fair working conditions sustained long-term productivity.',
  },
];

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    index: 0,
    tag: 'STEP 1 OF 4',
    title: 'Build a Coal Mine on the glowing Coal Deposit',
    body: 'Select Coal Mine (£60) below and click the glowing black coal deposit in the northwest.',
    recommendedTool: 'coal_mine',
    targetTiles: [{ x: 2, y: 2 }],
  },
  {
    index: 1,
    tag: 'STEP 2 OF 4',
    title: 'Build a Textile Mill on open land nearby',
    body: 'Select Textile Mill (£80) and place it on any open meadow tile—steam engines free mills from riverbanks!',
    recommendedTool: 'textile_mill',
    targetTiles: [{ x: 5, y: 4 }, { x: 4, y: 4 }, { x: 5, y: 3 }],
  },
  {
    index: 2,
    tag: 'STEP 3 OF 4',
    title: 'Click & drag a Rail Line from the Coal Mine to the Textile Mill',
    body: 'Select Rail Line (£10) and drag tracks so steam locomotives can haul coal to power your mill.',
    recommendedTool: 'rail',
    targetTiles: [
      { x: 2, y: 3 }, { x: 3, y: 3 }, { x: 4, y: 3 }, { x: 4, y: 4 },
    ],
  },
  {
    index: 3,
    tag: 'STEP 4 OF 4',
    title: 'Lay Sewer Pipes from West Millquarter to the River Outfall',
    body: 'Select Sewer Pipe (£12) and drag underground pipes to connect the town block to the stone River Outfall.',
    recommendedTool: 'sewer',
    targetTiles: [
      { x: 3, y: 7 }, { x: 4, y: 7 },
    ],
  },
];

export const EDUCATION_POPUPS: Record<string, EducationPopup> = {
  steam_rail: {
    id: 'steam_rail',
    kicker: 'INDUSTRIAL BREAKTHROUGH',
    title: 'Steam Power & Rail Networks',
    body: 'Your steam locomotive is hauling coal to the Textile Mill! Before coal-fired steam engines, factories had to sit right next to fast-flowing rivers to turn waterwheels. Now you can build mills anywhere rails can reach.',
    term: 'Industrialization',
    definition: 'The shift from making goods by hand at home to mass-producing them in machine-powered factories.',
    history: 'Improved steam engines (like James Watt’s 1776 design) and iron railways shrank travel across Europe from days to hours.',
  },
  sanitation: {
    id: 'sanitation',
    kicker: 'PUBLIC HEALTH ENGINEERING',
    title: 'Underground Sewers & Clean Drainage',
    body: 'You connected a residential district to a river outfall! Carrying wastewater away in sealed underground pipes dramatically improves district Hygiene and shields families from deadly outbreaks.',
    term: 'Sanitation',
    definition: 'Systems like sewers, clean drinking water, and waste removal that keep neighborhoods hygienic and prevent disease.',
    history: 'As millions moved into packed 19th-century mill towns, cities built vast brick sewer networks to stop sewage from seeping into drinking wells.',
  },
  cholera_outbreak: {
    id: 'cholera_outbreak',
    kicker: 'PUBLIC HEALTH EMERGENCY',
    title: 'Cholera Outbreak!',
    body: 'Poor hygiene in a crowded district has triggered a Cholera outbreak! Sick workers cannot run the mills, cutting industrial output sharply. Build a Clinic near the affected district and connect Sewer Pipes to cure it and restore your workforce.',
    term: 'Cholera',
    definition: 'A dangerous waterborne disease that spreads quickly when dirty wastewater contaminates a town’s drinking water.',
    history: 'In 1854, physician John Snow mapped a London cholera outbreak to a single contaminated water pump—proving clean water and sewers save lives.',
  },
  reforms_unlocked: {
    id: 'reforms_unlocked',
    kicker: 'CIVIC REFORM AVAILABLE',
    title: 'Investing Profits into Living Standards',
    body: 'Your factories are generating steady profits (£)! Open the Reforms panel to invest in Child-Schooling Laws, Clean Air, and Labor Protections. True progress means both strong output and thriving, healthy citizens.',
    term: 'Living Standards',
    definition: 'How healthy, educated, safe, and comfortable everyday life is for ordinary families in a community.',
    history: 'Early industrial profits surged faster than wages or safety—until reformers passed schooling, clean-air, and labor laws that lifted everyday life.',
  },
  clean_air: {
    id: 'clean_air',
    kicker: 'SUNLIT RAIL TOWN',
    title: 'Lifting the Soot with Clean Air Laws',
    body: 'Your Smoke Abatement charter is taking effect! Factory smokestacks now burn coal far more cleanly, clearing dark smog from the valley and letting warm sunlight return to your town.',
    term: 'Smoke Abatement',
    definition: 'Rules and technology that reduce coal soot and smoke released by factory chimneys into the air people breathe.',
    history: '19th-century industrial cities suffered heavy coal smog until public pressure led to cleaner furnaces, parks, and air-quality laws.',
  },
};

export const GLOSSARY_TERMS: Array<{ term: string; def: string }> = [
  {
    term: 'Industrialization',
    def: 'Switching from handcraft workshops to steam-powered factories that mass-produce goods like cloth.',
  },
  {
    term: 'Urbanization',
    def: 'Rapid growth of towns and cities as families move from farms to work in nearby mills and mines.',
  },
  {
    term: 'Sanitation',
    def: 'Clean water and underground sewer pipes that carry waste safely away from homes to stop disease.',
  },
  {
    term: 'Cholera',
    def: 'A fast-spreading illness caused by dirty drinking water; stopped by clinics and proper sewer drainage.',
  },
  {
    term: 'Labor Reform',
    def: 'Laws that end child factory labor, require schooling, and guarantee safer working hours.',
  },
  {
    term: 'Living Standards',
    def: 'The overall health, air quality, education, and well-being of the people living in your town.',
  },
];
