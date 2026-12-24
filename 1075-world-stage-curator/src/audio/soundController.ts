import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/festival_bgm.mp3',
  gong: 'assets/audio/sfx_gong.wav',
  rare: 'assets/audio/sfx_rare_chime.wav',
  click: 'assets/audio/sfx_woodblock.wav',
  mistake: 'assets/audio/sfx_mistake.wav',
  vip: 'assets/audio/sfx_vip.wav',
  curtain: 'assets/audio/sfx_curtain.wav',
};

class SoundController {
  private audio: AudioManager;
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;
  private bgmRequested = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.8,
      muteStorageKey: 'world_stage_curator_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  public unlockAndLoad(): void {
    this.audio.unlock();
    if (!this.loadingPromise) {
      this.loadingPromise = this.audio
        .load(TRACKS)
        .then(() => {
          this.loaded = true;
          if (this.bgmRequested) {
            this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 450 });
          }
        })
        .catch(() => {
          // Audio load errors must never break gameplay
        });
    } else if (this.loaded && this.bgmRequested) {
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 300 });
    }
  }

  public startBgm(): void {
    this.bgmRequested = true;
    this.unlockAndLoad();
    if (this.loaded) {
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 450 });
    }
  }

  public stopBgm(): void {
    this.bgmRequested = false;
    this.audio.stopBgm();
  }

  public playGong(): void {
    this.audio.playSfx('gong', { volume: 0.8, jitter: 0.06 });
  }

  public playRareChime(): void {
    this.audio.playSfx('rare', { volume: 0.9 });
  }

  public playClick(): void {
    this.audio.playSfx('click', { volume: 0.65, jitter: 0.08 });
  }

  public playMistake(): void {
    this.audio.playSfx('mistake', { volume: 0.72 });
  }

  public playVipFanfare(): void {
    this.audio.playSfx('vip', { volume: 0.85 });
  }

  public playCurtain(): void {
    this.audio.playSfx('curtain', { volume: 0.78 });
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public toggleMute(): boolean {
    this.audio.unlock();
    const muted = this.audio.toggleMute();
    if (!muted && this.bgmRequested && this.loaded) {
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 250 });
    }
    return muted;
  }

  public dispose(): void {
    this.audio.dispose();
  }
}

export const soundController = new SoundController();
