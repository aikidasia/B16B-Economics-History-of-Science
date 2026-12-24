import Phaser from 'phaser';
import { GameAudio } from './audio';
import { MapScene } from './MapScene';
import { GameSimulation } from './simulation';
import { UIController } from './ui';
import type { NodeId } from './types';

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore font load issues in offline/headless modes
    }
  }

  const sim = new GameSimulation();
  const audio = new GameAudio();
  void audio.preload();

  sim.on('sfx', (key) => audio.play(key));

  const ui = new UIController(sim, audio);

  const mapScene = new MapScene(sim, (nodeId: NodeId) => ui.openNodeModal(nodeId));

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#c89d60',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [mapScene],
  });

  // Attach WebGL context loss handlers once Phaser boots
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        sim.setPaused(true);
      });
      canvas.addEventListener('webglcontextrestored', () => {
        sim.setPaused(false);
      });
    }
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (sim.screen !== 'playing') return;
    if (e.key >= '1' && e.key <= '4') {
      sim.selectCaravan(Number(e.key));
    } else if (e.key === ' ') {
      if (sim.sandstorms.some((s) => !s.shielded)) {
        e.preventDefault();
        sim.shieldSandstorm();
      }
    } else if (e.key.toLowerCase() === 'l') {
      ui.openModal('ledger');
    } else if (e.key.toLowerCase() === 'p') {
      sim.setPaused(!sim.paused);
    } else if (e.key.toLowerCase() === 'm') {
      audio.toggleMute();
    } else if (e.key === 'Escape') {
      ui.closeModal();
    }
  });

  // Expose deterministic handle for automated verification & debugging
  window.game = {
    get state() {
      return sim.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.1));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
    },
    pause() {
      sim.setPaused(true);
    },
    resume() {
      sim.setPaused(false);
    },
    startGame() {
      sim.startGame();
      ui.closeModal();
    },
    routeCaravan(caravanId: number, target: NodeId) {
      return sim.routeCaravan(caravanId, target);
    },
    shieldSandstorm() {
      return sim.shieldSandstorm();
    },
    fundLibrary() {
      return sim.fundLibrary();
    },
    upgradeStarChart() {
      return sim.upgradeStarChart();
    },
    disburseCairo(amount: number) {
      return sim.disburseCairo(amount);
    },
  };
}

void boot();
