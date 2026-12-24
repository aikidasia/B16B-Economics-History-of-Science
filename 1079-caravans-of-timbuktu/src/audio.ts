import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class GameAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.72,
      muteStorageKey: 'caravans_timbuktu_muted',
      defaultSfxMinGapMs: 70,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load({
        bgm: 'assets/audio/desert_theme.mp3',
        click: 'assets/audio/sfx_click.wav',
        coin: 'assets/audio/sfx_coin.wav',
        caravan: 'assets/audio/sfx_caravan.wav',
        water: 'assets/audio/sfx_water.wav',
        sandstorm: 'assets/audio/sfx_sandstorm.wav',
        scroll: 'assets/audio/sfx_scroll.wav',
        alert: 'assets/audio/sfx_alert.wav',
        victory: 'assets/audio/sfx_victory.wav',
      });
    } catch {
      // Non-fatal in headless environments without audio codec support
    }
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
    }
  }

  play(key: 'click' | 'coin' | 'caravan' | 'water' | 'sandstorm' | 'scroll' | 'alert' | 'victory'): void {
    this.audio.playSfx(key, { jitter: 0.05 });
  }

  toggleMute(): boolean {
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  dispose(): void {
    this.audio.dispose();
  }
}
