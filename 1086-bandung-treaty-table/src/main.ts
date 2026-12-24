import Phaser from 'phaser';
import { TableScene } from './scenes/TableScene';
import { GameManager } from './state/GameManager';
import { HudController } from './ui/HudController';

async function boot(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // Continue if font API unavailable
  }

  const canvasHost = document.getElementById('canvas-host');
  const uiLayer = document.getElementById('ui-layer');
  if (!canvasHost || !uiLayer) return;

  const manager = new GameManager();
  const hud = new HudController(uiLayer, manager);
  const tableScene = new TableScene();
  tableScene.setManager(manager);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: canvasHost,
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#14222f',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      roundPixels: false,
    },
    scene: [tableScene],
  });

  // Unlock audio on first user pointer/touch gesture
  const onFirstGesture = () => {
    manager.unlockAndStartAudio();
    window.removeEventListener('pointerdown', onFirstGesture);
    window.removeEventListener('keydown', onFirstGesture);
  };
  window.addEventListener('pointerdown', onFirstGesture, { passive: true });
  window.addEventListener('keydown', onFirstGesture, { passive: true });

  // WebGL context loss safety
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  manager.once('scene-ready', () => {
    hud.setSceneReady(true);
  });

  await manager.initPersistence();

  // Keyboard shortcuts for accessibility (Escape cancels selection/closes modal, Space/Enter advances if no modal)
  window.addEventListener('keydown', (e) => {
    const snap = manager.getSnapshot();
    if (snap.screen !== 'playing') return;
    if (e.key === 'Escape') {
      if (snap.activeModal && snap.activeModal.kind !== 'event') {
        manager.dismissModal();
      } else if (snap.selectedCardId) {
        manager.cancelSelection();
      }
    }
  });

  // Expose deterministic window.game handle for pf-inspect / pf-playtest
  const syncWindowState = () => {
    const s = manager.getSnapshot();
    if (!window.game) return;
    window.game.state = {
      screen: s.screen,
      score: s.score,
      lives: s.sovereignty,
      year: s.year,
      turn: s.turn,
      treasury: s.treasury,
      diplomacy: s.diplomacy,
      education: s.education,
      health: s.health,
      culture: s.culture,
      sovereignty: s.sovereignty,
      tutorialActive: s.tutorialActive,
      activeModalKind: s.activeModal?.kind ?? null,
      player: { x: 0, y: 0 },
    };
  };

  window.game = {
    state: {
      screen: 'title',
      score: 0,
      lives: 28,
      year: 1945,
      turn: 0,
      treasury: 65,
      diplomacy: 30,
      education: 22,
      health: 22,
      culture: 24,
      sovereignty: 28,
      tutorialActive: true,
      activeModalKind: null,
      player: { x: 0, y: 0 },
    },
    sim(seconds: number) {
      tableScene.stepSimulation(seconds);
      syncWindowState();
    },
    pause() {
      game.scene.pause('TableScene');
    },
    resume() {
      game.scene.resume('TableScene');
    },
    startGame() {
      manager.startNewGame(true);
    },
    advanceTurn() {
      manager.advanceTurn();
    },
    dismissModal() {
      manager.dismissModal();
    },
  };

  manager.on('state', syncWindowState);
  syncWindowState();
}

boot();
