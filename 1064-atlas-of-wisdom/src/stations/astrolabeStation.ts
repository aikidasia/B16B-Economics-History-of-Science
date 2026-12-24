import type { AtlasAudio } from '../audio';
import type { AstrolabeMissionConfig, LoadedAssets } from '../types';

export type AstrolabePhase = 'calibrate' | 'starlight';
export type DialTarget = 'alidade' | 'rete';

export interface AstrolabeState {
  phase: AstrolabePhase;
  activeDial: DialTarget;
  alidadeDeg: number; // 0..90
  reteDeg: number; // 0..360
  calibrationLocked: boolean;
  lockedBeforeSunset: boolean;
  lockedStars: number; // 0..stars.length
  completed: boolean;
}

export class AstrolabeStation {
  public state: AstrolabeState;
  private config: AstrolabeMissionConfig;
  private audio: AtlasAudio;
  private center = { x: 0, y: 0, r: 120 };
  private dragging = false;
  private lastDragAngle = 0;
  private time = 0;
  private bgStars: Array<{ x: number; y: number; s: number; p: number }> = [];
  private onEnterStarlight: () => void;
  private onComplete: (bonus: number) => void;
  private onToast: (msg: string) => void;

  constructor(
    config: AstrolabeMissionConfig,
    audio: AtlasAudio,
    onEnterStarlight: () => void,
    onComplete: (bonus: number) => void,
    onToast: (msg: string) => void,
  ) {
    this.config = config;
    this.audio = audio;
    this.onEnterStarlight = onEnterStarlight;
    this.onComplete = onComplete;
    this.onToast = onToast;
    this.state = this.createInitialState(config);
    this.initBgStars();
  }

  private createInitialState(config: AstrolabeMissionConfig): AstrolabeState {
    return {
      phase: 'calibrate',
      activeDial: 'alidade',
      alidadeDeg: Math.max(10, Math.min(78, config.targetAltitudeDeg + 22)),
      reteDeg: (config.targetReteDeg + 85) % 360,
      calibrationLocked: false,
      lockedBeforeSunset: false,
      lockedStars: 0,
      completed: false,
    };
  }

  private initBgStars(): void {
    this.bgStars = [];
    let seed = 1064;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 65; i++) {
      const a = rand() * Math.PI * 2;
      const dist = Math.sqrt(rand()) * 0.92;
      this.bgStars.push({
        x: Math.cos(a) * dist,
        y: Math.sin(a) * dist,
        s: 0.8 + rand() * 1.8,
        p: rand() * Math.PI * 2,
      });
    }
  }

  public reset(config: AstrolabeMissionConfig): void {
    this.config = config;
    this.state = this.createInitialState(config);
  }

  public setActiveDial(dial: DialTarget): void {
    this.state.activeDial = dial;
    this.audio.play('brass_click');
  }

  public nudgeDial(deltaDeg: number): void {
    if (this.state.phase !== 'calibrate') return;
    if (this.state.activeDial === 'alidade') {
      this.state.alidadeDeg = Math.max(5, Math.min(85, Math.round(this.state.alidadeDeg + deltaDeg)));
    } else {
      this.state.reteDeg = ((Math.round(this.state.reteDeg + deltaDeg) % 360) + 360) % 360;
    }
    this.audio.play('brass_click', { volume: 0.55 });
  }

  public isAlidadeAligned(): boolean {
    return Math.abs(this.state.alidadeDeg - this.config.targetAltitudeDeg) <= 3;
  }

  public isReteAligned(): boolean {
    const diff = Math.abs(((this.state.reteDeg - this.config.targetReteDeg + 540) % 360) - 180);
    return diff <= 8;
  }

  public tryLockCalibration(isNight: boolean): boolean {
    if (this.state.phase === 'starlight') return true;
    if (!this.isAlidadeAligned() || !this.isReteAligned()) {
      this.audio.play('error_thud');
      this.onToast(
        `Align Alidade to ${this.config.targetAltitudeDeg}° and Rete to ${this.config.targetReteDeg}° first!`,
      );
      return false;
    }
    this.state.calibrationLocked = true;
    this.state.lockedBeforeSunset = !isNight;
    this.state.phase = 'starlight';
    this.audio.play('light_chime');
    this.onToast(
      !isNight
        ? 'Golden Hour Calibration Locked! Switching to Nighttime Starlight Chart.'
        : 'Astrolabe Calibrated! Now chart the navigation stars.',
    );
    this.onEnterStarlight();
    return true;
  }

  public switchToStarlightAtDusk(): void {
    if (this.state.phase === 'calibrate' && !this.state.calibrationLocked) {
      // Allow player to either finish calibration or jump to starlight seamlessly
      this.onToast('Dusk has fallen! Finish calibrating or click "Starlight Chart" to navigate by stars.');
    }
  }

  public forceStarlightMode(): void {
    if (this.state.phase === 'calibrate') {
      this.state.phase = 'starlight';
      this.audio.play('parchment_flip');
      this.onEnterStarlight();
    }
  }

  public update(dt: number): void {
    this.time += dt;
  }

  public handleKey(key: string, isNight: boolean): void {
    if (this.state.phase === 'calibrate') {
      if (key === 'ArrowLeft') this.nudgeDial(-2);
      else if (key === 'ArrowRight') this.nudgeDial(2);
      else if (key === 'ArrowUp' || key === 'ArrowDown' || key === 'Tab') {
        this.setActiveDial(this.state.activeDial === 'alidade' ? 'rete' : 'alidade');
      } else if (key === 'Enter' || key === ' ') {
        this.tryLockCalibration(isNight);
      }
    } else if (this.state.phase === 'starlight' && !this.state.completed) {
      if (key === 'Enter' || key === ' ') {
        this.lockNextStar();
      }
    }
  }

  public lockNextStar(): void {
    if (this.state.completed) return;
    const star = this.config.stars[this.state.lockedStars];
    if (!star) return;
    this.state.lockedStars += 1;
    this.audio.play('light_chime', { rate: 0.95 + this.state.lockedStars * 0.12 });
    this.onToast(`Locked ${star.name} (${star.constellation}): ${star.fact}`);
    if (this.state.lockedStars >= this.config.stars.length) {
      this.state.completed = true;
      this.audio.play('puzzle_solve');
      const bonus = this.state.lockedBeforeSunset ? 350 : 220;
      this.onComplete(bonus);
    }
  }

  public onPointerDown(px: number, py: number): void {
    const dx = px - this.center.x;
    const dy = py - this.center.y;
    const dist = Math.hypot(dx, dy);

    if (this.state.phase === 'calibrate') {
      if (dist <= this.center.r * 1.12) {
        this.dragging = true;
        this.lastDragAngle = Math.atan2(dy, dx);
        // Inner half = alidade, outer ring = rete
        this.state.activeDial = dist < this.center.r * 0.56 ? 'alidade' : 'rete';
        this.audio.play('brass_click', { volume: 0.4 });
      }
    } else if (this.state.phase === 'starlight' && !this.state.completed) {
      const target = this.config.stars[this.state.lockedStars];
      if (!target) return;
      const sx = this.center.x + target.x * this.center.r * 0.88;
      const sy = this.center.y + target.y * this.center.r * 0.88;
      if (Math.hypot(px - sx, py - sy) <= Math.max(36, this.center.r * 0.22)) {
        this.lockNextStar();
      }
    }
  }

  public onPointerMove(px: number, py: number): void {
    if (!this.dragging || this.state.phase !== 'calibrate') return;
    const dx = px - this.center.x;
    const dy = py - this.center.y;
    const angle = Math.atan2(dy, dx);
    let delta = angle - this.lastDragAngle;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    this.lastDragAngle = angle;

    const deltaDeg = (delta * 180) / Math.PI;
    if (this.state.activeDial === 'alidade') {
      this.state.alidadeDeg = Math.max(5, Math.min(85, this.state.alidadeDeg - deltaDeg));
    } else {
      this.state.reteDeg = ((this.state.reteDeg + deltaDeg) % 360 + 360) % 360;
    }
  }

  public onPointerUp(): void {
    this.dragging = false;
  }

  public render(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    assets: LoadedAssets,
    sundownRatio: number,
  ): void {
    const topSafe = Math.min(108, Math.max(78, height * 0.14));
    const botSafe = Math.min(118, Math.max(88, height * 0.16));
    const availH = Math.max(220, height - topSafe - botSafe);
    const padX = Math.max(16, Math.min(48, width * 0.04));
    const bw = width - padX * 2;

    const r = Math.min(availH * 0.43, bw * 0.34, 195);
    const cx = width * 0.5;
    const cy = topSafe + availH * 0.52;
    this.center = { x: cx, y: cy, r };

    ctx.save();

    // Soft cobalt frame backdrop behind astrolabe
    const panelW = Math.min(bw, r * 3.5);
    const panelH = availH;
    const panelX = cx - panelW * 0.5;
    const panelY = topSafe;

    const bgGrad = ctx.createLinearGradient(panelX, panelY, panelX, panelY + panelH);
    if (this.state.phase === 'starlight') {
      bgGrad.addColorStop(0, 'rgba(6, 15, 36, 0.94)');
      bgGrad.addColorStop(1, 'rgba(11, 26, 56, 0.96)');
    } else {
      bgGrad.addColorStop(0, 'rgba(11, 29, 58, 0.86)');
      bgGrad.addColorStop(1, 'rgba(20, 34, 62, 0.92)');
    }
    this.roundRect(ctx, panelX, panelY, panelW, panelH, 16);
    ctx.fillStyle = bgGrad;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#D4AF37';
    ctx.stroke();

    // Header label
    ctx.fillStyle = '#F3D27A';
    ctx.font = '700 13px SpaceMono, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(
      this.state.phase === 'calibrate'
        ? `BRASS ASTROLABE · LATITUDE ${this.config.cityLatitude}° N`
        : `STARLIGHT CHART · ${this.config.constellationName.toUpperCase()}`,
      panelX + 18,
      panelY + 24,
    );

    if (this.state.phase === 'calibrate') {
      this.renderCalibratePhase(ctx, cx, cy, r, assets, sundownRatio, panelX, panelY, panelW, panelH);
    } else {
      this.renderStarlightPhase(ctx, cx, cy, r, panelX, panelY, panelW, panelH);
    }

    ctx.restore();
  }

  private renderCalibratePhase(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    assets: LoadedAssets,
    sundownRatio: number,
    panelX: number,
    panelY: number,
    panelW: number,
    panelH: number,
  ): void {
    // Setting sun indicator arc on left side (if wide enough)
    if (panelW > r * 2.55) {
      const sunArcX = panelX + 56;
      const sunBotY = panelY + panelH - 36;
      const sunTopY = panelY + 56;
      const sunY = sunBotY - sundownRatio * (sunBotY - sunTopY);

      ctx.strokeStyle = 'rgba(243, 210, 122, 0.35)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(sunArcX, sunTopY);
      ctx.lineTo(sunArcX, sunBotY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Horizon line
      ctx.strokeStyle = '#E58C3A';
      ctx.beginPath();
      ctx.moveTo(sunArcX - 24, sunBotY);
      ctx.lineTo(sunArcX + 24, sunBotY);
      ctx.stroke();

      // Sun orb
      const sg = ctx.createRadialGradient(sunArcX, sunY, 3, sunArcX, sunY, 22);
      sg.addColorStop(0, '#FFF5C2');
      sg.addColorStop(0.5, '#F2A93B');
      sg.addColorStop(1, 'rgba(229, 107, 58, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sunArcX, sunY, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#F3D27A';
      ctx.font = '700 10px SpaceMono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('HORIZON', sunArcX, sunBotY + 14);
    }

    // Draw ornate brass astrolabe mater sprite
    if (assets.astrolabeMater) {
      const drawSize = r * 2.45;
      // Circular mater center in 512x512 sprite is at y = 308.5px (60.25% from top)
      ctx.drawImage(assets.astrolabeMater, cx - drawSize * 0.5, cy - drawSize * 0.6025, drawSize, drawSize);
    } else {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = '#0B1D3A';
      ctx.fill();
      ctx.lineWidth = 10;
      ctx.strokeStyle = '#D4AF37';
      ctx.stroke();
    }

    // Target altitude ghost guide line
    const targetAltRad = (-this.config.targetAltitudeDeg * Math.PI) / 180;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(105, 226, 168, 0.5)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(-Math.cos(targetAltRad) * r * 0.84, -Math.sin(targetAltRad) * r * 0.84);
    ctx.lineTo(Math.cos(targetAltRad) * r * 0.84, Math.sin(targetAltRad) * r * 0.84);
    ctx.stroke();
    ctx.setLineDash([]);

    // Target Rete marker on rim
    const targetReteRad = ((this.config.targetReteDeg - 90) * Math.PI) / 180;
    ctx.fillStyle = '#69E2A8';
    ctx.beginPath();
    ctx.arc(Math.cos(targetReteRad) * r * 0.88, Math.sin(targetReteRad) * r * 0.88, 6, 0, Math.PI * 2);
    ctx.fill();

    // Rotating Golden Rete (pierced ecliptic star wheel)
    ctx.save();
    ctx.rotate((this.state.reteDeg * Math.PI) / 180);
    const reteAligned = this.isReteAligned();
    ctx.strokeStyle = reteAligned ? '#69E2A8' : '#F3D27A';
    ctx.lineWidth = this.state.activeDial === 'rete' ? 3.2 : 2;
    // Eccentric ecliptic ring
    ctx.beginPath();
    ctx.arc(0, -r * 0.14, r * 0.54, 0, Math.PI * 2);
    ctx.stroke();
    // Cardinal ornate star pointers
    for (let i = 0; i < 6; i++) {
      const pa = (i * Math.PI) / 3;
      const px = Math.cos(pa) * r * 0.72;
      const py = Math.sin(pa) * r * 0.72;
      ctx.beginPath();
      ctx.moveTo(Math.cos(pa) * r * 0.44, Math.sin(pa) * r * 0.44);
      ctx.lineTo(px, py);
      ctx.stroke();
      ctx.fillStyle = i === 0 ? '#FFF4C2' : '#D4AF37';
      ctx.beginPath();
      ctx.arc(px, py, i === 0 ? 5.5 : 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    // Primary north pointer triangle at top (0 deg on rete)
    ctx.fillStyle = reteAligned ? '#69E2A8' : '#FFF2B2';
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.88);
    ctx.lineTo(-7, -r * 0.74);
    ctx.lineTo(7, -r * 0.74);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Rotating Brass Alidade Sighting Rule
    ctx.save();
    const alidadeRad = (-this.state.alidadeDeg * Math.PI) / 180;
    ctx.rotate(alidadeRad);
    const aliAligned = this.isAlidadeAligned();
    ctx.fillStyle = aliAligned ? 'rgba(105, 226, 168, 0.92)' : 'rgba(243, 210, 122, 0.92)';
    ctx.strokeStyle = '#3B2B08';
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(-r * 0.84, 0);
    ctx.lineTo(-r * 0.72, -7);
    ctx.lineTo(r * 0.72, -7);
    ctx.lineTo(r * 0.84, 0);
    ctx.lineTo(r * 0.72, 7);
    ctx.lineTo(-r * 0.72, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Center brass pin
    ctx.fillStyle = '#FFF3C4';
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();

    // Right-side digital degree readout
    const aliOk = this.isAlidadeAligned();
    const reteOk = this.isReteAligned();
    ctx.textAlign = 'right';
    ctx.font = '700 13px SpaceMono, monospace';
    ctx.fillStyle = aliOk ? '#69E2A8' : '#F3D27A';
    ctx.fillText(
      `ALIDADE: ${Math.round(this.state.alidadeDeg)}° / ${this.config.targetAltitudeDeg}°`,
      panelX + panelW - 18,
      panelY + 24,
    );
    ctx.fillStyle = reteOk ? '#69E2A8' : '#E6D5AE';
    ctx.fillText(
      `RETE: ${Math.round(this.state.reteDeg)}° / ${this.config.targetReteDeg}°`,
      panelX + panelW - 18,
      panelY + 44,
    );
  }

  private renderStarlightPhase(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    panelX: number,
    panelY: number,
    panelW: number,
    _panelH: number,
  ): void {
    // Celestial dome circle
    const domeGrad = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r * 1.05);
    domeGrad.addColorStop(0, '#132E5C');
    domeGrad.addColorStop(0.7, '#0A1A38');
    domeGrad.addColorStop(1, '#050D1E');

    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.02, 0, Math.PI * 2);
    ctx.fillStyle = domeGrad;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#D4AF37';
    ctx.stroke();

    // Altitude coordinate rings
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.22)';
    ctx.lineWidth = 1;
    [0.33, 0.66, 0.92].forEach((f) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r * f, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.moveTo(cx - r, cy);
    ctx.lineTo(cx + r, cy);
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx, cy + r);
    ctx.stroke();

    // Cardinal directions
    ctx.fillStyle = '#F3D27A';
    ctx.font = '700 11px SpaceMono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('N', cx, cy - r + 14);
    ctx.fillText('S', cx, cy + r - 6);
    ctx.fillText('E', cx + r - 10, cy + 4);
    ctx.fillText('W', cx - r + 10, cy + 4);

    // Twinkling background stars
    this.bgStars.forEach((st) => {
      const alpha = 0.35 + 0.45 * Math.sin(this.time * 2.4 + st.p);
      ctx.fillStyle = `rgba(235, 242, 255, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(cx + st.x * r * 0.95, cy + st.y * r * 0.95, st.s, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw locked constellation golden lines
    if (this.state.lockedStars >= 2) {
      ctx.strokeStyle = 'rgba(243, 210, 122, 0.85)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i < this.state.lockedStars; i++) {
        const s = this.config.stars[i];
        const sx = cx + s.x * r * 0.88;
        const sy = cy + s.y * r * 0.88;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      if (this.state.lockedStars === this.config.stars.length) {
        const s0 = this.config.stars[0];
        ctx.lineTo(cx + s0.x * r * 0.88, cy + s0.y * r * 0.88);
      }
      ctx.stroke();
    }

    // Target navigation stars
    this.config.stars.forEach((star, idx) => {
      const sx = cx + star.x * r * 0.88;
      const sy = cy + star.y * r * 0.88;
      const isLocked = idx < this.state.lockedStars;
      const isNext = idx === this.state.lockedStars && !this.state.completed;

      if (isNext) {
        const pulse = 18 + Math.sin(this.time * 5.2) * 5;
        ctx.strokeStyle = '#F3D27A';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sx, sy, pulse, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Star glow
      const glow = ctx.createRadialGradient(sx, sy, 2, sx, sy, isLocked ? 20 : 14);
      glow.addColorStop(0, isLocked ? '#FFFFFF' : '#FFF4C2');
      glow.addColorStop(0.45, isLocked ? 'rgba(105, 226, 168, 0.8)' : 'rgba(243, 210, 122, 0.7)');
      glow.addColorStop(1, 'rgba(243, 210, 122, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sx, sy, isLocked ? 20 : 14, 0, Math.PI * 2);
      ctx.fill();

      // Star core
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Label
      ctx.fillStyle = isLocked ? '#69E2A8' : isNext ? '#FFF8D6' : 'rgba(230, 213, 174, 0.72)';
      ctx.font = '700 12px Spectral, serif';
      ctx.textAlign = 'center';
      ctx.fillText(isNext ? `TAP: ${star.name}` : star.name, sx, sy - 16);
    });

    // Progress readout top right
    ctx.textAlign = 'right';
    ctx.fillStyle = '#69E2A8';
    ctx.font = '700 13px SpaceMono, monospace';
    ctx.fillText(
      `STARS LOCKED: ${this.state.lockedStars}/${this.config.stars.length}`,
      panelX + panelW - 18,
      panelY + 24,
    );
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
