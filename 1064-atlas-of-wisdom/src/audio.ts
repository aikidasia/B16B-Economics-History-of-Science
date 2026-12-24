import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'brass_click'
  | 'light_chime'
  | 'parchment_flip'
  | 'puzzle_solve'
  | 'sundown_tick'
  | 'tile_snap'
  | 'error_thud';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_house_of_wisdom.mp3',
  brass_click: 'assets/audio/brass_click.wav',
  light_chime: 'assets/audio/light_chime.wav',
  parchment_flip: 'assets/audio/parchment_flip.wav',
  puzzle_solve: 'assets/audio/puzzle_solve.wav',
  sundown_tick: 'assets/audio/sundown_tick.wav',
  tile_snap: 'assets/audio/tile_snap.wav',
  error_thud: 'assets/audio/error_thud.wav',
};

export class AtlasAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'atlas_of_wisdom_mute',
      defaultSfxMinGapMs: 55,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.manager.load(TRACKS);
    } catch {
      // Audio decode failures should never block gameplay
    }
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 700 });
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
