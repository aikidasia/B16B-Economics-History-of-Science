import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKind =
  | 'select'
  | 'launch'
  | 'arrive'
  | 'remix'
  | 'mission'
  | 'warning'
  | 'page';

export class AtlasAudio {
  private manager: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.55,
      muteStorageKey: 'columbian_atlas_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async init(): Promise<void> {
    try {
      const res = await this.manager.load({
        theme: 'assets/audio/atlas_theme.mp3',
      });
      this.bgmLoaded = res.loaded.includes('theme');
    } catch {
      this.bgmLoaded = false;
    }
  }

  unlockAndPlayBgm(): void {
    this.manager.unlock();
    if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('theme', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  toggleMute(): boolean {
    this.manager.unlock();
    const muted = this.manager.toggleMute();
    if (!muted && this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('theme', { loop: true, volume: 0.34, fadeMs: 600 });
    }
    return muted;
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }

  play(kind: SfxKind): void {
    if (this.manager.isMuted()) return;
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus || ctx.state !== 'running') return;

    const now = ctx.currentTime;

    switch (kind) {
      case 'select':
        this.tone(ctx, bus, 520, 640, 0.08, 'triangle', 0.16, now);
        break;
      case 'launch':
        this.tone(ctx, bus, 330, 495, 0.14, 'triangle', 0.18, now);
        this.tone(ctx, bus, 495, 660, 0.16, 'sine', 0.14, now + 0.07);
        break;
      case 'arrive':
        this.tone(ctx, bus, 440, 440, 0.12, 'triangle', 0.16, now);
        this.tone(ctx, bus, 554.37, 554.37, 0.14, 'triangle', 0.16, now + 0.08);
        this.tone(ctx, bus, 659.25, 659.25, 0.22, 'sine', 0.18, now + 0.16);
        break;
      case 'remix':
        this.tone(ctx, bus, 523.25, 523.25, 0.11, 'triangle', 0.18, now);
        this.tone(ctx, bus, 659.25, 659.25, 0.11, 'triangle', 0.18, now + 0.08);
        this.tone(ctx, bus, 783.99, 783.99, 0.12, 'triangle', 0.18, now + 0.16);
        this.tone(ctx, bus, 1046.5, 1046.5, 0.28, 'sine', 0.2, now + 0.24);
        break;
      case 'mission':
        this.tone(ctx, bus, 392.0, 392.0, 0.12, 'triangle', 0.2, now);
        this.tone(ctx, bus, 493.88, 493.88, 0.12, 'triangle', 0.2, now + 0.1);
        this.tone(ctx, bus, 587.33, 587.33, 0.14, 'triangle', 0.2, now + 0.2);
        this.tone(ctx, bus, 783.99, 783.99, 0.36, 'sine', 0.22, now + 0.31);
        break;
      case 'warning':
        this.tone(ctx, bus, 293.66, 246.94, 0.22, 'sine', 0.18, now);
        this.tone(ctx, bus, 220.0, 196.0, 0.28, 'triangle', 0.16, now + 0.18);
        break;
      case 'page':
        this.tone(ctx, bus, 420, 320, 0.07, 'sine', 0.1, now);
        break;
    }
  }

  private tone(
    ctx: AudioContext,
    bus: GainNode,
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    startTime: number
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, startTime);
    if (freqStart !== freqEnd) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), startTime + duration);
    }
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }
}
