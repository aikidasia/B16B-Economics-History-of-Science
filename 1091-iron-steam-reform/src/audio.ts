import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'rail'
  | 'pipe'
  | 'build'
  | 'coin'
  | 'steam'
  | 'alarm'
  | 'reform'
  | 'click';

export class GameAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.3,
      sfxVolume: 0.65,
      muteStorageKey: 'iron_steam_reform_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.manager.load({
        bgm: 'assets/audio/bgm_industrial.mp3',
        rail: 'assets/audio/sfx_rail.wav',
        pipe: 'assets/audio/sfx_pipe.wav',
        build: 'assets/audio/sfx_build.wav',
        coin: 'assets/audio/sfx_coin.wav',
        steam: 'assets/audio/sfx_steam.wav',
        alarm: 'assets/audio/sfx_alarm.wav',
        reform: 'assets/audio/sfx_reform.wav',
        click: 'assets/audio/sfx_click.wav',
      });
    } catch {
      // Non-fatal in headless or muted environments
    }
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.3, fadeMs: 600 });
    }
  }

  public play(key: SfxKey, volume = 0.7): void {
    this.manager.playSfx(key, {
      volume,
      jitter: key === 'rail' || key === 'pipe' ? 0.08 : 0.03,
      minGapMs: key === 'coin' ? 280 : 55,
    });
  }

  public toggleMute(): boolean {
    return this.manager.toggleMute();
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  public dispose(): void {
    this.manager.dispose();
  }
}
