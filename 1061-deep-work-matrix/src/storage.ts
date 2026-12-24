import { loadState, saveState } from '@pillowfort/web-kit/platform';
import type { SaveProfile } from './types';

const PROFILE_KEY = 'deep_work_matrix_profile';

export const DEFAULT_PROFILE: SaveProfile = {
  schemaVersion: 1,
  bestScore: 0,
  weeksShipped: 0,
  tutorialCompleted: false,
};

export async function loadProfile(): Promise<SaveProfile> {
  const raw = await loadState<Partial<SaveProfile> | null>(PROFILE_KEY, null);
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_PROFILE };
  }
  return {
    schemaVersion: 1,
    bestScore: Number.isFinite(raw.bestScore) ? Number(raw.bestScore) : 0,
    weeksShipped: Number.isFinite(raw.weeksShipped) ? Number(raw.weeksShipped) : 0,
    tutorialCompleted: Boolean(raw.tutorialCompleted),
  };
}

export async function saveProfile(profile: SaveProfile): Promise<void> {
  await saveState(PROFILE_KEY, {
    schemaVersion: 1,
    bestScore: Math.max(0, Math.round(profile.bestScore)),
    weeksShipped: Math.max(0, Math.round(profile.weeksShipped)),
    tutorialCompleted: Boolean(profile.tutorialCompleted),
  });
}
