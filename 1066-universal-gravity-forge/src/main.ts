import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { GameAudio } from './audio';
import { ObservatoryScene } from './scenes/ObservatoryScene';
import { bindAutoSave, DEFAULT_SAVE, loadProgress, persistProgress } from './storage';
import { HudController } from './ui';
import type { DiscoveryId, GameScreen, LabMode, OrbitalState, SaveData } from './types';

const SCORE_REWARDS: Record<DiscoveryId, number> = {
  suborbital: 100,
  circular: 300,
  elliptical: 250,
  escape: 300,
  prism: 350,
};

async function boot(): Promise<void> {
  // Wait briefly for offline Spectral font so typography renders cleanly
  if (document.fonts?.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => setTimeout(resolve, 400)),
    ]);
  }

  const eventsBus = new EventEmitter();
  const audio = new GameAudio();
  const hud = new HudController(eventsBus);
  let saveData: SaveData = await loadProgress();

  let screen: GameScreen = 'title';
  let sceneRef: ObservatoryScene | null = null;

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#080f24',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [ObservatoryScene],
  });

  // Handle WebGL context loss safely
  const canvas = game.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }

  // Pass event bus into the scene on boot
  game.events.once('ready', () => {
    const s = game.scene.getScene('ObservatoryScene') as ObservatoryScene | undefined;
    if (s) {
      s.eventsBus = eventsBus;
      sceneRef = s;
    }
  });

  // Start the scene with our event bus explicitly
  game.scene.start('ObservatoryScene', { eventsBus });

  const syncWindowState = () => {
    if (!window.game) return;
    window.game.state.screen = screen;
    window.game.state.mode = sceneRef?.mode ?? 'cannon';
    window.game.state.score = saveData.score;
    window.game.state.discoveries = [...saveData.discoveries];
    window.game.state.velocityKms = sceneRef?.velocityKms ?? 4.5;
    window.game.state.angleDeg = sceneRef?.angleDeg ?? 0;
    window.game.state.windEnabled = saveData.windEnabled;
    window.game.state.orbitalState = sceneRef?.getLatestOrbitalState() ?? 'ready';
    window.game.state.prismSolved = sceneRef?.prismSolved ?? false;
    window.game.state.player = sceneRef?.getActiveProjectilePosition() ?? { x: 0, y: -142 };
  };

  const unlockDiscovery = (id: DiscoveryId) => {
    const isNew = !saveData.discoveries.includes(id);
    if (isNew) {
      saveData.discoveries.push(id);
      saveData.score += SCORE_REWARDS[id];
      audio.play(id === 'prism' ? 'prism' : 'journal');
      hud.setScoreAndDiscoveries(saveData.score, saveData.discoveries, saveData.tutorialSkipped);
      hud.showDiscoveryDialogue(id);
      void persistProgress(saveData);
    } else if (id === 'circular' || id === 'elliptical' || id === 'escape') {
      saveData.score += 50;
      audio.play('orbit');
      hud.setScoreAndDiscoveries(saveData.score, saveData.discoveries, saveData.tutorialSkipped);
    }
    syncWindowState();
  };

  const startExperiment = () => {
    if (screen === 'playing') return;
    screen = 'playing';
    void audio.unlockAndStart();
    audio.play('click');
    if (sceneRef) {
      sceneRef.playing = true;
      sceneRef.setWindEnabled(saveData.windEnabled);
    }
    hud.showGameplayHud();
    hud.setScoreAndDiscoveries(saveData.score, saveData.discoveries, saveData.tutorialSkipped);
    hud.setWindDisplay(saveData.windEnabled);
    hud.setMuteDisplay(audio.isMuted());
    syncWindowState();
  };

  eventsBus.on('scene:ready', () => {
    sceneRef = game.scene.getScene('ObservatoryScene') as ObservatoryScene;
    sceneRef.setWindEnabled(saveData.windEnabled);
    hud.setWindDisplay(saveData.windEnabled);
    hud.setMuteDisplay(audio.isMuted());
    hud.setScoreAndDiscoveries(saveData.score, saveData.discoveries, saveData.tutorialSkipped);
    syncWindowState();
  });

  // UI -> Scene bindings
  eventsBus.on('ui:start', startExperiment);

  eventsBus.on('ui:mode', (mode: LabMode) => {
    void audio.unlockAndStart();
    audio.play('click');
    sceneRef?.setLabMode(mode);
    hud.setMode(mode);
    syncWindowState();
  });

  eventsBus.on('ui:velocity', (kms: number) => {
    sceneRef?.setVelocityKms(kms);
    syncWindowState();
  });

  eventsBus.on('ui:angle', (deg: number) => {
    sceneRef?.setAngleDeg(deg);
    syncWindowState();
  });

  eventsBus.on('ui:fire', () => {
    void audio.unlockAndStart();
    saveData.shotsFired += 1;
    sceneRef?.fireCannon();
    syncWindowState();
  });

  eventsBus.on('ui:toggle-wind', () => {
    void audio.unlockAndStart();
    audio.play('click');
    saveData.windEnabled = !saveData.windEnabled;
    sceneRef?.setWindEnabled(saveData.windEnabled);
    hud.setWindDisplay(saveData.windEnabled);
    void persistProgress(saveData);
    syncWindowState();
  });

  eventsBus.on('ui:clear', () => {
    audio.play('click');
    sceneRef?.clearProjectiles();
    syncWindowState();
  });

  eventsBus.on('ui:prisms', ({ p1, p2 }: { p1: number; p2: number }) => {
    void audio.unlockAndStart();
    sceneRef?.setPrismAngles(p1, p2, false);
    syncWindowState();
  });

  eventsBus.on('ui:mute', () => {
    void audio.unlockAndStart();
    const muted = audio.toggleMute();
    hud.setMuteDisplay(muted);
  });

  eventsBus.on('ui:click', () => {
    audio.play('click');
  });

  eventsBus.on('ui:tutorial-skipped', () => {
    saveData.tutorialSkipped = true;
    void persistProgress(saveData);
  });

  // Scene -> UI & Audio bindings
  eventsBus.on('cannon:fired', () => {
    audio.play('cannon');
  });

  eventsBus.on('projectile:impact', () => {
    audio.play('impact');
  });

  eventsBus.on('projectile:wind', ({ showTip }: { showTip: boolean }) => {
    audio.play('whoosh');
    if (showTip && !saveData.discoveries.includes('circular')) {
      hud.showWindShearDialogue();
    }
  });

  eventsBus.on('orbital:classified', ({ classification }: { classification: OrbitalState }) => {
    if (
      classification === 'suborbital' ||
      classification === 'circular' ||
      classification === 'elliptical' ||
      classification === 'escape'
    ) {
      if (classification !== 'suborbital') {
        audio.play('orbit');
      }
      unlockDiscovery(classification);
    }
  });

  eventsBus.on('telemetry:update', (snap) => {
    hud.updateTelemetry(snap);
    syncWindowState();
  });

  eventsBus.on('prism:update', ({ snap, syncSliders, newlySolved }) => {
    hud.updatePrismDisplay(snap, syncSliders);
    if (newlySolved) {
      audio.play('prism');
      unlockDiscovery('prism');
    }
    syncWindowState();
  });

  eventsBus.on('controls:sync', () => {
    if (!sceneRef) return;
    hud.setVelocityDisplay(sceneRef.velocityKms);
    hud.setAngleDisplay(sceneRef.angleDeg);
  });

  // Keyboard shortcuts for desktop accessibility
  window.addEventListener('keydown', (e: KeyboardEvent) => {
    if (screen === 'title') {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        startExperiment();
      }
      return;
    }

    if (hud.isModalOpen()) {
      if (e.code === 'Escape' || e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        hud.dismissDialogue();
        hud.closeJournal();
      }
      return;
    }

    if (!sceneRef) return;

    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      if (sceneRef.mode === 'cannon') {
        sceneRef.fireCannon();
      }
    } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
      e.preventDefault();
      if (sceneRef.mode === 'cannon') {
        sceneRef.setVelocityKms(sceneRef.velocityKms + 0.2);
        hud.setVelocityDisplay(sceneRef.velocityKms);
      } else {
        sceneRef.setPrismAngles(sceneRef.prism1AngleDeg + 2, sceneRef.prism2AngleDeg, true);
      }
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      e.preventDefault();
      if (sceneRef.mode === 'cannon') {
        sceneRef.setVelocityKms(sceneRef.velocityKms - 0.2);
        hud.setVelocityDisplay(sceneRef.velocityKms);
      } else {
        sceneRef.setPrismAngles(sceneRef.prism1AngleDeg - 2, sceneRef.prism2AngleDeg, true);
      }
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      e.preventDefault();
      if (sceneRef.mode === 'cannon') {
        sceneRef.setAngleDeg(sceneRef.angleDeg + 1);
        hud.setAngleDisplay(sceneRef.angleDeg);
      } else {
        sceneRef.setPrismAngles(sceneRef.prism1AngleDeg, sceneRef.prism2AngleDeg + 2, true);
      }
    } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      e.preventDefault();
      if (sceneRef.mode === 'cannon') {
        sceneRef.setAngleDeg(sceneRef.angleDeg - 1);
        hud.setAngleDisplay(sceneRef.angleDeg);
      } else {
        sceneRef.setPrismAngles(sceneRef.prism1AngleDeg, sceneRef.prism2AngleDeg - 2, true);
      }
    } else if (e.code === 'Tab') {
      e.preventDefault();
      const next: LabMode = sceneRef.mode === 'cannon' ? 'prism' : 'cannon';
      sceneRef.setLabMode(next);
      hud.setMode(next);
    } else if (e.code === 'KeyJ') {
      hud.openJournal('entries');
    } else if (e.code === 'KeyM') {
      const muted = audio.toggleMute();
      hud.setMuteDisplay(muted);
    } else if (e.code === 'KeyR') {
      sceneRef.clearProjectiles();
    }
    syncWindowState();
  });

  // Periodic & tab-close auto-save
  bindAutoSave(() => ({ ...DEFAULT_SAVE, ...saveData }));

  // Expose deterministic window.game handle for playtest & inspection
  window.game = {
    state: {
      screen,
      mode: 'cannon',
      score: saveData.score,
      lives: 3,
      discoveries: [...saveData.discoveries],
      velocityKms: 4.5,
      angleDeg: 0,
      windEnabled: saveData.windEnabled,
      orbitalState: 'ready',
      prismSolved: false,
      player: { x: 0, y: -142 },
    },
    sim(seconds: number) {
      if (!sceneRef) return;
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sceneRef.stepSimulation(dt);
      }
      syncWindowState();
    },
    pause() {
      if (sceneRef) sceneRef.simPaused = true;
    },
    resume() {
      if (sceneRef) sceneRef.simPaused = false;
    },
    startGame() {
      startExperiment();
    },
    fireCannon() {
      sceneRef?.fireCannon();
      syncWindowState();
    },
    setVelocity(kms: number) {
      sceneRef?.setVelocityKms(kms);
      hud.setVelocityDisplay(kms);
      syncWindowState();
    },
    setMode(mode: LabMode) {
      sceneRef?.setLabMode(mode);
      hud.setMode(mode);
      syncWindowState();
    },
    setPrismAngles(p1: number, p2: number) {
      sceneRef?.setPrismAngles(p1, p2, true);
      syncWindowState();
    },
  };
}

void boot();
