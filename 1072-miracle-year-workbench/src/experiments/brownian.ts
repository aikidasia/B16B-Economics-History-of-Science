import { ExperimentContext, ExperimentModule, ObjectiveStep } from '../types';

interface WaterMol {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface Pollen {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  featured: boolean;
}

interface BumpFlash {
  x: number;
  y: number;
  life: number;
}

export class BrownianExperiment implements ExperimentModule {
  id = 'brownian' as const;

  private pollens: Pollen[] = [];
  private molecules: WaterMol[] = [];
  private trail: { x: number; y: number }[] = [];
  private flashes: BumpFlash[] = [];

  private tracking = false;
  private showMolecules = false;
  private temperature = 55; // 20..100
  private trackSteps = 0;
  private moleculeCollisionsSeen = 0;
  private trailTimer = 0;
  private atomsAhaShown = false;
  private completed = false;
  private completedTriggered = false;

  private btnTrack: HTMLButtonElement | null = null;
  private btnAtoms: HTMLButtonElement | null = null;

  enter(ctx: ExperimentContext, dockEl: HTMLElement): void {
    this.pollens = [];
    this.molecules = [];
    this.trail = [];
    this.flashes = [];
    this.tracking = false;
    this.showMolecules = false;
    this.temperature = 55;
    this.trackSteps = 0;
    this.moleculeCollisionsSeen = 0;
    this.trailTimer = 0;
    this.atomsAhaShown = false;
    this.completed = false;
    this.completedTriggered = false;

    // Seed featured pollen at (0, 0) in normalized microscope space (-1..1)
    this.pollens.push({ x: 0, y: 0, vx: 0, vy: 0, r: 0.11, featured: true });
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      this.pollens.push({
        x: Math.cos(ang) * (0.45 + Math.random() * 0.25),
        y: Math.sin(ang) * (0.45 + Math.random() * 0.25),
        vx: 0,
        vy: 0,
        r: 0.075,
        featured: false,
      });
    }

    // Seed 75 invisible water molecules
    for (let i = 0; i < 75; i++) {
      const a = Math.random() * Math.PI * 2;
      const rad = Math.sqrt(Math.random()) * 0.92;
      const spd = 0.7 + Math.random() * 0.7;
      const dir = Math.random() * Math.PI * 2;
      this.molecules.push({
        x: Math.cos(a) * rad,
        y: Math.sin(a) * rad,
        vx: Math.cos(dir) * spd,
        vy: Math.sin(dir) * spd,
      });
    }

    this.trail.push({ x: 0, y: 0 });

    // Build controls
    dockEl.innerHTML = '';
    const g1 = document.createElement('div');
    g1.className = 'control-group';

    const btnTrack = document.createElement('button');
    btnTrack.className = 'btn-primary';
    btnTrack.style.padding = '8px 15px';
    btnTrack.style.fontSize = '14px';
    btnTrack.textContent = '📐 Track Random Walk';
    btnTrack.addEventListener('click', () => {
      ctx.playSfx('click');
      this.tracking = !this.tracking;
      if (this.tracking) {
        ctx.tools.compassActive = true;
      }
      this.syncButtons();
    });
    this.btnTrack = btnTrack;

    const btnAtoms = document.createElement('button');
    btnAtoms.className = 'btn-brass';
    btnAtoms.textContent = '🔬 Atomic Vision: OFF';
    btnAtoms.addEventListener('click', () => {
      ctx.playSfx('click');
      this.showMolecules = !this.showMolecules;
      this.syncButtons();
      if (this.showMolecules && !this.atomsAhaShown) {
        this.atomsAhaShown = true;
        ctx.showDialogue({
          id: 'aha_atoms',
          speaker: 'Lukas Halden • Aha! Discovery',
          title: 'Invisible Water Molecules Revealed!',
          body: 'Look at those tiny blue water molecules zipping around! Millions of them bombard the pollen grain from every side. When slightly more hit one side than the other, the pollen gets kicked—creating that jagged random-walk trail!',
          vocab: [
            {
              term: 'Thermal Motion',
              definition: 'Warmer water makes molecules zip faster, causing bigger, faster jitters in the pollen grain.',
            },
          ],
          actionLabel: 'Watch the Collisions →',
          stepHint: 'Atomic Proof Unlocked!',
        });
      }
    });
    this.btnAtoms = btnAtoms;

    const tempGroup = document.createElement('div');
    tempGroup.className = 'control-group';
    const tLabel = document.createElement('span');
    tLabel.className = 'control-label';
    tLabel.textContent = 'Water Temp:';
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.className = 'brass-slider';
    slider.min = '25';
    slider.max = '100';
    slider.value = String(this.temperature);
    const readout = document.createElement('span');
    readout.className = 'mono-readout';
    readout.textContent = `${Math.round(15 + (this.temperature / 100) * 55)}°C`;

    slider.addEventListener('input', () => {
      this.temperature = Number(slider.value);
      readout.textContent = `${Math.round(15 + (this.temperature / 100) * 55)}°C`;
    });

    g1.append(btnTrack, btnAtoms);
    tempGroup.append(tLabel, slider, readout);
    dockEl.append(g1, tempGroup);
  }

  private syncButtons(): void {
    if (this.btnTrack) {
      this.btnTrack.textContent = this.tracking ? '📐 Tracking Active...' : '📐 Track Random Walk';
    }
    if (this.btnAtoms) {
      this.btnAtoms.textContent = this.showMolecules ? '🔬 Atomic Vision: ON' : '🔬 Atomic Vision: OFF';
      this.btnAtoms.classList.toggle('active', this.showMolecules);
    }
  }

  leave(): void {}

  private getScope(ctx: ExperimentContext) {
    const b = ctx.boardRect;
    const radius = Math.min(b.w * 0.28, b.h * 0.41);
    const cx = b.x + b.w * 0.42;
    const cy = b.y + b.h * 0.53;
    return { cx, cy, radius };
  }

  update(dt: number, ctx: ExperimentContext): void {
    const tempScale = 0.55 + (this.temperature / 100) * 1.15;
    const featured = this.pollens[0];

    // Move water molecules & collide with pollen
    for (const m of this.molecules) {
      m.x += m.vx * tempScale * dt;
      m.y += m.vy * tempScale * dt;

      const distSq = m.x * m.x + m.y * m.y;
      if (distSq > 0.92 * 0.92) {
        const d = Math.sqrt(distSq);
        const nx = m.x / d;
        const ny = m.y / d;
        const dot = m.vx * nx + m.vy * ny;
        m.vx -= 2 * dot * nx;
        m.vy -= 2 * dot * ny;
        m.x = nx * 0.91;
        m.y = ny * 0.91;
      }

      // Collide with each pollen grain
      for (const p of this.pollens) {
        const dx = p.x - m.x;
        const dy = p.y - m.y;
        const minDist = p.r + 0.025;
        if (dx * dx + dy * dy < minDist * minDist) {
          const d = Math.max(0.001, Math.sqrt(dx * dx + dy * dy));
          const nx = dx / d;
          const ny = dy / d;
          p.vx += nx * 0.24 * tempScale;
          p.vy += ny * 0.24 * tempScale;
          m.vx = -nx * (0.7 + Math.random() * 0.5);
          m.vy = -ny * (0.7 + Math.random() * 0.5);
          m.x = p.x - nx * (minDist + 0.01);
          m.y = p.y - ny * (minDist + 0.01);

          if (p.featured && this.showMolecules) {
            this.flashes.push({ x: p.x - nx * p.r, y: p.y - ny * p.r, life: 0.28 });
            this.moleculeCollisionsSeen++;
            if (this.moleculeCollisionsSeen === 10) {
              ctx.onObjectiveChange();
            }
          }
        }
      }
    }

    // Update pollens with viscous water damping
    for (const p of this.pollens) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.pow(0.08, dt);
      p.vy *= Math.pow(0.08, dt);

      const maxR = 0.78 - p.r;
      const d = Math.hypot(p.x, p.y);
      if (d > maxR) {
        p.x = (p.x / d) * maxR;
        p.y = (p.y / d) * maxR;
        p.vx *= -0.5;
        p.vy *= -0.5;
      }
    }

    // Record random-walk chalk trail while tracking
    if (this.tracking && featured) {
      this.trailTimer += dt;
      if (this.trailTimer >= 0.28) {
        this.trailTimer = 0;
        const last = this.trail[this.trail.length - 1];
        if (!last || Math.hypot(featured.x - last.x, featured.y - last.y) > 0.012) {
          this.trail.push({ x: featured.x, y: featured.y });
          if (this.trail.length > 40) this.trail.shift();
          if (this.trackSteps < 12) {
            this.trackSteps++;
            ctx.playSfx('chalk', { volume: 0.32, rate: 0.9 + Math.random() * 0.25 });
            ctx.onObjectiveChange();
          }
        }
      }
    }

    for (let i = this.flashes.length - 1; i >= 0; i--) {
      this.flashes[i].life -= dt;
      if (this.flashes[i].life <= 0) this.flashes.splice(i, 1);
    }

    if (this.trackSteps >= 12 && this.moleculeCollisionsSeen >= 10 && !this.completedTriggered) {
      this.completed = true;
      this.completedTriggered = true;
      ctx.onObjectiveChange();
      ctx.onComplete();
    }
  }

  render(g: CanvasRenderingContext2D, ctx: ExperimentContext): void {
    const b = ctx.boardRect;
    const scope = this.getScope(ctx);

    g.save();
    g.fillStyle = 'rgba(245, 235, 211, 0.92)';
    g.font = `700 ${Math.max(14, Math.min(20, b.w * 0.022))}px Spectral, Georgia, serif`;
    g.textAlign = 'left';
    g.fillText('Paper II: Brownian Motion  (Atomic Proof)', b.x + 18, b.y + 28);

    // Microscope illuminated water circle
    g.save();
    g.beginPath();
    g.arc(scope.cx, scope.cy, scope.radius, 0, Math.PI * 2);
    g.clip();

    const waterGrad = g.createRadialGradient(
      scope.cx - scope.radius * 0.2,
      scope.cy - scope.radius * 0.2,
      scope.radius * 0.1,
      scope.cx,
      scope.cy,
      scope.radius
    );
    waterGrad.addColorStop(0, '#274f52');
    waterGrad.addColorStop(0.75, '#193538');
    waterGrad.addColorStop(1, '#0e2022');
    g.fillStyle = waterGrad;
    g.fillRect(scope.cx - scope.radius, scope.cy - scope.radius, scope.radius * 2, scope.radius * 2);

    // Subtle measurement grid inside lens
    g.strokeStyle = 'rgba(245, 235, 211, 0.12)';
    g.lineWidth = 1;
    const step = scope.radius / 3;
    for (let k = -3; k <= 3; k++) {
      g.beginPath();
      g.moveTo(scope.cx + k * step, scope.cy - scope.radius);
      g.lineTo(scope.cx + k * step, scope.cy + scope.radius);
      g.stroke();
      g.beginPath();
      g.moveTo(scope.cx - scope.radius, scope.cy + k * step);
      g.lineTo(scope.cx + scope.radius, scope.cy + k * step);
      g.stroke();
    }

    // Water molecules (if Atomic Vision ON)
    if (this.showMolecules) {
      for (const m of this.molecules) {
        const mx = scope.cx + m.x * scope.radius;
        const my = scope.cy + m.y * scope.radius;
        g.fillStyle = 'rgba(116, 224, 255, 0.78)';
        g.beginPath();
        g.arc(mx, my, 3.2, 0, Math.PI * 2);
        g.fill();
      }
    }

    // Chalk random-walk trail
    if (this.trail.length > 1) {
      g.strokeStyle = '#f4c96b';
      g.lineWidth = 2.5;
      g.beginPath();
      this.trail.forEach((pt, idx) => {
        const px = scope.cx + pt.x * scope.radius;
        const py = scope.cy + pt.y * scope.radius;
        if (idx === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      });
      g.stroke();

      // Dots at vertices
      g.fillStyle = '#fff5d6';
      for (const pt of this.trail) {
        g.beginPath();
        g.arc(scope.cx + pt.x * scope.radius, scope.cy + pt.y * scope.radius, 2.5, 0, Math.PI * 2);
        g.fill();
      }
    }

    // Pollen grains
    for (const p of this.pollens) {
      const px = scope.cx + p.x * scope.radius;
      const py = scope.cy + p.y * scope.radius;
      const pr = p.r * scope.radius;
      const pg = g.createRadialGradient(px - pr * 0.3, py - pr * 0.3, pr * 0.15, px, py, pr);
      if (p.featured) {
        pg.addColorStop(0, '#fff2a6');
        pg.addColorStop(0.65, '#e8a935');
        pg.addColorStop(1, '#8c5a14');
      } else {
        pg.addColorStop(0, '#c8b878');
        pg.addColorStop(1, '#6e6338');
      }
      g.fillStyle = pg;
      g.beginPath();
      g.arc(px, py, pr, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = p.featured ? '#fff7d6' : 'rgba(255,240,200,0.35)';
      g.lineWidth = p.featured ? 2 : 1;
      g.stroke();

      if (p.featured && (this.tracking || ctx.tools.compassActive)) {
        g.strokeStyle = '#e8ba58';
        g.setLineDash([4, 3]);
        g.lineWidth = 1.6;
        g.beginPath();
        g.arc(px, py, pr + 7, 0, Math.PI * 2);
        g.stroke();
        g.setLineDash([]);
      }
    }

    // Collision flashes
    for (const f of this.flashes) {
      g.fillStyle = `rgba(108, 229, 255, ${Math.min(1, f.life * 3.5)})`;
      g.beginPath();
      g.arc(scope.cx + f.x * scope.radius, scope.cy + f.y * scope.radius, 6, 0, Math.PI * 2);
      g.fill();
    }

    g.restore();

    // Brass microscope eyepiece rim
    g.strokeStyle = '#d49a38';
    g.lineWidth = 7;
    g.beginPath();
    g.arc(scope.cx, scope.cy, scope.radius + 3, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = '#fff0c2';
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(scope.cx, scope.cy, scope.radius - 1, 0, Math.PI * 2);
    g.stroke();

    // Chalk notebook readout on the right side of the board
    const noteX = scope.cx + scope.radius + 26;
    const noteW = b.x + b.w - noteX - 16;
    if (noteW > 120) {
      const noteY = b.y + b.h * 0.26;
      g.fillStyle = 'rgba(245, 235, 211, 0.92)';
      g.font = '700 14px Spectral, Georgia, serif';
      g.textAlign = 'left';
      g.fillText('Chalk Observation Log', noteX, noteY);

      g.fillStyle = '#e8ba58';
      g.font = '700 12px SpaceMono, monospace';
      g.fillText(`Trail Steps: ${Math.min(12, this.trackSteps)} / 12`, noteX, noteY + 28);
      g.fillText(`Atomic Hits: ${Math.min(10, this.moleculeCollisionsSeen)} / 10`, noteX, noteY + 50);

      g.fillStyle = 'rgba(245, 235, 211, 0.78)';
      g.font = '400 13px Spectral, Georgia, serif';
      const hint1 = this.tracking
        ? 'Compass locked! Watch the'
        : 'Tap the microscope or press';
      const hint2 = this.tracking
        ? 'golden zig-zag random walk.'
        : 'Track Random Walk below.';
      g.fillText(hint1, noteX, noteY + 84);
      g.fillText(hint2, noteX, noteY + 102);

      const hint3 = this.showMolecules
        ? 'Blue dots = H₂O molecules!'
        : 'Toggle Atomic Vision to see';
      const hint4 = this.showMolecules
        ? 'Each bump kicks the pollen.'
        : 'what is kicking the pollen!';
      g.fillStyle = this.showMolecules ? '#6ce5ff' : 'rgba(245, 235, 211, 0.78)';
      g.fillText(hint3, noteX, noteY + 132);
      g.fillText(hint4, noteX, noteY + 150);
    }

    g.restore();
  }

  onPointerDown(x: number, y: number, ctx: ExperimentContext): void {
    const scope = this.getScope(ctx);
    if (Math.hypot(x - scope.cx, y - scope.cy) <= scope.radius + 10) {
      ctx.playSfx('click');
      this.tracking = true;
      ctx.tools.compassActive = true;
      this.syncButtons();
    }
  }

  onPointerMove(): void {}
  onPointerUp(): void {}

  getObjectives(): ObjectiveStep[] {
    return [
      {
        label: `1. Track pollen random walk (${Math.min(12, this.trackSteps)}/12)`,
        done: this.trackSteps >= 12,
      },
      {
        label: `2. Toggle Atomic Vision & observe hits (${Math.min(10, this.moleculeCollisionsSeen)}/10)`,
        done: this.moleculeCollisionsSeen >= 10,
      },
    ];
  }

  isComplete(): boolean {
    return this.completed;
  }

  getDebugState(): Record<string, unknown> {
    return {
      tracking: this.tracking,
      showMolecules: this.showMolecules,
      trackSteps: this.trackSteps,
      moleculeCollisionsSeen: this.moleculeCollisionsSeen,
      completed: this.completed,
    };
  }
}
