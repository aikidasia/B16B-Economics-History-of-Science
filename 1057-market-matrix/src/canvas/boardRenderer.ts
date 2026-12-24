import { MarketSlice } from '../types';

interface BgNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export class BoardRenderer {
  private bgCanvas: HTMLCanvasElement;
  private bgCtx: CanvasRenderingContext2D;
  private pieCanvas: HTMLCanvasElement;
  private pieCtx: CanvasRenderingContext2D;

  private width = 1280;
  private height = 720;
  private dpr = 1;
  private time = 0;

  private nodes: BgNode[] = [];
  private particles: Particle[] = [];

  private targetSlices: MarketSlice[] = [];
  private displayShares: number[] = [];
  private highlightedSlice = -1;
  private freezePulse = 0;

  constructor(bgCanvas: HTMLCanvasElement, pieCanvas: HTMLCanvasElement) {
    this.bgCanvas = bgCanvas;
    this.pieCanvas = pieCanvas;
    const bgCtx = bgCanvas.getContext('2d');
    const pieCtx = pieCanvas.getContext('2d');
    if (!bgCtx || !pieCtx) {
      throw new Error('Could not initialize 2D canvas contexts');
    }
    this.bgCtx = bgCtx;
    this.pieCtx = pieCtx;

    this.resize();
    this.initNodes();
  }

  private initNodes(): void {
    const palette = ['#38bdf8', '#22c55e', '#f59e0b', '#64748b'];
    this.nodes = [];
    for (let i = 0; i < 24; i++) {
      this.nodes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (Math.random() - 0.5) * 18,
        vy: (Math.random() - 0.5) * 14,
        r: 2 + Math.random() * 2.2,
        color: palette[i % palette.length]
      });
    }
  }

  resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(window.innerWidth, 320);
    this.height = Math.max(window.innerHeight, 320);

    this.bgCanvas.width = Math.floor(this.width * this.dpr);
    this.bgCanvas.height = Math.floor(this.height * this.dpr);
    this.bgCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    const pieSize = 138;
    this.pieCanvas.width = Math.floor(pieSize * this.dpr);
    this.pieCanvas.height = Math.floor(pieSize * this.dpr);
    this.pieCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  setSlices(slices: MarketSlice[]): void {
    this.targetSlices = slices;
    if (this.displayShares.length !== slices.length) {
      this.displayShares = slices.map((s) => s.share);
      this.highlightedSlice = -1;
    }
  }

  setHighlightedSlice(index: number): void {
    this.highlightedSlice = index;
  }

  setFreezeActive(active: boolean): void {
    this.freezePulse = active ? 1 : 0;
  }

  spawnBurst(color: string, count = 28): void {
    const cx = this.width * 0.5;
    const cy = this.height * 0.42;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
      const speed = 75 + Math.random() * 190;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.9 + Math.random() * 0.5,
        maxLife: 1.4,
        size: 3 + Math.random() * 3.5,
        color
      });
    }
  }

  update(dt: number): void {
    this.time += dt;

    // Update ambient diplomatic board nodes
    for (const n of this.nodes) {
      n.x += n.vx * dt;
      n.y += n.vy * dt;
      if (n.x < -20) n.x = this.width + 20;
      if (n.x > this.width + 20) n.x = -20;
      if (n.y < -20) n.y = this.height + 20;
      if (n.y > this.height + 20) n.y = -20;
    }

    // Update burst particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    // Smoothly interpolate pie slices
    const lerp = Math.min(1, dt * 8.5);
    for (let i = 0; i < this.targetSlices.length; i++) {
      const cur = this.displayShares[i] ?? this.targetSlices[i].share;
      this.displayShares[i] = cur + (this.targetSlices[i].share - cur) * lerp;
    }
  }

  render(): void {
    this.renderBackground();
    this.renderPie();
  }

  private renderBackground(): void {
    const ctx = this.bgCtx;
    const w = this.width;
    const h = this.height;

    // Deep slate base
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);

    // Subtle radial table spotlight
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    if (this.freezePulse > 0) {
      grad.addColorStop(0, 'rgba(239, 68, 68, 0.14)');
      grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    } else {
      grad.addColorStop(0, 'rgba(56, 189, 248, 0.08)');
      grad.addColorStop(0.55, 'rgba(30, 41, 59, 0.04)');
      grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Crisp diplomatic command grid
    const gridStep = 48;
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= w; x += gridStep) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    for (let y = 0; y <= h; y += gridStep) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
    }
    ctx.stroke();

    // Subtle connecting trade lines between nearby nodes
    ctx.lineWidth = 1;
    for (let i = 0; i < this.nodes.length; i++) {
      const a = this.nodes[i];
      for (let j = i + 1; j < this.nodes.length; j++) {
        const b = this.nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 24000) {
          const alpha = (1 - d2 / 24000) * 0.16;
          ctx.strokeStyle = `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    // Economic telemetry nodes
    for (const n of this.nodes) {
      ctx.fillStyle = n.color;
      ctx.globalAlpha = 0.4;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Celebratory particles
    for (const p of this.particles) {
      const a = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  private renderPie(): void {
    const ctx = this.pieCtx;
    const size = 138;
    const cx = size / 2;
    const cy = size / 2;
    const outerR = 58;
    const innerR = 30;

    ctx.clearRect(0, 0, size, size);

    const total = this.displayShares.reduce((acc, v) => acc + Math.max(0, v), 0) || 100;
    let startAngle = -Math.PI / 2;

    for (let i = 0; i < this.targetSlices.length; i++) {
      const share = Math.max(0, this.displayShares[i] ?? 0);
      const sweep = (share / total) * Math.PI * 2;
      const mid = startAngle + sweep / 2;
      const isHi = i === this.highlightedSlice;
      const offset = isHi ? 5 : 0;
      const ox = Math.cos(mid) * offset;
      const oy = Math.sin(mid) * offset;

      ctx.beginPath();
      ctx.moveTo(cx + ox, cy + oy);
      ctx.arc(cx + ox, cy + oy, isHi ? outerR + 3 : outerR, startAngle, startAngle + sweep);
      ctx.closePath();
      ctx.fillStyle = this.targetSlices[i].color;
      ctx.fill();

      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.stroke();

      startAngle += sweep;
    }

    // Inner dark-slate donut readout
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    let topShare = 0;
    for (let i = 0; i < this.targetSlices.length; i++) {
      const s = this.targetSlices[i];
      const val = this.displayShares[i] ?? 0;
      const singleShare = s.aggregateCount && s.aggregateCount > 1 ? val / s.aggregateCount : val;
      if (singleShare > topShare) topShare = singleShare;
    }
    const topShareRounded = Math.round(topShare);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 15px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${topShareRounded}%`, cx, cy - 5);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 9px "Chakra Petch", sans-serif';
    ctx.fillText('TOP SHARE', cx, cy + 10);
  }
}
