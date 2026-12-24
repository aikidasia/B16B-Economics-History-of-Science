import type {
  DayReport,
  GoodConfig,
  GoodId,
  ImbalanceType,
  MarketMetrics,
  PolicyMode,
  ShockId,
} from './types';

export const GOODS: Record<GoodId, GoodConfig> = {
  strawberries: {
    id: 'strawberries',
    name: 'Gourmet Strawberries',
    shortName: 'Strawberries',
    icon: '🍓',
    elasticity: 'elastic',
    elasticityLabel: 'Elastic Good',
    stallTexture: 'stall_strawberries',
    unitLabel: 'baskets',
    perishable: 'rot',
    // Flat demand (elastic: small price rise -> big drop in buying!)
    aS: 2.0,
    bS: 0.12,
    aD: 12.0,
    bD: 0.08,
    maxPrice: 18,
    maxQty: 100,
    priceStep: 0.5,
    pricePrefix: '$',
    realWorldNote:
      'Gourmet fruit is elastic: shoppers have lots of substitutes (like apples or peaches), so raising prices sharply reduces sales, and unsold baskets spoil fast!',
    shocks: {
      normal: { supplyShift: 0, demandShift: 0, note: 'Clear sunny morning at the farmers market.' },
      rainstorm: {
        supplyShift: -20,
        demandShift: -8,
        note: 'Rainstorm delays berry trucks (Supply shifts left) and keeps casual browsers home.',
      },
      craze: {
        supplyShift: 0,
        demandShift: 26,
        note: 'Viral strawberry shortcake recipe! Demand surges right.',
      },
      harvest: {
        supplyShift: 28,
        demandShift: 0,
        note: 'Bumper harvest floods the plaza with extra baskets (Supply shifts right).',
      },
    },
  },
  cinema: {
    id: 'cinema',
    name: 'Cinema Tickets',
    shortName: 'Cinema',
    icon: '🎬',
    elasticity: 'elastic',
    elasticityLabel: 'Elastic Good',
    stallTexture: 'stall_cinema',
    unitLabel: 'tickets',
    perishable: 'clearance',
    // Elastic leisure good
    aS: 3.0,
    bS: 0.14,
    aD: 15.5,
    bD: 0.11,
    maxPrice: 22,
    maxQty: 100,
    priceStep: 0.5,
    pricePrefix: '$',
    realWorldNote:
      'Movie tickets are elastic: families can easily stream at home instead if ticket prices jump, so theaters often run matinee clearance discounts to fill empty seats.',
    shocks: {
      normal: { supplyShift: 0, demandShift: 0, note: 'Regular neighborhood showtimes.' },
      rainstorm: {
        supplyShift: 0,
        demandShift: 24,
        note: 'Sudden rainstorm drives families indoors to the cinema (Demand shifts right)!',
      },
      craze: {
        supplyShift: 0,
        demandShift: 30,
        note: 'Blockbuster opening weekend sparks a huge ticket craze (Demand shifts right)!',
      },
      harvest: {
        supplyShift: 26,
        demandShift: 0,
        note: 'New extra screening rooms open up (Supply shifts right).',
      },
    },
  },
  insulin: {
    id: 'insulin',
    name: 'Insulin Vials',
    shortName: 'Insulin',
    icon: '💊',
    elasticity: 'inelastic',
    elasticityLabel: 'Inelastic Essential',
    stallTexture: 'stall_pharmacy',
    unitLabel: 'vials',
    perishable: 'clearance',
    // Very steep demand curve! Buyers need it regardless of price.
    aS: 10.0,
    bS: 0.45,
    aD: 92.0,
    bD: 1.25,
    maxPrice: 100,
    maxQty: 100,
    priceStep: 2,
    pricePrefix: '$',
    realWorldNote:
      'Life-saving medicine is highly inelastic: patients must buy it even at steep prices. A poorly designed price cap without extra supply can trigger dangerous pharmacy shortages.',
    shocks: {
      normal: { supplyShift: 0, demandShift: 0, note: 'Steady clinic supply and patient refills.' },
      rainstorm: {
        supplyShift: -16,
        demandShift: 0,
        note: 'Storm slows refrigerated delivery vans (Supply shifts left) while patients still need refills.',
      },
      craze: {
        supplyShift: 0,
        demandShift: 14,
        note: 'More new neighborhood residents register at the pharmacy (Demand shifts right).',
      },
      harvest: {
        supplyShift: 22,
        demandShift: 0,
        note: 'New local lab expands production capacity (Supply shifts right), lowering prices!',
      },
    },
  },
  housing: {
    id: 'housing',
    name: 'Cozy Apartments',
    shortName: 'Housing',
    icon: '🏠',
    elasticity: 'inelastic',
    elasticityLabel: 'Inelastic Essential',
    stallTexture: 'stall_housing',
    unitLabel: 'units',
    perishable: 'clearance',
    // Steep supply (hard to build apartments fast) + steep demand (everyone needs shelter)
    aS: 300,
    bS: 16,
    aD: 2200,
    bD: 22,
    maxPrice: 2400,
    maxQty: 100,
    priceStep: 50,
    pricePrefix: '$',
    realWorldNote:
      'Neighborhood housing is inelastic in the short run: buildings take years to construct, and families need shelter. Rent ceilings below equilibrium create long waiting lists.',
    shocks: {
      normal: { supplyShift: 0, demandShift: 0, note: 'Balanced neighborhood rental market.' },
      rainstorm: {
        supplyShift: -12,
        demandShift: 0,
        note: 'Storm roof damage takes several apartments off the market for repairs (Supply shifts left).',
      },
      craze: {
        supplyShift: 0,
        demandShift: 18,
        note: 'New transit station makes the plaza trendy! More renters apply (Demand shifts right).',
      },
      harvest: {
        supplyShift: 20,
        demandShift: 0,
        note: 'New townhouses finish construction (Supply shifts right), easing rents!',
      },
    },
  },
};

export const GOOD_ORDER: GoodId[] = ['strawberries', 'cinema', 'insulin', 'housing'];

export const SHOCK_LABELS: Record<ShockId, { icon: string; name: string }> = {
  normal: { icon: '☀️', name: 'Sunny Normal' },
  rainstorm: { icon: '🌧️', name: 'Rainstorm' },
  craze: { icon: '🔥', name: 'Trendy Craze' },
  harvest: { icon: '🌾', name: 'Bumper Supply' },
};

export function formatPrice(price: number, good: GoodConfig): string {
  if (good.priceStep >= 1) {
    return `${good.pricePrefix}${Math.round(price).toLocaleString('en-US')}`;
  }
  return `${good.pricePrefix}${price.toFixed(2)}`;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * Compute live microeconomics equilibrium, shortage/surplus, and Deadweight Loss.
 * Shifting supply horizontally by dQs shifts P-intercept by -bS * dQs.
 * Shifting demand horizontally by dQd shifts P-intercept by +bD * dQd.
 */
export function computeMarketMetrics(
  goodId: GoodId,
  shock: ShockId,
  policy: PolicyMode,
  controlledPrice: number,
): MarketMetrics {
  const good = GOODS[goodId];
  const effect = good.shocks[shock];

  const baseEqQty = clamp((good.aD - good.aS) / (good.bS + good.bD), 5, good.maxQty - 5);
  const baseEqPrice = clamp(good.aS + good.bS * baseEqQty, good.priceStep, good.maxPrice - good.priceStep);

  const aS = good.aS - good.bS * effect.supplyShift;
  const aD = good.aD + good.bD * effect.demandShift;

  const eqQty = clamp((aD - aS) / (good.bS + good.bD), 6, good.maxQty - 4);
  const eqPrice = clamp(aS + good.bS * eqQty, good.priceStep, good.maxPrice - good.priceStep);

  let activePrice = eqPrice;
  let isBinding = false;

  if (policy === 'ceiling') {
    if (controlledPrice < eqPrice - good.priceStep * 0.25) {
      activePrice = clamp(controlledPrice, good.priceStep, good.maxPrice);
      isBinding = true;
    } else {
      activePrice = eqPrice;
      isBinding = false;
    }
  } else if (policy === 'floor') {
    if (controlledPrice > eqPrice + good.priceStep * 0.25) {
      activePrice = clamp(controlledPrice, good.priceStep, good.maxPrice);
      isBinding = true;
    } else {
      activePrice = eqPrice;
      isBinding = false;
    }
  }

  const qtySupplied = clamp((activePrice - aS) / good.bS, 0, good.maxQty);
  const qtyDemanded = clamp((aD - activePrice) / good.bD, 0, good.maxQty);
  const qtyTraded = Math.min(qtySupplied, qtyDemanded);

  const rawDiff = qtyDemanded - qtySupplied;
  let imbalanceType: ImbalanceType = 'balanced';
  let imbalanceAmount = 0;

  if (isBinding && rawDiff > 1.2) {
    imbalanceType = 'shortage';
    imbalanceAmount = Math.round(rawDiff);
  } else if (isBinding && rawDiff < -1.2) {
    imbalanceType = 'surplus';
    imbalanceAmount = Math.round(Math.abs(rawDiff));
  }

  let dwlTriangle: MarketMetrics['dwlTriangle'] = null;
  let dwlDollars = 0;

  if (isBinding && qtyTraded < eqQty - 0.5) {
    const pHigh = clamp(aD - good.bD * qtyTraded, 0, good.maxPrice);
    const pLow = clamp(aS + good.bS * qtyTraded, 0, good.maxPrice);
    dwlTriangle = {
      q1: qtyTraded,
      pHigh,
      pLow,
      qEq: eqQty,
      pEq: eqPrice,
    };
    dwlDollars = Math.max(0, 0.5 * (pHigh - pLow) * (eqQty - qtyTraded));
  }

  // Max total surplus at equilibrium (clipped to positive prices)
  const pDemandAt0 = Math.min(good.maxPrice, aD);
  const pSupplyAt0 = Math.max(0, aS);
  const maxTotalSurplus = Math.max(1, 0.5 * (pDemandAt0 - pSupplyAt0) * eqQty);
  const efficiencyPct = Math.round(clamp((1 - dwlDollars / maxTotalSurplus) * 100, 15, 100));

  // Consumer satisfaction reflects both availability (shortage hurts) and affordability
  let consumerSatisfactionPct = 96;
  if (imbalanceType === 'shortage') {
    const unfilledRatio = imbalanceAmount / Math.max(1, qtyDemanded);
    consumerSatisfactionPct = Math.round(clamp(94 - unfilledRatio * 75, 22, 95));
  } else if (imbalanceType === 'surplus') {
    const priceOver = (activePrice - eqPrice) / Math.max(1, eqPrice);
    consumerSatisfactionPct = Math.round(clamp(92 - priceOver * 55, 30, 94));
  } else if (shock === 'rainstorm' && goodId === 'strawberries') {
    consumerSatisfactionPct = 86;
  } else if (shock === 'harvest') {
    consumerSatisfactionPct = 99;
  }

  return {
    good,
    shock,
    policy,
    aS,
    bS: good.bS,
    aD,
    bD: good.bD,
    baseEqPrice,
    baseEqQty,
    eqPrice,
    eqQty,
    activePrice,
    isBinding,
    qtySupplied,
    qtyDemanded,
    qtyTraded,
    imbalanceType,
    imbalanceAmount,
    dwlTriangle,
    dwlDollars,
    efficiencyPct,
    consumerSatisfactionPct,
  };
}

export function buildDayReport(day: number, m: MarketMetrics): DayReport {
  const policyLabel =
    m.policy === 'free'
      ? 'Free Market'
      : m.policy === 'ceiling'
        ? `Price Ceiling (${formatPrice(m.activePrice, m.good)})`
        : `Price Floor (${formatPrice(m.activePrice, m.good)})`;

  const shockLabel = SHOCK_LABELS[m.shock].name;

  if (m.imbalanceType === 'shortage') {
    const scoreDelta = Math.max(25, Math.round(m.efficiencyPct * 0.7));
    return {
      day,
      goodName: m.good.name,
      policyLabel,
      shockLabel,
      qtyTraded: Math.round(m.qtyTraded),
      imbalanceType: 'shortage',
      imbalanceAmount: m.imbalanceAmount,
      resolutionType: 'shortage',
      clearanceDiscountPct: 0,
      satisfactionPct: m.consumerSatisfactionPct,
      efficiencyPct: m.efficiencyPct,
      dwlDollars: Math.round(m.dwlDollars),
      scoreDelta,
      headline: `Long Lines & Empty Shelves!`,
      subtext: `Your price ceiling kept ${m.good.shortName} cheap, so ${m.imbalanceAmount} eager buyers waited in line and went home empty-handed.`,
      takeaway: `A binding price ceiling below Equilibrium (P*) creates a shortage and Deadweight Loss ($${Math.round(m.dwlDollars).toLocaleString()} in missed trades). ${m.good.realWorldNote}`,
    };
  }

  if (m.imbalanceType === 'surplus') {
    const isRot = m.good.perishable === 'rot';
    const discountPct = isRot ? 0 : Math.min(60, Math.max(20, Math.round(((m.activePrice - m.eqPrice) / m.activePrice) * 100)));
    const scoreDelta = Math.max(30, Math.round(m.efficiencyPct * 0.75));
    return {
      day,
      goodName: m.good.name,
      policyLabel,
      shockLabel,
      qtyTraded: Math.round(m.qtyTraded),
      imbalanceType: 'surplus',
      imbalanceAmount: m.imbalanceAmount,
      resolutionType: isRot ? 'rot' : 'clearance',
      clearanceDiscountPct: discountPct,
      satisfactionPct: m.consumerSatisfactionPct,
      efficiencyPct: m.efficiencyPct,
      dwlDollars: Math.round(m.dwlDollars),
      scoreDelta,
      headline: isRot ? `Surplus Crates Spoiled!` : `Clearance Sale Triggered!`,
      subtext: isRot
        ? `At ${formatPrice(m.activePrice, m.good)}, ${m.imbalanceAmount} leftover ${m.good.unitLabel} went unsold and began to rot at closing time.`
        : `At ${formatPrice(m.activePrice, m.good)}, ${m.imbalanceAmount} ${m.good.unitLabel} stayed unsold until sellers slashed prices by ${discountPct}% for clearance!`,
      takeaway: `A binding price floor above Equilibrium (P*) creates a surplus and Deadweight Loss ($${Math.round(m.dwlDollars).toLocaleString()}). ${m.good.realWorldNote}`,
    };
  }

  const scoreDelta = 100 + (m.shock !== 'normal' ? 20 : 0);
  return {
    day,
    goodName: m.good.name,
    policyLabel,
    shockLabel,
    qtyTraded: Math.round(m.qtyTraded),
    imbalanceType: 'balanced',
    imbalanceAmount: 0,
    resolutionType: 'balanced',
    clearanceDiscountPct: 0,
    satisfactionPct: m.consumerSatisfactionPct,
    efficiencyPct: 100,
    dwlDollars: 0,
    scoreDelta,
    headline: `Market Cleared at Equilibrium!`,
    subtext: `All ${Math.round(m.qtyTraded)} ${m.good.unitLabel} sold smoothly at ${formatPrice(m.activePrice, m.good)} with zero waste and no frustrated lines.`,
    takeaway: `At Equilibrium (E), Quantity Supplied equals Quantity Demanded — maximizing market efficiency (100%) with zero Deadweight Loss. ${m.good.realWorldNote}`,
  };
}
