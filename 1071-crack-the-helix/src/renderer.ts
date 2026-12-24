import { BASES } from './data';
import type { BaseType, GameState, ReboundEffect } from './types';

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export class LabRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private dust: DustMote[] = [];
  private sparks: Spark[] = [];
  private helixSpin = 0;
  private manualSpinOffset = 0;
  private shakeTimer = 0;
  private rebound: ReboundEffect | null = null;
  private lastRungScreenPos = { x: 640, y: 320 };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;
    this.initDust();
    this.resize();
  }

  private initDust(): void {
    this.dust = [];
    for (let i = 0; i < 42; i++) {
      this.dust.push({
        x: Math.random(),
        y: Math.random(),
        vx: (Math.random() - 0.5) * 0.012,
        vy: -0.004 - Math.random() * 0.01,
        r: 0.9 + Math.random() * 1.8,
        alpha: 0.12 + Math.random() * 0.25,
      });
    }
  }

  resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, window.innerWidth);
    this.height = Math.max(320, window.innerHeight);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
  }

  addManualSpin(deltaRad: number): void {
    this.manualSpinOffset += deltaRad;
  }

  triggerSnapSparks(color: string): void {
    const { x, y } = this.lastRungScreenPos;
    for (let i = 0; i < 18; i++) {
      const ang = (Math.PI * 2 * i) / 18 + Math.random() * 0.25;
      const spd = 70 + Math.random() * 140;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.25,
        color,
        size: 2 + Math.random() * 2.5,
      });
    }
  }

  triggerRebound(rungIndex: number, attemptedBase: BaseType): void {
    this.rebound = {
      rungIndex,
      attemptedBase,
      timer: 0,
      duration: 0.52,
    };
    this.shakeTimer = 0.26;
    const { x, y } = this.lastRungScreenPos;
    for (let i = 0; i < 16; i++) {
      const ang = (Math.random() - 0.5) * Math.PI * 1.3;
      const spd = 85 + Math.random() * 140;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0,
        maxLife: 0.38 + Math.random() * 0.2,
        color: '#ff5a78',
        size: 2.2 + Math.random() * 2.4,
      });
    }
  }

  update(dt: number, state: GameState): void {
    this.helixSpin += dt * (state.screen === 'title' ? 0.52 : 0.45);
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }
    if (this.rebound) {
      this.rebound.timer += dt;
      if (this.rebound.timer >= this.rebound.duration) {
        this.rebound = null;
      }
    }

    for (const m of this.dust) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.y < -0.02) {
        m.y = 1.02;
        m.x = Math.random();
      }
      if (m.x < -0.02) m.x = 1.02;
      if (m.x > 1.02) m.x = -0.02;
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.94;
      s.vy *= 0.94;
      if (s.life >= s.maxLife) {
        this.sparks.splice(i, 1);
      }
    }
  }

  render(state: GameState): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Subtle micro-shake on mismatch rebound
    if (this.shakeTimer > 0) {
      const mag = (this.shakeTimer / 0.26) * 5;
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    this.drawDarkroomBackdrop(ctx, state);

    if (state.screen === 'title') {
      this.drawTitleHelixBackdrop(ctx, state.elapsed);
    } else if (state.phase === 1) {
      this.drawPhase1Bench(ctx, state);
    } else {
      this.drawHelixStage(ctx, state);
    }

    this.drawSparks(ctx);

    // Photo 51 camera shutter flash
    if (state.calibration.captureFlash > 0) {
      ctx.fillStyle = `rgba(215, 250, 255, ${state.calibration.captureFlash * 0.82})`;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    ctx.restore();
  }

  private drawDarkroomBackdrop(ctx: CanvasRenderingContext2D, state: GameState): void {
    const w = this.width;
    const h = this.height;

    const grad = ctx.createRadialGradient(w * 0.5, h * 0.42, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    grad.addColorStop(0, '#0c1c31');
    grad.addColorStop(0.55, '#071120');
    grad.addColorStop(1, '#03070e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle darkroom optical bench grid
    const gridStep = w < 640 ? 32 : 44;
    ctx.strokeStyle = 'rgba(46, 242, 255, 0.045)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = (w % gridStep) * 0.5; x < w; x += gridStep) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = (h % gridStep) * 0.5; y < h; y += gridStep) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();

    // Subtle warm amber darkroom safelight glow in top corner
    const safeGrad = ctx.createRadialGradient(w * 0.9, h * 0.08, 10, w * 0.9, h * 0.08, Math.min(w, h) * 0.4);
    safeGrad.addColorStop(0, 'rgba(255, 168, 60, 0.08)');
    safeGrad.addColorStop(1, 'rgba(255, 168, 60, 0)');
    ctx.fillStyle = safeGrad;
    ctx.fillRect(0, 0, w, h);

    // Drifting darkroom dust motes
    for (const m of this.dust) {
      ctx.fillStyle = `rgba(141, 238, 255, ${m.alpha * (state.phase === 1 ? 0.9 : 0.7)})`;
      ctx.beginPath();
      ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawTitleHelixBackdrop(ctx: CanvasRenderingContext2D, elapsed: number): void {
    const cx = this.width * 0.5;
    const cy = this.height * 0.5;

    // Subtle X-ray diffraction crosshairs behind title card
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(46, 242, 255, 0.09)';
    ctx.lineWidth = 1.2;
    const maxR = Math.min(this.width, this.height) * 0.44;
    for (let r = maxR * 0.35; r <= maxR; r += maxR * 0.22) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Faint X pattern aura
    const tilt = 0.58;
    for (const sign of [-1, 1]) {
      ctx.strokeStyle = 'rgba(46, 242, 255, 0.14)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-Math.cos(tilt) * maxR, -Math.sin(tilt) * maxR * sign);
      ctx.lineTo(Math.cos(tilt) * maxR, Math.sin(tilt) * maxR * sign);
      ctx.stroke();
    }
    ctx.restore();

    // Animated diagonal glowing Double Helix sweeping across the viewport
    const steps = 28;
    const span = Math.max(this.width, this.height) * 0.92;
    const amp = Math.min(this.width, this.height) * 0.11;
    const baseColors = ['#2ef2ff', '#ffb84d', '#3dffb5', '#b688ff'];

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.28);

    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      const x = (t - 0.5) * span;
      const phase = t * Math.PI * 3.4 + elapsed * 1.1;
      const y1 = Math.sin(phase) * amp;
      const y2 = -y1;
      const depth = Math.cos(phase);

      // Rung
      ctx.strokeStyle = baseColors[i % 4];
      ctx.globalAlpha = 0.22 + (depth + 1) * 0.14;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y1);
      ctx.lineTo(x, y2);
      ctx.stroke();

      // Backbone nodes
      ctx.globalAlpha = 0.35 + (depth + 1) * 0.25;
      ctx.fillStyle = '#2ef2ff';
      ctx.beginPath();
      ctx.arc(x, y1, 3.6 + depth * 1.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#3dffb5';
      ctx.beginPath();
      ctx.arc(x, y2, 3.6 - depth * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  private getSafeStageBounds(state: GameState): { topY: number; bottomY: number; height: number } {
    const hud = document.getElementById('hud-bar');
    const dock = document.getElementById('bottom-dock');
    const hudRect = hud && !hud.classList.contains('hidden') ? hud.getBoundingClientRect() : null;
    const dockRect = dock ? dock.getBoundingClientRect() : null;

    const topY = hudRect ? Math.max(52, hudRect.bottom + 14) : 64;
    let bottomY = this.height - 20;
    if (state.phase === 3 && !state.inspectingHelix) {
      bottomY = this.height - 24;
    } else if (dockRect && dockRect.height > 10) {
      bottomY = Math.max(topY + 110, dockRect.top - 12);
    }
    return { topY, bottomY, height: Math.max(110, bottomY - topY) };
  }

  private drawPhase1Bench(ctx: CanvasRenderingContext2D, state: GameState): void {
    const w = this.width;
    const cal = state.calibration;
    const bounds = this.getSafeStageBounds(state);
    const topMargin = bounds.topY;
    const stageH = bounds.height;
    const stageCy = topMargin + stageH * 0.5;
    const isPortrait = w < 680;

    if (isPortrait) {
      // Portrait layout: fit film plate + optional oscilloscope cleanly inside measured stage bounds
      const showOsc = stageH >= 285;
      const oscH = showOsc ? Math.min(72, stageH * 0.24) : 0;
      const availForPlate = stageH - (showOsc ? oscH + 30 : 24);
      const plateR = Math.max(54, Math.min(w * 0.34, availForPlate * 0.45));
      const plateCy = topMargin + plateR + (showOsc ? 8 : (stageH - plateR * 2 - 18) * 0.5);
      this.drawPhoto51Plate(ctx, w * 0.5, plateCy, plateR, state);

      if (showOsc) {
        const oscW = Math.min(w - 32, 360);
        const oscY = plateCy + plateR + 24;
        this.drawOscilloscope(ctx, (w - oscW) * 0.5, oscY, oscW, oscH, state);
      }
    } else {
      // Wide / Landscape layout: [X-Ray Emitter] ---> [Photo 51 Film Plate] | [Oscilloscope]
      const plateR = Math.max(62, Math.min(stageH * 0.42, w * 0.17, 168));
      const plateCx = w * 0.46;
      const plateCy = stageCy - 4;

      // Left: X-ray tube + crystallized DNA fiber sample + beam cone
      const emitterX = Math.max(36, plateCx - plateR - Math.min(230, w * 0.22));
      const fiberX = emitterX + (plateCx - plateR - emitterX) * 0.56;
      this.drawXrayApparatus(ctx, emitterX, fiberX, plateCx - plateR, plateCy, plateR, state);

      // Center: Photo 51 Darkroom Film Plate
      this.drawPhoto51Plate(ctx, plateCx, plateCy, plateR, state);

      // Right: Live Wave Interference Oscilloscope
      const oscX = plateCx + plateR + Math.min(34, w * 0.03);
      const oscW = Math.max(150, Math.min(280, w - oscX - 24));
      const oscH = Math.min(plateR * 1.45, 200);
      if (oscW >= 145) {
        this.drawOscilloscope(ctx, oscX, plateCy - oscH * 0.5, oscW, oscH, state);
      }
    }

    // Subtle helper status pill if captured
    if (cal.captured && !isPortrait) {
      ctx.save();
      ctx.font = '700 13px "Space Mono", monospace';
      ctx.fillStyle = '#3dffb5';
      ctx.textAlign = 'center';
      ctx.fillText('PHOTO 51 LOCKED · HELIX PARAMETERS UNLOCKED', w * 0.5, topMargin + 8);
      ctx.restore();
    }
  }

  private drawXrayApparatus(
    ctx: CanvasRenderingContext2D,
    emitterX: number,
    fiberX: number,
    plateLeftX: number,
    cy: number,
    plateR: number,
    state: GameState
  ): void {
    const cal = state.calibration;
    const pulse = 0.65 + 0.35 * Math.sin(state.elapsed * (3 + cal.frequency * 0.8));

    ctx.save();
    // X-ray beam from emitter to DNA fiber
    const beamGrad = ctx.createLinearGradient(emitterX, cy, fiberX, cy);
    beamGrad.addColorStop(0, 'rgba(46, 242, 255, 0.85)');
    beamGrad.addColorStop(1, 'rgba(46, 242, 255, 0.35)');
    ctx.strokeStyle = beamGrad;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(emitterX + 22, cy);
    ctx.lineTo(fiberX, cy);
    ctx.stroke();

    // Diffraction fan cone from DNA fiber onto film plate
    const fanGrad = ctx.createLinearGradient(fiberX, cy, plateLeftX + 12, cy);
    fanGrad.addColorStop(0, `rgba(46, 242, 255, ${0.26 * pulse})`);
    fanGrad.addColorStop(1, `rgba(61, 255, 181, ${0.05 + cal.signalLock * 0.14})`);
    ctx.fillStyle = fanGrad;
    ctx.beginPath();
    ctx.moveTo(fiberX, cy);
    ctx.lineTo(plateLeftX + 10, cy - plateR * 0.78);
    ctx.lineTo(plateLeftX + 10, cy + plateR * 0.78);
    ctx.closePath();
    ctx.fill();

    // X-ray Tube Housing
    ctx.fillStyle = '#0e2038';
    ctx.strokeStyle = 'rgba(46, 242, 255, 0.65)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(emitterX - 24, cy - 22, 48, 44, 8);
    ctx.fill();
    ctx.stroke();

    // Emitter glowing core
    ctx.fillStyle = '#2ef2ff';
    ctx.beginPath();
    ctx.arc(emitterX + 14, cy, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // DNA Fiber Holder (vertical glowing fiber)
    ctx.strokeStyle = 'rgba(255, 184, 77, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(fiberX, cy - 36);
    ctx.lineTo(fiberX, cy - 16);
    ctx.moveTo(fiberX, cy + 16);
    ctx.lineTo(fiberX, cy + 36);
    ctx.stroke();

    // Hydrated DNA fiber shimmer
    const hydrRatio = (cal.hydration - 40) / 55;
    ctx.strokeStyle = `rgba(61, 255, 181, ${0.45 + hydrRatio * 0.55})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(fiberX, cy - 15);
    ctx.lineTo(fiberX, cy + 15);
    ctx.stroke();

    // Labels
    ctx.font = '700 11px "Space Mono", monospace';
    ctx.fillStyle = '#9eb6cc';
    ctx.textAlign = 'center';
    ctx.fillText('X-RAY TUBE', emitterX, cy + 40);
    ctx.fillText('DNA FIBER', fiberX, cy + 52);
    ctx.restore();
  }

  private drawPhoto51Plate(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    state: GameState
  ): void {
    const cal = state.calibration;
    const angleErr = (cal.angle - cal.targetAngle) / 30;      // -1..1
    const freqErr = (cal.frequency - cal.targetFrequency) / 3.5;
    const hydrErr = Math.abs(cal.hydration - cal.targetHydration) / 35;
    const lock = cal.signalLock;

    ctx.save();
    ctx.translate(cx, cy);

    // Outer darkroom film frame ring
    const outerGrad = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r);
    outerGrad.addColorStop(0, '#071422');
    outerGrad.addColorStop(0.85, '#040b14');
    outerGrad.addColorStop(1, '#0b1c30');
    ctx.fillStyle = outerGrad;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = lock >= 0.92 ? '#3dffb5' : 'rgba(46, 242, 255, 0.55)';
    ctx.lineWidth = lock >= 0.92 ? 2.8 : 1.8;
    ctx.stroke();

    // Clip diffraction pattern inside the film plate
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r - 3, 0, Math.PI * 2);
    ctx.clip();

    // Crosshair measurement grid
    ctx.strokeStyle = 'rgba(141, 238, 255, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.lineTo(r, 0);
    ctx.moveTo(0, -r);
    ctx.lineTo(0, r);
    ctx.stroke();

    // Subtle concentric calibration rings
    for (const frac of [0.32, 0.62, 0.88]) {
      ctx.beginPath();
      ctx.arc(0, 0, r * frac, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Rotate X-pattern by beam angle offset
    ctx.save();
    ctx.rotate(angleErr * 0.65);

    // Draw the iconic Photo 51 X-cross layer lines!
    // Real Photo 51 has layer lines 1, 2, 3, (MISSING 4!), 5, 6, 7, 8, 9, and strong meridian cap at 10
    const xArmTilt = 0.60 + angleErr * 0.22; // ~34 degrees half-angle when aligned
    const layerSpacing = (r * 0.082) * (1 + freqErr * 0.32);
    const smear = Math.min(1, hydrErr * 1.15 + Math.abs(freqErr) * 0.35);

    const layers = [1, 2, 3, 5, 6, 7, 8, 9];
    for (const layer of layers) {
      for (const vSign of [-1, 1]) {
        const y = vSign * layer * layerSpacing;
        const armX = Math.abs(y) * Math.tan(xArmTilt);

        for (const hSign of [-1, 1]) {
          const x = hSign * armX;
          const dist = Math.hypot(x, y);
          if (dist > r * 0.95) continue;

          // Band sharpness improves dramatically as smear -> 0
          const arcWidth = (r * 0.07 + smear * r * 0.14) * (layer <= 3 ? 1.15 : 0.85);
          const arcHeight = 2.6 + smear * 9.5;
          const intensity = Math.max(0.18, (1 - smear * 0.62) * (layer <= 5 ? 0.95 : 0.65));

          const glow = ctx.createRadialGradient(x, y, 1, x, y, Math.max(arcWidth, arcHeight) * 1.35);
          const coreColor = lock >= 0.92 ? `rgba(180, 255, 240, ${intensity})` : `rgba(105, 232, 255, ${intensity})`;
          glow.addColorStop(0, coreColor);
          glow.addColorStop(0.5, `rgba(46, 242, 255, ${intensity * 0.42})`);
          glow.addColorStop(1, 'rgba(46, 242, 255, 0)');

          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.ellipse(x, y, arcWidth, arcHeight, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Layer 10 strong meridian arcs (top and bottom diamond caps representing 0.34 nm base stacking)
    const capY = 9.4 * layerSpacing;
    if (capY < r * 0.96) {
      for (const vSign of [-1, 1]) {
        const y = vSign * capY;
        const capW = r * (0.24 + smear * 0.14);
        const capH = 4.5 + smear * 8;
        const capGrad = ctx.createRadialGradient(0, y, 1, 0, y, capW);
        capGrad.addColorStop(0, `rgba(220, 255, 250, ${0.95 - smear * 0.5})`);
        capGrad.addColorStop(0.55, `rgba(46, 242, 255, ${0.42 - smear * 0.2})`);
        capGrad.addColorStop(1, 'rgba(46, 242, 255, 0)');
        ctx.fillStyle = capGrad;
        ctx.beginPath();
        ctx.ellipse(0, y, capW, capH, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Central beamstop halo
    const centerGlow = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 0.24);
    centerGlow.addColorStop(0, 'rgba(6, 14, 24, 0.95)');
    centerGlow.addColorStop(0.45, 'rgba(46, 242, 255, 0.25)');
    centerGlow.addColorStop(1, 'rgba(46, 242, 255, 0)');
    ctx.fillStyle = centerGlow;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore(); // unrotate

    // If Photo 51 is captured or signal lock >= 92%, show crisp helical measurement calipers!
    if (cal.captured || lock >= 0.92) {
      ctx.strokeStyle = 'rgba(61, 255, 181, 0.78)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 4]);
      // Pitch caliper
      ctx.beginPath();
      ctx.moveTo(r * 0.52, -r * 0.52);
      ctx.lineTo(r * 0.52, r * 0.52);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = '700 11px "Space Mono", monospace';
      ctx.fillStyle = '#3dffb5';
      ctx.textAlign = 'left';
      ctx.fillText('3.4 nm', r * 0.56, -4);
      ctx.fillText('10 bp', r * 0.56, 12);
    }

    ctx.restore(); // unclip

    // Plate caption below circle
    ctx.font = '700 11px "Space Mono", monospace';
    ctx.fillStyle = lock >= 0.92 ? '#3dffb5' : '#8deeff';
    ctx.textAlign = 'center';
    ctx.fillText(
      cal.captured ? 'PHOTO 51 · B-FORM DNA LOCKED' : 'DARKROOM FILM PLATE · PHOTO 51',
      0,
      r + 16
    );
    ctx.restore();
  }

  private drawOscilloscope(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    state: GameState
  ): void {
    const cal = state.calibration;
    ctx.save();

    // Oscilloscope chassis
    ctx.fillStyle = 'rgba(7, 16, 28, 0.88)';
    ctx.strokeStyle = cal.signalLock >= 0.92 ? 'rgba(61, 255, 181, 0.7)' : 'rgba(46, 242, 255, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 12);
    ctx.fill();
    ctx.stroke();

    // Title
    ctx.font = '700 11px "Space Mono", monospace';
    ctx.fillStyle = '#9eb6cc';
    ctx.textAlign = 'left';
    ctx.fillText('WAVE OSCILLOSCOPE', x + 10, y + 16);

    const plotX = x + 10;
    const plotY = y + 24;
    const plotW = w - 20;
    const plotH = h - 34;
    const midY = plotY + plotH * 0.5;

    // Center axis
    ctx.strokeStyle = 'rgba(141, 238, 255, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(plotX, midY);
    ctx.lineTo(plotX + plotW, midY);
    ctx.stroke();

    // Reference target wave (dashed emerald)
    ctx.strokeStyle = 'rgba(61, 255, 181, 0.45)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const t = i / 48;
      const px = plotX + t * plotW;
      const py = midY + Math.sin(t * Math.PI * 4 - state.elapsed * 3.2) * (plotH * 0.36);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Player live X-ray wave (cyan -> emerald as lock approaches 100%)
    const freqRatio = cal.frequency / cal.targetFrequency;
    const phaseShift = ((cal.angle - cal.targetAngle) / 30) * 1.9;
    const ampScale = Math.max(0.35, 1 - Math.abs(cal.hydration - cal.targetHydration) / 65);
    ctx.strokeStyle = cal.signalLock >= 0.92 ? '#3dffb5' : '#2ef2ff';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      const px = plotX + t * plotW;
      const py =
        midY +
        Math.sin(t * Math.PI * 4 * freqRatio - state.elapsed * 3.2 + phaseShift) *
          (plotH * 0.36 * ampScale);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    ctx.restore();
  }

  private drawHelixStage(ctx: CanvasRenderingContext2D, state: GameState): void {
    const w = this.width;
    const bounds = this.getSafeStageBounds(state);
    const toastOffset = w < 680 ? 32 : 28;
    const topMargin = bounds.topY + toastOffset;
    const stageH = Math.max(130, bounds.bottomY - topMargin);
    const cx = w * 0.5;
    const topY = topMargin + stageH * 0.06;
    const botY = topMargin + stageH * 0.94;
    const helixH = botY - topY;
    const radiusX = Math.max(54, Math.min(w * 0.2, helixH * 0.29, 138));
    const spin = this.helixSpin + this.manualSpinOffset;

    ctx.save();

    // Subtle caliper guides (3.4 nm pitch & 2.0 nm diameter)
    if (w >= 540 && (state.phase === 2 || state.inspectingHelix)) {
      const calX = cx + radiusX + Math.min(64, w * 0.08);
      ctx.strokeStyle = 'rgba(46, 242, 255, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(calX, topY);
      ctx.lineTo(calX, botY);
      ctx.moveTo(calX - 8, topY);
      ctx.lineTo(calX + 8, topY);
      ctx.moveTo(calX - 8, botY);
      ctx.lineTo(calX + 8, botY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = '700 12px "Space Mono", monospace';
      ctx.fillStyle = '#8deeff';
      ctx.textAlign = 'left';
      ctx.fillText('PITCH: 3.4 nm', calX + 12, (topY + botY) * 0.5 - 6);
      ctx.fillStyle = '#9eb6cc';
      ctx.fillText('(10 bp / turn)', calX + 12, (topY + botY) * 0.5 + 10);

      // Diameter caliper above helix
      const diaY = topY - 14;
      ctx.strokeStyle = 'rgba(61, 255, 181, 0.45)';
      ctx.beginPath();
      ctx.moveTo(cx - radiusX, diaY);
      ctx.lineTo(cx + radiusX, diaY);
      ctx.stroke();
      ctx.fillStyle = '#3dffb5';
      ctx.textAlign = 'center';
      ctx.fillText('WIDTH: 2.0 nm', cx, diaY - 5);
    }

    // Build backbone polyline sample points (40 smooth subdivisions)
    const segs = 40;
    const strandA: { x: number; y: number; z: number }[] = [];
    const strandB: { x: number; y: number; z: number }[] = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const y = botY - t * helixH;
      const theta = t * Math.PI * 2 + spin;
      strandA.push({ x: cx + Math.sin(theta) * radiusX, y, z: Math.cos(theta) });
      strandB.push({ x: cx + Math.sin(theta + Math.PI) * radiusX, y, z: Math.cos(theta + Math.PI) });
    }

    // Draw back-half backbone segments first
    this.drawBackboneLayer(ctx, strandA, '#2ef2ff', false);
    this.drawBackboneLayer(ctx, strandB, '#3dffb5', false);

    // Draw each of the 10 rungs
    const total = state.rungs.length;
    for (let i = 0; i < total; i++) {
      const rung = state.rungs[i];
      const t = (i + 0.5) / total;
      const y = botY - t * helixH;
      const theta = t * Math.PI * 2 + spin;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);

      const xLeft = cx + sinT * radiusX;
      const xRight = cx - sinT * radiusX;
      const isActive = state.phase === 2 && i === state.activeRungIndex;

      if (isActive) {
        this.lastRungScreenPos = { x: (xLeft + xRight) * 0.5, y };
      }

      const templateMeta = BASES[rung.templateBase];

      // Active rung highlight halo
      if (isActive) {
        const pulse = 0.55 + 0.45 * Math.sin(state.elapsed * 6);
        ctx.strokeStyle = `rgba(46, 242, 255, ${0.35 + pulse * 0.45})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(cx - radiusX - 24, y - 15, (radiusX + 24) * 2, 30, 14);
        ctx.stroke();
      }

      // Draw template half-rung (from xLeft toward center)
      const midX = (xLeft + xRight) * 0.5;
      ctx.strokeStyle = templateMeta.color;
      ctx.lineWidth = isActive ? 5.5 : 4.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(xLeft, y);
      ctx.lineTo(midX + (xLeft < xRight ? -6 : 6), y);
      ctx.stroke();

      // Template base badge
      const badgeA_X = xLeft + (midX - xLeft) * 0.48;
      this.drawBaseNode(ctx, badgeA_X, y, rung.templateBase, templateMeta.color, isActive ? 13 : 11);

      // Paired complementary half-rung
      if (rung.pairedBase) {
        const pairMeta = BASES[rung.pairedBase];
        const p = Math.min(1, rung.snapProgress);
        const startX = xRight + (xRight >= cx ? 40 : -40) * (1 - p);
        const endX = midX + (xRight > xLeft ? 6 : -6);

        ctx.strokeStyle = pairMeta.color;
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.moveTo(startX, y);
        ctx.lineTo(endX + (startX - xRight) * 0.5, y);
        ctx.stroke();

        // Glowing hydrogen bonds (2 or 3 dots in center)
        if (p > 0.75) {
          const bondCount = rung.bonds;
          ctx.fillStyle = '#ffffff';
          for (let b = 0; b < bondCount; b++) {
            const offset = (b - (bondCount - 1) * 0.5) * 6;
            ctx.beginPath();
            ctx.arc(midX, y + offset * 0.65, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        const badgeB_X = xRight + (midX - xRight) * 0.48 + (startX - xRight) * 0.4;
        this.drawBaseNode(ctx, badgeB_X, y, rung.pairedBase, pairMeta.color, 11);
      } else if (isActive) {
        // Pulsing empty socket waiting for complementary base
        const socketX = xRight + (midX - xRight) * 0.48;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.lineWidth = 1.8;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.arc(socketX, y, 12, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.font = '700 12px "Space Mono", monospace';
        ctx.fillStyle = '#eef7ff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('?', socketX, y + 0.5);
      }

      // Mismatch rebound animation
      if (this.rebound && this.rebound.rungIndex === i) {
        const prog = this.rebound.timer / this.rebound.duration;
        const bounce = Math.sin(prog * Math.PI);
        const dir = xRight >= cx ? 1 : -1;
        const bx = midX + dir * (22 + bounce * 64);
        const by = y - bounce * 18;
        ctx.save();
        ctx.globalAlpha = 1 - prog;
        this.drawBaseNode(ctx, bx, by, this.rebound.attemptedBase, '#ff5a78', 13);
        ctx.restore();
      }

      // Subtle depth phosphate dots at backbone anchor
      ctx.fillStyle = cosT >= 0 ? '#aef7ff' : 'rgba(46, 242, 255, 0.45)';
      ctx.beginPath();
      ctx.arc(xLeft, y, 4.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = -cosT >= 0 ? '#a8ffdf' : 'rgba(61, 255, 181, 0.45)';
      ctx.beginPath();
      ctx.arc(xRight, y, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw front-half backbone segments on top for crisp 3D depth illusion
    this.drawBackboneLayer(ctx, strandA, '#2ef2ff', true);
    this.drawBackboneLayer(ctx, strandB, '#3dffb5', true);

    ctx.restore();
  }

  private drawBackboneLayer(
    ctx: CanvasRenderingContext2D,
    pts: { x: number; y: number; z: number }[],
    color: string,
    front: boolean
  ): void {
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const zMid = (a.z + b.z) * 0.5;
      if (front ? zMid < 0 : zMid >= 0) continue;

      ctx.strokeStyle = color;
      ctx.globalAlpha = front ? 0.92 : 0.28;
      ctx.lineWidth = front ? 5.2 : 3.2;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawBaseNode(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    letter: BaseType,
    color: string,
    radius: number
  ): void {
    ctx.save();
    ctx.fillStyle = '#061221';
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.font = `700 ${Math.round(radius * 1.05)}px "Space Mono", monospace`;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, x, y + 0.5);
    ctx.restore();
  }

  private drawSparks(ctx: CanvasRenderingContext2D): void {
    for (const s of this.sparks) {
      const alpha = 1 - s.life / s.maxLife;
      ctx.fillStyle = s.color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * alpha, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}
