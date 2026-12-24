export type ScreenState = 'title' | 'playing' | 'victory' | 'gameover';

export type VehicleSpriteKey = 'car_sedan' | 'car_coupe' | 'car_hatchback' | 'car_truck';

export type AttributeRating = 'good' | 'warn' | 'bad';

export type ToolKey = 'scanner' | 'testdrive' | 'history';

export interface VehicleAttribute {
  rating: AttributeRating;
  summary: string;
}

export interface VehicleData {
  id: string;
  name: string;
  sellerName: string;
  spriteKey: VehicleSpriteKey;
  vehicleClass: 'Compact' | 'Classic' | 'Sport' | 'Heavy Commercial';
  isHeavy: boolean;
  isLemon: boolean;
  hasMoralHazardTrap: boolean; // Seller tries to swap parts before delivery unless Escrow is active
  visibleTrait: string;
  sellerQuote: string;
  trueValue: number;
  baseCertFee: number;
  attributes: {
    scanner: VehicleAttribute;
    testdrive: VehicleAttribute;
    history: VehicleAttribute;
  };
  revealed: Record<ToolKey, boolean>;
}

export interface ConceptEntry {
  id: string;
  tag: string;
  title: string;
  definition: string;
  realWorld: string;
}

export interface TutorialStep {
  stepNum: number;
  title: string;
  body: string;
  highlightId?: string;
  requireAction: boolean;
}

export interface SaveRecord {
  schemaVersion: number;
  bestTrust: number;
  bestFunds: number;
  totalPeachesCertified: number;
  totalLemonsBlocked: number;
  victories: number;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  day: number;
  vehicleIndexInDay: number;
  vehiclesPerDay: number;
  marketTrust: number;
  funds: number;
  reputation: number;
  score: number;
  lives: number;
  warrantyUnlocked: boolean;
  escrowUnlocked: boolean;
  expansionUnlocked: boolean;
  warrantyActive: boolean;
  escrowActive: boolean;
  peachesCertified: number;
  lemonsBlocked: number;
  lemonsCertifiedMistakes: number;
  endlessMode: boolean;
  tutorialStep: number; // 0..3 active, -1 done
  player: {
    x: number;
    y: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startNewGame(): void;
  inspectTool(tool: ToolKey): boolean;
  decideVehicle(decision: 'certify' | 'reject'): void;
  nextVehicle(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
