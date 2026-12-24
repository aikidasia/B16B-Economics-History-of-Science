interface DustMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  rot: number;
  vrot: number;
  shape: 'rect' | 'circle' | 'steam';
}

interface FloatingBadge {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  bg: string;
  life: number;
  maxLife: number;
}

const PASTEL_CONFETTI = ['#E57A7A', '#5BB88A', '#EBB85E', '#8F82CF', '#6FB7D8', '#F29F67'];

export class DeskCanvasFX {
  private bgCanvas: HTMLCanvasElement;
  private bgCtx: CanvasRenderingContext2D;
  private fxCanvas: HTMLCanvasElement;
  private fxCtx: CanvasRenderingContext2D;
  private bgImg: HTMLImageElement;
  private bgLoaded = false;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private time = 0;
  private motes: DustMote[] = [];
  private particles: Particle[] = [];
  private badges: FloatingBadge[] = [];

  constructor(bgCanvas: HTMLCanvasElement, fxCanvas: HTMLCanvasElement) {
    this.bgCanvas = bgCanvas;
    this.fxCanvas = fxCanvas;
    const bgCtx = bgCanvas.getContext('2d');
    const fxCtx = fxCanvas.getContext('2d');
    if (!bgCtx || !fxCtx) {
      throw new Error('Could not initialize 2D canvas contexts');
    }
    this.bgCtx = bgCtx;
    this.fxCtx = fxCtx;

    this.bgImg = new Image();
    this.bgImg.onload = () => {
      this.bgLoaded = true;
    };
    this.bgImg.src = 'assets/backgrounds/desk_bg.png';

    this.resize();
    this.seedMotes();
  }

  resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, window.innerWidth);
    this.height = Math.max(240, window.innerHeight);

    for (const [canvas, ctx] of [
      [this.bgCanvas, this.bgCtx],
      [this.fxCanvas, this.fxCtx],
    ] as const) {
      canvas.width = Math.floor(this.width * this.dpr);
      canvas.height = Math.floor(this.height * this.dpr);
      canvas.style.width = `${this.width}px`;
      canvas.style.height = `${this.height}px`;
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
  }

  private seedMotes(): void {
    this.motes = [];
    for (let i = 0; i < 22; i++) {
      this.motes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: 1.5 + Math.random() * 2.5,
        vx: 4 + Math.random() * 6,
        vy: -2.5 + Math.random() * 5,
        alpha: 0.16 + Math.random() * 0.22,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  spawnConfetti(x: number, y: number, count = 26): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const speed = 75 + Math.random() * 190;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 70,
        size: 5 + Math.random() * 6,
        color: PASTEL_CONFETTI[i % PASTEL_CONFETTI.length],
        alpha: 1,
        life: 0,
        maxLife: 0.85 + Math.random() * 0.55,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 8,
        shape: i % 3 === 0 ? 'circle' : 'rect',
      });
    }
  }

  spawnSteam(x: number, y: number, count = 14): void {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 38,
        y: y + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * 20,
        vy: -42 - Math.random() * 52,
        size: 12 + Math.random() * 14,
        color: '#FFFDF8',
        alpha: 0.78,
        life: 0,
        maxLife: 0.9 + Math.random() * 0.5,
        rot: 0,
        vrot: 0,
        shape: 'steam',
      });
    }
  }

  spawnFloatingBadge(x: number, y: number, text: string, color: string, bg = '#FFFDF9'): void {
    this.badges.push({
      x: Math.max(100, Math.min(this.width - 100, x)),
      y: Math.max(64, Math.min(this.height - 44, y)),
      vy: -52,
      text,
      color,
      bg,
      life: 0,
      maxLife: 1.45,
    });
  }

  update(dt: number): void {
    const safeDt = Math.min(0.05, Math.max(0, dt));
    this.time += safeDt;

    for (const m of this.motes) {
      m.x += m.vx * safeDt;
      m.y += (m.vy + Math.sin(this.time * 1.1 + m.phase) * 4) * safeDt;
      if (m.x > this.width + 10) m.x = -10;
      if (m.y < -10) m.y = this.height + 10;
      if (m.y > this.height + 10) m.y = -10;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += safeDt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      if (p.shape === 'steam') {
        p.x += (p.vx + Math.sin(this.time * 5 + i) * 14) * safeDt;
        p.y += p.vy * safeDt;
        p.size += 12 * safeDt;
      } else {
        p.vy += 320 * safeDt;
        p.x += p.vx * safeDt;
        p.y += p.vy * safeDt;
        p.rot += p.vrot * safeDt;
      }
      p.alpha = 1 - p.life / p.maxLife;
    }

    for (let i = this.badges.length - 1; i >= 0; i--) {
      const b = this.badges[i];
      b.life += safeDt;
      if (b.life >= b.maxLife) {
        this.badges.splice(i, 1);
        continue;
      }
      b.y += b.vy * safeDt;
      b.vy *= 0.96;
    }
  }

  render(): void {
    // 1. Background desk canvas
    const bctx = this.bgCtx;
    bctx.clearRect(0, 0, this.width, this.height);
    bctx.fillStyle = '#F7EFE2';
    bctx.fillRect(0, 0, this.width, this.height);

    if (this.bgLoaded && this.bgImg.naturalWidth > 0) {
      const imgRatio = this.bgImg.naturalWidth / this.bgImg.naturalHeight;
      const viewRatio = this.width / this.height;
      let drawW = this.width;
      let drawH = this.height;
      let ox = 0;
      let oy = 0;
      if (viewRatio > imgRatio) {
        drawH = this.width / imgRatio;
        oy = (this.height - drawH) * 0.5;
      } else {
        drawW = this.height * imgRatio;
        ox = (this.width - drawW) * 0.5;
      }
      bctx.drawImage(this.bgImg, ox, oy, drawW, drawH);
    }

    const grad = bctx.createLinearGradient(0, 0, this.width * 0.7, this.height * 0.6);
    const pulse = 0.04 + Math.sin(this.time * 0.7) * 0.02;
    grad.addColorStop(0, `rgba(255, 249, 232, ${pulse + 0.04})`);
    grad.addColorStop(0.5, 'rgba(255, 249, 232, 0)');
    grad.addColorStop(1, 'rgba(218, 200, 178, 0.06)');
    bctx.fillStyle = grad;
    bctx.fillRect(0, 0, this.width, this.height);

    for (const m of this.motes) {
      bctx.beginPath();
      bctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      bctx.fillStyle = `rgba(255, 250, 235, ${m.alpha})`;
      bctx.fill();
    }

    // 2. Foreground FX canvas (confetti, steam, floating badges)
    const fctx = this.fxCtx;
    fctx.clearRect(0, 0, this.width, this.height);

    for (const p of this.particles) {
      fctx.save();
      fctx.globalAlpha = Math.max(0, p.alpha);
      fctx.translate(p.x, p.y);
      fctx.rotate(p.rot);
      fctx.fillStyle = p.color;
      if (p.shape === 'circle' || p.shape === 'steam') {
        fctx.beginPath();
        fctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
        fctx.fill();
      } else {
        fctx.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.6);
      }
      fctx.restore();
    }

    for (const b of this.badges) {
      const alpha = b.life > b.maxLife * 0.68 ? 1 - (b.life - b.maxLife * 0.68) / (b.maxLife * 0.32) : 1;
      fctx.save();
      fctx.globalAlpha = Math.max(0, alpha);
      fctx.font = '700 15px "VarelaRound", sans-serif';
      const tw = fctx.measureText(b.text).width;
      const pw = tw + 26;
      const ph = 32;
      const rx = b.x - pw * 0.5;
      const ry = b.y - ph * 0.5;

      fctx.shadowColor = 'rgba(72, 58, 44, 0.16)';
      fctx.shadowBlur = 10;
      fctx.shadowOffsetY = 3;
      fctx.fillStyle = b.bg;
      fctx.strokeStyle = b.color;
      fctx.lineWidth = 2.2;
      fctx.beginPath();
      fctx.roundRect(rx, ry, pw, ph, 16);
      fctx.fill();
      fctx.stroke();

      fctx.shadowBlur = 0;
      fctx.fillStyle = b.color;
      fctx.textAlign = 'center';
      fctx.textBaseline = 'middle';
      fctx.fillText(b.text, b.x, b.y + 1);
      fctx.restore();
    }
  }
}
