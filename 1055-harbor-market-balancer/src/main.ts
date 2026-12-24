import Phaser from 'phaser';
import { createAudio } from '@pillowfort/web-kit/audio';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { ROUNDS } from './data/scenarios';
import { HarborScene } from './scenes/HarborScene';
import { PolicyState, SaveData } from './types';
import { HudController } from './ui/hudController';

const SAVE_KEY = 'harbor_market_balancer_v1';

const DEFAULT_SAVE: SaveData = {
  highestRoundUnlocked: 0,
  bestWelfareByRound: {},
  seenConcepts: [],
  tutorialDone: false
};

async function bootstrap(): Promise<void> {
  // Wait briefly for offline OFL fonts so Canvas/HUD text renders cleanly
  if (document.fonts && document.fonts.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => window.setTimeout(resolve, 400))
    ]);
  }

  const audio = createAudio({
    bgmVolume: 0.34,
    sfxVolume: 0.65,
    muteStorageKey: 'harbor_balancer_muted'
  });

  // Preload BGM + procedural SFX in background
  void audio.load({
    bgm: 'assets/audio/harbor_bgm.mp3',
    click: 'assets/audio/sfx_click.wav',
    slider: 'assets/audio/sfx_slider.wav',
    chime: 'assets/audio/sfx_chime.wav',
    clear: 'assets/audio/sfx_clear.wav',
    horn: 'assets/audio/sfx_horn.wav',
    coins: 'assets/audio/sfx_coins.wav',
    crash: 'assets/audio/sfx_crash.wav'
  });

  const saveData = await loadState<SaveData>(SAVE_KEY, { ...DEFAULT_SAVE });
  const harborScene = new HarborScene();

  let hud: HudController;

  const persist = () => {
    void saveState(SAVE_KEY, saveData);
  };

  hud = new HudController(audio, saveData, {
    onPolicyChanged: (_policy, snap, round) => {
      harborScene.syncState(snap, hud.policy, round);
    },
    onStartGame: () => {
      harborScene.syncState(hud.snapshot, hud.policy, hud.getCurrentRound());
    },
    onRoundChanged: () => {
      harborScene.syncState(hud.snapshot, hud.policy, hud.getCurrentRound());
    },
    onPauseChanged: (paused) => {
      harborScene.setPaused(paused);
    },
    onSaveProgress: persist
  });

  harborScene.setCallbacks({
    onBuildingSelect: (tab, label) => {
      audio.playSfx('click');
      hud.setActiveTab(tab);
      hud.showToast(`Inspecting: ${label}`);
    },
    onShipEvent: (event) => {
      if (hud.screen !== 'playing') return;
      if (event === 'dock') {
        audio.playSfx('coins', { minGapMs: 1200 });
      } else {
        audio.playSfx('crash', { minGapMs: 1500 });
        audio.playSfx('horn', { minGapMs: 2500 });
        hud.showToast('Ship hit rocks! Fund the Lighthouse to stop free-riding.');
      }
    },
    onTickSim: (dt) => {
      hud.tick(dt);
    }
  });

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#0b2538',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR'
    },
    scene: [harborScene]
  };

  const game = new Phaser.Game(config);

  // Sync initial world state once scene boots
  game.events.once(Phaser.Core.Events.READY, () => {
    harborScene.syncState(hud.snapshot, hud.policy, ROUNDS[0]);
  });

  registerAutoSave(() => saveData, { key: SAVE_KEY, intervalMs: 30000 });

  // Expose deterministic window.game handle for playtesting and inspection
  window.game = {
    get state() {
      return {
        screen: hud.screen,
        score: hud.score,
        lives: 3,
        roundIndex: hud.roundIndex,
        welfare: hud.snapshot.welfareScore,
        airQuality: hud.snapshot.airQuality,
        harborSafety: hud.snapshot.harborSafety,
        communityHealth: hud.snapshot.communityHealth,
        holdTimer: Number(hud.holdTimer.toFixed(2)),
        policy: { ...hud.policy },
        player: { x: 1024, y: 512 }
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / (1 / 30)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        harborScene.simStep(dt);
      }
    },
    pause() {
      harborScene.setPaused(true);
    },
    resume() {
      harborScene.setPaused(false);
    },
    setPolicy(partial: Partial<PolicyState>) {
      hud.setPolicyProgrammatic(partial);
    },
    startRound(index: number) {
      hud.startRound(index, false);
    }
  };
}

void bootstrap();
