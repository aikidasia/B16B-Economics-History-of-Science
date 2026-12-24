import { createAudio, type AudioManager as KitAudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'click'
  | 'seal'
  | 'build'
  | 'storm_horn'
  | 'battle_drum'
  | 'phase'
  | 'victory'
  | 'defeat';

export class GameAudio {
  private kit: KitAudioManager;
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;
  private bgmStarted = false;

  constructor() {
    this.kit = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.65,
      muteStorageKey: 'haiti1804_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    if (this.loadingPromise) return this.loadingPromise;
    this.loadingPromise = this.kit
      .load({
        bgm: 'assets/audio/bgm_caribbean_chronicle.mp3',
        click: 'assets/audio/sfx_click.wav',
        seal: 'assets/audio/sfx_seal.wav',
        build: 'assets/audio/sfx_build.wav',
        storm_horn: 'assets/audio/sfx_storm_horn.wav',
        battle_drum: 'assets/audio/sfx_battle_drum.wav',
        phase: 'assets/audio/sfx_phase.wav',
        victory: 'assets/audio/sfx_victory.wav',
        defeat: 'assets/audio/sfx_defeat.wav',
      })
      .then(() => {
        this.loaded = true;
      })
      .catch(() => {
        // Non-fatal in headless environments without audio codecs
      });
    return this.loadingPromise;
  }

  public unlockAndStartBgm(): void {
    this.kit.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      void this.preload().then(() => {
        if (!this.kit.isMuted()) {
          this.kit.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
        }
      });
    }
  }

  public playSfx(key: SfxKey, opts?: { volume?: number; jitter?: number }): void {
    this.kit.unlock();
    if (!this.loaded) {
      void this.preload().then(() => {
        this.kit.playSfx(key, opts);
      });
      return;
    }
    this.kit.playSfx(key, opts);
  }

  public toggleMute(): boolean {
    this.kit.unlock();
    const muted = this.kit.toggleMute();
    if (!muted && this.bgmStarted) {
      this.kit.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 300 });
    }
    return muted;
  }

  public isMuted(): boolean {
    return this.kit.isMuted();
  }
}
