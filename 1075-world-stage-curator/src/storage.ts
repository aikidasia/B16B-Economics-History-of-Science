import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import type { SaveData } from './types';

const SAVE_KEY = 'world_stage_curator_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  unlockedAct: 1,
  tutorialCompleted: false,
  seenPopups: [],
  discoveredProps: ['blencong', 'shadow_puppet', 'hanamichi', 'noh_mask'],
};

let currentSave: SaveData = structuredClone(DEFAULT_SAVE);

export async function hydrateSaveData(): Promise<SaveData> {
  try {
    const raw = await loadState<Partial<SaveData> | null>(SAVE_KEY, null);
    if (raw && typeof raw === 'object') {
      currentSave = {
        ...structuredClone(DEFAULT_SAVE),
        ...raw,
        highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
        unlockedAct:
          Number.isFinite(raw.unlockedAct) && Number(raw.unlockedAct) >= 1 && Number(raw.unlockedAct) <= 4
            ? Math.floor(Number(raw.unlockedAct))
            : 1,
        tutorialCompleted: Boolean(raw.tutorialCompleted),
        seenPopups: Array.isArray(raw.seenPopups) ? [...raw.seenPopups] : [],
        discoveredProps: Array.isArray(raw.discoveredProps)
          ? [...new Set([...DEFAULT_SAVE.discoveredProps, ...raw.discoveredProps])]
          : [...DEFAULT_SAVE.discoveredProps],
      };
    }
  } catch {
    currentSave = structuredClone(DEFAULT_SAVE);
  }
  return currentSave;
}

export function getSaveData(): SaveData {
  return currentSave;
}

export function markTutorialCompleted(): void {
  if (!currentSave.tutorialCompleted) {
    currentSave.tutorialCompleted = true;
    void persistSaveData();
  }
}

export function markPopupSeen(id: string): void {
  if (!currentSave.seenPopups.includes(id)) {
    currentSave.seenPopups.push(id);
    void persistSaveData();
  }
}

export function hasSeenPopup(id: string): boolean {
  return currentSave.seenPopups.includes(id);
}

export function recordDiscoveredProp(propId: string): void {
  if (!currentSave.discoveredProps.includes(propId)) {
    currentSave.discoveredProps.push(propId);
    void persistSaveData();
  }
}

export function recordProgress(score: number, unlockedAct: number): void {
  let dirty = false;
  if (score > currentSave.highScore) {
    currentSave.highScore = score;
    dirty = true;
  }
  if (unlockedAct > currentSave.unlockedAct && unlockedAct <= 4) {
    currentSave.unlockedAct = unlockedAct;
    dirty = true;
  }
  if (dirty) {
    void persistSaveData();
  }
}

export async function persistSaveData(): Promise<void> {
  try {
    await saveState(SAVE_KEY, currentSave);
  } catch {
    // Graceful no-op if storage unavailable
  }
}

export function initAutoSave(): () => void {
  return registerAutoSave(() => currentSave, { intervalMs: 12000, key: SAVE_KEY });
}
