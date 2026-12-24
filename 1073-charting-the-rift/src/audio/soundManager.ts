import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundManager {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.72,
      muteStorageKey: 'charting_the_rift_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/bgm_cartography.mp3',
      pen: 'assets/audio/sfx_pen_scratch.wav',
      match: 'assets/audio/sfx_match_chime.wav',
      objection: 'assets/audio/sfx_objection_alert.wav',
      stamp: 'assets/audio/sfx_stamp_clear.wav',
      sonar: 'assets/audio/sfx_sonar_ping.wav',
      rift: 'assets/audio/sfx_rift_reveal.wav',
      fanfare: 'assets/audio/sfx_newspaper_fanfare.wav',
      click: 'assets/audio/sfx_ui_click.wav',
    });
  }

  public unlockAndStartBgm(): void {
    void this.audio.unlock().then(() => {
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
      }
    });
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public toggleMute(): boolean {
    return this.audio.toggleMute();
  }

  public playUiClick(): void {
    this.audio.playSfx('click', { volume: 0.55, jitter: 0.04 });
  }

  public playPenScratch(): void {
    this.audio.playSfx('pen', { volume: 0.55, jitter: 0.08, minGapMs: 120 });
  }

  public playMatchChime(): void {
    this.audio.playSfx('match', { volume: 0.75 });
  }

  public playObjectionAlert(): void {
    this.audio.playSfx('objection', { volume: 0.68 });
  }

  public playStampClear(): void {
    this.audio.playSfx('stamp', { volume: 0.78 });
  }

  public playSonarPing(pitchBoost = 1): void {
    this.audio.playSfx('sonar', { volume: 0.62, rate: pitchBoost, minGapMs: 70 });
  }

  public playRiftReveal(): void {
    this.audio.playSfx('rift', { volume: 0.8 });
  }

  public playNewspaperFanfare(): void {
    this.audio.playSfx('fanfare', { volume: 0.82 });
  }
}
