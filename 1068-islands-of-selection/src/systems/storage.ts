import { loadState, saveState, deleteState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { SaveState } from '../types';

const SAVE_KEY = 'islands_selection_run_v1';
const HIGH_SCORE_KEY = 'islands_selection_high_score';

export function createDefaultSave(): SaveState {
  return {
    schemaVersion: 1,
    expedition: 'galapagos',
    season: 'wet',
    generation: 1,
    score: 0,
    highScore: 0,
    unlockedConcepts: [],
    generationHistory: [],
    galapagosCompleted: false,
    malayCompleted: false,
    wallaceLinePlotted: false,
    observedSpeciesIds: [],
    tutorialStep: 0,
    tutorialHidden: false,
  };
}

export async function loadExpeditionSave(): Promise<{ hasSave: boolean; state: SaveState }> {
  const defaults = createDefaultSave();
  const [raw, highScore] = await Promise.all([
    loadState<Partial<SaveState> | null>(SAVE_KEY, null),
    loadState<number>(HIGH_SCORE_KEY, 0),
  ]);

  if (!raw || typeof raw !== 'object') {
    return {
      hasSave: false,
      state: { ...defaults, highScore: Number.isFinite(highScore) ? highScore : 0 },
    };
  }

  const hydrated: SaveState = {
    ...defaults,
    ...raw,
    score: Number.isFinite(raw.score) ? (raw.score as number) : 0,
    highScore: Math.max(
      Number.isFinite(highScore) ? highScore : 0,
      Number.isFinite(raw.highScore) ? (raw.highScore as number) : 0,
    ),
    generation: Number.isFinite(raw.generation) ? Math.max(1, Math.min(3, raw.generation as number)) : 1,
    tutorialStep: Number.isFinite(raw.tutorialStep) ? (raw.tutorialStep as number) : 0,
    unlockedConcepts: Array.isArray(raw.unlockedConcepts) ? raw.unlockedConcepts : [],
    generationHistory: Array.isArray(raw.generationHistory) ? raw.generationHistory : [],
    observedSpeciesIds: Array.isArray(raw.observedSpeciesIds) ? raw.observedSpeciesIds : [],
  };

  const hasProgress =
    hydrated.score > 0 ||
    hydrated.generation > 1 ||
    hydrated.expedition === 'malay' ||
    hydrated.observedSpeciesIds.length > 0;

  return { hasSave: hasProgress, state: hydrated };
}

export async function persistExpeditionSave(state: SaveState): Promise<void> {
  const best = Math.max(state.highScore, state.score);
  state.highScore = best;
  await Promise.all([
    saveState(SAVE_KEY, state),
    saveState(HIGH_SCORE_KEY, best),
  ]);
}

export async function clearActiveRunSave(): Promise<void> {
  await deleteState(SAVE_KEY);
}

export function bindExpeditionAutoSave(getSnapshot: () => SaveState): () => void {
  return registerAutoSave(
    () => {
      const snap = getSnapshot();
      return {
        [SAVE_KEY]: snap,
        [HIGH_SCORE_KEY]: Math.max(snap.highScore, snap.score),
      };
    },
    { intervalMs: 12000 },
  );
}
