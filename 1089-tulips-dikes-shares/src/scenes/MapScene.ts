import Phaser from 'phaser';
import { POLDER_BUILD_COST, POLDER_UPGRADE_COST } from '../data/gameData';
import { MarketSimulation } from '../systems/simulation';
import { GameSnapshot, RouteId } from '../types';

interface PolderVisual {
  id: number;
  zone: Phaser.GameObjects.Zone;
  bg: Phaser.GameObjects.Graphics;
  windmill: Phaser.GameObjects.Image;
  rotor: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
  sublabel: Phaser.GameObjects.Text;
  cx: number;
  cy: number;
  w: number;
  h: number;
  hovered: boolean;
}

interface ShipVisual {
  id: string;
  routeId: RouteId;
  container: Phaser.GameObjects.Container;
  ship: Phaser.GameObjects.Image;
  storm: Phaser.GameObjects.Image;
  badge: Phaser.GameObjects.Text;
  phase: number;
}

export class MapScene extends Phaser.Scene {
  private sim!: MarketSimulation;
  private onReadyCallback?: () => void;

  private bgImage!: Phaser.GameObjects.Image;
  private mapBounds = { x: 0, y: 0, w: 1000, h: 600 };
  private waterSparkles: Phaser.GameObjects.Arc[] = [];
  private polderVisuals: PolderVisual[] = [];
  private shipVisuals: Map<string, ShipVisual> = new Map();
  private ambientShip!: Phaser.GameObjects.Image;
  private laneGraphics!: Phaser.GameObjects.Graphics;
  private elapsed = 0;

  private boundOnState?: (snap: GameSnapshot) => void;
  private boundOnFloat?: (ev: { area: 'polder' | 'harbor'; tileId?: number; text: string; color: string }) => void;
  private boundOnResize?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'MapScene' });
  }

  public bindSimulation(sim: MarketSimulation, onReady?: () => void): void {
    this.sim = sim;
    this.onReadyCallback = onReady;
  }

  public preload(): void {
    this.load.image('harbor_map', 'assets/backgrounds/harbor_map.png');
    this.load.image('windmill', 'assets/sprites/windmill.png');
    this.load.image('merchant_ship', 'assets/sprites/merchant_ship.png');
    this.load.image('storm_cloud', 'assets/sprites/storm_cloud.png');
  }

  public create(): void {
    this.polderVisuals = [];
    this.shipVisuals.clear();
    this.waterSparkles = [];
    this.elapsed = 0;

    this.bgImage = this.add.image(0, 0, 'harbor_map').setOrigin(0.5, 0.5).setDepth(0);
    this.laneGraphics = this.add.graphics().setDepth(2);

    // Subtle animated water sparkles on the right sea area
    for (let i = 0; i < 16; i++) {
      const dot = this.add.circle(0, 0, 2.2, 0xfbf6ea, 0.5).setDepth(1);
      dot.setData('nx', 0.62 + ((i * 37) % 34) / 100);
      dot.setData('ny', 0.16 + ((i * 53) % 74) / 100);
      dot.setData('phase', i * 0.7);
      this.waterSparkles.push(dot);
    }

    // Gentle ambient harbor merchant ship on title/idle so the harbor always feels alive
    this.ambientShip = this.add
      .image(0, 0, 'merchant_ship')
      .setOrigin(0.5, 0.55)
      .setDepth(5)
      .setAlpha(0.95);

    // Create 3x3 interactive Polder Grid
    for (let i = 0; i < 9; i++) {
      const bg = this.add.graphics().setDepth(3);
      const windmill = this.add
        .image(0, 0, 'windmill')
        .setOrigin(0.5, 0.72)
        .setDepth(6)
        .setVisible(false);

      const rotor = this.add.graphics().setDepth(7).setVisible(false);

      const label = this.add
        .text(0, 0, '', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#153457',
          backgroundColor: 'rgba(251,246,234,0.88)',
          padding: { x: 4, y: 2 },
        })
        .setOrigin(0.5, 0.5)
        .setDepth(8);

      const sublabel = this.add
        .text(0, 0, '', {
          fontFamily: 'Spectral, serif',
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#fbf6ea',
          stroke: '#153457',
          strokeThickness: 3,
        })
        .setOrigin(0.5, 0.5)
        .setDepth(8);

      const zone = this.add.zone(0, 0, 80, 80).setInteractive({ useHandCursor: true }).setDepth(9);

      const pv: PolderVisual = {
        id: i,
        zone,
        bg,
        windmill,
        rotor,
        label,
        sublabel,
        cx: 0,
        cy: 0,
        w: 80,
        h: 80,
        hovered: false,
      };

      zone.on('pointerover', () => {
        pv.hovered = true;
        if (this.sim) this.drawPolderTile(pv, this.sim.getSnapshot());
      });
      zone.on('pointerout', () => {
        pv.hovered = false;
        if (this.sim) this.drawPolderTile(pv, this.sim.getSnapshot());
      });
      zone.on('pointerdown', () => {
        if (this.sim) {
          this.sim.buildOrUpgradePolder(pv.id);
        }
      });

      this.polderVisuals.push(pv);
    }

    // Bind listeners and clean them up on shutdown
    this.boundOnState = (snap) => this.syncFromState(snap);
    this.boundOnFloat = (ev) => this.spawnFloatingText(ev);
    this.boundOnResize = (gameSize) => this.layout(gameSize.width, gameSize.height);

    if (this.sim) {
      this.sim.on('state-changed', this.boundOnState);
      this.sim.on('floating-text', this.boundOnFloat);
    }
    this.scale.on('resize', this.boundOnResize);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.sim && this.boundOnState) this.sim.off('state-changed', this.boundOnState);
      if (this.sim && this.boundOnFloat) this.sim.off('floating-text', this.boundOnFloat);
      if (this.boundOnResize) this.scale.off('resize', this.boundOnResize);
    });

    this.layout(this.scale.width, this.scale.height);
    if (this.sim) {
      this.syncFromState(this.sim.getSnapshot());
    }

    if (this.onReadyCallback) {
      this.onReadyCallback();
    }
  }

  private layout(width: number, height: number): void {
    const w = Math.max(200, width);
    const h = Math.max(160, height);

    // Cover viewport with harbor_map (2048x1024 = 2:1) while preserving full map readability
    const scaleX = w / 2048;
    const scaleY = h / 1024;
    const bgScale = Math.max(scaleX, scaleY);
    this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);

    // Playable safe map rectangle inside the visible viewport
    const padX = Math.max(12, w * 0.03);
    const padY = Math.max(12, h * 0.06);
    this.mapBounds = {
      x: padX,
      y: padY,
      w: w - padX * 2,
      h: h - padY * 2,
    };

    // Position 3x3 Polder Grid over the left polder basin (0%..44% width, 12%..86% height)
    const gridX = this.mapBounds.x + this.mapBounds.w * 0.02;
    const gridY = this.mapBounds.y + this.mapBounds.h * 0.12;
    const gridW = this.mapBounds.w * 0.43;
    const gridH = this.mapBounds.h * 0.72;
    const gap = Math.max(6, Math.min(12, gridW * 0.03));
    const cellW = (gridW - gap * 2) / 3;
    const cellH = (gridH - gap * 2) / 3;

    for (const pv of this.polderVisuals) {
      const row = Math.floor(pv.id / 3);
      const col = pv.id % 3;
      pv.w = cellW;
      pv.h = cellH;
      pv.cx = gridX + col * (cellW + gap) + cellW / 2;
      pv.cy = gridY + row * (cellH + gap) + cellH / 2;

      pv.zone.setPosition(pv.cx, pv.cy).setSize(cellW, cellH);

      const wmScale = Math.min(cellW / 270, cellH / 240) * 0.92;
      pv.windmill.setPosition(pv.cx, pv.cy + cellH * 0.1).setScale(wmScale);
      pv.rotor.setPosition(pv.cx + wmScale * 8, pv.cy - cellH * 0.14);
      pv.label.setPosition(pv.cx, pv.cy + cellH * 0.34);
      pv.sublabel.setPosition(pv.cx, pv.cy - cellH * 0.34);
    }

    // Draw subtle cartographic dotted sea lanes on the right half
    this.laneGraphics.clear();
    const harborX = this.mapBounds.x + this.mapBounds.w * 0.56;
    const harborY = this.mapBounds.y + this.mapBounds.h * 0.52;
    const lanes: Array<{ tx: number; ty: number; color: number }> = [
      { tx: this.mapBounds.x + this.mapBounds.w * 0.94, ty: this.mapBounds.y + this.mapBounds.h * 0.24, color: 0x2e6b3e },
      { tx: this.mapBounds.x + this.mapBounds.w * 0.95, ty: this.mapBounds.y + this.mapBounds.h * 0.52, color: 0xc88a2b },
      { tx: this.mapBounds.x + this.mapBounds.w * 0.93, ty: this.mapBounds.y + this.mapBounds.h * 0.80, color: 0xa83232 },
    ];
    for (const lane of lanes) {
      this.laneGraphics.lineStyle(2, lane.color, 0.45);
      const steps = 14;
      for (let s = 0; s < steps; s += 2) {
        const t0 = s / steps;
        const t1 = (s + 1) / steps;
        this.laneGraphics.beginPath();
        this.laneGraphics.moveTo(
          Phaser.Math.Linear(harborX, lane.tx, t0),
          Phaser.Math.Linear(harborY, lane.ty, t0)
        );
        this.laneGraphics.lineTo(
          Phaser.Math.Linear(harborX, lane.tx, t1),
          Phaser.Math.Linear(harborY, lane.ty, t1)
        );
        this.laneGraphics.strokePath();
      }
    }

    // Reposition sparkles
    for (const dot of this.waterSparkles) {
      const nx = dot.getData('nx') as number;
      const ny = dot.getData('ny') as number;
      dot.setPosition(
        this.mapBounds.x + this.mapBounds.w * nx,
        this.mapBounds.y + this.mapBounds.h * ny
      );
    }

    // Ambient ship scale
    const shipScale = Math.max(0.22, Math.min(0.42, this.mapBounds.w / 2200));
    this.ambientShip.setScale(shipScale);

    if (this.sim) {
      this.syncFromState(this.sim.getSnapshot());
    }
  }

  private drawPolderTile(pv: PolderVisual, snap: GameSnapshot): void {
    const tile = snap.polders[pv.id];
    if (!tile) return;

    pv.bg.clear();
    const x = pv.cx - pv.w / 2;
    const y = pv.cy - pv.h / 2;
    const r = 8;

    const isTutorialHighlight = snap.tutorialStep === 3 && tile.level === 0;

    if (tile.level === 0) {
      // Flooded marsh tile
      pv.bg.fillStyle(pv.hovered ? 0x2d6699 : 0x1e4e79, pv.hovered ? 0.68 : 0.56);
      pv.bg.fillRoundedRect(x, y, pv.w, pv.h, r);
      pv.bg.lineStyle(isTutorialHighlight ? 3 : 2, isTutorialHighlight ? 0xe3a843 : 0xdbe7f2, 0.9);
      pv.bg.strokeRoundedRect(x, y, pv.w, pv.h, r);

      pv.windmill.setVisible(false);
      pv.rotor.setVisible(false);
      pv.sublabel.setText('Flooded').setVisible(pv.h > 64 && pv.w > 70);
      pv.label.setFontSize(pv.w < 84 ? '10px' : '12px');
      pv.label
        .setText(pv.w < 84 ? `ƒ${POLDER_BUILD_COST}` : `Drain ƒ${POLDER_BUILD_COST}`)
        .setColor('#153457');
    } else if (tile.level === 1) {
      // Drained polder with Windmill Pump
      pv.bg.fillStyle(pv.hovered ? 0x5c9652 : 0x4b8245, 0.62);
      pv.bg.fillRoundedRect(x, y, pv.w, pv.h, r);
      pv.bg.lineStyle(2.5, pv.hovered ? 0xe3a843 : 0xc88a2b, 0.95);
      pv.bg.strokeRoundedRect(x, y, pv.w, pv.h, r);

      pv.windmill.setVisible(true).clearTint();
      pv.rotor.setVisible(false);
      pv.sublabel.setText(`+ƒ${tile.incomePerSeason}/szn`).setVisible(pv.h > 64 && pv.w > 70);
      pv.label.setFontSize(pv.w < 84 ? '10px' : '12px');
      pv.label
        .setText(
          pv.hovered
            ? pv.w < 84
              ? `Up ƒ${POLDER_UPGRADE_COST}`
              : `Upgrade ƒ${POLDER_UPGRADE_COST}`
            : `${tile.acres} ac`
        )
        .setColor(pv.hovered ? '#8f5c14' : '#2e6b3e');
    } else {
      // Level 2 Twin-Pump Golden Polder
      pv.bg.fillStyle(0x7ca649, 0.68);
      pv.bg.fillRoundedRect(x, y, pv.w, pv.h, r);
      pv.bg.lineStyle(3, 0xe3a843, 1);
      pv.bg.strokeRoundedRect(x, y, pv.w, pv.h, r);

      pv.windmill.setVisible(true).setTint(0xfff3d1);
      pv.rotor.setVisible(false);
      pv.sublabel.setText(`★ +ƒ${tile.incomePerSeason}/szn`).setVisible(pv.h > 64 && pv.w > 70);
      pv.label.setFontSize(pv.w < 84 ? '10px' : '12px');
      pv.label.setText(`${tile.acres} ac MAX`).setColor('#8f5c14');
    }
  }

  private drawRotor(g: Phaser.GameObjects.Graphics, radius: number, color: number): void {
    g.clear();
    g.lineStyle(2.2, 0x5c3a14, 0.9);
    g.beginPath();
    g.moveTo(-radius, 0);
    g.lineTo(radius, 0);
    g.moveTo(0, -radius);
    g.lineTo(0, radius);
    g.strokePath();

    g.fillStyle(color, 0.85);
    g.fillRect(3, -3, radius - 4, 5);
    g.fillRect(-radius + 1, -2, radius - 4, 5);
    g.fillRect(-2, 3, 5, radius - 4);
    g.fillRect(-3, -radius + 1, 5, radius - 4);
    g.fillStyle(0x153457, 1);
    g.fillCircle(0, 0, 3);
  }

  private syncFromState(snap: GameSnapshot): void {
    for (const pv of this.polderVisuals) {
      this.drawPolderTile(pv, snap);
    }

    // Sync active merchant ships on the right harbor/sea
    const activeIds = new Set(snap.activeVoyages.map((v) => v.id));
    for (const [id, sv] of this.shipVisuals.entries()) {
      if (!activeIds.has(id)) {
        sv.container.destroy();
        this.shipVisuals.delete(id);
      }
    }

    const shipScale = Math.max(0.24, Math.min(0.42, this.mapBounds.w / 2050));
    snap.activeVoyages.forEach((v, idx) => {
      let sv = this.shipVisuals.get(v.id);
      if (!sv) {
        const container = this.add.container(0, 0).setDepth(10);
        const ship = this.add.image(0, 0, 'merchant_ship').setOrigin(0.5, 0.55);
        const storm = this.add.image(0, -44, 'storm_cloud').setOrigin(0.5, 0.5).setVisible(false);
        const badge = this.add
          .text(0, 28, '', {
            fontFamily: 'SpaceMono, monospace',
            fontSize: '11px',
            fontStyle: 'bold',
            color: '#fbf6ea',
            backgroundColor: 'rgba(21,52,87,0.9)',
            padding: { x: 5, y: 2 },
          })
          .setOrigin(0.5, 0.5);

        container.add([ship, storm, badge]);
        sv = {
          id: v.id,
          routeId: v.routeId,
          container,
          ship,
          storm,
          badge,
          phase: idx * 1.4,
        };
        this.shipVisuals.set(v.id, sv);
      }

      sv.ship.setScale(shipScale);
      sv.storm.setScale(shipScale * 0.95).setVisible(v.inStorm);
      const shortRoute = v.routeId === 'spice' ? 'Spice' : v.routeId === 'silk' ? 'Silk' : 'Grain';
      sv.badge.setText(`${v.sharePct}% ${shortRoute}`);
    });

    // Show ambient harbor ship only when no player ships are sailing
    this.ambientShip.setVisible(snap.activeVoyages.length === 0);
  }

  private spawnFloatingText(ev: { area: 'polder' | 'harbor'; tileId?: number; text: string; color: string }): void {
    let x = this.mapBounds.x + this.mapBounds.w * 0.72;
    let y = this.mapBounds.y + this.mapBounds.h * 0.45;
    if (ev.area === 'polder') {
      if (ev.tileId !== undefined && this.polderVisuals[ev.tileId]) {
        x = this.polderVisuals[ev.tileId].cx;
        y = this.polderVisuals[ev.tileId].cy - 12;
      } else {
        x = this.mapBounds.x + this.mapBounds.w * 0.24;
        y = this.mapBounds.y + this.mapBounds.h * 0.42;
      }
    }

    const txt = this.add
      .text(x, y, ev.text, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '15px',
        fontStyle: 'bold',
        color: ev.color,
        backgroundColor: 'rgba(251,246,234,0.92)',
        padding: { x: 6, y: 3 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(25);

    this.tweens.add({
      targets: txt,
      y: y - 42,
      alpha: 0,
      duration: 1450,
      ease: 'Cubic.Out',
      onComplete: () => txt.destroy(),
    });
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.elapsed += dt;

    // Gentle rhythmic wind sway on active polder windmills
    for (const pv of this.polderVisuals) {
      if (pv.windmill.visible) {
        pv.windmill.setAngle(Math.sin(this.elapsed * 2.1 + pv.id * 0.9) * 2.4);
      }
    }

    // Gentle sparkle shimmer on the Zuiderzee
    for (const dot of this.waterSparkles) {
      const ph = (dot.getData('phase') as number) || 0;
      dot.setAlpha(0.2 + 0.35 * (0.5 + 0.5 * Math.sin(this.elapsed * 1.9 + ph)));
    }

    // Animate ambient ship gliding near Amsterdam harbor
    if (this.ambientShip.visible) {
      const baseX = this.mapBounds.x + this.mapBounds.w * 0.72;
      const baseY = this.mapBounds.y + this.mapBounds.h * 0.52;
      this.ambientShip.setPosition(
        baseX + Math.sin(this.elapsed * 0.45) * (this.mapBounds.w * 0.08),
        baseY + Math.cos(this.elapsed * 1.6) * 4
      );
      this.ambientShip.setAngle(Math.sin(this.elapsed * 1.8) * 3.5);
    }

    // Animate active merchant voyages along their respective shipping lanes
    const harborX = this.mapBounds.x + this.mapBounds.w * 0.60;
    const seaX = this.mapBounds.x + this.mapBounds.w * 0.87;

    let index = 0;
    for (const sv of this.shipVisuals.values()) {
      const laneYNorm =
        sv.routeId === 'grain' ? 0.28 : sv.routeId === 'silk' ? 0.52 : 0.76;
      const t = 0.5 + 0.42 * Math.sin(this.elapsed * 0.65 + sv.phase);
      const sx = Phaser.Math.Linear(harborX, seaX, t);
      const sy =
        this.mapBounds.y +
        this.mapBounds.h * laneYNorm +
        Math.sin(this.elapsed * 2.4 + index) * 4;
      sv.container.setPosition(sx, sy);
      sv.ship.setAngle(Math.sin(this.elapsed * 2.2 + sv.phase) * 4);
      if (sv.storm.visible) {
        sv.storm.setY(-42 + Math.sin(this.elapsed * 5) * 4);
      }
      index++;
    }
  }
}
