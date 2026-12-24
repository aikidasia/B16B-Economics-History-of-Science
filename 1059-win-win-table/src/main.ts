import Phaser from 'phaser';
import { GameAudio } from './audio';
import { NegotiationEngine } from './engine/NegotiationEngine';
import { BoardroomScene } from './scenes/BoardroomScene';
import { TabletopUI } from './ui/TabletopUI';

async function bootstrap(): Promise<void> {
  // Wait for curated offline OFL fonts before rendering
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed if fonts API rejects
    }
  }

  const engine = new NegotiationEngine();
  const audio = new GameAudio();
  void audio.preload();
  await engine.hydrateProgress();

  const boardroomScene = new BoardroomScene(engine);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'phaser-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#14191f',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
      width: '100%',
      height: '100%',
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [boardroomScene],
  });

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  new TabletopUI(engine, audio);

  // Expose deterministic handle for automated playtests
  window.game = {
    get state() {
      return engine.getSnapshot();
    },
    sim(seconds: number) {
      engine.sim(seconds);
    },
    pause() {
      game.scene.pause('BoardroomScene');
    },
    resume() {
      game.scene.resume('BoardroomScene');
    },
    startScenario(scenarioId: string) {
      engine.startScenario(scenarioId, false);
    },
    askQuestion(questionId: string) {
      engine.askQuestion(questionId);
    },
    toggleTerm(termId: string) {
      engine.toggleTerm(termId);
    },
    proposeDeal() {
      return engine.proposeDeal();
    },
  };
}

void bootstrap();
