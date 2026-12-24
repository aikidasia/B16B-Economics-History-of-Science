import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';
import { SfxName } from './types';

export class AudioController {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'miracle_year_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async initAndPreload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/bgm_patent_office.mp3',
      tick: 'assets/audio/sfx_tick.wav',
      chalk: 'assets/audio/sfx_chalk.wav',
      photon_red: 'assets/audio/sfx_photon_red.wav',
      photon_blue: 'assets/audio/sfx_photon_blue.wav',
      stamp: 'assets/audio/sfx_stamp.wav',
      complete: 'assets/audio/sfx_complete.wav',
      click: 'assets/audio/sfx_click.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  playSfx(name: SfxName, opts?: { rate?: number; volume?: number }): void {
    this.manager.playSfx(name, {
      volume: opts?.volume ?? 0.72,
      rate: opts?.rate ?? 1,
      jitter: name === 'photon_blue' || name === 'photon_red' ? 0.08 : 0.03,
    });
  }

  toggleMute(): boolean {
    const next = this.manager.toggleMute();
    return next;
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }
}
