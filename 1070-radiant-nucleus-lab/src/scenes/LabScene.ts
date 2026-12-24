import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import {
  ConceptId,
  GameScreen,
  Stage1State,
  Stage2State,
  Stage3State,
  StageId,
} from '../types';
import { PATIENT_CASES } from '../data/education';
import { LabAudio } from '../audio/sfx';

interface AlphaParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: 'toFoil' | 'afterFoil';
  outcome: 'straight' | 'deflect' | 'bounce';
  trail: { x: number; y: number }[];
  alive: boolean;
}

interface ScintillationDot {
  angle: number;
  alpha: number;
  color: number;
  radius: number;
}

interface LabBubble {
  x: number;
  y: number;
  vy: number;
  r: number;
  alpha: number;
}

interface PrecipitateFlake {
  x: number;
  y: number;
  vy: number;
  vx: number;
  r: number;
}

interface AmbientMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
}

export interface LabEvents {
  ready: () => void;
  stateChanged: () => void;
  concept: (id: ConceptId) => void;
  toast: (msg: string) => void;
  stageComplete: (stage: StageId) => void;
  openDeduction: () => void;
  allComplete: () => void;
}

export class LabScene extends Phaser.Scene {
  public bus = new EventEmitter<LabEvents>();
  public audio!: LabAudio;

  public screen: GameScreen = 'title';
  public stage: StageId = 1;
  public score = 0;
  public lives = 3;
  public unlockedStage: StageId = 1;
  public completedStages = new Set<StageId>();
  public seenConcepts = new Set<ConceptId>();

  public s1!: Stage1State;
  public s2!: Stage2State;
  public s3!: Stage3State;

  // Visual layers
  private bgImage!: Phaser.GameObjects.Image;
  private bgTint!: Phaser.GameObjects.Rectangle;
  private ambientGfx!: Phaser.GameObjects.Graphics;
  private stageGfx!: Phaser.GameObjects.Graphics;
  private overlayGfx!: Phaser.GameObjects.Graphics;

  // Title props
  private titleVial!: Phaser.GameObjects.Image;
  private titleOre!: Phaser.GameObjects.Image;

  // Stage 1 sprites
  private oreSprites: Phaser.GameObjects.Image[] = [];
  private bariumSprite!: Phaser.GameObjects.Image;
  private radiumVialSprite!: Phaser.GameObjects.Image;
  private leadBadgeSprite!: Phaser.GameObjects.Image;

  // Stage 2 sprites
  private emitterSprite!: Phaser.GameObjects.Image;

  // Stage 3 sprites
  private ambulanceSprite!: Phaser.GameObjects.Image;

  // In-world apparatus labels
  private leadLabel!: Phaser.GameObjects.Text;
  private zoomLabel!: Phaser.GameObjects.Text;

  // Layout geometry (computed in layout())
  private viewW = 1280;
  private viewH = 720;
  private flaskCenter = { x: 640, y: 390, r: 95 };
  private ringCenter = { x: 640, y: 360, r: 160 };
  private zoomCenter = { x: 960, y: 270, r: 68 };
  private plateRect = { x: 440, y: 170, w: 400, h: 320 };

  // Dynamic simulation arrays
  private motes: AmbientMote[] = [];
  private bubbles: LabBubble[] = [];
  private flakes: PrecipitateFlake[] = [];
  private alphaParticles: AlphaParticle[] = [];
  private scintDots: ScintillationDot[] = [];
  private zoomRays: { progress: number; outcome: 'straight' | 'deflect' | 'bounce'; dir: number }[] = [];
  private bounceFlash = 0;
  private xrayFlash = 0;
  private clickMarker: { x: number; y: number; ok: boolean; alpha: number } | null = null;
  private beamAccum = 0;
  private geigerAccum = 0;
  private elapsed = 0;
  private pointerDownInCanvas = false;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'LabScene' });
  }

  init(): void {
    this.resetStage1State();
    this.resetStage2State();
    this.resetStage3State();
    this.motes = [];
    this.bubbles = [];
    this.flakes = [];
    this.alphaParticles = [];
    this.scintDots = [];
    this.zoomRays = [];
    this.bounceFlash = 0;
    this.xrayFlash = 0;
    this.clickMarker = null;
    this.beamAccum = 0;
    this.geigerAccum = 0;
    this.elapsed = 0;
    this.pointerDownInCanvas = false;
  }

  resetStage1State(): void {
    this.s1 = {
      step: 1,
      oreAdded: 0,
      dissolveProgress: 0,
      settleProgress: 0,
      bariumAdded: false,
      bariumProgress: 0,
      crystalCycle: 0,
      crystalPhase: 'heat',
      purity: 0,
      radiation: 8,
      leadGear: false,
      maxRadiation: 8,
      completed: false,
    };
  }

  resetStage2State(): void {
    this.s2 = {
      straight: 0,
      deflected: 0,
      bounceBacks: 0,
      continuousBeam: false,
      deductionUnlocked: false,
      completed: false,
    };
  }

  resetStage3State(): void {
    this.s3 = {
      activePatient: 0,
      voltageKv: 40,
      scannedQuality: 'none',
      locatedInjury: false,
      treated: PATIENT_CASES.map(() => false),
      overexposures: 0,
      completed: false,
    };
  }

  preload(): void {
    this.load.image('lab_backdrop', 'assets/backgrounds/lab_backdrop.png');
    this.load.image('pitchblende_ore', 'assets/sprites/pitchblende_ore.png');
    this.load.image('radium_vial', 'assets/sprites/radium_vial.png');
    this.load.image('barium_jar', 'assets/sprites/barium_jar.png');
    this.load.image('lead_apron', 'assets/sprites/lead_apron.png');
    this.load.image('alpha_emitter', 'assets/sprites/alpha_emitter.png');
    this.load.image('xray_ambulance', 'assets/sprites/xray_ambulance.png');
  }

  create(): void {
    this.viewW = this.scale.width;
    this.viewH = this.scale.height;

    // Background image + atmospheric slate vignette
    this.bgImage = this.add.image(this.viewW / 2, this.viewH / 2, 'lab_backdrop').setDepth(0);
    this.bgTint = this.add
      .rectangle(this.viewW / 2, this.viewH / 2, this.viewW, this.viewH, 0x07101f, 0.42)
      .setDepth(1);

    this.ambientGfx = this.add.graphics().setDepth(2);
    this.stageGfx = this.add.graphics().setDepth(4);
    this.overlayGfx = this.add.graphics().setDepth(10);

    // Seed ambient glowing emerald motes
    for (let i = 0; i < 28; i++) {
      this.motes.push({
        x: Math.random() * this.viewW,
        y: Math.random() * this.viewH,
        vx: (Math.random() - 0.5) * 14,
        vy: -8 - Math.random() * 14,
        r: 1.5 + Math.random() * 2.5,
        alpha: 0.15 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Title showcase props
    this.titleOre = this.add.image(0, 0, 'pitchblende_ore').setDepth(5);
    this.titleVial = this.add.image(0, 0, 'radium_vial').setDepth(5);

    // Stage 1 interactive sprites
    this.oreSprites = [];
    for (let i = 0; i < 3; i++) {
      const ore = this.add
        .image(0, 0, 'pitchblende_ore')
        .setDepth(7)
        .setInteractive({ useHandCursor: true, draggable: true });
      ore.setData('oreIndex', i);
      ore.on('pointerdown', () => {
        if (this.screen !== 'playing' || this.stage !== 1 || this.s1.step !== 1) return;
        this.audio?.unlockAndStartBgm();
        this.addOreChunk(i);
      });
      this.oreSprites.push(ore);
    }

    this.bariumSprite = this.add
      .image(0, 0, 'barium_jar')
      .setDepth(7)
      .setInteractive({ useHandCursor: true });
    this.bariumSprite.on('pointerdown', () => {
      if (this.screen !== 'playing' || this.stage !== 1 || this.s1.step !== 3) return;
      this.audio?.unlockAndStartBgm();
      this.triggerStage1Action();
    });

    this.radiumVialSprite = this.add.image(0, 0, 'radium_vial').setDepth(7);
    this.leadBadgeSprite = this.add
      .image(0, 0, 'lead_apron')
      .setDepth(7)
      .setInteractive({ useHandCursor: true });
    this.leadBadgeSprite.on('pointerdown', () => {
      if (this.screen !== 'playing' || this.stage !== 1) return;
      this.audio?.unlockAndStartBgm();
      this.toggleLeadGear();
    });

    // Stage 2 emitter sprite
    this.emitterSprite = this.add
      .image(0, 0, 'alpha_emitter')
      .setDepth(7)
      .setInteractive({ useHandCursor: true });
    this.emitterSprite.on('pointerdown', () => {
      if (this.screen !== 'playing' || this.stage !== 2) return;
      this.audio?.unlockAndStartBgm();
      this.fireAlphaBurst(6);
    });

    // Stage 3 ambulance sprite
    this.ambulanceSprite = this.add.image(0, 0, 'xray_ambulance').setDepth(6);

    // Crisp diegetic apparatus labels
    const labelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '13px',
      color: '#fde68a',
      backgroundColor: 'rgba(9,16,30,0.78)',
      padding: { x: 8, y: 3 },
    };
    this.leadLabel = this.add.text(0, 0, 'LEAD GEAR', labelStyle).setOrigin(0.5, 0).setDepth(8);
    this.zoomLabel = this.add.text(0, 0, 'ATOMIC ZOOM', labelStyle).setOrigin(0.5, 0).setDepth(8);

    // Canvas pointer handling for Stage 2 firing & Stage 3 X-ray plate clicking
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing') return;
      this.audio?.unlockAndStartBgm();
      this.pointerDownInCanvas = true;

      if (this.stage === 2) {
        const distToRing = Phaser.Math.Distance.Between(
          pointer.x,
          pointer.y,
          this.ringCenter.x,
          this.ringCenter.y
        );
        if (distToRing <= this.ringCenter.r + 36) {
          this.fireAlphaBurst(5);
        }
      } else if (this.stage === 3) {
        this.handleXrayPlateTap(pointer.x, pointer.y);
      }
    });

    this.input.on('pointerup', () => {
      this.pointerDownInCanvas = false;
    });

    // Responsive resize listener with shutdown cleanup
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    this.layout(this.viewW, this.viewH);
    this.syncSpriteVisibility();
    this.bus.emit('ready');
  }

  public layout(w: number, h: number): void {
    this.viewW = Math.max(320, w);
    this.viewH = Math.max(320, h);
    const portrait = this.viewH > this.viewW * 1.05;
    const minDim = Math.min(this.viewW, this.viewH);

    // Cover-fit background
    const bgScale = Math.max(this.viewW / 2048, this.viewH / 1024);
    this.bgImage.setPosition(this.viewW / 2, this.viewH / 2).setScale(bgScale);
    this.bgTint.setPosition(this.viewW / 2, this.viewH / 2).setSize(this.viewW, this.viewH);

    // Title showcase props
    const titleScale = Phaser.Math.Clamp(minDim / 700, 0.45, 0.95);
    this.titleOre.setPosition(this.viewW * 0.16, this.viewH * 0.72).setScale(titleScale * 0.85);
    this.titleVial.setPosition(this.viewW * 0.84, this.viewH * 0.7).setScale(titleScale * 1.05);

    // Stage 1 layout (flask centered between top objective and bottom dock)
    const centerY = portrait ? this.viewH * 0.48 : this.viewH * 0.51;
    const flaskR = Phaser.Math.Clamp(minDim * (portrait ? 0.18 : 0.16), 54, 108);
    this.flaskCenter = { x: this.viewW * 0.5, y: centerY, r: flaskR };

    const oreScale = Phaser.Math.Clamp(flaskR / 260, 0.24, 0.42);
    const oreSpacing = flaskR * 0.95;
    const oreY = portrait ? centerY + flaskR * 1.55 : centerY + flaskR * 0.35;
    const oreBaseX = portrait ? this.viewW * 0.5 - oreSpacing : this.viewW * 0.5 - flaskR * 2.35;
    this.oreSprites.forEach((ore, i) => {
      if (portrait) {
        ore.setPosition(oreBaseX + i * oreSpacing, oreY).setScale(oreScale);
      } else {
        ore.setPosition(oreBaseX, centerY - flaskR * 0.75 + i * (flaskR * 0.82)).setScale(oreScale);
      }
    });

    const propScale = Phaser.Math.Clamp(flaskR / 170, 0.32, 0.62);
    this.bariumSprite
      .setPosition(
        portrait ? this.viewW * 0.22 : this.viewW * 0.5 - flaskR * 2.25,
        portrait ? centerY + flaskR * 1.35 : centerY
      )
      .setScale(propScale);

    this.radiumVialSprite
      .setPosition(
        portrait ? this.viewW * 0.78 : this.viewW * 0.5 + flaskR * 2.25,
        portrait ? centerY + flaskR * 1.35 : centerY
      )
      .setScale(propScale * 1.05);

    this.leadBadgeSprite
      .setPosition(
        portrait ? this.viewW * 0.82 : this.viewW * 0.5 + flaskR * 2.25,
        portrait ? centerY - flaskR * 1.25 : centerY - flaskR * 0.1
      )
      .setScale(propScale * 0.72);

    // Stage 2 layout (Alpha Emitter -> Circular Fluorescent Screen + Gold Foil + Atomic Zoom Lens)
    const ringR = Phaser.Math.Clamp(minDim * (portrait ? 0.28 : 0.25), 86, 175);
    const ringX = portrait ? this.viewW * 0.56 : this.viewW * 0.5;
    const ringY = portrait ? this.viewH * 0.44 : this.viewH * 0.49;
    this.ringCenter = { x: ringX, y: ringY, r: ringR };

    const emitterScale = Phaser.Math.Clamp(ringR / 250, 0.36, 0.72);
    this.emitterSprite
      .setPosition(ringX - ringR - (portrait ? 54 : 88) * (emitterScale / 0.55), ringY)
      .setScale(emitterScale);

    const zoomR = Phaser.Math.Clamp(ringR * 0.44, 42, 74);
    this.zoomCenter = portrait
      ? { x: this.viewW * 0.5, y: ringY + ringR + zoomR + 18, r: zoomR }
      : { x: Math.min(this.viewW - zoomR - 24, ringX + ringR + zoomR + 36), y: ringY, r: zoomR };

    // Stage 3 layout (X-Ray Radiograph Lightbox + Mobile Ambulance)
    const plateW = portrait
      ? Math.min(this.viewW * 0.84, 340)
      : Math.min(this.viewW * 0.46, 460);
    const plateH = portrait
      ? Math.min(this.viewH * 0.38, 300)
      : Math.min(this.viewH * 0.52, 330);
    const plateX = portrait ? (this.viewW - plateW) / 2 : this.viewW * 0.56 - plateW / 2;
    const plateY = portrait ? this.viewH * 0.25 : this.viewH * 0.5 - plateH / 2 - 12;
    this.plateRect = { x: plateX, y: plateY, w: plateW, h: plateH };

    const ambScale = Phaser.Math.Clamp(minDim / 780, 0.35, 0.68);
    if (portrait) {
      this.ambulanceSprite
        .setPosition(this.viewW * 0.5, plateY + plateH + 64)
        .setScale(ambScale * 0.85);
    } else {
      this.ambulanceSprite
        .setPosition(Math.max(120, plateX - 150 * ambScale / 0.5), plateY + plateH * 0.58)
        .setScale(ambScale);
    }
    this.leadLabel.setPosition(
      this.leadBadgeSprite.x,
      this.leadBadgeSprite.y + this.leadBadgeSprite.displayHeight * 0.5 + 6
    );
    this.zoomLabel.setPosition(this.zoomCenter.x, this.zoomCenter.y + this.zoomCenter.r + 8);
  }

  public startGame(targetStage: StageId = 1, triggerIntroConcept = true): void {
    this.screen = 'playing';
    this.setStage(targetStage, triggerIntroConcept);
  }

  public setStage(stage: StageId, triggerIntroConcept = true): void {
    this.stage = stage;
    this.s2.continuousBeam = false;
    this.clickMarker = null;
    this.syncSpriteVisibility();
    this.bus.emit('stateChanged');

    if (triggerIntroConcept) {
      if (stage === 1) this.maybeEmitConcept('dissolve');
      if (stage === 2) this.maybeEmitConcept('alpha_scattering');
      if (stage === 3) this.maybeEmitConcept('xray_triage');
    }
  }

  public maybeEmitConcept(id: ConceptId): void {
    if (this.seenConcepts.has(id)) return;
    this.seenConcepts.add(id);
    this.bus.emit('concept', id);
  }

  public syncSpriteVisibility(): void {
    const isTitle = this.screen === 'title';
    const isS1 = this.screen === 'playing' && this.stage === 1;
    const isS2 = this.screen === 'playing' && this.stage === 2;
    const isS3 = this.screen === 'playing' && this.stage === 3;

    this.titleOre.setVisible(isTitle);
    this.titleVial.setVisible(isTitle);

    this.oreSprites.forEach((ore, idx) => {
      ore.setVisible(isS1 && this.s1.step === 1 && idx >= this.s1.oreAdded);
    });
    this.bariumSprite.setVisible(isS1 && this.s1.step === 3 && !this.s1.bariumAdded);
    this.radiumVialSprite.setVisible(isS1 && this.s1.step === 4);
    this.leadBadgeSprite.setVisible(isS1 && this.s1.step !== 4);
    this.leadBadgeSprite.setAlpha(this.s1.leadGear ? 1 : 0.42);
    this.leadLabel.setVisible(isS1 && this.s1.step !== 4);

    this.emitterSprite.setVisible(isS2);
    this.zoomLabel.setVisible(isS2);
    this.ambulanceSprite.setVisible(isS3);
  }

  // ==================== STAGE 1 ACTIONS ====================

  public toggleLeadGear(): void {
    this.s1.leadGear = !this.s1.leadGear;
    this.audio?.playUiClick();
    this.syncSpriteVisibility();
    this.bus.emit(
      'toast',
      this.s1.leadGear
        ? 'Lead-lined apron & gauntlets equipped! Radiation exposure reduced by 75%.'
        : 'Lead gear removed. Watch your Radiation Safety Meter!'
    );
    this.bus.emit('stateChanged');
  }

  public addOreChunk(index?: number): void {
    if (this.s1.step !== 1 || this.s1.oreAdded >= 3) return;
    if (index !== undefined && index < this.s1.oreAdded) return;
    this.s1.oreAdded = Math.min(3, this.s1.oreAdded + 1);
    this.score += 35;
    this.addRadiation(this.s1.leadGear ? 3 : 11);
    this.audio?.playGlassClink();
    this.audio?.playBubbleFizz();
    this.spawnBubbles(8);
    this.syncSpriteVisibility();
    if (this.s1.oreAdded === 3) {
      this.bus.emit('toast', 'All 3 pitchblende chunks added! Now Stir & Heat to dissolve.');
    }
    this.bus.emit('stateChanged');
  }

  public triggerStage1Action(): void {
    if (this.screen !== 'playing' || this.stage !== 1) return;

    if (this.s1.step === 1) {
      if (this.s1.oreAdded < 3) {
        this.addOreChunk();
        return;
      }
      // Stir & Heat to dissolve
      this.s1.dissolveProgress = Math.min(100, this.s1.dissolveProgress + 34);
      this.addRadiation(this.s1.leadGear ? 2 : 8);
      this.audio?.playBubbleFizz();
      this.spawnBubbles(10);
      if (this.s1.dissolveProgress >= 100) {
        this.score += 100;
        this.s1.step = 2;
        this.audio?.playCrystalChime(0);
        this.syncSpriteVisibility();
        this.bus.emit('toast', 'Pitchblende dissolved! Ready to settle heavy mineral residue.');
        this.maybeEmitConcept('settle');
      }
      this.bus.emit('stateChanged');
      return;
    }

    if (this.s1.step === 2) {
      this.s1.settleProgress = Math.min(100, this.s1.settleProgress + 34);
      this.addRadiation(this.s1.leadGear ? 2 : 7);
      this.audio?.playFilterWhoosh();
      if (this.s1.settleProgress >= 100) {
        this.score += 110;
        this.s1.step = 3;
        this.audio?.playCrystalChime(1);
        this.syncSpriteVisibility();
        this.bus.emit('toast', 'Heavy waste filtered out! Add Barium Chloride (BaCl2) next.');
        this.maybeEmitConcept('barium');
      }
      this.bus.emit('stateChanged');
      return;
    }

    if (this.s1.step === 3) {
      if (!this.s1.bariumAdded) {
        this.s1.bariumAdded = true;
        this.s1.bariumProgress = 45;
        this.score += 50;
        this.audio?.playGlassClink();
        this.spawnPrecipitate(26);
        this.syncSpriteVisibility();
        this.bus.emit('toast', 'BaCl2 added! Stir gently to co-precipitate the trace radium.');
      } else {
        this.s1.bariumProgress = Math.min(100, this.s1.bariumProgress + 55);
        this.addRadiation(this.s1.leadGear ? 2 : 8);
        this.audio?.playBubbleFizz();
        this.spawnPrecipitate(18);
        if (this.s1.bariumProgress >= 100) {
          this.score += 120;
          this.s1.step = 4;
          this.s1.crystalCycle = 0;
          this.s1.crystalPhase = 'heat';
          this.audio?.playCrystalChime(2);
          this.syncSpriteVisibility();
          this.bus.emit('toast', 'Co-precipitate collected! Perform 3 Heat → Cool crystallization cycles.');
          this.maybeEmitConcept('crystallize');
        }
      }
      this.bus.emit('stateChanged');
      return;
    }

    if (this.s1.step === 4) {
      // Primary button = Heat
      if (this.s1.crystalPhase === 'heat') {
        this.s1.crystalPhase = 'cool';
        this.addRadiation(this.s1.leadGear ? 3 : 10);
        this.audio?.playBubbleFizz();
        this.spawnBubbles(14);
        this.bus.emit('toast', 'Solution heated! Now tap Cool & Crystallize to grow emerald crystals.');
        this.bus.emit('stateChanged');
      }
    }
  }

  public triggerStage1Secondary(): void {
    if (this.screen !== 'playing' || this.stage !== 1 || this.s1.step !== 4) return;
    if (this.s1.crystalPhase !== 'cool') return;

    this.s1.crystalCycle += 1;
    this.s1.purity = this.s1.crystalCycle === 1 ? 38 : this.s1.crystalCycle === 2 ? 74 : 100;
    this.s1.crystalPhase = 'heat';
    this.score += 90;
    this.audio?.playCrystalChime(this.s1.crystalCycle);

    if (this.s1.crystalCycle >= 3) {
      this.s1.completed = true;
      const safetyBonus = this.s1.maxRadiation < 60 ? 150 : 60;
      this.score += safetyBonus;
      this.completedStages.add(1);
      if (this.unlockedStage < 2) this.unlockedStage = 2;
      this.audio?.playDiscoveryChime();
      this.bus.emit('stateChanged');
      this.bus.emit('stageComplete', 1);
      return;
    }

    this.bus.emit(
      'toast',
      `Cycle ${this.s1.crystalCycle}/3 complete! Radium purity reached ${this.s1.purity}%.`
    );
    this.bus.emit('stateChanged');
  }

  private addRadiation(amount: number): void {
    this.s1.radiation = Phaser.Math.Clamp(this.s1.radiation + amount, 0, 100);
    if (this.s1.radiation > this.s1.maxRadiation) {
      this.s1.maxRadiation = this.s1.radiation;
    }
    if (this.s1.radiation >= 75 && !this.s1.leadGear) {
      this.audio?.playWarningBeep();
      this.bus.emit('toast', 'High radiation! Equip Lead Gear to shield yourself.');
    }
  }

  private spawnBubbles(count: number): void {
    for (let i = 0; i < count; i++) {
      this.bubbles.push({
        x: this.flaskCenter.x + (Math.random() - 0.5) * this.flaskCenter.r * 1.1,
        y: this.flaskCenter.y + this.flaskCenter.r * 0.45,
        vy: -38 - Math.random() * 45,
        r: 3 + Math.random() * 4.5,
        alpha: 0.9,
      });
    }
  }

  private spawnPrecipitate(count: number): void {
    for (let i = 0; i < count; i++) {
      this.flakes.push({
        x: this.flaskCenter.x + (Math.random() - 0.5) * this.flaskCenter.r * 1.2,
        y: this.flaskCenter.y - this.flaskCenter.r * 0.35 + Math.random() * 20,
        vy: 28 + Math.random() * 35,
        vx: (Math.random() - 0.5) * 14,
        r: 2.5 + Math.random() * 2.5,
      });
    }
  }

  // ==================== STAGE 2 ACTIONS ====================

  public fireAlphaBurst(count = 10): void {
    if (this.screen !== 'playing' || this.stage !== 2) return;
    for (let i = 0; i < count; i++) {
      this.spawnAlphaParticle(i * 14);
    }
    this.audio?.playAlphaPing();
  }

  public toggleContinuousBeam(): void {
    if (this.screen !== 'playing' || this.stage !== 2) return;
    this.s2.continuousBeam = !this.s2.continuousBeam;
    this.audio?.playUiClick();
    this.bus.emit('stateChanged');
  }

  private spawnAlphaParticle(offsetX = 0): void {
    const startX = this.emitterSprite.x + this.emitterSprite.displayWidth * 0.42 - offsetX;
    const startY = this.ringCenter.y + (Math.random() - 0.5) * 8;
    const totalFired = this.s2.straight + this.s2.deflected + this.s2.bounceBacks + this.alphaParticles.length;

    // Guarantee observable bounce-backs while keeping realistic feel (~85% straight, ~11.5% deflect, ~3.5% bounce)
    let outcome: 'straight' | 'deflect' | 'bounce';
    const roll = Math.random();
    if ((totalFired === 18 || totalFired === 42) && this.s2.bounceBacks < 2) {
      outcome = 'bounce';
    } else if (roll < 0.038) {
      outcome = 'bounce';
    } else if (roll < 0.155) {
      outcome = 'deflect';
    } else {
      outcome = 'straight';
    }

    const speed = 380 + Math.random() * 70;
    this.alphaParticles.push({
      x: startX,
      y: startY,
      vx: speed,
      vy: 0,
      phase: 'toFoil',
      outcome,
      trail: [{ x: startX, y: startY }],
      alive: true,
    });
  }

  public completeStage2Deduction(): void {
    if (this.s2.completed) return;
    this.s2.completed = true;
    this.s2.continuousBeam = false;
    this.score += 300;
    this.completedStages.add(2);
    if (this.unlockedStage < 3) this.unlockedStage = 3;
    this.audio?.playDiscoveryChime();
    this.bus.emit('stateChanged');
    this.bus.emit('stageComplete', 2);
  }

  // ==================== STAGE 3 ACTIONS ====================

  public selectPatient(index: number): void {
    if (index < 0 || index >= PATIENT_CASES.length) return;
    this.s3.activePatient = index;
    this.s3.scannedQuality = 'none';
    this.s3.locatedInjury = false;
    this.clickMarker = null;
    this.audio?.playUiClick();
    this.bus.emit('stateChanged');
  }

  public setXrayVoltage(kv: number): void {
    this.s3.voltageKv = Phaser.Math.Clamp(Math.round(kv), 25, 100);
    // Changing voltage clears previous plate until re-scanned
    if (this.s3.scannedQuality !== 'none' && !this.s3.treated[this.s3.activePatient]) {
      this.s3.scannedQuality = 'none';
      this.s3.locatedInjury = false;
      this.clickMarker = null;
    }
    this.bus.emit('stateChanged');
  }

  public captureXray(): void {
    if (this.screen !== 'playing' || this.stage !== 3) return;
    const p = PATIENT_CASES[this.s3.activePatient];
    this.xrayFlash = 1;
    this.clickMarker = null;
    this.s3.locatedInjury = false;

    if (this.s3.voltageKv < p.minKv) {
      this.s3.scannedQuality = 'under';
      this.audio?.playXrayShutter(false);
      this.bus.emit('toast', `Underexposed (${this.s3.voltageKv} kV). Increase tube voltage to penetrate the bone clearly!`);
    } else if (this.s3.voltageKv > p.maxKv) {
      this.s3.scannedQuality = 'over';
      this.s3.overexposures += 1;
      this.audio?.playXrayShutter(true);
      this.audio?.playWarningBeep();
      this.bus.emit('toast', `Overexposed (${this.s3.voltageKv} kV)! Lower voltage to protect the patient and sharpen detail.`);
    } else {
      this.s3.scannedQuality = 'clear';
      this.score += 60;
      this.audio?.playXrayShutter(false);
      this.audio?.playCrystalChime(1);
      this.bus.emit('toast', `Crisp radiograph! Now tap directly on the ${p.injuryType === 'fracture' ? 'bone fracture' : 'lodged metal fragment'} on the X-ray plate.`);
    }
    this.bus.emit('stateChanged');
  }

  private handleXrayPlateTap(px: number, py: number): void {
    const { x, y, w, h } = this.plateRect;
    if (px < x || px > x + w || py < y || py > y + h) return;

    const p = PATIENT_CASES[this.s3.activePatient];
    if (this.s3.treated[p.id]) return;

    if (this.s3.scannedQuality !== 'clear') {
      this.audio?.playWarningBeep();
      this.bus.emit('toast', 'First adjust voltage (kV) and tap Capture X-Ray for a clear image!');
      return;
    }

    const nx = (px - x) / w;
    const ny = (py - y) / h;
    const dist = Math.hypot(nx - p.targetX, ny - p.targetY);
    if (dist <= p.targetRadius) {
      this.s3.locatedInjury = true;
      this.clickMarker = { x: x + p.targetX * w, y: y + p.targetY * h, ok: true, alpha: 1 };
      this.audio?.playCrystalChime(2);
      this.bus.emit('toast', `Target locked: ${p.injuryLabel}! Tap Confirm & Treat.`);
      this.bus.emit('stateChanged');
    } else {
      this.clickMarker = { x: px, y: py, ok: false, alpha: 1 };
      this.audio?.playWarningBeep();
      this.bus.emit(
        'toast',
        p.injuryType === 'fracture'
          ? 'No break right there—look for the dark jagged crack line across the bone!'
          : 'Not there—look for the bright white metallic speck lodged beside the bones!'
      );
    }
  }

  public confirmTreatPatient(): void {
    if (this.screen !== 'playing' || this.stage !== 3) return;
    const p = PATIENT_CASES[this.s3.activePatient];
    if (!this.s3.locatedInjury || this.s3.treated[p.id]) return;

    this.s3.treated[p.id] = true;
    this.score += 180;
    this.audio?.playDiscoveryChime();
    this.bus.emit('toast', p.treatmentNote);

    const allDone = this.s3.treated.every(Boolean);
    if (allDone) {
      this.s3.completed = true;
      this.completedStages.add(3);
      this.bus.emit('stateChanged');
      this.bus.emit('allComplete');
      return;
    }

    // Auto-advance to next untreated patient
    const nextIdx = this.s3.treated.findIndex((t) => !t);
    if (nextIdx >= 0) {
      this.selectPatient(nextIdx);
    } else {
      this.bus.emit('stateChanged');
    }
  }

  // ==================== UPDATE & RENDER LOOP ====================

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
    this.drawScene();
  }

  public stepSimulation(dt: number): void {
    this.elapsed += dt;

    // Update ambient floating emerald motes
    for (const m of this.motes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.y < -10) {
        m.y = this.viewH + 10;
        m.x = Math.random() * this.viewW;
      }
      if (m.x < -10) m.x = this.viewW + 10;
      if (m.x > this.viewW + 10) m.x = -10;
    }

    // Gentle bobbing on title screen props
    if (this.screen === 'title') {
      this.titleVial.y = this.viewH * 0.7 + Math.sin(this.elapsed * 2.1) * 7;
      this.titleOre.y = this.viewH * 0.72 + Math.cos(this.elapsed * 1.7) * 5;
      return;
    }

    if (this.screen !== 'playing') return;

    // Stage 1 simulation: radiation cooling, bubbles, precipitate, Geiger clicks
    if (this.stage === 1) {
      const decayRate = this.s1.leadGear ? 5.5 : 2.2;
      const baseRad = this.s1.step >= 3 ? 12 : 5;
      if (this.s1.radiation > baseRad) {
        const prev = Math.round(this.s1.radiation);
        this.s1.radiation = Math.max(baseRad, this.s1.radiation - decayRate * dt);
        if (Math.round(this.s1.radiation) !== prev) {
          this.bus.emit('stateChanged');
        }
      }

      // Geiger counter ambient clicks proportional to radiation
      this.geigerAccum += dt;
      const geigerInterval = Phaser.Math.Clamp(1.6 - (this.s1.radiation / 100) * 1.35, 0.22, 1.6);
      if (this.geigerAccum >= geigerInterval) {
        this.geigerAccum = 0;
        this.audio?.playGeigerClick();
      }

      for (let i = this.bubbles.length - 1; i >= 0; i--) {
        const b = this.bubbles[i];
        b.y += b.vy * dt;
        b.alpha -= dt * 0.85;
        if (b.alpha <= 0 || b.y < this.flaskCenter.y - this.flaskCenter.r * 0.9) {
          this.bubbles.splice(i, 1);
        }
      }

      for (let i = this.flakes.length - 1; i >= 0; i--) {
        const f = this.flakes[i];
        f.y += f.vy * dt;
        f.x += f.vx * dt;
        if (f.y > this.flaskCenter.y + this.flaskCenter.r * 0.65) {
          this.flakes.splice(i, 1);
        }
      }
    }

    // Stage 2 simulation: continuous beam, alpha particle flight & scattering
    if (this.stage === 2) {
      if (this.s2.continuousBeam || this.pointerDownInCanvas) {
        this.beamAccum += dt;
        if (this.beamAccum >= 0.085) {
          this.beamAccum = 0;
          this.spawnAlphaParticle(0);
        }
      }

      const cx = this.ringCenter.x;
      const cy = this.ringCenter.y;
      const rr = this.ringCenter.r;
      let statsChanged = false;

      for (let i = this.alphaParticles.length - 1; i >= 0; i--) {
        const p = this.alphaParticles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 9) p.trail.shift();

        // Hit the gold foil at x === cx
        if (p.phase === 'toFoil' && p.x >= cx) {
          p.x = cx;
          p.phase = 'afterFoil';
          const speed = Math.hypot(p.vx, p.vy);
          let angleRad = 0;

          if (p.outcome === 'straight') {
            angleRad = Phaser.Math.DegToRad((Math.random() - 0.5) * 14);
          } else if (p.outcome === 'deflect') {
            const sign = Math.random() < 0.5 ? -1 : 1;
            angleRad = Phaser.Math.DegToRad(sign * (22 + Math.random() * 105));
            this.audio?.playAlphaDeflect();
            this.zoomRays.push({ progress: 0, outcome: 'deflect', dir: sign });
          } else {
            // Bounce back!
            const sign = Math.random() < 0.5 ? -1 : 1;
            angleRad = Phaser.Math.DegToRad(sign * (148 + Math.random() * 26));
            this.bounceFlash = 1;
            this.audio?.playAlphaBounceBack();
            this.zoomRays.push({ progress: 0, outcome: 'bounce', dir: sign });
          }
          p.vx = Math.cos(angleRad) * speed;
          p.vy = Math.sin(angleRad) * speed;

          if (p.outcome === 'straight' && Math.random() < 0.25) {
            this.zoomRays.push({ progress: 0, outcome: 'straight', dir: Math.random() < 0.5 ? -1 : 1 });
          }
        }

        // Check collision with circular fluorescent screen
        if (p.phase === 'afterFoil') {
          const dist = Math.hypot(p.x - cx, p.y - cy);
          if (dist >= rr - 4) {
            const hitAngle = Math.atan2(p.y - cy, p.x - cx);
            const dotColor =
              p.outcome === 'bounce' ? 0xfbbf24 : p.outcome === 'deflect' ? 0x38bdf8 : 0x34d399;
            this.scintDots.push({
              angle: hitAngle,
              alpha: 1,
              color: dotColor,
              radius: p.outcome === 'bounce' ? 7 : 4.5,
            });
            if (this.scintDots.length > 140) this.scintDots.shift();

            if (p.outcome === 'straight') this.s2.straight += 1;
            else if (p.outcome === 'deflect') this.s2.deflected += 1;
            else this.s2.bounceBacks += 1;

            this.score += p.outcome === 'bounce' ? 25 : p.outcome === 'deflect' ? 6 : 2;
            const total = this.s2.straight + this.s2.deflected + this.s2.bounceBacks;
            if (!this.s2.deductionUnlocked && total >= 45 && this.s2.bounceBacks >= 1) {
              this.s2.deductionUnlocked = true;
              this.bus.emit('toast', 'Enough scattering data collected! Tap "Deduce Structure" to share your conclusion.');
            }
            statsChanged = true;
            this.alphaParticles.splice(i, 1);
          }
        }
      }

      if (statsChanged) {
        this.bus.emit('stateChanged');
      }

      // Decay scintillation flashes & zoom rays
      for (const dot of this.scintDots) {
        dot.alpha = Math.max(0.28, dot.alpha - dt * 0.22);
      }
      for (let i = this.zoomRays.length - 1; i >= 0; i--) {
        this.zoomRays[i].progress += dt * 1.4;
        if (this.zoomRays[i].progress >= 1) this.zoomRays.splice(i, 1);
      }
      if (this.bounceFlash > 0) this.bounceFlash = Math.max(0, this.bounceFlash - dt * 2.2);
    }

    // Stage 3 visual decay
    if (this.stage === 3) {
      if (this.xrayFlash > 0) this.xrayFlash = Math.max(0, this.xrayFlash - dt * 2.6);
      if (this.clickMarker && !this.clickMarker.ok) {
        this.clickMarker.alpha = Math.max(0, this.clickMarker.alpha - dt * 1.3);
        if (this.clickMarker.alpha <= 0) this.clickMarker = null;
      }
    }
  }

  private drawScene(): void {
    this.ambientGfx.clear();
    this.stageGfx.clear();
    this.overlayGfx.clear();

    // Draw ambient luminous emerald dust motes
    for (const m of this.motes) {
      const pulse = 0.65 + 0.35 * Math.sin(this.elapsed * 2.5 + m.phase);
      this.ambientGfx.fillStyle(0x34d399, m.alpha * pulse);
      this.ambientGfx.fillCircle(m.x, m.y, m.r);
    }

    if (this.screen === 'title') {
      // Soft glowing halos behind title props
      const glow = 0.16 + 0.06 * Math.sin(this.elapsed * 2.4);
      this.ambientGfx.fillStyle(0x10b981, glow);
      this.ambientGfx.fillCircle(this.titleVial.x, this.titleVial.y, 76);
      this.ambientGfx.fillCircle(this.titleOre.x, this.titleOre.y, 68);
      return;
    }

    if (this.stage === 1) {
      this.drawStage1();
    } else if (this.stage === 2) {
      this.drawStage2();
    } else if (this.stage === 3) {
      this.drawStage3();
    }
  }

  private drawStage1(): void {
    const { x, y, r } = this.flaskCenter;
    const g = this.stageGfx;

    // Luminous emerald aura behind apparatus proportional to step/purity
    const auraStrength = 0.08 + (this.s1.step * 0.05) + (this.s1.purity / 100) * 0.22;
    g.fillStyle(0x10b981, auraStrength);
    g.fillCircle(x, y, r * 1.55);

    // Brass ring stand & Bunsen burner under flask
    g.lineStyle(5, 0xb48a3e, 0.9);
    g.lineBetween(x - r * 1.2, y + r * 1.15, x + r * 1.2, y + r * 1.15);
    g.lineBetween(x - r * 0.95, y + r * 1.15, x - r * 0.95, y - r * 0.65);
    g.lineBetween(x - r * 0.95, y - r * 0.15, x - r * 0.52, y - r * 0.15);

    // Burner flame when heating or dissolving
    const flameActive =
      (this.s1.step === 1 && this.s1.oreAdded > 0) ||
      (this.s1.step === 4 && this.s1.crystalPhase === 'cool');
    if (flameActive) {
      const flicker = Math.sin(this.elapsed * 22) * 5;
      g.fillStyle(0xf59e0b, 0.85);
      g.fillTriangle(x - 16, y + r * 1.12, x + 16, y + r * 1.12, x, y + r * 0.68 + flicker);
      g.fillStyle(0x38bdf8, 0.85);
      g.fillTriangle(x - 8, y + r * 1.12, x + 8, y + r * 1.12, x, y + r * 0.84 + flicker * 0.5);
    }

    // Determine liquid color & fill height by step
    let liquidColor = 0x927834; // warm sulfuric acid
    let liquidAlpha = 0.72;
    let fillRatio = 0.58;

    if (this.s1.step === 1) {
      const t = this.s1.dissolveProgress / 100;
      liquidColor = t > 0.35 ? 0x1b7a5e : 0x7c6a2b;
      fillRatio = 0.5 + this.s1.oreAdded * 0.07;
    } else if (this.s1.step === 2) {
      liquidColor = 0x16a37a;
      fillRatio = 0.68 - (this.s1.settleProgress / 100) * 0.12;
    } else if (this.s1.step === 3) {
      liquidColor = 0x22c58b;
      fillRatio = 0.62;
    } else if (this.s1.step === 4) {
      liquidColor = this.s1.crystalPhase === 'cool' ? 0x34d399 : 0x10b981;
      liquidAlpha = 0.78 + (this.s1.purity / 100) * 0.2;
      fillRatio = 0.64;
    }

    // Round-bottom boiling flask liquid
    g.fillStyle(liquidColor, liquidAlpha);
    g.beginPath();
    const startAng = Math.PI * (0.12 - (fillRatio - 0.5) * 0.55);
    const endAng = Math.PI - startAng;
    g.arc(x, y, r * 0.88, startAng, endAng, false);
    g.closePath();
    g.fillPath();

    // Heavy mineral sludge layer in Step 1/2
    if (this.s1.step === 1 && this.s1.oreAdded > 0) {
      g.fillStyle(0x2b241d, 0.85);
      g.fillEllipse(x, y + r * 0.62, r * 0.95, r * 0.28);
    } else if (this.s1.step === 2) {
      const sludgeFrac = 1 - this.s1.settleProgress / 100;
      if (sludgeFrac > 0.05) {
        g.fillStyle(0x2b241d, 0.9);
        g.fillEllipse(x, y + r * 0.64, r * 0.9 * sludgeFrac, r * 0.26 * sludgeFrac);
      }
      // Waste drain stream
      if (this.s1.settleProgress > 0 && this.s1.settleProgress < 100) {
        g.lineStyle(6, 0x3f3327, 0.9);
        g.lineBetween(x, y + r * 0.88, x, y + r * 1.15);
      }
    }

    // White-emerald barium co-precipitate bed in Step 3
    if (this.s1.step === 3 && this.s1.bariumAdded) {
      const bed = 0.3 + (this.s1.bariumProgress / 100) * 0.7;
      g.fillStyle(0xd1fae5, 0.92);
      g.fillEllipse(x, y + r * 0.64, r * 0.92 * bed, r * 0.26 * bed);
    }

    // Growing emerald crystals in Step 4
    if (this.s1.step === 4 && this.s1.crystalCycle > 0) {
      const crystalCount = this.s1.crystalCycle * 3;
      for (let i = 0; i < crystalCount; i++) {
        const cx = x + ((i - (crystalCount - 1) / 2) * (r * 0.16));
        const ch = 16 + (i % 3) * 8 + this.s1.crystalCycle * 6;
        g.fillStyle(0x6ee7b7, 0.95);
        g.fillTriangle(cx - 7, y + r * 0.72, cx + 7, y + r * 0.72, cx, y + r * 0.72 - ch);
      }
    }

    // Bubbles & precipitate flakes
    for (const b of this.bubbles) {
      g.lineStyle(1.5, 0xa7f3d0, b.alpha);
      g.strokeCircle(b.x, b.y, b.r);
    }
    for (const f of this.flakes) {
      g.fillStyle(0xecfdf5, 0.92);
      g.fillCircle(f.x, f.y, f.r);
    }

    // Crisp vector glass flask outline + neck + specular highlight
    g.lineStyle(3.5, 0xcbd5e1, 0.88);
    g.strokeCircle(x, y, r * 0.92);
    // Flask neck
    g.fillStyle(0x0b1322, 0.65);
    g.fillRect(x - r * 0.22, y - r * 1.38, r * 0.44, r * 0.52);
    g.lineStyle(3.5, 0xcbd5e1, 0.88);
    g.lineBetween(x - r * 0.22, y - r * 1.38, x - r * 0.22, y - r * 0.88);
    g.lineBetween(x + r * 0.22, y - r * 1.38, x + r * 0.22, y - r * 0.88);
    g.strokeRoundedRect(x - r * 0.28, y - r * 1.46, r * 0.56, r * 0.1, 4);

    // Glass sheen arc
    g.lineStyle(2.5, 0xffffff, 0.35);
    g.beginPath();
    g.arc(x, y, r * 0.76, Math.PI * 1.15, Math.PI * 1.45, false);
    g.strokePath();

    // Lead shield glow ring around lead apron icon if equipped
    if (this.leadBadgeSprite.visible && this.s1.leadGear) {
      g.lineStyle(3, 0x34d399, 0.85);
      g.strokeCircle(this.leadBadgeSprite.x, this.leadBadgeSprite.y, 44);
    }

    // Radium vial glow when purity increases in step 4
    if (this.radiumVialSprite.visible) {
      const pGlow = 0.15 + (this.s1.purity / 100) * 0.45;
      g.fillStyle(0x34d399, pGlow);
      g.fillCircle(this.radiumVialSprite.x, this.radiumVialSprite.y, 46 + (this.s1.purity / 100) * 26);
    }
  }

  private drawStage2(): void {
    const { x: cx, y: cy, r: rr } = this.ringCenter;
    const g = this.stageGfx;
    const ov = this.overlayGfx;

    // Dark chamber backing inside circular zinc-sulfide detector screen
    g.fillStyle(0x091224, 0.86);
    g.fillCircle(cx, cy, rr);

    // Outer brass & fluorescent zinc-sulfide ring (with entry slit on left)
    g.lineStyle(12, 0x1e293b, 0.95);
    g.beginPath();
    g.arc(cx, cy, rr, Math.PI * 1.07, Math.PI * 2.93, false);
    g.strokePath();

    g.lineStyle(4, 0x34d399, 0.75);
    g.beginPath();
    g.arc(cx, cy, rr - 5, Math.PI * 1.07, Math.PI * 2.93, false);
    g.strokePath();

    // Degree tick marks around detector ring
    g.lineStyle(1.5, 0x64748b, 0.55);
    for (let deg = 0; deg < 360; deg += 30) {
      if (deg === 180) continue; // entry slit
      const rad = Phaser.Math.DegToRad(deg);
      g.lineBetween(
        cx + Math.cos(rad) * (rr - 14),
        cy + Math.sin(rad) * (rr - 14),
        cx + Math.cos(rad) * (rr - 4),
        cy + Math.sin(rad) * (rr - 4)
      );
    }

    // Subtle collimator beam guide from emitter to gold foil
    const nozzleX = this.emitterSprite.x + this.emitterSprite.displayWidth * 0.42;
    g.lineStyle(2, 0xfbbf24, 0.22);
    g.lineBetween(nozzleX, cy, cx, cy);

    // Ultra-thin glowing Gold Foil sheet in the center!
    const foilH = rr * 0.58;
    g.fillStyle(0xf59e0b, 0.24 + this.bounceFlash * 0.4);
    g.fillRoundedRect(cx - 10, cy - foilH / 2 - 4, 20, foilH + 8, 6);
    g.fillStyle(0xfde68a, 0.96);
    g.fillRect(cx - 2.5, cy - foilH / 2, 5, foilH);
    // Brass foil clamps top & bottom
    g.fillStyle(0xb45309, 1);
    g.fillRect(cx - 8, cy - foilH / 2 - 8, 16, 8);
    g.fillRect(cx - 8, cy + foilH / 2, 16, 8);

    // Bounce-back golden shockwave ring
    if (this.bounceFlash > 0.02) {
      ov.lineStyle(3, 0xfde68a, this.bounceFlash);
      ov.strokeCircle(cx, cy, 12 + (1 - this.bounceFlash) * 44);
    }

    // Scintillation flash dots on fluorescent screen
    for (const dot of this.scintDots) {
      const dx = cx + Math.cos(dot.angle) * (rr - 5);
      const dy = cy + Math.sin(dot.angle) * (rr - 5);
      ov.fillStyle(dot.color, dot.alpha);
      ov.fillCircle(dx, dy, dot.radius);
    }

    // Active alpha particles with luminous amber-gold trails
    for (const p of this.alphaParticles) {
      const color =
        p.phase === 'afterFoil' && p.outcome === 'bounce'
          ? 0xfef08a
          : p.phase === 'afterFoil' && p.outcome === 'deflect'
            ? 0x7dd3fc
            : 0xfbbf24;
      for (let i = 1; i < p.trail.length; i++) {
        const a = (i / p.trail.length) * 0.75;
        ov.lineStyle(2.5, color, a);
        ov.lineBetween(p.trail[i - 1].x, p.trail[i - 1].y, p.trail[i].x, p.trail[i].y);
      }
      ov.fillStyle(0xffffff, 1);
      ov.fillCircle(p.x, p.y, 3.2);
    }

    // Atomic Zoom-In Lens (shows tiny dense gold nuclei surrounded by vast empty space!)
    const { x: zx, y: zy, r: zr } = this.zoomCenter;
    g.fillStyle(0x071120, 0.92);
    g.fillCircle(zx, zy, zr);
    g.lineStyle(3, 0xf5b942, 0.78);
    g.strokeCircle(zx, zy, zr);

    // 3 gold atoms (faint electron cloud + tiny bright gold nucleus)
    const offsets = [
      { ox: 0, oy: -zr * 0.44 },
      { ox: 0, oy: 0 },
      { ox: 0, oy: zr * 0.44 },
    ];
    for (const o of offsets) {
      g.lineStyle(1, 0x34d399, 0.25);
      g.strokeCircle(zx + o.ox, zy + o.oy, zr * 0.21);
      g.fillStyle(0xfbbf24, 0.98);
      g.fillCircle(zx + o.ox, zy + o.oy, 4.5);
    }

    // Mini animated alpha rays inside the atomic zoom lens
    for (const ray of this.zoomRays) {
      const t = ray.progress;
      const startX = zx - zr * 0.85;
      if (ray.outcome === 'straight') {
        const ry = zy + ray.dir * zr * 0.22;
        const rx = Phaser.Math.Linear(startX, zx + zr * 0.85, t);
        ov.fillStyle(0x34d399, 1 - t * 0.5);
        ov.fillCircle(rx, ry, 3);
      } else if (ray.outcome === 'deflect') {
        const half = Math.min(1, t * 2);
        const rx = t < 0.5 ? Phaser.Math.Linear(startX, zx, half) : Phaser.Math.Linear(zx, zx + zr * 0.55, (t - 0.5) * 2);
        const ry = t < 0.5 ? zy + ray.dir * 8 : zy + ray.dir * (8 + (t - 0.5) * 2 * zr * 0.65);
        ov.fillStyle(0x38bdf8, 1 - t * 0.4);
        ov.fillCircle(rx, ry, 3.2);
      } else {
        // Head-on nucleus bounce back!
        const rx = t < 0.5 ? Phaser.Math.Linear(startX, zx - 6, t * 2) : Phaser.Math.Linear(zx - 6, startX, (t - 0.5) * 2);
        const ry = t < 0.5 ? zy : zy + ray.dir * (t - 0.5) * 24;
        ov.fillStyle(0xfef08a, 1);
        ov.fillCircle(rx, ry, 4);
      }
    }
  }

  private drawStage3(): void {
    const { x, y, w, h } = this.plateRect;
    const g = this.stageGfx;
    const ov = this.overlayGfx;
    const patient = PATIENT_CASES[this.s3.activePatient];
    const treated = this.s3.treated[patient.id];
    const q = treated ? 'clear' : this.s3.scannedQuality;

    // Luminous X-Ray Lightbox Frame
    g.fillStyle(0x111c2e, 0.96);
    g.fillRoundedRect(x - 14, y - 14, w + 28, h + 28, 16);
    g.lineStyle(3, treated ? 0x34d399 : 0xf5b942, 0.72);
    g.strokeRoundedRect(x - 14, y - 14, w + 28, h + 28, 16);

    // Radiograph Film Plate Background
    let bgColor = 0x050b14;
    if (q === 'under') bgColor = 0x091320;
    else if (q === 'clear') bgColor = 0x08222e;
    else if (q === 'over') bgColor = 0x528f9b;
    g.fillStyle(bgColor, 1);
    g.fillRoundedRect(x, y, w, h, 8);

    // Subtle film grid lines
    g.lineStyle(1, 0x34d399, q === 'over' ? 0.12 : 0.08);
    for (let gx = x + 32; gx < x + w; gx += 32) {
      g.lineBetween(gx, y, gx, y + h);
    }
    for (let gy = y + 32; gy < y + h; gy += 32) {
      g.lineBetween(x, gy, x + w, gy);
    }

    // Draw Anatomical Radiograph when scanned (or faint silhouette before scan)
    const boneAlpha =
      q === 'none' ? 0.12 : q === 'under' ? 0.25 : q === 'over' ? 0.28 : 0.92;
    const boneColor = q === 'over' ? 0xe0f7fa : 0xb8f3e8;

    // Soft tissue silhouette
    g.fillStyle(0x2dd4bf, q === 'none' ? 0.05 : q === 'over' ? 0.15 : 0.13);
    if (patient.limb === 'forearm') {
      g.fillRoundedRect(x + w * 0.12, y + h * 0.28, w * 0.76, h * 0.44, 34);
      // Radius & Ulna bones
      g.fillStyle(boneColor, boneAlpha);
      g.fillRoundedRect(x + w * 0.15, y + h * 0.37, w * 0.7, h * 0.11, 10);
      g.fillRoundedRect(x + w * 0.15, y + h * 0.54, w * 0.7, h * 0.1, 10);
      // Joint heads
      g.fillCircle(x + w * 0.17, y + h * 0.425, h * 0.075);
      g.fillCircle(x + w * 0.83, y + h * 0.425, h * 0.075);
      g.fillCircle(x + w * 0.17, y + h * 0.59, h * 0.068);
      g.fillCircle(x + w * 0.83, y + h * 0.59, h * 0.068);
    } else if (patient.limb === 'hand') {
      g.fillRoundedRect(x + w * 0.26, y + h * 0.16, w * 0.48, h * 0.7, 36);
      // Palm metacarpals + 4 fingers + thumb
      g.fillStyle(boneColor, boneAlpha);
      for (let f = 0; f < 4; f++) {
        const fx = x + w * (0.36 + f * 0.09);
        g.fillRoundedRect(fx - 7, y + h * 0.2, 14, h * 0.24, 6);
        g.fillRoundedRect(fx - 8, y + h * 0.47, 16, h * 0.26, 7);
      }
      // Thumb
      g.fillRoundedRect(x + w * 0.27, y + h * 0.48, 15, h * 0.22, 6);
      // Wrist carpals
      g.fillRoundedRect(x + w * 0.35, y + h * 0.75, w * 0.3, h * 0.08, 8);
    } else {
      // Lower leg (tibia + fibula)
      g.fillRoundedRect(x + w * 0.28, y + h * 0.08, w * 0.44, h * 0.84, 34);
      g.fillStyle(boneColor, boneAlpha);
      g.fillRoundedRect(x + w * 0.44, y + h * 0.12, w * 0.14, h * 0.76, 12);
      g.fillRoundedRect(x + w * 0.34, y + h * 0.16, w * 0.065, h * 0.7, 8);
      g.fillEllipse(x + w * 0.51, y + h * 0.13, w * 0.2, h * 0.09);
      g.fillEllipse(x + w * 0.51, y + h * 0.87, w * 0.18, h * 0.08);
    }

    // Draw the injury clearly ONLY when scan quality is clear (very faint otherwise)
    const tx = x + patient.targetX * w;
    const ty = y + patient.targetY * h;
    if (q === 'clear') {
      if (patient.injuryType === 'fracture') {
        // Crisp dark jagged fracture line across the bone
        ov.lineStyle(4, 0x05131c, 0.98);
        ov.beginPath();
        ov.moveTo(tx - 16, ty - 14);
        ov.lineTo(tx - 3, ty - 2);
        ov.lineTo(tx + 5, ty + 4);
        ov.lineTo(tx + 18, ty + 16);
        ov.strokePath();
      } else {
        // Dense white-gold metallic shrapnel fragment
        ov.fillStyle(0xffffff, 1);
        ov.fillTriangle(tx - 9, ty + 6, tx + 10, ty + 2, tx - 1, ty - 10);
        ov.lineStyle(2, 0xfde68a, 0.9);
        ov.strokeTriangle(tx - 9, ty + 6, tx + 10, ty + 2, tx - 1, ty - 10);
      }
    }

    // Overexposure blinding glare wash
    if (q === 'over') {
      ov.fillStyle(0xdff9ff, 0.45);
      ov.fillRoundedRect(x, y, w, h, 8);
    }

    // Diagnostic click reticle
    if (this.clickMarker) {
      const col = this.clickMarker.ok ? 0x34d399 : 0xf87171;
      ov.lineStyle(3, col, this.clickMarker.alpha);
      ov.strokeCircle(this.clickMarker.x, this.clickMarker.y, 26);
      ov.lineBetween(this.clickMarker.x - 34, this.clickMarker.y, this.clickMarker.x - 16, this.clickMarker.y);
      ov.lineBetween(this.clickMarker.x + 16, this.clickMarker.y, this.clickMarker.x + 34, this.clickMarker.y);
      ov.lineBetween(this.clickMarker.x, this.clickMarker.y - 34, this.clickMarker.x, this.clickMarker.y - 16);
      ov.lineBetween(this.clickMarker.x, this.clickMarker.y + 16, this.clickMarker.x, this.clickMarker.y + 34);
    }

    // Treated badge check
    if (treated) {
      ov.lineStyle(4, 0x34d399, 0.95);
      ov.strokeCircle(tx, ty, 28);
    }

    // Shutter flash pulse
    if (this.xrayFlash > 0.01) {
      ov.fillStyle(0xa7f3d0, this.xrayFlash * 0.55);
      ov.fillRoundedRect(x, y, w, h, 8);
    }
  }
}
