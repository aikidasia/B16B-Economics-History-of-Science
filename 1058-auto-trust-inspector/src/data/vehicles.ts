import { ToolKey, VehicleAttribute, VehicleData, VehicleSpriteKey } from '../types';

interface VehicleTemplate {
  name: string;
  spriteKey: VehicleSpriteKey;
  vehicleClass: 'Compact' | 'Classic' | 'Sport' | 'Heavy Commercial';
  isHeavy: boolean;
  baseValue: number;
  baseCertFee: number;
  visibleTraits: string[];
}

const TEMPLATES: VehicleTemplate[] = [
  {
    name: '1964 Harbor Sedan',
    spriteKey: 'car_sedan',
    vehicleClass: 'Classic',
    isHeavy: false,
    baseValue: 6800,
    baseCertFee: 135,
    visibleTraits: ['Freshly waxed teal paint', 'Clean chrome bumpers', 'Spotless cream roof'],
  },
  {
    name: '1968 Suncrest Coupe',
    spriteKey: 'car_coupe',
    vehicleClass: 'Sport',
    isHeavy: false,
    baseValue: 9400,
    baseCertFee: 165,
    visibleTraits: ['Bold racing stripe', 'Polished alloy trim', 'Tinted classic glass'],
  },
  {
    name: '1973 Meadow Wagon',
    spriteKey: 'car_hatchback',
    vehicleClass: 'Compact',
    isHeavy: false,
    baseValue: 5900,
    baseCertFee: 125,
    visibleTraits: ['Roof luggage rack', 'Retro woodgrain panels', 'Roomy family trunk'],
  },
  {
    name: '1969 Ironworks Flatbed',
    spriteKey: 'car_truck',
    vehicleClass: 'Heavy Commercial',
    isHeavy: true,
    baseValue: 16500,
    baseCertFee: 245,
    visibleTraits: ['Oak plank cargo bed', 'Dual rear work tires', 'Amber roof safety beacon'],
  },
];

const SELLERS = [
  'Clara M.', 'Arthur B.', 'Nadia K.', 'Samir P.', 'Hector R.',
  'Evelyn T.', 'Marcus D.', 'Tessa W.', 'Owen L.', 'Priya S.',
];

const PEACH_QUOTES = [
  '"I kept every single oil-change receipt in the glovebox!"',
  '"Garaged every winter—happy to let your mechanics inspect everything."',
  '"I just want a fair price from a buyer who trusts its condition."',
  '"Serviced last month. Runs smooth as butter on the highway."',
];

const LEMON_QUOTES = [
  '"Don\'t bother checking under the hood—it looks great, right?"',
  '"Just a tiny squeak sometimes, totally normal for a vintage classic!"',
  '"I\'m in a big hurry today, can we skip the extra paperwork?"',
  '"Fresh paint job yesterday! Pay no attention to that faint rattle."',
];

const GOOD_ATTRS: Record<ToolKey, string[]> = {
  scanner: [
    'Engine compression strong; brake pads at 90%.',
    'Clean oil pressure; responsive hydraulic brakes.',
    'Tuned carburetor and fresh brake lines.',
  ],
  testdrive: [
    'Frame straight and rust-free; shifts smoothly.',
    'Balanced steering; suspension absorbs bumps cleanly.',
    'Solid chassis alignment; zero transmission slip.',
  ],
  history: [
    'Verified 48,000 miles; zero accidents on record.',
    'Single careful owner; complete maintenance log.',
    'Clean title; verified mileage matches dashboard.',
  ],
};

const WARN_ATTRS: Record<ToolKey, string[]> = {
  scanner: [
    'Minor belt squeak, but engine & brakes pass safety spec.',
    'Brake pads at 55%—still safe and roadworthy.',
  ],
  testdrive: [
    'Slightly stiff vintage shocks, frame is completely sound.',
    'Light steering play typical of age; safe to drive.',
  ],
  history: [
    'Two previous owners; minor bumper repaint in 1978.',
    'Higher mileage (82k), but regular mechanic stamps.',
  ],
};

const BAD_ATTRS: Record<ToolKey, string[]> = {
  scanner: [
    'CRITICAL: Cracked engine block & leaking brake cylinder!',
    'CRITICAL: Severe overheating and worn-out brake drums!',
    'CRITICAL: Failing alternator and oil pouring into pistons!',
  ],
  testdrive: [
    'CRITICAL: Rusted-through frame rail & slipping gears!',
    'CRITICAL: Bent front axle—pulls dangerously to the left!',
    'CRITICAL: Transmission grinds and stalls in second gear!',
  ],
  history: [
    'CRITICAL: Flood salvage title & rolled-back odometer!',
    'CRITICAL: Major frame-collision accident hidden under paint!',
    'CRITICAL: Unreported total-loss wreck on insurance log!',
  ],
};

function pick<T>(arr: T[], seed?: number): T {
  const idx = seed !== undefined ? Math.abs(seed) % arr.length : Math.floor(Math.random() * arr.length);
  return arr[idx];
}

export function getToolCost(tool: ToolKey, isHeavy: boolean): number {
  const base: Record<ToolKey, number> = {
    scanner: 35,
    testdrive: 55,
    history: 45,
  };
  return isHeavy ? base[tool] + 20 : base[tool];
}

export function createTutorialVehicle(): VehicleData {
  return {
    id: 'veh-tutorial-1',
    name: '1964 Harbor Sedan',
    sellerName: 'Clara M.',
    spriteKey: 'car_sedan',
    vehicleClass: 'Classic',
    isHeavy: false,
    isLemon: false,
    hasMoralHazardTrap: false,
    visibleTrait: 'Freshly waxed teal paint',
    sellerQuote: '"I kept every oil-change receipt! Please verify it so buyers offer a fair price."',
    trueValue: 7200,
    baseCertFee: 145,
    attributes: {
      scanner: {
        rating: 'good',
        summary: 'Engine compression strong; brake pads at 90%.',
      },
      testdrive: {
        rating: 'good',
        summary: 'Frame straight and rust-free; shifts smoothly.',
      },
      history: {
        rating: 'good',
        summary: 'Verified 44,000 miles; zero accidents on record.',
      },
    },
    revealed: {
      scanner: false,
      testdrive: false,
      history: false,
    },
  };
}

export function createDay1LemonVehicle(): VehicleData {
  return {
    id: 'veh-day1-lemon',
    name: '1973 Meadow Wagon',
    sellerName: 'Hector R.',
    spriteKey: 'car_hatchback',
    vehicleClass: 'Compact',
    isHeavy: false,
    isLemon: true,
    hasMoralHazardTrap: false,
    visibleTrait: 'Freshly polished roof rack',
    sellerQuote: '"Looks shiny, right? I\'m in a rush—no need to check under the hood!"',
    trueValue: 5800,
    baseCertFee: 130,
    attributes: {
      scanner: {
        rating: 'bad',
        summary: 'CRITICAL: Cracked engine block & leaking brake cylinder!',
      },
      testdrive: {
        rating: 'warn',
        summary: 'Slightly stiff vintage shocks, steering feels loose.',
      },
      history: {
        rating: 'bad',
        summary: 'CRITICAL: Flood salvage title & rolled-back odometer!',
      },
    },
    revealed: {
      scanner: false,
      testdrive: false,
      history: false,
    },
  };
}

export function generateVehicle(
  day: number,
  indexInDay: number,
  marketTrust: number,
  expansionUnlocked: boolean,
  escrowUnlocked: boolean
): VehicleData {
  // Scripted first two vehicles on Day 1 for rock-solid K-12 onboarding
  if (day === 1 && indexInDay === 0) {
    return createTutorialVehicle();
  }
  if (day === 1 && indexInDay === 1) {
    return createDay1LemonVehicle();
  }

  // Adverse Selection curve: higher market trust attracts more honest "peach" sellers!
  // At 20% trust -> ~38% peaches; at 50% trust -> ~58% peaches; at 85% trust -> ~78% peaches.
  const peachChance = Math.min(0.82, Math.max(0.32, 0.25 + (marketTrust / 100) * 0.62));
  const isLemon = Math.random() > peachChance;

  // Choose vehicle class (Heavy Commercial arrives frequently once Expansion Bay is unlocked)
  const pool = expansionUnlocked
    ? [TEMPLATES[0], TEMPLATES[1], TEMPLATES[2], TEMPLATES[3], TEMPLATES[3]]
    : [TEMPLATES[0], TEMPLATES[1], TEMPLATES[2]];
  const tpl = pick(pool);

  const sellerName = pick(SELLERS);
  const visibleTrait = pick(tpl.visibleTraits);
  const sellerQuote = isLemon ? pick(LEMON_QUOTES) : pick(PEACH_QUOTES);

  // Build attributes: Peaches have good/warn only; Lemons have 1 or 2 hidden 'bad' flaws!
  const keys: ToolKey[] = ['scanner', 'testdrive', 'history'];
  const attrs: Record<ToolKey, VehicleAttribute> = {
    scanner: { rating: 'good', summary: pick(GOOD_ATTRS.scanner) },
    testdrive: { rating: 'good', summary: pick(GOOD_ATTRS.testdrive) },
    history: { rating: 'good', summary: pick(GOOD_ATTRS.history) },
  };

  if (!isLemon) {
    // Optionally give 1 harmless 'warn' so players learn to distinguish minor wear vs critical flaws
    if (Math.random() < 0.45) {
      const warnKey = pick(keys);
      attrs[warnKey] = { rating: 'warn', summary: pick(WARN_ATTRS[warnKey]) };
    }
  } else {
    // Lemon: 1 or 2 critical flaws hidden across the 3 checks
    const shuffled = [...keys].sort(() => Math.random() - 0.5);
    const badCount = Math.random() < 0.55 ? 2 : 1;
    for (let i = 0; i < badCount; i++) {
      const k = shuffled[i];
      attrs[k] = { rating: 'bad', summary: pick(BAD_ATTRS[k]) };
    }
    if (badCount === 1 && Math.random() < 0.5) {
      const wKey = shuffled[1];
      attrs[wKey] = { rating: 'warn', summary: pick(WARN_ATTRS[wKey]) };
    }
  }

  // Moral hazard trap (Day 3+): sneaky seller tries to swap parts after inspection if Escrow is OFF
  const hasMoralHazardTrap = escrowUnlocked && !isLemon && Math.random() < 0.28;

  const valueJitter = Math.round((Math.random() * 0.16 - 0.08) * tpl.baseValue / 100) * 100;

  return {
    id: `veh-d${day}-i${indexInDay}-${Date.now().toString(36)}`,
    name: tpl.name,
    sellerName,
    spriteKey: tpl.spriteKey,
    vehicleClass: tpl.vehicleClass,
    isHeavy: tpl.isHeavy,
    isLemon,
    hasMoralHazardTrap,
    visibleTrait,
    sellerQuote,
    trueValue: tpl.baseValue + valueJitter,
    baseCertFee: tpl.baseCertFee,
    attributes: attrs,
    revealed: {
      scanner: false,
      testdrive: false,
      history: false,
    },
  };
}

export function getTrustTierLabel(trust: number): string {
  if (trust < 30) return 'Collapsed';
  if (trust < 55) return 'Cautious';
  if (trust < 78) return 'Recovering';
  if (trust < 95) return 'Thriving';
  return 'Gold Standard';
}

export function computePriceMetrics(
  vehicle: VehicleData,
  marketTrust: number,
  warrantyActive: boolean,
  escrowActive: boolean
): {
  unverifiedPrice: number;
  verifiedPrice: number;
  buyerMultPct: number;
  certFeeTotal: number;
  signalBonusLabel: string;
} {
  // Without verification, buyers discount heavily when trust is low
  const unverifiedRatio = 0.42 + (marketTrust / 100) * 0.28; // 42%..70%
  const unverifiedPrice = Math.round((vehicle.trueValue * unverifiedRatio) / 50) * 50;

  // With Verified Seal + optional Warranty + Escrow
  let verifiedRatio = 0.84 + (marketTrust / 100) * 0.24; // 84%..108%
  let certFeeTotal = vehicle.baseCertFee;
  const bonusTags: string[] = ['Sealed'];

  if (warrantyActive) {
    verifiedRatio += 0.16;
    certFeeTotal += vehicle.isHeavy ? 80 : 55;
    bonusTags.push('+Warranty');
  }
  if (escrowActive) {
    verifiedRatio += 0.11;
    certFeeTotal += vehicle.isHeavy ? 60 : 40;
    bonusTags.push('+Escrow');
  }

  const verifiedPrice = Math.round((vehicle.trueValue * verifiedRatio) / 50) * 50;
  const buyerMultPct = Math.round(verifiedRatio * 100);

  return {
    unverifiedPrice,
    verifiedPrice,
    buyerMultPct,
    certFeeTotal,
    signalBonusLabel: bonusTags.join(' '),
  };
}
