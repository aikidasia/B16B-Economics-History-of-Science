export type GameScreen = 'title' | 'playing' | 'nomenclature' | 'gameover';

export type ExperimentStep =
  | 'place_jar'
  | 'weigh_initial'
  | 'ignite'
  | 'verify_sealed'
  | 'unseal_jar'
  | 'weigh_oxide'
  | 'complete_exp';

export interface ExperimentDef {
  id: string;
  index: number;
  title: string;
  metalName: string;
  alchemicalProduct: string;
  modernProduct: string;
  sampleMassMg: number;
  jarAndAirMassMg: number;
  oxygenGainedMg: number;
  metalColor: number;
  metalHighlight: number;
  oxideColor: number;
  oxideHighlight: number;
  flameColor: number;
  metalShape: 'droplets' | 'granules' | 'chunks' | 'filings';
  shortIntro: string;
  combustionNote: string;
  takeaway: string;
}

export interface ConceptGuide {
  id: string;
  tag: string;
  title: string;
  body: string;
  callout: string;
}

export interface NomenclaturePair {
  id: string;
  alchemical: string;
  modern: string;
  formula: string;
  definition: string;
}

export interface NomenclaturePuzzleDef {
  id: string;
  title: string;
  afterExperimentIndex: number;
  pairs: NomenclaturePair[];
}

export interface JournalExperimentRecord {
  experimentId: string;
  title: string;
  metalName: string;
  modernProduct: string;
  initialSealedMg: number;
  postCombustionSealedMg: number;
  initialMetalMg: number;
  finalOxideMg: number;
  oxygenGainedMg: number;
  takeaway: string;
}

export interface SaveData {
  schemaVersion: number;
  score: number;
  currentExperimentIndex: number;
  completedExperiments: JournalExperimentRecord[];
  unlockedNomenclatureIds: string[];
  seenConceptIds: string[];
  completedPuzzleIds: string[];
}

export interface ScaleVisualState {
  experiment: ExperimentDef;
  step: ExperimentStep;
  jarPlaced: boolean;
  jarSealed: boolean;
  isCombusting: boolean;
  combustionProgress: number; // 0..1
  combusted: boolean;
  leftMassMg: number;
  rightMassMg: number;
  weightsOnRightPan: number[];
  isBalanced: boolean;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  experimentIndex: number;
  step: ExperimentStep;
  leftMassMg: number;
  rightMassMg: number;
  isBalanced: boolean;
  completedCount: number;
  unlockedNomenclatureCount: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
