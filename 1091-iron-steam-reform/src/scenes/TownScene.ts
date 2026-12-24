import Phaser from 'phaser';
import {
  COSTS,
  GRID_COLS,
  GRID_ROWS,
  TILE_SIZE,
  TUTORIAL_STEPS,
  isWaterTile,
} from '../data';
import type { GameAudio } from '../audio';
import type { TownSimulation } from '../simulation';
import type { SimEvent } from '../types';

interface TrainAgent {
  sprite: Phaser.GameObjects.Image;
  pathIndex: number;
  progress: number;
  dir: 1 | -1;
  puffTimer: number;
}

interface FloatingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: number;
}

export interface SceneCallbacks {
  onSimChanged: () => void;
  onTileInspect: (x: number, y: number) => void;
  onSimEvents: (events: SimEvent[]) => void;
}

export class TownScene extends Phaser.Scene {
  private sim!: TownSimulation;
  private audio!: GameAudio;
  private cb!: SceneCallbacks;

  private worldWidth = GRID_COLS * TILE_SIZE;
  private worldHeight = GRID_ROWS * TILE_SIZE;

  private meadowTile!: Phaser.GameObjects.TileSprite;
  private waterTile!: Phaser.GameObjects.TileSprite;
  private gridGraphics!: Phaser.GameObjects.Graphics;
  private railGraphics!: Phaser.GameObjects.Graphics;
  private sewerGraphics!: Phaser.GameObjects.Graphics;
  private overlayGraphics!: Phaser.GameObjects.Graphics;
  private particleGraphics!: Phaser.GameObjects.Graphics;
  private atmosphereRect!: Phaser.GameObjects.Rectangle;

  private buildingSprites = new Map<string, Phaser.GameObjects.Image>();
  private schoolSprites = new Map<string, Phaser.GameObjects.Image>();
  private districtLabels = new Map<string, Phaser.GameObjects.Text>();
  private trains: TrainAgent[] = [];
  private particles: FloatingParticle[] = [];

  private hoverTile: { x: number; y: number } | null = null;
  private isDraggingBuild = false;
  private isDraggingPan = false;
  private lastDragTile: { x: number; y: number } | null = null;
  private panStartX = 0;
  private panStartY = 0;
  private camStartX = 0;
  private camStartY = 0;

  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd?: { W: Phaser.Input.Keyboard.Key; A: Phaser.Input.Keyboard.Key; S: Phaser.Input.Keyboard.Key; D: Phaser.Input.Keyboard.Key };

  private animTime = 0;
  private smokeTimer = 0;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'TownScene' });
  }

  public configure(sim: TownSimulation, audio: GameAudio, cb: SceneCallbacks): void {
    this.sim = sim;
    this.audio = audio;
    this.cb = cb;
  }

  public preload(): void {
    this.load.image('terrain_meadow', 'assets/backgrounds/terrain_meadow.png');
    this.load.image('terrain_water', 'assets/backgrounds/terrain_water.png');
    this.load.image('coal_deposit', 'assets/sprites/coal_deposit.png');
    this.load.image('coal_mine', 'assets/sprites/coal_mine.png');
    this.load.image('textile_mill', 'assets/sprites/textile_mill.png');
    this.load.image('town_district', 'assets/sprites/town_district.png');
    this.load.image('clinic', 'assets/sprites/clinic.png');
    this.load.image('outfall', 'assets/sprites/outfall.png');
    this.load.image('schoolhouse', 'assets/sprites/schoolhouse.png');
    this.load.image('locomotive', 'assets/sprites/locomotive.png');
  }

  public create(): void {
    // Reset local display maps cleanly on restart
    this.buildingSprites.clear();
    this.schoolSprites.clear();
    this.districtLabels.clear();
    this.trains = [];
    this.particles = [];
    this.hoverTile = null;
    this.isDraggingBuild = false;
    this.isDraggingPan = false;

    this.cameras.main.setBackgroundColor('#1b242c');

    // 1. Seamless Meadow & Water Layers
    this.meadowTile = this.add
      .tileSprite(0, 0, this.worldWidth, this.worldHeight, 'terrain_meadow')
      .setOrigin(0, 0)
      .setDepth(0);

    // River covers bottom band (y = 9..10) plus gentle riverbanks at (0..1, 8) and (14..15, 8)
    this.waterTile = this.add
      .tileSprite(0, 9 * TILE_SIZE, this.worldWidth, 2 * TILE_SIZE, 'terrain_water')
      .setOrigin(0, 0)
      .setDepth(2);

    this.add
      .tileSprite(0, 8 * TILE_SIZE, 2 * TILE_SIZE, TILE_SIZE, 'terrain_water')
      .setOrigin(0, 0)
      .setDepth(2);
    this.add
      .tileSprite(14 * TILE_SIZE, 8 * TILE_SIZE, 2 * TILE_SIZE, TILE_SIZE, 'terrain_water')
      .setOrigin(0, 0)
      .setDepth(2);

    // Mask/carve river shoreline cleanly with a graphics layer
    this.gridGraphics = this.add.graphics().setDepth(4);
    this.railGraphics = this.add.graphics().setDepth(10);
    this.sewerGraphics = this.add.graphics().setDepth(28);
    this.particleGraphics = this.add.graphics().setDepth(38);
    this.overlayGraphics = this.add.graphics().setDepth(42);

    // Full-map dynamic soot-to-sunlight atmospheric tint
    this.atmosphereRect = this.add
      .rectangle(this.worldWidth / 2, this.worldHeight / 2, this.worldWidth + 600, this.worldHeight + 600, 0x221e1a, 0.24)
      .setDepth(45);

    this.drawBaseTerrainAndGrid();
    this.syncVisualsFromSim();
    this.setupInput();
    this.fitCameraToViewport();

    this.resizeHandler = () => this.fitCameraToViewport();
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
    });
  }

  private drawBaseTerrainAndGrid(): void {
    const g = this.gridGraphics;
    g.clear();

    // Stone embankment edging wherever land borders water
    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        const px = x * TILE_SIZE;
        const py = y * TILE_SIZE;
        if (isWaterTile(x, y)) {
          if (y > 0 && !isWaterTile(x, y - 1)) {
            g.fillStyle(0x524c41, 0.9);
            g.fillRect(px, py, TILE_SIZE, 6);
            g.fillStyle(0x1b2f3b, 0.38);
            g.fillRect(px, py + 6, TILE_SIZE, 6);
          }
          if (x > 0 && !isWaterTile(x - 1, y)) {
            g.fillStyle(0x524c41, 0.9);
            g.fillRect(px, py, 6, TILE_SIZE);
          }
          if (x < GRID_COLS - 1 && !isWaterTile(x + 1, y)) {
            g.fillStyle(0x524c41, 0.9);
            g.fillRect(px + TILE_SIZE - 6, py, 6, TILE_SIZE);
          }
        }
      }
    }

    // Crisp subtle Victorian survey blueprint grid lines
    g.lineStyle(1, 0x26313a, 0.24);
    for (let x = 0; x <= GRID_COLS; x++) {
      g.beginPath();
      g.moveTo(x * TILE_SIZE, 0);
      g.lineTo(x * TILE_SIZE, this.worldHeight);
      g.strokePath();
    }
    for (let y = 0; y <= GRID_ROWS; y++) {
      g.beginPath();
      g.moveTo(0, y * TILE_SIZE);
      g.lineTo(this.worldWidth, y * TILE_SIZE);
      g.strokePath();
    }

    // Map border frame
    g.lineStyle(3, 0xd4a44c, 0.65);
    g.strokeRect(1.5, 1.5, this.worldWidth - 3, this.worldHeight - 3);
  }

  private fitCameraToViewport(): void {
    const cam = this.cameras.main;
    if (!cam) return;
    const vw = this.scale.width;
    const vh = this.scale.height;

    // Reserve vertical space for top HUD and bottom toolbar
    const topPad = vw < 720 ? 74 : 68;
    const bottomPad = vw < 720 ? 82 : 84;
    const availW = Math.max(200, vw - 24);
    const availH = Math.max(180, vh - topPad - bottomPad);

    const zoomX = availW / this.worldWidth;
    const zoomY = availH / this.worldHeight;
    const fitZoom = Math.min(zoomX, zoomY);
    const clampedZoom = Phaser.Math.Clamp(fitZoom, 0.42, 1.35);

    cam.setZoom(clampedZoom);
    // Offset vertical center slightly so map sits cleanly between top HUD and bottom toolbar
    const verticalOffsetWorld = (topPad - bottomPad) * 0.5 / clampedZoom;
    cam.centerOn(this.worldWidth / 2, this.worldHeight / 2 - verticalOffsetWorld);
  }

  private setupInput(): void {
    this.input.mouse?.disableContextMenu();

    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      };
    }

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.sim.screen !== 'playing') return;
      this.audio.unlockAndStartBgm();

      // Right-click, middle-click, or Pan tool drags camera
      if (pointer.rightButtonDown() || pointer.middleButtonDown() || this.sim.activeTool === 'pan') {
        this.isDraggingPan = true;
        this.panStartX = pointer.x;
        this.panStartY = pointer.y;
        this.camStartX = this.cameras.main.scrollX;
        this.camStartY = this.cameras.main.scrollY;
        const tilePos = this.pointerToTile(pointer);
        if (tilePos && this.sim.activeTool === 'pan') {
          this.cb.onTileInspect(tilePos.x, tilePos.y);
        }
        return;
      }

      const tilePos = this.pointerToTile(pointer);
      if (!tilePos) return;

      // If clicking directly on a Town District while not placing a sewer pipe, inspect it!
      const tile = this.sim.getTile(tilePos.x, tilePos.y);
      if (tile?.building === 'town_district' && this.sim.activeTool !== 'sewer') {
        this.cb.onTileInspect(tilePos.x, tilePos.y);
        this.audio.play('click', 0.5);
        return;
      }

      this.isDraggingBuild = true;
      this.lastDragTile = tilePos;
      this.tryBuildAt(tilePos.x, tilePos.y);
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.sim.screen !== 'playing') return;

      if (this.isDraggingPan && pointer.isDown) {
        const zoom = this.cameras.main.zoom;
        const dx = (this.panStartX - pointer.x) / zoom;
        const dy = (this.panStartY - pointer.y) / zoom;
        this.cameras.main.scrollX = this.camStartX + dx;
        this.cameras.main.scrollY = this.camStartY + dy;
        this.clampCamera();
        return;
      }

      const tilePos = this.pointerToTile(pointer);
      this.hoverTile = tilePos;

      if (
        this.isDraggingBuild &&
        pointer.isDown &&
        tilePos &&
        (this.sim.activeTool === 'rail' ||
          this.sim.activeTool === 'sewer' ||
          this.sim.activeTool === 'bulldoze')
      ) {
        if (!this.lastDragTile || this.lastDragTile.x !== tilePos.x || this.lastDragTile.y !== tilePos.y) {
          this.dragLineBuild(this.lastDragTile ?? tilePos, tilePos);
          this.lastDragTile = tilePos;
        }
      }
    });

    this.input.on('pointerup', () => {
      this.isDraggingBuild = false;
      this.isDraggingPan = false;
      this.lastDragTile = null;
    });

    this.input.on(
      'wheel',
      (_pointer: Phaser.Input.Pointer, _gos: unknown, _dx: number, deltaY: number) => {
        if (this.sim.screen !== 'playing') return;
        const cam = this.cameras.main;
        const nextZoom = Phaser.Math.Clamp(cam.zoom - deltaY * 0.0008, 0.48, 1.8);
        cam.setZoom(nextZoom);
        this.clampCamera();
      },
    );
  }

  private clampCamera(): void {
    const cam = this.cameras.main;
    const margin = 220;
    cam.scrollX = Phaser.Math.Clamp(cam.scrollX, -margin, this.worldWidth - cam.width + margin);
    cam.scrollY = Phaser.Math.Clamp(cam.scrollY, -margin, this.worldHeight - cam.height + margin);
  }

  private pointerToTile(pointer: Phaser.Input.Pointer): { x: number; y: number } | null {
    const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
    const tx = Math.floor(worldPt.x / TILE_SIZE);
    const ty = Math.floor(worldPt.y / TILE_SIZE);
    if (!this.sim.inBounds(tx, ty)) return null;
    return { x: tx, y: ty };
  }

  private dragLineBuild(from: { x: number; y: number }, to: { x: number; y: number }): void {
    // Step orthogonally so fast drags leave connected L-shaped rail/sewer paths without diagonal gaps
    let cx = from.x;
    let cy = from.y;
    let guard = 0;
    while ((cx !== to.x || cy !== to.y) && guard < 24) {
      if (Math.abs(to.x - cx) >= Math.abs(to.y - cy)) {
        cx += Math.sign(to.x - cx);
      } else {
        cy += Math.sign(to.y - cy);
      }
      this.tryBuildAt(cx, cy);
      guard++;
    }
  }

  private tryBuildAt(x: number, y: number): void {
    const tool = this.sim.activeTool;
    const ok = this.sim.place(x, y, tool);
    if (!ok) return;

    const wx = x * TILE_SIZE + TILE_SIZE / 2;
    const wy = y * TILE_SIZE + TILE_SIZE / 2;

    if (tool === 'rail') {
      this.audio.play('rail', 0.65);
      this.spawnFloatText(wx, wy - 10, `-£${COSTS.rail}`, '#efc46d');
    } else if (tool === 'sewer') {
      this.audio.play('pipe', 0.65);
      this.spawnFloatText(wx, wy - 10, `-£${COSTS.sewer}`, '#7cf2f2');
    } else if (tool === 'bulldoze') {
      this.audio.play('click', 0.6);
      this.spawnFloatText(wx, wy - 10, 'Cleared', '#d7cdb8');
    } else if (tool === 'coal_mine' || tool === 'textile_mill' || tool === 'clinic') {
      this.audio.play('build', 0.75);
      this.spawnFloatText(wx, wy - 14, `-£${COSTS[tool]}`, '#efc46d');
    }

    this.syncVisualsFromSim();
    this.cb.onSimChanged();
  }

  public spawnFloatText(x: number, y: number, text: string, color = '#efc46d'): void {
    const label = this.add
      .text(x, y, text, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        color,
        stroke: '#141b21',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(50);

    this.tweens.add({
      targets: label,
      y: y - 28,
      alpha: 0,
      duration: 950,
      ease: 'Cubic.easeOut',
      onComplete: () => label.destroy(),
    });
  }

  public syncVisualsFromSim(): void {
    const activeKeys = new Set<string>();

    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        const tile = this.sim.tiles[y][x];
        const k = `${x},${y}`;
        const cx = x * TILE_SIZE + TILE_SIZE / 2;
        const cy = y * TILE_SIZE + TILE_SIZE / 2;

        let texKey: string | null = null;
        let depth = 16;
        let scale = (TILE_SIZE * 0.94) / 256;

        if (tile.building !== 'none') {
          texKey = tile.building;
          depth = 18;
        } else if (tile.terrain === 'coal_deposit') {
          texKey = 'coal_deposit';
          depth = 12;
          scale = (TILE_SIZE * 0.88) / 256;
        }

        if (texKey) {
          activeKeys.add(k);
          let spr = this.buildingSprites.get(k);
          if (!spr) {
            spr = this.add.image(cx, cy, texKey).setOrigin(0.5).setDepth(depth).setScale(scale);
            this.buildingSprites.set(k, spr);
          } else {
            if (spr.texture.key !== texKey) spr.setTexture(texKey);
            spr.setDepth(depth).setScale(scale);
          }

          // Subtle red warning tint on cholera-struck districts
          if (tile.building === 'town_district') {
            const dist = this.sim.getDistrictAt(x, y);
            if (dist?.status === 'cholera') {
              spr.setTint(0xff9a9a);
            } else if (dist?.status === 'warning') {
              spr.setTint(0xffe0a8);
            } else {
              spr.clearTint();
            }
          } else if (tile.building === 'textile_mill' && !tile.millActive) {
            spr.setTint(0xb5bec7);
          } else {
            spr.clearTint();
          }
        }
      }
    }

    // Destroy removed building sprites
    for (const [k, spr] of this.buildingSprites.entries()) {
      if (!activeKeys.has(k)) {
        spr.destroy();
        this.buildingSprites.delete(k);
      }
    }

    // District labels & Schoolhouse mini-wings when Child-Schooling Laws pass
    const hasSchools = this.sim.enactedReforms.has('child_schooling');
    for (const d of this.sim.districts) {
      const cx = d.x * TILE_SIZE + TILE_SIZE / 2;
      const cy = d.y * TILE_SIZE + TILE_SIZE / 2;

      let lbl = this.districtLabels.get(d.id);
      if (!lbl) {
        lbl = this.add
          .text(cx, cy - TILE_SIZE * 0.56, d.name, {
            fontFamily: 'Spectral, Georgia, serif',
            fontSize: '12px',
            fontStyle: 'bold',
            color: '#f7efd8',
            backgroundColor: 'rgba(20, 28, 36, 0.84)',
            padding: { x: 5, y: 2 },
          })
          .setOrigin(0.5)
          .setDepth(34);
        this.districtLabels.set(d.id, lbl);
      }

      if (hasSchools && !this.schoolSprites.has(d.id)) {
        const sch = this.add
          .image(cx + 22, cy - 18, 'schoolhouse')
          .setScale(26 / 256)
          .setDepth(24);
        this.schoolSprites.set(d.id, sch);
      } else if (!hasSchools && this.schoolSprites.has(d.id)) {
        this.schoolSprites.get(d.id)?.destroy();
        this.schoolSprites.delete(d.id);
      }
    }

    this.syncTrains();
    this.drawRails();
    this.drawSewers();
  }

  private syncTrains(): void {
    const needed = this.sim.railPaths.length;
    while (this.trains.length < needed) {
      const idx = this.trains.length;
      const sprite = this.add
        .image(0, 0, 'locomotive')
        .setOrigin(0.5)
        .setScale(46 / 256)
        .setDepth(22);
      this.trains.push({
        sprite,
        pathIndex: idx,
        progress: (idx * 0.37) % 1,
        dir: 1,
        puffTimer: 0,
      });
    }
    while (this.trains.length > needed) {
      const popped = this.trains.pop();
      popped?.sprite.destroy();
    }
  }

  private drawRails(): void {
    const g = this.railGraphics;
    g.clear();

    const isRailLike = (x: number, y: number): boolean => {
      const t = this.sim.getTile(x, y);
      if (!t) return false;
      return (
        t.hasRail ||
        t.building === 'coal_mine' ||
        t.building === 'textile_mill' ||
        t.building === 'town_district'
      );
    };

    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        const t = this.sim.tiles[y][x];
        if (!t.hasRail) continue;

        const cx = x * TILE_SIZE + TILE_SIZE / 2;
        const cy = y * TILE_SIZE + TILE_SIZE / 2;
        const n = isRailLike(x, y - 1);
        const s = isRailLike(x, y + 1);
        const e = isRailLike(x + 1, y);
        const w = isRailLike(x - 1, y);

        // Gravel ballast bed
        g.fillStyle(0x524c44, 0.72);
        g.fillRect(cx - 10, cy - 10, 20, 20);
        if (n) g.fillRect(cx - 10, y * TILE_SIZE, 20, TILE_SIZE / 2);
        if (s) g.fillRect(cx - 10, cy, 20, TILE_SIZE / 2);
        if (w) g.fillRect(x * TILE_SIZE, cy - 10, TILE_SIZE / 2, 20);
        if (e) g.fillRect(cx, cy - 10, TILE_SIZE / 2, 20);

        // Wooden ties
        g.lineStyle(3, 0x3b2c20, 1);
        const drawArm = (dx: number, dy: number) => {
          for (let step = 6; step <= TILE_SIZE / 2 - 2; step += 8) {
            const px = cx + dx * step;
            const py = cy + dy * step;
            g.beginPath();
            if (dx !== 0) {
              g.moveTo(px, py - 8);
              g.lineTo(px, py + 8);
            } else {
              g.moveTo(px - 8, py);
              g.lineTo(px + 8, py);
            }
            g.strokePath();
          }
          // Twin iron rails
          g.lineStyle(2, 0xcad3dc, 0.95);
          if (dx !== 0) {
            g.lineBetween(cx, cy - 5, cx + dx * (TILE_SIZE / 2), cy - 5);
            g.lineBetween(cx, cy + 5, cx + dx * (TILE_SIZE / 2), cy + 5);
          } else {
            g.lineBetween(cx - 5, cy, cx - 5, cy + dy * (TILE_SIZE / 2));
            g.lineBetween(cx + 5, cy, cx + 5, cy + dy * (TILE_SIZE / 2));
          }
          g.lineStyle(3, 0x3b2c20, 1);
        };

        if (n) drawArm(0, -1);
        if (s) drawArm(0, 1);
        if (e) drawArm(1, 0);
        if (w) drawArm(-1, 0);

        if (!n && !s && !e && !w) {
          drawArm(1, 0);
          drawArm(-1, 0);
        }

        // Center iron tie-plate
        g.fillStyle(0x283138, 1);
        g.fillRect(cx - 6, cy - 6, 12, 12);
        g.fillStyle(0xd4a44c, 0.9);
        g.fillCircle(cx, cy, 2.5);
      }
    }
  }

  private drawSewers(): void {
    const g = this.sewerGraphics;
    g.clear();

    const showFullPipes = this.sim.sewerOverlay || this.sim.activeTool === 'sewer';

    if (showFullPipes) {
      // Subtle cyan blueprint tint over map when viewing underground pipes
      g.fillStyle(0x0c2430, 0.34);
      g.fillRect(0, 0, this.worldWidth, this.worldHeight);
    }

    const hasSewerAt = (x: number, y: number): boolean => {
      const t = this.sim.getTile(x, y);
      return Boolean(t && (t.hasSewer || t.building === 'outfall'));
    };

    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        const t = this.sim.tiles[y][x];
        if (!t.hasSewer) continue;

        const cx = x * TILE_SIZE + TILE_SIZE / 2;
        const cy = y * TILE_SIZE + TILE_SIZE / 2;

        if (!showFullPipes) {
          // Subtle iron manhole cover in surface mode
          g.fillStyle(t.sewerDrained ? 0x3ca6a6 : 0x73818c, 0.78);
          g.fillCircle(cx + 18, cy + 18, 5.5);
          g.lineStyle(1.5, 0x1b2228, 0.9);
          g.strokeCircle(cx + 18, cy + 18, 5.5);
          continue;
        }

        const pipeColor = t.sewerDrained ? 0x52e0e0 : 0xd49a52;
        const coreColor = t.sewerDrained ? 0xbefafa : 0xf4d4a4;

        g.lineStyle(11, 0x10212b, 0.9);
        if (hasSewerAt(x, y - 1)) g.lineBetween(cx, cy, cx, y * TILE_SIZE);
        if (hasSewerAt(x, y + 1)) g.lineBetween(cx, cy, cx, (y + 1) * TILE_SIZE);
        if (hasSewerAt(x - 1, y)) g.lineBetween(cx, cy, x * TILE_SIZE, cy);
        if (hasSewerAt(x + 1, y)) g.lineBetween(cx, cy, (x + 1) * TILE_SIZE, cy);

        g.lineStyle(6, pipeColor, 0.96);
        if (hasSewerAt(x, y - 1)) g.lineBetween(cx, cy, cx, y * TILE_SIZE);
        if (hasSewerAt(x, y + 1)) g.lineBetween(cx, cy, cx, (y + 1) * TILE_SIZE);
        if (hasSewerAt(x - 1, y)) g.lineBetween(cx, cy, x * TILE_SIZE, cy);
        if (hasSewerAt(x + 1, y)) g.lineBetween(cx, cy, (x + 1) * TILE_SIZE, cy);

        g.fillStyle(pipeColor, 1);
        g.fillCircle(cx, cy, 6.5);
        g.fillStyle(coreColor, 1);
        g.fillCircle(cx, cy, 2.5);
      }
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);
    this.animTime += dt;

    // Gentle water scroll
    this.waterTile.tilePositionX += dt * 11;

    // Keyboard panning
    if (this.sim.screen === 'playing' && !this.sim.paused) {
      const panSpeed = 320 / this.cameras.main.zoom;
      if (this.cursors?.left.isDown || this.wasd?.A.isDown) this.cameras.main.scrollX -= panSpeed * dt;
      if (this.cursors?.right.isDown || this.wasd?.D.isDown) this.cameras.main.scrollX += panSpeed * dt;
      if (this.cursors?.up.isDown || this.wasd?.W.isDown) this.cameras.main.scrollY -= panSpeed * dt;
      if (this.cursors?.down.isDown || this.wasd?.S.isDown) this.cameras.main.scrollY += panSpeed * dt;
      this.clampCamera();
    }

    // Step simulation
    if (this.sim.screen === 'playing' && !this.sim.paused) {
      this.sim.step(dt);
      const events = this.sim.drainEvents();
      if (events.length > 0) {
        this.handleSimEvents(events);
        this.cb.onSimEvents(events);
      }
    }

    this.updateTrains(dt);
    this.updateParticles(dt);
    this.updateAtmosphere();
    this.drawDynamicOverlays();
  }

  public handleSimEvents(events: SimEvent[]): void {
    for (const ev of events) {
      if (ev.type === 'profit' && ev.x !== undefined && ev.y !== undefined && ev.text) {
        this.spawnFloatText(ev.x * TILE_SIZE + 32, ev.y * TILE_SIZE + 14, ev.text, '#8ef0a8');
        this.audio.play('coin', 0.38);
      } else if (ev.type === 'outbreak_start' && ev.x !== undefined && ev.y !== undefined) {
        this.audio.play('alarm', 0.8);
        this.spawnFloatText(ev.x * TILE_SIZE + 32, ev.y * TILE_SIZE + 10, 'CHOLERA!', '#ff7676');
        this.syncVisualsFromSim();
      } else if (ev.type === 'outbreak_cured' && ev.x !== undefined && ev.y !== undefined) {
        this.audio.play('reform', 0.7);
        this.spawnFloatText(ev.x * TILE_SIZE + 32, ev.y * TILE_SIZE + 10, 'CURED ✓', '#7ae09b');
        this.syncVisualsFromSim();
      } else if (ev.type === 'reform_enacted') {
        this.audio.play('reform', 0.78);
        this.syncVisualsFromSim();
      }
    }
    this.cb.onSimChanged();
  }

  private updateTrains(dt: number): void {
    if (this.sim.paused && this.sim.screen === 'playing') return;
    for (let i = 0; i < this.trains.length; i++) {
      const tr = this.trains[i];
      const path = this.sim.railPaths[tr.pathIndex];
      if (!path || path.points.length < 2) continue;

      const totalSegs = path.points.length - 1;
      const speed = 1.65 / Math.max(1, totalSegs);
      tr.progress += tr.dir * speed * dt;
      if (tr.progress >= 1) {
        tr.progress = 1;
        tr.dir = -1;
      } else if (tr.progress <= 0) {
        tr.progress = 0;
        tr.dir = 1;
      }

      const scaled = tr.progress * totalSegs;
      const segIdx = Math.min(totalSegs - 1, Math.floor(scaled));
      const frac = scaled - segIdx;
      const p0 = path.points[segIdx];
      const p1 = path.points[segIdx + 1];

      const wx = (p0.x + (p1.x - p0.x) * frac) * TILE_SIZE + TILE_SIZE / 2;
      const wy = (p0.y + (p1.y - p0.y) * frac) * TILE_SIZE + TILE_SIZE / 2;
      tr.sprite.setPosition(wx, wy);

      const angle = Math.atan2((p1.y - p0.y) * tr.dir, (p1.x - p0.x) * tr.dir);
      tr.sprite.setRotation(angle);

      tr.puffTimer += dt;
      if (tr.puffTimer >= 0.32) {
        tr.puffTimer = 0;
        this.particles.push({
          x: wx,
          y: wy,
          vx: (Math.random() - 0.5) * 10,
          vy: -12 - Math.random() * 10,
          radius: 4,
          alpha: 0.7,
          life: 0,
          maxLife: 0.9,
          color: 0xf4f7fa,
        });
      }
    }
  }

  private updateParticles(dt: number): void {
    this.smokeTimer += dt;
    const hasCleanAir = this.sim.enactedReforms.has('clean_air_act');

    if (this.smokeTimer >= (hasCleanAir ? 0.55 : 0.22)) {
      this.smokeTimer = 0;
      for (let y = 0; y < GRID_ROWS; y++) {
        for (let x = 0; x < GRID_COLS; x++) {
          const t = this.sim.tiles[y][x];
          if (t.building === 'textile_mill' && t.millActive && this.particles.length < 90) {
            this.particles.push({
              x: x * TILE_SIZE + 14,
              y: y * TILE_SIZE + 14,
              vx: 10 + Math.random() * 8,
              vy: -14 - Math.random() * 8,
              radius: hasCleanAir ? 4.5 : 7.5,
              alpha: hasCleanAir ? 0.45 : 0.65,
              life: 0,
              maxLife: hasCleanAir ? 1.2 : 2.1,
              color: hasCleanAir ? 0xeef5f8 : 0x2a2724,
            });
          }
        }
      }
    }

    const g = this.particleGraphics;
    g.clear();
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const ratio = 1 - p.life / p.maxLife;
      const r = p.radius * (1 + (1 - ratio) * 1.1);
      g.fillStyle(p.color, p.alpha * ratio);
      g.fillCircle(p.x, p.y, r);
    }
  }

  private updateAtmosphere(): void {
    // Transition smoothly from dark industrial soot to warm sunlit rail town
    const sun = this.sim.sunlightFactor; // 0 = dark soot, 1 = clean sunlit
    if (sun < 0.5) {
      const sootStrength = (0.5 - sun) * 2; // 1 -> 0
      this.atmosphereRect.setFillStyle(0x1f1b18, 0.08 + sootStrength * 0.24);
    } else {
      const sunStrength = (sun - 0.5) * 2; // 0 -> 1
      this.atmosphereRect.setFillStyle(0xffe19c, 0.04 + sunStrength * 0.12);
    }
  }

  private drawDynamicOverlays(): void {
    const g = this.overlayGraphics;
    g.clear();

    const pulse = 0.55 + 0.45 * Math.sin(this.animTime * 4.5);

    // 1. District Hygiene Bars & Cholera Warning Badges
    for (const d of this.sim.districts) {
      const px = d.x * TILE_SIZE;
      const py = d.y * TILE_SIZE;
      const barW = TILE_SIZE - 12;
      const barH = 6;
      const bx = px + 6;
      const by = py + TILE_SIZE - 9;

      g.fillStyle(0x131a20, 0.85);
      g.fillRect(bx - 1, by - 1, barW + 2, barH + 2);

      const hColor = d.hygiene >= 70 ? 0x62d989 : d.hygiene >= 45 ? 0xf0be54 : 0xe85a5a;
      g.fillStyle(hColor, 1);
      g.fillRect(bx, by, (barW * Math.max(0, Math.min(100, d.hygiene))) / 100, barH);

      if (d.status === 'cholera') {
        g.lineStyle(3, 0xff4c4c, 0.55 + pulse * 0.45);
        g.strokeRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        // Cure progress ring if being treated
        if (d.cureProgress > 0) {
          g.fillStyle(0x52e0e0, 0.9);
          g.fillRect(bx, by - 6, (barW * d.cureProgress) / 100, 4);
        }
      } else if (d.status === 'warning') {
        g.lineStyle(2.5, 0xf2b544, 0.45 + pulse * 0.45);
        g.strokeRect(px + 3, py + 3, TILE_SIZE - 6, TILE_SIZE - 6);
      }
    }

    // 2. Disconnected Textile Mill indicator
    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        const t = this.sim.tiles[y][x];
        if (t.building === 'textile_mill' && !t.millActive) {
          g.lineStyle(2, 0xf0be54, 0.4 + pulse * 0.5);
          g.strokeRect(x * TILE_SIZE + 4, y * TILE_SIZE + 4, TILE_SIZE - 8, TILE_SIZE - 8);
        }
      }
    }

    // 3. Interactive Tutorial target highlight
    if (
      this.sim.screen === 'playing' &&
      !this.sim.tutorialComplete &&
      this.sim.tutorialStep < TUTORIAL_STEPS.length
    ) {
      const step = TUTORIAL_STEPS[this.sim.tutorialStep];
      g.lineStyle(3, 0xffe082, 0.5 + pulse * 0.5);
      for (const target of step.targetTiles) {
        g.strokeRoundedRect(
          target.x * TILE_SIZE + 4,
          target.y * TILE_SIZE + 4,
          TILE_SIZE - 8,
          TILE_SIZE - 8,
          6,
        );
      }
    }

    // 4. Hover cursor highlight
    if (this.hoverTile && this.sim.screen === 'playing' && this.sim.activeTool !== 'pan') {
      const check = this.sim.canPlace(this.hoverTile.x, this.hoverTile.y, this.sim.activeTool);
      const color = check.ok ? 0x7ae09b : 0xff6b6b;
      g.fillStyle(color, 0.22);
      g.fillRect(this.hoverTile.x * TILE_SIZE, this.hoverTile.y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      g.lineStyle(2.5, color, 0.95);
      g.strokeRect(
        this.hoverTile.x * TILE_SIZE + 1.5,
        this.hoverTile.y * TILE_SIZE + 1.5,
        TILE_SIZE - 3,
        TILE_SIZE - 3,
      );
    }
  }
}
