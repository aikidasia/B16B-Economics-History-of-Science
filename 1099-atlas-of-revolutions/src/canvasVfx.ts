export interface LinkNodePoint {
  x: number;
  y: number;
  leftX: number;
  rightX: number;
  color: string;
}

export interface LinkChain {
  points: LinkNodePoint[];
  style: 'preview' | 'locked' | 'friction';
}

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export class AtlasCanvasRenderer {
  private bgCanvas: HTMLCanvasElement;
  private bgCtx: CanvasRenderingContext2D;
  private vfxCanvas: HTMLCanvasElement;
  private vfxCtx: CanvasRenderingContext2D;
  private bgImg: HTMLImageElement;
  private bgLoaded = false;

  private width = 1280;
  private height = 720;
  private dpr = 1;
  private elapsed = 0;
  private paused = false;

  private motes: DustMote[] = [];
  private sparks: SparkParticle[] = [];
  private chains: LinkChain[] = [];
  private frictionFlash = 0;

  constructor(bgCanvas: HTMLCanvasElement, vfxCanvas: HTMLCanvasElement) {
    this.bgCanvas = bgCanvas;
    const bCtx = bgCanvas.getContext('2d');
    if (!bCtx) throw new Error('Could not initialize atlas background 2D context');
    this.bgCtx = bCtx;

    this.vfxCanvas = vfxCanvas;
    const vCtx = vfxCanvas.getContext('2d');
    if (!vCtx) throw new Error('Could not initialize atlas VFX 2D context');
    this.vfxCtx = vCtx;

    this.bgImg = new Image();
    this.bgImg.onload = () => {
      this.bgLoaded = true;
    };
    this.bgImg.src = 'assets/backgrounds/atlas_table.png';

    this.resize();
    this.initMotes();
  }

  public resize(): void {
    this.width = Math.max(1, window.innerWidth);
    this.height = Math.max(1, window.innerHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    for (const c of [this.bgCanvas, this.vfxCanvas]) {
      c.width = Math.round(this.width * this.dpr);
      c.height = Math.round(this.height * this.dpr);
      c.style.width = `${this.width}px`;
      c.style.height = `${this.height}px`;
    }
    this.bgCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.vfxCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  private initMotes(): void {
    this.motes = [];
    const count = 34;
    for (let i = 0; i < count; i++) {
      this.motes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (Math.random() - 0.5) * 8,
        vy: -4 - Math.random() * 10,
        r: 1.2 + Math.random() * 2.2,
        alpha: 0.16 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  public setChains(chains: LinkChain[]): void {
    this.chains = chains;
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public spawnHarmonyBurst(points: LinkNodePoint[]): void {
    for (const pt of points) {
      for (let i = 0; i < 16; i++) {
        const angle = (Math.PI * 2 * i) / 16 + Math.random() * 0.35;
        const speed = 35 + Math.random() * 95;
        this.sparks.push({
          x: pt.x,
          y: pt.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0.9 + Math.random() * 0.45,
          maxLife: 1.35,
          color: i % 2 === 0 ? '#ffe79e' : '#e7b84a',
          size: 2.2 + Math.random() * 2.6,
        });
      }
    }
  }

  public spawnFrictionBurst(points: LinkNodePoint[]): void {
    this.frictionFlash = 0.65;
    for (const pt of points) {
      for (let i = 0; i < 12; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 40 + Math.random() * 85;
        this.sparks.push({
          x: pt.x,
          y: pt.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0.55 + Math.random() * 0.3,
          maxLife: 0.85,
          color: i % 2 === 0 ? '#ff8b78' : '#e05a47',
          size: 2.0 + Math.random() * 2.4,
        });
      }
    }
  }

  public step(dt: number): void {
    if (this.paused) return;
    const clampedDt = Math.min(Math.max(dt, 0), 0.1);
    this.elapsed += clampedDt;

    if (this.frictionFlash > 0) {
      this.frictionFlash = Math.max(0, this.frictionFlash - clampedDt * 1.4);
    }

    for (const m of this.motes) {
      m.x += m.vx * clampedDt;
      m.y += m.vy * clampedDt;
      if (m.y < -10) {
        m.y = this.height + 10;
        m.x = Math.random() * this.width;
      }
      if (m.x < -10) m.x = this.width + 10;
      if (m.x > this.width + 10) m.x = -10;
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life -= clampedDt;
      if (s.life <= 0) {
        this.sparks.splice(i, 1);
        continue;
      }
      s.x += s.vx * clampedDt;
      s.y += s.vy * clampedDt;
      s.vx *= 0.94;
      s.vy *= 0.94;
    }
  }

  public render(): void {
    this.renderBackground();
    this.renderVfx();
  }

  private renderBackground(): void {
    const ctx = this.bgCtx;
    const w = this.width;
    const h = this.height;

    ctx.clearRect(0, 0, w, h);

    if (this.bgLoaded && this.bgImg.naturalWidth > 0) {
      const imgAspect = this.bgImg.naturalWidth / this.bgImg.naturalHeight;
      const viewAspect = w / h;
      let drawW = w;
      let drawH = h;
      let offsetX = 0;
      let offsetY = 0;
      if (viewAspect > imgAspect) {
        drawH = w / imgAspect;
        offsetY = (h - drawH) * 0.5;
      } else {
        drawW = h * imgAspect;
        offsetX = (w - drawW) * 0.5;
      }
      ctx.drawImage(this.bgImg, offsetX, offsetY, drawW, drawH);
      // Soft atmospheric dark wash to ensure crisp UI legibility
      ctx.fillStyle = 'rgba(10, 16, 28, 0.42)';
      ctx.fillRect(0, 0, w, h);
    } else {
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
      grad.addColorStop(0, '#1a2740');
      grad.addColorStop(1, '#0d1422');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // Subtle animated astrolabe compass rings
    ctx.save();
    ctx.translate(w * 0.5, h * 0.54);
    ctx.rotate(this.elapsed * 0.02);
    ctx.strokeStyle = 'rgba(231, 184, 74, 0.08)';
    ctx.lineWidth = 1;
    const baseR = Math.min(w, h) * 0.34;
    ctx.beginPath();
    ctx.arc(0, 0, baseR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.setLineDash([6, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, baseR * 1.24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Floating warm dust motes
    for (const m of this.motes) {
      const twinkle = 0.65 + 0.35 * Math.sin(this.elapsed * 2.1 + m.phase);
      ctx.fillStyle = `rgba(247, 214, 134, ${(m.alpha * twinkle).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private renderVfx(): void {
    const ctx = this.vfxCtx;
    const w = this.width;
    const h = this.height;
    ctx.clearRect(0, 0, w, h);

    // Draw glowing connection lines between selected or locked era cards
    for (const chain of this.chains) {
      if (chain.points.length < 2) continue;
      this.drawChain(ctx, chain);
    }

    // Draw spark particles
    for (const s of this.sparks) {
      const t = Math.max(0, s.life / s.maxLife);
      ctx.save();
      ctx.globalAlpha = t;
      ctx.fillStyle = s.color;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * (0.5 + 0.5 * t), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Brief subtle edge pulse on friction event
    if (this.frictionFlash > 0) {
      ctx.save();
      ctx.strokeStyle = `rgba(224, 90, 71, ${(this.frictionFlash * 0.55).toFixed(3)})`;
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.restore();
    }
  }

  private drawChain(ctx: CanvasRenderingContext2D, chain: LinkChain): void {
    const pts = chain.points;
    const isLocked = chain.style === 'locked';
    const isFriction = chain.style === 'friction';

    const outerColor = isFriction
      ? 'rgba(224, 90, 71, 0.82)'
      : isLocked
        ? 'rgba(231, 184, 74, 0.92)'
        : 'rgba(244, 200, 92, 0.72)';
    const coreColor = isFriction
      ? '#ffd1c9'
      : isLocked
        ? '#fff3c4'
        : '#ffe28a';

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const sx = a.rightX;
      const sy = a.y;
      const ex = b.leftX;
      const ey = b.y;
      const cpx = (sx + ex) * 0.5;
      const cpy = (sy + ey) * 0.5 + (isLocked ? -8 : -12);

      // Outer golden glow
      ctx.strokeStyle = outerColor;
      ctx.lineWidth = isLocked ? 5.5 : 4;
      ctx.shadowColor = isFriction ? '#e05a47' : '#f4c44e';
      ctx.shadowBlur = isLocked ? 16 : 10;
      if (!isLocked && !isFriction) {
        ctx.setLineDash([7, 5]);
        ctx.lineDashOffset = -this.elapsed * 26;
      } else {
        ctx.setLineDash([]);
      }

      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(cpx, cpy, ex, ey);
      ctx.stroke();

      // Inner bright core
      ctx.shadowBlur = 0;
      ctx.setLineDash([]);
      ctx.strokeStyle = coreColor;
      ctx.lineWidth = isLocked ? 2 : 1.5;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(cpx, cpy, ex, ey);
      ctx.stroke();

      // Traveling golden light pulse along locked chains
      if (isLocked) {
        const pulseT = (this.elapsed * 0.65 + i * 0.28) % 1;
        const inv = 1 - pulseT;
        const px = inv * inv * sx + 2 * inv * pulseT * cpx + pulseT * pulseT * ex;
        const py = inv * inv * sy + 2 * inv * pulseT * cpy + pulseT * pulseT * ey;
        ctx.fillStyle = '#fff9df';
        ctx.shadowColor = '#ffe28a';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(px, py, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Anchor node medallions at each linked card edge
    const drawPin = (px: number, py: number) => {
      ctx.shadowColor = isFriction ? '#e05a47' : '#f4c44e';
      ctx.shadowBlur = 10;
      ctx.fillStyle = isFriction ? '#e05a47' : '#e7b84a';
      ctx.beginPath();
      ctx.arc(px, py, isLocked ? 5.2 : 4.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#fff8dc';
      ctx.beginPath();
      ctx.arc(px, py, 2.1, 0, Math.PI * 2);
      ctx.fill();
    };

    for (let i = 0; i < pts.length; i++) {
      const pt = pts[i];
      if (i > 0) drawPin(pt.leftX, pt.y);
      if (i < pts.length - 1) drawPin(pt.rightX, pt.y);
    }

    ctx.restore();
  }
}
