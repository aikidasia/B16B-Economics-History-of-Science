export type ExperimentId = 'photoelectric' | 'brownian' | 'relativity' | 'mass_energy';

export type SubScreen = 'title' | 'workbench' | 'experiment' | 'victory';

export interface VocabItem {
  term: string;
  definition: string;
}

export interface DialogueCard {
  id: string;
  speaker: string;
  title: string;
  body: string;
  vocab: VocabItem[];
  actionLabel: string;
  stepHint?: string;
}

export interface PaperMeta {
  id: ExperimentId;
  roman: string;
  shortTitle: string;
  fullTitle: string;
  subtitle: string;
  formula: string;
  introCard: DialogueCard;
  completionSummary: string;
}

export interface SaveData {
  schemaVersion: number;
  completed: Record<ExperimentId, boolean>;
  tutorialDone: boolean;
  score: number;
}

export interface DeskToolsState {
  watchActive: boolean;
  compassActive: boolean;
  watchTimeSec: number;
  lastTickSecond: number;
}

export interface ExperimentContext {
  width: number;
  height: number;
  boardRect: { x: number; y: number; w: number; h: number };
  tools: DeskToolsState;
  playSfx: (name: SfxName, opts?: { rate?: number; volume?: number }) => void;
  showDialogue: (card: DialogueCard, onDone?: () => void) => void;
  onObjectiveChange: () => void;
  onComplete: () => void;
  assets: LoadedAssets;
}

export interface ObjectiveStep {
  label: string;
  done: boolean;
}

export interface ExperimentModule {
  id: ExperimentId;
  enter(ctx: ExperimentContext, dockEl: HTMLElement): void;
  leave(): void;
  update(dt: number, ctx: ExperimentContext): void;
  render(g: CanvasRenderingContext2D, ctx: ExperimentContext): void;
  onPointerDown(x: number, y: number, ctx: ExperimentContext): void;
  onPointerMove(x: number, y: number, ctx: ExperimentContext): void;
  onPointerUp(): void;
  getObjectives(): ObjectiveStep[];
  isComplete(): boolean;
  getDebugState(): Record<string, unknown>;
}

export type SfxName =
  | 'tick'
  | 'chalk'
  | 'photon_red'
  | 'photon_blue'
  | 'stamp'
  | 'complete'
  | 'click';

export interface LoadedAssets {
  bgOffice: HTMLImageElement | null;
  clerkPortrait: HTMLImageElement | null;
  pocketWatch: HTMLImageElement | null;
  brassCompass: HTMLImageElement | null;
  waxStamp: HTMLImageElement | null;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    subScreen: SubScreen;
    score: number;
    lives: number;
    completedCount: number;
    completed: Record<ExperimentId, boolean>;
    activeExperiment: ExperimentId | null;
    tutorialStep: number;
    dialogueOpen: boolean;
    stampOpen: boolean;
    watchActive: boolean;
    compassActive: boolean;
    player: { name: string; x: number; y: number };
    experimentDebug?: Record<string, unknown>;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startExperiment(id: ExperimentId): void;
  returnToWorkbench(): void;
  dismissModal(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
