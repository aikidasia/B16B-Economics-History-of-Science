import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import type { DiscoveryId, SaveData } from './types';

const SAVE_KEY = 'ugf_progress_v1';
const VALID_DISCOVERIES = new Set<DiscoveryId>([
  'suborbital',
  'circular',
  'elliptical',
  'escape',
  'prism',
]);

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  score: 0,
  discoveries: [],
  tutorialSkipped: false,
  shotsFired: 0,
  windEnabled: true,
};

export async function loadProgress(): Promise<SaveData> {
  try {
    const raw = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
    if (!raw || typeof raw !== 'object') {
      return { ...DEFAULT_SAVE, discoveries: [] };
    }
    const discoveries = Array.isArray(raw.discoveries)
      ? raw.discoveries.filter((d): d is DiscoveryId => VALID_DISCOVERIES.has(d as DiscoveryId))
      : [];
    return {
      schemaVersion: 1,
      score: Number.isFinite(raw.score) ? Math.max(0, Number(raw.score)) : 0,
      discoveries: Array.from(new Set(discoveries)),
      tutorialSkipped: Boolean(raw.tutorialSkipped),
      shotsFired: Number.isFinite(raw.shotsFired) ? Math.max(0, Number(raw.shotsFired)) : 0,
      windEnabled: typeof raw.windEnabled === 'boolean' ? raw.windEnabled : true,
    };
  } catch {
    return { ...DEFAULT_SAVE, discoveries: [] };
  }
}

export async function persistProgress(data: SaveData): Promise<void> {
  try {
    await saveState(SAVE_KEY, data);
  } catch {
    // Non-fatal in sandboxed previews
  }
}

export function bindAutoSave(getSnapshot: () => SaveData): () => void {
  try {
    return registerAutoSave(() => ({ [SAVE_KEY]: getSnapshot() }), {
      intervalMs: 12000,
    });
  } catch {
    return () => {};
  }
}
