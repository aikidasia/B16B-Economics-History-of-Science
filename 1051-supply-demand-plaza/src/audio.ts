import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class MarketAudio {
  private mgr: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;
  private lastTickTime = 0;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.65,
      muteStorageKey: 'sd_plaza_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async initOnGesture(): Promise<void> {
    try {
      await this.mgr.unlock();
      if (!this.bgmLoaded) {
        const res = await this.mgr.load({ bgm: 'assets/audio/market_bgm.mp3' });
        this.bgmLoaded = res.loaded.includes('bgm');
      }
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 600 });
      }
    } catch {
      // Ignore autoplay/decode errors in headless environments
    }
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }

  public toggleMute(): boolean {
    this.mgr.toggleMute();
    return this.mgr.isMuted();
  }

  private synthTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.18,
    delay = 0,
  ): void {
    const ctx = this.mgr.context;
    const dest = this.mgr.sfxGain;
    if (!ctx || !dest || this.mgr.isMuted()) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g);
    g.connect(dest);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playUiClick(): void {
    this.synthTone(520, 680, 0.065, 'triangle', 0.14);
  }

  public playSliderTick(norm: number): void {
    const now = performance.now();
    if (now - this.lastTickTime < 45) return;
    this.lastTickTime = now;
    const freq = 320 + Math.max(0, Math.min(1, norm)) * 420;
    this.synthTone(freq, freq * 1.06, 0.04, 'sine', 0.09);
  }

  public playCurveShift(up: boolean): void {
    if (up) {
      this.synthTone(330, 560, 0.18, 'triangle', 0.16);
      this.synthTone(495, 740, 0.16, 'sine', 0.11, 0.06);
    } else {
      this.synthTone(520, 310, 0.18, 'triangle', 0.16);
      this.synthTone(390, 240, 0.16, 'sine', 0.11, 0.06);
    }
  }

  public playWarningChime(type: 'shortage' | 'surplus'): void {
    if (type === 'shortage') {
      this.synthTone(587, 587, 0.12, 'sawtooth', 0.08);
      this.synthTone(440, 440, 0.16, 'sawtooth', 0.08, 0.13);
    } else {
      this.synthTone(494, 440, 0.13, 'triangle', 0.12);
      this.synthTone(392, 349, 0.16, 'triangle', 0.12, 0.12);
    }
  }

  public playCashRegister(): void {
    this.synthTone(880, 880, 0.08, 'triangle', 0.16, 0);
    this.synthTone(1318.5, 1318.5, 0.24, 'sine', 0.18, 0.07);
    this.synthTone(1760, 1760, 0.22, 'sine', 0.12, 0.11);
  }

  public playClearanceBell(): void {
    this.synthTone(1046.5, 1046.5, 0.12, 'sine', 0.15, 0);
    this.synthTone(1318.5, 1318.5, 0.12, 'sine', 0.15, 0.1);
    this.synthTone(1568, 1568, 0.2, 'sine', 0.14, 0.2);
  }

  public playRotSplat(): void {
    this.synthTone(240, 95, 0.24, 'sawtooth', 0.11, 0);
    this.synthTone(165, 72, 0.22, 'triangle', 0.12, 0.06);
  }

  public playTutorialChime(): void {
    this.synthTone(523.25, 523.25, 0.09, 'sine', 0.12, 0);
    this.synthTone(659.25, 659.25, 0.14, 'sine', 0.13, 0.08);
  }
}
