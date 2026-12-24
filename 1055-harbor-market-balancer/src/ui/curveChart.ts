import { CurveTab, EconomicsSnapshot, RoundConfig } from '../types';

/**
 * Renders glowing Private vs. Social Cost/Benefit curves, shaded Deadweight Loss (DWL),
 * and an animated Balance Scale Fulcrum onto the HUD equilibrium canvas.
 */
export function renderCurveChart(
  canvas: HTMLCanvasElement,
  tab: CurveTab,
  snap: EconomicsSnapshot,
  round: RoundConfig,
  timeSec: number
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cssW = canvas.clientWidth || 340;
  const cssH = canvas.clientHeight || 184;
  const targetW = Math.round(cssW * dpr);
  const targetH = Math.round(cssH * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, cssW, cssH);

  // Subtle infographic grid
  const padL = 32;
  const padR = 16;
  const padT = 22;
  const padB = 34;
  const chartW = Math.max(120, cssW - padL - padR - 86); // Leave right side for Balance Scale Fulcrum
  const chartH = Math.max(80, cssH - padT - padB);

  ctx.strokeStyle = 'rgba(72, 202, 228, 0.1)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const gx = padL + (chartW * i) / 4;
    const gy = padT + (chartH * i) / 4;
    ctx.beginPath();
    ctx.moveTo(gx, padT);
    ctx.lineTo(gx, padT + chartH);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(padL, gy);
    ctx.lineTo(padL + chartW, gy);
    ctx.stroke();
  }

  // Axes
  ctx.strokeStyle = 'rgba(180, 224, 240, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padL, padT);
  ctx.lineTo(padL, padT + chartH);
  ctx.lineTo(padL + chartW, padT + chartH);
  ctx.stroke();

  const toX = (q: number) => padL + q * chartW;
  const toY = (p: number) => padT + (1 - p) * chartH;

  ctx.font = '700 10px ChakraPetch, sans-serif';
  ctx.fillStyle = '#9ec3d8';
  ctx.fillText('Price / Cost ($)', padL - 2, padT - 7);
  ctx.fillText('Quantity (Q)', padL + chartW - 56, padT + chartH + 22);

  if (tab === 'smoke') {
    drawSmokeCurves(ctx, toX, toY, snap, timeSec);
  } else if (tab === 'lighthouse') {
    drawLighthouseCurves(ctx, toX, toY, snap, round, timeSec);
  } else {
    drawClinicCurves(ctx, toX, toY, snap, round, timeSec);
  }

  // Right-side Balance Scale Fulcrum
  const scaleCx = padL + chartW + 46;
  const scaleCy = padT + chartH * 0.56;
  drawBalanceFulcrum(ctx, scaleCx, scaleCy, snap.balanceTilt, snap.isBalanced, timeSec);

  ctx.restore();
}

function drawGlowingLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  glowColor: string,
  dashed = false,
  width = 2.4
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = 10;
  if (dashed) ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

function drawSmokeCurves(
  ctx: CanvasRenderingContext2D,
  toX: (q: number) => number,
  toY: (p: number) => number,
  snap: EconomicsSnapshot,
  timeSec: number
): void {
  // Demand curve: P = 0.96 - 0.72 * Q
  const dem = (q: number) => 0.96 - 0.72 * q;
  // Marginal Social Cost (MSC): P = 0.24 + 0.72 * Q (intersects demand at Q=0.50, P=0.60)
  const msc = (q: number) => 0.24 + 0.72 * q;
  // Current Private + Tax curve: shifts so it intersects demand at snap.smokeQCur
  const curShift = dem(snap.smokeQCur) - (0.04 + 0.72 * snap.smokeQCur);
  const mpcCur = (q: number) => Math.max(0.02, Math.min(0.98, 0.04 + curShift + 0.72 * q));

  const qSoc = snap.smokeQSoc;
  const qCur = snap.smokeQCur;

  // Shaded Deadweight Loss (DWL) triangle between qSoc and qCur
  if (Math.abs(qCur - qSoc) > 0.025) {
    ctx.save();
    ctx.fillStyle = 'rgba(251, 113, 133, 0.26)';
    ctx.beginPath();
    ctx.moveTo(toX(qSoc), toY(dem(qSoc)));
    ctx.lineTo(toX(qCur), toY(dem(qCur)));
    ctx.lineTo(toX(qCur), toY(msc(qCur)));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Demand (MB)
  drawGlowingLine(ctx, toX(0.08), toY(dem(0.08)), toX(0.92), toY(dem(0.92)), '#cbd5e1', 'rgba(203,213,225,0.4)', false, 1.8);
  // Social Cost (MSC) - Glowing Cyan/Emerald
  const aligned = Math.abs(qCur - qSoc) < 0.055;
  const socialCol = aligned ? '#34d399' : '#22d3ee';
  drawGlowingLine(ctx, toX(0.08), toY(msc(0.08)), toX(0.90), toY(msc(0.90)), socialCol, socialCol, false, 2.8);
  // Private Cost + Policy (MPC+Tax) - Glowing Coral/Amber
  drawGlowingLine(
    ctx,
    toX(0.08),
    toY(mpcCur(0.08)),
    toX(0.92),
    toY(mpcCur(0.92)),
    aligned ? '#34d399' : '#fb7185',
    aligned ? '#34d399' : '#fb7185',
    true,
    2.4
  );

  // Equilibrium dots
  const pulse = 1 + 0.16 * Math.sin(timeSec * 5);
  drawDot(ctx, toX(qSoc), toY(dem(qSoc)), 4.5 * pulse, socialCol, 'Social Opt');
  drawDot(ctx, toX(qCur), toY(dem(qCur)), 4.5, aligned ? '#34d399' : '#fbbf24', aligned ? '' : 'Now');

  // Legend
  ctx.font = '700 9px ChakraPetch, sans-serif';
  ctx.fillStyle = socialCol;
  ctx.fillText('MSC (Social)', toX(0.04), toY(0.93));
  ctx.fillStyle = '#fb7185';
  ctx.fillText('MPC+Fee', toX(0.55), toY(0.06));
}

function drawLighthouseCurves(
  ctx: CanvasRenderingContext2D,
  toX: (q: number) => number,
  toY: (p: number) => number,
  snap: EconomicsSnapshot,
  round: RoundConfig,
  timeSec: number
): void {
  if (!round.unlockLighthouse) {
    ctx.fillStyle = '#94b8cf';
    ctx.font = '700 12px ChakraPetch, sans-serif';
    ctx.fillText('Unlocks in Round 2', toX(0.18), toY(0.54));
    ctx.font = '400 11px VarelaRound, sans-serif';
    ctx.fillText('Public Goods & Free-Riders', toX(0.14), toY(0.38));
    return;
  }

  // Marginal Cost of Lighthouse beam (flat MC = 0.48)
  drawGlowingLine(ctx, toX(0.06), toY(0.48), toX(0.92), toY(0.48), '#cbd5e1', 'rgba(203,213,225,0.3)', false, 1.8);
  // Summed Social Marginal Benefit (SMB) across all ships
  const smb = (q: number) => 0.94 - 0.62 * q; // intersects MC=0.48 at Q=0.74
  const qOpt = 0.74;
  const qCur = Math.max(0.08, Math.min(0.90, snap.lighthouseCur * qOpt));

  // Private Voluntary Benefit (Free-rider: near zero!)
  drawGlowingLine(ctx, toX(0.06), toY(0.34), toX(0.50), toY(0.08), '#fb7185', '#fb7185', true, 2.1);

  const aligned = Math.abs(snap.lighthouseCur - 1) < 0.16;
  const socialCol = aligned ? '#34d399' : '#22d3ee';
  drawGlowingLine(ctx, toX(0.06), toY(smb(0.06)), toX(0.92), toY(smb(0.92)), socialCol, socialCol, false, 2.8);

  // Shaded DWL for under-provision
  if (Math.abs(qCur - qOpt) > 0.04) {
    ctx.save();
    ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
    ctx.beginPath();
    ctx.moveTo(toX(qOpt), toY(0.48));
    ctx.lineTo(toX(qCur), toY(0.48));
    ctx.lineTo(toX(qCur), toY(smb(qCur)));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Current funding vertical bar
  drawGlowingLine(ctx, toX(qCur), toY(0.04), toX(qCur), toY(0.86), aligned ? '#34d399' : '#fbbf24', '#fbbf24', true, 2);

  const pulse = 1 + 0.15 * Math.sin(timeSec * 5);
  drawDot(ctx, toX(qOpt), toY(0.48), 4.5 * pulse, socialCol, 'Optimal');
  drawDot(ctx, toX(qCur), toY(0.48), 4.5, aligned ? '#34d399' : '#fbbf24', '');

  ctx.font = '700 9px ChakraPetch, sans-serif';
  ctx.fillStyle = socialCol;
  ctx.fillText('Social Benefit (All Ships)', toX(0.06), toY(0.92));
  ctx.fillStyle = '#fb7185';
  ctx.fillText('Solo Captain (Free-Ride)', toX(0.06), toY(0.08));
}

function drawClinicCurves(
  ctx: CanvasRenderingContext2D,
  toX: (q: number) => number,
  toY: (p: number) => number,
  snap: EconomicsSnapshot,
  round: RoundConfig,
  timeSec: number
): void {
  if (!round.unlockClinic) {
    ctx.fillStyle = '#94b8cf';
    ctx.font = '700 12px ChakraPetch, sans-serif';
    ctx.fillText('Unlocks in Round 3', toX(0.18), toY(0.54));
    ctx.font = '400 11px VarelaRound, sans-serif';
    ctx.fillText('Positive Externalities & Rebates', toX(0.10), toY(0.38));
    return;
  }

  // Supply (MC): P = 0.12 + 0.68 * Q
  const mc = (q: number) => 0.12 + 0.68 * q;
  // Marginal Social Benefit (MSB): intersects MC at Q = snap.clinicQSoc (0.78)
  const msbAtOpt = mc(snap.clinicQSoc);
  const msb = (q: number) => msbAtOpt + 0.68 * (snap.clinicQSoc - q);
  // Private Benefit + Rebate: intersects MC at snap.clinicQCur
  const mpbAtCur = mc(snap.clinicQCur);
  const mpbCur = (q: number) => Math.max(0.04, Math.min(0.98, mpbAtCur + 0.68 * (snap.clinicQCur - q)));

  const qSoc = snap.clinicQSoc;
  const qCur = snap.clinicQCur;
  const aligned = Math.abs(qCur - qSoc) < 0.06;
  const socialCol = aligned ? '#34d399' : '#22d3ee';

  // DWL triangle
  if (Math.abs(qCur - qSoc) > 0.03) {
    ctx.save();
    ctx.fillStyle = 'rgba(52, 211, 153, 0.24)';
    ctx.beginPath();
    ctx.moveTo(toX(qSoc), toY(mc(qSoc)));
    ctx.lineTo(toX(qCur), toY(mc(qCur)));
    ctx.lineTo(toX(qCur), toY(msb(qCur)));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawGlowingLine(ctx, toX(0.08), toY(mc(0.08)), toX(0.92), toY(mc(0.92)), '#cbd5e1', 'rgba(203,213,225,0.35)', false, 1.8);
  drawGlowingLine(ctx, toX(0.12), toY(Math.min(0.96, msb(0.12))), toX(0.92), toY(Math.max(0.04, msb(0.92))), socialCol, socialCol, false, 2.8);
  drawGlowingLine(
    ctx,
    toX(0.08),
    toY(mpbCur(0.08)),
    toX(0.88),
    toY(mpbCur(0.88)),
    aligned ? '#34d399' : '#fb7185',
    aligned ? '#34d399' : '#fb7185',
    true,
    2.4
  );

  const pulse = 1 + 0.15 * Math.sin(timeSec * 5);
  drawDot(ctx, toX(qSoc), toY(mc(qSoc)), 4.5 * pulse, socialCol, 'Social Opt');
  drawDot(ctx, toX(qCur), toY(mc(qCur)), 4.5, aligned ? '#34d399' : '#fbbf24', aligned ? '' : 'Now');

  ctx.font = '700 9px ChakraPetch, sans-serif';
  ctx.fillStyle = socialCol;
  ctx.fillText('MSB (Herd Benefit)', toX(0.30), toY(0.92));
  ctx.fillStyle = '#fb7185';
  ctx.fillText('MPB+Rebate', toX(0.05), toY(0.08));
}

function drawDot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  label: string
): void {
  ctx.save();
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#061522';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  if (label) {
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#e8f6ff';
    ctx.font = '700 9px ChakraPetch, sans-serif';
    ctx.fillText(label, x + 6, y - 4);
  }
  ctx.restore();
}

function drawBalanceFulcrum(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  tilt: number,
  isBalanced: boolean,
  timeSec: number
): void {
  ctx.save();
  const accent = isBalanced ? '#34d399' : Math.abs(tilt) < 0.3 ? '#fbbf24' : '#fb7185';

  // Fulcrum base triangle
  ctx.fillStyle = 'rgba(148, 210, 189, 0.25)';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx - 14, cy + 28);
  ctx.lineTo(cx + 14, cy + 28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tilting beam
  const wobble = isBalanced ? Math.sin(timeSec * 2.5) * 0.02 : Math.sin(timeSec * 4) * 0.04;
  const angle = Math.max(-0.42, Math.min(0.42, tilt * 0.4 + wobble));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  ctx.strokeStyle = accent;
  ctx.shadowColor = accent;
  ctx.shadowBlur = isBalanced ? 12 : 6;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-28, 0);
  ctx.lineTo(28, 0);
  ctx.stroke();

  // Left pan (Private)
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#fb7185';
  ctx.beginPath();
  ctx.arc(-28, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Right pan (Social)
  ctx.fillStyle = '#22d3ee';
  ctx.beginPath();
  ctx.arc(28, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Pivot cap
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Labels
  ctx.font = '700 9px ChakraPetch, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#9ec3d8';
  ctx.fillText('FULCRUM', cx, cy - 34);
  ctx.fillStyle = accent;
  ctx.fillText(isBalanced ? 'BALANCED' : 'OFF-BALANCE', cx, cy + 42);
  ctx.restore();
}
