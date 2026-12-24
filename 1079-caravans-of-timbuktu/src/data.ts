import type { EduTopic, MapNode, NodeId, RouteEdge, StarChartTier } from './types';

export const MAP_NODES: Record<NodeId, MapNode> = {
  taghaza: {
    id: 'taghaza',
    name: 'Taghaza Salt Mines',
    shortName: 'Taghaza',
    role: 'Loads 20 Salt Blocks',
    spriteKey: 'node_salt_mine',
    nx: 0.16,
    ny: 0.29,
    baseScale: 0.44,
    neighbors: ['oasis_west'],
  },
  oasis_west: {
    id: 'oasis_west',
    name: 'Araouane Oasis',
    shortName: 'Araouane Oasis',
    role: 'Refills Water to 100%',
    spriteKey: 'node_oasis',
    nx: 0.26,
    ny: 0.50,
    baseScale: 0.42,
    neighbors: ['taghaza', 'timbuktu', 'bure'],
  },
  bure: {
    id: 'bure',
    name: 'Bure Goldfields',
    shortName: 'Bure Gold',
    role: 'Trades Salt for 4x Gold',
    spriteKey: 'node_goldfields',
    nx: 0.17,
    ny: 0.77,
    baseScale: 0.45,
    neighbors: ['oasis_west', 'timbuktu'],
  },
  timbuktu: {
    id: 'timbuktu',
    name: 'Timbuktu & Sankore',
    shortName: 'Timbuktu',
    role: 'Libraries, Stars & Hub',
    spriteKey: 'node_timbuktu',
    nx: 0.45,
    ny: 0.68,
    baseScale: 0.42,
    neighbors: ['oasis_west', 'bure', 'oasis_east'],
  },
  oasis_east: {
    id: 'oasis_east',
    name: 'Tamanrasset Oasis',
    shortName: 'Tamanrasset',
    role: 'Pilgrimage Water Stop',
    spriteKey: 'node_oasis',
    nx: 0.66,
    ny: 0.48,
    baseScale: 0.42,
    neighbors: ['timbuktu', 'cairo'],
  },
  cairo: {
    id: 'cairo',
    name: 'Cairo Market',
    shortName: 'Cairo',
    role: 'Disburse Gold & Prestige',
    spriteKey: 'node_cairo',
    nx: 0.85,
    ny: 0.34,
    baseScale: 0.42,
    neighbors: ['oasis_east'],
  },
};

export const ROUTE_EDGES: RouteEdge[] = [
  { id: 'taghaza-oasis_west', from: 'taghaza', to: 'oasis_west', distance: 5.5, waterCost: 22 },
  { id: 'oasis_west-bure', from: 'oasis_west', to: 'bure', distance: 6.0, waterCost: 24 },
  { id: 'oasis_west-timbuktu', from: 'oasis_west', to: 'timbuktu', distance: 5.2, waterCost: 18 },
  { id: 'bure-timbuktu', from: 'bure', to: 'timbuktu', distance: 5.8, waterCost: 16 },
  { id: 'timbuktu-oasis_east', from: 'timbuktu', to: 'oasis_east', distance: 7.0, waterCost: 28 },
  { id: 'oasis_east-cairo', from: 'oasis_east', to: 'cairo', distance: 6.5, waterCost: 26 },
];

export function findEdge(a: NodeId, b: NodeId): RouteEdge | undefined {
  return ROUTE_EDGES.find(
    (e) => (e.from === a && e.to === b) || (e.from === b && e.to === a)
  );
}

export const STAR_CHART_TIERS: StarChartTier[] = [
  {
    level: 1,
    name: 'Saharan Compass Scrolls',
    cost: 70,
    speedBonus: 0.25,
    scholarshipReward: 14,
    description: 'Caravans travel 25% faster along all desert routes.',
    historicalNote:
      'Timbuktu scholars copied navigational treatises that helped guides track desert landmarks across shifting dunes.',
  },
  {
    level: 2,
    name: 'Sankore Astrolabe Tables',
    cost: 120,
    speedBonus: 0.5,
    scholarshipReward: 18,
    description: 'Caravans travel 50% faster and lose less speed in sandstorms.',
    historicalNote:
      'Astronomers in Mali used brass astrolabes and star tables to measure latitude and navigate safely by night.',
  },
  {
    level: 3,
    name: 'Grand Celestial Star Charts',
    cost: 180,
    speedBonus: 0.8,
    scholarshipReward: 24,
    description: 'Caravans travel 80% faster across the entire Sahara network.',
    historicalNote:
      'Hundreds of thousands of manuscripts in Timbuktu covered astronomy, mathematics, law, and medicine.',
  },
];

export const LIBRARY_GRANT_BASE_COST = 65;
export const LIBRARY_GRANT_STEP_COST = 25;
export const LIBRARY_SCHOLARSHIP_REWARD = 14;
export const NEW_CARAVAN_COST = 95;
export const MAX_CARAVANS = 4;

export const TUTORIAL_STEPS = [
  {
    title: 'Step 1 of 4 — Salt for Gold',
    text: 'Welcome, Royal Treasurer! Caravan #1 is loaded with Salt at Araouane Oasis. Tap Bure Goldfields (bottom-left) to trade Salt for Gold!',
  },
  {
    title: 'Step 2 of 4 — Build Timbuktu Scholarship',
    text: 'Great trade! Now open the Sankore button (top-right) or tap Timbuktu to fund a Manuscript Library or sponsor Astronomy Star Charts.',
  },
  {
    title: 'Step 3 of 4 — Route Gold to Cairo',
    text: 'Send a Gold caravan east through Tamanrasset Oasis to Cairo, then open the Cairo button to pace your gold spending carefully.',
  },
  {
    title: 'Step 4 of 4 — Reach 100 Scholarship',
    text: 'Keep Cairo Inflation below 100%, shield caravans during sandstorms with Water, and reach 100 Scholarship Points before 1330 to win!',
  },
];

export const EDU_TOPICS: Record<string, EduTopic> = {
  supply_demand: {
    id: 'supply_demand',
    badge: 'Economics Concept',
    title: 'Supply & Demand: Why Salt Was Worth Its Weight in Gold',
    body: 'In the northern Sahara (Taghaza), rock salt was abundant. In West Africa’s southern goldfields (Bure), gold was plentiful—but people urgently needed salt to preserve food and stay healthy in the heat. Moving salt south and gold north created enormous value for both regions!',
    term: 'Supply & Demand',
    definition:
      'When something is scarce (low supply) and many people need it (high demand), its trade value rises. Traders earn profit by moving goods from places with high supply to places with high demand.',
  },
  sandstorm_logistics: {
    id: 'sandstorm_logistics',
    badge: 'Trade Logistics',
    title: 'Desert Sandstorms & Water Logistics',
    body: 'A sudden Saharan sandstorm has swept onto a caravan trail! Strong winds slow camels down and drain water fast. Spend 15 Reserve Water using the Shield button to keep caravans moving safely through the storm without losing cargo.',
    term: 'Logistics',
    definition:
      'Planning how people, supplies, and goods move from one place to another—including preparing backup reserves (like oasis water) for unexpected emergencies.',
  },
  sankore_astronomy: {
    id: 'sankore_astronomy',
    badge: 'World History • Timbuktu',
    title: 'Sankore Libraries & Star Navigation',
    body: 'Gold taxes from trans-Saharan trade funded Timbuktu’s famous Sankore University and hundreds of private manuscript libraries. Scholars wrote astronomy guides and star charts that helped caravan leaders navigate the open desert by night when temperatures were cooler.',
    term: 'Infrastructure Investment',
    definition:
      'Spending money today on knowledge, tools, or roads (like Star Charts) so your entire trade network works faster and more reliably in the future.',
  },
  cairo_inflation: {
    id: 'cairo_inflation',
    badge: 'Economics Alert • 1324 Pilgrimage',
    title: 'Careful! Cairo’s Prices Are Rising',
    body: 'During Mali’s famous 1324 pilgrimage, so much gold was spent and gifted in Cairo all at once that gold lost value and everyday prices jumped for a decade! Wait for Cairo’s Inflation Meter to cool down before disbursing your next gold shipment.',
    term: 'Inflation',
    definition:
      'When too much money floods a market faster than goods are made, each coin buys less and prices for food and supplies go up. Pacing spending keeps an economy healthy!',
  },
};
