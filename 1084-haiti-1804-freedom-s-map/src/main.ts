import Phaser from 'phaser';
import { PHASES } from './data/historicalData';
import { MapScene } from './scenes/MapScene';
import { GameAudio } from './systems/audioManager';
import { GameEngine } from './systems/gameEngine';
import { ActionId, RegionId } from './types';
import { HudController } from './ui/HudController';

async function bootstrap(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness rejects
    }
  }

  const engine = new GameEngine();
  const audio = new GameAudio();
  void audio.preload();

  const hud = new HudController(engine, audio);

  const mapScene = new MapScene();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#0f3a54',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      antialias: true,
    },
    scene: [mapScene],
  });

  // Pass engine to MapScene
  game.scene.start('MapScene', { engine });

  // Handle WebGL context loss gracefully
  game.events.once(Phaser.Core.Events.READY, () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        engine.setPaused(true);
      });
      canvas.addEventListener('webglcontextrestored', () => {
        engine.setPaused(false);
      });
    }
  });

  // Expose typed window.game handle for deterministic inspection and playtesting
  const syncWindowState = () => {
    const s = engine.state;
    const phase = PHASES[Math.min(s.phaseIndex, PHASES.length - 1)];
    if (!window.game) return;
    window.game.state = {
      screen: s.screen === 'victory' ? 'gameover' : s.screen,
      score: s.score,
      lives: Math.max(0, Math.ceil(s.resources.morale / 34)),
      player: {
        phaseIndex: s.phaseIndex,
        year: phase.yearLabel,
        ap: s.ap,
        selectedRegion: s.selectedRegion,
        supplies: s.resources.supplies,
        morale: s.resources.morale,
        diplomacy: s.resources.diplomacy,
        defense: s.resources.defense,
      },
    };
  };

  window.game = {
    state: {
      screen: 'title',
      score: 0,
      lives: 3,
      player: {
        phaseIndex: 0,
        year: '1791',
        ap: 3,
        selectedRegion: 'central_mountains',
        supplies: 58,
        morale: 68,
        diplomacy: 48,
        defense: 44,
      },
    },
    sim(seconds: number): void {
      const steps = Math.max(1, Math.round(seconds * 60));
      for (let i = 0; i < steps; i++) {
        mapScene.update(performance.now(), 16.67);
      }
      syncWindowState();
    },
    pause(): void {
      engine.setPaused(true);
    },
    resume(): void {
      engine.setPaused(false);
    },
    selectRegion(id: RegionId): void {
      engine.selectRegion(id);
    },
    performAction(actionId: ActionId): boolean {
      return engine.performAction(actionId);
    },
    advanceTimeline(): void {
      engine.requestAdvanceTimeline();
    },
  };

  engine.on('state-change', syncWindowState);
  hud.render(engine.state);
  syncWindowState();
}

void bootstrap();
