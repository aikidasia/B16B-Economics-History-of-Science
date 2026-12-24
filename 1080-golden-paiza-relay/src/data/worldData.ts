import { City, Corridor, EduPopupData, GlossaryEntry, MountBreed, RegionId } from '../types';

export const WORLD_WIDTH = 1600;
export const WORLD_HEIGHT = 800;

export const STATION_COST = 40;
export const WARM_UPGRADE_COST = 60;
export const GOLD_PAIZA_BONUS_COST = 20;
export const OPTIMAL_SPACING_KM = 48; // ~40 km ideal with generous player tolerance
export const TIRED_SPACING_KM = 86;
export const TARGET_DELIVERIES = 12;
export const MAX_MISSED_DELIVERIES = 5;

export const REGION_LABELS: Record<RegionId, string> = {
  west: 'Western Steppe (Budapest – Sarai – Tabriz)',
  central: 'Central Silk Road (Samarkand – Karakorum)',
  east: 'Eastern Imperial Corridor (Karakorum – Khanbaliq – Korea)',
};

export const CITIES: City[] = [
  {
    id: 'budapest',
    name: 'Budapest',
    subtitle: 'Hungary',
    x: 150,
    y: 350,
    region: 'west',
    blurb: 'Western European gateway linking Central Europe to the Eurasian steppe.',
  },
  {
    id: 'sarai',
    name: 'Sarai',
    subtitle: 'Volga Steppe',
    x: 410,
    y: 390,
    region: 'west',
    blurb: 'Bustling Golden Horde capital on the lower Volga River.',
  },
  {
    id: 'tabriz',
    name: 'Tabriz',
    subtitle: 'Ilkhanate Hub',
    x: 385,
    y: 565,
    region: 'west',
    blurb: 'Crossroads of Persian scholars, glassmakers, and Mediterranean trade.',
  },
  {
    id: 'samarkand',
    name: 'Samarkand',
    subtitle: 'Silk Road Jewel',
    x: 660,
    y: 520,
    region: 'central',
    blurb: 'Legendary oasis city famous for paper, astronomy, and vibrant bazaars.',
  },
  {
    id: 'karakorum',
    name: 'Karakorum',
    subtitle: 'Imperial Capital',
    x: 1030,
    y: 370,
    region: 'central',
    blurb: 'Heart of the Mongol Empire and central hub of the Yam relay network.',
  },
  {
    id: 'khanbaliq',
    name: 'Khanbaliq',
    subtitle: 'Eastern Capital',
    x: 1275,
    y: 470,
    region: 'east',
    blurb: 'Grand capital of the Yuan court, terminus of the Silk Road and Grand Canal.',
  },
  {
    id: 'gaegyeong',
    name: 'Gaegyeong',
    subtitle: 'Korea Corridor',
    x: 1435,
    y: 495,
    region: 'east',
    blurb: 'Easternmost maritime and scholarly link connecting Korea to Eurasia.',
  },
];

export const CORRIDORS: Corridor[] = [
  {
    id: 'karakorum_samarkand',
    from: 'karakorum',
    to: 'samarkand',
    ctrl: { x: 855, y: 405 },
    lengthKm: 160,
    region: 'central',
    name: 'Imperial Steppe Highway',
  },
  {
    id: 'karakorum_khanbaliq',
    from: 'karakorum',
    to: 'khanbaliq',
    ctrl: { x: 1170, y: 390 },
    lengthKm: 160,
    region: 'east',
    name: 'Gobi Express Corridor',
  },
  {
    id: 'khanbaliq_gaegyeong',
    from: 'khanbaliq',
    to: 'gaegyeong',
    ctrl: { x: 1360, y: 455 },
    lengthKm: 120,
    region: 'east',
    name: 'Korea Coastal Relay',
  },
  {
    id: 'samarkand_tabriz',
    from: 'samarkand',
    to: 'tabriz',
    ctrl: { x: 525, y: 585 },
    lengthKm: 120,
    region: 'west',
    name: 'Persian Silk Lane',
  },
  {
    id: 'samarkand_sarai',
    from: 'samarkand',
    to: 'sarai',
    ctrl: { x: 550, y: 425 },
    lengthKm: 160,
    region: 'central',
    name: 'Aral Steppe Trail',
  },
  {
    id: 'tabriz_sarai',
    from: 'tabriz',
    to: 'sarai',
    ctrl: { x: 355, y: 475 },
    lengthKm: 120,
    region: 'west',
    name: 'Caspian Pass',
  },
  {
    id: 'sarai_budapest',
    from: 'sarai',
    to: 'budapest',
    ctrl: { x: 280, y: 340 },
    lengthKm: 160,
    region: 'west',
    name: 'Western Plains Highway',
  },
  {
    id: 'karakorum_sarai',
    from: 'karakorum',
    to: 'sarai',
    ctrl: { x: 720, y: 265 },
    lengthKm: 200,
    region: 'central',
    name: 'Great Northern Express',
  },
];

export const MOUNT_BREEDS: MountBreed[] = [
  {
    id: 'steppe_charger',
    name: 'Steppe Charger',
    unlockDeliveries: 3,
    bonusLabel: '+15% Relay Speed',
    description: 'Sure-footed Mongolian steppe horses trained for explosive sprints between Yam stations.',
    speedBonus: 0.15,
    blizzardResist: 0,
    optimalKmBonus: 0,
  },
  {
    id: 'tundra_pony',
    name: 'Tundra Endurance Pony',
    unlockDeliveries: 6,
    bonusLabel: '+35% Frost Resist & 55 km Range',
    description: 'Thick-coated northern ponies that keep their footing in freezing snowstorms and run longer legs.',
    speedBonus: 0.08,
    blizzardResist: 0.35,
    optimalKmBonus: 7,
  },
  {
    id: 'fergana_swiftfoot',
    name: 'Fergana Swiftfoot',
    unlockDeliveries: 10,
    bonusLabel: '+25% Peak Gallop',
    description: 'Prized Central Asian "heavenly horses" that turn continental journeys into record-breaking sprints.',
    speedBonus: 0.25,
    blizzardResist: 0.15,
    optimalKmBonus: 4,
  },
];

export interface DispatchTemplate {
  title: string;
  cargo: string;
  rewardSilver: number;
  rewardPrestige: number;
  urgencyFactor: number; // 0.85..1.2
}

export const DISPATCH_TEMPLATES: DispatchTemplate[] = [
  {
    title: 'Imperial Edict',
    cargo: 'Sealed tax & census decree from the Great Khan',
    rewardSilver: 55,
    rewardPrestige: 120,
    urgencyFactor: 0.92,
  },
  {
    title: 'Diplomatic Envoy',
    cargo: 'Religious tolerance charter & peace emissary',
    rewardSilver: 65,
    rewardPrestige: 150,
    urgencyFactor: 0.95,
  },
  {
    title: 'Silk & Porcelain Caravan',
    cargo: 'Fine eastern silk bolts & celadon ceramics',
    rewardSilver: 75,
    rewardPrestige: 130,
    urgencyFactor: 1.08,
  },
  {
    title: 'Astronomers & Scholars',
    cargo: 'Star charts, algebra treatises & medical texts',
    rewardSilver: 60,
    rewardPrestige: 160,
    urgencyFactor: 1.02,
  },
  {
    title: 'Artisan Craft Exchange',
    cargo: 'Persian glassware, paper moulds & gilded textiles',
    rewardSilver: 70,
    rewardPrestige: 140,
    urgencyFactor: 1.05,
  },
  {
    title: 'Urgent Border Dispatch',
    cargo: 'Weather warning & caravan escort orders',
    rewardSilver: 80,
    rewardPrestige: 175,
    urgencyFactor: 0.88,
  },
];

export const EDU_POPUPS: Record<string, EduPopupData> = {
  gold_paiza: {
    id: 'gold_paiza',
    kicker: 'NEW DIPLOMATIC PERMIT',
    title: 'Gold Paiza Imperial Passports',
    body: 'Your relay network has earned the Great Khan’s trust! You can now issue gleaming Gold Paiza tablets for urgent dispatches. Couriers carrying a Gold Paiza get first pick of the fastest horses at every Yam station (+45% speed) and earn +50% Prestige.',
    vocabTerm: 'Paiza (Gerege)',
    vocabDef: 'A stamped metal passport tablet (silver or gold) worn on a belt or neck cord. It guaranteed safe passage, food, lodging, and fresh horses across the entire Mongol Empire.',
  },
  blizzard: {
    id: 'blizzard',
    kicker: 'WEATHER HAZARD',
    title: 'Steppe Blizzard & Warm Yam Upgrades',
    body: 'A sudden winter cold snap is sweeping across the steppe! Unheated stations freeze over and slow couriers by more than half. Tap any Yam station on the map to build a Warm Hearth & Felt Yurt upgrade (60 Silver) so riders stay at full speed through blizzards.',
    vocabTerm: 'Yam Station Resilience',
    vocabDef: 'Real Yam outposts stocked dried fodder, felt yurts (gers), and glowing stove hearths so messengers could swap horses even in sub-zero steppe winters.',
  },
  mount_steppe_charger: {
    id: 'mount_steppe_charger',
    kicker: 'RARE MOUNT BREED UNLOCKED',
    title: 'Steppe Charger Bred for the Yam!',
    body: 'Completing 3 trans-Eurasian relays has attracted master horse breeders! Your stations now field agile Steppe Chargers, permanently boosting all courier speeds by +15%.',
    vocabTerm: 'Relay Spacing (~40 km)',
    vocabDef: 'By spacing stations roughly 40 km (25 miles) apart, a courier could gallop at full speed and switch to a fresh horse before the first tired — shrinking year-long journeys into weeks.',
  },
  mount_tundra_pony: {
    id: 'mount_tundra_pony',
    kicker: 'RARE MOUNT BREED UNLOCKED',
    title: 'Tundra Endurance Pony Unlocked!',
    body: 'Your 6th completed relay unlocks hardy Tundra Endurance Ponies! They permanently boost blizzard resistance by +35% and extend optimal station spacing to 55 km.',
    vocabTerm: 'Pax Mongolica',
    vocabDef: 'Literally "Mongol Peace" — a century (1200s–1300s) when unified laws, religious tolerance, and safe trade corridors connected Europe, Persia, Central Asia, China, and Korea.',
  },
  mount_fergana_swiftfoot: {
    id: 'mount_fergana_swiftfoot',
    kicker: 'RARE MOUNT BREED UNLOCKED',
    title: 'Fergana Swiftfoot Unlocked!',
    body: 'With 10 completed relays, your network now fields legendary Fergana Swiftfoot mounts from Central Asia — permanently adding +25% peak gallop speed across all corridors!',
    vocabTerm: 'Network Logistics',
    vocabDef: 'Just like modern parcel hubs and data routers, the Yam network succeeded because of standardized spacing, clear permits, and reliable restocking along every corridor.',
  },
};

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    term: 'Pax Mongolica ("Mongol Peace")',
    definition: 'A historic era in the 13th and 14th centuries when Mongol rule unified Eurasia from Korea to Hungary, creating safe trade corridors and cross-cultural exchange.',
  },
  {
    term: 'Yam (Örtöö)',
    definition: 'A high-speed horse-relay postal system with supply stations spaced about every 40 km (~25 miles) so messengers could swap to fresh horses without stopping.',
  },
  {
    term: 'Paiza (Silver & Gold Passport)',
    definition: 'An inscribed metal tablet acting as an official VIP passport. Silver paiza granted standard safe passage; Gold paiza gave imperial top priority.',
  },
  {
    term: 'Optimal 40 km Spacing',
    definition: 'If Yam stations are spaced ~40 km apart, horses gallop at peak speed without exhausting. Wider gaps tire mounts and slow deliveries from weeks back to months.',
  },
  {
    term: 'Warm Hearth Stations',
    definition: 'Upgraded Yam outposts with insulated felt yurts, winter fodder, and stoves that keep relays flying even during fierce steppe blizzards.',
  },
  {
    term: 'Network Coverage (%)',
    definition: 'A real-world logistics metric measuring how much of your Eurasian trade network is covered by well-spaced Yam relay stations.',
  },
];
