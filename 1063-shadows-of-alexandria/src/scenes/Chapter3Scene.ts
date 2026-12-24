import Phaser from 'phaser';
import { gameAudio } from '../audio';
import { LIBRARY_SCROLLS, LIBRARY_WINGS } from '../content';
import { gameState } from '../state';
import { LibraryWing } from '../types';
import { ui } from '../ui';

interface WingSlot {
  wing: LibraryWing;
  rect: Phaser.Geom.Rectangle;
  zone: Phaser.GameObjects.Zone;
  titleText: Phaser.GameObjects.Text;
  descText: Phaser.GameObjects.Text;
  countText: Phaser.GameObjects.Text;
  count: number;
  hovered: boolean;
}

export class Chapter3Scene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private gfx!: Phaser.GameObjects.Graphics;
  private scrollSprite!: Phaser.GameObjects.Image;
  private scrollTitleText!: Phaser.GameObjects.Text;
  private scrollExcerptText!: Phaser.GameObjects.Text;
  private progressText!: Phaser.GameObjects.Text;
  private wingSlots: WingSlot[] = [];

  private currentIndex = 0;
  private homeX = 0;
  private homeY = 0;
  private cardRect = new Phaser.Geom.Rectangle(0, 0, 420, 170);
  private completed = false;
  private dragging = false;

  constructor() {
    super({ key: 'Chapter3Scene' });
  }

  create(): void {
    this.currentIndex = 0;
    this.completed = false;
    this.dragging = false;
    this.wingSlots = [];

    this.bg = this.add.image(0, 0, 'bg_library').setOrigin(0.5);
    this.gfx = this.add.graphics();

    this.progressText = this.add
      .text(0, 0, 'Scroll 1 of 6', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#184a68',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.scrollTitleText = this.add
      .text(0, 0, '', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '22px',
        color: '#5a2415',
        fontStyle: 'bold',
        align: 'center',
      })
      .setOrigin(0.5);

    this.scrollExcerptText = this.add
      .text(0, 0, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '15px',
        color: '#2c2117',
        align: 'center',
        wordWrap: { width: 420 },
      })
      .setOrigin(0.5);

    // Three Library Wing Alcoves
    const wings: LibraryWing[] = ['astronomy', 'physics', 'geography'];
    for (const wing of wings) {
      const meta = LIBRARY_WINGS[wing];
      const zone = this.add.zone(0, 0, 200, 120).setInteractive({ cursor: 'pointer' });
      const titleText = this.add
        .text(0, 0, meta.name, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '18px',
          color: '#fffaf0',
          fontStyle: 'bold',
          align: 'center',
        })
        .setOrigin(0.5);
      const descText = this.add
        .text(0, 0, meta.desc, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '12px',
          color: '#2c2117',
          align: 'center',
          wordWrap: { width: 180 },
        })
        .setOrigin(0.5);
      const countText = this.add
        .text(0, 0, '0 / 2 scrolls', {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '13px',
          color: '#5c4936',
          fontStyle: 'bold',
        })
        .setOrigin(0.5);

      const slot: WingSlot = {
        wing,
        rect: new Phaser.Geom.Rectangle(),
        zone,
        titleText,
        descText,
        countText,
        count: 0,
        hovered: false,
      };

      zone.on('pointerover', () => {
        slot.hovered = true;
      });
      zone.on('pointerout', () => {
        slot.hovered = false;
      });
      zone.on('pointerdown', () => {
        if (ui.isModalOpen() || this.completed) return;
        this.attemptCatalog(wing);
      });

      this.wingSlots.push(slot);
    }

    // Draggable papyrus scroll sprite
    this.scrollSprite = this.add
      .image(0, 0, 'scroll_rolled')
      .setOrigin(0.5)
      .setDepth(12)
      .setInteractive({ cursor: 'grab', draggable: true });

    this.scrollSprite.on('dragstart', () => {
      if (ui.isModalOpen() || this.completed) return;
      this.dragging = true;
      gameAudio.play('scroll', { volume: 0.55 });
    });

    this.scrollSprite.on('drag', (_pointer: Phaser.Input.Pointer, dragX: number, dragY: number) => {
      if (!this.dragging || ui.isModalOpen()) return;
      this.scrollSprite.setPosition(dragX, dragY);
      for (const s of this.wingSlots) {
        s.hovered = s.rect.contains(dragX, dragY);
      }
    });

    this.scrollSprite.on('dragend', () => {
      if (!this.dragging) return;
      this.dragging = false;
      const hit = this.wingSlots.find((s) => s.rect.contains(this.scrollSprite.x, this.scrollSprite.y));
      for (const s of this.wingSlots) s.hovered = false;
      if (hit) {
        this.attemptCatalog(hit.wing);
      } else {
        this.snapScrollHome();
      }
    });

    this.setupDock();
    this.layout(this.scale.width, this.scale.height);
    this.loadCurrentScroll(true);

    const onResize = (size: Phaser.Structs.Size) => this.layout(size.width, size.height);
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });

    this.time.delayedCall(220, () => {
      ui.showConceptIfUnseen('library_classification');
    });
  }

  private setupDock(): void {
    ui.setDockContent(`
      <div class="dock-prompt" id="ch3-status"><strong>Great Library:</strong> Read the scroll's clue, then <strong>drag the scroll</strong> or <strong>tap the matching Library Wing</strong> below!</div>
      <button id="ch3-hint" class="btn btn-compact" type="button">Clue Hint</button>
    `);

    ui.getDockElement()
      .querySelector('#ch3-hint')
      ?.addEventListener('click', () => {
        if (ui.isModalOpen() || this.completed) return;
        const item = LIBRARY_SCROLLS[this.currentIndex];
        if (item) {
          gameAudio.play('click');
          ui.showToast(item.hint, 3400);
        }
      });
  }

  private loadCurrentScroll(immediate = false): void {
    if (this.currentIndex >= LIBRARY_SCROLLS.length) {
      this.completed = true;
      this.scrollSprite.setVisible(false);
      this.progressText.setText('All 6 Scrolls Cataloged!');
      this.scrollTitleText.setText('Great Library Catalog Complete');
      this.scrollExcerptText.setText('Every scientific discovery is organized and ready for future scholars.');
      return;
    }

    const item = LIBRARY_SCROLLS[this.currentIndex];
    this.progressText.setText(`Scroll ${this.currentIndex + 1} of ${LIBRARY_SCROLLS.length}`);
    this.scrollTitleText.setText(item.title);
    this.scrollExcerptText.setText(item.excerpt);
    this.scrollSprite.setVisible(true);
    if (immediate) {
      this.tweens.killTweensOf(this.scrollSprite);
      this.scrollSprite.setPosition(this.homeX, this.homeY);
    } else {
      this.snapScrollHome();
    }
  }

  private snapScrollHome(): void {
    this.tweens.killTweensOf(this.scrollSprite);
    this.tweens.add({
      targets: this.scrollSprite,
      x: this.homeX,
      y: this.homeY,
      duration: 240,
      ease: 'Back.easeOut',
    });
  }

  private attemptCatalog(chosenWing: LibraryWing): void {
    const item = LIBRARY_SCROLLS[this.currentIndex];
    if (!item) return;

    if (item.wing === chosenWing) {
      gameAudio.play('chime');
      const slot = this.wingSlots.find((s) => s.wing === chosenWing);
      if (slot) {
        slot.count += 1;
        slot.countText.setText(`${slot.count} / 2 scrolls`);
      }
      gameState.addScore(25);
      ui.showToast(item.learnedNote, 2600);

      // Quick flight animation into the chosen wing
      if (slot) {
        this.tweens.killTweensOf(this.scrollSprite);
        this.tweens.add({
          targets: this.scrollSprite,
          x: slot.rect.centerX,
          y: slot.rect.centerY,
          scale: 0.25,
          alpha: 0,
          duration: 240,
          onComplete: () => {
            this.currentIndex += 1;
            const targetScale = Math.min(130 / this.scrollSprite.width, 0.56);
            this.scrollSprite.setAlpha(1).setScale(targetScale);
            this.loadCurrentScroll();
            if (this.currentIndex >= LIBRARY_SCROLLS.length) {
              gameAudio.play('badge');
              gameState.awardBadge('master_librarian', 150);
              this.time.delayedCall(380, () => ui.openLibraryComplete());
            }
          },
        });
      }
    } else {
      gameAudio.play('wrong');
      ui.showToast(item.hint, 3200);
      this.snapScrollHome();
    }
  }

  private layout(w: number, h: number): void {
    if (!this.bg) return;
    const scale = Math.max(w / this.bg.width, h / this.bg.height);
    this.bg.setPosition(w * 0.5, h * 0.5).setScale(scale);

    const isPortrait = h > w * 1.05;
    const topSafe = isPortrait ? 104 : 76;
    const bottomSafe = isPortrait ? 124 : 94;
    const usableH = Math.max(260, h - topSafe - bottomSafe);
    const padX = Math.max(14, w * 0.04);

    // Top reading lectern card
    const cardW = Math.min(620, w - padX * 2);
    const cardH = Math.min(190, usableH * (isPortrait ? 0.36 : 0.44));
    const cardX = (w - cardW) * 0.5;
    const cardY = topSafe + 8;
    this.cardRect.setTo(cardX, cardY, cardW, cardH);

    this.progressText.setPosition(w * 0.5, cardY + 18).setFontSize(w < 540 ? 12 : 14);
    this.scrollTitleText.setPosition(w * 0.5, cardY + 46).setFontSize(w < 540 ? 17 : 21);
    this.scrollExcerptText
      .setPosition(w * 0.5, cardY + 92)
      .setFontSize(w < 540 ? 13 : 15)
      .setWordWrapWidth(cardW - 36);

    this.homeX = w * 0.5;
    this.homeY = cardY + cardH - 26;
    const scrollScale = Math.min(130 / this.scrollSprite.width, w < 540 ? 0.42 : 0.54);
    this.scrollSprite.setScale(scrollScale);
    if (!this.dragging) {
      this.scrollSprite.setPosition(this.homeX, this.homeY);
    }

    // Bottom 3 Library Wing Alcoves
    const wingsTopY = cardY + cardH + (isPortrait ? 20 : 28);
    const wingsAvailH = Math.max(116, topSafe + usableH - wingsTopY - 8);

    if (isPortrait) {
      const slotH = Math.min(92, (wingsAvailH - 16) / 3);
      const slotW = w - padX * 2;
      this.wingSlots.forEach((s, i) => {
        const sy = wingsTopY + i * (slotH + 8);
        s.rect.setTo(padX, sy, slotW, slotH);
        s.zone.setPosition(s.rect.centerX, s.rect.centerY).setSize(slotW, slotH);
        s.titleText.setPosition(s.rect.centerX, sy + 20).setFontSize(15);
        s.descText.setPosition(s.rect.centerX, sy + 48).setFontSize(12).setWordWrapWidth(slotW - 24);
        s.countText.setPosition(s.rect.centerX, sy + slotH - 14).setFontSize(12);
      });
    } else {
      const gap = 16;
      const slotW = Math.min(280, (w - padX * 2 - gap * 2) / 3);
      const totalW = slotW * 3 + gap * 2;
      const startX = (w - totalW) * 0.5;
      const slotH = Math.min(176, wingsAvailH);

      this.wingSlots.forEach((s, i) => {
        const sx = startX + i * (slotW + gap);
        s.rect.setTo(sx, wingsTopY, slotW, slotH);
        s.zone.setPosition(s.rect.centerX, s.rect.centerY).setSize(slotW, slotH);
        s.titleText.setPosition(s.rect.centerX, wingsTopY + 24).setFontSize(w < 860 ? 14 : 17);
        s.descText.setPosition(s.rect.centerX, wingsTopY + slotH * 0.55).setFontSize(w < 860 ? 11 : 13).setWordWrapWidth(slotW - 22);
        s.countText.setPosition(s.rect.centerX, wingsTopY + slotH - 20).setFontSize(13);
      });
    }
  }

  update(): void {
    this.gfx.clear();

    // Draw central reading lectern papyrus card
    this.gfx.fillStyle(0xfbf4e2, 0.94);
    this.gfx.fillRoundedRect(this.cardRect.x, this.cardRect.y, this.cardRect.width, this.cardRect.height, 14);
    this.gfx.lineStyle(2.5, 0xa67c47, 1);
    this.gfx.strokeRoundedRect(this.cardRect.x, this.cardRect.y, this.cardRect.width, this.cardRect.height, 14);

    // Draw the 3 Library Wing Alcoves
    for (const s of this.wingSlots) {
      const meta = LIBRARY_WINGS[s.wing];
      const r = s.rect;

      this.gfx.fillStyle(s.hovered ? 0xfff8df : 0xf7eed6, 0.94);
      this.gfx.fillRoundedRect(r.x, r.y, r.width, r.height, 14);

      // Colored wing header band
      const headerH = r.height < 100 ? 34 : 44;
      this.gfx.fillStyle(meta.color, 0.95);
      this.gfx.fillRoundedRect(r.x, r.y, r.width, headerH, { tl: 14, tr: 14, bl: 0, br: 0 });

      this.gfx.lineStyle(s.hovered ? 3.5 : 2.5, s.hovered ? 0xd99216 : 0x8f6b40, 1);
      this.gfx.strokeRoundedRect(r.x, r.y, r.width, r.height, 14);
    }
  }
}
