import { deleteState, loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { ObservatoryAudio } from './audio';
import {
  CHAPTER_ORDER,
  CHAPTERS,
  createDefaultProgress,
  createDefaultSave,
} from './data/curriculum';
import { computeJupiterMoons, computeVenusObservation, OrbitalCanvas } from './renderer/OrbitalCanvas';
import type { ChapterId, ObservatorySaveData, OrbitModelMode, SimulationState } from './types';
import { UIController } from './ui/UIController';

const SAVE_KEY = 'heliocentric_sky_save_v1';
const SPEED_PRESETS = [1, 4, 12];

class HeliocentricObservatoryGame {
  private canvasRenderer: OrbitalCanvas;
  private audio: ObservatoryAudio;
  private ui: UIController;

  private saveData: ObservatorySaveData = createDefaultSave();
  private hasExistingSave = false;
  private seenWizards = new Set<ChapterId>();
  private tutorialDone = false;

  private state: SimulationState;
  private realTimeSec = 0;
  private lastRafMs = 0;
  private uiTickAccum = 0;
  private speedIdx = 0;
  private victoryShown = false;

  constructor() {
    const canvas = document.getElementById('sky-canvas') as HTMLCanvasElement;
    this.canvasRenderer = new OrbitalCanvas(canvas);
    this.audio = new ObservatoryAudio();

    this.state = this.createInitialSimState(this.saveData);

    this.ui = new UIController({
      onStartNew: () => this.startGame(true),
      onContinueSaved: () => this.startGame(false),
      onSelectChapter: (ch) => this.selectChapter(ch, true),
      onTogglePlay: () => {
        this.audio.play('click');
        this.state.paused = !this.state.paused;
        this.ui.syncAll(this.state);
      },
      onCycleSpeed: () => {
        this.audio.play('click');
        this.speedIdx = (this.speedIdx + 1) % SPEED_PRESETS.length;
        this.state.speedMultiplier = SPEED_PRESETS[this.speedIdx];
        this.ui.syncAll(this.state);
      },
      onStepTime: () => {
        this.audio.play('focus');
        if (this.state.chapter === 'jupiter') {
          this.state.jupiterTimeDays += 1.0;
        } else if (this.state.chapter === 'venus') {
          this.state.venusOrbitDays = (this.state.venusOrbitDays + 45) % 584;
        }
        this.ui.updateLiveReadouts(this.state);
      },
      onToggleMute: () => {
        const muted = this.audio.toggleMute();
        this.ui.setMutedIcon(muted);
      },
      onSetModelMode: (mode) => this.handleSetModelMode(mode),
      onSelectTychoRow: (idx) => {
        this.audio.play('click');
        this.state.selectedTychoRow = idx;
        this.ui.syncAll(this.state);
      },
      onLogTychoError: () => this.handleLogTychoError(),
      onSetMarsEccentricity: (e) => this.handleSetMarsEccentricity(e),
      onToggleEqualAreas: () => {
        this.audio.play('click');
        this.state.showEqualAreas = !this.state.showEqualAreas;
        this.ui.syncAll(this.state);
      },
      onSetKeplerSemiMajor: (aAU) => this.handleSetKeplerSemiMajor(aAU),
      onLogKeplerProof: () => this.handleLogKeplerProof(),
      onSketchJupiterNight: () => this.handleSketchJupiterNight(),
      onLogJupiterEclipse: () => this.handleLogJupiterEclipse(),
      onSetVenusModelMode: (mode) => this.handleSetVenusModelMode(mode),
      onLogVenusPhase: () => this.handleLogVenusPhase(),
      onFinishTutorial: () => {
        this.audio.play('page');
        this.tutorialDone = true;
        this.persistSave();
        // Automatically trigger Chapter I concept wizard once tutorial wraps
        this.maybeShowWizard(this.state.chapter);
      },
      onOpenWizard: (ch) => {
        this.audio.play('page');
        this.ui.showConceptWizard(ch);
      },
      onRestartRun: () => this.restartObservatory(),
    });

    this.ui.setMutedIcon(this.audio.isMuted());
    this.bindWindowEvents();
    this.registerDebugHandle();
    void this.hydrateSave();

    requestAnimationFrame((ts) => this.loop(ts));
  }

  private createInitialSimState(save: ObservatorySaveData): SimulationState {
    return {
      screen: 'title',
      chapter: save.activeChapter,
      simTimeDays: 0,
      paused: false,
      speedMultiplier: 1,
      modelMode: 'ptolemaic',
      showTrails: true,
      selectedTychoRow: 2, // 1587 Mar 06 peak 8.4' error
      marsEccentricity: 0.0,
      keplerSemiMajorAU: 1.52,
      showEqualAreas: true,
      jupiterTimeDays: 0.2,
      venusModelMode: 'heliocentric',
      venusOrbitDays: 35,
      score: save.score,
      unlockedChapters: [...save.unlockedChapters],
      completedChapters: [...save.completedChapters],
      progress: structuredClone(save.progress),
    };
  }

  private async hydrateSave(): Promise<void> {
    const raw = await loadState<Partial<ObservatorySaveData> | null>(SAVE_KEY, null);
    if (raw && typeof raw === 'object' && Array.isArray(raw.unlockedChapters) && raw.score !== undefined) {
      const def = createDefaultSave();
      this.saveData = {
        ...def,
        ...raw,
        score: Number.isFinite(raw.score) ? Number(raw.score) : 0,
        unlockedChapters: raw.unlockedChapters.length > 0 ? raw.unlockedChapters : ['epicycles'],
        completedChapters: Array.isArray(raw.completedChapters) ? raw.completedChapters : [],
        seenWizards: Array.isArray(raw.seenWizards) ? raw.seenWizards : [],
        progress: { ...createDefaultProgress(), ...(raw.progress || {}) },
      };
      this.hasExistingSave = this.saveData.score > 0 || this.saveData.completedChapters.length > 0;
      this.ui.setHasSavedJournal(this.hasExistingSave);
    }

    registerAutoSave(() => ({ [SAVE_KEY]: this.buildSaveSnapshot() }), { intervalMs: 12000 });
  }

  private buildSaveSnapshot(): ObservatorySaveData {
    return {
      schemaVersion: 1,
      activeChapter: this.state.chapter,
      unlockedChapters: [...this.state.unlockedChapters],
      completedChapters: [...this.state.completedChapters],
      seenWizards: Array.from(this.seenWizards),
      tutorialDone: this.tutorialDone,
      score: this.state.score,
      progress: structuredClone(this.state.progress),
    };
  }

  private persistSave(): void {
    void saveState(SAVE_KEY, this.buildSaveSnapshot());
  }

  private startGame(resetNew: boolean): void {
    void this.audio.unlockAndStart();
    this.audio.play('page');

    if (resetNew) {
      this.saveData = createDefaultSave();
      void deleteState(SAVE_KEY);
      this.seenWizards.clear();
      this.tutorialDone = false;
      this.victoryShown = false;
    } else {
      this.seenWizards = new Set(this.saveData.seenWizards);
      this.tutorialDone = this.saveData.tutorialDone;
    }

    this.state = this.createInitialSimState(this.saveData);
    this.state.screen = 'playing';
    this.canvasRenderer.clearTrails();

    this.ui.showTitle(false);
    this.ui.syncAll(this.state);

    if (!this.tutorialDone) {
      this.ui.startTutorial();
    } else {
      this.maybeShowWizard(this.state.chapter);
    }
    this.syncWindowHandle();
  }

  private restartObservatory(): void {
    this.startGame(true);
  }

  private selectChapter(ch: ChapterId, playSound: boolean): void {
    if (!this.state.unlockedChapters.includes(ch)) return;
    if (playSound) this.audio.play('page');
    this.state.chapter = ch;
    this.canvasRenderer.clearTrails();
    this.ui.syncAll(this.state);
    this.maybeShowWizard(ch);
    this.persistSave();
    this.syncWindowHandle();
  }

  private maybeShowWizard(ch: ChapterId): void {
    if (this.seenWizards.has(ch)) return;
    this.seenWizards.add(ch);
    this.ui.showConceptWizard(ch);
    this.persistSave();
  }

  private awardScore(points: number, toastMsg: string): void {
    this.state.score = Math.min(1000, this.state.score + points);
    this.audio.play('discovery');
    this.ui.showToast(`+${points} ★ ${toastMsg}`);
    this.persistSave();
    this.syncWindowHandle();
  }

  private completeChapter(ch: ChapterId, nextCh?: ChapterId): void {
    if (!this.state.completedChapters.includes(ch)) {
      this.state.completedChapters.push(ch);
    }
    if (nextCh && !this.state.unlockedChapters.includes(nextCh)) {
      this.state.unlockedChapters.push(nextCh);
      this.ui.showToast(`Unlocked ${CHAPTERS[nextCh].title}!`);
    }
    this.persistSave();
    this.ui.syncAll(this.state);

    if (this.state.completedChapters.length === CHAPTER_ORDER.length && !this.victoryShown) {
      this.victoryShown = true;
      this.audio.play('victory');
      this.ui.showVictoryModal(this.state.score);
    }
  }

  // ===== CHAPTER I HANDLERS =====
  private handleSetModelMode(mode: OrbitModelMode): void {
    this.audio.play('click');
    this.state.modelMode = mode;
    this.canvasRenderer.clearTrails();
    if (mode === 'heliocentric' && !this.state.progress.comparedModels) {
      this.state.progress.comparedModels = true;
      this.awardScore(100, 'Compared Geocentric vs. Heliocentric!');
    }
    this.ui.syncAll(this.state);
    this.checkChapterIComplete();
  }

  private handleLogTychoError(): void {
    if (this.state.progress.loggedTychoError) return;
    this.state.progress.loggedTychoError = true;
    this.state.progress.comparedModels = true;
    this.awardScore(150, "Logged Tycho Brahe's 8' Discrepancy!");
    this.checkChapterIComplete();
  }

  private checkChapterIComplete(): void {
    if (this.state.progress.comparedModels && this.state.progress.loggedTychoError) {
      this.completeChapter('epicycles', 'kepler');
    }
  }

  // ===== CHAPTER II HANDLERS =====
  private handleSetMarsEccentricity(e: number): void {
    this.state.marsEccentricity = e;
    const matched = Math.abs(e - 0.093) <= 0.012;
    if (matched && !this.state.progress.matchedMarsEllipse) {
      this.state.progress.matchedMarsEllipse = true;
      this.awardScore(125, 'Mars Elliptical Orbit Matched!');
      this.checkChapterIIComplete();
    }
    this.ui.syncAll(this.state);
  }

  private handleSetKeplerSemiMajor(aAU: number): void {
    this.state.keplerSemiMajorAU = aAU;
    this.ui.syncAll(this.state);
  }

  private handleLogKeplerProof(): void {
    if (this.state.progress.solvedKeplerLaw) return;
    this.state.progress.solvedKeplerLaw = true;
    this.awardScore(125, 'Proved Kepler’s Third Law (T² = a³)!');
    this.checkChapterIIComplete();
  }

  private checkChapterIIComplete(): void {
    if (this.state.progress.matchedMarsEllipse && this.state.progress.solvedKeplerLaw) {
      this.completeChapter('kepler', 'jupiter');
    }
  }

  // ===== CHAPTER III HANDLERS =====
  private handleSketchJupiterNight(): void {
    const night = Math.floor(this.state.jupiterTimeDays) + 1;
    const moons = computeJupiterMoons(this.state.jupiterTimeDays);
    const eclipseDetected = moons.some((m) => m.eclipsed);

    // Avoid duplicate sketch of exact same night if already sketched
    if (this.state.progress.jupiterSketches.some((s) => s.night === night)) {
      this.state.jupiterTimeDays += 1.0;
      this.audio.play('focus');
      this.ui.showToast('Advanced to next clear night — ready to sketch!');
      this.ui.updateLiveReadouts(this.state);
      return;
    }

    this.audio.play('sketch');
    this.state.progress.jupiterSketches.push({
      night,
      eclipseDetected,
      positions: moons.map((m) => ({
        name: m.name,
        xNorm: m.xNorm,
        eclipsed: m.eclipsed,
        color: m.color,
      })),
    });

    const count = this.state.progress.jupiterSketches.length;
    if (count <= 4) {
      this.awardScore(35, `Sketched Night ${night} (${count}/4)!`);
    }
    if (eclipseDetected && !this.state.progress.loggedJupiterEclipse) {
      this.state.progress.loggedJupiterEclipse = true;
      this.awardScore(110, 'Captured Jupiter Moon Eclipse!');
    }
    this.ui.syncAll(this.state);
    this.checkChapterIIIComplete();
  }

  private handleLogJupiterEclipse(): void {
    if (this.state.progress.loggedJupiterEclipse) return;
    const moons = computeJupiterMoons(this.state.jupiterTimeDays);
    const eclipsed = moons.find((m) => m.eclipsed);
    if (!eclipsed) return;
    this.state.progress.loggedJupiterEclipse = true;
    this.awardScore(110, `Logged ${eclipsed.name} Eclipse in Jupiter's Shadow!`);
    this.ui.syncAll(this.state);
    this.checkChapterIIIComplete();
  }

  private checkChapterIIIComplete(): void {
    if (this.state.progress.jupiterSketches.length >= 4 && this.state.progress.loggedJupiterEclipse) {
      this.completeChapter('jupiter', 'venus');
    }
  }

  // ===== CHAPTER IV HANDLERS =====
  private handleSetVenusModelMode(mode: OrbitModelMode): void {
    this.audio.play('click');
    this.state.venusModelMode = mode;
    if (mode === 'ptolemaic' && !this.state.progress.comparedVenusModels) {
      this.state.progress.comparedVenusModels = true;
      this.awardScore(50, 'Observed Ptolemaic Crescent-Only Limit!');
    }
    this.ui.syncAll(this.state);
    this.checkChapterIVComplete();
  }

  private handleLogVenusPhase(): void {
    if (this.state.venusModelMode !== 'heliocentric') return;
    const obs = computeVenusObservation(this.state.venusOrbitDays, 'heliocentric');
    if (this.state.progress.loggedVenusPhases.includes(obs.phaseId)) return;
    this.audio.play('sketch');
    this.state.progress.loggedVenusPhases.push(obs.phaseId);
    this.awardScore(50, `Logged Venus ${obs.phaseLabel}!`);
    this.ui.syncAll(this.state);
    this.checkChapterIVComplete();
  }

  private checkChapterIVComplete(): void {
    if (
      this.state.progress.loggedVenusPhases.length >= 4 &&
      this.state.progress.comparedVenusModels
    ) {
      this.completeChapter('venus');
    }
  }

  // ===== SIMULATION LOOP =====
  private stepSim(dtSec: number): void {
    this.realTimeSec += dtSec;
    if (this.state.screen !== 'playing' || this.state.paused) return;

    const mult = this.state.speedMultiplier;
    if (this.state.chapter === 'jupiter') {
      // Smooth real-time moon motion: ~0.45 days per second at 1x
      this.state.jupiterTimeDays += dtSec * 0.45 * mult;
    } else if (this.state.chapter === 'venus') {
      // Synodic cycle ~584 days -> ~28 days/sec at 1x
      this.state.venusOrbitDays = (this.state.venusOrbitDays + dtSec * 28 * mult) % 584;
    } else {
      // Planetary orrery: ~42 days/sec at 1x
      this.state.simTimeDays += dtSec * 42 * mult;
    }
  }

  private loop(tsMs: number): void {
    const dtSec = this.lastRafMs === 0 ? 0.016 : Math.min(0.1, (tsMs - this.lastRafMs) / 1000);
    this.lastRafMs = tsMs;

    this.stepSim(dtSec);
    this.canvasRenderer.render(this.state, this.ui.isLogbookVisible(), this.realTimeSec);

    this.uiTickAccum += dtSec;
    if (this.state.screen === 'playing' && this.uiTickAccum >= 0.12) {
      this.uiTickAccum = 0;
      this.ui.updateLiveReadouts(this.state);
      this.syncWindowHandle();
    }

    requestAnimationFrame((nextTs) => this.loop(nextTs));
  }

  private bindWindowEvents(): void {
    window.addEventListener('resize', () => this.canvasRenderer.resize());
    window.addEventListener('keydown', (e) => {
      if (this.state.screen !== 'playing') return;
      if (e.code === 'Space') {
        e.preventDefault();
        this.state.paused = !this.state.paused;
        this.ui.syncAll(this.state);
      } else if (e.key === '1') {
        this.selectChapter('epicycles', true);
      } else if (e.key === '2') {
        this.selectChapter('kepler', true);
      } else if (e.key === '3') {
        this.selectChapter('jupiter', true);
      } else if (e.key === '4') {
        this.selectChapter('venus', true);
      } else if (e.key === 'm' || e.key === 'M') {
        const muted = this.audio.toggleMute();
        this.ui.setMutedIcon(muted);
      }
    });
  }

  private registerDebugHandle(): void {
    window.game = {
      state: {
        screen: this.state.screen,
        score: this.state.score,
        lives: 1,
        chapter: this.state.chapter,
        simTimeDays: this.state.simTimeDays,
        completedChapters: [...this.state.completedChapters],
        player: {
          toolkit: CHAPTERS[this.state.chapter].toolkit,
          score: this.state.score,
        },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSim(dt);
        }
        this.canvasRenderer.render(this.state, this.ui.isLogbookVisible(), this.realTimeSec);
        this.ui.updateLiveReadouts(this.state);
        this.syncWindowHandle();
      },
      pause: () => {
        this.state.paused = true;
        this.ui.syncAll(this.state);
      },
      resume: () => {
        this.state.paused = false;
        this.ui.syncAll(this.state);
      },
      setChapter: (ch: ChapterId) => {
        if (!this.state.unlockedChapters.includes(ch)) {
          this.state.unlockedChapters.push(ch);
        }
        this.selectChapter(ch, false);
      },
    };
  }

  private syncWindowHandle(): void {
    if (!window.game) return;
    window.game.state.screen = this.state.screen;
    window.game.state.score = this.state.score;
    window.game.state.chapter = this.state.chapter;
    window.game.state.simTimeDays = Math.round(this.state.simTimeDays * 10) / 10;
    window.game.state.completedChapters = [...this.state.completedChapters];
    window.game.state.player = {
      toolkit: CHAPTERS[this.state.chapter].toolkit,
      score: this.state.score,
    };
  }
}

document.fonts.ready.then(() => {
  new HeliocentricObservatoryGame();
});
