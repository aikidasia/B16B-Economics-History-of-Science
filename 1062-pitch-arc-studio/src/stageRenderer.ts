import type { CurveEvaluation, GamePhase, RadarScores } from './types';

interface DustMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

export class StageBackdropRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bgImg: HTMLImageElement;
  private bgReady = false;
  private motes: DustMote[] = [];
  private time = 0;
  private phase: GamePhase = 'title';
  private width = 1280;
  private height = 720;
  private dpr = 1;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not initialize 2D context for stage canvas');
    this.ctx = ctx;

    this.bgImg = new Image();
    this.bgImg.onload = () => {
      this.bgReady = true;
    };
    this.bgImg.src = 'assets/backgrounds/auditorium_stage.png';

    for (let i = 0; i < 36; i++) {
      this.motes.push({
        x: Math.random(),
        y: Math.random(),
        r: 1.2 + Math.random() * 2.4,
        vx: (Math.random() - 0.5) * 0.012,
        vy: -0.008 - Math.random() * 0.015,
        alpha: 0.2 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
      });
    }

    this.resize();
  }

  public setPhase(phase: GamePhase): void {
    this.phase = phase;
  }

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
  }

  public update(dt: number): void {
    this.time += dt;
    for (const m of this.motes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.y < -0.05) {
        m.y = 1.05;
        m.x = Math.random();
      }
      if (m.x < -0.05) m.x = 1.05;
      if (m.x > 1.05) m.x = -0.05;
    }
  }

  public render(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Base deep indigo backdrop
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#0b1120');
    grad.addColorStop(1, '#111c33');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Cover-fit generated auditorium stage illustration
    if (this.bgReady && this.bgImg.naturalWidth > 0) {
      const imgAspect = this.bgImg.naturalWidth / this.bgImg.naturalHeight;
      const viewAspect = w / h;
      let drawW = w;
      let drawH = h;
      let drawX = 0;
      let drawY = 0;
      if (viewAspect > imgAspect) {
        drawH = w / imgAspect;
        drawY = (h - drawH) * 0.42;
      } else {
        drawW = h * imgAspect;
        drawX = (w - drawW) * 0.5;
      }
      ctx.globalAlpha = this.phase === 'phase3_qa' || this.phase === 'title' ? 0.85 : 0.45;
      ctx.drawImage(this.bgImg, drawX, drawY, drawW, drawH);
      ctx.globalAlpha = 1;
    }

    // Subtle dark readability vignette
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.42, w * 0.12, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    vig.addColorStop(0, 'rgba(11, 17, 32, 0.18)');
    vig.addColorStop(1, 'rgba(7, 11, 22, 0.78)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    // Animated warm amber-gold auditorium spotlights
    const sway = Math.sin(this.time * 0.55) * w * 0.04;
    const drawBeam = (originX: number, targetX: number, color: string) => {
      const beamGrad = ctx.createLinearGradient(originX, 0, targetX, h * 0.88);
      beamGrad.addColorStop(0, color);
      beamGrad.addColorStop(1, 'rgba(245, 176, 65, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(originX - 24, 0);
      ctx.lineTo(originX + 24, 0);
      ctx.lineTo(targetX + w * 0.16, h * 0.92);
      ctx.lineTo(targetX - w * 0.16, h * 0.92);
      ctx.closePath();
      ctx.fill();
    };

    const beamAlpha = this.phase === 'phase3_qa' || this.phase === 'title' ? 0.15 : 0.08;
    drawBeam(w * 0.24, w * 0.44 + sway, `rgba(252, 211, 77, ${beamAlpha})`);
    drawBeam(w * 0.76, w * 0.56 - sway, `rgba(245, 176, 65, ${beamAlpha})`);

    // Floating spotlight dust motes
    for (const m of this.motes) {
      const pulse = 0.65 + 0.35 * Math.sin(this.time * 1.8 + m.phase);
      ctx.fillStyle = `rgba(253, 224, 71, ${(m.alpha * pulse).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

/**
 * Draws the interactive Phase 1 Engagement Curve on its dedicated canvas.
 */
export function drawEngagementCurve(
  canvas: HTMLCanvasElement,
  evalResult: CurveEvaluation,
  animTime: number
): void {
  const rect = canvas.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = rect.width;
  const h = rect.height;
  if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);

  const padL = 44;
  const padR = 26;
  const padT = 26;
  const padB = 30;
  const plotW = Math.max(40, w - padL - padR);
  const plotH = Math.max(40, h - padT - padB);

  // Subtle horizontal grid lines & Y-axis labels
  ctx.font = '700 11px ChakraPetch, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (const pct of [25, 50, 75, 100]) {
    const y = padT + plotH * (1 - pct / 100);
    ctx.strokeStyle = pct === 50 ? 'rgba(251, 113, 133, 0.25)' : 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    ctx.setLineDash(pct === 50 ? [4, 4] : []);
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = pct === 50 ? 'rgba(251, 113, 133, 0.75)' : 'rgba(148, 163, 184, 0.65)';
    ctx.fillText(`${pct}%`, padL - 7, y);
  }

  // Danger zone label for Data Dump Dip
  const dipY = padT + plotH * 0.72;
  ctx.fillStyle = 'rgba(251, 113, 133, 0.06)';
  ctx.fillRect(padL, padT + plotH * 0.5, plotW, plotH * 0.5);
  ctx.font = '700 10px ChakraPetch, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(251, 113, 133, 0.55)';
  ctx.fillText('SLEEPY ZONE (<50%)', padL + 8, dipY + 12);

  const pts = evalResult.points;
  if (pts.length === 0) {
    ctx.restore();
    return;
  }

  const coords = pts.map((p, i) => {
    const t = pts.length === 1 ? 0.5 : i / (pts.length - 1);
    const x = padL + t * plotW;
    const y = padT + plotH * (1 - Math.max(8, Math.min(100, p.engagement)) / 100);
    return { x, y, point: p };
  });

  // Smooth curve path helper
  const traceCurve = () => {
    ctx.beginPath();
    ctx.moveTo(coords[0].x, coords[0].y);
    for (let i = 0; i < coords.length - 1; i++) {
      const curr = coords[i];
      const next = coords[i + 1];
      const midX = (curr.x + next.x) * 0.5;
      ctx.bezierCurveTo(midX, curr.y, midX, next.y, next.x, next.y);
    }
  };

  // Gradient area fill under curve
  traceCurve();
  ctx.lineTo(coords[coords.length - 1].x, padT + plotH);
  ctx.lineTo(coords[0].x, padT + plotH);
  ctx.closePath();
  const areaGrad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
  if (evalResult.hasDataDumpDip) {
    areaGrad.addColorStop(0, 'rgba(245, 176, 65, 0.28)');
    areaGrad.addColorStop(1, 'rgba(251, 113, 133, 0.04)');
  } else {
    areaGrad.addColorStop(0, 'rgba(52, 211, 153, 0.32)');
    areaGrad.addColorStop(1, 'rgba(56, 189, 248, 0.03)');
  }
  ctx.fillStyle = areaGrad;
  ctx.fill();

  // Main curve stroke
  traceCurve();
  ctx.strokeStyle = evalResult.hasDataDumpDip ? '#f5b041' : '#34d399';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Draw beat nodes & time ticks
  const pulse = 1 + 0.14 * Math.sin(animTime * 4);
  coords.forEach(({ x, y, point }, idx) => {
    const color =
      point.status === 'good'
        ? '#34d399'
        : point.status === 'warn'
        ? '#fcd34d'
        : '#fb7185';

    // Outer glow
    ctx.fillStyle =
      point.status === 'good'
        ? 'rgba(52, 211, 153, 0.24)'
        : point.status === 'warn'
        ? 'rgba(252, 211, 77, 0.24)'
        : 'rgba(251, 113, 133, 0.28)';
    ctx.beginPath();
    ctx.arc(x, y, 9 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Inner dot
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0b1120';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Callout badge above or below node (skip on very narrow portrait canvases to avoid overlap)
    if (w >= 460) {
      const labelY = y < padT + 26 ? y + 18 : y - 14;
      ctx.font = '700 10px ChakraPetch, sans-serif';
      ctx.textAlign = idx === 0 ? 'left' : idx === coords.length - 1 ? 'right' : 'center';
      ctx.fillStyle = color;
      ctx.fillText(point.tag, x, labelY);
    }

    // X-axis beat slot & time
    const mins = Math.floor(point.timeSec / 60);
    const secs = String(point.timeSec % 60).padStart(2, '0');
    ctx.font = '700 11px ChakraPetch, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(w >= 460 ? `#${idx + 1} (${mins}:${secs})` : `#${idx + 1}`, x, h - 10);
  });

  ctx.restore();
}

/**
 * Draws the 5-Axis Executive Presence Coordinate Radar Plotter on canvas.
 */
export function drawRadarPlotter(
  canvas: HTMLCanvasElement,
  scores: RadarScores,
  revealProgress: number
): void {
  const rect = canvas.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = rect.width;
  const h = rect.height;
  if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);

  const cx = w * 0.5;
  const cy = h * 0.52;
  const maxR = Math.min(w * 0.25, h * 0.31);

  const compact = w < 380;
  const axes = [
    { label: 'Story Arc', val: scores.storyArc },
    { label: compact ? 'Clarity' : 'Visual Clarity', val: scores.visualClarity },
    { label: 'Credibility', val: scores.metricCredibility },
    { label: compact ? 'Poise' : 'Poise & Honesty', val: scores.poiseHonesty },
    { label: 'Clear Ask', val: scores.clearAsk },
  ];

  const count = axes.length;
  const angleFor = (i: number) => -Math.PI / 2 + (i * Math.PI * 2) / count;

  // Concentric pentagon coordinate rings (20, 40, 60, 80, 100)
  for (let ring = 1; ring <= 5; ring++) {
    const r = (maxR * ring) / 5;
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const a = angleFor(i);
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.strokeStyle = ring === 5 ? 'rgba(56, 189, 248, 0.45)' : 'rgba(148, 163, 184, 0.2)';
    ctx.lineWidth = ring === 5 ? 1.5 : 1;
    ctx.stroke();

    // Numeric ring tick on top axis
    if (ring % 2 === 0 || ring === 5) {
      ctx.font = '700 10px ChakraPetch, sans-serif';
      ctx.fillStyle = 'rgba(148, 163, 184, 0.65)';
      ctx.textAlign = 'left';
      ctx.fillText(`${ring * 20}`, cx + 4, cy - r + 10);
    }
  }

  // Axis spokes & labels
  for (let i = 0; i < count; i++) {
    const a = angleFor(i);
    const ex = cx + Math.cos(a) * maxR;
    const ey = cy + Math.sin(a) * maxR;

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(ex, ey);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1;
    ctx.stroke();

    const lx = cx + Math.cos(a) * (maxR + 18);
    const ly = cy + Math.sin(a) * (maxR + 18);
    ctx.font = '700 11px ChakraPetch, sans-serif';
    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = Math.abs(Math.cos(a)) < 0.2 ? 'center' : Math.cos(a) > 0 ? 'left' : 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(axes[i].label, lx, ly - 6);

    ctx.font = '700 11px ChakraPetch, sans-serif';
    ctx.fillStyle = '#fcd34d';
    ctx.fillText(`${axes[i].val}`, lx, ly + 8);
  }

  // Animated score polygon
  const ease = 1 - Math.pow(1 - Math.min(1, Math.max(0, revealProgress)), 3);
  const polyPts = axes.map((ax, i) => {
    const a = angleFor(i);
    const r = (ax.val / 100) * maxR * ease;
    return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
  });

  ctx.beginPath();
  polyPts.forEach((p, i) => {
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.closePath();

  const polyGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, maxR);
  polyGrad.addColorStop(0, 'rgba(56, 189, 248, 0.25)');
  polyGrad.addColorStop(1, 'rgba(245, 176, 65, 0.45)');
  ctx.fillStyle = polyGrad;
  ctx.fill();
  ctx.strokeStyle = '#fcd34d';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Vertex markers
  polyPts.forEach((p) => {
    ctx.fillStyle = '#fcd34d';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0b1120';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });

  ctx.restore();
}
