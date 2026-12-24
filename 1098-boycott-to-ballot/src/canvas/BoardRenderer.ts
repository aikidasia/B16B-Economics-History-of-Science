import {
  DOWNTOWN_DEST,
  MONTGOMERY_HUBS,
  SITIN_STAGES,
} from '../data/content';
import {
  ActiveCarAnimation,
  FloatingNotice,
  HubConfig,
  PhaseId,
  ScreenState,
} from '../types';

export interface RenderSnapshot {
  screen: ScreenState;
  phase: PhaseId;
  time: number;
  dayDemands: Record<string, number>;
  assignments: Record<string, number>;
  meetingScheduled: boolean;
  highlightedHubId: string | null;
  hoveredHubId: string | null;
  dispatchingAnim: number; // 0 when idle, >0 during shift dispatch wave
  cars: ActiveCarAnimation[];
  notices: FloatingNotice[];
  sitInIndex: number;
  publicSupport: number;
  moralCoalition: number;
  disciplineScore: number;
  linkedChainCount: number;
}

export class BoardRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;

  private images: Record<string, HTMLImageElement> = {};
  private loadedImages: Record<string, boolean> = {};

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = ctx;
    this.preloadImages();
    this.resize();
  }

  private preloadImages(): void {
    const manifest: Record<string, string> = {
      titleMural: 'assets/backgrounds/title_mural.png',
      mapBg: 'assets/backgrounds/montgomery_map_bg.png',
      sedan: 'assets/sprites/carpool_sedan.png',
      church: 'assets/sprites/hub_church.png',
      seal: 'assets/sprites/courthouse_seal.png',
    };
    for (const [key, src] of Object.entries(manifest)) {
      const img = new Image();
      img.onload = () => {
        this.loadedImages[key] = true;
      };
      img.src = src;
      this.images[key] = img;
    }
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(320, Math.floor(rect.width || window.innerWidth));
    this.height = Math.max(240, Math.floor(rect.height || window.innerHeight));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  getMapViewport(): { x: number; y: number; w: number; h: number } {
    const ws = document.getElementById('workspace');
    const panel = document.getElementById('side-panel');
    if (ws) {
      const wr = ws.getBoundingClientRect();
      if (wr.width > 0 && wr.height > 0) {
        const panelVisible = panel && !panel.classList.contains('hidden');
        if (panelVisible) {
          const pr = panel.getBoundingClientRect();
          const stacked = pr.width > wr.width * 0.85;
          if (stacked) {
            return {
              x: wr.left,
              y: wr.top,
              w: Math.max(200, wr.width),
              h: Math.max(120, pr.top - wr.top - 8),
            };
          }
          return {
            x: wr.left,
            y: wr.top,
            w: Math.max(200, pr.left - wr.left - 10),
            h: Math.max(140, wr.height),
          };
        }
        return { x: wr.left, y: wr.top, w: wr.width, h: wr.height };
      }
    }
    const isPortrait = this.width <= 720;
    const topPad = isPortrait ? 92 : 68;
    const rightReserve = isPortrait ? 12 : Math.min(372, this.width * 0.44);
    const bottomReserve = isPortrait ? this.height * 0.48 : 16;
    return {
      x: 12,
      y: topPad,
      w: Math.max(220, this.width - rightReserve - 18),
      h: Math.max(160, this.height - topPad - bottomReserve),
    };
  }

  hubToScreen(nx: number, ny: number): { x: number; y: number } {
    const vp = this.getMapViewport();
    // Remap normalized coordinates (0.12..0.60, 0.22..0.78) cleanly inside the active map frame
    const u = (nx - 0.08) / 0.56;
    const v = (ny - 0.16) / 0.68;
    return {
      x: vp.x + Math.max(0.08, Math.min(0.92, u)) * vp.w,
      y: vp.y + Math.max(0.12, Math.min(0.88, v)) * vp.h,
    };
  }

  hitTestHub(clientX: number, clientY: number): HubConfig | null {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const hitRadius = this.width <= 860 ? 40 : 46;
    for (const hub of MONTGOMERY_HUBS) {
      const pos = this.hubToScreen(hub.nx, hub.ny);
      const dx = x - pos.x;
      const dy = y - pos.y;
      if (dx * dx + dy * dy <= hitRadius * hitRadius) {
        return hub;
      }
    }
    return null;
  }

  render(snap: RenderSnapshot): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // Base warm newsprint parchment fill
    ctx.fillStyle = '#F4ECD8';
    ctx.fillRect(0, 0, this.width, this.height);

    if (snap.screen === 'title') {
      this.renderTitleBackdrop(snap.time);
      return;
    }

    if (snap.phase === 1) {
      this.renderPhase1Map(snap);
    } else if (snap.phase === 2) {
      this.renderPhase2Stage(snap);
    } else {
      this.renderPhase3Backdrop(snap);
    }

    this.renderPaperFrame();
  }

  private renderTitleBackdrop(time: number): void {
    const ctx = this.ctx;
    if (this.loadedImages.titleMural) {
      this.drawCoverImage(this.images.titleMural, 0, 0, this.width, this.height, 0.92);
    }

    // Animated mid-century archival timeline ribbon at bottom
    const ribbonY = this.height - 46;
    ctx.fillStyle = 'rgba(31, 35, 38, 0.85)';
    ctx.fillRect(0, ribbonY, this.width, 46);
    ctx.strokeStyle = '#B6862C';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, ribbonY);
    ctx.lineTo(this.width, ribbonY);
    ctx.stroke();

    // Moving vintage carpool sedan along the timeline road
    if (this.loadedImages.sedan) {
      const carW = 68;
      const carH = 34;
      const travel = ((time * 52) % (this.width + 120)) - 60;
      ctx.drawImage(this.images.sedan, travel, ribbonY + 6, carW, carH);
    }
  }

  private renderPhase1Map(snap: RenderSnapshot): void {
    const ctx = this.ctx;
    const vp = this.getMapViewport();

    // Draw vintage Montgomery map background across viewport
    if (this.loadedImages.mapBg) {
      this.drawCoverImage(this.images.mapBg, 0, 0, this.width, this.height, 0.88);
    }

    // Subtle editorial vignette around the active map area
    ctx.save();
    ctx.fillStyle = 'rgba(244, 236, 216, 0.24)';
    ctx.fillRect(vp.x, vp.y, vp.w, vp.h);
    ctx.strokeStyle = '#1F2326';
    ctx.lineWidth = 2;
    ctx.strokeRect(vp.x, vp.y, vp.w, vp.h);

    // Editorial cartographic header badge inside map (desktop / spacious viewports only)
    if (vp.h >= 300 && vp.w >= 460) {
      ctx.fillStyle = 'rgba(250, 245, 232, 0.92)';
      ctx.fillRect(vp.x + 10, vp.y + 10, Math.min(272, vp.w - 20), 42);
      ctx.strokeStyle = '#1F2326';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(vp.x + 10, vp.y + 10, Math.min(272, vp.w - 20), 42);

      ctx.fillStyle = '#23535B';
      ctx.font = '700 10px SpaceMono, monospace';
      ctx.fillText('MONTGOMERY DISPATCH GRID • 1955–56', vp.x + 18, vp.y + 25);
      ctx.fillStyle = '#1F2326';
      ctx.font = '700 13px Spectral, Georgia, serif';
      ctx.fillText('Tap any hub to assign volunteer cars', vp.x + 18, vp.y + 43);
    }

    const downtown = this.hubToScreen(DOWNTOWN_DEST.nx, DOWNTOWN_DEST.ny);

    // Draw dashed charcoal/brass routes from each hub to Downtown Square
    for (const hub of MONTGOMERY_HUBS) {
      const pos = this.hubToScreen(hub.nx, hub.ny);
      const assigned = snap.assignments[hub.id] || 0;
      const demand = snap.dayDemands[hub.id] || 0;
      const covered = assigned * 12 >= demand && demand > 0;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
      const midX = (pos.x + downtown.x) * 0.5;
      const midY = (pos.y + downtown.y) * 0.5 - 14;
      ctx.quadraticCurveTo(midX, midY, downtown.x, downtown.y);

      ctx.setLineDash(assigned > 0 ? [10, 6] : [5, 7]);
      ctx.lineDashOffset = assigned > 0 ? -snap.time * 28 : 0;
      ctx.lineWidth = assigned > 0 ? 4 : 2.2;
      ctx.strokeStyle = covered ? '#2C7A4B' : assigned > 0 ? '#23535B' : 'rgba(31, 35, 38, 0.45)';
      ctx.stroke();
      ctx.restore();
    }

    // Draw animated carpool sedans along assigned routes
    for (const car of snap.cars) {
      const hub = MONTGOMERY_HUBS.find((h) => h.id === car.hubId);
      if (!hub) continue;
      const start = this.hubToScreen(hub.nx, hub.ny);
      const end = downtown;
      const t = car.progress;
      const midX = (start.x + end.x) * 0.5;
      const midY = (start.y + end.y) * 0.5 - 14 + car.laneOffset;

      // Quadratic Bezier point & tangent
      const inv = 1 - t;
      const cx = inv * inv * start.x + 2 * inv * t * midX + t * t * end.x;
      const cy = inv * inv * start.y + 2 * inv * t * midY + t * t * end.y;
      const tx = 2 * inv * (midX - start.x) + 2 * t * (end.x - midX);
      const ty = 2 * inv * (midY - start.y) + 2 * t * (end.y - midY);
      const angle = Math.atan2(ty, tx) + (car.direction < 0 ? Math.PI : 0);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      if (this.loadedImages.sedan) {
        ctx.drawImage(this.images.sedan, -22, -11, 44, 22);
      } else {
        ctx.fillStyle = '#23535B';
        ctx.fillRect(-14, -7, 28, 14);
      }
      ctx.restore();
    }

    // Draw Downtown Square central destination marker
    ctx.save();
    ctx.fillStyle = '#1F2326';
    ctx.beginPath();
    ctx.arc(downtown.x, downtown.y, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#B6862C';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#FAF5E8';
    ctx.font = '700 10px SpaceMono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('WORK', downtown.x, downtown.y + 3);

    // Downtown label pill
    this.drawMapPill(downtown.x, downtown.y + 32, 'DOWNTOWN SQUARE', '#1F2326', '#FAF5E8');
    ctx.restore();

    // Draw each neighborhood pickup hub
    for (const hub of MONTGOMERY_HUBS) {
      const pos = this.hubToScreen(hub.nx, hub.ny);
      const assigned = snap.assignments[hub.id] || 0;
      const demand = snap.dayDemands[hub.id] || 0;
      const covered = assigned * 12 >= demand && demand > 0;
      const isHighlighted = snap.highlightedHubId === hub.id;
      const isHovered = snap.hoveredHubId === hub.id;

      // Pulsing brass tutorial / focus ring
      if (isHighlighted || isHovered) {
        const pulse = 1 + Math.sin(snap.time * 5) * 0.14;
        ctx.save();
        ctx.strokeStyle = isHighlighted ? '#B6862C' : '#23535B';
        ctx.lineWidth = isHighlighted ? 4 : 2.5;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 30 * pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Hub circle plate
      ctx.save();
      ctx.fillStyle = covered ? '#E7F4EC' : '#FAF5E8';
      ctx.strokeStyle = covered ? '#2C7A4B' : assigned > 0 ? '#23535B' : '#9B2C2C';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Icon inside hub
      if (hub.isMeetingHall && this.loadedImages.church) {
        ctx.drawImage(this.images.church, pos.x - 16, pos.y - 18, 32, 32);
      } else if (this.loadedImages.sedan) {
        ctx.drawImage(this.images.sedan, pos.x - 17, pos.y - 9, 34, 17);
      } else {
        ctx.fillStyle = '#1F2326';
        ctx.font = '700 11px SpaceMono, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('HUB', pos.x, pos.y + 4);
      }

      // Assigned count badge on top-right of hub
      ctx.fillStyle = assigned > 0 ? '#23535B' : '#9B2C2C';
      ctx.beginPath();
      ctx.arc(pos.x + 18, pos.y - 17, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FAF5E8';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#FAF5E8';
      ctx.font = '700 11px SpaceMono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${assigned}`, pos.x + 18, pos.y - 13);

      // Hub name + commuter demand pill below
      const label = `${hub.name.toUpperCase()} (${demand})`;
      this.drawMapPill(
        pos.x,
        pos.y + 36,
        label,
        covered ? '#2C7A4B' : '#FAF5E8',
        covered ? '#FAF5E8' : '#1F2326'
      );

      if (hub.isMeetingHall && snap.meetingScheduled) {
        this.drawMapPill(pos.x, pos.y - 34, 'MEETING SET', '#B6862C', '#FFFDF7');
      }
      ctx.restore();
    }

    // Floating civic feedback notices
    for (const n of snap.notices) {
      const pos = this.hubToScreen(n.nx, n.ny);
      const t = n.age / n.duration;
      const alpha = Math.max(0, 1 - t);
      ctx.save();
      ctx.globalAlpha = alpha;
      this.drawMapPill(pos.x, pos.y - 38 - t * 34, n.text, n.color, '#FAF5E8');
      ctx.restore();
    }

    ctx.restore();
  }

  private renderPhase2Stage(snap: RenderSnapshot): void {
    const ctx = this.ctx;
    const isNarrow = this.width <= 860;
    const stageW = isNarrow ? this.width - 24 : this.width - Math.min(390, this.width * 0.45);
    const stageH = isNarrow ? this.height * 0.38 : this.height - 96;
    const sx = 14;
    const sy = isNarrow ? 88 : 74;

    // Subtle vintage map texture behind the strategy diagram
    if (this.loadedImages.mapBg) {
      this.drawCoverImage(this.images.mapBg, 0, 0, this.width, this.height, 0.22);
    }

    ctx.save();
    ctx.fillStyle = 'rgba(250, 245, 232, 0.88)';
    ctx.fillRect(sx, sy, stageW, stageH);
    ctx.strokeStyle = '#1F2326';
    ctx.lineWidth = 2;
    ctx.strokeRect(sx, sy, stageW, stageH);

    // Editorial title inside stage
    ctx.fillStyle = '#9B2C2C';
    ctx.font = '700 11px SpaceMono, monospace';
    ctx.fillText('PHASE II • NONVIOLENT STRATEGIC DISCIPLINE PATHWAY (1960–1963)', sx + 16, sy + 26);

    ctx.fillStyle = '#1F2326';
    ctx.font = '700 20px Spectral, Georgia, serif';
    ctx.fillText('From Youth Workshops to National Coalition', sx + 16, sy + 52);

    // Draw 3 connected timeline nodes
    const nodeY = sy + stageH * 0.52;
    const padX = Math.max(54, stageW * 0.16);
    const stepSpan = (stageW - padX * 2) / 2;

    // Connecting brass/ink track line
    ctx.strokeStyle = '#1F2326';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(sx + padX, nodeY);
    ctx.lineTo(sx + padX + stepSpan * 2, nodeY);
    ctx.stroke();

    // Animated progress ink fill
    const progX = sx + padX + stepSpan * Math.min(2, snap.sitInIndex);
    ctx.strokeStyle = '#B6862C';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(sx + padX, nodeY);
    ctx.lineTo(progX, nodeY);
    ctx.stroke();

    SITIN_STAGES.forEach((stage, idx) => {
      const nx = sx + padX + stepSpan * idx;
      const done = idx < snap.sitInIndex;
      const current = idx === snap.sitInIndex;

      if (current) {
        const pulse = 1 + Math.sin(snap.time * 4) * 0.1;
        ctx.strokeStyle = '#B6862C';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(nx, nodeY, 34 * pulse, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = done ? '#2C7A4B' : current ? '#23535B' : '#E6DAC0';
      ctx.strokeStyle = '#1F2326';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(nx, nodeY, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = done || current ? '#FAF5E8' : '#1F2326';
      ctx.font = '700 14px SpaceMono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(done ? '✓' : `0${idx + 1}`, nx, nodeY + 5);

      ctx.fillStyle = '#1F2326';
      ctx.font = '700 12px Spectral, Georgia, serif';
      const shortTitle = idx === 0 ? 'Roleplay Workshop' : idx === 1 ? 'Lunch Counter Sit-In' : 'Coalition & March';
      ctx.fillText(shortTitle, nx, nodeY + 46);
      ctx.fillStyle = '#4A4F54';
      ctx.font = '700 10px SpaceMono, monospace';
      ctx.fillText(stage.yearLabel, nx, nodeY + 62);
    });

    // Bottom coalition meters inside stage
    if (stageH > 220) {
      const barY = sy + stageH - 54;
      const barW = Math.min(200, (stageW - 60) / 3);
      const metrics = [
        { label: 'PUBLIC SUPPORT', val: snap.publicSupport, col: '#23535B' },
        { label: 'MORAL COALITION', val: snap.moralCoalition, col: '#B6862C' },
        { label: 'DISCIPLINE', val: snap.disciplineScore, col: '#2C7A4B' },
      ];
      metrics.forEach((m, i) => {
        const bx = sx + 16 + i * (barW + 14);
        ctx.textAlign = 'left';
        ctx.fillStyle = '#1F2326';
        ctx.font = '700 10px SpaceMono, monospace';
        ctx.fillText(`${m.label}: ${m.val}%`, bx, barY);
        ctx.fillStyle = '#E6DAC0';
        ctx.fillRect(bx, barY + 6, barW, 12);
        ctx.fillStyle = m.col;
        ctx.fillRect(bx, barY + 6, (barW * Math.max(0, Math.min(100, m.val))) / 100, 12);
        ctx.strokeStyle = '#1F2326';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(bx, barY + 6, barW, 12);
      });
    }

    ctx.restore();
  }

  private renderPhase3Backdrop(snap: RenderSnapshot): void {
    const ctx = this.ctx;
    if (this.loadedImages.titleMural) {
      this.drawCoverImage(this.images.titleMural, 0, 0, this.width, this.height, 0.2);
    }

    // Dignified watermark courthouse seal centered behind the Legal Board
    if (this.loadedImages.seal) {
      const size = Math.min(this.width, this.height) * 0.42;
      ctx.save();
      ctx.globalAlpha = 0.14;
      ctx.drawImage(
        this.images.seal,
        (this.width - size) * 0.5,
        (this.height - size) * 0.5,
        size,
        size
      );
      ctx.restore();
    }

    // Subtle animated archival gold grid lines
    ctx.save();
    ctx.strokeStyle = 'rgba(182, 134, 44, 0.16)';
    ctx.lineWidth = 1;
    const step = 48;
    for (let x = 0; x < this.width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
      ctx.stroke();
    }
    for (let y = 0; y < this.height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
      ctx.stroke();
    }

    // Progress seal stamp pulse when chains are linked
    if (snap.linkedChainCount > 0) {
      ctx.fillStyle = 'rgba(44, 122, 75, 0.08)';
      ctx.fillRect(0, 0, this.width, this.height);
    }
    ctx.restore();
  }

  private renderPaperFrame(): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.strokeStyle = 'rgba(31, 35, 38, 0.25)';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, this.width - 6, this.height - 6);
    ctx.restore();
  }

  private drawMapPill(
    cx: number,
    cy: number,
    text: string,
    bg: string,
    fg: string
  ): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.font = '700 10.5px SpaceMono, monospace';
    const w = ctx.measureText(text).width + 14;
    const h = 20;
    ctx.fillStyle = bg;
    ctx.strokeStyle = '#1F2326';
    ctx.lineWidth = 1.5;
    ctx.fillRect(cx - w / 2, cy - h / 2, w, h);
    ctx.strokeRect(cx - w / 2, cy - h / 2, w, h);
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, cy + 0.5);
    ctx.restore();
  }

  private drawCoverImage(
    img: HTMLImageElement,
    x: number,
    y: number,
    w: number,
    h: number,
    alpha: number
  ): void {
    const ctx = this.ctx;
    const iw = img.naturalWidth || 1;
    const ih = img.naturalHeight || 1;
    const scale = Math.max(w / iw, h / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = x + (w - dw) * 0.5;
    const dy = y + (h - dh) * 0.5;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();
  }
}
