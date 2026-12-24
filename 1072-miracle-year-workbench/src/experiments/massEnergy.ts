import { ExperimentContext, ExperimentModule, ObjectiveStep } from '../types';

const C_SQUARED = 9e16; // m^2 / s^2

export class MassEnergyExperiment implements ExperimentModule {
  id = 'mass_energy' as const;

  private weighed = false;
  private tiltAngle = 0; // animated balance beam tilt
  private targetTilt = 0;
  private massGrams = 0.05; // 0.001g .. 1.000g
  private energyWave = 0; // 0..1 golden light burst animation
  private computedHighMass = false;
  private defectAhaShown = false;
  private completed = false;
  private completedTriggered = false;

  private btnWeigh: HTMLButtonElement | null = null;
  private massReadout: HTMLSpanElement | null = null;

  enter(ctx: ExperimentContext, dockEl: HTMLElement): void {
    this.weighed = false;
    this.tiltAngle = 0;
    this.targetTilt = 0;
    this.massGrams = 0.05;
    this.energyWave = 0;
    this.computedHighMass = false;
    this.defectAhaShown = false;
    this.completed = false;
    this.completedTriggered = false;

    dockEl.innerHTML = '';

    const g1 = document.createElement('div');
    g1.className = 'control-group';

    const btnWeigh = document.createElement('button');
    btnWeigh.className = 'btn-primary';
    btnWeigh.style.padding = '8px 14px';
    btnWeigh.style.fontSize = '14px';
    btnWeigh.textContent = '⚖ Weigh Split Atom';
    btnWeigh.addEventListener('click', () => {
      ctx.playSfx('chalk', { volume: 0.55 });
      this.weighed = true;
      this.targetTilt = -0.17; // Left pan (whole atom) heavier than right pan (split pieces)
      btnWeigh.textContent = '✓ Mass Defect Found!';
      ctx.onObjectiveChange();
      if (!this.defectAhaShown) {
        this.defectAhaShown = true;
        ctx.showDialogue({
          id: 'aha_mass_defect',
          speaker: 'Lukas Halden • Aha! Discovery',
          title: 'The Missing Sliver of Mass!',
          body: 'Look at the brass balance: the split pieces weigh slightly less than the original whole atom! That tiny missing sliver (Δm) didn’t vanish—it turned into pure energy. Now slide the mass defect up and press Compute E = mc²!',
          vocab: [
            {
              term: 'c² = 90,000,000,000,000,000',
              definition: 'Because the speed of light (c) is huge, squaring it makes even a tiny speck of mass equal an astonishing amount of energy.',
            },
          ],
          actionLabel: 'Compute E = mc² →',
          stepHint: 'Mass Defect Discovered!',
        });
      }
    });
    this.btnWeigh = btnWeigh;

    const mLabel = document.createElement('span');
    mLabel.className = 'control-label';
    mLabel.textContent = 'Mass (m):';
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.className = 'brass-slider';
    slider.min = '1';
    slider.max = '1000';
    slider.value = '50';
    const readout = document.createElement('span');
    readout.className = 'mono-readout';
    readout.textContent = '0.050 g';
    this.massReadout = readout;

    slider.addEventListener('input', () => {
      this.massGrams = Number(slider.value) / 1000;
      readout.textContent = `${this.massGrams.toFixed(3)} g`;
      ctx.onObjectiveChange();
    });

    const btnCompute = document.createElement('button');
    btnCompute.className = 'btn-brass active';
    btnCompute.textContent = '✨ Compute E = m·c²';
    btnCompute.addEventListener('click', () => {
      ctx.playSfx('photon_blue', { rate: 0.85, volume: 0.65 });
      this.energyWave = 1.0;
      if (this.massGrams >= 0.5) {
        this.computedHighMass = true;
        ctx.onObjectiveChange();
      }
    });

    g1.append(btnWeigh, mLabel, slider, readout, btnCompute);
    dockEl.append(g1);
  }

  leave(): void {}

  private getEnergyJoules(): number {
    const massKg = this.massGrams / 1000;
    return massKg * C_SQUARED;
  }

  private getRealWorldComparison(joules: number): string {
    if (joules < 5e11) return 'Powers a desk lamp for ~150 years!';
    if (joules < 1.5e13) return 'Powers Bern’s streetlamps for a month!';
    if (joules < 4.5e13) return 'Powers a whole town for a full week!';
    return 'Powers an entire city for a full day!';
  }

  update(dt: number, ctx: ExperimentContext): void {
    this.tiltAngle += (this.targetTilt - this.tiltAngle) * Math.min(1, dt * 6);
    if (this.energyWave > 0) {
      this.energyWave = Math.max(0, this.energyWave - dt * 0.9);
    }

    if (this.weighed && this.computedHighMass && !this.completedTriggered) {
      this.completed = true;
      this.completedTriggered = true;
      ctx.onObjectiveChange();
      ctx.onComplete();
    }
  }

  render(g: CanvasRenderingContext2D, ctx: ExperimentContext): void {
    const b = ctx.boardRect;
    const joules = this.getEnergyJoules();
    const tj = joules / 1e12; // Terajoules

    g.save();
    g.fillStyle = 'rgba(245, 235, 211, 0.92)';
    g.font = `700 ${Math.max(14, Math.min(20, b.w * 0.022))}px Spectral, Georgia, serif`;
    g.textAlign = 'left';
    g.fillText('Paper IV: Mass-Energy Equivalence  (E = m·c²)', b.x + 18, b.y + 28);

    // Golden energy burst glow across chalkboard when computed
    if (this.energyWave > 0.01) {
      const cx = b.x + b.w * 0.68;
      const cy = b.y + b.h * 0.54;
      const rad = b.w * 0.48 * (1.2 - this.energyWave * 0.5);
      const burst = g.createRadialGradient(cx, cy, 6, cx, cy, rad);
      burst.addColorStop(0, `rgba(255, 240, 180, ${this.energyWave * 0.55})`);
      burst.addColorStop(0.5, `rgba(232, 186, 88, ${this.energyWave * 0.25})`);
      burst.addColorStop(1, 'rgba(232, 186, 88, 0)');
      g.fillStyle = burst;
      g.fillRect(b.x, b.y, b.w, b.h);
    }

    // === LEFT: 1905 Brass Precision Balance Scale ===
    const scaleX = b.x + b.w * 0.28;
    const baseY = b.y + b.h * 0.82;
    const pivotY = b.y + b.h * 0.36;
    const armHalf = Math.min(105, b.w * 0.14);

    // Pedestal & Pillar
    g.fillStyle = '#c98d2e';
    g.strokeStyle = '#fff0c2';
    g.lineWidth = 2;
    g.beginPath();
    g.roundRect(scaleX - 36, baseY - 12, 72, 14, 5);
    g.fill();
    g.stroke();

    g.beginPath();
    g.moveTo(scaleX, baseY - 12);
    g.lineTo(scaleX, pivotY);
    g.lineWidth = 6;
    g.strokeStyle = '#c98d2e';
    g.stroke();

    // Tilting Beam
    const lx = scaleX - Math.cos(this.tiltAngle) * armHalf;
    const ly = pivotY - Math.sin(this.tiltAngle) * armHalf;
    const rx = scaleX + Math.cos(this.tiltAngle) * armHalf;
    const ry = pivotY + Math.sin(this.tiltAngle) * armHalf;

    g.strokeStyle = '#f4c96b';
    g.lineWidth = 4.5;
    g.beginPath();
    g.moveTo(lx, ly);
    g.lineTo(rx, ry);
    g.stroke();

    // Pivot jewel
    g.fillStyle = '#fff0c2';
    g.beginPath();
    g.arc(scaleX, pivotY, 6, 0, Math.PI * 2);
    g.fill();

    // Left Pan: Whole Atom
    this.drawPan(g, lx, ly, 46, 'Whole Atom');
    g.fillStyle = '#e8ba58';
    g.beginPath();
    g.arc(lx, ly + 40, 12, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#fff5d6';
    g.lineWidth = 1.5;
    g.stroke();

    // Right Pan: Split Pieces (only placed when weighed)
    this.drawPan(g, rx, ry, 46, this.weighed ? 'Split Pieces' : 'Empty Pan');
    if (this.weighed) {
      g.fillStyle = '#6ce5ff';
      g.beginPath();
      g.arc(rx - 9, ry + 42, 7.5, 0, Math.PI * 2);
      g.arc(rx + 9, ry + 42, 7.5, 0, Math.PI * 2);
      g.fill();

      // Label missing mass
      g.fillStyle = '#ffdf85';
      g.font = '700 12px SpaceMono, monospace';
      g.textAlign = 'center';
      g.fillText('− Δm missing!', rx, ry - 12);
    }

    // === RIGHT: E = mc^2 Golden Energy Amplifier ===
    const panelX = b.x + b.w * 0.54;
    const panelY = b.y + b.h * 0.22;
    const panelW = b.w * 0.41;
    const panelH = b.h * 0.64;

    g.fillStyle = 'rgba(15, 25, 22, 0.72)';
    g.strokeStyle = 'rgba(232, 186, 88, 0.65)';
    g.lineWidth = 2;
    g.beginPath();
    g.roundRect(panelX, panelY, panelW, panelH, 12);
    g.fill();
    g.stroke();

    const cx = panelX + panelW * 0.5;
    g.fillStyle = '#fff2cc';
    g.font = `700 ${Math.max(18, Math.min(28, panelW * 0.08))}px Spectral, Georgia, serif`;
    g.textAlign = 'center';
    g.fillText('E = m × c²', cx, panelY + 34);

    g.fillStyle = '#e8ba58';
    g.font = '700 12.5px SpaceMono, monospace';
    g.fillText(`m = ${this.massGrams.toFixed(3)} g  (${(this.massGrams / 1000).toExponential(1)} kg)`, cx, panelY + 60);
    g.fillText('c² = 9.0 × 10¹⁶ m²/s²', cx, panelY + 80);

    // Golden Energy Meter Bar
    const meterX = panelX + 20;
    const meterW = panelW - 40;
    const meterY = panelY + 98;
    const meterH = 22;
    const fillFrac = Math.min(1, this.massGrams / 1.0);

    g.fillStyle = 'rgba(255, 255, 255, 0.1)';
    g.beginPath();
    g.roundRect(meterX, meterY, meterW, meterH, 6);
    g.fill();

    const barGrad = g.createLinearGradient(meterX, meterY, meterX + meterW, meterY);
    barGrad.addColorStop(0, '#c98d2e');
    barGrad.addColorStop(0.6, '#f4c96b');
    barGrad.addColorStop(1, '#fff5cc');
    g.fillStyle = barGrad;
    g.beginPath();
    g.roundRect(meterX, meterY, Math.max(8, meterW * fillFrac), meterH, 6);
    g.fill();

    // Big Joule Readout
    g.fillStyle = '#6ce5ff';
    g.font = `700 ${Math.max(14, Math.min(20, panelW * 0.06))}px SpaceMono, monospace`;
    g.fillText(`E = ${tj.toFixed(1)} Terajoules`, cx, meterY + 50);

    g.fillStyle = '#f5ebd3';
    g.font = '400 13.5px Spectral, Georgia, serif';
    g.fillText(this.getRealWorldComparison(joules), cx, meterY + 74);

    g.restore();
  }

  private drawPan(g: CanvasRenderingContext2D, x: number, y: number, drop: number, label: string): void {
    g.strokeStyle = 'rgba(245, 235, 211, 0.7)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x - 24, y + drop);
    g.moveTo(x, y);
    g.lineTo(x + 24, y + drop);
    g.stroke();

    g.fillStyle = '#d49a38';
    g.beginPath();
    g.ellipse(x, y + drop + 4, 28, 7, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#fff0c2';
    g.lineWidth = 1.2;
    g.stroke();

    g.fillStyle = 'rgba(245, 235, 211, 0.85)';
    g.font = '700 11px SpaceMono, monospace';
    g.textAlign = 'center';
    g.fillText(label, x, y + drop + 24);
  }

  onPointerDown(x: number, y: number, ctx: ExperimentContext): void {
    const b = ctx.boardRect;
    if (!this.weighed && x >= b.x && x <= b.x + b.w * 0.5 && y >= b.y && y <= b.y + b.h) {
      this.btnWeigh?.click();
    }
  }

  onPointerMove(): void {}
  onPointerUp(): void {}

  getObjectives(): ObjectiveStep[] {
    return [
      {
        label: this.weighed
          ? '✓ Weighed split atom & discovered the Mass Defect (Δm)'
          : '1. Press Weigh Split Atom on the brass balance',
        done: this.weighed,
      },
      {
        label: this.computedHighMass
          ? '✓ Computed E = mc² at ≥ 0.50 g!'
          : '2. Slide Mass to ≥ 0.50 g and press Compute E = m·c²',
        done: this.computedHighMass,
      },
    ];
  }

  isComplete(): boolean {
    return this.completed;
  }

  getDebugState(): Record<string, unknown> {
    return {
      weighed: this.weighed,
      massGrams: this.massGrams,
      computedHighMass: this.computedHighMass,
      completed: this.completed,
    };
  }
}
