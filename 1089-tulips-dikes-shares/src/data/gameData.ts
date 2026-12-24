import { ConceptEntry, EraInfo, RouteId, TulipId } from '../types';

export const POLDER_BUILD_COST = 160;
export const POLDER_UPGRADE_COST = 220;
export const POLDER_LV1_ACRES = 20;
export const POLDER_LV2_ACRES = 45;
export const POLDER_LV1_INCOME = 45;
export const POLDER_LV2_INCOME = 100;

export const ERAS: EraInfo[] = [
  {
    turn: 0,
    year: 1602,
    season: 'Spring',
    headline: 'VOC Charter Signed',
    eraNote: 'Amsterdam launches the world’s first joint-stock company so everyday merchants can share sea-voyage risk.',
    tulipMultiplier: 1.0,
  },
  {
    turn: 1,
    year: 1604,
    season: 'Autumn',
    headline: 'First Spice Fleets',
    eraNote: 'Spice ships brave autumn gales. Smart captains protect the hull when storms hit.',
    tulipMultiplier: 1.02,
  },
  {
    turn: 2,
    year: 1608,
    season: 'Spring',
    headline: 'Amsterdam Bourse Opens',
    eraNote: 'Merchants now trade fractional shares openly in the courtyard exchange.',
    tulipMultiplier: 1.05,
  },
  {
    turn: 3,
    year: 1612,
    season: 'Spring',
    headline: 'Beemster Polder Drained',
    eraNote: 'Windmill pumps turn flooded sea-beds into rich, steady-income Dutch farmland.',
    tulipMultiplier: 1.08,
  },
  {
    turn: 4,
    year: 1616,
    season: 'Autumn',
    headline: 'Baltic Grain Boom',
    eraNote: 'Steady grain trade feeds Europe while funding new dikes and shipyards.',
    tulipMultiplier: 1.12,
  },
  {
    turn: 5,
    year: 1620,
    season: 'Spring',
    headline: 'Levant Silk Expansion',
    eraNote: 'Mediterranean silk voyages offer balanced risk and handsome dividends.',
    tulipMultiplier: 1.16,
  },
  {
    turn: 6,
    year: 1624,
    season: 'Autumn',
    headline: 'North Sea Gales',
    eraNote: 'Stormy seas remind traders why polder farmland and fractional shares protect wealth.',
    tulipMultiplier: 1.22,
  },
  {
    turn: 7,
    year: 1628,
    season: 'Spring',
    headline: 'Golden Age Prosperity',
    eraNote: 'Amsterdam warehouses overflow with spices, grain, and rare Ottoman tulip bulbs.',
    tulipMultiplier: 1.32,
  },
  {
    turn: 8,
    year: 1632,
    season: 'Spring',
    headline: 'Rare Tulips in Fashion',
    eraNote: 'Flamed petals like Semper Augustus catch collectors’ eyes. Watch the Fundamental Value line!',
    tulipMultiplier: 1.55,
  },
  {
    turn: 9,
    year: 1634,
    season: 'Autumn',
    headline: 'Tulip Bidding Heats Up',
    eraNote: 'Traders begin bidding for bulbs hoping someone else will pay even more next season.',
    tulipMultiplier: 2.15,
  },
  {
    turn: 10,
    year: 1635,
    season: 'Spring',
    headline: 'Tavern Auctions Surge',
    eraNote: 'Speculative bidding pushes tulip prices past 2.5× their true horticultural value!',
    tulipMultiplier: 3.1,
  },
  {
    turn: 11,
    year: 1635,
    season: 'Autumn',
    headline: 'Tulip Fever Spreads',
    eraNote: 'Bakers and weavers trade looms for single bulbs—classic signs of an asset bubble.',
    tulipMultiplier: 4.4,
  },
  {
    turn: 12,
    year: 1636,
    season: 'Spring',
    headline: 'Speculative Frenzy!',
    eraNote: 'A single Semper Augustus now costs as much as a canal-side townhouse!',
    tulipMultiplier: 6.1,
  },
  {
    turn: 13,
    year: 1636,
    season: 'Autumn',
    headline: 'Peak Mania Approaches',
    eraNote: 'Prices tower 7× above Fundamental Value. Discipline now separates winners from ruin.',
    tulipMultiplier: 7.4,
  },
  {
    turn: 14,
    year: 1637,
    season: 'Winter',
    headline: 'February 1637 Peak!',
    eraNote: 'Auction halls are packed, yet cautious buyers are quietly stepping back…',
    tulipMultiplier: 8.2,
  },
  {
    turn: 15,
    year: 1637,
    season: 'Spring',
    headline: 'THE TULIP BUBBLE POPS!',
    eraNote: 'Buyers vanish overnight in Haarlem and Amsterdam! Bulb prices collapse back to Fundamental Value.',
    tulipMultiplier: 0.92,
    isCrash: true,
  },
  {
    turn: 16,
    year: 1637,
    season: 'Summer',
    headline: 'Golden Age Reckoning',
    eraNote: 'The dust settles. Real farmland and diversified shipping endure long after the mania fades.',
    tulipMultiplier: 1.0,
    isFinal: true,
  },
];

export interface RouteTemplate {
  routeId: RouteId;
  routeName: string;
  shipNames: string[];
  baseCost: number;
  expectedReturnMult: number;
  stormChance: number;
  durationSeasons: number;
  riskLabel: 'Low' | 'Medium' | 'High';
  description: string;
}

export const ROUTE_TEMPLATES: RouteTemplate[] = [
  {
    routeId: 'spice',
    routeName: 'Spice Isles (East Indies)',
    shipNames: ['De Gouden Leeuw', 'Batavia Star', 'Halve Maen', 'Oost-Indië'],
    baseCost: 400,
    expectedReturnMult: 1.85,
    stormChance: 0.42,
    durationSeasons: 1,
    riskLabel: 'High',
    description: 'High-value nutmeg & pepper cargo. Big dividends, fierce monsoon storms.',
  },
  {
    routeId: 'silk',
    routeName: 'Levant Silk & Dye',
    shipNames: ['De Zilveren Zeil', 'Amstel Prins', 'Middelland', 'Witte Zwaan'],
    baseCost: 320,
    expectedReturnMult: 1.52,
    stormChance: 0.25,
    durationSeasons: 1,
    riskLabel: 'Medium',
    description: 'Fine Mediterranean silk & saffron. Balanced reward and moderate sea risk.',
  },
  {
    routeId: 'grain',
    routeName: 'Baltic Grain Route',
    shipNames: ['Korenbloem', 'Noordster', 'Fluyt Vrede', 'De Windmolen'],
    baseCost: 240,
    expectedReturnMult: 1.32,
    stormChance: 0.12,
    durationSeasons: 1,
    riskLabel: 'Low',
    description: 'Reliable northern grain trade. Modest profit, calm waters.',
  },
];

export interface TulipTemplate {
  id: TulipId;
  name: string;
  subtitle: string;
  fundamentalValue: number;
  volatility: number;
}

export const TULIP_TEMPLATES: TulipTemplate[] = [
  {
    id: 'semper',
    name: 'Semper Augustus',
    subtitle: 'Rare crimson-and-white flamed petals',
    fundamentalValue: 90,
    volatility: 1.15,
  },
  {
    id: 'viceroy',
    name: 'Viceroy',
    subtitle: 'Deep violet & gold feathered bloom',
    fundamentalValue: 55,
    volatility: 1.0,
  },
  {
    id: 'admiral',
    name: 'Admiral van der Eyck',
    subtitle: 'Popular cherry-striped garden bulb',
    fundamentalValue: 30,
    volatility: 0.9,
  },
];

export const INITIAL_CONCEPTS: ConceptEntry[] = [
  {
    id: 'joint_stock',
    term: 'Joint-Stock Share',
    shortDef: 'Owning a fraction (like 25% or 50%) of a ship or company instead of paying for the whole thing alone.',
    realWorld: 'Today, buying shares of stock lets everyday people own small pieces of companies and share both profits and risks.',
    unlocked: true,
  },
  {
    id: 'diversification',
    term: 'Diversification',
    shortDef: 'Spreading your money across different investments—like farmland, grain ships, and spice ships—so one bad storm cannot wipe you out.',
    realWorld: 'Families diversify savings across index funds, bonds, and cash rather than putting everything into one single stock.',
    unlocked: false,
  },
  {
    id: 'risk_management',
    term: 'Risk Management (Jettison)',
    shortDef: 'Accepting a smaller, predictable loss (tossing heavy cargo in a gale) to avoid a catastrophic total loss (sinking the whole ship).',
    realWorld: 'Insurance, emergency funds, and stop-loss rules work the same way: small protections prevent disasters.',
    unlocked: false,
  },
  {
    id: 'dividend',
    term: 'Dividend',
    shortDef: 'Your share of the profits paid out to shareholders when a voyage or company earns money.',
    realWorld: 'Many real-world companies pay quarterly cash dividends that investors can reinvest to grow wealth over time.',
    unlocked: false,
  },
  {
    id: 'polder',
    term: 'Polder & Steady Cash Flow',
    shortDef: 'Low-lying farmland drained by windmills. It costs money up front, then pays reliable, low-risk income every single season.',
    realWorld: 'Building steady income streams (like skills, savings interest, or rental property) anchors your budget during market swings.',
    unlocked: false,
  },
  {
    id: 'fundamental_value',
    term: 'Fundamental Value',
    shortDef: 'What something is actually worth based on its real usefulness, scarcity, or earning power—shown by the Delft-blue dashed line.',
    realWorld: 'Comparing a company’s stock price to its real earnings helps investors tell a fair bargain from an overpriced fad.',
    unlocked: false,
  },
  {
    id: 'speculative_bubble',
    term: 'Speculative Bubble',
    shortDef: 'When people buy an item only because they expect prices to keep rising, pushing Market Price far above Fundamental Value—until buyers stop and prices crash!',
    realWorld: 'From 1637 Tulip Mania to modern housing and tech manias, bubbles always burst when excitement outruns real value.',
    unlocked: false,
  },
];

export const TUTORIAL_STEPS = [
  {
    step: 1,
    title: 'Step 1: Fund Your First Spice Ship',
    text: 'Welcome to 1602 Amsterdam! Instead of risking all ƒ600 on one vessel, joint-stock shares let you buy a fraction of a voyage.',
    hint: '👉 In the Exchange tab, buy a 25% or 50% share in the Spice Isles ship, then click "Next Season ▸".',
  },
  {
    step: 2,
    title: 'Step 2: Weather the Rough Storm!',
    text: 'A sudden monsoon gale has struck our spice ship! Smart merchants manage risk instead of gambling everything on luck.',
    hint: '👉 Choose "Jettison Cargo" in the storm pop-up to save the hull and bring home a safe partial profit.',
  },
  {
    step: 3,
    title: 'Step 3: Reinvest Dividends into a Polder',
    text: 'Well played! Your spice dividend has arrived. Now balance risky sea trade with steady, low-risk farmland.',
    hint: '👉 Tap any flooded blue tile on the left Polder Map to build a Windmill Pump (ƒ160), or buy another ship share.',
  },
  {
    step: 4,
    title: 'Step 4: Watch the Tulip Market',
    text: 'Rare tulip bulbs are arriving in Amsterdam. Compare the red Market Price to the blue Fundamental Value line—if mania strikes, sell before the bubble pops!',
    hint: '👉 Click the "🌷 Tulips" tab to inspect the live price chart and complete your orientation.',
  },
];
