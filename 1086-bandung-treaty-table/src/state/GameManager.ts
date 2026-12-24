import EventEmitter from 'eventemitter3';
import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';
import {
  deleteState,
  loadState,
  registerAutoSave,
  saveState,
} from '@pillowfort/web-kit/platform';
import {
  ACTION_CARDS,
  ARBITRATION_CASES,
  CONCEPTS,
  createInitialProvinces,
  createInitialRoutes,
  ERA_LABELS,
  MILESTONE_TARGET,
  NEIGHBORS,
  SCHEDULED_EVENTS,
  TIMELINE_YEARS,
  TUTORIAL_STEPS,
} from '../data/content';
import {
  ActionCardId,
  ActiveModal,
  BuildingType,
  ConceptId,
  EventChoice,
  GameStateSnapshot,
  Province,
  RailRoute,
  ResourceDelta,
  ScreenMode,
} from '../types';

const SAVE_KEY = 'bandung_treaty_save_v1';
const BEST_SCORE_KEY = 'bandung_treaty_best_score';

interface SavedSession {
  schemaVersion: number;
  turn: number;
  treasury: number;
  diplomacy: number;
  skilledCorps: number;
  civicBondsTurns: number;
  education: number;
  health: number;
  culture: number;
  sovereignty: number;
  provinces: Province[];
  routes: RailRoute[];
  seenConcepts: ConceptId[];
  tutorialActive: boolean;
  tutorialStep: number;
  barterUsedThisTurn: boolean;
}

export class GameManager extends EventEmitter {
  public readonly audio: AudioManager;
  private screen: ScreenMode = 'title';
  private turn = 0;
  private treasury = 65;
  private diplomacy = 30;
  private skilledCorps = 4;
  private civicBondsTurns = 0;
  private education = 22;
  private health = 22;
  private culture = 24;
  private sovereignty = 28;
  private actionsTakenThisTurn = 0;
  private selectedCardId: ActionCardId | null = null;
  private selectedProvinceId: string | null = null;
  private provinces: Province[] = createInitialProvinces();
  private routes: RailRoute[] = createInitialRoutes();
  private seenConcepts = new Set<ConceptId>();
  private tutorialActive = true;
  private tutorialStep = 0;
  private activeModal: ActiveModal | null = null;
  private queuedModal: ActiveModal | null = null;
  private toast: string | null = null;
  private toastTimer: number | null = null;
  private outcome: 'none' | 'renaissance' | 'independent' | 'dependency' = 'none';
  private outcomeSummary = '';
  private barterUsedThisTurn = false;
  private hasSavedRun = false;
  private bestScore = 0;
  private audioLoaded = false;
  private audioUnlocked = false;
  private stopAutoSave: (() => void) | null = null;

  constructor() {
    super();
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'bandung_treaty_muted',
      defaultSfxMinGapMs: 50,
    });
  }

  public async initPersistence(): Promise<void> {
    try {
      const saved = await loadState<SavedSession | null>(SAVE_KEY, null);
      this.hasSavedRun = Boolean(
        saved &&
          typeof saved === 'object' &&
          Number.isFinite(saved.turn) &&
          saved.turn < TIMELINE_YEARS.length
      );
      const best = await loadState<number>(BEST_SCORE_KEY, 0);
      this.bestScore = Number.isFinite(best) ? best : 0;
    } catch {
      this.hasSavedRun = false;
    }

    this.stopAutoSave = registerAutoSave(
      () => {
        if (this.screen === 'playing') {
          return {
            [SAVE_KEY]: this.buildSavePayload(),
            [BEST_SCORE_KEY]: Math.max(this.bestScore, this.computeScore()),
          };
        }
        return {
          [BEST_SCORE_KEY]: Math.max(this.bestScore, this.computeScore()),
        };
      },
      { intervalMs: 12000 }
    );
    this.emitState();
  }

  public async unlockAndStartAudio(): Promise<void> {
    if (!this.audioUnlocked) {
      this.audioUnlocked = true;
      try {
        await this.audio.unlock();
      } catch {
        // Ignore autoplay rejection until next gesture
      }
    }
    if (!this.audioLoaded) {
      this.audioLoaded = true;
      try {
        await this.audio.load({
          bgm: 'assets/audio/bandung_theme.mp3',
          stamp: 'assets/audio/sfx_stamp.wav',
          paper: 'assets/audio/sfx_paper.wav',
          build: 'assets/audio/sfx_build.wav',
          milestone: 'assets/audio/sfx_milestone.wav',
          summit: 'assets/audio/sfx_summit.wav',
          alert: 'assets/audio/sfx_alert.wav',
        });
      } catch {
        // Audio optional fallback
      }
    }
    try {
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    } catch {
      // Ignore if still locked
    }
  }

  public playSfx(key: 'stamp' | 'paper' | 'build' | 'milestone' | 'summit' | 'alert'): void {
    try {
      this.audio.playSfx(key);
    } catch {
      // Ignore before audio decode
    }
  }

  public toggleMute(): void {
    this.audio.toggleMute();
    this.emitState();
  }

  public canContinueSavedRun(): boolean {
    return this.hasSavedRun;
  }

  public getBestScore(): number {
    return this.bestScore;
  }

  public startNewGame(withTutorial = true): void {
    this.unlockAndStartAudio();
    this.playSfx('stamp');
    this.screen = 'playing';
    this.turn = 0;
    this.treasury = 65;
    this.diplomacy = 30;
    this.skilledCorps = 4;
    this.civicBondsTurns = 0;
    this.education = 22;
    this.health = 22;
    this.culture = 24;
    this.sovereignty = 28;
    this.actionsTakenThisTurn = 0;
    this.selectedCardId = null;
    this.selectedProvinceId = null;
    this.provinces = createInitialProvinces();
    this.routes = createInitialRoutes();
    this.seenConcepts = new Set<ConceptId>();
    this.tutorialActive = withTutorial;
    this.tutorialStep = 0;
    this.activeModal = null;
    this.queuedModal = null;
    this.outcome = 'none';
    this.outcomeSummary = '';
    this.barterUsedThisTurn = false;
    this.hasSavedRun = false;
    deleteState(SAVE_KEY).catch(() => {});
    this.showToast('1945: Welcome to the Treaty Table! Chart an independent path.');
    this.emitState();
  }

  public async continueSavedGame(): Promise<void> {
    this.unlockAndStartAudio();
    const raw = await loadState<SavedSession | null>(SAVE_KEY, null);
    if (!raw || typeof raw !== 'object') {
      this.startNewGame(true);
      return;
    }
    this.playSfx('paper');
    this.screen = 'playing';
    this.turn = Number.isFinite(raw.turn)
      ? Math.max(0, Math.min(TIMELINE_YEARS.length - 1, raw.turn))
      : 0;
    this.treasury = Number.isFinite(raw.treasury) ? raw.treasury : 65;
    this.diplomacy = Number.isFinite(raw.diplomacy) ? raw.diplomacy : 30;
    this.skilledCorps = Number.isFinite(raw.skilledCorps) ? raw.skilledCorps : 4;
    this.civicBondsTurns = Number.isFinite(raw.civicBondsTurns) ? raw.civicBondsTurns : 0;
    this.education = Number.isFinite(raw.education) ? raw.education : 22;
    this.health = Number.isFinite(raw.health) ? raw.health : 22;
    this.culture = Number.isFinite(raw.culture) ? raw.culture : 24;
    this.sovereignty = Number.isFinite(raw.sovereignty) ? raw.sovereignty : 28;
    this.provinces = Array.isArray(raw.provinces) && raw.provinces.length === 6
      ? raw.provinces
      : createInitialProvinces();
    this.routes = Array.isArray(raw.routes) && raw.routes.length === 6
      ? raw.routes
      : createInitialRoutes();
    this.seenConcepts = new Set<ConceptId>(
      Array.isArray(raw.seenConcepts) ? raw.seenConcepts : []
    );
    this.tutorialActive = Boolean(raw.tutorialActive);
    this.tutorialStep = Number.isFinite(raw.tutorialStep) ? raw.tutorialStep : 0;
    this.barterUsedThisTurn = Boolean(raw.barterUsedThisTurn);
    this.selectedCardId = null;
    this.selectedProvinceId = null;
    this.activeModal = null;
    this.queuedModal = null;
    this.outcome = 'none';
    this.showToast(`Resumed diplomatic session in ${this.getYear()}.`);
    this.emitState();
  }

  public getYear(): number {
    return TIMELINE_YEARS[Math.min(this.turn, TIMELINE_YEARS.length - 1)];
  }

  public computeScore(): number {
    const domesticCount = this.routes.filter((r) => r.status === 'domestic').length;
    const buildingCount = this.provinces.reduce((sum, p) => sum + p.buildings.length, 0);
    return Math.round(
      (this.education + this.health + this.culture + this.sovereignty) * 2 +
        domesticCount * 25 +
        buildingCount * 15 +
        this.skilledCorps * 8
    );
  }

  public getSnapshot(): GameStateSnapshot {
    const year = this.getYear();
    return {
      screen: this.screen,
      turn: this.turn,
      maxTurns: TIMELINE_YEARS.length,
      year,
      eraLabel: ERA_LABELS[year] ?? 'Nation Building',
      treasury: this.treasury,
      diplomacy: this.diplomacy,
      skilledCorps: this.skilledCorps,
      civicBondsTurns: this.civicBondsTurns,
      education: this.education,
      health: this.health,
      culture: this.culture,
      sovereignty: this.sovereignty,
      score: this.computeScore(),
      actionsTakenThisTurn: this.actionsTakenThisTurn,
      selectedCardId: this.selectedCardId,
      selectedProvinceId: this.selectedProvinceId,
      provinces: this.provinces.map((p) => ({ ...p, buildings: [...p.buildings] })),
      routes: this.routes.map((r) => ({ ...r })),
      seenConcepts: Array.from(this.seenConcepts),
      tutorialActive: this.tutorialActive,
      tutorialStep: this.tutorialStep,
      activeModal: this.activeModal,
      toast: this.toast,
      outcome: this.outcome,
      outcomeSummary: this.outcomeSummary,
      barterUsedThisTurn: this.barterUsedThisTurn,
      isBandungYear: year === 1955,
      muted: this.audio.isMuted(),
    };
  }

  public skipTutorial(): void {
    this.tutorialActive = false;
    this.playSfx('paper');
    this.emitState();
  }

  public openGlossary(): void {
    this.playSfx('paper');
    this.activeModal = { kind: 'glossary' };
    this.emitState();
  }

  public dismissModal(): void {
    this.playSfx('paper');
    if (this.queuedModal) {
      this.activeModal = this.queuedModal;
      this.queuedModal = null;
    } else {
      this.activeModal = null;
    }
    this.emitState();
  }

  public cancelSelection(): void {
    this.selectedCardId = null;
    this.selectedProvinceId = null;
    this.emitState();
  }

  public selectActionCard(cardId: ActionCardId): void {
    if (this.screen !== 'playing' || this.activeModal) return;
    this.unlockAndStartAudio();
    const card = ACTION_CARDS.find((c) => c.id === cardId);
    if (!card) return;

    if (this.treasury < card.treasuryCost || this.diplomacy < card.diplomacyCost) {
      this.playSfx('alert');
      this.showToast(`Need ${card.costLabel} for ${card.title}.`);
      return;
    }

    if (card.id === 'bilateral_barter' && this.barterUsedThisTurn) {
      this.playSfx('alert');
      this.showToast('Bilateral Barter already completed this turn.');
      return;
    }

    if (card.id === 'regional_arbitration') {
      const hasDispute = this.provinces.some((p) => p.hasBorderDispute);
      if (!hasDispute) {
        this.playSfx('alert');
        this.showToast('All inherited border disputes are already peacefully settled!');
        return;
      }
      this.openArbitrationModal();
      return;
    }

    if (card.id === 'bilateral_barter') {
      this.openBarterModal(NEIGHBORS[0].id);
      return;
    }

    if (card.id === 'civic_bonds') {
      this.enactCivicBonds();
      return;
    }

    // Map-targeted card
    this.playSfx('paper');
    if (this.selectedCardId === cardId) {
      this.selectedCardId = null;
    } else {
      this.selectedCardId = cardId;
      if (this.tutorialActive && this.tutorialStep === 0 && cardId === 'domestic_rail') {
        this.tutorialStep = 1;
      }
      if (card.conceptId) {
        this.triggerConceptIfNew(card.conceptId);
      }
    }
    this.emitState();
  }

  public handleRouteClick(routeId: string): void {
    if (this.screen !== 'playing' || this.activeModal) return;
    this.unlockAndStartAudio();
    const route = this.routes.find((r) => r.id === routeId);
    if (!route) return;

    if (route.status === 'domestic') {
      this.showToast(`${route.label} is already a thriving Domestic Rail corridor.`);
      return;
    }

    const railCard = ACTION_CARDS.find((c) => c.id === 'domestic_rail')!;
    if (this.treasury < railCard.treasuryCost) {
      this.playSfx('alert');
      this.showToast(`Need ${railCard.treasuryCost} Treasury to upgrade ${route.label}.`);
      return;
    }

    const wasColonial = route.status === 'colonial_export';
    this.treasury -= railCard.treasuryCost;
    route.status = 'domestic';
    this.actionsTakenThisTurn += 1;
    this.selectedCardId = null;

    // Also add a rail hub token to the destination province if it doesn't have one
    const targetProv = this.provinces.find((p) => p.id === route.to);
    if (targetProv && !targetProv.buildings.includes('rail_hub')) {
      targetProv.buildings.push('rail_hub');
    }

    this.applyDelta({
      sovereignty: wasColonial ? 12 : 9,
      treasury: 0,
      diplomacy: 3,
    });

    this.playSfx('build');
    this.emit('vfx:route', route.id);
    this.showToast(
      wasColonial
        ? `${route.label} converted from Colonial Export to Domestic Rail! (+12 Sovereignty)`
        : `${route.label} opened as a Domestic Rail corridor! (+9 Sovereignty)`
    );

    if (this.tutorialActive && this.tutorialStep <= 1) {
      this.tutorialStep = 2;
    }

    this.triggerConceptIfNew('export_economy');
    this.saveCheckpoint();
    this.emitState();
  }

  public handleProvinceClick(provinceId: string): void {
    if (this.screen !== 'playing' || this.activeModal) return;
    this.unlockAndStartAudio();
    const prov = this.provinces.find((p) => p.id === provinceId);
    if (!prov) return;

    // If tapping Northern Frontier with border dispute and no building card selected, open Arbitration!
    if (
      prov.hasBorderDispute &&
      this.selectedCardId !== 'build_university' &&
      this.selectedCardId !== 'build_clinic' &&
      this.selectedCardId !== 'fund_archive'
    ) {
      this.openArbitrationModal();
      return;
    }

    const cardId = this.selectedCardId;
    if (
      cardId === 'build_university' ||
      cardId === 'build_clinic' ||
      cardId === 'fund_archive'
    ) {
      this.buildOnProvince(prov, cardId);
      return;
    }

    this.selectedProvinceId = this.selectedProvinceId === provinceId ? null : provinceId;
    this.playSfx('paper');
    const builtNames =
      prov.buildings.length > 0
        ? prov.buildings.map((b) => this.formatBuildingName(b)).join(', ')
        : 'No civic institutions yet';
    this.showToast(`${prov.name} (${prov.subtitle}): ${builtNames}. Select a card below to build.`);
    this.emitState();
  }

  public handleNeighborClick(neighborId: string): void {
    if (this.screen !== 'playing' || this.activeModal) return;
    this.unlockAndStartAudio();
    if (this.barterUsedThisTurn) {
      this.playSfx('alert');
      this.showToast('You already completed a Bilateral Barter pact this turn.');
      return;
    }
    this.openBarterModal(neighborId);
  }

  public executeBarterOffer(neighborId: string, offerId: string): void {
    const neighbor = NEIGHBORS.find((n) => n.id === neighborId);
    const offer = neighbor?.offers.find((o) => o.id === offerId);
    if (!neighbor || !offer) return;
    if (this.diplomacy < offer.diplomacyCost) {
      this.playSfx('alert');
      this.showToast(`Need ${offer.diplomacyCost} Diplomacy for this barter pact.`);
      return;
    }
    this.diplomacy -= offer.diplomacyCost;
    this.barterUsedThisTurn = true;
    this.actionsTakenThisTurn += 1;
    this.applyDelta(offer.effects);
    this.activeModal = null;
    this.playSfx('stamp');
    this.emit('vfx:neighbor', neighbor.id);
    this.showToast(`${neighbor.name}: ${offer.title} signed!`);
    this.saveCheckpoint();
    this.emitState();
  }

  public executeArbitrationChoice(choiceId: string): void {
    const choice = ARBITRATION_CASES.find((c) => c.id === choiceId);
    if (!choice) return;
    const arbCard = ACTION_CARDS.find((c) => c.id === 'regional_arbitration')!;
    if (this.diplomacy < arbCard.diplomacyCost) {
      this.playSfx('alert');
      this.showToast(`Need ${arbCard.diplomacyCost} Diplomacy for Regional Arbitration.`);
      return;
    }
    this.diplomacy -= arbCard.diplomacyCost;
    this.actionsTakenThisTurn += 1;
    this.applyDelta(choice.effects);
    for (const p of this.provinces) {
      if (p.hasBorderDispute) {
        p.hasBorderDispute = false;
        this.emit('vfx:province', p.id);
      }
    }
    this.activeModal = null;
    this.playSfx('milestone');
    this.showToast(choice.toastText);
    this.saveCheckpoint();
    this.emitState();
  }

  public resolveEventChoice(choice: EventChoice): void {
    if (choice.treasuryCost && this.treasury < choice.treasuryCost) {
      this.playSfx('alert');
      this.showToast(`Need ${choice.treasuryCost} Treasury for this option.`);
      return;
    }
    if (choice.diplomacyCost && this.diplomacy < choice.diplomacyCost) {
      this.playSfx('alert');
      this.showToast(`Need ${choice.diplomacyCost} Diplomacy for this option.`);
      return;
    }
    if (choice.treasuryCost) this.treasury -= choice.treasuryCost;
    if (choice.diplomacyCost) this.diplomacy -= choice.diplomacyCost;
    if (choice.activateCivicBonds) {
      this.civicBondsTurns = Math.max(this.civicBondsTurns, choice.activateCivicBonds);
    }
    if (choice.resolveBorderDispute) {
      for (const p of this.provinces) {
        p.hasBorderDispute = false;
      }
    }
    this.applyDelta(choice.effects);
    this.activeModal = null;
    this.playSfx('stamp');
    this.showToast(choice.toastText);
    this.checkEarlyLoss();
    this.saveCheckpoint();
    this.emitState();
  }

  public advanceTurn(): void {
    if (this.screen !== 'playing' || this.activeModal) return;
    this.unlockAndStartAudio();

    // Complete tutorial if on step 3
    if (this.tutorialActive && this.tutorialStep >= 3) {
      this.tutorialActive = false;
    }

    // End of 1975?
    if (this.turn >= TIMELINE_YEARS.length - 1) {
      this.finishGame();
      return;
    }

    this.turn += 1;
    this.actionsTakenThisTurn = 0;
    this.selectedCardId = null;
    this.barterUsedThisTurn = false;

    // Economy & Institution Income
    const domesticRoutes = this.routes.filter((r) => r.status === 'domestic').length;
    const colonialRoutes = this.routes.filter((r) => r.status === 'colonial_export').length;
    const universities = this.countBuilding('university');
    const clinics = this.countBuilding('clinic');
    const archives = this.countBuilding('archive');

    const treasuryGain = 16 + domesticRoutes * 7 - colonialRoutes * 3;
    const diplomacyGain = 8 + archives * 2 + (this.getYear() >= 1955 ? 4 : 0);
    const eduGain = universities * 3;
    const healthGain = clinics * 3;
    const cultureGain = archives * 3;
    const sovDelta = colonialRoutes > 0 ? -2 : 3;

    // Brain drain check if no Civic Service Bonds active
    let brainDrainNote = '';
    if (this.civicBondsTurns > 0) {
      this.civicBondsTurns -= 1;
    } else if (this.skilledCorps > 2 && this.turn >= 2) {
      this.skilledCorps = Math.max(1, this.skilledCorps - 1);
      brainDrainNote = ' • 1 specialist left abroad (issue Civic Bonds to retain!)';
    }

    this.applyDelta({
      treasury: Math.max(8, treasuryGain),
      diplomacy: diplomacyGain,
      education: eduGain,
      health: healthGain,
      culture: cultureGain,
      sovereignty: sovDelta,
    });

    const newYear = this.getYear();
    if (newYear === 1955) {
      this.playSfx('summit');
    } else {
      this.playSfx('stamp');
    }

    this.showToast(
      `Year ${newYear}: +${Math.max(8, treasuryGain)} Treasury, +${diplomacyGain} Diplomacy${brainDrainNote}`
    );

    if (this.checkEarlyLoss()) {
      this.emitState();
      return;
    }

    // Trigger scheduled historical event if one exists for this year
    const scheduled = SCHEDULED_EVENTS[newYear];
    if (scheduled) {
      if (scheduled.conceptId && !this.seenConcepts.has(scheduled.conceptId)) {
        this.seenConcepts.add(scheduled.conceptId);
        this.activeModal = { kind: 'concept', conceptId: scheduled.conceptId };
        this.queuedModal = { kind: 'event', event: scheduled };
      } else {
        this.activeModal = { kind: 'event', event: scheduled };
      }
    }

    this.saveCheckpoint();
    this.emitState();
  }

  private buildOnProvince(
    prov: Province,
    cardId: 'build_university' | 'build_clinic' | 'fund_archive'
  ): void {
    const card = ACTION_CARDS.find((c) => c.id === cardId)!;
    const buildingMap: Record<typeof cardId, BuildingType> = {
      build_university: 'university',
      build_clinic: 'clinic',
      fund_archive: 'archive',
    };
    const bType = buildingMap[cardId];

    if (prov.buildings.includes(bType)) {
      this.playSfx('alert');
      this.showToast(`${prov.name} already has a ${this.formatBuildingName(bType)}. Choose another province.`);
      return;
    }

    if (this.treasury < card.treasuryCost || this.diplomacy < card.diplomacyCost) {
      this.playSfx('alert');
      this.showToast(`Need ${card.costLabel} to build ${card.title}.`);
      return;
    }

    this.treasury -= card.treasuryCost;
    this.diplomacy -= card.diplomacyCost;
    prov.buildings.push(bType);
    this.actionsTakenThisTurn += 1;
    this.selectedCardId = null;
    this.selectedProvinceId = prov.id;

    if (bType === 'university') {
      this.applyDelta({ education: 16, skilledCorps: 2 });
    } else if (bType === 'clinic') {
      this.applyDelta({ health: 16, skilledCorps: 1 });
    } else if (bType === 'archive') {
      this.applyDelta({ culture: 18, sovereignty: 6 });
    }

    this.playSfx('build');
    this.emit('vfx:province', prov.id);
    this.showToast(`${card.title} opened in ${prov.name}!`);

    if (this.tutorialActive && this.tutorialStep === 2) {
      this.tutorialStep = 3;
    }

    if (card.conceptId) {
      this.triggerConceptIfNew(card.conceptId);
    }

    this.saveCheckpoint();
    this.emitState();
  }

  private enactCivicBonds(): void {
    const card = ACTION_CARDS.find((c) => c.id === 'civic_bonds')!;
    this.treasury -= card.treasuryCost;
    this.diplomacy -= card.diplomacyCost;
    this.civicBondsTurns = Math.min(6, this.civicBondsTurns + 3);
    this.actionsTakenThisTurn += 1;
    this.applyDelta({ skilledCorps: 2, education: 8, health: 8 });
    this.playSfx('milestone');
    this.showToast('Civic Service Bonds issued! Skilled Corps protected for 3 turns.');
    this.triggerConceptIfNew('civic_service_bonds');
    this.saveCheckpoint();
    this.emitState();
  }

  private openBarterModal(neighborId: string): void {
    this.playSfx('paper');
    const modal: ActiveModal = { kind: 'barter', neighborId };
    if (!this.seenConcepts.has('bilateral_barter')) {
      this.seenConcepts.add('bilateral_barter');
      this.activeModal = { kind: 'concept', conceptId: 'bilateral_barter' };
      this.queuedModal = modal;
    } else {
      this.activeModal = modal;
    }
    this.emitState();
  }

  private openArbitrationModal(): void {
    this.playSfx('paper');
    const modal: ActiveModal = { kind: 'arbitration' };
    if (!this.seenConcepts.has('regional_arbitration')) {
      this.seenConcepts.add('regional_arbitration');
      this.activeModal = { kind: 'concept', conceptId: 'regional_arbitration' };
      this.queuedModal = modal;
    } else {
      this.activeModal = modal;
    }
    this.emitState();
  }

  private triggerConceptIfNew(conceptId: ConceptId): void {
    if (this.seenConcepts.has(conceptId)) return;
    this.seenConcepts.add(conceptId);
    if (!this.activeModal) {
      this.activeModal = { kind: 'concept', conceptId };
    }
  }

  private applyDelta(delta: Partial<ResourceDelta>): void {
    const prevReached = this.countReachedMilestones();
    if (delta.treasury) this.treasury = Math.max(0, this.treasury + delta.treasury);
    if (delta.diplomacy) this.diplomacy = Math.max(0, this.diplomacy + delta.diplomacy);
    if (delta.skilledCorps) this.skilledCorps = Math.max(0, this.skilledCorps + delta.skilledCorps);
    if (delta.education) this.education = this.clampMeter(this.education + delta.education);
    if (delta.health) this.health = this.clampMeter(this.health + delta.health);
    if (delta.culture) this.culture = this.clampMeter(this.culture + delta.culture);
    if (delta.sovereignty) this.sovereignty = this.clampMeter(this.sovereignty + delta.sovereignty);

    if (this.countReachedMilestones() > prevReached) {
      this.playSfx('milestone');
    }
  }

  private countReachedMilestones(): number {
    let n = 0;
    if (this.education >= MILESTONE_TARGET) n++;
    if (this.health >= MILESTONE_TARGET) n++;
    if (this.culture >= MILESTONE_TARGET) n++;
    if (this.sovereignty >= MILESTONE_TARGET) n++;
    return n;
  }

  private checkEarlyLoss(): boolean {
    if (this.sovereignty <= 0) {
      this.screen = 'gameover';
      this.outcome = 'dependency';
      this.outcomeSummary =
        'Sovereignty fell to zero under external pressure and colonial export drain. Try converting export railways early and upholding the Ten Principles of Bandung!';
      this.activeModal = null;
      this.playSfx('alert');
      deleteState(SAVE_KEY).catch(() => {});
      return true;
    }
    return false;
  }

  private finishGame(): void {
    this.screen = 'gameover';
    this.activeModal = null;
    const avg = (this.education + this.health + this.culture + this.sovereignty) / 4;
    const reached = this.countReachedMilestones();

    if (reached === 4) {
      this.outcome = 'renaissance';
      this.outcomeSummary =
        'Non-Aligned Renaissance! Between 1945 and 1975, your republic transformed colonial export tracks into thriving domestic infrastructure, hit every Education, Health, Culture, and Sovereignty milestone, and led the Bandung spirit with dignity.';
      this.playSfx('summit');
    } else if (avg >= 60 && this.sovereignty >= 55) {
      this.outcome = 'independent';
      this.outcomeSummary =
        'Independent Republic Established! Your nation preserved its sovereignty and built lasting universities, clinics, and archives. Play again to reach 75+ across all four pillars!';
      this.playSfx('milestone');
    } else {
      this.outcome = 'dependency';
      this.outcomeSummary =
        'Economic Strain by 1975. Your newly independent nation survived, but unfinished domestic rails and underfunded public institutions left key milestones short of 75. Try investing earlier in domestic rail and bilateral barter!';
      this.playSfx('alert');
    }

    const finalScore = this.computeScore();
    if (finalScore > this.bestScore) {
      this.bestScore = finalScore;
      saveState(BEST_SCORE_KEY, this.bestScore).catch(() => {});
    }
    deleteState(SAVE_KEY).catch(() => {});
    this.hasSavedRun = false;
    this.emitState();
  }

  private countBuilding(type: BuildingType): number {
    return this.provinces.reduce(
      (sum, p) => sum + (p.buildings.includes(type) ? 1 : 0),
      0
    );
  }

  private formatBuildingName(type: BuildingType): string {
    switch (type) {
      case 'university':
        return 'Public University';
      case 'clinic':
        return 'Health Clinic';
      case 'archive':
        return 'National Archive';
      case 'rail_hub':
        return 'Domestic Rail Hub';
    }
  }

  private clampMeter(v: number): number {
    return Math.max(0, Math.min(100, Math.round(v)));
  }

  private showToast(msg: string): void {
    this.toast = msg;
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toast = null;
      this.emitState();
    }, 4400);
  }

  private buildSavePayload(): SavedSession {
    return {
      schemaVersion: 1,
      turn: this.turn,
      treasury: this.treasury,
      diplomacy: this.diplomacy,
      skilledCorps: this.skilledCorps,
      civicBondsTurns: this.civicBondsTurns,
      education: this.education,
      health: this.health,
      culture: this.culture,
      sovereignty: this.sovereignty,
      provinces: this.provinces,
      routes: this.routes,
      seenConcepts: Array.from(this.seenConcepts),
      tutorialActive: this.tutorialActive,
      tutorialStep: this.tutorialStep,
      barterUsedThisTurn: this.barterUsedThisTurn,
    };
  }

  private saveCheckpoint(): void {
    if (this.screen !== 'playing') return;
    this.hasSavedRun = true;
    saveState(SAVE_KEY, this.buildSavePayload()).catch(() => {});
  }

  private emitState(): void {
    this.emit('state', this.getSnapshot());
  }

  public getTutorialStep() {
    return TUTORIAL_STEPS[Math.min(this.tutorialStep, TUTORIAL_STEPS.length - 1)];
  }

  public getConcept(id: ConceptId) {
    return CONCEPTS[id];
  }

  public dispose(): void {
    if (this.stopAutoSave) {
      this.stopAutoSave();
      this.stopAutoSave = null;
    }
    this.audio.dispose();
  }
}
