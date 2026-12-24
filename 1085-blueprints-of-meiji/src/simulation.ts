import { getScheduledOrDynamicEvent } from './data';
import { BudgetAllocation, BudgetKey, GameState, LedgerBreakdown, TurnDelta } from './types';

export const MAX_TURNS = 15; // 1868 to 1898 (2 years per turn)
export const START_YEAR = 1868;
export const EMERGENCY_BOND_AMOUNT = 40;
export const FARM_SUBSIDY_COST = 15;
export const FEUDAL_STIPEND_COST = 18;
export const DEBT_INTEREST_RATE = 0.1;

export function createInitialState(withTutorial = true): GameState {
  const initialHistory = [
    {
      year: START_YEAR,
      turn: 1,
      gdpIndex: 100,
      silkExportRev: 14,
      sovereignty: 52,
      unrest: 24,
      literacy: 22,
    },
  ];

  return {
    screen: 'title',
    turn: 1,
    maxTurns: MAX_TURNS,
    year: START_YEAR,
    treasury: 80,
    debt: 0,
    literacy: 22,
    rail: 8,
    shipyards: 10,
    silkQuality: 20,
    foodStability: 65,
    unrest: 24,
    sovereignty: 52,
    gdpIndex: 100,
    silkMarketMult: 1.0,
    stipendsAbolished: false,
    academiesUnlocked: false,
    gunboatPressure: 1,
    allocation: {
      literacy: 15,
      rail: 15,
      shipyards: 10,
      silk: 15,
    },
    policies: {
      emergencyBond: false,
      reformCompromise: false,
      farmSubsidy: false,
      centralizedAcademies: false,
    },
    seenConcepts: {},
    history: initialHistory,
    lastTurnSummary: 'Welcome to 1868. Allocate your initial state revenue to launch Japan’s modernization.',
    lastDeltas: [],
    activeEvent: null,
    victory: false,
    endReason: '',
    score: 0,
    grade: 'B',
    tutorialStep: withTutorial ? 0 : -1,
  };
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function getTotalBudgetSpend(alloc: BudgetAllocation): number {
  return alloc.literacy + alloc.rail + alloc.shipyards + alloc.silk;
}

export function computeProjectedLedger(state: GameState): LedgerBreakdown {
  // Land Tax depends on Food Stability + Rail Tax Collection efficiency
  const landTax = Math.round(24 + state.foodStability * 0.24 + state.rail * 0.14);
  // Silk Export Revenue depends on Silk Quality * Global Market Multiplier + Literacy bonus
  const silkExportRev = Math.round(
    (10 + state.silkQuality * 0.44 + state.literacy * 0.08) * state.silkMarketMult
  );
  // Rail & Industrial Trade Duties scale with Rail, Shipyards, and Literacy
  const railTradeRev = Math.round(6 + state.rail * 0.28 + state.shipyards * 0.18 + state.literacy * 0.1);
  const bondProceeds = state.policies.emergencyBond ? EMERGENCY_BOND_AMOUNT : 0;

  const totalIncome = landTax + silkExportRev + railTradeRev + bondProceeds;

  const budgetSpend = getTotalBudgetSpend(state.allocation);
  const subsidyCost = state.policies.farmSubsidy ? FARM_SUBSIDY_COST : 0;
  const projectedDebt = state.debt + (state.policies.emergencyBond ? EMERGENCY_BOND_AMOUNT : 0);
  const debtInterest = Math.round(projectedDebt * DEBT_INTEREST_RATE);
  const feudalStipends = state.stipendsAbolished ? 0 : FEUDAL_STIPEND_COST;

  const totalExpenses = budgetSpend + subsidyCost + debtInterest + feudalStipends;
  const netChange = totalIncome - totalExpenses;

  return {
    landTax,
    silkExportRev,
    railTradeRev,
    bondProceeds,
    totalIncome,
    budgetSpend,
    subsidyCost,
    debtInterest,
    feudalStipends,
    totalExpenses,
    netChange,
  };
}

export function setBudgetAllocation(state: GameState, key: BudgetKey, amount: number): void {
  const clean = clamp(Math.round(amount / 5) * 5, 0, 60);
  state.allocation[key] = clean;
}

export function computeModernizationScore(state: GameState): number {
  const infraAvg = (state.literacy + state.rail + state.shipyards + state.silkQuality) / 4;
  const stabilityBonus = (state.foodStability * 0.35 + (100 - state.unrest) * 0.45);
  const sovBonus = state.sovereignty * 3.2;
  const gdpBonus = state.gdpIndex * 1.1;
  const debtPenalty = state.debt * 1.4;
  return Math.max(0, Math.round(infraAvg * 3.5 + stabilityBonus + sovBonus + gdpBonus - debtPenalty));
}

export function computeGrade(state: GameState): string {
  if (!state.victory) return 'F';
  if (state.score >= 860 && state.sovereignty >= 85 && state.unrest <= 45) return 'S';
  if (state.score >= 740 && state.sovereignty >= 75) return 'A';
  if (state.score >= 610) return 'B';
  return 'C';
}

export function advanceTurn(state: GameState): {
  ledger: LedgerBreakdown;
  deltas: TurnDelta[];
  triggeredEvent: boolean;
} {
  const ledger = computeProjectedLedger(state);
  const deltas: TurnDelta[] = [];

  // 1. Apply Debt & Treasury
  if (state.policies.emergencyBond) {
    state.debt += EMERGENCY_BOND_AMOUNT;
    deltas.push({ label: `Bonds +¥${EMERGENCY_BOND_AMOUNT}M`, positive: true });
  }
  state.treasury += ledger.netChange;

  // Automatic modest debt repayment if treasury is very healthy and player isn't issuing bonds
  if (!state.policies.emergencyBond && state.debt > 0 && state.treasury >= 95) {
    const repay = Math.min(state.debt, 15);
    state.debt -= repay;
    state.treasury -= repay;
    deltas.push({ label: `Debt Paid -¥${repay}M`, positive: true });
  }

  // 2. Pace & Academy Multipliers
  const paceMult = state.policies.reformCompromise ? 0.75 : 1.0;
  const academyMult = state.policies.centralizedAcademies ? 1.35 : 1.0;
  const literacySynergy = 1 + state.literacy / 220;

  // 3. Apply 4 Pillar Gains
  const litGain = Math.round((state.allocation.literacy * 0.42) * academyMult * paceMult);
  const railGain = Math.round((state.allocation.rail * 0.38) * literacySynergy * paceMult);
  const shipGain = Math.round((state.allocation.shipyards * 0.36) * literacySynergy * academyMult * paceMult);
  const silkGain = Math.round((state.allocation.silk * 0.40) * literacySynergy * paceMult);

  state.literacy = clamp(state.literacy + litGain, 0, 100);
  state.rail = clamp(state.rail + railGain, 0, 100);
  state.shipyards = clamp(state.shipyards + shipGain, 0, 100);
  state.silkQuality = clamp(state.silkQuality + silkGain, 0, 100);

  if (litGain > 0) deltas.push({ label: `Literacy +${litGain}%`, positive: true });
  if (railGain > 0) deltas.push({ label: `Rail +${railGain}%`, positive: true });
  if (shipGain > 0) deltas.push({ label: `Shipyards +${shipGain}%`, positive: true });
  if (silkGain > 0) deltas.push({ label: `Silk +${silkGain}%`, positive: true });

  // 4. Food Stability & Unrest Dynamics
  let foodDelta = -4; // urbanizing labor gently pressures rural farms unless subsidized
  if (state.policies.farmSubsidy) {
    foodDelta += 14;
    deltas.push({ label: 'Farm Aid +10% Food', positive: true });
  }
  if (state.rail >= 40) foodDelta += 2; // rail distributes grain faster
  state.foodStability = clamp(state.foodStability + foodDelta, 0, 100);

  // Rapid modernization causes cultural/social disruption
  const totalSpeed = litGain + railGain + shipGain + silkGain;
  let unrestDelta = Math.round(totalSpeed * 0.22);
  if (state.policies.centralizedAcademies) unrestDelta += 5;
  if (state.foodStability < 45) unrestDelta += 9;
  else if (state.foodStability >= 70) unrestDelta -= 4;

  if (state.policies.farmSubsidy) unrestDelta -= 6;
  if (state.policies.reformCompromise) {
    unrestDelta -= 14;
    deltas.push({ label: 'Compromise -14% Unrest', positive: true });
  }

  state.unrest = clamp(state.unrest + unrestDelta, 0, 100);
  if (unrestDelta > 4) {
    deltas.push({ label: `Unrest +${unrestDelta}%`, positive: false });
  }

  // 5. Sovereignty & GDP Index
  let sovDelta = Math.round((shipGain * 0.34 + litGain * 0.22 + railGain * 0.16) * paceMult);
  if (state.debt >= 120) sovDelta -= 4;
  if (state.gunboatPressure > 0) {
    sovDelta -= 2;
    state.gunboatPressure = Math.max(0, state.gunboatPressure - 1);
  }
  if (state.unrest >= 75) sovDelta -= 4;
  state.sovereignty = clamp(state.sovereignty + sovDelta, 0, 100);

  if (sovDelta !== 0) {
    deltas.push({
      label: `Sovereignty ${sovDelta > 0 ? '+' : ''}${sovDelta}%`,
      positive: sovDelta > 0,
    });
  }

  // GDP Index reflects real industrial + educational + export output
  const targetGdp = Math.round(
    90 +
      state.literacy * 1.15 +
      state.rail * 1.25 +
      state.shipyards * 1.2 +
      state.silkQuality * 1.05 +
      state.foodStability * 0.35
  );
  state.gdpIndex = Math.max(80, Math.round(state.gdpIndex * 0.35 + targetGdp * 0.65));

  // Mean-revert global silk market multiplier gently back toward 1.0
  if (state.silkMarketMult < 1.0) {
    state.silkMarketMult = Math.min(1.0, +(state.silkMarketMult + 0.12).toFixed(2));
  } else if (state.silkMarketMult > 1.0) {
    state.silkMarketMult = Math.max(1.0, +(state.silkMarketMult - 0.1).toFixed(2));
  }

  // Reset single-turn policies (Emergency Bond & Reform Compromise are enacted per turn; Farm Subsidy & Academies stay toggled!)
  state.policies.emergencyBond = false;
  state.policies.reformCompromise = false;

  // Advance clock
  state.turn += 1;
  state.year = START_YEAR + (state.turn - 1) * 2;
  state.score = computeModernizationScore(state);

  state.history.push({
    year: state.year,
    turn: state.turn,
    gdpIndex: state.gdpIndex,
    silkExportRev: ledger.silkExportRev,
    sovereignty: state.sovereignty,
    unrest: state.unrest,
    literacy: state.literacy,
  });

  state.lastDeltas = deltas;
  state.lastTurnSummary = `Year ${state.year}: Net Treasury ${ledger.netChange >= 0 ? '+' : ''}¥${ledger.netChange}M • GDP ${state.gdpIndex} • Sovereignty ${state.sovereignty}%.`;

  // 6. Check Early Loss Conditions
  if (state.unrest >= 100) {
    state.screen = 'gameover';
    state.victory = false;
    state.grade = 'F';
    state.endReason =
      'Social Unrest reached 100%, triggering a nationwide uprising that halted modernization. Try using Reform Compromises and Farm Subsidies when unrest climbs!';
    return { ledger, deltas, triggeredEvent: false };
  }

  if (state.sovereignty <= 0) {
    state.screen = 'gameover';
    state.victory = false;
    state.grade = 'F';
    state.endReason =
      'National Sovereignty collapsed under foreign gunboat pressure and unequal treaties. Invest earlier in Shipyards, Literacy, and keep foreign debt manageable.';
    return { ledger, deltas, triggeredEvent: false };
  }

  if (state.treasury < -80 || state.debt >= 220) {
    state.screen = 'gameover';
    state.victory = false;
    state.grade = 'F';
    state.endReason =
      'Sovereign Default! Unchecked deficits and debt interest allowed foreign creditors to seize port customs. Balance Silk Exports and Taxes against spending.';
    return { ledger, deltas, triggeredEvent: false };
  }

  // 7. Check 1898 Completion (After Turn 15 completes -> turn becomes 16 / year 1898)
  if (state.turn > state.maxTurns) {
    state.year = 1898;
    state.screen = 'gameover';
    state.victory = state.sovereignty >= 70;
    state.grade = computeGrade(state);
    state.endReason = state.victory
      ? 'Congratulations! In a single 30-year generation (1868–1898), Japan industrialized, achieved universal schooling, and preserved full National Sovereignty!'
      : `You reached 1898, but National Sovereignty (${state.sovereignty}%) fell short of the 70% threshold needed to end unequal foreign treaties. Try investing more in Shipyards and Literacy!`;
    return { ledger, deltas, triggeredEvent: false };
  }

  // 8. Check Historical Event / Trade Shock
  const evt = getScheduledOrDynamicEvent(state);
  if (evt) {
    state.activeEvent = evt;
    return { ledger, deltas, triggeredEvent: true };
  }

  return { ledger, deltas, triggeredEvent: false };
}
