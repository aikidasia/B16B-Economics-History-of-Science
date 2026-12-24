import {
  deleteState,
  loadState,
  registerAutoSave,
  saveState,
} from '@pillowfort/web-kit/platform';
import { ArchiveAudio } from './audioManager';
import {
  AMENDMENT_FOLDERS,
  ERAS,
  EVIDENCE_CARDS,
  GLOSSARY_TERMS,
  SCHOOL_PROJECTS,
} from './data/archiveData';
import { DeskCanvas } from './deskCanvas';
import type {
  AmendmentId,
  EvidenceCard,
  GameScreen,
  GameStateSnapshot,
  SaveData,
  SchoolProject,
} from './types';

const SAVE_KEY = 'reconstruction_archive_save_v1';
const HIGH_SCORE_KEY = 'reconstruction_archive_high_score';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  cardIndex: 0,
  funding: 50,
  totalFundingEarned: 50,
  integrity: 100,
  score: 0,
  authenticatedCount: 0,
  forgeriesCaught: 0,
  mistakes: 0,
  tutorialDone: false,
  seenTerms: [],
  fundedSchools: [],
  filedByAmendment: {
    '13th': 0,
    '14th': 0,
    '15th': 0,
  },
};

interface TutorialStep {
  title: string;
  body: string;
  icon: string;
}

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: 'Welcome, Constitutional Archivist!',
    body: 'Your desk holds historical evidence from the Reconstruction era (1865–1877) and its Civil Rights legacy. Inspect each parchment document carefully—watch the date, quote, and highlighted Civic Terms.',
    icon: 'assets/sprites/seal_emerald.png',
  },
  {
    title: 'Match Authentic Documents to an Amendment',
    body: 'On the right tray, choose which Reconstruction Amendment folder matches the evidence: the 13th (Abolition of Slavery), 14th (Birthright Citizenship & Equal Protection), or 15th (Voting Rights).',
    icon: 'assets/sprites/folder_amendment.png',
  },
  {
    title: 'Stamp Authentic Papers — or Flag Forgeries!',
    body: 'Once you select the right folder, press "Apply Emerald Seal" to authenticate it and earn School Funding ($). If a document has an impossible date or false claim, press "Flag Forgery" instead!',
    icon: 'assets/sprites/stamp_reject.png',
  },
  {
    title: 'Fund Community Schools & HBCUs',
    body: 'Spend your earned School Funding in the "Schools & HBCUs" tab to build Freedmen’s classrooms and historic universities like Howard, Fisk, and Morehouse—unlocking milestone stories!',
    icon: 'assets/sprites/school_emblem.png',
  },
];

type ActiveModal =
  | { type: 'none' }
  | { type: 'term'; termId: string }
  | { type: 'glossary' }
  | { type: 'milestone'; school: SchoolProject }
  | { type: 'era_complete'; completedEraIndex: number };

class ReconstructionArchiveGame {
  private uiRoot: HTMLElement;
  private deskCanvas: DeskCanvas;
  private audio: ArchiveAudio;

  private screen: GameScreen = 'title';
  private save: SaveData = structuredClone(DEFAULT_SAVE);
  private hasSavedRun = false;
  private highScore = 0;

  private selectedAmendment: AmendmentId | null = null;
  private activeTab: 'folders' | 'schools' = 'folders';
  private cardResolved = false;
  private lastStampKind: 'none' | 'emerald' | 'crimson' = 'none';
  private feedback: { kind: 'info' | 'correct' | 'mistake'; text: string } = {
    kind: 'info',
    text: 'Select a Constitutional Amendment folder, then apply the Emerald Seal—or Flag Forgery if the document is false.',
  };

  private tutorialStep = -1; // -1 = inactive, 0..3 = active step
  private modal: ActiveModal = { type: 'none' };
  private paused = false;
  private rafId = 0;
  private lastTimestamp = 0;
  private lastGamepadButtons: boolean[] = [];
  private gamepadCooldown = 0;
  private unsubscribeAutoSave: (() => void) | null = null;

  constructor() {
    const canvas = document.getElementById('desk-canvas') as HTMLCanvasElement | null;
    const uiRoot = document.getElementById('ui-root');
    if (!canvas || !uiRoot) {
      throw new Error('Missing #desk-canvas or #ui-root');
    }
    this.uiRoot = uiRoot;
    this.deskCanvas = new DeskCanvas(canvas);
    this.audio = new ArchiveAudio();

    this.attachInputListeners();
    this.registerWindowHandle();
    this.hydrateSavedData();
    this.renderUI();
    this.startLoop();
  }

  private async hydrateSavedData(): Promise<void> {
    try {
      const [loaded, savedHigh] = await Promise.all([
        loadState<Partial<SaveData> | null>(SAVE_KEY, null),
        loadState<number>(HIGH_SCORE_KEY, 0),
      ]);
      this.highScore = Number.isFinite(savedHigh) ? savedHigh : 0;

      if (loaded && typeof loaded === 'object' && Number.isFinite(loaded.cardIndex)) {
        const idx = Math.max(0, Math.min(EVIDENCE_CARDS.length - 1, loaded.cardIndex as number));
        const filed = loaded.filedByAmendment ?? DEFAULT_SAVE.filedByAmendment;
        this.save = {
          ...structuredClone(DEFAULT_SAVE),
          ...loaded,
          cardIndex: idx,
          funding: Number.isFinite(loaded.funding) ? (loaded.funding as number) : DEFAULT_SAVE.funding,
          totalFundingEarned: Number.isFinite(loaded.totalFundingEarned)
            ? (loaded.totalFundingEarned as number)
            : DEFAULT_SAVE.totalFundingEarned,
          integrity: Number.isFinite(loaded.integrity) ? (loaded.integrity as number) : 100,
          score: Number.isFinite(loaded.score) ? (loaded.score as number) : 0,
          authenticatedCount: Number.isFinite(loaded.authenticatedCount) ? (loaded.authenticatedCount as number) : 0,
          forgeriesCaught: Number.isFinite(loaded.forgeriesCaught) ? (loaded.forgeriesCaught as number) : 0,
          mistakes: Number.isFinite(loaded.mistakes) ? (loaded.mistakes as number) : 0,
          tutorialDone: Boolean(loaded.tutorialDone),
          seenTerms: Array.isArray(loaded.seenTerms) ? loaded.seenTerms : [],
          fundedSchools: Array.isArray(loaded.fundedSchools) ? loaded.fundedSchools : [],
          filedByAmendment: {
            '13th': Number.isFinite(filed['13th']) ? filed['13th'] : 0,
            '14th': Number.isFinite(filed['14th']) ? filed['14th'] : 0,
            '15th': Number.isFinite(filed['15th']) ? filed['15th'] : 0,
          },
        };
        this.hasSavedRun = this.save.cardIndex > 0 || this.save.authenticatedCount > 0;
        if (this.screen === 'title') {
          this.renderUI();
        }
      }
    } catch {
      // Fallback gracefully to default state
    }

    this.unsubscribeAutoSave = registerAutoSave(
      () => ({
        [HIGH_SCORE_KEY]: Math.max(this.highScore, this.save.score),
        [SAVE_KEY]: this.save,
      }),
      { intervalMs: 10000 }
    );
  }

  private persistCheckpoint(): void {
    this.highScore = Math.max(this.highScore, this.save.score);
    void saveState(SAVE_KEY, this.save);
    void saveState(HIGH_SCORE_KEY, this.highScore);
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state(): GameStateSnapshot {
        return self.getSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.deskCanvas.step(dt);
        }
        self.deskCanvas.render();
      },
      pause(): void {
        self.paused = true;
      },
      resume(): void {
        self.paused = false;
      },
    };
  }

  private getSnapshot(): GameStateSnapshot {
    const currentCard = EVIDENCE_CARDS[Math.min(this.save.cardIndex, EVIDENCE_CARDS.length - 1)];
    return {
      screen: this.screen,
      score: this.save.score,
      lives: Math.max(1, Math.ceil(this.save.integrity / 20)),
      funding: this.save.funding,
      integrity: this.save.integrity,
      eraIndex: currentCard ? currentCard.eraIndex : 0,
      cardIndex: this.save.cardIndex,
      totalCards: EVIDENCE_CARDS.length,
      fundedSchoolsCount: this.save.fundedSchools.length,
      tutorialStep: this.tutorialStep,
      player: {
        selectedAmendment: this.selectedAmendment,
        activeTab: this.activeTab,
        authenticatedCount: this.save.authenticatedCount,
        forgeriesCaught: this.save.forgeriesCaught,
      },
    };
  }

  private startLoop(): void {
    const tick = (now: number) => {
      if (!this.lastTimestamp) this.lastTimestamp = now;
      const dt = Math.min(0.05, (now - this.lastTimestamp) / 1000);
      this.lastTimestamp = now;

      if (!this.paused) {
        this.deskCanvas.step(dt);
        this.deskCanvas.render();
        this.pollGamepad(dt);
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private attachInputListeners(): void {
    const unlockOnce = () => {
      void this.audio.unlockAndStartBgm();
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('keydown', (e) => {
      unlockOnce();
      this.handleKeyDown(e);
    });
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (e.key === 'm' || e.key === 'M') {
      this.audio.toggleMute();
      this.renderUI();
      return;
    }

    if (this.screen === 'title') {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.startNewArchive();
      }
      return;
    }

    if (this.modal.type !== 'none') {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.closeModal();
      }
      return;
    }

    if (this.tutorialStep >= 0) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
        e.preventDefault();
        this.advanceTutorial();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        this.finishTutorial();
      }
      return;
    }

    if (this.screen !== 'playing') return;

    if (e.key === '1') {
      this.selectAmendment('13th');
    } else if (e.key === '2') {
      this.selectAmendment('14th');
    } else if (e.key === '3') {
      this.selectAmendment('15th');
    } else if (e.key === 'f' || e.key === 'F') {
      if (!this.cardResolved) this.handleStampForgery();
    } else if (e.key === 'g' || e.key === 'G') {
      this.openGlossary();
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (this.cardResolved) {
        this.nextCard();
      } else if (this.selectedAmendment) {
        this.handleStampAuthentic();
      }
    }
  }

  private pollGamepad(dt: number): void {
    if (this.gamepadCooldown > 0) {
      this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
    }
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (!pad) return;

    const pressed = (idx: number): boolean => {
      const curr = Boolean(pad.buttons[idx]?.pressed);
      const prev = Boolean(this.lastGamepadButtons[idx]);
      return curr && !prev;
    };

    if (this.screen === 'title' && pressed(0)) {
      this.startNewArchive();
    } else if (this.modal.type !== 'none' && (pressed(0) || pressed(1))) {
      this.closeModal();
    } else if (this.tutorialStep >= 0 && pressed(0)) {
      this.advanceTutorial();
    } else if (this.screen === 'playing') {
      const order: AmendmentId[] = ['13th', '14th', '15th'];
      if ((pressed(12) || (pad.axes[1] < -0.6 && this.gamepadCooldown === 0)) && !this.cardResolved) {
        const idx = this.selectedAmendment ? order.indexOf(this.selectedAmendment) : 1;
        this.selectAmendment(order[(idx + 2) % 3]);
        this.gamepadCooldown = 0.25;
      } else if ((pressed(13) || (pad.axes[1] > 0.6 && this.gamepadCooldown === 0)) && !this.cardResolved) {
        const idx = this.selectedAmendment ? order.indexOf(this.selectedAmendment) : -1;
        this.selectAmendment(order[(idx + 1) % 3]);
        this.gamepadCooldown = 0.25;
      } else if (pressed(0)) {
        if (this.cardResolved) this.nextCard();
        else if (this.selectedAmendment) this.handleStampAuthentic();
      } else if (pressed(1) && !this.cardResolved) {
        this.handleStampForgery();
      } else if (pressed(2)) {
        this.activeTab = this.activeTab === 'folders' ? 'schools' : 'folders';
        this.renderUI();
      } else if (pressed(3)) {
        this.openGlossary();
      }
    }

    this.lastGamepadButtons = pad.buttons.map((b) => b.pressed);
  }

  // ================= GAMEPLAY ACTIONS =================

  private startNewArchive(): void {
    void this.audio.unlockAndStartBgm();
    this.audio.play('paper_rustle');
    this.save = structuredClone(DEFAULT_SAVE);
    void deleteState(SAVE_KEY);
    this.screen = 'playing';
    this.selectedAmendment = null;
    this.activeTab = 'folders';
    this.cardResolved = false;
    this.lastStampKind = 'none';
    this.modal = { type: 'none' };
    this.feedback = {
      kind: 'info',
      text: 'Inspect the document, choose the matching Amendment folder, and press "Apply Emerald Seal"—or "Flag Forgery".',
    };
    this.tutorialStep = 0;
    this.renderUI();
  }

  private continueSavedArchive(): void {
    void this.audio.unlockAndStartBgm();
    this.audio.play('paper_rustle');
    this.screen = 'playing';
    this.selectedAmendment = null;
    this.activeTab = 'folders';
    this.cardResolved = false;
    this.lastStampKind = 'none';
    this.modal = { type: 'none' };
    this.tutorialStep = this.save.tutorialDone ? -1 : 0;
    this.feedback = {
      kind: 'info',
      text: 'Welcome back! Inspect this document and match it to its Constitutional Amendment—or flag a forgery.',
    };
    if (this.tutorialStep === -1) {
      this.triggerUnseenTermPopupForCurrentCard();
    }
    this.renderUI();
  }

  private advanceTutorial(): void {
    this.audio.play('paper_rustle');
    if (this.tutorialStep < TUTORIAL_STEPS.length - 1) {
      this.tutorialStep += 1;
      if (this.tutorialStep === 3) {
        this.activeTab = 'schools';
      } else {
        this.activeTab = 'folders';
      }
      this.renderUI();
    } else {
      this.finishTutorial();
    }
  }

  private finishTutorial(): void {
    this.tutorialStep = -1;
    this.activeTab = 'folders';
    this.save.tutorialDone = true;
    this.persistCheckpoint();
    this.triggerUnseenTermPopupForCurrentCard();
    this.renderUI();
  }

  private currentCard(): EvidenceCard {
    return EVIDENCE_CARDS[Math.min(this.save.cardIndex, EVIDENCE_CARDS.length - 1)];
  }

  private triggerUnseenTermPopupForCurrentCard(): void {
    const card = this.currentCard();
    for (const termId of card.termIds) {
      if (!this.save.seenTerms.includes(termId) && GLOSSARY_TERMS[termId]) {
        this.save.seenTerms.push(termId);
        this.modal = { type: 'term', termId };
        this.persistCheckpoint();
        return;
      }
    }
  }

  private selectAmendment(id: AmendmentId): void {
    if (this.cardResolved) return;
    this.audio.play('paper_rustle');
    this.selectedAmendment = id;
    this.activeTab = 'folders';
    this.renderUI();
  }

  private handleStampAuthentic(): void {
    if (this.cardResolved || !this.selectedAmendment) return;
    const card = this.currentCard();

    if (!card.isForgery && card.correctAmendment === this.selectedAmendment) {
      // Correct authentication!
      this.cardResolved = true;
      this.lastStampKind = 'emerald';
      this.save.funding += card.fundingReward;
      this.save.totalFundingEarned += card.fundingReward;
      this.save.score += card.fundingReward + Math.round(this.save.integrity * 0.5);
      this.save.authenticatedCount += 1;
      this.save.filedByAmendment[this.selectedAmendment] += 1;
      this.save.integrity = Math.min(100, this.save.integrity + 3);

      this.feedback = {
        kind: 'correct',
        text: `${card.resolutionNote} (+$${card.fundingReward} School Funding)`,
      };

      this.audio.play('stamp_seal');
      setTimeout(() => this.audio.play('chime_correct'), 110);
      this.deskCanvas.triggerBurst('emerald', 0.34, 0.56);
      navigator.vibrate?.(16);
      this.persistCheckpoint();
      this.renderUI();
    } else {
      // Mistake — gentle hint!
      this.save.mistakes += 1;
      this.save.integrity = Math.max(25, this.save.integrity - 8);
      this.audio.play('buzz_mistake');
      this.feedback = {
        kind: 'mistake',
        text: `Archivist Hint: ${card.gentleHint}`,
      };
      this.renderUI();
    }
  }

  private handleStampForgery(): void {
    if (this.cardResolved) return;
    const card = this.currentCard();

    if (card.isForgery) {
      // Forgery caught!
      this.cardResolved = true;
      this.lastStampKind = 'crimson';
      this.save.funding += card.fundingReward;
      this.save.totalFundingEarned += card.fundingReward;
      this.save.score += card.fundingReward + 40;
      this.save.forgeriesCaught += 1;
      this.save.integrity = Math.min(100, this.save.integrity + 4);

      this.feedback = {
        kind: 'correct',
        text: `${card.resolutionNote} (+$${card.fundingReward} School Funding)`,
      };

      this.audio.play('stamp_reject');
      setTimeout(() => this.audio.play('chime_correct'), 120);
      this.deskCanvas.triggerBurst('crimson', 0.34, 0.56);
      navigator.vibrate?.(16);
      this.persistCheckpoint();
      this.renderUI();
    } else {
      // Authentic document wrongly flagged as forgery
      this.save.mistakes += 1;
      this.save.integrity = Math.max(25, this.save.integrity - 8);
      this.audio.play('buzz_mistake');
      this.feedback = {
        kind: 'mistake',
        text: `Wait—this document is authentic! ${card.gentleHint}`,
      };
      this.renderUI();
    }
  }

  private nextCard(): void {
    const prevEra = this.currentCard().eraIndex;
    this.save.cardIndex += 1;
    this.selectedAmendment = null;
    this.cardResolved = false;
    this.lastStampKind = 'none';
    this.audio.play('paper_rustle');

    if (this.save.cardIndex >= EVIDENCE_CARDS.length) {
      // Archive Complete!
      this.screen = 'gameover';
      this.audio.play('era_fanfare');
      this.deskCanvas.triggerBurst('gold', 0.5, 0.45);
      this.persistCheckpoint();
      this.renderUI();
      return;
    }

    const nextEra = this.currentCard().eraIndex;
    this.feedback = {
      kind: 'info',
      text: 'Inspect this new document, choose the matching Amendment folder, and stamp it—or Flag Forgery.',
    };

    if (nextEra > prevEra) {
      this.audio.play('era_fanfare');
      this.deskCanvas.triggerBurst('gold', 0.5, 0.45);
      this.modal = { type: 'era_complete', completedEraIndex: prevEra };
    } else {
      this.triggerUnseenTermPopupForCurrentCard();
    }

    this.persistCheckpoint();
    this.renderUI();
  }

  private fundSchool(schoolId: string): void {
    const school = SCHOOL_PROJECTS.find((s) => s.id === schoolId);
    if (!school) return;
    if (this.save.fundedSchools.includes(schoolId)) return;
    if (this.save.funding < school.cost) return;

    this.save.funding -= school.cost;
    this.save.fundedSchools.push(schoolId);
    this.save.score += 180;
    if (school.termId && !this.save.seenTerms.includes(school.termId)) {
      this.save.seenTerms.push(school.termId);
    }

    this.audio.play('coin_fund');
    this.deskCanvas.triggerBurst('gold', 0.72, 0.5);
    navigator.vibrate?.(20);
    this.modal = { type: 'milestone', school };
    this.persistCheckpoint();
    this.renderUI();
  }

  private openTerm(termId: string): void {
    if (!GLOSSARY_TERMS[termId]) return;
    if (!this.save.seenTerms.includes(termId)) {
      this.save.seenTerms.push(termId);
    }
    this.audio.play('paper_rustle');
    this.modal = { type: 'term', termId };
    this.renderUI();
  }

  private openGlossary(): void {
    this.audio.play('paper_rustle');
    this.modal = { type: 'glossary' };
    this.renderUI();
  }

  private closeModal(): void {
    const wasEraComplete = this.modal.type === 'era_complete';
    this.modal = { type: 'none' };
    if (wasEraComplete) {
      this.triggerUnseenTermPopupForCurrentCard();
    }
    this.renderUI();
  }

  private canAffordAnySchool(): boolean {
    return SCHOOL_PROJECTS.some(
      (s) => !this.save.fundedSchools.includes(s.id) && this.save.funding >= s.cost
    );
  }

  // ================= RENDERING =================

  private escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  private renderUI(): void {
    if (this.screen === 'title') {
      this.uiRoot.innerHTML = this.renderTitleHtml();
      this.bindTitleEvents();
      return;
    }

    if (this.screen === 'gameover') {
      this.uiRoot.innerHTML = this.renderEndingHtml();
      this.bindEndingEvents();
      return;
    }

    if (this.tutorialStep >= 0) {
      this.uiRoot.innerHTML = this.renderTutorialDockHtml();
      this.bindPlayingEvents();
      return;
    }

    if (this.modal.type !== 'none') {
      this.uiRoot.innerHTML = this.renderModalHtml();
      this.bindPlayingEvents();
      return;
    }

    this.uiRoot.innerHTML = `
      ${this.renderTopHudHtml()}
      <div class="desk-layout">
        ${this.renderDeskLeftHtml()}
        ${this.renderDeskRightHtml()}
      </div>
    `;

    this.bindPlayingEvents();
  }

  private renderTitleHtml(): string {
    const continueBtn = this.hasSavedRun
      ? `<button class="btn btn-secondary" data-action="continue">Continue Saved Archive (Case ${this.save.cardIndex + 1}/${EVIDENCE_CARDS.length})</button>`
      : '';
    return `
      <div class="title-screen">
        <div class="title-card">
          <img class="title-seal" src="assets/sprites/seal_emerald.png" alt="Emerald Archivist Seal" />
          <div class="title-era-tag">1865 – 1877 &amp; Constitutional Legacy</div>
          <h1>Reconstruction Archive Desk</h1>
          <p class="title-subtitle">
            Step up to the Courtroom Evidence Desk. Authenticate historic Reconstruction documents, spot forgeries, fund Freedmen’s schools &amp; HBCUs, and trace how the 13th, 14th, and 15th Amendments shaped Civil Rights.
          </p>
          <div class="title-pillars">
            <div class="pillar-box">
              <strong>1. Match Amendments</strong>
              <span>File real milestones under the 13th, 14th, or 15th Amendment.</span>
            </div>
            <div class="pillar-box">
              <strong>2. Spot Forgeries</strong>
              <span>Catch impossible dates and false claims with gentle hints.</span>
            </div>
            <div class="pillar-box">
              <strong>3. Fund HBCUs</strong>
              <span>Invest earned funding in Freedmen’s schools &amp; universities.</span>
            </div>
          </div>
          <div class="title-actions">
            <button class="btn btn-primary" data-action="start-new">Begin Archiving</button>
            ${continueBtn}
          </div>
        </div>
      </div>
    `;
  }

  private renderTopHudHtml(): string {
    const card = this.currentCard();
    const era = ERAS[card.eraIndex];
    const muteLabel = this.audio.isMuted() ? 'Audio: Off' : 'Audio: On';

    return `
      <header class="top-hud interactive">
        <div class="hud-group">
          <div class="hud-era">
            <span class="hud-era-label">${this.escapeHtml(era.years)} • Case ${this.save.cardIndex + 1} of ${EVIDENCE_CARDS.length}</span>
            <span class="hud-era-title">${this.escapeHtml(era.title)}</span>
          </div>
        </div>
        <div class="hud-group">
          <div class="hud-stat" title="School & HBCU Funding">
            <span class="hud-stat-label">School Funds</span>
            <span class="hud-stat-val">$${this.save.funding}</span>
          </div>
          <div class="hud-stat" title="Archive Integrity">
            <span class="hud-stat-label">Integrity</span>
            <div class="integrity-bar">
              <div class="integrity-fill" style="width:${this.save.integrity}%"></div>
            </div>
            <span class="hud-stat-val">${this.save.integrity}%</span>
          </div>
          <button class="btn btn-hud" data-action="open-glossary">Glossary</button>
          <button class="btn btn-hud" data-action="toggle-mute">${muteLabel}</button>
        </div>
      </header>
    `;
  }

  private renderDeskLeftHtml(): string {
    const card = this.currentCard();
    const isCardHighlighted = this.tutorialStep === 0 ? 'highlight-ring' : '';
    const isBarHighlighted = this.tutorialStep === 2 ? 'highlight-ring' : '';

    const termsHtml = card.termIds.length
      ? `
        <div class="doc-terms-row">
          <span class="terms-label">Civic Terms:</span>
          ${card.termIds
            .map((id) => {
              const t = GLOSSARY_TERMS[id];
              return t
                ? `<button class="term-chip" data-term-id="${t.id}">? ${this.escapeHtml(t.term)}</button>`
                : '';
            })
            .join('')}
        </div>
      `
      : '';

    const stampImg =
      this.lastStampKind === 'emerald'
        ? `<img class="card-stamp-overlay stamped" src="assets/sprites/seal_emerald.png" alt="Authenticated Emerald Seal" />`
        : this.lastStampKind === 'crimson'
          ? `<img class="card-stamp-overlay stamped" src="assets/sprites/stamp_reject.png" alt="Forgery Flagged Seal" />`
          : '';

    const actionButtons = this.cardResolved
      ? `
        <button class="btn btn-primary" data-action="next-card">
          ${this.save.cardIndex + 1 >= EVIDENCE_CARDS.length ? 'Complete Archive →' : 'Next Document →'}
        </button>
      `
      : `
        <button class="btn btn-primary" data-action="stamp-authentic" ${this.selectedAmendment ? '' : 'disabled'}>
          <img class="stamp-icon" src="assets/sprites/seal_emerald.png" alt="" />
          ${this.selectedAmendment ? `Seal into ${this.selectedAmendment}` : 'Select Amendment First'}
        </button>
        <button class="btn btn-danger" data-action="stamp-forgery">
          <img class="stamp-icon" src="assets/sprites/stamp_reject.png" alt="" />
          Flag Forgery
        </button>
      `;

    return `
      <section class="desk-left">
        <article class="evidence-card interactive ${isCardHighlighted}" data-role="evidence-card">
          <div class="card-header">
            <div>
              <span class="doc-tag">${this.escapeHtml(card.category)}</span>
              <h2 class="doc-title">${this.escapeHtml(card.title)}</h2>
            </div>
            <div class="doc-meta">
              <div class="doc-year">${this.escapeHtml(card.year)}</div>
              <div>${this.escapeHtml(card.docNumber)}</div>
            </div>
          </div>
          <blockquote class="doc-quote">${this.escapeHtml(card.quote)}</blockquote>
          <p class="doc-body">${this.escapeHtml(card.summary)}</p>
          <div class="doc-checklist">
            <div class="check-item">
              <strong>1. Verify Date</strong>
              <span>Does ${this.escapeHtml(card.year)} fit U.S. Reconstruction or Civil Rights?</span>
            </div>
            <div class="check-item">
              <strong>2. Check Claim</strong>
              <span>Does the statement match real constitutional history?</span>
            </div>
            <div class="check-item">
              <strong>3. Match or Flag</strong>
              <span>Pick 13th, 14th, or 15th—or click Flag Forgery.</span>
            </div>
          </div>
          ${termsHtml}
          ${stampImg}
        </article>

        <div class="hint-banner interactive ${this.feedback.kind}">
          <span>${this.escapeHtml(this.feedback.text)}</span>
        </div>

        <div class="stamp-bar interactive ${isBarHighlighted}" data-role="stamp-bar">
          ${actionButtons}
        </div>
      </section>
    `;
  }

  private renderDeskRightHtml(): string {
    const isFoldersHighlighted = this.tutorialStep === 1 ? 'highlight-ring' : '';
    const isSchoolsTabHighlighted = this.tutorialStep === 3 ? 'highlight-ring' : '';
    const affordableBadge = this.canAffordAnySchool() ? ' • Ready!' : '';

    const contentHtml =
      this.activeTab === 'folders'
        ? AMENDMENT_FOLDERS.map((folder, idx) => {
            const selected = this.selectedAmendment === folder.id ? 'selected' : '';
            const count = this.save.filedByAmendment[folder.id];
            return `
              <button class="folder-card ${selected}" data-folder-id="${folder.id}">
                <img class="folder-thumb" src="assets/sprites/folder_amendment.png" alt="" />
                <div class="folder-info">
                  <div class="folder-title-row">
                    <span class="folder-name">[${idx + 1}] ${this.escapeHtml(folder.shortLabel)}</span>
                    <span class="folder-year">${this.escapeHtml(folder.ratifiedYear)}</span>
                  </div>
                  <p class="folder-desc"><strong>${this.escapeHtml(folder.title)}:</strong> ${this.escapeHtml(folder.plainSummary)}</p>
                  <div class="folder-count">Filed Documents: ${count}</div>
                </div>
              </button>
            `;
          }).join('')
        : SCHOOL_PROJECTS.map((school) => {
            const isFunded = this.save.fundedSchools.includes(school.id);
            const canAfford = this.save.funding >= school.cost;
            return `
              <div class="school-card ${isFunded ? 'funded' : ''}">
                <div class="school-top">
                  <img class="school-emblem" src="assets/sprites/school_emblem.png" alt="" />
                  <div>
                    <div class="school-title">${this.escapeHtml(school.name)}</div>
                    <div class="school-meta">${this.escapeHtml(school.locationYear)}</div>
                  </div>
                </div>
                <p class="school-desc">${this.escapeHtml(school.shortDesc)}</p>
                <div class="school-footer">
                  <span class="school-cost">${isFunded ? 'Funded & Open' : `Cost: $${school.cost}`}</span>
                  ${
                    isFunded
                      ? `<button class="btn btn-secondary btn-fund" data-view-milestone="${school.id}">Read Milestone</button>`
                      : `<button class="btn btn-primary btn-fund" data-fund-school="${school.id}" ${canAfford ? '' : 'disabled'}>${canAfford ? 'Fund School' : `Need $${school.cost}`}</button>`
                  }
                </div>
              </div>
            `;
          }).join('');

    return `
      <aside class="desk-right interactive">
        <div class="tray-tabs">
          <button class="tray-tab ${this.activeTab === 'folders' ? 'active' : ''}" data-tab="folders">
            Amendments (13–15)
          </button>
          <button class="tray-tab ${this.activeTab === 'schools' ? 'active' : ''} ${isSchoolsTabHighlighted}" data-tab="schools" data-role="schools-tab">
            Schools &amp; HBCUs (${this.save.fundedSchools.length}/${SCHOOL_PROJECTS.length})${affordableBadge}
          </button>
        </div>
        <div class="tray-content ${isFoldersHighlighted}" data-role="folders-tray">
          ${contentHtml}
        </div>
      </aside>
    `;
  }

  private renderTutorialDockHtml(): string {
    const step = TUTORIAL_STEPS[this.tutorialStep];
    const isLast = this.tutorialStep === TUTORIAL_STEPS.length - 1;
    return `
      <div class="modal-backdrop" role="dialog" aria-modal="true">
        <div class="modal-card">
          <div class="tutorial-step-header">
            <span class="modal-kicker">Archivist Tutorial • Step ${this.tutorialStep + 1} of ${TUTORIAL_STEPS.length}</span>
            <button class="btn btn-secondary" style="min-height:36px;padding:4px 12px;font-size:13px;" data-action="skip-tutorial">Skip</button>
          </div>
          <div style="display:flex;align-items:center;gap:14px;margin:8px 0 10px;">
            <img src="${step.icon}" alt="" style="width:54px;height:54px;object-fit:contain;flex-shrink:0;" />
            <h2 style="margin:0;">${this.escapeHtml(step.title)}</h2>
          </div>
          <p>${this.escapeHtml(step.body)}</p>
          <div class="modal-actions">
            <button class="btn btn-primary" data-action="next-tutorial">${isLast ? 'Start Archiving' : 'Next Step →'}</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderModalHtml(): string {
    if (this.modal.type === 'term') {
      const term = GLOSSARY_TERMS[this.modal.termId];
      if (!term) return '';
      return `
        <div class="modal-backdrop">
          <div class="modal-card">
            <div class="modal-kicker">Civic Concept Unlocked</div>
            <h2>${this.escapeHtml(term.term)}</h2>
            <p>${this.escapeHtml(term.shortDef)}</p>
            <div class="modal-callout">
              <strong>Why It Matters:</strong> ${this.escapeHtml(term.whyItMatters)}
            </div>
            <div class="modal-actions">
              <button class="btn btn-primary" data-action="close-modal">Got it</button>
            </div>
          </div>
        </div>
      `;
    }

    if (this.modal.type === 'milestone') {
      const s = this.modal.school;
      return `
        <div class="modal-backdrop">
          <div class="modal-card">
            <div style="display:flex;align-items:center;gap:14px;margin-bottom:8px;">
              <img src="assets/sprites/school_emblem.png" alt="" style="width:58px;height:58px;object-fit:contain;" />
              <div>
                <div class="modal-kicker">School &amp; HBCU Milestone Funded!</div>
                <h2 style="margin:0;">${this.escapeHtml(s.milestoneTitle)}</h2>
              </div>
            </div>
            <p><strong>${this.escapeHtml(s.name)}</strong> (${this.escapeHtml(s.locationYear)})</p>
            <p>${this.escapeHtml(s.milestoneStory)}</p>
            <div class="modal-actions">
              <button class="btn btn-primary" data-action="close-modal">Back to Desk</button>
            </div>
          </div>
        </div>
      `;
    }

    if (this.modal.type === 'era_complete') {
      const completed = ERAS[this.modal.completedEraIndex];
      const next = ERAS[this.modal.completedEraIndex + 1];
      return `
        <div class="modal-backdrop">
          <div class="modal-card">
            <div class="modal-kicker">Era Complete • ${this.escapeHtml(completed.years)}</div>
            <h2>${this.escapeHtml(completed.title)}</h2>
            <p>${this.escapeHtml(completed.completionTakeaway)}</p>
            <div class="summary-stats">
              <div class="summary-box">
                <strong>$${this.save.funding}</strong>
                <span>Available Funds</span>
              </div>
              <div class="summary-box">
                <strong>${this.save.fundedSchools.length}/${SCHOOL_PROJECTS.length}</strong>
                <span>Schools Funded</span>
              </div>
              <div class="summary-box">
                <strong>${this.save.integrity}%</strong>
                <span>Integrity</span>
              </div>
            </div>
            ${
              next
                ? `<div class="modal-callout"><strong>Next Up — ${this.escapeHtml(next.title)} (${this.escapeHtml(next.years)}):</strong> ${this.escapeHtml(next.introSummary)}</div>`
                : ''
            }
            <div class="modal-actions">
              <button class="btn btn-secondary" data-action="open-schools-from-modal">Fund Schools ($${this.save.funding})</button>
              <button class="btn btn-primary" data-action="close-modal">Continue to Next Era →</button>
            </div>
          </div>
        </div>
      `;
    }

    if (this.modal.type === 'glossary') {
      const items = Object.values(GLOSSARY_TERMS)
        .map((t) => {
          return `
            <div class="glossary-item">
              <strong>${this.escapeHtml(t.term)}</strong>
              <p>${this.escapeHtml(t.shortDef)}</p>
              <small>Why it matters: ${this.escapeHtml(t.whyItMatters)}</small>
            </div>
          `;
        })
        .join('');

      return `
        <div class="modal-backdrop">
          <div class="modal-card">
            <div class="modal-kicker">Plain-Language Reference</div>
            <h2>Civic Archive Glossary</h2>
            <p>Click any highlighted term on a document card—or check this guide anytime to review Reconstruction’s legal vocabulary.</p>
            <div class="glossary-list">${items}</div>
            <div class="modal-actions">
              <button class="btn btn-secondary" data-action="replay-tutorial">Replay Tutorial</button>
              <button class="btn btn-primary" data-action="close-modal">Close Glossary</button>
            </div>
          </div>
        </div>
      `;
    }

    return '';
  }

  private renderEndingHtml(): string {
    return `
      <div class="title-screen">
        <div class="title-card">
          <img class="title-seal" src="assets/sprites/seal_emerald.png" alt="Archive Complete Seal" />
          <div class="title-era-tag">Archive Certified • 1865 – 1965</div>
          <h1>Constitutional Legacy Preserved!</h1>
          <p class="title-subtitle">
            You authenticated Reconstruction’s foundational documents, caught historical forgeries, funded Freedmen’s schools &amp; HBCUs, and traced how the 13th, 14th, and 15th Amendments powered 20th-century Civil Rights victories.
          </p>
          <div class="summary-stats">
            <div class="summary-box">
              <strong>${this.save.score}</strong>
              <span>Archive Score</span>
            </div>
            <div class="summary-box">
              <strong>${this.save.authenticatedCount} / ${this.save.forgeriesCaught}</strong>
              <span>Sealed / Forgeries</span>
            </div>
            <div class="summary-box">
              <strong>${this.save.fundedSchools.length}/${SCHOOL_PROJECTS.length}</strong>
              <span>Schools Funded</span>
            </div>
          </div>
          <div class="modal-callout" style="text-align:left;">
            <strong>Enduring Takeaway:</strong> Reconstruction’s 13th, 14th, and 15th Amendments wrote abolition, birthright citizenship, equal protection, and voting rights into the U.S. Constitution—and the schools and HBCUs founded in that decade trained the leaders who made those promises real.
          </div>
          <div class="title-actions">
            <button class="btn btn-primary" data-action="play-again">Archive Again</button>
            <button class="btn btn-secondary" data-action="open-glossary-end">Review Civic Glossary</button>
          </div>
        </div>
      </div>
      ${this.modal.type !== 'none' ? this.renderModalHtml() : ''}
    `;
  }

  // ================= EVENT BINDINGS =================

  private bindTitleEvents(): void {
    this.uiRoot.querySelector('[data-action="start-new"]')?.addEventListener('click', () => {
      this.startNewArchive();
    });
    this.uiRoot.querySelector('[data-action="continue"]')?.addEventListener('click', () => {
      this.continueSavedArchive();
    });
  }

  private bindEndingEvents(): void {
    this.uiRoot.querySelector('[data-action="play-again"]')?.addEventListener('click', () => {
      this.startNewArchive();
    });
    this.uiRoot.querySelector('[data-action="open-glossary-end"]')?.addEventListener('click', () => {
      this.openGlossary();
    });
    this.bindModalEvents();
  }

  private bindPlayingEvents(): void {
    this.uiRoot.querySelector('[data-action="open-glossary"]')?.addEventListener('click', () => {
      this.openGlossary();
    });
    this.uiRoot.querySelector('[data-action="toggle-mute"]')?.addEventListener('click', () => {
      this.audio.toggleMute();
      this.renderUI();
    });
    this.uiRoot.querySelector('[data-action="stamp-authentic"]')?.addEventListener('click', () => {
      this.handleStampAuthentic();
    });
    this.uiRoot.querySelector('[data-action="stamp-forgery"]')?.addEventListener('click', () => {
      this.handleStampForgery();
    });
    this.uiRoot.querySelector('[data-action="next-card"]')?.addEventListener('click', () => {
      this.nextCard();
    });

    this.uiRoot.querySelectorAll<HTMLElement>('[data-folder-id]').forEach((el) => {
      el.addEventListener('click', () => {
        const id = el.dataset.folderId as AmendmentId;
        this.selectAmendment(id);
      });
    });

    this.uiRoot.querySelectorAll<HTMLElement>('[data-tab]').forEach((el) => {
      el.addEventListener('click', () => {
        this.audio.play('paper_rustle');
        this.activeTab = el.dataset.tab === 'schools' ? 'schools' : 'folders';
        this.renderUI();
      });
    });

    this.uiRoot.querySelectorAll<HTMLElement>('[data-term-id]').forEach((el) => {
      el.addEventListener('click', () => {
        const id = el.dataset.termId;
        if (id) this.openTerm(id);
      });
    });

    this.uiRoot.querySelectorAll<HTMLElement>('[data-fund-school]').forEach((el) => {
      el.addEventListener('click', () => {
        const id = el.dataset.fundSchool;
        if (id) this.fundSchool(id);
      });
    });

    this.uiRoot.querySelectorAll<HTMLElement>('[data-view-milestone]').forEach((el) => {
      el.addEventListener('click', () => {
        const id = el.dataset.viewMilestone;
        const school = SCHOOL_PROJECTS.find((s) => s.id === id);
        if (school) {
          this.audio.play('paper_rustle');
          this.modal = { type: 'milestone', school };
          this.renderUI();
        }
      });
    });

    this.uiRoot.querySelector('[data-action="next-tutorial"]')?.addEventListener('click', () => {
      this.advanceTutorial();
    });
    this.uiRoot.querySelector('[data-action="skip-tutorial"]')?.addEventListener('click', () => {
      this.finishTutorial();
    });

    this.bindModalEvents();
  }

  private bindModalEvents(): void {
    this.uiRoot.querySelector('[data-action="close-modal"]')?.addEventListener('click', () => {
      this.closeModal();
    });
    this.uiRoot.querySelector('[data-action="open-schools-from-modal"]')?.addEventListener('click', () => {
      this.modal = { type: 'none' };
      this.activeTab = 'schools';
      this.renderUI();
    });
    this.uiRoot.querySelector('[data-action="replay-tutorial"]')?.addEventListener('click', () => {
      this.modal = { type: 'none' };
      this.tutorialStep = 0;
      this.activeTab = 'folders';
      this.renderUI();
    });
  }

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    this.unsubscribeAutoSave?.();
    this.deskCanvas.dispose();
    this.audio.dispose();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  void document.fonts?.ready.then(() => {
    new ReconstructionArchiveGame();
  });
});
