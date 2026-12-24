import Phaser from 'phaser';
import { MapScene } from './scenes/MapScene';
import { MuseumAudio } from './systems/audio';
import { ExhibitionStore } from './systems/state';
import { ExhibitionUI } from './ui/ExhibitionUI';
import type { GameHandle, NodeId } from './types';

async function bootstrap(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const store = new ExhibitionStore();
  const audio = new MuseumAudio();
  await Promise.all([store.hydrate(), audio.preload()]);

  const mapScene = new MapScene(store, audio);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#2b2218',
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      roundPixels: false,
    },
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
      width: '100%',
      height: '100%',
    },
    scene: [mapScene],
  });

  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (ev) => {
        ev.preventDefault();
      });
    }
  });

  new ExhibitionUI(store, audio);

  const handle: GameHandle = {
    get state() {
      return store.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      const activeScene = game.scene.getScene('MapScene') as MapScene | undefined;
      if (activeScene && activeScene.scene.isActive()) {
        for (let i = 0; i < steps; i++) {
          activeScene.simStep(dt);
        }
      }
    },
    pause() {
      game.loop.sleep();
    },
    resume() {
      game.loop.wake();
    },
    openNode(id: NodeId) {
      store.selectNode(id);
    },
    completeNodeForTest(id: NodeId) {
      store.completeNode(id);
    },
  };

  window.game = handle;
}

void bootstrap();
