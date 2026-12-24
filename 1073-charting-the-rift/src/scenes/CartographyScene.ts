import Phaser from 'phaser';
import { SoundManager } from '../audio/soundManager';
import {
  CLUE_DEFINITIONS,
  CONCEPT_CARDS,
  SKEPTIC_OBJECTIONS,
  SONAR_TRANSECTS,
  TUTORIAL_STEPS,
} from '../data/scienceData';
import { ClueDefinition, GamePhase, GameStateSnapshot, SkepticObjectionDef } from '../types';
import { HudController } from '../ui/HudController';

interface ClueNode {
  def: ClueDefinition;
  matched: boolean;
  sourceContainer: Phaser.GameObjects.Container;
  targetContainer: Phaser.GameObjects.Container;
  sourceRing: Phaser.GameObjects.Arc;
  targetRing: Phaser.GameObjects.Arc;
  sourcePos: { x: number; y: number };
  targetPos: { x: number; y: number };
}

interface ActiveObjection {
  def: SkepticObjectionDef;
  container: Phaser.GameObjects.Container;
  x: number;
  y: number;
  vx: number;
  vy: number;
  wobblePhase: number;
}

interface SonarStation {
  index: number;
  x: number;
  y: number;
  depth: number;
  sounded: boolean;
  dot: Phaser.GameObjects.Arc;
  halo: Phaser.GameObjects.Arc;
}

export class CartographyScene extends Phaser.Scene {
  private soundMgr!: SoundManager;
  private hud!: HudController;

  // Core state
  private phase: GamePhase = 'title';
  private score = 0;
  private lives = 3;
  private tutorialStep = 0;
  private cluesMatched = 0;
  private objectionsCleared = 0;
  private sonarCompleted = 0;
  private paused = false;
  private simTime = 0;

  // Concept modal queue
  private shownConcepts = new Set<string>();
  private conceptQueue: string[] = [];
  private activeConceptId: string | null = null;
  private pendingAfterConcept: (() => void) | null = null;

  // Map & visual layers
  private bgImage!: Phaser.GameObjects.Image;
  private gridGraphics!: Phaser.GameObjects.Graphics;
  private washGraphics!: Phaser.GameObjects.Graphics;
  private bridgeGraphics!: Phaser.GameObjects.Graphics;
  private dragGraphics!: Phaser.GameObjects.Graphics;
  private riftGraphics!: Phaser.GameObjects.Graphics;
  private profileStripGraphics!: Phaser.GameObjects.Graphics;
  private profileStripLabels: Phaser.GameObjects.Text[] = [];

  private southAmerica!: Phaser.GameObjects.Image;
  private africa!: Phaser.GameObjects.Image;
  private saLabel!: Phaser.GameObjects.Text;
  private afLabel!: Phaser.GameObjects.Text;
  private compassRose!: Phaser.GameObjects.Image;

  // Phase 1 Clue & Objection state
  private clueNodes: ClueNode[] = [];
  private draggingClue: ClueNode | null = null;
  private selectedClue: ClueNode | null = null;
  private dragPointerPos = { x: 0, y: 0 };

  private activeObjection: ActiveObjection | null = null;
  private objectionIndex = 0;
  private objectionTimer = 0;
  private floatingBanners: Phaser.GameObjects.Container[] = [];

  // Phase 2 Sonar state
  private sonarStations: SonarStation[] = [];
  private sonarContainer!: Phaser.GameObjects.Container;
  private sonarTracing = false;
  private completedTransectPaths: Array<{ points: Array<{ x: number; y: number }>; riftPoint: { x: number; y: number } }> = [];
  private magmaParticles: Array<{ x: number; y: number; vx: number; vy: number; life: number; maxLife: number; radius: number }> = [];
  private inkParticles: Array<{ x: number; y: number; vx: number; vy: number; life: number; maxLife: number; radius: number; color: number }> = [];
  private particleGraphics!: Phaser.GameObjects.Graphics;

  // Layout metrics
  private layout = {
    w: 1280,
    h: 720,
    mapLeft: 40,
    mapRight: 1240,
    mapTop: 88,
    mapBottom: 590,
    saX: 340,
    saY: 340,
    afX: 920,
    afY: 340,
    continentScale: 0.72,
    driftProgress: 0, // 0..1 closes the gap in Phase 1
    sonarSpread: 0, // 0..1 spreads slightly in Phase 2 to showcase the rift
  };

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'CartographyScene' });
  }

  public configure(soundMgr: SoundManager, hud: HudController): void {
    this.soundMgr = soundMgr;
    this.hud = hud;
  }

  public init(): void {
    this.phase = 'title';
    this.score = 0;
    this.lives = 3;
    this.tutorialStep = 0;
    this.cluesMatched = 0;
    this.objectionsCleared = 0;
    this.sonarCompleted = 0;
    this.paused = false;
    this.simTime = 0;

    this.shownConcepts.clear();
    this.conceptQueue = [];
    this.activeConceptId = null;
    this.pendingAfterConcept = null;

    this.clueNodes = [];
    this.draggingClue = null;
    this.selectedClue = null;
    this.activeObjection = null;
    this.objectionIndex = 0;
    this.objectionTimer = 0;
    this.floatingBanners = [];

    this.sonarStations = [];
    this.sonarTracing = false;
    this.completedTransectPaths = [];
    this.magmaParticles = [];
    this.inkParticles = [];
    this.profileStripLabels = [];
    this.layout.driftProgress = 0;
    this.layout.sonarSpread = 0;
  }

  public preload(): void {
    this.load.image('ocean_chart', 'assets/backgrounds/ocean_chart.png');
    this.load.image('south_america', 'assets/sprites/south_america.png');
    this.load.image('africa', 'assets/sprites/africa.png');
    this.load.image('compass_rose', 'assets/sprites/compass_rose.png');
    this.load.image('data_seal', 'assets/sprites/data_seal.png');
    this.load.spritesheet('clue_icons', 'assets/sprites/clue_icons_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
  }

  public create(): void {
    // 1. Background ocean chart
    this.bgImage = this.add.image(0, 0, 'ocean_chart').setOrigin(0.5, 0.5).setDepth(0);

    // 2. Cartographic grid & watercolor washes
    this.gridGraphics = this.add.graphics().setDepth(2);
    this.washGraphics = this.add.graphics().setDepth(4);
    this.riftGraphics = this.add.graphics().setDepth(6);
    this.bridgeGraphics = this.add.graphics().setDepth(12);
    this.dragGraphics = this.add.graphics().setDepth(28);
    this.particleGraphics = this.add.graphics().setDepth(32);

    // 3. Continents (South America & Africa)
    this.southAmerica = this.add.image(0, 0, 'south_america').setOrigin(0.5, 0.5).setDepth(10);
    this.africa = this.add.image(0, 0, 'africa').setOrigin(0.5, 0.5).setDepth(10);

    this.saLabel = this.add
      .text(0, 0, 'SOUTH AMERICA', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#2c1d11',
        backgroundColor: 'rgba(246, 238, 220, 0.82)',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(11);

    this.afLabel = this.add
      .text(0, 0, 'AFRICA', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#2c1d11',
        backgroundColor: 'rgba(246, 238, 220, 0.82)',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(11);

    // 4. Compass Rose
    this.compassRose = this.add.image(0, 0, 'compass_rose').setOrigin(0.5, 0.5).setDepth(9).setAlpha(0.86);

    // 5. Sonar container & bathymetric profile cross-section strip
    this.sonarContainer = this.add.container(0, 0).setDepth(18);
    this.profileStripGraphics = this.add.graphics().setDepth(24);

    // 6. Pointer listeners for drag-to-match & sonar tracing
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      this.dragPointerPos.x = pointer.x;
      this.dragPointerPos.y = pointer.y;

      if (this.phase === 'clues' && this.draggingClue && !this.isInputBlocked()) {
        if (Math.random() < 0.25) {
          this.soundMgr.playPenScratch();
        }
      } else if (this.phase === 'sonar' && pointer.isDown && !this.isInputBlocked()) {
        this.sonarTracing = true;
        this.checkSonarPointerHit(pointer.x, pointer.y);
      }
    });

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.soundMgr.unlockAndStartBgm();
      this.dragPointerPos.x = pointer.x;
      this.dragPointerPos.y = pointer.y;
      if (this.phase === 'sonar' && !this.isInputBlocked()) {
        this.sonarTracing = true;
        this.checkSonarPointerHit(pointer.x, pointer.y);
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (this.phase === 'clues' && this.draggingClue) {
        this.handleClueDrop(pointer.x, pointer.y);
      }
      this.sonarTracing = false;
    });

    // 7. Responsive layout + safe shutdown cleanup
    this.layoutScene(this.scale.width, this.scale.height);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    // Enable Title Screen Start CTA now that scene is live
    this.hud.setReady(this.soundMgr.isMuted());
    this.hud.showTitle();
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  public sim(seconds: number): void {
    const step = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0) {
      const dt = Math.min(step, remaining);
      this.stepSimulation(dt);
      remaining -= dt;
    }
  }

  public setPaused(val: boolean): void {
    this.paused = val;
  }

  public getSnapshot(): GameStateSnapshot {
    const anchor = this.draggingClue
      ? { x: Math.round(this.dragPointerPos.x), y: Math.round(this.dragPointerPos.y) }
      : { x: Math.round((this.layout.saX + this.layout.afX) * 0.5), y: Math.round(this.layout.saY) };

    return {
      screen: this.phase === 'title' ? 'title' : this.phase === 'finale' ? 'gameover' : 'playing',
      phase: this.phase,
      score: this.score,
      lives: this.lives,
      cluesMatched: this.cluesMatched,
      totalClues: CLUE_DEFINITIONS.length,
      objectionsCleared: this.objectionsCleared,
      sonarCompleted: this.sonarCompleted,
      totalSonar: SONAR_TRANSECTS.length,
      tutorialStep: this.tutorialStep,
      modalOpen: this.hud?.isConceptModalOpen() ?? false,
      muted: this.soundMgr?.isMuted() ?? false,
      player: anchor,
    };
  }

  // ---------- Public Flow Actions ----------

  public startExpedition(): void {
    this.soundMgr.unlockAndStartBgm();
    this.hud.resetUnlockedConcepts();
    this.hud.hideTitle();
    this.hud.hideNewspaperFinale();
    this.clearDynamicEntities();

    this.score = 0;
    this.lives = 3;
    this.cluesMatched = 0;
    this.objectionsCleared = 0;
    this.sonarCompleted = 0;
    this.tutorialStep = 0;
    this.objectionIndex = 0;
    this.objectionTimer = 0;
    this.shownConcepts.clear();
    this.conceptQueue = [];
    this.activeConceptId = null;
    this.pendingAfterConcept = null;
    this.completedTransectPaths = [];
    this.layout.driftProgress = 0;
    this.layout.sonarSpread = 0;

    this.phase = 'tutorial';
    this.layoutScene(this.scale.width, this.scale.height);
    this.showCurrentTutorialStep();
  }

  public advanceTutorial(): void {
    if (this.phase !== 'tutorial') return;
    this.tutorialStep += 1;
    if (this.tutorialStep < TUTORIAL_STEPS.length) {
      this.showCurrentTutorialStep();
    } else {
      this.beginPhase1Clues();
    }
  }

  public onConceptModalClosed(): void {
    this.activeConceptId = null;
    if (this.conceptQueue.length > 0) {
      const nextId = this.conceptQueue.shift()!;
      this.presentConcept(nextId);
      return;
    }
    if (this.pendingAfterConcept) {
      const cb = this.pendingAfterConcept;
      this.pendingAfterConcept = null;
      cb();
    }
  }

  public triggerPhaseForTest(targetPhase: GamePhase): void {
    if (targetPhase === 'clues') {
      this.hud.hideTitle();
      this.hud.hideConceptModal();
      this.beginPhase1Clues(true);
    } else if (targetPhase === 'sonar') {
      this.hud.hideTitle();
      this.hud.hideConceptModal();
      this.cluesMatched = CLUE_DEFINITIONS.length;
      this.beginPhase2Sonar(true);
    } else if (targetPhase === 'finale') {
      this.hud.hideTitle();
      this.hud.hideConceptModal();
      this.cluesMatched = CLUE_DEFINITIONS.length;
      this.sonarCompleted = SONAR_TRANSECTS.length;
      this.enterFinale();
    }
  }

  // ---------- Phase Transitions ----------

  private showCurrentTutorialStep(): void {
    const step = TUTORIAL_STEPS[this.tutorialStep];
    this.hud.setMentorMessage(step.tag, step.text, step.buttonLabel);
    this.hud.updateHud(this.getSnapshot(), '');
  }

  private beginPhase1Clues(skipModal = false): void {
    this.phase = 'clues';
    this.clearDynamicEntities();
    this.createClueNodes();
    this.objectionTimer = 5.5;

    this.hud.setMentorMessage(
      'PHASE I · WEGENER\'S PUZZLE',
      'Drag a glowing specimen medallion from South America to its matching site in Africa (or tap source, then target).',
      null
    );
    this.hud.updateHud(this.getSnapshot(), 'Drag matching fossil & rock clues across the Atlantic');
    this.layoutScene(this.scale.width, this.scale.height);

    if (!skipModal) {
      this.queueConcept('continental_drift');
    }
  }

  private beginPhase2Sonar(skipModal = false): void {
    this.phase = 'sonar';
    this.clearPhase1Objects();
    this.sonarCompleted = 0;
    this.completedTransectPaths = [];

    this.layout.driftProgress = 0.12;
    this.layout.sonarSpread = 1;
    this.positionContinentsAndClues();
    this.spawnCurrentSonarTransect();

    this.hud.setMentorMessage(
      'PHASE II · SONAR PROFILES',
      'Trace across the glowing Atlantic sounding stations from west to east to plot my hand-drawn ocean-floor sonar profile!',
      null
    );
    this.hud.updateHud(this.getSnapshot(), 'Trace along the glowing sonar stations to map the Rift Valley');

    if (!skipModal) {
      this.queueConcept('sonar_rift');
    }
  }

  private enterFinale(): void {
    this.phase = 'finale';
    this.clearSonarStations();
    this.clearProfileStrip();
    this.soundMgr.playNewspaperFanfare();

    // Gently link South America and Africa in triumph behind the glowing newspaper
    this.tweens.add({
      targets: this.layout,
      driftProgress: 0.72,
      sonarSpread: 0,
      duration: 900,
      ease: 'Cubic.easeOut',
      onUpdate: () => this.positionContinentsAndClues(),
    });

    const snap = this.getSnapshot();
    this.hud.updateHud(snap, '');
    this.hud.showNewspaperFinale(snap);
  }

  // ---------- Educational Pop-Up Queue ----------

  private queueConcept(conceptId: string, afterCallback?: () => void): void {
    if (this.shownConcepts.has(conceptId)) {
      if (afterCallback) afterCallback();
      return;
    }
    this.shownConcepts.add(conceptId);
    if (afterCallback) {
      this.pendingAfterConcept = afterCallback;
    }
    if (this.activeConceptId) {
      this.conceptQueue.push(conceptId);
    } else {
      this.presentConcept(conceptId);
    }
  }

  private presentConcept(conceptId: string): void {
    const card = CONCEPT_CARDS[conceptId];
    if (!card) return;
    this.activeConceptId = conceptId;
    this.hud.showConceptModal(card);
  }

  private isInputBlocked(): boolean {
    return this.paused || this.hud.isConceptModalOpen();
  }

  // ---------- Phase 1: Continental Clue Nodes ----------

  private createClueNodes(): void {
    this.clueNodes = [];

    for (const def of CLUE_DEFINITIONS) {
      // Source medallion on South America
      const sourceContainer = this.add.container(0, 0).setDepth(20);
      const sourceRing = this.add.circle(0, 0, 29, 0xf2c96b, 0.25).setStrokeStyle(3, 0xf2c96b, 0.95);
      const sourceIcon = this.add.image(0, 0, 'clue_icons', def.iconFrame).setDisplaySize(50, 50);
      const sourceLabel = this.add
        .text(0, 32, def.shortLabel, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#fdf6e6',
          backgroundColor: 'rgba(15, 32, 54, 0.88)',
          padding: { x: 5, y: 2 },
        })
        .setOrigin(0.5, 0.5);
      sourceContainer.add([sourceRing, sourceIcon, sourceLabel]);
      sourceContainer.setSize(64, 64);
      sourceContainer.setInteractive({ useHandCursor: true });

      // Target socket on Africa
      const targetContainer = this.add.container(0, 0).setDepth(19);
      const targetBg = this.add.circle(0, 0, 26, 0x162c46, 0.78);
      const targetRing = this.add.circle(0, 0, 30, 0x45c7b8, 0.14).setStrokeStyle(2.5, 0xf6eedc, 0.9);
      const targetIcon = this.add.image(0, 0, 'clue_icons', def.iconFrame).setDisplaySize(42, 42).setAlpha(0.58);
      const targetLabel = this.add
        .text(0, 32, def.shortLabel, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#f6eedc',
          backgroundColor: 'rgba(15, 32, 54, 0.78)',
          padding: { x: 5, y: 2 },
        })
        .setOrigin(0.5, 0.5);
      targetContainer.add([targetBg, targetRing, targetIcon, targetLabel]);
      targetContainer.setSize(68, 68);
      targetContainer.setInteractive({ useHandCursor: true });

      const node: ClueNode = {
        def,
        matched: false,
        sourceContainer,
        targetContainer,
        sourceRing,
        targetRing,
        sourcePos: { x: 0, y: 0 },
        targetPos: { x: 0, y: 0 },
      };

      sourceContainer.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        if (this.phase !== 'clues' || node.matched || this.isInputBlocked()) return;
        this.soundMgr.unlockAndStartBgm();
        this.soundMgr.playPenScratch();
        this.draggingClue = node;
        this.selectedClue = node;
        this.dragPointerPos.x = pointer.x;
        this.dragPointerPos.y = pointer.y;
        sourceContainer.setScale(1.12);
        this.hud.setMentorMessage(
          `SPECIMEN SELECTED · ${def.name.toUpperCase()}`,
          `Link ${def.name} to its matching marker on Africa!`,
          null
        );
      });

      targetContainer.on('pointerdown', () => {
        if (this.phase !== 'clues' || node.matched || this.isInputBlocked()) return;
        // Tap-to-link accessibility fallback
        if (this.selectedClue && this.selectedClue.def.id === node.def.id) {
          this.completeClueMatch(node);
        } else if (this.selectedClue) {
          this.showFloatingBanner(node.targetPos.x, node.targetPos.y - 34, 'Try matching the same clue icon!', 0x9c2b23);
          this.soundMgr.playUiClick();
        }
      });

      this.clueNodes.push(node);
    }

    this.positionContinentsAndClues();
  }

  private handleClueDrop(px: number, py: number): void {
    const node = this.draggingClue;
    this.draggingClue = null;
    if (!node) return;
    node.sourceContainer.setScale(1);
    this.dragGraphics.clear();

    const dist = Phaser.Math.Distance.Between(px, py, node.targetPos.x, node.targetPos.y);
    if (dist <= 64) {
      this.completeClueMatch(node);
    }
  }

  private completeClueMatch(node: ClueNode): void {
    if (node.matched) return;
    node.matched = true;
    this.selectedClue = null;
    this.cluesMatched += 1;
    this.score += 250;

    this.soundMgr.playMatchChime();

    // Lock visuals on both sides
    node.sourceRing.setStrokeStyle(3, 0x45c7b8, 1);
    node.targetRing.setStrokeStyle(3, 0x45c7b8, 1);
    const targetIcon = node.targetContainer.list[2] as Phaser.GameObjects.Image;
    targetIcon.setAlpha(1);

    // Ink splash & cerulean watercolor wash burst
    const midX = (node.sourcePos.x + node.targetPos.x) * 0.5;
    const midY = (node.sourcePos.y + node.targetPos.y) * 0.5 - 16;
    this.spawnInkSplash(node.targetPos.x, node.targetPos.y, node.def.color);
    this.spawnInkSplash(midX, midY, 0x2d5f88);

    this.showFloatingBanner(midX, midY - 12, `${node.def.name} Linked! +250`, 0x1a3758);

    // Gently heal the continental gap
    const targetDrift = (this.cluesMatched / CLUE_DEFINITIONS.length) * 0.42;
    this.tweens.add({
      targets: this.layout,
      driftProgress: targetDrift,
      duration: 620,
      ease: 'Back.easeOut',
      onUpdate: () => this.positionContinentsAndClues(),
    });

    this.hud.setMentorMessage('CLUE VERIFIED', node.def.fact, null);
    this.hud.updateHud(
      this.getSnapshot(),
      this.cluesMatched < CLUE_DEFINITIONS.length
        ? 'Keep linking matching clues & stamp Skeptic Objections!'
        : 'All continental clues linked! Preparing Sonar Profiles...'
    );

    // Trigger educational pop-up for first fossil / first geology match
    const afterMatch = () => {
      if (this.cluesMatched >= CLUE_DEFINITIONS.length) {
        this.time.delayedCall(650, () => {
          if (this.phase === 'clues') {
            this.beginPhase2Sonar();
          }
        });
      } else if (!this.activeObjection && this.cluesMatched >= 1 && this.objectionsCleared === 0) {
        // Guarantee the player experiences a Skeptic Peer-Review Objection right after their first match
        this.objectionTimer = 1.4;
      }
    };

    if (node.def.category === 'fossil' && !this.shownConcepts.has('fossils')) {
      this.queueConcept('fossils', afterMatch);
    } else if (node.def.category === 'geology' && !this.shownConcepts.has('geology')) {
      this.queueConcept('geology', afterMatch);
    } else {
      afterMatch();
    }
  }

  // ---------- Phase 1: Skeptic Peer-Review Objections ----------

  private spawnSkepticObjection(): void {
    if (this.activeObjection || this.phase !== 'clues') return;

    const def = SKEPTIC_OBJECTIONS[this.objectionIndex % SKEPTIC_OBJECTIONS.length];
    this.objectionIndex += 1;

    const startX = (this.layout.saX + this.layout.afX) * 0.5;
    const startY = this.layout.mapTop + 44;

    const cardW = Math.min(268, this.layout.w - 36);
    const cardH = 92;

    const container = this.add.container(startX, startY).setDepth(30);

    const bg = this.add
      .rectangle(0, 0, cardW, cardH, 0xf6eedc, 0.97)
      .setStrokeStyle(2.5, 0x9c2b23, 1);

    const header = this.add
      .text(-cardW * 0.5 + 12, -cardH * 0.5 + 8, 'SKEPTIC PEER REVIEW · TAP SEAL TO REFUTE', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '9px',
        fontStyle: 'bold',
        color: '#9c2b23',
      })
      .setOrigin(0, 0);

    const claim = this.add
      .text(-cardW * 0.5 + 12, -cardH * 0.5 + 24, def.claim, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#2c1d11',
        wordWrap: { width: cardW - 76 },
      })
      .setOrigin(0, 0);

    const seal = this.add.image(cardW * 0.5 - 34, 6, 'data_seal').setDisplaySize(54, 54);
    const stampHint = this.add
      .text(cardW * 0.5 - 34, 38, 'STAMP', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '9px',
        fontStyle: 'bold',
        color: '#9c2b23',
      })
      .setOrigin(0.5, 0.5);

    container.add([bg, header, claim, seal, stampHint]);
    container.setSize(cardW, cardH);
    container.setInteractive({ useHandCursor: true });

    container.on('pointerdown', () => {
      if (this.isInputBlocked()) return;
      this.clearActiveObjection(true);
    });

    this.activeObjection = {
      def,
      container,
      x: startX,
      y: startY,
      vx: (Math.random() < 0.5 ? -1 : 1) * 20,
      vy: 26,
      wobblePhase: 0,
    };

    this.soundMgr.playObjectionAlert();

    if (!this.shownConcepts.has('peer_review')) {
      this.queueConcept('peer_review');
    }
  }

  private clearActiveObjection(byPlayer: boolean): void {
    const obj = this.activeObjection;
    if (!obj) return;
    this.activeObjection = null;

    const ox = obj.x;
    const oy = obj.y;
    const correctionText = obj.def.correction;
    obj.container.destroy();

    if (byPlayer) {
      this.objectionsCleared += 1;
      this.score += 150;
      this.soundMgr.playStampClear();
      this.spawnInkSplash(ox, oy, 0x9c2b23);
      this.spawnInkSplash(ox, oy, 0xf2c96b);
      this.showFloatingBanner(ox, oy, 'DATA VERIFIED! +150', 0x266a55);
      this.hud.setMentorMessage('PEER REVIEW ANSWERED', correctionText, null);
      this.hud.updateHud(this.getSnapshot(), 'Drag matching fossil & rock clues across the Atlantic');
    }

    this.objectionTimer = 8.0;
  }

  // ---------- Phase 2: Marie Tharp's Sonar Profile Tracing ----------

  private spawnCurrentSonarTransect(): void {
    this.clearSonarStations();
    if (this.sonarCompleted >= SONAR_TRANSECTS.length) {
      this.completeAllSonarProfiles();
      return;
    }

    const transect = SONAR_TRANSECTS[this.sonarCompleted];
    const corridorLeft = this.layout.saX + 68 * this.layout.continentScale + 24;
    const corridorRight = this.layout.afX - 80 * this.layout.continentScale - 24;
    const safeLeft = Math.min(corridorLeft, this.layout.w * 0.34);
    const safeRight = Math.max(corridorRight, this.layout.w * 0.66);

    const mapSpanY = this.layout.mapBottom - this.layout.mapTop - 110;
    const baseY = this.layout.mapTop + 26 + transect.yFactor * Math.max(140, mapSpanY);

    const count = transect.depths.length;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const sx = Phaser.Math.Linear(safeLeft, safeRight, t);
      const sy = baseY + Math.sin(t * Math.PI) * -10;
      const isRiftCenter = i === Math.floor(count / 2);

      const halo = this.add
        .circle(sx, sy, isRiftCenter ? 20 : 15, isRiftCenter ? 0xf2c96b : 0x45c7b8, 0.24)
        .setStrokeStyle(2, isRiftCenter ? 0xf2c96b : 0x45c7b8, 0.92);
      const dot = this.add.circle(sx, sy, isRiftCenter ? 8 : 6, 0xf6eedc, 1).setStrokeStyle(2, 0x162c46, 1);

      this.sonarContainer.add([halo, dot]);
      this.sonarStations.push({
        index: i,
        x: sx,
        y: sy,
        depth: transect.depths[i],
        sounded: false,
        dot,
        halo,
      });
    }

    this.hud.setMentorMessage(
      `SONAR ${transect.label.toUpperCase()} (${transect.latitudeLabel})`,
      'Drag across every glowing sounding station from west to east to plot the seafloor elevation and reveal the Rift Valley!',
      null
    );
    this.hud.updateHud(
      this.getSnapshot(),
      `Trace ${transect.label} (${this.sonarCompleted + 1} of ${SONAR_TRANSECTS.length})`
    );
    this.drawBathymetricProfileStrip();
  }

  private checkSonarPointerHit(px: number, py: number): void {
    let anyNew = false;
    for (const st of this.sonarStations) {
      if (st.sounded) continue;
      const d = Phaser.Math.Distance.Between(px, py, st.x, st.y);
      if (d <= 36) {
        st.sounded = true;
        anyNew = true;
        const isCenter = st.index === Math.floor(this.sonarStations.length / 2);
        st.dot.setFillStyle(isCenter ? 0xff7847 : 0x45c7b8, 1);
        st.halo.setStrokeStyle(2.5, isCenter ? 0xff7847 : 0xf2c96b, 1);

        const pitch = 0.92 + (1 - st.depth) * 0.35;
        this.soundMgr.playSonarPing(pitch);
        this.score += 35;

        // Expanding sonar ring burst
        const ring = this.add.circle(st.x, st.y, 10, 0x45c7b8, 0).setStrokeStyle(2.5, isCenter ? 0xff9b54 : 0x45c7b8, 0.95).setDepth(25);
        this.tweens.add({
          targets: ring,
          radius: isCenter ? 46 : 32,
          alpha: 0,
          duration: 520,
          onComplete: () => ring.destroy(),
        });

        if (isCenter) {
          this.spawnMagmaBurst(st.x, st.y, 16);
          this.showFloatingBanner(st.x, st.y - 26, 'V-SHAPED RIFT VALLEY!', 0xb8372c);
        }
      }
    }

    if (anyNew) {
      this.drawBathymetricProfileStrip();
      this.hud.updateHud(
        this.getSnapshot(),
        `Trace ${SONAR_TRANSECTS[this.sonarCompleted]?.label ?? 'Sonar Profile'}`
      );

      if (this.sonarStations.every((s) => s.sounded)) {
        this.finishCurrentSonarTransect();
      }
    }
  }

  private finishCurrentSonarTransect(): void {
    const midIdx = Math.floor(this.sonarStations.length / 2);
    const riftStation = this.sonarStations[midIdx];
    this.completedTransectPaths.push({
      points: this.sonarStations.map((s) => ({ x: s.x, y: s.y })),
      riftPoint: { x: riftStation.x, y: riftStation.y },
    });

    this.sonarCompleted += 1;
    this.score += 300;
    this.soundMgr.playRiftReveal();
    this.spawnMagmaBurst(riftStation.x, riftStation.y, 24);
    this.showFloatingBanner(riftStation.x, riftStation.y - 34, 'Profile Charted! +300', 0x266a55);

    this.hud.updateHud(this.getSnapshot(), `Sonar Profiles Mapped: ${this.sonarCompleted} / ${SONAR_TRANSECTS.length}`);

    if (this.sonarCompleted >= SONAR_TRANSECTS.length) {
      this.completeAllSonarProfiles();
    } else {
      this.time.delayedCall(650, () => {
        if (this.phase === 'sonar') {
          this.spawnCurrentSonarTransect();
        }
      });
    }
  }

  private completeAllSonarProfiles(): void {
    this.clearSonarStations();
    this.hud.setMentorMessage(
      'EUREKA! SEAFLOOR SPREADING PROVEN',
      'Look at that unbroken V-shaped Rift Valley splitting the Atlantic! Rising magma builds new seafloor and pushes the continents apart—Wegener was right!',
      null
    );
    this.queueConcept('plate_tectonics', () => {
      this.enterFinale();
    });
  }

  // ---------- Simulation Step & Procedural Cartographic Drawing ----------

  private stepSimulation(dt: number): void {
    this.simTime += dt;

    // Gentle compass rose breathing
    if (this.compassRose) {
      this.compassRose.setRotation(Math.sin(this.simTime * 0.45) * 0.05);
    }

    // Pulse unmatched clue rings in Phase 1
    if (this.phase === 'clues') {
      const pulse = 1 + Math.sin(this.simTime * 4.2) * 0.09;
      for (const node of this.clueNodes) {
        if (!node.matched) {
          node.sourceRing.setScale(pulse);
          node.targetRing.setScale(2 - pulse * 0.96);
        }
      }

      if (!this.isInputBlocked()) {
        // Spawn skeptic objections periodically
        if (!this.activeObjection && this.cluesMatched < CLUE_DEFINITIONS.length) {
          this.objectionTimer -= dt;
          if (this.objectionTimer <= 0) {
            this.spawnSkepticObjection();
          }
        }

        // Drift active skeptic objection gently inside Atlantic corridor
        if (this.activeObjection) {
          const obj = this.activeObjection;
          obj.wobblePhase += dt * 2.4;
          obj.x += (obj.vx + Math.sin(obj.wobblePhase) * 14) * dt;
          obj.y += obj.vy * dt;

          const minX = this.layout.mapLeft + 140;
          const maxX = this.layout.mapRight - 140;
          if (obj.x < minX) {
            obj.x = minX;
            obj.vx = Math.abs(obj.vx);
          } else if (obj.x > maxX) {
            obj.x = maxX;
            obj.vx = -Math.abs(obj.vx);
          }

          // Gently bounce vertically so it stays clickable and never soft-locks
          if (obj.y > this.layout.mapBottom - 62) {
            obj.y = this.layout.mapBottom - 62;
            obj.vy = -Math.abs(obj.vy) * 0.85;
          } else if (obj.y < this.layout.mapTop + 44) {
            obj.y = this.layout.mapTop + 44;
            obj.vy = Math.abs(obj.vy);
          }

          obj.container.setPosition(obj.x, obj.y);
        }
      }
    }

    // Pulse unsounded sonar stations in Phase 2
    if (this.phase === 'sonar') {
      const pulse = 1 + Math.sin(this.simTime * 5.2) * 0.16;
      for (const st of this.sonarStations) {
        if (!st.sounded) {
          st.halo.setScale(pulse);
        } else {
          st.halo.setScale(1);
        }
      }

      // Ambient magma sparks from revealed rift centers
      for (const path of this.completedTransectPaths) {
        if (Math.random() < dt * 7) {
          this.spawnMagmaBurst(path.riftPoint.x, path.riftPoint.y, 1);
        }
      }
    }

    this.updateParticles(dt);
    this.redrawDynamicLines();
  }

  private redrawDynamicLines(): void {
    // 1. Hand-sketched continental clue bridges + watercolor washes
    this.bridgeGraphics.clear();
    this.washGraphics.clear();

    for (const node of this.clueNodes) {
      if (!node.matched) continue;
      const sx = node.sourcePos.x;
      const sy = node.sourcePos.y;
      const tx = node.targetPos.x;
      const ty = node.targetPos.y;
      const cx = (sx + tx) * 0.5;
      const cy = (sy + ty) * 0.5 - 32;

      // Soft watercolor cerulean/teal wash under the bridge
      this.washGraphics.lineStyle(18, node.def.color, 0.22);
      const curve = new Phaser.Curves.QuadraticBezier(
        new Phaser.Math.Vector2(sx, sy),
        new Phaser.Math.Vector2(cx, cy),
        new Phaser.Math.Vector2(tx, ty)
      );
      curve.draw(this.washGraphics, 24);

      // Hand-drafted double sepia pen line
      this.bridgeGraphics.lineStyle(3, 0xf6eedc, 0.92);
      curve.draw(this.bridgeGraphics, 24);
      this.bridgeGraphics.lineStyle(1.5, 0x2c1d11, 0.88);
      curve.draw(this.bridgeGraphics, 24);
    }

    // 2. Live drafting line while dragging a clue
    this.dragGraphics.clear();
    if (this.phase === 'clues' && this.draggingClue) {
      const sx = this.draggingClue.sourcePos.x;
      const sy = this.draggingClue.sourcePos.y;
      const px = this.dragPointerPos.x;
      const py = this.dragPointerPos.y;

      this.dragGraphics.lineStyle(3, 0xf2c96b, 0.95);
      const steps = 16;
      for (let i = 0; i < steps; i += 2) {
        const t0 = i / steps;
        const t1 = Math.min(1, (i + 1.1) / steps);
        this.dragGraphics.beginPath();
        this.dragGraphics.moveTo(Phaser.Math.Linear(sx, px, t0), Phaser.Math.Linear(sy, py, t0));
        this.dragGraphics.lineTo(Phaser.Math.Linear(sx, px, t1), Phaser.Math.Linear(sy, py, t1));
        this.dragGraphics.strokePath();
      }
      this.dragGraphics.fillStyle(0xf2c96b, 0.9);
      this.dragGraphics.fillCircle(px, py, 6);
    }

    // 3. Mid-Atlantic Rift Valley spine & completed sonar transects
    this.riftGraphics.clear();
    if (this.completedTransectPaths.length > 0 || this.sonarStations.length > 0) {
      // Draw completed horizontal sonar strips
      for (const p of this.completedTransectPaths) {
        this.riftGraphics.lineStyle(3, 0x45c7b8, 0.72);
        this.riftGraphics.beginPath();
        p.points.forEach((pt, idx) => {
          if (idx === 0) this.riftGraphics.moveTo(pt.x, pt.y);
          else this.riftGraphics.lineTo(pt.x, pt.y);
        });
        this.riftGraphics.strokePath();
      }

      // Draw active transect progress line
      if (this.sonarStations.length > 1) {
        this.riftGraphics.lineStyle(2, 0xf6eedc, 0.35);
        this.riftGraphics.beginPath();
        this.sonarStations.forEach((st, idx) => {
          if (idx === 0) this.riftGraphics.moveTo(st.x, st.y);
          else this.riftGraphics.lineTo(st.x, st.y);
        });
        this.riftGraphics.strokePath();

        // Highlight sounded segments
        this.riftGraphics.lineStyle(4, 0x45c7b8, 0.92);
        for (let i = 0; i < this.sonarStations.length - 1; i++) {
          if (this.sonarStations[i].sounded && this.sonarStations[i + 1].sounded) {
            this.riftGraphics.beginPath();
            this.riftGraphics.moveTo(this.sonarStations[i].x, this.sonarStations[i].y);
            this.riftGraphics.lineTo(this.sonarStations[i + 1].x, this.sonarStations[i + 1].y);
            this.riftGraphics.strokePath();
          }
        }
      }

      // Connect revealed Rift Valley spine north-to-south!
      if (this.completedTransectPaths.length >= 2) {
        const glowAlpha = 0.45 + Math.sin(this.simTime * 4) * 0.2;
        this.riftGraphics.lineStyle(18, 0xff6b3d, glowAlpha * 0.4);
        this.riftGraphics.beginPath();
        this.completedTransectPaths.forEach((p, idx) => {
          if (idx === 0) this.riftGraphics.moveTo(p.riftPoint.x, p.riftPoint.y - 24);
          else this.riftGraphics.lineTo(p.riftPoint.x, p.riftPoint.y + 24);
        });
        this.riftGraphics.strokePath();

        this.riftGraphics.lineStyle(4, 0xffb347, 0.96);
        this.riftGraphics.beginPath();
        this.completedTransectPaths.forEach((p, idx) => {
          if (idx === 0) this.riftGraphics.moveTo(p.riftPoint.x, p.riftPoint.y - 24);
          else this.riftGraphics.lineTo(p.riftPoint.x, p.riftPoint.y + 24);
        });
        this.riftGraphics.strokePath();

        // Seafloor spreading arrows (<-- -->)
        for (const p of this.completedTransectPaths) {
          const offset = 22 + Math.sin(this.simTime * 3.5) * 4;
          this.drawSpreadingArrow(p.riftPoint.x - offset, p.riftPoint.y, -1);
          this.drawSpreadingArrow(p.riftPoint.x + offset, p.riftPoint.y, 1);
        }
      }
    }
  }

  private drawSpreadingArrow(x: number, y: number, dir: -1 | 1): void {
    this.riftGraphics.lineStyle(2.5, 0xf2c96b, 0.95);
    this.riftGraphics.beginPath();
    this.riftGraphics.moveTo(x - dir * 10, y);
    this.riftGraphics.lineTo(x + dir * 10, y);
    this.riftGraphics.lineTo(x + dir * 4, y - 5);
    this.riftGraphics.moveTo(x + dir * 10, y);
    this.riftGraphics.lineTo(x + dir * 4, y + 5);
    this.riftGraphics.strokePath();
  }

  private drawBathymetricProfileStrip(): void {
    this.clearProfileStrip();
    if (this.phase !== 'sonar' || this.sonarStations.length === 0) return;

    const stripW = Math.min(520, this.layout.w - 36);
    const stripH = 88;
    const x0 = (this.layout.w - stripW) * 0.5;
    const y0 = this.layout.mapBottom - stripH - 6;

    // Parchment drafting strip backing
    this.profileStripGraphics.fillStyle(0xf6eedc, 0.95);
    this.profileStripGraphics.fillRoundedRect(x0, y0, stripW, stripH, 8);
    this.profileStripGraphics.lineStyle(2, 0x2c1d11, 0.95);
    this.profileStripGraphics.strokeRoundedRect(x0, y0, stripW, stripH, 8);

    // Subtle sonar graph paper grid
    this.profileStripGraphics.lineStyle(1, 0x2d5f88, 0.18);
    for (let i = 1; i < 4; i++) {
      const gy = y0 + (stripH / 4) * i;
      this.profileStripGraphics.lineBetween(x0 + 8, gy, x0 + stripW - 8, gy);
    }

    const plotLeft = x0 + 22;
    const plotRight = x0 + stripW - 22;
    const plotTop = y0 + 22;
    const plotBottom = y0 + stripH - 12;

    // Draw ocean-floor cross-section curve for sounded stations
    const soundedPts: Array<{ x: number; y: number; isCenter: boolean }> = [];
    const n = this.sonarStations.length;
    for (let i = 0; i < n; i++) {
      const st = this.sonarStations[i];
      if (!st.sounded) continue;
      const px = Phaser.Math.Linear(plotLeft, plotRight, i / (n - 1));
      const py = Phaser.Math.Linear(plotTop, plotBottom, st.depth);
      soundedPts.push({ x: px, y: py, isCenter: i === Math.floor(n / 2) });
    }

    if (soundedPts.length >= 2) {
      // Shaded seabed fill
      this.profileStripGraphics.fillStyle(0x1a3758, 0.25);
      this.profileStripGraphics.beginPath();
      this.profileStripGraphics.moveTo(soundedPts[0].x, plotBottom);
      for (const pt of soundedPts) {
        this.profileStripGraphics.lineTo(pt.x, pt.y);
      }
      this.profileStripGraphics.lineTo(soundedPts[soundedPts.length - 1].x, plotBottom);
      this.profileStripGraphics.closePath();
      this.profileStripGraphics.fillPath();

      // Sepia hand-drafted profile line
      this.profileStripGraphics.lineStyle(2.5, 0x2c1d11, 1);
      this.profileStripGraphics.beginPath();
      soundedPts.forEach((pt, idx) => {
        if (idx === 0) this.profileStripGraphics.moveTo(pt.x, pt.y);
        else this.profileStripGraphics.lineTo(pt.x, pt.y);
      });
      this.profileStripGraphics.strokePath();
    }

    for (const pt of soundedPts) {
      this.profileStripGraphics.fillStyle(pt.isCenter ? 0xb8372c : 0x2d5f88, 1);
      this.profileStripGraphics.fillCircle(pt.x, pt.y, pt.isCenter ? 4.5 : 3);
    }

    const transect = SONAR_TRANSECTS[this.sonarCompleted];
    const titleTxt = this.add
      .text(x0 + 12, y0 + 5, `SONAR CROSS-SECTION · ${transect?.label ?? 'MID-ATLANTIC RIDGE'}`, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#162c46',
      })
      .setDepth(25);
    const depthTxt = this.add
      .text(x0 + stripW - 12, y0 + 5, 'DEPTH: 0m – 4,500m', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '10px',
        color: '#5a4330',
      })
      .setOrigin(1, 0)
      .setDepth(25);

    this.profileStripLabels.push(titleTxt, depthTxt);
  }

  private clearProfileStrip(): void {
    this.profileStripGraphics.clear();
    for (const lbl of this.profileStripLabels) {
      lbl.destroy();
    }
    this.profileStripLabels = [];
  }

  // ---------- Particles & Floating Banners ----------

  private spawnInkSplash(x: number, y: number, color: number): void {
    for (let i = 0; i < 16; i++) {
      const ang = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.4;
      const spd = 35 + Math.random() * 85;
      this.inkParticles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.35,
        radius: 2.5 + Math.random() * 4.5,
        color,
      });
    }
  }

  private spawnMagmaBurst(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      this.magmaParticles.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * 55,
        vy: -25 - Math.random() * 55,
        life: 0,
        maxLife: 0.6 + Math.random() * 0.55,
        radius: 2.5 + Math.random() * 3.5,
      });
    }
  }

  private updateParticles(dt: number): void {
    this.particleGraphics.clear();

    for (let i = this.inkParticles.length - 1; i >= 0; i--) {
      const p = this.inkParticles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.inkParticles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      const alpha = 1 - p.life / p.maxLife;
      this.particleGraphics.fillStyle(p.color, alpha * 0.88);
      this.particleGraphics.fillCircle(p.x, p.y, p.radius);
    }

    for (let i = this.magmaParticles.length - 1; i >= 0; i--) {
      const p = this.magmaParticles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.magmaParticles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const alpha = 1 - p.life / p.maxLife;
      this.particleGraphics.fillStyle(p.life < p.maxLife * 0.45 ? 0xffc857 : 0xe8482c, alpha);
      this.particleGraphics.fillCircle(p.x, p.y, p.radius);
    }
  }

  private showFloatingBanner(x: number, y: number, text: string, bgHex: number): void {
    const container = this.add.container(x, y).setDepth(35);
    const label = this.add
      .text(0, 0, text, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#fdf6e6',
      })
      .setOrigin(0.5, 0.5);
    const padX = 12;
    const padY = 6;
    const bg = this.add
      .rectangle(0, 0, label.width + padX * 2, label.height + padY * 2, bgHex, 0.94)
      .setStrokeStyle(1.5, 0xf2c96b, 0.9);
    container.add([bg, label]);
    this.floatingBanners.push(container);

    this.tweens.add({
      targets: container,
      y: y - 34,
      alpha: 0,
      duration: 1350,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        const idx = this.floatingBanners.indexOf(container);
        if (idx >= 0) this.floatingBanners.splice(idx, 1);
        container.destroy();
      },
    });
  }

  // ---------- Cleanup Helpers ----------

  private clearPhase1Objects(): void {
    for (const node of this.clueNodes) {
      node.sourceContainer.destroy();
      node.targetContainer.destroy();
    }
    this.clueNodes = [];
    this.draggingClue = null;
    this.selectedClue = null;
    if (this.activeObjection) {
      this.activeObjection.container.destroy();
      this.activeObjection = null;
    }
    this.bridgeGraphics.clear();
    this.washGraphics.clear();
    this.dragGraphics.clear();
  }

  private clearSonarStations(): void {
    this.sonarContainer.removeAll(true);
    this.sonarStations = [];
  }

  private clearDynamicEntities(): void {
    this.clearPhase1Objects();
    this.clearSonarStations();
    this.clearProfileStrip();
    this.riftGraphics.clear();
    for (const b of this.floatingBanners) {
      b.destroy();
    }
    this.floatingBanners = [];
  }

  // ---------- Responsive Layout ----------

  private layoutScene(width: number, height: number): void {
    this.layout.w = Math.max(320, width);
    this.layout.h = Math.max(320, height);

    const isCompactH = height < 460;
    const isNarrow = width < 640;

    this.layout.mapTop = isCompactH ? 52 : 90;
    this.layout.mapBottom = height - (isCompactH ? 76 : 112);
    this.layout.mapLeft = isNarrow ? 14 : 36;
    this.layout.mapRight = width - (isNarrow ? 14 : 36);

    // Cover-scale ocean chart background cleanly
    const bgScale = Math.max(width / 2048, height / 1024);
    this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(bgScale);

    // Draw subtle latitude/longitude drafting grid overlay
    this.gridGraphics.clear();
    this.gridGraphics.lineStyle(1, 0xf6eedc, 0.11);
    const cols = isNarrow ? 5 : 8;
    const rows = isCompactH ? 4 : 6;
    for (let c = 1; c < cols; c++) {
      const gx = (width / cols) * c;
      this.gridGraphics.lineBetween(gx, 0, gx, height);
    }
    for (let r = 1; r < rows; r++) {
      const gy = (height / rows) * r;
      this.gridGraphics.lineBetween(0, gy, width, gy);
    }

    // Position Compass Rose in bottom-right clear of mentor bar
    const compassSize = isCompactH ? 62 : isNarrow ? 68 : 96;
    this.compassRose
      .setDisplaySize(compassSize, compassSize)
      .setPosition(width - compassSize * 0.65 - 12, this.layout.mapBottom - compassSize * 0.35);

    this.positionContinentsAndClues();

    if (this.phase === 'sonar' && this.sonarStations.length > 0) {
      // Reflow current sonar strip cleanly on resize
      const savedSounded = this.sonarStations.map((s) => s.sounded);
      this.spawnCurrentSonarTransect();
      savedSounded.forEach((wasSounded, idx) => {
        if (wasSounded && this.sonarStations[idx]) {
          this.sonarStations[idx].sounded = true;
          const isCenter = idx === Math.floor(this.sonarStations.length / 2);
          this.sonarStations[idx].dot.setFillStyle(isCenter ? 0xff7847 : 0x45c7b8, 1);
        }
      });
      this.drawBathymetricProfileStrip();
    }
  }

  private positionContinentsAndClues(): void {
    const availW = this.layout.mapRight - this.layout.mapLeft;
    const availH = Math.max(180, this.layout.mapBottom - this.layout.mapTop);
    const centerY = (this.layout.mapTop + this.layout.mapBottom) * 0.5 - (this.phase === 'sonar' ? 26 : 0);

    // Compute continent scale so both fit cleanly with an Atlantic corridor between them
    const maxScaleH = (availH * 0.84) / 512;
    const maxScaleW = (availW * 0.36) / 420;
    const scale = Phaser.Math.Clamp(Math.min(maxScaleH, maxScaleW), 0.26, 0.88);
    this.layout.continentScale = scale;

    const centerX = this.layout.w * 0.5;
    const baseHalfGap = Math.max(availW * 0.25, 190 * scale + 36);
    const closedHalfGap = 152 * scale;
    const spreadBonus = this.layout.sonarSpread * Math.min(48, availW * 0.05);
    const halfGap = Phaser.Math.Linear(baseHalfGap, closedHalfGap, this.layout.driftProgress) + spreadBonus;

    this.layout.saX = centerX - halfGap;
    this.layout.saY = centerY + 10 * scale;
    this.layout.afX = centerX + halfGap;
    this.layout.afY = centerY - 12 * scale;

    this.southAmerica.setPosition(this.layout.saX, this.layout.saY).setScale(scale);
    this.africa.setPosition(this.layout.afX, this.layout.afY).setScale(scale);

    const labelOffsetY = 262 * scale;
    this.saLabel.setPosition(this.layout.saX - 18 * scale, Math.min(this.layout.mapBottom - 10, this.layout.saY + labelOffsetY));
    this.afLabel.setPosition(this.layout.afX + 20 * scale, Math.min(this.layout.mapBottom - 10, this.layout.afY + labelOffsetY));

    const badgeScale = Phaser.Math.Clamp(scale * 1.15, 0.62, 1.0);
    for (const node of this.clueNodes) {
      node.sourcePos.x = this.layout.saX + node.def.saAnchor.nx * 512 * scale;
      node.sourcePos.y = this.layout.saY + node.def.saAnchor.ny * 512 * scale;
      node.targetPos.x = this.layout.afX + node.def.afAnchor.nx * 512 * scale;
      node.targetPos.y = this.layout.afY + node.def.afAnchor.ny * 512 * scale;

      node.sourceContainer.setPosition(node.sourcePos.x, node.sourcePos.y).setScale(badgeScale);
      node.targetContainer.setPosition(node.targetPos.x, node.targetPos.y).setScale(badgeScale);
    }
  }
}
