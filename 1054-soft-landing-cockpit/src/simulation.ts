import { COMPROMISE_DEALS, SHOCK_EVENTS } from './data';
import { EconomyState, EvaluationResult, QuarterSnapshot, ShockEvent } from './types';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

export function createInitialState(bestScore = 0): EconomyState {
  const opening = SHOCK_EVENTS[1];
  const initialSnapshot: QuarterSnapshot = {
    quarter: 1,
    inflation: 4.6,
    unemployment: 4.2,
    satisfaction: 68,
    debtGdp: 62.0,
    interestRate: 3.5,
    taxRate: 25,
    infraSpending: 200,
    adShift: 0.65,
    srasShift: 0.0,
    shockTitle: opening.title,
  };

  return {
    screen: 'title',
    quarter: 1,
    maxQuarters: 12,
    inflation: 4.6,
    prevInflation: 3.2,
    unemployment: 4.2,
    prevUnemployment: 4.3,
    satisfaction: 68,
    prevSatisfaction: 72,
    debtGdp: 62.0,
    prevDebtGdp: 61.6,

    interestRate: 3.5,
    taxRate: 25,
    infraSpending: 200,

    adShift: 0.65,
    srasShift: 0.0,
    pendingFiscalImpulse: 0,
    pendingRateLag: 0,

    highInflationStreak: 1,
    frozenLever: 'none',
    freezeQuartersLeft: 0,
    shufflesTriggered: 0,
    compromisesMade: 0,

    activeShockId: opening.id,
    activeTickerBadge: opening.badge,
    activeTickerSeverity: opening.severity,
    activeTickerText: opening.tickerText,
    seenConcepts: [],
    tutorialActive: false,
    tutorialStep: 0,

    history: [initialSnapshot],
    score: 65,
    bestScore,
    paused: false,
  };
}

/**
 * Computes the immediate fiscal stance impulse from current Tax Rate and Infrastructure Spending.
 * Positive = expansionary (shifts AD right, increases debt).
 * Negative = contractionary (shifts AD left, lowers deficit).
 */
export function computeFiscalImpulse(taxRate: number, infraSpending: number): number {
  const taxComponent = (25 - taxRate) * 0.045;       // 1% tax cut => +0.045 AD impulse
  const spendComponent = (infraSpending - 200) * 0.0042; // +$100B => +0.42 AD impulse
  return taxComponent + spendComponent;
}

/**
 * Computes monetary stance impulse from Policy Interest Rate.
 * Neutral real rate is ~3.0%. Above 3.0% cools AD; below 3.0% stimulates AD.
 */
export function computeMonetaryImpulse(interestRate: number): number {
  return (3.0 - interestRate) * 0.24;
}

/**
 * Live preview of where AD will shift next quarter given the player's current dial settings.
 */
export function computeProjectedAD(state: EconomyState): number {
  const monetaryNow = computeMonetaryImpulse(state.interestRate) * 0.72 + state.pendingRateLag;
  const fiscalImmediate = computeFiscalImpulse(state.taxRate, state.infraSpending) * 0.28;
  const fiscalArriving = state.pendingFiscalImpulse;
  const meanRevert = -state.adShift * 0.22;
  return clamp(state.adShift + meanRevert + monetaryNow + fiscalImmediate + fiscalArriving, -2.2, 2.2);
}

/**
 * Balance scale target tilt in radians:
 * Positive (+right): Inflation / overheating dominates
 * Negative (-left): Unemployment / recession dominates
 * Near 0: Soft Landing balance!
 */
export function computeBalanceTilt(state: EconomyState): number {
  const inflationPressure = Math.max(0, state.inflation - 2.2) * 0.115 - Math.max(0, 1.4 - state.inflation) * 0.06;
  const recessionPressure = Math.max(0, state.unemployment - 4.6) * 0.135;
  const rawTilt = inflationPressure - recessionPressure;
  return clamp(rawTilt, -0.36, 0.36);
}

export function getBalanceStatusLabel(state: EconomyState): { label: string; tone: 'good' | 'warn' | 'bad' } {
  const infOk = state.inflation >= 1.3 && state.inflation <= 3.0;
  const unempOk = state.unemployment >= 3.5 && state.unemployment <= 5.5;
  if (infOk && unempOk) {
    return { label: 'Soft Landing Zone', tone: 'good' };
  }
  if (state.inflation > 3.6 && state.unemployment > 5.8) {
    return { label: 'Stagflation Risk', tone: 'bad' };
  }
  if (state.inflation > 3.0) {
    return { label: 'Overheating', tone: state.inflation >= 4.2 ? 'bad' : 'warn' };
  }
  if (state.unemployment > 5.5) {
    return { label: 'Recession Risk', tone: state.unemployment >= 6.8 ? 'bad' : 'warn' };
  }
  return { label: 'Cooling Slightly', tone: 'warn' };
}

export interface AdvanceResult {
  newShock: ShockEvent | null;
  shuffleTriggered: boolean;
  shuffleTarget: 'fiscal' | 'monetary' | null;
  finished: boolean;
}

export function advanceQuarter(state: EconomyState): AdvanceResult {
  if (state.screen !== 'playing') {
    return { newShock: null, shuffleTriggered: false, shuffleTarget: null, finished: false };
  }

  state.prevInflation = state.inflation;
  state.prevUnemployment = state.unemployment;
  state.prevSatisfaction = state.satisfaction;
  state.prevDebtGdp = state.debtGdp;

  const nextQuarter = state.quarter + 1;
  const shock: ShockEvent | null = SHOCK_EVENTS[nextQuarter] ?? null;

  // 1. Policy impulses (Monetary fast: 72% now + 28% next; Fiscal lagged: 28% now + 72% next)
  const monTotal = computeMonetaryImpulse(state.interestRate);
  const monNow = monTotal * 0.72 + state.pendingRateLag;
  const nextRateLag = monTotal * 0.28;

  const fiscTotal = computeFiscalImpulse(state.taxRate, state.infraSpending);
  const fiscNow = fiscTotal * 0.28 + state.pendingFiscalImpulse;
  const nextFiscalLag = fiscTotal * 0.72;

  // 2. Shift Aggregate Demand (AD) & Short-Run Aggregate Supply (SRAS)
  const adNaturalDecay = -state.adShift * 0.22;
  const srasNaturalHeal = -state.srasShift * 0.14;
  const shockAd = shock ? shock.adDelta : 0;
  const shockSras = shock ? shock.srasDelta : 0;

  state.adShift = clamp(state.adShift + adNaturalDecay + monNow + fiscNow + shockAd, -2.2, 2.2);
  state.srasShift = clamp(state.srasShift + srasNaturalHeal + shockSras, -1.8, 1.4);
  state.pendingFiscalImpulse = nextFiscalLag;
  state.pendingRateLag = nextRateLag;

  // 3. Derive equilibrium Inflation & Unemployment
  // Target inflation = 2.0%; AD > 0 pushes inflation up, SRAS < 0 (oil shock) pushes inflation up
  const targetInf = 2.0 + state.adShift * 1.85 - state.srasShift * 1.45;
  const shockInfPulse = shock ? shock.inflationPulse * 0.45 : 0;
  state.inflation = round1(clamp(state.inflation * 0.46 + targetInf * 0.54 + shockInfPulse, -0.5, 11.5));

  // Target unemployment = 4.4%; AD > 0 lowers unemployment, SRAS < 0 raises unemployment
  const targetUnemp = 4.4 - state.adShift * 1.45 - state.srasShift * 1.15;
  const shockUnempPulse = shock ? shock.unemploymentPulse * 0.45 : 0;
  state.unemployment = round1(clamp(state.unemployment * 0.48 + targetUnemp * 0.52 + shockUnempPulse, 2.2, 12.5));

  // 4. National Debt (% of GDP)
  // Higher spending & lower taxes widen the quarterly deficit; higher interest rates add mild debt service
  const primaryDeficit = (state.infraSpending - 200) * 0.011 + (25 - state.taxRate) * 0.14;
  const debtService = Math.max(0, state.interestRate - 3.0) * 0.12;
  const growthRelief = state.unemployment < 4.8 ? -0.25 : 0.2;
  state.debtGdp = round1(clamp(state.debtGdp + primaryDeficit + debtService + growthRelief, 35, 130));

  // 5. Public Satisfaction (0-100%)
  const infPain = Math.max(0, state.inflation - 3.0) * 3.8 + Math.max(0, 0.8 - state.inflation) * 2.5;
  const unempPain = Math.max(0, state.unemployment - 5.2) * 4.5;
  const debtPain = Math.max(0, state.debtGdp - 85) * 0.4;
  const softBonus =
    state.inflation >= 1.3 && state.inflation <= 3.0 && state.unemployment >= 3.5 && state.unemployment <= 5.5
      ? 6.5
      : 1.5;
  state.satisfaction = Math.round(clamp(state.satisfaction + softBonus - infPain - unempPain - debtPain, 10, 100));

  // 6. Track high inflation streak & handle Cabinet Shuffle freeze countdown
  if (state.inflation >= 4.7) {
    state.highInflationStreak += 1;
  } else {
    state.highInflationStreak = 0;
  }

  let shuffleTriggered = false;
  let shuffleTarget: 'fiscal' | 'monetary' | null = null;

  if (state.freezeQuartersLeft > 0) {
    state.freezeQuartersLeft -= 1;
    if (state.freezeQuartersLeft <= 0) {
      state.frozenLever = 'none';
    }
  } else if (nextQuarter <= state.maxQuarters && (state.satisfaction < 45 || state.highInflationStreak >= 2)) {
    // Trigger Cabinet Shuffle freeze!
    shuffleTarget = state.highInflationStreak >= 2 && state.shufflesTriggered % 2 === 1 ? 'monetary' : 'fiscal';
    state.frozenLever = shuffleTarget;
    state.freezeQuartersLeft = 2;
    state.shufflesTriggered += 1;
    state.highInflationStreak = 0;
    shuffleTriggered = true;
  }

  // 7. Update quarter & ticker
  state.quarter = nextQuarter;
  if (shock) {
    state.activeShockId = shock.id;
    state.activeTickerBadge = shock.badge;
    state.activeTickerSeverity = shock.severity;
    state.activeTickerText = shock.tickerText;
  } else {
    const status = getBalanceStatusLabel(state);
    state.activeShockId = 'steady';
    state.activeTickerBadge = status.tone === 'good' ? 'ON TARGET' : status.tone === 'bad' ? 'WARNING' : 'WATCH';
    state.activeTickerSeverity = status.tone === 'good' ? 'calm' : status.tone === 'bad' ? 'alert' : 'warn';
    state.activeTickerText =
      status.tone === 'good'
        ? `Q${state.quarter}: Economy inside the Soft Landing zone! Stay steady and watch policy lags.`
        : state.inflation > 3.5
          ? `Q${state.quarter}: Inflation at ${state.inflation.toFixed(1)}% is squeezing family budgets—cool demand carefully.`
          : state.unemployment > 5.5
            ? `Q${state.quarter}: Unemployment rose to ${state.unemployment.toFixed(1)}%—consider supporting jobs and demand.`
            : `Q${state.quarter}: Markets adjusting to recent policy shifts. Coordinate Fiscal & Monetary levers.`;
  }

  // 8. Record snapshot & running score
  state.history.push({
    quarter: state.quarter,
    inflation: state.inflation,
    unemployment: state.unemployment,
    satisfaction: state.satisfaction,
    debtGdp: state.debtGdp,
    interestRate: state.interestRate,
    taxRate: state.taxRate,
    infraSpending: state.infraSpending,
    adShift: state.adShift,
    srasShift: state.srasShift,
    shockTitle: shock ? shock.title : 'Policy Adjustment',
  });

  state.score = computeRunningScore(state);

  const finished = state.quarter >= state.maxQuarters;
  if (finished) {
    state.screen = 'gameover';
    if (state.score > state.bestScore) {
      state.bestScore = state.score;
    }
  }

  return {
    newShock: shock,
    shuffleTriggered,
    shuffleTarget,
    finished,
  };
}

export function applyCompromise(state: EconomyState, dealId: string): boolean {
  const deal = COMPROMISE_DEALS.find((d) => d.id === dealId);
  if (!deal || state.frozenLever === 'none') return false;

  state.frozenLever = 'none';
  state.freezeQuartersLeft = 0;
  state.compromisesMade += 1;
  state.debtGdp = round1(clamp(state.debtGdp + deal.debtDelta, 35, 130));
  state.satisfaction = Math.round(clamp(state.satisfaction + deal.satisfactionDelta, 10, 100));
  state.inflation = round1(clamp(state.inflation + deal.inflationDelta, -0.5, 11.5));
  state.activeTickerBadge = 'COMPROMISE';
  state.activeTickerSeverity = 'calm';
  state.activeTickerText = `${deal.title} signed! Policy levers unlocked immediately.`;
  return true;
}

export function computeRunningScore(state: EconomyState): number {
  if (state.history.length === 0) return 0;
  let total = 0;
  for (const snap of state.history) {
    const infErr = Math.abs(snap.inflation - 2.0);
    const unempErr = Math.abs(snap.unemployment - 4.5);
    const qScore = Math.max(0, 100 - infErr * 15 - unempErr * 14);
    total += qScore;
  }
  const avgCore = total / state.history.length;
  const satBonus = (state.satisfaction - 50) * 0.25;
  const debtPenalty = Math.max(0, state.debtGdp - 80) * 0.55;
  return Math.round(clamp(avgCore + satBonus - debtPenalty, 0, 100));
}

export function evaluateFinalOutcome(state: EconomyState): EvaluationResult {
  const score = computeRunningScore(state);
  const avgInflation = round1(
    state.history.reduce((acc, s) => acc + s.inflation, 0) / Math.max(1, state.history.length),
  );
  const avgUnemployment = round1(
    state.history.reduce((acc, s) => acc + s.unemployment, 0) / Math.max(1, state.history.length),
  );

  const finalInf = state.inflation;
  const finalUnemp = state.unemployment;

  let outcomeTitle = 'Near Soft Landing';
  let summary = '';

  if (finalInf >= 1.2 && finalInf <= 3.1 && finalUnemp >= 3.4 && finalUnemp <= 5.6 && state.satisfaction >= 52) {
    outcomeTitle = 'Soft Landing Achieved!';
    summary = `Masterful stewardship! You landed Quarter 12 with ${finalInf.toFixed(1)}% inflation and ${finalUnemp.toFixed(1)}% unemployment while keeping public trust at ${state.satisfaction}%.`;
  } else if (finalInf > 3.8 && finalUnemp > 5.8) {
    outcomeTitle = 'Stagflation Trap';
    summary = `Both prices (${finalInf.toFixed(1)}%) and joblessness (${finalUnemp.toFixed(1)}%) remained elevated after the supply shock. Balancing supply shocks requires steady, coordinated nudges.`;
  } else if (finalInf > 3.6) {
    outcomeTitle = 'Overheated Economy';
    summary = `Employment stayed strong, but inflation finished high at ${finalInf.toFixed(1)}%. Earlier interest-rate hikes or tighter budgets could have cooled demand sooner.`;
  } else if (finalUnemp > 5.8) {
    outcomeTitle = 'Recession Landing';
    summary = `You tamed inflation (${finalInf.toFixed(1)}%), but unemployment climbed to ${finalUnemp.toFixed(1)}%. Easing interest rates earlier or adding targeted infrastructure stimulus would have protected more jobs.`;
  } else {
    outcomeTitle = 'Bumpy Landing — Almost There';
    summary = `You steered through major demand and oil shocks to finish at ${finalInf.toFixed(1)}% inflation and ${finalUnemp.toFixed(1)}% unemployment. Fine-tuning policy lags can push you into a textbook Soft Landing!`;
  }

  let grade: EvaluationResult['grade'] = 'D';
  if (score >= 90) grade = 'S';
  else if (score >= 80) grade = 'A';
  else if (score >= 68) grade = 'B';
  else if (score >= 55) grade = 'C';

  const debtNote =
    state.debtGdp > 82
      ? `National Debt climbed to ${state.debtGdp.toFixed(1)}% of GDP—leaning slightly more on Monetary interest rates during booms saves fiscal room for recessions.`
      : `You kept National Debt disciplined at ${state.debtGdp.toFixed(1)}% of GDP while coordinating Parliament's budget with the Central Bank's rate dial.`;

  const shuffleNote =
    state.shufflesTriggered > 0
      ? ` You navigated ${state.shufflesTriggered} Cabinet Shuffle(s) and signed ${state.compromisesMade} Bipartisan Compromise(s).`
      : ' You kept Public Satisfaction steady enough to avoid any Cabinet Shuffle freezes!';

  return {
    score,
    grade,
    outcomeTitle,
    summary,
    coordinationLesson: debtNote + shuffleNote,
    avgInflation,
    avgUnemployment,
    finalDebt: state.debtGdp,
    finalSatisfaction: state.satisfaction,
  };
}
