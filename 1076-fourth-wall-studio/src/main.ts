import * as THREE from 'three';
import { createAudio } from '@pillowfort/web-kit/audio';
import { evaluateStaging, SCENARIOS } from './data';
import { StageScene } from './stageScene';
import { StudioUI } from './ui';
import type {
  ActorState,
  BlockingSpread,
  CameraPreset,
  DialogueLine,
  GameStateSnapshot,
  Philosophy,
  ScreenState,
  StageConfig,
} from './types';

class FourthWallStudio {
  private stage: StageScene;
  private ui: StudioUI;
  private audio = createAudio({
    bgmVolume: 0.34,
    sfxVolume: 0.72,
    muteStorageKey: 'fourth_wall_studio_muted',
  });

  private screen: ScreenState = 'title';
  private paused = false;
  private scenarioIndex = 0;
  private dualActPhase: 'A' | 'B' | null = null;
  private sandboxMode = false;
  private totalScoreAccum = 0;
  private completedScenarios = 0;
  private lastScore = 0;

  private tutorialActive = true;
  private tutorialStep = 0;

  // Performance playback state
  private perfElapsed = 0;
  private perfDuration = 5.6;
  private perfLines: DialogueLine[] = [];
  private perfActiveLineIdx = -1;

  private config: StageConfig = this.createDefaultConfig();
  private timer = new THREE.Timer();
  private rafId = 0;

  constructor() {
    const canvas = document.getElementById('stage-canvas') as HTMLCanvasElement;
    this.stage = new StageScene(canvas, {
      onActorSelect: (id) => this.handleActorSelect(id),
      onStageFloorTap: (x, z) => this.handleStageFloorTap(x, z),
    });

    this.ui = new StudioUI({
      onStartStudio: () => this.startStudio(),
      onWarmLightChange: (v) => this.setWarmLight(v),
      onCoolLightChange: (v) => this.setCoolLight(v),
      onGelPreset: (p) => this.applyGelPreset(p),
      onSetModeChange: (m) => this.setSetMode(m),
      onVisibleRigToggle: (v) => this.setVisibleRig(v),
      onProjectedStatsToggle: (v) => this.setProjectedStats(v),
      onSelectActor: (id) => this.handleActorSelect(id),
      onActorFacingChange: (f) => this.setSelectedActorFacing(f),
      onAllActorsFacing: (f) => this.setAllActorsFacing(f),
      onBlockingSpreadChange: (s) => this.setBlockingSpread(s),
      onRunScene: () => this.runScene(),
      onSkipPerformance: () => this.finishPerformance(),
      onNextScenario: () => this.nextScenario(),
      onRetryScenario: () => this.retryScenario(),
      onToggleMute: () => this.toggleMute(),
      onCameraPreset: (p) => this.setCameraPreset(p),
      onSkipTutorial: () => this.skipTutorial(),
      onReplayAll: () => this.replayAll(),
      onEnterSandbox: () => this.enterSandbox(),
    });

    this.ui.setReady(false);
    this.ui.setMuted(this.audio.isMuted());

    window.addEventListener('resize', () => this.stage.resize());
    this.registerWindowHandle();
    this.boot();
  }

  private async boot(): Promise<void> {
    await this.audio.load({
      bgm: 'assets/audio/bgm_studio.mp3',
      click: 'assets/audio/sfx_click.wav',
      gel: 'assets/audio/sfx_gel.wav',
      placard: 'assets/audio/sfx_placard.wav',
      blocking: 'assets/audio/sfx_blocking.wav',
      curtain: 'assets/audio/sfx_curtain.wav',
      applause: 'assets/audio/sfx_applause.wav',
      chime: 'assets/audio/sfx_chime.wav',
      complete: 'assets/audio/sfx_complete.wav',
    });

    await this.stage.loadAssets();
    this.loadScenario(0, true);
    this.stage.setTitleOrbit(true);
    this.ui.setReady(true);

    this.timer.reset();
    const loop = (time: number) => {
      this.rafId = requestAnimationFrame(loop);
      this.timer.update(time);
      const dt = Math.min(this.timer.getDelta(), 0.05);
      if (!this.paused) {
        this.step(dt);
      }
      this.stage.render();
    };
    this.rafId = requestAnimationFrame(loop);
  }

  private createDefaultConfig(): StageConfig {
    return {
      warmLight: 70,
      coolLight: 35,
      warmGel: '#ffad5c',
      coolGel: '#8cc9ff',
      setMode: 'realism',
      visibleRig: false,
      projectedStats: false,
      blockingSpread: 'balanced',
      selectedActorId: 'maya',
      actors: [
        { id: 'maya', name: 'Maya', role: 'Drama Club', active: true, x: -1.1, z: 0.35, facing: 'partner' },
        { id: 'leo', name: 'Leo', role: 'Treasurer', active: true, x: 1.1, z: 0.35, facing: 'partner' },
        { id: 'jordan', name: 'Jordan', role: 'Planner', active: false, x: 0.0, z: -0.9, facing: 'partner' },
      ],
    };
  }

  private currentScenario() {
    return SCENARIOS[this.scenarioIndex] ?? SCENARIOS[0];
  }

  private effectiveTarget(): Philosophy {
    const sc = this.currentScenario();
    if (sc.isDualAct && this.dualActPhase === 'B') return 'brecht';
    return sc.targetPhilosophy;
  }

  private loadScenario(index: number, immediate = false): void {
    this.scenarioIndex = Math.max(0, Math.min(SCENARIOS.length - 1, index));
    const sc = this.currentScenario();
    this.dualActPhase = sc.isDualAct ? 'A' : null;

    this.config = {
      ...this.createDefaultConfig(),
      ...sc.initialConfig,
      actors: this.createDefaultConfig().actors.map((a) => ({
        ...a,
        active: sc.activeActors.includes(a.id),
        role: sc.actorRoles[a.id],
        facing: sc.targetPhilosophy === 'stanislavski' ? 'audience' : 'partner',
      })),
    };
    this.applySpreadPositions(this.config.blockingSpread);
    this.config.selectedActorId = sc.activeActors[0];

    this.stage.applyConfig(this.config, sc, immediate);
    this.syncUI();
  }

  private applySpreadPositions(spread: BlockingSpread): void {
    const active = this.config.actors.filter((a) => a.active);
    if (active.length === 2) {
      const dx = spread === 'intimate' ? 0.85 : spread === 'balanced' ? 1.35 : 2.1;
      const z = spread === 'spread' ? 1.1 : 0.45;
      active[0].x = -dx;
      active[0].z = z;
      active[1].x = dx;
      active[1].z = z;
    } else if (active.length === 3) {
      const dx = spread === 'intimate' ? 1.0 : spread === 'balanced' ? 1.55 : 2.25;
      const zFront = spread === 'spread' ? 1.25 : 0.65;
      const zBack = spread === 'spread' ? 0.45 : -0.75;
      active[0].x = -dx;
      active[0].z = zFront;
      active[1].x = dx;
      active[1].z = zFront;
      active[2].x = 0;
      active[2].z = zBack;
    }
  }

  private syncUI(): void {
    const sc = this.currentScenario();
    this.ui.syncState(
      this.config,
      sc,
      SCENARIOS.length,
      this.effectiveTarget(),
      this.dualActPhase,
      this.sandboxMode
    );
    this.ui.updateTutorial(this.tutorialStep, this.tutorialActive && this.screen === 'playing');
    this.refreshWindowState();
  }

  public startStudio(): void {
    this.audio.unlock();
    this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    this.audio.playSfx('curtain');

    this.screen = 'playing';
    this.stage.setTitleOrbit(false);
    this.ui.showTitle(false);
    this.syncUI();

    if (this.tutorialActive) {
      this.ui.triggerConceptPopup('lighting_gels');
    }
  }

  private advanceTutorialIf(stepId: string): void {
    if (!this.tutorialActive) return;
    const expectedSteps = ['lighting_test', 'set_toggle', 'actor_blocking', 'run_scene'];
    if (expectedSteps[this.tutorialStep] === stepId) {
      this.tutorialStep++;
      this.audio.playSfx('chime');
      if (this.tutorialStep === 1) this.ui.triggerConceptPopup('alienation');
      if (this.tutorialStep === 2) this.ui.triggerConceptPopup('blocking');
      if (this.tutorialStep === 3) this.ui.triggerConceptPopup('fourth_wall');
      if (this.tutorialStep >= expectedSteps.length) {
        this.tutorialActive = false;
      }
      this.ui.updateTutorial(this.tutorialStep, this.tutorialActive && this.screen === 'playing');
    }
  }

  private setWarmLight(val: number): void {
    this.config.warmLight = Math.max(0, Math.min(100, val));
    this.audio.playSfx('click', { minGapMs: 80, volume: 0.35 });
    this.stage.applyConfig(this.config, this.currentScenario());
    this.advanceTutorialIf('lighting_test');
    this.syncUI();
  }

  private setCoolLight(val: number): void {
    this.config.coolLight = Math.max(0, Math.min(100, val));
    this.audio.playSfx('click', { minGapMs: 80, volume: 0.35 });
    this.stage.applyConfig(this.config, this.currentScenario());
    this.advanceTutorialIf('lighting_test');
    this.syncUI();
  }

  private applyGelPreset(preset: 'warm' | 'natural' | 'stark' | 'cool'): void {
    this.audio.playSfx('gel');
    if (preset === 'warm') {
      this.config.warmLight = 88;
      this.config.coolLight = 18;
      this.config.warmGel = '#ffa447';
    } else if (preset === 'natural') {
      this.config.warmLight = 72;
      this.config.coolLight = 34;
      this.config.warmGel = '#ffbc6e';
    } else if (preset === 'stark') {
      this.config.warmLight = 28;
      this.config.coolLight = 88;
      this.config.coolGel = '#e6f3ff';
    } else {
      this.config.warmLight = 16;
      this.config.coolLight = 94;
      this.config.coolGel = '#6fd0ff';
    }
    this.stage.applyConfig(this.config, this.currentScenario());
    this.advanceTutorialIf('lighting_test');
    this.syncUI();
  }

  private setSetMode(mode: 'realism' | 'minimalist'): void {
    this.config.setMode = mode;
    this.audio.playSfx('placard');
    this.stage.applyConfig(this.config, this.currentScenario());
    this.ui.triggerConceptPopup(mode === 'minimalist' ? 'alienation' : 'fourth_wall');
    this.advanceTutorialIf('set_toggle');
    this.syncUI();
  }

  private setVisibleRig(val: boolean): void {
    this.config.visibleRig = val;
    this.audio.playSfx('placard');
    this.stage.applyConfig(this.config, this.currentScenario());
    if (val) this.ui.triggerConceptPopup('alienation');
    this.advanceTutorialIf('set_toggle');
    this.syncUI();
  }

  private setProjectedStats(val: boolean): void {
    this.config.projectedStats = val;
    this.audio.playSfx('placard');
    this.stage.applyConfig(this.config, this.currentScenario());
    if (val) this.ui.triggerConceptPopup('placards');
    this.advanceTutorialIf('set_toggle');
    this.syncUI();
  }

  private handleActorSelect(id: 'maya' | 'leo' | 'jordan'): void {
    if (this.screen !== 'playing') return;
    this.config.selectedActorId = id;
    this.audio.playSfx('click');
    this.stage.applyConfig(this.config, this.currentScenario());
    this.syncUI();
  }

  private handleStageFloorTap(x: number, z: number): void {
    if (this.screen !== 'playing') return;
    const actor = this.config.actors.find((a) => a.id === this.config.selectedActorId);
    if (!actor || !actor.active) return;
    actor.x = Number(x.toFixed(2));
    actor.z = Number(z.toFixed(2));
    this.audio.playSfx('blocking');
    this.stage.applyConfig(this.config, this.currentScenario());
    this.advanceTutorialIf('actor_blocking');
    this.syncUI();
  }

  private setSelectedActorFacing(facing: 'partner' | 'audience'): void {
    const actor = this.config.actors.find((a) => a.id === this.config.selectedActorId);
    if (!actor) return;
    actor.facing = facing;
    this.audio.playSfx('blocking');
    this.stage.applyConfig(this.config, this.currentScenario());
    this.ui.triggerConceptPopup('blocking');
    this.advanceTutorialIf('actor_blocking');
    this.syncUI();
  }

  private setAllActorsFacing(facing: 'partner' | 'audience'): void {
    for (const a of this.config.actors) {
      if (a.active) a.facing = facing;
    }
    this.audio.playSfx('blocking');
    this.stage.applyConfig(this.config, this.currentScenario());
    this.ui.triggerConceptPopup('blocking');
    this.advanceTutorialIf('actor_blocking');
    this.syncUI();
  }

  private setBlockingSpread(spread: BlockingSpread): void {
    this.config.blockingSpread = spread;
    this.applySpreadPositions(spread);
    this.audio.playSfx('blocking');
    this.stage.applyConfig(this.config, this.currentScenario());
    this.advanceTutorialIf('actor_blocking');
    this.syncUI();
  }

  public runScene(): void {
    if (this.screen !== 'playing') return;
    this.advanceTutorialIf('run_scene');
    this.audio.playSfx('curtain');

    const sc = this.currentScenario();
    const evalPreview = evaluateStaging(this.config, this.effectiveTarget(), sc);
    this.perfLines =
      evalPreview.dominantStyle === 'brecht' ? sc.brechtScript : sc.realismScript;
    this.perfElapsed = 0;
    this.perfDuration = Math.max(4.5, this.perfLines.length * 1.9);
    this.perfActiveLineIdx = -1;

    this.screen = 'performing';
    this.stage.setCameraPreset('audience');
    const styleLabel =
      evalPreview.dominantStyle === 'brecht'
        ? 'LIVE PERFORMANCE • EPIC THEATER STYLE'
        : 'LIVE PERFORMANCE • STANISLAVSKI REALISM';
    this.ui.setPerformanceMode(true, styleLabel);
    this.ui.updateTutorial(this.tutorialStep, false);
    this.refreshWindowState();
  }

  private finishPerformance(): void {
    if (this.screen !== 'performing') return;
    this.stage.setSpeakingActor(null);
    this.ui.setPerformanceMode(false);
    this.stage.setCameraPreset('director');

    const sc = this.currentScenario();
    const target = this.effectiveTarget();
    const result = evaluateStaging(this.config, target, sc);
    this.lastScore = result.totalScore;
    if (!this.sandboxMode) {
      this.totalScoreAccum += result.totalScore;
      this.completedScenarios++;
    }

    this.screen = 'review';
    this.audio.playSfx(result.matchedTarget ? 'applause' : 'chime');

    let nextLabel = 'Next Scenario →';
    if (this.sandboxMode) {
      nextLabel = 'Back to Sandbox';
    } else if (sc.isDualAct && this.dualActPhase === 'A') {
      nextLabel = 'Direct Act B (Brecht) →';
    } else if (this.scenarioIndex >= SCENARIOS.length - 1) {
      nextLabel = 'View Opening Night Review →';
    }

    this.ui.showReviewModal(result, sc, nextLabel);
    this.refreshWindowState();
  }

  public nextScenario(): void {
    this.ui.hideReviewModal();
    this.audio.playSfx('click');

    if (this.sandboxMode) {
      this.screen = 'playing';
      this.syncUI();
      return;
    }

    const sc = this.currentScenario();
    if (sc.isDualAct && this.dualActPhase === 'A') {
      this.dualActPhase = 'B';
      this.screen = 'playing';
      this.syncUI();
      return;
    }

    if (this.scenarioIndex < SCENARIOS.length - 1) {
      this.screen = 'playing';
      this.loadScenario(this.scenarioIndex + 1);
      return;
    }

    // Completed all 4 scenarios!
    this.screen = 'gameover';
    this.audio.playSfx('complete');
    const avg = Math.round(this.totalScoreAccum / Math.max(1, this.completedScenarios));
    this.ui.showCompleteModal(avg);
    this.refreshWindowState();
  }

  private retryScenario(): void {
    this.ui.hideReviewModal();
    this.audio.playSfx('click');
    this.screen = 'playing';
    this.syncUI();
  }

  private replayAll(): void {
    this.ui.hideCompleteModal();
    this.audio.playSfx('curtain');
    this.sandboxMode = false;
    this.totalScoreAccum = 0;
    this.completedScenarios = 0;
    this.tutorialActive = false;
    this.screen = 'playing';
    this.loadScenario(0);
  }

  private enterSandbox(): void {
    this.ui.hideCompleteModal();
    this.audio.playSfx('click');
    this.sandboxMode = true;
    this.tutorialActive = false;
    this.screen = 'playing';
    this.syncUI();
  }

  private toggleMute(): void {
    this.audio.toggleMute();
    this.ui.setMuted(this.audio.isMuted());
  }

  private setCameraPreset(preset: CameraPreset): void {
    this.audio.playSfx('click');
    this.stage.setCameraPreset(preset);
  }

  private skipTutorial(): void {
    this.tutorialActive = false;
    this.audio.playSfx('click');
    this.ui.updateTutorial(this.tutorialStep, false);
    this.refreshWindowState();
  }

  public applyPreset(style: Philosophy): void {
    if (style === 'stanislavski') {
      this.config.warmLight = 88;
      this.config.coolLight = 18;
      this.config.setMode = 'realism';
      this.config.visibleRig = false;
      this.config.projectedStats = false;
      this.config.blockingSpread = 'intimate';
      for (const a of this.config.actors) a.facing = 'partner';
    } else {
      this.config.warmLight = 20;
      this.config.coolLight = 92;
      this.config.setMode = 'minimalist';
      this.config.visibleRig = true;
      this.config.projectedStats = true;
      this.config.blockingSpread = 'spread';
      for (const a of this.config.actors) a.facing = 'audience';
    }
    this.applySpreadPositions(this.config.blockingSpread);
    this.stage.applyConfig(this.config, this.currentScenario());
    this.syncUI();
  }

  private step(dt: number): void {
    this.stage.update(dt);

    if (this.screen === 'performing') {
      this.perfElapsed += dt;
      const progress = Math.min(1, this.perfElapsed / this.perfDuration);
      const lineIdx = Math.min(
        this.perfLines.length - 1,
        Math.floor(progress * this.perfLines.length)
      );
      const line = this.perfLines[lineIdx];
      if (line && lineIdx !== this.perfActiveLineIdx) {
        this.perfActiveLineIdx = lineIdx;
        this.stage.setSpeakingActor(line.actorId, line.gesture);
        this.audio.playSfx('click', { volume: 0.25 });
      }
      if (line) {
        const actor = this.config.actors.find((a) => a.id === line.actorId);
        const pos = this.stage.getActorScreenPosition(line.actorId);
        this.ui.updatePerformanceOverlay(
          progress,
          actor ? `${actor.name} (${actor.role.split('•')[1]?.trim() || actor.role})` : line.actorId,
          line.text,
          pos
        );
      }
      if (this.perfElapsed >= this.perfDuration) {
        this.finishPerformance();
      }
    }
  }

  private buildStateSnapshot(): GameStateSnapshot {
    const active = this.config.actors.filter((a) => a.active);
    return {
      screen: this.screen,
      score: this.totalScoreAccum,
      lives: 3,
      scenarioIndex: this.scenarioIndex,
      scenarioCount: SCENARIOS.length,
      targetPhilosophy: this.effectiveTarget(),
      tutorialStep: this.tutorialStep,
      tutorialActive: this.tutorialActive,
      dualActPhase: this.dualActPhase,
      lastScore: this.lastScore,
      completedScenarios: this.completedScenarios,
      player: {
        warmLight: this.config.warmLight,
        coolLight: this.config.coolLight,
        setMode: this.config.setMode,
        visibleRig: this.config.visibleRig,
        projectedStats: this.config.projectedStats,
        directAddressCount: active.filter((a) => a.facing === 'audience').length,
      },
    };
  }

  private refreshWindowState(): void {
    if (window.game) {
      window.game.state = this.buildStateSnapshot();
    }
  }

  private registerWindowHandle(): void {
    window.game = {
      state: this.buildStateSnapshot(),
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.step(dt);
        }
        this.refreshWindowState();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startStudio: () => this.startStudio(),
      runScene: () => this.runScene(),
      applyPreset: (style: Philosophy) => this.applyPreset(style),
      nextScenario: () => this.nextScenario(),
    };
  }
}

new FourthWallStudio();
