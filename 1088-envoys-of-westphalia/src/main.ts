import Phaser from 'phaser';
import { TreatyTableScene } from './scenes/TreatyTableScene';
import { DiplomacyEngine } from './systems/diplomacyEngine';
import { SoundSystem } from './systems/sound';
import { DiplomacyUI } from './ui/DiplomacyUI';

async function bootstrap(): Promise<void> {
  // Ensure offline OFL fonts are ready before Phaser renders canvas text
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed gracefully if font readiness rejects
    }
  }

  const engine = new DiplomacyEngine();
  const sound = new SoundSystem();
  const ui = new DiplomacyUI(engine, sound);

  const tableScene = new TreatyTableScene();
  tableScene.bindRuntime(engine, {
    onSelectEnvoy: (envoyId) => {
      sound.play('click', 0.6);
      ui.openEnvoyModal(envoyId);
    },
    onSelectScroll: () => {
      sound.play('parchment', 0.65);
      ui.openTreatyModal();
    },
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#1b110a',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [tableScene],
  });

  // Handle WebGL context loss safely
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  const syncWindowHandle = () => {
    const s = engine.snapshot;
    if (!window.game) return;
    window.game.state.screen = s.screen;
    window.game.state.score = s.score;
    window.game.state.turn = s.turn;
    window.game.state.warThreat = s.warThreat;
    window.game.state.peaceStability = s.peaceStability;
    window.game.state.sealedCount = Object.keys(s.sealedClauses).length;
    window.game.state.capital = s.capital;
    window.game.state.outcome = s.outcome;
    window.game.state.lives = Math.max(0, 100 - s.warThreat);
  };

  window.game = {
    state: {
      screen: engine.snapshot.screen,
      score: engine.snapshot.score,
      turn: engine.snapshot.turn,
      warThreat: engine.snapshot.warThreat,
      peaceStability: engine.snapshot.peaceStability,
      sealedCount: 0,
      capital: engine.snapshot.capital,
      outcome: engine.snapshot.outcome,
      player: { x: 0, y: 0 },
      lives: 65,
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      for (let i = 0; i < steps; i++) {
        tableScene.update(i * 16.67, 16.67);
      }
      syncWindowHandle();
    },
    pause() {
      game.scene.pause('TreatyTableScene');
    },
    resume() {
      game.scene.resume('TreatyTableScene');
    },
    startGame(skipTutorial = false) {
      engine.startNewGame(skipTutorial);
      syncWindowHandle();
    },
  };

  engine.on('stateChanged', syncWindowHandle);
  syncWindowHandle();
}

void bootstrap();
