import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class LabAudio {
  private mgr: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;
  private lastGeigerAt = 0;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'radiant_nucleus_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  async preload(): Promise<void> {
    try {
      const res = await this.mgr.load({ bgm: 'assets/audio/bgm_lab.mp3' });
      this.bgmLoaded = res.loaded.includes('bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }

  toggleMute(): boolean {
    this.mgr.toggleMute();
    return this.mgr.isMuted();
  }

  private getNodes(): { ctx: AudioContext; out: GainNode } | null {
    if (this.mgr.isMuted()) return null;
    const ctx = this.mgr.context;
    const out = this.mgr.sfxGain;
    if (!ctx || !out || ctx.state !== 'running') return null;
    return { ctx, out };
  }

  playUiClick(): void {
    const n = this.getNodes();
    if (!n) return;
    const now = n.ctx.currentTime;
    const osc = n.ctx.createOscillator();
    const gain = n.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.045);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(gain);
    gain.connect(n.out);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  playGlassClink(): void {
    const n = this.getNodes();
    if (!n) return;
    const now = n.ctx.currentTime;
    const freqs = [1760, 2637];
    freqs.forEach((f, idx) => {
      const osc = n.ctx.createOscillator();
      const gain = n.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f + Math.random() * 40, now);
      gain.gain.setValueAtTime(idx === 0 ? 0.16 : 0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(n.out);
      osc.start(now);
      osc.stop(now + 0.19);
    });
  }

  playBubbleFizz(): void {
    const n = this.getNodes();
    if (!n) return;
    const now = n.ctx.currentTime;
    // Bubble pop + brief fizz
    const osc = n.ctx.createOscillator();
    const gain = n.ctx.createGain();
    osc.type = 'sine';
    const base = 280 + Math.random() * 240;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 2.1, now + 0.09);
    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(n.out);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  playGeigerClick(): void {
    const n = this.getNodes();
    if (!n) return;
    const nowMs = performance.now();
    if (nowMs - this.lastGeigerAt < 65) return;
    this.lastGeigerAt = nowMs;

    const now = n.ctx.currentTime;
    const bufferSize = Math.floor(n.ctx.sampleRate * 0.012);
    const buf = n.ctx.createBuffer(1, bufferSize, n.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }
    const src = n.ctx.createBufferSource();
    src.buffer = buf;
    const filter = n.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2400 + Math.random() * 600, now);
    const gain = n.ctx.createGain();
    gain.gain.setValueAtTime(0.22, now);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(n.out);
    src.start(now);
  }

  playFilterWhoosh(): void {
    const n = this.getNodes();
    if (!n) return;
    const now = n.ctx.currentTime;
    const dur = 0.26;
    const bufferSize = Math.floor(n.ctx.sampleRate * dur);
    const buf = n.ctx.createBuffer(1, bufferSize, n.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }
    const src = n.ctx.createBufferSource();
    src.buffer = buf;
    const filter = n.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1200, now);
    filter.frequency.exponentialRampToValueAtTime(320, now + dur);
    const gain = n.ctx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(n.out);
    src.start(now);
  }

  playCrystalChime(step = 0): void {
    const n = this.getNodes();
    if (!n) return;
    const now = n.ctx.currentTime;
    const scale = [523.25, 659.25, 783.99, 1046.5];
    const base = scale[Math.min(step, scale.length - 1)];
    [base, base * 1.5].forEach((freq, i) => {
      const osc = n.ctx.createOscillator();
      const gain = n.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.05);
      gain.gain.setValueAtTime(0.16, now + i * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42 + i * 0.05);
      osc.connect(gain);
      gain.connect(n.out);
      osc.start(now + i * 0.05);
      osc.stop(now + 0.45 + i * 0.05);
    });
  }

  playAlphaPing(): void {
    const n = this.getNodes();
    if (!n) return;
    const now = n.ctx.currentTime;
    const osc = n.ctx.createOscillator();
    const gain = n.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880 + Math.random() * 140, now);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(n.out);
    osc.start(now);
    osc.stop(now + 0.075);
  }

  playAlphaDeflect(): void {
    const n = this.getNodes();
    if (!n) return;
    const now = n.ctx.currentTime;
    const osc = n.ctx.createOscillator();
    const gain = n.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(720, now);
    osc.frequency.exponentialRampToValueAtTime(1320, now + 0.11);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain);
    gain.connect(n.out);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  playAlphaBounceBack(): void {
    const n = this.getNodes();
    if (!n) return;
    const now = n.ctx.currentTime;
    // Dramatic golden ricochet bell
    const freqs = [1174.66, 1760, 2349.32];
    freqs.forEach((f, idx) => {
      const osc = n.ctx.createOscillator();
      const gain = n.ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.96, now + 0.36);
      gain.gain.setValueAtTime(0.18 / (idx + 1), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      osc.connect(gain);
      gain.connect(n.out);
      osc.start(now);
      osc.stop(now + 0.4);
    });
  }

  playXrayShutter(overexposed: boolean): void {
    const n = this.getNodes();
    if (!n) return;
    const now = n.ctx.currentTime;
    const osc = n.ctx.createOscillator();
    const gain = n.ctx.createGain();
    osc.type = overexposed ? 'sawtooth' : 'sine';
    osc.frequency.setValueAtTime(overexposed ? 190 : 120, now);
    osc.frequency.linearRampToValueAtTime(overexposed ? 420 : 240, now + 0.24);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(n.out);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  playWarningBeep(): void {
    const n = this.getNodes();
    if (!n) return;
    const now = n.ctx.currentTime;
    const osc = n.ctx.createOscillator();
    const gain = n.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(340, now);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(n.out);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  playDiscoveryChime(): void {
    const n = this.getNodes();
    if (!n) return;
    const now = n.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const t = now + i * 0.085;
      const osc = n.ctx.createOscillator();
      const gain = n.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
      osc.connect(gain);
      gain.connect(n.out);
      osc.start(t);
      osc.stop(t + 0.58);
    });
  }
}
