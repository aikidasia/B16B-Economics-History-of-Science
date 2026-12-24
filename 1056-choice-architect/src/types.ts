export type FoodId = 'fruit' | 'salad' | 'water' | 'cookie' | 'soda' | 'fries';

export interface FoodItemDef {
  id: FoodId;
  name: string;
  textureKey: string;
  healthy: boolean;
  baseAppeal: number; // intrinsic appeal weight
  tag: string;
}

export type LevelMode = 'cafeteria' | 'form' | 'combo';

export interface ConceptEntry {
  id: string;
  term: string;
  kicker: string;
  definition: string;
  realWorldExample: string;
}

export interface FormOptionChoice {
  id: string;
  label: string;
  description: string;
  savingsDelta: number;
  happinessDelta: number;
  freedomPenalty?: number; // >0 if unethical dark pattern (e.g. locking opt-out)
  tag?: string;
}

export interface FormQuestion {
  id: string;
  title: string;
  conceptTag: string;
  choices: FormOptionChoice[];
  defaultChoiceId: string;
}

export interface BadgeDef {
  id: string;
  icon: string;
  name: string;
  description: string;
}

export interface LevelDef {
  id: number;
  title: string;
  subtitle: string;
  mode: LevelMode;
  isTutorial?: boolean;
  toughClient?: boolean;
  clientQuote?: string;
  introConceptId: string;
  goalSummary: string;
  targetNutrition?: number;
  targetSavings?: number;
  targetHappiness?: number;
  // Cafeteria grid config
  gridCols?: number;
  gridRows?: number;
  initialGrid?: FoodId[]; // length = gridCols * gridRows, row-major (row 0 = Eye-Level Front Row)
  // Form config
  formTitle?: string;
  formSubtitle?: string;
  baseSavings?: number;
  baseHappiness?: number;
  questions?: FormQuestion[];
  // Reward
  badge: BadgeDef;
  takeaway: string;
}

export interface SimulationMetrics {
  nutritionRate: number; // 0-100
  savingsRate: number; // 0-100
  clientHappiness: number; // 0-100
  freedomScore: number; // 0-100
  meetsTargets: boolean;
  missingReasons: string[];
}

export interface SaveData {
  schemaVersion: number;
  unlockedLevel: number;
  completedLevels: number[];
  earnedBadges: string[];
  unlockedConcepts: string[];
  bestScore: number;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    lives: number;
    level: number;
    mode: LevelMode;
    nutritionRate: number;
    savingsRate: number;
    clientHappiness: number;
    freedomScore: number;
    meetsTargets: boolean;
    tutorialStep: number;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(levelId?: number): void;
  loadLevel(levelId: number): void;
  dismissModal(): void;
  swapTiles(indexA: number, indexB: number): void;
  selectFormOption(questionId: string, choiceId: string): void;
  submitLevel(): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
