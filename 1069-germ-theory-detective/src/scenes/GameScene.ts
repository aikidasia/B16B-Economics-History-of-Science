import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import {
  CaseReport,
  FlaskSubStep,
  GamePhase,
  GameStateSnapshot,
  MapSubStep,
  MentorMessage,
  MicroscopeSubStep,
  WaterPumpData,
} from '../types';
import { createInitialCases, createInitialPumps, MICROBE_OPTIONS } from '../data';
import { GameAudio } from '../audio';

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  target: 'straight' | 'swan' | 'ambient';
  trapped: boolean;
  alpha: number;
  radius: number;
}

interface SwimMicrobe {
  x: number; // -1..1 normalized inside lens circle
  y: number;
  angle: number;
  speed: number;
  turnSpeed: number;
  phase: number;
  scale: number;
}

interface BubbleParticle {
  x: number;
  y: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  flask: 'straight' | 'swan';
}

export class GameScene extends Phaser.Scene {
  public eventsBus = new EventEmitter();
  private audio!: GameAudio;

  // Game progression state
  private phase: GamePhase = 'title';
  private score = 0;
  private cases: CaseReport[] = [];
  private pumps: WaterPumpData[] = [];
  private mapSubStep: MapSubStep = 'pinning';
  private flaskSubStep: FlaskSubStep = 'ready';
  private microscopeSubStep: MicroscopeSubStep = 'culture';
  private focusValue = 22;
  private inFocus = false;
  private postulatesCompleted = 1; // Step 1 (found in sick patients) is proven by Phase 1!
  private wrongMicrobeIds = new Set<string>();
  private sceneReady = false;
  private animTime = 0;

  // Map layout rect
  private stageRect = new Phaser.Geom.Rectangle(0, 0, 800, 500);
  private mapRect = new Phaser.Geom.Rectangle(0, 0, 640, 420);

  // Phaser display groups & objects
  private bgMap!: Phaser.GameObjects.Image;
  private bgLab!: Phaser.GameObjects.Image;
  private mapLayer!: Phaser.GameObjects.Container;
  private labLayer!: Phaser.GameObjects.Container;
  private microscopeLayer!: Phaser.GameObjects.Container;

  // Map objects
  private mapGraphics!: Phaser.GameObjects.Graphics;
  private mapOverlayGraphics!: Phaser.GameObjects.Graphics;
  private streetLabels: Phaser.GameObjects.Text[] = [];
  private pumpSprites = new Map<string, Phaser.GameObjects.Image>();
  private pumpLabels = new Map<string, Phaser.GameObjects.Text>();
  private pumpHitZones = new Map<string, Phaser.GameObjects.Zone>();
  private caseHitZones = new Map<string, Phaser.GameObjects.Zone>();
  private outbreakPulseRadius = 0;
  private outbreakAlpha = 0;

  // Lab objects
  private labGraphics!: Phaser.GameObjects.Graphics;
  private flaskStraight!: Phaser.GameObjects.Image;
  private flaskSwan!: Phaser.GameObjects.Image;
  private flaskStraightLabel!: Phaser.GameObjects.Text;
  private flaskSwanLabel!: Phaser.GameObjects.Text;
  private flaskStraightStatus!: Phaser.GameObjects.Text;
  private flaskSwanStatus!: Phaser.GameObjects.Text;
  private boilingTimer = 0;
  private waitingTimer = 0;
  private dustMotes: DustMote[] = [];
  private bubbles: BubbleParticle[] = [];

  // Microscope objects
  private microGraphics!: Phaser.GameObjects.Graphics;
  private microscopeSprite!: Phaser.GameObjects.Image;
  private lensLabel!: Phaser.GameObjects.Text;
  private microbes: SwimMicrobe[] = [];
  private lastFocusClickBucket = -1;

  // Resize listener ref for clean teardown
  private boundResize?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'GameScene' });
  }

  public attachAudio(audio: GameAudio): void {
    this.audio = audio;
  }

  preload(): void {
    this.load.image('soho_map_bg', 'assets/backgrounds/soho_map_bg.png');
    this.load.image('lab_bench_bg', 'assets/backgrounds/lab_bench_bg.png');
    this.load.image('water_pump', 'assets/sprites/water_pump.png');
    this.load.image('water_pump_nohandle', 'assets/sprites/water_pump_nohandle.png');
    this.load.image('flask_straight', 'assets/sprites/flask_straight.png');
    this.load.image('flask_straight_cloudy', 'assets/sprites/flask_straight_cloudy.png');
    this.load.image('flask_swan', 'assets/sprites/flask_swan.png');
    this.load.image('flask_swan_cloudy', 'assets/sprites/flask_swan_cloudy.png');
    this.load.image('microscope', 'assets/sprites/microscope.png');
  }

  create(): void {
    this.resetRunData();
    this.buildBackgrounds();
    this.buildMapLayer();
    this.buildLabLayer();
    this.buildMicroscopeLayer();
    this.initMicrobes();

    this.boundResize = (size: Phaser.Structs.Size) => {
      this.layout(size.width, size.height);
    };
    this.scale.on('resize', this.boundResize);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.boundResize) {
        this.scale.off('resize', this.boundResize);
      }
    });

    this.layout(this.scale.width, this.scale.height);
    this.applyPhaseVisibility();

    this.sceneReady = true;
    this.eventsBus.emit('ready');
    this.emitState();
  }

  private resetRunData(): void {
    this.phase = 'title';
    this.score = 0;
    this.cases = createInitialCases();
    this.pumps = createInitialPumps();
    this.mapSubStep = 'pinning';
    this.flaskSubStep = 'ready';
    this.microscopeSubStep = 'culture';
    this.focusValue = 22;
    this.inFocus = false;
    this.postulatesCompleted = 1;
    this.wrongMicrobeIds.clear();
    this.boilingTimer = 0;
    this.waitingTimer = 0;
    this.outbreakAlpha = 0;
    this.outbreakPulseRadius = 0;
    this.dustMotes = [];
    this.bubbles = [];
  }

  private buildBackgrounds(): void {
    this.bgMap = this.add.image(0, 0, 'soho_map_bg').setOrigin(0.5, 0.5).setDepth(0);
    this.bgLab = this.add.image(0, 0, 'lab_bench_bg').setOrigin(0.5, 0.5).setDepth(0);
  }

  private buildMapLayer(): void {
    this.mapLayer = this.add.container(0, 0).setDepth(2);
    this.mapGraphics = this.add.graphics();
    this.mapOverlayGraphics = this.add.graphics();
    this.mapLayer.add([this.mapGraphics, this.mapOverlayGraphics]);

    // Street labels
    this.streetLabels = [];
    const streets: Array<{ text: string; nx: number; ny: number; rot: number }> = [
      { text: 'OXFORD STREET', nx: 0.31, ny: 0.14, rot: 0 },
      { text: 'BROAD STREET', nx: 0.34, ny: 0.50, rot: -0.05 },
      { text: 'REGENT STREET', nx: 0.13, ny: 0.52, rot: -Math.PI / 2 },
      { text: 'CARNABY ST.', nx: 0.27, ny: 0.43, rot: -Math.PI / 2 },
      { text: 'MARSHALL ST.', nx: 0.39, ny: 0.64, rot: -Math.PI / 2 },
      { text: 'POLAND ST.', nx: 0.41, ny: 0.30, rot: -Math.PI / 2 },
      { text: 'LEXINGTON ST.', nx: 0.57, ny: 0.64, rot: -Math.PI / 2 },
      { text: 'BERWICK ST.', nx: 0.65, ny: 0.32, rot: -Math.PI / 2 },
      { text: 'BREWER STREET', nx: 0.48, ny: 0.83, rot: 0 },
      { text: 'WARDOUR ST.', nx: 0.82, ny: 0.50, rot: -Math.PI / 2 },
    ];
    for (const s of streets) {
      const label = this.add
        .text(0, 0, s.text, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#4c3824',
          backgroundColor: 'rgba(246, 236, 214, 0.72)',
          padding: { x: 4, y: 1 },
        })
        .setOrigin(0.5, 0.5)
        .setRotation(s.rot);
      label.setData('nx', s.nx);
      label.setData('ny', s.ny);
      this.mapLayer.add(label);
      this.streetLabels.push(label);
    }

    // Water pumps
    this.pumpSprites.clear();
    this.pumpLabels.clear();
    this.pumpHitZones.clear();
    for (const pump of this.pumps) {
      const sprite = this.add.image(0, 0, 'water_pump').setOrigin(0.5, 1.0);
      const label = this.add
        .text(0, 0, pump.name, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#2a1f16',
          backgroundColor: '#f6ebd2',
          padding: { x: 5, y: 2 },
        })
        .setOrigin(0.5, 0);
      const zone = this.add
        .zone(0, 0, 76, 76)
        .setOrigin(0.5, 0.5)
        .setInteractive({ useHandCursor: true });
      zone.on('pointerdown', () => this.handlePumpTap(pump.id));
      this.mapLayer.add([sprite, label, zone]);
      this.pumpSprites.set(pump.id, sprite);
      this.pumpLabels.set(pump.id, label);
      this.pumpHitZones.set(pump.id, zone);
    }

    // Case pin hit zones
    this.caseHitZones.clear();
    for (const c of this.cases) {
      const zone = this.add
        .zone(0, 0, 72, 72)
        .setOrigin(0.5, 0.5)
        .setInteractive({ useHandCursor: true });
      zone.on('pointerdown', () => this.handleCaseTap(c.id));
      this.mapLayer.add(zone);
      this.caseHitZones.set(c.id, zone);
    }
  }

  private buildLabLayer(): void {
    this.labLayer = this.add.container(0, 0).setDepth(3);
    this.labGraphics = this.add.graphics();

    this.flaskStraight = this.add.image(0, 0, 'flask_straight').setOrigin(0.5, 1.0);
    this.flaskSwan = this.add.image(0, 0, 'flask_swan').setOrigin(0.5, 1.0);

    const titleStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#2a1f16',
      backgroundColor: '#f7ecd4',
      padding: { x: 8, y: 3 },
    };
    const statusStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#fff8ea',
      backgroundColor: '#5a4634',
      padding: { x: 8, y: 3 },
    };

    this.flaskStraightLabel = this.add.text(0, 0, 'Flask A: Open Straight-Neck', titleStyle).setOrigin(0.5, 0.5);
    this.flaskSwanLabel = this.add.text(0, 0, 'Flask B: Curved Swan-Neck', titleStyle).setOrigin(0.5, 0.5);
    this.flaskStraightStatus = this.add.text(0, 0, 'Status: Unboiled Broth', statusStyle).setOrigin(0.5, 0.5);
    this.flaskSwanStatus = this.add.text(0, 0, 'Status: Unboiled Broth', statusStyle).setOrigin(0.5, 0.5);

    this.labLayer.add([
      this.labGraphics,
      this.flaskStraight,
      this.flaskSwan,
      this.flaskStraightLabel,
      this.flaskSwanLabel,
      this.flaskStraightStatus,
      this.flaskSwanStatus,
    ]);
  }

  private buildMicroscopeLayer(): void {
    this.microscopeLayer = this.add.container(0, 0).setDepth(4);
    this.microGraphics = this.add.graphics();
    this.microscopeSprite = this.add.image(0, 0, 'microscope').setOrigin(0.5, 1.0);
    this.lensLabel = this.add
      .text(0, 0, 'Eyepiece View (400× Magnification)', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#2a1f16',
        backgroundColor: '#f7ecd4',
        padding: { x: 8, y: 3 },
      })
      .setOrigin(0.5, 0.5);
    this.microscopeLayer.add([this.microscopeSprite, this.microGraphics, this.lensLabel]);
  }

  private initMicrobes(): void {
    this.microbes = [];
    for (let i = 0; i < 15; i++) {
      const r = Math.sqrt((i + 0.5) / 15) * 0.72;
      const theta = i * 2.39996;
      this.microbes.push({
        x: Math.cos(theta) * r,
        y: Math.sin(theta) * r,
        angle: (i * 1.15) % (Math.PI * 2),
        speed: 0.09 + (i % 4) * 0.025,
        turnSpeed: ((i % 2 === 0 ? 1 : -1) * (0.35 + (i % 3) * 0.15)),
        phase: i * 0.9,
        scale: 0.85 + (i % 3) * 0.16,
      });
    }
  }

  // =========================================================================
  // Layout & Responsive Sizing
  // =========================================================================
  private layout(width: number, height: number): void {
    // Cover backgrounds
    for (const bg of [this.bgMap, this.bgLab]) {
      if (!bg) continue;
      const scale = Math.max(width / bg.width, height / bg.height);
      bg.setPosition(width / 2, height / 2).setScale(scale);
    }

    // Reserve safe top & bottom space for HUD and drawers
    const isShort = height < 460;
    const isNarrow = width < 640;
    const topMargin = isShort ? 58 : 78;
    const bottomMargin =
      this.phase === 'title'
        ? 24
        : this.phase === 'microscope'
        ? isShort
          ? 145
          : isNarrow
          ? 248
          : 218
        : isShort
        ? 112
        : 152;
    const sideMargin = isNarrow ? 12 : 26;

    this.stageRect.setTo(
      sideMargin,
      topMargin,
      Math.max(200, width - sideMargin * 2),
      Math.max(160, height - topMargin - bottomMargin)
    );

    // Map rectangle maintains readable aspect ratio inside stageRect
    const maxMapW = Math.min(this.stageRect.width, 920);
    const maxMapH = Math.min(this.stageRect.height, 560);
    const mapW = Math.min(maxMapW, maxMapH * 1.65);
    const mapH = Math.min(maxMapH, mapW / 1.15);
    this.mapRect.setTo(
      this.stageRect.centerX - mapW / 2,
      this.stageRect.centerY - mapH / 2,
      mapW,
      mapH
    );

    this.layoutMapEntities();
    this.layoutLabEntities();
    this.layoutMicroscopeEntities();
  }

  private mapToWorld(nx: number, ny: number): { x: number; y: number } {
    return {
      x: this.mapRect.x + nx * this.mapRect.width,
      y: this.mapRect.y + ny * this.mapRect.height,
    };
  }

  private layoutMapEntities(): void {
    const fontSize = this.mapRect.width < 460 ? '10px' : '12px';
    for (const label of this.streetLabels) {
      const pos = this.mapToWorld(label.getData('nx'), label.getData('ny'));
      label.setPosition(pos.x, pos.y).setFontSize(fontSize);
    }

    const basePumpH = Math.max(42, Math.min(68, this.mapRect.height * 0.145));
    for (const pump of this.pumps) {
      const pos = this.mapToWorld(pump.nx, pump.ny);
      const sprite = this.pumpSprites.get(pump.id);
      const label = this.pumpLabels.get(pump.id);
      const zone = this.pumpHitZones.get(pump.id);
      if (sprite) {
        sprite.setPosition(pos.x, pos.y + 8);
        if (pump.handleRemoved) {
          sprite.setTexture('water_pump_nohandle');
          // Match opaque body height (246 vs 267)
          sprite.setScale((basePumpH / 246) * (246 / 267));
        } else {
          sprite.setTexture('water_pump');
          sprite.setScale(basePumpH / 246);
        }
      }
      if (label) {
        label.setPosition(pos.x, pos.y + 11).setFontSize(this.mapRect.width < 460 ? '10px' : '12px');
      }
      if (zone) {
        zone.setPosition(pos.x, pos.y - basePumpH * 0.35);
      }
    }

    for (const c of this.cases) {
      const pos = this.mapToWorld(c.nx, c.ny);
      const zone = this.caseHitZones.get(c.id);
      if (zone) {
        zone.setPosition(pos.x, pos.y);
      }
    }

    this.drawStaticSohoMap();
  }

  private drawStaticSohoMap(): void {
    const g = this.mapGraphics;
    g.clear();
    const { x, y, width: w, height: h } = this.mapRect;

    // Parchment map frame plate
    g.fillStyle(0xf5ebd5, 0.86);
    g.fillRoundedRect(x - 10, y - 10, w + 20, h + 20, 10);
    g.lineStyle(3, 0x8b6220, 0.95);
    g.strokeRoundedRect(x - 10, y - 10, w + 20, h + 20, 10);
    g.lineStyle(1, 0x5c4228, 0.45);
    g.strokeRoundedRect(x - 4, y - 4, w + 8, h + 8, 6);

    // Subtle city block hatching rectangles
    const blocks = [
      [0.16, 0.20, 0.08, 0.16],
      [0.29, 0.20, 0.09, 0.16],
      [0.44, 0.20, 0.12, 0.16],
      [0.60, 0.20, 0.14, 0.16],
      [0.16, 0.40, 0.08, 0.18],
      [0.29, 0.40, 0.08, 0.18],
      [0.43, 0.54, 0.11, 0.18],
      [0.60, 0.55, 0.15, 0.17],
      [0.18, 0.64, 0.16, 0.13],
      [0.43, 0.74, 0.28, 0.06],
    ];
    g.fillStyle(0xdcc9a4, 0.65);
    g.lineStyle(1, 0x8d7250, 0.55);
    for (const [bx, by, bw, bh] of blocks) {
      g.fillRect(x + bx * w, y + by * h, bw * w, bh * h);
      g.strokeRect(x + bx * w, y + by * h, bw * w, bh * h);
    }

    // Highlight Broad Street Brewery block (Control clue!)
    g.fillStyle(0xc6d8d4, 0.75);
    g.lineStyle(1.5, 0x2d6f7a, 0.8);
    g.fillRect(x + 0.64 * w, y + 0.47 * h, 0.10 * w, 0.10 * h);
    g.strokeRect(x + 0.64 * w, y + 0.47 * h, 0.10 * w, 0.10 * h);

    // Crisp Victorian ink street lines
    const drawStreet = (x1: number, y1: number, x2: number, y2: number, thickness: number) => {
      g.lineStyle(thickness + 2, 0x5c442c, 0.6);
      g.lineBetween(x + x1 * w, y + y1 * h, x + x2 * w, y + y2 * h);
      g.lineStyle(thickness, 0xfbf4e4, 0.95);
      g.lineBetween(x + x1 * w, y + y1 * h, x + x2 * w, y + y2 * h);
    };

    // Horizontal / slightly angled Soho streets
    drawStreet(0.06, 0.15, 0.94, 0.14, 10); // Oxford St
    drawStreet(0.14, 0.37, 0.84, 0.36, 6);  // Noel / Great Marlborough
    drawStreet(0.24, 0.51, 0.80, 0.46, 9);  // Broad St (hero street!)
    drawStreet(0.16, 0.68, 0.82, 0.66, 6);  // Silver / Beak St
    drawStreet(0.14, 0.83, 0.86, 0.82, 8);  // Brewer St

    // Vertical streets
    drawStreet(0.13, 0.14, 0.15, 0.88, 10); // Regent St
    drawStreet(0.27, 0.16, 0.27, 0.82, 6);  // Carnaby St
    drawStreet(0.39, 0.36, 0.39, 0.82, 6);  // Marshall St
    drawStreet(0.41, 0.15, 0.41, 0.50, 6);  // Poland St
    drawStreet(0.57, 0.48, 0.57, 0.82, 6);  // Lexington St
    drawStreet(0.65, 0.15, 0.65, 0.67, 7);  // Berwick St
    drawStreet(0.82, 0.14, 0.82, 0.86, 8);  // Wardour St
  }

  private layoutLabEntities(): void {
    const { centerX, centerY, width: w, height: h } = this.stageRect;
    const benchY = centerY + h * 0.36;
    const spread = Math.min(w * 0.26, 210);
    const leftX = centerX - spread;
    const rightX = centerX + spread;
    const flaskDisplayH = Math.max(105, Math.min(185, h * 0.52));

    // Straight flask (body height 248)
    const straightScale = flaskDisplayH / 248;
    this.flaskStraight.setPosition(leftX, benchY - 24).setScale(straightScale);
    if (this.flaskSubStep === 'waited' || this.flaskSubStep === 'snapped') {
      this.flaskStraight.setTexture('flask_straight_cloudy');
    } else {
      this.flaskStraight.setTexture('flask_straight');
    }

    // Swan flask (body height 198, cloudy broken variant body height 271)
    const swanBaseScale = flaskDisplayH / 235;
    this.flaskSwan.setPosition(rightX, benchY - 24);
    if (this.flaskSubStep === 'snapped') {
      this.flaskSwan.setTexture('flask_swan_cloudy').setScale(swanBaseScale * (198 / 271));
    } else {
      this.flaskSwan.setTexture('flask_swan').setScale(swanBaseScale);
    }

    const labelTopY = benchY - flaskDisplayH - 46;
    const fontSize = w < 500 ? '12px' : '15px';
    this.flaskStraightLabel.setPosition(leftX, Math.max(this.stageRect.top + 16, labelTopY)).setFontSize(fontSize);
    this.flaskSwanLabel.setPosition(rightX, Math.max(this.stageRect.top + 16, labelTopY)).setFontSize(fontSize);

    this.flaskStraightStatus.setPosition(leftX, benchY + 14).setFontSize(w < 500 ? '11px' : '13px');
    this.flaskSwanStatus.setPosition(rightX, benchY + 14).setFontSize(w < 500 ? '11px' : '13px');
    this.updateLabStatusBadges();
  }

  private updateLabStatusBadges(): void {
    if (this.flaskSubStep === 'ready') {
      this.flaskStraightStatus.setText('Unboiled Broth').setBackgroundColor('#5a4634');
      this.flaskSwanStatus.setText('Unboiled Broth').setBackgroundColor('#5a4634');
    } else if (this.flaskSubStep === 'boiled') {
      this.flaskStraightStatus.setText('Sterile (Boiled!)').setBackgroundColor('#2d6f7a');
      this.flaskSwanStatus.setText('Sterile (Boiled!)').setBackgroundColor('#2d6f7a');
    } else if (this.flaskSubStep === 'waited') {
      this.flaskStraightStatus.setText('Cloudy! Microbes Grew').setBackgroundColor('#a62b2b');
      this.flaskSwanStatus.setText('Still Clear & Sterile!').setBackgroundColor('#3d6b47');
    } else if (this.flaskSubStep === 'snapped') {
      this.flaskStraightStatus.setText('Cloudy! Microbes Grew').setBackgroundColor('#a62b2b');
      this.flaskSwanStatus.setText('Now Cloudy! Proof Complete').setBackgroundColor('#a62b2b');
    }
  }

  private getLensMetrics(): { cx: number; cy: number; r: number } {
    const { centerX, centerY, width: w, height: h } = this.stageRect;
    const isNarrow = w < 520;
    const r = Math.max(66, Math.min(132, Math.min(w * (isNarrow ? 0.34 : 0.22), h * 0.42)));
    const cx = isNarrow ? centerX : centerX + w * 0.14;
    const cy = centerY + 6;
    return { cx, cy, r };
  }

  private layoutMicroscopeEntities(): void {
    const { centerX, centerY, width: w, height: h } = this.stageRect;
    const isNarrow = w < 520;
    const { cx, cy, r } = this.getLensMetrics();

    if (isNarrow) {
      this.microscopeSprite.setVisible(false);
    } else {
      this.microscopeSprite.setVisible(this.phase === 'microscope');
      const microH = Math.max(130, Math.min(245, h * 0.80));
      const benchTopY = Math.min(this.scale.height * 0.72, centerY + h * 0.54);
      this.microscopeSprite
        .setPosition(centerX - w * 0.24, benchTopY)
        .setScale(microH / 246);
    }

    this.lensLabel.setPosition(cx, cy - r - 18).setFontSize(w < 500 ? '12px' : '14px');
  }

  // =========================================================================
  // Update Loop & Visual Animations
  // =========================================================================
  update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.animTime += dt;

    if (this.phase === 'title') {
      // Subtle breathing motion on the live Victorian map behind the title card
      const baseScale = Math.max(this.scale.width / this.bgMap.width, this.scale.height / this.bgMap.height);
      this.bgMap.setScale(baseScale * (1.03 + Math.sin(this.animTime * 0.35) * 0.012));
    }

    if (this.phase === 'map') {
      this.renderMapOverlay(dt);
    } else if (this.phase === 'flask') {
      this.renderLabEffects(dt);
    } else if (this.phase === 'microscope') {
      this.renderMicroscopeView(dt);
    }
  }

  private renderMapOverlay(dt: number): void {
    const g = this.mapOverlayGraphics;
    g.clear();

    const broadPump = this.pumps.find((p) => p.id === 'pump_broad');
    const broadPos = broadPump ? this.mapToWorld(broadPump.nx, broadPump.ny) : { x: 0, y: 0 };

    // Outbreak cluster ring once all cases pinned (shrinks away when handle is removed!)
    const targetAlpha =
      this.mapSubStep === 'sampling' || this.mapSubStep === 'handle'
        ? 0.26
        : this.mapSubStep === 'complete'
        ? 0
        : 0;
    this.outbreakAlpha = Phaser.Math.Linear(this.outbreakAlpha, targetAlpha, Math.min(1, dt * 4));
    const maxR = Math.min(this.mapRect.width, this.mapRect.height) * 0.28;
    const targetR = this.mapSubStep === 'complete' ? 6 : maxR;
    this.outbreakPulseRadius = Phaser.Math.Linear(this.outbreakPulseRadius, targetR, Math.min(1, dt * 3.5));

    if (this.outbreakAlpha > 0.01) {
      const pulse = 1 + Math.sin(this.animTime * 3) * 0.04;
      g.fillStyle(0xb82828, this.outbreakAlpha);
      g.fillCircle(broadPos.x, broadPos.y, this.outbreakPulseRadius * pulse);
      g.lineStyle(2.5, 0xa62b2b, Math.min(0.85, this.outbreakAlpha * 2.5));
      g.strokeCircle(broadPos.x, broadPos.y, this.outbreakPulseRadius * pulse);
    }

    // Draw pinned case markers
    const activeCase = this.getActiveCase();
    for (const c of this.cases) {
      const pos = this.mapToWorld(c.nx, c.ny);
      if (c.pinned) {
        if (c.isControl) {
          // Teal shield pin for Brewery 0-case control clue
          g.fillStyle(0x2d6f7a, 0.95);
          g.fillCircle(pos.x, pos.y, 12);
          g.lineStyle(2, 0xf8eed9, 1);
          g.strokeCircle(pos.x, pos.y, 12);
          // Mini white '0' ring inside
          g.lineStyle(2, 0xffffff, 1);
          g.strokeCircle(pos.x, pos.y, 5);
        } else {
          // Cluster of crimson outbreak dots proportional to cases
          const count = c.cases;
          for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2 + 0.4;
            const dist = count > 1 ? 8 : 0;
            const dx = Math.cos(angle) * dist;
            const dy = Math.sin(angle) * dist;
            g.fillStyle(0x2a1f16, 0.35);
            g.fillCircle(pos.x + dx + 1, pos.y + dy + 2, 6);
            g.fillStyle(0xb52424, 1);
            g.fillCircle(pos.x + dx, pos.y + dy, 6);
            g.lineStyle(1.5, 0xfff5e0, 0.9);
            g.strokeCircle(pos.x + dx, pos.y + dy, 6);
          }
        }
      } else if (this.mapSubStep === 'pinning' && activeCase && activeCase.id === c.id) {
        // Pulsing brass-and-crimson target ring for current case card
        const pulse = 14 + Math.sin(this.animTime * 5.2) * 5;
        g.fillStyle(c.isControl ? 0x2d6f7a : 0xb52424, 0.22);
        g.fillCircle(pos.x, pos.y, pulse + 6);
        g.lineStyle(3, c.isControl ? 0x2d6f7a : 0xb52424, 0.95);
        g.strokeCircle(pos.x, pos.y, pulse);
        g.fillStyle(0xf8eed9, 1);
        g.fillCircle(pos.x, pos.y, 6);
        g.lineStyle(2, 0x2a1f16, 1);
        g.strokeCircle(pos.x, pos.y, 6);
      }
    }

    // Highlight pumps during sampling or handle removal
    for (const pump of this.pumps) {
      const pos = this.mapToWorld(pump.nx, pump.ny);
      if (this.mapSubStep === 'sampling' && !pump.sampled) {
        const pulse = 22 + Math.sin(this.animTime * 4.5) * 4;
        g.lineStyle(3, pump.contaminated ? 0xb52424 : 0x2d6f7a, 0.85);
        g.strokeCircle(pos.x, pos.y - 20, pulse);
      } else if (pump.sampled && !pump.handleRemoved) {
        g.fillStyle(pump.contaminated ? 0xa62b2b : 0x3d6b47, 0.95);
        g.fillCircle(pos.x + 22, pos.y - 38, 10);
        g.lineStyle(2, 0xffffff, 1);
        g.strokeCircle(pos.x + 22, pos.y - 38, 10);
      }

      if (this.mapSubStep === 'handle' && pump.contaminated && !pump.handleRemoved) {
        const pulse = 28 + Math.sin(this.animTime * 6) * 6;
        g.lineStyle(4, 0xd64545, 0.95);
        g.strokeCircle(pos.x, pos.y - 20, pulse);
      }
    }
  }

  private renderLabEffects(dt: number): void {
    const g = this.labGraphics;
    g.clear();

    const leftX = this.flaskStraight.x;
    const rightX = this.flaskSwan.x;
    const benchY = this.flaskStraight.y + 24;

    // Brass spirit burner stands under both flasks
    for (const bx of [leftX, rightX]) {
      g.fillStyle(0x4a3420, 0.9);
      g.fillRoundedRect(bx - 34, benchY - 22, 68, 10, 4);
      g.lineStyle(2, 0xb58328, 1);
      g.strokeRoundedRect(bx - 34, benchY - 22, 68, 10, 4);
      // Stand legs
      g.lineStyle(4, 0x3a2a1c, 1);
      g.lineBetween(bx - 24, benchY - 12, bx - 30, benchY + 2);
      g.lineBetween(bx + 24, benchY - 12, bx + 30, benchY + 2);
      // Spirit lamp base
      g.fillStyle(0xb58328, 0.95);
      g.fillRoundedRect(bx - 16, benchY - 10, 32, 12, 4);
    }

    // Active burner flames + boiling bubbles
    if (this.boilingTimer > 0) {
      this.boilingTimer = Math.max(0, this.boilingTimer - dt);
      for (const bx of [leftX, rightX]) {
        const flicker = Math.sin(this.animTime * 28 + bx) * 3;
        g.fillStyle(0xff8c24, 0.9);
        g.fillEllipse(bx, benchY - 16, 16, 18 + flicker);
        g.fillStyle(0xffe07d, 0.95);
        g.fillEllipse(bx, benchY - 15, 8, 11 + flicker * 0.5);
      }
      if (Math.random() < 0.45) {
        for (const flask of ['straight', 'swan'] as const) {
          const fx = flask === 'straight' ? leftX : rightX;
          this.bubbles.push({
            x: fx + (Math.random() - 0.5) * 44,
            y: benchY - 40,
            vy: 38 + Math.random() * 28,
            r: 2.5 + Math.random() * 3,
            life: 0,
            maxLife: 0.7 + Math.random() * 0.4,
            flask,
          });
        }
      }
    }

    // Update & draw boiling bubbles
    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i];
      b.life += dt;
      b.y -= b.vy * dt;
      if (b.life >= b.maxLife) {
        this.bubbles.splice(i, 1);
        continue;
      }
      const alpha = 1 - b.life / b.maxLife;
      g.lineStyle(1.5, 0xfff8e2, alpha * 0.85);
      g.strokeCircle(b.x, b.y, b.r);
    }

    // Airborne dust motes (during wait / snapped states)
    if (this.flaskSubStep === 'waited' || this.flaskSubStep === 'snapped') {
      if (this.waitingTimer > 0) {
        this.waitingTimer = Math.max(0, this.waitingTimer - dt);
      }
      for (const m of this.dustMotes) {
        if (!m.trapped) {
          m.x += m.vx * dt;
          m.y += m.vy * dt;

          // Target straight flask opening -> falls into broth
          if (m.target === 'straight' && m.y > this.flaskStraight.y - 34) {
            m.y = this.flaskStraight.y - 165 - Math.random() * 45;
            m.x = leftX + (Math.random() - 0.5) * 24;
          }
          // Target swan flask -> gets caught in the U-trap unless snapped!
          if (m.target === 'swan') {
            if (this.flaskSubStep === 'waited') {
              const trapX = rightX + this.flaskSwan.displayWidth * 0.25;
              const trapY = this.flaskSwan.y - this.flaskSwan.displayHeight * 0.52;
              const dx = trapX - m.x;
              const dy = trapY - m.y;
              if (Math.hypot(dx, dy) < 12) {
                m.trapped = true;
              } else {
                m.x += dx * dt * 1.4;
                m.y += dy * dt * 1.4;
              }
            } else if (m.y > this.flaskSwan.y - 34) {
              m.y = this.flaskSwan.y - 155 - Math.random() * 40;
              m.x = rightX + (Math.random() - 0.5) * 24;
            }
          }
          if (m.target === 'ambient' && m.y > benchY) {
            m.y = this.stageRect.top + 10;
            m.x = this.stageRect.left + Math.random() * this.stageRect.width;
          }
        }
        g.fillStyle(m.trapped ? 0x3d6b47 : 0xb58328, m.alpha);
        g.fillCircle(m.x, m.y, m.radius);
      }

      // Draw callout badge pointing to U-trap when swan-neck is intact
      if (this.flaskSubStep === 'waited') {
        const trapX = rightX + this.flaskSwan.displayWidth * 0.25;
        const trapY = this.flaskSwan.y - this.flaskSwan.displayHeight * 0.52;
        g.lineStyle(2, 0x3d6b47, 0.9);
        g.strokeCircle(trapX, trapY, 15 + Math.sin(this.animTime * 4) * 2);
      }
    }
  }

  private renderMicroscopeView(dt: number): void {
    const g = this.microGraphics;
    g.clear();
    const { cx, cy, r } = this.getLensMetrics();

    // Outer brass eyepiece bezel
    g.fillStyle(0x2a1f16, 0.45);
    g.fillCircle(cx + 4, cy + 6, r + 14);
    g.fillStyle(0x7a5414, 1);
    g.fillCircle(cx, cy, r + 12);
    g.fillStyle(0xc49234, 1);
    g.fillCircle(cx, cy, r + 8);
    g.fillStyle(0x4a3312, 1);
    g.fillCircle(cx, cy, r + 3);

    // Backlit glass slide field of view
    const cultured = this.microscopeSubStep !== 'culture';
    g.fillStyle(cultured ? 0xf8f0d8 : 0xe3e9e4, 1);
    g.fillCircle(cx, cy, r);

    // Subtle reticle crosshair
    g.lineStyle(1, 0x8a7554, 0.28);
    g.lineBetween(cx - r * 0.85, cy, cx + r * 0.85, cy);
    g.lineBetween(cx, cy - r * 0.85, cx, cy + r * 0.85);
    g.strokeCircle(cx, cy, r * 0.55);

    if (!cultured) {
      // Uncultured clear droplet shimmer
      g.fillStyle(0x4ea8b8, 0.22);
      g.fillCircle(cx, cy, r * 0.42);
      g.lineStyle(2, 0x2d6f7a, 0.5);
      g.strokeCircle(cx, cy, r * 0.42);
      return;
    }

    // Calculate focus sharpness (0 = blurry, 1 = crystal sharp at 76 +- 9)
    const distFromSweet = Math.abs(this.focusValue - 76);
    const sharpness = Phaser.Math.Clamp(1 - Math.max(0, distFromSweet - 6) / 36, 0.08, 1);

    // Update & draw swimming comma-shaped Vibrio cholerae microbes
    for (const m of this.microbes) {
      m.angle += m.turnSpeed * dt;
      m.x += Math.cos(m.angle) * m.speed * dt;
      m.y += Math.sin(m.angle) * m.speed * dt;
      const d = Math.hypot(m.x, m.y);
      if (d > 0.78) {
        m.angle = Math.atan2(-m.y, -m.x) + (Math.random() - 0.5) * 0.5;
        m.x *= 0.78 / d;
        m.y *= 0.78 / d;
      }

      const mx = cx + m.x * (r - 16);
      const my = cy + m.y * (r - 16);
      const sz = (r / 110) * 14 * m.scale;

      if (sharpness < 0.72) {
        // Soft out-of-focus halo blotches
        const blurExpand = (1 - sharpness) * 11;
        g.fillStyle(0x3a6e6a, 0.16 * (0.4 + sharpness * 0.6));
        g.fillCircle(mx, my, sz * 0.75 + blurExpand);
        g.fillStyle(0x2d5956, 0.28 * sharpness);
        g.fillEllipse(mx, my, sz * 1.1 + blurExpand * 0.5, sz * 0.65 + blurExpand * 0.4);
      } else {
        // Crisp comma-shaped Vibrio cholerae with undulating flagellum tail!
        const cos = Math.cos(m.angle);
        const sin = Math.sin(m.angle);
        const rot = (lx: number, ly: number) => ({
          x: mx + lx * cos - ly * sin,
          y: my + lx * sin + ly * cos,
        });

        // Curved comma body (3-point arc approximation)
        const p0 = rot(-sz * 0.55, sz * 0.25);
        const p1 = rot(0, -sz * 0.22);
        const p2 = rot(sz * 0.55, sz * 0.12);

        g.lineStyle(Math.max(3.5, sz * 0.36), 0x1d5b66, 0.92);
        g.beginPath();
        g.moveTo(p0.x, p0.y);
        g.lineTo(p1.x, p1.y);
        g.lineTo(p2.x, p2.y);
        g.strokePath();

        // Rounded head cap
        g.fillStyle(0x1d5b66, 0.95);
        g.fillCircle(p2.x, p2.y, Math.max(2, sz * 0.22));
        g.fillCircle(p0.x, p0.y, Math.max(1.6, sz * 0.17));

        // Whip-like flagellum tail
        const wag = Math.sin(this.animTime * 11 + m.phase) * sz * 0.32;
        const t1 = rot(-sz * 0.95, sz * 0.35 + wag * 0.5);
        const t2 = rot(-sz * 1.38, sz * 0.15 - wag);
        g.lineStyle(1.4, 0x3b8691, 0.85);
        g.beginPath();
        g.moveTo(p0.x, p0.y);
        g.lineTo(t1.x, t1.y);
        g.lineTo(t2.x, t2.y);
        g.strokePath();
      }
    }

    // Subtle glass specular highlight arc
    g.lineStyle(3, 0xffffff, 0.35);
    g.beginPath();
    g.arc(cx, cy, r - 6, -Math.PI * 0.82, -Math.PI * 0.45);
    g.strokePath();
  }

  // =========================================================================
  // Public Game Actions (called by UI or map clicks)
  // =========================================================================
  public startGame(): void {
    this.audio?.unlockAndStartBgm();
    this.audio?.play('page_turn');
    this.resetRunData();
    this.phase = 'map';
    this.applyPhaseVisibility();
    this.layout(this.scale.width, this.scale.height);
    this.emitState();

    // Onboarding mentor wizard
    this.emitMentor({
      id: 'intro_miasma',
      title: '1854 Soho: The Cholera Mystery',
      bodyHtml:
        'Welcome, Detective! Cholera has struck Soho in London. Most officials blame <span class="vocab-term" data-term="Miasma">Miasma</span> ("bad night air"), but I suspect tiny invisible germs in the drinking water—a radical idea called <span class="vocab-term" data-term="Germ Theory">Germ Theory</span>.',
      tipHtml:
        '<strong>Step 1 — Map the Outbreak:</strong> Read each patient card below, then tap the pulsing brass target on the street map to pin the case.',
      buttonLabel: 'Start Mapping Cases',
    });
  }

  public jumpToPhase(targetPhase: GamePhase): void {
    this.phase = targetPhase;
    if (targetPhase === 'map') {
      this.mapSubStep = 'pinning';
    } else if (targetPhase === 'flask') {
      this.flaskSubStep = 'ready';
    } else if (targetPhase === 'microscope') {
      this.microscopeSubStep = 'culture';
      this.focusValue = 22;
      this.inFocus = false;
      this.postulatesCompleted = 1;
    }
    this.applyPhaseVisibility();
    this.layout(this.scale.width, this.scale.height);
    this.emitState();
  }

  private applyPhaseVisibility(): void {
    const isMap = this.phase === 'title' || this.phase === 'map';
    const isFlask = this.phase === 'flask';
    const isMicro = this.phase === 'microscope' || this.phase === 'victory';

    this.bgMap.setVisible(isMap);
    this.bgLab.setVisible(isFlask || isMicro);
    this.mapLayer.setVisible(this.phase === 'map');
    this.labLayer.setVisible(isFlask);
    this.microscopeLayer.setVisible(isMicro);
  }

  public getActiveCase(): CaseReport | undefined {
    return this.cases.find((c) => !c.pinned);
  }

  public pinActiveCase(): void {
    const active = this.getActiveCase();
    if (active) {
      this.handleCaseTap(active.id);
    }
  }

  private handleCaseTap(caseId: string): void {
    if (this.phase !== 'map' || this.mapSubStep !== 'pinning') return;
    const active = this.getActiveCase();
    if (!active || active.id !== caseId) return;

    active.pinned = true;
    this.score += 100;
    this.audio?.play('pin_thud');
    navigator.vibrate?.(15);

    const pinnedCount = this.cases.filter((c) => c.pinned).length;
    if (active.isControl) {
      this.emitToast('Control Clue pinned! 0 cases at the Brewery—same air, different water!');
    } else {
      this.emitToast(`Pinned Case #${active.number}: ${active.cases} cases near Broad Street!`);
    }

    if (pinnedCount === this.cases.length) {
      this.mapSubStep = 'sampling';
      this.audio?.play('discovery_chime');
      this.emitMentor({
        id: 'map_cluster_found',
        title: 'Look at That Cluster!',
        bodyHtml:
          'Brilliant <span class="vocab-term" data-term="Epidemiology">Epidemiology</span>! Almost every cholera case clusters tightly around the <strong>Broad Street Pump</strong>, while Brewery workers breathing the exact same air stayed healthy.',
        tipHtml:
          '<strong>Step 2 — Collect Water Samples:</strong> Tap the <strong>Broad Street Pump</strong> and at least one other pump (such as Carnaby Street) to collect water samples for the lab.',
        buttonLabel: 'Collect Water Samples',
      });
    }

    this.emitState();
  }

  public samplePumpById(pumpId: string): void {
    this.handlePumpTap(pumpId);
  }

  private handlePumpTap(pumpId: string): void {
    if (this.phase !== 'map') return;
    const pump = this.pumps.find((p) => p.id === pumpId);
    if (!pump) return;

    if (this.mapSubStep === 'sampling') {
      if (pump.sampled) return;
      pump.sampled = true;
      this.score += 120;
      this.audio?.play('water_collect');
      navigator.vibrate?.(15);

      if (pump.contaminated) {
        this.emitToast('Broad Street sample collected! Tiny cloudy specks visible inside.');
      } else {
        this.emitToast(`${pump.name} sample collected—water looks crystal clear!`);
      }

      const broadSampled = this.pumps.find((p) => p.id === 'pump_broad')?.sampled;
      const cleanSampled = this.pumps.some((p) => !p.contaminated && p.sampled);
      if (broadSampled && cleanSampled) {
        this.mapSubStep = 'handle';
        this.audio?.play('discovery_chime');
        this.emitMentor({
          id: 'map_remove_handle',
          title: 'Convince the City Officials!',
          bodyHtml:
            'Your map and water samples prove the Broad Street Pump is the outbreak’s center. Present your evidence to the parish board so they remove the iron pump handle immediately!',
          tipHtml:
            '<strong>Step 3 — Stop the Outbreak:</strong> Tap the glowing <strong>Broad Street Pump</strong> (or press the button below) to remove its handle.',
          buttonLabel: 'Remove Pump Handle',
        });
      }
      this.emitState();
    } else if (this.mapSubStep === 'handle' && pump.contaminated && !pump.handleRemoved) {
      this.removeBroadStreetHandle();
    }
  }

  public removeBroadStreetHandle(): void {
    if (this.phase !== 'map' || this.mapSubStep !== 'handle') return;
    const broad = this.pumps.find((p) => p.id === 'pump_broad');
    if (!broad || broad.handleRemoved) return;

    broad.handleRemoved = true;
    this.mapSubStep = 'complete';
    this.score += 250;
    this.audio?.play('pump_remove');
    this.time.delayedCall(260, () => this.audio?.play('discovery_chime'));
    navigator.vibrate?.(25);
    this.layoutMapEntities();
    this.emitToast('Broad Street pump handle removed! New cholera cases drop sharply!');
    this.emitState();

    this.emitMentor({
      id: 'phase1_complete',
      title: 'Outbreak Stopped—Now Prove Why!',
      bodyHtml:
        'Victory in Soho! Removing the handle cut off the contaminated water. Yet critics still argue germs appear out of thin air by "spontaneous generation." Let’s head to the laboratory to run the famous <strong>Swan-Neck Flask</strong> experiment!',
      tipHtml:
        '<strong>Phase 2 Goal:</strong> Use heat and curved glass flasks to prove that living microbes travel on dust—not from empty air.',
      buttonLabel: 'Enter Sterility Lab',
      onDismiss: () => this.enterPhase2(),
    });
  }

  // =========================================================================
  // Phase 2: Pasteur's Swan-Neck Flask Lab
  // =========================================================================
  private enterPhase2(): void {
    this.phase = 'flask';
    this.flaskSubStep = 'ready';
    this.applyPhaseVisibility();
    this.layout(this.scale.width, this.scale.height);
    this.emitState();

    this.emitMentor({
      id: 'flask_intro',
      title: 'Pasteur’s Swan-Neck Flask Lab',
      bodyHtml:
        'Both flasks hold warm <span class="vocab-term" data-term="Nutrient Broth">Nutrient Broth</span>. Flask A has a straight open neck. Flask B has a long S-curved "swan neck" that lets air in, but traps heavy dust particles in its lower bend.',
      tipHtml:
        '<strong>Step 1:</strong> Tap <strong>Boil &amp; Sterilize Broth</strong> to kill any microbes already inside both flasks.',
      buttonLabel: 'Begin Lab Test',
    });
  }

  public boilFlasks(): void {
    if (this.phase !== 'flask' || this.flaskSubStep !== 'ready') return;
    this.flaskSubStep = 'boiled';
    this.boilingTimer = 2.6;
    this.score += 150;
    this.audio?.play('boil_bubble');
    this.updateLabStatusBadges();
    this.emitToast('Both flasks boiled! All existing microbes are killed—broth is now sterile.');
    this.emitState();
  }

  public waitFortyEightHours(): void {
    if (this.phase !== 'flask' || this.flaskSubStep !== 'boiled') return;
    this.flaskSubStep = 'waited';
    this.waitingTimer = 2.2;
    this.score += 180;
    this.audio?.play('glass_clink');
    this.spawnDustMotes();
    this.layoutLabEntities();
    this.emitToast('48 hours later: Straight-neck turned cloudy, while Swan-neck stayed crystal clear!');
    this.emitState();

    this.emitMentor({
      id: 'flask_waited_explain',
      title: 'Why Did Flask B Stay Sterile?',
      bodyHtml:
        'Air entered <em>both</em> flasks! In Flask A, airborne dust carrying microbes dropped straight into the broth. In Flask B, the S-curve trapped the dust in the lower U-bend, keeping the broth <span class="vocab-term" data-term="Sterile">Sterile</span>.',
      tipHtml:
        '<strong>Final Proof:</strong> Snap the swan-neck open so airborne microbes can reach Flask B’s sterile broth and see what happens!',
      buttonLabel: 'Ready to Snap Neck',
    });
  }

  public snapSwanNeck(): void {
    if (this.phase !== 'flask' || this.flaskSubStep !== 'waited') return;
    this.flaskSubStep = 'snapped';
    this.score += 220;
    this.audio?.play('glass_clink');
    this.time.delayedCall(250, () => this.audio?.play('discovery_chime'));
    // Release trapped dust motes into the broth
    for (const m of this.dustMotes) {
      if (m.target === 'swan') {
        m.trapped = false;
        m.x = this.flaskSwan.x + (Math.random() - 0.5) * 20;
        m.y = this.flaskSwan.y - 160;
      }
    }
    this.layoutLabEntities();
    this.emitToast('Swan-neck snapped! Microbes rushed in and clouded the broth—Germ Theory confirmed!');
    this.emitState();

    this.emitMentor({
      id: 'phase2_complete',
      title: 'Spontaneous Generation Disproved!',
      bodyHtml:
        'Case proved! The broth only turned cloudy once dust-borne microbes could reach it. Now for our final step: using <strong>Koch’s <span class="vocab-term" data-term="Postulates">Postulates</span></strong> and a brass microscope to identify the exact cholera <span class="vocab-term" data-term="Pathogen">Pathogen</span>!',
      tipHtml:
        '<strong>Phase 3 Goal:</strong> Grow a pure culture from the Broad Street water, focus the microscope, and match the microbe’s shape.',
      buttonLabel: 'Open Microscope Station',
      onDismiss: () => this.enterPhase3(),
    });
  }

  private spawnDustMotes(): void {
    this.dustMotes = [];
    const leftX = this.flaskStraight.x;
    const rightX = this.flaskSwan.x;
    for (let i = 0; i < 28; i++) {
      const target: DustMote['target'] = i < 10 ? 'straight' : i < 20 ? 'swan' : 'ambient';
      const startX =
        target === 'straight'
          ? leftX + (Math.random() - 0.5) * 26
          : target === 'swan'
          ? rightX + 35 + (Math.random() - 0.5) * 28
          : this.stageRect.left + Math.random() * this.stageRect.width;
      this.dustMotes.push({
        x: startX,
        y: this.stageRect.top + Math.random() * 140,
        vx: (Math.random() - 0.5) * 8,
        vy: 24 + Math.random() * 20,
        target,
        trapped: false,
        alpha: 0.55 + Math.random() * 0.4,
        radius: 2 + Math.random() * 2.2,
      });
    }
  }

  // =========================================================================
  // Phase 3: Koch's Postulates & Microscope Puzzle
  // =========================================================================
  private enterPhase3(): void {
    this.phase = 'microscope';
    this.microscopeSubStep = 'culture';
    this.focusValue = 22;
    this.inFocus = false;
    this.postulatesCompleted = 1;
    this.wrongMicrobeIds.clear();
    this.applyPhaseVisibility();
    this.layout(this.scale.width, this.scale.height);
    this.emitState();

    this.emitMentor({
      id: 'microscope_intro',
      title: 'Koch’s Postulates & Microscope Lab',
      bodyHtml:
        'To prove one exact germ causes cholera, scientists follow four <span class="vocab-term" data-term="Postulates">Postulates</span>. First, let’s grow a pure <span class="vocab-term" data-term="Culture">Culture</span> from the Broad Street water sample in sterile broth.',
      tipHtml:
        '<strong>Step 1:</strong> Tap <strong>Culture Water Sample</strong> below, then turn the Brass Focus Wheel until the swimming microbes snap into sharp focus!',
      buttonLabel: 'Prepare Microscope Slide',
    });
  }

  public cultureSample(): void {
    if (this.phase !== 'microscope' || this.microscopeSubStep !== 'culture') return;
    this.microscopeSubStep = 'focus';
    this.postulatesCompleted = 2;
    this.score += 150;
    this.audio?.play('boil_bubble');
    this.emitToast('Pure microbe culture grown! Now adjust the Brass Focus Wheel.');
    this.emitState();
  }

  public setMicroscopeFocus(value: number): void {
    if (this.phase !== 'microscope' || this.microscopeSubStep === 'culture') return;
    this.focusValue = Phaser.Math.Clamp(Math.round(value), 0, 100);
    const bucket = Math.floor(this.focusValue / 6);
    if (bucket !== this.lastFocusClickBucket) {
      this.lastFocusClickBucket = bucket;
      this.audio?.play('focus_click', { volume: 0.45 });
    }

    const nowInFocus = this.focusValue >= 67 && this.focusValue <= 85;
    if (nowInFocus && !this.inFocus) {
      this.inFocus = true;
      if (this.microscopeSubStep === 'focus') {
        this.microscopeSubStep = 'match';
        this.postulatesCompleted = 3;
        this.score += 150;
        this.audio?.play('discovery_chime');
        this.emitToast('Sharp focus! Look closely at the curved comma-shaped microbes with tails.');
      }
      this.emitState();
    } else if (!nowInFocus && this.inFocus) {
      this.inFocus = false;
      this.emitState();
    }
  }

  public selectMicrobe(optionId: string): void {
    if (this.phase !== 'microscope') return;
    if (this.microscopeSubStep === 'culture') {
      this.emitToast('First culture the water sample before identifying the microbe!');
      return;
    }
    if (!this.inFocus && this.microscopeSubStep === 'focus') {
      this.emitToast('Turn the Brass Focus Wheel until the microbes are sharp and clear!');
      return;
    }

    const opt = MICROBE_OPTIONS.find((m) => m.id === optionId);
    if (!opt) return;

    if (opt.isCholera) {
      this.microscopeSubStep = 'complete';
      this.postulatesCompleted = 4;
      this.score += 300;
      this.phase = 'victory';
      this.audio?.play('discovery_chime');
      navigator.vibrate?.(30);
      this.emitToast('Match confirmed! Vibrio cholerae identified—Koch’s Postulates complete!');
      this.emitState();
    } else {
      this.wrongMicrobeIds.add(optionId);
      this.score = Math.max(0, this.score - 25);
      this.audio?.play('error_buzz');
      this.emitToast(`Not ${opt.name} (${opt.shapeLabel}). Look at the curved comma shape with a tail!`);
      this.emitState();
    }
  }

  // =========================================================================
  // Event & Snapshot Helpers
  // =========================================================================
  public getSnapshot(): GameStateSnapshot {
    const pinnedCount = this.cases.filter((c) => c.pinned).length;
    const sampledPumps = this.pumps.filter((p) => p.sampled).length;
    const broad = this.pumps.find((p) => p.id === 'pump_broad');
    const screen: GameStateSnapshot['screen'] =
      this.phase === 'title' ? 'title' : this.phase === 'victory' ? 'gameover' : 'playing';

    return {
      screen,
      phase: this.phase,
      score: this.score,
      lives: 3,
      mapSubStep: this.mapSubStep,
      pinnedCount,
      totalCases: this.cases.length,
      sampledPumps,
      handleRemoved: Boolean(broad?.handleRemoved),
      flaskSubStep: this.flaskSubStep,
      microscopeSubStep: this.microscopeSubStep,
      focusValue: this.focusValue,
      inFocus: this.inFocus,
      postulatesCompleted: this.postulatesCompleted,
      player: { x: Math.round(this.mapRect.centerX), y: Math.round(this.mapRect.centerY) },
    };
  }

  public getCases(): CaseReport[] {
    return this.cases;
  }

  public getPumps(): WaterPumpData[] {
    return this.pumps;
  }

  public getWrongMicrobeIds(): Set<string> {
    return this.wrongMicrobeIds;
  }

  public isReady(): boolean {
    return this.sceneReady;
  }

  private emitState(): void {
    this.eventsBus.emit('state', this.getSnapshot());
  }

  private emitMentor(msg: MentorMessage): void {
    this.eventsBus.emit('mentor', msg);
  }

  private emitToast(text: string): void {
    this.eventsBus.emit('toast', text);
  }
}
