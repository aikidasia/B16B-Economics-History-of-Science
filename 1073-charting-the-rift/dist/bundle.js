(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-wp5AVS/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-wp5AVS/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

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

  // src/audio/soundManager.ts
  var SoundManager = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.72,
        muteStorageKey: "charting_the_rift_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/bgm_cartography.mp3",
        pen: "assets/audio/sfx_pen_scratch.wav",
        match: "assets/audio/sfx_match_chime.wav",
        objection: "assets/audio/sfx_objection_alert.wav",
        stamp: "assets/audio/sfx_stamp_clear.wav",
        sonar: "assets/audio/sfx_sonar_ping.wav",
        rift: "assets/audio/sfx_rift_reveal.wav",
        fanfare: "assets/audio/sfx_newspaper_fanfare.wav",
        click: "assets/audio/sfx_ui_click.wav"
      });
    }
    unlockAndStartBgm() {
      void this.audio.unlock().then(() => {
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
        }
      });
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      return this.audio.toggleMute();
    }
    playUiClick() {
      this.audio.playSfx("click", { volume: 0.55, jitter: 0.04 });
    }
    playPenScratch() {
      this.audio.playSfx("pen", { volume: 0.55, jitter: 0.08, minGapMs: 120 });
    }
    playMatchChime() {
      this.audio.playSfx("match", { volume: 0.75 });
    }
    playObjectionAlert() {
      this.audio.playSfx("objection", { volume: 0.68 });
    }
    playStampClear() {
      this.audio.playSfx("stamp", { volume: 0.78 });
    }
    playSonarPing(pitchBoost = 1) {
      this.audio.playSfx("sonar", { volume: 0.62, rate: pitchBoost, minGapMs: 70 });
    }
    playRiftReveal() {
      this.audio.playSfx("rift", { volume: 0.8 });
    }
    playNewspaperFanfare() {
      this.audio.playSfx("fanfare", { volume: 0.82 });
    }
  };

  // src/scenes/CartographyScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/scienceData.ts
  var TUTORIAL_STEPS = [
    {
      tag: "STEP 1 OF 3 \xB7 WELCOME",
      text: "Welcome to my drafting table! In 1912, Alfred Wegener noticed South America and Africa fit like puzzle pieces\u2014but geologists mocked him because he could not explain what moved them.",
      buttonLabel: "Next"
    },
    {
      tag: "STEP 2 OF 3 \xB7 MATCH CLUES",
      text: "First, let us rebuild Wegener's evidence. Drag each specimen medallion from South America to its matching site in Africa (or tap the source, then tap the target) to ink the connection.",
      buttonLabel: "Next"
    },
    {
      tag: "STEP 3 OF 3 \xB7 DATA & SONAR",
      text: "Watch for floating Skeptic Peer-Review Objections\u2014tap their crimson seal to stamp them with verified data! Once all clues link, we will trace ocean-floor sonar profiles to reveal the hidden Rift Valley.",
      buttonLabel: "Begin Charting"
    }
  ];
  var CLUE_DEFINITIONS = [
    {
      id: "mesosaurus",
      name: "Mesosaurus Fossil",
      shortLabel: "Mesosaurus",
      category: "fossil",
      iconFrame: 0,
      saAnchor: { nx: 0.16, ny: 0.12 },
      afAnchor: { nx: -0.04, ny: 0.16 },
      color: 3903141,
      fact: "Mesosaurus was a tiny freshwater reptile found only in southern Brazil and southern Africa\u2014it could never swim across a salty ocean!"
    },
    {
      id: "glossopteris",
      name: "Glossopteris Fern",
      shortLabel: "Glossopteris",
      category: "fossil",
      iconFrame: 1,
      saAnchor: { nx: 0.25, ny: -0.05 },
      afAnchor: { nx: -0.14, ny: -0.01 },
      color: 5020274,
      fact: "Glossopteris seed-ferns had heavy seeds that could not blow across an ocean\u2014proving these lands once grew side by side!"
    },
    {
      id: "glaciers",
      name: "Glacial Striations",
      shortLabel: "Ice Scratches",
      category: "geology",
      iconFrame: 2,
      saAnchor: { nx: 0.04, ny: 0.29 },
      afAnchor: { nx: 0.09, ny: 0.31 },
      color: 6062268,
      fact: "Ancient glacier scratch grooves in South American and African bedrock radiate outward from one single prehistoric ice sheet!"
    },
    {
      id: "mountains",
      name: "Folded Mountain Belt",
      shortLabel: "Mountain Belt",
      category: "geology",
      iconFrame: 3,
      saAnchor: { nx: 0.19, ny: -0.22 },
      afAnchor: { nx: -0.24, ny: -0.17 },
      color: 12088888,
      fact: "Identical rock layers and folded mountain chains line up like torn newspaper print when South America and Africa meet!"
    }
  ];
  var SKEPTIC_OBJECTIONS = [
    {
      id: "plow_rock",
      claim: '"How could continents plow through solid ocean rock?"',
      correction: "DATA CORRECTION: The seafloor itself splits and spreads apart!"
    },
    {
      id: "swam_ocean",
      claim: '"Maybe ancient reptiles just swam across the Atlantic!"',
      correction: "DATA CORRECTION: Mesosaurus lived only in shallow freshwater!"
    },
    {
      id: "land_bridge",
      claim: '"A sunken land bridge must have linked the continents!"',
      correction: "DATA CORRECTION: Deep sonar shows zero sunken land bridges!"
    },
    {
      id: "girl_talk",
      claim: '"A rift valley down the Atlantic? Sounds like guesswork!"',
      correction: "DATA CORRECTION: Six sonar profiles confirm the V-shaped rift!"
    }
  ];
  var SONAR_TRANSECTS = [
    {
      id: "north_atlantic",
      label: "Profile A \xB7 North Atlantic",
      latitudeLabel: "32\xB0 N",
      yFactor: 0.26,
      depths: [0.82, 0.78, 0.56, 0.26, 0.74, 0.28, 0.58, 0.79, 0.84]
    },
    {
      id: "central_atlantic",
      label: "Profile B \xB7 Central Atlantic",
      latitudeLabel: "12\xB0 N",
      yFactor: 0.5,
      depths: [0.85, 0.74, 0.52, 0.24, 0.78, 0.25, 0.54, 0.76, 0.83]
    },
    {
      id: "south_atlantic",
      label: "Profile C \xB7 South Atlantic",
      latitudeLabel: "22\xB0 S",
      yFactor: 0.74,
      depths: [0.8, 0.75, 0.55, 0.27, 0.76, 0.26, 0.53, 0.77, 0.82]
    }
  ];
  var CONCEPT_CARDS = {
    continental_drift: {
      id: "continental_drift",
      era: "1912 \xB7 ALFRED WEGENER",
      badge: "CONCEPT UNLOCKED",
      title: "Continental Drift & Pangaea",
      body: `Alfred Wegener proposed that 250 million years ago, all of Earth's continents were joined in one giant supercontinent called Pangaea ("all lands"), which slowly drifted apart. Look at how Brazil's eastern bulge tucks right into West Africa's gulf!`,
      realWorld: "Geologists map matching coastlines, rock strata, and fossil zones on cartographic overlays\u2014just like you are doing on this drafting table."
    },
    fossils: {
      id: "fossils",
      era: "PALEONTOLOGY EVIDENCE",
      badge: "FOSSIL RECORD",
      title: "Fossils Across the Ocean",
      body: "Finding identical fossils of freshwater reptiles (Mesosaurus) and heavy-seeded ferns (Glossopteris) on opposite sides of the Atlantic proved these creatures once shared connected land\u2014not a 3,000-mile ocean.",
      realWorld: "Paleontologists catalog specimen coordinates on shared global maps to reconstruct ancient habitats and climates."
    },
    geology: {
      id: "geology",
      era: "BEDROCK & GLACIER CLUES",
      badge: "GEOLOGICAL MATCH",
      title: "Glacial Scratches & Mountain Chains",
      body: "Ancient glaciers carved deep parallel grooves (striations) into bedrock, while tectonic collisions folded matching mountain belts. When continents are slid back together, the scratches and ridges align seamlessly!",
      realWorld: "Field geologists measure rock-layer angles and glacial compass bearings to trace how landmasses rotated over millions of years."
    },
    peer_review: {
      id: "peer_review",
      era: "SCIENTIFIC METHOD",
      badge: "PEER REVIEW",
      title: "Healthy Skepticism & Data Corrections",
      body: "In science, bold ideas face tough peer-review questions! Critics rightly asked what force could move whole continents. Scientists answer objections not by guessing, but by gathering stronger measurements.",
      realWorld: "Modern researchers publish peer-reviewed datasets and bathymetric charts so other scientists can independently verify every claim."
    },
    sonar_rift: {
      id: "sonar_rift",
      era: "1952 \xB7 MARIE THARP",
      badge: "PHASE II \xB7 SONAR",
      title: "Bathymetry & The Mid-Atlantic Rift Valley",
      body: "Ships bounced sound waves (sonar) off the ocean floor and measured how long the echo took to return. Plotting thousands of depth numbers by hand, Marie Tharp discovered a massive underwater mountain chain split right down the middle by a V-shaped Rift Valley!",
      realWorld: "Cartographers turn raw echo-sounder depth tables into continuous 2D cross-section profiles and 3D physiographic ocean-floor maps."
    },
    plate_tectonics: {
      id: "plate_tectonics",
      era: "1957\u20131960s \xB7 BREAKTHROUGH",
      badge: "WEGENER VINDICATED",
      title: "Seafloor Spreading & Plate Tectonics",
      body: "That V-shaped Rift Valley was the missing engine! Hot magma rises up through the rift, cools into brand-new ocean crust, and pushes the surrounding tectonic plates apart\u2014slowly widening the Atlantic Ocean and carrying the continents along for the ride.",
      realWorld: "Today, GPS satellites and deep-sea submersibles measure the Atlantic widening by about 2.5 centimeters every year\u2014the same speed your fingernails grow!"
    }
  };
  var CONCEPT_ORDER = [
    "continental_drift",
    "fossils",
    "geology",
    "peer_review",
    "sonar_rift",
    "plate_tectonics"
  ];

  // src/scenes/CartographyScene.ts
  var CartographyScene = class extends import_phaser.default.Scene {
    soundMgr;
    hud;
    // Core state
    phase = "title";
    score = 0;
    lives = 3;
    tutorialStep = 0;
    cluesMatched = 0;
    objectionsCleared = 0;
    sonarCompleted = 0;
    paused = false;
    simTime = 0;
    // Concept modal queue
    shownConcepts = /* @__PURE__ */ new Set();
    conceptQueue = [];
    activeConceptId = null;
    pendingAfterConcept = null;
    // Map & visual layers
    bgImage;
    gridGraphics;
    washGraphics;
    bridgeGraphics;
    dragGraphics;
    riftGraphics;
    profileStripGraphics;
    profileStripLabels = [];
    southAmerica;
    africa;
    saLabel;
    afLabel;
    compassRose;
    // Phase 1 Clue & Objection state
    clueNodes = [];
    draggingClue = null;
    selectedClue = null;
    dragPointerPos = { x: 0, y: 0 };
    activeObjection = null;
    objectionIndex = 0;
    objectionTimer = 0;
    floatingBanners = [];
    // Phase 2 Sonar state
    sonarStations = [];
    sonarContainer;
    sonarTracing = false;
    completedTransectPaths = [];
    magmaParticles = [];
    inkParticles = [];
    particleGraphics;
    // Layout metrics
    layout = {
      w: 1280,
      h: 720,
      mapLeft: 40,
      mapRight: 1240,
      mapTop: 88,
      mapBottom: 590,
      saX: 340,
      saY: 340,
      afX: 920,
      afY: 340,
      continentScale: 0.72,
      driftProgress: 0,
      // 0..1 closes the gap in Phase 1
      sonarSpread: 0
      // 0..1 spreads slightly in Phase 2 to showcase the rift
    };
    resizeHandler;
    constructor() {
      super({ key: "CartographyScene" });
    }
    configure(soundMgr, hud) {
      this.soundMgr = soundMgr;
      this.hud = hud;
    }
    init() {
      this.phase = "title";
      this.score = 0;
      this.lives = 3;
      this.tutorialStep = 0;
      this.cluesMatched = 0;
      this.objectionsCleared = 0;
      this.sonarCompleted = 0;
      this.paused = false;
      this.simTime = 0;
      this.shownConcepts.clear();
      this.conceptQueue = [];
      this.activeConceptId = null;
      this.pendingAfterConcept = null;
      this.clueNodes = [];
      this.draggingClue = null;
      this.selectedClue = null;
      this.activeObjection = null;
      this.objectionIndex = 0;
      this.objectionTimer = 0;
      this.floatingBanners = [];
      this.sonarStations = [];
      this.sonarTracing = false;
      this.completedTransectPaths = [];
      this.magmaParticles = [];
      this.inkParticles = [];
      this.profileStripLabels = [];
      this.layout.driftProgress = 0;
      this.layout.sonarSpread = 0;
    }
    preload() {
      this.load.image("ocean_chart", "assets/backgrounds/ocean_chart.png");
      this.load.image("south_america", "assets/sprites/south_america.png");
      this.load.image("africa", "assets/sprites/africa.png");
      this.load.image("compass_rose", "assets/sprites/compass_rose.png");
      this.load.image("data_seal", "assets/sprites/data_seal.png");
      this.load.spritesheet("clue_icons", "assets/sprites/clue_icons_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
    }
    create() {
      this.bgImage = this.add.image(0, 0, "ocean_chart").setOrigin(0.5, 0.5).setDepth(0);
      this.gridGraphics = this.add.graphics().setDepth(2);
      this.washGraphics = this.add.graphics().setDepth(4);
      this.riftGraphics = this.add.graphics().setDepth(6);
      this.bridgeGraphics = this.add.graphics().setDepth(12);
      this.dragGraphics = this.add.graphics().setDepth(28);
      this.particleGraphics = this.add.graphics().setDepth(32);
      this.southAmerica = this.add.image(0, 0, "south_america").setOrigin(0.5, 0.5).setDepth(10);
      this.africa = this.add.image(0, 0, "africa").setOrigin(0.5, 0.5).setDepth(10);
      this.saLabel = this.add.text(0, 0, "SOUTH AMERICA", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#2c1d11",
        backgroundColor: "rgba(246, 238, 220, 0.82)",
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5, 0.5).setDepth(11);
      this.afLabel = this.add.text(0, 0, "AFRICA", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#2c1d11",
        backgroundColor: "rgba(246, 238, 220, 0.82)",
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5, 0.5).setDepth(11);
      this.compassRose = this.add.image(0, 0, "compass_rose").setOrigin(0.5, 0.5).setDepth(9).setAlpha(0.86);
      this.sonarContainer = this.add.container(0, 0).setDepth(18);
      this.profileStripGraphics = this.add.graphics().setDepth(24);
      this.input.on("pointermove", (pointer) => {
        this.dragPointerPos.x = pointer.x;
        this.dragPointerPos.y = pointer.y;
        if (this.phase === "clues" && this.draggingClue && !this.isInputBlocked()) {
          if (Math.random() < 0.25) {
            this.soundMgr.playPenScratch();
          }
        } else if (this.phase === "sonar" && pointer.isDown && !this.isInputBlocked()) {
          this.sonarTracing = true;
          this.checkSonarPointerHit(pointer.x, pointer.y);
        }
      });
      this.input.on("pointerdown", (pointer) => {
        this.soundMgr.unlockAndStartBgm();
        this.dragPointerPos.x = pointer.x;
        this.dragPointerPos.y = pointer.y;
        if (this.phase === "sonar" && !this.isInputBlocked()) {
          this.sonarTracing = true;
          this.checkSonarPointerHit(pointer.x, pointer.y);
        }
      });
      this.input.on("pointerup", (pointer) => {
        if (this.phase === "clues" && this.draggingClue) {
          this.handleClueDrop(pointer.x, pointer.y);
        }
        this.sonarTracing = false;
      });
      this.layoutScene(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.hud.setReady(this.soundMgr.isMuted());
      this.hud.showTitle();
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    sim(seconds) {
      const step = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 0) {
        const dt = Math.min(step, remaining);
        this.stepSimulation(dt);
        remaining -= dt;
      }
    }
    setPaused(val) {
      this.paused = val;
    }
    getSnapshot() {
      const anchor = this.draggingClue ? { x: Math.round(this.dragPointerPos.x), y: Math.round(this.dragPointerPos.y) } : { x: Math.round((this.layout.saX + this.layout.afX) * 0.5), y: Math.round(this.layout.saY) };
      return {
        screen: this.phase === "title" ? "title" : this.phase === "finale" ? "gameover" : "playing",
        phase: this.phase,
        score: this.score,
        lives: this.lives,
        cluesMatched: this.cluesMatched,
        totalClues: CLUE_DEFINITIONS.length,
        objectionsCleared: this.objectionsCleared,
        sonarCompleted: this.sonarCompleted,
        totalSonar: SONAR_TRANSECTS.length,
        tutorialStep: this.tutorialStep,
        modalOpen: this.hud?.isConceptModalOpen() ?? false,
        muted: this.soundMgr?.isMuted() ?? false,
        player: anchor
      };
    }
    // ---------- Public Flow Actions ----------
    startExpedition() {
      this.soundMgr.unlockAndStartBgm();
      this.hud.resetUnlockedConcepts();
      this.hud.hideTitle();
      this.hud.hideNewspaperFinale();
      this.clearDynamicEntities();
      this.score = 0;
      this.lives = 3;
      this.cluesMatched = 0;
      this.objectionsCleared = 0;
      this.sonarCompleted = 0;
      this.tutorialStep = 0;
      this.objectionIndex = 0;
      this.objectionTimer = 0;
      this.shownConcepts.clear();
      this.conceptQueue = [];
      this.activeConceptId = null;
      this.pendingAfterConcept = null;
      this.completedTransectPaths = [];
      this.layout.driftProgress = 0;
      this.layout.sonarSpread = 0;
      this.phase = "tutorial";
      this.layoutScene(this.scale.width, this.scale.height);
      this.showCurrentTutorialStep();
    }
    advanceTutorial() {
      if (this.phase !== "tutorial") return;
      this.tutorialStep += 1;
      if (this.tutorialStep < TUTORIAL_STEPS.length) {
        this.showCurrentTutorialStep();
      } else {
        this.beginPhase1Clues();
      }
    }
    onConceptModalClosed() {
      this.activeConceptId = null;
      if (this.conceptQueue.length > 0) {
        const nextId = this.conceptQueue.shift();
        this.presentConcept(nextId);
        return;
      }
      if (this.pendingAfterConcept) {
        const cb = this.pendingAfterConcept;
        this.pendingAfterConcept = null;
        cb();
      }
    }
    triggerPhaseForTest(targetPhase) {
      if (targetPhase === "clues") {
        this.hud.hideTitle();
        this.hud.hideConceptModal();
        this.beginPhase1Clues(true);
      } else if (targetPhase === "sonar") {
        this.hud.hideTitle();
        this.hud.hideConceptModal();
        this.cluesMatched = CLUE_DEFINITIONS.length;
        this.beginPhase2Sonar(true);
      } else if (targetPhase === "finale") {
        this.hud.hideTitle();
        this.hud.hideConceptModal();
        this.cluesMatched = CLUE_DEFINITIONS.length;
        this.sonarCompleted = SONAR_TRANSECTS.length;
        this.enterFinale();
      }
    }
    // ---------- Phase Transitions ----------
    showCurrentTutorialStep() {
      const step = TUTORIAL_STEPS[this.tutorialStep];
      this.hud.setMentorMessage(step.tag, step.text, step.buttonLabel);
      this.hud.updateHud(this.getSnapshot(), "");
    }
    beginPhase1Clues(skipModal = false) {
      this.phase = "clues";
      this.clearDynamicEntities();
      this.createClueNodes();
      this.objectionTimer = 5.5;
      this.hud.setMentorMessage(
        "PHASE I \xB7 WEGENER'S PUZZLE",
        "Drag a glowing specimen medallion from South America to its matching site in Africa (or tap source, then target).",
        null
      );
      this.hud.updateHud(this.getSnapshot(), "Drag matching fossil & rock clues across the Atlantic");
      this.layoutScene(this.scale.width, this.scale.height);
      if (!skipModal) {
        this.queueConcept("continental_drift");
      }
    }
    beginPhase2Sonar(skipModal = false) {
      this.phase = "sonar";
      this.clearPhase1Objects();
      this.sonarCompleted = 0;
      this.completedTransectPaths = [];
      this.layout.driftProgress = 0.12;
      this.layout.sonarSpread = 1;
      this.positionContinentsAndClues();
      this.spawnCurrentSonarTransect();
      this.hud.setMentorMessage(
        "PHASE II \xB7 SONAR PROFILES",
        "Trace across the glowing Atlantic sounding stations from west to east to plot my hand-drawn ocean-floor sonar profile!",
        null
      );
      this.hud.updateHud(this.getSnapshot(), "Trace along the glowing sonar stations to map the Rift Valley");
      if (!skipModal) {
        this.queueConcept("sonar_rift");
      }
    }
    enterFinale() {
      this.phase = "finale";
      this.clearSonarStations();
      this.clearProfileStrip();
      this.soundMgr.playNewspaperFanfare();
      this.tweens.add({
        targets: this.layout,
        driftProgress: 0.72,
        sonarSpread: 0,
        duration: 900,
        ease: "Cubic.easeOut",
        onUpdate: () => this.positionContinentsAndClues()
      });
      const snap = this.getSnapshot();
      this.hud.updateHud(snap, "");
      this.hud.showNewspaperFinale(snap);
    }
    // ---------- Educational Pop-Up Queue ----------
    queueConcept(conceptId, afterCallback) {
      if (this.shownConcepts.has(conceptId)) {
        if (afterCallback) afterCallback();
        return;
      }
      this.shownConcepts.add(conceptId);
      if (afterCallback) {
        this.pendingAfterConcept = afterCallback;
      }
      if (this.activeConceptId) {
        this.conceptQueue.push(conceptId);
      } else {
        this.presentConcept(conceptId);
      }
    }
    presentConcept(conceptId) {
      const card = CONCEPT_CARDS[conceptId];
      if (!card) return;
      this.activeConceptId = conceptId;
      this.hud.showConceptModal(card);
    }
    isInputBlocked() {
      return this.paused || this.hud.isConceptModalOpen();
    }
    // ---------- Phase 1: Continental Clue Nodes ----------
    createClueNodes() {
      this.clueNodes = [];
      for (const def of CLUE_DEFINITIONS) {
        const sourceContainer = this.add.container(0, 0).setDepth(20);
        const sourceRing = this.add.circle(0, 0, 29, 15911275, 0.25).setStrokeStyle(3, 15911275, 0.95);
        const sourceIcon = this.add.image(0, 0, "clue_icons", def.iconFrame).setDisplaySize(50, 50);
        const sourceLabel = this.add.text(0, 32, def.shortLabel, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#fdf6e6",
          backgroundColor: "rgba(15, 32, 54, 0.88)",
          padding: { x: 5, y: 2 }
        }).setOrigin(0.5, 0.5);
        sourceContainer.add([sourceRing, sourceIcon, sourceLabel]);
        sourceContainer.setSize(64, 64);
        sourceContainer.setInteractive({ useHandCursor: true });
        const targetContainer = this.add.container(0, 0).setDepth(19);
        const targetBg = this.add.circle(0, 0, 26, 1453126, 0.78);
        const targetRing = this.add.circle(0, 0, 30, 4573112, 0.14).setStrokeStyle(2.5, 16183004, 0.9);
        const targetIcon = this.add.image(0, 0, "clue_icons", def.iconFrame).setDisplaySize(42, 42).setAlpha(0.58);
        const targetLabel = this.add.text(0, 32, def.shortLabel, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#f6eedc",
          backgroundColor: "rgba(15, 32, 54, 0.78)",
          padding: { x: 5, y: 2 }
        }).setOrigin(0.5, 0.5);
        targetContainer.add([targetBg, targetRing, targetIcon, targetLabel]);
        targetContainer.setSize(68, 68);
        targetContainer.setInteractive({ useHandCursor: true });
        const node = {
          def,
          matched: false,
          sourceContainer,
          targetContainer,
          sourceRing,
          targetRing,
          sourcePos: { x: 0, y: 0 },
          targetPos: { x: 0, y: 0 }
        };
        sourceContainer.on("pointerdown", (pointer) => {
          if (this.phase !== "clues" || node.matched || this.isInputBlocked()) return;
          this.soundMgr.unlockAndStartBgm();
          this.soundMgr.playPenScratch();
          this.draggingClue = node;
          this.selectedClue = node;
          this.dragPointerPos.x = pointer.x;
          this.dragPointerPos.y = pointer.y;
          sourceContainer.setScale(1.12);
          this.hud.setMentorMessage(
            `SPECIMEN SELECTED \xB7 ${def.name.toUpperCase()}`,
            `Link ${def.name} to its matching marker on Africa!`,
            null
          );
        });
        targetContainer.on("pointerdown", () => {
          if (this.phase !== "clues" || node.matched || this.isInputBlocked()) return;
          if (this.selectedClue && this.selectedClue.def.id === node.def.id) {
            this.completeClueMatch(node);
          } else if (this.selectedClue) {
            this.showFloatingBanner(node.targetPos.x, node.targetPos.y - 34, "Try matching the same clue icon!", 10234659);
            this.soundMgr.playUiClick();
          }
        });
        this.clueNodes.push(node);
      }
      this.positionContinentsAndClues();
    }
    handleClueDrop(px, py) {
      const node = this.draggingClue;
      this.draggingClue = null;
      if (!node) return;
      node.sourceContainer.setScale(1);
      this.dragGraphics.clear();
      const dist = import_phaser.default.Math.Distance.Between(px, py, node.targetPos.x, node.targetPos.y);
      if (dist <= 64) {
        this.completeClueMatch(node);
      }
    }
    completeClueMatch(node) {
      if (node.matched) return;
      node.matched = true;
      this.selectedClue = null;
      this.cluesMatched += 1;
      this.score += 250;
      this.soundMgr.playMatchChime();
      node.sourceRing.setStrokeStyle(3, 4573112, 1);
      node.targetRing.setStrokeStyle(3, 4573112, 1);
      const targetIcon = node.targetContainer.list[2];
      targetIcon.setAlpha(1);
      const midX = (node.sourcePos.x + node.targetPos.x) * 0.5;
      const midY = (node.sourcePos.y + node.targetPos.y) * 0.5 - 16;
      this.spawnInkSplash(node.targetPos.x, node.targetPos.y, node.def.color);
      this.spawnInkSplash(midX, midY, 2973576);
      this.showFloatingBanner(midX, midY - 12, `${node.def.name} Linked! +250`, 1718104);
      const targetDrift = this.cluesMatched / CLUE_DEFINITIONS.length * 0.42;
      this.tweens.add({
        targets: this.layout,
        driftProgress: targetDrift,
        duration: 620,
        ease: "Back.easeOut",
        onUpdate: () => this.positionContinentsAndClues()
      });
      this.hud.setMentorMessage("CLUE VERIFIED", node.def.fact, null);
      this.hud.updateHud(
        this.getSnapshot(),
        this.cluesMatched < CLUE_DEFINITIONS.length ? "Keep linking matching clues & stamp Skeptic Objections!" : "All continental clues linked! Preparing Sonar Profiles..."
      );
      const afterMatch = () => {
        if (this.cluesMatched >= CLUE_DEFINITIONS.length) {
          this.time.delayedCall(650, () => {
            if (this.phase === "clues") {
              this.beginPhase2Sonar();
            }
          });
        } else if (!this.activeObjection && this.cluesMatched >= 1 && this.objectionsCleared === 0) {
          this.objectionTimer = 1.4;
        }
      };
      if (node.def.category === "fossil" && !this.shownConcepts.has("fossils")) {
        this.queueConcept("fossils", afterMatch);
      } else if (node.def.category === "geology" && !this.shownConcepts.has("geology")) {
        this.queueConcept("geology", afterMatch);
      } else {
        afterMatch();
      }
    }
    // ---------- Phase 1: Skeptic Peer-Review Objections ----------
    spawnSkepticObjection() {
      if (this.activeObjection || this.phase !== "clues") return;
      const def = SKEPTIC_OBJECTIONS[this.objectionIndex % SKEPTIC_OBJECTIONS.length];
      this.objectionIndex += 1;
      const startX = (this.layout.saX + this.layout.afX) * 0.5;
      const startY = this.layout.mapTop + 44;
      const cardW = Math.min(268, this.layout.w - 36);
      const cardH = 92;
      const container = this.add.container(startX, startY).setDepth(30);
      const bg = this.add.rectangle(0, 0, cardW, cardH, 16183004, 0.97).setStrokeStyle(2.5, 10234659, 1);
      const header = this.add.text(-cardW * 0.5 + 12, -cardH * 0.5 + 8, "SKEPTIC PEER REVIEW \xB7 TAP SEAL TO REFUTE", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "9px",
        fontStyle: "bold",
        color: "#9c2b23"
      }).setOrigin(0, 0);
      const claim = this.add.text(-cardW * 0.5 + 12, -cardH * 0.5 + 24, def.claim, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#2c1d11",
        wordWrap: { width: cardW - 76 }
      }).setOrigin(0, 0);
      const seal = this.add.image(cardW * 0.5 - 34, 6, "data_seal").setDisplaySize(54, 54);
      const stampHint = this.add.text(cardW * 0.5 - 34, 38, "STAMP", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "9px",
        fontStyle: "bold",
        color: "#9c2b23"
      }).setOrigin(0.5, 0.5);
      container.add([bg, header, claim, seal, stampHint]);
      container.setSize(cardW, cardH);
      container.setInteractive({ useHandCursor: true });
      container.on("pointerdown", () => {
        if (this.isInputBlocked()) return;
        this.clearActiveObjection(true);
      });
      this.activeObjection = {
        def,
        container,
        x: startX,
        y: startY,
        vx: (Math.random() < 0.5 ? -1 : 1) * 20,
        vy: 26,
        wobblePhase: 0
      };
      this.soundMgr.playObjectionAlert();
      if (!this.shownConcepts.has("peer_review")) {
        this.queueConcept("peer_review");
      }
    }
    clearActiveObjection(byPlayer) {
      const obj = this.activeObjection;
      if (!obj) return;
      this.activeObjection = null;
      const ox = obj.x;
      const oy = obj.y;
      const correctionText = obj.def.correction;
      obj.container.destroy();
      if (byPlayer) {
        this.objectionsCleared += 1;
        this.score += 150;
        this.soundMgr.playStampClear();
        this.spawnInkSplash(ox, oy, 10234659);
        this.spawnInkSplash(ox, oy, 15911275);
        this.showFloatingBanner(ox, oy, "DATA VERIFIED! +150", 2517589);
        this.hud.setMentorMessage("PEER REVIEW ANSWERED", correctionText, null);
        this.hud.updateHud(this.getSnapshot(), "Drag matching fossil & rock clues across the Atlantic");
      }
      this.objectionTimer = 8;
    }
    // ---------- Phase 2: Marie Tharp's Sonar Profile Tracing ----------
    spawnCurrentSonarTransect() {
      this.clearSonarStations();
      if (this.sonarCompleted >= SONAR_TRANSECTS.length) {
        this.completeAllSonarProfiles();
        return;
      }
      const transect = SONAR_TRANSECTS[this.sonarCompleted];
      const corridorLeft = this.layout.saX + 68 * this.layout.continentScale + 24;
      const corridorRight = this.layout.afX - 80 * this.layout.continentScale - 24;
      const safeLeft = Math.min(corridorLeft, this.layout.w * 0.34);
      const safeRight = Math.max(corridorRight, this.layout.w * 0.66);
      const mapSpanY = this.layout.mapBottom - this.layout.mapTop - 110;
      const baseY = this.layout.mapTop + 26 + transect.yFactor * Math.max(140, mapSpanY);
      const count = transect.depths.length;
      for (let i = 0; i < count; i++) {
        const t = i / (count - 1);
        const sx = import_phaser.default.Math.Linear(safeLeft, safeRight, t);
        const sy = baseY + Math.sin(t * Math.PI) * -10;
        const isRiftCenter = i === Math.floor(count / 2);
        const halo = this.add.circle(sx, sy, isRiftCenter ? 20 : 15, isRiftCenter ? 15911275 : 4573112, 0.24).setStrokeStyle(2, isRiftCenter ? 15911275 : 4573112, 0.92);
        const dot = this.add.circle(sx, sy, isRiftCenter ? 8 : 6, 16183004, 1).setStrokeStyle(2, 1453126, 1);
        this.sonarContainer.add([halo, dot]);
        this.sonarStations.push({
          index: i,
          x: sx,
          y: sy,
          depth: transect.depths[i],
          sounded: false,
          dot,
          halo
        });
      }
      this.hud.setMentorMessage(
        `SONAR ${transect.label.toUpperCase()} (${transect.latitudeLabel})`,
        "Drag across every glowing sounding station from west to east to plot the seafloor elevation and reveal the Rift Valley!",
        null
      );
      this.hud.updateHud(
        this.getSnapshot(),
        `Trace ${transect.label} (${this.sonarCompleted + 1} of ${SONAR_TRANSECTS.length})`
      );
      this.drawBathymetricProfileStrip();
    }
    checkSonarPointerHit(px, py) {
      let anyNew = false;
      for (const st of this.sonarStations) {
        if (st.sounded) continue;
        const d = import_phaser.default.Math.Distance.Between(px, py, st.x, st.y);
        if (d <= 36) {
          st.sounded = true;
          anyNew = true;
          const isCenter = st.index === Math.floor(this.sonarStations.length / 2);
          st.dot.setFillStyle(isCenter ? 16742471 : 4573112, 1);
          st.halo.setStrokeStyle(2.5, isCenter ? 16742471 : 15911275, 1);
          const pitch = 0.92 + (1 - st.depth) * 0.35;
          this.soundMgr.playSonarPing(pitch);
          this.score += 35;
          const ring = this.add.circle(st.x, st.y, 10, 4573112, 0).setStrokeStyle(2.5, isCenter ? 16751444 : 4573112, 0.95).setDepth(25);
          this.tweens.add({
            targets: ring,
            radius: isCenter ? 46 : 32,
            alpha: 0,
            duration: 520,
            onComplete: () => ring.destroy()
          });
          if (isCenter) {
            this.spawnMagmaBurst(st.x, st.y, 16);
            this.showFloatingBanner(st.x, st.y - 26, "V-SHAPED RIFT VALLEY!", 12072748);
          }
        }
      }
      if (anyNew) {
        this.drawBathymetricProfileStrip();
        this.hud.updateHud(
          this.getSnapshot(),
          `Trace ${SONAR_TRANSECTS[this.sonarCompleted]?.label ?? "Sonar Profile"}`
        );
        if (this.sonarStations.every((s) => s.sounded)) {
          this.finishCurrentSonarTransect();
        }
      }
    }
    finishCurrentSonarTransect() {
      const midIdx = Math.floor(this.sonarStations.length / 2);
      const riftStation = this.sonarStations[midIdx];
      this.completedTransectPaths.push({
        points: this.sonarStations.map((s) => ({ x: s.x, y: s.y })),
        riftPoint: { x: riftStation.x, y: riftStation.y }
      });
      this.sonarCompleted += 1;
      this.score += 300;
      this.soundMgr.playRiftReveal();
      this.spawnMagmaBurst(riftStation.x, riftStation.y, 24);
      this.showFloatingBanner(riftStation.x, riftStation.y - 34, "Profile Charted! +300", 2517589);
      this.hud.updateHud(this.getSnapshot(), `Sonar Profiles Mapped: ${this.sonarCompleted} / ${SONAR_TRANSECTS.length}`);
      if (this.sonarCompleted >= SONAR_TRANSECTS.length) {
        this.completeAllSonarProfiles();
      } else {
        this.time.delayedCall(650, () => {
          if (this.phase === "sonar") {
            this.spawnCurrentSonarTransect();
          }
        });
      }
    }
    completeAllSonarProfiles() {
      this.clearSonarStations();
      this.hud.setMentorMessage(
        "EUREKA! SEAFLOOR SPREADING PROVEN",
        "Look at that unbroken V-shaped Rift Valley splitting the Atlantic! Rising magma builds new seafloor and pushes the continents apart\u2014Wegener was right!",
        null
      );
      this.queueConcept("plate_tectonics", () => {
        this.enterFinale();
      });
    }
    // ---------- Simulation Step & Procedural Cartographic Drawing ----------
    stepSimulation(dt) {
      this.simTime += dt;
      if (this.compassRose) {
        this.compassRose.setRotation(Math.sin(this.simTime * 0.45) * 0.05);
      }
      if (this.phase === "clues") {
        const pulse = 1 + Math.sin(this.simTime * 4.2) * 0.09;
        for (const node of this.clueNodes) {
          if (!node.matched) {
            node.sourceRing.setScale(pulse);
            node.targetRing.setScale(2 - pulse * 0.96);
          }
        }
        if (!this.isInputBlocked()) {
          if (!this.activeObjection && this.cluesMatched < CLUE_DEFINITIONS.length) {
            this.objectionTimer -= dt;
            if (this.objectionTimer <= 0) {
              this.spawnSkepticObjection();
            }
          }
          if (this.activeObjection) {
            const obj = this.activeObjection;
            obj.wobblePhase += dt * 2.4;
            obj.x += (obj.vx + Math.sin(obj.wobblePhase) * 14) * dt;
            obj.y += obj.vy * dt;
            const minX = this.layout.mapLeft + 140;
            const maxX = this.layout.mapRight - 140;
            if (obj.x < minX) {
              obj.x = minX;
              obj.vx = Math.abs(obj.vx);
            } else if (obj.x > maxX) {
              obj.x = maxX;
              obj.vx = -Math.abs(obj.vx);
            }
            if (obj.y > this.layout.mapBottom - 62) {
              obj.y = this.layout.mapBottom - 62;
              obj.vy = -Math.abs(obj.vy) * 0.85;
            } else if (obj.y < this.layout.mapTop + 44) {
              obj.y = this.layout.mapTop + 44;
              obj.vy = Math.abs(obj.vy);
            }
            obj.container.setPosition(obj.x, obj.y);
          }
        }
      }
      if (this.phase === "sonar") {
        const pulse = 1 + Math.sin(this.simTime * 5.2) * 0.16;
        for (const st of this.sonarStations) {
          if (!st.sounded) {
            st.halo.setScale(pulse);
          } else {
            st.halo.setScale(1);
          }
        }
        for (const path of this.completedTransectPaths) {
          if (Math.random() < dt * 7) {
            this.spawnMagmaBurst(path.riftPoint.x, path.riftPoint.y, 1);
          }
        }
      }
      this.updateParticles(dt);
      this.redrawDynamicLines();
    }
    redrawDynamicLines() {
      this.bridgeGraphics.clear();
      this.washGraphics.clear();
      for (const node of this.clueNodes) {
        if (!node.matched) continue;
        const sx = node.sourcePos.x;
        const sy = node.sourcePos.y;
        const tx = node.targetPos.x;
        const ty = node.targetPos.y;
        const cx = (sx + tx) * 0.5;
        const cy = (sy + ty) * 0.5 - 32;
        this.washGraphics.lineStyle(18, node.def.color, 0.22);
        const curve = new import_phaser.default.Curves.QuadraticBezier(
          new import_phaser.default.Math.Vector2(sx, sy),
          new import_phaser.default.Math.Vector2(cx, cy),
          new import_phaser.default.Math.Vector2(tx, ty)
        );
        curve.draw(this.washGraphics, 24);
        this.bridgeGraphics.lineStyle(3, 16183004, 0.92);
        curve.draw(this.bridgeGraphics, 24);
        this.bridgeGraphics.lineStyle(1.5, 2891025, 0.88);
        curve.draw(this.bridgeGraphics, 24);
      }
      this.dragGraphics.clear();
      if (this.phase === "clues" && this.draggingClue) {
        const sx = this.draggingClue.sourcePos.x;
        const sy = this.draggingClue.sourcePos.y;
        const px = this.dragPointerPos.x;
        const py = this.dragPointerPos.y;
        this.dragGraphics.lineStyle(3, 15911275, 0.95);
        const steps = 16;
        for (let i = 0; i < steps; i += 2) {
          const t0 = i / steps;
          const t1 = Math.min(1, (i + 1.1) / steps);
          this.dragGraphics.beginPath();
          this.dragGraphics.moveTo(import_phaser.default.Math.Linear(sx, px, t0), import_phaser.default.Math.Linear(sy, py, t0));
          this.dragGraphics.lineTo(import_phaser.default.Math.Linear(sx, px, t1), import_phaser.default.Math.Linear(sy, py, t1));
          this.dragGraphics.strokePath();
        }
        this.dragGraphics.fillStyle(15911275, 0.9);
        this.dragGraphics.fillCircle(px, py, 6);
      }
      this.riftGraphics.clear();
      if (this.completedTransectPaths.length > 0 || this.sonarStations.length > 0) {
        for (const p of this.completedTransectPaths) {
          this.riftGraphics.lineStyle(3, 4573112, 0.72);
          this.riftGraphics.beginPath();
          p.points.forEach((pt, idx) => {
            if (idx === 0) this.riftGraphics.moveTo(pt.x, pt.y);
            else this.riftGraphics.lineTo(pt.x, pt.y);
          });
          this.riftGraphics.strokePath();
        }
        if (this.sonarStations.length > 1) {
          this.riftGraphics.lineStyle(2, 16183004, 0.35);
          this.riftGraphics.beginPath();
          this.sonarStations.forEach((st, idx) => {
            if (idx === 0) this.riftGraphics.moveTo(st.x, st.y);
            else this.riftGraphics.lineTo(st.x, st.y);
          });
          this.riftGraphics.strokePath();
          this.riftGraphics.lineStyle(4, 4573112, 0.92);
          for (let i = 0; i < this.sonarStations.length - 1; i++) {
            if (this.sonarStations[i].sounded && this.sonarStations[i + 1].sounded) {
              this.riftGraphics.beginPath();
              this.riftGraphics.moveTo(this.sonarStations[i].x, this.sonarStations[i].y);
              this.riftGraphics.lineTo(this.sonarStations[i + 1].x, this.sonarStations[i + 1].y);
              this.riftGraphics.strokePath();
            }
          }
        }
        if (this.completedTransectPaths.length >= 2) {
          const glowAlpha = 0.45 + Math.sin(this.simTime * 4) * 0.2;
          this.riftGraphics.lineStyle(18, 16739133, glowAlpha * 0.4);
          this.riftGraphics.beginPath();
          this.completedTransectPaths.forEach((p, idx) => {
            if (idx === 0) this.riftGraphics.moveTo(p.riftPoint.x, p.riftPoint.y - 24);
            else this.riftGraphics.lineTo(p.riftPoint.x, p.riftPoint.y + 24);
          });
          this.riftGraphics.strokePath();
          this.riftGraphics.lineStyle(4, 16757575, 0.96);
          this.riftGraphics.beginPath();
          this.completedTransectPaths.forEach((p, idx) => {
            if (idx === 0) this.riftGraphics.moveTo(p.riftPoint.x, p.riftPoint.y - 24);
            else this.riftGraphics.lineTo(p.riftPoint.x, p.riftPoint.y + 24);
          });
          this.riftGraphics.strokePath();
          for (const p of this.completedTransectPaths) {
            const offset = 22 + Math.sin(this.simTime * 3.5) * 4;
            this.drawSpreadingArrow(p.riftPoint.x - offset, p.riftPoint.y, -1);
            this.drawSpreadingArrow(p.riftPoint.x + offset, p.riftPoint.y, 1);
          }
        }
      }
    }
    drawSpreadingArrow(x, y, dir) {
      this.riftGraphics.lineStyle(2.5, 15911275, 0.95);
      this.riftGraphics.beginPath();
      this.riftGraphics.moveTo(x - dir * 10, y);
      this.riftGraphics.lineTo(x + dir * 10, y);
      this.riftGraphics.lineTo(x + dir * 4, y - 5);
      this.riftGraphics.moveTo(x + dir * 10, y);
      this.riftGraphics.lineTo(x + dir * 4, y + 5);
      this.riftGraphics.strokePath();
    }
    drawBathymetricProfileStrip() {
      this.clearProfileStrip();
      if (this.phase !== "sonar" || this.sonarStations.length === 0) return;
      const stripW = Math.min(520, this.layout.w - 36);
      const stripH = 88;
      const x0 = (this.layout.w - stripW) * 0.5;
      const y0 = this.layout.mapBottom - stripH - 6;
      this.profileStripGraphics.fillStyle(16183004, 0.95);
      this.profileStripGraphics.fillRoundedRect(x0, y0, stripW, stripH, 8);
      this.profileStripGraphics.lineStyle(2, 2891025, 0.95);
      this.profileStripGraphics.strokeRoundedRect(x0, y0, stripW, stripH, 8);
      this.profileStripGraphics.lineStyle(1, 2973576, 0.18);
      for (let i = 1; i < 4; i++) {
        const gy = y0 + stripH / 4 * i;
        this.profileStripGraphics.lineBetween(x0 + 8, gy, x0 + stripW - 8, gy);
      }
      const plotLeft = x0 + 22;
      const plotRight = x0 + stripW - 22;
      const plotTop = y0 + 22;
      const plotBottom = y0 + stripH - 12;
      const soundedPts = [];
      const n = this.sonarStations.length;
      for (let i = 0; i < n; i++) {
        const st = this.sonarStations[i];
        if (!st.sounded) continue;
        const px = import_phaser.default.Math.Linear(plotLeft, plotRight, i / (n - 1));
        const py = import_phaser.default.Math.Linear(plotTop, plotBottom, st.depth);
        soundedPts.push({ x: px, y: py, isCenter: i === Math.floor(n / 2) });
      }
      if (soundedPts.length >= 2) {
        this.profileStripGraphics.fillStyle(1718104, 0.25);
        this.profileStripGraphics.beginPath();
        this.profileStripGraphics.moveTo(soundedPts[0].x, plotBottom);
        for (const pt of soundedPts) {
          this.profileStripGraphics.lineTo(pt.x, pt.y);
        }
        this.profileStripGraphics.lineTo(soundedPts[soundedPts.length - 1].x, plotBottom);
        this.profileStripGraphics.closePath();
        this.profileStripGraphics.fillPath();
        this.profileStripGraphics.lineStyle(2.5, 2891025, 1);
        this.profileStripGraphics.beginPath();
        soundedPts.forEach((pt, idx) => {
          if (idx === 0) this.profileStripGraphics.moveTo(pt.x, pt.y);
          else this.profileStripGraphics.lineTo(pt.x, pt.y);
        });
        this.profileStripGraphics.strokePath();
      }
      for (const pt of soundedPts) {
        this.profileStripGraphics.fillStyle(pt.isCenter ? 12072748 : 2973576, 1);
        this.profileStripGraphics.fillCircle(pt.x, pt.y, pt.isCenter ? 4.5 : 3);
      }
      const transect = SONAR_TRANSECTS[this.sonarCompleted];
      const titleTxt = this.add.text(x0 + 12, y0 + 5, `SONAR CROSS-SECTION \xB7 ${transect?.label ?? "MID-ATLANTIC RIDGE"}`, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "10px",
        fontStyle: "bold",
        color: "#162c46"
      }).setDepth(25);
      const depthTxt = this.add.text(x0 + stripW - 12, y0 + 5, "DEPTH: 0m \u2013 4,500m", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "10px",
        color: "#5a4330"
      }).setOrigin(1, 0).setDepth(25);
      this.profileStripLabels.push(titleTxt, depthTxt);
    }
    clearProfileStrip() {
      this.profileStripGraphics.clear();
      for (const lbl of this.profileStripLabels) {
        lbl.destroy();
      }
      this.profileStripLabels = [];
    }
    // ---------- Particles & Floating Banners ----------
    spawnInkSplash(x, y, color) {
      for (let i = 0; i < 16; i++) {
        const ang = Math.PI * 2 * i / 16 + (Math.random() - 0.5) * 0.4;
        const spd = 35 + Math.random() * 85;
        this.inkParticles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.35,
          radius: 2.5 + Math.random() * 4.5,
          color
        });
      }
    }
    spawnMagmaBurst(x, y, count) {
      for (let i = 0; i < count; i++) {
        this.magmaParticles.push({
          x: x + (Math.random() - 0.5) * 14,
          y: y + (Math.random() - 0.5) * 14,
          vx: (Math.random() - 0.5) * 55,
          vy: -25 - Math.random() * 55,
          life: 0,
          maxLife: 0.6 + Math.random() * 0.55,
          radius: 2.5 + Math.random() * 3.5
        });
      }
    }
    updateParticles(dt) {
      this.particleGraphics.clear();
      for (let i = this.inkParticles.length - 1; i >= 0; i--) {
        const p = this.inkParticles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.inkParticles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.94;
        p.vy *= 0.94;
        const alpha = 1 - p.life / p.maxLife;
        this.particleGraphics.fillStyle(p.color, alpha * 0.88);
        this.particleGraphics.fillCircle(p.x, p.y, p.radius);
      }
      for (let i = this.magmaParticles.length - 1; i >= 0; i--) {
        const p = this.magmaParticles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.magmaParticles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const alpha = 1 - p.life / p.maxLife;
        this.particleGraphics.fillStyle(p.life < p.maxLife * 0.45 ? 16762967 : 15222828, alpha);
        this.particleGraphics.fillCircle(p.x, p.y, p.radius);
      }
    }
    showFloatingBanner(x, y, text, bgHex) {
      const container = this.add.container(x, y).setDepth(35);
      const label = this.add.text(0, 0, text, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#fdf6e6"
      }).setOrigin(0.5, 0.5);
      const padX = 12;
      const padY = 6;
      const bg = this.add.rectangle(0, 0, label.width + padX * 2, label.height + padY * 2, bgHex, 0.94).setStrokeStyle(1.5, 15911275, 0.9);
      container.add([bg, label]);
      this.floatingBanners.push(container);
      this.tweens.add({
        targets: container,
        y: y - 34,
        alpha: 0,
        duration: 1350,
        ease: "Cubic.easeOut",
        onComplete: () => {
          const idx = this.floatingBanners.indexOf(container);
          if (idx >= 0) this.floatingBanners.splice(idx, 1);
          container.destroy();
        }
      });
    }
    // ---------- Cleanup Helpers ----------
    clearPhase1Objects() {
      for (const node of this.clueNodes) {
        node.sourceContainer.destroy();
        node.targetContainer.destroy();
      }
      this.clueNodes = [];
      this.draggingClue = null;
      this.selectedClue = null;
      if (this.activeObjection) {
        this.activeObjection.container.destroy();
        this.activeObjection = null;
      }
      this.bridgeGraphics.clear();
      this.washGraphics.clear();
      this.dragGraphics.clear();
    }
    clearSonarStations() {
      this.sonarContainer.removeAll(true);
      this.sonarStations = [];
    }
    clearDynamicEntities() {
      this.clearPhase1Objects();
      this.clearSonarStations();
      this.clearProfileStrip();
      this.riftGraphics.clear();
      for (const b of this.floatingBanners) {
        b.destroy();
      }
      this.floatingBanners = [];
    }
    // ---------- Responsive Layout ----------
    layoutScene(width, height) {
      this.layout.w = Math.max(320, width);
      this.layout.h = Math.max(320, height);
      const isCompactH = height < 460;
      const isNarrow = width < 640;
      this.layout.mapTop = isCompactH ? 52 : 90;
      this.layout.mapBottom = height - (isCompactH ? 76 : 112);
      this.layout.mapLeft = isNarrow ? 14 : 36;
      this.layout.mapRight = width - (isNarrow ? 14 : 36);
      const bgScale = Math.max(width / 2048, height / 1024);
      this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(bgScale);
      this.gridGraphics.clear();
      this.gridGraphics.lineStyle(1, 16183004, 0.11);
      const cols = isNarrow ? 5 : 8;
      const rows = isCompactH ? 4 : 6;
      for (let c = 1; c < cols; c++) {
        const gx = width / cols * c;
        this.gridGraphics.lineBetween(gx, 0, gx, height);
      }
      for (let r = 1; r < rows; r++) {
        const gy = height / rows * r;
        this.gridGraphics.lineBetween(0, gy, width, gy);
      }
      const compassSize = isCompactH ? 62 : isNarrow ? 68 : 96;
      this.compassRose.setDisplaySize(compassSize, compassSize).setPosition(width - compassSize * 0.65 - 12, this.layout.mapBottom - compassSize * 0.35);
      this.positionContinentsAndClues();
      if (this.phase === "sonar" && this.sonarStations.length > 0) {
        const savedSounded = this.sonarStations.map((s) => s.sounded);
        this.spawnCurrentSonarTransect();
        savedSounded.forEach((wasSounded, idx) => {
          if (wasSounded && this.sonarStations[idx]) {
            this.sonarStations[idx].sounded = true;
            const isCenter = idx === Math.floor(this.sonarStations.length / 2);
            this.sonarStations[idx].dot.setFillStyle(isCenter ? 16742471 : 4573112, 1);
          }
        });
        this.drawBathymetricProfileStrip();
      }
    }
    positionContinentsAndClues() {
      const availW = this.layout.mapRight - this.layout.mapLeft;
      const availH = Math.max(180, this.layout.mapBottom - this.layout.mapTop);
      const centerY = (this.layout.mapTop + this.layout.mapBottom) * 0.5 - (this.phase === "sonar" ? 26 : 0);
      const maxScaleH = availH * 0.84 / 512;
      const maxScaleW = availW * 0.36 / 420;
      const scale = import_phaser.default.Math.Clamp(Math.min(maxScaleH, maxScaleW), 0.26, 0.88);
      this.layout.continentScale = scale;
      const centerX = this.layout.w * 0.5;
      const baseHalfGap = Math.max(availW * 0.25, 190 * scale + 36);
      const closedHalfGap = 152 * scale;
      const spreadBonus = this.layout.sonarSpread * Math.min(48, availW * 0.05);
      const halfGap = import_phaser.default.Math.Linear(baseHalfGap, closedHalfGap, this.layout.driftProgress) + spreadBonus;
      this.layout.saX = centerX - halfGap;
      this.layout.saY = centerY + 10 * scale;
      this.layout.afX = centerX + halfGap;
      this.layout.afY = centerY - 12 * scale;
      this.southAmerica.setPosition(this.layout.saX, this.layout.saY).setScale(scale);
      this.africa.setPosition(this.layout.afX, this.layout.afY).setScale(scale);
      const labelOffsetY = 262 * scale;
      this.saLabel.setPosition(this.layout.saX - 18 * scale, Math.min(this.layout.mapBottom - 10, this.layout.saY + labelOffsetY));
      this.afLabel.setPosition(this.layout.afX + 20 * scale, Math.min(this.layout.mapBottom - 10, this.layout.afY + labelOffsetY));
      const badgeScale = import_phaser.default.Math.Clamp(scale * 1.15, 0.62, 1);
      for (const node of this.clueNodes) {
        node.sourcePos.x = this.layout.saX + node.def.saAnchor.nx * 512 * scale;
        node.sourcePos.y = this.layout.saY + node.def.saAnchor.ny * 512 * scale;
        node.targetPos.x = this.layout.afX + node.def.afAnchor.nx * 512 * scale;
        node.targetPos.y = this.layout.afY + node.def.afAnchor.ny * 512 * scale;
        node.sourceContainer.setPosition(node.sourcePos.x, node.sourcePos.y).setScale(badgeScale);
        node.targetContainer.setPosition(node.targetPos.x, node.targetPos.y).setScale(badgeScale);
      }
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    callbacks;
    titleScreen;
    btnStart;
    titleHint;
    hudBar;
    hudPhase;
    hudProgress;
    hudScore;
    btnGlossary;
    btnMute;
    objectiveBanner;
    objectiveText;
    mentorBar;
    mentorTag;
    mentorText;
    mentorActions;
    btnMentorNext;
    conceptModal;
    conceptEra;
    conceptBadge;
    conceptTitle;
    conceptBody;
    conceptRealWorld;
    btnConceptClose;
    glossaryModal;
    glossaryList;
    btnGlossaryClose;
    newspaperModal;
    finalClues;
    finalObjections;
    finalSonar;
    finalScore;
    btnPlayAgain;
    unlockedConcepts = /* @__PURE__ */ new Set();
    isTouchDevice;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.isTouchDevice = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      this.titleScreen = this.el("title-screen");
      this.btnStart = this.el("btn-start");
      this.titleHint = this.el("title-hint");
      this.hudBar = this.el("hud-bar");
      this.hudPhase = this.el("hud-phase");
      this.hudProgress = this.el("hud-progress");
      this.hudScore = this.el("hud-score");
      this.btnGlossary = this.el("btn-glossary");
      this.btnMute = this.el("btn-mute");
      this.objectiveBanner = this.el("objective-banner");
      this.objectiveText = this.el("objective-text");
      this.mentorBar = this.el("mentor-bar");
      this.mentorTag = this.el("mentor-tag");
      this.mentorText = this.el("mentor-text");
      this.mentorActions = this.el("mentor-actions");
      this.btnMentorNext = this.el("btn-mentor-next");
      this.conceptModal = this.el("concept-modal");
      this.conceptEra = this.el("concept-era");
      this.conceptBadge = this.el("concept-badge");
      this.conceptTitle = this.el("concept-title");
      this.conceptBody = this.el("concept-body");
      this.conceptRealWorld = this.el("concept-realworld");
      this.btnConceptClose = this.el("btn-concept-close");
      this.glossaryModal = this.el("glossary-modal");
      this.glossaryList = this.el("glossary-list");
      this.btnGlossaryClose = this.el("btn-glossary-close");
      this.newspaperModal = this.el("newspaper-modal");
      this.finalClues = this.el("final-clues");
      this.finalObjections = this.el("final-objections");
      this.finalSonar = this.el("final-sonar");
      this.finalScore = this.el("final-score");
      this.btnPlayAgain = this.el("btn-play-again");
      this.titleHint.textContent = this.isTouchDevice ? "Touch & drag clues across the Atlantic chart" : "Click & drag clues across the Atlantic chart";
      this.bindEvents();
    }
    el(id) {
      const node = document.getElementById(id);
      if (!node) throw new Error(`Missing DOM element #${id}`);
      return node;
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        if (this.btnStart.disabled) return;
        this.callbacks.onUiClick();
        this.callbacks.onStart();
      });
      this.btnMentorNext.addEventListener("click", () => {
        this.callbacks.onUiClick();
        this.callbacks.onMentorNext();
      });
      this.btnConceptClose.addEventListener("click", () => {
        this.callbacks.onUiClick();
        this.hideConceptModal();
        this.callbacks.onConceptClose();
      });
      this.btnGlossary.addEventListener("click", () => {
        this.callbacks.onUiClick();
        this.renderGlossary();
        this.glossaryModal.classList.remove("hidden");
      });
      this.btnGlossaryClose.addEventListener("click", () => {
        this.callbacks.onUiClick();
        this.glossaryModal.classList.add("hidden");
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.callbacks.onToggleMute();
        this.setMutedLabel(muted);
      });
      this.btnPlayAgain.addEventListener("click", () => {
        this.callbacks.onUiClick();
        this.callbacks.onPlayAgain();
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "m" || e.key === "M") {
          const muted = this.callbacks.onToggleMute();
          this.setMutedLabel(muted);
        } else if (e.key === "Escape" && !this.glossaryModal.classList.contains("hidden")) {
          this.glossaryModal.classList.add("hidden");
        } else if (e.key === "Enter" || e.key === " ") {
          if (!this.conceptModal.classList.contains("hidden")) {
            e.preventDefault();
            this.btnConceptClose.click();
          } else if (!this.mentorActions.classList.contains("hidden") && !this.mentorBar.classList.contains("hidden")) {
            e.preventDefault();
            this.btnMentorNext.click();
          }
        }
      });
    }
    setReady(muted) {
      this.btnStart.disabled = false;
      this.btnStart.textContent = "Start Expedition";
      this.setMutedLabel(muted);
    }
    setMutedLabel(muted) {
      this.btnMute.textContent = muted ? "Sound: Off" : "Sound: On";
    }
    showTitle() {
      this.titleScreen.classList.remove("hidden");
      this.hudBar.classList.add("hidden");
      this.objectiveBanner.classList.add("hidden");
      this.mentorBar.classList.add("hidden");
      this.conceptModal.classList.add("hidden");
      this.glossaryModal.classList.add("hidden");
      this.newspaperModal.classList.add("hidden");
    }
    hideTitle() {
      this.titleScreen.classList.add("hidden");
      this.hudBar.classList.remove("hidden");
      this.mentorBar.classList.remove("hidden");
    }
    resetUnlockedConcepts() {
      this.unlockedConcepts.clear();
    }
    updateHud(state, objective) {
      this.hudScore.textContent = `Score: ${state.score}`;
      if (state.phase === "tutorial") {
        this.hudPhase.textContent = "TUTORIAL \xB7 BRIEFING";
        this.hudProgress.textContent = `Step ${Math.min(state.tutorialStep + 1, 3)} / 3`;
        this.objectiveBanner.classList.add("hidden");
      } else if (state.phase === "clues") {
        this.hudPhase.textContent = "PHASE I \xB7 CLUES";
        this.hudProgress.textContent = `Clues: ${state.cluesMatched} / ${state.totalClues}`;
        this.objectiveBanner.classList.remove("hidden");
        this.objectiveText.textContent = objective;
      } else if (state.phase === "sonar") {
        this.hudPhase.textContent = "PHASE II \xB7 SONAR";
        this.hudProgress.textContent = `Profiles: ${state.sonarCompleted} / ${state.totalSonar}`;
        this.objectiveBanner.classList.remove("hidden");
        this.objectiveText.textContent = objective;
      } else if (state.phase === "finale") {
        this.hudPhase.textContent = "1957 \xB7 VINDICATED";
        this.hudProgress.textContent = "Rift Mapped!";
        this.objectiveBanner.classList.add("hidden");
      }
    }
    setMentorMessage(tag, text, buttonLabel) {
      this.mentorBar.classList.remove("hidden");
      this.mentorTag.textContent = tag;
      this.mentorText.textContent = text;
      if (buttonLabel) {
        this.mentorActions.classList.remove("hidden");
        this.btnMentorNext.textContent = buttonLabel;
      } else {
        this.mentorActions.classList.add("hidden");
      }
    }
    showConceptModal(card) {
      this.unlockedConcepts.add(card.id);
      this.conceptEra.textContent = card.era;
      this.conceptBadge.textContent = card.badge;
      this.conceptTitle.textContent = card.title;
      this.conceptBody.textContent = card.body;
      this.conceptRealWorld.textContent = card.realWorld;
      this.conceptModal.classList.remove("hidden");
    }
    hideConceptModal() {
      this.conceptModal.classList.add("hidden");
    }
    isConceptModalOpen() {
      return !this.conceptModal.classList.contains("hidden");
    }
    showNewspaperFinale(state) {
      this.finalClues.textContent = `${state.cluesMatched} / ${state.totalClues}`;
      this.finalObjections.textContent = `${state.objectionsCleared}`;
      this.finalSonar.textContent = `${state.sonarCompleted} / ${state.totalSonar}`;
      this.finalScore.textContent = `${state.score}`;
      this.objectiveBanner.classList.add("hidden");
      this.mentorBar.classList.add("hidden");
      this.newspaperModal.classList.remove("hidden");
    }
    hideNewspaperFinale() {
      this.newspaperModal.classList.add("hidden");
    }
    getPhaseLabel(phase) {
      return phase;
    }
    renderGlossary() {
      this.glossaryList.innerHTML = "";
      for (const id of CONCEPT_ORDER) {
        const card = CONCEPT_CARDS[id];
        const unlocked = this.unlockedConcepts.has(id);
        const item = document.createElement("div");
        item.className = `glossary-item${unlocked ? "" : " locked"}`;
        const title = document.createElement("div");
        title.className = "glossary-item-title";
        title.textContent = unlocked ? `${card.title} (${card.era})` : "??? \u2014 Keep charting to unlock";
        const desc = document.createElement("div");
        desc.className = "glossary-item-desc";
        desc.textContent = unlocked ? card.body : "Continue matching continental clues and tracing sonar profiles to add this term to your field guide.";
        item.appendChild(title);
        item.appendChild(desc);
        this.glossaryList.appendChild(item);
      }
    }
  };

  // src/main.ts
  async function bootstrap() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const soundMgr = new SoundManager();
    void soundMgr.preload();
    const scene = new CartographyScene();
    const hud = new HudController({
      onStart: () => scene.startExpedition(),
      onMentorNext: () => scene.advanceTutorial(),
      onConceptClose: () => scene.onConceptModalClosed(),
      onToggleMute: () => soundMgr.toggleMute(),
      onPlayAgain: () => scene.startExpedition(),
      onUiClick: () => soundMgr.playUiClick()
    });
    scene.configure(soundMgr, hud);
    const parent = document.getElementById("game-canvas-wrap") ?? void 0;
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#0f2036",
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      scene: [scene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          scene.setPaused(true);
        });
        canvas.addEventListener("webglcontextrestored", () => {
          scene.setPaused(false);
        });
      }
    });
    window.game = {
      get state() {
        return scene.getSnapshot();
      },
      sim(seconds) {
        scene.sim(seconds);
      },
      pause() {
        scene.setPaused(true);
      },
      resume() {
        scene.setPaused(false);
      },
      startExpedition() {
        scene.startExpedition();
      },
      triggerPhaseForTest(phase) {
        scene.triggerPhaseForTest(phase);
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXdwNUFWUy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8vc291bmRNYW5hZ2VyLnRzIiwgIi4uL3NyYy9zY2VuZXMvQ2FydG9ncmFwaHlTY2VuZS50cyIsICIuLi9zcmMvZGF0YS9zY2llbmNlRGF0YS50cyIsICIuLi9zcmMvdWkvSHVkQ29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBTb3VuZE1hbmFnZXIgfSBmcm9tICcuL2F1ZGlvL3NvdW5kTWFuYWdlcic7XG5pbXBvcnQgeyBDYXJ0b2dyYXBoeVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQ2FydG9ncmFwaHlTY2VuZSc7XG5pbXBvcnQgeyBHYW1lUGhhc2UsIEdhbWVTdGF0ZVNuYXBzaG90IH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi91aS9IdWRDb250cm9sbGVyJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICB0cnkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9IGNhdGNoIHtcbiAgICAvLyBGYWxsYmFjayBncmFjZWZ1bGx5IGlmIGZvbnRzIEFQSSBpcyB1bmF2YWlsYWJsZVxuICB9XG5cbiAgY29uc3Qgc291bmRNZ3IgPSBuZXcgU291bmRNYW5hZ2VyKCk7XG4gIHZvaWQgc291bmRNZ3IucHJlbG9hZCgpO1xuXG4gIGNvbnN0IHNjZW5lID0gbmV3IENhcnRvZ3JhcGh5U2NlbmUoKTtcblxuICBjb25zdCBodWQgPSBuZXcgSHVkQ29udHJvbGxlcih7XG4gICAgb25TdGFydDogKCkgPT4gc2NlbmUuc3RhcnRFeHBlZGl0aW9uKCksXG4gICAgb25NZW50b3JOZXh0OiAoKSA9PiBzY2VuZS5hZHZhbmNlVHV0b3JpYWwoKSxcbiAgICBvbkNvbmNlcHRDbG9zZTogKCkgPT4gc2NlbmUub25Db25jZXB0TW9kYWxDbG9zZWQoKSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IHNvdW5kTWdyLnRvZ2dsZU11dGUoKSxcbiAgICBvblBsYXlBZ2FpbjogKCkgPT4gc2NlbmUuc3RhcnRFeHBlZGl0aW9uKCksXG4gICAgb25VaUNsaWNrOiAoKSA9PiBzb3VuZE1nci5wbGF5VWlDbGljaygpLFxuICB9KTtcblxuICBzY2VuZS5jb25maWd1cmUoc291bmRNZ3IsIGh1ZCk7XG5cbiAgY29uc3QgcGFyZW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY2FudmFzLXdyYXAnKSA/PyB1bmRlZmluZWQ7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50LFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGYyMDM2JyxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHNjZW5lLnNldFBhdXNlZCh0cnVlKTtcbiAgICAgIH0pO1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dHJlc3RvcmVkJywgKCkgPT4ge1xuICAgICAgICBzY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBEZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgYXV0b21hdGVkIGluc3BlY3Rpb24gJiBwbGF5dGVzdGluZ1xuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgICAgcmV0dXJuIHNjZW5lLmdldFNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgICBzY2VuZS5zaW0oc2Vjb25kcyk7XG4gICAgfSxcbiAgICBwYXVzZSgpOiB2b2lkIHtcbiAgICAgIHNjZW5lLnNldFBhdXNlZCh0cnVlKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpOiB2b2lkIHtcbiAgICAgIHNjZW5lLnNldFBhdXNlZChmYWxzZSk7XG4gICAgfSxcbiAgICBzdGFydEV4cGVkaXRpb24oKTogdm9pZCB7XG4gICAgICBzY2VuZS5zdGFydEV4cGVkaXRpb24oKTtcbiAgICB9LFxuICAgIHRyaWdnZXJQaGFzZUZvclRlc3QocGhhc2U6IEdhbWVQaGFzZSk6IHZvaWQge1xuICAgICAgc2NlbmUudHJpZ2dlclBoYXNlRm9yVGVzdChwaGFzZSk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBTb3VuZE1hbmFnZXIge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzYsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2NoYXJ0aW5nX3RoZV9yaWZ0X211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fY2FydG9ncmFwaHkubXAzJyxcbiAgICAgIHBlbjogJ2Fzc2V0cy9hdWRpby9zZnhfcGVuX3NjcmF0Y2gud2F2JyxcbiAgICAgIG1hdGNoOiAnYXNzZXRzL2F1ZGlvL3NmeF9tYXRjaF9jaGltZS53YXYnLFxuICAgICAgb2JqZWN0aW9uOiAnYXNzZXRzL2F1ZGlvL3NmeF9vYmplY3Rpb25fYWxlcnQud2F2JyxcbiAgICAgIHN0YW1wOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdGFtcF9jbGVhci53YXYnLFxuICAgICAgc29uYXI6ICdhc3NldHMvYXVkaW8vc2Z4X3NvbmFyX3Bpbmcud2F2JyxcbiAgICAgIHJpZnQ6ICdhc3NldHMvYXVkaW8vc2Z4X3JpZnRfcmV2ZWFsLndhdicsXG4gICAgICBmYW5mYXJlOiAnYXNzZXRzL2F1ZGlvL3NmeF9uZXdzcGFwZXJfZmFuZmFyZS53YXYnLFxuICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X3VpX2NsaWNrLndhdicsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9jaygpLnRoZW4oKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBwdWJsaWMgcGxheVVpQ2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjU1LCBqaXR0ZXI6IDAuMDQgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVBlblNjcmF0Y2goKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwZW4nLCB7IHZvbHVtZTogMC41NSwgaml0dGVyOiAwLjA4LCBtaW5HYXBNczogMTIwIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlNYXRjaENoaW1lKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnbWF0Y2gnLCB7IHZvbHVtZTogMC43NSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5T2JqZWN0aW9uQWxlcnQoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdvYmplY3Rpb24nLCB7IHZvbHVtZTogMC42OCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U3RhbXBDbGVhcigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3N0YW1wJywgeyB2b2x1bWU6IDAuNzggfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVNvbmFyUGluZyhwaXRjaEJvb3N0ID0gMSk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc29uYXInLCB7IHZvbHVtZTogMC42MiwgcmF0ZTogcGl0Y2hCb29zdCwgbWluR2FwTXM6IDcwIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlSaWZ0UmV2ZWFsKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncmlmdCcsIHsgdm9sdW1lOiAwLjggfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheU5ld3NwYXBlckZhbmZhcmUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdmYW5mYXJlJywgeyB2b2x1bWU6IDAuODIgfSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBTb3VuZE1hbmFnZXIgfSBmcm9tICcuLi9hdWRpby9zb3VuZE1hbmFnZXInO1xuaW1wb3J0IHtcbiAgQ0xVRV9ERUZJTklUSU9OUyxcbiAgQ09OQ0VQVF9DQVJEUyxcbiAgU0tFUFRJQ19PQkpFQ1RJT05TLFxuICBTT05BUl9UUkFOU0VDVFMsXG4gIFRVVE9SSUFMX1NURVBTLFxufSBmcm9tICcuLi9kYXRhL3NjaWVuY2VEYXRhJztcbmltcG9ydCB7IENsdWVEZWZpbml0aW9uLCBHYW1lUGhhc2UsIEdhbWVTdGF0ZVNuYXBzaG90LCBTa2VwdGljT2JqZWN0aW9uRGVmIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4uL3VpL0h1ZENvbnRyb2xsZXInO1xuXG5pbnRlcmZhY2UgQ2x1ZU5vZGUge1xuICBkZWY6IENsdWVEZWZpbml0aW9uO1xuICBtYXRjaGVkOiBib29sZWFuO1xuICBzb3VyY2VDb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHRhcmdldENvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgc291cmNlUmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgdGFyZ2V0UmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgc291cmNlUG9zOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH07XG4gIHRhcmdldFBvczogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9O1xufVxuXG5pbnRlcmZhY2UgQWN0aXZlT2JqZWN0aW9uIHtcbiAgZGVmOiBTa2VwdGljT2JqZWN0aW9uRGVmO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICB3b2JibGVQaGFzZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU29uYXJTdGF0aW9uIHtcbiAgaW5kZXg6IG51bWJlcjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGRlcHRoOiBudW1iZXI7XG4gIHNvdW5kZWQ6IGJvb2xlYW47XG4gIGRvdDogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgaGFsbzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbn1cblxuZXhwb3J0IGNsYXNzIENhcnRvZ3JhcGh5U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNvdW5kTWdyITogU291bmRNYW5hZ2VyO1xuICBwcml2YXRlIGh1ZCE6IEh1ZENvbnRyb2xsZXI7XG5cbiAgLy8gQ29yZSBzdGF0ZVxuICBwcml2YXRlIHBoYXNlOiBHYW1lUGhhc2UgPSAndGl0bGUnO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBsaXZlcyA9IDM7XG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwID0gMDtcbiAgcHJpdmF0ZSBjbHVlc01hdGNoZWQgPSAwO1xuICBwcml2YXRlIG9iamVjdGlvbnNDbGVhcmVkID0gMDtcbiAgcHJpdmF0ZSBzb25hckNvbXBsZXRlZCA9IDA7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgc2ltVGltZSA9IDA7XG5cbiAgLy8gQ29uY2VwdCBtb2RhbCBxdWV1ZVxuICBwcml2YXRlIHNob3duQ29uY2VwdHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSBjb25jZXB0UXVldWU6IHN0cmluZ1tdID0gW107XG4gIHByaXZhdGUgYWN0aXZlQ29uY2VwdElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwZW5kaW5nQWZ0ZXJDb25jZXB0OiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICAvLyBNYXAgJiB2aXN1YWwgbGF5ZXJzXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBncmlkR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgd2FzaEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGJyaWRnZUdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGRyYWdHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSByaWZ0R3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcHJvZmlsZVN0cmlwR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcHJvZmlsZVN0cmlwTGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG5cbiAgcHJpdmF0ZSBzb3V0aEFtZXJpY2EhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYWZyaWNhITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNhTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBhZkxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY29tcGFzc1Jvc2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG5cbiAgLy8gUGhhc2UgMSBDbHVlICYgT2JqZWN0aW9uIHN0YXRlXG4gIHByaXZhdGUgY2x1ZU5vZGVzOiBDbHVlTm9kZVtdID0gW107XG4gIHByaXZhdGUgZHJhZ2dpbmdDbHVlOiBDbHVlTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNlbGVjdGVkQ2x1ZTogQ2x1ZU5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnUG9pbnRlclBvcyA9IHsgeDogMCwgeTogMCB9O1xuXG4gIHByaXZhdGUgYWN0aXZlT2JqZWN0aW9uOiBBY3RpdmVPYmplY3Rpb24gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBvYmplY3Rpb25JbmRleCA9IDA7XG4gIHByaXZhdGUgb2JqZWN0aW9uVGltZXIgPSAwO1xuICBwcml2YXRlIGZsb2F0aW5nQmFubmVyczogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcltdID0gW107XG5cbiAgLy8gUGhhc2UgMiBTb25hciBzdGF0ZVxuICBwcml2YXRlIHNvbmFyU3RhdGlvbnM6IFNvbmFyU3RhdGlvbltdID0gW107XG4gIHByaXZhdGUgc29uYXJDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHNvbmFyVHJhY2luZyA9IGZhbHNlO1xuICBwcml2YXRlIGNvbXBsZXRlZFRyYW5zZWN0UGF0aHM6IEFycmF5PHsgcG9pbnRzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+OyByaWZ0UG9pbnQ6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB9PiA9IFtdO1xuICBwcml2YXRlIG1hZ21hUGFydGljbGVzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyOyB2eDogbnVtYmVyOyB2eTogbnVtYmVyOyBsaWZlOiBudW1iZXI7IG1heExpZmU6IG51bWJlcjsgcmFkaXVzOiBudW1iZXIgfT4gPSBbXTtcbiAgcHJpdmF0ZSBpbmtQYXJ0aWNsZXM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHZ4OiBudW1iZXI7IHZ5OiBudW1iZXI7IGxpZmU6IG51bWJlcjsgbWF4TGlmZTogbnVtYmVyOyByYWRpdXM6IG51bWJlcjsgY29sb3I6IG51bWJlciB9PiA9IFtdO1xuICBwcml2YXRlIHBhcnRpY2xlR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgLy8gTGF5b3V0IG1ldHJpY3NcbiAgcHJpdmF0ZSBsYXlvdXQgPSB7XG4gICAgdzogMTI4MCxcbiAgICBoOiA3MjAsXG4gICAgbWFwTGVmdDogNDAsXG4gICAgbWFwUmlnaHQ6IDEyNDAsXG4gICAgbWFwVG9wOiA4OCxcbiAgICBtYXBCb3R0b206IDU5MCxcbiAgICBzYVg6IDM0MCxcbiAgICBzYVk6IDM0MCxcbiAgICBhZlg6IDkyMCxcbiAgICBhZlk6IDM0MCxcbiAgICBjb250aW5lbnRTY2FsZTogMC43MixcbiAgICBkcmlmdFByb2dyZXNzOiAwLCAvLyAwLi4xIGNsb3NlcyB0aGUgZ2FwIGluIFBoYXNlIDFcbiAgICBzb25hclNwcmVhZDogMCwgLy8gMC4uMSBzcHJlYWRzIHNsaWdodGx5IGluIFBoYXNlIDIgdG8gc2hvd2Nhc2UgdGhlIHJpZnRcbiAgfTtcblxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdDYXJ0b2dyYXBoeVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjb25maWd1cmUoc291bmRNZ3I6IFNvdW5kTWFuYWdlciwgaHVkOiBIdWRDb250cm9sbGVyKTogdm9pZCB7XG4gICAgdGhpcy5zb3VuZE1nciA9IHNvdW5kTWdyO1xuICAgIHRoaXMuaHVkID0gaHVkO1xuICB9XG5cbiAgcHVibGljIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5waGFzZSA9ICd0aXRsZSc7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5saXZlcyA9IDM7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAwO1xuICAgIHRoaXMuY2x1ZXNNYXRjaGVkID0gMDtcbiAgICB0aGlzLm9iamVjdGlvbnNDbGVhcmVkID0gMDtcbiAgICB0aGlzLnNvbmFyQ29tcGxldGVkID0gMDtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2ltVGltZSA9IDA7XG5cbiAgICB0aGlzLnNob3duQ29uY2VwdHMuY2xlYXIoKTtcbiAgICB0aGlzLmNvbmNlcHRRdWV1ZSA9IFtdO1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdElkID0gbnVsbDtcbiAgICB0aGlzLnBlbmRpbmdBZnRlckNvbmNlcHQgPSBudWxsO1xuXG4gICAgdGhpcy5jbHVlTm9kZXMgPSBbXTtcbiAgICB0aGlzLmRyYWdnaW5nQ2x1ZSA9IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZENsdWUgPSBudWxsO1xuICAgIHRoaXMuYWN0aXZlT2JqZWN0aW9uID0gbnVsbDtcbiAgICB0aGlzLm9iamVjdGlvbkluZGV4ID0gMDtcbiAgICB0aGlzLm9iamVjdGlvblRpbWVyID0gMDtcbiAgICB0aGlzLmZsb2F0aW5nQmFubmVycyA9IFtdO1xuXG4gICAgdGhpcy5zb25hclN0YXRpb25zID0gW107XG4gICAgdGhpcy5zb25hclRyYWNpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmNvbXBsZXRlZFRyYW5zZWN0UGF0aHMgPSBbXTtcbiAgICB0aGlzLm1hZ21hUGFydGljbGVzID0gW107XG4gICAgdGhpcy5pbmtQYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLnByb2ZpbGVTdHJpcExhYmVscyA9IFtdO1xuICAgIHRoaXMubGF5b3V0LmRyaWZ0UHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMubGF5b3V0LnNvbmFyU3ByZWFkID0gMDtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnb2NlYW5fY2hhcnQnLCAnYXNzZXRzL2JhY2tncm91bmRzL29jZWFuX2NoYXJ0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc291dGhfYW1lcmljYScsICdhc3NldHMvc3ByaXRlcy9zb3V0aF9hbWVyaWNhLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYWZyaWNhJywgJ2Fzc2V0cy9zcHJpdGVzL2FmcmljYS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NvbXBhc3Nfcm9zZScsICdhc3NldHMvc3ByaXRlcy9jb21wYXNzX3Jvc2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkYXRhX3NlYWwnLCAnYXNzZXRzL3Nwcml0ZXMvZGF0YV9zZWFsLnBuZycpO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnY2x1ZV9pY29ucycsICdhc3NldHMvc3ByaXRlcy9jbHVlX2ljb25zXzR4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiAyNTYsXG4gICAgICBmcmFtZUhlaWdodDogMjU2LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyAxLiBCYWNrZ3JvdW5kIG9jZWFuIGNoYXJ0XG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ29jZWFuX2NoYXJ0Jykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIDIuIENhcnRvZ3JhcGhpYyBncmlkICYgd2F0ZXJjb2xvciB3YXNoZXNcbiAgICB0aGlzLmdyaWRHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy53YXNoR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQpO1xuICAgIHRoaXMucmlmdEdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLmJyaWRnZUdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMik7XG4gICAgdGhpcy5kcmFnR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDI4KTtcbiAgICB0aGlzLnBhcnRpY2xlR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMyKTtcblxuICAgIC8vIDMuIENvbnRpbmVudHMgKFNvdXRoIEFtZXJpY2EgJiBBZnJpY2EpXG4gICAgdGhpcy5zb3V0aEFtZXJpY2EgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc291dGhfYW1lcmljYScpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMTApO1xuICAgIHRoaXMuYWZyaWNhID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2FmcmljYScpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy5zYUxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTT1VUSCBBTUVSSUNBJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzJjMWQxMScsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMjQ2LCAyMzgsIDIyMCwgMC44MiknLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDIgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDExKTtcblxuICAgIHRoaXMuYWZMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQUZSSUNBJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzJjMWQxMScsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMjQ2LCAyMzgsIDIyMCwgMC44MiknLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDIgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDExKTtcblxuICAgIC8vIDQuIENvbXBhc3MgUm9zZVxuICAgIHRoaXMuY29tcGFzc1Jvc2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnY29tcGFzc19yb3NlJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCg5KS5zZXRBbHBoYSgwLjg2KTtcblxuICAgIC8vIDUuIFNvbmFyIGNvbnRhaW5lciAmIGJhdGh5bWV0cmljIHByb2ZpbGUgY3Jvc3Mtc2VjdGlvbiBzdHJpcFxuICAgIHRoaXMuc29uYXJDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTgpO1xuICAgIHRoaXMucHJvZmlsZVN0cmlwR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDI0KTtcblxuICAgIC8vIDYuIFBvaW50ZXIgbGlzdGVuZXJzIGZvciBkcmFnLXRvLW1hdGNoICYgc29uYXIgdHJhY2luZ1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLmRyYWdQb2ludGVyUG9zLnggPSBwb2ludGVyLng7XG4gICAgICB0aGlzLmRyYWdQb2ludGVyUG9zLnkgPSBwb2ludGVyLnk7XG5cbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnY2x1ZXMnICYmIHRoaXMuZHJhZ2dpbmdDbHVlICYmICF0aGlzLmlzSW5wdXRCbG9ja2VkKCkpIHtcbiAgICAgICAgaWYgKE1hdGgucmFuZG9tKCkgPCAwLjI1KSB7XG4gICAgICAgICAgdGhpcy5zb3VuZE1nci5wbGF5UGVuU2NyYXRjaCgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdzb25hcicgJiYgcG9pbnRlci5pc0Rvd24gJiYgIXRoaXMuaXNJbnB1dEJsb2NrZWQoKSkge1xuICAgICAgICB0aGlzLnNvbmFyVHJhY2luZyA9IHRydWU7XG4gICAgICAgIHRoaXMuY2hlY2tTb25hclBvaW50ZXJIaXQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHRoaXMuc291bmRNZ3IudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuZHJhZ1BvaW50ZXJQb3MueCA9IHBvaW50ZXIueDtcbiAgICAgIHRoaXMuZHJhZ1BvaW50ZXJQb3MueSA9IHBvaW50ZXIueTtcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnc29uYXInICYmICF0aGlzLmlzSW5wdXRCbG9ja2VkKCkpIHtcbiAgICAgICAgdGhpcy5zb25hclRyYWNpbmcgPSB0cnVlO1xuICAgICAgICB0aGlzLmNoZWNrU29uYXJQb2ludGVySGl0KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdjbHVlcycgJiYgdGhpcy5kcmFnZ2luZ0NsdWUpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVDbHVlRHJvcChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICB9XG4gICAgICB0aGlzLnNvbmFyVHJhY2luZyA9IGZhbHNlO1xuICAgIH0pO1xuXG4gICAgLy8gNy4gUmVzcG9uc2l2ZSBsYXlvdXQgKyBzYWZlIHNodXRkb3duIGNsZWFudXBcbiAgICB0aGlzLmxheW91dFNjZW5lKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0U2NlbmUoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIEVuYWJsZSBUaXRsZSBTY3JlZW4gU3RhcnQgQ1RBIG5vdyB0aGF0IHNjZW5lIGlzIGxpdmVcbiAgICB0aGlzLmh1ZC5zZXRSZWFkeSh0aGlzLnNvdW5kTWdyLmlzTXV0ZWQoKSk7XG4gICAgdGhpcy5odWQuc2hvd1RpdGxlKCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwdWJsaWMgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXAgPSAxIC8gNjA7XG4gICAgbGV0IHJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHNlY29uZHMpO1xuICAgIHdoaWxlIChyZW1haW5pbmcgPiAwKSB7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKHN0ZXAsIHJlbWFpbmluZyk7XG4gICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIHJlbWFpbmluZyAtPSBkdDtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0UGF1c2VkKHZhbDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gdmFsO1xuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBhbmNob3IgPSB0aGlzLmRyYWdnaW5nQ2x1ZVxuICAgICAgPyB7IHg6IE1hdGgucm91bmQodGhpcy5kcmFnUG9pbnRlclBvcy54KSwgeTogTWF0aC5yb3VuZCh0aGlzLmRyYWdQb2ludGVyUG9zLnkpIH1cbiAgICAgIDogeyB4OiBNYXRoLnJvdW5kKCh0aGlzLmxheW91dC5zYVggKyB0aGlzLmxheW91dC5hZlgpICogMC41KSwgeTogTWF0aC5yb3VuZCh0aGlzLmxheW91dC5zYVkpIH07XG5cbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnBoYXNlID09PSAndGl0bGUnID8gJ3RpdGxlJyA6IHRoaXMucGhhc2UgPT09ICdmaW5hbGUnID8gJ2dhbWVvdmVyJyA6ICdwbGF5aW5nJyxcbiAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIGNsdWVzTWF0Y2hlZDogdGhpcy5jbHVlc01hdGNoZWQsXG4gICAgICB0b3RhbENsdWVzOiBDTFVFX0RFRklOSVRJT05TLmxlbmd0aCxcbiAgICAgIG9iamVjdGlvbnNDbGVhcmVkOiB0aGlzLm9iamVjdGlvbnNDbGVhcmVkLFxuICAgICAgc29uYXJDb21wbGV0ZWQ6IHRoaXMuc29uYXJDb21wbGV0ZWQsXG4gICAgICB0b3RhbFNvbmFyOiBTT05BUl9UUkFOU0VDVFMubGVuZ3RoLFxuICAgICAgdHV0b3JpYWxTdGVwOiB0aGlzLnR1dG9yaWFsU3RlcCxcbiAgICAgIG1vZGFsT3BlbjogdGhpcy5odWQ/LmlzQ29uY2VwdE1vZGFsT3BlbigpID8/IGZhbHNlLFxuICAgICAgbXV0ZWQ6IHRoaXMuc291bmRNZ3I/LmlzTXV0ZWQoKSA/PyBmYWxzZSxcbiAgICAgIHBsYXllcjogYW5jaG9yLFxuICAgIH07XG4gIH1cblxuICAvLyAtLS0tLS0tLS0tIFB1YmxpYyBGbG93IEFjdGlvbnMgLS0tLS0tLS0tLVxuXG4gIHB1YmxpYyBzdGFydEV4cGVkaXRpb24oKTogdm9pZCB7XG4gICAgdGhpcy5zb3VuZE1nci51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuaHVkLnJlc2V0VW5sb2NrZWRDb25jZXB0cygpO1xuICAgIHRoaXMuaHVkLmhpZGVUaXRsZSgpO1xuICAgIHRoaXMuaHVkLmhpZGVOZXdzcGFwZXJGaW5hbGUoKTtcbiAgICB0aGlzLmNsZWFyRHluYW1pY0VudGl0aWVzKCk7XG5cbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxpdmVzID0gMztcbiAgICB0aGlzLmNsdWVzTWF0Y2hlZCA9IDA7XG4gICAgdGhpcy5vYmplY3Rpb25zQ2xlYXJlZCA9IDA7XG4gICAgdGhpcy5zb25hckNvbXBsZXRlZCA9IDA7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAwO1xuICAgIHRoaXMub2JqZWN0aW9uSW5kZXggPSAwO1xuICAgIHRoaXMub2JqZWN0aW9uVGltZXIgPSAwO1xuICAgIHRoaXMuc2hvd25Db25jZXB0cy5jbGVhcigpO1xuICAgIHRoaXMuY29uY2VwdFF1ZXVlID0gW107XG4gICAgdGhpcy5hY3RpdmVDb25jZXB0SWQgPSBudWxsO1xuICAgIHRoaXMucGVuZGluZ0FmdGVyQ29uY2VwdCA9IG51bGw7XG4gICAgdGhpcy5jb21wbGV0ZWRUcmFuc2VjdFBhdGhzID0gW107XG4gICAgdGhpcy5sYXlvdXQuZHJpZnRQcm9ncmVzcyA9IDA7XG4gICAgdGhpcy5sYXlvdXQuc29uYXJTcHJlYWQgPSAwO1xuXG4gICAgdGhpcy5waGFzZSA9ICd0dXRvcmlhbCc7XG4gICAgdGhpcy5sYXlvdXRTY2VuZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5zaG93Q3VycmVudFR1dG9yaWFsU3RlcCgpO1xuICB9XG5cbiAgcHVibGljIGFkdmFuY2VUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3R1dG9yaWFsJykgcmV0dXJuO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwICs9IDE7XG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwIDwgVFVUT1JJQUxfU1RFUFMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnNob3dDdXJyZW50VHV0b3JpYWxTdGVwKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYmVnaW5QaGFzZTFDbHVlcygpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBvbkNvbmNlcHRNb2RhbENsb3NlZCgpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZUNvbmNlcHRJZCA9IG51bGw7XG4gICAgaWYgKHRoaXMuY29uY2VwdFF1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICAgIGNvbnN0IG5leHRJZCA9IHRoaXMuY29uY2VwdFF1ZXVlLnNoaWZ0KCkhO1xuICAgICAgdGhpcy5wcmVzZW50Q29uY2VwdChuZXh0SWQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy5wZW5kaW5nQWZ0ZXJDb25jZXB0KSB7XG4gICAgICBjb25zdCBjYiA9IHRoaXMucGVuZGluZ0FmdGVyQ29uY2VwdDtcbiAgICAgIHRoaXMucGVuZGluZ0FmdGVyQ29uY2VwdCA9IG51bGw7XG4gICAgICBjYigpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyUGhhc2VGb3JUZXN0KHRhcmdldFBoYXNlOiBHYW1lUGhhc2UpOiB2b2lkIHtcbiAgICBpZiAodGFyZ2V0UGhhc2UgPT09ICdjbHVlcycpIHtcbiAgICAgIHRoaXMuaHVkLmhpZGVUaXRsZSgpO1xuICAgICAgdGhpcy5odWQuaGlkZUNvbmNlcHRNb2RhbCgpO1xuICAgICAgdGhpcy5iZWdpblBoYXNlMUNsdWVzKHRydWUpO1xuICAgIH0gZWxzZSBpZiAodGFyZ2V0UGhhc2UgPT09ICdzb25hcicpIHtcbiAgICAgIHRoaXMuaHVkLmhpZGVUaXRsZSgpO1xuICAgICAgdGhpcy5odWQuaGlkZUNvbmNlcHRNb2RhbCgpO1xuICAgICAgdGhpcy5jbHVlc01hdGNoZWQgPSBDTFVFX0RFRklOSVRJT05TLmxlbmd0aDtcbiAgICAgIHRoaXMuYmVnaW5QaGFzZTJTb25hcih0cnVlKTtcbiAgICB9IGVsc2UgaWYgKHRhcmdldFBoYXNlID09PSAnZmluYWxlJykge1xuICAgICAgdGhpcy5odWQuaGlkZVRpdGxlKCk7XG4gICAgICB0aGlzLmh1ZC5oaWRlQ29uY2VwdE1vZGFsKCk7XG4gICAgICB0aGlzLmNsdWVzTWF0Y2hlZCA9IENMVUVfREVGSU5JVElPTlMubGVuZ3RoO1xuICAgICAgdGhpcy5zb25hckNvbXBsZXRlZCA9IFNPTkFSX1RSQU5TRUNUUy5sZW5ndGg7XG4gICAgICB0aGlzLmVudGVyRmluYWxlKCk7XG4gICAgfVxuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSBQaGFzZSBUcmFuc2l0aW9ucyAtLS0tLS0tLS0tXG5cbiAgcHJpdmF0ZSBzaG93Q3VycmVudFR1dG9yaWFsU3RlcCgpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbdGhpcy50dXRvcmlhbFN0ZXBdO1xuICAgIHRoaXMuaHVkLnNldE1lbnRvck1lc3NhZ2Uoc3RlcC50YWcsIHN0ZXAudGV4dCwgc3RlcC5idXR0b25MYWJlbCk7XG4gICAgdGhpcy5odWQudXBkYXRlSHVkKHRoaXMuZ2V0U25hcHNob3QoKSwgJycpO1xuICB9XG5cbiAgcHJpdmF0ZSBiZWdpblBoYXNlMUNsdWVzKHNraXBNb2RhbCA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5waGFzZSA9ICdjbHVlcyc7XG4gICAgdGhpcy5jbGVhckR5bmFtaWNFbnRpdGllcygpO1xuICAgIHRoaXMuY3JlYXRlQ2x1ZU5vZGVzKCk7XG4gICAgdGhpcy5vYmplY3Rpb25UaW1lciA9IDUuNTtcblxuICAgIHRoaXMuaHVkLnNldE1lbnRvck1lc3NhZ2UoXG4gICAgICAnUEhBU0UgSSBcdTAwQjcgV0VHRU5FUlxcJ1MgUFVaWkxFJyxcbiAgICAgICdEcmFnIGEgZ2xvd2luZyBzcGVjaW1lbiBtZWRhbGxpb24gZnJvbSBTb3V0aCBBbWVyaWNhIHRvIGl0cyBtYXRjaGluZyBzaXRlIGluIEFmcmljYSAob3IgdGFwIHNvdXJjZSwgdGhlbiB0YXJnZXQpLicsXG4gICAgICBudWxsXG4gICAgKTtcbiAgICB0aGlzLmh1ZC51cGRhdGVIdWQodGhpcy5nZXRTbmFwc2hvdCgpLCAnRHJhZyBtYXRjaGluZyBmb3NzaWwgJiByb2NrIGNsdWVzIGFjcm9zcyB0aGUgQXRsYW50aWMnKTtcbiAgICB0aGlzLmxheW91dFNjZW5lKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIGlmICghc2tpcE1vZGFsKSB7XG4gICAgICB0aGlzLnF1ZXVlQ29uY2VwdCgnY29udGluZW50YWxfZHJpZnQnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJlZ2luUGhhc2UyU29uYXIoc2tpcE1vZGFsID0gZmFsc2UpOiB2b2lkIHtcbiAgICB0aGlzLnBoYXNlID0gJ3NvbmFyJztcbiAgICB0aGlzLmNsZWFyUGhhc2UxT2JqZWN0cygpO1xuICAgIHRoaXMuc29uYXJDb21wbGV0ZWQgPSAwO1xuICAgIHRoaXMuY29tcGxldGVkVHJhbnNlY3RQYXRocyA9IFtdO1xuXG4gICAgdGhpcy5sYXlvdXQuZHJpZnRQcm9ncmVzcyA9IDAuMTI7XG4gICAgdGhpcy5sYXlvdXQuc29uYXJTcHJlYWQgPSAxO1xuICAgIHRoaXMucG9zaXRpb25Db250aW5lbnRzQW5kQ2x1ZXMoKTtcbiAgICB0aGlzLnNwYXduQ3VycmVudFNvbmFyVHJhbnNlY3QoKTtcblxuICAgIHRoaXMuaHVkLnNldE1lbnRvck1lc3NhZ2UoXG4gICAgICAnUEhBU0UgSUkgXHUwMEI3IFNPTkFSIFBST0ZJTEVTJyxcbiAgICAgICdUcmFjZSBhY3Jvc3MgdGhlIGdsb3dpbmcgQXRsYW50aWMgc291bmRpbmcgc3RhdGlvbnMgZnJvbSB3ZXN0IHRvIGVhc3QgdG8gcGxvdCBteSBoYW5kLWRyYXduIG9jZWFuLWZsb29yIHNvbmFyIHByb2ZpbGUhJyxcbiAgICAgIG51bGxcbiAgICApO1xuICAgIHRoaXMuaHVkLnVwZGF0ZUh1ZCh0aGlzLmdldFNuYXBzaG90KCksICdUcmFjZSBhbG9uZyB0aGUgZ2xvd2luZyBzb25hciBzdGF0aW9ucyB0byBtYXAgdGhlIFJpZnQgVmFsbGV5Jyk7XG5cbiAgICBpZiAoIXNraXBNb2RhbCkge1xuICAgICAgdGhpcy5xdWV1ZUNvbmNlcHQoJ3NvbmFyX3JpZnQnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGVudGVyRmluYWxlKCk6IHZvaWQge1xuICAgIHRoaXMucGhhc2UgPSAnZmluYWxlJztcbiAgICB0aGlzLmNsZWFyU29uYXJTdGF0aW9ucygpO1xuICAgIHRoaXMuY2xlYXJQcm9maWxlU3RyaXAoKTtcbiAgICB0aGlzLnNvdW5kTWdyLnBsYXlOZXdzcGFwZXJGYW5mYXJlKCk7XG5cbiAgICAvLyBHZW50bHkgbGluayBTb3V0aCBBbWVyaWNhIGFuZCBBZnJpY2EgaW4gdHJpdW1waCBiZWhpbmQgdGhlIGdsb3dpbmcgbmV3c3BhcGVyXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMubGF5b3V0LFxuICAgICAgZHJpZnRQcm9ncmVzczogMC43MixcbiAgICAgIHNvbmFyU3ByZWFkOiAwLFxuICAgICAgZHVyYXRpb246IDkwMCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uVXBkYXRlOiAoKSA9PiB0aGlzLnBvc2l0aW9uQ29udGluZW50c0FuZENsdWVzKCksXG4gICAgfSk7XG5cbiAgICBjb25zdCBzbmFwID0gdGhpcy5nZXRTbmFwc2hvdCgpO1xuICAgIHRoaXMuaHVkLnVwZGF0ZUh1ZChzbmFwLCAnJyk7XG4gICAgdGhpcy5odWQuc2hvd05ld3NwYXBlckZpbmFsZShzbmFwKTtcbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0gRWR1Y2F0aW9uYWwgUG9wLVVwIFF1ZXVlIC0tLS0tLS0tLS1cblxuICBwcml2YXRlIHF1ZXVlQ29uY2VwdChjb25jZXB0SWQ6IHN0cmluZywgYWZ0ZXJDYWxsYmFjaz86ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zaG93bkNvbmNlcHRzLmhhcyhjb25jZXB0SWQpKSB7XG4gICAgICBpZiAoYWZ0ZXJDYWxsYmFjaykgYWZ0ZXJDYWxsYmFjaygpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnNob3duQ29uY2VwdHMuYWRkKGNvbmNlcHRJZCk7XG4gICAgaWYgKGFmdGVyQ2FsbGJhY2spIHtcbiAgICAgIHRoaXMucGVuZGluZ0FmdGVyQ29uY2VwdCA9IGFmdGVyQ2FsbGJhY2s7XG4gICAgfVxuICAgIGlmICh0aGlzLmFjdGl2ZUNvbmNlcHRJZCkge1xuICAgICAgdGhpcy5jb25jZXB0UXVldWUucHVzaChjb25jZXB0SWQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnByZXNlbnRDb25jZXB0KGNvbmNlcHRJZCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwcmVzZW50Q29uY2VwdChjb25jZXB0SWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGNhcmQgPSBDT05DRVBUX0NBUkRTW2NvbmNlcHRJZF07XG4gICAgaWYgKCFjYXJkKSByZXR1cm47XG4gICAgdGhpcy5hY3RpdmVDb25jZXB0SWQgPSBjb25jZXB0SWQ7XG4gICAgdGhpcy5odWQuc2hvd0NvbmNlcHRNb2RhbChjYXJkKTtcbiAgfVxuXG4gIHByaXZhdGUgaXNJbnB1dEJsb2NrZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMucGF1c2VkIHx8IHRoaXMuaHVkLmlzQ29uY2VwdE1vZGFsT3BlbigpO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSBQaGFzZSAxOiBDb250aW5lbnRhbCBDbHVlIE5vZGVzIC0tLS0tLS0tLS1cblxuICBwcml2YXRlIGNyZWF0ZUNsdWVOb2RlcygpOiB2b2lkIHtcbiAgICB0aGlzLmNsdWVOb2RlcyA9IFtdO1xuXG4gICAgZm9yIChjb25zdCBkZWYgb2YgQ0xVRV9ERUZJTklUSU9OUykge1xuICAgICAgLy8gU291cmNlIG1lZGFsbGlvbiBvbiBTb3V0aCBBbWVyaWNhXG4gICAgICBjb25zdCBzb3VyY2VDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjApO1xuICAgICAgY29uc3Qgc291cmNlUmluZyA9IHRoaXMuYWRkLmNpcmNsZSgwLCAwLCAyOSwgMHhmMmM5NmIsIDAuMjUpLnNldFN0cm9rZVN0eWxlKDMsIDB4ZjJjOTZiLCAwLjk1KTtcbiAgICAgIGNvbnN0IHNvdXJjZUljb24gPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnY2x1ZV9pY29ucycsIGRlZi5pY29uRnJhbWUpLnNldERpc3BsYXlTaXplKDUwLCA1MCk7XG4gICAgICBjb25zdCBzb3VyY2VMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDMyLCBkZWYuc2hvcnRMYWJlbCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZmRmNmU2JyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDE1LCAzMiwgNTQsIDAuODgpJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDUsIHk6IDIgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgICBzb3VyY2VDb250YWluZXIuYWRkKFtzb3VyY2VSaW5nLCBzb3VyY2VJY29uLCBzb3VyY2VMYWJlbF0pO1xuICAgICAgc291cmNlQ29udGFpbmVyLnNldFNpemUoNjQsIDY0KTtcbiAgICAgIHNvdXJjZUNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICAgIC8vIFRhcmdldCBzb2NrZXQgb24gQWZyaWNhXG4gICAgICBjb25zdCB0YXJnZXRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTkpO1xuICAgICAgY29uc3QgdGFyZ2V0QmcgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgMjYsIDB4MTYyYzQ2LCAwLjc4KTtcbiAgICAgIGNvbnN0IHRhcmdldFJpbmcgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgMzAsIDB4NDVjN2I4LCAwLjE0KS5zZXRTdHJva2VTdHlsZSgyLjUsIDB4ZjZlZWRjLCAwLjkpO1xuICAgICAgY29uc3QgdGFyZ2V0SWNvbiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjbHVlX2ljb25zJywgZGVmLmljb25GcmFtZSkuc2V0RGlzcGxheVNpemUoNDIsIDQyKS5zZXRBbHBoYSgwLjU4KTtcbiAgICAgIGNvbnN0IHRhcmdldExhYmVsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMzIsIGRlZi5zaG9ydExhYmVsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNmNmVlZGMnLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMTUsIDMyLCA1NCwgMC43OCknLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogNSwgeTogMiB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICAgIHRhcmdldENvbnRhaW5lci5hZGQoW3RhcmdldEJnLCB0YXJnZXRSaW5nLCB0YXJnZXRJY29uLCB0YXJnZXRMYWJlbF0pO1xuICAgICAgdGFyZ2V0Q29udGFpbmVyLnNldFNpemUoNjgsIDY4KTtcbiAgICAgIHRhcmdldENvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICAgIGNvbnN0IG5vZGU6IENsdWVOb2RlID0ge1xuICAgICAgICBkZWYsXG4gICAgICAgIG1hdGNoZWQ6IGZhbHNlLFxuICAgICAgICBzb3VyY2VDb250YWluZXIsXG4gICAgICAgIHRhcmdldENvbnRhaW5lcixcbiAgICAgICAgc291cmNlUmluZyxcbiAgICAgICAgdGFyZ2V0UmluZyxcbiAgICAgICAgc291cmNlUG9zOiB7IHg6IDAsIHk6IDAgfSxcbiAgICAgICAgdGFyZ2V0UG9zOiB7IHg6IDAsIHk6IDAgfSxcbiAgICAgIH07XG5cbiAgICAgIHNvdXJjZUNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgICAgaWYgKHRoaXMucGhhc2UgIT09ICdjbHVlcycgfHwgbm9kZS5tYXRjaGVkIHx8IHRoaXMuaXNJbnB1dEJsb2NrZWQoKSkgcmV0dXJuO1xuICAgICAgICB0aGlzLnNvdW5kTWdyLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuc291bmRNZ3IucGxheVBlblNjcmF0Y2goKTtcbiAgICAgICAgdGhpcy5kcmFnZ2luZ0NsdWUgPSBub2RlO1xuICAgICAgICB0aGlzLnNlbGVjdGVkQ2x1ZSA9IG5vZGU7XG4gICAgICAgIHRoaXMuZHJhZ1BvaW50ZXJQb3MueCA9IHBvaW50ZXIueDtcbiAgICAgICAgdGhpcy5kcmFnUG9pbnRlclBvcy55ID0gcG9pbnRlci55O1xuICAgICAgICBzb3VyY2VDb250YWluZXIuc2V0U2NhbGUoMS4xMik7XG4gICAgICAgIHRoaXMuaHVkLnNldE1lbnRvck1lc3NhZ2UoXG4gICAgICAgICAgYFNQRUNJTUVOIFNFTEVDVEVEIFx1MDBCNyAke2RlZi5uYW1lLnRvVXBwZXJDYXNlKCl9YCxcbiAgICAgICAgICBgTGluayAke2RlZi5uYW1lfSB0byBpdHMgbWF0Y2hpbmcgbWFya2VyIG9uIEFmcmljYSFgLFxuICAgICAgICAgIG51bGxcbiAgICAgICAgKTtcbiAgICAgIH0pO1xuXG4gICAgICB0YXJnZXRDb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2NsdWVzJyB8fCBub2RlLm1hdGNoZWQgfHwgdGhpcy5pc0lucHV0QmxvY2tlZCgpKSByZXR1cm47XG4gICAgICAgIC8vIFRhcC10by1saW5rIGFjY2Vzc2liaWxpdHkgZmFsbGJhY2tcbiAgICAgICAgaWYgKHRoaXMuc2VsZWN0ZWRDbHVlICYmIHRoaXMuc2VsZWN0ZWRDbHVlLmRlZi5pZCA9PT0gbm9kZS5kZWYuaWQpIHtcbiAgICAgICAgICB0aGlzLmNvbXBsZXRlQ2x1ZU1hdGNoKG5vZGUpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuc2VsZWN0ZWRDbHVlKSB7XG4gICAgICAgICAgdGhpcy5zaG93RmxvYXRpbmdCYW5uZXIobm9kZS50YXJnZXRQb3MueCwgbm9kZS50YXJnZXRQb3MueSAtIDM0LCAnVHJ5IG1hdGNoaW5nIHRoZSBzYW1lIGNsdWUgaWNvbiEnLCAweDljMmIyMyk7XG4gICAgICAgICAgdGhpcy5zb3VuZE1nci5wbGF5VWlDbGljaygpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5jbHVlTm9kZXMucHVzaChub2RlKTtcbiAgICB9XG5cbiAgICB0aGlzLnBvc2l0aW9uQ29udGluZW50c0FuZENsdWVzKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUNsdWVEcm9wKHB4OiBudW1iZXIsIHB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlID0gdGhpcy5kcmFnZ2luZ0NsdWU7XG4gICAgdGhpcy5kcmFnZ2luZ0NsdWUgPSBudWxsO1xuICAgIGlmICghbm9kZSkgcmV0dXJuO1xuICAgIG5vZGUuc291cmNlQ29udGFpbmVyLnNldFNjYWxlKDEpO1xuICAgIHRoaXMuZHJhZ0dyYXBoaWNzLmNsZWFyKCk7XG5cbiAgICBjb25zdCBkaXN0ID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihweCwgcHksIG5vZGUudGFyZ2V0UG9zLngsIG5vZGUudGFyZ2V0UG9zLnkpO1xuICAgIGlmIChkaXN0IDw9IDY0KSB7XG4gICAgICB0aGlzLmNvbXBsZXRlQ2x1ZU1hdGNoKG5vZGUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVDbHVlTWF0Y2gobm9kZTogQ2x1ZU5vZGUpOiB2b2lkIHtcbiAgICBpZiAobm9kZS5tYXRjaGVkKSByZXR1cm47XG4gICAgbm9kZS5tYXRjaGVkID0gdHJ1ZTtcbiAgICB0aGlzLnNlbGVjdGVkQ2x1ZSA9IG51bGw7XG4gICAgdGhpcy5jbHVlc01hdGNoZWQgKz0gMTtcbiAgICB0aGlzLnNjb3JlICs9IDI1MDtcblxuICAgIHRoaXMuc291bmRNZ3IucGxheU1hdGNoQ2hpbWUoKTtcblxuICAgIC8vIExvY2sgdmlzdWFscyBvbiBib3RoIHNpZGVzXG4gICAgbm9kZS5zb3VyY2VSaW5nLnNldFN0cm9rZVN0eWxlKDMsIDB4NDVjN2I4LCAxKTtcbiAgICBub2RlLnRhcmdldFJpbmcuc2V0U3Ryb2tlU3R5bGUoMywgMHg0NWM3YjgsIDEpO1xuICAgIGNvbnN0IHRhcmdldEljb24gPSBub2RlLnRhcmdldENvbnRhaW5lci5saXN0WzJdIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgICB0YXJnZXRJY29uLnNldEFscGhhKDEpO1xuXG4gICAgLy8gSW5rIHNwbGFzaCAmIGNlcnVsZWFuIHdhdGVyY29sb3Igd2FzaCBidXJzdFxuICAgIGNvbnN0IG1pZFggPSAobm9kZS5zb3VyY2VQb3MueCArIG5vZGUudGFyZ2V0UG9zLngpICogMC41O1xuICAgIGNvbnN0IG1pZFkgPSAobm9kZS5zb3VyY2VQb3MueSArIG5vZGUudGFyZ2V0UG9zLnkpICogMC41IC0gMTY7XG4gICAgdGhpcy5zcGF3bklua1NwbGFzaChub2RlLnRhcmdldFBvcy54LCBub2RlLnRhcmdldFBvcy55LCBub2RlLmRlZi5jb2xvcik7XG4gICAgdGhpcy5zcGF3bklua1NwbGFzaChtaWRYLCBtaWRZLCAweDJkNWY4OCk7XG5cbiAgICB0aGlzLnNob3dGbG9hdGluZ0Jhbm5lcihtaWRYLCBtaWRZIC0gMTIsIGAke25vZGUuZGVmLm5hbWV9IExpbmtlZCEgKzI1MGAsIDB4MWEzNzU4KTtcblxuICAgIC8vIEdlbnRseSBoZWFsIHRoZSBjb250aW5lbnRhbCBnYXBcbiAgICBjb25zdCB0YXJnZXREcmlmdCA9ICh0aGlzLmNsdWVzTWF0Y2hlZCAvIENMVUVfREVGSU5JVElPTlMubGVuZ3RoKSAqIDAuNDI7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMubGF5b3V0LFxuICAgICAgZHJpZnRQcm9ncmVzczogdGFyZ2V0RHJpZnQsXG4gICAgICBkdXJhdGlvbjogNjIwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICBvblVwZGF0ZTogKCkgPT4gdGhpcy5wb3NpdGlvbkNvbnRpbmVudHNBbmRDbHVlcygpLFxuICAgIH0pO1xuXG4gICAgdGhpcy5odWQuc2V0TWVudG9yTWVzc2FnZSgnQ0xVRSBWRVJJRklFRCcsIG5vZGUuZGVmLmZhY3QsIG51bGwpO1xuICAgIHRoaXMuaHVkLnVwZGF0ZUh1ZChcbiAgICAgIHRoaXMuZ2V0U25hcHNob3QoKSxcbiAgICAgIHRoaXMuY2x1ZXNNYXRjaGVkIDwgQ0xVRV9ERUZJTklUSU9OUy5sZW5ndGhcbiAgICAgICAgPyAnS2VlcCBsaW5raW5nIG1hdGNoaW5nIGNsdWVzICYgc3RhbXAgU2tlcHRpYyBPYmplY3Rpb25zISdcbiAgICAgICAgOiAnQWxsIGNvbnRpbmVudGFsIGNsdWVzIGxpbmtlZCEgUHJlcGFyaW5nIFNvbmFyIFByb2ZpbGVzLi4uJ1xuICAgICk7XG5cbiAgICAvLyBUcmlnZ2VyIGVkdWNhdGlvbmFsIHBvcC11cCBmb3IgZmlyc3QgZm9zc2lsIC8gZmlyc3QgZ2VvbG9neSBtYXRjaFxuICAgIGNvbnN0IGFmdGVyTWF0Y2ggPSAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5jbHVlc01hdGNoZWQgPj0gQ0xVRV9ERUZJTklUSU9OUy5sZW5ndGgpIHtcbiAgICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDY1MCwgKCkgPT4ge1xuICAgICAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnY2x1ZXMnKSB7XG4gICAgICAgICAgICB0aGlzLmJlZ2luUGhhc2UyU29uYXIoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfSBlbHNlIGlmICghdGhpcy5hY3RpdmVPYmplY3Rpb24gJiYgdGhpcy5jbHVlc01hdGNoZWQgPj0gMSAmJiB0aGlzLm9iamVjdGlvbnNDbGVhcmVkID09PSAwKSB7XG4gICAgICAgIC8vIEd1YXJhbnRlZSB0aGUgcGxheWVyIGV4cGVyaWVuY2VzIGEgU2tlcHRpYyBQZWVyLVJldmlldyBPYmplY3Rpb24gcmlnaHQgYWZ0ZXIgdGhlaXIgZmlyc3QgbWF0Y2hcbiAgICAgICAgdGhpcy5vYmplY3Rpb25UaW1lciA9IDEuNDtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgaWYgKG5vZGUuZGVmLmNhdGVnb3J5ID09PSAnZm9zc2lsJyAmJiAhdGhpcy5zaG93bkNvbmNlcHRzLmhhcygnZm9zc2lscycpKSB7XG4gICAgICB0aGlzLnF1ZXVlQ29uY2VwdCgnZm9zc2lscycsIGFmdGVyTWF0Y2gpO1xuICAgIH0gZWxzZSBpZiAobm9kZS5kZWYuY2F0ZWdvcnkgPT09ICdnZW9sb2d5JyAmJiAhdGhpcy5zaG93bkNvbmNlcHRzLmhhcygnZ2VvbG9neScpKSB7XG4gICAgICB0aGlzLnF1ZXVlQ29uY2VwdCgnZ2VvbG9neScsIGFmdGVyTWF0Y2gpO1xuICAgIH0gZWxzZSB7XG4gICAgICBhZnRlck1hdGNoKCk7XG4gICAgfVxuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSBQaGFzZSAxOiBTa2VwdGljIFBlZXItUmV2aWV3IE9iamVjdGlvbnMgLS0tLS0tLS0tLVxuXG4gIHByaXZhdGUgc3Bhd25Ta2VwdGljT2JqZWN0aW9uKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmFjdGl2ZU9iamVjdGlvbiB8fCB0aGlzLnBoYXNlICE9PSAnY2x1ZXMnKSByZXR1cm47XG5cbiAgICBjb25zdCBkZWYgPSBTS0VQVElDX09CSkVDVElPTlNbdGhpcy5vYmplY3Rpb25JbmRleCAlIFNLRVBUSUNfT0JKRUNUSU9OUy5sZW5ndGhdO1xuICAgIHRoaXMub2JqZWN0aW9uSW5kZXggKz0gMTtcblxuICAgIGNvbnN0IHN0YXJ0WCA9ICh0aGlzLmxheW91dC5zYVggKyB0aGlzLmxheW91dC5hZlgpICogMC41O1xuICAgIGNvbnN0IHN0YXJ0WSA9IHRoaXMubGF5b3V0Lm1hcFRvcCArIDQ0O1xuXG4gICAgY29uc3QgY2FyZFcgPSBNYXRoLm1pbigyNjgsIHRoaXMubGF5b3V0LncgLSAzNik7XG4gICAgY29uc3QgY2FyZEggPSA5MjtcblxuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcihzdGFydFgsIHN0YXJ0WSkuc2V0RGVwdGgoMzApO1xuXG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCBjYXJkVywgY2FyZEgsIDB4ZjZlZWRjLCAwLjk3KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIuNSwgMHg5YzJiMjMsIDEpO1xuXG4gICAgY29uc3QgaGVhZGVyID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KC1jYXJkVyAqIDAuNSArIDEyLCAtY2FyZEggKiAwLjUgKyA4LCAnU0tFUFRJQyBQRUVSIFJFVklFVyBcdTAwQjcgVEFQIFNFQUwgVE8gUkVGVVRFJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzlweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM5YzJiMjMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMCk7XG5cbiAgICBjb25zdCBjbGFpbSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgtY2FyZFcgKiAwLjUgKyAxMiwgLWNhcmRIICogMC41ICsgMjQsIGRlZi5jbGFpbSwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzJjMWQxMScsXG4gICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBjYXJkVyAtIDc2IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwKTtcblxuICAgIGNvbnN0IHNlYWwgPSB0aGlzLmFkZC5pbWFnZShjYXJkVyAqIDAuNSAtIDM0LCA2LCAnZGF0YV9zZWFsJykuc2V0RGlzcGxheVNpemUoNTQsIDU0KTtcbiAgICBjb25zdCBzdGFtcEhpbnQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY2FyZFcgKiAwLjUgLSAzNCwgMzgsICdTVEFNUCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICc5cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjOWMyYjIzJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIGNvbnRhaW5lci5hZGQoW2JnLCBoZWFkZXIsIGNsYWltLCBzZWFsLCBzdGFtcEhpbnRdKTtcbiAgICBjb250YWluZXIuc2V0U2l6ZShjYXJkVywgY2FyZEgpO1xuICAgIGNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuaXNJbnB1dEJsb2NrZWQoKSkgcmV0dXJuO1xuICAgICAgdGhpcy5jbGVhckFjdGl2ZU9iamVjdGlvbih0cnVlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYWN0aXZlT2JqZWN0aW9uID0ge1xuICAgICAgZGVmLFxuICAgICAgY29udGFpbmVyLFxuICAgICAgeDogc3RhcnRYLFxuICAgICAgeTogc3RhcnRZLFxuICAgICAgdng6IChNYXRoLnJhbmRvbSgpIDwgMC41ID8gLTEgOiAxKSAqIDIwLFxuICAgICAgdnk6IDI2LFxuICAgICAgd29iYmxlUGhhc2U6IDAsXG4gICAgfTtcblxuICAgIHRoaXMuc291bmRNZ3IucGxheU9iamVjdGlvbkFsZXJ0KCk7XG5cbiAgICBpZiAoIXRoaXMuc2hvd25Db25jZXB0cy5oYXMoJ3BlZXJfcmV2aWV3JykpIHtcbiAgICAgIHRoaXMucXVldWVDb25jZXB0KCdwZWVyX3JldmlldycpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJBY3RpdmVPYmplY3Rpb24oYnlQbGF5ZXI6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBvYmogPSB0aGlzLmFjdGl2ZU9iamVjdGlvbjtcbiAgICBpZiAoIW9iaikgcmV0dXJuO1xuICAgIHRoaXMuYWN0aXZlT2JqZWN0aW9uID0gbnVsbDtcblxuICAgIGNvbnN0IG94ID0gb2JqLng7XG4gICAgY29uc3Qgb3kgPSBvYmoueTtcbiAgICBjb25zdCBjb3JyZWN0aW9uVGV4dCA9IG9iai5kZWYuY29ycmVjdGlvbjtcbiAgICBvYmouY29udGFpbmVyLmRlc3Ryb3koKTtcblxuICAgIGlmIChieVBsYXllcikge1xuICAgICAgdGhpcy5vYmplY3Rpb25zQ2xlYXJlZCArPSAxO1xuICAgICAgdGhpcy5zY29yZSArPSAxNTA7XG4gICAgICB0aGlzLnNvdW5kTWdyLnBsYXlTdGFtcENsZWFyKCk7XG4gICAgICB0aGlzLnNwYXduSW5rU3BsYXNoKG94LCBveSwgMHg5YzJiMjMpO1xuICAgICAgdGhpcy5zcGF3bklua1NwbGFzaChveCwgb3ksIDB4ZjJjOTZiKTtcbiAgICAgIHRoaXMuc2hvd0Zsb2F0aW5nQmFubmVyKG94LCBveSwgJ0RBVEEgVkVSSUZJRUQhICsxNTAnLCAweDI2NmE1NSk7XG4gICAgICB0aGlzLmh1ZC5zZXRNZW50b3JNZXNzYWdlKCdQRUVSIFJFVklFVyBBTlNXRVJFRCcsIGNvcnJlY3Rpb25UZXh0LCBudWxsKTtcbiAgICAgIHRoaXMuaHVkLnVwZGF0ZUh1ZCh0aGlzLmdldFNuYXBzaG90KCksICdEcmFnIG1hdGNoaW5nIGZvc3NpbCAmIHJvY2sgY2x1ZXMgYWNyb3NzIHRoZSBBdGxhbnRpYycpO1xuICAgIH1cblxuICAgIHRoaXMub2JqZWN0aW9uVGltZXIgPSA4LjA7XG4gIH1cblxuICAvLyAtLS0tLS0tLS0tIFBoYXNlIDI6IE1hcmllIFRoYXJwJ3MgU29uYXIgUHJvZmlsZSBUcmFjaW5nIC0tLS0tLS0tLS1cblxuICBwcml2YXRlIHNwYXduQ3VycmVudFNvbmFyVHJhbnNlY3QoKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhclNvbmFyU3RhdGlvbnMoKTtcbiAgICBpZiAodGhpcy5zb25hckNvbXBsZXRlZCA+PSBTT05BUl9UUkFOU0VDVFMubGVuZ3RoKSB7XG4gICAgICB0aGlzLmNvbXBsZXRlQWxsU29uYXJQcm9maWxlcygpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHRyYW5zZWN0ID0gU09OQVJfVFJBTlNFQ1RTW3RoaXMuc29uYXJDb21wbGV0ZWRdO1xuICAgIGNvbnN0IGNvcnJpZG9yTGVmdCA9IHRoaXMubGF5b3V0LnNhWCArIDY4ICogdGhpcy5sYXlvdXQuY29udGluZW50U2NhbGUgKyAyNDtcbiAgICBjb25zdCBjb3JyaWRvclJpZ2h0ID0gdGhpcy5sYXlvdXQuYWZYIC0gODAgKiB0aGlzLmxheW91dC5jb250aW5lbnRTY2FsZSAtIDI0O1xuICAgIGNvbnN0IHNhZmVMZWZ0ID0gTWF0aC5taW4oY29ycmlkb3JMZWZ0LCB0aGlzLmxheW91dC53ICogMC4zNCk7XG4gICAgY29uc3Qgc2FmZVJpZ2h0ID0gTWF0aC5tYXgoY29ycmlkb3JSaWdodCwgdGhpcy5sYXlvdXQudyAqIDAuNjYpO1xuXG4gICAgY29uc3QgbWFwU3BhblkgPSB0aGlzLmxheW91dC5tYXBCb3R0b20gLSB0aGlzLmxheW91dC5tYXBUb3AgLSAxMTA7XG4gICAgY29uc3QgYmFzZVkgPSB0aGlzLmxheW91dC5tYXBUb3AgKyAyNiArIHRyYW5zZWN0LnlGYWN0b3IgKiBNYXRoLm1heCgxNDAsIG1hcFNwYW5ZKTtcblxuICAgIGNvbnN0IGNvdW50ID0gdHJhbnNlY3QuZGVwdGhzLmxlbmd0aDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSBpIC8gKGNvdW50IC0gMSk7XG4gICAgICBjb25zdCBzeCA9IFBoYXNlci5NYXRoLkxpbmVhcihzYWZlTGVmdCwgc2FmZVJpZ2h0LCB0KTtcbiAgICAgIGNvbnN0IHN5ID0gYmFzZVkgKyBNYXRoLnNpbih0ICogTWF0aC5QSSkgKiAtMTA7XG4gICAgICBjb25zdCBpc1JpZnRDZW50ZXIgPSBpID09PSBNYXRoLmZsb29yKGNvdW50IC8gMik7XG5cbiAgICAgIGNvbnN0IGhhbG8gPSB0aGlzLmFkZFxuICAgICAgICAuY2lyY2xlKHN4LCBzeSwgaXNSaWZ0Q2VudGVyID8gMjAgOiAxNSwgaXNSaWZ0Q2VudGVyID8gMHhmMmM5NmIgOiAweDQ1YzdiOCwgMC4yNClcbiAgICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIGlzUmlmdENlbnRlciA/IDB4ZjJjOTZiIDogMHg0NWM3YjgsIDAuOTIpO1xuICAgICAgY29uc3QgZG90ID0gdGhpcy5hZGQuY2lyY2xlKHN4LCBzeSwgaXNSaWZ0Q2VudGVyID8gOCA6IDYsIDB4ZjZlZWRjLCAxKS5zZXRTdHJva2VTdHlsZSgyLCAweDE2MmM0NiwgMSk7XG5cbiAgICAgIHRoaXMuc29uYXJDb250YWluZXIuYWRkKFtoYWxvLCBkb3RdKTtcbiAgICAgIHRoaXMuc29uYXJTdGF0aW9ucy5wdXNoKHtcbiAgICAgICAgaW5kZXg6IGksXG4gICAgICAgIHg6IHN4LFxuICAgICAgICB5OiBzeSxcbiAgICAgICAgZGVwdGg6IHRyYW5zZWN0LmRlcHRoc1tpXSxcbiAgICAgICAgc291bmRlZDogZmFsc2UsXG4gICAgICAgIGRvdCxcbiAgICAgICAgaGFsbyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuaHVkLnNldE1lbnRvck1lc3NhZ2UoXG4gICAgICBgU09OQVIgJHt0cmFuc2VjdC5sYWJlbC50b1VwcGVyQ2FzZSgpfSAoJHt0cmFuc2VjdC5sYXRpdHVkZUxhYmVsfSlgLFxuICAgICAgJ0RyYWcgYWNyb3NzIGV2ZXJ5IGdsb3dpbmcgc291bmRpbmcgc3RhdGlvbiBmcm9tIHdlc3QgdG8gZWFzdCB0byBwbG90IHRoZSBzZWFmbG9vciBlbGV2YXRpb24gYW5kIHJldmVhbCB0aGUgUmlmdCBWYWxsZXkhJyxcbiAgICAgIG51bGxcbiAgICApO1xuICAgIHRoaXMuaHVkLnVwZGF0ZUh1ZChcbiAgICAgIHRoaXMuZ2V0U25hcHNob3QoKSxcbiAgICAgIGBUcmFjZSAke3RyYW5zZWN0LmxhYmVsfSAoJHt0aGlzLnNvbmFyQ29tcGxldGVkICsgMX0gb2YgJHtTT05BUl9UUkFOU0VDVFMubGVuZ3RofSlgXG4gICAgKTtcbiAgICB0aGlzLmRyYXdCYXRoeW1ldHJpY1Byb2ZpbGVTdHJpcCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja1NvbmFyUG9pbnRlckhpdChweDogbnVtYmVyLCBweTogbnVtYmVyKTogdm9pZCB7XG4gICAgbGV0IGFueU5ldyA9IGZhbHNlO1xuICAgIGZvciAoY29uc3Qgc3Qgb2YgdGhpcy5zb25hclN0YXRpb25zKSB7XG4gICAgICBpZiAoc3Quc291bmRlZCkgY29udGludWU7XG4gICAgICBjb25zdCBkID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihweCwgcHksIHN0LngsIHN0LnkpO1xuICAgICAgaWYgKGQgPD0gMzYpIHtcbiAgICAgICAgc3Quc291bmRlZCA9IHRydWU7XG4gICAgICAgIGFueU5ldyA9IHRydWU7XG4gICAgICAgIGNvbnN0IGlzQ2VudGVyID0gc3QuaW5kZXggPT09IE1hdGguZmxvb3IodGhpcy5zb25hclN0YXRpb25zLmxlbmd0aCAvIDIpO1xuICAgICAgICBzdC5kb3Quc2V0RmlsbFN0eWxlKGlzQ2VudGVyID8gMHhmZjc4NDcgOiAweDQ1YzdiOCwgMSk7XG4gICAgICAgIHN0LmhhbG8uc2V0U3Ryb2tlU3R5bGUoMi41LCBpc0NlbnRlciA/IDB4ZmY3ODQ3IDogMHhmMmM5NmIsIDEpO1xuXG4gICAgICAgIGNvbnN0IHBpdGNoID0gMC45MiArICgxIC0gc3QuZGVwdGgpICogMC4zNTtcbiAgICAgICAgdGhpcy5zb3VuZE1nci5wbGF5U29uYXJQaW5nKHBpdGNoKTtcbiAgICAgICAgdGhpcy5zY29yZSArPSAzNTtcblxuICAgICAgICAvLyBFeHBhbmRpbmcgc29uYXIgcmluZyBidXJzdFxuICAgICAgICBjb25zdCByaW5nID0gdGhpcy5hZGQuY2lyY2xlKHN0LngsIHN0LnksIDEwLCAweDQ1YzdiOCwgMCkuc2V0U3Ryb2tlU3R5bGUoMi41LCBpc0NlbnRlciA/IDB4ZmY5YjU0IDogMHg0NWM3YjgsIDAuOTUpLnNldERlcHRoKDI1KTtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiByaW5nLFxuICAgICAgICAgIHJhZGl1czogaXNDZW50ZXIgPyA0NiA6IDMyLFxuICAgICAgICAgIGFscGhhOiAwLFxuICAgICAgICAgIGR1cmF0aW9uOiA1MjAsXG4gICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gcmluZy5kZXN0cm95KCksXG4gICAgICAgIH0pO1xuXG4gICAgICAgIGlmIChpc0NlbnRlcikge1xuICAgICAgICAgIHRoaXMuc3Bhd25NYWdtYUJ1cnN0KHN0LngsIHN0LnksIDE2KTtcbiAgICAgICAgICB0aGlzLnNob3dGbG9hdGluZ0Jhbm5lcihzdC54LCBzdC55IC0gMjYsICdWLVNIQVBFRCBSSUZUIFZBTExFWSEnLCAweGI4MzcyYyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoYW55TmV3KSB7XG4gICAgICB0aGlzLmRyYXdCYXRoeW1ldHJpY1Byb2ZpbGVTdHJpcCgpO1xuICAgICAgdGhpcy5odWQudXBkYXRlSHVkKFxuICAgICAgICB0aGlzLmdldFNuYXBzaG90KCksXG4gICAgICAgIGBUcmFjZSAke1NPTkFSX1RSQU5TRUNUU1t0aGlzLnNvbmFyQ29tcGxldGVkXT8ubGFiZWwgPz8gJ1NvbmFyIFByb2ZpbGUnfWBcbiAgICAgICk7XG5cbiAgICAgIGlmICh0aGlzLnNvbmFyU3RhdGlvbnMuZXZlcnkoKHMpID0+IHMuc291bmRlZCkpIHtcbiAgICAgICAgdGhpcy5maW5pc2hDdXJyZW50U29uYXJUcmFuc2VjdCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoQ3VycmVudFNvbmFyVHJhbnNlY3QoKTogdm9pZCB7XG4gICAgY29uc3QgbWlkSWR4ID0gTWF0aC5mbG9vcih0aGlzLnNvbmFyU3RhdGlvbnMubGVuZ3RoIC8gMik7XG4gICAgY29uc3QgcmlmdFN0YXRpb24gPSB0aGlzLnNvbmFyU3RhdGlvbnNbbWlkSWR4XTtcbiAgICB0aGlzLmNvbXBsZXRlZFRyYW5zZWN0UGF0aHMucHVzaCh7XG4gICAgICBwb2ludHM6IHRoaXMuc29uYXJTdGF0aW9ucy5tYXAoKHMpID0+ICh7IHg6IHMueCwgeTogcy55IH0pKSxcbiAgICAgIHJpZnRQb2ludDogeyB4OiByaWZ0U3RhdGlvbi54LCB5OiByaWZ0U3RhdGlvbi55IH0sXG4gICAgfSk7XG5cbiAgICB0aGlzLnNvbmFyQ29tcGxldGVkICs9IDE7XG4gICAgdGhpcy5zY29yZSArPSAzMDA7XG4gICAgdGhpcy5zb3VuZE1nci5wbGF5UmlmdFJldmVhbCgpO1xuICAgIHRoaXMuc3Bhd25NYWdtYUJ1cnN0KHJpZnRTdGF0aW9uLngsIHJpZnRTdGF0aW9uLnksIDI0KTtcbiAgICB0aGlzLnNob3dGbG9hdGluZ0Jhbm5lcihyaWZ0U3RhdGlvbi54LCByaWZ0U3RhdGlvbi55IC0gMzQsICdQcm9maWxlIENoYXJ0ZWQhICszMDAnLCAweDI2NmE1NSk7XG5cbiAgICB0aGlzLmh1ZC51cGRhdGVIdWQodGhpcy5nZXRTbmFwc2hvdCgpLCBgU29uYXIgUHJvZmlsZXMgTWFwcGVkOiAke3RoaXMuc29uYXJDb21wbGV0ZWR9IC8gJHtTT05BUl9UUkFOU0VDVFMubGVuZ3RofWApO1xuXG4gICAgaWYgKHRoaXMuc29uYXJDb21wbGV0ZWQgPj0gU09OQVJfVFJBTlNFQ1RTLmxlbmd0aCkge1xuICAgICAgdGhpcy5jb21wbGV0ZUFsbFNvbmFyUHJvZmlsZXMoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDY1MCwgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3NvbmFyJykge1xuICAgICAgICAgIHRoaXMuc3Bhd25DdXJyZW50U29uYXJUcmFuc2VjdCgpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNvbXBsZXRlQWxsU29uYXJQcm9maWxlcygpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyU29uYXJTdGF0aW9ucygpO1xuICAgIHRoaXMuaHVkLnNldE1lbnRvck1lc3NhZ2UoXG4gICAgICAnRVVSRUtBISBTRUFGTE9PUiBTUFJFQURJTkcgUFJPVkVOJyxcbiAgICAgICdMb29rIGF0IHRoYXQgdW5icm9rZW4gVi1zaGFwZWQgUmlmdCBWYWxsZXkgc3BsaXR0aW5nIHRoZSBBdGxhbnRpYyEgUmlzaW5nIG1hZ21hIGJ1aWxkcyBuZXcgc2VhZmxvb3IgYW5kIHB1c2hlcyB0aGUgY29udGluZW50cyBhcGFydFx1MjAxNFdlZ2VuZXIgd2FzIHJpZ2h0IScsXG4gICAgICBudWxsXG4gICAgKTtcbiAgICB0aGlzLnF1ZXVlQ29uY2VwdCgncGxhdGVfdGVjdG9uaWNzJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbnRlckZpbmFsZSgpO1xuICAgIH0pO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSBTaW11bGF0aW9uIFN0ZXAgJiBQcm9jZWR1cmFsIENhcnRvZ3JhcGhpYyBEcmF3aW5nIC0tLS0tLS0tLS1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNpbVRpbWUgKz0gZHQ7XG5cbiAgICAvLyBHZW50bGUgY29tcGFzcyByb3NlIGJyZWF0aGluZ1xuICAgIGlmICh0aGlzLmNvbXBhc3NSb3NlKSB7XG4gICAgICB0aGlzLmNvbXBhc3NSb3NlLnNldFJvdGF0aW9uKE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDAuNDUpICogMC4wNSk7XG4gICAgfVxuXG4gICAgLy8gUHVsc2UgdW5tYXRjaGVkIGNsdWUgcmluZ3MgaW4gUGhhc2UgMVxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnY2x1ZXMnKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiA0LjIpICogMC4wOTtcbiAgICAgIGZvciAoY29uc3Qgbm9kZSBvZiB0aGlzLmNsdWVOb2Rlcykge1xuICAgICAgICBpZiAoIW5vZGUubWF0Y2hlZCkge1xuICAgICAgICAgIG5vZGUuc291cmNlUmluZy5zZXRTY2FsZShwdWxzZSk7XG4gICAgICAgICAgbm9kZS50YXJnZXRSaW5nLnNldFNjYWxlKDIgLSBwdWxzZSAqIDAuOTYpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICghdGhpcy5pc0lucHV0QmxvY2tlZCgpKSB7XG4gICAgICAgIC8vIFNwYXduIHNrZXB0aWMgb2JqZWN0aW9ucyBwZXJpb2RpY2FsbHlcbiAgICAgICAgaWYgKCF0aGlzLmFjdGl2ZU9iamVjdGlvbiAmJiB0aGlzLmNsdWVzTWF0Y2hlZCA8IENMVUVfREVGSU5JVElPTlMubGVuZ3RoKSB7XG4gICAgICAgICAgdGhpcy5vYmplY3Rpb25UaW1lciAtPSBkdDtcbiAgICAgICAgICBpZiAodGhpcy5vYmplY3Rpb25UaW1lciA8PSAwKSB7XG4gICAgICAgICAgICB0aGlzLnNwYXduU2tlcHRpY09iamVjdGlvbigpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIERyaWZ0IGFjdGl2ZSBza2VwdGljIG9iamVjdGlvbiBnZW50bHkgaW5zaWRlIEF0bGFudGljIGNvcnJpZG9yXG4gICAgICAgIGlmICh0aGlzLmFjdGl2ZU9iamVjdGlvbikge1xuICAgICAgICAgIGNvbnN0IG9iaiA9IHRoaXMuYWN0aXZlT2JqZWN0aW9uO1xuICAgICAgICAgIG9iai53b2JibGVQaGFzZSArPSBkdCAqIDIuNDtcbiAgICAgICAgICBvYmoueCArPSAob2JqLnZ4ICsgTWF0aC5zaW4ob2JqLndvYmJsZVBoYXNlKSAqIDE0KSAqIGR0O1xuICAgICAgICAgIG9iai55ICs9IG9iai52eSAqIGR0O1xuXG4gICAgICAgICAgY29uc3QgbWluWCA9IHRoaXMubGF5b3V0Lm1hcExlZnQgKyAxNDA7XG4gICAgICAgICAgY29uc3QgbWF4WCA9IHRoaXMubGF5b3V0Lm1hcFJpZ2h0IC0gMTQwO1xuICAgICAgICAgIGlmIChvYmoueCA8IG1pblgpIHtcbiAgICAgICAgICAgIG9iai54ID0gbWluWDtcbiAgICAgICAgICAgIG9iai52eCA9IE1hdGguYWJzKG9iai52eCk7XG4gICAgICAgICAgfSBlbHNlIGlmIChvYmoueCA+IG1heFgpIHtcbiAgICAgICAgICAgIG9iai54ID0gbWF4WDtcbiAgICAgICAgICAgIG9iai52eCA9IC1NYXRoLmFicyhvYmoudngpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIEdlbnRseSBib3VuY2UgdmVydGljYWxseSBzbyBpdCBzdGF5cyBjbGlja2FibGUgYW5kIG5ldmVyIHNvZnQtbG9ja3NcbiAgICAgICAgICBpZiAob2JqLnkgPiB0aGlzLmxheW91dC5tYXBCb3R0b20gLSA2Mikge1xuICAgICAgICAgICAgb2JqLnkgPSB0aGlzLmxheW91dC5tYXBCb3R0b20gLSA2MjtcbiAgICAgICAgICAgIG9iai52eSA9IC1NYXRoLmFicyhvYmoudnkpICogMC44NTtcbiAgICAgICAgICB9IGVsc2UgaWYgKG9iai55IDwgdGhpcy5sYXlvdXQubWFwVG9wICsgNDQpIHtcbiAgICAgICAgICAgIG9iai55ID0gdGhpcy5sYXlvdXQubWFwVG9wICsgNDQ7XG4gICAgICAgICAgICBvYmoudnkgPSBNYXRoLmFicyhvYmoudnkpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIG9iai5jb250YWluZXIuc2V0UG9zaXRpb24ob2JqLngsIG9iai55KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFB1bHNlIHVuc291bmRlZCBzb25hciBzdGF0aW9ucyBpbiBQaGFzZSAyXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdzb25hcicpIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDUuMikgKiAwLjE2O1xuICAgICAgZm9yIChjb25zdCBzdCBvZiB0aGlzLnNvbmFyU3RhdGlvbnMpIHtcbiAgICAgICAgaWYgKCFzdC5zb3VuZGVkKSB7XG4gICAgICAgICAgc3QuaGFsby5zZXRTY2FsZShwdWxzZSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc3QuaGFsby5zZXRTY2FsZSgxKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBBbWJpZW50IG1hZ21hIHNwYXJrcyBmcm9tIHJldmVhbGVkIHJpZnQgY2VudGVyc1xuICAgICAgZm9yIChjb25zdCBwYXRoIG9mIHRoaXMuY29tcGxldGVkVHJhbnNlY3RQYXRocykge1xuICAgICAgICBpZiAoTWF0aC5yYW5kb20oKSA8IGR0ICogNykge1xuICAgICAgICAgIHRoaXMuc3Bhd25NYWdtYUJ1cnN0KHBhdGgucmlmdFBvaW50LngsIHBhdGgucmlmdFBvaW50LnksIDEpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVQYXJ0aWNsZXMoZHQpO1xuICAgIHRoaXMucmVkcmF3RHluYW1pY0xpbmVzKCk7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd0R5bmFtaWNMaW5lcygpOiB2b2lkIHtcbiAgICAvLyAxLiBIYW5kLXNrZXRjaGVkIGNvbnRpbmVudGFsIGNsdWUgYnJpZGdlcyArIHdhdGVyY29sb3Igd2FzaGVzXG4gICAgdGhpcy5icmlkZ2VHcmFwaGljcy5jbGVhcigpO1xuICAgIHRoaXMud2FzaEdyYXBoaWNzLmNsZWFyKCk7XG5cbiAgICBmb3IgKGNvbnN0IG5vZGUgb2YgdGhpcy5jbHVlTm9kZXMpIHtcbiAgICAgIGlmICghbm9kZS5tYXRjaGVkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHN4ID0gbm9kZS5zb3VyY2VQb3MueDtcbiAgICAgIGNvbnN0IHN5ID0gbm9kZS5zb3VyY2VQb3MueTtcbiAgICAgIGNvbnN0IHR4ID0gbm9kZS50YXJnZXRQb3MueDtcbiAgICAgIGNvbnN0IHR5ID0gbm9kZS50YXJnZXRQb3MueTtcbiAgICAgIGNvbnN0IGN4ID0gKHN4ICsgdHgpICogMC41O1xuICAgICAgY29uc3QgY3kgPSAoc3kgKyB0eSkgKiAwLjUgLSAzMjtcblxuICAgICAgLy8gU29mdCB3YXRlcmNvbG9yIGNlcnVsZWFuL3RlYWwgd2FzaCB1bmRlciB0aGUgYnJpZGdlXG4gICAgICB0aGlzLndhc2hHcmFwaGljcy5saW5lU3R5bGUoMTgsIG5vZGUuZGVmLmNvbG9yLCAwLjIyKTtcbiAgICAgIGNvbnN0IGN1cnZlID0gbmV3IFBoYXNlci5DdXJ2ZXMuUXVhZHJhdGljQmV6aWVyKFxuICAgICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihzeCwgc3kpLFxuICAgICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihjeCwgY3kpLFxuICAgICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMih0eCwgdHkpXG4gICAgICApO1xuICAgICAgY3VydmUuZHJhdyh0aGlzLndhc2hHcmFwaGljcywgMjQpO1xuXG4gICAgICAvLyBIYW5kLWRyYWZ0ZWQgZG91YmxlIHNlcGlhIHBlbiBsaW5lXG4gICAgICB0aGlzLmJyaWRnZUdyYXBoaWNzLmxpbmVTdHlsZSgzLCAweGY2ZWVkYywgMC45Mik7XG4gICAgICBjdXJ2ZS5kcmF3KHRoaXMuYnJpZGdlR3JhcGhpY3MsIDI0KTtcbiAgICAgIHRoaXMuYnJpZGdlR3JhcGhpY3MubGluZVN0eWxlKDEuNSwgMHgyYzFkMTEsIDAuODgpO1xuICAgICAgY3VydmUuZHJhdyh0aGlzLmJyaWRnZUdyYXBoaWNzLCAyNCk7XG4gICAgfVxuXG4gICAgLy8gMi4gTGl2ZSBkcmFmdGluZyBsaW5lIHdoaWxlIGRyYWdnaW5nIGEgY2x1ZVxuICAgIHRoaXMuZHJhZ0dyYXBoaWNzLmNsZWFyKCk7XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdjbHVlcycgJiYgdGhpcy5kcmFnZ2luZ0NsdWUpIHtcbiAgICAgIGNvbnN0IHN4ID0gdGhpcy5kcmFnZ2luZ0NsdWUuc291cmNlUG9zLng7XG4gICAgICBjb25zdCBzeSA9IHRoaXMuZHJhZ2dpbmdDbHVlLnNvdXJjZVBvcy55O1xuICAgICAgY29uc3QgcHggPSB0aGlzLmRyYWdQb2ludGVyUG9zLng7XG4gICAgICBjb25zdCBweSA9IHRoaXMuZHJhZ1BvaW50ZXJQb3MueTtcblxuICAgICAgdGhpcy5kcmFnR3JhcGhpY3MubGluZVN0eWxlKDMsIDB4ZjJjOTZiLCAwLjk1KTtcbiAgICAgIGNvbnN0IHN0ZXBzID0gMTY7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpICs9IDIpIHtcbiAgICAgICAgY29uc3QgdDAgPSBpIC8gc3RlcHM7XG4gICAgICAgIGNvbnN0IHQxID0gTWF0aC5taW4oMSwgKGkgKyAxLjEpIC8gc3RlcHMpO1xuICAgICAgICB0aGlzLmRyYWdHcmFwaGljcy5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy5kcmFnR3JhcGhpY3MubW92ZVRvKFBoYXNlci5NYXRoLkxpbmVhcihzeCwgcHgsIHQwKSwgUGhhc2VyLk1hdGguTGluZWFyKHN5LCBweSwgdDApKTtcbiAgICAgICAgdGhpcy5kcmFnR3JhcGhpY3MubGluZVRvKFBoYXNlci5NYXRoLkxpbmVhcihzeCwgcHgsIHQxKSwgUGhhc2VyLk1hdGguTGluZWFyKHN5LCBweSwgdDEpKTtcbiAgICAgICAgdGhpcy5kcmFnR3JhcGhpY3Muc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgICAgdGhpcy5kcmFnR3JhcGhpY3MuZmlsbFN0eWxlKDB4ZjJjOTZiLCAwLjkpO1xuICAgICAgdGhpcy5kcmFnR3JhcGhpY3MuZmlsbENpcmNsZShweCwgcHksIDYpO1xuICAgIH1cblxuICAgIC8vIDMuIE1pZC1BdGxhbnRpYyBSaWZ0IFZhbGxleSBzcGluZSAmIGNvbXBsZXRlZCBzb25hciB0cmFuc2VjdHNcbiAgICB0aGlzLnJpZnRHcmFwaGljcy5jbGVhcigpO1xuICAgIGlmICh0aGlzLmNvbXBsZXRlZFRyYW5zZWN0UGF0aHMubGVuZ3RoID4gMCB8fCB0aGlzLnNvbmFyU3RhdGlvbnMubGVuZ3RoID4gMCkge1xuICAgICAgLy8gRHJhdyBjb21wbGV0ZWQgaG9yaXpvbnRhbCBzb25hciBzdHJpcHNcbiAgICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLmNvbXBsZXRlZFRyYW5zZWN0UGF0aHMpIHtcbiAgICAgICAgdGhpcy5yaWZ0R3JhcGhpY3MubGluZVN0eWxlKDMsIDB4NDVjN2I4LCAwLjcyKTtcbiAgICAgICAgdGhpcy5yaWZ0R3JhcGhpY3MuYmVnaW5QYXRoKCk7XG4gICAgICAgIHAucG9pbnRzLmZvckVhY2goKHB0LCBpZHgpID0+IHtcbiAgICAgICAgICBpZiAoaWR4ID09PSAwKSB0aGlzLnJpZnRHcmFwaGljcy5tb3ZlVG8ocHQueCwgcHQueSk7XG4gICAgICAgICAgZWxzZSB0aGlzLnJpZnRHcmFwaGljcy5saW5lVG8ocHQueCwgcHQueSk7XG4gICAgICAgIH0pO1xuICAgICAgICB0aGlzLnJpZnRHcmFwaGljcy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIERyYXcgYWN0aXZlIHRyYW5zZWN0IHByb2dyZXNzIGxpbmVcbiAgICAgIGlmICh0aGlzLnNvbmFyU3RhdGlvbnMubGVuZ3RoID4gMSkge1xuICAgICAgICB0aGlzLnJpZnRHcmFwaGljcy5saW5lU3R5bGUoMiwgMHhmNmVlZGMsIDAuMzUpO1xuICAgICAgICB0aGlzLnJpZnRHcmFwaGljcy5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy5zb25hclN0YXRpb25zLmZvckVhY2goKHN0LCBpZHgpID0+IHtcbiAgICAgICAgICBpZiAoaWR4ID09PSAwKSB0aGlzLnJpZnRHcmFwaGljcy5tb3ZlVG8oc3QueCwgc3QueSk7XG4gICAgICAgICAgZWxzZSB0aGlzLnJpZnRHcmFwaGljcy5saW5lVG8oc3QueCwgc3QueSk7XG4gICAgICAgIH0pO1xuICAgICAgICB0aGlzLnJpZnRHcmFwaGljcy5zdHJva2VQYXRoKCk7XG5cbiAgICAgICAgLy8gSGlnaGxpZ2h0IHNvdW5kZWQgc2VnbWVudHNcbiAgICAgICAgdGhpcy5yaWZ0R3JhcGhpY3MubGluZVN0eWxlKDQsIDB4NDVjN2I4LCAwLjkyKTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnNvbmFyU3RhdGlvbnMubGVuZ3RoIC0gMTsgaSsrKSB7XG4gICAgICAgICAgaWYgKHRoaXMuc29uYXJTdGF0aW9uc1tpXS5zb3VuZGVkICYmIHRoaXMuc29uYXJTdGF0aW9uc1tpICsgMV0uc291bmRlZCkge1xuICAgICAgICAgICAgdGhpcy5yaWZ0R3JhcGhpY3MuYmVnaW5QYXRoKCk7XG4gICAgICAgICAgICB0aGlzLnJpZnRHcmFwaGljcy5tb3ZlVG8odGhpcy5zb25hclN0YXRpb25zW2ldLngsIHRoaXMuc29uYXJTdGF0aW9uc1tpXS55KTtcbiAgICAgICAgICAgIHRoaXMucmlmdEdyYXBoaWNzLmxpbmVUbyh0aGlzLnNvbmFyU3RhdGlvbnNbaSArIDFdLngsIHRoaXMuc29uYXJTdGF0aW9uc1tpICsgMV0ueSk7XG4gICAgICAgICAgICB0aGlzLnJpZnRHcmFwaGljcy5zdHJva2VQYXRoKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIENvbm5lY3QgcmV2ZWFsZWQgUmlmdCBWYWxsZXkgc3BpbmUgbm9ydGgtdG8tc291dGghXG4gICAgICBpZiAodGhpcy5jb21wbGV0ZWRUcmFuc2VjdFBhdGhzLmxlbmd0aCA+PSAyKSB7XG4gICAgICAgIGNvbnN0IGdsb3dBbHBoYSA9IDAuNDUgKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiA0KSAqIDAuMjtcbiAgICAgICAgdGhpcy5yaWZ0R3JhcGhpY3MubGluZVN0eWxlKDE4LCAweGZmNmIzZCwgZ2xvd0FscGhhICogMC40KTtcbiAgICAgICAgdGhpcy5yaWZ0R3JhcGhpY3MuYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMuY29tcGxldGVkVHJhbnNlY3RQYXRocy5mb3JFYWNoKChwLCBpZHgpID0+IHtcbiAgICAgICAgICBpZiAoaWR4ID09PSAwKSB0aGlzLnJpZnRHcmFwaGljcy5tb3ZlVG8ocC5yaWZ0UG9pbnQueCwgcC5yaWZ0UG9pbnQueSAtIDI0KTtcbiAgICAgICAgICBlbHNlIHRoaXMucmlmdEdyYXBoaWNzLmxpbmVUbyhwLnJpZnRQb2ludC54LCBwLnJpZnRQb2ludC55ICsgMjQpO1xuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5yaWZ0R3JhcGhpY3Muc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAgIHRoaXMucmlmdEdyYXBoaWNzLmxpbmVTdHlsZSg0LCAweGZmYjM0NywgMC45Nik7XG4gICAgICAgIHRoaXMucmlmdEdyYXBoaWNzLmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLmNvbXBsZXRlZFRyYW5zZWN0UGF0aHMuZm9yRWFjaCgocCwgaWR4KSA9PiB7XG4gICAgICAgICAgaWYgKGlkeCA9PT0gMCkgdGhpcy5yaWZ0R3JhcGhpY3MubW92ZVRvKHAucmlmdFBvaW50LngsIHAucmlmdFBvaW50LnkgLSAyNCk7XG4gICAgICAgICAgZWxzZSB0aGlzLnJpZnRHcmFwaGljcy5saW5lVG8ocC5yaWZ0UG9pbnQueCwgcC5yaWZ0UG9pbnQueSArIDI0KTtcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMucmlmdEdyYXBoaWNzLnN0cm9rZVBhdGgoKTtcblxuICAgICAgICAvLyBTZWFmbG9vciBzcHJlYWRpbmcgYXJyb3dzICg8LS0gLS0+KVxuICAgICAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5jb21wbGV0ZWRUcmFuc2VjdFBhdGhzKSB7XG4gICAgICAgICAgY29uc3Qgb2Zmc2V0ID0gMjIgKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAzLjUpICogNDtcbiAgICAgICAgICB0aGlzLmRyYXdTcHJlYWRpbmdBcnJvdyhwLnJpZnRQb2ludC54IC0gb2Zmc2V0LCBwLnJpZnRQb2ludC55LCAtMSk7XG4gICAgICAgICAgdGhpcy5kcmF3U3ByZWFkaW5nQXJyb3cocC5yaWZ0UG9pbnQueCArIG9mZnNldCwgcC5yaWZ0UG9pbnQueSwgMSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdTcHJlYWRpbmdBcnJvdyh4OiBudW1iZXIsIHk6IG51bWJlciwgZGlyOiAtMSB8IDEpOiB2b2lkIHtcbiAgICB0aGlzLnJpZnRHcmFwaGljcy5saW5lU3R5bGUoMi41LCAweGYyYzk2YiwgMC45NSk7XG4gICAgdGhpcy5yaWZ0R3JhcGhpY3MuYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5yaWZ0R3JhcGhpY3MubW92ZVRvKHggLSBkaXIgKiAxMCwgeSk7XG4gICAgdGhpcy5yaWZ0R3JhcGhpY3MubGluZVRvKHggKyBkaXIgKiAxMCwgeSk7XG4gICAgdGhpcy5yaWZ0R3JhcGhpY3MubGluZVRvKHggKyBkaXIgKiA0LCB5IC0gNSk7XG4gICAgdGhpcy5yaWZ0R3JhcGhpY3MubW92ZVRvKHggKyBkaXIgKiAxMCwgeSk7XG4gICAgdGhpcy5yaWZ0R3JhcGhpY3MubGluZVRvKHggKyBkaXIgKiA0LCB5ICsgNSk7XG4gICAgdGhpcy5yaWZ0R3JhcGhpY3Muc3Ryb2tlUGF0aCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QmF0aHltZXRyaWNQcm9maWxlU3RyaXAoKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhclByb2ZpbGVTdHJpcCgpO1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnc29uYXInIHx8IHRoaXMuc29uYXJTdGF0aW9ucy5sZW5ndGggPT09IDApIHJldHVybjtcblxuICAgIGNvbnN0IHN0cmlwVyA9IE1hdGgubWluKDUyMCwgdGhpcy5sYXlvdXQudyAtIDM2KTtcbiAgICBjb25zdCBzdHJpcEggPSA4ODtcbiAgICBjb25zdCB4MCA9ICh0aGlzLmxheW91dC53IC0gc3RyaXBXKSAqIDAuNTtcbiAgICBjb25zdCB5MCA9IHRoaXMubGF5b3V0Lm1hcEJvdHRvbSAtIHN0cmlwSCAtIDY7XG5cbiAgICAvLyBQYXJjaG1lbnQgZHJhZnRpbmcgc3RyaXAgYmFja2luZ1xuICAgIHRoaXMucHJvZmlsZVN0cmlwR3JhcGhpY3MuZmlsbFN0eWxlKDB4ZjZlZWRjLCAwLjk1KTtcbiAgICB0aGlzLnByb2ZpbGVTdHJpcEdyYXBoaWNzLmZpbGxSb3VuZGVkUmVjdCh4MCwgeTAsIHN0cmlwVywgc3RyaXBILCA4KTtcbiAgICB0aGlzLnByb2ZpbGVTdHJpcEdyYXBoaWNzLmxpbmVTdHlsZSgyLCAweDJjMWQxMSwgMC45NSk7XG4gICAgdGhpcy5wcm9maWxlU3RyaXBHcmFwaGljcy5zdHJva2VSb3VuZGVkUmVjdCh4MCwgeTAsIHN0cmlwVywgc3RyaXBILCA4KTtcblxuICAgIC8vIFN1YnRsZSBzb25hciBncmFwaCBwYXBlciBncmlkXG4gICAgdGhpcy5wcm9maWxlU3RyaXBHcmFwaGljcy5saW5lU3R5bGUoMSwgMHgyZDVmODgsIDAuMTgpO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgNDsgaSsrKSB7XG4gICAgICBjb25zdCBneSA9IHkwICsgKHN0cmlwSCAvIDQpICogaTtcbiAgICAgIHRoaXMucHJvZmlsZVN0cmlwR3JhcGhpY3MubGluZUJldHdlZW4oeDAgKyA4LCBneSwgeDAgKyBzdHJpcFcgLSA4LCBneSk7XG4gICAgfVxuXG4gICAgY29uc3QgcGxvdExlZnQgPSB4MCArIDIyO1xuICAgIGNvbnN0IHBsb3RSaWdodCA9IHgwICsgc3RyaXBXIC0gMjI7XG4gICAgY29uc3QgcGxvdFRvcCA9IHkwICsgMjI7XG4gICAgY29uc3QgcGxvdEJvdHRvbSA9IHkwICsgc3RyaXBIIC0gMTI7XG5cbiAgICAvLyBEcmF3IG9jZWFuLWZsb29yIGNyb3NzLXNlY3Rpb24gY3VydmUgZm9yIHNvdW5kZWQgc3RhdGlvbnNcbiAgICBjb25zdCBzb3VuZGVkUHRzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBpc0NlbnRlcjogYm9vbGVhbiB9PiA9IFtdO1xuICAgIGNvbnN0IG4gPSB0aGlzLnNvbmFyU3RhdGlvbnMubGVuZ3RoO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbjsgaSsrKSB7XG4gICAgICBjb25zdCBzdCA9IHRoaXMuc29uYXJTdGF0aW9uc1tpXTtcbiAgICAgIGlmICghc3Quc291bmRlZCkgY29udGludWU7XG4gICAgICBjb25zdCBweCA9IFBoYXNlci5NYXRoLkxpbmVhcihwbG90TGVmdCwgcGxvdFJpZ2h0LCBpIC8gKG4gLSAxKSk7XG4gICAgICBjb25zdCBweSA9IFBoYXNlci5NYXRoLkxpbmVhcihwbG90VG9wLCBwbG90Qm90dG9tLCBzdC5kZXB0aCk7XG4gICAgICBzb3VuZGVkUHRzLnB1c2goeyB4OiBweCwgeTogcHksIGlzQ2VudGVyOiBpID09PSBNYXRoLmZsb29yKG4gLyAyKSB9KTtcbiAgICB9XG5cbiAgICBpZiAoc291bmRlZFB0cy5sZW5ndGggPj0gMikge1xuICAgICAgLy8gU2hhZGVkIHNlYWJlZCBmaWxsXG4gICAgICB0aGlzLnByb2ZpbGVTdHJpcEdyYXBoaWNzLmZpbGxTdHlsZSgweDFhMzc1OCwgMC4yNSk7XG4gICAgICB0aGlzLnByb2ZpbGVTdHJpcEdyYXBoaWNzLmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5wcm9maWxlU3RyaXBHcmFwaGljcy5tb3ZlVG8oc291bmRlZFB0c1swXS54LCBwbG90Qm90dG9tKTtcbiAgICAgIGZvciAoY29uc3QgcHQgb2Ygc291bmRlZFB0cykge1xuICAgICAgICB0aGlzLnByb2ZpbGVTdHJpcEdyYXBoaWNzLmxpbmVUbyhwdC54LCBwdC55KTtcbiAgICAgIH1cbiAgICAgIHRoaXMucHJvZmlsZVN0cmlwR3JhcGhpY3MubGluZVRvKHNvdW5kZWRQdHNbc291bmRlZFB0cy5sZW5ndGggLSAxXS54LCBwbG90Qm90dG9tKTtcbiAgICAgIHRoaXMucHJvZmlsZVN0cmlwR3JhcGhpY3MuY2xvc2VQYXRoKCk7XG4gICAgICB0aGlzLnByb2ZpbGVTdHJpcEdyYXBoaWNzLmZpbGxQYXRoKCk7XG5cbiAgICAgIC8vIFNlcGlhIGhhbmQtZHJhZnRlZCBwcm9maWxlIGxpbmVcbiAgICAgIHRoaXMucHJvZmlsZVN0cmlwR3JhcGhpY3MubGluZVN0eWxlKDIuNSwgMHgyYzFkMTEsIDEpO1xuICAgICAgdGhpcy5wcm9maWxlU3RyaXBHcmFwaGljcy5iZWdpblBhdGgoKTtcbiAgICAgIHNvdW5kZWRQdHMuZm9yRWFjaCgocHQsIGlkeCkgPT4ge1xuICAgICAgICBpZiAoaWR4ID09PSAwKSB0aGlzLnByb2ZpbGVTdHJpcEdyYXBoaWNzLm1vdmVUbyhwdC54LCBwdC55KTtcbiAgICAgICAgZWxzZSB0aGlzLnByb2ZpbGVTdHJpcEdyYXBoaWNzLmxpbmVUbyhwdC54LCBwdC55KTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5wcm9maWxlU3RyaXBHcmFwaGljcy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBwdCBvZiBzb3VuZGVkUHRzKSB7XG4gICAgICB0aGlzLnByb2ZpbGVTdHJpcEdyYXBoaWNzLmZpbGxTdHlsZShwdC5pc0NlbnRlciA/IDB4YjgzNzJjIDogMHgyZDVmODgsIDEpO1xuICAgICAgdGhpcy5wcm9maWxlU3RyaXBHcmFwaGljcy5maWxsQ2lyY2xlKHB0LngsIHB0LnksIHB0LmlzQ2VudGVyID8gNC41IDogMyk7XG4gICAgfVxuXG4gICAgY29uc3QgdHJhbnNlY3QgPSBTT05BUl9UUkFOU0VDVFNbdGhpcy5zb25hckNvbXBsZXRlZF07XG4gICAgY29uc3QgdGl0bGVUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeDAgKyAxMiwgeTAgKyA1LCBgU09OQVIgQ1JPU1MtU0VDVElPTiBcdTAwQjcgJHt0cmFuc2VjdD8ubGFiZWwgPz8gJ01JRC1BVExBTlRJQyBSSURHRSd9YCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMTYyYzQ2JyxcbiAgICAgIH0pXG4gICAgICAuc2V0RGVwdGgoMjUpO1xuICAgIGNvbnN0IGRlcHRoVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgwICsgc3RyaXBXIC0gMTIsIHkwICsgNSwgJ0RFUFRIOiAwbSBcdTIwMTMgNCw1MDBtJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEwcHgnLFxuICAgICAgICBjb2xvcjogJyM1YTQzMzAnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMClcbiAgICAgIC5zZXREZXB0aCgyNSk7XG5cbiAgICB0aGlzLnByb2ZpbGVTdHJpcExhYmVscy5wdXNoKHRpdGxlVHh0LCBkZXB0aFR4dCk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyUHJvZmlsZVN0cmlwKCk6IHZvaWQge1xuICAgIHRoaXMucHJvZmlsZVN0cmlwR3JhcGhpY3MuY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IGxibCBvZiB0aGlzLnByb2ZpbGVTdHJpcExhYmVscykge1xuICAgICAgbGJsLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5wcm9maWxlU3RyaXBMYWJlbHMgPSBbXTtcbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0gUGFydGljbGVzICYgRmxvYXRpbmcgQmFubmVycyAtLS0tLS0tLS0tXG5cbiAgcHJpdmF0ZSBzcGF3bklua1NwbGFzaCh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTY7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiAyICogaSkgLyAxNiArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuNDtcbiAgICAgIGNvbnN0IHNwZCA9IDM1ICsgTWF0aC5yYW5kb20oKSAqIDg1O1xuICAgICAgdGhpcy5pbmtQYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIHNwZCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgICByYWRpdXM6IDIuNSArIE1hdGgucmFuZG9tKCkgKiA0LjUsXG4gICAgICAgIGNvbG9yLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bk1hZ21hQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIHRoaXMubWFnbWFQYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IHggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNCxcbiAgICAgICAgeTogeSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0LFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNTUsXG4gICAgICAgIHZ5OiAtMjUgLSBNYXRoLnJhbmRvbSgpICogNTUsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuNiArIE1hdGgucmFuZG9tKCkgKiAwLjU1LFxuICAgICAgICByYWRpdXM6IDIuNSArIE1hdGgucmFuZG9tKCkgKiAzLjUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBhcnRpY2xlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5wYXJ0aWNsZUdyYXBoaWNzLmNsZWFyKCk7XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5pbmtQYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLmlua1BhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMuaW5rUGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAudnggKj0gMC45NDtcbiAgICAgIHAudnkgKj0gMC45NDtcbiAgICAgIGNvbnN0IGFscGhhID0gMSAtIHAubGlmZSAvIHAubWF4TGlmZTtcbiAgICAgIHRoaXMucGFydGljbGVHcmFwaGljcy5maWxsU3R5bGUocC5jb2xvciwgYWxwaGEgKiAwLjg4KTtcbiAgICAgIHRoaXMucGFydGljbGVHcmFwaGljcy5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnJhZGl1cyk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMubWFnbWFQYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLm1hZ21hUGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlICs9IGR0O1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5tYWdtYVBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBjb25zdCBhbHBoYSA9IDEgLSBwLmxpZmUgLyBwLm1heExpZmU7XG4gICAgICB0aGlzLnBhcnRpY2xlR3JhcGhpY3MuZmlsbFN0eWxlKHAubGlmZSA8IHAubWF4TGlmZSAqIDAuNDUgPyAweGZmYzg1NyA6IDB4ZTg0ODJjLCBhbHBoYSk7XG4gICAgICB0aGlzLnBhcnRpY2xlR3JhcGhpY3MuZmlsbENpcmNsZShwLngsIHAueSwgcC5yYWRpdXMpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2hvd0Zsb2F0aW5nQmFubmVyKHg6IG51bWJlciwgeTogbnVtYmVyLCB0ZXh0OiBzdHJpbmcsIGJnSGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoeCwgeSkuc2V0RGVwdGgoMzUpO1xuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIHRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZkZjZlNicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgY29uc3QgcGFkWCA9IDEyO1xuICAgIGNvbnN0IHBhZFkgPSA2O1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgbGFiZWwud2lkdGggKyBwYWRYICogMiwgbGFiZWwuaGVpZ2h0ICsgcGFkWSAqIDIsIGJnSGV4LCAwLjk0KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDEuNSwgMHhmMmM5NmIsIDAuOSk7XG4gICAgY29udGFpbmVyLmFkZChbYmcsIGxhYmVsXSk7XG4gICAgdGhpcy5mbG9hdGluZ0Jhbm5lcnMucHVzaChjb250YWluZXIpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGNvbnRhaW5lcixcbiAgICAgIHk6IHkgLSAzNCxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDEzNTAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGlkeCA9IHRoaXMuZmxvYXRpbmdCYW5uZXJzLmluZGV4T2YoY29udGFpbmVyKTtcbiAgICAgICAgaWYgKGlkeCA+PSAwKSB0aGlzLmZsb2F0aW5nQmFubmVycy5zcGxpY2UoaWR4LCAxKTtcbiAgICAgICAgY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICAgIH0sXG4gICAgfSk7XG4gIH1cblxuICAvLyAtLS0tLS0tLS0tIENsZWFudXAgSGVscGVycyAtLS0tLS0tLS0tXG5cbiAgcHJpdmF0ZSBjbGVhclBoYXNlMU9iamVjdHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBub2RlIG9mIHRoaXMuY2x1ZU5vZGVzKSB7XG4gICAgICBub2RlLnNvdXJjZUNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgICBub2RlLnRhcmdldENvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuY2x1ZU5vZGVzID0gW107XG4gICAgdGhpcy5kcmFnZ2luZ0NsdWUgPSBudWxsO1xuICAgIHRoaXMuc2VsZWN0ZWRDbHVlID0gbnVsbDtcbiAgICBpZiAodGhpcy5hY3RpdmVPYmplY3Rpb24pIHtcbiAgICAgIHRoaXMuYWN0aXZlT2JqZWN0aW9uLmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgICB0aGlzLmFjdGl2ZU9iamVjdGlvbiA9IG51bGw7XG4gICAgfVxuICAgIHRoaXMuYnJpZGdlR3JhcGhpY3MuY2xlYXIoKTtcbiAgICB0aGlzLndhc2hHcmFwaGljcy5jbGVhcigpO1xuICAgIHRoaXMuZHJhZ0dyYXBoaWNzLmNsZWFyKCk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyU29uYXJTdGF0aW9ucygpOiB2b2lkIHtcbiAgICB0aGlzLnNvbmFyQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICB0aGlzLnNvbmFyU3RhdGlvbnMgPSBbXTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJEeW5hbWljRW50aXRpZXMoKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhclBoYXNlMU9iamVjdHMoKTtcbiAgICB0aGlzLmNsZWFyU29uYXJTdGF0aW9ucygpO1xuICAgIHRoaXMuY2xlYXJQcm9maWxlU3RyaXAoKTtcbiAgICB0aGlzLnJpZnRHcmFwaGljcy5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmZsb2F0aW5nQmFubmVycykge1xuICAgICAgYi5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuZmxvYXRpbmdCYW5uZXJzID0gW107XG4gIH1cblxuICAvLyAtLS0tLS0tLS0tIFJlc3BvbnNpdmUgTGF5b3V0IC0tLS0tLS0tLS1cblxuICBwcml2YXRlIGxheW91dFNjZW5lKHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5sYXlvdXQudyA9IE1hdGgubWF4KDMyMCwgd2lkdGgpO1xuICAgIHRoaXMubGF5b3V0LmggPSBNYXRoLm1heCgzMjAsIGhlaWdodCk7XG5cbiAgICBjb25zdCBpc0NvbXBhY3RIID0gaGVpZ2h0IDwgNDYwO1xuICAgIGNvbnN0IGlzTmFycm93ID0gd2lkdGggPCA2NDA7XG5cbiAgICB0aGlzLmxheW91dC5tYXBUb3AgPSBpc0NvbXBhY3RIID8gNTIgOiA5MDtcbiAgICB0aGlzLmxheW91dC5tYXBCb3R0b20gPSBoZWlnaHQgLSAoaXNDb21wYWN0SCA/IDc2IDogMTEyKTtcbiAgICB0aGlzLmxheW91dC5tYXBMZWZ0ID0gaXNOYXJyb3cgPyAxNCA6IDM2O1xuICAgIHRoaXMubGF5b3V0Lm1hcFJpZ2h0ID0gd2lkdGggLSAoaXNOYXJyb3cgPyAxNCA6IDM2KTtcblxuICAgIC8vIENvdmVyLXNjYWxlIG9jZWFuIGNoYXJ0IGJhY2tncm91bmQgY2xlYW5seVxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3aWR0aCAvIDIwNDgsIGhlaWdodCAvIDEwMjQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNSwgaGVpZ2h0ICogMC41KS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIERyYXcgc3VidGxlIGxhdGl0dWRlL2xvbmdpdHVkZSBkcmFmdGluZyBncmlkIG92ZXJsYXlcbiAgICB0aGlzLmdyaWRHcmFwaGljcy5jbGVhcigpO1xuICAgIHRoaXMuZ3JpZEdyYXBoaWNzLmxpbmVTdHlsZSgxLCAweGY2ZWVkYywgMC4xMSk7XG4gICAgY29uc3QgY29scyA9IGlzTmFycm93ID8gNSA6IDg7XG4gICAgY29uc3Qgcm93cyA9IGlzQ29tcGFjdEggPyA0IDogNjtcbiAgICBmb3IgKGxldCBjID0gMTsgYyA8IGNvbHM7IGMrKykge1xuICAgICAgY29uc3QgZ3ggPSAod2lkdGggLyBjb2xzKSAqIGM7XG4gICAgICB0aGlzLmdyaWRHcmFwaGljcy5saW5lQmV0d2VlbihneCwgMCwgZ3gsIGhlaWdodCk7XG4gICAgfVxuICAgIGZvciAobGV0IHIgPSAxOyByIDwgcm93czsgcisrKSB7XG4gICAgICBjb25zdCBneSA9IChoZWlnaHQgLyByb3dzKSAqIHI7XG4gICAgICB0aGlzLmdyaWRHcmFwaGljcy5saW5lQmV0d2VlbigwLCBneSwgd2lkdGgsIGd5KTtcbiAgICB9XG5cbiAgICAvLyBQb3NpdGlvbiBDb21wYXNzIFJvc2UgaW4gYm90dG9tLXJpZ2h0IGNsZWFyIG9mIG1lbnRvciBiYXJcbiAgICBjb25zdCBjb21wYXNzU2l6ZSA9IGlzQ29tcGFjdEggPyA2MiA6IGlzTmFycm93ID8gNjggOiA5NjtcbiAgICB0aGlzLmNvbXBhc3NSb3NlXG4gICAgICAuc2V0RGlzcGxheVNpemUoY29tcGFzc1NpemUsIGNvbXBhc3NTaXplKVxuICAgICAgLnNldFBvc2l0aW9uKHdpZHRoIC0gY29tcGFzc1NpemUgKiAwLjY1IC0gMTIsIHRoaXMubGF5b3V0Lm1hcEJvdHRvbSAtIGNvbXBhc3NTaXplICogMC4zNSk7XG5cbiAgICB0aGlzLnBvc2l0aW9uQ29udGluZW50c0FuZENsdWVzKCk7XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3NvbmFyJyAmJiB0aGlzLnNvbmFyU3RhdGlvbnMubGVuZ3RoID4gMCkge1xuICAgICAgLy8gUmVmbG93IGN1cnJlbnQgc29uYXIgc3RyaXAgY2xlYW5seSBvbiByZXNpemVcbiAgICAgIGNvbnN0IHNhdmVkU291bmRlZCA9IHRoaXMuc29uYXJTdGF0aW9ucy5tYXAoKHMpID0+IHMuc291bmRlZCk7XG4gICAgICB0aGlzLnNwYXduQ3VycmVudFNvbmFyVHJhbnNlY3QoKTtcbiAgICAgIHNhdmVkU291bmRlZC5mb3JFYWNoKCh3YXNTb3VuZGVkLCBpZHgpID0+IHtcbiAgICAgICAgaWYgKHdhc1NvdW5kZWQgJiYgdGhpcy5zb25hclN0YXRpb25zW2lkeF0pIHtcbiAgICAgICAgICB0aGlzLnNvbmFyU3RhdGlvbnNbaWR4XS5zb3VuZGVkID0gdHJ1ZTtcbiAgICAgICAgICBjb25zdCBpc0NlbnRlciA9IGlkeCA9PT0gTWF0aC5mbG9vcih0aGlzLnNvbmFyU3RhdGlvbnMubGVuZ3RoIC8gMik7XG4gICAgICAgICAgdGhpcy5zb25hclN0YXRpb25zW2lkeF0uZG90LnNldEZpbGxTdHlsZShpc0NlbnRlciA/IDB4ZmY3ODQ3IDogMHg0NWM3YjgsIDEpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICAgIHRoaXMuZHJhd0JhdGh5bWV0cmljUHJvZmlsZVN0cmlwKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwb3NpdGlvbkNvbnRpbmVudHNBbmRDbHVlcygpOiB2b2lkIHtcbiAgICBjb25zdCBhdmFpbFcgPSB0aGlzLmxheW91dC5tYXBSaWdodCAtIHRoaXMubGF5b3V0Lm1hcExlZnQ7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTgwLCB0aGlzLmxheW91dC5tYXBCb3R0b20gLSB0aGlzLmxheW91dC5tYXBUb3ApO1xuICAgIGNvbnN0IGNlbnRlclkgPSAodGhpcy5sYXlvdXQubWFwVG9wICsgdGhpcy5sYXlvdXQubWFwQm90dG9tKSAqIDAuNSAtICh0aGlzLnBoYXNlID09PSAnc29uYXInID8gMjYgOiAwKTtcblxuICAgIC8vIENvbXB1dGUgY29udGluZW50IHNjYWxlIHNvIGJvdGggZml0IGNsZWFubHkgd2l0aCBhbiBBdGxhbnRpYyBjb3JyaWRvciBiZXR3ZWVuIHRoZW1cbiAgICBjb25zdCBtYXhTY2FsZUggPSAoYXZhaWxIICogMC44NCkgLyA1MTI7XG4gICAgY29uc3QgbWF4U2NhbGVXID0gKGF2YWlsVyAqIDAuMzYpIC8gNDIwO1xuICAgIGNvbnN0IHNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5taW4obWF4U2NhbGVILCBtYXhTY2FsZVcpLCAwLjI2LCAwLjg4KTtcbiAgICB0aGlzLmxheW91dC5jb250aW5lbnRTY2FsZSA9IHNjYWxlO1xuXG4gICAgY29uc3QgY2VudGVyWCA9IHRoaXMubGF5b3V0LncgKiAwLjU7XG4gICAgY29uc3QgYmFzZUhhbGZHYXAgPSBNYXRoLm1heChhdmFpbFcgKiAwLjI1LCAxOTAgKiBzY2FsZSArIDM2KTtcbiAgICBjb25zdCBjbG9zZWRIYWxmR2FwID0gMTUyICogc2NhbGU7XG4gICAgY29uc3Qgc3ByZWFkQm9udXMgPSB0aGlzLmxheW91dC5zb25hclNwcmVhZCAqIE1hdGgubWluKDQ4LCBhdmFpbFcgKiAwLjA1KTtcbiAgICBjb25zdCBoYWxmR2FwID0gUGhhc2VyLk1hdGguTGluZWFyKGJhc2VIYWxmR2FwLCBjbG9zZWRIYWxmR2FwLCB0aGlzLmxheW91dC5kcmlmdFByb2dyZXNzKSArIHNwcmVhZEJvbnVzO1xuXG4gICAgdGhpcy5sYXlvdXQuc2FYID0gY2VudGVyWCAtIGhhbGZHYXA7XG4gICAgdGhpcy5sYXlvdXQuc2FZID0gY2VudGVyWSArIDEwICogc2NhbGU7XG4gICAgdGhpcy5sYXlvdXQuYWZYID0gY2VudGVyWCArIGhhbGZHYXA7XG4gICAgdGhpcy5sYXlvdXQuYWZZID0gY2VudGVyWSAtIDEyICogc2NhbGU7XG5cbiAgICB0aGlzLnNvdXRoQW1lcmljYS5zZXRQb3NpdGlvbih0aGlzLmxheW91dC5zYVgsIHRoaXMubGF5b3V0LnNhWSkuc2V0U2NhbGUoc2NhbGUpO1xuICAgIHRoaXMuYWZyaWNhLnNldFBvc2l0aW9uKHRoaXMubGF5b3V0LmFmWCwgdGhpcy5sYXlvdXQuYWZZKS5zZXRTY2FsZShzY2FsZSk7XG5cbiAgICBjb25zdCBsYWJlbE9mZnNldFkgPSAyNjIgKiBzY2FsZTtcbiAgICB0aGlzLnNhTGFiZWwuc2V0UG9zaXRpb24odGhpcy5sYXlvdXQuc2FYIC0gMTggKiBzY2FsZSwgTWF0aC5taW4odGhpcy5sYXlvdXQubWFwQm90dG9tIC0gMTAsIHRoaXMubGF5b3V0LnNhWSArIGxhYmVsT2Zmc2V0WSkpO1xuICAgIHRoaXMuYWZMYWJlbC5zZXRQb3NpdGlvbih0aGlzLmxheW91dC5hZlggKyAyMCAqIHNjYWxlLCBNYXRoLm1pbih0aGlzLmxheW91dC5tYXBCb3R0b20gLSAxMCwgdGhpcy5sYXlvdXQuYWZZICsgbGFiZWxPZmZzZXRZKSk7XG5cbiAgICBjb25zdCBiYWRnZVNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAoc2NhbGUgKiAxLjE1LCAwLjYyLCAxLjApO1xuICAgIGZvciAoY29uc3Qgbm9kZSBvZiB0aGlzLmNsdWVOb2Rlcykge1xuICAgICAgbm9kZS5zb3VyY2VQb3MueCA9IHRoaXMubGF5b3V0LnNhWCArIG5vZGUuZGVmLnNhQW5jaG9yLm54ICogNTEyICogc2NhbGU7XG4gICAgICBub2RlLnNvdXJjZVBvcy55ID0gdGhpcy5sYXlvdXQuc2FZICsgbm9kZS5kZWYuc2FBbmNob3IubnkgKiA1MTIgKiBzY2FsZTtcbiAgICAgIG5vZGUudGFyZ2V0UG9zLnggPSB0aGlzLmxheW91dC5hZlggKyBub2RlLmRlZi5hZkFuY2hvci5ueCAqIDUxMiAqIHNjYWxlO1xuICAgICAgbm9kZS50YXJnZXRQb3MueSA9IHRoaXMubGF5b3V0LmFmWSArIG5vZGUuZGVmLmFmQW5jaG9yLm55ICogNTEyICogc2NhbGU7XG5cbiAgICAgIG5vZGUuc291cmNlQ29udGFpbmVyLnNldFBvc2l0aW9uKG5vZGUuc291cmNlUG9zLngsIG5vZGUuc291cmNlUG9zLnkpLnNldFNjYWxlKGJhZGdlU2NhbGUpO1xuICAgICAgbm9kZS50YXJnZXRDb250YWluZXIuc2V0UG9zaXRpb24obm9kZS50YXJnZXRQb3MueCwgbm9kZS50YXJnZXRQb3MueSkuc2V0U2NhbGUoYmFkZ2VTY2FsZSk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgQ2x1ZURlZmluaXRpb24sIENvbmNlcHRDYXJkLCBTa2VwdGljT2JqZWN0aW9uRGVmLCBTb25hclRyYW5zZWN0RGVmLCBUdXRvcmlhbFN0ZXAgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwW10gPSBbXG4gIHtcbiAgICB0YWc6ICdTVEVQIDEgT0YgMyBcdTAwQjcgV0VMQ09NRScsXG4gICAgdGV4dDogJ1dlbGNvbWUgdG8gbXkgZHJhZnRpbmcgdGFibGUhIEluIDE5MTIsIEFsZnJlZCBXZWdlbmVyIG5vdGljZWQgU291dGggQW1lcmljYSBhbmQgQWZyaWNhIGZpdCBsaWtlIHB1enpsZSBwaWVjZXNcdTIwMTRidXQgZ2VvbG9naXN0cyBtb2NrZWQgaGltIGJlY2F1c2UgaGUgY291bGQgbm90IGV4cGxhaW4gd2hhdCBtb3ZlZCB0aGVtLicsXG4gICAgYnV0dG9uTGFiZWw6ICdOZXh0JyxcbiAgfSxcbiAge1xuICAgIHRhZzogJ1NURVAgMiBPRiAzIFx1MDBCNyBNQVRDSCBDTFVFUycsXG4gICAgdGV4dDogJ0ZpcnN0LCBsZXQgdXMgcmVidWlsZCBXZWdlbmVyXFwncyBldmlkZW5jZS4gRHJhZyBlYWNoIHNwZWNpbWVuIG1lZGFsbGlvbiBmcm9tIFNvdXRoIEFtZXJpY2EgdG8gaXRzIG1hdGNoaW5nIHNpdGUgaW4gQWZyaWNhIChvciB0YXAgdGhlIHNvdXJjZSwgdGhlbiB0YXAgdGhlIHRhcmdldCkgdG8gaW5rIHRoZSBjb25uZWN0aW9uLicsXG4gICAgYnV0dG9uTGFiZWw6ICdOZXh0JyxcbiAgfSxcbiAge1xuICAgIHRhZzogJ1NURVAgMyBPRiAzIFx1MDBCNyBEQVRBICYgU09OQVInLFxuICAgIHRleHQ6ICdXYXRjaCBmb3IgZmxvYXRpbmcgU2tlcHRpYyBQZWVyLVJldmlldyBPYmplY3Rpb25zXHUyMDE0dGFwIHRoZWlyIGNyaW1zb24gc2VhbCB0byBzdGFtcCB0aGVtIHdpdGggdmVyaWZpZWQgZGF0YSEgT25jZSBhbGwgY2x1ZXMgbGluaywgd2Ugd2lsbCB0cmFjZSBvY2Vhbi1mbG9vciBzb25hciBwcm9maWxlcyB0byByZXZlYWwgdGhlIGhpZGRlbiBSaWZ0IFZhbGxleS4nLFxuICAgIGJ1dHRvbkxhYmVsOiAnQmVnaW4gQ2hhcnRpbmcnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IENMVUVfREVGSU5JVElPTlM6IENsdWVEZWZpbml0aW9uW10gPSBbXG4gIHtcbiAgICBpZDogJ21lc29zYXVydXMnLFxuICAgIG5hbWU6ICdNZXNvc2F1cnVzIEZvc3NpbCcsXG4gICAgc2hvcnRMYWJlbDogJ01lc29zYXVydXMnLFxuICAgIGNhdGVnb3J5OiAnZm9zc2lsJyxcbiAgICBpY29uRnJhbWU6IDAsXG4gICAgc2FBbmNob3I6IHsgbng6IDAuMTYsIG55OiAwLjEyIH0sXG4gICAgYWZBbmNob3I6IHsgbng6IC0wLjA0LCBueTogMC4xNiB9LFxuICAgIGNvbG9yOiAweDNiOGVhNSxcbiAgICBmYWN0OiAnTWVzb3NhdXJ1cyB3YXMgYSB0aW55IGZyZXNod2F0ZXIgcmVwdGlsZSBmb3VuZCBvbmx5IGluIHNvdXRoZXJuIEJyYXppbCBhbmQgc291dGhlcm4gQWZyaWNhXHUyMDE0aXQgY291bGQgbmV2ZXIgc3dpbSBhY3Jvc3MgYSBzYWx0eSBvY2VhbiEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdnbG9zc29wdGVyaXMnLFxuICAgIG5hbWU6ICdHbG9zc29wdGVyaXMgRmVybicsXG4gICAgc2hvcnRMYWJlbDogJ0dsb3Nzb3B0ZXJpcycsXG4gICAgY2F0ZWdvcnk6ICdmb3NzaWwnLFxuICAgIGljb25GcmFtZTogMSxcbiAgICBzYUFuY2hvcjogeyBueDogMC4yNSwgbnk6IC0wLjA1IH0sXG4gICAgYWZBbmNob3I6IHsgbng6IC0wLjE0LCBueTogLTAuMDEgfSxcbiAgICBjb2xvcjogMHg0YzlhNzIsXG4gICAgZmFjdDogJ0dsb3Nzb3B0ZXJpcyBzZWVkLWZlcm5zIGhhZCBoZWF2eSBzZWVkcyB0aGF0IGNvdWxkIG5vdCBibG93IGFjcm9zcyBhbiBvY2Vhblx1MjAxNHByb3ZpbmcgdGhlc2UgbGFuZHMgb25jZSBncmV3IHNpZGUgYnkgc2lkZSEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdnbGFjaWVycycsXG4gICAgbmFtZTogJ0dsYWNpYWwgU3RyaWF0aW9ucycsXG4gICAgc2hvcnRMYWJlbDogJ0ljZSBTY3JhdGNoZXMnLFxuICAgIGNhdGVnb3J5OiAnZ2VvbG9neScsXG4gICAgaWNvbkZyYW1lOiAyLFxuICAgIHNhQW5jaG9yOiB7IG54OiAwLjA0LCBueTogMC4yOSB9LFxuICAgIGFmQW5jaG9yOiB7IG54OiAwLjA5LCBueTogMC4zMSB9LFxuICAgIGNvbG9yOiAweDVjODBiYyxcbiAgICBmYWN0OiAnQW5jaWVudCBnbGFjaWVyIHNjcmF0Y2ggZ3Jvb3ZlcyBpbiBTb3V0aCBBbWVyaWNhbiBhbmQgQWZyaWNhbiBiZWRyb2NrIHJhZGlhdGUgb3V0d2FyZCBmcm9tIG9uZSBzaW5nbGUgcHJlaGlzdG9yaWMgaWNlIHNoZWV0IScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21vdW50YWlucycsXG4gICAgbmFtZTogJ0ZvbGRlZCBNb3VudGFpbiBCZWx0JyxcbiAgICBzaG9ydExhYmVsOiAnTW91bnRhaW4gQmVsdCcsXG4gICAgY2F0ZWdvcnk6ICdnZW9sb2d5JyxcbiAgICBpY29uRnJhbWU6IDMsXG4gICAgc2FBbmNob3I6IHsgbng6IDAuMTksIG55OiAtMC4yMiB9LFxuICAgIGFmQW5jaG9yOiB7IG54OiAtMC4yNCwgbnk6IC0wLjE3IH0sXG4gICAgY29sb3I6IDB4Yjg3NjM4LFxuICAgIGZhY3Q6ICdJZGVudGljYWwgcm9jayBsYXllcnMgYW5kIGZvbGRlZCBtb3VudGFpbiBjaGFpbnMgbGluZSB1cCBsaWtlIHRvcm4gbmV3c3BhcGVyIHByaW50IHdoZW4gU291dGggQW1lcmljYSBhbmQgQWZyaWNhIG1lZXQhJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBTS0VQVElDX09CSkVDVElPTlM6IFNrZXB0aWNPYmplY3Rpb25EZWZbXSA9IFtcbiAge1xuICAgIGlkOiAncGxvd19yb2NrJyxcbiAgICBjbGFpbTogJ1wiSG93IGNvdWxkIGNvbnRpbmVudHMgcGxvdyB0aHJvdWdoIHNvbGlkIG9jZWFuIHJvY2s/XCInLFxuICAgIGNvcnJlY3Rpb246ICdEQVRBIENPUlJFQ1RJT046IFRoZSBzZWFmbG9vciBpdHNlbGYgc3BsaXRzIGFuZCBzcHJlYWRzIGFwYXJ0IScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3N3YW1fb2NlYW4nLFxuICAgIGNsYWltOiAnXCJNYXliZSBhbmNpZW50IHJlcHRpbGVzIGp1c3Qgc3dhbSBhY3Jvc3MgdGhlIEF0bGFudGljIVwiJyxcbiAgICBjb3JyZWN0aW9uOiAnREFUQSBDT1JSRUNUSU9OOiBNZXNvc2F1cnVzIGxpdmVkIG9ubHkgaW4gc2hhbGxvdyBmcmVzaHdhdGVyIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2xhbmRfYnJpZGdlJyxcbiAgICBjbGFpbTogJ1wiQSBzdW5rZW4gbGFuZCBicmlkZ2UgbXVzdCBoYXZlIGxpbmtlZCB0aGUgY29udGluZW50cyFcIicsXG4gICAgY29ycmVjdGlvbjogJ0RBVEEgQ09SUkVDVElPTjogRGVlcCBzb25hciBzaG93cyB6ZXJvIHN1bmtlbiBsYW5kIGJyaWRnZXMhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZ2lybF90YWxrJyxcbiAgICBjbGFpbTogJ1wiQSByaWZ0IHZhbGxleSBkb3duIHRoZSBBdGxhbnRpYz8gU291bmRzIGxpa2UgZ3Vlc3N3b3JrIVwiJyxcbiAgICBjb3JyZWN0aW9uOiAnREFUQSBDT1JSRUNUSU9OOiBTaXggc29uYXIgcHJvZmlsZXMgY29uZmlybSB0aGUgVi1zaGFwZWQgcmlmdCEnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFNPTkFSX1RSQU5TRUNUUzogU29uYXJUcmFuc2VjdERlZltdID0gW1xuICB7XG4gICAgaWQ6ICdub3J0aF9hdGxhbnRpYycsXG4gICAgbGFiZWw6ICdQcm9maWxlIEEgXHUwMEI3IE5vcnRoIEF0bGFudGljJyxcbiAgICBsYXRpdHVkZUxhYmVsOiAnMzJcdTAwQjAgTicsXG4gICAgeUZhY3RvcjogMC4yNixcbiAgICBkZXB0aHM6IFswLjgyLCAwLjc4LCAwLjU2LCAwLjI2LCAwLjc0LCAwLjI4LCAwLjU4LCAwLjc5LCAwLjg0XSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2VudHJhbF9hdGxhbnRpYycsXG4gICAgbGFiZWw6ICdQcm9maWxlIEIgXHUwMEI3IENlbnRyYWwgQXRsYW50aWMnLFxuICAgIGxhdGl0dWRlTGFiZWw6ICcxMlx1MDBCMCBOJyxcbiAgICB5RmFjdG9yOiAwLjUwLFxuICAgIGRlcHRoczogWzAuODUsIDAuNzQsIDAuNTIsIDAuMjQsIDAuNzgsIDAuMjUsIDAuNTQsIDAuNzYsIDAuODNdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzb3V0aF9hdGxhbnRpYycsXG4gICAgbGFiZWw6ICdQcm9maWxlIEMgXHUwMEI3IFNvdXRoIEF0bGFudGljJyxcbiAgICBsYXRpdHVkZUxhYmVsOiAnMjJcdTAwQjAgUycsXG4gICAgeUZhY3RvcjogMC43NCxcbiAgICBkZXB0aHM6IFswLjgwLCAwLjc1LCAwLjU1LCAwLjI3LCAwLjc2LCAwLjI2LCAwLjUzLCAwLjc3LCAwLjgyXSxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUX0NBUkRTOiBSZWNvcmQ8c3RyaW5nLCBDb25jZXB0Q2FyZD4gPSB7XG4gIGNvbnRpbmVudGFsX2RyaWZ0OiB7XG4gICAgaWQ6ICdjb250aW5lbnRhbF9kcmlmdCcsXG4gICAgZXJhOiAnMTkxMiBcdTAwQjcgQUxGUkVEIFdFR0VORVInLFxuICAgIGJhZGdlOiAnQ09OQ0VQVCBVTkxPQ0tFRCcsXG4gICAgdGl0bGU6ICdDb250aW5lbnRhbCBEcmlmdCAmIFBhbmdhZWEnLFxuICAgIGJvZHk6ICdBbGZyZWQgV2VnZW5lciBwcm9wb3NlZCB0aGF0IDI1MCBtaWxsaW9uIHllYXJzIGFnbywgYWxsIG9mIEVhcnRoXFwncyBjb250aW5lbnRzIHdlcmUgam9pbmVkIGluIG9uZSBnaWFudCBzdXBlcmNvbnRpbmVudCBjYWxsZWQgUGFuZ2FlYSAoXCJhbGwgbGFuZHNcIiksIHdoaWNoIHNsb3dseSBkcmlmdGVkIGFwYXJ0LiBMb29rIGF0IGhvdyBCcmF6aWxcXCdzIGVhc3Rlcm4gYnVsZ2UgdHVja3MgcmlnaHQgaW50byBXZXN0IEFmcmljYVxcJ3MgZ3VsZiEnLFxuICAgIHJlYWxXb3JsZDogJ0dlb2xvZ2lzdHMgbWFwIG1hdGNoaW5nIGNvYXN0bGluZXMsIHJvY2sgc3RyYXRhLCBhbmQgZm9zc2lsIHpvbmVzIG9uIGNhcnRvZ3JhcGhpYyBvdmVybGF5c1x1MjAxNGp1c3QgbGlrZSB5b3UgYXJlIGRvaW5nIG9uIHRoaXMgZHJhZnRpbmcgdGFibGUuJyxcbiAgfSxcbiAgZm9zc2lsczoge1xuICAgIGlkOiAnZm9zc2lscycsXG4gICAgZXJhOiAnUEFMRU9OVE9MT0dZIEVWSURFTkNFJyxcbiAgICBiYWRnZTogJ0ZPU1NJTCBSRUNPUkQnLFxuICAgIHRpdGxlOiAnRm9zc2lscyBBY3Jvc3MgdGhlIE9jZWFuJyxcbiAgICBib2R5OiAnRmluZGluZyBpZGVudGljYWwgZm9zc2lscyBvZiBmcmVzaHdhdGVyIHJlcHRpbGVzIChNZXNvc2F1cnVzKSBhbmQgaGVhdnktc2VlZGVkIGZlcm5zIChHbG9zc29wdGVyaXMpIG9uIG9wcG9zaXRlIHNpZGVzIG9mIHRoZSBBdGxhbnRpYyBwcm92ZWQgdGhlc2UgY3JlYXR1cmVzIG9uY2Ugc2hhcmVkIGNvbm5lY3RlZCBsYW5kXHUyMDE0bm90IGEgMywwMDAtbWlsZSBvY2Vhbi4nLFxuICAgIHJlYWxXb3JsZDogJ1BhbGVvbnRvbG9naXN0cyBjYXRhbG9nIHNwZWNpbWVuIGNvb3JkaW5hdGVzIG9uIHNoYXJlZCBnbG9iYWwgbWFwcyB0byByZWNvbnN0cnVjdCBhbmNpZW50IGhhYml0YXRzIGFuZCBjbGltYXRlcy4nLFxuICB9LFxuICBnZW9sb2d5OiB7XG4gICAgaWQ6ICdnZW9sb2d5JyxcbiAgICBlcmE6ICdCRURST0NLICYgR0xBQ0lFUiBDTFVFUycsXG4gICAgYmFkZ2U6ICdHRU9MT0dJQ0FMIE1BVENIJyxcbiAgICB0aXRsZTogJ0dsYWNpYWwgU2NyYXRjaGVzICYgTW91bnRhaW4gQ2hhaW5zJyxcbiAgICBib2R5OiAnQW5jaWVudCBnbGFjaWVycyBjYXJ2ZWQgZGVlcCBwYXJhbGxlbCBncm9vdmVzIChzdHJpYXRpb25zKSBpbnRvIGJlZHJvY2ssIHdoaWxlIHRlY3RvbmljIGNvbGxpc2lvbnMgZm9sZGVkIG1hdGNoaW5nIG1vdW50YWluIGJlbHRzLiBXaGVuIGNvbnRpbmVudHMgYXJlIHNsaWQgYmFjayB0b2dldGhlciwgdGhlIHNjcmF0Y2hlcyBhbmQgcmlkZ2VzIGFsaWduIHNlYW1sZXNzbHkhJyxcbiAgICByZWFsV29ybGQ6ICdGaWVsZCBnZW9sb2dpc3RzIG1lYXN1cmUgcm9jay1sYXllciBhbmdsZXMgYW5kIGdsYWNpYWwgY29tcGFzcyBiZWFyaW5ncyB0byB0cmFjZSBob3cgbGFuZG1hc3NlcyByb3RhdGVkIG92ZXIgbWlsbGlvbnMgb2YgeWVhcnMuJyxcbiAgfSxcbiAgcGVlcl9yZXZpZXc6IHtcbiAgICBpZDogJ3BlZXJfcmV2aWV3JyxcbiAgICBlcmE6ICdTQ0lFTlRJRklDIE1FVEhPRCcsXG4gICAgYmFkZ2U6ICdQRUVSIFJFVklFVycsXG4gICAgdGl0bGU6ICdIZWFsdGh5IFNrZXB0aWNpc20gJiBEYXRhIENvcnJlY3Rpb25zJyxcbiAgICBib2R5OiAnSW4gc2NpZW5jZSwgYm9sZCBpZGVhcyBmYWNlIHRvdWdoIHBlZXItcmV2aWV3IHF1ZXN0aW9ucyEgQ3JpdGljcyByaWdodGx5IGFza2VkIHdoYXQgZm9yY2UgY291bGQgbW92ZSB3aG9sZSBjb250aW5lbnRzLiBTY2llbnRpc3RzIGFuc3dlciBvYmplY3Rpb25zIG5vdCBieSBndWVzc2luZywgYnV0IGJ5IGdhdGhlcmluZyBzdHJvbmdlciBtZWFzdXJlbWVudHMuJyxcbiAgICByZWFsV29ybGQ6ICdNb2Rlcm4gcmVzZWFyY2hlcnMgcHVibGlzaCBwZWVyLXJldmlld2VkIGRhdGFzZXRzIGFuZCBiYXRoeW1ldHJpYyBjaGFydHMgc28gb3RoZXIgc2NpZW50aXN0cyBjYW4gaW5kZXBlbmRlbnRseSB2ZXJpZnkgZXZlcnkgY2xhaW0uJyxcbiAgfSxcbiAgc29uYXJfcmlmdDoge1xuICAgIGlkOiAnc29uYXJfcmlmdCcsXG4gICAgZXJhOiAnMTk1MiBcdTAwQjcgTUFSSUUgVEhBUlAnLFxuICAgIGJhZGdlOiAnUEhBU0UgSUkgXHUwMEI3IFNPTkFSJyxcbiAgICB0aXRsZTogJ0JhdGh5bWV0cnkgJiBUaGUgTWlkLUF0bGFudGljIFJpZnQgVmFsbGV5JyxcbiAgICBib2R5OiAnU2hpcHMgYm91bmNlZCBzb3VuZCB3YXZlcyAoc29uYXIpIG9mZiB0aGUgb2NlYW4gZmxvb3IgYW5kIG1lYXN1cmVkIGhvdyBsb25nIHRoZSBlY2hvIHRvb2sgdG8gcmV0dXJuLiBQbG90dGluZyB0aG91c2FuZHMgb2YgZGVwdGggbnVtYmVycyBieSBoYW5kLCBNYXJpZSBUaGFycCBkaXNjb3ZlcmVkIGEgbWFzc2l2ZSB1bmRlcndhdGVyIG1vdW50YWluIGNoYWluIHNwbGl0IHJpZ2h0IGRvd24gdGhlIG1pZGRsZSBieSBhIFYtc2hhcGVkIFJpZnQgVmFsbGV5IScsXG4gICAgcmVhbFdvcmxkOiAnQ2FydG9ncmFwaGVycyB0dXJuIHJhdyBlY2hvLXNvdW5kZXIgZGVwdGggdGFibGVzIGludG8gY29udGludW91cyAyRCBjcm9zcy1zZWN0aW9uIHByb2ZpbGVzIGFuZCAzRCBwaHlzaW9ncmFwaGljIG9jZWFuLWZsb29yIG1hcHMuJyxcbiAgfSxcbiAgcGxhdGVfdGVjdG9uaWNzOiB7XG4gICAgaWQ6ICdwbGF0ZV90ZWN0b25pY3MnLFxuICAgIGVyYTogJzE5NTdcdTIwMTMxOTYwcyBcdTAwQjcgQlJFQUtUSFJPVUdIJyxcbiAgICBiYWRnZTogJ1dFR0VORVIgVklORElDQVRFRCcsXG4gICAgdGl0bGU6ICdTZWFmbG9vciBTcHJlYWRpbmcgJiBQbGF0ZSBUZWN0b25pY3MnLFxuICAgIGJvZHk6ICdUaGF0IFYtc2hhcGVkIFJpZnQgVmFsbGV5IHdhcyB0aGUgbWlzc2luZyBlbmdpbmUhIEhvdCBtYWdtYSByaXNlcyB1cCB0aHJvdWdoIHRoZSByaWZ0LCBjb29scyBpbnRvIGJyYW5kLW5ldyBvY2VhbiBjcnVzdCwgYW5kIHB1c2hlcyB0aGUgc3Vycm91bmRpbmcgdGVjdG9uaWMgcGxhdGVzIGFwYXJ0XHUyMDE0c2xvd2x5IHdpZGVuaW5nIHRoZSBBdGxhbnRpYyBPY2VhbiBhbmQgY2FycnlpbmcgdGhlIGNvbnRpbmVudHMgYWxvbmcgZm9yIHRoZSByaWRlLicsXG4gICAgcmVhbFdvcmxkOiAnVG9kYXksIEdQUyBzYXRlbGxpdGVzIGFuZCBkZWVwLXNlYSBzdWJtZXJzaWJsZXMgbWVhc3VyZSB0aGUgQXRsYW50aWMgd2lkZW5pbmcgYnkgYWJvdXQgMi41IGNlbnRpbWV0ZXJzIGV2ZXJ5IHllYXJcdTIwMTR0aGUgc2FtZSBzcGVlZCB5b3VyIGZpbmdlcm5haWxzIGdyb3chJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUX09SREVSID0gW1xuICAnY29udGluZW50YWxfZHJpZnQnLFxuICAnZm9zc2lscycsXG4gICdnZW9sb2d5JyxcbiAgJ3BlZXJfcmV2aWV3JyxcbiAgJ3NvbmFyX3JpZnQnLFxuICAncGxhdGVfdGVjdG9uaWNzJyxcbl07XG4iLCAiaW1wb3J0IHsgQ09OQ0VQVF9DQVJEUywgQ09OQ0VQVF9PUkRFUiB9IGZyb20gJy4uL2RhdGEvc2NpZW5jZURhdGEnO1xuaW1wb3J0IHsgQ29uY2VwdENhcmQsIEdhbWVQaGFzZSwgR2FtZVN0YXRlU25hcHNob3QgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkQ2FsbGJhY2tzIHtcbiAgb25TdGFydDogKCkgPT4gdm9pZDtcbiAgb25NZW50b3JOZXh0OiAoKSA9PiB2b2lkO1xuICBvbkNvbmNlcHRDbG9zZTogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiBib29sZWFuO1xuICBvblBsYXlBZ2FpbjogKCkgPT4gdm9pZDtcbiAgb25VaUNsaWNrOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciB7XG4gIHByaXZhdGUgY2FsbGJhY2tzOiBIdWRDYWxsYmFja3M7XG4gIHByaXZhdGUgdGl0bGVTY3JlZW46IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0blN0YXJ0OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZUhpbnQ6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgaHVkQmFyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRQaGFzZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkUHJvZ3Jlc3M6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNjb3JlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5HbG9zc2FyeTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBvYmplY3RpdmVCYW5uZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG9iamVjdGl2ZVRleHQ6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgbWVudG9yQmFyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtZW50b3JUYWc6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1lbnRvclRleHQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1lbnRvckFjdGlvbnM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bk1lbnRvck5leHQ6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgY29uY2VwdE1vZGFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0RXJhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0QmFkZ2U6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uY2VwdEJvZHk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRSZWFsV29ybGQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bkNvbmNlcHRDbG9zZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBnbG9zc2FyeU1vZGFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnbG9zc2FyeUxpc3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bkdsb3NzYXJ5Q2xvc2U6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgbmV3c3BhcGVyTW9kYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZpbmFsQ2x1ZXM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZpbmFsT2JqZWN0aW9uczogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZmluYWxTb25hcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZmluYWxTY29yZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUGxheUFnYWluOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHVubG9ja2VkQ29uY2VwdHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSBpc1RvdWNoRGV2aWNlOiBib29sZWFuO1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogSHVkQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5pc1RvdWNoRGV2aWNlID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzID8/IGZhbHNlO1xuXG4gICAgdGhpcy50aXRsZVNjcmVlbiA9IHRoaXMuZWwoJ3RpdGxlLXNjcmVlbicpO1xuICAgIHRoaXMuYnRuU3RhcnQgPSB0aGlzLmVsKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnRpdGxlSGludCA9IHRoaXMuZWwoJ3RpdGxlLWhpbnQnKTtcblxuICAgIHRoaXMuaHVkQmFyID0gdGhpcy5lbCgnaHVkLWJhcicpO1xuICAgIHRoaXMuaHVkUGhhc2UgPSB0aGlzLmVsKCdodWQtcGhhc2UnKTtcbiAgICB0aGlzLmh1ZFByb2dyZXNzID0gdGhpcy5lbCgnaHVkLXByb2dyZXNzJyk7XG4gICAgdGhpcy5odWRTY29yZSA9IHRoaXMuZWwoJ2h1ZC1zY29yZScpO1xuICAgIHRoaXMuYnRuR2xvc3NhcnkgPSB0aGlzLmVsKCdidG4tZ2xvc3NhcnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0bk11dGUgPSB0aGlzLmVsKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5vYmplY3RpdmVCYW5uZXIgPSB0aGlzLmVsKCdvYmplY3RpdmUtYmFubmVyJyk7XG4gICAgdGhpcy5vYmplY3RpdmVUZXh0ID0gdGhpcy5lbCgnb2JqZWN0aXZlLXRleHQnKTtcblxuICAgIHRoaXMubWVudG9yQmFyID0gdGhpcy5lbCgnbWVudG9yLWJhcicpO1xuICAgIHRoaXMubWVudG9yVGFnID0gdGhpcy5lbCgnbWVudG9yLXRhZycpO1xuICAgIHRoaXMubWVudG9yVGV4dCA9IHRoaXMuZWwoJ21lbnRvci10ZXh0Jyk7XG4gICAgdGhpcy5tZW50b3JBY3Rpb25zID0gdGhpcy5lbCgnbWVudG9yLWFjdGlvbnMnKTtcbiAgICB0aGlzLmJ0bk1lbnRvck5leHQgPSB0aGlzLmVsKCdidG4tbWVudG9yLW5leHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuY29uY2VwdE1vZGFsID0gdGhpcy5lbCgnY29uY2VwdC1tb2RhbCcpO1xuICAgIHRoaXMuY29uY2VwdEVyYSA9IHRoaXMuZWwoJ2NvbmNlcHQtZXJhJyk7XG4gICAgdGhpcy5jb25jZXB0QmFkZ2UgPSB0aGlzLmVsKCdjb25jZXB0LWJhZGdlJyk7XG4gICAgdGhpcy5jb25jZXB0VGl0bGUgPSB0aGlzLmVsKCdjb25jZXB0LXRpdGxlJyk7XG4gICAgdGhpcy5jb25jZXB0Qm9keSA9IHRoaXMuZWwoJ2NvbmNlcHQtYm9keScpO1xuICAgIHRoaXMuY29uY2VwdFJlYWxXb3JsZCA9IHRoaXMuZWwoJ2NvbmNlcHQtcmVhbHdvcmxkJyk7XG4gICAgdGhpcy5idG5Db25jZXB0Q2xvc2UgPSB0aGlzLmVsKCdidG4tY29uY2VwdC1jbG9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5nbG9zc2FyeU1vZGFsID0gdGhpcy5lbCgnZ2xvc3NhcnktbW9kYWwnKTtcbiAgICB0aGlzLmdsb3NzYXJ5TGlzdCA9IHRoaXMuZWwoJ2dsb3NzYXJ5LWxpc3QnKTtcbiAgICB0aGlzLmJ0bkdsb3NzYXJ5Q2xvc2UgPSB0aGlzLmVsKCdidG4tZ2xvc3NhcnktY2xvc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMubmV3c3BhcGVyTW9kYWwgPSB0aGlzLmVsKCduZXdzcGFwZXItbW9kYWwnKTtcbiAgICB0aGlzLmZpbmFsQ2x1ZXMgPSB0aGlzLmVsKCdmaW5hbC1jbHVlcycpO1xuICAgIHRoaXMuZmluYWxPYmplY3Rpb25zID0gdGhpcy5lbCgnZmluYWwtb2JqZWN0aW9ucycpO1xuICAgIHRoaXMuZmluYWxTb25hciA9IHRoaXMuZWwoJ2ZpbmFsLXNvbmFyJyk7XG4gICAgdGhpcy5maW5hbFNjb3JlID0gdGhpcy5lbCgnZmluYWwtc2NvcmUnKTtcbiAgICB0aGlzLmJ0blBsYXlBZ2FpbiA9IHRoaXMuZWwoJ2J0bi1wbGF5LWFnYWluJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLnRpdGxlSGludC50ZXh0Q29udGVudCA9IHRoaXMuaXNUb3VjaERldmljZVxuICAgICAgPyAnVG91Y2ggJiBkcmFnIGNsdWVzIGFjcm9zcyB0aGUgQXRsYW50aWMgY2hhcnQnXG4gICAgICA6ICdDbGljayAmIGRyYWcgY2x1ZXMgYWNyb3NzIHRoZSBBdGxhbnRpYyBjaGFydCc7XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgZWwoaWQ6IHN0cmluZyk6IEhUTUxFbGVtZW50IHtcbiAgICBjb25zdCBub2RlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpO1xuICAgIGlmICghbm9kZSkgdGhyb3cgbmV3IEVycm9yKGBNaXNzaW5nIERPTSBlbGVtZW50ICMke2lkfWApO1xuICAgIHJldHVybiBub2RlO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5idG5TdGFydC5kaXNhYmxlZCkgcmV0dXJuO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25VaUNsaWNrKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk1lbnRvck5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uTWVudG9yTmV4dCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Db25jZXB0Q2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMuaGlkZUNvbmNlcHRNb2RhbCgpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Db25jZXB0Q2xvc2UoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR2xvc3NhcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMucmVuZGVyR2xvc3NhcnkoKTtcbiAgICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR2xvc3NhcnlDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVWlDbGljaygpO1xuICAgICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc2V0TXV0ZWRMYWJlbChtdXRlZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blBsYXlBZ2Fpbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVWlDbGljaygpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25QbGF5QWdhaW4oKTtcbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHtcbiAgICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy5zZXRNdXRlZExhYmVsKG11dGVkKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdFc2NhcGUnICYmICF0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpIHtcbiAgICAgICAgaWYgKCF0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuYnRuQ29uY2VwdENsb3NlLmNsaWNrKCk7XG4gICAgICAgIH0gZWxzZSBpZiAoIXRoaXMubWVudG9yQWN0aW9ucy5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpICYmICF0aGlzLm1lbnRvckJhci5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuYnRuTWVudG9yTmV4dC5jbGljaygpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0UmVhZHkobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmRpc2FibGVkID0gZmFsc2U7XG4gICAgdGhpcy5idG5TdGFydC50ZXh0Q29udGVudCA9ICdTdGFydCBFeHBlZGl0aW9uJztcbiAgICB0aGlzLnNldE11dGVkTGFiZWwobXV0ZWQpO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkTGFiZWwobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdTb3VuZDogT2ZmJyA6ICdTb3VuZDogT24nO1xuICB9XG5cbiAgcHVibGljIHNob3dUaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlU2NyZWVuLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkQmFyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMub2JqZWN0aXZlQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMubWVudG9yQmFyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLm5ld3NwYXBlck1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIGhpZGVUaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlU2NyZWVuLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkQmFyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMubWVudG9yQmFyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHJlc2V0VW5sb2NrZWRDb25jZXB0cygpOiB2b2lkIHtcbiAgICB0aGlzLnVubG9ja2VkQ29uY2VwdHMuY2xlYXIoKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVIdWQoc3RhdGU6IEdhbWVTdGF0ZVNuYXBzaG90LCBvYmplY3RpdmU6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSBgU2NvcmU6ICR7c3RhdGUuc2NvcmV9YDtcblxuICAgIGlmIChzdGF0ZS5waGFzZSA9PT0gJ3R1dG9yaWFsJykge1xuICAgICAgdGhpcy5odWRQaGFzZS50ZXh0Q29udGVudCA9ICdUVVRPUklBTCBcdTAwQjcgQlJJRUZJTkcnO1xuICAgICAgdGhpcy5odWRQcm9ncmVzcy50ZXh0Q29udGVudCA9IGBTdGVwICR7TWF0aC5taW4oc3RhdGUudHV0b3JpYWxTdGVwICsgMSwgMyl9IC8gM2A7XG4gICAgICB0aGlzLm9iamVjdGl2ZUJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9IGVsc2UgaWYgKHN0YXRlLnBoYXNlID09PSAnY2x1ZXMnKSB7XG4gICAgICB0aGlzLmh1ZFBoYXNlLnRleHRDb250ZW50ID0gJ1BIQVNFIEkgXHUwMEI3IENMVUVTJztcbiAgICAgIHRoaXMuaHVkUHJvZ3Jlc3MudGV4dENvbnRlbnQgPSBgQ2x1ZXM6ICR7c3RhdGUuY2x1ZXNNYXRjaGVkfSAvICR7c3RhdGUudG90YWxDbHVlc31gO1xuICAgICAgdGhpcy5vYmplY3RpdmVCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLm9iamVjdGl2ZVRleHQudGV4dENvbnRlbnQgPSBvYmplY3RpdmU7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5waGFzZSA9PT0gJ3NvbmFyJykge1xuICAgICAgdGhpcy5odWRQaGFzZS50ZXh0Q29udGVudCA9ICdQSEFTRSBJSSBcdTAwQjcgU09OQVInO1xuICAgICAgdGhpcy5odWRQcm9ncmVzcy50ZXh0Q29udGVudCA9IGBQcm9maWxlczogJHtzdGF0ZS5zb25hckNvbXBsZXRlZH0gLyAke3N0YXRlLnRvdGFsU29uYXJ9YDtcbiAgICAgIHRoaXMub2JqZWN0aXZlQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5vYmplY3RpdmVUZXh0LnRleHRDb250ZW50ID0gb2JqZWN0aXZlO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUucGhhc2UgPT09ICdmaW5hbGUnKSB7XG4gICAgICB0aGlzLmh1ZFBoYXNlLnRleHRDb250ZW50ID0gJzE5NTcgXHUwMEI3IFZJTkRJQ0FURUQnO1xuICAgICAgdGhpcy5odWRQcm9ncmVzcy50ZXh0Q29udGVudCA9ICdSaWZ0IE1hcHBlZCEnO1xuICAgICAgdGhpcy5vYmplY3RpdmVCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldE1lbnRvck1lc3NhZ2UodGFnOiBzdHJpbmcsIHRleHQ6IHN0cmluZywgYnV0dG9uTGFiZWw6IHN0cmluZyB8IG51bGwpOiB2b2lkIHtcbiAgICB0aGlzLm1lbnRvckJhci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLm1lbnRvclRhZy50ZXh0Q29udGVudCA9IHRhZztcbiAgICB0aGlzLm1lbnRvclRleHQudGV4dENvbnRlbnQgPSB0ZXh0O1xuICAgIGlmIChidXR0b25MYWJlbCkge1xuICAgICAgdGhpcy5tZW50b3JBY3Rpb25zLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5idG5NZW50b3JOZXh0LnRleHRDb250ZW50ID0gYnV0dG9uTGFiZWw7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubWVudG9yQWN0aW9ucy5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2hvd0NvbmNlcHRNb2RhbChjYXJkOiBDb25jZXB0Q2FyZCk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrZWRDb25jZXB0cy5hZGQoY2FyZC5pZCk7XG4gICAgdGhpcy5jb25jZXB0RXJhLnRleHRDb250ZW50ID0gY2FyZC5lcmE7XG4gICAgdGhpcy5jb25jZXB0QmFkZ2UudGV4dENvbnRlbnQgPSBjYXJkLmJhZGdlO1xuICAgIHRoaXMuY29uY2VwdFRpdGxlLnRleHRDb250ZW50ID0gY2FyZC50aXRsZTtcbiAgICB0aGlzLmNvbmNlcHRCb2R5LnRleHRDb250ZW50ID0gY2FyZC5ib2R5O1xuICAgIHRoaXMuY29uY2VwdFJlYWxXb3JsZC50ZXh0Q29udGVudCA9IGNhcmQucmVhbFdvcmxkO1xuICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIGhpZGVDb25jZXB0TW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgaXNDb25jZXB0TW9kYWxPcGVuKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiAhdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93TmV3c3BhcGVyRmluYWxlKHN0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdCk6IHZvaWQge1xuICAgIHRoaXMuZmluYWxDbHVlcy50ZXh0Q29udGVudCA9IGAke3N0YXRlLmNsdWVzTWF0Y2hlZH0gLyAke3N0YXRlLnRvdGFsQ2x1ZXN9YDtcbiAgICB0aGlzLmZpbmFsT2JqZWN0aW9ucy50ZXh0Q29udGVudCA9IGAke3N0YXRlLm9iamVjdGlvbnNDbGVhcmVkfWA7XG4gICAgdGhpcy5maW5hbFNvbmFyLnRleHRDb250ZW50ID0gYCR7c3RhdGUuc29uYXJDb21wbGV0ZWR9IC8gJHtzdGF0ZS50b3RhbFNvbmFyfWA7XG4gICAgdGhpcy5maW5hbFNjb3JlLnRleHRDb250ZW50ID0gYCR7c3RhdGUuc2NvcmV9YDtcbiAgICB0aGlzLm9iamVjdGl2ZUJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLm1lbnRvckJhci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLm5ld3NwYXBlck1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIGhpZGVOZXdzcGFwZXJGaW5hbGUoKTogdm9pZCB7XG4gICAgdGhpcy5uZXdzcGFwZXJNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRQaGFzZUxhYmVsKHBoYXNlOiBHYW1lUGhhc2UpOiBzdHJpbmcge1xuICAgIHJldHVybiBwaGFzZTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyR2xvc3NhcnkoKTogdm9pZCB7XG4gICAgdGhpcy5nbG9zc2FyeUxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBpZCBvZiBDT05DRVBUX09SREVSKSB7XG4gICAgICBjb25zdCBjYXJkID0gQ09OQ0VQVF9DQVJEU1tpZF07XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IHRoaXMudW5sb2NrZWRDb25jZXB0cy5oYXMoaWQpO1xuICAgICAgY29uc3QgaXRlbSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgaXRlbS5jbGFzc05hbWUgPSBgZ2xvc3NhcnktaXRlbSR7dW5sb2NrZWQgPyAnJyA6ICcgbG9ja2VkJ31gO1xuXG4gICAgICBjb25zdCB0aXRsZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgdGl0bGUuY2xhc3NOYW1lID0gJ2dsb3NzYXJ5LWl0ZW0tdGl0bGUnO1xuICAgICAgdGl0bGUudGV4dENvbnRlbnQgPSB1bmxvY2tlZCA/IGAke2NhcmQudGl0bGV9ICgke2NhcmQuZXJhfSlgIDogJz8/PyBcdTIwMTQgS2VlcCBjaGFydGluZyB0byB1bmxvY2snO1xuXG4gICAgICBjb25zdCBkZXNjID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBkZXNjLmNsYXNzTmFtZSA9ICdnbG9zc2FyeS1pdGVtLWRlc2MnO1xuICAgICAgZGVzYy50ZXh0Q29udGVudCA9IHVubG9ja2VkXG4gICAgICAgID8gY2FyZC5ib2R5XG4gICAgICAgIDogJ0NvbnRpbnVlIG1hdGNoaW5nIGNvbnRpbmVudGFsIGNsdWVzIGFuZCB0cmFjaW5nIHNvbmFyIHByb2ZpbGVzIHRvIGFkZCB0aGlzIHRlcm0gdG8geW91ciBmaWVsZCBndWlkZS4nO1xuXG4gICAgICBpdGVtLmFwcGVuZENoaWxkKHRpdGxlKTtcbiAgICAgIGl0ZW0uYXBwZW5kQ2hpbGQoZGVzYyk7XG4gICAgICB0aGlzLmdsb3NzYXJ5TGlzdC5hcHBlbmRDaGlsZChpdGVtKTtcbiAgICB9XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1YsbUJBQU8sR0FBRztBQUFBLFVBQ1o7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0osQ0FBQztBQUFBLEVBQ0g7QUFFQSxXQUFTLGlCQUFvQixLQUFhLGNBQW9CO0FBQzVELFFBQUk7QUFDRixZQUFNLE1BQU0sV0FBVyxjQUFjLFFBQVEsR0FBRztBQUNoRCxVQUFJLFFBQVEsUUFBUSxRQUFRLE9BQVcsUUFBTztBQUM5QyxhQUFPLEtBQUssTUFBTSxHQUFHO0FBQUEsSUFDdkIsUUFBUTtBQUNOLGFBQU87QUFBQSxJQUNUO0FBQUEsRUFDRjtBQUVBLFdBQVMsa0JBQWtCLEtBQWEsT0FBc0I7QUFDNUQsUUFBSTtBQUNGLFVBQUksVUFBVSxRQUFXO0FBQ3ZCLG1CQUFXLGNBQWMsV0FBVyxHQUFHO0FBQ3ZDO0FBQUEsTUFDRjtBQUNBLFlBQU0sYUFBYSxLQUFLLFVBQVUsS0FBSztBQUN2QyxVQUFJLGVBQWUsUUFBVztBQUM1QixtQkFBVyxjQUFjLFFBQVEsS0FBSyxVQUFVO0FBQUEsTUFDbEQ7QUFBQSxJQUNGLFFBQVE7QUFBQSxJQUVSO0FBQUEsRUFDRjtBQU1BLGlCQUFzQixVQUFhLEtBQWEsY0FBNkI7QUFDM0UsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsY0FBTSxRQUFRLE1BQU07QUFBQSxVQUFnQjtBQUFBLFVBQVMsTUFDM0MsUUFBUSxJQUFPLEtBQUssWUFBWTtBQUFBLFFBQ2xDO0FBQ0EsZUFBTyxVQUFVLFFBQVEsVUFBVSxTQUFZLGVBQWU7QUFBQSxNQUNoRSxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxXQUFPLGlCQUFpQixLQUFLLFlBQVk7QUFBQSxFQUMzQztBQU1BLGlCQUFzQixVQUFhLEtBQWEsT0FBc0I7QUFDcEUsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsZUFBTyxNQUFNLGdCQUFnQixTQUFTLE1BQU0sUUFBUSxJQUFJLEtBQUssS0FBSyxDQUFDO0FBQUEsTUFDckUsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQ0Esc0JBQWtCLEtBQUssS0FBSztBQUM1QixXQUFPO0FBQUEsRUFDVDs7O0FDeEZBLFdBQVMsUUFBUSxHQUFtQjtBQUNsQyxXQUFPLE9BQU8sU0FBUyxDQUFDLElBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEdBQUcsQ0FBQyxDQUFDLElBQUk7QUFBQSxFQUM1RDtBQUVBLGlCQUFlLGNBQWMsS0FBc0M7QUFDakUsVUFBTSxNQUFNLE1BQU0sVUFBMEIsS0FBSyxJQUFJO0FBQ3JELFdBQU8sT0FBTyxRQUFRLFlBQVksTUFBTTtBQUFBLEVBQzFDO0FBRUEsV0FBUyxlQUFlLEtBQWEsT0FBc0I7QUFDekQsU0FBSyxVQUFVLEtBQUssS0FBSztBQUFBLEVBQzNCO0FBR08sV0FBUyxZQUFZLFVBQXdCLENBQUMsR0FBaUI7QUFDcEUsUUFBSSxZQUFZLFFBQVEsUUFBUSxhQUFhLEdBQUc7QUFDaEQsUUFBSSxZQUFZLFFBQVEsUUFBUSxhQUFhLEdBQUc7QUFDaEQsUUFBSSxRQUFRLFFBQVEsUUFBUSxTQUFTLEtBQUs7QUFDMUMsVUFBTSxpQkFBaUIsUUFBUTtBQUMvQixVQUFNLHFCQUFxQixLQUFLLElBQUksR0FBRyxRQUFRLHNCQUFzQixFQUFFO0FBQ3ZFLFVBQU0sTUFBTSxRQUFRLFFBQVEsTUFBTSxZQUFZLElBQUk7QUFFbEQsUUFBSSxNQUEyQjtBQUMvQixRQUFJLGFBQThCO0FBQ2xDLFFBQUksVUFBMkI7QUFDL0IsUUFBSSxVQUEyQjtBQUMvQixRQUFJLFdBQVc7QUFDZixRQUFJLG9CQUFvQjtBQUV4QixVQUFNLFdBQVcsb0JBQUksSUFBeUI7QUFDOUMsVUFBTSxVQUFVLG9CQUFJLElBQXlCO0FBQzdDLFVBQU0sZUFBZSxvQkFBSSxJQUEyQjtBQUNwRCxVQUFNLGlCQUFpQixvQkFBSSxJQUFZO0FBQ3ZDLFVBQU0saUJBQWlCLG9CQUFJLElBQXlDO0FBQ3BFLFVBQU0sWUFBWSxvQkFBSSxJQUFvQjtBQUUxQyxRQUFJLGFBSU87QUFDWCxRQUFJLGFBQXlEO0FBQzdELFFBQUksZ0JBQStCO0FBQ25DLFFBQUksZ0JBQWdCO0FBRXBCLFFBQUksZ0JBQWdCO0FBQ2xCLFdBQUssY0FBYyxjQUFjLEVBQUUsS0FBSyxDQUFDLFVBQVU7QUFDakQsWUFBSSxDQUFDLFlBQVksQ0FBQyxxQkFBcUIsVUFBVSxNQUFNO0FBQ3JELGtCQUFRO0FBQ1Isb0JBQVU7QUFBQSxRQUNaO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUVBLGFBQVMsWUFBa0I7QUFDekIsVUFBSSxXQUFZLFlBQVcsS0FBSyxRQUFRLFFBQVEsSUFBSTtBQUNwRCxVQUFJLFFBQVMsU0FBUSxLQUFLLFFBQVE7QUFDbEMsVUFBSSxRQUFTLFNBQVEsS0FBSyxRQUFRO0FBQUEsSUFDcEM7QUFFQSxhQUFTLGdCQUFxQztBQUM1QyxVQUFJLFNBQVUsUUFBTztBQUNyQixVQUFJLElBQUssUUFBTztBQUNoQixZQUFNLE9BQ0osUUFBUSxrQkFDUCxNQUFNO0FBQ0wsY0FBTSxXQUNKLFdBQVcsZ0JBQ1YsV0FDRTtBQUNMLFlBQUksQ0FBQyxTQUFVLE9BQU0sSUFBSSxNQUFNLDBCQUEwQjtBQUN6RCxlQUFPLElBQUksU0FBUztBQUFBLE1BQ3RCO0FBQ0YsVUFBSTtBQUNGLGNBQU0sS0FBSztBQUNYLHFCQUFhLElBQUksV0FBVztBQUM1QixrQkFBVSxJQUFJLFdBQVc7QUFDekIsa0JBQVUsSUFBSSxXQUFXO0FBQ3pCLGdCQUFRLFFBQVEsVUFBVTtBQUMxQixnQkFBUSxRQUFRLFVBQVU7QUFDMUIsbUJBQVcsUUFBUSxJQUFJLFdBQVc7QUFDbEMsa0JBQVU7QUFDVixlQUFPO0FBQUEsTUFDVCxRQUFRO0FBQ04sY0FBTTtBQUNOLGVBQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUVBLG1CQUFlLFdBQVcsS0FBZ0Q7QUFDeEUsVUFBSTtBQUVGLGNBQU0sTUFBTSxNQUFNLE1BQU0sT0FBTyxHQUFHLENBQUM7QUFDbkMsWUFBSSxDQUFDLElBQUksR0FBSSxRQUFPO0FBQ3BCLGVBQU8sTUFBTSxJQUFJLFlBQVk7QUFBQSxNQUMvQixRQUFRO0FBQ04sZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBRUEsbUJBQWUsY0FBYyxVQUErQztBQUMxRSxVQUFJLFNBQVUsUUFBTztBQUNyQixZQUFNLFNBQVMsUUFBUSxJQUFJLFFBQVE7QUFDbkMsVUFBSSxPQUFRLFFBQU87QUFDbkIsWUFBTSxXQUFXLGVBQWUsSUFBSSxRQUFRO0FBQzVDLFVBQUksU0FBVSxRQUFPO0FBRXJCLFlBQU0sUUFBUSxZQUFZO0FBQ3hCLFlBQUk7QUFDRixnQkFBTSxjQUFjLGFBQWEsSUFBSSxRQUFRO0FBQzdDLGNBQUksYUFBYTtBQUNmLGtCQUFNO0FBQ04sZ0JBQUksU0FBVSxRQUFPO0FBQ3JCLGtCQUFNLFlBQVksUUFBUSxJQUFJLFFBQVE7QUFDdEMsZ0JBQUksVUFBVyxRQUFPO0FBQUEsVUFDeEI7QUFDQSxnQkFBTSxXQUFXLGNBQWM7QUFDL0IsY0FBSSxDQUFDLFNBQVUsUUFBTztBQUN0QixjQUFJLFFBQVEsU0FBUyxJQUFJLFFBQVE7QUFDakMsY0FBSSxDQUFDLE9BQU87QUFDVixnQkFBSSxlQUFlLElBQUksUUFBUSxFQUFHLFFBQU87QUFDekMsa0JBQU0sVUFBVSxNQUFNLFdBQVcsUUFBUTtBQUN6QyxnQkFBSSxDQUFDLFdBQVcsU0FBVSxRQUFPO0FBQ2pDLG9CQUFRO0FBQUEsVUFDVjtBQUVBLGdCQUFNLE1BQU0sTUFBTSxTQUFTLGdCQUFnQixNQUFNLE1BQU0sQ0FBQyxDQUFDO0FBQ3pELGNBQUksU0FBVSxRQUFPO0FBQ3JCLG1CQUFTLE9BQU8sUUFBUTtBQUN4QixrQkFBUSxJQUFJLFVBQVUsR0FBRztBQUN6QixpQkFBTztBQUFBLFFBQ1QsUUFBUTtBQUNOLG1CQUFTLE9BQU8sUUFBUTtBQUN4QixpQkFBTztBQUFBLFFBQ1QsVUFBRTtBQUNBLHlCQUFlLE9BQU8sUUFBUTtBQUFBLFFBQ2hDO0FBQUEsTUFDRixHQUFHO0FBQ0gscUJBQWUsSUFBSSxVQUFVLElBQUk7QUFDakMsYUFBTztBQUFBLElBQ1Q7QUFFQSxhQUFTLFFBQVEsU0FBUyxHQUFTO0FBQ2pDO0FBQ0EsbUJBQWE7QUFDYixzQkFBZ0I7QUFDaEIsVUFBSSxDQUFDLFdBQVk7QUFDakIsWUFBTSxTQUFTO0FBQ2YsbUJBQWE7QUFDYixVQUFJO0FBQ0YsWUFBSSxTQUFTLEtBQUssT0FBTyxPQUFPLEtBQUssS0FBSyx5QkFBeUI7QUFDakUsZ0JBQU0sSUFBSSxJQUFJO0FBQ2QsaUJBQU8sS0FBSyxLQUFLLHdCQUF3QixDQUFDO0FBQzFDLGlCQUFPLEtBQUssS0FBSyxpQkFBaUIsT0FBTyxLQUFLLEtBQUssT0FBTyxDQUFDO0FBQzNELGlCQUFPLEtBQUssS0FBSyx3QkFBd0IsR0FBRyxJQUFJLFNBQVMsR0FBSTtBQUM3RCxpQkFBTyxPQUFPLEtBQUssSUFBSSxTQUFTLEdBQUk7QUFBQSxRQUN0QyxPQUFPO0FBQ0wsaUJBQU8sT0FBTyxLQUFLO0FBQUEsUUFDckI7QUFBQSxNQUNGLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUVBLGFBQVMsWUFBWSxLQUFhLE1BQXNCLEtBQW1CO0FBQ3pFLHNCQUFnQjtBQUNoQixXQUFLLGNBQWMsR0FBRyxFQUFFLEtBQUssQ0FBQyxXQUFXO0FBQ3ZDLFlBQUksUUFBUSxpQkFBaUIsa0JBQWtCLEtBQUs7QUFDbEQsMEJBQWdCO0FBQUEsUUFDbEI7QUFDQSxZQUFJLFlBQVksUUFBUSxpQkFBaUIsQ0FBQyxVQUFVLENBQUMsT0FBTyxDQUFDLFNBQVM7QUFDcEU7QUFBQSxRQUNGO0FBQ0EsWUFBSSxJQUFJLFVBQVUsYUFBYTtBQUM3Qix1QkFBYSxFQUFDLEtBQUssS0FBSTtBQUN2QjtBQUFBLFFBQ0Y7QUFDQSxjQUFNLFNBQVMsSUFBSSxtQkFBbUI7QUFDdEMsY0FBTSxPQUFPLElBQUksV0FBVztBQUM1QixjQUFNLFlBQVksUUFBUSxLQUFLLFVBQVUsQ0FBQztBQUMxQyxlQUFPLFNBQVM7QUFDaEIsZUFBTyxPQUFPLEtBQUssUUFBUTtBQUMzQixlQUFPLFFBQVEsSUFBSTtBQUNuQixhQUFLLFFBQVEsT0FBTztBQUNwQixjQUFNLFNBQVMsS0FBSyxJQUFJLEdBQUcsS0FBSyxVQUFVLENBQUM7QUFDM0MsWUFBSSxTQUFTLEtBQUssS0FBSyxLQUFLLHlCQUF5QjtBQUNuRCxnQkFBTSxJQUFJLElBQUk7QUFDZCxlQUFLLEtBQUssaUJBQWlCLEdBQUcsQ0FBQztBQUMvQixlQUFLLEtBQUssd0JBQXdCLFdBQVcsSUFBSSxTQUFTLEdBQUk7QUFBQSxRQUNoRSxPQUFPO0FBQ0wsZUFBSyxLQUFLLFFBQVE7QUFBQSxRQUNwQjtBQUNBLGVBQU8sVUFBVSxNQUFNO0FBQ3JCLGNBQUksWUFBWSxXQUFXLFFBQVE7QUFDakMseUJBQWE7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUNBLGVBQU8sTUFBTTtBQUNiLHFCQUFhLEVBQUMsS0FBSyxRQUFRLEtBQUk7QUFBQSxNQUNqQyxDQUFDO0FBQUEsSUFDSDtBQUVBLGFBQVMsUUFBUSxVQUFrQixPQUF1QixDQUFDLEdBQVM7QUFDbEUsVUFBSSxTQUFVO0FBQ2QsVUFBSSxZQUFZLFFBQVEsWUFBWSxrQkFBa0IsU0FBVTtBQUNoRSxjQUFRLEtBQUssVUFBVSxDQUFDO0FBQ3hCLFlBQU0sTUFBTSxFQUFFO0FBQ2QsWUFBTSxXQUFXLGNBQWM7QUFDL0IsVUFBSSxDQUFDLFlBQVksU0FBUyxVQUFVLGFBQWE7QUFDL0MscUJBQWEsRUFBQyxLQUFLLFVBQVUsS0FBSTtBQUNqQztBQUFBLE1BQ0Y7QUFDQSxrQkFBWSxVQUFVLE1BQU0sR0FBRztBQUFBLElBQ2pDO0FBRUEsbUJBQWUsU0FBd0I7QUFDckMsVUFBSSxTQUFVO0FBQ2QsWUFBTSxXQUFXLGNBQWM7QUFDL0IsVUFBSSxDQUFDLFNBQVU7QUFDZixVQUFJLFNBQVMsVUFBVSxhQUFhO0FBQ2xDLFlBQUk7QUFDRixnQkFBTSxTQUFTLE9BQU87QUFBQSxRQUN4QixRQUFRO0FBQ047QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUNBLFVBQUksU0FBUyxVQUFVLFdBQVc7QUFDaEMsY0FBTSxNQUFNO0FBQ1osWUFBSSxjQUFjLENBQUMsVUFBVTtBQUMzQixnQkFBTSxFQUFDLEtBQUssS0FBSSxJQUFJO0FBQ3BCLHVCQUFhO0FBQ2Isc0JBQVksS0FBSyxNQUFNLGFBQWE7QUFBQSxRQUN0QztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBRUEsVUFBTSxRQUFRLElBQUksZ0JBQWdCO0FBQ2xDLFVBQU0sTUFBTyxXQUFpQztBQUM5QyxRQUFJLEtBQUssa0JBQWtCO0FBQ3pCLFlBQU0sWUFBWSxNQUFNO0FBQ3RCLGFBQUssT0FBTztBQUFBLE1BQ2Q7QUFDQSxVQUFJLGlCQUFpQixlQUFlLFdBQVcsRUFBQyxRQUFRLE1BQU0sT0FBTSxDQUFDO0FBQ3JFLFVBQUksaUJBQWlCLFdBQVcsV0FBVyxFQUFDLFFBQVEsTUFBTSxPQUFNLENBQUM7QUFBQSxJQUNuRTtBQUVBLFdBQU87QUFBQSxNQUNMLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBO0FBQUEsTUFDQSxNQUFNLEtBQUssUUFBUTtBQUNqQixZQUFJLFNBQVUsUUFBTyxFQUFDLFFBQVEsQ0FBQyxHQUFHLFFBQVEsT0FBTyxLQUFLLE1BQU0sRUFBQztBQUM3RCxjQUFNLFNBQW1CLENBQUM7QUFDMUIsY0FBTSxTQUFtQixDQUFDO0FBQzFCLGNBQU0sUUFBUTtBQUFBLFVBQ1osT0FBTyxRQUFRLE1BQU0sRUFBRSxJQUFJLENBQUMsQ0FBQyxLQUFLLEdBQUcsTUFBTTtBQUN6QywyQkFBZSxJQUFJLEdBQUc7QUFDdEIsa0JBQU0sUUFBUSxZQUFZO0FBQ3hCLG9CQUFNLFFBQVEsTUFBTSxXQUFXLEdBQUc7QUFDbEMsa0JBQUksQ0FBQyxTQUFTLFVBQVU7QUFDdEIsdUJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxjQUNGO0FBQ0Esa0JBQUksS0FBSztBQUNQLG9CQUFJO0FBQ0Ysd0JBQU0sTUFBTSxNQUFNLElBQUksZ0JBQWdCLE1BQU0sTUFBTSxDQUFDLENBQUM7QUFDcEQsc0JBQUksVUFBVTtBQUNaLDJCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsa0JBQ0Y7QUFDQSwwQkFBUSxJQUFJLEtBQUssR0FBRztBQUNwQix5QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGdCQUNGLFFBQVE7QUFDTix5QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGdCQUNGO0FBQUEsY0FDRjtBQUNBLHVCQUFTLElBQUksS0FBSyxLQUFLO0FBQ3ZCLHFCQUFPLEtBQUssR0FBRztBQUFBLFlBQ2pCLEdBQUc7QUFDSCxrQkFBTSxVQUFVLEtBQUssUUFBUSxNQUFNO0FBQ2pDLGtCQUFJLGFBQWEsSUFBSSxHQUFHLE1BQU0sU0FBUztBQUNyQyw2QkFBYSxPQUFPLEdBQUc7QUFBQSxjQUN6QjtBQUFBLFlBQ0YsQ0FBQztBQUNELHlCQUFhLElBQUksS0FBSyxPQUFPO0FBQzdCLG1CQUFPO0FBQUEsVUFDVCxDQUFDO0FBQUEsUUFDSDtBQUNBLGVBQU8sRUFBQyxRQUFRLE9BQU07QUFBQSxNQUN4QjtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQSxRQUFRLFVBQVUsT0FBTyxDQUFDLEdBQUc7QUFDM0IsWUFBSSxZQUFZLE1BQU87QUFDdkIsY0FBTSxXQUFXLGNBQWM7QUFDL0IsWUFBSSxDQUFDLFlBQVksU0FBUyxVQUFVLGVBQWUsQ0FBQyxRQUFTO0FBQzdELGNBQU0sU0FBUyxLQUFLLFlBQVk7QUFDaEMsY0FBTSxJQUFJLElBQUk7QUFDZCxjQUFNLE9BQU8sVUFBVSxJQUFJLFFBQVE7QUFDbkMsWUFBSSxTQUFTLEtBQUssU0FBUyxVQUFhLElBQUksT0FBTyxPQUFRO0FBQzNELGtCQUFVLElBQUksVUFBVSxDQUFDO0FBRXpCLGFBQUssY0FBYyxRQUFRLEVBQUUsS0FBSyxDQUFDLFdBQVc7QUFDNUMsY0FBSSxZQUFZLFNBQVMsQ0FBQyxVQUFVLENBQUMsT0FBTyxDQUFDLFFBQVM7QUFDdEQsZ0JBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxnQkFBTSxPQUFPLElBQUksV0FBVztBQUM1QixpQkFBTyxTQUFTO0FBQ2hCLGdCQUFNLFdBQVcsS0FBSyxRQUFRO0FBQzlCLGdCQUFNLFNBQVMsS0FBSyxVQUFVO0FBQzlCLGNBQUksT0FBTyxjQUFjO0FBQ3ZCLG1CQUFPLGFBQWEsUUFDbEIsU0FBUyxJQUNMLEtBQUssSUFBSSxNQUFNLFlBQVksS0FBSyxPQUFPLElBQUksSUFBSSxLQUFLLE1BQU0sSUFDMUQ7QUFBQSxVQUNSO0FBQ0EsZUFBSyxLQUFLLFFBQVEsUUFBUSxLQUFLLFVBQVUsQ0FBQztBQUMxQyxpQkFBTyxRQUFRLElBQUk7QUFDbkIsZUFBSyxRQUFRLE9BQU87QUFDcEIsaUJBQU8sTUFBTTtBQUFBLFFBQ2YsQ0FBQztBQUFBLE1BQ0g7QUFBQSxNQUNBLFNBQVMsTUFBTTtBQUNiLDRCQUFvQjtBQUNwQixnQkFBUSxRQUFRLElBQUk7QUFDcEIsa0JBQVU7QUFDVixZQUFJLGVBQWdCLGdCQUFlLGdCQUFnQixLQUFLO0FBQUEsTUFDMUQ7QUFBQSxNQUNBLGFBQWE7QUFDWCw0QkFBb0I7QUFDcEIsZ0JBQVEsQ0FBQztBQUNULGtCQUFVO0FBQ1YsWUFBSSxlQUFnQixnQkFBZSxnQkFBZ0IsS0FBSztBQUN4RCxlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsU0FBUyxNQUFNO0FBQUEsTUFDZixhQUFhLFFBQVE7QUFDbkIsb0JBQVksUUFBUSxNQUFNO0FBQzFCLGtCQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsYUFBYSxRQUFRO0FBQ25CLG9CQUFZLFFBQVEsTUFBTTtBQUMxQixrQkFBVTtBQUFBLE1BQ1o7QUFBQSxNQUNBLFVBQVU7QUFDUixtQkFBVztBQUNYLGdCQUFRO0FBQ1IsY0FBTSxNQUFNO0FBQ1osY0FBTSxVQUFVO0FBQ2hCLGNBQU07QUFDTixxQkFBYTtBQUNiLGtCQUFVO0FBQ1Ysa0JBQVU7QUFDVixhQUFLLFNBQVMsUUFBUSxFQUFFLE1BQU0sTUFBTTtBQUFBLFFBQUMsQ0FBQztBQUFBLE1BQ3hDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBQzFiTyxNQUFNLGVBQU4sTUFBbUI7QUFBQSxJQUNoQjtBQUFBLElBQ0EsU0FBUztBQUFBLElBQ1QsYUFBYTtBQUFBLElBRXJCLGNBQWM7QUFDWixXQUFLLFFBQVEsWUFBWTtBQUFBLFFBQ3ZCLFdBQVc7QUFBQSxRQUNYLFdBQVc7QUFBQSxRQUNYLGdCQUFnQjtBQUFBLFFBQ2hCLG9CQUFvQjtBQUFBLE1BQ3RCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFQSxNQUFhLFVBQXlCO0FBQ3BDLFVBQUksS0FBSyxPQUFRO0FBQ2pCLFdBQUssU0FBUztBQUNkLFlBQU0sS0FBSyxNQUFNLEtBQUs7QUFBQSxRQUNwQixLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsUUFDTCxPQUFPO0FBQUEsUUFDUCxXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsUUFDUCxPQUFPO0FBQUEsUUFDUCxNQUFNO0FBQUEsUUFDTixTQUFTO0FBQUEsUUFDVCxPQUFPO0FBQUEsTUFDVCxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRU8sb0JBQTBCO0FBQy9CLFdBQUssS0FBSyxNQUFNLE9BQU8sRUFBRSxLQUFLLE1BQU07QUFDbEMsWUFBSSxDQUFDLEtBQUssWUFBWTtBQUNwQixlQUFLLGFBQWE7QUFDbEIsZUFBSyxNQUFNLFFBQVEsT0FBTyxFQUFFLE1BQU0sTUFBTSxRQUFRLE1BQU0sUUFBUSxJQUFJLENBQUM7QUFBQSxRQUNyRTtBQUFBLE1BQ0YsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVPLFVBQW1CO0FBQ3hCLGFBQU8sS0FBSyxNQUFNLFFBQVE7QUFBQSxJQUM1QjtBQUFBLElBRU8sYUFBc0I7QUFDM0IsYUFBTyxLQUFLLE1BQU0sV0FBVztBQUFBLElBQy9CO0FBQUEsSUFFTyxjQUFvQjtBQUN6QixXQUFLLE1BQU0sUUFBUSxTQUFTLEVBQUUsUUFBUSxNQUFNLFFBQVEsS0FBSyxDQUFDO0FBQUEsSUFDNUQ7QUFBQSxJQUVPLGlCQUF1QjtBQUM1QixXQUFLLE1BQU0sUUFBUSxPQUFPLEVBQUUsUUFBUSxNQUFNLFFBQVEsTUFBTSxVQUFVLElBQUksQ0FBQztBQUFBLElBQ3pFO0FBQUEsSUFFTyxpQkFBdUI7QUFDNUIsV0FBSyxNQUFNLFFBQVEsU0FBUyxFQUFFLFFBQVEsS0FBSyxDQUFDO0FBQUEsSUFDOUM7QUFBQSxJQUVPLHFCQUEyQjtBQUNoQyxXQUFLLE1BQU0sUUFBUSxhQUFhLEVBQUUsUUFBUSxLQUFLLENBQUM7QUFBQSxJQUNsRDtBQUFBLElBRU8saUJBQXVCO0FBQzVCLFdBQUssTUFBTSxRQUFRLFNBQVMsRUFBRSxRQUFRLEtBQUssQ0FBQztBQUFBLElBQzlDO0FBQUEsSUFFTyxjQUFjLGFBQWEsR0FBUztBQUN6QyxXQUFLLE1BQU0sUUFBUSxTQUFTLEVBQUUsUUFBUSxNQUFNLE1BQU0sWUFBWSxVQUFVLEdBQUcsQ0FBQztBQUFBLElBQzlFO0FBQUEsSUFFTyxpQkFBdUI7QUFDNUIsV0FBSyxNQUFNLFFBQVEsUUFBUSxFQUFFLFFBQVEsSUFBSSxDQUFDO0FBQUEsSUFDNUM7QUFBQSxJQUVPLHVCQUE2QjtBQUNsQyxXQUFLLE1BQU0sUUFBUSxXQUFXLEVBQUUsUUFBUSxLQUFLLENBQUM7QUFBQSxJQUNoRDtBQUFBLEVBQ0Y7OztBQ2hGQSxzQkFBbUI7OztBQ0VaLE1BQU0saUJBQWlDO0FBQUEsSUFDNUM7QUFBQSxNQUNFLEtBQUs7QUFBQSxNQUNMLE1BQU07QUFBQSxNQUNOLGFBQWE7QUFBQSxJQUNmO0FBQUEsSUFDQTtBQUFBLE1BQ0UsS0FBSztBQUFBLE1BQ0wsTUFBTTtBQUFBLE1BQ04sYUFBYTtBQUFBLElBQ2Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxLQUFLO0FBQUEsTUFDTCxNQUFNO0FBQUEsTUFDTixhQUFhO0FBQUEsSUFDZjtBQUFBLEVBQ0Y7QUFFTyxNQUFNLG1CQUFxQztBQUFBLElBQ2hEO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixZQUFZO0FBQUEsTUFDWixVQUFVO0FBQUEsTUFDVixXQUFXO0FBQUEsTUFDWCxVQUFVLEVBQUUsSUFBSSxNQUFNLElBQUksS0FBSztBQUFBLE1BQy9CLFVBQVUsRUFBRSxJQUFJLE9BQU8sSUFBSSxLQUFLO0FBQUEsTUFDaEMsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixZQUFZO0FBQUEsTUFDWixVQUFVO0FBQUEsTUFDVixXQUFXO0FBQUEsTUFDWCxVQUFVLEVBQUUsSUFBSSxNQUFNLElBQUksTUFBTTtBQUFBLE1BQ2hDLFVBQVUsRUFBRSxJQUFJLE9BQU8sSUFBSSxNQUFNO0FBQUEsTUFDakMsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixZQUFZO0FBQUEsTUFDWixVQUFVO0FBQUEsTUFDVixXQUFXO0FBQUEsTUFDWCxVQUFVLEVBQUUsSUFBSSxNQUFNLElBQUksS0FBSztBQUFBLE1BQy9CLFVBQVUsRUFBRSxJQUFJLE1BQU0sSUFBSSxLQUFLO0FBQUEsTUFDL0IsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixZQUFZO0FBQUEsTUFDWixVQUFVO0FBQUEsTUFDVixXQUFXO0FBQUEsTUFDWCxVQUFVLEVBQUUsSUFBSSxNQUFNLElBQUksTUFBTTtBQUFBLE1BQ2hDLFVBQVUsRUFBRSxJQUFJLE9BQU8sSUFBSSxNQUFNO0FBQUEsTUFDakMsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLElBQ1I7QUFBQSxFQUNGO0FBRU8sTUFBTSxxQkFBNEM7QUFBQSxJQUN2RDtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsWUFBWTtBQUFBLElBQ2Q7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxZQUFZO0FBQUEsSUFDZDtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLFlBQVk7QUFBQSxJQUNkO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsWUFBWTtBQUFBLElBQ2Q7QUFBQSxFQUNGO0FBRU8sTUFBTSxrQkFBc0M7QUFBQSxJQUNqRDtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsZUFBZTtBQUFBLE1BQ2YsU0FBUztBQUFBLE1BQ1QsUUFBUSxDQUFDLE1BQU0sTUFBTSxNQUFNLE1BQU0sTUFBTSxNQUFNLE1BQU0sTUFBTSxJQUFJO0FBQUEsSUFDL0Q7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxlQUFlO0FBQUEsTUFDZixTQUFTO0FBQUEsTUFDVCxRQUFRLENBQUMsTUFBTSxNQUFNLE1BQU0sTUFBTSxNQUFNLE1BQU0sTUFBTSxNQUFNLElBQUk7QUFBQSxJQUMvRDtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLGVBQWU7QUFBQSxNQUNmLFNBQVM7QUFBQSxNQUNULFFBQVEsQ0FBQyxLQUFNLE1BQU0sTUFBTSxNQUFNLE1BQU0sTUFBTSxNQUFNLE1BQU0sSUFBSTtBQUFBLElBQy9EO0FBQUEsRUFDRjtBQUVPLE1BQU0sZ0JBQTZDO0FBQUEsSUFDeEQsbUJBQW1CO0FBQUEsTUFDakIsSUFBSTtBQUFBLE1BQ0osS0FBSztBQUFBLE1BQ0wsT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sV0FBVztBQUFBLElBQ2I7QUFBQSxJQUNBLFNBQVM7QUFBQSxNQUNQLElBQUk7QUFBQSxNQUNKLEtBQUs7QUFBQSxNQUNMLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxJQUNiO0FBQUEsSUFDQSxTQUFTO0FBQUEsTUFDUCxJQUFJO0FBQUEsTUFDSixLQUFLO0FBQUEsTUFDTCxPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixXQUFXO0FBQUEsSUFDYjtBQUFBLElBQ0EsYUFBYTtBQUFBLE1BQ1gsSUFBSTtBQUFBLE1BQ0osS0FBSztBQUFBLE1BQ0wsT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sV0FBVztBQUFBLElBQ2I7QUFBQSxJQUNBLFlBQVk7QUFBQSxNQUNWLElBQUk7QUFBQSxNQUNKLEtBQUs7QUFBQSxNQUNMLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxJQUNiO0FBQUEsSUFDQSxpQkFBaUI7QUFBQSxNQUNmLElBQUk7QUFBQSxNQUNKLEtBQUs7QUFBQSxNQUNMLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxJQUNiO0FBQUEsRUFDRjtBQUVPLE1BQU0sZ0JBQWdCO0FBQUEsSUFDM0I7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLEVBQ0Y7OztBRGpJTyxNQUFNLG1CQUFOLGNBQStCLGNBQUFDLFFBQU8sTUFBTTtBQUFBLElBQ3pDO0FBQUEsSUFDQTtBQUFBO0FBQUEsSUFHQSxRQUFtQjtBQUFBLElBQ25CLFFBQVE7QUFBQSxJQUNSLFFBQVE7QUFBQSxJQUNSLGVBQWU7QUFBQSxJQUNmLGVBQWU7QUFBQSxJQUNmLG9CQUFvQjtBQUFBLElBQ3BCLGlCQUFpQjtBQUFBLElBQ2pCLFNBQVM7QUFBQSxJQUNULFVBQVU7QUFBQTtBQUFBLElBR1YsZ0JBQWdCLG9CQUFJLElBQVk7QUFBQSxJQUNoQyxlQUF5QixDQUFDO0FBQUEsSUFDMUIsa0JBQWlDO0FBQUEsSUFDakMsc0JBQTJDO0FBQUE7QUFBQSxJQUczQztBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0EscUJBQWdELENBQUM7QUFBQSxJQUVqRDtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQTtBQUFBLElBR0EsWUFBd0IsQ0FBQztBQUFBLElBQ3pCLGVBQWdDO0FBQUEsSUFDaEMsZUFBZ0M7QUFBQSxJQUNoQyxpQkFBaUIsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsSUFFOUIsa0JBQTBDO0FBQUEsSUFDMUMsaUJBQWlCO0FBQUEsSUFDakIsaUJBQWlCO0FBQUEsSUFDakIsa0JBQWtELENBQUM7QUFBQTtBQUFBLElBR25ELGdCQUFnQyxDQUFDO0FBQUEsSUFDakM7QUFBQSxJQUNBLGVBQWU7QUFBQSxJQUNmLHlCQUFrSCxDQUFDO0FBQUEsSUFDbkgsaUJBQXlILENBQUM7QUFBQSxJQUMxSCxlQUFzSSxDQUFDO0FBQUEsSUFDdkk7QUFBQTtBQUFBLElBR0EsU0FBUztBQUFBLE1BQ2YsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLE1BQ0gsU0FBUztBQUFBLE1BQ1QsVUFBVTtBQUFBLE1BQ1YsUUFBUTtBQUFBLE1BQ1IsV0FBVztBQUFBLE1BQ1gsS0FBSztBQUFBLE1BQ0wsS0FBSztBQUFBLE1BQ0wsS0FBSztBQUFBLE1BQ0wsS0FBSztBQUFBLE1BQ0wsZ0JBQWdCO0FBQUEsTUFDaEIsZUFBZTtBQUFBO0FBQUEsTUFDZixhQUFhO0FBQUE7QUFBQSxJQUNmO0FBQUEsSUFFUTtBQUFBLElBRVIsY0FBYztBQUNaLFlBQU0sRUFBRSxLQUFLLG1CQUFtQixDQUFDO0FBQUEsSUFDbkM7QUFBQSxJQUVPLFVBQVUsVUFBd0IsS0FBMEI7QUFDakUsV0FBSyxXQUFXO0FBQ2hCLFdBQUssTUFBTTtBQUFBLElBQ2I7QUFBQSxJQUVPLE9BQWE7QUFDbEIsV0FBSyxRQUFRO0FBQ2IsV0FBSyxRQUFRO0FBQ2IsV0FBSyxRQUFRO0FBQ2IsV0FBSyxlQUFlO0FBQ3BCLFdBQUssZUFBZTtBQUNwQixXQUFLLG9CQUFvQjtBQUN6QixXQUFLLGlCQUFpQjtBQUN0QixXQUFLLFNBQVM7QUFDZCxXQUFLLFVBQVU7QUFFZixXQUFLLGNBQWMsTUFBTTtBQUN6QixXQUFLLGVBQWUsQ0FBQztBQUNyQixXQUFLLGtCQUFrQjtBQUN2QixXQUFLLHNCQUFzQjtBQUUzQixXQUFLLFlBQVksQ0FBQztBQUNsQixXQUFLLGVBQWU7QUFDcEIsV0FBSyxlQUFlO0FBQ3BCLFdBQUssa0JBQWtCO0FBQ3ZCLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssa0JBQWtCLENBQUM7QUFFeEIsV0FBSyxnQkFBZ0IsQ0FBQztBQUN0QixXQUFLLGVBQWU7QUFDcEIsV0FBSyx5QkFBeUIsQ0FBQztBQUMvQixXQUFLLGlCQUFpQixDQUFDO0FBQ3ZCLFdBQUssZUFBZSxDQUFDO0FBQ3JCLFdBQUsscUJBQXFCLENBQUM7QUFDM0IsV0FBSyxPQUFPLGdCQUFnQjtBQUM1QixXQUFLLE9BQU8sY0FBYztBQUFBLElBQzVCO0FBQUEsSUFFTyxVQUFnQjtBQUNyQixXQUFLLEtBQUssTUFBTSxlQUFlLG9DQUFvQztBQUNuRSxXQUFLLEtBQUssTUFBTSxpQkFBaUIsa0NBQWtDO0FBQ25FLFdBQUssS0FBSyxNQUFNLFVBQVUsMkJBQTJCO0FBQ3JELFdBQUssS0FBSyxNQUFNLGdCQUFnQixpQ0FBaUM7QUFDakUsV0FBSyxLQUFLLE1BQU0sYUFBYSw4QkFBOEI7QUFDM0QsV0FBSyxLQUFLLFlBQVksY0FBYyxxQ0FBcUM7QUFBQSxRQUN2RSxZQUFZO0FBQUEsUUFDWixhQUFhO0FBQUEsTUFDZixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRU8sU0FBZTtBQUVwQixXQUFLLFVBQVUsS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLGFBQWEsRUFBRSxVQUFVLEtBQUssR0FBRyxFQUFFLFNBQVMsQ0FBQztBQUdqRixXQUFLLGVBQWUsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLENBQUM7QUFDbEQsV0FBSyxlQUFlLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxDQUFDO0FBQ2xELFdBQUssZUFBZSxLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsQ0FBQztBQUNsRCxXQUFLLGlCQUFpQixLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsRUFBRTtBQUNyRCxXQUFLLGVBQWUsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLEVBQUU7QUFDbkQsV0FBSyxtQkFBbUIsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLEVBQUU7QUFHdkQsV0FBSyxlQUFlLEtBQUssSUFBSSxNQUFNLEdBQUcsR0FBRyxlQUFlLEVBQUUsVUFBVSxLQUFLLEdBQUcsRUFBRSxTQUFTLEVBQUU7QUFDekYsV0FBSyxTQUFTLEtBQUssSUFBSSxNQUFNLEdBQUcsR0FBRyxRQUFRLEVBQUUsVUFBVSxLQUFLLEdBQUcsRUFBRSxTQUFTLEVBQUU7QUFFNUUsV0FBSyxVQUFVLEtBQUssSUFDakIsS0FBSyxHQUFHLEdBQUcsaUJBQWlCO0FBQUEsUUFDM0IsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLFFBQ1AsaUJBQWlCO0FBQUEsUUFDakIsU0FBUyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxNQUN4QixDQUFDLEVBQ0EsVUFBVSxLQUFLLEdBQUcsRUFDbEIsU0FBUyxFQUFFO0FBRWQsV0FBSyxVQUFVLEtBQUssSUFDakIsS0FBSyxHQUFHLEdBQUcsVUFBVTtBQUFBLFFBQ3BCLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxRQUNQLGlCQUFpQjtBQUFBLFFBQ2pCLFNBQVMsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsTUFDeEIsQ0FBQyxFQUNBLFVBQVUsS0FBSyxHQUFHLEVBQ2xCLFNBQVMsRUFBRTtBQUdkLFdBQUssY0FBYyxLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsY0FBYyxFQUFFLFVBQVUsS0FBSyxHQUFHLEVBQUUsU0FBUyxDQUFDLEVBQUUsU0FBUyxJQUFJO0FBR3JHLFdBQUssaUJBQWlCLEtBQUssSUFBSSxVQUFVLEdBQUcsQ0FBQyxFQUFFLFNBQVMsRUFBRTtBQUMxRCxXQUFLLHVCQUF1QixLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsRUFBRTtBQUczRCxXQUFLLE1BQU0sR0FBRyxlQUFlLENBQUMsWUFBa0M7QUFDOUQsYUFBSyxlQUFlLElBQUksUUFBUTtBQUNoQyxhQUFLLGVBQWUsSUFBSSxRQUFRO0FBRWhDLFlBQUksS0FBSyxVQUFVLFdBQVcsS0FBSyxnQkFBZ0IsQ0FBQyxLQUFLLGVBQWUsR0FBRztBQUN6RSxjQUFJLEtBQUssT0FBTyxJQUFJLE1BQU07QUFDeEIsaUJBQUssU0FBUyxlQUFlO0FBQUEsVUFDL0I7QUFBQSxRQUNGLFdBQVcsS0FBSyxVQUFVLFdBQVcsUUFBUSxVQUFVLENBQUMsS0FBSyxlQUFlLEdBQUc7QUFDN0UsZUFBSyxlQUFlO0FBQ3BCLGVBQUsscUJBQXFCLFFBQVEsR0FBRyxRQUFRLENBQUM7QUFBQSxRQUNoRDtBQUFBLE1BQ0YsQ0FBQztBQUVELFdBQUssTUFBTSxHQUFHLGVBQWUsQ0FBQyxZQUFrQztBQUM5RCxhQUFLLFNBQVMsa0JBQWtCO0FBQ2hDLGFBQUssZUFBZSxJQUFJLFFBQVE7QUFDaEMsYUFBSyxlQUFlLElBQUksUUFBUTtBQUNoQyxZQUFJLEtBQUssVUFBVSxXQUFXLENBQUMsS0FBSyxlQUFlLEdBQUc7QUFDcEQsZUFBSyxlQUFlO0FBQ3BCLGVBQUsscUJBQXFCLFFBQVEsR0FBRyxRQUFRLENBQUM7QUFBQSxRQUNoRDtBQUFBLE1BQ0YsQ0FBQztBQUVELFdBQUssTUFBTSxHQUFHLGFBQWEsQ0FBQyxZQUFrQztBQUM1RCxZQUFJLEtBQUssVUFBVSxXQUFXLEtBQUssY0FBYztBQUMvQyxlQUFLLGVBQWUsUUFBUSxHQUFHLFFBQVEsQ0FBQztBQUFBLFFBQzFDO0FBQ0EsYUFBSyxlQUFlO0FBQUEsTUFDdEIsQ0FBQztBQUdELFdBQUssWUFBWSxLQUFLLE1BQU0sT0FBTyxLQUFLLE1BQU0sTUFBTTtBQUNwRCxXQUFLLGdCQUFnQixDQUFDLGFBQWtDO0FBQ3RELGFBQUssWUFBWSxTQUFTLE9BQU8sU0FBUyxNQUFNO0FBQUEsTUFDbEQ7QUFDQSxXQUFLLE1BQU0sR0FBRyxVQUFVLEtBQUssYUFBYTtBQUMxQyxXQUFLLE9BQU8sS0FBSyxZQUFZLE1BQU07QUFDakMsWUFBSSxLQUFLLGVBQWU7QUFDdEIsZUFBSyxNQUFNLElBQUksVUFBVSxLQUFLLGFBQWE7QUFBQSxRQUM3QztBQUFBLE1BQ0YsQ0FBQztBQUdELFdBQUssSUFBSSxTQUFTLEtBQUssU0FBUyxRQUFRLENBQUM7QUFDekMsV0FBSyxJQUFJLFVBQVU7QUFBQSxJQUNyQjtBQUFBLElBRU8sT0FBTyxPQUFlLE9BQXFCO0FBQ2hELFlBQU0sS0FBSyxLQUFLLElBQUksUUFBUSxLQUFNLElBQUk7QUFDdEMsV0FBSyxlQUFlLEVBQUU7QUFBQSxJQUN4QjtBQUFBLElBRU8sSUFBSSxTQUF1QjtBQUNoQyxZQUFNLE9BQU8sSUFBSTtBQUNqQixVQUFJLFlBQVksS0FBSyxJQUFJLEdBQUcsT0FBTztBQUNuQyxhQUFPLFlBQVksR0FBRztBQUNwQixjQUFNLEtBQUssS0FBSyxJQUFJLE1BQU0sU0FBUztBQUNuQyxhQUFLLGVBQWUsRUFBRTtBQUN0QixxQkFBYTtBQUFBLE1BQ2Y7QUFBQSxJQUNGO0FBQUEsSUFFTyxVQUFVLEtBQW9CO0FBQ25DLFdBQUssU0FBUztBQUFBLElBQ2hCO0FBQUEsSUFFTyxjQUFpQztBQUN0QyxZQUFNLFNBQVMsS0FBSyxlQUNoQixFQUFFLEdBQUcsS0FBSyxNQUFNLEtBQUssZUFBZSxDQUFDLEdBQUcsR0FBRyxLQUFLLE1BQU0sS0FBSyxlQUFlLENBQUMsRUFBRSxJQUM3RSxFQUFFLEdBQUcsS0FBSyxPQUFPLEtBQUssT0FBTyxNQUFNLEtBQUssT0FBTyxPQUFPLEdBQUcsR0FBRyxHQUFHLEtBQUssTUFBTSxLQUFLLE9BQU8sR0FBRyxFQUFFO0FBRS9GLGFBQU87QUFBQSxRQUNMLFFBQVEsS0FBSyxVQUFVLFVBQVUsVUFBVSxLQUFLLFVBQVUsV0FBVyxhQUFhO0FBQUEsUUFDbEYsT0FBTyxLQUFLO0FBQUEsUUFDWixPQUFPLEtBQUs7QUFBQSxRQUNaLE9BQU8sS0FBSztBQUFBLFFBQ1osY0FBYyxLQUFLO0FBQUEsUUFDbkIsWUFBWSxpQkFBaUI7QUFBQSxRQUM3QixtQkFBbUIsS0FBSztBQUFBLFFBQ3hCLGdCQUFnQixLQUFLO0FBQUEsUUFDckIsWUFBWSxnQkFBZ0I7QUFBQSxRQUM1QixjQUFjLEtBQUs7QUFBQSxRQUNuQixXQUFXLEtBQUssS0FBSyxtQkFBbUIsS0FBSztBQUFBLFFBQzdDLE9BQU8sS0FBSyxVQUFVLFFBQVEsS0FBSztBQUFBLFFBQ25DLFFBQVE7QUFBQSxNQUNWO0FBQUEsSUFDRjtBQUFBO0FBQUEsSUFJTyxrQkFBd0I7QUFDN0IsV0FBSyxTQUFTLGtCQUFrQjtBQUNoQyxXQUFLLElBQUksc0JBQXNCO0FBQy9CLFdBQUssSUFBSSxVQUFVO0FBQ25CLFdBQUssSUFBSSxvQkFBb0I7QUFDN0IsV0FBSyxxQkFBcUI7QUFFMUIsV0FBSyxRQUFRO0FBQ2IsV0FBSyxRQUFRO0FBQ2IsV0FBSyxlQUFlO0FBQ3BCLFdBQUssb0JBQW9CO0FBQ3pCLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssZUFBZTtBQUNwQixXQUFLLGlCQUFpQjtBQUN0QixXQUFLLGlCQUFpQjtBQUN0QixXQUFLLGNBQWMsTUFBTTtBQUN6QixXQUFLLGVBQWUsQ0FBQztBQUNyQixXQUFLLGtCQUFrQjtBQUN2QixXQUFLLHNCQUFzQjtBQUMzQixXQUFLLHlCQUF5QixDQUFDO0FBQy9CLFdBQUssT0FBTyxnQkFBZ0I7QUFDNUIsV0FBSyxPQUFPLGNBQWM7QUFFMUIsV0FBSyxRQUFRO0FBQ2IsV0FBSyxZQUFZLEtBQUssTUFBTSxPQUFPLEtBQUssTUFBTSxNQUFNO0FBQ3BELFdBQUssd0JBQXdCO0FBQUEsSUFDL0I7QUFBQSxJQUVPLGtCQUF3QjtBQUM3QixVQUFJLEtBQUssVUFBVSxXQUFZO0FBQy9CLFdBQUssZ0JBQWdCO0FBQ3JCLFVBQUksS0FBSyxlQUFlLGVBQWUsUUFBUTtBQUM3QyxhQUFLLHdCQUF3QjtBQUFBLE1BQy9CLE9BQU87QUFDTCxhQUFLLGlCQUFpQjtBQUFBLE1BQ3hCO0FBQUEsSUFDRjtBQUFBLElBRU8sdUJBQTZCO0FBQ2xDLFdBQUssa0JBQWtCO0FBQ3ZCLFVBQUksS0FBSyxhQUFhLFNBQVMsR0FBRztBQUNoQyxjQUFNLFNBQVMsS0FBSyxhQUFhLE1BQU07QUFDdkMsYUFBSyxlQUFlLE1BQU07QUFDMUI7QUFBQSxNQUNGO0FBQ0EsVUFBSSxLQUFLLHFCQUFxQjtBQUM1QixjQUFNLEtBQUssS0FBSztBQUNoQixhQUFLLHNCQUFzQjtBQUMzQixXQUFHO0FBQUEsTUFDTDtBQUFBLElBQ0Y7QUFBQSxJQUVPLG9CQUFvQixhQUE4QjtBQUN2RCxVQUFJLGdCQUFnQixTQUFTO0FBQzNCLGFBQUssSUFBSSxVQUFVO0FBQ25CLGFBQUssSUFBSSxpQkFBaUI7QUFDMUIsYUFBSyxpQkFBaUIsSUFBSTtBQUFBLE1BQzVCLFdBQVcsZ0JBQWdCLFNBQVM7QUFDbEMsYUFBSyxJQUFJLFVBQVU7QUFDbkIsYUFBSyxJQUFJLGlCQUFpQjtBQUMxQixhQUFLLGVBQWUsaUJBQWlCO0FBQ3JDLGFBQUssaUJBQWlCLElBQUk7QUFBQSxNQUM1QixXQUFXLGdCQUFnQixVQUFVO0FBQ25DLGFBQUssSUFBSSxVQUFVO0FBQ25CLGFBQUssSUFBSSxpQkFBaUI7QUFDMUIsYUFBSyxlQUFlLGlCQUFpQjtBQUNyQyxhQUFLLGlCQUFpQixnQkFBZ0I7QUFDdEMsYUFBSyxZQUFZO0FBQUEsTUFDbkI7QUFBQSxJQUNGO0FBQUE7QUFBQSxJQUlRLDBCQUFnQztBQUN0QyxZQUFNLE9BQU8sZUFBZSxLQUFLLFlBQVk7QUFDN0MsV0FBSyxJQUFJLGlCQUFpQixLQUFLLEtBQUssS0FBSyxNQUFNLEtBQUssV0FBVztBQUMvRCxXQUFLLElBQUksVUFBVSxLQUFLLFlBQVksR0FBRyxFQUFFO0FBQUEsSUFDM0M7QUFBQSxJQUVRLGlCQUFpQixZQUFZLE9BQWE7QUFDaEQsV0FBSyxRQUFRO0FBQ2IsV0FBSyxxQkFBcUI7QUFDMUIsV0FBSyxnQkFBZ0I7QUFDckIsV0FBSyxpQkFBaUI7QUFFdEIsV0FBSyxJQUFJO0FBQUEsUUFDUDtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsTUFDRjtBQUNBLFdBQUssSUFBSSxVQUFVLEtBQUssWUFBWSxHQUFHLHVEQUF1RDtBQUM5RixXQUFLLFlBQVksS0FBSyxNQUFNLE9BQU8sS0FBSyxNQUFNLE1BQU07QUFFcEQsVUFBSSxDQUFDLFdBQVc7QUFDZCxhQUFLLGFBQWEsbUJBQW1CO0FBQUEsTUFDdkM7QUFBQSxJQUNGO0FBQUEsSUFFUSxpQkFBaUIsWUFBWSxPQUFhO0FBQ2hELFdBQUssUUFBUTtBQUNiLFdBQUssbUJBQW1CO0FBQ3hCLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUsseUJBQXlCLENBQUM7QUFFL0IsV0FBSyxPQUFPLGdCQUFnQjtBQUM1QixXQUFLLE9BQU8sY0FBYztBQUMxQixXQUFLLDJCQUEyQjtBQUNoQyxXQUFLLDBCQUEwQjtBQUUvQixXQUFLLElBQUk7QUFBQSxRQUNQO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBQ0EsV0FBSyxJQUFJLFVBQVUsS0FBSyxZQUFZLEdBQUcsK0RBQStEO0FBRXRHLFVBQUksQ0FBQyxXQUFXO0FBQ2QsYUFBSyxhQUFhLFlBQVk7QUFBQSxNQUNoQztBQUFBLElBQ0Y7QUFBQSxJQUVRLGNBQW9CO0FBQzFCLFdBQUssUUFBUTtBQUNiLFdBQUssbUJBQW1CO0FBQ3hCLFdBQUssa0JBQWtCO0FBQ3ZCLFdBQUssU0FBUyxxQkFBcUI7QUFHbkMsV0FBSyxPQUFPLElBQUk7QUFBQSxRQUNkLFNBQVMsS0FBSztBQUFBLFFBQ2QsZUFBZTtBQUFBLFFBQ2YsYUFBYTtBQUFBLFFBQ2IsVUFBVTtBQUFBLFFBQ1YsTUFBTTtBQUFBLFFBQ04sVUFBVSxNQUFNLEtBQUssMkJBQTJCO0FBQUEsTUFDbEQsQ0FBQztBQUVELFlBQU0sT0FBTyxLQUFLLFlBQVk7QUFDOUIsV0FBSyxJQUFJLFVBQVUsTUFBTSxFQUFFO0FBQzNCLFdBQUssSUFBSSxvQkFBb0IsSUFBSTtBQUFBLElBQ25DO0FBQUE7QUFBQSxJQUlRLGFBQWEsV0FBbUIsZUFBa0M7QUFDeEUsVUFBSSxLQUFLLGNBQWMsSUFBSSxTQUFTLEdBQUc7QUFDckMsWUFBSSxjQUFlLGVBQWM7QUFDakM7QUFBQSxNQUNGO0FBQ0EsV0FBSyxjQUFjLElBQUksU0FBUztBQUNoQyxVQUFJLGVBQWU7QUFDakIsYUFBSyxzQkFBc0I7QUFBQSxNQUM3QjtBQUNBLFVBQUksS0FBSyxpQkFBaUI7QUFDeEIsYUFBSyxhQUFhLEtBQUssU0FBUztBQUFBLE1BQ2xDLE9BQU87QUFDTCxhQUFLLGVBQWUsU0FBUztBQUFBLE1BQy9CO0FBQUEsSUFDRjtBQUFBLElBRVEsZUFBZSxXQUF5QjtBQUM5QyxZQUFNLE9BQU8sY0FBYyxTQUFTO0FBQ3BDLFVBQUksQ0FBQyxLQUFNO0FBQ1gsV0FBSyxrQkFBa0I7QUFDdkIsV0FBSyxJQUFJLGlCQUFpQixJQUFJO0FBQUEsSUFDaEM7QUFBQSxJQUVRLGlCQUEwQjtBQUNoQyxhQUFPLEtBQUssVUFBVSxLQUFLLElBQUksbUJBQW1CO0FBQUEsSUFDcEQ7QUFBQTtBQUFBLElBSVEsa0JBQXdCO0FBQzlCLFdBQUssWUFBWSxDQUFDO0FBRWxCLGlCQUFXLE9BQU8sa0JBQWtCO0FBRWxDLGNBQU0sa0JBQWtCLEtBQUssSUFBSSxVQUFVLEdBQUcsQ0FBQyxFQUFFLFNBQVMsRUFBRTtBQUM1RCxjQUFNLGFBQWEsS0FBSyxJQUFJLE9BQU8sR0FBRyxHQUFHLElBQUksVUFBVSxJQUFJLEVBQUUsZUFBZSxHQUFHLFVBQVUsSUFBSTtBQUM3RixjQUFNLGFBQWEsS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLGNBQWMsSUFBSSxTQUFTLEVBQUUsZUFBZSxJQUFJLEVBQUU7QUFDMUYsY0FBTSxjQUFjLEtBQUssSUFDdEIsS0FBSyxHQUFHLElBQUksSUFBSSxZQUFZO0FBQUEsVUFDM0IsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsV0FBVztBQUFBLFVBQ1gsT0FBTztBQUFBLFVBQ1AsaUJBQWlCO0FBQUEsVUFDakIsU0FBUyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxRQUN4QixDQUFDLEVBQ0EsVUFBVSxLQUFLLEdBQUc7QUFDckIsd0JBQWdCLElBQUksQ0FBQyxZQUFZLFlBQVksV0FBVyxDQUFDO0FBQ3pELHdCQUFnQixRQUFRLElBQUksRUFBRTtBQUM5Qix3QkFBZ0IsZUFBZSxFQUFFLGVBQWUsS0FBSyxDQUFDO0FBR3RELGNBQU0sa0JBQWtCLEtBQUssSUFBSSxVQUFVLEdBQUcsQ0FBQyxFQUFFLFNBQVMsRUFBRTtBQUM1RCxjQUFNLFdBQVcsS0FBSyxJQUFJLE9BQU8sR0FBRyxHQUFHLElBQUksU0FBVSxJQUFJO0FBQ3pELGNBQU0sYUFBYSxLQUFLLElBQUksT0FBTyxHQUFHLEdBQUcsSUFBSSxTQUFVLElBQUksRUFBRSxlQUFlLEtBQUssVUFBVSxHQUFHO0FBQzlGLGNBQU0sYUFBYSxLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsY0FBYyxJQUFJLFNBQVMsRUFBRSxlQUFlLElBQUksRUFBRSxFQUFFLFNBQVMsSUFBSTtBQUN6RyxjQUFNLGNBQWMsS0FBSyxJQUN0QixLQUFLLEdBQUcsSUFBSSxJQUFJLFlBQVk7QUFBQSxVQUMzQixZQUFZO0FBQUEsVUFDWixVQUFVO0FBQUEsVUFDVixXQUFXO0FBQUEsVUFDWCxPQUFPO0FBQUEsVUFDUCxpQkFBaUI7QUFBQSxVQUNqQixTQUFTLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLFFBQ3hCLENBQUMsRUFDQSxVQUFVLEtBQUssR0FBRztBQUNyQix3QkFBZ0IsSUFBSSxDQUFDLFVBQVUsWUFBWSxZQUFZLFdBQVcsQ0FBQztBQUNuRSx3QkFBZ0IsUUFBUSxJQUFJLEVBQUU7QUFDOUIsd0JBQWdCLGVBQWUsRUFBRSxlQUFlLEtBQUssQ0FBQztBQUV0RCxjQUFNLE9BQWlCO0FBQUEsVUFDckI7QUFBQSxVQUNBLFNBQVM7QUFBQSxVQUNUO0FBQUEsVUFDQTtBQUFBLFVBQ0E7QUFBQSxVQUNBO0FBQUEsVUFDQSxXQUFXLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLFVBQ3hCLFdBQVcsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsUUFDMUI7QUFFQSx3QkFBZ0IsR0FBRyxlQUFlLENBQUMsWUFBa0M7QUFDbkUsY0FBSSxLQUFLLFVBQVUsV0FBVyxLQUFLLFdBQVcsS0FBSyxlQUFlLEVBQUc7QUFDckUsZUFBSyxTQUFTLGtCQUFrQjtBQUNoQyxlQUFLLFNBQVMsZUFBZTtBQUM3QixlQUFLLGVBQWU7QUFDcEIsZUFBSyxlQUFlO0FBQ3BCLGVBQUssZUFBZSxJQUFJLFFBQVE7QUFDaEMsZUFBSyxlQUFlLElBQUksUUFBUTtBQUNoQywwQkFBZ0IsU0FBUyxJQUFJO0FBQzdCLGVBQUssSUFBSTtBQUFBLFlBQ1AsMEJBQXVCLElBQUksS0FBSyxZQUFZLENBQUM7QUFBQSxZQUM3QyxRQUFRLElBQUksSUFBSTtBQUFBLFlBQ2hCO0FBQUEsVUFDRjtBQUFBLFFBQ0YsQ0FBQztBQUVELHdCQUFnQixHQUFHLGVBQWUsTUFBTTtBQUN0QyxjQUFJLEtBQUssVUFBVSxXQUFXLEtBQUssV0FBVyxLQUFLLGVBQWUsRUFBRztBQUVyRSxjQUFJLEtBQUssZ0JBQWdCLEtBQUssYUFBYSxJQUFJLE9BQU8sS0FBSyxJQUFJLElBQUk7QUFDakUsaUJBQUssa0JBQWtCLElBQUk7QUFBQSxVQUM3QixXQUFXLEtBQUssY0FBYztBQUM1QixpQkFBSyxtQkFBbUIsS0FBSyxVQUFVLEdBQUcsS0FBSyxVQUFVLElBQUksSUFBSSxvQ0FBb0MsUUFBUTtBQUM3RyxpQkFBSyxTQUFTLFlBQVk7QUFBQSxVQUM1QjtBQUFBLFFBQ0YsQ0FBQztBQUVELGFBQUssVUFBVSxLQUFLLElBQUk7QUFBQSxNQUMxQjtBQUVBLFdBQUssMkJBQTJCO0FBQUEsSUFDbEM7QUFBQSxJQUVRLGVBQWUsSUFBWSxJQUFrQjtBQUNuRCxZQUFNLE9BQU8sS0FBSztBQUNsQixXQUFLLGVBQWU7QUFDcEIsVUFBSSxDQUFDLEtBQU07QUFDWCxXQUFLLGdCQUFnQixTQUFTLENBQUM7QUFDL0IsV0FBSyxhQUFhLE1BQU07QUFFeEIsWUFBTSxPQUFPLGNBQUFBLFFBQU8sS0FBSyxTQUFTLFFBQVEsSUFBSSxJQUFJLEtBQUssVUFBVSxHQUFHLEtBQUssVUFBVSxDQUFDO0FBQ3BGLFVBQUksUUFBUSxJQUFJO0FBQ2QsYUFBSyxrQkFBa0IsSUFBSTtBQUFBLE1BQzdCO0FBQUEsSUFDRjtBQUFBLElBRVEsa0JBQWtCLE1BQXNCO0FBQzlDLFVBQUksS0FBSyxRQUFTO0FBQ2xCLFdBQUssVUFBVTtBQUNmLFdBQUssZUFBZTtBQUNwQixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLFNBQVM7QUFFZCxXQUFLLFNBQVMsZUFBZTtBQUc3QixXQUFLLFdBQVcsZUFBZSxHQUFHLFNBQVUsQ0FBQztBQUM3QyxXQUFLLFdBQVcsZUFBZSxHQUFHLFNBQVUsQ0FBQztBQUM3QyxZQUFNLGFBQWEsS0FBSyxnQkFBZ0IsS0FBSyxDQUFDO0FBQzlDLGlCQUFXLFNBQVMsQ0FBQztBQUdyQixZQUFNLFFBQVEsS0FBSyxVQUFVLElBQUksS0FBSyxVQUFVLEtBQUs7QUFDckQsWUFBTSxRQUFRLEtBQUssVUFBVSxJQUFJLEtBQUssVUFBVSxLQUFLLE1BQU07QUFDM0QsV0FBSyxlQUFlLEtBQUssVUFBVSxHQUFHLEtBQUssVUFBVSxHQUFHLEtBQUssSUFBSSxLQUFLO0FBQ3RFLFdBQUssZUFBZSxNQUFNLE1BQU0sT0FBUTtBQUV4QyxXQUFLLG1CQUFtQixNQUFNLE9BQU8sSUFBSSxHQUFHLEtBQUssSUFBSSxJQUFJLGlCQUFpQixPQUFRO0FBR2xGLFlBQU0sY0FBZSxLQUFLLGVBQWUsaUJBQWlCLFNBQVU7QUFDcEUsV0FBSyxPQUFPLElBQUk7QUFBQSxRQUNkLFNBQVMsS0FBSztBQUFBLFFBQ2QsZUFBZTtBQUFBLFFBQ2YsVUFBVTtBQUFBLFFBQ1YsTUFBTTtBQUFBLFFBQ04sVUFBVSxNQUFNLEtBQUssMkJBQTJCO0FBQUEsTUFDbEQsQ0FBQztBQUVELFdBQUssSUFBSSxpQkFBaUIsaUJBQWlCLEtBQUssSUFBSSxNQUFNLElBQUk7QUFDOUQsV0FBSyxJQUFJO0FBQUEsUUFDUCxLQUFLLFlBQVk7QUFBQSxRQUNqQixLQUFLLGVBQWUsaUJBQWlCLFNBQ2pDLDREQUNBO0FBQUEsTUFDTjtBQUdBLFlBQU0sYUFBYSxNQUFNO0FBQ3ZCLFlBQUksS0FBSyxnQkFBZ0IsaUJBQWlCLFFBQVE7QUFDaEQsZUFBSyxLQUFLLFlBQVksS0FBSyxNQUFNO0FBQy9CLGdCQUFJLEtBQUssVUFBVSxTQUFTO0FBQzFCLG1CQUFLLGlCQUFpQjtBQUFBLFlBQ3hCO0FBQUEsVUFDRixDQUFDO0FBQUEsUUFDSCxXQUFXLENBQUMsS0FBSyxtQkFBbUIsS0FBSyxnQkFBZ0IsS0FBSyxLQUFLLHNCQUFzQixHQUFHO0FBRTFGLGVBQUssaUJBQWlCO0FBQUEsUUFDeEI7QUFBQSxNQUNGO0FBRUEsVUFBSSxLQUFLLElBQUksYUFBYSxZQUFZLENBQUMsS0FBSyxjQUFjLElBQUksU0FBUyxHQUFHO0FBQ3hFLGFBQUssYUFBYSxXQUFXLFVBQVU7QUFBQSxNQUN6QyxXQUFXLEtBQUssSUFBSSxhQUFhLGFBQWEsQ0FBQyxLQUFLLGNBQWMsSUFBSSxTQUFTLEdBQUc7QUFDaEYsYUFBSyxhQUFhLFdBQVcsVUFBVTtBQUFBLE1BQ3pDLE9BQU87QUFDTCxtQkFBVztBQUFBLE1BQ2I7QUFBQSxJQUNGO0FBQUE7QUFBQSxJQUlRLHdCQUE4QjtBQUNwQyxVQUFJLEtBQUssbUJBQW1CLEtBQUssVUFBVSxRQUFTO0FBRXBELFlBQU0sTUFBTSxtQkFBbUIsS0FBSyxpQkFBaUIsbUJBQW1CLE1BQU07QUFDOUUsV0FBSyxrQkFBa0I7QUFFdkIsWUFBTSxVQUFVLEtBQUssT0FBTyxNQUFNLEtBQUssT0FBTyxPQUFPO0FBQ3JELFlBQU0sU0FBUyxLQUFLLE9BQU8sU0FBUztBQUVwQyxZQUFNLFFBQVEsS0FBSyxJQUFJLEtBQUssS0FBSyxPQUFPLElBQUksRUFBRTtBQUM5QyxZQUFNLFFBQVE7QUFFZCxZQUFNLFlBQVksS0FBSyxJQUFJLFVBQVUsUUFBUSxNQUFNLEVBQUUsU0FBUyxFQUFFO0FBRWhFLFlBQU0sS0FBSyxLQUFLLElBQ2IsVUFBVSxHQUFHLEdBQUcsT0FBTyxPQUFPLFVBQVUsSUFBSSxFQUM1QyxlQUFlLEtBQUssVUFBVSxDQUFDO0FBRWxDLFlBQU0sU0FBUyxLQUFLLElBQ2pCLEtBQUssQ0FBQyxRQUFRLE1BQU0sSUFBSSxDQUFDLFFBQVEsTUFBTSxHQUFHLCtDQUE0QztBQUFBLFFBQ3JGLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxNQUNULENBQUMsRUFDQSxVQUFVLEdBQUcsQ0FBQztBQUVqQixZQUFNLFFBQVEsS0FBSyxJQUNoQixLQUFLLENBQUMsUUFBUSxNQUFNLElBQUksQ0FBQyxRQUFRLE1BQU0sSUFBSSxJQUFJLE9BQU87QUFBQSxRQUNyRCxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsUUFDUCxVQUFVLEVBQUUsT0FBTyxRQUFRLEdBQUc7QUFBQSxNQUNoQyxDQUFDLEVBQ0EsVUFBVSxHQUFHLENBQUM7QUFFakIsWUFBTSxPQUFPLEtBQUssSUFBSSxNQUFNLFFBQVEsTUFBTSxJQUFJLEdBQUcsV0FBVyxFQUFFLGVBQWUsSUFBSSxFQUFFO0FBQ25GLFlBQU0sWUFBWSxLQUFLLElBQ3BCLEtBQUssUUFBUSxNQUFNLElBQUksSUFBSSxTQUFTO0FBQUEsUUFDbkMsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsS0FBSyxHQUFHO0FBRXJCLGdCQUFVLElBQUksQ0FBQyxJQUFJLFFBQVEsT0FBTyxNQUFNLFNBQVMsQ0FBQztBQUNsRCxnQkFBVSxRQUFRLE9BQU8sS0FBSztBQUM5QixnQkFBVSxlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUM7QUFFaEQsZ0JBQVUsR0FBRyxlQUFlLE1BQU07QUFDaEMsWUFBSSxLQUFLLGVBQWUsRUFBRztBQUMzQixhQUFLLHFCQUFxQixJQUFJO0FBQUEsTUFDaEMsQ0FBQztBQUVELFdBQUssa0JBQWtCO0FBQUEsUUFDckI7QUFBQSxRQUNBO0FBQUEsUUFDQSxHQUFHO0FBQUEsUUFDSCxHQUFHO0FBQUEsUUFDSCxLQUFLLEtBQUssT0FBTyxJQUFJLE1BQU0sS0FBSyxLQUFLO0FBQUEsUUFDckMsSUFBSTtBQUFBLFFBQ0osYUFBYTtBQUFBLE1BQ2Y7QUFFQSxXQUFLLFNBQVMsbUJBQW1CO0FBRWpDLFVBQUksQ0FBQyxLQUFLLGNBQWMsSUFBSSxhQUFhLEdBQUc7QUFDMUMsYUFBSyxhQUFhLGFBQWE7QUFBQSxNQUNqQztBQUFBLElBQ0Y7QUFBQSxJQUVRLHFCQUFxQixVQUF5QjtBQUNwRCxZQUFNLE1BQU0sS0FBSztBQUNqQixVQUFJLENBQUMsSUFBSztBQUNWLFdBQUssa0JBQWtCO0FBRXZCLFlBQU0sS0FBSyxJQUFJO0FBQ2YsWUFBTSxLQUFLLElBQUk7QUFDZixZQUFNLGlCQUFpQixJQUFJLElBQUk7QUFDL0IsVUFBSSxVQUFVLFFBQVE7QUFFdEIsVUFBSSxVQUFVO0FBQ1osYUFBSyxxQkFBcUI7QUFDMUIsYUFBSyxTQUFTO0FBQ2QsYUFBSyxTQUFTLGVBQWU7QUFDN0IsYUFBSyxlQUFlLElBQUksSUFBSSxRQUFRO0FBQ3BDLGFBQUssZUFBZSxJQUFJLElBQUksUUFBUTtBQUNwQyxhQUFLLG1CQUFtQixJQUFJLElBQUksdUJBQXVCLE9BQVE7QUFDL0QsYUFBSyxJQUFJLGlCQUFpQix3QkFBd0IsZ0JBQWdCLElBQUk7QUFDdEUsYUFBSyxJQUFJLFVBQVUsS0FBSyxZQUFZLEdBQUcsdURBQXVEO0FBQUEsTUFDaEc7QUFFQSxXQUFLLGlCQUFpQjtBQUFBLElBQ3hCO0FBQUE7QUFBQSxJQUlRLDRCQUFrQztBQUN4QyxXQUFLLG1CQUFtQjtBQUN4QixVQUFJLEtBQUssa0JBQWtCLGdCQUFnQixRQUFRO0FBQ2pELGFBQUsseUJBQXlCO0FBQzlCO0FBQUEsTUFDRjtBQUVBLFlBQU0sV0FBVyxnQkFBZ0IsS0FBSyxjQUFjO0FBQ3BELFlBQU0sZUFBZSxLQUFLLE9BQU8sTUFBTSxLQUFLLEtBQUssT0FBTyxpQkFBaUI7QUFDekUsWUFBTSxnQkFBZ0IsS0FBSyxPQUFPLE1BQU0sS0FBSyxLQUFLLE9BQU8saUJBQWlCO0FBQzFFLFlBQU0sV0FBVyxLQUFLLElBQUksY0FBYyxLQUFLLE9BQU8sSUFBSSxJQUFJO0FBQzVELFlBQU0sWUFBWSxLQUFLLElBQUksZUFBZSxLQUFLLE9BQU8sSUFBSSxJQUFJO0FBRTlELFlBQU0sV0FBVyxLQUFLLE9BQU8sWUFBWSxLQUFLLE9BQU8sU0FBUztBQUM5RCxZQUFNLFFBQVEsS0FBSyxPQUFPLFNBQVMsS0FBSyxTQUFTLFVBQVUsS0FBSyxJQUFJLEtBQUssUUFBUTtBQUVqRixZQUFNLFFBQVEsU0FBUyxPQUFPO0FBQzlCLGVBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGNBQU0sSUFBSSxLQUFLLFFBQVE7QUFDdkIsY0FBTSxLQUFLLGNBQUFBLFFBQU8sS0FBSyxPQUFPLFVBQVUsV0FBVyxDQUFDO0FBQ3BELGNBQU0sS0FBSyxRQUFRLEtBQUssSUFBSSxJQUFJLEtBQUssRUFBRSxJQUFJO0FBQzNDLGNBQU0sZUFBZSxNQUFNLEtBQUssTUFBTSxRQUFRLENBQUM7QUFFL0MsY0FBTSxPQUFPLEtBQUssSUFDZixPQUFPLElBQUksSUFBSSxlQUFlLEtBQUssSUFBSSxlQUFlLFdBQVcsU0FBVSxJQUFJLEVBQy9FLGVBQWUsR0FBRyxlQUFlLFdBQVcsU0FBVSxJQUFJO0FBQzdELGNBQU0sTUFBTSxLQUFLLElBQUksT0FBTyxJQUFJLElBQUksZUFBZSxJQUFJLEdBQUcsVUFBVSxDQUFDLEVBQUUsZUFBZSxHQUFHLFNBQVUsQ0FBQztBQUVwRyxhQUFLLGVBQWUsSUFBSSxDQUFDLE1BQU0sR0FBRyxDQUFDO0FBQ25DLGFBQUssY0FBYyxLQUFLO0FBQUEsVUFDdEIsT0FBTztBQUFBLFVBQ1AsR0FBRztBQUFBLFVBQ0gsR0FBRztBQUFBLFVBQ0gsT0FBTyxTQUFTLE9BQU8sQ0FBQztBQUFBLFVBQ3hCLFNBQVM7QUFBQSxVQUNUO0FBQUEsVUFDQTtBQUFBLFFBQ0YsQ0FBQztBQUFBLE1BQ0g7QUFFQSxXQUFLLElBQUk7QUFBQSxRQUNQLFNBQVMsU0FBUyxNQUFNLFlBQVksQ0FBQyxLQUFLLFNBQVMsYUFBYTtBQUFBLFFBQ2hFO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFDQSxXQUFLLElBQUk7QUFBQSxRQUNQLEtBQUssWUFBWTtBQUFBLFFBQ2pCLFNBQVMsU0FBUyxLQUFLLEtBQUssS0FBSyxpQkFBaUIsQ0FBQyxPQUFPLGdCQUFnQixNQUFNO0FBQUEsTUFDbEY7QUFDQSxXQUFLLDRCQUE0QjtBQUFBLElBQ25DO0FBQUEsSUFFUSxxQkFBcUIsSUFBWSxJQUFrQjtBQUN6RCxVQUFJLFNBQVM7QUFDYixpQkFBVyxNQUFNLEtBQUssZUFBZTtBQUNuQyxZQUFJLEdBQUcsUUFBUztBQUNoQixjQUFNLElBQUksY0FBQUEsUUFBTyxLQUFLLFNBQVMsUUFBUSxJQUFJLElBQUksR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUN6RCxZQUFJLEtBQUssSUFBSTtBQUNYLGFBQUcsVUFBVTtBQUNiLG1CQUFTO0FBQ1QsZ0JBQU0sV0FBVyxHQUFHLFVBQVUsS0FBSyxNQUFNLEtBQUssY0FBYyxTQUFTLENBQUM7QUFDdEUsYUFBRyxJQUFJLGFBQWEsV0FBVyxXQUFXLFNBQVUsQ0FBQztBQUNyRCxhQUFHLEtBQUssZUFBZSxLQUFLLFdBQVcsV0FBVyxVQUFVLENBQUM7QUFFN0QsZ0JBQU0sUUFBUSxRQUFRLElBQUksR0FBRyxTQUFTO0FBQ3RDLGVBQUssU0FBUyxjQUFjLEtBQUs7QUFDakMsZUFBSyxTQUFTO0FBR2QsZ0JBQU0sT0FBTyxLQUFLLElBQUksT0FBTyxHQUFHLEdBQUcsR0FBRyxHQUFHLElBQUksU0FBVSxDQUFDLEVBQUUsZUFBZSxLQUFLLFdBQVcsV0FBVyxTQUFVLElBQUksRUFBRSxTQUFTLEVBQUU7QUFDL0gsZUFBSyxPQUFPLElBQUk7QUFBQSxZQUNkLFNBQVM7QUFBQSxZQUNULFFBQVEsV0FBVyxLQUFLO0FBQUEsWUFDeEIsT0FBTztBQUFBLFlBQ1AsVUFBVTtBQUFBLFlBQ1YsWUFBWSxNQUFNLEtBQUssUUFBUTtBQUFBLFVBQ2pDLENBQUM7QUFFRCxjQUFJLFVBQVU7QUFDWixpQkFBSyxnQkFBZ0IsR0FBRyxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQ25DLGlCQUFLLG1CQUFtQixHQUFHLEdBQUcsR0FBRyxJQUFJLElBQUkseUJBQXlCLFFBQVE7QUFBQSxVQUM1RTtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBRUEsVUFBSSxRQUFRO0FBQ1YsYUFBSyw0QkFBNEI7QUFDakMsYUFBSyxJQUFJO0FBQUEsVUFDUCxLQUFLLFlBQVk7QUFBQSxVQUNqQixTQUFTLGdCQUFnQixLQUFLLGNBQWMsR0FBRyxTQUFTLGVBQWU7QUFBQSxRQUN6RTtBQUVBLFlBQUksS0FBSyxjQUFjLE1BQU0sQ0FBQyxNQUFNLEVBQUUsT0FBTyxHQUFHO0FBQzlDLGVBQUssMkJBQTJCO0FBQUEsUUFDbEM7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsNkJBQW1DO0FBQ3pDLFlBQU0sU0FBUyxLQUFLLE1BQU0sS0FBSyxjQUFjLFNBQVMsQ0FBQztBQUN2RCxZQUFNLGNBQWMsS0FBSyxjQUFjLE1BQU07QUFDN0MsV0FBSyx1QkFBdUIsS0FBSztBQUFBLFFBQy9CLFFBQVEsS0FBSyxjQUFjLElBQUksQ0FBQyxPQUFPLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxFQUFFLEVBQUUsRUFBRTtBQUFBLFFBQzFELFdBQVcsRUFBRSxHQUFHLFlBQVksR0FBRyxHQUFHLFlBQVksRUFBRTtBQUFBLE1BQ2xELENBQUM7QUFFRCxXQUFLLGtCQUFrQjtBQUN2QixXQUFLLFNBQVM7QUFDZCxXQUFLLFNBQVMsZUFBZTtBQUM3QixXQUFLLGdCQUFnQixZQUFZLEdBQUcsWUFBWSxHQUFHLEVBQUU7QUFDckQsV0FBSyxtQkFBbUIsWUFBWSxHQUFHLFlBQVksSUFBSSxJQUFJLHlCQUF5QixPQUFRO0FBRTVGLFdBQUssSUFBSSxVQUFVLEtBQUssWUFBWSxHQUFHLDBCQUEwQixLQUFLLGNBQWMsTUFBTSxnQkFBZ0IsTUFBTSxFQUFFO0FBRWxILFVBQUksS0FBSyxrQkFBa0IsZ0JBQWdCLFFBQVE7QUFDakQsYUFBSyx5QkFBeUI7QUFBQSxNQUNoQyxPQUFPO0FBQ0wsYUFBSyxLQUFLLFlBQVksS0FBSyxNQUFNO0FBQy9CLGNBQUksS0FBSyxVQUFVLFNBQVM7QUFDMUIsaUJBQUssMEJBQTBCO0FBQUEsVUFDakM7QUFBQSxRQUNGLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRjtBQUFBLElBRVEsMkJBQWlDO0FBQ3ZDLFdBQUssbUJBQW1CO0FBQ3hCLFdBQUssSUFBSTtBQUFBLFFBQ1A7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFDQSxXQUFLLGFBQWEsbUJBQW1CLE1BQU07QUFDekMsYUFBSyxZQUFZO0FBQUEsTUFDbkIsQ0FBQztBQUFBLElBQ0g7QUFBQTtBQUFBLElBSVEsZUFBZSxJQUFrQjtBQUN2QyxXQUFLLFdBQVc7QUFHaEIsVUFBSSxLQUFLLGFBQWE7QUFDcEIsYUFBSyxZQUFZLFlBQVksS0FBSyxJQUFJLEtBQUssVUFBVSxJQUFJLElBQUksSUFBSTtBQUFBLE1BQ25FO0FBR0EsVUFBSSxLQUFLLFVBQVUsU0FBUztBQUMxQixjQUFNLFFBQVEsSUFBSSxLQUFLLElBQUksS0FBSyxVQUFVLEdBQUcsSUFBSTtBQUNqRCxtQkFBVyxRQUFRLEtBQUssV0FBVztBQUNqQyxjQUFJLENBQUMsS0FBSyxTQUFTO0FBQ2pCLGlCQUFLLFdBQVcsU0FBUyxLQUFLO0FBQzlCLGlCQUFLLFdBQVcsU0FBUyxJQUFJLFFBQVEsSUFBSTtBQUFBLFVBQzNDO0FBQUEsUUFDRjtBQUVBLFlBQUksQ0FBQyxLQUFLLGVBQWUsR0FBRztBQUUxQixjQUFJLENBQUMsS0FBSyxtQkFBbUIsS0FBSyxlQUFlLGlCQUFpQixRQUFRO0FBQ3hFLGlCQUFLLGtCQUFrQjtBQUN2QixnQkFBSSxLQUFLLGtCQUFrQixHQUFHO0FBQzVCLG1CQUFLLHNCQUFzQjtBQUFBLFlBQzdCO0FBQUEsVUFDRjtBQUdBLGNBQUksS0FBSyxpQkFBaUI7QUFDeEIsa0JBQU0sTUFBTSxLQUFLO0FBQ2pCLGdCQUFJLGVBQWUsS0FBSztBQUN4QixnQkFBSSxNQUFNLElBQUksS0FBSyxLQUFLLElBQUksSUFBSSxXQUFXLElBQUksTUFBTTtBQUNyRCxnQkFBSSxLQUFLLElBQUksS0FBSztBQUVsQixrQkFBTSxPQUFPLEtBQUssT0FBTyxVQUFVO0FBQ25DLGtCQUFNLE9BQU8sS0FBSyxPQUFPLFdBQVc7QUFDcEMsZ0JBQUksSUFBSSxJQUFJLE1BQU07QUFDaEIsa0JBQUksSUFBSTtBQUNSLGtCQUFJLEtBQUssS0FBSyxJQUFJLElBQUksRUFBRTtBQUFBLFlBQzFCLFdBQVcsSUFBSSxJQUFJLE1BQU07QUFDdkIsa0JBQUksSUFBSTtBQUNSLGtCQUFJLEtBQUssQ0FBQyxLQUFLLElBQUksSUFBSSxFQUFFO0FBQUEsWUFDM0I7QUFHQSxnQkFBSSxJQUFJLElBQUksS0FBSyxPQUFPLFlBQVksSUFBSTtBQUN0QyxrQkFBSSxJQUFJLEtBQUssT0FBTyxZQUFZO0FBQ2hDLGtCQUFJLEtBQUssQ0FBQyxLQUFLLElBQUksSUFBSSxFQUFFLElBQUk7QUFBQSxZQUMvQixXQUFXLElBQUksSUFBSSxLQUFLLE9BQU8sU0FBUyxJQUFJO0FBQzFDLGtCQUFJLElBQUksS0FBSyxPQUFPLFNBQVM7QUFDN0Isa0JBQUksS0FBSyxLQUFLLElBQUksSUFBSSxFQUFFO0FBQUEsWUFDMUI7QUFFQSxnQkFBSSxVQUFVLFlBQVksSUFBSSxHQUFHLElBQUksQ0FBQztBQUFBLFVBQ3hDO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFHQSxVQUFJLEtBQUssVUFBVSxTQUFTO0FBQzFCLGNBQU0sUUFBUSxJQUFJLEtBQUssSUFBSSxLQUFLLFVBQVUsR0FBRyxJQUFJO0FBQ2pELG1CQUFXLE1BQU0sS0FBSyxlQUFlO0FBQ25DLGNBQUksQ0FBQyxHQUFHLFNBQVM7QUFDZixlQUFHLEtBQUssU0FBUyxLQUFLO0FBQUEsVUFDeEIsT0FBTztBQUNMLGVBQUcsS0FBSyxTQUFTLENBQUM7QUFBQSxVQUNwQjtBQUFBLFFBQ0Y7QUFHQSxtQkFBVyxRQUFRLEtBQUssd0JBQXdCO0FBQzlDLGNBQUksS0FBSyxPQUFPLElBQUksS0FBSyxHQUFHO0FBQzFCLGlCQUFLLGdCQUFnQixLQUFLLFVBQVUsR0FBRyxLQUFLLFVBQVUsR0FBRyxDQUFDO0FBQUEsVUFDNUQ7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUVBLFdBQUssZ0JBQWdCLEVBQUU7QUFDdkIsV0FBSyxtQkFBbUI7QUFBQSxJQUMxQjtBQUFBLElBRVEscUJBQTJCO0FBRWpDLFdBQUssZUFBZSxNQUFNO0FBQzFCLFdBQUssYUFBYSxNQUFNO0FBRXhCLGlCQUFXLFFBQVEsS0FBSyxXQUFXO0FBQ2pDLFlBQUksQ0FBQyxLQUFLLFFBQVM7QUFDbkIsY0FBTSxLQUFLLEtBQUssVUFBVTtBQUMxQixjQUFNLEtBQUssS0FBSyxVQUFVO0FBQzFCLGNBQU0sS0FBSyxLQUFLLFVBQVU7QUFDMUIsY0FBTSxLQUFLLEtBQUssVUFBVTtBQUMxQixjQUFNLE1BQU0sS0FBSyxNQUFNO0FBQ3ZCLGNBQU0sTUFBTSxLQUFLLE1BQU0sTUFBTTtBQUc3QixhQUFLLGFBQWEsVUFBVSxJQUFJLEtBQUssSUFBSSxPQUFPLElBQUk7QUFDcEQsY0FBTSxRQUFRLElBQUksY0FBQUEsUUFBTyxPQUFPO0FBQUEsVUFDOUIsSUFBSSxjQUFBQSxRQUFPLEtBQUssUUFBUSxJQUFJLEVBQUU7QUFBQSxVQUM5QixJQUFJLGNBQUFBLFFBQU8sS0FBSyxRQUFRLElBQUksRUFBRTtBQUFBLFVBQzlCLElBQUksY0FBQUEsUUFBTyxLQUFLLFFBQVEsSUFBSSxFQUFFO0FBQUEsUUFDaEM7QUFDQSxjQUFNLEtBQUssS0FBSyxjQUFjLEVBQUU7QUFHaEMsYUFBSyxlQUFlLFVBQVUsR0FBRyxVQUFVLElBQUk7QUFDL0MsY0FBTSxLQUFLLEtBQUssZ0JBQWdCLEVBQUU7QUFDbEMsYUFBSyxlQUFlLFVBQVUsS0FBSyxTQUFVLElBQUk7QUFDakQsY0FBTSxLQUFLLEtBQUssZ0JBQWdCLEVBQUU7QUFBQSxNQUNwQztBQUdBLFdBQUssYUFBYSxNQUFNO0FBQ3hCLFVBQUksS0FBSyxVQUFVLFdBQVcsS0FBSyxjQUFjO0FBQy9DLGNBQU0sS0FBSyxLQUFLLGFBQWEsVUFBVTtBQUN2QyxjQUFNLEtBQUssS0FBSyxhQUFhLFVBQVU7QUFDdkMsY0FBTSxLQUFLLEtBQUssZUFBZTtBQUMvQixjQUFNLEtBQUssS0FBSyxlQUFlO0FBRS9CLGFBQUssYUFBYSxVQUFVLEdBQUcsVUFBVSxJQUFJO0FBQzdDLGNBQU0sUUFBUTtBQUNkLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSyxHQUFHO0FBQ2pDLGdCQUFNLEtBQUssSUFBSTtBQUNmLGdCQUFNLEtBQUssS0FBSyxJQUFJLElBQUksSUFBSSxPQUFPLEtBQUs7QUFDeEMsZUFBSyxhQUFhLFVBQVU7QUFDNUIsZUFBSyxhQUFhLE9BQU8sY0FBQUEsUUFBTyxLQUFLLE9BQU8sSUFBSSxJQUFJLEVBQUUsR0FBRyxjQUFBQSxRQUFPLEtBQUssT0FBTyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQ3ZGLGVBQUssYUFBYSxPQUFPLGNBQUFBLFFBQU8sS0FBSyxPQUFPLElBQUksSUFBSSxFQUFFLEdBQUcsY0FBQUEsUUFBTyxLQUFLLE9BQU8sSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUN2RixlQUFLLGFBQWEsV0FBVztBQUFBLFFBQy9CO0FBQ0EsYUFBSyxhQUFhLFVBQVUsVUFBVSxHQUFHO0FBQ3pDLGFBQUssYUFBYSxXQUFXLElBQUksSUFBSSxDQUFDO0FBQUEsTUFDeEM7QUFHQSxXQUFLLGFBQWEsTUFBTTtBQUN4QixVQUFJLEtBQUssdUJBQXVCLFNBQVMsS0FBSyxLQUFLLGNBQWMsU0FBUyxHQUFHO0FBRTNFLG1CQUFXLEtBQUssS0FBSyx3QkFBd0I7QUFDM0MsZUFBSyxhQUFhLFVBQVUsR0FBRyxTQUFVLElBQUk7QUFDN0MsZUFBSyxhQUFhLFVBQVU7QUFDNUIsWUFBRSxPQUFPLFFBQVEsQ0FBQyxJQUFJLFFBQVE7QUFDNUIsZ0JBQUksUUFBUSxFQUFHLE1BQUssYUFBYSxPQUFPLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFBQSxnQkFDN0MsTUFBSyxhQUFhLE9BQU8sR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUFBLFVBQzFDLENBQUM7QUFDRCxlQUFLLGFBQWEsV0FBVztBQUFBLFFBQy9CO0FBR0EsWUFBSSxLQUFLLGNBQWMsU0FBUyxHQUFHO0FBQ2pDLGVBQUssYUFBYSxVQUFVLEdBQUcsVUFBVSxJQUFJO0FBQzdDLGVBQUssYUFBYSxVQUFVO0FBQzVCLGVBQUssY0FBYyxRQUFRLENBQUMsSUFBSSxRQUFRO0FBQ3RDLGdCQUFJLFFBQVEsRUFBRyxNQUFLLGFBQWEsT0FBTyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQUEsZ0JBQzdDLE1BQUssYUFBYSxPQUFPLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFBQSxVQUMxQyxDQUFDO0FBQ0QsZUFBSyxhQUFhLFdBQVc7QUFHN0IsZUFBSyxhQUFhLFVBQVUsR0FBRyxTQUFVLElBQUk7QUFDN0MsbUJBQVMsSUFBSSxHQUFHLElBQUksS0FBSyxjQUFjLFNBQVMsR0FBRyxLQUFLO0FBQ3RELGdCQUFJLEtBQUssY0FBYyxDQUFDLEVBQUUsV0FBVyxLQUFLLGNBQWMsSUFBSSxDQUFDLEVBQUUsU0FBUztBQUN0RSxtQkFBSyxhQUFhLFVBQVU7QUFDNUIsbUJBQUssYUFBYSxPQUFPLEtBQUssY0FBYyxDQUFDLEVBQUUsR0FBRyxLQUFLLGNBQWMsQ0FBQyxFQUFFLENBQUM7QUFDekUsbUJBQUssYUFBYSxPQUFPLEtBQUssY0FBYyxJQUFJLENBQUMsRUFBRSxHQUFHLEtBQUssY0FBYyxJQUFJLENBQUMsRUFBRSxDQUFDO0FBQ2pGLG1CQUFLLGFBQWEsV0FBVztBQUFBLFlBQy9CO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFHQSxZQUFJLEtBQUssdUJBQXVCLFVBQVUsR0FBRztBQUMzQyxnQkFBTSxZQUFZLE9BQU8sS0FBSyxJQUFJLEtBQUssVUFBVSxDQUFDLElBQUk7QUFDdEQsZUFBSyxhQUFhLFVBQVUsSUFBSSxVQUFVLFlBQVksR0FBRztBQUN6RCxlQUFLLGFBQWEsVUFBVTtBQUM1QixlQUFLLHVCQUF1QixRQUFRLENBQUMsR0FBRyxRQUFRO0FBQzlDLGdCQUFJLFFBQVEsRUFBRyxNQUFLLGFBQWEsT0FBTyxFQUFFLFVBQVUsR0FBRyxFQUFFLFVBQVUsSUFBSSxFQUFFO0FBQUEsZ0JBQ3BFLE1BQUssYUFBYSxPQUFPLEVBQUUsVUFBVSxHQUFHLEVBQUUsVUFBVSxJQUFJLEVBQUU7QUFBQSxVQUNqRSxDQUFDO0FBQ0QsZUFBSyxhQUFhLFdBQVc7QUFFN0IsZUFBSyxhQUFhLFVBQVUsR0FBRyxVQUFVLElBQUk7QUFDN0MsZUFBSyxhQUFhLFVBQVU7QUFDNUIsZUFBSyx1QkFBdUIsUUFBUSxDQUFDLEdBQUcsUUFBUTtBQUM5QyxnQkFBSSxRQUFRLEVBQUcsTUFBSyxhQUFhLE9BQU8sRUFBRSxVQUFVLEdBQUcsRUFBRSxVQUFVLElBQUksRUFBRTtBQUFBLGdCQUNwRSxNQUFLLGFBQWEsT0FBTyxFQUFFLFVBQVUsR0FBRyxFQUFFLFVBQVUsSUFBSSxFQUFFO0FBQUEsVUFDakUsQ0FBQztBQUNELGVBQUssYUFBYSxXQUFXO0FBRzdCLHFCQUFXLEtBQUssS0FBSyx3QkFBd0I7QUFDM0Msa0JBQU0sU0FBUyxLQUFLLEtBQUssSUFBSSxLQUFLLFVBQVUsR0FBRyxJQUFJO0FBQ25ELGlCQUFLLG1CQUFtQixFQUFFLFVBQVUsSUFBSSxRQUFRLEVBQUUsVUFBVSxHQUFHLEVBQUU7QUFDakUsaUJBQUssbUJBQW1CLEVBQUUsVUFBVSxJQUFJLFFBQVEsRUFBRSxVQUFVLEdBQUcsQ0FBQztBQUFBLFVBQ2xFO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxtQkFBbUIsR0FBVyxHQUFXLEtBQW1CO0FBQ2xFLFdBQUssYUFBYSxVQUFVLEtBQUssVUFBVSxJQUFJO0FBQy9DLFdBQUssYUFBYSxVQUFVO0FBQzVCLFdBQUssYUFBYSxPQUFPLElBQUksTUFBTSxJQUFJLENBQUM7QUFDeEMsV0FBSyxhQUFhLE9BQU8sSUFBSSxNQUFNLElBQUksQ0FBQztBQUN4QyxXQUFLLGFBQWEsT0FBTyxJQUFJLE1BQU0sR0FBRyxJQUFJLENBQUM7QUFDM0MsV0FBSyxhQUFhLE9BQU8sSUFBSSxNQUFNLElBQUksQ0FBQztBQUN4QyxXQUFLLGFBQWEsT0FBTyxJQUFJLE1BQU0sR0FBRyxJQUFJLENBQUM7QUFDM0MsV0FBSyxhQUFhLFdBQVc7QUFBQSxJQUMvQjtBQUFBLElBRVEsOEJBQW9DO0FBQzFDLFdBQUssa0JBQWtCO0FBQ3ZCLFVBQUksS0FBSyxVQUFVLFdBQVcsS0FBSyxjQUFjLFdBQVcsRUFBRztBQUUvRCxZQUFNLFNBQVMsS0FBSyxJQUFJLEtBQUssS0FBSyxPQUFPLElBQUksRUFBRTtBQUMvQyxZQUFNLFNBQVM7QUFDZixZQUFNLE1BQU0sS0FBSyxPQUFPLElBQUksVUFBVTtBQUN0QyxZQUFNLEtBQUssS0FBSyxPQUFPLFlBQVksU0FBUztBQUc1QyxXQUFLLHFCQUFxQixVQUFVLFVBQVUsSUFBSTtBQUNsRCxXQUFLLHFCQUFxQixnQkFBZ0IsSUFBSSxJQUFJLFFBQVEsUUFBUSxDQUFDO0FBQ25FLFdBQUsscUJBQXFCLFVBQVUsR0FBRyxTQUFVLElBQUk7QUFDckQsV0FBSyxxQkFBcUIsa0JBQWtCLElBQUksSUFBSSxRQUFRLFFBQVEsQ0FBQztBQUdyRSxXQUFLLHFCQUFxQixVQUFVLEdBQUcsU0FBVSxJQUFJO0FBQ3JELGVBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGNBQU0sS0FBSyxLQUFNLFNBQVMsSUFBSztBQUMvQixhQUFLLHFCQUFxQixZQUFZLEtBQUssR0FBRyxJQUFJLEtBQUssU0FBUyxHQUFHLEVBQUU7QUFBQSxNQUN2RTtBQUVBLFlBQU0sV0FBVyxLQUFLO0FBQ3RCLFlBQU0sWUFBWSxLQUFLLFNBQVM7QUFDaEMsWUFBTSxVQUFVLEtBQUs7QUFDckIsWUFBTSxhQUFhLEtBQUssU0FBUztBQUdqQyxZQUFNLGFBQWlFLENBQUM7QUFDeEUsWUFBTSxJQUFJLEtBQUssY0FBYztBQUM3QixlQUFTLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSztBQUMxQixjQUFNLEtBQUssS0FBSyxjQUFjLENBQUM7QUFDL0IsWUFBSSxDQUFDLEdBQUcsUUFBUztBQUNqQixjQUFNLEtBQUssY0FBQUEsUUFBTyxLQUFLLE9BQU8sVUFBVSxXQUFXLEtBQUssSUFBSSxFQUFFO0FBQzlELGNBQU0sS0FBSyxjQUFBQSxRQUFPLEtBQUssT0FBTyxTQUFTLFlBQVksR0FBRyxLQUFLO0FBQzNELG1CQUFXLEtBQUssRUFBRSxHQUFHLElBQUksR0FBRyxJQUFJLFVBQVUsTUFBTSxLQUFLLE1BQU0sSUFBSSxDQUFDLEVBQUUsQ0FBQztBQUFBLE1BQ3JFO0FBRUEsVUFBSSxXQUFXLFVBQVUsR0FBRztBQUUxQixhQUFLLHFCQUFxQixVQUFVLFNBQVUsSUFBSTtBQUNsRCxhQUFLLHFCQUFxQixVQUFVO0FBQ3BDLGFBQUsscUJBQXFCLE9BQU8sV0FBVyxDQUFDLEVBQUUsR0FBRyxVQUFVO0FBQzVELG1CQUFXLE1BQU0sWUFBWTtBQUMzQixlQUFLLHFCQUFxQixPQUFPLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFBQSxRQUM3QztBQUNBLGFBQUsscUJBQXFCLE9BQU8sV0FBVyxXQUFXLFNBQVMsQ0FBQyxFQUFFLEdBQUcsVUFBVTtBQUNoRixhQUFLLHFCQUFxQixVQUFVO0FBQ3BDLGFBQUsscUJBQXFCLFNBQVM7QUFHbkMsYUFBSyxxQkFBcUIsVUFBVSxLQUFLLFNBQVUsQ0FBQztBQUNwRCxhQUFLLHFCQUFxQixVQUFVO0FBQ3BDLG1CQUFXLFFBQVEsQ0FBQyxJQUFJLFFBQVE7QUFDOUIsY0FBSSxRQUFRLEVBQUcsTUFBSyxxQkFBcUIsT0FBTyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQUEsY0FDckQsTUFBSyxxQkFBcUIsT0FBTyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQUEsUUFDbEQsQ0FBQztBQUNELGFBQUsscUJBQXFCLFdBQVc7QUFBQSxNQUN2QztBQUVBLGlCQUFXLE1BQU0sWUFBWTtBQUMzQixhQUFLLHFCQUFxQixVQUFVLEdBQUcsV0FBVyxXQUFXLFNBQVUsQ0FBQztBQUN4RSxhQUFLLHFCQUFxQixXQUFXLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxXQUFXLE1BQU0sQ0FBQztBQUFBLE1BQ3hFO0FBRUEsWUFBTSxXQUFXLGdCQUFnQixLQUFLLGNBQWM7QUFDcEQsWUFBTSxXQUFXLEtBQUssSUFDbkIsS0FBSyxLQUFLLElBQUksS0FBSyxHQUFHLDRCQUF5QixVQUFVLFNBQVMsb0JBQW9CLElBQUk7QUFBQSxRQUN6RixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsU0FBUyxFQUFFO0FBQ2QsWUFBTSxXQUFXLEtBQUssSUFDbkIsS0FBSyxLQUFLLFNBQVMsSUFBSSxLQUFLLEdBQUcsMkJBQXNCO0FBQUEsUUFDcEQsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRyxDQUFDLEVBQ2QsU0FBUyxFQUFFO0FBRWQsV0FBSyxtQkFBbUIsS0FBSyxVQUFVLFFBQVE7QUFBQSxJQUNqRDtBQUFBLElBRVEsb0JBQTBCO0FBQ2hDLFdBQUsscUJBQXFCLE1BQU07QUFDaEMsaUJBQVcsT0FBTyxLQUFLLG9CQUFvQjtBQUN6QyxZQUFJLFFBQVE7QUFBQSxNQUNkO0FBQ0EsV0FBSyxxQkFBcUIsQ0FBQztBQUFBLElBQzdCO0FBQUE7QUFBQSxJQUlRLGVBQWUsR0FBVyxHQUFXLE9BQXFCO0FBQ2hFLGVBQVMsSUFBSSxHQUFHLElBQUksSUFBSSxLQUFLO0FBQzNCLGNBQU0sTUFBTyxLQUFLLEtBQUssSUFBSSxJQUFLLE1BQU0sS0FBSyxPQUFPLElBQUksT0FBTztBQUM3RCxjQUFNLE1BQU0sS0FBSyxLQUFLLE9BQU8sSUFBSTtBQUNqQyxhQUFLLGFBQWEsS0FBSztBQUFBLFVBQ3JCO0FBQUEsVUFDQTtBQUFBLFVBQ0EsSUFBSSxLQUFLLElBQUksR0FBRyxJQUFJO0FBQUEsVUFDcEIsSUFBSSxLQUFLLElBQUksR0FBRyxJQUFJO0FBQUEsVUFDcEIsTUFBTTtBQUFBLFVBQ04sU0FBUyxPQUFPLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDaEMsUUFBUSxNQUFNLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDOUI7QUFBQSxRQUNGLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRjtBQUFBLElBRVEsZ0JBQWdCLEdBQVcsR0FBVyxPQUFxQjtBQUNqRSxlQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixhQUFLLGVBQWUsS0FBSztBQUFBLFVBQ3ZCLEdBQUcsS0FBSyxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQUEsVUFDL0IsR0FBRyxLQUFLLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxVQUMvQixLQUFLLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxVQUM1QixJQUFJLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxVQUMxQixNQUFNO0FBQUEsVUFDTixTQUFTLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxVQUMvQixRQUFRLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxRQUNoQyxDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0Y7QUFBQSxJQUVRLGdCQUFnQixJQUFrQjtBQUN4QyxXQUFLLGlCQUFpQixNQUFNO0FBRTVCLGVBQVMsSUFBSSxLQUFLLGFBQWEsU0FBUyxHQUFHLEtBQUssR0FBRyxLQUFLO0FBQ3RELGNBQU0sSUFBSSxLQUFLLGFBQWEsQ0FBQztBQUM3QixVQUFFLFFBQVE7QUFDVixZQUFJLEVBQUUsUUFBUSxFQUFFLFNBQVM7QUFDdkIsZUFBSyxhQUFhLE9BQU8sR0FBRyxDQUFDO0FBQzdCO0FBQUEsUUFDRjtBQUNBLFVBQUUsS0FBSyxFQUFFLEtBQUs7QUFDZCxVQUFFLEtBQUssRUFBRSxLQUFLO0FBQ2QsVUFBRSxNQUFNO0FBQ1IsVUFBRSxNQUFNO0FBQ1IsY0FBTSxRQUFRLElBQUksRUFBRSxPQUFPLEVBQUU7QUFDN0IsYUFBSyxpQkFBaUIsVUFBVSxFQUFFLE9BQU8sUUFBUSxJQUFJO0FBQ3JELGFBQUssaUJBQWlCLFdBQVcsRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLE1BQU07QUFBQSxNQUNyRDtBQUVBLGVBQVMsSUFBSSxLQUFLLGVBQWUsU0FBUyxHQUFHLEtBQUssR0FBRyxLQUFLO0FBQ3hELGNBQU0sSUFBSSxLQUFLLGVBQWUsQ0FBQztBQUMvQixVQUFFLFFBQVE7QUFDVixZQUFJLEVBQUUsUUFBUSxFQUFFLFNBQVM7QUFDdkIsZUFBSyxlQUFlLE9BQU8sR0FBRyxDQUFDO0FBQy9CO0FBQUEsUUFDRjtBQUNBLFVBQUUsS0FBSyxFQUFFLEtBQUs7QUFDZCxVQUFFLEtBQUssRUFBRSxLQUFLO0FBQ2QsY0FBTSxRQUFRLElBQUksRUFBRSxPQUFPLEVBQUU7QUFDN0IsYUFBSyxpQkFBaUIsVUFBVSxFQUFFLE9BQU8sRUFBRSxVQUFVLE9BQU8sV0FBVyxVQUFVLEtBQUs7QUFDdEYsYUFBSyxpQkFBaUIsV0FBVyxFQUFFLEdBQUcsRUFBRSxHQUFHLEVBQUUsTUFBTTtBQUFBLE1BQ3JEO0FBQUEsSUFDRjtBQUFBLElBRVEsbUJBQW1CLEdBQVcsR0FBVyxNQUFjLE9BQXFCO0FBQ2xGLFlBQU0sWUFBWSxLQUFLLElBQUksVUFBVSxHQUFHLENBQUMsRUFBRSxTQUFTLEVBQUU7QUFDdEQsWUFBTSxRQUFRLEtBQUssSUFDaEIsS0FBSyxHQUFHLEdBQUcsTUFBTTtBQUFBLFFBQ2hCLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxNQUNULENBQUMsRUFDQSxVQUFVLEtBQUssR0FBRztBQUNyQixZQUFNLE9BQU87QUFDYixZQUFNLE9BQU87QUFDYixZQUFNLEtBQUssS0FBSyxJQUNiLFVBQVUsR0FBRyxHQUFHLE1BQU0sUUFBUSxPQUFPLEdBQUcsTUFBTSxTQUFTLE9BQU8sR0FBRyxPQUFPLElBQUksRUFDNUUsZUFBZSxLQUFLLFVBQVUsR0FBRztBQUNwQyxnQkFBVSxJQUFJLENBQUMsSUFBSSxLQUFLLENBQUM7QUFDekIsV0FBSyxnQkFBZ0IsS0FBSyxTQUFTO0FBRW5DLFdBQUssT0FBTyxJQUFJO0FBQUEsUUFDZCxTQUFTO0FBQUEsUUFDVCxHQUFHLElBQUk7QUFBQSxRQUNQLE9BQU87QUFBQSxRQUNQLFVBQVU7QUFBQSxRQUNWLE1BQU07QUFBQSxRQUNOLFlBQVksTUFBTTtBQUNoQixnQkFBTSxNQUFNLEtBQUssZ0JBQWdCLFFBQVEsU0FBUztBQUNsRCxjQUFJLE9BQU8sRUFBRyxNQUFLLGdCQUFnQixPQUFPLEtBQUssQ0FBQztBQUNoRCxvQkFBVSxRQUFRO0FBQUEsUUFDcEI7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBQUE7QUFBQSxJQUlRLHFCQUEyQjtBQUNqQyxpQkFBVyxRQUFRLEtBQUssV0FBVztBQUNqQyxhQUFLLGdCQUFnQixRQUFRO0FBQzdCLGFBQUssZ0JBQWdCLFFBQVE7QUFBQSxNQUMvQjtBQUNBLFdBQUssWUFBWSxDQUFDO0FBQ2xCLFdBQUssZUFBZTtBQUNwQixXQUFLLGVBQWU7QUFDcEIsVUFBSSxLQUFLLGlCQUFpQjtBQUN4QixhQUFLLGdCQUFnQixVQUFVLFFBQVE7QUFDdkMsYUFBSyxrQkFBa0I7QUFBQSxNQUN6QjtBQUNBLFdBQUssZUFBZSxNQUFNO0FBQzFCLFdBQUssYUFBYSxNQUFNO0FBQ3hCLFdBQUssYUFBYSxNQUFNO0FBQUEsSUFDMUI7QUFBQSxJQUVRLHFCQUEyQjtBQUNqQyxXQUFLLGVBQWUsVUFBVSxJQUFJO0FBQ2xDLFdBQUssZ0JBQWdCLENBQUM7QUFBQSxJQUN4QjtBQUFBLElBRVEsdUJBQTZCO0FBQ25DLFdBQUssbUJBQW1CO0FBQ3hCLFdBQUssbUJBQW1CO0FBQ3hCLFdBQUssa0JBQWtCO0FBQ3ZCLFdBQUssYUFBYSxNQUFNO0FBQ3hCLGlCQUFXLEtBQUssS0FBSyxpQkFBaUI7QUFDcEMsVUFBRSxRQUFRO0FBQUEsTUFDWjtBQUNBLFdBQUssa0JBQWtCLENBQUM7QUFBQSxJQUMxQjtBQUFBO0FBQUEsSUFJUSxZQUFZLE9BQWUsUUFBc0I7QUFDdkQsV0FBSyxPQUFPLElBQUksS0FBSyxJQUFJLEtBQUssS0FBSztBQUNuQyxXQUFLLE9BQU8sSUFBSSxLQUFLLElBQUksS0FBSyxNQUFNO0FBRXBDLFlBQU0sYUFBYSxTQUFTO0FBQzVCLFlBQU0sV0FBVyxRQUFRO0FBRXpCLFdBQUssT0FBTyxTQUFTLGFBQWEsS0FBSztBQUN2QyxXQUFLLE9BQU8sWUFBWSxVQUFVLGFBQWEsS0FBSztBQUNwRCxXQUFLLE9BQU8sVUFBVSxXQUFXLEtBQUs7QUFDdEMsV0FBSyxPQUFPLFdBQVcsU0FBUyxXQUFXLEtBQUs7QUFHaEQsWUFBTSxVQUFVLEtBQUssSUFBSSxRQUFRLE1BQU0sU0FBUyxJQUFJO0FBQ3BELFdBQUssUUFBUSxZQUFZLFFBQVEsS0FBSyxTQUFTLEdBQUcsRUFBRSxTQUFTLE9BQU87QUFHcEUsV0FBSyxhQUFhLE1BQU07QUFDeEIsV0FBSyxhQUFhLFVBQVUsR0FBRyxVQUFVLElBQUk7QUFDN0MsWUFBTSxPQUFPLFdBQVcsSUFBSTtBQUM1QixZQUFNLE9BQU8sYUFBYSxJQUFJO0FBQzlCLGVBQVMsSUFBSSxHQUFHLElBQUksTUFBTSxLQUFLO0FBQzdCLGNBQU0sS0FBTSxRQUFRLE9BQVE7QUFDNUIsYUFBSyxhQUFhLFlBQVksSUFBSSxHQUFHLElBQUksTUFBTTtBQUFBLE1BQ2pEO0FBQ0EsZUFBUyxJQUFJLEdBQUcsSUFBSSxNQUFNLEtBQUs7QUFDN0IsY0FBTSxLQUFNLFNBQVMsT0FBUTtBQUM3QixhQUFLLGFBQWEsWUFBWSxHQUFHLElBQUksT0FBTyxFQUFFO0FBQUEsTUFDaEQ7QUFHQSxZQUFNLGNBQWMsYUFBYSxLQUFLLFdBQVcsS0FBSztBQUN0RCxXQUFLLFlBQ0YsZUFBZSxhQUFhLFdBQVcsRUFDdkMsWUFBWSxRQUFRLGNBQWMsT0FBTyxJQUFJLEtBQUssT0FBTyxZQUFZLGNBQWMsSUFBSTtBQUUxRixXQUFLLDJCQUEyQjtBQUVoQyxVQUFJLEtBQUssVUFBVSxXQUFXLEtBQUssY0FBYyxTQUFTLEdBQUc7QUFFM0QsY0FBTSxlQUFlLEtBQUssY0FBYyxJQUFJLENBQUMsTUFBTSxFQUFFLE9BQU87QUFDNUQsYUFBSywwQkFBMEI7QUFDL0IscUJBQWEsUUFBUSxDQUFDLFlBQVksUUFBUTtBQUN4QyxjQUFJLGNBQWMsS0FBSyxjQUFjLEdBQUcsR0FBRztBQUN6QyxpQkFBSyxjQUFjLEdBQUcsRUFBRSxVQUFVO0FBQ2xDLGtCQUFNLFdBQVcsUUFBUSxLQUFLLE1BQU0sS0FBSyxjQUFjLFNBQVMsQ0FBQztBQUNqRSxpQkFBSyxjQUFjLEdBQUcsRUFBRSxJQUFJLGFBQWEsV0FBVyxXQUFXLFNBQVUsQ0FBQztBQUFBLFVBQzVFO0FBQUEsUUFDRixDQUFDO0FBQ0QsYUFBSyw0QkFBNEI7QUFBQSxNQUNuQztBQUFBLElBQ0Y7QUFBQSxJQUVRLDZCQUFtQztBQUN6QyxZQUFNLFNBQVMsS0FBSyxPQUFPLFdBQVcsS0FBSyxPQUFPO0FBQ2xELFlBQU0sU0FBUyxLQUFLLElBQUksS0FBSyxLQUFLLE9BQU8sWUFBWSxLQUFLLE9BQU8sTUFBTTtBQUN2RSxZQUFNLFdBQVcsS0FBSyxPQUFPLFNBQVMsS0FBSyxPQUFPLGFBQWEsT0FBTyxLQUFLLFVBQVUsVUFBVSxLQUFLO0FBR3BHLFlBQU0sWUFBYSxTQUFTLE9BQVE7QUFDcEMsWUFBTSxZQUFhLFNBQVMsT0FBUTtBQUNwQyxZQUFNLFFBQVEsY0FBQUEsUUFBTyxLQUFLLE1BQU0sS0FBSyxJQUFJLFdBQVcsU0FBUyxHQUFHLE1BQU0sSUFBSTtBQUMxRSxXQUFLLE9BQU8saUJBQWlCO0FBRTdCLFlBQU0sVUFBVSxLQUFLLE9BQU8sSUFBSTtBQUNoQyxZQUFNLGNBQWMsS0FBSyxJQUFJLFNBQVMsTUFBTSxNQUFNLFFBQVEsRUFBRTtBQUM1RCxZQUFNLGdCQUFnQixNQUFNO0FBQzVCLFlBQU0sY0FBYyxLQUFLLE9BQU8sY0FBYyxLQUFLLElBQUksSUFBSSxTQUFTLElBQUk7QUFDeEUsWUFBTSxVQUFVLGNBQUFBLFFBQU8sS0FBSyxPQUFPLGFBQWEsZUFBZSxLQUFLLE9BQU8sYUFBYSxJQUFJO0FBRTVGLFdBQUssT0FBTyxNQUFNLFVBQVU7QUFDNUIsV0FBSyxPQUFPLE1BQU0sVUFBVSxLQUFLO0FBQ2pDLFdBQUssT0FBTyxNQUFNLFVBQVU7QUFDNUIsV0FBSyxPQUFPLE1BQU0sVUFBVSxLQUFLO0FBRWpDLFdBQUssYUFBYSxZQUFZLEtBQUssT0FBTyxLQUFLLEtBQUssT0FBTyxHQUFHLEVBQUUsU0FBUyxLQUFLO0FBQzlFLFdBQUssT0FBTyxZQUFZLEtBQUssT0FBTyxLQUFLLEtBQUssT0FBTyxHQUFHLEVBQUUsU0FBUyxLQUFLO0FBRXhFLFlBQU0sZUFBZSxNQUFNO0FBQzNCLFdBQUssUUFBUSxZQUFZLEtBQUssT0FBTyxNQUFNLEtBQUssT0FBTyxLQUFLLElBQUksS0FBSyxPQUFPLFlBQVksSUFBSSxLQUFLLE9BQU8sTUFBTSxZQUFZLENBQUM7QUFDM0gsV0FBSyxRQUFRLFlBQVksS0FBSyxPQUFPLE1BQU0sS0FBSyxPQUFPLEtBQUssSUFBSSxLQUFLLE9BQU8sWUFBWSxJQUFJLEtBQUssT0FBTyxNQUFNLFlBQVksQ0FBQztBQUUzSCxZQUFNLGFBQWEsY0FBQUEsUUFBTyxLQUFLLE1BQU0sUUFBUSxNQUFNLE1BQU0sQ0FBRztBQUM1RCxpQkFBVyxRQUFRLEtBQUssV0FBVztBQUNqQyxhQUFLLFVBQVUsSUFBSSxLQUFLLE9BQU8sTUFBTSxLQUFLLElBQUksU0FBUyxLQUFLLE1BQU07QUFDbEUsYUFBSyxVQUFVLElBQUksS0FBSyxPQUFPLE1BQU0sS0FBSyxJQUFJLFNBQVMsS0FBSyxNQUFNO0FBQ2xFLGFBQUssVUFBVSxJQUFJLEtBQUssT0FBTyxNQUFNLEtBQUssSUFBSSxTQUFTLEtBQUssTUFBTTtBQUNsRSxhQUFLLFVBQVUsSUFBSSxLQUFLLE9BQU8sTUFBTSxLQUFLLElBQUksU0FBUyxLQUFLLE1BQU07QUFFbEUsYUFBSyxnQkFBZ0IsWUFBWSxLQUFLLFVBQVUsR0FBRyxLQUFLLFVBQVUsQ0FBQyxFQUFFLFNBQVMsVUFBVTtBQUN4RixhQUFLLGdCQUFnQixZQUFZLEtBQUssVUFBVSxHQUFHLEtBQUssVUFBVSxDQUFDLEVBQUUsU0FBUyxVQUFVO0FBQUEsTUFDMUY7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FFaDRDTyxNQUFNLGdCQUFOLE1BQW9CO0FBQUEsSUFDakI7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUVBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUVBO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFFQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUEsbUJBQW1CLG9CQUFJLElBQVk7QUFBQSxJQUNuQztBQUFBLElBRVIsWUFBWSxXQUF5QjtBQUNuQyxXQUFLLFlBQVk7QUFDakIsV0FBSyxnQkFBZ0IsT0FBTyxhQUFhLG1CQUFtQixFQUFFLFdBQVc7QUFFekUsV0FBSyxjQUFjLEtBQUssR0FBRyxjQUFjO0FBQ3pDLFdBQUssV0FBVyxLQUFLLEdBQUcsV0FBVztBQUNuQyxXQUFLLFlBQVksS0FBSyxHQUFHLFlBQVk7QUFFckMsV0FBSyxTQUFTLEtBQUssR0FBRyxTQUFTO0FBQy9CLFdBQUssV0FBVyxLQUFLLEdBQUcsV0FBVztBQUNuQyxXQUFLLGNBQWMsS0FBSyxHQUFHLGNBQWM7QUFDekMsV0FBSyxXQUFXLEtBQUssR0FBRyxXQUFXO0FBQ25DLFdBQUssY0FBYyxLQUFLLEdBQUcsY0FBYztBQUN6QyxXQUFLLFVBQVUsS0FBSyxHQUFHLFVBQVU7QUFFakMsV0FBSyxrQkFBa0IsS0FBSyxHQUFHLGtCQUFrQjtBQUNqRCxXQUFLLGdCQUFnQixLQUFLLEdBQUcsZ0JBQWdCO0FBRTdDLFdBQUssWUFBWSxLQUFLLEdBQUcsWUFBWTtBQUNyQyxXQUFLLFlBQVksS0FBSyxHQUFHLFlBQVk7QUFDckMsV0FBSyxhQUFhLEtBQUssR0FBRyxhQUFhO0FBQ3ZDLFdBQUssZ0JBQWdCLEtBQUssR0FBRyxnQkFBZ0I7QUFDN0MsV0FBSyxnQkFBZ0IsS0FBSyxHQUFHLGlCQUFpQjtBQUU5QyxXQUFLLGVBQWUsS0FBSyxHQUFHLGVBQWU7QUFDM0MsV0FBSyxhQUFhLEtBQUssR0FBRyxhQUFhO0FBQ3ZDLFdBQUssZUFBZSxLQUFLLEdBQUcsZUFBZTtBQUMzQyxXQUFLLGVBQWUsS0FBSyxHQUFHLGVBQWU7QUFDM0MsV0FBSyxjQUFjLEtBQUssR0FBRyxjQUFjO0FBQ3pDLFdBQUssbUJBQW1CLEtBQUssR0FBRyxtQkFBbUI7QUFDbkQsV0FBSyxrQkFBa0IsS0FBSyxHQUFHLG1CQUFtQjtBQUVsRCxXQUFLLGdCQUFnQixLQUFLLEdBQUcsZ0JBQWdCO0FBQzdDLFdBQUssZUFBZSxLQUFLLEdBQUcsZUFBZTtBQUMzQyxXQUFLLG1CQUFtQixLQUFLLEdBQUcsb0JBQW9CO0FBRXBELFdBQUssaUJBQWlCLEtBQUssR0FBRyxpQkFBaUI7QUFDL0MsV0FBSyxhQUFhLEtBQUssR0FBRyxhQUFhO0FBQ3ZDLFdBQUssa0JBQWtCLEtBQUssR0FBRyxrQkFBa0I7QUFDakQsV0FBSyxhQUFhLEtBQUssR0FBRyxhQUFhO0FBQ3ZDLFdBQUssYUFBYSxLQUFLLEdBQUcsYUFBYTtBQUN2QyxXQUFLLGVBQWUsS0FBSyxHQUFHLGdCQUFnQjtBQUU1QyxXQUFLLFVBQVUsY0FBYyxLQUFLLGdCQUM5QixpREFDQTtBQUVKLFdBQUssV0FBVztBQUFBLElBQ2xCO0FBQUEsSUFFUSxHQUFHLElBQXlCO0FBQ2xDLFlBQU0sT0FBTyxTQUFTLGVBQWUsRUFBRTtBQUN2QyxVQUFJLENBQUMsS0FBTSxPQUFNLElBQUksTUFBTSx3QkFBd0IsRUFBRSxFQUFFO0FBQ3ZELGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFUSxhQUFtQjtBQUN6QixXQUFLLFNBQVMsaUJBQWlCLFNBQVMsTUFBTTtBQUM1QyxZQUFJLEtBQUssU0FBUyxTQUFVO0FBQzVCLGFBQUssVUFBVSxVQUFVO0FBQ3pCLGFBQUssVUFBVSxRQUFRO0FBQUEsTUFDekIsQ0FBQztBQUVELFdBQUssY0FBYyxpQkFBaUIsU0FBUyxNQUFNO0FBQ2pELGFBQUssVUFBVSxVQUFVO0FBQ3pCLGFBQUssVUFBVSxhQUFhO0FBQUEsTUFDOUIsQ0FBQztBQUVELFdBQUssZ0JBQWdCLGlCQUFpQixTQUFTLE1BQU07QUFDbkQsYUFBSyxVQUFVLFVBQVU7QUFDekIsYUFBSyxpQkFBaUI7QUFDdEIsYUFBSyxVQUFVLGVBQWU7QUFBQSxNQUNoQyxDQUFDO0FBRUQsV0FBSyxZQUFZLGlCQUFpQixTQUFTLE1BQU07QUFDL0MsYUFBSyxVQUFVLFVBQVU7QUFDekIsYUFBSyxlQUFlO0FBQ3BCLGFBQUssY0FBYyxVQUFVLE9BQU8sUUFBUTtBQUFBLE1BQzlDLENBQUM7QUFFRCxXQUFLLGlCQUFpQixpQkFBaUIsU0FBUyxNQUFNO0FBQ3BELGFBQUssVUFBVSxVQUFVO0FBQ3pCLGFBQUssY0FBYyxVQUFVLElBQUksUUFBUTtBQUFBLE1BQzNDLENBQUM7QUFFRCxXQUFLLFFBQVEsaUJBQWlCLFNBQVMsTUFBTTtBQUMzQyxjQUFNLFFBQVEsS0FBSyxVQUFVLGFBQWE7QUFDMUMsYUFBSyxjQUFjLEtBQUs7QUFBQSxNQUMxQixDQUFDO0FBRUQsV0FBSyxhQUFhLGlCQUFpQixTQUFTLE1BQU07QUFDaEQsYUFBSyxVQUFVLFVBQVU7QUFDekIsYUFBSyxVQUFVLFlBQVk7QUFBQSxNQUM3QixDQUFDO0FBRUQsYUFBTyxpQkFBaUIsV0FBVyxDQUFDLE1BQU07QUFDeEMsWUFBSSxFQUFFLFFBQVEsT0FBTyxFQUFFLFFBQVEsS0FBSztBQUNsQyxnQkFBTSxRQUFRLEtBQUssVUFBVSxhQUFhO0FBQzFDLGVBQUssY0FBYyxLQUFLO0FBQUEsUUFDMUIsV0FBVyxFQUFFLFFBQVEsWUFBWSxDQUFDLEtBQUssY0FBYyxVQUFVLFNBQVMsUUFBUSxHQUFHO0FBQ2pGLGVBQUssY0FBYyxVQUFVLElBQUksUUFBUTtBQUFBLFFBQzNDLFdBQVcsRUFBRSxRQUFRLFdBQVcsRUFBRSxRQUFRLEtBQUs7QUFDN0MsY0FBSSxDQUFDLEtBQUssYUFBYSxVQUFVLFNBQVMsUUFBUSxHQUFHO0FBQ25ELGNBQUUsZUFBZTtBQUNqQixpQkFBSyxnQkFBZ0IsTUFBTTtBQUFBLFVBQzdCLFdBQVcsQ0FBQyxLQUFLLGNBQWMsVUFBVSxTQUFTLFFBQVEsS0FBSyxDQUFDLEtBQUssVUFBVSxVQUFVLFNBQVMsUUFBUSxHQUFHO0FBQzNHLGNBQUUsZUFBZTtBQUNqQixpQkFBSyxjQUFjLE1BQU07QUFBQSxVQUMzQjtBQUFBLFFBQ0Y7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFTyxTQUFTLE9BQXNCO0FBQ3BDLFdBQUssU0FBUyxXQUFXO0FBQ3pCLFdBQUssU0FBUyxjQUFjO0FBQzVCLFdBQUssY0FBYyxLQUFLO0FBQUEsSUFDMUI7QUFBQSxJQUVPLGNBQWMsT0FBc0I7QUFDekMsV0FBSyxRQUFRLGNBQWMsUUFBUSxlQUFlO0FBQUEsSUFDcEQ7QUFBQSxJQUVPLFlBQWtCO0FBQ3ZCLFdBQUssWUFBWSxVQUFVLE9BQU8sUUFBUTtBQUMxQyxXQUFLLE9BQU8sVUFBVSxJQUFJLFFBQVE7QUFDbEMsV0FBSyxnQkFBZ0IsVUFBVSxJQUFJLFFBQVE7QUFDM0MsV0FBSyxVQUFVLFVBQVUsSUFBSSxRQUFRO0FBQ3JDLFdBQUssYUFBYSxVQUFVLElBQUksUUFBUTtBQUN4QyxXQUFLLGNBQWMsVUFBVSxJQUFJLFFBQVE7QUFDekMsV0FBSyxlQUFlLFVBQVUsSUFBSSxRQUFRO0FBQUEsSUFDNUM7QUFBQSxJQUVPLFlBQWtCO0FBQ3ZCLFdBQUssWUFBWSxVQUFVLElBQUksUUFBUTtBQUN2QyxXQUFLLE9BQU8sVUFBVSxPQUFPLFFBQVE7QUFDckMsV0FBSyxVQUFVLFVBQVUsT0FBTyxRQUFRO0FBQUEsSUFDMUM7QUFBQSxJQUVPLHdCQUE4QjtBQUNuQyxXQUFLLGlCQUFpQixNQUFNO0FBQUEsSUFDOUI7QUFBQSxJQUVPLFVBQVUsT0FBMEIsV0FBeUI7QUFDbEUsV0FBSyxTQUFTLGNBQWMsVUFBVSxNQUFNLEtBQUs7QUFFakQsVUFBSSxNQUFNLFVBQVUsWUFBWTtBQUM5QixhQUFLLFNBQVMsY0FBYztBQUM1QixhQUFLLFlBQVksY0FBYyxRQUFRLEtBQUssSUFBSSxNQUFNLGVBQWUsR0FBRyxDQUFDLENBQUM7QUFDMUUsYUFBSyxnQkFBZ0IsVUFBVSxJQUFJLFFBQVE7QUFBQSxNQUM3QyxXQUFXLE1BQU0sVUFBVSxTQUFTO0FBQ2xDLGFBQUssU0FBUyxjQUFjO0FBQzVCLGFBQUssWUFBWSxjQUFjLFVBQVUsTUFBTSxZQUFZLE1BQU0sTUFBTSxVQUFVO0FBQ2pGLGFBQUssZ0JBQWdCLFVBQVUsT0FBTyxRQUFRO0FBQzlDLGFBQUssY0FBYyxjQUFjO0FBQUEsTUFDbkMsV0FBVyxNQUFNLFVBQVUsU0FBUztBQUNsQyxhQUFLLFNBQVMsY0FBYztBQUM1QixhQUFLLFlBQVksY0FBYyxhQUFhLE1BQU0sY0FBYyxNQUFNLE1BQU0sVUFBVTtBQUN0RixhQUFLLGdCQUFnQixVQUFVLE9BQU8sUUFBUTtBQUM5QyxhQUFLLGNBQWMsY0FBYztBQUFBLE1BQ25DLFdBQVcsTUFBTSxVQUFVLFVBQVU7QUFDbkMsYUFBSyxTQUFTLGNBQWM7QUFDNUIsYUFBSyxZQUFZLGNBQWM7QUFDL0IsYUFBSyxnQkFBZ0IsVUFBVSxJQUFJLFFBQVE7QUFBQSxNQUM3QztBQUFBLElBQ0Y7QUFBQSxJQUVPLGlCQUFpQixLQUFhLE1BQWMsYUFBa0M7QUFDbkYsV0FBSyxVQUFVLFVBQVUsT0FBTyxRQUFRO0FBQ3hDLFdBQUssVUFBVSxjQUFjO0FBQzdCLFdBQUssV0FBVyxjQUFjO0FBQzlCLFVBQUksYUFBYTtBQUNmLGFBQUssY0FBYyxVQUFVLE9BQU8sUUFBUTtBQUM1QyxhQUFLLGNBQWMsY0FBYztBQUFBLE1BQ25DLE9BQU87QUFDTCxhQUFLLGNBQWMsVUFBVSxJQUFJLFFBQVE7QUFBQSxNQUMzQztBQUFBLElBQ0Y7QUFBQSxJQUVPLGlCQUFpQixNQUF5QjtBQUMvQyxXQUFLLGlCQUFpQixJQUFJLEtBQUssRUFBRTtBQUNqQyxXQUFLLFdBQVcsY0FBYyxLQUFLO0FBQ25DLFdBQUssYUFBYSxjQUFjLEtBQUs7QUFDckMsV0FBSyxhQUFhLGNBQWMsS0FBSztBQUNyQyxXQUFLLFlBQVksY0FBYyxLQUFLO0FBQ3BDLFdBQUssaUJBQWlCLGNBQWMsS0FBSztBQUN6QyxXQUFLLGFBQWEsVUFBVSxPQUFPLFFBQVE7QUFBQSxJQUM3QztBQUFBLElBRU8sbUJBQXlCO0FBQzlCLFdBQUssYUFBYSxVQUFVLElBQUksUUFBUTtBQUFBLElBQzFDO0FBQUEsSUFFTyxxQkFBOEI7QUFDbkMsYUFBTyxDQUFDLEtBQUssYUFBYSxVQUFVLFNBQVMsUUFBUTtBQUFBLElBQ3ZEO0FBQUEsSUFFTyxvQkFBb0IsT0FBZ0M7QUFDekQsV0FBSyxXQUFXLGNBQWMsR0FBRyxNQUFNLFlBQVksTUFBTSxNQUFNLFVBQVU7QUFDekUsV0FBSyxnQkFBZ0IsY0FBYyxHQUFHLE1BQU0saUJBQWlCO0FBQzdELFdBQUssV0FBVyxjQUFjLEdBQUcsTUFBTSxjQUFjLE1BQU0sTUFBTSxVQUFVO0FBQzNFLFdBQUssV0FBVyxjQUFjLEdBQUcsTUFBTSxLQUFLO0FBQzVDLFdBQUssZ0JBQWdCLFVBQVUsSUFBSSxRQUFRO0FBQzNDLFdBQUssVUFBVSxVQUFVLElBQUksUUFBUTtBQUNyQyxXQUFLLGVBQWUsVUFBVSxPQUFPLFFBQVE7QUFBQSxJQUMvQztBQUFBLElBRU8sc0JBQTRCO0FBQ2pDLFdBQUssZUFBZSxVQUFVLElBQUksUUFBUTtBQUFBLElBQzVDO0FBQUEsSUFFTyxjQUFjLE9BQTBCO0FBQzdDLGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFUSxpQkFBdUI7QUFDN0IsV0FBSyxhQUFhLFlBQVk7QUFDOUIsaUJBQVcsTUFBTSxlQUFlO0FBQzlCLGNBQU0sT0FBTyxjQUFjLEVBQUU7QUFDN0IsY0FBTSxXQUFXLEtBQUssaUJBQWlCLElBQUksRUFBRTtBQUM3QyxjQUFNLE9BQU8sU0FBUyxjQUFjLEtBQUs7QUFDekMsYUFBSyxZQUFZLGdCQUFnQixXQUFXLEtBQUssU0FBUztBQUUxRCxjQUFNLFFBQVEsU0FBUyxjQUFjLEtBQUs7QUFDMUMsY0FBTSxZQUFZO0FBQ2xCLGNBQU0sY0FBYyxXQUFXLEdBQUcsS0FBSyxLQUFLLEtBQUssS0FBSyxHQUFHLE1BQU07QUFFL0QsY0FBTSxPQUFPLFNBQVMsY0FBYyxLQUFLO0FBQ3pDLGFBQUssWUFBWTtBQUNqQixhQUFLLGNBQWMsV0FDZixLQUFLLE9BQ0w7QUFFSixhQUFLLFlBQVksS0FBSztBQUN0QixhQUFLLFlBQVksSUFBSTtBQUNyQixhQUFLLGFBQWEsWUFBWSxJQUFJO0FBQUEsTUFDcEM7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FOaFNBLGlCQUFlLFlBQTJCO0FBQ3hDLFFBQUk7QUFDRixZQUFNLFNBQVMsTUFBTTtBQUFBLElBQ3ZCLFFBQVE7QUFBQSxJQUVSO0FBRUEsVUFBTSxXQUFXLElBQUksYUFBYTtBQUNsQyxTQUFLLFNBQVMsUUFBUTtBQUV0QixVQUFNLFFBQVEsSUFBSSxpQkFBaUI7QUFFbkMsVUFBTSxNQUFNLElBQUksY0FBYztBQUFBLE1BQzVCLFNBQVMsTUFBTSxNQUFNLGdCQUFnQjtBQUFBLE1BQ3JDLGNBQWMsTUFBTSxNQUFNLGdCQUFnQjtBQUFBLE1BQzFDLGdCQUFnQixNQUFNLE1BQU0scUJBQXFCO0FBQUEsTUFDakQsY0FBYyxNQUFNLFNBQVMsV0FBVztBQUFBLE1BQ3hDLGFBQWEsTUFBTSxNQUFNLGdCQUFnQjtBQUFBLE1BQ3pDLFdBQVcsTUFBTSxTQUFTLFlBQVk7QUFBQSxJQUN4QyxDQUFDO0FBRUQsVUFBTSxVQUFVLFVBQVUsR0FBRztBQUU3QixVQUFNLFNBQVMsU0FBUyxlQUFlLGtCQUFrQixLQUFLO0FBRTlELFVBQU0sT0FBTyxJQUFJLGVBQUFDLFFBQU8sS0FBSztBQUFBLE1BQzNCLE1BQU0sZUFBQUEsUUFBTztBQUFBLE1BQ2I7QUFBQSxNQUNBLE9BQU8sT0FBTztBQUFBLE1BQ2QsUUFBUSxPQUFPO0FBQUEsTUFDZixpQkFBaUI7QUFBQSxNQUNqQixRQUFRO0FBQUEsUUFDTixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsTUFDaEI7QUFBQSxNQUNBLE9BQU87QUFBQSxRQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsUUFDbkIsWUFBWSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUMzQjtBQUFBLE1BQ0EsT0FBTyxDQUFDLEtBQUs7QUFBQSxJQUNmLENBQUM7QUFHRCxTQUFLLE9BQU8sS0FBSyxTQUFTLE1BQU07QUFDOUIsWUFBTSxTQUFTLEtBQUs7QUFDcEIsVUFBSSxRQUFRO0FBQ1YsZUFBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxZQUFFLGVBQWU7QUFDakIsZ0JBQU0sVUFBVSxJQUFJO0FBQUEsUUFDdEIsQ0FBQztBQUNELGVBQU8saUJBQWlCLHdCQUF3QixNQUFNO0FBQ3BELGdCQUFNLFVBQVUsS0FBSztBQUFBLFFBQ3ZCLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRixDQUFDO0FBR0QsV0FBTyxPQUFPO0FBQUEsTUFDWixJQUFJLFFBQTJCO0FBQzdCLGVBQU8sTUFBTSxZQUFZO0FBQUEsTUFDM0I7QUFBQSxNQUNBLElBQUksU0FBdUI7QUFDekIsY0FBTSxJQUFJLE9BQU87QUFBQSxNQUNuQjtBQUFBLE1BQ0EsUUFBYztBQUNaLGNBQU0sVUFBVSxJQUFJO0FBQUEsTUFDdEI7QUFBQSxNQUNBLFNBQWU7QUFDYixjQUFNLFVBQVUsS0FBSztBQUFBLE1BQ3ZCO0FBQUEsTUFDQSxrQkFBd0I7QUFDdEIsY0FBTSxnQkFBZ0I7QUFBQSxNQUN4QjtBQUFBLE1BQ0Esb0JBQW9CLE9BQXdCO0FBQzFDLGNBQU0sb0JBQW9CLEtBQUs7QUFBQSxNQUNqQztBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsT0FBSyxVQUFVOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
