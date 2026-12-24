import type { AtlasAudio } from '../audio';
import type { AlgebraMissionConfig } from '../types';

export type AlgebraStage = 'place_tiles' | 'choose_corner' | 'solve_x' | 'done';

export interface AlgebraState {
  stage: AlgebraStage;
  placedX2: boolean;
  placedRightRect: boolean;
  placedBottomRect: boolean;
  cornerValue: number | null;
  solvedX: number | null;
  completed: boolean;
}

interface HitRect {
  id: 'x2' | 'rect1' | 'rect2';
  x: number;
  y: number;
  w: number;
  h: number;
}

export class AlgebraStation {
  public state: AlgebraState;
  private config: AlgebraMissionConfig;
  private audio: AtlasAudio;
  private trayHitRects: HitRect[] = [];
  private boardSlots: Record<'x2' | 'rect1' | 'rect2', { x: number; y: number; w: number; h: number }> = {
    x2: { x: 0, y: 0, w: 0, h: 0 },
    rect1: { x: 0, y: 0, w: 0, h: 0 },
    rect2: { x: 0, y: 0, w: 0, h: 0 },
  };
  private draggingTile: 'x2' | 'rect1' | 'rect2' | null = null;
  private dragPos = { x: 0, y: 0 };
  private time = 0;
  private onComplete: (bonus: number) => void;
  private onToast: (msg: string) => void;
  private onUiRefresh: () => void;

  constructor(
    config: AlgebraMissionConfig,
    audio: AtlasAudio,
    onComplete: (bonus: number) => void,
    onToast: (msg: string) => void,
    onUiRefresh: () => void,
  ) {
    this.config = config;
    this.audio = audio;
    this.onComplete = onComplete;
    this.onToast = onToast;
    this.onUiRefresh = onUiRefresh;
    this.state = this.createInitialState();
  }

  private createInitialState(): AlgebraState {
    return {
      stage: 'place_tiles',
      placedX2: false,
      placedRightRect: false,
      placedBottomRect: false,
      cornerValue: null,
      solvedX: null,
      completed: false,
    };
  }

  public reset(config: AlgebraMissionConfig): void {
    this.config = config;
    this.state = this.createInitialState();
    this.draggingTile = null;
  }

  public placeNextTile(): void {
    if (!this.state.placedX2) {
      this.placeTile('x2');
    } else if (!this.state.placedRightRect) {
      this.placeTile('rect1');
    } else if (!this.state.placedBottomRect) {
      this.placeTile('rect2');
    }
  }

  public placeTile(id: 'x2' | 'rect1' | 'rect2'): void {
    if (this.state.stage !== 'place_tiles') return;
    if (id === 'x2' && !this.state.placedX2) {
      this.state.placedX2 = true;
      this.audio.play('tile_snap');
    } else if (id === 'rect1' && !this.state.placedRightRect) {
      this.state.placedRightRect = true;
      this.audio.play('tile_snap', { rate: 1.08 });
    } else if (id === 'rect2' && !this.state.placedBottomRect) {
      this.state.placedBottomRect = true;
      this.audio.play('tile_snap', { rate: 1.16 });
    }

    if (this.state.placedX2 && this.state.placedRightRect && this.state.placedBottomRect) {
      const halfB = this.config.b / 2;
      this.state.stage = 'choose_corner';
      this.audio.play('light_chime');
      this.onToast(`Great! Now find the missing ${halfB} × ${halfB} corner square to complete the big square.`);
      this.onUiRefresh();
    }
  }

  public pickCorner(val: number): boolean {
    if (this.state.stage !== 'choose_corner') return false;
    const halfB = this.config.b / 2;
    const expected = halfB * halfB;
    if (val !== expected) {
      this.audio.play('error_thud');
      this.onToast(`Check the corner sides: ${halfB} wide by ${halfB} tall = ${halfB} × ${halfB}!`);
      return false;
    }
    this.state.cornerValue = expected;
    this.state.stage = 'solve_x';
    this.audio.play('light_chime');
    const total = this.config.c + expected;
    this.onToast(`Square completed! (x + ${halfB})² = ${this.config.c} + ${expected} = ${total}. Now solve for x!`);
    this.onUiRefresh();
    return true;
  }

  public pickRoot(val: number): boolean {
    if (this.state.stage !== 'solve_x') return false;
    if (val !== this.config.solutionX) {
      const halfB = this.config.b / 2;
      const side = Math.round(Math.sqrt(this.config.c + halfB * halfB));
      this.audio.play('error_thud');
      this.onToast(`Hint: The whole big square has side ${side}, so x + ${halfB} = ${side}!`);
      return false;
    }
    this.state.solvedX = val;
    this.state.stage = 'done';
    this.state.completed = true;
    this.audio.play('puzzle_solve');
    this.onUiRefresh();
    this.onComplete(300);
    return true;
  }

  public update(dt: number): void {
    this.time += dt;
  }

  public handleKey(key: string): void {
    if (key === 'Enter' || key === ' ') {
      if (this.state.stage === 'place_tiles') {
        this.placeNextTile();
      }
    }
  }

  public onPointerDown(px: number, py: number): void {
    if (this.state.stage !== 'place_tiles') return;
    for (const r of this.trayHitRects) {
      if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) {
        this.draggingTile = r.id;
        this.dragPos = { x: px, y: py };
        this.audio.play('brass_click', { volume: 0.45 });
        return;
      }
    }
  }

  public onPointerMove(px: number, py: number): void {
    if (!this.draggingTile) return;
    this.dragPos = { x: px, y: py };
  }

  public onPointerUp(px: number, py: number): void {
    if (!this.draggingTile) return;
    const id = this.draggingTile;
    this.draggingTile = null;

    // Allow either dragging near the slot OR simple click/tap on the tray tile for accessibility!
    const slot = this.boardSlots[id];
    const tray = this.trayHitRects.find((t) => t.id === id);
    const overSlot =
      px >= slot.x - 40 && px <= slot.x + slot.w + 40 && py >= slot.y - 40 && py <= slot.y + slot.h + 40;
    const tappedInTray =
      tray && px >= tray.x && px <= tray.x + tray.w && py >= tray.y && py <= tray.y + tray.h;

    if (overSlot || tappedInTray) {
      this.placeTile(id);
    }
  }

  public render(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    const topSafe = Math.min(108, Math.max(78, height * 0.14));
    const botSafe = Math.min(118, Math.max(88, height * 0.16));
    const padX = Math.max(16, Math.min(48, width * 0.04));
    const bx = padX;
    const by = topSafe;
    const bw = width - padX * 2;
    const bh = Math.max(240, height - topSafe - botSafe);

    ctx.save();

    // Cobalt & gold geometric blueprint panel
    const grad = ctx.createLinearGradient(bx, by, bx, by + bh);
    grad.addColorStop(0, 'rgba(11, 29, 58, 0.92)');
    grad.addColorStop(1, 'rgba(7, 19, 38, 0.96)');
    this.roundRect(ctx, bx, by, bw, bh, 16);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#D4AF37';
    ctx.stroke();

    const halfB = this.config.b / 2;
    const cornerArea = halfB * halfB;
    const totalArea = this.config.c + cornerArea;
    const fullSide = Math.round(Math.sqrt(totalArea));

    // Equation banner
    ctx.fillStyle = '#F3D27A';
    ctx.font = '700 13px SpaceMono, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('AL-JABR · COMPLETING THE SQUARE', bx + 20, by + 25);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#FFF8E6';
    ctx.font = '700 15px SpaceMono, monospace';
    let eqText = `x² + ${this.config.b}x = ${this.config.c}`;
    if (this.state.stage === 'solve_x') {
      eqText = `(x + ${halfB})² = ${this.config.c} + ${cornerArea} = ${totalArea}`;
    } else if (this.state.stage === 'done') {
      eqText = `x + ${halfB} = ${fullSide}  ⇒  x = ${this.config.solutionX} mm`;
    }
    ctx.fillText(eqText, bx + bw - 20, by + 26);

    // Compute board geometry (centered left on wide screens, top-center on narrow screens)
    const isWide = bw > 560;
    const sqMax = Math.min(bh - 78, isWide ? bw * 0.44 : bw * 0.62, 260);
    const xSize = Math.round(sqMax * 0.62);
    const bHalfSize = Math.round(sqMax * 0.38);
    const totalSq = xSize + bHalfSize;

    const boardX = isWide ? bx + bw * 0.30 - totalSq * 0.5 : bx + bw * 0.5 - totalSq * 0.5;
    const boardY = by + 48 + Math.max(0, (bh - 66 - totalSq) * 0.42);

    this.boardSlots = {
      x2: { x: boardX, y: boardY, w: xSize, h: xSize },
      rect1: { x: boardX + xSize + 4, y: boardY, w: bHalfSize, h: xSize },
      rect2: { x: boardX, y: boardY + xSize + 4, w: xSize, h: bHalfSize },
    };
    const cornerSlot = { x: boardX + xSize + 4, y: boardY + xSize + 4, w: bHalfSize, h: bHalfSize };

    // Outer blueprint mat
    ctx.fillStyle = 'rgba(246, 236, 212, 0.08)';
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
    ctx.lineWidth = 1.5;
    this.roundRect(ctx, boardX - 10, boardY - 10, totalSq + 24, totalSq + 24, 10);
    ctx.fill();
    ctx.stroke();

    // Draw empty slot outlines
    const drawSlotOutline = (r: { x: number; y: number; w: number; h: number }, label: string, highlight = false) => {
      ctx.save();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = highlight ? '#F3D27A' : 'rgba(243, 210, 122, 0.45)';
      ctx.lineWidth = highlight ? 2.5 : 1.5;
      ctx.strokeRect(r.x, r.y, r.w, r.h);
      ctx.setLineDash([]);
      ctx.fillStyle = highlight ? '#F3D27A' : 'rgba(230, 213, 174, 0.55)';
      ctx.font = '700 13px SpaceMono, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, r.x + r.w * 0.5, r.y + r.h * 0.5);
      ctx.restore();
    };

    if (this.state.placedX2) {
      this.drawTile(ctx, this.boardSlots.x2, '#1E4A8A', '#7AB4FF', 'x²', 'x × x');
    } else {
      drawSlotOutline(this.boardSlots.x2, 'Place x²');
    }

    if (this.state.placedRightRect) {
      this.drawTile(ctx, this.boardSlots.rect1, '#9E781C', '#F3D27A', `${halfB}x`, `${halfB} × x`);
    } else {
      drawSlotOutline(this.boardSlots.rect1, `${halfB}x`);
    }

    if (this.state.placedBottomRect) {
      this.drawTile(ctx, this.boardSlots.rect2, '#9E781C', '#F3D27A', `${halfB}x`, `x × ${halfB}`);
    } else {
      drawSlotOutline(this.boardSlots.rect2, `${halfB}x`);
    }

    // Corner square
    if (this.state.cornerValue !== null) {
      this.drawTile(ctx, cornerSlot, '#247555', '#9EE6C4', `+${this.state.cornerValue}`, `${halfB}×${halfB}`);
    } else {
      const pulse = this.state.stage === 'choose_corner' && Math.sin(this.time * 6) > 0;
      drawSlotOutline(cornerSlot, `${halfB}×${halfB} = ?`, pulse || this.state.stage === 'choose_corner');
    }

    // Side length dimension labels
    ctx.fillStyle = '#F3D27A';
    ctx.font = '700 12px SpaceMono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('x', boardX + xSize * 0.5, boardY - 14);
    ctx.fillText(`${halfB}`, boardX + xSize + 4 + bHalfSize * 0.5, boardY - 14);
    ctx.textAlign = 'right';
    ctx.fillText('x', boardX - 14, boardY + xSize * 0.5 + 4);
    ctx.fillText(`${halfB}`, boardX - 14, boardY + xSize + 4 + bHalfSize * 0.5 + 4);

    // Right side panel: Brass Tile Tray OR Astrolabe Scale Proof Card
    this.trayHitRects = [];
    if (isWide) {
      const rx = bx + bw * 0.58;
      const rw = bw * 0.38;
      const ry = by + 48;
      const rh = bh - 68;

      ctx.fillStyle = 'rgba(246, 236, 212, 0.06)';
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
      ctx.lineWidth = 1.5;
      this.roundRect(ctx, rx, ry, rw, rh, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#F3D27A';
      ctx.font = '700 12px SpaceMono, monospace';
      ctx.textAlign = 'left';

      if (this.state.stage === 'place_tiles') {
        ctx.fillText('GEOMETRIC TILES (TAP OR DRAG)', rx + 14, ry + 24);
        const tileItems: Array<{ id: 'x2' | 'rect1' | 'rect2'; placed: boolean; label: string; sub: string; bg: string; border: string }> = [
          { id: 'x2', placed: this.state.placedX2, label: 'x² Square', sub: 'Area = x × x', bg: '#1E4A8A', border: '#7AB4FF' },
          { id: 'rect1', placed: this.state.placedRightRect, label: `${halfB}x Bar (Right)`, sub: `Half of ${this.config.b}x`, bg: '#9E781C', border: '#F3D27A' },
          { id: 'rect2', placed: this.state.placedBottomRect, label: `${halfB}x Bar (Bottom)`, sub: `Half of ${this.config.b}x`, bg: '#9E781C', border: '#F3D27A' },
        ];
        const cardH = Math.min(54, (rh - 54) / 3 - 8);
        tileItems.forEach((item, i) => {
          const cy = ry + 38 + i * (cardH + 10);
          const rect = { x: rx + 14, y: cy, w: rw - 28, h: cardH };
          if (!item.placed) {
            this.trayHitRects.push({ id: item.id, ...rect });
            this.drawTile(ctx, rect, item.bg, item.border, item.label, item.sub);
          } else {
            ctx.fillStyle = 'rgba(47, 138, 103, 0.22)';
            ctx.strokeStyle = 'rgba(158, 230, 196, 0.45)';
            this.roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 8);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#9EE6C4';
            ctx.font = '700 13px Spectral, serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(`✓ ${item.label} Placed`, rect.x + rect.w * 0.5, rect.y + rect.h * 0.5);
          }
        });
      } else {
        ctx.fillText('ALGEBRAIC BALANCE', rx + 14, ry + 24);
        ctx.fillStyle = '#FFF8E6';
        ctx.font = '400 15px Spectral, serif';
        ctx.textAlign = 'left';
        const lines =
          this.state.stage === 'choose_corner'
            ? [
                `Current area: x² + ${this.config.b}x = ${this.config.c}`,
                `Missing corner: ${halfB} × ${halfB}`,
                `Pick the corner area below`,
                `to complete the big square!`,
              ]
            : this.state.stage === 'solve_x'
            ? [
                `Perfect square formed:`,
                `(x + ${halfB})² = ${this.config.c} + ${cornerArea} = ${totalArea}`,
                `Square root of ${totalArea} is ${fullSide}.`,
                `So x + ${halfB} = ${fullSide}. Pick x below!`,
              ]
            : [
                `Proof Complete!`,
                `x = ${this.config.solutionX} ${this.config.unitLabel}`,
                `Your astrolabe rim notches`,
                `are engraved with precision!`,
              ];
        lines.forEach((ln, idx) => {
          ctx.fillText(ln, rx + 14, ry + 54 + idx * 24);
        });
      }
    }

    // Draw currently dragged ghost tile
    if (this.draggingTile) {
      const label = this.draggingTile === 'x2' ? 'x²' : `${halfB}x`;
      const bg = this.draggingTile === 'x2' ? '#1E4A8A' : '#9E781C';
      const border = this.draggingTile === 'x2' ? '#7AB4FF' : '#F3D27A';
      this.drawTile(
        ctx,
        { x: this.dragPos.x - 42, y: this.dragPos.y - 26, w: 84, h: 52 },
        bg,
        border,
        label,
        'Drop on mat',
      );
    }

    ctx.restore();
  }

  private drawTile(
    ctx: CanvasRenderingContext2D,
    r: { x: number; y: number; w: number; h: number },
    bg: string,
    border: string,
    title: string,
    sub: string,
  ): void {
    ctx.save();
    this.roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = border;
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 16px SpaceMono, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, r.x + r.w * 0.5, r.y + r.h * 0.42);

    ctx.fillStyle = 'rgba(255, 248, 230, 0.85)';
    ctx.font = '400 12px Spectral, serif';
    ctx.fillText(sub, r.x + r.w * 0.5, r.y + r.h * 0.72);
    ctx.restore();
  }

  private roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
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
