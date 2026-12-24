import type { QuarterConfig, TradeEvaluation } from './types';

export interface FloatingPopup {
  x: number;
  y: number;
  text: string;
  color: string;
  age: number;
  maxAge: number;
}

export interface CargoShip {
  id: number;
  /** 'AtoB' carries laptops right; 'BtoA' carries coffee left */
  direction: 'AtoB' | 'BtoA';
  /** 0..1 progress along route */
  progress: number;
  speed: number;
  laneOffset: number;
  stalled: boolean;
  stampAge: number; // >= 0 when red tariff stamp has slapped onto this ship
  stampText: string;
  stampAngle: number;
}

export interface CloudPuff {
  x: number; // 0..1 normalized
  y: number; // 0..0.35 normalized
  scale: number;
  speed: number;
}

export interface Seagull {
  x: number;
  y: number;
  vx: number;
  phase: number;
  scale: number;
}

export class HarborCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;

  private imgTechhaven: HTMLImageElement | null = null;
  private imgBeanbay: HTMLImageElement | null = null;
  private imgShipLaptops: HTMLImageElement | null = null;
  private imgShipCoffee: HTMLImageElement | null = null;

  private time = 0;
  private shakeTime = 0;
  private shakeIntensity = 0;
  private ships: CargoShip[] = [];
  private popups: FloatingPopup[] = [];
  private clouds: CloudPuff[] = [];
  private gulls: Seagull[] = [];
  private nextShipId = 1;
  private spawnTimer = 0;

  /** Visible harbor vertical band (pixels from top & bottom reserved for HUD/deck) */
  private topInset = 64;
  private bottomInset = 240;

  public onShipmentDelivered: ((direction: 'AtoB' | 'BtoA') => void) | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not acquire 2D context for harbor canvas');
    this.ctx = ctx;

    // Seed gentle clouds and seagulls
    for (let i = 0; i < 5; i++) {
      this.clouds.push({
        x: (i * 0.23 + 0.08) % 1,
        y: 0.06 + (i % 3) * 0.055,
        scale: 0.75 + (i % 3) * 0.22,
        speed: 0.008 + (i % 2) * 0.004,
      });
    }
    for (let i = 0; i < 4; i++) {
      this.gulls.push({
        x: 0.2 + i * 0.2,
        y: 0.18 + (i % 2) * 0.09,
        vx: (i % 2 === 0 ? 1 : -1) * (0.025 + i * 0.005),
        phase: i * 1.4,
        scale: 0.75 + (i % 2) * 0.2,
      });
    }

    this.loadSprites();
    this.seedInitialShips();
  }

  private loadSprites(): void {
    const load = (src: string, assign: (img: HTMLImageElement) => void) => {
      const img = new Image();
      img.onload = () => assign(img);
      img.src = src;
    };
    load('assets/sprites/island_techhaven.png', (img) => (this.imgTechhaven = img));
    load('assets/sprites/island_beanbay.png', (img) => (this.imgBeanbay = img));
    load('assets/sprites/ship_laptops.png', (img) => (this.imgShipLaptops = img));
    load('assets/sprites/ship_coffee.png', (img) => (this.imgShipCoffee = img));
  }

  public setInsets(topPx: number, bottomPx: number): void {
    this.topInset = topPx;
    this.bottomInset = bottomPx;
  }

  public resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(320, rect.width || window.innerWidth);
    this.height = Math.max(240, rect.height || window.innerHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
  }

  public seedInitialShips(): void {
    this.ships = [
      {
        id: this.nextShipId++,
        direction: 'AtoB',
        progress: 0.28,
        speed: 0.145,
        laneOffset: -22,
        stalled: false,
        stampAge: -1,
        stampText: 'TARIFF HIT!',
        stampAngle: -0.18,
      },
      {
        id: this.nextShipId++,
        direction: 'BtoA',
        progress: 0.34,
        speed: 0.145,
        laneOffset: 24,
        stalled: false,
        stampAge: -1,
        stampText: 'TARIFF HIT!',
        stampAngle: 0.16,
      },
    ];
  }

  public triggerTariffStamp(label = 'TARIFF HIT!'): void {
    this.shakeTime = 0.42;
    this.shakeIntensity = 7;

    if (this.ships.length === 0) {
      this.seedInitialShips();
    }
    for (const s of this.ships) {
      s.stalled = true;
      s.stampAge = 0;
      s.stampText = label;
      s.stampAngle = s.direction === 'AtoB' ? -0.17 : 0.15;
    }
  }

  public clearTariffStamps(): void {
    for (const s of this.ships) {
      s.stalled = false;
      s.stampAge = -1;
    }
  }

  public addPopup(normX: number, normY: number, text: string, color: string): void {
    this.popups.push({
      x: normX,
      y: normY,
      text,
      color,
      age: 0,
      maxAge: 1.7,
    });
  }

  public update(
    dt: number,
    isTitleDemo: boolean,
    evaluation: TradeEvaluation | null
  ): void {
    this.time += dt;
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
    }

    // Clouds & gulls always drift gently
    for (const c of this.clouds) {
      c.x = (c.x + c.speed * dt) % 1.25;
    }
    for (const g of this.gulls) {
      g.x += g.vx * dt;
      g.phase += dt * 5.2;
      if (g.x > 1.1) g.x = -0.1;
      if (g.x < -0.1) g.x = 1.1;
    }

    // Floating popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].age += dt;
      if (this.popups[i].age >= this.popups[i].maxAge) {
        this.popups.splice(i, 1);
      }
    }

    const activeTrade = isTitleDemo || Boolean(evaluation?.canShip);
    const isBlockedByTariff =
      !isTitleDemo &&
      evaluation !== null &&
      (evaluation.status === 'tariff_blocked' ||
        (evaluation.tariff > 0 && !evaluation.canShip && evaluation.status !== 'no_specialization'));

    if (activeTrade) {
      this.spawnTimer += dt;
      if (this.ships.length < 2 && this.spawnTimer > 1.6) {
        this.spawnTimer = 0;
        const hasAtoB = this.ships.some((s) => s.direction === 'AtoB');
        const dir: 'AtoB' | 'BtoA' = hasAtoB ? 'BtoA' : 'AtoB';
        this.ships.push({
          id: this.nextShipId++,
          direction: dir,
          progress: 0.02,
          speed: 0.155,
          laneOffset: dir === 'AtoB' ? -22 : 24,
          stalled: false,
          stampAge: -1,
          stampText: 'TARIFF HIT!',
          stampAngle: dir === 'AtoB' ? -0.17 : 0.15,
        });
      }

      for (const s of this.ships) {
        s.stalled = false;
        s.stampAge = -1;
        s.progress += s.speed * dt;
        if (s.progress >= 1.0) {
          s.progress = 0.02;
          if (!isTitleDemo && evaluation) {
            if (s.direction === 'AtoB') {
              this.addPopup(
                0.81,
                0.38,
                `+${evaluation.islandB.gainLaptops > 0 ? evaluation.islandB.gainLaptops : 1} 💻`,
                '#176b7c'
              );
            } else {
              this.addPopup(
                0.19,
                0.38,
                `+${evaluation.islandA.gainCoffee > 0 ? evaluation.islandA.gainCoffee : 1} ☕`,
                '#b84c24'
              );
            }
            this.onShipmentDelivered?.(s.direction);
          }
        }
      }
    } else {
      // Stalled ships bob nervously in place; advance stamp slam animation
      for (const s of this.ships) {
        s.stalled = true;
        if (isBlockedByTariff) {
          if (s.stampAge < 0) s.stampAge = 0;
          s.stampAge += dt;
        } else {
          // If merely unspecialized or unfair without tariff, show gentle "HALTED" only if already in water
          if (s.stampAge >= 0) {
            s.stampAge += dt;
          }
        }
      }
    }
  }

  public render(
    quarter: QuarterConfig,
    evaluation: TradeEvaluation | null,
    isTitleDemo: boolean
  ): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Subtle screen shake when a tariff stamp slams down
    if (this.shakeTime > 0) {
      const mag = this.shakeIntensity * (this.shakeTime / 0.42);
      const sx = (Math.random() - 0.5) * 2 * mag;
      const sy = (Math.random() - 0.5) * 2 * mag;
      ctx.translate(sx, sy);
    }

    // 1. Warm sunlit coastal sky & turquoise ocean gradient
    const skyH = Math.max(this.topInset + 24, h * 0.22);
    const skyGrad = ctx.createLinearGradient(0, 0, 0, skyH);
    skyGrad.addColorStop(0, '#f7e5c3');
    skyGrad.addColorStop(0.65, '#fcefd6');
    skyGrad.addColorStop(1, '#d7f0ee');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, skyH);

    const seaGrad = ctx.createLinearGradient(0, skyH - 8, 0, h);
    seaGrad.addColorStop(0, '#58b7bc');
    seaGrad.addColorStop(0.35, '#3b9ea6');
    seaGrad.addColorStop(1, '#226f7c');
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, skyH - 8, w, h - skyH + 8);

    // Horizon line accent
    ctx.strokeStyle = 'rgba(255, 248, 228, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, skyH - 6);
    ctx.lineTo(w, skyH - 6);
    ctx.stroke();

    // 2. Soft sunlit clouds
    for (const c of this.clouds) {
      const cx = (c.x - 0.1) * w;
      const cy = c.y * h * 0.7 + this.topInset * 0.35;
      this.drawCloud(ctx, cx, cy, 34 * c.scale);
    }

    // 3. Subtle nautical compass rose watermark in center ocean
    const harborTop = this.topInset;
    const harborBottom = Math.max(harborTop + 140, h - this.bottomInset);
    const harborMidY = (harborTop + harborBottom) * 0.52;
    const harborSpanH = harborBottom - harborTop;

    this.drawCompassWatermark(ctx, w * 0.5, harborMidY, Math.min(w * 0.14, harborSpanH * 0.36));

    // 4. Animated wave sparkles
    this.drawWaveCrests(ctx, w, skyH + 14, harborBottom + 40);

    // 5. Compute island positions inside visible harbor band
    const isNarrow = w < 640;
    const islandSizeW = Math.min(w * (isNarrow ? 0.34 : 0.25), harborSpanH * 1.05, 310);
    const islandAX = isNarrow ? w * 0.18 : w * 0.165;
    const islandBX = isNarrow ? w * 0.82 : w * 0.835;
    const islandY = harborMidY + Math.min(18, harborSpanH * 0.04);

    // 6. Dashed nautical trade route arcs between piers
    const dockAX = islandAX + islandSizeW * 0.36;
    const dockBX = islandBX - islandSizeW * 0.36;
    const activeTrade = isTitleDemo || Boolean(evaluation?.canShip);

    this.drawTradeArcs(ctx, dockAX, dockBX, islandY, activeTrade, evaluation);

    // 7. Draw Islands (Techhaven on left, Beanbay on right)
    this.drawIsland(
      ctx,
      this.imgTechhaven,
      islandAX,
      islandY,
      islandSizeW,
      quarter.islandA.name,
      isTitleDemo ? 'Laptops & Coffee' : `Max ${quarter.islandA.maxLaptops}💻 / ${quarter.islandA.maxCoffee}☕`,
      '#1f7a8c',
      true
    );

    this.drawIsland(
      ctx,
      this.imgBeanbay,
      islandBX,
      islandY + 8,
      islandSizeW,
      quarter.islandB.name,
      isTitleDemo ? 'Coffee Terraces' : `Max ${quarter.islandB.maxLaptops}💻 / ${quarter.islandB.maxCoffee}☕`,
      '#c85a32',
      false
    );

    // 8. Draw Cargo Ships & Red Tariff Stamps
    const shipW = Math.max(58, Math.min(114, (dockBX - dockAX) * 0.24));
    for (const ship of this.ships) {
      const t = ship.direction === 'AtoB' ? ship.progress : 1 - ship.progress;
      const sx = dockAX + (dockBX - dockAX) * t;
      const arcLift = Math.sin(ship.progress * Math.PI) * (ship.direction === 'AtoB' ? -14 : 14);
      const bob = Math.sin(this.time * (ship.stalled ? 5.5 : 3.2) + ship.id * 2) * (ship.stalled ? 3.5 : 2.5);
      const sy = islandY + ship.laneOffset * (isNarrow ? 0.65 : 1) + arcLift + bob;

      this.drawShip(ctx, ship, sx, sy, shipW);
    }

    // 9. Seagulls gliding across the sky
    for (const g of this.gulls) {
      this.drawSeagull(ctx, g.x * w, g.y * skyH + this.topInset * 0.45, g.phase, g.scale);
    }

    // 10. Floating "+Laptops" / "+Coffee" delivery popups
    for (const p of this.popups) {
      const alpha = Math.max(0, 1 - p.age / p.maxAge);
      const py = harborTop + p.y * harborSpanH - p.age * 36;
      const px = p.x * w;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '700 18px "LilitaOne", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#fff9ec';
      ctx.strokeText(p.text, px, py);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, px, py);
      ctx.restore();
    }

    ctx.restore();
  }

  private drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 250, 238, 0.72)';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.55, 0, Math.PI * 2);
    ctx.arc(x + r * 0.48, y - r * 0.14, r * 0.65, 0, Math.PI * 2);
    ctx.arc(x + r * 1.05, y, r * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawSeagull(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    phase: number,
    scale: number
  ): void {
    const flap = Math.sin(phase) * 4 * scale;
    ctx.save();
    ctx.strokeStyle = '#2d4554';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 9 * scale, y + flap);
    ctx.quadraticCurveTo(x - 4 * scale, y - 4 * scale, x, y);
    ctx.quadraticCurveTo(x + 4 * scale, y - 4 * scale, x + 9 * scale, y + flap);
    ctx.stroke();
    ctx.restore();
  }

  private drawCompassWatermark(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number
  ): void {
    if (radius < 24) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(255, 248, 224, 0.16)';
    ctx.fillStyle = 'rgba(255, 248, 224, 0.12)';
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.78, 0, Math.PI * 2);
    ctx.stroke();

    // 4-point nautical star
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 2);
      ctx.beginPath();
      ctx.moveTo(0, -radius * 0.92);
      ctx.lineTo(radius * 0.14, -radius * 0.14);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  private drawWaveCrests(
    ctx: CanvasRenderingContext2D,
    w: number,
    topY: number,
    bottomY: number
  ): void {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 250, 236, 0.25)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';

    const rows = 7;
    const span = Math.max(80, bottomY - topY);
    for (let r = 0; r < rows; r++) {
      const y = topY + (span * (r + 0.5)) / rows;
      const offset = ((this.time * (14 + (r % 3) * 6)) + r * 95) % 160;
      for (let x = -160 + offset; x < w + 80; x += 160) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 14, y - 4, x + 28, y);
        ctx.quadraticCurveTo(x + 42, y + 4, x + 56, y);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  private drawTradeArcs(
    ctx: CanvasRenderingContext2D,
    x1: number,
    x2: number,
    y: number,
    activeTrade: boolean,
    evaluation: TradeEvaluation | null
  ): void {
    if (x2 <= x1 + 20) return;
    ctx.save();
    const isTariffBlocked = evaluation?.status === 'tariff_blocked';
    ctx.strokeStyle = activeTrade
      ? 'rgba(255, 240, 190, 0.75)'
      : isTariffBlocked
      ? 'rgba(220, 48, 48, 0.6)'
      : 'rgba(255, 248, 228, 0.32)';
    ctx.lineWidth = activeTrade ? 3 : 2;
    ctx.setLineDash([8, 8]);
    ctx.lineDashOffset = activeTrade ? -this.time * 28 : 0;

    // Upper lane (Laptops A -> B)
    ctx.beginPath();
    ctx.moveTo(x1, y - 16);
    ctx.quadraticCurveTo((x1 + x2) * 0.5, y - 52, x2, y - 16);
    ctx.stroke();

    // Lower lane (Coffee B -> A)
    ctx.lineDashOffset = activeTrade ? this.time * 28 : 0;
    ctx.beginPath();
    ctx.moveTo(x1, y + 20);
    ctx.quadraticCurveTo((x1 + x2) * 0.5, y + 56, x2, y + 20);
    ctx.stroke();

    ctx.restore();
  }

  private drawIsland(
    ctx: CanvasRenderingContext2D,
    img: HTMLImageElement | null,
    cx: number,
    cy: number,
    targetW: number,
    name: string,
    sub: string,
    badgeColor: string,
    isTechhaven: boolean
  ): void {
    const floatY = Math.sin(this.time * 1.4 + (isTechhaven ? 0 : 2.1)) * 2.5;
    const drawY = cy + floatY;

    // Soft coastal water ripple ring beneath island
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 250, 232, 0.35)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(
      cx,
      drawY + targetW * 0.24,
      targetW * 0.52 + Math.sin(this.time * 2) * 3,
      targetW * 0.17,
      0,
      0,
      Math.PI * 2
    );
    ctx.stroke();

    if (img && img.complete && img.naturalWidth > 0) {
      // Crop tightly around the known island body so both islands align cleanly in scale
      const aspect = img.naturalHeight / img.naturalWidth;
      const drawW = targetW;
      const drawH = drawW * aspect;
      // Techhaven sits in lower half of its 512x512 canvas; Beanbay fills 512x256
      const yOffset = isTechhaven ? -drawH * 0.64 : -drawH * 0.52;
      ctx.drawImage(img, cx - drawW * 0.5, drawY + yOffset, drawW, drawH);
    } else {
      // Warm fallback silhouette while image loads
      ctx.fillStyle = isTechhaven ? '#d9c39e' : '#73a95e';
      ctx.beginPath();
      ctx.ellipse(cx, drawY, targetW * 0.45, targetW * 0.25, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp diegetic nameplate banner below island
    const plateY = drawY + targetW * 0.31;
    ctx.font = '700 15px "LilitaOne", sans-serif';
    const nameW = ctx.measureText(name).width;
    ctx.font = '700 11px "VarelaRound", sans-serif';
    const subW = ctx.measureText(sub).width;
    const plateW = Math.max(nameW, subW) + 26;
    const plateH = 38;

    ctx.fillStyle = 'rgba(255, 248, 231, 0.94)';
    ctx.strokeStyle = badgeColor;
    ctx.lineWidth = 2.2;
    this.roundRect(ctx, cx - plateW * 0.5, plateY - plateH * 0.5, plateW, plateH, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = badgeColor;
    ctx.font = '700 15px "LilitaOne", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(name, cx, plateY - 7);

    ctx.fillStyle = '#4a3a2a';
    ctx.font = '700 11px "VarelaRound", sans-serif';
    ctx.fillText(sub, cx, plateY + 9);

    ctx.restore();
  }

  private drawShip(
    ctx: CanvasRenderingContext2D,
    ship: CargoShip,
    x: number,
    y: number,
    shipW: number
  ): void {
    const img = ship.direction === 'AtoB' ? this.imgShipLaptops : this.imgShipCoffee;
    const shipH = shipW * 0.55;

    ctx.save();
    ctx.translate(x, y);

    // Animated foam wake behind moving ship
    if (!ship.stalled) {
      const wakeDir = ship.direction === 'AtoB' ? -1 : 1;
      ctx.strokeStyle = 'rgba(255, 252, 240, 0.58)';
      ctx.lineWidth = 2.2;
      for (let i = 0; i < 3; i++) {
        const d = ((this.time * 24 + i * 14) % 38) + 12;
        ctx.globalAlpha = Math.max(0, 1 - d / 50);
        ctx.beginPath();
        ctx.moveTo(wakeDir * (shipW * 0.36 + d), shipH * 0.28);
        ctx.lineTo(wakeDir * (shipW * 0.36 + d + 10), shipH * 0.28 + (i - 1) * 4);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // Gentle tilt
    const tilt = ship.stalled
      ? Math.sin(this.time * 6 + ship.id) * 0.045
      : Math.sin(this.time * 3 + ship.id) * 0.025;
    ctx.rotate(tilt);

    if (img && img.complete && img.naturalWidth > 0) {
      const drawW = shipW * 1.45;
      const drawH = drawW * (img.naturalHeight / img.naturalWidth);
      ctx.drawImage(img, -drawW * 0.5, -drawH * 0.68, drawW, drawH);
    } else {
      ctx.fillStyle = ship.direction === 'AtoB' ? '#1f7a8c' : '#c85a32';
      ctx.fillRect(-shipW * 0.4, -shipH * 0.3, shipW * 0.8, shipH * 0.5);
    }

    // OFFICIAL RED RUBBER WARNING STAMP slapped onto stalled cargo ship!
    if (ship.stalled && ship.stampAge >= 0) {
      ctx.rotate(-tilt); // keep stamp at crisp deliberate angle
      ctx.rotate(ship.stampAngle);

      // Punchy spring slam-down scale (overshoots from 2.4 -> 0.94 -> 1.0)
      const t = Math.min(1, ship.stampAge / 0.16);
      const stampScale =
        t < 0.7 ? 2.2 - (t / 0.7) * 1.28 : 0.92 + ((t - 0.7) / 0.3) * 0.08;

      ctx.scale(stampScale, stampScale);

      const boxW = Math.max(98, shipW * 1.12);
      const boxH = 32;

      // Crisp warm-parchment stamp backing for high legibility over ship hulls
      ctx.fillStyle = 'rgba(255, 244, 240, 0.88)';
      this.roundRect(ctx, -boxW * 0.5, -boxH * 0.5 - 6, boxW, boxH, 5);
      ctx.fill();

      // Double official rubber-stamp border
      ctx.strokeStyle = '#c91c1c';
      ctx.lineWidth = 3.2;
      this.roundRect(ctx, -boxW * 0.5, -boxH * 0.5 - 6, boxW, boxH, 5);
      ctx.stroke();

      ctx.lineWidth = 1.3;
      this.roundRect(ctx, -boxW * 0.5 + 3.5, -boxH * 0.5 - 2.5, boxW - 7, boxH - 7, 3);
      ctx.stroke();

      // Bold stamp text
      ctx.fillStyle = '#c91c1c';
      ctx.font = '700 14px "LilitaOne", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ship.stampText, 0, -5);
    }

    ctx.restore();
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ): void {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}
