import Phaser from 'phaser';
import { NegotiationEngine } from '../engine/NegotiationEngine';

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
}

interface SparkleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

export class BoardroomScene extends Phaser.Scene {
  private engine: NegotiationEngine;
  private bgImage!: Phaser.GameObjects.Image;
  private mugSprite!: Phaser.GameObjects.Image;
  private notebookSprite!: Phaser.GameObjects.Image;
  private tabletSprite!: Phaser.GameObjects.Image;
  private auraGraphics!: Phaser.GameObjects.Graphics;
  private fxGraphics!: Phaser.GameObjects.Graphics;

  private motes: DustMote[] = [];
  private sparkles: SparkleParticle[] = [];
  private elapsed = 0;
  private targetAuraRadius = 90;
  private currentAuraRadius = 90;
  private auraInZopa = false;

  private boundOnResize?: (gameSize: Phaser.Structs.Size) => void;
  private boundOnInsight?: () => void;
  private boundOnDealUpdated?: (m: { inZopa: boolean; pieScore: number }) => void;
  private boundOnDealWin?: () => void;
  private boundOnTrustDropped?: () => void;

  constructor(engine: NegotiationEngine) {
    super({ key: 'BoardroomScene' });
    this.engine = engine;
  }

  preload(): void {
    this.load.image('boardroom_bg', 'assets/backgrounds/boardroom_table.png');
    this.load.image('prop_mug', 'assets/sprites/prop_coffee_mug.png');
    this.load.image('prop_notebook', 'assets/sprites/prop_notebook.png');
    this.load.image('prop_tablet', 'assets/sprites/prop_tablet.png');
  }

  create(): void {
    this.elapsed = 0;
    this.sparkles = [];
    this.motes = [];

    this.bgImage = this.add.image(0, 0, 'boardroom_bg').setOrigin(0.5);

    this.mugSprite = this.add.image(0, 0, 'prop_mug').setOrigin(0.5).setAlpha(0.9);
    this.notebookSprite = this.add.image(0, 0, 'prop_notebook').setOrigin(0.5).setAlpha(0.88).setAngle(-7);
    this.tabletSprite = this.add.image(0, 0, 'prop_tablet').setOrigin(0.5).setAlpha(0.88).setAngle(6);

    this.auraGraphics = this.add.graphics();
    this.fxGraphics = this.add.graphics();

    const w = this.scale.width;
    const h = this.scale.height;
    for (let i = 0; i < 24; i++) {
      this.motes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 10,
        vy: -4 - Math.random() * 8,
        radius: 1.5 + Math.random() * 2.2,
        alpha: 0.15 + Math.random() * 0.28,
        phase: Math.random() * Math.PI * 2,
      });
    }

    this.layoutScene(w, h);

    this.boundOnResize = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.boundOnResize);

    this.boundOnInsight = () => {
      this.spawnBurst(this.scale.width * 0.5, this.scale.height * 0.5, 22, 0xeab75e);
    };
    this.boundOnDealUpdated = (m) => {
      this.auraInZopa = m.inZopa;
      this.targetAuraRadius = 70 + Math.min(180, m.pieScore * 0.85);
      if (m.inZopa) {
        this.spawnBurst(this.scale.width * 0.5, this.scale.height * 0.5, 16, 0x38d9c0);
      }
    };
    this.boundOnDealWin = () => {
      this.auraInZopa = true;
      this.targetAuraRadius = 250;
      this.spawnBurst(this.scale.width * 0.5, this.scale.height * 0.48, 48, 0x34d399);
      this.spawnBurst(this.scale.width * 0.5, this.scale.height * 0.48, 30, 0xffd98a);
    };
    this.boundOnTrustDropped = () => {
      this.spawnBurst(this.scale.width * 0.5, this.scale.height * 0.5, 14, 0xf87171);
    };

    this.engine.on('insight-unlocked', this.boundOnInsight);
    this.engine.on('deal-updated', this.boundOnDealUpdated);
    this.engine.on('deal-win', this.boundOnDealWin);
    this.engine.on('trust-dropped', this.boundOnTrustDropped);

    this.events.once('shutdown', () => {
      if (this.boundOnResize) this.scale.off('resize', this.boundOnResize);
      if (this.boundOnInsight) this.engine.off('insight-unlocked', this.boundOnInsight);
      if (this.boundOnDealUpdated) this.engine.off('deal-updated', this.boundOnDealUpdated);
      if (this.boundOnDealWin) this.engine.off('deal-win', this.boundOnDealWin);
      if (this.boundOnTrustDropped) this.engine.off('trust-dropped', this.boundOnTrustDropped);
    });
  }

  private layoutScene(width: number, height: number): void {
    const cx = width * 0.5;
    const cy = height * 0.5;

    // Cover-scale background image cleanly
    const texW = 2048;
    const texH = 1024;
    const coverScale = Math.max(width / texW, height / texH);
    this.bgImage.setPosition(cx, cy).setScale(coverScale);

    // Position tabletop props around the wood margins
    const propScale = Math.max(0.28, Math.min(0.54, Math.min(width, height) / 1450));
    this.mugSprite
      .setPosition(width * 0.06, height * 0.88)
      .setScale(propScale);
    this.notebookSprite
      .setPosition(width * 0.93, height * 0.88)
      .setScale(propScale * 1.15);
    this.tabletSprite
      .setPosition(width * 0.93, height * 0.14)
      .setScale(propScale * 1.05);
  }

  private spawnBurst(x: number, y: number, count: number, color: number): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 55 + Math.random() * 175;
      this.sparkles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.55,
        color,
        size: 2.5 + Math.random() * 3.5,
      });
    }
  }

  update(_time: number, deltaMs: number): void {
    const dt = Math.min(0.05, deltaMs / 1000);
    this.elapsed += dt;

    const w = this.scale.width;
    const h = this.scale.height;
    const cx = w * 0.5;
    const cy = h * 0.52;

    // Smoothly animate ZOPA aura radius
    this.currentAuraRadius += (this.targetAuraRadius - this.currentAuraRadius) * Math.min(1, dt * 4);
    const pulse = Math.sin(this.elapsed * 2.2) * 8;
    const r = this.currentAuraRadius + pulse;

    this.auraGraphics.clear();
    const ringColor = this.auraInZopa ? 0x38d9c0 : 0xeab75e;
    const outerAlpha = this.auraInZopa ? 0.16 : 0.09;

    this.auraGraphics.fillStyle(ringColor, outerAlpha * 0.65);
    this.auraGraphics.fillCircle(cx, cy, r * 1.15);

    this.auraGraphics.lineStyle(2, ringColor, this.auraInZopa ? 0.45 : 0.22);
    this.auraGraphics.strokeCircle(cx, cy, r);

    this.auraGraphics.lineStyle(1.5, 0xffd98a, this.auraInZopa ? 0.35 : 0.15);
    this.auraGraphics.strokeCircle(cx, cy, r * 0.72);

    // Draw ambient warm dust motes and sparkle bursts
    this.fxGraphics.clear();
    for (const m of this.motes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.y < -10) {
        m.y = h + 10;
        m.x = Math.random() * w;
      }
      if (m.x < -10) m.x = w + 10;
      if (m.x > w + 10) m.x = -10;
      const a = m.alpha * (0.65 + 0.35 * Math.sin(this.elapsed * 1.8 + m.phase));
      this.fxGraphics.fillStyle(0xffdf99, a);
      this.fxGraphics.fillCircle(m.x, m.y, m.radius);
    }

    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const p = this.sparkles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.sparkles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
      const t = 1 - p.life / p.maxLife;
      this.fxGraphics.fillStyle(p.color, t * 0.9);
      this.fxGraphics.fillCircle(p.x, p.y, p.size * t);
    }
  }
}
