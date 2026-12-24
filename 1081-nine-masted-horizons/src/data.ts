import {
  ConceptKey,
  GlossaryEntry,
  PortDef,
  PortId,
  SeaLane,
  TributeDef,
  TributeId,
  TutorialStep,
  VoyageDef,
} from './types';

export const PORTS: Record<PortId, PortDef> = {
  liujiagang: {
    id: 'liujiagang',
    name: 'Liujiagang',
    region: 'Ming China (Home Port)',
    x: 0.915,
    y: 0.23,
    unlockVoyage: 1,
    prestigeReward: 0,
    silverReward: 0,
    cargoCost: 0,
    historicalNote:
      'The great anchorage near Nanjing where Admiral Zheng He assembled over 300 ships and 27,000 sailors before each Indian Ocean expedition.',
  },
  champa: {
    id: 'champa',
    name: 'Champa',
    region: 'Southeast Asia',
    x: 0.835,
    y: 0.445,
    unlockVoyage: 1,
    prestigeReward: 10,
    silverReward: 25,
    cargoCost: 1,
    historicalNote:
      'An early maritime kingdom along the coast of central Vietnam. The Treasure Fleet regularly stopped here for fresh water, timber, and aromatic woods.',
  },
  java: {
    id: 'java',
    name: 'Majapahit (Java)',
    region: 'Southeast Asia',
    x: 0.825,
    y: 0.78,
    unlockVoyage: 1,
    prestigeReward: 12,
    silverReward: 30,
    cargoCost: 1,
    historicalNote:
      'A wealthy island empire famous for spices and shipbuilding. Ming envoys exchanged fine silk brocades for diplomatic friendship.',
  },
  malacca: {
    id: 'malacca',
    name: 'Malacca',
    region: 'Malay Strait',
    x: 0.76,
    y: 0.615,
    unlockVoyage: 1,
    prestigeReward: 14,
    silverReward: 35,
    cargoCost: 1,
    historicalNote:
      'A strategic trading crossroads connecting the South China Sea and the Indian Ocean. Zheng He built supply warehouses here for the fleet.',
  },
  ceylon: {
    id: 'ceylon',
    name: 'Ceylon',
    region: 'Sri Lanka',
    x: 0.55,
    y: 0.565,
    unlockVoyage: 1,
    tributeId: 'sapphire',
    prestigeReward: 18,
    silverReward: 40,
    cargoCost: 1,
    historicalNote:
      'Modern-day Sri Lanka, famed for sparkling blue sapphires and cinnamon. Zheng He erected a trilingual stone tablet here honoring three faiths.',
  },
  calicut: {
    id: 'calicut',
    name: 'Calicut',
    region: 'Malabar Coast, India',
    x: 0.492,
    y: 0.48,
    unlockVoyage: 1,
    tributeId: 'spices',
    prestigeReward: 20,
    silverReward: 45,
    cargoCost: 1,
    historicalNote:
      'A bustling Indian spice port ruled by the Zamorin. Blue-and-white Ming porcelain was prized here in exchange for black pepper and fine textiles.',
  },
  hormuz: {
    id: 'hormuz',
    name: 'Hormuz',
    region: 'Persian Gulf, Arabia',
    x: 0.305,
    y: 0.21,
    unlockVoyage: 4,
    tributeId: 'pearls',
    prestigeReward: 24,
    silverReward: 55,
    cargoCost: 2,
    historicalNote:
      'A glittering island emporium guarding the Persian Gulf, where merchants traded gleaming pearls, frankincense, carpets, and Arabian horses.',
  },
  aden: {
    id: 'aden',
    name: 'Aden',
    region: 'Southern Arabia',
    x: 0.20,
    y: 0.435,
    unlockVoyage: 5,
    prestigeReward: 22,
    silverReward: 50,
    cargoCost: 1,
    historicalNote:
      'A volcanic harbor at the mouth of the Red Sea linking Indian Ocean sailors to caravan routes across Arabia and Egypt.',
  },
  mogadishu: {
    id: 'mogadishu',
    name: 'Mogadishu',
    region: 'Horn of Africa',
    x: 0.175,
    y: 0.605,
    unlockVoyage: 5,
    prestigeReward: 22,
    silverReward: 48,
    cargoCost: 1,
    historicalNote:
      'A thriving East African coral-stone port city. Ming chroniclers admired its tall stone houses and skilled weavers.',
  },
  malindi: {
    id: 'malindi',
    name: 'Malindi',
    region: 'East Africa',
    x: 0.132,
    y: 0.75,
    unlockVoyage: 5,
    tributeId: 'giraffe',
    prestigeReward: 30,
    silverReward: 60,
    cargoCost: 2,
    historicalNote:
      'A Swahili coast kingdom whose envoys gifted an East African giraffe to the Ming Emperor—welcomed at court as a mythical "Qilin," symbol of peace.',
  },
};

export const PORT_LIST: PortDef[] = Object.values(PORTS);

export const SEA_LANES: SeaLane[] = [
  { from: 'liujiagang', to: 'champa', ctrlX: 0.90, ctrlY: 0.36 },
  { from: 'champa', to: 'malacca', ctrlX: 0.80, ctrlY: 0.57 },
  { from: 'champa', to: 'java', ctrlX: 0.85, ctrlY: 0.62 },
  { from: 'java', to: 'malacca', ctrlX: 0.785, ctrlY: 0.71 },
  { from: 'malacca', to: 'ceylon', ctrlX: 0.66, ctrlY: 0.62 },
  { from: 'ceylon', to: 'calicut', ctrlX: 0.515, ctrlY: 0.56 },
  { from: 'calicut', to: 'hormuz', ctrlX: 0.39, ctrlY: 0.35 },
  { from: 'calicut', to: 'aden', ctrlX: 0.34, ctrlY: 0.49 },
  { from: 'hormuz', to: 'aden', ctrlX: 0.295, ctrlY: 0.38 },
  { from: 'aden', to: 'mogadishu', ctrlX: 0.24, ctrlY: 0.52 },
  { from: 'mogadishu', to: 'malindi', ctrlX: 0.165, ctrlY: 0.685 },
  { from: 'ceylon', to: 'mogadishu', ctrlX: 0.36, ctrlY: 0.65 },
];

export function laneKey(a: PortId, b: PortId): string {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

export function getNeighbors(portId: PortId, unlockedVoyage: number): PortId[] {
  const result: PortId[] = [];
  for (const lane of SEA_LANES) {
    if (lane.from === portId && PORTS[lane.to].unlockVoyage <= unlockedVoyage) {
      result.push(lane.to);
    } else if (lane.to === portId && PORTS[lane.from].unlockVoyage <= unlockedVoyage) {
      result.push(lane.from);
    }
  }
  return result;
}

export function findLane(a: PortId, b: PortId): SeaLane | undefined {
  return SEA_LANES.find(
    (l) => (l.from === a && l.to === b) || (l.from === b && l.to === a)
  );
}

export const TRIBUTES: Record<TributeId, TributeDef> = {
  giraffe: {
    id: 'giraffe',
    name: 'Malindi Giraffe (Qilin)',
    originPort: 'malindi',
    frameIndex: 0,
    prestigeBonus: 25,
    happinessBonus: 12,
    description:
      'Gifted by the Sultan of Malindi, this gentle East African giraffe amazed the Ming court, who hailed it as a lucky Qilin.',
  },
  spices: {
    id: 'spices',
    name: 'Malabar Spices',
    originPort: 'calicut',
    frameIndex: 1,
    prestigeBonus: 15,
    happinessBonus: 8,
    description:
      'Fragrant cinnamon bark and black peppercorns from India—so valuable in the 1400s that merchants treated them like silver.',
  },
  pearls: {
    id: 'pearls',
    name: 'Hormuz Pearls & Incense',
    originPort: 'hormuz',
    frameIndex: 2,
    prestigeBonus: 20,
    happinessBonus: 8,
    description:
      'Lustrous Persian Gulf pearls and sweet-smelling frankincense prized in imperial ceremonies.',
  },
  sapphire: {
    id: 'sapphire',
    name: 'Ceylon Star Sapphire',
    originPort: 'ceylon',
    frameIndex: 3,
    prestigeBonus: 18,
    happinessBonus: 6,
    description:
      'A deep cobalt-blue gemstone from Sri Lanka whose color echoed Ming China’s finest blue-and-white porcelain.',
  },
};

export const VOYAGES: VoyageDef[] = [
  {
    number: 1,
    years: '1405–1407',
    title: 'Voyage I: First Reach to Calicut',
    targetPorts: ['calicut'],
    briefing:
      'Sail across Southeast Asia and the Bay of Bengal to trade porcelain at Calicut, then return home to Liujiagang.',
    monsoonLanes: [],
    frontierDrain: 8,
    silverGrant: 70,
  },
  {
    number: 2,
    years: '1407–1409',
    title: 'Voyage II: Winds of the Monsoon',
    targetPorts: ['ceylon', 'calicut'],
    briefing:
      'Monsoon storms now stir the Bay of Bengal! Visit Ceylon and Calicut, steer through storms by starlight, and return to Liujiagang.',
    monsoonLanes: [['malacca', 'ceylon']],
    frontierDrain: 10,
    silverGrant: 75,
  },
  {
    number: 3,
    years: '1409–1411',
    title: 'Voyage III: Unrest in the Strait',
    targetPorts: ['ceylon'],
    briefing:
      'A local port rebellion has flared in Ceylon! Mediate the dispute, wait it out, or reroute safely, then return to Liujiagang.',
    monsoonLanes: [['champa', 'malacca']],
    rebellionPort: 'ceylon',
    frontierDrain: 12,
    silverGrant: 80,
  },
  {
    number: 4,
    years: '1413–1415',
    title: 'Voyage IV: Gateway to Hormuz',
    targetPorts: ['hormuz'],
    briefing:
      'Chart new sea lanes west to Hormuz in the Persian Gulf to trade for pearls and frankincense, then return home.',
    monsoonLanes: [['calicut', 'hormuz']],
    rebellionPort: 'malacca',
    frontierDrain: 13,
    silverGrant: 85,
  },
  {
    number: 5,
    years: '1417–1419',
    title: 'Voyage V: The Giraffe of Malindi',
    targetPorts: ['malindi'],
    briefing:
      'East African ports are now charted! Reach Malindi to receive the celebrated Giraffe (Qilin) for the Ming Court, then return to Liujiagang.',
    monsoonLanes: [
      ['calicut', 'aden'],
      ['ceylon', 'mogadishu'],
    ],
    frontierDrain: 14,
    silverGrant: 90,
  },
  {
    number: 6,
    years: '1421–1422',
    title: 'Voyage VI: Escorting Foreign Envoys',
    targetPorts: ['aden', 'hormuz'],
    briefing:
      'Northern border pressure is rising. Visit Aden and Hormuz while keeping Great Wall defenses funded, then return home.',
    monsoonLanes: [
      ['hormuz', 'aden'],
      ['malacca', 'ceylon'],
    ],
    rebellionPort: 'calicut',
    frontierDrain: 16,
    silverGrant: 90,
  },
  {
    number: 7,
    years: '1431–1433',
    title: 'Voyage VII: The Final Grand Horizon',
    targetPorts: ['hormuz', 'malindi'],
    briefing:
      'The seventh and final Treasure Fleet voyage! Visit Hormuz and Malindi across stormy seas, then return to Liujiagang to seal your legacy.',
    monsoonLanes: [
      ['malacca', 'ceylon'],
      ['calicut', 'hormuz'],
      ['aden', 'mogadishu'],
    ],
    rebellionPort: 'aden',
    frontierDrain: 16,
    silverGrant: 95,
  },
];

export const CONCEPTS: Record<
  ConceptKey,
  { title: string; badge: string; plainMeaning: string; gameplayTip: string }
> = {
  tribute: {
    title: 'Tribute Diplomacy & Exotic Gifts',
    badge: 'New Concept',
    plainMeaning:
      'In Ming China, "tribute" meant a formal exchange of gifts showing mutual respect—not conquering colonies. Admiral Zheng He gave fine blue-and-white porcelain and silk, and foreign rulers sent back rare curiosities like spices, sapphires, and even a giraffe!',
    gameplayTip:
      'Exchanging Porcelain & Silk at foreign ports earns Court Prestige, Silver, and rare Exotic Tributes that boost Public Happiness.',
  },
  monsoon: {
    title: 'Monsoon Winds & Star-Chart Navigation',
    badge: 'Weather System',
    plainMeaning:
      'A "monsoon" is a powerful seasonal wind across the Indian Ocean that flips direction twice a year. Ming navigators used magnetic compasses and star-charts (measuring star heights above the horizon) to steer safely through sudden storms.',
    gameplayTip:
      'When sailing across a swirling storm icon, connect the 4 glowing stars in order (1 → 2 → 3 → 4) before the storm gauge fills to sail through unharmed!',
  },
  rebellion: {
    title: 'Port Rebellions & Diplomatic Mediation',
    badge: 'Regional Event',
    plainMeaning:
      'Busy trading ports sometimes faced local political disputes or rebellions that closed their harbors to foreign ships. Rather than building colonial forts, the Ming fleet often mediated peacefully or waited for order to return.',
    gameplayTip:
      'Rebelling ports show a red seal warning. You can mediate using gifts & silver, wait out the unrest, or reroute to another port.',
  },
  budget: {
    title: 'Maritime Openness vs. Northern Frontier',
    badge: 'Imperial Treasury',
    plainMeaning:
      'Every year, the Ming Court faced a real-world budget trade-off: spend silver on giant treasure ships to explore the ocean, OR reinforce the Great Wall and northern garrisons against steppe raiders.',
    gameplayTip:
      'Between voyages, divide your Imperial Silver between Fleet Upgrades (hull, cargo, diplomacy) and Northern-Frontier Defense. Do not let Frontier Defense fall to 0%!',
  },
  taxation: {
    title: 'Emergency Agricultural Taxation',
    badge: 'Treasury Tool',
    plainMeaning:
      'When the imperial "treasury" (the empire’s silver savings) ran low, officials could collect extra emergency taxes from farming villages. While this raised quick silver, heavy taxes made everyday families unhappy.',
    gameplayTip:
      'Use Emergency Tax if you run short of Silver, but watch Public Happiness—if Happiness falls to 0%, unrest ends the expedition!',
  },
  frontier_crisis: {
    title: 'Northern Frontier Pressure Rising!',
    badge: 'Court Warning',
    plainMeaning:
      'Court officials in Beijing warn that northern frontier garrisons are stretched thin. Historically, rising defense costs along the Great Wall were a major reason the Ming Dynasty eventually paused the treasure voyages.',
    gameplayTip:
      'Allocate silver to Northern-Frontier Defense at Liujiagang on your next return to keep the empire secure.',
  },
};

export const GLOSSARY: GlossaryEntry[] = [
  {
    term: 'Quartermaster',
    simpleDefinition: 'The officer in charge of a fleet’s supplies, cargo, repairs, and budget.',
    historicalContext:
      'Feeding 27,000 sailors across thousands of miles required careful planning of rice, fresh water, timber, and trade goods.',
  },
  {
    term: 'Treasure Junk (Baochuan)',
    simpleDefinition: 'A giant Chinese sailing ship with stiff bamboo-ribbed sails and watertight hull compartments.',
    historicalContext:
      'Records describe Zheng He’s largest flagships carrying up to nine masts—dwarfing European caravels of the 1400s.',
  },
  {
    term: 'Tribute',
    simpleDefinition: 'Ceremonial gifts exchanged between kingdoms to show friendship and diplomatic recognition.',
    historicalContext:
      'The Ming court often gave away more silk and porcelain than it received, valuing prestige and peaceful trade ties.',
  },
  {
    term: 'Porcelain',
    simpleDefinition: 'Smooth, luminous white pottery fired at very high heat and painted with cobalt-blue designs.',
    historicalContext:
      'Crafted in Jingdezhen, Ming blue-and-white porcelain was treasured across Asia, Arabia, and Africa.',
  },
  {
    term: 'Monsoon',
    simpleDefinition: 'A strong seasonal wind that blows steadily across the Indian Ocean in one direction for months, then reverses.',
    historicalContext:
      'Sailors timed voyages to ride winter winds west toward Africa and summer winds back east toward China.',
  },
  {
    term: 'Treasury',
    simpleDefinition: 'The government’s store of silver used to pay for ships, salaries, and defense.',
    historicalContext:
      'Balancing ocean expeditions against Great Wall construction was one of the biggest debates in the Ming Court.',
  },
];

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: 'Welcome, Ming Fleet Quartermaster!',
    body: 'It is 1405. Admiral Zheng He has entrusted you with planning seven historic voyages across the Indian Ocean. Your goal: earn Court Prestige through peaceful gift diplomacy while keeping the Ming Empire stable.',
  },
  {
    title: 'Watch Your Imperial Resources',
    body: 'This top bar tracks your Silver (Treasury), Court Prestige, Public Happiness, Northern-Frontier Defense, Porcelain & Silk Cargo, and Fleet Hull. Keep Happiness, Frontier, and Hull above 0%!',
    highlightId: 'hud-stats',
  },
  {
    title: 'Follow Your Voyage Orders',
    body: 'Your current mission is shown here at the bottom left. For Voyage I, sail west to Calicut in India to trade porcelain for spices, then return home to Liujiagang.',
    highlightId: 'voyage-banner',
  },
  {
    title: 'Plot Your Route on the Star-Chart',
    body: 'Click or tap any glowing blue port connected to your ship by a dashed sea lane to sail there. Your nine-masted treasure junk will chart the waters automatically!',
  },
  {
    title: 'Trade, Balance Budgets & Explore!',
    body: 'At foreign ports, exchange Porcelain & Silk for Prestige and Exotic Tributes. When you return to Liujiagang, you will split the Imperial Silver budget between Fleet Upgrades and Northern-Frontier Defense. Ready to set sail?',
  },
];
