import type { IslandConfig, IslandTradeResult } from './types';

export function drawPPFChart(
  canvas: HTMLCanvasElement,
  island: IslandConfig,
  result: IslandTradeResult,
  canShip: boolean,
  pulsePhase: number
): void {
  const rect = canvas.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetW = Math.round(rect.width * dpr);
  const targetH = Math.round(rect.height * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.save();
  ctx.scale(dpr, dpr);

  const w = rect.width;
  const h = rect.height;

  // Warm parchment chart background
  ctx.fillStyle = '#fbf5e6';
  ctx.fillRect(0, 0, w, h);

  const padL = 34;
  const padR = 14;
  const padT = 14;
  const padB = 26;
  const plotW = Math.max(20, w - padL - padR);
  const plotH = Math.max(20, h - padT - padB);

  // Give 22% headroom beyond max so post-trade points visibly sit OUTSIDE the PPF!
  const xMax = island.maxLaptops * 1.24;
  const yMax = island.maxCoffee * 1.24;

  const toX = (laptops: number) => padL + (laptops / xMax) * plotW;
  const toY = (coffee: number) => padT + plotH - (coffee / yMax) * plotH;

  // Subtle nautical grid lines
  ctx.strokeStyle = 'rgba(120, 96, 68, 0.14)';
  ctx.lineWidth = 1;
  for (let i = 1; i <= 4; i++) {
    const gx = padL + (plotW * i) / 4;
    const gy = padT + (plotH * i) / 4;
    ctx.beginPath();
    ctx.moveTo(gx, padT);
    ctx.lineTo(gx, padT + plotH);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(padL, gy);
    ctx.lineTo(padL + plotW, gy);
    ctx.stroke();
  }

  // Shaded "Solo Feasible" triangle under PPF
  const pTopY = toY(island.maxCoffee);
  const pRightX = toX(island.maxLaptops);
  const originX = toX(0);
  const originY = toY(0);

  ctx.fillStyle =
    island.id === 'A' ? 'rgba(31, 122, 140, 0.13)' : 'rgba(200, 90, 50, 0.13)';
  ctx.beginPath();
  ctx.moveTo(originX, originY);
  ctx.lineTo(originX, pTopY);
  ctx.lineTo(pRightX, originY);
  ctx.closePath();
  ctx.fill();

  // Golden subtle glow outside the PPF when gaining
  if (result.isGaining) {
    ctx.fillStyle = 'rgba(244, 185, 66, 0.12)';
    ctx.beginPath();
    ctx.moveTo(originX, pTopY);
    ctx.lineTo(pRightX, originY);
    ctx.lineTo(padL + plotW, originY);
    ctx.lineTo(padL + plotW, padT);
    ctx.lineTo(originX, padT);
    ctx.closePath();
    ctx.fill();
  }

  // Axes
  ctx.strokeStyle = '#4a3a2a';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(originX, padT);
  ctx.lineTo(originX, originY);
  ctx.lineTo(padL + plotW, originY);
  ctx.stroke();

  // PPF Curve Line
  ctx.strokeStyle = island.accentColor;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(originX, pTopY);
  ctx.lineTo(pRightX, originY);
  ctx.stroke();

  // Axis end-cap numbers (max Coffee on Y, max Laptops on X)
  ctx.fillStyle = '#5a4633';
  ctx.font = '700 10px "VarelaRound", sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(island.maxCoffee), originX - 5, pTopY);
  ctx.fillText('0', originX - 5, originY);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(String(island.maxLaptops), pRightX, originY + 4);

  // Axis labels
  ctx.fillStyle = '#3b2d20';
  ctx.font = '700 10px "VarelaRound", sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  ctx.fillText('Laptops →', padL + plotW, originY + 13);

  ctx.save();
  ctx.translate(10, padT + plotH * 0.48);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Coffee ↑', 0, 0);
  ctx.restore();

  // "BEYOND PPF" subtle watermark in upper-right when gaining
  ctx.fillStyle = result.isGaining
    ? 'rgba(180, 118, 12, 0.85)'
    : 'rgba(120, 96, 68, 0.42)';
  ctx.font = '700 9px "VarelaRound", sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  ctx.fillText(
    result.isGaining ? '★ BEYOND SOLO!' : 'Beyond Solo Zone',
    padL + plotW - 3,
    padT + 2
  );

  // 1. Solo Point (Gray hollow circle)
  const soloX = toX(result.soloLaptops);
  const soloY = toY(result.soloCoffee);
  ctx.fillStyle = '#e7dcc6';
  ctx.strokeStyle = '#6c5c4c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(soloX, soloY, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 2. Production Point (Navy dot)
  const prodX = toX(result.producedLaptops);
  const prodY = toY(result.producedCoffee);
  ctx.fillStyle = '#23395d';
  ctx.beginPath();
  ctx.arc(prodX, prodY, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // 3. Post-Trade Consumption Point (if trading)
  if (canShip) {
    const consX = toX(result.consumedLaptops);
    const consY = toY(result.consumedCoffee);

    // Dashed trade vector arrow from Production -> Consumption
    ctx.save();
    ctx.strokeStyle = '#d98218';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(prodX, prodY);
    ctx.lineTo(consX, consY);
    ctx.stroke();
    ctx.restore();

    // Pulsing gold halo around Consumption Point
    const pulseR = 9 + Math.sin(pulsePhase * 4) * 2.5;
    ctx.fillStyle = 'rgba(244, 185, 66, 0.35)';
    ctx.beginPath();
    ctx.arc(consX, consY, pulseR, 0, Math.PI * 2);
    ctx.fill();

    // Star / bright gold dot
    ctx.fillStyle = '#f5a623';
    ctx.strokeStyle = '#4a2b07';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(consX, consY, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Callout label near Consumption Point
    const labelText = `(${result.consumedLaptops}, ${result.consumedCoffee})`;
    ctx.font = '700 10px "VarelaRound", sans-serif';
    const tw = ctx.measureText(labelText).width;
    let lx = consX + 7;
    if (lx + tw + 4 > padL + plotW) lx = consX - tw - 9;
    let ly = consY - 12;
    if (ly < padT + 14) ly = consY + 8;

    ctx.fillStyle = 'rgba(255, 250, 236, 0.92)';
    ctx.fillRect(lx - 2, ly - 1, tw + 4, 13);
    ctx.fillStyle = '#9c5206';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(labelText, lx, ly);
  } else {
    // Label solo point
    ctx.fillStyle = '#6c5c4c';
    ctx.font = '700 9px "VarelaRound", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText('Solo', soloX + 6, soloY - 2);
  }

  ctx.restore();
}
