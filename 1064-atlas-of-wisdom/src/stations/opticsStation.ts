import type { AtlasAudio } from '../audio';
import type { LoadedAssets, OpticsMissionConfig } from '../types';

export type HypothesisChoice = 'none' | 'eyebeam' | 'straight_light';

export interface OpticsState {
  hypothesis: HypothesisChoice;
  hypothesisTested: boolean;
  eyebeamRefuted: boolean;
  aperture: number; // 0.12..0.95
  screenDist: number; // 0.25..0.95
  lampY: number; // -0.6..0.6
  showOscilloscope: boolean;
  shutterClosedTimer: number;
  focusScore: number; // 0..100
  magnification: number;
  completed: boolean;
}

export class OpticsStation {
  public state: OpticsState;
  private config: OpticsMissionConfig;
  private audio: AtlasAudio;
  private dragging: 'lamp' | 'aperture' | 'screen' | null = null;
  private benchRect = { x: 0, y: 0, w: 0, h: 0 };
  private lampPos = { x: 0, y: 0 };
  private wallX = 0;
  private screenX = 0;
  private time = 0;
  private onComplete: (bonus: number) => void;
  private onToast: (msg: string) => void;

  constructor(
    config: OpticsMissionConfig,
    audio: AtlasAudio,
    onComplete: (bonus: number) => void,
    onToast: (msg: string) => void,
  ) {
    this.config = config;
    this.audio = audio;
    this.onComplete = onComplete;
    this.onToast = onToast;
    this.state = {
      hypothesis: 'none',
      hypothesisTested: false,
      eyebeamRefuted: false,
      aperture: 0.78, // starts too wide (blurry) so player sees improvement immediately
      screenDist: 0.36,
      lampY: config.dualLamp ? 0.0 : -0.22,
      showOscilloscope: true,
      shutterClosedTimer: 0,
      focusScore: 0,
      magnification: 1.0,
      completed: false,
    };
    this.recomputeMetrics();
  }

  public reset(config: OpticsMissionConfig): void {
    this.config = config;
    this.state = {
      hypothesis: 'none',
      hypothesisTested: false,
      eyebeamRefuted: false,
      aperture: 0.78,
      screenDist: 0.36,
      lampY: config.dualLamp ? 0.0 : -0.22,
      showOscilloscope: true,
      shutterClosedTimer: 0,
      focusScore: 0,
      magnification: 1.0,
      completed: false,
    };
    this.recomputeMetrics();
  }

  public setHypothesis(choice: HypothesisChoice): void {
    this.state.hypothesis = choice;
    if (choice === 'eyebeam') {
      this.state.shutterClosedTimer = 2.6;
      this.state.eyebeamRefuted = true;
      this.audio.play('error_thud');
      this.onToast('Experiment result: Blocking the pinhole erases the image even with eyes open! Eye-beam theory refuted.');
    } else if (choice === 'straight_light') {
      this.state.hypothesisTested = true;
      this.state.shutterClosedTimer = 0;
      this.audio.play('light_chime');
      this.onToast('Empirical proof confirmed: Straight light rays cross the pinhole and invert the flame!');
    }
    this.recomputeMetrics();
  }

  public setAperture(v: number): void {
    this.state.aperture = Math.max(0.12, Math.min(0.95, v));
    this.recomputeMetrics();
  }

  public setScreenDist(v: number): void {
    this.state.screenDist = Math.max(0.25, Math.min(0.95, v));
    this.recomputeMetrics();
  }

  public setLampY(v: number): void {
    this.state.lampY = Math.max(-0.55, Math.min(0.55, v));
    this.recomputeMetrics();
  }

  public toggleOscilloscope(): void {
    this.state.showOscilloscope = !this.state.showOscilloscope;
    this.audio.play('brass_click');
  }

  public tryRecordProof(): boolean {
    if (this.state.completed) return true;
    if (!this.state.hypothesisTested) {
      this.audio.play('error_thud');
      this.onToast('First test the "Straight-Line Light" hypothesis to run a controlled experiment!');
      return false;
    }
    if (this.state.focusScore < 88) {
      this.audio.play('error_thud');
      this.onToast(`Focus is ${Math.round(this.state.focusScore)}% — tune Aperture & Screen Distance to 88%+!`);
      return false;
    }
    this.state.completed = true;
    this.audio.play('puzzle_solve');
    const bonus = Math.round(this.state.focusScore * 3 + (this.state.eyebeamRefuted ? 75 : 0));
    this.onComplete(bonus);
    return true;
  }

  public recomputeMetrics(): void {
    const apDiff = Math.abs(this.state.aperture - this.config.targetAperture);
    const scDiff = Math.abs(this.state.screenDist - this.config.targetScreenDist);
    const yDiff = Math.abs(this.state.lampY - this.config.targetLampY);

    const apScore = Math.max(0, 1 - apDiff / 0.45);
    const scScore = Math.max(0, 1 - scDiff / 0.55);
    const yScore = Math.max(0, 1 - yDiff / 0.75);

    this.state.focusScore = Math.round((apScore * 0.52 + scScore * 0.36 + yScore * 0.12) * 100);
    // Magnification proportional to screenDist / lampDist
    this.state.magnification = Number((0.55 + this.state.screenDist * 1.15).toFixed(2));
  }

  public update(dt: number): void {
    this.time += dt;
    if (this.state.shutterClosedTimer > 0) {
      this.state.shutterClosedTimer = Math.max(0, this.state.shutterClosedTimer - dt);
    }
  }

  public handleKey(key: string): void {
    if (key === 'ArrowLeft') {
      this.setAperture(this.state.aperture - 0.03);
      this.audio.play('brass_click', { volume: 0.45 });
    } else if (key === 'ArrowRight') {
      this.setAperture(this.state.aperture + 0.03);
      this.audio.play('brass_click', { volume: 0.45 });
    } else if (key === 'ArrowUp') {
      this.setLampY(this.state.lampY - 0.05);
    } else if (key === 'ArrowDown') {
      this.setLampY(this.state.lampY + 0.05);
    } else if (key === 'Enter' || key === ' ') {
      this.tryRecordProof();
    }
  }

  public onPointerDown(px: number, py: number): void {
    const { x, y, w, h } = this.benchRect;
    if (px < x || px > x + w || py < y || py > y + h) return;

    if (Math.hypot(px - this.lampPos.x, py - this.lampPos.y) < 62) {
      this.dragging = 'lamp';
      this.audio.play('brass_click', { volume: 0.5 });
    } else if (Math.abs(px - this.wallX) < 34) {
      this.dragging = 'aperture';
      this.audio.play('brass_click', { volume: 0.5 });
    } else if (Math.abs(px - this.screenX) < 42) {
      this.dragging = 'screen';
      this.audio.play('brass_click', { volume: 0.5 });
    }
  }

  public onPointerMove(px: number, py: number): void {
    if (!this.dragging) return;
    const { y, w, h } = this.benchRect;
    if (this.dragging === 'lamp') {
      const cy = y + h * 0.52;
      const normY = (py - cy) / (h * 0.28);
      this.setLampY(normY);
    } else if (this.dragging === 'aperture') {
      const cy = y + h * 0.52;
      const dist = Math.abs(py - cy) / (h * 0.22);
      this.setAperture(dist);
    } else if (this.dragging === 'screen') {
      const minX = this.wallX + w * 0.14;
      const maxX = this.benchRect.x + w * 0.90;
      const t = (px - minX) / Math.max(1, maxX - minX);
      this.setScreenDist(0.25 + t * 0.70);
    }
  }

  public onPointerUp(): void {
    this.dragging = null;
  }

  public render(ctx: CanvasRenderingContext2D, width: number, height: number, assets: LoadedAssets): void {
    const topSafe = Math.min(108, Math.max(78, height * 0.14));
    const botSafe = Math.min(148, Math.max(122, height * 0.20));
    const padX = Math.max(16, Math.min(48, width * 0.04));

    const bx = padX;
    const by = topSafe;
    const bw = width - padX * 2;
    const bh = Math.max(240, height - topSafe - botSafe);
    this.benchRect = { x: bx, y: by, w: bw, h: bh };

    ctx.save();

    // Ornate cobalt darkroom chamber panel
    const grad = ctx.createLinearGradient(bx, by, bx, by + bh);
    grad.addColorStop(0, 'rgba(9, 23, 46, 0.90)');
    grad.addColorStop(1, 'rgba(5, 13, 28, 0.95)');
    this.roundRect(ctx, bx, by, bw, bh, 16);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#D4AF37';
    ctx.stroke();

    // Inner gold hairline border
    this.roundRect(ctx, bx + 6, by + 6, bw - 12, bh - 12, 12);
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(243, 210, 122, 0.25)';
    ctx.stroke();

    // Header inside bench
    ctx.fillStyle = '#F3D27A';
    ctx.font = '700 13px SpaceMono, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('CAMERA-OBSCURA DARKROOM BENCH', bx + 20, by + 26);

    // Focus meter badge on top right of bench
    const focusColor = this.state.focusScore >= 88 ? '#69E2A8' : this.state.focusScore >= 65 ? '#F3D27A' : '#E58C3A';
    ctx.textAlign = 'right';
    ctx.fillStyle = focusColor;
    ctx.font = '700 14px SpaceMono, monospace';
    ctx.fillText(`FOCUS: ${this.state.focusScore}%  ·  MAG: ${this.state.magnification.toFixed(2)}×`, bx + bw - 20, by + 26);

    const midY = by + bh * 0.53;
    const lampX = bx + bw * 0.17;
    const lampCenterY = midY + this.state.lampY * (bh * 0.24);
    this.lampPos = { x: lampX, y: lampCenterY };

    const wallX = bx + bw * 0.48;
    this.wallX = wallX;
    const apertureHalfPx = 4 + this.state.aperture * (bh * 0.14);

    const minScreenX = wallX + bw * 0.14;
    const maxScreenX = bx + bw * 0.88;
    const screenNorm = (this.state.screenDist - 0.25) / 0.70;
    const screenX = minScreenX + screenNorm * (maxScreenX - minScreenX);
    this.screenX = screenX;

    // Floor optical rail
    const railY = by + bh - 34;
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx + 24, railY);
    ctx.lineTo(bx + bw - 24, railY);
    ctx.stroke();

    // Tick marks on optical rail
    ctx.lineWidth = 1;
    for (let i = 0; i <= 20; i++) {
      const tx = bx + 24 + ((bw - 48) * i) / 20;
      ctx.beginPath();
      ctx.moveTo(tx, railY - 5);
      ctx.lineTo(tx, railY + 5);
      ctx.stroke();
    }

    // Darkroom interior shading right of wall
    ctx.fillStyle = 'rgba(3, 8, 18, 0.62)';
    ctx.fillRect(wallX, by + 36, bx + bw - wallX - 10, railY - (by + 36));

    // Compute flame source coordinates (single or dual lamp)
    const flameOffsets = this.config.dualLamp ? [-bh * 0.12, bh * 0.12] : [0];
    const flicker = Math.sin(this.time * 11) * 1.8 + Math.cos(this.time * 17) * 1.1;

    // Draw Lamp(s)
    const lampDrawH = Math.min(92, bh * 0.24);
    const lampDrawW = lampDrawH * 1.85;
    const flamePoints: Array<{ tipX: number; tipY: number; baseY: number; color: string }> = [];

    flameOffsets.forEach((offY, idx) => {
      const ly = lampCenterY + offY;
      // Brass stand line to rail
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.55)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(lampX, ly + lampDrawH * 0.3);
      ctx.lineTo(lampX, railY);
      ctx.stroke();

      if (assets.oilLamp) {
        ctx.drawImage(assets.oilLamp, lampX - lampDrawW * 0.62, ly - lampDrawH * 0.52, lampDrawW, lampDrawH);
      } else {
        ctx.fillStyle = '#D4AF37';
        ctx.fillRect(lampX - 24, ly - 10, 48, 20);
      }

      // Flame tip & base positions (aligned to spout on right side of oil_lamp.png)
      const fx = lampX + lampDrawW * 0.21;
      const tipY = ly - lampDrawH * 0.34 + flicker * 0.6;
      const baseY = ly - lampDrawH * 0.08;
      const col = idx === 0 ? '#FFD464' : '#FF944D';
      flamePoints.push({ tipX: fx, tipY, baseY, color: col });

      // Soft warm glow around flame
      const glow = ctx.createRadialGradient(fx, (tipY + baseY) * 0.5, 2, fx, (tipY + baseY) * 0.5, 42);
      glow.addColorStop(0, idx === 0 ? 'rgba(255, 232, 145, 0.72)' : 'rgba(255, 165, 85, 0.65)');
      glow.addColorStop(1, 'rgba(255, 190, 70, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(fx, (tipY + baseY) * 0.5, 42, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw Straight Light Rays (unless shutter is closed during eye-beam refutation test!)
    const shutterClosed = this.state.shutterClosedTimer > 0;
    const pinholeY = midY;
    const screenH = Math.min(bh * 0.62, 230);

    if (!shutterClosed) {
      flamePoints.forEach((fp) => {
        const dxToWall = Math.max(20, wallX - fp.tipX);
        const dxToScreen = screenX - wallX;
        const ratio = dxToScreen / dxToWall;

        // Top ray (from flame tip through pinhole center -> hits LOWER on screen!)
        const projTipY = pinholeY + (pinholeY - fp.tipY) * ratio;
        // Bottom ray (from flame base through pinhole center -> hits HIGHER on screen!)
        const projBaseY = pinholeY + (pinholeY - fp.baseY) * ratio;

        // Blur spread from wide aperture
        const blurSpread = Math.max(0, (this.state.aperture - 0.24) * 44);
        const dimFactor = this.state.aperture < 0.22 ? 0.45 + this.state.aperture * 2 : 1.0;

        // Ray cone fill
        ctx.save();
        ctx.globalAlpha = 0.16 * dimFactor;
        ctx.fillStyle = fp.color;
        ctx.beginPath();
        ctx.moveTo(fp.tipX, fp.tipY);
        ctx.lineTo(wallX, pinholeY - apertureHalfPx * 0.7);
        ctx.lineTo(screenX, projTipY + blurSpread * 0.5);
        ctx.lineTo(screenX, projBaseY - blurSpread * 0.5);
        ctx.lineTo(wallX, pinholeY + apertureHalfPx * 0.7);
        ctx.lineTo(fp.tipX, fp.baseY);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Crisp principal straight rays
        ctx.save();
        ctx.lineWidth = 1.6;
        ctx.setLineDash([6, 4]);
        ctx.strokeStyle = 'rgba(255, 224, 128, 0.82)';
        ctx.beginPath();
        ctx.moveTo(fp.tipX, fp.tipY);
        ctx.lineTo(screenX, projTipY);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(245, 165, 82, 0.75)';
        ctx.beginPath();
        ctx.moveTo(fp.tipX, fp.baseY);
        ctx.lineTo(screenX, projBaseY);
        ctx.stroke();
        ctx.restore();

        // Draw inverted projected flame on vellum screen!
        const clampedTip = Math.max(midY - screenH * 0.46, Math.min(midY + screenH * 0.46, projTipY));
        const clampedBase = Math.max(midY - screenH * 0.46, Math.min(midY + screenH * 0.46, projBaseY));
        const projH = Math.max(10, Math.abs(clampedTip - clampedBase));
        const projMidY = (clampedTip + clampedBase) * 0.5;

        ctx.save();
        const blurPx = Math.max(0.5, blurSpread * 0.55);
        ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
        ctx.globalAlpha = Math.max(0.3, Math.min(1, dimFactor * (1 - blurSpread * 0.012)));

        // Inverted teardrop flame (tip pointing DOWN!)
        const fGrad = ctx.createLinearGradient(screenX, projMidY - projH * 0.5, screenX, projMidY + projH * 0.5);
        fGrad.addColorStop(0, '#E86A28');
        fGrad.addColorStop(0.55, fp.color);
        fGrad.addColorStop(1, '#FFF9D6');
        ctx.fillStyle = fGrad;
        ctx.beginPath();
        ctx.moveTo(screenX - 10, projMidY + projH * 0.5); // inverted tip down
        ctx.quadraticCurveTo(screenX - 22, projMidY, screenX - 10, projMidY - projH * 0.48);
        ctx.quadraticCurveTo(screenX + 2, projMidY, screenX - 10, projMidY + projH * 0.5);
        ctx.fill();
        ctx.restore();
      });
    }

    // Draw Pinhole Partition Wall (Brass & Cobalt)
    ctx.fillStyle = '#18345E';
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 2;

    const topWallH = Math.max(10, pinholeY - apertureHalfPx - (by + 36));
    const botWallY = pinholeY + apertureHalfPx;
    const botWallH = Math.max(10, railY - botWallY);

    ctx.fillRect(wallX - 7, by + 36, 14, topWallH);
    ctx.strokeRect(wallX - 7, by + 36, 14, topWallH);
    ctx.fillRect(wallX - 7, botWallY, 14, botWallH);
    ctx.strokeRect(wallX - 7, botWallY, 14, botWallH);

    // Shutter block visual during eye-beam refutation
    if (shutterClosed) {
      ctx.fillStyle = '#B8423B';
      ctx.fillRect(wallX - 9, pinholeY - apertureHalfPx - 4, 18, apertureHalfPx * 2 + 8);
      ctx.fillStyle = '#FFF5E0';
      ctx.font = '700 12px SpaceMono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('SHUTTER BLOCKED — NO IMAGE!', wallX, pinholeY - apertureHalfPx - 14);
    }

    // Aperture brass handles
    ctx.fillStyle = '#F3D27A';
    ctx.beginPath();
    ctx.arc(wallX, pinholeY - apertureHalfPx, 5, 0, Math.PI * 2);
    ctx.arc(wallX, pinholeY + apertureHalfPx, 5, 0, Math.PI * 2);
    ctx.fill();

    // Draw Vellum Projection Screen
    ctx.fillStyle = '#F3E5C2';
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 2.5;
    ctx.fillRect(screenX - 5, midY - screenH * 0.5, 12, screenH);
    ctx.strokeRect(screenX - 5, midY - screenH * 0.5, 12, screenH);

    // Screen stand
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(screenX + 1, midY + screenH * 0.5);
    ctx.lineTo(screenX + 1, railY);
    ctx.stroke();

    // Labels along bottom rail
    ctx.fillStyle = '#E6D5AE';
    ctx.font = '700 11px SpaceMono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('OIL LAMP (DRAG)', lampX, railY + 18);
    ctx.fillText('PINHOLE IRIS', wallX, railY + 18);
    ctx.fillText('VELLUM SCREEN', screenX, railY + 18);

    // Inverted label cue
    if (!shutterClosed) {
      ctx.fillStyle = this.state.focusScore >= 88 ? '#69E2A8' : '#F3D27A';
      ctx.font = '700 12px Spectral, serif';
      ctx.textAlign = 'center';
      ctx.fillText('Inverted Image', screenX - 12, midY - screenH * 0.5 - 10);
    }

    // Optional Wave / Sharpness Oscilloscope inset (bottom-left of bench)
    if (this.state.showOscilloscope && bw > 480) {
      const ow = 176;
      const oh = 56;
      const ox = bx + 16;
      const oy = by + 38;
      ctx.fillStyle = 'rgba(6, 16, 34, 0.88)';
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.55)';
      ctx.lineWidth = 1;
      this.roundRect(ctx, ox, oy, ow, oh, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#F3D27A';
      ctx.font = '700 9px SpaceMono, monospace';
      ctx.textAlign = 'left';
      ctx.fillText('RAY SHARPNESS WAVE', ox + 8, oy + 13);

      // Oscilloscope curve: sharper peak when focusScore is high
      ctx.beginPath();
      const sharpness = 0.25 + (this.state.focusScore / 100) * 1.4;
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const xPos = ox + 8 + u * (ow - 16);
        const centered = (u - 0.5) * 4.5 * sharpness;
        const bell = Math.exp(-centered * centered);
        const ripple = Math.sin(u * 22 + this.time * 5) * (1 - this.state.focusScore / 100) * 4;
        const yPos = oy + oh - 10 - bell * 28 + ripple;
        if (i === 0) ctx.moveTo(xPos, yPos);
        else ctx.lineTo(xPos, yPos);
      }
      ctx.strokeStyle = focusColor;
      ctx.lineWidth = 2;
      ctx.stroke();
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
