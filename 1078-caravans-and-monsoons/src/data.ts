import {
  CargoDef,
  CargoId,
  ConceptId,
  ConceptPopup,
  GlossaryEntry,
  HubDef,
  HubId,
  IdeaDef,
  IdeaId,
  RouteDef,
} from './types';

export const MAP_WIDTH = 2048;
export const MAP_HEIGHT = 1024;
export const SEASON_DURATION_SEC = 18;
export const MAX_SEASONS = 10;
export const GOLD_GOAL = 2500;
export const KNOWLEDGE_GOAL = 100;
export const STARTING_GOLD = 350;

export const VEHICLE_SPECS = {
  caravan: {
    name: 'Camel Caravan',
    capacity: 2,
    dispatchCost: 40,
    icon: '🐫',
    shortDesc: 'Overland Silk Road. Steady year-round; carries 2 units of high-value luxury goods.',
  },
  dhow: {
    name: 'Monsoon Dhow',
    capacity: 6,
    dispatchCost: 55,
    icon: '⛵',
    shortDesc: 'Indian Ocean ship. Carries 6 bulk units; super fast WITH monsoon winds, slow AGAINST.',
  },
} as const;

export const HUBS: Record<HubId, HubDef> = {
  kilwa: {
    id: 'kilwa',
    name: 'Kilwa',
    region: 'East Africa (Swahili Coast)',
    hubType: 'port',
    nx: 0.155,
    ny: 0.875,
    description: 'A thriving Swahili coast port exporting East African timber and gold, eagerly buying Chinese porcelain and silk.',
    produces: ['timber', 'spices'],
    demands: ['porcelain', 'silk', 'glassware'],
  },
  aden: {
    id: 'aden',
    name: 'Aden',
    region: 'Arabian Peninsula',
    hubType: 'crossroads',
    nx: 0.210,
    ny: 0.605,
    description: 'Crossroads port at the mouth of the Red Sea linking Indian Ocean dhows with Arabian overland caravans.',
    produces: ['glassware', 'spices'],
    demands: ['silk', 'timber', 'rice', 'porcelain'],
  },
  merv: {
    id: 'merv',
    name: 'Merv',
    region: 'Persia / Khorasan',
    hubType: 'oasis',
    nx: 0.325,
    ny: 0.215,
    description: 'A grand Silk Road oasis city famous for delicate glassware, scholars, and shaded caravanserai courtyards.',
    produces: ['glassware', 'spices'],
    demands: ['silk', 'porcelain'],
  },
  samarkand: {
    id: 'samarkand',
    name: 'Samarkand',
    region: 'Central Asia',
    hubType: 'oasis',
    nx: 0.405,
    ny: 0.175,
    description: 'Heart of the Silk Road! Merchants from China, Persia, and India share meals, stories, and paper-making craft here.',
    produces: ['glassware', 'silk'],
    demands: ['spices', 'porcelain', 'silk'],
  },
  dunhuang: {
    id: 'dunhuang',
    name: 'Dunhuang',
    region: 'Gobi Desert Oasis',
    hubType: 'oasis',
    nx: 0.625,
    ny: 0.165,
    description: 'Desert gateway where Silk Road caravans rest, water their camels, and carry Chinese paper-making westward.',
    produces: ['silk', 'spices'],
    demands: ['glassware', 'spices'],
    originIdea: 'papermaking',
  },
  changan: {
    id: 'changan',
    name: "Chang'an",
    region: 'Northern China',
    hubType: 'oasis',
    nx: 0.765,
    ny: 0.255,
    description: 'Imperial eastern terminus of the Silk Road, renowned for luminous woven silk and bustling cosmopolitan markets.',
    produces: ['silk', 'porcelain'],
    demands: ['glassware', 'spices', 'timber'],
  },
  calicut: {
    id: 'calicut',
    name: 'Calicut',
    region: 'South India (Malabar)',
    hubType: 'port',
    nx: 0.475,
    ny: 0.655,
    description: 'India’s bustling pepper and spice port, where merchants learn Hindu-Arabic numerals to track massive ocean cargoes.',
    produces: ['spices', 'rice'],
    demands: ['silk', 'porcelain', 'glassware', 'timber'],
    originIdea: 'numerals',
  },
  malacca: {
    id: 'malacca',
    name: 'Malacca',
    region: 'Southeast Asia Strait',
    hubType: 'port',
    nx: 0.715,
    ny: 0.775,
    description: 'Strategic strait entrepôt where ships wait for the monsoon winds to reverse while trading spices, rice, and timber.',
    produces: ['spices', 'timber', 'rice'],
    demands: ['porcelain', 'silk', 'glassware'],
    originIdea: 'culinary',
  },
  guangzhou: {
    id: 'guangzhou',
    name: 'Guangzhou',
    region: 'Southern China Port',
    hubType: 'crossroads',
    nx: 0.805,
    ny: 0.485,
    description: 'Great maritime gateway of China, loading dhow ships with blue-and-white porcelain and magnetic compasses.',
    produces: ['porcelain', 'silk', 'rice'],
    demands: ['timber', 'spices', 'glassware'],
    originIdea: 'compass',
  },
};

export const HUB_LIST: HubDef[] = Object.values(HUBS);

export const ROUTES: RouteDef[] = [
  // Overland Silk Road
  {
    id: 'merv-samarkand',
    from: 'merv',
    to: 'samarkand',
    kind: 'overland',
    baseTime: 9,
    waypoints: [
      [0.325, 0.215],
      [0.365, 0.195],
      [0.405, 0.175],
    ],
  },
  {
    id: 'samarkand-dunhuang',
    from: 'samarkand',
    to: 'dunhuang',
    kind: 'overland',
    baseTime: 13,
    waypoints: [
      [0.405, 0.175],
      [0.485, 0.155],
      [0.555, 0.135],
      [0.625, 0.165],
    ],
  },
  {
    id: 'dunhuang-changan',
    from: 'dunhuang',
    to: 'changan',
    kind: 'overland',
    baseTime: 10,
    waypoints: [
      [0.625, 0.165],
      [0.700, 0.215],
      [0.765, 0.255],
    ],
  },
  // Overland bridge corridors connecting Silk Road & Indian Ocean
  {
    id: 'aden-merv',
    from: 'aden',
    to: 'merv',
    kind: 'overland',
    baseTime: 14,
    waypoints: [
      [0.210, 0.605],
      [0.205, 0.440],
      [0.255, 0.305],
      [0.325, 0.215],
    ],
  },
  {
    id: 'changan-guangzhou',
    from: 'changan',
    to: 'guangzhou',
    kind: 'overland',
    baseTime: 10,
    waypoints: [
      [0.765, 0.255],
      [0.795, 0.370],
      [0.805, 0.485],
    ],
  },
  // Maritime Indian Ocean Monsoon Network (Forward = NE direction = SW_SUMMER wind)
  {
    id: 'kilwa-aden',
    from: 'kilwa',
    to: 'aden',
    kind: 'maritime',
    baseTime: 12,
    favorableMonsoonForward: 'SW_SUMMER',
    waypoints: [
      [0.155, 0.875],
      [0.225, 0.770],
      [0.270, 0.655],
      [0.210, 0.605],
    ],
  },
  {
    id: 'aden-calicut',
    from: 'aden',
    to: 'calicut',
    kind: 'maritime',
    baseTime: 12,
    favorableMonsoonForward: 'SW_SUMMER',
    waypoints: [
      [0.210, 0.605],
      [0.345, 0.615],
      [0.475, 0.655],
    ],
  },
  {
    id: 'calicut-malacca',
    from: 'calicut',
    to: 'malacca',
    kind: 'maritime',
    baseTime: 13,
    favorableMonsoonForward: 'SW_SUMMER',
    waypoints: [
      [0.475, 0.655],
      [0.525, 0.755],
      [0.615, 0.705],
      [0.680, 0.740],
      [0.715, 0.775],
    ],
  },
  {
    id: 'malacca-guangzhou',
    from: 'malacca',
    to: 'guangzhou',
    kind: 'maritime',
    baseTime: 12,
    favorableMonsoonForward: 'SW_SUMMER',
    waypoints: [
      [0.715, 0.775],
      [0.755, 0.790],
      [0.785, 0.675],
      [0.810, 0.565],
      [0.805, 0.485],
    ],
  },
];

export const CARGOS: Record<CargoId, CargoDef> = {
  silk: {
    id: 'silk',
    name: 'Silk',
    category: 'luxury',
    baseValue: 170,
    costPerUnit: 30,
    icon: '🧵',
    bestVehicle: 'caravan',
    plainDesc: 'Lightweight, high-value woven cloth — ideal for Silk Road camel caravans.',
  },
  glassware: {
    id: 'glassware',
    name: 'Glassware',
    category: 'luxury',
    baseValue: 160,
    costPerUnit: 28,
    icon: '🏺',
    bestVehicle: 'caravan',
    plainDesc: 'Delicate Persian & Arabian craft prized in Central Asia and China.',
  },
  spices: {
    id: 'spices',
    name: 'Spices',
    category: 'luxury',
    baseValue: 135,
    costPerUnit: 22,
    icon: '🌶️',
    bestVehicle: 'both',
    plainDesc: 'Pepper, cloves, and cinnamon — valuable by both camel caravan and dhow.',
  },
  porcelain: {
    id: 'porcelain',
    name: 'Porcelain',
    category: 'bulk',
    baseValue: 78,
    costPerUnit: 12,
    icon: '🫖',
    bestVehicle: 'dhow',
    plainDesc: 'Heavy Chinese ceramic bowls & jars — ships best in large bulk loads on dhows.',
  },
  timber: {
    id: 'timber',
    name: 'Timber',
    category: 'bulk',
    baseValue: 72,
    costPerUnit: 10,
    icon: '🪵',
    bestVehicle: 'dhow',
    plainDesc: 'Heavy mangrove & teak logs too bulky for camels, perfect for ocean dhows.',
  },
  rice: {
    id: 'rice',
    name: 'Rice',
    category: 'bulk',
    baseValue: 68,
    costPerUnit: 10,
    icon: '🌾',
    bestVehicle: 'dhow',
    plainDesc: 'Everyday staple grain shipped in huge quantities across the Indian Ocean.',
  },
};

export const IDEAS: Record<IdeaId, IdeaDef> = {
  papermaking: {
    id: 'papermaking',
    name: 'Paper-Making',
    originHub: 'dunhuang',
    spreadTargets: ['samarkand', 'merv'],
    bonusLabel: '+15% Caravan Profit',
    historyNote: 'Chinese paper-making spread west along Silk Road oasis caravanserais to Samarkand and Persia, transforming books and record-keeping.',
    icon: '📜',
  },
  numerals: {
    id: 'numerals',
    name: 'Hindu-Arabic Numerals',
    originHub: 'calicut',
    spreadTargets: ['aden', 'kilwa', 'merv'],
    bonusLabel: '+15% All Trade Profit',
    historyNote: 'Indian mathematicians created the decimal system and zero; Indian Ocean merchants carried these numerals to Arabia and beyond.',
    icon: '🔢',
  },
  compass: {
    id: 'compass',
    name: 'Magnetic Compass',
    originHub: 'guangzhou',
    spreadTargets: ['malacca', 'calicut', 'aden'],
    bonusLabel: '+20% Dhow Sailing Speed',
    historyNote: 'Developed in China and shared across busy southern ports, the magnetic compass helped dhow navigators sail open water safely.',
    icon: '🧭',
  },
  culinary: {
    id: 'culinary',
    name: 'Spice Cuisine & Preserving',
    originHub: 'malacca',
    spreadTargets: ['calicut', 'guangzhou', 'changan'],
    bonusLabel: '-25% Disruption Delays',
    historyNote: 'Cloves, nutmeg, and pepper didn’t just flavor food—they preserved rations on long voyages and blended cuisines across Asia and Africa.',
    icon: '🍲',
  },
};

export const IDEA_LIST: IdeaDef[] = Object.values(IDEAS);

export const CONCEPT_POPUPS: Record<ConceptId, ConceptPopup> = {
  monsoon_shift: {
    id: 'monsoon_shift',
    badge: 'Indian Ocean Science',
    title: 'The Monsoon Winds Have Shifted!',
    body: 'Every six months, the Indian Ocean monsoon winds reverse direction like clockwork. From April to September, Southwest Summer Monsoons blow ships northeast toward India and China. From October to March, Northeast Winter Monsoons blow them back southwest toward Arabia and East Africa!',
    tip: 'Strategy Tip: Watch the animated ocean arrows! Send dhows WITH the wind for 1.7× speed, and use steady Silk Road caravans while waiting for ocean winds to turn.',
  },
  caravanserai_spread: {
    id: 'caravanserai_spread',
    badge: 'Cultural Diffusion',
    title: 'Ideas Travel Alongside Goods!',
    body: 'Merchants didn’t just trade silk and spices. When travelers rested overnight at shared oasis caravanserais and busy port cities, they shared paper-making, numerals, compasses, and recipes — spreading knowledge across continents.',
    tip: 'Strategy Tip: Delivering from origin hubs (Dunhuang, Calicut, Guangzhou, Malacca) unlocks permanent trade bonuses in your Cultural Exchange Codex!',
  },
  disruption_intro: {
    id: 'disruption_intro',
    badge: 'Real-World Trade Risk',
    title: 'Route Disruptions Ahead!',
    body: 'Ancient merchants faced real hazards: desert sandstorms, bandit tolls, sudden monsoon squalls, or windless doldrums. Captains had to make tough choices between losing cargo to move fast or waiting safely and risking a missed wind window.',
    tip: 'Strategy Tip: Drop cargo if a dhow needs to beat a monsoon shift; wait it out if you have plenty of time!',
  },
  bulk_vs_luxury: {
    id: 'bulk_vs_luxury',
    badge: 'Trade Economics',
    title: 'Luxury Caravans vs. Bulk Ships',
    body: 'Camels can only carry small loads across deserts, so Silk Road merchants focused on lightweight luxury goods like silk and glassware. Wooden dhow ships hold huge cargo bays, making it profitable to ship heavy bulk goods like timber, rice, and stacks of porcelain!',
    tip: 'Strategy Tip: Match Luxury goods (Silk, Glassware) to Caravans, and Bulk goods (Timber, Porcelain, Rice) to Dhows for maximum profit!',
  },
};

export const GLOSSARY: GlossaryEntry[] = [
  {
    term: 'Caravanserai',
    definition: 'A walled roadside inn built along the Silk Road where camel caravans rested, traded goods, watered animals, and exchanged ideas safely.',
  },
  {
    term: 'Monsoon',
    definition: 'Predictable seasonal winds across the Indian Ocean that blow northeast in summer and reverse to blow southwest in winter.',
  },
  {
    term: 'Dhow',
    definition: 'A traditional wooden Indian Ocean sailing ship with a triangular lateen sail, designed to harness monsoon winds and carry heavy bulk cargo.',
  },
  {
    term: 'Bulk vs. Luxury Goods',
    definition: 'Luxury goods (like silk or fine glass) are small, light, and high-value—great for camels. Bulk goods (like timber, rice, or stacks of porcelain) are heavy and carried cheaply in large ship hulls.',
  },
  {
    term: 'Entrepôt',
    definition: 'A crossroads port city (like Malacca or Aden) where merchants store, repack, and swap goods while waiting for the seasonal winds to shift.',
  },
  {
    term: 'Cultural Diffusion',
    definition: 'The spread of ideas, technologies (like paper-making and the compass), math, and foods from one culture to another along trade networks.',
  },
];

export const TUTORIAL_STEPS = [
  {
    step: 0,
    tag: 'Step 1 of 4',
    title: 'Select a Trade Hub',
    body: "Click or tap Chang'an (Silk Road oasis in China) or Kilwa (Indian Ocean port in East Africa) to open your dispatch log.",
  },
  {
    step: 1,
    tag: 'Step 2 of 4',
    title: 'Match Cargo to Transport',
    body: 'Caravans carry 2 luxury units (Silk/Glassware) year-round. Dhows carry 6 bulk units (Timber/Porcelain/Rice) across the sea!',
  },
  {
    step: 2,
    tag: 'Step 3 of 4',
    title: 'Check the Monsoon Wind',
    body: 'Look at the glowing teal arrows on the ocean: dhows sailing WITH the wind travel super fast, while caravans stay steady on land.',
  },
  {
    step: 3,
    tag: 'Step 4 of 4',
    title: 'Dispatch & Earn Gold + Knowledge!',
    body: 'Pick a destination and press Dispatch! Watch your merchant travel, earn gold coins, and spread cultural knowledge.',
  },
];

export function findConnectedRoutes(hubId: HubId, vehicle: 'caravan' | 'dhow'): { route: RouteDef; to: HubId; reverse: boolean }[] {
  const neededKind = vehicle === 'caravan' ? 'overland' : 'maritime';
  const out: { route: RouteDef; to: HubId; reverse: boolean }[] = [];
  for (const r of ROUTES) {
    if (r.kind !== neededKind) continue;
    if (r.from === hubId) out.push({ route: r, to: r.to, reverse: false });
    else if (r.to === hubId) out.push({ route: r, to: r.from, reverse: true });
  }
  return out;
}

export function getRouteById(id: string): RouteDef | undefined {
  return ROUTES.find((r) => r.id === id);
}
