import Phaser from 'phaser';
import { ExpeditionScene } from './scenes/ExpeditionScene';
import { OverlayUI } from './ui/OverlayUI';
import { NaturalistAudio } from './systems/audio';
import {
  bindExpeditionAutoSave,
  clearActiveRunSave,
  createDefaultSave,
  loadExpeditionSave,
  persistExpeditionSave,
} from './systems/storage';
import { CONCEPTS } from './data/curriculum';
import { ExpeditionId, FinchData, MalaySpeciesData, SaveState, SeedBushData } from './types';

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
      f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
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

class IslandsOfSelectionApp {
  private game: Phaser.Game;
  private scene!: ExpeditionScene;
  private ui = new OverlayUI();
  private audio = new NaturalistAudio();
  private save: SaveState = createDefaultSave();
  private unsubAutoSave: (() => void) | null = null;
  private sceneReady = false;

  constructor() {
    this.audio.preload();

    const expScene = new ExpeditionScene();
    this.scene = expScene;

    this.game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game-container',
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#c8dce0',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.NO_CENTER,
      },
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      },
      scene: [expScene],
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat,
      },
    });

    this.bindEvents();
    this.registerWindowHandle();
    this.hydrateSave();

    // Handle WebGL context loss gracefully
    window.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }

  private async hydrateSave(): Promise<void> {
    const { hasSave, state } = await loadExpeditionSave();
    this.save = state;
    this.ui.setContinueAvailable(hasSave);
    this.ui.updateMuteButton(this.audio.isMuted());
  }

  private unlockConcept(id: string, showPopup = true): void {
    if (this.save.unlockedConcepts.includes(id)) return;
    this.save.unlockedConcepts.push(id);
    const concept = CONCEPTS[id];
    if (concept && showPopup) {
      this.audio.playChime();
      this.ui.showConceptPopup(concept);
    }
  }

  private bindEvents(): void {
    this.scene.eventsBus.on('scene-ready', () => {
      this.sceneReady = true;
      this.ui.showTitle();
    });

    // UI -> App events
    this.ui.events.on('start-new', async () => {
      this.audio.unlockAndStartBgm();
      this.audio.playChime();
      await clearActiveRunSave();
      const best = this.save.highScore;
      this.save = createDefaultSave();
      this.save.highScore = best;
      this.beginExpedition('galapagos');
    });

    this.ui.events.on('continue-saved', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playChime();
      this.beginExpedition(this.save.expedition, true);
    });

    this.ui.events.on('open-journal', () => {
      this.audio.playChime();
      this.openJournal();
    });

    this.ui.events.on('toggle-mute', () => {
      const muted = this.audio.toggleMute();
      this.ui.updateMuteButton(muted);
    });

    this.ui.events.on('dismiss-tutorial', () => {
      this.save.tutorialHidden = true;
    });

    this.ui.events.on('modal-opened', () => {
      this.scene.pausedForModal = true;
    });

    this.ui.events.on('modal-closed', () => {
      this.scene.pausedForModal = false;
    });

    this.ui.events.on('caliper-tick', () => {
      this.audio.playCaliper();
    });

    // Scene -> App events
    this.scene.eventsBus.on('player-moved', () => {
      if (this.save.tutorialStep === 0) {
        this.save.tutorialStep = 1;
        this.refreshUI();
      }
    });

    this.scene.eventsBus.on('ship-sail-wake', () => {
      this.audio.playWave();
    });

    this.scene.eventsBus.on('inspect-finch', (finch: FinchData) => {
      this.audio.playChirp();
      this.ui.showCaliperModal(finch, (measuredMm) => {
        this.audio.playSketch();
        if (!finch.measured) {
          this.scene.markFinchMeasured(finch.id);
          this.save.score += 100;
          this.recordGenerationMeasurement(measuredMm);
          this.ui.showToast(`Sketched ${finch.name}: ${measuredMm.toFixed(1)} mm (+100)`);
        }

        if (this.save.tutorialStep < 2) {
          this.save.tutorialStep = 2;
        }
        // Trigger Variation concept on first finch measured
        if (!this.save.unlockedConcepts.includes('variation')) {
          this.unlockConcept('variation', true);
        }
        // Trigger Heritability concept in Gen 3
        if (this.save.generation === 3 && !this.save.unlockedConcepts.includes('heritability')) {
          this.unlockConcept('heritability', true);
        }

        persistExpeditionSave(this.save);
        this.refreshUI();
      });
    });

    this.scene.eventsBus.on('inspect-bush', (bush: SeedBushData) => {
      this.audio.playChime();
      this.ui.showBushModal(bush, () => {
        this.audio.playSketch();
        if (!bush.inspected) {
          this.scene.markBushInspected(bush.id);
          this.save.score += 75;
          this.ui.showToast(`Logged ${bush.label} (+75)`);
        }
        persistExpeditionSave(this.save);
        this.refreshUI();
      });
    });

    this.scene.eventsBus.on('inspect-fauna', (species: MalaySpeciesData) => {
      this.audio.playChirp();
      this.ui.showFaunaModal(species, (correct) => {
        if (correct) {
          this.audio.playSketch();
          if (!this.save.observedSpeciesIds.includes(species.id)) {
            this.save.observedSpeciesIds.push(species.id);
            this.save.score += 150;
            this.ui.showToast(`Logged ${species.name} (+150)`);
          }
          this.scene.markFaunaObserved(species.id);
          persistExpeditionSave(this.save);
          this.refreshUI();
        }
      });
    });

    this.scene.eventsBus.on('wallace-buoy-wrong', () => {
      this.audio.playCaliper();
      this.ui.showToast('Shallow shelf! Ice-Age land bridges crossed here — plot along the DEEP dark-blue trench!');
    });

    this.scene.eventsBus.on('wallace-buoy-linked', (count: number, total: number) => {
      this.audio.playSketch();
      this.ui.showToast(`Trench Buoy ${count}/${total} inked!`);
    });

    this.scene.eventsBus.on('wallace-line-complete', () => {
      this.finishWallaceLine();
    });
  }

  private recordGenerationMeasurement(depthMm: number): void {
    let entry = this.save.generationHistory.find((g) => g.generation === this.save.generation);
    if (!entry) {
      entry = {
        generation: this.save.generation,
        season: this.save.season,
        measuredDepths: [],
        meanBeakDepth: depthMm,
      };
      this.save.generationHistory.push(entry);
    }
    entry.measuredDepths.push(depthMm);
    const sum = entry.measuredDepths.reduce((a, b) => a + b, 0);
    entry.meanBeakDepth = sum / entry.measuredDepths.length;
  }

  public beginExpedition(expedition: ExpeditionId, resuming = false): void {
    if (!this.sceneReady) return;
    this.save.expedition = expedition;
    this.scene.setScreenMode('playing');
    this.ui.showGameplayHud();

    if (expedition === 'galapagos') {
      this.scene.buildGalapagosWorld(this.save.season, this.save.generation);
    } else {
      this.scene.buildMalayWorld(this.save.observedSpeciesIds, this.save.wallaceLinePlotted);
      this.save.tutorialStep = 5;
      if (!resuming && !this.save.unlockedConcepts.includes('biogeography')) {
        this.unlockConcept('biogeography', true);
      }
    }

    if (!this.unsubAutoSave) {
      this.unsubAutoSave = bindExpeditionAutoSave(() => ({ ...this.save }));
    }

    this.refreshUI();
  }

  public advanceGalapagosSeason(): void {
    if (this.save.expedition !== 'galapagos') return;
    this.audio.playSeason();

    if (this.save.generation === 1) {
      this.save.generation = 2;
      this.save.season = 'drought';
      this.save.tutorialStep = 3;
      this.scene.buildGalapagosWorld('drought', 2);
      this.unlockConcept('selection_pressure', true);
      this.ui.showToast('Severe Drought! Soft seeds withered — measure surviving finches.');
    } else if (this.save.generation === 2) {
      this.save.generation = 3;
      this.save.season = 'post_drought';
      this.save.tutorialStep = 4;
      this.scene.buildGalapagosWorld('post_drought', 3);
      this.unlockConcept('heritability', true);
      this.ui.showToast('Generation 3 hatched! Measure the offspring beaks.');
    }
    persistExpeditionSave(this.save);
    this.refreshUI();
  }

  private openJournal(): void {
    const hasGen3 = this.save.generationHistory.some((g) => g.generation === 3 && g.measuredDepths.length >= 2);
    this.ui.showJournalModal({
      generationHistory: this.save.generationHistory,
      observedSpeciesIds: this.save.observedSpeciesIds,
      unlockedConcepts: this.save.unlockedConcepts,
      canVerifyEvolution: hasGen3,
      galapagosCompleted: this.save.galapagosCompleted,
      onVerifyEvolution: () => {
        this.audio.playFanfare();
        this.save.galapagosCompleted = true;
        this.save.score += 300;
        persistExpeditionSave(this.save);
        this.ui.showToast('Natural Selection Verified! (+300) Ready to sail to the Malay Archipelago!');
        this.beginExpedition('malay');
      },
      onSailToMalay: () => {
        this.beginExpedition('malay');
      },
    });
  }

  private finishWallaceLine(): void {
    this.audio.playFanfare();
    this.save.wallaceLinePlotted = true;
    this.save.malayCompleted = true;
    this.save.score += 400;
    this.save.tutorialStep = 6;
    this.unlockConcept('wallace_line', false);
    persistExpeditionSave(this.save);
    this.refreshUI();

    const gen1Mean = this.save.generationHistory.find((g) => g.generation === 1)?.meanBeakDepth ?? 9.4;
    const gen3Mean = this.save.generationHistory.find((g) => g.generation === 3)?.meanBeakDepth ?? 12.1;

    this.scene.setScreenMode('gameover');
    this.ui.showVictoryMonograph({
      score: this.save.score,
      gen1Mean,
      gen3Mean,
      speciesCount: this.save.observedSpeciesIds.length,
      onPlayAgain: async () => {
        await clearActiveRunSave();
        const best = this.save.highScore;
        this.save = createDefaultSave();
        this.save.highScore = best;
        this.beginExpedition('galapagos');
      },
      onExploreFreely: () => {
        this.scene.setScreenMode('playing');
        this.refreshUI();
      },
    });
  }

  private refreshUI(): void {
    if (this.save.expedition === 'galapagos') {
      const measured = this.scene.getMeasuredCount();
      const needed = this.save.generation === 3 ? 2 : 3;
      const bushes = this.scene.getInspectedBushes();

      this.ui.updateHud({
        expedition: 'galapagos',
        season: this.save.season,
        generation: this.save.generation,
        score: this.save.score,
        progressLabel: `Finches: ${measured}/${needed}`,
      });

      const actions: { label: string; style?: string; onClick: () => void }[] = [];
      if (this.save.generation === 1 && measured >= 3) {
        actions.push({
          label: bushes.soft || bushes.hard ? 'Trigger Drought Season →' : 'Trigger Drought Season →',
          style: 'btn-crimson',
          onClick: () => this.advanceGalapagosSeason(),
        });
      } else if (this.save.generation === 2 && measured >= 3) {
        actions.push({
          label: 'Hatch Gen 3 Offspring →',
          style: 'btn-sage',
          onClick: () => this.advanceGalapagosSeason(),
        });
      } else if (this.save.generation === 3 && measured >= 2) {
        actions.push({
          label: 'Verify Evolution in Journal →',
          style: 'btn-sage',
          onClick: () => this.openJournal(),
        });
      }
      if (this.save.galapagosCompleted) {
        actions.push({
          label: 'Sail to Malay Archipelago',
          style: 'btn-secondary',
          onClick: () => this.beginExpedition('malay'),
        });
      }
      this.ui.setActionButtons(actions);
    } else {
      const realms = this.scene.getObservedRealms();
      const totalObs = this.scene.getObservedFaunaCount();
      this.ui.updateHud({
        expedition: 'malay',
        season: this.save.season,
        generation: this.save.generation,
        score: this.save.score,
        progressLabel: `West ${realms.asian}/3 · East ${realms.australian}/3`,
      });

      const actions: { label: string; style?: string; onClick: () => void }[] = [];
      if (!this.save.wallaceLinePlotted && realms.asian >= 2 && realms.australian >= 2 && !this.scene.plottingWallace) {
        actions.push({
          label: 'Plot Wallace Line on Trench →',
          style: 'btn-crimson',
          onClick: () => {
            this.audio.playChime();
            this.unlockConcept('wallace_line', true);
            this.scene.startWallacePlottingMode();
            this.refreshUI();
            this.ui.showToast('Tap all 5 glowing buoys along the DEEP dark-blue trench!');
          },
        });
      } else if (this.scene.plottingWallace) {
        actions.push({
          label: 'Tap the 5 Deep-Trench Buoys...',
          style: 'btn-secondary',
          onClick: () => this.ui.showToast('Click or tap each glowing brass buoy along the deep blue trench!'),
        });
      }

      actions.push({
        label: 'Return to Galapagos',
        style: 'btn-secondary',
        onClick: () => this.beginExpedition('galapagos'),
      });

      if (totalObs === 6 && this.save.wallaceLinePlotted) {
        actions.push({
          label: 'View Monograph',
          style: 'btn-sage',
          onClick: () => this.finishWallaceLine(),
        });
      }
      this.ui.setActionButtons(actions);
    }

    this.ui.updateTutorial(this.save.tutorialStep, this.save.tutorialHidden);
  }

  private registerWindowHandle(): void {
    const app = this;
    window.game = {
      get state() {
        return {
          screen: app.scene.screenMode,
          expedition: app.save.expedition,
          season: app.save.season,
          generation: app.save.generation,
          score: app.save.score,
          lives: 3,
          player: app.scene.getPlayerPosition(),
          measuredCount: app.scene.getMeasuredCount(),
          observedFaunaCount: app.scene.getObservedFaunaCount(),
          wallaceLinePlotted: app.save.wallaceLinePlotted,
          activeModal: app.ui.activeModal,
          tutorialStep: app.save.tutorialStep,
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          app.scene.stepSimulation(dt);
        }
      },
      pause() {
        app.scene.pausedForModal = true;
      },
      resume() {
        app.scene.pausedForModal = false;
      },
      startExpedition(exp: ExpeditionId = 'galapagos') {
        app.beginExpedition(exp);
      },
      advanceSeason() {
        app.advanceGalapagosSeason();
      },
      openJournal() {
        app.openJournal();
      },
      closeModal() {
        app.ui.closeModal();
      },
      completeWallaceLine() {
        if (app.save.expedition !== 'malay') {
          app.beginExpedition('malay');
        }
        app.scene.completeWallaceLinePlotVisual();
        app.finishWallaceLine();
      },
    };
  }
}

document.fonts.ready.then(() => {
  new IslandsOfSelectionApp();
});
