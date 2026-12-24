import Phaser from 'phaser';
import { createAudio } from '@pillowfort/web-kit/audio';
import {
  deleteState,
  loadState,
  registerAutoSave,
  saveState,
} from '@pillowfort/web-kit/platform';
import { MetropolisScene } from './scenes/MetropolisScene';
import { CivicSimulation } from './sim/CivicSimulation';
import { DashboardUI } from './ui/DashboardUI';
import type { PillarId, SimulationState } from './types';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (k: string) => any } })
    ?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite');
  const texturer = nodes?.getNode?.('TexturerTileSprite');
  if (!submitter || !texturer || texturer._hwRepeatPatched) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (this: any, ctx: any, go: any, el: any) {
    origRun.call(this, ctx, go, el);
    const f = this.frame;
    const glTex = f?.source?.glTexture;
    const hwRepeat =
      !go.isCropped &&
      glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT &&
      glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT &&
      f.u0 === 0 &&
      f.v0 === 1 &&
      f.u1 === 1 &&
      f.v1 === 0;
    submitter._renderOptions.wrapFrame = !hwRepeat;
    if (hwRepeat) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

async function bootstrap(): Promise<void> {
  // 1. Wait for offline fonts to be ready
  if (document.fonts?.ready) {
    await document.fonts.ready.catch(() => {});
  }

  // 2. Initialize Web Audio Manager
  const audio = createAudio({
    bgmVolume: 0.34,
    sfxVolume: 0.7,
    muteStorageKey: 'civic_architect_muted',
  });

  // Preload BGM and layered SFX asynchronously
  void audio.load({
    bgm: 'assets/audio/bgm_metropolis.mp3',
    ui_click: 'assets/audio/ui_click.wav',
    policy_on: 'assets/audio/policy_on.wav',
    policy_off: 'assets/audio/policy_off.wav',
    year_tick: 'assets/audio/year_tick.wav',
    event_alert: 'assets/audio/event_alert.wav',
    milestone_fanfare: 'assets/audio/milestone_fanfare.wav',
    tutorial_step: 'assets/audio/tutorial_step.wav',
  });

  const startMusicOnGesture = () => {
    audio.unlock();
    audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
  };
  window.addEventListener('pointerdown', startMusicOnGesture, { once: true });
  window.addEventListener('keydown', startMusicOnGesture, { once: true });

  // 3. Load saved state & high score via Pillowfort platform storage
  const highScore = await loadState<number>('civic_high_score', 0);
  const savedRun = await loadState<Partial<SimulationState> | null>('civic_active_run', null);

  const sim = new CivicSimulation(Number.isFinite(highScore) ? highScore : 0);
  let hasValidSave = false;
  if (savedRun && typeof savedRun === 'object' && Number.isFinite(savedRun.year) && (savedRun.year ?? 1) > 1 && (savedRun.year ?? 1) < 30) {
    sim.hydrate(savedRun, highScore);
    hasValidSave = true;
  }

  // 4. Create Dashboard UI
  const ui = new DashboardUI(sim, audio, {
    onNewGame: () => {
      void deleteState('civic_active_run');
      sim.startNewTerm(false);
      startMusicOnGesture();
    },
    onContinue: () => {
      sim.resumeSavedTerm();
      startMusicOnGesture();
    },
  });
  ui.setHasSavedRun(hasValidSave);

  // 5. Boot Phaser 4 Living Metropolis Scene
  const phaserConfig: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'phaser-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#0b1628',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      antialias: true,
    },
    callbacks: {
      postBoot: enableTileSpriteHardwareRepeat,
    },
    scene: [],
  };

  const game = new Phaser.Game(phaserConfig);
  game.scene.add('MetropolisScene', MetropolisScene, true, {
    sim,
    onLandmarkClick: (pillar: PillarId) => ui.focusPillar(pillar),
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // 6. Auto-save & milestone persistence
  sim.on('yearAdvanced', () => {
    void saveState('civic_active_run', sim.state);
    void saveState('civic_high_score', sim.state.highScore);
  });

  sim.on('gameEnded', () => {
    void deleteState('civic_active_run');
    void saveState('civic_high_score', sim.state.highScore);
    ui.setHasSavedRun(false);
  });

  registerAutoSave(
    () => ({
      civic_high_score: sim.state.highScore,
      ...(sim.state.screen === 'playing' ? { civic_active_run: sim.state } : {}),
    }),
    { intervalMs: 12000 }
  );

  // 7. Register window.game debug & deterministic playtest handle
  window.game = {
    get state() {
      return {
        screen: sim.state.screen,
        score: sim.state.score,
        lives: Math.max(0, Math.round(sim.state.metrics.trust)),
        year: sim.state.year,
        treasury: sim.state.metrics.treasury,
        metrics: { ...sim.state.metrics },
        tutorialStep: sim.state.tutorialStep,
        activeEventId: sim.state.activeEventId,
        player: { role: 'Chief Civic Architect', year: sim.state.year },
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.25));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
    },
    pause() {
      sim.setSpeed(0);
    },
    resume() {
      sim.setSpeed(1);
    },
    startGame(skipTutorial = false) {
      sim.startNewTerm(skipTutorial);
    },
    advanceYear() {
      sim.advanceYear();
    },
    togglePolicy(policyId: string) {
      sim.togglePolicy(policyId);
    },
    triggerAction(actionId: string) {
      sim.triggerAction(actionId);
    },
    resolveEvent(choiceId: string) {
      sim.resolveEvent(choiceId);
    },
    setBudget(pillar: PillarId, value: number) {
      sim.setBudget(pillar, value);
    },
  };
}

void bootstrap();
