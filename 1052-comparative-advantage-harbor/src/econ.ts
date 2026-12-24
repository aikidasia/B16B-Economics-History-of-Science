import type {
  ConceptPopup,
  GlossaryTerm,
  IslandConfig,
  IslandTradeResult,
  QuarterConfig,
  Specialization,
  TradeEvaluation,
  TradeStatus,
} from './types';

export const QUARTERS: QuarterConfig[] = [
  {
    number: 1,
    name: 'Quarter 1: First Trade Route',
    subtitle: 'Discover Comparative Advantage & Win-Win Exchange',
    goalShipments: 4,
    tradeVolumeLaptops: 6,
    islandA: {
      id: 'A',
      name: 'Techhaven',
      subtitle: 'Absolute Advantage in Both',
      maxLaptops: 40,
      maxCoffee: 40,
      soloLaptops: 20,
      soloCoffee: 20,
      specFocus: 0.7,
      accentColor: '#1f7a8c',
    },
    islandB: {
      id: 'B',
      name: 'Beanbay',
      subtitle: 'Rich Coffee Terraces',
      maxLaptops: 10,
      maxCoffee: 20,
      soloLaptops: 5,
      soloCoffee: 10,
      specFocus: 1.0,
      accentColor: '#c85a32',
    },
    initialRate: 1.5,
    initialTariff: 0,
    tariffEvents: [],
    conceptId: 'ppf_intro',
  },
  {
    number: 2,
    name: 'Quarter 2: First Tariff Spike!',
    subtitle: 'Adjust your exchange rate when port customs strike',
    goalShipments: 5,
    tradeVolumeLaptops: 6,
    islandA: {
      id: 'A',
      name: 'Techhaven',
      subtitle: 'Absolute Advantage in Both',
      maxLaptops: 40,
      maxCoffee: 40,
      soloLaptops: 20,
      soloCoffee: 20,
      specFocus: 0.7,
      accentColor: '#1f7a8c',
    },
    islandB: {
      id: 'B',
      name: 'Beanbay',
      subtitle: 'Rich Coffee Terraces',
      maxLaptops: 10,
      maxCoffee: 20,
      soloLaptops: 5,
      soloCoffee: 10,
      specFocus: 1.0,
      accentColor: '#c85a32',
    },
    initialRate: 1.75,
    initialTariff: 0,
    tariffEvents: [
      {
        triggerTime: 5.5,
        tariffCoffeePerLaptop: 0.45,
        title: 'Tariff Spike: +0.45 ☕/Laptop!',
        headline: 'Beanbay Port Authority imposes an import tariff!',
        explanation:
          'Every Laptop shipped now carries a 0.45 ☕ customs fee. That shrinks the win-win window! Lower the Terms of Trade below 1.55 ☕ so Beanbay still beats its 2.0 ☕ solo cost.',
      },
    ],
    conceptId: 'tariff_intro',
  },
  {
    number: 3,
    name: 'Quarter 3: Roastery Boom',
    subtitle: 'Beanbay expands coffee output — recalculate opportunity costs!',
    goalShipments: 5,
    tradeVolumeLaptops: 7,
    islandA: {
      id: 'A',
      name: 'Techhaven',
      subtitle: 'Solar Laptop Studio',
      maxLaptops: 44,
      maxCoffee: 44,
      soloLaptops: 22,
      soloCoffee: 22,
      specFocus: 0.7,
      accentColor: '#1f7a8c',
    },
    islandB: {
      id: 'B',
      name: 'Beanbay',
      subtitle: 'Upgraded Coffee Hills',
      maxLaptops: 10,
      maxCoffee: 30,
      soloLaptops: 5,
      soloCoffee: 15,
      specFocus: 1.0,
      accentColor: '#c85a32',
    },
    initialRate: 2.55,
    initialTariff: 0.2,
    tariffEvents: [
      {
        triggerTime: 6.0,
        tariffCoffeePerLaptop: 0.7,
        title: 'Customs Surge: +0.70 ☕/Laptop!',
        headline: 'A sudden trade barrier raises shipping duties to 0.70 ☕!',
        explanation:
          'Beanbay’s new solo cost is 3.0 ☕ per Laptop. With a 0.70 ☕ tariff, Beanbay can only pay up to 2.30 ☕ before trade becomes a bad deal. Slide the rate inside the new win-win zone!',
      },
    ],
    conceptId: 'productivity_shift',
  },
  {
    number: 4,
    name: 'Quarter 4: Double Tariff Squeeze',
    subtitle: 'Keep ships moving through back-to-back trade barriers',
    goalShipments: 6,
    tradeVolumeLaptops: 7,
    islandA: {
      id: 'A',
      name: 'Techhaven',
      subtitle: 'High-Speed Chip Lab',
      maxLaptops: 50,
      maxCoffee: 40,
      soloLaptops: 25,
      soloCoffee: 20,
      specFocus: 0.7,
      accentColor: '#1f7a8c',
    },
    islandB: {
      id: 'B',
      name: 'Beanbay',
      subtitle: 'Heritage Bean Estates',
      maxLaptops: 12,
      maxCoffee: 24,
      soloLaptops: 6,
      soloCoffee: 12,
      specFocus: 1.0,
      accentColor: '#c85a32',
    },
    initialRate: 1.65,
    initialTariff: 0.2,
    tariffEvents: [
      {
        triggerTime: 4.5,
        tariffCoffeePerLaptop: 0.6,
        title: 'Tariff Spike: +0.60 ☕/Laptop!',
        headline: 'Harbor customs jump to 0.60 ☕ per Laptop!',
        explanation:
          'Techhaven makes 1 Laptop for just 0.80 ☕ now, while Beanbay’s cost is 2.00 ☕. With a 0.60 ☕ tariff, keep the rate between 0.80 and 1.40 ☕!',
      },
      {
        triggerTime: 11.5,
        tariffCoffeePerLaptop: 0.85,
        title: 'Heavy Tariff: +0.85 ☕/Laptop!',
        headline: 'Emergency trade barrier! Tariff spikes to 0.85 ☕!',
        explanation:
          'The win-win corridor just narrowed to 0.80 – 1.15 ☕! Precision economist skills required to keep both islands above their PPF ceilings.',
      },
    ],
  },
  {
    number: 5,
    name: 'Quarter 5: Global Trade Summit',
    subtitle: 'Master shifting frontiers and rapid tariff storms',
    goalShipments: 6,
    tradeVolumeLaptops: 8,
    islandA: {
      id: 'A',
      name: 'Techhaven',
      subtitle: 'Next-Gen Laptop Hub',
      maxLaptops: 60,
      maxCoffee: 45,
      soloLaptops: 30,
      soloCoffee: 22.5,
      specFocus: 0.68,
      accentColor: '#1f7a8c',
    },
    islandB: {
      id: 'B',
      name: 'Beanbay',
      subtitle: 'Grand Roastery Co-op',
      maxLaptops: 12,
      maxCoffee: 30,
      soloLaptops: 6,
      soloCoffee: 15,
      specFocus: 1.0,
      accentColor: '#c85a32',
    },
    initialRate: 2.1,
    initialTariff: 0.3,
    tariffEvents: [
      {
        triggerTime: 5.0,
        tariffCoffeePerLaptop: 0.9,
        title: 'Summit Tariff: +0.90 ☕/Laptop!',
        headline: 'Trade dispute slaps a 0.90 ☕ tariff on laptop freighters!',
        explanation:
          'Techhaven’s opportunity cost is 0.75 ☕ and Beanbay’s is 2.50 ☕. Adjust the rate below 1.60 ☕ so Beanbay still wins after paying customs!',
      },
      {
        triggerTime: 12.0,
        tariffCoffeePerLaptop: 1.25,
        title: 'Peak Tariff Storm: +1.25 ☕/Laptop!',
        headline: 'Customs duties soar to 1.25 ☕ per Laptop!',
        explanation:
          'Only rates between 0.75 ☕ and 1.25 ☕ keep both islands thriving beyond their solo frontiers. Steer into the golden zone!',
      },
    ],
  },
];

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: 'opportunity_cost',
    term: 'Opportunity Cost',
    badge: 'Core Rule',
    simpleDef:
      'What you give up to make or choose something else. Time and workers can only do one job at a time!',
    harborExample:
      'On Techhaven, making 1 Laptop means giving up 1 Coffee. On Beanbay, making 1 Laptop means giving up 2 Coffee.',
    realWorldLink:
      'If you spend 1 hour studying math instead of practicing guitar, your opportunity cost is 1 hour of guitar practice.',
  },
  {
    id: 'absolute_advantage',
    term: 'Absolute Advantage',
    badge: 'Productivity',
    simpleDef:
      'Being able to produce MORE of a good than someone else using the same amount of time or resources.',
    harborExample:
      'Techhaven has an Absolute Advantage in BOTH Laptops (40 vs 10) and Coffee (40 vs 20) — yet it STILL gains from trading with Beanbay!',
    realWorldLink:
      'A star chef might chop vegetables faster than a helper, but still saves time by letting the helper chop while the chef cooks.',
  },
  {
    id: 'comparative_advantage',
    term: 'Comparative Advantage',
    badge: 'Win-Win Secret',
    simpleDef:
      'Being able to produce a good at a LOWER opportunity cost than your trading partner.',
    harborExample:
      'Techhaven gives up only 1 Coffee per Laptop (vs Beanbay’s 2 Coffee), so Techhaven has Comparative Advantage in Laptops. Beanbay gives up only 0.5 Laptops per Coffee (vs Techhaven’s 1 Laptop), so Beanbay has Comparative Advantage in Coffee!',
    realWorldLink:
      'Countries export goods they make at lower opportunity cost and import goods that would be costly to make at home.',
  },
  {
    id: 'ppf',
    term: 'PPF Curve (Production Possibilities Frontier)',
    badge: 'Chart',
    simpleDef:
      'A line showing the maximum combination of two goods an island can make on its own without trade.',
    harborExample:
      'Points ON the line use all workers efficiently. Trade lets both islands reach golden points OUTSIDE their PPF line — impossible to reach alone!',
    realWorldLink:
      'Economists use PPF curves to measure a country’s productive limits and see how trade or new technology expands prosperity.',
  },
  {
    id: 'specialization',
    term: 'Specialization',
    badge: 'Strategy',
    simpleDef:
      'Focusing your workers and factories on the good where you have a Comparative Advantage, then trading for the other good.',
    harborExample:
      'When Techhaven focuses on Laptops and Beanbay focuses on Coffee, total world goods jump above what both islands could make solo!',
    realWorldLink:
      'Instead of every family sewing clothes, farming food, and building phones, people specialize in careers and trade with money.',
  },
  {
    id: 'terms_of_trade',
    term: 'Terms of Trade',
    badge: 'Exchange Rate',
    simpleDef:
      'The agreed swap ratio between two goods — how many units of one good trade for one unit of the other.',
    harborExample:
      'For both islands to win, the price of 1 Laptop must sit BETWEEN their two opportunity costs (e.g., between 1.0 and 2.0 Coffee).',
    realWorldLink:
      'International commodity prices and trade agreements determine whether both trading partners benefit from an exchange.',
  },
  {
    id: 'tariff',
    term: 'Tariff (Trade Barrier)',
    badge: 'Disruption',
    simpleDef:
      'A government tax charged on imported goods crossing a border or harbor.',
    harborExample:
      'When a 0.5 ☕ Tariff hits, Beanbay pays the trade rate PLUS 0.5 ☕ customs tax. If the total exceeds Beanbay’s solo cost, ships stall with a red TARIFF HIT stamp!',
    realWorldLink:
      'Tariffs raise prices for buyers and shrink the range of mutually beneficial trades, sometimes stalling global supply chains.',
  },
  {
    id: 'gains_from_trade',
    term: 'Gains from Trade',
    badge: 'Outcome',
    simpleDef:
      'The extra goods each partner enjoys after specializing and trading compared to producing everything alone.',
    harborExample:
      'Both Techhaven and Beanbay end up with MORE Laptops AND MORE Coffee than their solo ceilings!',
    realWorldLink:
      'Voluntary, fair trade is not a zero-sum game — both sides can come out ahead when specialization lowers opportunity costs.',
  },
];

export const CONCEPT_POPUPS: Record<string, ConceptPopup> = {
  ppf_intro: {
    id: 'ppf_intro',
    title: 'Welcome to the PPF Curve!',
    badge: 'New Concept',
    body: 'Each island’s Production Possibilities Frontier (PPF) shows the most Laptops and Coffee it can make alone. Even though Techhaven can make more of BOTH goods, specializing by lowest opportunity cost and trading lets BOTH islands consume OUTSIDE their solo curves!',
    tip: 'Compare the Opportunity Cost badges under each chart to see who makes each good more cheaply.',
  },
  tariff_intro: {
    id: 'tariff_intro',
    title: 'Watch Out for Tariff Spikes!',
    badge: 'Trade Barrier',
    body: 'A Tariff is a customs tax on imported cargo. When a tariff hits, the importing island pays the exchange rate PLUS the tariff fee. If that total beats their own solo cost, cargo ships stall with a red TARIFF HIT stamp!',
    tip: 'Keep your eye on the red Tariff Wedge on the Terms of Trade bar and slide the rate back into the green Win-Win zone.',
  },
  productivity_shift: {
    id: 'productivity_shift',
    title: 'Shifting Production Frontiers!',
    badge: 'Real-World Economics',
    body: 'Beanbay just upgraded its coffee terraces! Its PPF curve expanded outward, changing its opportunity cost from 2.0 ☕ to 3.0 ☕ per Laptop. In real economies, new technology constantly shifts comparative advantage and win-win trade prices.',
    tip: 'Check the updated Opportunity Cost badges whenever an island upgrades its capacity.',
  },
};

export function getOpportunityCosts(island: IslandConfig): {
  ocLaptopInCoffee: number;
  ocCoffeeInLaptops: number;
} {
  return {
    ocLaptopInCoffee: island.maxCoffee / island.maxLaptops,
    ocCoffeeInLaptops: island.maxLaptops / island.maxCoffee,
  };
}

export function getProductionPoint(
  island: IslandConfig,
  spec: Specialization
): { laptops: number; coffee: number } {
  if (spec === 'solo') {
    return { laptops: island.soloLaptops, coffee: island.soloCoffee };
  }
  if (spec === 'laptops') {
    const laptops = Number((island.maxLaptops * island.specFocus).toFixed(2));
    const coffee = Number((island.maxCoffee * (1 - island.specFocus)).toFixed(2));
    return { laptops, coffee };
  }
  // spec === 'coffee'
  const coffee = Number((island.maxCoffee * island.specFocus).toFixed(2));
  const laptops = Number((island.maxLaptops * (1 - island.specFocus)).toFixed(2));
  return { laptops, coffee };
}

export function evaluateTrade(
  quarter: QuarterConfig,
  specA: Specialization,
  specB: Specialization,
  rate: number,
  tariff: number
): TradeEvaluation {
  const { islandA, islandB, tradeVolumeLaptops } = quarter;
  const ocA = getOpportunityCosts(islandA);
  const ocB = getOpportunityCosts(islandB);

  const prodA = getProductionPoint(islandA, specA);
  const prodB = getProductionPoint(islandB, specB);

  const effectiveRateA = rate; // Techhaven receives `rate` coffee per laptop exported
  const effectiveRateB = rate + tariff; // Beanbay pays `rate + tariff` coffee per laptop imported

  // Win-win corridor when Techhaven specializes in Laptops & Beanbay in Coffee:
  // Techhaven needs effectiveRateA > ocA.ocLaptopInCoffee
  // Beanbay needs effectiveRateB < ocB.ocLaptopInCoffee => rate < ocB.ocLaptopInCoffee - tariff
  const margin = 0.02;
  const winMin = Number((ocA.ocLaptopInCoffee + margin).toFixed(2));
  const winMax = Number((ocB.ocLaptopInCoffee - tariff - margin).toFixed(2));
  const tariffImpossible = winMin >= winMax;

  let status: TradeStatus = 'win_win';
  let canShip = false;
  let statusLabel = 'Win-Win Trade!';
  let statusHint = 'Both islands consume BEYOND their solo PPF limits!';

  let consAL = prodA.laptops;
  let consAC = prodA.coffee;
  let consBL = prodB.laptops;
  let consBC = prodB.coffee;

  if (specA === 'solo' || specB === 'solo') {
    status = 'no_specialization';
    statusLabel = 'Solo Production';
    statusHint = 'Specialize both islands to unlock trade routes!';
  } else if (specA === specB) {
    status = 'same_specialization';
    statusLabel = 'Same Specialty';
    statusHint = 'Both islands picked the same good! Pick complementary specialties.';
  } else if (specA === 'coffee' && specB === 'laptops') {
    status = 'wrong_specialization';
    statusLabel = 'Wrong Comparative Advantage';
    statusHint = `Techhaven has lower cost in Laptops (${ocA.ocLaptopInCoffee.toFixed(2)}☕ vs ${ocB.ocLaptopInCoffee.toFixed(2)}☕). Swap specialties!`;
  } else {
    // Correct specialization: A -> laptops, B -> coffee
    const q = tradeVolumeLaptops;
    const coffeeReceivedByA = q * effectiveRateA;
    const coffeePaidByB = q * effectiveRateB;

    consAL = prodA.laptops - q;
    consAC = prodA.coffee + coffeeReceivedByA;
    consBL = prodB.laptops + q;
    consBC = Math.max(0, prodB.coffee - coffeePaidByB);

    const aWins = effectiveRateA > ocA.ocLaptopInCoffee + 0.005;
    const bWins = effectiveRateB < ocB.ocLaptopInCoffee - 0.005;
    const bWouldWinWithoutTariff = rate < ocB.ocLaptopInCoffee - 0.005;

    if (aWins && bWins) {
      status = 'win_win';
      canShip = true;
      statusLabel = 'Win-Win Route Active!';
      statusHint = `Both islands beat their solo ceilings! (${rate.toFixed(2)} ☕/💻${tariff > 0 ? `, +${tariff.toFixed(2)} tariff` : ''})`;
    } else if (!bWins && bWouldWinWithoutTariff && tariff > 0) {
      status = 'tariff_blocked';
      canShip = false;
      statusLabel = 'TARIFF HIT — Stalled!';
      statusHint = `With +${tariff.toFixed(2)} ☕ tariff, Beanbay pays ${effectiveRateB.toFixed(2)} ☕ (> ${ocB.ocLaptopInCoffee.toFixed(2)} ☕ solo cost). Lower rate below ${(ocB.ocLaptopInCoffee - tariff).toFixed(2)} ☕!`;
    } else if (!aWins) {
      status = 'unfair_to_a';
      canShip = false;
      statusLabel = 'Unfair to Techhaven';
      statusHint = `Techhaven won't sell Laptops for ${rate.toFixed(2)} ☕ (its solo cost is ${ocA.ocLaptopInCoffee.toFixed(2)} ☕). Raise the rate!`;
    } else {
      status = 'unfair_to_b';
      canShip = false;
      statusLabel = 'Unfair to Beanbay';
      statusHint = `Beanbay won't pay ${effectiveRateB.toFixed(2)} ☕ per Laptop (its solo cost is ${ocB.ocLaptopInCoffee.toFixed(2)} ☕). Lower the rate!`;
    }
  }

  const buildResult = (
    island: IslandConfig,
    oc: { ocLaptopInCoffee: number; ocCoffeeInLaptops: number },
    prod: { laptops: number; coffee: number },
    cL: number,
    cC: number
  ): IslandTradeResult => {
    // Only apply trade consumption if shipping is active; otherwise show solo/production point
    const finalL = canShip ? cL : prod.laptops;
    const finalC = canShip ? cC : prod.coffee;
    const ppfEquiv = finalL * oc.ocLaptopInCoffee + finalC;
    const ppfExpansionPct = Number((((ppfEquiv - island.maxCoffee) / island.maxCoffee) * 100).toFixed(1));
    return {
      producedLaptops: Number(prod.laptops.toFixed(1)),
      producedCoffee: Number(prod.coffee.toFixed(1)),
      consumedLaptops: Number(finalL.toFixed(1)),
      consumedCoffee: Number(finalC.toFixed(1)),
      soloLaptops: island.soloLaptops,
      soloCoffee: island.soloCoffee,
      gainLaptops: Number((finalL - island.soloLaptops).toFixed(1)),
      gainCoffee: Number((finalC - island.soloCoffee).toFixed(1)),
      ppfExpansionPct,
      isGaining: canShip && ppfExpansionPct > 0.2,
      ocLaptopInCoffee: Number(oc.ocLaptopInCoffee.toFixed(2)),
      ocCoffeeInLaptops: Number(oc.ocCoffeeInLaptops.toFixed(2)),
    };
  };

  const resA = buildResult(islandA, ocA, prodA, consAL, consAC);
  const resB = buildResult(islandB, ocB, prodB, consBL, consBC);

  const totalBonusGoods = canShip
    ? Number(
        (
          Math.max(0, resA.gainLaptops) +
          Math.max(0, resA.gainCoffee) +
          Math.max(0, resB.gainLaptops) +
          Math.max(0, resB.gainCoffee)
        ).toFixed(1)
      )
    : 0;

  return {
    status,
    canShip,
    statusLabel,
    statusHint,
    rate,
    tariff,
    effectiveRateA: Number(effectiveRateA.toFixed(2)),
    effectiveRateB: Number(effectiveRateB.toFixed(2)),
    winMin,
    winMax,
    tariffImpossible,
    islandA: resA,
    islandB: resB,
    totalBonusGoods,
  };
}
