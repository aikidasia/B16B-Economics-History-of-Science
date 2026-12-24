import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey = 'paper' | 'stamp' | 'dispatch' | 'milestone' | 'click' | 'alert';

export class SoundController {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'boycott_to_ballot_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load({
        bgm: 'assets/audio/bgm_underscore.mp3',
        paper: 'assets/audio/sfx_paper.wav',
        stamp: 'assets/audio/sfx_stamp.wav',
        dispatch: 'assets/audio/sfx_dispatch.wav',
        milestone: 'assets/audio/sfx_milestone.wav',
        click: 'assets/audio/sfx_click.wav',
        alert: 'assets/audio/sfx_alert.wav',
      });
    } catch {
      // Non-fatal if audio decode fails in headless environments
    }
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  play(key: SfxKey): void {
    this.audio.unlock();
    this.audio.playSfx(key, { jitter: 0.04 });
  }

  toggleMute(): boolean {
    this.audio.unlock();
    return this.audio.toggleMute();
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  dispose(): void {
    this.audio.dispose();
  }
}
