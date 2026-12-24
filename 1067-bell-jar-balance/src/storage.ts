import { deleteState, loadState, saveState } from '@pillowfort/web-kit/platform';
import type { SaveData } from './types';

const SAVE_KEY = 'bell_jar_balance_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  score: 0,
  currentExperimentIndex: 0,
  completedExperiments: [],
  unlockedNomenclatureIds: [],
  seenConceptIds: [],
  completedPuzzleIds: [],
};

export async function loadLabSave(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData> | null>(SAVE_KEY, null);
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  return {
    schemaVersion: 1,
    score: Number.isFinite(raw.score) ? (raw.score as number) : 0,
    currentExperimentIndex:
      Number.isFinite(raw.currentExperimentIndex) && (raw.currentExperimentIndex as number) >= 0
        ? Math.min(3, raw.currentExperimentIndex as number)
        : 0,
    completedExperiments: Array.isArray(raw.completedExperiments) ? raw.completedExperiments : [],
    unlockedNomenclatureIds: Array.isArray(raw.unlockedNomenclatureIds)
      ? raw.unlockedNomenclatureIds
      : [],
    seenConceptIds: Array.isArray(raw.seenConceptIds) ? raw.seenConceptIds : [],
    completedPuzzleIds: Array.isArray(raw.completedPuzzleIds) ? raw.completedPuzzleIds : [],
  };
}

export async function saveLabState(data: SaveData): Promise<void> {
  await saveState(SAVE_KEY, data);
}

export async function clearLabSave(): Promise<void> {
  await deleteState(SAVE_KEY);
}
