(() => {
  // ../opt/pillowfort/web-kit/platform.ts
  var HOST_STORAGE_TIMEOUT_MS = 2e3;
  var timedOutStorages = /* @__PURE__ */ new WeakSet();
  function getPillowfort() {
    return globalThis.pillowfort;
  }
  function callHostStorage(storage, fn) {
    if (timedOutStorages.has(storage)) {
      return Promise.reject(new Error("Host storage timed out"));
    }
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        timedOutStorages.add(storage);
        console.warn(
          "[web-kit] host storage timed out; falling back to localStorage for this session."
        );
        reject(new Error("Host storage timed out"));
      }, HOST_STORAGE_TIMEOUT_MS);
      Promise.resolve().then(fn).then(
        (value) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            resolve(value);
          }
        },
        (err) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            reject(err);
          }
        }
      );
    });
  }
  function readLocalStorage(key, defaultValue) {
    try {
      const raw = globalThis.localStorage?.getItem(key);
      if (raw === null || raw === void 0) return defaultValue;
      return JSON.parse(raw);
    } catch {
      return defaultValue;
    }
  }
  function writeLocalStorage(key, value) {
    try {
      if (value === void 0) {
        globalThis.localStorage?.removeItem(key);
        return;
      }
      const serialized = JSON.stringify(value);
      if (serialized !== void 0) {
        globalThis.localStorage?.setItem(key, serialized);
      }
    } catch {
    }
  }
  async function loadState(key, defaultValue) {
    const storage = getPillowfort()?.storage;
    if (storage?.get) {
      try {
        const value = await callHostStorage(
          storage,
          () => storage.get(key, defaultValue)
        );
        return value === null || value === void 0 ? defaultValue : value;
      } catch {
      }
    }
    return readLocalStorage(key, defaultValue);
  }
  async function saveState(key, value) {
    const storage = getPillowfort()?.storage;
    if (storage?.set) {
      try {
        return await callHostStorage(storage, () => storage.set(key, value));
      } catch {
      }
    }
    writeLocalStorage(key, value);
    return value;
  }
  async function deleteState(key) {
    const storage = getPillowfort()?.storage;
    if (storage?.delete) {
      try {
        await callHostStorage(storage, () => storage.delete(key));
        return;
      } catch {
      }
    }
    try {
      globalThis.localStorage?.removeItem(key);
    } catch {
    }
  }
  function mirrorAutoSaveToLocalStorage(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      writeLocalStorage(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      for (const [k, v] of Object.entries(data)) {
        if (v !== void 0) writeLocalStorage(k, v);
      }
    }
  }
  async function persistAutoSaveResult(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      await saveState(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      await Promise.all(
        Object.entries(data).filter(([, v]) => v !== void 0).map(([k, v]) => saveState(k, v))
      );
    }
  }
  function registerAutoSave(callback, options = {}) {
    const storage = getPillowfort()?.storage;
    if (storage?.onAutoSave && !timedOutStorages.has(storage)) {
      return storage.onAutoSave(async (reason) => {
        const data = await callback(reason);
        if (timedOutStorages.has(storage)) {
          await persistAutoSaveResult(data, options);
          return void 0;
        }
        mirrorAutoSaveToLocalStorage(data, options);
        return data;
      }, options);
    }
    let disposed = false;
    const run = async (reason) => {
      if (disposed) return;
      try {
        const data = await callback(reason);
        await persistAutoSaveResult(data, options);
      } catch (error) {
        console.error("[web-kit] auto-save:", error);
      }
    };
    const abort = new AbortController();
    const listenerOpts = { signal: abort.signal };
    const doc = globalThis.document;
    const win = globalThis.window;
    doc?.addEventListener(
      "visibilitychange",
      () => {
        if (doc?.visibilityState === "hidden") void run("visibilitychange");
      },
      listenerOpts
    );
    win?.addEventListener("pagehide", () => void run("pagehide"), listenerOpts);
    const rawInterval = options.intervalMs ?? 1e4;
    let timer = null;
    if (Number.isFinite(rawInterval) && rawInterval > 0) {
      const clampedMs = Math.max(1e3, rawInterval);
      timer = setInterval(() => void run("interval"), clampedMs);
    }
    return () => {
      disposed = true;
      abort.abort();
      if (timer !== null) clearInterval(timer);
    };
  }

  // ../opt/pillowfort/web-kit/audio.ts
  function clamp01(v) {
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
  }
  async function readSavedMute(key) {
    const val = await loadState(key, null);
    return typeof val === "boolean" ? val : null;
  }
  function writeSavedMute(key, muted) {
    void saveState(key, muted);
  }
  function createAudio(options = {}) {
    let bgmVolume = clamp01(options.bgmVolume ?? 0.5);
    let sfxVolume = clamp01(options.sfxVolume ?? 0.8);
    let muted = Boolean(options.muted ?? false);
    const muteStorageKey = options.muteStorageKey;
    const defaultSfxMinGapMs = Math.max(0, options.defaultSfxMinGapMs ?? 40);
    const now = options.now ?? (() => performance.now());
    let ctx = null;
    let masterGain = null;
    let bgmGain = null;
    let sfxGain = null;
    let disposed = false;
    let muteExplicitlySet = false;
    const rawBytes = /* @__PURE__ */ new Map();
    const decoded = /* @__PURE__ */ new Map();
    const pendingLoads = /* @__PURE__ */ new Map();
    const registeredKeys = /* @__PURE__ */ new Set();
    const pendingDecodes = /* @__PURE__ */ new Map();
    const lastSfxAt = /* @__PURE__ */ new Map();
    let currentBgm = null;
    let pendingBgm = null;
    let loadingBgmKey = null;
    let bgmGeneration = 0;
    if (muteStorageKey) {
      void readSavedMute(muteStorageKey).then((saved) => {
        if (!disposed && !muteExplicitlySet && saved !== null) {
          muted = saved;
          syncGains();
        }
      });
    }
    function syncGains() {
      if (masterGain) masterGain.gain.value = muted ? 0 : 1;
      if (bgmGain) bgmGain.gain.value = bgmVolume;
      if (sfxGain) sfxGain.gain.value = sfxVolume;
    }
    function ensureContext() {
      if (disposed) return null;
      if (ctx) return ctx;
      const ctor = options.createContext ?? (() => {
        const AudioCtx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
        if (!AudioCtx) throw new Error("AudioContext unavailable");
        return new AudioCtx();
      });
      try {
        ctx = ctor();
        masterGain = ctx.createGain();
        bgmGain = ctx.createGain();
        sfxGain = ctx.createGain();
        bgmGain.connect(masterGain);
        sfxGain.connect(masterGain);
        masterGain.connect(ctx.destination);
        syncGains();
        return ctx;
      } catch {
        ctx = null;
        return null;
      }
    }
    async function fetchBytes(url) {
      try {
        const res = await fetch(String(url));
        if (!res.ok) return null;
        return await res.arrayBuffer();
      } catch {
        return null;
      }
    }
    async function resolveBuffer(keyOrUrl) {
      if (disposed) return null;
      const cached = decoded.get(keyOrUrl);
      if (cached) return cached;
      const inflight = pendingDecodes.get(keyOrUrl);
      if (inflight) return inflight;
      const task = (async () => {
        try {
          const pendingLoad = pendingLoads.get(keyOrUrl);
          if (pendingLoad) {
            await pendingLoad;
            if (disposed) return null;
            const afterLoad = decoded.get(keyOrUrl);
            if (afterLoad) return afterLoad;
          }
          const audioCtx = ensureContext();
          if (!audioCtx) return null;
          let bytes = rawBytes.get(keyOrUrl);
          if (!bytes) {
            if (registeredKeys.has(keyOrUrl)) return null;
            const fetched = await fetchBytes(keyOrUrl);
            if (!fetched || disposed) return null;
            bytes = fetched;
          }
          const buf = await audioCtx.decodeAudioData(bytes.slice(0));
          if (disposed) return null;
          rawBytes.delete(keyOrUrl);
          decoded.set(keyOrUrl, buf);
          return buf;
        } catch {
          rawBytes.delete(keyOrUrl);
          return null;
        } finally {
          pendingDecodes.delete(keyOrUrl);
        }
      })();
      pendingDecodes.set(keyOrUrl, task);
      return task;
    }
    function stopBgm(fadeMs = 0) {
      bgmGeneration++;
      pendingBgm = null;
      loadingBgmKey = null;
      if (!currentBgm) return;
      const active = currentBgm;
      currentBgm = null;
      try {
        if (fadeMs > 0 && ctx && active.gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          active.gain.gain.cancelScheduledValues?.(t);
          active.gain.gain.setValueAtTime?.(active.gain.gain.value, t);
          active.gain.gain.linearRampToValueAtTime(0, t + fadeMs / 1e3);
          active.source.stop(t + fadeMs / 1e3);
        } else {
          active.source.stop();
        }
      } catch {
      }
    }
    function startBgmNow(key, opts, gen) {
      loadingBgmKey = key;
      void resolveBuffer(key).then((buffer) => {
        if (gen === bgmGeneration && loadingBgmKey === key) {
          loadingBgmKey = null;
        }
        if (disposed || gen !== bgmGeneration || !buffer || !ctx || !bgmGain) {
          return;
        }
        if (ctx.state === "suspended") {
          pendingBgm = { key, opts };
          return;
        }
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        const targetVol = clamp01(opts.volume ?? 1);
        source.buffer = buffer;
        source.loop = opts.loop ?? true;
        source.connect(gain);
        gain.connect(bgmGain);
        const fadeMs = Math.max(0, opts.fadeMs ?? 0);
        if (fadeMs > 0 && gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          gain.gain.setValueAtTime?.(0, t);
          gain.gain.linearRampToValueAtTime(targetVol, t + fadeMs / 1e3);
        } else {
          gain.gain.value = targetVol;
        }
        source.onended = () => {
          if (currentBgm?.source === source) {
            currentBgm = null;
          }
        };
        source.start();
        currentBgm = { key, source, gain };
      });
    }
    function playBgm(keyOrUrl, opts = {}) {
      if (disposed) return;
      if (currentBgm?.key === keyOrUrl || loadingBgmKey === keyOrUrl) return;
      stopBgm(opts.fadeMs ?? 0);
      const gen = ++bgmGeneration;
      const audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state === "suspended") {
        pendingBgm = { key: keyOrUrl, opts };
        return;
      }
      startBgmNow(keyOrUrl, opts, gen);
    }
    async function unlock() {
      if (disposed) return;
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      if (audioCtx.state === "suspended") {
        try {
          await audioCtx.resume();
        } catch {
          return;
        }
      }
      if (audioCtx.state === "running") {
        abort.abort();
        if (pendingBgm && !disposed) {
          const { key, opts } = pendingBgm;
          pendingBgm = null;
          startBgmNow(key, opts, bgmGeneration);
        }
      }
    }
    const abort = new AbortController();
    const win = globalThis.window;
    if (win?.addEventListener) {
      const onGesture = () => {
        void unlock();
      };
      win.addEventListener("pointerdown", onGesture, { signal: abort.signal });
      win.addEventListener("keydown", onGesture, { signal: abort.signal });
    }
    return {
      get context() {
        return ctx;
      },
      get bgmGain() {
        return bgmGain;
      },
      get sfxGain() {
        return sfxGain;
      },
      unlock,
      async load(tracks) {
        if (disposed) return { loaded: [], failed: Object.keys(tracks) };
        const loaded = [];
        const failed = [];
        await Promise.all(
          Object.entries(tracks).map(([key, url]) => {
            registeredKeys.add(key);
            const task = (async () => {
              const bytes = await fetchBytes(url);
              if (!bytes || disposed) {
                failed.push(key);
                return;
              }
              if (ctx) {
                try {
                  const buf = await ctx.decodeAudioData(bytes.slice(0));
                  if (disposed) {
                    failed.push(key);
                    return;
                  }
                  decoded.set(key, buf);
                  loaded.push(key);
                  return;
                } catch {
                  failed.push(key);
                  return;
                }
              }
              rawBytes.set(key, bytes);
              loaded.push(key);
            })();
            const tracked = task.finally(() => {
              if (pendingLoads.get(key) === tracked) {
                pendingLoads.delete(key);
              }
            });
            pendingLoads.set(key, tracked);
            return tracked;
          })
        );
        return { loaded, failed };
      },
      playBgm,
      stopBgm,
      playSfx(keyOrUrl, opts = {}) {
        if (disposed || muted) return;
        const audioCtx = ensureContext();
        if (!audioCtx || audioCtx.state === "suspended" || !sfxGain) return;
        const minGap = opts.minGapMs ?? defaultSfxMinGapMs;
        const t = now();
        const prev = lastSfxAt.get(keyOrUrl);
        if (minGap > 0 && prev !== void 0 && t - prev < minGap) return;
        lastSfxAt.set(keyOrUrl, t);
        void resolveBuffer(keyOrUrl).then((buffer) => {
          if (disposed || muted || !buffer || !ctx || !sfxGain) return;
          const source = ctx.createBufferSource();
          const gain = ctx.createGain();
          source.buffer = buffer;
          const baseRate = opts.rate ?? 1;
          const jitter = opts.jitter ?? 0;
          if (source.playbackRate) {
            source.playbackRate.value = jitter > 0 ? Math.max(0.25, baseRate + (Math.random() * 2 - 1) * jitter) : baseRate;
          }
          gain.gain.value = clamp01(opts.volume ?? 1);
          source.connect(gain);
          gain.connect(sfxGain);
          source.start();
        });
      },
      setMuted(next) {
        muteExplicitlySet = true;
        muted = Boolean(next);
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
      },
      toggleMute() {
        muteExplicitlySet = true;
        muted = !muted;
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
        return muted;
      },
      isMuted: () => muted,
      setBgmVolume(volume) {
        bgmVolume = clamp01(volume);
        syncGains();
      },
      setSfxVolume(volume) {
        sfxVolume = clamp01(volume);
        syncGains();
      },
      dispose() {
        disposed = true;
        stopBgm();
        abort.abort();
        const toClose = ctx;
        ctx = null;
        masterGain = null;
        bgmGain = null;
        sfxGain = null;
        void toClose?.close?.().catch(() => {
        });
      }
    };
  }

  // src/audio.ts
  var AUDIO_TRACKS = {
    bgm: "assets/audio/observatory_theme.mp3",
    click: "assets/audio/click_brass.wav",
    page: "assets/audio/page_turn.wav",
    sketch: "assets/audio/quill_sketch.wav",
    focus: "assets/audio/telescope_focus.wav",
    discovery: "assets/audio/discovery_chime.wav",
    victory: "assets/audio/victory_fanfare.wav"
  };
  var ObservatoryAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "heliocentric_sky_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async unlockAndStart() {
      this.audio.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.audio.load(AUDIO_TRACKS);
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    play(sfx) {
      if (!this.loaded) return;
      this.audio.playSfx(sfx, { jitter: 0.04 });
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/data/curriculum.ts
  var CHAPTER_ORDER = ["epicycles", "kepler", "jupiter", "venus"];
  var CHAPTERS = {
    epicycles: {
      id: "epicycles",
      shortLabel: "I. Epicycles",
      title: "Chapter I: Epicycles & Star Tables",
      subtitle: "Ptolemy's Geocentric Wheels vs. Tycho Brahe's Precision Data",
      toolkit: "Brass Quadrant & Star Tables",
      bannerText: "<strong>Mission I:</strong> Compare Earth-centered epicycles with the Sun-centered model, then cross-reference Tycho Brahe\u2019s Mars table to spot the 8-arcminute error."
    },
    kepler: {
      id: "kepler",
      shortLabel: "II. Kepler",
      title: "Chapter II: Kepler's Elliptical Law",
      subtitle: "Oval Orbits, Equal Areas, and Harmonic Law (T\xB2 = a\xB3)",
      toolkit: "Orbital Dividers & T\xB2 = a\xB3 Gauge",
      bannerText: "<strong>Mission II:</strong> Stretch Mars\u2019s circular orbit into an ellipse to fit Tycho\u2019s data, then tune the Orbital Calculator to prove T\xB2 = a\xB3."
    },
    jupiter: {
      id: "jupiter",
      shortLabel: "III. Jupiter",
      title: "Chapter III: Galileo's Telescope",
      subtitle: "Sketching Jupiter's Four Moons Night by Night",
      toolkit: "20\xD7 Brass Refractor & Sketch Log",
      bannerText: "<strong>Mission III:</strong> Advance nights through the brass telescope, sketch 4 nights of Jupiter\u2019s moons, and catch a moon eclipse to prove they orbit Jupiter!"
    },
    venus: {
      id: "venus",
      shortLabel: "IV. Venus",
      title: "Chapter IV: The Phases of Venus",
      subtitle: "The Final Proof That Shattered Geocentrism",
      toolkit: "Full Renaissance Observatory",
      bannerText: "<strong>Mission IV:</strong> Track Venus around the Sun, log all 4 phases (Crescent, Quarter, Gibbous, Full), and compare why the Earth-centered model cannot explain them."
    }
  };
  var TUTORIAL_STEPS = [
    {
      title: "Welcome to the Renaissance Observatory!",
      body: "For over 1,400 years, scholars taught that Earth sat motionless at the center of the sky. Your mission is to follow real historical clues\u2014star tables, math, and telescope sketches\u2014to prove the Sun-centered (heliocentric) model.",
      hint: "Watch the live star-chart sky moving behind this parchment."
    },
    {
      title: "Control Time & Switch Cosmic Models",
      body: "Use the brass Play/Pause and Speed buttons at the bottom-left to control the orbital clock. In the Field Logbook, toggle between Earth-Centered (Ptolemaic) and Sun-Centered (Heliocentric) views.",
      hint: "Notice how Ptolemy needed loops-within-loops (epicycles) to explain Mars moving backward!"
    },
    {
      title: "Complete Each Chapter to Upgrade Your Toolkit",
      body: "Follow the checklist inside the Field Logbook. Each discovery awards \u2605 points, unlocks the next historical instrument, and opens a plain-language Concept Guide.",
      hint: "Start by switching models and logging Tycho Brahe\u2019s 8-arcminute discrepancy!"
    }
  ];
  var CONCEPT_WIZARDS = {
    epicycles: {
      title: "Epicycles & Tycho Brahe\u2019s Star Tables",
      plainWords: "An epicycle is a small circle rolling along a bigger circle\u2014invented to keep Earth at the center of the universe.",
      bullets: [
        "<strong>Retrograde Motion:</strong> Sometimes Mars appears to stop and loop backward across the stars. Ptolemy added spinning sub-circles (epicycles) to explain it, while Copernicus showed it naturally happens when faster Earth overtakes Mars.",
        "<strong>Tycho Brahe\u2019s Naked-Eye Precision:</strong> Before telescopes existed, Tycho built giant brass quadrants and measured Mars\u2019s position to within 1\u20132 arcminutes (about 1/30th the width of the full Moon!).",
        "<strong>The 8-Arcminute Clue:</strong> Even with Copernicus\u2019s Sun-centered circles, Mars was still off by 8 arcminutes from Tycho\u2019s table\u2014proving circular orbits were wrong."
      ],
      realWorld: "Real-World Connection: Scientists never ignore small measurement errors! Today, GPS satellites and weather models rely on spotting tiny discrepancies between predictions and real-world measurements."
    },
    kepler: {
      title: "Kepler\u2019s Elliptical Orbits & T\xB2 = a\xB3",
      plainWords: "Planets travel in slightly stretched ovals (ellipses) with the Sun off-center\u2014and farther planets always take much longer to orbit.",
      bullets: [
        "<strong>Ellipses & Eccentricity (e):</strong> A circle has eccentricity 0. Stretching Mars\u2019s orbit to e = 0.093 aligns it perfectly with Tycho Brahe\u2019s observations!",
        "<strong>Equal Areas in Equal Times:</strong> A planet speeds up when closest to the Sun and slows down when farthest away.",
        "<strong>Kepler\u2019s Third Law (T\xB2 = a\xB3):</strong> Measure a planet\u2019s average distance from the Sun in Earth-distances (AU, called <em>a</em>) and its orbital year in Earth-years (<em>T</em>). The square of the time (T\xB2) always equals the cube of the distance (a\xB3)!"
      ],
      realWorld: "Real-World Connection: NASA mission planners still use Kepler\u2019s Third Law every day to calculate transfer orbits for Mars rovers, space telescopes, and exoplanet discoveries."
    },
    jupiter: {
      title: "Galileo\u2019s Telescope & Jupiter\u2019s Four Moons",
      plainWords: 'In 1610, Galileo pointed a homemade brass spyglass at Jupiter and discovered four tiny "stars" orbiting Jupiter\u2014not Earth!',
      bullets: [
        "<strong>Nightly Sketching:</strong> Because the four moons (Io, Europa, Ganymede, and Callisto) orbit at different speeds, their straight-line pattern changes every single night.",
        "<strong>Eclipses & Transits:</strong> When a moon slips behind Jupiter\u2019s dark shadow, it vanishes (an eclipse)! Timing these eclipses proves the moons circle right around Jupiter.",
        "<strong>Why It Matters:</strong> The old geocentric theory claimed everything in the heavens orbited Earth. Jupiter\u2019s mini solar system shattered that rule in one week."
      ],
      realWorld: "Real-World Connection: Galileo\u2019s nightly logbook sketches are an early example of time-series data collection\u2014the same method astronomers use today to track asteroids and detect distant exoplanets."
    },
    venus: {
      title: "The Phases of Venus: Final Proof",
      plainWords: 'Just like our Moon, Venus shows lit phases through a telescope\u2014and seeing a "Full" Venus is impossible if Venus stays between Earth and the Sun.',
      bullets: [
        "<strong>Geocentric Failure:</strong> In Ptolemy\u2019s Earth-centered model, Venus\u2019s epicycle stays between Earth and the Sun, so we could only ever see dark or thin crescent phases.",
        "<strong>Heliocentric Prediction:</strong> When Venus orbits the Sun, it passes behind the Sun (looking small and nearly <em>Full</em>) and swings close to Earth (looking huge and a <em>Thin Crescent</em>).",
        "<strong>Case Closed:</strong> Galileo observed the complete cycle\u2014Crescent, Quarter, Gibbous, and Full\u2014providing decisive visual proof that planets orbit the Sun."
      ],
      realWorld: 'Real-World Connection: Comparing competing models against a "smoking gun" prediction is the core of the modern scientific method\u2014used in medicine, engineering, and climate science.'
    }
  };
  var TYCHO_MARS_TABLE = [
    { date: "1582 Dec 26", observedLonDeg: 105.42, circularPredDeg: 105.44, errorArcmin: 1.2, note: "Near aphelion" },
    { date: "1585 Jan 31", observedLonDeg: 141.18, circularPredDeg: 141.25, errorArcmin: 4.2, note: "Retrograde loop" },
    { date: "1587 Mar 06", observedLonDeg: 175.6, circularPredDeg: 175.74, errorArcmin: 8.4, note: "Peak 8' error!" },
    { date: "1589 Apr 15", observedLonDeg: 214.85, circularPredDeg: 214.98, errorArcmin: 7.8, note: "Breaks circle!" },
    { date: "1591 Jun 08", observedLonDeg: 266.3, circularPredDeg: 266.35, errorArcmin: 3, note: "Near perihelion" }
  ];
  var KEPLER_PRESETS = [
    { name: "Mercury", aAU: 0.39, color: "#b7a99a" },
    { name: "Venus", aAU: 0.72, color: "#e8c97d" },
    { name: "Earth", aAU: 1, color: "#5fa4e6" },
    { name: "Mars", aAU: 1.52, color: "#d96941" },
    { name: "Mystery World (T = 8 yr)", aAU: 4, color: "#9c7ce8" }
  ];
  var GALILEAN_MOONS = [
    { name: "Io", periodDays: 1.769, orbitRadiusJupiterRadii: 2.35, color: "#f5d469", radiusPx: 4.2, phaseOffset: 0.3 },
    { name: "Europa", periodDays: 3.551, orbitRadiusJupiterRadii: 3.35, color: "#d8e7f5", radiusPx: 3.8, phaseOffset: 2.1 },
    { name: "Ganymede", periodDays: 7.155, orbitRadiusJupiterRadii: 4.65, color: "#d2b895", radiusPx: 4.8, phaseOffset: 4.2 },
    { name: "Callisto", periodDays: 16.689, orbitRadiusJupiterRadii: 6.2, color: "#a89d94", radiusPx: 4.3, phaseOffset: 1.1 }
  ];
  var VENUS_PHASES = [
    { id: "crescent", label: "Thin Crescent", desc: "Large & near Earth" },
    { id: "quarter", label: "Quarter Phase", desc: "Half-lit at side" },
    { id: "gibbous", label: "Gibbous Phase", desc: "More than half lit" },
    { id: "full", label: "Nearly Full", desc: "Small & far side of Sun" }
  ];
  var GLOSSARY_ENTRIES = [
    { term: "Geocentric Model", def: "The ancient idea (perfected by Ptolemy) that Earth sits motionless at the center of the universe while the Sun and planets orbit around it." },
    { term: "Heliocentric Model", def: "The Sun-centered model (proposed by Copernicus and refined by Kepler & Galileo) where Earth and all other planets orbit the Sun." },
    { term: "Epicycle", def: "A small circular orbit whose center rides along a larger circle (the deferent). Used in geocentric astronomy to imitate retrograde loops." },
    { term: "Retrograde Motion", def: "The temporary backward (westward) path a planet appears to trace across the background stars when Earth overtakes it in orbit." },
    { term: "Arcminute (')", def: "A tiny angle equal to 1/60th of one degree. Tycho Brahe\u2019s naked-eye tables were accurate to ~2 arcminutes\u2014sharp enough to catch an 8' circular-orbit error." },
    { term: "Ellipse & Eccentricity (e)", def: "A stretched oval shape. Eccentricity measures how stretched it is: e = 0 is a perfect circle; Mars has e = 0.093." },
    { term: "Astronomical Unit (AU)", def: 'The average distance between Earth and the Sun (~93 million miles / 150 million km). Used as the yardstick "a" in Kepler\u2019s Third Law.' },
    { term: "Kepler\u2019s Third Law (T\xB2 = a\xB3)", def: "The square of a planet\u2019s orbital period in Earth years (T\xB2) equals the cube of its average distance from the Sun in AU (a\xB3)." },
    { term: "Galilean Moons", def: "Jupiter\u2019s four largest moons\u2014Io, Europa, Ganymede, and Callisto\u2014discovered by Galileo in 1610 with a homemade telescope." },
    { term: "Eclipse & Transit", def: "An eclipse happens when a moon passes into Jupiter\u2019s dark shadow and disappears; a transit happens when a moon crosses in front of Jupiter." },
    { term: "Phases of Venus", def: "The changing sunlit shape of Venus (crescent, quarter, gibbous, full) seen from Earth as Venus orbits the Sun." }
  ];
  function createDefaultProgress() {
    return {
      comparedModels: false,
      loggedTychoError: false,
      matchedMarsEllipse: false,
      solvedKeplerLaw: false,
      jupiterSketches: [],
      loggedJupiterEclipse: false,
      loggedVenusPhases: [],
      comparedVenusModels: false
    };
  }
  function createDefaultSave() {
    return {
      schemaVersion: 1,
      activeChapter: "epicycles",
      unlockedChapters: ["epicycles"],
      completedChapters: [],
      seenWizards: [],
      tutorialDone: false,
      score: 0,
      progress: createDefaultProgress()
    };
  }

  // src/renderer/OrbitalCanvas.ts
  function computeJupiterMoons(timeDays) {
    const maxR = 6.6;
    return GALILEAN_MOONS.map((m) => {
      const angle = timeDays / m.periodDays * Math.PI * 2 + m.phaseOffset;
      const xR = Math.cos(angle) * m.orbitRadiusJupiterRadii;
      const zR = Math.sin(angle) * m.orbitRadiusJupiterRadii;
      const zBehind = zR > 0;
      const eclipsed = zBehind && Math.abs(xR) < 1.12;
      const transiting = !zBehind && Math.abs(xR) < 0.95;
      return {
        name: m.name,
        xNorm: xR / maxR,
        xJupiterRadii: xR,
        zBehind,
        eclipsed,
        transiting,
        color: m.color,
        radiusPx: m.radiusPx
      };
    });
  }
  function computeVenusObservation(orbitDays, mode) {
    const theta = orbitDays / 584 * Math.PI * 2 % (Math.PI * 2);
    if (mode === "ptolemaic") {
      const earthX2 = 0;
      const earthY2 = 0;
      const sunX2 = 1;
      const sunY2 = 0;
      const epiCenterX = 0.56;
      const epiCenterY = 0;
      const epiR = 0.26;
      const venusX2 = epiCenterX + Math.cos(theta) * epiR;
      const venusY2 = epiCenterY + Math.sin(theta) * epiR;
      const vToSunX2 = sunX2 - venusX2;
      const vToSunY2 = sunY2 - venusY2;
      const vToEarthX2 = earthX2 - venusX2;
      const vToEarthY2 = earthY2 - venusY2;
      const dSun2 = Math.hypot(vToSunX2, vToSunY2) || 1;
      const dEarth2 = Math.hypot(vToEarthX2, vToEarthY2) || 1;
      const cosPhase2 = (vToSunX2 * vToEarthX2 + vToSunY2 * vToEarthY2) / (dSun2 * dEarth2);
      const illuminatedFraction2 = Math.max(0.04, Math.min(0.42, (1 + cosPhase2) * 0.5));
      const apparentScale2 = Math.max(0.55, Math.min(0.95, 0.45 / dEarth2));
      return {
        phaseId: "crescent",
        phaseLabel: illuminatedFraction2 < 0.14 ? "New / Dark Crescent" : "Thin Crescent (Ptolemaic Limit)",
        illuminatedFraction: illuminatedFraction2,
        apparentScale: apparentScale2,
        waxing: venusY2 >= 0,
        venusX: venusX2,
        venusY: venusY2,
        earthX: earthX2,
        earthY: earthY2,
        sunX: sunX2,
        sunY: sunY2
      };
    }
    const sunX = 0;
    const sunY = 0;
    const earthX = -1;
    const earthY = 0;
    const venusR = 0.723;
    const angle = Math.PI - theta;
    const venusX = Math.cos(angle) * venusR;
    const venusY = Math.sin(angle) * venusR;
    const vToSunX = sunX - venusX;
    const vToSunY = sunY - venusY;
    const vToEarthX = earthX - venusX;
    const vToEarthY = earthY - venusY;
    const dSun = Math.hypot(vToSunX, vToSunY) || 1;
    const dEarth = Math.hypot(vToEarthX, vToEarthY) || 1;
    const cosPhase = (vToSunX * vToEarthX + vToSunY * vToEarthY) / (dSun * dEarth);
    const illuminatedFraction = Math.max(0.03, Math.min(0.99, (1 + cosPhase) * 0.5));
    const apparentScale = Math.max(0.28, Math.min(1, 0.32 / Math.max(0.32, dEarth)));
    let phaseId = "crescent";
    let phaseLabel = "Thin Crescent";
    if (illuminatedFraction >= 0.84) {
      phaseId = "full";
      phaseLabel = "Nearly Full";
    } else if (illuminatedFraction >= 0.58) {
      phaseId = "gibbous";
      phaseLabel = "Gibbous Phase";
    } else if (illuminatedFraction >= 0.36) {
      phaseId = "quarter";
      phaseLabel = "Quarter Phase";
    } else {
      phaseId = "crescent";
      phaseLabel = "Thin Crescent";
    }
    return {
      phaseId,
      phaseLabel,
      illuminatedFraction,
      apparentScale,
      waxing: venusY >= 0,
      venusX,
      venusY,
      earthX,
      earthY,
      sunX,
      sunY
    };
  }
  var OrbitalCanvas = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    // Raster sprites
    bgSky;
    sunSprite;
    jupiterSprite;
    compassSprite;
    // Background twinkling stars
    stars = [];
    // Trail history for Chapter I
    marsTrail = [];
    lastTrailModel = "ptolemaic";
    lastTrailTime = -999;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = ctx;
      this.bgSky = this.loadImage("assets/backgrounds/observatory_night_sky.png");
      this.sunSprite = this.loadImage("assets/sprites/sun_emblem.png");
      this.jupiterSprite = this.loadImage("assets/sprites/jupiter_globe.png");
      this.compassSprite = this.loadImage("assets/sprites/brass_compass_rose.png");
      let seed = 1609;
      const rand = () => {
        seed = seed * 16807 % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let i = 0; i < 85; i++) {
        this.stars.push({
          x: rand(),
          y: rand(),
          r: 0.7 + rand() * 1.5,
          phase: rand() * Math.PI * 2
        });
      }
      this.resize();
    }
    loadImage(src) {
      const img = new Image();
      img.src = src;
      return img;
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
      this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    clearTrails() {
      this.marsTrail = [];
      this.lastTrailTime = -999;
    }
    /**
     * Computes the safe usable sky rectangle unobstructed by the top bar and parchment logbook.
     */
    getSkyViewport(state, logbookVisible) {
      if (state.screen === "title") {
        return {
          x: 0,
          y: 0,
          w: this.width,
          h: this.height,
          cx: this.width * 0.5,
          cy: this.height * 0.5,
          minDim: Math.min(this.width, this.height)
        };
      }
      const isPortraitPhone = this.width <= 760 && this.height > this.width;
      const topPad = this.height <= 460 ? 46 : 62;
      const bottomControlsPad = 56;
      let rightPad = 0;
      let bottomPad = bottomControlsPad;
      if (logbookVisible) {
        if (isPortraitPhone) {
          bottomPad = Math.round(this.height * 0.44) + 48;
        } else {
          rightPad = this.width <= 980 ? 310 : Math.min(360, Math.round(this.width * 0.44));
        }
      }
      const x = 0;
      const y = topPad;
      const w = Math.max(220, this.width - rightPad);
      const h = Math.max(180, this.height - topPad - bottomPad);
      return {
        x,
        y,
        w,
        h,
        cx: x + w * 0.5,
        cy: y + h * 0.52,
        minDim: Math.min(w, h)
      };
    }
    render(state, logbookVisible, realTimeSec) {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);
      this.drawNightSkyBackdrop(realTimeSec);
      const vp = this.getSkyViewport(state, logbookVisible);
      if (state.screen === "title") {
        this.renderTitleOrrery(vp, realTimeSec);
        return;
      }
      switch (state.chapter) {
        case "epicycles":
          this.renderChapterEpicycles(vp, state);
          break;
        case "kepler":
          this.renderChapterKepler(vp, state);
          break;
        case "jupiter":
          this.renderChapterJupiter(vp, state);
          break;
        case "venus":
          this.renderChapterVenus(vp, state);
          break;
      }
    }
    drawNightSkyBackdrop(realTimeSec) {
      const ctx = this.ctx;
      ctx.fillStyle = "#0b1122";
      ctx.fillRect(0, 0, this.width, this.height);
      if (this.bgSky.complete && this.bgSky.naturalWidth > 0) {
        const imgAspect = this.bgSky.naturalWidth / this.bgSky.naturalHeight;
        const viewAspect = this.width / this.height;
        let drawW = this.width;
        let drawH = this.height;
        let drawX = 0;
        let drawY = 0;
        if (viewAspect > imgAspect) {
          drawH = this.width / imgAspect;
          drawY = (this.height - drawH) * 0.5;
        } else {
          drawW = this.height * imgAspect;
          drawX = (this.width - drawW) * 0.5;
        }
        ctx.save();
        ctx.globalAlpha = 0.78;
        ctx.drawImage(this.bgSky, drawX, drawY, drawW, drawH);
        ctx.restore();
      }
      for (const s of this.stars) {
        const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(realTimeSec * 1.8 + s.phase));
        ctx.fillStyle = `rgba(255, 240, 200, ${twinkle * 0.7})`;
        ctx.beginPath();
        ctx.arc(s.x * this.width, s.y * this.height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawCompassWatermark(cx, cy, radius, rotationRad, alpha = 0.18) {
      if (!this.compassSprite.complete || this.compassSprite.naturalWidth === 0) return;
      const ctx = this.ctx;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rotationRad);
      ctx.globalAlpha = alpha;
      ctx.drawImage(this.compassSprite, -radius, -radius, radius * 2, radius * 2);
      ctx.restore();
    }
    drawSun(x, y, radius) {
      const ctx = this.ctx;
      const glow = ctx.createRadialGradient(x, y, radius * 0.3, x, y, radius * 2.1);
      glow.addColorStop(0, "rgba(255, 214, 110, 0.55)");
      glow.addColorStop(1, "rgba(255, 190, 80, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, radius * 2.1, 0, Math.PI * 2);
      ctx.fill();
      if (this.sunSprite.complete && this.sunSprite.naturalWidth > 0) {
        ctx.drawImage(this.sunSprite, x - radius * 1.45, y - radius * 1.45, radius * 2.9, radius * 2.9);
      } else {
        ctx.fillStyle = "#f5c249";
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawPlanetBody(x, y, radius, color, label, labelOffsetY = -14) {
      const ctx = this.ctx;
      ctx.save();
      const grad = ctx.createRadialGradient(x - radius * 0.35, y - radius * 0.35, radius * 0.15, x, y, radius);
      grad.addColorStop(0, "#fff7e4");
      grad.addColorStop(0.35, color);
      grad.addColorStop(1, "#1a120a");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(240, 207, 133, 0.7)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      if (label) {
        ctx.font = "700 12px Spectral, Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(10, 15, 30, 0.78)";
        const tw = ctx.measureText(label).width;
        ctx.fillRect(x - tw * 0.5 - 5, y + labelOffsetY - 10, tw + 10, 15);
        ctx.fillStyle = "#f7e6bf";
        ctx.fillText(label, x, y + labelOffsetY + 1);
      }
      ctx.restore();
    }
    renderTitleOrrery(vp, realTimeSec) {
      const ctx = this.ctx;
      const maxR = vp.minDim * 0.44;
      this.drawCompassWatermark(vp.cx, vp.cy, maxR * 0.92, realTimeSec * 0.04, 0.16);
      const orbits = [
        { r: maxR * 0.3, speed: 0.9, color: "#c7b8a3", size: 6 },
        { r: maxR * 0.48, speed: 0.55, color: "#e9c878", size: 8 },
        { r: maxR * 0.68, speed: 0.36, color: "#5fa4e6", size: 9 },
        { r: maxR * 0.9, speed: 0.21, color: "#d96941", size: 8 }
      ];
      for (const o of orbits) {
        ctx.strokeStyle = "rgba(214, 175, 96, 0.28)";
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.arc(vp.cx, vp.cy, o.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        const a = realTimeSec * o.speed + o.r;
        const px = vp.cx + Math.cos(a) * o.r;
        const py = vp.cy + Math.sin(a) * o.r;
        this.drawPlanetBody(px, py, o.size, o.color, "");
      }
      this.drawSun(vp.cx, vp.cy, Math.max(18, maxR * 0.11));
    }
    // ================= CHAPTER I: EPICYCLES VS HELIOCENTRIC =================
    renderChapterEpicycles(vp, state) {
      const ctx = this.ctx;
      const R = vp.minDim * 0.4;
      const tDays = state.simTimeDays;
      if (state.modelMode !== this.lastTrailModel) {
        this.marsTrail = [];
        this.lastTrailModel = state.modelMode;
      }
      this.drawCompassWatermark(vp.cx, vp.cy, R * 0.96, 0, 0.11);
      ctx.strokeStyle = "rgba(200, 155, 68, 0.38)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(vp.cx, vp.cy, R * 1.05, 0, Math.PI * 2);
      ctx.stroke();
      for (let deg = 0; deg < 360; deg += 30) {
        const rad = deg * Math.PI / 180;
        ctx.beginPath();
        ctx.moveTo(vp.cx + Math.cos(rad) * R * 1.01, vp.cy + Math.sin(rad) * R * 1.01);
        ctx.lineTo(vp.cx + Math.cos(rad) * R * 1.08, vp.cy + Math.sin(rad) * R * 1.08);
        ctx.stroke();
      }
      let marsX = vp.cx;
      let marsY = vp.cy;
      if (state.modelMode === "ptolemaic") {
        const earthX = vp.cx;
        const earthY = vp.cy;
        const sunR = R * 0.36;
        const sunAngle = tDays / 365.25 * Math.PI * 2;
        const sunX = earthX + Math.cos(sunAngle) * sunR;
        const sunY = earthY + Math.sin(sunAngle) * sunR;
        ctx.strokeStyle = "rgba(240, 207, 133, 0.3)";
        ctx.setLineDash([4, 5]);
        ctx.beginPath();
        ctx.arc(earthX, earthY, sunR, 0, Math.PI * 2);
        ctx.stroke();
        const deferentR = R * 0.68;
        const deferentAngle = tDays / 687 * Math.PI * 2;
        const epiCenterX = earthX + Math.cos(deferentAngle) * deferentR;
        const epiCenterY = earthY + Math.sin(deferentAngle) * deferentR;
        ctx.strokeStyle = "rgba(220, 130, 88, 0.42)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(earthX, earthY, deferentR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        const epicycleR = R * 0.25;
        const epicycleAngle = tDays / 365.25 * Math.PI * 2;
        marsX = epiCenterX + Math.cos(epicycleAngle) * epicycleR;
        marsY = epiCenterY + Math.sin(epicycleAngle) * epicycleR;
        ctx.strokeStyle = "rgba(240, 207, 133, 0.78)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(epiCenterX, epiCenterY, epicycleR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "rgba(240, 207, 133, 0.45)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(earthX, earthY);
        ctx.lineTo(epiCenterX, epiCenterY);
        ctx.lineTo(marsX, marsY);
        ctx.stroke();
        ctx.fillStyle = "#f0cf85";
        ctx.beginPath();
        ctx.arc(epiCenterX, epiCenterY, 3.5, 0, Math.PI * 2);
        ctx.fill();
        this.drawSun(sunX, sunY, Math.max(10, R * 0.08));
        this.drawPlanetBody(earthX, earthY, Math.max(11, R * 0.085), "#4f9be0", "Earth (Center)", 24);
        this.drawPlanetBody(marsX, marsY, Math.max(8, R * 0.06), "#de673c", "Mars (Epicycle)", -14);
      } else {
        const sunX = vp.cx;
        const sunY = vp.cy;
        const earthR = R * 0.46;
        const marsR = R * 0.78;
        const earthAngle = tDays / 365.25 * Math.PI * 2;
        const marsAngle = tDays / 687 * Math.PI * 2;
        const earthX = sunX + Math.cos(earthAngle) * earthR;
        const earthY = sunY + Math.sin(earthAngle) * earthR;
        marsX = sunX + Math.cos(marsAngle) * marsR;
        marsY = sunY + Math.sin(marsAngle) * marsR;
        ctx.strokeStyle = "rgba(95, 164, 230, 0.45)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(sunX, sunY, earthR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "rgba(222, 103, 60, 0.45)";
        ctx.beginPath();
        ctx.arc(sunX, sunY, marsR, 0, Math.PI * 2);
        ctx.stroke();
        const dx = marsX - earthX;
        const dy = marsY - earthY;
        const len = Math.hypot(dx, dy) || 1;
        const skyX = earthX + dx / len * R * 1.45;
        const skyY = earthY + dy / len * R * 1.45;
        ctx.strokeStyle = "rgba(240, 207, 133, 0.55)";
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(earthX, earthY);
        ctx.lineTo(skyX, skyY);
        ctx.stroke();
        ctx.setLineDash([]);
        const obs = TYCHO_MARS_TABLE[state.selectedTychoRow] ?? TYCHO_MARS_TABLE[2];
        const obsRad = obs.observedLonDeg * Math.PI / 180;
        const predRad = obs.circularPredDeg * Math.PI / 180;
        const visualOffset = obs.errorArcmin / 8.4 * 0.14;
        const tx = sunX + Math.cos(obsRad) * marsR;
        const ty = sunY + Math.sin(obsRad) * marsR;
        const px = sunX + Math.cos(predRad + visualOffset) * (marsR * 0.93);
        const py = sunY + Math.sin(predRad + visualOffset) * (marsR * 0.93);
        ctx.strokeStyle = "#ff6b57";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(px, py);
        ctx.stroke();
        ctx.fillStyle = "#ff6b57";
        ctx.beginPath();
        ctx.arc(tx, ty, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = "700 11.5px SpaceMono, monospace";
        ctx.fillStyle = "#ffd2c8";
        ctx.textAlign = "center";
        ctx.fillText(`Tycho ${obs.errorArcmin.toFixed(1)}' error`, tx, ty - 11);
        this.drawSun(sunX, sunY, Math.max(15, R * 0.11));
        this.drawPlanetBody(earthX, earthY, Math.max(8, R * 0.06), "#4f9be0", "Earth", -13);
        this.drawPlanetBody(marsX, marsY, Math.max(8, R * 0.06), "#de673c", "Mars", -13);
      }
      if (state.showTrails) {
        if (Math.abs(tDays - this.lastTrailTime) > 4) {
          this.marsTrail.push({ x: marsX, y: marsY });
          if (this.marsTrail.length > 160) this.marsTrail.shift();
          this.lastTrailTime = tDays;
        }
        if (this.marsTrail.length > 2) {
          ctx.save();
          ctx.strokeStyle = state.modelMode === "ptolemaic" ? "rgba(244, 152, 92, 0.72)" : "rgba(244, 152, 92, 0.45)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(this.marsTrail[0].x, this.marsTrail[0].y);
          for (let i = 1; i < this.marsTrail.length; i++) {
            ctx.lineTo(this.marsTrail[i].x, this.marsTrail[i].y);
          }
          ctx.stroke();
          ctx.restore();
        }
      }
    }
    // ================= CHAPTER II: KEPLER'S ELLIPSES & T^2 = a^3 =================
    renderChapterKepler(vp, state) {
      const ctx = this.ctx;
      const scaleR = vp.minDim * 0.36;
      const e = state.marsEccentricity;
      const eVis = Math.min(0.68, e * 2.9);
      const aPx = scaleR * 0.85;
      const bPx = aPx * Math.sqrt(1 - eVis * eVis);
      const cPx = aPx * eVis;
      const centerX = vp.cx - cPx * 0.5;
      const centerY = vp.cy;
      const sunX = centerX + cPx;
      const sunY = centerY;
      const f2X = centerX - cPx;
      const f2Y = centerY;
      this.drawCompassWatermark(sunX, sunY, scaleR * 0.92, 0, 0.1);
      ctx.strokeStyle = "rgba(255, 122, 102, 0.35)";
      ctx.setLineDash([5, 6]);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(sunX, sunY, aPx, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      const customNorm = 0.25 + Math.log(state.keplerSemiMajorAU + 0.5) / Math.log(5.7) * 0.92;
      const customR = scaleR * customNorm;
      ctx.strokeStyle = "rgba(156, 124, 232, 0.55)";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([3, 5]);
      ctx.beginPath();
      ctx.arc(sunX, sunY, customR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      const periodYears = Math.pow(state.keplerSemiMajorAU, 1.5);
      const customAngle = state.simTimeDays / (periodYears * 365.25) * Math.PI * 2;
      const custX = sunX + Math.cos(customAngle) * customR;
      const custY = sunY + Math.sin(customAngle) * customR;
      this.drawPlanetBody(
        custX,
        custY,
        8,
        "#9c7ce8",
        `Test Planet (a=${state.keplerSemiMajorAU.toFixed(2)} AU, T=${periodYears.toFixed(2)} yr)`,
        -14
      );
      ctx.strokeStyle = "#f0cf85";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(centerX, centerY, aPx, bPx, 0, 0, Math.PI * 2);
      ctx.stroke();
      if (state.showEqualAreas) {
        const drawWedge = (startE, endE, fill) => {
          ctx.fillStyle = fill;
          ctx.beginPath();
          ctx.moveTo(sunX, sunY);
          const steps = 16;
          for (let i = 0; i <= steps; i++) {
            const ang = startE + (endE - startE) * i / steps;
            ctx.lineTo(centerX + Math.cos(ang) * aPx, centerY + Math.sin(ang) * bPx);
          }
          ctx.closePath();
          ctx.fill();
        };
        drawWedge(-0.34, 0.34, "rgba(240, 207, 133, 0.22)");
        drawWedge(Math.PI - 0.19, Math.PI + 0.19, "rgba(95, 164, 230, 0.22)");
      }
      if (e > 0.01) {
        ctx.fillStyle = "rgba(240, 207, 133, 0.7)";
        ctx.beginPath();
        ctx.arc(f2X, f2Y, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = "400 11px SpaceMono, monospace";
        ctx.textAlign = "center";
        ctx.fillText("Empty Focus F\u2082", f2X, f2Y + 15);
      }
      const targetEVis = 0.093 * 2.9;
      const targetB = aPx * Math.sqrt(1 - targetEVis * targetEVis);
      const targetC = aPx * targetEVis;
      const targetCenterX = sunX - targetC;
      const matched = Math.abs(e - 0.093) <= 0.012;
      const sampleAngles = [0.4, 1.35, 2.45, 3.8, 5.2];
      for (const ang of sampleAngles) {
        const tx = targetCenterX + Math.cos(ang) * aPx;
        const ty = centerY + Math.sin(ang) * targetB;
        ctx.fillStyle = matched ? "#4be096" : "#ff6b57";
        ctx.beginPath();
        ctx.arc(tx, ty, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#0b1122";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      const meanAnom = state.simTimeDays / 687 * Math.PI * 2 % (Math.PI * 2);
      let E = meanAnom;
      for (let k = 0; k < 4; k++) {
        E = E - (E - eVis * Math.sin(E) - meanAnom) / (1 - eVis * Math.cos(E));
      }
      const marsX = centerX + Math.cos(E) * aPx;
      const marsY = centerY + Math.sin(E) * bPx;
      this.drawSun(sunX, sunY, Math.max(14, scaleR * 0.11));
      this.drawPlanetBody(marsX, marsY, 8.5, "#de673c", `Mars (e=${e.toFixed(3)})`, -14);
    }
    // ================= CHAPTER III: GALILEO'S TELESCOPE (JUPITER) =================
    renderChapterJupiter(vp, state) {
      const ctx = this.ctx;
      const hasPlot = state.progress.jupiterSketches.length > 0;
      const eyepieceR = Math.min(vp.w * 0.39, vp.h * (hasPlot ? 0.32 : 0.38));
      const eyeCx = vp.cx;
      const eyeCy = hasPlot ? vp.y + eyepieceR + 48 : vp.cy + 14;
      ctx.save();
      ctx.beginPath();
      ctx.arc(eyeCx, eyeCy, eyepieceR, 0, Math.PI * 2);
      ctx.fillStyle = "#060a16";
      ctx.fill();
      ctx.clip();
      ctx.strokeStyle = "rgba(200, 155, 68, 0.22)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(eyeCx - eyepieceR, eyeCy);
      ctx.lineTo(eyeCx + eyepieceR, eyeCy);
      ctx.moveTo(eyeCx, eyeCy - eyepieceR);
      ctx.lineTo(eyeCx, eyeCy + eyepieceR);
      ctx.stroke();
      const jupiterR = Math.max(18, eyepieceR * 0.145);
      const moons = computeJupiterMoons(state.jupiterTimeDays);
      const maxSpread = eyepieceR * 0.86;
      for (const m of moons) {
        if (!m.zBehind) continue;
        if (m.eclipsed) continue;
        const mx = eyeCx + m.xNorm * maxSpread;
        const my = eyeCy - 2;
        this.drawMoonDot(mx, my, m.radiusPx, m.color, m.name);
      }
      if (this.jupiterSprite.complete && this.jupiterSprite.naturalWidth > 0) {
        ctx.drawImage(this.jupiterSprite, eyeCx - jupiterR, eyeCy - jupiterR, jupiterR * 2, jupiterR * 2);
      } else {
        this.drawPlanetBody(eyeCx, eyeCy, jupiterR, "#d8a26a", "");
      }
      for (const m of moons) {
        if (m.zBehind) continue;
        const mx = eyeCx + m.xNorm * maxSpread;
        const my = eyeCy + 2;
        this.drawMoonDot(mx, my, m.radiusPx, m.color, m.name);
      }
      const eclipsedMoon = moons.find((m) => m.eclipsed);
      if (eclipsedMoon) {
        const badgeY = eyeCy - eyepieceR * 0.62;
        const msg = `\u2605 ${eclipsedMoon.name.toUpperCase()} IN ECLIPSE!`;
        ctx.font = "700 12.5px SpaceMono, monospace";
        ctx.textAlign = "center";
        const tw = ctx.measureText(msg).width;
        ctx.fillStyle = "rgba(20, 28, 49, 0.88)";
        ctx.beginPath();
        ctx.roundRect(eyeCx - tw * 0.5 - 10, badgeY - 13, tw + 20, 20, 10);
        ctx.fill();
        ctx.strokeStyle = "#f0cf85";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = "#ffd166";
        ctx.fillText(msg, eyeCx, badgeY + 1);
      }
      ctx.restore();
      const bezelGrad = ctx.createLinearGradient(eyeCx - eyepieceR, eyeCy - eyepieceR, eyeCx + eyepieceR, eyeCy + eyepieceR);
      bezelGrad.addColorStop(0, "#f3d68f");
      bezelGrad.addColorStop(0.5, "#9d6e22");
      bezelGrad.addColorStop(1, "#e6be6c");
      ctx.strokeStyle = bezelGrad;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(eyeCx, eyeCy, eyepieceR + 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#3c2608";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(eyeCx, eyeCy, eyepieceR + 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = "700 13px Spectral, Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#f0cf85";
      ctx.fillText(
        `20\xD7 Brass Refractor Eyepiece \u2022 Night ${Math.floor(state.jupiterTimeDays) + 1} (${(state.jupiterTimeDays % 1 * 24).toFixed(0).padStart(2, "0")}:00h)`,
        eyeCx,
        eyeCy + eyepieceR + 22
      );
      if (hasPlot) {
        const plotW = Math.min(vp.w - 36, 440);
        const plotH = Math.max(66, Math.min(108, vp.y + vp.h - (eyeCy + eyepieceR + 34)));
        if (plotH >= 56) {
          const px = eyeCx - plotW * 0.5;
          const py = eyeCy + eyepieceR + 30;
          ctx.fillStyle = "rgba(243, 228, 195, 0.92)";
          ctx.strokeStyle = "#c89b44";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(px, py, plotW, plotH, 8);
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle = "rgba(143, 41, 34, 0.45)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(eyeCx, py + 20);
          ctx.lineTo(eyeCx, py + plotH - 8);
          ctx.stroke();
          ctx.font = "700 11.5px SpaceMono, monospace";
          ctx.fillStyle = "#3a2612";
          ctx.textAlign = "left";
          ctx.fillText("Plotted Moon Orbits (West \u2190 Jupiter \u2192 East)", px + 10, py + 14);
          const sketches = state.progress.jupiterSketches.slice(-6);
          const rowStep = (plotH - 28) / Math.max(1, sketches.length);
          sketches.forEach((sk, idx) => {
            const ry = py + 24 + idx * rowStep + rowStep * 0.4;
            ctx.fillStyle = "#6e5235";
            ctx.font = "400 10px SpaceMono, monospace";
            ctx.fillText(`N${sk.night}`, px + 8, ry + 3);
            for (const p of sk.positions) {
              if (p.eclipsed) continue;
              const dotX = eyeCx + p.xNorm * (plotW * 0.36);
              ctx.fillStyle = p.color;
              ctx.beginPath();
              ctx.arc(dotX, ry, 3.2, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = "#241607";
              ctx.lineWidth = 0.8;
              ctx.stroke();
            }
          });
        }
      }
    }
    drawMoonDot(x, y, r, color, label) {
      const ctx = this.ctx;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "700 11px SpaceMono, monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "#f5e4bc";
      ctx.fillText(label[0], x, y + r + 13);
    }
    // ================= CHAPTER IV: PHASES OF VENUS =================
    renderChapterVenus(vp, state) {
      const ctx = this.ctx;
      const obs = computeVenusObservation(state.venusOrbitDays, state.venusModelMode);
      const wide = vp.w >= vp.h * 1.15;
      const orbitCx = wide ? vp.x + vp.w * 0.34 : vp.cx;
      const orbitCy = wide ? vp.cy : vp.y + vp.h * 0.34;
      const orbitR = wide ? Math.min(vp.w * 0.25, vp.h * 0.36) : Math.min(vp.w * 0.34, vp.h * 0.24);
      const eyeCx = wide ? vp.x + vp.w * 0.74 : vp.cx;
      const eyeCy = wide ? vp.cy : vp.y + vp.h * 0.74;
      const eyeR = wide ? Math.min(vp.w * 0.19, vp.h * 0.3) : Math.min(vp.w * 0.26, vp.h * 0.2);
      const mapX = (u) => orbitCx + u * orbitR;
      const mapY = (v) => orbitCy + v * orbitR;
      if (state.venusModelMode === "heliocentric") {
        ctx.strokeStyle = "rgba(95, 164, 230, 0.38)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(orbitCx, orbitCy, orbitR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "rgba(240, 207, 133, 0.55)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(orbitCx, orbitCy, orbitR * 0.723, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.strokeStyle = "rgba(240, 207, 133, 0.3)";
        ctx.setLineDash([4, 5]);
        ctx.beginPath();
        ctx.arc(orbitCx, orbitCy, orbitR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = "rgba(232, 201, 125, 0.72)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(mapX(0.56), mapY(0), orbitR * 0.26, 0, Math.PI * 2);
        ctx.stroke();
      }
      const sx = mapX(obs.sunX);
      const sy = mapY(obs.sunY);
      const ex = mapX(obs.earthX);
      const ey = mapY(obs.earthY);
      const vx = mapX(obs.venusX);
      const vy = mapY(obs.venusY);
      ctx.strokeStyle = "rgba(130, 200, 255, 0.55)";
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(vx, vy);
      ctx.stroke();
      ctx.setLineDash([]);
      this.drawSun(sx, sy, Math.max(12, orbitR * 0.14));
      this.drawPlanetBody(ex, ey, Math.max(8, orbitR * 0.095), "#4f9be0", "Earth", 20);
      this.drawPlanetBody(vx, vy, Math.max(7, orbitR * 0.085), "#f0d797", "Venus", -13);
      ctx.save();
      ctx.beginPath();
      ctx.arc(eyeCx, eyeCy, eyeR, 0, Math.PI * 2);
      ctx.fillStyle = "#060a16";
      ctx.fill();
      ctx.clip();
      const venusDiscR = Math.max(14, eyeR * 0.66 * obs.apparentScale);
      this.drawVenusPhaseDisc(eyeCx, eyeCy, venusDiscR, obs.illuminatedFraction, obs.waxing);
      ctx.restore();
      ctx.strokeStyle = "#d4a348";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(eyeCx, eyeCy, eyeR + 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = "700 13px Spectral, Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#f5dfaa";
      ctx.fillText(`${obs.phaseLabel} (${Math.round(obs.illuminatedFraction * 100)}% lit)`, eyeCx, eyeCy + eyeR + 21);
    }
    drawVenusPhaseDisc(cx, cy, r, illum, waxing) {
      const ctx = this.ctx;
      ctx.fillStyle = "#1b2030";
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      const litColor = "#f7e5b5";
      const dir = waxing ? 1 : -1;
      ctx.fillStyle = litColor;
      ctx.beginPath();
      ctx.arc(cx, cy, r, -Math.PI * 0.5, Math.PI * 0.5, !waxing);
      ctx.closePath();
      ctx.fill();
      const termW = Math.abs(2 * illum - 1) * r;
      ctx.fillStyle = illum >= 0.5 ? litColor : "#1b2030";
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.max(0.5, termW), r, 0, 0, Math.PI * 2);
      ctx.fill();
      const shade = ctx.createRadialGradient(cx + dir * r * 0.25, cy - r * 0.2, r * 0.2, cx, cy, r);
      shade.addColorStop(0, "rgba(255, 252, 236, 0.22)");
      shade.addColorStop(1, "rgba(10, 12, 22, 0.35)");
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = "rgba(240, 207, 133, 0.45)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  };

  // src/ui/UIController.ts
  var UIController = class {
    actions;
    logbookVisible = true;
    tutorialStep = 0;
    tutorialActive = false;
    toastTimer = 0;
    // Cached elements
    topBar = document.getElementById("top-bar");
    workspaceShell = document.getElementById("workspace-shell");
    titleOverlay = document.getElementById("title-overlay");
    btnContinue = document.getElementById("btn-continue-game");
    chapterTabsEl = document.getElementById("chapter-tabs");
    toolkitBadge = document.getElementById("toolkit-badge");
    scoreBadge = document.getElementById("score-badge");
    skyBanner = document.getElementById("sky-banner");
    logbookPanel = document.getElementById("logbook-panel");
    logbookTitle = document.getElementById("logbook-title");
    logbookSubtitle = document.getElementById("logbook-subtitle");
    logbookContent = document.getElementById("logbook-content");
    btnPlayPause = document.getElementById("btn-play-pause");
    btnSpeed = document.getElementById("btn-speed");
    btnStepFwd = document.getElementById("btn-step-fwd");
    timeReadout = document.getElementById("time-readout");
    btnMute = document.getElementById("btn-mute");
    btnToggleLog = document.getElementById("btn-toggle-log");
    tutorialCoach = document.getElementById("tutorial-coach");
    coachStep = document.getElementById("coach-step");
    coachTitle = document.getElementById("coach-title");
    coachBody = document.getElementById("coach-body");
    coachHint = document.getElementById("coach-hint");
    btnNextTutorial = document.getElementById("btn-next-tutorial");
    wizardModal = document.getElementById("wizard-modal");
    wizardTitle = document.getElementById("wizard-title");
    wizardBody = document.getElementById("wizard-body");
    glossaryModal = document.getElementById("glossary-modal");
    glossaryBody = document.getElementById("glossary-body");
    victoryModal = document.getElementById("victory-modal");
    victoryBody = document.getElementById("victory-body");
    toastBanner = document.getElementById("toast-banner");
    currentChapterRendered = null;
    constructor(actions) {
      this.actions = actions;
      this.bindStaticEvents();
      this.populateGlossary();
    }
    isLogbookVisible() {
      return this.logbookVisible;
    }
    bindStaticEvents() {
      document.getElementById("btn-start-game")?.addEventListener("click", () => this.actions.onStartNew());
      this.btnContinue.addEventListener("click", () => this.actions.onContinueSaved());
      this.btnPlayPause.addEventListener("click", () => this.actions.onTogglePlay());
      this.btnSpeed.addEventListener("click", () => this.actions.onCycleSpeed());
      this.btnStepFwd.addEventListener("click", () => this.actions.onStepTime());
      this.btnMute.addEventListener("click", () => this.actions.onToggleMute());
      this.btnToggleLog.addEventListener("click", () => {
        this.logbookVisible = !this.logbookVisible;
        this.logbookPanel.classList.toggle("collapsed", !this.logbookVisible);
        this.btnToggleLog.textContent = this.logbookVisible ? "Hide Log" : "Logbook";
      });
      document.getElementById("btn-concept-help")?.addEventListener("click", () => {
        if (this.currentChapterRendered) {
          this.actions.onOpenWizard(this.currentChapterRendered);
        }
      });
      document.getElementById("btn-skip-tutorial")?.addEventListener("click", () => {
        this.hideTutorial();
        this.actions.onFinishTutorial();
      });
      this.btnNextTutorial.addEventListener("click", () => {
        if (this.tutorialStep < TUTORIAL_STEPS.length - 1) {
          this.tutorialStep++;
          this.renderTutorialStep();
        } else {
          this.hideTutorial();
          this.actions.onFinishTutorial();
        }
      });
      const closeWizard = () => this.wizardModal.classList.remove("open");
      document.getElementById("btn-wizard-close")?.addEventListener("click", closeWizard);
      document.getElementById("btn-wizard-ok")?.addEventListener("click", closeWizard);
      const openGlossary = () => this.glossaryModal.classList.add("open");
      const closeGlossary = () => this.glossaryModal.classList.remove("open");
      document.getElementById("btn-glossary")?.addEventListener("click", openGlossary);
      document.getElementById("btn-glossary-close")?.addEventListener("click", closeGlossary);
      document.getElementById("btn-glossary-ok")?.addEventListener("click", closeGlossary);
      const closeVictory = () => this.victoryModal.classList.remove("open");
      document.getElementById("btn-victory-close")?.addEventListener("click", closeVictory);
      document.getElementById("btn-sandbox-continue")?.addEventListener("click", closeVictory);
      document.getElementById("btn-restart-sim")?.addEventListener("click", () => {
        closeVictory();
        this.actions.onRestartRun();
      });
    }
    populateGlossary() {
      this.glossaryBody.innerHTML = GLOSSARY_ENTRIES.map(
        (g) => `
        <div class="glossary-item">
          <div class="glossary-term">${g.term}</div>
          <div class="glossary-def">${g.def}</div>
        </div>
      `
      ).join("");
    }
    setHasSavedJournal(hasSave) {
      this.btnContinue.style.display = hasSave ? "inline-flex" : "none";
    }
    setMutedIcon(muted) {
      this.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
    }
    showTitle(show) {
      this.titleOverlay.classList.toggle("hidden", !show);
      this.topBar.style.display = show ? "none" : "flex";
      this.workspaceShell.style.display = show ? "none" : "flex";
    }
    startTutorial() {
      this.tutorialStep = 0;
      this.tutorialActive = true;
      this.tutorialCoach.classList.add("visible");
      this.renderTutorialStep();
    }
    hideTutorial() {
      this.tutorialActive = false;
      this.tutorialCoach.classList.remove("visible");
    }
    renderTutorialStep() {
      const step = TUTORIAL_STEPS[this.tutorialStep];
      this.coachStep.textContent = `Interactive Guide \u2022 Step ${this.tutorialStep + 1} of ${TUTORIAL_STEPS.length}`;
      this.coachTitle.textContent = step.title;
      this.coachBody.textContent = step.body;
      this.coachHint.textContent = step.hint;
      this.btnNextTutorial.textContent = this.tutorialStep === TUTORIAL_STEPS.length - 1 ? "Start Observing \u2713" : "Next \u2192";
    }
    showConceptWizard(chapter) {
      const wiz = CONCEPT_WIZARDS[chapter];
      this.wizardTitle.textContent = wiz.title;
      this.wizardBody.innerHTML = `
      <div class="plain-words-box">
        <strong>In Plain Words</strong>
        ${wiz.plainWords}
      </div>
      <ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:8px;">
        ${wiz.bullets.map((b) => `<li>${b}</li>`).join("")}
      </ul>
      <div class="real-world-box">${wiz.realWorld}</div>
    `;
      this.wizardModal.classList.add("open");
    }
    showVictoryModal(score) {
      this.victoryBody.innerHTML = `
      <div class="plain-words-box">
        <strong>Royal Academy of Astronomy \u2014 Proof Accepted!</strong>
        You overturned 1,400 years of geocentrism using real historical workflows: Tycho Brahe\u2019s precision star tables, Kepler\u2019s elliptical law (T\xB2 = a\xB3), Galileo\u2019s nightly Jupiter moon sketches, and the full phases of Venus!
      </div>
      <p style="margin:0;">
        <strong>Final Discovery Score:</strong> \u2605 ${score} / 1000<br/>
        All four observatory instruments are now unlocked in <strong>Free Sandbox Mode</strong> so you can continue experimenting with orbits, eclipses, and planetary phases anytime.
      </p>
      <div class="real-world-box">
        <strong>Scientific Legacy:</strong> Every modern space mission\u2014from Mars rovers to exoplanet telescopes\u2014still rests on the mathematical and observational methods you just practiced.
      </div>
    `;
      this.victoryModal.classList.add("open");
    }
    showToast(message) {
      this.toastBanner.textContent = message;
      this.toastBanner.classList.add("show");
      window.clearTimeout(this.toastTimer);
      this.toastTimer = window.setTimeout(() => {
        this.toastBanner.classList.remove("show");
      }, 3200);
    }
    syncAll(state) {
      const meta = CHAPTERS[state.chapter];
      this.toolkitBadge.textContent = `Toolkit: ${meta.toolkit}`;
      this.scoreBadge.textContent = `\u2605 ${state.score}`;
      this.skyBanner.innerHTML = meta.bannerText;
      this.logbookTitle.textContent = meta.title;
      this.logbookSubtitle.textContent = meta.subtitle;
      this.chapterTabsEl.innerHTML = "";
      for (const chId of CHAPTER_ORDER) {
        const ch = CHAPTERS[chId];
        const unlocked = state.unlockedChapters.includes(chId);
        const completed = state.completedChapters.includes(chId);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `chapter-tab${state.chapter === chId ? " active" : ""}${completed ? " completed" : ""}`;
        btn.disabled = !unlocked;
        btn.textContent = `${completed ? "\u2713 " : unlocked ? "" : "\u{1F512} "}${ch.shortLabel}`;
        btn.addEventListener("click", () => this.actions.onSelectChapter(chId));
        this.chapterTabsEl.appendChild(btn);
      }
      this.btnPlayPause.textContent = state.paused ? "\u25B6 Play" : "\u23F8 Pause";
      this.btnSpeed.textContent = `${state.speedMultiplier}\xD7`;
      if (state.chapter === "jupiter") {
        this.btnStepFwd.style.display = "inline-flex";
        this.btnStepFwd.textContent = "+1 Night";
      } else if (state.chapter === "venus") {
        this.btnStepFwd.style.display = "inline-flex";
        this.btnStepFwd.textContent = "+45 Days";
      } else {
        this.btnStepFwd.style.display = "none";
      }
      this.currentChapterRendered = state.chapter;
      this.renderChapterLogbook(state);
      this.updateLiveReadouts(state);
    }
    updateLiveReadouts(state) {
      if (state.chapter === "jupiter") {
        const night = Math.floor(state.jupiterTimeDays) + 1;
        const hr = Math.floor(state.jupiterTimeDays % 1 * 24);
        this.timeReadout.textContent = `Night ${night} \u2022 ${String(hr).padStart(2, "0")}:00h`;
        const eclipseBtn = document.getElementById("btn-log-eclipse");
        const statusEl = document.getElementById("jupiter-live-status");
        const moons = computeJupiterMoons(state.jupiterTimeDays);
        const eclipsed = moons.find((m) => m.eclipsed);
        if (statusEl) {
          statusEl.textContent = eclipsed ? `\u2605 ${eclipsed.name} is eclipsed inside Jupiter\u2019s shadow right now!` : "Watch Io (yellow) pass behind Jupiter every ~1.8 nights to catch an eclipse.";
        }
        if (eclipseBtn && !state.progress.loggedJupiterEclipse) {
          eclipseBtn.disabled = !eclipsed;
          eclipseBtn.textContent = eclipsed ? `Log ${eclipsed.name} Eclipse!` : "Waiting for Eclipse...";
        }
      } else if (state.chapter === "venus") {
        this.timeReadout.textContent = `Day ${Math.floor(state.venusOrbitDays)}`;
        const obs = computeVenusObservation(state.venusOrbitDays, state.venusModelMode);
        const venusStatus = document.getElementById("venus-live-status");
        const logBtn = document.getElementById("btn-log-venus-phase");
        if (venusStatus) {
          venusStatus.textContent = `Current View: ${obs.phaseLabel} (${Math.round(obs.illuminatedFraction * 100)}% lit)`;
        }
        if (logBtn) {
          const already = state.progress.loggedVenusPhases.includes(obs.phaseId);
          if (state.venusModelMode === "ptolemaic") {
            logBtn.textContent = "Switch to Heliocentric to Log Full Cycle";
            logBtn.disabled = true;
          } else {
            logBtn.disabled = already;
            logBtn.textContent = already ? `${obs.phaseLabel} Logged \u2713` : `Log "${obs.phaseLabel}"`;
          }
        }
      } else {
        this.timeReadout.textContent = `Year ${(state.simTimeDays / 365.25).toFixed(2)}`;
      }
    }
    renderChapterLogbook(state) {
      const c = this.logbookContent;
      c.innerHTML = "";
      if (state.chapter === "epicycles") {
        this.renderEpicyclesPanel(c, state);
      } else if (state.chapter === "kepler") {
        this.renderKeplerPanel(c, state);
      } else if (state.chapter === "jupiter") {
        this.renderJupiterPanel(c, state);
      } else {
        this.renderVenusPanel(c, state);
      }
    }
    renderEpicyclesPanel(container, state) {
      const p = state.progress;
      container.innerHTML = `
      <div class="folio-card">
        <h3>Cosmic Model Switch</h3>
        <div class="toggle-group">
          <button class="toggle-pill ${state.modelMode === "ptolemaic" ? "active" : ""}" id="btn-mode-ptolemy" type="button">Earth-Centered<br/><small>Ptolemy Epicycles</small></button>
          <button class="toggle-pill ${state.modelMode === "heliocentric" ? "active" : ""}" id="btn-mode-helio" type="button">Sun-Centered<br/><small>Copernicus Circles</small></button>
        </div>
        <button class="brass-btn ${p.loggedTychoError ? "success" : ""}" id="btn-log-tycho" type="button" ${p.loggedTychoError ? "disabled" : ""}>
          ${p.loggedTychoError ? "\u2713 8' Discrepancy Logged" : "Log Tycho's 8' Discrepancy"}
        </button>
        <p>${state.modelMode === "ptolemaic" ? "Mars rides a spinning epicycle wheel to force retrograde loops around Earth." : "Retrograde happens naturally as Earth overtakes Mars\u2014yet Tycho\u2019s table shows an 8' circular error!"}</p>
      </div>

      <div class="folio-card">
        <h3>Chapter I Objectives</h3>
        <ul class="objective-list">
          <li class="objective-item ${p.comparedModels ? "done" : ""}">
            <span>${p.comparedModels ? "\u2611" : "\u2610"}</span>
            <span>Compare Ptolemaic vs. Heliocentric models.</span>
          </li>
          <li class="objective-item ${p.loggedTychoError ? "done" : ""}">
            <span>${p.loggedTychoError ? "\u2611" : "\u2610"}</span>
            <span>Log Tycho Brahe\u2019s 8-arcminute circular error.</span>
          </li>
        </ul>
      </div>

      <div class="folio-card">
        <h3>Tycho Brahe\u2019s Mars Star Table</h3>
        <table class="star-table">
          <thead>
            <tr><th>Date</th><th>Observed</th><th>Circle</th><th>Error</th></tr>
          </thead>
          <tbody>
            ${TYCHO_MARS_TABLE.map(
        (row, i) => `
              <tr data-row="${i}" class="${row.errorArcmin >= 7 ? "error-row" : ""}" style="cursor:pointer;${state.selectedTychoRow === i ? "background:rgba(200,155,68,0.28);" : ""}">
                <td>${row.date}</td>
                <td>${row.observedLonDeg.toFixed(1)}\xB0</td>
                <td>${row.circularPredDeg.toFixed(1)}\xB0</td>
                <td class="err-val">${row.errorArcmin.toFixed(1)}'</td>
              </tr>`
      ).join("")}
          </tbody>
        </table>
      </div>
    `;
      container.querySelector("#btn-mode-ptolemy")?.addEventListener("click", () => this.actions.onSetModelMode("ptolemaic"));
      container.querySelector("#btn-mode-helio")?.addEventListener("click", () => this.actions.onSetModelMode("heliocentric"));
      container.querySelectorAll("tr[data-row]").forEach((tr) => {
        tr.addEventListener("click", () => {
          const idx = Number(tr.getAttribute("data-row"));
          this.actions.onSelectTychoRow(idx);
        });
      });
      container.querySelector("#btn-log-tycho")?.addEventListener("click", () => this.actions.onLogTychoError());
    }
    renderKeplerPanel(container, state) {
      const p = state.progress;
      const e = state.marsEccentricity;
      const errArcmin = Math.abs(e - 0.093) * 90.3;
      const ellipseMatched = Math.abs(e - 0.093) <= 0.012;
      const a = state.keplerSemiMajorAU;
      const T = Math.pow(a, 1.5);
      const aCubed = a * a * a;
      const tSquared = T * T;
      const mysterySolved = Math.abs(a - 4) <= 0.15;
      container.innerHTML = `
      <div class="folio-card">
        <h3>Chapter II Objectives</h3>
        <ul class="objective-list">
          <li class="objective-item ${p.matchedMarsEllipse ? "done" : ""}">
            <span>${p.matchedMarsEllipse ? "\u2611" : "\u2610"}</span>
            <span>Stretch Mars\u2019s eccentricity (e \u2248 0.093) until Tycho\u2019s 5 pins turn green (0' error).</span>
          </li>
          <li class="objective-item ${p.solvedKeplerLaw ? "done" : ""}">
            <span>${p.solvedKeplerLaw ? "\u2611" : "\u2610"}</span>
            <span>Use T\xB2 = a\xB3 to find the distance (a) of a planet with an 8.0-year orbit (a = 4.0 AU).</span>
          </li>
        </ul>
      </div>

      <div class="folio-card">
        <h3>1. Mars Elliptical Orbit Fit</h3>
        <div class="slider-row">
          <div class="slider-label">
            <span>Eccentricity (e)</span>
            <span class="mono" id="ecc-val">${e.toFixed(3)} \u2022 Err: ${errArcmin.toFixed(1)}'</span>
          </div>
          <input type="range" class="brass-slider" id="slider-ecc" min="0" max="0.22" step="0.003" value="${e}" />
        </div>
        <button class="brass-btn secondary small" id="btn-equal-areas" type="button">
          ${state.showEqualAreas ? "\u2713 Equal-Area Sweeps Shown" : "Show Equal-Area Sweeps (2nd Law)"}
        </button>
        <div class="feedback-note ${ellipseMatched ? "good" : ""}">
          ${ellipseMatched ? "Perfect elliptical fit! With e \u2248 0.093, Tycho Brahe\u2019s 8-arcminute error disappears completely." : "Slide eccentricity away from 0.000 (circle) until Mars\u2019s gold oval passes through all 5 red pins."}
        </div>
      </div>

      <div class="folio-card">
        <h3>2. Kepler\u2019s Third Law (T\xB2 = a\xB3)</h3>
        <div class="slider-row">
          <div class="slider-label">
            <span>Distance from Sun (a)</span>
            <span class="mono" id="au-val">${a.toFixed(2)} AU</span>
          </div>
          <input type="range" class="brass-slider" id="slider-au" min="0.4" max="5.2" step="0.05" value="${a}" />
        </div>
        <div class="law-readout-grid">
          <div class="law-box"><span class="lbl">Period (T)</span><span class="val">${T.toFixed(2)} yr</span></div>
          <div class="law-box"><span class="lbl">T\xB2 = a\xB3</span><span class="val">${tSquared.toFixed(1)} = ${aCubed.toFixed(1)}</span></div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:5px;">
          ${KEPLER_PRESETS.slice(0, 4).map(
        (pr) => `<button class="brass-btn secondary small" data-preset-au="${pr.aAU}" type="button">${pr.name}</button>`
      ).join("")}
        </div>
        <button class="brass-btn ${p.solvedKeplerLaw ? "success" : ""}" id="btn-log-kepler" type="button" ${p.solvedKeplerLaw || !mysterySolved ? "disabled" : ""}>
          ${p.solvedKeplerLaw ? "\u2713 T\xB2 = a\xB3 Proof Logged" : mysterySolved ? "Log Proof: 4.0\xB3 = 8.0\xB2 = 64!" : "Tune Slider to T = 8.00 yr (a = 4.00 AU)"}
        </button>
      </div>
    `;
      const eccSlider = container.querySelector("#slider-ecc");
      eccSlider?.addEventListener("input", () => this.actions.onSetMarsEccentricity(parseFloat(eccSlider.value)));
      container.querySelector("#btn-equal-areas")?.addEventListener("click", () => this.actions.onToggleEqualAreas());
      const auSlider = container.querySelector("#slider-au");
      auSlider?.addEventListener("input", () => this.actions.onSetKeplerSemiMajor(parseFloat(auSlider.value)));
      container.querySelectorAll("button[data-preset-au]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const val = parseFloat(btn.getAttribute("data-preset-au") || "1.0");
          this.actions.onSetKeplerSemiMajor(val);
        });
      });
      container.querySelector("#btn-log-kepler")?.addEventListener("click", () => this.actions.onLogKeplerProof());
    }
    renderJupiterPanel(container, state) {
      const p = state.progress;
      const sketchCount = p.jupiterSketches.length;
      container.innerHTML = `
      <div class="folio-card">
        <h3>Chapter III Objectives</h3>
        <ul class="objective-list">
          <li class="objective-item ${sketchCount >= 4 ? "done" : ""}">
            <span>${sketchCount >= 4 ? "\u2611" : "\u2610"}</span>
            <span>Sketch Jupiter\u2019s 4 moons across 4 different nights (${Math.min(4, sketchCount)}/4 logged).</span>
          </li>
          <li class="objective-item ${p.loggedJupiterEclipse ? "done" : ""}">
            <span>${p.loggedJupiterEclipse ? "\u2611" : "\u2610"}</span>
            <span>Catch and log a moon passing into Jupiter\u2019s shadow (Eclipse).</span>
          </li>
        </ul>
      </div>

      <div class="folio-card">
        <h3>Galileo\u2019s Nightly Sketchbook</h3>
        <p id="jupiter-live-status">Watch Io (yellow) pass behind Jupiter every ~1.8 nights to catch an eclipse.</p>
        <button class="brass-btn" id="btn-sketch-jupiter" type="button">\u2712 Sketch Current Night</button>
        <button class="brass-btn ${p.loggedJupiterEclipse ? "success" : "secondary"}" id="btn-log-eclipse" type="button" ${p.loggedJupiterEclipse ? "disabled" : ""}>
          ${p.loggedJupiterEclipse ? "\u2713 Moon Eclipse Logged" : "Waiting for Eclipse..."}
        </button>
      </div>

      <div class="folio-card">
        <h3>Recorded Nightly Strips (${sketchCount})</h3>
        <div class="sketch-list">
          ${sketchCount === 0 ? '<p style="font-style:italic;">No sketches yet. Press "Sketch Current Night", then advance time with "+1 Night" or Play!</p>' : p.jupiterSketches.slice(-5).map(
        (sk) => `
                  <div class="sketch-strip">
                    <span>Night ${sk.night}</span>
                    <div class="sketch-dots">
                      <span style="width:10px;height:10px;border-radius:50%;background:#d8a26a;display:inline-block;"></span>
                      ${sk.positions.filter((m) => !m.eclipsed).map(
          (m) => `<span title="${m.name}" style="position:absolute;left:${50 + m.xNorm * 44}%;width:6px;height:6px;border-radius:50%;background:${m.color};transform:translateX(-50%);"></span>`
        ).join("")}
                    </div>
                    <span>${sk.eclipseDetected ? "\u2605Ecl" : "4 vis"}</span>
                  </div>`
      ).join("")}
        </div>
      </div>
    `;
      container.querySelector("#btn-sketch-jupiter")?.addEventListener("click", () => this.actions.onSketchJupiterNight());
      container.querySelector("#btn-log-eclipse")?.addEventListener("click", () => this.actions.onLogJupiterEclipse());
    }
    renderVenusPanel(container, state) {
      const p = state.progress;
      const count = p.loggedVenusPhases.length;
      container.innerHTML = `
      <div class="folio-card">
        <h3>Chapter IV Objectives</h3>
        <ul class="objective-list">
          <li class="objective-item ${p.comparedVenusModels ? "done" : ""}">
            <span>${p.comparedVenusModels ? "\u2611" : "\u2610"}</span>
            <span>Compare Venus under Earth-centered vs. Sun-centered models.</span>
          </li>
          <li class="objective-item ${count >= 4 ? "done" : ""}">
            <span>${count >= 4 ? "\u2611" : "\u2610"}</span>
            <span>Log all 4 phases of Venus through the telescope (${count}/4 logged).</span>
          </li>
        </ul>
      </div>

      <div class="folio-card">
        <h3>Model Comparison</h3>
        <div class="toggle-group">
          <button class="toggle-pill ${state.venusModelMode === "heliocentric" ? "active" : ""}" id="btn-venus-helio" type="button">Sun-Centered<br/><small>Full Cycle</small></button>
          <button class="toggle-pill ${state.venusModelMode === "ptolemaic" ? "active" : ""}" id="btn-venus-ptolemy" type="button">Earth-Centered<br/><small>Crescents Only</small></button>
        </div>
        <p id="venus-live-status">Observe Venus as it orbits the Sun and changes both phase and apparent size.</p>
        <button class="brass-btn" id="btn-log-venus-phase" type="button">Log Current Phase</button>
      </div>

      <div class="folio-card">
        <h3>Venus Phase Logbook (${count}/4)</h3>
        <div class="phase-grid">
          ${VENUS_PHASES.map((ph) => {
        const done = p.loggedVenusPhases.includes(ph.id);
        return `
              <div class="phase-chip ${done ? "logged" : ""}">
                <div>
                  <div>${done ? "\u2713 " : ""}${ph.label}</div>
                  <div style="font-size:11px;opacity:0.78;">${ph.desc}</div>
                </div>
              </div>
            `;
      }).join("")}
        </div>
      </div>
    `;
      container.querySelector("#btn-venus-helio")?.addEventListener("click", () => this.actions.onSetVenusModelMode("heliocentric"));
      container.querySelector("#btn-venus-ptolemy")?.addEventListener("click", () => this.actions.onSetVenusModelMode("ptolemaic"));
      container.querySelector("#btn-log-venus-phase")?.addEventListener("click", () => this.actions.onLogVenusPhase());
    }
  };

  // src/main.ts
  var SAVE_KEY = "heliocentric_sky_save_v1";
  var SPEED_PRESETS = [1, 4, 12];
  var HeliocentricObservatoryGame = class {
    canvasRenderer;
    audio;
    ui;
    saveData = createDefaultSave();
    hasExistingSave = false;
    seenWizards = /* @__PURE__ */ new Set();
    tutorialDone = false;
    state;
    realTimeSec = 0;
    lastRafMs = 0;
    uiTickAccum = 0;
    speedIdx = 0;
    victoryShown = false;
    constructor() {
      const canvas = document.getElementById("sky-canvas");
      this.canvasRenderer = new OrbitalCanvas(canvas);
      this.audio = new ObservatoryAudio();
      this.state = this.createInitialSimState(this.saveData);
      this.ui = new UIController({
        onStartNew: () => this.startGame(true),
        onContinueSaved: () => this.startGame(false),
        onSelectChapter: (ch) => this.selectChapter(ch, true),
        onTogglePlay: () => {
          this.audio.play("click");
          this.state.paused = !this.state.paused;
          this.ui.syncAll(this.state);
        },
        onCycleSpeed: () => {
          this.audio.play("click");
          this.speedIdx = (this.speedIdx + 1) % SPEED_PRESETS.length;
          this.state.speedMultiplier = SPEED_PRESETS[this.speedIdx];
          this.ui.syncAll(this.state);
        },
        onStepTime: () => {
          this.audio.play("focus");
          if (this.state.chapter === "jupiter") {
            this.state.jupiterTimeDays += 1;
          } else if (this.state.chapter === "venus") {
            this.state.venusOrbitDays = (this.state.venusOrbitDays + 45) % 584;
          }
          this.ui.updateLiveReadouts(this.state);
        },
        onToggleMute: () => {
          const muted = this.audio.toggleMute();
          this.ui.setMutedIcon(muted);
        },
        onSetModelMode: (mode) => this.handleSetModelMode(mode),
        onSelectTychoRow: (idx) => {
          this.audio.play("click");
          this.state.selectedTychoRow = idx;
          this.ui.syncAll(this.state);
        },
        onLogTychoError: () => this.handleLogTychoError(),
        onSetMarsEccentricity: (e) => this.handleSetMarsEccentricity(e),
        onToggleEqualAreas: () => {
          this.audio.play("click");
          this.state.showEqualAreas = !this.state.showEqualAreas;
          this.ui.syncAll(this.state);
        },
        onSetKeplerSemiMajor: (aAU) => this.handleSetKeplerSemiMajor(aAU),
        onLogKeplerProof: () => this.handleLogKeplerProof(),
        onSketchJupiterNight: () => this.handleSketchJupiterNight(),
        onLogJupiterEclipse: () => this.handleLogJupiterEclipse(),
        onSetVenusModelMode: (mode) => this.handleSetVenusModelMode(mode),
        onLogVenusPhase: () => this.handleLogVenusPhase(),
        onFinishTutorial: () => {
          this.audio.play("page");
          this.tutorialDone = true;
          this.persistSave();
          this.maybeShowWizard(this.state.chapter);
        },
        onOpenWizard: (ch) => {
          this.audio.play("page");
          this.ui.showConceptWizard(ch);
        },
        onRestartRun: () => this.restartObservatory()
      });
      this.ui.setMutedIcon(this.audio.isMuted());
      this.bindWindowEvents();
      this.registerDebugHandle();
      void this.hydrateSave();
      requestAnimationFrame((ts) => this.loop(ts));
    }
    createInitialSimState(save) {
      return {
        screen: "title",
        chapter: save.activeChapter,
        simTimeDays: 0,
        paused: false,
        speedMultiplier: 1,
        modelMode: "ptolemaic",
        showTrails: true,
        selectedTychoRow: 2,
        // 1587 Mar 06 peak 8.4' error
        marsEccentricity: 0,
        keplerSemiMajorAU: 1.52,
        showEqualAreas: true,
        jupiterTimeDays: 0.2,
        venusModelMode: "heliocentric",
        venusOrbitDays: 35,
        score: save.score,
        unlockedChapters: [...save.unlockedChapters],
        completedChapters: [...save.completedChapters],
        progress: structuredClone(save.progress)
      };
    }
    async hydrateSave() {
      const raw = await loadState(SAVE_KEY, null);
      if (raw && typeof raw === "object" && Array.isArray(raw.unlockedChapters) && raw.score !== void 0) {
        const def = createDefaultSave();
        this.saveData = {
          ...def,
          ...raw,
          score: Number.isFinite(raw.score) ? Number(raw.score) : 0,
          unlockedChapters: raw.unlockedChapters.length > 0 ? raw.unlockedChapters : ["epicycles"],
          completedChapters: Array.isArray(raw.completedChapters) ? raw.completedChapters : [],
          seenWizards: Array.isArray(raw.seenWizards) ? raw.seenWizards : [],
          progress: { ...createDefaultProgress(), ...raw.progress || {} }
        };
        this.hasExistingSave = this.saveData.score > 0 || this.saveData.completedChapters.length > 0;
        this.ui.setHasSavedJournal(this.hasExistingSave);
      }
      registerAutoSave(() => ({ [SAVE_KEY]: this.buildSaveSnapshot() }), { intervalMs: 12e3 });
    }
    buildSaveSnapshot() {
      return {
        schemaVersion: 1,
        activeChapter: this.state.chapter,
        unlockedChapters: [...this.state.unlockedChapters],
        completedChapters: [...this.state.completedChapters],
        seenWizards: Array.from(this.seenWizards),
        tutorialDone: this.tutorialDone,
        score: this.state.score,
        progress: structuredClone(this.state.progress)
      };
    }
    persistSave() {
      void saveState(SAVE_KEY, this.buildSaveSnapshot());
    }
    startGame(resetNew) {
      void this.audio.unlockAndStart();
      this.audio.play("page");
      if (resetNew) {
        this.saveData = createDefaultSave();
        void deleteState(SAVE_KEY);
        this.seenWizards.clear();
        this.tutorialDone = false;
        this.victoryShown = false;
      } else {
        this.seenWizards = new Set(this.saveData.seenWizards);
        this.tutorialDone = this.saveData.tutorialDone;
      }
      this.state = this.createInitialSimState(this.saveData);
      this.state.screen = "playing";
      this.canvasRenderer.clearTrails();
      this.ui.showTitle(false);
      this.ui.syncAll(this.state);
      if (!this.tutorialDone) {
        this.ui.startTutorial();
      } else {
        this.maybeShowWizard(this.state.chapter);
      }
      this.syncWindowHandle();
    }
    restartObservatory() {
      this.startGame(true);
    }
    selectChapter(ch, playSound) {
      if (!this.state.unlockedChapters.includes(ch)) return;
      if (playSound) this.audio.play("page");
      this.state.chapter = ch;
      this.canvasRenderer.clearTrails();
      this.ui.syncAll(this.state);
      this.maybeShowWizard(ch);
      this.persistSave();
      this.syncWindowHandle();
    }
    maybeShowWizard(ch) {
      if (this.seenWizards.has(ch)) return;
      this.seenWizards.add(ch);
      this.ui.showConceptWizard(ch);
      this.persistSave();
    }
    awardScore(points, toastMsg) {
      this.state.score = Math.min(1e3, this.state.score + points);
      this.audio.play("discovery");
      this.ui.showToast(`+${points} \u2605 ${toastMsg}`);
      this.persistSave();
      this.syncWindowHandle();
    }
    completeChapter(ch, nextCh) {
      if (!this.state.completedChapters.includes(ch)) {
        this.state.completedChapters.push(ch);
      }
      if (nextCh && !this.state.unlockedChapters.includes(nextCh)) {
        this.state.unlockedChapters.push(nextCh);
        this.ui.showToast(`Unlocked ${CHAPTERS[nextCh].title}!`);
      }
      this.persistSave();
      this.ui.syncAll(this.state);
      if (this.state.completedChapters.length === CHAPTER_ORDER.length && !this.victoryShown) {
        this.victoryShown = true;
        this.audio.play("victory");
        this.ui.showVictoryModal(this.state.score);
      }
    }
    // ===== CHAPTER I HANDLERS =====
    handleSetModelMode(mode) {
      this.audio.play("click");
      this.state.modelMode = mode;
      this.canvasRenderer.clearTrails();
      if (mode === "heliocentric" && !this.state.progress.comparedModels) {
        this.state.progress.comparedModels = true;
        this.awardScore(100, "Compared Geocentric vs. Heliocentric!");
      }
      this.ui.syncAll(this.state);
      this.checkChapterIComplete();
    }
    handleLogTychoError() {
      if (this.state.progress.loggedTychoError) return;
      this.state.progress.loggedTychoError = true;
      this.state.progress.comparedModels = true;
      this.awardScore(150, "Logged Tycho Brahe's 8' Discrepancy!");
      this.checkChapterIComplete();
    }
    checkChapterIComplete() {
      if (this.state.progress.comparedModels && this.state.progress.loggedTychoError) {
        this.completeChapter("epicycles", "kepler");
      }
    }
    // ===== CHAPTER II HANDLERS =====
    handleSetMarsEccentricity(e) {
      this.state.marsEccentricity = e;
      const matched = Math.abs(e - 0.093) <= 0.012;
      if (matched && !this.state.progress.matchedMarsEllipse) {
        this.state.progress.matchedMarsEllipse = true;
        this.awardScore(125, "Mars Elliptical Orbit Matched!");
        this.checkChapterIIComplete();
      }
      this.ui.syncAll(this.state);
    }
    handleSetKeplerSemiMajor(aAU) {
      this.state.keplerSemiMajorAU = aAU;
      this.ui.syncAll(this.state);
    }
    handleLogKeplerProof() {
      if (this.state.progress.solvedKeplerLaw) return;
      this.state.progress.solvedKeplerLaw = true;
      this.awardScore(125, "Proved Kepler\u2019s Third Law (T\xB2 = a\xB3)!");
      this.checkChapterIIComplete();
    }
    checkChapterIIComplete() {
      if (this.state.progress.matchedMarsEllipse && this.state.progress.solvedKeplerLaw) {
        this.completeChapter("kepler", "jupiter");
      }
    }
    // ===== CHAPTER III HANDLERS =====
    handleSketchJupiterNight() {
      const night = Math.floor(this.state.jupiterTimeDays) + 1;
      const moons = computeJupiterMoons(this.state.jupiterTimeDays);
      const eclipseDetected = moons.some((m) => m.eclipsed);
      if (this.state.progress.jupiterSketches.some((s) => s.night === night)) {
        this.state.jupiterTimeDays += 1;
        this.audio.play("focus");
        this.ui.showToast("Advanced to next clear night \u2014 ready to sketch!");
        this.ui.updateLiveReadouts(this.state);
        return;
      }
      this.audio.play("sketch");
      this.state.progress.jupiterSketches.push({
        night,
        eclipseDetected,
        positions: moons.map((m) => ({
          name: m.name,
          xNorm: m.xNorm,
          eclipsed: m.eclipsed,
          color: m.color
        }))
      });
      const count = this.state.progress.jupiterSketches.length;
      if (count <= 4) {
        this.awardScore(35, `Sketched Night ${night} (${count}/4)!`);
      }
      if (eclipseDetected && !this.state.progress.loggedJupiterEclipse) {
        this.state.progress.loggedJupiterEclipse = true;
        this.awardScore(110, "Captured Jupiter Moon Eclipse!");
      }
      this.ui.syncAll(this.state);
      this.checkChapterIIIComplete();
    }
    handleLogJupiterEclipse() {
      if (this.state.progress.loggedJupiterEclipse) return;
      const moons = computeJupiterMoons(this.state.jupiterTimeDays);
      const eclipsed = moons.find((m) => m.eclipsed);
      if (!eclipsed) return;
      this.state.progress.loggedJupiterEclipse = true;
      this.awardScore(110, `Logged ${eclipsed.name} Eclipse in Jupiter's Shadow!`);
      this.ui.syncAll(this.state);
      this.checkChapterIIIComplete();
    }
    checkChapterIIIComplete() {
      if (this.state.progress.jupiterSketches.length >= 4 && this.state.progress.loggedJupiterEclipse) {
        this.completeChapter("jupiter", "venus");
      }
    }
    // ===== CHAPTER IV HANDLERS =====
    handleSetVenusModelMode(mode) {
      this.audio.play("click");
      this.state.venusModelMode = mode;
      if (mode === "ptolemaic" && !this.state.progress.comparedVenusModels) {
        this.state.progress.comparedVenusModels = true;
        this.awardScore(50, "Observed Ptolemaic Crescent-Only Limit!");
      }
      this.ui.syncAll(this.state);
      this.checkChapterIVComplete();
    }
    handleLogVenusPhase() {
      if (this.state.venusModelMode !== "heliocentric") return;
      const obs = computeVenusObservation(this.state.venusOrbitDays, "heliocentric");
      if (this.state.progress.loggedVenusPhases.includes(obs.phaseId)) return;
      this.audio.play("sketch");
      this.state.progress.loggedVenusPhases.push(obs.phaseId);
      this.awardScore(50, `Logged Venus ${obs.phaseLabel}!`);
      this.ui.syncAll(this.state);
      this.checkChapterIVComplete();
    }
    checkChapterIVComplete() {
      if (this.state.progress.loggedVenusPhases.length >= 4 && this.state.progress.comparedVenusModels) {
        this.completeChapter("venus");
      }
    }
    // ===== SIMULATION LOOP =====
    stepSim(dtSec) {
      this.realTimeSec += dtSec;
      if (this.state.screen !== "playing" || this.state.paused) return;
      const mult = this.state.speedMultiplier;
      if (this.state.chapter === "jupiter") {
        this.state.jupiterTimeDays += dtSec * 0.45 * mult;
      } else if (this.state.chapter === "venus") {
        this.state.venusOrbitDays = (this.state.venusOrbitDays + dtSec * 28 * mult) % 584;
      } else {
        this.state.simTimeDays += dtSec * 42 * mult;
      }
    }
    loop(tsMs) {
      const dtSec = this.lastRafMs === 0 ? 0.016 : Math.min(0.1, (tsMs - this.lastRafMs) / 1e3);
      this.lastRafMs = tsMs;
      this.stepSim(dtSec);
      this.canvasRenderer.render(this.state, this.ui.isLogbookVisible(), this.realTimeSec);
      this.uiTickAccum += dtSec;
      if (this.state.screen === "playing" && this.uiTickAccum >= 0.12) {
        this.uiTickAccum = 0;
        this.ui.updateLiveReadouts(this.state);
        this.syncWindowHandle();
      }
      requestAnimationFrame((nextTs) => this.loop(nextTs));
    }
    bindWindowEvents() {
      window.addEventListener("resize", () => this.canvasRenderer.resize());
      window.addEventListener("keydown", (e) => {
        if (this.state.screen !== "playing") return;
        if (e.code === "Space") {
          e.preventDefault();
          this.state.paused = !this.state.paused;
          this.ui.syncAll(this.state);
        } else if (e.key === "1") {
          this.selectChapter("epicycles", true);
        } else if (e.key === "2") {
          this.selectChapter("kepler", true);
        } else if (e.key === "3") {
          this.selectChapter("jupiter", true);
        } else if (e.key === "4") {
          this.selectChapter("venus", true);
        } else if (e.key === "m" || e.key === "M") {
          const muted = this.audio.toggleMute();
          this.ui.setMutedIcon(muted);
        }
      });
    }
    registerDebugHandle() {
      window.game = {
        state: {
          screen: this.state.screen,
          score: this.state.score,
          lives: 1,
          chapter: this.state.chapter,
          simTimeDays: this.state.simTimeDays,
          completedChapters: [...this.state.completedChapters],
          player: {
            toolkit: CHAPTERS[this.state.chapter].toolkit,
            score: this.state.score
          }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepSim(dt);
          }
          this.canvasRenderer.render(this.state, this.ui.isLogbookVisible(), this.realTimeSec);
          this.ui.updateLiveReadouts(this.state);
          this.syncWindowHandle();
        },
        pause: () => {
          this.state.paused = true;
          this.ui.syncAll(this.state);
        },
        resume: () => {
          this.state.paused = false;
          this.ui.syncAll(this.state);
        },
        setChapter: (ch) => {
          if (!this.state.unlockedChapters.includes(ch)) {
            this.state.unlockedChapters.push(ch);
          }
          this.selectChapter(ch, false);
        }
      };
    }
    syncWindowHandle() {
      if (!window.game) return;
      window.game.state.screen = this.state.screen;
      window.game.state.score = this.state.score;
      window.game.state.chapter = this.state.chapter;
      window.game.state.simTimeDays = Math.round(this.state.simTimeDays * 10) / 10;
      window.game.state.completedChapters = [...this.state.completedChapters];
      window.game.state.player = {
        toolkit: CHAPTERS[this.state.chapter].toolkit,
        score: this.state.score
      };
    }
  };
  document.fonts.ready.then(() => {
    new HeliocentricObservatoryGame();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS9jdXJyaWN1bHVtLnRzIiwgIi4uL3NyYy9yZW5kZXJlci9PcmJpdGFsQ2FudmFzLnRzIiwgIi4uL3NyYy91aS9VSUNvbnRyb2xsZXIudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4TmFtZSA9XG4gIHwgJ2NsaWNrJ1xuICB8ICdwYWdlJ1xuICB8ICdza2V0Y2gnXG4gIHwgJ2ZvY3VzJ1xuICB8ICdkaXNjb3ZlcnknXG4gIHwgJ3ZpY3RvcnknO1xuXG5jb25zdCBBVURJT19UUkFDS1M6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGJnbTogJ2Fzc2V0cy9hdWRpby9vYnNlcnZhdG9yeV90aGVtZS5tcDMnLFxuICBjbGljazogJ2Fzc2V0cy9hdWRpby9jbGlja19icmFzcy53YXYnLFxuICBwYWdlOiAnYXNzZXRzL2F1ZGlvL3BhZ2VfdHVybi53YXYnLFxuICBza2V0Y2g6ICdhc3NldHMvYXVkaW8vcXVpbGxfc2tldGNoLndhdicsXG4gIGZvY3VzOiAnYXNzZXRzL2F1ZGlvL3RlbGVzY29wZV9mb2N1cy53YXYnLFxuICBkaXNjb3Zlcnk6ICdhc3NldHMvYXVkaW8vZGlzY292ZXJ5X2NoaW1lLndhdicsXG4gIHZpY3Rvcnk6ICdhc3NldHMvYXVkaW8vdmljdG9yeV9mYW5mYXJlLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgT2JzZXJ2YXRvcnlBdWRpbyB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnaGVsaW9jZW50cmljX3NreV9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHVubG9ja0FuZFN0YXJ0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkge1xuICAgICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKEFVRElPX1RSQUNLUyk7XG4gICAgfVxuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA5MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXkoc2Z4OiBTZnhOYW1lKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChzZngsIHsgaml0dGVyOiAwLjA0IH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IENoYXB0ZXJJZCwgQ2hhcHRlclByb2dyZXNzLCBPYnNlcnZhdG9yeVNhdmVEYXRhLCBWZW51c1BoYXNlSWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ2hhcHRlck1ldGEge1xuICBpZDogQ2hhcHRlcklkO1xuICBzaG9ydExhYmVsOiBzdHJpbmc7XG4gIHRpdGxlOiBzdHJpbmc7XG4gIHN1YnRpdGxlOiBzdHJpbmc7XG4gIHRvb2xraXQ6IHN0cmluZztcbiAgYmFubmVyVGV4dDogc3RyaW5nO1xufVxuXG5leHBvcnQgY29uc3QgQ0hBUFRFUl9PUkRFUjogQ2hhcHRlcklkW10gPSBbJ2VwaWN5Y2xlcycsICdrZXBsZXInLCAnanVwaXRlcicsICd2ZW51cyddO1xuXG5leHBvcnQgY29uc3QgQ0hBUFRFUlM6IFJlY29yZDxDaGFwdGVySWQsIENoYXB0ZXJNZXRhPiA9IHtcbiAgZXBpY3ljbGVzOiB7XG4gICAgaWQ6ICdlcGljeWNsZXMnLFxuICAgIHNob3J0TGFiZWw6ICdJLiBFcGljeWNsZXMnLFxuICAgIHRpdGxlOiAnQ2hhcHRlciBJOiBFcGljeWNsZXMgJiBTdGFyIFRhYmxlcycsXG4gICAgc3VidGl0bGU6IFwiUHRvbGVteSdzIEdlb2NlbnRyaWMgV2hlZWxzIHZzLiBUeWNobyBCcmFoZSdzIFByZWNpc2lvbiBEYXRhXCIsXG4gICAgdG9vbGtpdDogJ0JyYXNzIFF1YWRyYW50ICYgU3RhciBUYWJsZXMnLFxuICAgIGJhbm5lclRleHQ6ICc8c3Ryb25nPk1pc3Npb24gSTo8L3N0cm9uZz4gQ29tcGFyZSBFYXJ0aC1jZW50ZXJlZCBlcGljeWNsZXMgd2l0aCB0aGUgU3VuLWNlbnRlcmVkIG1vZGVsLCB0aGVuIGNyb3NzLXJlZmVyZW5jZSBUeWNobyBCcmFoZVx1MjAxOXMgTWFycyB0YWJsZSB0byBzcG90IHRoZSA4LWFyY21pbnV0ZSBlcnJvci4nLFxuICB9LFxuICBrZXBsZXI6IHtcbiAgICBpZDogJ2tlcGxlcicsXG4gICAgc2hvcnRMYWJlbDogJ0lJLiBLZXBsZXInLFxuICAgIHRpdGxlOiBcIkNoYXB0ZXIgSUk6IEtlcGxlcidzIEVsbGlwdGljYWwgTGF3XCIsXG4gICAgc3VidGl0bGU6ICdPdmFsIE9yYml0cywgRXF1YWwgQXJlYXMsIGFuZCBIYXJtb25pYyBMYXcgKFRcdTAwQjIgPSBhXHUwMEIzKScsXG4gICAgdG9vbGtpdDogJ09yYml0YWwgRGl2aWRlcnMgJiBUXHUwMEIyID0gYVx1MDBCMyBHYXVnZScsXG4gICAgYmFubmVyVGV4dDogJzxzdHJvbmc+TWlzc2lvbiBJSTo8L3N0cm9uZz4gU3RyZXRjaCBNYXJzXHUyMDE5cyBjaXJjdWxhciBvcmJpdCBpbnRvIGFuIGVsbGlwc2UgdG8gZml0IFR5Y2hvXHUyMDE5cyBkYXRhLCB0aGVuIHR1bmUgdGhlIE9yYml0YWwgQ2FsY3VsYXRvciB0byBwcm92ZSBUXHUwMEIyID0gYVx1MDBCMy4nLFxuICB9LFxuICBqdXBpdGVyOiB7XG4gICAgaWQ6ICdqdXBpdGVyJyxcbiAgICBzaG9ydExhYmVsOiAnSUlJLiBKdXBpdGVyJyxcbiAgICB0aXRsZTogXCJDaGFwdGVyIElJSTogR2FsaWxlbydzIFRlbGVzY29wZVwiLFxuICAgIHN1YnRpdGxlOiBcIlNrZXRjaGluZyBKdXBpdGVyJ3MgRm91ciBNb29ucyBOaWdodCBieSBOaWdodFwiLFxuICAgIHRvb2xraXQ6ICcyMFx1MDBENyBCcmFzcyBSZWZyYWN0b3IgJiBTa2V0Y2ggTG9nJyxcbiAgICBiYW5uZXJUZXh0OiAnPHN0cm9uZz5NaXNzaW9uIElJSTo8L3N0cm9uZz4gQWR2YW5jZSBuaWdodHMgdGhyb3VnaCB0aGUgYnJhc3MgdGVsZXNjb3BlLCBza2V0Y2ggNCBuaWdodHMgb2YgSnVwaXRlclx1MjAxOXMgbW9vbnMsIGFuZCBjYXRjaCBhIG1vb24gZWNsaXBzZSB0byBwcm92ZSB0aGV5IG9yYml0IEp1cGl0ZXIhJyxcbiAgfSxcbiAgdmVudXM6IHtcbiAgICBpZDogJ3ZlbnVzJyxcbiAgICBzaG9ydExhYmVsOiAnSVYuIFZlbnVzJyxcbiAgICB0aXRsZTogJ0NoYXB0ZXIgSVY6IFRoZSBQaGFzZXMgb2YgVmVudXMnLFxuICAgIHN1YnRpdGxlOiAnVGhlIEZpbmFsIFByb29mIFRoYXQgU2hhdHRlcmVkIEdlb2NlbnRyaXNtJyxcbiAgICB0b29sa2l0OiAnRnVsbCBSZW5haXNzYW5jZSBPYnNlcnZhdG9yeScsXG4gICAgYmFubmVyVGV4dDogJzxzdHJvbmc+TWlzc2lvbiBJVjo8L3N0cm9uZz4gVHJhY2sgVmVudXMgYXJvdW5kIHRoZSBTdW4sIGxvZyBhbGwgNCBwaGFzZXMgKENyZXNjZW50LCBRdWFydGVyLCBHaWJib3VzLCBGdWxsKSwgYW5kIGNvbXBhcmUgd2h5IHRoZSBFYXJ0aC1jZW50ZXJlZCBtb2RlbCBjYW5ub3QgZXhwbGFpbiB0aGVtLicsXG4gIH0sXG59O1xuXG5leHBvcnQgaW50ZXJmYWNlIFR1dG9yaWFsU3RlcCB7XG4gIHRpdGxlOiBzdHJpbmc7XG4gIGJvZHk6IHN0cmluZztcbiAgaGludDogc3RyaW5nO1xufVxuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcFtdID0gW1xuICB7XG4gICAgdGl0bGU6ICdXZWxjb21lIHRvIHRoZSBSZW5haXNzYW5jZSBPYnNlcnZhdG9yeSEnLFxuICAgIGJvZHk6ICdGb3Igb3ZlciAxLDQwMCB5ZWFycywgc2Nob2xhcnMgdGF1Z2h0IHRoYXQgRWFydGggc2F0IG1vdGlvbmxlc3MgYXQgdGhlIGNlbnRlciBvZiB0aGUgc2t5LiBZb3VyIG1pc3Npb24gaXMgdG8gZm9sbG93IHJlYWwgaGlzdG9yaWNhbCBjbHVlc1x1MjAxNHN0YXIgdGFibGVzLCBtYXRoLCBhbmQgdGVsZXNjb3BlIHNrZXRjaGVzXHUyMDE0dG8gcHJvdmUgdGhlIFN1bi1jZW50ZXJlZCAoaGVsaW9jZW50cmljKSBtb2RlbC4nLFxuICAgIGhpbnQ6ICdXYXRjaCB0aGUgbGl2ZSBzdGFyLWNoYXJ0IHNreSBtb3ZpbmcgYmVoaW5kIHRoaXMgcGFyY2htZW50LicsXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJ0NvbnRyb2wgVGltZSAmIFN3aXRjaCBDb3NtaWMgTW9kZWxzJyxcbiAgICBib2R5OiAnVXNlIHRoZSBicmFzcyBQbGF5L1BhdXNlIGFuZCBTcGVlZCBidXR0b25zIGF0IHRoZSBib3R0b20tbGVmdCB0byBjb250cm9sIHRoZSBvcmJpdGFsIGNsb2NrLiBJbiB0aGUgRmllbGQgTG9nYm9vaywgdG9nZ2xlIGJldHdlZW4gRWFydGgtQ2VudGVyZWQgKFB0b2xlbWFpYykgYW5kIFN1bi1DZW50ZXJlZCAoSGVsaW9jZW50cmljKSB2aWV3cy4nLFxuICAgIGhpbnQ6ICdOb3RpY2UgaG93IFB0b2xlbXkgbmVlZGVkIGxvb3BzLXdpdGhpbi1sb29wcyAoZXBpY3ljbGVzKSB0byBleHBsYWluIE1hcnMgbW92aW5nIGJhY2t3YXJkIScsXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJ0NvbXBsZXRlIEVhY2ggQ2hhcHRlciB0byBVcGdyYWRlIFlvdXIgVG9vbGtpdCcsXG4gICAgYm9keTogJ0ZvbGxvdyB0aGUgY2hlY2tsaXN0IGluc2lkZSB0aGUgRmllbGQgTG9nYm9vay4gRWFjaCBkaXNjb3ZlcnkgYXdhcmRzIFx1MjYwNSBwb2ludHMsIHVubG9ja3MgdGhlIG5leHQgaGlzdG9yaWNhbCBpbnN0cnVtZW50LCBhbmQgb3BlbnMgYSBwbGFpbi1sYW5ndWFnZSBDb25jZXB0IEd1aWRlLicsXG4gICAgaGludDogJ1N0YXJ0IGJ5IHN3aXRjaGluZyBtb2RlbHMgYW5kIGxvZ2dpbmcgVHljaG8gQnJhaGVcdTIwMTlzIDgtYXJjbWludXRlIGRpc2NyZXBhbmN5IScsXG4gIH0sXG5dO1xuXG5leHBvcnQgaW50ZXJmYWNlIFdpemFyZENvbnRlbnQge1xuICB0aXRsZTogc3RyaW5nO1xuICBwbGFpbldvcmRzOiBzdHJpbmc7XG4gIGJ1bGxldHM6IHN0cmluZ1tdO1xuICByZWFsV29ybGQ6IHN0cmluZztcbn1cblxuZXhwb3J0IGNvbnN0IENPTkNFUFRfV0laQVJEUzogUmVjb3JkPENoYXB0ZXJJZCwgV2l6YXJkQ29udGVudD4gPSB7XG4gIGVwaWN5Y2xlczoge1xuICAgIHRpdGxlOiAnRXBpY3ljbGVzICYgVHljaG8gQnJhaGVcdTIwMTlzIFN0YXIgVGFibGVzJyxcbiAgICBwbGFpbldvcmRzOiAnQW4gZXBpY3ljbGUgaXMgYSBzbWFsbCBjaXJjbGUgcm9sbGluZyBhbG9uZyBhIGJpZ2dlciBjaXJjbGVcdTIwMTRpbnZlbnRlZCB0byBrZWVwIEVhcnRoIGF0IHRoZSBjZW50ZXIgb2YgdGhlIHVuaXZlcnNlLicsXG4gICAgYnVsbGV0czogW1xuICAgICAgJzxzdHJvbmc+UmV0cm9ncmFkZSBNb3Rpb246PC9zdHJvbmc+IFNvbWV0aW1lcyBNYXJzIGFwcGVhcnMgdG8gc3RvcCBhbmQgbG9vcCBiYWNrd2FyZCBhY3Jvc3MgdGhlIHN0YXJzLiBQdG9sZW15IGFkZGVkIHNwaW5uaW5nIHN1Yi1jaXJjbGVzIChlcGljeWNsZXMpIHRvIGV4cGxhaW4gaXQsIHdoaWxlIENvcGVybmljdXMgc2hvd2VkIGl0IG5hdHVyYWxseSBoYXBwZW5zIHdoZW4gZmFzdGVyIEVhcnRoIG92ZXJ0YWtlcyBNYXJzLicsXG4gICAgICAnPHN0cm9uZz5UeWNobyBCcmFoZVx1MjAxOXMgTmFrZWQtRXllIFByZWNpc2lvbjo8L3N0cm9uZz4gQmVmb3JlIHRlbGVzY29wZXMgZXhpc3RlZCwgVHljaG8gYnVpbHQgZ2lhbnQgYnJhc3MgcXVhZHJhbnRzIGFuZCBtZWFzdXJlZCBNYXJzXHUyMDE5cyBwb3NpdGlvbiB0byB3aXRoaW4gMVx1MjAxMzIgYXJjbWludXRlcyAoYWJvdXQgMS8zMHRoIHRoZSB3aWR0aCBvZiB0aGUgZnVsbCBNb29uISkuJyxcbiAgICAgICc8c3Ryb25nPlRoZSA4LUFyY21pbnV0ZSBDbHVlOjwvc3Ryb25nPiBFdmVuIHdpdGggQ29wZXJuaWN1c1x1MjAxOXMgU3VuLWNlbnRlcmVkIGNpcmNsZXMsIE1hcnMgd2FzIHN0aWxsIG9mZiBieSA4IGFyY21pbnV0ZXMgZnJvbSBUeWNob1x1MjAxOXMgdGFibGVcdTIwMTRwcm92aW5nIGNpcmN1bGFyIG9yYml0cyB3ZXJlIHdyb25nLicsXG4gICAgXSxcbiAgICByZWFsV29ybGQ6ICdSZWFsLVdvcmxkIENvbm5lY3Rpb246IFNjaWVudGlzdHMgbmV2ZXIgaWdub3JlIHNtYWxsIG1lYXN1cmVtZW50IGVycm9ycyEgVG9kYXksIEdQUyBzYXRlbGxpdGVzIGFuZCB3ZWF0aGVyIG1vZGVscyByZWx5IG9uIHNwb3R0aW5nIHRpbnkgZGlzY3JlcGFuY2llcyBiZXR3ZWVuIHByZWRpY3Rpb25zIGFuZCByZWFsLXdvcmxkIG1lYXN1cmVtZW50cy4nLFxuICB9LFxuICBrZXBsZXI6IHtcbiAgICB0aXRsZTogJ0tlcGxlclx1MjAxOXMgRWxsaXB0aWNhbCBPcmJpdHMgJiBUXHUwMEIyID0gYVx1MDBCMycsXG4gICAgcGxhaW5Xb3JkczogJ1BsYW5ldHMgdHJhdmVsIGluIHNsaWdodGx5IHN0cmV0Y2hlZCBvdmFscyAoZWxsaXBzZXMpIHdpdGggdGhlIFN1biBvZmYtY2VudGVyXHUyMDE0YW5kIGZhcnRoZXIgcGxhbmV0cyBhbHdheXMgdGFrZSBtdWNoIGxvbmdlciB0byBvcmJpdC4nLFxuICAgIGJ1bGxldHM6IFtcbiAgICAgICc8c3Ryb25nPkVsbGlwc2VzICYgRWNjZW50cmljaXR5IChlKTo8L3N0cm9uZz4gQSBjaXJjbGUgaGFzIGVjY2VudHJpY2l0eSAwLiBTdHJldGNoaW5nIE1hcnNcdTIwMTlzIG9yYml0IHRvIGUgPSAwLjA5MyBhbGlnbnMgaXQgcGVyZmVjdGx5IHdpdGggVHljaG8gQnJhaGVcdTIwMTlzIG9ic2VydmF0aW9ucyEnLFxuICAgICAgJzxzdHJvbmc+RXF1YWwgQXJlYXMgaW4gRXF1YWwgVGltZXM6PC9zdHJvbmc+IEEgcGxhbmV0IHNwZWVkcyB1cCB3aGVuIGNsb3Nlc3QgdG8gdGhlIFN1biBhbmQgc2xvd3MgZG93biB3aGVuIGZhcnRoZXN0IGF3YXkuJyxcbiAgICAgICc8c3Ryb25nPktlcGxlclx1MjAxOXMgVGhpcmQgTGF3IChUXHUwMEIyID0gYVx1MDBCMyk6PC9zdHJvbmc+IE1lYXN1cmUgYSBwbGFuZXRcdTIwMTlzIGF2ZXJhZ2UgZGlzdGFuY2UgZnJvbSB0aGUgU3VuIGluIEVhcnRoLWRpc3RhbmNlcyAoQVUsIGNhbGxlZCA8ZW0+YTwvZW0+KSBhbmQgaXRzIG9yYml0YWwgeWVhciBpbiBFYXJ0aC15ZWFycyAoPGVtPlQ8L2VtPikuIFRoZSBzcXVhcmUgb2YgdGhlIHRpbWUgKFRcdTAwQjIpIGFsd2F5cyBlcXVhbHMgdGhlIGN1YmUgb2YgdGhlIGRpc3RhbmNlIChhXHUwMEIzKSEnLFxuICAgIF0sXG4gICAgcmVhbFdvcmxkOiAnUmVhbC1Xb3JsZCBDb25uZWN0aW9uOiBOQVNBIG1pc3Npb24gcGxhbm5lcnMgc3RpbGwgdXNlIEtlcGxlclx1MjAxOXMgVGhpcmQgTGF3IGV2ZXJ5IGRheSB0byBjYWxjdWxhdGUgdHJhbnNmZXIgb3JiaXRzIGZvciBNYXJzIHJvdmVycywgc3BhY2UgdGVsZXNjb3BlcywgYW5kIGV4b3BsYW5ldCBkaXNjb3Zlcmllcy4nLFxuICB9LFxuICBqdXBpdGVyOiB7XG4gICAgdGl0bGU6ICdHYWxpbGVvXHUyMDE5cyBUZWxlc2NvcGUgJiBKdXBpdGVyXHUyMDE5cyBGb3VyIE1vb25zJyxcbiAgICBwbGFpbldvcmRzOiAnSW4gMTYxMCwgR2FsaWxlbyBwb2ludGVkIGEgaG9tZW1hZGUgYnJhc3Mgc3B5Z2xhc3MgYXQgSnVwaXRlciBhbmQgZGlzY292ZXJlZCBmb3VyIHRpbnkgXCJzdGFyc1wiIG9yYml0aW5nIEp1cGl0ZXJcdTIwMTRub3QgRWFydGghJyxcbiAgICBidWxsZXRzOiBbXG4gICAgICAnPHN0cm9uZz5OaWdodGx5IFNrZXRjaGluZzo8L3N0cm9uZz4gQmVjYXVzZSB0aGUgZm91ciBtb29ucyAoSW8sIEV1cm9wYSwgR2FueW1lZGUsIGFuZCBDYWxsaXN0bykgb3JiaXQgYXQgZGlmZmVyZW50IHNwZWVkcywgdGhlaXIgc3RyYWlnaHQtbGluZSBwYXR0ZXJuIGNoYW5nZXMgZXZlcnkgc2luZ2xlIG5pZ2h0LicsXG4gICAgICAnPHN0cm9uZz5FY2xpcHNlcyAmIFRyYW5zaXRzOjwvc3Ryb25nPiBXaGVuIGEgbW9vbiBzbGlwcyBiZWhpbmQgSnVwaXRlclx1MjAxOXMgZGFyayBzaGFkb3csIGl0IHZhbmlzaGVzIChhbiBlY2xpcHNlKSEgVGltaW5nIHRoZXNlIGVjbGlwc2VzIHByb3ZlcyB0aGUgbW9vbnMgY2lyY2xlIHJpZ2h0IGFyb3VuZCBKdXBpdGVyLicsXG4gICAgICAnPHN0cm9uZz5XaHkgSXQgTWF0dGVyczo8L3N0cm9uZz4gVGhlIG9sZCBnZW9jZW50cmljIHRoZW9yeSBjbGFpbWVkIGV2ZXJ5dGhpbmcgaW4gdGhlIGhlYXZlbnMgb3JiaXRlZCBFYXJ0aC4gSnVwaXRlclx1MjAxOXMgbWluaSBzb2xhciBzeXN0ZW0gc2hhdHRlcmVkIHRoYXQgcnVsZSBpbiBvbmUgd2Vlay4nLFxuICAgIF0sXG4gICAgcmVhbFdvcmxkOiAnUmVhbC1Xb3JsZCBDb25uZWN0aW9uOiBHYWxpbGVvXHUyMDE5cyBuaWdodGx5IGxvZ2Jvb2sgc2tldGNoZXMgYXJlIGFuIGVhcmx5IGV4YW1wbGUgb2YgdGltZS1zZXJpZXMgZGF0YSBjb2xsZWN0aW9uXHUyMDE0dGhlIHNhbWUgbWV0aG9kIGFzdHJvbm9tZXJzIHVzZSB0b2RheSB0byB0cmFjayBhc3Rlcm9pZHMgYW5kIGRldGVjdCBkaXN0YW50IGV4b3BsYW5ldHMuJyxcbiAgfSxcbiAgdmVudXM6IHtcbiAgICB0aXRsZTogJ1RoZSBQaGFzZXMgb2YgVmVudXM6IEZpbmFsIFByb29mJyxcbiAgICBwbGFpbldvcmRzOiAnSnVzdCBsaWtlIG91ciBNb29uLCBWZW51cyBzaG93cyBsaXQgcGhhc2VzIHRocm91Z2ggYSB0ZWxlc2NvcGVcdTIwMTRhbmQgc2VlaW5nIGEgXCJGdWxsXCIgVmVudXMgaXMgaW1wb3NzaWJsZSBpZiBWZW51cyBzdGF5cyBiZXR3ZWVuIEVhcnRoIGFuZCB0aGUgU3VuLicsXG4gICAgYnVsbGV0czogW1xuICAgICAgJzxzdHJvbmc+R2VvY2VudHJpYyBGYWlsdXJlOjwvc3Ryb25nPiBJbiBQdG9sZW15XHUyMDE5cyBFYXJ0aC1jZW50ZXJlZCBtb2RlbCwgVmVudXNcdTIwMTlzIGVwaWN5Y2xlIHN0YXlzIGJldHdlZW4gRWFydGggYW5kIHRoZSBTdW4sIHNvIHdlIGNvdWxkIG9ubHkgZXZlciBzZWUgZGFyayBvciB0aGluIGNyZXNjZW50IHBoYXNlcy4nLFxuICAgICAgJzxzdHJvbmc+SGVsaW9jZW50cmljIFByZWRpY3Rpb246PC9zdHJvbmc+IFdoZW4gVmVudXMgb3JiaXRzIHRoZSBTdW4sIGl0IHBhc3NlcyBiZWhpbmQgdGhlIFN1biAobG9va2luZyBzbWFsbCBhbmQgbmVhcmx5IDxlbT5GdWxsPC9lbT4pIGFuZCBzd2luZ3MgY2xvc2UgdG8gRWFydGggKGxvb2tpbmcgaHVnZSBhbmQgYSA8ZW0+VGhpbiBDcmVzY2VudDwvZW0+KS4nLFxuICAgICAgJzxzdHJvbmc+Q2FzZSBDbG9zZWQ6PC9zdHJvbmc+IEdhbGlsZW8gb2JzZXJ2ZWQgdGhlIGNvbXBsZXRlIGN5Y2xlXHUyMDE0Q3Jlc2NlbnQsIFF1YXJ0ZXIsIEdpYmJvdXMsIGFuZCBGdWxsXHUyMDE0cHJvdmlkaW5nIGRlY2lzaXZlIHZpc3VhbCBwcm9vZiB0aGF0IHBsYW5ldHMgb3JiaXQgdGhlIFN1bi4nLFxuICAgIF0sXG4gICAgcmVhbFdvcmxkOiAnUmVhbC1Xb3JsZCBDb25uZWN0aW9uOiBDb21wYXJpbmcgY29tcGV0aW5nIG1vZGVscyBhZ2FpbnN0IGEgXCJzbW9raW5nIGd1blwiIHByZWRpY3Rpb24gaXMgdGhlIGNvcmUgb2YgdGhlIG1vZGVybiBzY2llbnRpZmljIG1ldGhvZFx1MjAxNHVzZWQgaW4gbWVkaWNpbmUsIGVuZ2luZWVyaW5nLCBhbmQgY2xpbWF0ZSBzY2llbmNlLicsXG4gIH0sXG59O1xuXG5leHBvcnQgaW50ZXJmYWNlIFR5Y2hvT2JzZXJ2YXRpb24ge1xuICBkYXRlOiBzdHJpbmc7XG4gIG9ic2VydmVkTG9uRGVnOiBudW1iZXI7XG4gIGNpcmN1bGFyUHJlZERlZzogbnVtYmVyO1xuICBlcnJvckFyY21pbjogbnVtYmVyO1xuICBub3RlOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjb25zdCBUWUNIT19NQVJTX1RBQkxFOiBUeWNob09ic2VydmF0aW9uW10gPSBbXG4gIHsgZGF0ZTogJzE1ODIgRGVjIDI2Jywgb2JzZXJ2ZWRMb25EZWc6IDEwNS40MiwgY2lyY3VsYXJQcmVkRGVnOiAxMDUuNDQsIGVycm9yQXJjbWluOiAxLjIsIG5vdGU6ICdOZWFyIGFwaGVsaW9uJyB9LFxuICB7IGRhdGU6ICcxNTg1IEphbiAzMScsIG9ic2VydmVkTG9uRGVnOiAxNDEuMTgsIGNpcmN1bGFyUHJlZERlZzogMTQxLjI1LCBlcnJvckFyY21pbjogNC4yLCBub3RlOiAnUmV0cm9ncmFkZSBsb29wJyB9LFxuICB7IGRhdGU6ICcxNTg3IE1hciAwNicsIG9ic2VydmVkTG9uRGVnOiAxNzUuNjAsIGNpcmN1bGFyUHJlZERlZzogMTc1Ljc0LCBlcnJvckFyY21pbjogOC40LCBub3RlOiAnUGVhayA4XFwnIGVycm9yIScgfSxcbiAgeyBkYXRlOiAnMTU4OSBBcHIgMTUnLCBvYnNlcnZlZExvbkRlZzogMjE0Ljg1LCBjaXJjdWxhclByZWREZWc6IDIxNC45OCwgZXJyb3JBcmNtaW46IDcuOCwgbm90ZTogJ0JyZWFrcyBjaXJjbGUhJyB9LFxuICB7IGRhdGU6ICcxNTkxIEp1biAwOCcsIG9ic2VydmVkTG9uRGVnOiAyNjYuMzAsIGNpcmN1bGFyUHJlZERlZzogMjY2LjM1LCBlcnJvckFyY21pbjogMy4wLCBub3RlOiAnTmVhciBwZXJpaGVsaW9uJyB9LFxuXTtcblxuZXhwb3J0IGludGVyZmFjZSBLZXBsZXJQbGFuZXRQcmVzZXQge1xuICBuYW1lOiBzdHJpbmc7XG4gIGFBVTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xufVxuXG5leHBvcnQgY29uc3QgS0VQTEVSX1BSRVNFVFM6IEtlcGxlclBsYW5ldFByZXNldFtdID0gW1xuICB7IG5hbWU6ICdNZXJjdXJ5JywgYUFVOiAwLjM5LCBjb2xvcjogJyNiN2E5OWEnIH0sXG4gIHsgbmFtZTogJ1ZlbnVzJywgYUFVOiAwLjcyLCBjb2xvcjogJyNlOGM5N2QnIH0sXG4gIHsgbmFtZTogJ0VhcnRoJywgYUFVOiAxLjAsIGNvbG9yOiAnIzVmYTRlNicgfSxcbiAgeyBuYW1lOiAnTWFycycsIGFBVTogMS41MiwgY29sb3I6ICcjZDk2OTQxJyB9LFxuICB7IG5hbWU6ICdNeXN0ZXJ5IFdvcmxkIChUID0gOCB5ciknLCBhQVU6IDQuMCwgY29sb3I6ICcjOWM3Y2U4JyB9LFxuXTtcblxuZXhwb3J0IGludGVyZmFjZSBHYWxpbGVhbk1vb25EZWYge1xuICBuYW1lOiBzdHJpbmc7XG4gIHBlcmlvZERheXM6IG51bWJlcjtcbiAgb3JiaXRSYWRpdXNKdXBpdGVyUmFkaWk6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbiAgcmFkaXVzUHg6IG51bWJlcjtcbiAgcGhhc2VPZmZzZXQ6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNvbnN0IEdBTElMRUFOX01PT05TOiBHYWxpbGVhbk1vb25EZWZbXSA9IFtcbiAgeyBuYW1lOiAnSW8nLCBwZXJpb2REYXlzOiAxLjc2OSwgb3JiaXRSYWRpdXNKdXBpdGVyUmFkaWk6IDIuMzUsIGNvbG9yOiAnI2Y1ZDQ2OScsIHJhZGl1c1B4OiA0LjIsIHBoYXNlT2Zmc2V0OiAwLjMgfSxcbiAgeyBuYW1lOiAnRXVyb3BhJywgcGVyaW9kRGF5czogMy41NTEsIG9yYml0UmFkaXVzSnVwaXRlclJhZGlpOiAzLjM1LCBjb2xvcjogJyNkOGU3ZjUnLCByYWRpdXNQeDogMy44LCBwaGFzZU9mZnNldDogMi4xIH0sXG4gIHsgbmFtZTogJ0dhbnltZWRlJywgcGVyaW9kRGF5czogNy4xNTUsIG9yYml0UmFkaXVzSnVwaXRlclJhZGlpOiA0LjY1LCBjb2xvcjogJyNkMmI4OTUnLCByYWRpdXNQeDogNC44LCBwaGFzZU9mZnNldDogNC4yIH0sXG4gIHsgbmFtZTogJ0NhbGxpc3RvJywgcGVyaW9kRGF5czogMTYuNjg5LCBvcmJpdFJhZGl1c0p1cGl0ZXJSYWRpaTogNi4yLCBjb2xvcjogJyNhODlkOTQnLCByYWRpdXNQeDogNC4zLCBwaGFzZU9mZnNldDogMS4xIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgVkVOVVNfUEhBU0VTOiBBcnJheTx7IGlkOiBWZW51c1BoYXNlSWQ7IGxhYmVsOiBzdHJpbmc7IGRlc2M6IHN0cmluZyB9PiA9IFtcbiAgeyBpZDogJ2NyZXNjZW50JywgbGFiZWw6ICdUaGluIENyZXNjZW50JywgZGVzYzogJ0xhcmdlICYgbmVhciBFYXJ0aCcgfSxcbiAgeyBpZDogJ3F1YXJ0ZXInLCBsYWJlbDogJ1F1YXJ0ZXIgUGhhc2UnLCBkZXNjOiAnSGFsZi1saXQgYXQgc2lkZScgfSxcbiAgeyBpZDogJ2dpYmJvdXMnLCBsYWJlbDogJ0dpYmJvdXMgUGhhc2UnLCBkZXNjOiAnTW9yZSB0aGFuIGhhbGYgbGl0JyB9LFxuICB7IGlkOiAnZnVsbCcsIGxhYmVsOiAnTmVhcmx5IEZ1bGwnLCBkZXNjOiAnU21hbGwgJiBmYXIgc2lkZSBvZiBTdW4nIH0sXG5dO1xuXG5leHBvcnQgaW50ZXJmYWNlIEdsb3NzYXJ5RW50cnkge1xuICB0ZXJtOiBzdHJpbmc7XG4gIGRlZjogc3RyaW5nO1xufVxuXG5leHBvcnQgY29uc3QgR0xPU1NBUllfRU5UUklFUzogR2xvc3NhcnlFbnRyeVtdID0gW1xuICB7IHRlcm06ICdHZW9jZW50cmljIE1vZGVsJywgZGVmOiAnVGhlIGFuY2llbnQgaWRlYSAocGVyZmVjdGVkIGJ5IFB0b2xlbXkpIHRoYXQgRWFydGggc2l0cyBtb3Rpb25sZXNzIGF0IHRoZSBjZW50ZXIgb2YgdGhlIHVuaXZlcnNlIHdoaWxlIHRoZSBTdW4gYW5kIHBsYW5ldHMgb3JiaXQgYXJvdW5kIGl0LicgfSxcbiAgeyB0ZXJtOiAnSGVsaW9jZW50cmljIE1vZGVsJywgZGVmOiAnVGhlIFN1bi1jZW50ZXJlZCBtb2RlbCAocHJvcG9zZWQgYnkgQ29wZXJuaWN1cyBhbmQgcmVmaW5lZCBieSBLZXBsZXIgJiBHYWxpbGVvKSB3aGVyZSBFYXJ0aCBhbmQgYWxsIG90aGVyIHBsYW5ldHMgb3JiaXQgdGhlIFN1bi4nIH0sXG4gIHsgdGVybTogJ0VwaWN5Y2xlJywgZGVmOiAnQSBzbWFsbCBjaXJjdWxhciBvcmJpdCB3aG9zZSBjZW50ZXIgcmlkZXMgYWxvbmcgYSBsYXJnZXIgY2lyY2xlICh0aGUgZGVmZXJlbnQpLiBVc2VkIGluIGdlb2NlbnRyaWMgYXN0cm9ub215IHRvIGltaXRhdGUgcmV0cm9ncmFkZSBsb29wcy4nIH0sXG4gIHsgdGVybTogJ1JldHJvZ3JhZGUgTW90aW9uJywgZGVmOiAnVGhlIHRlbXBvcmFyeSBiYWNrd2FyZCAod2VzdHdhcmQpIHBhdGggYSBwbGFuZXQgYXBwZWFycyB0byB0cmFjZSBhY3Jvc3MgdGhlIGJhY2tncm91bmQgc3RhcnMgd2hlbiBFYXJ0aCBvdmVydGFrZXMgaXQgaW4gb3JiaXQuJyB9LFxuICB7IHRlcm06ICdBcmNtaW51dGUgKFxcJyknLCBkZWY6ICdBIHRpbnkgYW5nbGUgZXF1YWwgdG8gMS82MHRoIG9mIG9uZSBkZWdyZWUuIFR5Y2hvIEJyYWhlXHUyMDE5cyBuYWtlZC1leWUgdGFibGVzIHdlcmUgYWNjdXJhdGUgdG8gfjIgYXJjbWludXRlc1x1MjAxNHNoYXJwIGVub3VnaCB0byBjYXRjaCBhbiA4XFwnIGNpcmN1bGFyLW9yYml0IGVycm9yLicgfSxcbiAgeyB0ZXJtOiAnRWxsaXBzZSAmIEVjY2VudHJpY2l0eSAoZSknLCBkZWY6ICdBIHN0cmV0Y2hlZCBvdmFsIHNoYXBlLiBFY2NlbnRyaWNpdHkgbWVhc3VyZXMgaG93IHN0cmV0Y2hlZCBpdCBpczogZSA9IDAgaXMgYSBwZXJmZWN0IGNpcmNsZTsgTWFycyBoYXMgZSA9IDAuMDkzLicgfSxcbiAgeyB0ZXJtOiAnQXN0cm9ub21pY2FsIFVuaXQgKEFVKScsIGRlZjogJ1RoZSBhdmVyYWdlIGRpc3RhbmNlIGJldHdlZW4gRWFydGggYW5kIHRoZSBTdW4gKH45MyBtaWxsaW9uIG1pbGVzIC8gMTUwIG1pbGxpb24ga20pLiBVc2VkIGFzIHRoZSB5YXJkc3RpY2sgXCJhXCIgaW4gS2VwbGVyXHUyMDE5cyBUaGlyZCBMYXcuJyB9LFxuICB7IHRlcm06ICdLZXBsZXJcdTIwMTlzIFRoaXJkIExhdyAoVFx1MDBCMiA9IGFcdTAwQjMpJywgZGVmOiAnVGhlIHNxdWFyZSBvZiBhIHBsYW5ldFx1MjAxOXMgb3JiaXRhbCBwZXJpb2QgaW4gRWFydGggeWVhcnMgKFRcdTAwQjIpIGVxdWFscyB0aGUgY3ViZSBvZiBpdHMgYXZlcmFnZSBkaXN0YW5jZSBmcm9tIHRoZSBTdW4gaW4gQVUgKGFcdTAwQjMpLicgfSxcbiAgeyB0ZXJtOiAnR2FsaWxlYW4gTW9vbnMnLCBkZWY6ICdKdXBpdGVyXHUyMDE5cyBmb3VyIGxhcmdlc3QgbW9vbnNcdTIwMTRJbywgRXVyb3BhLCBHYW55bWVkZSwgYW5kIENhbGxpc3RvXHUyMDE0ZGlzY292ZXJlZCBieSBHYWxpbGVvIGluIDE2MTAgd2l0aCBhIGhvbWVtYWRlIHRlbGVzY29wZS4nIH0sXG4gIHsgdGVybTogJ0VjbGlwc2UgJiBUcmFuc2l0JywgZGVmOiAnQW4gZWNsaXBzZSBoYXBwZW5zIHdoZW4gYSBtb29uIHBhc3NlcyBpbnRvIEp1cGl0ZXJcdTIwMTlzIGRhcmsgc2hhZG93IGFuZCBkaXNhcHBlYXJzOyBhIHRyYW5zaXQgaGFwcGVucyB3aGVuIGEgbW9vbiBjcm9zc2VzIGluIGZyb250IG9mIEp1cGl0ZXIuJyB9LFxuICB7IHRlcm06ICdQaGFzZXMgb2YgVmVudXMnLCBkZWY6ICdUaGUgY2hhbmdpbmcgc3VubGl0IHNoYXBlIG9mIFZlbnVzIChjcmVzY2VudCwgcXVhcnRlciwgZ2liYm91cywgZnVsbCkgc2VlbiBmcm9tIEVhcnRoIGFzIFZlbnVzIG9yYml0cyB0aGUgU3VuLicgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVEZWZhdWx0UHJvZ3Jlc3MoKTogQ2hhcHRlclByb2dyZXNzIHtcbiAgcmV0dXJuIHtcbiAgICBjb21wYXJlZE1vZGVsczogZmFsc2UsXG4gICAgbG9nZ2VkVHljaG9FcnJvcjogZmFsc2UsXG4gICAgbWF0Y2hlZE1hcnNFbGxpcHNlOiBmYWxzZSxcbiAgICBzb2x2ZWRLZXBsZXJMYXc6IGZhbHNlLFxuICAgIGp1cGl0ZXJTa2V0Y2hlczogW10sXG4gICAgbG9nZ2VkSnVwaXRlckVjbGlwc2U6IGZhbHNlLFxuICAgIGxvZ2dlZFZlbnVzUGhhc2VzOiBbXSxcbiAgICBjb21wYXJlZFZlbnVzTW9kZWxzOiBmYWxzZSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZURlZmF1bHRTYXZlKCk6IE9ic2VydmF0b3J5U2F2ZURhdGEge1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgYWN0aXZlQ2hhcHRlcjogJ2VwaWN5Y2xlcycsXG4gICAgdW5sb2NrZWRDaGFwdGVyczogWydlcGljeWNsZXMnXSxcbiAgICBjb21wbGV0ZWRDaGFwdGVyczogW10sXG4gICAgc2VlbldpemFyZHM6IFtdLFxuICAgIHR1dG9yaWFsRG9uZTogZmFsc2UsXG4gICAgc2NvcmU6IDAsXG4gICAgcHJvZ3Jlc3M6IGNyZWF0ZURlZmF1bHRQcm9ncmVzcygpLFxuICB9O1xufVxuIiwgImltcG9ydCB7IEdBTElMRUFOX01PT05TLCBUWUNIT19NQVJTX1RBQkxFIH0gZnJvbSAnLi4vZGF0YS9jdXJyaWN1bHVtJztcbmltcG9ydCB0eXBlIHsgT3JiaXRNb2RlbE1vZGUsIFNpbXVsYXRpb25TdGF0ZSwgVmVudXNQaGFzZUlkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIE1vb25TYW1wbGUge1xuICBuYW1lOiBzdHJpbmc7XG4gIHhOb3JtOiBudW1iZXI7IC8vIC0xLi4xIG5vcm1hbGl6ZWQgYWNyb3NzIGV5ZXBpZWNlXG4gIHhKdXBpdGVyUmFkaWk6IG51bWJlcjtcbiAgekJlaGluZDogYm9vbGVhbjtcbiAgZWNsaXBzZWQ6IGJvb2xlYW47XG4gIHRyYW5zaXRpbmc6IGJvb2xlYW47XG4gIGNvbG9yOiBzdHJpbmc7XG4gIHJhZGl1c1B4OiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgVmVudXNTYW1wbGUge1xuICBwaGFzZUlkOiBWZW51c1BoYXNlSWQ7XG4gIHBoYXNlTGFiZWw6IHN0cmluZztcbiAgaWxsdW1pbmF0ZWRGcmFjdGlvbjogbnVtYmVyOyAvLyAwLi4xXG4gIGFwcGFyZW50U2NhbGU6IG51bWJlcjsgLy8gMC4zMi4uMS4wXG4gIHdheGluZzogYm9vbGVhbjtcbiAgdmVudXNYOiBudW1iZXI7XG4gIHZlbnVzWTogbnVtYmVyO1xuICBlYXJ0aFg6IG51bWJlcjtcbiAgZWFydGhZOiBudW1iZXI7XG4gIHN1blg6IG51bWJlcjtcbiAgc3VuWTogbnVtYmVyO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZUp1cGl0ZXJNb29ucyh0aW1lRGF5czogbnVtYmVyKTogTW9vblNhbXBsZVtdIHtcbiAgY29uc3QgbWF4UiA9IDYuNjtcbiAgcmV0dXJuIEdBTElMRUFOX01PT05TLm1hcCgobSkgPT4ge1xuICAgIGNvbnN0IGFuZ2xlID0gKHRpbWVEYXlzIC8gbS5wZXJpb2REYXlzKSAqIE1hdGguUEkgKiAyICsgbS5waGFzZU9mZnNldDtcbiAgICBjb25zdCB4UiA9IE1hdGguY29zKGFuZ2xlKSAqIG0ub3JiaXRSYWRpdXNKdXBpdGVyUmFkaWk7XG4gICAgY29uc3QgelIgPSBNYXRoLnNpbihhbmdsZSkgKiBtLm9yYml0UmFkaXVzSnVwaXRlclJhZGlpOyAvLyA+IDAgaXMgYmVoaW5kIEp1cGl0ZXJcbiAgICBjb25zdCB6QmVoaW5kID0gelIgPiAwO1xuICAgIGNvbnN0IGVjbGlwc2VkID0gekJlaGluZCAmJiBNYXRoLmFicyh4UikgPCAxLjEyO1xuICAgIGNvbnN0IHRyYW5zaXRpbmcgPSAhekJlaGluZCAmJiBNYXRoLmFicyh4UikgPCAwLjk1O1xuICAgIHJldHVybiB7XG4gICAgICBuYW1lOiBtLm5hbWUsXG4gICAgICB4Tm9ybTogeFIgLyBtYXhSLFxuICAgICAgeEp1cGl0ZXJSYWRpaTogeFIsXG4gICAgICB6QmVoaW5kLFxuICAgICAgZWNsaXBzZWQsXG4gICAgICB0cmFuc2l0aW5nLFxuICAgICAgY29sb3I6IG0uY29sb3IsXG4gICAgICByYWRpdXNQeDogbS5yYWRpdXNQeCxcbiAgICB9O1xuICB9KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVWZW51c09ic2VydmF0aW9uKFxuICBvcmJpdERheXM6IG51bWJlcixcbiAgbW9kZTogT3JiaXRNb2RlbE1vZGUsXG4pOiBWZW51c1NhbXBsZSB7XG4gIC8vIEVhcnRoIGZpeGVkIGF0IGFuZ2xlIDAgKHJpZ2h0IG9yIGJvdHRvbSkgaW4gcm90YXRpbmcgZnJhbWUsIFZlbnVzIHJlbGF0aXZlIHN5bm9kaWMgYW5nbGVcbiAgLy8gU3lub2RpYyBwZXJpb2Qgb2YgVmVudXMgfjU4NCBkYXlzIC0+IHVzZSBjbGVhbiB2aXN1YWwgYW5nbGVcbiAgY29uc3QgdGhldGEgPSAoKG9yYml0RGF5cyAvIDU4NCkgKiBNYXRoLlBJICogMikgJSAoTWF0aC5QSSAqIDIpO1xuXG4gIGlmIChtb2RlID09PSAncHRvbGVtYWljJykge1xuICAgIC8vIEVhcnRoIGF0IGNlbnRlciAoMCwwKTsgU3VuIG9yYml0cyBhdCBSPTEuMDsgVmVudXMgZXBpY3ljbGUgY2VudGVyIHNpdHMgYmV0d2VlbiBFYXJ0aCAmIFN1biBhdCBSPTAuNTggd2l0aCBlcGljeWNsZSByYWRpdXMgMC4yOFxuICAgIGNvbnN0IGVhcnRoWCA9IDA7XG4gICAgY29uc3QgZWFydGhZID0gMDtcbiAgICBjb25zdCBzdW5YID0gMS4wO1xuICAgIGNvbnN0IHN1blkgPSAwO1xuICAgIGNvbnN0IGVwaUNlbnRlclggPSAwLjU2O1xuICAgIGNvbnN0IGVwaUNlbnRlclkgPSAwO1xuICAgIGNvbnN0IGVwaVIgPSAwLjI2O1xuICAgIGNvbnN0IHZlbnVzWCA9IGVwaUNlbnRlclggKyBNYXRoLmNvcyh0aGV0YSkgKiBlcGlSO1xuICAgIGNvbnN0IHZlbnVzWSA9IGVwaUNlbnRlclkgKyBNYXRoLnNpbih0aGV0YSkgKiBlcGlSO1xuXG4gICAgLy8gVmVjdG9yIGZyb20gVmVudXMgdG8gU3VuIGFuZCBWZW51cyB0byBFYXJ0aFxuICAgIGNvbnN0IHZUb1N1blggPSBzdW5YIC0gdmVudXNYO1xuICAgIGNvbnN0IHZUb1N1blkgPSBzdW5ZIC0gdmVudXNZO1xuICAgIGNvbnN0IHZUb0VhcnRoWCA9IGVhcnRoWCAtIHZlbnVzWDtcbiAgICBjb25zdCB2VG9FYXJ0aFkgPSBlYXJ0aFkgLSB2ZW51c1k7XG4gICAgY29uc3QgZFN1biA9IE1hdGguaHlwb3QodlRvU3VuWCwgdlRvU3VuWSkgfHwgMTtcbiAgICBjb25zdCBkRWFydGggPSBNYXRoLmh5cG90KHZUb0VhcnRoWCwgdlRvRWFydGhZKSB8fCAxO1xuICAgIGNvbnN0IGNvc1BoYXNlID0gKHZUb1N1blggKiB2VG9FYXJ0aFggKyB2VG9TdW5ZICogdlRvRWFydGhZKSAvIChkU3VuICogZEVhcnRoKTtcbiAgICAvLyBJbiBQdG9sZW1haWMgZ2VvbWV0cnksIFZlbnVzIHN0YXlzIGJldHdlZW4gRWFydGggJiBTdW4gc28gaWxsdW1pbmF0ZWQgZnJhY3Rpb24gc3RheXMgPD0gMC40MiAoY3Jlc2NlbnQgb25seSEpXG4gICAgY29uc3QgaWxsdW1pbmF0ZWRGcmFjdGlvbiA9IE1hdGgubWF4KDAuMDQsIE1hdGgubWluKDAuNDIsICgxICsgY29zUGhhc2UpICogMC41KSk7XG4gICAgY29uc3QgYXBwYXJlbnRTY2FsZSA9IE1hdGgubWF4KDAuNTUsIE1hdGgubWluKDAuOTUsIDAuNDUgLyBkRWFydGgpKTtcbiAgICByZXR1cm4ge1xuICAgICAgcGhhc2VJZDogJ2NyZXNjZW50JyxcbiAgICAgIHBoYXNlTGFiZWw6IGlsbHVtaW5hdGVkRnJhY3Rpb24gPCAwLjE0ID8gJ05ldyAvIERhcmsgQ3Jlc2NlbnQnIDogJ1RoaW4gQ3Jlc2NlbnQgKFB0b2xlbWFpYyBMaW1pdCknLFxuICAgICAgaWxsdW1pbmF0ZWRGcmFjdGlvbixcbiAgICAgIGFwcGFyZW50U2NhbGUsXG4gICAgICB3YXhpbmc6IHZlbnVzWSA+PSAwLFxuICAgICAgdmVudXNYLFxuICAgICAgdmVudXNZLFxuICAgICAgZWFydGhYLFxuICAgICAgZWFydGhZLFxuICAgICAgc3VuWCxcbiAgICAgIHN1blksXG4gICAgfTtcbiAgfVxuXG4gIC8vIEhlbGlvY2VudHJpYzogU3VuIGF0ICgwLDApLCBFYXJ0aCBhdCAoLTEuMCwgMCksIFZlbnVzIG9yYml0cyBTdW4gYXQgUiA9IDAuNzIzXG4gIGNvbnN0IHN1blggPSAwO1xuICBjb25zdCBzdW5ZID0gMDtcbiAgY29uc3QgZWFydGhYID0gLTEuMDtcbiAgY29uc3QgZWFydGhZID0gMDtcbiAgY29uc3QgdmVudXNSID0gMC43MjM7XG4gIC8vIHRoZXRhID0gMCAtPiBpbmZlcmlvciBjb25qdW5jdGlvbiAoYmV0d2VlbiBFYXJ0aCAmIFN1biwgdGhpbiBjcmVzY2VudCwgaHVnZSlcbiAgLy8gdGhldGEgPSBQSSAtPiBzdXBlcmlvciBjb25qdW5jdGlvbiAoYmVoaW5kIFN1biwgbmVhcmx5IGZ1bGwsIHNtYWxsKVxuICBjb25zdCBhbmdsZSA9IE1hdGguUEkgLSB0aGV0YTtcbiAgY29uc3QgdmVudXNYID0gTWF0aC5jb3MoYW5nbGUpICogdmVudXNSO1xuICBjb25zdCB2ZW51c1kgPSBNYXRoLnNpbihhbmdsZSkgKiB2ZW51c1I7XG5cbiAgY29uc3QgdlRvU3VuWCA9IHN1blggLSB2ZW51c1g7XG4gIGNvbnN0IHZUb1N1blkgPSBzdW5ZIC0gdmVudXNZO1xuICBjb25zdCB2VG9FYXJ0aFggPSBlYXJ0aFggLSB2ZW51c1g7XG4gIGNvbnN0IHZUb0VhcnRoWSA9IGVhcnRoWSAtIHZlbnVzWTtcbiAgY29uc3QgZFN1biA9IE1hdGguaHlwb3QodlRvU3VuWCwgdlRvU3VuWSkgfHwgMTtcbiAgY29uc3QgZEVhcnRoID0gTWF0aC5oeXBvdCh2VG9FYXJ0aFgsIHZUb0VhcnRoWSkgfHwgMTtcbiAgY29uc3QgY29zUGhhc2UgPSAodlRvU3VuWCAqIHZUb0VhcnRoWCArIHZUb1N1blkgKiB2VG9FYXJ0aFkpIC8gKGRTdW4gKiBkRWFydGgpO1xuICBjb25zdCBpbGx1bWluYXRlZEZyYWN0aW9uID0gTWF0aC5tYXgoMC4wMywgTWF0aC5taW4oMC45OSwgKDEgKyBjb3NQaGFzZSkgKiAwLjUpKTtcblxuICAvLyBBcHBhcmVudCBzaXplIHZhcmllcyB+NnggZnJvbSBpbmZlcmlvciBjb25qdW5jdGlvbiAoZD0wLjI4KSB0byBzdXBlcmlvciBjb25qdW5jdGlvbiAoZD0xLjcyKVxuICBjb25zdCBhcHBhcmVudFNjYWxlID0gTWF0aC5tYXgoMC4yOCwgTWF0aC5taW4oMS4wLCAwLjMyIC8gTWF0aC5tYXgoMC4zMiwgZEVhcnRoKSkpO1xuXG4gIGxldCBwaGFzZUlkOiBWZW51c1BoYXNlSWQgPSAnY3Jlc2NlbnQnO1xuICBsZXQgcGhhc2VMYWJlbCA9ICdUaGluIENyZXNjZW50JztcbiAgaWYgKGlsbHVtaW5hdGVkRnJhY3Rpb24gPj0gMC44NCkge1xuICAgIHBoYXNlSWQgPSAnZnVsbCc7XG4gICAgcGhhc2VMYWJlbCA9ICdOZWFybHkgRnVsbCc7XG4gIH0gZWxzZSBpZiAoaWxsdW1pbmF0ZWRGcmFjdGlvbiA+PSAwLjU4KSB7XG4gICAgcGhhc2VJZCA9ICdnaWJib3VzJztcbiAgICBwaGFzZUxhYmVsID0gJ0dpYmJvdXMgUGhhc2UnO1xuICB9IGVsc2UgaWYgKGlsbHVtaW5hdGVkRnJhY3Rpb24gPj0gMC4zNikge1xuICAgIHBoYXNlSWQgPSAncXVhcnRlcic7XG4gICAgcGhhc2VMYWJlbCA9ICdRdWFydGVyIFBoYXNlJztcbiAgfSBlbHNlIHtcbiAgICBwaGFzZUlkID0gJ2NyZXNjZW50JztcbiAgICBwaGFzZUxhYmVsID0gJ1RoaW4gQ3Jlc2NlbnQnO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBwaGFzZUlkLFxuICAgIHBoYXNlTGFiZWwsXG4gICAgaWxsdW1pbmF0ZWRGcmFjdGlvbixcbiAgICBhcHBhcmVudFNjYWxlLFxuICAgIHdheGluZzogdmVudXNZID49IDAsXG4gICAgdmVudXNYLFxuICAgIHZlbnVzWSxcbiAgICBlYXJ0aFgsXG4gICAgZWFydGhZLFxuICAgIHN1blgsXG4gICAgc3VuWSxcbiAgfTtcbn1cblxuZXhwb3J0IGNsYXNzIE9yYml0YWxDYW52YXMge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuXG4gIC8vIFJhc3RlciBzcHJpdGVzXG4gIHByaXZhdGUgYmdTa3k6IEhUTUxJbWFnZUVsZW1lbnQ7XG4gIHByaXZhdGUgc3VuU3ByaXRlOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIGp1cGl0ZXJTcHJpdGU6IEhUTUxJbWFnZUVsZW1lbnQ7XG4gIHByaXZhdGUgY29tcGFzc1Nwcml0ZTogSFRNTEltYWdlRWxlbWVudDtcblxuICAvLyBCYWNrZ3JvdW5kIHR3aW5rbGluZyBzdGFyc1xuICBwcml2YXRlIHN0YXJzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyOyByOiBudW1iZXI7IHBoYXNlOiBudW1iZXIgfT4gPSBbXTtcblxuICAvLyBUcmFpbCBoaXN0b3J5IGZvciBDaGFwdGVyIElcbiAgcHJpdmF0ZSBtYXJzVHJhaWw6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT4gPSBbXTtcbiAgcHJpdmF0ZSBsYXN0VHJhaWxNb2RlbDogT3JiaXRNb2RlbE1vZGUgPSAncHRvbGVtYWljJztcbiAgcHJpdmF0ZSBsYXN0VHJhaWxUaW1lID0gLTk5OTtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGluaXRpYWxpemUgMkQgY2FudmFzIGNvbnRleHQnKTtcbiAgICB9XG4gICAgdGhpcy5jdHggPSBjdHg7XG5cbiAgICB0aGlzLmJnU2t5ID0gdGhpcy5sb2FkSW1hZ2UoJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9vYnNlcnZhdG9yeV9uaWdodF9za3kucG5nJyk7XG4gICAgdGhpcy5zdW5TcHJpdGUgPSB0aGlzLmxvYWRJbWFnZSgnYXNzZXRzL3Nwcml0ZXMvc3VuX2VtYmxlbS5wbmcnKTtcbiAgICB0aGlzLmp1cGl0ZXJTcHJpdGUgPSB0aGlzLmxvYWRJbWFnZSgnYXNzZXRzL3Nwcml0ZXMvanVwaXRlcl9nbG9iZS5wbmcnKTtcbiAgICB0aGlzLmNvbXBhc3NTcHJpdGUgPSB0aGlzLmxvYWRJbWFnZSgnYXNzZXRzL3Nwcml0ZXMvYnJhc3NfY29tcGFzc19yb3NlLnBuZycpO1xuXG4gICAgLy8gRGV0ZXJtaW5pc3RpYyBzdWJ0bGUgdHdpbmtsaW5nIHN0YXJzXG4gICAgbGV0IHNlZWQgPSAxNjA5O1xuICAgIGNvbnN0IHJhbmQgPSAoKSA9PiB7XG4gICAgICBzZWVkID0gKHNlZWQgKiAxNjgwNykgJSAyMTQ3NDgzNjQ3O1xuICAgICAgcmV0dXJuIChzZWVkIC0gMSkgLyAyMTQ3NDgzNjQ2O1xuICAgIH07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4NTsgaSsrKSB7XG4gICAgICB0aGlzLnN0YXJzLnB1c2goe1xuICAgICAgICB4OiByYW5kKCksXG4gICAgICAgIHk6IHJhbmQoKSxcbiAgICAgICAgcjogMC43ICsgcmFuZCgpICogMS41LFxuICAgICAgICBwaGFzZTogcmFuZCgpICogTWF0aC5QSSAqIDIsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkSW1hZ2Uoc3JjOiBzdHJpbmcpOiBIVE1MSW1hZ2VFbGVtZW50IHtcbiAgICBjb25zdCBpbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICBpbWcuc3JjID0gc3JjO1xuICAgIHJldHVybiBpbWc7XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKCk6IHZvaWQge1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IHdpbmRvdy5pbm5lcldpZHRoO1xuICAgIHRoaXMuaGVpZ2h0ID0gd2luZG93LmlubmVySGVpZ2h0O1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcih0aGlzLndpZHRoICogdGhpcy5kcHIpKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKHRoaXMuaGVpZ2h0ICogdGhpcy5kcHIpKTtcbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0odGhpcy5kcHIsIDAsIDAsIHRoaXMuZHByLCAwLCAwKTtcbiAgfVxuXG4gIHB1YmxpYyBjbGVhclRyYWlscygpOiB2b2lkIHtcbiAgICB0aGlzLm1hcnNUcmFpbCA9IFtdO1xuICAgIHRoaXMubGFzdFRyYWlsVGltZSA9IC05OTk7XG4gIH1cblxuICAvKipcbiAgICogQ29tcHV0ZXMgdGhlIHNhZmUgdXNhYmxlIHNreSByZWN0YW5nbGUgdW5vYnN0cnVjdGVkIGJ5IHRoZSB0b3AgYmFyIGFuZCBwYXJjaG1lbnQgbG9nYm9vay5cbiAgICovXG4gIHByaXZhdGUgZ2V0U2t5Vmlld3BvcnQoc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSwgbG9nYm9va1Zpc2libGU6IGJvb2xlYW4pOiB7XG4gICAgeDogbnVtYmVyO1xuICAgIHk6IG51bWJlcjtcbiAgICB3OiBudW1iZXI7XG4gICAgaDogbnVtYmVyO1xuICAgIGN4OiBudW1iZXI7XG4gICAgY3k6IG51bWJlcjtcbiAgICBtaW5EaW06IG51bWJlcjtcbiAgfSB7XG4gICAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgeDogMCxcbiAgICAgICAgeTogMCxcbiAgICAgICAgdzogdGhpcy53aWR0aCxcbiAgICAgICAgaDogdGhpcy5oZWlnaHQsXG4gICAgICAgIGN4OiB0aGlzLndpZHRoICogMC41LFxuICAgICAgICBjeTogdGhpcy5oZWlnaHQgKiAwLjUsXG4gICAgICAgIG1pbkRpbTogTWF0aC5taW4odGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICBjb25zdCBpc1BvcnRyYWl0UGhvbmUgPSB0aGlzLndpZHRoIDw9IDc2MCAmJiB0aGlzLmhlaWdodCA+IHRoaXMud2lkdGg7XG4gICAgY29uc3QgdG9wUGFkID0gdGhpcy5oZWlnaHQgPD0gNDYwID8gNDYgOiA2MjtcbiAgICBjb25zdCBib3R0b21Db250cm9sc1BhZCA9IDU2O1xuICAgIGxldCByaWdodFBhZCA9IDA7XG4gICAgbGV0IGJvdHRvbVBhZCA9IGJvdHRvbUNvbnRyb2xzUGFkO1xuXG4gICAgaWYgKGxvZ2Jvb2tWaXNpYmxlKSB7XG4gICAgICBpZiAoaXNQb3J0cmFpdFBob25lKSB7XG4gICAgICAgIGJvdHRvbVBhZCA9IE1hdGgucm91bmQodGhpcy5oZWlnaHQgKiAwLjQ0KSArIDQ4O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmlnaHRQYWQgPSB0aGlzLndpZHRoIDw9IDk4MCA/IDMxMCA6IE1hdGgubWluKDM2MCwgTWF0aC5yb3VuZCh0aGlzLndpZHRoICogMC40NCkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHggPSAwO1xuICAgIGNvbnN0IHkgPSB0b3BQYWQ7XG4gICAgY29uc3QgdyA9IE1hdGgubWF4KDIyMCwgdGhpcy53aWR0aCAtIHJpZ2h0UGFkKTtcbiAgICBjb25zdCBoID0gTWF0aC5tYXgoMTgwLCB0aGlzLmhlaWdodCAtIHRvcFBhZCAtIGJvdHRvbVBhZCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgdyxcbiAgICAgIGgsXG4gICAgICBjeDogeCArIHcgKiAwLjUsXG4gICAgICBjeTogeSArIGggKiAwLjUyLFxuICAgICAgbWluRGltOiBNYXRoLm1pbih3LCBoKSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHJlbmRlcihzdGF0ZTogU2ltdWxhdGlvblN0YXRlLCBsb2dib29rVmlzaWJsZTogYm9vbGVhbiwgcmVhbFRpbWVTZWM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuXG4gICAgLy8gMS4gRGVlcCBuaWdodCBza3kgc3Rhci1jaGFydCBiYWNrZ3JvdW5kXG4gICAgdGhpcy5kcmF3TmlnaHRTa3lCYWNrZHJvcChyZWFsVGltZVNlYyk7XG5cbiAgICBjb25zdCB2cCA9IHRoaXMuZ2V0U2t5Vmlld3BvcnQoc3RhdGUsIGxvZ2Jvb2tWaXNpYmxlKTtcblxuICAgIGlmIChzdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMucmVuZGVyVGl0bGVPcnJlcnkodnAsIHJlYWxUaW1lU2VjKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBzd2l0Y2ggKHN0YXRlLmNoYXB0ZXIpIHtcbiAgICAgIGNhc2UgJ2VwaWN5Y2xlcyc6XG4gICAgICAgIHRoaXMucmVuZGVyQ2hhcHRlckVwaWN5Y2xlcyh2cCwgc3RhdGUpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2tlcGxlcic6XG4gICAgICAgIHRoaXMucmVuZGVyQ2hhcHRlcktlcGxlcih2cCwgc3RhdGUpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2p1cGl0ZXInOlxuICAgICAgICB0aGlzLnJlbmRlckNoYXB0ZXJKdXBpdGVyKHZwLCBzdGF0ZSk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAndmVudXMnOlxuICAgICAgICB0aGlzLnJlbmRlckNoYXB0ZXJWZW51cyh2cCwgc3RhdGUpO1xuICAgICAgICBicmVhaztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdOaWdodFNreUJhY2tkcm9wKHJlYWxUaW1lU2VjOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwYjExMjInO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG5cbiAgICBpZiAodGhpcy5iZ1NreS5jb21wbGV0ZSAmJiB0aGlzLmJnU2t5Lm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICAgIGNvbnN0IGltZ0FzcGVjdCA9IHRoaXMuYmdTa3kubmF0dXJhbFdpZHRoIC8gdGhpcy5iZ1NreS5uYXR1cmFsSGVpZ2h0O1xuICAgICAgY29uc3Qgdmlld0FzcGVjdCA9IHRoaXMud2lkdGggLyB0aGlzLmhlaWdodDtcbiAgICAgIGxldCBkcmF3VyA9IHRoaXMud2lkdGg7XG4gICAgICBsZXQgZHJhd0ggPSB0aGlzLmhlaWdodDtcbiAgICAgIGxldCBkcmF3WCA9IDA7XG4gICAgICBsZXQgZHJhd1kgPSAwO1xuICAgICAgaWYgKHZpZXdBc3BlY3QgPiBpbWdBc3BlY3QpIHtcbiAgICAgICAgZHJhd0ggPSB0aGlzLndpZHRoIC8gaW1nQXNwZWN0O1xuICAgICAgICBkcmF3WSA9ICh0aGlzLmhlaWdodCAtIGRyYXdIKSAqIDAuNTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGRyYXdXID0gdGhpcy5oZWlnaHQgKiBpbWdBc3BlY3Q7XG4gICAgICAgIGRyYXdYID0gKHRoaXMud2lkdGggLSBkcmF3VykgKiAwLjU7XG4gICAgICB9XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC43ODtcbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5iZ1NreSwgZHJhd1gsIGRyYXdZLCBkcmF3VywgZHJhd0gpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBHZW50bGUgdHdpbmtsaW5nIHN0YXIgb3ZlcmxheVxuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnN0YXJzKSB7XG4gICAgICBjb25zdCB0d2lua2xlID0gMC4zNSArIDAuNjUgKiAoMC41ICsgMC41ICogTWF0aC5zaW4ocmVhbFRpbWVTZWMgKiAxLjggKyBzLnBoYXNlKSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjU1LCAyNDAsIDIwMCwgJHt0d2lua2xlICogMC43fSlgO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzLnggKiB0aGlzLndpZHRoLCBzLnkgKiB0aGlzLmhlaWdodCwgcy5yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NvbXBhc3NXYXRlcm1hcmsoY3g6IG51bWJlciwgY3k6IG51bWJlciwgcmFkaXVzOiBudW1iZXIsIHJvdGF0aW9uUmFkOiBudW1iZXIsIGFscGhhID0gMC4xOCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jb21wYXNzU3ByaXRlLmNvbXBsZXRlIHx8IHRoaXMuY29tcGFzc1Nwcml0ZS5uYXR1cmFsV2lkdGggPT09IDApIHJldHVybjtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoY3gsIGN5KTtcbiAgICBjdHgucm90YXRlKHJvdGF0aW9uUmFkKTtcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSBhbHBoYTtcbiAgICBjdHguZHJhd0ltYWdlKHRoaXMuY29tcGFzc1Nwcml0ZSwgLXJhZGl1cywgLXJhZGl1cywgcmFkaXVzICogMiwgcmFkaXVzICogMik7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N1bih4OiBudW1iZXIsIHk6IG51bWJlciwgcmFkaXVzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCBnbG93ID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHgsIHksIHJhZGl1cyAqIDAuMywgeCwgeSwgcmFkaXVzICogMi4xKTtcbiAgICBnbG93LmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsIDIxNCwgMTEwLCAwLjU1KScpO1xuICAgIGdsb3cuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwgMTkwLCA4MCwgMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZ2xvdztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyh4LCB5LCByYWRpdXMgKiAyLjEsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgaWYgKHRoaXMuc3VuU3ByaXRlLmNvbXBsZXRlICYmIHRoaXMuc3VuU3ByaXRlLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5zdW5TcHJpdGUsIHggLSByYWRpdXMgKiAxLjQ1LCB5IC0gcmFkaXVzICogMS40NSwgcmFkaXVzICogMi45LCByYWRpdXMgKiAyLjkpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmNWMyNDknO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyh4LCB5LCByYWRpdXMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGxhbmV0Qm9keShcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHJhZGl1czogbnVtYmVyLFxuICAgIGNvbG9yOiBzdHJpbmcsXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBsYWJlbE9mZnNldFkgPSAtMTQsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCh4IC0gcmFkaXVzICogMC4zNSwgeSAtIHJhZGl1cyAqIDAuMzUsIHJhZGl1cyAqIDAuMTUsIHgsIHksIHJhZGl1cyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJyNmZmY3ZTQnKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLjM1LCBjb2xvcik7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJyMxYTEyMGEnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyh4LCB5LCByYWRpdXMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjQwLCAyMDcsIDEzMywgMC43KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBpZiAobGFiZWwpIHtcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxMnB4IFNwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZic7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTAsIDE1LCAzMCwgMC43OCknO1xuICAgICAgY29uc3QgdHcgPSBjdHgubWVhc3VyZVRleHQobGFiZWwpLndpZHRoO1xuICAgICAgY3R4LmZpbGxSZWN0KHggLSB0dyAqIDAuNSAtIDUsIHkgKyBsYWJlbE9mZnNldFkgLSAxMCwgdHcgKyAxMCwgMTUpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZjdlNmJmJztcbiAgICAgIGN0eC5maWxsVGV4dChsYWJlbCwgeCwgeSArIGxhYmVsT2Zmc2V0WSArIDEpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUaXRsZU9ycmVyeShcbiAgICB2cDogeyBjeDogbnVtYmVyOyBjeTogbnVtYmVyOyBtaW5EaW06IG51bWJlciB9LFxuICAgIHJlYWxUaW1lU2VjOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IG1heFIgPSB2cC5taW5EaW0gKiAwLjQ0O1xuICAgIHRoaXMuZHJhd0NvbXBhc3NXYXRlcm1hcmsodnAuY3gsIHZwLmN5LCBtYXhSICogMC45MiwgcmVhbFRpbWVTZWMgKiAwLjA0LCAwLjE2KTtcblxuICAgIGNvbnN0IG9yYml0cyA9IFtcbiAgICAgIHsgcjogbWF4UiAqIDAuMzAsIHNwZWVkOiAwLjksIGNvbG9yOiAnI2M3YjhhMycsIHNpemU6IDYgfSxcbiAgICAgIHsgcjogbWF4UiAqIDAuNDgsIHNwZWVkOiAwLjU1LCBjb2xvcjogJyNlOWM4NzgnLCBzaXplOiA4IH0sXG4gICAgICB7IHI6IG1heFIgKiAwLjY4LCBzcGVlZDogMC4zNiwgY29sb3I6ICcjNWZhNGU2Jywgc2l6ZTogOSB9LFxuICAgICAgeyByOiBtYXhSICogMC45MCwgc3BlZWQ6IDAuMjEsIGNvbG9yOiAnI2Q5Njk0MScsIHNpemU6IDggfSxcbiAgICBdO1xuXG4gICAgZm9yIChjb25zdCBvIG9mIG9yYml0cykge1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjE0LCAxNzUsIDk2LCAwLjI4KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFs0LCA2XSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHZwLmN4LCB2cC5jeSwgby5yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgICBjb25zdCBhID0gcmVhbFRpbWVTZWMgKiBvLnNwZWVkICsgby5yO1xuICAgICAgY29uc3QgcHggPSB2cC5jeCArIE1hdGguY29zKGEpICogby5yO1xuICAgICAgY29uc3QgcHkgPSB2cC5jeSArIE1hdGguc2luKGEpICogby5yO1xuICAgICAgdGhpcy5kcmF3UGxhbmV0Qm9keShweCwgcHksIG8uc2l6ZSwgby5jb2xvciwgJycpO1xuICAgIH1cblxuICAgIHRoaXMuZHJhd1N1bih2cC5jeCwgdnAuY3ksIE1hdGgubWF4KDE4LCBtYXhSICogMC4xMSkpO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT0gQ0hBUFRFUiBJOiBFUElDWUNMRVMgVlMgSEVMSU9DRU5UUklDID09PT09PT09PT09PT09PT09XG4gIHByaXZhdGUgcmVuZGVyQ2hhcHRlckVwaWN5Y2xlcyhcbiAgICB2cDogeyBjeDogbnVtYmVyOyBjeTogbnVtYmVyOyBtaW5EaW06IG51bWJlcjsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHc6IG51bWJlcjsgaDogbnVtYmVyIH0sXG4gICAgc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSxcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgUiA9IHZwLm1pbkRpbSAqIDAuNDA7XG4gICAgY29uc3QgdERheXMgPSBzdGF0ZS5zaW1UaW1lRGF5cztcblxuICAgIGlmIChzdGF0ZS5tb2RlbE1vZGUgIT09IHRoaXMubGFzdFRyYWlsTW9kZWwpIHtcbiAgICAgIHRoaXMubWFyc1RyYWlsID0gW107XG4gICAgICB0aGlzLmxhc3RUcmFpbE1vZGVsID0gc3RhdGUubW9kZWxNb2RlO1xuICAgIH1cblxuICAgIHRoaXMuZHJhd0NvbXBhc3NXYXRlcm1hcmsodnAuY3gsIHZwLmN5LCBSICogMC45NiwgMCwgMC4xMSk7XG5cbiAgICAvLyBPdXRlciBjZWxlc3RpYWwgZGVncmVlIHJpbmdcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMDAsIDE1NSwgNjgsIDAuMzgpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHZwLmN4LCB2cC5jeSwgUiAqIDEuMDUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBmb3IgKGxldCBkZWcgPSAwOyBkZWcgPCAzNjA7IGRlZyArPSAzMCkge1xuICAgICAgY29uc3QgcmFkID0gKGRlZyAqIE1hdGguUEkpIC8gMTgwO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh2cC5jeCArIE1hdGguY29zKHJhZCkgKiBSICogMS4wMSwgdnAuY3kgKyBNYXRoLnNpbihyYWQpICogUiAqIDEuMDEpO1xuICAgICAgY3R4LmxpbmVUbyh2cC5jeCArIE1hdGguY29zKHJhZCkgKiBSICogMS4wOCwgdnAuY3kgKyBNYXRoLnNpbihyYWQpICogUiAqIDEuMDgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIGxldCBtYXJzWCA9IHZwLmN4O1xuICAgIGxldCBtYXJzWSA9IHZwLmN5O1xuXG4gICAgaWYgKHN0YXRlLm1vZGVsTW9kZSA9PT0gJ3B0b2xlbWFpYycpIHtcbiAgICAgIC8vIEVhcnRoIGF0IGNlbnRlclxuICAgICAgY29uc3QgZWFydGhYID0gdnAuY3g7XG4gICAgICBjb25zdCBlYXJ0aFkgPSB2cC5jeTtcblxuICAgICAgLy8gU3VuIG9yYml0cyBFYXJ0aFxuICAgICAgY29uc3Qgc3VuUiA9IFIgKiAwLjM2O1xuICAgICAgY29uc3Qgc3VuQW5nbGUgPSAodERheXMgLyAzNjUuMjUpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzdW5YID0gZWFydGhYICsgTWF0aC5jb3Moc3VuQW5nbGUpICogc3VuUjtcbiAgICAgIGNvbnN0IHN1blkgPSBlYXJ0aFkgKyBNYXRoLnNpbihzdW5BbmdsZSkgKiBzdW5SO1xuXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNDAsIDIwNywgMTMzLCAwLjMpJztcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgNV0pO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhlYXJ0aFgsIGVhcnRoWSwgc3VuUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBNYXJzIERlZmVyZW50IGNpcmNsZVxuICAgICAgY29uc3QgZGVmZXJlbnRSID0gUiAqIDAuNjg7XG4gICAgICBjb25zdCBkZWZlcmVudEFuZ2xlID0gKHREYXlzIC8gNjg3KSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3QgZXBpQ2VudGVyWCA9IGVhcnRoWCArIE1hdGguY29zKGRlZmVyZW50QW5nbGUpICogZGVmZXJlbnRSO1xuICAgICAgY29uc3QgZXBpQ2VudGVyWSA9IGVhcnRoWSArIE1hdGguc2luKGRlZmVyZW50QW5nbGUpICogZGVmZXJlbnRSO1xuXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMjAsIDEzMCwgODgsIDAuNDIpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGVhcnRoWCwgZWFydGhZLCBkZWZlcmVudFIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAgIC8vIE1hcnMgRXBpY3ljbGUgd2hlZWwhXG4gICAgICBjb25zdCBlcGljeWNsZVIgPSBSICogMC4yNTtcbiAgICAgIGNvbnN0IGVwaWN5Y2xlQW5nbGUgPSAodERheXMgLyAzNjUuMjUpICogTWF0aC5QSSAqIDI7XG4gICAgICBtYXJzWCA9IGVwaUNlbnRlclggKyBNYXRoLmNvcyhlcGljeWNsZUFuZ2xlKSAqIGVwaWN5Y2xlUjtcbiAgICAgIG1hcnNZID0gZXBpQ2VudGVyWSArIE1hdGguc2luKGVwaWN5Y2xlQW5nbGUpICogZXBpY3ljbGVSO1xuXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNDAsIDIwNywgMTMzLCAwLjc4KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS44O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhlcGlDZW50ZXJYLCBlcGlDZW50ZXJZLCBlcGljeWNsZVIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gRGVmZXJlbnQgYXJtICsgRXBpY3ljbGUgc3Bva2VcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI0MCwgMjA3LCAxMzMsIDAuNDUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGVhcnRoWCwgZWFydGhZKTtcbiAgICAgIGN0eC5saW5lVG8oZXBpQ2VudGVyWCwgZXBpQ2VudGVyWSk7XG4gICAgICBjdHgubGluZVRvKG1hcnNYLCBtYXJzWSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2YwY2Y4NSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGVwaUNlbnRlclgsIGVwaUNlbnRlclksIDMuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgdGhpcy5kcmF3U3VuKHN1blgsIHN1blksIE1hdGgubWF4KDEwLCBSICogMC4wOCkpO1xuICAgICAgdGhpcy5kcmF3UGxhbmV0Qm9keShlYXJ0aFgsIGVhcnRoWSwgTWF0aC5tYXgoMTEsIFIgKiAwLjA4NSksICcjNGY5YmUwJywgJ0VhcnRoIChDZW50ZXIpJywgMjQpO1xuICAgICAgdGhpcy5kcmF3UGxhbmV0Qm9keShtYXJzWCwgbWFyc1ksIE1hdGgubWF4KDgsIFIgKiAwLjA2KSwgJyNkZTY3M2MnLCAnTWFycyAoRXBpY3ljbGUpJywgLTE0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gSGVsaW9jZW50cmljIGNpcmN1bGFyIG1vZGVsXG4gICAgICBjb25zdCBzdW5YID0gdnAuY3g7XG4gICAgICBjb25zdCBzdW5ZID0gdnAuY3k7XG4gICAgICBjb25zdCBlYXJ0aFIgPSBSICogMC40NjtcbiAgICAgIGNvbnN0IG1hcnNSID0gUiAqIDAuNzg7XG4gICAgICBjb25zdCBlYXJ0aEFuZ2xlID0gKHREYXlzIC8gMzY1LjI1KSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3QgbWFyc0FuZ2xlID0gKHREYXlzIC8gNjg3KSAqIE1hdGguUEkgKiAyO1xuXG4gICAgICBjb25zdCBlYXJ0aFggPSBzdW5YICsgTWF0aC5jb3MoZWFydGhBbmdsZSkgKiBlYXJ0aFI7XG4gICAgICBjb25zdCBlYXJ0aFkgPSBzdW5ZICsgTWF0aC5zaW4oZWFydGhBbmdsZSkgKiBlYXJ0aFI7XG4gICAgICBtYXJzWCA9IHN1blggKyBNYXRoLmNvcyhtYXJzQW5nbGUpICogbWFyc1I7XG4gICAgICBtYXJzWSA9IHN1blkgKyBNYXRoLnNpbihtYXJzQW5nbGUpICogbWFyc1I7XG5cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDk1LCAxNjQsIDIzMCwgMC40NSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoc3VuWCwgc3VuWSwgZWFydGhSLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIyMiwgMTAzLCA2MCwgMC40NSknO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzdW5YLCBzdW5ZLCBtYXJzUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBFYXJ0aCAtPiBNYXJzIGxpbmUgb2Ygc2lnaHQgZXh0ZW5kZWQgdG8gc3RhciByaW5nIChleHBsYWlucyByZXRyb2dyYWRlISlcbiAgICAgIGNvbnN0IGR4ID0gbWFyc1ggLSBlYXJ0aFg7XG4gICAgICBjb25zdCBkeSA9IG1hcnNZIC0gZWFydGhZO1xuICAgICAgY29uc3QgbGVuID0gTWF0aC5oeXBvdChkeCwgZHkpIHx8IDE7XG4gICAgICBjb25zdCBza3lYID0gZWFydGhYICsgKGR4IC8gbGVuKSAqIFIgKiAxLjQ1O1xuICAgICAgY29uc3Qgc2t5WSA9IGVhcnRoWSArIChkeSAvIGxlbikgKiBSICogMS40NTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI0MCwgMjA3LCAxMzMsIDAuNTUpJztcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNSwgNV0pO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhlYXJ0aFgsIGVhcnRoWSk7XG4gICAgICBjdHgubGluZVRvKHNreVgsIHNreVkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgICAgLy8gU2hvdyBUeWNobydzIHNlbGVjdGVkIHN0YXItdGFibGUgOCcgZGlzY3JlcGFuY3kgbWFya2VyIG9uIHRoZSBvdXRlciBNYXJzIGNpcmNsZVxuICAgICAgY29uc3Qgb2JzID0gVFlDSE9fTUFSU19UQUJMRVtzdGF0ZS5zZWxlY3RlZFR5Y2hvUm93XSA/PyBUWUNIT19NQVJTX1RBQkxFWzJdO1xuICAgICAgY29uc3Qgb2JzUmFkID0gKG9icy5vYnNlcnZlZExvbkRlZyAqIE1hdGguUEkpIC8gMTgwO1xuICAgICAgY29uc3QgcHJlZFJhZCA9IChvYnMuY2lyY3VsYXJQcmVkRGVnICogTWF0aC5QSSkgLyAxODA7XG4gICAgICAvLyBFeGFnZ2VyYXRlIDgnIHZpc3VhbGx5IHNvIHN0dWRlbnRzIGNhbiBjbGVhcmx5IHNlZSB0aGUgbWlzbWF0Y2hcbiAgICAgIGNvbnN0IHZpc3VhbE9mZnNldCA9IChvYnMuZXJyb3JBcmNtaW4gLyA4LjQpICogMC4xNDtcbiAgICAgIGNvbnN0IHR4ID0gc3VuWCArIE1hdGguY29zKG9ic1JhZCkgKiBtYXJzUjtcbiAgICAgIGNvbnN0IHR5ID0gc3VuWSArIE1hdGguc2luKG9ic1JhZCkgKiBtYXJzUjtcbiAgICAgIGNvbnN0IHB4ID0gc3VuWCArIE1hdGguY29zKHByZWRSYWQgKyB2aXN1YWxPZmZzZXQpICogKG1hcnNSICogMC45Myk7XG4gICAgICBjb25zdCBweSA9IHN1blkgKyBNYXRoLnNpbihwcmVkUmFkICsgdmlzdWFsT2Zmc2V0KSAqIChtYXJzUiAqIDAuOTMpO1xuXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmNmI1Nyc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8odHgsIHR5KTtcbiAgICAgIGN0eC5saW5lVG8ocHgsIHB5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmY2YjU3JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmModHgsIHR5LCA1LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIGN0eC5mb250ID0gJzcwMCAxMS41cHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZkMmM4JztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dChgVHljaG8gJHtvYnMuZXJyb3JBcmNtaW4udG9GaXhlZCgxKX0nIGVycm9yYCwgdHgsIHR5IC0gMTEpO1xuXG4gICAgICB0aGlzLmRyYXdTdW4oc3VuWCwgc3VuWSwgTWF0aC5tYXgoMTUsIFIgKiAwLjExKSk7XG4gICAgICB0aGlzLmRyYXdQbGFuZXRCb2R5KGVhcnRoWCwgZWFydGhZLCBNYXRoLm1heCg4LCBSICogMC4wNiksICcjNGY5YmUwJywgJ0VhcnRoJywgLTEzKTtcbiAgICAgIHRoaXMuZHJhd1BsYW5ldEJvZHkobWFyc1gsIG1hcnNZLCBNYXRoLm1heCg4LCBSICogMC4wNiksICcjZGU2NzNjJywgJ01hcnMnLCAtMTMpO1xuICAgIH1cblxuICAgIC8vIFJlY29yZCBhbmQgZHJhdyBNYXJzIHRyYWlsXG4gICAgaWYgKHN0YXRlLnNob3dUcmFpbHMpIHtcbiAgICAgIGlmIChNYXRoLmFicyh0RGF5cyAtIHRoaXMubGFzdFRyYWlsVGltZSkgPiA0KSB7XG4gICAgICAgIHRoaXMubWFyc1RyYWlsLnB1c2goeyB4OiBtYXJzWCwgeTogbWFyc1kgfSk7XG4gICAgICAgIGlmICh0aGlzLm1hcnNUcmFpbC5sZW5ndGggPiAxNjApIHRoaXMubWFyc1RyYWlsLnNoaWZ0KCk7XG4gICAgICAgIHRoaXMubGFzdFRyYWlsVGltZSA9IHREYXlzO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMubWFyc1RyYWlsLmxlbmd0aCA+IDIpIHtcbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gc3RhdGUubW9kZWxNb2RlID09PSAncHRvbGVtYWljJyA/ICdyZ2JhKDI0NCwgMTUyLCA5MiwgMC43MiknIDogJ3JnYmEoMjQ0LCAxNTIsIDkyLCAwLjQ1KSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8odGhpcy5tYXJzVHJhaWxbMF0ueCwgdGhpcy5tYXJzVHJhaWxbMF0ueSk7XG4gICAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgdGhpcy5tYXJzVHJhaWwubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBjdHgubGluZVRvKHRoaXMubWFyc1RyYWlsW2ldLngsIHRoaXMubWFyc1RyYWlsW2ldLnkpO1xuICAgICAgICB9XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PSBDSEFQVEVSIElJOiBLRVBMRVInUyBFTExJUFNFUyAmIFReMiA9IGFeMyA9PT09PT09PT09PT09PT09PVxuICBwcml2YXRlIHJlbmRlckNoYXB0ZXJLZXBsZXIoXG4gICAgdnA6IHsgY3g6IG51bWJlcjsgY3k6IG51bWJlcjsgbWluRGltOiBudW1iZXIgfSxcbiAgICBzdGF0ZTogU2ltdWxhdGlvblN0YXRlLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCBzY2FsZVIgPSB2cC5taW5EaW0gKiAwLjM2O1xuICAgIGNvbnN0IGUgPSBzdGF0ZS5tYXJzRWNjZW50cmljaXR5O1xuICAgIC8vIFZpc3VhbGx5IGFtcGxpZnkgZWNjZW50cmljaXR5IHNsaWdodGx5ICgyLjh4KSBzbyBzdHVkZW50cyBjbGVhcmx5IHNlZSBjaXJjdWxhciB2cyBvdmFsIHNoYXBlXG4gICAgY29uc3QgZVZpcyA9IE1hdGgubWluKDAuNjgsIGUgKiAyLjkpO1xuICAgIGNvbnN0IGFQeCA9IHNjYWxlUiAqIDAuODU7XG4gICAgY29uc3QgYlB4ID0gYVB4ICogTWF0aC5zcXJ0KDEgLSBlVmlzICogZVZpcyk7XG4gICAgY29uc3QgY1B4ID0gYVB4ICogZVZpczsgLy8gZm9jdXMgb2Zmc2V0XG5cbiAgICAvLyBTdW4gc2l0cyBhdCByaWdodCBmb2N1cyBGMVxuICAgIGNvbnN0IGNlbnRlclggPSB2cC5jeCAtIGNQeCAqIDAuNTtcbiAgICBjb25zdCBjZW50ZXJZID0gdnAuY3k7XG4gICAgY29uc3Qgc3VuWCA9IGNlbnRlclggKyBjUHg7XG4gICAgY29uc3Qgc3VuWSA9IGNlbnRlclk7XG4gICAgY29uc3QgZjJYID0gY2VudGVyWCAtIGNQeDtcbiAgICBjb25zdCBmMlkgPSBjZW50ZXJZO1xuXG4gICAgdGhpcy5kcmF3Q29tcGFzc1dhdGVybWFyayhzdW5YLCBzdW5ZLCBzY2FsZVIgKiAwLjkyLCAwLCAwLjEpO1xuXG4gICAgLy8gUmVmZXJlbmNlIGRhc2hlZCBjaXJjbGUgY2VudGVyZWQgb24gU3VuIChvbGQgYnJva2VuIGNpcmN1bGFyIG1vZGVsKVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMTIyLCAxMDIsIDAuMzUpJztcbiAgICBjdHguc2V0TGluZURhc2goWzUsIDZdKTtcbiAgICBjdHgubGluZVdpZHRoID0gMS40O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHN1blgsIHN1blksIGFQeCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgLy8gQ3VzdG9tIEtlcGxlcidzIDNyZCBMYXcgcGxhbmV0IHJpbmcgKHNjYWxlZCBsb2dhcml0aG1pY2FsbHkgc28gMC40Li41LjIgQVUgZml0cyBjbGVhbmx5KVxuICAgIGNvbnN0IGN1c3RvbU5vcm0gPSAwLjI1ICsgKE1hdGgubG9nKHN0YXRlLmtlcGxlclNlbWlNYWpvckFVICsgMC41KSAvIE1hdGgubG9nKDUuNykpICogMC45MjtcbiAgICBjb25zdCBjdXN0b21SID0gc2NhbGVSICogY3VzdG9tTm9ybTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNTYsIDEyNCwgMjMyLCAwLjU1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICBjdHguc2V0TGluZURhc2goWzMsIDVdKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhzdW5YLCBzdW5ZLCBjdXN0b21SLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAvLyBDdXN0b20gcGxhbmV0IG1vdmluZyBhdCB0cnVlIEtlcGxlciBUID0gYV4oMy8yKSB5ZWFyc1xuICAgIGNvbnN0IHBlcmlvZFllYXJzID0gTWF0aC5wb3coc3RhdGUua2VwbGVyU2VtaU1ham9yQVUsIDEuNSk7XG4gICAgY29uc3QgY3VzdG9tQW5nbGUgPSAoc3RhdGUuc2ltVGltZURheXMgLyAocGVyaW9kWWVhcnMgKiAzNjUuMjUpKSAqIE1hdGguUEkgKiAyO1xuICAgIGNvbnN0IGN1c3RYID0gc3VuWCArIE1hdGguY29zKGN1c3RvbUFuZ2xlKSAqIGN1c3RvbVI7XG4gICAgY29uc3QgY3VzdFkgPSBzdW5ZICsgTWF0aC5zaW4oY3VzdG9tQW5nbGUpICogY3VzdG9tUjtcbiAgICB0aGlzLmRyYXdQbGFuZXRCb2R5KFxuICAgICAgY3VzdFgsXG4gICAgICBjdXN0WSxcbiAgICAgIDgsXG4gICAgICAnIzljN2NlOCcsXG4gICAgICBgVGVzdCBQbGFuZXQgKGE9JHtzdGF0ZS5rZXBsZXJTZW1pTWFqb3JBVS50b0ZpeGVkKDIpfSBBVSwgVD0ke3BlcmlvZFllYXJzLnRvRml4ZWQoMil9IHlyKWAsXG4gICAgICAtMTQsXG4gICAgKTtcblxuICAgIC8vIE1hcnMgZWxsaXB0aWNhbCBvcmJpdFxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZjBjZjg1JztcbiAgICBjdHgubGluZVdpZHRoID0gMi40O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZShjZW50ZXJYLCBjZW50ZXJZLCBhUHgsIGJQeCwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEVxdWFsIEFyZWFzIGluIEVxdWFsIFRpbWVzICgybmQgTGF3KSB3ZWRnZXNcbiAgICBpZiAoc3RhdGUuc2hvd0VxdWFsQXJlYXMpIHtcbiAgICAgIGNvbnN0IGRyYXdXZWRnZSA9IChzdGFydEU6IG51bWJlciwgZW5kRTogbnVtYmVyLCBmaWxsOiBzdHJpbmcpID0+IHtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGZpbGw7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyhzdW5YLCBzdW5ZKTtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSAxNjtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc3RlcHM7IGkrKykge1xuICAgICAgICAgIGNvbnN0IGFuZyA9IHN0YXJ0RSArICgoZW5kRSAtIHN0YXJ0RSkgKiBpKSAvIHN0ZXBzO1xuICAgICAgICAgIGN0eC5saW5lVG8oY2VudGVyWCArIE1hdGguY29zKGFuZykgKiBhUHgsIGNlbnRlclkgKyBNYXRoLnNpbihhbmcpICogYlB4KTtcbiAgICAgICAgfVxuICAgICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9O1xuICAgICAgLy8gUGVyaWhlbGlvbiAoZmFzdCwgd2lkZXIgYW5nbGUgbmVhciBTdW4pIHZzIEFwaGVsaW9uIChzbG93LCBuYXJyb3dlciBhbmdsZSBmYXIgZnJvbSBTdW4pXG4gICAgICBkcmF3V2VkZ2UoLTAuMzQsIDAuMzQsICdyZ2JhKDI0MCwgMjA3LCAxMzMsIDAuMjIpJyk7XG4gICAgICBkcmF3V2VkZ2UoTWF0aC5QSSAtIDAuMTksIE1hdGguUEkgKyAwLjE5LCAncmdiYSg5NSwgMTY0LCAyMzAsIDAuMjIpJyk7XG4gICAgfVxuXG4gICAgLy8gRm9jdXMgMiBtYXJrZXJcbiAgICBpZiAoZSA+IDAuMDEpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNDAsIDIwNywgMTMzLCAwLjcpJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoZjJYLCBmMlksIDMuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5mb250ID0gJzQwMCAxMXB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dCgnRW1wdHkgRm9jdXMgRlx1MjA4MicsIGYyWCwgZjJZICsgMTUpO1xuICAgIH1cblxuICAgIC8vIFR5Y2hvIEJyYWhlJ3MgNSBvYnNlcnZlZCBNYXJzIHBvaW50cyAobG9jYXRlZCBhdCB0cnVlIGUgPSAwLjA5MylcbiAgICBjb25zdCB0YXJnZXRFVmlzID0gMC4wOTMgKiAyLjk7XG4gICAgY29uc3QgdGFyZ2V0QiA9IGFQeCAqIE1hdGguc3FydCgxIC0gdGFyZ2V0RVZpcyAqIHRhcmdldEVWaXMpO1xuICAgIGNvbnN0IHRhcmdldEMgPSBhUHggKiB0YXJnZXRFVmlzO1xuICAgIGNvbnN0IHRhcmdldENlbnRlclggPSBzdW5YIC0gdGFyZ2V0QztcbiAgICBjb25zdCBtYXRjaGVkID0gTWF0aC5hYnMoZSAtIDAuMDkzKSA8PSAwLjAxMjtcblxuICAgIGNvbnN0IHNhbXBsZUFuZ2xlcyA9IFswLjQsIDEuMzUsIDIuNDUsIDMuOCwgNS4yXTtcbiAgICBmb3IgKGNvbnN0IGFuZyBvZiBzYW1wbGVBbmdsZXMpIHtcbiAgICAgIGNvbnN0IHR4ID0gdGFyZ2V0Q2VudGVyWCArIE1hdGguY29zKGFuZykgKiBhUHg7XG4gICAgICBjb25zdCB0eSA9IGNlbnRlclkgKyBNYXRoLnNpbihhbmcpICogdGFyZ2V0QjtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBtYXRjaGVkID8gJyM0YmUwOTYnIDogJyNmZjZiNTcnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyh0eCwgdHksIDUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzBiMTEyMic7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIFNvbHZlIEtlcGxlcidzIEVxdWF0aW9uIE0gPSBFIC0gZSpzaW4oRSkgZm9yIHJlYWxpc3RpYyB2YXJpYWJsZSBzcGVlZFxuICAgIGNvbnN0IG1lYW5Bbm9tID0gKChzdGF0ZS5zaW1UaW1lRGF5cyAvIDY4NykgKiBNYXRoLlBJICogMikgJSAoTWF0aC5QSSAqIDIpO1xuICAgIGxldCBFID0gbWVhbkFub207XG4gICAgZm9yIChsZXQgayA9IDA7IGsgPCA0OyBrKyspIHtcbiAgICAgIEUgPSBFIC0gKEUgLSBlVmlzICogTWF0aC5zaW4oRSkgLSBtZWFuQW5vbSkgLyAoMSAtIGVWaXMgKiBNYXRoLmNvcyhFKSk7XG4gICAgfVxuICAgIGNvbnN0IG1hcnNYID0gY2VudGVyWCArIE1hdGguY29zKEUpICogYVB4O1xuICAgIGNvbnN0IG1hcnNZID0gY2VudGVyWSArIE1hdGguc2luKEUpICogYlB4O1xuXG4gICAgdGhpcy5kcmF3U3VuKHN1blgsIHN1blksIE1hdGgubWF4KDE0LCBzY2FsZVIgKiAwLjExKSk7XG4gICAgdGhpcy5kcmF3UGxhbmV0Qm9keShtYXJzWCwgbWFyc1ksIDguNSwgJyNkZTY3M2MnLCBgTWFycyAoZT0ke2UudG9GaXhlZCgzKX0pYCwgLTE0KTtcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09IENIQVBURVIgSUlJOiBHQUxJTEVPJ1MgVEVMRVNDT1BFIChKVVBJVEVSKSA9PT09PT09PT09PT09PT09PVxuICBwcml2YXRlIHJlbmRlckNoYXB0ZXJKdXBpdGVyKFxuICAgIHZwOiB7IGN4OiBudW1iZXI7IGN5OiBudW1iZXI7IG1pbkRpbTogbnVtYmVyOyB4OiBudW1iZXI7IHk6IG51bWJlcjsgdzogbnVtYmVyOyBoOiBudW1iZXIgfSxcbiAgICBzdGF0ZTogU2ltdWxhdGlvblN0YXRlLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCBoYXNQbG90ID0gc3RhdGUucHJvZ3Jlc3MuanVwaXRlclNrZXRjaGVzLmxlbmd0aCA+IDA7XG4gICAgY29uc3QgZXllcGllY2VSID0gTWF0aC5taW4odnAudyAqIDAuMzksIHZwLmggKiAoaGFzUGxvdCA/IDAuMzIgOiAwLjM4KSk7XG4gICAgY29uc3QgZXllQ3ggPSB2cC5jeDtcbiAgICBjb25zdCBleWVDeSA9IGhhc1Bsb3QgPyB2cC55ICsgZXllcGllY2VSICsgNDggOiB2cC5jeSArIDE0O1xuXG4gICAgLy8gMS4gQnJhc3MgVGVsZXNjb3BlIEV5ZXBpZWNlIENpcmNsZVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoZXllQ3gsIGV5ZUN5LCBleWVwaWVjZVIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwNjBhMTYnO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmNsaXAoKTtcblxuICAgIC8vIFN1YnRsZSByZXRpY2xlIGNyb3NzaGFpcnNcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMDAsIDE1NSwgNjgsIDAuMjIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhleWVDeCAtIGV5ZXBpZWNlUiwgZXllQ3kpO1xuICAgIGN0eC5saW5lVG8oZXllQ3ggKyBleWVwaWVjZVIsIGV5ZUN5KTtcbiAgICBjdHgubW92ZVRvKGV5ZUN4LCBleWVDeSAtIGV5ZXBpZWNlUik7XG4gICAgY3R4LmxpbmVUbyhleWVDeCwgZXllQ3kgKyBleWVwaWVjZVIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGNvbnN0IGp1cGl0ZXJSID0gTWF0aC5tYXgoMTgsIGV5ZXBpZWNlUiAqIDAuMTQ1KTtcbiAgICBjb25zdCBtb29ucyA9IGNvbXB1dGVKdXBpdGVyTW9vbnMoc3RhdGUuanVwaXRlclRpbWVEYXlzKTtcbiAgICBjb25zdCBtYXhTcHJlYWQgPSBleWVwaWVjZVIgKiAwLjg2O1xuXG4gICAgLy8gRHJhdyBtb29ucyBiZWhpbmQgSnVwaXRlciBmaXJzdFxuICAgIGZvciAoY29uc3QgbSBvZiBtb29ucykge1xuICAgICAgaWYgKCFtLnpCZWhpbmQpIGNvbnRpbnVlO1xuICAgICAgaWYgKG0uZWNsaXBzZWQpIGNvbnRpbnVlOyAvLyBoaWRkZW4gaW4gSnVwaXRlcidzIHNoYWRvdyFcbiAgICAgIGNvbnN0IG14ID0gZXllQ3ggKyBtLnhOb3JtICogbWF4U3ByZWFkO1xuICAgICAgY29uc3QgbXkgPSBleWVDeSAtIDI7XG4gICAgICB0aGlzLmRyYXdNb29uRG90KG14LCBteSwgbS5yYWRpdXNQeCwgbS5jb2xvciwgbS5uYW1lKTtcbiAgICB9XG5cbiAgICAvLyBEcmF3IEp1cGl0ZXIgZ2xvYmVcbiAgICBpZiAodGhpcy5qdXBpdGVyU3ByaXRlLmNvbXBsZXRlICYmIHRoaXMuanVwaXRlclNwcml0ZS5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMuanVwaXRlclNwcml0ZSwgZXllQ3ggLSBqdXBpdGVyUiwgZXllQ3kgLSBqdXBpdGVyUiwganVwaXRlclIgKiAyLCBqdXBpdGVyUiAqIDIpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmRyYXdQbGFuZXRCb2R5KGV5ZUN4LCBleWVDeSwganVwaXRlclIsICcjZDhhMjZhJywgJycpO1xuICAgIH1cblxuICAgIC8vIERyYXcgbW9vbnMgaW4gZnJvbnQgb2YgSnVwaXRlclxuICAgIGZvciAoY29uc3QgbSBvZiBtb29ucykge1xuICAgICAgaWYgKG0uekJlaGluZCkgY29udGludWU7XG4gICAgICBjb25zdCBteCA9IGV5ZUN4ICsgbS54Tm9ybSAqIG1heFNwcmVhZDtcbiAgICAgIGNvbnN0IG15ID0gZXllQ3kgKyAyO1xuICAgICAgdGhpcy5kcmF3TW9vbkRvdChteCwgbXksIG0ucmFkaXVzUHgsIG0uY29sb3IsIG0ubmFtZSk7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgYW55IG1vb24gaXMgY3VycmVudGx5IGVjbGlwc2VkXG4gICAgY29uc3QgZWNsaXBzZWRNb29uID0gbW9vbnMuZmluZCgobSkgPT4gbS5lY2xpcHNlZCk7XG4gICAgaWYgKGVjbGlwc2VkTW9vbikge1xuICAgICAgY29uc3QgYmFkZ2VZID0gZXllQ3kgLSBleWVwaWVjZVIgKiAwLjYyO1xuICAgICAgY29uc3QgbXNnID0gYFx1MjYwNSAke2VjbGlwc2VkTW9vbi5uYW1lLnRvVXBwZXJDYXNlKCl9IElOIEVDTElQU0UhYDtcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxMi41cHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY29uc3QgdHcgPSBjdHgubWVhc3VyZVRleHQobXNnKS53aWR0aDtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyMCwgMjgsIDQ5LCAwLjg4KSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgucm91bmRSZWN0KGV5ZUN4IC0gdHcgKiAwLjUgLSAxMCwgYmFkZ2VZIC0gMTMsIHR3ICsgMjAsIDIwLCAxMCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmMGNmODUnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmQxNjYnO1xuICAgICAgY3R4LmZpbGxUZXh0KG1zZywgZXllQ3gsIGJhZGdlWSArIDEpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gT3JuYXRlIEJyYXNzIEJlemVsIFJpbmcgYXJvdW5kIGV5ZXBpZWNlXG4gICAgY29uc3QgYmV6ZWxHcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KGV5ZUN4IC0gZXllcGllY2VSLCBleWVDeSAtIGV5ZXBpZWNlUiwgZXllQ3ggKyBleWVwaWVjZVIsIGV5ZUN5ICsgZXllcGllY2VSKTtcbiAgICBiZXplbEdyYWQuYWRkQ29sb3JTdG9wKDAsICcjZjNkNjhmJyk7XG4gICAgYmV6ZWxHcmFkLmFkZENvbG9yU3RvcCgwLjUsICcjOWQ2ZTIyJyk7XG4gICAgYmV6ZWxHcmFkLmFkZENvbG9yU3RvcCgxLCAnI2U2YmU2YycpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGJlemVsR3JhZDtcbiAgICBjdHgubGluZVdpZHRoID0gODtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhleWVDeCwgZXllQ3ksIGV5ZXBpZWNlUiArIDMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzNjMjYwOCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoZXllQ3gsIGV5ZUN5LCBleWVwaWVjZVIgKyA3LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gRXllcGllY2UgY2FwdGlvblxuICAgIGN0eC5mb250ID0gJzcwMCAxM3B4IFNwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2YwY2Y4NSc7XG4gICAgY3R4LmZpbGxUZXh0KFxuICAgICAgYDIwXHUwMEQ3IEJyYXNzIFJlZnJhY3RvciBFeWVwaWVjZSBcdTIwMjIgTmlnaHQgJHtNYXRoLmZsb29yKHN0YXRlLmp1cGl0ZXJUaW1lRGF5cykgKyAxfSAoJHsoc3RhdGUuanVwaXRlclRpbWVEYXlzICUgMSAqIDI0KS50b0ZpeGVkKDApLnBhZFN0YXJ0KDIsICcwJyl9OjAwaClgLFxuICAgICAgZXllQ3gsXG4gICAgICBleWVDeSArIGV5ZXBpZWNlUiArIDIyLFxuICAgICk7XG5cbiAgICAvLyAyLiBMaXZlIE9yYml0YWwgU2luZS1XYXZlIFBsb3Qgb2YgTG9nZ2VkIFNrZXRjaGVzIChiZWxvdyBleWVwaWVjZSlcbiAgICBpZiAoaGFzUGxvdCkge1xuICAgICAgY29uc3QgcGxvdFcgPSBNYXRoLm1pbih2cC53IC0gMzYsIDQ0MCk7XG4gICAgICBjb25zdCBwbG90SCA9IE1hdGgubWF4KDY2LCBNYXRoLm1pbigxMDgsIHZwLnkgKyB2cC5oIC0gKGV5ZUN5ICsgZXllcGllY2VSICsgMzQpKSk7XG4gICAgICBpZiAocGxvdEggPj0gNTYpIHtcbiAgICAgICAgY29uc3QgcHggPSBleWVDeCAtIHBsb3RXICogMC41O1xuICAgICAgICBjb25zdCBweSA9IGV5ZUN5ICsgZXllcGllY2VSICsgMzA7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNDMsIDIyOCwgMTk1LCAwLjkyKSc7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjYzg5YjQ0JztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgucm91bmRSZWN0KHB4LCBweSwgcGxvdFcsIHBsb3RILCA4KTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgIC8vIENlbnRlciBKdXBpdGVyIHZlcnRpY2FsIGF4aXNcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQzLCA0MSwgMzQsIDAuNDUpJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyhleWVDeCwgcHkgKyAyMCk7XG4gICAgICAgIGN0eC5saW5lVG8oZXllQ3gsIHB5ICsgcGxvdEggLSA4KTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgIGN0eC5mb250ID0gJzcwMCAxMS41cHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyMzYTI2MTInO1xuICAgICAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgICAgICBjdHguZmlsbFRleHQoJ1Bsb3R0ZWQgTW9vbiBPcmJpdHMgKFdlc3QgXHUyMTkwIEp1cGl0ZXIgXHUyMTkyIEVhc3QpJywgcHggKyAxMCwgcHkgKyAxNCk7XG5cbiAgICAgICAgY29uc3Qgc2tldGNoZXMgPSBzdGF0ZS5wcm9ncmVzcy5qdXBpdGVyU2tldGNoZXMuc2xpY2UoLTYpO1xuICAgICAgICBjb25zdCByb3dTdGVwID0gKHBsb3RIIC0gMjgpIC8gTWF0aC5tYXgoMSwgc2tldGNoZXMubGVuZ3RoKTtcbiAgICAgICAgc2tldGNoZXMuZm9yRWFjaCgoc2ssIGlkeCkgPT4ge1xuICAgICAgICAgIGNvbnN0IHJ5ID0gcHkgKyAyNCArIGlkeCAqIHJvd1N0ZXAgKyByb3dTdGVwICogMC40O1xuICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzZlNTIzNSc7XG4gICAgICAgICAgY3R4LmZvbnQgPSAnNDAwIDEwcHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgICAgICAgIGN0eC5maWxsVGV4dChgTiR7c2submlnaHR9YCwgcHggKyA4LCByeSArIDMpO1xuICAgICAgICAgIGZvciAoY29uc3QgcCBvZiBzay5wb3NpdGlvbnMpIHtcbiAgICAgICAgICAgIGlmIChwLmVjbGlwc2VkKSBjb250aW51ZTtcbiAgICAgICAgICAgIGNvbnN0IGRvdFggPSBleWVDeCArIHAueE5vcm0gKiAocGxvdFcgKiAwLjM2KTtcbiAgICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSBwLmNvbG9yO1xuICAgICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgICAgY3R4LmFyYyhkb3RYLCByeSwgMy4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMyNDE2MDcnO1xuICAgICAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDAuODtcbiAgICAgICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd01vb25Eb3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIHI6IG51bWJlciwgY29sb3I6IHN0cmluZywgbGFiZWw6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGN0eC5maWxsU3R5bGUgPSBjb2xvcjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyh4LCB5LCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZjVlNGJjJztcbiAgICBjdHguZmlsbFRleHQobGFiZWxbMF0sIHgsIHkgKyByICsgMTMpO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT0gQ0hBUFRFUiBJVjogUEhBU0VTIE9GIFZFTlVTID09PT09PT09PT09PT09PT09XG4gIHByaXZhdGUgcmVuZGVyQ2hhcHRlclZlbnVzKFxuICAgIHZwOiB7IGN4OiBudW1iZXI7IGN5OiBudW1iZXI7IG1pbkRpbTogbnVtYmVyOyB4OiBudW1iZXI7IHk6IG51bWJlcjsgdzogbnVtYmVyOyBoOiBudW1iZXIgfSxcbiAgICBzdGF0ZTogU2ltdWxhdGlvblN0YXRlLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCBvYnMgPSBjb21wdXRlVmVudXNPYnNlcnZhdGlvbihzdGF0ZS52ZW51c09yYml0RGF5cywgc3RhdGUudmVudXNNb2RlbE1vZGUpO1xuICAgIGNvbnN0IHdpZGUgPSB2cC53ID49IHZwLmggKiAxLjE1O1xuXG4gICAgY29uc3Qgb3JiaXRDeCA9IHdpZGUgPyB2cC54ICsgdnAudyAqIDAuMzQgOiB2cC5jeDtcbiAgICBjb25zdCBvcmJpdEN5ID0gd2lkZSA/IHZwLmN5IDogdnAueSArIHZwLmggKiAwLjM0O1xuICAgIGNvbnN0IG9yYml0UiA9IHdpZGUgPyBNYXRoLm1pbih2cC53ICogMC4yNSwgdnAuaCAqIDAuMzYpIDogTWF0aC5taW4odnAudyAqIDAuMzQsIHZwLmggKiAwLjI0KTtcblxuICAgIGNvbnN0IGV5ZUN4ID0gd2lkZSA/IHZwLnggKyB2cC53ICogMC43NCA6IHZwLmN4O1xuICAgIGNvbnN0IGV5ZUN5ID0gd2lkZSA/IHZwLmN5IDogdnAueSArIHZwLmggKiAwLjc0O1xuICAgIGNvbnN0IGV5ZVIgPSB3aWRlID8gTWF0aC5taW4odnAudyAqIDAuMTksIHZwLmggKiAwLjMwKSA6IE1hdGgubWluKHZwLncgKiAwLjI2LCB2cC5oICogMC4yMCk7XG5cbiAgICAvLyAxLiBPcmJpdGFsIEdlb21ldHJ5IERpYWdyYW1cbiAgICBjb25zdCBtYXBYID0gKHU6IG51bWJlcikgPT4gb3JiaXRDeCArIHUgKiBvcmJpdFI7XG4gICAgY29uc3QgbWFwWSA9ICh2OiBudW1iZXIpID0+IG9yYml0Q3kgKyB2ICogb3JiaXRSO1xuXG4gICAgaWYgKHN0YXRlLnZlbnVzTW9kZWxNb2RlID09PSAnaGVsaW9jZW50cmljJykge1xuICAgICAgLy8gU3VuIGF0IGNlbnRlciwgRWFydGggb24gbGVmdCwgVmVudXMgaW5uZXIgb3JiaXRcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDk1LCAxNjQsIDIzMCwgMC4zOCknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMob3JiaXRDeCwgb3JiaXRDeSwgb3JiaXRSLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI0MCwgMjA3LCAxMzMsIDAuNTUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjg7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKG9yYml0Q3gsIG9yYml0Q3ksIG9yYml0UiAqIDAuNzIzLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFB0b2xlbWFpYzogRWFydGggYXQgY2VudGVyLCBTdW4gb24gcmlnaHQsIFZlbnVzIGVwaWN5Y2xlIHRyYXBwZWQgYmV0d2VlbiB0aGVtXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNDAsIDIwNywgMTMzLCAwLjMpJztcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgNV0pO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhvcmJpdEN4LCBvcmJpdEN5LCBvcmJpdFIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIzMiwgMjAxLCAxMjUsIDAuNzIpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjg7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKG1hcFgoMC41NiksIG1hcFkoMCksIG9yYml0UiAqIDAuMjYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICBjb25zdCBzeCA9IG1hcFgob2JzLnN1blgpO1xuICAgIGNvbnN0IHN5ID0gbWFwWShvYnMuc3VuWSk7XG4gICAgY29uc3QgZXggPSBtYXBYKG9icy5lYXJ0aFgpO1xuICAgIGNvbnN0IGV5ID0gbWFwWShvYnMuZWFydGhZKTtcbiAgICBjb25zdCB2eCA9IG1hcFgob2JzLnZlbnVzWCk7XG4gICAgY29uc3QgdnkgPSBtYXBZKG9icy52ZW51c1kpO1xuXG4gICAgLy8gU2lnaHRsaW5lIEVhcnRoIC0+IFZlbnVzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTMwLCAyMDAsIDI1NSwgMC41NSknO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgNF0pO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oZXgsIGV5KTtcbiAgICBjdHgubGluZVRvKHZ4LCB2eSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICB0aGlzLmRyYXdTdW4oc3gsIHN5LCBNYXRoLm1heCgxMiwgb3JiaXRSICogMC4xNCkpO1xuICAgIHRoaXMuZHJhd1BsYW5ldEJvZHkoZXgsIGV5LCBNYXRoLm1heCg4LCBvcmJpdFIgKiAwLjA5NSksICcjNGY5YmUwJywgJ0VhcnRoJywgMjApO1xuICAgIHRoaXMuZHJhd1BsYW5ldEJvZHkodngsIHZ5LCBNYXRoLm1heCg3LCBvcmJpdFIgKiAwLjA4NSksICcjZjBkNzk3JywgJ1ZlbnVzJywgLTEzKTtcblxuICAgIC8vIDIuIE1hZ25pZmllZCBCcmFzcyBUZWxlc2NvcGUgRXllcGllY2Ugc2hvd2luZyBWZW51cyBQaGFzZSArIEFwcGFyZW50IFNpemVcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGV5ZUN4LCBleWVDeSwgZXllUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzA2MGExNic7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguY2xpcCgpO1xuXG4gICAgY29uc3QgdmVudXNEaXNjUiA9IE1hdGgubWF4KDE0LCBleWVSICogMC42NiAqIG9icy5hcHBhcmVudFNjYWxlKTtcbiAgICB0aGlzLmRyYXdWZW51c1BoYXNlRGlzYyhleWVDeCwgZXllQ3ksIHZlbnVzRGlzY1IsIG9icy5pbGx1bWluYXRlZEZyYWN0aW9uLCBvYnMud2F4aW5nKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gQnJhc3MgZXllcGllY2UgcmluZ1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZDRhMzQ4JztcbiAgICBjdHgubGluZVdpZHRoID0gNztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhleWVDeCwgZXllQ3ksIGV5ZVIgKyAyLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LmZvbnQgPSAnNzAwIDEzcHggU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZjVkZmFhJztcbiAgICBjdHguZmlsbFRleHQoYCR7b2JzLnBoYXNlTGFiZWx9ICgke01hdGgucm91bmQob2JzLmlsbHVtaW5hdGVkRnJhY3Rpb24gKiAxMDApfSUgbGl0KWAsIGV5ZUN4LCBleWVDeSArIGV5ZVIgKyAyMSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdWZW51c1BoYXNlRGlzYyhcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcjogbnVtYmVyLFxuICAgIGlsbHVtOiBudW1iZXIsXG4gICAgd2F4aW5nOiBib29sZWFuLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICAvLyBVbmxpdCBkYXJrIHNwaGVyZVxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzFiMjAzMCc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIExpdCBwb3J0aW9uIHVzaW5nIHRlcm1pbmF0b3IgZWxsaXBzZVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmNsaXAoKTtcblxuICAgIGNvbnN0IGxpdENvbG9yID0gJyNmN2U1YjUnO1xuICAgIGNvbnN0IGRpciA9IHdheGluZyA/IDEgOiAtMTtcbiAgICAvLyBEcmF3IGxpdCBoYWxmLWNpcmNsZSBvbiB0aGUgc3VubGl0IHNpZGVcbiAgICBjdHguZmlsbFN0eWxlID0gbGl0Q29sb3I7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCByLCAtTWF0aC5QSSAqIDAuNSwgTWF0aC5QSSAqIDAuNSwgIXdheGluZyk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBUZXJtaW5hdG9yIGVsbGlwc2Ugd2lkdGggPSB8MippbGx1bSAtIDF8ICogclxuICAgIGNvbnN0IHRlcm1XID0gTWF0aC5hYnMoMiAqIGlsbHVtIC0gMSkgKiByO1xuICAgIGN0eC5maWxsU3R5bGUgPSBpbGx1bSA+PSAwLjUgPyBsaXRDb2xvciA6ICcjMWIyMDMwJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmVsbGlwc2UoY3gsIGN5LCBNYXRoLm1heCgwLjUsIHRlcm1XKSwgciwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBTb2Z0IGVkZ2Ugc2hhZGluZ1xuICAgIGNvbnN0IHNoYWRlID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4ICsgZGlyICogciAqIDAuMjUsIGN5IC0gciAqIDAuMiwgciAqIDAuMiwgY3gsIGN5LCByKTtcbiAgICBzaGFkZS5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyNTIsIDIzNiwgMC4yMiknKTtcbiAgICBzaGFkZS5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMTAsIDEyLCAyMiwgMC4zNSknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gc2hhZGU7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjQwLCAyMDcsIDEzMywgMC40NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgQ0hBUFRFUl9PUkRFUixcbiAgQ0hBUFRFUlMsXG4gIENPTkNFUFRfV0laQVJEUyxcbiAgR0xPU1NBUllfRU5UUklFUyxcbiAgS0VQTEVSX1BSRVNFVFMsXG4gIFRVVE9SSUFMX1NURVBTLFxuICBUWUNIT19NQVJTX1RBQkxFLFxuICBWRU5VU19QSEFTRVMsXG59IGZyb20gJy4uL2RhdGEvY3VycmljdWx1bSc7XG5pbXBvcnQgeyBjb21wdXRlSnVwaXRlck1vb25zLCBjb21wdXRlVmVudXNPYnNlcnZhdGlvbiB9IGZyb20gJy4uL3JlbmRlcmVyL09yYml0YWxDYW52YXMnO1xuaW1wb3J0IHR5cGUgeyBDaGFwdGVySWQsIE9yYml0TW9kZWxNb2RlLCBTaW11bGF0aW9uU3RhdGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVUlBY3Rpb25zIHtcbiAgb25TdGFydE5ldygpOiB2b2lkO1xuICBvbkNvbnRpbnVlU2F2ZWQoKTogdm9pZDtcbiAgb25TZWxlY3RDaGFwdGVyKGNoOiBDaGFwdGVySWQpOiB2b2lkO1xuICBvblRvZ2dsZVBsYXkoKTogdm9pZDtcbiAgb25DeWNsZVNwZWVkKCk6IHZvaWQ7XG4gIG9uU3RlcFRpbWUoKTogdm9pZDtcbiAgb25Ub2dnbGVNdXRlKCk6IHZvaWQ7XG4gIG9uU2V0TW9kZWxNb2RlKG1vZGU6IE9yYml0TW9kZWxNb2RlKTogdm9pZDtcbiAgb25TZWxlY3RUeWNob1JvdyhpZHg6IG51bWJlcik6IHZvaWQ7XG4gIG9uTG9nVHljaG9FcnJvcigpOiB2b2lkO1xuICBvblNldE1hcnNFY2NlbnRyaWNpdHkoZTogbnVtYmVyKTogdm9pZDtcbiAgb25Ub2dnbGVFcXVhbEFyZWFzKCk6IHZvaWQ7XG4gIG9uU2V0S2VwbGVyU2VtaU1ham9yKGFBVTogbnVtYmVyKTogdm9pZDtcbiAgb25Mb2dLZXBsZXJQcm9vZigpOiB2b2lkO1xuICBvblNrZXRjaEp1cGl0ZXJOaWdodCgpOiB2b2lkO1xuICBvbkxvZ0p1cGl0ZXJFY2xpcHNlKCk6IHZvaWQ7XG4gIG9uU2V0VmVudXNNb2RlbE1vZGUobW9kZTogT3JiaXRNb2RlbE1vZGUpOiB2b2lkO1xuICBvbkxvZ1ZlbnVzUGhhc2UoKTogdm9pZDtcbiAgb25GaW5pc2hUdXRvcmlhbCgpOiB2b2lkO1xuICBvbk9wZW5XaXphcmQoY2g6IENoYXB0ZXJJZCk6IHZvaWQ7XG4gIG9uUmVzdGFydFJ1bigpOiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgVUlDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBhY3Rpb25zOiBVSUFjdGlvbnM7XG4gIHByaXZhdGUgbG9nYm9va1Zpc2libGUgPSB0cnVlO1xuICBwcml2YXRlIHR1dG9yaWFsU3RlcCA9IDA7XG4gIHByaXZhdGUgdHV0b3JpYWxBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVyID0gMDtcblxuICAvLyBDYWNoZWQgZWxlbWVudHNcbiAgcHJpdmF0ZSB0b3BCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9wLWJhcicpITtcbiAgcHJpdmF0ZSB3b3Jrc3BhY2VTaGVsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3b3Jrc3BhY2Utc2hlbGwnKSE7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgYnRuQ29udGludWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbnRpbnVlLWdhbWUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBjaGFwdGVyVGFic0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NoYXB0ZXItdGFicycpITtcbiAgcHJpdmF0ZSB0b29sa2l0QmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9vbGtpdC1iYWRnZScpITtcbiAgcHJpdmF0ZSBzY29yZUJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Njb3JlLWJhZGdlJykhO1xuICBwcml2YXRlIHNreUJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdza3ktYmFubmVyJykhO1xuICBwcml2YXRlIGxvZ2Jvb2tQYW5lbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsb2dib29rLXBhbmVsJykhO1xuICBwcml2YXRlIGxvZ2Jvb2tUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsb2dib29rLXRpdGxlJykhO1xuICBwcml2YXRlIGxvZ2Jvb2tTdWJ0aXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsb2dib29rLXN1YnRpdGxlJykhO1xuICBwcml2YXRlIGxvZ2Jvb2tDb250ZW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xvZ2Jvb2stY29udGVudCcpITtcbiAgcHJpdmF0ZSBidG5QbGF5UGF1c2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBsYXktcGF1c2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TcGVlZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3BlZWQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TdGVwRndkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGVwLWZ3ZCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRpbWVSZWFkb3V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpbWUtcmVhZG91dCcpITtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVG9nZ2xlTG9nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10b2dnbGUtbG9nJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0dXRvcmlhbENvYWNoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLWNvYWNoJykhO1xuICBwcml2YXRlIGNvYWNoU3RlcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb2FjaC1zdGVwJykhO1xuICBwcml2YXRlIGNvYWNoVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29hY2gtdGl0bGUnKSE7XG4gIHByaXZhdGUgY29hY2hCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvYWNoLWJvZHknKSE7XG4gIHByaXZhdGUgY29hY2hIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvYWNoLWhpbnQnKSE7XG4gIHByaXZhdGUgYnRuTmV4dFR1dG9yaWFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LXR1dG9yaWFsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB3aXphcmRNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aXphcmQtbW9kYWwnKSE7XG4gIHByaXZhdGUgd2l6YXJkVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2l6YXJkLXRpdGxlJykhO1xuICBwcml2YXRlIHdpemFyZEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2l6YXJkLWJvZHknKSE7XG5cbiAgcHJpdmF0ZSBnbG9zc2FyeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LW1vZGFsJykhO1xuICBwcml2YXRlIGdsb3NzYXJ5Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1ib2R5JykhO1xuXG4gIHByaXZhdGUgdmljdG9yeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3RvcnktbW9kYWwnKSE7XG4gIHByaXZhdGUgdmljdG9yeUJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1ib2R5JykhO1xuXG4gIHByaXZhdGUgdG9hc3RCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9hc3QtYmFubmVyJykhO1xuXG4gIHByaXZhdGUgY3VycmVudENoYXB0ZXJSZW5kZXJlZDogQ2hhcHRlcklkIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoYWN0aW9uczogVUlBY3Rpb25zKSB7XG4gICAgdGhpcy5hY3Rpb25zID0gYWN0aW9ucztcbiAgICB0aGlzLmJpbmRTdGF0aWNFdmVudHMoKTtcbiAgICB0aGlzLnBvcHVsYXRlR2xvc3NhcnkoKTtcbiAgfVxuXG4gIHB1YmxpYyBpc0xvZ2Jvb2tWaXNpYmxlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmxvZ2Jvb2tWaXNpYmxlO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kU3RhdGljRXZlbnRzKCk6IHZvaWQge1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtZ2FtZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWN0aW9ucy5vblN0YXJ0TmV3KCkpO1xuICAgIHRoaXMuYnRuQ29udGludWUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFjdGlvbnMub25Db250aW51ZVNhdmVkKCkpO1xuXG4gICAgdGhpcy5idG5QbGF5UGF1c2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFjdGlvbnMub25Ub2dnbGVQbGF5KCkpO1xuICAgIHRoaXMuYnRuU3BlZWQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFjdGlvbnMub25DeWNsZVNwZWVkKCkpO1xuICAgIHRoaXMuYnRuU3RlcEZ3ZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWN0aW9ucy5vblN0ZXBUaW1lKCkpO1xuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWN0aW9ucy5vblRvZ2dsZU11dGUoKSk7XG5cbiAgICB0aGlzLmJ0blRvZ2dsZUxvZy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMubG9nYm9va1Zpc2libGUgPSAhdGhpcy5sb2dib29rVmlzaWJsZTtcbiAgICAgIHRoaXMubG9nYm9va1BhbmVsLmNsYXNzTGlzdC50b2dnbGUoJ2NvbGxhcHNlZCcsICF0aGlzLmxvZ2Jvb2tWaXNpYmxlKTtcbiAgICAgIHRoaXMuYnRuVG9nZ2xlTG9nLnRleHRDb250ZW50ID0gdGhpcy5sb2dib29rVmlzaWJsZSA/ICdIaWRlIExvZycgOiAnTG9nYm9vayc7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbmNlcHQtaGVscCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmN1cnJlbnRDaGFwdGVyUmVuZGVyZWQpIHtcbiAgICAgICAgdGhpcy5hY3Rpb25zLm9uT3BlbldpemFyZCh0aGlzLmN1cnJlbnRDaGFwdGVyUmVuZGVyZWQpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gVHV0b3JpYWwgbmF2aWdhdGlvblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2tpcC10dXRvcmlhbCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGlkZVR1dG9yaWFsKCk7XG4gICAgICB0aGlzLmFjdGlvbnMub25GaW5pc2hUdXRvcmlhbCgpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuTmV4dFR1dG9yaWFsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwIDwgVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSkge1xuICAgICAgICB0aGlzLnR1dG9yaWFsU3RlcCsrO1xuICAgICAgICB0aGlzLnJlbmRlclR1dG9yaWFsU3RlcCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5oaWRlVHV0b3JpYWwoKTtcbiAgICAgICAgdGhpcy5hY3Rpb25zLm9uRmluaXNoVHV0b3JpYWwoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIE1vZGFscyBjbG9zZVxuICAgIGNvbnN0IGNsb3NlV2l6YXJkID0gKCkgPT4gdGhpcy53aXphcmRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi13aXphcmQtY2xvc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBjbG9zZVdpemFyZCk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi13aXphcmQtb2snKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBjbG9zZVdpemFyZCk7XG5cbiAgICBjb25zdCBvcGVuR2xvc3NhcnkgPSAoKSA9PiB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnb3BlbicpO1xuICAgIGNvbnN0IGNsb3NlR2xvc3NhcnkgPSAoKSA9PiB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnb3BlbicpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnknKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBvcGVuR2xvc3NhcnkpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnktY2xvc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBjbG9zZUdsb3NzYXJ5KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5LW9rJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgY2xvc2VHbG9zc2FyeSk7XG5cbiAgICBjb25zdCBjbG9zZVZpY3RvcnkgPSAoKSA9PiB0aGlzLnZpY3RvcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12aWN0b3J5LWNsb3NlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgY2xvc2VWaWN0b3J5KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNhbmRib3gtY29udGludWUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBjbG9zZVZpY3RvcnkpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdGFydC1zaW0nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjbG9zZVZpY3RvcnkoKTtcbiAgICAgIHRoaXMuYWN0aW9ucy5vblJlc3RhcnRSdW4oKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcG9wdWxhdGVHbG9zc2FyeSgpOiB2b2lkIHtcbiAgICB0aGlzLmdsb3NzYXJ5Qm9keS5pbm5lckhUTUwgPSBHTE9TU0FSWV9FTlRSSUVTLm1hcChcbiAgICAgIChnKSA9PiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1pdGVtXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LXRlcm1cIj4ke2cudGVybX08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktZGVmXCI+JHtnLmRlZn08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgLFxuICAgICkuam9pbignJyk7XG4gIH1cblxuICBwdWJsaWMgc2V0SGFzU2F2ZWRKb3VybmFsKGhhc1NhdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bkNvbnRpbnVlLnN0eWxlLmRpc3BsYXkgPSBoYXNTYXZlID8gJ2lubGluZS1mbGV4JyA6ICdub25lJztcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZEljb24obXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gIH1cblxuICBwdWJsaWMgc2hvd1RpdGxlKHNob3c6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhc2hvdyk7XG4gICAgdGhpcy50b3BCYXIuc3R5bGUuZGlzcGxheSA9IHNob3cgPyAnbm9uZScgOiAnZmxleCc7XG4gICAgdGhpcy53b3Jrc3BhY2VTaGVsbC5zdHlsZS5kaXNwbGF5ID0gc2hvdyA/ICdub25lJyA6ICdmbGV4JztcbiAgfVxuXG4gIHB1YmxpYyBzdGFydFR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gdHJ1ZTtcbiAgICB0aGlzLnR1dG9yaWFsQ29hY2guY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIHRoaXMucmVuZGVyVHV0b3JpYWxTdGVwKCk7XG4gIH1cblxuICBwdWJsaWMgaGlkZVR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMudHV0b3JpYWxBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnR1dG9yaWFsQ29hY2guY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUdXRvcmlhbFN0ZXAoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3RoaXMudHV0b3JpYWxTdGVwXTtcbiAgICB0aGlzLmNvYWNoU3RlcC50ZXh0Q29udGVudCA9IGBJbnRlcmFjdGl2ZSBHdWlkZSBcdTIwMjIgU3RlcCAke3RoaXMudHV0b3JpYWxTdGVwICsgMX0gb2YgJHtUVVRPUklBTF9TVEVQUy5sZW5ndGh9YDtcbiAgICB0aGlzLmNvYWNoVGl0bGUudGV4dENvbnRlbnQgPSBzdGVwLnRpdGxlO1xuICAgIHRoaXMuY29hY2hCb2R5LnRleHRDb250ZW50ID0gc3RlcC5ib2R5O1xuICAgIHRoaXMuY29hY2hIaW50LnRleHRDb250ZW50ID0gc3RlcC5oaW50O1xuICAgIHRoaXMuYnRuTmV4dFR1dG9yaWFsLnRleHRDb250ZW50ID1cbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID09PSBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxID8gJ1N0YXJ0IE9ic2VydmluZyBcdTI3MTMnIDogJ05leHQgXHUyMTkyJztcbiAgfVxuXG4gIHB1YmxpYyBzaG93Q29uY2VwdFdpemFyZChjaGFwdGVyOiBDaGFwdGVySWQpOiB2b2lkIHtcbiAgICBjb25zdCB3aXogPSBDT05DRVBUX1dJWkFSRFNbY2hhcHRlcl07XG4gICAgdGhpcy53aXphcmRUaXRsZS50ZXh0Q29udGVudCA9IHdpei50aXRsZTtcbiAgICB0aGlzLndpemFyZEJvZHkuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInBsYWluLXdvcmRzLWJveFwiPlxuICAgICAgICA8c3Ryb25nPkluIFBsYWluIFdvcmRzPC9zdHJvbmc+XG4gICAgICAgICR7d2l6LnBsYWluV29yZHN9XG4gICAgICA8L2Rpdj5cbiAgICAgIDx1bCBzdHlsZT1cIm1hcmdpbjowO3BhZGRpbmctbGVmdDoxOHB4O2Rpc3BsYXk6ZmxleDtmbGV4LWRpcmVjdGlvbjpjb2x1bW47Z2FwOjhweDtcIj5cbiAgICAgICAgJHt3aXouYnVsbGV0cy5tYXAoKGIpID0+IGA8bGk+JHtifTwvbGk+YCkuam9pbignJyl9XG4gICAgICA8L3VsPlxuICAgICAgPGRpdiBjbGFzcz1cInJlYWwtd29ybGQtYm94XCI+JHt3aXoucmVhbFdvcmxkfTwvZGl2PlxuICAgIGA7XG4gICAgdGhpcy53aXphcmRNb2RhbC5jbGFzc0xpc3QuYWRkKCdvcGVuJyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1ZpY3RvcnlNb2RhbChzY29yZTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy52aWN0b3J5Qm9keS5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwicGxhaW4td29yZHMtYm94XCI+XG4gICAgICAgIDxzdHJvbmc+Um95YWwgQWNhZGVteSBvZiBBc3Ryb25vbXkgXHUyMDE0IFByb29mIEFjY2VwdGVkITwvc3Ryb25nPlxuICAgICAgICBZb3Ugb3ZlcnR1cm5lZCAxLDQwMCB5ZWFycyBvZiBnZW9jZW50cmlzbSB1c2luZyByZWFsIGhpc3RvcmljYWwgd29ya2Zsb3dzOiBUeWNobyBCcmFoZVx1MjAxOXMgcHJlY2lzaW9uIHN0YXIgdGFibGVzLCBLZXBsZXJcdTIwMTlzIGVsbGlwdGljYWwgbGF3IChUXHUwMEIyID0gYVx1MDBCMyksIEdhbGlsZW9cdTIwMTlzIG5pZ2h0bHkgSnVwaXRlciBtb29uIHNrZXRjaGVzLCBhbmQgdGhlIGZ1bGwgcGhhc2VzIG9mIFZlbnVzIVxuICAgICAgPC9kaXY+XG4gICAgICA8cCBzdHlsZT1cIm1hcmdpbjowO1wiPlxuICAgICAgICA8c3Ryb25nPkZpbmFsIERpc2NvdmVyeSBTY29yZTo8L3N0cm9uZz4gXHUyNjA1ICR7c2NvcmV9IC8gMTAwMDxici8+XG4gICAgICAgIEFsbCBmb3VyIG9ic2VydmF0b3J5IGluc3RydW1lbnRzIGFyZSBub3cgdW5sb2NrZWQgaW4gPHN0cm9uZz5GcmVlIFNhbmRib3ggTW9kZTwvc3Ryb25nPiBzbyB5b3UgY2FuIGNvbnRpbnVlIGV4cGVyaW1lbnRpbmcgd2l0aCBvcmJpdHMsIGVjbGlwc2VzLCBhbmQgcGxhbmV0YXJ5IHBoYXNlcyBhbnl0aW1lLlxuICAgICAgPC9wPlxuICAgICAgPGRpdiBjbGFzcz1cInJlYWwtd29ybGQtYm94XCI+XG4gICAgICAgIDxzdHJvbmc+U2NpZW50aWZpYyBMZWdhY3k6PC9zdHJvbmc+IEV2ZXJ5IG1vZGVybiBzcGFjZSBtaXNzaW9uXHUyMDE0ZnJvbSBNYXJzIHJvdmVycyB0byBleG9wbGFuZXQgdGVsZXNjb3Blc1x1MjAxNHN0aWxsIHJlc3RzIG9uIHRoZSBtYXRoZW1hdGljYWwgYW5kIG9ic2VydmF0aW9uYWwgbWV0aG9kcyB5b3UganVzdCBwcmFjdGljZWQuXG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICAgIHRoaXMudmljdG9yeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ29wZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93VG9hc3QobWVzc2FnZTogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy50b2FzdEJhbm5lci50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy50b2FzdEJhbm5lci5jbGFzc0xpc3QuYWRkKCdzaG93Jyk7XG4gICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZXIpO1xuICAgIHRoaXMudG9hc3RUaW1lciA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMudG9hc3RCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnc2hvdycpO1xuICAgIH0sIDMyMDApO1xuICB9XG5cbiAgcHVibGljIHN5bmNBbGwoc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IG1ldGEgPSBDSEFQVEVSU1tzdGF0ZS5jaGFwdGVyXTtcbiAgICB0aGlzLnRvb2xraXRCYWRnZS50ZXh0Q29udGVudCA9IGBUb29sa2l0OiAke21ldGEudG9vbGtpdH1gO1xuICAgIHRoaXMuc2NvcmVCYWRnZS50ZXh0Q29udGVudCA9IGBcdTI2MDUgJHtzdGF0ZS5zY29yZX1gO1xuICAgIHRoaXMuc2t5QmFubmVyLmlubmVySFRNTCA9IG1ldGEuYmFubmVyVGV4dDtcbiAgICB0aGlzLmxvZ2Jvb2tUaXRsZS50ZXh0Q29udGVudCA9IG1ldGEudGl0bGU7XG4gICAgdGhpcy5sb2dib29rU3VidGl0bGUudGV4dENvbnRlbnQgPSBtZXRhLnN1YnRpdGxlO1xuXG4gICAgLy8gQ2hhcHRlciB0YWJzXG4gICAgdGhpcy5jaGFwdGVyVGFic0VsLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgY2hJZCBvZiBDSEFQVEVSX09SREVSKSB7XG4gICAgICBjb25zdCBjaCA9IENIQVBURVJTW2NoSWRdO1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSBzdGF0ZS51bmxvY2tlZENoYXB0ZXJzLmluY2x1ZGVzKGNoSWQpO1xuICAgICAgY29uc3QgY29tcGxldGVkID0gc3RhdGUuY29tcGxldGVkQ2hhcHRlcnMuaW5jbHVkZXMoY2hJZCk7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gYGNoYXB0ZXItdGFiJHtzdGF0ZS5jaGFwdGVyID09PSBjaElkID8gJyBhY3RpdmUnIDogJyd9JHtjb21wbGV0ZWQgPyAnIGNvbXBsZXRlZCcgOiAnJ31gO1xuICAgICAgYnRuLmRpc2FibGVkID0gIXVubG9ja2VkO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gYCR7Y29tcGxldGVkID8gJ1x1MjcxMyAnIDogdW5sb2NrZWQgPyAnJyA6ICdcdUQ4M0RcdUREMTIgJ30ke2NoLnNob3J0TGFiZWx9YDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWN0aW9ucy5vblNlbGVjdENoYXB0ZXIoY2hJZCkpO1xuICAgICAgdGhpcy5jaGFwdGVyVGFic0VsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuXG4gICAgLy8gVGltZSBjb250cm9sc1xuICAgIHRoaXMuYnRuUGxheVBhdXNlLnRleHRDb250ZW50ID0gc3RhdGUucGF1c2VkID8gJ1x1MjVCNiBQbGF5JyA6ICdcdTIzRjggUGF1c2UnO1xuICAgIHRoaXMuYnRuU3BlZWQudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5zcGVlZE11bHRpcGxpZXJ9XHUwMEQ3YDtcbiAgICBpZiAoc3RhdGUuY2hhcHRlciA9PT0gJ2p1cGl0ZXInKSB7XG4gICAgICB0aGlzLmJ0blN0ZXBGd2Quc3R5bGUuZGlzcGxheSA9ICdpbmxpbmUtZmxleCc7XG4gICAgICB0aGlzLmJ0blN0ZXBGd2QudGV4dENvbnRlbnQgPSAnKzEgTmlnaHQnO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUuY2hhcHRlciA9PT0gJ3ZlbnVzJykge1xuICAgICAgdGhpcy5idG5TdGVwRndkLnN0eWxlLmRpc3BsYXkgPSAnaW5saW5lLWZsZXgnO1xuICAgICAgdGhpcy5idG5TdGVwRndkLnRleHRDb250ZW50ID0gJys0NSBEYXlzJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idG5TdGVwRndkLnN0eWxlLmRpc3BsYXkgPSAnbm9uZSc7XG4gICAgfVxuXG4gICAgdGhpcy5jdXJyZW50Q2hhcHRlclJlbmRlcmVkID0gc3RhdGUuY2hhcHRlcjtcbiAgICB0aGlzLnJlbmRlckNoYXB0ZXJMb2dib29rKHN0YXRlKTtcbiAgICB0aGlzLnVwZGF0ZUxpdmVSZWFkb3V0cyhzdGF0ZSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlTGl2ZVJlYWRvdXRzKHN0YXRlOiBTaW11bGF0aW9uU3RhdGUpOiB2b2lkIHtcbiAgICBpZiAoc3RhdGUuY2hhcHRlciA9PT0gJ2p1cGl0ZXInKSB7XG4gICAgICBjb25zdCBuaWdodCA9IE1hdGguZmxvb3Ioc3RhdGUuanVwaXRlclRpbWVEYXlzKSArIDE7XG4gICAgICBjb25zdCBociA9IE1hdGguZmxvb3IoKHN0YXRlLmp1cGl0ZXJUaW1lRGF5cyAlIDEpICogMjQpO1xuICAgICAgdGhpcy50aW1lUmVhZG91dC50ZXh0Q29udGVudCA9IGBOaWdodCAke25pZ2h0fSBcdTIwMjIgJHtTdHJpbmcoaHIpLnBhZFN0YXJ0KDIsICcwJyl9OjAwaGA7XG5cbiAgICAgIGNvbnN0IGVjbGlwc2VCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxvZy1lY2xpcHNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQgfCBudWxsO1xuICAgICAgY29uc3Qgc3RhdHVzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnanVwaXRlci1saXZlLXN0YXR1cycpO1xuICAgICAgY29uc3QgbW9vbnMgPSBjb21wdXRlSnVwaXRlck1vb25zKHN0YXRlLmp1cGl0ZXJUaW1lRGF5cyk7XG4gICAgICBjb25zdCBlY2xpcHNlZCA9IG1vb25zLmZpbmQoKG0pID0+IG0uZWNsaXBzZWQpO1xuICAgICAgaWYgKHN0YXR1c0VsKSB7XG4gICAgICAgIHN0YXR1c0VsLnRleHRDb250ZW50ID0gZWNsaXBzZWRcbiAgICAgICAgICA/IGBcdTI2MDUgJHtlY2xpcHNlZC5uYW1lfSBpcyBlY2xpcHNlZCBpbnNpZGUgSnVwaXRlclx1MjAxOXMgc2hhZG93IHJpZ2h0IG5vdyFgXG4gICAgICAgICAgOiAnV2F0Y2ggSW8gKHllbGxvdykgcGFzcyBiZWhpbmQgSnVwaXRlciBldmVyeSB+MS44IG5pZ2h0cyB0byBjYXRjaCBhbiBlY2xpcHNlLic7XG4gICAgICB9XG4gICAgICBpZiAoZWNsaXBzZUJ0biAmJiAhc3RhdGUucHJvZ3Jlc3MubG9nZ2VkSnVwaXRlckVjbGlwc2UpIHtcbiAgICAgICAgZWNsaXBzZUJ0bi5kaXNhYmxlZCA9ICFlY2xpcHNlZDtcbiAgICAgICAgZWNsaXBzZUJ0bi50ZXh0Q29udGVudCA9IGVjbGlwc2VkXG4gICAgICAgICAgPyBgTG9nICR7ZWNsaXBzZWQubmFtZX0gRWNsaXBzZSFgXG4gICAgICAgICAgOiAnV2FpdGluZyBmb3IgRWNsaXBzZS4uLic7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5jaGFwdGVyID09PSAndmVudXMnKSB7XG4gICAgICB0aGlzLnRpbWVSZWFkb3V0LnRleHRDb250ZW50ID0gYERheSAke01hdGguZmxvb3Ioc3RhdGUudmVudXNPcmJpdERheXMpfWA7XG4gICAgICBjb25zdCBvYnMgPSBjb21wdXRlVmVudXNPYnNlcnZhdGlvbihzdGF0ZS52ZW51c09yYml0RGF5cywgc3RhdGUudmVudXNNb2RlbE1vZGUpO1xuICAgICAgY29uc3QgdmVudXNTdGF0dXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmVudXMtbGl2ZS1zdGF0dXMnKTtcbiAgICAgIGNvbnN0IGxvZ0J0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbG9nLXZlbnVzLXBoYXNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQgfCBudWxsO1xuICAgICAgaWYgKHZlbnVzU3RhdHVzKSB7XG4gICAgICAgIHZlbnVzU3RhdHVzLnRleHRDb250ZW50ID0gYEN1cnJlbnQgVmlldzogJHtvYnMucGhhc2VMYWJlbH0gKCR7TWF0aC5yb3VuZChvYnMuaWxsdW1pbmF0ZWRGcmFjdGlvbiAqIDEwMCl9JSBsaXQpYDtcbiAgICAgIH1cbiAgICAgIGlmIChsb2dCdG4pIHtcbiAgICAgICAgY29uc3QgYWxyZWFkeSA9IHN0YXRlLnByb2dyZXNzLmxvZ2dlZFZlbnVzUGhhc2VzLmluY2x1ZGVzKG9icy5waGFzZUlkKTtcbiAgICAgICAgaWYgKHN0YXRlLnZlbnVzTW9kZWxNb2RlID09PSAncHRvbGVtYWljJykge1xuICAgICAgICAgIGxvZ0J0bi50ZXh0Q29udGVudCA9ICdTd2l0Y2ggdG8gSGVsaW9jZW50cmljIHRvIExvZyBGdWxsIEN5Y2xlJztcbiAgICAgICAgICBsb2dCdG4uZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGxvZ0J0bi5kaXNhYmxlZCA9IGFscmVhZHk7XG4gICAgICAgICAgbG9nQnRuLnRleHRDb250ZW50ID0gYWxyZWFkeSA/IGAke29icy5waGFzZUxhYmVsfSBMb2dnZWQgXHUyNzEzYCA6IGBMb2cgXCIke29icy5waGFzZUxhYmVsfVwiYDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRpbWVSZWFkb3V0LnRleHRDb250ZW50ID0gYFllYXIgJHsoc3RhdGUuc2ltVGltZURheXMgLyAzNjUuMjUpLnRvRml4ZWQoMil9YDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNoYXB0ZXJMb2dib29rKHN0YXRlOiBTaW11bGF0aW9uU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBjID0gdGhpcy5sb2dib29rQ29udGVudDtcbiAgICBjLmlubmVySFRNTCA9ICcnO1xuXG4gICAgaWYgKHN0YXRlLmNoYXB0ZXIgPT09ICdlcGljeWNsZXMnKSB7XG4gICAgICB0aGlzLnJlbmRlckVwaWN5Y2xlc1BhbmVsKGMsIHN0YXRlKTtcbiAgICB9IGVsc2UgaWYgKHN0YXRlLmNoYXB0ZXIgPT09ICdrZXBsZXInKSB7XG4gICAgICB0aGlzLnJlbmRlcktlcGxlclBhbmVsKGMsIHN0YXRlKTtcbiAgICB9IGVsc2UgaWYgKHN0YXRlLmNoYXB0ZXIgPT09ICdqdXBpdGVyJykge1xuICAgICAgdGhpcy5yZW5kZXJKdXBpdGVyUGFuZWwoYywgc3RhdGUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnJlbmRlclZlbnVzUGFuZWwoYywgc3RhdGUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRXBpY3ljbGVzUGFuZWwoY29udGFpbmVyOiBIVE1MRWxlbWVudCwgc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IHAgPSBzdGF0ZS5wcm9ncmVzcztcbiAgICBjb250YWluZXIuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImZvbGlvLWNhcmRcIj5cbiAgICAgICAgPGgzPkNvc21pYyBNb2RlbCBTd2l0Y2g8L2gzPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidG9nZ2xlLWdyb3VwXCI+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInRvZ2dsZS1waWxsICR7c3RhdGUubW9kZWxNb2RlID09PSAncHRvbGVtYWljJyA/ICdhY3RpdmUnIDogJyd9XCIgaWQ9XCJidG4tbW9kZS1wdG9sZW15XCIgdHlwZT1cImJ1dHRvblwiPkVhcnRoLUNlbnRlcmVkPGJyLz48c21hbGw+UHRvbGVteSBFcGljeWNsZXM8L3NtYWxsPjwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJ0b2dnbGUtcGlsbCAke3N0YXRlLm1vZGVsTW9kZSA9PT0gJ2hlbGlvY2VudHJpYycgPyAnYWN0aXZlJyA6ICcnfVwiIGlkPVwiYnRuLW1vZGUtaGVsaW9cIiB0eXBlPVwiYnV0dG9uXCI+U3VuLUNlbnRlcmVkPGJyLz48c21hbGw+Q29wZXJuaWN1cyBDaXJjbGVzPC9zbWFsbD48L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJicmFzcy1idG4gJHtwLmxvZ2dlZFR5Y2hvRXJyb3IgPyAnc3VjY2VzcycgOiAnJ31cIiBpZD1cImJ0bi1sb2ctdHljaG9cIiB0eXBlPVwiYnV0dG9uXCIgJHtcbiAgICAgICAgICBwLmxvZ2dlZFR5Y2hvRXJyb3IgPyAnZGlzYWJsZWQnIDogJydcbiAgICAgICAgfT5cbiAgICAgICAgICAke3AubG9nZ2VkVHljaG9FcnJvciA/ICdcdTI3MTMgOFxcJyBEaXNjcmVwYW5jeSBMb2dnZWQnIDogXCJMb2cgVHljaG8ncyA4JyBEaXNjcmVwYW5jeVwifVxuICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgPHA+JHtcbiAgICAgICAgICBzdGF0ZS5tb2RlbE1vZGUgPT09ICdwdG9sZW1haWMnXG4gICAgICAgICAgICA/ICdNYXJzIHJpZGVzIGEgc3Bpbm5pbmcgZXBpY3ljbGUgd2hlZWwgdG8gZm9yY2UgcmV0cm9ncmFkZSBsb29wcyBhcm91bmQgRWFydGguJ1xuICAgICAgICAgICAgOiAnUmV0cm9ncmFkZSBoYXBwZW5zIG5hdHVyYWxseSBhcyBFYXJ0aCBvdmVydGFrZXMgTWFyc1x1MjAxNHlldCBUeWNob1x1MjAxOXMgdGFibGUgc2hvd3MgYW4gOFxcJyBjaXJjdWxhciBlcnJvciEnXG4gICAgICAgIH08L3A+XG4gICAgICA8L2Rpdj5cblxuICAgICAgPGRpdiBjbGFzcz1cImZvbGlvLWNhcmRcIj5cbiAgICAgICAgPGgzPkNoYXB0ZXIgSSBPYmplY3RpdmVzPC9oMz5cbiAgICAgICAgPHVsIGNsYXNzPVwib2JqZWN0aXZlLWxpc3RcIj5cbiAgICAgICAgICA8bGkgY2xhc3M9XCJvYmplY3RpdmUtaXRlbSAke3AuY29tcGFyZWRNb2RlbHMgPyAnZG9uZScgOiAnJ31cIj5cbiAgICAgICAgICAgIDxzcGFuPiR7cC5jb21wYXJlZE1vZGVscyA/ICdcdTI2MTEnIDogJ1x1MjYxMCd9PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4+Q29tcGFyZSBQdG9sZW1haWMgdnMuIEhlbGlvY2VudHJpYyBtb2RlbHMuPC9zcGFuPlxuICAgICAgICAgIDwvbGk+XG4gICAgICAgICAgPGxpIGNsYXNzPVwib2JqZWN0aXZlLWl0ZW0gJHtwLmxvZ2dlZFR5Y2hvRXJyb3IgPyAnZG9uZScgOiAnJ31cIj5cbiAgICAgICAgICAgIDxzcGFuPiR7cC5sb2dnZWRUeWNob0Vycm9yID8gJ1x1MjYxMScgOiAnXHUyNjEwJ308L3NwYW4+XG4gICAgICAgICAgICA8c3Bhbj5Mb2cgVHljaG8gQnJhaGVcdTIwMTlzIDgtYXJjbWludXRlIGNpcmN1bGFyIGVycm9yLjwvc3Bhbj5cbiAgICAgICAgICA8L2xpPlxuICAgICAgICA8L3VsPlxuICAgICAgPC9kaXY+XG5cbiAgICAgIDxkaXYgY2xhc3M9XCJmb2xpby1jYXJkXCI+XG4gICAgICAgIDxoMz5UeWNobyBCcmFoZVx1MjAxOXMgTWFycyBTdGFyIFRhYmxlPC9oMz5cbiAgICAgICAgPHRhYmxlIGNsYXNzPVwic3Rhci10YWJsZVwiPlxuICAgICAgICAgIDx0aGVhZD5cbiAgICAgICAgICAgIDx0cj48dGg+RGF0ZTwvdGg+PHRoPk9ic2VydmVkPC90aD48dGg+Q2lyY2xlPC90aD48dGg+RXJyb3I8L3RoPjwvdHI+XG4gICAgICAgICAgPC90aGVhZD5cbiAgICAgICAgICA8dGJvZHk+XG4gICAgICAgICAgICAke1RZQ0hPX01BUlNfVEFCTEUubWFwKFxuICAgICAgICAgICAgICAocm93LCBpKSA9PiBgXG4gICAgICAgICAgICAgIDx0ciBkYXRhLXJvdz1cIiR7aX1cIiBjbGFzcz1cIiR7cm93LmVycm9yQXJjbWluID49IDcgPyAnZXJyb3Itcm93JyA6ICcnfVwiIHN0eWxlPVwiY3Vyc29yOnBvaW50ZXI7JHtcbiAgICAgICAgICAgICAgICBzdGF0ZS5zZWxlY3RlZFR5Y2hvUm93ID09PSBpID8gJ2JhY2tncm91bmQ6cmdiYSgyMDAsMTU1LDY4LDAuMjgpOycgOiAnJ1xuICAgICAgICAgICAgICB9XCI+XG4gICAgICAgICAgICAgICAgPHRkPiR7cm93LmRhdGV9PC90ZD5cbiAgICAgICAgICAgICAgICA8dGQ+JHtyb3cub2JzZXJ2ZWRMb25EZWcudG9GaXhlZCgxKX1cdTAwQjA8L3RkPlxuICAgICAgICAgICAgICAgIDx0ZD4ke3Jvdy5jaXJjdWxhclByZWREZWcudG9GaXhlZCgxKX1cdTAwQjA8L3RkPlxuICAgICAgICAgICAgICAgIDx0ZCBjbGFzcz1cImVyci12YWxcIj4ke3Jvdy5lcnJvckFyY21pbi50b0ZpeGVkKDEpfSc8L3RkPlxuICAgICAgICAgICAgICA8L3RyPmAsXG4gICAgICAgICAgICApLmpvaW4oJycpfVxuICAgICAgICAgIDwvdGJvZHk+XG4gICAgICAgIDwvdGFibGU+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgY29udGFpbmVyLnF1ZXJ5U2VsZWN0b3IoJyNidG4tbW9kZS1wdG9sZW15Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hY3Rpb25zLm9uU2V0TW9kZWxNb2RlKCdwdG9sZW1haWMnKSk7XG4gICAgY29udGFpbmVyLnF1ZXJ5U2VsZWN0b3IoJyNidG4tbW9kZS1oZWxpbycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWN0aW9ucy5vblNldE1vZGVsTW9kZSgnaGVsaW9jZW50cmljJykpO1xuICAgIGNvbnRhaW5lci5xdWVyeVNlbGVjdG9yQWxsKCd0cltkYXRhLXJvd10nKS5mb3JFYWNoKCh0cikgPT4ge1xuICAgICAgdHIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGlkeCA9IE51bWJlcih0ci5nZXRBdHRyaWJ1dGUoJ2RhdGEtcm93JykpO1xuICAgICAgICB0aGlzLmFjdGlvbnMub25TZWxlY3RUeWNob1JvdyhpZHgpO1xuICAgICAgfSk7XG4gICAgfSk7XG4gICAgY29udGFpbmVyLnF1ZXJ5U2VsZWN0b3IoJyNidG4tbG9nLXR5Y2hvJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hY3Rpb25zLm9uTG9nVHljaG9FcnJvcigpKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyS2VwbGVyUGFuZWwoY29udGFpbmVyOiBIVE1MRWxlbWVudCwgc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IHAgPSBzdGF0ZS5wcm9ncmVzcztcbiAgICBjb25zdCBlID0gc3RhdGUubWFyc0VjY2VudHJpY2l0eTtcbiAgICBjb25zdCBlcnJBcmNtaW4gPSBNYXRoLmFicyhlIC0gMC4wOTMpICogOTAuMztcbiAgICBjb25zdCBlbGxpcHNlTWF0Y2hlZCA9IE1hdGguYWJzKGUgLSAwLjA5MykgPD0gMC4wMTI7XG5cbiAgICBjb25zdCBhID0gc3RhdGUua2VwbGVyU2VtaU1ham9yQVU7XG4gICAgY29uc3QgVCA9IE1hdGgucG93KGEsIDEuNSk7XG4gICAgY29uc3QgYUN1YmVkID0gYSAqIGEgKiBhO1xuICAgIGNvbnN0IHRTcXVhcmVkID0gVCAqIFQ7XG4gICAgY29uc3QgbXlzdGVyeVNvbHZlZCA9IE1hdGguYWJzKGEgLSA0LjApIDw9IDAuMTU7XG5cbiAgICBjb250YWluZXIuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImZvbGlvLWNhcmRcIj5cbiAgICAgICAgPGgzPkNoYXB0ZXIgSUkgT2JqZWN0aXZlczwvaDM+XG4gICAgICAgIDx1bCBjbGFzcz1cIm9iamVjdGl2ZS1saXN0XCI+XG4gICAgICAgICAgPGxpIGNsYXNzPVwib2JqZWN0aXZlLWl0ZW0gJHtwLm1hdGNoZWRNYXJzRWxsaXBzZSA/ICdkb25lJyA6ICcnfVwiPlxuICAgICAgICAgICAgPHNwYW4+JHtwLm1hdGNoZWRNYXJzRWxsaXBzZSA/ICdcdTI2MTEnIDogJ1x1MjYxMCd9PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4+U3RyZXRjaCBNYXJzXHUyMDE5cyBlY2NlbnRyaWNpdHkgKGUgXHUyMjQ4IDAuMDkzKSB1bnRpbCBUeWNob1x1MjAxOXMgNSBwaW5zIHR1cm4gZ3JlZW4gKDAnIGVycm9yKS48L3NwYW4+XG4gICAgICAgICAgPC9saT5cbiAgICAgICAgICA8bGkgY2xhc3M9XCJvYmplY3RpdmUtaXRlbSAke3Auc29sdmVkS2VwbGVyTGF3ID8gJ2RvbmUnIDogJyd9XCI+XG4gICAgICAgICAgICA8c3Bhbj4ke3Auc29sdmVkS2VwbGVyTGF3ID8gJ1x1MjYxMScgOiAnXHUyNjEwJ308L3NwYW4+XG4gICAgICAgICAgICA8c3Bhbj5Vc2UgVFx1MDBCMiA9IGFcdTAwQjMgdG8gZmluZCB0aGUgZGlzdGFuY2UgKGEpIG9mIGEgcGxhbmV0IHdpdGggYW4gOC4wLXllYXIgb3JiaXQgKGEgPSA0LjAgQVUpLjwvc3Bhbj5cbiAgICAgICAgICA8L2xpPlxuICAgICAgICA8L3VsPlxuICAgICAgPC9kaXY+XG5cbiAgICAgIDxkaXYgY2xhc3M9XCJmb2xpby1jYXJkXCI+XG4gICAgICAgIDxoMz4xLiBNYXJzIEVsbGlwdGljYWwgT3JiaXQgRml0PC9oMz5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1yb3dcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLWxhYmVsXCI+XG4gICAgICAgICAgICA8c3Bhbj5FY2NlbnRyaWNpdHkgKGUpPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtb25vXCIgaWQ9XCJlY2MtdmFsXCI+JHtlLnRvRml4ZWQoMyl9IFx1MjAyMiBFcnI6ICR7ZXJyQXJjbWluLnRvRml4ZWQoMSl9Jzwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8aW5wdXQgdHlwZT1cInJhbmdlXCIgY2xhc3M9XCJicmFzcy1zbGlkZXJcIiBpZD1cInNsaWRlci1lY2NcIiBtaW49XCIwXCIgbWF4PVwiMC4yMlwiIHN0ZXA9XCIwLjAwM1wiIHZhbHVlPVwiJHtlfVwiIC8+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnJhc3MtYnRuIHNlY29uZGFyeSBzbWFsbFwiIGlkPVwiYnRuLWVxdWFsLWFyZWFzXCIgdHlwZT1cImJ1dHRvblwiPlxuICAgICAgICAgICR7c3RhdGUuc2hvd0VxdWFsQXJlYXMgPyAnXHUyNzEzIEVxdWFsLUFyZWEgU3dlZXBzIFNob3duJyA6ICdTaG93IEVxdWFsLUFyZWEgU3dlZXBzICgybmQgTGF3KSd9XG4gICAgICAgIDwvYnV0dG9uPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZmVlZGJhY2stbm90ZSAke2VsbGlwc2VNYXRjaGVkID8gJ2dvb2QnIDogJyd9XCI+XG4gICAgICAgICAgJHtcbiAgICAgICAgICAgIGVsbGlwc2VNYXRjaGVkXG4gICAgICAgICAgICAgID8gJ1BlcmZlY3QgZWxsaXB0aWNhbCBmaXQhIFdpdGggZSBcdTIyNDggMC4wOTMsIFR5Y2hvIEJyYWhlXHUyMDE5cyA4LWFyY21pbnV0ZSBlcnJvciBkaXNhcHBlYXJzIGNvbXBsZXRlbHkuJ1xuICAgICAgICAgICAgICA6ICdTbGlkZSBlY2NlbnRyaWNpdHkgYXdheSBmcm9tIDAuMDAwIChjaXJjbGUpIHVudGlsIE1hcnNcdTIwMTlzIGdvbGQgb3ZhbCBwYXNzZXMgdGhyb3VnaCBhbGwgNSByZWQgcGlucy4nXG4gICAgICAgICAgfVxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuXG4gICAgICA8ZGl2IGNsYXNzPVwiZm9saW8tY2FyZFwiPlxuICAgICAgICA8aDM+Mi4gS2VwbGVyXHUyMDE5cyBUaGlyZCBMYXcgKFRcdTAwQjIgPSBhXHUwMEIzKTwvaDM+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZXItcm93XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1sYWJlbFwiPlxuICAgICAgICAgICAgPHNwYW4+RGlzdGFuY2UgZnJvbSBTdW4gKGEpPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtb25vXCIgaWQ9XCJhdS12YWxcIj4ke2EudG9GaXhlZCgyKX0gQVU8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGlucHV0IHR5cGU9XCJyYW5nZVwiIGNsYXNzPVwiYnJhc3Mtc2xpZGVyXCIgaWQ9XCJzbGlkZXItYXVcIiBtaW49XCIwLjRcIiBtYXg9XCI1LjJcIiBzdGVwPVwiMC4wNVwiIHZhbHVlPVwiJHthfVwiIC8+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibGF3LXJlYWRvdXQtZ3JpZFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJsYXctYm94XCI+PHNwYW4gY2xhc3M9XCJsYmxcIj5QZXJpb2QgKFQpPC9zcGFuPjxzcGFuIGNsYXNzPVwidmFsXCI+JHtULnRvRml4ZWQoMil9IHlyPC9zcGFuPjwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJsYXctYm94XCI+PHNwYW4gY2xhc3M9XCJsYmxcIj5UXHUwMEIyID0gYVx1MDBCMzwvc3Bhbj48c3BhbiBjbGFzcz1cInZhbFwiPiR7dFNxdWFyZWQudG9GaXhlZCgxKX0gPSAke2FDdWJlZC50b0ZpeGVkKDEpfTwvc3Bhbj48L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgc3R5bGU9XCJkaXNwbGF5OmZsZXg7ZmxleC13cmFwOndyYXA7Z2FwOjVweDtcIj5cbiAgICAgICAgICAke0tFUExFUl9QUkVTRVRTLnNsaWNlKDAsIDQpXG4gICAgICAgICAgICAubWFwKFxuICAgICAgICAgICAgICAocHIpID0+XG4gICAgICAgICAgICAgICAgYDxidXR0b24gY2xhc3M9XCJicmFzcy1idG4gc2Vjb25kYXJ5IHNtYWxsXCIgZGF0YS1wcmVzZXQtYXU9XCIke3ByLmFBVX1cIiB0eXBlPVwiYnV0dG9uXCI+JHtwci5uYW1lfTwvYnV0dG9uPmAsXG4gICAgICAgICAgICApXG4gICAgICAgICAgICAuam9pbignJyl9XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnJhc3MtYnRuICR7cC5zb2x2ZWRLZXBsZXJMYXcgPyAnc3VjY2VzcycgOiAnJ31cIiBpZD1cImJ0bi1sb2cta2VwbGVyXCIgdHlwZT1cImJ1dHRvblwiICR7XG4gICAgICAgICAgcC5zb2x2ZWRLZXBsZXJMYXcgfHwgIW15c3RlcnlTb2x2ZWQgPyAnZGlzYWJsZWQnIDogJydcbiAgICAgICAgfT5cbiAgICAgICAgICAke1xuICAgICAgICAgICAgcC5zb2x2ZWRLZXBsZXJMYXdcbiAgICAgICAgICAgICAgPyAnXHUyNzEzIFRcdTAwQjIgPSBhXHUwMEIzIFByb29mIExvZ2dlZCdcbiAgICAgICAgICAgICAgOiBteXN0ZXJ5U29sdmVkXG4gICAgICAgICAgICAgICAgPyAnTG9nIFByb29mOiA0LjBcdTAwQjMgPSA4LjBcdTAwQjIgPSA2NCEnXG4gICAgICAgICAgICAgICAgOiAnVHVuZSBTbGlkZXIgdG8gVCA9IDguMDAgeXIgKGEgPSA0LjAwIEFVKSdcbiAgICAgICAgICB9XG4gICAgICAgIDwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIGNvbnN0IGVjY1NsaWRlciA9IGNvbnRhaW5lci5xdWVyeVNlbGVjdG9yKCcjc2xpZGVyLWVjYycpIGFzIEhUTUxJbnB1dEVsZW1lbnQgfCBudWxsO1xuICAgIGVjY1NsaWRlcj8uYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB0aGlzLmFjdGlvbnMub25TZXRNYXJzRWNjZW50cmljaXR5KHBhcnNlRmxvYXQoZWNjU2xpZGVyLnZhbHVlKSkpO1xuICAgIGNvbnRhaW5lci5xdWVyeVNlbGVjdG9yKCcjYnRuLWVxdWFsLWFyZWFzJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hY3Rpb25zLm9uVG9nZ2xlRXF1YWxBcmVhcygpKTtcblxuICAgIGNvbnN0IGF1U2xpZGVyID0gY29udGFpbmVyLnF1ZXJ5U2VsZWN0b3IoJyNzbGlkZXItYXUnKSBhcyBIVE1MSW5wdXRFbGVtZW50IHwgbnVsbDtcbiAgICBhdVNsaWRlcj8uYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB0aGlzLmFjdGlvbnMub25TZXRLZXBsZXJTZW1pTWFqb3IocGFyc2VGbG9hdChhdVNsaWRlci52YWx1ZSkpKTtcbiAgICBjb250YWluZXIucXVlcnlTZWxlY3RvckFsbCgnYnV0dG9uW2RhdGEtcHJlc2V0LWF1XScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCB2YWwgPSBwYXJzZUZsb2F0KGJ0bi5nZXRBdHRyaWJ1dGUoJ2RhdGEtcHJlc2V0LWF1JykgfHwgJzEuMCcpO1xuICAgICAgICB0aGlzLmFjdGlvbnMub25TZXRLZXBsZXJTZW1pTWFqb3IodmFsKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICAgIGNvbnRhaW5lci5xdWVyeVNlbGVjdG9yKCcjYnRuLWxvZy1rZXBsZXInKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFjdGlvbnMub25Mb2dLZXBsZXJQcm9vZigpKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVySnVwaXRlclBhbmVsKGNvbnRhaW5lcjogSFRNTEVsZW1lbnQsIHN0YXRlOiBTaW11bGF0aW9uU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBwID0gc3RhdGUucHJvZ3Jlc3M7XG4gICAgY29uc3Qgc2tldGNoQ291bnQgPSBwLmp1cGl0ZXJTa2V0Y2hlcy5sZW5ndGg7XG4gICAgY29udGFpbmVyLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJmb2xpby1jYXJkXCI+XG4gICAgICAgIDxoMz5DaGFwdGVyIElJSSBPYmplY3RpdmVzPC9oMz5cbiAgICAgICAgPHVsIGNsYXNzPVwib2JqZWN0aXZlLWxpc3RcIj5cbiAgICAgICAgICA8bGkgY2xhc3M9XCJvYmplY3RpdmUtaXRlbSAke3NrZXRjaENvdW50ID49IDQgPyAnZG9uZScgOiAnJ31cIj5cbiAgICAgICAgICAgIDxzcGFuPiR7c2tldGNoQ291bnQgPj0gNCA/ICdcdTI2MTEnIDogJ1x1MjYxMCd9PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4+U2tldGNoIEp1cGl0ZXJcdTIwMTlzIDQgbW9vbnMgYWNyb3NzIDQgZGlmZmVyZW50IG5pZ2h0cyAoJHtNYXRoLm1pbig0LCBza2V0Y2hDb3VudCl9LzQgbG9nZ2VkKS48L3NwYW4+XG4gICAgICAgICAgPC9saT5cbiAgICAgICAgICA8bGkgY2xhc3M9XCJvYmplY3RpdmUtaXRlbSAke3AubG9nZ2VkSnVwaXRlckVjbGlwc2UgPyAnZG9uZScgOiAnJ31cIj5cbiAgICAgICAgICAgIDxzcGFuPiR7cC5sb2dnZWRKdXBpdGVyRWNsaXBzZSA/ICdcdTI2MTEnIDogJ1x1MjYxMCd9PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4+Q2F0Y2ggYW5kIGxvZyBhIG1vb24gcGFzc2luZyBpbnRvIEp1cGl0ZXJcdTIwMTlzIHNoYWRvdyAoRWNsaXBzZSkuPC9zcGFuPlxuICAgICAgICAgIDwvbGk+XG4gICAgICAgIDwvdWw+XG4gICAgICA8L2Rpdj5cblxuICAgICAgPGRpdiBjbGFzcz1cImZvbGlvLWNhcmRcIj5cbiAgICAgICAgPGgzPkdhbGlsZW9cdTIwMTlzIE5pZ2h0bHkgU2tldGNoYm9vazwvaDM+XG4gICAgICAgIDxwIGlkPVwianVwaXRlci1saXZlLXN0YXR1c1wiPldhdGNoIElvICh5ZWxsb3cpIHBhc3MgYmVoaW5kIEp1cGl0ZXIgZXZlcnkgfjEuOCBuaWdodHMgdG8gY2F0Y2ggYW4gZWNsaXBzZS48L3A+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJicmFzcy1idG5cIiBpZD1cImJ0bi1za2V0Y2gtanVwaXRlclwiIHR5cGU9XCJidXR0b25cIj5cdTI3MTIgU2tldGNoIEN1cnJlbnQgTmlnaHQ8L2J1dHRvbj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJyYXNzLWJ0biAke3AubG9nZ2VkSnVwaXRlckVjbGlwc2UgPyAnc3VjY2VzcycgOiAnc2Vjb25kYXJ5J31cIiBpZD1cImJ0bi1sb2ctZWNsaXBzZVwiIHR5cGU9XCJidXR0b25cIiAke1xuICAgICAgICAgIHAubG9nZ2VkSnVwaXRlckVjbGlwc2UgPyAnZGlzYWJsZWQnIDogJydcbiAgICAgICAgfT5cbiAgICAgICAgICAke3AubG9nZ2VkSnVwaXRlckVjbGlwc2UgPyAnXHUyNzEzIE1vb24gRWNsaXBzZSBMb2dnZWQnIDogJ1dhaXRpbmcgZm9yIEVjbGlwc2UuLi4nfVxuICAgICAgICA8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuXG4gICAgICA8ZGl2IGNsYXNzPVwiZm9saW8tY2FyZFwiPlxuICAgICAgICA8aDM+UmVjb3JkZWQgTmlnaHRseSBTdHJpcHMgKCR7c2tldGNoQ291bnR9KTwvaDM+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJza2V0Y2gtbGlzdFwiPlxuICAgICAgICAgICR7XG4gICAgICAgICAgICBza2V0Y2hDb3VudCA9PT0gMFxuICAgICAgICAgICAgICA/ICc8cCBzdHlsZT1cImZvbnQtc3R5bGU6aXRhbGljO1wiPk5vIHNrZXRjaGVzIHlldC4gUHJlc3MgXCJTa2V0Y2ggQ3VycmVudCBOaWdodFwiLCB0aGVuIGFkdmFuY2UgdGltZSB3aXRoIFwiKzEgTmlnaHRcIiBvciBQbGF5ITwvcD4nXG4gICAgICAgICAgICAgIDogcC5qdXBpdGVyU2tldGNoZXNcbiAgICAgICAgICAgICAgICAgIC5zbGljZSgtNSlcbiAgICAgICAgICAgICAgICAgIC5tYXAoXG4gICAgICAgICAgICAgICAgICAgIChzaykgPT4gYFxuICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNrZXRjaC1zdHJpcFwiPlxuICAgICAgICAgICAgICAgICAgICA8c3Bhbj5OaWdodCAke3NrLm5pZ2h0fTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNrZXRjaC1kb3RzXCI+XG4gICAgICAgICAgICAgICAgICAgICAgPHNwYW4gc3R5bGU9XCJ3aWR0aDoxMHB4O2hlaWdodDoxMHB4O2JvcmRlci1yYWRpdXM6NTAlO2JhY2tncm91bmQ6I2Q4YTI2YTtkaXNwbGF5OmlubGluZS1ibG9jaztcIj48L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgJHtzay5wb3NpdGlvbnNcbiAgICAgICAgICAgICAgICAgICAgICAgIC5maWx0ZXIoKG0pID0+ICFtLmVjbGlwc2VkKVxuICAgICAgICAgICAgICAgICAgICAgICAgLm1hcChcbiAgICAgICAgICAgICAgICAgICAgICAgICAgKG0pID0+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgYDxzcGFuIHRpdGxlPVwiJHttLm5hbWV9XCIgc3R5bGU9XCJwb3NpdGlvbjphYnNvbHV0ZTtsZWZ0OiR7NTAgKyBtLnhOb3JtICogNDR9JTt3aWR0aDo2cHg7aGVpZ2h0OjZweDtib3JkZXItcmFkaXVzOjUwJTtiYWNrZ3JvdW5kOiR7bS5jb2xvcn07dHJhbnNmb3JtOnRyYW5zbGF0ZVgoLTUwJSk7XCI+PC9zcGFuPmAsXG4gICAgICAgICAgICAgICAgICAgICAgICApXG4gICAgICAgICAgICAgICAgICAgICAgICAuam9pbignJyl9XG4gICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICA8c3Bhbj4ke3NrLmVjbGlwc2VEZXRlY3RlZCA/ICdcdTI2MDVFY2wnIDogJzQgdmlzJ308L3NwYW4+XG4gICAgICAgICAgICAgICAgICA8L2Rpdj5gLFxuICAgICAgICAgICAgICAgICAgKVxuICAgICAgICAgICAgICAgICAgLmpvaW4oJycpXG4gICAgICAgICAgfVxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICBjb250YWluZXIucXVlcnlTZWxlY3RvcignI2J0bi1za2V0Y2gtanVwaXRlcicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWN0aW9ucy5vblNrZXRjaEp1cGl0ZXJOaWdodCgpKTtcbiAgICBjb250YWluZXIucXVlcnlTZWxlY3RvcignI2J0bi1sb2ctZWNsaXBzZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWN0aW9ucy5vbkxvZ0p1cGl0ZXJFY2xpcHNlKCkpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJWZW51c1BhbmVsKGNvbnRhaW5lcjogSFRNTEVsZW1lbnQsIHN0YXRlOiBTaW11bGF0aW9uU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBwID0gc3RhdGUucHJvZ3Jlc3M7XG4gICAgY29uc3QgY291bnQgPSBwLmxvZ2dlZFZlbnVzUGhhc2VzLmxlbmd0aDtcbiAgICBjb250YWluZXIuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImZvbGlvLWNhcmRcIj5cbiAgICAgICAgPGgzPkNoYXB0ZXIgSVYgT2JqZWN0aXZlczwvaDM+XG4gICAgICAgIDx1bCBjbGFzcz1cIm9iamVjdGl2ZS1saXN0XCI+XG4gICAgICAgICAgPGxpIGNsYXNzPVwib2JqZWN0aXZlLWl0ZW0gJHtwLmNvbXBhcmVkVmVudXNNb2RlbHMgPyAnZG9uZScgOiAnJ31cIj5cbiAgICAgICAgICAgIDxzcGFuPiR7cC5jb21wYXJlZFZlbnVzTW9kZWxzID8gJ1x1MjYxMScgOiAnXHUyNjEwJ308L3NwYW4+XG4gICAgICAgICAgICA8c3Bhbj5Db21wYXJlIFZlbnVzIHVuZGVyIEVhcnRoLWNlbnRlcmVkIHZzLiBTdW4tY2VudGVyZWQgbW9kZWxzLjwvc3Bhbj5cbiAgICAgICAgICA8L2xpPlxuICAgICAgICAgIDxsaSBjbGFzcz1cIm9iamVjdGl2ZS1pdGVtICR7Y291bnQgPj0gNCA/ICdkb25lJyA6ICcnfVwiPlxuICAgICAgICAgICAgPHNwYW4+JHtjb3VudCA+PSA0ID8gJ1x1MjYxMScgOiAnXHUyNjEwJ308L3NwYW4+XG4gICAgICAgICAgICA8c3Bhbj5Mb2cgYWxsIDQgcGhhc2VzIG9mIFZlbnVzIHRocm91Z2ggdGhlIHRlbGVzY29wZSAoJHtjb3VudH0vNCBsb2dnZWQpLjwvc3Bhbj5cbiAgICAgICAgICA8L2xpPlxuICAgICAgICA8L3VsPlxuICAgICAgPC9kaXY+XG5cbiAgICAgIDxkaXYgY2xhc3M9XCJmb2xpby1jYXJkXCI+XG4gICAgICAgIDxoMz5Nb2RlbCBDb21wYXJpc29uPC9oMz5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRvZ2dsZS1ncm91cFwiPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJ0b2dnbGUtcGlsbCAke3N0YXRlLnZlbnVzTW9kZWxNb2RlID09PSAnaGVsaW9jZW50cmljJyA/ICdhY3RpdmUnIDogJyd9XCIgaWQ9XCJidG4tdmVudXMtaGVsaW9cIiB0eXBlPVwiYnV0dG9uXCI+U3VuLUNlbnRlcmVkPGJyLz48c21hbGw+RnVsbCBDeWNsZTwvc21hbGw+PC9idXR0b24+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInRvZ2dsZS1waWxsICR7c3RhdGUudmVudXNNb2RlbE1vZGUgPT09ICdwdG9sZW1haWMnID8gJ2FjdGl2ZScgOiAnJ31cIiBpZD1cImJ0bi12ZW51cy1wdG9sZW15XCIgdHlwZT1cImJ1dHRvblwiPkVhcnRoLUNlbnRlcmVkPGJyLz48c21hbGw+Q3Jlc2NlbnRzIE9ubHk8L3NtYWxsPjwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPHAgaWQ9XCJ2ZW51cy1saXZlLXN0YXR1c1wiPk9ic2VydmUgVmVudXMgYXMgaXQgb3JiaXRzIHRoZSBTdW4gYW5kIGNoYW5nZXMgYm90aCBwaGFzZSBhbmQgYXBwYXJlbnQgc2l6ZS48L3A+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJicmFzcy1idG5cIiBpZD1cImJ0bi1sb2ctdmVudXMtcGhhc2VcIiB0eXBlPVwiYnV0dG9uXCI+TG9nIEN1cnJlbnQgUGhhc2U8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuXG4gICAgICA8ZGl2IGNsYXNzPVwiZm9saW8tY2FyZFwiPlxuICAgICAgICA8aDM+VmVudXMgUGhhc2UgTG9nYm9vayAoJHtjb3VudH0vNCk8L2gzPlxuICAgICAgICA8ZGl2IGNsYXNzPVwicGhhc2UtZ3JpZFwiPlxuICAgICAgICAgICR7VkVOVVNfUEhBU0VTLm1hcCgocGgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGRvbmUgPSBwLmxvZ2dlZFZlbnVzUGhhc2VzLmluY2x1ZGVzKHBoLmlkKTtcbiAgICAgICAgICAgIHJldHVybiBgXG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwaGFzZS1jaGlwICR7ZG9uZSA/ICdsb2dnZWQnIDogJyd9XCI+XG4gICAgICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgICAgIDxkaXY+JHtkb25lID8gJ1x1MjcxMyAnIDogJyd9JHtwaC5sYWJlbH08L2Rpdj5cbiAgICAgICAgICAgICAgICAgIDxkaXYgc3R5bGU9XCJmb250LXNpemU6MTFweDtvcGFjaXR5OjAuNzg7XCI+JHtwaC5kZXNjfTwvZGl2PlxuICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIGA7XG4gICAgICAgICAgfSkuam9pbignJyl9XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIGNvbnRhaW5lci5xdWVyeVNlbGVjdG9yKCcjYnRuLXZlbnVzLWhlbGlvJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hY3Rpb25zLm9uU2V0VmVudXNNb2RlbE1vZGUoJ2hlbGlvY2VudHJpYycpKTtcbiAgICBjb250YWluZXIucXVlcnlTZWxlY3RvcignI2J0bi12ZW51cy1wdG9sZW15Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hY3Rpb25zLm9uU2V0VmVudXNNb2RlbE1vZGUoJ3B0b2xlbWFpYycpKTtcbiAgICBjb250YWluZXIucXVlcnlTZWxlY3RvcignI2J0bi1sb2ctdmVudXMtcGhhc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFjdGlvbnMub25Mb2dWZW51c1BoYXNlKCkpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgZGVsZXRlU3RhdGUsIGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBPYnNlcnZhdG9yeUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQge1xuICBDSEFQVEVSX09SREVSLFxuICBDSEFQVEVSUyxcbiAgY3JlYXRlRGVmYXVsdFByb2dyZXNzLFxuICBjcmVhdGVEZWZhdWx0U2F2ZSxcbn0gZnJvbSAnLi9kYXRhL2N1cnJpY3VsdW0nO1xuaW1wb3J0IHsgY29tcHV0ZUp1cGl0ZXJNb29ucywgY29tcHV0ZVZlbnVzT2JzZXJ2YXRpb24sIE9yYml0YWxDYW52YXMgfSBmcm9tICcuL3JlbmRlcmVyL09yYml0YWxDYW52YXMnO1xuaW1wb3J0IHR5cGUgeyBDaGFwdGVySWQsIE9ic2VydmF0b3J5U2F2ZURhdGEsIE9yYml0TW9kZWxNb2RlLCBTaW11bGF0aW9uU3RhdGUgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IFVJQ29udHJvbGxlciB9IGZyb20gJy4vdWkvVUlDb250cm9sbGVyJztcblxuY29uc3QgU0FWRV9LRVkgPSAnaGVsaW9jZW50cmljX3NreV9zYXZlX3YxJztcbmNvbnN0IFNQRUVEX1BSRVNFVFMgPSBbMSwgNCwgMTJdO1xuXG5jbGFzcyBIZWxpb2NlbnRyaWNPYnNlcnZhdG9yeUdhbWUge1xuICBwcml2YXRlIGNhbnZhc1JlbmRlcmVyOiBPcmJpdGFsQ2FudmFzO1xuICBwcml2YXRlIGF1ZGlvOiBPYnNlcnZhdG9yeUF1ZGlvO1xuICBwcml2YXRlIHVpOiBVSUNvbnRyb2xsZXI7XG5cbiAgcHJpdmF0ZSBzYXZlRGF0YTogT2JzZXJ2YXRvcnlTYXZlRGF0YSA9IGNyZWF0ZURlZmF1bHRTYXZlKCk7XG4gIHByaXZhdGUgaGFzRXhpc3RpbmdTYXZlID0gZmFsc2U7XG4gIHByaXZhdGUgc2VlbldpemFyZHMgPSBuZXcgU2V0PENoYXB0ZXJJZD4oKTtcbiAgcHJpdmF0ZSB0dXRvcmlhbERvbmUgPSBmYWxzZTtcblxuICBwcml2YXRlIHN0YXRlOiBTaW11bGF0aW9uU3RhdGU7XG4gIHByaXZhdGUgcmVhbFRpbWVTZWMgPSAwO1xuICBwcml2YXRlIGxhc3RSYWZNcyA9IDA7XG4gIHByaXZhdGUgdWlUaWNrQWNjdW0gPSAwO1xuICBwcml2YXRlIHNwZWVkSWR4ID0gMDtcbiAgcHJpdmF0ZSB2aWN0b3J5U2hvd24gPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2t5LWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMuY2FudmFzUmVuZGVyZXIgPSBuZXcgT3JiaXRhbENhbnZhcyhjYW52YXMpO1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgT2JzZXJ2YXRvcnlBdWRpbygpO1xuXG4gICAgdGhpcy5zdGF0ZSA9IHRoaXMuY3JlYXRlSW5pdGlhbFNpbVN0YXRlKHRoaXMuc2F2ZURhdGEpO1xuXG4gICAgdGhpcy51aSA9IG5ldyBVSUNvbnRyb2xsZXIoe1xuICAgICAgb25TdGFydE5ldzogKCkgPT4gdGhpcy5zdGFydEdhbWUodHJ1ZSksXG4gICAgICBvbkNvbnRpbnVlU2F2ZWQ6ICgpID0+IHRoaXMuc3RhcnRHYW1lKGZhbHNlKSxcbiAgICAgIG9uU2VsZWN0Q2hhcHRlcjogKGNoKSA9PiB0aGlzLnNlbGVjdENoYXB0ZXIoY2gsIHRydWUpLFxuICAgICAgb25Ub2dnbGVQbGF5OiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5zdGF0ZS5wYXVzZWQgPSAhdGhpcy5zdGF0ZS5wYXVzZWQ7XG4gICAgICAgIHRoaXMudWkuc3luY0FsbCh0aGlzLnN0YXRlKTtcbiAgICAgIH0sXG4gICAgICBvbkN5Y2xlU3BlZWQ6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgICB0aGlzLnNwZWVkSWR4ID0gKHRoaXMuc3BlZWRJZHggKyAxKSAlIFNQRUVEX1BSRVNFVFMubGVuZ3RoO1xuICAgICAgICB0aGlzLnN0YXRlLnNwZWVkTXVsdGlwbGllciA9IFNQRUVEX1BSRVNFVFNbdGhpcy5zcGVlZElkeF07XG4gICAgICAgIHRoaXMudWkuc3luY0FsbCh0aGlzLnN0YXRlKTtcbiAgICAgIH0sXG4gICAgICBvblN0ZXBUaW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnZm9jdXMnKTtcbiAgICAgICAgaWYgKHRoaXMuc3RhdGUuY2hhcHRlciA9PT0gJ2p1cGl0ZXInKSB7XG4gICAgICAgICAgdGhpcy5zdGF0ZS5qdXBpdGVyVGltZURheXMgKz0gMS4wO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuc3RhdGUuY2hhcHRlciA9PT0gJ3ZlbnVzJykge1xuICAgICAgICAgIHRoaXMuc3RhdGUudmVudXNPcmJpdERheXMgPSAodGhpcy5zdGF0ZS52ZW51c09yYml0RGF5cyArIDQ1KSAlIDU4NDtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnVpLnVwZGF0ZUxpdmVSZWFkb3V0cyh0aGlzLnN0YXRlKTtcbiAgICAgIH0sXG4gICAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy51aS5zZXRNdXRlZEljb24obXV0ZWQpO1xuICAgICAgfSxcbiAgICAgIG9uU2V0TW9kZWxNb2RlOiAobW9kZSkgPT4gdGhpcy5oYW5kbGVTZXRNb2RlbE1vZGUobW9kZSksXG4gICAgICBvblNlbGVjdFR5Y2hvUm93OiAoaWR4KSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5zdGF0ZS5zZWxlY3RlZFR5Y2hvUm93ID0gaWR4O1xuICAgICAgICB0aGlzLnVpLnN5bmNBbGwodGhpcy5zdGF0ZSk7XG4gICAgICB9LFxuICAgICAgb25Mb2dUeWNob0Vycm9yOiAoKSA9PiB0aGlzLmhhbmRsZUxvZ1R5Y2hvRXJyb3IoKSxcbiAgICAgIG9uU2V0TWFyc0VjY2VudHJpY2l0eTogKGUpID0+IHRoaXMuaGFuZGxlU2V0TWFyc0VjY2VudHJpY2l0eShlKSxcbiAgICAgIG9uVG9nZ2xlRXF1YWxBcmVhczogKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMuc3RhdGUuc2hvd0VxdWFsQXJlYXMgPSAhdGhpcy5zdGF0ZS5zaG93RXF1YWxBcmVhcztcbiAgICAgICAgdGhpcy51aS5zeW5jQWxsKHRoaXMuc3RhdGUpO1xuICAgICAgfSxcbiAgICAgIG9uU2V0S2VwbGVyU2VtaU1ham9yOiAoYUFVKSA9PiB0aGlzLmhhbmRsZVNldEtlcGxlclNlbWlNYWpvcihhQVUpLFxuICAgICAgb25Mb2dLZXBsZXJQcm9vZjogKCkgPT4gdGhpcy5oYW5kbGVMb2dLZXBsZXJQcm9vZigpLFxuICAgICAgb25Ta2V0Y2hKdXBpdGVyTmlnaHQ6ICgpID0+IHRoaXMuaGFuZGxlU2tldGNoSnVwaXRlck5pZ2h0KCksXG4gICAgICBvbkxvZ0p1cGl0ZXJFY2xpcHNlOiAoKSA9PiB0aGlzLmhhbmRsZUxvZ0p1cGl0ZXJFY2xpcHNlKCksXG4gICAgICBvblNldFZlbnVzTW9kZWxNb2RlOiAobW9kZSkgPT4gdGhpcy5oYW5kbGVTZXRWZW51c01vZGVsTW9kZShtb2RlKSxcbiAgICAgIG9uTG9nVmVudXNQaGFzZTogKCkgPT4gdGhpcy5oYW5kbGVMb2dWZW51c1BoYXNlKCksXG4gICAgICBvbkZpbmlzaFR1dG9yaWFsOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgncGFnZScpO1xuICAgICAgICB0aGlzLnR1dG9yaWFsRG9uZSA9IHRydWU7XG4gICAgICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcbiAgICAgICAgLy8gQXV0b21hdGljYWxseSB0cmlnZ2VyIENoYXB0ZXIgSSBjb25jZXB0IHdpemFyZCBvbmNlIHR1dG9yaWFsIHdyYXBzXG4gICAgICAgIHRoaXMubWF5YmVTaG93V2l6YXJkKHRoaXMuc3RhdGUuY2hhcHRlcik7XG4gICAgICB9LFxuICAgICAgb25PcGVuV2l6YXJkOiAoY2gpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdwYWdlJyk7XG4gICAgICAgIHRoaXMudWkuc2hvd0NvbmNlcHRXaXphcmQoY2gpO1xuICAgICAgfSxcbiAgICAgIG9uUmVzdGFydFJ1bjogKCkgPT4gdGhpcy5yZXN0YXJ0T2JzZXJ2YXRvcnkoKSxcbiAgICB9KTtcblxuICAgIHRoaXMudWkuc2V0TXV0ZWRJY29uKHRoaXMuYXVkaW8uaXNNdXRlZCgpKTtcbiAgICB0aGlzLmJpbmRXaW5kb3dFdmVudHMoKTtcbiAgICB0aGlzLnJlZ2lzdGVyRGVidWdIYW5kbGUoKTtcbiAgICB2b2lkIHRoaXMuaHlkcmF0ZVNhdmUoKTtcblxuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgodHMpID0+IHRoaXMubG9vcCh0cykpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVJbml0aWFsU2ltU3RhdGUoc2F2ZTogT2JzZXJ2YXRvcnlTYXZlRGF0YSk6IFNpbXVsYXRpb25TdGF0ZSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICAgIGNoYXB0ZXI6IHNhdmUuYWN0aXZlQ2hhcHRlcixcbiAgICAgIHNpbVRpbWVEYXlzOiAwLFxuICAgICAgcGF1c2VkOiBmYWxzZSxcbiAgICAgIHNwZWVkTXVsdGlwbGllcjogMSxcbiAgICAgIG1vZGVsTW9kZTogJ3B0b2xlbWFpYycsXG4gICAgICBzaG93VHJhaWxzOiB0cnVlLFxuICAgICAgc2VsZWN0ZWRUeWNob1JvdzogMiwgLy8gMTU4NyBNYXIgMDYgcGVhayA4LjQnIGVycm9yXG4gICAgICBtYXJzRWNjZW50cmljaXR5OiAwLjAsXG4gICAgICBrZXBsZXJTZW1pTWFqb3JBVTogMS41MixcbiAgICAgIHNob3dFcXVhbEFyZWFzOiB0cnVlLFxuICAgICAganVwaXRlclRpbWVEYXlzOiAwLjIsXG4gICAgICB2ZW51c01vZGVsTW9kZTogJ2hlbGlvY2VudHJpYycsXG4gICAgICB2ZW51c09yYml0RGF5czogMzUsXG4gICAgICBzY29yZTogc2F2ZS5zY29yZSxcbiAgICAgIHVubG9ja2VkQ2hhcHRlcnM6IFsuLi5zYXZlLnVubG9ja2VkQ2hhcHRlcnNdLFxuICAgICAgY29tcGxldGVkQ2hhcHRlcnM6IFsuLi5zYXZlLmNvbXBsZXRlZENoYXB0ZXJzXSxcbiAgICAgIHByb2dyZXNzOiBzdHJ1Y3R1cmVkQ2xvbmUoc2F2ZS5wcm9ncmVzcyksXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVNhdmUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8T2JzZXJ2YXRvcnlTYXZlRGF0YT4gfCBudWxsPihTQVZFX0tFWSwgbnVsbCk7XG4gICAgaWYgKHJhdyAmJiB0eXBlb2YgcmF3ID09PSAnb2JqZWN0JyAmJiBBcnJheS5pc0FycmF5KHJhdy51bmxvY2tlZENoYXB0ZXJzKSAmJiByYXcuc2NvcmUgIT09IHVuZGVmaW5lZCkge1xuICAgICAgY29uc3QgZGVmID0gY3JlYXRlRGVmYXVsdFNhdmUoKTtcbiAgICAgIHRoaXMuc2F2ZURhdGEgPSB7XG4gICAgICAgIC4uLmRlZixcbiAgICAgICAgLi4ucmF3LFxuICAgICAgICBzY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdy5zY29yZSkgPyBOdW1iZXIocmF3LnNjb3JlKSA6IDAsXG4gICAgICAgIHVubG9ja2VkQ2hhcHRlcnM6IHJhdy51bmxvY2tlZENoYXB0ZXJzLmxlbmd0aCA+IDAgPyByYXcudW5sb2NrZWRDaGFwdGVycyA6IFsnZXBpY3ljbGVzJ10sXG4gICAgICAgIGNvbXBsZXRlZENoYXB0ZXJzOiBBcnJheS5pc0FycmF5KHJhdy5jb21wbGV0ZWRDaGFwdGVycykgPyByYXcuY29tcGxldGVkQ2hhcHRlcnMgOiBbXSxcbiAgICAgICAgc2VlbldpemFyZHM6IEFycmF5LmlzQXJyYXkocmF3LnNlZW5XaXphcmRzKSA/IHJhdy5zZWVuV2l6YXJkcyA6IFtdLFxuICAgICAgICBwcm9ncmVzczogeyAuLi5jcmVhdGVEZWZhdWx0UHJvZ3Jlc3MoKSwgLi4uKHJhdy5wcm9ncmVzcyB8fCB7fSkgfSxcbiAgICAgIH07XG4gICAgICB0aGlzLmhhc0V4aXN0aW5nU2F2ZSA9IHRoaXMuc2F2ZURhdGEuc2NvcmUgPiAwIHx8IHRoaXMuc2F2ZURhdGEuY29tcGxldGVkQ2hhcHRlcnMubGVuZ3RoID4gMDtcbiAgICAgIHRoaXMudWkuc2V0SGFzU2F2ZWRKb3VybmFsKHRoaXMuaGFzRXhpc3RpbmdTYXZlKTtcbiAgICB9XG5cbiAgICByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IFtTQVZFX0tFWV06IHRoaXMuYnVpbGRTYXZlU25hcHNob3QoKSB9KSwgeyBpbnRlcnZhbE1zOiAxMjAwMCB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTYXZlU25hcHNob3QoKTogT2JzZXJ2YXRvcnlTYXZlRGF0YSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICBhY3RpdmVDaGFwdGVyOiB0aGlzLnN0YXRlLmNoYXB0ZXIsXG4gICAgICB1bmxvY2tlZENoYXB0ZXJzOiBbLi4udGhpcy5zdGF0ZS51bmxvY2tlZENoYXB0ZXJzXSxcbiAgICAgIGNvbXBsZXRlZENoYXB0ZXJzOiBbLi4udGhpcy5zdGF0ZS5jb21wbGV0ZWRDaGFwdGVyc10sXG4gICAgICBzZWVuV2l6YXJkczogQXJyYXkuZnJvbSh0aGlzLnNlZW5XaXphcmRzKSxcbiAgICAgIHR1dG9yaWFsRG9uZTogdGhpcy50dXRvcmlhbERvbmUsXG4gICAgICBzY29yZTogdGhpcy5zdGF0ZS5zY29yZSxcbiAgICAgIHByb2dyZXNzOiBzdHJ1Y3R1cmVkQ2xvbmUodGhpcy5zdGF0ZS5wcm9ncmVzcyksXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcGVyc2lzdFNhdmUoKTogdm9pZCB7XG4gICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHRoaXMuYnVpbGRTYXZlU25hcHNob3QoKSk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0R2FtZShyZXNldE5ldzogYm9vbGVhbik6IHZvaWQge1xuICAgIHZvaWQgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgncGFnZScpO1xuXG4gICAgaWYgKHJlc2V0TmV3KSB7XG4gICAgICB0aGlzLnNhdmVEYXRhID0gY3JlYXRlRGVmYXVsdFNhdmUoKTtcbiAgICAgIHZvaWQgZGVsZXRlU3RhdGUoU0FWRV9LRVkpO1xuICAgICAgdGhpcy5zZWVuV2l6YXJkcy5jbGVhcigpO1xuICAgICAgdGhpcy50dXRvcmlhbERvbmUgPSBmYWxzZTtcbiAgICAgIHRoaXMudmljdG9yeVNob3duID0gZmFsc2U7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2VlbldpemFyZHMgPSBuZXcgU2V0KHRoaXMuc2F2ZURhdGEuc2VlbldpemFyZHMpO1xuICAgICAgdGhpcy50dXRvcmlhbERvbmUgPSB0aGlzLnNhdmVEYXRhLnR1dG9yaWFsRG9uZTtcbiAgICB9XG5cbiAgICB0aGlzLnN0YXRlID0gdGhpcy5jcmVhdGVJbml0aWFsU2ltU3RhdGUodGhpcy5zYXZlRGF0YSk7XG4gICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5jYW52YXNSZW5kZXJlci5jbGVhclRyYWlscygpO1xuXG4gICAgdGhpcy51aS5zaG93VGl0bGUoZmFsc2UpO1xuICAgIHRoaXMudWkuc3luY0FsbCh0aGlzLnN0YXRlKTtcblxuICAgIGlmICghdGhpcy50dXRvcmlhbERvbmUpIHtcbiAgICAgIHRoaXMudWkuc3RhcnRUdXRvcmlhbCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm1heWJlU2hvd1dpemFyZCh0aGlzLnN0YXRlLmNoYXB0ZXIpO1xuICAgIH1cbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzdGFydE9ic2VydmF0b3J5KCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRHYW1lKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZWxlY3RDaGFwdGVyKGNoOiBDaGFwdGVySWQsIHBsYXlTb3VuZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICghdGhpcy5zdGF0ZS51bmxvY2tlZENoYXB0ZXJzLmluY2x1ZGVzKGNoKSkgcmV0dXJuO1xuICAgIGlmIChwbGF5U291bmQpIHRoaXMuYXVkaW8ucGxheSgncGFnZScpO1xuICAgIHRoaXMuc3RhdGUuY2hhcHRlciA9IGNoO1xuICAgIHRoaXMuY2FudmFzUmVuZGVyZXIuY2xlYXJUcmFpbHMoKTtcbiAgICB0aGlzLnVpLnN5bmNBbGwodGhpcy5zdGF0ZSk7XG4gICAgdGhpcy5tYXliZVNob3dXaXphcmQoY2gpO1xuICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgbWF5YmVTaG93V2l6YXJkKGNoOiBDaGFwdGVySWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zZWVuV2l6YXJkcy5oYXMoY2gpKSByZXR1cm47XG4gICAgdGhpcy5zZWVuV2l6YXJkcy5hZGQoY2gpO1xuICAgIHRoaXMudWkuc2hvd0NvbmNlcHRXaXphcmQoY2gpO1xuICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXdhcmRTY29yZShwb2ludHM6IG51bWJlciwgdG9hc3RNc2c6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUuc2NvcmUgPSBNYXRoLm1pbigxMDAwLCB0aGlzLnN0YXRlLnNjb3JlICsgcG9pbnRzKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2Rpc2NvdmVyeScpO1xuICAgIHRoaXMudWkuc2hvd1RvYXN0KGArJHtwb2ludHN9IFx1MjYwNSAke3RvYXN0TXNnfWApO1xuICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVDaGFwdGVyKGNoOiBDaGFwdGVySWQsIG5leHRDaD86IENoYXB0ZXJJZCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zdGF0ZS5jb21wbGV0ZWRDaGFwdGVycy5pbmNsdWRlcyhjaCkpIHtcbiAgICAgIHRoaXMuc3RhdGUuY29tcGxldGVkQ2hhcHRlcnMucHVzaChjaCk7XG4gICAgfVxuICAgIGlmIChuZXh0Q2ggJiYgIXRoaXMuc3RhdGUudW5sb2NrZWRDaGFwdGVycy5pbmNsdWRlcyhuZXh0Q2gpKSB7XG4gICAgICB0aGlzLnN0YXRlLnVubG9ja2VkQ2hhcHRlcnMucHVzaChuZXh0Q2gpO1xuICAgICAgdGhpcy51aS5zaG93VG9hc3QoYFVubG9ja2VkICR7Q0hBUFRFUlNbbmV4dENoXS50aXRsZX0hYCk7XG4gICAgfVxuICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcbiAgICB0aGlzLnVpLnN5bmNBbGwodGhpcy5zdGF0ZSk7XG5cbiAgICBpZiAodGhpcy5zdGF0ZS5jb21wbGV0ZWRDaGFwdGVycy5sZW5ndGggPT09IENIQVBURVJfT1JERVIubGVuZ3RoICYmICF0aGlzLnZpY3RvcnlTaG93bikge1xuICAgICAgdGhpcy52aWN0b3J5U2hvd24gPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd2aWN0b3J5Jyk7XG4gICAgICB0aGlzLnVpLnNob3dWaWN0b3J5TW9kYWwodGhpcy5zdGF0ZS5zY29yZSk7XG4gICAgfVxuICB9XG5cbiAgLy8gPT09PT0gQ0hBUFRFUiBJIEhBTkRMRVJTID09PT09XG4gIHByaXZhdGUgaGFuZGxlU2V0TW9kZWxNb2RlKG1vZGU6IE9yYml0TW9kZWxNb2RlKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgIHRoaXMuc3RhdGUubW9kZWxNb2RlID0gbW9kZTtcbiAgICB0aGlzLmNhbnZhc1JlbmRlcmVyLmNsZWFyVHJhaWxzKCk7XG4gICAgaWYgKG1vZGUgPT09ICdoZWxpb2NlbnRyaWMnICYmICF0aGlzLnN0YXRlLnByb2dyZXNzLmNvbXBhcmVkTW9kZWxzKSB7XG4gICAgICB0aGlzLnN0YXRlLnByb2dyZXNzLmNvbXBhcmVkTW9kZWxzID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXdhcmRTY29yZSgxMDAsICdDb21wYXJlZCBHZW9jZW50cmljIHZzLiBIZWxpb2NlbnRyaWMhJyk7XG4gICAgfVxuICAgIHRoaXMudWkuc3luY0FsbCh0aGlzLnN0YXRlKTtcbiAgICB0aGlzLmNoZWNrQ2hhcHRlcklDb21wbGV0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVMb2dUeWNob0Vycm9yKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnByb2dyZXNzLmxvZ2dlZFR5Y2hvRXJyb3IpIHJldHVybjtcbiAgICB0aGlzLnN0YXRlLnByb2dyZXNzLmxvZ2dlZFR5Y2hvRXJyb3IgPSB0cnVlO1xuICAgIHRoaXMuc3RhdGUucHJvZ3Jlc3MuY29tcGFyZWRNb2RlbHMgPSB0cnVlO1xuICAgIHRoaXMuYXdhcmRTY29yZSgxNTAsIFwiTG9nZ2VkIFR5Y2hvIEJyYWhlJ3MgOCcgRGlzY3JlcGFuY3khXCIpO1xuICAgIHRoaXMuY2hlY2tDaGFwdGVySUNvbXBsZXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrQ2hhcHRlcklDb21wbGV0ZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5wcm9ncmVzcy5jb21wYXJlZE1vZGVscyAmJiB0aGlzLnN0YXRlLnByb2dyZXNzLmxvZ2dlZFR5Y2hvRXJyb3IpIHtcbiAgICAgIHRoaXMuY29tcGxldGVDaGFwdGVyKCdlcGljeWNsZXMnLCAna2VwbGVyJyk7XG4gICAgfVxuICB9XG5cbiAgLy8gPT09PT0gQ0hBUFRFUiBJSSBIQU5ETEVSUyA9PT09PVxuICBwcml2YXRlIGhhbmRsZVNldE1hcnNFY2NlbnRyaWNpdHkoZTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5tYXJzRWNjZW50cmljaXR5ID0gZTtcbiAgICBjb25zdCBtYXRjaGVkID0gTWF0aC5hYnMoZSAtIDAuMDkzKSA8PSAwLjAxMjtcbiAgICBpZiAobWF0Y2hlZCAmJiAhdGhpcy5zdGF0ZS5wcm9ncmVzcy5tYXRjaGVkTWFyc0VsbGlwc2UpIHtcbiAgICAgIHRoaXMuc3RhdGUucHJvZ3Jlc3MubWF0Y2hlZE1hcnNFbGxpcHNlID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXdhcmRTY29yZSgxMjUsICdNYXJzIEVsbGlwdGljYWwgT3JiaXQgTWF0Y2hlZCEnKTtcbiAgICAgIHRoaXMuY2hlY2tDaGFwdGVySUlDb21wbGV0ZSgpO1xuICAgIH1cbiAgICB0aGlzLnVpLnN5bmNBbGwodGhpcy5zdGF0ZSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVNldEtlcGxlclNlbWlNYWpvcihhQVU6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUua2VwbGVyU2VtaU1ham9yQVUgPSBhQVU7XG4gICAgdGhpcy51aS5zeW5jQWxsKHRoaXMuc3RhdGUpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVMb2dLZXBsZXJQcm9vZigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5wcm9ncmVzcy5zb2x2ZWRLZXBsZXJMYXcpIHJldHVybjtcbiAgICB0aGlzLnN0YXRlLnByb2dyZXNzLnNvbHZlZEtlcGxlckxhdyA9IHRydWU7XG4gICAgdGhpcy5hd2FyZFNjb3JlKDEyNSwgJ1Byb3ZlZCBLZXBsZXJcdTIwMTlzIFRoaXJkIExhdyAoVFx1MDBCMiA9IGFcdTAwQjMpIScpO1xuICAgIHRoaXMuY2hlY2tDaGFwdGVySUlDb21wbGV0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja0NoYXB0ZXJJSUNvbXBsZXRlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnByb2dyZXNzLm1hdGNoZWRNYXJzRWxsaXBzZSAmJiB0aGlzLnN0YXRlLnByb2dyZXNzLnNvbHZlZEtlcGxlckxhdykge1xuICAgICAgdGhpcy5jb21wbGV0ZUNoYXB0ZXIoJ2tlcGxlcicsICdqdXBpdGVyJyk7XG4gICAgfVxuICB9XG5cbiAgLy8gPT09PT0gQ0hBUFRFUiBJSUkgSEFORExFUlMgPT09PT1cbiAgcHJpdmF0ZSBoYW5kbGVTa2V0Y2hKdXBpdGVyTmlnaHQoKTogdm9pZCB7XG4gICAgY29uc3QgbmlnaHQgPSBNYXRoLmZsb29yKHRoaXMuc3RhdGUuanVwaXRlclRpbWVEYXlzKSArIDE7XG4gICAgY29uc3QgbW9vbnMgPSBjb21wdXRlSnVwaXRlck1vb25zKHRoaXMuc3RhdGUuanVwaXRlclRpbWVEYXlzKTtcbiAgICBjb25zdCBlY2xpcHNlRGV0ZWN0ZWQgPSBtb29ucy5zb21lKChtKSA9PiBtLmVjbGlwc2VkKTtcblxuICAgIC8vIEF2b2lkIGR1cGxpY2F0ZSBza2V0Y2ggb2YgZXhhY3Qgc2FtZSBuaWdodCBpZiBhbHJlYWR5IHNrZXRjaGVkXG4gICAgaWYgKHRoaXMuc3RhdGUucHJvZ3Jlc3MuanVwaXRlclNrZXRjaGVzLnNvbWUoKHMpID0+IHMubmlnaHQgPT09IG5pZ2h0KSkge1xuICAgICAgdGhpcy5zdGF0ZS5qdXBpdGVyVGltZURheXMgKz0gMS4wO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdmb2N1cycpO1xuICAgICAgdGhpcy51aS5zaG93VG9hc3QoJ0FkdmFuY2VkIHRvIG5leHQgY2xlYXIgbmlnaHQgXHUyMDE0IHJlYWR5IHRvIHNrZXRjaCEnKTtcbiAgICAgIHRoaXMudWkudXBkYXRlTGl2ZVJlYWRvdXRzKHRoaXMuc3RhdGUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuYXVkaW8ucGxheSgnc2tldGNoJyk7XG4gICAgdGhpcy5zdGF0ZS5wcm9ncmVzcy5qdXBpdGVyU2tldGNoZXMucHVzaCh7XG4gICAgICBuaWdodCxcbiAgICAgIGVjbGlwc2VEZXRlY3RlZCxcbiAgICAgIHBvc2l0aW9uczogbW9vbnMubWFwKChtKSA9PiAoe1xuICAgICAgICBuYW1lOiBtLm5hbWUsXG4gICAgICAgIHhOb3JtOiBtLnhOb3JtLFxuICAgICAgICBlY2xpcHNlZDogbS5lY2xpcHNlZCxcbiAgICAgICAgY29sb3I6IG0uY29sb3IsXG4gICAgICB9KSksXG4gICAgfSk7XG5cbiAgICBjb25zdCBjb3VudCA9IHRoaXMuc3RhdGUucHJvZ3Jlc3MuanVwaXRlclNrZXRjaGVzLmxlbmd0aDtcbiAgICBpZiAoY291bnQgPD0gNCkge1xuICAgICAgdGhpcy5hd2FyZFNjb3JlKDM1LCBgU2tldGNoZWQgTmlnaHQgJHtuaWdodH0gKCR7Y291bnR9LzQpIWApO1xuICAgIH1cbiAgICBpZiAoZWNsaXBzZURldGVjdGVkICYmICF0aGlzLnN0YXRlLnByb2dyZXNzLmxvZ2dlZEp1cGl0ZXJFY2xpcHNlKSB7XG4gICAgICB0aGlzLnN0YXRlLnByb2dyZXNzLmxvZ2dlZEp1cGl0ZXJFY2xpcHNlID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXdhcmRTY29yZSgxMTAsICdDYXB0dXJlZCBKdXBpdGVyIE1vb24gRWNsaXBzZSEnKTtcbiAgICB9XG4gICAgdGhpcy51aS5zeW5jQWxsKHRoaXMuc3RhdGUpO1xuICAgIHRoaXMuY2hlY2tDaGFwdGVySUlJQ29tcGxldGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlTG9nSnVwaXRlckVjbGlwc2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdGUucHJvZ3Jlc3MubG9nZ2VkSnVwaXRlckVjbGlwc2UpIHJldHVybjtcbiAgICBjb25zdCBtb29ucyA9IGNvbXB1dGVKdXBpdGVyTW9vbnModGhpcy5zdGF0ZS5qdXBpdGVyVGltZURheXMpO1xuICAgIGNvbnN0IGVjbGlwc2VkID0gbW9vbnMuZmluZCgobSkgPT4gbS5lY2xpcHNlZCk7XG4gICAgaWYgKCFlY2xpcHNlZCkgcmV0dXJuO1xuICAgIHRoaXMuc3RhdGUucHJvZ3Jlc3MubG9nZ2VkSnVwaXRlckVjbGlwc2UgPSB0cnVlO1xuICAgIHRoaXMuYXdhcmRTY29yZSgxMTAsIGBMb2dnZWQgJHtlY2xpcHNlZC5uYW1lfSBFY2xpcHNlIGluIEp1cGl0ZXIncyBTaGFkb3chYCk7XG4gICAgdGhpcy51aS5zeW5jQWxsKHRoaXMuc3RhdGUpO1xuICAgIHRoaXMuY2hlY2tDaGFwdGVySUlJQ29tcGxldGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tDaGFwdGVySUlJQ29tcGxldGUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdGUucHJvZ3Jlc3MuanVwaXRlclNrZXRjaGVzLmxlbmd0aCA+PSA0ICYmIHRoaXMuc3RhdGUucHJvZ3Jlc3MubG9nZ2VkSnVwaXRlckVjbGlwc2UpIHtcbiAgICAgIHRoaXMuY29tcGxldGVDaGFwdGVyKCdqdXBpdGVyJywgJ3ZlbnVzJyk7XG4gICAgfVxuICB9XG5cbiAgLy8gPT09PT0gQ0hBUFRFUiBJViBIQU5ETEVSUyA9PT09PVxuICBwcml2YXRlIGhhbmRsZVNldFZlbnVzTW9kZWxNb2RlKG1vZGU6IE9yYml0TW9kZWxNb2RlKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgIHRoaXMuc3RhdGUudmVudXNNb2RlbE1vZGUgPSBtb2RlO1xuICAgIGlmIChtb2RlID09PSAncHRvbGVtYWljJyAmJiAhdGhpcy5zdGF0ZS5wcm9ncmVzcy5jb21wYXJlZFZlbnVzTW9kZWxzKSB7XG4gICAgICB0aGlzLnN0YXRlLnByb2dyZXNzLmNvbXBhcmVkVmVudXNNb2RlbHMgPSB0cnVlO1xuICAgICAgdGhpcy5hd2FyZFNjb3JlKDUwLCAnT2JzZXJ2ZWQgUHRvbGVtYWljIENyZXNjZW50LU9ubHkgTGltaXQhJyk7XG4gICAgfVxuICAgIHRoaXMudWkuc3luY0FsbCh0aGlzLnN0YXRlKTtcbiAgICB0aGlzLmNoZWNrQ2hhcHRlcklWQ29tcGxldGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlTG9nVmVudXNQaGFzZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS52ZW51c01vZGVsTW9kZSAhPT0gJ2hlbGlvY2VudHJpYycpIHJldHVybjtcbiAgICBjb25zdCBvYnMgPSBjb21wdXRlVmVudXNPYnNlcnZhdGlvbih0aGlzLnN0YXRlLnZlbnVzT3JiaXREYXlzLCAnaGVsaW9jZW50cmljJyk7XG4gICAgaWYgKHRoaXMuc3RhdGUucHJvZ3Jlc3MubG9nZ2VkVmVudXNQaGFzZXMuaW5jbHVkZXMob2JzLnBoYXNlSWQpKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5KCdza2V0Y2gnKTtcbiAgICB0aGlzLnN0YXRlLnByb2dyZXNzLmxvZ2dlZFZlbnVzUGhhc2VzLnB1c2gob2JzLnBoYXNlSWQpO1xuICAgIHRoaXMuYXdhcmRTY29yZSg1MCwgYExvZ2dlZCBWZW51cyAke29icy5waGFzZUxhYmVsfSFgKTtcbiAgICB0aGlzLnVpLnN5bmNBbGwodGhpcy5zdGF0ZSk7XG4gICAgdGhpcy5jaGVja0NoYXB0ZXJJVkNvbXBsZXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrQ2hhcHRlcklWQ29tcGxldGUoKTogdm9pZCB7XG4gICAgaWYgKFxuICAgICAgdGhpcy5zdGF0ZS5wcm9ncmVzcy5sb2dnZWRWZW51c1BoYXNlcy5sZW5ndGggPj0gNCAmJlxuICAgICAgdGhpcy5zdGF0ZS5wcm9ncmVzcy5jb21wYXJlZFZlbnVzTW9kZWxzXG4gICAgKSB7XG4gICAgICB0aGlzLmNvbXBsZXRlQ2hhcHRlcigndmVudXMnKTtcbiAgICB9XG4gIH1cblxuICAvLyA9PT09PSBTSU1VTEFUSU9OIExPT1AgPT09PT1cbiAgcHJpdmF0ZSBzdGVwU2ltKGR0U2VjOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnJlYWxUaW1lU2VjICs9IGR0U2VjO1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc3RhdGUucGF1c2VkKSByZXR1cm47XG5cbiAgICBjb25zdCBtdWx0ID0gdGhpcy5zdGF0ZS5zcGVlZE11bHRpcGxpZXI7XG4gICAgaWYgKHRoaXMuc3RhdGUuY2hhcHRlciA9PT0gJ2p1cGl0ZXInKSB7XG4gICAgICAvLyBTbW9vdGggcmVhbC10aW1lIG1vb24gbW90aW9uOiB+MC40NSBkYXlzIHBlciBzZWNvbmQgYXQgMXhcbiAgICAgIHRoaXMuc3RhdGUuanVwaXRlclRpbWVEYXlzICs9IGR0U2VjICogMC40NSAqIG11bHQ7XG4gICAgfSBlbHNlIGlmICh0aGlzLnN0YXRlLmNoYXB0ZXIgPT09ICd2ZW51cycpIHtcbiAgICAgIC8vIFN5bm9kaWMgY3ljbGUgfjU4NCBkYXlzIC0+IH4yOCBkYXlzL3NlYyBhdCAxeFxuICAgICAgdGhpcy5zdGF0ZS52ZW51c09yYml0RGF5cyA9ICh0aGlzLnN0YXRlLnZlbnVzT3JiaXREYXlzICsgZHRTZWMgKiAyOCAqIG11bHQpICUgNTg0O1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBQbGFuZXRhcnkgb3JyZXJ5OiB+NDIgZGF5cy9zZWMgYXQgMXhcbiAgICAgIHRoaXMuc3RhdGUuc2ltVGltZURheXMgKz0gZHRTZWMgKiA0MiAqIG11bHQ7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsb29wKHRzTXM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0U2VjID0gdGhpcy5sYXN0UmFmTXMgPT09IDAgPyAwLjAxNiA6IE1hdGgubWluKDAuMSwgKHRzTXMgLSB0aGlzLmxhc3RSYWZNcykgLyAxMDAwKTtcbiAgICB0aGlzLmxhc3RSYWZNcyA9IHRzTXM7XG5cbiAgICB0aGlzLnN0ZXBTaW0oZHRTZWMpO1xuICAgIHRoaXMuY2FudmFzUmVuZGVyZXIucmVuZGVyKHRoaXMuc3RhdGUsIHRoaXMudWkuaXNMb2dib29rVmlzaWJsZSgpLCB0aGlzLnJlYWxUaW1lU2VjKTtcblxuICAgIHRoaXMudWlUaWNrQWNjdW0gKz0gZHRTZWM7XG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy51aVRpY2tBY2N1bSA+PSAwLjEyKSB7XG4gICAgICB0aGlzLnVpVGlja0FjY3VtID0gMDtcbiAgICAgIHRoaXMudWkudXBkYXRlTGl2ZVJlYWRvdXRzKHRoaXMuc3RhdGUpO1xuICAgICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gICAgfVxuXG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKChuZXh0VHMpID0+IHRoaXMubG9vcChuZXh0VHMpKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFdpbmRvd0V2ZW50cygpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgKCkgPT4gdGhpcy5jYW52YXNSZW5kZXJlci5yZXNpemUoKSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGlmIChlLmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXRlLnBhdXNlZCA9ICF0aGlzLnN0YXRlLnBhdXNlZDtcbiAgICAgICAgdGhpcy51aS5zeW5jQWxsKHRoaXMuc3RhdGUpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJzEnKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0Q2hhcHRlcignZXBpY3ljbGVzJywgdHJ1ZSk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMicpIHtcbiAgICAgICAgdGhpcy5zZWxlY3RDaGFwdGVyKCdrZXBsZXInLCB0cnVlKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICczJykge1xuICAgICAgICB0aGlzLnNlbGVjdENoYXB0ZXIoJ2p1cGl0ZXInLCB0cnVlKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICc0Jykge1xuICAgICAgICB0aGlzLnNlbGVjdENoYXB0ZXIoJ3ZlbnVzJywgdHJ1ZSk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnbScgfHwgZS5rZXkgPT09ICdNJykge1xuICAgICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnVpLnNldE11dGVkSWNvbihtdXRlZCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyRGVidWdIYW5kbGUoKTogdm9pZCB7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZToge1xuICAgICAgICBzY3JlZW46IHRoaXMuc3RhdGUuc2NyZWVuLFxuICAgICAgICBzY29yZTogdGhpcy5zdGF0ZS5zY29yZSxcbiAgICAgICAgbGl2ZXM6IDEsXG4gICAgICAgIGNoYXB0ZXI6IHRoaXMuc3RhdGUuY2hhcHRlcixcbiAgICAgICAgc2ltVGltZURheXM6IHRoaXMuc3RhdGUuc2ltVGltZURheXMsXG4gICAgICAgIGNvbXBsZXRlZENoYXB0ZXJzOiBbLi4udGhpcy5zdGF0ZS5jb21wbGV0ZWRDaGFwdGVyc10sXG4gICAgICAgIHBsYXllcjoge1xuICAgICAgICAgIHRvb2xraXQ6IENIQVBURVJTW3RoaXMuc3RhdGUuY2hhcHRlcl0udG9vbGtpdCxcbiAgICAgICAgICBzY29yZTogdGhpcy5zdGF0ZS5zY29yZSxcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5zdGVwU2ltKGR0KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmNhbnZhc1JlbmRlcmVyLnJlbmRlcih0aGlzLnN0YXRlLCB0aGlzLnVpLmlzTG9nYm9va1Zpc2libGUoKSwgdGhpcy5yZWFsVGltZVNlYyk7XG4gICAgICAgIHRoaXMudWkudXBkYXRlTGl2ZVJlYWRvdXRzKHRoaXMuc3RhdGUpO1xuICAgICAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnN0YXRlLnBhdXNlZCA9IHRydWU7XG4gICAgICAgIHRoaXMudWkuc3luY0FsbCh0aGlzLnN0YXRlKTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zdGF0ZS5wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgdGhpcy51aS5zeW5jQWxsKHRoaXMuc3RhdGUpO1xuICAgICAgfSxcbiAgICAgIHNldENoYXB0ZXI6IChjaDogQ2hhcHRlcklkKSA9PiB7XG4gICAgICAgIGlmICghdGhpcy5zdGF0ZS51bmxvY2tlZENoYXB0ZXJzLmluY2x1ZGVzKGNoKSkge1xuICAgICAgICAgIHRoaXMuc3RhdGUudW5sb2NrZWRDaGFwdGVycy5wdXNoKGNoKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnNlbGVjdENoYXB0ZXIoY2gsIGZhbHNlKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1dpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2NyZWVuID0gdGhpcy5zdGF0ZS5zY3JlZW47XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2NvcmUgPSB0aGlzLnN0YXRlLnNjb3JlO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmNoYXB0ZXIgPSB0aGlzLnN0YXRlLmNoYXB0ZXI7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2ltVGltZURheXMgPSBNYXRoLnJvdW5kKHRoaXMuc3RhdGUuc2ltVGltZURheXMgKiAxMCkgLyAxMDtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5jb21wbGV0ZWRDaGFwdGVycyA9IFsuLi50aGlzLnN0YXRlLmNvbXBsZXRlZENoYXB0ZXJzXTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5wbGF5ZXIgPSB7XG4gICAgICB0b29sa2l0OiBDSEFQVEVSU1t0aGlzLnN0YXRlLmNoYXB0ZXJdLnRvb2xraXQsXG4gICAgICBzY29yZTogdGhpcy5zdGF0ZS5zY29yZSxcbiAgICB9O1xuICB9XG59XG5cbmRvY3VtZW50LmZvbnRzLnJlYWR5LnRoZW4oKCkgPT4ge1xuICBuZXcgSGVsaW9jZW50cmljT2JzZXJ2YXRvcnlHYW1lKCk7XG59KTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxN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
