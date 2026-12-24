import Phaser from 'phaser';
import { FOOD_ITEMS } from '../data/levels';
import type { FoodId } from '../types';

export interface CafeteriaCallbacks {
  onSwapTiles: (indexA: number, indexB: number) => void;
  onTileSelected?: (index: number | null) => void;
  onReady?: () => void;
}

interface TileSlotVisual {
  index: number;
  row: number;
  col: number;
  x: number;
  y: number;
  w: number;
  h: number;
  bg: Phaser.GameObjects.Graphics;
  sprite: Phaser.GameObjects.Image;
  labelBg: Phaser.GameObjects.Graphics;
  labelText: Phaser.GameObjects.Text;
  hitZone: Phaser.GameObjects.Zone;
}

interface PatronTray {
  container: Phaser.GameObjects.Container;
  x: number;
  y: number;
  speed: number;
  picked: boolean;
  bubbleShown: boolean;
  healthy: boolean;
}

interface ConfettiPiece {
  rect: Phaser.GameObjects.Rectangle;
  vx: number;
  vy: number;
  vr: number;
  life: number;
}

export class CafeteriaScene extends Phaser.Scene {
  private callbacks: CafeteriaCallbacks | null = null;
  private bgImage!: Phaser.GameObjects.Image;
  private boardContainer!: Phaser.GameObjects.Container;
  private trayLayer!: Phaser.GameObjects.Container;
  private fxLayer!: Phaser.GameObjects.Container;
  private dimmerRect!: Phaser.GameObjects.Rectangle;

  private grid: FoodId[] = ['fruit', 'salad', 'water', 'cookie', 'fries', 'soda', 'fruit', 'salad', 'water'];
  private cols = 3;
  private rows = 3;
  private interactive = false;
  private dimmed = false;
  private nutritionRate = 65;

  private slots: TileSlotVisual[] = [];
  private selectedIndex: number | null = null;
  private selectionRing!: Phaser.GameObjects.Graphics;
  private tutorialHintRing!: Phaser.GameObjects.Graphics;
  private tutorialHighlightIndices: number[] = [];

  private trays: PatronTray[] = [];
  private traySpawnTimer = 0;
  private confetti: ConfettiPiece[] = [];
  private railY = 580;
  private boardBounds = { x: 120, y: 120, w: 640, h: 400 };
  private pulseTime = 0;

  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'CafeteriaScene' });
  }

  setCallbacks(cb: CafeteriaCallbacks): void {
    this.callbacks = cb;
  }

  preload(): void {
    this.load.image('cafeteria_bg', 'assets/backgrounds/cafeteria_bg.png');
    this.load.image('food_fruit', 'assets/sprites/food_fruit.png');
    this.load.image('food_salad', 'assets/sprites/food_salad.png');
    this.load.image('food_water', 'assets/sprites/food_water.png');
    this.load.image('food_cookie', 'assets/sprites/food_cookie.png');
    this.load.image('food_soda', 'assets/sprites/food_soda.png');
    this.load.image('food_fries', 'assets/sprites/food_fries.png');
  }

  create(): void {
    this.slots = [];
    this.trays = [];
    this.confetti = [];
    this.selectedIndex = null;
    this.tutorialHighlightIndices = [];
    this.traySpawnTimer = 0.6;
    this.pulseTime = 0;

    this.bgImage = this.add.image(0, 0, 'cafeteria_bg').setOrigin(0.5, 0.5);
    this.boardContainer = this.add.container(0, 0);
    this.trayLayer = this.add.container(0, 0);
    this.dimmerRect = this.add
      .rectangle(0, 0, 100, 100, 0xf6f0e2, 0.58)
      .setOrigin(0, 0)
      .setVisible(this.dimmed);
    this.fxLayer = this.add.container(0, 0);

    this.selectionRing = this.add.graphics();
    this.tutorialHintRing = this.add.graphics();
    this.boardContainer.add(this.selectionRing);
    this.boardContainer.add(this.tutorialHintRing);

    this.layoutAll(this.scale.width, this.scale.height);

    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.layoutAll(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.onResizeBound);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
        this.onResizeBound = undefined;
      }
    });

    // Spawn 2 ambient trays immediately so live scene feels alive on frame 1
    this.spawnPatronTray(0.28);
    this.spawnPatronTray(0.66);

    this.callbacks?.onReady?.();
  }

  configureBoard(
    grid: FoodId[],
    cols: number,
    rows: number,
    interactive: boolean,
    dimmed: boolean,
    nutritionRate: number
  ): void {
    this.grid = [...grid];
    this.cols = cols;
    this.rows = rows;
    this.interactive = interactive;
    this.dimmed = dimmed;
    this.nutritionRate = nutritionRate;
    this.selectedIndex = null;

    if (this.dimmerRect) {
      this.dimmerRect.setVisible(this.dimmed);
    }
    if (this.boardContainer) {
      this.boardContainer.setVisible(!this.dimmed);
      this.trayLayer.setVisible(!this.dimmed);
      this.rebuildGrid();
    }
  }

  updateGrid(grid: FoodId[], nutritionRate: number, swappedA?: number, swappedB?: number): void {
    this.grid = [...grid];
    this.nutritionRate = nutritionRate;
    this.selectedIndex = null;

    if (!this.slots.length) return;
    for (let i = 0; i < this.slots.length; i++) {
      const slot = this.slots[i];
      const item = FOOD_ITEMS[this.grid[i]];
      if (!item) continue;
      slot.sprite.setTexture(item.textureKey);
      this.fitSpriteToSlot(slot.sprite, slot.w, slot.h);
      slot.labelText.setText(item.name);
      this.drawLabelPill(slot.labelBg, slot.x, slot.y + slot.h * 0.35, slot.w * 0.88, item.healthy);

      if (i === swappedA || i === swappedB) {
        this.tweens.add({
          targets: slot.sprite,
          scaleX: slot.sprite.scaleX * 1.18,
          scaleY: slot.sprite.scaleY * 1.18,
          duration: 110,
          yoyo: true,
          ease: 'Back.easeOut',
        });
      }
    }
    this.drawSelectionRing();
  }

  setTutorialHighlights(indices: number[]): void {
    this.tutorialHighlightIndices = [...indices];
  }

  showFloatingFeedback(index: number, text: string, positive: boolean): void {
    const slot = this.slots[index];
    if (!slot || !this.fxLayer) return;
    const color = positive ? '#15803D' : '#B91C1C';
    const bg = positive ? '#DCFCE7' : '#FEE2E2';
    const label = this.add
      .text(slot.x, slot.y - slot.h * 0.32, text, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '20px',
        color,
        backgroundColor: bg,
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5, 0.5);
    this.fxLayer.add(label);

    this.tweens.add({
      targets: label,
      y: label.y - 42,
      alpha: 0,
      duration: 950,
      ease: 'Cubic.easeOut',
      onComplete: () => label.destroy(),
    });
  }

  burstConfetti(): void {
    if (!this.fxLayer) return;
    const w = this.scale.width;
    const h = this.scale.height;
    const palette = [0x1ea896, 0xf5a623, 0xee6c4d, 0x2ecc71, 0xffd166, 0x4ea8de];
    const count = 64;

    for (let i = 0; i < count; i++) {
      const x = w * (0.2 + Math.random() * 0.6);
      const y = h * (0.28 + Math.random() * 0.18);
      const rw = 8 + Math.random() * 8;
      const rh = 6 + Math.random() * 10;
      const color = palette[i % palette.length];
      const rect = this.add.rectangle(x, y, rw, rh, color);
      rect.setStrokeStyle(1.5, 0x243038);
      this.fxLayer.add(rect);

      const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * 2.1;
      const speed = 220 + Math.random() * 340;
      this.confetti.push({
        rect,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 80,
        vr: (Math.random() - 0.5) * 10,
        life: 2.2 + Math.random() * 0.9,
      });
    }
  }

  stepSimulation(dtSeconds: number): void {
    this.pulseTime += dtSeconds;

    // Animate tutorial hint ring
    if (this.tutorialHintRing) {
      this.tutorialHintRing.clear();
      if (this.interactive && !this.dimmed && this.tutorialHighlightIndices.length > 0) {
        const pulse = 0.5 + 0.5 * Math.sin(this.pulseTime * 5.2);
        const pad = 4 + pulse * 5;
        this.tutorialHintRing.lineStyle(4, 0xf5a623, 0.7 + pulse * 0.3);
        for (const idx of this.tutorialHighlightIndices) {
          const slot = this.slots[idx];
          if (!slot) continue;
          this.tutorialHintRing.strokeRoundedRect(
            slot.x - slot.w / 2 - pad,
            slot.y - slot.h / 2 - pad,
            slot.w + pad * 2,
            slot.h + pad * 2,
            16
          );
        }
      }
    }

    // Update live patron trays along serving rail
    if (!this.dimmed && this.trayLayer) {
      this.traySpawnTimer -= dtSeconds;
      if (this.traySpawnTimer <= 0 && this.trays.length < 4) {
        this.spawnPatronTray(0);
        this.traySpawnTimer = 2.6 + Math.random() * 1.4;
      }

      const rightEdge = this.scale.width + 70;
      for (let i = this.trays.length - 1; i >= 0; i--) {
        const t = this.trays[i];
        t.x += t.speed * dtSeconds;
        t.container.setPosition(t.x, t.y + Math.sin(this.pulseTime * 4 + i) * 2.2);

        if (!t.bubbleShown && t.x > this.boardBounds.x + this.boardBounds.w * 0.22) {
          t.bubbleShown = true;
          this.attachTrayChoiceBubble(t);
        }

        if (t.x > rightEdge) {
          t.container.destroy();
          this.trays.splice(i, 1);
        }
      }
    }

    // Update confetti physics
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const c = this.confetti[i];
      c.life -= dtSeconds;
      c.vy += 580 * dtSeconds;
      c.vx *= 0.992;
      c.rect.x += c.vx * dtSeconds;
      c.rect.y += c.vy * dtSeconds;
      c.rect.rotation += c.vr * dtSeconds;
      c.rect.alpha = Math.min(1, Math.max(0, c.life * 1.1));
      if (c.life <= 0) {
        c.rect.destroy();
        this.confetti.splice(i, 1);
      }
    }
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }

  private layoutAll(w: number, h: number): void {
    if (!this.bgImage) return;

    // Cover background cleanly
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);
    this.dimmerRect.setPosition(0, 0).setSize(w, h);

    this.rebuildGrid();
  }

  private rebuildGrid(): void {
    if (!this.boardContainer) return;

    // Destroy old board children except selection/tutorial rings
    const toKeep = new Set<Phaser.GameObjects.GameObject>([
      this.selectionRing,
      this.tutorialHintRing,
    ]);
    for (const child of [...this.boardContainer.list]) {
      if (!toKeep.has(child)) {
        child.destroy();
      }
    }
    this.slots = [];

    const w = this.scale.width;
    const h = this.scale.height;
    const isShort = h < 500;
    const isNarrow = w < 620;

    // Reserve clean safe zones for top HUD, tutorial banner, and bottom action bar
    const topPad = isShort ? 74 : isNarrow ? 128 : 96;
    const bottomPad = isShort ? 82 : isNarrow ? 148 : 158;
    const sidePad = isNarrow ? 14 : 36;

    const availW = Math.max(260, w - sidePad * 2);
    const availH = Math.max(190, h - topPad - bottomPad);

    const maxBoardW = Math.min(availW, this.cols === 4 ? 760 : 620);
    const maxBoardH = Math.min(availH - 28, 460);

    const labelColW = isNarrow ? 76 : 124;
    const innerPad = 14;
    const gap = isNarrow ? 8 : 12;

    const gridW = maxBoardW - labelColW - innerPad * 2;
    const gridH = maxBoardH - innerPad * 2;

    const cellW = Math.floor((gridW - gap * (this.cols - 1)) / this.cols);
    const cellH = Math.floor((gridH - gap * (this.rows - 1)) / this.rows);
    const cellSizeW = Math.max(66, Math.min(cellW, 148));
    const cellSizeH = Math.max(54, Math.min(cellH, 122));

    const totalGridW = this.cols * cellSizeW + (this.cols - 1) * gap;
    const totalGridH = this.rows * cellSizeH + (this.rows - 1) * gap;

    const boardW = labelColW + totalGridW + innerPad * 2;
    const boardH = totalGridH + innerPad * 2;
    const boardX = Math.round((w - boardW) / 2);
    const boardY = Math.round(topPad + (availH - boardH - 24) / 2);

    this.boardBounds = { x: boardX, y: boardY, w: boardW, h: boardH };
    this.railY = Math.min(h - bottomPad + 6, boardY + boardH + 22);

    // Draw cafeteria counter frame
    const frame = this.add.graphics();
    // Soft shadow
    frame.fillStyle(0x243038, 0.16);
    frame.fillRoundedRect(boardX + 4, boardY + 7, boardW, boardH, 22);
    // Warm wooden counter outer frame
    frame.fillStyle(0xfefbf3, 0.97);
    frame.lineStyle(4, 0x243038, 1);
    frame.fillRoundedRect(boardX, boardY, boardW, boardH, 22);
    frame.strokeRoundedRect(boardX, boardY, boardW, boardH, 22);

    // Highlight Eye-Level Front Row strip
    const eyeRowY = boardY + innerPad - 5;
    frame.fillStyle(0xfff3c4, 0.92);
    frame.lineStyle(2.5, 0xf5a623, 1);
    frame.fillRoundedRect(boardX + 8, eyeRowY, boardW - 16, cellSizeH + 10, 14);
    frame.strokeRoundedRect(boardX + 8, eyeRowY, boardW - 16, cellSizeH + 10, 14);

    // Serving rail bar below counter
    frame.fillStyle(0xdbe8e5, 0.9);
    frame.lineStyle(2.5, 0x243038, 0.85);
    frame.fillRoundedRect(boardX + 18, this.railY - 6, boardW - 36, 12, 6);
    frame.strokeRoundedRect(boardX + 18, this.railY - 6, boardW - 36, 12, 6);

    this.boardContainer.add(frame);

    // Row labels on the left
    const rowTitles = [
      { title: '★ EYE-LEVEL', sub: 'Front Row (3×)', color: '#B45309' },
      { title: 'MID SHELF', sub: 'Middle Row', color: '#334155' },
      { title: 'BACK SHELF', sub: 'Still On Menu', color: '#475569' },
    ];

    for (let r = 0; r < this.rows; r++) {
      const cy = boardY + innerPad + r * (cellSizeH + gap) + cellSizeH / 2;
      const lx = boardX + innerPad + (labelColW - 10) / 2;
      const meta = rowTitles[Math.min(r, rowTitles.length - 1)];

      const tMain = this.add
        .text(lx, cy - (isNarrow ? 6 : 8), meta.title, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: isNarrow ? '12px' : '15px',
          color: meta.color,
          align: 'center',
        })
        .setOrigin(0.5, 0.5);

      const tSub = this.add
        .text(lx, cy + (isNarrow ? 8 : 10), meta.sub, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: isNarrow ? '10px' : '11.5px',
          color: '#52636E',
          align: 'center',
        })
        .setOrigin(0.5, 0.5);

      this.boardContainer.add([tMain, tSub]);
    }

    // Create interactive food tiles
    const gridStartX = boardX + innerPad + labelColW;
    const gridStartY = boardY + innerPad;

    for (let i = 0; i < this.cols * this.rows; i++) {
      const r = Math.floor(i / this.cols);
      const c = i % this.cols;
      const foodId = this.grid[i] ?? 'fruit';
      const item = FOOD_ITEMS[foodId];

      const cx = gridStartX + c * (cellSizeW + gap) + cellSizeW / 2;
      const cy = gridStartY + r * (cellSizeH + gap) + cellSizeH / 2;

      const bg = this.add.graphics();
      const fill = r === 0 ? 0xffffff : r === 1 ? 0xf8f5eb : 0xefeadd;
      const stroke = r === 0 ? 0xe09010 : 0x94a3b8;
      bg.fillStyle(fill, 1);
      bg.lineStyle(2.5, stroke, 1);
      bg.fillRoundedRect(cx - cellSizeW / 2, cy - cellSizeH / 2, cellSizeW, cellSizeH, 13);
      bg.strokeRoundedRect(cx - cellSizeW / 2, cy - cellSizeH / 2, cellSizeW, cellSizeH, 13);

      const sprite = this.add.image(cx, cy - cellSizeH * 0.08, item.textureKey).setOrigin(0.5, 0.5);
      this.fitSpriteToSlot(sprite, cellSizeW, cellSizeH);

      const labelBg = this.add.graphics();
      this.drawLabelPill(labelBg, cx, cy + cellSizeH * 0.35, cellSizeW * 0.88, item.healthy);

      const labelText = this.add
        .text(cx, cy + cellSizeH * 0.35, item.name, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: isNarrow ? '10px' : '12px',
          fontStyle: 'bold',
          color: '#243038',
        })
        .setOrigin(0.5, 0.5);

      const hitZone = this.add
        .zone(cx, cy, cellSizeW, cellSizeH)
        .setOrigin(0.5, 0.5)
        .setInteractive({ useHandCursor: this.interactive });

      const slotIndex = i;
      hitZone.on('pointerdown', () => this.handleTileTap(slotIndex));

      this.boardContainer.add([bg, sprite, labelBg, labelText, hitZone]);
      this.slots.push({
        index: slotIndex,
        row: r,
        col: c,
        x: cx,
        y: cy,
        w: cellSizeW,
        h: cellSizeH,
        bg,
        sprite,
        labelBg,
        labelText,
        hitZone,
      });
    }

    // Bring selection & tutorial rings on top
    this.boardContainer.bringToTop(this.tutorialHintRing);
    this.boardContainer.bringToTop(this.selectionRing);
    this.drawSelectionRing();
  }

  private fitSpriteToSlot(sprite: Phaser.GameObjects.Image, w: number, h: number): void {
    const maxDim = Math.min(w * 0.64, h * 0.62);
    const scale = maxDim / 256;
    sprite.setScale(scale);
  }

  private drawLabelPill(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    pillW: number,
    healthy: boolean
  ): void {
    g.clear();
    const pillH = 18;
    g.fillStyle(healthy ? 0xdcfce7 : 0xffe4d6, 0.96);
    g.lineStyle(1.5, healthy ? 0x16a34a : 0xea580c, 0.9);
    g.fillRoundedRect(cx - pillW / 2, cy - pillH / 2, pillW, pillH, 8);
    g.strokeRoundedRect(cx - pillW / 2, cy - pillH / 2, pillW, pillH, 8);
  }

  private handleTileTap(index: number): void {
    if (!this.interactive || this.dimmed) return;

    if (this.selectedIndex === null) {
      this.selectedIndex = index;
      this.drawSelectionRing();
      this.callbacks?.onTileSelected?.(index);
      const slot = this.slots[index];
      if (slot) {
        this.tweens.add({
          targets: slot.sprite,
          scaleX: slot.sprite.scaleX * 1.12,
          scaleY: slot.sprite.scaleY * 1.12,
          duration: 90,
          yoyo: true,
        });
      }
      return;
    }

    if (this.selectedIndex === index) {
      this.selectedIndex = null;
      this.drawSelectionRing();
      this.callbacks?.onTileSelected?.(null);
      return;
    }

    const fromIndex = this.selectedIndex;
    this.selectedIndex = null;
    this.drawSelectionRing();
    this.callbacks?.onSwapTiles(fromIndex, index);
  }

  private drawSelectionRing(): void {
    if (!this.selectionRing) return;
    this.selectionRing.clear();
    if (this.selectedIndex === null) return;
    const slot = this.slots[this.selectedIndex];
    if (!slot) return;

    this.selectionRing.lineStyle(4.5, 0x1ea896, 1);
    this.selectionRing.strokeRoundedRect(
      slot.x - slot.w / 2 - 3,
      slot.y - slot.h / 2 - 3,
      slot.w + 6,
      slot.h + 6,
      15
    );
  }

  private spawnPatronTray(initialProgress: number): void {
    if (!this.trayLayer) return;
    const startX = -50 + initialProgress * (this.scale.width + 100);
    const y = this.railY;
    const container = this.add.container(startX, y);

    const trayG = this.add.graphics();
    trayG.fillStyle(0x1ea896, 1);
    trayG.lineStyle(2.5, 0x243038, 1);
    trayG.fillRoundedRect(-24, -12, 48, 24, 7);
    trayG.strokeRoundedRect(-24, -12, 48, 24, 7);
    // Inner napkin
    trayG.fillStyle(0xfffdf8, 1);
    trayG.fillRoundedRect(-18, -7, 36, 14, 4);
    container.add(trayG);

    this.trayLayer.add(container);

    const healthy = Math.random() * 100 < this.nutritionRate;
    const tray: PatronTray = {
      container,
      x: startX,
      y,
      speed: 58 + Math.random() * 24,
      picked: false,
      bubbleShown: initialProgress > 0.3,
      healthy,
    };
    if (tray.bubbleShown) {
      this.attachTrayChoiceBubble(tray);
    }
    this.trays.push(tray);
  }

  private attachTrayChoiceBubble(tray: PatronTray): void {
    const healthyKeys = ['food_fruit', 'food_salad', 'food_water'];
    const treatKeys = ['food_cookie', 'food_soda', 'food_fries'];
    const pool = tray.healthy ? healthyKeys : treatKeys;
    const key = pool[Math.floor(Math.random() * pool.length)];

    const miniFood = this.add.image(0, -1, key).setScale(0.11);
    const badge = this.add
      .text(18, -14, tray.healthy ? '✓' : '★', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '13px',
        color: '#ffffff',
        backgroundColor: tray.healthy ? '#16A34A' : '#EA580C',
        padding: { x: 4, y: 1 },
      })
      .setOrigin(0.5, 0.5);

    tray.container.add([miniFood, badge]);
  }
}
