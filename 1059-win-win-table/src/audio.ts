import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'click'
  | 'card_flip'
  | 'insight'
  | 'trust_up'
  | 'trust_down'
  | 'deal_win'
  | 'deal_fail';

export class GameAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.55,
      muteStorageKey: 'winwin_table_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load({
        bgm: 'assets/audio/boardroom_bgm.mp3',
        click: 'assets/audio/sfx_click.wav',
        card_flip: 'assets/audio/sfx_card_flip.wav',
        insight: 'assets/audio/sfx_insight.wav',
        trust_up: 'assets/audio/sfx_trust_up.wav',
        trust_down: 'assets/audio/sfx_trust_down.wav',
        deal_win: 'assets/audio/sfx_deal_win.wav',
        deal_fail: 'assets/audio/sfx_deal_fail.wav',
      });
    } catch {
      // Ignore audio load errors in headless environments
    }
  }

  unlockAndStartBgm(): void {
    try {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm('bgm', { loop: true, volume: 0.26, fadeMs: 600 });
      }
    } catch {
      // Ignore if audio context cannot unlock yet
    }
  }

  playSfx(key: SfxKey, opts?: { volume?: number; rate?: number }): void {
    try {
      this.audio.playSfx(key, {
        volume: opts?.volume ?? 0.65,
        rate: opts?.rate ?? 1,
        jitter: 0.03,
      });
    } catch {
      // Ignore if not unlocked
    }
  }

  toggleMute(): boolean {
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }
}
