import Phaser from 'phaser';
import { CurveTab, EconomicsSnapshot, PolicyState, RoundConfig } from '../types';

interface SmokePuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  age: number;
  maxAge: number;
  darkness: number;
}

interface PulseRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: number;
  alpha: number;
}

interface FloatingBadge {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

interface CargoShipEntity {
  sprite: Phaser.GameObjects.Image;
  phase: 'approaching' | 'docked' | 'departing' | 'crashed';
  laneY: number;
  dockX: number;
  dockTimer: number;
  speed: number;
  crashTimer: number;
  willCrash: boolean;
}

export interface HarborSceneCallbacks {
  onBuildingSelect: (tab: CurveTab, label: string) => void;
  onShipEvent: (event: 'dock' | 'crash') => void;
  onTickSim: (dt: number) => void;
}

const WORLD_W = 2048;
const WORLD_H = 1024;

export class HarborScene extends Phaser.Scene {
  private mapImg?: Phaser.GameObjects.Image;
  private factories: Phaser.GameObjects.Image[] = [];
  private lighthouse?: Phaser.GameObjects.Image;
  private clinic?: Phaser.GameObjects.Image;
  private houses: Phaser.GameObjects.Image[] = [];
  private ships: CargoShipEntity[] = [];

  private fxGraphics?: Phaser.GameObjects.Graphics;
  private smokeGraphics?: Phaser.GameObjects.Graphics;
  private smogOverlay?: Phaser.GameObjects.Rectangle;

  private smokePuffs: SmokePuff[] = [];
  private pulseRings: PulseRing[] = [];
  private floatingBadges: FloatingBadge[] = [];

  private beamAngle = 0;
  private smokeTimer = 0;
  private pulseTimer = 0;
  private shipSpawnTimer = 1.0;
  private permitArcPhase = 0;
  private elapsed = 0;

  private currentSnap?: EconomicsSnapshot;
  private currentPolicy?: PolicyState;
  private currentRound?: RoundConfig;
  private callbacks?: HarborSceneCallbacks;

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private isPaused = false;

  constructor() {
    super({ key: 'HarborScene' });
  }

  public setCallbacks(cb: HarborSceneCallbacks): void {
    this.callbacks = cb;
  }

  public syncState(snap: EconomicsSnapshot, policy: PolicyState, round: RoundConfig): void {
    this.currentSnap = snap;
    this.currentPolicy = policy;
    this.currentRound = round;

    // Dim locked buildings subtly so players focus on active round systems
    if (this.lighthouse) {
      this.lighthouse.setAlpha(round.unlockLighthouse ? 1 : 0.65);
    }
    if (this.clinic) {
      this.clinic.setAlpha(round.unlockClinic ? 1 : 0.65);
    }
  }

  public setPaused(paused: boolean): void {
    this.isPaused = paused;
  }

  public preload(): void {
    this.load.image('harbor_map', 'assets/backgrounds/harbor_map.png');
    this.load.image('factory', 'assets/sprites/factory.png');
    this.load.image('lighthouse', 'assets/sprites/lighthouse.png');
    this.load.image('clinic', 'assets/sprites/clinic.png');
    this.load.image('cargo_ship', 'assets/sprites/cargo_ship.png');
    this.load.image('house', 'assets/sprites/house.png');
  }

  public create(): void {
    // Reset per-run collections cleanly (Phaser 4 scene reuse safeguard)
    this.factories = [];
    this.houses = [];
    this.ships = [];
    this.smokePuffs = [];
    this.pulseRings = [];
    this.floatingBadges = [];
    this.beamAngle = 0;
    this.smokeTimer = 0;
    this.pulseTimer = 0;
    this.shipSpawnTimer = 0.6;
    this.elapsed = 0;
    this.isPaused = false;

    // Base harbor map
    this.mapImg = this.add.image(WORLD_W / 2, WORLD_H / 2, 'harbor_map').setDepth(0);

    // 3 Factories on the concrete industrial pads (upper-left)
    const factoryPositions = [
      { x: 300, y: 168, name: 'Harbor Cannery' },
      { x: 300, y: 286, name: 'Bay Textile Mill' },
      { x: 300, y: 404, name: 'Iron Foundry' }
    ];
    for (const fp of factoryPositions) {
      const f = this.add
        .image(fp.x, fp.y, 'factory')
        .setScale(0.46)
        .setDepth(4)
        .setInteractive({ useHandCursor: true });
      f.on('pointerdown', () => {
        this.callbacks?.onBuildingSelect('smoke', fp.name);
        this.spawnPulse(fp.x, fp.y, 0x22d3ee, 95);
      });
      this.factories.push(f);
    }

    // Community Health Clinic & School in lower-left park square
    this.clinic = this.add
      .image(332, 685, 'clinic')
      .setScale(0.62)
      .setDepth(5)
      .setInteractive({ useHandCursor: true });
    this.clinic.on('pointerdown', () => {
      this.callbacks?.onBuildingSelect('clinic', 'Community Health Clinic');
      this.spawnPulse(332, 685, 0x34d399, 130);
    });

    // Coastal residential cottages around town
    const houseCoords = [
      { x: 54, y: 220, rot: 0 },
      { x: 54, y: 360, rot: 0 },
      { x: 54, y: 625, rot: 0 },
      { x: 54, y: 785, rot: 0 },
      { x: 520, y: 955, rot: -0.15 },
      { x: 650, y: 960, rot: 0.1 }
    ];
    for (const hc of houseCoords) {
      const h = this.add
        .image(hc.x, hc.y, 'house')
        .setScale(0.36)
        .setRotation(hc.rot)
        .setDepth(4);
      this.houses.push(h);
    }

    // Harbor Lighthouse on the rocky island headland (right)
    this.lighthouse = this.add
      .image(1780, 295, 'lighthouse')
      .setScale(0.48)
      .setDepth(6)
      .setInteractive({ useHandCursor: true });
    this.lighthouse.on('pointerdown', () => {
      this.callbacks?.onBuildingSelect('lighthouse', 'Harbor Lighthouse');
      this.spawnPulse(1780, 295, 0xfbbf24, 130);
    });

    // FX layers (light beam, permit trade arcs, wellness pulses, wakes)
    this.fxGraphics = this.add.graphics().setDepth(7);
    this.smokeGraphics = this.add.graphics().setDepth(9);

    // Subtle town smog haze overlay when air quality drops
    this.smogOverlay = this.add
      .rectangle(WORLD_W / 2, WORLD_H / 2, WORLD_W, WORLD_H, 0x2b303a, 0)
      .setDepth(10);

    // Spawn an initial cargo ship so the harbor feels alive immediately
    this.spawnShip(1520);

    // Responsive camera framing
    this.updateCameraLayout(this.scale.width, this.scale.height);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.updateCameraLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
    });
  }

  private updateCameraLayout(viewW: number, viewH: number): void {
    if (!this.cameras || !this.cameras.main) return;
    const cam = this.cameras.main;
    // Cover-fit hybrid so the full harbor map fills cleanly without black bars
    const zoomX = viewW / WORLD_W;
    const zoomY = viewH / WORLD_H;
    const zoom = Math.max(zoomX, zoomY);
    cam.setZoom(zoom);
    cam.centerOn(WORLD_W * 0.5, WORLD_H * 0.5);
  }

  public update(_time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs / 1000, 0.1);
    this.simStep(dt);
  }

  /**
   * Deterministic simulation step callable by both Phaser's update loop and window.game.sim(seconds).
   */
  public simStep(dt: number): void {
    if (this.isPaused || dt <= 0) return;
    this.elapsed += dt;
    this.callbacks?.onTickSim(dt);

    const snap = this.currentSnap;
    const policy = this.currentPolicy;
    const round = this.currentRound;

    // 1. Rotate lighthouse beam
    const lighthouseLit =
      !round || !round.unlockLighthouse ? true : (policy?.lighthouseFunding ?? 0) >= 65;
    this.beamAngle += dt * (lighthouseLit ? 1.15 : 0.25);

    // 2. Spawn factory smoke puffs based on each factory's emissions
    this.smokeTimer += dt;
    if (this.smokeTimer >= 0.2) {
      this.smokeTimer = 0;
      this.factories.forEach((fac, idx) => {
        const em = snap?.factories[idx]?.emissions ?? 0.85;
        if (Math.random() < 0.25 + em * 0.65) {
          this.smokePuffs.push({
            x: fac.x + (Math.random() - 0.5) * 14,
            y: fac.y - 44,
            vx: -20 - Math.random() * 18 - em * 16,
            vy: -12 - Math.random() * 12,
            radius: 7 + em * 10,
            alpha: 0.2 + em * 0.36,
            age: 0,
            maxAge: 1.6 + em * 1.1,
            darkness: em
          });
        }
      });
    }

    // Update smoke puffs
    for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
      const p = this.smokePuffs[i];
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.radius += dt * (6 + p.darkness * 7);
      if (p.age >= p.maxAge) {
        this.smokePuffs.splice(i, 1);
      }
    }

    // 3. Clinic positive-externality wellness pulses
    this.pulseTimer += dt;
    if (round?.unlockClinic && this.pulseTimer >= 1.8) {
      this.pulseTimer = 0;
      const healthFactor = (snap?.communityHealth ?? 50) / 100;
      if (healthFactor > 0.55 && this.clinic) {
        this.spawnPulse(this.clinic.x, this.clinic.y, 0x34d399, 140 + healthFactor * 160);
      }
    }

    // Update pulse rings
    for (let i = this.pulseRings.length - 1; i >= 0; i--) {
      const r = this.pulseRings[i];
      r.radius += dt * 130;
      r.alpha = Math.max(0, 1 - r.radius / r.maxRadius);
      if (r.radius >= r.maxRadius) {
        this.pulseRings.splice(i, 1);
      }
    }

    // 4. Cargo ships entering & docking in harbor
    const spawnInterval = round ? Math.max(3.2, 6.5 / Math.max(0.4, round.shipTrafficRate)) : 6.0;
    this.shipSpawnTimer -= dt;
    if (this.shipSpawnTimer <= 0 && this.ships.length < 3) {
      this.shipSpawnTimer = spawnInterval;
      this.spawnShip(WORLD_W + 130);
    }

    for (let i = this.ships.length - 1; i >= 0; i--) {
      const sh = this.ships[i];
      if (sh.phase === 'approaching') {
        sh.sprite.x -= sh.speed * dt;
        sh.sprite.y = sh.laneY + Math.sin(this.elapsed * 2 + i) * 4;
        // Check shoal hazard if lighthouse is dark in Round 2+
        if (sh.willCrash && !lighthouseLit && sh.sprite.x <= 1220) {
          sh.phase = 'crashed';
          sh.crashTimer = 1.6;
          this.spawnPulse(sh.sprite.x, sh.sprite.y, 0xfb7185, 110);
          this.spawnFloatingText(sh.sprite.x, sh.sprite.y - 26, 'SHOAL HAZARD! (-Welfare)', '#fb7185');
          this.callbacks?.onShipEvent('crash');
        } else if (sh.sprite.x <= sh.dockX) {
          sh.phase = 'docked';
          sh.dockTimer = 1.5;
          this.spawnFloatingText(sh.sprite.x, sh.sprite.y - 28, 'Safe Dock +Trade', '#34d399');
          this.callbacks?.onShipEvent('dock');
        }
      } else if (sh.phase === 'docked') {
        sh.dockTimer -= dt;
        if (sh.dockTimer <= 0) {
          sh.phase = 'departing';
          sh.sprite.setFlipX(false); // Face right to sail back out
        }
      } else if (sh.phase === 'crashed') {
        sh.crashTimer -= dt;
        sh.sprite.setAlpha(0.5 + 0.5 * Math.sin(this.elapsed * 22));
        if (sh.crashTimer <= 0) {
          sh.sprite.setAlpha(1);
          sh.phase = 'departing';
          sh.sprite.setFlipX(false);
        }
      } else if (sh.phase === 'departing') {
        sh.sprite.x += sh.speed * 1.15 * dt;
        sh.sprite.y = sh.laneY + 24 + Math.sin(this.elapsed * 2 + i) * 4;
        if (sh.sprite.x > WORLD_W + 180) {
          sh.sprite.destroy();
          this.ships.splice(i, 1);
        }
      }
    }

    // 5. Update floating badges
    for (let i = this.floatingBadges.length - 1; i >= 0; i--) {
      const fb = this.floatingBadges[i];
      fb.life += dt;
      fb.text.y += fb.vy * dt;
      fb.text.setAlpha(Math.max(0, 1 - fb.life / fb.maxLife));
      if (fb.life >= fb.maxLife) {
        fb.text.destroy();
        this.floatingBadges.splice(i, 1);
      }
    }

    // 6. Redraw FX & smoke graphics
    this.permitArcPhase += dt * 2.2;
    this.drawWorldEffects(lighthouseLit);

    // 7. Update subtle smog haze over town based on air quality
    if (this.smogOverlay) {
      const air = snap?.airQuality ?? 80;
      const smogAlpha = Math.max(0, ((90 - air) / 90) * 0.28);
      this.smogOverlay.setAlpha(smogAlpha);
    }
  }

  private spawnShip(startX: number): void {
    const lanes = [
      { y: 470, dockX: 1055 },
      { y: 610, dockX: 1030 }
    ];
    const lane = lanes[Math.floor(Math.random() * lanes.length)];
    const sprite = this.add
      .image(startX, lane.y, 'cargo_ship')
      .setScale(0.52)
      .setFlipX(true) // Sprite faces right natively; flip left when approaching harbor piers
      .setDepth(5);

    const fund = this.currentPolicy?.lighthouseFunding ?? 0;
    const isRisky = Boolean(this.currentRound?.unlockLighthouse && fund < 65);
    this.ships.push({
      sprite,
      phase: 'approaching',
      laneY: lane.y,
      dockX: lane.dockX,
      dockTimer: 0,
      speed: 115 + Math.random() * 28,
      crashTimer: 0,
      willCrash: isRisky && Math.random() < 0.7
    });
  }

  private spawnPulse(x: number, y: number, color: number, maxRadius: number): void {
    this.pulseRings.push({ x, y, radius: 16, maxRadius, color, alpha: 0.9 });
  }

  private spawnFloatingText(x: number, y: number, label: string, color: string): void {
    const text = this.add
      .text(x, y, label, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color,
        stroke: '#061522',
        strokeThickness: 5
      })
      .setOrigin(0.5)
      .setDepth(12);
    this.floatingBadges.push({ text, vy: -32, life: 0, maxLife: 1.8 });
  }

  private drawWorldEffects(lighthouseLit: boolean): void {
    if (!this.fxGraphics || !this.smokeGraphics) return;
    const fx = this.fxGraphics;
    const sm = this.smokeGraphics;
    fx.clear();
    sm.clear();

    // Ship wakes
    for (const sh of this.ships) {
      const dir = sh.phase === 'approaching' ? 1 : -1;
      const tailX = sh.sprite.x + dir * 64;
      fx.lineStyle(3, 0xe0f7ff, 0.45);
      fx.beginPath();
      fx.moveTo(tailX, sh.sprite.y - 6);
      fx.lineTo(tailX + dir * 42, sh.sprite.y - 16);
      fx.moveTo(tailX, sh.sprite.y + 6);
      fx.lineTo(tailX + dir * 42, sh.sprite.y + 16);
      fx.strokePath();
    }

    // Lighthouse sweeping beam OR Free-Rider red warning ring
    if (this.lighthouse) {
      const lx = this.lighthouse.x;
      const ly = this.lighthouse.y;
      if (lighthouseLit) {
        const beamLen = 580;
        const spread = 0.24;
        fx.fillStyle(0xfef08a, 0.22);
        fx.beginPath();
        fx.moveTo(lx, ly);
        fx.lineTo(lx + Math.cos(this.beamAngle - spread) * beamLen, ly + Math.sin(this.beamAngle - spread) * beamLen);
        fx.lineTo(lx + Math.cos(this.beamAngle + spread) * beamLen, ly + Math.sin(this.beamAngle + spread) * beamLen);
        fx.closePath();
        fx.fillPath();

        // Warm lantern core glow
        fx.fillStyle(0xfde047, 0.48);
        fx.fillCircle(lx, ly, 24);
      } else if (this.currentRound?.unlockLighthouse) {
        // Pulsing red alert ring for unlit lighthouse
        const pulse = 36 + Math.sin(this.elapsed * 6) * 12;
        fx.lineStyle(4, 0xfb7185, 0.78);
        fx.strokeCircle(lx, ly, pulse);
      }
    }

    // Cap-and-Trade permit trading arcs between factories!
    if (
      this.currentPolicy?.pollutionMode === 'cap' &&
      this.currentRound?.unlockCapTrade &&
      this.factories.length === 3
    ) {
      const fTop = this.factories[0];
      const fBot = this.factories[2];
      const t = (this.permitArcPhase % 1);
      const midX = fTop.x + 95;
      const midY = (fTop.y + fBot.y) / 2;

      fx.lineStyle(3, 0xfbbf24, 0.55);
      fx.beginPath();
      fx.moveTo(fTop.x + 42, fTop.y);
      fx.lineTo(midX, midY);
      fx.lineTo(fBot.x + 42, fBot.y);
      fx.strokePath();

      // Animated golden permit packet travelling from cleaner factory to heavier factory
      const px = t < 0.5 ? Phaser.Math.Linear(fTop.x + 42, midX, t * 2) : Phaser.Math.Linear(midX, fBot.x + 42, (t - 0.5) * 2);
      const py = t < 0.5 ? Phaser.Math.Linear(fTop.y, midY, t * 2) : Phaser.Math.Linear(midY, fBot.y, (t - 0.5) * 2);
      fx.fillStyle(0xfde047, 0.95);
      fx.fillCircle(px, py, 8);
    }

    // Pulse rings (clinic wellness, building selection, shoal alerts)
    for (const r of this.pulseRings) {
      fx.lineStyle(4, r.color, r.alpha * 0.75);
      fx.strokeCircle(r.x, r.y, r.radius);
    }

    // Factory smoke puffs
    for (const p of this.smokePuffs) {
      const fade = Math.max(0, 1 - p.age / p.maxAge);
      // Darker soot gray when emissions are high; crisp light steam when clean!
      const col = p.darkness > 0.6 ? 0x2f3640 : p.darkness > 0.38 ? 0x64748b : 0xcbd5e1;
      sm.fillStyle(col, p.alpha * fade);
      sm.fillCircle(p.x, p.y, p.radius);
    }
  }
}
