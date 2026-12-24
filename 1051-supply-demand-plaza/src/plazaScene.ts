import Phaser from 'phaser';
import type { MarketMetrics } from './types';

interface ShopperAgent {
  sprite: Phaser.GameObjects.Sprite;
  umbrella: Phaser.GameObjects.Arc;
  bubble: Phaser.GameObjects.Text;
  role: 'browse' | 'queue' | 'leave';
  targetX: number;
  targetY: number;
  speed: number;
  phase: number;
  timer: number;
  queueSlot: number;
}

interface CrateSlot {
  sprite: Phaser.GameObjects.Sprite;
  baseX: number;
  baseY: number;
  isSurplus: boolean;
}

interface RainDrop {
  x: number;
  y: number;
  speed: number;
  len: number;
}

interface ParticleMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

export class PlazaScene extends Phaser.Scene {
  private cobble!: Phaser.GameObjects.TileSprite;
  private plazaCarpet!: Phaser.GameObjects.Graphics;
  private warningRing!: Phaser.GameObjects.Graphics;
  private weatherOverlay!: Phaser.GameObjects.Graphics;
  private fxGraphics!: Phaser.GameObjects.Graphics;

  private stall!: Phaser.GameObjects.Image;
  private planters: Phaser.GameObjects.Image[] = [];
  private crates: CrateSlot[] = [];
  private shoppers: ShopperAgent[] = [];
  private rainDrops: RainDrop[] = [];
  private motes: ParticleMote[] = [];

  private metrics: MarketMetrics | null = null;
  private elapsed = 0;
  private centerX = 320;
  private centerY = 260;
  private resolutionMode: 'none' | 'rot' | 'clearance' = 'none';
  private resolutionTimer = 0;

  private onReadyCb?: () => void;

  constructor() {
    super({ key: 'PlazaScene' });
  }

  public setOnReady(cb: () => void): void {
    this.onReadyCb = cb;
  }

  public preload(): void {
    this.load.image('plaza_cobble', 'assets/backgrounds/plaza_cobble.png');
    this.load.image('stall_strawberries', 'assets/sprites/stall_strawberries.png');
    this.load.image('stall_cinema', 'assets/sprites/stall_cinema.png');
    this.load.image('stall_pharmacy', 'assets/sprites/stall_pharmacy.png');
    this.load.image('stall_housing', 'assets/sprites/stall_housing.png');
    this.load.image('plaza_planter', 'assets/sprites/plaza_planter.png');
    this.load.spritesheet('crates_sheet', 'assets/sprites/crates_sheet_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('shopper_sheet', 'assets/sprites/shopper_sheet_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
  }

  public create(): void {
    this.planters = [];
    this.crates = [];
    this.shoppers = [];
    this.rainDrops = [];
    this.motes = [];
    this.elapsed = 0;
    this.resolutionMode = 'none';
    this.resolutionTimer = 0;

    const w = Math.max(200, this.scale.width);
    const h = Math.max(200, this.scale.height);

    // Seamless tiled cobblestone ground
    this.cobble = this.add.tileSprite(0, 0, w, h, 'plaza_cobble').setOrigin(0, 0);
    this.cobble.setTileScale(0.32, 0.32);

    // Subtle warm plaza apron / stall mat + warning ring graphics
    this.plazaCarpet = this.add.graphics().setDepth(2);
    this.warningRing = this.add.graphics().setDepth(3);

    // Decorative corner planters
    for (let i = 0; i < 4; i++) {
      const p = this.add.image(0, 0, 'plaza_planter').setDepth(4);
      this.planters.push(p);
    }

    // Active market stall
    this.stall = this.add.image(w / 2, h * 0.42, 'stall_strawberries').setDepth(6);

    // Pool of 14 supply crates around the stall
    for (let i = 0; i < 14; i++) {
      const sprite = this.add.sprite(0, 0, 'crates_sheet', 0).setDepth(5).setVisible(false);
      this.crates.push({ sprite, baseX: 0, baseY: 0, isSurplus: i >= 4 });
    }

    // Pool of 14 neighborhood shoppers (start right inside the plaza for immediate life!)
    const umbrellaColors = [0xef4444, 0x3b82f6, 0xf59e0b, 0x10b981, 0xa855f7];
    for (let i = 0; i < 14; i++) {
      const frame = i % 4;
      const startAngle = (i / 14) * Math.PI * 1.4 + 0.15;
      const startR = Math.min(w, h) * (0.22 + (i % 3) * 0.05);
      const sx = Phaser.Math.Clamp(w * 0.5 + Math.cos(startAngle) * startR, 48, w - 48);
      const sy = Phaser.Math.Clamp(h * 0.55 + Math.sin(startAngle) * startR * 0.55, h * 0.42, h - 82);
      const sprite = this.add.sprite(sx, sy, 'shopper_sheet', frame).setDepth(8);
      const umbrella = this.add
        .circle(sx, sy - 6, 16, umbrellaColors[i % umbrellaColors.length], 0.92)
        .setStrokeStyle(2, 0x241c16)
        .setDepth(9)
        .setVisible(false);
      const bubble = this.add
        .text(sx, sy - 22, '', {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '12px',
          color: '#241c16',
          backgroundColor: '#fffdf7',
          padding: { x: 5, y: 2 },
        })
        .setOrigin(0.5, 1)
        .setDepth(12)
        .setVisible(false);

      this.shoppers.push({
        sprite,
        umbrella,
        bubble,
        role: 'browse',
        targetX: sx,
        targetY: sy,
        speed: 98 + (i % 4) * 14,
        phase: i * 1.1,
        timer: 0.6 + (i % 5) * 0.6,
        queueSlot: i,
      });
    }

    // Raindrops pool
    for (let i = 0; i < 55; i++) {
      this.rainDrops.push({
        x: Math.random() * w,
        y: Math.random() * h,
        speed: 320 + Math.random() * 140,
        len: 12 + Math.random() * 10,
      });
    }

    // Weather tint & particle overlay
    this.weatherOverlay = this.add.graphics().setDepth(14);
    this.fxGraphics = this.add.graphics().setDepth(15);

    this.layoutScene(w, h);

    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });

    if (this.metrics) {
      this.applyMetrics(this.metrics, false);
    }

    if (this.onReadyCb) {
      this.onReadyCb();
    }
  }

  private layoutScene(width: number, height: number): void {
    const w = Math.max(200, width);
    const h = Math.max(180, height);
    this.centerX = w * 0.5;
    this.centerY = h * 0.44;

    if (this.cobble) {
      this.cobble.setSize(w, h);
    }

    const minDim = Math.min(w, h);
    const stallScale = Phaser.Math.Clamp(minDim / 920, 0.28, 0.48);
    this.stall.setPosition(this.centerX, this.centerY - minDim * 0.04).setScale(stallScale);

    // Draw warm plaza mat under stall
    this.plazaCarpet.clear();
    const matW = 240 * (stallScale / 0.4);
    const matH = 145 * (stallScale / 0.4);
    this.plazaCarpet.fillStyle(0xf5e6cc, 0.55);
    this.plazaCarpet.fillRoundedRect(this.centerX - matW / 2, this.centerY - matH * 0.48, matW, matH, 18);
    this.plazaCarpet.lineStyle(3, 0x8b6b4a, 0.55);
    this.plazaCarpet.strokeRoundedRect(this.centerX - matW / 2, this.centerY - matH * 0.48, matW, matH, 18);

    // Corner planters
    const pScale = Phaser.Math.Clamp(minDim / 1500, 0.16, 0.26);
    const padX = Math.max(36, w * 0.12);
    const padYTop = Math.max(70, h * 0.22);
    const padYBot = Math.max(76, h * 0.22);
    const coords = [
      [padX, padYTop],
      [w - padX, padYTop],
      [padX, h - padYBot],
      [w - padX, h - padYBot],
    ];
    this.planters.forEach((p, idx) => {
      p.setPosition(coords[idx][0], coords[idx][1]).setScale(pScale);
    });

    // Position crate slots neatly flanking the stall (first 4 = normal stock, rest = surplus overflow)
    const crateScale = Phaser.Math.Clamp(minDim / 2700, 0.085, 0.14);
    const spreadX = Math.max(66, matW * 0.46);
    const crateOffsets: Array<[number, number]> = [
      [-spreadX * 0.85, 16],
      [spreadX * 0.85, 16],
      [-spreadX * 0.95, -24],
      [spreadX * 0.95, -24],
      // Surplus overflow crates spilling out around the plaza
      [-spreadX * 1.35, 30],
      [spreadX * 1.35, 30],
      [-spreadX * 1.38, -8],
      [spreadX * 1.38, -8],
      [-spreadX * 1.15, 58],
      [spreadX * 1.15, 58],
      [-spreadX * 0.68, 56],
      [spreadX * 0.68, 56],
      [-spreadX * 1.55, 62],
      [spreadX * 1.55, 62],
    ];
    this.crates.forEach((c, idx) => {
      const [ox, oy] = crateOffsets[idx];
      c.baseX = this.centerX + ox;
      c.baseY = this.centerY + oy;
      c.sprite.setPosition(c.baseX, c.baseY).setScale(crateScale);
    });

    // Scale shoppers proportionally
    const shopperScale = Phaser.Math.Clamp(minDim / 2150, 0.14, 0.22);
    this.shoppers.forEach((s) => {
      s.sprite.setScale(shopperScale);
      s.umbrella.setRadius(Math.max(12, 22 * (shopperScale / 0.18)));
    });
  }

  public applyMetrics(m: MarketMetrics, animateStall = true): void {
    const prevGood = this.metrics?.good.id;
    this.metrics = m;
    if (!this.stall) return;

    if (prevGood !== m.good.id) {
      this.stall.setTexture(m.good.stallTexture);
      if (animateStall) {
        const baseScale = this.stall.scaleX;
        this.tweens.add({
          targets: this.stall,
          scaleX: baseScale * 1.1,
          scaleY: baseScale * 1.1,
          duration: 110,
          yoyo: true,
          ease: 'Back.easeOut',
        });
      }
    }

    // Reset day-end rot/clearance visual once user tweaks controls
    if (this.resolutionTimer <= 0) {
      this.resolutionMode = 'none';
    }

    this.updateCrateVisibility();
  }

  public triggerDayEndVisual(resolution: 'balanced' | 'shortage' | 'rot' | 'clearance'): void {
    if (!this.crates.length) return;
    if (resolution === 'rot') {
      this.resolutionMode = 'rot';
      this.resolutionTimer = 3.2;
      this.crates.forEach((c) => {
        if (c.sprite.visible && c.isSurplus) {
          c.sprite.setFrame(2); // Rotting crate
          this.spawnMotes(c.baseX, c.baseY - 6, 0x65a30d, 6);
        }
      });
    } else if (resolution === 'clearance') {
      this.resolutionMode = 'clearance';
      this.resolutionTimer = 3.2;
      this.crates.forEach((c) => {
        if (c.sprite.visible && c.isSurplus) {
          c.sprite.setFrame(1); // Clearance yellow-tag crate
          this.spawnMotes(c.baseX, c.baseY - 6, 0xf59e0b, 6);
        }
      });
    } else if (resolution === 'balanced') {
      this.resolutionMode = 'none';
      this.spawnMotes(this.centerX, this.centerY - 12, 0x10b981, 14);
    }
  }

  private spawnMotes(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      this.motes.push({
        x: x + (Math.random() - 0.5) * 26,
        y: y + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * 24,
        vy: -28 - Math.random() * 28,
        life: 0,
        maxLife: 1.0 + Math.random() * 0.7,
        color,
        size: 3 + Math.random() * 3,
      });
    }
  }

  private updateCrateVisibility(): void {
    if (!this.metrics) return;
    const m = this.metrics;
    let visibleCount = 4;
    if (m.imbalanceType === 'shortage') {
      visibleCount = Math.max(1, Math.min(3, Math.round(m.qtySupplied / 18)));
    } else if (m.imbalanceType === 'surplus') {
      const extra = Math.min(10, Math.max(3, Math.round(m.imbalanceAmount / 6)));
      visibleCount = 4 + extra;
    } else {
      visibleCount = Math.max(2, Math.min(5, Math.round(m.qtyTraded / 14)));
    }

    this.crates.forEach((c, idx) => {
      const show = idx < visibleCount;
      c.sprite.setVisible(show);
      if (show) {
        if (this.resolutionMode === 'rot' && c.isSurplus) {
          c.sprite.setFrame(2);
        } else if (this.resolutionMode === 'clearance' && c.isSurplus) {
          c.sprite.setFrame(1);
        } else {
          c.sprite.setFrame(0);
        }
      }
    });
  }

  public stepSimulation(dtSec: number): void {
    const dt = Math.min(0.05, Math.max(0.001, dtSec));
    this.elapsed += dt;

    if (this.resolutionTimer > 0) {
      this.resolutionTimer -= dt;
      if (this.resolutionTimer <= 0) {
        this.resolutionMode = 'none';
        this.updateCrateVisibility();
      }
    }

    const w = Math.max(200, this.scale.width);
    const h = Math.max(180, this.scale.height);
    const m = this.metrics;

    // 1. Pulsing warning ring around stall during market imbalance
    this.warningRing.clear();
    if (m && m.imbalanceType !== 'balanced') {
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 6.5);
      const color = m.imbalanceType === 'shortage' ? 0xef4444 : 0xea580c;
      const radius = Math.min(w, h) * (0.24 + pulse * 0.03);
      this.warningRing.lineStyle(5, color, 0.35 + pulse * 0.45);
      this.warningRing.strokeCircle(this.centerX, this.centerY, radius);
    }

    // 2. Update Shoppers (queue during shortage, sparse during surplus, steady flow at equilibrium)
    const isRain = m?.shock === 'rainstorm';
    const isCraze = m?.shock === 'craze';
    const activeShoppers =
      m?.imbalanceType === 'shortage'
        ? 14
        : m?.imbalanceType === 'surplus'
          ? 5
          : isCraze
            ? 12
            : 8;

    const queueStartY = this.centerY + Math.min(w, h) * 0.16;
    const queueStep = Math.max(22, Math.min(34, h * 0.075));

    this.shoppers.forEach((s, idx) => {
      const active = idx < activeShoppers;
      s.sprite.setVisible(active);
      if (!active) {
        s.umbrella.setVisible(false);
        s.bubble.setVisible(false);
        return;
      }

      if (m?.imbalanceType === 'shortage') {
        // Winding queue out the door!
        const row = Math.floor(idx / 5);
        const col = idx % 5;
        const dir = row % 2 === 0 ? 1 : -1;
        const offsetX = (col - 2) * queueStep * 0.95 * dir;
        s.targetX = Phaser.Math.Clamp(this.centerX + offsetX, 34, w - 34);
        s.targetY = Phaser.Math.Clamp(queueStartY + row * queueStep, queueStartY, h - 68);
        s.role = 'queue';
      } else {
        // Smooth market browsing & buying cycle
        s.timer -= dt;
        if (s.timer <= 0) {
          if (s.role === 'browse') {
            s.role = 'leave';
            s.targetX = idx % 2 === 0 ? -30 : w + 30;
            s.targetY = Phaser.Math.Clamp(this.centerY + 40 + (idx % 4) * 28, 70, h - 64);
            s.timer = 2.6 + (idx % 3) * 0.6;
            if (m?.imbalanceType === 'surplus') {
              s.bubble.setText('Too pricey!').setVisible(true);
            } else {
              s.bubble.setText('Great deal!').setVisible(true);
            }
          } else {
            s.role = 'browse';
            const angle = (idx / Math.max(1, activeShoppers)) * Math.PI * 1.1 + 0.25;
            const dist = Math.min(w, h) * 0.2 + (idx % 3) * 14;
            s.targetX = Phaser.Math.Clamp(this.centerX + Math.cos(angle) * dist, 40, w - 40);
            s.targetY = Phaser.Math.Clamp(this.centerY + Math.sin(angle) * dist * 0.7 + 16, 75, h - 68);
            s.timer = 2.4 + (idx % 4) * 0.7;
            s.bubble.setVisible(false);
          }
        }
      }

      // Move toward target
      const dx = s.targetX - s.sprite.x;
      const dy = s.targetY - s.sprite.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 3) {
        const step = Math.min(dist, s.speed * dt);
        s.sprite.x += (dx / dist) * step;
        s.sprite.y += (dy / dist) * step;
        // Cheerful walking bob
        s.sprite.rotation = Math.sin(this.elapsed * 9 + s.phase) * 0.1;
      } else {
        // Queue impatience wiggle
        s.sprite.rotation =
          s.role === 'queue' ? Math.sin(this.elapsed * 7 + s.phase) * 0.08 : 0;
      }

      // Wrap off-screen shoppers back in smoothly
      if (s.sprite.x < -36 || s.sprite.x > w + 36) {
        s.sprite.x = s.sprite.x < 0 ? w + 24 : -24;
      }

      // Rain umbrella
      s.umbrella.setVisible(Boolean(isRain));
      if (isRain) {
        s.umbrella.setPosition(s.sprite.x, s.sprite.y - 6);
      }

      // Shortage queue bubbles on first few waiting shoppers
      if (m?.imbalanceType === 'shortage') {
        const showQ = idx % 4 === 0 && Math.sin(this.elapsed * 1.8 + idx) > 0.15;
        s.bubble.setVisible(showQ);
        if (showQ) {
          s.bubble.setText(idx === 0 ? 'Sold out?!' : 'Long line!');
        }
      }
      if (s.bubble.visible) {
        s.bubble.setPosition(s.sprite.x, s.sprite.y - 22);
      }
    });

    // 3. Weather & Shock VFX
    this.weatherOverlay.clear();
    this.fxGraphics.clear();

    if (isRain) {
      this.weatherOverlay.fillStyle(0x1e3a5f, 0.22);
      this.weatherOverlay.fillRect(0, 0, w, h);

      this.fxGraphics.lineStyle(1.8, 0xc7e6ff, 0.72);
      for (const drop of this.rainDrops) {
        drop.x -= drop.speed * 0.24 * dt;
        drop.y += drop.speed * dt;
        if (drop.y > h) {
          drop.y = -15;
          drop.x = Math.random() * (w + 80);
        }
        if (drop.x < -20) drop.x = w + 20;
        this.fxGraphics.lineBetween(drop.x, drop.y, drop.x - drop.len * 0.24, drop.y + drop.len);
      }
    } else if (m?.shock === 'harvest') {
      // Warm sunlit harvest glow
      this.weatherOverlay.fillStyle(0xfbbf24, 0.12);
      this.weatherOverlay.fillRect(0, 0, w, h);
      if (Math.random() < dt * 5) {
        this.spawnMotes(Math.random() * w, h * 0.75, 0xf59e0b, 1);
      }
    } else if (isCraze) {
      // Hype sparkles around stall
      if (Math.random() < dt * 8) {
        this.spawnMotes(
          this.centerX + (Math.random() - 0.5) * 140,
          this.centerY + (Math.random() - 0.5) * 80,
          Math.random() > 0.5 ? 0xf43f5e : 0xf59e0b,
          1,
        );
      }
    }

    // 4. Floating particle motes (stink puffs, clearance sparkles, craze hearts)
    for (let i = this.motes.length - 1; i >= 0; i--) {
      const pt = this.motes[i];
      pt.life += dt;
      if (pt.life >= pt.maxLife) {
        this.motes.splice(i, 1);
        continue;
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      const alpha = 1 - pt.life / pt.maxLife;
      this.fxGraphics.fillStyle(pt.color, alpha * 0.85);
      this.fxGraphics.fillCircle(pt.x, pt.y, pt.size * (0.7 + alpha * 0.4));
    }
  }

  public update(_time: number, delta: number): void {
    this.stepSimulation(delta / 1000);
  }
}
