import type { OrbitalState, PrismSnapshot, ProjectileData } from './types';

/**
 * Physical scaling constants linking real Earth values (km, km/s)
 * to crisp 2D orbital world coordinates (pixels, seconds).
 */
export const EARTH_RADIUS_PX = 114;
export const MOUNTAIN_HEIGHT_PX = 28;
export const LAUNCH_RADIUS_PX = EARTH_RADIUS_PX + MOUNTAIN_HEIGHT_PX; // 142 px

// Circular velocity at launch radius is tuned to 100 px/s -> period ~8.92s (crisp & watchable!)
export const CIRCULAR_SPEED_SIM = 100;
export const CIRCULAR_SPEED_KMS = 7.91;
export const SIM_PER_KMS = CIRCULAR_SPEED_SIM / CIRCULAR_SPEED_KMS;
export const KMS_PER_SIM = CIRCULAR_SPEED_KMS / CIRCULAR_SPEED_SIM;

// Standard gravitational parameter mu = G * M_earth in simulation units (px^3 / s^2)
export const MU_SIM = CIRCULAR_SPEED_SIM * CIRCULAR_SPEED_SIM * LAUNCH_RADIUS_PX; // 1,420,000
export const ESCAPE_SPEED_KMS = CIRCULAR_SPEED_KMS * Math.SQRT2; // ~11.19 km/s

// Real Earth radius in km for altitude display
export const EARTH_RADIUS_KM = 6371;
// Visual altitude scale so mountain launch looks like high-altitude thought experiment (~200 km)
export const KM_PER_PX = 24;

// Upper-atmosphere wind shear band (between surface and just below clean circular orbit altitude)
export const WIND_INNER_R = EARTH_RADIUS_PX + 4;
export const WIND_OUTER_R = EARTH_RADIUS_PX + 26;

export interface WindShearZone {
  startAngle: number; // radians, 0 = right, -PI/2 = top
  endAngle: number;
  strength: number;   // tangential wind push + drag intensity
  direction: 1 | -1;  // 1 = clockwise, -1 = counter-clockwise
}

export const WIND_SHEAR_ZONES: WindShearZone[] = [
  { startAngle: -0.75, endAngle: 0.55, strength: 1.0, direction: -1 },
  { startAngle: 1.35, endAngle: 2.65, strength: 0.9, direction: 1 },
];

export function isPointInWindShear(dx: number, dy: number): WindShearZone | null {
  const r = Math.hypot(dx, dy);
  if (r < WIND_INNER_R || r > WIND_OUTER_R) return null;
  const angle = Math.atan2(dy, dx);
  for (const zone of WIND_SHEAR_ZONES) {
    if (angle >= zone.startAngle && angle <= zone.endAngle) {
      return zone;
    }
  }
  return null;
}

export function createProjectile(
  id: number,
  speedKms: number,
  angleDeg: number
): ProjectileData {
  // Coordinates are relative to Earth center (0, 0).
  // Mountain peak sits at top (0, -LAUNCH_RADIUS_PX).
  const speedSim = speedKms * SIM_PER_KMS;
  const rad = (-angleDeg * Math.PI) / 180; // positive angle tilts barrel upward (negative y)
  const vx = Math.cos(rad) * speedSim;
  const vy = Math.sin(rad) * speedSim;
  const x = 0;
  const y = -LAUNCH_RADIUS_PX;

  return {
    id,
    x,
    y,
    vx,
    vy,
    launchSpeedKms: speedKms,
    launchAngleDeg: angleDeg,
    trail: [{ x, y, speedKms, inWind: false }],
    sweptAngleRad: 0,
    lastAngleRad: Math.atan2(y, x),
    orbitsCompleted: 0,
    maxRadius: LAUNCH_RADIUS_PX,
    minRadius: LAUNCH_RADIUS_PX,
    active: true,
    crashed: false,
    escaped: false,
    classification: 'suborbital',
    classifiedLocked: false,
    inWindShear: false,
    windWarningTimer: 0,
    age: 0,
  };
}

function computeAccel(
  x: number,
  y: number,
  vx: number,
  vy: number,
  windEnabled: boolean
): { ax: number; ay: number; inWind: boolean } {
  const r2 = x * x + y * y;
  const r = Math.sqrt(r2);
  const invR3 = 1 / Math.max(r2 * r, 1);
  let ax = -MU_SIM * x * invR3;
  let ay = -MU_SIM * y * invR3;

  let inWind = false;
  if (windEnabled) {
    const zone = isPointInWindShear(x, y);
    if (zone) {
      inWind = true;
      // Gentle atmospheric drag proportional to velocity + subtle tangential wind shear
      const altitudeFactor = 1 - (r - WIND_INNER_R) / (WIND_OUTER_R - WIND_INNER_R);
      const dragCoeff = 0.24 * zone.strength * Math.max(0.15, altitudeFactor);
      ax += -vx * dragCoeff;
      ay += -vy * dragCoeff;

      // Tangential swirl push
      const tx = (-y / r) * zone.direction;
      const ty = (x / r) * zone.direction;
      ax += tx * 14 * zone.strength;
      ay += ty * 14 * zone.strength;
    }
  }
  return { ax, ay, inWind };
}

export interface StepResult {
  newlyClassified?: OrbitalState;
  crashedNow: boolean;
  enteredWindNow: boolean;
}

/**
 * Advances a projectile using symplectic Velocity Verlet substeps
 * so circular & elliptical orbits stay numerically rock-solid.
 */
export function stepProjectile(
  p: ProjectileData,
  dt: number,
  windEnabled: boolean
): StepResult {
  if (!p.active) {
    return { crashedNow: false, enteredWindNow: false };
  }

  const substeps = 4;
  const h = dt / substeps;
  let enteredWindNow = false;
  let crashedNow = false;
  let newlyClassified: OrbitalState | undefined;

  for (let i = 0; i < substeps; i++) {
    const a0 = computeAccel(p.x, p.y, p.vx, p.vy, windEnabled);
    if (a0.inWind && !p.inWindShear) {
      enteredWindNow = true;
    }
    p.inWindShear = a0.inWind;

    // Velocity Verlet
    const nx = p.x + p.vx * h + 0.5 * a0.ax * h * h;
    const ny = p.y + p.vy * h + 0.5 * a0.ay * h * h;
    const vxMid = p.vx + a0.ax * h;
    const vyMid = p.vy + a0.ay * h;
    const a1 = computeAccel(nx, ny, vxMid, vyMid, windEnabled);

    p.x = nx;
    p.y = ny;
    p.vx = p.vx + 0.5 * (a0.ax + a1.ax) * h;
    p.vy = p.vy + 0.5 * (a0.ay + a1.ay) * h;
    p.age += h;

    const r = Math.hypot(p.x, p.y);
    if (r > p.maxRadius) p.maxRadius = r;
    if (r < p.minRadius) p.minRadius = r;

    // Track swept angle around Earth
    const curAngle = Math.atan2(p.y, p.x);
    let dAngle = curAngle - p.lastAngleRad;
    if (dAngle > Math.PI) dAngle -= Math.PI * 2;
    if (dAngle < -Math.PI) dAngle += Math.PI * 2;
    p.sweptAngleRad += dAngle;
    p.lastAngleRad = curAngle;

    const completed = Math.floor(Math.abs(p.sweptAngleRad) / (Math.PI * 2));
    if (completed > p.orbitsCompleted) {
      p.orbitsCompleted = completed;
    }

    // Surface collision check
    if (r <= EARTH_RADIUS_PX) {
      p.active = false;
      p.crashed = true;
      crashedNow = true;
      // Snap to surface
      p.x = (p.x / r) * EARTH_RADIUS_PX;
      p.y = (p.y / r) * EARTH_RADIUS_PX;
      if (!p.classifiedLocked) {
        p.classification = 'suborbital';
        p.classifiedLocked = true;
        newlyClassified = 'suborbital';
      }
      break;
    }

    // Specific orbital energy & eccentricity
    const v2 = p.vx * p.vx + p.vy * p.vy;
    const energy = 0.5 * v2 - MU_SIM / r;
    const hAng = p.x * p.vy - p.y * p.vx;
    const eccSq = Math.max(0, 1 + (2 * energy * hAng * hAng) / (MU_SIM * MU_SIM));
    const ecc = Math.sqrt(eccSq);

    // Check Escape Velocity
    if (energy >= -120 && r > 395 && (p.x * p.vx + p.y * p.vy) > 0) {
      if (!p.classifiedLocked) {
        p.classification = 'escape';
        p.classifiedLocked = true;
        p.escaped = true;
        newlyClassified = 'escape';
      }
      if (r > 900) {
        p.active = false;
        break;
      }
    } else if (!p.classifiedLocked && Math.abs(p.sweptAngleRad) >= Math.PI * 1.92) {
      // Completed nearly a full revolution without crashing!
      const shapeRatio = (p.maxRadius - p.minRadius) / Math.max(1, p.maxRadius + p.minRadius);
      const effectiveEcc = Math.max(ecc, shapeRatio);
      if (effectiveEcc < 0.14) {
        p.classification = 'circular';
      } else {
        p.classification = 'elliptical';
      }
      p.classifiedLocked = true;
      newlyClassified = p.classification;
    } else if (!p.classifiedLocked) {
      // Live preview classification while in flight
      if (energy >= 0) {
        p.classification = 'escape';
      } else if (ecc < 0.14) {
        p.classification = 'circular';
      } else if (p.maxRadius > LAUNCH_RADIUS_PX * 1.28) {
        p.classification = 'elliptical';
      } else {
        p.classification = 'suborbital';
      }
    }
  }

  // Record trail point
  const last = p.trail[p.trail.length - 1];
  if (!last || Math.hypot(p.x - last.x, p.y - last.y) >= 4.5) {
    p.trail.push({
      x: p.x,
      y: p.y,
      speedKms: Math.hypot(p.vx, p.vy) * KMS_PER_SIM,
      inWind: p.inWindShear,
    });
    if (p.trail.length > 420) {
      p.trail.shift();
    }
  }

  return { newlyClassified, crashedNow, enteredWindNow };
}

/**
 * Generates a short predicted aim guide arc from the cannon muzzle.
 */
export function predictShortArc(
  speedKms: number,
  angleDeg: number,
  windEnabled: boolean,
  steps = 28
): Array<{ x: number; y: number }> {
  const ghost = createProjectile(-1, speedKms, angleDeg);
  const pts: Array<{ x: number; y: number }> = [{ x: ghost.x, y: ghost.y }];
  for (let i = 0; i < steps; i++) {
    stepProjectile(ghost, 0.065, windEnabled);
    pts.push({ x: ghost.x, y: ghost.y });
    if (!ghost.active) break;
  }
  return pts;
}

/**
 * Computes relative surface gravity g (1.00g at Earth surface, falling off as 1/r^2).
 */
export function computeGravityG(rPx: number): number {
  const ratio = EARTH_RADIUS_PX / Math.max(rPx, EARTH_RADIUS_PX);
  return ratio * ratio;
}

export function computeAltitudeKm(rPx: number): number {
  return Math.max(0, Math.round((rPx - EARTH_RADIUS_PX) * KM_PER_PX));
}

/**
 * Twin-Prism Optics Simulation Math:
 * Optimal Prism 1 angle (~22 deg) cleanly splits incoming white beam into 7 spectral rays.
 * Optimal Prism 2 angle (~-22 deg, inverted) recombines the rainbow back into pure white light!
 */
export const TARGET_PRISM1_DEG = 22;
export const TARGET_PRISM2_DEG = -22;

export function evaluatePrismOptics(p1Deg: number, p2Deg: number): PrismSnapshot {
  const err1 = Math.abs(p1Deg - TARGET_PRISM1_DEG);
  const err2 = Math.abs(p2Deg - TARGET_PRISM2_DEG);

  // Split quality reaches 1.0 within 4 deg of target
  const splitQuality = Math.max(0, Math.min(1, 1 - Math.max(0, err1 - 3) / 28));
  // Recombination requires good split AND Prism 2 aligned near -22 deg
  const align2 = Math.max(0, Math.min(1, 1 - Math.max(0, err2 - 3) / 28));
  const recombineQuality = splitQuality * align2;
  const solved = splitQuality >= 0.88 && recombineQuality >= 0.85;

  return {
    prism1AngleDeg: p1Deg,
    prism2AngleDeg: p2Deg,
    splitQuality,
    recombineQuality,
    solved,
  };
}
