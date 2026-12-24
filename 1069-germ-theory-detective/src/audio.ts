import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'pin_thud'
  | 'water_collect'
  | 'pump_remove'
  | 'glass_clink'
  | 'boil_bubble'
  | 'focus_click'
  | 'discovery_chime'
  | 'page_turn'
  | 'error_buzz';

const TRACKS: Record<string, string> = {
  bgm_theme: 'assets/audio/victorian_theme.mp3',
  pin_thud: 'assets/audio/pin_thud.wav',
  water_collect: 'assets/audio/water_collect.wav',
  pump_remove: 'assets/audio/pump_remove.wav',
  glass_clink: 'assets/audio/glass_clink.wav',
  boil_bubble: 'assets/audio/boil_bubble.wav',
  focus_click: 'assets/audio/focus_click.wav',
  discovery_chime: 'assets/audio/discovery_chime.wav',
  page_turn: 'assets/audio/page_turn.wav',
  error_buzz: 'assets/audio/error_buzz.wav',
};

export class GameAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.72,
      muteStorageKey: 'germ_theory_detective_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    try {
      await this.manager.load(TRACKS);
      this.loaded = true;
    } catch {
      // Non-fatal in headless or audio-restricted environments
    }
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm_theme', { loop: true, volume: 0.28, fadeMs: 600 });
    }
  }

  play(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    this.manager.unlock();
    this.manager.playSfx(key, opts);
  }

  toggleMute(): boolean {
    this.manager.unlock();
    return this.manager.toggleMute();
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }
}
