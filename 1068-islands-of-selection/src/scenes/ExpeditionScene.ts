import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import {
  BeakCategory,
  ExpeditionId,
  FinchData,
  MalaySpeciesData,
  ScreenMode,
  SeasonId,
  SeedBushData,
} from '../types';
import { MALAY_SPECIES } from '../data/curriculum';

const WORLD_W = 1400;
const WORLD_H = 1050;
const ISLAND_CX = 700;
const ISLAND_CY = 525;
const ISLAND_RX = 470;
const ISLAND_RY = 340;

interface FinchActor {
  data: FinchData;
  sprite: Phaser.GameObjects.Image;
  badge: Phaser.GameObjects.Text;
  statusTag: Phaser.GameObjects.Text;
  targetX: number;
  targetY: number;
  hopPhase: number;
  waitTimer: number;
}

interface BushActor {
  data: SeedBushData;
  sprite: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
}

interface FaunaActor {
  data: MalaySpeciesData;
  sprite: Phaser.GameObjects.Image;
  ring: Phaser.GameObjects.Arc;
  label: Phaser.GameObjects.Text;
  bobPhase: number;
}

interface TrenchBuoy {
  id: string;
  x: number;
  y: number;
  isTrench: boolean;
  linked: boolean;
  circle: Phaser.GameObjects.Arc;
  ring: Phaser.GameObjects.Arc;
  label: Phaser.GameObjects.Text;
}

export class ExpeditionScene extends Phaser.Scene {
  public eventsBus = new EventEmitter();

  public screenMode: ScreenMode = 'title';
  public expedition: ExpeditionId = 'galapagos';
  public season: SeasonId = 'wet';
  public generation = 1;
  public plottingWallace = false;
  public wallaceLinePlotted = false;
  public pausedForModal = false;

  public finches: FinchActor[] = [];
  public bushes: BushActor[] = [];
  public faunaActors: FaunaActor[] = [];
  private buoys: TrenchBuoy[] = [];
  private linkedTrenchBuoys: TrenchBuoy[] = [];

  private oceanTile!: Phaser.GameObjects.TileSprite;
  private worldGroup!: Phaser.GameObjects.Container;
  private seasonOverlay!: Phaser.GameObjects.Rectangle;
  private wallaceGraphics!: Phaser.GameObjects.Graphics;
  private wakeGraphics!: Phaser.GameObjects.Graphics;

  private playerSprite!: Phaser.GameObjects.Image;
  private playerCompass!: Phaser.GameObjects.Arc;
  private targetMarker!: Phaser.GameObjects.Arc;
  private promptText!: Phaser.GameObjects.Text;

  private moveTarget: { x: number; y: number } | null = null;
  private pendingInspect: (() => void) | null = null;
  private wakePoints: { x: number; y: number; alpha: number }[] = [];
  private dustMotes: { obj: Phaser.GameObjects.Arc; vx: number; vy: number }[] = [];

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keysWASD!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    SPACE: Phaser.Input.Keyboard.Key;
    E: Phaser.Input.Keyboard.Key;
  };

  private elapsedTime = 0;
  private hasMovedOnce = false;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'ExpeditionScene' });
  }

  public preload(): void {
    this.load.image('ocean_tile', 'assets/backgrounds/ocean_tile.png');
    this.load.image('island_grass', 'assets/backgrounds/island_grass_tile.png');
    this.load.image('naturalist', 'assets/sprites/naturalist.png');
    this.load.image('ship', 'assets/sprites/ship.png');
    this.load.image('finch_shallow', 'assets/sprites/finch_shallow.png');
    this.load.image('finch_medium', 'assets/sprites/finch_medium.png');
    this.load.image('finch_deep', 'assets/sprites/finch_deep.png');
    this.load.image('bush_soft', 'assets/sprites/bush_soft.png');
    this.load.image('bush_hard', 'assets/sprites/bush_hard.png');
    this.load.image('fauna_tiger', 'assets/sprites/fauna_tiger.png');
    this.load.image('fauna_hornbill', 'assets/sprites/fauna_hornbill.png');
    this.load.image('fauna_macaque', 'assets/sprites/fauna_macaque.png');
    this.load.image('fauna_cockatoo', 'assets/sprites/fauna_cockatoo.png');
    this.load.image('fauna_kangaroo', 'assets/sprites/fauna_kangaroo.png');
    this.load.image('fauna_paradise', 'assets/sprites/fauna_paradise.png');
  }

  public create(): void {
    // Reset all per-run display object arrays cleanly for scene.restart()
    this.finches = [];
    this.bushes = [];
    this.faunaActors = [];
    this.buoys = [];
    this.linkedTrenchBuoys = [];
    this.wakePoints = [];
    this.dustMotes = [];
    this.moveTarget = null;
    this.pendingInspect = null;
    this.elapsedTime = 0;

    this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H);

    // Create a clean oval-clipped botanical island texture once (persists across restarts)
    if (!this.textures.exists('island_grass_oval')) {
      const srcImg = this.textures.get('island_grass').getSourceImage() as HTMLImageElement | HTMLCanvasElement;
      const cw = 900;
      const ch = 640;
      const canvasTex = this.textures.createCanvas('island_grass_oval', cw, ch);
      if (canvasTex) {
        const ctx = canvasTex.getContext();
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cw / 2, ch / 2, cw / 2 - 8, ch / 2 - 8, 0, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(srcImg, 0, 0, cw, ch);
        ctx.restore();
        canvasTex.refresh();
      }
    }

    // Seamless ocean background
    this.oceanTile = this.add.tileSprite(WORLD_W / 2, WORLD_H / 2, WORLD_W + 400, WORLD_H + 400, 'ocean_tile');
    this.oceanTile.setDepth(0);

    this.worldGroup = this.add.container(0, 0).setDepth(5);
    this.wakeGraphics = this.add.graphics().setDepth(14);
    this.wallaceGraphics = this.add.graphics().setDepth(18);

    // Move target ring
    this.targetMarker = this.add.circle(0, 0, 14, 0xc89b3c, 0.25)
      .setStrokeStyle(2, 0x785318, 0.8)
      .setDepth(16)
      .setVisible(false);

    // Player brass compass halo + sprite
    this.playerCompass = this.add.circle(ISLAND_CX, ISLAND_CY + 100, 26, 0xe5c375, 0.2)
      .setStrokeStyle(2, 0xb88732, 0.85)
      .setDepth(19);

    this.playerSprite = this.add.image(ISLAND_CX, ISLAND_CY + 100, 'naturalist')
      .setScale(0.32)
      .setOrigin(0.5, 0.72)
      .setDepth(22);

    this.promptText = this.add.text(0, 0, '', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#2a1d13',
      backgroundColor: '#f5ebd6',
      padding: { left: 8, right: 8, top: 4, bottom: 4 },
    })
      .setOrigin(0.5, 1)
      .setDepth(30)
      .setVisible(false);

    // Atmospheric tint overlay (used for drought warmth)
    this.seasonOverlay = this.add.rectangle(WORLD_W / 2, WORLD_H / 2, WORLD_W + 400, WORLD_H + 400, 0xd48c3b, 0)
      .setDepth(28);

    // Create subtle dust/pollen motes
    for (let i = 0; i < 24; i++) {
      const mote = this.add.circle(
        Phaser.Math.Between(100, WORLD_W - 100),
        Phaser.Math.Between(100, WORLD_H - 100),
        Phaser.Math.Between(2, 4),
        0xfdf6e3,
        0.45,
      ).setDepth(27);
      this.dustMotes.push({
        obj: mote,
        vx: Phaser.Math.FloatBetween(8, 22),
        vy: Phaser.Math.FloatBetween(-6, 6),
      });
    }

    // Input setup
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keysWASD = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        SPACE: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        E: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E),
      };
    }

    // Pointer click/tap to move or interact
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screenMode !== 'playing' || this.pausedForModal) return;
      const wx = pointer.worldX;
      const wy = pointer.worldY;
      this.handleWorldTap(wx, wy);
    });

    // Build initial Galapagos world so Title Screen has a live animated backdrop
    this.buildGalapagosWorld('wet', 1);

    // Responsive zoom & camera setup
    this.updateCameraLayout(this.scale.width, this.scale.height);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.updateCameraLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    this.eventsBus.emit('scene-ready');
  }

  private updateCameraLayout(width: number, height: number): void {
    const cam = this.cameras.main;
    if (!cam) return;
    const minDim = Math.min(width, height);
    let zoom = 1.0;
    if (minDim < 480) {
      zoom = 0.72;
    } else if (minDim < 700) {
      zoom = 0.85;
    } else {
      zoom = 1.0;
    }
    cam.setZoom(zoom);
    if (this.screenMode === 'playing') {
      cam.startFollow(this.playerSprite, true, 0.09, 0.09);
    } else {
      cam.stopFollow();
      cam.centerOn(ISLAND_CX, ISLAND_CY);
    }
  }

  public setScreenMode(mode: ScreenMode): void {
    this.screenMode = mode;
    if (mode === 'playing') {
      this.cameras.main.startFollow(this.playerSprite, true, 0.09, 0.09);
    } else {
      this.cameras.main.stopFollow();
      this.cameras.main.centerOn(ISLAND_CX, ISLAND_CY);
    }
  }

  public getPlayerPosition(): { x: number; y: number } {
    return {
      x: Math.round(this.playerSprite?.x ?? ISLAND_CX),
      y: Math.round(this.playerSprite?.y ?? ISLAND_CY),
    };
  }

  public getMeasuredCount(): number {
    return this.finches.filter((f) => f.data.measured).length;
  }

  public getInspectedBushes(): { soft: boolean; hard: boolean } {
    return {
      soft: this.bushes.some((b) => b.data.type === 'soft' && b.data.inspected),
      hard: this.bushes.some((b) => b.data.type === 'hard' && b.data.inspected),
    };
  }

  public getObservedFaunaCount(): number {
    return this.faunaActors.filter((f) => f.data.observed).length;
  }

  public getObservedRealms(): { asian: number; australian: number } {
    return {
      asian: this.faunaActors.filter((f) => f.data.observed && f.data.realm === 'asian').length,
      australian: this.faunaActors.filter((f) => f.data.observed && f.data.realm === 'australian').length,
    };
  }

  private clearWorldEntities(): void {
    this.worldGroup.removeAll(true);
    for (const f of this.finches) {
      f.sprite.destroy();
      f.badge.destroy();
      f.statusTag.destroy();
    }
    this.finches = [];
    for (const b of this.bushes) {
      b.sprite.destroy();
      b.label.destroy();
    }
    this.bushes = [];
    for (const fa of this.faunaActors) {
      fa.sprite.destroy();
      fa.ring.destroy();
      fa.label.destroy();
    }
    this.faunaActors = [];
    for (const buoy of this.buoys) {
      buoy.circle.destroy();
      buoy.ring.destroy();
      buoy.label.destroy();
    }
    this.buoys = [];
    this.linkedTrenchBuoys = [];
    this.wallaceGraphics.clear();
    this.wakeGraphics.clear();
    this.wakePoints = [];
    this.moveTarget = null;
    this.pendingInspect = null;
    this.targetMarker.setVisible(false);
    this.promptText.setVisible(false);
  }

  public buildGalapagosWorld(season: SeasonId, generation: number): void {
    this.clearWorldEntities();
    this.expedition = 'galapagos';
    this.season = season;
    this.generation = generation;
    this.plottingWallace = false;

    // Draw organic layered watercolor island
    const g = this.add.graphics();
    // Shallow coastal turquoise halo
    g.fillStyle(0x7cc4c0, 0.36);
    g.fillEllipse(ISLAND_CX, ISLAND_CY, ISLAND_RX * 2 + 120, ISLAND_RY * 2 + 100);
    // Warm sandy beach shoreline
    g.fillStyle(0xe8d5aa, 1);
    g.fillEllipse(ISLAND_CX, ISLAND_CY, ISLAND_RX * 2 + 34, ISLAND_RY * 2 + 26);
    g.lineStyle(3, 0x8b6f47, 0.7);
    g.strokeEllipse(ISLAND_CX, ISLAND_CY, ISLAND_RX * 2 + 34, ISLAND_RY * 2 + 26);

    // Lush island body (tints slightly warmer/parched in Drought)
    const landColor = season === 'drought' ? 0xc7a76c : season === 'post_drought' ? 0x9bb375 : 0x8fb070;
    g.fillStyle(landColor, 1);
    g.fillEllipse(ISLAND_CX, ISLAND_CY, ISLAND_RX * 2 - 12, ISLAND_RY * 2 - 14);
    g.lineStyle(2.5, 0x4b3b24, 0.55);
    g.strokeEllipse(ISLAND_CX, ISLAND_CY, ISLAND_RX * 2 - 12, ISLAND_RY * 2 - 14);

    // Subtle volcanic highland contour rings
    g.lineStyle(1.5, 0x6b5336, 0.28);
    g.strokeEllipse(ISLAND_CX - 60, ISLAND_CY - 40, 320, 210);
    g.strokeEllipse(ISLAND_CX - 60, ISLAND_CY - 40, 180, 115);

    // Compass rose watermark in ocean corner
    this.drawCompassRose(g, 165, 175, 48);

    this.worldGroup.add(g);

    // Textured botanical watercolor grass overlay cleanly clipped to island oval
    const grassPatch = this.add.image(ISLAND_CX, ISLAND_CY, 'island_grass_oval')
      .setDisplaySize(ISLAND_RX * 2 - 22, ISLAND_RY * 2 - 22)
      .setAlpha(season === 'drought' ? 0.36 : 0.72);
    if (season === 'drought') {
      grassPatch.setTint(0xdcb478);
    }
    this.worldGroup.add(grassPatch);

    // Cartographic island title banner in water
    const islandTitle = this.add.text(ISLAND_CX, 118, 'DAPHNE MAJOR · GALAPAGOS ARCHIPELAGO', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#3a291a',
      letterSpacing: 3,
    }).setOrigin(0.5);
    this.worldGroup.add(islandTitle);

    // Player as Field Naturalist
    this.playerSprite.setTexture('naturalist').setScale(0.32).setRotation(0).setOrigin(0.5, 0.72);
    this.playerSprite.setPosition(ISLAND_CX, ISLAND_CY + 140);
    this.playerCompass.setPosition(this.playerSprite.x, this.playerSprite.y);

    // Spawn 8 Seed Bushes (4 soft, 4 hard)
    const bushSpots: { x: number; y: number; type: 'soft' | 'hard' }[] = [
      { x: ISLAND_CX - 280, y: ISLAND_CY - 120, type: 'soft' },
      { x: ISLAND_CX - 140, y: ISLAND_CY + 130, type: 'soft' },
      { x: ISLAND_CX + 180, y: ISLAND_CY - 140, type: 'soft' },
      { x: ISLAND_CX + 260, y: ISLAND_CY + 90, type: 'soft' },
      { x: ISLAND_CX - 260, y: ISLAND_CY + 70, type: 'hard' },
      { x: ISLAND_CX - 40, y: ISLAND_CY - 170, type: 'hard' },
      { x: ISLAND_CX + 120, y: ISLAND_CY + 160, type: 'hard' },
      { x: ISLAND_CX + 310, y: ISLAND_CY - 30, type: 'hard' },
    ];

    bushSpots.forEach((spot, idx) => {
      const withered = season === 'drought' && spot.type === 'soft';
      const data: SeedBushData = {
        id: `bush_${idx}`,
        type: spot.type,
        label: spot.type === 'soft' ? 'Soft-Seed Meadow Bush' : 'Hard-Seed Prickly Cactus',
        hardnessN: spot.type === 'soft' ? 2.5 : 14.5,
        inspected: false,
        withered,
        x: spot.x,
        y: spot.y,
      };
      const sprite = this.add.image(spot.x, spot.y, spot.type === 'soft' ? 'bush_soft' : 'bush_hard')
        .setScale(withered ? 0.24 : 0.34)
        .setDepth(12);
      if (withered) {
        sprite.setTint(0xa8926d).setAlpha(0.58);
      }

      const label = this.add.text(
        spot.x,
        spot.y + 42,
        withered ? 'Withered (No Soft Seeds)' : spot.type === 'soft' ? 'Soft Seeds' : 'Hard Seeds',
        {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: withered ? '#7c4c28' : '#2a1d13',
          backgroundColor: 'rgba(245, 235, 214, 0.82)',
          padding: { left: 5, right: 5, top: 2, bottom: 2 },
        },
      ).setOrigin(0.5, 0).setDepth(13);

      this.bushes.push({ data, sprite, label });
    });

    // Spawn 12 Finches with generation-appropriate beak depth distribution!
    this.spawnFinchPopulation(season, generation);

    // Update atmospheric season tint
    if (season === 'drought') {
      this.seasonOverlay.setFillStyle(0xd98f36, 0.16);
    } else if (season === 'post_drought') {
      this.seasonOverlay.setFillStyle(0x70a578, 0.05);
    } else {
      this.seasonOverlay.setFillStyle(0xd98f36, 0);
    }

    if (this.screenMode === 'playing') {
      this.cameras.main.startFollow(this.playerSprite, true, 0.09, 0.09);
    }
  }

  private spawnFinchPopulation(season: SeasonId, generation: number): void {
    // Realistic evolutionary shift across generations:
    // Gen 1 (Wet): Wide variation ~7.6 to 12.2 mm (mean ~9.5 mm)
    // Gen 2 (Drought): Soft seeds gone; shallow birds struggle, more medium/deep survive (mean ~11.1 mm)
    // Gen 3 (Post-Drought): Offspring inherit deeper beaks ~10.8 to 13.4 mm (mean ~12.1 mm)
    const distributions: Record<number, number[]> = {
      1: [7.6, 8.0, 8.3, 8.7, 9.2, 9.5, 9.8, 10.1, 10.6, 11.2, 11.7, 12.1],
      2: [8.1, 8.6, 10.4, 10.8, 11.1, 11.4, 11.7, 12.0, 12.2, 12.5, 12.8, 13.0],
      3: [10.6, 11.1, 11.5, 11.8, 12.0, 12.2, 12.4, 12.6, 12.8, 13.0, 13.2, 13.4],
    };

    const depths = distributions[generation] ?? distributions[1];
    const names = [
      'Specimen A', 'Specimen B', 'Specimen C', 'Specimen D',
      'Specimen E', 'Specimen F', 'Specimen G', 'Specimen H',
      'Specimen I', 'Specimen J', 'Specimen K', 'Specimen L',
    ];

    depths.forEach((depth, i) => {
      const category: BeakCategory = depth < 9.3 ? 'shallow' : depth < 11.2 ? 'medium' : 'deep';
      const angle = (i / depths.length) * Math.PI * 2 + 0.25;
      const distX = Phaser.Math.Between(120, ISLAND_RX - 90);
      const distY = Phaser.Math.Between(90, ISLAND_RY - 80);
      const x = ISLAND_CX + Math.cos(angle) * distX;
      const y = ISLAND_CY + Math.sin(angle) * distY;

      const struggling = season === 'drought' && category === 'shallow';
      const data: FinchData = {
        id: `finch_g${generation}_${i}`,
        name: `Gen ${generation} · ${names[i]}`,
        beakDepthMm: depth,
        category,
        measured: false,
        generation,
        struggling,
        x,
        y,
      };

      const texKey =
        category === 'shallow' ? 'finch_shallow' : category === 'medium' ? 'finch_medium' : 'finch_deep';
      const scale = category === 'deep' ? 0.25 : 0.22;

      const sprite = this.add.image(x, y, texKey).setScale(scale).setDepth(20);
      if (struggling) {
        sprite.setAlpha(0.75);
      }

      const badge = this.add.text(x, y - 34, '', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#225433',
        backgroundColor: '#e8f5e5',
        padding: { left: 5, right: 5, top: 1, bottom: 1 },
      }).setOrigin(0.5, 1).setDepth(25).setVisible(false);

      const statusTag = this.add.text(x, y + 26, struggling ? 'Struggling (Hard Seeds)' : '', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#8c2d19',
        backgroundColor: 'rgba(255, 240, 220, 0.88)',
        padding: { left: 4, right: 4, top: 1, bottom: 1 },
      }).setOrigin(0.5, 0).setDepth(24).setVisible(struggling);

      this.finches.push({
        data,
        sprite,
        badge,
        statusTag,
        targetX: x,
        targetY: y,
        hopPhase: Phaser.Math.FloatBetween(0, Math.PI * 2),
        waitTimer: Phaser.Math.FloatBetween(0.5, 3.0),
      });
    });
  }

  public buildMalayWorld(observedIds: string[], alreadyPlotted: boolean): void {
    this.clearWorldEntities();
    this.expedition = 'malay';
    this.wallaceLinePlotted = alreadyPlotted;
    this.plottingWallace = false;
    this.seasonOverlay.setFillStyle(0x000000, 0);

    const g = this.add.graphics();

    // Shallow western Sunda Shelf (Asian side)
    g.fillStyle(0x7ac3be, 0.28);
    g.fillRoundedRect(80, 120, 500, 820, 90);

    // Shallow eastern Sahul/Australian Shelf
    g.fillStyle(0x7ac3be, 0.24);
    g.fillRoundedRect(810, 120, 500, 820, 90);

    // Dramatic Deep-Ocean Trench (Makassar & Lombok Strait) running North-South!
    const trenchPts = [
      { x: 690, y: 80 },
      { x: 650, y: 290 },
      { x: 695, y: 520 },
      { x: 645, y: 750 },
      { x: 700, y: 970 },
    ];
    // Outer abyssal shadow
    g.lineStyle(118, 0x1e3f5c, 0.42);
    g.beginPath();
    g.moveTo(trenchPts[0].x, trenchPts[0].y);
    for (let i = 1; i < trenchPts.length; i++) g.lineTo(trenchPts[i].x, trenchPts[i].y);
    g.strokePath();

    // Deep trench core
    g.lineStyle(62, 0x142b44, 0.65);
    g.beginPath();
    g.moveTo(trenchPts[0].x, trenchPts[0].y);
    for (let i = 1; i < trenchPts.length; i++) g.lineTo(trenchPts[i].x, trenchPts[i].y);
    g.strokePath();

    // Bathymetric depth contour lines
    g.lineStyle(1.5, 0x9ec5d6, 0.45);
    g.strokePath();

    // Depth & Shelf Cartographic Labels
    const labelStyle = {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#2a1d13',
      backgroundColor: 'rgba(245, 235, 214, 0.78)',
      padding: { left: 8, right: 8, top: 3, bottom: 3 },
    };
    this.worldGroup.add(g);
    this.worldGroup.add(this.add.text(310, 115, 'WEST · ASIAN SHELF (SHALLOW -60m)', labelStyle).setOrigin(0.5));
    this.worldGroup.add(this.add.text(1050, 115, 'EAST · AUSTRALIAN SHELF (SHALLOW -80m)', labelStyle).setOrigin(0.5));
    this.worldGroup.add(
      this.add.text(675, 165, 'DEEP-OCEAN TRENCH\n(-4,500 m)', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#e8f3f8',
        align: 'center',
        backgroundColor: 'rgba(20, 43, 68, 0.78)',
        padding: { left: 6, right: 6, top: 3, bottom: 3 },
      }).setOrigin(0.5),
    );

    this.drawCompassRose(g, 130, 930, 44);

    // Draw the 6 Malay Islands and their Fauna!
    MALAY_SPECIES.forEach((sp) => {
      const ig = this.add.graphics();
      // Beach rim
      ig.fillStyle(0xe8d5aa, 1);
      ig.fillEllipse(sp.x, sp.y, 200, 145);
      ig.lineStyle(2.5, 0x8b6f47, 0.75);
      ig.strokeEllipse(sp.x, sp.y, 200, 145);
      // Lush rainforest green
      const isWest = sp.realm === 'asian';
      ig.fillStyle(isWest ? 0x6f9b63 : 0x7da36b, 1);
      ig.fillEllipse(sp.x, sp.y, 174, 122);
      this.worldGroup.add(ig);

      const observed = observedIds.includes(sp.id);
      const data: MalaySpeciesData = {
        ...sp,
        observed,
        classifiedCorrectly: observed,
      };

      const ring = this.add.circle(
        sp.x,
        sp.y,
        52,
        observed ? 0x3f6a47 : 0xe5c375,
        observed ? 0.22 : 0.25,
      )
        .setStrokeStyle(2.5, observed ? 0x26442c : 0xb88732, 0.9)
        .setDepth(16);

      const sprite = this.add.image(sp.x, sp.y - 6, sp.spriteKey)
        .setScale(0.36)
        .setDepth(21);

      const label = this.add.text(
        sp.x,
        sp.y + 52,
        observed ? `✓ ${sp.name} (${sp.realm === 'asian' ? 'Asian' : 'Australian'})` : `${sp.islandName}`,
        {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '13px',
          fontStyle: 'bold',
          color: observed ? '#1e4628' : '#2a1d13',
          backgroundColor: 'rgba(245, 235, 214, 0.92)',
          padding: { left: 6, right: 6, top: 2, bottom: 2 },
        },
      ).setOrigin(0.5, 0).setDepth(23);

      this.faunaActors.push({
        data,
        sprite,
        ring,
        label,
        bobPhase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      });
    });

    // Create Survey Buoys along the Deep Trench (for Wallace Line Plotting)
    const buoyDefs = [
      { id: 't1', x: 682, y: 210, isTrench: true, text: 'Trench Buoy 1' },
      { id: 't2', x: 658, y: 390, isTrench: true, text: 'Trench Buoy 2' },
      { id: 't3', x: 686, y: 565, isTrench: true, text: 'Trench Buoy 3' },
      { id: 't4', x: 655, y: 745, isTrench: true, text: 'Trench Buoy 4' },
      { id: 't5', x: 692, y: 905, isTrench: true, text: 'Trench Buoy 5' },
      // Two shallow-shelf decoys to test student understanding
      { id: 'd_west', x: 485, y: 470, isTrench: false, text: 'Shallow Shelf (-50m)' },
      { id: 'd_east', x: 865, y: 470, isTrench: false, text: 'Shallow Shelf (-70m)' },
    ];

    buoyDefs.forEach((b) => {
      const ring = this.add.circle(b.x, b.y, 24, 0xe5c375, 0.25)
        .setStrokeStyle(2.5, b.isTrench ? 0xf5d782 : 0xb88732, 0.9)
        .setDepth(24)
        .setVisible(false);
      const circle = this.add.circle(b.x, b.y, 11, b.isTrench ? 0xc89b3c : 0x8b7b65, 1)
        .setStrokeStyle(2, 0x2a1d13, 1)
        .setDepth(25)
        .setVisible(false);
      const label = this.add.text(b.x, b.y + 24, b.text, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#faf3e3',
        backgroundColor: 'rgba(20, 43, 68, 0.85)',
        padding: { left: 5, right: 5, top: 2, bottom: 2 },
      }).setOrigin(0.5, 0).setDepth(25).setVisible(false);

      this.buoys.push({
        id: b.id,
        x: b.x,
        y: b.y,
        isTrench: b.isTrench,
        linked: false,
        circle,
        ring,
        label,
      });
    });

    // Player as Survey Brigantine Sailing Ship
    this.playerSprite.setTexture('ship').setScale(0.36).setOrigin(0.5, 0.5).setRotation(0);
    this.playerSprite.setPosition(670, 520);
    this.playerCompass.setPosition(this.playerSprite.x, this.playerSprite.y);

    if (alreadyPlotted) {
      this.completeWallaceLinePlotVisual();
    }

    if (this.screenMode === 'playing') {
      this.cameras.main.startFollow(this.playerSprite, true, 0.09, 0.09);
    }
  }

  public startWallacePlottingMode(): void {
    if (this.expedition !== 'malay' || this.wallaceLinePlotted) return;
    this.plottingWallace = true;
    this.linkedTrenchBuoys = [];
    this.wallaceGraphics.clear();
    for (const buoy of this.buoys) {
      buoy.linked = false;
      buoy.circle.setVisible(true).setFillStyle(buoy.isTrench ? 0xe5c375 : 0x9b8b72, 1);
      buoy.ring.setVisible(true);
      buoy.label.setVisible(true);
    }
    this.cameras.main.stopFollow();
    this.cameras.main.pan(680, 540, 450, 'Sine.easeInOut');
  }

  public completeWallaceLinePlotVisual(): void {
    this.plottingWallace = false;
    this.wallaceLinePlotted = true;
    const trenchBuoys = this.buoys.filter((b) => b.isTrench);
    this.linkedTrenchBuoys = [...trenchBuoys];
    for (const buoy of this.buoys) {
      buoy.linked = buoy.isTrench;
      buoy.circle.setVisible(buoy.isTrench).setFillStyle(0x9b3328, 1);
      buoy.ring.setVisible(false);
      buoy.label.setVisible(false);
    }
    this.redrawWallaceLine(true);
    if (this.screenMode === 'playing') {
      this.cameras.main.startFollow(this.playerSprite, true, 0.09, 0.09);
    }
  }

  private redrawWallaceLine(finalized: boolean): void {
    this.wallaceGraphics.clear();
    if (this.linkedTrenchBuoys.length < 2) return;
    // Sort north-to-south so the line always flows cleanly along the trench
    const pts = [...this.linkedTrenchBuoys].sort((a, b) => a.y - b.y);

    // Parchment halo behind crimson ink line
    this.wallaceGraphics.lineStyle(10, 0xf5ebd6, 0.72);
    this.wallaceGraphics.beginPath();
    this.wallaceGraphics.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) this.wallaceGraphics.lineTo(pts[i].x, pts[i].y);
    this.wallaceGraphics.strokePath();

    // Bold crimson-sepia Wallace Line
    this.wallaceGraphics.lineStyle(5, 0x9b3328, 1);
    this.wallaceGraphics.beginPath();
    this.wallaceGraphics.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) this.wallaceGraphics.lineTo(pts[i].x, pts[i].y);
    this.wallaceGraphics.strokePath();

    if (finalized) {
      // Draw a cartographic "WALLACE LINE" banner along the trench
      const banner = this.add.text(678, 520, 'THE WALLACE LINE', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#faf3e3',
        backgroundColor: '#9b3328',
        padding: { left: 10, right: 10, top: 4, bottom: 4 },
      }).setOrigin(0.5).setDepth(26);
      this.worldGroup.add(banner);
    }
  }

  private drawCompassRose(g: Phaser.GameObjects.Graphics, cx: number, cy: number, r: number): void {
    g.lineStyle(1.5, 0x785318, 0.55);
    g.strokeCircle(cx, cy, r);
    g.strokeCircle(cx, cy, r * 0.75);
    g.lineBetween(cx, cy - r - 8, cx, cy + r + 8);
    g.lineBetween(cx - r - 8, cy, cx + r + 8, cy);
    g.fillStyle(0xb88732, 0.55);
    g.fillTriangle(cx, cy - r - 6, cx - 7, cy, cx + 7, cy);
  }

  private handleWorldTap(wx: number, wy: number): void {
    // Special case: Wallace Line Plotting Mode!
    if (this.expedition === 'malay' && this.plottingWallace) {
      for (const buoy of this.buoys) {
        if (Phaser.Math.Distance.Between(wx, wy, buoy.x, buoy.y) < 46) {
          if (!buoy.isTrench) {
            this.eventsBus.emit('wallace-buoy-wrong');
            return;
          }
          if (!buoy.linked) {
            buoy.linked = true;
            buoy.circle.setFillStyle(0x9b3328, 1);
            buoy.ring.setStrokeStyle(2.5, 0x9b3328, 1);
            this.linkedTrenchBuoys.push(buoy);
            this.redrawWallaceLine(false);
            this.eventsBus.emit('wallace-buoy-linked', this.linkedTrenchBuoys.length, 5);
            if (this.linkedTrenchBuoys.length >= 5) {
              this.completeWallaceLinePlotVisual();
              this.eventsBus.emit('wallace-line-complete');
            }
          }
          return;
        }
      }
      return;
    }

    if (this.expedition === 'galapagos') {
      // Check if tapped directly on a finch
      for (const f of this.finches) {
        if (Phaser.Math.Distance.Between(wx, wy, f.sprite.x, f.sprite.y) < 46) {
          this.walkToAndInspect(f.sprite.x, f.sprite.y, () => {
            this.eventsBus.emit('inspect-finch', f.data);
          });
          return;
        }
      }
      // Check if tapped directly on a seed bush
      for (const b of this.bushes) {
        if (Phaser.Math.Distance.Between(wx, wy, b.sprite.x, b.sprite.y) < 52) {
          this.walkToAndInspect(b.sprite.x, b.sprite.y, () => {
            this.eventsBus.emit('inspect-bush', b.data);
          });
          return;
        }
      }
      // Otherwise walk to clamped point on the island
      const clamped = this.clampToIsland(wx, wy);
      this.setMoveTarget(clamped.x, clamped.y, null);
    } else {
      // Malay Archipelago: check if tapped on a fauna island
      for (const fa of this.faunaActors) {
        if (Phaser.Math.Distance.Between(wx, wy, fa.sprite.x, fa.sprite.y) < 88) {
          // Sail to coastal landing near island
          const angle = Phaser.Math.Angle.Between(fa.sprite.x, fa.sprite.y, this.playerSprite.x, this.playerSprite.y);
          const dockX = fa.sprite.x + Math.cos(angle) * 112;
          const dockY = fa.sprite.y + Math.sin(angle) * 86;
          this.walkToAndInspect(dockX, dockY, () => {
            this.eventsBus.emit('inspect-fauna', fa.data);
          });
          return;
        }
      }
      // Otherwise sail to sea coordinates
      const cx = Phaser.Math.Clamp(wx, 90, WORLD_W - 90);
      const cy = Phaser.Math.Clamp(wy, 90, WORLD_H - 90);
      this.setMoveTarget(cx, cy, null);
    }
  }

  private walkToAndInspect(tx: number, ty: number, onArrive: () => void): void {
    const dist = Phaser.Math.Distance.Between(this.playerSprite.x, this.playerSprite.y, tx, ty);
    if (dist < 85) {
      onArrive();
    } else {
      const clamped = this.expedition === 'galapagos' ? this.clampToIsland(tx, ty) : { x: tx, y: ty };
      this.setMoveTarget(clamped.x, clamped.y, onArrive);
    }
  }

  private setMoveTarget(x: number, y: number, onArrive: (() => void) | null): void {
    this.moveTarget = { x, y };
    this.pendingInspect = onArrive;
    this.targetMarker.setPosition(x, y).setVisible(true);
    if (!this.hasMovedOnce) {
      this.hasMovedOnce = true;
      this.eventsBus.emit('player-moved');
    }
  }

  private clampToIsland(x: number, y: number): { x: number; y: number } {
    const dx = x - ISLAND_CX;
    const dy = y - ISLAND_CY;
    const norm = (dx * dx) / ((ISLAND_RX - 36) * (ISLAND_RX - 36)) + (dy * dy) / ((ISLAND_RY - 34) * (ISLAND_RY - 34));
    if (norm <= 1) return { x, y };
    const s = 1 / Math.sqrt(norm);
    return { x: ISLAND_CX + dx * s, y: ISLAND_CY + dy * s };
  }

  public markFinchMeasured(finchId: string): void {
    const actor = this.finches.find((f) => f.data.id === finchId);
    if (!actor) return;
    actor.data.measured = true;
    actor.badge.setText(`✓ ${actor.data.beakDepthMm.toFixed(1)} mm`).setVisible(true);
  }

  public markBushInspected(bushId: string): void {
    const actor = this.bushes.find((b) => b.data.id === bushId);
    if (!actor) return;
    actor.data.inspected = true;
    actor.label.setText(
      actor.data.withered
        ? '✓ Withered Soft Seeds'
        : actor.data.type === 'soft'
          ? '✓ Soft Seeds (2.5 N)'
          : '✓ Hard Seeds (14.5 N)',
    );
  }

  public markFaunaObserved(speciesId: string): void {
    const actor = this.faunaActors.find((f) => f.data.id === speciesId);
    if (!actor) return;
    actor.data.observed = true;
    actor.data.classifiedCorrectly = true;
    actor.ring.setFillStyle(0x3f6a47, 0.24).setStrokeStyle(2.5, 0x26442c, 0.95);
    actor.label.setText(
      `✓ ${actor.data.name} (${actor.data.realm === 'asian' ? 'Asian' : 'Australian'})`,
    );
  }

  public inspectNearest(): void {
    if (this.screenMode !== 'playing' || this.pausedForModal) return;
    if (this.expedition === 'galapagos') {
      let bestDist = 115;
      let bestAction: (() => void) | null = null;
      for (const f of this.finches) {
        const d = Phaser.Math.Distance.Between(this.playerSprite.x, this.playerSprite.y, f.sprite.x, f.sprite.y);
        if (d < bestDist) {
          bestDist = d;
          bestAction = () => this.eventsBus.emit('inspect-finch', f.data);
        }
      }
      for (const b of this.bushes) {
        const d = Phaser.Math.Distance.Between(this.playerSprite.x, this.playerSprite.y, b.sprite.x, b.sprite.y);
        if (d < bestDist) {
          bestDist = d;
          bestAction = () => this.eventsBus.emit('inspect-bush', b.data);
        }
      }
      if (bestAction) bestAction();
    } else {
      let bestDist = 175;
      let bestFauna: FaunaActor | null = null;
      for (const fa of this.faunaActors) {
        const d = Phaser.Math.Distance.Between(this.playerSprite.x, this.playerSprite.y, fa.sprite.x, fa.sprite.y);
        if (d < bestDist) {
          bestDist = d;
          bestFauna = fa;
        }
      }
      if (bestFauna) {
        this.eventsBus.emit('inspect-fauna', bestFauna.data);
      }
    }
  }

  public stepSimulation(dt: number): void {
    this.elapsedTime += dt;

    // Gentle ocean drift
    this.oceanTile.tilePositionX += dt * 7;
    this.oceanTile.tilePositionY += dt * 3;

    // Title screen gentle ambient camera drift
    if (this.screenMode === 'title') {
      const cx = ISLAND_CX + Math.sin(this.elapsedTime * 0.25) * 42;
      const cy = ISLAND_CY + Math.cos(this.elapsedTime * 0.2) * 24;
      this.cameras.main.centerOn(cx, cy);
    }

    // Animate dust/pollen motes
    for (const m of this.dustMotes) {
      m.obj.x += m.vx * dt * (this.season === 'drought' ? 2.1 : 0.8);
      m.obj.y += m.vy * dt;
      if (m.obj.x > WORLD_W) m.obj.x = 20;
      if (m.obj.y < 20) m.obj.y = WORLD_H - 20;
      if (m.obj.y > WORLD_H - 20) m.obj.y = 20;
      m.obj.setFillStyle(this.season === 'drought' ? 0xe5b869 : 0xfdf6e3, this.season === 'drought' ? 0.55 : 0.35);
    }

    // Animate Galapagos finches hopping gently
    if (this.expedition === 'galapagos') {
      for (const f of this.finches) {
        f.waitTimer -= dt;
        const dx = f.targetX - f.sprite.x;
        const dy = f.targetY - f.sprite.y;
        const dist = Math.hypot(dx, dy);

        if (dist > 6) {
          const spd = f.data.struggling ? 24 : 52;
          f.sprite.x += (dx / dist) * spd * dt;
          f.sprite.y += (dy / dist) * spd * dt;
          f.sprite.setFlipX(dx < 0);
          f.hopPhase += dt * 11;
          f.sprite.y += Math.sin(f.hopPhase) * 0.35;
        } else if (f.waitTimer <= 0) {
          // Pick a new nearby spot on the island (preferring non-withered bushes!)
          const aliveBushes = this.bushes.filter((b) => !b.data.withered);
          if (aliveBushes.length > 0 && Math.random() < 0.65) {
            const b = Phaser.Utils.Array.GetRandom(aliveBushes);
            const pt = this.clampToIsland(b.data.x + Phaser.Math.Between(-65, 65), b.data.y + Phaser.Math.Between(-50, 50));
            f.targetX = pt.x;
            f.targetY = pt.y;
          } else {
            const pt = this.clampToIsland(
              f.sprite.x + Phaser.Math.Between(-130, 130),
              f.sprite.y + Phaser.Math.Between(-100, 100),
            );
            f.targetX = pt.x;
            f.targetY = pt.y;
          }
          f.waitTimer = Phaser.Math.FloatBetween(1.4, 3.8);
        }

        f.data.x = f.sprite.x;
        f.data.y = f.sprite.y;
        f.badge.setPosition(f.sprite.x, f.sprite.y - 34);
        f.statusTag.setPosition(f.sprite.x, f.sprite.y + 26);
      }
    }

    // Animate Malay fauna gentle breathing
    if (this.expedition === 'malay') {
      for (const fa of this.faunaActors) {
        fa.bobPhase += dt * 2.2;
        fa.sprite.y = fa.data.y - 6 + Math.sin(fa.bobPhase) * 2.5;
      }
      // Pulse trench buoys during plotting
      if (this.plottingWallace) {
        const pulse = 1 + Math.sin(this.elapsedTime * 5) * 0.14;
        for (const b of this.buoys) {
          if (!b.linked) b.ring.setScale(pulse);
        }
      }
    }

    // Player movement & interaction when playing
    if (this.screenMode === 'playing' && !this.pausedForModal && !this.plottingWallace) {
      this.updatePlayerMovement(dt);
      this.updateNearestPrompt();
    } else {
      this.promptText.setVisible(false);
    }

    // Draw sailing wakes in Malay Archipelago
    this.wakeGraphics.clear();
    if (this.expedition === 'malay') {
      for (let i = this.wakePoints.length - 1; i >= 0; i--) {
        const wp = this.wakePoints[i];
        wp.alpha -= dt * 0.65;
        if (wp.alpha <= 0) {
          this.wakePoints.splice(i, 1);
          continue;
        }
        this.wakeGraphics.lineStyle(2, 0xfdf9ef, wp.alpha * 0.7);
        this.wakeGraphics.strokeCircle(wp.x, wp.y, 10 + (1 - wp.alpha) * 18);
      }
    }
  }

  private updatePlayerMovement(dt: number): void {
    let vx = 0;
    let vy = 0;

    if (this.cursors) {
      if (this.cursors.left.isDown || this.keysWASD.A.isDown) vx -= 1;
      if (this.cursors.right.isDown || this.keysWASD.D.isDown) vx += 1;
      if (this.cursors.up.isDown || this.keysWASD.W.isDown) vy -= 1;
      if (this.cursors.down.isDown || this.keysWASD.S.isDown) vy += 1;

      if (
        Phaser.Input.Keyboard.JustDown(this.keysWASD.SPACE) ||
        Phaser.Input.Keyboard.JustDown(this.keysWASD.E)
      ) {
        this.inspectNearest();
      }
    }

    // Hardware Gamepad support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const pad of pads) {
      if (!pad) continue;
      if (Math.abs(pad.axes[0] ?? 0) > 0.25) vx += pad.axes[0];
      if (Math.abs(pad.axes[1] ?? 0) > 0.25) vy += pad.axes[1];
      if (pad.buttons[0]?.pressed) this.inspectNearest();
      break;
    }

    const speed = this.expedition === 'galapagos' ? 210 : 235;

    if (Math.abs(vx) > 0.05 || Math.abs(vy) > 0.05) {
      this.moveTarget = null;
      this.pendingInspect = null;
      this.targetMarker.setVisible(false);
      const len = Math.hypot(vx, vy);
      vx /= len;
      vy /= len;
      if (!this.hasMovedOnce) {
        this.hasMovedOnce = true;
        this.eventsBus.emit('player-moved');
      }
    } else if (this.moveTarget) {
      const dx = this.moveTarget.x - this.playerSprite.x;
      const dy = this.moveTarget.y - this.playerSprite.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 14) {
        this.moveTarget = null;
        this.targetMarker.setVisible(false);
        if (this.pendingInspect) {
          const fn = this.pendingInspect;
          this.pendingInspect = null;
          fn();
        }
      } else {
        vx = dx / dist;
        vy = dy / dist;
      }
    }

    if (vx !== 0 || vy !== 0) {
      let nx = this.playerSprite.x + vx * speed * dt;
      let ny = this.playerSprite.y + vy * speed * dt;
      if (this.expedition === 'galapagos') {
        const clamped = this.clampToIsland(nx, ny);
        nx = clamped.x;
        ny = clamped.y;
        this.playerSprite.setFlipX(vx < -0.05);
      } else {
        nx = Phaser.Math.Clamp(nx, 70, WORLD_W - 70);
        ny = Phaser.Math.Clamp(ny, 70, WORLD_H - 70);
        const targetAngle = Math.atan2(vy, vx) + Math.PI / 2;
        this.playerSprite.rotation = Phaser.Math.Angle.RotateTo(this.playerSprite.rotation, targetAngle, dt * 6);
        if (Math.random() < dt * 8) {
          this.wakePoints.push({ x: this.playerSprite.x, y: this.playerSprite.y, alpha: 0.85 });
          this.eventsBus.emit('ship-sail-wake');
        }
      }
      this.playerSprite.setPosition(nx, ny);
      this.playerCompass.setPosition(nx, ny);
    }
  }

  private updateNearestPrompt(): void {
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    const verb = isTouch ? 'Tap' : 'Space / Click';

    if (this.expedition === 'galapagos') {
      let closest: { x: number; y: number; text: string; dist: number } | null = null;
      for (const f of this.finches) {
        const d = Phaser.Math.Distance.Between(this.playerSprite.x, this.playerSprite.y, f.sprite.x, f.sprite.y);
        if (d < 95 && (!closest || d < closest.dist)) {
          closest = {
            x: f.sprite.x,
            y: f.sprite.y - 36,
            text: `${verb}: Measure Finch`,
            dist: d,
          };
        }
      }
      for (const b of this.bushes) {
        const d = Phaser.Math.Distance.Between(this.playerSprite.x, this.playerSprite.y, b.sprite.x, b.sprite.y);
        if (d < 95 && (!closest || d < closest.dist)) {
          closest = {
            x: b.sprite.x,
            y: b.sprite.y - 44,
            text: `${verb}: Inspect ${b.data.type === 'soft' ? 'Soft' : 'Hard'} Seeds`,
            dist: d,
          };
        }
      }
      if (closest) {
        this.promptText.setPosition(closest.x, closest.y).setText(closest.text).setVisible(true);
      } else {
        this.promptText.setVisible(false);
      }
    } else {
      let closest: { x: number; y: number; text: string; dist: number } | null = null;
      for (const fa of this.faunaActors) {
        const d = Phaser.Math.Distance.Between(this.playerSprite.x, this.playerSprite.y, fa.sprite.x, fa.sprite.y);
        if (d < 160 && (!closest || d < closest.dist)) {
          closest = {
            x: fa.sprite.x,
            y: fa.sprite.y - 52,
            text: `${verb}: Observe ${fa.data.name}`,
            dist: d,
          };
        }
      }
      if (closest) {
        this.promptText.setPosition(closest.x, closest.y).setText(closest.text).setVisible(true);
      } else {
        this.promptText.setVisible(false);
      }
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }
}
