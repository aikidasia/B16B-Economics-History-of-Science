import Phaser from 'phaser';
import { createAudio } from '@pillowfort/web-kit/audio';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { MapScene } from './scenes/MapScene';
import { GameSimulation } from './sim/simulation';
import { LifetimeRecords, PaizaTier, RegionId } from './types';
import { HudController } from './ui/HudController';

const RECORDS_KEY = 'pax_mongolica_records';
const DEFAULT_RECORDS: LifetimeRecords = {
  highScore: 0,
  bestAvgWeeks: null,
  totalDeliveries: 0,
};

async function boot(): Promise<void> {
  // Wait briefly for offline @font-face typography before drawing Phaser canvas text
  if (document.fonts?.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 600)),
    ]);
  }

  // Load persistent lifetime records via Pillowfort storage
  const rawRecords = await loadState<LifetimeRecords>(RECORDS_KEY, DEFAULT_RECORDS);
  const records: LifetimeRecords = {
    highScore: Number.isFinite(rawRecords?.highScore) ? rawRecords.highScore : 0,
    bestAvgWeeks:
      typeof rawRecords?.bestAvgWeeks === 'number' && Number.isFinite(rawRecords.bestAvgWeeks)
        ? rawRecords.bestAvgWeeks
        : null,
    totalDeliveries: Number.isFinite(rawRecords?.totalDeliveries) ? rawRecords.totalDeliveries : 0,
  };

  // Pre-load WebKit audio (BGM + 8 layered SFX)
  const audio = createAudio({
    bgmVolume: 0.35,
    sfxVolume: 0.85,
    muteStorageKey: 'golden_paiza_muted',
  });
  void audio.load({
    bgm: 'assets/audio/steppe_bgm.mp3',
    ui_click: 'assets/audio/ui_click.wav',
    build_station: 'assets/audio/build_station.wav',
    upgrade_warm: 'assets/audio/upgrade_warm.wav',
    paiza_silver: 'assets/audio/paiza_silver.wav',
    paiza_gold: 'assets/audio/paiza_gold.wav',
    hoof: 'assets/audio/hoof.wav',
    deliver: 'assets/audio/deliver.wav',
    blizzard: 'assets/audio/blizzard.wav',
  });

  const sim = new GameSimulation();
  const mapScene = new MapScene();
  let hud!: HudController;

  mapScene.bindSimulation(sim, (station) => {
    hud.selectStation(station);
  });

  hud = new HudController(sim, audio, () => mapScene, records);

  // Persist lifetime milestones on delivery completion & auto-save
  const syncRecords = (): LifetimeRecords => {
    const snap = sim.getSnapshot();
    records.highScore = Math.max(records.highScore, snap.prestige);
    if (snap.avgDeliveryWeeks !== null) {
      records.bestAvgWeeks =
        records.bestAvgWeeks === null
          ? snap.avgDeliveryWeeks
          : Math.min(records.bestAvgWeeks, snap.avgDeliveryWeeks);
    }
    return { ...records };
  };

  sim.on('deliveryCompleted', () => {
    records.totalDeliveries += 1;
    void saveState(RECORDS_KEY, syncRecords());
  });

  registerAutoSave(() => ({ [RECORDS_KEY]: syncRecords() }), { intervalMs: 12000 });

  // Launch Phaser 4 with trilinear mipmaps & responsive RESIZE scaling
  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#24333b',
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    scene: [mapScene],
  };

  const phaserGame = new Phaser.Game(config);

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
  });

  // Expose deterministic window.game handle for playtesting & inspection
  window.game = {
    get state() {
      return sim.getSnapshot();
    },
    sim(seconds: number) {
      const stepDt = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 0.0001) {
        const chunk = Math.min(stepDt, remaining);
        sim.step(chunk);
        remaining -= chunk;
      }
      hud.render();
    },
    pause() {
      sim.setPaused(true);
    },
    resume() {
      sim.setPaused(false);
    },
    startGame() {
      sim.startNewGame();
      hud.render();
    },
    placeStation(corridorId: string, t: number): boolean {
      const ok = sim.placeStation(corridorId, t);
      hud.render();
      return ok;
    },
    upgradeStation(stationId: string): boolean {
      const ok = sim.upgradeStation(stationId);
      hud.render();
      return ok;
    },
    issueDispatch(dispatchId: string, paiza: PaizaTier): boolean {
      const ok = sim.issueDispatch(dispatchId, paiza);
      hud.render();
      return ok;
    },
    dismissPopup() {
      sim.dismissPopup();
      hud.render();
    },
    skipTutorial() {
      sim.skipTutorial();
      hud.render();
    },
    triggerBlizzard(region?: RegionId) {
      sim.triggerBlizzard(region);
      hud.render();
    },
  };
}

void boot();
