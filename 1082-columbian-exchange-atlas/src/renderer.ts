import { ITEMS } from './data/items';
import { CONTINENT_SHAPES, REGION_ORDER, REGIONS } from './data/regions';
import { ItemId, RegionId, SimSnapshot, Vec2 } from './types';

interface GlobeLayout {
  cx: number;
  cy: number;
  r: number;
}

export interface MapLayout {
  width: number;
  height: number;
  portrait: boolean;
  west: GlobeLayout;
  east: GlobeLayout;
  pinPositions: Record<RegionId, Vec2>;
  pinRadius: number;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToCss(r: number, g: number, b: number, a = 1): string {
  return a < 1
    ? `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${a})`
    : `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
}

/**
 * Desaturates a vibrant botanical continent color smoothly toward a muted warm slate-parchment
 * when a region experiences caloric deficit, monoculture bottleneck, or epidemic shock.
 */
function applyStressDesaturation(hex: string, stress: number): string {
  const [r, g, b] = hexToRgb(hex);
  const clamped = Math.max(0, Math.min(1, stress));
  if (clamped <= 0.01) return hex;
  const lum = r * 0.3 + g * 0.59 + b * 0.11;
  // Blend slightly toward warm sepia-grey so desaturation looks cartographic & legible
  const targetR = lum * 0.96 + 10;
  const targetG = lum * 0.92 + 5;
  const targetB = lum * 0.86;
  const t = clamped * 0.82;
  return rgbToCss(
    r + (targetR - r) * t,
    g + (targetG - g) * t,
    b + (targetB - b) * t
  );
}

export class AtlasRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private layout: MapLayout;
  private animTime = 0;
  private pointerPos: Vec2 | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = ctx;
    this.layout = this.computeLayout(canvas.clientWidth || 1280, canvas.clientHeight || 720);
  }

  setPointer(pos: Vec2 | null): void {
    this.pointerPos = pos;
  }

  resize(width: number, height: number): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(1, Math.floor(width * dpr));
    this.canvas.height = Math.max(1, Math.floor(height * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.layout = this.computeLayout(width, height);
  }

  getLayout(): MapLayout {
    return this.layout;
  }

  private computeLayout(width: number, height: number): MapLayout {
    const portrait = width < height * 0.92;
    const shortLandscape = !portrait && height < 520;
    // Reserve clean vertical safe zones for top HUD and bottom Exchange/Tutorial stack
    const topPad = portrait ? 182 : shortLandscape ? 64 : 94;
    const bottomPad = portrait ? 184 : shortLandscape ? 104 : 136;
    const sidePad = portrait ? 18 : 28;

    const availW = Math.max(220, width - sidePad * 2);
    const availH = Math.max(220, height - topPad - bottomPad);

    let west: GlobeLayout;
    let east: GlobeLayout;

    if (portrait) {
      const gap = 16;
      const r = Math.min(availW * 0.45, (availH - gap) / 4.08);
      const cx = width * 0.5;
      const midY = topPad + availH * 0.5;
      west = { cx, cy: midY - r - gap * 0.5, r };
      east = { cx, cy: midY + r + gap * 0.5, r };
    } else {
      const gap = Math.min(36, availW * 0.035);
      const r = Math.min((availW - gap) / 4.06, availH * 0.47);
      const midX = width * 0.5;
      const cy = topPad + availH * 0.52;
      west = { cx: midX - r - gap * 0.5, cy, r };
      east = { cx: midX + r + gap * 0.5, cy, r };
    }

    const pinPositions = {} as Record<RegionId, Vec2>;
    for (const id of REGION_ORDER) {
      const cfg = REGIONS[id];
      const g = cfg.hemisphere === 'west' ? west : east;
      pinPositions[id] = {
        x: g.cx + cfg.anchor.x * g.r,
        y: g.cy + cfg.anchor.y * g.r,
      };
    }

    const pinRadius = Math.max(15, Math.min(24, west.r * 0.115));

    return {
      width,
      height,
      portrait,
      west,
      east,
      pinPositions,
      pinRadius,
    };
  }

  hitTestRegion(x: number, y: number, snap: SimSnapshot): RegionId | null {
    const hitR = Math.max(26, this.layout.pinRadius + 14);
    let closest: RegionId | null = null;
    let bestDist = Infinity;

    for (const id of REGION_ORDER) {
      if (!snap.regions[id].unlocked) continue;
      const p = this.layout.pinPositions[id];
      const d = Math.hypot(x - p.x, y - p.y);
      if (d <= hitR && d < bestDist) {
        bestDist = d;
        closest = id;
      }
    }
    return closest;
  }

  render(snap: SimSnapshot, dt: number): void {
    this.animTime += dt;
    const ctx = this.ctx;
    const { width, height, west, east } = this.layout;

    // 1. Warm Parchment Atlas Background
    const bgGrad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.45,
      Math.min(width, height) * 0.1,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.78
    );
    bgGrad.addColorStop(0, '#F7F1E2');
    bgGrad.addColorStop(0.65, '#EFE5CE');
    bgGrad.addColorStop(1, '#DFCFAF');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle botanical paper border frame
    ctx.save();
    ctx.strokeStyle = 'rgba(122, 95, 58, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(10, 10, width - 20, height - 20);
    ctx.strokeStyle = 'rgba(122, 95, 58, 0.12)';
    ctx.strokeRect(15, 15, width - 30, height - 30);
    ctx.restore();

    // 2. Render Twin Hemispheres
    this.drawHemisphere(ctx, west, 'west', 'WESTERN HEMISPHERE · NEW WORLD', snap);
    this.drawHemisphere(ctx, east, 'east', 'EASTERN HEMISPHERE · OLD WORLD', snap);

    // 3. Decorative Compass Rose in the center bridge
    this.drawCompassRose(ctx);

    // 4. Established Trade Routes (Curved Bezier Arcs)
    this.drawTradeRoutes(ctx, snap);

    // 5. Interactive Target Preview Line when selecting destination
    if (snap.selectedSource && snap.selectedItem && this.pointerPos) {
      this.drawTargetingPreview(ctx, snap.selectedSource, this.pointerPos, snap.selectedItem);
    }

    // 6. Active Shipments (Animated Vessels along Arcs)
    this.drawShipments(ctx, snap);

    // 7. Region Medallions & Labels
    this.drawRegionPins(ctx, snap);

    // 8. Floating Caloric / Event Callouts
    this.drawCallouts(ctx, snap);
  }

  private drawHemisphere(
    ctx: CanvasRenderingContext2D,
    globe: GlobeLayout,
    hemisphere: 'west' | 'east',
    label: string,
    snap: SimSnapshot
  ): void {
    const { cx, cy, r } = globe;

    ctx.save();

    // Outer parchment drop-shadow & brass cartographic ring
    ctx.beginPath();
    ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(43, 33, 24, 0.08)';
    ctx.fill();

    // Clip to ocean globe
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    // Rich Ocean Teal / Navy Gradient
    const oceanGrad = ctx.createRadialGradient(
      cx - r * 0.22,
      cy - r * 0.25,
      r * 0.1,
      cx,
      cy,
      r * 1.05
    );
    oceanGrad.addColorStop(0, '#236478');
    oceanGrad.addColorStop(0.58, '#174859');
    oceanGrad.addColorStop(1, '#0F3240');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    // Subtle Latitude & Longitude Graticule + Rhumb Lines
    ctx.strokeStyle = 'rgba(232, 220, 192, 0.14)';
    ctx.lineWidth = 1;
    // Latitudes
    for (const lat of [-0.6, -0.3, 0, 0.3, 0.6]) {
      const y = cy + lat * r;
      ctx.beginPath();
      ctx.moveTo(cx - r, y);
      ctx.lineTo(cx + r, y);
      ctx.stroke();
    }
    // Curved Meridians
    for (const lon of [-0.55, -0.25, 0, 0.25, 0.55]) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.abs(lon) * r + 0.5, r, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Draw Vector Continents for this hemisphere
    for (const shape of CONTINENT_SHAPES) {
      if (shape.hemisphere !== hemisphere) continue;
      const regState = shape.regionId ? snap.regions[shape.regionId] : null;
      const isUnlocked = regState ? regState.unlocked : true;
      const stress = regState ? regState.stress : 0;

      ctx.beginPath();
      shape.points.forEach((pt, idx) => {
        const px = cx + pt.x * r;
        const py = cy + pt.y * r;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();

      // Coastal shallow-water halo
      ctx.save();
      ctx.strokeStyle = 'rgba(130, 198, 206, 0.28)';
      ctx.lineWidth = 6;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();

      // Continent botanical fill (with smooth stress desaturation or locked parchment mist)
      if (!isUnlocked) {
        ctx.fillStyle = '#9BA49A';
      } else {
        ctx.fillStyle = applyStressDesaturation(shape.fill, stress);
      }
      ctx.fill();

      // Subtle botanical hatching / highlight stroke for hovered or selected region
      const isSelected = shape.regionId && snap.selectedSource === shape.regionId;
      const isHovered = shape.regionId && snap.hoveredRegion === shape.regionId;

      ctx.strokeStyle = isSelected
        ? '#F7D560'
        : isHovered
        ? '#FFF4C8'
        : 'rgba(56, 44, 28, 0.55)';
      ctx.lineWidth = isSelected ? 2.6 : isHovered ? 2.0 : 1.3;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }

    ctx.restore(); // end globe clip

    // Crisp Double Cartographic Globe Rim
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#6E5535';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, r + 4.5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(110, 85, 53, 0.45)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Hemisphere Title Plaque below or above rim
    const fontSize = Math.max(10, Math.min(12, r * 0.068));
    ctx.font = `700 ${fontSize}px Spectral, Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#5D462B';
    ctx.fillText(label, cx, cy - r - 10);

    ctx.restore();
  }

  private drawCompassRose(ctx: CanvasRenderingContext2D): void {
    const { west, east, portrait } = this.layout;
    const cx = portrait ? west.cx + west.r * 0.78 : (west.cx + east.cx) * 0.5;
    const cy = portrait ? (west.cy + east.cy) * 0.5 : west.cy + west.r * 0.72;
    const size = Math.max(14, Math.min(24, west.r * 0.12));

    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(110, 85, 53, 0.55)';
    ctx.fillStyle = 'rgba(110, 85, 53, 0.65)';
    ctx.lineWidth = 1.2;

    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.lineTo(size * 0.22, -size * 0.22);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.lineTo(-size * 0.22, -size * 0.22);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(0, 0, size * 0.16, 0, Math.PI * 2);
    ctx.fillStyle = '#F7F1E2';
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private getCurveControlPoint(from: Vec2, to: Vec2): Vec2 {
    const mx = (from.x + to.x) * 0.5;
    const my = (from.y + to.y) * 0.5;
    const dist = Math.hypot(to.x - from.x, to.y - from.y);
    // Arch gently upward for clear visual separation
    return {
      x: mx,
      y: my - Math.min(95, dist * 0.22),
    };
  }

  private evalQuadBezier(p0: Vec2, p1: Vec2, p2: Vec2, t: number): Vec2 {
    const inv = 1 - t;
    return {
      x: inv * inv * p0.x + 2 * inv * t * p1.x + t * t * p2.x,
      y: inv * inv * p0.y + 2 * inv * t * p1.y + t * t * p2.y,
    };
  }

  private drawTradeRoutes(ctx: CanvasRenderingContext2D, snap: SimSnapshot): void {
    const { pinPositions } = this.layout;
    for (const route of snap.routes) {
      const p0 = pinPositions[route.from];
      const p2 = pinPositions[route.to];
      const p1 = this.getCurveControlPoint(p0, p2);
      const item = ITEMS[route.item];

      ctx.save();
      // Soft dark backing stroke for contrast over both ocean and land
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.quadraticCurveTo(p1.x, p1.y, p2.x, p2.y);
      ctx.strokeStyle = 'rgba(20, 32, 38, 0.36)';
      ctx.lineWidth = 4.2;
      ctx.stroke();

      // Animated dashed botanical trade line
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.quadraticCurveTo(p1.x, p1.y, p2.x, p2.y);
      ctx.strokeStyle = item.color;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([7, 5]);
      ctx.lineDashOffset = -this.animTime * 22;
      ctx.stroke();

      // Traveling cargo glow pip along established route
      const pip = this.evalQuadBezier(p0, p1, p2, route.pulse);
      ctx.beginPath();
      ctx.arc(pip.x, pip.y, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = '#FFF9E8';
      ctx.fill();
      ctx.restore();
    }
  }

  private drawTargetingPreview(
    ctx: CanvasRenderingContext2D,
    sourceId: RegionId,
    targetPos: Vec2,
    itemId: ItemId
  ): void {
    const p0 = this.layout.pinPositions[sourceId];
    const p1 = this.getCurveControlPoint(p0, targetPos);
    const item = ITEMS[itemId];

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.quadraticCurveTo(p1.x, p1.y, targetPos.x, targetPos.y);
    ctx.strokeStyle = item.color;
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 6]);
    ctx.lineDashOffset = -this.animTime * 35;
    ctx.stroke();
    ctx.restore();
  }

  private drawShipments(ctx: CanvasRenderingContext2D, snap: SimSnapshot): void {
    const { pinPositions } = this.layout;
    for (const s of snap.shipments) {
      const p0 = pinPositions[s.from];
      const p2 = pinPositions[s.to];
      const p1 = this.getCurveControlPoint(p0, p2);
      const pos = this.evalQuadBezier(p0, p1, p2, s.progress);
      const item = ITEMS[s.item];

      ctx.save();
      // Active golden arc trace
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.quadraticCurveTo(p1.x, p1.y, p2.x, p2.y);
      ctx.strokeStyle = 'rgba(247, 213, 96, 0.78)';
      ctx.lineWidth = 2.8;
      ctx.stroke();

      // Miniature wooden caravel / cargo medallion
      ctx.translate(pos.x, pos.y);
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fillStyle = '#F7F1E2';
      ctx.fill();
      ctx.strokeStyle = item.accentColor;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Simple sail icon inside medallion
      ctx.beginPath();
      ctx.moveTo(-5, 4);
      ctx.lineTo(5, 4);
      ctx.lineTo(3, 7);
      ctx.lineTo(-3, 7);
      ctx.closePath();
      ctx.fillStyle = '#5D3C20';
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(6, 2);
      ctx.lineTo(0, 2);
      ctx.closePath();
      ctx.fillStyle = item.color;
      ctx.fill();
      ctx.restore();
    }
  }

  private drawRegionPins(ctx: CanvasRenderingContext2D, snap: SimSnapshot): void {
    const { pinPositions, pinRadius } = this.layout;
    const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 4.2);

    for (const id of REGION_ORDER) {
      const cfg = REGIONS[id];
      const st = snap.regions[id];
      const pos = pinPositions[id];

      ctx.save();

      // Determine tutorial or target highlights
      const isTutorialTarget =
        snap.tutorial.active &&
        ((snap.tutorial.step === 0 && id === 'andes') ||
          (snap.tutorial.step === 2 && id === 'europe'));
      const isValidDest =
        snap.selectedSource !== null &&
        snap.selectedItem !== null &&
        snap.selectedSource !== id &&
        st.unlocked;
      const isSelected = snap.selectedSource === id;

      // Pulsing golden aura for tutorial or valid transfer destinations
      if (isTutorialTarget || isValidDest) {
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, pinRadius + 6 + pulse * 6, 0, Math.PI * 2);
        ctx.strokeStyle = isTutorialTarget
          ? `rgba(250, 204, 65, ${0.55 + pulse * 0.45})`
          : `rgba(247, 213, 96, ${0.38 + pulse * 0.35})`;
        ctx.lineWidth = isTutorialTarget ? 3.2 : 2.2;
        ctx.stroke();
      }

      // Medallion shadow
      ctx.beginPath();
      ctx.arc(pos.x, pos.y + 2, pinRadius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(18, 22, 24, 0.35)';
      ctx.fill();

      // Medallion body
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, pinRadius, 0, Math.PI * 2);
      if (!st.unlocked) {
        ctx.fillStyle = '#D5CFC1';
      } else {
        ctx.fillStyle = st.stress > 0.25 ? '#E6DDD0' : '#FAF4E6';
      }
      ctx.fill();

      // Ring color reflects selection, stress, or lush health
      ctx.lineWidth = isSelected ? 3.5 : 2.4;
      ctx.strokeStyle = !st.unlocked
        ? '#8B8579'
        : isSelected
        ? '#E6A817'
        : st.stress > 0.4
        ? '#A6463E'
        : cfg.borderColor;
      ctx.stroke();

      // Inner content: Population number or Lock mark
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (!st.unlocked) {
        ctx.fillStyle = '#6B665D';
        ctx.font = `700 ${Math.round(pinRadius * 0.62)}px Spectral, Georgia, serif`;
        ctx.fillText('LOCK', pos.x, pos.y);
      } else {
        ctx.fillStyle = st.stress > 0.4 ? '#7A2E28' : '#2B2118';
        ctx.font = `700 ${Math.round(pinRadius * 0.68)}px Spectral, Georgia, serif`;
        ctx.fillText(`${Math.round(st.populationM)}M`, pos.x, pos.y);
      }

      // Crisp Name Pill below medallion
      const labelY = pos.y + pinRadius + 13;
      const labelText = cfg.shortName;
      ctx.font = '700 12px Spectral, Georgia, serif';
      const textW = ctx.measureText(labelText).width;
      const pillW = textW + 14;
      const pillH = 19;

      ctx.beginPath();
      ctx.roundRect(pos.x - pillW * 0.5, labelY - pillH * 0.5, pillW, pillH, 9);
      ctx.fillStyle = st.unlocked
        ? 'rgba(26, 22, 18, 0.82)'
        : 'rgba(60, 58, 54, 0.68)';
      ctx.fill();

      ctx.fillStyle = st.unlocked ? '#FAF4E6' : '#D5D0C5';
      ctx.fillText(labelText, pos.x, labelY + 0.5);

      // Stress / Deficit status badge above medallion when stressed
      if (st.unlocked && st.stress > 0.25 && st.stressReason) {
        const badgeY = pos.y - pinRadius - 12;
        ctx.font = '700 10.5px Spectral, Georgia, serif';
        const bw = ctx.measureText(st.stressReason).width + 12;
        ctx.beginPath();
        ctx.roundRect(pos.x - bw * 0.5, badgeY - 9, bw, 18, 8);
        ctx.fillStyle = 'rgba(145, 50, 42, 0.92)';
        ctx.fill();
        ctx.fillStyle = '#FFF5EE';
        ctx.fillText(st.stressReason, pos.x, badgeY + 0.5);
      }

      ctx.restore();
    }
  }

  private drawCallouts(ctx: CanvasRenderingContext2D, snap: SimSnapshot): void {
    const { pinPositions, pinRadius } = this.layout;
    for (const c of snap.callouts) {
      const base = pinPositions[c.regionId];
      const t = c.age / c.maxAge;
      const y = base.y - pinRadius - 16 - t * 34;
      const alpha = t < 0.75 ? 1 : (1 - t) / 0.25;

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.font = '700 13px Spectral, Georgia, serif';
      const w = ctx.measureText(c.text).width + 16;
      ctx.beginPath();
      ctx.roundRect(base.x - w * 0.5, y - 11, w, 22, 10);
      ctx.fillStyle = 'rgba(250, 244, 230, 0.96)';
      ctx.fill();
      ctx.strokeStyle = c.color;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.fillStyle = '#2B2118';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(c.text, base.x, y + 0.5);
      ctx.restore();
    }
  }
}
