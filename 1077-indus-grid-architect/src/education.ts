import type { EduCardDef, EduCardId, DistrictMilestone } from './types';

export const EDU_CARDS: Record<EduCardId, EduCardDef> = {
  elevation_drains: {
    id: 'elevation_drains',
    tag: 'Gravity & Hydraulics',
    title: 'Gravity-Fed Covered Brick Drains',
    body: 'Water always flows downhill! In Mohenjo-Daro, engineers used bronze plumb lines and brick channels sloped toward the river so household wastewater flowed smoothly from higher terraces down to riverbank outlets—no pumps needed.',
    realWorld: 'Modern city storm drains and sewer pipes still rely on gravity slopes calculated by civil engineers so wastewater flows naturally without expensive electric pumps.',
  },
  silt_blockage: {
    id: 'silt_blockage',
    tag: 'Sanitation Maintenance',
    title: 'Silt Blockages & Junction Boxes',
    body: 'When mud and silt collect inside a brick junction box, wastewater backs up and releases warning vapor clouds. Tap any steaming junction box with the Inspect / Clear tool to scoop out the silt and restore clean indigo water flow!',
    realWorld: 'Harappan cities invented removable brick inspection covers—just like modern street manholes—so city workers could safely clear clogs without digging up the whole street.',
  },
  well_contamination: {
    id: 'well_contamination',
    tag: 'Public Health',
    title: 'Wells & Upstream Pollution Tracing',
    body: 'A residential well turned murky! When a nearby uphill drain backs up, dirty water can seep into clean well water. Tap the murky well with Inspect / Clear to trace upstream to the clogged drain, then clear the blockage to restore fresh drinking water.',
    realWorld: 'Protecting drinking water from sewage leaks is one of the most important jobs in public health—known today as watershed and groundwater protection.',
  },
  great_bath: {
    id: 'great_bath',
    tag: 'Civic Architecture',
    title: 'The Great Bath of Mohenjo-Daro',
    body: 'Mohenjo-Daro’s famous Great Bath was a waterproofed brick pool where citizens gathered to bathe and socialize. Connect your Great Bath to both a flowing downhill drain and a clean nearby well so visitor queues stay happy and Civic Health soars!',
    realWorld: 'Instead of giant royal palaces, Indus cities invested in shared public water infrastructure—showing how clean public spaces strengthen an entire community.',
  },
  trade_weights: {
    id: 'trade_weights',
    tag: 'Mathematics & Fair Trade',
    title: 'Standardized Stone Trade Weights',
    body: 'Across hundreds of miles of the Indus Valley, merchants used identical polished chert stone cubes in exact doubling ratios (1, 2, 4, 8, 16). Inspect market stalls and balance the scale to verify fair trade and earn civic Reputation!',
    realWorld: 'Standardized weights and measurements (like grams, kilograms, and meters today) let people from different towns trade honestly without arguments.',
  },
  district_celebration: {
    id: 'district_celebration',
    tag: 'Civic Pride',
    title: 'Pristine District Celebration!',
    body: 'Your neighborhood has spotless right-angle streets, flowing gravity drains, clean water, and fair markets! Citizens are gathering in the Central Square with marigold petals and bronze chimes to celebrate your urban planning.',
    realWorld: 'Well-planned cities with clean water and sanitation support larger, healthier communities—a lesson Mohenjo-Daro pioneered over 4,000 years ago.',
  },
};

export const DISTRICT_MILESTONES: DistrictMilestone[] = [
  {
    index: 0,
    name: 'District 1: Riverfront Quarter',
    targetHouses: 4,
    targetBaths: 0,
    targetVerifiedStalls: 1,
    rewardRep: 100,
    rewardBricks: 80,
  },
  {
    index: 1,
    name: 'District 2: Terrace & Great Bath',
    targetHouses: 7,
    targetBaths: 1,
    targetVerifiedStalls: 2,
    rewardRep: 150,
    rewardBricks: 100,
  },
  {
    index: 2,
    name: 'District 3: Grand Mohenjo-Daro',
    targetHouses: 11,
    targetBaths: 2,
    targetVerifiedStalls: 3,
    rewardRep: 250,
    rewardBricks: 120,
  },
];

export const TOOL_COSTS: Record<string, number> = {
  street: 5,
  house: 15,
  drain: 8,
  well: 20,
  great_bath: 40,
  inspect: 0,
  demolish: 0,
};

export const TRADE_GOODS_CATALOG: Array<{ name: string; target: number }> = [
  { name: 'Barley Sack', target: 6 },
  { name: 'Cotton Bale', target: 10 },
  { name: 'Carnelian Beads', target: 7 },
  { name: 'Sesame Oil Jar', target: 12 },
  { name: 'Copper Ingot', target: 14 },
  { name: 'Terracotta Spice Pot', target: 5 },
  { name: 'Indigo Dye Bundle', target: 9 },
];
