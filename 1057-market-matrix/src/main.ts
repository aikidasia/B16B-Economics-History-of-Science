import { sound } from './audio';
import { BoardRenderer } from './canvas/boardRenderer';
import { MarketSimulation } from './simulation';
import { UIController } from './ui/renderUI';
import { SectorId } from './types';

async function boot(): Promise<void> {
  // Wait for bundled Chakra Petch font before drawing canvas typography
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const bgCanvas = document.getElementById('bg-canvas') as HTMLCanvasElement;
  const pieCanvas = document.getElementById('pie-canvas') as HTMLCanvasElement;

  const renderer = new BoardRenderer(bgCanvas, pieCanvas);
  const sim = new MarketSimulation();
  const ui = new UIController(sim, renderer);

  // Preload audio tracks asynchronously (playback waits for first gesture)
  void sound.preload();
  await sim.hydrateSave();
  ui.renderAll();

  // Responsive resize
  const onResize = () => renderer.resize();
  window.addEventListener('resize', onResize);

  // Keyboard shortcuts (Escape dismisses modals, 1-4 switch unlocked sectors, Arrow/WASD/Space inspect matrix cells)
  const cellOrder = ['0-0', '0-1', '1-0', '1-1'];
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      sim.dismissModal();
      return;
    }
    if (sim.screen !== 'playing' || sim.activeConceptId || sim.glossaryOpen || sim.sectorClearedModal !== null) {
      return;
    }
    if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4') {
      sim.selectSector(Number(e.key) as SectorId);
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      const rt = sim.runtime[sim.currentSector];
      const idx = Math.max(0, cellOrder.indexOf(rt.selectedCellId ?? '0-0'));
      sim.selectMatrixCell(cellOrder[(idx + 1) % cellOrder.length]);
    } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      const rt = sim.runtime[sim.currentSector];
      const idx = Math.max(0, cellOrder.indexOf(rt.selectedCellId ?? '0-0'));
      sim.selectMatrixCell(cellOrder[(idx + cellOrder.length - 1) % cellOrder.length]);
    } else if (e.key === ' ' || e.key === 'Enter') {
      const rt = sim.runtime[sim.currentSector];
      if (!rt.selectedCellId) {
        sim.selectMatrixCell('0-1');
      }
    }
  });

  // Expose deterministic window.game handle for inspection and playtesting
  window.game = {
    get state() {
      return sim.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
        renderer.update(dt);
      }
      renderer.render();
    },
    pause() {
      sim.paused = true;
    },
    resume() {
      sim.paused = false;
    },
    startNewGame() {
      sim.startNewGame(false);
    },
    selectSector(id: SectorId) {
      sim.selectSector(id);
    },
    dismissModal() {
      sim.dismissModal();
    }
  };

  // Main animation loop
  let lastTime = performance.now();
  const frame = (now: number) => {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    sim.step(dt);
    renderer.update(dt);
    renderer.render();

    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

void boot();
