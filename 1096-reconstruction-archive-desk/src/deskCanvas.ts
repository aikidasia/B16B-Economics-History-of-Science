interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

interface ShockRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

export class DeskCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private deskImg: HTMLImageElement;
  private deskLoaded = false;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private elapsed = 0;
  private motes: DustMote[] = [];
  private particles: BurstParticle[] = [];
  private rings: ShockRing[] = [];
  private resizeHandler: () => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('2D canvas context unavailable');
    }
    this.ctx = ctx;

    this.deskImg = new Image();
    this.deskImg.onload = () => {
      this.deskLoaded = true;
    };
    this.deskImg.src = 'assets/backgrounds/walnut_desk.png';

    this.resizeHandler = () => this.resize();
    window.addEventListener('resize', this.resizeHandler);
    this.resize();
    this.seedMotes();
  }

  private seedMotes(): void {
    this.motes = [];
    for (let i = 0; i < 34; i++) {
      this.motes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (Math.random() - 0.35) * 10,
        vy: -4 - Math.random() * 10,
        r: 1.2 + Math.random() * 2.2,
        alpha: 0.16 + Math.random() * 0.32,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(1, window.innerWidth);
    this.height = Math.max(1, window.innerHeight);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  public triggerBurst(kind: 'emerald' | 'crimson' | 'gold', xNorm = 0.36, yNorm = 0.56): void {
    const cx = this.width * xNorm;
    const cy = this.height * yNorm;

    const palette =
      kind === 'emerald'
        ? ['#42b886', '#ebcf83', '#248a62', '#f7e9c4']
        : kind === 'crimson'
          ? ['#d94b4b', '#ebcf83', '#9e2626']
          : ['#f5d77f', '#c9a14a', '#42b886', '#fff4d2'];

    this.rings.push({
      x: cx,
      y: cy,
      radius: 14,
      maxRadius: kind === 'gold' ? 140 : 105,
      life: 0,
      maxLife: 0.55,
      color: palette[0],
    });

    const count = kind === 'gold' ? 28 : 20;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = 70 + Math.random() * 170;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (kind === 'gold' ? 50 : 20),
        size: 3 + Math.random() * 4.5,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.45,
        color: palette[i % palette.length],
      });
    }
  }

  public step(dt: number): void {
    const clamped = Math.min(Math.max(dt, 0), 0.1);
    this.elapsed += clamped;

    for (const m of this.motes) {
      m.x += (m.vx + Math.sin(this.elapsed * 0.6 + m.phase) * 5) * clamped;
      m.y += m.vy * clamped;
      if (m.y < -10) {
        m.y = this.height + 10;
        m.x = Math.random() * this.width;
      }
      if (m.x < -10) m.x = this.width + 10;
      if (m.x > this.width + 10) m.x = -10;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += clamped;
      p.x += p.vx * clamped;
      p.y += p.vy * clamped;
      p.vy += 120 * clamped;
      p.vx *= 0.97;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
      }
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life += clamped;
      const t = Math.min(1, r.life / r.maxLife);
      r.radius = 14 + (r.maxRadius - 14) * (1 - (1 - t) * (1 - t));
      if (r.life >= r.maxLife) {
        this.rings.splice(i, 1);
      }
    }
  }

  public render(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.clearRect(0, 0, w, h);

    if (this.deskLoaded && this.deskImg.naturalWidth > 0) {
      const iw = this.deskImg.naturalWidth;
      const ih = this.deskImg.naturalHeight;
      const scale = Math.max(w / iw, h / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (w - dw) * 0.5;
      const dy = (h - dh) * 0.5;
      ctx.drawImage(this.deskImg, dx, dy, dw, dh);
    } else {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#362113');
      grad.addColorStop(0.5, '#24150c');
      grad.addColorStop(1, '#170d07');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // Warm archival banker's lamp glow from upper-left
    const pulse = 0.04 * Math.sin(this.elapsed * 0.9);
    const lamp = ctx.createRadialGradient(w * 0.22, h * 0.14, 10, w * 0.28, h * 0.24, Math.max(w, h) * 0.78);
    lamp.addColorStop(0, `rgba(255, 224, 152, ${0.18 + pulse})`);
    lamp.addColorStop(0.55, 'rgba(20, 48, 34, 0.06)');
    lamp.addColorStop(1, 'rgba(8, 5, 3, 0.42)');
    ctx.fillStyle = lamp;
    ctx.fillRect(0, 0, w, h);

    // Drifting golden dust motes
    for (const m of this.motes) {
      const twinkle = 0.65 + 0.35 * Math.sin(this.elapsed * 1.4 + m.phase);
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(244, 217, 150, ${m.alpha * twinkle})`;
      ctx.fill();
    }

    // Shockwave rings from stamps
    for (const r of this.rings) {
      const alpha = Math.max(0, 1 - r.life / r.maxLife);
      ctx.save();
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = alpha * 0.75;
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.restore();
    }

    // Sparkle burst particles
    for (const p of this.particles) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  public dispose(): void {
    window.removeEventListener('resize', this.resizeHandler);
  }
}
