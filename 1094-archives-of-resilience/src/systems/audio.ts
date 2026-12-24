import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class MuseumAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.6,
      muteStorageKey: 'archives_resilience_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/museum_ambient.mp3',
      click: 'assets/audio/sfx_click.wav',
      parchment: 'assets/audio/sfx_parchment.wav',
      chime: 'assets/audio/sfx_chime.wav',
      hover: 'assets/audio/sfx_hover.wav',
      retry: 'assets/audio/sfx_retry.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  playClick(): void {
    this.audio.playSfx('click', { volume: 0.55, jitter: 0.04 });
  }

  playParchment(): void {
    this.audio.playSfx('parchment', { volume: 0.52, jitter: 0.05 });
  }

  playChime(): void {
    this.audio.playSfx('chime', { volume: 0.72 });
  }

  playHover(): void {
    this.audio.playSfx('hover', { volume: 0.25, minGapMs: 160 });
  }

  playRetry(): void {
    this.audio.playSfx('retry', { volume: 0.48 });
  }

  toggleMute(): boolean {
    return this.audio.toggleMute();
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  dispose(): void {
    this.audio.dispose();
  }
}
