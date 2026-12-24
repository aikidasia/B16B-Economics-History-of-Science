import Phaser from 'phaser';
import { SoundController } from '../audio';
import { CHAPTERS } from '../data/chapters';
import { PRIMARY_QUOTES, SYSTEM_EXPLANATIONS } from '../data/historicalContent';
import {
  BridgeDef,
  ChapterDef,
  GameStateSnapshot,
  NodeDef,
  PatrolDef,
  SaveData,
  ScreenState,
  Vec2,
} from '../types';
import { OverlayManager } from '../ui/OverlayManager';

interface RuntimePatrol {
  def: PatrolDef;
  x: number;
  y: number;
  angle: number;
  wpIndex: number;
  wpDir: 1 | -1;
  pauseTimer: number;
  suspicion: number; // 0..1
  wasAlerting: boolean;
  sprite: Phaser.GameObjects.Image;
}

interface RuntimeNode {
  def: NodeDef;
  visited: boolean;
  sprite: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  ringColor: number;
}

interface RuntimeBridge {
  def: BridgeDef;
  unlocked: boolean;
  checkpointSprite?: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
}

export interface SceneDeps {
  sound: SoundController;
  overlay: OverlayManager;
  saveData: SaveData;
  persistSave: () => void;
}

export class MapScene extends Phaser.Scene {
  private deps!: SceneDeps;
  private screenState: ScreenState = 'title';
  private pausedByModal = false;
  private chapterIndex = 0;
  private chapter!: ChapterDef;

  // Player state
  private playerX = 200;
  private playerY = 900;
  private checkpointPos: Vec2 = { x: 200, y: 900 };
  private playerFacing = 1;
  private walkPhase = 0;
  private score = 0;
  private lives = 3;
  private inCover = false;
  private lanternBright = false;
  private lanternPulseTimer = 0;
  private mapRevealLeft = 0;
  private passActiveLeft = 0;
  private mapsCount = 2;
  private passesCount = 0;
  private invulnTimer = 0;

  // Interactive tutorial state (Chapter 1: steps 1..4, 0 = inactive)
  private tutorialStep = 0;
  private tutorialTarget: Vec2 | null = null;
  private closeCallTetherTimer = 0;
  private closeCallFrom: Vec2 | null = null;

  // World & display objects
  private titleGroup: Phaser.GameObjects.Container | null = null;
  private titleStars: Array<{ dot: Phaser.GameObjects.Arc; phase: number; speed: number }> = [];
  private worldContainer: Phaser.GameObjects.Container | null = null;
  private mapTile: Phaser.GameObjects.TileSprite | null = null;
  private terrainGfx: Phaser.GameObjects.Graphics | null = null;
  private sightGfx: Phaser.GameObjects.Graphics | null = null;
  private routeGfx: Phaser.GameObjects.Graphics | null = null;
  private fxGfx: Phaser.GameObjects.Graphics | null = null;
  private playerSprite: Phaser.GameObjects.Image | null = null;
  private lanternGlow: Phaser.GameObjects.Image | null = null;
  private patrols: RuntimePatrol[] = [];
  private nodes: RuntimeNode[] = [];
  private bridges: RuntimeBridge[] = [];

  // Input state
  private cursors: Phaser.Types.Input.Keyboard.CursorKeys | null = null;
  private keys: Record<string, Phaser.Input.Keyboard.Key> = {};
  private pointerTarget: Vec2 | null = null;
  private isPointerDown = false;
  private elapsedSec = 0;
  private resizeHandler: (() => void) | null = null;
  private sceneReady = false;
  private pendingChapter: number | null = null;

  constructor() {
    super('MapScene');
  }

  setDependencies(deps: SceneDeps): void {
    this.deps = deps;
  }

  preload(): void {
    this.load.image('map_parchment_tile', 'assets/backgrounds/map_parchment_tile.png');
    this.load.image('title_backdrop', 'assets/backgrounds/title_backdrop.png');
    this.load.image('conductor', 'assets/sprites/conductor.png');
    this.load.image('patrol', 'assets/sprites/patrol.png');
    this.load.image('safehouse', 'assets/sprites/safehouse.png');
    this.load.image('printshop', 'assets/sprites/printshop.png');
    this.load.image('pine_cluster', 'assets/sprites/pine_cluster.png');
    this.load.image('checkpoint', 'assets/sprites/checkpoint.png');
  }

  create(): void {
    // Clean singleton reset
    this.pausedByModal = false;
    this.pointerTarget = null;
    this.isPointerDown = false;
    this.playerFacing = 1;
    this.walkPhase = 0;
    this.patrols = [];
    this.nodes = [];
    this.bridges = [];
    this.titleStars = [];
    this.elapsedSec = 0;

    // Soft radial lantern glow texture (created once across restarts)
    if (!this.textures.exists('lantern_halo')) {
      const tex = this.textures.createCanvas('lantern_halo', 256, 256);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 128);
        grad.addColorStop(0, 'rgba(255, 224, 150, 0.72)');
        grad.addColorStop(0.35, 'rgba(245, 185, 91, 0.34)');
        grad.addColorStop(0.7, 'rgba(245, 165, 65, 0.10)');
        grad.addColorStop(1, 'rgba(245, 165, 65, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 256, 256);
        tex.refresh();
      }
    }

    // Input bindings
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keys = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        ONE: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ONE),
        TWO: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.TWO),
        THREE: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.THREE),
        M: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.M),
      };
      this.keys.ONE.on('down', () => this.useLantern());
      this.keys.TWO.on('down', () => this.useCodedMap());
      this.keys.THREE.on('down', () => this.useTravelPass());
      this.keys.M.on('down', () => {
        const muted = this.deps.sound.toggleMute();
        this.deps.overlay.setMutedVisual(muted);
      });
    }

    // Touch / Click-to-move directly on map
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.deps.sound.unlock();
      if (this.screenState !== 'playing' || this.pausedByModal) return;
      this.isPointerDown = true;
      const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.pointerTarget = { x: wp.x, y: wp.y };
    });
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isPointerDown || this.screenState !== 'playing' || this.pausedByModal) return;
      const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.pointerTarget = { x: wp.x, y: wp.y };
    });
    this.input.on('pointerup', () => {
      this.isPointerDown = false;
    });

    this.resizeHandler = () => this.applyResponsiveCamera();
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      this.sceneReady = false;
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = null;
      }
    });

    this.sceneReady = true;
    if (this.pendingChapter !== null) {
      const ch = this.pendingChapter;
      this.pendingChapter = null;
      this.startChapter(ch);
    } else {
      this.buildTitleBackdrop();
      this.showTitleScreen();
    }
  }

  private buildTitleBackdrop(): void {
    this.clearTitleBackdrop();
    const w = this.scale.width;
    const h = this.scale.height;
    const container = this.add.container(0, 0).setDepth(1);
    const bg = this.add.image(w / 2, h / 2, 'title_backdrop');
    const coverScale = Math.max(w / bg.width, h / bg.height);
    bg.setScale(coverScale);
    container.add(bg);

    // Subtle animated stars over the sky
    this.titleStars = [];
    for (let i = 0; i < 28; i++) {
      const sx = ((i * 197 + 83) % 1000) / 1000 * w;
      const sy = ((i * 131 + 41) % 450) / 1000 * h;
      const dot = this.add.circle(sx, sy, i % 5 === 0 ? 2.4 : 1.5, 0xfff3cf, 0.75);
      container.add(dot);
      this.titleStars.push({ dot, phase: i * 0.7, speed: 1.4 + (i % 4) * 0.45 });
    }
    this.titleGroup = container;
  }

  private clearTitleBackdrop(): void {
    if (this.titleGroup) {
      this.titleGroup.destroy(true);
      this.titleGroup = null;
      this.titleStars = [];
    }
  }

  private clearWorld(): void {
    if (this.worldContainer) {
      this.worldContainer.destroy(true);
      this.worldContainer = null;
    }
    this.mapTile = null;
    this.terrainGfx = null;
    this.sightGfx = null;
    this.routeGfx = null;
    this.fxGfx = null;
    this.playerSprite = null;
    this.lanternGlow = null;
    this.patrols = [];
    this.nodes = [];
    this.bridges = [];
  }

  showTitleScreen(): void {
    this.screenState = 'title';
    this.pausedByModal = false;
    this.clearWorld();
    this.cameras.main.stopFollow();
    this.cameras.main.setZoom(1);
    this.cameras.main.setScroll(0, 0);
    this.cameras.main.removeBounds();
    this.buildTitleBackdrop();
    this.deps.overlay.showTitle();
  }

  startChapter(chapterNum: number): void {
    this.deps.sound.unlock();
    if (!this.sceneReady) {
      this.pendingChapter = chapterNum;
      return;
    }
    const idx = Math.max(0, Math.min(CHAPTERS.length - 1, chapterNum - 1));
    this.chapterIndex = idx;
    this.chapter = CHAPTERS[idx];
    this.screenState = 'playing';
    this.pausedByModal = false;
    this.playerFacing = 1;
    this.walkPhase = 0;

    this.clearTitleBackdrop();
    this.clearWorld();

    // Reset chapter stats
    this.playerX = this.chapter.startPos.x;
    this.playerY = this.chapter.startPos.y;
    this.checkpointPos = { ...this.chapter.startPos };
    this.lives = 3;
    this.inCover = false;
    this.lanternBright = false;
    this.lanternPulseTimer = 0;
    this.mapRevealLeft = 0;
    this.passActiveLeft = 0;
    this.invulnTimer = 0;
    this.closeCallTetherTimer = 0;
    this.pointerTarget = null;
    this.mapsCount = this.chapter.startingKit.maps;
    this.passesCount = this.chapter.startingKit.passes;

    this.buildChapterWorld();
    this.deps.overlay.showGameplay(this.chapter.id, this.chapter.objective);
    this.applyResponsiveCamera();

    // Interactive tutorial on Chapter 1 (unless already completed)
    if (this.chapter.id === 1 && !this.deps.saveData.tutorialCompleted) {
      this.startTutorialStep(1);
    } else {
      this.tutorialStep = 0;
      this.tutorialTarget = null;
      this.deps.overlay.hideTutorial();
    }

    // Trigger chapter's new-system explanation if not seen yet
    if (this.chapter.introExplanationId) {
      this.triggerExplanationOnce(this.chapter.introExplanationId);
    }

    this.syncOverlayHud(false);
  }

  private buildChapterWorld(): void {
    const ch = this.chapter;
    const root = this.add.container(0, 0);
    this.worldContainer = root;

    // 1. Seamless parchment map background tile
    this.mapTile = this.add
      .tileSprite(ch.worldWidth / 2, ch.worldHeight / 2, ch.worldWidth, ch.worldHeight, 'map_parchment_tile')
      .setOrigin(0.5);
    root.add(this.mapTile);

    // 2. Terrain layer (rivers, bridges, antique compass rose, subtle cartographic border)
    this.terrainGfx = this.add.graphics();
    root.add(this.terrainGfx);

    // 3. Coded route hints & tutorial guides layer
    this.routeGfx = this.add.graphics();
    root.add(this.routeGfx);

    // 4. Pine cover zones (shadow circles + pine_cluster sprites)
    for (const cz of ch.coverZones) {
      const shadow = this.add.circle(cz.x, cz.y, cz.radius, 0x06101e, 0.55);
      shadow.setStrokeStyle(1.5, 0x5c8c7a, 0.35);
      root.add(shadow);

      const pine = this.add.image(cz.x, cz.y - 6, 'pine_cluster');
      const scale = (cz.radius * 2.05) / 256;
      pine.setScale(scale).setAlpha(0.92);
      root.add(pine);
    }

    // 5. Bridges & Checkpoints
    this.bridges = [];
    for (const b of ch.bridges) {
      const unlocked = !b.requiresSignal;
      let checkpointSprite: Phaser.GameObjects.Image | undefined;
      if (b.requiresPass) {
        checkpointSprite = this.add
          .image(b.x + b.width / 2, b.y + b.height / 2 - 12, 'checkpoint')
          .setScale(0.52);
        root.add(checkpointSprite);
      }
      const label = this.add
        .text(b.x + b.width / 2, b.y - 16, b.label, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '12px',
          color: '#f5eedc',
          backgroundColor: 'rgba(11, 19, 36, 0.82)',
          padding: { x: 6, y: 3 },
        })
        .setOrigin(0.5);
      root.add(label);
      this.bridges.push({ def: b, unlocked, checkpointSprite, label });
    }

    // 6. Map Nodes (Safe-Houses, Print-Shops, Signal Posts, Supply Caches, Goal)
    this.nodes = [];
    for (const n of ch.nodes) {
      let tex = 'safehouse';
      let scale = 0.44;
      let ringColor = 0xf0b85a;
      if (n.type === 'printshop') {
        tex = 'printshop';
        scale = 0.44;
        ringColor = 0x8ad4ff;
      } else if (n.type === 'goal') {
        tex = 'safehouse';
        scale = 0.52;
        ringColor = 0x7ef0b5;
      } else if (n.type === 'signal_post') {
        tex = 'checkpoint';
        scale = 0.32;
        ringColor = 0xffcf6e;
      } else if (n.type === 'supply_cache') {
        tex = 'pine_cluster';
        scale = 0.25;
        ringColor = 0xe8d08e;
      }

      const sprite = this.add.image(n.x, n.y, tex).setScale(scale);
      if (n.type === 'supply_cache') {
        sprite.setTint(0xf5d68e);
      }
      root.add(sprite);

      const badgeTag =
        n.type === 'goal'
          ? `★ ${n.name}`
          : n.type === 'printshop'
            ? `✦ ${n.name}`
            : n.name;

      const label = this.add
        .text(n.x, n.y + 52, badgeTag, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '14px',
          fontStyle: 'bold',
          color: n.type === 'goal' ? '#9cf5c6' : '#f7e5b7',
          backgroundColor: 'rgba(10, 18, 34, 0.86)',
          padding: { x: 7, y: 3 },
        })
        .setOrigin(0.5);
      root.add(label);

      this.nodes.push({ def: n, visited: false, sprite, label, ringColor });
    }

    // 7. Chalk-mark sightlines graphics (drawn underneath sprites)
    this.sightGfx = this.add.graphics();
    root.add(this.sightGfx);

    // 8. Patrols
    this.patrols = [];
    for (const p of ch.patrols) {
      const start = p.waypoints[0];
      const next = p.waypoints[1] ?? start;
      const angle = Math.atan2(next.y - start.y, next.x - start.x);
      const sprite = this.add.image(start.x, start.y, 'patrol').setScale(0.32);
      root.add(sprite);
      this.patrols.push({
        def: p,
        x: start.x,
        y: start.y,
        angle,
        wpIndex: 1 % p.waypoints.length,
        wpDir: 1,
        pauseTimer: 0,
        suspicion: 0,
        wasAlerting: false,
        sprite,
      });
    }

    // 9. Player lantern glow + Conductor sprite
    this.lanternGlow = this.add
      .image(this.playerX, this.playerY, 'lantern_halo')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setScale(0.75)
      .setAlpha(0.75);
    root.add(this.lanternGlow);

    this.playerSprite = this.add.image(this.playerX, this.playerY, 'conductor').setScale(0.34);
    root.add(this.playerSprite);

    // 10. Foreground FX graphics (close-call chalk tether, pulse rings, North Star compass)
    this.fxGfx = this.add.graphics();
    root.add(this.fxGfx);

    // Camera bounds & smooth follow
    this.cameras.main.setBounds(0, 0, ch.worldWidth, ch.worldHeight);
    this.cameras.main.startFollow(this.playerSprite, true, 0.12, 0.12);

    this.drawStaticTerrain();
  }

  private applyResponsiveCamera(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    if (this.screenState === 'title') {
      this.buildTitleBackdrop();
      return;
    }
    if (!this.chapter) return;
    // Scale zoom gently so both desktop and mobile phones see plenty of tactical context
    const minDim = Math.min(w, h);
    let zoom = 1.0;
    if (minDim < 440) {
      zoom = 0.72;
    } else if (minDim < 620) {
      zoom = 0.85;
    } else {
      zoom = 1.0;
    }
    this.cameras.main.setZoom(zoom);
  }

  private drawStaticTerrain(): void {
    if (!this.terrainGfx || !this.chapter) return;
    const g = this.terrainGfx;
    g.clear();

    // Antique border frame
    g.lineStyle(4, 0xb7893e, 0.45);
    g.strokeRect(18, 18, this.chapter.worldWidth - 36, this.chapter.worldHeight - 36);

    // River segments
    for (const r of this.chapter.rivers) {
      g.fillStyle(0x0c2440, 0.92);
      g.fillRect(r.x, r.y, r.width, r.height);
      g.lineStyle(3, 0x4b749e, 0.6);
      g.beginPath();
      g.moveTo(r.x, r.y);
      g.lineTo(r.x + r.width, r.y);
      g.moveTo(r.x, r.y + r.height);
      g.lineTo(r.x + r.width, r.y + r.height);
      g.strokePath();

      // Subtle river current lines
      g.lineStyle(1.5, 0x8fb8de, 0.25);
      for (let rx = r.x + 24; rx < r.x + r.width - 40; rx += 84) {
        const ry = r.y + 22 + ((rx * 13) % Math.max(12, r.height - 44));
        g.beginPath();
        g.moveTo(rx, ry);
        g.lineTo(rx + 42, ry);
        g.strokePath();
      }
    }

    // Bridges / Ferries
    for (const b of this.bridges) {
      const d = b.def;
      if (b.unlocked) {
        g.fillStyle(0x5b4228, 0.95);
        g.fillRect(d.x, d.y, d.width, d.height);
        g.lineStyle(2, 0xd4a964, 0.75);
        g.strokeRect(d.x, d.y, d.width, d.height);
        // Planks
        g.lineStyle(1.5, 0x2b1e10, 0.5);
        for (let py = d.y + 14; py < d.y + d.height; py += 16) {
          g.beginPath();
          g.moveTo(d.x + 4, py);
          g.lineTo(d.x + d.width - 4, py);
          g.strokePath();
        }
      } else {
        // Locked ferry crossing — water with dashed waiting outline
        g.fillStyle(0x0c2440, 0.85);
        g.fillRect(d.x, d.y, d.width, d.height);
        g.lineStyle(2, 0xf0b85a, 0.5);
        g.strokeRect(d.x + 6, d.y + 6, d.width - 12, d.height - 12);
      }
    }
  }

  private startTutorialStep(step: number): void {
    this.tutorialStep = step;
    const isTouch = this.deps.overlay.isTouchDevice();
    if (step === 1) {
      this.tutorialTarget = { x: 350, y: 830 };
      this.deps.overlay.showTutorialStep(
        1,
        4,
        'Movement & Shadow Cover',
        isTouch
          ? 'Tap or drag toward the glowing Pine Grove ahead. Dark pine groves give you Shadow Cover.'
          : 'Use WASD or Arrow Keys (or click) to walk into the glowing Pine Grove ahead for Shadow Cover.'
      );
    } else if (step === 2) {
      this.tutorialTarget = { x: 960, y: 830 };
      this.deps.overlay.showTutorialStep(
        2,
        4,
        'Patrol Sightlines & Safe-Houses',
        'Watch the patrol’s chalk sightline cone. Wait for an opening, then reach Pine Hollow Station to the right.'
      );
    } else if (step === 3) {
      this.tutorialTarget = { x: 340, y: 260 };
      this.deps.overlay.showTutorialStep(
        3,
        4,
        'Abolitionist Press',
        'Cross Timber Creek Bridge and visit the Eastern Press Relay (brick print-shop) to collect a Primary-Quote Card.'
      );
    } else if (step === 4) {
      this.tutorialTarget = { x: 1390, y: 190 };
      this.deps.overlay.showTutorialStep(
        4,
        4,
        'Reach the Northern Safe-House',
        'Now guide your group east to the Delaware Border Safe-House (★) to complete Chapter 1! Press [2] anytime for Coded Map.'
      );
    } else {
      this.tutorialStep = 0;
      this.tutorialTarget = null;
      this.deps.overlay.hideTutorial();
      this.deps.saveData.tutorialCompleted = true;
      this.deps.persistSave();
    }
  }

  skipTutorial(): void {
    this.tutorialStep = 0;
    this.tutorialTarget = null;
    this.deps.overlay.hideTutorial();
    this.deps.saveData.tutorialCompleted = true;
    this.deps.persistSave();
  }

  setModalPaused(paused: boolean): void {
    this.pausedByModal = paused;
    if (paused) {
      this.pointerTarget = null;
      this.isPointerDown = false;
    }
  }

  useLantern(): void {
    if (this.screenState !== 'playing' || this.pausedByModal) return;
    if (!this.chapter.startingKit.lanternUnlocked) return;
    this.deps.sound.unlock();
    this.lanternBright = !this.lanternBright;
    this.lanternPulseTimer = 0.9;
    this.deps.sound.playSfx('lantern', { volume: 0.75 });
    this.deps.overlay.showToast(
      this.lanternBright ? 'Lantern Bright — Signals nearby stations!' : 'Lantern Dimmed — Easier to stay hidden.'
    );

    // Check if near a signal post while turning lantern bright
    if (this.lanternBright) {
      this.checkSignalPosts();
    }
  }

  useCodedMap(): void {
    if (this.screenState !== 'playing' || this.pausedByModal) return;
    if (!this.chapter.startingKit.mapUnlocked || this.mapsCount <= 0 || this.mapRevealLeft > 0) return;
    this.deps.sound.unlock();
    this.mapsCount -= 1;
    this.mapRevealLeft = 8.0;
    this.deps.sound.playSfx('map', { volume: 0.8 });
    this.deps.overlay.showToast('Coded Map opened — Routes & patrol paths revealed for 8s!');
  }

  useTravelPass(): void {
    if (this.screenState !== 'playing' || this.pausedByModal) return;
    if (!this.chapter.startingKit.passUnlocked || this.passesCount <= 0 || this.passActiveLeft > 0) return;
    this.deps.sound.unlock();
    this.passesCount -= 1;
    this.passActiveLeft = 6.5;
    this.deps.sound.playSfx('pass', { volume: 0.8 });
    this.deps.overlay.showToast('Forged Travel Pass ready — Safe checkpoint passage for 6.5s!');
  }

  private checkSignalPosts(): void {
    for (const node of this.nodes) {
      if (node.def.type !== 'signal_post' || node.visited) continue;
      const dist = Phaser.Math.Distance.Between(this.playerX, this.playerY, node.def.x, node.def.y);
      if (dist <= 130 && node.def.activatesBridgeId) {
        node.visited = true;
        const bridge = this.bridges.find((b) => b.def.id === node.def.activatesBridgeId);
        if (bridge && !bridge.unlocked) {
          bridge.unlocked = true;
          this.drawStaticTerrain();
          this.score += 150;
          this.deps.sound.playSfx('chime', { volume: 0.85 });
          this.deps.overlay.showToast('Signal received! The Night Ferry has crossed the river.');
        }
      }
    }
  }

  private triggerExplanationOnce(id: string): void {
    if (this.deps.saveData.seenExplanations.includes(id)) return;
    const exp = SYSTEM_EXPLANATIONS[id];
    if (!exp) return;
    this.deps.saveData.seenExplanations.push(id);
    this.deps.persistSave();
    void this.deps.overlay.showExplanation(exp);
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSim(dt);
  }

  stepSim(dt: number): void {
    this.elapsedSec += dt;

    // Animate title stars when on title screen
    if (this.screenState === 'title') {
      for (const s of this.titleStars) {
        s.dot.setAlpha(0.35 + 0.55 * (0.5 + 0.5 * Math.sin(this.elapsedSec * s.speed + s.phase)));
      }
      return;
    }

    if (this.screenState !== 'playing' || this.pausedByModal || !this.chapter) {
      return;
    }

    // Timers
    if (this.mapRevealLeft > 0) this.mapRevealLeft = Math.max(0, this.mapRevealLeft - dt);
    if (this.passActiveLeft > 0) this.passActiveLeft = Math.max(0, this.passActiveLeft - dt);
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.lanternPulseTimer > 0) this.lanternPulseTimer = Math.max(0, this.lanternPulseTimer - dt);
    if (this.closeCallTetherTimer > 0) this.closeCallTetherTimer = Math.max(0, this.closeCallTetherTimer - dt);

    // 1. Player movement (Keyboard + Hardware Gamepad + Tap/Drag)
    let vx = 0;
    let vy = 0;
    if (this.cursors) {
      if (this.cursors.left.isDown || this.keys.A?.isDown) vx -= 1;
      if (this.cursors.right.isDown || this.keys.D?.isDown) vx += 1;
      if (this.cursors.up.isDown || this.keys.W?.isDown) vy -= 1;
      if (this.cursors.down.isDown || this.keys.S?.isDown) vy += 1;
    }

    // Hardware gamepad support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads?.[0];
    if (pad) {
      if (Math.abs(pad.axes[0] ?? 0) > 0.25) vx += pad.axes[0];
      if (Math.abs(pad.axes[1] ?? 0) > 0.25) vy += pad.axes[1];
    }

    if (vx !== 0 || vy !== 0) {
      this.pointerTarget = null;
      const len = Math.hypot(vx, vy);
      vx /= len;
      vy /= len;
    } else if (this.pointerTarget) {
      const dx = this.pointerTarget.x - this.playerX;
      const dy = this.pointerTarget.y - this.playerY;
      const dist = Math.hypot(dx, dy);
      if (dist > 10) {
        vx = dx / dist;
        vy = dy / dist;
      } else {
        this.pointerTarget = null;
      }
    }

    const speed = this.inCover ? 168 : 205;
    const nextX = Phaser.Math.Clamp(this.playerX + vx * speed * dt, 42, this.chapter.worldWidth - 42);
    const nextY = Phaser.Math.Clamp(this.playerY + vy * speed * dt, 42, this.chapter.worldHeight - 42);

    // River & Bridge collision check (sliding on X/Y independently)
    if (!this.isBlockedByWaterOrGate(nextX, this.playerY)) {
      this.playerX = nextX;
    }
    if (!this.isBlockedByWaterOrGate(this.playerX, nextY)) {
      this.playerY = nextY;
    }

    const isMoving = Math.abs(vx) > 0.05 || Math.abs(vy) > 0.05;
    if (vx > 0.1) this.playerFacing = 1;
    else if (vx < -0.1) this.playerFacing = -1;

    if (isMoving) {
      this.walkPhase += dt * 10;
    }
    this.deps.sound.tickFootstep(dt, isMoving);

    // 2. Check Shadow Cover
    this.inCover = false;
    for (const cz of this.chapter.coverZones) {
      if (Phaser.Math.Distance.Between(this.playerX, this.playerY, cz.x, cz.y) <= cz.radius - 6) {
        this.inCover = true;
        break;
      }
    }

    // 3. Update Conductor sprite & flickering lantern halo
    if (this.playerSprite && this.lanternGlow) {
      const bobY = isMoving ? Math.sin(this.walkPhase) * 3 : Math.sin(this.elapsedSec * 2.2) * 1.2;
      this.playerSprite.setPosition(this.playerX, this.playerY + bobY);
      this.playerSprite.setFlipX(this.playerFacing < 0);
      this.playerSprite.setAlpha(this.inCover ? 0.65 : this.invulnTimer > 0 ? 0.72 : 1.0);

      const flicker = Math.sin(this.elapsedSec * 14) * 0.04 + Math.cos(this.elapsedSec * 23) * 0.025;
      const baseScale = this.lanternBright ? 1.25 : this.inCover ? 0.48 : 0.78;
      this.lanternGlow.setPosition(this.playerX + this.playerFacing * 8, this.playerY + 6);
      this.lanternGlow.setScale(baseScale + flicker);
      this.lanternGlow.setAlpha(this.lanternBright ? 0.95 : this.inCover ? 0.42 : 0.72);
      if (this.passActiveLeft > 0) {
        this.lanternGlow.setTint(0x7ef0b5);
      } else {
        this.lanternGlow.clearTint();
      }
    }

    // 4. Update Patrols, Sightlines & Heartbeat Proximity
    let closestPatrolDist = Infinity;
    for (const p of this.patrols) {
      this.updatePatrol(p, dt);
      const d = Phaser.Math.Distance.Between(this.playerX, this.playerY, p.x, p.y);
      if (d < closestPatrolDist) closestPatrolDist = d;
    }

    // Trigger Sightlines explanation once when first approaching a patrol in Chapter 1
    if (closestPatrolDist < 290) {
      this.triggerExplanationOnce('sightlines');
    }

    // Heartbeat audio + subtle vignette pulse when a patrol is near
    const proximity01 = Phaser.Math.Clamp(1 - (closestPatrolDist - 70) / 240, 0, 1);
    if (this.deps.sound.tickHeartbeat(dt, proximity01)) {
      this.deps.overlay.pulseHeartbeat(proximity01);
    }

    // 5. Check Map Nodes & Interactive Tutorial milestones
    this.checkNodes();
    if (this.lanternBright) {
      this.checkSignalPosts();
    }
    this.updateTutorialProgress();

    // 6. Redraw dynamic overlays (chalk sightlines, coded routes, FX)
    this.drawDynamicGraphics();
    this.syncOverlayHud(closestPatrolDist < 260);
  }

  private isBlockedByWaterOrGate(x: number, y: number): boolean {
    // Check if inside an unlocked bridge first
    for (const b of this.bridges) {
      const d = b.def;
      if (x >= d.x && x <= d.x + d.width && y >= d.y && y <= d.y + d.height) {
        if (!b.unlocked) {
          this.deps.overlay.showToast('Use your Bright Lantern [1] at the Signal Post to call the ferry!');
          return true;
        }
        if (b.def.requiresPass && this.passActiveLeft <= 0) {
          this.deps.overlay.showToast('Checkpoint Guarded — Activate a Forged Travel Pass [3] to cross!');
          return true;
        }
        return false;
      }
    }

    // Otherwise check rivers
    for (const r of this.chapter.rivers) {
      if (x >= r.x && x <= r.x + r.width && y >= r.y && y <= r.y + r.height) {
        return true;
      }
    }
    return false;
  }

  private updatePatrol(p: RuntimePatrol, dt: number): void {
    const wps = p.def.waypoints;
    if (wps.length > 1) {
      if (p.pauseTimer > 0) {
        p.pauseTimer -= dt;
      } else {
        const target = wps[p.wpIndex];
        const dx = target.x - p.x;
        const dy = target.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= p.def.speed * dt + 2) {
          p.x = target.x;
          p.y = target.y;
          p.pauseTimer = p.def.pauseAtEndsSec ?? 0.5;
          if (wps.length === 2) {
            p.wpIndex = p.wpIndex === 0 ? 1 : 0;
          } else {
            p.wpIndex = (p.wpIndex + 1) % wps.length;
          }
        } else {
          const desiredAngle = Math.atan2(dy, dx);
          p.angle = Phaser.Math.Angle.RotateTo(p.angle, desiredAngle, dt * 4.5);
          p.x += (dx / dist) * p.def.speed * dt;
          p.y += (dy / dist) * p.def.speed * dt;
        }
      }
    }

    p.sprite.setPosition(p.x, p.y);
    p.sprite.setFlipX(Math.cos(p.angle) < 0);

    // Detection cone calculation
    const distToPlayer = Phaser.Math.Distance.Between(p.x, p.y, this.playerX, this.playerY);
    const effectiveRange = this.lanternBright
      ? p.def.visionRange * 1.28
      : this.inCover
        ? 46
        : p.def.visionRange;

    let spotted = false;
    if (this.invulnTimer <= 0 && distToPlayer <= effectiveRange) {
      const angleToPlayer = Math.atan2(this.playerY - p.y, this.playerX - p.x);
      const angleDiff = Math.abs(Phaser.Math.Angle.Wrap(angleToPlayer - p.angle));
      const halfCone = Phaser.Math.DegToRad(p.def.visionAngleDeg / 2);
      if (angleDiff <= halfCone || distToPlayer < 42) {
        spotted = true;
      }
    }

    if (spotted) {
      const rate = this.passActiveLeft > 0 ? 0.35 : 1.55;
      p.suspicion = Math.min(1, p.suspicion + dt * rate);
      p.wasAlerting = true;
      if (p.suspicion >= 1) {
        this.onPlayerSpotted(p);
      }
    } else {
      // Close-call feedback when escaping right after a patrol started noticing you
      if (p.wasAlerting && p.suspicion > 0.25) {
        this.closeCallTetherTimer = 1.1;
        this.closeCallFrom = { x: p.x, y: p.y };
        this.score += 35;
        this.deps.overlay.showToast(
          this.inCover ? 'Close Call! Slipped into shadow cover (+35)' : 'Close Call! Evaded patrol sightline (+35)',
          1900
        );
      }
      p.wasAlerting = false;
      p.suspicion = Math.max(0, p.suspicion - dt * 0.9);
    }
  }

  private onPlayerSpotted(p: RuntimePatrol): void {
    p.suspicion = 0;
    p.wasAlerting = false;
    this.lives -= 1;
    this.invulnTimer = 2.4;
    this.pointerTarget = null;
    this.deps.sound.playSfx('alert', { volume: 0.85 });

    if (this.lives <= 0) {
      this.screenState = 'gameover';
      this.deps.overlay.showChapterResult({
        mode: 'loss',
        tag: 'Route Compromised',
        title: 'Regroup at the Last Station',
        summary: `A patrol spotted your lanterns along ${this.chapter.region}. Remember to dim your lantern near patrols and wait inside dark pine cover until their chalk sightlines sweep away.`,
        reflection:
          'Historical conductors often delayed crossings for hours or took secondary trails rather than risk being seen in open moonlight.',
      });
      return;
    }

    // Safely return to last Safe-House checkpoint
    this.playerX = this.checkpointPos.x;
    this.playerY = this.checkpointPos.y;
    this.lanternBright = false;
    this.deps.overlay.showToast(
      `Spotted! Regrouped at last Safe-House (${this.lives} Resolve left).`
    );
  }

  private checkNodes(): void {
    for (const n of this.nodes) {
      const dist = Phaser.Math.Distance.Between(this.playerX, this.playerY, n.def.x, n.def.y);
      if (dist > 64) continue;

      if (n.def.type === 'signal_post') {
        if (!n.visited && !this.lanternBright) {
          this.deps.overlay.showToast('Press [1] or tap Lantern to signal across the river!', 1800);
        }
        continue;
      }

      if (n.def.type === 'goal') {
        if (!n.visited) {
          n.visited = true;
          this.onChapterComplete();
        }
        continue;
      }

      if (n.visited) continue;
      n.visited = true;
      n.label.setColor('#7ef0b5');

      if (n.def.type === 'safehouse') {
        this.checkpointPos = { x: n.def.x, y: n.def.y + 42 };
        this.lives = 3;
        this.score += 150;
        this.deps.sound.playSfx('chime', { volume: 0.85 });
        this.deps.overlay.showToast(`Safe-House Reached: ${n.def.name} (Checkpoint Saved)`);
      } else if (n.def.type === 'printshop') {
        this.score += 200;
        this.deps.sound.playSfx('chime', { volume: 0.9 });
        this.deps.overlay.showToast(`Abolitionist Press Visited: ${n.def.name}`);
      } else if (n.def.type === 'supply_cache') {
        if (n.def.supplyGrant?.maps) this.mapsCount += n.def.supplyGrant.maps;
        if (n.def.supplyGrant?.passes) this.passesCount += n.def.supplyGrant.passes;
        this.score += 100;
        this.deps.sound.playSfx('map', { volume: 0.8 });
        this.deps.overlay.showToast(`Supplies gathered at ${n.def.name}!`);
      }

      // Show node explanation first (if unseen), then primary-quote card
      const showNodeModals = async () => {
        if (n.def.explanationId && !this.deps.saveData.seenExplanations.includes(n.def.explanationId)) {
          const exp = SYSTEM_EXPLANATIONS[n.def.explanationId];
          if (exp) {
            this.deps.saveData.seenExplanations.push(n.def.explanationId);
            this.deps.persistSave();
            await this.deps.overlay.showExplanation(exp);
          }
        }
        if (n.def.quoteId) {
          const q = PRIMARY_QUOTES[n.def.quoteId];
          if (q) {
            if (!this.deps.saveData.collectedQuoteIds.includes(q.id)) {
              this.deps.saveData.collectedQuoteIds.push(q.id);
              this.deps.persistSave();
            }
            await this.deps.overlay.showQuote(q);
          }
        }
      };
      void showNodeModals();
    }
  }

  private updateTutorialProgress(): void {
    if (this.tutorialStep === 0 || this.chapter.id !== 1) return;

    if (this.tutorialStep === 1 && this.inCover) {
      this.deps.sound.playSfx('chime', { volume: 0.65 });
      this.startTutorialStep(2);
    } else if (this.tutorialStep === 2) {
      const safe = this.nodes.find((n) => n.def.id === 'ch1_mid_safe');
      if (safe?.visited) {
        this.startTutorialStep(3);
      }
    } else if (this.tutorialStep === 3) {
      const print = this.nodes.find((n) => n.def.id === 'ch1_print');
      if (print?.visited) {
        this.startTutorialStep(4);
      }
    }
  }

  private onChapterComplete(): void {
    this.score += 300 + this.lives * 50;
    this.deps.sound.playSfx('victory', { volume: 0.9 });

    if (this.chapter.id === 1) {
      this.deps.saveData.tutorialCompleted = true;
      this.deps.overlay.hideTutorial();
    }

    const nextUnlocked = Math.min(CHAPTERS.length, this.chapter.id + 1);
    if (nextUnlocked > this.deps.saveData.unlockedChapter) {
      this.deps.saveData.unlockedChapter = nextUnlocked;
    }
    if (this.score > this.deps.saveData.highScore) {
      this.deps.saveData.highScore = this.score;
    }
    this.deps.persistSave();

    const isFinal = this.chapter.id >= CHAPTERS.length;
    this.screenState = isFinal ? 'victory' : 'playing';

    this.deps.overlay.showChapterResult({
      mode: isFinal ? 'campaign_win' : 'chapter_win',
      tag: isFinal ? 'All Routes Mapped · Freedom Reached' : `Chapter ${this.chapter.id} Complete`,
      title: isFinal ? 'The North Star Shines Bright' : `${this.chapter.title} Cleared`,
      summary: `Score: ${this.score} · Primary Quotes Collected: ${this.deps.saveData.collectedQuoteIds.length}/${Object.keys(PRIMARY_QUOTES).length}.`,
      reflection: this.chapter.reflection,
    });
  }

  private drawDynamicGraphics(): void {
    if (!this.sightGfx || !this.routeGfx || !this.fxGfx) return;

    // 1. Faint chalk-mark sightlines for patrols
    const sg = this.sightGfx;
    sg.clear();
    for (const p of this.patrols) {
      const range = this.lanternBright ? p.def.visionRange * 1.28 : p.def.visionRange;
      const half = Phaser.Math.DegToRad(p.def.visionAngleDeg / 2);
      const a0 = p.angle - half;
      const a1 = p.angle + half;

      // Translucent warm-chalk sweep
      const alertTint = p.suspicion > 0.15 ? 0xe06a5c : 0xe9eef5;
      const fillAlpha = p.suspicion > 0.15 ? 0.16 + p.suspicion * 0.22 : 0.09;
      sg.fillStyle(alertTint, fillAlpha);
      sg.beginPath();
      sg.moveTo(p.x, p.y);
      sg.arc(p.x, p.y, range, a0, a1, false);
      sg.closePath();
      sg.fillPath();

      // Faint chalk-mark dashed boundary lines
      sg.lineStyle(1.6, alertTint, p.suspicion > 0.15 ? 0.72 : 0.36);
      this.drawDashedLine(sg, p.x, p.y, p.x + Math.cos(a0) * range, p.y + Math.sin(a0) * range, 10, 8);
      this.drawDashedLine(sg, p.x, p.y, p.x + Math.cos(a1) * range, p.y + Math.sin(a1) * range, 10, 8);

      // Subtle outer chalk arc
      sg.lineStyle(1.2, alertTint, 0.28);
      sg.beginPath();
      sg.arc(p.x, p.y, range, a0, a1, false);
      sg.strokePath();

      // Suspicion progress arc above patrol when noticing player
      if (p.suspicion > 0.05) {
        sg.lineStyle(3.5, 0xe06a5c, 0.9);
        sg.beginPath();
        sg.arc(p.x, p.y - 34, 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p.suspicion, false);
        sg.strokePath();
      }
    }

    // 2. Coded Map routes & Node pulsing beacons
    const rg = this.routeGfx;
    rg.clear();

    // Node beacon rings
    const pulse = 0.5 + 0.5 * Math.sin(this.elapsedSec * 3.2);
    for (const n of this.nodes) {
      const r = n.visited ? 38 : 42 + pulse * 8;
      rg.lineStyle(2, n.visited ? 0x6ec49c : n.ringColor, n.visited ? 0.45 : 0.65);
      rg.strokeCircle(n.def.x, n.def.y, r);
    }

    // Coded Map active reveal: show full dotted starlight trail + patrol waypoint paths
    if (this.mapRevealLeft > 0) {
      rg.lineStyle(2.5, 0xf0b85a, 0.72);
      for (const path of this.chapter.routeHints) {
        for (let i = 0; i < path.length - 1; i++) {
          this.drawDashedLine(rg, path[i].x, path[i].y, path[i + 1].x, path[i + 1].y, 12, 10);
        }
      }
      rg.lineStyle(1.8, 0xe06a5c, 0.55);
      for (const p of this.patrols) {
        const wps = p.def.waypoints;
        for (let i = 0; i < wps.length; i++) {
          const next = wps[(i + 1) % wps.length];
          if (wps.length === 2 && i === 1) break;
          this.drawDashedLine(rg, wps[i].x, wps[i].y, next.x, next.y, 8, 8);
        }
      }
    }

    // Tutorial target pulsing ring
    if (this.tutorialTarget) {
      rg.lineStyle(3, 0xffe28a, 0.85);
      rg.strokeCircle(this.tutorialTarget.x, this.tutorialTarget.y, 34 + pulse * 14);
    }

    // 3. Foreground FX (Lantern signal wave, close-call chalk tether, tap waypoint, North Star pointer)
    const fg = this.fxGfx;
    fg.clear();

    if (this.lanternPulseTimer > 0) {
      const t = 1 - this.lanternPulseTimer / 0.9;
      fg.lineStyle(3, 0xf5c96e, (1 - t) * 0.85);
      fg.strokeCircle(this.playerX, this.playerY, 30 + t * 145);
    }

    if (this.closeCallTetherTimer > 0 && this.closeCallFrom) {
      const a = Math.min(1, this.closeCallTetherTimer);
      fg.lineStyle(2, 0xf7f3e8, a * 0.85);
      this.drawDashedLine(fg, this.closeCallFrom.x, this.closeCallFrom.y, this.playerX, this.playerY, 7, 7);
    }

    if (this.pointerTarget) {
      fg.lineStyle(2, 0xf0b85a, 0.7);
      fg.strokeCircle(this.pointerTarget.x, this.pointerTarget.y, 10 + pulse * 5);
    }

    // Subtle North Star directional chevron around player pointing to next unvisited goal/target
    const compassTarget = this.getCompassTarget();
    if (compassTarget) {
      const ang = Math.atan2(compassTarget.y - this.playerY, compassTarget.x - this.playerX);
      const dist = Phaser.Math.Distance.Between(this.playerX, this.playerY, compassTarget.x, compassTarget.y);
      if (dist > 130) {
        const cx = this.playerX + Math.cos(ang) * 48;
        const cy = this.playerY + Math.sin(ang) * 48;
        fg.fillStyle(0xf5d482, 0.85);
        fg.fillTriangle(
          cx + Math.cos(ang) * 9,
          cy + Math.sin(ang) * 9,
          cx + Math.cos(ang + 2.4) * 7,
          cy + Math.sin(ang + 2.4) * 7,
          cx + Math.cos(ang - 2.4) * 7,
          cy + Math.sin(ang - 2.4) * 7
        );
      }
    }
  }

  private getCompassTarget(): Vec2 | null {
    if (this.tutorialTarget) return this.tutorialTarget;
    const goal = this.nodes.find((n) => n.def.type === 'goal');
    return goal ? { x: goal.def.x, y: goal.def.y } : null;
  }

  private drawDashedLine(
    g: Phaser.GameObjects.Graphics,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    dash: number,
    gap: number
  ): void {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 1) return;
    const ux = dx / len;
    const uy = dy / len;
    let d = 0;
    g.beginPath();
    while (d < len) {
      const end = Math.min(d + dash, len);
      g.moveTo(x1 + ux * d, y1 + uy * d);
      g.lineTo(x1 + ux * end, y1 + uy * end);
      d += dash + gap;
    }
    g.strokePath();
  }

  private syncOverlayHud(nearPatrol: boolean): void {
    if (!this.chapter) return;
    this.deps.overlay.updateHud(this.getStateSnapshot(), nearPatrol, {
      lantern: this.chapter.startingKit.lanternUnlocked,
      map: this.chapter.startingKit.mapUnlocked,
      pass: this.chapter.startingKit.passUnlocked,
    });
  }

  getStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screenState,
      score: this.score,
      lives: this.lives,
      chapter: this.chapter?.id ?? 1,
      tutorialStep: this.tutorialStep,
      quotesCollected: this.deps.saveData.collectedQuoteIds.length,
      totalQuotes: Object.keys(PRIMARY_QUOTES).length,
      inCover: this.inCover,
      lanternBright: this.lanternBright,
      mapRevealLeft: Number(this.mapRevealLeft.toFixed(2)),
      passActiveLeft: Number(this.passActiveLeft.toFixed(2)),
      mapsCount: this.mapsCount,
      passesCount: this.passesCount,
      player: {
        x: Math.round(this.playerX),
        y: Math.round(this.playerY),
      },
    };
  }

  nextChapter(): void {
    const next = Math.min(CHAPTERS.length, (this.chapter?.id ?? 1) + 1);
    this.startChapter(next);
  }

  retryChapter(): void {
    this.startChapter(this.chapter?.id ?? 1);
  }
}
