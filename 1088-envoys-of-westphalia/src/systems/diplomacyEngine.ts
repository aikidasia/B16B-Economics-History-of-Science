import EventEmitter from 'eventemitter3';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import {
  CONCEPTS,
  CONSPIRACIES,
  ENVOYS,
  TREATY_CLAUSES,
  TUTORIAL_STEPS,
} from '../data/westphaliaData';
import {
  ConceptId,
  ConspiracyConfig,
  EnvoyId,
  EnvoyState,
  GameSnapshot,
} from '../types';

export interface DiplomacyEvents {
  stateChanged: (snapshot: GameSnapshot) => void;
  clauseSealed: (clauseId: string, clauseIndex: number) => void;
  envoyPulse: (envoyId: EnvoyId, positive: boolean) => void;
  conceptExplain: (conceptId: ConceptId) => void;
  toast: (message: string) => void;
  crisisSound: () => void;
  bellSound: () => void;
  victorySound: () => void;
}

const STORAGE_KEY_BEST = 'westphalia_best_score';
const STORAGE_KEY_CONCEPTS = 'westphalia_seen_concepts';

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, Math.round(v)));
}

export class DiplomacyEngine extends EventEmitter<DiplomacyEvents> {
  public snapshot: GameSnapshot;
  private conspiracyQueue: string[] = [];

  constructor() {
    super();
    this.snapshot = this.createInitialState(false);
    void this.hydratePersistentRecords();
  }

  private async hydratePersistentRecords(): Promise<void> {
    const best = await loadState<number>(STORAGE_KEY_BEST, 0);
    const seen = await loadState<ConceptId[]>(STORAGE_KEY_CONCEPTS, []);
    if (Number.isFinite(best) && best > this.snapshot.bestScore) {
      this.snapshot.bestScore = best;
    }
    if (Array.isArray(seen) && seen.length > 0) {
      const merged = new Set<ConceptId>([...this.snapshot.seenConcepts, ...seen]);
      this.snapshot.seenConcepts = Array.from(merged);
    }
    this.emitChange();
  }

  private createInitialState(skipTutorial: boolean): GameSnapshot {
    const envoys = {} as Record<EnvoyId, EnvoyState>;
    for (const cfg of ENVOYS) {
      envoys[cfg.id] = {
        id: cfg.id,
        patience: cfg.initialPatience,
        deadlocked: false,
        walkoutRisk: false,
        walkedOut: false,
        persuadedThisTurn: false,
        privateAudienceUsed: false,
      };
    }
    this.conspiracyQueue = CONSPIRACIES.map((c) => c.id);
    return {
      screen: 'title',
      outcome: 'none',
      endReason: '',
      turn: 1,
      maxTurns: 12,
      capital: 4,
      maxCapital: 4,
      warThreat: 35,
      peaceStability: 20,
      score: 0,
      sealedClauses: {},
      envoys,
      informantActive: false,
      informantTurnsLeft: 0,
      activeConspiracyId: null,
      conspiracyExposed: false,
      conspiraciesResolved: 0,
      mediationCooldown: 0,
      seenConcepts: this.snapshot ? [...this.snapshot.seenConcepts] : [],
      tutorialActive: !skipTutorial,
      tutorialStep: 0,
      bestScore: this.snapshot ? this.snapshot.bestScore : 0,
    };
  }

  public startNewGame(skipTutorial = false): void {
    const best = this.snapshot.bestScore;
    const seen = [...this.snapshot.seenConcepts];
    this.snapshot = this.createInitialState(skipTutorial);
    this.snapshot.screen = 'playing';
    this.snapshot.bestScore = best;
    this.snapshot.seenConcepts = seen;
    this.recomputeScore();
    this.emitChange();
  }

  public returnToTitle(): void {
    this.snapshot.screen = 'title';
    this.emitChange();
  }

  public advanceTutorial(): void {
    if (!this.snapshot.tutorialActive) return;
    if (this.snapshot.tutorialStep < TUTORIAL_STEPS.length - 1) {
      this.snapshot.tutorialStep += 1;
    } else {
      this.snapshot.tutorialActive = false;
      this.emit('toast', 'Congress in session! Draft a treaty clause or speak with an envoy.');
    }
    this.emitChange();
  }

  public skipTutorial(): void {
    this.snapshot.tutorialActive = false;
    this.emitChange();
  }

  public triggerConceptIfNew(conceptId: ConceptId): void {
    if (!CONCEPTS[conceptId]) return;
    if (this.snapshot.seenConcepts.includes(conceptId)) return;
    this.snapshot.seenConcepts.push(conceptId);
    void saveState(STORAGE_KEY_CONCEPTS, this.snapshot.seenConcepts);
    this.emit('conceptExplain', conceptId);
  }

  public draftClause(clauseId: string, variantId: string): boolean {
    if (this.snapshot.screen !== 'playing') return false;
    if (this.snapshot.sealedClauses[clauseId]) return false;

    const clauseIndex = TREATY_CLAUSES.findIndex((c) => c.id === clauseId);
    const clause = TREATY_CLAUSES[clauseIndex];
    if (!clause) return false;
    const variant = clause.variants.find((v) => v.id === variantId);
    if (!variant) return false;
    if (this.snapshot.capital < variant.cost) {
      this.emit('toast', 'Not enough Influence this month. End Month to refresh Influence.');
      return false;
    }

    this.snapshot.capital -= variant.cost;
    this.snapshot.sealedClauses[clauseId] = variantId;
    this.snapshot.warThreat = clamp(this.snapshot.warThreat + variant.warThreatDelta, 0, 100);
    this.snapshot.peaceStability = clamp(this.snapshot.peaceStability + variant.peaceDelta, 0, 100);

    for (const [eid, delta] of Object.entries(variant.envoyDeltas) as [EnvoyId, number][]) {
      this.adjustEnvoyPatience(eid, delta);
    }

    this.emit('clauseSealed', clauseId, clauseIndex);
    this.emit('toast', `Sealed: ${clause.title} (${variant.title})`);
    this.triggerConceptIfNew(clause.conceptId);

    this.checkEndConditions();
    this.recomputeScore();
    this.emitChange();
    return true;
  }

  public persuadeEnvoy(envoyId: EnvoyId, optionId: string): boolean {
    if (this.snapshot.screen !== 'playing') return false;
    const envoyState = this.snapshot.envoys[envoyId];
    const envoyCfg = ENVOYS.find((e) => e.id === envoyId);
    if (!envoyState || !envoyCfg || envoyState.walkedOut) return false;
    if (envoyState.persuadedThisTurn) {
      this.emit('toast', `${envoyCfg.name} has already met with you this month.`);
      return false;
    }
    const opt = envoyCfg.persuasionOptions.find((o) => o.id === optionId);
    if (!opt) return false;
    if (this.snapshot.capital < opt.cost) {
      this.emit('toast', 'Not enough Influence this month.');
      return false;
    }

    this.snapshot.capital -= opt.cost;
    envoyState.persuadedThisTurn = true;
    this.adjustEnvoyPatience(envoyId, opt.patienceDelta);
    this.snapshot.warThreat = clamp(this.snapshot.warThreat + opt.warThreatDelta, 0, 100);
    this.snapshot.peaceStability = clamp(this.snapshot.peaceStability + opt.peaceDelta, 0, 100);

    if (opt.ripple) {
      for (const [otherId, delta] of Object.entries(opt.ripple) as [EnvoyId, number][]) {
        if (typeof delta === 'number') {
          this.adjustEnvoyPatience(otherId, delta);
        }
      }
    }

    this.emit('toast', `${envoyCfg.name} appreciated "${opt.label}".`);
    this.checkEndConditions();
    this.recomputeScore();
    this.emitChange();
    return true;
  }

  public holdPrivateAudience(envoyId: EnvoyId): boolean {
    if (this.snapshot.screen !== 'playing') return false;
    const envoyState = this.snapshot.envoys[envoyId];
    const envoyCfg = ENVOYS.find((e) => e.id === envoyId);
    if (!envoyState || !envoyCfg || envoyState.walkedOut) return false;
    if (this.snapshot.capital < 1) {
      this.emit('toast', 'Need 1 Influence to grant a Private Audience charter.');
      return false;
    }

    this.snapshot.capital -= 1;
    envoyState.privateAudienceUsed = true;
    this.adjustEnvoyPatience(envoyId, 34);
    this.adjustEnvoyPatience(envoyCfg.shippingRival, -6);
    this.snapshot.warThreat = clamp(this.snapshot.warThreat - 8, 0, 100);
    this.snapshot.peaceStability = clamp(this.snapshot.peaceStability + 5, 0, 100);

    this.emit('toast', `Private Audience! ${envoyCfg.name} accepted ${envoyCfg.shippingOfferTitle}.`);
    this.triggerConceptIfNew('private_audience');
    this.recomputeScore();
    this.emitChange();
    return true;
  }

  public callMediationSummit(): boolean {
    if (this.snapshot.screen !== 'playing') return false;
    if (this.snapshot.mediationCooldown > 0) {
      this.emit('toast', `Neutral mediators need ${this.snapshot.mediationCooldown} more month(s) to prepare.`);
      return false;
    }
    if (this.snapshot.capital < 1) {
      this.emit('toast', 'Need 1 Influence to convene a Mediation Summit.');
      return false;
    }

    this.snapshot.capital -= 1;
    this.snapshot.mediationCooldown = 2;

    let brokenDeadlocks = 0;
    for (const cfg of ENVOYS) {
      const st = this.snapshot.envoys[cfg.id];
      if (st.walkedOut) continue;
      if (st.deadlocked || st.patience <= 45) {
        this.adjustEnvoyPatience(cfg.id, 22);
        brokenDeadlocks += 1;
      } else {
        this.adjustEnvoyPatience(cfg.id, 8);
      }
    }

    this.snapshot.warThreat = clamp(this.snapshot.warThreat - (brokenDeadlocks > 0 ? 14 : 9), 0, 100);
    this.snapshot.peaceStability = clamp(this.snapshot.peaceStability + 7, 0, 100);

    this.emit('bellSound');
    this.emit(
      'toast',
      brokenDeadlocks > 0
        ? `Neutral Mediation Summit broke ${brokenDeadlocks} deadlock(s) and cooled War Threat!`
        : 'Neutral mediators calmed tensions across the table.'
    );
    this.triggerConceptIfNew('mediation_summit');
    this.recomputeScore();
    this.emitChange();
    return true;
  }

  public activateInformantNetwork(): boolean {
    if (this.snapshot.screen !== 'playing') return false;
    if (this.snapshot.capital < 2) {
      this.emit('toast', 'Need 2 Influence to fund the Informant Network.');
      return false;
    }

    this.snapshot.capital -= 2;
    this.snapshot.informantActive = true;
    this.snapshot.informantTurnsLeft = Math.max(this.snapshot.informantTurnsLeft, 4);

    this.triggerConceptIfNew('informant_network');

    if (this.snapshot.activeConspiracyId && !this.snapshot.conspiracyExposed) {
      this.snapshot.conspiracyExposed = true;
      this.emit('crisisSound');
      this.emit('toast', 'Informants intercepted a secret conspiracy! Call an Emergency Session!');
    } else {
      this.emit('toast', 'Informant Network active across Münster & Osnabrück for 4 months.');
    }

    this.recomputeScore();
    this.emitChange();
    return true;
  }

  public getActiveConspiracy(): ConspiracyConfig | null {
    if (!this.snapshot.activeConspiracyId) return null;
    return CONSPIRACIES.find((c) => c.id === this.snapshot.activeConspiracyId) ?? null;
  }

  public resolveEmergencySession(optionId: string): boolean {
    if (this.snapshot.screen !== 'playing') return false;
    const conspiracy = this.getActiveConspiracy();
    if (!conspiracy || !this.snapshot.conspiracyExposed) return false;
    const opt = conspiracy.confrontOptions.find((o) => o.id === optionId);
    if (!opt) return false;

    this.snapshot.warThreat = clamp(this.snapshot.warThreat + opt.warThreatDelta, 0, 100);
    this.snapshot.peaceStability = clamp(this.snapshot.peaceStability + opt.peaceDelta, 0, 100);

    for (const [eid, delta] of Object.entries(opt.envoyDeltas) as [EnvoyId, number][]) {
      if (typeof delta === 'number') {
        this.adjustEnvoyPatience(eid, delta);
      }
    }

    this.snapshot.activeConspiracyId = null;
    this.snapshot.conspiracyExposed = false;
    this.snapshot.conspiraciesResolved += 1;

    this.emit('bellSound');
    this.emit('toast', `Emergency Session succeeded: "${conspiracy.title}" neutralized!`);
    this.triggerConceptIfNew('emergency_session');

    this.checkEndConditions();
    this.recomputeScore();
    this.emitChange();
    return true;
  }

  public endTurn(): void {
    if (this.snapshot.screen !== 'playing') return;

    // 1. Check unresolved conspiracy penalty
    if (this.snapshot.activeConspiracyId) {
      this.snapshot.warThreat = clamp(this.snapshot.warThreat + 10, 0, 100);
      this.emit('crisisSound');
      this.emit(
        'toast',
        this.snapshot.conspiracyExposed
          ? 'An exposed conspiracy went unchallenged! War Threat +10%.'
          : 'Unseen rumors stir hawkish generals in the shadows... War Threat +10%.'
      );
    }

    // 2. Envoy monthly drift & walkout evaluation
    let angryCount = 0;
    for (const cfg of ENVOYS) {
      const st = this.snapshot.envoys[cfg.id];
      if (st.walkedOut) continue;
      st.persuadedThisTurn = false;

      // Slight natural impatience each month negotiations drag on
      const drift = -4;
      st.patience = clamp(st.patience + drift, 0, 100);

      if (st.patience <= 10) {
        st.walkedOut = true;
        st.deadlocked = false;
        st.walkoutRisk = false;
        this.snapshot.warThreat = clamp(this.snapshot.warThreat + 18, 0, 100);
        this.emit('crisisSound');
        this.emit('toast', `${cfg.name} walked out of the congress! War Threat +18%!`);
      } else {
        this.syncEnvoyFlags(st);
        if (st.deadlocked) angryCount += 1;
      }
    }

    if (angryCount > 0) {
      const extraThreat = angryCount * 4;
      this.snapshot.warThreat = clamp(this.snapshot.warThreat + extraThreat, 0, 100);
    }

    // 3. Advance month & refresh capital
    this.snapshot.turn += 1;
    const sealedCount = Object.keys(this.snapshot.sealedClauses).length;
    this.snapshot.maxCapital = sealedCount >= 3 ? 5 : 4;
    this.snapshot.capital = this.snapshot.maxCapital;

    if (this.snapshot.mediationCooldown > 0) {
      this.snapshot.mediationCooldown -= 1;
    }

    if (this.snapshot.informantActive) {
      this.snapshot.informantTurnsLeft -= 1;
      if (this.snapshot.informantTurnsLeft <= 0) {
        this.snapshot.informantActive = false;
        this.snapshot.informantTurnsLeft = 0;
      }
    }

    // 4. Spawn a hidden conspiracy on turns 3, 6, or 9 if none active
    if (
      !this.snapshot.activeConspiracyId &&
      (this.snapshot.turn === 3 || this.snapshot.turn === 6 || this.snapshot.turn === 9) &&
      this.conspiracyQueue.length > 0
    ) {
      const nextId = this.conspiracyQueue.shift()!;
      this.snapshot.activeConspiracyId = nextId;
      if (this.snapshot.informantActive) {
        this.snapshot.conspiracyExposed = true;
        this.emit('crisisSound');
        this.emit('toast', 'Informant Network exposed a secret conspiracy! Ring the bell for an Emergency Session!');
      } else {
        this.snapshot.conspiracyExposed = false;
        this.emit('toast', 'Whispers in the tavern halls... Consider funding an Informant Network.');
      }
    }

    this.checkEndConditions();
    this.recomputeScore();
    this.emitChange();
  }

  private adjustEnvoyPatience(envoyId: EnvoyId, delta: number): void {
    const st = this.snapshot.envoys[envoyId];
    if (!st || st.walkedOut) return;
    st.patience = clamp(st.patience + delta, 0, 100);
    this.syncEnvoyFlags(st);
    if (delta !== 0) {
      this.emit('envoyPulse', envoyId, delta > 0);
    }
  }

  private syncEnvoyFlags(st: EnvoyState): void {
    st.deadlocked = !st.walkedOut && st.patience <= 38;
    st.walkoutRisk = !st.walkedOut && st.patience <= 26;
  }

  private checkEndConditions(): void {
    if (this.snapshot.screen !== 'playing') return;

    const sealedCount = Object.keys(this.snapshot.sealedClauses).length;
    const walkouts = Object.values(this.snapshot.envoys).filter((e) => e.walkedOut).length;

    if (sealedCount >= TREATY_CLAUSES.length && this.snapshot.warThreat < 100) {
      this.snapshot.screen = 'gameover';
      this.snapshot.outcome = 'victory';
      this.snapshot.endReason =
        'All five pillars of the Peace of Westphalia are sealed! Europe enters a new era of sovereign states and modern diplomacy.';
      this.recomputeScore();
      this.saveBestScore();
      this.emit('victorySound');
      return;
    }

    if (this.snapshot.warThreat >= 100) {
      this.snapshot.screen = 'gameover';
      this.snapshot.outcome = 'defeat';
      this.snapshot.endReason =
        'War Threat reached 100%. Rival armies marched back onto the field and the congress collapsed.';
      this.recomputeScore();
      this.saveBestScore();
      this.emit('crisisSound');
      return;
    }

    if (walkouts >= 2) {
      this.snapshot.screen = 'gameover';
      this.snapshot.outcome = 'defeat';
      this.snapshot.endReason =
        'Two delegations walked out permanently, shattering the peace congress before a treaty could be signed.';
      this.recomputeScore();
      this.saveBestScore();
      this.emit('crisisSound');
      return;
    }

    if (this.snapshot.turn > this.snapshot.maxTurns) {
      this.snapshot.screen = 'gameover';
      this.snapshot.outcome = 'defeat';
      this.snapshot.endReason =
        'Winter fell at the end of 1648 with key treaty clauses still unsealed. Exhausted rulers resumed hostilities.';
      this.recomputeScore();
      this.saveBestScore();
      this.emit('crisisSound');
    }
  }

  private recomputeScore(): void {
    const sealedCount = Object.keys(this.snapshot.sealedClauses).length;
    const avgPatience =
      Object.values(this.snapshot.envoys).reduce((acc, e) => acc + (e.walkedOut ? 0 : e.patience), 0) /
      ENVOYS.length;
    const base =
      sealedCount * 160 +
      this.snapshot.peaceStability * 4 +
      (100 - this.snapshot.warThreat) * 3 +
      Math.round(avgPatience * 2) +
      this.snapshot.conspiraciesResolved * 120;
    const turnBonus = this.snapshot.outcome === 'victory' ? (this.snapshot.maxTurns - this.snapshot.turn + 1) * 45 : 0;
    this.snapshot.score = Math.max(0, base + turnBonus);
  }

  private saveBestScore(): void {
    if (this.snapshot.score > this.snapshot.bestScore) {
      this.snapshot.bestScore = this.snapshot.score;
      void saveState(STORAGE_KEY_BEST, this.snapshot.bestScore);
    }
  }

  public hasAnyDeadlock(): boolean {
    return Object.values(this.snapshot.envoys).some((e) => !e.walkedOut && e.deadlocked);
  }

  public hasAnyWalkoutRisk(): boolean {
    return Object.values(this.snapshot.envoys).some((e) => !e.walkedOut && e.walkoutRisk);
  }

  private emitChange(): void {
    this.emit('stateChanged', this.snapshot);
  }
}
