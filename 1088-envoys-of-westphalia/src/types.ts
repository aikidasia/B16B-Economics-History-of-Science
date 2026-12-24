export type EnvoyId = 'imperial' | 'french' | 'swedish' | 'dutch' | 'estates';

export type ConceptId =
  | 'sovereignty'
  | 'balance_of_power'
  | 'minority_worship'
  | 'mediation_summit'
  | 'private_audience'
  | 'informant_network'
  | 'emergency_session'
  | 'resident_embassies';

export interface PersuasionOption {
  id: string;
  label: string;
  summary: string;
  patienceDelta: number;
  warThreatDelta: number;
  peaceDelta: number;
  ripple?: Partial<Record<EnvoyId, number>>;
  cost: number;
}

export interface EnvoyConfig {
  id: EnvoyId;
  name: string;
  faction: string;
  city: string;
  color: string;
  spriteKey: string;
  priorities: string;
  initialPatience: number;
  shippingOfferTitle: string;
  shippingOfferDesc: string;
  shippingRival: EnvoyId;
  persuasionOptions: PersuasionOption[];
}

export interface EnvoyState {
  id: EnvoyId;
  patience: number; // 0..100
  deadlocked: boolean;
  walkoutRisk: boolean;
  walkedOut: boolean;
  persuadedThisTurn: boolean;
  privateAudienceUsed: boolean;
}

export interface ClauseVariant {
  id: string;
  title: string;
  description: string;
  cost: number;
  warThreatDelta: number;
  peaceDelta: number;
  envoyDeltas: Record<EnvoyId, number>;
}

export interface TreatyClauseConfig {
  id: string;
  title: string;
  conceptId: ConceptId;
  plainSummary: string;
  variants: ClauseVariant[];
}

export interface ConspiracyConfig {
  id: string;
  title: string;
  culprit: EnvoyId;
  plotSummary: string;
  exposedText: string;
  confrontOptions: {
    id: string;
    label: string;
    summary: string;
    warThreatDelta: number;
    peaceDelta: number;
    envoyDeltas: Partial<Record<EnvoyId, number>>;
  }[];
}

export interface ConceptDefinition {
  id: ConceptId;
  term: string;
  subtitle: string;
  plainMeaning: string;
  history1648: string;
  tableTip: string;
}

export interface TutorialStep {
  title: string;
  body: string;
  focus: 'table' | 'meters' | 'draft' | 'tools';
}

export interface GameSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  outcome: 'none' | 'victory' | 'defeat';
  endReason: string;
  turn: number;
  maxTurns: number;
  capital: number;
  maxCapital: number;
  warThreat: number;
  peaceStability: number;
  score: number;
  sealedClauses: Record<string, string>; // clauseId -> variantId
  envoys: Record<EnvoyId, EnvoyState>;
  informantActive: boolean;
  informantTurnsLeft: number;
  activeConspiracyId: string | null;
  conspiracyExposed: boolean;
  conspiraciesResolved: number;
  mediationCooldown: number;
  seenConcepts: ConceptId[];
  tutorialActive: boolean;
  tutorialStep: number;
  bestScore: number;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    turn: number;
    warThreat: number;
    peaceStability: number;
    sealedCount: number;
    capital: number;
    outcome: 'none' | 'victory' | 'defeat';
    player: { x: number; y: number };
    lives: number;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(skipTutorial?: boolean): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
