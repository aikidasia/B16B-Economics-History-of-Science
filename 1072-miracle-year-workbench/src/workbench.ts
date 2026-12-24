import { PAPER_ORDER, PAPERS } from './content';
import { DeskToolsState, ExperimentId, LoadedAssets } from './types';

interface DustMote {
  x: number; // 0..1
  y: number; // 0..1
  r: number;
  vx: number;
  vy: number;
  phase: number;
}

export interface PaperHitBox {
  id: ExperimentId;
  x: number;
  y: number;
  w: number;
  h: number;
}

export class WorkbenchRenderer {
  private motes: DustMote[] = [];
  private time = 0;
  public paperHitBoxes: PaperHitBox[] = [];
  private hoveredPaper: ExperimentId | null = null;

  constructor() {
    for (let i = 0; i < 38; i++) {
      this.motes.push({
        x: Math.random() * 0.65,
        y: 0.1 + Math.random() * 0.72,
        r: 1.2 + Math.random() * 2.2,
        vx: 0.004 + Math.random() * 0.008,
        vy: (Math.random() - 0.5) * 0.005,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  update(dt: number): void {
    this.time += dt;
    for (const m of this.motes) {
      m.x += m.vx * dt;
      m.y += (m.vy + Math.sin(this.time * 1.4 + m.phase) * 0.004) * dt;
      if (m.x > 0.7) {
        m.x = 0.05;
        m.y = 0.12 + Math.random() * 0.58;
      }
    }
  }

  setHover(x: number, y: number): ExperimentId | null {
    for (const box of this.paperHitBoxes) {
      if (x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h) {
        this.hoveredPaper = box.id;
        return box.id;
      }
    }
    this.hoveredPaper = null;
    return null;
  }

  /**
   * Computes a responsive chalkboard rectangle that sits nicely between the top HUD and bottom dock
   * across desktop (1280x720), editor pane (~820px), landscape phone (844x390), and portrait phone (390x844).
   */
  computeBoardRect(width: number, height: number): { x: number; y: number; w: number; h: number } {
    const isShort = height < 480;
    const isNarrow = width < 640;
    const topSafe = isShort ? 92 : isNarrow ? 132 : 114;
    const botSafe = isShort ? 88 : isNarrow ? 156 : 108;
    const sidePad = isNarrow ? 12 : Math.max(28, width * 0.075);

    const w = Math.max(260, width - sidePad * 2);
    const h = Math.max(170, height - topSafe - botSafe);
    return {
      x: Math.round((width - w) * 0.5),
      y: Math.round(topSafe),
      w: Math.round(w),
      h: Math.round(h),
    };
  }

  renderBackdrop(
    g: CanvasRenderingContext2D,
    width: number,
    height: number,
    assets: LoadedAssets,
    inExperiment: boolean
  ): { x: number; y: number; w: number; h: number } {
    // Cover-fill the 1905 Bern patent office background
    if (assets.bgOffice && assets.bgOffice.complete && assets.bgOffice.naturalWidth > 0) {
      const img = assets.bgOffice;
      const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      const dx = (width - dw) * 0.5;
      const dy = (height - dh) * 0.5;
      g.drawImage(img, dx, dy, dw, dh);
    } else {
      g.fillStyle = '#182622';
      g.fillRect(0, 0, width, height);
    }

    // Subtle warm golden light cone shimmer from upper-left brass lamp
    const pulse = 0.92 + Math.sin(this.time * 1.8) * 0.08;
    const cone = g.createRadialGradient(
      width * 0.14,
      height * 0.2,
      10,
      width * 0.26,
      height * 0.45,
      Math.max(width, height) * 0.52
    );
    cone.addColorStop(0, `rgba(255, 224, 140, ${0.22 * pulse})`);
    cone.addColorStop(0.5, `rgba(232, 186, 88, ${0.09 * pulse})`);
    cone.addColorStop(1, 'rgba(232, 186, 88, 0)');
    g.fillStyle = cone;
    g.fillRect(0, 0, width, height);

    // Floating dust motes in the golden lamp beam
    for (const m of this.motes) {
      const alpha = 0.22 + 0.32 * (0.5 + 0.5 * Math.sin(this.time * 2.2 + m.phase));
      g.fillStyle = `rgba(255, 236, 178, ${alpha})`;
      g.beginPath();
      g.arc(m.x * width, m.y * height, m.r, 0, Math.PI * 2);
      g.fill();
    }

    const board = this.computeBoardRect(width, height);

    // Draw crisp framed dark slate chalkboard area so diagrams & cards have high contrast at all aspect ratios
    g.save();
    g.fillStyle = inExperiment ? 'rgba(23, 39, 34, 0.92)' : 'rgba(23, 39, 34, 0.78)';
    g.strokeStyle = '#6f4824';
    g.lineWidth = 6;
    g.beginPath();
    g.roundRect(board.x, board.y, board.w, board.h, 10);
    g.fill();
    g.stroke();

    // Inner brass hairline trim
    g.strokeStyle = 'rgba(232, 186, 88, 0.35)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.roundRect(board.x + 5, board.y + 5, board.w - 10, board.h - 10, 7);
    g.stroke();
    g.restore();

    return board;
  }

  renderWorkbenchHub(
    g: CanvasRenderingContext2D,
    board: { x: number; y: number; w: number; h: number },
    completed: Record<ExperimentId, boolean>,
    assets: LoadedAssets,
    tools: DeskToolsState
  ): void {
    g.save();

    // Chalkboard heading
    const titleSize = Math.max(15, Math.min(24, board.w * 0.028));
    g.fillStyle = 'rgba(245, 235, 211, 0.95)';
    g.font = `700 ${titleSize}px Spectral, Georgia, serif`;
    g.textAlign = 'center';
    g.fillText('1905 Miracle Year — Select a Paper to Investigate', board.x + board.w * 0.5, board.y + Math.max(28, board.h * 0.1));

    // Layout 4 parchment dossiers inside the chalkboard (2x2 on narrow/portrait, 4x1 on wide)
    const isGrid2x2 = board.w < 680 || board.h > board.w * 0.85;
    const cols = isGrid2x2 ? 2 : 4;
    const rows = isGrid2x2 ? 2 : 1;
    const padX = Math.max(14, board.w * 0.035);
    const gap = Math.max(10, Math.min(18, board.w * 0.02));
    const topOff = Math.max(44, board.h * 0.17);
    const botOff = Math.max(16, board.h * 0.08);
    const availW = board.w - padX * 2 - gap * (cols - 1);
    const availH = board.h - topOff - botOff - gap * (rows - 1);
    const cardW = availW / cols;
    const cardH = Math.min(availH, isGrid2x2 ? availH : board.h * 0.66);

    this.paperHitBoxes = [];

    PAPER_ORDER.forEach((id, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cx = board.x + padX + col * (cardW + gap);
      const cy = board.y + topOff + row * (cardH + gap);
      const meta = PAPERS[id];
      const isDone = completed[id];
      const isHover = this.hoveredPaper === id;

      this.paperHitBoxes.push({ id, x: cx, y: cy, w: cardW, h: cardH });

      g.save();
      if (isHover) {
        g.translate(0, -4);
      }

      // Golden glow behind completed paper
      if (isDone) {
        g.shadowColor = 'rgba(244, 201, 107, 0.55)';
        g.shadowBlur = 18;
      } else {
        g.shadowColor = 'rgba(0, 0, 0, 0.45)';
        g.shadowBlur = 10;
      }

      // Aged parchment sheet
      const pg = g.createLinearGradient(cx, cy, cx, cy + cardH);
      pg.addColorStop(0, '#faf1db');
      pg.addColorStop(1, '#e6d2a4');
      g.fillStyle = pg;
      g.strokeStyle = isDone ? '#b52c28' : isHover ? '#fff0c2' : '#9c7432';
      g.lineWidth = isDone || isHover ? 2.5 : 1.5;
      g.beginPath();
      g.roundRect(cx, cy, cardW, cardH, 8);
      g.fill();
      g.stroke();
      g.shadowBlur = 0;

      // Paper Roman numeral badge
      g.fillStyle = isDone ? '#b52c28' : '#1d2f29';
      g.beginPath();
      g.roundRect(cx + 10, cy + 10, 34, 22, 5);
      g.fill();
      g.fillStyle = '#fff3d1';
      g.font = '700 12px SpaceMono, monospace';
      g.textAlign = 'center';
      g.fillText(meta.roman, cx + 27, cy + 25);

      // Formula chalk-ink badge top-right
      g.fillStyle = '#5c4322';
      g.font = '700 12px SpaceMono, monospace';
      g.textAlign = 'right';
      g.fillText(meta.formula, cx + cardW - 10, cy + 25);

      // Paper Title
      g.fillStyle = '#241a12';
      const fTitle = Math.max(13, Math.min(18, cardW * 0.1));
      g.font = `700 ${fTitle}px Spectral, Georgia, serif`;
      g.textAlign = 'left';
      g.fillText(meta.shortTitle, cx + 12, cy + Math.max(54, cardH * 0.42));

      // Subtitle wrapped simply into 2 lines
      g.fillStyle = '#4e3d2c';
      g.font = `400 ${Math.max(11.5, Math.min(13.5, cardW * 0.075))}px Spectral, Georgia, serif`;
      this.drawWrappedText(g, meta.subtitle, cx + 12, cy + Math.max(72, cardH * 0.56), cardW - 24, 16);

      // Bottom status or crimson wax seal
      if (isDone) {
        const sx = cx + cardW - 28;
        const sy = cy + cardH - 26;
        g.fillStyle = '#b52c28';
        g.beginPath();
        g.arc(sx, sy, 16, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = '#f4c96b';
        g.lineWidth = 2;
        g.stroke();
        g.fillStyle = '#fff5d6';
        g.font = '700 13px SpaceMono, monospace';
        g.textAlign = 'center';
        g.fillText('★', sx, sy + 5);

        g.fillStyle = '#7b1a17';
        g.font = '700 11.5px SpaceMono, monospace';
        g.textAlign = 'left';
        g.fillText('STAMPED ✓', cx + 12, cy + cardH - 14);
      } else {
        g.fillStyle = '#1d4a3a';
        g.font = '700 11.5px SpaceMono, monospace';
        g.textAlign = 'left';
        g.fillText('TAP TO TEST →', cx + 12, cy + cardH - 14);
      }

      g.restore();
    });

    // Subtle desk tools preview badges on the chalkboard corners if toggled on
    this.renderActiveToolsOverlay(g, board, assets, tools);

    g.restore();
  }

  renderActiveToolsOverlay(
    g: CanvasRenderingContext2D,
    board: { x: number; y: number; w: number; h: number },
    assets: LoadedAssets,
    tools: DeskToolsState
  ): void {
    // Pocket Watch live miniature on bottom-left of chalkboard when active
    if (tools.watchActive) {
      const size = Math.max(54, Math.min(72, board.w * 0.08));
      const wx = board.x + 12;
      const wy = board.y + board.h - size - 10;
      g.save();
      if (assets.pocketWatch && assets.pocketWatch.complete) {
        g.drawImage(assets.pocketWatch, wx, wy, size, size);
      }
      // Live ticking second hand overlay
      const cx = wx + size * 0.5;
      const cy = wy + size * 0.52;
      const secAngle = ((tools.watchTimeSec % 60) / 60) * Math.PI * 2 - Math.PI / 2;
      g.strokeStyle = '#b52c28';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx + Math.cos(secAngle) * (size * 0.24), cy + Math.sin(secAngle) * (size * 0.24));
      g.stroke();

      // Digital seconds pill next to watch
      g.fillStyle = 'rgba(20, 32, 28, 0.88)';
      g.strokeStyle = '#e8ba58';
      g.lineWidth = 1.2;
      g.beginPath();
      g.roundRect(wx + size + 4, wy + size * 0.34, 62, 22, 5);
      g.fill();
      g.stroke();
      g.fillStyle = '#fff2cc';
      g.font = '700 11.5px SpaceMono, monospace';
      g.textAlign = 'center';
      g.fillText(`${tools.watchTimeSec.toFixed(1)}s`, wx + size + 35, wy + size * 0.34 + 15);
      g.restore();
    }

    // Brass Compass icon on bottom-right of chalkboard when active
    if (tools.compassActive && assets.brassCompass && assets.brassCompass.complete) {
      const ch = Math.max(58, Math.min(76, board.h * 0.2));
      const cw = ch * 0.52;
      const cx = board.x + board.w - cw - 12;
      const cy = board.y + board.h - ch - 10;
      g.save();
      g.globalAlpha = 0.92;
      g.drawImage(assets.brassCompass, cx, cy, cw, ch);
      g.restore();
    }
  }

  private drawWrappedText(
    g: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    maxW: number,
    lineH: number
  ): void {
    const words = text.split(' ');
    let line = '';
    let curY = y;
    let lines = 0;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (g.measureText(test).width > maxW && line) {
        g.fillText(line, x, curY);
        line = w;
        curY += lineH;
        lines++;
        if (lines >= 2) break;
      } else {
        line = test;
      }
    }
    if (line && lines < 3) {
      g.fillText(line, x, curY);
    }
  }
}
