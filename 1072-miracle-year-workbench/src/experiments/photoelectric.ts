import { ExperimentContext, ExperimentModule, ObjectiveStep } from '../types';

type LightBand = 'red' | 'green' | 'blue';

interface Photon {
  x: number;
  y: number;
  vx: number;
  vy: number;
  band: LightBand;
  phase: number;
  bounced: boolean;
  alpha: number;
}

interface Electron {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
}

const BAND_INFO: Record<
  LightBand,
  { label: string; color: string; glow: string; ev: number; freqLabel: string }
> = {
  red: {
    label: 'Red',
    color: '#ff5247',
    glow: 'rgba(255, 82, 71, 0.35)',
    ev: 1.8,
    freqLabel: '1.8 eV',
  },
  green: {
    label: 'Green',
    color: '#52e07a',
    glow: 'rgba(82, 224, 122, 0.35)',
    ev: 2.3,
    freqLabel: '2.3 eV',
  },
  blue: {
    label: 'Blue/UV',
    color: '#6ce5ff',
    glow: 'rgba(108, 229, 255, 0.45)',
    ev: 3.6,
    freqLabel: '3.6 eV',
  },
};

const WORK_FUNCTION_EV = 2.8;

export class PhotoelectricExperiment implements ExperimentModule {
  id = 'photoelectric' as const;

  private band: LightBand = 'red';
  private intensity = 55; // 15..100
  private photons: Photon[] = [];
  private electrons: Electron[] = [];
  private sparks: Spark[] = [];
  private spawnTimer = 0;

  private redHitsHighIntensity = 0;
  private testedRedHigh = false;
  private redAhaShown = false;
  private ejectedCount = 0;
  private ammeterValue = 0;
  private completed = false;
  private completedTriggered = false;
  private simTime = 0;

  private dockBtns: Partial<Record<LightBand, HTMLButtonElement>> = {};
  private intensityReadout: HTMLSpanElement | null = null;

  enter(ctx: ExperimentContext, dockEl: HTMLElement): void {
    this.band = 'red';
    this.intensity = 55;
    this.photons = [];
    this.electrons = [];
    this.sparks = [];
    this.spawnTimer = 0;
    this.redHitsHighIntensity = 0;
    this.testedRedHigh = false;
    this.redAhaShown = false;
    this.ejectedCount = 0;
    this.ammeterValue = 0;
    this.completed = false;
    this.completedTriggered = false;
    this.simTime = 0;

    dockEl.innerHTML = '';

    const bandGroup = document.createElement('div');
    bandGroup.className = 'control-group';
    const bandLabel = document.createElement('span');
    bandLabel.className = 'control-label';
    bandLabel.textContent = 'Light Color:';
    bandGroup.appendChild(bandLabel);

    (['red', 'green', 'blue'] as LightBand[]).forEach((b) => {
      const btn = document.createElement('button');
      btn.className = 'btn-brass' + (b === this.band ? ' active' : '');
      btn.textContent = BAND_INFO[b].label;
      btn.addEventListener('click', () => {
        ctx.playSfx('click');
        this.band = b;
        this.syncButtons();
      });
      this.dockBtns[b] = btn;
      bandGroup.appendChild(btn);
    });

    const intGroup = document.createElement('div');
    intGroup.className = 'control-group';
    const intLabel = document.createElement('span');
    intLabel.className = 'control-label';
    intLabel.textContent = 'Brightness:';
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.className = 'brass-slider';
    slider.min = '20';
    slider.max = '100';
    slider.value = String(this.intensity);
    const readout = document.createElement('span');
    readout.className = 'mono-readout';
    readout.textContent = `${this.intensity}%`;
    this.intensityReadout = readout;

    slider.addEventListener('input', () => {
      this.intensity = Number(slider.value);
      readout.textContent = `${this.intensity}%`;
    });

    const pulseBtn = document.createElement('button');
    pulseBtn.className = 'btn-primary';
    pulseBtn.style.padding = '8px 14px';
    pulseBtn.style.fontSize = '14px';
    pulseBtn.textContent = '⚡ Fire Burst';
    pulseBtn.addEventListener('click', () => {
      ctx.playSfx('chalk', { volume: 0.45 });
      this.spawnBurst(ctx, 5);
    });

    intGroup.append(intLabel, slider, readout, pulseBtn);
    dockEl.append(bandGroup, intGroup);
  }

  private syncButtons(): void {
    (['red', 'green', 'blue'] as LightBand[]).forEach((b) => {
      const btn = this.dockBtns[b];
      if (btn) btn.classList.toggle('active', b === this.band);
    });
  }

  leave(): void {
    this.photons = [];
    this.electrons = [];
    this.sparks = [];
  }

  private getGeometry(ctx: ExperimentContext) {
    const b = ctx.boardRect;
    const lampX = b.x + b.w * 0.16;
    const lampY = b.y + b.h * 0.48;
    const plateX = b.x + b.w * 0.64;
    const plateTop = b.y + b.h * 0.22;
    const plateBot = b.y + b.h * 0.78;
    const collectorX = b.x + b.w * 0.87;
    return { lampX, lampY, plateX, plateTop, plateBot, collectorX };
  }

  private spawnBurst(ctx: ExperimentContext, count: number): void {
    const g = this.getGeometry(ctx);
    for (let i = 0; i < count; i++) {
      const spreadY = (Math.random() - 0.5) * (g.plateBot - g.plateTop) * 0.68;
      this.photons.push({
        x: g.lampX + 26 + Math.random() * 14,
        y: g.lampY + spreadY * 0.25,
        vx: (ctx.boardRect.w * 0.58) * (0.94 + Math.random() * 0.12),
        vy: spreadY * 0.9,
        band: this.band,
        phase: Math.random() * Math.PI * 2,
        bounced: false,
        alpha: 1,
      });
    }
  }

  update(dt: number, ctx: ExperimentContext): void {
    this.simTime += dt;
    const g = this.getGeometry(ctx);

    // Continuous photon stream scaled by brightness
    const ratePerSec = 1.6 + (this.intensity / 100) * 6.5;
    this.spawnTimer += dt;
    if (this.spawnTimer >= 1 / ratePerSec) {
      this.spawnTimer = 0;
      this.spawnBurst(ctx, 1);
    }

    // Update photons
    for (let i = this.photons.length - 1; i >= 0; i--) {
      const p = this.photons[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.phase += dt * (p.band === 'blue' ? 22 : p.band === 'green' ? 15 : 10);

      if (!p.bounced && p.x >= g.plateX - 8) {
        const info = BAND_INFO[p.band];
        if (info.ev >= WORK_FUNCTION_EV) {
          // Knock loose an electron!
          ctx.playSfx('photon_blue', { volume: 0.55 });
          this.electrons.push({
            x: g.plateX + 8,
            y: Math.max(g.plateTop + 14, Math.min(g.plateBot - 14, p.y)),
            vx: ctx.boardRect.w * (0.34 + Math.random() * 0.12),
            vy: (Math.random() - 0.5) * 40,
            alpha: 1,
          });
          for (let s = 0; s < 5; s++) {
            this.sparks.push({
              x: g.plateX,
              y: p.y,
              vx: (Math.random() - 0.2) * 90,
              vy: (Math.random() - 0.5) * 90,
              color: '#6ce5ff',
              life: 0.35,
            });
          }
          this.ejectedCount++;
          this.ammeterValue = Math.min(1, this.ammeterValue + 0.22);
          ctx.onObjectiveChange();
          this.photons.splice(i, 1);
          continue;
        } else {
          // Not enough energy per photon — bounces off harmlessly!
          p.bounced = true;
          p.vx = -Math.abs(p.vx) * 0.45;
          p.vy = (Math.random() - 0.5) * 110;
          ctx.playSfx('photon_red', { volume: 0.35 });
          if (p.band === 'red' && this.intensity >= 75) {
            this.redHitsHighIntensity++;
            if (this.redHitsHighIntensity >= 5 && !this.testedRedHigh) {
              this.testedRedHigh = true;
              ctx.onObjectiveChange();
              if (!this.redAhaShown) {
                this.redAhaShown = true;
                ctx.showDialogue({
                  id: 'aha_red_light',
                  speaker: 'Lukas Halden • Aha! Discovery',
                  title: 'Bright Red Light Freed Zero Electrons!',
                  body: 'Look at the ammeter: even when you cranked Red light up to high brightness, not a single electron escaped! Why? Because each red photon carries only 1.8 eV—below the metal’s 2.8 eV escape threshold. Try switching to Blue/UV light now!',
                  vocab: [
                    {
                      term: 'Work Function (2.8 eV)',
                      definition: 'The minimum energy a single photon needs to knock an electron free from this zinc metal plate.',
                    },
                  ],
                  actionLabel: 'Try Blue/UV Light →',
                  stepHint: 'Clue Discovered!',
                });
              }
            }
          }
        }
      }

      if (p.bounced) {
        p.alpha -= dt * 2.2;
      }
      if (p.alpha <= 0 || p.x < ctx.boardRect.x - 40 || p.x > ctx.boardRect.x + ctx.boardRect.w + 40) {
        this.photons.splice(i, 1);
      }
    }

    // Update electrons
    for (let i = this.electrons.length - 1; i >= 0; i--) {
      const e = this.electrons[i];
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      if (e.x >= g.collectorX) {
        e.alpha -= dt * 4;
      }
      if (e.alpha <= 0 || e.x > g.collectorX + 24) {
        this.electrons.splice(i, 1);
      }
    }

    // Update sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }

    this.ammeterValue = Math.max(0, this.ammeterValue - dt * 0.35);

    if (this.testedRedHigh && this.ejectedCount >= 8 && !this.completedTriggered) {
      this.completed = true;
      this.completedTriggered = true;
      ctx.onObjectiveChange();
      ctx.onComplete();
    }
  }

  render(g: CanvasRenderingContext2D, ctx: ExperimentContext): void {
    const b = ctx.boardRect;
    const geom = this.getGeometry(ctx);
    const info = BAND_INFO[this.band];

    g.save();

    // Chalk title header on board
    g.fillStyle = 'rgba(245, 235, 211, 0.92)';
    g.font = `700 ${Math.max(14, Math.min(20, b.w * 0.022))}px Spectral, Georgia, serif`;
    g.textAlign = 'left';
    g.fillText('Paper I: Photoelectric Effect  (E = h·f)', b.x + 18, b.y + 28);

    // Subtle chalk beam cone from lamp to metal plate
    const coneGrad = g.createLinearGradient(geom.lampX, geom.lampY, geom.plateX, geom.lampY);
    coneGrad.addColorStop(0, info.glow);
    coneGrad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = coneGrad;
    g.beginPath();
    g.moveTo(geom.lampX + 18, geom.lampY - 16);
    g.lineTo(geom.plateX, geom.plateTop + 10);
    g.lineTo(geom.plateX, geom.plateBot - 10);
    g.lineTo(geom.lampX + 18, geom.lampY + 16);
    g.closePath();
    g.fill();

    // Brass Lamp Emitter on left
    g.fillStyle = '#c98d2e';
    g.strokeStyle = '#fff0c2';
    g.lineWidth = 2;
    g.beginPath();
    g.roundRect(geom.lampX - 28, geom.lampY - 24, 46, 48, 8);
    g.fill();
    g.stroke();

    // Glowing lens
    g.fillStyle = info.color;
    g.beginPath();
    g.ellipse(geom.lampX + 18, geom.lampY, 7, 19, 0, 0, Math.PI * 2);
    g.fill();

    // Lamp label
    g.fillStyle = '#f5ebd3';
    g.font = '700 12px SpaceMono, monospace';
    g.textAlign = 'center';
    g.fillText(info.freqLabel, geom.lampX - 5, geom.lampY + 42);

    // Zinc Metal Plate
    const plateGrad = g.createLinearGradient(geom.plateX - 10, geom.plateTop, geom.plateX + 10, geom.plateBot);
    plateGrad.addColorStop(0, '#9fb1b8');
    plateGrad.addColorStop(0.5, '#d8e4e8');
    plateGrad.addColorStop(1, '#6f8187');
    g.fillStyle = plateGrad;
    g.strokeStyle = '#f5ebd3';
    g.lineWidth = 2;
    g.beginPath();
    g.roundRect(geom.plateX - 9, geom.plateTop, 18, geom.plateBot - geom.plateTop, 4);
    g.fill();
    g.stroke();

    // Bound electrons visible inside metal plate
    g.fillStyle = '#6ce5ff';
    const slots = 6;
    for (let i = 0; i < slots; i++) {
      const ey = geom.plateTop + 22 + ((geom.plateBot - geom.plateTop - 44) * i) / (slots - 1);
      g.beginPath();
      g.arc(geom.plateX, ey + Math.sin(this.simTime * 4 + i) * 2, 4, 0, Math.PI * 2);
      g.fill();
    }

    g.fillStyle = 'rgba(245, 235, 211, 0.85)';
    g.font = '700 12px SpaceMono, monospace';
    g.textAlign = 'center';
    g.fillText('ZINC PLATE', geom.plateX, geom.plateTop - 10);
    g.fillStyle = '#e8ba58';
    g.fillText('Needs 2.8 eV', geom.plateX, geom.plateBot + 18);

    // Collector plate & Brass Ammeter on right
    g.strokeStyle = 'rgba(232, 186, 88, 0.75)';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(geom.collectorX, geom.plateTop + 18);
    g.lineTo(geom.collectorX, geom.plateBot - 18);
    g.stroke();

    // Brass Ammeter Dial
    const meterX = geom.collectorX;
    const meterY = geom.plateTop - 4;
    const meterR = Math.max(22, Math.min(30, b.w * 0.036));
    g.fillStyle = '#182622';
    g.strokeStyle = '#e8ba58';
    g.lineWidth = 2.5;
    g.beginPath();
    g.arc(meterX, meterY, meterR, 0, Math.PI * 2);
    g.fill();
    g.stroke();

    const angle = -Math.PI * 0.8 + this.ammeterValue * Math.PI * 0.65;
    g.strokeStyle = this.ammeterValue > 0.1 ? '#6ce5ff' : '#e8ba58';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(meterX, meterY);
    g.lineTo(meterX + Math.cos(angle) * (meterR - 6), meterY + Math.sin(angle) * (meterR - 6));
    g.stroke();

    g.fillStyle = '#f5ebd3';
    g.font = '700 11px SpaceMono, monospace';
    g.fillText(`e⁻: ${this.ejectedCount}/8`, meterX, meterY + meterR + 15);

    // Photons (wavy quantum packets)
    for (const p of this.photons) {
      const pInfo = BAND_INFO[p.band];
      g.save();
      g.globalAlpha = Math.max(0, p.alpha);
      g.strokeStyle = pInfo.color;
      g.lineWidth = 2.5;
      g.beginPath();
      for (let k = -10; k <= 10; k += 2) {
        const wy = Math.sin(p.phase + k * 0.65) * 4.5;
        if (k === -10) g.moveTo(p.x + k, p.y + wy);
        else g.lineTo(p.x + k, p.y + wy);
      }
      g.stroke();

      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(p.x + 8, p.y, 3.2, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }

    // Ejected Electrons
    for (const e of this.electrons) {
      g.save();
      g.globalAlpha = Math.max(0, e.alpha);
      g.fillStyle = '#6ce5ff';
      g.shadowColor = '#6ce5ff';
      g.shadowBlur = 10;
      g.beginPath();
      g.arc(e.x, e.y, 6, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#0e2228';
      g.font = '700 10px SpaceMono, monospace';
      g.textAlign = 'center';
      g.fillText('-', e.x, e.y + 3.5);
      g.restore();
    }

    // Sparks
    for (const s of this.sparks) {
      g.fillStyle = s.color;
      g.globalAlpha = Math.max(0, s.life * 2.8);
      g.beginPath();
      g.arc(s.x, s.y, 2.5, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;

    // Energy Bar comparison at bottom-center of board (clear of bottom-left pocket watch)
    const barW = Math.min(240, b.w * 0.36);
    const barX = b.x + b.w * 0.28;
    const barY = b.y + b.h - 32;
    g.fillStyle = 'rgba(0,0,0,0.35)';
    g.fillRect(barX, barY, barW, 12);
    g.fillStyle = info.color;
    g.fillRect(barX, barY, barW * (info.ev / 4.2), 12);
    // Threshold marker
    const threshX = barX + barW * (WORK_FUNCTION_EV / 4.2);
    g.strokeStyle = '#f5ebd3';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(threshX, barY - 4);
    g.lineTo(threshX, barY + 16);
    g.stroke();

    g.fillStyle = '#f5ebd3';
    g.font = '700 11px SpaceMono, monospace';
    g.textAlign = 'left';
    g.fillText(`Photon Energy: ${info.ev.toFixed(1)} eV  |  Threshold: 2.8 eV`, barX, barY - 7);

    // Compass overlay if active
    if (ctx.tools.compassActive) {
      g.strokeStyle = 'rgba(232, 186, 88, 0.55)';
      g.setLineDash([5, 5]);
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(geom.lampX + 18, geom.lampY);
      g.lineTo(geom.plateX, geom.lampY);
      g.stroke();
      g.setLineDash([]);
      g.fillStyle = '#e8ba58';
      g.font = '700 11px SpaceMono, monospace';
      g.textAlign = 'center';
      g.fillText('λ wavelength: ' + (this.band === 'red' ? '680 nm' : this.band === 'green' ? '530 nm' : '340 nm'), (geom.lampX + geom.plateX) * 0.5, geom.lampY - 10);
    }

    g.restore();
  }

  onPointerDown(x: number, y: number, ctx: ExperimentContext): void {
    const b = ctx.boardRect;
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      ctx.playSfx('chalk', { volume: 0.4 });
      this.spawnBurst(ctx, 4);
    }
  }

  onPointerMove(): void {}
  onPointerUp(): void {}

  getObjectives(): ObjectiveStep[] {
    return [
      {
        label: this.testedRedHigh
          ? '✓ Tested Red light at high brightness (0 electrons!)'
          : '1. Crank Red light brightness ≥ 75% to test if electrons escape',
        done: this.testedRedHigh,
      },
      {
        label: `2. Switch to Blue/UV light & eject electrons (${Math.min(8, this.ejectedCount)}/8)`,
        done: this.ejectedCount >= 8,
      },
    ];
  }

  isComplete(): boolean {
    return this.completed;
  }

  getDebugState(): Record<string, unknown> {
    return {
      band: this.band,
      intensity: this.intensity,
      testedRedHigh: this.testedRedHigh,
      ejectedCount: this.ejectedCount,
      completed: this.completed,
    };
  }
}
