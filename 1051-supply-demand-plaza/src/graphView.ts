import { formatPrice } from './econ';
import type { MarketMetrics } from './types';

const SVG_NS = 'http://www.w3.org/2000/svg';

// Plot coordinates inside viewBox 0 0 460 285
const MARGIN = { left: 56, right: 24, top: 20, bottom: 38 };
const PLOT_W = 460 - MARGIN.left - MARGIN.right; // 380
const PLOT_H = 285 - MARGIN.top - MARGIN.bottom; // 227

function el<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number> = {},
  text?: string,
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, String(v));
  }
  if (text !== undefined) node.textContent = text;
  return node;
}

export class GraphView {
  private svg: SVGSVGElement;
  private onDragPrice: (price: number) => void;
  private currentMetrics: MarketMetrics | null = null;
  private dragging = false;

  constructor(svg: SVGSVGElement, onDragPrice: (price: number) => void) {
    this.svg = svg;
    this.onDragPrice = onDragPrice;
    this.bindPointerDrag();
  }

  private qToX(q: number, maxQty: number): number {
    return MARGIN.left + (Math.max(0, Math.min(maxQty, q)) / maxQty) * PLOT_W;
  }

  private pToY(p: number, maxPrice: number): number {
    return MARGIN.top + (1 - Math.max(0, Math.min(maxPrice, p)) / maxPrice) * PLOT_H;
  }

  private yToP(clientY: number): number | null {
    if (!this.currentMetrics) return null;
    const rect = this.svg.getBoundingClientRect();
    if (rect.height <= 0) return null;
    const svgY = ((clientY - rect.top) / rect.height) * 285;
    const norm = 1 - (svgY - MARGIN.top) / PLOT_H;
    const { maxPrice, priceStep } = this.currentMetrics.good;
    const raw = Math.max(priceStep, Math.min(maxPrice - priceStep, norm * maxPrice));
    return Math.round(raw / priceStep) * priceStep;
  }

  private bindPointerDrag(): void {
    const startDrag = (e: PointerEvent) => {
      if (!this.currentMetrics || this.currentMetrics.policy === 'free') return;
      const target = e.target as Element | null;
      if (!target || !target.closest('#svg-price-line-group')) return;
      this.dragging = true;
      this.svg.setPointerCapture(e.pointerId);
      const p = this.yToP(e.clientY);
      if (p !== null) this.onDragPrice(p);
    };

    const moveDrag = (e: PointerEvent) => {
      if (!this.dragging) return;
      const p = this.yToP(e.clientY);
      if (p !== null) this.onDragPrice(p);
    };

    const endDrag = (e: PointerEvent) => {
      if (!this.dragging) return;
      this.dragging = false;
      try {
        this.svg.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if capture already released
      }
    };

    this.svg.addEventListener('pointerdown', startDrag);
    this.svg.addEventListener('pointermove', moveDrag);
    this.svg.addEventListener('pointerup', endDrag);
    this.svg.addEventListener('pointercancel', endDrag);
  }

  /** Clip a linear curve P = intercept + slope * Q to the plot box [0..maxQty] x [0..maxPrice] */
  private clipLine(
    intercept: number,
    slope: number,
    maxQty: number,
    maxPrice: number,
  ): { q0: number; p0: number; q1: number; p1: number } | null {
    const pts: Array<{ q: number; p: number }> = [];
    const addIfValid = (q: number, p: number) => {
      if (q >= -0.01 && q <= maxQty + 0.01 && p >= -0.01 && p <= maxPrice + 0.01) {
        const cq = Math.max(0, Math.min(maxQty, q));
        const cp = Math.max(0, Math.min(maxPrice, p));
        if (!pts.some((pt) => Math.abs(pt.q - cq) < 0.2 && Math.abs(pt.p - cp) < 0.2)) {
          pts.push({ q: cq, p: cp });
        }
      }
    };

    // Intersections with Q=0, Q=maxQty
    addIfValid(0, intercept);
    addIfValid(maxQty, intercept + slope * maxQty);

    // Intersections with P=0, P=maxPrice
    if (Math.abs(slope) > 1e-6) {
      addIfValid((0 - intercept) / slope, 0);
      addIfValid((maxPrice - intercept) / slope, maxPrice);
    }

    if (pts.length < 2) return null;
    pts.sort((a, b) => a.q - b.q);
    return { q0: pts[0].q, p0: pts[0].p, q1: pts[pts.length - 1].q, p1: pts[pts.length - 1].p };
  }

  public render(m: MarketMetrics): void {
    this.currentMetrics = m;
    const { good } = m;
    const maxP = good.maxPrice;
    const maxQ = good.maxQty;

    this.svg.innerHTML = '';

    // Background plot area
    this.svg.appendChild(
      el('rect', {
        x: MARGIN.left,
        y: MARGIN.top,
        width: PLOT_W,
        height: PLOT_H,
        rx: 6,
        fill: '#fdfaf3',
        stroke: '#e5dac7',
        'stroke-width': 1.5,
      }),
    );

    // Subtle grid lines & ticks
    const ySteps = 4;
    for (let i = 0; i <= ySteps; i++) {
      const pVal = (maxP / ySteps) * i;
      const y = this.pToY(pVal, maxP);
      if (i > 0 && i < ySteps) {
        this.svg.appendChild(
          el('line', {
            x1: MARGIN.left,
            y1: y,
            x2: MARGIN.left + PLOT_W,
            y2: y,
            stroke: '#ede5d8',
            'stroke-width': 1,
          }),
        );
      }
      this.svg.appendChild(
        el(
          'text',
          {
            x: MARGIN.left - 8,
            y: y + 4,
            'text-anchor': 'end',
            fill: '#6b5c4f',
            'font-size': 10.5,
            'font-family': 'SpaceMono, monospace',
          },
          formatPrice(pVal, good),
        ),
      );
    }

    const xSteps = 4;
    for (let i = 0; i <= xSteps; i++) {
      const qVal = Math.round((maxQ / xSteps) * i);
      const x = this.qToX(qVal, maxQ);
      if (i > 0 && i < xSteps) {
        this.svg.appendChild(
          el('line', {
            x1: x,
            y1: MARGIN.top,
            x2: x,
            y2: MARGIN.top + PLOT_H,
            stroke: '#ede5d8',
            'stroke-width': 1,
          }),
        );
      }
      this.svg.appendChild(
        el(
          'text',
          {
            x,
            y: MARGIN.top + PLOT_H + 15,
            'text-anchor': 'middle',
            fill: '#6b5c4f',
            'font-size': 10.5,
            'font-family': 'SpaceMono, monospace',
          },
          String(qVal),
        ),
      );
    }

    // Axes lines
    this.svg.appendChild(
      el('line', {
        x1: MARGIN.left,
        y1: MARGIN.top,
        x2: MARGIN.left,
        y2: MARGIN.top + PLOT_H,
        stroke: '#3d2c1e',
        'stroke-width': 2.2,
      }),
    );
    this.svg.appendChild(
      el('line', {
        x1: MARGIN.left,
        y1: MARGIN.top + PLOT_H,
        x2: MARGIN.left + PLOT_W,
        y2: MARGIN.top + PLOT_H,
        stroke: '#3d2c1e',
        'stroke-width': 2.2,
      }),
    );

    // Axis titles
    this.svg.appendChild(
      el(
        'text',
        {
          x: 14,
          y: MARGIN.top + PLOT_H / 2,
          transform: `rotate(-90 14 ${MARGIN.top + PLOT_H / 2})`,
          'text-anchor': 'middle',
          fill: '#241c16',
          'font-size': 11.5,
          'font-weight': 700,
        },
        'Price ($)',
      ),
    );
    this.svg.appendChild(
      el(
        'text',
        {
          x: MARGIN.left + PLOT_W / 2,
          y: 280,
          'text-anchor': 'middle',
          fill: '#241c16',
          'font-size': 11.5,
          'font-weight': 700,
        },
        `Quantity (${good.unitLabel})`,
      ),
    );

    // 1. Shaded Deadweight Loss (DWL) Triangle
    if (m.dwlTriangle) {
      const { q1, pHigh, pLow, qEq, pEq } = m.dwlTriangle;
      const x1 = this.qToX(q1, maxQ);
      const yHigh = this.pToY(pHigh, maxP);
      const yLow = this.pToY(pLow, maxP);
      const xEq = this.qToX(qEq, maxQ);
      const yEq = this.pToY(pEq, maxP);

      const poly = el('polygon', {
        id: 'svg-dwl-triangle',
        points: `${x1},${yHigh} ${x1},${yLow} ${xEq},${yEq}`,
        fill: 'rgba(139, 92, 246, 0.34)',
        stroke: '#7c3aed',
        'stroke-width': 2,
        'stroke-dasharray': '4 2',
      });
      this.svg.appendChild(poly);

      // DWL Label inside/near centroid
      const cx = (x1 + x1 + xEq) / 3;
      const cy = (yHigh + yLow + yEq) / 3;
      this.svg.appendChild(
        el(
          'text',
          {
            x: cx,
            y: cy + 4,
            'text-anchor': 'middle',
            fill: '#5b21b6',
            'font-size': 11,
            'font-weight': 700,
            'font-family': 'SpaceMono, monospace',
          },
          'DWL',
        ),
      );
    }

    // 2. Shortage / Surplus Flashing Gap Zone
    if (m.imbalanceType !== 'balanced') {
      const xS = this.qToX(m.qtySupplied, maxQ);
      const xD = this.qToX(m.qtyDemanded, maxQ);
      const yP = this.pToY(m.activePrice, maxP);
      const leftX = Math.min(xS, xD);
      const gapW = Math.max(4, Math.abs(xD - xS));
      const isShortage = m.imbalanceType === 'shortage';
      const color = isShortage ? '#ef4444' : '#ea580c';

      this.svg.appendChild(
        el('rect', {
          id: 'svg-gap-zone',
          class: 'gap-pulse',
          x: leftX,
          y: yP - 10,
          width: gapW,
          height: 20,
          rx: 5,
          fill: color,
        }),
      );

      // Bracket bar & label
      const midX = leftX + gapW / 2;
      const labelY = isShortage ? Math.min(MARGIN.top + PLOT_H - 8, yP + 26) : Math.max(MARGIN.top + 16, yP - 18);
      const pillText = isShortage
        ? `SHORTAGE: -${m.imbalanceAmount}`
        : `SURPLUS: +${m.imbalanceAmount}`;
      const pillW = Math.max(106, pillText.length * 7.2);

      this.svg.appendChild(
        el('rect', {
          x: Math.max(MARGIN.left + 2, Math.min(MARGIN.left + PLOT_W - pillW - 2, midX - pillW / 2)),
          y: labelY - 12,
          width: pillW,
          height: 18,
          rx: 9,
          fill: color,
        }),
      );
      this.svg.appendChild(
        el(
          'text',
          {
            x: Math.max(MARGIN.left + pillW / 2 + 2, Math.min(MARGIN.left + PLOT_W - pillW / 2 - 2, midX)),
            y: labelY + 1,
            'text-anchor': 'middle',
            fill: '#ffffff',
            'font-size': 10.5,
            'font-weight': 700,
            'font-family': 'SpaceMono, monospace',
          },
          pillText,
        ),
      );
    }

    // 3. Ghost Baseline Curves when Shock is active
    if (m.shock !== 'normal') {
      const baseS = this.clipLine(good.aS, good.bS, maxQ, maxP);
      if (baseS) {
        this.svg.appendChild(
          el('line', {
            x1: this.qToX(baseS.q0, maxQ),
            y1: this.pToY(baseS.p0, maxP),
            x2: this.qToX(baseS.q1, maxQ),
            y2: this.pToY(baseS.p1, maxP),
            stroke: '#10b981',
            'stroke-width': 2,
            'stroke-dasharray': '5 5',
            opacity: 0.35,
          }),
        );
      }
      const baseD = this.clipLine(good.aD, -good.bD, maxQ, maxP);
      if (baseD) {
        this.svg.appendChild(
          el('line', {
            x1: this.qToX(baseD.q0, maxQ),
            y1: this.pToY(baseD.p0, maxP),
            x2: this.qToX(baseD.q1, maxQ),
            y2: this.pToY(baseD.p1, maxP),
            stroke: '#2563eb',
            'stroke-width': 2,
            'stroke-dasharray': '5 5',
            opacity: 0.35,
          }),
        );
      }
    }

    // 4. Active Supply Curve (Green)
    const sLine = this.clipLine(m.aS, m.bS, maxQ, maxP);
    if (sLine) {
      const x1 = this.qToX(sLine.q0, maxQ);
      const y1 = this.pToY(sLine.p0, maxP);
      const x2 = this.qToX(sLine.q1, maxQ);
      const y2 = this.pToY(sLine.p1, maxP);
      this.svg.appendChild(
        el('line', {
          id: 'svg-supply-curve',
          class: m.imbalanceType === 'surplus' ? 'curve-pulse' : '',
          x1,
          y1,
          x2,
          y2,
          stroke: m.imbalanceType === 'surplus' ? '#ea580c' : '#10b981',
          'stroke-width': 4,
          'stroke-linecap': 'round',
        }),
      );
      // Supply badge 'S'
      const bx = Math.min(MARGIN.left + PLOT_W - 14, x2 - 4);
      const by = Math.max(MARGIN.top + 12, y2 + 12);
      this.svg.appendChild(el('circle', { cx: bx, cy: by, r: 10, fill: '#10b981', stroke: '#ffffff', 'stroke-width': 2 }));
      this.svg.appendChild(
        el('text', { x: bx, y: by + 4, 'text-anchor': 'middle', fill: '#fff', 'font-size': 11, 'font-weight': 700 }, 'S'),
      );
    }

    // 5. Active Demand Curve (Blue)
    const dLine = this.clipLine(m.aD, -m.bD, maxQ, maxP);
    if (dLine) {
      const x1 = this.qToX(dLine.q0, maxQ);
      const y1 = this.pToY(dLine.p0, maxP);
      const x2 = this.qToX(dLine.q1, maxQ);
      const y2 = this.pToY(dLine.p1, maxP);
      this.svg.appendChild(
        el('line', {
          id: 'svg-demand-curve',
          class: m.imbalanceType === 'shortage' ? 'curve-pulse' : '',
          x1,
          y1,
          x2,
          y2,
          stroke: m.imbalanceType === 'shortage' ? '#ef4444' : '#2563eb',
          'stroke-width': 4,
          'stroke-linecap': 'round',
        }),
      );
      // Demand badge 'D'
      const bx = Math.min(MARGIN.left + PLOT_W - 14, x2 - 6);
      const by = Math.min(MARGIN.top + PLOT_H - 12, y2 - 10);
      this.svg.appendChild(el('circle', { cx: bx, cy: by, r: 10, fill: '#2563eb', stroke: '#ffffff', 'stroke-width': 2 }));
      this.svg.appendChild(
        el('text', { x: bx, y: by + 4, 'text-anchor': 'middle', fill: '#fff', 'font-size': 11, 'font-weight': 700 }, 'D'),
      );
    }

    // 6. Equilibrium Crosshair & Gold Dot
    const xEq = this.qToX(m.eqQty, maxQ);
    const yEq = this.pToY(m.eqPrice, maxP);
    this.svg.appendChild(
      el('line', {
        x1: MARGIN.left,
        y1: yEq,
        x2: xEq,
        y2: yEq,
        stroke: '#d97706',
        'stroke-width': 1.5,
        'stroke-dasharray': '4 3',
        opacity: 0.75,
      }),
    );
    this.svg.appendChild(
      el('line', {
        x1: xEq,
        y1: yEq,
        x2: xEq,
        y2: MARGIN.top + PLOT_H,
        stroke: '#d97706',
        'stroke-width': 1.5,
        'stroke-dasharray': '4 3',
        opacity: 0.75,
      }),
    );
    this.svg.appendChild(
      el('circle', {
        id: 'svg-eq-dot',
        cx: xEq,
        cy: yEq,
        r: 7.5,
        fill: '#f59e0b',
        stroke: '#241c16',
        'stroke-width': 2.2,
      }),
    );
    this.svg.appendChild(
      el(
        'text',
        {
          x: xEq + 11,
          y: yEq - 8,
          fill: '#92400e',
          'font-size': 11,
          'font-weight': 700,
          'font-family': 'SpaceMono, monospace',
        },
        `E (${Math.round(m.eqQty)}, ${formatPrice(m.eqPrice, good)})`,
      ),
    );

    // 7. Interactive Price Ceiling / Floor Horizontal Control Line
    if (m.policy !== 'free') {
      const displayP = m.isBinding ? m.activePrice : Number((document.getElementById('price-slider') as HTMLInputElement | null)?.value ?? m.activePrice);
      const yLine = this.pToY(displayP, maxP);
      const isCeiling = m.policy === 'ceiling';
      const lineColor = m.isBinding ? (isCeiling ? '#dc2626' : '#ea580c') : '#64748b';

      const g = el('g', {
        id: 'svg-price-line-group',
        style: 'cursor: ns-resize;',
      });

      // Invisible wider hit band for easy touch dragging
      g.appendChild(
        el('rect', {
          x: MARGIN.left,
          y: yLine - 14,
          width: PLOT_W,
          height: 28,
          fill: 'transparent',
        }),
      );

      g.appendChild(
        el('line', {
          x1: MARGIN.left,
          y1: yLine,
          x2: MARGIN.left + PLOT_W,
          y2: yLine,
          stroke: lineColor,
          'stroke-width': 3,
          'stroke-dasharray': '7 4',
        }),
      );

      // Drag handle pill on right side
      const tagLabel = `${isCeiling ? 'CAP' : 'FLOOR'} ${formatPrice(displayP, good)}`;
      const tagW = Math.max(82, tagLabel.length * 6.8);
      g.appendChild(
        el('rect', {
          x: MARGIN.left + PLOT_W - tagW - 4,
          y: yLine - 11,
          width: tagW,
          height: 22,
          rx: 11,
          fill: lineColor,
          stroke: '#ffffff',
          'stroke-width': 1.5,
        }),
      );
      g.appendChild(
        el(
          'text',
          {
            x: MARGIN.left + PLOT_W - tagW / 2 - 4,
            y: yLine + 4,
            'text-anchor': 'middle',
            fill: '#ffffff',
            'font-size': 10,
            'font-weight': 700,
            'font-family': 'SpaceMono, monospace',
          },
          tagLabel,
        ),
      );

      // Qs and Qd dots on the controlled price line when binding
      if (m.isBinding) {
        const xS = this.qToX(m.qtySupplied, maxQ);
        const xD = this.qToX(m.qtyDemanded, maxQ);
        g.appendChild(el('circle', { cx: xS, cy: yLine, r: 5, fill: '#10b981', stroke: '#fff', 'stroke-width': 1.8 }));
        g.appendChild(el('circle', { cx: xD, cy: yLine, r: 5, fill: '#2563eb', stroke: '#fff', 'stroke-width': 1.8 }));
      }

      this.svg.appendChild(g);
    }
  }
}
