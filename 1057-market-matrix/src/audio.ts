import { createAudio, AudioManager } from '@pillowfort/web-kit/audio';

export type SfxName = 'click' | 'slider' | 'popup' | 'nash' | 'pass' | 'fail' | 'unlock';

class SoundController {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.24,
      sfxVolume: 0.65,
      muteStorageKey: 'market_matrix_muted',
      defaultSfxMinGapMs: 45
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/bgm_treaty_table.mp3',
      click: 'assets/audio/sfx_click.wav',
      slider: 'assets/audio/sfx_slider.wav',
      popup: 'assets/audio/sfx_popup.wav',
      nash: 'assets/audio/sfx_nash.wav',
      pass: 'assets/audio/sfx_pass.wav',
      fail: 'assets/audio/sfx_fail.wav',
      unlock: 'assets/audio/sfx_unlock.wav'
    });
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.24, fadeMs: 600 });
    }
  }

  play(sfx: SfxName): void {
    this.audio.unlock();
    this.audio.playSfx(sfx, {
      volume: sfx === 'slider' ? 0.35 : 0.72,
      jitter: sfx === 'click' || sfx === 'slider' ? 0.04 : 0
    });
  }

  toggleMute(): boolean {
    this.audio.unlock();
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }
}

export const sound = new SoundController();
