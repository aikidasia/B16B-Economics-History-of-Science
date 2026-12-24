import Phaser from 'phaser';
import { gameAudio } from '../audio';
import { gameState } from '../state';
import { ui } from '../ui';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    this.load.image('bg_alexandria', 'assets/backgrounds/alexandria_bg.png');
    this.load.image('bg_bathhouse', 'assets/backgrounds/bathhouse_bg.png');
    this.load.image('bg_library', 'assets/backgrounds/library_bg.png');

    this.load.image('philosopher', 'assets/sprites/philosopher.png');
    this.load.image('crown', 'assets/sprites/crown.png');
    this.load.image('gold_bar', 'assets/sprites/gold_bar.png');
    this.load.image('scroll_rolled', 'assets/sprites/scroll_rolled.png');
  }

  create(): void {
    void gameAudio.init();
    void gameState.hydrate().then(() => {
      ui.setReady();
    });
    this.scene.start('TitleScene');
  }
}
