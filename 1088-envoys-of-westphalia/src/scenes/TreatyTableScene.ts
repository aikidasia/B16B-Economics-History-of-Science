import Phaser from 'phaser';
import { ENVOYS, TREATY_CLAUSES } from '../data/westphaliaData';
import { DiplomacyEngine } from '../systems/diplomacyEngine';
import { EnvoyId, GameSnapshot } from '../types';

interface EnvoySeatVisual {
  id: EnvoyId;
  container: Phaser.GameObjects.Container;
  portrait: Phaser.GameObjects.Image;
  ringGfx: Phaser.GameObjects.Graphics;
  namePlateBg: Phaser.GameObjects.Graphics;
  nameText: Phaser.GameObjects.Text;
  statusText: Phaser.GameObjects.Text;
  baseScale: number;
}

export interface TableSceneCallbacks {
  onSelectEnvoy: (id: EnvoyId) => void;
  onSelectScroll: () => void;
}

export class TreatyTableScene extends Phaser.Scene {
  private engine!: DiplomacyEngine;
  private callbacks!: TableSceneCallbacks;

  private bgImage!: Phaser.GameObjects.Image;
  private candleGlow!: Phaser.GameObjects.Graphics;
  private scrollContainer!: Phaser.GameObjects.Container;
  private scrollSprite!: Phaser.GameObjects.Image;
  private scrollTitleText!: Phaser.GameObjects.Text;
  private scrollSubText!: Phaser.GameObjects.Text;
  private quillSprite!: Phaser.GameObjects.Image;
  private sealSlots: { slotGfx: Phaser.GameObjects.Graphics; sealImg: Phaser.GameObjects.Image; label: Phaser.GameObjects.Text }[] = [];
  private envoySeats: Map<EnvoyId, EnvoySeatVisual> = new Map();
  private dustMotes: { x: number; y: number; vx: number; vy: number; r: number; a: number }[] = [];
  private dustGfx!: Phaser.GameObjects.Graphics;
  private elapsedTime = 0;

  private onResizeBound?: () => void;
  private onStateChangedBound?: (snap: GameSnapshot) => void;
  private onClauseSealedBound?: (clauseId: string, idx: number) => void;
  private onEnvoyPulseBound?: (envoyId: EnvoyId, positive: boolean) => void;

  constructor() {
    super({ key: 'TreatyTableScene' });
  }

  public bindRuntime(engine: DiplomacyEngine, callbacks: TableSceneCallbacks): void {
    this.engine = engine;
    this.callbacks = callbacks;
  }

  preload(): void {
    this.load.image('treaty_table_bg', 'assets/backgrounds/treaty_table_bg.png');
    this.load.image('parchment_scroll', 'assets/sprites/parchment_scroll.png');
    this.load.image('wax_seal', 'assets/sprites/wax_seal.png');
    this.load.image('quill_inkwell', 'assets/sprites/quill_inkwell.png');
    for (const e of ENVOYS) {
      this.load.image(e.spriteKey, `assets/sprites/${e.spriteKey}.png`);
    }
  }

  create(): void {
    this.elapsedTime = 0;
    this.sealSlots = [];
    this.envoySeats.clear();

    // 1. Grand walnut table background
    this.bgImage = this.add.image(0, 0, 'treaty_table_bg').setOrigin(0.5, 0.5).setDepth(0);

    // 2. Warm candlelight vignette glow
    this.candleGlow = this.add.graphics().setDepth(2);

    // 3. Central Parchment Treaty Scroll
    this.scrollContainer = this.add.container(0, 0).setDepth(5);
    this.scrollSprite = this.add.image(0, 0, 'parchment_scroll').setOrigin(0.5, 0.5);
    this.scrollSprite.setInteractive({ useHandCursor: true });
    this.scrollSprite.on('pointerdown', () => {
      if (this.engine?.snapshot.screen === 'playing') {
        this.callbacks?.onSelectScroll();
      }
    });
    this.scrollSprite.on('pointerover', () => {
      if (this.engine?.snapshot.screen === 'playing') {
        this.tweens.add({ targets: this.scrollSprite, scaleX: 1.03, scaleY: 1.03, duration: 140 });
      }
    });
    this.scrollSprite.on('pointerout', () => {
      this.tweens.add({ targets: this.scrollSprite, scaleX: 1, scaleY: 1, duration: 140 });
    });

    this.scrollTitleText = this.add
      .text(0, -68, 'PAX WESTPHALICA • 1648', {
        fontFamily: 'MedievalSharp, Georgia, serif',
        fontSize: '19px',
        color: '#3a2414',
        align: 'center',
      })
      .setOrigin(0.5, 0.5);

    this.scrollSubText = this.add
      .text(0, -45, 'Click scroll to draft & seal treaty clauses', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '12.5px',
        color: '#6b4c30',
        align: 'center',
      })
      .setOrigin(0.5, 0.5);

    this.scrollContainer.add([this.scrollSprite, this.scrollTitleText, this.scrollSubText]);

    // 5 Wax Seal Slots on the Parchment Scroll
    const slotPositions = [
      { x: -116, y: 2 },
      { x: 0, y: 2 },
      { x: 116, y: 2 },
      { x: -64, y: 74 },
      { x: 64, y: 74 },
    ];
    const shortLabels = ['Sovereignty', 'Worship', 'Balance', 'Demob.', 'Embassies'];

    for (let i = 0; i < TREATY_CLAUSES.length; i++) {
      const pos = slotPositions[i];
      const slotGfx = this.add.graphics();
      slotGfx.lineStyle(2, 0x9b7746, 0.55);
      slotGfx.strokeCircle(pos.x, pos.y, 26);
      slotGfx.fillStyle(0xd8c196, 0.45);
      slotGfx.fillCircle(pos.x, pos.y, 24);

      const sealImg = this.add
        .image(pos.x, pos.y, 'wax_seal')
        .setOrigin(0.5, 0.5)
        .setScale(0.24)
        .setVisible(false);

      const label = this.add
        .text(pos.x, pos.y + 34, shortLabels[i], {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#3a2414',
          align: 'center',
        })
        .setOrigin(0.5, 0.5);

      this.scrollContainer.add([slotGfx, sealImg, label]);
      this.sealSlots.push({ slotGfx, sealImg, label });
    }

    // 4. Brass Inkwell & Feather Quill resting near bottom-right of scroll
    this.quillSprite = this.add.image(205, 88, 'quill_inkwell').setOrigin(0.5, 0.5).setScale(0.46);
    this.scrollContainer.add(this.quillSprite);

    // 5. Five Rival Envoy Seats around the Table
    for (const cfg of ENVOYS) {
      const container = this.add.container(0, 0).setDepth(10);
      const ringGfx = this.add.graphics();
      const portrait = this.add.image(0, 0, cfg.spriteKey).setOrigin(0.5, 0.5);
      portrait.setInteractive({ useHandCursor: true });
      portrait.on('pointerdown', () => {
        if (this.engine?.snapshot.screen === 'playing') {
          this.callbacks?.onSelectEnvoy(cfg.id);
        }
      });
      portrait.on('pointerover', () => {
        if (this.engine?.snapshot.screen === 'playing') {
          this.tweens.add({ targets: container, scaleX: seat.baseScale * 1.07, scaleY: seat.baseScale * 1.07, duration: 120 });
        }
      });
      portrait.on('pointerout', () => {
        this.tweens.add({ targets: container, scaleX: seat.baseScale, scaleY: seat.baseScale, duration: 120 });
      });

      const namePlateBg = this.add.graphics();
      const nameText = this.add
        .text(0, 68, cfg.faction, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '14px',
          fontStyle: 'bold',
          color: '#fff6e4',
          align: 'center',
        })
        .setOrigin(0.5, 0.5);

      const statusText = this.add
        .text(0, 86, 'Patience 65%', {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#e8c36b',
          align: 'center',
        })
        .setOrigin(0.5, 0.5);

      container.add([ringGfx, portrait, namePlateBg, nameText, statusText]);

      const seat: EnvoySeatVisual = {
        id: cfg.id,
        container,
        portrait,
        ringGfx,
        namePlateBg,
        nameText,
        statusText,
        baseScale: 1,
      };
      this.envoySeats.set(cfg.id, seat);
    }

    // 6. Floating Candlelight Dust Motes
    this.dustGfx = this.add.graphics().setDepth(15);
    this.dustMotes = [];
    for (let i = 0; i < 24; i++) {
      this.dustMotes.push({
        x: Math.random() * this.scale.width,
        y: Math.random() * this.scale.height,
        vx: (Math.random() - 0.5) * 10,
        vy: -4 - Math.random() * 8,
        r: 1.2 + Math.random() * 1.8,
        a: 0.18 + Math.random() * 0.3,
      });
    }

    // Bind responsive layout & engine events
    this.onResizeBound = () => this.layoutTable();
    this.scale.on('resize', this.onResizeBound);

    if (this.engine) {
      this.onStateChangedBound = (snap) => this.syncVisuals(snap);
      this.onClauseSealedBound = (_id, idx) => this.playSealStampAnimation(idx);
      this.onEnvoyPulseBound = (eid, pos) => this.playEnvoyPulse(eid, pos);
      this.engine.on('stateChanged', this.onStateChangedBound);
      this.engine.on('clauseSealed', this.onClauseSealedBound);
      this.engine.on('envoyPulse', this.onEnvoyPulseBound);
    }

    this.events.once('shutdown', () => {
      if (this.onResizeBound) this.scale.off('resize', this.onResizeBound);
      if (this.engine) {
        if (this.onStateChangedBound) this.engine.off('stateChanged', this.onStateChangedBound);
        if (this.onClauseSealedBound) this.engine.off('clauseSealed', this.onClauseSealedBound);
        if (this.onEnvoyPulseBound) this.engine.off('envoyPulse', this.onEnvoyPulseBound);
      }
    });

    this.layoutTable();
    if (this.engine) {
      this.syncVisuals(this.engine.snapshot);
    }
  }

  public layoutTable(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const cx = w / 2;
    const cy = h / 2 + 4;
    const isPortrait = h > w * 1.05;
    const isCompact = w < 780 || h < 500;

    // Cover background proportionally
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);

    // Center scroll scale
    const scrollScale = isPortrait
      ? Phaser.Math.Clamp(w / 650, 0.5, 0.78)
      : Phaser.Math.Clamp(Math.min(w / 1380, h / 820), 0.48, 0.86);
    this.scrollContainer.setPosition(cx, cy).setScale(scrollScale);

    // Envoy seat positions around the table (safe from top HUD & bottom dock)
    const seatScale = isPortrait
      ? Phaser.Math.Clamp(w / 560, 0.5, 0.72)
      : Phaser.Math.Clamp(Math.min(w / 1280, h / 740), 0.52, 0.88);

    const safeTop = isPortrait ? 154 : isCompact ? 96 : 112;
    const safeBottom = h - (isPortrait ? 204 : isCompact ? 94 : 108);
    const usableH = Math.max(180, safeBottom - safeTop);

    const coords: Record<EnvoyId, { x: number; y: number }> = isPortrait
      ? {
          imperial: { x: w * 0.25, y: safeTop + usableH * 0.14 },
          french: { x: w * 0.75, y: safeTop + usableH * 0.14 },
          swedish: { x: w * 0.18, y: safeTop + usableH * 0.82 },
          dutch: { x: w * 0.5, y: safeTop + usableH * 0.86 },
          estates: { x: w * 0.82, y: safeTop + usableH * 0.82 },
        }
      : {
          imperial: { x: cx - Math.min(w * 0.34, 410), y: safeTop + usableH * 0.24 },
          french: { x: cx + Math.min(w * 0.34, 410), y: safeTop + usableH * 0.24 },
          swedish: { x: cx - Math.min(w * 0.34, 410), y: safeTop + usableH * 0.76 },
          dutch: { x: cx, y: safeTop + usableH * 0.86 },
          estates: { x: cx + Math.min(w * 0.34, 410), y: safeTop + usableH * 0.76 },
        };

    // Keep scroll balanced between top and bottom envoy rows
    this.scrollContainer.setPosition(cx, isPortrait ? safeTop + usableH * 0.47 : safeTop + usableH * 0.36);

    for (const cfg of ENVOYS) {
      const seat = this.envoySeats.get(cfg.id);
      if (!seat) continue;
      seat.baseScale = seatScale;
      seat.container.setPosition(coords[cfg.id].x, coords[cfg.id].y).setScale(seatScale);
      seat.portrait.setScale(0.46);
    }
  }

  public syncVisuals(snap: GameSnapshot): void {
    // Sync wax seals on scroll
    for (let i = 0; i < TREATY_CLAUSES.length; i++) {
      const clause = TREATY_CLAUSES[i];
      const slot = this.sealSlots[i];
      if (!slot) continue;
      const isSealed = Boolean(snap.sealedClauses[clause.id]);
      slot.sealImg.setVisible(isSealed);
    }

    // Sync envoy rings, status badges, and dim walked-out envoys
    for (const cfg of ENVOYS) {
      const seat = this.envoySeats.get(cfg.id);
      const st = snap.envoys[cfg.id];
      if (!seat || !st) continue;

      seat.portrait.setAlpha(st.walkedOut ? 0.38 : 1);

      // Draw circular patience ring around portrait
      seat.ringGfx.clear();
      const radius = 64;
      seat.ringGfx.fillStyle(0x1b110a, 0.62);
      seat.ringGfx.fillCircle(0, 0, radius + 4);

      const factionHex = Phaser.Display.Color.HexStringToColor(cfg.color).color;
      seat.ringGfx.lineStyle(5, factionHex, 0.38);
      seat.ringGfx.strokeCircle(0, 0, radius);

      const arcColor = st.walkedOut
        ? 0x666666
        : st.walkoutRisk
        ? 0xe03e3e
        : st.deadlocked
        ? 0xe58e26
        : 0x52b788;
      const endAngle = -Math.PI / 2 + (Math.PI * 2 * Math.max(0, st.patience)) / 100;
      seat.ringGfx.lineStyle(6, arcColor, 0.95);
      seat.ringGfx.beginPath();
      seat.ringGfx.arc(0, 0, radius, -Math.PI / 2, endAngle, false);
      seat.ringGfx.strokePath();

      // Nameplate backing
      seat.namePlateBg.clear();
      seat.namePlateBg.fillStyle(0x1f130b, 0.88);
      seat.namePlateBg.lineStyle(1.5, 0xc89b3c, 0.75);
      seat.namePlateBg.fillRoundedRect(-76, 56, 152, 42, 7);
      seat.namePlateBg.strokeRoundedRect(-76, 56, 152, 42, 7);

      if (st.walkedOut) {
        seat.statusText.setText('WALKED OUT').setColor('#ff7b7b');
      } else if (st.walkoutRisk) {
        seat.statusText.setText(`WALKOUT RISK (${st.patience}%)`).setColor('#ff6b6b');
      } else if (st.deadlocked) {
        seat.statusText.setText(`DEADLOCK (${st.patience}%)`).setColor('#ffb74d');
      } else {
        seat.statusText.setText(`Patience ${st.patience}%`).setColor('#e8c36b');
      }
    }
  }

  private playSealStampAnimation(clauseIndex: number): void {
    const slot = this.sealSlots[clauseIndex];
    if (!slot) return;
    slot.sealImg.setVisible(true).setScale(0.46).setAlpha(0.2);
    this.tweens.add({
      targets: slot.sealImg,
      scale: 0.24,
      alpha: 1,
      duration: 280,
      ease: 'Back.Out',
    });
    this.cameras.main.shake(140, 0.004);
  }

  private playEnvoyPulse(envoyId: EnvoyId, positive: boolean): void {
    const seat = this.envoySeats.get(envoyId);
    if (!seat) return;
    const tintColor = positive ? 0x95d5b2 : 0xff758f;
    seat.portrait.setTint(tintColor);
    this.time.delayedCall(260, () => {
      if (seat.portrait && seat.portrait.scene) {
        seat.portrait.clearTint();
      }
    });
    this.tweens.add({
      targets: seat.container,
      scaleX: seat.baseScale * 1.09,
      scaleY: seat.baseScale * 1.09,
      yoyo: true,
      duration: 150,
      ease: 'Sine.InOut',
    });
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.elapsedTime += dt;

    // Gentle candlelight pulse
    const w = this.scale.width;
    const h = this.scale.height;
    const flicker = 0.09 + Math.sin(this.elapsedTime * 3.1) * 0.02 + Math.sin(this.elapsedTime * 7.3) * 0.01;
    this.candleGlow.clear();
    this.candleGlow.fillStyle(0xffc966, flicker);
    this.candleGlow.fillCircle(w * 0.5, h * 0.46, Math.min(w, h) * 0.34);

    // Subtle quill float
    if (this.quillSprite) {
      this.quillSprite.setRotation(Math.sin(this.elapsedTime * 1.4) * 0.025);
    }

    // Drift golden dust motes
    this.dustGfx.clear();
    for (const m of this.dustMotes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.y < -10) {
        m.y = h + 10;
        m.x = Math.random() * w;
      }
      if (m.x < -10) m.x = w + 10;
      if (m.x > w + 10) m.x = -10;
      this.dustGfx.fillStyle(0xf8de9c, m.a);
      this.dustGfx.fillCircle(m.x, m.y, m.r);
    }
  }
}
