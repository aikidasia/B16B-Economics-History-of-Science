import EventEmitter from 'eventemitter3';
import type { HudSnapshot, PopupDialogueData, PropElementDef, TraditionId } from './types';

export interface GameEvents {
  'hud:update': (snapshot: HudSnapshot) => void;
  'hint:show': (payload: { text: string; kind: 'ok' | 'err' | 'info' }) => void;
  'popup:show': (data: PopupDialogueData) => void;
  'tutorial:start': () => void;
  'act:complete': (payload: {
    actNumber: number;
    isFinalAct: boolean;
    score: number;
    matches: number;
    mistakes: number;
    rareMatches: number;
    approval: number;
    realWorldFocus: string;
  }) => void;
  'game:over': (payload: {
    reason: 'approval' | 'time';
    actNumber: number;
    score: number;
    matches: number;
    targetMatches: number;
    mistakes: number;
  }) => void;
  'prop:discovered': (prop: PropElementDef) => void;
  'tradition:matched': (tradition: TraditionId) => void;
  'scene:ready': () => void;
}

export const gameEvents = new EventEmitter<GameEvents>();
