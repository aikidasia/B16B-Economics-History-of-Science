import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { sampleOscilloscope, TIER_COUNT } from '../systems/acoustics';
import type { AcousticParams, AcousticResult } from '../types';

interface WaveArc {
  age: number;
  maxAge: number;
  good: boolean;
  dissonance: number;
  clarityPct: number;
}

interface ApplauseSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  radius: number;
}

interface TierGeometry {
  x: number;
  y: number;
  w: number;
  h: number;
}

export class AmphitheaterScene extends Phaser.Scene {
  public readonly eventsBus = new EventEmitter();

  private bg!: Phaser.GameObjects.Image;
  private skeneColumn!: Phaser.GameObjects.Image;
  private chorusSprite!: Phaser.GameObjects.Image;
  private protagonistSprite!: Phaser.GameObjects.Image;
  private activeMaskBadge!: Phaser.GameObjects.Sprite;

  private stageGfx!: Phaser.GameObjects.Graphics;
  private tiersGfx!: Phaser.GameObjects.Graphics;
  private crowdGfx!: Phaser.GameObjects.Graphics;
  private waveGfx!: Phaser.GameObjects.Graphics;
  private scopeGfx!: Phaser.GameObjects.Graphics;

  private blueprintLabel!: Phaser.GameObjects.Text;
  private scopeTitleText!: Phaser.GameObjects.Text;
  private scopeMetricsText!: Phaser.GameObjects.Text;
  private speechBubbleText!: Phaser.GameObjects.Text;
  private speechBubbleBg!: Phaser.GameObjects.Graphics;

  private firstRowHitZone!: Phaser.GameObjects.Zone;

  private params: AcousticParams = { slopeDeg: 18, stepHeightCm: 26, rowSpacingCm: 62 };
  private firstRowPlaced = false;
  private lastResult: AcousticResult | null = null;
  private activeMaskIndex = 0;

  private simTime = 0;
  private waveArcs: WaveArc[] = [];
  private sparks: ApplauseSpark[] = [];
  private pulseEnergy = 0.2;
  private speechTimer = 0;
  private celebrationTimer = 0;
  private tierGeoms: TierGeometry[] = [];
  private stageOriginX = 240;
  private stageOriginY = 460;
  private speechOriginX = 285;
  private speechOriginY = 390;

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'AmphitheaterScene' });
  }

  public preload(): void {
    this.load.image('epidaurus_sky', 'assets/backgrounds/epidaurus_sky.png');
    this.load.image('protagonist', 'assets/sprites/protagonist.png');
    this.load.image('chorus', 'assets/sprites/chorus.png');
    this.load.image('skene_column', 'assets/sprites/skene_column.png');
    this.load.spritesheet('masks_sheet', 'assets/sprites/masks_sheet_4x1.png', {
      frameWidth: 512,
      frameHeight: 512
    });
  }

  public create(): void {
    // Reset per-run fields safely on singleton scene reuse
    this.simTime = 0;
    this.waveArcs = [];
    this.sparks = [];
    this.pulseEnergy = 0.22;
    this.speechTimer = 0;
    this.celebrationTimer = 0;

    // Full-bleed sunlit Epidaurus background
    this.bg = this.add.image(0, 0, 'epidaurus_sky').setOrigin(0.5, 0.5).setDepth(0);

    // Architectural stage floor & orchestra graphics
    this.stageGfx = this.add.graphics().setDepth(4);

    // Classical skene portico column & actors
    this.skeneColumn = this.add.image(0, 0, 'skene_column').setOrigin(0.5, 1).setDepth(6);
    this.chorusSprite = this.add.image(0, 0, 'chorus').setOrigin(0.5, 1).setDepth(7);
    this.protagonistSprite = this.add.image(0, 0, 'protagonist').setOrigin(0.5, 1).setDepth(8);

    // Floating active mask emblem above protagonist
    this.activeMaskBadge = this.add
      .sprite(0, 0, 'masks_sheet', this.activeMaskIndex)
      .setOrigin(0.5, 0.5)
      .setDepth(11);

    // Stepped limestone amphitheater & spectators
    this.tiersGfx = this.add.graphics().setDepth(9);
    this.crowdGfx = this.add.graphics().setDepth(10);

    // Animated sound wave ribbons & red dissonance spikes
    this.waveGfx = this.add.graphics().setDepth(15);

    // Diegetic speech caption over stage
    this.speechBubbleBg = this.add.graphics().setDepth(18);
    this.speechBubbleText = this.add
      .text(0, 0, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#242936',
        align: 'center',
        wordWrap: { width: 280 }
      })
      .setOrigin(0.5, 0.5)
      .setDepth(19)
      .setVisible(false);

    // Tutorial blueprint prompt on the hillside
    this.blueprintLabel = this.add
      .text(0, 0, 'Tap to Place First Limestone Row', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '17px',
        color: '#fff8e2',
        backgroundColor: '#1b465e',
        padding: { left: 12, right: 12, top: 7, bottom: 7 }
      })
      .setOrigin(0.5, 0.5)
      .setDepth(20);

    // Interactive hit zone for placing the first limestone row directly on the canvas
    this.firstRowHitZone = this.add
      .zone(0, 0, 260, 140)
      .setOrigin(0.5, 0.5)
      .setInteractive({ useHandCursor: true })
      .setDepth(21);

    this.firstRowHitZone.on('pointerdown', () => {
      if (!this.firstRowPlaced) {
        this.eventsBus.emit('request-place-first-row');
      }
    });

    // Live Wave Oscilloscope panel (drawn cleanly in upper right sky)
    this.scopeGfx = this.add.graphics().setDepth(16);
    this.scopeTitleText = this.add
      .text(0, 0, 'ACOUSTIC WAVE OSCILLOSCOPE', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '12px',
        color: '#f4d382'
      })
      .setOrigin(0, 0)
      .setDepth(17);

    this.scopeMetricsText = this.add
      .text(0, 0, 'Rumble Filter: --%   •   Voice Lift: --%', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '11px',
        color: '#dcebf2'
      })
      .setOrigin(0, 0)
      .setDepth(17);

    this.layoutScene(this.scale.width, this.scale.height);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
    });

    this.eventsBus.emit('scene-ready');
  }

  private showBlueprintPrompt = false;

  public setAcousticState(
    params: AcousticParams,
    firstRowPlaced: boolean,
    result: AcousticResult | null,
    maskIndex: number,
    showBlueprintPrompt = true
  ): void {
    this.params = { ...params };
    this.firstRowPlaced = firstRowPlaced;
    this.lastResult = result;
    this.activeMaskIndex = maskIndex;
    this.showBlueprintPrompt = showBlueprintPrompt;
    if (this.activeMaskBadge) {
      this.activeMaskBadge.setFrame(maskIndex);
    }
    if (this.scale && this.stageGfx) {
      this.rebuildGeometry(this.scale.width, this.scale.height);
    }
  }

  public triggerSoundWave(result: AcousticResult, spokenLine?: string): void {
    this.lastResult = result;
    this.pulseEnergy = 1.0;

    // Emit 3 staggered acoustic wave fronts
    for (let i = 0; i < 3; i++) {
      this.waveArcs.push({
        age: -i * 0.18,
        maxAge: 1.55,
        good: result.isSuccess,
        dissonance: result.echoDissonance,
        clarityPct: result.clarityPct
      });
    }

    if (spokenLine && this.speechBubbleText) {
      this.speechBubbleText.setText(spokenLine).setVisible(true);
      this.speechTimer = 3.6;
    }

    if (result.isSuccess) {
      this.celebrationTimer = 2.4;
      this.spawnApplauseSparks();
    }
  }

  public stepSimulation(seconds: number): void {
    if (!this.scale || !this.stageGfx) return;
    const dt = Math.min(Math.max(seconds, 0), 0.1);
    const steps = Math.max(1, Math.ceil(seconds / 0.016));
    const stepDt = seconds / steps;
    for (let i = 0; i < steps; i++) {
      this.advance(stepDt || dt);
    }
    this.renderDynamicFrame();
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.advance(dt);
    this.renderDynamicFrame();
  }

  private advance(dt: number): void {
    this.simTime += dt;
    this.pulseEnergy = Math.max(0.22, this.pulseEnergy - dt * 0.42);

    if (this.speechTimer > 0) {
      this.speechTimer = Math.max(0, this.speechTimer - dt);
      if (this.speechTimer === 0 && this.speechBubbleText) {
        this.speechBubbleText.setVisible(false);
        this.speechBubbleBg.clear();
      }
    }

    if (this.celebrationTimer > 0) {
      this.celebrationTimer = Math.max(0, this.celebrationTimer - dt);
    }

    // Update propagating sound wave arcs
    for (let i = this.waveArcs.length - 1; i >= 0; i--) {
      this.waveArcs[i].age += dt;
      if (this.waveArcs[i].age >= this.waveArcs[i].maxAge) {
        this.waveArcs.splice(i, 1);
      }
    }

    // Update golden applause sparkles
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 24 * dt;
      if (s.life >= s.maxLife) {
        this.sparks.splice(i, 1);
      }
    }
  }

  private spawnApplauseSparks(): void {
    const colors = [0xf6cf65, 0x4fd1b5, 0xfff5d6, 0xe89b3c];
    for (const tier of this.tierGeoms) {
      for (let k = 0; k < 4; k++) {
        this.sparks.push({
          x: tier.x + tier.w * (0.2 + Math.random() * 0.6),
          y: tier.y - 10 - Math.random() * 14,
          vx: (Math.random() - 0.5) * 46,
          vy: -36 - Math.random() * 58,
          life: 0,
          maxLife: 0.9 + Math.random() * 0.9,
          color: colors[Math.floor(Math.random() * colors.length)],
          radius: 2.5 + Math.random() * 2.8
        });
      }
    }
  }

  private layoutScene(width: number, height: number): void {
    if (!this.bg) return;

    // Cover viewport cleanly with sunlit Epidaurus background
    const bgScale = Math.max(width / 2048, height / 1024);
    this.bg.setPosition(width * 0.5, height * 0.5).setScale(bgScale);

    // Reserve clean bottom space for HTML acoustic deck so stage & tiers sit clearly above it
    const isPhonePortrait = width < 600 && height > width;
    const deckReserve = isPhonePortrait ? Math.min(235, height * 0.31) : Math.min(138, height * 0.22);
    const groundY = height - deckReserve - 16;

    const unitScale = Phaser.Math.Clamp(Math.min(width / 1280, height / 720), 0.52, 1.15);

    this.stageOriginX = Math.max(54, width * 0.08);
    this.stageOriginY = groundY;

    // Position skene column, chorus, and protagonist on the orchestra stage (left side)
    const colX = this.stageOriginX + 18 * unitScale;
    this.skeneColumn.setPosition(colX, groundY).setScale(0.54 * unitScale);

    const chorusX = this.stageOriginX + 96 * unitScale;
    this.chorusSprite.setPosition(chorusX, groundY).setScale(0.37 * unitScale);

    const protagX = this.stageOriginX + 206 * unitScale;
    this.protagonistSprite.setPosition(protagX, groundY).setScale(0.41 * unitScale);

    this.speechOriginX = protagX + 22 * unitScale;
    this.speechOriginY = groundY - 146 * unitScale;

    this.activeMaskBadge
      .setPosition(protagX - 2 * unitScale, groundY - 216 * unitScale)
      .setScale(0.105 * unitScale);

    this.rebuildGeometry(width, height);
  }

  private rebuildGeometry(width: number, height: number): void {
    if (!this.stageGfx) return;

    const isPhonePortrait = width < 600 && height > width;
    const deckReserve = isPhonePortrait ? Math.min(235, height * 0.31) : Math.min(138, height * 0.22);
    const groundY = height - deckReserve - 16;
    const unitScale = Phaser.Math.Clamp(Math.min(width / 1280, height / 720), 0.52, 1.15);

    // Draw sunlit marble orchestra stage platform on the left
    this.stageGfx.clear();
    const stageLeft = Math.max(12, this.stageOriginX - 42 * unitScale);
    const stageRight = this.stageOriginX + 292 * unitScale;
    const stageW = stageRight - stageLeft;

    // Ground shadow + warm travertine foundation
    this.stageGfx.fillStyle(0x8c7350, 0.45);
    this.stageGfx.fillRect(0, groundY, width, height - groundY);

    // Marble orchestra floor
    this.stageGfx.fillStyle(0xf5ebd5, 1);
    this.stageGfx.fillRoundedRect(stageLeft, groundY - 4, stageW, 24, 6);
    this.stageGfx.lineStyle(2, 0xc59543, 0.9);
    this.stageGfx.strokeRoundedRect(stageLeft, groundY - 4, stageW, 24, 6);

    // Decorative terracotta & bronze orchestra rim
    this.stageGfx.fillStyle(0xb84a2d, 0.9);
    this.stageGfx.fillRect(stageLeft + 10, groundY + 11, stageW - 20, 4);

    // Compute 12 limestone stepped tiers rising to the right
    this.tierGeoms = [];
    const tiersStartX = stageRight + 18 * unitScale;
    const availableW = Math.max(150, width - tiersStartX - 18);
    const maxRiseH = Math.max(110, groundY - (isPhonePortrait ? 210 : 148));

    const spacingFactor = (this.params.rowSpacingCm - 58) / (106 - 58); // 0..1
    const baseStepW = (availableW / TIER_COUNT) * (0.86 + 0.18 * spacingFactor);
    const slopeRad = Phaser.Math.DegToRad(this.params.slopeDeg);
    const heightScale = this.params.stepHeightCm / 38;

    let curX = tiersStartX;
    let curY = groundY;

    for (let i = 0; i < TIER_COUNT; i++) {
      const stepW = Math.min(baseStepW, (width - 14 - curX) / Math.max(1, TIER_COUNT - i));
      const rawRise = Math.tan(slopeRad) * stepW * (0.72 + 0.28 * heightScale);
      const stepH = Phaser.Math.Clamp(rawRise, 7, maxRiseH / TIER_COUNT + 9);
      curY -= stepH;

      this.tierGeoms.push({
        x: curX,
        y: curY,
        w: Math.max(14, stepW),
        h: stepH
      });
      curX += stepW;
    }

    // Position tutorial hit zone & blueprint label on first limestone tier area
    const firstTier = this.tierGeoms[0];
    if (firstTier) {
      const zoneX = firstTier.x + Math.min(120, availableW * 0.32);
      const zoneY = groundY - 42;
      this.firstRowHitZone.setPosition(zoneX, zoneY).setSize(Math.max(180, availableW * 0.65), 140);
      this.firstRowHitZone.setVisible(!this.firstRowPlaced);
      this.blueprintLabel.setPosition(zoneX, zoneY - 36).setVisible(!this.firstRowPlaced);
    }

    this.drawLimestoneTiers(groundY);
  }

  private drawLimestoneTiers(groundY: number): void {
    this.tiersGfx.clear();

    if (!this.firstRowPlaced) {
      // Glowing blueprint outline for Tutorial Step 1
      const first = this.tierGeoms[0];
      if (!first) return;
      const pulse = 0.55 + 0.35 * Math.sin(this.simTime * 5);
      this.tiersGfx.lineStyle(3, 0xf6cf65, pulse);
      this.tiersGfx.fillStyle(0xf6cf65, 0.16 * pulse);
      for (let i = 0; i < 4; i++) {
        const t = this.tierGeoms[i];
        this.tiersGfx.fillRect(t.x, t.y, t.w + 2, groundY - t.y);
        this.tiersGfx.strokeRect(t.x, t.y, t.w + 2, groundY - t.y);
      }
      return;
    }

    // Solid sunlit limestone amphitheater foundation & stepped tiers
    for (let i = 0; i < this.tierGeoms.length; i++) {
      const t = this.tierGeoms[i];
      const hears = this.lastResult ? this.lastResult.tierHearing[i] : true;

      // Riser body (warm travertine limestone)
      this.tiersGfx.fillStyle(i % 2 === 0 ? 0xe7d9be : 0xdfd0b2, 1);
      this.tiersGfx.fillRect(t.x, t.y, t.w + 1, groundY - t.y + 18);

      // Sunlit limestone top tread
      this.tiersGfx.fillStyle(hears ? 0xfaf3e3 : 0xdccbb0, 1);
      this.tiersGfx.fillRect(t.x, t.y, t.w + 1, 5);

      // Corrugated acoustic notch under each lip (Epidaurus sound-trap detail!)
      this.tiersGfx.fillStyle(0x9a8460, 0.65);
      this.tiersGfx.fillRect(t.x, t.y + 5, 4, Math.max(4, t.h * 0.55));

      // Crisp architectural linework
      this.tiersGfx.lineStyle(1.4, 0x8f7a58, 0.8);
      this.tiersGfx.strokeRect(t.x, t.y, t.w + 1, Math.max(6, t.h));
    }
  }

  private renderDynamicFrame(): void {
    const width = this.scale.width;
    const height = this.scale.height;
    const isPhonePortrait = width < 600 && height > width;
    const deckReserve = isPhonePortrait ? Math.min(235, height * 0.31) : Math.min(138, height * 0.22);
    const groundY = height - deckReserve - 16;

    // Gentle living theatrical motion on actors and floating mask
    if (this.protagonistSprite) {
      this.protagonistSprite.y = groundY + Math.sin(this.simTime * 2.2) * 1.5;
    }
    if (this.activeMaskBadge) {
      const baseMaskY = this.speechOriginY - 70;
      this.activeMaskBadge.y = baseMaskY + Math.sin(this.simTime * 2.8) * 4;
    }

    if (!this.firstRowPlaced) {
      this.drawLimestoneTiers(groundY);
    }

    this.drawSpectators();
    this.drawSoundWaves(width, groundY);
    this.drawOscilloscope(width, height);
    this.drawSpeechBubble();
  }

  private drawSpectators(): void {
    this.crowdGfx.clear();
    if (!this.firstRowPlaced) return;

    const tunicColors = [0x2b6d8a, 0xb85838, 0xc7923a, 0x4f7852, 0x8d5b7a, 0xd8c7a3];

    for (let i = 0; i < this.tierGeoms.length; i++) {
      const t = this.tierGeoms[i];
      const hears = this.lastResult ? this.lastResult.tierHearing[i] : false;
      const cheering = this.celebrationTimer > 0 && hears;
      const peopleOnTier = Math.max(2, Math.floor(t.w / 14));

      for (let p = 0; p < peopleOnTier; p++) {
        const px = t.x + ((p + 0.5) / peopleOnTier) * t.w;
        const bob = cheering ? Math.abs(Math.sin(this.simTime * 11 + i + p)) * 5 : 0;
        const py = t.y - bob;

        const color = tunicColors[(i * 5 + p * 3) % tunicColors.length];
        const alpha = hears || !this.lastResult ? 0.96 : 0.45;

        // Seated body
        this.crowdGfx.fillStyle(color, alpha);
        this.crowdGfx.fillRoundedRect(px - 4, py - 12, 8, 12, 3);

        // Head
        this.crowdGfx.fillStyle(0xf2d7b6, alpha);
        this.crowdGfx.fillCircle(px, py - 15.5, 3.6);

        // Raised cheering arms on success
        if (cheering) {
          this.crowdGfx.lineStyle(1.8, 0xf2d7b6, 0.95);
          this.crowdGfx.beginPath();
          this.crowdGfx.moveTo(px - 3, py - 9);
          this.crowdGfx.lineTo(px - 7, py - 18);
          this.crowdGfx.moveTo(px + 3, py - 9);
          this.crowdGfx.lineTo(px + 7, py - 18);
          this.crowdGfx.strokePath();
        }
      }
    }
  }

  private drawSoundWaves(width: number, groundY: number): void {
    this.waveGfx.clear();

    const startX = this.speechOriginX;
    const startY = this.speechOriginY;
    const lastTier = this.tierGeoms[this.tierGeoms.length - 1];
    const targetX = lastTier ? lastTier.x + lastTier.w * 0.7 : width * 0.9;
    const targetY = lastTier ? lastTier.y - 14 : groundY - 180;

    // Subtle idle ambient acoustic shimmer on title/playing screen
    const idleR = 24 + ((this.simTime * 28) % 68);
    const idleA = Math.max(0, 0.24 * (1 - idleR / 92));
    this.waveGfx.lineStyle(2, 0xf4d382, idleA);
    this.waveGfx.beginPath();
    this.waveGfx.arc(startX, startY, idleR, -0.85, 0.45);
    this.waveGfx.strokePath();

    // Active propagating waves from Test Whisper / Stage Scene
    for (const wave of this.waveArcs) {
      if (wave.age < 0) continue;
      const progress = Phaser.Math.Clamp(wave.age / wave.maxAge, 0, 1);
      const fade = 1 - progress * 0.85;

      if (wave.good) {
        // Smooth golden & Aegean teal vocal waves reaching all 14,000 seats
        const maxDist = Phaser.Math.Distance.Between(startX, startY, targetX, targetY);
        const radius = 26 + progress * maxDist * 1.04;

        this.waveGfx.lineStyle(4.5, 0xf7d065, 0.85 * fade);
        this.waveGfx.beginPath();
        this.waveGfx.arc(startX, startY, radius, -0.92, 0.22);
        this.waveGfx.strokePath();

        this.waveGfx.lineStyle(2.5, 0x3ec8b2, 0.75 * fade);
        this.waveGfx.beginPath();
        this.waveGfx.arc(startX, startY, Math.max(12, radius - 14), -0.88, 0.18);
        this.waveGfx.strokePath();

        // Visualize low-frequency crowd rumble getting filtered cleanly at the limestone risers
        const filterIdx = Math.floor(progress * (this.tierGeoms.length - 1));
        const tier = this.tierGeoms[filterIdx];
        if (tier) {
          this.waveGfx.lineStyle(2, 0x4fd1b5, 0.55 * fade);
          this.waveGfx.strokeCircle(tier.x + tier.w * 0.4, tier.y + 4, 9 + progress * 10);
        }
      } else {
        // Flawed acoustics: glowing red dissonant waveform spikes across the screen!
        const reach = 0.65 + (wave.clarityPct / 100) * 0.35;
        const curEndX = Phaser.Math.Linear(startX + 40, targetX, Math.min(1, progress * 1.35) * reach);

        // Jagged glowing red echo ribbon across the amphitheater
        this.waveGfx.lineStyle(8, 0xff2424, 0.32 * fade);
        this.strokeJaggedRedWave(startX + 10, startY, curEndX, targetY, progress, wave.dissonance);

        this.waveGfx.lineStyle(3, 0xff5252, 0.96 * fade);
        this.strokeJaggedRedWave(startX + 10, startY, curEndX, targetY, progress, wave.dissonance);

        // Bouncing dissonant red echo rings back toward the stage
        const bounceR = 22 + progress * 110;
        this.waveGfx.lineStyle(2.6, 0xff3b3b, 0.72 * fade);
        this.waveGfx.strokeCircle(curEndX, Phaser.Math.Linear(startY, targetY, Math.min(1, progress * 1.35) * reach), bounceR * 0.48);
      }
    }

    // Draw golden applause sparkles
    for (const s of this.sparks) {
      const a = 1 - s.life / s.maxLife;
      this.waveGfx.fillStyle(s.color, a);
      this.waveGfx.fillCircle(s.x, s.y, s.radius);
    }
  }

  private strokeJaggedRedWave(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    progress: number,
    dissonance: number
  ): void {
    const segs = 28;
    const spikeAmp = (18 + 38 * dissonance) * (1 - progress * 0.3);
    this.waveGfx.beginPath();
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const bx = Phaser.Math.Linear(x0, x1, t);
      const by = Phaser.Math.Linear(y0, y1, t);
      const env = Math.sin(Math.PI * t);
      const spike =
        Math.sin(t * 34 + this.simTime * 22) *
        (Math.abs(Math.sin(t * 17 - this.simTime * 11)) > 0.55 ? 1.45 : 0.45);
      const py = by + spike * spikeAmp * env;
      if (i === 0) this.waveGfx.moveTo(bx, py);
      else this.waveGfx.lineTo(bx, py);
    }
    this.waveGfx.strokePath();
  }

  private drawOscilloscope(width: number, height: number): void {
    this.scopeGfx.clear();

    const isCompact = width < 900 || height < 480;
    const isPortraitPhone = width < 600 && height > width;
    const scopeW = isPortraitPhone ? Math.min(260, width - 24) : isCompact ? 236 : 310;
    const scopeH = isCompact ? 76 : 104;
    const sx = width - scopeW - 14;
    const sy = isPortraitPhone ? 190 : isCompact ? 62 : 82;

    const dissonance = this.lastResult ? this.lastResult.echoDissonance : 0.45;
    const isRedAlert = this.lastResult ? !this.lastResult.isSuccess && this.pulseEnergy > 0.28 : false;

    // Dark Aegean slate glass backing with bronze classical frame
    this.scopeGfx.fillStyle(0x132638, 0.88);
    this.scopeGfx.fillRoundedRect(sx, sy, scopeW, scopeH, 12);
    this.scopeGfx.lineStyle(2, isRedAlert ? 0xff4d4d : 0xd6a34a, 0.92);
    this.scopeGfx.strokeRoundedRect(sx, sy, scopeW, scopeH, 12);

    // Subtle oscilloscope grid lines
    const waveTop = sy + 24;
    const waveH = scopeH - 44;
    const midY = waveTop + waveH * 0.5;

    this.scopeGfx.lineStyle(1, 0x4b7796, 0.25);
    this.scopeGfx.lineBetween(sx + 10, midY, sx + scopeW - 10, midY);
    for (let gx = 1; gx < 6; gx++) {
      const x = sx + (scopeW * gx) / 6;
      this.scopeGfx.lineBetween(x, waveTop, x, waveTop + waveH);
    }

    // Live scrolling waveform trace
    const samples = 72;
    const traceColor =
      this.lastResult && !this.lastResult.isSuccess
        ? 0xff4b4b
        : this.lastResult && this.lastResult.isSuccess
          ? 0x4fd1b5
          : 0xf4c65c;

    // Outer glow stroke
    this.scopeGfx.lineStyle(4.5, traceColor, 0.28);
    this.strokeScopeTrace(sx + 10, scopeW - 20, midY, waveH * 0.46, samples, dissonance);

    // Core crisp trace
    this.scopeGfx.lineStyle(2.2, traceColor, 0.96);
    this.strokeScopeTrace(sx + 10, scopeW - 20, midY, waveH * 0.46, samples, dissonance);

    // Update labels
    this.scopeTitleText.setPosition(sx + 12, sy + 6);
    const rumbleTxt = this.lastResult ? `${this.lastResult.rumbleFilterPct}%` : '--%';
    const voiceTxt = this.lastResult ? `${this.lastResult.vocalProjectionPct}%` : '--%';
    this.scopeMetricsText
      .setPosition(sx + 12, sy + scopeH - 17)
      .setText(`Rumble Filter: ${rumbleTxt}  •  Voice Lift: ${voiceTxt}`);
  }

  private strokeScopeTrace(
    leftX: number,
    traceW: number,
    midY: number,
    ampY: number,
    samples: number,
    dissonance: number
  ): void {
    this.scopeGfx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      const { y } = sampleOscilloscope(u, this.simTime, dissonance, this.pulseEnergy);
      const px = leftX + u * traceW;
      const py = midY + y * ampY;
      if (i === 0) this.scopeGfx.moveTo(px, py);
      else this.scopeGfx.lineTo(px, py);
    }
    this.scopeGfx.strokePath();
  }

  private drawSpeechBubble(): void {
    this.speechBubbleBg.clear();
    if (!this.speechBubbleText.visible) return;

    const bx = Phaser.Math.Clamp(this.speechOriginX + 70, 155, this.scale.width - 160);
    const by = Math.max(120, this.speechOriginY - 82);
    this.speechBubbleText.setPosition(bx, by);

    const bounds = this.speechBubbleText.getBounds();
    const padX = 12;
    const padY = 8;
    this.speechBubbleBg.fillStyle(0xfbf6eb, 0.95);
    this.speechBubbleBg.fillRoundedRect(
      bounds.x - padX,
      bounds.y - padY,
      bounds.width + padX * 2,
      bounds.height + padY * 2,
      10
    );
    this.speechBubbleBg.lineStyle(2, 0xc59543, 0.95);
    this.speechBubbleBg.strokeRoundedRect(
      bounds.x - padX,
      bounds.y - padY,
      bounds.width + padX * 2,
      bounds.height + padY * 2,
      10
    );
  }
}
