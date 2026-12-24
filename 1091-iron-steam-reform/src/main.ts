import Phaser from 'phaser';
import { GameAudio } from './audio';
import { TownScene } from './scenes/TownScene';
import { TownSimulation } from './simulation';
import type { ReformId, SimEvent, ToolId } from './types';
import { GameUI } from './ui';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as any)?.renderNodes;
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

async function bootstrap(): Promise<void> {
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore font wait errors
    }
  }

  const sim = new TownSimulation();
  const audio = new GameAudio();
  void audio.preload();

  const scene = new TownScene();

  let ui!: GameUI;
  let userPaused = false;
  let modalOpen = false;

  const syncPauseState = (): void => {
    sim.paused = userPaused || modalOpen;
    ui.sync();
  };

  const inspectTile = (x: number, y: number): void => {
    const tile = sim.getTile(x, y);
    if (!tile) return;

    const district = sim.getDistrictAt(x, y);
    if (district) {
      const statusBadge =
        district.status === 'cholera'
          ? '<span style="color:#ff7b7b;font-weight:700;">CHOLERA OUTBREAK</span>'
          : district.status === 'warning'
            ? '<span style="color:#f5bf5b;font-weight:700;">At Risk (Low Hygiene)</span>'
            : '<span style="color:#7ae09b;font-weight:700;">Healthy</span>';
      ui.showInspector(
        district.name,
        `Status: ${statusBadge}<br>
         Hygiene: <strong class="mono">${Math.round(district.hygiene)}%</strong><br>
         Sewer Drainage: <strong>${district.sewerConnected ? 'Connected ✓' : 'Not Connected'}</strong><br>
         Nearby Clinics: <strong class="mono">${district.clinicCount}</strong><br>
         Rail Link: <strong>${district.railConnected ? 'Connected (+12% Output)' : 'None'}</strong>`,
      );
      return;
    }

    if (tile.building === 'coal_mine') {
      ui.showInspector(
        'Steam Coal Mine',
        `Rail Connection: <strong>${tile.mineConnected ? 'Delivering Coal ✓' : 'Needs Rail to Mill'}</strong><br>
         Produces 3 Coal/tick when linked by rail.`,
      );
    } else if (tile.building === 'textile_mill') {
      ui.showInspector(
        'Victorian Textile Mill',
        `Power Status: <strong>${tile.millActive ? 'Running on Steam Coal ✓' : 'Waiting for Rail Link to Coal Mine'}</strong><br>
         Turns Coal into Industrial Output &amp; Profits (£).`,
      );
    } else if (tile.building === 'clinic') {
      ui.showInspector(
        'Public Health Clinic',
        `Treats nearby districts within 2 tiles.<br>Rapidly cures Cholera outbreaks and raises Hygiene.`,
      );
    } else if (tile.building === 'outfall') {
      ui.showInspector(
        'River Drainage Outfall',
        `Connect underground <strong>Sewer Pipes</strong> from Town Districts to this outfall to drain wastewater cleanly.`,
      );
    } else if (tile.terrain === 'coal_deposit') {
      ui.showInspector(
        'Coal Seam Deposit',
        `Rich underground anthracite coal. Place a <strong>Coal Mine (£60)</strong> here.`,
      );
    } else {
      ui.hideInspector();
    }
  };

  const handleSimEvents = (events: SimEvent[]): void => {
    for (const ev of events) {
      if (ev.type === 'edu_popup' && ev.popupId) {
        ui.queueEducationPopup(ev.popupId);
      } else if (ev.type === 'victory') {
        ui.showEndScreen('victory');
      } else if (ev.type === 'gameover') {
        ui.showEndScreen('gameover');
      }
    }
    ui.sync();
  };

  scene.configure(sim, audio, {
    onSimChanged: () => ui.sync(),
    onTileInspect: inspectTile,
    onSimEvents: handleSimEvents,
  });

  ui = new GameUI(sim, {
    onStart: () => {
      audio.unlockAndStartBgm();
      audio.play('click', 0.7);
      sim.reset('playing');
      userPaused = false;
      modalOpen = false;
      scene.syncVisualsFromSim();
      ui.sync();
    },
    onSelectTool: (tool: ToolId) => {
      audio.unlockAndStartBgm();
      audio.play('click', 0.55);
      sim.activeTool = tool;
      sim.sewerOverlay = tool === 'sewer';
      scene.syncVisualsFromSim();
      ui.sync();
    },
    onToggleSewerView: () => {
      audio.play('click', 0.55);
      sim.sewerOverlay = !sim.sewerOverlay;
      scene.syncVisualsFromSim();
      ui.sync();
    },
    onTogglePause: () => {
      audio.play('click', 0.55);
      userPaused = !userPaused;
      syncPauseState();
    },
    onToggleMute: () => {
      return audio.toggleMute();
    },
    onEnactReform: (id: ReformId) => {
      if (sim.enactReform(id)) {
        const events = sim.drainEvents();
        scene.handleSimEvents(events);
        handleSimEvents(events);
      }
    },
    onSkipTutorial: () => {
      audio.play('click', 0.5);
      sim.skipTutorial();
      ui.sync();
    },
    onModalStateChange: (open: boolean) => {
      modalOpen = open;
      syncPauseState();
    },
    onRestart: () => {
      audio.play('click', 0.7);
      sim.reset('playing');
      userPaused = false;
      modalOpen = false;
      scene.syncVisualsFromSim();
      ui.hideInspector();
      ui.sync();
    },
    onContinueAfterVictory: () => {
      sim.victoryAcknowledged = true;
      sim.screen = 'playing';
      modalOpen = false;
      syncPauseState();
    },
    onEmergencyAid: () => {
      sim.grantEmergencyAid();
      modalOpen = false;
      scene.syncVisualsFromSim();
      syncPauseState();
    },
  });

  ui.setMutedIcon(audio.isMuted());

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (sim.screen !== 'playing') return;
    if (e.key === 'u' || e.key === 'U') {
      sim.sewerOverlay = !sim.sewerOverlay;
      scene.syncVisualsFromSim();
      ui.sync();
    } else if (e.key === '1') {
      sim.activeTool = 'coal_mine';
      ui.sync();
    } else if (e.key === '2') {
      sim.activeTool = 'textile_mill';
      ui.sync();
    } else if (e.key === '3') {
      sim.activeTool = 'rail';
      ui.sync();
    } else if (e.key === '4') {
      sim.activeTool = 'sewer';
      sim.sewerOverlay = true;
      scene.syncVisualsFromSim();
      ui.sync();
    } else if (e.key === '5') {
      sim.activeTool = 'clinic';
      ui.sync();
    } else if (e.key === 'Escape') {
      ui.closeModals();
      ui.hideInspector();
    }
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#1b242c',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    callbacks: {
      postBoot: enableTileSpriteHardwareRepeat,
    },
    scene: [scene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
  });

  // Deterministic window.game handle for playtesting & inspection
  window.game = {
    get state() {
      return sim.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.1));
      const dt = seconds / steps;
      const prevPaused = sim.paused;
      sim.paused = false;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      sim.paused = prevPaused;
      const events = sim.drainEvents();
      scene.handleSimEvents(events);
      handleSimEvents(events);
      scene.syncVisualsFromSim();
      ui.sync();
    },
    pause() {
      userPaused = true;
      syncPauseState();
    },
    resume() {
      userPaused = false;
      modalOpen = false;
      syncPauseState();
    },
    start() {
      sim.reset('playing');
      userPaused = false;
      modalOpen = false;
      scene.syncVisualsFromSim();
      ui.sync();
    },
    setTool(tool: ToolId) {
      sim.activeTool = tool;
      if (tool === 'sewer') sim.sewerOverlay = true;
      scene.syncVisualsFromSim();
      ui.sync();
    },
    placeAt(x: number, y: number, tool?: ToolId) {
      const ok = sim.place(x, y, tool ?? sim.activeTool);
      if (ok) {
        scene.syncVisualsFromSim();
        const events = sim.drainEvents();
        scene.handleSimEvents(events);
        handleSimEvents(events);
        ui.sync();
      }
      return ok;
    },
    enactReform(id: ReformId) {
      const ok = sim.enactReform(id);
      if (ok) {
        const events = sim.drainEvents();
        scene.handleSimEvents(events);
        handleSimEvents(events);
        scene.syncVisualsFromSim();
        ui.sync();
      }
      return ok;
    },
  };
}

void bootstrap();
