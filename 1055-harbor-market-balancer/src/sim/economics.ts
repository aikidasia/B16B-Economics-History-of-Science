import { EconomicsSnapshot, FactoryMetrics, PolicyState, RoundConfig } from '../types';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

const FACTORY_PROFILES = [
  { name: 'Harbor Cannery', abatementCostFactor: 0.65 },
  { name: 'Bay Textile Mill', abatementCostFactor: 1.0 },
  { name: 'Iron Foundry', abatementCostFactor: 1.45 }
];

/**
 * Pure, deterministic welfare economics model for Harbor Market Balancer.
 * Computes private vs. social optima, Deadweight Loss (DWL), permit trading,
 * town welfare score (0..100), and normalized coordinates for the glowing curve chart.
 */
export function computeEconomics(policy: PolicyState, round: RoundConfig): EconomicsSnapshot {
  const mec = round.externalDamagePerUnit; // Optimal Pigouvian price ($)
  const maxQ = round.baselineDemand;

  // 1. Negative Externality: Factory Smoke (Pigouvian Tax OR Cap-and-Trade)
  // Unregulated private equilibrium Q_priv = maxQ (normalized to 0.84 on chart)
  // Social optimal Q_soc = maxQ - mec * 1.35 (normalized ~0.48..0.56)
  const priceSensitivity = 1.35;
  const qPrivRaw = maxQ;
  const qSocRaw = Math.max(maxQ * 0.35, maxQ - mec * priceSensitivity);

  let effectiveCarbonPrice = 0;
  let qCurRaw = qPrivRaw;
  let permitPrice = 0;

  if (policy.pollutionMode === 'cap' && round.unlockCapTrade) {
    // Cap is % of unregulated baseline
    qCurRaw = (policy.emissionCapPct / 100) * qPrivRaw;
    const reduction = Math.max(0, qPrivRaw - qCurRaw);
    permitPrice = clamp(reduction / priceSensitivity, 0, 55);
    effectiveCarbonPrice = permitPrice;
  } else {
    effectiveCarbonPrice = policy.pigouvianTax;
    qCurRaw = Math.max(maxQ * 0.18, qPrivRaw - effectiveCarbonPrice * priceSensitivity);
  }

  // Per-factory emissions & permit trading (low abatement cost factories cut more and sell permits!)
  const targetRatio = clamp(qCurRaw / qPrivRaw, 0.15, 1.0);
  const factories: FactoryMetrics[] = FACTORY_PROFILES.map((fp) => {
    // Higher abatementCostFactor -> cuts less under uniform price/cap-and-trade
    const reductionShare = (1 - targetRatio) / fp.abatementCostFactor;
    const emissions = clamp(1 - reductionShare, 0.12, 1.0);
    const permitsTraded =
      policy.pollutionMode === 'cap' && round.unlockCapTrade
        ? (emissions - targetRatio) * 10
        : 0;
    return {
      name: fp.name,
      abatementCostFactor: fp.abatementCostFactor,
      emissions,
      permitsTraded
    };
  });

  // Deadweight loss is quadratic in distance from social optimum
  const smokeGap = (qCurRaw - qSocRaw) / (qPrivRaw - qSocRaw); // 1 = unregulated, 0 = optimal, <0 = over-taxed
  const pollutionDwl = clamp(Math.pow(smokeGap, 2), 0, 1.25);

  // Air quality improves as emissions drop (100% at or below optimal)
  const airQuality = clamp(100 - Math.max(0, smokeGap) * 58 - Math.max(0, -smokeGap) * 8, 18, 100);

  // Tax or permit auction revenue
  const taxRevenue = Math.round(effectiveCarbonPrice * (qCurRaw / 28));

  // 2. Public Good: Harbor Lighthouse (Free-Rider Problem)
  let harborSafety = 100;
  let lighthouseDwl = 0;
  let lighthouseCost = 0;
  let lighthouseCur = 1;
  const lighthouseOpt = 1;

  if (round.unlockLighthouse) {
    const fundRatio = policy.lighthouseFunding / 100; // 1.0 = optimal
    lighthouseCur = clamp(fundRatio, 0, 1.2);
    const shortFall = Math.max(0, 1 - fundRatio);
    const overFund = Math.max(0, fundRatio - 1);
    lighthouseDwl = clamp(Math.pow(shortFall, 1.65) + Math.pow(overFund, 2) * 0.8, 0, 1.1);
    harborSafety = clamp(100 - shortFall * 78, 18, 100);
    lighthouseCost = Math.round((policy.lighthouseFunding / 100) * round.lighthouseOptimalCost * 0.62);
  }

  // 3. Positive Externality: Community Health Clinic & Education
  let communityHealth = 100;
  let clinicDwl = 0;
  let clinicCost = 0;
  let clinicQPriv = 0.36;
  let clinicQSoc = 0.78;
  let clinicQCur = 0.78;

  if (round.unlockClinic) {
    const optRebate = round.clinicExternalBenefit;
    const rebateRatio = optRebate > 0 ? policy.clinicRebate / optRebate : 1;
    clinicQCur = clamp(clinicQPriv + (clinicQSoc - clinicQPriv) * rebateRatio, 0.32, 0.96);
    const clinicGap = (clinicQSoc - clinicQCur) / (clinicQSoc - clinicQPriv); // 1 = no subsidy, 0 = optimal
    clinicDwl = clamp(Math.pow(clinicGap, 2), 0, 1.15);
    communityHealth = clamp(100 - Math.max(0, clinicGap) * 54 - Math.max(0, -clinicGap) * 10, 28, 100);
    clinicCost = Math.round(policy.clinicRebate * clinicQCur * 2.2);
  }

  // 4. Combine into overall Town Welfare Score (0..100)
  // Weight active systems evenly so every unlocked market failure matters
  let totalDwl = pollutionDwl;
  let activeSystems = 1;
  if (round.unlockLighthouse) {
    totalDwl += lighthouseDwl;
    activeSystems += 1;
  }
  if (round.unlockClinic) {
    totalDwl += clinicDwl;
    activeSystems += 1;
  }

  const avgDwl = totalDwl / activeSystems;
  // Cap-and-trade efficiency bonus (+3% welfare when cap-and-trade is active and near optimal)
  const capBonus =
    policy.pollutionMode === 'cap' && round.unlockCapTrade && Math.abs(smokeGap) < 0.25 ? 3 : 0;

  const welfareScore = clamp(Math.round(100 - avgDwl * 52 + capBonus), 15, 100);

  // Balance scale fulcrum tilt: + = overproduction/smoke, - = under-provision/over-tax
  let tiltSum = clamp(smokeGap, -1, 1);
  if (round.unlockLighthouse) {
    tiltSum -= clamp(1 - policy.lighthouseFunding / 100, -0.5, 1) * 0.85;
  }
  if (round.unlockClinic) {
    const cGap = (clinicQSoc - clinicQCur) / (clinicQSoc - clinicQPriv);
    tiltSum -= clamp(cGap, -0.5, 1) * 0.75;
  }
  const balanceTilt = clamp(tiltSum / activeSystems, -1, 1);
  const isBalanced = welfareScore >= round.targetWelfare;

  const budgetNet = taxRevenue - lighthouseCost - clinicCost;

  // Normalized 0..1 positions for the Smoke curve chart
  const smokeQPriv = 0.82;
  const smokeQSoc = 0.50;
  const smokeQCur = clamp(smokeQSoc + smokeGap * (smokeQPriv - smokeQSoc), 0.22, 0.88);

  return {
    welfareScore,
    airQuality: Math.round(airQuality),
    harborSafety: Math.round(harborSafety),
    communityHealth: Math.round(communityHealth),
    pollutionDwl,
    lighthouseDwl,
    clinicDwl,
    balanceTilt,
    isBalanced,
    taxRevenue,
    lighthouseCost,
    clinicCost,
    budgetNet,
    permitPrice: Math.round(permitPrice),
    effectiveCarbonPrice: Math.round(effectiveCarbonPrice),
    factories,
    smokeQPriv,
    smokeQCur,
    smokeQSoc,
    clinicQPriv,
    clinicQCur,
    clinicQSoc,
    lighthouseCur,
    lighthouseOpt
  };
}
