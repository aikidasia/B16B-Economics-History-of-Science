import { GALILEAN_MOONS, TYCHO_MARS_TABLE } from '../data/curriculum';
import type { OrbitModelMode, SimulationState, VenusPhaseId } from '../types';

export interface MoonSample {
  name: string;
  xNorm: number; // -1..1 normalized across eyepiece
  xJupiterRadii: number;
  zBehind: boolean;
  eclipsed: boolean;
  transiting: boolean;
  color: string;
  radiusPx: number;
}

export interface VenusSample {
  phaseId: VenusPhaseId;
  phaseLabel: string;
  illuminatedFraction: number; // 0..1
  apparentScale: number; // 0.32..1.0
  waxing: boolean;
  venusX: number;
  venusY: number;
  earthX: number;
  earthY: number;
  sunX: number;
  sunY: number;
}

export function computeJupiterMoons(timeDays: number): MoonSample[] {
  const maxR = 6.6;
  return GALILEAN_MOONS.map((m) => {
    const angle = (timeDays / m.periodDays) * Math.PI * 2 + m.phaseOffset;
    const xR = Math.cos(angle) * m.orbitRadiusJupiterRadii;
    const zR = Math.sin(angle) * m.orbitRadiusJupiterRadii; // > 0 is behind Jupiter
    const zBehind = zR > 0;
    const eclipsed = zBehind && Math.abs(xR) < 1.12;
    const transiting = !zBehind && Math.abs(xR) < 0.95;
    return {
      name: m.name,
      xNorm: xR / maxR,
      xJupiterRadii: xR,
      zBehind,
      eclipsed,
      transiting,
      color: m.color,
      radiusPx: m.radiusPx,
    };
  });
}

export function computeVenusObservation(
  orbitDays: number,
  mode: OrbitModelMode,
): VenusSample {
  // Earth fixed at angle 0 (right or bottom) in rotating frame, Venus relative synodic angle
  // Synodic period of Venus ~584 days -> use clean visual angle
  const theta = ((orbitDays / 584) * Math.PI * 2) % (Math.PI * 2);

  if (mode === 'ptolemaic') {
    // Earth at center (0,0); Sun orbits at R=1.0; Venus epicycle center sits between Earth & Sun at R=0.58 with epicycle radius 0.28
    const earthX = 0;
    const earthY = 0;
    const sunX = 1.0;
    const sunY = 0;
    const epiCenterX = 0.56;
    const epiCenterY = 0;
    const epiR = 0.26;
    const venusX = epiCenterX + Math.cos(theta) * epiR;
    const venusY = epiCenterY + Math.sin(theta) * epiR;

    // Vector from Venus to Sun and Venus to Earth
    const vToSunX = sunX - venusX;
    const vToSunY = sunY - venusY;
    const vToEarthX = earthX - venusX;
    const vToEarthY = earthY - venusY;
    const dSun = Math.hypot(vToSunX, vToSunY) || 1;
    const dEarth = Math.hypot(vToEarthX, vToEarthY) || 1;
    const cosPhase = (vToSunX * vToEarthX + vToSunY * vToEarthY) / (dSun * dEarth);
    // In Ptolemaic geometry, Venus stays between Earth & Sun so illuminated fraction stays <= 0.42 (crescent only!)
    const illuminatedFraction = Math.max(0.04, Math.min(0.42, (1 + cosPhase) * 0.5));
    const apparentScale = Math.max(0.55, Math.min(0.95, 0.45 / dEarth));
    return {
      phaseId: 'crescent',
      phaseLabel: illuminatedFraction < 0.14 ? 'New / Dark Crescent' : 'Thin Crescent (Ptolemaic Limit)',
      illuminatedFraction,
      apparentScale,
      waxing: venusY >= 0,
      venusX,
      venusY,
      earthX,
      earthY,
      sunX,
      sunY,
    };
  }

  // Heliocentric: Sun at (0,0), Earth at (-1.0, 0), Venus orbits Sun at R = 0.723
  const sunX = 0;
  const sunY = 0;
  const earthX = -1.0;
  const earthY = 0;
  const venusR = 0.723;
  // theta = 0 -> inferior conjunction (between Earth & Sun, thin crescent, huge)
  // theta = PI -> superior conjunction (behind Sun, nearly full, small)
  const angle = Math.PI - theta;
  const venusX = Math.cos(angle) * venusR;
  const venusY = Math.sin(angle) * venusR;

  const vToSunX = sunX - venusX;
  const vToSunY = sunY - venusY;
  const vToEarthX = earthX - venusX;
  const vToEarthY = earthY - venusY;
  const dSun = Math.hypot(vToSunX, vToSunY) || 1;
  const dEarth = Math.hypot(vToEarthX, vToEarthY) || 1;
  const cosPhase = (vToSunX * vToEarthX + vToSunY * vToEarthY) / (dSun * dEarth);
  const illuminatedFraction = Math.max(0.03, Math.min(0.99, (1 + cosPhase) * 0.5));

  // Apparent size varies ~6x from inferior conjunction (d=0.28) to superior conjunction (d=1.72)
  const apparentScale = Math.max(0.28, Math.min(1.0, 0.32 / Math.max(0.32, dEarth)));

  let phaseId: VenusPhaseId = 'crescent';
  let phaseLabel = 'Thin Crescent';
  if (illuminatedFraction >= 0.84) {
    phaseId = 'full';
    phaseLabel = 'Nearly Full';
  } else if (illuminatedFraction >= 0.58) {
    phaseId = 'gibbous';
    phaseLabel = 'Gibbous Phase';
  } else if (illuminatedFraction >= 0.36) {
    phaseId = 'quarter';
    phaseLabel = 'Quarter Phase';
  } else {
    phaseId = 'crescent';
    phaseLabel = 'Thin Crescent';
  }

  return {
    phaseId,
    phaseLabel,
    illuminatedFraction,
    apparentScale,
    waxing: venusY >= 0,
    venusX,
    venusY,
    earthX,
    earthY,
    sunX,
    sunY,
  };
}

export class OrbitalCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;

  // Raster sprites
  private bgSky: HTMLImageElement;
  private sunSprite: HTMLImageElement;
  private jupiterSprite: HTMLImageElement;
  private compassSprite: HTMLImageElement;

  // Background twinkling stars
  private stars: Array<{ x: number; y: number; r: number; phase: number }> = [];

  // Trail history for Chapter I
  private marsTrail: Array<{ x: number; y: number }> = [];
  private lastTrailModel: OrbitModelMode = 'ptolemaic';
  private lastTrailTime = -999;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = ctx;

    this.bgSky = this.loadImage('assets/backgrounds/observatory_night_sky.png');
    this.sunSprite = this.loadImage('assets/sprites/sun_emblem.png');
    this.jupiterSprite = this.loadImage('assets/sprites/jupiter_globe.png');
    this.compassSprite = this.loadImage('assets/sprites/brass_compass_rose.png');

    // Deterministic subtle twinkling stars
    let seed = 1609;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 85; i++) {
      this.stars.push({
        x: rand(),
        y: rand(),
        r: 0.7 + rand() * 1.5,
        phase: rand() * Math.PI * 2,
      });
    }

    this.resize();
  }

  private loadImage(src: string): HTMLImageElement {
    const img = new Image();
    img.src = src;
    return img;
  }

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  public clearTrails(): void {
    this.marsTrail = [];
    this.lastTrailTime = -999;
  }

  /**
   * Computes the safe usable sky rectangle unobstructed by the top bar and parchment logbook.
   */
  private getSkyViewport(state: SimulationState, logbookVisible: boolean): {
    x: number;
    y: number;
    w: number;
    h: number;
    cx: number;
    cy: number;
    minDim: number;
  } {
    if (state.screen === 'title') {
      return {
        x: 0,
        y: 0,
        w: this.width,
        h: this.height,
        cx: this.width * 0.5,
        cy: this.height * 0.5,
        minDim: Math.min(this.width, this.height),
      };
    }

    const isPortraitPhone = this.width <= 760 && this.height > this.width;
    const topPad = this.height <= 460 ? 46 : 62;
    const bottomControlsPad = 56;
    let rightPad = 0;
    let bottomPad = bottomControlsPad;

    if (logbookVisible) {
      if (isPortraitPhone) {
        bottomPad = Math.round(this.height * 0.44) + 48;
      } else {
        rightPad = this.width <= 980 ? 310 : Math.min(360, Math.round(this.width * 0.44));
      }
    }

    const x = 0;
    const y = topPad;
    const w = Math.max(220, this.width - rightPad);
    const h = Math.max(180, this.height - topPad - bottomPad);
    return {
      x,
      y,
      w,
      h,
      cx: x + w * 0.5,
      cy: y + h * 0.52,
      minDim: Math.min(w, h),
    };
  }

  public render(state: SimulationState, logbookVisible: boolean, realTimeSec: number): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // 1. Deep night sky star-chart background
    this.drawNightSkyBackdrop(realTimeSec);

    const vp = this.getSkyViewport(state, logbookVisible);

    if (state.screen === 'title') {
      this.renderTitleOrrery(vp, realTimeSec);
      return;
    }

    switch (state.chapter) {
      case 'epicycles':
        this.renderChapterEpicycles(vp, state);
        break;
      case 'kepler':
        this.renderChapterKepler(vp, state);
        break;
      case 'jupiter':
        this.renderChapterJupiter(vp, state);
        break;
      case 'venus':
        this.renderChapterVenus(vp, state);
        break;
    }
  }

  private drawNightSkyBackdrop(realTimeSec: number): void {
    const ctx = this.ctx;
    ctx.fillStyle = '#0b1122';
    ctx.fillRect(0, 0, this.width, this.height);

    if (this.bgSky.complete && this.bgSky.naturalWidth > 0) {
      const imgAspect = this.bgSky.naturalWidth / this.bgSky.naturalHeight;
      const viewAspect = this.width / this.height;
      let drawW = this.width;
      let drawH = this.height;
      let drawX = 0;
      let drawY = 0;
      if (viewAspect > imgAspect) {
        drawH = this.width / imgAspect;
        drawY = (this.height - drawH) * 0.5;
      } else {
        drawW = this.height * imgAspect;
        drawX = (this.width - drawW) * 0.5;
      }
      ctx.save();
      ctx.globalAlpha = 0.78;
      ctx.drawImage(this.bgSky, drawX, drawY, drawW, drawH);
      ctx.restore();
    }

    // Gentle twinkling star overlay
    for (const s of this.stars) {
      const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(realTimeSec * 1.8 + s.phase));
      ctx.fillStyle = `rgba(255, 240, 200, ${twinkle * 0.7})`;
      ctx.beginPath();
      ctx.arc(s.x * this.width, s.y * this.height, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawCompassWatermark(cx: number, cy: number, radius: number, rotationRad: number, alpha = 0.18): void {
    if (!this.compassSprite.complete || this.compassSprite.naturalWidth === 0) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotationRad);
    ctx.globalAlpha = alpha;
    ctx.drawImage(this.compassSprite, -radius, -radius, radius * 2, radius * 2);
    ctx.restore();
  }

  private drawSun(x: number, y: number, radius: number): void {
    const ctx = this.ctx;
    const glow = ctx.createRadialGradient(x, y, radius * 0.3, x, y, radius * 2.1);
    glow.addColorStop(0, 'rgba(255, 214, 110, 0.55)');
    glow.addColorStop(1, 'rgba(255, 190, 80, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, radius * 2.1, 0, Math.PI * 2);
    ctx.fill();

    if (this.sunSprite.complete && this.sunSprite.naturalWidth > 0) {
      ctx.drawImage(this.sunSprite, x - radius * 1.45, y - radius * 1.45, radius * 2.9, radius * 2.9);
    } else {
      ctx.fillStyle = '#f5c249';
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawPlanetBody(
    x: number,
    y: number,
    radius: number,
    color: string,
    label: string,
    labelOffsetY = -14,
  ): void {
    const ctx = this.ctx;
    ctx.save();
    const grad = ctx.createRadialGradient(x - radius * 0.35, y - radius * 0.35, radius * 0.15, x, y, radius);
    grad.addColorStop(0, '#fff7e4');
    grad.addColorStop(0.35, color);
    grad.addColorStop(1, '#1a120a');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(240, 207, 133, 0.7)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    if (label) {
      ctx.font = '700 12px Spectral, Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(10, 15, 30, 0.78)';
      const tw = ctx.measureText(label).width;
      ctx.fillRect(x - tw * 0.5 - 5, y + labelOffsetY - 10, tw + 10, 15);
      ctx.fillStyle = '#f7e6bf';
      ctx.fillText(label, x, y + labelOffsetY + 1);
    }
    ctx.restore();
  }

  private renderTitleOrrery(
    vp: { cx: number; cy: number; minDim: number },
    realTimeSec: number,
  ): void {
    const ctx = this.ctx;
    const maxR = vp.minDim * 0.44;
    this.drawCompassWatermark(vp.cx, vp.cy, maxR * 0.92, realTimeSec * 0.04, 0.16);

    const orbits = [
      { r: maxR * 0.30, speed: 0.9, color: '#c7b8a3', size: 6 },
      { r: maxR * 0.48, speed: 0.55, color: '#e9c878', size: 8 },
      { r: maxR * 0.68, speed: 0.36, color: '#5fa4e6', size: 9 },
      { r: maxR * 0.90, speed: 0.21, color: '#d96941', size: 8 },
    ];

    for (const o of orbits) {
      ctx.strokeStyle = 'rgba(214, 175, 96, 0.28)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.arc(vp.cx, vp.cy, o.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const a = realTimeSec * o.speed + o.r;
      const px = vp.cx + Math.cos(a) * o.r;
      const py = vp.cy + Math.sin(a) * o.r;
      this.drawPlanetBody(px, py, o.size, o.color, '');
    }

    this.drawSun(vp.cx, vp.cy, Math.max(18, maxR * 0.11));
  }

  // ================= CHAPTER I: EPICYCLES VS HELIOCENTRIC =================
  private renderChapterEpicycles(
    vp: { cx: number; cy: number; minDim: number; x: number; y: number; w: number; h: number },
    state: SimulationState,
  ): void {
    const ctx = this.ctx;
    const R = vp.minDim * 0.40;
    const tDays = state.simTimeDays;

    if (state.modelMode !== this.lastTrailModel) {
      this.marsTrail = [];
      this.lastTrailModel = state.modelMode;
    }

    this.drawCompassWatermark(vp.cx, vp.cy, R * 0.96, 0, 0.11);

    // Outer celestial degree ring
    ctx.strokeStyle = 'rgba(200, 155, 68, 0.38)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(vp.cx, vp.cy, R * 1.05, 0, Math.PI * 2);
    ctx.stroke();

    for (let deg = 0; deg < 360; deg += 30) {
      const rad = (deg * Math.PI) / 180;
      ctx.beginPath();
      ctx.moveTo(vp.cx + Math.cos(rad) * R * 1.01, vp.cy + Math.sin(rad) * R * 1.01);
      ctx.lineTo(vp.cx + Math.cos(rad) * R * 1.08, vp.cy + Math.sin(rad) * R * 1.08);
      ctx.stroke();
    }

    let marsX = vp.cx;
    let marsY = vp.cy;

    if (state.modelMode === 'ptolemaic') {
      // Earth at center
      const earthX = vp.cx;
      const earthY = vp.cy;

      // Sun orbits Earth
      const sunR = R * 0.36;
      const sunAngle = (tDays / 365.25) * Math.PI * 2;
      const sunX = earthX + Math.cos(sunAngle) * sunR;
      const sunY = earthY + Math.sin(sunAngle) * sunR;

      ctx.strokeStyle = 'rgba(240, 207, 133, 0.3)';
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.arc(earthX, earthY, sunR, 0, Math.PI * 2);
      ctx.stroke();

      // Mars Deferent circle
      const deferentR = R * 0.68;
      const deferentAngle = (tDays / 687) * Math.PI * 2;
      const epiCenterX = earthX + Math.cos(deferentAngle) * deferentR;
      const epiCenterY = earthY + Math.sin(deferentAngle) * deferentR;

      ctx.strokeStyle = 'rgba(220, 130, 88, 0.42)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(earthX, earthY, deferentR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Mars Epicycle wheel!
      const epicycleR = R * 0.25;
      const epicycleAngle = (tDays / 365.25) * Math.PI * 2;
      marsX = epiCenterX + Math.cos(epicycleAngle) * epicycleR;
      marsY = epiCenterY + Math.sin(epicycleAngle) * epicycleR;

      ctx.strokeStyle = 'rgba(240, 207, 133, 0.78)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(epiCenterX, epiCenterY, epicycleR, 0, Math.PI * 2);
      ctx.stroke();

      // Deferent arm + Epicycle spoke
      ctx.strokeStyle = 'rgba(240, 207, 133, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(earthX, earthY);
      ctx.lineTo(epiCenterX, epiCenterY);
      ctx.lineTo(marsX, marsY);
      ctx.stroke();

      ctx.fillStyle = '#f0cf85';
      ctx.beginPath();
      ctx.arc(epiCenterX, epiCenterY, 3.5, 0, Math.PI * 2);
      ctx.fill();

      this.drawSun(sunX, sunY, Math.max(10, R * 0.08));
      this.drawPlanetBody(earthX, earthY, Math.max(11, R * 0.085), '#4f9be0', 'Earth (Center)', 24);
      this.drawPlanetBody(marsX, marsY, Math.max(8, R * 0.06), '#de673c', 'Mars (Epicycle)', -14);
    } else {
      // Heliocentric circular model
      const sunX = vp.cx;
      const sunY = vp.cy;
      const earthR = R * 0.46;
      const marsR = R * 0.78;
      const earthAngle = (tDays / 365.25) * Math.PI * 2;
      const marsAngle = (tDays / 687) * Math.PI * 2;

      const earthX = sunX + Math.cos(earthAngle) * earthR;
      const earthY = sunY + Math.sin(earthAngle) * earthR;
      marsX = sunX + Math.cos(marsAngle) * marsR;
      marsY = sunY + Math.sin(marsAngle) * marsR;

      ctx.strokeStyle = 'rgba(95, 164, 230, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(sunX, sunY, earthR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(222, 103, 60, 0.45)';
      ctx.beginPath();
      ctx.arc(sunX, sunY, marsR, 0, Math.PI * 2);
      ctx.stroke();

      // Earth -> Mars line of sight extended to star ring (explains retrograde!)
      const dx = marsX - earthX;
      const dy = marsY - earthY;
      const len = Math.hypot(dx, dy) || 1;
      const skyX = earthX + (dx / len) * R * 1.45;
      const skyY = earthY + (dy / len) * R * 1.45;
      ctx.strokeStyle = 'rgba(240, 207, 133, 0.55)';
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(earthX, earthY);
      ctx.lineTo(skyX, skyY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Show Tycho's selected star-table 8' discrepancy marker on the outer Mars circle
      const obs = TYCHO_MARS_TABLE[state.selectedTychoRow] ?? TYCHO_MARS_TABLE[2];
      const obsRad = (obs.observedLonDeg * Math.PI) / 180;
      const predRad = (obs.circularPredDeg * Math.PI) / 180;
      // Exaggerate 8' visually so students can clearly see the mismatch
      const visualOffset = (obs.errorArcmin / 8.4) * 0.14;
      const tx = sunX + Math.cos(obsRad) * marsR;
      const ty = sunY + Math.sin(obsRad) * marsR;
      const px = sunX + Math.cos(predRad + visualOffset) * (marsR * 0.93);
      const py = sunY + Math.sin(predRad + visualOffset) * (marsR * 0.93);

      ctx.strokeStyle = '#ff6b57';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(px, py);
      ctx.stroke();

      ctx.fillStyle = '#ff6b57';
      ctx.beginPath();
      ctx.arc(tx, ty, 5.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '700 11.5px SpaceMono, monospace';
      ctx.fillStyle = '#ffd2c8';
      ctx.textAlign = 'center';
      ctx.fillText(`Tycho ${obs.errorArcmin.toFixed(1)}' error`, tx, ty - 11);

      this.drawSun(sunX, sunY, Math.max(15, R * 0.11));
      this.drawPlanetBody(earthX, earthY, Math.max(8, R * 0.06), '#4f9be0', 'Earth', -13);
      this.drawPlanetBody(marsX, marsY, Math.max(8, R * 0.06), '#de673c', 'Mars', -13);
    }

    // Record and draw Mars trail
    if (state.showTrails) {
      if (Math.abs(tDays - this.lastTrailTime) > 4) {
        this.marsTrail.push({ x: marsX, y: marsY });
        if (this.marsTrail.length > 160) this.marsTrail.shift();
        this.lastTrailTime = tDays;
      }
      if (this.marsTrail.length > 2) {
        ctx.save();
        ctx.strokeStyle = state.modelMode === 'ptolemaic' ? 'rgba(244, 152, 92, 0.72)' : 'rgba(244, 152, 92, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.marsTrail[0].x, this.marsTrail[0].y);
        for (let i = 1; i < this.marsTrail.length; i++) {
          ctx.lineTo(this.marsTrail[i].x, this.marsTrail[i].y);
        }
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  // ================= CHAPTER II: KEPLER'S ELLIPSES & T^2 = a^3 =================
  private renderChapterKepler(
    vp: { cx: number; cy: number; minDim: number },
    state: SimulationState,
  ): void {
    const ctx = this.ctx;
    const scaleR = vp.minDim * 0.36;
    const e = state.marsEccentricity;
    // Visually amplify eccentricity slightly (2.8x) so students clearly see circular vs oval shape
    const eVis = Math.min(0.68, e * 2.9);
    const aPx = scaleR * 0.85;
    const bPx = aPx * Math.sqrt(1 - eVis * eVis);
    const cPx = aPx * eVis; // focus offset

    // Sun sits at right focus F1
    const centerX = vp.cx - cPx * 0.5;
    const centerY = vp.cy;
    const sunX = centerX + cPx;
    const sunY = centerY;
    const f2X = centerX - cPx;
    const f2Y = centerY;

    this.drawCompassWatermark(sunX, sunY, scaleR * 0.92, 0, 0.1);

    // Reference dashed circle centered on Sun (old broken circular model)
    ctx.strokeStyle = 'rgba(255, 122, 102, 0.35)';
    ctx.setLineDash([5, 6]);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(sunX, sunY, aPx, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Custom Kepler's 3rd Law planet ring (scaled logarithmically so 0.4..5.2 AU fits cleanly)
    const customNorm = 0.25 + (Math.log(state.keplerSemiMajorAU + 0.5) / Math.log(5.7)) * 0.92;
    const customR = scaleR * customNorm;
    ctx.strokeStyle = 'rgba(156, 124, 232, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([3, 5]);
    ctx.beginPath();
    ctx.arc(sunX, sunY, customR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Custom planet moving at true Kepler T = a^(3/2) years
    const periodYears = Math.pow(state.keplerSemiMajorAU, 1.5);
    const customAngle = (state.simTimeDays / (periodYears * 365.25)) * Math.PI * 2;
    const custX = sunX + Math.cos(customAngle) * customR;
    const custY = sunY + Math.sin(customAngle) * customR;
    this.drawPlanetBody(
      custX,
      custY,
      8,
      '#9c7ce8',
      `Test Planet (a=${state.keplerSemiMajorAU.toFixed(2)} AU, T=${periodYears.toFixed(2)} yr)`,
      -14,
    );

    // Mars elliptical orbit
    ctx.strokeStyle = '#f0cf85';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, aPx, bPx, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Equal Areas in Equal Times (2nd Law) wedges
    if (state.showEqualAreas) {
      const drawWedge = (startE: number, endE: number, fill: string) => {
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.moveTo(sunX, sunY);
        const steps = 16;
        for (let i = 0; i <= steps; i++) {
          const ang = startE + ((endE - startE) * i) / steps;
          ctx.lineTo(centerX + Math.cos(ang) * aPx, centerY + Math.sin(ang) * bPx);
        }
        ctx.closePath();
        ctx.fill();
      };
      // Perihelion (fast, wider angle near Sun) vs Aphelion (slow, narrower angle far from Sun)
      drawWedge(-0.34, 0.34, 'rgba(240, 207, 133, 0.22)');
      drawWedge(Math.PI - 0.19, Math.PI + 0.19, 'rgba(95, 164, 230, 0.22)');
    }

    // Focus 2 marker
    if (e > 0.01) {
      ctx.fillStyle = 'rgba(240, 207, 133, 0.7)';
      ctx.beginPath();
      ctx.arc(f2X, f2Y, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '400 11px SpaceMono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('Empty Focus F₂', f2X, f2Y + 15);
    }

    // Tycho Brahe's 5 observed Mars points (located at true e = 0.093)
    const targetEVis = 0.093 * 2.9;
    const targetB = aPx * Math.sqrt(1 - targetEVis * targetEVis);
    const targetC = aPx * targetEVis;
    const targetCenterX = sunX - targetC;
    const matched = Math.abs(e - 0.093) <= 0.012;

    const sampleAngles = [0.4, 1.35, 2.45, 3.8, 5.2];
    for (const ang of sampleAngles) {
      const tx = targetCenterX + Math.cos(ang) * aPx;
      const ty = centerY + Math.sin(ang) * targetB;
      ctx.fillStyle = matched ? '#4be096' : '#ff6b57';
      ctx.beginPath();
      ctx.arc(tx, ty, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0b1122';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Solve Kepler's Equation M = E - e*sin(E) for realistic variable speed
    const meanAnom = ((state.simTimeDays / 687) * Math.PI * 2) % (Math.PI * 2);
    let E = meanAnom;
    for (let k = 0; k < 4; k++) {
      E = E - (E - eVis * Math.sin(E) - meanAnom) / (1 - eVis * Math.cos(E));
    }
    const marsX = centerX + Math.cos(E) * aPx;
    const marsY = centerY + Math.sin(E) * bPx;

    this.drawSun(sunX, sunY, Math.max(14, scaleR * 0.11));
    this.drawPlanetBody(marsX, marsY, 8.5, '#de673c', `Mars (e=${e.toFixed(3)})`, -14);
  }

  // ================= CHAPTER III: GALILEO'S TELESCOPE (JUPITER) =================
  private renderChapterJupiter(
    vp: { cx: number; cy: number; minDim: number; x: number; y: number; w: number; h: number },
    state: SimulationState,
  ): void {
    const ctx = this.ctx;
    const hasPlot = state.progress.jupiterSketches.length > 0;
    const eyepieceR = Math.min(vp.w * 0.39, vp.h * (hasPlot ? 0.32 : 0.38));
    const eyeCx = vp.cx;
    const eyeCy = hasPlot ? vp.y + eyepieceR + 48 : vp.cy + 14;

    // 1. Brass Telescope Eyepiece Circle
    ctx.save();
    ctx.beginPath();
    ctx.arc(eyeCx, eyeCy, eyepieceR, 0, Math.PI * 2);
    ctx.fillStyle = '#060a16';
    ctx.fill();
    ctx.clip();

    // Subtle reticle crosshairs
    ctx.strokeStyle = 'rgba(200, 155, 68, 0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(eyeCx - eyepieceR, eyeCy);
    ctx.lineTo(eyeCx + eyepieceR, eyeCy);
    ctx.moveTo(eyeCx, eyeCy - eyepieceR);
    ctx.lineTo(eyeCx, eyeCy + eyepieceR);
    ctx.stroke();

    const jupiterR = Math.max(18, eyepieceR * 0.145);
    const moons = computeJupiterMoons(state.jupiterTimeDays);
    const maxSpread = eyepieceR * 0.86;

    // Draw moons behind Jupiter first
    for (const m of moons) {
      if (!m.zBehind) continue;
      if (m.eclipsed) continue; // hidden in Jupiter's shadow!
      const mx = eyeCx + m.xNorm * maxSpread;
      const my = eyeCy - 2;
      this.drawMoonDot(mx, my, m.radiusPx, m.color, m.name);
    }

    // Draw Jupiter globe
    if (this.jupiterSprite.complete && this.jupiterSprite.naturalWidth > 0) {
      ctx.drawImage(this.jupiterSprite, eyeCx - jupiterR, eyeCy - jupiterR, jupiterR * 2, jupiterR * 2);
    } else {
      this.drawPlanetBody(eyeCx, eyeCy, jupiterR, '#d8a26a', '');
    }

    // Draw moons in front of Jupiter
    for (const m of moons) {
      if (m.zBehind) continue;
      const mx = eyeCx + m.xNorm * maxSpread;
      const my = eyeCy + 2;
      this.drawMoonDot(mx, my, m.radiusPx, m.color, m.name);
    }

    // Check if any moon is currently eclipsed
    const eclipsedMoon = moons.find((m) => m.eclipsed);
    if (eclipsedMoon) {
      const badgeY = eyeCy - eyepieceR * 0.62;
      const msg = `★ ${eclipsedMoon.name.toUpperCase()} IN ECLIPSE!`;
      ctx.font = '700 12.5px SpaceMono, monospace';
      ctx.textAlign = 'center';
      const tw = ctx.measureText(msg).width;
      ctx.fillStyle = 'rgba(20, 28, 49, 0.88)';
      ctx.beginPath();
      ctx.roundRect(eyeCx - tw * 0.5 - 10, badgeY - 13, tw + 20, 20, 10);
      ctx.fill();
      ctx.strokeStyle = '#f0cf85';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#ffd166';
      ctx.fillText(msg, eyeCx, badgeY + 1);
    }
    ctx.restore();

    // Ornate Brass Bezel Ring around eyepiece
    const bezelGrad = ctx.createLinearGradient(eyeCx - eyepieceR, eyeCy - eyepieceR, eyeCx + eyepieceR, eyeCy + eyepieceR);
    bezelGrad.addColorStop(0, '#f3d68f');
    bezelGrad.addColorStop(0.5, '#9d6e22');
    bezelGrad.addColorStop(1, '#e6be6c');
    ctx.strokeStyle = bezelGrad;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(eyeCx, eyeCy, eyepieceR + 3, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#3c2608';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(eyeCx, eyeCy, eyepieceR + 7, 0, Math.PI * 2);
    ctx.stroke();

    // Eyepiece caption
    ctx.font = '700 13px Spectral, Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f0cf85';
    ctx.fillText(
      `20× Brass Refractor Eyepiece • Night ${Math.floor(state.jupiterTimeDays) + 1} (${(state.jupiterTimeDays % 1 * 24).toFixed(0).padStart(2, '0')}:00h)`,
      eyeCx,
      eyeCy + eyepieceR + 22,
    );

    // 2. Live Orbital Sine-Wave Plot of Logged Sketches (below eyepiece)
    if (hasPlot) {
      const plotW = Math.min(vp.w - 36, 440);
      const plotH = Math.max(66, Math.min(108, vp.y + vp.h - (eyeCy + eyepieceR + 34)));
      if (plotH >= 56) {
        const px = eyeCx - plotW * 0.5;
        const py = eyeCy + eyepieceR + 30;
        ctx.fillStyle = 'rgba(243, 228, 195, 0.92)';
        ctx.strokeStyle = '#c89b44';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(px, py, plotW, plotH, 8);
        ctx.fill();
        ctx.stroke();

        // Center Jupiter vertical axis
        ctx.strokeStyle = 'rgba(143, 41, 34, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(eyeCx, py + 20);
        ctx.lineTo(eyeCx, py + plotH - 8);
        ctx.stroke();

        ctx.font = '700 11.5px SpaceMono, monospace';
        ctx.fillStyle = '#3a2612';
        ctx.textAlign = 'left';
        ctx.fillText('Plotted Moon Orbits (West ← Jupiter → East)', px + 10, py + 14);

        const sketches = state.progress.jupiterSketches.slice(-6);
        const rowStep = (plotH - 28) / Math.max(1, sketches.length);
        sketches.forEach((sk, idx) => {
          const ry = py + 24 + idx * rowStep + rowStep * 0.4;
          ctx.fillStyle = '#6e5235';
          ctx.font = '400 10px SpaceMono, monospace';
          ctx.fillText(`N${sk.night}`, px + 8, ry + 3);
          for (const p of sk.positions) {
            if (p.eclipsed) continue;
            const dotX = eyeCx + p.xNorm * (plotW * 0.36);
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(dotX, ry, 3.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#241607';
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        });
      }
    }
  }

  private drawMoonDot(x: number, y: number, r: number, color: string, label: string): void {
    const ctx = this.ctx;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '700 11px SpaceMono, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f5e4bc';
    ctx.fillText(label[0], x, y + r + 13);
  }

  // ================= CHAPTER IV: PHASES OF VENUS =================
  private renderChapterVenus(
    vp: { cx: number; cy: number; minDim: number; x: number; y: number; w: number; h: number },
    state: SimulationState,
  ): void {
    const ctx = this.ctx;
    const obs = computeVenusObservation(state.venusOrbitDays, state.venusModelMode);
    const wide = vp.w >= vp.h * 1.15;

    const orbitCx = wide ? vp.x + vp.w * 0.34 : vp.cx;
    const orbitCy = wide ? vp.cy : vp.y + vp.h * 0.34;
    const orbitR = wide ? Math.min(vp.w * 0.25, vp.h * 0.36) : Math.min(vp.w * 0.34, vp.h * 0.24);

    const eyeCx = wide ? vp.x + vp.w * 0.74 : vp.cx;
    const eyeCy = wide ? vp.cy : vp.y + vp.h * 0.74;
    const eyeR = wide ? Math.min(vp.w * 0.19, vp.h * 0.30) : Math.min(vp.w * 0.26, vp.h * 0.20);

    // 1. Orbital Geometry Diagram
    const mapX = (u: number) => orbitCx + u * orbitR;
    const mapY = (v: number) => orbitCy + v * orbitR;

    if (state.venusModelMode === 'heliocentric') {
      // Sun at center, Earth on left, Venus inner orbit
      ctx.strokeStyle = 'rgba(95, 164, 230, 0.38)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(orbitCx, orbitCy, orbitR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(240, 207, 133, 0.55)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(orbitCx, orbitCy, orbitR * 0.723, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // Ptolemaic: Earth at center, Sun on right, Venus epicycle trapped between them
      ctx.strokeStyle = 'rgba(240, 207, 133, 0.3)';
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.arc(orbitCx, orbitCy, orbitR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = 'rgba(232, 201, 125, 0.72)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(mapX(0.56), mapY(0), orbitR * 0.26, 0, Math.PI * 2);
      ctx.stroke();
    }

    const sx = mapX(obs.sunX);
    const sy = mapY(obs.sunY);
    const ex = mapX(obs.earthX);
    const ey = mapY(obs.earthY);
    const vx = mapX(obs.venusX);
    const vy = mapY(obs.venusY);

    // Sightline Earth -> Venus
    ctx.strokeStyle = 'rgba(130, 200, 255, 0.55)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(vx, vy);
    ctx.stroke();
    ctx.setLineDash([]);

    this.drawSun(sx, sy, Math.max(12, orbitR * 0.14));
    this.drawPlanetBody(ex, ey, Math.max(8, orbitR * 0.095), '#4f9be0', 'Earth', 20);
    this.drawPlanetBody(vx, vy, Math.max(7, orbitR * 0.085), '#f0d797', 'Venus', -13);

    // 2. Magnified Brass Telescope Eyepiece showing Venus Phase + Apparent Size
    ctx.save();
    ctx.beginPath();
    ctx.arc(eyeCx, eyeCy, eyeR, 0, Math.PI * 2);
    ctx.fillStyle = '#060a16';
    ctx.fill();
    ctx.clip();

    const venusDiscR = Math.max(14, eyeR * 0.66 * obs.apparentScale);
    this.drawVenusPhaseDisc(eyeCx, eyeCy, venusDiscR, obs.illuminatedFraction, obs.waxing);
    ctx.restore();

    // Brass eyepiece ring
    ctx.strokeStyle = '#d4a348';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(eyeCx, eyeCy, eyeR + 2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.font = '700 13px Spectral, Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f5dfaa';
    ctx.fillText(`${obs.phaseLabel} (${Math.round(obs.illuminatedFraction * 100)}% lit)`, eyeCx, eyeCy + eyeR + 21);
  }

  private drawVenusPhaseDisc(
    cx: number,
    cy: number,
    r: number,
    illum: number,
    waxing: boolean,
  ): void {
    const ctx = this.ctx;
    // Unlit dark sphere
    ctx.fillStyle = '#1b2030';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Lit portion using terminator ellipse
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    const litColor = '#f7e5b5';
    const dir = waxing ? 1 : -1;
    // Draw lit half-circle on the sunlit side
    ctx.fillStyle = litColor;
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI * 0.5, Math.PI * 0.5, !waxing);
    ctx.closePath();
    ctx.fill();

    // Terminator ellipse width = |2*illum - 1| * r
    const termW = Math.abs(2 * illum - 1) * r;
    ctx.fillStyle = illum >= 0.5 ? litColor : '#1b2030';
    ctx.beginPath();
    ctx.ellipse(cx, cy, Math.max(0.5, termW), r, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft edge shading
    const shade = ctx.createRadialGradient(cx + dir * r * 0.25, cy - r * 0.2, r * 0.2, cx, cy, r);
    shade.addColorStop(0, 'rgba(255, 252, 236, 0.22)');
    shade.addColorStop(1, 'rgba(10, 12, 22, 0.35)');
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = 'rgba(240, 207, 133, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
}
