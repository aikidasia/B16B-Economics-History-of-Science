import Phaser from 'phaser';
import { Simulation } from '../systems/Simulation';
import { Province, TradeRoute } from '../types';

const MAP_W = 2048;
const MAP_H = 1024;

interface RouteBadgeNodes {
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
}

interface CityNodes {
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  ring: Phaser.GameObjects.Graphics;
  wonderIcon: Phaser.GameObjects.Image;
  plate: Phaser.GameObjects.Graphics;
  nameText: Phaser.GameObjects.Text;
  alertText: Phaser.GameObjects.Text;
}

export class MapScene extends Phaser.Scene {
  private sim!: Simulation;
  private mapImg!: Phaser.GameObjects.Image;
  private routeGraphics!: Phaser.GameObjects.Graphics;
  private cityNodes = new Map<string, CityNodes>();
  private routeBadges = new Map<string, RouteBadgeNodes>();
  private caravanSprites = new Map<number, Phaser.GameObjects.Sprite>();
  private escortSprites = new Map<string, Phaser.GameObjects.Sprite>();
  private banditSprites = new Map<string, Phaser.GameObjects.Sprite>();
  private animOrigins = new Map<string, [number, number]>();

  private isDragging = false;
  private dragMoved = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private camStartX = 0;
  private camStartY = 0;
  private pulseClock = 0;

  private boundResize?: () => void;
  private boundSkirmish?: (routeId: string, repelled: boolean, goldLost: number) => void;
  private boundDelivered?: (routeId: string, provinceId: string, gold: number) => void;

  constructor() {
    super({ key: 'MapScene' });
  }

  public bindSimulation(sim: Simulation): void {
    this.sim = sim;
  }

  public preload(): void {
    // Load base map and sprites
    this.load.image('imperial_map', 'assets/backgrounds/imperial_map.png');
    this.load.image('city_ottoman', 'assets/sprites/city_ottoman.png');
    this.load.image('city_safavid', 'assets/sprites/city_safavid.png');
    this.load.image('city_mughal', 'assets/sprites/city_mughal.png');
    this.load.image('wonder_mosque', 'assets/sprites/wonder_mosque.png');
    this.load.image('wonder_caravanserai', 'assets/sprites/wonder_caravanserai.png');
    this.load.image('wonder_garden', 'assets/sprites/wonder_garden.png');
    this.load.image('caravan_idle', 'assets/caravan_idle.png');
    this.load.image('musketeer_idle', 'assets/musketeer_idle.png');
    this.load.image('bandit_idle', 'assets/bandit_idle.png');

    // Load animated sprite packs (gracefully ignored if missing)
    const anims = ['caravan_walk', 'musketeer_walk', 'musketeer_fire', 'bandit_walk'];
    for (const anim of anims) {
      this.load.pack(`${anim}_pack`, `assets/${anim}/pack.json`);
    }
    this.load.on('loaderror', () => {
      // Fall back silently to static idle sprites if an animation pack is unavailable
    });
  }

  public create(): void {
    this.isDragging = false;
    this.dragMoved = false;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.camStartX = 0;
    this.camStartY = 0;
    this.pulseClock = 0;

    this.cityNodes.clear();
    this.routeBadges.clear();
    this.caravanSprites.clear();
    this.escortSprites.clear();
    this.banditSprites.clear();
    this.animOrigins.clear();

    // Cache animation origins from animation.json manifests
    for (const anim of ['caravan_walk', 'musketeer_walk', 'musketeer_fire', 'bandit_walk']) {
      const data = this.cache.json.get(`${anim}__anims`) as { origin?: [number, number] } | undefined;
      if (data?.origin && Array.isArray(data.origin) && data.origin.length === 2) {
        this.animOrigins.set(anim, [data.origin[0], data.origin[1]]);
      } else {
        this.animOrigins.set(anim, [0.5, 0.92]);
      }
    }

    this.cameras.main.setBounds(0, 0, MAP_W, MAP_H);
    this.cameras.main.setBackgroundColor('#0c1a33');

    this.mapImg = this.add.image(MAP_W / 2, MAP_H / 2, 'imperial_map').setDepth(0);
    this.routeGraphics = this.add.graphics().setDepth(4);

    this.createCities();
    this.createRouteBadges();
    this.setupCameraInput();

    this.boundResize = () => this.fitCameraToViewport();
    this.scale.on('resize', this.boundResize);
    this.fitCameraToViewport();

    // Hook simulation VFX events
    this.boundDelivered = (_routeId, provinceId, gold) => {
      const p = this.sim.provinces.find((x) => x.id === provinceId);
      if (p) {
        this.spawnFloatingText(p.nx * MAP_W, p.ny * MAP_H - 64, `+${gold}g`, '#f6d67a');
      }
    };
    this.boundSkirmish = (routeId, repelled, goldLost) => {
      const r = this.sim.routes.find((x) => x.id === routeId);
      if (!r) return;
      const pt = this.getRoutePoint(r, 0.5);
      this.spawnSkirmishFlash(pt.x, pt.y, repelled);
      this.spawnFloatingText(
        pt.x,
        pt.y - 46,
        repelled ? 'Ambush Repelled!' : `-${goldLost}g Raided!`,
        repelled ? '#7ee3b8' : '#ff8c98'
      );
    };
    this.sim.on('caravanDelivered', this.boundDelivered);
    this.sim.on('skirmish', this.boundSkirmish);

    this.events.once('shutdown', () => {
      if (this.boundResize) this.scale.off('resize', this.boundResize);
      if (this.boundDelivered) this.sim.off('caravanDelivered', this.boundDelivered);
      if (this.boundSkirmish) this.sim.off('skirmish', this.boundSkirmish);
    });
  }

  private fitCameraToViewport(): void {
    const cam = this.cameras.main;
    if (!cam) return;
    const vw = this.scale.width;
    const vh = this.scale.height;

    // Fit full empire cleanly on landscape; on portrait phones zoom comfortably so cities stay large & pannable
    const zoomX = vw / MAP_W;
    const zoomY = vh / MAP_H;
    const isPortrait = vh > vw;
    const zoom = isPortrait
      ? Math.max(zoomY * 0.92, 0.56)
      : Math.max(zoomX, zoomY);

    cam.setZoom(zoom);
    cam.centerOn(MAP_W * 0.54, MAP_H * 0.49);
  }

  private setupCameraInput(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.isDragging = true;
      this.dragMoved = false;
      this.dragStartX = pointer.x;
      this.dragStartY = pointer.y;
      this.camStartX = this.cameras.main.scrollX;
      this.camStartY = this.cameras.main.scrollY;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isDragging || !pointer.isDown) return;
      const dx = pointer.x - this.dragStartX;
      const dy = pointer.y - this.dragStartY;
      if (Math.hypot(dx, dy) > 8) {
        this.dragMoved = true;
      }
      if (this.dragMoved) {
        const cam = this.cameras.main;
        cam.scrollX = this.camStartX - dx / cam.zoom;
        cam.scrollY = this.camStartY - dy / cam.zoom;
      }
    });

    this.input.on('pointerup', () => {
      this.isDragging = false;
    });

    this.input.on(
      'wheel',
      (_p: Phaser.Input.Pointer, _go: unknown, _dx: number, deltaY: number) => {
        const cam = this.cameras.main;
        const minZoom = Math.min(this.scale.width / MAP_W, this.scale.height / MAP_H);
        const nextZoom = Phaser.Math.Clamp(cam.zoom - deltaY * 0.0007, Math.max(0.45, minZoom), 1.45);
        cam.setZoom(nextZoom);
      }
    );
  }

  private createCities(): void {
    for (const p of this.sim.provinces) {
      const cx = p.nx * MAP_W;
      const cy = p.ny * MAP_H;
      const container = this.add.container(cx, cy).setDepth(12);

      const ring = this.add.graphics();
      const sprite = this.add.image(0, -4, p.spriteKey).setScale(0.48);

      const wonderIcon = this.add
        .image(56, -42, 'wonder_mosque')
        .setScale(0.28)
        .setVisible(false);

      const plate = this.add.graphics();
      const nameText = this.add
        .text(0, 56, p.name, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '18px',
          fontStyle: 'bold',
          color: '#f6ebd4',
          stroke: '#0c1a33',
          strokeThickness: 4,
        })
        .setOrigin(0.5, 0.5);

      const alertText = this.add
        .text(0, -68, 'TAX REVOLT!', {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '15px',
          fontStyle: 'bold',
          color: '#ffdfe2',
          backgroundColor: '#9e2a38',
          padding: { x: 8, y: 3 },
        })
        .setOrigin(0.5, 0.5)
        .setVisible(false);

      // Draw nameplate backing
      const pw = nameText.width + 20;
      plate.fillStyle(0x14284b, 0.92);
      plate.lineStyle(2, 0xd9a441, 0.9);
      plate.fillRoundedRect(-pw / 2, 42, pw, 28, 7);
      plate.strokeRoundedRect(-pw / 2, 42, pw, 28, 7);

      container.add([ring, sprite, wonderIcon, plate, nameText, alertText]);

      sprite.setInteractive({ useHandCursor: true });
      sprite.on('pointerup', () => {
        if (this.dragMoved || this.sim.screen !== 'playing') return;
        this.sim.selectProvince(p.id);
      });

      this.cityNodes.set(p.id, {
        container,
        sprite,
        ring,
        wonderIcon,
        plate,
        nameText,
        alertText,
      });
    }
  }

  private createRouteBadges(): void {
    for (const r of this.sim.routes) {
      const pt = this.getRoutePoint(r, 0.5);
      const container = this.add.container(pt.x, pt.y).setDepth(15);
      const bg = this.add.graphics();
      const label = this.add
        .text(0, 0, 'Road', {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '14px',
          fontStyle: 'bold',
          color: '#f6ebd4',
        })
        .setOrigin(0.5, 0.5);

      container.add([bg, label]);
      const hitZone = this.add
        .zone(0, 0, 118, 34)
        .setInteractive({ useHandCursor: true });
      hitZone.on('pointerup', () => {
        if (this.dragMoved || this.sim.screen !== 'playing') return;
        this.sim.selectRoute(r.id);
      });
      container.add(hitZone);

      this.routeBadges.set(r.id, { container, bg, label });
    }
  }

  private getProvincePos(id: string): { x: number; y: number } {
    const p = this.sim.provinces.find((x) => x.id === id);
    if (!p) return { x: MAP_W / 2, y: MAP_H / 2 };
    return { x: p.nx * MAP_W, y: p.ny * MAP_H };
  }

  private getRoutePoint(r: TradeRoute, t: number): { x: number; y: number; dx: number; dy: number } {
    const a = this.getProvincePos(r.fromId);
    const b = this.getProvincePos(r.toId);
    const ctrl = r.useMountainPass ? r.mountainCtrl : r.lowlandCtrl;
    const cx = ctrl.nx * MAP_W;
    const cy = ctrl.ny * MAP_H;

    const u = 1 - t;
    const x = u * u * a.x + 2 * u * t * cx + t * t * b.x;
    const y = u * u * a.y + 2 * u * t * cy + t * t * b.y;
    const dx = 2 * u * (cx - a.x) + 2 * t * (b.x - cx);
    const dy = 2 * u * (cy - a.y) + 2 * t * (b.y - cy);
    return { x, y, dx, dy };
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string): void {
    const txt = this.add
      .text(x, y, text, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color,
        stroke: '#0c1a33',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(40);

    this.tweens.add({
      targets: txt,
      y: y - 44,
      alpha: 0,
      duration: 1350,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  private spawnSkirmishFlash(x: number, y: number, repelled: boolean): void {
    const ring = this.add.circle(x, y, 14, repelled ? 0x2e9973 : 0xd14556, 0.65).setDepth(35);
    this.tweens.add({
      targets: ring,
      scale: 3.4,
      alpha: 0,
      duration: 600,
      ease: 'Quad.easeOut',
      onComplete: () => ring.destroy(),
    });
  }

  public update(_time: number, delta: number): void {
    const dt = delta / 1000;
    this.pulseClock += dt;
    this.sim.step(dt);

    this.drawRoutes();
    this.updateCities();
    this.updateRouteBadges();
    this.updateMovingUnits();
  }

  private drawRoutes(): void {
    const g = this.routeGraphics;
    g.clear();

    for (const r of this.sim.routes) {
      const isSelected = this.sim.selectedRouteId === r.id;
      const color = r.useMountainPass
        ? r.escortAssigned
          ? 0x2e9973
          : 0xe36b4f
        : r.lowlandBlockaded
        ? 0xd14556
        : 0xf2c96b;

      const width = isSelected ? 6 : 4;
      const steps = 22;

      // Draw subtle dark backing curve for contrast over parchment map
      g.lineStyle(width + 4, 0x0c1a33, 0.45);
      g.beginPath();
      for (let i = 0; i <= steps; i++) {
        const pt = this.getRoutePoint(r, i / steps);
        if (i === 0) g.moveTo(pt.x, pt.y);
        else g.lineTo(pt.x, pt.y);
      }
      g.strokePath();

      // Draw jewel-toned dashed route line
      g.lineStyle(width, color, isSelected ? 1 : 0.88);
      for (let i = 0; i < steps; i += 2) {
        const p1 = this.getRoutePoint(r, i / steps);
        const p2 = this.getRoutePoint(r, Math.min(1, (i + 1.25) / steps));
        g.beginPath();
        g.moveTo(p1.x, p1.y);
        g.lineTo(p2.x, p2.y);
        g.strokePath();
      }
    }
  }

  private updateCities(): void {
    const pulse = 0.5 + 0.5 * Math.sin(this.pulseClock * 4.5);
    for (const p of this.sim.provinces) {
      const node = this.cityNodes.get(p.id);
      if (!node) continue;

      node.ring.clear();
      const selected = this.sim.selectedProvinceId === p.id;
      if (selected) {
        node.ring.lineStyle(4, 0xf2c96b, 0.95);
        node.ring.strokeCircle(0, -4, 62 + pulse * 5);
      } else if (p.revoltActive) {
        node.ring.lineStyle(4, 0xd14556, 0.7 + pulse * 0.3);
        node.ring.strokeCircle(0, -4, 60 + pulse * 6);
      } else if (p.unrest > 45) {
        node.ring.lineStyle(3, 0xe36b4f, 0.65);
        node.ring.strokeCircle(0, -4, 58);
      }

      node.alertText.setVisible(p.revoltActive);

      if (p.wonderBuilt) {
        if (node.wonderIcon.texture.key !== p.wonderBuilt) {
          node.wonderIcon.setTexture(p.wonderBuilt);
        }
        node.wonderIcon.setVisible(true);
      } else {
        node.wonderIcon.setVisible(false);
      }
    }
  }

  private updateRouteBadges(): void {
    for (const r of this.sim.routes) {
      const badge = this.routeBadges.get(r.id);
      if (!badge) continue;
      const pt = this.getRoutePoint(r, 0.5);
      badge.container.setPosition(pt.x, pt.y);

      const isSelected = this.sim.selectedRouteId === r.id;
      let text = r.useMountainPass ? 'Pass +60%' : 'Lowland';
      if (r.lowlandBlockaded && !r.useMountainPass) text = 'Blockaded!';
      if (r.escortAssigned) text += ' ★';
      badge.label.setText(text);

      const w = Math.max(88, badge.label.width + 18);
      const h = 26;
      const fill = r.lowlandBlockaded && !r.useMountainPass
        ? 0x9e2a38
        : r.useMountainPass
        ? r.escortAssigned
          ? 0x1f6f54
          : 0x9e3b24
        : 0x14284b;
      const border = isSelected ? 0xffffff : 0xd9a441;

      badge.bg.clear();
      badge.bg.fillStyle(fill, 0.92);
      badge.bg.lineStyle(isSelected ? 2.5 : 1.5, border, 0.95);
      badge.bg.fillRoundedRect(-w / 2, -h / 2, w, h, 7);
      badge.bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 7);
    }
  }

  private updateMovingUnits(): void {
    // 1. Caravans
    const activeCaravanIds = new Set<number>();
    for (const c of this.sim.caravans) {
      activeCaravanIds.add(c.id);
      const route = this.sim.routes.find((r) => r.id === c.routeId);
      if (!route) continue;
      const pt = this.getRoutePoint(route, c.progress);
      let sp = this.caravanSprites.get(c.id);
      if (!sp) {
        const hasAnim = this.anims.exists('caravan_walk');
        sp = this.add.sprite(pt.x, pt.y, hasAnim ? 'caravan_walk__f000' : 'caravan_idle').setDepth(20);
        if (hasAnim) {
          const orig = this.animOrigins.get('caravan_walk') ?? [0.5, 0.92];
          sp.setOrigin(orig[0], orig[1]).setScale(1).play('caravan_walk');
        } else {
          sp.setOrigin(0.5, 0.85).setScale(1);
        }
        this.caravanSprites.set(c.id, sp);
      }
      sp.setPosition(pt.x, pt.y);
      const travelDx = pt.dx * c.direction;
      sp.setFlipX(travelDx < 0);
    }

    for (const [id, sp] of this.caravanSprites.entries()) {
      if (!activeCaravanIds.has(id)) {
        sp.destroy();
        this.caravanSprites.delete(id);
      }
    }

    // 2. Musketeer Escorts
    const activeEscortRoutes = new Set<string>();
    for (const e of this.sim.escorts) {
      activeEscortRoutes.add(e.routeId);
      const route = this.sim.routes.find((r) => r.id === e.routeId);
      if (!route) continue;
      const pt = this.getRoutePoint(route, e.progress);
      let sp = this.escortSprites.get(e.routeId);
      if (!sp) {
        const hasWalk = this.anims.exists('musketeer_walk');
        sp = this.add.sprite(pt.x, pt.y - 12, hasWalk ? 'musketeer_walk__f000' : 'musketeer_idle').setDepth(22);
        if (hasWalk) {
          const orig = this.animOrigins.get('musketeer_walk') ?? [0.5, 0.92];
          sp.setOrigin(orig[0], orig[1]).setScale(1).play('musketeer_walk');
        } else {
          sp.setOrigin(0.5, 0.85).setScale(1);
        }
        this.escortSprites.set(e.routeId, sp);
      }
      sp.setPosition(pt.x, pt.y - 12);
      const travelDx = pt.dx * e.direction;
      sp.setFlipX(travelDx < 0);

      if (e.firingTimer > 0 && this.anims.exists('musketeer_fire')) {
        if (sp.anims.currentAnim?.key !== 'musketeer_fire') {
          const orig = this.animOrigins.get('musketeer_fire') ?? [0.5, 0.92];
          sp.setOrigin(orig[0], orig[1]).play('musketeer_fire');
        }
      } else if (this.anims.exists('musketeer_walk')) {
        if (sp.anims.currentAnim?.key !== 'musketeer_walk') {
          const orig = this.animOrigins.get('musketeer_walk') ?? [0.5, 0.92];
          sp.setOrigin(orig[0], orig[1]).play('musketeer_walk');
        }
      }
    }

    for (const [routeId, sp] of this.escortSprites.entries()) {
      if (!activeEscortRoutes.has(routeId)) {
        sp.destroy();
        this.escortSprites.delete(routeId);
      }
    }

    // 3. Bandits appearing during mountain pass raids
    for (const r of this.sim.routes) {
      let b = this.banditSprites.get(r.id);
      if (r.activeRaidTimer > 0) {
        const pt = this.getRoutePoint(r, 0.5);
        if (!b) {
          const hasAnim = this.anims.exists('bandit_walk');
          b = this.add.sprite(pt.x + 26, pt.y - 8, hasAnim ? 'bandit_walk__f000' : 'bandit_idle').setDepth(23);
          if (hasAnim) {
            const orig = this.animOrigins.get('bandit_walk') ?? [0.5, 0.92];
            b.setOrigin(orig[0], orig[1]).setScale(1).play('bandit_walk');
          } else {
            b.setOrigin(0.5, 0.85).setScale(1);
          }
          this.banditSprites.set(r.id, b);
        }
        b.setPosition(pt.x + 26, pt.y - 8);
        b.setVisible(true);
      } else if (b) {
        b.setVisible(false);
      }
    }
  }
}
