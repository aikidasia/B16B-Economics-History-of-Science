import { loadState, saveState, deleteState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { SaveData, StageId } from './types';

const SAVE_KEY = 'radiant_nucleus_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedStage: 1,
  completedStages: [],
  bestScore: 0,
  tutorialSeen: false,
};

function isValidStage(val: unknown): val is StageId {
  return val === 1 || val === 2 || val === 3;
}

export async function hydrateSave(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE, completedStages: [] };
  }
  const unlockedStage: StageId = isValidStage(raw.unlockedStage) ? raw.unlockedStage : 1;
  const completedStages: StageId[] = Array.isArray(raw.completedStages)
    ? raw.completedStages.filter(isValidStage)
    : [];
  const bestScore = Number.isFinite(raw.bestScore) && (raw.bestScore as number) >= 0
    ? Math.floor(raw.bestScore as number)
    : 0;
  return {
    schemaVersion: 1,
    unlockedStage,
    completedStages,
    bestScore,
    tutorialSeen: Boolean(raw.tutorialSeen),
  };
}

export async function persistSave(data: SaveData): Promise<void> {
  await saveState(SAVE_KEY, data);
}

export async function resetSave(): Promise<void> {
  await deleteState(SAVE_KEY);
}

export function attachAutoSave(getSnapshot: () => SaveData): () => void {
  return registerAutoSave(
    () => ({ [SAVE_KEY]: getSnapshot() }),
    { intervalMs: 12000 }
  );
}
