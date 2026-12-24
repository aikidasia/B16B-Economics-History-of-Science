export type ScreenState = 'title' | 'playing' | 'gameover';

export interface GlossaryEntry {
  term: string;
  shortName: string;
  plainDefinition: string;
  example: string;
}

export interface PriorityCard {
  id: string;
  title: string;
  hint: string;
  description: string;
}

export interface QuestionCard {
  id: string;
  label: string;
  text: string;
  kind: 'curiosity' | 'haggle';
  trustDelta: number;
  reply: string;
  unlocksPriorityId?: string;
  unlocksTermId?: string;
}

export interface DealTerm {
  id: string;
  name: string;
  description: string;
  unlockedByDefault?: boolean;
  unlockedByHint?: string;
  playerValue: number;
  counterpartValue: number;
  isValueTrade?: boolean;
}

export interface ScenarioConfig {
  id: string;
  index: number;
  title: string;
  shortTitle: string;
  maxTurns: number;
  playerBatnaTitle: string;
  playerBatnaScore: number;
  counterpartName: string;
  counterpartRole: string;
  counterpartPortrait: string;
  counterpartBatnaTitle: string;
  counterpartBatnaScore: number;
  openingDialogue: string;
  priorities: PriorityCard[];
  questions: QuestionCard[];
  terms: DealTerm[];
  winLesson: string;
}

export interface DealEvaluation {
  outcome: 'win-win' | 'partial' | 'no-deal';
  playerValue: number;
  playerBatna: number;
  beatsPlayerBatna: boolean;
  counterpartValue: number;
  counterpartBatna: number;
  beatsCounterpartBatna: boolean;
  pieScore: number;
  trustBonus: number;
  headline: string;
  summary: string;
  lesson: string;
}

export interface ConceptPopup {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
}

export interface PersistedProgress {
  completedScenarioIds: string[];
  tutorialSeen: boolean;
  highScore: number;
}

export interface GameSnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  scenarioId: string;
  turn: number;
  maxTurns: number;
  trust: number;
  revealedPriorities: number;
  totalPriorities: number;
  inZopa: boolean;
  selectedTermIds: string[];
  player: {
    batna: number;
    dealValue: number;
    trust: number;
  };
}

export interface GameHandle {
  state: GameSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startScenario(scenarioId: string): void;
  askQuestion(questionId: string): void;
  toggleTerm(termId: string): void;
  proposeDeal(): DealEvaluation | null;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
