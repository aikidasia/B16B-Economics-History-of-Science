import {
  deleteState,
  loadState,
  registerAutoSave,
  saveState,
} from '@pillowfort/web-kit/platform';
import { SoundController } from '../audio';
import { BoardRenderer } from '../canvas/BoardRenderer';
import {
  BOYCOTT_DAYS,
  CONCEPTS,
  CONSTITUTIONAL_CLAUSES,
  LEGAL_CHAINS,
  LEGAL_PRECEDENTS,
  LEGISLATION_ITEMS,
  MONTGOMERY_HUBS,
  SITIN_STAGES,
} from '../data/content';
import {
  ActiveCarAnimation,
  ConceptId,
  FloatingNotice,
  GameHandle,
  GameRuntimeState,
  PhaseId,
  SavedProgress,
  ScreenState,
  SitInChoice,
} from '../types';

const SAVE_KEY = 'boycott_to_ballot_run_v1';
const HIGH_SCORE_KEY = 'boycott_to_ballot_high_score';
const COMMUTERS_PER_CAR = 12;

interface ModalSpec {
  kicker: string;
  title: string;
  bodyHtml: string;
  buttons: Array<{
    label: string;
    variant?: 'primary' | 'brass' | 'crimson' | 'default';
    onClick: () => void;
  }>;
}

export class GameController {
  private canvas: HTMLCanvasElement;
  private renderer: BoardRenderer;
  private sound: SoundController;

  // DOM elements
  private titleScreen = document.getElementById('title-screen') as HTMLElement;
  private topHud = document.getElementById('top-hud') as HTMLElement;
  private timelinePills = document.getElementById('timeline-pills') as HTMLElement;
  private statStrip = document.getElementById('stat-strip') as HTMLElement;
  private sidePanel = document.getElementById('side-panel') as HTMLElement;
  private legalBoardUi = document.getElementById('legal-board-ui') as HTMLElement;
  private tutorialBanner = document.getElementById('tutorial-banner') as HTMLElement;
  private tutTag = document.getElementById('tut-tag') as HTMLElement;
  private tutText = document.getElementById('tut-text') as HTMLElement;
  private btnTutNext = document.getElementById('btn-tut-next') as HTMLButtonElement;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnContinue = document.getElementById('btn-continue') as HTMLButtonElement;
  private btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnRestartHud = document.getElementById('btn-restart-hud') as HTMLButtonElement;
  private modalBackdrop = document.getElementById('modal-backdrop') as HTMLElement;
  private modalKicker = document.getElementById('modal-kicker') as HTMLElement;
  private modalTitle = document.getElementById('modal-title') as HTMLElement;
  private modalBody = document.getElementById('modal-body') as HTMLElement;
  private modalFooter = document.getElementById('modal-footer') as HTMLElement;

  // Game state
  private screen: ScreenState = 'title';
  private phase: PhaseId = 1;
  private dayIndex = 0;
  private gas = 9;
  private morale = 80;
  private totalDrivers = 4;
  private assignments: Record<string, number> = {};
  private meetingScheduled = false;
  private daysCoveredTotal = 0;
  private daysMissedStreak = 0;

  private sitInIndex = 0;
  private publicSupport = 52;
  private moralCoalition = 48;
  private disciplineScore = 60;

  private selectedPrecedentId: string | null = null;
  private selectedClauseId: string | null = null;
  private selectedLegislationId: string | null = null;
  private linkedChainIds: string[] = [];

  private score = 0;
  private highScore = 0;
  private seenConcepts = new Set<ConceptId>();
  private tutorialStep = 0; // 0=off, 1..3 active tutorial steps
  private tutorialDone = false;

  // Animation & runtime
  private time = 0;
  private paused = false;
  private rafId = 0;
  private lastTimestamp = 0;
  private hoveredHubId: string | null = null;
  private dispatchingAnim = 0;
  private cars: ActiveCarAnimation[] = [];
  private notices: FloatingNotice[] = [];
  private nextNoticeId = 1;
  private modalQueue: ModalSpec[] = [];
  private modalOpen = false;
  private savedRun: SavedProgress | null = null;
  private unsubscribeAutoSave: (() => void) | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.renderer = new BoardRenderer(canvas);
    this.sound = new SoundController();
    this.bindEvents();
    this.registerWindowHandle();
  }

  async init(): Promise<void> {
    await this.sound.init();
    this.updateMuteLabel();

    try {
      const savedHigh = await loadState<number>(HIGH_SCORE_KEY, 0);
      this.highScore = Number.isFinite(savedHigh) ? savedHigh : 0;
      const saved = await loadState<SavedProgress | null>(SAVE_KEY, null);
      if (saved && typeof saved === 'object' && saved.schemaVersion === 1) {
        this.savedRun = saved;
        this.btnContinue.classList.remove('hidden');
      }
    } catch {
      // Ignore storage errors
    }

    this.unsubscribeAutoSave = registerAutoSave(
      () => {
        if (this.screen !== 'playing') return {};
        return {
          [HIGH_SCORE_KEY]: Math.max(this.highScore, this.score),
          [SAVE_KEY]: this.buildSaveSnapshot(),
        };
      },
      { intervalMs: 12000 }
    );

    this.startLoop();
  }

  private buildSaveSnapshot(): SavedProgress {
    return {
      schemaVersion: 1,
      phase: this.phase,
      dayIndex: this.dayIndex,
      gas: this.gas,
      morale: this.morale,
      totalDrivers: this.totalDrivers,
      publicSupport: this.publicSupport,
      moralCoalition: this.moralCoalition,
      disciplineScore: this.disciplineScore,
      score: this.score,
      sitInIndex: this.sitInIndex,
      linkedChainIds: [...this.linkedChainIds],
      seenConcepts: Array.from(this.seenConcepts),
      tutorialDone: this.tutorialDone,
      daysCoveredTotal: this.daysCoveredTotal,
      daysMissedStreak: this.daysMissedStreak,
    };
  }

  private persistCheckpoint(): void {
    this.highScore = Math.max(this.highScore, this.score);
    void saveState(HIGH_SCORE_KEY, this.highScore);
    if (this.screen === 'playing') {
      void saveState(SAVE_KEY, this.buildSaveSnapshot());
    }
  }

  private registerWindowHandle(): void {
    const controller = this;
    const handle: GameHandle = {
      get state(): GameRuntimeState {
        return {
          screen: controller.screen,
          phase: controller.phase,
          score: controller.score,
          lives: Math.max(0, 2 - controller.daysMissedStreak),
          gas: controller.gas,
          morale: controller.morale,
          totalDrivers: controller.totalDrivers,
          dayIndex: controller.dayIndex,
          sitInIndex: controller.sitInIndex,
          linkedCount: controller.linkedChainIds.length,
          publicSupport: controller.publicSupport,
          moralCoalition: controller.moralCoalition,
          tutorialStep: controller.tutorialStep,
          modalOpen: controller.modalOpen,
          player: {
            phase: controller.phase,
            driversAssigned: controller.getAssignedDriverCount(),
            meetingScheduled: controller.meetingScheduled,
          },
        };
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.ceil(seconds / 0.016));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          controller.step(dt);
        }
        controller.renderFrame();
      },
      pause(): void {
        controller.paused = true;
      },
      resume(): void {
        controller.paused = false;
      },
    };
    window.game = handle;
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.renderer.resize());

    this.btnStart.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.play('stamp');
      this.startNewGame();
    });

    this.btnContinue.addEventListener('click', () => {
      if (!this.savedRun) return;
      this.sound.unlockAndStartBgm();
      this.sound.play('paper');
      this.restoreSavedGame(this.savedRun);
    });

    this.btnGlossary.addEventListener('click', () => {
      this.sound.play('paper');
      this.openGlossaryModal();
    });

    this.btnMute.addEventListener('click', () => {
      this.sound.toggleMute();
      this.updateMuteLabel();
    });

    this.btnRestartHud.addEventListener('click', () => {
      this.sound.play('click');
      this.showModal({
        kicker: 'CONFIRM RESTART',
        title: 'Restart Chronicle from 1955?',
        bodyHtml:
          '<p>Starting over resets your current carpool dispatch, sit-in coalition, and legal strategy progress back to Day 1 in Montgomery.</p>',
        buttons: [
          {
            label: 'Cancel',
            onClick: () => this.closeModal(),
          },
          {
            label: 'Restart Now',
            variant: 'crimson',
            onClick: () => {
              this.closeModal();
              this.startNewGame();
            },
          },
        ],
      });
    });

    this.btnTutNext.addEventListener('click', () => {
      this.sound.play('click');
      this.advanceTutorial(true);
    });

    // Canvas direct interaction for Montgomery Map hubs
    this.canvas.addEventListener('pointermove', (ev) => {
      if (this.screen !== 'playing' || this.phase !== 1 || this.modalOpen) {
        this.hoveredHubId = null;
        this.canvas.style.cursor = 'default';
        return;
      }
      const hit = this.renderer.hitTestHub(ev.clientX, ev.clientY);
      this.hoveredHubId = hit ? hit.id : null;
      this.canvas.style.cursor = hit ? 'pointer' : 'default';
    });

    this.canvas.addEventListener('pointerdown', (ev) => {
      this.sound.unlockAndStartBgm();
      if (this.screen !== 'playing' || this.phase !== 1 || this.modalOpen) return;
      const hit = this.renderer.hitTestHub(ev.clientX, ev.clientY);
      if (hit) {
        this.adjustHubDriver(hit.id, 1);
      }
    });

    window.addEventListener('keydown', (ev) => {
      if (ev.key === 'm' || ev.key === 'M') {
        this.sound.toggleMute();
        this.updateMuteLabel();
        return;
      }
      if (this.screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) {
        ev.preventDefault();
        this.sound.unlockAndStartBgm();
        this.sound.play('stamp');
        this.startNewGame();
        return;
      }
      if (this.modalOpen && (ev.key === 'Enter' || ev.key === 'Escape')) {
        const firstBtn = this.modalFooter.querySelector('button') as HTMLButtonElement | null;
        if (firstBtn) firstBtn.click();
        return;
      }
      if (this.screen === 'playing' && this.phase === 1 && !this.modalOpen) {
        if (ev.key === '1') this.adjustHubDriver('oak_park', 1);
        if (ev.key === '2') this.adjustHubDriver('centennial_hill', 1);
        if (ev.key === '3') this.adjustHubDriver('west_side', 1);
        if (ev.key === '4') this.adjustHubDriver('holt_street', 1);
        if (ev.key === 'Enter') this.dispatchDay();
      }
    });
  }

  private updateMuteLabel(): void {
    this.btnMute.textContent = this.sound.isMuted() ? 'Sound: Off' : 'Sound: On';
  }

  private startNewGame(): void {
    void deleteState(SAVE_KEY);
    this.savedRun = null;
    this.btnContinue.classList.add('hidden');

    this.screen = 'playing';
    this.phase = 1;
    this.dayIndex = 0;
    this.gas = 9;
    this.morale = 82;
    this.totalDrivers = 4;
    this.assignments = {};
    this.meetingScheduled = false;
    this.daysCoveredTotal = 0;
    this.daysMissedStreak = 0;

    this.sitInIndex = 0;
    this.publicSupport = 52;
    this.moralCoalition = 48;
    this.disciplineScore = 60;

    this.selectedPrecedentId = null;
    this.selectedClauseId = null;
    this.selectedLegislationId = null;
    this.linkedChainIds = [];

    this.score = 0;
    this.seenConcepts.clear();
    this.tutorialDone = false;
    this.tutorialStep = 1;
    this.modalQueue = [];
    this.closeModal();

    this.titleScreen.classList.add('hidden');
    this.topHud.classList.remove('hidden');

    this.rebuildCars();
    this.renderAllUI();
    this.persistCheckpoint();
  }

  private restoreSavedGame(save: SavedProgress): void {
    this.screen = 'playing';
    this.phase = save.phase;
    this.dayIndex = Math.max(0, Math.min(BOYCOTT_DAYS.length - 1, save.dayIndex));
    this.gas = Math.max(0, save.gas);
    this.morale = Math.max(10, Math.min(100, save.morale));
    this.totalDrivers = Math.max(3, save.totalDrivers);
    this.publicSupport = save.publicSupport;
    this.moralCoalition = save.moralCoalition;
    this.disciplineScore = save.disciplineScore;
    this.score = save.score;
    this.sitInIndex = Math.max(0, Math.min(SITIN_STAGES.length - 1, save.sitInIndex));
    this.linkedChainIds = Array.isArray(save.linkedChainIds) ? [...save.linkedChainIds] : [];
    this.seenConcepts = new Set(save.seenConcepts || []);
    this.tutorialDone = Boolean(save.tutorialDone);
    this.tutorialStep = this.tutorialDone ? 0 : 1;
    this.daysCoveredTotal = save.daysCoveredTotal || 0;
    this.daysMissedStreak = save.daysMissedStreak || 0;
    this.assignments = {};
    this.meetingScheduled = false;

    this.titleScreen.classList.add('hidden');
    this.topHud.classList.remove('hidden');

    this.rebuildCars();
    this.renderAllUI();
  }

  private getAssignedDriverCount(): number {
    let total = this.meetingScheduled ? 1 : 0;
    for (const v of Object.values(this.assignments)) {
      total += v;
    }
    return total;
  }

  private getRemainingDrivers(): number {
    return Math.max(0, this.totalDrivers - this.getAssignedDriverCount());
  }

  private getPlannedGasCost(): number {
    let cars = 0;
    for (const v of Object.values(this.assignments)) {
      cars += v;
    }
    return cars;
  }

  private adjustHubDriver(hubId: string, delta: number): void {
    if (this.phase !== 1 || this.screen !== 'playing') return;
    const current = this.assignments[hubId] || 0;

    if (delta > 0) {
      if (this.getRemainingDrivers() <= 0) {
        this.sound.play('alert');
        this.spawnNotice('NO DRIVERS LEFT', hubId, '#9B2C2C');
        return;
      }
      if (this.getPlannedGasCost() + 1 > this.gas) {
        this.sound.play('alert');
        this.spawnNotice('LOW GAS — USE CO-OP', hubId, '#9B2C2C');
        return;
      }
      if (current >= 2) {
        this.sound.play('click');
        return;
      }
      this.assignments[hubId] = current + 1;
      this.sound.play('dispatch');
      this.spawnNotice('+1 CARPOOL ASSIGNED', hubId, '#23535B');

      // Advance interactive tutorial when first car is assigned to Oak Park
      if (this.tutorialStep === 1 && hubId === 'oak_park') {
        this.advanceTutorial(false);
        this.triggerConceptIfNew('carpool_grid');
      } else if (this.tutorialStep === 1) {
        this.triggerConceptIfNew('carpool_grid');
      }
    } else if (delta < 0 && current > 0) {
      this.assignments[hubId] = current - 1;
      this.sound.play('click');
    }

    this.rebuildCars();
    this.renderAllUI();
  }

  private toggleMeeting(): void {
    if (this.phase !== 1 || this.screen !== 'playing') return;
    if (this.meetingScheduled) {
      this.meetingScheduled = false;
      this.sound.play('click');
    } else {
      if (this.getRemainingDrivers() <= 0) {
        this.sound.play('alert');
        this.spawnNotice('NEED 1 FREE DRIVER', 'holt_street', '#9B2C2C');
        return;
      }
      this.meetingScheduled = true;
      this.sound.play('paper');
      this.spawnNotice('MEETING SCHEDULED', 'holt_street', '#B6862C');
      this.triggerConceptIfNew('community_meetings');
    }
    this.renderAllUI();
  }

  private runGasCoop(): void {
    if (this.phase !== 1 || this.screen !== 'playing') return;
    if (this.morale < 12) {
      this.sound.play('alert');
      return;
    }
    this.morale = Math.max(5, this.morale - 10);
    this.gas += 3;
    this.sound.play('stamp');
    this.spawnNotice('+3 GAS CO-OP', 'holt_street', '#B6862C');
    this.triggerConceptIfNew('gas_rationing');
    this.renderAllUI();
  }

  private dispatchDay(): void {
    if (this.phase !== 1 || this.screen !== 'playing') return;
    const day = BOYCOTT_DAYS[this.dayIndex];
    const gasSpent = this.getPlannedGasCost();

    if (gasSpent === 0 && !this.meetingScheduled) {
      this.sound.play('alert');
      this.spawnNotice('ASSIGN AT LEAST 1 CAR', 'oak_park', '#9B2C2C');
      return;
    }

    // Complete tutorial on first dispatch
    if (this.tutorialStep > 0) {
      this.tutorialStep = 0;
      this.tutorialDone = true;
    }

    // Calculate commuter coverage
    let totalDemand = 0;
    let totalCovered = 0;
    for (const hub of MONTGOMERY_HUBS) {
      const demand = day.demands[hub.id] || 0;
      const assigned = this.assignments[hub.id] || 0;
      totalDemand += demand;
      totalCovered += Math.min(demand, assigned * COMMUTERS_PER_CAR);
    }

    const coveragePct = totalDemand > 0 ? Math.round((totalCovered / totalDemand) * 100) : 100;

    // Apply resource updates
    this.gas = Math.max(0, this.gas - gasSpent + 2 + day.gasBonus);
    let moraleDelta = 0;
    let meetingNote = '';

    if (coveragePct >= 75) {
      moraleDelta += 8;
      this.daysMissedStreak = 0;
      this.daysCoveredTotal += 1;
      this.score += 120 + coveragePct;
    } else if (coveragePct >= 50) {
      moraleDelta -= 4;
      this.daysMissedStreak = 0;
      this.daysCoveredTotal += 1;
      this.score += 70 + Math.round(coveragePct * 0.5);
    } else {
      moraleDelta -= 18;
      this.daysMissedStreak += 1;
      this.score += 20;
    }

    if (this.meetingScheduled) {
      moraleDelta += 18;
      this.totalDrivers = Math.min(7, this.totalDrivers + 1);
      meetingNote =
        '<div class="modal-callout"><strong>Holt Street Community Meeting</strong>Neighbors rallied together! Morale rose by +18 and 1 new Volunteer Driver joined your dispatch roster.</div>';
    }

    this.morale = Math.max(0, Math.min(100, this.morale + moraleDelta));
    this.dispatchingAnim = 1.0;
    this.sound.play(coveragePct >= 50 ? 'milestone' : 'alert');

    // Clear daily plan
    this.assignments = {};
    this.meetingScheduled = false;
    this.rebuildCars();

    // Check failure conditions
    if (this.morale <= 0 || this.daysMissedStreak >= 2) {
      this.triggerGameOver(
        this.morale <= 0
          ? 'Community Morale dropped to 0%. Regular Community Meetings at Holt Street Hall help keep neighbors encouraged during long boycotts.'
          : 'Too many commuters were left stranded two shifts in a row. Try spreading volunteer cars across the busiest hubs and using the Gas Co-op when fuel runs low.'
      );
      return;
    }

    const isLastDay = this.dayIndex >= BOYCOTT_DAYS.length - 1;
    const summaryHtml = `
      <div class="summary-grid">
        <div class="summary-stat"><div class="s-label">Commuters Covered</div><div class="s-val">${coveragePct}%</div></div>
        <div class="summary-stat"><div class="s-label">Morale Change</div><div class="s-val">${moraleDelta >= 0 ? '+' : ''}${moraleDelta}%</div></div>
        <div class="summary-stat"><div class="s-label">Gas Remaining</div><div class="s-val">${this.gas}</div></div>
        <div class="summary-stat"><div class="s-label">Active Drivers</div><div class="s-val">${this.totalDrivers}</div></div>
      </div>
      <p>${
        coveragePct >= 75
          ? 'Strong neighborhood coordination! Residents reached work on time and proved the boycott could hold steady.'
          : coveragePct >= 50
            ? 'Steady effort—most commuters reached downtown, though a few neighborhoods needed extra rides.'
            : 'Many riders had to walk long miles today. Keep coverage above 50% on the next shift to protect boycott momentum.'
      }</p>
      ${meetingNote}
    `;

    this.showModal({
      kicker: `DAY ${day.dayNumber} DISPATCH REPORT • ${day.dateLabel}`,
      title: isLastDay ? '381 Days Complete — Buses Integrated!' : `${day.headline}`,
      bodyHtml: summaryHtml,
      buttons: [
        {
          label: isLastDay ? 'Advance to Phase II (1960)' : 'Next Milestone Day',
          variant: 'primary',
          onClick: () => {
            this.closeModal();
            if (isLastDay) {
              this.enterPhase2();
            } else {
              this.dayIndex += 1;
              const nextDay = BOYCOTT_DAYS[this.dayIndex];
              this.renderAllUI();
              this.persistCheckpoint();
              if (nextDay.conceptTrigger) {
                this.triggerConceptIfNew(nextDay.conceptTrigger);
              }
            }
          },
        },
      ],
    });

    this.renderAllUI();
  }

  private enterPhase2(): void {
    this.phase = 2;
    this.sitInIndex = 0;
    this.score += 250;
    this.sound.play('milestone');
    this.renderAllUI();
    this.persistCheckpoint();
    this.triggerConceptIfNew('nonviolent_discipline');
  }

  private chooseSitInOption(choice: SitInChoice): void {
    if (this.phase !== 2 || this.screen !== 'playing') return;
    this.publicSupport = Math.max(10, Math.min(100, this.publicSupport + choice.supportDelta));
    this.moralCoalition = Math.max(10, Math.min(100, this.moralCoalition + choice.coalitionDelta));
    this.disciplineScore = Math.max(10, Math.min(100, this.disciplineScore + choice.disciplineDelta));
    this.score += choice.isOptimal ? 220 : 110;
    this.sound.play(choice.isOptimal ? 'stamp' : 'paper');

    const isLastStage = this.sitInIndex >= SITIN_STAGES.length - 1;
    const bodyHtml = `
      <div class="summary-grid">
        <div class="summary-stat"><div class="s-label">Public Support</div><div class="s-val">${choice.supportDelta >= 0 ? '+' : ''}${choice.supportDelta}%</div></div>
        <div class="summary-stat"><div class="s-label">Moral Coalition</div><div class="s-val">${choice.coalitionDelta >= 0 ? '+' : ''}${choice.coalitionDelta}%</div></div>
      </div>
      <p>${choice.feedbackBody}</p>
      <div class="modal-callout"><strong>Chronicler’s Note</strong>Nonviolent campaigns relied on preparation, clear roles, and calm dignity to build broad public trust.</div>
    `;

    this.showModal({
      kicker: `PHASE II OUTCOME • ${choice.toolTag.toUpperCase()}`,
      title: choice.feedbackTitle,
      bodyHtml,
      buttons: [
        {
          label: isLastStage ? 'Advance to Phase III (Courts to Congress)' : 'Next Strategic Step',
          variant: 'primary',
          onClick: () => {
            this.closeModal();
            if (isLastStage) {
              this.enterPhase3();
            } else {
              this.sitInIndex += 1;
              const nextStage = SITIN_STAGES[this.sitInIndex];
              this.renderAllUI();
              this.persistCheckpoint();
              if (nextStage.conceptTrigger) {
                this.triggerConceptIfNew(nextStage.conceptTrigger);
              }
            }
          },
        },
      ],
    });
    this.renderAllUI();
  }

  private enterPhase3(): void {
    this.phase = 3;
    this.selectedPrecedentId = null;
    this.selectedClauseId = null;
    this.selectedLegislationId = null;
    this.score += 250;
    this.sound.play('milestone');
    this.renderAllUI();
    this.persistCheckpoint();
    this.triggerConceptIfNew('legal_precedent');
  }

  private selectLegalItem(col: 'precedent' | 'clause' | 'legislation', id: string): void {
    if (this.phase !== 3 || this.screen !== 'playing') return;
    if (this.isLegalItemLinked(col, id)) return;

    this.sound.play('paper');
    if (col === 'precedent') {
      this.selectedPrecedentId = this.selectedPrecedentId === id ? null : id;
    } else if (col === 'clause') {
      this.selectedClauseId = this.selectedClauseId === id ? null : id;
    } else {
      this.selectedLegislationId = this.selectedLegislationId === id ? null : id;
    }
    this.renderAllUI();
  }

  private isLegalItemLinked(col: 'precedent' | 'clause' | 'legislation', id: string): boolean {
    for (const chainId of this.linkedChainIds) {
      const chain = LEGAL_CHAINS.find((c) => c.id === chainId);
      if (!chain) continue;
      if (col === 'precedent' && chain.precedentId === id) return true;
      if (col === 'clause' && chain.clauseId === id) return true;
      if (col === 'legislation' && chain.legislationId === id) return true;
    }
    return false;
  }

  private attemptLegalLink(): void {
    if (!this.selectedPrecedentId || !this.selectedClauseId || !this.selectedLegislationId) {
      this.sound.play('alert');
      return;
    }

    const match = LEGAL_CHAINS.find(
      (c) =>
        c.precedentId === this.selectedPrecedentId &&
        c.clauseId === this.selectedClauseId &&
        c.legislationId === this.selectedLegislationId
    );

    if (match) {
      this.linkedChainIds.push(match.id);
      this.selectedPrecedentId = null;
      this.selectedClauseId = null;
      this.selectedLegislationId = null;
      this.score += 300;
      this.sound.play('milestone');

      const allDone = this.linkedChainIds.length >= LEGAL_CHAINS.length;
      this.showModal({
        kicker: 'PRECEDENT LINKED • LEGAL CHAIN VERIFIED',
        title: allDone ? 'Historic Arc Complete (1955–1965)!' : 'Constitutional Bridge Verified!',
        bodyHtml: `
          <p>${match.explanation}</p>
          <div class="modal-callout"><strong>Real-World Civic Lesson</strong>Court rulings, Constitutional Amendments, and grassroots marches worked together to transform local courage into federal law.</div>
        `,
        buttons: [
          {
            label: allDone ? 'View Victory Chronicle' : 'Continue Linking',
            variant: 'primary',
            onClick: () => {
              this.closeModal();
              if (allDone) {
                this.triggerVictory();
              } else {
                this.renderAllUI();
                this.persistCheckpoint();
              }
            },
          },
        ],
      });
      this.renderAllUI();
    } else {
      this.sound.play('alert');
      this.score = Math.max(0, this.score - 25);
      this.showModal({
        kicker: 'CHECK THE LEGAL CHAIN',
        title: 'Not Quite a Match — Try Another Link',
        bodyHtml: `
          <p>Look closely at what each court case addressed:</p>
          <ul>
            <li><strong>Brown v. Board (1954)</strong> used the <strong>14th Amendment</strong> to challenge school & workplace inequality.</li>
            <li><strong>Browder v. Gayle (1956)</strong> ended segregated public transit and helped inspire the <strong>Public Accommodations</strong> protections.</li>
            <li><strong>Smith v. Allwright (1944)</strong> used the <strong>15th Amendment</strong> to protect voting rights, culminating in the <strong>1965 Voting Rights Act</strong>.</li>
          </ul>
        `,
        buttons: [
          {
            label: 'Adjust Selection',
            variant: 'brass',
            onClick: () => this.closeModal(),
          },
        ],
      });
    }
  }

  private triggerVictory(): void {
    this.screen = 'victory';
    this.highScore = Math.max(this.highScore, this.score);
    void saveState(HIGH_SCORE_KEY, this.highScore);
    void deleteState(SAVE_KEY);
    this.sound.play('milestone');
    this.renderAllUI();

    const rank =
      this.score >= 2100
        ? 'Gold Civic Chronicler'
        : this.score >= 1600
          ? 'Silver Civic Chronicler'
          : 'Bronze Civic Chronicler';

    this.showModal({
      kicker: '1955–1965 CHRONICLE COMPLETE',
      title: `Victory: ${rank}`,
      bodyHtml: `
        <p>You guided the movement from neighborhood carpool manifests in Montgomery through disciplined youth sit-ins to the 1964 Civil Rights Act and 1965 Voting Rights Act.</p>
        <div class="summary-grid">
          <div class="summary-stat"><div class="s-label">Final Score</div><div class="s-val">${this.score}</div></div>
          <div class="summary-stat"><div class="s-label">Best Score</div><div class="s-val">${this.highScore}</div></div>
          <div class="summary-stat"><div class="s-label">Moral Coalition</div><div class="s-val">${this.moralCoalition}%</div></div>
          <div class="summary-stat"><div class="s-label">Legal Chains</div><div class="s-val">${this.linkedChainIds.length}/3</div></div>
        </div>
        <div class="modal-callout"><strong>For Students & Families</strong>Every major breakthrough depended on everyday people organizing logistics, practicing calm discipline, and using constitutional law together.</div>
      `,
      buttons: [
        {
          label: 'Review Glossary',
          onClick: () => {
            this.closeModal();
            this.openGlossaryModal();
          },
        },
        {
          label: 'Play Again',
          variant: 'primary',
          onClick: () => {
            this.closeModal();
            this.startNewGame();
          },
        },
      ],
    });
  }

  private triggerGameOver(reason: string): void {
    this.screen = 'gameover';
    void deleteState(SAVE_KEY);
    this.sound.play('alert');
    this.renderAllUI();

    this.showModal({
      kicker: 'CAMPAIGN STALLED • 1955–1956',
      title: 'The Carpool Network Needs Reorganization',
      bodyHtml: `
        <p>${reason}</p>
        <div class="modal-callout"><strong>Organizing Tip</strong>Balance your volunteer drivers across the highest-demand hubs, trade a little Morale at the Gas Co-op before fuel hits zero, and schedule a Community Meeting at Holt Street Hall to recruit extra drivers!</div>
      `,
      buttons: [
        {
          label: 'Restart Chronicle',
          variant: 'primary',
          onClick: () => {
            this.closeModal();
            this.startNewGame();
          },
        },
      ],
    });
  }

  private triggerConceptIfNew(id: ConceptId): void {
    if (this.seenConcepts.has(id)) return;
    this.seenConcepts.add(id);
    const note = CONCEPTS[id];
    this.sound.play('paper');
    this.showModal({
      kicker: `FIELD NOTE UNLOCKED • ${note.eraTag}`,
      title: note.term,
      bodyHtml: `
        <p><strong>Plain-Language Meaning:</strong> ${note.plainDefinition}</p>
        <p><strong>Why It Mattered:</strong> ${note.whyItMattered}</p>
        <div class="modal-callout"><strong>Real-World Civic Tool</strong>${note.realWorldTool}</div>
      `,
      buttons: [
        {
          label: 'Got It — Continue',
          variant: 'primary',
          onClick: () => this.closeModal(),
        },
      ],
    });
  }

  private openGlossaryModal(): void {
    const items = Object.values(CONCEPTS)
      .map((c) => {
        const unlocked = this.seenConcepts.has(c.id);
        return `
          <div class="glossary-item">
            <div style="font-family: SpaceMono, monospace; font-size: 10.5px; color: var(--teal);">${c.eraTag} ${unlocked ? '• UNLOCKED' : '• PREVIEW'}</div>
            <div style="font-weight: 700; font-size: 16px; margin: 2px 0;">${c.term}</div>
            <div style="font-size: 14px; color: var(--ink-muted);">${c.plainDefinition}</div>
          </div>
        `;
      })
      .join('');

    this.showModal({
      kicker: 'K–12 & FAMILY REFERENCE',
      title: 'Chronicler’s Civic Glossary',
      bodyHtml: items,
      buttons: [
        {
          label: 'Close Glossary',
          variant: 'primary',
          onClick: () => this.closeModal(),
        },
      ],
    });
  }

  private advanceTutorial(fromButton: boolean): void {
    if (this.tutorialStep === 1) {
      this.tutorialStep = 2;
      if (fromButton) {
        this.triggerConceptIfNew('carpool_grid');
      }
    } else if (this.tutorialStep === 2) {
      this.tutorialStep = 3;
    } else {
      this.tutorialStep = 0;
      this.tutorialDone = true;
    }
    this.renderAllUI();
  }

  private showModal(spec: ModalSpec): void {
    if (this.modalOpen) {
      this.modalQueue.push(spec);
      return;
    }
    this.presentModal(spec);
  }

  private presentModal(spec: ModalSpec): void {
    this.modalOpen = true;
    this.modalKicker.textContent = spec.kicker;
    this.modalTitle.textContent = spec.title;
    this.modalBody.innerHTML = spec.bodyHtml;
    this.modalFooter.innerHTML = '';

    for (const b of spec.buttons) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `btn ${b.variant && b.variant !== 'default' ? `btn-${b.variant}` : ''}`;
      btn.textContent = b.label;
      btn.addEventListener('click', () => {
        this.sound.play('click');
        b.onClick();
      });
      this.modalFooter.appendChild(btn);
    }

    this.modalBackdrop.classList.remove('hidden');
  }

  private closeModal(): void {
    this.modalOpen = false;
    this.modalBackdrop.classList.add('hidden');
    if (this.modalQueue.length > 0) {
      const next = this.modalQueue.shift()!;
      this.presentModal(next);
    }
  }

  private spawnNotice(text: string, hubId: string, color: string): void {
    const hub = MONTGOMERY_HUBS.find((h) => h.id === hubId) || MONTGOMERY_HUBS[0];
    this.notices.push({
      id: this.nextNoticeId++,
      text,
      nx: hub.nx,
      ny: hub.ny,
      color,
      age: 0,
      duration: 1.5,
    });
  }

  private rebuildCars(): void {
    const nextCars: ActiveCarAnimation[] = [];
    for (const hub of MONTGOMERY_HUBS) {
      const count = this.assignments[hub.id] || 0;
      for (let i = 0; i < count; i++) {
        nextCars.push({
          hubId: hub.id,
          progress: (i * 0.45 + 0.12) % 1,
          direction: i % 2 === 0 ? 1 : -1,
          speed: 0.22 + i * 0.05,
          laneOffset: i === 0 ? -6 : 8,
        });
      }
    }
    this.cars = nextCars;
  }

  private renderAllUI(): void {
    if (this.screen === 'title') {
      this.topHud.classList.add('hidden');
      this.sidePanel.classList.add('hidden');
      this.legalBoardUi.classList.add('hidden');
      this.tutorialBanner.classList.add('hidden');
      return;
    }

    this.renderTopHud();
    this.renderTutorialBanner();

    if (this.phase === 1) {
      this.legalBoardUi.classList.add('hidden');
      this.sidePanel.classList.remove('hidden');
      this.sidePanel.classList.remove('wide-panel');
      this.renderPhase1Panel();
    } else if (this.phase === 2) {
      this.legalBoardUi.classList.add('hidden');
      this.sidePanel.classList.remove('hidden');
      this.sidePanel.classList.remove('wide-panel');
      this.renderPhase2Panel();
    } else {
      this.sidePanel.classList.add('hidden');
      this.legalBoardUi.classList.remove('hidden');
      this.renderPhase3Board();
    }
  }

  private renderTopHud(): void {
    const phases: Array<{ id: PhaseId; label: string }> = [
      { id: 1, label: 'I. 1955 Carpool' },
      { id: 2, label: 'II. 1960 Sit-Ins' },
      { id: 3, label: 'III. 1964–65 Laws' },
    ];
    this.timelinePills.innerHTML = phases
      .map((p) => {
        const cls = p.id === this.phase ? 'active' : p.id < this.phase ? 'done' : '';
        return `<span class="era-pill ${cls}">${p.id < this.phase ? '✓ ' : ''}${p.label}</span>`;
      })
      .join('');

    if (this.phase === 1) {
      const day = BOYCOTT_DAYS[this.dayIndex];
      const gasWarn = this.gas <= 2 ? 'warn' : '';
      const moraleWarn = this.morale <= 35 ? 'warn' : '';
      this.statStrip.innerHTML = `
        <div class="stat-badge"><span class="label">Day</span><span class="val">${day.dayNumber}/381</span></div>
        <div class="stat-badge ${gasWarn}"><span class="label">Gas</span><span class="val">${this.gas}</span></div>
        <div class="stat-badge ${moraleWarn}"><span class="label">Morale</span><span class="val">${this.morale}%</span></div>
        <div class="stat-badge"><span class="label">Drivers</span><span class="val">${this.getRemainingDrivers()}/${this.totalDrivers}</span></div>
        <div class="stat-badge"><span class="label">Score</span><span class="val">${this.score}</span></div>
      `;
    } else if (this.phase === 2) {
      this.statStrip.innerHTML = `
        <div class="stat-badge"><span class="label">Step</span><span class="val">${this.sitInIndex + 1}/3</span></div>
        <div class="stat-badge"><span class="label">Support</span><span class="val">${this.publicSupport}%</span></div>
        <div class="stat-badge"><span class="label">Coalition</span><span class="val">${this.moralCoalition}%</span></div>
        <div class="stat-badge"><span class="label">Score</span><span class="val">${this.score}</span></div>
      `;
    } else {
      this.statStrip.innerHTML = `
        <div class="stat-badge"><span class="label">Linked Chains</span><span class="val">${this.linkedChainIds.length}/3</span></div>
        <div class="stat-badge"><span class="label">Coalition</span><span class="val">${this.moralCoalition}%</span></div>
        <div class="stat-badge"><span class="label">Score</span><span class="val">${this.score}</span></div>
      `;
    }
  }

  private renderTutorialBanner(): void {
    if (this.phase !== 1 || this.tutorialStep === 0 || this.screen !== 'playing') {
      this.tutorialBanner.classList.add('hidden');
      return;
    }
    this.tutorialBanner.classList.remove('hidden');
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    const verb = isTouch ? 'Tap' : 'Click';

    if (this.tutorialStep === 1) {
      this.tutTag.textContent = 'TUTORIAL • STEP 1 OF 3';
      this.tutText.textContent = `Welcome, Chronicler! ${verb} Oak Park on the map (or press +1 Car) to assign your first volunteer carpool driver.`;
      this.btnTutNext.textContent = 'Next Tip';
    } else if (this.tutorialStep === 2) {
      this.tutTag.textContent = 'TUTORIAL • STEP 2 OF 3';
      this.tutText.textContent = `Great! Each car covers ${COMMUTERS_PER_CAR} commuters and uses 1 Gas. Assign drivers to other hubs, or schedule a Holt Street Meeting to boost Morale.`;
      this.btnTutNext.textContent = 'Next Tip';
    } else {
      this.tutTag.textContent = 'TUTORIAL • STEP 3 OF 3';
      this.tutText.textContent = `When your routes are ready, press "Dispatch Day" in the Manifest to run the shift and advance toward Day 381!`;
      this.btnTutNext.textContent = 'Got It';
    }
  }

  private renderPhase1Panel(): void {
    const day = BOYCOTT_DAYS[this.dayIndex];
    const gasCost = this.getPlannedGasCost();

    const hubRowsHtml = MONTGOMERY_HUBS.map((hub) => {
      const demand = day.demands[hub.id] || 0;
      const assigned = this.assignments[hub.id] || 0;
      const covered = Math.min(demand, assigned * COMMUTERS_PER_CAR);
      const pct = demand > 0 ? Math.round((covered / demand) * 100) : 100;
      const isTutTarget = this.tutorialStep === 1 && hub.id === 'oak_park';
      return `
        <div class="hub-card ${isTutTarget ? 'highlighted' : ''}">
          <div class="hub-card-top">
            <span class="hub-name">${hub.name}</span>
            <span class="hub-meta">${covered}/${demand} riders (${pct}%)</span>
          </div>
          <div class="hub-controls">
            <div class="coverage-bar">
              <div class="coverage-fill ${pct >= 100 ? 'full' : ''}" style="width: ${pct}%"></div>
            </div>
            <button class="btn btn-sm" data-hub-dec="${hub.id}" ${assigned <= 0 ? 'disabled' : ''}>-1</button>
            <button class="btn btn-sm btn-primary" data-hub-inc="${hub.id}" ${assigned >= 2 || this.getRemainingDrivers() <= 0 || gasCost + 1 > this.gas ? 'disabled' : ''}>+1 Car</button>
          </div>
        </div>
      `;
    }).join('');

    this.sidePanel.innerHTML = `
      <div class="panel-header">
        <div>
          <div class="kicker">DISPATCH MANIFEST • ${day.dateLabel}</div>
          <h2>Day ${day.dayNumber}: ${day.headline}</h2>
        </div>
      </div>
      <div class="panel-body">
        <div class="event-dispatch">
          <strong>Daily Dispatch Bulletin</strong>
          ${day.eventSummary}
        </div>
        ${hubRowsHtml}
        <div class="hub-card">
          <div class="hub-card-top">
            <span class="hub-name">Holt Street Community Meeting</span>
            <span class="hub-meta">1 Driver • +18 Morale & +1 Driver</span>
          </div>
          <div class="hub-controls">
            <span class="hub-meta">${this.meetingScheduled ? 'Scheduled for tonight' : 'Boosts morale & recruits volunteers'}</span>
            <button id="btn-meeting" class="btn btn-sm ${this.meetingScheduled ? 'btn-brass' : ''}" type="button">
              ${this.meetingScheduled ? 'Cancel' : 'Schedule'}
            </button>
          </div>
        </div>
      </div>
      <div class="panel-footer">
        <button id="btn-gas-coop" class="btn btn-sm" type="button" title="Trade 10% Morale for +3 Gas" ${this.morale < 12 ? 'disabled' : ''}>
          Gas Co-op (+3)
        </button>
        <button id="btn-dispatch" class="btn btn-brass" type="button">
          Dispatch Day (-${gasCost} Gas)
        </button>
      </div>
    `;

    this.sidePanel.querySelectorAll<HTMLButtonElement>('[data-hub-inc]').forEach((btn) => {
      btn.addEventListener('click', () => this.adjustHubDriver(btn.dataset.hubInc!, 1));
    });
    this.sidePanel.querySelectorAll<HTMLButtonElement>('[data-hub-dec]').forEach((btn) => {
      btn.addEventListener('click', () => this.adjustHubDriver(btn.dataset.hubDec!, -1));
    });
    const btnMeeting = this.sidePanel.querySelector('#btn-meeting');
    btnMeeting?.addEventListener('click', () => this.toggleMeeting());
    const btnGasCoop = this.sidePanel.querySelector('#btn-gas-coop');
    btnGasCoop?.addEventListener('click', () => this.runGasCoop());
    const btnDispatch = this.sidePanel.querySelector('#btn-dispatch');
    btnDispatch?.addEventListener('click', () => this.dispatchDay());
  }

  private renderPhase2Panel(): void {
    const stage = SITIN_STAGES[this.sitInIndex];
    const checklistHtml = stage.checklist
      .map((item) => `<li style="margin-bottom: 3px;">✓ ${item}</li>`)
      .join('');

    const choicesHtml = stage.choices
      .map(
        (ch) => `
          <button class="choice-card" type="button" data-choice-id="${ch.id}">
            <div class="choice-title">${ch.title}</div>
            <div class="choice-desc">${ch.description}</div>
            <div class="choice-tags">
              <span class="tag-chip">${ch.toolTag}</span>
            </div>
          </button>
        `
      )
      .join('');

    this.sidePanel.innerHTML = `
      <div class="panel-header">
        <div>
          <div class="kicker">STEP ${stage.stepNumber} OF 3 • ${stage.yearLabel}</div>
          <h2>${stage.title}</h2>
        </div>
      </div>
      <div class="panel-body">
        <div class="event-dispatch">
          <strong>${stage.location}</strong>
          ${stage.briefing}
        </div>
        <div class="hub-card">
          <div class="hub-meta" style="color: var(--teal); font-weight: 700;">NONVIOLENT DISCIPLINE CHECKLIST</div>
          <ul style="margin: 4px 0 0 0; padding-left: 16px; font-size: 13px; line-height: 1.35;">
            ${checklistHtml}
          </ul>
        </div>
        ${choicesHtml}
      </div>
    `;

    this.sidePanel.querySelectorAll<HTMLButtonElement>('[data-choice-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ch = stage.choices.find((c) => c.id === btn.dataset.choiceId);
        if (ch) this.chooseSitInOption(ch);
      });
    });
  }

  private renderPhase3Board(): void {
    const canLink = Boolean(
      this.selectedPrecedentId && this.selectedClauseId && this.selectedLegislationId
    );

    const col1 = LEGAL_PRECEDENTS.map((item) => {
      const linked = this.isLegalItemLinked('precedent', item.id);
      const selected = this.selectedPrecedentId === item.id;
      return `
        <button class="legal-card ${linked ? 'linked' : selected ? 'selected' : ''}" type="button" data-col="precedent" data-id="${item.id}" ${linked ? 'disabled' : ''}>
          <div class="legal-card-year">${linked ? '✓ LINKED • ' : ''}${item.year} COURT RULING</div>
          <div class="legal-card-title">${item.title}</div>
          <div class="legal-card-sub">${item.summary}</div>
        </button>
      `;
    }).join('');

    const col2 = CONSTITUTIONAL_CLAUSES.map((item) => {
      const linked = this.isLegalItemLinked('clause', item.id);
      const selected = this.selectedClauseId === item.id;
      return `
        <button class="legal-card ${linked ? 'linked' : selected ? 'selected' : ''}" type="button" data-col="clause" data-id="${item.id}" ${linked ? 'disabled' : ''}>
          <div class="legal-card-year">${linked ? '✓ LINKED • ' : ''}${item.tag}</div>
          <div class="legal-card-title">${item.title}</div>
          <div class="legal-card-sub">${item.summary}</div>
        </button>
      `;
    }).join('');

    const col3 = LEGISLATION_ITEMS.map((item) => {
      const linked = this.isLegalItemLinked('legislation', item.id);
      const selected = this.selectedLegislationId === item.id;
      return `
        <button class="legal-card ${linked ? 'linked' : selected ? 'selected' : ''}" type="button" data-col="legislation" data-id="${item.id}" ${linked ? 'disabled' : ''}>
          <div class="legal-card-year">${linked ? '✓ LINKED • ' : ''}${item.year} FEDERAL LAW</div>
          <div class="legal-card-title">${item.title}</div>
          <div class="legal-card-sub">${item.summary}</div>
        </button>
      `;
    }).join('');

    this.legalBoardUi.innerHTML = `
      <div class="panel-header">
        <div>
          <div class="kicker">PHASE III • LEGAL-TO-LEGISLATIVE STRATEGY BOARD (1954–1965)</div>
          <h2>Link Court Precedents → Constitutional Clauses → Historic Laws</h2>
        </div>
        <span class="era-pill active">${this.linkedChainIds.length} / 3 Linked</span>
      </div>
      <div class="legal-grid">
        <div class="legal-col">
          <div class="legal-col-title">1. Court Precedent</div>
          ${col1}
        </div>
        <div class="legal-col">
          <div class="legal-col-title">2. Constitutional Bridge</div>
          ${col2}
        </div>
        <div class="legal-col">
          <div class="legal-col-title">3. Legislative Breakthrough</div>
          ${col3}
        </div>
      </div>
      <div class="panel-footer">
        <span style="font-size: 13.5px; color: var(--ink-muted);">
          Select one card from each column, then verify the constitutional chain.
        </span>
        <button id="btn-verify-link" class="btn btn-brass" type="button" ${canLink ? '' : 'disabled'}>
          Verify Legal Chain
        </button>
      </div>
    `;

    this.legalBoardUi.querySelectorAll<HTMLButtonElement>('[data-col]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const col = btn.dataset.col as 'precedent' | 'clause' | 'legislation';
        this.selectLegalItem(col, btn.dataset.id!);
      });
    });
    const btnVerify = this.legalBoardUi.querySelector('#btn-verify-link');
    btnVerify?.addEventListener('click', () => this.attemptLegalLink());
  }

  private startLoop(): void {
    this.lastTimestamp = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - this.lastTimestamp) / 1000));
      this.lastTimestamp = now;
      if (!this.paused) {
        this.step(dt);
      }
      this.renderFrame();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private step(dt: number): void {
    this.time += dt;
    if (this.dispatchingAnim > 0) {
      this.dispatchingAnim = Math.max(0, this.dispatchingAnim - dt);
    }

    for (const car of this.cars) {
      car.progress += car.speed * car.direction * dt;
      if (car.progress >= 1) {
        car.progress = 1;
        car.direction = -1;
      } else if (car.progress <= 0) {
        car.progress = 0;
        car.direction = 1;
      }
    }

    for (let i = this.notices.length - 1; i >= 0; i--) {
      this.notices[i].age += dt;
      if (this.notices[i].age >= this.notices[i].duration) {
        this.notices.splice(i, 1);
      }
    }
  }

  private renderFrame(): void {
    const day = BOYCOTT_DAYS[this.dayIndex] || BOYCOTT_DAYS[0];
    this.renderer.render({
      screen: this.screen,
      phase: this.phase,
      time: this.time,
      dayDemands: day.demands,
      assignments: this.assignments,
      meetingScheduled: this.meetingScheduled,
      highlightedHubId: this.tutorialStep === 1 ? 'oak_park' : null,
      hoveredHubId: this.hoveredHubId,
      dispatchingAnim: this.dispatchingAnim,
      cars: this.cars,
      notices: this.notices,
      sitInIndex: this.sitInIndex,
      publicSupport: this.publicSupport,
      moralCoalition: this.moralCoalition,
      disciplineScore: this.disciplineScore,
      linkedChainCount: this.linkedChainIds.length,
    });
  }

  dispose(): void {
    cancelAnimationFrame(this.rafId);
    this.unsubscribeAutoSave?.();
    this.sound.dispose();
  }
}
