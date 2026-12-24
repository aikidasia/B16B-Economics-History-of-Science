import { LabAudio } from './audio';
import { BASES, TEMPLATE_SEQUENCE, TUTORIAL_STEPS } from './data';
import { LabRenderer } from './renderer';
import type { BaseType, GameHandle, GameState } from './types';
import { LabUI } from './ui';

function createInitialState(muted: boolean): GameState {
  return {
    screen: 'title',
    phase: 1,
    score: 0,
    lives: 3,
    player: {
      streak: 0,
      attempts: 0,
      correctPairs: 0,
    },
    calibration: {
      angle: 20,
      frequency: 3.4,
      hydration: 48,
      targetAngle: 42,
      targetFrequency: 6.4,
      targetHydration: 78,
      signalLock: 0,
      captured: false,
      captureFlash: 0,
      captureLockPct: 0,
    },
    rungs: TEMPLATE_SEQUENCE.map((templateBase, index) => ({
      index,
      templateBase,
      pairedBase: null,
      snapProgress: 0,
      bonds: BASES[templateBase].bonds,
    })),
    activeRungIndex: 0,
    assembledCount: 0,
    totalRungs: TEMPLATE_SEQUENCE.length,
    unlockedNotes: [],
    reviewedNotes: [],
    inspectingHelix: false,
    tutorialOpen: false,
    tutorialStep: 0,
    conceptOpen: false,
    activeConceptId: null,
    archiveOpen: false,
    muted,
    paused: false,
    elapsed: 0,
  };
}

class CrackTheHelixGame {
  public state: GameState;
  private audio: LabAudio;
  private renderer: LabRenderer;
  private ui: LabUI;
  private lastTs = 0;
  private rafId = 0;
  private pendingConceptQueue: string[] = [];
  private draggingCanvas = false;
  private lastPointerX = 0;

  constructor() {
    this.audio = new LabAudio();
    void this.audio.preload();

    const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    this.renderer = new LabRenderer(canvas);
    this.state = createInitialState(this.audio.isMuted());
    this.recomputeSignalLock();

    this.ui = new LabUI({
      onStartLab: () => this.startLab(),
      onDialChange: (field, value) => this.handleDialChange(field, value),
      onCapturePhoto51: () => this.capturePhoto51(),
      onSelectBase: (base) => this.tryPairBase(base),
      onToggleMute: () => this.toggleMute(),
      onOpenGuide: () => this.openCurrentGuide(),
      onOpenArchive: () => this.openArchive(),
      onModalPrimary: () => this.handleModalPrimary(),
      onModalSecondary: () => this.handleModalSecondary(),
      onReviewContributor: (id) => this.reviewContributor(id),
      onInspectHelix: (inspecting) => this.setInspectingHelix(inspecting),
      onReplay: () => this.restart(),
    });

    this.bindGlobalListeners(canvas);
    this.ui.sync(this.state);
    this.registerWindowHandle();

    // Start loop once fonts are ready (or immediately fallback)
    const startLoop = () => {
      this.lastTs = performance.now();
      this.rafId = requestAnimationFrame((ts) => this.loop(ts));
    };
    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(startLoop);
    } else {
      startLoop();
    }
  }

  private bindGlobalListeners(canvas: HTMLCanvasElement): void {
    window.addEventListener('resize', () => this.renderer.resize());

    // Drag canvas to rotate Double Helix in Phase 2 & 3
    canvas.addEventListener('pointerdown', (e) => {
      this.audio.unlockAndStartBgm();
      if (this.state.phase >= 2 && this.state.screen !== 'title') {
        this.draggingCanvas = true;
        this.lastPointerX = e.clientX;
      }
    });
    window.addEventListener('pointermove', (e) => {
      if (!this.draggingCanvas) return;
      const dx = e.clientX - this.lastPointerX;
      this.lastPointerX = e.clientX;
      this.renderer.addManualSpin(dx * 0.012);
    });
    window.addEventListener('pointerup', () => {
      this.draggingCanvas = false;
    });

    // Keyboard shortcuts for desktop players
    window.addEventListener('keydown', (e) => {
      const key = e.key.toUpperCase();
      if (this.state.screen === 'title' && (key === 'ENTER' || key === ' ')) {
        e.preventDefault();
        this.startLab();
        return;
      }
      if (this.state.tutorialOpen || this.state.conceptOpen || this.state.archiveOpen) {
        if (key === 'ENTER' || key === ' ' || key === 'ESCAPE') {
          e.preventDefault();
          this.handleModalPrimary();
        }
        return;
      }
      if (this.state.phase === 1 && (key === 'ENTER' || key === ' ')) {
        if (this.state.calibration.signalLock >= 0.92 && !this.state.calibration.captured) {
          e.preventDefault();
          this.capturePhoto51();
        }
      } else if (this.state.phase === 2 && (key === 'A' || key === 'T' || key === 'C' || key === 'G')) {
        e.preventDefault();
        this.tryPairBase(key as BaseType);
      }
    });
  }

  private registerWindowHandle(): void {
    const handle: GameHandle = {
      state: this.state,
      sim: (seconds: number) => this.sim(seconds),
      pause: () => {
        this.state.paused = true;
      },
      resume: () => {
        this.state.paused = false;
      },
      startLab: () => this.startLab(),
      setCalibration: (angle, frequency, hydration) => {
        this.state.calibration.angle = angle;
        this.state.calibration.frequency = frequency;
        this.state.calibration.hydration = hydration;
        this.recomputeSignalLock();
        this.ui.sync(this.state);
      },
      capturePhoto51: () => this.capturePhoto51(),
      tryPairBase: (base) => this.tryPairBase(base),
      dismissModal: () => this.dismissModal(),
      restart: () => this.restart(),
    };
    window.game = handle;
  }

  private loop(ts: number): void {
    const rawDt = (ts - this.lastTs) / 1000;
    this.lastTs = ts;
    const dt = Math.min(0.05, Math.max(0, rawDt));

    if (!this.state.paused) {
      this.step(dt);
    }
    this.renderer.render(this.state);
    this.rafId = requestAnimationFrame((nextTs) => this.loop(nextTs));
  }

  public sim(seconds: number): void {
    const stepSize = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0) {
      const dt = Math.min(stepSize, remaining);
      this.step(dt);
      remaining -= dt;
    }
    this.renderer.render(this.state);
  }

  private step(dt: number): void {
    this.state.elapsed += dt;

    if (this.state.calibration.captureFlash > 0) {
      this.state.calibration.captureFlash = Math.max(0, this.state.calibration.captureFlash - dt * 1.9);
    }

    for (const rung of this.state.rungs) {
      if (rung.pairedBase && rung.snapProgress < 1) {
        rung.snapProgress = Math.min(1, rung.snapProgress + dt * 3.8);
      }
    }

    this.renderer.update(dt, this.state);
  }

  public startLab(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playUiClick();
    this.state.screen = 'playing';
    this.state.phase = 1;
    this.state.tutorialOpen = true;
    this.state.tutorialStep = 0;
    this.pendingConceptQueue = ['xray_diffraction'];
    this.ui.sync(this.state);
  }

  private recomputeSignalLock(): void {
    const cal = this.state.calibration;
    const angleScore = Math.max(0, 1 - Math.abs(cal.angle - cal.targetAngle) / 28);
    const freqScore = Math.max(0, 1 - Math.abs(cal.frequency - cal.targetFrequency) / 3.2);
    const hydrScore = Math.max(0, 1 - Math.abs(cal.hydration - cal.targetHydration) / 30);
    cal.signalLock = Math.max(0, Math.min(1, angleScore * 0.35 + freqScore * 0.35 + hydrScore * 0.3));
  }

  private handleDialChange(field: 'angle' | 'frequency' | 'hydration', value: number): void {
    if (this.state.phase !== 1 || this.state.calibration.captured) return;
    this.audio.unlockAndStartBgm();
    this.state.calibration[field] = value;
    this.recomputeSignalLock();
    this.audio.playDialTick(this.state.calibration.signalLock);
    this.ui.sync(this.state);
  }

  public capturePhoto51(): boolean {
    if (this.state.phase !== 1 || this.state.calibration.captured) return false;
    if (this.state.calibration.signalLock < 0.92) return false;

    this.audio.unlockAndStartBgm();
    this.audio.playShutterSnap();

    const cal = this.state.calibration;
    cal.captured = true;
    cal.captureFlash = 1;
    cal.captureLockPct = Math.round(cal.signalLock * 100);
    this.state.score += 300 + cal.captureLockPct * 2;
    this.unlockNote('franklin');

    this.ui.showToast('Photo 51 captured! Unlocked 3.4 nm pitch & 2.0 nm diameter.', 'success', 3200);
    this.openConcept('photo_51_decoded');
    this.ui.sync(this.state);
    return true;
  }

  public tryPairBase(base: BaseType): boolean {
    if (this.state.phase !== 2 || this.state.tutorialOpen || this.state.conceptOpen) return false;
    const rung = this.state.rungs[this.state.activeRungIndex];
    if (!rung || rung.pairedBase) return false;

    this.audio.unlockAndStartBgm();
    this.state.player.attempts++;
    const templateMeta = BASES[rung.templateBase];
    const chosenMeta = BASES[base];

    if (base === templateMeta.complement) {
      rung.pairedBase = base;
      rung.snapProgress = 0.05;
      this.state.assembledCount++;
      this.state.player.correctPairs++;
      this.state.player.streak++;
      const bonus = Math.min(50, (this.state.player.streak - 1) * 10);
      this.state.score += 100 + bonus;

      this.audio.playBaseSnap(rung.index, rung.bonds);
      this.renderer.triggerSnapSparks(chosenMeta.color);
      this.ui.showToast(
        `${templateMeta.code} ↔ ${chosenMeta.code} locked! (${rung.bonds} hydrogen bonds · +${100 + bonus} pts)`,
        'success',
        2100
      );

      if (this.state.assembledCount === 3) {
        this.unlockNote('chargaff');
      } else if (this.state.assembledCount === 7) {
        this.unlockNote('wilkins');
      }

      if (this.state.assembledCount >= this.state.totalRungs) {
        this.unlockNote('chargaff');
        this.unlockNote('wilkins');
        this.unlockNote('watson_crick');
        this.state.phase = 3;
        this.state.screen = 'gameover';
        this.ui.hideToast();
        this.audio.playUnlockChime();
        this.openConcept('discovery_team');
      } else {
        this.state.activeRungIndex = this.state.assembledCount;
      }

      this.ui.sync(this.state);
      return true;
    }

    // Mismatch: gentle rebound zap + educational hint
    this.state.player.streak = 0;
    this.audio.playMismatchZap();
    this.renderer.triggerRebound(rung.index, base);

    let hint = `${templateMeta.code} (${templateMeta.name}) only pairs with ${templateMeta.complement} (${BASES[templateMeta.complement].name}).`;
    if (templateMeta.family === chosenMeta.family) {
      hint =
        templateMeta.family === 'Purine'
          ? `Rebound! Two wide Purines (${templateMeta.code}+${chosenMeta.code}) would bulge the 2.0 nm helix—pair with ${templateMeta.complement}!`
          : `Rebound! Two compact Pyrimidines (${templateMeta.code}+${chosenMeta.code}) are too narrow—pair with ${templateMeta.complement}!`;
    }
    this.ui.showToast(hint, 'warn', 3200);
    this.ui.sync(this.state);
    return false;
  }

  private unlockNote(id: string): void {
    if (!this.state.unlockedNotes.includes(id)) {
      this.state.unlockedNotes.push(id);
    }
  }

  private reviewContributor(id: string): void {
    this.audio.unlockAndStartBgm();
    if (!this.state.reviewedNotes.includes(id)) {
      this.state.reviewedNotes.push(id);
      this.state.score += 50;
      this.audio.playUnlockChime();
      this.ui.showToast('Contributor credited in your archival log! (+50 pts)', 'success', 2000);
    } else {
      this.audio.playUiClick();
    }
    this.ui.sync(this.state);
  }

  private openConcept(id: string): void {
    this.state.conceptOpen = true;
    this.state.activeConceptId = id;
    this.state.archiveOpen = false;
  }

  private openCurrentGuide(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playUiClick();
    if (this.state.phase === 1) {
      this.openConcept('xray_diffraction');
    } else if (this.state.phase === 2) {
      this.openConcept('chargaff_rules');
    } else {
      this.openConcept('discovery_team');
    }
    this.ui.sync(this.state);
  }

  private openArchive(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playUiClick();
    this.state.archiveOpen = true;
    this.state.tutorialOpen = false;
    this.state.conceptOpen = false;
    this.ui.sync(this.state);
  }

  private handleModalPrimary(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playUiClick();

    if (this.state.tutorialOpen) {
      if (this.state.tutorialStep < TUTORIAL_STEPS.length - 1) {
        this.state.tutorialStep++;
      } else {
        this.state.tutorialOpen = false;
        const nextConcept = this.pendingConceptQueue.shift();
        if (nextConcept) {
          this.openConcept(nextConcept);
        }
      }
      this.ui.sync(this.state);
      return;
    }

    if (this.state.conceptOpen) {
      const closedId = this.state.activeConceptId;
      this.state.conceptOpen = false;
      this.state.activeConceptId = null;

      if (closedId === 'photo_51_decoded') {
        this.state.phase = 2;
        this.openConcept('chargaff_rules');
      }
      this.ui.sync(this.state);
      return;
    }

    if (this.state.archiveOpen) {
      this.state.archiveOpen = false;
      this.ui.sync(this.state);
    }
  }

  private handleModalSecondary(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playUiClick();
    this.state.tutorialOpen = false;
    this.pendingConceptQueue = [];
    this.ui.sync(this.state);
  }

  public dismissModal(): void {
    const wasPhoto51 = this.state.conceptOpen && this.state.activeConceptId === 'photo_51_decoded';
    this.state.tutorialOpen = false;
    this.state.conceptOpen = false;
    this.state.activeConceptId = null;
    this.state.archiveOpen = false;
    this.pendingConceptQueue = [];
    if (wasPhoto51) {
      this.state.phase = 2;
    }
    this.ui.sync(this.state);
  }

  private setInspectingHelix(inspecting: boolean): void {
    this.audio.playUiClick();
    this.state.inspectingHelix = inspecting;
    this.ui.sync(this.state);
  }

  private toggleMute(): void {
    this.state.muted = this.audio.toggleMute();
    this.ui.sync(this.state);
  }

  public restart(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playUiClick();
    const muted = this.state.muted;
    const fresh = createInitialState(muted);
    Object.assign(this.state, fresh);
    this.state.screen = 'playing';
    this.state.phase = 1;
    this.recomputeSignalLock();
    this.pendingConceptQueue = [];
    this.ui.hideToast();
    this.ui.sync(this.state);
  }

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
  }
}

new CrackTheHelixGame();
