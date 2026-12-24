import { GameState, TurnDelta } from './types';

interface FloatingCallout {
  text: string;
  positive: boolean;
  x: number;
  y: number;
  age: number;
  maxAge: number;
}

interface Puff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  age: number;
  maxAge: number;
}

export class MeijiPanorama {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private images: Record<string, HTMLImageElement> = {};
  private loadedCount = 0;
  private time = 0;
  private trainProgress = 0.25;
  private trainDir = 1;
  private stampFlash = 0;
  private callouts: FloatingCallout[] = [];
  private puffs: Puff[] = [];
  private width = 800;
  private height = 240;
  private dpr = 1;
  private resizeObserver: ResizeObserver | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;

    this.loadAssets();
    this.setupResize();
  }

  private loadAssets(): void {
    const manifest: Record<string, string> = {
      bg: 'assets/backgrounds/meiji_bay.png',
      farm: 'assets/sprites/farm_village.png',
      academy: 'assets/sprites/academy.png',
      silk: 'assets/sprites/silk_mill.png',
      locomotive: 'assets/sprites/locomotive.png',
      shipyard: 'assets/sprites/shipyard.png',
      gunboat: 'assets/sprites/gunboat.png',
    };

    for (const [key, src] of Object.entries(manifest)) {
      const img = new Image();
      img.onload = () => {
        this.loadedCount += 1;
      };
      img.src = src;
      this.images[key] = img;
    }
  }

  private setupResize(): void {
    const handleResize = () => {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = rect.width;
      this.height = rect.height;
      this.canvas.width = Math.round(rect.width * this.dpr);
      this.canvas.height = Math.round(rect.height * this.dpr);
    };

    handleResize();
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(handleResize);
      this.resizeObserver.observe(this.canvas);
    }
    window.addEventListener('resize', handleResize);
  }

  triggerTurnFeedback(deltas: TurnDelta[]): void {
    this.stampFlash = 1.0;
    const shown = deltas.slice(0, 4);
    shown.forEach((d, idx) => {
      this.callouts.push({
        text: d.label,
        positive: d.positive,
        x: this.width * (0.22 + idx * 0.19),
        y: this.height * 0.56 - (idx % 2) * 18,
        age: 0,
        maxAge: 2.4,
      });
    });
  }

  step(dt: number, state: GameState): void {
    this.time += dt;

    // Move steam locomotive along coastal railway when rail >= 12
    const railSpeed = 0.055 + (state.rail / 100) * 0.095;
    this.trainProgress += railSpeed * dt * this.trainDir;
    if (this.trainProgress > 0.72) {
      this.trainProgress = 0.72;
      this.trainDir = -1;
    } else if (this.trainProgress < 0.16) {
      this.trainProgress = 0.16;
      this.trainDir = 1;
    }

    // Spawn gentle chimney & locomotive steam puffs
    if (Math.random() < dt * (2.5 + state.silkQuality * 0.05)) {
      if (state.silkQuality >= 15) {
        this.puffs.push({
          x: this.width * 0.482,
          y: this.height * 0.44,
          vx: 8 + Math.random() * 8,
          vy: -14 - Math.random() * 10,
          r: 4 + Math.random() * 4,
          age: 0,
          maxAge: 1.9,
        });
      }
      if (state.rail >= 14) {
        const tx = this.width * this.trainProgress + (this.trainDir > 0 ? 16 : -16);
        this.puffs.push({
          x: tx,
          y: this.height * 0.65,
          vx: -this.trainDir * 12,
          vy: -16 - Math.random() * 10,
          r: 3 + Math.random() * 3.5,
          age: 0,
          maxAge: 1.3,
        });
      }
    }

    // Update puffs
    for (let i = this.puffs.length - 1; i >= 0; i--) {
      const p = this.puffs[i];
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += dt * 4.5;
      if (p.age >= p.maxAge) this.puffs.splice(i, 1);
    }

    // Update callouts
    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.age += dt;
      c.y -= dt * 16;
      if (c.age >= c.maxAge) this.callouts.splice(i, 1);
    }

    if (this.stampFlash > 0) {
      this.stampFlash = Math.max(0, this.stampFlash - dt * 1.4);
    }
  }

  render(state: GameState): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. Background (aspect-preserving cover fit of meiji_bay.png)
    const bg = this.images.bg;
    if (bg && bg.complete && bg.naturalWidth > 0) {
      const imgAspect = bg.naturalWidth / bg.naturalHeight;
      const viewAspect = w / h;
      let drawW = w;
      let drawH = h;
      let ox = 0;
      let oy = 0;
      if (viewAspect > imgAspect) {
        drawW = w;
        drawH = w / imgAspect;
        oy = (h - drawH) * 0.55;
      } else {
        drawH = h;
        drawW = h * imgAspect;
        ox = (w - drawW) * 0.42;
      }
      ctx.drawImage(bg, ox, oy, drawW, drawH);
    } else {
      ctx.fillStyle = '#f2e8cf';
      ctx.fillRect(0, 0, w, h);
    }

    // 2. Subtle architectural blueprint grid & drafting compass lines
    ctx.strokeStyle = 'rgba(26, 74, 122, 0.11)';
    ctx.lineWidth = 1;
    const step = 36;
    for (let x = 0; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // 3. Telegraph poles & pulsing electric spark along coastal ridge (scales with Rail)
    if (state.rail >= 12) {
      this.drawTelegraphLine(ctx, w, h, state.rail);
    }

    // 4. Farm Village on left coastal terrace (always visible, lushness reflects Food Stability)
    const farm = this.images.farm;
    if (farm && farm.complete && farm.naturalWidth > 0) {
      const fh = h * 0.34;
      const fw = fh * (farm.naturalWidth / farm.naturalHeight);
      ctx.save();
      ctx.globalAlpha = state.foodStability < 35 ? 0.72 : 1.0;
      ctx.drawImage(farm, w * 0.03, h * 0.49, fw, fh);
      ctx.restore();
    }

    // 5. Meiji Schoolhouse Academy (appears/grows with Literacy)
    const academy = this.images.academy;
    if (academy && academy.complete && academy.naturalWidth > 0) {
      const scale = 0.65 + (state.literacy / 100) * 0.45;
      const ah = h * 0.44 * scale;
      const aw = ah * (academy.naturalWidth / academy.naturalHeight);
      const ax = w * 0.21;
      const ay = h * 0.77 - ah;
      ctx.save();
      ctx.globalAlpha = state.literacy < 28 ? 0.62 : 1.0;
      ctx.drawImage(academy, ax, ay, aw, ah);
      // Blueprint highlight aura if Centralized Academies active
      if (state.policies.centralizedAcademies) {
        ctx.strokeStyle = 'rgba(196, 60, 43, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 3]);
        ctx.strokeRect(ax + aw * 0.12, ay + ah * 0.42, aw * 0.76, ah * 0.56);
        ctx.setLineDash([]);
      }
      ctx.restore();
    }

    // 6. Mechanized Silk Filature Mill (grows with Silk Quality)
    const silk = this.images.silk;
    if (silk && silk.complete && silk.naturalWidth > 0) {
      const scale = 0.62 + (state.silkQuality / 100) * 0.45;
      const sh = h * 0.36 * scale;
      const sw = sh * (silk.naturalWidth / silk.naturalHeight);
      const sx = w * 0.40;
      const sy = h * 0.78 - sh;
      ctx.save();
      ctx.globalAlpha = state.silkQuality < 22 ? 0.58 : 1.0;
      ctx.drawImage(silk, sx, sy, sw, sh);
      ctx.restore();
    }

    // 7. Coastal Railway Track & Moving Steam Locomotive
    if (state.rail >= 12) {
      const trackY = h * 0.76;
      ctx.strokeStyle = '#162c48';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(w * 0.14, trackY);
      ctx.lineTo(w * 0.74, trackY);
      ctx.stroke();

      // Crossties
      ctx.strokeStyle = 'rgba(22, 44, 72, 0.45)';
      ctx.lineWidth = 1.5;
      for (let x = w * 0.15; x <= w * 0.73; x += 12) {
        ctx.beginPath();
        ctx.moveTo(x, trackY - 2);
        ctx.lineTo(x, trackY + 3);
        ctx.stroke();
      }

      const loco = this.images.locomotive;
      if (loco && loco.complete && loco.naturalWidth > 0) {
        const lh = h * 0.21;
        const lw = lh * (loco.naturalWidth / loco.naturalHeight);
        const lx = w * this.trainProgress;
        const ly = trackY - lh * 0.94 + Math.sin(this.time * 18) * 0.8;
        ctx.save();
        if (this.trainDir < 0) {
          ctx.translate(lx, ly);
          ctx.scale(-1, 1);
          ctx.drawImage(loco, -lw / 2, 0, lw, lh);
        } else {
          ctx.drawImage(loco, lx - lw / 2, ly, lw, lh);
        }
        ctx.restore();
      }
    }

    // 8. Modern Ironclad Shipyard Drydock on harbor right
    const shipyard = this.images.shipyard;
    if (shipyard && shipyard.complete && shipyard.naturalWidth > 0) {
      const scale = 0.6 + (state.shipyards / 100) * 0.46;
      const syh = h * 0.48 * scale;
      const syw = syh * (shipyard.naturalWidth / shipyard.naturalHeight);
      const sx = w * 0.63;
      const sy = h * 0.83 - syh;
      ctx.save();
      ctx.globalAlpha = state.shipyards < 18 ? 0.55 : 1.0;
      ctx.drawImage(shipyard, sx, sy, syw, syh);
      ctx.restore();
    }

    // 9. Western Gunboat on right horizon when pressure is active or Sovereignty < 60
    const gunboat = this.images.gunboat;
    const showGunboat = state.gunboatPressure > 0 || state.sovereignty < 60;
    if (showGunboat && gunboat && gunboat.complete && gunboat.naturalWidth > 0) {
      const gh = h * 0.27;
      const gw = gh * (gunboat.naturalWidth / gunboat.naturalHeight);
      const bob = Math.sin(this.time * 2.1) * 2.2;
      const gx = w * 0.83 + Math.sin(this.time * 0.45) * 6;
      const gy = h * 0.54 + bob;
      ctx.save();
      ctx.globalAlpha = state.gunboatPressure > 0 ? 0.96 : 0.7;
      ctx.drawImage(gunboat, gx, gy, gw, gh);
      ctx.restore();
    }

    // 10. Animated Steam & Factory Smoke Puffs
    for (const p of this.puffs) {
      const alpha = Math.max(0, 1 - p.age / p.maxAge) * 0.42;
      ctx.fillStyle = `rgba(245, 238, 219, ${alpha.toFixed(3)})`;
      ctx.strokeStyle = `rgba(22, 44, 72, ${(alpha * 0.6).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // 11. Subtle animated sea wave ripples along bottom-right
    ctx.strokeStyle = 'rgba(245, 238, 219, 0.35)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) {
      const wy = h * (0.81 + i * 0.045);
      const wx = w * (0.58 + i * 0.08) + Math.sin(this.time * 1.6 + i) * 12;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.quadraticCurveTo(wx + 24, wy - 3, wx + 48, wy);
      ctx.stroke();
    }

    // 12. Floating Turn Delta Callouts
    ctx.font = '700 13px "SpaceMono", monospace';
    ctx.textAlign = 'center';
    for (const c of this.callouts) {
      const alpha = Math.max(0, 1 - c.age / c.maxAge);
      ctx.save();
      ctx.globalAlpha = alpha;
      const tw = ctx.measureText(c.text).width + 16;
      ctx.fillStyle = c.positive ? 'rgba(22, 44, 72, 0.9)' : 'rgba(156, 43, 29, 0.92)';
      ctx.beginPath();
      ctx.roundRect(c.x - tw / 2, c.y - 13, tw, 22, 5);
      ctx.fill();
      ctx.fillStyle = '#fbf7ec';
      ctx.fillText(c.text, c.x, c.y + 2);
      ctx.restore();
    }

    // 13. Vermilion Hanko Stamp Flash when turn is enacted
    if (this.stampFlash > 0) {
      ctx.save();
      ctx.globalAlpha = this.stampFlash * 0.85;
      const sx = w - 68;
      const sy = 44;
      ctx.translate(sx, sy);
      ctx.rotate(-0.12);
      ctx.strokeStyle = '#c43c2b';
      ctx.lineWidth = 3;
      ctx.fillStyle = 'rgba(251, 247, 236, 0.92)';
      ctx.fillRect(-38, -18, 76, 36);
      ctx.strokeRect(-38, -18, 76, 36);
      ctx.fillStyle = '#c43c2b';
      ctx.font = '700 13px "Spectral", serif';
      ctx.textAlign = 'center';
      ctx.fillText('ENACTED', 0, 5);
      ctx.restore();
    }

    ctx.restore();
  }

  private drawTelegraphLine(ctx: CanvasRenderingContext2D, w: number, h: number, rail: number): void {
    const poleCount = Math.min(6, 2 + Math.floor(rail / 18));
    const startX = w * 0.16;
    const endX = w * 0.72;
    const baseY = h * 0.73;
    const poleH = h * 0.14;

    ctx.strokeStyle = '#162c48';
    ctx.lineWidth = 1.6;

    const tops: Array<{ x: number; y: number }> = [];
    for (let i = 0; i < poleCount; i++) {
      const t = poleCount === 1 ? 0.5 : i / (poleCount - 1);
      const px = startX + (endX - startX) * t;
      const py = baseY - poleH;
      tops.push({ x: px, y: py });

      ctx.beginPath();
      ctx.moveTo(px, baseY);
      ctx.lineTo(px, py);
      ctx.moveTo(px - 6, py + 4);
      ctx.lineTo(px + 6, py + 4);
      ctx.stroke();
    }

    // Hanging wire
    ctx.strokeStyle = 'rgba(22, 44, 72, 0.55)';
    ctx.lineWidth = 1;
    for (let i = 0; i < tops.length - 1; i++) {
      const a = tops[i];
      const b = tops[i + 1];
      ctx.beginPath();
      ctx.moveTo(a.x, a.y + 4);
      ctx.quadraticCurveTo((a.x + b.x) / 2, a.y + 11, b.x, b.y + 4);
      ctx.stroke();
    }

    // Moving golden telegraph spark
    if (tops.length >= 2) {
      const sparkPos = (this.time * 0.45) % 1;
      const sx = startX + (endX - startX) * sparkPos;
      const sy = baseY - poleH + 6 + Math.sin(sparkPos * Math.PI * (poleCount - 1)) * 4;
      ctx.fillStyle = '#f6c85f';
      ctx.beginPath();
      ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  destroy(): void {
    this.resizeObserver?.disconnect();
  }
}
