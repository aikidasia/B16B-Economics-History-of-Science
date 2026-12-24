interface DustMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vRot: number;
  life: number;
  maxLife: number;
}

export class StudioCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private hudScaleCanvas: HTMLCanvasElement | null = null;
  private hudScaleCtx: CanvasRenderingContext2D | null = null;

  private bgImage: HTMLImageElement;
  private bgReady = false;

  private width = 1280;
  private height = 720;
  private dpr = 1;
  private time = 0;

  // Balance scale spring-damper state
  private safety = 50;
  private quality = 50;
  private beamAngle = 0; // radians: negative = left heavy (safety), positive = right heavy (quality)
  private beamVel = 0;
  private harmonyGlow = 0;
  private showHeroScale = true;

  private motes: DustMote[] = [];
  private confetti: ConfettiParticle[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not acquire 2D canvas context');
    this.ctx = ctx;

    this.bgImage = new Image();
    this.bgImage.onload = () => {
      this.bgReady = true;
    };
    this.bgImage.src = 'assets/backgrounds/studio_bg.png';

    this.initMotes();
    this.resize();
  }

  public attachHudScaleCanvas(el: HTMLCanvasElement | null): void {
    this.hudScaleCanvas = el;
    this.hudScaleCtx = el ? el.getContext('2d') : null;
  }

  public setMetrics(safety: number, quality: number, showHeroScale: boolean): void {
    this.safety = Math.max(0, Math.min(100, safety));
    this.quality = Math.max(0, Math.min(100, quality));
    this.showHeroScale = showHeroScale;
  }

  public triggerConfetti(burstCount = 54): void {
    const colors = ['#E8A838', '#4F8A7B', '#DF6E51', '#F7D070', '#FAF3E6', '#74B49B'];
    const cx = this.width * 0.5;
    const cy = this.height * 0.36;
    for (let i = 0; i < burstCount; i++) {
      const angle = (Math.PI * 2 * i) / burstCount + (Math.random() - 0.5) * 0.4;
      const speed = 110 + Math.random() * 260;
      this.confetti.push({
        x: cx + (Math.random() - 0.5) * 80,
        y: cy + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 130,
        size: 5 + Math.random() * 6,
        color: colors[i % colors.length],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 8,
        life: 0,
        maxLife: 1.8 + Math.random() * 1.1,
      });
    }
  }

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, window.innerWidth);
    this.height = Math.max(320, window.innerHeight);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
  }

  private initMotes(): void {
    this.motes = [];
    for (let i = 0; i < 24; i++) {
      this.motes.push({
        x: Math.random(),
        y: Math.random(),
        r: 1.8 + Math.random() * 2.8,
        vx: -0.004 - Math.random() * 0.008,
        vy: -0.003 + Math.random() * 0.006,
        alpha: 0.16 + Math.random() * 0.28,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  public step(dt: number): void {
    const safeDt = Math.min(0.05, Math.max(0.001, dt));
    this.time += safeDt;

    // Target tilt: difference between quality (right) and safety (left)
    const diff = (this.quality - this.safety) / 100;
    const idleSway = Math.sin(this.time * 1.4) * 0.016;
    const targetAngle = Math.max(-0.32, Math.min(0.32, diff * 0.45)) + idleSway;

    // Spring-damper physics
    const stiffness = 28;
    const damping = 5.4;
    const accel = (targetAngle - this.beamAngle) * stiffness - this.beamVel * damping;
    this.beamVel += accel * safeDt;
    this.beamAngle += this.beamVel * safeDt;

    const isBalancedHigh =
      Math.abs(this.safety - this.quality) <= 14 && this.safety >= 72 && this.quality >= 72;
    const targetGlow = isBalancedHigh ? 1 : 0;
    this.harmonyGlow += (targetGlow - this.harmonyGlow) * Math.min(1, safeDt * 4);

    // Update ambient motes
    for (const m of this.motes) {
      m.x += m.vx * safeDt;
      m.y += m.vy * safeDt;
      if (m.x < -0.04) m.x = 1.04;
      if (m.y < -0.04) m.y = 1.04;
      if (m.y > 1.04) m.y = -0.04;
    }

    // Update confetti
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const p = this.confetti[i];
      p.life += safeDt;
      if (p.life >= p.maxLife) {
        this.confetti.splice(i, 1);
        continue;
      }
      p.vy += 320 * safeDt;
      p.vx *= 0.99;
      p.x += p.vx * safeDt;
      p.y += p.vy * safeDt;
      p.rotation += p.vRot * safeDt;
    }
  }

  public render(): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Warm fallback fill
    ctx.fillStyle = '#F7EFE2';
    ctx.fillRect(0, 0, this.width, this.height);

    // Draw studio background with cover scaling
    if (this.bgReady) {
      const imgW = this.bgImage.naturalWidth || 2048;
      const imgH = this.bgImage.naturalHeight || 1024;
      const scale = Math.max(this.width / imgW, this.height / imgH);
      const dw = imgW * scale;
      const dh = imgH * scale;
      const dx = (this.width - dw) * 0.5;
      const dy = (this.height - dh) * 0.5;
      ctx.drawImage(this.bgImage, dx, dy, dw, dh);
    }

    // Soft sunlit cream wash so dialogue cards remain calm and legible
    const wash = ctx.createLinearGradient(0, 0, 0, this.height);
    wash.addColorStop(0, 'rgba(252, 246, 236, 0.34)');
    wash.addColorStop(0.55, 'rgba(250, 241, 226, 0.42)');
    wash.addColorStop(1, 'rgba(244, 232, 212, 0.52)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, this.width, this.height);

    // Ambient sunlit motes
    for (const m of this.motes) {
      const pulse = 0.65 + 0.35 * Math.sin(this.time * 1.8 + m.phase);
      ctx.fillStyle = `rgba(255, 243, 206, ${m.alpha * pulse})`;
      ctx.beginPath();
      ctx.arc(m.x * this.width, m.y * this.height, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Optional sculptural hero Balance Scale on title/victory screens
    if (this.showHeroScale) {
      const scaleSize = Math.min(this.width * 0.42, this.height * 0.32, 240);
      const cx = this.width * 0.5;
      const cy = this.height * 0.24;
      this.drawBalanceScale(ctx, cx, cy, scaleSize, true);
    }

    // Celebration confetti
    for (const p of this.confetti) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size * 0.5, -p.size * 0.32, p.size, p.size * 0.64);
      ctx.restore();
    }

    ctx.restore();

    // Also render the crisp HUD fulcrum scale if mounted
    this.renderHudScale();
  }

  private renderHudScale(): void {
    if (!this.hudScaleCanvas || !this.hudScaleCtx) return;
    const rect = this.hudScaleCanvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    const targetW = Math.round(rect.width * this.dpr);
    const targetH = Math.round(rect.height * this.dpr);
    if (this.hudScaleCanvas.width !== targetW || this.hudScaleCanvas.height !== targetH) {
      this.hudScaleCanvas.width = targetW;
      this.hudScaleCanvas.height = targetH;
    }

    const ctx = this.hudScaleCtx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);
    ctx.clearRect(0, 0, rect.width, rect.height);
    this.drawBalanceScale(
      ctx,
      rect.width * 0.5,
      rect.height * 0.54,
      Math.min(rect.width * 0.88, rect.height * 1.45),
      false,
    );
    ctx.restore();
  }

  private drawBalanceScale(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    size: number,
    isHero: boolean,
  ): void {
    const beamHalf = size * 0.42;
    const pillarH = size * 0.38;
    const baseY = cy + pillarH * 0.65;
    const pivotY = cy - pillarH * 0.25;

    ctx.save();

    // Golden harmony glow when both gauges are high and balanced
    if (this.harmonyGlow > 0.04) {
      const glowR = size * (isHero ? 0.55 : 0.48);
      const grad = ctx.createRadialGradient(cx, pivotY, 4, cx, pivotY, glowR);
      grad.addColorStop(0, `rgba(242, 186, 72, ${0.38 * this.harmonyGlow})`);
      grad.addColorStop(1, 'rgba(242, 186, 72, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, pivotY, glowR, 0, Math.PI * 2);
      ctx.fill();
    }

    // Walnut wood base
    const baseW = size * 0.34;
    const baseH = Math.max(7, size * 0.085);
    ctx.fillStyle = '#6B442A';
    ctx.strokeStyle = '#3D2719';
    ctx.lineWidth = isHero ? 2 : 1.5;
    this.roundRect(ctx, cx - baseW * 0.5, baseY - baseH * 0.5, baseW, baseH, baseH * 0.4);
    ctx.fill();
    ctx.stroke();

    // Central brass pillar
    const pillarW = Math.max(5, size * 0.055);
    const pillarGrad = ctx.createLinearGradient(cx - pillarW, pivotY, cx + pillarW, pivotY);
    pillarGrad.addColorStop(0, '#C58F32');
    pillarGrad.addColorStop(0.5, '#F6D47A');
    pillarGrad.addColorStop(1, '#B37A24');
    ctx.fillStyle = pillarGrad;
    ctx.fillRect(cx - pillarW * 0.5, pivotY, pillarW, baseY - pivotY - baseH * 0.45);
    ctx.strokeRect(cx - pillarW * 0.5, pivotY, pillarW, baseY - pivotY - baseH * 0.45);

    // Tilting beam endpoints
    const cos = Math.cos(this.beamAngle);
    const sin = Math.sin(this.beamAngle);
    const lx = cx - beamHalf * cos;
    const ly = pivotY - beamHalf * sin;
    const rx = cx + beamHalf * cos;
    const ry = pivotY + beamHalf * sin;

    // Beam bar
    ctx.strokeStyle = '#3D2719';
    ctx.lineWidth = isHero ? 7 : 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(rx, ry);
    ctx.stroke();

    ctx.strokeStyle = '#E8B347';
    ctx.lineWidth = isHero ? 4 : 3;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(rx, ry);
    ctx.stroke();

    // Hanging pans
    const drop = size * 0.24;
    const panW = size * 0.24;
    this.drawPan(ctx, lx, ly, drop, panW, '#4F8A7B', isHero); // Left: Psychological Safety (Sage Teal)
    this.drawPan(ctx, rx, ry, drop, panW, '#DF8B36', isHero); // Right: Project Quality (Amber Gold)

    // Fulcrum pivot star jewel
    const jewelR = Math.max(6, size * 0.068);
    ctx.fillStyle = this.harmonyGlow > 0.35 ? '#FFE082' : '#F4C152';
    ctx.strokeStyle = '#3D2719';
    ctx.lineWidth = isHero ? 2 : 1.5;
    ctx.beginPath();
    ctx.arc(cx, pivotY, jewelR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  private drawPan(
    ctx: CanvasRenderingContext2D,
    ax: number,
    ay: number,
    drop: number,
    panW: number,
    accent: string,
    isHero: boolean,
  ): void {
    const py = ay + drop;
    ctx.strokeStyle = 'rgba(61, 39, 25, 0.72)';
    ctx.lineWidth = isHero ? 1.5 : 1.1;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(ax - panW * 0.42, py);
    ctx.moveTo(ax, ay);
    ctx.lineTo(ax + panW * 0.42, py);
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.strokeStyle = '#3D2719';
    ctx.lineWidth = isHero ? 1.8 : 1.3;
    ctx.beginPath();
    ctx.arc(ax, py, panW * 0.45, 0, Math.PI, false);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
  ): void {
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
