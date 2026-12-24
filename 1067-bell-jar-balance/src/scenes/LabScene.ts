import Phaser from 'phaser';
import type { ScaleVisualState } from '../types';
import { EXPERIMENTS } from '../data';

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
}

interface GasMote {
  angle: number;
  radiusX: number;
  heightFrac: number;
  speed: number;
  bonded: boolean;
  bondThreshold: number;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

export class LabScene extends Phaser.Scene {
  private bgImage?: Phaser.GameObjects.Image;
  private gfx?: Phaser.GameObjects.Graphics;
  private glowGfx?: Phaser.GameObjects.Graphics;
  private leftPanLabel?: Phaser.GameObjects.Text;
  private rightPanLabel?: Phaser.GameObjects.Text;
  private dialStatusText?: Phaser.GameObjects.Text;

  private visualState: ScaleVisualState = {
    experiment: EXPERIMENTS[0],
    step: 'place_jar',
    jarPlaced: false,
    jarSealed: false,
    isCombusting: false,
    combustionProgress: 0,
    combusted: false,
    leftMassMg: 0,
    rightMassMg: 0,
    weightsOnRightPan: [],
    isBalanced: false,
  };

  // Physics-damped balance beam state
  private beamAngle = 0; // radians, negative = left pan down, positive = right pan down
  private beamVelocity = 0;
  private idleTime = 0;
  private goldenGlowAlpha = 0;
  private jarDropAnim = 1; // 0 -> 1 drop-in animation
  private lensAlpha = 0;

  // Layout metrics
  private centerX = 640;
  private plinthY = 520;
  private unitScale = 1;
  private rightPanHitRect = new Phaser.Geom.Rectangle(0, 0, 120, 120);

  // Ambient & reaction particles
  private dustMotes: DustMote[] = [];
  private gasMotes: GasMote[] = [];
  private sparks: SparkParticle[] = [];

  private onRemoveWeightCallback?: () => void;
  private onResizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'LabScene' });
  }

  public setOnRemoveWeight(cb: () => void): void {
    this.onRemoveWeightCallback = cb;
  }

  public setVisualState(next: ScaleVisualState): void {
    const justPlacedJar = !this.visualState.jarPlaced && next.jarPlaced;
    const expChanged = this.visualState.experiment.id !== next.experiment.id;
    this.visualState = {
      ...next,
      weightsOnRightPan: [...next.weightsOnRightPan],
    };
    if (justPlacedJar) {
      this.jarDropAnim = 0;
    }
    if (expChanged) {
      this.initGasMotes();
    }
  }

  public preload(): void {
    if (!this.textures.exists('bg_lab')) {
      this.load.image('bg_lab', 'assets/bg_lab.png');
    }
  }

  public create(): void {
    this.beamAngle = 0;
    this.beamVelocity = 0;
    this.idleTime = 0;
    this.goldenGlowAlpha = 0;
    this.jarDropAnim = 1;
    this.lensAlpha = 0;
    this.sparks = [];

    this.bgImage = this.add.image(0, 0, 'bg_lab').setOrigin(0.5, 0.5).setDepth(0);
    this.gfx = this.add.graphics().setDepth(2);
    this.glowGfx = this.add.graphics().setDepth(3);

    const labelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '13px',
      color: '#f6edd9',
      backgroundColor: '#2d190fcc',
      padding: { x: 7, y: 3 },
      align: 'center',
    };

    this.leftPanLabel = this.add.text(0, 0, '', labelStyle).setOrigin(0.5, 0).setDepth(5);
    this.rightPanLabel = this.add.text(0, 0, '', labelStyle).setOrigin(0.5, 0).setDepth(5);
    this.dialStatusText = this.add
      .text(0, 0, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#f2cf66',
        backgroundColor: '#24130ad8',
        padding: { x: 7, y: 3 },
      })
      .setOrigin(0.5, 1)
      .setDepth(5);

    this.initDustMotes();
    this.initGasMotes();
    this.layoutScene(this.scale.width, this.scale.height);

    this.onResizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.onResizeHandler);

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (
        this.visualState.weightsOnRightPan.length > 0 &&
        this.rightPanHitRect.contains(pointer.x, pointer.y)
      ) {
        this.onRemoveWeightCallback?.();
      }
    });

    this.events.once('shutdown', () => {
      if (this.onResizeHandler) {
        this.scale.off('resize', this.onResizeHandler);
        this.onResizeHandler = undefined;
      }
    });
  }

  private initDustMotes(): void {
    this.dustMotes = [];
    for (let i = 0; i < 24; i++) {
      this.dustMotes.push({
        x: Math.random(),
        y: Math.random(),
        vx: 0.004 + Math.random() * 0.007,
        vy: -0.003 + Math.random() * 0.006,
        r: 1.4 + Math.random() * 2.2,
        alpha: 0.18 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  private initGasMotes(): void {
    this.gasMotes = [];
    for (let i = 0; i < 18; i++) {
      this.gasMotes.push({
        angle: (i / 18) * Math.PI * 2 + Math.random() * 0.5,
        radiusX: 10 + Math.random() * 34,
        heightFrac: 0.16 + Math.random() * 0.72,
        speed: 0.6 + Math.random() * 0.9,
        bonded: false,
        // ~65% of oxygen motes bond during combustion
        bondThreshold: i < 12 ? 0.15 + (i / 12) * 0.78 : 2.0,
      });
    }
  }

  private layoutScene(w: number, h: number): void {
    if (!this.bgImage) return;

    // Cover background cleanly while aligning workbench near bottom
    const texW = 2048;
    const texH = 1024;
    const coverScale = Math.max(w / texW, h / texH);
    this.bgImage.setPosition(w * 0.5, h * 0.5);
    this.bgImage.setScale(coverScale);

    const isCompactH = h < 480;
    const isPortrait = w < h;
    const topReserve = isCompactH ? 76 : isPortrait ? 196 : 114;
    const bottomReserve = isCompactH ? 96 : isPortrait ? 255 : 136;
    const usableH = Math.max(180, h - topReserve - bottomReserve);
    const usableW = Math.max(260, w - 24);

    // Canonical scale footprint: 520w x 345h
    const sW = usableW / 520;
    const sH = usableH / 345;
    this.unitScale = Phaser.Math.Clamp(Math.min(sW, sH), 0.48, 1.28);

    this.centerX = w * 0.5;
    // Place plinth base near the bottom of the usable play zone
    this.plinthY = topReserve + usableH * 0.94;
  }

  public stepSimulation(dtSec: number): void {
    const dt = Math.min(dtSec, 0.05);
    this.idleTime += dt;

    // Jar placement drop-in animation
    if (this.jarDropAnim < 1) {
      this.jarDropAnim = Math.min(1, this.jarDropAnim + dt * 3.4);
    }

    // Magnifying lens fade in/out
    const targetLens = this.visualState.isCombusting ? 1 : 0;
    this.lensAlpha = Phaser.Math.Linear(this.lensAlpha, targetLens, Math.min(1, dt * 6));

    // Target beam angle based on mass difference
    const diff = this.visualState.rightMassMg - this.visualState.leftMassMg;
    let targetAngle = 0;
    if (this.visualState.leftMassMg === 0 && this.visualState.rightMassMg === 0) {
      // Gentle living sway on title screen or empty scale
      targetAngle = Math.sin(this.idleTime * 1.15) * 0.045;
    } else {
      // Smooth non-linear sensitivity: even 1 mg gives a visible slight tilt, saturating at ±0.27 rad (~15.5 deg)
      const sign = Math.sign(diff);
      const absDiff = Math.abs(diff);
      const mag =
        absDiff === 0
          ? 0
          : Math.min(0.27, 0.018 + 0.252 * (1 - Math.exp(-absDiff / 650)));
      targetAngle = sign * mag;
    }

    // Spring-damper physics for realistic brass balance oscillation
    const stiffness = 24;
    const damping = 6.2;
    const accel = (targetAngle - this.beamAngle) * stiffness - this.beamVelocity * damping;
    this.beamVelocity += accel * dt;
    this.beamAngle += this.beamVelocity * dt;

    // Golden needle glow when precisely balanced
    const shouldGlow =
      this.visualState.isBalanced &&
      this.visualState.leftMassMg > 0 &&
      Math.abs(this.beamAngle) < 0.035;
    const targetGlow = shouldGlow ? 1 : 0;
    this.goldenGlowAlpha = Phaser.Math.Linear(this.goldenGlowAlpha, targetGlow, Math.min(1, dt * 5));

    // Spawn golden celebration sparkles around needle tip when glowing
    if (this.goldenGlowAlpha > 0.65 && Math.random() < dt * 11) {
      const s = this.unitScale;
      const tipX = this.centerX;
      const tipY = this.plinthY - 268 * s;
      this.sparks.push({
        x: tipX + (Math.random() - 0.5) * 26 * s,
        y: tipY + (Math.random() - 0.5) * 18 * s,
        vx: (Math.random() - 0.5) * 20 * s,
        vy: -(14 + Math.random() * 24) * s,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.45,
        color: 0xffe484,
        size: (2 + Math.random() * 2.2) * s,
      });
    }

    // Update ambient dust motes
    for (const m of this.dustMotes) {
      m.x += m.vx * dt;
      m.y += (m.vy + Math.sin(this.idleTime + m.phase) * 0.002) * dt;
      if (m.x > 1.05) m.x = -0.05;
      if (m.y < -0.05) m.y = 1.05;
      if (m.y > 1.05) m.y = -0.05;
    }

    // Update sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const p = this.sparks[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life >= p.maxLife) {
        this.sparks.splice(i, 1);
      }
    }

    this.renderScene();
  }

  public update(_time: number, delta: number): void {
    this.stepSimulation(delta / 1000);
  }

  private renderScene(): void {
    const g = this.gfx;
    const gg = this.glowGfx;
    if (!g || !gg) return;

    g.clear();
    gg.clear();

    const w = this.scale.width;
    const h = this.scale.height;
    const s = this.unitScale;
    const cx = this.centerX;
    const py = this.plinthY;

    // 1. Ambient sunlit dust motes
    for (const m of this.dustMotes) {
      const pulse = 0.6 + 0.4 * Math.sin(this.idleTime * 1.8 + m.phase);
      g.fillStyle(0xffefc2, m.alpha * pulse);
      g.fillCircle(m.x * w, m.y * h, m.r);
    }

    // 2. Soft workbench shadow under plinth
    g.fillStyle(0x160a04, 0.48);
    g.fillEllipse(cx, py + 6 * s, 260 * s, 26 * s);

    // 3. Mahogany & Brass Plinth Base
    this.drawPlinth(g, cx, py, s);

    // 4. Central Brass Column & Calibration Dial Arc
    const pivotY = py - 226 * s;
    this.drawColumnAndDial(g, gg, cx, py, pivotY, s);

    // 5. Pivoting Brass Balance Beam & Needle
    const halfBeam = 166 * s;
    const cosA = Math.cos(this.beamAngle);
    const sinA = Math.sin(this.beamAngle);
    const leftTipX = cx - halfBeam * cosA;
    const leftTipY = pivotY - halfBeam * sinA;
    const rightTipX = cx + halfBeam * cosA;
    const rightTipY = pivotY + halfBeam * sinA;

    this.drawBalanceBeamAndNeedle(g, gg, cx, pivotY, halfBeam, s);

    // 6. Left Pan (Sample + Translucent Glass Bell Jar)
    const chainLen = 118 * s;
    const leftPanY = leftTipY + chainLen;
    const rightPanY = rightTipY + chainLen;

    this.drawBrassPan(g, leftTipX, leftTipY, leftPanY, s);
    this.drawLeftPanContents(g, gg, leftTipX, leftPanY, s);

    // 7. Right Pan (Brass Counterweights)
    this.drawBrassPan(g, rightTipX, rightTipY, rightPanY, s);
    this.drawRightPanWeights(g, rightTipX, rightPanY, s);

    // Update clickable hit rect for right pan weight removal
    this.rightPanHitRect.setTo(
      rightTipX - 75 * s,
      rightPanY - 95 * s,
      150 * s,
      115 * s
    );

    // 8. Magnifying Lens & Golden Sunbeam during combustion
    if (this.lensAlpha > 0.02) {
      this.drawMagnifyingLens(g, gg, leftTipX, leftPanY, s);
    }

    // 9. Spark particles
    for (const p of this.sparks) {
      const a = 1 - p.life / p.maxLife;
      gg.fillStyle(p.color, a);
      gg.fillCircle(p.x, p.y, p.size * a);
    }

    // 10. Crisp floating pan labels & calibration status
    this.updateLabels(cx, pivotY, leftTipX, leftPanY, rightTipX, rightPanY, s);
  }

  private drawPlinth(g: Phaser.GameObjects.Graphics, cx: number, py: number, s: number): void {
    // Brass leveling feet
    g.fillStyle(0x9b6d1e, 1);
    g.fillRoundedRect(cx - 108 * s, py - 4 * s, 22 * s, 10 * s, 4 * s);
    g.fillRoundedRect(cx + 86 * s, py - 4 * s, 22 * s, 10 * s, 4 * s);

    // Lower mahogany tier
    g.fillStyle(0x4a2716, 1);
    g.fillRoundedRect(cx - 118 * s, py - 24 * s, 236 * s, 22 * s, 5 * s);
    g.lineStyle(2 * s, 0x261209, 1);
    g.strokeRoundedRect(cx - 118 * s, py - 24 * s, 236 * s, 22 * s, 5 * s);

    // Brass trim inlay
    g.fillStyle(0xd8a846, 1);
    g.fillRect(cx - 108 * s, py - 15 * s, 216 * s, 3 * s);

    // Upper stepped plinth
    g.fillStyle(0x5c321d, 1);
    g.fillRoundedRect(cx - 92 * s, py - 38 * s, 184 * s, 16 * s, 4 * s);
    g.lineStyle(1.8 * s, 0x261209, 1);
    g.strokeRoundedRect(cx - 92 * s, py - 38 * s, 184 * s, 16 * s, 4 * s);

    // Brass pedestal collar
    g.fillStyle(0xc99636, 1);
    g.fillRoundedRect(cx - 32 * s, py - 50 * s, 64 * s, 14 * s, 5 * s);
    g.fillStyle(0xf2d57c, 0.75);
    g.fillRect(cx - 24 * s, py - 47 * s, 12 * s, 8 * s);
    g.lineStyle(1.6 * s, 0x6b4710, 1);
    g.strokeRoundedRect(cx - 32 * s, py - 50 * s, 64 * s, 14 * s, 5 * s);
  }

  private drawColumnAndDial(
    g: Phaser.GameObjects.Graphics,
    gg: Phaser.GameObjects.Graphics,
    cx: number,
    py: number,
    pivotY: number,
    s: number
  ): void {
    // Tapered brass column
    g.fillStyle(0xb88427, 1);
    g.beginPath();
    g.moveTo(cx - 16 * s, py - 50 * s);
    g.lineTo(cx + 16 * s, py - 50 * s);
    g.lineTo(cx + 9 * s, pivotY + 10 * s);
    g.lineTo(cx - 9 * s, pivotY + 10 * s);
    g.closePath();
    g.fillPath();

    // Specular highlight strip on brass pillar
    g.fillStyle(0xf5dc88, 0.72);
    g.beginPath();
    g.moveTo(cx - 9 * s, py - 52 * s);
    g.lineTo(cx - 2 * s, py - 52 * s);
    g.lineTo(cx - 1 * s, pivotY + 12 * s);
    g.lineTo(cx - 5 * s, pivotY + 12 * s);
    g.closePath();
    g.fillPath();

    // Column outline
    g.lineStyle(1.6 * s, 0x5c3c0c, 1);
    g.beginPath();
    g.moveTo(cx - 16 * s, py - 50 * s);
    g.lineTo(cx - 9 * s, pivotY + 10 * s);
    g.moveTo(cx + 16 * s, py - 50 * s);
    g.lineTo(cx + 9 * s, pivotY + 10 * s);
    g.strokePath();

    // Decorative mid-column brass ring
    g.fillStyle(0xdca944, 1);
    g.fillRoundedRect(cx - 16 * s, py - 122 * s, 32 * s, 10 * s, 4 * s);
    g.lineStyle(1.4 * s, 0x5c3c0c, 1);
    g.strokeRoundedRect(cx - 16 * s, py - 122 * s, 32 * s, 10 * s, 4 * s);

    // Calibration Dial Arc above pivot
    const dialRadius = 56 * s;
    const dialStart = -Math.PI * 0.74;
    const dialEnd = -Math.PI * 0.26;

    // Ivory dial plate arc
    g.lineStyle(16 * s, 0xf3e8ce, 1);
    g.beginPath();
    g.arc(cx, pivotY, dialRadius, dialStart, dialEnd, false);
    g.strokePath();

    // Brass bezel border on dial
    g.lineStyle(2.5 * s, 0x7d5615, 1);
    g.beginPath();
    g.arc(cx, pivotY, dialRadius + 8 * s, dialStart - 0.03, dialEnd + 0.03, false);
    g.strokePath();
    g.beginPath();
    g.arc(cx, pivotY, dialRadius - 8 * s, dialStart - 0.03, dialEnd + 0.03, false);
    g.strokePath();

    // Graduation ticks
    for (let i = -6; i <= 6; i++) {
      const ang = -Math.PI * 0.5 + i * 0.11;
      const innerR = i === 0 ? dialRadius - 8 * s : dialRadius - 4 * s;
      const outerR = dialRadius + 7 * s;
      g.lineStyle(i === 0 ? 2.5 * s : 1.3 * s, i === 0 ? 0xb87e14 : 0x3b2416, 1);
      g.beginPath();
      g.moveTo(cx + Math.cos(ang) * innerR, pivotY + Math.sin(ang) * innerR);
      g.lineTo(cx + Math.cos(ang) * outerR, pivotY + Math.sin(ang) * outerR);
      g.strokePath();
    }

    // Golden halo at 0-mark when balanced
    if (this.goldenGlowAlpha > 0.03) {
      const pulse = 0.85 + 0.15 * Math.sin(this.idleTime * 6.5);
      const gx = cx;
      const gy = pivotY - dialRadius;
      gg.fillStyle(0xffde6a, 0.22 * this.goldenGlowAlpha * pulse);
      gg.fillCircle(gx, gy, 32 * s);
      gg.fillStyle(0xfff0a6, 0.35 * this.goldenGlowAlpha * pulse);
      gg.fillCircle(gx, gy, 18 * s);
    }

    // Fulcrum fork bracket
    g.fillStyle(0xc89534, 1);
    g.fillTriangle(
      cx - 14 * s,
      pivotY + 12 * s,
      cx + 14 * s,
      pivotY + 12 * s,
      cx,
      pivotY - 4 * s
    );
    g.lineStyle(1.6 * s, 0x5c3c0c, 1);
    g.strokeTriangle(
      cx - 14 * s,
      pivotY + 12 * s,
      cx + 14 * s,
      pivotY + 12 * s,
      cx,
      pivotY - 4 * s
    );
  }

  private drawBalanceBeamAndNeedle(
    g: Phaser.GameObjects.Graphics,
    gg: Phaser.GameObjects.Graphics,
    cx: number,
    pivotY: number,
    halfBeam: number,
    s: number
  ): void {
    const cosA = Math.cos(this.beamAngle);
    const sinA = Math.sin(this.beamAngle);
    const rot = (lx: number, ly: number): [number, number] => [
      cx + lx * cosA - ly * sinA,
      pivotY + lx * sinA + ly * cosA,
    ];

    // Tapered brass balance beam polygon
    const pts = [
      rot(-halfBeam, -4 * s),
      rot(-16 * s, -10 * s),
      rot(16 * s, -10 * s),
      rot(halfBeam, -4 * s),
      rot(halfBeam, 4 * s),
      rot(16 * s, 9 * s),
      rot(-16 * s, 9 * s),
      rot(-halfBeam, 4 * s),
    ];

    g.fillStyle(0xd5a23e, 1);
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.closePath();
    g.fillPath();

    // Top edge golden specular highlight
    const hl1 = rot(-halfBeam + 6 * s, -3 * s);
    const hl2 = rot(halfBeam - 6 * s, -3 * s);
    g.lineStyle(2.4 * s, 0xf8e396, 0.85);
    g.beginPath();
    g.moveTo(hl1[0], hl1[1]);
    g.lineTo(hl2[0], hl2[1]);
    g.strokePath();

    // Beam outline
    g.lineStyle(1.8 * s, 0x5c3c0c, 1);
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.closePath();
    g.strokePath();

    // End hook rings
    const [lx, ly] = rot(-halfBeam, 0);
    const [rx, ry] = rot(halfBeam, 0);
    g.fillStyle(0xf2cf66, 1);
    g.fillCircle(lx, ly, 5.5 * s);
    g.fillCircle(rx, ry, 5.5 * s);
    g.lineStyle(1.5 * s, 0x5c3c0c, 1);
    g.strokeCircle(lx, ly, 5.5 * s);
    g.strokeCircle(rx, ry, 5.5 * s);

    // Precision Indicator Needle pointing up from center of beam
    const needleLen = 62 * s;
    const nBaseL = rot(-4 * s, -6 * s);
    const nBaseR = rot(4 * s, -6 * s);
    const nTip = rot(0, -needleLen);

    // Golden glow along the needle when precisely balanced!
    if (this.goldenGlowAlpha > 0.03) {
      const pulse = 0.85 + 0.15 * Math.sin(this.idleTime * 7);
      gg.lineStyle(11 * s, 0xffd75e, 0.35 * this.goldenGlowAlpha * pulse);
      gg.beginPath();
      gg.moveTo(cx, pivotY - 6 * s);
      gg.lineTo(nTip[0], nTip[1]);
      gg.strokePath();

      gg.fillStyle(0xfff5be, 0.85 * this.goldenGlowAlpha * pulse);
      gg.fillCircle(nTip[0], nTip[1], 7 * s);
    }

    const needleColor = this.goldenGlowAlpha > 0.4 ? 0xffe478 : 0xdba742;
    g.fillStyle(needleColor, 1);
    g.fillTriangle(nBaseL[0], nBaseL[1], nBaseR[0], nBaseR[1], nTip[0], nTip[1]);
    g.lineStyle(1.3 * s, 0x5c3c0c, 1);
    g.strokeTriangle(nBaseL[0], nBaseL[1], nBaseR[0], nBaseR[1], nTip[0], nTip[1]);

    // Central brass pivot medallion
    g.fillStyle(0xf2cf66, 1);
    g.fillCircle(cx, pivotY, 8.5 * s);
    g.lineStyle(2 * s, 0x5c3c0c, 1);
    g.strokeCircle(cx, pivotY, 8.5 * s);
    g.fillStyle(0x5c3c0c, 1);
    g.fillCircle(cx, pivotY, 2.5 * s);
  }

  private drawBrassPan(
    g: Phaser.GameObjects.Graphics,
    hookX: number,
    hookY: number,
    panY: number,
    s: number
  ): void {
    const panHalfW = 58 * s;

    // 3 taut brass suspension chains
    g.lineStyle(1.8 * s, 0x9c6e1f, 0.92);
    g.beginPath();
    g.moveTo(hookX, hookY + 5 * s);
    g.lineTo(hookX - panHalfW + 6 * s, panY);
    g.moveTo(hookX, hookY + 5 * s);
    g.lineTo(hookX + panHalfW - 6 * s, panY);
    g.moveTo(hookX, hookY + 5 * s);
    g.lineTo(hookX, panY + 2 * s);
    g.strokePath();

    // Curved brass weighing dish
    g.fillStyle(0xc99636, 1);
    g.beginPath();
    g.moveTo(hookX - panHalfW, panY);
    g.lineTo(hookX + panHalfW, panY);
    g.lineTo(hookX + panHalfW * 0.72, panY + 13 * s);
    g.lineTo(hookX - panHalfW * 0.72, panY + 13 * s);
    g.closePath();
    g.fillPath();

    // Pan top rim highlight
    g.fillStyle(0xf4d87c, 1);
    g.fillRoundedRect(hookX - panHalfW - 3 * s, panY - 3 * s, (panHalfW + 3 * s) * 2, 6 * s, 3 * s);

    g.lineStyle(1.6 * s, 0x5c3c0c, 1);
    g.strokeRoundedRect(
      hookX - panHalfW - 3 * s,
      panY - 3 * s,
      (panHalfW + 3 * s) * 2,
      6 * s,
      3 * s
    );
  }

  private drawLeftPanContents(
    g: Phaser.GameObjects.Graphics,
    gg: Phaser.GameObjects.Graphics,
    panX: number,
    panY: number,
    s: number
  ): void {
    const st = this.visualState;
    if (!st.jarPlaced) return;

    const dropOffset = (1 - Phaser.Math.Easing.Back.Out(this.jarDropAnim)) * 42 * s;
    const baseY = panY - 3 * s - dropOffset;

    // 1. Porcelain crucible dish holding the sample
    g.fillStyle(0xefe8d8, 1);
    g.beginPath();
    g.moveTo(panX - 28 * s, baseY - 12 * s);
    g.lineTo(panX + 28 * s, baseY - 12 * s);
    g.lineTo(panX + 20 * s, baseY);
    g.lineTo(panX - 20 * s, baseY);
    g.closePath();
    g.fillPath();
    g.lineStyle(1.4 * s, 0x8f7e66, 1);
    g.strokePath();

    // 2. Metal -> Oxide sample inside crucible
    const prog = st.combusted ? 1 : st.combustionProgress;
    const cMetal = Phaser.Display.Color.IntegerToColor(st.experiment.metalColor);
    const cOxide = Phaser.Display.Color.IntegerToColor(st.experiment.oxideColor);
    const blended = Phaser.Display.Color.Interpolate.ColorWithColor(
      cMetal,
      cOxide,
      100,
      Math.round(prog * 100)
    );
    const sampleColor = Phaser.Display.Color.GetColor(blended.r, blended.g, blended.b);

    const hMetal = Phaser.Display.Color.IntegerToColor(st.experiment.metalHighlight);
    const hOxide = Phaser.Display.Color.IntegerToColor(st.experiment.oxideHighlight);
    const blendedH = Phaser.Display.Color.Interpolate.ColorWithColor(
      hMetal,
      hOxide,
      100,
      Math.round(prog * 100)
    );
    const hiColor = Phaser.Display.Color.GetColor(blendedH.r, blendedH.g, blendedH.b);

    // Draw sample mound (grows slightly taller as it oxidizes into powder)
    const moundGrow = 1 + prog * 0.35;
    g.fillStyle(sampleColor, 1);
    if (st.experiment.metalShape === 'droplets' && prog < 0.7) {
      g.fillEllipse(panX, baseY - 11 * s, 32 * s, 9 * s * moundGrow);
      g.fillStyle(hiColor, 0.85);
      g.fillEllipse(panX - 6 * s, baseY - 13 * s, 10 * s, 3.5 * s);
    } else {
      g.fillEllipse(panX, baseY - 11 * s, 34 * s, 13 * s * moundGrow);
      g.fillCircle(panX - 10 * s, baseY - 13 * s, 6 * s * moundGrow);
      g.fillCircle(panX + 9 * s, baseY - 13 * s, 5.5 * s * moundGrow);
      g.fillStyle(hiColor, 0.7);
      g.fillCircle(panX - 4 * s, baseY - 16 * s, 4 * s);
    }

    // Combustion glow & trapped smoke inside dish
    if (st.isCombusting) {
      const flicker = 0.75 + 0.25 * Math.sin(this.idleTime * 28);
      gg.fillStyle(st.experiment.flameColor, 0.55 * flicker);
      gg.fillCircle(panX, baseY - 16 * s, 22 * s * flicker);
      gg.fillStyle(0xfff4c2, 0.7 * flicker);
      gg.fillCircle(panX, baseY - 15 * s, 10 * s * flicker);

      // Rising ember sparks trapped inside bell jar
      if (Math.random() < 0.4) {
        this.sparks.push({
          x: panX + (Math.random() - 0.5) * 20 * s,
          y: baseY - 16 * s,
          vx: (Math.random() - 0.5) * 18 * s,
          vy: -(22 + Math.random() * 26) * s,
          life: 0,
          maxLife: 0.45,
          color: st.experiment.flameColor,
          size: 2.5 * s,
        });
      }
    }

    // 3. Translucent Glass Bell Jar (when sealed)
    if (st.jarSealed) {
      const jarW = 41 * s;
      const jarH = 86 * s;

      // Drifting oxygen gas molecules inside jar
      for (const gm of this.gasMotes) {
        const isConsumed = prog >= gm.bondThreshold;
        if (isConsumed) continue;

        let mx = panX + Math.sin(this.idleTime * gm.speed + gm.angle) * gm.radiusX * s;
        let my =
          baseY -
          16 * s -
          gm.heightFrac * (jarH - 28 * s) +
          Math.cos(this.idleTime * gm.speed * 0.8 + gm.angle) * 5 * s;

        // Swirl toward dish right before bonding during combustion
        if (st.isCombusting && gm.bondThreshold <= 1.0) {
          const pull = Phaser.Math.Clamp((prog - (gm.bondThreshold - 0.22)) / 0.22, 0, 1);
          mx = Phaser.Math.Linear(mx, panX, pull);
          my = Phaser.Math.Linear(my, baseY - 14 * s, pull);
        }

        gg.fillStyle(0x8be2ff, 0.65);
        gg.fillCircle(mx, my, 2.6 * s);
      }

      // Faint trapped vapor cloud during/after phosphorus or tin combustion
      if (st.isCombusting || (st.combusted && st.experiment.id === 'phosphorus')) {
        const hazeAlpha = st.isCombusting ? 0.22 * prog : 0.14;
        g.fillStyle(0xf5f2e6, hazeAlpha);
        g.fillEllipse(panX, baseY - jarH * 0.52, jarW * 1.45, jarH * 0.62);
      }

      // Translucent glass dome fill
      g.fillStyle(0xc8ebf2, 0.2);
      g.beginPath();
      g.moveTo(panX - jarW, baseY - 3 * s);
      g.lineTo(panX - jarW, baseY - jarH * 0.55);
      g.arc(panX, baseY - jarH * 0.55, jarW, Math.PI, 0, false);
      g.lineTo(panX + jarW, baseY - 3 * s);
      g.closePath();
      g.fillPath();

      // Glass outer outline
      g.lineStyle(2.4 * s, 0xdff6fa, 0.82);
      g.beginPath();
      g.moveTo(panX - jarW, baseY - 3 * s);
      g.lineTo(panX - jarW, baseY - jarH * 0.55);
      g.arc(panX, baseY - jarH * 0.55, jarW, Math.PI, 0, false);
      g.lineTo(panX + jarW, baseY - 3 * s);
      g.strokePath();

      // Curved glass specular highlight on left shoulder
      g.lineStyle(3.2 * s, 0xffffff, 0.55);
      g.beginPath();
      g.arc(panX, baseY - jarH * 0.55, jarW - 7 * s, Math.PI * 1.12, Math.PI * 1.38, false);
      g.strokePath();

      // Subtle vertical rim reflection
      g.lineStyle(2 * s, 0xffffff, 0.35);
      g.beginPath();
      g.moveTo(panX - jarW + 7 * s, baseY - jarH * 0.48);
      g.lineTo(panX - jarW + 7 * s, baseY - 12 * s);
      g.strokePath();

      // Wax-red airtight base gasket ring
      g.fillStyle(0x9d3428, 0.92);
      g.fillRoundedRect(panX - jarW - 3 * s, baseY - 6 * s, (jarW + 3 * s) * 2, 7 * s, 3 * s);

      // Brass stopcock finial at apex of bell jar
      const topY = baseY - jarH * 0.55 - jarW;
      g.fillStyle(0xc99636, 1);
      g.fillRoundedRect(panX - 8 * s, topY - 10 * s, 16 * s, 12 * s, 3 * s);
      g.fillCircle(panX, topY - 13 * s, 6 * s);
      g.lineStyle(1.4 * s, 0x5c3c0c, 1);
      g.strokeRoundedRect(panX - 8 * s, topY - 10 * s, 16 * s, 12 * s, 3 * s);
    }
  }

  private drawRightPanWeights(
    g: Phaser.GameObjects.Graphics,
    panX: number,
    panY: number,
    s: number
  ): void {
    const weights = this.visualState.weightsOnRightPan;
    if (weights.length === 0) return;

    // Sort descending visually so larger brass weights sit at the bottom
    const sorted = [...weights].sort((a, b) => b - a);
    const baseY = panY - 3 * s;

    // Arrange neatly in up to 3 columns on the pan
    const cols = [-26 * s, 0, 26 * s];
    const colHeights = [0, 0, 0];

    sorted.forEach((mg, idx) => {
      const col = idx % 3;
      const wx = panX + cols[col];
      const wW = mg >= 1000 ? 22 * s : mg >= 100 ? 18 * s : 14 * s;
      const wH = mg >= 1000 ? 20 * s : mg >= 100 ? 15 * s : 11 * s;
      const wy = baseY - colHeights[col] - wH;
      colHeights[col] += wH + 2 * s;

      // Brass cylinder body
      g.fillStyle(0xd4a13c, 1);
      g.fillRoundedRect(wx - wW * 0.5, wy, wW, wH, 2.5 * s);

      // Highlight strip
      g.fillStyle(0xf8e296, 0.72);
      g.fillRect(wx - wW * 0.34, wy + 2 * s, wW * 0.24, wH - 4 * s);

      // Small lifting knob on top
      g.fillStyle(0xe8bd5b, 1);
      g.fillCircle(wx, wy - 2.5 * s, 3 * s);

      g.lineStyle(1.2 * s, 0x5c3c0c, 1);
      g.strokeRoundedRect(wx - wW * 0.5, wy, wW, wH, 2.5 * s);
    });
  }

  private drawMagnifyingLens(
    g: Phaser.GameObjects.Graphics,
    gg: Phaser.GameObjects.Graphics,
    panX: number,
    panY: number,
    s: number
  ): void {
    const a = this.lensAlpha;
    const lensX = panX - 74 * s;
    const lensY = panY - 96 * s;

    // Focused golden sunbeam cone onto sample dish
    gg.fillStyle(0xffe178, 0.26 * a);
    gg.fillTriangle(
      lensX + 10 * s,
      lensY - 12 * s,
      lensX - 10 * s,
      lensY + 12 * s,
      panX,
      panY - 16 * s
    );
    gg.fillStyle(0xfff6c8, 0.42 * a);
    gg.fillTriangle(
      lensX + 4 * s,
      lensY - 5 * s,
      lensX - 4 * s,
      lensY + 5 * s,
      panX,
      panY - 16 * s
    );

    // Wooden handle
    g.lineStyle(7 * s, 0x4f2a16, a);
    g.beginPath();
    g.moveTo(lensX - 18 * s, lensY - 14 * s);
    g.lineTo(lensX - 44 * s, lensY - 34 * s);
    g.strokePath();

    // Glass lens disc
    g.fillStyle(0xd9f5ff, 0.45 * a);
    g.fillCircle(lensX, lensY, 20 * s);

    // Brass rim
    g.lineStyle(4 * s, 0xd8a642, a);
    g.strokeCircle(lensX, lensY, 20 * s);
  }

  private updateLabels(
    cx: number,
    pivotY: number,
    leftX: number,
    leftPanY: number,
    rightX: number,
    rightPanY: number,
    s: number
  ): void {
    if (!this.leftPanLabel || !this.rightPanLabel || !this.dialStatusText) return;

    const st = this.visualState;
    const showLabels = st.jarPlaced;

    this.leftPanLabel.setVisible(showLabels);
    this.rightPanLabel.setVisible(showLabels);
    this.dialStatusText.setVisible(showLabels);

    if (!showLabels) return;

    const leftTitle = st.jarSealed
      ? st.combusted
        ? `${st.experiment.modernProduct} + Sealed Jar`
        : `${st.experiment.metalName} + Sealed Jar`
      : `${st.experiment.modernProduct} (Unsealed)`;

    const w = this.scale.width;
    this.leftPanLabel.setText(leftTitle);
    const leftHalf = this.leftPanLabel.width * 0.5 + 8;
    this.leftPanLabel.setPosition(
      Phaser.Math.Clamp(leftX, leftHalf, w - leftHalf),
      leftPanY + 18 * s
    );

    this.rightPanLabel.setText(`Weights: ${st.rightMassMg.toLocaleString()} mg`);
    const rightHalf = this.rightPanLabel.width * 0.5 + 8;
    this.rightPanLabel.setPosition(
      Phaser.Math.Clamp(rightX, rightHalf, w - rightHalf),
      rightPanY + 18 * s
    );

    if (st.isBalanced && st.leftMassMg > 0) {
      this.dialStatusText.setText('CALIBRATED • 0 mg');
      this.dialStatusText.setColor('#ffe57f');
    } else {
      const diff = st.rightMassMg - st.leftMassMg;
      const sign = diff > 0 ? '+' : '';
      this.dialStatusText.setText(`OFFSET: ${sign}${diff.toLocaleString()} mg`);
      this.dialStatusText.setColor('#f6edd9');
    }
    this.dialStatusText.setPosition(cx, pivotY - 72 * s);
  }
}
