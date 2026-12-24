import { createAudio } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'brick'
  | 'drain'
  | 'ripple'
  | 'alert'
  | 'celebrate'
  | 'weight_ok'
  | 'weight_err'
  | 'click';

class AudioController {
  private manager = createAudio({
    bgmVolume: 0.32,
    sfxVolume: 0.65,
    muteStorageKey: 'indus_grid_architect_muted',
    defaultSfxMinGapMs: 45,
  });

  private loaded = false;
  private bgmStarted = false;

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/bgm_indus.mp3',
      brick: 'assets/audio/sfx_brick.wav',
      drain: 'assets/audio/sfx_drain_place.wav',
      ripple: 'assets/audio/sfx_water_ripple.wav',
      alert: 'assets/audio/sfx_silt_alert.wav',
      celebrate: 'assets/audio/sfx_celebrate.wav',
      weight_ok: 'assets/audio/sfx_weight_ok.wav',
      weight_err: 'assets/audio/sfx_weight_err.wav',
      click: 'assets/audio/sfx_ui_click.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  playSfx(key: SfxKey, opts?: { volume?: number; jitter?: number }): void {
    this.manager.unlock();
    this.manager.playSfx(key, {
      volume: opts?.volume ?? 0.85,
      jitter: opts?.jitter ?? 0.06,
    });
  }

  toggleMute(): boolean {
    this.manager.unlock();
    this.manager.toggleMute();
    return this.manager.isMuted();
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }
}

export const audio = new AudioController();
