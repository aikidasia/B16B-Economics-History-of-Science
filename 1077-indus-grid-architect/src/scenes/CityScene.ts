import Phaser from 'phaser';
import { CitySimulation, GRID_COLS, GRID_ROWS } from '../simulation';
import type { TileData } from '../types';

const TILE_W = 104;
const TILE_H = 52;
const ELEV_STEP = 16;

interface VaporPuff {
  x: number;
  y: number;
  vy: number;
  vx: number;
  age: number;
  maxAge: number;
  radius: number;
}

interface WaterDroplet {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  t: number;
  speed: number;
}

interface ConfettiBit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: number;
  age: number;
  maxAge: number;
  size: number;
}

interface CitizenDot {
  x: number;
  y: number;
  tx: number;
  ty: number;
  tunicColor: number;
  phase: number;
}

export class CityScene extends Phaser.Scene {
  private sim!: CitySimulation;
  private isModalOpenFn: () => boolean = () => false;

  private terrainGfx!: Phaser.GameObjects.Graphics;
  private drainGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private overlayGfx!: Phaser.GameObjects.Graphics;

  private buildingSprites = new Map<string, Phaser.GameObjects.Image>();
  private elevLabels: Phaser.GameObjects.Text[] = [];
  private badgeTexts = new Map<string, Phaser.GameObjects.Text>();

  private vaporPuffs: VaporPuff[] = [];
  private waterDroplets: WaterDroplet[] = [];
  private confetti: ConfettiBit[] = [];
  private citizens: CitizenDot[] = [];

  private hoverTile: { row: number; col: number } | null = null;
  private traceLine: {
    from: { row: number; col: number };
    to: { row: number; col: number };
    timer: number;
  } | null = null;

  private isDragging = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private camStartX = 0;
  private camStartY = 0;
  private dragMoved = false;

  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd?: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
  };

  private animTime = 0;
  private resizeBound = false;

  constructor() {
    super({ key: 'CityScene' });
  }

  public attachSimulation(sim: CitySimulation, isModalOpenFn: () => boolean): void {
    this.sim = sim;
    this.isModalOpenFn = isModalOpenFn;
  }

  preload(): void {
    this.load.image('house', 'assets/sprites/house.png');
    this.load.image('great_bath', 'assets/sprites/great_bath.png');
    this.load.image('well', 'assets/sprites/well.png');
    this.load.image('market_stall', 'assets/sprites/market_stall.png');
    this.load.image('central_square', 'assets/sprites/central_square.png');
    this.load.image('palm_tree', 'assets/sprites/palm_tree.png');
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#d8b282');

    this.terrainGfx = this.add.graphics().setDepth(1);
    this.drainGfx = this.add.graphics().setDepth(2);
    this.fxGfx = this.add.graphics().setDepth(600);
    this.overlayGfx = this.add.graphics().setDepth(650);

    this.buildingSprites.clear();
    this.elevLabels = [];
    this.badgeTexts.clear();
    this.vaporPuffs = [];
    this.waterDroplets = [];
    this.confetti = [];
    this.citizens = [];
    this.isDragging = false;
    this.dragMoved = false;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.camStartX = 0;
    this.camStartY = 0;
    this.hoverTile = null;
    this.traceLine = null;

    this.createElevLabels();
    this.rebuildWorldVisuals();
    this.seedCitizens();
    this.centerCamera();

    // Input handlers
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.sim.screen !== 'playing' || this.isModalOpenFn()) return;
      this.isDragging = true;
      this.dragMoved = false;
      this.dragStartX = pointer.x;
      this.dragStartY = pointer.y;
      this.camStartX = this.cameras.main.scrollX;
      this.camStartY = this.cameras.main.scrollY;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.sim.screen !== 'playing' || this.isModalOpenFn()) {
        this.hoverTile = null;
        return;
      }
      if (this.isDragging && pointer.isDown) {
        const dx = pointer.x - this.dragStartX;
        const dy = pointer.y - this.dragStartY;
        if (Math.hypot(dx, dy) > 8) {
          this.dragMoved = true;
        }
        if (this.dragMoved) {
          const zoom = this.cameras.main.zoom;
          this.cameras.main.scrollX = this.camStartX - dx / zoom;
          this.cameras.main.scrollY = this.camStartY - dy / zoom;
        }
      }
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.hoverTile = this.screenToGrid(worldPt.x, worldPt.y);
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (this.sim.screen !== 'playing' || this.isModalOpenFn()) {
        this.isDragging = false;
        return;
      }
      const wasDrag = this.dragMoved;
      this.isDragging = false;
      this.dragMoved = false;
      if (!wasDrag) {
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        const cell = this.screenToGrid(worldPt.x, worldPt.y);
        if (cell) {
          this.sim.interactTile(cell.row, cell.col);
        }
      }
    });

    this.input.on('wheel', (_pointer: Phaser.Input.Pointer, _gos: unknown, _dx: number, dy: number) => {
      if (this.sim.screen !== 'playing' || this.isModalOpenFn()) return;
      const nextZoom = Phaser.Math.Clamp(this.cameras.main.zoom - dy * 0.0008, 0.52, 1.45);
      this.cameras.main.setZoom(nextZoom);
    });

    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      };
    }

    // Simulation listeners
    const onGridChanged = () => this.rebuildWorldVisuals();
    const onTileEffect = (row: number, col: number, kind: string) => {
      this.spawnTileEffect(row, col, kind);
    };
    const onTrace = (from: { row: number; col: number }, to: { row: number; col: number }) => {
      this.traceLine = { from, to, timer: 5.5 };
    };

    this.sim.on('gridChanged', onGridChanged);
    this.sim.on('tileEffect', onTileEffect);
    this.sim.on('tracePollution', onTrace);

    const onResize = () => this.applyResponsiveZoom();
    if (!this.resizeBound) {
      this.scale.on('resize', onResize);
      this.resizeBound = true;
    }

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.sim.off('gridChanged', onGridChanged);
      this.sim.off('tileEffect', onTileEffect);
      this.sim.off('tracePollution', onTrace);
      this.scale.off('resize', onResize);
      this.resizeBound = false;
    });
  }

  private gridToScreen(row: number, col: number, elevation = 0): { x: number; y: number } {
    const x = (col - row) * (TILE_W / 2);
    const y = (col + row) * (TILE_H / 2) - elevation * ELEV_STEP;
    return { x, y };
  }

  private screenToGrid(wx: number, wy: number): { row: number; col: number } | null {
    // Test elevated diamonds from front-to-back (higher row+col first) so elevated cliffs pick accurately
    let best: { row: number; col: number } | null = null;
    for (let r = GRID_ROWS - 1; r >= 0; r--) {
      for (let c = GRID_COLS - 1; c >= 0; c--) {
        const tile = this.sim.grid[r][c];
        const center = this.gridToScreen(r, c, tile.elevation);
        const dx = Math.abs(wx - center.x) / (TILE_W / 2);
        const dy = Math.abs(wy - center.y) / (TILE_H / 2);
        if (dx + dy <= 1.02) {
          best = { row: r, col: c };
          return best;
        }
      }
    }
    return best;
  }

  private centerCamera(): void {
    const centerPt = this.gridToScreen(5.4, 5.2, 1);
    this.cameras.main.centerOn(centerPt.x, centerPt.y + 30);
    this.applyResponsiveZoom();
  }

  private applyResponsiveZoom(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const minDim = Math.min(w, h);
    let zoom = 0.88;
    if (w < 500) {
      zoom = 0.56;
    } else if (minDim < 500) {
      zoom = 0.64;
    } else if (w < 920) {
      zoom = 0.74;
    }
    this.cameras.main.setZoom(zoom);
  }

  private createElevLabels(): void {
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const tile = this.sim.grid[r][c];
        if (tile.kind === 'river') continue;
        const pt = this.gridToScreen(r, c, tile.elevation);
        const txt = this.add
          .text(pt.x, pt.y + 6, `${tile.elevation}`, {
            fontFamily: 'VarelaRound, sans-serif',
            fontSize: '12px',
            color: '#4e2f1e',
            fontStyle: 'bold',
          })
          .setOrigin(0.5)
          .setAlpha(0.72)
          .setDepth(3);
        txt.setData('row', r);
        txt.setData('col', c);
        this.elevLabels.push(txt);
      }
    }
  }

  private rebuildWorldVisuals(): void {
    this.drawTerrainAndDrains();
    this.syncBuildingSprites();
    this.syncElevLabels();
  }

  private syncElevLabels(): void {
    const show = this.sim.showElevation;
    for (const lbl of this.elevLabels) {
      const r = lbl.getData('row') as number;
      const c = lbl.getData('col') as number;
      const t = this.sim.grid[r][c];
      const occupied = t.kind !== 'empty' || t.hasDrain;
      lbl.setVisible(show && !occupied);
    }
  }

  private fillPoly(
    gfx: Phaser.GameObjects.Graphics,
    pts: Array<{ x: number; y: number }>
  ): void {
    gfx.beginPath();
    gfx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      gfx.lineTo(pts[i].x, pts[i].y);
    }
    gfx.closePath();
    gfx.fillPath();
  }

  private strokePoly(
    gfx: Phaser.GameObjects.Graphics,
    pts: Array<{ x: number; y: number }>
  ): void {
    gfx.beginPath();
    gfx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      gfx.lineTo(pts[i].x, pts[i].y);
    }
    gfx.closePath();
    gfx.strokePath();
  }

  private drawTerrainAndDrains(): void {
    this.terrainGfx.clear();
    this.drainGfx.clear();

    const elevTopColors = [0xc9a373, 0xd49d65, 0xdfb174, 0xe8c387];
    const elevSideLeft = [0x997349, 0xa36e42, 0xb17d4b, 0xbd8d58];
    const elevSideRight = [0x7d5a37, 0x865632, 0x946539, 0xa27446];

    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const tile = this.sim.grid[r][c];
        const pt = this.gridToScreen(r, c, tile.elevation);
        const hw = TILE_W / 2;
        const hh = TILE_H / 2;

        // Diamond corners: top, right, bottom, left
        const top = { x: pt.x, y: pt.y - hh };
        const right = { x: pt.x + hw, y: pt.y };
        const bottom = { x: pt.x, y: pt.y + hh };
        const left = { x: pt.x - hw, y: pt.y };

        if (tile.kind === 'river') {
          const riverDepth = 18;
          this.terrainGfx.fillStyle(0x1f4973, 1);
          this.fillPoly(this.terrainGfx, [top, right, bottom, left]);
          this.terrainGfx.lineStyle(1, 0x2b5f91, 0.55);
          this.strokePoly(this.terrainGfx, [top, right, bottom, left]);

          // River front edge skirt on last row
          if (r === GRID_ROWS - 1) {
            this.terrainGfx.fillStyle(0x143252, 1);
            this.fillPoly(this.terrainGfx, [
              left,
              bottom,
              { x: bottom.x, y: bottom.y + riverDepth },
              { x: left.x, y: left.y + riverDepth },
            ]);
          }
          if (c === GRID_COLS - 1) {
            this.terrainGfx.fillStyle(0x102945, 1);
            this.fillPoly(this.terrainGfx, [
              bottom,
              right,
              { x: right.x, y: right.y + riverDepth },
              { x: bottom.x, y: bottom.y + riverDepth },
            ]);
          }
          continue;
        }

        // Draw 3D isometric terrace cliff skirts so elevation tiers read clearly!
        const skirtH = tile.elevation * ELEV_STEP + 18;
        this.terrainGfx.fillStyle(elevSideLeft[tile.elevation], 1);
        this.fillPoly(this.terrainGfx, [
          left,
          bottom,
          { x: bottom.x, y: bottom.y + skirtH },
          { x: left.x, y: left.y + skirtH },
        ]);
        this.terrainGfx.fillStyle(elevSideRight[tile.elevation], 1);
        this.fillPoly(this.terrainGfx, [
          bottom,
          right,
          { x: right.x, y: right.y + skirtH },
          { x: bottom.x, y: bottom.y + skirtH },
        ]);

        // Top face fill
        const checkerTint = (r + c) % 2 === 0 ? 0 : -0x060402;
        let fillColor = elevTopColors[tile.elevation] + checkerTint;
        if (tile.kind === 'street') {
          fillColor = 0xc6744c; // Fired terracotta brick street
        } else if (tile.row === 9) {
          fillColor = 0xb88b5a; // Stone-lined riverbank quay
        }

        this.terrainGfx.fillStyle(fillColor, 1);
        this.fillPoly(this.terrainGfx, [top, right, bottom, left]);

        // Street brick grid pattern
        if (tile.kind === 'street') {
          this.terrainGfx.lineStyle(1.2, 0x8e4729, 0.55);
          this.strokePoly(this.terrainGfx, [top, right, bottom, left]);
          this.terrainGfx.lineStyle(1, 0xe0966c, 0.4);
          this.terrainGfx.lineBetween(
            (top.x + left.x) / 2,
            (top.y + left.y) / 2,
            (bottom.x + right.x) / 2,
            (bottom.y + right.y) / 2
          );
          this.terrainGfx.lineBetween(
            (top.x + right.x) / 2,
            (top.y + right.y) / 2,
            (bottom.x + left.x) / 2,
            (bottom.y + left.y) / 2
          );
        } else {
          this.terrainGfx.lineStyle(1, 0x9b6e44, 0.38);
          this.strokePoly(this.terrainGfx, [top, right, bottom, left]);
        }

        // Draw Covered Brick Drains & Junction Boxes
        if (tile.hasDrain) {
          this.drawDrainOnTile(tile, pt.x, pt.y);
        }
      }
    }
  }

  private drawDrainOnTile(tile: TileData, cx: number, cy: number): void {
    const channelColor =
      tile.drainState === 'flowing'
        ? 0x2b6cb0
        : tile.drainState === 'blocked'
        ? 0x8b4513
        : 0x6b6b3a;

    const rimColor = 0x6f351e;

    // Draw connecting arms to adjacent drains
    const dirs = [
      { dr: -1, dc: 0 },
      { dr: 1, dc: 0 },
      { dr: 0, dc: -1 },
      { dr: 0, dc: 1 },
    ];
    for (const { dr, dc } of dirs) {
      const nb = this.sim.getTile(tile.row + dr, tile.col + dc);
      if (nb && (nb.hasDrain || (tile.isOutlet && nb.kind === 'river'))) {
        const nbPt = this.gridToScreen(nb.row, nb.col, nb.elevation);
        const mx = (cx + nbPt.x) * 0.5;
        const my = (cy + nbPt.y) * 0.5;
        this.drainGfx.lineStyle(10, rimColor, 0.92);
        this.drainGfx.lineBetween(cx, cy, mx, my);
        this.drainGfx.lineStyle(5, channelColor, 0.95);
        this.drainGfx.lineBetween(cx, cy, mx, my);
      }
    }

    // Central brick junction box cover
    this.drainGfx.fillStyle(rimColor, 1);
    this.drainGfx.fillEllipse(cx, cy, 18, 11);
    this.drainGfx.fillStyle(channelColor, 1);
    this.drainGfx.fillEllipse(cx, cy, 11, 6.5);

    // Riverbank discharge arch highlight
    if (tile.isOutlet) {
      this.drainGfx.lineStyle(2, 0x67b7e8, 0.9);
      this.drainGfx.strokeEllipse(cx, cy, 22, 13);
    }

    // Blocked junction warning ring
    if (tile.drainState === 'blocked') {
      this.drainGfx.lineStyle(2.5, 0xf25c3b, 0.95);
      this.drainGfx.strokeEllipse(cx, cy, 26, 15);
    }
  }

  private syncBuildingSprites(): void {
    const activeKeys = new Set<string>();
    const activeBadges = new Set<string>();

    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const tile = this.sim.grid[r][c];
        const key = `${r}_${c}`;
        const spriteKey = this.spriteKeyForTile(tile);

        if (spriteKey) {
          activeKeys.add(key);
          const pt = this.gridToScreen(r, c, tile.elevation);
          let spr = this.buildingSprites.get(key);
          if (!spr || spr.texture.key !== spriteKey) {
            if (spr) spr.destroy();
            spr = this.add.image(pt.x, pt.y + 18, spriteKey).setOrigin(0.5, 0.82);
            this.buildingSprites.set(key, spr);
          }

          const targetScale = this.scaleForSprite(spriteKey);
          spr.setScale(targetScale);
          spr.setPosition(pt.x, pt.y + (spriteKey === 'great_bath' ? 22 : 18));
          spr.setDepth(10 + (r + c) * 10);

          // Visual tint for contaminated well or unconnected building
          if (tile.kind === 'well' && tile.wellContaminated) {
            spr.setTint(0x9ea85d);
          } else if (tile.kind === 'house' && !tile.drained) {
            spr.setTint(0xd9b8a3);
          } else {
            spr.clearTint();
          }

          // Status badge above key interactive buildings
          const badgeInfo = this.badgeForTile(tile);
          if (badgeInfo) {
            activeBadges.add(key);
            let btxt = this.badgeTexts.get(key);
            if (!btxt) {
              btxt = this.add
                .text(pt.x, pt.y - 46, badgeInfo.label, {
                  fontFamily: 'VarelaRound, sans-serif',
                  fontSize: '12px',
                  color: '#fff9ed',
                  backgroundColor: badgeInfo.bg,
                  padding: { x: 6, y: 2 },
                })
                .setOrigin(0.5)
                .setDepth(550);
              this.badgeTexts.set(key, btxt);
            } else {
              btxt.setText(badgeInfo.label);
              btxt.setBackgroundColor(badgeInfo.bg);
              btxt.setPosition(pt.x, pt.y - 46);
            }
          }
        }
      }
    }

    // Remove stale sprites & badges
    for (const [k, spr] of this.buildingSprites.entries()) {
      if (!activeKeys.has(k)) {
        spr.destroy();
        this.buildingSprites.delete(k);
      }
    }
    for (const [k, txt] of this.badgeTexts.entries()) {
      if (!activeBadges.has(k)) {
        txt.destroy();
        this.badgeTexts.delete(k);
      }
    }
  }

  private spriteKeyForTile(tile: TileData): string | null {
    switch (tile.kind) {
      case 'house':
        return 'house';
      case 'great_bath':
        return 'great_bath';
      case 'well':
        return 'well';
      case 'market_stall':
        return 'market_stall';
      case 'central_square':
        return 'central_square';
      case 'palm':
        return 'palm_tree';
      default:
        return null;
    }
  }

  private scaleForSprite(key: string): number {
    switch (key) {
      case 'great_bath':
        return 0.34;
      case 'house':
        return 0.39;
      case 'well':
        return 0.28;
      case 'market_stall':
        return 0.38;
      case 'central_square':
        return 0.42;
      case 'palm_tree':
        return 0.34;
      default:
        return 0.35;
    }
  }

  private badgeForTile(tile: TileData): { label: string; bg: string } | null {
    if (tile.kind === 'market_stall') {
      if (tile.stallNeedsCheck) return { label: 'Check Weights!', bg: '#b85232' };
      if (tile.stallVerified) return { label: 'Sealed ✓', bg: '#2f7a4d' };
    }
    if (tile.kind === 'well' && tile.wellContaminated) {
      return { label: 'Polluted! Trace', bg: '#8a6b1b' };
    }
    if (tile.kind === 'great_bath') {
      if (tile.bathClean) {
        return { label: `Bath OK (${tile.bathQueue})`, bg: '#23476b' };
      }
      return { label: `Queue ${tile.bathQueue}! Need Drain/Well`, bg: '#a8442a' };
    }
    if (tile.kind === 'house' && !tile.drained) {
      return { label: 'Needs Drain', bg: '#995426' };
    }
    return null;
  }

  private spawnTileEffect(row: number, col: number, kind: string): void {
    const tile = this.sim.getTile(row, col);
    if (!tile) return;
    const pt = this.gridToScreen(row, col, tile.elevation);

    if (kind === 'place') {
      const spr = this.buildingSprites.get(`${row}_${col}`);
      if (spr) {
        const baseScale = spr.scaleX;
        spr.setScale(baseScale * 0.78);
        this.tweens.add({
          targets: spr,
          scaleX: baseScale,
          scaleY: baseScale,
          duration: 210,
          ease: 'Back.Out',
        });
      }
    } else if (kind === 'celebrate') {
      const colors = [0xf4b942, 0xe86c3a, 0x3b82c4, 0xfdf0c4, 0x4ca96c];
      for (let i = 0; i < 42; i++) {
        const angle = Math.random() * Math.PI * 2;
        const spd = 40 + Math.random() * 110;
        this.confetti.push({
          x: pt.x + (Math.random() - 0.5) * 30,
          y: pt.y - 24,
          vx: Math.cos(angle) * spd,
          vy: -70 - Math.random() * 90,
          color: colors[i % colors.length],
          age: 0,
          maxAge: 1.6 + Math.random() * 1.1,
          size: 3.5 + Math.random() * 3,
        });
      }
    } else if (kind === 'ripple' || kind === 'seal') {
      const color = kind === 'seal' ? 0xf2c14e : 0x56b4e9;
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        this.confetti.push({
          x: pt.x,
          y: pt.y - 6,
          vx: Math.cos(a) * 55,
          vy: Math.sin(a) * 28 - 18,
          color,
          age: 0,
          maxAge: 0.65,
          size: 3.2,
        });
      }
    }
  }

  private seedCitizens(): void {
    const colors = [0xe8b55d, 0x3c6e9c, 0xc75c3a, 0xf2dfc4];
    for (let i = 0; i < 14; i++) {
      const r = 2 + Math.random() * 5;
      const c = 3 + Math.random() * 5;
      const pt = this.gridToScreen(r, c, r <= 2 ? 3 : r <= 5 ? 2 : 1);
      this.citizens.push({
        x: pt.x,
        y: pt.y,
        tx: pt.x,
        ty: pt.y,
        tunicColor: colors[i % colors.length],
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.animTime += dt;

    // Step simulation
    this.sim.step(dt);

    // Keyboard camera pan
    if (this.sim.screen === 'playing' && !this.isModalOpenFn()) {
      const panSpeed = 340 * dt / this.cameras.main.zoom;
      if (this.cursors?.left.isDown || this.wasd?.A.isDown) this.cameras.main.scrollX -= panSpeed;
      if (this.cursors?.right.isDown || this.wasd?.D.isDown) this.cameras.main.scrollX += panSpeed;
      if (this.cursors?.up.isDown || this.wasd?.W.isDown) this.cameras.main.scrollY -= panSpeed;
      if (this.cursors?.down.isDown || this.wasd?.S.isDown) this.cameras.main.scrollY += panSpeed;
    }

    this.updateParticlesAndEffects(dt);
    this.drawDynamicOverlay();
  }

  private updateParticlesAndEffects(dt: number): void {
    this.fxGfx.clear();

    // 1. River shimmer lines
    this.fxGfx.lineStyle(2, 0x5ca6e0, 0.38);
    for (let r = 10; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const pt = this.gridToScreen(r, c, 0);
        const shift = Math.sin(this.animTime * 2.2 + c * 0.9 + r) * 8;
        this.fxGfx.lineBetween(pt.x - 14 + shift, pt.y - 2, pt.x + 10 + shift, pt.y + 4);
      }
    }

    // 2. Spawn & update vapor clouds on blocked/backed-up drains + water droplets on flowing drains
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const t = this.sim.grid[r][c];
        if (!t.hasDrain) continue;
        const pt = this.gridToScreen(r, c, t.elevation);

        if ((t.drainState === 'blocked' || t.drainState === 'backed_up') && Math.random() < dt * 3.8) {
          this.vaporPuffs.push({
            x: pt.x + (Math.random() - 0.5) * 10,
            y: pt.y - 4,
            vx: (Math.random() - 0.5) * 10,
            vy: -24 - Math.random() * 14,
            age: 0,
            maxAge: 1.25 + Math.random() * 0.5,
            radius: 5 + Math.random() * 4,
          });
        } else if (t.drainState === 'flowing' && t.flowTarget && Math.random() < dt * 1.9) {
          const destTile = this.sim.getTile(t.flowTarget.row, t.flowTarget.col);
          const destPt = this.gridToScreen(
            t.flowTarget.row,
            t.flowTarget.col,
            destTile ? destTile.elevation : 0
          );
          this.waterDroplets.push({
            fromX: pt.x,
            fromY: pt.y,
            toX: destPt.x,
            toY: destPt.y,
            t: 0,
            speed: 1.35,
          });
        }
      }
    }

    // Render water droplets
    for (let i = this.waterDroplets.length - 1; i >= 0; i--) {
      const d = this.waterDroplets[i];
      d.t += dt * d.speed;
      if (d.t >= 1) {
        this.waterDroplets.splice(i, 1);
        continue;
      }
      const x = Phaser.Math.Linear(d.fromX, d.toX, d.t);
      const y = Phaser.Math.Linear(d.fromY, d.toY, d.t);
      this.fxGfx.fillStyle(0x7dd3fc, 0.9);
      this.fxGfx.fillCircle(x, y, 3.2);
    }

    // Render rising vapor clouds
    for (let i = this.vaporPuffs.length - 1; i >= 0; i--) {
      const v = this.vaporPuffs[i];
      v.age += dt;
      if (v.age >= v.maxAge) {
        this.vaporPuffs.splice(i, 1);
        continue;
      }
      v.x += v.vx * dt;
      v.y += v.vy * dt;
      const p = v.age / v.maxAge;
      const alpha = (1 - p) * 0.65;
      const rad = v.radius * (1 + p * 1.15);
      this.fxGfx.fillStyle(0xd8e0b8, alpha);
      this.fxGfx.fillCircle(v.x, v.y, rad);
    }

    // 3. Citizens strolling & celebrating
    const celebrating = this.sim.celebrationTimer > 0;
    const squarePt = this.gridToScreen(4, 5, 2);
    for (const c of this.citizens) {
      const dist = Math.hypot(c.tx - c.x, c.ty - c.y);
      if (dist < 6) {
        if (celebrating) {
          const ang = Math.random() * Math.PI * 2;
          c.tx = squarePt.x + Math.cos(ang) * (34 + Math.random() * 24);
          c.ty = squarePt.y + Math.sin(ang) * (18 + Math.random() * 14);
        } else {
          // Pick a street or bath tile
          const sr = 2 + Math.floor(Math.random() * 6);
          const sc = 3 + Math.floor(Math.random() * 5);
          const st = this.sim.grid[sr][sc];
          const spt = this.gridToScreen(sr, sc, st.elevation);
          c.tx = spt.x + (Math.random() - 0.5) * 18;
          c.ty = spt.y + (Math.random() - 0.5) * 10;
        }
      } else {
        const spd = celebrating ? 54 : 26;
        c.x += ((c.tx - c.x) / dist) * spd * dt;
        c.y += ((c.ty - c.y) / dist) * spd * dt;
      }

      const hop = celebrating ? Math.abs(Math.sin(this.animTime * 9 + c.phase)) * 6 : Math.abs(Math.sin(this.animTime * 4 + c.phase)) * 1.5;
      this.fxGfx.fillStyle(0x2c1810, 0.3);
      this.fxGfx.fillEllipse(c.x, c.y + 2, 7, 3.5);
      this.fxGfx.fillStyle(c.tunicColor, 1);
      this.fxGfx.fillCircle(c.x, c.y - 4 - hop, 3.5);
      this.fxGfx.fillStyle(0x6e442b, 1);
      this.fxGfx.fillCircle(c.x, c.y - 8.5 - hop, 2.2);
    }

    // Continuous celebration sparkles
    if (celebrating && Math.random() < dt * 16) {
      this.confetti.push({
        x: squarePt.x + (Math.random() - 0.5) * 70,
        y: squarePt.y - 20 - Math.random() * 20,
        vx: (Math.random() - 0.5) * 35,
        vy: -45 - Math.random() * 45,
        color: Math.random() > 0.5 ? 0xf4b942 : 0xe86c3a,
        age: 0,
        maxAge: 1.2,
        size: 3.5,
      });
    }

    // 4. Confetti / ripple particles
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const p = this.confetti[i];
      p.age += dt;
      if (p.age >= p.maxAge) {
        this.confetti.splice(i, 1);
        continue;
      }
      p.vy += 120 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const alpha = 1 - p.age / p.maxAge;
      this.fxGfx.fillStyle(p.color, alpha);
      this.fxGfx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }

    // 5. Upstream pollution trace timer
    if (this.traceLine) {
      this.traceLine.timer -= dt;
      if (this.traceLine.timer <= 0) {
        this.traceLine = null;
      }
    }
  }

  private drawDynamicOverlay(): void {
    this.overlayGfx.clear();

    // Tutorial target tile glow + bouncing pointer beacon
    const step = this.sim.getCurrentTutorialStep();
    if (step?.highlightTile && this.sim.screen === 'playing') {
      const ht = this.sim.getTile(step.highlightTile.row, step.highlightTile.col);
      if (ht) {
        const pt = this.gridToScreen(ht.row, ht.col, ht.elevation);
        const pulse = 0.55 + Math.sin(this.animTime * 5.2) * 0.35;
        const hw = TILE_W / 2;
        const hh = TILE_H / 2;
        this.overlayGfx.fillStyle(0xffe066, 0.25 + pulse * 0.18);
        this.fillPoly(this.overlayGfx, [
          { x: pt.x, y: pt.y - hh },
          { x: pt.x + hw, y: pt.y },
          { x: pt.x, y: pt.y + hh },
          { x: pt.x - hw, y: pt.y },
        ]);
        this.drawDiamondOutline(pt.x, pt.y, 0xfff3a1, 3.8, 0.95);

        // Bouncing pointer arrow above tile
        const bob = Math.sin(this.animTime * 6) * 5;
        const ay = pt.y - 34 + bob;
        this.overlayGfx.fillStyle(0xb85232, 0.95);
        this.fillPoly(this.overlayGfx, [
          { x: pt.x, y: ay + 14 },
          { x: pt.x - 10, y: ay },
          { x: pt.x + 10, y: ay },
        ]);
        this.overlayGfx.lineStyle(2, 0xfff3a1, 1);
        this.strokePoly(this.overlayGfx, [
          { x: pt.x, y: ay + 14 },
          { x: pt.x - 10, y: ay },
          { x: pt.x + 10, y: ay },
        ]);
      }
    }

    // Hover tile highlight
    if (this.hoverTile && this.sim.screen === 'playing' && !this.isModalOpenFn()) {
      const ht = this.sim.getTile(this.hoverTile.row, this.hoverTile.col);
      if (ht && ht.kind !== 'river') {
        const pt = this.gridToScreen(ht.row, ht.col, ht.elevation);
        this.drawDiamondOutline(pt.x, pt.y, 0xfff5d6, 2.5, 0.9);
      }
    }

    // Upstream contamination trace line
    if (this.traceLine) {
      const tFrom = this.sim.getTile(this.traceLine.from.row, this.traceLine.from.col);
      const tTo = this.sim.getTile(this.traceLine.to.row, this.traceLine.to.col);
      if (tFrom && tTo) {
        const p1 = this.gridToScreen(tFrom.row, tFrom.col, tFrom.elevation);
        const p2 = this.gridToScreen(tTo.row, tTo.col, tTo.elevation);
        this.overlayGfx.lineStyle(4, 0xffd166, 0.95);
        const steps = 10;
        for (let i = 0; i < steps; i += 2) {
          const ax = Phaser.Math.Linear(p1.x, p2.x, i / steps);
          const ay = Phaser.Math.Linear(p1.y, p2.y, i / steps) - 10;
          const bx = Phaser.Math.Linear(p1.x, p2.x, (i + 1) / steps);
          const by = Phaser.Math.Linear(p1.y, p2.y, (i + 1) / steps) - 10;
          this.overlayGfx.lineBetween(ax, ay, bx, by);
        }
        this.drawDiamondOutline(p2.x, p2.y, 0xff595e, 3.5, 0.95);
      }
    }
  }

  private drawDiamondOutline(
    cx: number,
    cy: number,
    color: number,
    width: number,
    alpha: number
  ): void {
    const hw = TILE_W / 2;
    const hh = TILE_H / 2;
    this.overlayGfx.lineStyle(width, color, alpha);
    this.strokePoly(this.overlayGfx, [
      { x: cx, y: cy - hh },
      { x: cx + hw, y: cy },
      { x: cx, y: cy + hh },
      { x: cx - hw, y: cy },
    ]);
  }
}
