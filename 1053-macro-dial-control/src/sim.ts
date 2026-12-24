import {
  CpiSector,
  DialStatus,
  FiscalStance,
  HistoryPoint,
  MacroEvent,
  MacroMetrics,
  PolicyState,
  RemedyType
} from './types';
import { MACRO_EVENTS } from './data';

export const DEFAULT_CPI_SECTORS: CpiSector[] = [
  { id: 'housing', label: 'Housing & Rent', weight: 40, officialWeight: 40, priceChange: 2.4 },
  { id: 'food', label: 'Food & Groceries', weight: 22, officialWeight: 22, priceChange: 2.0 },
  { id: 'energy', label: 'Energy & Gas', weight: 16, officialWeight: 16, priceChange: 1.8 },
  { id: 'care', label: 'Health & Education', weight: 22, officialWeight: 22, priceChange: 2.5 }
];

export const FISCAL_STANCE_EFFECT: Record<FiscalStance, { label: string; demand: number; inflation: number; desc: string }> = {
  austerity: { label: 'Austerity (-2%)', demand: -1.3, inflation: -0.6, desc: 'Cuts spending to cool prices' },
  balanced: { label: 'Balanced (0%)', demand: 0.0, inflation: 0.0, desc: 'Neutral government budget' },
  stimulus: { label: 'Stimulus (+2%)', demand: 1.2, inflation: 0.5, desc: 'Targeted jobs & demand boost' },
  surge: { label: 'Surge (+4%)', demand: 2.3, inflation: 1.3, desc: 'Emergency spending injection' }
};

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

export function getGdpStatus(realGdp: number): DialStatus {
  if (realGdp >= 2.0 && realGdp <= 3.6) return 'green';
  if ((realGdp >= 0.8 && realGdp < 2.0) || (realGdp > 3.6 && realGdp <= 5.0)) return 'amber';
  return 'red';
}

export function getCpiStatus(cpi: number): DialStatus {
  if (cpi >= 1.4 && cpi <= 2.7) return 'green';
  if ((cpi >= 0.4 && cpi < 1.4) || (cpi > 2.7 && cpi <= 4.0)) return 'amber';
  return 'red';
}

export function getUnempStatus(unemp: number): DialStatus {
  if (unemp >= 3.6 && unemp <= 5.2) return 'green';
  if ((unemp >= 2.8 && unemp < 3.6) || (unemp > 5.2 && unemp <= 7.0)) return 'amber';
  return 'red';
}

export class MacroSimulation {
  quarter = 1;
  maxQuarters = 12;
  score = 0;
  lives = 5;
  maxLives = 5;
  casesSolved = 0;

  policy: PolicyState = {
    interestRate: 3.5,
    moneyGrowth: 3.0,
    fiscalStance: 'balanced'
  };

  sectors: CpiSector[] = DEFAULT_CPI_SECTORS.map(s => ({ ...s }));

  // Internal underlying state
  nominalGdp = 4.9;
  realGdp = 2.6;
  baseInflation = 2.2;
  frictionalRate = 2.1;
  structuralRate = 2.2;
  cyclicalRate = 0.2;
  productionCapacity = 2.8;
  enterpriseZones = 0;

  history: HistoryPoint[] = [];

  constructor() {
    this.reset();
  }

  reset(): void {
    this.quarter = 1;
    this.score = 0;
    this.lives = 5;
    this.casesSolved = 0;
    this.policy = {
      interestRate: 3.5,
      moneyGrowth: 3.0,
      fiscalStance: 'balanced'
    };
    this.sectors = DEFAULT_CPI_SECTORS.map(s => ({ ...s }));
    this.nominalGdp = 4.9;
    this.realGdp = 2.6;
    this.baseInflation = 2.2;
    this.frictionalRate = 2.1;
    this.structuralRate = 2.2;
    this.cyclicalRate = 0.2;
    this.productionCapacity = 2.8;
    this.enterpriseZones = 0;
    this.applyEventSectors(this.getCurrentEvent());
    const m = this.getMetrics();
    this.history = [
      {
        quarter: 1,
        realGdp: m.realGdp,
        nominalGdp: m.nominalGdp,
        cpi: m.cpi,
        unemployment: m.unemployment
      }
    ];
  }

  getCurrentEvent(): MacroEvent {
    const idx = clamp(this.quarter - 1, 0, MACRO_EVENTS.length - 1);
    return MACRO_EVENTS[idx];
  }

  applyEventSectors(ev: MacroEvent): void {
    for (const s of this.sectors) {
      s.priceChange = ev.sectorPriceChanges[s.id];
    }
  }

  setSectorWeight(id: CpiSector['id'], newWeight: number): void {
    const target = clamp(Math.round(newWeight), 5, 70);
    const current = this.sectors.find(s => s.id === id);
    if (!current) return;
    const others = this.sectors.filter(s => s.id !== id);
    const remaining = 100 - target;
    const othersSum = others.reduce((acc, s) => acc + s.weight, 0);

    current.weight = target;
    let allocated = 0;
    others.forEach((s, i) => {
      if (i === others.length - 1) {
        s.weight = Math.max(5, remaining - allocated);
      } else {
        const share = othersSum > 0 ? Math.round((s.weight / othersSum) * remaining) : Math.round(remaining / others.length);
        s.weight = Math.max(5, share);
        allocated += s.weight;
      }
    });
    // Ensure exact sum of 100
    const total = this.sectors.reduce((acc, s) => acc + s.weight, 0);
    if (total !== 100) {
      const adjust = others[0];
      adjust.weight = clamp(adjust.weight + (100 - total), 5, 70);
    }
  }

  resetOfficialBasket(): void {
    for (const s of this.sectors) {
      s.weight = s.officialWeight;
    }
  }

  getBasketWeightedInflation(useOfficial = false): number {
    let sum = 0;
    for (const s of this.sectors) {
      const w = useOfficial ? s.officialWeight : s.weight;
      sum += (w / 100) * s.priceChange;
    }
    return sum;
  }

  getMetrics(): MacroMetrics {
    // Combine underlying monetary/demand inflation with current CPI basket weighted sector prices
    const basketCpi = this.getBasketWeightedInflation(false);
    const officialBasketCpi = this.getBasketWeightedInflation(true);

    // Excess money printing above production capacity adds immediate inflation pressure preview
    const moneyExcess = Math.max(0, this.policy.moneyGrowth - (this.productionCapacity + 1.2)) * 0.25;
    const measuredCpi = clamp(round1(this.baseInflation * 0.55 + basketCpi * 0.45 + moneyExcess), -2.0, 10.0);
    const trueCpi = clamp(round1(this.baseInflation * 0.55 + officialBasketCpi * 0.45 + moneyExcess), -2.0, 10.0);

    // Real GDP = Nominal GDP - Measured CPI (teaching the exact Fisher / deflator intuition!)
    const realGdp = clamp(round1(this.nominalGdp - measuredCpi), -6.0, 8.0);
    const unemployment = clamp(round1(this.frictionalRate + this.structuralRate + this.cyclicalRate), 2.0, 12.0);

    return {
      nominalGdp: round1(this.nominalGdp),
      realGdp,
      cpi: measuredCpi,
      trueCpi,
      unemployment,
      frictionalRate: round1(this.frictionalRate),
      structuralRate: round1(this.structuralRate),
      cyclicalRate: round1(this.cyclicalRate),
      productionCapacity: round1(this.productionCapacity),
      enterpriseZones: this.enterpriseZones,
      gdpStatus: getGdpStatus(realGdp),
      cpiStatus: getCpiStatus(measuredCpi),
      unempStatus: getUnempStatus(unemployment)
    };
  }

  applyWorkerRemedy(remedy: RemedyType, isCorrect: boolean): { points: number; effectText: string } {
    if (!isCorrect) {
      return {
        points: 10,
        effectText: 'Partial credit (+10 pts). Mismatched remedies have limited effect on the root cause.'
      };
    }
    this.casesSolved += 1;
    if (remedy === 'job_portal') {
      this.frictionalRate = clamp(this.frictionalRate - 0.18, 1.4, 3.0);
      this.score += 65;
      return {
        points: 65,
        effectText: '+65 pts! Job-Matching Portal lowered Frictional unemployment by 0.2%.'
      };
    }
    if (remedy === 'enterprise_zone') {
      this.enterpriseZones += 1;
      this.structuralRate = clamp(this.structuralRate - 0.35, 1.2, 4.5);
      this.productionCapacity = clamp(this.productionCapacity + 0.2, 2.2, 4.5);
      this.score += 75;
      return {
        points: 75,
        effectText: '+75 pts! Regional Enterprise Zone launched: Structural floor −0.35% & Real Capacity +0.2%!'
      };
    }
    // demand_boost
    this.cyclicalRate = clamp(this.cyclicalRate - 0.55, -0.5, 6.0);
    this.nominalGdp = clamp(this.nominalGdp + 0.4, -5.0, 14.0);
    this.score += 65;
    return {
      points: 65,
      effectText: '+65 pts! Aggregate Demand Boost rehired cyclical workers (−0.5% unemployment).'
    };
  }

  advanceQuarter(): {
    quarterPoints: number;
    redCount: number;
    greenCount: number;
    trustLost: boolean;
    ended: 'none' | 'victory' | 'gameover';
    summary: string;
  } {
    // 1. Score the current quarter's ending equilibrium before transitioning to next quarter
    const current = this.getMetrics();
    const statuses: DialStatus[] = [current.gdpStatus, current.cpiStatus, current.unempStatus];
    const greenCount = statuses.filter(s => s === 'green').length;
    const amberCount = statuses.filter(s => s === 'amber').length;
    const redCount = statuses.filter(s => s === 'red').length;

    // Bonus for keeping CPI basket reasonably close to real household spending
    const basketDrift = this.sectors.reduce((acc, s) => acc + Math.abs(s.weight - s.officialWeight), 0);
    const cpiAccuracyBonus = basketDrift <= 16 ? 25 : 0;

    const quarterPoints = greenCount * 100 + amberCount * 40 + cpiAccuracyBonus;
    this.score += quarterPoints;

    let trustLost = false;
    if (redCount >= 2) {
      this.lives = Math.max(0, this.lives - 1);
      trustLost = true;
    } else if (greenCount === 3 && this.lives < this.maxLives) {
      // Reward perfection with +1 trust recovery!
      this.lives = Math.min(this.maxLives, this.lives + 1);
    }

    if (this.lives <= 0) {
      return {
        quarterPoints,
        redCount,
        greenCount,
        trustLost,
        ended: 'gameover',
        summary: 'Bureau Trust reached zero after sustained red-zone imbalances.'
      };
    }

    if (this.quarter >= this.maxQuarters) {
      return {
        quarterPoints,
        redCount,
        greenCount,
        trustLost,
        ended: 'victory',
        summary: 'You completed all 12 quarters as Chief Macroeconomic Analyst!'
      };
    }

    // 2. Advance to next quarter and apply policy + next event shock
    this.quarter += 1;
    const ev = this.getCurrentEvent();
    this.applyEventSectors(ev);

    const fiscal = FISCAL_STANCE_EFFECT[this.policy.fiscalStance];
    // Neutral interest rate is ~3.5%. Higher rates cool demand & inflation; lower rates stimulate.
    const rateDelta = 3.5 - this.policy.interestRate; // positive = stimulative, negative = cooling

    // Excess money growth above real capacity drives pure inflation (MV = PY intuition)
    const excessMoney = Math.max(0, this.policy.moneyGrowth - this.productionCapacity);
    const moneyInflationPush = excessMoney * 0.42;
    const moneyDemandPush = Math.min(this.policy.moneyGrowth - 3.0, 2.0) * 0.18;

    // Compute new base inflation
    const targetInflation =
      2.0 +
      rateDelta * 0.35 +
      fiscal.inflation +
      moneyInflationPush +
      ev.demandShock * 0.35 +
      (this.cyclicalRate < 0 ? 0.5 : 0);

    this.baseInflation = clamp(this.baseInflation * 0.42 + targetInflation * 0.58, -2.0, 10.5);

    // Compute real output impulse (capped by production capacity when overheating)
    const realImpulse =
      this.productionCapacity +
      rateDelta * 0.42 +
      fiscal.demand * 0.65 +
      moneyDemandPush +
      ev.demandShock * 0.72 -
      Math.max(0, this.baseInflation - 4.2) * 0.25; // high inflation erodes real growth

    const nextRealTarget = clamp(realImpulse, -5.5, 6.5);
    const nextMeasuredCpi = clamp(
      this.baseInflation * 0.55 + this.getBasketWeightedInflation(false) * 0.45,
      -2.0,
      10.0
    );

    // Nominal GDP = Real GDP + Inflation (plus nominal shock)
    const nextNominal = nextRealTarget + nextMeasuredCpi + ev.nominalShock * 0.15;
    this.nominalGdp = clamp(this.nominalGdp * 0.35 + nextNominal * 0.65, -4.5, 14.5);

    // Okun's Law intuition: Real GDP above capacity lowers cyclical unemployment; below raises it
    const outputGap = nextRealTarget - this.productionCapacity;
    this.cyclicalRate = clamp(
      this.cyclicalRate * 0.55 - outputGap * 0.42 + ev.cyclicalShock * 0.75,
      -0.6,
      6.5
    );
    this.structuralRate = clamp(this.structuralRate + ev.structuralShock * 0.65, 1.2, 4.8);
    // Frictional gently mean-reverts toward 2.0%
    this.frictionalRate = clamp(this.frictionalRate * 0.8 + 2.0 * 0.2, 1.4, 2.8);

    const nextMetrics = this.getMetrics();
    this.history.push({
      quarter: this.quarter,
      realGdp: nextMetrics.realGdp,
      nominalGdp: nextMetrics.nominalGdp,
      cpi: nextMetrics.cpi,
      unemployment: nextMetrics.unemployment
    });

    const summary =
      greenCount === 3
        ? `All 3 dials balanced! +${quarterPoints} pts`
        : trustLost
          ? `Warning: ${redCount} dials in red zone (−1 Trust). +${quarterPoints} pts`
          : `Quarter closed: ${greenCount}/3 green dials. +${quarterPoints} pts`;

    return {
      quarterPoints,
      redCount,
      greenCount,
      trustLost,
      ended: 'none',
      summary
    };
  }
}
