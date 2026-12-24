import { GameController } from './game/GameController';

async function bootstrap(): Promise<void> {
  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
  } catch {
    // Proceed even if font readiness rejects
  }

  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
  if (!canvas) {
    throw new Error('Missing #game-canvas element');
  }

  const controller = new GameController(canvas);
  await controller.init();
}

void bootstrap();
