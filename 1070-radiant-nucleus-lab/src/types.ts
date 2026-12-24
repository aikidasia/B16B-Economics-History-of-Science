export type GameScreen = 'title' | 'playing' | 'gameover';

export type StageId = 1 | 2 | 3;

export type Stage1Step = 1 | 2 | 3 | 4;

export type ConceptId =
  | 'dissolve'
  | 'settle'
  | 'barium'
  | 'crystallize'
  | 'alpha_scattering'
  | 'xray_triage';

export interface ConceptNote {
  id: ConceptId;
  kicker: string;
  title: string;
  body: string;
  realWorld: string;
}

export interface GlossaryEntry {
  term: string;
  definition: string;
  example: string;
}

export interface PatientCase {
  id: number;
  name: string;
  limb: 'forearm' | 'hand' | 'shin';
  summary: string;
  minKv: number;
  maxKv: number;
  injuryType: 'fracture' | 'shrapnel';
  injuryLabel: string;
  /** Normalized coordinates (0..1) inside the X-ray plate area */
  targetX: number;
  targetY: number;
  targetRadius: number;
  treatmentNote: string;
}

export interface SaveData {
  schemaVersion: number;
  unlockedStage: StageId;
  completedStages: StageId[];
  bestScore: number;
  tutorialSeen: boolean;
}

export interface Stage1State {
  step: Stage1Step;
  oreAdded: number;
  dissolveProgress: number; // 0..100
  settleProgress: number; // 0..100
  bariumAdded: boolean;
  bariumProgress: number; // 0..100
  crystalCycle: number; // 0..3
  crystalPhase: 'heat' | 'cool';
  purity: number; // 0..100
  radiation: number; // 0..100
  leadGear: boolean;
  maxRadiation: number;
  completed: boolean;
}

export interface Stage2State {
  straight: number;
  deflected: number;
  bounceBacks: number;
  continuousBeam: boolean;
  deductionUnlocked: boolean;
  completed: boolean;
}

export interface Stage3State {
  activePatient: number;
  voltageKv: number;
  scannedQuality: 'none' | 'under' | 'clear' | 'over';
  locatedInjury: boolean;
  treated: boolean[];
  overexposures: number;
  completed: boolean;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  stage: StageId;
  score: number;
  lives: number;
  player: {
    leadGear: boolean;
    radiation: number;
    stage1Step: Stage1Step;
    purity: number;
    alphaTotal: number;
    bounceBacks: number;
    patientsTreated: number;
  };
  unlockedStage: StageId;
  completedStages: StageId[];
  tutorialOpen: boolean;
  conceptOpen: boolean;
  glossaryOpen: boolean;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  goToStage(stage: StageId): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
