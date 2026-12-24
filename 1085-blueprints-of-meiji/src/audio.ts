import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey = 'stamp' | 'coin' | 'telegraph' | 'alert' | 'milestone';

class MeijiAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'meiji_blueprints_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/meiji_bgm.mp3',
      stamp: 'assets/audio/stamp.wav',
      coin: 'assets/audio/coin_click.wav',
      telegraph: 'assets/audio/telegraph.wav',
      alert: 'assets/audio/alert_bell.wav',
      milestone: 'assets/audio/milestone.wav',
    });
  }

  unlockAndStartBgm(): void {
    void this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  playSfx(key: SfxKey, rate = 1.0): void {
    this.manager.playSfx(key, { rate, jitter: 0.04 });
  }

  toggleMute(): boolean {
    const muted = this.manager.toggleMute();
    if (!muted && !this.bgmStarted) {
      this.unlockAndStartBgm();
    }
    return muted;
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }
}

export const meijiAudio = new MeijiAudio();
