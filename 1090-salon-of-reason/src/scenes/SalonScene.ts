import Phaser from 'phaser';
import { SalonAudio } from '../audio';
import { ACT_CONFIGS, ENLIGHTENMENT_PAIRS } from '../data/enlightenmentData';
import { ActConfig, GameScreen, HudSnapshot, ThinkerId } from '../types';
import { HudOverlay } from '../ui/HudOverlay';

type CardSide = 'philosopher' | 'reform';

interface CardEntity {
  id: ThinkerId;
  side: CardSide;
  slotIndex: number;
  homeX: number;
  homeY: number;
  width: number;
  height: number;
  sealed: boolean;
  lockedUntil: number; // elapsedSimSec
  container: Phaser.GameObjects.Container;
  bgRect: Phaser.GameObjects.Graphics;
  labelText: Phaser.GameObjects.Text;
  subText: Phaser.GameObjects.Text;
  portrait?: Phaser.GameObjects.Image;
  sealImg?: Phaser.GameObjects.Image;
  lockImg?: Phaser.GameObjects.Image;
  lockText?: Phaser.GameObjects.Text;
}

interface CensorEntity {
  sprite: Phaser.GameObjects.Image;
  bubble: Phaser.GameObjects.Text;
  waypoints: Array<{ nx: number; ny: number }>;
  wpIndex: number;
  x: number;
  y: number;
  speed: number;
  state: 'patrol' | 'lured' | 'sipping';
  targetPort: PortEntity | null;
  sipTimer: number;
  confiscateCooldown: number;
  stridePhase: number;
}

interface PortEntity {
  sprite: Phaser.GameObjects.Image;
  ring: Phaser.GameObjects.Arc;
  x: number;
  y: number;
  nx: number;
  ny: number;
  life: number;
  maxLife: number;
}

interface DustMote {
  dot: Phaser.GameObjects.Arc;
  vx: number;
  vy: number;
  baseAlpha: number;
  phase: number;
}

export class SalonScene extends Phaser.Scene {
  private hud!: HudOverlay;
  private audio!: SalonAudio;
  private onSaveHighScore!: (score: number) => void;

  private screen: GameScreen = 'title';
  private modalPaused = false;
  private ready = false;
  private pendingStart = false;
  private actIndex = 0;
  private score = 0;
  private highScore = 0;
  private totalSealedAllActs = 0;
  private streak = 0;
  private suspicion = 0;
  private portCount = 2;
  private portArmed = false;
  private portRegenTimer = 0;
  private elapsedSimSec = 0;

  // Tutorial & educational pop-up tracking
  private tutorialStep = 0; // 1..4 active, 99 done
  private seenFirstSealPopup = false;
  private seenCensorPopup = false;

  // Scene display objects
  private bgImage!: Phaser.GameObjects.Image;
  private tableBounds = { x: 0, y: 0, w: 800, h: 500 };
  private linkGraphics!: Phaser.GameObjects.Graphics;
  private tetherGraphics!: Phaser.GameObjects.Graphics;
  private dustMotes: DustMote[] = [];

  private cards: CardEntity[] = [];
  private censors: CensorEntity[] = [];
  private ports: PortEntity[] = [];

  // Selection / Drag state
  private selectedCard: CardEntity | null = null;
  private draggingCard: CardEntity | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private isDraggingMoved = false;
  private hoveredCard: CardEntity | null = null;
  private gamepadPrevA = false;

  constructor() {
    super({ key: 'SalonScene' });
  }

  public configure(deps: {
    hud: HudOverlay;
    audio: SalonAudio;
    highScore: number;
    onSaveHighScore: (score: number) => void;
  }): void {
    this.hud = deps.hud;
    this.audio = deps.audio;
    this.highScore = deps.highScore;
    this.onSaveHighScore = deps.onSaveHighScore;
  }

  public preload(): void {
    this.load.image('salon_bg', 'assets/backgrounds/salon_table.png');
    this.load.image('royal_censor', 'assets/sprites/royal_censor.png');
    this.load.image('port_glass', 'assets/sprites/port_glass.png');
    this.load.image('wax_seal', 'assets/sprites/wax_seal.png');
    this.load.image('confiscate_ribbon', 'assets/sprites/confiscate_ribbon.png');
    this.load.spritesheet('portraits', 'assets/sprites/portraits_sheet_4x2.png', {
      frameWidth: 256,
      frameHeight: 256
    });
  }

  public create(): void {
    // Reset per-run state cleanly
    this.screen = 'title';
    this.modalPaused = false;
    this.actIndex = 0;
    this.score = 0;
    this.totalSealedAllActs = 0;
    this.streak = 0;
    this.suspicion = 0;
    this.portCount = 2;
    this.portArmed = false;
    this.portRegenTimer = 0;
    this.elapsedSimSec = 0;
    this.tutorialStep = 0;
    this.seenFirstSealPopup = false;
    this.seenCensorPopup = false;
    this.cards = [];
    this.censors = [];
    this.ports = [];
    this.dustMotes = [];
    this.selectedCard = null;
    this.draggingCard = null;
    this.hoveredCard = null;

    // Background sunlit mahogany salon table
    this.bgImage = this.add.image(0, 0, 'salon_bg').setOrigin(0.5, 0.5).setDepth(0);

    // Subtle sunlit dust motes floating across the salon table
    for (let i = 0; i < 22; i++) {
      const dot = this.add
        .circle(
          Phaser.Math.Between(0, Math.max(100, this.scale.width)),
          Phaser.Math.Between(0, Math.max(100, this.scale.height)),
          Phaser.Math.FloatBetween(1.4, 3.0),
          0xfdf2d0,
          0.28
        )
        .setDepth(2);
      this.dustMotes.push({
        dot,
        vx: Phaser.Math.FloatBetween(5, 14),
        vy: Phaser.Math.FloatBetween(3, 9),
        baseAlpha: Phaser.Math.FloatBetween(0.14, 0.36),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2)
      });
    }

    this.linkGraphics = this.add.graphics().setDepth(4);
    this.tetherGraphics = this.add.graphics().setDepth(28);

    // Build an initial decorative table layout visible behind the title modal
    this.setupAct(0, true);
    this.layoutScene(this.scale.width, this.scale.height);

    // Input bindings
    this.input.on('pointermove', this.handlePointerMove, this);
    this.input.on('pointerup', this.handlePointerUp, this);
    this.input.on('pointerdown', this.handleTablePointerDown, this);

    this.input.keyboard?.on('keydown-P', () => this.togglePortMode());
    this.input.keyboard?.on('keydown-SPACE', () => {
      if (this.screen === 'playing' && !this.modalPaused) {
        this.togglePortMode();
      }
    });
    this.input.keyboard?.on('keydown-M', () => this.toggleMute());
    this.input.keyboard?.on('keydown-ESC', () => {
      if (this.hud.closeTransientModals()) return;
      this.portArmed = false;
      this.selectedCard = null;
      this.redrawAllCards();
      this.emitHud();
    });

    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });

    this.hud.setTitleHighScore(this.highScore);
    this.ready = true;
    if (this.pendingStart) {
      this.pendingStart = false;
      this.startNewCampaign();
    } else {
      this.emitHud();
    }
  }

  public startNewCampaign(): void {
    if (!this.ready) {
      this.pendingStart = true;
      return;
    }
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('click');
    this.actIndex = 0;
    this.score = 0;
    this.totalSealedAllActs = 0;
    this.streak = 0;
    this.tutorialStep = 1;
    this.seenFirstSealPopup = false;
    this.seenCensorPopup = false;
    this.screen = 'playing';
    this.modalPaused = false;
    this.setupAct(0, false);
    this.hud.setTooltip({
      title: 'Welcome to the Parisian Salon!',
      tag: 'Step 1 · Inspect a Card',
      body: 'Hover or tap any Philosopher card on the left (or top) and any Civic Reform card on the right (or bottom) to read its plain-language meaning.',
      modern: 'Tip: Drag a Philosopher onto their matching Civic Reform—or tap one, then tap the other!'
    });
    this.emitHud();
    this.layoutScene(this.scale.width, this.scale.height);
  }

  public setModalPaused(paused: boolean): void {
    this.modalPaused = paused;
    if (this.screen === 'playing' && paused) {
      this.screen = 'paused';
    } else if (this.screen === 'paused' && !paused) {
      this.screen = 'playing';
    }
    this.emitHud();
  }

  public togglePortMode(): void {
    if (this.screen !== 'playing' || this.modalPaused) return;
    if (this.portCount <= 0) {
      this.audio.playSfx('wrong', { volume: 0.45 });
      this.hud.showToast('No Glasses of Port left! Seal 2 pairs in a row to earn another.', 'warn');
      return;
    }
    this.portArmed = !this.portArmed;
    this.selectedCard = null;
    this.audio.playSfx('click', { volume: 0.55 });
    if (this.portArmed) {
      this.hud.showToast('Tap anywhere on the salon table to serve a Glass of Port!', 'neutral', 2400);
    }
    this.redrawAllCards();
    this.emitHud();
  }

  public toggleMute(): void {
    this.audio.toggleMute();
    this.emitHud();
  }

  public skipTutorial(): void {
    this.tutorialStep = 99;
    this.audio.playSfx('click');
    this.emitHud();
  }

  public pairById(thinkerId: ThinkerId): boolean {
    const pCard = this.cards.find((c) => c.side === 'philosopher' && c.id === thinkerId && !c.sealed);
    const rCard = this.cards.find((c) => c.side === 'reform' && c.id === thinkerId && !c.sealed);
    if (!pCard || !rCard) return false;
    this.attemptPair(pCard, rCard);
    return true;
  }

  public getDebugState() {
    const cfg = ACT_CONFIGS[this.actIndex] ?? ACT_CONFIGS[0];
    const sealed = this.cards.filter((c) => c.side === 'philosopher' && c.sealed).length;
    const firstCensor = this.censors[0];
    return {
      screen: this.screen === 'victory' ? 'gameover' : this.screen === 'paused' ? 'playing' : this.screen,
      score: this.score,
      lives: Math.max(0, Math.ceil((100 - this.suspicion) / 25)),
      act: cfg.actNumber,
      sealed,
      totalPairs: cfg.pairIds.length,
      suspicion: Math.round(this.suspicion * 10) / 10,
      portCount: this.portCount,
      portArmed: this.portArmed,
      tutorialStep: this.tutorialStep,
      player: {
        x: Math.round(firstCensor?.x ?? this.scale.width / 2),
        y: Math.round(firstCensor?.y ?? this.scale.height / 2)
      }
    };
  }

  public sim(seconds: number): void {
    const steps = Math.max(1, Math.round(seconds * 60));
    const dt = seconds / steps;
    for (let i = 0; i < steps; i++) {
      this.stepSimulation(dt);
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.updateDustMotes(dt);
    this.pollGamepad();
    if (this.screen === 'playing' && !this.modalPaused) {
      this.stepSimulation(dt);
    }
  }

  private pollGamepad(): void {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const pad = pads?.[0];
    if (!pad) return;
    const aPressed = Boolean(pad.buttons?.[0]?.pressed);
    if (aPressed && !this.gamepadPrevA) {
      if (this.screen === 'title') {
        this.startNewCampaign();
      } else if (this.screen === 'playing' && !this.modalPaused) {
        this.togglePortMode();
      }
    }
    this.gamepadPrevA = aPressed;
  }

  private stepSimulation(dt: number): void {
    if (this.screen !== 'playing' || this.modalPaused) return;

    this.elapsedSimSec += dt;
    const cfg = ACT_CONFIGS[this.actIndex];

    // Passive suspicion rise (gentler during early tutorial steps 1-2)
    const tutorialFactor = this.tutorialStep > 0 && this.tutorialStep <= 2 ? 0.2 : 1.0;
    this.suspicion = Math.min(100, this.suspicion + cfg.suspicionPerSec * tutorialFactor * dt);

    // Passive Port regeneration (every 18s up to 3)
    if (this.portCount < 3) {
      this.portRegenTimer += dt;
      if (this.portRegenTimer >= 18) {
        this.portRegenTimer = 0;
        this.portCount += 1;
        this.hud.showToast('The salon butler poured a fresh Glass of Port!', 'neutral', 2000);
      }
    } else {
      this.portRegenTimer = 0;
    }

    // Update active Port glasses
    for (let i = this.ports.length - 1; i >= 0; i--) {
      const p = this.ports[i];
      p.life -= dt;
      const pulse = 1 + Math.sin(this.elapsedSimSec * 6) * 0.14;
      p.ring.setScale(pulse);
      p.ring.setAlpha(Math.max(0.15, (p.life / p.maxLife) * 0.55));
      if (p.life <= 0) {
        for (const c of this.censors) {
          if (c.targetPort === p) {
            c.targetPort = null;
            c.state = 'patrol';
            c.bubble.setVisible(false);
          }
        }
        p.sprite.destroy();
        p.ring.destroy();
        this.ports.splice(i, 1);
      }
    }

    // Update locked card timers
    let lockChanged = false;
    for (const card of this.cards) {
      if (card.lockedUntil > 0) {
        const rem = card.lockedUntil - this.elapsedSimSec;
        if (rem <= 0) {
          card.lockedUntil = 0;
          card.lockImg?.setVisible(false);
          card.lockText?.setVisible(false);
          lockChanged = true;
        } else if (card.lockText) {
          card.lockText.setText(`${Math.ceil(rem)}s`);
        }
      }
    }
    if (lockChanged) {
      this.redrawAllCards();
    }

    // Update Royal Censors
    this.updateCensors(dt);

    // Check loss condition
    if (this.suspicion >= 100) {
      this.triggerGameOver();
      return;
    }

    this.emitHud();
  }

  private updateCensors(dt: number): void {
    const scaleFactor = Math.max(0.65, Math.min(1.15, Math.min(this.scale.width / 1100, this.scale.height / 650)));
    const canConfiscate = this.tutorialStep === 99 || this.tutorialStep >= 3;

    for (const censor of this.censors) {
      if (censor.confiscateCooldown > 0) {
        censor.confiscateCooldown = Math.max(0, censor.confiscateCooldown - dt);
      }

      // Check if an active port glass is nearby to lure this censor
      if (censor.state === 'patrol' && this.ports.length > 0) {
        let bestPort: PortEntity | null = null;
        let bestDist = Infinity;
        for (const port of this.ports) {
          const d = Phaser.Math.Distance.Between(censor.x, censor.y, port.x, port.y);
          if (d < bestDist) {
            bestDist = d;
            bestPort = port;
          }
        }
        if (bestPort && bestDist < Math.max(this.tableBounds.w, this.tableBounds.h) * 0.65) {
          censor.state = 'lured';
          censor.targetPort = bestPort;
          censor.bubble.setText('Oh! Port!');
          censor.bubble.setVisible(true);
        }
      }

      if (censor.state === 'sipping') {
        censor.sipTimer -= dt;
        censor.sprite.setRotation(censor.sprite.rotation + Math.sin(this.elapsedSimSec * 5) * 0.015);
        censor.bubble.setPosition(censor.x, censor.y - 40 * scaleFactor);
        if (censor.sipTimer <= 0 || !censor.targetPort) {
          censor.state = 'patrol';
          censor.targetPort = null;
          censor.bubble.setVisible(false);
        }
        continue;
      }

      let targetX = censor.x;
      let targetY = censor.y;
      let moveSpeed = censor.speed * scaleFactor;

      if (censor.state === 'lured' && censor.targetPort) {
        targetX = censor.targetPort.x;
        targetY = censor.targetPort.y;
        moveSpeed *= 1.35;
      } else {
        const wp = censor.waypoints[censor.wpIndex];
        targetX = this.tableBounds.x + wp.nx * this.tableBounds.w;
        targetY = this.tableBounds.y + wp.ny * this.tableBounds.h;
      }

      const dx = targetX - censor.x;
      const dy = targetY - censor.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 10) {
        if (censor.state === 'lured' && censor.targetPort) {
          censor.state = 'sipping';
          censor.sipTimer = 5.5;
          censor.bubble.setText('♪ Splendid! ♪');
        } else {
          censor.wpIndex = (censor.wpIndex + 1) % censor.waypoints.length;
        }
      } else {
        const step = Math.min(dist, moveSpeed * dt);
        censor.x += (dx / dist) * step;
        censor.y += (dy / dist) * step;
        censor.stridePhase += dt * 7.5;
        const targetAngle = Math.atan2(dy, dx);
        const bob = Math.sin(censor.stridePhase) * 0.08;
        censor.sprite.setRotation(targetAngle + bob);
      }

      censor.sprite.setPosition(censor.x, censor.y);
      censor.bubble.setPosition(censor.x, censor.y - 40 * scaleFactor);

      // Check collision with unsealed, unlocked cards
      if (canConfiscate && censor.state === 'patrol' && censor.confiscateCooldown <= 0) {
        for (const card of this.cards) {
          if (card.sealed || card.lockedUntil > 0) continue;
          const cx = card.container.x;
          const cy = card.container.y;
          const halfW = card.width * 0.45 + 18 * scaleFactor;
          const halfH = card.height * 0.45 + 18 * scaleFactor;
          if (Math.abs(censor.x - cx) < halfW && Math.abs(censor.y - cy) < halfH) {
            this.confiscateCard(censor, card);
            break;
          }
        }
      }
    }
  }

  private confiscateCard(censor: CensorEntity, card: CardEntity): void {
    card.lockedUntil = this.elapsedSimSec + 5.5;
    censor.confiscateCooldown = 4.2;
    this.suspicion = Math.min(100, this.suspicion + 8);
    this.streak = 0;

    if (this.draggingCard === card) {
      this.draggingCard = null;
      this.isDraggingMoved = false;
      this.tetherGraphics.clear();
      card.container.setPosition(card.homeX, card.homeY);
      card.container.setDepth(10);
    }
    if (this.selectedCard === card) {
      this.selectedCard = null;
    }

    card.lockImg?.setVisible(true);
    card.lockText?.setVisible(true).setText('6s');
    this.redrawCard(card);

    this.audio.playSfx('censor', { volume: 0.72 });
    this.cameras.main.shake(160, 0.004);
    this.hud.showToast(
      `Royal Censor confiscated "${ENLIGHTENMENT_PAIRS[card.id].thinkerShort}" for 6s! Serve Port to lure them away.`,
      'warn',
      3000
    );

    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(25);
    }
  }

  private setupAct(index: number, isTitlePreview: boolean): void {
    this.clearActEntities();
    this.actIndex = index;
    const cfg: ActConfig = ACT_CONFIGS[index];

    this.suspicion = 0;
    this.portCount = cfg.startingPort;
    this.portArmed = false;
    this.portRegenTimer = 0;
    this.selectedCard = null;
    this.draggingCard = null;
    this.isDraggingMoved = false;
    this.tetherGraphics.clear();
    this.linkGraphics.clear();

    // Deterministic shuffled order for right/bottom Reform cards so pairs aren't straight across
    const philosopherOrder = [...cfg.pairIds];
    const reformOrder = this.shuffleIds([...cfg.pairIds]);

    philosopherOrder.forEach((id, slotIndex) => {
      this.cards.push(this.createCardEntity(id, 'philosopher', slotIndex));
    });
    reformOrder.forEach((id, slotIndex) => {
      this.cards.push(this.createCardEntity(id, 'reform', slotIndex));
    });

    // Spawn Royal Censors
    const patrolPaths: Array<Array<{ nx: number; ny: number }>> = [
      [
        { nx: 0.48, ny: 0.16 },
        { nx: 0.25, ny: 0.34 },
        { nx: 0.50, ny: 0.52 },
        { nx: 0.74, ny: 0.70 },
        { nx: 0.50, ny: 0.85 },
        { nx: 0.26, ny: 0.70 }
      ],
      [
        { nx: 0.52, ny: 0.84 },
        { nx: 0.76, ny: 0.36 },
        { nx: 0.50, ny: 0.22 },
        { nx: 0.24, ny: 0.52 },
        { nx: 0.54, ny: 0.66 }
      ]
    ];

    for (let i = 0; i < cfg.censorCount; i++) {
      const wps = patrolPaths[i % patrolPaths.length];
      const sprite = this.add
        .image(0, 0, 'royal_censor')
        .setOrigin(0.5, 0.5)
        .setDepth(22);
      const bubble = this.add
        .text(0, 0, 'Oh! Port!', {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#2a1d12',
          backgroundColor: '#f6edd6',
          padding: { x: 6, y: 3 }
        })
        .setOrigin(0.5, 1)
        .setDepth(25)
        .setVisible(false);

      this.censors.push({
        sprite,
        bubble,
        waypoints: wps,
        wpIndex: 1,
        x: 0,
        y: 0,
        speed: cfg.censorSpeed,
        state: 'patrol',
        targetPort: null,
        sipTimer: 0,
        confiscateCooldown: isTitlePreview ? 99 : 2.5,
        stridePhase: i * 2
      });
    }

    this.layoutScene(this.scale.width, this.scale.height);
    // Initialize censor positions onto their starting waypoints
    for (const c of this.censors) {
      c.x = this.tableBounds.x + c.waypoints[0].nx * this.tableBounds.w;
      c.y = this.tableBounds.y + c.waypoints[0].ny * this.tableBounds.h;
      c.sprite.setPosition(c.x, c.y);
    }
  }

  private shuffleIds(ids: ThinkerId[]): ThinkerId[] {
    // Rotate + Fisher-Yates so no card stays at its exact original index
    const arr = [...ids];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    if (arr.every((id, idx) => id === ids[idx]) && arr.length > 1) {
      arr.push(arr.shift()!);
    }
    return arr;
  }

  private clearActEntities(): void {
    for (const c of this.cards) {
      c.container.destroy();
    }
    for (const cen of this.censors) {
      cen.sprite.destroy();
      cen.bubble.destroy();
    }
    for (const p of this.ports) {
      p.sprite.destroy();
      p.ring.destroy();
    }
    this.cards = [];
    this.censors = [];
    this.ports = [];
  }

  private createCardEntity(id: ThinkerId, side: CardSide, slotIndex: number): CardEntity {
    const pair = ENLIGHTENMENT_PAIRS[id];
    const container = this.add.container(0, 0).setDepth(10);
    const bgRect = this.add.graphics();
    container.add(bgRect);

    let portrait: Phaser.GameObjects.Image | undefined;
    if (side === 'philosopher') {
      portrait = this.add.image(0, 0, 'portraits', pair.portraitFrame).setOrigin(0.5, 0.5);
      container.add(portrait);
    }

    const labelText = this.add
      .text(0, 0, side === 'philosopher' ? pair.thinkerShort : pair.reformShort, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#2a1d12',
        align: side === 'philosopher' ? 'left' : 'center',
        wordWrap: { width: 150 }
      })
      .setOrigin(side === 'philosopher' ? 0 : 0.5, 0.5);
    container.add(labelText);

    const subText = this.add
      .text(0, 0, side === 'philosopher' ? 'PHILOSOPHER' : 'CIVIC REFORM', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '10px',
        fontStyle: 'bold',
        color: side === 'philosopher' ? '#8f2424' : '#1f3b5c'
      })
      .setOrigin(side === 'philosopher' ? 0 : 0.5, 0.5);
    container.add(subText);

    const sealImg = this.add.image(0, 0, 'wax_seal').setOrigin(0.5, 0.5).setVisible(false);
    container.add(sealImg);

    const lockImg = this.add.image(0, 0, 'confiscate_ribbon').setOrigin(0.5, 0.5).setVisible(false);
    container.add(lockImg);

    const lockText = this.add
      .text(0, 0, '6s', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#faf3e1',
        backgroundColor: '#7a1919',
        padding: { x: 5, y: 2 }
      })
      .setOrigin(0.5, 0.5)
      .setVisible(false);
    container.add(lockText);

    const entity: CardEntity = {
      id,
      side,
      slotIndex,
      homeX: 0,
      homeY: 0,
      width: 220,
      height: 80,
      sealed: false,
      lockedUntil: 0,
      container,
      bgRect,
      labelText,
      subText,
      portrait,
      sealImg,
      lockImg,
      lockText
    };

    container.setInteractive(
      new Phaser.Geom.Rectangle(-110, -40, 220, 80),
      Phaser.Geom.Rectangle.Contains
    );

    container.on('pointerover', () => {
      if (this.screen !== 'playing' || this.modalPaused) return;
      this.hoveredCard = entity;
      this.showCardTooltip(entity);
      this.redrawCard(entity);
    });

    container.on('pointerout', () => {
      if (this.hoveredCard === entity) {
        this.hoveredCard = null;
        this.redrawCard(entity);
      }
    });

    container.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.modalPaused) return;
      this.audio.unlockAndStartBgm();

      // If Port Mode is armed, place Port right here instead of picking up a card
      if (this.portArmed) {
        this.placePortAt(pointer.x, pointer.y);
        return;
      }

      this.showCardTooltip(entity);

      if (entity.sealed) {
        this.hud.showToast(`${pair.thinkerName} ↔ ${pair.reformTitle} is already wax-sealed!`, 'good', 2000);
        return;
      }
      if (entity.lockedUntil > 0) {
        this.audio.playSfx('wrong', { volume: 0.4 });
        this.hud.showToast('Confiscated by a Royal Censor! Wait a moment or distract them with Port.', 'warn', 2200);
        return;
      }

      // Advance tutorial step 1 -> 2 when inspecting/touching a card
      if (this.tutorialStep === 1) {
        this.tutorialStep = 2;
        this.emitHud();
      }

      // Click-to-pair if opposite side is already selected
      if (this.selectedCard && this.selectedCard !== entity && this.selectedCard.side !== entity.side) {
        const first = this.selectedCard;
        this.selectedCard = null;
        this.redrawCard(first);
        this.attemptPair(first, entity);
        return;
      }

      // Start potential drag
      this.draggingCard = entity;
      this.dragStartX = pointer.x;
      this.dragStartY = pointer.y;
      this.isDraggingMoved = false;
      entity.container.setDepth(30);
      this.audio.playSfx('pickup', { volume: 0.65 });
    });

    return entity;
  }

  private handleTablePointerDown(pointer: Phaser.Input.Pointer, currentlyOver: Phaser.GameObjects.GameObject[]): void {
    if (this.screen !== 'playing' || this.modalPaused) return;
    this.audio.unlockAndStartBgm();
    if (this.portArmed && currentlyOver.length === 0) {
      this.placePortAt(pointer.x, pointer.y);
    }
  }

  private handlePointerMove(pointer: Phaser.Input.Pointer): void {
    if (!this.draggingCard || this.screen !== 'playing' || this.modalPaused) return;
    const dist = Phaser.Math.Distance.Between(this.dragStartX, this.dragStartY, pointer.x, pointer.y);
    if (dist > 10) {
      this.isDraggingMoved = true;
    }
    if (this.isDraggingMoved) {
      this.draggingCard.container.setPosition(pointer.x, pointer.y);
      this.tetherGraphics.clear();
      this.tetherGraphics.lineStyle(3, 0xe5be67, 0.85);
      this.tetherGraphics.beginPath();
      this.tetherGraphics.moveTo(this.draggingCard.homeX, this.draggingCard.homeY);
      this.tetherGraphics.lineTo(pointer.x, pointer.y);
      this.tetherGraphics.strokePath();
    }
  }

  private handlePointerUp(pointer: Phaser.Input.Pointer): void {
    if (!this.draggingCard) return;
    const card = this.draggingCard;
    this.draggingCard = null;
    this.tetherGraphics.clear();

    if (this.isDraggingMoved) {
      // Check if dropped onto a complementary card
      const target = this.findDropTarget(card, pointer.x, pointer.y);
      card.container.setPosition(card.homeX, card.homeY);
      card.container.setDepth(10);
      this.isDraggingMoved = false;

      if (target) {
        this.selectedCard = null;
        this.attemptPair(card, target);
      } else {
        this.redrawAllCards();
      }
    } else {
      // Treat as tap/click selection
      card.container.setPosition(card.homeX, card.homeY);
      card.container.setDepth(10);
      if (this.selectedCard === card) {
        this.selectedCard = null;
      } else {
        this.selectedCard = card;
      }
      this.redrawAllCards();
    }
  }

  private findDropTarget(dragged: CardEntity, px: number, py: number): CardEntity | null {
    let best: CardEntity | null = null;
    let bestDist = Infinity;
    for (const other of this.cards) {
      if (other === dragged || other.side === dragged.side || other.sealed || other.lockedUntil > 0) continue;
      const dx = Math.abs(px - other.homeX);
      const dy = Math.abs(py - other.homeY);
      if (dx <= other.width * 0.65 && dy <= other.height * 0.72) {
        const d = Math.hypot(dx, dy);
        if (d < bestDist) {
          bestDist = d;
          best = other;
        }
      }
    }
    return best;
  }

  private attemptPair(a: CardEntity, b: CardEntity): void {
    const pCard = a.side === 'philosopher' ? a : b;
    const rCard = a.side === 'reform' ? a : b;
    const pData = ENLIGHTENMENT_PAIRS[pCard.id];

    if (pCard.id === rCard.id) {
      // Correct match!
      pCard.sealed = true;
      rCard.sealed = true;
      pCard.lockedUntil = 0;
      rCard.lockedUntil = 0;
      pCard.lockImg?.setVisible(false);
      rCard.lockImg?.setVisible(false);
      pCard.lockText?.setVisible(false);
      rCard.lockText?.setVisible(false);

      this.streak += 1;
      const streakBonus = Math.min(100, (this.streak - 1) * 35);
      this.score += 150 + streakBonus;
      this.totalSealedAllActs += 1;
      this.suspicion = Math.max(0, this.suspicion - 6);

      if (this.score > this.highScore) {
        this.highScore = this.score;
        this.onSaveHighScore(this.highScore);
      }

      // Bonus Port every 2 consecutive matches
      let bonusMsg = '';
      if (this.streak % 2 === 0 && this.portCount < 3) {
        this.portCount += 1;
        bonusMsg = ' (+1 Glass of Port!)';
      }

      this.audio.playSfx('seal', { volume: 0.8 });
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(15);
      }

      // Wax-seal stamp animation
      for (const c of [pCard, rCard]) {
        c.sealImg?.setVisible(true).setScale(c.sealImg.scaleX * 1.65);
        this.tweens.add({
          targets: c.sealImg,
          scaleX: c.sealImg ? c.sealImg.scaleX / 1.65 : 0.2,
          scaleY: c.sealImg ? c.sealImg.scaleY / 1.65 : 0.2,
          duration: 240,
          ease: 'Back.easeOut'
        });
      }

      this.redrawAllCards();
      this.redrawLinks();
      this.hud.showToast(
        `Wax-Sealed! ${pData.thinkerName} ↔ ${pData.reformTitle}${bonusMsg}`,
        'good',
        2600
      );

      // Show first-seal educational explanation + introduce Royal Censors
      if (!this.seenFirstSealPopup) {
        this.seenFirstSealPopup = true;
        this.seenCensorPopup = true;
        if (this.tutorialStep > 0 && this.tutorialStep < 3) {
          this.tutorialStep = 3;
        }
        this.hud.showExplainModal({
          kicker: 'Treaty Wax-Sealed · New Mechanic',
          title: 'Royal Censors Are Watching!',
          body: `${pData.sealFact} Sealed pairs are permanently protected from censorship!`,
          callout:
            '<strong>Beware Royal Censors:</strong> In the 1700s, royal inspectors banned books and locked printing presses. If a patrolling censor touches an <em>unsealed</em> card, they confiscate it for 6 seconds! Click <strong>Serve Port</strong> (or press <strong>P</strong>) and tap the table to lure censors away.',
          buttonLabel: 'Back to the Table'
        });
      }

      this.checkActComplete();
    } else {
      // Incorrect match — gentle bounce back + encouraging historical hint
      this.streak = 0;
      this.suspicion = Math.min(100, this.suspicion + 5);
      this.audio.playSfx('wrong', { volume: 0.65 });

      for (const c of [pCard, rCard]) {
        this.tweens.add({
          targets: c.container,
          x: c.homeX + 8,
          duration: 55,
          yoyo: true,
          repeat: 2,
          onComplete: () => c.container.setPosition(c.homeX, c.homeY)
        });
      }

      this.hud.showToast(pData.mismatchHint, 'warn', 3500);
      this.showCardTooltip(pCard);
    }

    this.emitHud();
  }

  private placePortAt(x: number, y: number): void {
    if (this.portCount <= 0) return;
    this.portCount -= 1;
    this.portArmed = false;
    this.audio.playSfx('port', { volume: 0.78 });

    // Clamp onto table area
    const px = Phaser.Math.Clamp(x, this.tableBounds.x + 24, this.tableBounds.x + this.tableBounds.w - 24);
    const py = Phaser.Math.Clamp(y, this.tableBounds.y + 24, this.tableBounds.y + this.tableBounds.h - 24);
    const nx = (px - this.tableBounds.x) / Math.max(1, this.tableBounds.w);
    const ny = (py - this.tableBounds.y) / Math.max(1, this.tableBounds.h);

    const scaleFactor = Math.max(0.65, Math.min(1.1, Math.min(this.scale.width / 1100, this.scale.height / 650)));
    const ring = this.add
      .circle(px, py, 34 * scaleFactor, 0xc89b3c, 0.22)
      .setStrokeStyle(2, 0xe5be67, 0.85)
      .setDepth(18);
    const sprite = this.add
      .image(px, py, 'port_glass')
      .setScale(0.24 * scaleFactor)
      .setDepth(19);

    const port: PortEntity = {
      sprite,
      ring,
      x: px,
      y: py,
      nx,
      ny,
      life: 7.5,
      maxLife: 7.5
    };
    this.ports.push(port);

    // Immediately lure the nearest patrolling censor
    let nearest: CensorEntity | null = null;
    let nearestDist = Infinity;
    for (const c of this.censors) {
      if (c.state === 'patrol') {
        const d = Phaser.Math.Distance.Between(c.x, c.y, px, py);
        if (d < nearestDist) {
          nearestDist = d;
          nearest = c;
        }
      }
    }
    if (nearest) {
      nearest.state = 'lured';
      nearest.targetPort = port;
      nearest.bubble.setText('Oh! Port!');
      nearest.bubble.setVisible(true);
    }

    if (this.tutorialStep === 3) {
      this.tutorialStep = 4;
    }

    this.hud.showToast('Glass of Port served! Nearby Royal Censors are distracted.', 'good', 2200);
    this.emitHud();
  }

  private checkActComplete(): void {
    const allSealed = this.cards.every((c) => c.sealed);
    if (!allSealed) return;

    this.audio.playSfx('fanfare', { volume: 0.8 });
    const timeBonus = Math.round((100 - this.suspicion) * 4);
    this.score += timeBonus;
    if (this.score > this.highScore) {
      this.highScore = this.score;
      this.onSaveHighScore(this.highScore);
    }

    if (this.actIndex + 1 < ACT_CONFIGS.length) {
      const nextAct = ACT_CONFIGS[this.actIndex + 1];
      this.tutorialStep = 99;
      this.hud.showExplainModal({
        kicker: `Act ${this.actIndex + 1} Complete · +${timeBonus} Discretion Bonus`,
        title: nextAct.introTitle,
        body: nextAct.introBody,
        callout: nextAct.introCallout,
        buttonLabel: `Enter ${nextAct.venueName}`,
        onConfirm: () => {
          this.setupAct(this.actIndex + 1, false);
          this.emitHud();
        }
      });
    } else {
      this.screen = 'victory';
      this.emitHud();
      this.hud.showEndModal(true, this.score, this.highScore, this.totalSealedAllActs, ACT_CONFIGS.length);
    }
  }

  private triggerGameOver(): void {
    this.screen = 'gameover';
    this.audio.playSfx('censor', { volume: 0.85 });
    this.emitHud();
    this.hud.showEndModal(false, this.score, this.highScore, this.totalSealedAllActs, this.actIndex);
  }

  private showCardTooltip(card: CardEntity): void {
    const pair = ENLIGHTENMENT_PAIRS[card.id];
    if (this.tutorialStep === 1) {
      this.tutorialStep = 2;
      this.emitHud();
    }
    if (card.side === 'philosopher') {
      this.hud.setTooltip({
        title: `${pair.thinkerName} (${pair.thinkerDates})`,
        tag: 'Enlightenment Philosopher',
        body: pair.thinkerBio,
        modern: card.sealed ? pair.modernConnection : 'Match this thinker to the Civic Reform their idea inspired!'
      });
    } else {
      this.hud.setTooltip({
        title: pair.reformTitle,
        tag: 'Civic Reform',
        body: pair.reformSummary,
        modern: pair.modernConnection
      });
    }
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layoutScene(gameSize.width, gameSize.height);
  }

  private layoutScene(width: number, height: number): void {
    if (!this.bgImage) return;

    // Cover background proportionally
    const bgScale = Math.max(width / 2048, height / 1024);
    this.bgImage.setPosition(width / 2, height / 2).setScale(bgScale);

    const isPortrait = height > width * 1.05;
    const isShortLandscape = !isPortrait && height < 460;

    let topSafe = isPortrait ? 185 : isShortLandscape ? 64 : 84;
    let bottomSafe = isPortrait ? 148 : isShortLandscape ? 82 : 104;

    if (typeof document !== 'undefined') {
      const hudEl = document.getElementById('hud-bar');
      const tutEl = document.getElementById('tutorial-banner');
      const tipEl = document.getElementById('tooltip-bar');
      if (hudEl && !hudEl.classList.contains('hidden')) {
        topSafe = Math.max(topSafe, Math.ceil(hudEl.getBoundingClientRect().bottom) + 10);
      }
      if (tutEl && !tutEl.classList.contains('hidden') && isPortrait) {
        topSafe = Math.max(topSafe, Math.ceil(tutEl.getBoundingClientRect().bottom) + 10);
      }
      if (tipEl && !tipEl.classList.contains('hidden')) {
        const tipTop = tipEl.getBoundingClientRect().top;
        if (tipTop > 0 && tipTop < height) {
          bottomSafe = Math.max(bottomSafe, Math.ceil(height - tipTop) + 10);
        }
      }
    }

    const sideSafe = isPortrait ? 12 : Math.max(20, width * 0.045);

    this.tableBounds = {
      x: sideSafe,
      y: topSafe,
      w: Math.max(240, width - sideSafe * 2),
      h: Math.max(200, height - topSafe - bottomSafe)
    };

    const pCards = this.cards.filter((c) => c.side === 'philosopher');
    const rCards = this.cards.filter((c) => c.side === 'reform');
    const count = pCards.length;

    if (!isPortrait) {
      // Landscape: Left column = Philosophers, Right column = Civic Reforms, Center = Censor patrol & treaty links
      const cardW = Math.min(265, Math.max(158, this.tableBounds.w * 0.28));
      const gapY = isShortLandscape ? 6 : 10;
      const cardH = Math.min(82, Math.max(44, (this.tableBounds.h - gapY * (count - 1)) / count));
      const totalH = count * cardH + (count - 1) * gapY;
      const startY = this.tableBounds.y + (this.tableBounds.h - totalH) / 2 + cardH / 2;

      const leftX = this.tableBounds.x + cardW / 2 + 6;
      const rightX = this.tableBounds.x + this.tableBounds.w - cardW / 2 - 6;

      pCards.forEach((c, idx) => {
        this.applyCardLayout(c, leftX, startY + idx * (cardH + gapY), cardW, cardH);
      });
      rCards.forEach((c, idx) => {
        this.applyCardLayout(c, rightX, startY + idx * (cardH + gapY), cardW, cardH);
      });
    } else {
      // Portrait: Top 2-col grid = Philosophers, Middle patrol lane, Bottom 2-col grid = Civic Reforms
      const cols = 2;
      const rows = Math.ceil(count / cols);
      const gapX = 10;
      const gapY = 8;
      const patrolGap = Math.max(66, this.tableBounds.h * 0.16);
      const bandH = (this.tableBounds.h - patrolGap) / 2;
      const cardW = (this.tableBounds.w - gapX * (cols - 1)) / cols;
      const cardH = Math.min(76, Math.max(48, (bandH - gapY * (rows - 1)) / rows));

      const topStartY = this.tableBounds.y + cardH / 2;
      const botStartY = this.tableBounds.y + bandH + patrolGap + cardH / 2;

      pCards.forEach((c, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const cx = this.tableBounds.x + cardW / 2 + col * (cardW + gapX);
        const cy = topStartY + row * (cardH + gapY);
        this.applyCardLayout(c, cx, cy, cardW, cardH);
      });

      rCards.forEach((c, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const cx = this.tableBounds.x + cardW / 2 + col * (cardW + gapX);
        const cy = botStartY + row * (cardH + gapY);
        this.applyCardLayout(c, cx, cy, cardW, cardH);
      });
    }

    // Scale censors & reposition ports proportionally
    const spriteScale = Math.max(0.2, Math.min(0.32, Math.min(width / 1280, height / 720) * 0.3));
    for (const c of this.censors) {
      c.sprite.setScale(spriteScale);
      c.x = Phaser.Math.Clamp(c.x, this.tableBounds.x + 20, this.tableBounds.x + this.tableBounds.w - 20);
      c.y = Phaser.Math.Clamp(c.y, this.tableBounds.y + 20, this.tableBounds.y + this.tableBounds.h - 20);
      c.sprite.setPosition(c.x, c.y);
    }

    for (const p of this.ports) {
      p.x = this.tableBounds.x + p.nx * this.tableBounds.w;
      p.y = this.tableBounds.y + p.ny * this.tableBounds.h;
      p.sprite.setPosition(p.x, p.y).setScale(spriteScale * 0.82);
      p.ring.setPosition(p.x, p.y);
    }

    this.redrawLinks();
  }

  private applyCardLayout(c: CardEntity, x: number, y: number, w: number, h: number): void {
    c.homeX = x;
    c.homeY = y;
    c.width = w;
    c.height = h;
    if (this.draggingCard !== c) {
      c.container.setPosition(x, y);
    }

    const hitArea = c.container.input?.hitArea as Phaser.Geom.Rectangle | undefined;
    if (hitArea) {
      hitArea.setTo(-w / 2, -h / 2, w, h);
    }

    const titleFontSize = Math.max(12, Math.min(16, Math.round(h * 0.22)));
    const subFontSize = Math.max(9, Math.min(11, Math.round(h * 0.14)));

    if (c.side === 'philosopher' && c.portrait) {
      const pSize = Math.min(h - 10, 62);
      c.portrait.setDisplaySize(pSize, pSize);
      c.portrait.setPosition(-w / 2 + pSize / 2 + 8, 0);

      const textLeft = -w / 2 + pSize + 16;
      const textWrap = Math.max(70, w - pSize - 26);
      c.subText.setFontSize(`${subFontSize}px`).setPosition(textLeft, -h * 0.24);
      c.labelText
        .setFontSize(`${titleFontSize}px`)
        .setWordWrapWidth(textWrap)
        .setPosition(textLeft, h * 0.08);
    } else {
      c.subText.setFontSize(`${subFontSize}px`).setPosition(0, -h * 0.29);
      c.labelText
        .setFontSize(`${titleFontSize}px`)
        .setWordWrapWidth(Math.max(90, w - 22))
        .setPosition(0, h * 0.09);
    }

    const sealDim = Math.min(h * 0.72, 46);
    c.sealImg?.setDisplaySize(sealDim, sealDim).setPosition(w / 2 - sealDim * 0.42, -h / 2 + sealDim * 0.42);

    const lockDim = Math.min(h * 0.85, 56);
    c.lockImg?.setDisplaySize(lockDim, lockDim).setPosition(0, 0);
    c.lockText?.setPosition(0, 0);

    this.redrawCard(c);
  }

  private redrawAllCards(): void {
    for (const c of this.cards) {
      this.redrawCard(c);
    }
  }

  private redrawCard(c: CardEntity): void {
    const g = c.bgRect;
    g.clear();
    const hw = c.width / 2;
    const hh = c.height / 2;

    const isSelected = this.selectedCard === c;
    const isHovered = this.hoveredCard === c;
    const isLocked = c.lockedUntil > 0;

    // Drop shadow
    g.fillStyle(0x1b0f08, 0.38);
    g.fillRoundedRect(-hw + 3, -hh + 4, c.width, c.height, 8);

    // Parchment body
    const fillCol = c.sealed
      ? 0xf2e3ba
      : isLocked
      ? 0xd6c2a8
      : isSelected
      ? 0xfff7df
      : 0xf6edd6;
    g.fillStyle(fillCol, 1);
    g.fillRoundedRect(-hw, -hh, c.width, c.height, 8);

    // Outer engraved border
    const borderCol = c.sealed
      ? 0xc89b3c
      : isLocked
      ? 0x8f2424
      : isSelected
      ? 0xe5be67
      : isHovered
      ? 0xb8862b
      : 0x7b5c3b;
    const borderW = isSelected || c.sealed ? 3 : 2;
    g.lineStyle(borderW, borderCol, 1);
    g.strokeRoundedRect(-hw, -hh, c.width, c.height, 8);

    // Inner filigree line
    g.lineStyle(1, c.side === 'philosopher' ? 0x8f2424 : 0x1f3b5c, 0.28);
    g.strokeRoundedRect(-hw + 4, -hh + 4, c.width - 8, c.height - 8, 5);
  }

  private redrawLinks(): void {
    this.linkGraphics.clear();
    const pCards = this.cards.filter((c) => c.side === 'philosopher' && c.sealed);
    for (const p of pCards) {
      const r = this.cards.find((c) => c.side === 'reform' && c.id === p.id);
      if (!r) continue;
      // Soft dark ink backing + burnished gold treaty ribbon
      this.linkGraphics.lineStyle(6, 0x2a1d12, 0.35);
      this.linkGraphics.beginPath();
      this.linkGraphics.moveTo(p.homeX, p.homeY);
      this.linkGraphics.lineTo(r.homeX, r.homeY);
      this.linkGraphics.strokePath();

      this.linkGraphics.lineStyle(3, 0xe5be67, 0.9);
      this.linkGraphics.beginPath();
      this.linkGraphics.moveTo(p.homeX, p.homeY);
      this.linkGraphics.lineTo(r.homeX, r.homeY);
      this.linkGraphics.strokePath();
    }
  }

  private updateDustMotes(dt: number): void {
    const w = Math.max(100, this.scale.width);
    const h = Math.max(100, this.scale.height);
    for (const m of this.dustMotes) {
      m.phase += dt * 1.4;
      m.dot.x += m.vx * dt;
      m.dot.y += m.vy * dt;
      if (m.dot.x > w + 10) m.dot.x = -10;
      if (m.dot.y > h + 10) m.dot.y = -10;
      m.dot.setAlpha(m.baseAlpha * (0.65 + 0.35 * Math.sin(m.phase)));
    }
  }

  private emitHud(): void {
    const cfg = ACT_CONFIGS[this.actIndex] ?? ACT_CONFIGS[0];
    const sealedCount = this.cards.filter((c) => c.side === 'philosopher' && c.sealed).length;
    const snap: HudSnapshot = {
      screen: this.screen,
      actNumber: cfg.actNumber,
      year: cfg.year,
      venueName: cfg.venueName,
      sealedCount,
      totalPairs: cfg.pairIds.length,
      score: this.score,
      highScore: this.highScore,
      suspicion: this.suspicion,
      portCount: this.portCount,
      portArmed: this.portArmed,
      muted: this.audio.isMuted(),
      streak: this.streak,
      tutorialStep: this.tutorialStep
    };
    this.hud.syncHud(snap);
  }
}
