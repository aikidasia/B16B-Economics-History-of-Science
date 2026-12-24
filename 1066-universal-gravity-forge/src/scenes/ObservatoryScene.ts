import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import {
  computeAltitudeKm,
  computeGravityG,
  createProjectile,
  EARTH_RADIUS_PX,
  evaluatePrismOptics,
  KMS_PER_SIM,
  LAUNCH_RADIUS_PX,
  predictShortArc,
  stepProjectile,
  WIND_INNER_R,
  WIND_OUTER_R,
  WIND_SHEAR_ZONES,
} from '../physics';
import type {
  LabMode,
  OrbitalState,
  PrismSnapshot,
  ProjectileData,
  TelemetrySnapshot,
} from '../types';

interface WindWisp {
  zoneIdx: number;
  angle: number;
  radius: number;
  speed: number;
  length: number;
  alpha: number;
  phase: number;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
}

const SPECTRUM_COLORS = [
  0xff4b4b, // Red
  0xff9436, // Orange
  0xffe14d, // Yellow
  0x4ade80, // Green
  0x38bdf8, // Cyan
  0x60a5fa, // Blue
  0xc084fc, // Violet
];

export class ObservatoryScene extends Phaser.Scene {
  public eventsBus!: EventEmitter;

  // Background & Celestial objects
  private bgSprite!: Phaser.GameObjects.Image;
  private earthContainer!: Phaser.GameObjects.Container;
  private earthSprite!: Phaser.GameObjects.Image;
  private cannonSprite!: Phaser.GameObjects.Image;
  private moonSprite!: Phaser.GameObjects.Image;
  private orbitGfx!: Phaser.GameObjects.Graphics;
  private windGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;

  // Prism Lab objects
  private prismContainer!: Phaser.GameObjects.Container;
  private prismGfx!: Phaser.GameObjects.Graphics;
  private prism1Sprite!: Phaser.GameObjects.Image;
  private prism2Sprite!: Phaser.GameObjects.Image;
  private draggingPrism: 1 | 2 | null = null;
  private dragStartY = 0;
  private dragStartAngle = 0;

  // Simulation state
  public mode: LabMode = 'cannon';
  public velocityKms = 4.5;
  public angleDeg = 0;
  public windEnabled = true;
  public prism1AngleDeg = 0;
  public prism2AngleDeg = 0;
  public prismSolved = false;
  public simPaused = false;
  public playing = false;

  private projectiles: ProjectileData[] = [];
  private nextProjectileId = 1;
  private moonAngle = -0.55;
  private moonOrbitRadius = 272;
  private elapsedTime = 0;
  private cannonRecoil = 0;
  private windWisps: WindWisp[] = [];
  private particles: BurstParticle[] = [];
  private shownWindTip = false;
  private telemetryTimer = 0;
  private gamepadCooldown = 0;

  // Layout center & scale
  private centerX = 640;
  private centerY = 340;
  private worldScale = 1;

  // Bound resize handler for clean teardown
  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'ObservatoryScene' });
  }

  public init(data: { eventsBus?: EventEmitter }): void {
    if (data?.eventsBus) {
      this.eventsBus = data.eventsBus;
    } else if (!this.eventsBus) {
      this.eventsBus = new EventEmitter();
    }
    this.projectiles = [];
    this.particles = [];
    this.cannonRecoil = 0;
    this.draggingPrism = null;
    this.telemetryTimer = 0;
    this.velocityKms = 4.5;
    this.angleDeg = 0;
    this.prism1AngleDeg = 0;
    this.prism2AngleDeg = 0;
  }

  public preload(): void {
    this.load.image('celestial_bg', 'assets/backgrounds/celestial_chart.png');
    this.load.image('earth_globe', 'assets/sprites/earth_globe.png');
    this.load.image('brass_cannon', 'assets/sprites/brass_cannon.png');
    this.load.image('moon_globe', 'assets/sprites/moon_globe.png');
    this.load.image('glass_prism', 'assets/sprites/glass_prism.png');
  }

  public create(): void {
    // 1. Background star chart
    this.bgSprite = this.add.image(0, 0, 'celestial_bg').setOrigin(0.5, 0.5).setDepth(0);

    // 2. Orbital / Cannon World Container
    this.earthContainer = this.add.container(0, 0).setDepth(5);

    this.orbitGfx = this.add.graphics();
    this.windGfx = this.add.graphics();
    this.fxGfx = this.add.graphics();

    // Earth globe: body sphere center in 512x512 texture is (256, 294), radius ~217px
    const earthScale = EARTH_RADIUS_PX / 217;
    this.earthSprite = this.add
      .image(0, 0, 'earth_globe')
      .setOrigin(0.5, 294 / 512)
      .setScale(earthScale);

    // Mountaintop brass cannon perched on north-pole peak
    this.cannonSprite = this.add
      .image(-2, -LAUNCH_RADIUS_PX - 2, 'brass_cannon')
      .setOrigin(0.45, 0.76)
      .setScale(0.24);

    // Orbiting Moon
    this.moonSprite = this.add
      .image(this.moonOrbitRadius, 0, 'moon_globe')
      .setOrigin(0.5, 0.5)
      .setScale(0.21);

    this.earthContainer.add([
      this.orbitGfx,
      this.windGfx,
      this.earthSprite,
      this.cannonSprite,
      this.moonSprite,
      this.fxGfx,
    ]);

    // 3. Twin-Prism Optical Bench Container
    this.prismContainer = this.add.container(0, 0).setDepth(6).setVisible(false);
    this.prismGfx = this.add.graphics();

    this.prism1Sprite = this.add
      .image(-140, 0, 'glass_prism')
      .setOrigin(0.5, 0.55)
      .setScale(0.48)
      .setInteractive({ useHandCursor: true });

    this.prism2Sprite = this.add
      .image(135, 16, 'glass_prism')
      .setOrigin(0.5, 0.55)
      .setScale(0.48)
      .setAngle(180)
      .setInteractive({ useHandCursor: true });

    this.prismContainer.add([this.prismGfx, this.prism1Sprite, this.prism2Sprite]);

    // Direct touch/mouse drag on prisms
    this.prism1Sprite.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.draggingPrism = 1;
      this.dragStartY = pointer.y;
      this.dragStartAngle = this.prism1AngleDeg;
    });
    this.prism2Sprite.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.draggingPrism = 2;
      this.dragStartY = pointer.y;
      this.dragStartAngle = this.prism2AngleDeg;
    });
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.draggingPrism || !pointer.isDown) return;
      const deltaDeg = Math.round((this.dragStartY - pointer.y) * 0.4);
      const nextAngle = Phaser.Math.Clamp(this.dragStartAngle + deltaDeg, -45, 45);
      if (this.draggingPrism === 1) {
        this.setPrismAngles(nextAngle, this.prism2AngleDeg, true);
      } else {
        this.setPrismAngles(this.prism1AngleDeg, nextAngle, true);
      }
    });
    this.input.on('pointerup', () => {
      this.draggingPrism = null;
    });

    // Seed animated wind shear wisps
    this.initWindWisps();

    // Responsive layout
    this.applyLayout(this.scale.width, this.scale.height);
    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.applyLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.onResizeBound);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
    });

    // Notify main/UI that Phaser scene is ready
    this.eventsBus.emit('scene:ready');
  }

  private initWindWisps(): void {
    this.windWisps = [];
    for (let z = 0; z < WIND_SHEAR_ZONES.length; z++) {
      const zone = WIND_SHEAR_ZONES[z];
      const span = zone.endAngle - zone.startAngle;
      for (let i = 0; i < 24; i++) {
        this.windWisps.push({
          zoneIdx: z,
          angle: zone.startAngle + Math.random() * span,
          radius: WIND_INNER_R + 3 + Math.random() * (WIND_OUTER_R - WIND_INNER_R - 6),
          speed: (0.28 + Math.random() * 0.34) * zone.direction,
          length: 0.12 + Math.random() * 0.16,
          alpha: 0.25 + Math.random() * 0.45,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }
  }

  private applyLayout(width: number, height: number): void {
    if (!this.bgSprite || !this.earthContainer) return;

    // Cover background proportionally
    const bgScale = Math.max(width / 2048, height / 1024);
    this.bgSprite.setPosition(width * 0.5, height * 0.5).setScale(bgScale);

    // Reserve top bar (~68px) and bottom dock (~135px on desktop, ~155px on narrow phones)
    const isNarrow = width < 720;
    const isShort = height < 440;
    const topReserve = isShort ? 52 : 76;
    const bottomReserve = isShort ? 105 : isNarrow ? 168 : 146;
    const availH = Math.max(180, height - topReserve - bottomReserve);
    const availW = Math.max(240, width - 24);

    this.centerX = width * 0.5;
    this.centerY = topReserve + availH * 0.5;

    // Fit a ~680px orbital diameter comfortably inside the available area
    const desiredDiameter = 660;
    this.worldScale = Phaser.Math.Clamp(
      Math.min(availW / desiredDiameter, availH / desiredDiameter),
      0.42,
      1.25
    );

    this.earthContainer.setPosition(this.centerX, this.centerY).setScale(this.worldScale);

    // Prism bench spans ~620px wide x 320px tall
    const prismScale = Phaser.Math.Clamp(
      Math.min(availW / 660, availH / 340),
      0.48,
      1.3
    );
    this.prismContainer.setPosition(this.centerX, this.centerY).setScale(prismScale);
  }

  public setLabMode(mode: LabMode): void {
    this.mode = mode;
    this.earthContainer.setVisible(mode === 'cannon');
    this.prismContainer.setVisible(mode === 'prism');
    this.eventsBus.emit('mode:changed', mode);
    if (mode === 'prism') {
      this.emitPrismState();
    }
  }

  public setVelocityKms(kms: number): void {
    this.velocityKms = Math.round(Phaser.Math.Clamp(kms, 2.0, 14.0) * 10) / 10;
  }

  public setAngleDeg(deg: number): void {
    this.angleDeg = Math.round(Phaser.Math.Clamp(deg, -5, 20));
  }

  public setWindEnabled(enabled: boolean): void {
    this.windEnabled = enabled;
  }

  public setPrismAngles(p1: number, p2: number, emitUiSync = false): void {
    this.prism1AngleDeg = Math.round(Phaser.Math.Clamp(p1, -45, 45));
    this.prism2AngleDeg = Math.round(Phaser.Math.Clamp(p2, -45, 45));
    this.prism1Sprite.setAngle(this.prism1AngleDeg);
    this.prism2Sprite.setAngle(180 + this.prism2AngleDeg);
    this.emitPrismState(emitUiSync);
  }

  private emitPrismState(syncSliders = false): void {
    const snap: PrismSnapshot = evaluatePrismOptics(this.prism1AngleDeg, this.prism2AngleDeg);
    const newlySolved = snap.solved && !this.prismSolved;
    if (snap.solved) {
      this.prismSolved = true;
    }
    this.eventsBus.emit('prism:update', { snap, syncSliders, newlySolved });
  }

  public fireCannon(): void {
    if (this.mode !== 'cannon') {
      this.setLabMode('cannon');
    }
    // Keep at most 4 trails/projectiles so the sky stays crisp and legible
    if (this.projectiles.length >= 4) {
      this.projectiles.shift();
    }
    const proj = createProjectile(this.nextProjectileId++, this.velocityKms, this.angleDeg);
    this.projectiles.push(proj);
    this.cannonRecoil = 1.0;

    // Spawn warm brass/parchment muzzle flash & smoke puffs
    const muzzleX = 18;
    const muzzleY = -LAUNCH_RADIUS_PX - 4;
    for (let i = 0; i < 14; i++) {
      const spread = (Math.random() - 0.5) * 0.9 - (this.angleDeg * Math.PI) / 180;
      const spd = 25 + Math.random() * 85;
      this.particles.push({
        x: muzzleX,
        y: muzzleY,
        vx: Math.cos(spread) * spd,
        vy: Math.sin(spread) * spd,
        life: 0,
        maxLife: 0.35 + Math.random() * 0.35,
        size: 2.5 + Math.random() * 4.5,
        color: i < 5 ? 0xffe082 : 0xf4e8c1,
      });
    }

    this.eventsBus.emit('cannon:fired', {
      velocityKms: this.velocityKms,
      angleDeg: this.angleDeg,
    });
  }

  public clearProjectiles(): void {
    this.projectiles = [];
    this.emitTelemetry();
  }

  public getLatestOrbitalState(): OrbitalState {
    if (this.projectiles.length === 0) return 'ready';
    return this.projectiles[this.projectiles.length - 1].classification;
  }

  public getActiveProjectilePosition(): { x: number; y: number } {
    const latest = this.projectiles[this.projectiles.length - 1];
    if (!latest) return { x: 0, y: -LAUNCH_RADIUS_PX };
    return { x: Math.round(latest.x), y: Math.round(latest.y) };
  }

  public update(_time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs / 1000, 0.05);
    this.stepSimulation(dt);
  }

  /**
   * Deterministic simulation step (called both by Phaser update and window.game.sim).
   */
  public stepSimulation(dt: number): void {
    this.elapsedTime += dt;

    // Hardware gamepad polling (when playing)
    if (this.playing && !this.simPaused) {
      this.pollGamepad(dt);
    }

    // Moon smoothly orbits Earth even on title screen for a living world!
    this.moonAngle += dt * 0.16;
    const mx = Math.cos(this.moonAngle) * this.moonOrbitRadius;
    const my = Math.sin(this.moonAngle) * this.moonOrbitRadius;
    this.moonSprite.setPosition(mx, my);

    // Update cannon angle & recoil
    this.cannonRecoil = Math.max(0, this.cannonRecoil - dt * 4.5);
    this.cannonSprite.setPosition(-2 - this.cannonRecoil * 7, -LAUNCH_RADIUS_PX - 2);
    this.cannonSprite.setAngle(-this.angleDeg);

    // Advance wind shear wisps
    for (const w of this.windWisps) {
      const zone = WIND_SHEAR_ZONES[w.zoneIdx];
      w.angle += w.speed * dt;
      if (zone.direction > 0 && w.angle > zone.endAngle) {
        w.angle = zone.startAngle;
      } else if (zone.direction < 0 && w.angle < zone.startAngle) {
        w.angle = zone.endAngle;
      }
    }

    // Advance burst particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life += dt;
      if (pt.life >= pt.maxLife) {
        this.particles.splice(i, 1);
      } else {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vx *= 0.96;
        pt.vy *= 0.96;
      }
    }

    // Step active projectiles
    if (!this.simPaused) {
      for (const proj of this.projectiles) {
        if (!proj.active) continue;
        const res = stepProjectile(proj, dt, this.windEnabled);

        if (res.enteredWindNow) {
          this.eventsBus.emit('projectile:wind', { showTip: !this.shownWindTip });
          this.shownWindTip = true;
        }
        if (proj.inWindShear && Math.random() < 0.45) {
          this.particles.push({
            x: proj.x,
            y: proj.y,
            vx: -proj.vx * 0.15 + (Math.random() - 0.5) * 20,
            vy: -proj.vy * 0.15 + (Math.random() - 0.5) * 20,
            life: 0,
            maxLife: 0.35,
            size: 2.2,
            color: 0x5eead4,
          });
        }
        if (res.crashedNow) {
          for (let k = 0; k < 12; k++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 20 + Math.random() * 55;
            this.particles.push({
              x: proj.x,
              y: proj.y,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              life: 0,
              maxLife: 0.42,
              size: 2.5 + Math.random() * 2.5,
              color: 0xfbbf24,
            });
          }
          this.eventsBus.emit('projectile:impact');
        }
        if (res.newlyClassified) {
          this.eventsBus.emit('orbital:classified', {
            classification: res.newlyClassified,
            projectile: proj,
          });
        }
      }
    }

    // Render vector layers
    if (this.mode === 'cannon') {
      this.drawOrbitalScene(mx, my);
    } else {
      this.drawPrismScene();
    }

    // Emit HUD telemetry at ~12 Hz
    this.telemetryTimer += dt;
    if (this.telemetryTimer >= 0.08) {
      this.telemetryTimer = 0;
      this.emitTelemetry();
    }
  }

  private pollGamepad(dt: number): void {
    this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads[0];
    if (!pad) return;

    const axX = Math.abs(pad.axes[0] || 0) > 0.25 ? pad.axes[0] : 0;
    const axY = Math.abs(pad.axes[1] || 0) > 0.25 ? pad.axes[1] : 0;

    if (this.mode === 'cannon') {
      if (axY !== 0) {
        this.setVelocityKms(this.velocityKms - axY * dt * 3.5);
        this.eventsBus.emit('controls:sync');
      }
      if (axX !== 0) {
        this.setAngleDeg(this.angleDeg + axX * dt * 15);
        this.eventsBus.emit('controls:sync');
      }
      if (pad.buttons[0]?.pressed && this.gamepadCooldown <= 0) {
        this.gamepadCooldown = 0.4;
        this.fireCannon();
      }
    } else {
      if (axX !== 0 || axY !== 0) {
        this.setPrismAngles(
          this.prism1AngleDeg + axX * dt * 35,
          this.prism2AngleDeg - axY * dt * 35,
          true
        );
      }
    }
  }

  private emitTelemetry(): void {
    const latest = this.projectiles[this.projectiles.length - 1];
    let snap: TelemetrySnapshot;
    if (!latest) {
      snap = {
        speedKms: 0,
        altitudeKm: computeAltitudeKm(LAUNCH_RADIUS_PX),
        gravityG: computeGravityG(LAUNCH_RADIUS_PX),
        orbitsCompleted: 0,
        state: 'ready',
        inWindShear: false,
        activeProjectiles: 0,
      };
    } else {
      const r = Math.hypot(latest.x, latest.y);
      const speed = latest.active ? Math.hypot(latest.vx, latest.vy) * KMS_PER_SIM : 0;
      snap = {
        speedKms: speed,
        altitudeKm: computeAltitudeKm(r),
        gravityG: computeGravityG(r),
        orbitsCompleted: latest.orbitsCompleted,
        state: latest.classification,
        inWindShear: latest.inWindShear,
        activeProjectiles: this.projectiles.filter((p) => p.active).length,
      };
    }
    this.eventsBus.emit('telemetry:update', snap);
  }

  private drawOrbitalScene(mx: number, my: number): void {
    const g = this.orbitGfx;
    const wg = this.windGfx;
    const fx = this.fxGfx;
    g.clear();
    wg.clear();
    fx.clear();

    // 1. Subtle brass celestial rings (Earth atmosphere halo + Moon orbit ring)
    g.lineStyle(1.4, 0x5eead4, 0.16);
    g.strokeCircle(0, 0, EARTH_RADIUS_PX + 28);

    // Moon orbit dashed ring
    g.lineStyle(1.4, 0xe6b85c, 0.24);
    const moonSegs = 72;
    for (let i = 0; i < moonSegs; i += 2) {
      const a0 = (i / moonSegs) * Math.PI * 2;
      const a1 = ((i + 1) / moonSegs) * Math.PI * 2;
      g.beginPath();
      g.arc(0, 0, this.moonOrbitRadius, a0, a1);
      g.strokePath();
    }

    // Subtle gravity tether between Earth and Moon (unifying terrestrial & celestial gravity!)
    g.lineStyle(1.5, 0xe6b85c, 0.22);
    g.lineBetween(0, 0, mx, my);

    // 2. Wind Shear Atmospheric Drag Zones (swirling particle wisps & dust trails)
    if (this.windEnabled) {
      for (const zone of WIND_SHEAR_ZONES) {
        // Soft translucent wind shear band
        wg.lineStyle(WIND_OUTER_R - WIND_INNER_R, 0x5eead4, 0.085);
        wg.beginPath();
        wg.arc(0, 0, (WIND_INNER_R + WIND_OUTER_R) * 0.5, zone.startAngle, zone.endAngle);
        wg.strokePath();

        // Crisp engraved outer/inner boundary lines
        wg.lineStyle(1, 0x5eead4, 0.25);
        wg.beginPath();
        wg.arc(0, 0, WIND_OUTER_R, zone.startAngle, zone.endAngle);
        wg.strokePath();
      }

      // Swirling wind wisps & drifting dust trails
      for (const w of this.windWisps) {
        const wobble = Math.sin(this.elapsedTime * 3.5 + w.phase) * 2.2;
        const r = w.radius + wobble;
        const aStart = w.angle;
        const aEnd = w.angle + w.length * (w.speed > 0 ? 1 : -1);
        wg.lineStyle(1.8, 0xa7f3d0, w.alpha);
        wg.beginPath();
        wg.arc(0, 0, r, Math.min(aStart, aEnd), Math.max(aStart, aEnd));
        wg.strokePath();

        // Tiny dust mote at leading edge of wisp
        wg.fillStyle(0xf4e8c1, w.alpha * 0.9);
        wg.fillCircle(Math.cos(aEnd) * r, Math.sin(aEnd) * r, 1.5);
      }
    }

    // 3. Short predicted aim arc from cannon muzzle
    const arcPts = predictShortArc(this.velocityKms, this.angleDeg, this.windEnabled, 24);
    for (let i = 1; i < arcPts.length; i++) {
      const alpha = (1 - i / arcPts.length) * 0.65;
      fx.fillStyle(0xffe08a, alpha);
      fx.fillCircle(arcPts[i].x, arcPts[i].y, 2.2);
    }

    // 4. Projectile luminous orbital trails & cannonballs
    for (const p of this.projectiles) {
      const color = this.colorForState(p.classification);
      const pts = p.trail;
      if (pts.length > 1) {
        // Outer luminous glow stroke
        fx.lineStyle(5, color, p.active ? 0.24 : 0.12);
        fx.beginPath();
        fx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
          fx.lineTo(pts[i].x, pts[i].y);
        }
        fx.strokePath();

        // Crisp vector core trail
        fx.lineStyle(2.2, color, p.active ? 0.92 : 0.48);
        fx.beginPath();
        fx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
          fx.lineTo(pts[i].x, pts[i].y);
        }
        fx.strokePath();
      }

      if (p.active) {
        // Gravity pull vector line from active cannonball toward Earth center
        fx.lineStyle(1.3, 0x5eead4, 0.34);
        fx.lineBetween(p.x, p.y, 0, 0);

        // Glowing brass cannonball
        fx.fillStyle(color, 0.3);
        fx.fillCircle(p.x, p.y, 11);
        fx.fillStyle(0xffe08a, 1);
        fx.fillCircle(p.x, p.y, 5.5);
        fx.lineStyle(1.5, 0x0b132b, 0.9);
        fx.strokeCircle(p.x, p.y, 5.5);
      } else if (p.crashed) {
        // Impact mark on Earth's surface
        fx.fillStyle(0xfbbf24, 0.85);
        fx.fillCircle(p.x, p.y, 4);
      }
    }

    // 5. Burst particles (muzzle flash, wind sparks, impact dust)
    for (const pt of this.particles) {
      const a = 1 - pt.life / pt.maxLife;
      fx.fillStyle(pt.color, a);
      fx.fillCircle(pt.x, pt.y, pt.size * a);
    }
  }

  private drawPrismScene(): void {
    const g = this.prismGfx;
    g.clear();

    const snap = evaluatePrismOptics(this.prism1AngleDeg, this.prism2AngleDeg);
    const p1x = -140;
    const p1y = 0;
    const p2x = 135;
    const p2y = 16;

    // Subtle brass optical bench plate underneath
    g.lineStyle(1.5, 0xe6b85c, 0.35);
    g.strokeRoundedRect(-295, -135, 590, 270, 14);

    // Left sunlight aperture (window shutter slit)
    g.fillStyle(0x1e2e54, 0.95);
    g.fillRoundedRect(-290, -45, 22, 90, 4);
    g.lineStyle(2, 0xe6b85c, 0.85);
    g.strokeRoundedRect(-290, -45, 22, 90, 4);
    // Warm sunlit slit glow
    g.fillStyle(0xfff7d6, 0.95);
    g.fillRect(-272, -6, 8, 12);

    // Incoming pure white sunlight beam from shutter to Prism 1
    g.lineStyle(12, 0xfff8dc, 0.22);
    g.lineBetween(-268, 0, p1x - 16, p1y);
    g.lineStyle(5, 0xffffff, 0.95);
    g.lineBetween(-268, 0, p1x - 16, p1y);

    // Refracted rays exiting Prism 1
    const baseTilt = ((this.prism1AngleDeg - 22) * Math.PI) / 180;
    const spreadFactor = 0.022 + snap.splitQuality * 0.036;
    const rayHitsPrism2 = snap.splitQuality > 0.35;

    const p2ImpactY: number[] = [];

    for (let i = 0; i < SPECTRUM_COLORS.length; i++) {
      const norm = (i - 3) / 3; // -1 (red) to +1 (violet)
      const angle = 0.055 + baseTilt * 0.72 + norm * spreadFactor * 2.15;
      const dist = rayHitsPrism2 ? (p2x - p1x - 16) : 340;
      const endX = p1x + 12 + Math.cos(angle) * dist;
      const endY = p1y + Math.sin(angle) * dist;
      p2ImpactY.push(endY);

      const col = SPECTRUM_COLORS[i];
      const beamAlpha = 0.35 + snap.splitQuality * 0.65;
      g.lineStyle(7, col, beamAlpha * 0.28);
      g.lineBetween(p1x + 10, p1y, endX, endY);
      g.lineStyle(2.6, col, beamAlpha);
      g.lineBetween(p1x + 10, p1y, endX, endY);
    }

    // Right crystal target screen
    const targetX = 274;
    const targetY = 16;
    g.fillStyle(0x162547, 0.92);
    g.fillRoundedRect(targetX - 8, -50, 18, 132, 6);
    g.lineStyle(2, snap.solved ? 0x5eead4 : 0xe6b85c, 0.9);
    g.strokeRoundedRect(targetX - 8, -50, 18, 132, 6);

    // Exiting beams from Prism 2 toward target screen
    if (rayHitsPrism2) {
      const p2Err = ((this.prism2AngleDeg + 22) * Math.PI) / 180;
      if (snap.recombineQuality > 0.72) {
        // Recombined dazzling white sunlight beam!
        const outY = targetY + Math.sin(p2Err) * 90;
        g.lineStyle(18, 0xffffff, 0.22 * snap.recombineQuality);
        g.lineBetween(p2x + 14, p2y, targetX - 6, outY);
        g.lineStyle(6.5, 0xfffdf0, 0.96);
        g.lineBetween(p2x + 14, p2y, targetX - 6, outY);

        // Radiant star glow on target screen when solved!
        if (snap.solved) {
          const pulse = 14 + Math.sin(this.elapsedTime * 5) * 3;
          g.fillStyle(0xffffff, 0.35);
          g.fillCircle(targetX - 6, outY, pulse);
          g.fillStyle(0x5eead4, 0.85);
          g.fillCircle(targetX - 6, outY, 5.5);
        }
      } else {
        // Partially misaligned: colored rays scatter out of Prism 2
        for (let i = 0; i < SPECTRUM_COLORS.length; i++) {
          const norm = (i - 3) / 3;
          const outAngle = p2Err * 0.95 + norm * (1 - snap.recombineQuality) * 0.35;
          const sy = Phaser.Math.Clamp(p2ImpactY[i], p2y - 38, p2y + 38);
          const ex = targetX - 6;
          const ey = sy + Math.sin(outAngle) * (ex - p2x);
          g.lineStyle(2.2, SPECTRUM_COLORS[i], 0.78);
          g.lineBetween(p2x + 12, sy, ex, ey);
        }
      }
    }
  }

  private colorForState(state: OrbitalState): number {
    switch (state) {
      case 'circular':
        return 0x5eead4;
      case 'elliptical':
        return 0xc084fc;
      case 'escape':
        return 0x86efac;
      default:
        return 0xfbbf24;
    }
  }
}
