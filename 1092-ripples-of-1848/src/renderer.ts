import { IDEOLOGY_COLORS } from './data/eras';
import { CONTEXT_LANDMASSES, MAP_HEIGHT, MAP_WIDTH, REGION_MAP, REGIONS } from './data/regions';
import type { AtlasSimulation } from './simulation';
import type { RegionId, Vec2 } from './types';

function pointInPolygon(pt: Vec2, poly: Vec2[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x;
    const yi = poly[i].y;
    const xj = poly[j].x;
    const yj = poly[j].y;
    const intersect =
      yi > pt.y !== yj > pt.y && pt.x < ((xj - xi) * (pt.y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export class AtlasRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private parchmentImg: HTMLImageElement;
  private parchmentLoaded = false;

  private width = 1280;
  private height = 720;
  private scale = 1;
  private offsetX = 0;
  private offsetY = 0;
  private hoveredRegion: RegionId | null = null;
  private animTime = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not initialize 2D context');
    this.ctx = ctx;

    this.parchmentImg = new Image();
    this.parchmentImg.onload = () => {
      this.parchmentLoaded = true;
    };
    this.parchmentImg.src = 'assets/parchment_bg.png';
  }

  resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.max(1, Math.floor(this.width * dpr));
    this.canvas.height = Math.max(1, Math.floor(this.height * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Reserve clean safe margins for top HUD and bottom timeline bar
    const topSafe = this.height < 450 ? 50 : 66;
    const bottomSafe = this.height < 450 ? 56 : 74;
    const sidePad = this.width < 640 ? 10 : 26;
    const availW = Math.max(200, this.width - sidePad * 2);
    const availH = Math.max(180, this.height - topSafe - bottomSafe);

    this.scale = Math.min(availW / MAP_WIDTH, availH / MAP_HEIGHT);
    this.offsetX = (this.width - MAP_WIDTH * this.scale) * 0.5;
    this.offsetY = topSafe + (availH - MAP_HEIGHT * this.scale) * 0.5;
  }

  screenToMap(clientX: number, clientY: number): Vec2 {
    const rect = this.canvas.getBoundingClientRect();
    const x = (clientX - rect.left - this.offsetX) / this.scale;
    const y = (clientY - rect.top - this.offsetY) / this.scale;
    return { x, y };
  }

  hitTest(clientX: number, clientY: number): RegionId | null {
    const pt = this.screenToMap(clientX, clientY);

    // Check capital badge hitboxes first for easy tapping on mobile
    for (const def of REGIONS) {
      const dist = Math.hypot(pt.x - def.capitalPos.x, pt.y - def.capitalPos.y);
      if (dist <= 28) return def.id;
    }

    // Check region polygons
    for (const def of REGIONS) {
      for (const poly of def.polygons) {
        if (pointInPolygon(pt, poly)) return def.id;
      }
    }
    return null;
  }

  setHovered(id: RegionId | null): void {
    this.hoveredRegion = id;
    this.canvas.style.cursor = id ? 'pointer' : 'default';
  }

  render(sim: AtlasSimulation, dt: number): void {
    this.animTime += Math.min(dt, 0.1);
    const ctx = this.ctx;

    // 1. Warm vellum/parchment base
    ctx.fillStyle = '#eadec5';
    ctx.fillRect(0, 0, this.width, this.height);

    if (this.parchmentLoaded) {
      ctx.save();
      ctx.globalAlpha = 0.92;
      // Cover viewport preserving aspect ratio
      const imgRatio = this.parchmentImg.width / this.parchmentImg.height;
      const viewRatio = this.width / this.height;
      let drawW = this.width;
      let drawH = this.height;
      let dx = 0;
      let dy = 0;
      if (viewRatio > imgRatio) {
        drawH = this.width / imgRatio;
        dy = (this.height - drawH) * 0.5;
      } else {
        drawW = this.height * imgRatio;
        dx = (this.width - drawW) * 0.5;
      }
      ctx.drawImage(this.parchmentImg, dx, dy, drawW, drawH);
      ctx.restore();
    }

    // Subtle sea wash tint
    ctx.fillStyle = 'rgba(182, 202, 206, 0.17)';
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.save();
    ctx.translate(this.offsetX, this.offsetY);
    ctx.scale(this.scale, this.scale);

    // 2. Subtle ocean labels & compass rose
    this.drawAtlasDecor(ctx);

    // 3. Context landmasses (non-playable neighbors in soft parchment ink)
    for (const land of CONTEXT_LANDMASSES) {
      ctx.save();
      this.tracePolygon(ctx, land.polygon);
      ctx.fillStyle = 'rgba(226, 214, 188, 0.72)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(116, 94, 68, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
    }

    // 4. Playable European regions with soft ideological border glows & watercolor washes
    for (const def of REGIONS) {
      const state = sim.regions[def.id];
      const palette = IDEOLOGY_COLORS[state.dominant];
      const isSelected = sim.selectedRegion === def.id;
      const isHovered = this.hoveredRegion === def.id;
      const isTutorialTarget = sim.screen === 'playing' && sim.tutorialStep === 0 && def.id === 'paris';

      for (const poly of def.polygons) {
        ctx.save();
        this.tracePolygon(ctx, poly);

        // Warm parchment landmass undercoat
        ctx.fillStyle = '#f5ecd9';
        ctx.fill();

        // Color-coded ideological wash
        ctx.fillStyle = palette.fill;
        ctx.fill();

        // Soft border glow based on dominant ideology (intensifies on selection or high agitation)
        const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 3.2 + def.capitalPos.x * 0.01);
        ctx.shadowColor = palette.glow;
        ctx.shadowBlur = isSelected ? 22 : isHovered || isTutorialTarget ? 16 : 8 + (state.agitation / 100) * 8;
        ctx.strokeStyle = isSelected ? '#2a2017' : palette.main;
        ctx.lineWidth = isSelected ? 3.2 : isHovered ? 2.6 : 1.9;
        ctx.stroke();

        // Crisp inner ink coastline
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(54, 40, 26, 0.78)';
        ctx.lineWidth = 1.1;
        ctx.stroke();

        // Tutorial highlight ring on Paris
        if (isTutorialTarget) {
          ctx.strokeStyle = `rgba(200, 138, 30, ${0.45 + pulse * 0.45})`;
          ctx.lineWidth = 3.5;
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // 5. Neighbor border trade routes (faint dashed) & active Rail/Telegraph links
    this.drawRailNetwork(ctx, sim);

    // 6. Animated expanding ideological ripple waves
    for (const rp of sim.ripples) {
      const col = IDEOLOGY_COLORS[rp.ideology];
      ctx.save();
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, Math.max(2, rp.radius), 0, Math.PI * 2);
      ctx.strokeStyle = col.main;
      ctx.globalAlpha = rp.alpha * 0.85;
      ctx.lineWidth = rp.inward ? 3.2 : 2.6;
      ctx.stroke();

      // Secondary inner echo ring
      if (!rp.inward && rp.radius > 20) {
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius * 0.72, 0, Math.PI * 2);
        ctx.globalAlpha = rp.alpha * 0.4;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.restore();
    }

    // 7. Capital & District Badges
    for (const def of REGIONS) {
      this.drawCapitalBadge(ctx, sim, def.id);
    }

    ctx.restore();
  }

  private tracePolygon(ctx: CanvasRenderingContext2D, pts: Vec2[]): void {
    ctx.beginPath();
    pts.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
  }

  private drawAtlasDecor(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    // Subtle ocean typography
    ctx.font = 'italic 16px AtlasSerif, Georgia, serif';
    ctx.fillStyle = 'rgba(72, 62, 48, 0.45)';
    ctx.textAlign = 'center';
    ctx.fillText('ATLANTIC OCEAN', 105, 310);
    ctx.fillText('NORTH SEA', 344, 212);
    ctx.fillText('MEDITERRANEAN SEA', 354, 520);

    // Classic engraved compass rose in bottom-left sea
    const cx = 86;
    const cy = 112;
    const r = 34;
    ctx.strokeStyle = 'rgba(92, 75, 55, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.78, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      const len = i % 2 === 0 ? r * 0.92 : r * 0.6;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
      ctx.stroke();
    }
    ctx.font = 'bold 11px AtlasSerif, Georgia, serif';
    ctx.fillStyle = 'rgba(72, 56, 38, 0.72)';
    ctx.fillText('N', cx, cy - r - 5);
    ctx.restore();
  }

  private drawRailNetwork(ctx: CanvasRenderingContext2D, sim: AtlasSimulation): void {
    const drawn = new Set<string>();
    for (const def of REGIONS) {
      const state = sim.regions[def.id];
      for (const nId of state.railLinks) {
        const pairKey = [def.id, nId].sort().join('-');
        if (drawn.has(pairKey)) continue;
        drawn.add(pairKey);

        const a = def.capitalPos;
        const b = REGION_MAP[nId].capitalPos;
        ctx.save();
        // Warm brass under-glow
        ctx.strokeStyle = 'rgba(200, 138, 30, 0.35)';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        // Crisp dark ink railway line with crosstie dashes
        ctx.strokeStyle = '#3b2c1d';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        ctx.strokeStyle = '#faf3e5';
        ctx.lineWidth = 1.4;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Draw moving telegraph/rail ideological pulses
    for (const p of sim.railPulses) {
      const a = REGION_MAP[p.from].capitalPos;
      const b = REGION_MAP[p.to].capitalPos;
      const x = a.x + (b.x - a.x) * p.progress;
      const y = a.y + (b.y - a.y) * p.progress;
      ctx.save();
      ctx.fillStyle = IDEOLOGY_COLORS[p.ideology].main;
      ctx.shadowColor = IDEOLOGY_COLORS[p.ideology].glow;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(x, y, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawCapitalBadge(ctx: CanvasRenderingContext2D, sim: AtlasSimulation, id: RegionId): void {
    const def = REGION_MAP[id];
    const state = sim.regions[id];
    const col = IDEOLOGY_COLORS[state.dominant];
    const { x, y } = def.capitalPos;
    const isSelected = sim.selectedRegion === id;

    ctx.save();

    // Agitation pulse halo when stirred
    if (state.agitation >= 40) {
      const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 4.5 + x * 0.02);
      ctx.beginPath();
      ctx.arc(x, y, 13 + pulse * 6, 0, Math.PI * 2);
      ctx.strokeStyle = col.main;
      ctx.globalAlpha = 0.4 + pulse * 0.3;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Capital circular medallion
    const radius = def.isTargetCapital ? 10 : 8;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = '#fbf5e6';
    ctx.fill();
    ctx.lineWidth = isSelected ? 3 : 2.2;
    ctx.strokeStyle = col.main;
    ctx.stroke();

    // Inner ideological core or star for Target Capitals
    ctx.fillStyle = col.main;
    if (def.isTargetCapital) {
      this.drawStar(ctx, x, y, 5, 5.8, 2.7);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Status icon pill next to capital (Reform Locked shield or Crackdown seal)
    if (state.reformLocked) {
      ctx.fillStyle = '#2b6e3f';
      ctx.beginPath();
      ctx.arc(x + 12, y - 9, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 9px AtlasUI, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✓', x + 12, y - 8.5);
    } else if (state.crackdownTurns > 0) {
      ctx.fillStyle = '#5b4b7a';
      ctx.beginPath();
      ctx.arc(x + 12, y - 9, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 9px AtlasUI, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', x + 12, y - 8.5);
    }

    // Clean legible capital badge plate
    const labelText = def.capital;
    ctx.font = '700 13px AtlasSerif, Georgia, serif';
    const textW = ctx.measureText(labelText).width;
    const padX = 7;
    const boxW = textW + padX * 2;
    const boxH = 20;
    const bx = x - boxW * 0.5;
    const by = y + radius + 5;

    ctx.fillStyle = isSelected ? '#3d2d1e' : 'rgba(251, 245, 230, 0.92)';
    ctx.strokeStyle = isSelected ? '#c88a1e' : col.main;
    ctx.lineWidth = isSelected ? 1.8 : 1.2;
    this.roundRect(ctx, bx, by, boxW, boxH, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isSelected ? '#fbf5e6' : '#2a2017';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText, x, by + boxH * 0.5 + 0.5);

    ctx.restore();
  }

  private drawStar(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    spikes: number,
    outerR: number,
    innerR: number
  ): void {
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerR);
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.closePath();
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
