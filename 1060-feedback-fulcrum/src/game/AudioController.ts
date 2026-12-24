import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey = 'select' | 'good' | 'warn' | 'popup' | 'step' | 'trophy';

export class AudioController {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.55,
      muteStorageKey: 'feedback_fulcrum_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/bgm_studio.mp3',
      select: 'assets/audio/sfx_select.wav',
      good: 'assets/audio/sfx_good.wav',
      warn: 'assets/audio/sfx_warn.wav',
      popup: 'assets/audio/sfx_popup.wav',
      step: 'assets/audio/sfx_step.wav',
      trophy: 'assets/audio/sfx_trophy.wav',
    });
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 900 });
    }
  }

  public playSfx(key: SfxKey): void {
    this.audio.unlock();
    this.audio.playSfx(key, { jitter: 0.03 });
  }

  public toggleMute(): boolean {
    const next = this.audio.toggleMute();
    if (!next && !this.bgmStarted) {
      this.unlockAndStartBgm();
    }
    return next;
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public dispose(): void {
    this.audio.dispose();
  }
}
