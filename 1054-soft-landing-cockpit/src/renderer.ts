import { computeBalanceTilt, computeProjectedAD } from './simulation';
import { EconomyState } from './types';

interface DustMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
}

export class CockpitRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bgImg: HTMLImageElement;
  private pedestalImg: HTMLImageElement;
  private bgReady = false;
  private pedestalReady = false;

  private width = 1280;
  private height = 720;
  private dpr = 1;

  // Spring-damped balance scale physics
  private beamAngle = 0.22;
  private beamVel = 0;
  private animTime = 0;
  private smoothAd = 0.65;
  private smoothSras = 0.0;
  private motes: DustMote[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not acquire 2D canvas context');
    }
    this.ctx = context;

    this.bgImg = new Image();
    this.bgImg.onload = () => {
      this.bgReady = true;
    };
    this.bgImg.src = 'assets/backgrounds/treasury_cockpit.png';

    this.pedestalImg = new Image();
    this.pedestalImg.onload = () => {
      this.pedestalReady = true;
    };
    this.pedestalImg.src = 'assets/sprites/scale_pedestal.png';

    for (let i = 0; i < 28; i++) {
      this.motes.push({
        x: Math.random(),
        y: Math.random(),
        r: 1 + Math.random() * 2.1,
        vx: (Math.random() - 0.5) * 0.008,
        vy: -0.004 - Math.random() * 0.008,
        alpha: 0.15 + Math.random() * 0.32,
      });
    }

    this.resize();
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(320, rect.width || window.innerWidth);
    this.height = Math.max(240, rect.height || window.innerHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
  }

  impulseScale(deltaVel: number): void {
    this.beamVel += deltaVel;
  }

  step(dt: number, state: EconomyState): void {
    const clampedDt = Math.min(dt, 0.05);
    this.animTime += clampedDt;

    // Spring-damper for balance scale beam
    const targetAngle =
      state.screen === 'title'
        ? Math.sin(this.animTime * 0.7) * 0.14
        : computeBalanceTilt(state);
    const stiffness = 26;
    const damping = 5.4;
    const force = (targetAngle - this.beamAngle) * stiffness - this.beamVel * damping;
    this.beamVel += force * clampedDt;
    this.beamAngle += this.beamVel * clampedDt;

    // Smooth AD/SRAS transitions
    const lerpRate = Math.min(1, clampedDt * 6);
    this.smoothAd += (state.adShift - this.smoothAd) * lerpRate;
    this.smoothSras += (state.srasShift - this.smoothSras) * lerpRate;

    // Drift warm treasury dust motes
    for (const m of this.motes) {
      m.x += m.vx * clampedDt;
      m.y += m.vy * clampedDt;
      if (m.y < -0.02) {
        m.y = 1.02;
        m.x = Math.random();
      }
      if (m.x < -0.02) m.x = 1.02;
      if (m.x > 1.02) m.x = -0.02;
    }
  }

  render(state: EconomyState, stageRect: { top: number; bottom: number; left: number; right: number }): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    this.drawBackground(ctx);
    this.drawDustMotes(ctx);

    const stageW = Math.max(260, stageRect.right - stageRect.left);
    const stageH = Math.max(120, stageRect.bottom - stageRect.top);
    const isPortrait = stageW < 620 && stageH > stageW * 0.78;

    if (isPortrait) {
      // Stack Balance Scale on top, AD/AS chart below on portrait phones
      const scaleBox = {
        x: stageRect.left + 8,
        y: stageRect.top + 4,
        w: stageW - 16,
        h: stageH * 0.52,
      };
      const chartBox = {
        x: stageRect.left + 8,
        y: stageRect.top + stageH * 0.54,
        w: stageW - 16,
        h: stageH * 0.44,
      };
      this.drawBalanceScale(ctx, scaleBox, state);
      this.drawAdAsChart(ctx, chartBox, state);
    } else {
      // Side-by-side: Central Balance Scale (left 53%) + Live AD/AS Curve Chart (right 45%)
      const padX = Math.min(28, stageW * 0.03);
      const innerW = stageW - padX * 2;
      const gap = Math.min(22, innerW * 0.03);
      const scaleW = innerW * 0.54;
      const chartW = innerW - scaleW - gap;
      const padY = Math.min(12, stageH * 0.05);

      const scaleBox = {
        x: stageRect.left + padX,
        y: stageRect.top + padY,
        w: scaleW,
        h: stageH - padY * 2,
      };
      const chartBox = {
        x: scaleBox.x + scaleW + gap,
        y: stageRect.top + padY,
        w: chartW,
        h: stageH - padY * 2,
      };

      this.drawBalanceScale(ctx, scaleBox, state);
      this.drawAdAsChart(ctx, chartBox, state);
    }

    ctx.restore();
  }

  private drawBackground(ctx: CanvasRenderingContext2D): void {
    const w = this.width;
    const h = this.height;

    if (this.bgReady) {
      const imgAspect = this.bgImg.width / this.bgImg.height;
      const viewAspect = w / h;
      let drawW = w;
      let drawH = h;
      let drawX = 0;
      let drawY = 0;
      if (viewAspect > imgAspect) {
        drawH = w / imgAspect;
        drawY = (h - drawH) * 0.5;
      } else {
        drawW = h * imgAspect;
        drawX = (w - drawW) * 0.5;
      }
      ctx.drawImage(this.bgImg, drawX, drawY, drawW, drawH);
    } else {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#0c1726');
      grad.addColorStop(1, '#08101b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // Dignified radial vignette to keep center gauges crisp
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.45, Math.min(w, h) * 0.18, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    vig.addColorStop(0, 'rgba(9, 18, 30, 0.25)');
    vig.addColorStop(1, 'rgba(6, 12, 22, 0.68)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  private drawDustMotes(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    for (const m of this.motes) {
      ctx.beginPath();
      ctx.arc(m.x * this.width, m.y * this.height, m.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(235, 200, 120, ${m.alpha})`;
      ctx.fill();
    }
    ctx.restore();
  }

  private drawBalanceScale(
    ctx: CanvasRenderingContext2D,
    box: { x: number; y: number; w: number; h: number },
    state: EconomyState,
  ): void {
    ctx.save();

    // Subtle cockpit plate behind balance scale
    this.roundRect(ctx, box.x, box.y, box.w, box.h, 14);
    ctx.fillStyle = 'rgba(10, 19, 32, 0.58)';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(212, 166, 74, 0.35)';
    ctx.stroke();

    const cx = box.x + box.w * 0.5;
    const baseBottomY = box.y + box.h - 14;
    const compact = box.h < 200;

    // Header label
    ctx.font = `700 ${compact ? 11 : 13}px "SpaceMono", monospace`;
    ctx.fillStyle = '#e7c271';
    ctx.textAlign = 'center';
    ctx.fillText('ECONOMIC BALANCE FULCRUM', cx, box.y + (compact ? 16 : 22));

    // Fulcrum pivot point
    const pivotY = box.y + box.h * (compact ? 0.38 : 0.36);
    const pedestalHeight = Math.max(70, baseBottomY - pivotY + 26);

    // Draw generated brass pedestal sprite anchored cleanly to baseBottomY
    if (this.pedestalReady) {
      // Pedestal opaque art sits in y0=189..508 (319px tall) of the 128x512 canvas; medallion center at y=220
      const srcY = 185;
      const srcH = 327;
      const srcW = 128;
      const scale = pedestalHeight / srcH;
      const drawW = srcW * scale;
      const drawH = pedestalHeight;
      ctx.drawImage(
        this.pedestalImg,
        0,
        srcY,
        srcW,
        srcH,
        cx - drawW * 0.5,
        baseBottomY - drawH,
        drawW,
        drawH,
      );
    } else {
      ctx.fillStyle = '#b98c35';
      ctx.fillRect(cx - 8, pivotY, 16, baseBottomY - pivotY);
    }

    // Soft-Landing Arc Gauge behind fulcrum top
    const arcR = Math.min(box.w * 0.16, box.h * 0.24, 58);
    ctx.save();
    ctx.translate(cx, pivotY);
    // Crimson/amber outer arcs
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, arcR, -Math.PI * 0.85, -Math.PI * 0.15);
    ctx.strokeStyle = 'rgba(223, 77, 77, 0.55)';
    ctx.stroke();

    // Amber mid band
    ctx.beginPath();
    ctx.arc(0, 0, arcR, -Math.PI * 0.68, -Math.PI * 0.32);
    ctx.strokeStyle = 'rgba(226, 150, 50, 0.78)';
    ctx.stroke();

    // Emerald center Soft Landing sweet spot
    ctx.beginPath();
    ctx.arc(0, 0, arcR, -Math.PI * 0.58, -Math.PI * 0.42);
    ctx.strokeStyle = '#2ea375';
    ctx.stroke();

    // Pointer needle attached to beam angle
    const needleAngle = -Math.PI * 0.5 + this.beamAngle * 1.45;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(needleAngle) * (arcR + 7), Math.sin(needleAngle) * (arcR + 7));
    ctx.strokeStyle = '#f8e09e';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();

    // Tilting Brass Beam
    const halfBeam = Math.min(box.w * 0.34, 170);
    const cosA = Math.cos(this.beamAngle);
    const sinA = Math.sin(this.beamAngle);
    const leftX = cx - halfBeam * cosA;
    const leftY = pivotY - halfBeam * sinA;
    const rightX = cx + halfBeam * cosA;
    const rightY = pivotY + halfBeam * sinA;

    // Beam shadow
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(leftX, leftY + 3);
    ctx.lineTo(rightX, rightY + 3);
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Brushed brass beam
    const beamGrad = ctx.createLinearGradient(leftX, leftY - 6, leftX, leftY + 6);
    beamGrad.addColorStop(0, '#f7dd97');
    beamGrad.addColorStop(0.5, '#c9963a');
    beamGrad.addColorStop(1, '#8c621c');
    ctx.beginPath();
    ctx.moveTo(leftX, leftY);
    ctx.lineTo(rightX, rightY);
    ctx.strokeStyle = beamGrad;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Center brass pivot jewel
    ctx.beginPath();
    ctx.arc(cx, pivotY, 9, 0, Math.PI * 2);
    ctx.fillStyle = '#f3d485';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#0d1828';
    ctx.stroke();
    ctx.restore();

    // Hanging Pans (Left = Employment/Recession Pressure, Right = Inflation/Overheating Pressure)
    const chainLen = Math.min(box.h * 0.32, 86);
    const panW = Math.min(box.w * 0.24, 96);

    const jobPressure = Math.max(0, (state.unemployment - 3.5) / 5.0);
    const infPressure = Math.max(0, (state.inflation - 1.0) / 5.5);

    this.drawHangingPan(
      ctx,
      leftX,
      leftY,
      chainLen,
      panW,
      'JOBS / GROWTH',
      `${state.unemployment.toFixed(1)}% Unemp.`,
      jobPressure,
      state.unemployment > 5.5 ? '#df4d4d' : '#57b8d4',
      compact,
    );

    this.drawHangingPan(
      ctx,
      rightX,
      rightY,
      chainLen,
      panW,
      'INFLATION',
      `${state.inflation.toFixed(1)}% Prices`,
      infPressure,
      state.inflation >= 3.5 ? '#df4d4d' : state.inflation > 2.8 ? '#e29632' : '#2ea375',
      compact,
    );

    ctx.restore();
  }

  private drawHangingPan(
    ctx: CanvasRenderingContext2D,
    anchorX: number,
    anchorY: number,
    chainLen: number,
    panW: number,
    title: string,
    sublabel: string,
    weightFactor: number,
    accentColor: string,
    compact: boolean,
  ): void {
    const panY = anchorY + chainLen;
    const halfW = panW * 0.5;

    // Brass chains
    ctx.strokeStyle = 'rgba(231, 194, 113, 0.78)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(anchorX, anchorY);
    ctx.lineTo(anchorX - halfW * 0.85, panY);
    ctx.moveTo(anchorX, anchorY);
    ctx.lineTo(anchorX + halfW * 0.85, panY);
    ctx.stroke();

    // Weight coins/blocks resting in pan proportional to pressure
    const stackCount = Math.max(1, Math.min(5, Math.round(1 + weightFactor * 4)));
    for (let i = 0; i < stackCount; i++) {
      const bw = panW * (0.58 - i * 0.05);
      const bh = compact ? 5 : 7;
      const by = panY - (i + 1) * (bh + 1.5);
      ctx.fillStyle = accentColor;
      ctx.globalAlpha = 0.85;
      this.roundRect(ctx, anchorX - bw * 0.5, by, bw, bh, 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(13, 24, 40, 0.65)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Brass bowl
    const panGrad = ctx.createLinearGradient(anchorX - halfW, panY, anchorX + halfW, panY + 12);
    panGrad.addColorStop(0, '#9c7124');
    panGrad.addColorStop(0.5, '#f2d07e');
    panGrad.addColorStop(1, '#8c621c');
    ctx.beginPath();
    ctx.moveTo(anchorX - halfW, panY);
    ctx.quadraticCurveTo(anchorX, panY + (compact ? 14 : 18), anchorX + halfW, panY);
    ctx.closePath();
    ctx.fillStyle = panGrad;
    ctx.fill();
    ctx.strokeStyle = '#f8e09e';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Label below pan
    ctx.textAlign = 'center';
    ctx.font = `700 ${compact ? 10 : 11}px "SpaceMono", monospace`;
    ctx.fillStyle = '#f6f1e4';
    ctx.fillText(title, anchorX, panY + (compact ? 22 : 28));
    ctx.font = `400 ${compact ? 10 : 11}px "SpaceMono", monospace`;
    ctx.fillStyle = accentColor;
    ctx.fillText(sublabel, anchorX, panY + (compact ? 33 : 42));
  }

  private drawAdAsChart(
    ctx: CanvasRenderingContext2D,
    box: { x: number; y: number; w: number; h: number },
    state: EconomyState,
  ): void {
    ctx.save();

    // Chart backdrop plate
    this.roundRect(ctx, box.x, box.y, box.w, box.h, 14);
    ctx.fillStyle = 'rgba(10, 19, 32, 0.72)';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(212, 166, 74, 0.42)';
    ctx.stroke();

    const compact = box.h < 185 || box.w < 250;
    const padL = compact ? 32 : 44;
    const padR = 14;
    const padT = compact ? 26 : 34;
    const padB = compact ? 24 : 30;

    const plotX = box.x + padL;
    const plotY = box.y + padT;
    const plotW = Math.max(80, box.w - padL - padR);
    const plotH = Math.max(60, box.h - padT - padB);

    // Chart Header
    ctx.font = `700 ${compact ? 10 : 13}px "SpaceMono", monospace`;
    ctx.fillStyle = '#e7c271';
    ctx.textAlign = 'left';
    ctx.fillText(box.w < 250 ? 'AD / AS CURVES' : 'AGGREGATE DEMAND & SUPPLY', box.x + 12, box.y + (compact ? 16 : 22));

    // Subtle gridlines
    ctx.strokeStyle = 'rgba(246, 241, 228, 0.08)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 3; i++) {
      const gy = plotY + (plotH * i) / 4;
      ctx.beginPath();
      ctx.moveTo(plotX, gy);
      ctx.lineTo(plotX + plotW, gy);
      ctx.stroke();

      const gx = plotX + (plotW * i) / 4;
      ctx.beginPath();
      ctx.moveTo(gx, plotY);
      ctx.lineTo(gx, plotY + plotH);
      ctx.stroke();
    }

    // Helper: normalized economy coordinates x in [-2.5..2.5] (GDP output), y in [-2.5..2.5] (Price level)
    const toPx = (nx: number) => plotX + ((nx + 2.6) / 5.2) * plotW;
    const toPy = (ny: number) => plotY + plotH - ((ny + 2.6) / 5.2) * plotH;

    // Emerald Soft-Landing Target Box centered at (0, 0)
    const zoneLeft = toPx(-0.48);
    const zoneRight = toPx(0.48);
    const zoneTop = toPy(0.52);
    const zoneBottom = toPy(-0.45);
    ctx.fillStyle = 'rgba(46, 163, 117, 0.17)';
    ctx.fillRect(zoneLeft, zoneTop, zoneRight - zoneLeft, zoneBottom - zoneTop);
    ctx.strokeStyle = 'rgba(46, 163, 117, 0.6)';
    ctx.setLineDash([4, 3]);
    ctx.strokeRect(zoneLeft, zoneTop, zoneRight - zoneLeft, zoneBottom - zoneTop);
    ctx.setLineDash([]);

    // Axes
    ctx.strokeStyle = 'rgba(246, 241, 228, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(plotX, plotY);
    ctx.lineTo(plotX, plotY + plotH);
    ctx.lineTo(plotX + plotW, plotY + plotH);
    ctx.stroke();

    // Axis Labels
    ctx.font = `400 ${compact ? 9 : 10}px "SpaceMono", monospace`;
    ctx.fillStyle = '#c8c1b0';
    ctx.textAlign = 'center';
    ctx.fillText('Real GDP (Output & Jobs) →', plotX + plotW * 0.5, box.y + box.h - (compact ? 6 : 9));

    ctx.save();
    ctx.translate(box.x + (compact ? 12 : 14), plotY + plotH * 0.5);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Prices (Inflation) →', 0, 0);
    ctx.restore();

    // Vertical LRAS (Full Employment at x = 0)
    const lrasX = toPx(0);
    ctx.strokeStyle = 'rgba(231, 194, 113, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(lrasX, plotY + 4);
    ctx.lineTo(lrasX, plotY + plotH);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#e7c271';
    ctx.font = `700 ${compact ? 9 : 10}px "SpaceMono", monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('LRAS', lrasX, plotY + 12);

    // Clip curves to plot area
    ctx.save();
    ctx.beginPath();
    ctx.rect(plotX, plotY, plotW, plotH);
    ctx.clip();

    // Smooth SRAS curve: y = 0.72 * (x - srasShift) + 0.08 * (x - srasShift)^2
    const sras = this.smoothSras;
    const srasColor = sras < -0.3 ? '#df4d4d' : '#e7c271';
    ctx.beginPath();
    for (let i = 0; i <= 32; i++) {
      const nx = -2.4 + (i / 32) * 4.8;
      const dx = nx - sras;
      const ny = 0.75 * dx + 0.07 * dx * Math.abs(dx);
      const px = toPx(nx);
      const py = toPy(ny);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = srasColor;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Projected AD (dashed preview based on current sliders!)
    const projAd = computeProjectedAD(state);
    if (state.screen === 'playing' && Math.abs(projAd - this.smoothAd) > 0.05) {
      ctx.beginPath();
      for (let i = 0; i <= 32; i++) {
        const nx = -2.4 + (i / 32) * 4.8;
        const ny = -0.82 * (nx - projAd);
        const px = toPx(nx);
        const py = toPy(ny);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = 'rgba(130, 232, 192, 0.75)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Current AD curve: y = -0.82 * (x - adShift)
    const ad = this.smoothAd;
    ctx.beginPath();
    for (let i = 0; i <= 32; i++) {
      const nx = -2.4 + (i / 32) * 4.8;
      const ny = -0.82 * (nx - ad);
      const px = toPx(nx);
      const py = toPy(ny);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = '#57b8d4';
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Equilibrium intersection: 0.75*(x - sras) = -0.82*(x - ad) => x = (0.82*ad + 0.75*sras) / 1.57
    const eqX = (0.82 * ad + 0.75 * sras) / 1.57;
    const eqY = -0.82 * (eqX - ad);
    const epx = toPx(eqX);
    const epy = toPy(eqY);

    // Pulsing equilibrium halo
    const pulse = 8 + Math.sin(this.animTime * 4) * 2.5;
    ctx.beginPath();
    ctx.arc(epx, epy, pulse, 0, Math.PI * 2);
    ctx.fillStyle = state.inflation >= 3.5 ? 'rgba(223, 77, 77, 0.3)' : 'rgba(46, 163, 117, 0.32)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(epx, epy, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = '#f6f1e4';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = state.inflation >= 3.5 ? '#df4d4d' : '#2ea375';
    ctx.stroke();

    // Curve tags
    ctx.font = `700 ${compact ? 10 : 11}px "SpaceMono", monospace`;
    ctx.fillStyle = '#57b8d4';
    ctx.textAlign = 'left';
    ctx.fillText('AD', Math.min(plotX + plotW - 24, toPx(ad + 1.35)), Math.min(plotY + plotH - 8, toPy(-1.1)));

    ctx.fillStyle = srasColor;
    ctx.fillText('SRAS', Math.min(plotX + plotW - 36, toPx(sras + 1.35)), Math.max(plotY + 14, toPy(1.05)));

    ctx.restore(); // end clip

    // Legend in top-right of chart
    if (!compact) {
      ctx.font = `400 10px "SpaceMono", monospace`;
      ctx.textAlign = 'right';
      ctx.fillStyle = '#8df0c4';
      ctx.fillText('--- Projected AD', box.x + box.w - 14, box.y + 21);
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
