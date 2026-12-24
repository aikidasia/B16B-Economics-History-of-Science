import { ExperimentContext, ExperimentModule, ObjectiveStep } from '../types';

export class RelativityExperiment implements ExperimentModule {
  id = 'relativity' as const;

  private speedFrac = 0.0; // 0.00c to 0.85c
  private running = true;
  private showTriangle = true;

  private stationPhase = 0; // 0..2 (0->1 down, 1->2 up)
  private trainPhase = 0;
  private stationTicks = 0;
  private trainTicks = 0;
  private fastStationTicks = 0;
  private trainPosX = 0;
  private diagTrail: { x: number; y: number }[] = [];

  private dilationAhaShown = false;
  private completed = false;
  private completedTriggered = false;

  private speedReadout: HTMLSpanElement | null = null;
  private btnSync: HTMLButtonElement | null = null;

  enter(ctx: ExperimentContext, dockEl: HTMLElement): void {
    this.speedFrac = 0.0;
    this.running = true;
    this.showTriangle = true;
    this.stationPhase = 0;
    this.trainPhase = 0;
    this.stationTicks = 0;
    this.trainTicks = 0;
    this.fastStationTicks = 0;
    this.trainPosX = 0;
    this.diagTrail = [];
    this.dilationAhaShown = false;
    this.completed = false;
    this.completedTriggered = false;

    ctx.tools.watchActive = true;

    dockEl.innerHTML = '';

    const speedGroup = document.createElement('div');
    speedGroup.className = 'control-group';
    const sLabel = document.createElement('span');
    sLabel.className = 'control-label';
    sLabel.textContent = 'Train Speed:';
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.className = 'brass-slider';
    slider.min = '0';
    slider.max = '85';
    slider.value = '0';
    const readout = document.createElement('span');
    readout.className = 'mono-readout';
    readout.textContent = '0.00 c';
    this.speedReadout = readout;

    slider.addEventListener('input', () => {
      this.speedFrac = Number(slider.value) / 100;
      readout.textContent = `${this.speedFrac.toFixed(2)} c`;
      if (this.speedFrac >= 0.6 && !this.dilationAhaShown) {
        this.dilationAhaShown = true;
        ctx.showDialogue({
          id: 'aha_time_dilation',
          speaker: 'Lukas Halden • Aha! Discovery',
          title: 'Look at That Diagonal Light Path!',
          body: 'Because the train is racing forward while light bounces up and down at the fixed speed c, the beam must travel a longer diagonal path! Longer path at the same speed means each tick takes longer—so the moving train’s clock ticks slower than the station clock!',
          vocab: [
            {
              term: 'Lorentz Factor (γ)',
              definition: 'Tells you how much slower time ticks on the moving train. At 0.80c, time runs 1.67× slower!',
            },
          ],
          actionLabel: 'Measure Ticks with Pocket Watch →',
          stepHint: 'Time Dilation Observed!',
        });
      }
      ctx.onObjectiveChange();
    });

    const btnSync = document.createElement('button');
    btnSync.className = 'btn-brass active';
    btnSync.textContent = '⏱ Pocket Watch: Running';
    btnSync.addEventListener('click', () => {
      ctx.playSfx('click');
      this.running = !this.running;
      btnSync.textContent = this.running ? '⏱ Pocket Watch: Running' : '⏱ Pocket Watch: Paused';
      btnSync.classList.toggle('active', this.running);
    });
    this.btnSync = btnSync;

    const btnReset = document.createElement('button');
    btnReset.className = 'btn-brass';
    btnReset.textContent = '↺ Reset Ticks';
    btnReset.addEventListener('click', () => {
      ctx.playSfx('click');
      this.stationTicks = 0;
      this.trainTicks = 0;
      this.stationPhase = 0;
      this.trainPhase = 0;
      this.diagTrail = [];
    });

    const btnTri = document.createElement('button');
    btnTri.className = 'btn-brass active';
    btnTri.textContent = '📐 Diagonal Path';
    btnTri.addEventListener('click', () => {
      ctx.playSfx('click');
      this.showTriangle = !this.showTriangle;
      btnTri.classList.toggle('active', this.showTriangle);
    });

    speedGroup.append(sLabel, slider, readout, btnSync, btnTri, btnReset);
    dockEl.append(speedGroup);
  }

  leave(): void {}

  private getGamma(): number {
    return 1 / Math.sqrt(Math.max(0.05, 1 - this.speedFrac * this.speedFrac));
  }

  update(dt: number, ctx: ExperimentContext): void {
    if (!this.running) return;

    const baseRate = 1.05; // half-bounces per second for station clock
    const gamma = this.getGamma();

    const prevStationHalf = Math.floor(this.stationPhase);
    this.stationPhase += dt * baseRate;
    if (Math.floor(this.stationPhase) > prevStationHalf) {
      this.stationTicks++;
      ctx.playSfx('tick', { rate: 1.0, volume: 0.45 });
      if (this.speedFrac >= 0.6) {
        this.fastStationTicks++;
        ctx.onObjectiveChange();
      }
    }

    const prevTrainHalf = Math.floor(this.trainPhase);
    this.trainPhase += (dt * baseRate) / gamma;
    if (Math.floor(this.trainPhase) > prevTrainHalf) {
      this.trainTicks++;
      ctx.playSfx('tick', { rate: 0.78, volume: 0.32 });
    }

    // Move train horizontally across the lower track
    const trackW = ctx.boardRect.w * 0.78;
    const trainSpeedPx = this.speedFrac * ctx.boardRect.w * 0.32;
    this.trainPosX += trainSpeedPx * dt;
    if (this.trainPosX > trackW) {
      this.trainPosX -= trackW;
      this.diagTrail = [];
    }

    // Record diagonal light pulse point in board-relative coords
    const trainNormY = this.getPulseY(this.trainPhase);
    this.diagTrail.push({ x: this.trainPosX, y: trainNormY });
    if (this.diagTrail.length > 90) this.diagTrail.shift();

    if (this.speedFrac >= 0.6 && this.fastStationTicks >= 4 && !this.completedTriggered) {
      this.completed = true;
      this.completedTriggered = true;
      ctx.onObjectiveChange();
      ctx.onComplete();
    }
  }

  private getPulseY(phase: number): number {
    const p = phase % 2;
    return p <= 1 ? p : 2 - p;
  }

  render(g: CanvasRenderingContext2D, ctx: ExperimentContext): void {
    const b = ctx.boardRect;
    const gamma = this.getGamma();

    g.save();
    g.fillStyle = 'rgba(245, 235, 211, 0.92)';
    g.font = `700 ${Math.max(14, Math.min(20, b.w * 0.022))}px Spectral, Georgia, serif`;
    g.textAlign = 'left';
    g.fillText('Paper III: Special Relativity  (Light-Clocks)', b.x + 18, b.y + 28);

    // Lorentz readout badge top-right of board
    g.fillStyle = '#e8ba58';
    g.font = '700 13px SpaceMono, monospace';
    g.textAlign = 'right';
    g.fillText(`Slowdown γ = ${gamma.toFixed(2)}×`, b.x + b.w - 18, b.y + 28);

    const clockH = Math.max(54, b.h * 0.25);

    // === TOP: Stationary Bern Station Light-Clock ===
    const stTop = b.y + b.h * 0.17;
    const stBot = stTop + clockH;
    const stX = b.x + b.w * 0.26;

    // Vertical chalk guide
    g.strokeStyle = 'rgba(245, 235, 211, 0.28)';
    g.setLineDash([4, 4]);
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(stX, stTop);
    g.lineTo(stX, stBot);
    g.stroke();
    g.setLineDash([]);

    // Brass mirrors
    this.drawMirror(g, stX, stTop, 54);
    this.drawMirror(g, stX, stBot, 54);

    // Station light pulse
    const stY = stTop + this.getPulseY(this.stationPhase) * clockH;
    this.drawLightPulse(g, stX, stY, '#f4c96b');

    g.fillStyle = '#f5ebd3';
    g.font = '700 13px Spectral, Georgia, serif';
    g.textAlign = 'left';
    g.fillText('Station Clock (Still: 0.00 c)', stX + 46, stTop + 18);
    g.fillStyle = '#f4c96b';
    g.font = '700 15px SpaceMono, monospace';
    g.fillText(`Station Ticks: ${this.stationTicks}`, stX + 46, stTop + 42);

    // === Divider Line ===
    const divY = b.y + b.h * 0.50;
    g.strokeStyle = 'rgba(245, 235, 211, 0.18)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(b.x + 16, divY);
    g.lineTo(b.x + b.w - 16, divY);
    g.stroke();

    // === BOTTOM: Moving Express Train Light-Clock ===
    const trTop = b.y + b.h * 0.59;
    const trBot = trTop + clockH;
    const trackLeft = b.x + Math.max(150, b.w * 0.19);
    const trX = trackLeft + this.trainPosX * 0.82;

    // Railway track chalk line
    g.strokeStyle = 'rgba(232, 186, 88, 0.45)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(trackLeft - 36, trBot + 14);
    g.lineTo(b.x + b.w - 20, trBot + 14);
    g.stroke();

    // Diagonal light trail on chalkboard!
    if (this.showTriangle && this.diagTrail.length > 1) {
      g.strokeStyle = 'rgba(108, 229, 255, 0.85)';
      g.lineWidth = 2.5;
      g.beginPath();
      this.diagTrail.forEach((pt, idx) => {
        const px = trackLeft + pt.x * 0.82;
        const py = trTop + pt.y * clockH;
        if (idx === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      });
      g.stroke();
    }

    // Stylized 1905 Swiss Train Carriage frame around moving light clock
    g.strokeStyle = 'rgba(232, 186, 88, 0.85)';
    g.fillStyle = 'rgba(232, 186, 88, 0.1)';
    g.lineWidth = 2;
    g.beginPath();
    g.roundRect(trX - 42, trTop - 10, 84, clockH + 20, 8);
    g.fill();
    g.stroke();

    // Train wheels
    g.fillStyle = '#c98d2e';
    g.beginPath();
    g.arc(trX - 24, trBot + 11, 6, 0, Math.PI * 2);
    g.arc(trX + 24, trBot + 11, 6, 0, Math.PI * 2);
    g.fill();

    this.drawMirror(g, trX, trTop, 50);
    this.drawMirror(g, trX, trBot, 50);

    const trY = trTop + this.getPulseY(this.trainPhase) * clockH;
    this.drawLightPulse(g, trX, trY, '#6ce5ff');

    // Train Clock readout
    g.fillStyle = '#f5ebd3';
    g.font = '700 13px Spectral, Georgia, serif';
    g.textAlign = 'left';
    g.fillText(`Moving Train Clock (${this.speedFrac.toFixed(2)} c)`, b.x + 20, divY + 20);
    g.fillStyle = '#6ce5ff';
    g.font = '700 15px SpaceMono, monospace';
    g.textAlign = 'right';
    g.fillText(`Train Ticks: ${this.trainTicks}`, b.x + b.w - 20, divY + 20);

    g.restore();
  }

  private drawMirror(g: CanvasRenderingContext2D, cx: number, y: number, w: number): void {
    g.fillStyle = '#e8ba58';
    g.fillRect(cx - w / 2, y - 3, w, 6);
    g.fillStyle = '#fff5d6';
    g.fillRect(cx - w / 2 + 3, y - 1, w - 6, 2);
  }

  private drawLightPulse(g: CanvasRenderingContext2D, x: number, y: number, color: string): void {
    g.save();
    g.fillStyle = color;
    g.shadowColor = color;
    g.shadowBlur = 14;
    g.beginPath();
    g.arc(x, y, 7, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(x, y, 3, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  onPointerDown(): void {}
  onPointerMove(): void {}
  onPointerUp(): void {}

  getObjectives(): ObjectiveStep[] {
    return [
      {
        label:
          this.speedFrac >= 0.6
            ? `✓ Train speed ≥ 0.60 c (now ${this.speedFrac.toFixed(2)} c)`
            : '1. Slide Train Speed up to at least 0.60 c',
        done: this.speedFrac >= 0.6,
      },
      {
        label: `2. Measure 4 Station Ticks at high speed to see time dilation (${Math.min(4, this.fastStationTicks)}/4)`,
        done: this.fastStationTicks >= 4,
      },
    ];
  }

  isComplete(): boolean {
    return this.completed;
  }

  getDebugState(): Record<string, unknown> {
    return {
      speedFrac: this.speedFrac,
      gamma: Number(this.getGamma().toFixed(2)),
      stationTicks: this.stationTicks,
      trainTicks: this.trainTicks,
      fastStationTicks: this.fastStationTicks,
      completed: this.completed,
    };
  }
}
