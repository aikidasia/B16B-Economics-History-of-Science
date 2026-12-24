import Phaser from 'phaser';

interface DustMote {
  x: number;
  y: number;
  r: number;
  speedY: number;
  drift: number;
  phase: number;
  alpha: number;
}

export class TitleScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private geoGfx!: Phaser.GameObjects.Graphics;
  private motes: DustMote[] = [];
  private elapsed = 0;

  constructor() {
    super({ key: 'TitleScene' });
  }

  create(): void {
    this.elapsed = 0;
    this.bg = this.add.image(0, 0, 'bg_alexandria').setOrigin(0.5);
    this.geoGfx = this.add.graphics();

    this.motes = Array.from({ length: 34 }, (_, i) => ({
      x: ((i * 97) % 100) / 100,
      y: ((i * 53) % 100) / 100,
      r: 2 + (i % 4),
      speedY: 0.008 + (i % 5) * 0.003,
      drift: 0.004 + (i % 3) * 0.002,
      phase: i * 0.7,
      alpha: 0.25 + (i % 4) * 0.14,
    }));

    this.layout(this.scale.width, this.scale.height);
    const onResize = (size: Phaser.Structs.Size) => this.layout(size.width, size.height);
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });
  }

  private layout(w: number, h: number): void {
    if (!this.bg) return;
    const scale = Math.max(w / this.bg.width, h / this.bg.height);
    this.bg.setPosition(w * 0.5, h * 0.5).setScale(scale);
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.elapsed += dt;

    const w = this.scale.width;
    const h = this.scale.height;
    const cx = w * 0.5;
    const cy = h * 0.42;
    const radius = Math.min(w, h) * 0.36;

    this.geoGfx.clear();

    // Subtle rotating golden geometric astrolabe rings in the sunlit sky
    this.geoGfx.lineStyle(2, 0xc9922c, 0.32);
    this.geoGfx.strokeCircle(cx, cy, radius);
    this.geoGfx.lineStyle(1.5, 0xb84b31, 0.22);
    this.geoGfx.strokeCircle(cx, cy, radius * 0.84);

    // Rotating degree ticks
    const tickCount = 36;
    for (let i = 0; i < tickCount; i++) {
      const a = (i / tickCount) * Math.PI * 2 + this.elapsed * 0.08;
      const inner = i % 3 === 0 ? radius * 0.91 : radius * 0.95;
      this.geoGfx.lineStyle(i % 3 === 0 ? 2 : 1, 0xc9922c, 0.34);
      this.geoGfx.lineBetween(
        cx + Math.cos(a) * inner,
        cy + Math.sin(a) * inner,
        cx + Math.cos(a) * radius,
        cy + Math.sin(a) * radius
      );
    }

    // Gentle sunlit golden dust motes
    for (const m of this.motes) {
      m.y -= m.speedY * dt;
      if (m.y < -0.05) m.y = 1.05;
      const mx = (m.x + Math.sin(this.elapsed * 0.7 + m.phase) * m.drift) * w;
      const my = m.y * h;
      this.geoGfx.fillStyle(0xfff1be, m.alpha);
      this.geoGfx.fillCircle(mx, my, m.r);
    }
  }
}
