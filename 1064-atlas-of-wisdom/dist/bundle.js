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
  var TRACKS = {
    bgm: "assets/audio/bgm_house_of_wisdom.mp3",
    brass_click: "assets/audio/brass_click.wav",
    light_chime: "assets/audio/light_chime.wav",
    parchment_flip: "assets/audio/parchment_flip.wav",
    puzzle_solve: "assets/audio/puzzle_solve.wav",
    sundown_tick: "assets/audio/sundown_tick.wav",
    tile_snap: "assets/audio/tile_snap.wav",
    error_thud: "assets/audio/error_thud.wav"
  };
  var AtlasAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "atlas_of_wisdom_mute",
        defaultSfxMinGapMs: 55
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.manager.load(TRACKS);
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 700 });
      }
    }
    play(key, opts) {
      this.manager.unlock();
      this.manager.playSfx(key, opts);
    }
    toggleMute() {
      this.manager.unlock();
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };

  // src/data/missions.ts
  var MISSIONS = [
    {
      id: 1,
      city: "Baghdad \xB7 House of Wisdom",
      title: "The Baghdad Sunset Calibration",
      eraNote: "Align the darkroom optics, brass astrolabe, and degree scale before night settles over the Tigris.",
      sundownSeconds: 150,
      optics: {
        dualLamp: false,
        targetAperture: 0.34,
        targetScreenDist: 0.62,
        targetLampY: 0,
        targetMagnification: 1,
        tolerance: 0.11,
        prompt: "Test the straight-line light hypothesis, then tune the pinhole aperture and screen distance to project a crisp inverted flame."
      },
      astrolabe: {
        cityLatitude: 33,
        targetAltitudeDeg: 34,
        targetReteDeg: 120,
        constellationName: "The Navigator Triangle",
        stars: [
          { name: "Vega", constellation: "Lyra", x: -0.36, y: -0.28, magnitude: 1, fact: "Bright blue-white star used as a zenith marker over Baghdad." },
          { name: "Altair", constellation: "Aquila", x: 0.34, y: 0.22, magnitude: 0.9, fact: 'Means "the flying eagle" \u2014 anchors the southern meridian.' },
          { name: "Deneb", constellation: "Cygnus", x: 0.16, y: -0.44, magnitude: 0.85, fact: "High northern beacon that completes the summer navigation triangle." }
        ],
        prompt: "Rotate the brass Alidade to 34\xB0 solar altitude and align the Rete to 120\xB0 before dusk, then lock 3 navigation stars."
      },
      algebra: {
        b: 6,
        c: 16,
        solutionX: 2,
        cornerChoices: [6, 9, 12],
        rootChoices: [2, 3, 5],
        unitLabel: "mm degree-notch spacing",
        prompt: "Complete the geometric square for x\xB2 + 6x = 16 to find the exact brass rim spacing (x)."
      }
    },
    {
      id: 2,
      city: "Cairo \xB7 Citadel Darkroom",
      title: "The Cairo Empirical Proof",
      eraNote: "Prove with dual lamps that light rays cross in straight lines, calibrate for Cairo latitude, and compute Vernier spacing.",
      sundownSeconds: 135,
      optics: {
        dualLamp: true,
        targetAperture: 0.3,
        targetScreenDist: 0.74,
        targetLampY: 0.18,
        targetMagnification: 1.25,
        tolerance: 0.1,
        prompt: "Observe dual-lamp straight-line crossing: focus both inverted flames cleanly onto the vellum screen."
      },
      astrolabe: {
        cityLatitude: 30,
        targetAltitudeDeg: 26,
        targetReteDeg: 215,
        constellationName: "The Nile Caravan Stars",
        stars: [
          { name: "Sirius", constellation: "Canis Major", x: 0.38, y: 0.34, magnitude: 1, fact: "Brightest star in the night sky \u2014 guides Nile river navigation." },
          { name: "Rigel", constellation: "Orion", x: -0.3, y: 0.24, magnitude: 0.92, fact: "Brilliant blue supergiant marking the southwestern corner of Orion." },
          { name: "Betelgeuse", constellation: "Orion", x: -0.14, y: -0.3, magnitude: 0.88, fact: "Warm amber star easy to spot through Cairo desert twilight." }
        ],
        prompt: "Set the Alidade to 26\xB0 and align the Rete to 215\xB0 for Cairo (30\xB0 N), then chart the Nile Caravan Stars."
      },
      algebra: {
        b: 8,
        c: 20,
        solutionX: 2,
        cornerChoices: [8, 16, 24],
        rootChoices: [2, 4, 6],
        unitLabel: "mm Vernier scale spacing",
        prompt: "Complete the geometric square for x\xB2 + 8x = 20 to compute the Vernier sighting spacing (x)."
      }
    },
    {
      id: 3,
      city: "Baghdad & Cairo \xB7 Grand Atlas",
      title: "The Grand Atlas Trial",
      eraNote: "Master all three stations against a swift twilight to seal the House of Wisdom celestial atlas.",
      sundownSeconds: 120,
      optics: {
        dualLamp: true,
        targetAperture: 0.28,
        targetScreenDist: 0.82,
        targetLampY: -0.16,
        targetMagnification: 1.45,
        tolerance: 0.09,
        prompt: "Achieve high-magnification focus with the dual lamps to record exact optical ray geometry."
      },
      astrolabe: {
        cityLatitude: 32,
        targetAltitudeDeg: 19,
        targetReteDeg: 305,
        constellationName: "The North Star Crown",
        stars: [
          { name: "Polaris", constellation: "Ursa Minor", x: 0.02, y: -0.06, magnitude: 0.95, fact: "Sits near the celestial north pole \u2014 its altitude equals your latitude!" },
          { name: "Caph", constellation: "Cassiopeia", x: -0.42, y: -0.22, magnitude: 0.85, fact: "Points directly across the polar circle for desert wayfinding." },
          { name: "Aldebaran", constellation: "Taurus", x: 0.4, y: 0.28, magnitude: 0.9, fact: 'Means "the follower" \u2014 trails the Pleiades across the night sky.' }
        ],
        prompt: "Beat the swift sunset: set Alidade to 19\xB0 and Rete to 305\xB0, then lock Polaris and the northern stars."
      },
      algebra: {
        b: 10,
        c: 39,
        solutionX: 3,
        cornerChoices: [10, 20, 25],
        rootChoices: [3, 5, 8],
        unitLabel: "mm master rim spacing",
        prompt: "Complete the geometric square for x\xB2 + 10x = 39 to engrave the master astrolabe rim (x)."
      }
    }
  ];
  var TUTORIAL_STEPS = [
    {
      kicker: "Welcome \xB7 House of Wisdom",
      title: "Greetings, Young Scholar!",
      body: "I am Master Zayd, Archivist of the House of Wisdom. Tonight we are completing our celestial atlas linking Baghdad and Cairo. You will work across three hands-on bench stations: Optics, the Brass Astrolabe, and Geometric Algebra.",
      tip: "You can switch between stations at any time using the golden tabs at the top of the screen."
    },
    {
      kicker: "Step 2 \xB7 Racing the Setting Sun",
      title: "Watch the Sundown Timer",
      body: "The sun is sinking toward the horizon! Try to calibrate the Brass Astrolabe before sunset to earn a Golden Hour Bonus. When dusk falls, the observatory sky turns to starlight so you can chart constellations.",
      tip: "No need to panic if night falls early \u2014 you can still finish every station and complete the mission!"
    },
    {
      kicker: "Step 3 \xB7 Real Science & Math",
      title: "Experiment, Measure, and Prove",
      body: "Every station mirrors a real historical breakthrough: proving light travels in straight lines, measuring star angles to find your location, and solving equations with physical geometric squares. Open the Glossary anytime for plain-English definitions.",
      tip: "Ready to begin? Let us light the darkroom lamp and start Station 1!"
    }
  ];
  var CONCEPT_CARDS = {
    optics: {
      id: "optics",
      kicker: "Station 1 \xB7 Empirical Optics",
      title: "The Camera Obscura & Straight-Line Light",
      summary: 'For centuries, people argued over whether our eyes shoot out invisible "eye-beams" to see, or whether light travels from objects into our eyes.',
      plainEnglish: 'A Camera Obscura ("dark room") has one tiny pinhole. Light rays travel in straight lines: rays from the top of the flame angle downward through the pinhole, and rays from the bottom angle upward \u2014 projecting a sharp upside-down image!',
      realWorld: "This exact principle is how modern digital cameras, telescopes, and even the human eye lens work today \u2014 and testing ideas with controlled experiments became the foundation of the scientific method.",
      steps: [
        '1. Pick a hypothesis ("Eye-Beam" vs. "Straight-Line Light") and run the darkroom test.',
        "2. Adjust the Pinhole Aperture (too wide = blurry; too small = dim) and Screen Distance until Focus reaches 90%+.",
        '3. Click "Record Proof" once the inverted projection locks in!'
      ]
    },
    astrolabe: {
      id: "astrolabe",
      kicker: "Station 2 \xB7 Celestial Navigation",
      title: "The Brass Astrolabe",
      summary: 'An astrolabe is a handheld brass "sky computer" used across medieval Baghdad, Cairo, and sea voyages to tell time and find latitude.',
      plainEnglish: "You aim the rotating sighting bar (Alidade) at the sun or a star to measure its height above the horizon (Altitude in degrees), then spin the pierced star wheel (Rete) to match the sky.",
      realWorld: "Measuring star altitude is the ancestor of nautical sextants and modern spacecraft star-trackers!",
      steps: [
        "1. Drag directly on the brass astrolabe (or use the dial buttons) to align the Alidade to the target degree.",
        "2. Rotate the golden Rete ring to match the target azimuth angle before the sun sets.",
        '3. Click "Lock Calibration" to switch to the Nighttime Starlight Chart!'
      ]
    },
    starlight: {
      id: "starlight",
      kicker: "Station 2B \xB7 Nighttime Navigation",
      title: "Starlight Constellation Chart",
      summary: "Now that twilight has deepened, bright navigation stars shine above the observatory dome.",
      plainEnglish: "By centering the golden sighting reticle on three known stars, scholars confirm their exact compass heading and latitude coordinates.",
      realWorld: "Before GPS satellites, travelers across deserts and oceans relied on star charts and the altitude of Polaris to know how far north they were.",
      steps: [
        "1. Click or tap the highlighted pulsing navigation star on the cobalt sky dome.",
        "2. Lock all three constellation stars in sequence to chart the celestial triangle!"
      ]
    },
    algebra: {
      id: "algebra",
      kicker: "Station 3 \xB7 Al-Jabr (Geometric Algebra)",
      title: "Completing the Square",
      summary: "Long before modern algebraic symbols, House of Wisdom mathematicians solved equations like x\xB2 + 6x = 16 by literally building geometric squares!",
      plainEnglish: "Take an x\xB2 square and split the bx rectangle into two equal halves (b/2 by x), placing one on the right and one on the bottom. A small square corner is missing \u2014 add (b/2)\xB2 to both sides to make one big perfect square!",
      realWorld: "Completing the square is used in engineering, physics trajectories, computer graphics curves, and precision instrument engraving.",
      steps: [
        "1. Place the cobalt x\xB2 square and both gold (b/2)x rectangles onto the blueprint grid (click/tap a piece or drag it).",
        "2. Choose the exact missing corner square (b/2)\xB2 to complete the big square.",
        "3. Solve for x to engrave the astrolabe scale spacing!"
      ]
    }
  };
  var GLOSSARY = [
    {
      term: "Camera Obscura",
      station: "Optics",
      definition: 'Latin for "dark room." A darkened box or room with a tiny pinhole that projects an upside-down image of the bright outside scene onto the opposite wall.'
    },
    {
      term: "Empirical Method",
      station: "Optics",
      definition: "Testing an idea with careful, repeatable experiments and measurements rather than guessing. If a test disproves a theory, we update our model!"
    },
    {
      term: "Aperture",
      station: "Optics",
      definition: "The size of the opening that lets light through. A wide aperture lets in lots of light but blurs the image; a small aperture makes a sharper picture."
    },
    {
      term: "Astrolabe",
      station: "Astrolabe",
      definition: "A precision brass disk modeling the night sky. Scholars used it to measure the height of the sun and stars, tell time, and navigate."
    },
    {
      term: "Alidade",
      station: "Astrolabe",
      definition: "The rotating brass sighting rule with a pointer on each end used to measure an object's angle (altitude) above the horizon."
    },
    {
      term: "Rete",
      station: "Astrolabe",
      definition: "The ornate pierced golden star-map wheel that rotates over the astrolabe's engraved latitude plate to show how stars move across the sky."
    },
    {
      term: "Altitude (Astronomy)",
      station: "Astrolabe",
      definition: "How high a star or the sun appears above the flat horizon, measured from 0\xB0 (horizon) to 90\xB0 (straight overhead)."
    },
    {
      term: "Completing the Square",
      station: "Algebra",
      definition: "A visual and algebraic method that turns x\xB2 + bx into a perfect square (x + b/2)\xB2 by adding the missing corner piece (b/2)\xB2 to both sides."
    },
    {
      term: "Algorithm",
      station: "Algebra",
      definition: "A clear, step-by-step recipe for solving a math or computing problem reliably every time \u2014 named after medieval Baghdad algebra treatises."
    }
  ];

  // src/stations/algebraStation.ts
  var AlgebraStation = class {
    state;
    config;
    audio;
    trayHitRects = [];
    boardSlots = {
      x2: { x: 0, y: 0, w: 0, h: 0 },
      rect1: { x: 0, y: 0, w: 0, h: 0 },
      rect2: { x: 0, y: 0, w: 0, h: 0 }
    };
    draggingTile = null;
    dragPos = { x: 0, y: 0 };
    time = 0;
    onComplete;
    onToast;
    onUiRefresh;
    constructor(config, audio, onComplete, onToast, onUiRefresh) {
      this.config = config;
      this.audio = audio;
      this.onComplete = onComplete;
      this.onToast = onToast;
      this.onUiRefresh = onUiRefresh;
      this.state = this.createInitialState();
    }
    createInitialState() {
      return {
        stage: "place_tiles",
        placedX2: false,
        placedRightRect: false,
        placedBottomRect: false,
        cornerValue: null,
        solvedX: null,
        completed: false
      };
    }
    reset(config) {
      this.config = config;
      this.state = this.createInitialState();
      this.draggingTile = null;
    }
    placeNextTile() {
      if (!this.state.placedX2) {
        this.placeTile("x2");
      } else if (!this.state.placedRightRect) {
        this.placeTile("rect1");
      } else if (!this.state.placedBottomRect) {
        this.placeTile("rect2");
      }
    }
    placeTile(id) {
      if (this.state.stage !== "place_tiles") return;
      if (id === "x2" && !this.state.placedX2) {
        this.state.placedX2 = true;
        this.audio.play("tile_snap");
      } else if (id === "rect1" && !this.state.placedRightRect) {
        this.state.placedRightRect = true;
        this.audio.play("tile_snap", { rate: 1.08 });
      } else if (id === "rect2" && !this.state.placedBottomRect) {
        this.state.placedBottomRect = true;
        this.audio.play("tile_snap", { rate: 1.16 });
      }
      if (this.state.placedX2 && this.state.placedRightRect && this.state.placedBottomRect) {
        const halfB = this.config.b / 2;
        this.state.stage = "choose_corner";
        this.audio.play("light_chime");
        this.onToast(`Great! Now find the missing ${halfB} \xD7 ${halfB} corner square to complete the big square.`);
        this.onUiRefresh();
      }
    }
    pickCorner(val) {
      if (this.state.stage !== "choose_corner") return false;
      const halfB = this.config.b / 2;
      const expected = halfB * halfB;
      if (val !== expected) {
        this.audio.play("error_thud");
        this.onToast(`Check the corner sides: ${halfB} wide by ${halfB} tall = ${halfB} \xD7 ${halfB}!`);
        return false;
      }
      this.state.cornerValue = expected;
      this.state.stage = "solve_x";
      this.audio.play("light_chime");
      const total = this.config.c + expected;
      this.onToast(`Square completed! (x + ${halfB})\xB2 = ${this.config.c} + ${expected} = ${total}. Now solve for x!`);
      this.onUiRefresh();
      return true;
    }
    pickRoot(val) {
      if (this.state.stage !== "solve_x") return false;
      if (val !== this.config.solutionX) {
        const halfB = this.config.b / 2;
        const side = Math.round(Math.sqrt(this.config.c + halfB * halfB));
        this.audio.play("error_thud");
        this.onToast(`Hint: The whole big square has side ${side}, so x + ${halfB} = ${side}!`);
        return false;
      }
      this.state.solvedX = val;
      this.state.stage = "done";
      this.state.completed = true;
      this.audio.play("puzzle_solve");
      this.onUiRefresh();
      this.onComplete(300);
      return true;
    }
    update(dt) {
      this.time += dt;
    }
    handleKey(key) {
      if (key === "Enter" || key === " ") {
        if (this.state.stage === "place_tiles") {
          this.placeNextTile();
        }
      }
    }
    onPointerDown(px, py) {
      if (this.state.stage !== "place_tiles") return;
      for (const r of this.trayHitRects) {
        if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) {
          this.draggingTile = r.id;
          this.dragPos = { x: px, y: py };
          this.audio.play("brass_click", { volume: 0.45 });
          return;
        }
      }
    }
    onPointerMove(px, py) {
      if (!this.draggingTile) return;
      this.dragPos = { x: px, y: py };
    }
    onPointerUp(px, py) {
      if (!this.draggingTile) return;
      const id = this.draggingTile;
      this.draggingTile = null;
      const slot = this.boardSlots[id];
      const tray = this.trayHitRects.find((t) => t.id === id);
      const overSlot = px >= slot.x - 40 && px <= slot.x + slot.w + 40 && py >= slot.y - 40 && py <= slot.y + slot.h + 40;
      const tappedInTray = tray && px >= tray.x && px <= tray.x + tray.w && py >= tray.y && py <= tray.y + tray.h;
      if (overSlot || tappedInTray) {
        this.placeTile(id);
      }
    }
    render(ctx, width, height) {
      const topSafe = Math.min(108, Math.max(78, height * 0.14));
      const botSafe = Math.min(118, Math.max(88, height * 0.16));
      const padX = Math.max(16, Math.min(48, width * 0.04));
      const bx = padX;
      const by = topSafe;
      const bw = width - padX * 2;
      const bh = Math.max(240, height - topSafe - botSafe);
      ctx.save();
      const grad = ctx.createLinearGradient(bx, by, bx, by + bh);
      grad.addColorStop(0, "rgba(11, 29, 58, 0.92)");
      grad.addColorStop(1, "rgba(7, 19, 38, 0.96)");
      this.roundRect(ctx, bx, by, bw, bh, 16);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#D4AF37";
      ctx.stroke();
      const halfB = this.config.b / 2;
      const cornerArea = halfB * halfB;
      const totalArea = this.config.c + cornerArea;
      const fullSide = Math.round(Math.sqrt(totalArea));
      ctx.fillStyle = "#F3D27A";
      ctx.font = "700 13px SpaceMono, monospace";
      ctx.textAlign = "left";
      ctx.fillText("AL-JABR \xB7 COMPLETING THE SQUARE", bx + 20, by + 25);
      ctx.textAlign = "right";
      ctx.fillStyle = "#FFF8E6";
      ctx.font = "700 15px SpaceMono, monospace";
      let eqText = `x\xB2 + ${this.config.b}x = ${this.config.c}`;
      if (this.state.stage === "solve_x") {
        eqText = `(x + ${halfB})\xB2 = ${this.config.c} + ${cornerArea} = ${totalArea}`;
      } else if (this.state.stage === "done") {
        eqText = `x + ${halfB} = ${fullSide}  \u21D2  x = ${this.config.solutionX} mm`;
      }
      ctx.fillText(eqText, bx + bw - 20, by + 26);
      const isWide = bw > 560;
      const sqMax = Math.min(bh - 78, isWide ? bw * 0.44 : bw * 0.62, 260);
      const xSize = Math.round(sqMax * 0.62);
      const bHalfSize = Math.round(sqMax * 0.38);
      const totalSq = xSize + bHalfSize;
      const boardX = isWide ? bx + bw * 0.3 - totalSq * 0.5 : bx + bw * 0.5 - totalSq * 0.5;
      const boardY = by + 48 + Math.max(0, (bh - 66 - totalSq) * 0.42);
      this.boardSlots = {
        x2: { x: boardX, y: boardY, w: xSize, h: xSize },
        rect1: { x: boardX + xSize + 4, y: boardY, w: bHalfSize, h: xSize },
        rect2: { x: boardX, y: boardY + xSize + 4, w: xSize, h: bHalfSize }
      };
      const cornerSlot = { x: boardX + xSize + 4, y: boardY + xSize + 4, w: bHalfSize, h: bHalfSize };
      ctx.fillStyle = "rgba(246, 236, 212, 0.08)";
      ctx.strokeStyle = "rgba(212, 175, 55, 0.35)";
      ctx.lineWidth = 1.5;
      this.roundRect(ctx, boardX - 10, boardY - 10, totalSq + 24, totalSq + 24, 10);
      ctx.fill();
      ctx.stroke();
      const drawSlotOutline = (r, label, highlight = false) => {
        ctx.save();
        ctx.setLineDash([6, 4]);
        ctx.strokeStyle = highlight ? "#F3D27A" : "rgba(243, 210, 122, 0.45)";
        ctx.lineWidth = highlight ? 2.5 : 1.5;
        ctx.strokeRect(r.x, r.y, r.w, r.h);
        ctx.setLineDash([]);
        ctx.fillStyle = highlight ? "#F3D27A" : "rgba(230, 213, 174, 0.55)";
        ctx.font = "700 13px SpaceMono, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, r.x + r.w * 0.5, r.y + r.h * 0.5);
        ctx.restore();
      };
      if (this.state.placedX2) {
        this.drawTile(ctx, this.boardSlots.x2, "#1E4A8A", "#7AB4FF", "x\xB2", "x \xD7 x");
      } else {
        drawSlotOutline(this.boardSlots.x2, "Place x\xB2");
      }
      if (this.state.placedRightRect) {
        this.drawTile(ctx, this.boardSlots.rect1, "#9E781C", "#F3D27A", `${halfB}x`, `${halfB} \xD7 x`);
      } else {
        drawSlotOutline(this.boardSlots.rect1, `${halfB}x`);
      }
      if (this.state.placedBottomRect) {
        this.drawTile(ctx, this.boardSlots.rect2, "#9E781C", "#F3D27A", `${halfB}x`, `x \xD7 ${halfB}`);
      } else {
        drawSlotOutline(this.boardSlots.rect2, `${halfB}x`);
      }
      if (this.state.cornerValue !== null) {
        this.drawTile(ctx, cornerSlot, "#247555", "#9EE6C4", `+${this.state.cornerValue}`, `${halfB}\xD7${halfB}`);
      } else {
        const pulse = this.state.stage === "choose_corner" && Math.sin(this.time * 6) > 0;
        drawSlotOutline(cornerSlot, `${halfB}\xD7${halfB} = ?`, pulse || this.state.stage === "choose_corner");
      }
      ctx.fillStyle = "#F3D27A";
      ctx.font = "700 12px SpaceMono, monospace";
      ctx.textAlign = "center";
      ctx.fillText("x", boardX + xSize * 0.5, boardY - 14);
      ctx.fillText(`${halfB}`, boardX + xSize + 4 + bHalfSize * 0.5, boardY - 14);
      ctx.textAlign = "right";
      ctx.fillText("x", boardX - 14, boardY + xSize * 0.5 + 4);
      ctx.fillText(`${halfB}`, boardX - 14, boardY + xSize + 4 + bHalfSize * 0.5 + 4);
      this.trayHitRects = [];
      if (isWide) {
        const rx = bx + bw * 0.58;
        const rw = bw * 0.38;
        const ry = by + 48;
        const rh = bh - 68;
        ctx.fillStyle = "rgba(246, 236, 212, 0.06)";
        ctx.strokeStyle = "rgba(212, 175, 55, 0.35)";
        ctx.lineWidth = 1.5;
        this.roundRect(ctx, rx, ry, rw, rh, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#F3D27A";
        ctx.font = "700 12px SpaceMono, monospace";
        ctx.textAlign = "left";
        if (this.state.stage === "place_tiles") {
          ctx.fillText("GEOMETRIC TILES (TAP OR DRAG)", rx + 14, ry + 24);
          const tileItems = [
            { id: "x2", placed: this.state.placedX2, label: "x\xB2 Square", sub: "Area = x \xD7 x", bg: "#1E4A8A", border: "#7AB4FF" },
            { id: "rect1", placed: this.state.placedRightRect, label: `${halfB}x Bar (Right)`, sub: `Half of ${this.config.b}x`, bg: "#9E781C", border: "#F3D27A" },
            { id: "rect2", placed: this.state.placedBottomRect, label: `${halfB}x Bar (Bottom)`, sub: `Half of ${this.config.b}x`, bg: "#9E781C", border: "#F3D27A" }
          ];
          const cardH = Math.min(54, (rh - 54) / 3 - 8);
          tileItems.forEach((item, i) => {
            const cy = ry + 38 + i * (cardH + 10);
            const rect = { x: rx + 14, y: cy, w: rw - 28, h: cardH };
            if (!item.placed) {
              this.trayHitRects.push({ id: item.id, ...rect });
              this.drawTile(ctx, rect, item.bg, item.border, item.label, item.sub);
            } else {
              ctx.fillStyle = "rgba(47, 138, 103, 0.22)";
              ctx.strokeStyle = "rgba(158, 230, 196, 0.45)";
              this.roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 8);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = "#9EE6C4";
              ctx.font = "700 13px Spectral, serif";
              ctx.textAlign = "center";
              ctx.textBaseline = "middle";
              ctx.fillText(`\u2713 ${item.label} Placed`, rect.x + rect.w * 0.5, rect.y + rect.h * 0.5);
            }
          });
        } else {
          ctx.fillText("ALGEBRAIC BALANCE", rx + 14, ry + 24);
          ctx.fillStyle = "#FFF8E6";
          ctx.font = "400 15px Spectral, serif";
          ctx.textAlign = "left";
          const lines = this.state.stage === "choose_corner" ? [
            `Current area: x\xB2 + ${this.config.b}x = ${this.config.c}`,
            `Missing corner: ${halfB} \xD7 ${halfB}`,
            `Pick the corner area below`,
            `to complete the big square!`
          ] : this.state.stage === "solve_x" ? [
            `Perfect square formed:`,
            `(x + ${halfB})\xB2 = ${this.config.c} + ${cornerArea} = ${totalArea}`,
            `Square root of ${totalArea} is ${fullSide}.`,
            `So x + ${halfB} = ${fullSide}. Pick x below!`
          ] : [
            `Proof Complete!`,
            `x = ${this.config.solutionX} ${this.config.unitLabel}`,
            `Your astrolabe rim notches`,
            `are engraved with precision!`
          ];
          lines.forEach((ln, idx) => {
            ctx.fillText(ln, rx + 14, ry + 54 + idx * 24);
          });
        }
      }
      if (this.draggingTile) {
        const label = this.draggingTile === "x2" ? "x\xB2" : `${halfB}x`;
        const bg = this.draggingTile === "x2" ? "#1E4A8A" : "#9E781C";
        const border = this.draggingTile === "x2" ? "#7AB4FF" : "#F3D27A";
        this.drawTile(
          ctx,
          { x: this.dragPos.x - 42, y: this.dragPos.y - 26, w: 84, h: 52 },
          bg,
          border,
          label,
          "Drop on mat"
        );
      }
      ctx.restore();
    }
    drawTile(ctx, r, bg, border, title, sub) {
      ctx.save();
      this.roundRect(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = border;
      ctx.stroke();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 16px SpaceMono, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(title, r.x + r.w * 0.5, r.y + r.h * 0.42);
      ctx.fillStyle = "rgba(255, 248, 230, 0.85)";
      ctx.font = "400 12px Spectral, serif";
      ctx.fillText(sub, r.x + r.w * 0.5, r.y + r.h * 0.72);
      ctx.restore();
    }
    roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }
  };

  // src/stations/astrolabeStation.ts
  var AstrolabeStation = class {
    state;
    config;
    audio;
    center = { x: 0, y: 0, r: 120 };
    dragging = false;
    lastDragAngle = 0;
    time = 0;
    bgStars = [];
    onEnterStarlight;
    onComplete;
    onToast;
    constructor(config, audio, onEnterStarlight, onComplete, onToast) {
      this.config = config;
      this.audio = audio;
      this.onEnterStarlight = onEnterStarlight;
      this.onComplete = onComplete;
      this.onToast = onToast;
      this.state = this.createInitialState(config);
      this.initBgStars();
    }
    createInitialState(config) {
      return {
        phase: "calibrate",
        activeDial: "alidade",
        alidadeDeg: Math.max(10, Math.min(78, config.targetAltitudeDeg + 22)),
        reteDeg: (config.targetReteDeg + 85) % 360,
        calibrationLocked: false,
        lockedBeforeSunset: false,
        lockedStars: 0,
        completed: false
      };
    }
    initBgStars() {
      this.bgStars = [];
      let seed = 1064;
      const rand = () => {
        seed = seed * 16807 % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let i = 0; i < 65; i++) {
        const a = rand() * Math.PI * 2;
        const dist = Math.sqrt(rand()) * 0.92;
        this.bgStars.push({
          x: Math.cos(a) * dist,
          y: Math.sin(a) * dist,
          s: 0.8 + rand() * 1.8,
          p: rand() * Math.PI * 2
        });
      }
    }
    reset(config) {
      this.config = config;
      this.state = this.createInitialState(config);
    }
    setActiveDial(dial) {
      this.state.activeDial = dial;
      this.audio.play("brass_click");
    }
    nudgeDial(deltaDeg) {
      if (this.state.phase !== "calibrate") return;
      if (this.state.activeDial === "alidade") {
        this.state.alidadeDeg = Math.max(5, Math.min(85, Math.round(this.state.alidadeDeg + deltaDeg)));
      } else {
        this.state.reteDeg = (Math.round(this.state.reteDeg + deltaDeg) % 360 + 360) % 360;
      }
      this.audio.play("brass_click", { volume: 0.55 });
    }
    isAlidadeAligned() {
      return Math.abs(this.state.alidadeDeg - this.config.targetAltitudeDeg) <= 3;
    }
    isReteAligned() {
      const diff = Math.abs((this.state.reteDeg - this.config.targetReteDeg + 540) % 360 - 180);
      return diff <= 8;
    }
    tryLockCalibration(isNight) {
      if (this.state.phase === "starlight") return true;
      if (!this.isAlidadeAligned() || !this.isReteAligned()) {
        this.audio.play("error_thud");
        this.onToast(
          `Align Alidade to ${this.config.targetAltitudeDeg}\xB0 and Rete to ${this.config.targetReteDeg}\xB0 first!`
        );
        return false;
      }
      this.state.calibrationLocked = true;
      this.state.lockedBeforeSunset = !isNight;
      this.state.phase = "starlight";
      this.audio.play("light_chime");
      this.onToast(
        !isNight ? "Golden Hour Calibration Locked! Switching to Nighttime Starlight Chart." : "Astrolabe Calibrated! Now chart the navigation stars."
      );
      this.onEnterStarlight();
      return true;
    }
    switchToStarlightAtDusk() {
      if (this.state.phase === "calibrate" && !this.state.calibrationLocked) {
        this.onToast('Dusk has fallen! Finish calibrating or click "Starlight Chart" to navigate by stars.');
      }
    }
    forceStarlightMode() {
      if (this.state.phase === "calibrate") {
        this.state.phase = "starlight";
        this.audio.play("parchment_flip");
        this.onEnterStarlight();
      }
    }
    update(dt) {
      this.time += dt;
    }
    handleKey(key, isNight) {
      if (this.state.phase === "calibrate") {
        if (key === "ArrowLeft") this.nudgeDial(-2);
        else if (key === "ArrowRight") this.nudgeDial(2);
        else if (key === "ArrowUp" || key === "ArrowDown" || key === "Tab") {
          this.setActiveDial(this.state.activeDial === "alidade" ? "rete" : "alidade");
        } else if (key === "Enter" || key === " ") {
          this.tryLockCalibration(isNight);
        }
      } else if (this.state.phase === "starlight" && !this.state.completed) {
        if (key === "Enter" || key === " ") {
          this.lockNextStar();
        }
      }
    }
    lockNextStar() {
      if (this.state.completed) return;
      const star = this.config.stars[this.state.lockedStars];
      if (!star) return;
      this.state.lockedStars += 1;
      this.audio.play("light_chime", { rate: 0.95 + this.state.lockedStars * 0.12 });
      this.onToast(`Locked ${star.name} (${star.constellation}): ${star.fact}`);
      if (this.state.lockedStars >= this.config.stars.length) {
        this.state.completed = true;
        this.audio.play("puzzle_solve");
        const bonus = this.state.lockedBeforeSunset ? 350 : 220;
        this.onComplete(bonus);
      }
    }
    onPointerDown(px, py) {
      const dx = px - this.center.x;
      const dy = py - this.center.y;
      const dist = Math.hypot(dx, dy);
      if (this.state.phase === "calibrate") {
        if (dist <= this.center.r * 1.12) {
          this.dragging = true;
          this.lastDragAngle = Math.atan2(dy, dx);
          this.state.activeDial = dist < this.center.r * 0.56 ? "alidade" : "rete";
          this.audio.play("brass_click", { volume: 0.4 });
        }
      } else if (this.state.phase === "starlight" && !this.state.completed) {
        const target = this.config.stars[this.state.lockedStars];
        if (!target) return;
        const sx = this.center.x + target.x * this.center.r * 0.88;
        const sy = this.center.y + target.y * this.center.r * 0.88;
        if (Math.hypot(px - sx, py - sy) <= Math.max(36, this.center.r * 0.22)) {
          this.lockNextStar();
        }
      }
    }
    onPointerMove(px, py) {
      if (!this.dragging || this.state.phase !== "calibrate") return;
      const dx = px - this.center.x;
      const dy = py - this.center.y;
      const angle = Math.atan2(dy, dx);
      let delta = angle - this.lastDragAngle;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      this.lastDragAngle = angle;
      const deltaDeg = delta * 180 / Math.PI;
      if (this.state.activeDial === "alidade") {
        this.state.alidadeDeg = Math.max(5, Math.min(85, this.state.alidadeDeg - deltaDeg));
      } else {
        this.state.reteDeg = ((this.state.reteDeg + deltaDeg) % 360 + 360) % 360;
      }
    }
    onPointerUp() {
      this.dragging = false;
    }
    render(ctx, width, height, assets, sundownRatio) {
      const topSafe = Math.min(108, Math.max(78, height * 0.14));
      const botSafe = Math.min(118, Math.max(88, height * 0.16));
      const availH = Math.max(220, height - topSafe - botSafe);
      const padX = Math.max(16, Math.min(48, width * 0.04));
      const bw = width - padX * 2;
      const r = Math.min(availH * 0.43, bw * 0.34, 195);
      const cx = width * 0.5;
      const cy = topSafe + availH * 0.52;
      this.center = { x: cx, y: cy, r };
      ctx.save();
      const panelW = Math.min(bw, r * 3.5);
      const panelH = availH;
      const panelX = cx - panelW * 0.5;
      const panelY = topSafe;
      const bgGrad = ctx.createLinearGradient(panelX, panelY, panelX, panelY + panelH);
      if (this.state.phase === "starlight") {
        bgGrad.addColorStop(0, "rgba(6, 15, 36, 0.94)");
        bgGrad.addColorStop(1, "rgba(11, 26, 56, 0.96)");
      } else {
        bgGrad.addColorStop(0, "rgba(11, 29, 58, 0.86)");
        bgGrad.addColorStop(1, "rgba(20, 34, 62, 0.92)");
      }
      this.roundRect(ctx, panelX, panelY, panelW, panelH, 16);
      ctx.fillStyle = bgGrad;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#D4AF37";
      ctx.stroke();
      ctx.fillStyle = "#F3D27A";
      ctx.font = "700 13px SpaceMono, monospace";
      ctx.textAlign = "left";
      ctx.fillText(
        this.state.phase === "calibrate" ? `BRASS ASTROLABE \xB7 LATITUDE ${this.config.cityLatitude}\xB0 N` : `STARLIGHT CHART \xB7 ${this.config.constellationName.toUpperCase()}`,
        panelX + 18,
        panelY + 24
      );
      if (this.state.phase === "calibrate") {
        this.renderCalibratePhase(ctx, cx, cy, r, assets, sundownRatio, panelX, panelY, panelW, panelH);
      } else {
        this.renderStarlightPhase(ctx, cx, cy, r, panelX, panelY, panelW, panelH);
      }
      ctx.restore();
    }
    renderCalibratePhase(ctx, cx, cy, r, assets, sundownRatio, panelX, panelY, panelW, panelH) {
      if (panelW > r * 2.55) {
        const sunArcX = panelX + 56;
        const sunBotY = panelY + panelH - 36;
        const sunTopY = panelY + 56;
        const sunY = sunBotY - sundownRatio * (sunBotY - sunTopY);
        ctx.strokeStyle = "rgba(243, 210, 122, 0.35)";
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(sunArcX, sunTopY);
        ctx.lineTo(sunArcX, sunBotY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = "#E58C3A";
        ctx.beginPath();
        ctx.moveTo(sunArcX - 24, sunBotY);
        ctx.lineTo(sunArcX + 24, sunBotY);
        ctx.stroke();
        const sg = ctx.createRadialGradient(sunArcX, sunY, 3, sunArcX, sunY, 22);
        sg.addColorStop(0, "#FFF5C2");
        sg.addColorStop(0.5, "#F2A93B");
        sg.addColorStop(1, "rgba(229, 107, 58, 0)");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(sunArcX, sunY, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#F3D27A";
        ctx.font = "700 10px SpaceMono, monospace";
        ctx.textAlign = "center";
        ctx.fillText("HORIZON", sunArcX, sunBotY + 14);
      }
      if (assets.astrolabeMater) {
        const drawSize = r * 2.45;
        ctx.drawImage(assets.astrolabeMater, cx - drawSize * 0.5, cy - drawSize * 0.6025, drawSize, drawSize);
      } else {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = "#0B1D3A";
        ctx.fill();
        ctx.lineWidth = 10;
        ctx.strokeStyle = "#D4AF37";
        ctx.stroke();
      }
      const targetAltRad = -this.config.targetAltitudeDeg * Math.PI / 180;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = "rgba(105, 226, 168, 0.5)";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(-Math.cos(targetAltRad) * r * 0.84, -Math.sin(targetAltRad) * r * 0.84);
      ctx.lineTo(Math.cos(targetAltRad) * r * 0.84, Math.sin(targetAltRad) * r * 0.84);
      ctx.stroke();
      ctx.setLineDash([]);
      const targetReteRad = (this.config.targetReteDeg - 90) * Math.PI / 180;
      ctx.fillStyle = "#69E2A8";
      ctx.beginPath();
      ctx.arc(Math.cos(targetReteRad) * r * 0.88, Math.sin(targetReteRad) * r * 0.88, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.rotate(this.state.reteDeg * Math.PI / 180);
      const reteAligned = this.isReteAligned();
      ctx.strokeStyle = reteAligned ? "#69E2A8" : "#F3D27A";
      ctx.lineWidth = this.state.activeDial === "rete" ? 3.2 : 2;
      ctx.beginPath();
      ctx.arc(0, -r * 0.14, r * 0.54, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const pa = i * Math.PI / 3;
        const px = Math.cos(pa) * r * 0.72;
        const py = Math.sin(pa) * r * 0.72;
        ctx.beginPath();
        ctx.moveTo(Math.cos(pa) * r * 0.44, Math.sin(pa) * r * 0.44);
        ctx.lineTo(px, py);
        ctx.stroke();
        ctx.fillStyle = i === 0 ? "#FFF4C2" : "#D4AF37";
        ctx.beginPath();
        ctx.arc(px, py, i === 0 ? 5.5 : 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = reteAligned ? "#69E2A8" : "#FFF2B2";
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.88);
      ctx.lineTo(-7, -r * 0.74);
      ctx.lineTo(7, -r * 0.74);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.save();
      const alidadeRad = -this.state.alidadeDeg * Math.PI / 180;
      ctx.rotate(alidadeRad);
      const aliAligned = this.isAlidadeAligned();
      ctx.fillStyle = aliAligned ? "rgba(105, 226, 168, 0.92)" : "rgba(243, 210, 122, 0.92)";
      ctx.strokeStyle = "#3B2B08";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-r * 0.84, 0);
      ctx.lineTo(-r * 0.72, -7);
      ctx.lineTo(r * 0.72, -7);
      ctx.lineTo(r * 0.84, 0);
      ctx.lineTo(r * 0.72, 7);
      ctx.lineTo(-r * 0.72, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FFF3C4";
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      ctx.restore();
      const aliOk = this.isAlidadeAligned();
      const reteOk = this.isReteAligned();
      ctx.textAlign = "right";
      ctx.font = "700 13px SpaceMono, monospace";
      ctx.fillStyle = aliOk ? "#69E2A8" : "#F3D27A";
      ctx.fillText(
        `ALIDADE: ${Math.round(this.state.alidadeDeg)}\xB0 / ${this.config.targetAltitudeDeg}\xB0`,
        panelX + panelW - 18,
        panelY + 24
      );
      ctx.fillStyle = reteOk ? "#69E2A8" : "#E6D5AE";
      ctx.fillText(
        `RETE: ${Math.round(this.state.reteDeg)}\xB0 / ${this.config.targetReteDeg}\xB0`,
        panelX + panelW - 18,
        panelY + 44
      );
    }
    renderStarlightPhase(ctx, cx, cy, r, panelX, panelY, panelW, _panelH) {
      const domeGrad = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r * 1.05);
      domeGrad.addColorStop(0, "#132E5C");
      domeGrad.addColorStop(0.7, "#0A1A38");
      domeGrad.addColorStop(1, "#050D1E");
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.02, 0, Math.PI * 2);
      ctx.fillStyle = domeGrad;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#D4AF37";
      ctx.stroke();
      ctx.strokeStyle = "rgba(212, 175, 55, 0.22)";
      ctx.lineWidth = 1;
      [0.33, 0.66, 0.92].forEach((f) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r * f, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.beginPath();
      ctx.moveTo(cx - r, cy);
      ctx.lineTo(cx + r, cy);
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx, cy + r);
      ctx.stroke();
      ctx.fillStyle = "#F3D27A";
      ctx.font = "700 11px SpaceMono, monospace";
      ctx.textAlign = "center";
      ctx.fillText("N", cx, cy - r + 14);
      ctx.fillText("S", cx, cy + r - 6);
      ctx.fillText("E", cx + r - 10, cy + 4);
      ctx.fillText("W", cx - r + 10, cy + 4);
      this.bgStars.forEach((st) => {
        const alpha = 0.35 + 0.45 * Math.sin(this.time * 2.4 + st.p);
        ctx.fillStyle = `rgba(235, 242, 255, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(cx + st.x * r * 0.95, cy + st.y * r * 0.95, st.s, 0, Math.PI * 2);
        ctx.fill();
      });
      if (this.state.lockedStars >= 2) {
        ctx.strokeStyle = "rgba(243, 210, 122, 0.85)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = 0; i < this.state.lockedStars; i++) {
          const s = this.config.stars[i];
          const sx = cx + s.x * r * 0.88;
          const sy = cy + s.y * r * 0.88;
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        if (this.state.lockedStars === this.config.stars.length) {
          const s0 = this.config.stars[0];
          ctx.lineTo(cx + s0.x * r * 0.88, cy + s0.y * r * 0.88);
        }
        ctx.stroke();
      }
      this.config.stars.forEach((star, idx) => {
        const sx = cx + star.x * r * 0.88;
        const sy = cy + star.y * r * 0.88;
        const isLocked = idx < this.state.lockedStars;
        const isNext = idx === this.state.lockedStars && !this.state.completed;
        if (isNext) {
          const pulse = 18 + Math.sin(this.time * 5.2) * 5;
          ctx.strokeStyle = "#F3D27A";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(sx, sy, pulse, 0, Math.PI * 2);
          ctx.stroke();
        }
        const glow = ctx.createRadialGradient(sx, sy, 2, sx, sy, isLocked ? 20 : 14);
        glow.addColorStop(0, isLocked ? "#FFFFFF" : "#FFF4C2");
        glow.addColorStop(0.45, isLocked ? "rgba(105, 226, 168, 0.8)" : "rgba(243, 210, 122, 0.7)");
        glow.addColorStop(1, "rgba(243, 210, 122, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(sx, sy, isLocked ? 20 : 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = isLocked ? "#69E2A8" : isNext ? "#FFF8D6" : "rgba(230, 213, 174, 0.72)";
        ctx.font = "700 12px Spectral, serif";
        ctx.textAlign = "center";
        ctx.fillText(isNext ? `TAP: ${star.name}` : star.name, sx, sy - 16);
      });
      ctx.textAlign = "right";
      ctx.fillStyle = "#69E2A8";
      ctx.font = "700 13px SpaceMono, monospace";
      ctx.fillText(
        `STARS LOCKED: ${this.state.lockedStars}/${this.config.stars.length}`,
        panelX + panelW - 18,
        panelY + 24
      );
    }
    roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }
  };

  // src/stations/opticsStation.ts
  var OpticsStation = class {
    state;
    config;
    audio;
    dragging = null;
    benchRect = { x: 0, y: 0, w: 0, h: 0 };
    lampPos = { x: 0, y: 0 };
    wallX = 0;
    screenX = 0;
    time = 0;
    onComplete;
    onToast;
    constructor(config, audio, onComplete, onToast) {
      this.config = config;
      this.audio = audio;
      this.onComplete = onComplete;
      this.onToast = onToast;
      this.state = {
        hypothesis: "none",
        hypothesisTested: false,
        eyebeamRefuted: false,
        aperture: 0.78,
        // starts too wide (blurry) so player sees improvement immediately
        screenDist: 0.36,
        lampY: config.dualLamp ? 0 : -0.22,
        showOscilloscope: true,
        shutterClosedTimer: 0,
        focusScore: 0,
        magnification: 1,
        completed: false
      };
      this.recomputeMetrics();
    }
    reset(config) {
      this.config = config;
      this.state = {
        hypothesis: "none",
        hypothesisTested: false,
        eyebeamRefuted: false,
        aperture: 0.78,
        screenDist: 0.36,
        lampY: config.dualLamp ? 0 : -0.22,
        showOscilloscope: true,
        shutterClosedTimer: 0,
        focusScore: 0,
        magnification: 1,
        completed: false
      };
      this.recomputeMetrics();
    }
    setHypothesis(choice) {
      this.state.hypothesis = choice;
      if (choice === "eyebeam") {
        this.state.shutterClosedTimer = 2.6;
        this.state.eyebeamRefuted = true;
        this.audio.play("error_thud");
        this.onToast("Experiment result: Blocking the pinhole erases the image even with eyes open! Eye-beam theory refuted.");
      } else if (choice === "straight_light") {
        this.state.hypothesisTested = true;
        this.state.shutterClosedTimer = 0;
        this.audio.play("light_chime");
        this.onToast("Empirical proof confirmed: Straight light rays cross the pinhole and invert the flame!");
      }
      this.recomputeMetrics();
    }
    setAperture(v) {
      this.state.aperture = Math.max(0.12, Math.min(0.95, v));
      this.recomputeMetrics();
    }
    setScreenDist(v) {
      this.state.screenDist = Math.max(0.25, Math.min(0.95, v));
      this.recomputeMetrics();
    }
    setLampY(v) {
      this.state.lampY = Math.max(-0.55, Math.min(0.55, v));
      this.recomputeMetrics();
    }
    toggleOscilloscope() {
      this.state.showOscilloscope = !this.state.showOscilloscope;
      this.audio.play("brass_click");
    }
    tryRecordProof() {
      if (this.state.completed) return true;
      if (!this.state.hypothesisTested) {
        this.audio.play("error_thud");
        this.onToast('First test the "Straight-Line Light" hypothesis to run a controlled experiment!');
        return false;
      }
      if (this.state.focusScore < 88) {
        this.audio.play("error_thud");
        this.onToast(`Focus is ${Math.round(this.state.focusScore)}% \u2014 tune Aperture & Screen Distance to 88%+!`);
        return false;
      }
      this.state.completed = true;
      this.audio.play("puzzle_solve");
      const bonus = Math.round(this.state.focusScore * 3 + (this.state.eyebeamRefuted ? 75 : 0));
      this.onComplete(bonus);
      return true;
    }
    recomputeMetrics() {
      const apDiff = Math.abs(this.state.aperture - this.config.targetAperture);
      const scDiff = Math.abs(this.state.screenDist - this.config.targetScreenDist);
      const yDiff = Math.abs(this.state.lampY - this.config.targetLampY);
      const apScore = Math.max(0, 1 - apDiff / 0.45);
      const scScore = Math.max(0, 1 - scDiff / 0.55);
      const yScore = Math.max(0, 1 - yDiff / 0.75);
      this.state.focusScore = Math.round((apScore * 0.52 + scScore * 0.36 + yScore * 0.12) * 100);
      this.state.magnification = Number((0.55 + this.state.screenDist * 1.15).toFixed(2));
    }
    update(dt) {
      this.time += dt;
      if (this.state.shutterClosedTimer > 0) {
        this.state.shutterClosedTimer = Math.max(0, this.state.shutterClosedTimer - dt);
      }
    }
    handleKey(key) {
      if (key === "ArrowLeft") {
        this.setAperture(this.state.aperture - 0.03);
        this.audio.play("brass_click", { volume: 0.45 });
      } else if (key === "ArrowRight") {
        this.setAperture(this.state.aperture + 0.03);
        this.audio.play("brass_click", { volume: 0.45 });
      } else if (key === "ArrowUp") {
        this.setLampY(this.state.lampY - 0.05);
      } else if (key === "ArrowDown") {
        this.setLampY(this.state.lampY + 0.05);
      } else if (key === "Enter" || key === " ") {
        this.tryRecordProof();
      }
    }
    onPointerDown(px, py) {
      const { x, y, w, h } = this.benchRect;
      if (px < x || px > x + w || py < y || py > y + h) return;
      if (Math.hypot(px - this.lampPos.x, py - this.lampPos.y) < 62) {
        this.dragging = "lamp";
        this.audio.play("brass_click", { volume: 0.5 });
      } else if (Math.abs(px - this.wallX) < 34) {
        this.dragging = "aperture";
        this.audio.play("brass_click", { volume: 0.5 });
      } else if (Math.abs(px - this.screenX) < 42) {
        this.dragging = "screen";
        this.audio.play("brass_click", { volume: 0.5 });
      }
    }
    onPointerMove(px, py) {
      if (!this.dragging) return;
      const { y, w, h } = this.benchRect;
      if (this.dragging === "lamp") {
        const cy = y + h * 0.52;
        const normY = (py - cy) / (h * 0.28);
        this.setLampY(normY);
      } else if (this.dragging === "aperture") {
        const cy = y + h * 0.52;
        const dist = Math.abs(py - cy) / (h * 0.22);
        this.setAperture(dist);
      } else if (this.dragging === "screen") {
        const minX = this.wallX + w * 0.14;
        const maxX = this.benchRect.x + w * 0.9;
        const t = (px - minX) / Math.max(1, maxX - minX);
        this.setScreenDist(0.25 + t * 0.7);
      }
    }
    onPointerUp() {
      this.dragging = null;
    }
    render(ctx, width, height, assets) {
      const topSafe = Math.min(108, Math.max(78, height * 0.14));
      const botSafe = Math.min(148, Math.max(122, height * 0.2));
      const padX = Math.max(16, Math.min(48, width * 0.04));
      const bx = padX;
      const by = topSafe;
      const bw = width - padX * 2;
      const bh = Math.max(240, height - topSafe - botSafe);
      this.benchRect = { x: bx, y: by, w: bw, h: bh };
      ctx.save();
      const grad = ctx.createLinearGradient(bx, by, bx, by + bh);
      grad.addColorStop(0, "rgba(9, 23, 46, 0.90)");
      grad.addColorStop(1, "rgba(5, 13, 28, 0.95)");
      this.roundRect(ctx, bx, by, bw, bh, 16);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#D4AF37";
      ctx.stroke();
      this.roundRect(ctx, bx + 6, by + 6, bw - 12, bh - 12, 12);
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(243, 210, 122, 0.25)";
      ctx.stroke();
      ctx.fillStyle = "#F3D27A";
      ctx.font = "700 13px SpaceMono, monospace";
      ctx.textAlign = "left";
      ctx.fillText("CAMERA-OBSCURA DARKROOM BENCH", bx + 20, by + 26);
      const focusColor = this.state.focusScore >= 88 ? "#69E2A8" : this.state.focusScore >= 65 ? "#F3D27A" : "#E58C3A";
      ctx.textAlign = "right";
      ctx.fillStyle = focusColor;
      ctx.font = "700 14px SpaceMono, monospace";
      ctx.fillText(`FOCUS: ${this.state.focusScore}%  \xB7  MAG: ${this.state.magnification.toFixed(2)}\xD7`, bx + bw - 20, by + 26);
      const midY = by + bh * 0.53;
      const lampX = bx + bw * 0.17;
      const lampCenterY = midY + this.state.lampY * (bh * 0.24);
      this.lampPos = { x: lampX, y: lampCenterY };
      const wallX = bx + bw * 0.48;
      this.wallX = wallX;
      const apertureHalfPx = 4 + this.state.aperture * (bh * 0.14);
      const minScreenX = wallX + bw * 0.14;
      const maxScreenX = bx + bw * 0.88;
      const screenNorm = (this.state.screenDist - 0.25) / 0.7;
      const screenX = minScreenX + screenNorm * (maxScreenX - minScreenX);
      this.screenX = screenX;
      const railY = by + bh - 34;
      ctx.strokeStyle = "rgba(212, 175, 55, 0.45)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bx + 24, railY);
      ctx.lineTo(bx + bw - 24, railY);
      ctx.stroke();
      ctx.lineWidth = 1;
      for (let i = 0; i <= 20; i++) {
        const tx = bx + 24 + (bw - 48) * i / 20;
        ctx.beginPath();
        ctx.moveTo(tx, railY - 5);
        ctx.lineTo(tx, railY + 5);
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(3, 8, 18, 0.62)";
      ctx.fillRect(wallX, by + 36, bx + bw - wallX - 10, railY - (by + 36));
      const flameOffsets = this.config.dualLamp ? [-bh * 0.12, bh * 0.12] : [0];
      const flicker = Math.sin(this.time * 11) * 1.8 + Math.cos(this.time * 17) * 1.1;
      const lampDrawH = Math.min(92, bh * 0.24);
      const lampDrawW = lampDrawH * 1.85;
      const flamePoints = [];
      flameOffsets.forEach((offY, idx) => {
        const ly = lampCenterY + offY;
        ctx.strokeStyle = "rgba(212, 175, 55, 0.55)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(lampX, ly + lampDrawH * 0.3);
        ctx.lineTo(lampX, railY);
        ctx.stroke();
        if (assets.oilLamp) {
          ctx.drawImage(assets.oilLamp, lampX - lampDrawW * 0.62, ly - lampDrawH * 0.52, lampDrawW, lampDrawH);
        } else {
          ctx.fillStyle = "#D4AF37";
          ctx.fillRect(lampX - 24, ly - 10, 48, 20);
        }
        const fx = lampX + lampDrawW * 0.21;
        const tipY = ly - lampDrawH * 0.34 + flicker * 0.6;
        const baseY = ly - lampDrawH * 0.08;
        const col = idx === 0 ? "#FFD464" : "#FF944D";
        flamePoints.push({ tipX: fx, tipY, baseY, color: col });
        const glow = ctx.createRadialGradient(fx, (tipY + baseY) * 0.5, 2, fx, (tipY + baseY) * 0.5, 42);
        glow.addColorStop(0, idx === 0 ? "rgba(255, 232, 145, 0.72)" : "rgba(255, 165, 85, 0.65)");
        glow.addColorStop(1, "rgba(255, 190, 70, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(fx, (tipY + baseY) * 0.5, 42, 0, Math.PI * 2);
        ctx.fill();
      });
      const shutterClosed = this.state.shutterClosedTimer > 0;
      const pinholeY = midY;
      const screenH = Math.min(bh * 0.62, 230);
      if (!shutterClosed) {
        flamePoints.forEach((fp) => {
          const dxToWall = Math.max(20, wallX - fp.tipX);
          const dxToScreen = screenX - wallX;
          const ratio = dxToScreen / dxToWall;
          const projTipY = pinholeY + (pinholeY - fp.tipY) * ratio;
          const projBaseY = pinholeY + (pinholeY - fp.baseY) * ratio;
          const blurSpread = Math.max(0, (this.state.aperture - 0.24) * 44);
          const dimFactor = this.state.aperture < 0.22 ? 0.45 + this.state.aperture * 2 : 1;
          ctx.save();
          ctx.globalAlpha = 0.16 * dimFactor;
          ctx.fillStyle = fp.color;
          ctx.beginPath();
          ctx.moveTo(fp.tipX, fp.tipY);
          ctx.lineTo(wallX, pinholeY - apertureHalfPx * 0.7);
          ctx.lineTo(screenX, projTipY + blurSpread * 0.5);
          ctx.lineTo(screenX, projBaseY - blurSpread * 0.5);
          ctx.lineTo(wallX, pinholeY + apertureHalfPx * 0.7);
          ctx.lineTo(fp.tipX, fp.baseY);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
          ctx.save();
          ctx.lineWidth = 1.6;
          ctx.setLineDash([6, 4]);
          ctx.strokeStyle = "rgba(255, 224, 128, 0.82)";
          ctx.beginPath();
          ctx.moveTo(fp.tipX, fp.tipY);
          ctx.lineTo(screenX, projTipY);
          ctx.stroke();
          ctx.strokeStyle = "rgba(245, 165, 82, 0.75)";
          ctx.beginPath();
          ctx.moveTo(fp.tipX, fp.baseY);
          ctx.lineTo(screenX, projBaseY);
          ctx.stroke();
          ctx.restore();
          const clampedTip = Math.max(midY - screenH * 0.46, Math.min(midY + screenH * 0.46, projTipY));
          const clampedBase = Math.max(midY - screenH * 0.46, Math.min(midY + screenH * 0.46, projBaseY));
          const projH = Math.max(10, Math.abs(clampedTip - clampedBase));
          const projMidY = (clampedTip + clampedBase) * 0.5;
          ctx.save();
          const blurPx = Math.max(0.5, blurSpread * 0.55);
          ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
          ctx.globalAlpha = Math.max(0.3, Math.min(1, dimFactor * (1 - blurSpread * 0.012)));
          const fGrad = ctx.createLinearGradient(screenX, projMidY - projH * 0.5, screenX, projMidY + projH * 0.5);
          fGrad.addColorStop(0, "#E86A28");
          fGrad.addColorStop(0.55, fp.color);
          fGrad.addColorStop(1, "#FFF9D6");
          ctx.fillStyle = fGrad;
          ctx.beginPath();
          ctx.moveTo(screenX - 10, projMidY + projH * 0.5);
          ctx.quadraticCurveTo(screenX - 22, projMidY, screenX - 10, projMidY - projH * 0.48);
          ctx.quadraticCurveTo(screenX + 2, projMidY, screenX - 10, projMidY + projH * 0.5);
          ctx.fill();
          ctx.restore();
        });
      }
      ctx.fillStyle = "#18345E";
      ctx.strokeStyle = "#D4AF37";
      ctx.lineWidth = 2;
      const topWallH = Math.max(10, pinholeY - apertureHalfPx - (by + 36));
      const botWallY = pinholeY + apertureHalfPx;
      const botWallH = Math.max(10, railY - botWallY);
      ctx.fillRect(wallX - 7, by + 36, 14, topWallH);
      ctx.strokeRect(wallX - 7, by + 36, 14, topWallH);
      ctx.fillRect(wallX - 7, botWallY, 14, botWallH);
      ctx.strokeRect(wallX - 7, botWallY, 14, botWallH);
      if (shutterClosed) {
        ctx.fillStyle = "#B8423B";
        ctx.fillRect(wallX - 9, pinholeY - apertureHalfPx - 4, 18, apertureHalfPx * 2 + 8);
        ctx.fillStyle = "#FFF5E0";
        ctx.font = "700 12px SpaceMono, monospace";
        ctx.textAlign = "center";
        ctx.fillText("SHUTTER BLOCKED \u2014 NO IMAGE!", wallX, pinholeY - apertureHalfPx - 14);
      }
      ctx.fillStyle = "#F3D27A";
      ctx.beginPath();
      ctx.arc(wallX, pinholeY - apertureHalfPx, 5, 0, Math.PI * 2);
      ctx.arc(wallX, pinholeY + apertureHalfPx, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#F3E5C2";
      ctx.strokeStyle = "#D4AF37";
      ctx.lineWidth = 2.5;
      ctx.fillRect(screenX - 5, midY - screenH * 0.5, 12, screenH);
      ctx.strokeRect(screenX - 5, midY - screenH * 0.5, 12, screenH);
      ctx.strokeStyle = "#D4AF37";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(screenX + 1, midY + screenH * 0.5);
      ctx.lineTo(screenX + 1, railY);
      ctx.stroke();
      ctx.fillStyle = "#E6D5AE";
      ctx.font = "700 11px SpaceMono, monospace";
      ctx.textAlign = "center";
      ctx.fillText("OIL LAMP (DRAG)", lampX, railY + 18);
      ctx.fillText("PINHOLE IRIS", wallX, railY + 18);
      ctx.fillText("VELLUM SCREEN", screenX, railY + 18);
      if (!shutterClosed) {
        ctx.fillStyle = this.state.focusScore >= 88 ? "#69E2A8" : "#F3D27A";
        ctx.font = "700 12px Spectral, serif";
        ctx.textAlign = "center";
        ctx.fillText("Inverted Image", screenX - 12, midY - screenH * 0.5 - 10);
      }
      if (this.state.showOscilloscope && bw > 480) {
        const ow = 176;
        const oh = 56;
        const ox = bx + 16;
        const oy = by + 38;
        ctx.fillStyle = "rgba(6, 16, 34, 0.88)";
        ctx.strokeStyle = "rgba(212, 175, 55, 0.55)";
        ctx.lineWidth = 1;
        this.roundRect(ctx, ox, oy, ow, oh, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#F3D27A";
        ctx.font = "700 9px SpaceMono, monospace";
        ctx.textAlign = "left";
        ctx.fillText("RAY SHARPNESS WAVE", ox + 8, oy + 13);
        ctx.beginPath();
        const sharpness = 0.25 + this.state.focusScore / 100 * 1.4;
        for (let i = 0; i <= 40; i++) {
          const u = i / 40;
          const xPos = ox + 8 + u * (ow - 16);
          const centered = (u - 0.5) * 4.5 * sharpness;
          const bell = Math.exp(-centered * centered);
          const ripple = Math.sin(u * 22 + this.time * 5) * (1 - this.state.focusScore / 100) * 4;
          const yPos = oy + oh - 10 - bell * 28 + ripple;
          if (i === 0) ctx.moveTo(xPos, yPos);
          else ctx.lineTo(xPos, yPos);
        }
        ctx.strokeStyle = focusColor;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();
    }
    roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }
  };

  // src/ui/overlays.ts
  var OverlayManager = class {
    container;
    toastEl;
    toastTimer = null;
    tutorialStep = 0;
    callbacks;
    constructor(callbacks) {
      this.container = document.getElementById("overlay-layer");
      this.toastEl = document.getElementById("toast-banner");
      this.callbacks = callbacks;
    }
    isOpen() {
      return !this.container.classList.contains("hidden");
    }
    hide() {
      this.container.classList.add("hidden");
      this.container.innerHTML = "";
    }
    showToast(message, durationMs = 3400) {
      this.toastEl.textContent = message;
      this.toastEl.classList.add("show");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.toastEl.classList.remove("show");
      }, durationMs);
    }
    showTitle(highScore, completedCount) {
      this.container.classList.remove("hidden");
      this.container.innerHTML = `
      <div class="title-card" role="dialog" aria-labelledby="atlas-title">
        <div class="ornate-divider">House of Wisdom \xB7 Baghdad &amp; Cairo</div>
        <h1 class="game-title" id="atlas-title">Atlas of Wisdom</h1>
        <p class="game-subtitle">
          Race the setting sun as a medieval scholar! Master camera-obscura optics, calibrate brass astrolabes for starlight navigation, and solve geometric completing-the-square puzzles.
        </p>
        <div class="station-pills">
          <span class="station-pill">1 \xB7 Camera-Obscura Optics</span>
          <span class="station-pill">2 \xB7 Brass Astrolabe &amp; Stars</span>
          <span class="station-pill">3 \xB7 Completing the Square</span>
        </div>
        <div class="title-actions">
          <button class="primary-cta" id="btn-start-play" type="button">Begin Expedition</button>
          ${completedCount > 0 ? `<button class="action-btn secondary" id="btn-quick-start" type="button">Skip Intro</button>` : ""}
        </div>
        ${highScore > 0 ? `<div style="margin-top:14px;font-family:'SpaceMono',monospace;font-size:12px;color:#F3D27A;">BEST SCHOLAR SCORE: ${highScore} \xB7 MISSIONS SEALED: ${completedCount}/${MISSIONS.length}</div>` : ""}
      </div>
    `;
      document.getElementById("btn-start-play")?.addEventListener("click", () => {
        this.callbacks.onStartGame(false);
      });
      document.getElementById("btn-quick-start")?.addEventListener("click", () => {
        this.callbacks.onStartGame(true);
      });
    }
    showTutorial(stepIndex = 0) {
      this.tutorialStep = Math.max(0, Math.min(TUTORIAL_STEPS.length - 1, stepIndex));
      const step = TUTORIAL_STEPS[this.tutorialStep];
      const isLast = this.tutorialStep === TUTORIAL_STEPS.length - 1;
      this.container.classList.remove("hidden");
      this.container.innerHTML = `
      <div class="vellum-modal" role="dialog" aria-labelledby="tut-title">
        <div class="vellum-header">
          <img class="mentor-avatar" src="assets/sprites/mentor_scholar.png" alt="Master Zayd" />
          <div>
            <div class="vellum-kicker">${step.kicker}</div>
            <h2 class="vellum-title" id="tut-title">${step.title}</h2>
          </div>
        </div>
        <div class="vellum-body">
          <p>${step.body}</p>
          <div class="callout-box gold">
            <strong>Scholar's Tip:</strong> ${step.tip}
          </div>
        </div>
        <div class="vellum-footer">
          <span class="step-indicator">INTRO ${this.tutorialStep + 1} / ${TUTORIAL_STEPS.length}</span>
          <div style="display:flex;gap:8px;">
            <button class="action-btn secondary" id="btn-tut-skip" type="button">Skip</button>
            <button class="action-btn" id="btn-tut-next" type="button">${isLast ? "Enter Observatory" : "Next"}</button>
          </div>
        </div>
      </div>
    `;
      document.getElementById("btn-tut-skip")?.addEventListener("click", () => {
        this.callbacks.onFinishTutorial();
      });
      document.getElementById("btn-tut-next")?.addEventListener("click", () => {
        if (isLast) {
          this.callbacks.onFinishTutorial();
        } else {
          this.showTutorial(this.tutorialStep + 1);
        }
      });
    }
    showConcept(conceptId) {
      const card = CONCEPT_CARDS[conceptId];
      if (!card) return;
      this.container.classList.remove("hidden");
      this.container.innerHTML = `
      <div class="vellum-modal" role="dialog" aria-labelledby="concept-title">
        <div class="vellum-header">
          <img class="mentor-avatar" src="assets/sprites/mentor_scholar.png" alt="Master Zayd" />
          <div>
            <div class="vellum-kicker">${card.kicker}</div>
            <h2 class="vellum-title" id="concept-title">${card.title}</h2>
          </div>
        </div>
        <div class="vellum-body">
          <p>${card.summary}</p>
          <div class="callout-box">
            <strong>In Plain English:</strong> ${card.plainEnglish}
          </div>
          <div class="callout-box gold">
            <strong>Real-World Connection:</strong> ${card.realWorld}
          </div>
          <p style="margin-bottom:4px;"><strong>How to Complete This Station:</strong></p>
          ${card.steps.map((s) => `<p style="margin:0 0 4px 8px;">${s}</p>`).join("")}
        </div>
        <div class="vellum-footer">
          <span class="step-indicator">MASTER ZAYD'S FIELD GUIDE</span>
          <button class="action-btn" id="btn-concept-ok" type="button">Got It \u2014 Start Bench</button>
        </div>
      </div>
    `;
      document.getElementById("btn-concept-ok")?.addEventListener("click", () => {
        this.callbacks.onDismissModal();
      });
    }
    showGlossary() {
      this.container.classList.remove("hidden");
      this.container.innerHTML = `
      <div class="vellum-modal" role="dialog" aria-labelledby="glossary-title">
        <div class="vellum-header">
          <img class="mentor-avatar" src="assets/sprites/mentor_scholar.png" alt="Master Zayd" />
          <div>
            <div class="vellum-kicker">House of Wisdom Reference</div>
            <h2 class="vellum-title" id="glossary-title">Scholar's Plain-English Glossary</h2>
          </div>
        </div>
        <div class="vellum-body">
          <div class="glossary-grid">
            ${GLOSSARY.map(
        (g) => `
              <div class="glossary-item">
                <div class="glossary-term">${g.term} <span style="font-size:11px;color:#8A6512;font-family:'SpaceMono',monospace;">(${g.station})</span></div>
                <div class="glossary-def">${g.definition}</div>
              </div>
            `
      ).join("")}
          </div>
        </div>
        <div class="vellum-footer">
          <span class="step-indicator">${GLOSSARY.length} KEY TERMS</span>
          <button class="action-btn" id="btn-glossary-close" type="button">Return to Bench</button>
        </div>
      </div>
    `;
      document.getElementById("btn-glossary-close")?.addEventListener("click", () => {
        this.callbacks.onDismissModal();
      });
    }
    showMissionComplete(mission, missionIndex, score, sundownLeft, isGrandVictory) {
      this.container.classList.remove("hidden");
      const hasNext = missionIndex < MISSIONS.length - 1;
      const mins = Math.floor(sundownLeft / 60);
      const secs = Math.floor(sundownLeft % 60);
      const timeStr = sundownLeft > 0 ? `${mins}:${secs.toString().padStart(2, "0")} left` : "Starlight Finish";
      this.container.innerHTML = `
      <div class="vellum-modal" role="dialog" aria-labelledby="win-title">
        <div class="vellum-header">
          <img class="mentor-avatar" src="assets/sprites/mentor_scholar.png" alt="Master Zayd" />
          <div>
            <div class="vellum-kicker">${isGrandVictory ? "GRAND ATLAS SEALED" : `MISSION ${mission.id} COMPLETE`}</div>
            <h2 class="vellum-title" id="win-title">${isGrandVictory ? "Master Scholar of the House of Wisdom!" : mission.title}</h2>
          </div>
        </div>
        <div class="vellum-body">
          <p>
            ${isGrandVictory ? "Magnificent! You united empirical optics, celestial astrolabe navigation, and geometric completing-the-square algebra across both Baghdad and Cairo." : `Splendid work in ${mission.city}! All three bench stations are recorded in the golden atlas.`}
          </p>
          <div class="score-grid">
            <div class="score-card">
              <div class="score-card-label">Scholar Score</div>
              <div class="score-card-val">${score}</div>
            </div>
            <div class="score-card">
              <div class="score-card-label">Sundown Timing</div>
              <div class="score-card-val">${timeStr}</div>
            </div>
            <div class="score-card">
              <div class="score-card-label">Scale Spacing</div>
              <div class="score-card-val">x = ${mission.algebra.solutionX} mm</div>
            </div>
          </div>
          <div class="callout-box gold">
            <strong>Discoveries Logged:</strong> Straight-line inverted optics \xB7 ${mission.astrolabe.constellationName} coordinates \xB7 Geometric solution to x\xB2 + ${mission.algebra.b}x = ${mission.algebra.c}.
          </div>
        </div>
        <div class="vellum-footer">
          <button class="action-btn secondary" id="btn-replay-mission" type="button">Replay Mission</button>
          <div style="display:flex;gap:8px;">
            ${hasNext ? `<button class="action-btn" id="btn-next-mission" type="button">Next Mission \u2192</button>` : `<button class="action-btn" id="btn-restart-atlas" type="button">Play Again from Mission 1</button>`}
          </div>
        </div>
      </div>
    `;
      document.getElementById("btn-replay-mission")?.addEventListener("click", () => {
        this.callbacks.onReplayMission();
      });
      document.getElementById("btn-next-mission")?.addEventListener("click", () => {
        this.callbacks.onNextMission();
      });
      document.getElementById("btn-restart-atlas")?.addEventListener("click", () => {
        this.callbacks.onSelectMission(0);
      });
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    completedMissions: [],
    highScore: 0,
    seenConcepts: [],
    tutorialDone: false
  };
  function loadImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }
  var AtlasOfWisdomApp = class {
    canvas;
    ctx;
    hudLayer;
    controlsBar;
    objectiveBanner;
    audio;
    overlays;
    assets = {
      observatoryBg: null,
      mentorPortrait: null,
      oilLamp: null,
      astrolabeMater: null
    };
    saveData = structuredClone(DEFAULT_SAVE);
    screen = "title";
    paused = false;
    missionIndex = 0;
    activeStation = "optics";
    score = 0;
    sundownRemaining = MISSIONS[0].sundownSeconds;
    isNight = false;
    lastTickSecond = -1;
    completedStations = {
      optics: false,
      astrolabe: false,
      algebra: false
    };
    optics;
    astrolabe;
    algebra;
    width = 1280;
    height = 720;
    dpr = 1;
    animTime = 0;
    lastFrameMs = 0;
    rafId = 0;
    lastGamepadPoll = 0;
    titleStars = [];
    constructor() {
      this.canvas = document.getElementById("game-canvas");
      this.ctx = this.canvas.getContext("2d");
      this.hudLayer = document.getElementById("hud-layer");
      this.controlsBar = document.getElementById("station-controls");
      this.objectiveBanner = document.getElementById("objective-banner");
      this.audio = new AtlasAudio();
      this.overlays = new OverlayManager({
        onStartGame: (skipTutorial) => this.handleStartGame(skipTutorial),
        onFinishTutorial: () => this.finishTutorial(),
        onDismissModal: () => this.dismissModal(),
        onNextMission: () => this.startMission(Math.min(MISSIONS.length - 1, this.missionIndex + 1)),
        onReplayMission: () => this.startMission(this.missionIndex),
        onSelectMission: (idx) => this.startMission(idx)
      });
      this.initTitleStars();
      this.initStations();
      this.bindEvents();
      this.registerWindowHandle();
    }
    initTitleStars() {
      let seed = 4219;
      const rand = () => {
        seed = seed * 16807 % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let i = 0; i < 48; i++) {
        this.titleStars.push({
          x: rand(),
          y: rand() * 0.55,
          r: 1 + rand() * 1.8,
          p: rand() * Math.PI * 2
        });
      }
    }
    initStations() {
      const m = MISSIONS[this.missionIndex];
      this.optics = new OpticsStation(
        m.optics,
        this.audio,
        (bonus) => this.completeStation("optics", bonus),
        (msg) => this.overlays.showToast(msg)
      );
      this.astrolabe = new AstrolabeStation(
        m.astrolabe,
        this.audio,
        () => {
          this.rebuildStationControls();
          this.maybeShowConcept("starlight");
        },
        (bonus) => this.completeStation("astrolabe", bonus),
        (msg) => this.overlays.showToast(msg)
      );
      this.algebra = new AlgebraStation(
        m.algebra,
        this.audio,
        (bonus) => this.completeStation("algebra", bonus),
        (msg) => this.overlays.showToast(msg),
        () => this.rebuildStationControls()
      );
    }
    async boot() {
      this.handleResize();
      const [bg, mentor, lamp, mater, loadedSave] = await Promise.all([
        loadImage("assets/backgrounds/observatory_bg.png"),
        loadImage("assets/sprites/mentor_scholar.png"),
        loadImage("assets/sprites/oil_lamp.png"),
        loadImage("assets/sprites/astrolabe_mater.png"),
        loadState("atlas_save_v1", DEFAULT_SAVE),
        document.fonts.ready.catch(() => void 0),
        this.audio.init()
      ]);
      this.assets = {
        observatoryBg: bg,
        mentorPortrait: mentor,
        oilLamp: lamp,
        astrolabeMater: mater
      };
      if (loadedSave && typeof loadedSave === "object") {
        this.saveData = {
          ...structuredClone(DEFAULT_SAVE),
          ...loadedSave,
          completedMissions: Array.isArray(loadedSave.completedMissions) ? loadedSave.completedMissions : [],
          seenConcepts: Array.isArray(loadedSave.seenConcepts) ? loadedSave.seenConcepts : [],
          highScore: Number.isFinite(loadedSave.highScore) ? loadedSave.highScore : 0
        };
      }
      registerAutoSave(() => ({ atlas_save_v1: this.saveData }), { intervalMs: 12e3 });
      this.updateMuteButton();
      this.overlays.showTitle(this.saveData.highScore, this.saveData.completedMissions.length);
      this.lastFrameMs = performance.now();
      const loop = (now) => {
        const dt = Math.min(0.1, Math.max(0, (now - this.lastFrameMs) / 1e3));
        this.lastFrameMs = now;
        this.step(dt);
        this.render();
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }
    bindEvents() {
      window.addEventListener("resize", () => this.handleResize());
      document.querySelectorAll(".station-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          const st = btn.dataset.station;
          if (st) this.selectStation(st);
        });
      });
      document.getElementById("btn-glossary")?.addEventListener("click", () => {
        this.audio.play("parchment_flip");
        this.overlays.showGlossary();
      });
      document.getElementById("btn-guide")?.addEventListener("click", () => {
        this.audio.play("parchment_flip");
        const conceptId = this.activeStation === "astrolabe" && this.astrolabe.state.phase === "starlight" ? "starlight" : this.activeStation;
        this.overlays.showConcept(conceptId);
      });
      document.getElementById("btn-mute")?.addEventListener("click", () => {
        this.audio.toggleMute();
        this.updateMuteButton();
      });
      const getCanvasPoint = (ev) => {
        const rect = this.canvas.getBoundingClientRect();
        return { x: ev.clientX - rect.left, y: ev.clientY - rect.top };
      };
      this.canvas.addEventListener("pointerdown", (ev) => {
        this.audio.unlockAndStartBgm();
        if (this.screen !== "playing" || this.overlays.isOpen()) return;
        const p = getCanvasPoint(ev);
        if (this.activeStation === "optics") this.optics.onPointerDown(p.x, p.y);
        else if (this.activeStation === "astrolabe") this.astrolabe.onPointerDown(p.x, p.y);
        else if (this.activeStation === "algebra") this.algebra.onPointerDown(p.x, p.y);
        this.syncLiveReadouts();
      });
      window.addEventListener("pointermove", (ev) => {
        if (this.screen !== "playing" || this.overlays.isOpen()) return;
        const p = getCanvasPoint(ev);
        if (this.activeStation === "optics") this.optics.onPointerMove(p.x, p.y);
        else if (this.activeStation === "astrolabe") this.astrolabe.onPointerMove(p.x, p.y);
        else if (this.activeStation === "algebra") this.algebra.onPointerMove(p.x, p.y);
        this.syncLiveReadouts();
      });
      window.addEventListener("pointerup", (ev) => {
        if (this.screen !== "playing") return;
        const p = getCanvasPoint(ev);
        if (this.activeStation === "optics") this.optics.onPointerUp();
        else if (this.activeStation === "astrolabe") this.astrolabe.onPointerUp();
        else if (this.activeStation === "algebra") this.algebra.onPointerUp(p.x, p.y);
        this.syncLiveReadouts();
      });
      window.addEventListener("keydown", (ev) => {
        if (this.screen === "title" && (ev.key === "Enter" || ev.key === " ")) {
          this.handleStartGame(false);
          return;
        }
        if (this.overlays.isOpen()) {
          if (ev.key === "Escape") this.dismissModal();
          return;
        }
        if (this.screen !== "playing") return;
        if (ev.key === "1") this.selectStation("optics");
        else if (ev.key === "2") this.selectStation("astrolabe");
        else if (ev.key === "3") this.selectStation("algebra");
        else if (ev.key === "g" || ev.key === "G") {
          this.audio.play("parchment_flip");
          this.overlays.showGlossary();
        } else if (ev.key === "m" || ev.key === "M") {
          this.audio.toggleMute();
          this.updateMuteButton();
        } else {
          if (this.activeStation === "optics") this.optics.handleKey(ev.key);
          else if (this.activeStation === "astrolabe") this.astrolabe.handleKey(ev.key, this.isNight);
          else if (this.activeStation === "algebra") this.algebra.handleKey(ev.key);
          this.syncLiveReadouts();
        }
      });
    }
    handleResize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    updateMuteButton() {
      const btn = document.getElementById("btn-mute");
      if (btn) btn.textContent = this.audio.isMuted() ? "Audio: Off" : "Audio: On";
    }
    tutorialStep = 0;
    handleStartGame(skipTutorial) {
      this.audio.unlockAndStartBgm();
      this.audio.play("parchment_flip");
      this.startMission(0, !skipTutorial && !this.saveData.tutorialDone);
    }
    finishTutorial() {
      this.audio.play("light_chime");
      this.saveData.tutorialDone = true;
      void saveState("atlas_save_v1", this.saveData);
      this.hideMentorRibbon();
    }
    showMentorRibbon(stepIndex) {
      const ribbon = document.getElementById("mentor-ribbon");
      const textEl = document.getElementById("mentor-ribbon-text");
      const nextBtn = document.getElementById("btn-ribbon-next");
      if (!ribbon || !textEl || !nextBtn) return;
      const steps = [
        "<strong>Master Zayd (Intro 1/3):</strong> Welcome to the House of Wisdom! Test <em>Light Enters</em> below, then drag the lamp or tune <em>Iris &amp; Screen</em> to focus the inverted flame.",
        "<strong>Master Zayd (Intro 2/3):</strong> Watch the <em>Sundown</em> bar! Switch between Optics, Astrolabe, and Algebra anytime using the top golden tabs.",
        "<strong>Master Zayd (Intro 3/3):</strong> Every station mirrors real science &amp; math. Click <em>Guide</em> or <em>Glossary</em> anytime for plain-English explanations!"
      ];
      this.tutorialStep = Math.max(0, Math.min(steps.length - 1, stepIndex));
      textEl.innerHTML = steps[this.tutorialStep];
      nextBtn.textContent = this.tutorialStep === steps.length - 1 ? "Got It" : "Next Tip";
      ribbon.classList.remove("hidden");
    }
    hideMentorRibbon() {
      document.getElementById("mentor-ribbon")?.classList.add("hidden");
    }
    showModalWithHiddenHud(showFn) {
      this.hudLayer.style.display = "none";
      showFn();
    }
    prepareMissionState(index) {
      this.missionIndex = Math.max(0, Math.min(MISSIONS.length - 1, index));
      const m = MISSIONS[this.missionIndex];
      this.sundownRemaining = m.sundownSeconds;
      this.isNight = false;
      this.lastTickSecond = -1;
      this.completedStations = { optics: false, astrolabe: false, algebra: false };
      this.activeStation = "optics";
      this.optics.reset(m.optics);
      this.astrolabe.reset(m.astrolabe);
      this.algebra.reset(m.algebra);
      const cityEl = document.getElementById("hud-city");
      const titleEl = document.getElementById("hud-mission-name");
      const shortCity = m.city.split("\xB7")[0].trim().toUpperCase();
      if (cityEl) cityEl.textContent = `${shortCity} \xB7 MISSION ${m.id} OF ${MISSIONS.length}`;
      if (titleEl) titleEl.textContent = m.title;
      this.updateStationTabs();
      this.rebuildStationControls();
      this.updateSundownHud();
    }
    startMission(index = 0, showIntroRibbon = false) {
      this.audio.unlockAndStartBgm();
      this.prepareMissionState(index);
      this.screen = "playing";
      this.overlays.hide();
      this.hudLayer.style.display = "flex";
      if (showIntroRibbon) {
        this.showMentorRibbon(0);
      } else {
        this.hideMentorRibbon();
      }
    }
    selectStation(station) {
      if (this.activeStation === station) return;
      this.activeStation = station;
      this.audio.play("parchment_flip");
      this.hideMentorRibbon();
      this.updateStationTabs();
      this.rebuildStationControls();
      this.maybeShowConcept(station);
    }
    maybeShowConcept(conceptId) {
      if (this.saveData.seenConcepts.includes(conceptId)) return;
      this.saveData.seenConcepts.push(conceptId);
      void saveState("atlas_save_v1", this.saveData);
      this.showModalWithHiddenHud(() => this.overlays.showConcept(conceptId));
    }
    dismissModal() {
      this.audio.play("brass_click", { volume: 0.5 });
      this.overlays.hide();
      if (this.screen === "playing") {
        this.hudLayer.style.display = "flex";
      }
    }
    completeStation(station, bonus) {
      if (this.completedStations[station]) return;
      this.completedStations[station] = true;
      this.score += bonus;
      this.updateStationTabs();
      this.rebuildStationControls();
      const allDone = this.completedStations.optics && this.completedStations.astrolabe && this.completedStations.algebra;
      if (allDone) {
        const timeBonus = Math.round(this.sundownRemaining * 2);
        this.score += timeBonus;
        if (!this.saveData.completedMissions.includes(MISSIONS[this.missionIndex].id)) {
          this.saveData.completedMissions.push(MISSIONS[this.missionIndex].id);
        }
        this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
        void saveState("atlas_save_v1", this.saveData);
        this.screen = "mission_complete";
        const isGrand = this.missionIndex === MISSIONS.length - 1;
        this.showModalWithHiddenHud(
          () => this.overlays.showMissionComplete(
            MISSIONS[this.missionIndex],
            this.missionIndex,
            this.score,
            this.sundownRemaining,
            isGrand
          )
        );
      } else {
        const nextStation = !this.completedStations.optics ? "optics" : !this.completedStations.astrolabe ? "astrolabe" : "algebra";
        const label = nextStation === "astrolabe" ? "Brass Astrolabe" : nextStation === "algebra" ? "Geometric Algebra" : "Optics";
        this.overlays.showToast(`Station sealed! (+${bonus} pts) Head to ${label} next.`);
      }
    }
    updateStationTabs() {
      document.querySelectorAll(".station-tab").forEach((btn) => {
        const st = btn.dataset.station;
        btn.classList.toggle("active", st === this.activeStation);
        btn.classList.toggle("done", Boolean(this.completedStations[st]));
        const badge = btn.querySelector(".tab-badge");
        if (badge) {
          badge.textContent = this.completedStations[st] ? "\u2713" : st === "optics" ? "1" : st === "astrolabe" ? "2" : "3";
        }
      });
    }
    rebuildStationControls() {
      const m = MISSIONS[this.missionIndex];
      this.controlsBar.innerHTML = "";
      if (this.activeStation === "optics") {
        const st = this.optics.state;
        this.objectiveBanner.innerHTML = `<strong>Optics Goal:</strong> ${m.optics.prompt}`;
        this.controlsBar.innerHTML = `
        <button class="action-btn secondary ${st.hypothesis === "eyebeam" ? "active-choice" : ""}" id="btn-hyp-eye" type="button">Test: Eye-Beam</button>
        <button class="action-btn secondary ${st.hypothesis === "straight_light" ? "active-choice" : ""}" id="btn-hyp-light" type="button">Test: Light Enters</button>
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
        <button class="action-btn" id="btn-record-optics" type="button">${st.completed ? "Proof Recorded \u2713" : "Record Proof"}</button>
      `;
        document.getElementById("btn-hyp-eye")?.addEventListener("click", () => {
          this.optics.setHypothesis("eyebeam");
          this.rebuildStationControls();
        });
        document.getElementById("btn-hyp-light")?.addEventListener("click", () => {
          this.optics.setHypothesis("straight_light");
          this.rebuildStationControls();
        });
        document.getElementById("sl-aperture")?.addEventListener("input", (e) => {
          const v = Number(e.target.value) / 100;
          this.optics.setAperture(v);
          this.syncLiveReadouts();
        });
        document.getElementById("sl-screen")?.addEventListener("input", (e) => {
          const v = Number(e.target.value) / 100;
          this.optics.setScreenDist(v);
          this.syncLiveReadouts();
        });
        document.getElementById("btn-record-optics")?.addEventListener("click", () => {
          this.optics.tryRecordProof();
        });
      } else if (this.activeStation === "astrolabe") {
        const st = this.astrolabe.state;
        if (st.phase === "calibrate") {
          this.objectiveBanner.innerHTML = `<strong>Astrolabe Goal:</strong> ${m.astrolabe.prompt}`;
          this.controlsBar.innerHTML = `
          <button class="action-btn secondary ${st.activeDial === "alidade" ? "active-choice" : ""}" id="btn-dial-ali" type="button">Alidade (${m.astrolabe.targetAltitudeDeg}\xB0)</button>
          <button class="action-btn secondary ${st.activeDial === "rete" ? "active-choice" : ""}" id="btn-dial-rete" type="button">Rete (${m.astrolabe.targetReteDeg}\xB0)</button>
          <button class="action-btn secondary" id="btn-nudge-m5" type="button">-5\xB0</button>
          <button class="action-btn secondary" id="btn-nudge-m1" type="button">-1\xB0</button>
          <button class="action-btn secondary" id="btn-nudge-p1" type="button">+1\xB0</button>
          <button class="action-btn secondary" id="btn-nudge-p5" type="button">+5\xB0</button>
          <button class="action-btn" id="btn-lock-astro" type="button">Lock Calibration</button>
        `;
          document.getElementById("btn-dial-ali")?.addEventListener("click", () => {
            this.astrolabe.setActiveDial("alidade");
            this.rebuildStationControls();
          });
          document.getElementById("btn-dial-rete")?.addEventListener("click", () => {
            this.astrolabe.setActiveDial("rete");
            this.rebuildStationControls();
          });
          document.getElementById("btn-nudge-m5")?.addEventListener("click", () => this.astrolabe.nudgeDial(-5));
          document.getElementById("btn-nudge-m1")?.addEventListener("click", () => this.astrolabe.nudgeDial(-1));
          document.getElementById("btn-nudge-p1")?.addEventListener("click", () => this.astrolabe.nudgeDial(1));
          document.getElementById("btn-nudge-p5")?.addEventListener("click", () => this.astrolabe.nudgeDial(5));
          document.getElementById("btn-lock-astro")?.addEventListener("click", () => {
            this.astrolabe.tryLockCalibration(this.isNight);
          });
        } else {
          const nextStar = m.astrolabe.stars[st.lockedStars];
          this.objectiveBanner.innerHTML = st.completed ? `<strong>Starlight Complete:</strong> ${m.astrolabe.constellationName} celestial coordinates locked!` : `<strong>Starlight Goal:</strong> Tap <strong>${nextStar?.name}</strong> (${nextStar?.constellation}) on the cobalt sky dome.`;
          this.controlsBar.innerHTML = st.completed ? `<button class="action-btn" id="btn-go-algebra" type="button">Next: Algebra Bench \u2192</button>` : `<button class="action-btn" id="btn-sight-star" type="button">Sight ${nextStar?.name}</button>`;
          document.getElementById("btn-sight-star")?.addEventListener("click", () => {
            this.astrolabe.lockNextStar();
            this.rebuildStationControls();
          });
          document.getElementById("btn-go-algebra")?.addEventListener("click", () => {
            this.selectStation("algebra");
          });
        }
      } else if (this.activeStation === "algebra") {
        const st = this.algebra.state;
        const halfB = m.algebra.b / 2;
        this.objectiveBanner.innerHTML = `<strong>Algebra Goal:</strong> ${m.algebra.prompt}`;
        if (st.stage === "place_tiles") {
          this.controlsBar.innerHTML = `
          <button class="action-btn secondary" id="btn-place-x2" type="button" ${st.placedX2 ? "disabled" : ""}>${st.placedX2 ? "x\xB2 \u2713" : "Place x\xB2"}</button>
          <button class="action-btn secondary" id="btn-place-r1" type="button" ${st.placedRightRect ? "disabled" : ""}>${st.placedRightRect ? `${halfB}x Right \u2713` : `Place ${halfB}x (Right)`}</button>
          <button class="action-btn secondary" id="btn-place-r2" type="button" ${st.placedBottomRect ? "disabled" : ""}>${st.placedBottomRect ? `${halfB}x Bottom \u2713` : `Place ${halfB}x (Bottom)`}</button>
        `;
          document.getElementById("btn-place-x2")?.addEventListener("click", () => {
            this.algebra.placeTile("x2");
            this.rebuildStationControls();
          });
          document.getElementById("btn-place-r1")?.addEventListener("click", () => {
            this.algebra.placeTile("rect1");
            this.rebuildStationControls();
          });
          document.getElementById("btn-place-r2")?.addEventListener("click", () => {
            this.algebra.placeTile("rect2");
            this.rebuildStationControls();
          });
        } else if (st.stage === "choose_corner") {
          this.controlsBar.innerHTML = `
          <span class="ctrl-label">Add corner (${halfB}\xD7${halfB}):</span>
          ${m.algebra.cornerChoices.map((v) => `<button class="action-btn" data-corner="${v}" type="button">+${v}</button>`).join("")}
        `;
          this.controlsBar.querySelectorAll("[data-corner]").forEach((b) => {
            b.addEventListener("click", () => this.algebra.pickCorner(Number(b.dataset.corner)));
          });
        } else if (st.stage === "solve_x") {
          const total = m.algebra.c + halfB * halfB;
          this.controlsBar.innerHTML = `
          <span class="ctrl-label">(x+${halfB})\xB2 = ${total} \u21D2 x =</span>
          ${m.algebra.rootChoices.map((v) => `<button class="action-btn" data-root="${v}" type="button">x = ${v} mm</button>`).join("")}
        `;
          this.controlsBar.querySelectorAll("[data-root]").forEach((b) => {
            b.addEventListener("click", () => this.algebra.pickRoot(Number(b.dataset.root)));
          });
        } else {
          this.controlsBar.innerHTML = `<span class="ctrl-label" style="color:#69E2A8;">Scale Engraved: x = ${m.algebra.solutionX} mm \u2713</span>`;
        }
      }
    }
    syncLiveReadouts() {
      if (this.activeStation === "optics") {
        const slAp = document.getElementById("sl-aperture");
        const valAp = document.getElementById("val-aperture");
        const slSc = document.getElementById("sl-screen");
        const valSc = document.getElementById("val-screen");
        if (slAp) slAp.value = String(Math.round(this.optics.state.aperture * 100));
        if (valAp) valAp.textContent = `${Math.round(this.optics.state.aperture * 100)}%`;
        if (slSc) slSc.value = String(Math.round(this.optics.state.screenDist * 100));
        if (valSc) valSc.textContent = `${Math.round(this.optics.state.screenDist * 100)}%`;
      }
    }
    updateSundownHud() {
      const m = MISSIONS[this.missionIndex];
      const ratio = Math.max(0, Math.min(1, this.sundownRemaining / m.sundownSeconds));
      const fill = document.getElementById("sundown-fill");
      const timeEl = document.getElementById("sundown-time");
      const labelEl = document.getElementById("sundown-label");
      const sunIcon = document.getElementById("sun-icon");
      if (fill) fill.style.width = `${(ratio * 100).toFixed(1)}%`;
      if (sunIcon) sunIcon.classList.toggle("night", this.isNight);
      if (labelEl) labelEl.textContent = this.isNight ? "STARLIGHT" : "SUNDOWN";
      if (timeEl) {
        if (this.isNight) {
          timeEl.textContent = "DUSK";
        } else {
          const mins = Math.floor(this.sundownRemaining / 60);
          const secs = Math.floor(this.sundownRemaining % 60);
          timeEl.textContent = `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
        }
      }
    }
    pollGamepad(now) {
      if (now - this.lastGamepadPoll < 120) return;
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const gp = pads[0];
      if (!gp || this.screen !== "playing" || this.overlays.isOpen()) return;
      const ax = gp.axes[0] ?? 0;
      const ay = gp.axes[1] ?? 0;
      if (Math.abs(ax) > 0.45 || Math.abs(ay) > 0.45) {
        this.lastGamepadPoll = now;
        if (this.activeStation === "optics") {
          if (Math.abs(ax) > 0.45) this.optics.setAperture(this.optics.state.aperture + Math.sign(ax) * 0.03);
          if (Math.abs(ay) > 0.45) this.optics.setLampY(this.optics.state.lampY + Math.sign(ay) * 0.05);
          this.syncLiveReadouts();
        } else if (this.activeStation === "astrolabe") {
          if (Math.abs(ax) > 0.45) this.astrolabe.nudgeDial(Math.sign(ax) * 2);
        }
      }
      if (gp.buttons[0]?.pressed) {
        this.lastGamepadPoll = now + 180;
        if (this.activeStation === "optics") this.optics.tryRecordProof();
        else if (this.activeStation === "astrolabe") {
          if (this.astrolabe.state.phase === "calibrate") this.astrolabe.tryLockCalibration(this.isNight);
          else this.astrolabe.lockNextStar();
        } else if (this.activeStation === "algebra") {
          this.algebra.placeNextTile();
        }
      }
    }
    step(dt) {
      this.animTime += dt;
      if (this.paused) return;
      this.pollGamepad(performance.now());
      if (this.screen === "playing" && !this.overlays.isOpen()) {
        if (!this.isNight && this.sundownRemaining > 0) {
          this.sundownRemaining = Math.max(0, this.sundownRemaining - dt);
          const secInt = Math.ceil(this.sundownRemaining);
          if (secInt <= 15 && secInt > 0 && secInt !== this.lastTickSecond) {
            this.lastTickSecond = secInt;
            this.audio.play("sundown_tick", { volume: 0.45 });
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
    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.clearRect(0, 0, w, h);
      if (this.assets.observatoryBg) {
        const img = this.assets.observatoryBg;
        const scale = Math.max(w / img.width, h / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);
      } else {
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, "#071326");
        bg.addColorStop(1, "#1A345E");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
      }
      const m = MISSIONS[this.missionIndex];
      const sundownRatio = Math.max(0, Math.min(1, this.sundownRemaining / m.sundownSeconds));
      const nightStrength = this.screen === "title" ? 0.25 : 1 - sundownRatio;
      ctx.fillStyle = `rgba(6, 16, 38, ${(0.22 + nightStrength * 0.44).toFixed(2)})`;
      ctx.fillRect(0, 0, w, h);
      this.titleStars.forEach((s) => {
        const alpha = (0.25 + 0.55 * nightStrength) * (0.5 + 0.5 * Math.sin(this.animTime * 2.2 + s.p));
        ctx.fillStyle = `rgba(255, 244, 210, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      });
      if (this.screen === "title") {
        this.drawGeometricCompassRose(ctx, w * 0.5, h * 0.5, Math.min(w, h) * 0.42, this.animTime * 0.08);
        return;
      }
      if (this.activeStation === "optics") {
        this.optics.render(ctx, w, h, this.assets);
      } else if (this.activeStation === "astrolabe") {
        this.astrolabe.render(ctx, w, h, this.assets, sundownRatio);
      } else if (this.activeStation === "algebra") {
        this.algebra.render(ctx, w, h);
      }
    }
    drawGeometricCompassRose(ctx, cx, cy, radius, rot) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.strokeStyle = "rgba(243, 210, 122, 0.22)";
      ctx.lineWidth = 1.5;
      for (let k = 0; k < 2; k++) {
        ctx.save();
        ctx.rotate(k * Math.PI / 4);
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
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          const px = self.activeStation === "optics" ? Math.round(self.optics.state.aperture * 1e3) : self.activeStation === "astrolabe" ? Math.round(self.astrolabe.state.alidadeDeg * 10) : (self.algebra.state.placedX2 ? 100 : 0) + (self.algebra.state.placedRightRect ? 100 : 0);
          const py = self.activeStation === "optics" ? Math.round((self.optics.state.lampY + 1) * 500) : self.activeStation === "astrolabe" ? Math.round(self.astrolabe.state.reteDeg) : self.algebra.state.placedBottomRect ? 100 : 0;
          return {
            screen: self.screen,
            missionIndex: self.missionIndex,
            station: self.activeStation,
            score: self.score,
            lives: 3,
            sundownRemaining: Number(self.sundownRemaining.toFixed(1)),
            isNight: self.isNight,
            completedStations: { ...self.completedStations },
            player: { x: px, y: py }
          };
        },
        sim(seconds) {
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
        selectStation(station) {
          self.selectStation(station);
        },
        dismissModal() {
          self.dismissModal();
        }
      };
    }
  };
  var app = new AtlasOfWisdomApp();
  void app.boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS9taXNzaW9ucy50cyIsICIuLi9zcmMvc3RhdGlvbnMvYWxnZWJyYVN0YXRpb24udHMiLCAiLi4vc3JjL3N0YXRpb25zL2FzdHJvbGFiZVN0YXRpb24udHMiLCAiLi4vc3JjL3N0YXRpb25zL29wdGljc1N0YXRpb24udHMiLCAiLi4vc3JjL3VpL292ZXJsYXlzLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ2JyYXNzX2NsaWNrJ1xuICB8ICdsaWdodF9jaGltZSdcbiAgfCAncGFyY2htZW50X2ZsaXAnXG4gIHwgJ3B1enpsZV9zb2x2ZSdcbiAgfCAnc3VuZG93bl90aWNrJ1xuICB8ICd0aWxlX3NuYXAnXG4gIHwgJ2Vycm9yX3RodWQnO1xuXG5jb25zdCBUUkFDS1M6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21faG91c2Vfb2Zfd2lzZG9tLm1wMycsXG4gIGJyYXNzX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL2JyYXNzX2NsaWNrLndhdicsXG4gIGxpZ2h0X2NoaW1lOiAnYXNzZXRzL2F1ZGlvL2xpZ2h0X2NoaW1lLndhdicsXG4gIHBhcmNobWVudF9mbGlwOiAnYXNzZXRzL2F1ZGlvL3BhcmNobWVudF9mbGlwLndhdicsXG4gIHB1enpsZV9zb2x2ZTogJ2Fzc2V0cy9hdWRpby9wdXp6bGVfc29sdmUud2F2JyxcbiAgc3VuZG93bl90aWNrOiAnYXNzZXRzL2F1ZGlvL3N1bmRvd25fdGljay53YXYnLFxuICB0aWxlX3NuYXA6ICdhc3NldHMvYXVkaW8vdGlsZV9zbmFwLndhdicsXG4gIGVycm9yX3RodWQ6ICdhc3NldHMvYXVkaW8vZXJyb3JfdGh1ZC53YXYnLFxufTtcblxuZXhwb3J0IGNsYXNzIEF0bGFzQXVkaW8ge1xuICBwcml2YXRlIG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdhdGxhc19vZl93aXNkb21fbXV0ZScsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDU1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMubWFuYWdlci5sb2FkKFRSQUNLUyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBBdWRpbyBkZWNvZGUgZmFpbHVyZXMgc2hvdWxkIG5ldmVyIGJsb2NrIGdhbWVwbGF5XG4gICAgfVxuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDcwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5KGtleTogU2Z4S2V5LCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KGtleSwgb3B0cyk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IENvbmNlcHRDYXJkLCBHbG9zc2FyeUVudHJ5LCBNaXNzaW9uQ29uZmlnIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTUlTU0lPTlM6IE1pc3Npb25Db25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIGNpdHk6ICdCYWdoZGFkIFx1MDBCNyBIb3VzZSBvZiBXaXNkb20nLFxuICAgIHRpdGxlOiAnVGhlIEJhZ2hkYWQgU3Vuc2V0IENhbGlicmF0aW9uJyxcbiAgICBlcmFOb3RlOiAnQWxpZ24gdGhlIGRhcmtyb29tIG9wdGljcywgYnJhc3MgYXN0cm9sYWJlLCBhbmQgZGVncmVlIHNjYWxlIGJlZm9yZSBuaWdodCBzZXR0bGVzIG92ZXIgdGhlIFRpZ3Jpcy4nLFxuICAgIHN1bmRvd25TZWNvbmRzOiAxNTAsXG4gICAgb3B0aWNzOiB7XG4gICAgICBkdWFsTGFtcDogZmFsc2UsXG4gICAgICB0YXJnZXRBcGVydHVyZTogMC4zNCxcbiAgICAgIHRhcmdldFNjcmVlbkRpc3Q6IDAuNjIsXG4gICAgICB0YXJnZXRMYW1wWTogMC4wLFxuICAgICAgdGFyZ2V0TWFnbmlmaWNhdGlvbjogMS4wLFxuICAgICAgdG9sZXJhbmNlOiAwLjExLFxuICAgICAgcHJvbXB0OiAnVGVzdCB0aGUgc3RyYWlnaHQtbGluZSBsaWdodCBoeXBvdGhlc2lzLCB0aGVuIHR1bmUgdGhlIHBpbmhvbGUgYXBlcnR1cmUgYW5kIHNjcmVlbiBkaXN0YW5jZSB0byBwcm9qZWN0IGEgY3Jpc3AgaW52ZXJ0ZWQgZmxhbWUuJyxcbiAgICB9LFxuICAgIGFzdHJvbGFiZToge1xuICAgICAgY2l0eUxhdGl0dWRlOiAzMyxcbiAgICAgIHRhcmdldEFsdGl0dWRlRGVnOiAzNCxcbiAgICAgIHRhcmdldFJldGVEZWc6IDEyMCxcbiAgICAgIGNvbnN0ZWxsYXRpb25OYW1lOiAnVGhlIE5hdmlnYXRvciBUcmlhbmdsZScsXG4gICAgICBzdGFyczogW1xuICAgICAgICB7IG5hbWU6ICdWZWdhJywgY29uc3RlbGxhdGlvbjogJ0x5cmEnLCB4OiAtMC4zNiwgeTogLTAuMjgsIG1hZ25pdHVkZTogMS4wLCBmYWN0OiAnQnJpZ2h0IGJsdWUtd2hpdGUgc3RhciB1c2VkIGFzIGEgemVuaXRoIG1hcmtlciBvdmVyIEJhZ2hkYWQuJyB9LFxuICAgICAgICB7IG5hbWU6ICdBbHRhaXInLCBjb25zdGVsbGF0aW9uOiAnQXF1aWxhJywgeDogMC4zNCwgeTogMC4yMiwgbWFnbml0dWRlOiAwLjksIGZhY3Q6ICdNZWFucyBcInRoZSBmbHlpbmcgZWFnbGVcIiBcdTIwMTQgYW5jaG9ycyB0aGUgc291dGhlcm4gbWVyaWRpYW4uJyB9LFxuICAgICAgICB7IG5hbWU6ICdEZW5lYicsIGNvbnN0ZWxsYXRpb246ICdDeWdudXMnLCB4OiAwLjE2LCB5OiAtMC40NCwgbWFnbml0dWRlOiAwLjg1LCBmYWN0OiAnSGlnaCBub3J0aGVybiBiZWFjb24gdGhhdCBjb21wbGV0ZXMgdGhlIHN1bW1lciBuYXZpZ2F0aW9uIHRyaWFuZ2xlLicgfSxcbiAgICAgIF0sXG4gICAgICBwcm9tcHQ6ICdSb3RhdGUgdGhlIGJyYXNzIEFsaWRhZGUgdG8gMzRcdTAwQjAgc29sYXIgYWx0aXR1ZGUgYW5kIGFsaWduIHRoZSBSZXRlIHRvIDEyMFx1MDBCMCBiZWZvcmUgZHVzaywgdGhlbiBsb2NrIDMgbmF2aWdhdGlvbiBzdGFycy4nLFxuICAgIH0sXG4gICAgYWxnZWJyYToge1xuICAgICAgYjogNixcbiAgICAgIGM6IDE2LFxuICAgICAgc29sdXRpb25YOiAyLFxuICAgICAgY29ybmVyQ2hvaWNlczogWzYsIDksIDEyXSxcbiAgICAgIHJvb3RDaG9pY2VzOiBbMiwgMywgNV0sXG4gICAgICB1bml0TGFiZWw6ICdtbSBkZWdyZWUtbm90Y2ggc3BhY2luZycsXG4gICAgICBwcm9tcHQ6ICdDb21wbGV0ZSB0aGUgZ2VvbWV0cmljIHNxdWFyZSBmb3IgeFx1MDBCMiArIDZ4ID0gMTYgdG8gZmluZCB0aGUgZXhhY3QgYnJhc3MgcmltIHNwYWNpbmcgKHgpLicsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIGNpdHk6ICdDYWlybyBcdTAwQjcgQ2l0YWRlbCBEYXJrcm9vbScsXG4gICAgdGl0bGU6ICdUaGUgQ2Fpcm8gRW1waXJpY2FsIFByb29mJyxcbiAgICBlcmFOb3RlOiAnUHJvdmUgd2l0aCBkdWFsIGxhbXBzIHRoYXQgbGlnaHQgcmF5cyBjcm9zcyBpbiBzdHJhaWdodCBsaW5lcywgY2FsaWJyYXRlIGZvciBDYWlybyBsYXRpdHVkZSwgYW5kIGNvbXB1dGUgVmVybmllciBzcGFjaW5nLicsXG4gICAgc3VuZG93blNlY29uZHM6IDEzNSxcbiAgICBvcHRpY3M6IHtcbiAgICAgIGR1YWxMYW1wOiB0cnVlLFxuICAgICAgdGFyZ2V0QXBlcnR1cmU6IDAuMzAsXG4gICAgICB0YXJnZXRTY3JlZW5EaXN0OiAwLjc0LFxuICAgICAgdGFyZ2V0TGFtcFk6IDAuMTgsXG4gICAgICB0YXJnZXRNYWduaWZpY2F0aW9uOiAxLjI1LFxuICAgICAgdG9sZXJhbmNlOiAwLjEwLFxuICAgICAgcHJvbXB0OiAnT2JzZXJ2ZSBkdWFsLWxhbXAgc3RyYWlnaHQtbGluZSBjcm9zc2luZzogZm9jdXMgYm90aCBpbnZlcnRlZCBmbGFtZXMgY2xlYW5seSBvbnRvIHRoZSB2ZWxsdW0gc2NyZWVuLicsXG4gICAgfSxcbiAgICBhc3Ryb2xhYmU6IHtcbiAgICAgIGNpdHlMYXRpdHVkZTogMzAsXG4gICAgICB0YXJnZXRBbHRpdHVkZURlZzogMjYsXG4gICAgICB0YXJnZXRSZXRlRGVnOiAyMTUsXG4gICAgICBjb25zdGVsbGF0aW9uTmFtZTogJ1RoZSBOaWxlIENhcmF2YW4gU3RhcnMnLFxuICAgICAgc3RhcnM6IFtcbiAgICAgICAgeyBuYW1lOiAnU2lyaXVzJywgY29uc3RlbGxhdGlvbjogJ0NhbmlzIE1ham9yJywgeDogMC4zOCwgeTogMC4zNCwgbWFnbml0dWRlOiAxLjAsIGZhY3Q6ICdCcmlnaHRlc3Qgc3RhciBpbiB0aGUgbmlnaHQgc2t5IFx1MjAxNCBndWlkZXMgTmlsZSByaXZlciBuYXZpZ2F0aW9uLicgfSxcbiAgICAgICAgeyBuYW1lOiAnUmlnZWwnLCBjb25zdGVsbGF0aW9uOiAnT3Jpb24nLCB4OiAtMC4zMCwgeTogMC4yNCwgbWFnbml0dWRlOiAwLjkyLCBmYWN0OiAnQnJpbGxpYW50IGJsdWUgc3VwZXJnaWFudCBtYXJraW5nIHRoZSBzb3V0aHdlc3Rlcm4gY29ybmVyIG9mIE9yaW9uLicgfSxcbiAgICAgICAgeyBuYW1lOiAnQmV0ZWxnZXVzZScsIGNvbnN0ZWxsYXRpb246ICdPcmlvbicsIHg6IC0wLjE0LCB5OiAtMC4zMCwgbWFnbml0dWRlOiAwLjg4LCBmYWN0OiAnV2FybSBhbWJlciBzdGFyIGVhc3kgdG8gc3BvdCB0aHJvdWdoIENhaXJvIGRlc2VydCB0d2lsaWdodC4nIH0sXG4gICAgICBdLFxuICAgICAgcHJvbXB0OiAnU2V0IHRoZSBBbGlkYWRlIHRvIDI2XHUwMEIwIGFuZCBhbGlnbiB0aGUgUmV0ZSB0byAyMTVcdTAwQjAgZm9yIENhaXJvICgzMFx1MDBCMCBOKSwgdGhlbiBjaGFydCB0aGUgTmlsZSBDYXJhdmFuIFN0YXJzLicsXG4gICAgfSxcbiAgICBhbGdlYnJhOiB7XG4gICAgICBiOiA4LFxuICAgICAgYzogMjAsXG4gICAgICBzb2x1dGlvblg6IDIsXG4gICAgICBjb3JuZXJDaG9pY2VzOiBbOCwgMTYsIDI0XSxcbiAgICAgIHJvb3RDaG9pY2VzOiBbMiwgNCwgNl0sXG4gICAgICB1bml0TGFiZWw6ICdtbSBWZXJuaWVyIHNjYWxlIHNwYWNpbmcnLFxuICAgICAgcHJvbXB0OiAnQ29tcGxldGUgdGhlIGdlb21ldHJpYyBzcXVhcmUgZm9yIHhcdTAwQjIgKyA4eCA9IDIwIHRvIGNvbXB1dGUgdGhlIFZlcm5pZXIgc2lnaHRpbmcgc3BhY2luZyAoeCkuJyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgY2l0eTogJ0JhZ2hkYWQgJiBDYWlybyBcdTAwQjcgR3JhbmQgQXRsYXMnLFxuICAgIHRpdGxlOiAnVGhlIEdyYW5kIEF0bGFzIFRyaWFsJyxcbiAgICBlcmFOb3RlOiAnTWFzdGVyIGFsbCB0aHJlZSBzdGF0aW9ucyBhZ2FpbnN0IGEgc3dpZnQgdHdpbGlnaHQgdG8gc2VhbCB0aGUgSG91c2Ugb2YgV2lzZG9tIGNlbGVzdGlhbCBhdGxhcy4nLFxuICAgIHN1bmRvd25TZWNvbmRzOiAxMjAsXG4gICAgb3B0aWNzOiB7XG4gICAgICBkdWFsTGFtcDogdHJ1ZSxcbiAgICAgIHRhcmdldEFwZXJ0dXJlOiAwLjI4LFxuICAgICAgdGFyZ2V0U2NyZWVuRGlzdDogMC44MixcbiAgICAgIHRhcmdldExhbXBZOiAtMC4xNixcbiAgICAgIHRhcmdldE1hZ25pZmljYXRpb246IDEuNDUsXG4gICAgICB0b2xlcmFuY2U6IDAuMDksXG4gICAgICBwcm9tcHQ6ICdBY2hpZXZlIGhpZ2gtbWFnbmlmaWNhdGlvbiBmb2N1cyB3aXRoIHRoZSBkdWFsIGxhbXBzIHRvIHJlY29yZCBleGFjdCBvcHRpY2FsIHJheSBnZW9tZXRyeS4nLFxuICAgIH0sXG4gICAgYXN0cm9sYWJlOiB7XG4gICAgICBjaXR5TGF0aXR1ZGU6IDMyLFxuICAgICAgdGFyZ2V0QWx0aXR1ZGVEZWc6IDE5LFxuICAgICAgdGFyZ2V0UmV0ZURlZzogMzA1LFxuICAgICAgY29uc3RlbGxhdGlvbk5hbWU6ICdUaGUgTm9ydGggU3RhciBDcm93bicsXG4gICAgICBzdGFyczogW1xuICAgICAgICB7IG5hbWU6ICdQb2xhcmlzJywgY29uc3RlbGxhdGlvbjogJ1Vyc2EgTWlub3InLCB4OiAwLjAyLCB5OiAtMC4wNiwgbWFnbml0dWRlOiAwLjk1LCBmYWN0OiAnU2l0cyBuZWFyIHRoZSBjZWxlc3RpYWwgbm9ydGggcG9sZSBcdTIwMTQgaXRzIGFsdGl0dWRlIGVxdWFscyB5b3VyIGxhdGl0dWRlIScgfSxcbiAgICAgICAgeyBuYW1lOiAnQ2FwaCcsIGNvbnN0ZWxsYXRpb246ICdDYXNzaW9wZWlhJywgeDogLTAuNDIsIHk6IC0wLjIyLCBtYWduaXR1ZGU6IDAuODUsIGZhY3Q6ICdQb2ludHMgZGlyZWN0bHkgYWNyb3NzIHRoZSBwb2xhciBjaXJjbGUgZm9yIGRlc2VydCB3YXlmaW5kaW5nLicgfSxcbiAgICAgICAgeyBuYW1lOiAnQWxkZWJhcmFuJywgY29uc3RlbGxhdGlvbjogJ1RhdXJ1cycsIHg6IDAuNDAsIHk6IDAuMjgsIG1hZ25pdHVkZTogMC45LCBmYWN0OiAnTWVhbnMgXCJ0aGUgZm9sbG93ZXJcIiBcdTIwMTQgdHJhaWxzIHRoZSBQbGVpYWRlcyBhY3Jvc3MgdGhlIG5pZ2h0IHNreS4nIH0sXG4gICAgICBdLFxuICAgICAgcHJvbXB0OiAnQmVhdCB0aGUgc3dpZnQgc3Vuc2V0OiBzZXQgQWxpZGFkZSB0byAxOVx1MDBCMCBhbmQgUmV0ZSB0byAzMDVcdTAwQjAsIHRoZW4gbG9jayBQb2xhcmlzIGFuZCB0aGUgbm9ydGhlcm4gc3RhcnMuJyxcbiAgICB9LFxuICAgIGFsZ2VicmE6IHtcbiAgICAgIGI6IDEwLFxuICAgICAgYzogMzksXG4gICAgICBzb2x1dGlvblg6IDMsXG4gICAgICBjb3JuZXJDaG9pY2VzOiBbMTAsIDIwLCAyNV0sXG4gICAgICByb290Q2hvaWNlczogWzMsIDUsIDhdLFxuICAgICAgdW5pdExhYmVsOiAnbW0gbWFzdGVyIHJpbSBzcGFjaW5nJyxcbiAgICAgIHByb21wdDogJ0NvbXBsZXRlIHRoZSBnZW9tZXRyaWMgc3F1YXJlIGZvciB4XHUwMEIyICsgMTB4ID0gMzkgdG8gZW5ncmF2ZSB0aGUgbWFzdGVyIGFzdHJvbGFiZSByaW0gKHgpLicsXG4gICAgfSxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogQXJyYXk8e1xuICBraWNrZXI6IHN0cmluZztcbiAgdGl0bGU6IHN0cmluZztcbiAgYm9keTogc3RyaW5nO1xuICB0aXA6IHN0cmluZztcbn0+ID0gW1xuICB7XG4gICAga2lja2VyOiAnV2VsY29tZSBcdTAwQjcgSG91c2Ugb2YgV2lzZG9tJyxcbiAgICB0aXRsZTogJ0dyZWV0aW5ncywgWW91bmcgU2Nob2xhciEnLFxuICAgIGJvZHk6ICdJIGFtIE1hc3RlciBaYXlkLCBBcmNoaXZpc3Qgb2YgdGhlIEhvdXNlIG9mIFdpc2RvbS4gVG9uaWdodCB3ZSBhcmUgY29tcGxldGluZyBvdXIgY2VsZXN0aWFsIGF0bGFzIGxpbmtpbmcgQmFnaGRhZCBhbmQgQ2Fpcm8uIFlvdSB3aWxsIHdvcmsgYWNyb3NzIHRocmVlIGhhbmRzLW9uIGJlbmNoIHN0YXRpb25zOiBPcHRpY3MsIHRoZSBCcmFzcyBBc3Ryb2xhYmUsIGFuZCBHZW9tZXRyaWMgQWxnZWJyYS4nLFxuICAgIHRpcDogJ1lvdSBjYW4gc3dpdGNoIGJldHdlZW4gc3RhdGlvbnMgYXQgYW55IHRpbWUgdXNpbmcgdGhlIGdvbGRlbiB0YWJzIGF0IHRoZSB0b3Agb2YgdGhlIHNjcmVlbi4nLFxuICB9LFxuICB7XG4gICAga2lja2VyOiAnU3RlcCAyIFx1MDBCNyBSYWNpbmcgdGhlIFNldHRpbmcgU3VuJyxcbiAgICB0aXRsZTogJ1dhdGNoIHRoZSBTdW5kb3duIFRpbWVyJyxcbiAgICBib2R5OiAnVGhlIHN1biBpcyBzaW5raW5nIHRvd2FyZCB0aGUgaG9yaXpvbiEgVHJ5IHRvIGNhbGlicmF0ZSB0aGUgQnJhc3MgQXN0cm9sYWJlIGJlZm9yZSBzdW5zZXQgdG8gZWFybiBhIEdvbGRlbiBIb3VyIEJvbnVzLiBXaGVuIGR1c2sgZmFsbHMsIHRoZSBvYnNlcnZhdG9yeSBza3kgdHVybnMgdG8gc3RhcmxpZ2h0IHNvIHlvdSBjYW4gY2hhcnQgY29uc3RlbGxhdGlvbnMuJyxcbiAgICB0aXA6ICdObyBuZWVkIHRvIHBhbmljIGlmIG5pZ2h0IGZhbGxzIGVhcmx5IFx1MjAxNCB5b3UgY2FuIHN0aWxsIGZpbmlzaCBldmVyeSBzdGF0aW9uIGFuZCBjb21wbGV0ZSB0aGUgbWlzc2lvbiEnLFxuICB9LFxuICB7XG4gICAga2lja2VyOiAnU3RlcCAzIFx1MDBCNyBSZWFsIFNjaWVuY2UgJiBNYXRoJyxcbiAgICB0aXRsZTogJ0V4cGVyaW1lbnQsIE1lYXN1cmUsIGFuZCBQcm92ZScsXG4gICAgYm9keTogJ0V2ZXJ5IHN0YXRpb24gbWlycm9ycyBhIHJlYWwgaGlzdG9yaWNhbCBicmVha3Rocm91Z2g6IHByb3ZpbmcgbGlnaHQgdHJhdmVscyBpbiBzdHJhaWdodCBsaW5lcywgbWVhc3VyaW5nIHN0YXIgYW5nbGVzIHRvIGZpbmQgeW91ciBsb2NhdGlvbiwgYW5kIHNvbHZpbmcgZXF1YXRpb25zIHdpdGggcGh5c2ljYWwgZ2VvbWV0cmljIHNxdWFyZXMuIE9wZW4gdGhlIEdsb3NzYXJ5IGFueXRpbWUgZm9yIHBsYWluLUVuZ2xpc2ggZGVmaW5pdGlvbnMuJyxcbiAgICB0aXA6ICdSZWFkeSB0byBiZWdpbj8gTGV0IHVzIGxpZ2h0IHRoZSBkYXJrcm9vbSBsYW1wIGFuZCBzdGFydCBTdGF0aW9uIDEhJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUX0NBUkRTOiBSZWNvcmQ8c3RyaW5nLCBDb25jZXB0Q2FyZD4gPSB7XG4gIG9wdGljczoge1xuICAgIGlkOiAnb3B0aWNzJyxcbiAgICBraWNrZXI6ICdTdGF0aW9uIDEgXHUwMEI3IEVtcGlyaWNhbCBPcHRpY3MnLFxuICAgIHRpdGxlOiAnVGhlIENhbWVyYSBPYnNjdXJhICYgU3RyYWlnaHQtTGluZSBMaWdodCcsXG4gICAgc3VtbWFyeTogJ0ZvciBjZW50dXJpZXMsIHBlb3BsZSBhcmd1ZWQgb3ZlciB3aGV0aGVyIG91ciBleWVzIHNob290IG91dCBpbnZpc2libGUgXCJleWUtYmVhbXNcIiB0byBzZWUsIG9yIHdoZXRoZXIgbGlnaHQgdHJhdmVscyBmcm9tIG9iamVjdHMgaW50byBvdXIgZXllcy4nLFxuICAgIHBsYWluRW5nbGlzaDogJ0EgQ2FtZXJhIE9ic2N1cmEgKFwiZGFyayByb29tXCIpIGhhcyBvbmUgdGlueSBwaW5ob2xlLiBMaWdodCByYXlzIHRyYXZlbCBpbiBzdHJhaWdodCBsaW5lczogcmF5cyBmcm9tIHRoZSB0b3Agb2YgdGhlIGZsYW1lIGFuZ2xlIGRvd253YXJkIHRocm91Z2ggdGhlIHBpbmhvbGUsIGFuZCByYXlzIGZyb20gdGhlIGJvdHRvbSBhbmdsZSB1cHdhcmQgXHUyMDE0IHByb2plY3RpbmcgYSBzaGFycCB1cHNpZGUtZG93biBpbWFnZSEnLFxuICAgIHJlYWxXb3JsZDogJ1RoaXMgZXhhY3QgcHJpbmNpcGxlIGlzIGhvdyBtb2Rlcm4gZGlnaXRhbCBjYW1lcmFzLCB0ZWxlc2NvcGVzLCBhbmQgZXZlbiB0aGUgaHVtYW4gZXllIGxlbnMgd29yayB0b2RheSBcdTIwMTQgYW5kIHRlc3RpbmcgaWRlYXMgd2l0aCBjb250cm9sbGVkIGV4cGVyaW1lbnRzIGJlY2FtZSB0aGUgZm91bmRhdGlvbiBvZiB0aGUgc2NpZW50aWZpYyBtZXRob2QuJyxcbiAgICBzdGVwczogW1xuICAgICAgJzEuIFBpY2sgYSBoeXBvdGhlc2lzIChcIkV5ZS1CZWFtXCIgdnMuIFwiU3RyYWlnaHQtTGluZSBMaWdodFwiKSBhbmQgcnVuIHRoZSBkYXJrcm9vbSB0ZXN0LicsXG4gICAgICAnMi4gQWRqdXN0IHRoZSBQaW5ob2xlIEFwZXJ0dXJlICh0b28gd2lkZSA9IGJsdXJyeTsgdG9vIHNtYWxsID0gZGltKSBhbmQgU2NyZWVuIERpc3RhbmNlIHVudGlsIEZvY3VzIHJlYWNoZXMgOTAlKy4nLFxuICAgICAgJzMuIENsaWNrIFwiUmVjb3JkIFByb29mXCIgb25jZSB0aGUgaW52ZXJ0ZWQgcHJvamVjdGlvbiBsb2NrcyBpbiEnLFxuICAgIF0sXG4gIH0sXG4gIGFzdHJvbGFiZToge1xuICAgIGlkOiAnYXN0cm9sYWJlJyxcbiAgICBraWNrZXI6ICdTdGF0aW9uIDIgXHUwMEI3IENlbGVzdGlhbCBOYXZpZ2F0aW9uJyxcbiAgICB0aXRsZTogJ1RoZSBCcmFzcyBBc3Ryb2xhYmUnLFxuICAgIHN1bW1hcnk6ICdBbiBhc3Ryb2xhYmUgaXMgYSBoYW5kaGVsZCBicmFzcyBcInNreSBjb21wdXRlclwiIHVzZWQgYWNyb3NzIG1lZGlldmFsIEJhZ2hkYWQsIENhaXJvLCBhbmQgc2VhIHZveWFnZXMgdG8gdGVsbCB0aW1lIGFuZCBmaW5kIGxhdGl0dWRlLicsXG4gICAgcGxhaW5FbmdsaXNoOiAnWW91IGFpbSB0aGUgcm90YXRpbmcgc2lnaHRpbmcgYmFyIChBbGlkYWRlKSBhdCB0aGUgc3VuIG9yIGEgc3RhciB0byBtZWFzdXJlIGl0cyBoZWlnaHQgYWJvdmUgdGhlIGhvcml6b24gKEFsdGl0dWRlIGluIGRlZ3JlZXMpLCB0aGVuIHNwaW4gdGhlIHBpZXJjZWQgc3RhciB3aGVlbCAoUmV0ZSkgdG8gbWF0Y2ggdGhlIHNreS4nLFxuICAgIHJlYWxXb3JsZDogJ01lYXN1cmluZyBzdGFyIGFsdGl0dWRlIGlzIHRoZSBhbmNlc3RvciBvZiBuYXV0aWNhbCBzZXh0YW50cyBhbmQgbW9kZXJuIHNwYWNlY3JhZnQgc3Rhci10cmFja2VycyEnLFxuICAgIHN0ZXBzOiBbXG4gICAgICAnMS4gRHJhZyBkaXJlY3RseSBvbiB0aGUgYnJhc3MgYXN0cm9sYWJlIChvciB1c2UgdGhlIGRpYWwgYnV0dG9ucykgdG8gYWxpZ24gdGhlIEFsaWRhZGUgdG8gdGhlIHRhcmdldCBkZWdyZWUuJyxcbiAgICAgICcyLiBSb3RhdGUgdGhlIGdvbGRlbiBSZXRlIHJpbmcgdG8gbWF0Y2ggdGhlIHRhcmdldCBhemltdXRoIGFuZ2xlIGJlZm9yZSB0aGUgc3VuIHNldHMuJyxcbiAgICAgICczLiBDbGljayBcIkxvY2sgQ2FsaWJyYXRpb25cIiB0byBzd2l0Y2ggdG8gdGhlIE5pZ2h0dGltZSBTdGFybGlnaHQgQ2hhcnQhJyxcbiAgICBdLFxuICB9LFxuICBzdGFybGlnaHQ6IHtcbiAgICBpZDogJ3N0YXJsaWdodCcsXG4gICAga2lja2VyOiAnU3RhdGlvbiAyQiBcdTAwQjcgTmlnaHR0aW1lIE5hdmlnYXRpb24nLFxuICAgIHRpdGxlOiAnU3RhcmxpZ2h0IENvbnN0ZWxsYXRpb24gQ2hhcnQnLFxuICAgIHN1bW1hcnk6ICdOb3cgdGhhdCB0d2lsaWdodCBoYXMgZGVlcGVuZWQsIGJyaWdodCBuYXZpZ2F0aW9uIHN0YXJzIHNoaW5lIGFib3ZlIHRoZSBvYnNlcnZhdG9yeSBkb21lLicsXG4gICAgcGxhaW5FbmdsaXNoOiAnQnkgY2VudGVyaW5nIHRoZSBnb2xkZW4gc2lnaHRpbmcgcmV0aWNsZSBvbiB0aHJlZSBrbm93biBzdGFycywgc2Nob2xhcnMgY29uZmlybSB0aGVpciBleGFjdCBjb21wYXNzIGhlYWRpbmcgYW5kIGxhdGl0dWRlIGNvb3JkaW5hdGVzLicsXG4gICAgcmVhbFdvcmxkOiAnQmVmb3JlIEdQUyBzYXRlbGxpdGVzLCB0cmF2ZWxlcnMgYWNyb3NzIGRlc2VydHMgYW5kIG9jZWFucyByZWxpZWQgb24gc3RhciBjaGFydHMgYW5kIHRoZSBhbHRpdHVkZSBvZiBQb2xhcmlzIHRvIGtub3cgaG93IGZhciBub3J0aCB0aGV5IHdlcmUuJyxcbiAgICBzdGVwczogW1xuICAgICAgJzEuIENsaWNrIG9yIHRhcCB0aGUgaGlnaGxpZ2h0ZWQgcHVsc2luZyBuYXZpZ2F0aW9uIHN0YXIgb24gdGhlIGNvYmFsdCBza3kgZG9tZS4nLFxuICAgICAgJzIuIExvY2sgYWxsIHRocmVlIGNvbnN0ZWxsYXRpb24gc3RhcnMgaW4gc2VxdWVuY2UgdG8gY2hhcnQgdGhlIGNlbGVzdGlhbCB0cmlhbmdsZSEnLFxuICAgIF0sXG4gIH0sXG4gIGFsZ2VicmE6IHtcbiAgICBpZDogJ2FsZ2VicmEnLFxuICAgIGtpY2tlcjogJ1N0YXRpb24gMyBcdTAwQjcgQWwtSmFiciAoR2VvbWV0cmljIEFsZ2VicmEpJyxcbiAgICB0aXRsZTogJ0NvbXBsZXRpbmcgdGhlIFNxdWFyZScsXG4gICAgc3VtbWFyeTogJ0xvbmcgYmVmb3JlIG1vZGVybiBhbGdlYnJhaWMgc3ltYm9scywgSG91c2Ugb2YgV2lzZG9tIG1hdGhlbWF0aWNpYW5zIHNvbHZlZCBlcXVhdGlvbnMgbGlrZSB4XHUwMEIyICsgNnggPSAxNiBieSBsaXRlcmFsbHkgYnVpbGRpbmcgZ2VvbWV0cmljIHNxdWFyZXMhJyxcbiAgICBwbGFpbkVuZ2xpc2g6ICdUYWtlIGFuIHhcdTAwQjIgc3F1YXJlIGFuZCBzcGxpdCB0aGUgYnggcmVjdGFuZ2xlIGludG8gdHdvIGVxdWFsIGhhbHZlcyAoYi8yIGJ5IHgpLCBwbGFjaW5nIG9uZSBvbiB0aGUgcmlnaHQgYW5kIG9uZSBvbiB0aGUgYm90dG9tLiBBIHNtYWxsIHNxdWFyZSBjb3JuZXIgaXMgbWlzc2luZyBcdTIwMTQgYWRkIChiLzIpXHUwMEIyIHRvIGJvdGggc2lkZXMgdG8gbWFrZSBvbmUgYmlnIHBlcmZlY3Qgc3F1YXJlIScsXG4gICAgcmVhbFdvcmxkOiAnQ29tcGxldGluZyB0aGUgc3F1YXJlIGlzIHVzZWQgaW4gZW5naW5lZXJpbmcsIHBoeXNpY3MgdHJhamVjdG9yaWVzLCBjb21wdXRlciBncmFwaGljcyBjdXJ2ZXMsIGFuZCBwcmVjaXNpb24gaW5zdHJ1bWVudCBlbmdyYXZpbmcuJyxcbiAgICBzdGVwczogW1xuICAgICAgJzEuIFBsYWNlIHRoZSBjb2JhbHQgeFx1MDBCMiBzcXVhcmUgYW5kIGJvdGggZ29sZCAoYi8yKXggcmVjdGFuZ2xlcyBvbnRvIHRoZSBibHVlcHJpbnQgZ3JpZCAoY2xpY2svdGFwIGEgcGllY2Ugb3IgZHJhZyBpdCkuJyxcbiAgICAgICcyLiBDaG9vc2UgdGhlIGV4YWN0IG1pc3NpbmcgY29ybmVyIHNxdWFyZSAoYi8yKVx1MDBCMiB0byBjb21wbGV0ZSB0aGUgYmlnIHNxdWFyZS4nLFxuICAgICAgJzMuIFNvbHZlIGZvciB4IHRvIGVuZ3JhdmUgdGhlIGFzdHJvbGFiZSBzY2FsZSBzcGFjaW5nIScsXG4gICAgXSxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWTogR2xvc3NhcnlFbnRyeVtdID0gW1xuICB7XG4gICAgdGVybTogJ0NhbWVyYSBPYnNjdXJhJyxcbiAgICBzdGF0aW9uOiAnT3B0aWNzJyxcbiAgICBkZWZpbml0aW9uOiAnTGF0aW4gZm9yIFwiZGFyayByb29tLlwiIEEgZGFya2VuZWQgYm94IG9yIHJvb20gd2l0aCBhIHRpbnkgcGluaG9sZSB0aGF0IHByb2plY3RzIGFuIHVwc2lkZS1kb3duIGltYWdlIG9mIHRoZSBicmlnaHQgb3V0c2lkZSBzY2VuZSBvbnRvIHRoZSBvcHBvc2l0ZSB3YWxsLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnRW1waXJpY2FsIE1ldGhvZCcsXG4gICAgc3RhdGlvbjogJ09wdGljcycsXG4gICAgZGVmaW5pdGlvbjogJ1Rlc3RpbmcgYW4gaWRlYSB3aXRoIGNhcmVmdWwsIHJlcGVhdGFibGUgZXhwZXJpbWVudHMgYW5kIG1lYXN1cmVtZW50cyByYXRoZXIgdGhhbiBndWVzc2luZy4gSWYgYSB0ZXN0IGRpc3Byb3ZlcyBhIHRoZW9yeSwgd2UgdXBkYXRlIG91ciBtb2RlbCEnLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0FwZXJ0dXJlJyxcbiAgICBzdGF0aW9uOiAnT3B0aWNzJyxcbiAgICBkZWZpbml0aW9uOiAnVGhlIHNpemUgb2YgdGhlIG9wZW5pbmcgdGhhdCBsZXRzIGxpZ2h0IHRocm91Z2guIEEgd2lkZSBhcGVydHVyZSBsZXRzIGluIGxvdHMgb2YgbGlnaHQgYnV0IGJsdXJzIHRoZSBpbWFnZTsgYSBzbWFsbCBhcGVydHVyZSBtYWtlcyBhIHNoYXJwZXIgcGljdHVyZS4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0FzdHJvbGFiZScsXG4gICAgc3RhdGlvbjogJ0FzdHJvbGFiZScsXG4gICAgZGVmaW5pdGlvbjogJ0EgcHJlY2lzaW9uIGJyYXNzIGRpc2sgbW9kZWxpbmcgdGhlIG5pZ2h0IHNreS4gU2Nob2xhcnMgdXNlZCBpdCB0byBtZWFzdXJlIHRoZSBoZWlnaHQgb2YgdGhlIHN1biBhbmQgc3RhcnMsIHRlbGwgdGltZSwgYW5kIG5hdmlnYXRlLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnQWxpZGFkZScsXG4gICAgc3RhdGlvbjogJ0FzdHJvbGFiZScsXG4gICAgZGVmaW5pdGlvbjogJ1RoZSByb3RhdGluZyBicmFzcyBzaWdodGluZyBydWxlIHdpdGggYSBwb2ludGVyIG9uIGVhY2ggZW5kIHVzZWQgdG8gbWVhc3VyZSBhbiBvYmplY3RcXCdzIGFuZ2xlIChhbHRpdHVkZSkgYWJvdmUgdGhlIGhvcml6b24uJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdSZXRlJyxcbiAgICBzdGF0aW9uOiAnQXN0cm9sYWJlJyxcbiAgICBkZWZpbml0aW9uOiAnVGhlIG9ybmF0ZSBwaWVyY2VkIGdvbGRlbiBzdGFyLW1hcCB3aGVlbCB0aGF0IHJvdGF0ZXMgb3ZlciB0aGUgYXN0cm9sYWJlXFwncyBlbmdyYXZlZCBsYXRpdHVkZSBwbGF0ZSB0byBzaG93IGhvdyBzdGFycyBtb3ZlIGFjcm9zcyB0aGUgc2t5LicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnQWx0aXR1ZGUgKEFzdHJvbm9teSknLFxuICAgIHN0YXRpb246ICdBc3Ryb2xhYmUnLFxuICAgIGRlZmluaXRpb246ICdIb3cgaGlnaCBhIHN0YXIgb3IgdGhlIHN1biBhcHBlYXJzIGFib3ZlIHRoZSBmbGF0IGhvcml6b24sIG1lYXN1cmVkIGZyb20gMFx1MDBCMCAoaG9yaXpvbikgdG8gOTBcdTAwQjAgKHN0cmFpZ2h0IG92ZXJoZWFkKS4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0NvbXBsZXRpbmcgdGhlIFNxdWFyZScsXG4gICAgc3RhdGlvbjogJ0FsZ2VicmEnLFxuICAgIGRlZmluaXRpb246ICdBIHZpc3VhbCBhbmQgYWxnZWJyYWljIG1ldGhvZCB0aGF0IHR1cm5zIHhcdTAwQjIgKyBieCBpbnRvIGEgcGVyZmVjdCBzcXVhcmUgKHggKyBiLzIpXHUwMEIyIGJ5IGFkZGluZyB0aGUgbWlzc2luZyBjb3JuZXIgcGllY2UgKGIvMilcdTAwQjIgdG8gYm90aCBzaWRlcy4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0FsZ29yaXRobScsXG4gICAgc3RhdGlvbjogJ0FsZ2VicmEnLFxuICAgIGRlZmluaXRpb246ICdBIGNsZWFyLCBzdGVwLWJ5LXN0ZXAgcmVjaXBlIGZvciBzb2x2aW5nIGEgbWF0aCBvciBjb21wdXRpbmcgcHJvYmxlbSByZWxpYWJseSBldmVyeSB0aW1lIFx1MjAxNCBuYW1lZCBhZnRlciBtZWRpZXZhbCBCYWdoZGFkIGFsZ2VicmEgdHJlYXRpc2VzLicsXG4gIH0sXG5dO1xuIiwgImltcG9ydCB0eXBlIHsgQXRsYXNBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB0eXBlIHsgQWxnZWJyYU1pc3Npb25Db25maWcgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCB0eXBlIEFsZ2VicmFTdGFnZSA9ICdwbGFjZV90aWxlcycgfCAnY2hvb3NlX2Nvcm5lcicgfCAnc29sdmVfeCcgfCAnZG9uZSc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgQWxnZWJyYVN0YXRlIHtcbiAgc3RhZ2U6IEFsZ2VicmFTdGFnZTtcbiAgcGxhY2VkWDI6IGJvb2xlYW47XG4gIHBsYWNlZFJpZ2h0UmVjdDogYm9vbGVhbjtcbiAgcGxhY2VkQm90dG9tUmVjdDogYm9vbGVhbjtcbiAgY29ybmVyVmFsdWU6IG51bWJlciB8IG51bGw7XG4gIHNvbHZlZFg6IG51bWJlciB8IG51bGw7XG4gIGNvbXBsZXRlZDogYm9vbGVhbjtcbn1cblxuaW50ZXJmYWNlIEhpdFJlY3Qge1xuICBpZDogJ3gyJyB8ICdyZWN0MScgfCAncmVjdDInO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBBbGdlYnJhU3RhdGlvbiB7XG4gIHB1YmxpYyBzdGF0ZTogQWxnZWJyYVN0YXRlO1xuICBwcml2YXRlIGNvbmZpZzogQWxnZWJyYU1pc3Npb25Db25maWc7XG4gIHByaXZhdGUgYXVkaW86IEF0bGFzQXVkaW87XG4gIHByaXZhdGUgdHJheUhpdFJlY3RzOiBIaXRSZWN0W10gPSBbXTtcbiAgcHJpdmF0ZSBib2FyZFNsb3RzOiBSZWNvcmQ8J3gyJyB8ICdyZWN0MScgfCAncmVjdDInLCB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyB3OiBudW1iZXI7IGg6IG51bWJlciB9PiA9IHtcbiAgICB4MjogeyB4OiAwLCB5OiAwLCB3OiAwLCBoOiAwIH0sXG4gICAgcmVjdDE6IHsgeDogMCwgeTogMCwgdzogMCwgaDogMCB9LFxuICAgIHJlY3QyOiB7IHg6IDAsIHk6IDAsIHc6IDAsIGg6IDAgfSxcbiAgfTtcbiAgcHJpdmF0ZSBkcmFnZ2luZ1RpbGU6ICd4MicgfCAncmVjdDEnIHwgJ3JlY3QyJyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdQb3MgPSB7IHg6IDAsIHk6IDAgfTtcbiAgcHJpdmF0ZSB0aW1lID0gMDtcbiAgcHJpdmF0ZSBvbkNvbXBsZXRlOiAoYm9udXM6IG51bWJlcikgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvblRvYXN0OiAobXNnOiBzdHJpbmcpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25VaVJlZnJlc2g6ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoXG4gICAgY29uZmlnOiBBbGdlYnJhTWlzc2lvbkNvbmZpZyxcbiAgICBhdWRpbzogQXRsYXNBdWRpbyxcbiAgICBvbkNvbXBsZXRlOiAoYm9udXM6IG51bWJlcikgPT4gdm9pZCxcbiAgICBvblRvYXN0OiAobXNnOiBzdHJpbmcpID0+IHZvaWQsXG4gICAgb25VaVJlZnJlc2g6ICgpID0+IHZvaWQsXG4gICkge1xuICAgIHRoaXMuY29uZmlnID0gY29uZmlnO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLm9uQ29tcGxldGUgPSBvbkNvbXBsZXRlO1xuICAgIHRoaXMub25Ub2FzdCA9IG9uVG9hc3Q7XG4gICAgdGhpcy5vblVpUmVmcmVzaCA9IG9uVWlSZWZyZXNoO1xuICAgIHRoaXMuc3RhdGUgPSB0aGlzLmNyZWF0ZUluaXRpYWxTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVJbml0aWFsU3RhdGUoKTogQWxnZWJyYVN0YXRlIHtcbiAgICByZXR1cm4ge1xuICAgICAgc3RhZ2U6ICdwbGFjZV90aWxlcycsXG4gICAgICBwbGFjZWRYMjogZmFsc2UsXG4gICAgICBwbGFjZWRSaWdodFJlY3Q6IGZhbHNlLFxuICAgICAgcGxhY2VkQm90dG9tUmVjdDogZmFsc2UsXG4gICAgICBjb3JuZXJWYWx1ZTogbnVsbCxcbiAgICAgIHNvbHZlZFg6IG51bGwsXG4gICAgICBjb21wbGV0ZWQ6IGZhbHNlLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgcmVzZXQoY29uZmlnOiBBbGdlYnJhTWlzc2lvbkNvbmZpZyk6IHZvaWQge1xuICAgIHRoaXMuY29uZmlnID0gY29uZmlnO1xuICAgIHRoaXMuc3RhdGUgPSB0aGlzLmNyZWF0ZUluaXRpYWxTdGF0ZSgpO1xuICAgIHRoaXMuZHJhZ2dpbmdUaWxlID0gbnVsbDtcbiAgfVxuXG4gIHB1YmxpYyBwbGFjZU5leHRUaWxlKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zdGF0ZS5wbGFjZWRYMikge1xuICAgICAgdGhpcy5wbGFjZVRpbGUoJ3gyJyk7XG4gICAgfSBlbHNlIGlmICghdGhpcy5zdGF0ZS5wbGFjZWRSaWdodFJlY3QpIHtcbiAgICAgIHRoaXMucGxhY2VUaWxlKCdyZWN0MScpO1xuICAgIH0gZWxzZSBpZiAoIXRoaXMuc3RhdGUucGxhY2VkQm90dG9tUmVjdCkge1xuICAgICAgdGhpcy5wbGFjZVRpbGUoJ3JlY3QyJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYWNlVGlsZShpZDogJ3gyJyB8ICdyZWN0MScgfCAncmVjdDInKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdGUuc3RhZ2UgIT09ICdwbGFjZV90aWxlcycpIHJldHVybjtcbiAgICBpZiAoaWQgPT09ICd4MicgJiYgIXRoaXMuc3RhdGUucGxhY2VkWDIpIHtcbiAgICAgIHRoaXMuc3RhdGUucGxhY2VkWDIgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd0aWxlX3NuYXAnKTtcbiAgICB9IGVsc2UgaWYgKGlkID09PSAncmVjdDEnICYmICF0aGlzLnN0YXRlLnBsYWNlZFJpZ2h0UmVjdCkge1xuICAgICAgdGhpcy5zdGF0ZS5wbGFjZWRSaWdodFJlY3QgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd0aWxlX3NuYXAnLCB7IHJhdGU6IDEuMDggfSk7XG4gICAgfSBlbHNlIGlmIChpZCA9PT0gJ3JlY3QyJyAmJiAhdGhpcy5zdGF0ZS5wbGFjZWRCb3R0b21SZWN0KSB7XG4gICAgICB0aGlzLnN0YXRlLnBsYWNlZEJvdHRvbVJlY3QgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd0aWxlX3NuYXAnLCB7IHJhdGU6IDEuMTYgfSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc3RhdGUucGxhY2VkWDIgJiYgdGhpcy5zdGF0ZS5wbGFjZWRSaWdodFJlY3QgJiYgdGhpcy5zdGF0ZS5wbGFjZWRCb3R0b21SZWN0KSB7XG4gICAgICBjb25zdCBoYWxmQiA9IHRoaXMuY29uZmlnLmIgLyAyO1xuICAgICAgdGhpcy5zdGF0ZS5zdGFnZSA9ICdjaG9vc2VfY29ybmVyJztcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnbGlnaHRfY2hpbWUnKTtcbiAgICAgIHRoaXMub25Ub2FzdChgR3JlYXQhIE5vdyBmaW5kIHRoZSBtaXNzaW5nICR7aGFsZkJ9IFx1MDBENyAke2hhbGZCfSBjb3JuZXIgc3F1YXJlIHRvIGNvbXBsZXRlIHRoZSBiaWcgc3F1YXJlLmApO1xuICAgICAgdGhpcy5vblVpUmVmcmVzaCgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwaWNrQ29ybmVyKHZhbDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc3RhdGUuc3RhZ2UgIT09ICdjaG9vc2VfY29ybmVyJykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGhhbGZCID0gdGhpcy5jb25maWcuYiAvIDI7XG4gICAgY29uc3QgZXhwZWN0ZWQgPSBoYWxmQiAqIGhhbGZCO1xuICAgIGlmICh2YWwgIT09IGV4cGVjdGVkKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2Vycm9yX3RodWQnKTtcbiAgICAgIHRoaXMub25Ub2FzdChgQ2hlY2sgdGhlIGNvcm5lciBzaWRlczogJHtoYWxmQn0gd2lkZSBieSAke2hhbGZCfSB0YWxsID0gJHtoYWxmQn0gXHUwMEQ3ICR7aGFsZkJ9IWApO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICB0aGlzLnN0YXRlLmNvcm5lclZhbHVlID0gZXhwZWN0ZWQ7XG4gICAgdGhpcy5zdGF0ZS5zdGFnZSA9ICdzb2x2ZV94JztcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2xpZ2h0X2NoaW1lJyk7XG4gICAgY29uc3QgdG90YWwgPSB0aGlzLmNvbmZpZy5jICsgZXhwZWN0ZWQ7XG4gICAgdGhpcy5vblRvYXN0KGBTcXVhcmUgY29tcGxldGVkISAoeCArICR7aGFsZkJ9KVx1MDBCMiA9ICR7dGhpcy5jb25maWcuY30gKyAke2V4cGVjdGVkfSA9ICR7dG90YWx9LiBOb3cgc29sdmUgZm9yIHghYCk7XG4gICAgdGhpcy5vblVpUmVmcmVzaCgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHBpY2tSb290KHZhbDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc3RhdGUuc3RhZ2UgIT09ICdzb2x2ZV94JykgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh2YWwgIT09IHRoaXMuY29uZmlnLnNvbHV0aW9uWCkge1xuICAgICAgY29uc3QgaGFsZkIgPSB0aGlzLmNvbmZpZy5iIC8gMjtcbiAgICAgIGNvbnN0IHNpZGUgPSBNYXRoLnJvdW5kKE1hdGguc3FydCh0aGlzLmNvbmZpZy5jICsgaGFsZkIgKiBoYWxmQikpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdlcnJvcl90aHVkJyk7XG4gICAgICB0aGlzLm9uVG9hc3QoYEhpbnQ6IFRoZSB3aG9sZSBiaWcgc3F1YXJlIGhhcyBzaWRlICR7c2lkZX0sIHNvIHggKyAke2hhbGZCfSA9ICR7c2lkZX0hYCk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIHRoaXMuc3RhdGUuc29sdmVkWCA9IHZhbDtcbiAgICB0aGlzLnN0YXRlLnN0YWdlID0gJ2RvbmUnO1xuICAgIHRoaXMuc3RhdGUuY29tcGxldGVkID0gdHJ1ZTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3B1enpsZV9zb2x2ZScpO1xuICAgIHRoaXMub25VaVJlZnJlc2goKTtcbiAgICB0aGlzLm9uQ29tcGxldGUoMzAwKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudGltZSArPSBkdDtcbiAgfVxuXG4gIHB1YmxpYyBoYW5kbGVLZXkoa2V5OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAoa2V5ID09PSAnRW50ZXInIHx8IGtleSA9PT0gJyAnKSB7XG4gICAgICBpZiAodGhpcy5zdGF0ZS5zdGFnZSA9PT0gJ3BsYWNlX3RpbGVzJykge1xuICAgICAgICB0aGlzLnBsYWNlTmV4dFRpbGUoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgb25Qb2ludGVyRG93bihweDogbnVtYmVyLCBweTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdGUuc3RhZ2UgIT09ICdwbGFjZV90aWxlcycpIHJldHVybjtcbiAgICBmb3IgKGNvbnN0IHIgb2YgdGhpcy50cmF5SGl0UmVjdHMpIHtcbiAgICAgIGlmIChweCA+PSByLnggJiYgcHggPD0gci54ICsgci53ICYmIHB5ID49IHIueSAmJiBweSA8PSByLnkgKyByLmgpIHtcbiAgICAgICAgdGhpcy5kcmFnZ2luZ1RpbGUgPSByLmlkO1xuICAgICAgICB0aGlzLmRyYWdQb3MgPSB7IHg6IHB4LCB5OiBweSB9O1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2JyYXNzX2NsaWNrJywgeyB2b2x1bWU6IDAuNDUgfSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgb25Qb2ludGVyTW92ZShweDogbnVtYmVyLCBweTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmRyYWdnaW5nVGlsZSkgcmV0dXJuO1xuICAgIHRoaXMuZHJhZ1BvcyA9IHsgeDogcHgsIHk6IHB5IH07XG4gIH1cblxuICBwdWJsaWMgb25Qb2ludGVyVXAocHg6IG51bWJlciwgcHk6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5kcmFnZ2luZ1RpbGUpIHJldHVybjtcbiAgICBjb25zdCBpZCA9IHRoaXMuZHJhZ2dpbmdUaWxlO1xuICAgIHRoaXMuZHJhZ2dpbmdUaWxlID0gbnVsbDtcblxuICAgIC8vIEFsbG93IGVpdGhlciBkcmFnZ2luZyBuZWFyIHRoZSBzbG90IE9SIHNpbXBsZSBjbGljay90YXAgb24gdGhlIHRyYXkgdGlsZSBmb3IgYWNjZXNzaWJpbGl0eSFcbiAgICBjb25zdCBzbG90ID0gdGhpcy5ib2FyZFNsb3RzW2lkXTtcbiAgICBjb25zdCB0cmF5ID0gdGhpcy50cmF5SGl0UmVjdHMuZmluZCgodCkgPT4gdC5pZCA9PT0gaWQpO1xuICAgIGNvbnN0IG92ZXJTbG90ID1cbiAgICAgIHB4ID49IHNsb3QueCAtIDQwICYmIHB4IDw9IHNsb3QueCArIHNsb3QudyArIDQwICYmIHB5ID49IHNsb3QueSAtIDQwICYmIHB5IDw9IHNsb3QueSArIHNsb3QuaCArIDQwO1xuICAgIGNvbnN0IHRhcHBlZEluVHJheSA9XG4gICAgICB0cmF5ICYmIHB4ID49IHRyYXkueCAmJiBweCA8PSB0cmF5LnggKyB0cmF5LncgJiYgcHkgPj0gdHJheS55ICYmIHB5IDw9IHRyYXkueSArIHRyYXkuaDtcblxuICAgIGlmIChvdmVyU2xvdCB8fCB0YXBwZWRJblRyYXkpIHtcbiAgICAgIHRoaXMucGxhY2VUaWxlKGlkKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCB3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHRvcFNhZmUgPSBNYXRoLm1pbigxMDgsIE1hdGgubWF4KDc4LCBoZWlnaHQgKiAwLjE0KSk7XG4gICAgY29uc3QgYm90U2FmZSA9IE1hdGgubWluKDExOCwgTWF0aC5tYXgoODgsIGhlaWdodCAqIDAuMTYpKTtcbiAgICBjb25zdCBwYWRYID0gTWF0aC5tYXgoMTYsIE1hdGgubWluKDQ4LCB3aWR0aCAqIDAuMDQpKTtcbiAgICBjb25zdCBieCA9IHBhZFg7XG4gICAgY29uc3QgYnkgPSB0b3BTYWZlO1xuICAgIGNvbnN0IGJ3ID0gd2lkdGggLSBwYWRYICogMjtcbiAgICBjb25zdCBiaCA9IE1hdGgubWF4KDI0MCwgaGVpZ2h0IC0gdG9wU2FmZSAtIGJvdFNhZmUpO1xuXG4gICAgY3R4LnNhdmUoKTtcblxuICAgIC8vIENvYmFsdCAmIGdvbGQgZ2VvbWV0cmljIGJsdWVwcmludCBwYW5lbFxuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoYngsIGJ5LCBieCwgYnkgKyBiaCk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMTEsIDI5LCA1OCwgMC45MiknKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg3LCAxOSwgMzgsIDAuOTYpJyk7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBieCwgYnksIGJ3LCBiaCwgMTYpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNENEFGMzcnO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGNvbnN0IGhhbGZCID0gdGhpcy5jb25maWcuYiAvIDI7XG4gICAgY29uc3QgY29ybmVyQXJlYSA9IGhhbGZCICogaGFsZkI7XG4gICAgY29uc3QgdG90YWxBcmVhID0gdGhpcy5jb25maWcuYyArIGNvcm5lckFyZWE7XG4gICAgY29uc3QgZnVsbFNpZGUgPSBNYXRoLnJvdW5kKE1hdGguc3FydCh0b3RhbEFyZWEpKTtcblxuICAgIC8vIEVxdWF0aW9uIGJhbm5lclxuICAgIGN0eC5maWxsU3R5bGUgPSAnI0YzRDI3QSc7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDEzcHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LmZpbGxUZXh0KCdBTC1KQUJSIFx1MDBCNyBDT01QTEVUSU5HIFRIRSBTUVVBUkUnLCBieCArIDIwLCBieSArIDI1KTtcblxuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI0ZGRjhFNic7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDE1cHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgIGxldCBlcVRleHQgPSBgeFx1MDBCMiArICR7dGhpcy5jb25maWcuYn14ID0gJHt0aGlzLmNvbmZpZy5jfWA7XG4gICAgaWYgKHRoaXMuc3RhdGUuc3RhZ2UgPT09ICdzb2x2ZV94Jykge1xuICAgICAgZXFUZXh0ID0gYCh4ICsgJHtoYWxmQn0pXHUwMEIyID0gJHt0aGlzLmNvbmZpZy5jfSArICR7Y29ybmVyQXJlYX0gPSAke3RvdGFsQXJlYX1gO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zdGF0ZS5zdGFnZSA9PT0gJ2RvbmUnKSB7XG4gICAgICBlcVRleHQgPSBgeCArICR7aGFsZkJ9ID0gJHtmdWxsU2lkZX0gIFx1MjFEMiAgeCA9ICR7dGhpcy5jb25maWcuc29sdXRpb25YfSBtbWA7XG4gICAgfVxuICAgIGN0eC5maWxsVGV4dChlcVRleHQsIGJ4ICsgYncgLSAyMCwgYnkgKyAyNik7XG5cbiAgICAvLyBDb21wdXRlIGJvYXJkIGdlb21ldHJ5IChjZW50ZXJlZCBsZWZ0IG9uIHdpZGUgc2NyZWVucywgdG9wLWNlbnRlciBvbiBuYXJyb3cgc2NyZWVucylcbiAgICBjb25zdCBpc1dpZGUgPSBidyA+IDU2MDtcbiAgICBjb25zdCBzcU1heCA9IE1hdGgubWluKGJoIC0gNzgsIGlzV2lkZSA/IGJ3ICogMC40NCA6IGJ3ICogMC42MiwgMjYwKTtcbiAgICBjb25zdCB4U2l6ZSA9IE1hdGgucm91bmQoc3FNYXggKiAwLjYyKTtcbiAgICBjb25zdCBiSGFsZlNpemUgPSBNYXRoLnJvdW5kKHNxTWF4ICogMC4zOCk7XG4gICAgY29uc3QgdG90YWxTcSA9IHhTaXplICsgYkhhbGZTaXplO1xuXG4gICAgY29uc3QgYm9hcmRYID0gaXNXaWRlID8gYnggKyBidyAqIDAuMzAgLSB0b3RhbFNxICogMC41IDogYnggKyBidyAqIDAuNSAtIHRvdGFsU3EgKiAwLjU7XG4gICAgY29uc3QgYm9hcmRZID0gYnkgKyA0OCArIE1hdGgubWF4KDAsIChiaCAtIDY2IC0gdG90YWxTcSkgKiAwLjQyKTtcblxuICAgIHRoaXMuYm9hcmRTbG90cyA9IHtcbiAgICAgIHgyOiB7IHg6IGJvYXJkWCwgeTogYm9hcmRZLCB3OiB4U2l6ZSwgaDogeFNpemUgfSxcbiAgICAgIHJlY3QxOiB7IHg6IGJvYXJkWCArIHhTaXplICsgNCwgeTogYm9hcmRZLCB3OiBiSGFsZlNpemUsIGg6IHhTaXplIH0sXG4gICAgICByZWN0MjogeyB4OiBib2FyZFgsIHk6IGJvYXJkWSArIHhTaXplICsgNCwgdzogeFNpemUsIGg6IGJIYWxmU2l6ZSB9LFxuICAgIH07XG4gICAgY29uc3QgY29ybmVyU2xvdCA9IHsgeDogYm9hcmRYICsgeFNpemUgKyA0LCB5OiBib2FyZFkgKyB4U2l6ZSArIDQsIHc6IGJIYWxmU2l6ZSwgaDogYkhhbGZTaXplIH07XG5cbiAgICAvLyBPdXRlciBibHVlcHJpbnQgbWF0XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI0NiwgMjM2LCAyMTIsIDAuMDgpJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMTIsIDE3NSwgNTUsIDAuMzUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgYm9hcmRYIC0gMTAsIGJvYXJkWSAtIDEwLCB0b3RhbFNxICsgMjQsIHRvdGFsU3EgKyAyNCwgMTApO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gRHJhdyBlbXB0eSBzbG90IG91dGxpbmVzXG4gICAgY29uc3QgZHJhd1Nsb3RPdXRsaW5lID0gKHI6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHc6IG51bWJlcjsgaDogbnVtYmVyIH0sIGxhYmVsOiBzdHJpbmcsIGhpZ2hsaWdodCA9IGZhbHNlKSA9PiB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFs2LCA0XSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBoaWdobGlnaHQgPyAnI0YzRDI3QScgOiAncmdiYSgyNDMsIDIxMCwgMTIyLCAwLjQ1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gaGlnaGxpZ2h0ID8gMi41IDogMS41O1xuICAgICAgY3R4LnN0cm9rZVJlY3Qoci54LCByLnksIHIudywgci5oKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gaGlnaGxpZ2h0ID8gJyNGM0QyN0EnIDogJ3JnYmEoMjMwLCAyMTMsIDE3NCwgMC41NSknO1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDEzcHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY3R4LmZpbGxUZXh0KGxhYmVsLCByLnggKyByLncgKiAwLjUsIHIueSArIHIuaCAqIDAuNSk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH07XG5cbiAgICBpZiAodGhpcy5zdGF0ZS5wbGFjZWRYMikge1xuICAgICAgdGhpcy5kcmF3VGlsZShjdHgsIHRoaXMuYm9hcmRTbG90cy54MiwgJyMxRTRBOEEnLCAnIzdBQjRGRicsICd4XHUwMEIyJywgJ3ggXHUwMEQ3IHgnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgZHJhd1Nsb3RPdXRsaW5lKHRoaXMuYm9hcmRTbG90cy54MiwgJ1BsYWNlIHhcdTAwQjInKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zdGF0ZS5wbGFjZWRSaWdodFJlY3QpIHtcbiAgICAgIHRoaXMuZHJhd1RpbGUoY3R4LCB0aGlzLmJvYXJkU2xvdHMucmVjdDEsICcjOUU3ODFDJywgJyNGM0QyN0EnLCBgJHtoYWxmQn14YCwgYCR7aGFsZkJ9IFx1MDBENyB4YCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGRyYXdTbG90T3V0bGluZSh0aGlzLmJvYXJkU2xvdHMucmVjdDEsIGAke2hhbGZCfXhgKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zdGF0ZS5wbGFjZWRCb3R0b21SZWN0KSB7XG4gICAgICB0aGlzLmRyYXdUaWxlKGN0eCwgdGhpcy5ib2FyZFNsb3RzLnJlY3QyLCAnIzlFNzgxQycsICcjRjNEMjdBJywgYCR7aGFsZkJ9eGAsIGB4IFx1MDBENyAke2hhbGZCfWApO1xuICAgIH0gZWxzZSB7XG4gICAgICBkcmF3U2xvdE91dGxpbmUodGhpcy5ib2FyZFNsb3RzLnJlY3QyLCBgJHtoYWxmQn14YCk7XG4gICAgfVxuXG4gICAgLy8gQ29ybmVyIHNxdWFyZVxuICAgIGlmICh0aGlzLnN0YXRlLmNvcm5lclZhbHVlICE9PSBudWxsKSB7XG4gICAgICB0aGlzLmRyYXdUaWxlKGN0eCwgY29ybmVyU2xvdCwgJyMyNDc1NTUnLCAnIzlFRTZDNCcsIGArJHt0aGlzLnN0YXRlLmNvcm5lclZhbHVlfWAsIGAke2hhbGZCfVx1MDBENyR7aGFsZkJ9YCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gdGhpcy5zdGF0ZS5zdGFnZSA9PT0gJ2Nob29zZV9jb3JuZXInICYmIE1hdGguc2luKHRoaXMudGltZSAqIDYpID4gMDtcbiAgICAgIGRyYXdTbG90T3V0bGluZShjb3JuZXJTbG90LCBgJHtoYWxmQn1cdTAwRDcke2hhbGZCfSA9ID9gLCBwdWxzZSB8fCB0aGlzLnN0YXRlLnN0YWdlID09PSAnY2hvb3NlX2Nvcm5lcicpO1xuICAgIH1cblxuICAgIC8vIFNpZGUgbGVuZ3RoIGRpbWVuc2lvbiBsYWJlbHNcbiAgICBjdHguZmlsbFN0eWxlID0gJyNGM0QyN0EnO1xuICAgIGN0eC5mb250ID0gJzcwMCAxMnB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KCd4JywgYm9hcmRYICsgeFNpemUgKiAwLjUsIGJvYXJkWSAtIDE0KTtcbiAgICBjdHguZmlsbFRleHQoYCR7aGFsZkJ9YCwgYm9hcmRYICsgeFNpemUgKyA0ICsgYkhhbGZTaXplICogMC41LCBib2FyZFkgLSAxNCk7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LmZpbGxUZXh0KCd4JywgYm9hcmRYIC0gMTQsIGJvYXJkWSArIHhTaXplICogMC41ICsgNCk7XG4gICAgY3R4LmZpbGxUZXh0KGAke2hhbGZCfWAsIGJvYXJkWCAtIDE0LCBib2FyZFkgKyB4U2l6ZSArIDQgKyBiSGFsZlNpemUgKiAwLjUgKyA0KTtcblxuICAgIC8vIFJpZ2h0IHNpZGUgcGFuZWw6IEJyYXNzIFRpbGUgVHJheSBPUiBBc3Ryb2xhYmUgU2NhbGUgUHJvb2YgQ2FyZFxuICAgIHRoaXMudHJheUhpdFJlY3RzID0gW107XG4gICAgaWYgKGlzV2lkZSkge1xuICAgICAgY29uc3QgcnggPSBieCArIGJ3ICogMC41ODtcbiAgICAgIGNvbnN0IHJ3ID0gYncgKiAwLjM4O1xuICAgICAgY29uc3QgcnkgPSBieSArIDQ4O1xuICAgICAgY29uc3QgcmggPSBiaCAtIDY4O1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjQ2LCAyMzYsIDIxMiwgMC4wNiknO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjEyLCAxNzUsIDU1LCAwLjM1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCByeCwgcnksIHJ3LCByaCwgMTIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjRjNEMjdBJztcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxMnB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG5cbiAgICAgIGlmICh0aGlzLnN0YXRlLnN0YWdlID09PSAncGxhY2VfdGlsZXMnKSB7XG4gICAgICAgIGN0eC5maWxsVGV4dCgnR0VPTUVUUklDIFRJTEVTIChUQVAgT1IgRFJBRyknLCByeCArIDE0LCByeSArIDI0KTtcbiAgICAgICAgY29uc3QgdGlsZUl0ZW1zOiBBcnJheTx7IGlkOiAneDInIHwgJ3JlY3QxJyB8ICdyZWN0Mic7IHBsYWNlZDogYm9vbGVhbjsgbGFiZWw6IHN0cmluZzsgc3ViOiBzdHJpbmc7IGJnOiBzdHJpbmc7IGJvcmRlcjogc3RyaW5nIH0+ID0gW1xuICAgICAgICAgIHsgaWQ6ICd4MicsIHBsYWNlZDogdGhpcy5zdGF0ZS5wbGFjZWRYMiwgbGFiZWw6ICd4XHUwMEIyIFNxdWFyZScsIHN1YjogJ0FyZWEgPSB4IFx1MDBENyB4JywgYmc6ICcjMUU0QThBJywgYm9yZGVyOiAnIzdBQjRGRicgfSxcbiAgICAgICAgICB7IGlkOiAncmVjdDEnLCBwbGFjZWQ6IHRoaXMuc3RhdGUucGxhY2VkUmlnaHRSZWN0LCBsYWJlbDogYCR7aGFsZkJ9eCBCYXIgKFJpZ2h0KWAsIHN1YjogYEhhbGYgb2YgJHt0aGlzLmNvbmZpZy5ifXhgLCBiZzogJyM5RTc4MUMnLCBib3JkZXI6ICcjRjNEMjdBJyB9LFxuICAgICAgICAgIHsgaWQ6ICdyZWN0MicsIHBsYWNlZDogdGhpcy5zdGF0ZS5wbGFjZWRCb3R0b21SZWN0LCBsYWJlbDogYCR7aGFsZkJ9eCBCYXIgKEJvdHRvbSlgLCBzdWI6IGBIYWxmIG9mICR7dGhpcy5jb25maWcuYn14YCwgYmc6ICcjOUU3ODFDJywgYm9yZGVyOiAnI0YzRDI3QScgfSxcbiAgICAgICAgXTtcbiAgICAgICAgY29uc3QgY2FyZEggPSBNYXRoLm1pbig1NCwgKHJoIC0gNTQpIC8gMyAtIDgpO1xuICAgICAgICB0aWxlSXRlbXMuZm9yRWFjaCgoaXRlbSwgaSkgPT4ge1xuICAgICAgICAgIGNvbnN0IGN5ID0gcnkgKyAzOCArIGkgKiAoY2FyZEggKyAxMCk7XG4gICAgICAgICAgY29uc3QgcmVjdCA9IHsgeDogcnggKyAxNCwgeTogY3ksIHc6IHJ3IC0gMjgsIGg6IGNhcmRIIH07XG4gICAgICAgICAgaWYgKCFpdGVtLnBsYWNlZCkge1xuICAgICAgICAgICAgdGhpcy50cmF5SGl0UmVjdHMucHVzaCh7IGlkOiBpdGVtLmlkLCAuLi5yZWN0IH0pO1xuICAgICAgICAgICAgdGhpcy5kcmF3VGlsZShjdHgsIHJlY3QsIGl0ZW0uYmcsIGl0ZW0uYm9yZGVyLCBpdGVtLmxhYmVsLCBpdGVtLnN1Yik7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg0NywgMTM4LCAxMDMsIDAuMjIpJztcbiAgICAgICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE1OCwgMjMwLCAxOTYsIDAuNDUpJztcbiAgICAgICAgICAgIHRoaXMucm91bmRSZWN0KGN0eCwgcmVjdC54LCByZWN0LnksIHJlY3QudywgcmVjdC5oLCA4KTtcbiAgICAgICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgICAgICBjdHguZmlsbFN0eWxlID0gJyM5RUU2QzQnO1xuICAgICAgICAgICAgY3R4LmZvbnQgPSAnNzAwIDEzcHggU3BlY3RyYWwsIHNlcmlmJztcbiAgICAgICAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgICAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgICAgICAgIGN0eC5maWxsVGV4dChgXHUyNzEzICR7aXRlbS5sYWJlbH0gUGxhY2VkYCwgcmVjdC54ICsgcmVjdC53ICogMC41LCByZWN0LnkgKyByZWN0LmggKiAwLjUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjdHguZmlsbFRleHQoJ0FMR0VCUkFJQyBCQUxBTkNFJywgcnggKyAxNCwgcnkgKyAyNCk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI0ZGRjhFNic7XG4gICAgICAgIGN0eC5mb250ID0gJzQwMCAxNXB4IFNwZWN0cmFsLCBzZXJpZic7XG4gICAgICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgICAgIGNvbnN0IGxpbmVzID1cbiAgICAgICAgICB0aGlzLnN0YXRlLnN0YWdlID09PSAnY2hvb3NlX2Nvcm5lcidcbiAgICAgICAgICAgID8gW1xuICAgICAgICAgICAgICAgIGBDdXJyZW50IGFyZWE6IHhcdTAwQjIgKyAke3RoaXMuY29uZmlnLmJ9eCA9ICR7dGhpcy5jb25maWcuY31gLFxuICAgICAgICAgICAgICAgIGBNaXNzaW5nIGNvcm5lcjogJHtoYWxmQn0gXHUwMEQ3ICR7aGFsZkJ9YCxcbiAgICAgICAgICAgICAgICBgUGljayB0aGUgY29ybmVyIGFyZWEgYmVsb3dgLFxuICAgICAgICAgICAgICAgIGB0byBjb21wbGV0ZSB0aGUgYmlnIHNxdWFyZSFgLFxuICAgICAgICAgICAgICBdXG4gICAgICAgICAgICA6IHRoaXMuc3RhdGUuc3RhZ2UgPT09ICdzb2x2ZV94J1xuICAgICAgICAgICAgPyBbXG4gICAgICAgICAgICAgICAgYFBlcmZlY3Qgc3F1YXJlIGZvcm1lZDpgLFxuICAgICAgICAgICAgICAgIGAoeCArICR7aGFsZkJ9KVx1MDBCMiA9ICR7dGhpcy5jb25maWcuY30gKyAke2Nvcm5lckFyZWF9ID0gJHt0b3RhbEFyZWF9YCxcbiAgICAgICAgICAgICAgICBgU3F1YXJlIHJvb3Qgb2YgJHt0b3RhbEFyZWF9IGlzICR7ZnVsbFNpZGV9LmAsXG4gICAgICAgICAgICAgICAgYFNvIHggKyAke2hhbGZCfSA9ICR7ZnVsbFNpZGV9LiBQaWNrIHggYmVsb3chYCxcbiAgICAgICAgICAgICAgXVxuICAgICAgICAgICAgOiBbXG4gICAgICAgICAgICAgICAgYFByb29mIENvbXBsZXRlIWAsXG4gICAgICAgICAgICAgICAgYHggPSAke3RoaXMuY29uZmlnLnNvbHV0aW9uWH0gJHt0aGlzLmNvbmZpZy51bml0TGFiZWx9YCxcbiAgICAgICAgICAgICAgICBgWW91ciBhc3Ryb2xhYmUgcmltIG5vdGNoZXNgLFxuICAgICAgICAgICAgICAgIGBhcmUgZW5ncmF2ZWQgd2l0aCBwcmVjaXNpb24hYCxcbiAgICAgICAgICAgICAgXTtcbiAgICAgICAgbGluZXMuZm9yRWFjaCgobG4sIGlkeCkgPT4ge1xuICAgICAgICAgIGN0eC5maWxsVGV4dChsbiwgcnggKyAxNCwgcnkgKyA1NCArIGlkeCAqIDI0KTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRHJhdyBjdXJyZW50bHkgZHJhZ2dlZCBnaG9zdCB0aWxlXG4gICAgaWYgKHRoaXMuZHJhZ2dpbmdUaWxlKSB7XG4gICAgICBjb25zdCBsYWJlbCA9IHRoaXMuZHJhZ2dpbmdUaWxlID09PSAneDInID8gJ3hcdTAwQjInIDogYCR7aGFsZkJ9eGA7XG4gICAgICBjb25zdCBiZyA9IHRoaXMuZHJhZ2dpbmdUaWxlID09PSAneDInID8gJyMxRTRBOEEnIDogJyM5RTc4MUMnO1xuICAgICAgY29uc3QgYm9yZGVyID0gdGhpcy5kcmFnZ2luZ1RpbGUgPT09ICd4MicgPyAnIzdBQjRGRicgOiAnI0YzRDI3QSc7XG4gICAgICB0aGlzLmRyYXdUaWxlKFxuICAgICAgICBjdHgsXG4gICAgICAgIHsgeDogdGhpcy5kcmFnUG9zLnggLSA0MiwgeTogdGhpcy5kcmFnUG9zLnkgLSAyNiwgdzogODQsIGg6IDUyIH0sXG4gICAgICAgIGJnLFxuICAgICAgICBib3JkZXIsXG4gICAgICAgIGxhYmVsLFxuICAgICAgICAnRHJvcCBvbiBtYXQnLFxuICAgICAgKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VGlsZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICByOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyB3OiBudW1iZXI7IGg6IG51bWJlciB9LFxuICAgIGJnOiBzdHJpbmcsXG4gICAgYm9yZGVyOiBzdHJpbmcsXG4gICAgdGl0bGU6IHN0cmluZyxcbiAgICBzdWI6IHN0cmluZyxcbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHIueCwgci55LCByLncsIHIuaCwgOCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJnO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYm9yZGVyO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnI0ZGRkZGRic7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDE2cHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KHRpdGxlLCByLnggKyByLncgKiAwLjUsIHIueSArIHIuaCAqIDAuNDIpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI1NSwgMjQ4LCAyMzAsIDAuODUpJztcbiAgICBjdHguZm9udCA9ICc0MDAgMTJweCBTcGVjdHJhbCwgc2VyaWYnO1xuICAgIGN0eC5maWxsVGV4dChzdWIsIHIueCArIHIudyAqIDAuNSwgci55ICsgci5oICogMC43Mik7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcm91bmRSZWN0KGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCB4OiBudW1iZXIsIHk6IG51bWJlciwgdzogbnVtYmVyLCBoOiBudW1iZXIsIHI6IG51bWJlcik6IHZvaWQge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHggKyByLCB5KTtcbiAgICBjdHgubGluZVRvKHggKyB3IC0gciwgeSk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHksIHggKyB3LCB5ICsgcik7XG4gICAgY3R4LmxpbmVUbyh4ICsgdywgeSArIGggLSByKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4ICsgdywgeSArIGgsIHggKyB3IC0gciwgeSArIGgpO1xuICAgIGN0eC5saW5lVG8oeCArIHIsIHkgKyBoKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4LCB5ICsgaCwgeCwgeSArIGggLSByKTtcbiAgICBjdHgubGluZVRvKHgsIHkgKyByKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4LCB5LCB4ICsgciwgeSk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBBdGxhc0F1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBBc3Ryb2xhYmVNaXNzaW9uQ29uZmlnLCBMb2FkZWRBc3NldHMgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCB0eXBlIEFzdHJvbGFiZVBoYXNlID0gJ2NhbGlicmF0ZScgfCAnc3RhcmxpZ2h0JztcbmV4cG9ydCB0eXBlIERpYWxUYXJnZXQgPSAnYWxpZGFkZScgfCAncmV0ZSc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgQXN0cm9sYWJlU3RhdGUge1xuICBwaGFzZTogQXN0cm9sYWJlUGhhc2U7XG4gIGFjdGl2ZURpYWw6IERpYWxUYXJnZXQ7XG4gIGFsaWRhZGVEZWc6IG51bWJlcjsgLy8gMC4uOTBcbiAgcmV0ZURlZzogbnVtYmVyOyAvLyAwLi4zNjBcbiAgY2FsaWJyYXRpb25Mb2NrZWQ6IGJvb2xlYW47XG4gIGxvY2tlZEJlZm9yZVN1bnNldDogYm9vbGVhbjtcbiAgbG9ja2VkU3RhcnM6IG51bWJlcjsgLy8gMC4uc3RhcnMubGVuZ3RoXG4gIGNvbXBsZXRlZDogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGNsYXNzIEFzdHJvbGFiZVN0YXRpb24ge1xuICBwdWJsaWMgc3RhdGU6IEFzdHJvbGFiZVN0YXRlO1xuICBwcml2YXRlIGNvbmZpZzogQXN0cm9sYWJlTWlzc2lvbkNvbmZpZztcbiAgcHJpdmF0ZSBhdWRpbzogQXRsYXNBdWRpbztcbiAgcHJpdmF0ZSBjZW50ZXIgPSB7IHg6IDAsIHk6IDAsIHI6IDEyMCB9O1xuICBwcml2YXRlIGRyYWdnaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdERyYWdBbmdsZSA9IDA7XG4gIHByaXZhdGUgdGltZSA9IDA7XG4gIHByaXZhdGUgYmdTdGFyczogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlcjsgczogbnVtYmVyOyBwOiBudW1iZXIgfT4gPSBbXTtcbiAgcHJpdmF0ZSBvbkVudGVyU3RhcmxpZ2h0OiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uQ29tcGxldGU6IChib251czogbnVtYmVyKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uVG9hc3Q6IChtc2c6IHN0cmluZykgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcihcbiAgICBjb25maWc6IEFzdHJvbGFiZU1pc3Npb25Db25maWcsXG4gICAgYXVkaW86IEF0bGFzQXVkaW8sXG4gICAgb25FbnRlclN0YXJsaWdodDogKCkgPT4gdm9pZCxcbiAgICBvbkNvbXBsZXRlOiAoYm9udXM6IG51bWJlcikgPT4gdm9pZCxcbiAgICBvblRvYXN0OiAobXNnOiBzdHJpbmcpID0+IHZvaWQsXG4gICkge1xuICAgIHRoaXMuY29uZmlnID0gY29uZmlnO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLm9uRW50ZXJTdGFybGlnaHQgPSBvbkVudGVyU3RhcmxpZ2h0O1xuICAgIHRoaXMub25Db21wbGV0ZSA9IG9uQ29tcGxldGU7XG4gICAgdGhpcy5vblRvYXN0ID0gb25Ub2FzdDtcbiAgICB0aGlzLnN0YXRlID0gdGhpcy5jcmVhdGVJbml0aWFsU3RhdGUoY29uZmlnKTtcbiAgICB0aGlzLmluaXRCZ1N0YXJzKCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUluaXRpYWxTdGF0ZShjb25maWc6IEFzdHJvbGFiZU1pc3Npb25Db25maWcpOiBBc3Ryb2xhYmVTdGF0ZSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHBoYXNlOiAnY2FsaWJyYXRlJyxcbiAgICAgIGFjdGl2ZURpYWw6ICdhbGlkYWRlJyxcbiAgICAgIGFsaWRhZGVEZWc6IE1hdGgubWF4KDEwLCBNYXRoLm1pbig3OCwgY29uZmlnLnRhcmdldEFsdGl0dWRlRGVnICsgMjIpKSxcbiAgICAgIHJldGVEZWc6IChjb25maWcudGFyZ2V0UmV0ZURlZyArIDg1KSAlIDM2MCxcbiAgICAgIGNhbGlicmF0aW9uTG9ja2VkOiBmYWxzZSxcbiAgICAgIGxvY2tlZEJlZm9yZVN1bnNldDogZmFsc2UsXG4gICAgICBsb2NrZWRTdGFyczogMCxcbiAgICAgIGNvbXBsZXRlZDogZmFsc2UsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdEJnU3RhcnMoKTogdm9pZCB7XG4gICAgdGhpcy5iZ1N0YXJzID0gW107XG4gICAgbGV0IHNlZWQgPSAxMDY0O1xuICAgIGNvbnN0IHJhbmQgPSAoKSA9PiB7XG4gICAgICBzZWVkID0gKHNlZWQgKiAxNjgwNykgJSAyMTQ3NDgzNjQ3O1xuICAgICAgcmV0dXJuIChzZWVkIC0gMSkgLyAyMTQ3NDgzNjQ2O1xuICAgIH07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2NTsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gcmFuZCgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5zcXJ0KHJhbmQoKSkgKiAwLjkyO1xuICAgICAgdGhpcy5iZ1N0YXJzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLmNvcyhhKSAqIGRpc3QsXG4gICAgICAgIHk6IE1hdGguc2luKGEpICogZGlzdCxcbiAgICAgICAgczogMC44ICsgcmFuZCgpICogMS44LFxuICAgICAgICBwOiByYW5kKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZXNldChjb25maWc6IEFzdHJvbGFiZU1pc3Npb25Db25maWcpOiB2b2lkIHtcbiAgICB0aGlzLmNvbmZpZyA9IGNvbmZpZztcbiAgICB0aGlzLnN0YXRlID0gdGhpcy5jcmVhdGVJbml0aWFsU3RhdGUoY29uZmlnKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRBY3RpdmVEaWFsKGRpYWw6IERpYWxUYXJnZXQpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLmFjdGl2ZURpYWwgPSBkaWFsO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnYnJhc3NfY2xpY2snKTtcbiAgfVxuXG4gIHB1YmxpYyBudWRnZURpYWwoZGVsdGFEZWc6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnBoYXNlICE9PSAnY2FsaWJyYXRlJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLnN0YXRlLmFjdGl2ZURpYWwgPT09ICdhbGlkYWRlJykge1xuICAgICAgdGhpcy5zdGF0ZS5hbGlkYWRlRGVnID0gTWF0aC5tYXgoNSwgTWF0aC5taW4oODUsIE1hdGgucm91bmQodGhpcy5zdGF0ZS5hbGlkYWRlRGVnICsgZGVsdGFEZWcpKSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhdGUucmV0ZURlZyA9ICgoTWF0aC5yb3VuZCh0aGlzLnN0YXRlLnJldGVEZWcgKyBkZWx0YURlZykgJSAzNjApICsgMzYwKSAlIDM2MDtcbiAgICB9XG4gICAgdGhpcy5hdWRpby5wbGF5KCdicmFzc19jbGljaycsIHsgdm9sdW1lOiAwLjU1IH0pO1xuICB9XG5cbiAgcHVibGljIGlzQWxpZGFkZUFsaWduZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIE1hdGguYWJzKHRoaXMuc3RhdGUuYWxpZGFkZURlZyAtIHRoaXMuY29uZmlnLnRhcmdldEFsdGl0dWRlRGVnKSA8PSAzO1xuICB9XG5cbiAgcHVibGljIGlzUmV0ZUFsaWduZWQoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgZGlmZiA9IE1hdGguYWJzKCgodGhpcy5zdGF0ZS5yZXRlRGVnIC0gdGhpcy5jb25maWcudGFyZ2V0UmV0ZURlZyArIDU0MCkgJSAzNjApIC0gMTgwKTtcbiAgICByZXR1cm4gZGlmZiA8PSA4O1xuICB9XG5cbiAgcHVibGljIHRyeUxvY2tDYWxpYnJhdGlvbihpc05pZ2h0OiBib29sZWFuKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc3RhdGUucGhhc2UgPT09ICdzdGFybGlnaHQnKSByZXR1cm4gdHJ1ZTtcbiAgICBpZiAoIXRoaXMuaXNBbGlkYWRlQWxpZ25lZCgpIHx8ICF0aGlzLmlzUmV0ZUFsaWduZWQoKSkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdlcnJvcl90aHVkJyk7XG4gICAgICB0aGlzLm9uVG9hc3QoXG4gICAgICAgIGBBbGlnbiBBbGlkYWRlIHRvICR7dGhpcy5jb25maWcudGFyZ2V0QWx0aXR1ZGVEZWd9XHUwMEIwIGFuZCBSZXRlIHRvICR7dGhpcy5jb25maWcudGFyZ2V0UmV0ZURlZ31cdTAwQjAgZmlyc3QhYCxcbiAgICAgICk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIHRoaXMuc3RhdGUuY2FsaWJyYXRpb25Mb2NrZWQgPSB0cnVlO1xuICAgIHRoaXMuc3RhdGUubG9ja2VkQmVmb3JlU3Vuc2V0ID0gIWlzTmlnaHQ7XG4gICAgdGhpcy5zdGF0ZS5waGFzZSA9ICdzdGFybGlnaHQnO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnbGlnaHRfY2hpbWUnKTtcbiAgICB0aGlzLm9uVG9hc3QoXG4gICAgICAhaXNOaWdodFxuICAgICAgICA/ICdHb2xkZW4gSG91ciBDYWxpYnJhdGlvbiBMb2NrZWQhIFN3aXRjaGluZyB0byBOaWdodHRpbWUgU3RhcmxpZ2h0IENoYXJ0LidcbiAgICAgICAgOiAnQXN0cm9sYWJlIENhbGlicmF0ZWQhIE5vdyBjaGFydCB0aGUgbmF2aWdhdGlvbiBzdGFycy4nLFxuICAgICk7XG4gICAgdGhpcy5vbkVudGVyU3RhcmxpZ2h0KCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgc3dpdGNoVG9TdGFybGlnaHRBdER1c2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdGUucGhhc2UgPT09ICdjYWxpYnJhdGUnICYmICF0aGlzLnN0YXRlLmNhbGlicmF0aW9uTG9ja2VkKSB7XG4gICAgICAvLyBBbGxvdyBwbGF5ZXIgdG8gZWl0aGVyIGZpbmlzaCBjYWxpYnJhdGlvbiBvciBqdW1wIHRvIHN0YXJsaWdodCBzZWFtbGVzc2x5XG4gICAgICB0aGlzLm9uVG9hc3QoJ0R1c2sgaGFzIGZhbGxlbiEgRmluaXNoIGNhbGlicmF0aW5nIG9yIGNsaWNrIFwiU3RhcmxpZ2h0IENoYXJ0XCIgdG8gbmF2aWdhdGUgYnkgc3RhcnMuJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGZvcmNlU3RhcmxpZ2h0TW9kZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5waGFzZSA9PT0gJ2NhbGlicmF0ZScpIHtcbiAgICAgIHRoaXMuc3RhdGUucGhhc2UgPSAnc3RhcmxpZ2h0JztcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgncGFyY2htZW50X2ZsaXAnKTtcbiAgICAgIHRoaXMub25FbnRlclN0YXJsaWdodCgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudGltZSArPSBkdDtcbiAgfVxuXG4gIHB1YmxpYyBoYW5kbGVLZXkoa2V5OiBzdHJpbmcsIGlzTmlnaHQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5waGFzZSA9PT0gJ2NhbGlicmF0ZScpIHtcbiAgICAgIGlmIChrZXkgPT09ICdBcnJvd0xlZnQnKSB0aGlzLm51ZGdlRGlhbCgtMik7XG4gICAgICBlbHNlIGlmIChrZXkgPT09ICdBcnJvd1JpZ2h0JykgdGhpcy5udWRnZURpYWwoMik7XG4gICAgICBlbHNlIGlmIChrZXkgPT09ICdBcnJvd1VwJyB8fCBrZXkgPT09ICdBcnJvd0Rvd24nIHx8IGtleSA9PT0gJ1RhYicpIHtcbiAgICAgICAgdGhpcy5zZXRBY3RpdmVEaWFsKHRoaXMuc3RhdGUuYWN0aXZlRGlhbCA9PT0gJ2FsaWRhZGUnID8gJ3JldGUnIDogJ2FsaWRhZGUnKTtcbiAgICAgIH0gZWxzZSBpZiAoa2V5ID09PSAnRW50ZXInIHx8IGtleSA9PT0gJyAnKSB7XG4gICAgICAgIHRoaXMudHJ5TG9ja0NhbGlicmF0aW9uKGlzTmlnaHQpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5zdGF0ZS5waGFzZSA9PT0gJ3N0YXJsaWdodCcgJiYgIXRoaXMuc3RhdGUuY29tcGxldGVkKSB7XG4gICAgICBpZiAoa2V5ID09PSAnRW50ZXInIHx8IGtleSA9PT0gJyAnKSB7XG4gICAgICAgIHRoaXMubG9ja05leHRTdGFyKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGxvY2tOZXh0U3RhcigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5jb21wbGV0ZWQpIHJldHVybjtcbiAgICBjb25zdCBzdGFyID0gdGhpcy5jb25maWcuc3RhcnNbdGhpcy5zdGF0ZS5sb2NrZWRTdGFyc107XG4gICAgaWYgKCFzdGFyKSByZXR1cm47XG4gICAgdGhpcy5zdGF0ZS5sb2NrZWRTdGFycyArPSAxO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnbGlnaHRfY2hpbWUnLCB7IHJhdGU6IDAuOTUgKyB0aGlzLnN0YXRlLmxvY2tlZFN0YXJzICogMC4xMiB9KTtcbiAgICB0aGlzLm9uVG9hc3QoYExvY2tlZCAke3N0YXIubmFtZX0gKCR7c3Rhci5jb25zdGVsbGF0aW9ufSk6ICR7c3Rhci5mYWN0fWApO1xuICAgIGlmICh0aGlzLnN0YXRlLmxvY2tlZFN0YXJzID49IHRoaXMuY29uZmlnLnN0YXJzLmxlbmd0aCkge1xuICAgICAgdGhpcy5zdGF0ZS5jb21wbGV0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdwdXp6bGVfc29sdmUnKTtcbiAgICAgIGNvbnN0IGJvbnVzID0gdGhpcy5zdGF0ZS5sb2NrZWRCZWZvcmVTdW5zZXQgPyAzNTAgOiAyMjA7XG4gICAgICB0aGlzLm9uQ29tcGxldGUoYm9udXMpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBvblBvaW50ZXJEb3duKHB4OiBudW1iZXIsIHB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkeCA9IHB4IC0gdGhpcy5jZW50ZXIueDtcbiAgICBjb25zdCBkeSA9IHB5IC0gdGhpcy5jZW50ZXIueTtcbiAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuXG4gICAgaWYgKHRoaXMuc3RhdGUucGhhc2UgPT09ICdjYWxpYnJhdGUnKSB7XG4gICAgICBpZiAoZGlzdCA8PSB0aGlzLmNlbnRlci5yICogMS4xMikge1xuICAgICAgICB0aGlzLmRyYWdnaW5nID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5sYXN0RHJhZ0FuZ2xlID0gTWF0aC5hdGFuMihkeSwgZHgpO1xuICAgICAgICAvLyBJbm5lciBoYWxmID0gYWxpZGFkZSwgb3V0ZXIgcmluZyA9IHJldGVcbiAgICAgICAgdGhpcy5zdGF0ZS5hY3RpdmVEaWFsID0gZGlzdCA8IHRoaXMuY2VudGVyLnIgKiAwLjU2ID8gJ2FsaWRhZGUnIDogJ3JldGUnO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2JyYXNzX2NsaWNrJywgeyB2b2x1bWU6IDAuNCB9KTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuc3RhdGUucGhhc2UgPT09ICdzdGFybGlnaHQnICYmICF0aGlzLnN0YXRlLmNvbXBsZXRlZCkge1xuICAgICAgY29uc3QgdGFyZ2V0ID0gdGhpcy5jb25maWcuc3RhcnNbdGhpcy5zdGF0ZS5sb2NrZWRTdGFyc107XG4gICAgICBpZiAoIXRhcmdldCkgcmV0dXJuO1xuICAgICAgY29uc3Qgc3ggPSB0aGlzLmNlbnRlci54ICsgdGFyZ2V0LnggKiB0aGlzLmNlbnRlci5yICogMC44ODtcbiAgICAgIGNvbnN0IHN5ID0gdGhpcy5jZW50ZXIueSArIHRhcmdldC55ICogdGhpcy5jZW50ZXIuciAqIDAuODg7XG4gICAgICBpZiAoTWF0aC5oeXBvdChweCAtIHN4LCBweSAtIHN5KSA8PSBNYXRoLm1heCgzNiwgdGhpcy5jZW50ZXIuciAqIDAuMjIpKSB7XG4gICAgICAgIHRoaXMubG9ja05leHRTdGFyKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIG9uUG9pbnRlck1vdmUocHg6IG51bWJlciwgcHk6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5kcmFnZ2luZyB8fCB0aGlzLnN0YXRlLnBoYXNlICE9PSAnY2FsaWJyYXRlJykgcmV0dXJuO1xuICAgIGNvbnN0IGR4ID0gcHggLSB0aGlzLmNlbnRlci54O1xuICAgIGNvbnN0IGR5ID0gcHkgLSB0aGlzLmNlbnRlci55O1xuICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5hdGFuMihkeSwgZHgpO1xuICAgIGxldCBkZWx0YSA9IGFuZ2xlIC0gdGhpcy5sYXN0RHJhZ0FuZ2xlO1xuICAgIHdoaWxlIChkZWx0YSA+IE1hdGguUEkpIGRlbHRhIC09IE1hdGguUEkgKiAyO1xuICAgIHdoaWxlIChkZWx0YSA8IC1NYXRoLlBJKSBkZWx0YSArPSBNYXRoLlBJICogMjtcbiAgICB0aGlzLmxhc3REcmFnQW5nbGUgPSBhbmdsZTtcblxuICAgIGNvbnN0IGRlbHRhRGVnID0gKGRlbHRhICogMTgwKSAvIE1hdGguUEk7XG4gICAgaWYgKHRoaXMuc3RhdGUuYWN0aXZlRGlhbCA9PT0gJ2FsaWRhZGUnKSB7XG4gICAgICB0aGlzLnN0YXRlLmFsaWRhZGVEZWcgPSBNYXRoLm1heCg1LCBNYXRoLm1pbig4NSwgdGhpcy5zdGF0ZS5hbGlkYWRlRGVnIC0gZGVsdGFEZWcpKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGF0ZS5yZXRlRGVnID0gKCh0aGlzLnN0YXRlLnJldGVEZWcgKyBkZWx0YURlZykgJSAzNjAgKyAzNjApICUgMzYwO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBvblBvaW50ZXJVcCgpOiB2b2lkIHtcbiAgICB0aGlzLmRyYWdnaW5nID0gZmFsc2U7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHdpZHRoOiBudW1iZXIsXG4gICAgaGVpZ2h0OiBudW1iZXIsXG4gICAgYXNzZXRzOiBMb2FkZWRBc3NldHMsXG4gICAgc3VuZG93blJhdGlvOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHRvcFNhZmUgPSBNYXRoLm1pbigxMDgsIE1hdGgubWF4KDc4LCBoZWlnaHQgKiAwLjE0KSk7XG4gICAgY29uc3QgYm90U2FmZSA9IE1hdGgubWluKDExOCwgTWF0aC5tYXgoODgsIGhlaWdodCAqIDAuMTYpKTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgyMjAsIGhlaWdodCAtIHRvcFNhZmUgLSBib3RTYWZlKTtcbiAgICBjb25zdCBwYWRYID0gTWF0aC5tYXgoMTYsIE1hdGgubWluKDQ4LCB3aWR0aCAqIDAuMDQpKTtcbiAgICBjb25zdCBidyA9IHdpZHRoIC0gcGFkWCAqIDI7XG5cbiAgICBjb25zdCByID0gTWF0aC5taW4oYXZhaWxIICogMC40MywgYncgKiAwLjM0LCAxOTUpO1xuICAgIGNvbnN0IGN4ID0gd2lkdGggKiAwLjU7XG4gICAgY29uc3QgY3kgPSB0b3BTYWZlICsgYXZhaWxIICogMC41MjtcbiAgICB0aGlzLmNlbnRlciA9IHsgeDogY3gsIHk6IGN5LCByIH07XG5cbiAgICBjdHguc2F2ZSgpO1xuXG4gICAgLy8gU29mdCBjb2JhbHQgZnJhbWUgYmFja2Ryb3AgYmVoaW5kIGFzdHJvbGFiZVxuICAgIGNvbnN0IHBhbmVsVyA9IE1hdGgubWluKGJ3LCByICogMy41KTtcbiAgICBjb25zdCBwYW5lbEggPSBhdmFpbEg7XG4gICAgY29uc3QgcGFuZWxYID0gY3ggLSBwYW5lbFcgKiAwLjU7XG4gICAgY29uc3QgcGFuZWxZID0gdG9wU2FmZTtcblxuICAgIGNvbnN0IGJnR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChwYW5lbFgsIHBhbmVsWSwgcGFuZWxYLCBwYW5lbFkgKyBwYW5lbEgpO1xuICAgIGlmICh0aGlzLnN0YXRlLnBoYXNlID09PSAnc3RhcmxpZ2h0Jykge1xuICAgICAgYmdHcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSg2LCAxNSwgMzYsIDAuOTQpJyk7XG4gICAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDExLCAyNiwgNTYsIDAuOTYpJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMTEsIDI5LCA1OCwgMC44NiknKTtcbiAgICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjAsIDM0LCA2MiwgMC45MiknKTtcbiAgICB9XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBwYW5lbFgsIHBhbmVsWSwgcGFuZWxXLCBwYW5lbEgsIDE2KTtcbiAgICBjdHguZmlsbFN0eWxlID0gYmdHcmFkO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNENEFGMzcnO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEhlYWRlciBsYWJlbFxuICAgIGN0eC5maWxsU3R5bGUgPSAnI0YzRDI3QSc7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDEzcHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LmZpbGxUZXh0KFxuICAgICAgdGhpcy5zdGF0ZS5waGFzZSA9PT0gJ2NhbGlicmF0ZSdcbiAgICAgICAgPyBgQlJBU1MgQVNUUk9MQUJFIFx1MDBCNyBMQVRJVFVERSAke3RoaXMuY29uZmlnLmNpdHlMYXRpdHVkZX1cdTAwQjAgTmBcbiAgICAgICAgOiBgU1RBUkxJR0hUIENIQVJUIFx1MDBCNyAke3RoaXMuY29uZmlnLmNvbnN0ZWxsYXRpb25OYW1lLnRvVXBwZXJDYXNlKCl9YCxcbiAgICAgIHBhbmVsWCArIDE4LFxuICAgICAgcGFuZWxZICsgMjQsXG4gICAgKTtcblxuICAgIGlmICh0aGlzLnN0YXRlLnBoYXNlID09PSAnY2FsaWJyYXRlJykge1xuICAgICAgdGhpcy5yZW5kZXJDYWxpYnJhdGVQaGFzZShjdHgsIGN4LCBjeSwgciwgYXNzZXRzLCBzdW5kb3duUmF0aW8sIHBhbmVsWCwgcGFuZWxZLCBwYW5lbFcsIHBhbmVsSCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucmVuZGVyU3RhcmxpZ2h0UGhhc2UoY3R4LCBjeCwgY3ksIHIsIHBhbmVsWCwgcGFuZWxZLCBwYW5lbFcsIHBhbmVsSCk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ2FsaWJyYXRlUGhhc2UoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHI6IG51bWJlcixcbiAgICBhc3NldHM6IExvYWRlZEFzc2V0cyxcbiAgICBzdW5kb3duUmF0aW86IG51bWJlcixcbiAgICBwYW5lbFg6IG51bWJlcixcbiAgICBwYW5lbFk6IG51bWJlcixcbiAgICBwYW5lbFc6IG51bWJlcixcbiAgICBwYW5lbEg6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgLy8gU2V0dGluZyBzdW4gaW5kaWNhdG9yIGFyYyBvbiBsZWZ0IHNpZGUgKGlmIHdpZGUgZW5vdWdoKVxuICAgIGlmIChwYW5lbFcgPiByICogMi41NSkge1xuICAgICAgY29uc3Qgc3VuQXJjWCA9IHBhbmVsWCArIDU2O1xuICAgICAgY29uc3Qgc3VuQm90WSA9IHBhbmVsWSArIHBhbmVsSCAtIDM2O1xuICAgICAgY29uc3Qgc3VuVG9wWSA9IHBhbmVsWSArIDU2O1xuICAgICAgY29uc3Qgc3VuWSA9IHN1bkJvdFkgLSBzdW5kb3duUmF0aW8gKiAoc3VuQm90WSAtIHN1blRvcFkpO1xuXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNDMsIDIxMCwgMTIyLCAwLjM1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgNF0pO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhzdW5BcmNYLCBzdW5Ub3BZKTtcbiAgICAgIGN0eC5saW5lVG8oc3VuQXJjWCwgc3VuQm90WSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgICAvLyBIb3Jpem9uIGxpbmVcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjRTU4QzNBJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oc3VuQXJjWCAtIDI0LCBzdW5Cb3RZKTtcbiAgICAgIGN0eC5saW5lVG8oc3VuQXJjWCArIDI0LCBzdW5Cb3RZKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gU3VuIG9yYlxuICAgICAgY29uc3Qgc2cgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoc3VuQXJjWCwgc3VuWSwgMywgc3VuQXJjWCwgc3VuWSwgMjIpO1xuICAgICAgc2cuYWRkQ29sb3JTdG9wKDAsICcjRkZGNUMyJyk7XG4gICAgICBzZy5hZGRDb2xvclN0b3AoMC41LCAnI0YyQTkzQicpO1xuICAgICAgc2cuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDIyOSwgMTA3LCA1OCwgMCknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBzZztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoc3VuQXJjWCwgc3VuWSwgMjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI0YzRDI3QSc7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTBweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguZmlsbFRleHQoJ0hPUklaT04nLCBzdW5BcmNYLCBzdW5Cb3RZICsgMTQpO1xuICAgIH1cblxuICAgIC8vIERyYXcgb3JuYXRlIGJyYXNzIGFzdHJvbGFiZSBtYXRlciBzcHJpdGVcbiAgICBpZiAoYXNzZXRzLmFzdHJvbGFiZU1hdGVyKSB7XG4gICAgICBjb25zdCBkcmF3U2l6ZSA9IHIgKiAyLjQ1O1xuICAgICAgLy8gQ2lyY3VsYXIgbWF0ZXIgY2VudGVyIGluIDUxMng1MTIgc3ByaXRlIGlzIGF0IHkgPSAzMDguNXB4ICg2MC4yNSUgZnJvbSB0b3ApXG4gICAgICBjdHguZHJhd0ltYWdlKGFzc2V0cy5hc3Ryb2xhYmVNYXRlciwgY3ggLSBkcmF3U2l6ZSAqIDAuNSwgY3kgLSBkcmF3U2l6ZSAqIDAuNjAyNSwgZHJhd1NpemUsIGRyYXdTaXplKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzBCMUQzQSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEwO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNENEFGMzcnO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIFRhcmdldCBhbHRpdHVkZSBnaG9zdCBndWlkZSBsaW5lXG4gICAgY29uc3QgdGFyZ2V0QWx0UmFkID0gKC10aGlzLmNvbmZpZy50YXJnZXRBbHRpdHVkZURlZyAqIE1hdGguUEkpIC8gMTgwO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZShjeCwgY3kpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDEwNSwgMjI2LCAxNjgsIDAuNSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNSwgNV0pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKC1NYXRoLmNvcyh0YXJnZXRBbHRSYWQpICogciAqIDAuODQsIC1NYXRoLnNpbih0YXJnZXRBbHRSYWQpICogciAqIDAuODQpO1xuICAgIGN0eC5saW5lVG8oTWF0aC5jb3ModGFyZ2V0QWx0UmFkKSAqIHIgKiAwLjg0LCBNYXRoLnNpbih0YXJnZXRBbHRSYWQpICogciAqIDAuODQpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgLy8gVGFyZ2V0IFJldGUgbWFya2VyIG9uIHJpbVxuICAgIGNvbnN0IHRhcmdldFJldGVSYWQgPSAoKHRoaXMuY29uZmlnLnRhcmdldFJldGVEZWcgLSA5MCkgKiBNYXRoLlBJKSAvIDE4MDtcbiAgICBjdHguZmlsbFN0eWxlID0gJyM2OUUyQTgnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKE1hdGguY29zKHRhcmdldFJldGVSYWQpICogciAqIDAuODgsIE1hdGguc2luKHRhcmdldFJldGVSYWQpICogciAqIDAuODgsIDYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gUm90YXRpbmcgR29sZGVuIFJldGUgKHBpZXJjZWQgZWNsaXB0aWMgc3RhciB3aGVlbClcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5yb3RhdGUoKHRoaXMuc3RhdGUucmV0ZURlZyAqIE1hdGguUEkpIC8gMTgwKTtcbiAgICBjb25zdCByZXRlQWxpZ25lZCA9IHRoaXMuaXNSZXRlQWxpZ25lZCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHJldGVBbGlnbmVkID8gJyM2OUUyQTgnIDogJyNGM0QyN0EnO1xuICAgIGN0eC5saW5lV2lkdGggPSB0aGlzLnN0YXRlLmFjdGl2ZURpYWwgPT09ICdyZXRlJyA/IDMuMiA6IDI7XG4gICAgLy8gRWNjZW50cmljIGVjbGlwdGljIHJpbmdcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAtciAqIDAuMTQsIHIgKiAwLjU0LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIC8vIENhcmRpbmFsIG9ybmF0ZSBzdGFyIHBvaW50ZXJzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgIGNvbnN0IHBhID0gKGkgKiBNYXRoLlBJKSAvIDM7XG4gICAgICBjb25zdCBweCA9IE1hdGguY29zKHBhKSAqIHIgKiAwLjcyO1xuICAgICAgY29uc3QgcHkgPSBNYXRoLnNpbihwYSkgKiByICogMC43MjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oTWF0aC5jb3MocGEpICogciAqIDAuNDQsIE1hdGguc2luKHBhKSAqIHIgKiAwLjQ0KTtcbiAgICAgIGN0eC5saW5lVG8ocHgsIHB5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBpID09PSAwID8gJyNGRkY0QzInIDogJyNENEFGMzcnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhweCwgcHksIGkgPT09IDAgPyA1LjUgOiAzLjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICAgIC8vIFByaW1hcnkgbm9ydGggcG9pbnRlciB0cmlhbmdsZSBhdCB0b3AgKDAgZGVnIG9uIHJldGUpXG4gICAgY3R4LmZpbGxTdHlsZSA9IHJldGVBbGlnbmVkID8gJyM2OUUyQTgnIDogJyNGRkYyQjInO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDAsIC1yICogMC44OCk7XG4gICAgY3R4LmxpbmVUbygtNywgLXIgKiAwLjc0KTtcbiAgICBjdHgubGluZVRvKDcsIC1yICogMC43NCk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIFJvdGF0aW5nIEJyYXNzIEFsaWRhZGUgU2lnaHRpbmcgUnVsZVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY29uc3QgYWxpZGFkZVJhZCA9ICgtdGhpcy5zdGF0ZS5hbGlkYWRlRGVnICogTWF0aC5QSSkgLyAxODA7XG4gICAgY3R4LnJvdGF0ZShhbGlkYWRlUmFkKTtcbiAgICBjb25zdCBhbGlBbGlnbmVkID0gdGhpcy5pc0FsaWRhZGVBbGlnbmVkKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGFsaUFsaWduZWQgPyAncmdiYSgxMDUsIDIyNiwgMTY4LCAwLjkyKScgOiAncmdiYSgyNDMsIDIxMCwgMTIyLCAwLjkyKSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyMzQjJCMDgnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG5cbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygtciAqIDAuODQsIDApO1xuICAgIGN0eC5saW5lVG8oLXIgKiAwLjcyLCAtNyk7XG4gICAgY3R4LmxpbmVUbyhyICogMC43MiwgLTcpO1xuICAgIGN0eC5saW5lVG8ociAqIDAuODQsIDApO1xuICAgIGN0eC5saW5lVG8ociAqIDAuNzIsIDcpO1xuICAgIGN0eC5saW5lVG8oLXIgKiAwLjcyLCA3KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBDZW50ZXIgYnJhc3MgcGluXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjRkZGM0M0JztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAwLCA5LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBSaWdodC1zaWRlIGRpZ2l0YWwgZGVncmVlIHJlYWRvdXRcbiAgICBjb25zdCBhbGlPayA9IHRoaXMuaXNBbGlkYWRlQWxpZ25lZCgpO1xuICAgIGNvbnN0IHJldGVPayA9IHRoaXMuaXNSZXRlQWxpZ25lZCgpO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC5mb250ID0gJzcwMCAxM3B4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICBjdHguZmlsbFN0eWxlID0gYWxpT2sgPyAnIzY5RTJBOCcgOiAnI0YzRDI3QSc7XG4gICAgY3R4LmZpbGxUZXh0KFxuICAgICAgYEFMSURBREU6ICR7TWF0aC5yb3VuZCh0aGlzLnN0YXRlLmFsaWRhZGVEZWcpfVx1MDBCMCAvICR7dGhpcy5jb25maWcudGFyZ2V0QWx0aXR1ZGVEZWd9XHUwMEIwYCxcbiAgICAgIHBhbmVsWCArIHBhbmVsVyAtIDE4LFxuICAgICAgcGFuZWxZICsgMjQsXG4gICAgKTtcbiAgICBjdHguZmlsbFN0eWxlID0gcmV0ZU9rID8gJyM2OUUyQTgnIDogJyNFNkQ1QUUnO1xuICAgIGN0eC5maWxsVGV4dChcbiAgICAgIGBSRVRFOiAke01hdGgucm91bmQodGhpcy5zdGF0ZS5yZXRlRGVnKX1cdTAwQjAgLyAke3RoaXMuY29uZmlnLnRhcmdldFJldGVEZWd9XHUwMEIwYCxcbiAgICAgIHBhbmVsWCArIHBhbmVsVyAtIDE4LFxuICAgICAgcGFuZWxZICsgNDQsXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU3RhcmxpZ2h0UGhhc2UoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHI6IG51bWJlcixcbiAgICBwYW5lbFg6IG51bWJlcixcbiAgICBwYW5lbFk6IG51bWJlcixcbiAgICBwYW5lbFc6IG51bWJlcixcbiAgICBfcGFuZWxIOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIC8vIENlbGVzdGlhbCBkb21lIGNpcmNsZVxuICAgIGNvbnN0IGRvbWVHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4LCBjeSwgciAqIDAuMSwgY3gsIGN5LCByICogMS4wNSk7XG4gICAgZG9tZUdyYWQuYWRkQ29sb3JTdG9wKDAsICcjMTMyRTVDJyk7XG4gICAgZG9tZUdyYWQuYWRkQ29sb3JTdG9wKDAuNywgJyMwQTFBMzgnKTtcbiAgICBkb21lR3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwNTBEMUUnKTtcblxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgciAqIDEuMDIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZG9tZUdyYWQ7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI0Q0QUYzNyc7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQWx0aXR1ZGUgY29vcmRpbmF0ZSByaW5nc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIxMiwgMTc1LCA1NSwgMC4yMiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIFswLjMzLCAwLjY2LCAwLjkyXS5mb3JFYWNoKChmKSA9PiB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgciAqIGYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9KTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhjeCAtIHIsIGN5KTtcbiAgICBjdHgubGluZVRvKGN4ICsgciwgY3kpO1xuICAgIGN0eC5tb3ZlVG8oY3gsIGN5IC0gcik7XG4gICAgY3R4LmxpbmVUbyhjeCwgY3kgKyByKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBDYXJkaW5hbCBkaXJlY3Rpb25zXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjRjNEMjdBJztcbiAgICBjdHguZm9udCA9ICc3MDAgMTFweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC5maWxsVGV4dCgnTicsIGN4LCBjeSAtIHIgKyAxNCk7XG4gICAgY3R4LmZpbGxUZXh0KCdTJywgY3gsIGN5ICsgciAtIDYpO1xuICAgIGN0eC5maWxsVGV4dCgnRScsIGN4ICsgciAtIDEwLCBjeSArIDQpO1xuICAgIGN0eC5maWxsVGV4dCgnVycsIGN4IC0gciArIDEwLCBjeSArIDQpO1xuXG4gICAgLy8gVHdpbmtsaW5nIGJhY2tncm91bmQgc3RhcnNcbiAgICB0aGlzLmJnU3RhcnMuZm9yRWFjaCgoc3QpID0+IHtcbiAgICAgIGNvbnN0IGFscGhhID0gMC4zNSArIDAuNDUgKiBNYXRoLnNpbih0aGlzLnRpbWUgKiAyLjQgKyBzdC5wKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyMzUsIDI0MiwgMjU1LCAke2FscGhhLnRvRml4ZWQoMil9KWA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4ICsgc3QueCAqIHIgKiAwLjk1LCBjeSArIHN0LnkgKiByICogMC45NSwgc3QucywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9KTtcblxuICAgIC8vIERyYXcgbG9ja2VkIGNvbnN0ZWxsYXRpb24gZ29sZGVuIGxpbmVzXG4gICAgaWYgKHRoaXMuc3RhdGUubG9ja2VkU3RhcnMgPj0gMikge1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjQzLCAyMTAsIDEyMiwgMC44NSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5zdGF0ZS5sb2NrZWRTdGFyczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHMgPSB0aGlzLmNvbmZpZy5zdGFyc1tpXTtcbiAgICAgICAgY29uc3Qgc3ggPSBjeCArIHMueCAqIHIgKiAwLjg4O1xuICAgICAgICBjb25zdCBzeSA9IGN5ICsgcy55ICogciAqIDAuODg7XG4gICAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHN4LCBzeSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyhzeCwgc3kpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc3RhdGUubG9ja2VkU3RhcnMgPT09IHRoaXMuY29uZmlnLnN0YXJzLmxlbmd0aCkge1xuICAgICAgICBjb25zdCBzMCA9IHRoaXMuY29uZmlnLnN0YXJzWzBdO1xuICAgICAgICBjdHgubGluZVRvKGN4ICsgczAueCAqIHIgKiAwLjg4LCBjeSArIHMwLnkgKiByICogMC44OCk7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gVGFyZ2V0IG5hdmlnYXRpb24gc3RhcnNcbiAgICB0aGlzLmNvbmZpZy5zdGFycy5mb3JFYWNoKChzdGFyLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHN4ID0gY3ggKyBzdGFyLnggKiByICogMC44ODtcbiAgICAgIGNvbnN0IHN5ID0gY3kgKyBzdGFyLnkgKiByICogMC44ODtcbiAgICAgIGNvbnN0IGlzTG9ja2VkID0gaWR4IDwgdGhpcy5zdGF0ZS5sb2NrZWRTdGFycztcbiAgICAgIGNvbnN0IGlzTmV4dCA9IGlkeCA9PT0gdGhpcy5zdGF0ZS5sb2NrZWRTdGFycyAmJiAhdGhpcy5zdGF0ZS5jb21wbGV0ZWQ7XG5cbiAgICAgIGlmIChpc05leHQpIHtcbiAgICAgICAgY29uc3QgcHVsc2UgPSAxOCArIE1hdGguc2luKHRoaXMudGltZSAqIDUuMikgKiA1O1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI0YzRDI3QSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoc3gsIHN5LCBwdWxzZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFN0YXIgZ2xvd1xuICAgICAgY29uc3QgZ2xvdyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChzeCwgc3ksIDIsIHN4LCBzeSwgaXNMb2NrZWQgPyAyMCA6IDE0KTtcbiAgICAgIGdsb3cuYWRkQ29sb3JTdG9wKDAsIGlzTG9ja2VkID8gJyNGRkZGRkYnIDogJyNGRkY0QzInKTtcbiAgICAgIGdsb3cuYWRkQ29sb3JTdG9wKDAuNDUsIGlzTG9ja2VkID8gJ3JnYmEoMTA1LCAyMjYsIDE2OCwgMC44KScgOiAncmdiYSgyNDMsIDIxMCwgMTIyLCAwLjcpJyk7XG4gICAgICBnbG93LmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNDMsIDIxMCwgMTIyLCAwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdsb3c7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHN4LCBzeSwgaXNMb2NrZWQgPyAyMCA6IDE0LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBTdGFyIGNvcmVcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI0ZGRkZGRic7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHN4LCBzeSwgNC41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBMYWJlbFxuICAgICAgY3R4LmZpbGxTdHlsZSA9IGlzTG9ja2VkID8gJyM2OUUyQTgnIDogaXNOZXh0ID8gJyNGRkY4RDYnIDogJ3JnYmEoMjMwLCAyMTMsIDE3NCwgMC43MiknO1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDEycHggU3BlY3RyYWwsIHNlcmlmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dChpc05leHQgPyBgVEFQOiAke3N0YXIubmFtZX1gIDogc3Rhci5uYW1lLCBzeCwgc3kgLSAxNik7XG4gICAgfSk7XG5cbiAgICAvLyBQcm9ncmVzcyByZWFkb3V0IHRvcCByaWdodFxuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzY5RTJBOCc7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDEzcHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsVGV4dChcbiAgICAgIGBTVEFSUyBMT0NLRUQ6ICR7dGhpcy5zdGF0ZS5sb2NrZWRTdGFyc30vJHt0aGlzLmNvbmZpZy5zdGFycy5sZW5ndGh9YCxcbiAgICAgIHBhbmVsWCArIHBhbmVsVyAtIDE4LFxuICAgICAgcGFuZWxZICsgMjQsXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgcm91bmRSZWN0KGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCB4OiBudW1iZXIsIHk6IG51bWJlciwgdzogbnVtYmVyLCBoOiBudW1iZXIsIHI6IG51bWJlcik6IHZvaWQge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHggKyByLCB5KTtcbiAgICBjdHgubGluZVRvKHggKyB3IC0gciwgeSk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHksIHggKyB3LCB5ICsgcik7XG4gICAgY3R4LmxpbmVUbyh4ICsgdywgeSArIGggLSByKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4ICsgdywgeSArIGgsIHggKyB3IC0gciwgeSArIGgpO1xuICAgIGN0eC5saW5lVG8oeCArIHIsIHkgKyBoKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4LCB5ICsgaCwgeCwgeSArIGggLSByKTtcbiAgICBjdHgubGluZVRvKHgsIHkgKyByKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4LCB5LCB4ICsgciwgeSk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBBdGxhc0F1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBMb2FkZWRBc3NldHMsIE9wdGljc01pc3Npb25Db25maWcgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCB0eXBlIEh5cG90aGVzaXNDaG9pY2UgPSAnbm9uZScgfCAnZXllYmVhbScgfCAnc3RyYWlnaHRfbGlnaHQnO1xuXG5leHBvcnQgaW50ZXJmYWNlIE9wdGljc1N0YXRlIHtcbiAgaHlwb3RoZXNpczogSHlwb3RoZXNpc0Nob2ljZTtcbiAgaHlwb3RoZXNpc1Rlc3RlZDogYm9vbGVhbjtcbiAgZXllYmVhbVJlZnV0ZWQ6IGJvb2xlYW47XG4gIGFwZXJ0dXJlOiBudW1iZXI7IC8vIDAuMTIuLjAuOTVcbiAgc2NyZWVuRGlzdDogbnVtYmVyOyAvLyAwLjI1Li4wLjk1XG4gIGxhbXBZOiBudW1iZXI7IC8vIC0wLjYuLjAuNlxuICBzaG93T3NjaWxsb3Njb3BlOiBib29sZWFuO1xuICBzaHV0dGVyQ2xvc2VkVGltZXI6IG51bWJlcjtcbiAgZm9jdXNTY29yZTogbnVtYmVyOyAvLyAwLi4xMDBcbiAgbWFnbmlmaWNhdGlvbjogbnVtYmVyO1xuICBjb21wbGV0ZWQ6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBjbGFzcyBPcHRpY3NTdGF0aW9uIHtcbiAgcHVibGljIHN0YXRlOiBPcHRpY3NTdGF0ZTtcbiAgcHJpdmF0ZSBjb25maWc6IE9wdGljc01pc3Npb25Db25maWc7XG4gIHByaXZhdGUgYXVkaW86IEF0bGFzQXVkaW87XG4gIHByaXZhdGUgZHJhZ2dpbmc6ICdsYW1wJyB8ICdhcGVydHVyZScgfCAnc2NyZWVuJyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJlbmNoUmVjdCA9IHsgeDogMCwgeTogMCwgdzogMCwgaDogMCB9O1xuICBwcml2YXRlIGxhbXBQb3MgPSB7IHg6IDAsIHk6IDAgfTtcbiAgcHJpdmF0ZSB3YWxsWCA9IDA7XG4gIHByaXZhdGUgc2NyZWVuWCA9IDA7XG4gIHByaXZhdGUgdGltZSA9IDA7XG4gIHByaXZhdGUgb25Db21wbGV0ZTogKGJvbnVzOiBudW1iZXIpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25Ub2FzdDogKG1zZzogc3RyaW5nKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIGNvbmZpZzogT3B0aWNzTWlzc2lvbkNvbmZpZyxcbiAgICBhdWRpbzogQXRsYXNBdWRpbyxcbiAgICBvbkNvbXBsZXRlOiAoYm9udXM6IG51bWJlcikgPT4gdm9pZCxcbiAgICBvblRvYXN0OiAobXNnOiBzdHJpbmcpID0+IHZvaWQsXG4gICkge1xuICAgIHRoaXMuY29uZmlnID0gY29uZmlnO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLm9uQ29tcGxldGUgPSBvbkNvbXBsZXRlO1xuICAgIHRoaXMub25Ub2FzdCA9IG9uVG9hc3Q7XG4gICAgdGhpcy5zdGF0ZSA9IHtcbiAgICAgIGh5cG90aGVzaXM6ICdub25lJyxcbiAgICAgIGh5cG90aGVzaXNUZXN0ZWQ6IGZhbHNlLFxuICAgICAgZXllYmVhbVJlZnV0ZWQ6IGZhbHNlLFxuICAgICAgYXBlcnR1cmU6IDAuNzgsIC8vIHN0YXJ0cyB0b28gd2lkZSAoYmx1cnJ5KSBzbyBwbGF5ZXIgc2VlcyBpbXByb3ZlbWVudCBpbW1lZGlhdGVseVxuICAgICAgc2NyZWVuRGlzdDogMC4zNixcbiAgICAgIGxhbXBZOiBjb25maWcuZHVhbExhbXAgPyAwLjAgOiAtMC4yMixcbiAgICAgIHNob3dPc2NpbGxvc2NvcGU6IHRydWUsXG4gICAgICBzaHV0dGVyQ2xvc2VkVGltZXI6IDAsXG4gICAgICBmb2N1c1Njb3JlOiAwLFxuICAgICAgbWFnbmlmaWNhdGlvbjogMS4wLFxuICAgICAgY29tcGxldGVkOiBmYWxzZSxcbiAgICB9O1xuICAgIHRoaXMucmVjb21wdXRlTWV0cmljcygpO1xuICB9XG5cbiAgcHVibGljIHJlc2V0KGNvbmZpZzogT3B0aWNzTWlzc2lvbkNvbmZpZyk6IHZvaWQge1xuICAgIHRoaXMuY29uZmlnID0gY29uZmlnO1xuICAgIHRoaXMuc3RhdGUgPSB7XG4gICAgICBoeXBvdGhlc2lzOiAnbm9uZScsXG4gICAgICBoeXBvdGhlc2lzVGVzdGVkOiBmYWxzZSxcbiAgICAgIGV5ZWJlYW1SZWZ1dGVkOiBmYWxzZSxcbiAgICAgIGFwZXJ0dXJlOiAwLjc4LFxuICAgICAgc2NyZWVuRGlzdDogMC4zNixcbiAgICAgIGxhbXBZOiBjb25maWcuZHVhbExhbXAgPyAwLjAgOiAtMC4yMixcbiAgICAgIHNob3dPc2NpbGxvc2NvcGU6IHRydWUsXG4gICAgICBzaHV0dGVyQ2xvc2VkVGltZXI6IDAsXG4gICAgICBmb2N1c1Njb3JlOiAwLFxuICAgICAgbWFnbmlmaWNhdGlvbjogMS4wLFxuICAgICAgY29tcGxldGVkOiBmYWxzZSxcbiAgICB9O1xuICAgIHRoaXMucmVjb21wdXRlTWV0cmljcygpO1xuICB9XG5cbiAgcHVibGljIHNldEh5cG90aGVzaXMoY2hvaWNlOiBIeXBvdGhlc2lzQ2hvaWNlKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5oeXBvdGhlc2lzID0gY2hvaWNlO1xuICAgIGlmIChjaG9pY2UgPT09ICdleWViZWFtJykge1xuICAgICAgdGhpcy5zdGF0ZS5zaHV0dGVyQ2xvc2VkVGltZXIgPSAyLjY7XG4gICAgICB0aGlzLnN0YXRlLmV5ZWJlYW1SZWZ1dGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnZXJyb3JfdGh1ZCcpO1xuICAgICAgdGhpcy5vblRvYXN0KCdFeHBlcmltZW50IHJlc3VsdDogQmxvY2tpbmcgdGhlIHBpbmhvbGUgZXJhc2VzIHRoZSBpbWFnZSBldmVuIHdpdGggZXllcyBvcGVuISBFeWUtYmVhbSB0aGVvcnkgcmVmdXRlZC4nKTtcbiAgICB9IGVsc2UgaWYgKGNob2ljZSA9PT0gJ3N0cmFpZ2h0X2xpZ2h0Jykge1xuICAgICAgdGhpcy5zdGF0ZS5oeXBvdGhlc2lzVGVzdGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuc3RhdGUuc2h1dHRlckNsb3NlZFRpbWVyID0gMDtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnbGlnaHRfY2hpbWUnKTtcbiAgICAgIHRoaXMub25Ub2FzdCgnRW1waXJpY2FsIHByb29mIGNvbmZpcm1lZDogU3RyYWlnaHQgbGlnaHQgcmF5cyBjcm9zcyB0aGUgcGluaG9sZSBhbmQgaW52ZXJ0IHRoZSBmbGFtZSEnKTtcbiAgICB9XG4gICAgdGhpcy5yZWNvbXB1dGVNZXRyaWNzKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0QXBlcnR1cmUodjogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5hcGVydHVyZSA9IE1hdGgubWF4KDAuMTIsIE1hdGgubWluKDAuOTUsIHYpKTtcbiAgICB0aGlzLnJlY29tcHV0ZU1ldHJpY3MoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTY3JlZW5EaXN0KHY6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUuc2NyZWVuRGlzdCA9IE1hdGgubWF4KDAuMjUsIE1hdGgubWluKDAuOTUsIHYpKTtcbiAgICB0aGlzLnJlY29tcHV0ZU1ldHJpY3MoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRMYW1wWSh2OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLmxhbXBZID0gTWF0aC5tYXgoLTAuNTUsIE1hdGgubWluKDAuNTUsIHYpKTtcbiAgICB0aGlzLnJlY29tcHV0ZU1ldHJpY3MoKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVPc2NpbGxvc2NvcGUoKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5zaG93T3NjaWxsb3Njb3BlID0gIXRoaXMuc3RhdGUuc2hvd09zY2lsbG9zY29wZTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2JyYXNzX2NsaWNrJyk7XG4gIH1cblxuICBwdWJsaWMgdHJ5UmVjb3JkUHJvb2YoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc3RhdGUuY29tcGxldGVkKSByZXR1cm4gdHJ1ZTtcbiAgICBpZiAoIXRoaXMuc3RhdGUuaHlwb3RoZXNpc1Rlc3RlZCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdlcnJvcl90aHVkJyk7XG4gICAgICB0aGlzLm9uVG9hc3QoJ0ZpcnN0IHRlc3QgdGhlIFwiU3RyYWlnaHQtTGluZSBMaWdodFwiIGh5cG90aGVzaXMgdG8gcnVuIGEgY29udHJvbGxlZCBleHBlcmltZW50IScpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICBpZiAodGhpcy5zdGF0ZS5mb2N1c1Njb3JlIDwgODgpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnZXJyb3JfdGh1ZCcpO1xuICAgICAgdGhpcy5vblRvYXN0KGBGb2N1cyBpcyAke01hdGgucm91bmQodGhpcy5zdGF0ZS5mb2N1c1Njb3JlKX0lIFx1MjAxNCB0dW5lIEFwZXJ0dXJlICYgU2NyZWVuIERpc3RhbmNlIHRvIDg4JSshYCk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIHRoaXMuc3RhdGUuY29tcGxldGVkID0gdHJ1ZTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3B1enpsZV9zb2x2ZScpO1xuICAgIGNvbnN0IGJvbnVzID0gTWF0aC5yb3VuZCh0aGlzLnN0YXRlLmZvY3VzU2NvcmUgKiAzICsgKHRoaXMuc3RhdGUuZXllYmVhbVJlZnV0ZWQgPyA3NSA6IDApKTtcbiAgICB0aGlzLm9uQ29tcGxldGUoYm9udXMpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHJlY29tcHV0ZU1ldHJpY3MoKTogdm9pZCB7XG4gICAgY29uc3QgYXBEaWZmID0gTWF0aC5hYnModGhpcy5zdGF0ZS5hcGVydHVyZSAtIHRoaXMuY29uZmlnLnRhcmdldEFwZXJ0dXJlKTtcbiAgICBjb25zdCBzY0RpZmYgPSBNYXRoLmFicyh0aGlzLnN0YXRlLnNjcmVlbkRpc3QgLSB0aGlzLmNvbmZpZy50YXJnZXRTY3JlZW5EaXN0KTtcbiAgICBjb25zdCB5RGlmZiA9IE1hdGguYWJzKHRoaXMuc3RhdGUubGFtcFkgLSB0aGlzLmNvbmZpZy50YXJnZXRMYW1wWSk7XG5cbiAgICBjb25zdCBhcFNjb3JlID0gTWF0aC5tYXgoMCwgMSAtIGFwRGlmZiAvIDAuNDUpO1xuICAgIGNvbnN0IHNjU2NvcmUgPSBNYXRoLm1heCgwLCAxIC0gc2NEaWZmIC8gMC41NSk7XG4gICAgY29uc3QgeVNjb3JlID0gTWF0aC5tYXgoMCwgMSAtIHlEaWZmIC8gMC43NSk7XG5cbiAgICB0aGlzLnN0YXRlLmZvY3VzU2NvcmUgPSBNYXRoLnJvdW5kKChhcFNjb3JlICogMC41MiArIHNjU2NvcmUgKiAwLjM2ICsgeVNjb3JlICogMC4xMikgKiAxMDApO1xuICAgIC8vIE1hZ25pZmljYXRpb24gcHJvcG9ydGlvbmFsIHRvIHNjcmVlbkRpc3QgLyBsYW1wRGlzdFxuICAgIHRoaXMuc3RhdGUubWFnbmlmaWNhdGlvbiA9IE51bWJlcigoMC41NSArIHRoaXMuc3RhdGUuc2NyZWVuRGlzdCAqIDEuMTUpLnRvRml4ZWQoMikpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50aW1lICs9IGR0O1xuICAgIGlmICh0aGlzLnN0YXRlLnNodXR0ZXJDbG9zZWRUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuc3RhdGUuc2h1dHRlckNsb3NlZFRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5zdGF0ZS5zaHV0dGVyQ2xvc2VkVGltZXIgLSBkdCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGhhbmRsZUtleShrZXk6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmIChrZXkgPT09ICdBcnJvd0xlZnQnKSB7XG4gICAgICB0aGlzLnNldEFwZXJ0dXJlKHRoaXMuc3RhdGUuYXBlcnR1cmUgLSAwLjAzKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnYnJhc3NfY2xpY2snLCB7IHZvbHVtZTogMC40NSB9KTtcbiAgICB9IGVsc2UgaWYgKGtleSA9PT0gJ0Fycm93UmlnaHQnKSB7XG4gICAgICB0aGlzLnNldEFwZXJ0dXJlKHRoaXMuc3RhdGUuYXBlcnR1cmUgKyAwLjAzKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnYnJhc3NfY2xpY2snLCB7IHZvbHVtZTogMC40NSB9KTtcbiAgICB9IGVsc2UgaWYgKGtleSA9PT0gJ0Fycm93VXAnKSB7XG4gICAgICB0aGlzLnNldExhbXBZKHRoaXMuc3RhdGUubGFtcFkgLSAwLjA1KTtcbiAgICB9IGVsc2UgaWYgKGtleSA9PT0gJ0Fycm93RG93bicpIHtcbiAgICAgIHRoaXMuc2V0TGFtcFkodGhpcy5zdGF0ZS5sYW1wWSArIDAuMDUpO1xuICAgIH0gZWxzZSBpZiAoa2V5ID09PSAnRW50ZXInIHx8IGtleSA9PT0gJyAnKSB7XG4gICAgICB0aGlzLnRyeVJlY29yZFByb29mKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIG9uUG9pbnRlckRvd24ocHg6IG51bWJlciwgcHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHsgeCwgeSwgdywgaCB9ID0gdGhpcy5iZW5jaFJlY3Q7XG4gICAgaWYgKHB4IDwgeCB8fCBweCA+IHggKyB3IHx8IHB5IDwgeSB8fCBweSA+IHkgKyBoKSByZXR1cm47XG5cbiAgICBpZiAoTWF0aC5oeXBvdChweCAtIHRoaXMubGFtcFBvcy54LCBweSAtIHRoaXMubGFtcFBvcy55KSA8IDYyKSB7XG4gICAgICB0aGlzLmRyYWdnaW5nID0gJ2xhbXAnO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdicmFzc19jbGljaycsIHsgdm9sdW1lOiAwLjUgfSk7XG4gICAgfSBlbHNlIGlmIChNYXRoLmFicyhweCAtIHRoaXMud2FsbFgpIDwgMzQpIHtcbiAgICAgIHRoaXMuZHJhZ2dpbmcgPSAnYXBlcnR1cmUnO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdicmFzc19jbGljaycsIHsgdm9sdW1lOiAwLjUgfSk7XG4gICAgfSBlbHNlIGlmIChNYXRoLmFicyhweCAtIHRoaXMuc2NyZWVuWCkgPCA0Mikge1xuICAgICAgdGhpcy5kcmFnZ2luZyA9ICdzY3JlZW4nO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdicmFzc19jbGljaycsIHsgdm9sdW1lOiAwLjUgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIG9uUG9pbnRlck1vdmUocHg6IG51bWJlciwgcHk6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5kcmFnZ2luZykgcmV0dXJuO1xuICAgIGNvbnN0IHsgeSwgdywgaCB9ID0gdGhpcy5iZW5jaFJlY3Q7XG4gICAgaWYgKHRoaXMuZHJhZ2dpbmcgPT09ICdsYW1wJykge1xuICAgICAgY29uc3QgY3kgPSB5ICsgaCAqIDAuNTI7XG4gICAgICBjb25zdCBub3JtWSA9IChweSAtIGN5KSAvIChoICogMC4yOCk7XG4gICAgICB0aGlzLnNldExhbXBZKG5vcm1ZKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuZHJhZ2dpbmcgPT09ICdhcGVydHVyZScpIHtcbiAgICAgIGNvbnN0IGN5ID0geSArIGggKiAwLjUyO1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguYWJzKHB5IC0gY3kpIC8gKGggKiAwLjIyKTtcbiAgICAgIHRoaXMuc2V0QXBlcnR1cmUoZGlzdCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmRyYWdnaW5nID09PSAnc2NyZWVuJykge1xuICAgICAgY29uc3QgbWluWCA9IHRoaXMud2FsbFggKyB3ICogMC4xNDtcbiAgICAgIGNvbnN0IG1heFggPSB0aGlzLmJlbmNoUmVjdC54ICsgdyAqIDAuOTA7XG4gICAgICBjb25zdCB0ID0gKHB4IC0gbWluWCkgLyBNYXRoLm1heCgxLCBtYXhYIC0gbWluWCk7XG4gICAgICB0aGlzLnNldFNjcmVlbkRpc3QoMC4yNSArIHQgKiAwLjcwKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgb25Qb2ludGVyVXAoKTogdm9pZCB7XG4gICAgdGhpcy5kcmFnZ2luZyA9IG51bGw7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCB3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlciwgYXNzZXRzOiBMb2FkZWRBc3NldHMpOiB2b2lkIHtcbiAgICBjb25zdCB0b3BTYWZlID0gTWF0aC5taW4oMTA4LCBNYXRoLm1heCg3OCwgaGVpZ2h0ICogMC4xNCkpO1xuICAgIGNvbnN0IGJvdFNhZmUgPSBNYXRoLm1pbigxNDgsIE1hdGgubWF4KDEyMiwgaGVpZ2h0ICogMC4yMCkpO1xuICAgIGNvbnN0IHBhZFggPSBNYXRoLm1heCgxNiwgTWF0aC5taW4oNDgsIHdpZHRoICogMC4wNCkpO1xuXG4gICAgY29uc3QgYnggPSBwYWRYO1xuICAgIGNvbnN0IGJ5ID0gdG9wU2FmZTtcbiAgICBjb25zdCBidyA9IHdpZHRoIC0gcGFkWCAqIDI7XG4gICAgY29uc3QgYmggPSBNYXRoLm1heCgyNDAsIGhlaWdodCAtIHRvcFNhZmUgLSBib3RTYWZlKTtcbiAgICB0aGlzLmJlbmNoUmVjdCA9IHsgeDogYngsIHk6IGJ5LCB3OiBidywgaDogYmggfTtcblxuICAgIGN0eC5zYXZlKCk7XG5cbiAgICAvLyBPcm5hdGUgY29iYWx0IGRhcmtyb29tIGNoYW1iZXIgcGFuZWxcbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KGJ4LCBieSwgYngsIGJ5ICsgYmgpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDksIDIzLCA0NiwgMC45MCknKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg1LCAxMywgMjgsIDAuOTUpJyk7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBieCwgYnksIGJ3LCBiaCwgMTYpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNENEFGMzcnO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIElubmVyIGdvbGQgaGFpcmxpbmUgYm9yZGVyXG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBieCArIDYsIGJ5ICsgNiwgYncgLSAxMiwgYmggLSAxMiwgMTIpO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI0MywgMjEwLCAxMjIsIDAuMjUpJztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBIZWFkZXIgaW5zaWRlIGJlbmNoXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjRjNEMjdBJztcbiAgICBjdHguZm9udCA9ICc3MDAgMTNweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHguZmlsbFRleHQoJ0NBTUVSQS1PQlNDVVJBIERBUktST09NIEJFTkNIJywgYnggKyAyMCwgYnkgKyAyNik7XG5cbiAgICAvLyBGb2N1cyBtZXRlciBiYWRnZSBvbiB0b3AgcmlnaHQgb2YgYmVuY2hcbiAgICBjb25zdCBmb2N1c0NvbG9yID0gdGhpcy5zdGF0ZS5mb2N1c1Njb3JlID49IDg4ID8gJyM2OUUyQTgnIDogdGhpcy5zdGF0ZS5mb2N1c1Njb3JlID49IDY1ID8gJyNGM0QyN0EnIDogJyNFNThDM0EnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC5maWxsU3R5bGUgPSBmb2N1c0NvbG9yO1xuICAgIGN0eC5mb250ID0gJzcwMCAxNHB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICBjdHguZmlsbFRleHQoYEZPQ1VTOiAke3RoaXMuc3RhdGUuZm9jdXNTY29yZX0lICBcdTAwQjcgIE1BRzogJHt0aGlzLnN0YXRlLm1hZ25pZmljYXRpb24udG9GaXhlZCgyKX1cdTAwRDdgLCBieCArIGJ3IC0gMjAsIGJ5ICsgMjYpO1xuXG4gICAgY29uc3QgbWlkWSA9IGJ5ICsgYmggKiAwLjUzO1xuICAgIGNvbnN0IGxhbXBYID0gYnggKyBidyAqIDAuMTc7XG4gICAgY29uc3QgbGFtcENlbnRlclkgPSBtaWRZICsgdGhpcy5zdGF0ZS5sYW1wWSAqIChiaCAqIDAuMjQpO1xuICAgIHRoaXMubGFtcFBvcyA9IHsgeDogbGFtcFgsIHk6IGxhbXBDZW50ZXJZIH07XG5cbiAgICBjb25zdCB3YWxsWCA9IGJ4ICsgYncgKiAwLjQ4O1xuICAgIHRoaXMud2FsbFggPSB3YWxsWDtcbiAgICBjb25zdCBhcGVydHVyZUhhbGZQeCA9IDQgKyB0aGlzLnN0YXRlLmFwZXJ0dXJlICogKGJoICogMC4xNCk7XG5cbiAgICBjb25zdCBtaW5TY3JlZW5YID0gd2FsbFggKyBidyAqIDAuMTQ7XG4gICAgY29uc3QgbWF4U2NyZWVuWCA9IGJ4ICsgYncgKiAwLjg4O1xuICAgIGNvbnN0IHNjcmVlbk5vcm0gPSAodGhpcy5zdGF0ZS5zY3JlZW5EaXN0IC0gMC4yNSkgLyAwLjcwO1xuICAgIGNvbnN0IHNjcmVlblggPSBtaW5TY3JlZW5YICsgc2NyZWVuTm9ybSAqIChtYXhTY3JlZW5YIC0gbWluU2NyZWVuWCk7XG4gICAgdGhpcy5zY3JlZW5YID0gc2NyZWVuWDtcblxuICAgIC8vIEZsb29yIG9wdGljYWwgcmFpbFxuICAgIGNvbnN0IHJhaWxZID0gYnkgKyBiaCAtIDM0O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIxMiwgMTc1LCA1NSwgMC40NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGJ4ICsgMjQsIHJhaWxZKTtcbiAgICBjdHgubGluZVRvKGJ4ICsgYncgLSAyNCwgcmFpbFkpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFRpY2sgbWFya3Mgb24gb3B0aWNhbCByYWlsXG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gMjA7IGkrKykge1xuICAgICAgY29uc3QgdHggPSBieCArIDI0ICsgKChidyAtIDQ4KSAqIGkpIC8gMjA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHR4LCByYWlsWSAtIDUpO1xuICAgICAgY3R4LmxpbmVUbyh0eCwgcmFpbFkgKyA1KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBEYXJrcm9vbSBpbnRlcmlvciBzaGFkaW5nIHJpZ2h0IG9mIHdhbGxcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMywgOCwgMTgsIDAuNjIpJztcbiAgICBjdHguZmlsbFJlY3Qod2FsbFgsIGJ5ICsgMzYsIGJ4ICsgYncgLSB3YWxsWCAtIDEwLCByYWlsWSAtIChieSArIDM2KSk7XG5cbiAgICAvLyBDb21wdXRlIGZsYW1lIHNvdXJjZSBjb29yZGluYXRlcyAoc2luZ2xlIG9yIGR1YWwgbGFtcClcbiAgICBjb25zdCBmbGFtZU9mZnNldHMgPSB0aGlzLmNvbmZpZy5kdWFsTGFtcCA/IFstYmggKiAwLjEyLCBiaCAqIDAuMTJdIDogWzBdO1xuICAgIGNvbnN0IGZsaWNrZXIgPSBNYXRoLnNpbih0aGlzLnRpbWUgKiAxMSkgKiAxLjggKyBNYXRoLmNvcyh0aGlzLnRpbWUgKiAxNykgKiAxLjE7XG5cbiAgICAvLyBEcmF3IExhbXAocylcbiAgICBjb25zdCBsYW1wRHJhd0ggPSBNYXRoLm1pbig5MiwgYmggKiAwLjI0KTtcbiAgICBjb25zdCBsYW1wRHJhd1cgPSBsYW1wRHJhd0ggKiAxLjg1O1xuICAgIGNvbnN0IGZsYW1lUG9pbnRzOiBBcnJheTx7IHRpcFg6IG51bWJlcjsgdGlwWTogbnVtYmVyOyBiYXNlWTogbnVtYmVyOyBjb2xvcjogc3RyaW5nIH0+ID0gW107XG5cbiAgICBmbGFtZU9mZnNldHMuZm9yRWFjaCgob2ZmWSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBseSA9IGxhbXBDZW50ZXJZICsgb2ZmWTtcbiAgICAgIC8vIEJyYXNzIHN0YW5kIGxpbmUgdG8gcmFpbFxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjEyLCAxNzUsIDU1LCAwLjU1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8obGFtcFgsIGx5ICsgbGFtcERyYXdIICogMC4zKTtcbiAgICAgIGN0eC5saW5lVG8obGFtcFgsIHJhaWxZKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgaWYgKGFzc2V0cy5vaWxMYW1wKSB7XG4gICAgICAgIGN0eC5kcmF3SW1hZ2UoYXNzZXRzLm9pbExhbXAsIGxhbXBYIC0gbGFtcERyYXdXICogMC42MiwgbHkgLSBsYW1wRHJhd0ggKiAwLjUyLCBsYW1wRHJhd1csIGxhbXBEcmF3SCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNENEFGMzcnO1xuICAgICAgICBjdHguZmlsbFJlY3QobGFtcFggLSAyNCwgbHkgLSAxMCwgNDgsIDIwKTtcbiAgICAgIH1cblxuICAgICAgLy8gRmxhbWUgdGlwICYgYmFzZSBwb3NpdGlvbnMgKGFsaWduZWQgdG8gc3BvdXQgb24gcmlnaHQgc2lkZSBvZiBvaWxfbGFtcC5wbmcpXG4gICAgICBjb25zdCBmeCA9IGxhbXBYICsgbGFtcERyYXdXICogMC4yMTtcbiAgICAgIGNvbnN0IHRpcFkgPSBseSAtIGxhbXBEcmF3SCAqIDAuMzQgKyBmbGlja2VyICogMC42O1xuICAgICAgY29uc3QgYmFzZVkgPSBseSAtIGxhbXBEcmF3SCAqIDAuMDg7XG4gICAgICBjb25zdCBjb2wgPSBpZHggPT09IDAgPyAnI0ZGRDQ2NCcgOiAnI0ZGOTQ0RCc7XG4gICAgICBmbGFtZVBvaW50cy5wdXNoKHsgdGlwWDogZngsIHRpcFksIGJhc2VZLCBjb2xvcjogY29sIH0pO1xuXG4gICAgICAvLyBTb2Z0IHdhcm0gZ2xvdyBhcm91bmQgZmxhbWVcbiAgICAgIGNvbnN0IGdsb3cgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoZngsICh0aXBZICsgYmFzZVkpICogMC41LCAyLCBmeCwgKHRpcFkgKyBiYXNlWSkgKiAwLjUsIDQyKTtcbiAgICAgIGdsb3cuYWRkQ29sb3JTdG9wKDAsIGlkeCA9PT0gMCA/ICdyZ2JhKDI1NSwgMjMyLCAxNDUsIDAuNzIpJyA6ICdyZ2JhKDI1NSwgMTY1LCA4NSwgMC42NSknKTtcbiAgICAgIGdsb3cuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwgMTkwLCA3MCwgMCknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBnbG93O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhmeCwgKHRpcFkgKyBiYXNlWSkgKiAwLjUsIDQyLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH0pO1xuXG4gICAgLy8gRHJhdyBTdHJhaWdodCBMaWdodCBSYXlzICh1bmxlc3Mgc2h1dHRlciBpcyBjbG9zZWQgZHVyaW5nIGV5ZS1iZWFtIHJlZnV0YXRpb24gdGVzdCEpXG4gICAgY29uc3Qgc2h1dHRlckNsb3NlZCA9IHRoaXMuc3RhdGUuc2h1dHRlckNsb3NlZFRpbWVyID4gMDtcbiAgICBjb25zdCBwaW5ob2xlWSA9IG1pZFk7XG4gICAgY29uc3Qgc2NyZWVuSCA9IE1hdGgubWluKGJoICogMC42MiwgMjMwKTtcblxuICAgIGlmICghc2h1dHRlckNsb3NlZCkge1xuICAgICAgZmxhbWVQb2ludHMuZm9yRWFjaCgoZnApID0+IHtcbiAgICAgICAgY29uc3QgZHhUb1dhbGwgPSBNYXRoLm1heCgyMCwgd2FsbFggLSBmcC50aXBYKTtcbiAgICAgICAgY29uc3QgZHhUb1NjcmVlbiA9IHNjcmVlblggLSB3YWxsWDtcbiAgICAgICAgY29uc3QgcmF0aW8gPSBkeFRvU2NyZWVuIC8gZHhUb1dhbGw7XG5cbiAgICAgICAgLy8gVG9wIHJheSAoZnJvbSBmbGFtZSB0aXAgdGhyb3VnaCBwaW5ob2xlIGNlbnRlciAtPiBoaXRzIExPV0VSIG9uIHNjcmVlbiEpXG4gICAgICAgIGNvbnN0IHByb2pUaXBZID0gcGluaG9sZVkgKyAocGluaG9sZVkgLSBmcC50aXBZKSAqIHJhdGlvO1xuICAgICAgICAvLyBCb3R0b20gcmF5IChmcm9tIGZsYW1lIGJhc2UgdGhyb3VnaCBwaW5ob2xlIGNlbnRlciAtPiBoaXRzIEhJR0hFUiBvbiBzY3JlZW4hKVxuICAgICAgICBjb25zdCBwcm9qQmFzZVkgPSBwaW5ob2xlWSArIChwaW5ob2xlWSAtIGZwLmJhc2VZKSAqIHJhdGlvO1xuXG4gICAgICAgIC8vIEJsdXIgc3ByZWFkIGZyb20gd2lkZSBhcGVydHVyZVxuICAgICAgICBjb25zdCBibHVyU3ByZWFkID0gTWF0aC5tYXgoMCwgKHRoaXMuc3RhdGUuYXBlcnR1cmUgLSAwLjI0KSAqIDQ0KTtcbiAgICAgICAgY29uc3QgZGltRmFjdG9yID0gdGhpcy5zdGF0ZS5hcGVydHVyZSA8IDAuMjIgPyAwLjQ1ICsgdGhpcy5zdGF0ZS5hcGVydHVyZSAqIDIgOiAxLjA7XG5cbiAgICAgICAgLy8gUmF5IGNvbmUgZmlsbFxuICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjE2ICogZGltRmFjdG9yO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gZnAuY29sb3I7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyhmcC50aXBYLCBmcC50aXBZKTtcbiAgICAgICAgY3R4LmxpbmVUbyh3YWxsWCwgcGluaG9sZVkgLSBhcGVydHVyZUhhbGZQeCAqIDAuNyk7XG4gICAgICAgIGN0eC5saW5lVG8oc2NyZWVuWCwgcHJvalRpcFkgKyBibHVyU3ByZWFkICogMC41KTtcbiAgICAgICAgY3R4LmxpbmVUbyhzY3JlZW5YLCBwcm9qQmFzZVkgLSBibHVyU3ByZWFkICogMC41KTtcbiAgICAgICAgY3R4LmxpbmVUbyh3YWxsWCwgcGluaG9sZVkgKyBhcGVydHVyZUhhbGZQeCAqIDAuNyk7XG4gICAgICAgIGN0eC5saW5lVG8oZnAudGlwWCwgZnAuYmFzZVkpO1xuICAgICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAgICAgLy8gQ3Jpc3AgcHJpbmNpcGFsIHN0cmFpZ2h0IHJheXNcbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICAgICAgY3R4LnNldExpbmVEYXNoKFs2LCA0XSk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMjI0LCAxMjgsIDAuODIpJztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKGZwLnRpcFgsIGZwLnRpcFkpO1xuICAgICAgICBjdHgubGluZVRvKHNjcmVlblgsIHByb2pUaXBZKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI0NSwgMTY1LCA4MiwgMC43NSknO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oZnAudGlwWCwgZnAuYmFzZVkpO1xuICAgICAgICBjdHgubGluZVRvKHNjcmVlblgsIHByb2pCYXNlWSk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgY3R4LnJlc3RvcmUoKTtcblxuICAgICAgICAvLyBEcmF3IGludmVydGVkIHByb2plY3RlZCBmbGFtZSBvbiB2ZWxsdW0gc2NyZWVuIVxuICAgICAgICBjb25zdCBjbGFtcGVkVGlwID0gTWF0aC5tYXgobWlkWSAtIHNjcmVlbkggKiAwLjQ2LCBNYXRoLm1pbihtaWRZICsgc2NyZWVuSCAqIDAuNDYsIHByb2pUaXBZKSk7XG4gICAgICAgIGNvbnN0IGNsYW1wZWRCYXNlID0gTWF0aC5tYXgobWlkWSAtIHNjcmVlbkggKiAwLjQ2LCBNYXRoLm1pbihtaWRZICsgc2NyZWVuSCAqIDAuNDYsIHByb2pCYXNlWSkpO1xuICAgICAgICBjb25zdCBwcm9qSCA9IE1hdGgubWF4KDEwLCBNYXRoLmFicyhjbGFtcGVkVGlwIC0gY2xhbXBlZEJhc2UpKTtcbiAgICAgICAgY29uc3QgcHJvak1pZFkgPSAoY2xhbXBlZFRpcCArIGNsYW1wZWRCYXNlKSAqIDAuNTtcblxuICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICBjb25zdCBibHVyUHggPSBNYXRoLm1heCgwLjUsIGJsdXJTcHJlYWQgKiAwLjU1KTtcbiAgICAgICAgY3R4LmZpbHRlciA9IGBibHVyKCR7Ymx1clB4LnRvRml4ZWQoMSl9cHgpYDtcbiAgICAgICAgY3R4Lmdsb2JhbEFscGhhID0gTWF0aC5tYXgoMC4zLCBNYXRoLm1pbigxLCBkaW1GYWN0b3IgKiAoMSAtIGJsdXJTcHJlYWQgKiAwLjAxMikpKTtcblxuICAgICAgICAvLyBJbnZlcnRlZCB0ZWFyZHJvcCBmbGFtZSAodGlwIHBvaW50aW5nIERPV04hKVxuICAgICAgICBjb25zdCBmR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChzY3JlZW5YLCBwcm9qTWlkWSAtIHByb2pIICogMC41LCBzY3JlZW5YLCBwcm9qTWlkWSArIHByb2pIICogMC41KTtcbiAgICAgICAgZkdyYWQuYWRkQ29sb3JTdG9wKDAsICcjRTg2QTI4Jyk7XG4gICAgICAgIGZHcmFkLmFkZENvbG9yU3RvcCgwLjU1LCBmcC5jb2xvcik7XG4gICAgICAgIGZHcmFkLmFkZENvbG9yU3RvcCgxLCAnI0ZGRjlENicpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gZkdyYWQ7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyhzY3JlZW5YIC0gMTAsIHByb2pNaWRZICsgcHJvakggKiAwLjUpOyAvLyBpbnZlcnRlZCB0aXAgZG93blxuICAgICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhzY3JlZW5YIC0gMjIsIHByb2pNaWRZLCBzY3JlZW5YIC0gMTAsIHByb2pNaWRZIC0gcHJvakggKiAwLjQ4KTtcbiAgICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oc2NyZWVuWCArIDIsIHByb2pNaWRZLCBzY3JlZW5YIC0gMTAsIHByb2pNaWRZICsgcHJvakggKiAwLjUpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gRHJhdyBQaW5ob2xlIFBhcnRpdGlvbiBXYWxsIChCcmFzcyAmIENvYmFsdClcbiAgICBjdHguZmlsbFN0eWxlID0gJyMxODM0NUUnO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjRDRBRjM3JztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcblxuICAgIGNvbnN0IHRvcFdhbGxIID0gTWF0aC5tYXgoMTAsIHBpbmhvbGVZIC0gYXBlcnR1cmVIYWxmUHggLSAoYnkgKyAzNikpO1xuICAgIGNvbnN0IGJvdFdhbGxZID0gcGluaG9sZVkgKyBhcGVydHVyZUhhbGZQeDtcbiAgICBjb25zdCBib3RXYWxsSCA9IE1hdGgubWF4KDEwLCByYWlsWSAtIGJvdFdhbGxZKTtcblxuICAgIGN0eC5maWxsUmVjdCh3YWxsWCAtIDcsIGJ5ICsgMzYsIDE0LCB0b3BXYWxsSCk7XG4gICAgY3R4LnN0cm9rZVJlY3Qod2FsbFggLSA3LCBieSArIDM2LCAxNCwgdG9wV2FsbEgpO1xuICAgIGN0eC5maWxsUmVjdCh3YWxsWCAtIDcsIGJvdFdhbGxZLCAxNCwgYm90V2FsbEgpO1xuICAgIGN0eC5zdHJva2VSZWN0KHdhbGxYIC0gNywgYm90V2FsbFksIDE0LCBib3RXYWxsSCk7XG5cbiAgICAvLyBTaHV0dGVyIGJsb2NrIHZpc3VhbCBkdXJpbmcgZXllLWJlYW0gcmVmdXRhdGlvblxuICAgIGlmIChzaHV0dGVyQ2xvc2VkKSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNCODQyM0InO1xuICAgICAgY3R4LmZpbGxSZWN0KHdhbGxYIC0gOSwgcGluaG9sZVkgLSBhcGVydHVyZUhhbGZQeCAtIDQsIDE4LCBhcGVydHVyZUhhbGZQeCAqIDIgKyA4KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI0ZGRjVFMCc7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTJweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguZmlsbFRleHQoJ1NIVVRURVIgQkxPQ0tFRCBcdTIwMTQgTk8gSU1BR0UhJywgd2FsbFgsIHBpbmhvbGVZIC0gYXBlcnR1cmVIYWxmUHggLSAxNCk7XG4gICAgfVxuXG4gICAgLy8gQXBlcnR1cmUgYnJhc3MgaGFuZGxlc1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI0YzRDI3QSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMod2FsbFgsIHBpbmhvbGVZIC0gYXBlcnR1cmVIYWxmUHgsIDUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguYXJjKHdhbGxYLCBwaW5ob2xlWSArIGFwZXJ0dXJlSGFsZlB4LCA1LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIERyYXcgVmVsbHVtIFByb2plY3Rpb24gU2NyZWVuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjRjNFNUMyJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI0Q0QUYzNyc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICBjdHguZmlsbFJlY3Qoc2NyZWVuWCAtIDUsIG1pZFkgLSBzY3JlZW5IICogMC41LCAxMiwgc2NyZWVuSCk7XG4gICAgY3R4LnN0cm9rZVJlY3Qoc2NyZWVuWCAtIDUsIG1pZFkgLSBzY3JlZW5IICogMC41LCAxMiwgc2NyZWVuSCk7XG5cbiAgICAvLyBTY3JlZW4gc3RhbmRcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI0Q0QUYzNyc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oc2NyZWVuWCArIDEsIG1pZFkgKyBzY3JlZW5IICogMC41KTtcbiAgICBjdHgubGluZVRvKHNjcmVlblggKyAxLCByYWlsWSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gTGFiZWxzIGFsb25nIGJvdHRvbSByYWlsXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjRTZENUFFJztcbiAgICBjdHguZm9udCA9ICc3MDAgMTFweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC5maWxsVGV4dCgnT0lMIExBTVAgKERSQUcpJywgbGFtcFgsIHJhaWxZICsgMTgpO1xuICAgIGN0eC5maWxsVGV4dCgnUElOSE9MRSBJUklTJywgd2FsbFgsIHJhaWxZICsgMTgpO1xuICAgIGN0eC5maWxsVGV4dCgnVkVMTFVNIFNDUkVFTicsIHNjcmVlblgsIHJhaWxZICsgMTgpO1xuXG4gICAgLy8gSW52ZXJ0ZWQgbGFiZWwgY3VlXG4gICAgaWYgKCFzaHV0dGVyQ2xvc2VkKSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gdGhpcy5zdGF0ZS5mb2N1c1Njb3JlID49IDg4ID8gJyM2OUUyQTgnIDogJyNGM0QyN0EnO1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDEycHggU3BlY3RyYWwsIHNlcmlmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dCgnSW52ZXJ0ZWQgSW1hZ2UnLCBzY3JlZW5YIC0gMTIsIG1pZFkgLSBzY3JlZW5IICogMC41IC0gMTApO1xuICAgIH1cblxuICAgIC8vIE9wdGlvbmFsIFdhdmUgLyBTaGFycG5lc3MgT3NjaWxsb3Njb3BlIGluc2V0IChib3R0b20tbGVmdCBvZiBiZW5jaClcbiAgICBpZiAodGhpcy5zdGF0ZS5zaG93T3NjaWxsb3Njb3BlICYmIGJ3ID4gNDgwKSB7XG4gICAgICBjb25zdCBvdyA9IDE3NjtcbiAgICAgIGNvbnN0IG9oID0gNTY7XG4gICAgICBjb25zdCBveCA9IGJ4ICsgMTY7XG4gICAgICBjb25zdCBveSA9IGJ5ICsgMzg7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNiwgMTYsIDM0LCAwLjg4KSc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMTIsIDE3NSwgNTUsIDAuNTUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBveCwgb3ksIG93LCBvaCwgOCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNGM0QyN0EnO1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDlweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgICAgY3R4LmZpbGxUZXh0KCdSQVkgU0hBUlBORVNTIFdBVkUnLCBveCArIDgsIG95ICsgMTMpO1xuXG4gICAgICAvLyBPc2NpbGxvc2NvcGUgY3VydmU6IHNoYXJwZXIgcGVhayB3aGVuIGZvY3VzU2NvcmUgaXMgaGlnaFxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY29uc3Qgc2hhcnBuZXNzID0gMC4yNSArICh0aGlzLnN0YXRlLmZvY3VzU2NvcmUgLyAxMDApICogMS40O1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gNDA7IGkrKykge1xuICAgICAgICBjb25zdCB1ID0gaSAvIDQwO1xuICAgICAgICBjb25zdCB4UG9zID0gb3ggKyA4ICsgdSAqIChvdyAtIDE2KTtcbiAgICAgICAgY29uc3QgY2VudGVyZWQgPSAodSAtIDAuNSkgKiA0LjUgKiBzaGFycG5lc3M7XG4gICAgICAgIGNvbnN0IGJlbGwgPSBNYXRoLmV4cCgtY2VudGVyZWQgKiBjZW50ZXJlZCk7XG4gICAgICAgIGNvbnN0IHJpcHBsZSA9IE1hdGguc2luKHUgKiAyMiArIHRoaXMudGltZSAqIDUpICogKDEgLSB0aGlzLnN0YXRlLmZvY3VzU2NvcmUgLyAxMDApICogNDtcbiAgICAgICAgY29uc3QgeVBvcyA9IG95ICsgb2ggLSAxMCAtIGJlbGwgKiAyOCArIHJpcHBsZTtcbiAgICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oeFBvcywgeVBvcyk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyh4UG9zLCB5UG9zKTtcbiAgICAgIH1cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGZvY3VzQ29sb3I7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByb3VuZFJlY3QoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHg6IG51bWJlciwgeTogbnVtYmVyLCB3OiBudW1iZXIsIGg6IG51bWJlciwgcjogbnVtYmVyKTogdm9pZCB7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeCArIHIsIHkpO1xuICAgIGN0eC5saW5lVG8oeCArIHcgLSByLCB5KTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4ICsgdywgeSwgeCArIHcsIHkgKyByKTtcbiAgICBjdHgubGluZVRvKHggKyB3LCB5ICsgaCAtIHIpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHggKyB3LCB5ICsgaCwgeCArIHcgLSByLCB5ICsgaCk7XG4gICAgY3R4LmxpbmVUbyh4ICsgciwgeSArIGgpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHgsIHkgKyBoLCB4LCB5ICsgaCAtIHIpO1xuICAgIGN0eC5saW5lVG8oeCwgeSArIHIpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHgsIHksIHggKyByLCB5KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDT05DRVBUX0NBUkRTLCBHTE9TU0FSWSwgTUlTU0lPTlMsIFRVVE9SSUFMX1NURVBTIH0gZnJvbSAnLi4vZGF0YS9taXNzaW9ucyc7XG5pbXBvcnQgdHlwZSB7IENvbmNlcHRDYXJkLCBNaXNzaW9uQ29uZmlnIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIE92ZXJsYXlDYWxsYmFja3Mge1xuICBvblN0YXJ0R2FtZTogKHNraXBUdXRvcmlhbDogYm9vbGVhbikgPT4gdm9pZDtcbiAgb25GaW5pc2hUdXRvcmlhbDogKCkgPT4gdm9pZDtcbiAgb25EaXNtaXNzTW9kYWw6ICgpID0+IHZvaWQ7XG4gIG9uTmV4dE1pc3Npb246ICgpID0+IHZvaWQ7XG4gIG9uUmVwbGF5TWlzc2lvbjogKCkgPT4gdm9pZDtcbiAgb25TZWxlY3RNaXNzaW9uOiAoaW5kZXg6IG51bWJlcikgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIE92ZXJsYXlNYW5hZ2VyIHtcbiAgcHJpdmF0ZSBjb250YWluZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRvYXN0RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRvYXN0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHR1dG9yaWFsU3RlcCA9IDA7XG4gIHByaXZhdGUgY2FsbGJhY2tzOiBPdmVybGF5Q2FsbGJhY2tzO1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogT3ZlcmxheUNhbGxiYWNrcykge1xuICAgIHRoaXMuY29udGFpbmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ292ZXJsYXktbGF5ZXInKSE7XG4gICAgdGhpcy50b2FzdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvYXN0LWJhbm5lcicpITtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgfVxuXG4gIHB1YmxpYyBpc09wZW4oKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuICF0aGlzLmNvbnRhaW5lci5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIGhpZGUoKTogdm9pZCB7XG4gICAgdGhpcy5jb250YWluZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5jb250YWluZXIuaW5uZXJIVE1MID0gJyc7XG4gIH1cblxuICBwdWJsaWMgc2hvd1RvYXN0KG1lc3NhZ2U6IHN0cmluZywgZHVyYXRpb25NcyA9IDM0MDApOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0RWwudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIHRoaXMudG9hc3RFbC5jbGFzc0xpc3QuYWRkKCdzaG93Jyk7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZXIpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnRvYXN0RWwuY2xhc3NMaXN0LnJlbW92ZSgnc2hvdycpO1xuICAgIH0sIGR1cmF0aW9uTXMpO1xuICB9XG5cbiAgcHVibGljIHNob3dUaXRsZShoaWdoU2NvcmU6IG51bWJlciwgY29tcGxldGVkQ291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuY29udGFpbmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuY29udGFpbmVyLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1jYXJkXCIgcm9sZT1cImRpYWxvZ1wiIGFyaWEtbGFiZWxsZWRieT1cImF0bGFzLXRpdGxlXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJvcm5hdGUtZGl2aWRlclwiPkhvdXNlIG9mIFdpc2RvbSBcdTAwQjcgQmFnaGRhZCAmYW1wOyBDYWlybzwvZGl2PlxuICAgICAgICA8aDEgY2xhc3M9XCJnYW1lLXRpdGxlXCIgaWQ9XCJhdGxhcy10aXRsZVwiPkF0bGFzIG9mIFdpc2RvbTwvaDE+XG4gICAgICAgIDxwIGNsYXNzPVwiZ2FtZS1zdWJ0aXRsZVwiPlxuICAgICAgICAgIFJhY2UgdGhlIHNldHRpbmcgc3VuIGFzIGEgbWVkaWV2YWwgc2Nob2xhciEgTWFzdGVyIGNhbWVyYS1vYnNjdXJhIG9wdGljcywgY2FsaWJyYXRlIGJyYXNzIGFzdHJvbGFiZXMgZm9yIHN0YXJsaWdodCBuYXZpZ2F0aW9uLCBhbmQgc29sdmUgZ2VvbWV0cmljIGNvbXBsZXRpbmctdGhlLXNxdWFyZSBwdXp6bGVzLlxuICAgICAgICA8L3A+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0aW9uLXBpbGxzXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGF0aW9uLXBpbGxcIj4xIFx1MDBCNyBDYW1lcmEtT2JzY3VyYSBPcHRpY3M8L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGF0aW9uLXBpbGxcIj4yIFx1MDBCNyBCcmFzcyBBc3Ryb2xhYmUgJmFtcDsgU3RhcnM8L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGF0aW9uLXBpbGxcIj4zIFx1MDBCNyBDb21wbGV0aW5nIHRoZSBTcXVhcmU8L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtYWN0aW9uc1wiPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJwcmltYXJ5LWN0YVwiIGlkPVwiYnRuLXN0YXJ0LXBsYXlcIiB0eXBlPVwiYnV0dG9uXCI+QmVnaW4gRXhwZWRpdGlvbjwvYnV0dG9uPlxuICAgICAgICAgICR7Y29tcGxldGVkQ291bnQgPiAwID8gYDxidXR0b24gY2xhc3M9XCJhY3Rpb24tYnRuIHNlY29uZGFyeVwiIGlkPVwiYnRuLXF1aWNrLXN0YXJ0XCIgdHlwZT1cImJ1dHRvblwiPlNraXAgSW50cm88L2J1dHRvbj5gIDogJyd9XG4gICAgICAgIDwvZGl2PlxuICAgICAgICAke1xuICAgICAgICAgIGhpZ2hTY29yZSA+IDBcbiAgICAgICAgICAgID8gYDxkaXYgc3R5bGU9XCJtYXJnaW4tdG9wOjE0cHg7Zm9udC1mYW1pbHk6J1NwYWNlTW9ubycsbW9ub3NwYWNlO2ZvbnQtc2l6ZToxMnB4O2NvbG9yOiNGM0QyN0E7XCI+QkVTVCBTQ0hPTEFSIFNDT1JFOiAke2hpZ2hTY29yZX0gXHUwMEI3IE1JU1NJT05TIFNFQUxFRDogJHtjb21wbGV0ZWRDb3VudH0vJHtNSVNTSU9OUy5sZW5ndGh9PC9kaXY+YFxuICAgICAgICAgICAgOiAnJ1xuICAgICAgICB9XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1wbGF5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGFydEdhbWUoZmFsc2UpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcXVpY2stc3RhcnQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0R2FtZSh0cnVlKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93VHV0b3JpYWwoc3RlcEluZGV4ID0gMCk6IHZvaWQge1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSwgc3RlcEluZGV4KSk7XG4gICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3RoaXMudHV0b3JpYWxTdGVwXTtcbiAgICBjb25zdCBpc0xhc3QgPSB0aGlzLnR1dG9yaWFsU3RlcCA9PT0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMTtcblxuICAgIHRoaXMuY29udGFpbmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuY29udGFpbmVyLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJ2ZWxsdW0tbW9kYWxcIiByb2xlPVwiZGlhbG9nXCIgYXJpYS1sYWJlbGxlZGJ5PVwidHV0LXRpdGxlXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ2ZWxsdW0taGVhZGVyXCI+XG4gICAgICAgICAgPGltZyBjbGFzcz1cIm1lbnRvci1hdmF0YXJcIiBzcmM9XCJhc3NldHMvc3ByaXRlcy9tZW50b3Jfc2Nob2xhci5wbmdcIiBhbHQ9XCJNYXN0ZXIgWmF5ZFwiIC8+XG4gICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ2ZWxsdW0ta2lja2VyXCI+JHtzdGVwLmtpY2tlcn08L2Rpdj5cbiAgICAgICAgICAgIDxoMiBjbGFzcz1cInZlbGx1bS10aXRsZVwiIGlkPVwidHV0LXRpdGxlXCI+JHtzdGVwLnRpdGxlfTwvaDI+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwidmVsbHVtLWJvZHlcIj5cbiAgICAgICAgICA8cD4ke3N0ZXAuYm9keX08L3A+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNhbGxvdXQtYm94IGdvbGRcIj5cbiAgICAgICAgICAgIDxzdHJvbmc+U2Nob2xhcidzIFRpcDo8L3N0cm9uZz4gJHtzdGVwLnRpcH1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ2ZWxsdW0tZm9vdGVyXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGVwLWluZGljYXRvclwiPklOVFJPICR7dGhpcy50dXRvcmlhbFN0ZXAgKyAxfSAvICR7VFVUT1JJQUxfU1RFUFMubGVuZ3RofTwvc3Bhbj5cbiAgICAgICAgICA8ZGl2IHN0eWxlPVwiZGlzcGxheTpmbGV4O2dhcDo4cHg7XCI+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYWN0aW9uLWJ0biBzZWNvbmRhcnlcIiBpZD1cImJ0bi10dXQtc2tpcFwiIHR5cGU9XCJidXR0b25cIj5Ta2lwPC9idXR0b24+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYWN0aW9uLWJ0blwiIGlkPVwiYnRuLXR1dC1uZXh0XCIgdHlwZT1cImJ1dHRvblwiPiR7aXNMYXN0ID8gJ0VudGVyIE9ic2VydmF0b3J5JyA6ICdOZXh0J308L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtc2tpcCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRmluaXNoVHV0b3JpYWwoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dC1uZXh0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKGlzTGFzdCkge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkZpbmlzaFR1dG9yaWFsKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNob3dUdXRvcmlhbCh0aGlzLnR1dG9yaWFsU3RlcCArIDEpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNob3dDb25jZXB0KGNvbmNlcHRJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgY2FyZDogQ29uY2VwdENhcmQgfCB1bmRlZmluZWQgPSBDT05DRVBUX0NBUkRTW2NvbmNlcHRJZF07XG4gICAgaWYgKCFjYXJkKSByZXR1cm47XG4gICAgdGhpcy5jb250YWluZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5jb250YWluZXIuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInZlbGx1bS1tb2RhbFwiIHJvbGU9XCJkaWFsb2dcIiBhcmlhLWxhYmVsbGVkYnk9XCJjb25jZXB0LXRpdGxlXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ2ZWxsdW0taGVhZGVyXCI+XG4gICAgICAgICAgPGltZyBjbGFzcz1cIm1lbnRvci1hdmF0YXJcIiBzcmM9XCJhc3NldHMvc3ByaXRlcy9tZW50b3Jfc2Nob2xhci5wbmdcIiBhbHQ9XCJNYXN0ZXIgWmF5ZFwiIC8+XG4gICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ2ZWxsdW0ta2lja2VyXCI+JHtjYXJkLmtpY2tlcn08L2Rpdj5cbiAgICAgICAgICAgIDxoMiBjbGFzcz1cInZlbGx1bS10aXRsZVwiIGlkPVwiY29uY2VwdC10aXRsZVwiPiR7Y2FyZC50aXRsZX08L2gyPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInZlbGx1bS1ib2R5XCI+XG4gICAgICAgICAgPHA+JHtjYXJkLnN1bW1hcnl9PC9wPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYWxsb3V0LWJveFwiPlxuICAgICAgICAgICAgPHN0cm9uZz5JbiBQbGFpbiBFbmdsaXNoOjwvc3Ryb25nPiAke2NhcmQucGxhaW5FbmdsaXNofVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYWxsb3V0LWJveCBnb2xkXCI+XG4gICAgICAgICAgICA8c3Ryb25nPlJlYWwtV29ybGQgQ29ubmVjdGlvbjo8L3N0cm9uZz4gJHtjYXJkLnJlYWxXb3JsZH1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8cCBzdHlsZT1cIm1hcmdpbi1ib3R0b206NHB4O1wiPjxzdHJvbmc+SG93IHRvIENvbXBsZXRlIFRoaXMgU3RhdGlvbjo8L3N0cm9uZz48L3A+XG4gICAgICAgICAgJHtjYXJkLnN0ZXBzLm1hcCgocykgPT4gYDxwIHN0eWxlPVwibWFyZ2luOjAgMCA0cHggOHB4O1wiPiR7c308L3A+YCkuam9pbignJyl9XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwidmVsbHVtLWZvb3RlclwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3RlcC1pbmRpY2F0b3JcIj5NQVNURVIgWkFZRCdTIEZJRUxEIEdVSURFPC9zcGFuPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJhY3Rpb24tYnRuXCIgaWQ9XCJidG4tY29uY2VwdC1va1wiIHR5cGU9XCJidXR0b25cIj5Hb3QgSXQgXHUyMDE0IFN0YXJ0IEJlbmNoPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29uY2VwdC1vaycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRGlzbWlzc01vZGFsKCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0dsb3NzYXJ5KCk6IHZvaWQge1xuICAgIHRoaXMuY29udGFpbmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuY29udGFpbmVyLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJ2ZWxsdW0tbW9kYWxcIiByb2xlPVwiZGlhbG9nXCIgYXJpYS1sYWJlbGxlZGJ5PVwiZ2xvc3NhcnktdGl0bGVcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInZlbGx1bS1oZWFkZXJcIj5cbiAgICAgICAgICA8aW1nIGNsYXNzPVwibWVudG9yLWF2YXRhclwiIHNyYz1cImFzc2V0cy9zcHJpdGVzL21lbnRvcl9zY2hvbGFyLnBuZ1wiIGFsdD1cIk1hc3RlciBaYXlkXCIgLz5cbiAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInZlbGx1bS1raWNrZXJcIj5Ib3VzZSBvZiBXaXNkb20gUmVmZXJlbmNlPC9kaXY+XG4gICAgICAgICAgICA8aDIgY2xhc3M9XCJ2ZWxsdW0tdGl0bGVcIiBpZD1cImdsb3NzYXJ5LXRpdGxlXCI+U2Nob2xhcidzIFBsYWluLUVuZ2xpc2ggR2xvc3Nhcnk8L2gyPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInZlbGx1bS1ib2R5XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWdyaWRcIj5cbiAgICAgICAgICAgICR7R0xPU1NBUlkubWFwKFxuICAgICAgICAgICAgICAoZykgPT4gYFxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktaXRlbVwiPlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS10ZXJtXCI+JHtnLnRlcm19IDxzcGFuIHN0eWxlPVwiZm9udC1zaXplOjExcHg7Y29sb3I6IzhBNjUxMjtmb250LWZhbWlseTonU3BhY2VNb25vJyxtb25vc3BhY2U7XCI+KCR7Zy5zdGF0aW9ufSk8L3NwYW4+PC9kaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWRlZlwiPiR7Zy5kZWZpbml0aW9ufTwvZGl2PlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIGAsXG4gICAgICAgICAgICApLmpvaW4oJycpfVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInZlbGx1bS1mb290ZXJcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0ZXAtaW5kaWNhdG9yXCI+JHtHTE9TU0FSWS5sZW5ndGh9IEtFWSBURVJNUzwvc3Bhbj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYWN0aW9uLWJ0blwiIGlkPVwiYnRuLWdsb3NzYXJ5LWNsb3NlXCIgdHlwZT1cImJ1dHRvblwiPlJldHVybiB0byBCZW5jaDwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5LWNsb3NlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25EaXNtaXNzTW9kYWwoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93TWlzc2lvbkNvbXBsZXRlKFxuICAgIG1pc3Npb246IE1pc3Npb25Db25maWcsXG4gICAgbWlzc2lvbkluZGV4OiBudW1iZXIsXG4gICAgc2NvcmU6IG51bWJlcixcbiAgICBzdW5kb3duTGVmdDogbnVtYmVyLFxuICAgIGlzR3JhbmRWaWN0b3J5OiBib29sZWFuLFxuICApOiB2b2lkIHtcbiAgICB0aGlzLmNvbnRhaW5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBjb25zdCBoYXNOZXh0ID0gbWlzc2lvbkluZGV4IDwgTUlTU0lPTlMubGVuZ3RoIC0gMTtcbiAgICBjb25zdCBtaW5zID0gTWF0aC5mbG9vcihzdW5kb3duTGVmdCAvIDYwKTtcbiAgICBjb25zdCBzZWNzID0gTWF0aC5mbG9vcihzdW5kb3duTGVmdCAlIDYwKTtcbiAgICBjb25zdCB0aW1lU3RyID0gc3VuZG93bkxlZnQgPiAwID8gYCR7bWluc306JHtzZWNzLnRvU3RyaW5nKCkucGFkU3RhcnQoMiwgJzAnKX0gbGVmdGAgOiAnU3RhcmxpZ2h0IEZpbmlzaCc7XG5cbiAgICB0aGlzLmNvbnRhaW5lci5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwidmVsbHVtLW1vZGFsXCIgcm9sZT1cImRpYWxvZ1wiIGFyaWEtbGFiZWxsZWRieT1cIndpbi10aXRsZVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidmVsbHVtLWhlYWRlclwiPlxuICAgICAgICAgIDxpbWcgY2xhc3M9XCJtZW50b3ItYXZhdGFyXCIgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvbWVudG9yX3NjaG9sYXIucG5nXCIgYWx0PVwiTWFzdGVyIFpheWRcIiAvPlxuICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwidmVsbHVtLWtpY2tlclwiPiR7aXNHcmFuZFZpY3RvcnkgPyAnR1JBTkQgQVRMQVMgU0VBTEVEJyA6IGBNSVNTSU9OICR7bWlzc2lvbi5pZH0gQ09NUExFVEVgfTwvZGl2PlxuICAgICAgICAgICAgPGgyIGNsYXNzPVwidmVsbHVtLXRpdGxlXCIgaWQ9XCJ3aW4tdGl0bGVcIj4ke2lzR3JhbmRWaWN0b3J5ID8gJ01hc3RlciBTY2hvbGFyIG9mIHRoZSBIb3VzZSBvZiBXaXNkb20hJyA6IG1pc3Npb24udGl0bGV9PC9oMj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ2ZWxsdW0tYm9keVwiPlxuICAgICAgICAgIDxwPlxuICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgaXNHcmFuZFZpY3RvcnlcbiAgICAgICAgICAgICAgICA/ICdNYWduaWZpY2VudCEgWW91IHVuaXRlZCBlbXBpcmljYWwgb3B0aWNzLCBjZWxlc3RpYWwgYXN0cm9sYWJlIG5hdmlnYXRpb24sIGFuZCBnZW9tZXRyaWMgY29tcGxldGluZy10aGUtc3F1YXJlIGFsZ2VicmEgYWNyb3NzIGJvdGggQmFnaGRhZCBhbmQgQ2Fpcm8uJ1xuICAgICAgICAgICAgICAgIDogYFNwbGVuZGlkIHdvcmsgaW4gJHttaXNzaW9uLmNpdHl9ISBBbGwgdGhyZWUgYmVuY2ggc3RhdGlvbnMgYXJlIHJlY29yZGVkIGluIHRoZSBnb2xkZW4gYXRsYXMuYFxuICAgICAgICAgICAgfVxuICAgICAgICAgIDwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2NvcmUtZ3JpZFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNjb3JlLWNhcmRcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNjb3JlLWNhcmQtbGFiZWxcIj5TY2hvbGFyIFNjb3JlPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzY29yZS1jYXJkLXZhbFwiPiR7c2NvcmV9PC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzY29yZS1jYXJkXCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzY29yZS1jYXJkLWxhYmVsXCI+U3VuZG93biBUaW1pbmc8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNjb3JlLWNhcmQtdmFsXCI+JHt0aW1lU3RyfTwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2NvcmUtY2FyZFwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2NvcmUtY2FyZC1sYWJlbFwiPlNjYWxlIFNwYWNpbmc8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNjb3JlLWNhcmQtdmFsXCI+eCA9ICR7bWlzc2lvbi5hbGdlYnJhLnNvbHV0aW9uWH0gbW08L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYWxsb3V0LWJveCBnb2xkXCI+XG4gICAgICAgICAgICA8c3Ryb25nPkRpc2NvdmVyaWVzIExvZ2dlZDo8L3N0cm9uZz4gU3RyYWlnaHQtbGluZSBpbnZlcnRlZCBvcHRpY3MgXHUwMEI3ICR7bWlzc2lvbi5hc3Ryb2xhYmUuY29uc3RlbGxhdGlvbk5hbWV9IGNvb3JkaW5hdGVzIFx1MDBCNyBHZW9tZXRyaWMgc29sdXRpb24gdG8geFx1MDBCMiArICR7bWlzc2lvbi5hbGdlYnJhLmJ9eCA9ICR7bWlzc2lvbi5hbGdlYnJhLmN9LlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInZlbGx1bS1mb290ZXJcIj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYWN0aW9uLWJ0biBzZWNvbmRhcnlcIiBpZD1cImJ0bi1yZXBsYXktbWlzc2lvblwiIHR5cGU9XCJidXR0b25cIj5SZXBsYXkgTWlzc2lvbjwvYnV0dG9uPlxuICAgICAgICAgIDxkaXYgc3R5bGU9XCJkaXNwbGF5OmZsZXg7Z2FwOjhweDtcIj5cbiAgICAgICAgICAgICR7XG4gICAgICAgICAgICAgIGhhc05leHRcbiAgICAgICAgICAgICAgICA/IGA8YnV0dG9uIGNsYXNzPVwiYWN0aW9uLWJ0blwiIGlkPVwiYnRuLW5leHQtbWlzc2lvblwiIHR5cGU9XCJidXR0b25cIj5OZXh0IE1pc3Npb24gXHUyMTkyPC9idXR0b24+YFxuICAgICAgICAgICAgICAgIDogYDxidXR0b24gY2xhc3M9XCJhY3Rpb24tYnRuXCIgaWQ9XCJidG4tcmVzdGFydC1hdGxhc1wiIHR5cGU9XCJidXR0b25cIj5QbGF5IEFnYWluIGZyb20gTWlzc2lvbiAxPC9idXR0b24+YFxuICAgICAgICAgICAgfVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcGxheS1taXNzaW9uJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25SZXBsYXlNaXNzaW9uKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LW1pc3Npb24nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbk5leHRNaXNzaW9uKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN0YXJ0LWF0bGFzJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TZWxlY3RNaXNzaW9uKDApO1xuICAgIH0pO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IEF0bGFzQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IE1JU1NJT05TIH0gZnJvbSAnLi9kYXRhL21pc3Npb25zJztcbmltcG9ydCB7IEFsZ2VicmFTdGF0aW9uIH0gZnJvbSAnLi9zdGF0aW9ucy9hbGdlYnJhU3RhdGlvbic7XG5pbXBvcnQgeyBBc3Ryb2xhYmVTdGF0aW9uIH0gZnJvbSAnLi9zdGF0aW9ucy9hc3Ryb2xhYmVTdGF0aW9uJztcbmltcG9ydCB7IE9wdGljc1N0YXRpb24gfSBmcm9tICcuL3N0YXRpb25zL29wdGljc1N0YXRpb24nO1xuaW1wb3J0IHR5cGUgeyBMb2FkZWRBc3NldHMsIFNhdmVEYXRhLCBTY3JlZW5TdGF0ZSwgU3RhdGlvbklkIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBPdmVybGF5TWFuYWdlciB9IGZyb20gJy4vdWkvb3ZlcmxheXMnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBjb21wbGV0ZWRNaXNzaW9uczogW10sXG4gIGhpZ2hTY29yZTogMCxcbiAgc2VlbkNvbmNlcHRzOiBbXSxcbiAgdHV0b3JpYWxEb25lOiBmYWxzZSxcbn07XG5cbmZ1bmN0aW9uIGxvYWRJbWFnZShzcmM6IHN0cmluZyk6IFByb21pc2U8SFRNTEltYWdlRWxlbWVudCB8IG51bGw+IHtcbiAgcmV0dXJuIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiB7XG4gICAgY29uc3QgaW1nID0gbmV3IEltYWdlKCk7XG4gICAgaW1nLm9ubG9hZCA9ICgpID0+IHJlc29sdmUoaW1nKTtcbiAgICBpbWcub25lcnJvciA9ICgpID0+IHJlc29sdmUobnVsbCk7XG4gICAgaW1nLnNyYyA9IHNyYztcbiAgfSk7XG59XG5cbmNsYXNzIEF0bGFzT2ZXaXNkb21BcHAge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgaHVkTGF5ZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbnRyb2xzQmFyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBvYmplY3RpdmVCYW5uZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGF1ZGlvOiBBdGxhc0F1ZGlvO1xuICBwcml2YXRlIG92ZXJsYXlzOiBPdmVybGF5TWFuYWdlcjtcblxuICBwcml2YXRlIGFzc2V0czogTG9hZGVkQXNzZXRzID0ge1xuICAgIG9ic2VydmF0b3J5Qmc6IG51bGwsXG4gICAgbWVudG9yUG9ydHJhaXQ6IG51bGwsXG4gICAgb2lsTGFtcDogbnVsbCxcbiAgICBhc3Ryb2xhYmVNYXRlcjogbnVsbCxcbiAgfTtcblxuICBwcml2YXRlIHNhdmVEYXRhOiBTYXZlRGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIG1pc3Npb25JbmRleCA9IDA7XG4gIHByaXZhdGUgYWN0aXZlU3RhdGlvbjogU3RhdGlvbklkID0gJ29wdGljcyc7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIHN1bmRvd25SZW1haW5pbmcgPSBNSVNTSU9OU1swXS5zdW5kb3duU2Vjb25kcztcbiAgcHJpdmF0ZSBpc05pZ2h0ID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFRpY2tTZWNvbmQgPSAtMTtcbiAgcHJpdmF0ZSBjb21wbGV0ZWRTdGF0aW9uczogUmVjb3JkPFN0YXRpb25JZCwgYm9vbGVhbj4gPSB7XG4gICAgb3B0aWNzOiBmYWxzZSxcbiAgICBhc3Ryb2xhYmU6IGZhbHNlLFxuICAgIGFsZ2VicmE6IGZhbHNlLFxuICB9O1xuXG4gIHByaXZhdGUgb3B0aWNzITogT3B0aWNzU3RhdGlvbjtcbiAgcHJpdmF0ZSBhc3Ryb2xhYmUhOiBBc3Ryb2xhYmVTdGF0aW9uO1xuICBwcml2YXRlIGFsZ2VicmEhOiBBbGdlYnJhU3RhdGlvbjtcblxuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcbiAgcHJpdmF0ZSBhbmltVGltZSA9IDA7XG4gIHByaXZhdGUgbGFzdEZyYW1lTXMgPSAwO1xuICBwcml2YXRlIHJhZklkID0gMDtcbiAgcHJpdmF0ZSBsYXN0R2FtZXBhZFBvbGwgPSAwO1xuICBwcml2YXRlIHRpdGxlU3RhcnM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHI6IG51bWJlcjsgcDogbnVtYmVyIH0+ID0gW107XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5jYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLmN0eCA9IHRoaXMuY2FudmFzLmdldENvbnRleHQoJzJkJykhO1xuICAgIHRoaXMuaHVkTGF5ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxheWVyJykhO1xuICAgIHRoaXMuY29udHJvbHNCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdGlvbi1jb250cm9scycpITtcbiAgICB0aGlzLm9iamVjdGl2ZUJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvYmplY3RpdmUtYmFubmVyJykhO1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgQXRsYXNBdWRpbygpO1xuXG4gICAgdGhpcy5vdmVybGF5cyA9IG5ldyBPdmVybGF5TWFuYWdlcih7XG4gICAgICBvblN0YXJ0R2FtZTogKHNraXBUdXRvcmlhbCkgPT4gdGhpcy5oYW5kbGVTdGFydEdhbWUoc2tpcFR1dG9yaWFsKSxcbiAgICAgIG9uRmluaXNoVHV0b3JpYWw6ICgpID0+IHRoaXMuZmluaXNoVHV0b3JpYWwoKSxcbiAgICAgIG9uRGlzbWlzc01vZGFsOiAoKSA9PiB0aGlzLmRpc21pc3NNb2RhbCgpLFxuICAgICAgb25OZXh0TWlzc2lvbjogKCkgPT4gdGhpcy5zdGFydE1pc3Npb24oTWF0aC5taW4oTUlTU0lPTlMubGVuZ3RoIC0gMSwgdGhpcy5taXNzaW9uSW5kZXggKyAxKSksXG4gICAgICBvblJlcGxheU1pc3Npb246ICgpID0+IHRoaXMuc3RhcnRNaXNzaW9uKHRoaXMubWlzc2lvbkluZGV4KSxcbiAgICAgIG9uU2VsZWN0TWlzc2lvbjogKGlkeCkgPT4gdGhpcy5zdGFydE1pc3Npb24oaWR4KSxcbiAgICB9KTtcblxuICAgIHRoaXMuaW5pdFRpdGxlU3RhcnMoKTtcbiAgICB0aGlzLmluaXRTdGF0aW9ucygpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdFRpdGxlU3RhcnMoKTogdm9pZCB7XG4gICAgbGV0IHNlZWQgPSA0MjE5O1xuICAgIGNvbnN0IHJhbmQgPSAoKSA9PiB7XG4gICAgICBzZWVkID0gKHNlZWQgKiAxNjgwNykgJSAyMTQ3NDgzNjQ3O1xuICAgICAgcmV0dXJuIChzZWVkIC0gMSkgLyAyMTQ3NDgzNjQ2O1xuICAgIH07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0ODsgaSsrKSB7XG4gICAgICB0aGlzLnRpdGxlU3RhcnMucHVzaCh7XG4gICAgICAgIHg6IHJhbmQoKSxcbiAgICAgICAgeTogcmFuZCgpICogMC41NSxcbiAgICAgICAgcjogMSArIHJhbmQoKSAqIDEuOCxcbiAgICAgICAgcDogcmFuZCgpICogTWF0aC5QSSAqIDIsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGluaXRTdGF0aW9ucygpOiB2b2lkIHtcbiAgICBjb25zdCBtID0gTUlTU0lPTlNbdGhpcy5taXNzaW9uSW5kZXhdO1xuICAgIHRoaXMub3B0aWNzID0gbmV3IE9wdGljc1N0YXRpb24oXG4gICAgICBtLm9wdGljcyxcbiAgICAgIHRoaXMuYXVkaW8sXG4gICAgICAoYm9udXMpID0+IHRoaXMuY29tcGxldGVTdGF0aW9uKCdvcHRpY3MnLCBib251cyksXG4gICAgICAobXNnKSA9PiB0aGlzLm92ZXJsYXlzLnNob3dUb2FzdChtc2cpLFxuICAgICk7XG4gICAgdGhpcy5hc3Ryb2xhYmUgPSBuZXcgQXN0cm9sYWJlU3RhdGlvbihcbiAgICAgIG0uYXN0cm9sYWJlLFxuICAgICAgdGhpcy5hdWRpbyxcbiAgICAgICgpID0+IHtcbiAgICAgICAgdGhpcy5yZWJ1aWxkU3RhdGlvbkNvbnRyb2xzKCk7XG4gICAgICAgIHRoaXMubWF5YmVTaG93Q29uY2VwdCgnc3RhcmxpZ2h0Jyk7XG4gICAgICB9LFxuICAgICAgKGJvbnVzKSA9PiB0aGlzLmNvbXBsZXRlU3RhdGlvbignYXN0cm9sYWJlJywgYm9udXMpLFxuICAgICAgKG1zZykgPT4gdGhpcy5vdmVybGF5cy5zaG93VG9hc3QobXNnKSxcbiAgICApO1xuICAgIHRoaXMuYWxnZWJyYSA9IG5ldyBBbGdlYnJhU3RhdGlvbihcbiAgICAgIG0uYWxnZWJyYSxcbiAgICAgIHRoaXMuYXVkaW8sXG4gICAgICAoYm9udXMpID0+IHRoaXMuY29tcGxldGVTdGF0aW9uKCdhbGdlYnJhJywgYm9udXMpLFxuICAgICAgKG1zZykgPT4gdGhpcy5vdmVybGF5cy5zaG93VG9hc3QobXNnKSxcbiAgICAgICgpID0+IHRoaXMucmVidWlsZFN0YXRpb25Db250cm9scygpLFxuICAgICk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0aGlzLmhhbmRsZVJlc2l6ZSgpO1xuXG4gICAgY29uc3QgW2JnLCBtZW50b3IsIGxhbXAsIG1hdGVyLCBsb2FkZWRTYXZlXSA9IGF3YWl0IFByb21pc2UuYWxsKFtcbiAgICAgIGxvYWRJbWFnZSgnYXNzZXRzL2JhY2tncm91bmRzL29ic2VydmF0b3J5X2JnLnBuZycpLFxuICAgICAgbG9hZEltYWdlKCdhc3NldHMvc3ByaXRlcy9tZW50b3Jfc2Nob2xhci5wbmcnKSxcbiAgICAgIGxvYWRJbWFnZSgnYXNzZXRzL3Nwcml0ZXMvb2lsX2xhbXAucG5nJyksXG4gICAgICBsb2FkSW1hZ2UoJ2Fzc2V0cy9zcHJpdGVzL2FzdHJvbGFiZV9tYXRlci5wbmcnKSxcbiAgICAgIGxvYWRTdGF0ZTxTYXZlRGF0YT4oJ2F0bGFzX3NhdmVfdjEnLCBERUZBVUxUX1NBVkUpLFxuICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHkuY2F0Y2goKCkgPT4gdW5kZWZpbmVkKSxcbiAgICAgIHRoaXMuYXVkaW8uaW5pdCgpLFxuICAgIF0pO1xuXG4gICAgdGhpcy5hc3NldHMgPSB7XG4gICAgICBvYnNlcnZhdG9yeUJnOiBiZyxcbiAgICAgIG1lbnRvclBvcnRyYWl0OiBtZW50b3IsXG4gICAgICBvaWxMYW1wOiBsYW1wLFxuICAgICAgYXN0cm9sYWJlTWF0ZXI6IG1hdGVyLFxuICAgIH07XG5cbiAgICBpZiAobG9hZGVkU2F2ZSAmJiB0eXBlb2YgbG9hZGVkU2F2ZSA9PT0gJ29iamVjdCcpIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEgPSB7XG4gICAgICAgIC4uLnN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpLFxuICAgICAgICAuLi5sb2FkZWRTYXZlLFxuICAgICAgICBjb21wbGV0ZWRNaXNzaW9uczogQXJyYXkuaXNBcnJheShsb2FkZWRTYXZlLmNvbXBsZXRlZE1pc3Npb25zKSA/IGxvYWRlZFNhdmUuY29tcGxldGVkTWlzc2lvbnMgOiBbXSxcbiAgICAgICAgc2VlbkNvbmNlcHRzOiBBcnJheS5pc0FycmF5KGxvYWRlZFNhdmUuc2VlbkNvbmNlcHRzKSA/IGxvYWRlZFNhdmUuc2VlbkNvbmNlcHRzIDogW10sXG4gICAgICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKGxvYWRlZFNhdmUuaGlnaFNjb3JlKSA/IGxvYWRlZFNhdmUuaGlnaFNjb3JlIDogMCxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoeyBhdGxhc19zYXZlX3YxOiB0aGlzLnNhdmVEYXRhIH0pLCB7IGludGVydmFsTXM6IDEyMDAwIH0pO1xuXG4gICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgdGhpcy5vdmVybGF5cy5zaG93VGl0bGUodGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUsIHRoaXMuc2F2ZURhdGEuY29tcGxldGVkTWlzc2lvbnMubGVuZ3RoKTtcblxuICAgIHRoaXMubGFzdEZyYW1lTXMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBjb25zdCBsb29wID0gKG5vdzogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMSwgTWF0aC5tYXgoMCwgKG5vdyAtIHRoaXMubGFzdEZyYW1lTXMpIC8gMTAwMCkpO1xuICAgICAgdGhpcy5sYXN0RnJhbWVNcyA9IG5vdztcbiAgICAgIHRoaXMuc3RlcChkdCk7XG4gICAgICB0aGlzLnJlbmRlcigpO1xuICAgICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZShsb29wKTtcbiAgICB9O1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUobG9vcCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHRoaXMuaGFuZGxlUmVzaXplKCkpO1xuXG4gICAgLy8gU3RhdGlvbiB0YWJzXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5zdGF0aW9uLXRhYicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBzdCA9IGJ0bi5kYXRhc2V0LnN0YXRpb24gYXMgU3RhdGlvbklkIHwgdW5kZWZpbmVkO1xuICAgICAgICBpZiAoc3QpIHRoaXMuc2VsZWN0U3RhdGlvbihzdCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnknKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3BhcmNobWVudF9mbGlwJyk7XG4gICAgICB0aGlzLm92ZXJsYXlzLnNob3dHbG9zc2FyeSgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ndWlkZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgncGFyY2htZW50X2ZsaXAnKTtcbiAgICAgIGNvbnN0IGNvbmNlcHRJZCA9XG4gICAgICAgIHRoaXMuYWN0aXZlU3RhdGlvbiA9PT0gJ2FzdHJvbGFiZScgJiYgdGhpcy5hc3Ryb2xhYmUuc3RhdGUucGhhc2UgPT09ICdzdGFybGlnaHQnXG4gICAgICAgICAgPyAnc3RhcmxpZ2h0J1xuICAgICAgICAgIDogdGhpcy5hY3RpdmVTdGF0aW9uO1xuICAgICAgdGhpcy5vdmVybGF5cy5zaG93Q29uY2VwdChjb25jZXB0SWQpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICB9KTtcblxuICAgIC8vIFBvaW50ZXIgaW50ZXJhY3Rpb24gb24gY2FudmFzXG4gICAgY29uc3QgZ2V0Q2FudmFzUG9pbnQgPSAoZXY6IFBvaW50ZXJFdmVudCkgPT4ge1xuICAgICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgcmV0dXJuIHsgeDogZXYuY2xpZW50WCAtIHJlY3QubGVmdCwgeTogZXYuY2xpZW50WSAtIHJlY3QudG9wIH07XG4gICAgfTtcblxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGV2KSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLm92ZXJsYXlzLmlzT3BlbigpKSByZXR1cm47XG4gICAgICBjb25zdCBwID0gZ2V0Q2FudmFzUG9pbnQoZXYpO1xuICAgICAgaWYgKHRoaXMuYWN0aXZlU3RhdGlvbiA9PT0gJ29wdGljcycpIHRoaXMub3B0aWNzLm9uUG9pbnRlckRvd24ocC54LCBwLnkpO1xuICAgICAgZWxzZSBpZiAodGhpcy5hY3RpdmVTdGF0aW9uID09PSAnYXN0cm9sYWJlJykgdGhpcy5hc3Ryb2xhYmUub25Qb2ludGVyRG93bihwLngsIHAueSk7XG4gICAgICBlbHNlIGlmICh0aGlzLmFjdGl2ZVN0YXRpb24gPT09ICdhbGdlYnJhJykgdGhpcy5hbGdlYnJhLm9uUG9pbnRlckRvd24ocC54LCBwLnkpO1xuICAgICAgdGhpcy5zeW5jTGl2ZVJlYWRvdXRzKCk7XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZXYpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMub3ZlcmxheXMuaXNPcGVuKCkpIHJldHVybjtcbiAgICAgIGNvbnN0IHAgPSBnZXRDYW52YXNQb2ludChldik7XG4gICAgICBpZiAodGhpcy5hY3RpdmVTdGF0aW9uID09PSAnb3B0aWNzJykgdGhpcy5vcHRpY3Mub25Qb2ludGVyTW92ZShwLngsIHAueSk7XG4gICAgICBlbHNlIGlmICh0aGlzLmFjdGl2ZVN0YXRpb24gPT09ICdhc3Ryb2xhYmUnKSB0aGlzLmFzdHJvbGFiZS5vblBvaW50ZXJNb3ZlKHAueCwgcC55KTtcbiAgICAgIGVsc2UgaWYgKHRoaXMuYWN0aXZlU3RhdGlvbiA9PT0gJ2FsZ2VicmEnKSB0aGlzLmFsZ2VicmEub25Qb2ludGVyTW92ZShwLngsIHAueSk7XG4gICAgICB0aGlzLnN5bmNMaXZlUmVhZG91dHMoKTtcbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCAoZXYpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBjb25zdCBwID0gZ2V0Q2FudmFzUG9pbnQoZXYpO1xuICAgICAgaWYgKHRoaXMuYWN0aXZlU3RhdGlvbiA9PT0gJ29wdGljcycpIHRoaXMub3B0aWNzLm9uUG9pbnRlclVwKCk7XG4gICAgICBlbHNlIGlmICh0aGlzLmFjdGl2ZVN0YXRpb24gPT09ICdhc3Ryb2xhYmUnKSB0aGlzLmFzdHJvbGFiZS5vblBvaW50ZXJVcCgpO1xuICAgICAgZWxzZSBpZiAodGhpcy5hY3RpdmVTdGF0aW9uID09PSAnYWxnZWJyYScpIHRoaXMuYWxnZWJyYS5vblBvaW50ZXJVcChwLngsIHAueSk7XG4gICAgICB0aGlzLnN5bmNMaXZlUmVhZG91dHMoKTtcbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGV2KSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGV2LmtleSA9PT0gJ0VudGVyJyB8fCBldi5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVTdGFydEdhbWUoZmFsc2UpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5vdmVybGF5cy5pc09wZW4oKSkge1xuICAgICAgICBpZiAoZXYua2V5ID09PSAnRXNjYXBlJykgdGhpcy5kaXNtaXNzTW9kYWwoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgICAgaWYgKGV2LmtleSA9PT0gJzEnKSB0aGlzLnNlbGVjdFN0YXRpb24oJ29wdGljcycpO1xuICAgICAgZWxzZSBpZiAoZXYua2V5ID09PSAnMicpIHRoaXMuc2VsZWN0U3RhdGlvbignYXN0cm9sYWJlJyk7XG4gICAgICBlbHNlIGlmIChldi5rZXkgPT09ICczJykgdGhpcy5zZWxlY3RTdGF0aW9uKCdhbGdlYnJhJyk7XG4gICAgICBlbHNlIGlmIChldi5rZXkgPT09ICdnJyB8fCBldi5rZXkgPT09ICdHJykge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3BhcmNobWVudF9mbGlwJyk7XG4gICAgICAgIHRoaXMub3ZlcmxheXMuc2hvd0dsb3NzYXJ5KCk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJ20nIHx8IGV2LmtleSA9PT0gJ00nKSB7XG4gICAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGlmICh0aGlzLmFjdGl2ZVN0YXRpb24gPT09ICdvcHRpY3MnKSB0aGlzLm9wdGljcy5oYW5kbGVLZXkoZXYua2V5KTtcbiAgICAgICAgZWxzZSBpZiAodGhpcy5hY3RpdmVTdGF0aW9uID09PSAnYXN0cm9sYWJlJykgdGhpcy5hc3Ryb2xhYmUuaGFuZGxlS2V5KGV2LmtleSwgdGhpcy5pc05pZ2h0KTtcbiAgICAgICAgZWxzZSBpZiAodGhpcy5hY3RpdmVTdGF0aW9uID09PSAnYWxnZWJyYScpIHRoaXMuYWxnZWJyYS5oYW5kbGVLZXkoZXYua2V5KTtcbiAgICAgICAgdGhpcy5zeW5jTGl2ZVJlYWRvdXRzKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZSgpOiB2b2lkIHtcbiAgICB0aGlzLndpZHRoID0gd2luZG93LmlubmVyV2lkdGg7XG4gICAgdGhpcy5oZWlnaHQgPSB3aW5kb3cuaW5uZXJIZWlnaHQ7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGgucm91bmQodGhpcy53aWR0aCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLnJvdW5kKHRoaXMuaGVpZ2h0ICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY3R4LnNldFRyYW5zZm9ybSh0aGlzLmRwciwgMCwgMCwgdGhpcy5kcHIsIDAsIDApO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlQnV0dG9uKCk6IHZvaWQge1xuICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpO1xuICAgIGlmIChidG4pIGJ0bi50ZXh0Q29udGVudCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ0F1ZGlvOiBPZmYnIDogJ0F1ZGlvOiBPbic7XG4gIH1cblxuICBwcml2YXRlIHR1dG9yaWFsU3RlcCA9IDA7XG5cbiAgcHJpdmF0ZSBoYW5kbGVTdGFydEdhbWUoc2tpcFR1dG9yaWFsOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgncGFyY2htZW50X2ZsaXAnKTtcbiAgICB0aGlzLnN0YXJ0TWlzc2lvbigwLCAhc2tpcFR1dG9yaWFsICYmICF0aGlzLnNhdmVEYXRhLnR1dG9yaWFsRG9uZSk7XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaFR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheSgnbGlnaHRfY2hpbWUnKTtcbiAgICB0aGlzLnNhdmVEYXRhLnR1dG9yaWFsRG9uZSA9IHRydWU7XG4gICAgdm9pZCBzYXZlU3RhdGUoJ2F0bGFzX3NhdmVfdjEnLCB0aGlzLnNhdmVEYXRhKTtcbiAgICB0aGlzLmhpZGVNZW50b3JSaWJib24oKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd01lbnRvclJpYmJvbihzdGVwSW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHJpYmJvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtZW50b3ItcmliYm9uJyk7XG4gICAgY29uc3QgdGV4dEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21lbnRvci1yaWJib24tdGV4dCcpO1xuICAgIGNvbnN0IG5leHRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJpYmJvbi1uZXh0Jyk7XG4gICAgaWYgKCFyaWJib24gfHwgIXRleHRFbCB8fCAhbmV4dEJ0bikgcmV0dXJuO1xuXG4gICAgY29uc3Qgc3RlcHMgPSBbXG4gICAgICAnPHN0cm9uZz5NYXN0ZXIgWmF5ZCAoSW50cm8gMS8zKTo8L3N0cm9uZz4gV2VsY29tZSB0byB0aGUgSG91c2Ugb2YgV2lzZG9tISBUZXN0IDxlbT5MaWdodCBFbnRlcnM8L2VtPiBiZWxvdywgdGhlbiBkcmFnIHRoZSBsYW1wIG9yIHR1bmUgPGVtPklyaXMgJmFtcDsgU2NyZWVuPC9lbT4gdG8gZm9jdXMgdGhlIGludmVydGVkIGZsYW1lLicsXG4gICAgICAnPHN0cm9uZz5NYXN0ZXIgWmF5ZCAoSW50cm8gMi8zKTo8L3N0cm9uZz4gV2F0Y2ggdGhlIDxlbT5TdW5kb3duPC9lbT4gYmFyISBTd2l0Y2ggYmV0d2VlbiBPcHRpY3MsIEFzdHJvbGFiZSwgYW5kIEFsZ2VicmEgYW55dGltZSB1c2luZyB0aGUgdG9wIGdvbGRlbiB0YWJzLicsXG4gICAgICAnPHN0cm9uZz5NYXN0ZXIgWmF5ZCAoSW50cm8gMy8zKTo8L3N0cm9uZz4gRXZlcnkgc3RhdGlvbiBtaXJyb3JzIHJlYWwgc2NpZW5jZSAmYW1wOyBtYXRoLiBDbGljayA8ZW0+R3VpZGU8L2VtPiBvciA8ZW0+R2xvc3Nhcnk8L2VtPiBhbnl0aW1lIGZvciBwbGFpbi1FbmdsaXNoIGV4cGxhbmF0aW9ucyEnLFxuICAgIF07XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSBNYXRoLm1heCgwLCBNYXRoLm1pbihzdGVwcy5sZW5ndGggLSAxLCBzdGVwSW5kZXgpKTtcbiAgICB0ZXh0RWwuaW5uZXJIVE1MID0gc3RlcHNbdGhpcy50dXRvcmlhbFN0ZXBdO1xuICAgIG5leHRCdG4udGV4dENvbnRlbnQgPSB0aGlzLnR1dG9yaWFsU3RlcCA9PT0gc3RlcHMubGVuZ3RoIC0gMSA/ICdHb3QgSXQnIDogJ05leHQgVGlwJztcbiAgICByaWJib24uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIGhpZGVNZW50b3JSaWJib24oKTogdm9pZCB7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21lbnRvci1yaWJib24nKT8uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHNob3dNb2RhbFdpdGhIaWRkZW5IdWQoc2hvd0ZuOiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgdGhpcy5odWRMYXllci5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICAgIHNob3dGbigpO1xuICB9XG5cbiAgcHJpdmF0ZSBwcmVwYXJlTWlzc2lvblN0YXRlKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLm1pc3Npb25JbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKE1JU1NJT05TLmxlbmd0aCAtIDEsIGluZGV4KSk7XG4gICAgY29uc3QgbSA9IE1JU1NJT05TW3RoaXMubWlzc2lvbkluZGV4XTtcbiAgICB0aGlzLnN1bmRvd25SZW1haW5pbmcgPSBtLnN1bmRvd25TZWNvbmRzO1xuICAgIHRoaXMuaXNOaWdodCA9IGZhbHNlO1xuICAgIHRoaXMubGFzdFRpY2tTZWNvbmQgPSAtMTtcbiAgICB0aGlzLmNvbXBsZXRlZFN0YXRpb25zID0geyBvcHRpY3M6IGZhbHNlLCBhc3Ryb2xhYmU6IGZhbHNlLCBhbGdlYnJhOiBmYWxzZSB9O1xuICAgIHRoaXMuYWN0aXZlU3RhdGlvbiA9ICdvcHRpY3MnO1xuXG4gICAgdGhpcy5vcHRpY3MucmVzZXQobS5vcHRpY3MpO1xuICAgIHRoaXMuYXN0cm9sYWJlLnJlc2V0KG0uYXN0cm9sYWJlKTtcbiAgICB0aGlzLmFsZ2VicmEucmVzZXQobS5hbGdlYnJhKTtcblxuICAgIGNvbnN0IGNpdHlFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY2l0eScpO1xuICAgIGNvbnN0IHRpdGxlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW1pc3Npb24tbmFtZScpO1xuICAgIGNvbnN0IHNob3J0Q2l0eSA9IG0uY2l0eS5zcGxpdCgnXHUwMEI3JylbMF0udHJpbSgpLnRvVXBwZXJDYXNlKCk7XG4gICAgaWYgKGNpdHlFbCkgY2l0eUVsLnRleHRDb250ZW50ID0gYCR7c2hvcnRDaXR5fSBcdTAwQjcgTUlTU0lPTiAke20uaWR9IE9GICR7TUlTU0lPTlMubGVuZ3RofWA7XG4gICAgaWYgKHRpdGxlRWwpIHRpdGxlRWwudGV4dENvbnRlbnQgPSBtLnRpdGxlO1xuXG4gICAgdGhpcy51cGRhdGVTdGF0aW9uVGFicygpO1xuICAgIHRoaXMucmVidWlsZFN0YXRpb25Db250cm9scygpO1xuICAgIHRoaXMudXBkYXRlU3VuZG93bkh1ZCgpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TWlzc2lvbihpbmRleCA9IDAsIHNob3dJbnRyb1JpYmJvbiA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMucHJlcGFyZU1pc3Npb25TdGF0ZShpbmRleCk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5vdmVybGF5cy5oaWRlKCk7XG4gICAgdGhpcy5odWRMYXllci5zdHlsZS5kaXNwbGF5ID0gJ2ZsZXgnO1xuICAgIGlmIChzaG93SW50cm9SaWJib24pIHtcbiAgICAgIHRoaXMuc2hvd01lbnRvclJpYmJvbigwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5oaWRlTWVudG9yUmliYm9uKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNlbGVjdFN0YXRpb24oc3RhdGlvbjogU3RhdGlvbklkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYWN0aXZlU3RhdGlvbiA9PT0gc3RhdGlvbikgcmV0dXJuO1xuICAgIHRoaXMuYWN0aXZlU3RhdGlvbiA9IHN0YXRpb247XG4gICAgdGhpcy5hdWRpby5wbGF5KCdwYXJjaG1lbnRfZmxpcCcpO1xuICAgIHRoaXMuaGlkZU1lbnRvclJpYmJvbigpO1xuICAgIHRoaXMudXBkYXRlU3RhdGlvblRhYnMoKTtcbiAgICB0aGlzLnJlYnVpbGRTdGF0aW9uQ29udHJvbHMoKTtcbiAgICB0aGlzLm1heWJlU2hvd0NvbmNlcHQoc3RhdGlvbik7XG4gIH1cblxuICBwcml2YXRlIG1heWJlU2hvd0NvbmNlcHQoY29uY2VwdElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zYXZlRGF0YS5zZWVuQ29uY2VwdHMuaW5jbHVkZXMoY29uY2VwdElkKSkgcmV0dXJuO1xuICAgIHRoaXMuc2F2ZURhdGEuc2VlbkNvbmNlcHRzLnB1c2goY29uY2VwdElkKTtcbiAgICB2b2lkIHNhdmVTdGF0ZSgnYXRsYXNfc2F2ZV92MScsIHRoaXMuc2F2ZURhdGEpO1xuICAgIHRoaXMuc2hvd01vZGFsV2l0aEhpZGRlbkh1ZCgoKSA9PiB0aGlzLm92ZXJsYXlzLnNob3dDb25jZXB0KGNvbmNlcHRJZCkpO1xuICB9XG5cbiAgcHVibGljIGRpc21pc3NNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2JyYXNzX2NsaWNrJywgeyB2b2x1bWU6IDAuNSB9KTtcbiAgICB0aGlzLm92ZXJsYXlzLmhpZGUoKTtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5odWRMYXllci5zdHlsZS5kaXNwbGF5ID0gJ2ZsZXgnO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVTdGF0aW9uKHN0YXRpb246IFN0YXRpb25JZCwgYm9udXM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmNvbXBsZXRlZFN0YXRpb25zW3N0YXRpb25dKSByZXR1cm47XG4gICAgdGhpcy5jb21wbGV0ZWRTdGF0aW9uc1tzdGF0aW9uXSA9IHRydWU7XG4gICAgdGhpcy5zY29yZSArPSBib251cztcbiAgICB0aGlzLnVwZGF0ZVN0YXRpb25UYWJzKCk7XG4gICAgdGhpcy5yZWJ1aWxkU3RhdGlvbkNvbnRyb2xzKCk7XG5cbiAgICBjb25zdCBhbGxEb25lID1cbiAgICAgIHRoaXMuY29tcGxldGVkU3RhdGlvbnMub3B0aWNzICYmIHRoaXMuY29tcGxldGVkU3RhdGlvbnMuYXN0cm9sYWJlICYmIHRoaXMuY29tcGxldGVkU3RhdGlvbnMuYWxnZWJyYTtcblxuICAgIGlmIChhbGxEb25lKSB7XG4gICAgICBjb25zdCB0aW1lQm9udXMgPSBNYXRoLnJvdW5kKHRoaXMuc3VuZG93blJlbWFpbmluZyAqIDIpO1xuICAgICAgdGhpcy5zY29yZSArPSB0aW1lQm9udXM7XG4gICAgICBpZiAoIXRoaXMuc2F2ZURhdGEuY29tcGxldGVkTWlzc2lvbnMuaW5jbHVkZXMoTUlTU0lPTlNbdGhpcy5taXNzaW9uSW5kZXhdLmlkKSkge1xuICAgICAgICB0aGlzLnNhdmVEYXRhLmNvbXBsZXRlZE1pc3Npb25zLnB1c2goTUlTU0lPTlNbdGhpcy5taXNzaW9uSW5kZXhdLmlkKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgICAgdm9pZCBzYXZlU3RhdGUoJ2F0bGFzX3NhdmVfdjEnLCB0aGlzLnNhdmVEYXRhKTtcblxuICAgICAgdGhpcy5zY3JlZW4gPSAnbWlzc2lvbl9jb21wbGV0ZSc7XG4gICAgICBjb25zdCBpc0dyYW5kID0gdGhpcy5taXNzaW9uSW5kZXggPT09IE1JU1NJT05TLmxlbmd0aCAtIDE7XG4gICAgICB0aGlzLnNob3dNb2RhbFdpdGhIaWRkZW5IdWQoKCkgPT5cbiAgICAgICAgdGhpcy5vdmVybGF5cy5zaG93TWlzc2lvbkNvbXBsZXRlKFxuICAgICAgICAgIE1JU1NJT05TW3RoaXMubWlzc2lvbkluZGV4XSxcbiAgICAgICAgICB0aGlzLm1pc3Npb25JbmRleCxcbiAgICAgICAgICB0aGlzLnNjb3JlLFxuICAgICAgICAgIHRoaXMuc3VuZG93blJlbWFpbmluZyxcbiAgICAgICAgICBpc0dyYW5kLFxuICAgICAgICApLFxuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgbmV4dFN0YXRpb246IFN0YXRpb25JZCA9ICF0aGlzLmNvbXBsZXRlZFN0YXRpb25zLm9wdGljc1xuICAgICAgICA/ICdvcHRpY3MnXG4gICAgICAgIDogIXRoaXMuY29tcGxldGVkU3RhdGlvbnMuYXN0cm9sYWJlXG4gICAgICAgID8gJ2FzdHJvbGFiZSdcbiAgICAgICAgOiAnYWxnZWJyYSc7XG4gICAgICBjb25zdCBsYWJlbCA9IG5leHRTdGF0aW9uID09PSAnYXN0cm9sYWJlJyA/ICdCcmFzcyBBc3Ryb2xhYmUnIDogbmV4dFN0YXRpb24gPT09ICdhbGdlYnJhJyA/ICdHZW9tZXRyaWMgQWxnZWJyYScgOiAnT3B0aWNzJztcbiAgICAgIHRoaXMub3ZlcmxheXMuc2hvd1RvYXN0KGBTdGF0aW9uIHNlYWxlZCEgKCske2JvbnVzfSBwdHMpIEhlYWQgdG8gJHtsYWJlbH0gbmV4dC5gKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVN0YXRpb25UYWJzKCk6IHZvaWQge1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuc3RhdGlvbi10YWInKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGNvbnN0IHN0ID0gYnRuLmRhdGFzZXQuc3RhdGlvbiBhcyBTdGF0aW9uSWQ7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc3QgPT09IHRoaXMuYWN0aXZlU3RhdGlvbik7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnZG9uZScsIEJvb2xlYW4odGhpcy5jb21wbGV0ZWRTdGF0aW9uc1tzdF0pKTtcbiAgICAgIGNvbnN0IGJhZGdlID0gYnRuLnF1ZXJ5U2VsZWN0b3IoJy50YWItYmFkZ2UnKTtcbiAgICAgIGlmIChiYWRnZSkge1xuICAgICAgICBiYWRnZS50ZXh0Q29udGVudCA9IHRoaXMuY29tcGxldGVkU3RhdGlvbnNbc3RdID8gJ1x1MjcxMycgOiBzdCA9PT0gJ29wdGljcycgPyAnMScgOiBzdCA9PT0gJ2FzdHJvbGFiZScgPyAnMicgOiAnMyc7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRTdGF0aW9uQ29udHJvbHMoKTogdm9pZCB7XG4gICAgY29uc3QgbSA9IE1JU1NJT05TW3RoaXMubWlzc2lvbkluZGV4XTtcbiAgICB0aGlzLmNvbnRyb2xzQmFyLmlubmVySFRNTCA9ICcnO1xuXG4gICAgaWYgKHRoaXMuYWN0aXZlU3RhdGlvbiA9PT0gJ29wdGljcycpIHtcbiAgICAgIGNvbnN0IHN0ID0gdGhpcy5vcHRpY3Muc3RhdGU7XG4gICAgICB0aGlzLm9iamVjdGl2ZUJhbm5lci5pbm5lckhUTUwgPSBgPHN0cm9uZz5PcHRpY3MgR29hbDo8L3N0cm9uZz4gJHttLm9wdGljcy5wcm9tcHR9YDtcblxuICAgICAgdGhpcy5jb250cm9sc0Jhci5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJhY3Rpb24tYnRuIHNlY29uZGFyeSAke3N0Lmh5cG90aGVzaXMgPT09ICdleWViZWFtJyA/ICdhY3RpdmUtY2hvaWNlJyA6ICcnfVwiIGlkPVwiYnRuLWh5cC1leWVcIiB0eXBlPVwiYnV0dG9uXCI+VGVzdDogRXllLUJlYW08L2J1dHRvbj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImFjdGlvbi1idG4gc2Vjb25kYXJ5ICR7c3QuaHlwb3RoZXNpcyA9PT0gJ3N0cmFpZ2h0X2xpZ2h0JyA/ICdhY3RpdmUtY2hvaWNlJyA6ICcnfVwiIGlkPVwiYnRuLWh5cC1saWdodFwiIHR5cGU9XCJidXR0b25cIj5UZXN0OiBMaWdodCBFbnRlcnM8L2J1dHRvbj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImN0cmwtZ3JvdXBcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImN0cmwtbGFiZWxcIj5JcmlzPC9zcGFuPlxuICAgICAgICAgIDxpbnB1dCBjbGFzcz1cImN0cmwtc2xpZGVyXCIgaWQ9XCJzbC1hcGVydHVyZVwiIHR5cGU9XCJyYW5nZVwiIG1pbj1cIjEyXCIgbWF4PVwiOTVcIiB2YWx1ZT1cIiR7TWF0aC5yb3VuZChzdC5hcGVydHVyZSAqIDEwMCl9XCIgLz5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImN0cmwtdmFsXCIgaWQ9XCJ2YWwtYXBlcnR1cmVcIj4ke01hdGgucm91bmQoc3QuYXBlcnR1cmUgKiAxMDApfSU8L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiY3RybC1ncm91cFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY3RybC1sYWJlbFwiPlNjcmVlbjwvc3Bhbj5cbiAgICAgICAgICA8aW5wdXQgY2xhc3M9XCJjdHJsLXNsaWRlclwiIGlkPVwic2wtc2NyZWVuXCIgdHlwZT1cInJhbmdlXCIgbWluPVwiMjVcIiBtYXg9XCI5NVwiIHZhbHVlPVwiJHtNYXRoLnJvdW5kKHN0LnNjcmVlbkRpc3QgKiAxMDApfVwiIC8+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJjdHJsLXZhbFwiIGlkPVwidmFsLXNjcmVlblwiPiR7TWF0aC5yb3VuZChzdC5zY3JlZW5EaXN0ICogMTAwKX0lPC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImFjdGlvbi1idG5cIiBpZD1cImJ0bi1yZWNvcmQtb3B0aWNzXCIgdHlwZT1cImJ1dHRvblwiPiR7c3QuY29tcGxldGVkID8gJ1Byb29mIFJlY29yZGVkIFx1MjcxMycgOiAnUmVjb3JkIFByb29mJ308L2J1dHRvbj5cbiAgICAgIGA7XG5cbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taHlwLWV5ZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5vcHRpY3Muc2V0SHlwb3RoZXNpcygnZXllYmVhbScpO1xuICAgICAgICB0aGlzLnJlYnVpbGRTdGF0aW9uQ29udHJvbHMoKTtcbiAgICAgIH0pO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1oeXAtbGlnaHQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMub3B0aWNzLnNldEh5cG90aGVzaXMoJ3N0cmFpZ2h0X2xpZ2h0Jyk7XG4gICAgICAgIHRoaXMucmVidWlsZFN0YXRpb25Db250cm9scygpO1xuICAgICAgfSk7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2wtYXBlcnR1cmUnKT8uYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoZSkgPT4ge1xuICAgICAgICBjb25zdCB2ID0gTnVtYmVyKChlLnRhcmdldCBhcyBIVE1MSW5wdXRFbGVtZW50KS52YWx1ZSkgLyAxMDA7XG4gICAgICAgIHRoaXMub3B0aWNzLnNldEFwZXJ0dXJlKHYpO1xuICAgICAgICB0aGlzLnN5bmNMaXZlUmVhZG91dHMoKTtcbiAgICAgIH0pO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsLXNjcmVlbicpPy5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsIChlKSA9PiB7XG4gICAgICAgIGNvbnN0IHYgPSBOdW1iZXIoKGUudGFyZ2V0IGFzIEhUTUxJbnB1dEVsZW1lbnQpLnZhbHVlKSAvIDEwMDtcbiAgICAgICAgdGhpcy5vcHRpY3Muc2V0U2NyZWVuRGlzdCh2KTtcbiAgICAgICAgdGhpcy5zeW5jTGl2ZVJlYWRvdXRzKCk7XG4gICAgICB9KTtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVjb3JkLW9wdGljcycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5vcHRpY3MudHJ5UmVjb3JkUHJvb2YoKTtcbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAodGhpcy5hY3RpdmVTdGF0aW9uID09PSAnYXN0cm9sYWJlJykge1xuICAgICAgY29uc3Qgc3QgPSB0aGlzLmFzdHJvbGFiZS5zdGF0ZTtcbiAgICAgIGlmIChzdC5waGFzZSA9PT0gJ2NhbGlicmF0ZScpIHtcbiAgICAgICAgdGhpcy5vYmplY3RpdmVCYW5uZXIuaW5uZXJIVE1MID0gYDxzdHJvbmc+QXN0cm9sYWJlIEdvYWw6PC9zdHJvbmc+ICR7bS5hc3Ryb2xhYmUucHJvbXB0fWA7XG4gICAgICAgIHRoaXMuY29udHJvbHNCYXIuaW5uZXJIVE1MID0gYFxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJhY3Rpb24tYnRuIHNlY29uZGFyeSAke3N0LmFjdGl2ZURpYWwgPT09ICdhbGlkYWRlJyA/ICdhY3RpdmUtY2hvaWNlJyA6ICcnfVwiIGlkPVwiYnRuLWRpYWwtYWxpXCIgdHlwZT1cImJ1dHRvblwiPkFsaWRhZGUgKCR7bS5hc3Ryb2xhYmUudGFyZ2V0QWx0aXR1ZGVEZWd9XHUwMEIwKTwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJhY3Rpb24tYnRuIHNlY29uZGFyeSAke3N0LmFjdGl2ZURpYWwgPT09ICdyZXRlJyA/ICdhY3RpdmUtY2hvaWNlJyA6ICcnfVwiIGlkPVwiYnRuLWRpYWwtcmV0ZVwiIHR5cGU9XCJidXR0b25cIj5SZXRlICgke20uYXN0cm9sYWJlLnRhcmdldFJldGVEZWd9XHUwMEIwKTwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJhY3Rpb24tYnRuIHNlY29uZGFyeVwiIGlkPVwiYnRuLW51ZGdlLW01XCIgdHlwZT1cImJ1dHRvblwiPi01XHUwMEIwPC9idXR0b24+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImFjdGlvbi1idG4gc2Vjb25kYXJ5XCIgaWQ9XCJidG4tbnVkZ2UtbTFcIiB0eXBlPVwiYnV0dG9uXCI+LTFcdTAwQjA8L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYWN0aW9uLWJ0biBzZWNvbmRhcnlcIiBpZD1cImJ0bi1udWRnZS1wMVwiIHR5cGU9XCJidXR0b25cIj4rMVx1MDBCMDwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJhY3Rpb24tYnRuIHNlY29uZGFyeVwiIGlkPVwiYnRuLW51ZGdlLXA1XCIgdHlwZT1cImJ1dHRvblwiPis1XHUwMEIwPC9idXR0b24+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImFjdGlvbi1idG5cIiBpZD1cImJ0bi1sb2NrLWFzdHJvXCIgdHlwZT1cImJ1dHRvblwiPkxvY2sgQ2FsaWJyYXRpb248L2J1dHRvbj5cbiAgICAgICAgYDtcblxuICAgICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWRpYWwtYWxpJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuYXN0cm9sYWJlLnNldEFjdGl2ZURpYWwoJ2FsaWRhZGUnKTtcbiAgICAgICAgICB0aGlzLnJlYnVpbGRTdGF0aW9uQ29udHJvbHMoKTtcbiAgICAgICAgfSk7XG4gICAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZGlhbC1yZXRlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuYXN0cm9sYWJlLnNldEFjdGl2ZURpYWwoJ3JldGUnKTtcbiAgICAgICAgICB0aGlzLnJlYnVpbGRTdGF0aW9uQ29udHJvbHMoKTtcbiAgICAgICAgfSk7XG4gICAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbnVkZ2UtbTUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFzdHJvbGFiZS5udWRnZURpYWwoLTUpKTtcbiAgICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1udWRnZS1tMScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYXN0cm9sYWJlLm51ZGdlRGlhbCgtMSkpO1xuICAgICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW51ZGdlLXAxJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hc3Ryb2xhYmUubnVkZ2VEaWFsKDEpKTtcbiAgICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1udWRnZS1wNScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYXN0cm9sYWJlLm51ZGdlRGlhbCg1KSk7XG4gICAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbG9jay1hc3RybycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICB0aGlzLmFzdHJvbGFiZS50cnlMb2NrQ2FsaWJyYXRpb24odGhpcy5pc05pZ2h0KTtcbiAgICAgICAgfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBuZXh0U3RhciA9IG0uYXN0cm9sYWJlLnN0YXJzW3N0LmxvY2tlZFN0YXJzXTtcbiAgICAgICAgdGhpcy5vYmplY3RpdmVCYW5uZXIuaW5uZXJIVE1MID0gc3QuY29tcGxldGVkXG4gICAgICAgICAgPyBgPHN0cm9uZz5TdGFybGlnaHQgQ29tcGxldGU6PC9zdHJvbmc+ICR7bS5hc3Ryb2xhYmUuY29uc3RlbGxhdGlvbk5hbWV9IGNlbGVzdGlhbCBjb29yZGluYXRlcyBsb2NrZWQhYFxuICAgICAgICAgIDogYDxzdHJvbmc+U3RhcmxpZ2h0IEdvYWw6PC9zdHJvbmc+IFRhcCA8c3Ryb25nPiR7bmV4dFN0YXI/Lm5hbWV9PC9zdHJvbmc+ICgke25leHRTdGFyPy5jb25zdGVsbGF0aW9ufSkgb24gdGhlIGNvYmFsdCBza3kgZG9tZS5gO1xuICAgICAgICB0aGlzLmNvbnRyb2xzQmFyLmlubmVySFRNTCA9IHN0LmNvbXBsZXRlZFxuICAgICAgICAgID8gYDxidXR0b24gY2xhc3M9XCJhY3Rpb24tYnRuXCIgaWQ9XCJidG4tZ28tYWxnZWJyYVwiIHR5cGU9XCJidXR0b25cIj5OZXh0OiBBbGdlYnJhIEJlbmNoIFx1MjE5MjwvYnV0dG9uPmBcbiAgICAgICAgICA6IGA8YnV0dG9uIGNsYXNzPVwiYWN0aW9uLWJ0blwiIGlkPVwiYnRuLXNpZ2h0LXN0YXJcIiB0eXBlPVwiYnV0dG9uXCI+U2lnaHQgJHtuZXh0U3Rhcj8ubmFtZX08L2J1dHRvbj5gO1xuXG4gICAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2lnaHQtc3RhcicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICB0aGlzLmFzdHJvbGFiZS5sb2NrTmV4dFN0YXIoKTtcbiAgICAgICAgICB0aGlzLnJlYnVpbGRTdGF0aW9uQ29udHJvbHMoKTtcbiAgICAgICAgfSk7XG4gICAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ28tYWxnZWJyYScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICB0aGlzLnNlbGVjdFN0YXRpb24oJ2FsZ2VicmEnKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLmFjdGl2ZVN0YXRpb24gPT09ICdhbGdlYnJhJykge1xuICAgICAgY29uc3Qgc3QgPSB0aGlzLmFsZ2VicmEuc3RhdGU7XG4gICAgICBjb25zdCBoYWxmQiA9IG0uYWxnZWJyYS5iIC8gMjtcbiAgICAgIHRoaXMub2JqZWN0aXZlQmFubmVyLmlubmVySFRNTCA9IGA8c3Ryb25nPkFsZ2VicmEgR29hbDo8L3N0cm9uZz4gJHttLmFsZ2VicmEucHJvbXB0fWA7XG5cbiAgICAgIGlmIChzdC5zdGFnZSA9PT0gJ3BsYWNlX3RpbGVzJykge1xuICAgICAgICB0aGlzLmNvbnRyb2xzQmFyLmlubmVySFRNTCA9IGBcbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYWN0aW9uLWJ0biBzZWNvbmRhcnlcIiBpZD1cImJ0bi1wbGFjZS14MlwiIHR5cGU9XCJidXR0b25cIiAke3N0LnBsYWNlZFgyID8gJ2Rpc2FibGVkJyA6ICcnfT4ke3N0LnBsYWNlZFgyID8gJ3hcdTAwQjIgXHUyNzEzJyA6ICdQbGFjZSB4XHUwMEIyJ308L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYWN0aW9uLWJ0biBzZWNvbmRhcnlcIiBpZD1cImJ0bi1wbGFjZS1yMVwiIHR5cGU9XCJidXR0b25cIiAke3N0LnBsYWNlZFJpZ2h0UmVjdCA/ICdkaXNhYmxlZCcgOiAnJ30+JHtzdC5wbGFjZWRSaWdodFJlY3QgPyBgJHtoYWxmQn14IFJpZ2h0IFx1MjcxM2AgOiBgUGxhY2UgJHtoYWxmQn14IChSaWdodClgfTwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJhY3Rpb24tYnRuIHNlY29uZGFyeVwiIGlkPVwiYnRuLXBsYWNlLXIyXCIgdHlwZT1cImJ1dHRvblwiICR7c3QucGxhY2VkQm90dG9tUmVjdCA/ICdkaXNhYmxlZCcgOiAnJ30+JHtzdC5wbGFjZWRCb3R0b21SZWN0ID8gYCR7aGFsZkJ9eCBCb3R0b20gXHUyNzEzYCA6IGBQbGFjZSAke2hhbGZCfXggKEJvdHRvbSlgfTwvYnV0dG9uPlxuICAgICAgICBgO1xuICAgICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBsYWNlLXgyJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuYWxnZWJyYS5wbGFjZVRpbGUoJ3gyJyk7XG4gICAgICAgICAgdGhpcy5yZWJ1aWxkU3RhdGlvbkNvbnRyb2xzKCk7XG4gICAgICAgIH0pO1xuICAgICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBsYWNlLXIxJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuYWxnZWJyYS5wbGFjZVRpbGUoJ3JlY3QxJyk7XG4gICAgICAgICAgdGhpcy5yZWJ1aWxkU3RhdGlvbkNvbnRyb2xzKCk7XG4gICAgICAgIH0pO1xuICAgICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBsYWNlLXIyJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuYWxnZWJyYS5wbGFjZVRpbGUoJ3JlY3QyJyk7XG4gICAgICAgICAgdGhpcy5yZWJ1aWxkU3RhdGlvbkNvbnRyb2xzKCk7XG4gICAgICAgIH0pO1xuICAgICAgfSBlbHNlIGlmIChzdC5zdGFnZSA9PT0gJ2Nob29zZV9jb3JuZXInKSB7XG4gICAgICAgIHRoaXMuY29udHJvbHNCYXIuaW5uZXJIVE1MID0gYFxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY3RybC1sYWJlbFwiPkFkZCBjb3JuZXIgKCR7aGFsZkJ9XHUwMEQ3JHtoYWxmQn0pOjwvc3Bhbj5cbiAgICAgICAgICAke20uYWxnZWJyYS5jb3JuZXJDaG9pY2VzXG4gICAgICAgICAgICAubWFwKCh2KSA9PiBgPGJ1dHRvbiBjbGFzcz1cImFjdGlvbi1idG5cIiBkYXRhLWNvcm5lcj1cIiR7dn1cIiB0eXBlPVwiYnV0dG9uXCI+KyR7dn08L2J1dHRvbj5gKVxuICAgICAgICAgICAgLmpvaW4oJycpfVxuICAgICAgICBgO1xuICAgICAgICB0aGlzLmNvbnRyb2xzQmFyLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1jb3JuZXJdJykuZm9yRWFjaCgoYikgPT4ge1xuICAgICAgICAgIGIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFsZ2VicmEucGlja0Nvcm5lcihOdW1iZXIoYi5kYXRhc2V0LmNvcm5lcikpKTtcbiAgICAgICAgfSk7XG4gICAgICB9IGVsc2UgaWYgKHN0LnN0YWdlID09PSAnc29sdmVfeCcpIHtcbiAgICAgICAgY29uc3QgdG90YWwgPSBtLmFsZ2VicmEuYyArIGhhbGZCICogaGFsZkI7XG4gICAgICAgIHRoaXMuY29udHJvbHNCYXIuaW5uZXJIVE1MID0gYFxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY3RybC1sYWJlbFwiPih4KyR7aGFsZkJ9KVx1MDBCMiA9ICR7dG90YWx9IFx1MjFEMiB4ID08L3NwYW4+XG4gICAgICAgICAgJHttLmFsZ2VicmEucm9vdENob2ljZXNcbiAgICAgICAgICAgIC5tYXAoKHYpID0+IGA8YnV0dG9uIGNsYXNzPVwiYWN0aW9uLWJ0blwiIGRhdGEtcm9vdD1cIiR7dn1cIiB0eXBlPVwiYnV0dG9uXCI+eCA9ICR7dn0gbW08L2J1dHRvbj5gKVxuICAgICAgICAgICAgLmpvaW4oJycpfVxuICAgICAgICBgO1xuICAgICAgICB0aGlzLmNvbnRyb2xzQmFyLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1yb290XScpLmZvckVhY2goKGIpID0+IHtcbiAgICAgICAgICBiLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hbGdlYnJhLnBpY2tSb290KE51bWJlcihiLmRhdGFzZXQucm9vdCkpKTtcbiAgICAgICAgfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNvbnRyb2xzQmFyLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cImN0cmwtbGFiZWxcIiBzdHlsZT1cImNvbG9yOiM2OUUyQTg7XCI+U2NhbGUgRW5ncmF2ZWQ6IHggPSAke20uYWxnZWJyYS5zb2x1dGlvblh9IG1tIFx1MjcxMzwvc3Bhbj5gO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3luY0xpdmVSZWFkb3V0cygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hY3RpdmVTdGF0aW9uID09PSAnb3B0aWNzJykge1xuICAgICAgY29uc3Qgc2xBcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbC1hcGVydHVyZScpIGFzIEhUTUxJbnB1dEVsZW1lbnQgfCBudWxsO1xuICAgICAgY29uc3QgdmFsQXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWFwZXJ0dXJlJyk7XG4gICAgICBjb25zdCBzbFNjID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsLXNjcmVlbicpIGFzIEhUTUxJbnB1dEVsZW1lbnQgfCBudWxsO1xuICAgICAgY29uc3QgdmFsU2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXNjcmVlbicpO1xuICAgICAgaWYgKHNsQXApIHNsQXAudmFsdWUgPSBTdHJpbmcoTWF0aC5yb3VuZCh0aGlzLm9wdGljcy5zdGF0ZS5hcGVydHVyZSAqIDEwMCkpO1xuICAgICAgaWYgKHZhbEFwKSB2YWxBcC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQodGhpcy5vcHRpY3Muc3RhdGUuYXBlcnR1cmUgKiAxMDApfSVgO1xuICAgICAgaWYgKHNsU2MpIHNsU2MudmFsdWUgPSBTdHJpbmcoTWF0aC5yb3VuZCh0aGlzLm9wdGljcy5zdGF0ZS5zY3JlZW5EaXN0ICogMTAwKSk7XG4gICAgICBpZiAodmFsU2MpIHZhbFNjLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZCh0aGlzLm9wdGljcy5zdGF0ZS5zY3JlZW5EaXN0ICogMTAwKX0lYDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVN1bmRvd25IdWQoKTogdm9pZCB7XG4gICAgY29uc3QgbSA9IE1JU1NJT05TW3RoaXMubWlzc2lvbkluZGV4XTtcbiAgICBjb25zdCByYXRpbyA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHRoaXMuc3VuZG93blJlbWFpbmluZyAvIG0uc3VuZG93blNlY29uZHMpKTtcbiAgICBjb25zdCBmaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bmRvd24tZmlsbCcpO1xuICAgIGNvbnN0IHRpbWVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW5kb3duLXRpbWUnKTtcbiAgICBjb25zdCBsYWJlbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bmRvd24tbGFiZWwnKTtcbiAgICBjb25zdCBzdW5JY29uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bi1pY29uJyk7XG5cbiAgICBpZiAoZmlsbCkgZmlsbC5zdHlsZS53aWR0aCA9IGAkeyhyYXRpbyAqIDEwMCkudG9GaXhlZCgxKX0lYDtcbiAgICBpZiAoc3VuSWNvbikgc3VuSWNvbi5jbGFzc0xpc3QudG9nZ2xlKCduaWdodCcsIHRoaXMuaXNOaWdodCk7XG4gICAgaWYgKGxhYmVsRWwpIGxhYmVsRWwudGV4dENvbnRlbnQgPSB0aGlzLmlzTmlnaHQgPyAnU1RBUkxJR0hUJyA6ICdTVU5ET1dOJztcbiAgICBpZiAodGltZUVsKSB7XG4gICAgICBpZiAodGhpcy5pc05pZ2h0KSB7XG4gICAgICAgIHRpbWVFbC50ZXh0Q29udGVudCA9ICdEVVNLJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IG1pbnMgPSBNYXRoLmZsb29yKHRoaXMuc3VuZG93blJlbWFpbmluZyAvIDYwKTtcbiAgICAgICAgY29uc3Qgc2VjcyA9IE1hdGguZmxvb3IodGhpcy5zdW5kb3duUmVtYWluaW5nICUgNjApO1xuICAgICAgICB0aW1lRWwudGV4dENvbnRlbnQgPSBgJHttaW5zLnRvU3RyaW5nKCkucGFkU3RhcnQoMiwgJzAnKX06JHtzZWNzLnRvU3RyaW5nKCkucGFkU3RhcnQoMiwgJzAnKX1gO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQobm93OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAobm93IC0gdGhpcy5sYXN0R2FtZXBhZFBvbGwgPCAxMjApIHJldHVybjtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBpZiAoIXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBncCA9IHBhZHNbMF07XG4gICAgaWYgKCFncCB8fCB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMub3ZlcmxheXMuaXNPcGVuKCkpIHJldHVybjtcblxuICAgIGNvbnN0IGF4ID0gZ3AuYXhlc1swXSA/PyAwO1xuICAgIGNvbnN0IGF5ID0gZ3AuYXhlc1sxXSA/PyAwO1xuICAgIGlmIChNYXRoLmFicyhheCkgPiAwLjQ1IHx8IE1hdGguYWJzKGF5KSA+IDAuNDUpIHtcbiAgICAgIHRoaXMubGFzdEdhbWVwYWRQb2xsID0gbm93O1xuICAgICAgaWYgKHRoaXMuYWN0aXZlU3RhdGlvbiA9PT0gJ29wdGljcycpIHtcbiAgICAgICAgaWYgKE1hdGguYWJzKGF4KSA+IDAuNDUpIHRoaXMub3B0aWNzLnNldEFwZXJ0dXJlKHRoaXMub3B0aWNzLnN0YXRlLmFwZXJ0dXJlICsgTWF0aC5zaWduKGF4KSAqIDAuMDMpO1xuICAgICAgICBpZiAoTWF0aC5hYnMoYXkpID4gMC40NSkgdGhpcy5vcHRpY3Muc2V0TGFtcFkodGhpcy5vcHRpY3Muc3RhdGUubGFtcFkgKyBNYXRoLnNpZ24oYXkpICogMC4wNSk7XG4gICAgICAgIHRoaXMuc3luY0xpdmVSZWFkb3V0cygpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLmFjdGl2ZVN0YXRpb24gPT09ICdhc3Ryb2xhYmUnKSB7XG4gICAgICAgIGlmIChNYXRoLmFicyhheCkgPiAwLjQ1KSB0aGlzLmFzdHJvbGFiZS5udWRnZURpYWwoTWF0aC5zaWduKGF4KSAqIDIpO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoZ3AuYnV0dG9uc1swXT8ucHJlc3NlZCkge1xuICAgICAgdGhpcy5sYXN0R2FtZXBhZFBvbGwgPSBub3cgKyAxODA7XG4gICAgICBpZiAodGhpcy5hY3RpdmVTdGF0aW9uID09PSAnb3B0aWNzJykgdGhpcy5vcHRpY3MudHJ5UmVjb3JkUHJvb2YoKTtcbiAgICAgIGVsc2UgaWYgKHRoaXMuYWN0aXZlU3RhdGlvbiA9PT0gJ2FzdHJvbGFiZScpIHtcbiAgICAgICAgaWYgKHRoaXMuYXN0cm9sYWJlLnN0YXRlLnBoYXNlID09PSAnY2FsaWJyYXRlJykgdGhpcy5hc3Ryb2xhYmUudHJ5TG9ja0NhbGlicmF0aW9uKHRoaXMuaXNOaWdodCk7XG4gICAgICAgIGVsc2UgdGhpcy5hc3Ryb2xhYmUubG9ja05leHRTdGFyKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuYWN0aXZlU3RhdGlvbiA9PT0gJ2FsZ2VicmEnKSB7XG4gICAgICAgIHRoaXMuYWxnZWJyYS5wbGFjZU5leHRUaWxlKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYW5pbVRpbWUgKz0gZHQ7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG5cbiAgICB0aGlzLnBvbGxHYW1lcGFkKHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLm92ZXJsYXlzLmlzT3BlbigpKSB7XG4gICAgICBpZiAoIXRoaXMuaXNOaWdodCAmJiB0aGlzLnN1bmRvd25SZW1haW5pbmcgPiAwKSB7XG4gICAgICAgIHRoaXMuc3VuZG93blJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHRoaXMuc3VuZG93blJlbWFpbmluZyAtIGR0KTtcbiAgICAgICAgY29uc3Qgc2VjSW50ID0gTWF0aC5jZWlsKHRoaXMuc3VuZG93blJlbWFpbmluZyk7XG4gICAgICAgIGlmIChzZWNJbnQgPD0gMTUgJiYgc2VjSW50ID4gMCAmJiBzZWNJbnQgIT09IHRoaXMubGFzdFRpY2tTZWNvbmQpIHtcbiAgICAgICAgICB0aGlzLmxhc3RUaWNrU2Vjb25kID0gc2VjSW50O1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgnc3VuZG93bl90aWNrJywgeyB2b2x1bWU6IDAuNDUgfSk7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHRoaXMuc3VuZG93blJlbWFpbmluZyA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5pc05pZ2h0ID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLmFzdHJvbGFiZS5zd2l0Y2hUb1N0YXJsaWdodEF0RHVzaygpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMudXBkYXRlU3VuZG93bkh1ZCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMub3B0aWNzLnVwZGF0ZShkdCk7XG4gICAgdGhpcy5hc3Ryb2xhYmUudXBkYXRlKGR0KTtcbiAgICB0aGlzLmFsZ2VicmEudXBkYXRlKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IHcgPSB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmhlaWdodDtcbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gMS4gRnVsbC1ibGVlZCBPYnNlcnZhdG9yeSBCYWNrZ3JvdW5kIChhc3BlY3QtY292ZXIpXG4gICAgaWYgKHRoaXMuYXNzZXRzLm9ic2VydmF0b3J5QmcpIHtcbiAgICAgIGNvbnN0IGltZyA9IHRoaXMuYXNzZXRzLm9ic2VydmF0b3J5Qmc7XG4gICAgICBjb25zdCBzY2FsZSA9IE1hdGgubWF4KHcgLyBpbWcud2lkdGgsIGggLyBpbWcuaGVpZ2h0KTtcbiAgICAgIGNvbnN0IGR3ID0gaW1nLndpZHRoICogc2NhbGU7XG4gICAgICBjb25zdCBkaCA9IGltZy5oZWlnaHQgKiBzY2FsZTtcbiAgICAgIGN0eC5kcmF3SW1hZ2UoaW1nLCAodyAtIGR3KSAqIDAuNSwgKGggLSBkaCkgKiAwLjUsIGR3LCBkaCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGJnID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIDAsIDAsIGgpO1xuICAgICAgYmcuYWRkQ29sb3JTdG9wKDAsICcjMDcxMzI2Jyk7XG4gICAgICBiZy5hZGRDb2xvclN0b3AoMSwgJyMxQTM0NUUnKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBiZztcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcbiAgICB9XG5cbiAgICAvLyAyLiBEeW5hbWljIER1c2stdG8tU3RhcmxpZ2h0IEF0bW9zcGhlcmljIFdhc2hcbiAgICBjb25zdCBtID0gTUlTU0lPTlNbdGhpcy5taXNzaW9uSW5kZXhdO1xuICAgIGNvbnN0IHN1bmRvd25SYXRpbyA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHRoaXMuc3VuZG93blJlbWFpbmluZyAvIG0uc3VuZG93blNlY29uZHMpKTtcbiAgICBjb25zdCBuaWdodFN0cmVuZ3RoID0gdGhpcy5zY3JlZW4gPT09ICd0aXRsZScgPyAwLjI1IDogMSAtIHN1bmRvd25SYXRpbztcbiAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoNiwgMTYsIDM4LCAkeygwLjIyICsgbmlnaHRTdHJlbmd0aCAqIDAuNDQpLnRvRml4ZWQoMil9KWA7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gU3VidGxlIHR3aW5rbGluZyBzdGFycyBvdmVyIHVwcGVyIHNreVxuICAgIHRoaXMudGl0bGVTdGFycy5mb3JFYWNoKChzKSA9PiB7XG4gICAgICBjb25zdCBhbHBoYSA9ICgwLjI1ICsgMC41NSAqIG5pZ2h0U3RyZW5ndGgpICogKDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAyLjIgKyBzLnApKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyNTUsIDI0NCwgMjEwLCAke2FscGhhLnRvRml4ZWQoMil9KWA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHMueCAqIHcsIHMueSAqIGgsIHMuciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9KTtcblxuICAgIC8vIDMuIFN1YnRsZSBPcm5hdGUgUm90YXRpbmcgSXNsYW1pYyBHZW9tZXRyaWMgU3RhciBSb3NlIGJlaGluZCBUaXRsZVxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5kcmF3R2VvbWV0cmljQ29tcGFzc1Jvc2UoY3R4LCB3ICogMC41LCBoICogMC41LCBNYXRoLm1pbih3LCBoKSAqIDAuNDIsIHRoaXMuYW5pbVRpbWUgKiAwLjA4KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyA0LiBBY3RpdmUgQmVuY2ggU3RhdGlvbiBDYW52YXNcbiAgICBpZiAodGhpcy5hY3RpdmVTdGF0aW9uID09PSAnb3B0aWNzJykge1xuICAgICAgdGhpcy5vcHRpY3MucmVuZGVyKGN0eCwgdywgaCwgdGhpcy5hc3NldHMpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5hY3RpdmVTdGF0aW9uID09PSAnYXN0cm9sYWJlJykge1xuICAgICAgdGhpcy5hc3Ryb2xhYmUucmVuZGVyKGN0eCwgdywgaCwgdGhpcy5hc3NldHMsIHN1bmRvd25SYXRpbyk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmFjdGl2ZVN0YXRpb24gPT09ICdhbGdlYnJhJykge1xuICAgICAgdGhpcy5hbGdlYnJhLnJlbmRlcihjdHgsIHcsIGgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0dlb21ldHJpY0NvbXBhc3NSb3NlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICByYWRpdXM6IG51bWJlcixcbiAgICByb3Q6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKGN4LCBjeSk7XG4gICAgY3R4LnJvdGF0ZShyb3QpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI0MywgMjEwLCAxMjIsIDAuMjIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuXG4gICAgLy8gSW50ZXJsb2NraW5nIDgtcG9pbnRlZCBSdWIgZWwgSGl6YiBzdGFyIG1vdGlmXG4gICAgZm9yIChsZXQgayA9IDA7IGsgPCAyOyBrKyspIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgucm90YXRlKChrICogTWF0aC5QSSkgLyA0KTtcbiAgICAgIGNvbnN0IHMgPSByYWRpdXMgKiAxLjE1O1xuICAgICAgY3R4LnN0cm9rZVJlY3QoLXMgKiAwLjUsIC1zICogMC41LCBzLCBzKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgMCwgcmFkaXVzICogMC44NSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAwLCByYWRpdXMgKiAwLjYyLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2VsZiA9IHRoaXM7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBnZXQgc3RhdGUoKSB7XG4gICAgICAgIGNvbnN0IHB4ID1cbiAgICAgICAgICBzZWxmLmFjdGl2ZVN0YXRpb24gPT09ICdvcHRpY3MnXG4gICAgICAgICAgICA/IE1hdGgucm91bmQoc2VsZi5vcHRpY3Muc3RhdGUuYXBlcnR1cmUgKiAxMDAwKVxuICAgICAgICAgICAgOiBzZWxmLmFjdGl2ZVN0YXRpb24gPT09ICdhc3Ryb2xhYmUnXG4gICAgICAgICAgICA/IE1hdGgucm91bmQoc2VsZi5hc3Ryb2xhYmUuc3RhdGUuYWxpZGFkZURlZyAqIDEwKVxuICAgICAgICAgICAgOiAoc2VsZi5hbGdlYnJhLnN0YXRlLnBsYWNlZFgyID8gMTAwIDogMCkgKyAoc2VsZi5hbGdlYnJhLnN0YXRlLnBsYWNlZFJpZ2h0UmVjdCA/IDEwMCA6IDApO1xuICAgICAgICBjb25zdCBweSA9XG4gICAgICAgICAgc2VsZi5hY3RpdmVTdGF0aW9uID09PSAnb3B0aWNzJ1xuICAgICAgICAgICAgPyBNYXRoLnJvdW5kKChzZWxmLm9wdGljcy5zdGF0ZS5sYW1wWSArIDEpICogNTAwKVxuICAgICAgICAgICAgOiBzZWxmLmFjdGl2ZVN0YXRpb24gPT09ICdhc3Ryb2xhYmUnXG4gICAgICAgICAgICA/IE1hdGgucm91bmQoc2VsZi5hc3Ryb2xhYmUuc3RhdGUucmV0ZURlZylcbiAgICAgICAgICAgIDogc2VsZi5hbGdlYnJhLnN0YXRlLnBsYWNlZEJvdHRvbVJlY3QgPyAxMDAgOiAwO1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIHNjcmVlbjogc2VsZi5zY3JlZW4sXG4gICAgICAgICAgbWlzc2lvbkluZGV4OiBzZWxmLm1pc3Npb25JbmRleCxcbiAgICAgICAgICBzdGF0aW9uOiBzZWxmLmFjdGl2ZVN0YXRpb24sXG4gICAgICAgICAgc2NvcmU6IHNlbGYuc2NvcmUsXG4gICAgICAgICAgbGl2ZXM6IDMsXG4gICAgICAgICAgc3VuZG93blJlbWFpbmluZzogTnVtYmVyKHNlbGYuc3VuZG93blJlbWFpbmluZy50b0ZpeGVkKDEpKSxcbiAgICAgICAgICBpc05pZ2h0OiBzZWxmLmlzTmlnaHQsXG4gICAgICAgICAgY29tcGxldGVkU3RhdGlvbnM6IHsgLi4uc2VsZi5jb21wbGV0ZWRTdGF0aW9ucyB9LFxuICAgICAgICAgIHBsYXllcjogeyB4OiBweCwgeTogcHkgfSxcbiAgICAgICAgfTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHNlbGYuc3RlcChkdCk7XG4gICAgICAgIH1cbiAgICAgICAgc2VsZi5yZW5kZXIoKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydE1pc3Npb24oaW5kZXggPSAwKSB7XG4gICAgICAgIHNlbGYuc3RhcnRNaXNzaW9uKGluZGV4KTtcbiAgICAgIH0sXG4gICAgICBzZWxlY3RTdGF0aW9uKHN0YXRpb246IFN0YXRpb25JZCkge1xuICAgICAgICBzZWxmLnNlbGVjdFN0YXRpb24oc3RhdGlvbik7XG4gICAgICB9LFxuICAgICAgZGlzbWlzc01vZGFsKCkge1xuICAgICAgICBzZWxmLmRpc21pc3NNb2RhbCgpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG5cbmNvbnN0IGFwcCA9IG5ldyBBdGxhc09mV2lzZG9tQXBwKCk7XG52b2lkIGFwcC5ib290KCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1YsbUJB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
