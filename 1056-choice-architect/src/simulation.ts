import { FOOD_ITEMS } from './data/levels';
import type { FoodId, LevelDef, SimulationMetrics } from './types';

const ROW_MULTIPLIERS = [4.2, 1.15, 0.55];

export function computeCafeteriaNutrition(
  grid: FoodId[],
  cols: number,
  rows: number
): number {
  if (!grid.length || cols <= 0 || rows <= 0) return 0;

  let healthyWeight = 0;
  let treatWeight = 0;
  let eyeLevelHealthyCount = 0;

  for (let i = 0; i < grid.length; i++) {
    const r = Math.floor(i / cols);
    const c = i % cols;
    const item = FOOD_ITEMS[grid[i]];
    if (!item) continue;

    const rowMult = ROW_MULTIPLIERS[Math.min(r, ROW_MULTIPLIERS.length - 1)];
    // Slight entrance bonus for first column on Eye-Level row
    const colBonus = r === 0 && c === 0 ? 1.12 : 1.0;
    const weight = item.baseAppeal * rowMult * colBonus;

    if (item.healthy) {
      healthyWeight += weight;
      if (r === 0) eyeLevelHealthyCount++;
    } else {
      treatWeight += weight;
    }
  }

  const total = healthyWeight + treatWeight;
  if (total <= 0) return 0;

  const ratio = healthyWeight / total;
  // Synergy bonus when the entire Eye-Level Front Row showcases healthy items
  const allEyeLevelHealthy = eyeLevelHealthyCount === cols ? 9 : eyeLevelHealthyCount * 1.5;
  const raw = 18 + ratio * 72 + allEyeLevelHealthy;
  return Math.round(Math.max(10, Math.min(96, raw)));
}

export function evaluateLevel(
  level: LevelDef,
  grid: FoodId[],
  formSelections: Record<string, string>
): SimulationMetrics {
  let nutritionRate = 0;
  let savingsRate = level.baseSavings ?? 0;
  let clientHappiness = level.baseHappiness ?? 85;
  let freedomScore = 100;

  if (level.mode === 'cafeteria' || level.mode === 'combo') {
    nutritionRate = computeCafeteriaNutrition(
      grid,
      level.gridCols ?? 3,
      level.gridRows ?? 3
    );
  }

  if ((level.mode === 'form' || level.mode === 'combo') && level.questions) {
    for (const q of level.questions) {
      const selectedId = formSelections[q.id] ?? q.defaultChoiceId;
      const choice = q.choices.find((c) => c.id === selectedId) ?? q.choices[0];
      if (!choice) continue;
      savingsRate += choice.savingsDelta;
      clientHappiness += choice.happinessDelta;
      if (choice.freedomPenalty) {
        freedomScore -= choice.freedomPenalty;
      }
    }
  }

  savingsRate = Math.round(Math.max(5, Math.min(98, savingsRate)));
  clientHappiness = Math.round(Math.max(10, Math.min(100, clientHappiness)));
  freedomScore = Math.round(Math.max(0, Math.min(100, freedomScore)));

  const missingReasons: string[] = [];
  if (freedomScore < 100) {
    missingReasons.push('Keep 100% Freedom of Choice (avoid locked/mandatory rules!)');
  }
  if (level.targetNutrition !== undefined && nutritionRate < level.targetNutrition) {
    missingReasons.push(`Reach ${level.targetNutrition}% Healthy Rate (now ${nutritionRate}%)`);
  }
  if (level.targetSavings !== undefined && savingsRate < level.targetSavings) {
    missingReasons.push(`Reach ${level.targetSavings}% Savings Rate (now ${savingsRate}%)`);
  }
  if (level.targetHappiness !== undefined && clientHappiness < level.targetHappiness) {
    missingReasons.push(`Reach ${level.targetHappiness}% Client Happiness (now ${clientHappiness}%)`);
  }

  return {
    nutritionRate,
    savingsRate,
    clientHappiness,
    freedomScore,
    meetsTargets: missingReasons.length === 0,
    missingReasons,
  };
}
