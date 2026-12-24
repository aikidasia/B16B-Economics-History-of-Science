import { DialStatus, HistoryPoint, MacroMetrics } from './types';

interface DialSpec {
  id: 'gdp' | 'cpi' | 'unemp';
  title: string;
  unit: string;
  min: number;
  max: number;
  zones: Array<{ from: number; to: number; status: DialStatus }>;
  ticks: number[];
}

const DIAL_SPECS: DialSpec[] = [
  {
    id: 'gdp',
    title: 'REAL GDP GROWTH',
    unit: '%',
    min: -6,
    max: 8,
    zones: [
      { from: -6, to: 0.8, status: 'red' },
      { from: 0.8, to: 2.0, status: 'amber' },
      { from: 2.0, to: 3.6, status: 'green' },
      { from: 3.6, to: 5.0, status: 'amber' },
      { from: 5.0, to: 8.0, status: 'red' }
    ],
    ticks: [-6, -4, -2, 0, 2, 4, 6, 8]
  },
  {
    id: 'cpi',
    title: 'CPI INFLATION',
    unit: '%',
    min: -2,
    max: 10,
    zones: [
      { from: -2, to: 0.4, status: 'red' },
      { from: 0.4, to: 1.4, status: 'amber' },
      { from: 1.4, to: 2.7, status: 'green' },
      { from: 2.7, to: 4.0, status: 'amber' },
      { from: 4.0, to: 10.0, status: 'red' }
    ],
    ticks: [-2, 0, 2, 4, 6, 8, 10]
  },
  {
    id: 'unemp',
    title: 'UNEMPLOYMENT',
    unit: '%',
    min: 2,
    max: 12,
    zones: [
      { from: 2.0, to: 2.8, status: 'red' },
      { from: 2.8, to: 3.6, status: 'amber' },
      { from: 3.6, to: 5.2, status: 'green' },
      { from: 5.2, to: 7.0, status: 'amber' },
      { from: 7.0, to: 12.0, status: 'red' }
    ],
    ticks: [2, 4, 6, 8, 10, 12]
  }
];

const STATUS_COLORS: Record<DialStatus, { main: string; glow: string; pillBg: string; label: string }> = {
  green: { main: '#10b981', glow: 'rgba(16, 185, 129, 0.35)', pillBg: 'rgba(16, 185, 129, 0.16)', label: 'TARGET ZONE' },
  amber: { main: '#f59e0b', glow: 'rgba(245, 158, 11, 0.35)', pillBg: 'rgba(245, 158, 11, 0.16)', label: 'CAUTION' },
  red: { main: '#f43f5e', glow: 'rgba(244, 63, 94, 0.42)', pillBg: 'rgba(244, 63, 94, 0.18)', label: 'DANGER ZONE' }
};

interface NeedleSpring {
  value: number;
  velocity: number;
}

export class GaugeDeckRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private springs: Record<'gdp' | 'cpi' | 'unemp', NeedleSpring> = {
    gdp: { value: 2.6, velocity: 0 },
    cpi: { value: 2.2, velocity: 0 },
    unemp: { value: 4.5, velocity: 0 }
  };
  private time = 0;
  private width = 900;
  private height = 240;
  private dpr = 1;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not acquire 2D canvas context for GaugeDeckRenderer');
    }
    this.ctx = context;
    this.resize();
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = rect.width;
    this.height = rect.height;
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
  }

  snapTo(metrics: MacroMetrics): void {
    this.springs.gdp.value = metrics.realGdp;
    this.springs.gdp.velocity = 0;
    this.springs.cpi.value = metrics.cpi;
    this.springs.cpi.velocity = 0;
    this.springs.unemp.value = metrics.unemployment;
    this.springs.unemp.velocity = 0;
  }

  step(dt: number, metrics: MacroMetrics, isTitleMode: boolean): void {
    const clampedDt = Math.min(dt, 0.05);
    this.time += clampedDt;

    // Gentle living demo motion on the title screen so the gauges feel alive behind the title card
    const targetGdp = isTitleMode ? 2.7 + Math.sin(this.time * 0.9) * 0.9 : metrics.realGdp;
    const targetCpi = isTitleMode ? 2.1 + Math.sin(this.time * 0.7 + 1.4) * 0.8 : metrics.cpi;
    const targetUnemp = isTitleMode ? 4.4 + Math.cos(this.time * 0.8 + 0.5) * 0.6 : metrics.unemployment;

    this.updateSpring(this.springs.gdp, targetGdp, clampedDt);
    this.updateSpring(this.springs.cpi, targetCpi, clampedDt);
    this.updateSpring(this.springs.unemp, targetUnemp, clampedDt);
  }

  private updateSpring(spring: NeedleSpring, target: number, dt: number): void {
    const stiffness = 62;
    const damping = 11.5;
    const force = (target - spring.value) * stiffness;
    spring.velocity += (force - spring.velocity * damping) * dt;
    spring.value += spring.velocity * dt;
  }

  render(metrics: MacroMetrics, history: HistoryPoint[], highlightDials: boolean): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    const w = this.width;
    const h = this.height;

    // Deep slate bureau instrument deck backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#0d1628');
    bgGrad.addColorStop(1, '#14223b');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle precision telemetry grid
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
    ctx.lineWidth = 1;
    const step = 28;
    for (let x = step; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = step; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Optional tutorial highlight pulse
    if (highlightDials) {
      const pulse = 0.45 + 0.35 * Math.sin(this.time * 4.5);
      ctx.strokeStyle = `rgba(16, 185, 129, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 3;
      ctx.strokeRect(3, 3, w - 6, h - 6);
    }

    const compact = w < 620 || h < 150;
    const padX = compact ? 8 : 18;
    const gap = compact ? 8 : 16;
    const cardW = (w - padX * 2 - gap * 2) / 3;
    const cardY = compact ? 5 : 10;
    const cardH = h - cardY * 2;

    const values = {
      gdp: this.springs.gdp.value,
      cpi: this.springs.cpi.value,
      unemp: this.springs.unemp.value
    };
    const statuses: Record<'gdp' | 'cpi' | 'unemp', DialStatus> = {
      gdp: metrics.gdpStatus,
      cpi: metrics.cpiStatus,
      unemp: metrics.unempStatus
    };

    DIAL_SPECS.forEach((spec, idx) => {
      const x = padX + idx * (cardW + gap);
      this.drawDialCard(ctx, x, cardY, cardW, cardH, spec, values[spec.id], statuses[spec.id], metrics, history, compact);
    });

    ctx.restore();
  }

  private drawDialCard(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    spec: DialSpec,
    animatedVal: number,
    status: DialStatus,
    metrics: MacroMetrics,
    history: HistoryPoint[],
    compact: boolean
  ): void {
    const theme = STATUS_COLORS[status];

    // Card plate with subtle bevel
    ctx.save();
    this.roundRect(ctx, x, y, w, h, compact ? 10 : 14);
    const plateGrad = ctx.createLinearGradient(x, y, x, y + h);
    plateGrad.addColorStop(0, '#182844');
    plateGrad.addColorStop(1, '#101b30');
    ctx.fillStyle = plateGrad;
    ctx.fill();

    // Subtle glowing border reflecting dial status
    ctx.lineWidth = status === 'red' ? 1.8 : 1.2;
    const pulse = status === 'red' ? 0.55 + 0.35 * Math.sin(this.time * 5.2) : 0.35;
    ctx.strokeStyle =
      status === 'red'
        ? `rgba(244, 63, 94, ${pulse.toFixed(2)})`
        : status === 'amber'
          ? 'rgba(245, 158, 11, 0.42)'
          : 'rgba(16, 185, 129, 0.38)';
    ctx.stroke();

    // Title & Status LED
    const titleY = y + (compact ? 16 : 20);
    ctx.font = `700 ${compact ? 10 : 13}px "Chakra Petch", sans-serif`;
    ctx.fillStyle = '#e2e8f0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(spec.title, x + w / 2, titleY);

    // Status pill top-right (desktop) or LED dot (compact)
    if (!compact && w > 210) {
      const pillW = 78;
      const pillH = 17;
      const px = x + w - pillW - 10;
      const py = y + 11;
      this.roundRect(ctx, px, py, pillW, pillH, 9);
      ctx.fillStyle = theme.pillBg;
      ctx.fill();
      ctx.fillStyle = theme.main;
      ctx.beginPath();
      ctx.arc(px + 9, py + pillH / 2, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '700 8.5px "Chakra Petch", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(status === 'green' ? 'TARGET' : status === 'amber' ? 'CAUTION' : 'ALERT', px + 17, py + pillH / 2 + 0.5);
    } else {
      ctx.fillStyle = theme.main;
      ctx.beginPath();
      ctx.arc(x + w - 12, titleY, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Gauge Geometry — keep clean vertical separation between arc, digital readout, and sub-readout
    const cx = x + w / 2;
    const arcAreaTop = titleY + (compact ? 10 : 12);
    const footerH = compact ? 34 : 44;
    const availH = h - (arcAreaTop - y) - footerH;
    const radius = Math.max(26, Math.min(w * 0.36, availH * 0.64, 72));
    const cy = arcAreaTop + radius + 4;

    const startAngle = Math.PI * 0.82; // ~148 deg
    const endAngle = Math.PI * 2.18; // ~392 deg (244 deg total sweep)
    const sweep = endAngle - startAngle;
    const valToAngle = (v: number): number => {
      const clamped = Math.max(spec.min, Math.min(spec.max, v));
      const t = (clamped - spec.min) / (spec.max - spec.min);
      return startAngle + t * sweep;
    };

    // Dark recessed gauge face
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.94, startAngle - 0.08, endAngle + 0.08);
    ctx.strokeStyle = 'rgba(7, 12, 22, 0.72)';
    ctx.lineWidth = compact ? 9 : 13;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Color-coded zone arcs
    const arcWidth = compact ? 6.5 : 9.5;
    for (const z of spec.zones) {
      const a0 = valToAngle(z.from);
      const a1 = valToAngle(z.to);
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.94, a0, a1);
      ctx.strokeStyle = STATUS_COLORS[z.status].main;
      ctx.globalAlpha = z.status === 'green' ? 0.92 : 0.65;
      ctx.lineWidth = arcWidth;
      ctx.lineCap = 'butt';
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Tick marks & numeric labels
    ctx.font = `700 ${compact ? 7.5 : 9}px "Space Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < spec.ticks.length; i++) {
      const tv = spec.ticks[i];
      const ang = valToAngle(tv);
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      const innerR = radius * 0.76;
      const outerR = radius * 0.87;
      ctx.beginPath();
      ctx.moveTo(cx + cos * innerR, cy + sin * innerR);
      ctx.lineTo(cx + cos * outerR, cy + sin * outerR);
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      if (!compact || i % 2 === 0 || i === spec.ticks.length - 1) {
        const labelR = radius * 0.62;
        ctx.fillStyle = 'rgba(203, 213, 225, 0.78)';
        ctx.fillText(String(tv), cx + cos * labelR, cy + sin * labelR);
      }
    }

    // Animated Needle
    const needleAng = valToAngle(animatedVal);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(needleAng);

    // Subtle needle glow
    ctx.shadowColor = theme.glow;
    ctx.shadowBlur = 10;

    // Tapered needle body
    ctx.beginPath();
    ctx.moveTo(-radius * 0.16, -2.4);
    ctx.lineTo(radius * 0.82, 0);
    ctx.lineTo(-radius * 0.16, 2.4);
    ctx.closePath();
    ctx.fillStyle = '#f8fafc';
    ctx.fill();

    // Accent tip
    ctx.beginPath();
    ctx.moveTo(radius * 0.55, -1.2);
    ctx.lineTo(radius * 0.84, 0);
    ctx.lineTo(radius * 0.55, 1.2);
    ctx.closePath();
    ctx.fillStyle = theme.main;
    ctx.fill();
    ctx.restore();

    // Center hub cap
    ctx.beginPath();
    ctx.arc(cx, cy, compact ? 4.5 : 6.5, 0, Math.PI * 2);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = theme.main;
    ctx.stroke();

    // Digital primary readout with dark plate right below hub
    const displayVal =
      spec.id === 'gdp'
        ? `${metrics.realGdp >= 0 ? '+' : ''}${metrics.realGdp.toFixed(1)}%`
        : spec.id === 'cpi'
          ? `${metrics.cpi.toFixed(1)}%`
          : `${metrics.unemployment.toFixed(1)}%`;

    const readoutY = cy + radius * 0.56;
    const readoutW = compact ? 58 : 82;
    const readoutH = compact ? 18 : 24;
    this.roundRect(ctx, cx - readoutW / 2, readoutY - readoutH / 2, readoutW, readoutH, 6);
    ctx.fillStyle = 'rgba(11, 19, 34, 0.9)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.font = `700 ${compact ? 13 : 18}px "Space Mono", monospace`;
    ctx.fillStyle = theme.main;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(displayVal, cx, readoutY + 0.5);

    // Sub-readout info line cleanly below the gauge (hidden on ultra-short landscape phone bars)
    if (h >= 135) {
      const subY = y + h - (compact ? 16 : 24);
      ctx.font = `600 ${compact ? 8.5 : 10.5}px "Varela Round", sans-serif`;
      ctx.fillStyle = '#cbd5e1';
      let subText = '';
      if (spec.id === 'gdp') {
        subText = compact
          ? `Nom ${metrics.nominalGdp >= 0 ? '+' : ''}${metrics.nominalGdp.toFixed(1)}%`
          : `Nominal: ${metrics.nominalGdp >= 0 ? '+' : ''}${metrics.nominalGdp.toFixed(1)}%  •  Target: 2.0–3.6%`;
      } else if (spec.id === 'cpi') {
        subText = compact
          ? `Target ~2%`
          : `Target: ~2.0%  •  Official: ${metrics.trueCpi.toFixed(1)}%`;
      } else {
        subText = compact
          ? `Nat ~4.5%`
          : `F:${metrics.frictionalRate.toFixed(1)}  S:${metrics.structuralRate.toFixed(1)}  C:${Math.max(0, metrics.cyclicalRate).toFixed(1)}%`;
      }
      ctx.fillText(subText, cx, subY);
    }

    // Mini sparkline history along bottom strip
    if (history.length >= 2) {
      const spX = x + 16;
      const spW = w - 32;
      const spY = y + h - (compact ? 10 : 12);
      const spH = compact ? 6 : 8;

      ctx.beginPath();
      history.forEach((pt, i) => {
        const px = spX + (i / Math.max(1, history.length - 1)) * spW;
        const raw = spec.id === 'gdp' ? pt.realGdp : spec.id === 'cpi' ? pt.cpi : pt.unemployment;
        const norm = Math.max(0, Math.min(1, (raw - spec.min) / (spec.max - spec.min)));
        const py = spY + spH - norm * spH;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.strokeStyle = theme.main;
      ctx.globalAlpha = 0.72;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  private roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}
