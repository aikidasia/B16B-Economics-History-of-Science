import Phaser from 'phaser';
import { NEIGHBORS } from '../data/content';
import { GameManager } from '../state/GameManager';
import { BuildingType, GameStateSnapshot, Province, RailRoute } from '../types';

interface MapTransform {
  left: number;
  top: number;
  width: number;
  height: number;
  scale: number;
}

interface RippleEffect {
  nx: number;
  ny: number;
  age: number;
  maxAge: number;
  color: number;
}

export class TableScene extends Phaser.Scene {
  private manager!: GameManager;
  private snapshot: GameStateSnapshot | null = null;
  private bgImage!: Phaser.GameObjects.Image;
  private mapGraphics!: Phaser.GameObjects.Graphics;
  private dynamicLayer!: Phaser.GameObjects.Container;
  private hitZones: Phaser.GameObjects.Zone[] = [];
  private labelObjects: Phaser.GameObjects.GameObject[] = [];
  private tokenSprites: Phaser.GameObjects.Image[] = [];
  private disputeSeal: Phaser.GameObjects.Image | null = null;
  private bandungBanner: Phaser.GameObjects.Container | null = null;
  private ripples: RippleEffect[] = [];
  private animTime = 0;
  private mapRect: MapTransform = { left: 0, top: 0, width: 1280, height: 720, scale: 1 };
  private onStateBound!: (snap: GameStateSnapshot) => void;
  private onRouteVfxBound!: (routeId: string) => void;
  private onProvinceVfxBound!: (provId: string) => void;
  private onNeighborVfxBound!: (neighborId: string) => void;
  private onResizeBound!: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'TableScene' });
  }

  public setManager(manager: GameManager): void {
    this.manager = manager;
  }

  public preload(): void {
    this.load.image('treaty_map', 'assets/backgrounds/treaty_table_map.png');
    this.load.image('token_university', 'assets/sprites/token_university.png');
    this.load.image('token_clinic', 'assets/sprites/token_clinic.png');
    this.load.image('token_archive', 'assets/sprites/token_archive.png');
    this.load.image('token_rail_hub', 'assets/sprites/token_rail_hub.png');
    this.load.image('token_diplomat_seal', 'assets/sprites/token_diplomat_seal.png');
  }

  public create(): void {
    this.hitZones = [];
    this.labelObjects = [];
    this.tokenSprites = [];
    this.ripples = [];
    this.disputeSeal = null;
    this.bandungBanner = null;

    this.bgImage = this.add.image(0, 0, 'treaty_map').setOrigin(0.5, 0.5).setDepth(0);
    this.mapGraphics = this.add.graphics().setDepth(5);
    this.dynamicLayer = this.add.container(0, 0).setDepth(10);

    this.onStateBound = (snap: GameStateSnapshot) => {
      this.snapshot = snap;
      this.rebuildInteractiveObjects();
    };
    this.onRouteVfxBound = (routeId: string) => {
      const r = this.snapshot?.routes.find((rt) => rt.id === routeId);
      if (!r || !this.snapshot) return;
      const a = this.snapshot.provinces.find((p) => p.id === r.from);
      const b = this.snapshot.provinces.find((p) => p.id === r.to);
      if (a && b) {
        this.spawnRipple((a.nx + b.nx) / 2, (a.ny + b.ny) / 2, 0xe7c067);
      }
    };
    this.onProvinceVfxBound = (provId: string) => {
      const p = this.snapshot?.provinces.find((pr) => pr.id === provId);
      if (p) this.spawnRipple(p.nx, p.ny, 0xe7c067);
    };
    this.onNeighborVfxBound = (neighborId: string) => {
      const n = NEIGHBORS.find((nb) => nb.id === neighborId);
      if (n) this.spawnRipple(n.nx, n.ny, 0x6f9462);
    };
    this.onResizeBound = () => {
      this.updateLayout();
      this.rebuildInteractiveObjects();
    };

    this.manager.on('state', this.onStateBound);
    this.manager.on('vfx:route', this.onRouteVfxBound);
    this.manager.on('vfx:province', this.onProvinceVfxBound);
    this.manager.on('vfx:neighbor', this.onNeighborVfxBound);
    this.scale.on('resize', this.onResizeBound);

    this.events.once('shutdown', () => {
      this.manager.off('state', this.onStateBound);
      this.manager.off('vfx:route', this.onRouteVfxBound);
      this.manager.off('vfx:province', this.onProvinceVfxBound);
      this.manager.off('vfx:neighbor', this.onNeighborVfxBound);
      this.scale.off('resize', this.onResizeBound);
    });

    this.snapshot = this.manager.getSnapshot();
    this.updateLayout();
    this.rebuildInteractiveObjects();
    this.manager.emit('scene-ready');
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.animTime += dt;

    for (let i = this.ripples.length - 1; i >= 0; i--) {
      this.ripples[i].age += dt;
      if (this.ripples[i].age >= this.ripples[i].maxAge) {
        this.ripples.splice(i, 1);
      }
    }

    if (this.disputeSeal) {
      const pulse = 1 + Math.sin(this.animTime * 4.2) * 0.08;
      this.disputeSeal.setScale(this.getTokenScale(0.24) * pulse);
    }

    this.drawCartography();
  }

  public stepSimulation(seconds: number): void {
    this.animTime += seconds;
    this.drawCartography();
  }

  private updateLayout(): void {
    const vw = this.scale.width;
    const vh = this.scale.height;
    const isPortrait = vh > vw;

    // Reserve clean breathing room for top HUD and bottom dock
    const topSafe = isPortrait ? 190 : vh < 460 ? 64 : 112;
    const bottomSafe = isPortrait ? 104 : vh < 460 ? 78 : 112;
    const usableH = Math.max(180, vh - topSafe - bottomSafe);

    // Background image is 2048x1024 (2:1).
    // On portrait, fit the parchment map width (0.72 of texture) cleanly inside vw so every province is tappable.
    const texW = 2048;
    const texH = 1024;
    const parchmentFitScale = Math.min(vw / (texW * 0.72), usableH / (texH * 0.76));
    const coverScale = Math.max(vw / texW, vh / texH);
    const scale = isPortrait
      ? parchmentFitScale
      : Math.min(coverScale * 1.05, Math.max(parchmentFitScale, coverScale * 0.85));

    const drawW = texW * scale;
    const drawH = texH * scale;
    const centerX = vw * 0.5;
    const centerY = topSafe + usableH * 0.5;

    this.bgImage.setPosition(centerX, centerY).setDisplaySize(drawW, drawH);
    this.mapRect = {
      left: centerX - drawW * 0.5,
      top: centerY - drawH * 0.5,
      width: drawW,
      height: drawH,
      scale,
    };
  }

  private toScreen(nx: number, ny: number): { x: number; y: number } {
    return {
      x: this.mapRect.left + nx * this.mapRect.width,
      y: this.mapRect.top + ny * this.mapRect.height,
    };
  }

  private getTokenScale(baseFactor: number): number {
    return Math.max(0.14, Math.min(0.32, this.mapRect.scale * baseFactor * 1.45));
  }

  private spawnRipple(nx: number, ny: number, color: number): void {
    this.ripples.push({ nx, ny, age: 0, maxAge: 0.9, color });
  }

  private rebuildInteractiveObjects(): void {
    if (!this.snapshot) return;

    for (const z of this.hitZones) z.destroy();
    for (const o of this.labelObjects) o.destroy();
    for (const s of this.tokenSprites) s.destroy();
    if (this.bandungBanner) {
      this.bandungBanner.destroy();
      this.bandungBanner = null;
    }
    this.hitZones = [];
    this.labelObjects = [];
    this.tokenSprites = [];
    this.disputeSeal = null;
    this.dynamicLayer.removeAll(false);

    const snap = this.snapshot;

    // 1. Route clickable hitzones (midpoint of each rail line)
    for (const route of snap.routes) {
      const from = snap.provinces.find((p) => p.id === route.from);
      const to = snap.provinces.find((p) => p.id === route.to);
      if (!from || !to) continue;
      const p1 = this.toScreen(from.nx, from.ny);
      const p2 = this.toScreen(to.nx, to.ny);
      const mx = (p1.x + p2.x) * 0.5;
      const my = (p1.y + p2.y) * 0.5;

      const zone = this.add
        .zone(mx, my, 68, 46)
        .setInteractive({ useHandCursor: true })
        .setDepth(14);
      zone.on('pointerdown', () => {
        this.manager.handleRouteClick(route.id);
      });
      this.hitZones.push(zone);

      // Small route status badge when Domestic Rail card is selected or on Colonial Export lines
      if (route.status === 'colonial_export' || snap.selectedCardId === 'domestic_rail') {
        const badgeText =
          route.status === 'colonial_export'
            ? 'EXPORT RAIL'
            : route.status === 'unbuilt'
              ? '+ BUILD RAIL'
              : 'DOMESTIC';
        const bgCol =
          route.status === 'colonial_export'
            ? '#993f29'
            : route.status === 'unbuilt'
              ? '#182b3e'
              : '#4f6d45';
        const label = this.add
          .text(mx, my, badgeText, {
            fontFamily: 'AtlasSerif, Georgia, serif',
            fontSize: '11px',
            fontStyle: 'bold',
            color: '#fff9ef',
            backgroundColor: bgCol,
            padding: { x: 5, y: 2 },
          })
          .setOrigin(0.5, 0.5)
          .setDepth(13);
        this.labelObjects.push(label);
      }
    }

    // 2. Province nodes, labels, and placed architectural tokens
    for (const prov of snap.provinces) {
      const pos = this.toScreen(prov.nx, prov.ny);

      const zone = this.add
        .zone(pos.x, pos.y, 76, 76)
        .setInteractive({ useHandCursor: true })
        .setDepth(16);
      zone.on('pointerdown', () => {
        this.manager.handleProvinceClick(prov.id);
      });
      this.hitZones.push(zone);

      // Province name plaque
      const nameTxt = this.add
        .text(pos.x, pos.y + 24, prov.name, {
          fontFamily: 'AtlasSerif, Georgia, serif',
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#182b3e',
          backgroundColor: 'rgba(244, 236, 216, 0.92)',
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5, 0)
        .setDepth(15);
      this.labelObjects.push(nameTxt);

      // Placed building tokens arranged neatly around the province node
      const tokenMap: Record<BuildingType, string> = {
        university: 'token_university',
        clinic: 'token_clinic',
        archive: 'token_archive',
        rail_hub: 'token_rail_hub',
      };
      const offsets = [
        { dx: -26, dy: -22 },
        { dx: 26, dy: -22 },
        { dx: -28, dy: 4 },
        { dx: 28, dy: 4 },
      ];
      prov.buildings.forEach((bType, idx) => {
        const off = offsets[idx % offsets.length];
        const spr = this.add
          .image(pos.x + off.dx, pos.y + off.dy, tokenMap[bType])
          .setScale(this.getTokenScale(0.22))
          .setDepth(14);
        this.tokenSprites.push(spr);
      });

      // Border dispute seal in Northern Frontier
      if (prov.hasBorderDispute) {
        const seal = this.add
          .image(pos.x + 34, pos.y - 24, 'token_diplomat_seal')
          .setScale(this.getTokenScale(0.24))
          .setDepth(17);
        this.disputeSeal = seal;
        this.tokenSprites.push(seal);

        const disputeTag = this.add
          .text(pos.x + 34, pos.y - 50, 'BORDER DISPUTE', {
            fontFamily: 'AtlasSerif, Georgia, serif',
            fontSize: '10.5px',
            fontStyle: 'bold',
            color: '#fff9ef',
            backgroundColor: '#c2593f',
            padding: { x: 5, y: 2 },
          })
          .setOrigin(0.5, 0.5)
          .setDepth(18);
        this.labelObjects.push(disputeTag);
      }
    }

    // 3. Neighbor delegation medallions (for Bilateral Barter)
    for (const neighbor of NEIGHBORS) {
      const pos = this.toScreen(neighbor.nx, neighbor.ny);
      const seal = this.add
        .image(pos.x, pos.y, 'token_diplomat_seal')
        .setScale(this.getTokenScale(0.18))
        .setAlpha(0.92)
        .setDepth(12);
      this.tokenSprites.push(seal);

      const nLabel = this.add
        .text(pos.x, pos.y + 20, `${neighbor.name}\n(Barter)`, {
          fontFamily: 'AtlasSerif, Georgia, serif',
          fontSize: '11px',
          fontStyle: 'bold',
          align: 'center',
          color: '#f4ecd8',
          backgroundColor: 'rgba(24, 43, 62, 0.88)',
          padding: { x: 6, y: 3 },
        })
        .setOrigin(0.5, 0)
        .setDepth(13);
      this.labelObjects.push(nLabel);

      const zone = this.add
        .zone(pos.x, pos.y + 8, 96, 66)
        .setInteractive({ useHandCursor: true })
        .setDepth(15);
      zone.on('pointerdown', () => {
        this.manager.handleNeighborClick(neighbor.id);
      });
      this.hitZones.push(zone);
    }

    // 4. Glowing 1955 Bandung Conference Banner on the map during 1955
    if (snap.isBandungYear && snap.screen === 'playing') {
      const topCenter = this.toScreen(0.5, 0.16);
      const bannerBg = this.add
        .rectangle(0, 0, 320, 34, 0x993f29, 0.94)
        .setStrokeStyle(2, 0xe7c067);
      const bannerTxt = this.add
        .text(0, 0, '★ 1955 BANDUNG NON-ALIGNED SUMMIT ★', {
          fontFamily: 'AtlasSerif, Georgia, serif',
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#f4ecd8',
        })
        .setOrigin(0.5, 0.5);
      this.bandungBanner = this.add
        .container(topCenter.x, topCenter.y, [bannerBg, bannerTxt])
        .setDepth(19);
    }
  }

  private drawCartography(): void {
    this.mapGraphics.clear();
    if (!this.snapshot) return;
    const snap = this.snapshot;

    // 1. Draw inherited colonial border line along northern frontier
    const borderPts = [
      this.toScreen(0.32, 0.19),
      this.toScreen(0.46, 0.21),
      this.toScreen(0.58, 0.19),
      this.toScreen(0.70, 0.22),
    ];
    const hasDispute = snap.provinces.some((p) => p.hasBorderDispute);
    this.mapGraphics.lineStyle(
      3,
      hasDispute ? 0xc2593f : 0x4f6d45,
      hasDispute ? 0.72 + Math.sin(this.animTime * 4) * 0.2 : 0.65
    );
    for (let i = 0; i < borderPts.length - 1; i++) {
      this.drawDashedLine(borderPts[i].x, borderPts[i].y, borderPts[i + 1].x, borderPts[i + 1].y, 10, 7);
    }

    // 2. Draw all rail routes (Colonial Export vs Unbuilt vs Domestic)
    for (const route of snap.routes) {
      const from = snap.provinces.find((p) => p.id === route.from);
      const to = snap.provinces.find((p) => p.id === route.to);
      if (!from || !to) continue;
      const p1 = this.toScreen(from.nx, from.ny);
      const p2 = this.toScreen(to.nx, to.ny);

      const highlightTarget = snap.selectedCardId === 'domestic_rail' && route.status !== 'domestic';

      if (route.status === 'colonial_export') {
        if (highlightTarget) {
          this.mapGraphics.lineStyle(11, 0xe7c067, 0.45 + Math.sin(this.animTime * 6) * 0.2);
          this.mapGraphics.lineBetween(p1.x, p1.y, p2.x, p2.y);
        }
        this.mapGraphics.lineStyle(4.5, 0xb8432e, 0.92);
        this.drawDashedLine(p1.x, p1.y, p2.x, p2.y, 12, 8);

        // Animated export drain bead moving toward harbor
        const t = (this.animTime * 0.45) % 1;
        const bx = Phaser.Math.Linear(p1.x, p2.x, t);
        const by = Phaser.Math.Linear(p1.y, p2.y, t);
        this.mapGraphics.fillStyle(0xc2593f, 0.95);
        this.mapGraphics.fillCircle(bx, by, 5);
      } else if (route.status === 'unbuilt') {
        if (highlightTarget) {
          this.mapGraphics.lineStyle(9, 0xe7c067, 0.4 + Math.sin(this.animTime * 6) * 0.2);
          this.mapGraphics.lineBetween(p1.x, p1.y, p2.x, p2.y);
        }
        this.mapGraphics.lineStyle(2.5, 0x182b3e, 0.42);
        this.drawDashedLine(p1.x, p1.y, p2.x, p2.y, 5, 7);
      } else {
        // Domestic upgraded rail: deep navy sleeper + glowing gold core + animated two-way train blips
        this.mapGraphics.lineStyle(7, 0x182b3e, 0.85);
        this.mapGraphics.lineBetween(p1.x, p1.y, p2.x, p2.y);
        this.mapGraphics.lineStyle(3.2, 0xe7c067, 0.96);
        this.mapGraphics.lineBetween(p1.x, p1.y, p2.x, p2.y);

        const t = (this.animTime * 0.32) % 1;
        const bx = Phaser.Math.Linear(p1.x, p2.x, t);
        const by = Phaser.Math.Linear(p1.y, p2.y, t);
        this.mapGraphics.fillStyle(0x4f6d45, 1);
        this.mapGraphics.fillCircle(bx, by, 5.5);
        this.mapGraphics.lineStyle(1.5, 0xf4ecd8, 1);
        this.mapGraphics.strokeCircle(bx, by, 5.5);
      }
    }

    // 3. Draw Province circular medallions
    const wantsProvinceTarget =
      snap.selectedCardId === 'build_university' ||
      snap.selectedCardId === 'build_clinic' ||
      snap.selectedCardId === 'fund_archive';

    for (const prov of snap.provinces) {
      const pos = this.toScreen(prov.nx, prov.ny);

      if (wantsProvinceTarget) {
        const pulseR = 23 + Math.sin(this.animTime * 6) * 4;
        this.mapGraphics.lineStyle(3, 0xe7c067, 0.85);
        this.mapGraphics.strokeCircle(pos.x, pos.y, pulseR);
      }

      if (snap.selectedProvinceId === prov.id) {
        this.mapGraphics.lineStyle(3.5, 0xc2593f, 0.95);
        this.mapGraphics.strokeCircle(pos.x, pos.y, 22);
      }

      this.mapGraphics.fillStyle(0x182b3e, 0.92);
      this.mapGraphics.fillCircle(pos.x, pos.y, 15);
      this.mapGraphics.lineStyle(2.5, 0xe7c067, 1);
      this.mapGraphics.strokeCircle(pos.x, pos.y, 15);
      this.mapGraphics.fillStyle(0xf4ecd8, 1);
      this.mapGraphics.fillCircle(pos.x, pos.y, 6);
    }

    // 4. Tactile stamp/ripple VFX
    for (const rip of this.ripples) {
      const pos = this.toScreen(rip.nx, rip.ny);
      const progress = rip.age / rip.maxAge;
      const radius = 14 + progress * 64;
      const alpha = (1 - progress) * 0.9;
      this.mapGraphics.lineStyle(4 * (1 - progress) + 1, rip.color, alpha);
      this.mapGraphics.strokeCircle(pos.x, pos.y, radius);
    }
  }

  private drawDashedLine(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    dashLen: number,
    gapLen: number
  ): void {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy);
    if (dist <= 0.001) return;
    const step = dashLen + gapLen;
    for (let d = 0; d < dist; d += step) {
      const t0 = d / dist;
      const t1 = Math.min(1, (d + dashLen) / dist);
      this.mapGraphics.lineBetween(
        x1 + dx * t0,
        y1 + dy * t0,
        x1 + dx * t1,
        y1 + dy * t1
      );
    }
  }
}
