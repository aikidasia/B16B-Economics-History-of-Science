import Phaser from 'phaser';
import { MapScene } from './scenes/MapScene';
import { AudioSystem } from './systems/audio';
import { MarketSimulation } from './systems/simulation';
import { DashboardUI } from './ui/DashboardUI';
import { GameHandle } from './types';

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Fallback safely
    }
  }

  const audio = new AudioSystem();
  void audio.preload();

  const sim = new MarketSimulation();
  const ui = new DashboardUI(sim, audio);
  const mapScene = new MapScene();
  mapScene.bindSimulation(sim, () => {
    ui.markSceneReady();
  });

  const host = document.getElementById('phaser-host')!;
  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: host,
    width: Math.max(320, host.clientWidth || window.innerWidth),
    height: Math.max(200, host.clientHeight || window.innerHeight),
    backgroundColor: '#234668',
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

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
  });

  // Keyboard shortcuts for fast desktop play
  window.addEventListener('keydown', (e) => {
    const snap = sim.getSnapshot();
    if (e.key === 'm' || e.key === 'M') {
      audio.toggleMute();
      ui.render(snap);
      return;
    }
    if (snap.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      audio.unlockAndStartBgm();
      sim.startGame();
      return;
    }
    if (snap.screen !== 'playing' || snap.pendingStorm) return;
    if (e.key === '1') sim.setTab('exchange');
    else if (e.key === '2') sim.setTab('tulips');
    else if (e.key === '3') sim.setTab('concepts');
  });

  // Render initial state
  ui.render(sim.getSnapshot());

  // Expose deterministic window.game handle for pf-inspect and pf-playtest
  const handle: GameHandle = {
    get state() {
      const s = sim.getSnapshot();
      return {
        screen: s.screen,
        score: s.score,
        lives: 1,
        player: {
          treasury: s.treasury,
          netWorth: s.netWorth,
          polderAcres: s.polderAcres,
          turn: s.turn,
          year: s.year,
          tutorialStep: s.tutorialStep,
        },
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const scene = phaserGame.scene.getScene('MapScene') as MapScene | null;
      for (let i = 0; i < steps; i++) {
        scene?.update(i * 16.67, 16.67);
      }
    },
    pause() {
      phaserGame.scene.pause('MapScene');
    },
    resume() {
      phaserGame.scene.resume('MapScene');
    },
    startGame() {
      sim.startGame();
    },
    advanceSeason() {
      sim.advanceSeason();
    },
    buyShare(offerId, pct) {
      return sim.buyShare(offerId, pct);
    },
    buildOrUpgradePolder(tileId) {
      return sim.buildOrUpgradePolder(tileId);
    },
    buyTulip(id) {
      return sim.buyTulip(id);
    },
    sellTulip(id, all = false) {
      return sim.sellTulip(id, all);
    },
    resolveStorm(action) {
      sim.resolveStorm(action);
    },
    restart() {
      sim.reset('playing');
    },
  };

  window.game = handle;
}

void boot();
