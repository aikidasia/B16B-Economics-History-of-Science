export type QuadrantId = 'do_now' | 'schedule' | 'delegate' | 'decline';

export type ScreenState = 'title' | 'tutorial' | 'playing' | 'day_summary' | 'gameover';

export type EndReason = 'launched' | 'burnout' | 'deadline' | 'incomplete';

export interface TaskCard {
  id: string;
  day: number; // -1 for tutorial, 0..4 for Mon..Fri
  title: string;
  sender: string;
  tag: string;
  durationLabel: string;
  correctQuadrant: QuadrantId;
  whyCorrect: string;
  whyWrong: string;
  politeReply?: string;
  isTrivialPing?: boolean;
  launchValue: number;
  energyCost: number;
  normalMinutes: number;
  penaltyMinutes: number;
  calendarTitle?: string;
  calendarHours?: number;
}

export interface CalendarBlock {
  id: string;
  dayIndex: number; // 0..4
  title: string;
  hours: number;
  cardId: string;
}

export interface ConceptModal {
  id: string;
  badge: string;
  title: string;
  body: string;
  takeAway: string;
  example?: string;
  buttonLabel: string;
}

export interface TutorialStep {
  cardId: string;
  targetQuadrant: QuadrantId;
  mentorLine: string;
}

export interface SaveProfile {
  schemaVersion: number;
  bestScore: number;
  weeksShipped: number;
  tutorialCompleted: boolean;
}

export interface GamePublicState {
  screen: ScreenState;
  score: number;
  lives: number;
  dayIndex: number;
  dayName: string;
  clockMinutes: number; // minutes from 9:00 AM (0 = 9:00 AM, 480 = 5:00 PM)
  energy: number;
  launchProgress: number;
  coffeeCharges: number;
  deepWorkCount: number;
  remainingCards: number;
  tutorialStep: number;
  muted: boolean;
  endReason: EndReason | null;
  player: {
    selectedCardId: string | null;
    energy: number;
    coffeeCharges: number;
  };
}

export interface GameHandle {
  state: GamePublicState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startWeek(skipTutorial?: boolean): void;
  sortCard(cardId: string, quadrant: QuadrantId): boolean;
  useCoffeeBreak(): boolean;
  dismissModal(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
