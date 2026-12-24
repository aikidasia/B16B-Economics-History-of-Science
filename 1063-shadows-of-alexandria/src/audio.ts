import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey = 'tick' | 'click' | 'splash' | 'scroll' | 'chime' | 'badge' | 'wrong';

class GameAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.72,
      muteStorageKey: 'shadows_alexandria_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/bgm_mediterranean.mp3',
      tick: 'assets/audio/sfx_tick.wav',
      click: 'assets/audio/sfx_click.wav',
      splash: 'assets/audio/sfx_splash.wav',
      scroll: 'assets/audio/sfx_scroll.wav',
      chime: 'assets/audio/sfx_chime.wav',
      badge: 'assets/audio/sfx_badge.wav',
      wrong: 'assets/audio/sfx_wrong.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, fadeMs: 600 });
    }
  }

  play(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number; minGapMs?: number }): void {
    this.manager.unlock();
    this.manager.playSfx(key, opts);
  }

  toggleMute(): boolean {
    return this.manager.toggleMute();
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }
}

export const gameAudio = new GameAudio();
