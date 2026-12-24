import Phaser from 'phaser';
import { PILLARS } from '../data/civicData';
import type { CivicSimulation } from '../sim/CivicSimulation';
import type { PillarId } from '../types';

interface LandmarkVisual {
  pillar: PillarId;
  sprite: Phaser.GameObjects.Image;
  halo: Phaser.GameObjects.Arc;
  baseY: number;
  targetScale: number;
  pulsePhase: number;
}

interface FireworkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

interface FloatingMote {
  x: number;
  y: number;
  vy: number;
  alpha: number;
  color: number;
  size: number;
}

export class MetropolisScene extends Phaser.Scene {
  private sim!: CivicSimulation;
  private onLandmarkClick?: (pillar: PillarId) => void;

  private skyBg!: Phaser.GameObjects.Image;
  private distantSkyline!: Phaser.GameObjects.TileSprite;
  private waterShimmerGfx!: Phaser.GameObjects.Graphics;
  private transitGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private landmarks: LandmarkVisual[] = [];

  private monorailX = 0;
  private elapsed = 0;
  private fireworks: FireworkParticle[] = [];
  private motes: FloatingMote[] = [];
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'MetropolisScene' });
  }

  public init(data: { sim: CivicSimulation; onLandmarkClick?: (pillar: PillarId) => void }): void {
    this.sim = data.sim;
    this.onLandmarkClick = data.onLandmarkClick;
    this.landmarks = [];
    this.fireworks = [];
    this.motes = [];
    this.elapsed = 0;
  }

  public preload(): void {
    this.load.image('metropolis_sky', 'assets/backgrounds/metropolis_sky.png');
    this.load.image('distant_skyline', 'assets/backgrounds/distant_skyline.png');
    this.load.image('landmark_macro', 'assets/sprites/landmark_macro.png');
    this.load.image('landmark_dialogue', 'assets/sprites/landmark_dialogue.png');
    this.load.image('landmark_research', 'assets/sprites/landmark_research.png');
    this.load.image('landmark_democracy', 'assets/sprites/landmark_democracy.png');
  }

  public create(): void {
    // 1. Sky & Waterfront Backdrop
    this.skyBg = this.add.image(0, 0, 'metropolis_sky').setOrigin(0.5, 0.5).setDepth(0);

    // 2. Distant Skyline Parallax TileSprite
    this.distantSkyline = this.add
      .tileSprite(0, 0, this.scale.width, 512, 'distant_skyline')
      .setOrigin(0.5, 1)
      .setDepth(2)
      .setAlpha(0.92);

    // 3. Ambient Water & Light Promenade Graphics
    this.waterShimmerGfx = this.add.graphics().setDepth(3);

    // 4. Four Illuminated Landmark Sprites
    const pillarColors: Record<PillarId, number> = {
      macro: 0xf5a623,
      dialogue: 0xf06565,
      research: 0x2dd4bf,
      democracy: 0x34d399,
    };

    for (let i = 0; i < PILLARS.length; i++) {
      const p = PILLARS[i];
      const halo = this.add
        .circle(0, 0, 90, pillarColors[p.id], 0.22)
        .setDepth(4)
        .setBlendMode(Phaser.BlendModes.ADD);

      const sprite = this.add
        .image(0, 0, p.landmarkKey)
        .setOrigin(0.5, 1)
        .setDepth(5 + i)
        .setInteractive({ useHandCursor: true });

      sprite.on('pointerdown', () => {
        this.spawnCelebrationBurst(sprite.x, sprite.y - sprite.displayHeight * 0.55, pillarColors[p.id], 14);
        this.onLandmarkClick?.(p.id);
      });

      this.landmarks.push({
        pillar: p.id,
        sprite,
        halo,
        baseY: 0,
        targetScale: 0.45,
        pulsePhase: i * 1.4,
      });
    }

    // 5. Animated Monorail & Celebratory Fireworks Layer
    this.transitGfx = this.add.graphics().setDepth(12);
    this.fxGfx = this.add.graphics().setDepth(15);

    // Initial Layout
    this.layoutScene(this.scale.width, this.scale.height);

    // Subscribe to resize with clean shutdown teardown
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    // Listen for celebratory simulation events
    const onPolicy = (_id: string, enabled: boolean, pillar: PillarId) => {
      if (!enabled) return;
      const lm = this.landmarks.find((l) => l.pillar === pillar);
      if (lm) {
        this.spawnCelebrationBurst(lm.sprite.x, lm.sprite.y - lm.sprite.displayHeight * 0.6, pillarColors[pillar], 22);
      }
    };
    const onAction = (_id: string, pillar: PillarId) => {
      const lm = this.landmarks.find((l) => l.pillar === pillar);
      if (lm) {
        this.spawnCelebrationBurst(lm.sprite.x, lm.sprite.y - lm.sprite.displayHeight * 0.65, pillarColors[pillar], 30);
      }
    };
    const onMilestone = () => {
      this.triggerGrandFireworks();
    };
    const onGameEnded = () => {
      if (this.sim.state.endReason === 'completed') {
        this.triggerGrandFireworks();
      }
    };

    this.sim.on('policyToggled', onPolicy);
    this.sim.on('actionTriggered', onAction);
    this.sim.on('milestoneAchieved', onMilestone);
    this.sim.on('gameEnded', onGameEnded);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      this.sim.off('policyToggled', onPolicy);
      this.sim.off('actionTriggered', onAction);
      this.sim.off('milestoneAchieved', onMilestone);
      this.sim.off('gameEnded', onGameEnded);
    });
  }

  public triggerGrandFireworks(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const colors = [0xffd166, 0x2dd4bf, 0xf06565, 0x34d399, 0xffffff];
    for (let i = 0; i < 5; i++) {
      const fx = w * (0.16 + i * 0.17);
      const fy = h * (0.16 + (i % 2) * 0.1);
      this.spawnCelebrationBurst(fx, fy, colors[i % colors.length], 26);
    }
  }

  private spawnCelebrationBurst(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = 55 + Math.random() * 115;
      this.fireworks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 25,
        life: 0,
        maxLife: 0.75 + Math.random() * 0.55,
        color,
        size: 2.5 + Math.random() * 3,
      });
    }
  }

  private layoutScene(width: number, height: number): void {
    if (!this.skyBg || !this.distantSkyline) return;

    // Cover entire viewport with metropolis_sky
    const skyScale = Math.max(width / 2048, height / 1024);
    this.skyBg.setPosition(width / 2, height / 2).setScale(skyScale);

    // Position the city horizon in the upper-middle visible stage window
    // On desktop, bottom ~42% is the 4-panel dock; on mobile, bottom ~46% is the active panel.
    const isNarrow = width < 680 || height < 500;
    const groundY = isNarrow ? height * 0.54 : height * 0.57;

    // Scale distant skyline nicely behind landmarks
    const skylineScale = Math.max(0.28, Math.min(0.65, width / 2200));
    this.distantSkyline
      .setPosition(width / 2, groundY + 14)
      .setSize(width / skylineScale, 1024)
      .setScale(skylineScale);

    // Arrange 4 landmarks across the promenade
    const marginX = Math.max(48, width * 0.11);
    const spanX = Math.max(120, width - marginX * 2);
    const maxLandmarkW = (spanX / 4) * 1.08;
    const maxLandmarkH = height * (isNarrow ? 0.24 : 0.30);
    const baseScale = Math.max(0.18, Math.min(maxLandmarkW / 512, maxLandmarkH / 512));

    for (let i = 0; i < this.landmarks.length; i++) {
      const lm = this.landmarks[i];
      const lx = marginX + (spanX / 3) * i;
      lm.baseY = groundY;
      lm.targetScale = baseScale;
      lm.sprite.setPosition(lx, groundY).setScale(baseScale);
      lm.halo.setPosition(lx, groundY - 512 * baseScale * 0.45);
      lm.halo.setRadius(Math.max(36, 512 * baseScale * 0.46));
    }
  }

  public update(_time: number, deltaMs: number): void {
    const dt = Math.min(0.1, deltaMs / 1000);
    this.elapsed += dt;

    // Advance simulation clock when playing
    if (this.sim) {
      this.sim.step(dt);
    }

    // Subtle parallax drift on distant skyline
    if (this.distantSkyline) {
      this.distantSkyline.tilePositionX += dt * 4.5;
    }

    const w = this.scale.width;
    const h = this.scale.height;

    // Update landmark illumination based on pillar scores
    const avgScore = this.sim ? this.sim.getAveragePillarScore() : 55;
    for (const lm of this.landmarks) {
      const score = this.sim ? this.sim.getPillarScore(lm.pillar) : 55;
      const norm = Phaser.Math.Clamp((score - 20) / 80, 0.15, 1.0);
      const pulse = 1 + Math.sin(this.elapsed * 2.2 + lm.pulsePhase) * 0.04 * norm;

      // Scale grows subtly as pillar flourishes
      const prosperityScale = lm.targetScale * (0.86 + norm * 0.22);
      lm.sprite.setScale(prosperityScale);

      // Tint brightens from muted twilight to luminous full color
      const bright = Math.floor(155 + norm * 100);
      const tint = Phaser.Display.Color.GetColor(bright, bright, bright);
      lm.sprite.setTint(tint);

      // Glowing halo scales with pillar health
      lm.halo.setAlpha(0.08 + norm * 0.32);
      lm.halo.setScale(pulse);

      // Spawn gentle rising civic light motes from thriving landmarks
      if (score >= 60 && Math.random() < dt * 2.2) {
        const col = lm.halo.fillColor;
        this.motes.push({
          x: lm.sprite.x + (Math.random() - 0.5) * 90 * prosperityScale * 2,
          y: lm.baseY - 20 - Math.random() * 60,
          vy: -(18 + Math.random() * 24),
          alpha: 0.85,
          color: col,
          size: 2 + Math.random() * 2.5,
        });
      }
    }

    // Draw promenade shimmer & gliding electric monorail
    this.waterShimmerGfx.clear();
    const groundY = this.landmarks[0]?.baseY ?? h * 0.57;
    this.waterShimmerGfx.fillStyle(0x0b1628, 0.45);
    this.waterShimmerGfx.fillRect(0, groundY - 4, w, h - groundY + 4);

    // Glowing promenade ribbon
    this.waterShimmerGfx.fillStyle(0x2dd4bf, 0.18 + (avgScore / 100) * 0.22);
    this.waterShimmerGfx.fillRect(0, groundY - 3, w, 4);

    // Animated Electric Monorail along the skyline viaduct
    this.transitGfx.clear();
    const railY = groundY - 12;
    this.transitGfx.lineStyle(2, 0x94c5ff, 0.35);
    this.transitGfx.beginPath();
    this.transitGfx.moveTo(0, railY);
    this.transitGfx.lineTo(w, railY);
    this.transitGfx.strokePath();

    const transitSpeed = this.sim?.state.activePolicies.transit_parks ? 115 : 58;
    this.monorailX = (this.monorailX + dt * transitSpeed) % (w + 180);
    const trainX = this.monorailX - 90;
    this.transitGfx.fillStyle(0xf8fafc, 0.95);
    this.transitGfx.fillRoundedRect(trainX, railY - 8, 66, 9, 4);
    this.transitGfx.fillStyle(0x2dd4bf, 0.95);
    this.transitGfx.fillRect(trainX + 6, railY - 6, 54, 3);
    // Warm headlight
    this.transitGfx.fillStyle(0xffd166, 0.85);
    this.transitGfx.fillCircle(trainX + 66, railY - 4, 3);

    // Update & render floating motes and celebratory fireworks
    this.fxGfx.clear();
    for (let i = this.motes.length - 1; i >= 0; i--) {
      const mt = this.motes[i];
      mt.y += mt.vy * dt;
      mt.alpha -= dt * 0.42;
      if (mt.alpha <= 0) {
        this.motes.splice(i, 1);
        continue;
      }
      this.fxGfx.fillStyle(mt.color, mt.alpha);
      this.fxGfx.fillCircle(mt.x, mt.y, mt.size);
    }

    for (let i = this.fireworks.length - 1; i >= 0; i--) {
      const fw = this.fireworks[i];
      fw.life += dt;
      if (fw.life >= fw.maxLife) {
        this.fireworks.splice(i, 1);
        continue;
      }
      fw.vy += 120 * dt;
      fw.x += fw.vx * dt;
      fw.y += fw.vy * dt;
      const a = 1 - fw.life / fw.maxLife;
      this.fxGfx.fillStyle(fw.color, a);
      this.fxGfx.fillCircle(fw.x, fw.y, fw.size * a + 1);
    }
  }
}
