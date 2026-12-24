import Phaser from 'phaser';
import { MarketAudio } from './audio';
import { PlazaScene } from './plazaScene';
import type { GameHandleState, GoodId, PolicyMode, ShockId } from './types';
import { UIController } from './uiController';

/**
 * Phaser 4 TileSprite hardware-repeat patch to prevent 1-2px mipmap border seams
 * when LINEAR_MIPMAP_LINEAR is active on power-of-two seamless textures.
 */
function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (n: string) => any } })
    ?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite');
  const texturer = nodes?.getNode?.('TexturerTileSprite');
  if (!submitter || !texturer || texturer._hwRepeatPatched) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (this: any, ctx: any, go: any, el: any) {
    origRun.call(this, ctx, go, el);
    const f = this.frame;
    const glTex = f?.source?.glTexture;
    const hwRepeat =
      !go.isCropped &&
      glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT &&
      glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT &&
      f.u0 === 0 &&
      f.v0 === 1 &&
      f.u1 === 1 &&
      f.v1 === 0;
    submitter._renderOptions.wrapFrame = !hwRepeat;
    if (hwRepeat) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

async function boot(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // Fallback if fonts API unavailable
  }

  const audio = new MarketAudio();
  const plazaScene = new PlazaScene();
  const ui = new UIController(audio, plazaScene);

  plazaScene.setOnReady(() => {
    ui.enableStartButton();
    ui.refresh(false);
  });

  const host = document.getElementById('plaza-canvas-host')!;
  const rect = host.getBoundingClientRect();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'plaza-canvas-host',
    width: Math.max(240, Math.floor(rect.width || 560)),
    height: Math.max(200, Math.floor(rect.height || 520)),
    backgroundColor: '#c7aa82',
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    callbacks: {
      postBoot: enableTileSpriteHardwareRepeat,
    },
    scene: [plazaScene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Expose deterministic window.game handle for playtesting & inspection
  const getState = (): GameHandleState => ({
    screen: ui.screen,
    score: ui.score,
    day: ui.day,
    goodId: ui.goodId,
    policy: ui.policy,
    controlledPrice: ui.controlledPrice,
    shock: ui.shock,
    imbalanceType: ui.metrics.imbalanceType,
    imbalanceAmount: ui.metrics.imbalanceAmount,
    efficiencyPct: ui.metrics.efficiencyPct,
    dwlDollars: Math.round(ui.metrics.dwlDollars),
    tutorialActive: ui.tutorialActive,
    tutorialStep: ui.tutorialStep,
    muted: audio.isMuted(),
    lives: 3,
    player: { x: 0, y: 0 },
  });

  window.game = {
    get state() {
      return getState();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        plazaScene.stepSimulation(dt);
      }
    },
    pause() {
      game.scene.pause('PlazaScene');
    },
    resume() {
      game.scene.resume('PlazaScene');
    },
    selectGood(id: GoodId) {
      ui.selectGood(id);
    },
    setPolicy(mode: PolicyMode, price?: number) {
      ui.setPolicy(mode, price);
    },
    setShock(shock: ShockId) {
      ui.setShock(shock);
    },
    runDay() {
      ui.runDay();
    },
    dismissTutorial() {
      ui.dismissTutorial();
    },
  };
}

boot();
