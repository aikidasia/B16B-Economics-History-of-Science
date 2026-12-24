import Phaser from 'phaser';
import { MapScene } from './scenes/MapScene';
import { SoundManager } from './sound';
import { GameStateManager } from './state';
import { CargoId, HubId, VehicleKind } from './types';
import { UIController } from './ui';

async function bootstrap(): Promise<void> {
  // Wait briefly for offline OFL fonts so Canvas/WebGL labels render crisply
  if (document.fonts && document.fonts.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 600)),
    ]);
  }

  const gsm = new GameStateManager();
  const sound = new SoundManager();
  await Promise.all([gsm.initStorage(), sound.preload()]);

  const ui = new UIController(gsm, sound);
  void ui;

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#0f2738',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      antialias: true,
    },
    scene: [MapScene],
  };

  const phaserGame = new Phaser.Game(config);
  phaserGame.scene.start('MapScene', { gsm });

  // Handle WebGL context loss gracefully
  phaserGame.events.once(Phaser.Core.Events.READY, () => {
    const canvas = phaserGame.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        gsm.pause();
      });
      canvas.addEventListener('webglcontextrestored', () => {
        gsm.resume();
      });
    }
  });

  // Expose deterministic handle for automated playtests & inspection
  window.game = {
    get state() {
      return gsm.getSnapshot();
    },
    sim(seconds: number) {
      const stepSize = 0.2;
      let remaining = Math.max(0, seconds);
      while (remaining > 0) {
        const dt = Math.min(stepSize, remaining);
        gsm.step(dt);
        remaining -= dt;
      }
    },
    pause() {
      gsm.pause();
    },
    resume() {
      gsm.resume();
    },
    startGame() {
      sound.unlockAndStartBgm();
      gsm.startNewGame();
    },
    selectHub(hubId: HubId | null) {
      gsm.selectHub(hubId);
    },
    dispatchExpedition(from: HubId, to: HubId, vehicle: VehicleKind, cargoId: CargoId) {
      return gsm.dispatchExpedition(from, to, vehicle, cargoId);
    },
  };
}

bootstrap();
