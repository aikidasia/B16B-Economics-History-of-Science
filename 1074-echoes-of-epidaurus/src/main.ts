import Phaser from 'phaser';
import { AmphitheaterScene } from './scenes/AmphitheaterScene';
import { AudioSystem } from './systems/audio';
import { HudController } from './ui/HudController';

async function bootstrap(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness rejects
    }
  }

  const audio = new AudioSystem();
  void audio.preload();

  const scene = new AmphitheaterScene();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'phaser-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#589cc4',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR'
    },
    scene: [scene]
  });

  // Handle WebGL context loss gracefully
  game.events.once(Phaser.Core.Events.READY, () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (ev) => {
        ev.preventDefault();
      });
    }
  });

  const hud = new HudController(scene, audio);

  window.game = {
    get state() {
      return hud.getSnapshot();
    },
    sim(seconds: number) {
      scene.stepSimulation(seconds);
    },
    pause() {
      game.scene.pause('AmphitheaterScene');
    },
    resume() {
      game.scene.resume('AmphitheaterScene');
    },
    placeFirstRow() {
      hud.placeFirstRow();
    },
    setAcoustics(partial) {
      hud.setAcoustics(partial);
    },
    testWhisper() {
      return hud.testWhisper();
    },
    dismissModal() {
      hud.dismissModal();
    }
  };
}

void bootstrap();
