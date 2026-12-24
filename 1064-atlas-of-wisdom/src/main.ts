import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { AtlasAudio } from './audio';
import { MISSIONS } from './data/missions';
import { AlgebraStation } from './stations/algebraStation';
import { AstrolabeStation } from './stations/astrolabeStation';
import { OpticsStation } from './stations/opticsStation';
import type { LoadedAssets, SaveData, ScreenState, StationId } from './types';
import { OverlayManager } from './ui/overlays';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  completedMissions: [],
  highScore: 0,
  seenConcepts: [],
  tutorialDone: false,
};

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

class AtlasOfWisdomApp {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private hudLayer: HTMLElement;
  private controlsBar: HTMLElement;
  private objectiveBanner: HTMLElement;
  private audio: AtlasAudio;
  private overlays: OverlayManager;

  private assets: LoadedAssets = {
    observatoryBg: null,
    mentorPortrait: null,
    oilLamp: null,
    astrolabeMater: null,
  };

  private saveData: SaveData = structuredClone(DEFAULT_SAVE);
  private screen: ScreenState = 'title';
  private paused = false;
  private missionIndex = 0;
  private activeStation: StationId = 'optics';
  private score = 0;
  private sundownRemaining = MISSIONS[0].sundownSeconds;
  private isNight = false;
  private lastTickSecond = -1;
  private completedStations: Record<StationId, boolean> = {
    optics: false,
    astrolabe: false,
    algebra: false,
  };

  private optics!: OpticsStation;
  private astrolabe!: AstrolabeStation;
  private algebra!: AlgebraStation;

  private width = 1280;
  private height = 720;
  private dpr = 1;
  private animTime = 0;
  private lastFrameMs = 0;
  private rafId = 0;
  private lastGamepadPoll = 0;
  private titleStars: Array<{ x: number; y: number; r: number; p: number }> = [];

  constructor() {
    this.canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    this.ctx = this.canvas.getContext('2d')!;
    this.hudLayer = document.getElementById('hud-layer')!;
    this.controlsBar = document.getElementById('station-controls')!;
    this.objectiveBanner = document.getElementById('objective-banner')!;
    this.audio = new AtlasAudio();

    this.overlays = new OverlayManager({
      onStartGame: (skipTutorial) => this.handleStartGame(skipTutorial),
      onFinishTutorial: () => this.finishTutorial(),
      onDismissModal: () => this.dismissModal(),
      onNextMission: () => this.startMission(Math.min(MISSIONS.length - 1, this.missionIndex + 1)),
      onReplayMission: () => this.startMission(this.missionIndex),
      onSelectMission: (idx) => this.startMission(idx),
    });

    this.initTitleStars();
    this.initStations();
    this.bindEvents();
    this.registerWindowHandle();
  }

  private initTitleStars(): void {
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 48; i++) {
      this.titleStars.push({
        x: rand(),
        y: rand() * 0.55,
        r: 1 + rand() * 1.8,
        p: rand() * Math.PI * 2,
      });
    }
  }

  private initStations(): void {
    const m = MISSIONS[this.missionIndex];
    this.optics = new OpticsStation(
      m.optics,
      this.audio,
      (bonus) => this.completeStation('optics', bonus),
      (msg) => this.overlays.showToast(msg),
    );
    this.astrolabe = new AstrolabeStation(
      m.astrolabe,
      this.audio,
      () => {
        this.rebuildStationControls();
        this.maybeShowConcept('starlight');
      },
      (bonus) => this.completeStation('astrolabe', bonus),
      (msg) => this.overlays.showToast(msg),
    );
    this.algebra = new AlgebraStation(
      m.algebra,
      this.audio,
      (bonus) => this.completeStation('algebra', bonus),
      (msg) => this.overlays.showToast(msg),
      () => this.rebuildStationControls(),
    );
  }

  public async boot(): Promise<void> {
    this.handleResize();

    const [bg, mentor, lamp, mater, loadedSave] = await Promise.all([
      loadImage('assets/backgrounds/observatory_bg.png'),
      loadImage('assets/sprites/mentor_scholar.png'),
      loadImage('assets/sprites/oil_lamp.png'),
      loadImage('assets/sprites/astrolabe_mater.png'),
      loadState<SaveData>('atlas_save_v1', DEFAULT_SAVE),
      document.fonts.ready.catch(() => undefined),
      this.audio.init(),
    ]);

    this.assets = {
      observatoryBg: bg,
      mentorPortrait: mentor,
      oilLamp: lamp,
      astrolabeMater: mater,
    };

    if (loadedSave && typeof loadedSave === 'object') {
      this.saveData = {
        ...structuredClone(DEFAULT_SAVE),
        ...loadedSave,
        completedMissions: Array.isArray(loadedSave.completedMissions) ? loadedSave.completedMissions : [],
        seenConcepts: Array.isArray(loadedSave.seenConcepts) ? loadedSave.seenConcepts : [],
        highScore: Number.isFinite(loadedSave.highScore) ? loadedSave.highScore : 0,
      };
    }

    registerAutoSave(() => ({ atlas_save_v1: this.saveData }), { intervalMs: 12000 });

    this.updateMuteButton();
    this.overlays.showTitle(this.saveData.highScore, this.saveData.completedMissions.length);

    this.lastFrameMs = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.1, Math.max(0, (now - this.lastFrameMs) / 1000));
      this.lastFrameMs = now;
      this.step(dt);
      this.render();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.handleResize());

    // Station tabs
    document.querySelectorAll<HTMLButtonElement>('.station-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        const st = btn.dataset.station as StationId | undefined;
        if (st) this.selectStation(st);
      });
    });

    document.getElementById('btn-glossary')?.addEventListener('click', () => {
      this.audio.play('parchment_flip');
      this.overlays.showGlossary();
    });

    document.getElementById('btn-guide')?.addEventListener('click', () => {
      this.audio.play('parchment_flip');
      const conceptId =
        this.activeStation === 'astrolabe' && this.astrolabe.state.phase === 'starlight'
          ? 'starlight'
          : this.activeStation;
      this.overlays.showConcept(conceptId);
    });

    document.getElementById('btn-mute')?.addEventListener('click', () => {
      this.audio.toggleMute();
      this.updateMuteButton();
    });

    // Pointer interaction on canvas
    const getCanvasPoint = (ev: PointerEvent) => {
      const rect = this.canvas.getBoundingClientRect();
      return { x: ev.clientX - rect.left, y: ev.clientY - rect.top };
    };

    this.canvas.addEventListener('pointerdown', (ev) => {
      this.audio.unlockAndStartBgm();
      if (this.screen !== 'playing' || this.overlays.isOpen()) return;
      const p = getCanvasPoint(ev);
      if (this.activeStation === 'optics') this.optics.onPointerDown(p.x, p.y);
      else if (this.activeStation === 'astrolabe') this.astrolabe.onPointerDown(p.x, p.y);
      else if (this.activeStation === 'algebra') this.algebra.onPointerDown(p.x, p.y);
      this.syncLiveReadouts();
    });

    window.addEventListener('pointermove', (ev) => {
      if (this.screen !== 'playing' || this.overlays.isOpen()) return;
      const p = getCanvasPoint(ev);
      if (this.activeStation === 'optics') this.optics.onPointerMove(p.x, p.y);
      else if (this.activeStation === 'astrolabe') this.astrolabe.onPointerMove(p.x, p.y);
      else if (this.activeStation === 'algebra') this.algebra.onPointerMove(p.x, p.y);
      this.syncLiveReadouts();
    });

    window.addEventListener('pointerup', (ev) => {
      if (this.screen !== 'playing') return;
      const p = getCanvasPoint(ev);
      if (this.activeStation === 'optics') this.optics.onPointerUp();
      else if (this.activeStation === 'astrolabe') this.astrolabe.onPointerUp();
      else if (this.activeStation === 'algebra') this.algebra.onPointerUp(p.x, p.y);
      this.syncLiveReadouts();
    });

    window.addEventListener('keydown', (ev) => {
      if (this.screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) {
        this.handleStartGame(false);
        return;
      }
      if (this.overlays.isOpen()) {
        if (ev.key === 'Escape') this.dismissModal();
        return;
      }
      if (this.screen !== 'playing') return;

      if (ev.key === '1') this.selectStation('optics');
      else if (ev.key === '2') this.selectStation('astrolabe');
      else if (ev.key === '3') this.selectStation('algebra');
      else if (ev.key === 'g' || ev.key === 'G') {
        this.audio.play('parchment_flip');
        this.overlays.showGlossary();
      } else if (ev.key === 'm' || ev.key === 'M') {
        this.audio.toggleMute();
        this.updateMuteButton();
      } else {
        if (this.activeStation === 'optics') this.optics.handleKey(ev.key);
        else if (this.activeStation === 'astrolabe') this.astrolabe.handleKey(ev.key, this.isNight);
        else if (this.activeStation === 'algebra') this.algebra.handleKey(ev.key);
        this.syncLiveReadouts();
      }
    });
  }

  private handleResize(): void {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  private updateMuteButton(): void {
    const btn = document.getElementById('btn-mute');
    if (btn) btn.textContent = this.audio.isMuted() ? 'Audio: Off' : 'Audio: On';
  }

  private tutorialStep = 0;

  private handleStartGame(skipTutorial: boolean): void {
    this.audio.unlockAndStartBgm();
    this.audio.play('parchment_flip');
    this.startMission(0, !skipTutorial && !this.saveData.tutorialDone);
  }

  private finishTutorial(): void {
    this.audio.play('light_chime');
    this.saveData.tutorialDone = true;
    void saveState('atlas_save_v1', this.saveData);
    this.hideMentorRibbon();
  }

  private showMentorRibbon(stepIndex: number): void {
    const ribbon = document.getElementById('mentor-ribbon');
    const textEl = document.getElementById('mentor-ribbon-text');
    const nextBtn = document.getElementById('btn-ribbon-next');
    if (!ribbon || !textEl || !nextBtn) return;

    const steps = [
      '<strong>Master Zayd (Intro 1/3):</strong> Welcome to the House of Wisdom! Test <em>Light Enters</em> below, then drag the lamp or tune <em>Iris &amp; Screen</em> to focus the inverted flame.',
      '<strong>Master Zayd (Intro 2/3):</strong> Watch the <em>Sundown</em> bar! Switch between Optics, Astrolabe, and Algebra anytime using the top golden tabs.',
      '<strong>Master Zayd (Intro 3/3):</strong> Every station mirrors real science &amp; math. Click <em>Guide</em> or <em>Glossary</em> anytime for plain-English explanations!',
    ];
    this.tutorialStep = Math.max(0, Math.min(steps.length - 1, stepIndex));
    textEl.innerHTML = steps[this.tutorialStep];
    nextBtn.textContent = this.tutorialStep === steps.length - 1 ? 'Got It' : 'Next Tip';
    ribbon.classList.remove('hidden');
  }

  private hideMentorRibbon(): void {
    document.getElementById('mentor-ribbon')?.classList.add('hidden');
  }

  private showModalWithHiddenHud(showFn: () => void): void {
    this.hudLayer.style.display = 'none';
    showFn();
  }

  private prepareMissionState(index: number): void {
    this.missionIndex = Math.max(0, Math.min(MISSIONS.length - 1, index));
    const m = MISSIONS[this.missionIndex];
    this.sundownRemaining = m.sundownSeconds;
    this.isNight = false;
    this.lastTickSecond = -1;
    this.completedStations = { optics: false, astrolabe: false, algebra: false };
    this.activeStation = 'optics';

    this.optics.reset(m.optics);
    this.astrolabe.reset(m.astrolabe);
    this.algebra.reset(m.algebra);

    const cityEl = document.getElementById('hud-city');
    const titleEl = document.getElementById('hud-mission-name');
    const shortCity = m.city.split('·')[0].trim().toUpperCase();
    if (cityEl) cityEl.textContent = `${shortCity} · MISSION ${m.id} OF ${MISSIONS.length}`;
    if (titleEl) titleEl.textContent = m.title;

    this.updateStationTabs();
    this.rebuildStationControls();
    this.updateSundownHud();
  }

  public startMission(index = 0, showIntroRibbon = false): void {
    this.audio.unlockAndStartBgm();
    this.prepareMissionState(index);
    this.screen = 'playing';
    this.overlays.hide();
    this.hudLayer.style.display = 'flex';
    if (showIntroRibbon) {
      this.showMentorRibbon(0);
    } else {
      this.hideMentorRibbon();
    }
  }

  public selectStation(station: StationId): void {
    if (this.activeStation === station) return;
    this.activeStation = station;
    this.audio.play('parchment_flip');
    this.hideMentorRibbon();
    this.updateStationTabs();
    this.rebuildStationControls();
    this.maybeShowConcept(station);
  }

  private maybeShowConcept(conceptId: string): void {
    if (this.saveData.seenConcepts.includes(conceptId)) return;
    this.saveData.seenConcepts.push(conceptId);
    void saveState('atlas_save_v1', this.saveData);
    this.showModalWithHiddenHud(() => this.overlays.showConcept(conceptId));
  }

  public dismissModal(): void {
    this.audio.play('brass_click', { volume: 0.5 });
    this.overlays.hide();
    if (this.screen === 'playing') {
      this.hudLayer.style.display = 'flex';
    }
  }

  private completeStation(station: StationId, bonus: number): void {
    if (this.completedStations[station]) return;
    this.completedStations[station] = true;
    this.score += bonus;
    this.updateStationTabs();
    this.rebuildStationControls();

    const allDone =
      this.completedStations.optics && this.completedStations.astrolabe && this.completedStations.algebra;

    if (allDone) {
      const timeBonus = Math.round(this.sundownRemaining * 2);
      this.score += timeBonus;
      if (!this.saveData.completedMissions.includes(MISSIONS[this.missionIndex].id)) {
        this.saveData.completedMissions.push(MISSIONS[this.missionIndex].id);
      }
      this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
      void saveState('atlas_save_v1', this.saveData);

      this.screen = 'mission_complete';
      const isGrand = this.missionIndex === MISSIONS.length - 1;
      this.showModalWithHiddenHud(() =>
        this.overlays.showMissionComplete(
          MISSIONS[this.missionIndex],
          this.missionIndex,
          this.score,
          this.sundownRemaining,
          isGrand,
        ),
      );
    } else {
      const nextStation: StationId = !this.completedStations.optics
        ? 'optics'
        : !this.completedStations.astrolabe
        ? 'astrolabe'
        : 'algebra';
      const label = nextStation === 'astrolabe' ? 'Brass Astrolabe' : nextStation === 'algebra' ? 'Geometric Algebra' : 'Optics';
      this.overlays.showToast(`Station sealed! (+${bonus} pts) Head to ${label} next.`);
    }
  }

  private updateStationTabs(): void {
    document.querySelectorAll<HTMLButtonElement>('.station-tab').forEach((btn) => {
      const st = btn.dataset.station as StationId;
      btn.classList.toggle('active', st === this.activeStation);
      btn.classList.toggle('done', Boolean(this.completedStations[st]));
      const badge = btn.querySelector('.tab-badge');
      if (badge) {
        badge.textContent = this.completedStations[st] ? '✓' : st === 'optics' ? '1' : st === 'astrolabe' ? '2' : '3';
      }
    });
  }

  private rebuildStationControls(): void {
    const m = MISSIONS[this.missionIndex];
    this.controlsBar.innerHTML = '';

    if (this.activeStation === 'optics') {
      const st = this.optics.state;
      this.objectiveBanner.innerHTML = `<strong>Optics Goal:</strong> ${m.optics.prompt}`;

      this.controlsBar.innerHTML = `
        <button class="action-btn secondary ${st.hypothesis === 'eyebeam' ? 'active-choice' : ''}" id="btn-hyp-eye" type="button">Test: Eye-Beam</button>
        <button class="action-btn secondary ${st.hypothesis === 'straight_light' ? 'active-choice' : ''}" id="btn-hyp-light" type="button">Test: Light Enters</button>
        <div class="ctrl-group">
          <span class="ctrl-label">Iris</span>
          <input class="ctrl-slider" id="sl-aperture" type="range" min="12" max="95" value="${Math.round(st.aperture * 100)}" />
          <span class="ctrl-val" id="val-aperture">${Math.round(st.aperture * 100)}%</span>
        </div>
        <div class="ctrl-group">
          <span class="ctrl-label">Screen</span>
          <input class="ctrl-slider" id="sl-screen" type="range" min="25" max="95" value="${Math.round(st.screenDist * 100)}" />
          <span class="ctrl-val" id="val-screen">${Math.round(st.screenDist * 100)}%</span>
        </div>
        <button class="action-btn" id="btn-record-optics" type="button">${st.completed ? 'Proof Recorded ✓' : 'Record Proof'}</button>
      `;

      document.getElementById('btn-hyp-eye')?.addEventListener('click', () => {
        this.optics.setHypothesis('eyebeam');
        this.rebuildStationControls();
      });
      document.getElementById('btn-hyp-light')?.addEventListener('click', () => {
        this.optics.setHypothesis('straight_light');
        this.rebuildStationControls();
      });
      document.getElementById('sl-aperture')?.addEventListener('input', (e) => {
        const v = Number((e.target as HTMLInputElement).value) / 100;
        this.optics.setAperture(v);
        this.syncLiveReadouts();
      });
      document.getElementById('sl-screen')?.addEventListener('input', (e) => {
        const v = Number((e.target as HTMLInputElement).value) / 100;
        this.optics.setScreenDist(v);
        this.syncLiveReadouts();
      });
      document.getElementById('btn-record-optics')?.addEventListener('click', () => {
        this.optics.tryRecordProof();
      });
    } else if (this.activeStation === 'astrolabe') {
      const st = this.astrolabe.state;
      if (st.phase === 'calibrate') {
        this.objectiveBanner.innerHTML = `<strong>Astrolabe Goal:</strong> ${m.astrolabe.prompt}`;
        this.controlsBar.innerHTML = `
          <button class="action-btn secondary ${st.activeDial === 'alidade' ? 'active-choice' : ''}" id="btn-dial-ali" type="button">Alidade (${m.astrolabe.targetAltitudeDeg}°)</button>
          <button class="action-btn secondary ${st.activeDial === 'rete' ? 'active-choice' : ''}" id="btn-dial-rete" type="button">Rete (${m.astrolabe.targetReteDeg}°)</button>
          <button class="action-btn secondary" id="btn-nudge-m5" type="button">-5°</button>
          <button class="action-btn secondary" id="btn-nudge-m1" type="button">-1°</button>
          <button class="action-btn secondary" id="btn-nudge-p1" type="button">+1°</button>
          <button class="action-btn secondary" id="btn-nudge-p5" type="button">+5°</button>
          <button class="action-btn" id="btn-lock-astro" type="button">Lock Calibration</button>
        `;

        document.getElementById('btn-dial-ali')?.addEventListener('click', () => {
          this.astrolabe.setActiveDial('alidade');
          this.rebuildStationControls();
        });
        document.getElementById('btn-dial-rete')?.addEventListener('click', () => {
          this.astrolabe.setActiveDial('rete');
          this.rebuildStationControls();
        });
        document.getElementById('btn-nudge-m5')?.addEventListener('click', () => this.astrolabe.nudgeDial(-5));
        document.getElementById('btn-nudge-m1')?.addEventListener('click', () => this.astrolabe.nudgeDial(-1));
        document.getElementById('btn-nudge-p1')?.addEventListener('click', () => this.astrolabe.nudgeDial(1));
        document.getElementById('btn-nudge-p5')?.addEventListener('click', () => this.astrolabe.nudgeDial(5));
        document.getElementById('btn-lock-astro')?.addEventListener('click', () => {
          this.astrolabe.tryLockCalibration(this.isNight);
        });
      } else {
        const nextStar = m.astrolabe.stars[st.lockedStars];
        this.objectiveBanner.innerHTML = st.completed
          ? `<strong>Starlight Complete:</strong> ${m.astrolabe.constellationName} celestial coordinates locked!`
          : `<strong>Starlight Goal:</strong> Tap <strong>${nextStar?.name}</strong> (${nextStar?.constellation}) on the cobalt sky dome.`;
        this.controlsBar.innerHTML = st.completed
          ? `<button class="action-btn" id="btn-go-algebra" type="button">Next: Algebra Bench →</button>`
          : `<button class="action-btn" id="btn-sight-star" type="button">Sight ${nextStar?.name}</button>`;

        document.getElementById('btn-sight-star')?.addEventListener('click', () => {
          this.astrolabe.lockNextStar();
          this.rebuildStationControls();
        });
        document.getElementById('btn-go-algebra')?.addEventListener('click', () => {
          this.selectStation('algebra');
        });
      }
    } else if (this.activeStation === 'algebra') {
      const st = this.algebra.state;
      const halfB = m.algebra.b / 2;
      this.objectiveBanner.innerHTML = `<strong>Algebra Goal:</strong> ${m.algebra.prompt}`;

      if (st.stage === 'place_tiles') {
        this.controlsBar.innerHTML = `
          <button class="action-btn secondary" id="btn-place-x2" type="button" ${st.placedX2 ? 'disabled' : ''}>${st.placedX2 ? 'x² ✓' : 'Place x²'}</button>
          <button class="action-btn secondary" id="btn-place-r1" type="button" ${st.placedRightRect ? 'disabled' : ''}>${st.placedRightRect ? `${halfB}x Right ✓` : `Place ${halfB}x (Right)`}</button>
          <button class="action-btn secondary" id="btn-place-r2" type="button" ${st.placedBottomRect ? 'disabled' : ''}>${st.placedBottomRect ? `${halfB}x Bottom ✓` : `Place ${halfB}x (Bottom)`}</button>
        `;
        document.getElementById('btn-place-x2')?.addEventListener('click', () => {
          this.algebra.placeTile('x2');
          this.rebuildStationControls();
        });
        document.getElementById('btn-place-r1')?.addEventListener('click', () => {
          this.algebra.placeTile('rect1');
          this.rebuildStationControls();
        });
        document.getElementById('btn-place-r2')?.addEventListener('click', () => {
          this.algebra.placeTile('rect2');
          this.rebuildStationControls();
        });
      } else if (st.stage === 'choose_corner') {
        this.controlsBar.innerHTML = `
          <span class="ctrl-label">Add corner (${halfB}×${halfB}):</span>
          ${m.algebra.cornerChoices
            .map((v) => `<button class="action-btn" data-corner="${v}" type="button">+${v}</button>`)
            .join('')}
        `;
        this.controlsBar.querySelectorAll<HTMLButtonElement>('[data-corner]').forEach((b) => {
          b.addEventListener('click', () => this.algebra.pickCorner(Number(b.dataset.corner)));
        });
      } else if (st.stage === 'solve_x') {
        const total = m.algebra.c + halfB * halfB;
        this.controlsBar.innerHTML = `
          <span class="ctrl-label">(x+${halfB})² = ${total} ⇒ x =</span>
          ${m.algebra.rootChoices
            .map((v) => `<button class="action-btn" data-root="${v}" type="button">x = ${v} mm</button>`)
            .join('')}
        `;
        this.controlsBar.querySelectorAll<HTMLButtonElement>('[data-root]').forEach((b) => {
          b.addEventListener('click', () => this.algebra.pickRoot(Number(b.dataset.root)));
        });
      } else {
        this.controlsBar.innerHTML = `<span class="ctrl-label" style="color:#69E2A8;">Scale Engraved: x = ${m.algebra.solutionX} mm ✓</span>`;
      }
    }
  }

  private syncLiveReadouts(): void {
    if (this.activeStation === 'optics') {
      const slAp = document.getElementById('sl-aperture') as HTMLInputElement | null;
      const valAp = document.getElementById('val-aperture');
      const slSc = document.getElementById('sl-screen') as HTMLInputElement | null;
      const valSc = document.getElementById('val-screen');
      if (slAp) slAp.value = String(Math.round(this.optics.state.aperture * 100));
      if (valAp) valAp.textContent = `${Math.round(this.optics.state.aperture * 100)}%`;
      if (slSc) slSc.value = String(Math.round(this.optics.state.screenDist * 100));
      if (valSc) valSc.textContent = `${Math.round(this.optics.state.screenDist * 100)}%`;
    }
  }

  private updateSundownHud(): void {
    const m = MISSIONS[this.missionIndex];
    const ratio = Math.max(0, Math.min(1, this.sundownRemaining / m.sundownSeconds));
    const fill = document.getElementById('sundown-fill');
    const timeEl = document.getElementById('sundown-time');
    const labelEl = document.getElementById('sundown-label');
    const sunIcon = document.getElementById('sun-icon');

    if (fill) fill.style.width = `${(ratio * 100).toFixed(1)}%`;
    if (sunIcon) sunIcon.classList.toggle('night', this.isNight);
    if (labelEl) labelEl.textContent = this.isNight ? 'STARLIGHT' : 'SUNDOWN';
    if (timeEl) {
      if (this.isNight) {
        timeEl.textContent = 'DUSK';
      } else {
        const mins = Math.floor(this.sundownRemaining / 60);
        const secs = Math.floor(this.sundownRemaining % 60);
        timeEl.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
      }
    }
  }

  private pollGamepad(now: number): void {
    if (now - this.lastGamepadPoll < 120) return;
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const gp = pads[0];
    if (!gp || this.screen !== 'playing' || this.overlays.isOpen()) return;

    const ax = gp.axes[0] ?? 0;
    const ay = gp.axes[1] ?? 0;
    if (Math.abs(ax) > 0.45 || Math.abs(ay) > 0.45) {
      this.lastGamepadPoll = now;
      if (this.activeStation === 'optics') {
        if (Math.abs(ax) > 0.45) this.optics.setAperture(this.optics.state.aperture + Math.sign(ax) * 0.03);
        if (Math.abs(ay) > 0.45) this.optics.setLampY(this.optics.state.lampY + Math.sign(ay) * 0.05);
        this.syncLiveReadouts();
      } else if (this.activeStation === 'astrolabe') {
        if (Math.abs(ax) > 0.45) this.astrolabe.nudgeDial(Math.sign(ax) * 2);
      }
    }
    if (gp.buttons[0]?.pressed) {
      this.lastGamepadPoll = now + 180;
      if (this.activeStation === 'optics') this.optics.tryRecordProof();
      else if (this.activeStation === 'astrolabe') {
        if (this.astrolabe.state.phase === 'calibrate') this.astrolabe.tryLockCalibration(this.isNight);
        else this.astrolabe.lockNextStar();
      } else if (this.activeStation === 'algebra') {
        this.algebra.placeNextTile();
      }
    }
  }

  public step(dt: number): void {
    this.animTime += dt;
    if (this.paused) return;

    this.pollGamepad(performance.now());

    if (this.screen === 'playing' && !this.overlays.isOpen()) {
      if (!this.isNight && this.sundownRemaining > 0) {
        this.sundownRemaining = Math.max(0, this.sundownRemaining - dt);
        const secInt = Math.ceil(this.sundownRemaining);
        if (secInt <= 15 && secInt > 0 && secInt !== this.lastTickSecond) {
          this.lastTickSecond = secInt;
          this.audio.play('sundown_tick', { volume: 0.45 });
        }
        if (this.sundownRemaining <= 0) {
          this.isNight = true;
          this.astrolabe.switchToStarlightAtDusk();
        }
        this.updateSundownHud();
      }
    }

    this.optics.update(dt);
    this.astrolabe.update(dt);
    this.algebra.update(dt);
  }

  private render(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    ctx.clearRect(0, 0, w, h);

    // 1. Full-bleed Observatory Background (aspect-cover)
    if (this.assets.observatoryBg) {
      const img = this.assets.observatoryBg;
      const scale = Math.max(w / img.width, h / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);
    } else {
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#071326');
      bg.addColorStop(1, '#1A345E');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
    }

    // 2. Dynamic Dusk-to-Starlight Atmospheric Wash
    const m = MISSIONS[this.missionIndex];
    const sundownRatio = Math.max(0, Math.min(1, this.sundownRemaining / m.sundownSeconds));
    const nightStrength = this.screen === 'title' ? 0.25 : 1 - sundownRatio;
    ctx.fillStyle = `rgba(6, 16, 38, ${(0.22 + nightStrength * 0.44).toFixed(2)})`;
    ctx.fillRect(0, 0, w, h);

    // Subtle twinkling stars over upper sky
    this.titleStars.forEach((s) => {
      const alpha = (0.25 + 0.55 * nightStrength) * (0.5 + 0.5 * Math.sin(this.animTime * 2.2 + s.p));
      ctx.fillStyle = `rgba(255, 244, 210, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // 3. Subtle Ornate Rotating Islamic Geometric Star Rose behind Title
    if (this.screen === 'title') {
      this.drawGeometricCompassRose(ctx, w * 0.5, h * 0.5, Math.min(w, h) * 0.42, this.animTime * 0.08);
      return;
    }

    // 4. Active Bench Station Canvas
    if (this.activeStation === 'optics') {
      this.optics.render(ctx, w, h, this.assets);
    } else if (this.activeStation === 'astrolabe') {
      this.astrolabe.render(ctx, w, h, this.assets, sundownRatio);
    } else if (this.activeStation === 'algebra') {
      this.algebra.render(ctx, w, h);
    }
  }

  private drawGeometricCompassRose(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    rot: number,
  ): void {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.strokeStyle = 'rgba(243, 210, 122, 0.22)';
    ctx.lineWidth = 1.5;

    // Interlocking 8-pointed Rub el Hizb star motif
    for (let k = 0; k < 2; k++) {
      ctx.save();
      ctx.rotate((k * Math.PI) / 4);
      const s = radius * 1.15;
      ctx.strokeRect(-s * 0.5, -s * 0.5, s, s);
      ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.85, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.62, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        const px =
          self.activeStation === 'optics'
            ? Math.round(self.optics.state.aperture * 1000)
            : self.activeStation === 'astrolabe'
            ? Math.round(self.astrolabe.state.alidadeDeg * 10)
            : (self.algebra.state.placedX2 ? 100 : 0) + (self.algebra.state.placedRightRect ? 100 : 0);
        const py =
          self.activeStation === 'optics'
            ? Math.round((self.optics.state.lampY + 1) * 500)
            : self.activeStation === 'astrolabe'
            ? Math.round(self.astrolabe.state.reteDeg)
            : self.algebra.state.placedBottomRect ? 100 : 0;
        return {
          screen: self.screen,
          missionIndex: self.missionIndex,
          station: self.activeStation,
          score: self.score,
          lives: 3,
          sundownRemaining: Number(self.sundownRemaining.toFixed(1)),
          isNight: self.isNight,
          completedStations: { ...self.completedStations },
          player: { x: px, y: py },
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.step(dt);
        }
        self.render();
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      startMission(index = 0) {
        self.startMission(index);
      },
      selectStation(station: StationId) {
        self.selectStation(station);
      },
      dismissModal() {
        self.dismissModal();
      },
    };
  }
}

const app = new AtlasOfWisdomApp();
void app.boot();
