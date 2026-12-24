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

  // ../tmp/pf-build-phaser-shim-EvxI5E/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-EvxI5E/phaser-global-shim.cjs"(exports, module) {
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

  // src/audio.ts
  var GameAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.3,
        sfxVolume: 0.65,
        muteStorageKey: "iron_steam_reform_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.manager.load({
          bgm: "assets/audio/bgm_industrial.mp3",
          rail: "assets/audio/sfx_rail.wav",
          pipe: "assets/audio/sfx_pipe.wav",
          build: "assets/audio/sfx_build.wav",
          coin: "assets/audio/sfx_coin.wav",
          steam: "assets/audio/sfx_steam.wav",
          alarm: "assets/audio/sfx_alarm.wav",
          reform: "assets/audio/sfx_reform.wav",
          click: "assets/audio/sfx_click.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.3, fadeMs: 600 });
      }
    }
    play(key, volume = 0.7) {
      this.manager.playSfx(key, {
        volume,
        jitter: key === "rail" || key === "pipe" ? 0.08 : 0.03,
        minGapMs: key === "coin" ? 280 : 55
      });
    }
    toggleMute() {
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
    dispose() {
      this.manager.dispose();
    }
  };

  // src/scenes/TownScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data.ts
  var GRID_COLS = 16;
  var GRID_ROWS = 11;
  var TILE_SIZE = 64;
  var COSTS = {
    coal_mine: 60,
    textile_mill: 80,
    rail: 10,
    sewer: 12,
    clinic: 70
  };
  var GOALS = {
    industrialOutput: 100,
    livingStandards: 80,
    publicHealth: 80,
    reformsRequired: 2
  };
  var INITIAL_COAL_DEPOSITS = [
    { x: 2, y: 2 },
    { x: 8, y: 1 },
    { x: 13, y: 2 }
  ];
  var INITIAL_DISTRICTS = [
    { id: "west", name: "West Millquarter", x: 3, y: 6, population: 140, initialHygiene: 42 },
    { id: "central", name: "Central Market", x: 8, y: 5, population: 190, initialHygiene: 46 },
    { id: "east", name: "East Wharf", x: 12, y: 6, population: 160, initialHygiene: 40 }
  ];
  var INITIAL_OUTFALLS = [
    { x: 4, y: 8 },
    { x: 11, y: 8 }
  ];
  function isWaterTile(x, y) {
    if (y >= 9) return true;
    if (y === 8 && (x <= 1 || x >= 14)) return true;
    return false;
  }
  var REFORMS = [
    {
      id: "public_health_act",
      name: "Public Health & Sanitation Act",
      cost: 120,
      description: "Modernizes underground brick sewers and funds trained medical staff for town clinics.",
      effectSummary: "+20% Sewer & Clinic Hygiene \u2022 Faster Cholera Cure \u2022 +12 Living",
      historicalNote: "Britain\u2019s 1848 Public Health Act was the first major law to empower towns to build clean water and sewer systems."
    },
    {
      id: "child_schooling",
      name: "Child-Schooling Laws",
      cost: 160,
      description: "Replaces child factory labor with public schoolhouses, creating a healthier, more skilled workforce.",
      effectSummary: "+30% Mill Output Efficiency \u2022 Builds Schoolhouses \u2022 +22 Living",
      historicalNote: "Factory Acts and compulsory schooling laws moved children out of dangerous textile looms and into classrooms."
    },
    {
      id: "clean_air_act",
      name: "Clean Air & Smoke Abatement",
      cost: 180,
      description: "Requires factory chimneys to burn coal cleanly, lifting thick soot and restoring golden sunlight.",
      effectSummary: "-75% Factory Soot \u2022 Clears Sky to Sunlight \u2022 +20 Living",
      historicalNote: "Smoke-abatement reformers pushed for cleaner boilers and green parks to fight respiratory illness in mill towns."
    },
    {
      id: "labor_protections",
      name: "Factory Labor Protections",
      cost: 200,
      description: "Establishes safer 10-hour workdays, machine guards, and fair wages for industrial workers.",
      effectSummary: "+20% Industrial Stability \u2022 +10% District Hygiene \u2022 +22 Living",
      historicalNote: "Ten-Hour Acts and safety inspections proved that fair working conditions sustained long-term productivity."
    }
  ];
  var TUTORIAL_STEPS = [
    {
      index: 0,
      tag: "STEP 1 OF 4",
      title: "Build a Coal Mine on the glowing Coal Deposit",
      body: "Select Coal Mine (\xA360) below and click the glowing black coal deposit in the northwest.",
      recommendedTool: "coal_mine",
      targetTiles: [{ x: 2, y: 2 }]
    },
    {
      index: 1,
      tag: "STEP 2 OF 4",
      title: "Build a Textile Mill on open land nearby",
      body: "Select Textile Mill (\xA380) and place it on any open meadow tile\u2014steam engines free mills from riverbanks!",
      recommendedTool: "textile_mill",
      targetTiles: [{ x: 5, y: 4 }, { x: 4, y: 4 }, { x: 5, y: 3 }]
    },
    {
      index: 2,
      tag: "STEP 3 OF 4",
      title: "Click & drag a Rail Line from the Coal Mine to the Textile Mill",
      body: "Select Rail Line (\xA310) and drag tracks so steam locomotives can haul coal to power your mill.",
      recommendedTool: "rail",
      targetTiles: [
        { x: 2, y: 3 },
        { x: 3, y: 3 },
        { x: 4, y: 3 },
        { x: 4, y: 4 }
      ]
    },
    {
      index: 3,
      tag: "STEP 4 OF 4",
      title: "Lay Sewer Pipes from West Millquarter to the River Outfall",
      body: "Select Sewer Pipe (\xA312) and drag underground pipes to connect the town block to the stone River Outfall.",
      recommendedTool: "sewer",
      targetTiles: [
        { x: 3, y: 7 },
        { x: 4, y: 7 }
      ]
    }
  ];
  var EDUCATION_POPUPS = {
    steam_rail: {
      id: "steam_rail",
      kicker: "INDUSTRIAL BREAKTHROUGH",
      title: "Steam Power & Rail Networks",
      body: "Your steam locomotive is hauling coal to the Textile Mill! Before coal-fired steam engines, factories had to sit right next to fast-flowing rivers to turn waterwheels. Now you can build mills anywhere rails can reach.",
      term: "Industrialization",
      definition: "The shift from making goods by hand at home to mass-producing them in machine-powered factories.",
      history: "Improved steam engines (like James Watt\u2019s 1776 design) and iron railways shrank travel across Europe from days to hours."
    },
    sanitation: {
      id: "sanitation",
      kicker: "PUBLIC HEALTH ENGINEERING",
      title: "Underground Sewers & Clean Drainage",
      body: "You connected a residential district to a river outfall! Carrying wastewater away in sealed underground pipes dramatically improves district Hygiene and shields families from deadly outbreaks.",
      term: "Sanitation",
      definition: "Systems like sewers, clean drinking water, and waste removal that keep neighborhoods hygienic and prevent disease.",
      history: "As millions moved into packed 19th-century mill towns, cities built vast brick sewer networks to stop sewage from seeping into drinking wells."
    },
    cholera_outbreak: {
      id: "cholera_outbreak",
      kicker: "PUBLIC HEALTH EMERGENCY",
      title: "Cholera Outbreak!",
      body: "Poor hygiene in a crowded district has triggered a Cholera outbreak! Sick workers cannot run the mills, cutting industrial output sharply. Build a Clinic near the affected district and connect Sewer Pipes to cure it and restore your workforce.",
      term: "Cholera",
      definition: "A dangerous waterborne disease that spreads quickly when dirty wastewater contaminates a town\u2019s drinking water.",
      history: "In 1854, physician John Snow mapped a London cholera outbreak to a single contaminated water pump\u2014proving clean water and sewers save lives."
    },
    reforms_unlocked: {
      id: "reforms_unlocked",
      kicker: "CIVIC REFORM AVAILABLE",
      title: "Investing Profits into Living Standards",
      body: "Your factories are generating steady profits (\xA3)! Open the Reforms panel to invest in Child-Schooling Laws, Clean Air, and Labor Protections. True progress means both strong output and thriving, healthy citizens.",
      term: "Living Standards",
      definition: "How healthy, educated, safe, and comfortable everyday life is for ordinary families in a community.",
      history: "Early industrial profits surged faster than wages or safety\u2014until reformers passed schooling, clean-air, and labor laws that lifted everyday life."
    },
    clean_air: {
      id: "clean_air",
      kicker: "SUNLIT RAIL TOWN",
      title: "Lifting the Soot with Clean Air Laws",
      body: "Your Smoke Abatement charter is taking effect! Factory smokestacks now burn coal far more cleanly, clearing dark smog from the valley and letting warm sunlight return to your town.",
      term: "Smoke Abatement",
      definition: "Rules and technology that reduce coal soot and smoke released by factory chimneys into the air people breathe.",
      history: "19th-century industrial cities suffered heavy coal smog until public pressure led to cleaner furnaces, parks, and air-quality laws."
    }
  };
  var GLOSSARY_TERMS = [
    {
      term: "Industrialization",
      def: "Switching from handcraft workshops to steam-powered factories that mass-produce goods like cloth."
    },
    {
      term: "Urbanization",
      def: "Rapid growth of towns and cities as families move from farms to work in nearby mills and mines."
    },
    {
      term: "Sanitation",
      def: "Clean water and underground sewer pipes that carry waste safely away from homes to stop disease."
    },
    {
      term: "Cholera",
      def: "A fast-spreading illness caused by dirty drinking water; stopped by clinics and proper sewer drainage."
    },
    {
      term: "Labor Reform",
      def: "Laws that end child factory labor, require schooling, and guarantee safer working hours."
    },
    {
      term: "Living Standards",
      def: "The overall health, air quality, education, and well-being of the people living in your town."
    }
  ];

  // src/scenes/TownScene.ts
  var TownScene = class extends import_phaser.default.Scene {
    sim;
    audio;
    cb;
    worldWidth = GRID_COLS * TILE_SIZE;
    worldHeight = GRID_ROWS * TILE_SIZE;
    meadowTile;
    waterTile;
    gridGraphics;
    railGraphics;
    sewerGraphics;
    overlayGraphics;
    particleGraphics;
    atmosphereRect;
    buildingSprites = /* @__PURE__ */ new Map();
    schoolSprites = /* @__PURE__ */ new Map();
    districtLabels = /* @__PURE__ */ new Map();
    trains = [];
    particles = [];
    hoverTile = null;
    isDraggingBuild = false;
    isDraggingPan = false;
    lastDragTile = null;
    panStartX = 0;
    panStartY = 0;
    camStartX = 0;
    camStartY = 0;
    cursors;
    wasd;
    animTime = 0;
    smokeTimer = 0;
    resizeHandler;
    constructor() {
      super({ key: "TownScene" });
    }
    configure(sim, audio, cb) {
      this.sim = sim;
      this.audio = audio;
      this.cb = cb;
    }
    preload() {
      this.load.image("terrain_meadow", "assets/backgrounds/terrain_meadow.png");
      this.load.image("terrain_water", "assets/backgrounds/terrain_water.png");
      this.load.image("coal_deposit", "assets/sprites/coal_deposit.png");
      this.load.image("coal_mine", "assets/sprites/coal_mine.png");
      this.load.image("textile_mill", "assets/sprites/textile_mill.png");
      this.load.image("town_district", "assets/sprites/town_district.png");
      this.load.image("clinic", "assets/sprites/clinic.png");
      this.load.image("outfall", "assets/sprites/outfall.png");
      this.load.image("schoolhouse", "assets/sprites/schoolhouse.png");
      this.load.image("locomotive", "assets/sprites/locomotive.png");
    }
    create() {
      this.buildingSprites.clear();
      this.schoolSprites.clear();
      this.districtLabels.clear();
      this.trains = [];
      this.particles = [];
      this.hoverTile = null;
      this.isDraggingBuild = false;
      this.isDraggingPan = false;
      this.cameras.main.setBackgroundColor("#1b242c");
      this.meadowTile = this.add.tileSprite(0, 0, this.worldWidth, this.worldHeight, "terrain_meadow").setOrigin(0, 0).setDepth(0);
      this.waterTile = this.add.tileSprite(0, 9 * TILE_SIZE, this.worldWidth, 2 * TILE_SIZE, "terrain_water").setOrigin(0, 0).setDepth(2);
      this.add.tileSprite(0, 8 * TILE_SIZE, 2 * TILE_SIZE, TILE_SIZE, "terrain_water").setOrigin(0, 0).setDepth(2);
      this.add.tileSprite(14 * TILE_SIZE, 8 * TILE_SIZE, 2 * TILE_SIZE, TILE_SIZE, "terrain_water").setOrigin(0, 0).setDepth(2);
      this.gridGraphics = this.add.graphics().setDepth(4);
      this.railGraphics = this.add.graphics().setDepth(10);
      this.sewerGraphics = this.add.graphics().setDepth(28);
      this.particleGraphics = this.add.graphics().setDepth(38);
      this.overlayGraphics = this.add.graphics().setDepth(42);
      this.atmosphereRect = this.add.rectangle(this.worldWidth / 2, this.worldHeight / 2, this.worldWidth + 600, this.worldHeight + 600, 2235930, 0.24).setDepth(45);
      this.drawBaseTerrainAndGrid();
      this.syncVisualsFromSim();
      this.setupInput();
      this.fitCameraToViewport();
      this.resizeHandler = () => this.fitCameraToViewport();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
    }
    drawBaseTerrainAndGrid() {
      const g = this.gridGraphics;
      g.clear();
      for (let y = 0; y < GRID_ROWS; y++) {
        for (let x = 0; x < GRID_COLS; x++) {
          const px = x * TILE_SIZE;
          const py = y * TILE_SIZE;
          if (isWaterTile(x, y)) {
            if (y > 0 && !isWaterTile(x, y - 1)) {
              g.fillStyle(5393473, 0.9);
              g.fillRect(px, py, TILE_SIZE, 6);
              g.fillStyle(1781563, 0.38);
              g.fillRect(px, py + 6, TILE_SIZE, 6);
            }
            if (x > 0 && !isWaterTile(x - 1, y)) {
              g.fillStyle(5393473, 0.9);
              g.fillRect(px, py, 6, TILE_SIZE);
            }
            if (x < GRID_COLS - 1 && !isWaterTile(x + 1, y)) {
              g.fillStyle(5393473, 0.9);
              g.fillRect(px + TILE_SIZE - 6, py, 6, TILE_SIZE);
            }
          }
        }
      }
      g.lineStyle(1, 2502970, 0.24);
      for (let x = 0; x <= GRID_COLS; x++) {
        g.beginPath();
        g.moveTo(x * TILE_SIZE, 0);
        g.lineTo(x * TILE_SIZE, this.worldHeight);
        g.strokePath();
      }
      for (let y = 0; y <= GRID_ROWS; y++) {
        g.beginPath();
        g.moveTo(0, y * TILE_SIZE);
        g.lineTo(this.worldWidth, y * TILE_SIZE);
        g.strokePath();
      }
      g.lineStyle(3, 13935692, 0.65);
      g.strokeRect(1.5, 1.5, this.worldWidth - 3, this.worldHeight - 3);
    }
    fitCameraToViewport() {
      const cam = this.cameras.main;
      if (!cam) return;
      const vw = this.scale.width;
      const vh = this.scale.height;
      const topPad = vw < 720 ? 74 : 68;
      const bottomPad = vw < 720 ? 82 : 84;
      const availW = Math.max(200, vw - 24);
      const availH = Math.max(180, vh - topPad - bottomPad);
      const zoomX = availW / this.worldWidth;
      const zoomY = availH / this.worldHeight;
      const fitZoom = Math.min(zoomX, zoomY);
      const clampedZoom = import_phaser.default.Math.Clamp(fitZoom, 0.42, 1.35);
      cam.setZoom(clampedZoom);
      const verticalOffsetWorld = (topPad - bottomPad) * 0.5 / clampedZoom;
      cam.centerOn(this.worldWidth / 2, this.worldHeight / 2 - verticalOffsetWorld);
    }
    setupInput() {
      this.input.mouse?.disableContextMenu();
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = {
          W: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          A: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          S: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          D: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D)
        };
      }
      this.input.on("pointerdown", (pointer) => {
        if (this.sim.screen !== "playing") return;
        this.audio.unlockAndStartBgm();
        if (pointer.rightButtonDown() || pointer.middleButtonDown() || this.sim.activeTool === "pan") {
          this.isDraggingPan = true;
          this.panStartX = pointer.x;
          this.panStartY = pointer.y;
          this.camStartX = this.cameras.main.scrollX;
          this.camStartY = this.cameras.main.scrollY;
          const tilePos2 = this.pointerToTile(pointer);
          if (tilePos2 && this.sim.activeTool === "pan") {
            this.cb.onTileInspect(tilePos2.x, tilePos2.y);
          }
          return;
        }
        const tilePos = this.pointerToTile(pointer);
        if (!tilePos) return;
        const tile = this.sim.getTile(tilePos.x, tilePos.y);
        if (tile?.building === "town_district" && this.sim.activeTool !== "sewer") {
          this.cb.onTileInspect(tilePos.x, tilePos.y);
          this.audio.play("click", 0.5);
          return;
        }
        this.isDraggingBuild = true;
        this.lastDragTile = tilePos;
        this.tryBuildAt(tilePos.x, tilePos.y);
      });
      this.input.on("pointermove", (pointer) => {
        if (this.sim.screen !== "playing") return;
        if (this.isDraggingPan && pointer.isDown) {
          const zoom = this.cameras.main.zoom;
          const dx = (this.panStartX - pointer.x) / zoom;
          const dy = (this.panStartY - pointer.y) / zoom;
          this.cameras.main.scrollX = this.camStartX + dx;
          this.cameras.main.scrollY = this.camStartY + dy;
          this.clampCamera();
          return;
        }
        const tilePos = this.pointerToTile(pointer);
        this.hoverTile = tilePos;
        if (this.isDraggingBuild && pointer.isDown && tilePos && (this.sim.activeTool === "rail" || this.sim.activeTool === "sewer" || this.sim.activeTool === "bulldoze")) {
          if (!this.lastDragTile || this.lastDragTile.x !== tilePos.x || this.lastDragTile.y !== tilePos.y) {
            this.dragLineBuild(this.lastDragTile ?? tilePos, tilePos);
            this.lastDragTile = tilePos;
          }
        }
      });
      this.input.on("pointerup", () => {
        this.isDraggingBuild = false;
        this.isDraggingPan = false;
        this.lastDragTile = null;
      });
      this.input.on(
        "wheel",
        (_pointer, _gos, _dx, deltaY) => {
          if (this.sim.screen !== "playing") return;
          const cam = this.cameras.main;
          const nextZoom = import_phaser.default.Math.Clamp(cam.zoom - deltaY * 8e-4, 0.48, 1.8);
          cam.setZoom(nextZoom);
          this.clampCamera();
        }
      );
    }
    clampCamera() {
      const cam = this.cameras.main;
      const margin = 220;
      cam.scrollX = import_phaser.default.Math.Clamp(cam.scrollX, -margin, this.worldWidth - cam.width + margin);
      cam.scrollY = import_phaser.default.Math.Clamp(cam.scrollY, -margin, this.worldHeight - cam.height + margin);
    }
    pointerToTile(pointer) {
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const tx = Math.floor(worldPt.x / TILE_SIZE);
      const ty = Math.floor(worldPt.y / TILE_SIZE);
      if (!this.sim.inBounds(tx, ty)) return null;
      return { x: tx, y: ty };
    }
    dragLineBuild(from, to) {
      let cx = from.x;
      let cy = from.y;
      let guard = 0;
      while ((cx !== to.x || cy !== to.y) && guard < 24) {
        if (Math.abs(to.x - cx) >= Math.abs(to.y - cy)) {
          cx += Math.sign(to.x - cx);
        } else {
          cy += Math.sign(to.y - cy);
        }
        this.tryBuildAt(cx, cy);
        guard++;
      }
    }
    tryBuildAt(x, y) {
      const tool = this.sim.activeTool;
      const ok = this.sim.place(x, y, tool);
      if (!ok) return;
      const wx = x * TILE_SIZE + TILE_SIZE / 2;
      const wy = y * TILE_SIZE + TILE_SIZE / 2;
      if (tool === "rail") {
        this.audio.play("rail", 0.65);
        this.spawnFloatText(wx, wy - 10, `-\xA3${COSTS.rail}`, "#efc46d");
      } else if (tool === "sewer") {
        this.audio.play("pipe", 0.65);
        this.spawnFloatText(wx, wy - 10, `-\xA3${COSTS.sewer}`, "#7cf2f2");
      } else if (tool === "bulldoze") {
        this.audio.play("click", 0.6);
        this.spawnFloatText(wx, wy - 10, "Cleared", "#d7cdb8");
      } else if (tool === "coal_mine" || tool === "textile_mill" || tool === "clinic") {
        this.audio.play("build", 0.75);
        this.spawnFloatText(wx, wy - 14, `-\xA3${COSTS[tool]}`, "#efc46d");
      }
      this.syncVisualsFromSim();
      this.cb.onSimChanged();
    }
    spawnFloatText(x, y, text, color = "#efc46d") {
      const label = this.add.text(x, y, text, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        fontStyle: "bold",
        color,
        stroke: "#141b21",
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(50);
      this.tweens.add({
        targets: label,
        y: y - 28,
        alpha: 0,
        duration: 950,
        ease: "Cubic.easeOut",
        onComplete: () => label.destroy()
      });
    }
    syncVisualsFromSim() {
      const activeKeys = /* @__PURE__ */ new Set();
      for (let y = 0; y < GRID_ROWS; y++) {
        for (let x = 0; x < GRID_COLS; x++) {
          const tile = this.sim.tiles[y][x];
          const k = `${x},${y}`;
          const cx = x * TILE_SIZE + TILE_SIZE / 2;
          const cy = y * TILE_SIZE + TILE_SIZE / 2;
          let texKey = null;
          let depth = 16;
          let scale = TILE_SIZE * 0.94 / 256;
          if (tile.building !== "none") {
            texKey = tile.building;
            depth = 18;
          } else if (tile.terrain === "coal_deposit") {
            texKey = "coal_deposit";
            depth = 12;
            scale = TILE_SIZE * 0.88 / 256;
          }
          if (texKey) {
            activeKeys.add(k);
            let spr = this.buildingSprites.get(k);
            if (!spr) {
              spr = this.add.image(cx, cy, texKey).setOrigin(0.5).setDepth(depth).setScale(scale);
              this.buildingSprites.set(k, spr);
            } else {
              if (spr.texture.key !== texKey) spr.setTexture(texKey);
              spr.setDepth(depth).setScale(scale);
            }
            if (tile.building === "town_district") {
              const dist = this.sim.getDistrictAt(x, y);
              if (dist?.status === "cholera") {
                spr.setTint(16751258);
              } else if (dist?.status === "warning") {
                spr.setTint(16769192);
              } else {
                spr.clearTint();
              }
            } else if (tile.building === "textile_mill" && !tile.millActive) {
              spr.setTint(11910855);
            } else {
              spr.clearTint();
            }
          }
        }
      }
      for (const [k, spr] of this.buildingSprites.entries()) {
        if (!activeKeys.has(k)) {
          spr.destroy();
          this.buildingSprites.delete(k);
        }
      }
      const hasSchools = this.sim.enactedReforms.has("child_schooling");
      for (const d of this.sim.districts) {
        const cx = d.x * TILE_SIZE + TILE_SIZE / 2;
        const cy = d.y * TILE_SIZE + TILE_SIZE / 2;
        let lbl = this.districtLabels.get(d.id);
        if (!lbl) {
          lbl = this.add.text(cx, cy - TILE_SIZE * 0.56, d.name, {
            fontFamily: "Spectral, Georgia, serif",
            fontSize: "12px",
            fontStyle: "bold",
            color: "#f7efd8",
            backgroundColor: "rgba(20, 28, 36, 0.84)",
            padding: { x: 5, y: 2 }
          }).setOrigin(0.5).setDepth(34);
          this.districtLabels.set(d.id, lbl);
        }
        if (hasSchools && !this.schoolSprites.has(d.id)) {
          const sch = this.add.image(cx + 22, cy - 18, "schoolhouse").setScale(26 / 256).setDepth(24);
          this.schoolSprites.set(d.id, sch);
        } else if (!hasSchools && this.schoolSprites.has(d.id)) {
          this.schoolSprites.get(d.id)?.destroy();
          this.schoolSprites.delete(d.id);
        }
      }
      this.syncTrains();
      this.drawRails();
      this.drawSewers();
    }
    syncTrains() {
      const needed = this.sim.railPaths.length;
      while (this.trains.length < needed) {
        const idx = this.trains.length;
        const sprite = this.add.image(0, 0, "locomotive").setOrigin(0.5).setScale(46 / 256).setDepth(22);
        this.trains.push({
          sprite,
          pathIndex: idx,
          progress: idx * 0.37 % 1,
          dir: 1,
          puffTimer: 0
        });
      }
      while (this.trains.length > needed) {
        const popped = this.trains.pop();
        popped?.sprite.destroy();
      }
    }
    drawRails() {
      const g = this.railGraphics;
      g.clear();
      const isRailLike = (x, y) => {
        const t = this.sim.getTile(x, y);
        if (!t) return false;
        return t.hasRail || t.building === "coal_mine" || t.building === "textile_mill" || t.building === "town_district";
      };
      for (let y = 0; y < GRID_ROWS; y++) {
        for (let x = 0; x < GRID_COLS; x++) {
          const t = this.sim.tiles[y][x];
          if (!t.hasRail) continue;
          const cx = x * TILE_SIZE + TILE_SIZE / 2;
          const cy = y * TILE_SIZE + TILE_SIZE / 2;
          const n = isRailLike(x, y - 1);
          const s = isRailLike(x, y + 1);
          const e = isRailLike(x + 1, y);
          const w = isRailLike(x - 1, y);
          g.fillStyle(5393476, 0.72);
          g.fillRect(cx - 10, cy - 10, 20, 20);
          if (n) g.fillRect(cx - 10, y * TILE_SIZE, 20, TILE_SIZE / 2);
          if (s) g.fillRect(cx - 10, cy, 20, TILE_SIZE / 2);
          if (w) g.fillRect(x * TILE_SIZE, cy - 10, TILE_SIZE / 2, 20);
          if (e) g.fillRect(cx, cy - 10, TILE_SIZE / 2, 20);
          g.lineStyle(3, 3877920, 1);
          const drawArm = (dx, dy) => {
            for (let step = 6; step <= TILE_SIZE / 2 - 2; step += 8) {
              const px = cx + dx * step;
              const py = cy + dy * step;
              g.beginPath();
              if (dx !== 0) {
                g.moveTo(px, py - 8);
                g.lineTo(px, py + 8);
              } else {
                g.moveTo(px - 8, py);
                g.lineTo(px + 8, py);
              }
              g.strokePath();
            }
            g.lineStyle(2, 13292508, 0.95);
            if (dx !== 0) {
              g.lineBetween(cx, cy - 5, cx + dx * (TILE_SIZE / 2), cy - 5);
              g.lineBetween(cx, cy + 5, cx + dx * (TILE_SIZE / 2), cy + 5);
            } else {
              g.lineBetween(cx - 5, cy, cx - 5, cy + dy * (TILE_SIZE / 2));
              g.lineBetween(cx + 5, cy, cx + 5, cy + dy * (TILE_SIZE / 2));
            }
            g.lineStyle(3, 3877920, 1);
          };
          if (n) drawArm(0, -1);
          if (s) drawArm(0, 1);
          if (e) drawArm(1, 0);
          if (w) drawArm(-1, 0);
          if (!n && !s && !e && !w) {
            drawArm(1, 0);
            drawArm(-1, 0);
          }
          g.fillStyle(2634040, 1);
          g.fillRect(cx - 6, cy - 6, 12, 12);
          g.fillStyle(13935692, 0.9);
          g.fillCircle(cx, cy, 2.5);
        }
      }
    }
    drawSewers() {
      const g = this.sewerGraphics;
      g.clear();
      const showFullPipes = this.sim.sewerOverlay || this.sim.activeTool === "sewer";
      if (showFullPipes) {
        g.fillStyle(795696, 0.34);
        g.fillRect(0, 0, this.worldWidth, this.worldHeight);
      }
      const hasSewerAt = (x, y) => {
        const t = this.sim.getTile(x, y);
        return Boolean(t && (t.hasSewer || t.building === "outfall"));
      };
      for (let y = 0; y < GRID_ROWS; y++) {
        for (let x = 0; x < GRID_COLS; x++) {
          const t = this.sim.tiles[y][x];
          if (!t.hasSewer) continue;
          const cx = x * TILE_SIZE + TILE_SIZE / 2;
          const cy = y * TILE_SIZE + TILE_SIZE / 2;
          if (!showFullPipes) {
            g.fillStyle(t.sewerDrained ? 3974822 : 7569804, 0.78);
            g.fillCircle(cx + 18, cy + 18, 5.5);
            g.lineStyle(1.5, 1778216, 0.9);
            g.strokeCircle(cx + 18, cy + 18, 5.5);
            continue;
          }
          const pipeColor = t.sewerDrained ? 5431520 : 13933138;
          const coreColor = t.sewerDrained ? 12516090 : 16045220;
          g.lineStyle(11, 1057067, 0.9);
          if (hasSewerAt(x, y - 1)) g.lineBetween(cx, cy, cx, y * TILE_SIZE);
          if (hasSewerAt(x, y + 1)) g.lineBetween(cx, cy, cx, (y + 1) * TILE_SIZE);
          if (hasSewerAt(x - 1, y)) g.lineBetween(cx, cy, x * TILE_SIZE, cy);
          if (hasSewerAt(x + 1, y)) g.lineBetween(cx, cy, (x + 1) * TILE_SIZE, cy);
          g.lineStyle(6, pipeColor, 0.96);
          if (hasSewerAt(x, y - 1)) g.lineBetween(cx, cy, cx, y * TILE_SIZE);
          if (hasSewerAt(x, y + 1)) g.lineBetween(cx, cy, cx, (y + 1) * TILE_SIZE);
          if (hasSewerAt(x - 1, y)) g.lineBetween(cx, cy, x * TILE_SIZE, cy);
          if (hasSewerAt(x + 1, y)) g.lineBetween(cx, cy, (x + 1) * TILE_SIZE, cy);
          g.fillStyle(pipeColor, 1);
          g.fillCircle(cx, cy, 6.5);
          g.fillStyle(coreColor, 1);
          g.fillCircle(cx, cy, 2.5);
        }
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      this.animTime += dt;
      this.waterTile.tilePositionX += dt * 11;
      if (this.sim.screen === "playing" && !this.sim.paused) {
        const panSpeed = 320 / this.cameras.main.zoom;
        if (this.cursors?.left.isDown || this.wasd?.A.isDown) this.cameras.main.scrollX -= panSpeed * dt;
        if (this.cursors?.right.isDown || this.wasd?.D.isDown) this.cameras.main.scrollX += panSpeed * dt;
        if (this.cursors?.up.isDown || this.wasd?.W.isDown) this.cameras.main.scrollY -= panSpeed * dt;
        if (this.cursors?.down.isDown || this.wasd?.S.isDown) this.cameras.main.scrollY += panSpeed * dt;
        this.clampCamera();
      }
      if (this.sim.screen === "playing" && !this.sim.paused) {
        this.sim.step(dt);
        const events = this.sim.drainEvents();
        if (events.length > 0) {
          this.handleSimEvents(events);
          this.cb.onSimEvents(events);
        }
      }
      this.updateTrains(dt);
      this.updateParticles(dt);
      this.updateAtmosphere();
      this.drawDynamicOverlays();
    }
    handleSimEvents(events) {
      for (const ev of events) {
        if (ev.type === "profit" && ev.x !== void 0 && ev.y !== void 0 && ev.text) {
          this.spawnFloatText(ev.x * TILE_SIZE + 32, ev.y * TILE_SIZE + 14, ev.text, "#8ef0a8");
          this.audio.play("coin", 0.38);
        } else if (ev.type === "outbreak_start" && ev.x !== void 0 && ev.y !== void 0) {
          this.audio.play("alarm", 0.8);
          this.spawnFloatText(ev.x * TILE_SIZE + 32, ev.y * TILE_SIZE + 10, "CHOLERA!", "#ff7676");
          this.syncVisualsFromSim();
        } else if (ev.type === "outbreak_cured" && ev.x !== void 0 && ev.y !== void 0) {
          this.audio.play("reform", 0.7);
          this.spawnFloatText(ev.x * TILE_SIZE + 32, ev.y * TILE_SIZE + 10, "CURED \u2713", "#7ae09b");
          this.syncVisualsFromSim();
        } else if (ev.type === "reform_enacted") {
          this.audio.play("reform", 0.78);
          this.syncVisualsFromSim();
        }
      }
      this.cb.onSimChanged();
    }
    updateTrains(dt) {
      if (this.sim.paused && this.sim.screen === "playing") return;
      for (let i = 0; i < this.trains.length; i++) {
        const tr = this.trains[i];
        const path = this.sim.railPaths[tr.pathIndex];
        if (!path || path.points.length < 2) continue;
        const totalSegs = path.points.length - 1;
        const speed = 1.65 / Math.max(1, totalSegs);
        tr.progress += tr.dir * speed * dt;
        if (tr.progress >= 1) {
          tr.progress = 1;
          tr.dir = -1;
        } else if (tr.progress <= 0) {
          tr.progress = 0;
          tr.dir = 1;
        }
        const scaled = tr.progress * totalSegs;
        const segIdx = Math.min(totalSegs - 1, Math.floor(scaled));
        const frac = scaled - segIdx;
        const p0 = path.points[segIdx];
        const p1 = path.points[segIdx + 1];
        const wx = (p0.x + (p1.x - p0.x) * frac) * TILE_SIZE + TILE_SIZE / 2;
        const wy = (p0.y + (p1.y - p0.y) * frac) * TILE_SIZE + TILE_SIZE / 2;
        tr.sprite.setPosition(wx, wy);
        const angle = Math.atan2((p1.y - p0.y) * tr.dir, (p1.x - p0.x) * tr.dir);
        tr.sprite.setRotation(angle);
        tr.puffTimer += dt;
        if (tr.puffTimer >= 0.32) {
          tr.puffTimer = 0;
          this.particles.push({
            x: wx,
            y: wy,
            vx: (Math.random() - 0.5) * 10,
            vy: -12 - Math.random() * 10,
            radius: 4,
            alpha: 0.7,
            life: 0,
            maxLife: 0.9,
            color: 16054266
          });
        }
      }
    }
    updateParticles(dt) {
      this.smokeTimer += dt;
      const hasCleanAir = this.sim.enactedReforms.has("clean_air_act");
      if (this.smokeTimer >= (hasCleanAir ? 0.55 : 0.22)) {
        this.smokeTimer = 0;
        for (let y = 0; y < GRID_ROWS; y++) {
          for (let x = 0; x < GRID_COLS; x++) {
            const t = this.sim.tiles[y][x];
            if (t.building === "textile_mill" && t.millActive && this.particles.length < 90) {
              this.particles.push({
                x: x * TILE_SIZE + 14,
                y: y * TILE_SIZE + 14,
                vx: 10 + Math.random() * 8,
                vy: -14 - Math.random() * 8,
                radius: hasCleanAir ? 4.5 : 7.5,
                alpha: hasCleanAir ? 0.45 : 0.65,
                life: 0,
                maxLife: hasCleanAir ? 1.2 : 2.1,
                color: hasCleanAir ? 15660536 : 2762532
              });
            }
          }
        }
      }
      const g = this.particleGraphics;
      g.clear();
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const ratio = 1 - p.life / p.maxLife;
        const r = p.radius * (1 + (1 - ratio) * 1.1);
        g.fillStyle(p.color, p.alpha * ratio);
        g.fillCircle(p.x, p.y, r);
      }
    }
    updateAtmosphere() {
      const sun = this.sim.sunlightFactor;
      if (sun < 0.5) {
        const sootStrength = (0.5 - sun) * 2;
        this.atmosphereRect.setFillStyle(2038552, 0.08 + sootStrength * 0.24);
      } else {
        const sunStrength = (sun - 0.5) * 2;
        this.atmosphereRect.setFillStyle(16769436, 0.04 + sunStrength * 0.12);
      }
    }
    drawDynamicOverlays() {
      const g = this.overlayGraphics;
      g.clear();
      const pulse = 0.55 + 0.45 * Math.sin(this.animTime * 4.5);
      for (const d of this.sim.districts) {
        const px = d.x * TILE_SIZE;
        const py = d.y * TILE_SIZE;
        const barW = TILE_SIZE - 12;
        const barH = 6;
        const bx = px + 6;
        const by = py + TILE_SIZE - 9;
        g.fillStyle(1251872, 0.85);
        g.fillRect(bx - 1, by - 1, barW + 2, barH + 2);
        const hColor = d.hygiene >= 70 ? 6478217 : d.hygiene >= 45 ? 15777364 : 15227482;
        g.fillStyle(hColor, 1);
        g.fillRect(bx, by, barW * Math.max(0, Math.min(100, d.hygiene)) / 100, barH);
        if (d.status === "cholera") {
          g.lineStyle(3, 16731212, 0.55 + pulse * 0.45);
          g.strokeRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          if (d.cureProgress > 0) {
            g.fillStyle(5431520, 0.9);
            g.fillRect(bx, by - 6, barW * d.cureProgress / 100, 4);
          }
        } else if (d.status === "warning") {
          g.lineStyle(2.5, 15906116, 0.45 + pulse * 0.45);
          g.strokeRect(px + 3, py + 3, TILE_SIZE - 6, TILE_SIZE - 6);
        }
      }
      for (let y = 0; y < GRID_ROWS; y++) {
        for (let x = 0; x < GRID_COLS; x++) {
          const t = this.sim.tiles[y][x];
          if (t.building === "textile_mill" && !t.millActive) {
            g.lineStyle(2, 15777364, 0.4 + pulse * 0.5);
            g.strokeRect(x * TILE_SIZE + 4, y * TILE_SIZE + 4, TILE_SIZE - 8, TILE_SIZE - 8);
          }
        }
      }
      if (this.sim.screen === "playing" && !this.sim.tutorialComplete && this.sim.tutorialStep < TUTORIAL_STEPS.length) {
        const step = TUTORIAL_STEPS[this.sim.tutorialStep];
        g.lineStyle(3, 16769154, 0.5 + pulse * 0.5);
        for (const target of step.targetTiles) {
          g.strokeRoundedRect(
            target.x * TILE_SIZE + 4,
            target.y * TILE_SIZE + 4,
            TILE_SIZE - 8,
            TILE_SIZE - 8,
            6
          );
        }
      }
      if (this.hoverTile && this.sim.screen === "playing" && this.sim.activeTool !== "pan") {
        const check = this.sim.canPlace(this.hoverTile.x, this.hoverTile.y, this.sim.activeTool);
        const color = check.ok ? 8052891 : 16739179;
        g.fillStyle(color, 0.22);
        g.fillRect(this.hoverTile.x * TILE_SIZE, this.hoverTile.y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
        g.lineStyle(2.5, color, 0.95);
        g.strokeRect(
          this.hoverTile.x * TILE_SIZE + 1.5,
          this.hoverTile.y * TILE_SIZE + 1.5,
          TILE_SIZE - 3,
          TILE_SIZE - 3
        );
      }
    }
  };

  // src/simulation.ts
  var DIRS = [
    { dx: 1, dy: 0 },
    { dx: -1, dy: 0 },
    { dx: 0, dy: 1 },
    { dx: 0, dy: -1 }
  ];
  var TownSimulation = class {
    screen = "title";
    tiles = [];
    districts = [];
    railPaths = [];
    funds = 260;
    coal = 0;
    industrialOutput = 0;
    livingStandards = 34;
    publicHealth = 66;
    airQuality = 78;
    sunlightFactor = 0.25;
    enactedReforms = /* @__PURE__ */ new Set();
    shownPopups = /* @__PURE__ */ new Set();
    tutorialStep = 0;
    tutorialComplete = false;
    paused = false;
    victoryAcknowledged = false;
    activeTool = "coal_mine";
    sewerOverlay = false;
    elapsed = 0;
    economyTimer = 0;
    bankruptcyTimer = 0;
    pendingEvents = [];
    constructor() {
      this.reset("title");
    }
    reset(initialScreen = "playing") {
      this.screen = initialScreen;
      this.funds = 260;
      this.coal = 0;
      this.industrialOutput = 0;
      this.livingStandards = 34;
      this.publicHealth = 66;
      this.airQuality = 78;
      this.sunlightFactor = 0.25;
      this.enactedReforms.clear();
      this.shownPopups.clear();
      this.tutorialStep = 0;
      this.tutorialComplete = false;
      this.paused = false;
      this.victoryAcknowledged = false;
      this.activeTool = "coal_mine";
      this.sewerOverlay = false;
      this.elapsed = 0;
      this.economyTimer = 0;
      this.bankruptcyTimer = 0;
      this.pendingEvents = [];
      this.railPaths = [];
      this.tiles = [];
      for (let y = 0; y < GRID_ROWS; y++) {
        const row = [];
        for (let x = 0; x < GRID_COLS; x++) {
          row.push({
            x,
            y,
            terrain: isWaterTile(x, y) ? "water" : "land",
            building: "none",
            hasRail: false,
            hasSewer: false
          });
        }
        this.tiles.push(row);
      }
      for (const dep of INITIAL_COAL_DEPOSITS) {
        this.tiles[dep.y][dep.x].terrain = "coal_deposit";
      }
      for (const out of INITIAL_OUTFALLS) {
        this.tiles[out.y][out.x].building = "outfall";
        this.tiles[out.y][out.x].hasSewer = true;
      }
      this.districts = INITIAL_DISTRICTS.map((d) => {
        this.tiles[d.y][d.x].building = "town_district";
        this.tiles[d.y][d.x].districtId = d.id;
        return {
          id: d.id,
          name: d.name,
          x: d.x,
          y: d.y,
          population: d.population,
          hygiene: d.initialHygiene,
          sewerConnected: false,
          clinicCount: 0,
          railConnected: false,
          status: "healthy",
          outbreakRisk: 0,
          cureProgress: 0
        };
      });
      this.recomputeNetworks();
    }
    drainEvents() {
      if (this.pendingEvents.length === 0) return [];
      const copy = this.pendingEvents.slice();
      this.pendingEvents.length = 0;
      return copy;
    }
    inBounds(x, y) {
      return x >= 0 && y >= 0 && x < GRID_COLS && y < GRID_ROWS;
    }
    getTile(x, y) {
      if (!this.inBounds(x, y)) return null;
      return this.tiles[y][x];
    }
    getDistrictAt(x, y) {
      return this.districts.find((d) => d.x === x && d.y === y);
    }
    canPlace(x, y, tool = this.activeTool) {
      const tile = this.getTile(x, y);
      if (!tile) return { ok: false, reason: "Out of bounds" };
      if (tool === "pan") return { ok: true };
      if (tool === "bulldoze") {
        if (tile.building === "town_district" || tile.building === "outfall") {
          return { ok: false, reason: "Cannot demolish town blocks or river outfalls" };
        }
        if (tile.building !== "none" || tile.hasRail || tile.hasSewer) {
          return { ok: true };
        }
        return { ok: false, reason: "Nothing to clear here" };
      }
      const cost = COSTS[tool];
      if (this.funds < cost) {
        return { ok: false, reason: `Need \xA3${cost}` };
      }
      if (tool === "coal_mine") {
        if (tile.terrain !== "coal_deposit") return { ok: false, reason: "Must place on a Coal Deposit" };
        if (tile.building !== "none") return { ok: false, reason: "Tile occupied" };
        return { ok: true };
      }
      if (tool === "textile_mill" || tool === "clinic") {
        if (tile.terrain !== "land") return { ok: false, reason: "Must place on open land" };
        if (tile.building !== "none") return { ok: false, reason: "Tile occupied" };
        if (tile.hasRail) return { ok: false, reason: "Clear rail first" };
        return { ok: true };
      }
      if (tool === "rail") {
        if (tile.terrain === "water") return { ok: false, reason: "Cannot lay rail on water" };
        if (tile.building !== "none") return { ok: false, reason: "Place rail adjacent to buildings" };
        if (tile.hasRail) return { ok: false, reason: "Rail already laid" };
        return { ok: true };
      }
      if (tool === "sewer") {
        if (tile.terrain === "water") return { ok: false, reason: "Connect to the River Outfall on the bank" };
        if (tile.hasSewer) return { ok: false, reason: "Sewer pipe already laid" };
        return { ok: true };
      }
      return { ok: false };
    }
    place(x, y, tool = this.activeTool) {
      if (this.screen !== "playing") return false;
      const check = this.canPlace(x, y, tool);
      if (!check.ok) return false;
      const tile = this.tiles[y][x];
      if (tool === "pan") return false;
      if (tool === "bulldoze") {
        let refund = 0;
        if (tile.building === "coal_mine") {
          tile.building = "none";
          refund = Math.round(COSTS.coal_mine * 0.5);
        } else if (tile.building === "textile_mill") {
          tile.building = "none";
          refund = Math.round(COSTS.textile_mill * 0.5);
        } else if (tile.building === "clinic") {
          tile.building = "none";
          refund = Math.round(COSTS.clinic * 0.5);
        } else if (tile.hasRail) {
          tile.hasRail = false;
          refund = Math.round(COSTS.rail * 0.5);
        } else if (tile.hasSewer) {
          tile.hasSewer = false;
          refund = Math.round(COSTS.sewer * 0.5);
        }
        if (refund > 0) {
          this.funds += refund;
          this.recomputeNetworks();
          return true;
        }
        return false;
      }
      const cost = COSTS[tool];
      this.funds -= cost;
      if (tool === "coal_mine") {
        tile.building = "coal_mine";
      } else if (tool === "textile_mill") {
        tile.building = "textile_mill";
      } else if (tool === "clinic") {
        tile.building = "clinic";
      } else if (tool === "rail") {
        tile.hasRail = true;
      } else if (tool === "sewer") {
        tile.hasSewer = true;
      }
      this.recomputeNetworks();
      this.checkTutorialProgress();
      this.checkMilestonePopups();
      return true;
    }
    enactReform(id) {
      if (this.screen !== "playing") return false;
      if (this.enactedReforms.has(id)) return false;
      const def = REFORMS.find((r) => r.id === id);
      if (!def) return false;
      if (this.funds < def.cost) return false;
      this.funds -= def.cost;
      this.enactedReforms.add(id);
      this.pendingEvents.push({
        type: "reform_enacted",
        text: `${def.name} enacted!`
      });
      if (id === "clean_air_act") {
        this.airQuality = Math.min(100, this.airQuality + 22);
        this.triggerPopupOnce("clean_air");
      } else if (id === "public_health_act") {
        for (const d of this.districts) {
          d.hygiene = Math.min(100, d.hygiene + 12);
        }
      }
      this.recomputeMetrics();
      this.checkWinLoss();
      return true;
    }
    skipTutorial() {
      this.tutorialComplete = true;
      this.tutorialStep = TUTORIAL_STEPS.length;
    }
    grantEmergencyAid() {
      this.funds = Math.max(this.funds + 140, 140);
      this.bankruptcyTimer = 0;
      for (const d of this.districts) {
        d.hygiene = Math.max(d.hygiene, 45);
        if (d.status === "cholera") {
          d.status = "warning";
          d.outbreakRisk = 40;
        }
      }
      this.publicHealth = Math.max(this.publicHealth, 50);
      this.screen = "playing";
      this.paused = false;
    }
    recomputeNetworks() {
      const mines = [];
      const mills = [];
      const outfalls = [];
      const clinics = [];
      for (let y = 0; y < GRID_ROWS; y++) {
        for (let x = 0; x < GRID_COLS; x++) {
          const t = this.tiles[y][x];
          t.mineConnected = false;
          t.millActive = false;
          t.sewerDrained = false;
          if (t.building === "coal_mine") mines.push(t);
          if (t.building === "textile_mill") mills.push(t);
          if (t.building === "outfall") outfalls.push(t);
          if (t.building === "clinic") clinics.push(t);
        }
      }
      const railVisited = /* @__PURE__ */ new Set();
      const railParent = /* @__PURE__ */ new Map();
      const railOriginMine = /* @__PURE__ */ new Map();
      const queue = [];
      const key = (x, y) => `${x},${y}`;
      for (const mine of mines) {
        const mk = key(mine.x, mine.y);
        railVisited.add(mk);
        railParent.set(mk, null);
        railOriginMine.set(mk, mine);
        queue.push({ x: mine.x, y: mine.y, mine });
      }
      while (queue.length > 0) {
        const cur = queue.shift();
        const ck = key(cur.x, cur.y);
        const curTile = this.tiles[cur.y][cur.x];
        for (const dir of DIRS) {
          const nx = cur.x + dir.dx;
          const ny = cur.y + dir.dy;
          if (!this.inBounds(nx, ny)) continue;
          const nt = this.tiles[ny][nx];
          const nk = key(nx, ny);
          const canTraverse = nt.hasRail || curTile.hasRail && (nt.building === "textile_mill" || nt.building === "town_district") || curTile.building === "coal_mine" && nt.building === "textile_mill";
          if (!canTraverse) continue;
          if (nt.building === "textile_mill") {
            nt.millActive = true;
            cur.mine.mineConnected = true;
          }
          if (!railVisited.has(nk)) {
            railVisited.add(nk);
            railParent.set(nk, ck);
            railOriginMine.set(nk, cur.mine);
            if (nt.hasRail) {
              queue.push({ x: nx, y: ny, mine: cur.mine });
            }
          }
        }
      }
      this.railPaths = [];
      for (const mill of mills) {
        if (!mill.millActive) continue;
        const mk = key(mill.x, mill.y);
        const originMine = railOriginMine.get(mk);
        if (!originMine) continue;
        const pts = [];
        let trace = mk;
        let guard = 0;
        while (trace && guard < 120) {
          const [tx, ty] = trace.split(",").map(Number);
          pts.push({ x: tx, y: ty });
          trace = railParent.get(trace);
          guard++;
        }
        pts.reverse();
        if (pts.length >= 2) {
          this.railPaths.push({
            fromX: originMine.x,
            fromY: originMine.y,
            toX: mill.x,
            toY: mill.y,
            points: pts
          });
        }
      }
      const sewerVisited = /* @__PURE__ */ new Set();
      const sQueue = [];
      for (const out of outfalls) {
        const ok = key(out.x, out.y);
        sewerVisited.add(ok);
        this.tiles[out.y][out.x].sewerDrained = true;
        sQueue.push({ x: out.x, y: out.y });
      }
      while (sQueue.length > 0) {
        const cur = sQueue.shift();
        for (const dir of DIRS) {
          const nx = cur.x + dir.dx;
          const ny = cur.y + dir.dy;
          if (!this.inBounds(nx, ny)) continue;
          const nt = this.tiles[ny][nx];
          const nk = key(nx, ny);
          if (sewerVisited.has(nk)) continue;
          if (nt.hasSewer) {
            sewerVisited.add(nk);
            nt.sewerDrained = true;
            sQueue.push({ x: nx, y: ny });
          }
        }
      }
      for (const d of this.districts) {
        const dTile = this.tiles[d.y][d.x];
        let sewerOk = Boolean(dTile.sewerDrained);
        let railOk = railVisited.has(key(d.x, d.y));
        for (const dir of DIRS) {
          const nt = this.getTile(d.x + dir.dx, d.y + dir.dy);
          if (!nt) continue;
          if (nt.sewerDrained) sewerOk = true;
          if (railVisited.has(key(nt.x, nt.y)) && nt.hasRail) railOk = true;
        }
        d.sewerConnected = sewerOk;
        d.railConnected = railOk;
        let nearbyClinics = 0;
        for (const c of clinics) {
          const dist = Math.max(Math.abs(c.x - d.x), Math.abs(c.y - d.y));
          if (dist <= 2) nearbyClinics++;
        }
        d.clinicCount = nearbyClinics;
      }
      this.recomputeMetrics();
    }
    checkTutorialProgress() {
      if (this.tutorialComplete) return;
      let hasMine = false;
      let hasMill = false;
      let hasActiveMill = false;
      let hasSeweredDistrict = false;
      for (let y = 0; y < GRID_ROWS; y++) {
        for (let x = 0; x < GRID_COLS; x++) {
          const t = this.tiles[y][x];
          if (t.building === "coal_mine") hasMine = true;
          if (t.building === "textile_mill") {
            hasMill = true;
            if (t.millActive) hasActiveMill = true;
          }
        }
      }
      for (const d of this.districts) {
        if (d.sewerConnected) hasSeweredDistrict = true;
      }
      if (this.tutorialStep === 0 && hasMine) {
        this.tutorialStep = 1;
        this.activeTool = "textile_mill";
      }
      if (this.tutorialStep === 1 && hasMill) {
        this.tutorialStep = 2;
        this.activeTool = "rail";
      }
      if (this.tutorialStep === 2 && hasActiveMill) {
        this.tutorialStep = 3;
        this.activeTool = "sewer";
        this.sewerOverlay = true;
      }
      if (this.tutorialStep === 3 && hasSeweredDistrict) {
        this.tutorialStep = 4;
        this.tutorialComplete = true;
      }
    }
    triggerPopupOnce(id) {
      if (this.shownPopups.has(id)) return;
      this.shownPopups.add(id);
      this.pendingEvents.push({ type: "edu_popup", popupId: id });
    }
    checkMilestonePopups() {
      let anyActiveMill = false;
      for (let y = 0; y < GRID_ROWS; y++) {
        for (let x = 0; x < GRID_COLS; x++) {
          if (this.tiles[y][x].building === "textile_mill" && this.tiles[y][x].millActive) {
            anyActiveMill = true;
          }
        }
      }
      if (anyActiveMill) {
        this.triggerPopupOnce("steam_rail");
      }
      if (this.districts.some((d) => d.sewerConnected)) {
        this.triggerPopupOnce("sanitation");
      }
      if (this.funds >= 140 && this.tutorialComplete && this.enactedReforms.size === 0) {
        this.triggerPopupOnce("reforms_unlocked");
      }
    }
    step(dt) {
      if (this.screen !== "playing" || this.paused) return;
      const clampedDt = Math.min(Math.max(dt, 0), 0.25);
      this.elapsed += clampedDt;
      this.economyTimer += clampedDt;
      this.stepDistrictHealth(clampedDt);
      if (this.economyTimer >= 2) {
        this.economyTimer -= 2;
        this.stepEconomyTick();
      }
      if (this.funds < 10 && this.industrialOutput === 0) {
        this.bankruptcyTimer += clampedDt;
      } else {
        this.bankruptcyTimer = Math.max(0, this.bankruptcyTimer - clampedDt * 2);
      }
      this.recomputeMetrics();
      this.checkMilestonePopups();
      this.checkWinLoss();
    }
    stepDistrictHealth(dt) {
      const hasPublicHealthAct = this.enactedReforms.has("public_health_act");
      const hasLaborReform = this.enactedReforms.has("labor_protections");
      const hasCleanAir = this.enactedReforms.has("clean_air_act");
      let activeMills = 0;
      for (let y = 0; y < GRID_ROWS; y++) {
        for (let x = 0; x < GRID_COLS; x++) {
          if (this.tiles[y][x].building === "textile_mill" && this.tiles[y][x].millActive) {
            activeMills++;
          }
        }
      }
      const sootPenalty = activeMills * (hasCleanAir ? 3 : 13);
      const targetAir = Math.max(18, Math.min(100, 96 - sootPenalty + (hasCleanAir ? 14 : 0)));
      this.airQuality += (targetAir - this.airQuality) * Math.min(1, dt * 0.55);
      const outbreaksAllowed = this.tutorialComplete || this.elapsed > 32;
      for (const d of this.districts) {
        const sewerBonus = d.sewerConnected ? hasPublicHealthAct ? 56 : 44 : 0;
        const clinicBonus = Math.min(40, d.clinicCount * (hasPublicHealthAct ? 28 : 22));
        const laborBonus = hasLaborReform ? 10 : 0;
        const smogPenalty = Math.max(0, (70 - this.airQuality) * 0.22);
        const targetHygiene = Math.max(
          15,
          Math.min(100, 32 + sewerBonus + clinicBonus + laborBonus - smogPenalty)
        );
        const rate = d.hygiene < targetHygiene ? 5.5 : 2.6;
        d.hygiene += Math.sign(targetHygiene - d.hygiene) * Math.min(Math.abs(targetHygiene - d.hygiene), rate * dt);
        if (d.status === "cholera") {
          const cureSpeed = (d.clinicCount > 0 ? (hasPublicHealthAct ? 30 : 20) * d.clinicCount : 0) + (d.sewerConnected ? hasPublicHealthAct ? 14 : 9 : 0);
          if (cureSpeed > 0) {
            d.cureProgress += cureSpeed * dt;
            if (d.cureProgress >= 100) {
              d.status = "healthy";
              d.outbreakRisk = 0;
              d.cureProgress = 0;
              d.hygiene = Math.max(d.hygiene, 62);
              this.pendingEvents.push({
                type: "outbreak_cured",
                x: d.x,
                y: d.y,
                text: `${d.name} cured!`
              });
            }
          } else {
            d.cureProgress = Math.max(0, d.cureProgress - 3 * dt);
          }
        } else if (outbreaksAllowed && activeMills > 0) {
          if (d.hygiene < 48) {
            const riskRate = (50 - d.hygiene) * 0.28 + (d.sewerConnected ? 0 : 2.2);
            d.outbreakRisk = Math.min(100, d.outbreakRisk + riskRate * dt);
            if (d.outbreakRisk >= 100) {
              d.status = "cholera";
              d.cureProgress = 0;
              this.pendingEvents.push({
                type: "outbreak_start",
                x: d.x,
                y: d.y,
                text: `Cholera in ${d.name}!`
              });
              this.triggerPopupOnce("cholera_outbreak");
            } else if (d.outbreakRisk >= 52 && d.status === "healthy") {
              d.status = "warning";
              this.pendingEvents.push({
                type: "outbreak_warning",
                x: d.x,
                y: d.y,
                text: `Low hygiene in ${d.name}`
              });
            }
          } else {
            d.outbreakRisk = Math.max(0, d.outbreakRisk - 10 * dt);
            if (d.outbreakRisk < 30 && d.status === "warning") {
              d.status = "healthy";
            }
          }
        }
      }
    }
    stepEconomyTick() {
      let producedCoal = 0;
      const activeMills = [];
      for (let y = 0; y < GRID_ROWS; y++) {
        for (let x = 0; x < GRID_COLS; x++) {
          const t = this.tiles[y][x];
          if (t.building === "coal_mine") {
            producedCoal += t.mineConnected ? 3 : 1;
          } else if (t.building === "textile_mill" && t.millActive) {
            activeMills.push(t);
          }
        }
      }
      if (producedCoal > 0) {
        this.coal = Math.min(999, this.coal + producedCoal);
      }
      const activeOutbreaks = this.districts.filter((d) => d.status === "cholera").length;
      const workforceFactor = activeOutbreaks > 0 ? Math.max(0.32, 1 - activeOutbreaks * 0.35) : 1;
      const schoolingMult = this.enactedReforms.has("child_schooling") ? 1.3 : 1;
      const laborMult = this.enactedReforms.has("labor_protections") ? 1.18 : 1;
      const railDistrictBonus = 1 + this.districts.filter((d) => d.railConnected).length * 0.12;
      let tickProfit = 0;
      let totalOutput = 0;
      for (const mill of activeMills) {
        if (this.coal >= 2) {
          this.coal -= 2;
          const millOutput = Math.round(28 * schoolingMult * laborMult * railDistrictBonus * workforceFactor);
          const millProfit = Math.round(18 * schoolingMult * laborMult * railDistrictBonus * workforceFactor);
          totalOutput += millOutput;
          tickProfit += millProfit;
          this.pendingEvents.push({
            type: "profit",
            x: mill.x,
            y: mill.y,
            amount: millProfit,
            text: `+\xA3${millProfit}`
          });
        }
      }
      this.industrialOutput = totalOutput;
      this.funds += tickProfit;
    }
    recomputeMetrics() {
      const activeOutbreaks = this.districts.filter((d) => d.status === "cholera").length;
      const avgHygiene = this.districts.reduce((acc, d) => acc + d.hygiene, 0) / Math.max(1, this.districts.length);
      const rawHealth = avgHygiene * 0.85 + this.airQuality * 0.15 - activeOutbreaks * 22;
      this.publicHealth = Math.round(Math.max(0, Math.min(100, rawHealth)));
      let reformLivingBonus = 0;
      if (this.enactedReforms.has("public_health_act")) reformLivingBonus += 12;
      if (this.enactedReforms.has("child_schooling")) reformLivingBonus += 22;
      if (this.enactedReforms.has("clean_air_act")) reformLivingBonus += 20;
      if (this.enactedReforms.has("labor_protections")) reformLivingBonus += 22;
      const rawLiving = this.publicHealth * 0.42 + this.airQuality * 0.22 + reformLivingBonus * 0.52 + (this.industrialOutput >= 40 ? 6 : 0);
      this.livingStandards = Math.round(Math.max(0, Math.min(100, rawLiving)));
      const cleanScore = (this.airQuality * 0.55 + this.livingStandards * 0.45) / 100;
      const targetSun = Math.max(0, Math.min(1, (cleanScore - 0.35) / 0.55));
      this.sunlightFactor = targetSun;
    }
    checkWinLoss() {
      if (this.screen !== "playing") return;
      const activeOutbreaks = this.districts.filter((d) => d.status === "cholera").length;
      if (!this.victoryAcknowledged && this.industrialOutput >= GOALS.industrialOutput && this.livingStandards >= GOALS.livingStandards && this.publicHealth >= GOALS.publicHealth && this.enactedReforms.size >= GOALS.reformsRequired && activeOutbreaks === 0) {
        this.screen = "victory";
        this.pendingEvents.push({ type: "victory" });
        return;
      }
      if (this.publicHealth <= 0 || this.bankruptcyTimer >= 22) {
        this.screen = "gameover";
        this.pendingEvents.push({ type: "gameover" });
      }
    }
    getSnapshot() {
      const activeOutbreaks = this.districts.filter((d) => d.status === "cholera").length;
      const score = Math.round(
        this.industrialOutput * 5 + this.livingStandards * 10 + this.publicHealth * 8 + this.enactedReforms.size * 250
      );
      return {
        screen: this.screen,
        score,
        lives: Math.max(0, 3 - activeOutbreaks),
        funds: this.funds,
        coal: this.coal,
        industrialOutput: this.industrialOutput,
        livingStandards: this.livingStandards,
        publicHealth: this.publicHealth,
        airQuality: Math.round(this.airQuality),
        sunlightFactor: Number(this.sunlightFactor.toFixed(2)),
        enactedReforms: Array.from(this.enactedReforms),
        activeOutbreaks,
        tutorialStep: this.tutorialStep,
        tutorialComplete: this.tutorialComplete,
        paused: this.paused,
        player: {
          tool: this.activeTool,
          sewerOverlay: this.sewerOverlay
        }
      };
    }
  };

  // src/ui.ts
  var GameUI = class {
    sim;
    cb;
    titleOverlay;
    hudRoot;
    statFunds;
    statCoal;
    statOutput;
    statLiving;
    statHealth;
    statAir;
    alertBanner;
    alertText;
    tutorialBanner;
    tutorialStepTag;
    tutorialTitle;
    tutorialBody;
    inspectorCard;
    inspectorTitle;
    inspectorBody;
    btnSewerView;
    btnReforms;
    reformBadge;
    pauseIco;
    muteIco;
    reformsModal;
    reformsList;
    goalsModal;
    goalsChecklist;
    glossaryList;
    eduModal;
    eduKicker;
    eduTitle;
    eduBody;
    eduTerm;
    eduDef;
    eduHistory;
    endModal;
    endKicker;
    endTitle;
    endBody;
    endStats;
    endPrimary;
    endSecondary;
    toolButtons = [];
    eduQueue = [];
    activeModal = "none";
    constructor(sim, cb) {
      this.sim = sim;
      this.cb = cb;
      this.titleOverlay = document.getElementById("title-overlay");
      this.hudRoot = document.getElementById("hud-root");
      this.statFunds = document.getElementById("stat-funds");
      this.statCoal = document.getElementById("stat-coal");
      this.statOutput = document.getElementById("stat-output");
      this.statLiving = document.getElementById("stat-living");
      this.statHealth = document.getElementById("stat-health");
      this.statAir = document.getElementById("stat-air");
      this.alertBanner = document.getElementById("alert-banner");
      this.alertText = document.getElementById("alert-text");
      this.tutorialBanner = document.getElementById("tutorial-banner");
      this.tutorialStepTag = document.getElementById("tutorial-step-tag");
      this.tutorialTitle = document.getElementById("tutorial-title");
      this.tutorialBody = document.getElementById("tutorial-body");
      this.inspectorCard = document.getElementById("inspector-card");
      this.inspectorTitle = document.getElementById("inspector-title");
      this.inspectorBody = document.getElementById("inspector-body");
      this.btnSewerView = document.getElementById("btn-sewer-view");
      this.btnReforms = document.getElementById("btn-reforms");
      this.reformBadge = document.getElementById("reform-badge");
      this.pauseIco = document.getElementById("pause-ico");
      this.muteIco = document.getElementById("mute-ico");
      this.reformsModal = document.getElementById("reforms-modal");
      this.reformsList = document.getElementById("reforms-list");
      this.goalsModal = document.getElementById("goals-modal");
      this.goalsChecklist = document.getElementById("goals-checklist");
      this.glossaryList = document.getElementById("glossary-list");
      this.eduModal = document.getElementById("edu-modal");
      this.eduKicker = document.getElementById("edu-kicker");
      this.eduTitle = document.getElementById("edu-title");
      this.eduBody = document.getElementById("edu-body");
      this.eduTerm = document.getElementById("edu-term");
      this.eduDef = document.getElementById("edu-def");
      this.eduHistory = document.getElementById("edu-history");
      this.endModal = document.getElementById("end-modal");
      this.endKicker = document.getElementById("end-kicker");
      this.endTitle = document.getElementById("end-title");
      this.endBody = document.getElementById("end-body");
      this.endStats = document.getElementById("end-stats");
      this.endPrimary = document.getElementById("end-primary");
      this.endSecondary = document.getElementById("end-secondary");
      this.bindEvents();
      this.populateGlossary();
      this.updateControlHint();
      this.sync();
    }
    updateControlHint() {
      const hint = document.getElementById("control-hint");
      if (!hint) return;
      const isTouch = window.matchMedia?.("(pointer: coarse)").matches;
      hint.textContent = isTouch ? "Tap to place buildings \u2022 Drag to lay rails & sewers \u2022 Use Inspect/Pan to scroll" : "Click or drag to lay rails & sewers \u2022 Right-drag or WASD to pan \u2022 Wheel to zoom";
    }
    bindEvents() {
      document.getElementById("start-btn")?.addEventListener("click", () => {
        this.cb.onStart();
      });
      this.toolButtons = Array.from(document.querySelectorAll(".tool-btn[data-tool]"));
      for (const btn of this.toolButtons) {
        btn.addEventListener("click", () => {
          const tool = btn.dataset.tool;
          if (tool) this.cb.onSelectTool(tool);
        });
      }
      this.btnSewerView.addEventListener("click", () => this.cb.onToggleSewerView());
      document.getElementById("btn-pause")?.addEventListener("click", () => this.cb.onTogglePause());
      document.getElementById("btn-mute")?.addEventListener("click", () => {
        const muted = this.cb.onToggleMute();
        this.muteIco.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      });
      this.btnReforms.addEventListener("click", () => this.openReformsModal());
      document.getElementById("reforms-close")?.addEventListener("click", () => this.closeModals());
      document.getElementById("btn-goals")?.addEventListener("click", () => this.openGoalsModal());
      document.getElementById("goals-close")?.addEventListener("click", () => this.closeModals());
      document.getElementById("tutorial-skip-btn")?.addEventListener("click", () => {
        this.cb.onSkipTutorial();
        this.sync();
      });
      document.getElementById("inspector-close")?.addEventListener("click", () => {
        this.hideInspector();
      });
      document.getElementById("edu-continue")?.addEventListener("click", () => {
        this.closeEduModal();
      });
      this.endPrimary.addEventListener("click", () => {
        this.closeModals();
        this.cb.onRestart();
      });
      this.endSecondary.addEventListener("click", () => {
        this.closeModals();
        if (this.sim.screen === "victory") {
          this.cb.onContinueAfterVictory();
        } else {
          this.cb.onEmergencyAid();
        }
      });
    }
    populateGlossary() {
      this.glossaryList.innerHTML = GLOSSARY_TERMS.map(
        (g) => `<div class="glossary-item"><strong>${g.term}</strong>${g.def}</div>`
      ).join("");
    }
    setMutedIcon(muted) {
      this.muteIco.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
    }
    showInspector(title, html) {
      this.inspectorTitle.textContent = title;
      this.inspectorBody.innerHTML = html;
      this.inspectorCard.classList.remove("hidden");
    }
    hideInspector() {
      this.inspectorCard.classList.add("hidden");
    }
    queueEducationPopup(id) {
      if (!EDUCATION_POPUPS[id]) return;
      if (this.eduQueue.includes(id)) return;
      this.eduQueue.push(id);
      if (this.activeModal === "none") {
        this.showNextEduPopup();
      }
    }
    showNextEduPopup() {
      const id = this.eduQueue.shift();
      if (!id) return;
      const data = EDUCATION_POPUPS[id];
      if (!data) return;
      this.eduKicker.textContent = data.kicker;
      this.eduTitle.textContent = data.title;
      this.eduBody.textContent = data.body;
      this.eduTerm.textContent = data.term;
      this.eduDef.textContent = data.definition;
      this.eduHistory.textContent = data.history;
      this.activeModal = "edu";
      this.eduModal.classList.remove("hidden");
      this.cb.onModalStateChange(true);
    }
    closeEduModal() {
      this.eduModal.classList.add("hidden");
      this.activeModal = "none";
      if (this.eduQueue.length > 0) {
        this.showNextEduPopup();
      } else {
        this.cb.onModalStateChange(false);
      }
    }
    openReformsModal() {
      if (this.sim.screen !== "playing") return;
      this.renderReformsList();
      this.reformsModal.classList.remove("hidden");
      this.activeModal = "reforms";
      this.cb.onModalStateChange(true);
    }
    renderReformsList() {
      this.reformsList.innerHTML = "";
      for (const def of REFORMS) {
        const enacted = this.sim.enactedReforms.has(def.id);
        const canAfford = this.sim.funds >= def.cost;
        const card = document.createElement("div");
        card.className = `reform-card${enacted ? " enacted" : ""}`;
        card.innerHTML = `
        <div>
          <h3>${def.name}</h3>
          <p class="reform-desc">${def.description}</p>
          <div class="reform-effect">${def.effectSummary}</div>
          <p class="reform-note">${def.historicalNote}</p>
        </div>
        <div class="reform-action-row">
          <span class="mono" style="color: var(--brass-bright); font-size: 14px;">\xA3${def.cost}</span>
          ${enacted ? '<span class="enacted-stamp">ENACTED \u2713</span>' : `<button class="btn-primary" type="button" ${canAfford ? "" : 'disabled style="opacity:0.45;cursor:not-allowed;"'}>Enact Law</button>`}
        </div>
      `;
        if (!enacted) {
          const btn = card.querySelector("button");
          btn?.addEventListener("click", () => {
            this.cb.onEnactReform(def.id);
            this.renderReformsList();
            this.sync();
          });
        }
        this.reformsList.appendChild(card);
      }
    }
    openGoalsModal() {
      if (this.sim.screen !== "playing") return;
      const activeOutbreaks = this.sim.districts.filter((d) => d.status === "cholera").length;
      const items = [
        {
          label: `Industrial Output \u2265 ${GOALS.industrialOutput}`,
          val: `${this.sim.industrialOutput}/${GOALS.industrialOutput}`,
          done: this.sim.industrialOutput >= GOALS.industrialOutput
        },
        {
          label: `Living Standards \u2265 ${GOALS.livingStandards}%`,
          val: `${this.sim.livingStandards}%`,
          done: this.sim.livingStandards >= GOALS.livingStandards
        },
        {
          label: `Public Health \u2265 ${GOALS.publicHealth}%`,
          val: `${this.sim.publicHealth}%`,
          done: this.sim.publicHealth >= GOALS.publicHealth
        },
        {
          label: `Public Reforms \u2265 ${GOALS.reformsRequired}`,
          val: `${this.sim.enactedReforms.size}/${GOALS.reformsRequired}`,
          done: this.sim.enactedReforms.size >= GOALS.reformsRequired
        },
        {
          label: "Zero Cholera Outbreaks",
          val: activeOutbreaks === 0 ? "Clear" : `${activeOutbreaks} Active`,
          done: activeOutbreaks === 0
        }
      ];
      this.goalsChecklist.innerHTML = items.map(
        (it) => `<div class="goal-item${it.done ? " done" : ""}"><span>${it.done ? "\u2713 " : "\u25CB "}${it.label}</span><strong class="mono">${it.val}</strong></div>`
      ).join("");
      this.goalsModal.classList.remove("hidden");
      this.activeModal = "goals";
      this.cb.onModalStateChange(true);
    }
    showEndScreen(type) {
      this.closeModals();
      this.activeModal = "end";
      if (type === "victory") {
        this.endKicker.textContent = "TOWN CHRONICLE \u2014 VICTORY";
        this.endTitle.textContent = "A Thriving, Sunlit Rail Town!";
        this.endBody.textContent = "You proved that steam-powered industry and public well-being belong together. Your rail network fuels prosperity while sewers, clinics, clean air, and schools lifted living standards across the valley.";
        this.endSecondary.textContent = "Keep Building";
        this.endPrimary.textContent = "Play Again";
      } else {
        this.endKicker.textContent = "CIVIC CRISIS";
        this.endTitle.textContent = "Town Overwhelmed by Crisis";
        this.endBody.textContent = this.sim.publicHealth <= 0 ? "Unchecked cholera outbreaks overwhelmed the town\u2019s workforce and public health. Next time, connect Sewer Pipes to the River Outfalls early and build Clinics near crowded districts!" : "The town treasury ran dry with no active mills supplying income. Wire a Coal Mine to a Textile Mill via Rail Line early to build steady profits.";
        this.endSecondary.textContent = "Emergency Aid (+\xA3140)";
        this.endPrimary.textContent = "Restart Town";
      }
      this.endStats.innerHTML = `
      <div class="end-stat"><span>Industrial Output</span><strong>${this.sim.industrialOutput}</strong></div>
      <div class="end-stat"><span>Living Standards</span><strong>${this.sim.livingStandards}%</strong></div>
      <div class="end-stat"><span>Public Health</span><strong>${this.sim.publicHealth}%</strong></div>
      <div class="end-stat"><span>Reforms Enacted</span><strong>${this.sim.enactedReforms.size}/4</strong></div>
    `;
      this.endModal.classList.remove("hidden");
      this.cb.onModalStateChange(true);
    }
    closeModals() {
      this.reformsModal.classList.add("hidden");
      this.goalsModal.classList.add("hidden");
      this.eduModal.classList.add("hidden");
      this.endModal.classList.add("hidden");
      this.activeModal = "none";
      this.cb.onModalStateChange(false);
    }
    sync() {
      const isTitle = this.sim.screen === "title";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.hudRoot.classList.toggle("hidden", isTitle);
      if (isTitle) return;
      this.statFunds.textContent = `\xA3${this.sim.funds}`;
      this.statFunds.className = `stat-value mono ${this.sim.funds < 40 ? "warn" : "good"}`;
      this.statCoal.textContent = `${this.sim.coal}`;
      this.statOutput.textContent = `${this.sim.industrialOutput}/${GOALS.industrialOutput}`;
      this.statOutput.className = `stat-value mono ${this.sim.industrialOutput >= GOALS.industrialOutput ? "good" : ""}`;
      this.statLiving.textContent = `${this.sim.livingStandards}%`;
      this.statLiving.className = `stat-value mono ${this.sim.livingStandards >= GOALS.livingStandards ? "good" : this.sim.livingStandards < 45 ? "warn" : ""}`;
      this.statHealth.textContent = `${this.sim.publicHealth}%`;
      this.statHealth.className = `stat-value mono ${this.sim.publicHealth >= GOALS.publicHealth ? "good" : this.sim.publicHealth < 45 ? "bad" : "warn"}`;
      const air = Math.round(this.sim.airQuality);
      this.statAir.textContent = `${air}%`;
      this.statAir.className = `stat-value mono ${air >= 75 ? "good" : air < 45 ? "warn" : ""}`;
      for (const btn of this.toolButtons) {
        btn.classList.toggle("active", btn.dataset.tool === this.sim.activeTool);
      }
      this.btnSewerView.classList.toggle("active", this.sim.sewerOverlay);
      this.pauseIco.textContent = this.sim.paused ? "\u25B6" : "\u275A\u275A";
      this.reformBadge.textContent = `${this.sim.enactedReforms.size}/${REFORMS.length}`;
      const anyAffordableReform = REFORMS.some(
        (r) => !this.sim.enactedReforms.has(r.id) && this.sim.funds >= r.cost
      );
      this.btnReforms.classList.toggle("affordable", anyAffordableReform);
      const choleraDistricts = this.sim.districts.filter((d) => d.status === "cholera");
      if (choleraDistricts.length > 0) {
        const names = choleraDistricts.map((d) => d.name).join(" & ");
        this.alertText.textContent = `Cholera Outbreak in ${names}! Build a Clinic nearby and connect Sewer Pipes to cure workers.`;
        this.alertBanner.classList.remove("hidden");
      } else {
        this.alertBanner.classList.add("hidden");
      }
      if (!this.sim.tutorialComplete && this.sim.tutorialStep < TUTORIAL_STEPS.length) {
        const step = TUTORIAL_STEPS[this.sim.tutorialStep];
        this.tutorialStepTag.textContent = step.tag;
        this.tutorialTitle.textContent = step.title;
        this.tutorialBody.textContent = step.body;
        this.tutorialBanner.classList.remove("hidden");
      } else {
        this.tutorialBanner.classList.add("hidden");
      }
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
      submitter._renderOptions.wrapFrame = !hwRepeat;
      if (hwRepeat) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  async function bootstrap() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const sim = new TownSimulation();
    const audio = new GameAudio();
    void audio.preload();
    const scene = new TownScene();
    let ui;
    let userPaused = false;
    let modalOpen = false;
    const syncPauseState = () => {
      sim.paused = userPaused || modalOpen;
      ui.sync();
    };
    const inspectTile = (x, y) => {
      const tile = sim.getTile(x, y);
      if (!tile) return;
      const district = sim.getDistrictAt(x, y);
      if (district) {
        const statusBadge = district.status === "cholera" ? '<span style="color:#ff7b7b;font-weight:700;">CHOLERA OUTBREAK</span>' : district.status === "warning" ? '<span style="color:#f5bf5b;font-weight:700;">At Risk (Low Hygiene)</span>' : '<span style="color:#7ae09b;font-weight:700;">Healthy</span>';
        ui.showInspector(
          district.name,
          `Status: ${statusBadge}<br>
         Hygiene: <strong class="mono">${Math.round(district.hygiene)}%</strong><br>
         Sewer Drainage: <strong>${district.sewerConnected ? "Connected \u2713" : "Not Connected"}</strong><br>
         Nearby Clinics: <strong class="mono">${district.clinicCount}</strong><br>
         Rail Link: <strong>${district.railConnected ? "Connected (+12% Output)" : "None"}</strong>`
        );
        return;
      }
      if (tile.building === "coal_mine") {
        ui.showInspector(
          "Steam Coal Mine",
          `Rail Connection: <strong>${tile.mineConnected ? "Delivering Coal \u2713" : "Needs Rail to Mill"}</strong><br>
         Produces 3 Coal/tick when linked by rail.`
        );
      } else if (tile.building === "textile_mill") {
        ui.showInspector(
          "Victorian Textile Mill",
          `Power Status: <strong>${tile.millActive ? "Running on Steam Coal \u2713" : "Waiting for Rail Link to Coal Mine"}</strong><br>
         Turns Coal into Industrial Output &amp; Profits (\xA3).`
        );
      } else if (tile.building === "clinic") {
        ui.showInspector(
          "Public Health Clinic",
          `Treats nearby districts within 2 tiles.<br>Rapidly cures Cholera outbreaks and raises Hygiene.`
        );
      } else if (tile.building === "outfall") {
        ui.showInspector(
          "River Drainage Outfall",
          `Connect underground <strong>Sewer Pipes</strong> from Town Districts to this outfall to drain wastewater cleanly.`
        );
      } else if (tile.terrain === "coal_deposit") {
        ui.showInspector(
          "Coal Seam Deposit",
          `Rich underground anthracite coal. Place a <strong>Coal Mine (\xA360)</strong> here.`
        );
      } else {
        ui.hideInspector();
      }
    };
    const handleSimEvents = (events) => {
      for (const ev of events) {
        if (ev.type === "edu_popup" && ev.popupId) {
          ui.queueEducationPopup(ev.popupId);
        } else if (ev.type === "victory") {
          ui.showEndScreen("victory");
        } else if (ev.type === "gameover") {
          ui.showEndScreen("gameover");
        }
      }
      ui.sync();
    };
    scene.configure(sim, audio, {
      onSimChanged: () => ui.sync(),
      onTileInspect: inspectTile,
      onSimEvents: handleSimEvents
    });
    ui = new GameUI(sim, {
      onStart: () => {
        audio.unlockAndStartBgm();
        audio.play("click", 0.7);
        sim.reset("playing");
        userPaused = false;
        modalOpen = false;
        scene.syncVisualsFromSim();
        ui.sync();
      },
      onSelectTool: (tool) => {
        audio.unlockAndStartBgm();
        audio.play("click", 0.55);
        sim.activeTool = tool;
        sim.sewerOverlay = tool === "sewer";
        scene.syncVisualsFromSim();
        ui.sync();
      },
      onToggleSewerView: () => {
        audio.play("click", 0.55);
        sim.sewerOverlay = !sim.sewerOverlay;
        scene.syncVisualsFromSim();
        ui.sync();
      },
      onTogglePause: () => {
        audio.play("click", 0.55);
        userPaused = !userPaused;
        syncPauseState();
      },
      onToggleMute: () => {
        return audio.toggleMute();
      },
      onEnactReform: (id) => {
        if (sim.enactReform(id)) {
          const events = sim.drainEvents();
          scene.handleSimEvents(events);
          handleSimEvents(events);
        }
      },
      onSkipTutorial: () => {
        audio.play("click", 0.5);
        sim.skipTutorial();
        ui.sync();
      },
      onModalStateChange: (open) => {
        modalOpen = open;
        syncPauseState();
      },
      onRestart: () => {
        audio.play("click", 0.7);
        sim.reset("playing");
        userPaused = false;
        modalOpen = false;
        scene.syncVisualsFromSim();
        ui.hideInspector();
        ui.sync();
      },
      onContinueAfterVictory: () => {
        sim.victoryAcknowledged = true;
        sim.screen = "playing";
        modalOpen = false;
        syncPauseState();
      },
      onEmergencyAid: () => {
        sim.grantEmergencyAid();
        modalOpen = false;
        scene.syncVisualsFromSim();
        syncPauseState();
      }
    });
    ui.setMutedIcon(audio.isMuted());
    window.addEventListener("keydown", (e) => {
      if (sim.screen !== "playing") return;
      if (e.key === "u" || e.key === "U") {
        sim.sewerOverlay = !sim.sewerOverlay;
        scene.syncVisualsFromSim();
        ui.sync();
      } else if (e.key === "1") {
        sim.activeTool = "coal_mine";
        ui.sync();
      } else if (e.key === "2") {
        sim.activeTool = "textile_mill";
        ui.sync();
      } else if (e.key === "3") {
        sim.activeTool = "rail";
        ui.sync();
      } else if (e.key === "4") {
        sim.activeTool = "sewer";
        sim.sewerOverlay = true;
        scene.syncVisualsFromSim();
        ui.sync();
      } else if (e.key === "5") {
        sim.activeTool = "clinic";
        ui.sync();
      } else if (e.key === "Escape") {
        ui.closeModals();
        ui.hideInspector();
      }
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#1b242c",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      },
      scene: [scene]
    });
    game.canvas?.addEventListener("webglcontextlost", (ev) => {
      ev.preventDefault();
    });
    window.game = {
      get state() {
        return sim.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.1));
        const dt = seconds / steps;
        const prevPaused = sim.paused;
        sim.paused = false;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        sim.paused = prevPaused;
        const events = sim.drainEvents();
        scene.handleSimEvents(events);
        handleSimEvents(events);
        scene.syncVisualsFromSim();
        ui.sync();
      },
      pause() {
        userPaused = true;
        syncPauseState();
      },
      resume() {
        userPaused = false;
        modalOpen = false;
        syncPauseState();
      },
      start() {
        sim.reset("playing");
        userPaused = false;
        modalOpen = false;
        scene.syncVisualsFromSim();
        ui.sync();
      },
      setTool(tool) {
        sim.activeTool = tool;
        if (tool === "sewer") sim.sewerOverlay = true;
        scene.syncVisualsFromSim();
        ui.sync();
      },
      placeAt(x, y, tool) {
        const ok = sim.place(x, y, tool ?? sim.activeTool);
        if (ok) {
          scene.syncVisualsFromSim();
          const events = sim.drainEvents();
          scene.handleSimEvents(events);
          handleSimEvents(events);
          ui.sync();
        }
        return ok;
      },
      enactReform(id) {
        const ok = sim.enactReform(id);
        if (ok) {
          const events = sim.drainEvents();
          scene.handleSimEvents(events);
          handleSimEvents(events);
          scene.syncVisualsFromSim();
          ui.sync();
        }
        return ok;
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUV2eEk1RS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9Ub3duU2NlbmUudHMiLCAiLi4vc3JjL2RhdGEudHMiLCAiLi4vc3JjL3NpbXVsYXRpb24udHMiLCAiLi4vc3JjL3VpLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEdhbWVBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgVG93blNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvVG93blNjZW5lJztcbmltcG9ydCB7IFRvd25TaW11bGF0aW9uIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB0eXBlIHsgUmVmb3JtSWQsIFNpbUV2ZW50LCBUb29sSWQgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IEdhbWVVSSB9IGZyb20gJy4vdWknO1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyBhbnkpPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKHRoaXM6IGFueSwgY3R4OiBhbnksIGdvOiBhbnksIGVsOiBhbnkpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBpZ25vcmUgZm9udCB3YWl0IGVycm9yc1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IHNpbSA9IG5ldyBUb3duU2ltdWxhdGlvbigpO1xuICBjb25zdCBhdWRpbyA9IG5ldyBHYW1lQXVkaW8oKTtcbiAgdm9pZCBhdWRpby5wcmVsb2FkKCk7XG5cbiAgY29uc3Qgc2NlbmUgPSBuZXcgVG93blNjZW5lKCk7XG5cbiAgbGV0IHVpITogR2FtZVVJO1xuICBsZXQgdXNlclBhdXNlZCA9IGZhbHNlO1xuICBsZXQgbW9kYWxPcGVuID0gZmFsc2U7XG5cbiAgY29uc3Qgc3luY1BhdXNlU3RhdGUgPSAoKTogdm9pZCA9PiB7XG4gICAgc2ltLnBhdXNlZCA9IHVzZXJQYXVzZWQgfHwgbW9kYWxPcGVuO1xuICAgIHVpLnN5bmMoKTtcbiAgfTtcblxuICBjb25zdCBpbnNwZWN0VGlsZSA9ICh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgIGNvbnN0IHRpbGUgPSBzaW0uZ2V0VGlsZSh4LCB5KTtcbiAgICBpZiAoIXRpbGUpIHJldHVybjtcblxuICAgIGNvbnN0IGRpc3RyaWN0ID0gc2ltLmdldERpc3RyaWN0QXQoeCwgeSk7XG4gICAgaWYgKGRpc3RyaWN0KSB7XG4gICAgICBjb25zdCBzdGF0dXNCYWRnZSA9XG4gICAgICAgIGRpc3RyaWN0LnN0YXR1cyA9PT0gJ2Nob2xlcmEnXG4gICAgICAgICAgPyAnPHNwYW4gc3R5bGU9XCJjb2xvcjojZmY3YjdiO2ZvbnQtd2VpZ2h0OjcwMDtcIj5DSE9MRVJBIE9VVEJSRUFLPC9zcGFuPidcbiAgICAgICAgICA6IGRpc3RyaWN0LnN0YXR1cyA9PT0gJ3dhcm5pbmcnXG4gICAgICAgICAgICA/ICc8c3BhbiBzdHlsZT1cImNvbG9yOiNmNWJmNWI7Zm9udC13ZWlnaHQ6NzAwO1wiPkF0IFJpc2sgKExvdyBIeWdpZW5lKTwvc3Bhbj4nXG4gICAgICAgICAgICA6ICc8c3BhbiBzdHlsZT1cImNvbG9yOiM3YWUwOWI7Zm9udC13ZWlnaHQ6NzAwO1wiPkhlYWx0aHk8L3NwYW4+JztcbiAgICAgIHVpLnNob3dJbnNwZWN0b3IoXG4gICAgICAgIGRpc3RyaWN0Lm5hbWUsXG4gICAgICAgIGBTdGF0dXM6ICR7c3RhdHVzQmFkZ2V9PGJyPlxuICAgICAgICAgSHlnaWVuZTogPHN0cm9uZyBjbGFzcz1cIm1vbm9cIj4ke01hdGgucm91bmQoZGlzdHJpY3QuaHlnaWVuZSl9JTwvc3Ryb25nPjxicj5cbiAgICAgICAgIFNld2VyIERyYWluYWdlOiA8c3Ryb25nPiR7ZGlzdHJpY3Quc2V3ZXJDb25uZWN0ZWQgPyAnQ29ubmVjdGVkIFx1MjcxMycgOiAnTm90IENvbm5lY3RlZCd9PC9zdHJvbmc+PGJyPlxuICAgICAgICAgTmVhcmJ5IENsaW5pY3M6IDxzdHJvbmcgY2xhc3M9XCJtb25vXCI+JHtkaXN0cmljdC5jbGluaWNDb3VudH08L3N0cm9uZz48YnI+XG4gICAgICAgICBSYWlsIExpbms6IDxzdHJvbmc+JHtkaXN0cmljdC5yYWlsQ29ubmVjdGVkID8gJ0Nvbm5lY3RlZCAoKzEyJSBPdXRwdXQpJyA6ICdOb25lJ308L3N0cm9uZz5gLFxuICAgICAgKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGlsZS5idWlsZGluZyA9PT0gJ2NvYWxfbWluZScpIHtcbiAgICAgIHVpLnNob3dJbnNwZWN0b3IoXG4gICAgICAgICdTdGVhbSBDb2FsIE1pbmUnLFxuICAgICAgICBgUmFpbCBDb25uZWN0aW9uOiA8c3Ryb25nPiR7dGlsZS5taW5lQ29ubmVjdGVkID8gJ0RlbGl2ZXJpbmcgQ29hbCBcdTI3MTMnIDogJ05lZWRzIFJhaWwgdG8gTWlsbCd9PC9zdHJvbmc+PGJyPlxuICAgICAgICAgUHJvZHVjZXMgMyBDb2FsL3RpY2sgd2hlbiBsaW5rZWQgYnkgcmFpbC5gLFxuICAgICAgKTtcbiAgICB9IGVsc2UgaWYgKHRpbGUuYnVpbGRpbmcgPT09ICd0ZXh0aWxlX21pbGwnKSB7XG4gICAgICB1aS5zaG93SW5zcGVjdG9yKFxuICAgICAgICAnVmljdG9yaWFuIFRleHRpbGUgTWlsbCcsXG4gICAgICAgIGBQb3dlciBTdGF0dXM6IDxzdHJvbmc+JHt0aWxlLm1pbGxBY3RpdmUgPyAnUnVubmluZyBvbiBTdGVhbSBDb2FsIFx1MjcxMycgOiAnV2FpdGluZyBmb3IgUmFpbCBMaW5rIHRvIENvYWwgTWluZSd9PC9zdHJvbmc+PGJyPlxuICAgICAgICAgVHVybnMgQ29hbCBpbnRvIEluZHVzdHJpYWwgT3V0cHV0ICZhbXA7IFByb2ZpdHMgKFx1MDBBMykuYCxcbiAgICAgICk7XG4gICAgfSBlbHNlIGlmICh0aWxlLmJ1aWxkaW5nID09PSAnY2xpbmljJykge1xuICAgICAgdWkuc2hvd0luc3BlY3RvcihcbiAgICAgICAgJ1B1YmxpYyBIZWFsdGggQ2xpbmljJyxcbiAgICAgICAgYFRyZWF0cyBuZWFyYnkgZGlzdHJpY3RzIHdpdGhpbiAyIHRpbGVzLjxicj5SYXBpZGx5IGN1cmVzIENob2xlcmEgb3V0YnJlYWtzIGFuZCByYWlzZXMgSHlnaWVuZS5gLFxuICAgICAgKTtcbiAgICB9IGVsc2UgaWYgKHRpbGUuYnVpbGRpbmcgPT09ICdvdXRmYWxsJykge1xuICAgICAgdWkuc2hvd0luc3BlY3RvcihcbiAgICAgICAgJ1JpdmVyIERyYWluYWdlIE91dGZhbGwnLFxuICAgICAgICBgQ29ubmVjdCB1bmRlcmdyb3VuZCA8c3Ryb25nPlNld2VyIFBpcGVzPC9zdHJvbmc+IGZyb20gVG93biBEaXN0cmljdHMgdG8gdGhpcyBvdXRmYWxsIHRvIGRyYWluIHdhc3Rld2F0ZXIgY2xlYW5seS5gLFxuICAgICAgKTtcbiAgICB9IGVsc2UgaWYgKHRpbGUudGVycmFpbiA9PT0gJ2NvYWxfZGVwb3NpdCcpIHtcbiAgICAgIHVpLnNob3dJbnNwZWN0b3IoXG4gICAgICAgICdDb2FsIFNlYW0gRGVwb3NpdCcsXG4gICAgICAgIGBSaWNoIHVuZGVyZ3JvdW5kIGFudGhyYWNpdGUgY29hbC4gUGxhY2UgYSA8c3Ryb25nPkNvYWwgTWluZSAoXHUwMEEzNjApPC9zdHJvbmc+IGhlcmUuYCxcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHVpLmhpZGVJbnNwZWN0b3IoKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgaGFuZGxlU2ltRXZlbnRzID0gKGV2ZW50czogU2ltRXZlbnRbXSk6IHZvaWQgPT4ge1xuICAgIGZvciAoY29uc3QgZXYgb2YgZXZlbnRzKSB7XG4gICAgICBpZiAoZXYudHlwZSA9PT0gJ2VkdV9wb3B1cCcgJiYgZXYucG9wdXBJZCkge1xuICAgICAgICB1aS5xdWV1ZUVkdWNhdGlvblBvcHVwKGV2LnBvcHVwSWQpO1xuICAgICAgfSBlbHNlIGlmIChldi50eXBlID09PSAndmljdG9yeScpIHtcbiAgICAgICAgdWkuc2hvd0VuZFNjcmVlbigndmljdG9yeScpO1xuICAgICAgfSBlbHNlIGlmIChldi50eXBlID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgIHVpLnNob3dFbmRTY3JlZW4oJ2dhbWVvdmVyJyk7XG4gICAgICB9XG4gICAgfVxuICAgIHVpLnN5bmMoKTtcbiAgfTtcblxuICBzY2VuZS5jb25maWd1cmUoc2ltLCBhdWRpbywge1xuICAgIG9uU2ltQ2hhbmdlZDogKCkgPT4gdWkuc3luYygpLFxuICAgIG9uVGlsZUluc3BlY3Q6IGluc3BlY3RUaWxlLFxuICAgIG9uU2ltRXZlbnRzOiBoYW5kbGVTaW1FdmVudHMsXG4gIH0pO1xuXG4gIHVpID0gbmV3IEdhbWVVSShzaW0sIHtcbiAgICBvblN0YXJ0OiAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgYXVkaW8ucGxheSgnY2xpY2snLCAwLjcpO1xuICAgICAgc2ltLnJlc2V0KCdwbGF5aW5nJyk7XG4gICAgICB1c2VyUGF1c2VkID0gZmFsc2U7XG4gICAgICBtb2RhbE9wZW4gPSBmYWxzZTtcbiAgICAgIHNjZW5lLnN5bmNWaXN1YWxzRnJvbVNpbSgpO1xuICAgICAgdWkuc3luYygpO1xuICAgIH0sXG4gICAgb25TZWxlY3RUb29sOiAodG9vbDogVG9vbElkKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgYXVkaW8ucGxheSgnY2xpY2snLCAwLjU1KTtcbiAgICAgIHNpbS5hY3RpdmVUb29sID0gdG9vbDtcbiAgICAgIHNpbS5zZXdlck92ZXJsYXkgPSB0b29sID09PSAnc2V3ZXInO1xuICAgICAgc2NlbmUuc3luY1Zpc3VhbHNGcm9tU2ltKCk7XG4gICAgICB1aS5zeW5jKCk7XG4gICAgfSxcbiAgICBvblRvZ2dsZVNld2VyVmlldzogKCkgPT4ge1xuICAgICAgYXVkaW8ucGxheSgnY2xpY2snLCAwLjU1KTtcbiAgICAgIHNpbS5zZXdlck92ZXJsYXkgPSAhc2ltLnNld2VyT3ZlcmxheTtcbiAgICAgIHNjZW5lLnN5bmNWaXN1YWxzRnJvbVNpbSgpO1xuICAgICAgdWkuc3luYygpO1xuICAgIH0sXG4gICAgb25Ub2dnbGVQYXVzZTogKCkgPT4ge1xuICAgICAgYXVkaW8ucGxheSgnY2xpY2snLCAwLjU1KTtcbiAgICAgIHVzZXJQYXVzZWQgPSAhdXNlclBhdXNlZDtcbiAgICAgIHN5bmNQYXVzZVN0YXRlKCk7XG4gICAgfSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgIHJldHVybiBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgfSxcbiAgICBvbkVuYWN0UmVmb3JtOiAoaWQ6IFJlZm9ybUlkKSA9PiB7XG4gICAgICBpZiAoc2ltLmVuYWN0UmVmb3JtKGlkKSkge1xuICAgICAgICBjb25zdCBldmVudHMgPSBzaW0uZHJhaW5FdmVudHMoKTtcbiAgICAgICAgc2NlbmUuaGFuZGxlU2ltRXZlbnRzKGV2ZW50cyk7XG4gICAgICAgIGhhbmRsZVNpbUV2ZW50cyhldmVudHMpO1xuICAgICAgfVxuICAgIH0sXG4gICAgb25Ta2lwVHV0b3JpYWw6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXkoJ2NsaWNrJywgMC41KTtcbiAgICAgIHNpbS5za2lwVHV0b3JpYWwoKTtcbiAgICAgIHVpLnN5bmMoKTtcbiAgICB9LFxuICAgIG9uTW9kYWxTdGF0ZUNoYW5nZTogKG9wZW46IGJvb2xlYW4pID0+IHtcbiAgICAgIG1vZGFsT3BlbiA9IG9wZW47XG4gICAgICBzeW5jUGF1c2VTdGF0ZSgpO1xuICAgIH0sXG4gICAgb25SZXN0YXJ0OiAoKSA9PiB7XG4gICAgICBhdWRpby5wbGF5KCdjbGljaycsIDAuNyk7XG4gICAgICBzaW0ucmVzZXQoJ3BsYXlpbmcnKTtcbiAgICAgIHVzZXJQYXVzZWQgPSBmYWxzZTtcbiAgICAgIG1vZGFsT3BlbiA9IGZhbHNlO1xuICAgICAgc2NlbmUuc3luY1Zpc3VhbHNGcm9tU2ltKCk7XG4gICAgICB1aS5oaWRlSW5zcGVjdG9yKCk7XG4gICAgICB1aS5zeW5jKCk7XG4gICAgfSxcbiAgICBvbkNvbnRpbnVlQWZ0ZXJWaWN0b3J5OiAoKSA9PiB7XG4gICAgICBzaW0udmljdG9yeUFja25vd2xlZGdlZCA9IHRydWU7XG4gICAgICBzaW0uc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgbW9kYWxPcGVuID0gZmFsc2U7XG4gICAgICBzeW5jUGF1c2VTdGF0ZSgpO1xuICAgIH0sXG4gICAgb25FbWVyZ2VuY3lBaWQ6ICgpID0+IHtcbiAgICAgIHNpbS5ncmFudEVtZXJnZW5jeUFpZCgpO1xuICAgICAgbW9kYWxPcGVuID0gZmFsc2U7XG4gICAgICBzY2VuZS5zeW5jVmlzdWFsc0Zyb21TaW0oKTtcbiAgICAgIHN5bmNQYXVzZVN0YXRlKCk7XG4gICAgfSxcbiAgfSk7XG5cbiAgdWkuc2V0TXV0ZWRJY29uKGF1ZGlvLmlzTXV0ZWQoKSk7XG5cbiAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICBpZiAoc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKGUua2V5ID09PSAndScgfHwgZS5rZXkgPT09ICdVJykge1xuICAgICAgc2ltLnNld2VyT3ZlcmxheSA9ICFzaW0uc2V3ZXJPdmVybGF5O1xuICAgICAgc2NlbmUuc3luY1Zpc3VhbHNGcm9tU2ltKCk7XG4gICAgICB1aS5zeW5jKCk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJzEnKSB7XG4gICAgICBzaW0uYWN0aXZlVG9vbCA9ICdjb2FsX21pbmUnO1xuICAgICAgdWkuc3luYygpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICcyJykge1xuICAgICAgc2ltLmFjdGl2ZVRvb2wgPSAndGV4dGlsZV9taWxsJztcbiAgICAgIHVpLnN5bmMoKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMycpIHtcbiAgICAgIHNpbS5hY3RpdmVUb29sID0gJ3JhaWwnO1xuICAgICAgdWkuc3luYygpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICc0Jykge1xuICAgICAgc2ltLmFjdGl2ZVRvb2wgPSAnc2V3ZXInO1xuICAgICAgc2ltLnNld2VyT3ZlcmxheSA9IHRydWU7XG4gICAgICBzY2VuZS5zeW5jVmlzdWFsc0Zyb21TaW0oKTtcbiAgICAgIHVpLnN5bmMoKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnNScpIHtcbiAgICAgIHNpbS5hY3RpdmVUb29sID0gJ2NsaW5pYyc7XG4gICAgICB1aS5zeW5jKCk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgIHVpLmNsb3NlTW9kYWxzKCk7XG4gICAgICB1aS5oaWRlSW5zcGVjdG9yKCk7XG4gICAgfVxuICB9KTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLXJvb3QnLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMWIyNDJjJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIGNhbGxiYWNrczoge1xuICAgICAgcG9zdEJvb3Q6IGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdCxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXYpID0+IHtcbiAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICB9KTtcblxuICAvLyBEZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgJiBpbnNwZWN0aW9uXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBzaW0uZ2V0U25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAwLjEpKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgY29uc3QgcHJldlBhdXNlZCA9IHNpbS5wYXVzZWQ7XG4gICAgICBzaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2ltLnN0ZXAoZHQpO1xuICAgICAgfVxuICAgICAgc2ltLnBhdXNlZCA9IHByZXZQYXVzZWQ7XG4gICAgICBjb25zdCBldmVudHMgPSBzaW0uZHJhaW5FdmVudHMoKTtcbiAgICAgIHNjZW5lLmhhbmRsZVNpbUV2ZW50cyhldmVudHMpO1xuICAgICAgaGFuZGxlU2ltRXZlbnRzKGV2ZW50cyk7XG4gICAgICBzY2VuZS5zeW5jVmlzdWFsc0Zyb21TaW0oKTtcbiAgICAgIHVpLnN5bmMoKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgdXNlclBhdXNlZCA9IHRydWU7XG4gICAgICBzeW5jUGF1c2VTdGF0ZSgpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgdXNlclBhdXNlZCA9IGZhbHNlO1xuICAgICAgbW9kYWxPcGVuID0gZmFsc2U7XG4gICAgICBzeW5jUGF1c2VTdGF0ZSgpO1xuICAgIH0sXG4gICAgc3RhcnQoKSB7XG4gICAgICBzaW0ucmVzZXQoJ3BsYXlpbmcnKTtcbiAgICAgIHVzZXJQYXVzZWQgPSBmYWxzZTtcbiAgICAgIG1vZGFsT3BlbiA9IGZhbHNlO1xuICAgICAgc2NlbmUuc3luY1Zpc3VhbHNGcm9tU2ltKCk7XG4gICAgICB1aS5zeW5jKCk7XG4gICAgfSxcbiAgICBzZXRUb29sKHRvb2w6IFRvb2xJZCkge1xuICAgICAgc2ltLmFjdGl2ZVRvb2wgPSB0b29sO1xuICAgICAgaWYgKHRvb2wgPT09ICdzZXdlcicpIHNpbS5zZXdlck92ZXJsYXkgPSB0cnVlO1xuICAgICAgc2NlbmUuc3luY1Zpc3VhbHNGcm9tU2ltKCk7XG4gICAgICB1aS5zeW5jKCk7XG4gICAgfSxcbiAgICBwbGFjZUF0KHg6IG51bWJlciwgeTogbnVtYmVyLCB0b29sPzogVG9vbElkKSB7XG4gICAgICBjb25zdCBvayA9IHNpbS5wbGFjZSh4LCB5LCB0b29sID8/IHNpbS5hY3RpdmVUb29sKTtcbiAgICAgIGlmIChvaykge1xuICAgICAgICBzY2VuZS5zeW5jVmlzdWFsc0Zyb21TaW0oKTtcbiAgICAgICAgY29uc3QgZXZlbnRzID0gc2ltLmRyYWluRXZlbnRzKCk7XG4gICAgICAgIHNjZW5lLmhhbmRsZVNpbUV2ZW50cyhldmVudHMpO1xuICAgICAgICBoYW5kbGVTaW1FdmVudHMoZXZlbnRzKTtcbiAgICAgICAgdWkuc3luYygpO1xuICAgICAgfVxuICAgICAgcmV0dXJuIG9rO1xuICAgIH0sXG4gICAgZW5hY3RSZWZvcm0oaWQ6IFJlZm9ybUlkKSB7XG4gICAgICBjb25zdCBvayA9IHNpbS5lbmFjdFJlZm9ybShpZCk7XG4gICAgICBpZiAob2spIHtcbiAgICAgICAgY29uc3QgZXZlbnRzID0gc2ltLmRyYWluRXZlbnRzKCk7XG4gICAgICAgIHNjZW5lLmhhbmRsZVNpbUV2ZW50cyhldmVudHMpO1xuICAgICAgICBoYW5kbGVTaW1FdmVudHMoZXZlbnRzKTtcbiAgICAgICAgc2NlbmUuc3luY1Zpc3VhbHNGcm9tU2ltKCk7XG4gICAgICAgIHVpLnN5bmMoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybiBvaztcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAncmFpbCdcbiAgfCAncGlwZSdcbiAgfCAnYnVpbGQnXG4gIHwgJ2NvaW4nXG4gIHwgJ3N0ZWFtJ1xuICB8ICdhbGFybSdcbiAgfCAncmVmb3JtJ1xuICB8ICdjbGljayc7XG5cbmV4cG9ydCBjbGFzcyBHYW1lQXVkaW8ge1xuICBwcml2YXRlIG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjMsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2lyb25fc3RlYW1fcmVmb3JtX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNTUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMubWFuYWdlci5sb2FkKHtcbiAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9pbmR1c3RyaWFsLm1wMycsXG4gICAgICAgIHJhaWw6ICdhc3NldHMvYXVkaW8vc2Z4X3JhaWwud2F2JyxcbiAgICAgICAgcGlwZTogJ2Fzc2V0cy9hdWRpby9zZnhfcGlwZS53YXYnLFxuICAgICAgICBidWlsZDogJ2Fzc2V0cy9hdWRpby9zZnhfYnVpbGQud2F2JyxcbiAgICAgICAgY29pbjogJ2Fzc2V0cy9hdWRpby9zZnhfY29pbi53YXYnLFxuICAgICAgICBzdGVhbTogJ2Fzc2V0cy9hdWRpby9zZnhfc3RlYW0ud2F2JyxcbiAgICAgICAgYWxhcm06ICdhc3NldHMvYXVkaW8vc2Z4X2FsYXJtLndhdicsXG4gICAgICAgIHJlZm9ybTogJ2Fzc2V0cy9hdWRpby9zZnhfcmVmb3JtLndhdicsXG4gICAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICAgICAgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBOb24tZmF0YWwgaW4gaGVhZGxlc3Mgb3IgbXV0ZWQgZW52aXJvbm1lbnRzXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zLCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheShrZXk6IFNmeEtleSwgdm9sdW1lID0gMC43KTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoa2V5LCB7XG4gICAgICB2b2x1bWUsXG4gICAgICBqaXR0ZXI6IGtleSA9PT0gJ3JhaWwnIHx8IGtleSA9PT0gJ3BpcGUnID8gMC4wOCA6IDAuMDMsXG4gICAgICBtaW5HYXBNczoga2V5ID09PSAnY29pbicgPyAyODAgOiA1NSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIuZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHtcbiAgQ09TVFMsXG4gIEdSSURfQ09MUyxcbiAgR1JJRF9ST1dTLFxuICBUSUxFX1NJWkUsXG4gIFRVVE9SSUFMX1NURVBTLFxuICBpc1dhdGVyVGlsZSxcbn0gZnJvbSAnLi4vZGF0YSc7XG5pbXBvcnQgdHlwZSB7IEdhbWVBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB0eXBlIHsgVG93blNpbXVsYXRpb24gfSBmcm9tICcuLi9zaW11bGF0aW9uJztcbmltcG9ydCB0eXBlIHsgU2ltRXZlbnQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBUcmFpbkFnZW50IHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHBhdGhJbmRleDogbnVtYmVyO1xuICBwcm9ncmVzczogbnVtYmVyO1xuICBkaXI6IDEgfCAtMTtcbiAgcHVmZlRpbWVyOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBGbG9hdGluZ1BhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBTY2VuZUNhbGxiYWNrcyB7XG4gIG9uU2ltQ2hhbmdlZDogKCkgPT4gdm9pZDtcbiAgb25UaWxlSW5zcGVjdDogKHg6IG51bWJlciwgeTogbnVtYmVyKSA9PiB2b2lkO1xuICBvblNpbUV2ZW50czogKGV2ZW50czogU2ltRXZlbnRbXSkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIFRvd25TY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc2ltITogVG93blNpbXVsYXRpb247XG4gIHByaXZhdGUgYXVkaW8hOiBHYW1lQXVkaW87XG4gIHByaXZhdGUgY2IhOiBTY2VuZUNhbGxiYWNrcztcblxuICBwcml2YXRlIHdvcmxkV2lkdGggPSBHUklEX0NPTFMgKiBUSUxFX1NJWkU7XG4gIHByaXZhdGUgd29ybGRIZWlnaHQgPSBHUklEX1JPV1MgKiBUSUxFX1NJWkU7XG5cbiAgcHJpdmF0ZSBtZWFkb3dUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgd2F0ZXJUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgZ3JpZEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHJhaWxHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzZXdlckdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG92ZXJsYXlHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwYXJ0aWNsZUdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGF0bW9zcGhlcmVSZWN0ITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcblxuICBwcml2YXRlIGJ1aWxkaW5nU3ByaXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U+KCk7XG4gIHByaXZhdGUgc2Nob29sU3ByaXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U+KCk7XG4gIHByaXZhdGUgZGlzdHJpY3RMYWJlbHMgPSBuZXcgTWFwPHN0cmluZywgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ+KCk7XG4gIHByaXZhdGUgdHJhaW5zOiBUcmFpbkFnZW50W10gPSBbXTtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IEZsb2F0aW5nUGFydGljbGVbXSA9IFtdO1xuXG4gIHByaXZhdGUgaG92ZXJUaWxlOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBpc0RyYWdnaW5nQnVpbGQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBpc0RyYWdnaW5nUGFuID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdERyYWdUaWxlOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwYW5TdGFydFggPSAwO1xuICBwcml2YXRlIHBhblN0YXJ0WSA9IDA7XG4gIHByaXZhdGUgY2FtU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBjYW1TdGFydFkgPSAwO1xuXG4gIHByaXZhdGUgY3Vyc29ycz86IFBoYXNlci5UeXBlcy5JbnB1dC5LZXlib2FyZC5DdXJzb3JLZXlzO1xuICBwcml2YXRlIHdhc2Q/OiB7IFc6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7IEE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7IFM6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7IEQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXkgfTtcblxuICBwcml2YXRlIGFuaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSBzbW9rZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnVG93blNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjb25maWd1cmUoc2ltOiBUb3duU2ltdWxhdGlvbiwgYXVkaW86IEdhbWVBdWRpbywgY2I6IFNjZW5lQ2FsbGJhY2tzKTogdm9pZCB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMuY2IgPSBjYjtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgndGVycmFpbl9tZWFkb3cnLCAnYXNzZXRzL2JhY2tncm91bmRzL3RlcnJhaW5fbWVhZG93LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndGVycmFpbl93YXRlcicsICdhc3NldHMvYmFja2dyb3VuZHMvdGVycmFpbl93YXRlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NvYWxfZGVwb3NpdCcsICdhc3NldHMvc3ByaXRlcy9jb2FsX2RlcG9zaXQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjb2FsX21pbmUnLCAnYXNzZXRzL3Nwcml0ZXMvY29hbF9taW5lLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndGV4dGlsZV9taWxsJywgJ2Fzc2V0cy9zcHJpdGVzL3RleHRpbGVfbWlsbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Rvd25fZGlzdHJpY3QnLCAnYXNzZXRzL3Nwcml0ZXMvdG93bl9kaXN0cmljdC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NsaW5pYycsICdhc3NldHMvc3ByaXRlcy9jbGluaWMucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdvdXRmYWxsJywgJ2Fzc2V0cy9zcHJpdGVzL291dGZhbGwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzY2hvb2xob3VzZScsICdhc3NldHMvc3ByaXRlcy9zY2hvb2xob3VzZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xvY29tb3RpdmUnLCAnYXNzZXRzL3Nwcml0ZXMvbG9jb21vdGl2ZS5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgbG9jYWwgZGlzcGxheSBtYXBzIGNsZWFubHkgb24gcmVzdGFydFxuICAgIHRoaXMuYnVpbGRpbmdTcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy5zY2hvb2xTcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy5kaXN0cmljdExhYmVscy5jbGVhcigpO1xuICAgIHRoaXMudHJhaW5zID0gW107XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLmhvdmVyVGlsZSA9IG51bGw7XG4gICAgdGhpcy5pc0RyYWdnaW5nQnVpbGQgPSBmYWxzZTtcbiAgICB0aGlzLmlzRHJhZ2dpbmdQYW4gPSBmYWxzZTtcblxuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJhY2tncm91bmRDb2xvcignIzFiMjQyYycpO1xuXG4gICAgLy8gMS4gU2VhbWxlc3MgTWVhZG93ICYgV2F0ZXIgTGF5ZXJzXG4gICAgdGhpcy5tZWFkb3dUaWxlID0gdGhpcy5hZGRcbiAgICAgIC50aWxlU3ByaXRlKDAsIDAsIHRoaXMud29ybGRXaWR0aCwgdGhpcy53b3JsZEhlaWdodCwgJ3RlcnJhaW5fbWVhZG93JylcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXREZXB0aCgwKTtcblxuICAgIC8vIFJpdmVyIGNvdmVycyBib3R0b20gYmFuZCAoeSA9IDkuLjEwKSBwbHVzIGdlbnRsZSByaXZlcmJhbmtzIGF0ICgwLi4xLCA4KSBhbmQgKDE0Li4xNSwgOClcbiAgICB0aGlzLndhdGVyVGlsZSA9IHRoaXMuYWRkXG4gICAgICAudGlsZVNwcml0ZSgwLCA5ICogVElMRV9TSVpFLCB0aGlzLndvcmxkV2lkdGgsIDIgKiBUSUxFX1NJWkUsICd0ZXJyYWluX3dhdGVyJylcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXREZXB0aCgyKTtcblxuICAgIHRoaXMuYWRkXG4gICAgICAudGlsZVNwcml0ZSgwLCA4ICogVElMRV9TSVpFLCAyICogVElMRV9TSVpFLCBUSUxFX1NJWkUsICd0ZXJyYWluX3dhdGVyJylcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXREZXB0aCgyKTtcbiAgICB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoMTQgKiBUSUxFX1NJWkUsIDggKiBUSUxFX1NJWkUsIDIgKiBUSUxFX1NJWkUsIFRJTEVfU0laRSwgJ3RlcnJhaW5fd2F0ZXInKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldERlcHRoKDIpO1xuXG4gICAgLy8gTWFzay9jYXJ2ZSByaXZlciBzaG9yZWxpbmUgY2xlYW5seSB3aXRoIGEgZ3JhcGhpY3MgbGF5ZXJcbiAgICB0aGlzLmdyaWRHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5yYWlsR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEwKTtcbiAgICB0aGlzLnNld2VyR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDI4KTtcbiAgICB0aGlzLnBhcnRpY2xlR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDM4KTtcbiAgICB0aGlzLm92ZXJsYXlHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNDIpO1xuXG4gICAgLy8gRnVsbC1tYXAgZHluYW1pYyBzb290LXRvLXN1bmxpZ2h0IGF0bW9zcGhlcmljIHRpbnRcbiAgICB0aGlzLmF0bW9zcGhlcmVSZWN0ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUodGhpcy53b3JsZFdpZHRoIC8gMiwgdGhpcy53b3JsZEhlaWdodCAvIDIsIHRoaXMud29ybGRXaWR0aCArIDYwMCwgdGhpcy53b3JsZEhlaWdodCArIDYwMCwgMHgyMjFlMWEsIDAuMjQpXG4gICAgICAuc2V0RGVwdGgoNDUpO1xuXG4gICAgdGhpcy5kcmF3QmFzZVRlcnJhaW5BbmRHcmlkKCk7XG4gICAgdGhpcy5zeW5jVmlzdWFsc0Zyb21TaW0oKTtcbiAgICB0aGlzLnNldHVwSW5wdXQoKTtcbiAgICB0aGlzLmZpdENhbWVyYVRvVmlld3BvcnQoKTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9ICgpID0+IHRoaXMuZml0Q2FtZXJhVG9WaWV3cG9ydCgpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdCYXNlVGVycmFpbkFuZEdyaWQoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZ3JpZEdyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIFN0b25lIGVtYmFua21lbnQgZWRnaW5nIHdoZXJldmVyIGxhbmQgYm9yZGVycyB3YXRlclxuICAgIGZvciAobGV0IHkgPSAwOyB5IDwgR1JJRF9ST1dTOyB5KyspIHtcbiAgICAgIGZvciAobGV0IHggPSAwOyB4IDwgR1JJRF9DT0xTOyB4KyspIHtcbiAgICAgICAgY29uc3QgcHggPSB4ICogVElMRV9TSVpFO1xuICAgICAgICBjb25zdCBweSA9IHkgKiBUSUxFX1NJWkU7XG4gICAgICAgIGlmIChpc1dhdGVyVGlsZSh4LCB5KSkge1xuICAgICAgICAgIGlmICh5ID4gMCAmJiAhaXNXYXRlclRpbGUoeCwgeSAtIDEpKSB7XG4gICAgICAgICAgICBnLmZpbGxTdHlsZSgweDUyNGM0MSwgMC45KTtcbiAgICAgICAgICAgIGcuZmlsbFJlY3QocHgsIHB5LCBUSUxFX1NJWkUsIDYpO1xuICAgICAgICAgICAgZy5maWxsU3R5bGUoMHgxYjJmM2IsIDAuMzgpO1xuICAgICAgICAgICAgZy5maWxsUmVjdChweCwgcHkgKyA2LCBUSUxFX1NJWkUsIDYpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBpZiAoeCA+IDAgJiYgIWlzV2F0ZXJUaWxlKHggLSAxLCB5KSkge1xuICAgICAgICAgICAgZy5maWxsU3R5bGUoMHg1MjRjNDEsIDAuOSk7XG4gICAgICAgICAgICBnLmZpbGxSZWN0KHB4LCBweSwgNiwgVElMRV9TSVpFKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgaWYgKHggPCBHUklEX0NPTFMgLSAxICYmICFpc1dhdGVyVGlsZSh4ICsgMSwgeSkpIHtcbiAgICAgICAgICAgIGcuZmlsbFN0eWxlKDB4NTI0YzQxLCAwLjkpO1xuICAgICAgICAgICAgZy5maWxsUmVjdChweCArIFRJTEVfU0laRSAtIDYsIHB5LCA2LCBUSUxFX1NJWkUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENyaXNwIHN1YnRsZSBWaWN0b3JpYW4gc3VydmV5IGJsdWVwcmludCBncmlkIGxpbmVzXG4gICAgZy5saW5lU3R5bGUoMSwgMHgyNjMxM2EsIDAuMjQpO1xuICAgIGZvciAobGV0IHggPSAwOyB4IDw9IEdSSURfQ09MUzsgeCsrKSB7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oeCAqIFRJTEVfU0laRSwgMCk7XG4gICAgICBnLmxpbmVUbyh4ICogVElMRV9TSVpFLCB0aGlzLndvcmxkSGVpZ2h0KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cbiAgICBmb3IgKGxldCB5ID0gMDsgeSA8PSBHUklEX1JPV1M7IHkrKykge1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKDAsIHkgKiBUSUxFX1NJWkUpO1xuICAgICAgZy5saW5lVG8odGhpcy53b3JsZFdpZHRoLCB5ICogVElMRV9TSVpFKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIE1hcCBib3JkZXIgZnJhbWVcbiAgICBnLmxpbmVTdHlsZSgzLCAweGQ0YTQ0YywgMC42NSk7XG4gICAgZy5zdHJva2VSZWN0KDEuNSwgMS41LCB0aGlzLndvcmxkV2lkdGggLSAzLCB0aGlzLndvcmxkSGVpZ2h0IC0gMyk7XG4gIH1cblxuICBwcml2YXRlIGZpdENhbWVyYVRvVmlld3BvcnQoKTogdm9pZCB7XG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgaWYgKCFjYW0pIHJldHVybjtcbiAgICBjb25zdCB2dyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgdmggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIC8vIFJlc2VydmUgdmVydGljYWwgc3BhY2UgZm9yIHRvcCBIVUQgYW5kIGJvdHRvbSB0b29sYmFyXG4gICAgY29uc3QgdG9wUGFkID0gdncgPCA3MjAgPyA3NCA6IDY4O1xuICAgIGNvbnN0IGJvdHRvbVBhZCA9IHZ3IDwgNzIwID8gODIgOiA4NDtcbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyMDAsIHZ3IC0gMjQpO1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDE4MCwgdmggLSB0b3BQYWQgLSBib3R0b21QYWQpO1xuXG4gICAgY29uc3Qgem9vbVggPSBhdmFpbFcgLyB0aGlzLndvcmxkV2lkdGg7XG4gICAgY29uc3Qgem9vbVkgPSBhdmFpbEggLyB0aGlzLndvcmxkSGVpZ2h0O1xuICAgIGNvbnN0IGZpdFpvb20gPSBNYXRoLm1pbih6b29tWCwgem9vbVkpO1xuICAgIGNvbnN0IGNsYW1wZWRab29tID0gUGhhc2VyLk1hdGguQ2xhbXAoZml0Wm9vbSwgMC40MiwgMS4zNSk7XG5cbiAgICBjYW0uc2V0Wm9vbShjbGFtcGVkWm9vbSk7XG4gICAgLy8gT2Zmc2V0IHZlcnRpY2FsIGNlbnRlciBzbGlnaHRseSBzbyBtYXAgc2l0cyBjbGVhbmx5IGJldHdlZW4gdG9wIEhVRCBhbmQgYm90dG9tIHRvb2xiYXJcbiAgICBjb25zdCB2ZXJ0aWNhbE9mZnNldFdvcmxkID0gKHRvcFBhZCAtIGJvdHRvbVBhZCkgKiAwLjUgLyBjbGFtcGVkWm9vbTtcbiAgICBjYW0uY2VudGVyT24odGhpcy53b3JsZFdpZHRoIC8gMiwgdGhpcy53b3JsZEhlaWdodCAvIDIgLSB2ZXJ0aWNhbE9mZnNldFdvcmxkKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBJbnB1dCgpOiB2b2lkIHtcbiAgICB0aGlzLmlucHV0Lm1vdXNlPy5kaXNhYmxlQ29udGV4dE1lbnUoKTtcblxuICAgIGlmICh0aGlzLmlucHV0LmtleWJvYXJkKSB7XG4gICAgICB0aGlzLmN1cnNvcnMgPSB0aGlzLmlucHV0LmtleWJvYXJkLmNyZWF0ZUN1cnNvcktleXMoKTtcbiAgICAgIHRoaXMud2FzZCA9IHtcbiAgICAgICAgVzogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpLFxuICAgICAgICBBOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSksXG4gICAgICAgIFM6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TKSxcbiAgICAgICAgRDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkQpLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICAgIC8vIFJpZ2h0LWNsaWNrLCBtaWRkbGUtY2xpY2ssIG9yIFBhbiB0b29sIGRyYWdzIGNhbWVyYVxuICAgICAgaWYgKHBvaW50ZXIucmlnaHRCdXR0b25Eb3duKCkgfHwgcG9pbnRlci5taWRkbGVCdXR0b25Eb3duKCkgfHwgdGhpcy5zaW0uYWN0aXZlVG9vbCA9PT0gJ3BhbicpIHtcbiAgICAgICAgdGhpcy5pc0RyYWdnaW5nUGFuID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5wYW5TdGFydFggPSBwb2ludGVyLng7XG4gICAgICAgIHRoaXMucGFuU3RhcnRZID0gcG9pbnRlci55O1xuICAgICAgICB0aGlzLmNhbVN0YXJ0WCA9IHRoaXMuY2FtZXJhcy5tYWluLnNjcm9sbFg7XG4gICAgICAgIHRoaXMuY2FtU3RhcnRZID0gdGhpcy5jYW1lcmFzLm1haW4uc2Nyb2xsWTtcbiAgICAgICAgY29uc3QgdGlsZVBvcyA9IHRoaXMucG9pbnRlclRvVGlsZShwb2ludGVyKTtcbiAgICAgICAgaWYgKHRpbGVQb3MgJiYgdGhpcy5zaW0uYWN0aXZlVG9vbCA9PT0gJ3BhbicpIHtcbiAgICAgICAgICB0aGlzLmNiLm9uVGlsZUluc3BlY3QodGlsZVBvcy54LCB0aWxlUG9zLnkpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgY29uc3QgdGlsZVBvcyA9IHRoaXMucG9pbnRlclRvVGlsZShwb2ludGVyKTtcbiAgICAgIGlmICghdGlsZVBvcykgcmV0dXJuO1xuXG4gICAgICAvLyBJZiBjbGlja2luZyBkaXJlY3RseSBvbiBhIFRvd24gRGlzdHJpY3Qgd2hpbGUgbm90IHBsYWNpbmcgYSBzZXdlciBwaXBlLCBpbnNwZWN0IGl0IVxuICAgICAgY29uc3QgdGlsZSA9IHRoaXMuc2ltLmdldFRpbGUodGlsZVBvcy54LCB0aWxlUG9zLnkpO1xuICAgICAgaWYgKHRpbGU/LmJ1aWxkaW5nID09PSAndG93bl9kaXN0cmljdCcgJiYgdGhpcy5zaW0uYWN0aXZlVG9vbCAhPT0gJ3Nld2VyJykge1xuICAgICAgICB0aGlzLmNiLm9uVGlsZUluc3BlY3QodGlsZVBvcy54LCB0aWxlUG9zLnkpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJywgMC41KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmlzRHJhZ2dpbmdCdWlsZCA9IHRydWU7XG4gICAgICB0aGlzLmxhc3REcmFnVGlsZSA9IHRpbGVQb3M7XG4gICAgICB0aGlzLnRyeUJ1aWxkQXQodGlsZVBvcy54LCB0aWxlUG9zLnkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgICBpZiAodGhpcy5pc0RyYWdnaW5nUGFuICYmIHBvaW50ZXIuaXNEb3duKSB7XG4gICAgICAgIGNvbnN0IHpvb20gPSB0aGlzLmNhbWVyYXMubWFpbi56b29tO1xuICAgICAgICBjb25zdCBkeCA9ICh0aGlzLnBhblN0YXJ0WCAtIHBvaW50ZXIueCkgLyB6b29tO1xuICAgICAgICBjb25zdCBkeSA9ICh0aGlzLnBhblN0YXJ0WSAtIHBvaW50ZXIueSkgLyB6b29tO1xuICAgICAgICB0aGlzLmNhbWVyYXMubWFpbi5zY3JvbGxYID0gdGhpcy5jYW1TdGFydFggKyBkeDtcbiAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2Nyb2xsWSA9IHRoaXMuY2FtU3RhcnRZICsgZHk7XG4gICAgICAgIHRoaXMuY2xhbXBDYW1lcmEoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBjb25zdCB0aWxlUG9zID0gdGhpcy5wb2ludGVyVG9UaWxlKHBvaW50ZXIpO1xuICAgICAgdGhpcy5ob3ZlclRpbGUgPSB0aWxlUG9zO1xuXG4gICAgICBpZiAoXG4gICAgICAgIHRoaXMuaXNEcmFnZ2luZ0J1aWxkICYmXG4gICAgICAgIHBvaW50ZXIuaXNEb3duICYmXG4gICAgICAgIHRpbGVQb3MgJiZcbiAgICAgICAgKHRoaXMuc2ltLmFjdGl2ZVRvb2wgPT09ICdyYWlsJyB8fFxuICAgICAgICAgIHRoaXMuc2ltLmFjdGl2ZVRvb2wgPT09ICdzZXdlcicgfHxcbiAgICAgICAgICB0aGlzLnNpbS5hY3RpdmVUb29sID09PSAnYnVsbGRvemUnKVxuICAgICAgKSB7XG4gICAgICAgIGlmICghdGhpcy5sYXN0RHJhZ1RpbGUgfHwgdGhpcy5sYXN0RHJhZ1RpbGUueCAhPT0gdGlsZVBvcy54IHx8IHRoaXMubGFzdERyYWdUaWxlLnkgIT09IHRpbGVQb3MueSkge1xuICAgICAgICAgIHRoaXMuZHJhZ0xpbmVCdWlsZCh0aGlzLmxhc3REcmFnVGlsZSA/PyB0aWxlUG9zLCB0aWxlUG9zKTtcbiAgICAgICAgICB0aGlzLmxhc3REcmFnVGlsZSA9IHRpbGVQb3M7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZ0J1aWxkID0gZmFsc2U7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmdQYW4gPSBmYWxzZTtcbiAgICAgIHRoaXMubGFzdERyYWdUaWxlID0gbnVsbDtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oXG4gICAgICAnd2hlZWwnLFxuICAgICAgKF9wb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgX2dvczogdW5rbm93biwgX2R4OiBudW1iZXIsIGRlbHRhWTogbnVtYmVyKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcbiAgICAgICAgY29uc3QgbmV4dFpvb20gPSBQaGFzZXIuTWF0aC5DbGFtcChjYW0uem9vbSAtIGRlbHRhWSAqIDAuMDAwOCwgMC40OCwgMS44KTtcbiAgICAgICAgY2FtLnNldFpvb20obmV4dFpvb20pO1xuICAgICAgICB0aGlzLmNsYW1wQ2FtZXJhKCk7XG4gICAgICB9LFxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGNsYW1wQ2FtZXJhKCk6IHZvaWQge1xuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgIGNvbnN0IG1hcmdpbiA9IDIyMDtcbiAgICBjYW0uc2Nyb2xsWCA9IFBoYXNlci5NYXRoLkNsYW1wKGNhbS5zY3JvbGxYLCAtbWFyZ2luLCB0aGlzLndvcmxkV2lkdGggLSBjYW0ud2lkdGggKyBtYXJnaW4pO1xuICAgIGNhbS5zY3JvbGxZID0gUGhhc2VyLk1hdGguQ2xhbXAoY2FtLnNjcm9sbFksIC1tYXJnaW4sIHRoaXMud29ybGRIZWlnaHQgLSBjYW0uaGVpZ2h0ICsgbWFyZ2luKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9pbnRlclRvVGlsZShwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB8IG51bGwge1xuICAgIGNvbnN0IHdvcmxkUHQgPSB0aGlzLmNhbWVyYXMubWFpbi5nZXRXb3JsZFBvaW50KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICBjb25zdCB0eCA9IE1hdGguZmxvb3Iod29ybGRQdC54IC8gVElMRV9TSVpFKTtcbiAgICBjb25zdCB0eSA9IE1hdGguZmxvb3Iod29ybGRQdC55IC8gVElMRV9TSVpFKTtcbiAgICBpZiAoIXRoaXMuc2ltLmluQm91bmRzKHR4LCB0eSkpIHJldHVybiBudWxsO1xuICAgIHJldHVybiB7IHg6IHR4LCB5OiB0eSB9O1xuICB9XG5cbiAgcHJpdmF0ZSBkcmFnTGluZUJ1aWxkKGZyb206IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSwgdG86IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSk6IHZvaWQge1xuICAgIC8vIFN0ZXAgb3J0aG9nb25hbGx5IHNvIGZhc3QgZHJhZ3MgbGVhdmUgY29ubmVjdGVkIEwtc2hhcGVkIHJhaWwvc2V3ZXIgcGF0aHMgd2l0aG91dCBkaWFnb25hbCBnYXBzXG4gICAgbGV0IGN4ID0gZnJvbS54O1xuICAgIGxldCBjeSA9IGZyb20ueTtcbiAgICBsZXQgZ3VhcmQgPSAwO1xuICAgIHdoaWxlICgoY3ggIT09IHRvLnggfHwgY3kgIT09IHRvLnkpICYmIGd1YXJkIDwgMjQpIHtcbiAgICAgIGlmIChNYXRoLmFicyh0by54IC0gY3gpID49IE1hdGguYWJzKHRvLnkgLSBjeSkpIHtcbiAgICAgICAgY3ggKz0gTWF0aC5zaWduKHRvLnggLSBjeCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjeSArPSBNYXRoLnNpZ24odG8ueSAtIGN5KTtcbiAgICAgIH1cbiAgICAgIHRoaXMudHJ5QnVpbGRBdChjeCwgY3kpO1xuICAgICAgZ3VhcmQrKztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyeUJ1aWxkQXQoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB0b29sID0gdGhpcy5zaW0uYWN0aXZlVG9vbDtcbiAgICBjb25zdCBvayA9IHRoaXMuc2ltLnBsYWNlKHgsIHksIHRvb2wpO1xuICAgIGlmICghb2spIHJldHVybjtcblxuICAgIGNvbnN0IHd4ID0geCAqIFRJTEVfU0laRSArIFRJTEVfU0laRSAvIDI7XG4gICAgY29uc3Qgd3kgPSB5ICogVElMRV9TSVpFICsgVElMRV9TSVpFIC8gMjtcblxuICAgIGlmICh0b29sID09PSAncmFpbCcpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgncmFpbCcsIDAuNjUpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0VGV4dCh3eCwgd3kgLSAxMCwgYC1cdTAwQTMke0NPU1RTLnJhaWx9YCwgJyNlZmM0NmQnKTtcbiAgICB9IGVsc2UgaWYgKHRvb2wgPT09ICdzZXdlcicpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgncGlwZScsIDAuNjUpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0VGV4dCh3eCwgd3kgLSAxMCwgYC1cdTAwQTMke0NPU1RTLnNld2VyfWAsICcjN2NmMmYyJyk7XG4gICAgfSBlbHNlIGlmICh0b29sID09PSAnYnVsbGRvemUnKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJywgMC42KTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdFRleHQod3gsIHd5IC0gMTAsICdDbGVhcmVkJywgJyNkN2NkYjgnKTtcbiAgICB9IGVsc2UgaWYgKHRvb2wgPT09ICdjb2FsX21pbmUnIHx8IHRvb2wgPT09ICd0ZXh0aWxlX21pbGwnIHx8IHRvb2wgPT09ICdjbGluaWMnKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2J1aWxkJywgMC43NSk7XG4gICAgICB0aGlzLnNwYXduRmxvYXRUZXh0KHd4LCB3eSAtIDE0LCBgLVx1MDBBMyR7Q09TVFNbdG9vbF19YCwgJyNlZmM0NmQnKTtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNWaXN1YWxzRnJvbVNpbSgpO1xuICAgIHRoaXMuY2Iub25TaW1DaGFuZ2VkKCk7XG4gIH1cblxuICBwdWJsaWMgc3Bhd25GbG9hdFRleHQoeDogbnVtYmVyLCB5OiBudW1iZXIsIHRleHQ6IHN0cmluZywgY29sb3IgPSAnI2VmYzQ2ZCcpOiB2b2lkIHtcbiAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCB0ZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzE0MWIyMScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCg1MCk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogbGFiZWwsXG4gICAgICB5OiB5IC0gMjgsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiA5NTAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiBsYWJlbC5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc3luY1Zpc3VhbHNGcm9tU2ltKCk6IHZvaWQge1xuICAgIGNvbnN0IGFjdGl2ZUtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcblxuICAgIGZvciAobGV0IHkgPSAwOyB5IDwgR1JJRF9ST1dTOyB5KyspIHtcbiAgICAgIGZvciAobGV0IHggPSAwOyB4IDwgR1JJRF9DT0xTOyB4KyspIHtcbiAgICAgICAgY29uc3QgdGlsZSA9IHRoaXMuc2ltLnRpbGVzW3ldW3hdO1xuICAgICAgICBjb25zdCBrID0gYCR7eH0sJHt5fWA7XG4gICAgICAgIGNvbnN0IGN4ID0geCAqIFRJTEVfU0laRSArIFRJTEVfU0laRSAvIDI7XG4gICAgICAgIGNvbnN0IGN5ID0geSAqIFRJTEVfU0laRSArIFRJTEVfU0laRSAvIDI7XG5cbiAgICAgICAgbGV0IHRleEtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gICAgICAgIGxldCBkZXB0aCA9IDE2O1xuICAgICAgICBsZXQgc2NhbGUgPSAoVElMRV9TSVpFICogMC45NCkgLyAyNTY7XG5cbiAgICAgICAgaWYgKHRpbGUuYnVpbGRpbmcgIT09ICdub25lJykge1xuICAgICAgICAgIHRleEtleSA9IHRpbGUuYnVpbGRpbmc7XG4gICAgICAgICAgZGVwdGggPSAxODtcbiAgICAgICAgfSBlbHNlIGlmICh0aWxlLnRlcnJhaW4gPT09ICdjb2FsX2RlcG9zaXQnKSB7XG4gICAgICAgICAgdGV4S2V5ID0gJ2NvYWxfZGVwb3NpdCc7XG4gICAgICAgICAgZGVwdGggPSAxMjtcbiAgICAgICAgICBzY2FsZSA9IChUSUxFX1NJWkUgKiAwLjg4KSAvIDI1NjtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmICh0ZXhLZXkpIHtcbiAgICAgICAgICBhY3RpdmVLZXlzLmFkZChrKTtcbiAgICAgICAgICBsZXQgc3ByID0gdGhpcy5idWlsZGluZ1Nwcml0ZXMuZ2V0KGspO1xuICAgICAgICAgIGlmICghc3ByKSB7XG4gICAgICAgICAgICBzcHIgPSB0aGlzLmFkZC5pbWFnZShjeCwgY3ksIHRleEtleSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoZGVwdGgpLnNldFNjYWxlKHNjYWxlKTtcbiAgICAgICAgICAgIHRoaXMuYnVpbGRpbmdTcHJpdGVzLnNldChrLCBzcHIpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBpZiAoc3ByLnRleHR1cmUua2V5ICE9PSB0ZXhLZXkpIHNwci5zZXRUZXh0dXJlKHRleEtleSk7XG4gICAgICAgICAgICBzcHIuc2V0RGVwdGgoZGVwdGgpLnNldFNjYWxlKHNjYWxlKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBTdWJ0bGUgcmVkIHdhcm5pbmcgdGludCBvbiBjaG9sZXJhLXN0cnVjayBkaXN0cmljdHNcbiAgICAgICAgICBpZiAodGlsZS5idWlsZGluZyA9PT0gJ3Rvd25fZGlzdHJpY3QnKSB7XG4gICAgICAgICAgICBjb25zdCBkaXN0ID0gdGhpcy5zaW0uZ2V0RGlzdHJpY3RBdCh4LCB5KTtcbiAgICAgICAgICAgIGlmIChkaXN0Py5zdGF0dXMgPT09ICdjaG9sZXJhJykge1xuICAgICAgICAgICAgICBzcHIuc2V0VGludCgweGZmOWE5YSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKGRpc3Q/LnN0YXR1cyA9PT0gJ3dhcm5pbmcnKSB7XG4gICAgICAgICAgICAgIHNwci5zZXRUaW50KDB4ZmZlMGE4KTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNwci5jbGVhclRpbnQoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9IGVsc2UgaWYgKHRpbGUuYnVpbGRpbmcgPT09ICd0ZXh0aWxlX21pbGwnICYmICF0aWxlLm1pbGxBY3RpdmUpIHtcbiAgICAgICAgICAgIHNwci5zZXRUaW50KDB4YjViZWM3KTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc3ByLmNsZWFyVGludCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERlc3Ryb3kgcmVtb3ZlZCBidWlsZGluZyBzcHJpdGVzXG4gICAgZm9yIChjb25zdCBbaywgc3ByXSBvZiB0aGlzLmJ1aWxkaW5nU3ByaXRlcy5lbnRyaWVzKCkpIHtcbiAgICAgIGlmICghYWN0aXZlS2V5cy5oYXMoaykpIHtcbiAgICAgICAgc3ByLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5idWlsZGluZ1Nwcml0ZXMuZGVsZXRlKGspO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERpc3RyaWN0IGxhYmVscyAmIFNjaG9vbGhvdXNlIG1pbmktd2luZ3Mgd2hlbiBDaGlsZC1TY2hvb2xpbmcgTGF3cyBwYXNzXG4gICAgY29uc3QgaGFzU2Nob29scyA9IHRoaXMuc2ltLmVuYWN0ZWRSZWZvcm1zLmhhcygnY2hpbGRfc2Nob29saW5nJyk7XG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMuc2ltLmRpc3RyaWN0cykge1xuICAgICAgY29uc3QgY3ggPSBkLnggKiBUSUxFX1NJWkUgKyBUSUxFX1NJWkUgLyAyO1xuICAgICAgY29uc3QgY3kgPSBkLnkgKiBUSUxFX1NJWkUgKyBUSUxFX1NJWkUgLyAyO1xuXG4gICAgICBsZXQgbGJsID0gdGhpcy5kaXN0cmljdExhYmVscy5nZXQoZC5pZCk7XG4gICAgICBpZiAoIWxibCkge1xuICAgICAgICBsYmwgPSB0aGlzLmFkZFxuICAgICAgICAgIC50ZXh0KGN4LCBjeSAtIFRJTEVfU0laRSAqIDAuNTYsIGQubmFtZSwge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgICBjb2xvcjogJyNmN2VmZDgnLFxuICAgICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgyMCwgMjgsIDM2LCAwLjg0KScsXG4gICAgICAgICAgICBwYWRkaW5nOiB7IHg6IDUsIHk6IDIgfSxcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAgIC5zZXREZXB0aCgzNCk7XG4gICAgICAgIHRoaXMuZGlzdHJpY3RMYWJlbHMuc2V0KGQuaWQsIGxibCk7XG4gICAgICB9XG5cbiAgICAgIGlmIChoYXNTY2hvb2xzICYmICF0aGlzLnNjaG9vbFNwcml0ZXMuaGFzKGQuaWQpKSB7XG4gICAgICAgIGNvbnN0IHNjaCA9IHRoaXMuYWRkXG4gICAgICAgICAgLmltYWdlKGN4ICsgMjIsIGN5IC0gMTgsICdzY2hvb2xob3VzZScpXG4gICAgICAgICAgLnNldFNjYWxlKDI2IC8gMjU2KVxuICAgICAgICAgIC5zZXREZXB0aCgyNCk7XG4gICAgICAgIHRoaXMuc2Nob29sU3ByaXRlcy5zZXQoZC5pZCwgc2NoKTtcbiAgICAgIH0gZWxzZSBpZiAoIWhhc1NjaG9vbHMgJiYgdGhpcy5zY2hvb2xTcHJpdGVzLmhhcyhkLmlkKSkge1xuICAgICAgICB0aGlzLnNjaG9vbFNwcml0ZXMuZ2V0KGQuaWQpPy5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuc2Nob29sU3ByaXRlcy5kZWxldGUoZC5pZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jVHJhaW5zKCk7XG4gICAgdGhpcy5kcmF3UmFpbHMoKTtcbiAgICB0aGlzLmRyYXdTZXdlcnMoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1RyYWlucygpOiB2b2lkIHtcbiAgICBjb25zdCBuZWVkZWQgPSB0aGlzLnNpbS5yYWlsUGF0aHMubGVuZ3RoO1xuICAgIHdoaWxlICh0aGlzLnRyYWlucy5sZW5ndGggPCBuZWVkZWQpIHtcbiAgICAgIGNvbnN0IGlkeCA9IHRoaXMudHJhaW5zLmxlbmd0aDtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSgwLCAwLCAnbG9jb21vdGl2ZScpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0U2NhbGUoNDYgLyAyNTYpXG4gICAgICAgIC5zZXREZXB0aCgyMik7XG4gICAgICB0aGlzLnRyYWlucy5wdXNoKHtcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICBwYXRoSW5kZXg6IGlkeCxcbiAgICAgICAgcHJvZ3Jlc3M6IChpZHggKiAwLjM3KSAlIDEsXG4gICAgICAgIGRpcjogMSxcbiAgICAgICAgcHVmZlRpbWVyOiAwLFxuICAgICAgfSk7XG4gICAgfVxuICAgIHdoaWxlICh0aGlzLnRyYWlucy5sZW5ndGggPiBuZWVkZWQpIHtcbiAgICAgIGNvbnN0IHBvcHBlZCA9IHRoaXMudHJhaW5zLnBvcCgpO1xuICAgICAgcG9wcGVkPy5zcHJpdGUuZGVzdHJveSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1JhaWxzKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnJhaWxHcmFwaGljcztcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBjb25zdCBpc1JhaWxMaWtlID0gKHg6IG51bWJlciwgeTogbnVtYmVyKTogYm9vbGVhbiA9PiB7XG4gICAgICBjb25zdCB0ID0gdGhpcy5zaW0uZ2V0VGlsZSh4LCB5KTtcbiAgICAgIGlmICghdCkgcmV0dXJuIGZhbHNlO1xuICAgICAgcmV0dXJuIChcbiAgICAgICAgdC5oYXNSYWlsIHx8XG4gICAgICAgIHQuYnVpbGRpbmcgPT09ICdjb2FsX21pbmUnIHx8XG4gICAgICAgIHQuYnVpbGRpbmcgPT09ICd0ZXh0aWxlX21pbGwnIHx8XG4gICAgICAgIHQuYnVpbGRpbmcgPT09ICd0b3duX2Rpc3RyaWN0J1xuICAgICAgKTtcbiAgICB9O1xuXG4gICAgZm9yIChsZXQgeSA9IDA7IHkgPCBHUklEX1JPV1M7IHkrKykge1xuICAgICAgZm9yIChsZXQgeCA9IDA7IHggPCBHUklEX0NPTFM7IHgrKykge1xuICAgICAgICBjb25zdCB0ID0gdGhpcy5zaW0udGlsZXNbeV1beF07XG4gICAgICAgIGlmICghdC5oYXNSYWlsKSBjb250aW51ZTtcblxuICAgICAgICBjb25zdCBjeCA9IHggKiBUSUxFX1NJWkUgKyBUSUxFX1NJWkUgLyAyO1xuICAgICAgICBjb25zdCBjeSA9IHkgKiBUSUxFX1NJWkUgKyBUSUxFX1NJWkUgLyAyO1xuICAgICAgICBjb25zdCBuID0gaXNSYWlsTGlrZSh4LCB5IC0gMSk7XG4gICAgICAgIGNvbnN0IHMgPSBpc1JhaWxMaWtlKHgsIHkgKyAxKTtcbiAgICAgICAgY29uc3QgZSA9IGlzUmFpbExpa2UoeCArIDEsIHkpO1xuICAgICAgICBjb25zdCB3ID0gaXNSYWlsTGlrZSh4IC0gMSwgeSk7XG5cbiAgICAgICAgLy8gR3JhdmVsIGJhbGxhc3QgYmVkXG4gICAgICAgIGcuZmlsbFN0eWxlKDB4NTI0YzQ0LCAwLjcyKTtcbiAgICAgICAgZy5maWxsUmVjdChjeCAtIDEwLCBjeSAtIDEwLCAyMCwgMjApO1xuICAgICAgICBpZiAobikgZy5maWxsUmVjdChjeCAtIDEwLCB5ICogVElMRV9TSVpFLCAyMCwgVElMRV9TSVpFIC8gMik7XG4gICAgICAgIGlmIChzKSBnLmZpbGxSZWN0KGN4IC0gMTAsIGN5LCAyMCwgVElMRV9TSVpFIC8gMik7XG4gICAgICAgIGlmICh3KSBnLmZpbGxSZWN0KHggKiBUSUxFX1NJWkUsIGN5IC0gMTAsIFRJTEVfU0laRSAvIDIsIDIwKTtcbiAgICAgICAgaWYgKGUpIGcuZmlsbFJlY3QoY3gsIGN5IC0gMTAsIFRJTEVfU0laRSAvIDIsIDIwKTtcblxuICAgICAgICAvLyBXb29kZW4gdGllc1xuICAgICAgICBnLmxpbmVTdHlsZSgzLCAweDNiMmMyMCwgMSk7XG4gICAgICAgIGNvbnN0IGRyYXdBcm0gPSAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4ge1xuICAgICAgICAgIGZvciAobGV0IHN0ZXAgPSA2OyBzdGVwIDw9IFRJTEVfU0laRSAvIDIgLSAyOyBzdGVwICs9IDgpIHtcbiAgICAgICAgICAgIGNvbnN0IHB4ID0gY3ggKyBkeCAqIHN0ZXA7XG4gICAgICAgICAgICBjb25zdCBweSA9IGN5ICsgZHkgKiBzdGVwO1xuICAgICAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgICAgIGlmIChkeCAhPT0gMCkge1xuICAgICAgICAgICAgICBnLm1vdmVUbyhweCwgcHkgLSA4KTtcbiAgICAgICAgICAgICAgZy5saW5lVG8ocHgsIHB5ICsgOCk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBnLm1vdmVUbyhweCAtIDgsIHB5KTtcbiAgICAgICAgICAgICAgZy5saW5lVG8ocHggKyA4LCBweSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgLy8gVHdpbiBpcm9uIHJhaWxzXG4gICAgICAgICAgZy5saW5lU3R5bGUoMiwgMHhjYWQzZGMsIDAuOTUpO1xuICAgICAgICAgIGlmIChkeCAhPT0gMCkge1xuICAgICAgICAgICAgZy5saW5lQmV0d2VlbihjeCwgY3kgLSA1LCBjeCArIGR4ICogKFRJTEVfU0laRSAvIDIpLCBjeSAtIDUpO1xuICAgICAgICAgICAgZy5saW5lQmV0d2VlbihjeCwgY3kgKyA1LCBjeCArIGR4ICogKFRJTEVfU0laRSAvIDIpLCBjeSArIDUpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBnLmxpbmVCZXR3ZWVuKGN4IC0gNSwgY3ksIGN4IC0gNSwgY3kgKyBkeSAqIChUSUxFX1NJWkUgLyAyKSk7XG4gICAgICAgICAgICBnLmxpbmVCZXR3ZWVuKGN4ICsgNSwgY3ksIGN4ICsgNSwgY3kgKyBkeSAqIChUSUxFX1NJWkUgLyAyKSk7XG4gICAgICAgICAgfVxuICAgICAgICAgIGcubGluZVN0eWxlKDMsIDB4M2IyYzIwLCAxKTtcbiAgICAgICAgfTtcblxuICAgICAgICBpZiAobikgZHJhd0FybSgwLCAtMSk7XG4gICAgICAgIGlmIChzKSBkcmF3QXJtKDAsIDEpO1xuICAgICAgICBpZiAoZSkgZHJhd0FybSgxLCAwKTtcbiAgICAgICAgaWYgKHcpIGRyYXdBcm0oLTEsIDApO1xuXG4gICAgICAgIGlmICghbiAmJiAhcyAmJiAhZSAmJiAhdykge1xuICAgICAgICAgIGRyYXdBcm0oMSwgMCk7XG4gICAgICAgICAgZHJhd0FybSgtMSwgMCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDZW50ZXIgaXJvbiB0aWUtcGxhdGVcbiAgICAgICAgZy5maWxsU3R5bGUoMHgyODMxMzgsIDEpO1xuICAgICAgICBnLmZpbGxSZWN0KGN4IC0gNiwgY3kgLSA2LCAxMiwgMTIpO1xuICAgICAgICBnLmZpbGxTdHlsZSgweGQ0YTQ0YywgMC45KTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKGN4LCBjeSwgMi41KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdTZXdlcnMoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuc2V3ZXJHcmFwaGljcztcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBjb25zdCBzaG93RnVsbFBpcGVzID0gdGhpcy5zaW0uc2V3ZXJPdmVybGF5IHx8IHRoaXMuc2ltLmFjdGl2ZVRvb2wgPT09ICdzZXdlcic7XG5cbiAgICBpZiAoc2hvd0Z1bGxQaXBlcykge1xuICAgICAgLy8gU3VidGxlIGN5YW4gYmx1ZXByaW50IHRpbnQgb3ZlciBtYXAgd2hlbiB2aWV3aW5nIHVuZGVyZ3JvdW5kIHBpcGVzXG4gICAgICBnLmZpbGxTdHlsZSgweDBjMjQzMCwgMC4zNCk7XG4gICAgICBnLmZpbGxSZWN0KDAsIDAsIHRoaXMud29ybGRXaWR0aCwgdGhpcy53b3JsZEhlaWdodCk7XG4gICAgfVxuXG4gICAgY29uc3QgaGFzU2V3ZXJBdCA9ICh4OiBudW1iZXIsIHk6IG51bWJlcik6IGJvb2xlYW4gPT4ge1xuICAgICAgY29uc3QgdCA9IHRoaXMuc2ltLmdldFRpbGUoeCwgeSk7XG4gICAgICByZXR1cm4gQm9vbGVhbih0ICYmICh0Lmhhc1Nld2VyIHx8IHQuYnVpbGRpbmcgPT09ICdvdXRmYWxsJykpO1xuICAgIH07XG5cbiAgICBmb3IgKGxldCB5ID0gMDsgeSA8IEdSSURfUk9XUzsgeSsrKSB7XG4gICAgICBmb3IgKGxldCB4ID0gMDsgeCA8IEdSSURfQ09MUzsgeCsrKSB7XG4gICAgICAgIGNvbnN0IHQgPSB0aGlzLnNpbS50aWxlc1t5XVt4XTtcbiAgICAgICAgaWYgKCF0Lmhhc1Nld2VyKSBjb250aW51ZTtcblxuICAgICAgICBjb25zdCBjeCA9IHggKiBUSUxFX1NJWkUgKyBUSUxFX1NJWkUgLyAyO1xuICAgICAgICBjb25zdCBjeSA9IHkgKiBUSUxFX1NJWkUgKyBUSUxFX1NJWkUgLyAyO1xuXG4gICAgICAgIGlmICghc2hvd0Z1bGxQaXBlcykge1xuICAgICAgICAgIC8vIFN1YnRsZSBpcm9uIG1hbmhvbGUgY292ZXIgaW4gc3VyZmFjZSBtb2RlXG4gICAgICAgICAgZy5maWxsU3R5bGUodC5zZXdlckRyYWluZWQgPyAweDNjYTZhNiA6IDB4NzM4MThjLCAwLjc4KTtcbiAgICAgICAgICBnLmZpbGxDaXJjbGUoY3ggKyAxOCwgY3kgKyAxOCwgNS41KTtcbiAgICAgICAgICBnLmxpbmVTdHlsZSgxLjUsIDB4MWIyMjI4LCAwLjkpO1xuICAgICAgICAgIGcuc3Ryb2tlQ2lyY2xlKGN4ICsgMTgsIGN5ICsgMTgsIDUuNSk7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cblxuICAgICAgICBjb25zdCBwaXBlQ29sb3IgPSB0LnNld2VyRHJhaW5lZCA/IDB4NTJlMGUwIDogMHhkNDlhNTI7XG4gICAgICAgIGNvbnN0IGNvcmVDb2xvciA9IHQuc2V3ZXJEcmFpbmVkID8gMHhiZWZhZmEgOiAweGY0ZDRhNDtcblxuICAgICAgICBnLmxpbmVTdHlsZSgxMSwgMHgxMDIxMmIsIDAuOSk7XG4gICAgICAgIGlmIChoYXNTZXdlckF0KHgsIHkgLSAxKSkgZy5saW5lQmV0d2VlbihjeCwgY3ksIGN4LCB5ICogVElMRV9TSVpFKTtcbiAgICAgICAgaWYgKGhhc1Nld2VyQXQoeCwgeSArIDEpKSBnLmxpbmVCZXR3ZWVuKGN4LCBjeSwgY3gsICh5ICsgMSkgKiBUSUxFX1NJWkUpO1xuICAgICAgICBpZiAoaGFzU2V3ZXJBdCh4IC0gMSwgeSkpIGcubGluZUJldHdlZW4oY3gsIGN5LCB4ICogVElMRV9TSVpFLCBjeSk7XG4gICAgICAgIGlmIChoYXNTZXdlckF0KHggKyAxLCB5KSkgZy5saW5lQmV0d2VlbihjeCwgY3ksICh4ICsgMSkgKiBUSUxFX1NJWkUsIGN5KTtcblxuICAgICAgICBnLmxpbmVTdHlsZSg2LCBwaXBlQ29sb3IsIDAuOTYpO1xuICAgICAgICBpZiAoaGFzU2V3ZXJBdCh4LCB5IC0gMSkpIGcubGluZUJldHdlZW4oY3gsIGN5LCBjeCwgeSAqIFRJTEVfU0laRSk7XG4gICAgICAgIGlmIChoYXNTZXdlckF0KHgsIHkgKyAxKSkgZy5saW5lQmV0d2VlbihjeCwgY3ksIGN4LCAoeSArIDEpICogVElMRV9TSVpFKTtcbiAgICAgICAgaWYgKGhhc1Nld2VyQXQoeCAtIDEsIHkpKSBnLmxpbmVCZXR3ZWVuKGN4LCBjeSwgeCAqIFRJTEVfU0laRSwgY3kpO1xuICAgICAgICBpZiAoaGFzU2V3ZXJBdCh4ICsgMSwgeSkpIGcubGluZUJldHdlZW4oY3gsIGN5LCAoeCArIDEpICogVElMRV9TSVpFLCBjeSk7XG5cbiAgICAgICAgZy5maWxsU3R5bGUocGlwZUNvbG9yLCAxKTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKGN4LCBjeSwgNi41KTtcbiAgICAgICAgZy5maWxsU3R5bGUoY29yZUNvbG9yLCAxKTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKGN4LCBjeSwgMi41KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4xKTtcbiAgICB0aGlzLmFuaW1UaW1lICs9IGR0O1xuXG4gICAgLy8gR2VudGxlIHdhdGVyIHNjcm9sbFxuICAgIHRoaXMud2F0ZXJUaWxlLnRpbGVQb3NpdGlvblggKz0gZHQgKiAxMTtcblxuICAgIC8vIEtleWJvYXJkIHBhbm5pbmdcbiAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuc2ltLnBhdXNlZCkge1xuICAgICAgY29uc3QgcGFuU3BlZWQgPSAzMjAgLyB0aGlzLmNhbWVyYXMubWFpbi56b29tO1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycz8ubGVmdC5pc0Rvd24gfHwgdGhpcy53YXNkPy5BLmlzRG93bikgdGhpcy5jYW1lcmFzLm1haW4uc2Nyb2xsWCAtPSBwYW5TcGVlZCAqIGR0O1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycz8ucmlnaHQuaXNEb3duIHx8IHRoaXMud2FzZD8uRC5pc0Rvd24pIHRoaXMuY2FtZXJhcy5tYWluLnNjcm9sbFggKz0gcGFuU3BlZWQgKiBkdDtcbiAgICAgIGlmICh0aGlzLmN1cnNvcnM/LnVwLmlzRG93biB8fCB0aGlzLndhc2Q/LlcuaXNEb3duKSB0aGlzLmNhbWVyYXMubWFpbi5zY3JvbGxZIC09IHBhblNwZWVkICogZHQ7XG4gICAgICBpZiAodGhpcy5jdXJzb3JzPy5kb3duLmlzRG93biB8fCB0aGlzLndhc2Q/LlMuaXNEb3duKSB0aGlzLmNhbWVyYXMubWFpbi5zY3JvbGxZICs9IHBhblNwZWVkICogZHQ7XG4gICAgICB0aGlzLmNsYW1wQ2FtZXJhKCk7XG4gICAgfVxuXG4gICAgLy8gU3RlcCBzaW11bGF0aW9uXG4gICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnNpbS5wYXVzZWQpIHtcbiAgICAgIHRoaXMuc2ltLnN0ZXAoZHQpO1xuICAgICAgY29uc3QgZXZlbnRzID0gdGhpcy5zaW0uZHJhaW5FdmVudHMoKTtcbiAgICAgIGlmIChldmVudHMubGVuZ3RoID4gMCkge1xuICAgICAgICB0aGlzLmhhbmRsZVNpbUV2ZW50cyhldmVudHMpO1xuICAgICAgICB0aGlzLmNiLm9uU2ltRXZlbnRzKGV2ZW50cyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVUcmFpbnMoZHQpO1xuICAgIHRoaXMudXBkYXRlUGFydGljbGVzKGR0KTtcbiAgICB0aGlzLnVwZGF0ZUF0bW9zcGhlcmUoKTtcbiAgICB0aGlzLmRyYXdEeW5hbWljT3ZlcmxheXMoKTtcbiAgfVxuXG4gIHB1YmxpYyBoYW5kbGVTaW1FdmVudHMoZXZlbnRzOiBTaW1FdmVudFtdKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBldiBvZiBldmVudHMpIHtcbiAgICAgIGlmIChldi50eXBlID09PSAncHJvZml0JyAmJiBldi54ICE9PSB1bmRlZmluZWQgJiYgZXYueSAhPT0gdW5kZWZpbmVkICYmIGV2LnRleHQpIHtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0VGV4dChldi54ICogVElMRV9TSVpFICsgMzIsIGV2LnkgKiBUSUxFX1NJWkUgKyAxNCwgZXYudGV4dCwgJyM4ZWYwYTgnKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjb2luJywgMC4zOCk7XG4gICAgICB9IGVsc2UgaWYgKGV2LnR5cGUgPT09ICdvdXRicmVha19zdGFydCcgJiYgZXYueCAhPT0gdW5kZWZpbmVkICYmIGV2LnkgIT09IHVuZGVmaW5lZCkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2FsYXJtJywgMC44KTtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0VGV4dChldi54ICogVElMRV9TSVpFICsgMzIsIGV2LnkgKiBUSUxFX1NJWkUgKyAxMCwgJ0NIT0xFUkEhJywgJyNmZjc2NzYnKTtcbiAgICAgICAgdGhpcy5zeW5jVmlzdWFsc0Zyb21TaW0oKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYudHlwZSA9PT0gJ291dGJyZWFrX2N1cmVkJyAmJiBldi54ICE9PSB1bmRlZmluZWQgJiYgZXYueSAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgncmVmb3JtJywgMC43KTtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0VGV4dChldi54ICogVElMRV9TSVpFICsgMzIsIGV2LnkgKiBUSUxFX1NJWkUgKyAxMCwgJ0NVUkVEIFx1MjcxMycsICcjN2FlMDliJyk7XG4gICAgICAgIHRoaXMuc3luY1Zpc3VhbHNGcm9tU2ltKCk7XG4gICAgICB9IGVsc2UgaWYgKGV2LnR5cGUgPT09ICdyZWZvcm1fZW5hY3RlZCcpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdyZWZvcm0nLCAwLjc4KTtcbiAgICAgICAgdGhpcy5zeW5jVmlzdWFsc0Zyb21TaW0oKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5jYi5vblNpbUNoYW5nZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVHJhaW5zKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zaW0ucGF1c2VkICYmIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnRyYWlucy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgdHIgPSB0aGlzLnRyYWluc1tpXTtcbiAgICAgIGNvbnN0IHBhdGggPSB0aGlzLnNpbS5yYWlsUGF0aHNbdHIucGF0aEluZGV4XTtcbiAgICAgIGlmICghcGF0aCB8fCBwYXRoLnBvaW50cy5sZW5ndGggPCAyKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgdG90YWxTZWdzID0gcGF0aC5wb2ludHMubGVuZ3RoIC0gMTtcbiAgICAgIGNvbnN0IHNwZWVkID0gMS42NSAvIE1hdGgubWF4KDEsIHRvdGFsU2Vncyk7XG4gICAgICB0ci5wcm9ncmVzcyArPSB0ci5kaXIgKiBzcGVlZCAqIGR0O1xuICAgICAgaWYgKHRyLnByb2dyZXNzID49IDEpIHtcbiAgICAgICAgdHIucHJvZ3Jlc3MgPSAxO1xuICAgICAgICB0ci5kaXIgPSAtMTtcbiAgICAgIH0gZWxzZSBpZiAodHIucHJvZ3Jlc3MgPD0gMCkge1xuICAgICAgICB0ci5wcm9ncmVzcyA9IDA7XG4gICAgICAgIHRyLmRpciA9IDE7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHNjYWxlZCA9IHRyLnByb2dyZXNzICogdG90YWxTZWdzO1xuICAgICAgY29uc3Qgc2VnSWR4ID0gTWF0aC5taW4odG90YWxTZWdzIC0gMSwgTWF0aC5mbG9vcihzY2FsZWQpKTtcbiAgICAgIGNvbnN0IGZyYWMgPSBzY2FsZWQgLSBzZWdJZHg7XG4gICAgICBjb25zdCBwMCA9IHBhdGgucG9pbnRzW3NlZ0lkeF07XG4gICAgICBjb25zdCBwMSA9IHBhdGgucG9pbnRzW3NlZ0lkeCArIDFdO1xuXG4gICAgICBjb25zdCB3eCA9IChwMC54ICsgKHAxLnggLSBwMC54KSAqIGZyYWMpICogVElMRV9TSVpFICsgVElMRV9TSVpFIC8gMjtcbiAgICAgIGNvbnN0IHd5ID0gKHAwLnkgKyAocDEueSAtIHAwLnkpICogZnJhYykgKiBUSUxFX1NJWkUgKyBUSUxFX1NJWkUgLyAyO1xuICAgICAgdHIuc3ByaXRlLnNldFBvc2l0aW9uKHd4LCB3eSk7XG5cbiAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5hdGFuMigocDEueSAtIHAwLnkpICogdHIuZGlyLCAocDEueCAtIHAwLngpICogdHIuZGlyKTtcbiAgICAgIHRyLnNwcml0ZS5zZXRSb3RhdGlvbihhbmdsZSk7XG5cbiAgICAgIHRyLnB1ZmZUaW1lciArPSBkdDtcbiAgICAgIGlmICh0ci5wdWZmVGltZXIgPj0gMC4zMikge1xuICAgICAgICB0ci5wdWZmVGltZXIgPSAwO1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICB4OiB3eCxcbiAgICAgICAgICB5OiB3eSxcbiAgICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTAsXG4gICAgICAgICAgdnk6IC0xMiAtIE1hdGgucmFuZG9tKCkgKiAxMCxcbiAgICAgICAgICByYWRpdXM6IDQsXG4gICAgICAgICAgYWxwaGE6IDAuNyxcbiAgICAgICAgICBsaWZlOiAwLFxuICAgICAgICAgIG1heExpZmU6IDAuOSxcbiAgICAgICAgICBjb2xvcjogMHhmNGY3ZmEsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGFydGljbGVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNtb2tlVGltZXIgKz0gZHQ7XG4gICAgY29uc3QgaGFzQ2xlYW5BaXIgPSB0aGlzLnNpbS5lbmFjdGVkUmVmb3Jtcy5oYXMoJ2NsZWFuX2Fpcl9hY3QnKTtcblxuICAgIGlmICh0aGlzLnNtb2tlVGltZXIgPj0gKGhhc0NsZWFuQWlyID8gMC41NSA6IDAuMjIpKSB7XG4gICAgICB0aGlzLnNtb2tlVGltZXIgPSAwO1xuICAgICAgZm9yIChsZXQgeSA9IDA7IHkgPCBHUklEX1JPV1M7IHkrKykge1xuICAgICAgICBmb3IgKGxldCB4ID0gMDsgeCA8IEdSSURfQ09MUzsgeCsrKSB7XG4gICAgICAgICAgY29uc3QgdCA9IHRoaXMuc2ltLnRpbGVzW3ldW3hdO1xuICAgICAgICAgIGlmICh0LmJ1aWxkaW5nID09PSAndGV4dGlsZV9taWxsJyAmJiB0Lm1pbGxBY3RpdmUgJiYgdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIDwgOTApIHtcbiAgICAgICAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICAgICAgICB4OiB4ICogVElMRV9TSVpFICsgMTQsXG4gICAgICAgICAgICAgIHk6IHkgKiBUSUxFX1NJWkUgKyAxNCxcbiAgICAgICAgICAgICAgdng6IDEwICsgTWF0aC5yYW5kb20oKSAqIDgsXG4gICAgICAgICAgICAgIHZ5OiAtMTQgLSBNYXRoLnJhbmRvbSgpICogOCxcbiAgICAgICAgICAgICAgcmFkaXVzOiBoYXNDbGVhbkFpciA/IDQuNSA6IDcuNSxcbiAgICAgICAgICAgICAgYWxwaGE6IGhhc0NsZWFuQWlyID8gMC40NSA6IDAuNjUsXG4gICAgICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgICAgIG1heExpZmU6IGhhc0NsZWFuQWlyID8gMS4yIDogMi4xLFxuICAgICAgICAgICAgICBjb2xvcjogaGFzQ2xlYW5BaXIgPyAweGVlZjVmOCA6IDB4MmEyNzI0LFxuICAgICAgICAgICAgfSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgZyA9IHRoaXMucGFydGljbGVHcmFwaGljcztcbiAgICBnLmNsZWFyKCk7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLmxpZmUgKz0gZHQ7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBjb25zdCByYXRpbyA9IDEgLSBwLmxpZmUgLyBwLm1heExpZmU7XG4gICAgICBjb25zdCByID0gcC5yYWRpdXMgKiAoMSArICgxIC0gcmF0aW8pICogMS4xKTtcbiAgICAgIGcuZmlsbFN0eWxlKHAuY29sb3IsIHAuYWxwaGEgKiByYXRpbyk7XG4gICAgICBnLmZpbGxDaXJjbGUocC54LCBwLnksIHIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQXRtb3NwaGVyZSgpOiB2b2lkIHtcbiAgICAvLyBUcmFuc2l0aW9uIHNtb290aGx5IGZyb20gZGFyayBpbmR1c3RyaWFsIHNvb3QgdG8gd2FybSBzdW5saXQgcmFpbCB0b3duXG4gICAgY29uc3Qgc3VuID0gdGhpcy5zaW0uc3VubGlnaHRGYWN0b3I7IC8vIDAgPSBkYXJrIHNvb3QsIDEgPSBjbGVhbiBzdW5saXRcbiAgICBpZiAoc3VuIDwgMC41KSB7XG4gICAgICBjb25zdCBzb290U3RyZW5ndGggPSAoMC41IC0gc3VuKSAqIDI7IC8vIDEgLT4gMFxuICAgICAgdGhpcy5hdG1vc3BoZXJlUmVjdC5zZXRGaWxsU3R5bGUoMHgxZjFiMTgsIDAuMDggKyBzb290U3RyZW5ndGggKiAwLjI0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3Qgc3VuU3RyZW5ndGggPSAoc3VuIC0gMC41KSAqIDI7IC8vIDAgLT4gMVxuICAgICAgdGhpcy5hdG1vc3BoZXJlUmVjdC5zZXRGaWxsU3R5bGUoMHhmZmUxOWMsIDAuMDQgKyBzdW5TdHJlbmd0aCAqIDAuMTIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0R5bmFtaWNPdmVybGF5cygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5vdmVybGF5R3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgcHVsc2UgPSAwLjU1ICsgMC40NSAqIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiA0LjUpO1xuXG4gICAgLy8gMS4gRGlzdHJpY3QgSHlnaWVuZSBCYXJzICYgQ2hvbGVyYSBXYXJuaW5nIEJhZGdlc1xuICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLnNpbS5kaXN0cmljdHMpIHtcbiAgICAgIGNvbnN0IHB4ID0gZC54ICogVElMRV9TSVpFO1xuICAgICAgY29uc3QgcHkgPSBkLnkgKiBUSUxFX1NJWkU7XG4gICAgICBjb25zdCBiYXJXID0gVElMRV9TSVpFIC0gMTI7XG4gICAgICBjb25zdCBiYXJIID0gNjtcbiAgICAgIGNvbnN0IGJ4ID0gcHggKyA2O1xuICAgICAgY29uc3QgYnkgPSBweSArIFRJTEVfU0laRSAtIDk7XG5cbiAgICAgIGcuZmlsbFN0eWxlKDB4MTMxYTIwLCAwLjg1KTtcbiAgICAgIGcuZmlsbFJlY3QoYnggLSAxLCBieSAtIDEsIGJhclcgKyAyLCBiYXJIICsgMik7XG5cbiAgICAgIGNvbnN0IGhDb2xvciA9IGQuaHlnaWVuZSA+PSA3MCA/IDB4NjJkOTg5IDogZC5oeWdpZW5lID49IDQ1ID8gMHhmMGJlNTQgOiAweGU4NWE1YTtcbiAgICAgIGcuZmlsbFN0eWxlKGhDb2xvciwgMSk7XG4gICAgICBnLmZpbGxSZWN0KGJ4LCBieSwgKGJhclcgKiBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIGQuaHlnaWVuZSkpKSAvIDEwMCwgYmFySCk7XG5cbiAgICAgIGlmIChkLnN0YXR1cyA9PT0gJ2Nob2xlcmEnKSB7XG4gICAgICAgIGcubGluZVN0eWxlKDMsIDB4ZmY0YzRjLCAwLjU1ICsgcHVsc2UgKiAwLjQ1KTtcbiAgICAgICAgZy5zdHJva2VSZWN0KHB4ICsgMiwgcHkgKyAyLCBUSUxFX1NJWkUgLSA0LCBUSUxFX1NJWkUgLSA0KTtcbiAgICAgICAgLy8gQ3VyZSBwcm9ncmVzcyByaW5nIGlmIGJlaW5nIHRyZWF0ZWRcbiAgICAgICAgaWYgKGQuY3VyZVByb2dyZXNzID4gMCkge1xuICAgICAgICAgIGcuZmlsbFN0eWxlKDB4NTJlMGUwLCAwLjkpO1xuICAgICAgICAgIGcuZmlsbFJlY3QoYngsIGJ5IC0gNiwgKGJhclcgKiBkLmN1cmVQcm9ncmVzcykgLyAxMDAsIDQpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGQuc3RhdHVzID09PSAnd2FybmluZycpIHtcbiAgICAgICAgZy5saW5lU3R5bGUoMi41LCAweGYyYjU0NCwgMC40NSArIHB1bHNlICogMC40NSk7XG4gICAgICAgIGcuc3Ryb2tlUmVjdChweCArIDMsIHB5ICsgMywgVElMRV9TSVpFIC0gNiwgVElMRV9TSVpFIC0gNik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gRGlzY29ubmVjdGVkIFRleHRpbGUgTWlsbCBpbmRpY2F0b3JcbiAgICBmb3IgKGxldCB5ID0gMDsgeSA8IEdSSURfUk9XUzsgeSsrKSB7XG4gICAgICBmb3IgKGxldCB4ID0gMDsgeCA8IEdSSURfQ09MUzsgeCsrKSB7XG4gICAgICAgIGNvbnN0IHQgPSB0aGlzLnNpbS50aWxlc1t5XVt4XTtcbiAgICAgICAgaWYgKHQuYnVpbGRpbmcgPT09ICd0ZXh0aWxlX21pbGwnICYmICF0Lm1pbGxBY3RpdmUpIHtcbiAgICAgICAgICBnLmxpbmVTdHlsZSgyLCAweGYwYmU1NCwgMC40ICsgcHVsc2UgKiAwLjUpO1xuICAgICAgICAgIGcuc3Ryb2tlUmVjdCh4ICogVElMRV9TSVpFICsgNCwgeSAqIFRJTEVfU0laRSArIDQsIFRJTEVfU0laRSAtIDgsIFRJTEVfU0laRSAtIDgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gSW50ZXJhY3RpdmUgVHV0b3JpYWwgdGFyZ2V0IGhpZ2hsaWdodFxuICAgIGlmIChcbiAgICAgIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmXG4gICAgICAhdGhpcy5zaW0udHV0b3JpYWxDb21wbGV0ZSAmJlxuICAgICAgdGhpcy5zaW0udHV0b3JpYWxTdGVwIDwgVFVUT1JJQUxfU1RFUFMubGVuZ3RoXG4gICAgKSB7XG4gICAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbdGhpcy5zaW0udHV0b3JpYWxTdGVwXTtcbiAgICAgIGcubGluZVN0eWxlKDMsIDB4ZmZlMDgyLCAwLjUgKyBwdWxzZSAqIDAuNSk7XG4gICAgICBmb3IgKGNvbnN0IHRhcmdldCBvZiBzdGVwLnRhcmdldFRpbGVzKSB7XG4gICAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoXG4gICAgICAgICAgdGFyZ2V0LnggKiBUSUxFX1NJWkUgKyA0LFxuICAgICAgICAgIHRhcmdldC55ICogVElMRV9TSVpFICsgNCxcbiAgICAgICAgICBUSUxFX1NJWkUgLSA4LFxuICAgICAgICAgIFRJTEVfU0laRSAtIDgsXG4gICAgICAgICAgNixcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0LiBIb3ZlciBjdXJzb3IgaGlnaGxpZ2h0XG4gICAgaWYgKHRoaXMuaG92ZXJUaWxlICYmIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMuc2ltLmFjdGl2ZVRvb2wgIT09ICdwYW4nKSB7XG4gICAgICBjb25zdCBjaGVjayA9IHRoaXMuc2ltLmNhblBsYWNlKHRoaXMuaG92ZXJUaWxlLngsIHRoaXMuaG92ZXJUaWxlLnksIHRoaXMuc2ltLmFjdGl2ZVRvb2wpO1xuICAgICAgY29uc3QgY29sb3IgPSBjaGVjay5vayA/IDB4N2FlMDliIDogMHhmZjZiNmI7XG4gICAgICBnLmZpbGxTdHlsZShjb2xvciwgMC4yMik7XG4gICAgICBnLmZpbGxSZWN0KHRoaXMuaG92ZXJUaWxlLnggKiBUSUxFX1NJWkUsIHRoaXMuaG92ZXJUaWxlLnkgKiBUSUxFX1NJWkUsIFRJTEVfU0laRSwgVElMRV9TSVpFKTtcbiAgICAgIGcubGluZVN0eWxlKDIuNSwgY29sb3IsIDAuOTUpO1xuICAgICAgZy5zdHJva2VSZWN0KFxuICAgICAgICB0aGlzLmhvdmVyVGlsZS54ICogVElMRV9TSVpFICsgMS41LFxuICAgICAgICB0aGlzLmhvdmVyVGlsZS55ICogVElMRV9TSVpFICsgMS41LFxuICAgICAgICBUSUxFX1NJWkUgLSAzLFxuICAgICAgICBUSUxFX1NJWkUgLSAzLFxuICAgICAgKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IEVkdWNhdGlvblBvcHVwLCBSZWZvcm1EZWYsIFRvb2xJZCwgVHV0b3JpYWxTdGVwIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBHUklEX0NPTFMgPSAxNjtcbmV4cG9ydCBjb25zdCBHUklEX1JPV1MgPSAxMTtcbmV4cG9ydCBjb25zdCBUSUxFX1NJWkUgPSA2NDtcblxuZXhwb3J0IGNvbnN0IENPU1RTOiBSZWNvcmQ8RXhjbHVkZTxUb29sSWQsICdwYW4nIHwgJ2J1bGxkb3plJz4sIG51bWJlcj4gPSB7XG4gIGNvYWxfbWluZTogNjAsXG4gIHRleHRpbGVfbWlsbDogODAsXG4gIHJhaWw6IDEwLFxuICBzZXdlcjogMTIsXG4gIGNsaW5pYzogNzAsXG59O1xuXG5leHBvcnQgY29uc3QgR09BTFMgPSB7XG4gIGluZHVzdHJpYWxPdXRwdXQ6IDEwMCxcbiAgbGl2aW5nU3RhbmRhcmRzOiA4MCxcbiAgcHVibGljSGVhbHRoOiA4MCxcbiAgcmVmb3Jtc1JlcXVpcmVkOiAyLFxufTtcblxuZXhwb3J0IGNvbnN0IElOSVRJQUxfQ09BTF9ERVBPU0lUUzogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlciB9PiA9IFtcbiAgeyB4OiAyLCB5OiAyIH0sXG4gIHsgeDogOCwgeTogMSB9LFxuICB7IHg6IDEzLCB5OiAyIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgSU5JVElBTF9ESVNUUklDVFM6IEFycmF5PHtcbiAgaWQ6IHN0cmluZztcbiAgbmFtZTogc3RyaW5nO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcG9wdWxhdGlvbjogbnVtYmVyO1xuICBpbml0aWFsSHlnaWVuZTogbnVtYmVyO1xufT4gPSBbXG4gIHsgaWQ6ICd3ZXN0JywgbmFtZTogJ1dlc3QgTWlsbHF1YXJ0ZXInLCB4OiAzLCB5OiA2LCBwb3B1bGF0aW9uOiAxNDAsIGluaXRpYWxIeWdpZW5lOiA0MiB9LFxuICB7IGlkOiAnY2VudHJhbCcsIG5hbWU6ICdDZW50cmFsIE1hcmtldCcsIHg6IDgsIHk6IDUsIHBvcHVsYXRpb246IDE5MCwgaW5pdGlhbEh5Z2llbmU6IDQ2IH0sXG4gIHsgaWQ6ICdlYXN0JywgbmFtZTogJ0Vhc3QgV2hhcmYnLCB4OiAxMiwgeTogNiwgcG9wdWxhdGlvbjogMTYwLCBpbml0aWFsSHlnaWVuZTogNDAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBJTklUSUFMX09VVEZBTExTOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+ID0gW1xuICB7IHg6IDQsIHk6IDggfSxcbiAgeyB4OiAxMSwgeTogOCB9LFxuXTtcblxuLy8gUml2ZXIgcnVucyBhbG9uZyB0aGUgYm90dG9tIG9mIHRoZSBtYXAgKHkgPSA5Li4xMCwgcGx1cyBnZW50bGUgYmVuZCBhdCB5ID0gOCBvbiBlZGdlcylcbmV4cG9ydCBmdW5jdGlvbiBpc1dhdGVyVGlsZSh4OiBudW1iZXIsIHk6IG51bWJlcik6IGJvb2xlYW4ge1xuICBpZiAoeSA+PSA5KSByZXR1cm4gdHJ1ZTtcbiAgaWYgKHkgPT09IDggJiYgKHggPD0gMSB8fCB4ID49IDE0KSkgcmV0dXJuIHRydWU7XG4gIHJldHVybiBmYWxzZTtcbn1cblxuZXhwb3J0IGNvbnN0IFJFRk9STVM6IFJlZm9ybURlZltdID0gW1xuICB7XG4gICAgaWQ6ICdwdWJsaWNfaGVhbHRoX2FjdCcsXG4gICAgbmFtZTogJ1B1YmxpYyBIZWFsdGggJiBTYW5pdGF0aW9uIEFjdCcsXG4gICAgY29zdDogMTIwLFxuICAgIGRlc2NyaXB0aW9uOiAnTW9kZXJuaXplcyB1bmRlcmdyb3VuZCBicmljayBzZXdlcnMgYW5kIGZ1bmRzIHRyYWluZWQgbWVkaWNhbCBzdGFmZiBmb3IgdG93biBjbGluaWNzLicsXG4gICAgZWZmZWN0U3VtbWFyeTogJysyMCUgU2V3ZXIgJiBDbGluaWMgSHlnaWVuZSBcdTIwMjIgRmFzdGVyIENob2xlcmEgQ3VyZSBcdTIwMjIgKzEyIExpdmluZycsXG4gICAgaGlzdG9yaWNhbE5vdGU6ICdCcml0YWluXHUyMDE5cyAxODQ4IFB1YmxpYyBIZWFsdGggQWN0IHdhcyB0aGUgZmlyc3QgbWFqb3IgbGF3IHRvIGVtcG93ZXIgdG93bnMgdG8gYnVpbGQgY2xlYW4gd2F0ZXIgYW5kIHNld2VyIHN5c3RlbXMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2hpbGRfc2Nob29saW5nJyxcbiAgICBuYW1lOiAnQ2hpbGQtU2Nob29saW5nIExhd3MnLFxuICAgIGNvc3Q6IDE2MCxcbiAgICBkZXNjcmlwdGlvbjogJ1JlcGxhY2VzIGNoaWxkIGZhY3RvcnkgbGFib3Igd2l0aCBwdWJsaWMgc2Nob29saG91c2VzLCBjcmVhdGluZyBhIGhlYWx0aGllciwgbW9yZSBza2lsbGVkIHdvcmtmb3JjZS4nLFxuICAgIGVmZmVjdFN1bW1hcnk6ICcrMzAlIE1pbGwgT3V0cHV0IEVmZmljaWVuY3kgXHUyMDIyIEJ1aWxkcyBTY2hvb2xob3VzZXMgXHUyMDIyICsyMiBMaXZpbmcnLFxuICAgIGhpc3RvcmljYWxOb3RlOiAnRmFjdG9yeSBBY3RzIGFuZCBjb21wdWxzb3J5IHNjaG9vbGluZyBsYXdzIG1vdmVkIGNoaWxkcmVuIG91dCBvZiBkYW5nZXJvdXMgdGV4dGlsZSBsb29tcyBhbmQgaW50byBjbGFzc3Jvb21zLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NsZWFuX2Fpcl9hY3QnLFxuICAgIG5hbWU6ICdDbGVhbiBBaXIgJiBTbW9rZSBBYmF0ZW1lbnQnLFxuICAgIGNvc3Q6IDE4MCxcbiAgICBkZXNjcmlwdGlvbjogJ1JlcXVpcmVzIGZhY3RvcnkgY2hpbW5leXMgdG8gYnVybiBjb2FsIGNsZWFubHksIGxpZnRpbmcgdGhpY2sgc29vdCBhbmQgcmVzdG9yaW5nIGdvbGRlbiBzdW5saWdodC4nLFxuICAgIGVmZmVjdFN1bW1hcnk6ICctNzUlIEZhY3RvcnkgU29vdCBcdTIwMjIgQ2xlYXJzIFNreSB0byBTdW5saWdodCBcdTIwMjIgKzIwIExpdmluZycsXG4gICAgaGlzdG9yaWNhbE5vdGU6ICdTbW9rZS1hYmF0ZW1lbnQgcmVmb3JtZXJzIHB1c2hlZCBmb3IgY2xlYW5lciBib2lsZXJzIGFuZCBncmVlbiBwYXJrcyB0byBmaWdodCByZXNwaXJhdG9yeSBpbGxuZXNzIGluIG1pbGwgdG93bnMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbGFib3JfcHJvdGVjdGlvbnMnLFxuICAgIG5hbWU6ICdGYWN0b3J5IExhYm9yIFByb3RlY3Rpb25zJyxcbiAgICBjb3N0OiAyMDAsXG4gICAgZGVzY3JpcHRpb246ICdFc3RhYmxpc2hlcyBzYWZlciAxMC1ob3VyIHdvcmtkYXlzLCBtYWNoaW5lIGd1YXJkcywgYW5kIGZhaXIgd2FnZXMgZm9yIGluZHVzdHJpYWwgd29ya2Vycy4nLFxuICAgIGVmZmVjdFN1bW1hcnk6ICcrMjAlIEluZHVzdHJpYWwgU3RhYmlsaXR5IFx1MjAyMiArMTAlIERpc3RyaWN0IEh5Z2llbmUgXHUyMDIyICsyMiBMaXZpbmcnLFxuICAgIGhpc3RvcmljYWxOb3RlOiAnVGVuLUhvdXIgQWN0cyBhbmQgc2FmZXR5IGluc3BlY3Rpb25zIHByb3ZlZCB0aGF0IGZhaXIgd29ya2luZyBjb25kaXRpb25zIHN1c3RhaW5lZCBsb25nLXRlcm0gcHJvZHVjdGl2aXR5LicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcFtdID0gW1xuICB7XG4gICAgaW5kZXg6IDAsXG4gICAgdGFnOiAnU1RFUCAxIE9GIDQnLFxuICAgIHRpdGxlOiAnQnVpbGQgYSBDb2FsIE1pbmUgb24gdGhlIGdsb3dpbmcgQ29hbCBEZXBvc2l0JyxcbiAgICBib2R5OiAnU2VsZWN0IENvYWwgTWluZSAoXHUwMEEzNjApIGJlbG93IGFuZCBjbGljayB0aGUgZ2xvd2luZyBibGFjayBjb2FsIGRlcG9zaXQgaW4gdGhlIG5vcnRod2VzdC4nLFxuICAgIHJlY29tbWVuZGVkVG9vbDogJ2NvYWxfbWluZScsXG4gICAgdGFyZ2V0VGlsZXM6IFt7IHg6IDIsIHk6IDIgfV0sXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMSxcbiAgICB0YWc6ICdTVEVQIDIgT0YgNCcsXG4gICAgdGl0bGU6ICdCdWlsZCBhIFRleHRpbGUgTWlsbCBvbiBvcGVuIGxhbmQgbmVhcmJ5JyxcbiAgICBib2R5OiAnU2VsZWN0IFRleHRpbGUgTWlsbCAoXHUwMEEzODApIGFuZCBwbGFjZSBpdCBvbiBhbnkgb3BlbiBtZWFkb3cgdGlsZVx1MjAxNHN0ZWFtIGVuZ2luZXMgZnJlZSBtaWxscyBmcm9tIHJpdmVyYmFua3MhJyxcbiAgICByZWNvbW1lbmRlZFRvb2w6ICd0ZXh0aWxlX21pbGwnLFxuICAgIHRhcmdldFRpbGVzOiBbeyB4OiA1LCB5OiA0IH0sIHsgeDogNCwgeTogNCB9LCB7IHg6IDUsIHk6IDMgfV0sXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMixcbiAgICB0YWc6ICdTVEVQIDMgT0YgNCcsXG4gICAgdGl0bGU6ICdDbGljayAmIGRyYWcgYSBSYWlsIExpbmUgZnJvbSB0aGUgQ29hbCBNaW5lIHRvIHRoZSBUZXh0aWxlIE1pbGwnLFxuICAgIGJvZHk6ICdTZWxlY3QgUmFpbCBMaW5lIChcdTAwQTMxMCkgYW5kIGRyYWcgdHJhY2tzIHNvIHN0ZWFtIGxvY29tb3RpdmVzIGNhbiBoYXVsIGNvYWwgdG8gcG93ZXIgeW91ciBtaWxsLicsXG4gICAgcmVjb21tZW5kZWRUb29sOiAncmFpbCcsXG4gICAgdGFyZ2V0VGlsZXM6IFtcbiAgICAgIHsgeDogMiwgeTogMyB9LCB7IHg6IDMsIHk6IDMgfSwgeyB4OiA0LCB5OiAzIH0sIHsgeDogNCwgeTogNCB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMyxcbiAgICB0YWc6ICdTVEVQIDQgT0YgNCcsXG4gICAgdGl0bGU6ICdMYXkgU2V3ZXIgUGlwZXMgZnJvbSBXZXN0IE1pbGxxdWFydGVyIHRvIHRoZSBSaXZlciBPdXRmYWxsJyxcbiAgICBib2R5OiAnU2VsZWN0IFNld2VyIFBpcGUgKFx1MDBBMzEyKSBhbmQgZHJhZyB1bmRlcmdyb3VuZCBwaXBlcyB0byBjb25uZWN0IHRoZSB0b3duIGJsb2NrIHRvIHRoZSBzdG9uZSBSaXZlciBPdXRmYWxsLicsXG4gICAgcmVjb21tZW5kZWRUb29sOiAnc2V3ZXInLFxuICAgIHRhcmdldFRpbGVzOiBbXG4gICAgICB7IHg6IDMsIHk6IDcgfSwgeyB4OiA0LCB5OiA3IH0sXG4gICAgXSxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBFRFVDQVRJT05fUE9QVVBTOiBSZWNvcmQ8c3RyaW5nLCBFZHVjYXRpb25Qb3B1cD4gPSB7XG4gIHN0ZWFtX3JhaWw6IHtcbiAgICBpZDogJ3N0ZWFtX3JhaWwnLFxuICAgIGtpY2tlcjogJ0lORFVTVFJJQUwgQlJFQUtUSFJPVUdIJyxcbiAgICB0aXRsZTogJ1N0ZWFtIFBvd2VyICYgUmFpbCBOZXR3b3JrcycsXG4gICAgYm9keTogJ1lvdXIgc3RlYW0gbG9jb21vdGl2ZSBpcyBoYXVsaW5nIGNvYWwgdG8gdGhlIFRleHRpbGUgTWlsbCEgQmVmb3JlIGNvYWwtZmlyZWQgc3RlYW0gZW5naW5lcywgZmFjdG9yaWVzIGhhZCB0byBzaXQgcmlnaHQgbmV4dCB0byBmYXN0LWZsb3dpbmcgcml2ZXJzIHRvIHR1cm4gd2F0ZXJ3aGVlbHMuIE5vdyB5b3UgY2FuIGJ1aWxkIG1pbGxzIGFueXdoZXJlIHJhaWxzIGNhbiByZWFjaC4nLFxuICAgIHRlcm06ICdJbmR1c3RyaWFsaXphdGlvbicsXG4gICAgZGVmaW5pdGlvbjogJ1RoZSBzaGlmdCBmcm9tIG1ha2luZyBnb29kcyBieSBoYW5kIGF0IGhvbWUgdG8gbWFzcy1wcm9kdWNpbmcgdGhlbSBpbiBtYWNoaW5lLXBvd2VyZWQgZmFjdG9yaWVzLicsXG4gICAgaGlzdG9yeTogJ0ltcHJvdmVkIHN0ZWFtIGVuZ2luZXMgKGxpa2UgSmFtZXMgV2F0dFx1MjAxOXMgMTc3NiBkZXNpZ24pIGFuZCBpcm9uIHJhaWx3YXlzIHNocmFuayB0cmF2ZWwgYWNyb3NzIEV1cm9wZSBmcm9tIGRheXMgdG8gaG91cnMuJyxcbiAgfSxcbiAgc2FuaXRhdGlvbjoge1xuICAgIGlkOiAnc2FuaXRhdGlvbicsXG4gICAga2lja2VyOiAnUFVCTElDIEhFQUxUSCBFTkdJTkVFUklORycsXG4gICAgdGl0bGU6ICdVbmRlcmdyb3VuZCBTZXdlcnMgJiBDbGVhbiBEcmFpbmFnZScsXG4gICAgYm9keTogJ1lvdSBjb25uZWN0ZWQgYSByZXNpZGVudGlhbCBkaXN0cmljdCB0byBhIHJpdmVyIG91dGZhbGwhIENhcnJ5aW5nIHdhc3Rld2F0ZXIgYXdheSBpbiBzZWFsZWQgdW5kZXJncm91bmQgcGlwZXMgZHJhbWF0aWNhbGx5IGltcHJvdmVzIGRpc3RyaWN0IEh5Z2llbmUgYW5kIHNoaWVsZHMgZmFtaWxpZXMgZnJvbSBkZWFkbHkgb3V0YnJlYWtzLicsXG4gICAgdGVybTogJ1Nhbml0YXRpb24nLFxuICAgIGRlZmluaXRpb246ICdTeXN0ZW1zIGxpa2Ugc2V3ZXJzLCBjbGVhbiBkcmlua2luZyB3YXRlciwgYW5kIHdhc3RlIHJlbW92YWwgdGhhdCBrZWVwIG5laWdoYm9yaG9vZHMgaHlnaWVuaWMgYW5kIHByZXZlbnQgZGlzZWFzZS4nLFxuICAgIGhpc3Rvcnk6ICdBcyBtaWxsaW9ucyBtb3ZlZCBpbnRvIHBhY2tlZCAxOXRoLWNlbnR1cnkgbWlsbCB0b3ducywgY2l0aWVzIGJ1aWx0IHZhc3QgYnJpY2sgc2V3ZXIgbmV0d29ya3MgdG8gc3RvcCBzZXdhZ2UgZnJvbSBzZWVwaW5nIGludG8gZHJpbmtpbmcgd2VsbHMuJyxcbiAgfSxcbiAgY2hvbGVyYV9vdXRicmVhazoge1xuICAgIGlkOiAnY2hvbGVyYV9vdXRicmVhaycsXG4gICAga2lja2VyOiAnUFVCTElDIEhFQUxUSCBFTUVSR0VOQ1knLFxuICAgIHRpdGxlOiAnQ2hvbGVyYSBPdXRicmVhayEnLFxuICAgIGJvZHk6ICdQb29yIGh5Z2llbmUgaW4gYSBjcm93ZGVkIGRpc3RyaWN0IGhhcyB0cmlnZ2VyZWQgYSBDaG9sZXJhIG91dGJyZWFrISBTaWNrIHdvcmtlcnMgY2Fubm90IHJ1biB0aGUgbWlsbHMsIGN1dHRpbmcgaW5kdXN0cmlhbCBvdXRwdXQgc2hhcnBseS4gQnVpbGQgYSBDbGluaWMgbmVhciB0aGUgYWZmZWN0ZWQgZGlzdHJpY3QgYW5kIGNvbm5lY3QgU2V3ZXIgUGlwZXMgdG8gY3VyZSBpdCBhbmQgcmVzdG9yZSB5b3VyIHdvcmtmb3JjZS4nLFxuICAgIHRlcm06ICdDaG9sZXJhJyxcbiAgICBkZWZpbml0aW9uOiAnQSBkYW5nZXJvdXMgd2F0ZXJib3JuZSBkaXNlYXNlIHRoYXQgc3ByZWFkcyBxdWlja2x5IHdoZW4gZGlydHkgd2FzdGV3YXRlciBjb250YW1pbmF0ZXMgYSB0b3duXHUyMDE5cyBkcmlua2luZyB3YXRlci4nLFxuICAgIGhpc3Rvcnk6ICdJbiAxODU0LCBwaHlzaWNpYW4gSm9obiBTbm93IG1hcHBlZCBhIExvbmRvbiBjaG9sZXJhIG91dGJyZWFrIHRvIGEgc2luZ2xlIGNvbnRhbWluYXRlZCB3YXRlciBwdW1wXHUyMDE0cHJvdmluZyBjbGVhbiB3YXRlciBhbmQgc2V3ZXJzIHNhdmUgbGl2ZXMuJyxcbiAgfSxcbiAgcmVmb3Jtc191bmxvY2tlZDoge1xuICAgIGlkOiAncmVmb3Jtc191bmxvY2tlZCcsXG4gICAga2lja2VyOiAnQ0lWSUMgUkVGT1JNIEFWQUlMQUJMRScsXG4gICAgdGl0bGU6ICdJbnZlc3RpbmcgUHJvZml0cyBpbnRvIExpdmluZyBTdGFuZGFyZHMnLFxuICAgIGJvZHk6ICdZb3VyIGZhY3RvcmllcyBhcmUgZ2VuZXJhdGluZyBzdGVhZHkgcHJvZml0cyAoXHUwMEEzKSEgT3BlbiB0aGUgUmVmb3JtcyBwYW5lbCB0byBpbnZlc3QgaW4gQ2hpbGQtU2Nob29saW5nIExhd3MsIENsZWFuIEFpciwgYW5kIExhYm9yIFByb3RlY3Rpb25zLiBUcnVlIHByb2dyZXNzIG1lYW5zIGJvdGggc3Ryb25nIG91dHB1dCBhbmQgdGhyaXZpbmcsIGhlYWx0aHkgY2l0aXplbnMuJyxcbiAgICB0ZXJtOiAnTGl2aW5nIFN0YW5kYXJkcycsXG4gICAgZGVmaW5pdGlvbjogJ0hvdyBoZWFsdGh5LCBlZHVjYXRlZCwgc2FmZSwgYW5kIGNvbWZvcnRhYmxlIGV2ZXJ5ZGF5IGxpZmUgaXMgZm9yIG9yZGluYXJ5IGZhbWlsaWVzIGluIGEgY29tbXVuaXR5LicsXG4gICAgaGlzdG9yeTogJ0Vhcmx5IGluZHVzdHJpYWwgcHJvZml0cyBzdXJnZWQgZmFzdGVyIHRoYW4gd2FnZXMgb3Igc2FmZXR5XHUyMDE0dW50aWwgcmVmb3JtZXJzIHBhc3NlZCBzY2hvb2xpbmcsIGNsZWFuLWFpciwgYW5kIGxhYm9yIGxhd3MgdGhhdCBsaWZ0ZWQgZXZlcnlkYXkgbGlmZS4nLFxuICB9LFxuICBjbGVhbl9haXI6IHtcbiAgICBpZDogJ2NsZWFuX2FpcicsXG4gICAga2lja2VyOiAnU1VOTElUIFJBSUwgVE9XTicsXG4gICAgdGl0bGU6ICdMaWZ0aW5nIHRoZSBTb290IHdpdGggQ2xlYW4gQWlyIExhd3MnLFxuICAgIGJvZHk6ICdZb3VyIFNtb2tlIEFiYXRlbWVudCBjaGFydGVyIGlzIHRha2luZyBlZmZlY3QhIEZhY3Rvcnkgc21va2VzdGFja3Mgbm93IGJ1cm4gY29hbCBmYXIgbW9yZSBjbGVhbmx5LCBjbGVhcmluZyBkYXJrIHNtb2cgZnJvbSB0aGUgdmFsbGV5IGFuZCBsZXR0aW5nIHdhcm0gc3VubGlnaHQgcmV0dXJuIHRvIHlvdXIgdG93bi4nLFxuICAgIHRlcm06ICdTbW9rZSBBYmF0ZW1lbnQnLFxuICAgIGRlZmluaXRpb246ICdSdWxlcyBhbmQgdGVjaG5vbG9neSB0aGF0IHJlZHVjZSBjb2FsIHNvb3QgYW5kIHNtb2tlIHJlbGVhc2VkIGJ5IGZhY3RvcnkgY2hpbW5leXMgaW50byB0aGUgYWlyIHBlb3BsZSBicmVhdGhlLicsXG4gICAgaGlzdG9yeTogJzE5dGgtY2VudHVyeSBpbmR1c3RyaWFsIGNpdGllcyBzdWZmZXJlZCBoZWF2eSBjb2FsIHNtb2cgdW50aWwgcHVibGljIHByZXNzdXJlIGxlZCB0byBjbGVhbmVyIGZ1cm5hY2VzLCBwYXJrcywgYW5kIGFpci1xdWFsaXR5IGxhd3MuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWV9URVJNUzogQXJyYXk8eyB0ZXJtOiBzdHJpbmc7IGRlZjogc3RyaW5nIH0+ID0gW1xuICB7XG4gICAgdGVybTogJ0luZHVzdHJpYWxpemF0aW9uJyxcbiAgICBkZWY6ICdTd2l0Y2hpbmcgZnJvbSBoYW5kY3JhZnQgd29ya3Nob3BzIHRvIHN0ZWFtLXBvd2VyZWQgZmFjdG9yaWVzIHRoYXQgbWFzcy1wcm9kdWNlIGdvb2RzIGxpa2UgY2xvdGguJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdVcmJhbml6YXRpb24nLFxuICAgIGRlZjogJ1JhcGlkIGdyb3d0aCBvZiB0b3ducyBhbmQgY2l0aWVzIGFzIGZhbWlsaWVzIG1vdmUgZnJvbSBmYXJtcyB0byB3b3JrIGluIG5lYXJieSBtaWxscyBhbmQgbWluZXMuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdTYW5pdGF0aW9uJyxcbiAgICBkZWY6ICdDbGVhbiB3YXRlciBhbmQgdW5kZXJncm91bmQgc2V3ZXIgcGlwZXMgdGhhdCBjYXJyeSB3YXN0ZSBzYWZlbHkgYXdheSBmcm9tIGhvbWVzIHRvIHN0b3AgZGlzZWFzZS4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0Nob2xlcmEnLFxuICAgIGRlZjogJ0EgZmFzdC1zcHJlYWRpbmcgaWxsbmVzcyBjYXVzZWQgYnkgZGlydHkgZHJpbmtpbmcgd2F0ZXI7IHN0b3BwZWQgYnkgY2xpbmljcyBhbmQgcHJvcGVyIHNld2VyIGRyYWluYWdlLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnTGFib3IgUmVmb3JtJyxcbiAgICBkZWY6ICdMYXdzIHRoYXQgZW5kIGNoaWxkIGZhY3RvcnkgbGFib3IsIHJlcXVpcmUgc2Nob29saW5nLCBhbmQgZ3VhcmFudGVlIHNhZmVyIHdvcmtpbmcgaG91cnMuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdMaXZpbmcgU3RhbmRhcmRzJyxcbiAgICBkZWY6ICdUaGUgb3ZlcmFsbCBoZWFsdGgsIGFpciBxdWFsaXR5LCBlZHVjYXRpb24sIGFuZCB3ZWxsLWJlaW5nIG9mIHRoZSBwZW9wbGUgbGl2aW5nIGluIHlvdXIgdG93bi4nLFxuICB9LFxuXTtcbiIsICJpbXBvcnQge1xuICBDT1NUUyxcbiAgR09BTFMsXG4gIEdSSURfQ09MUyxcbiAgR1JJRF9ST1dTLFxuICBJTklUSUFMX0NPQUxfREVQT1NJVFMsXG4gIElOSVRJQUxfRElTVFJJQ1RTLFxuICBJTklUSUFMX09VVEZBTExTLFxuICBSRUZPUk1TLFxuICBUVVRPUklBTF9TVEVQUyxcbiAgaXNXYXRlclRpbGUsXG59IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgdHlwZSB7XG4gIERpc3RyaWN0RGF0YSxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIFJhaWxQYXRoLFxuICBSZWZvcm1JZCxcbiAgU2NyZWVuU3RhdGUsXG4gIFNpbUV2ZW50LFxuICBUaWxlRGF0YSxcbiAgVG9vbElkLFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgRElSUyA9IFtcbiAgeyBkeDogMSwgZHk6IDAgfSxcbiAgeyBkeDogLTEsIGR5OiAwIH0sXG4gIHsgZHg6IDAsIGR5OiAxIH0sXG4gIHsgZHg6IDAsIGR5OiAtMSB9LFxuXTtcblxuZXhwb3J0IGNsYXNzIFRvd25TaW11bGF0aW9uIHtcbiAgcHVibGljIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwdWJsaWMgdGlsZXM6IFRpbGVEYXRhW11bXSA9IFtdO1xuICBwdWJsaWMgZGlzdHJpY3RzOiBEaXN0cmljdERhdGFbXSA9IFtdO1xuICBwdWJsaWMgcmFpbFBhdGhzOiBSYWlsUGF0aFtdID0gW107XG5cbiAgcHVibGljIGZ1bmRzID0gMjYwO1xuICBwdWJsaWMgY29hbCA9IDA7XG4gIHB1YmxpYyBpbmR1c3RyaWFsT3V0cHV0ID0gMDtcbiAgcHVibGljIGxpdmluZ1N0YW5kYXJkcyA9IDM0O1xuICBwdWJsaWMgcHVibGljSGVhbHRoID0gNjY7XG4gIHB1YmxpYyBhaXJRdWFsaXR5ID0gNzg7XG4gIHB1YmxpYyBzdW5saWdodEZhY3RvciA9IDAuMjU7XG5cbiAgcHVibGljIGVuYWN0ZWRSZWZvcm1zID0gbmV3IFNldDxSZWZvcm1JZD4oKTtcbiAgcHVibGljIHNob3duUG9wdXBzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHB1YmxpYyB0dXRvcmlhbFN0ZXAgPSAwO1xuICBwdWJsaWMgdHV0b3JpYWxDb21wbGV0ZSA9IGZhbHNlO1xuICBwdWJsaWMgcGF1c2VkID0gZmFsc2U7XG4gIHB1YmxpYyB2aWN0b3J5QWNrbm93bGVkZ2VkID0gZmFsc2U7XG5cbiAgcHVibGljIGFjdGl2ZVRvb2w6IFRvb2xJZCA9ICdjb2FsX21pbmUnO1xuICBwdWJsaWMgc2V3ZXJPdmVybGF5ID0gZmFsc2U7XG5cbiAgcHVibGljIGVsYXBzZWQgPSAwO1xuICBwcml2YXRlIGVjb25vbXlUaW1lciA9IDA7XG4gIHByaXZhdGUgYmFua3J1cHRjeVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBwZW5kaW5nRXZlbnRzOiBTaW1FdmVudFtdID0gW107XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5yZXNldCgndGl0bGUnKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldChpbml0aWFsU2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICdwbGF5aW5nJyk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gaW5pdGlhbFNjcmVlbjtcbiAgICB0aGlzLmZ1bmRzID0gMjYwO1xuICAgIHRoaXMuY29hbCA9IDA7XG4gICAgdGhpcy5pbmR1c3RyaWFsT3V0cHV0ID0gMDtcbiAgICB0aGlzLmxpdmluZ1N0YW5kYXJkcyA9IDM0O1xuICAgIHRoaXMucHVibGljSGVhbHRoID0gNjY7XG4gICAgdGhpcy5haXJRdWFsaXR5ID0gNzg7XG4gICAgdGhpcy5zdW5saWdodEZhY3RvciA9IDAuMjU7XG4gICAgdGhpcy5lbmFjdGVkUmVmb3Jtcy5jbGVhcigpO1xuICAgIHRoaXMuc2hvd25Qb3B1cHMuY2xlYXIoKTtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgdGhpcy50dXRvcmlhbENvbXBsZXRlID0gZmFsc2U7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnZpY3RvcnlBY2tub3dsZWRnZWQgPSBmYWxzZTtcbiAgICB0aGlzLmFjdGl2ZVRvb2wgPSAnY29hbF9taW5lJztcbiAgICB0aGlzLnNld2VyT3ZlcmxheSA9IGZhbHNlO1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gICAgdGhpcy5lY29ub215VGltZXIgPSAwO1xuICAgIHRoaXMuYmFua3J1cHRjeVRpbWVyID0gMDtcbiAgICB0aGlzLnBlbmRpbmdFdmVudHMgPSBbXTtcbiAgICB0aGlzLnJhaWxQYXRocyA9IFtdO1xuXG4gICAgdGhpcy50aWxlcyA9IFtdO1xuICAgIGZvciAobGV0IHkgPSAwOyB5IDwgR1JJRF9ST1dTOyB5KyspIHtcbiAgICAgIGNvbnN0IHJvdzogVGlsZURhdGFbXSA9IFtdO1xuICAgICAgZm9yIChsZXQgeCA9IDA7IHggPCBHUklEX0NPTFM7IHgrKykge1xuICAgICAgICByb3cucHVzaCh7XG4gICAgICAgICAgeCxcbiAgICAgICAgICB5LFxuICAgICAgICAgIHRlcnJhaW46IGlzV2F0ZXJUaWxlKHgsIHkpID8gJ3dhdGVyJyA6ICdsYW5kJyxcbiAgICAgICAgICBidWlsZGluZzogJ25vbmUnLFxuICAgICAgICAgIGhhc1JhaWw6IGZhbHNlLFxuICAgICAgICAgIGhhc1Nld2VyOiBmYWxzZSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICB0aGlzLnRpbGVzLnB1c2gocm93KTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IGRlcCBvZiBJTklUSUFMX0NPQUxfREVQT1NJVFMpIHtcbiAgICAgIHRoaXMudGlsZXNbZGVwLnldW2RlcC54XS50ZXJyYWluID0gJ2NvYWxfZGVwb3NpdCc7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBvdXQgb2YgSU5JVElBTF9PVVRGQUxMUykge1xuICAgICAgdGhpcy50aWxlc1tvdXQueV1bb3V0LnhdLmJ1aWxkaW5nID0gJ291dGZhbGwnO1xuICAgICAgdGhpcy50aWxlc1tvdXQueV1bb3V0LnhdLmhhc1Nld2VyID0gdHJ1ZTtcbiAgICB9XG5cbiAgICB0aGlzLmRpc3RyaWN0cyA9IElOSVRJQUxfRElTVFJJQ1RTLm1hcCgoZCkgPT4ge1xuICAgICAgdGhpcy50aWxlc1tkLnldW2QueF0uYnVpbGRpbmcgPSAndG93bl9kaXN0cmljdCc7XG4gICAgICB0aGlzLnRpbGVzW2QueV1bZC54XS5kaXN0cmljdElkID0gZC5pZDtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGlkOiBkLmlkLFxuICAgICAgICBuYW1lOiBkLm5hbWUsXG4gICAgICAgIHg6IGQueCxcbiAgICAgICAgeTogZC55LFxuICAgICAgICBwb3B1bGF0aW9uOiBkLnBvcHVsYXRpb24sXG4gICAgICAgIGh5Z2llbmU6IGQuaW5pdGlhbEh5Z2llbmUsXG4gICAgICAgIHNld2VyQ29ubmVjdGVkOiBmYWxzZSxcbiAgICAgICAgY2xpbmljQ291bnQ6IDAsXG4gICAgICAgIHJhaWxDb25uZWN0ZWQ6IGZhbHNlLFxuICAgICAgICBzdGF0dXM6ICdoZWFsdGh5JyxcbiAgICAgICAgb3V0YnJlYWtSaXNrOiAwLFxuICAgICAgICBjdXJlUHJvZ3Jlc3M6IDAsXG4gICAgICB9O1xuICAgIH0pO1xuXG4gICAgdGhpcy5yZWNvbXB1dGVOZXR3b3JrcygpO1xuICB9XG5cbiAgcHVibGljIGRyYWluRXZlbnRzKCk6IFNpbUV2ZW50W10ge1xuICAgIGlmICh0aGlzLnBlbmRpbmdFdmVudHMubGVuZ3RoID09PSAwKSByZXR1cm4gW107XG4gICAgY29uc3QgY29weSA9IHRoaXMucGVuZGluZ0V2ZW50cy5zbGljZSgpO1xuICAgIHRoaXMucGVuZGluZ0V2ZW50cy5sZW5ndGggPSAwO1xuICAgIHJldHVybiBjb3B5O1xuICB9XG5cbiAgcHVibGljIGluQm91bmRzKHg6IG51bWJlciwgeTogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHggPj0gMCAmJiB5ID49IDAgJiYgeCA8IEdSSURfQ09MUyAmJiB5IDwgR1JJRF9ST1dTO1xuICB9XG5cbiAgcHVibGljIGdldFRpbGUoeDogbnVtYmVyLCB5OiBudW1iZXIpOiBUaWxlRGF0YSB8IG51bGwge1xuICAgIGlmICghdGhpcy5pbkJvdW5kcyh4LCB5KSkgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHRoaXMudGlsZXNbeV1beF07XG4gIH1cblxuICBwdWJsaWMgZ2V0RGlzdHJpY3RBdCh4OiBudW1iZXIsIHk6IG51bWJlcik6IERpc3RyaWN0RGF0YSB8IHVuZGVmaW5lZCB7XG4gICAgcmV0dXJuIHRoaXMuZGlzdHJpY3RzLmZpbmQoKGQpID0+IGQueCA9PT0geCAmJiBkLnkgPT09IHkpO1xuICB9XG5cbiAgcHVibGljIGNhblBsYWNlKHg6IG51bWJlciwgeTogbnVtYmVyLCB0b29sOiBUb29sSWQgPSB0aGlzLmFjdGl2ZVRvb2wpOiB7IG9rOiBib29sZWFuOyByZWFzb24/OiBzdHJpbmcgfSB7XG4gICAgY29uc3QgdGlsZSA9IHRoaXMuZ2V0VGlsZSh4LCB5KTtcbiAgICBpZiAoIXRpbGUpIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnT3V0IG9mIGJvdW5kcycgfTtcblxuICAgIGlmICh0b29sID09PSAncGFuJykgcmV0dXJuIHsgb2s6IHRydWUgfTtcblxuICAgIGlmICh0b29sID09PSAnYnVsbGRvemUnKSB7XG4gICAgICBpZiAodGlsZS5idWlsZGluZyA9PT0gJ3Rvd25fZGlzdHJpY3QnIHx8IHRpbGUuYnVpbGRpbmcgPT09ICdvdXRmYWxsJykge1xuICAgICAgICByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ0Nhbm5vdCBkZW1vbGlzaCB0b3duIGJsb2NrcyBvciByaXZlciBvdXRmYWxscycgfTtcbiAgICAgIH1cbiAgICAgIGlmICh0aWxlLmJ1aWxkaW5nICE9PSAnbm9uZScgfHwgdGlsZS5oYXNSYWlsIHx8IHRpbGUuaGFzU2V3ZXIpIHtcbiAgICAgICAgcmV0dXJuIHsgb2s6IHRydWUgfTtcbiAgICAgIH1cbiAgICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnTm90aGluZyB0byBjbGVhciBoZXJlJyB9O1xuICAgIH1cblxuICAgIGNvbnN0IGNvc3QgPSBDT1NUU1t0b29sXTtcbiAgICBpZiAodGhpcy5mdW5kcyA8IGNvc3QpIHtcbiAgICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiBgTmVlZCBcdTAwQTMke2Nvc3R9YCB9O1xuICAgIH1cblxuICAgIGlmICh0b29sID09PSAnY29hbF9taW5lJykge1xuICAgICAgaWYgKHRpbGUudGVycmFpbiAhPT0gJ2NvYWxfZGVwb3NpdCcpIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnTXVzdCBwbGFjZSBvbiBhIENvYWwgRGVwb3NpdCcgfTtcbiAgICAgIGlmICh0aWxlLmJ1aWxkaW5nICE9PSAnbm9uZScpIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnVGlsZSBvY2N1cGllZCcgfTtcbiAgICAgIHJldHVybiB7IG9rOiB0cnVlIH07XG4gICAgfVxuXG4gICAgaWYgKHRvb2wgPT09ICd0ZXh0aWxlX21pbGwnIHx8IHRvb2wgPT09ICdjbGluaWMnKSB7XG4gICAgICBpZiAodGlsZS50ZXJyYWluICE9PSAnbGFuZCcpIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnTXVzdCBwbGFjZSBvbiBvcGVuIGxhbmQnIH07XG4gICAgICBpZiAodGlsZS5idWlsZGluZyAhPT0gJ25vbmUnKSByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ1RpbGUgb2NjdXBpZWQnIH07XG4gICAgICBpZiAodGlsZS5oYXNSYWlsKSByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ0NsZWFyIHJhaWwgZmlyc3QnIH07XG4gICAgICByZXR1cm4geyBvazogdHJ1ZSB9O1xuICAgIH1cblxuICAgIGlmICh0b29sID09PSAncmFpbCcpIHtcbiAgICAgIGlmICh0aWxlLnRlcnJhaW4gPT09ICd3YXRlcicpIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnQ2Fubm90IGxheSByYWlsIG9uIHdhdGVyJyB9O1xuICAgICAgaWYgKHRpbGUuYnVpbGRpbmcgIT09ICdub25lJykgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246ICdQbGFjZSByYWlsIGFkamFjZW50IHRvIGJ1aWxkaW5ncycgfTtcbiAgICAgIGlmICh0aWxlLmhhc1JhaWwpIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnUmFpbCBhbHJlYWR5IGxhaWQnIH07XG4gICAgICByZXR1cm4geyBvazogdHJ1ZSB9O1xuICAgIH1cblxuICAgIGlmICh0b29sID09PSAnc2V3ZXInKSB7XG4gICAgICBpZiAodGlsZS50ZXJyYWluID09PSAnd2F0ZXInKSByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ0Nvbm5lY3QgdG8gdGhlIFJpdmVyIE91dGZhbGwgb24gdGhlIGJhbmsnIH07XG4gICAgICBpZiAodGlsZS5oYXNTZXdlcikgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246ICdTZXdlciBwaXBlIGFscmVhZHkgbGFpZCcgfTtcbiAgICAgIHJldHVybiB7IG9rOiB0cnVlIH07XG4gICAgfVxuXG4gICAgcmV0dXJuIHsgb2s6IGZhbHNlIH07XG4gIH1cblxuICBwdWJsaWMgcGxhY2UoeDogbnVtYmVyLCB5OiBudW1iZXIsIHRvb2w6IFRvb2xJZCA9IHRoaXMuYWN0aXZlVG9vbCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgY2hlY2sgPSB0aGlzLmNhblBsYWNlKHgsIHksIHRvb2wpO1xuICAgIGlmICghY2hlY2sub2spIHJldHVybiBmYWxzZTtcblxuICAgIGNvbnN0IHRpbGUgPSB0aGlzLnRpbGVzW3ldW3hdO1xuXG4gICAgaWYgKHRvb2wgPT09ICdwYW4nKSByZXR1cm4gZmFsc2U7XG5cbiAgICBpZiAodG9vbCA9PT0gJ2J1bGxkb3plJykge1xuICAgICAgbGV0IHJlZnVuZCA9IDA7XG4gICAgICBpZiAodGlsZS5idWlsZGluZyA9PT0gJ2NvYWxfbWluZScpIHtcbiAgICAgICAgdGlsZS5idWlsZGluZyA9ICdub25lJztcbiAgICAgICAgcmVmdW5kID0gTWF0aC5yb3VuZChDT1NUUy5jb2FsX21pbmUgKiAwLjUpO1xuICAgICAgfSBlbHNlIGlmICh0aWxlLmJ1aWxkaW5nID09PSAndGV4dGlsZV9taWxsJykge1xuICAgICAgICB0aWxlLmJ1aWxkaW5nID0gJ25vbmUnO1xuICAgICAgICByZWZ1bmQgPSBNYXRoLnJvdW5kKENPU1RTLnRleHRpbGVfbWlsbCAqIDAuNSk7XG4gICAgICB9IGVsc2UgaWYgKHRpbGUuYnVpbGRpbmcgPT09ICdjbGluaWMnKSB7XG4gICAgICAgIHRpbGUuYnVpbGRpbmcgPSAnbm9uZSc7XG4gICAgICAgIHJlZnVuZCA9IE1hdGgucm91bmQoQ09TVFMuY2xpbmljICogMC41KTtcbiAgICAgIH0gZWxzZSBpZiAodGlsZS5oYXNSYWlsKSB7XG4gICAgICAgIHRpbGUuaGFzUmFpbCA9IGZhbHNlO1xuICAgICAgICByZWZ1bmQgPSBNYXRoLnJvdW5kKENPU1RTLnJhaWwgKiAwLjUpO1xuICAgICAgfSBlbHNlIGlmICh0aWxlLmhhc1Nld2VyKSB7XG4gICAgICAgIHRpbGUuaGFzU2V3ZXIgPSBmYWxzZTtcbiAgICAgICAgcmVmdW5kID0gTWF0aC5yb3VuZChDT1NUUy5zZXdlciAqIDAuNSk7XG4gICAgICB9XG4gICAgICBpZiAocmVmdW5kID4gMCkge1xuICAgICAgICB0aGlzLmZ1bmRzICs9IHJlZnVuZDtcbiAgICAgICAgdGhpcy5yZWNvbXB1dGVOZXR3b3JrcygpO1xuICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICBjb25zdCBjb3N0ID0gQ09TVFNbdG9vbF07XG4gICAgdGhpcy5mdW5kcyAtPSBjb3N0O1xuXG4gICAgaWYgKHRvb2wgPT09ICdjb2FsX21pbmUnKSB7XG4gICAgICB0aWxlLmJ1aWxkaW5nID0gJ2NvYWxfbWluZSc7XG4gICAgfSBlbHNlIGlmICh0b29sID09PSAndGV4dGlsZV9taWxsJykge1xuICAgICAgdGlsZS5idWlsZGluZyA9ICd0ZXh0aWxlX21pbGwnO1xuICAgIH0gZWxzZSBpZiAodG9vbCA9PT0gJ2NsaW5pYycpIHtcbiAgICAgIHRpbGUuYnVpbGRpbmcgPSAnY2xpbmljJztcbiAgICB9IGVsc2UgaWYgKHRvb2wgPT09ICdyYWlsJykge1xuICAgICAgdGlsZS5oYXNSYWlsID0gdHJ1ZTtcbiAgICB9IGVsc2UgaWYgKHRvb2wgPT09ICdzZXdlcicpIHtcbiAgICAgIHRpbGUuaGFzU2V3ZXIgPSB0cnVlO1xuICAgIH1cblxuICAgIHRoaXMucmVjb21wdXRlTmV0d29ya3MoKTtcbiAgICB0aGlzLmNoZWNrVHV0b3JpYWxQcm9ncmVzcygpO1xuICAgIHRoaXMuY2hlY2tNaWxlc3RvbmVQb3B1cHMoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBlbmFjdFJlZm9ybShpZDogUmVmb3JtSWQpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLmVuYWN0ZWRSZWZvcm1zLmhhcyhpZCkpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBkZWYgPSBSRUZPUk1TLmZpbmQoKHIpID0+IHIuaWQgPT09IGlkKTtcbiAgICBpZiAoIWRlZikgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLmZ1bmRzIDwgZGVmLmNvc3QpIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMuZnVuZHMgLT0gZGVmLmNvc3Q7XG4gICAgdGhpcy5lbmFjdGVkUmVmb3Jtcy5hZGQoaWQpO1xuXG4gICAgdGhpcy5wZW5kaW5nRXZlbnRzLnB1c2goe1xuICAgICAgdHlwZTogJ3JlZm9ybV9lbmFjdGVkJyxcbiAgICAgIHRleHQ6IGAke2RlZi5uYW1lfSBlbmFjdGVkIWAsXG4gICAgfSk7XG5cbiAgICBpZiAoaWQgPT09ICdjbGVhbl9haXJfYWN0Jykge1xuICAgICAgdGhpcy5haXJRdWFsaXR5ID0gTWF0aC5taW4oMTAwLCB0aGlzLmFpclF1YWxpdHkgKyAyMik7XG4gICAgICB0aGlzLnRyaWdnZXJQb3B1cE9uY2UoJ2NsZWFuX2FpcicpO1xuICAgIH0gZWxzZSBpZiAoaWQgPT09ICdwdWJsaWNfaGVhbHRoX2FjdCcpIHtcbiAgICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLmRpc3RyaWN0cykge1xuICAgICAgICBkLmh5Z2llbmUgPSBNYXRoLm1pbigxMDAsIGQuaHlnaWVuZSArIDEyKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnJlY29tcHV0ZU1ldHJpY3MoKTtcbiAgICB0aGlzLmNoZWNrV2luTG9zcygpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHNraXBUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsQ29tcGxldGUgPSB0cnVlO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoO1xuICB9XG5cbiAgcHVibGljIGdyYW50RW1lcmdlbmN5QWlkKCk6IHZvaWQge1xuICAgIHRoaXMuZnVuZHMgPSBNYXRoLm1heCh0aGlzLmZ1bmRzICsgMTQwLCAxNDApO1xuICAgIHRoaXMuYmFua3J1cHRjeVRpbWVyID0gMDtcbiAgICBmb3IgKGNvbnN0IGQgb2YgdGhpcy5kaXN0cmljdHMpIHtcbiAgICAgIGQuaHlnaWVuZSA9IE1hdGgubWF4KGQuaHlnaWVuZSwgNDUpO1xuICAgICAgaWYgKGQuc3RhdHVzID09PSAnY2hvbGVyYScpIHtcbiAgICAgICAgZC5zdGF0dXMgPSAnd2FybmluZyc7XG4gICAgICAgIGQub3V0YnJlYWtSaXNrID0gNDA7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMucHVibGljSGVhbHRoID0gTWF0aC5tYXgodGhpcy5wdWJsaWNIZWFsdGgsIDUwKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICB9XG5cbiAgcHVibGljIHJlY29tcHV0ZU5ldHdvcmtzKCk6IHZvaWQge1xuICAgIC8vIDEuIFJlc2V0IGNvbm5lY3Rpb24gZmxhZ3NcbiAgICBjb25zdCBtaW5lczogVGlsZURhdGFbXSA9IFtdO1xuICAgIGNvbnN0IG1pbGxzOiBUaWxlRGF0YVtdID0gW107XG4gICAgY29uc3Qgb3V0ZmFsbHM6IFRpbGVEYXRhW10gPSBbXTtcbiAgICBjb25zdCBjbGluaWNzOiBUaWxlRGF0YVtdID0gW107XG5cbiAgICBmb3IgKGxldCB5ID0gMDsgeSA8IEdSSURfUk9XUzsgeSsrKSB7XG4gICAgICBmb3IgKGxldCB4ID0gMDsgeCA8IEdSSURfQ09MUzsgeCsrKSB7XG4gICAgICAgIGNvbnN0IHQgPSB0aGlzLnRpbGVzW3ldW3hdO1xuICAgICAgICB0Lm1pbmVDb25uZWN0ZWQgPSBmYWxzZTtcbiAgICAgICAgdC5taWxsQWN0aXZlID0gZmFsc2U7XG4gICAgICAgIHQuc2V3ZXJEcmFpbmVkID0gZmFsc2U7XG4gICAgICAgIGlmICh0LmJ1aWxkaW5nID09PSAnY29hbF9taW5lJykgbWluZXMucHVzaCh0KTtcbiAgICAgICAgaWYgKHQuYnVpbGRpbmcgPT09ICd0ZXh0aWxlX21pbGwnKSBtaWxscy5wdXNoKHQpO1xuICAgICAgICBpZiAodC5idWlsZGluZyA9PT0gJ291dGZhbGwnKSBvdXRmYWxscy5wdXNoKHQpO1xuICAgICAgICBpZiAodC5idWlsZGluZyA9PT0gJ2NsaW5pYycpIGNsaW5pY3MucHVzaCh0KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBSYWlsIEJGUyBmcm9tIGFsbCBtaW5lcyBhY3Jvc3MgcmFpbCB0aWxlcyAoYW5kIGRpcmVjdGx5IGFkamFjZW50IGJ1aWxkaW5ncylcbiAgICBjb25zdCByYWlsVmlzaXRlZCA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICAgIGNvbnN0IHJhaWxQYXJlbnQgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nIHwgbnVsbD4oKTtcbiAgICBjb25zdCByYWlsT3JpZ2luTWluZSA9IG5ldyBNYXA8c3RyaW5nLCBUaWxlRGF0YT4oKTtcbiAgICBjb25zdCBxdWV1ZTogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlcjsgbWluZTogVGlsZURhdGEgfT4gPSBbXTtcblxuICAgIGNvbnN0IGtleSA9ICh4OiBudW1iZXIsIHk6IG51bWJlcikgPT4gYCR7eH0sJHt5fWA7XG5cbiAgICBmb3IgKGNvbnN0IG1pbmUgb2YgbWluZXMpIHtcbiAgICAgIGNvbnN0IG1rID0ga2V5KG1pbmUueCwgbWluZS55KTtcbiAgICAgIHJhaWxWaXNpdGVkLmFkZChtayk7XG4gICAgICByYWlsUGFyZW50LnNldChtaywgbnVsbCk7XG4gICAgICByYWlsT3JpZ2luTWluZS5zZXQobWssIG1pbmUpO1xuICAgICAgcXVldWUucHVzaCh7IHg6IG1pbmUueCwgeTogbWluZS55LCBtaW5lIH0pO1xuICAgIH1cblxuICAgIHdoaWxlIChxdWV1ZS5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBjdXIgPSBxdWV1ZS5zaGlmdCgpITtcbiAgICAgIGNvbnN0IGNrID0ga2V5KGN1ci54LCBjdXIueSk7XG4gICAgICBjb25zdCBjdXJUaWxlID0gdGhpcy50aWxlc1tjdXIueV1bY3VyLnhdO1xuXG4gICAgICBmb3IgKGNvbnN0IGRpciBvZiBESVJTKSB7XG4gICAgICAgIGNvbnN0IG54ID0gY3VyLnggKyBkaXIuZHg7XG4gICAgICAgIGNvbnN0IG55ID0gY3VyLnkgKyBkaXIuZHk7XG4gICAgICAgIGlmICghdGhpcy5pbkJvdW5kcyhueCwgbnkpKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgbnQgPSB0aGlzLnRpbGVzW255XVtueF07XG4gICAgICAgIGNvbnN0IG5rID0ga2V5KG54LCBueSk7XG5cbiAgICAgICAgLy8gQnVpbGRpbmdzIGNhbiBjb25uZWN0IHZpYSByYWlsIHRpbGVzIChvciBkaXJlY3RseSBpZiBtaW5lICYgbWlsbCB0b3VjaCByYWlsKVxuICAgICAgICBjb25zdCBjYW5UcmF2ZXJzZSA9XG4gICAgICAgICAgbnQuaGFzUmFpbCB8fFxuICAgICAgICAgIChjdXJUaWxlLmhhc1JhaWwgJiYgKG50LmJ1aWxkaW5nID09PSAndGV4dGlsZV9taWxsJyB8fCBudC5idWlsZGluZyA9PT0gJ3Rvd25fZGlzdHJpY3QnKSkgfHxcbiAgICAgICAgICAoY3VyVGlsZS5idWlsZGluZyA9PT0gJ2NvYWxfbWluZScgJiYgbnQuYnVpbGRpbmcgPT09ICd0ZXh0aWxlX21pbGwnKTtcblxuICAgICAgICBpZiAoIWNhblRyYXZlcnNlKSBjb250aW51ZTtcblxuICAgICAgICBpZiAobnQuYnVpbGRpbmcgPT09ICd0ZXh0aWxlX21pbGwnKSB7XG4gICAgICAgICAgbnQubWlsbEFjdGl2ZSA9IHRydWU7XG4gICAgICAgICAgY3VyLm1pbmUubWluZUNvbm5lY3RlZCA9IHRydWU7XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoIXJhaWxWaXNpdGVkLmhhcyhuaykpIHtcbiAgICAgICAgICByYWlsVmlzaXRlZC5hZGQobmspO1xuICAgICAgICAgIHJhaWxQYXJlbnQuc2V0KG5rLCBjayk7XG4gICAgICAgICAgcmFpbE9yaWdpbk1pbmUuc2V0KG5rLCBjdXIubWluZSk7XG4gICAgICAgICAgLy8gT25seSBjb250aW51ZSBCRlMgdGhyb3VnaCByYWlsIHRpbGVzIChzbyBhIG1pbGwgZG9lc24ndCBhY3QgYXMgYSByYWlsIGJyaWRnZSB1bmxlc3MgaXQgc2hvdWxkbid0KVxuICAgICAgICAgIGlmIChudC5oYXNSYWlsKSB7XG4gICAgICAgICAgICBxdWV1ZS5wdXNoKHsgeDogbngsIHk6IG55LCBtaW5lOiBjdXIubWluZSB9KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBCdWlsZCBjb25jcmV0ZSByYWlsIHBhdGhzIGZvciBhbmltYXRlZCBsb2NvbW90aXZlcyAobWluZSAtPiBtaWxsKVxuICAgIHRoaXMucmFpbFBhdGhzID0gW107XG4gICAgZm9yIChjb25zdCBtaWxsIG9mIG1pbGxzKSB7XG4gICAgICBpZiAoIW1pbGwubWlsbEFjdGl2ZSkgY29udGludWU7XG4gICAgICBjb25zdCBtayA9IGtleShtaWxsLngsIG1pbGwueSk7XG4gICAgICBjb25zdCBvcmlnaW5NaW5lID0gcmFpbE9yaWdpbk1pbmUuZ2V0KG1rKTtcbiAgICAgIGlmICghb3JpZ2luTWluZSkgY29udGludWU7XG4gICAgICBjb25zdCBwdHM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT4gPSBbXTtcbiAgICAgIGxldCB0cmFjZTogc3RyaW5nIHwgbnVsbCB8IHVuZGVmaW5lZCA9IG1rO1xuICAgICAgbGV0IGd1YXJkID0gMDtcbiAgICAgIHdoaWxlICh0cmFjZSAmJiBndWFyZCA8IDEyMCkge1xuICAgICAgICBjb25zdCBbdHgsIHR5XSA9IHRyYWNlLnNwbGl0KCcsJykubWFwKE51bWJlcik7XG4gICAgICAgIHB0cy5wdXNoKHsgeDogdHgsIHk6IHR5IH0pO1xuICAgICAgICB0cmFjZSA9IHJhaWxQYXJlbnQuZ2V0KHRyYWNlKTtcbiAgICAgICAgZ3VhcmQrKztcbiAgICAgIH1cbiAgICAgIHB0cy5yZXZlcnNlKCk7XG4gICAgICBpZiAocHRzLmxlbmd0aCA+PSAyKSB7XG4gICAgICAgIHRoaXMucmFpbFBhdGhzLnB1c2goe1xuICAgICAgICAgIGZyb21YOiBvcmlnaW5NaW5lLngsXG4gICAgICAgICAgZnJvbVk6IG9yaWdpbk1pbmUueSxcbiAgICAgICAgICB0b1g6IG1pbGwueCxcbiAgICAgICAgICB0b1k6IG1pbGwueSxcbiAgICAgICAgICBwb2ludHM6IHB0cyxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gU2V3ZXIgQkZTIGZyb20gYWxsIHJpdmVyIG91dGZhbGxzIGFjcm9zcyBoYXNTZXdlciB0aWxlc1xuICAgIGNvbnN0IHNld2VyVmlzaXRlZCA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICAgIGNvbnN0IHNRdWV1ZTogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlciB9PiA9IFtdO1xuICAgIGZvciAoY29uc3Qgb3V0IG9mIG91dGZhbGxzKSB7XG4gICAgICBjb25zdCBvayA9IGtleShvdXQueCwgb3V0LnkpO1xuICAgICAgc2V3ZXJWaXNpdGVkLmFkZChvayk7XG4gICAgICB0aGlzLnRpbGVzW291dC55XVtvdXQueF0uc2V3ZXJEcmFpbmVkID0gdHJ1ZTtcbiAgICAgIHNRdWV1ZS5wdXNoKHsgeDogb3V0LngsIHk6IG91dC55IH0pO1xuICAgIH1cblxuICAgIHdoaWxlIChzUXVldWUubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgY3VyID0gc1F1ZXVlLnNoaWZ0KCkhO1xuICAgICAgZm9yIChjb25zdCBkaXIgb2YgRElSUykge1xuICAgICAgICBjb25zdCBueCA9IGN1ci54ICsgZGlyLmR4O1xuICAgICAgICBjb25zdCBueSA9IGN1ci55ICsgZGlyLmR5O1xuICAgICAgICBpZiAoIXRoaXMuaW5Cb3VuZHMobngsIG55KSkgY29udGludWU7XG4gICAgICAgIGNvbnN0IG50ID0gdGhpcy50aWxlc1tueV1bbnhdO1xuICAgICAgICBjb25zdCBuayA9IGtleShueCwgbnkpO1xuICAgICAgICBpZiAoc2V3ZXJWaXNpdGVkLmhhcyhuaykpIGNvbnRpbnVlO1xuICAgICAgICBpZiAobnQuaGFzU2V3ZXIpIHtcbiAgICAgICAgICBzZXdlclZpc2l0ZWQuYWRkKG5rKTtcbiAgICAgICAgICBudC5zZXdlckRyYWluZWQgPSB0cnVlO1xuICAgICAgICAgIHNRdWV1ZS5wdXNoKHsgeDogbngsIHk6IG55IH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNC4gVXBkYXRlIGVhY2ggRGlzdHJpY3QncyBzZXdlciwgcmFpbCwgYW5kIGNsaW5pYyBzdGF0dXNcbiAgICBmb3IgKGNvbnN0IGQgb2YgdGhpcy5kaXN0cmljdHMpIHtcbiAgICAgIGNvbnN0IGRUaWxlID0gdGhpcy50aWxlc1tkLnldW2QueF07XG4gICAgICBsZXQgc2V3ZXJPayA9IEJvb2xlYW4oZFRpbGUuc2V3ZXJEcmFpbmVkKTtcbiAgICAgIGxldCByYWlsT2sgPSByYWlsVmlzaXRlZC5oYXMoa2V5KGQueCwgZC55KSk7XG4gICAgICBmb3IgKGNvbnN0IGRpciBvZiBESVJTKSB7XG4gICAgICAgIGNvbnN0IG50ID0gdGhpcy5nZXRUaWxlKGQueCArIGRpci5keCwgZC55ICsgZGlyLmR5KTtcbiAgICAgICAgaWYgKCFudCkgY29udGludWU7XG4gICAgICAgIGlmIChudC5zZXdlckRyYWluZWQpIHNld2VyT2sgPSB0cnVlO1xuICAgICAgICBpZiAocmFpbFZpc2l0ZWQuaGFzKGtleShudC54LCBudC55KSkgJiYgbnQuaGFzUmFpbCkgcmFpbE9rID0gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIGQuc2V3ZXJDb25uZWN0ZWQgPSBzZXdlck9rO1xuICAgICAgZC5yYWlsQ29ubmVjdGVkID0gcmFpbE9rO1xuXG4gICAgICBsZXQgbmVhcmJ5Q2xpbmljcyA9IDA7XG4gICAgICBmb3IgKGNvbnN0IGMgb2YgY2xpbmljcykge1xuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5tYXgoTWF0aC5hYnMoYy54IC0gZC54KSwgTWF0aC5hYnMoYy55IC0gZC55KSk7XG4gICAgICAgIGlmIChkaXN0IDw9IDIpIG5lYXJieUNsaW5pY3MrKztcbiAgICAgIH1cbiAgICAgIGQuY2xpbmljQ291bnQgPSBuZWFyYnlDbGluaWNzO1xuICAgIH1cblxuICAgIHRoaXMucmVjb21wdXRlTWV0cmljcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja1R1dG9yaWFsUHJvZ3Jlc3MoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudHV0b3JpYWxDb21wbGV0ZSkgcmV0dXJuO1xuXG4gICAgbGV0IGhhc01pbmUgPSBmYWxzZTtcbiAgICBsZXQgaGFzTWlsbCA9IGZhbHNlO1xuICAgIGxldCBoYXNBY3RpdmVNaWxsID0gZmFsc2U7XG4gICAgbGV0IGhhc1Nld2VyZWREaXN0cmljdCA9IGZhbHNlO1xuXG4gICAgZm9yIChsZXQgeSA9IDA7IHkgPCBHUklEX1JPV1M7IHkrKykge1xuICAgICAgZm9yIChsZXQgeCA9IDA7IHggPCBHUklEX0NPTFM7IHgrKykge1xuICAgICAgICBjb25zdCB0ID0gdGhpcy50aWxlc1t5XVt4XTtcbiAgICAgICAgaWYgKHQuYnVpbGRpbmcgPT09ICdjb2FsX21pbmUnKSBoYXNNaW5lID0gdHJ1ZTtcbiAgICAgICAgaWYgKHQuYnVpbGRpbmcgPT09ICd0ZXh0aWxlX21pbGwnKSB7XG4gICAgICAgICAgaGFzTWlsbCA9IHRydWU7XG4gICAgICAgICAgaWYgKHQubWlsbEFjdGl2ZSkgaGFzQWN0aXZlTWlsbCA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMuZGlzdHJpY3RzKSB7XG4gICAgICBpZiAoZC5zZXdlckNvbm5lY3RlZCkgaGFzU2V3ZXJlZERpc3RyaWN0ID0gdHJ1ZTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDAgJiYgaGFzTWluZSkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAxO1xuICAgICAgdGhpcy5hY3RpdmVUb29sID0gJ3RleHRpbGVfbWlsbCc7XG4gICAgfVxuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMSAmJiBoYXNNaWxsKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDI7XG4gICAgICB0aGlzLmFjdGl2ZVRvb2wgPSAncmFpbCc7XG4gICAgfVxuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMiAmJiBoYXNBY3RpdmVNaWxsKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDM7XG4gICAgICB0aGlzLmFjdGl2ZVRvb2wgPSAnc2V3ZXInO1xuICAgICAgdGhpcy5zZXdlck92ZXJsYXkgPSB0cnVlO1xuICAgIH1cbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDMgJiYgaGFzU2V3ZXJlZERpc3RyaWN0KSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDQ7XG4gICAgICB0aGlzLnR1dG9yaWFsQ29tcGxldGUgPSB0cnVlO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclBvcHVwT25jZShpZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2hvd25Qb3B1cHMuaGFzKGlkKSkgcmV0dXJuO1xuICAgIHRoaXMuc2hvd25Qb3B1cHMuYWRkKGlkKTtcbiAgICB0aGlzLnBlbmRpbmdFdmVudHMucHVzaCh7IHR5cGU6ICdlZHVfcG9wdXAnLCBwb3B1cElkOiBpZCB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tNaWxlc3RvbmVQb3B1cHMoKTogdm9pZCB7XG4gICAgbGV0IGFueUFjdGl2ZU1pbGwgPSBmYWxzZTtcbiAgICBmb3IgKGxldCB5ID0gMDsgeSA8IEdSSURfUk9XUzsgeSsrKSB7XG4gICAgICBmb3IgKGxldCB4ID0gMDsgeCA8IEdSSURfQ09MUzsgeCsrKSB7XG4gICAgICAgIGlmICh0aGlzLnRpbGVzW3ldW3hdLmJ1aWxkaW5nID09PSAndGV4dGlsZV9taWxsJyAmJiB0aGlzLnRpbGVzW3ldW3hdLm1pbGxBY3RpdmUpIHtcbiAgICAgICAgICBhbnlBY3RpdmVNaWxsID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYW55QWN0aXZlTWlsbCkge1xuICAgICAgdGhpcy50cmlnZ2VyUG9wdXBPbmNlKCdzdGVhbV9yYWlsJyk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZGlzdHJpY3RzLnNvbWUoKGQpID0+IGQuc2V3ZXJDb25uZWN0ZWQpKSB7XG4gICAgICB0aGlzLnRyaWdnZXJQb3B1cE9uY2UoJ3Nhbml0YXRpb24nKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5mdW5kcyA+PSAxNDAgJiYgdGhpcy50dXRvcmlhbENvbXBsZXRlICYmIHRoaXMuZW5hY3RlZFJlZm9ybXMuc2l6ZSA9PT0gMCkge1xuICAgICAgdGhpcy50cmlnZ2VyUG9wdXBPbmNlKCdyZWZvcm1zX3VubG9ja2VkJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgY2xhbXBlZER0ID0gTWF0aC5taW4oTWF0aC5tYXgoZHQsIDApLCAwLjI1KTtcbiAgICB0aGlzLmVsYXBzZWQgKz0gY2xhbXBlZER0O1xuICAgIHRoaXMuZWNvbm9teVRpbWVyICs9IGNsYW1wZWREdDtcblxuICAgIC8vIENvbnRpbnVvdXMgaHlnaWVuZSwgb3V0YnJlYWsgcmlzaywgYW5kIGN1cmUgZHluYW1pY3NcbiAgICB0aGlzLnN0ZXBEaXN0cmljdEhlYWx0aChjbGFtcGVkRHQpO1xuXG4gICAgLy8gRWNvbm9teSBwcm9kdWN0aW9uIHRpY2sgZXZlcnkgMi4wIHNlY29uZHNcbiAgICBpZiAodGhpcy5lY29ub215VGltZXIgPj0gMi4wKSB7XG4gICAgICB0aGlzLmVjb25vbXlUaW1lciAtPSAyLjA7XG4gICAgICB0aGlzLnN0ZXBFY29ub215VGljaygpO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGJhbmtydXB0Y3kgY291bnRkb3duXG4gICAgaWYgKHRoaXMuZnVuZHMgPCAxMCAmJiB0aGlzLmluZHVzdHJpYWxPdXRwdXQgPT09IDApIHtcbiAgICAgIHRoaXMuYmFua3J1cHRjeVRpbWVyICs9IGNsYW1wZWREdDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5iYW5rcnVwdGN5VGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmJhbmtydXB0Y3lUaW1lciAtIGNsYW1wZWREdCAqIDIpO1xuICAgIH1cblxuICAgIHRoaXMucmVjb21wdXRlTWV0cmljcygpO1xuICAgIHRoaXMuY2hlY2tNaWxlc3RvbmVQb3B1cHMoKTtcbiAgICB0aGlzLmNoZWNrV2luTG9zcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwRGlzdHJpY3RIZWFsdGgoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGhhc1B1YmxpY0hlYWx0aEFjdCA9IHRoaXMuZW5hY3RlZFJlZm9ybXMuaGFzKCdwdWJsaWNfaGVhbHRoX2FjdCcpO1xuICAgIGNvbnN0IGhhc0xhYm9yUmVmb3JtID0gdGhpcy5lbmFjdGVkUmVmb3Jtcy5oYXMoJ2xhYm9yX3Byb3RlY3Rpb25zJyk7XG4gICAgY29uc3QgaGFzQ2xlYW5BaXIgPSB0aGlzLmVuYWN0ZWRSZWZvcm1zLmhhcygnY2xlYW5fYWlyX2FjdCcpO1xuXG4gICAgbGV0IGFjdGl2ZU1pbGxzID0gMDtcbiAgICBmb3IgKGxldCB5ID0gMDsgeSA8IEdSSURfUk9XUzsgeSsrKSB7XG4gICAgICBmb3IgKGxldCB4ID0gMDsgeCA8IEdSSURfQ09MUzsgeCsrKSB7XG4gICAgICAgIGlmICh0aGlzLnRpbGVzW3ldW3hdLmJ1aWxkaW5nID09PSAndGV4dGlsZV9taWxsJyAmJiB0aGlzLnRpbGVzW3ldW3hdLm1pbGxBY3RpdmUpIHtcbiAgICAgICAgICBhY3RpdmVNaWxscysrO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQWlyIHF1YWxpdHkgZHJpZnRzIHRvd2FyZCB0YXJnZXQgYmFzZWQgb24gYWN0aXZlIG1pbGxzIGFuZCBDbGVhbiBBaXIgcmVmb3JtXG4gICAgY29uc3Qgc29vdFBlbmFsdHkgPSBhY3RpdmVNaWxscyAqIChoYXNDbGVhbkFpciA/IDMgOiAxMyk7XG4gICAgY29uc3QgdGFyZ2V0QWlyID0gTWF0aC5tYXgoMTgsIE1hdGgubWluKDEwMCwgOTYgLSBzb290UGVuYWx0eSArIChoYXNDbGVhbkFpciA/IDE0IDogMCkpKTtcbiAgICB0aGlzLmFpclF1YWxpdHkgKz0gKHRhcmdldEFpciAtIHRoaXMuYWlyUXVhbGl0eSkgKiBNYXRoLm1pbigxLCBkdCAqIDAuNTUpO1xuXG4gICAgY29uc3Qgb3V0YnJlYWtzQWxsb3dlZCA9IHRoaXMudHV0b3JpYWxDb21wbGV0ZSB8fCB0aGlzLmVsYXBzZWQgPiAzMjtcblxuICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLmRpc3RyaWN0cykge1xuICAgICAgY29uc3Qgc2V3ZXJCb251cyA9IGQuc2V3ZXJDb25uZWN0ZWQgPyAoaGFzUHVibGljSGVhbHRoQWN0ID8gNTYgOiA0NCkgOiAwO1xuICAgICAgY29uc3QgY2xpbmljQm9udXMgPSBNYXRoLm1pbig0MCwgZC5jbGluaWNDb3VudCAqIChoYXNQdWJsaWNIZWFsdGhBY3QgPyAyOCA6IDIyKSk7XG4gICAgICBjb25zdCBsYWJvckJvbnVzID0gaGFzTGFib3JSZWZvcm0gPyAxMCA6IDA7XG4gICAgICBjb25zdCBzbW9nUGVuYWx0eSA9IE1hdGgubWF4KDAsICg3MCAtIHRoaXMuYWlyUXVhbGl0eSkgKiAwLjIyKTtcbiAgICAgIGNvbnN0IHRhcmdldEh5Z2llbmUgPSBNYXRoLm1heChcbiAgICAgICAgMTUsXG4gICAgICAgIE1hdGgubWluKDEwMCwgMzIgKyBzZXdlckJvbnVzICsgY2xpbmljQm9udXMgKyBsYWJvckJvbnVzIC0gc21vZ1BlbmFsdHkpLFxuICAgICAgKTtcblxuICAgICAgLy8gU21vb3RobHkgbW92ZSBoeWdpZW5lIHRvd2FyZCB0YXJnZXRcbiAgICAgIGNvbnN0IHJhdGUgPSBkLmh5Z2llbmUgPCB0YXJnZXRIeWdpZW5lID8gNS41IDogMi42O1xuICAgICAgZC5oeWdpZW5lICs9IE1hdGguc2lnbih0YXJnZXRIeWdpZW5lIC0gZC5oeWdpZW5lKSAqIE1hdGgubWluKE1hdGguYWJzKHRhcmdldEh5Z2llbmUgLSBkLmh5Z2llbmUpLCByYXRlICogZHQpO1xuXG4gICAgICBpZiAoZC5zdGF0dXMgPT09ICdjaG9sZXJhJykge1xuICAgICAgICAvLyBDdXJlIGlmIGNsaW5pYyBuZWFyYnkgb3Igc2V3ZXIgY29ubmVjdGVkXG4gICAgICAgIGNvbnN0IGN1cmVTcGVlZCA9XG4gICAgICAgICAgKGQuY2xpbmljQ291bnQgPiAwID8gKGhhc1B1YmxpY0hlYWx0aEFjdCA/IDMwIDogMjApICogZC5jbGluaWNDb3VudCA6IDApICtcbiAgICAgICAgICAoZC5zZXdlckNvbm5lY3RlZCA/IChoYXNQdWJsaWNIZWFsdGhBY3QgPyAxNCA6IDkpIDogMCk7XG5cbiAgICAgICAgaWYgKGN1cmVTcGVlZCA+IDApIHtcbiAgICAgICAgICBkLmN1cmVQcm9ncmVzcyArPSBjdXJlU3BlZWQgKiBkdDtcbiAgICAgICAgICBpZiAoZC5jdXJlUHJvZ3Jlc3MgPj0gMTAwKSB7XG4gICAgICAgICAgICBkLnN0YXR1cyA9ICdoZWFsdGh5JztcbiAgICAgICAgICAgIGQub3V0YnJlYWtSaXNrID0gMDtcbiAgICAgICAgICAgIGQuY3VyZVByb2dyZXNzID0gMDtcbiAgICAgICAgICAgIGQuaHlnaWVuZSA9IE1hdGgubWF4KGQuaHlnaWVuZSwgNjIpO1xuICAgICAgICAgICAgdGhpcy5wZW5kaW5nRXZlbnRzLnB1c2goe1xuICAgICAgICAgICAgICB0eXBlOiAnb3V0YnJlYWtfY3VyZWQnLFxuICAgICAgICAgICAgICB4OiBkLngsXG4gICAgICAgICAgICAgIHk6IGQueSxcbiAgICAgICAgICAgICAgdGV4dDogYCR7ZC5uYW1lfSBjdXJlZCFgLFxuICAgICAgICAgICAgfSk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGQuY3VyZVByb2dyZXNzID0gTWF0aC5tYXgoMCwgZC5jdXJlUHJvZ3Jlc3MgLSAzICogZHQpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKG91dGJyZWFrc0FsbG93ZWQgJiYgYWN0aXZlTWlsbHMgPiAwKSB7XG4gICAgICAgIGlmIChkLmh5Z2llbmUgPCA0OCkge1xuICAgICAgICAgIGNvbnN0IHJpc2tSYXRlID0gKDUwIC0gZC5oeWdpZW5lKSAqIDAuMjggKyAoZC5zZXdlckNvbm5lY3RlZCA/IDAgOiAyLjIpO1xuICAgICAgICAgIGQub3V0YnJlYWtSaXNrID0gTWF0aC5taW4oMTAwLCBkLm91dGJyZWFrUmlzayArIHJpc2tSYXRlICogZHQpO1xuICAgICAgICAgIGlmIChkLm91dGJyZWFrUmlzayA+PSAxMDApIHtcbiAgICAgICAgICAgIGQuc3RhdHVzID0gJ2Nob2xlcmEnO1xuICAgICAgICAgICAgZC5jdXJlUHJvZ3Jlc3MgPSAwO1xuICAgICAgICAgICAgdGhpcy5wZW5kaW5nRXZlbnRzLnB1c2goe1xuICAgICAgICAgICAgICB0eXBlOiAnb3V0YnJlYWtfc3RhcnQnLFxuICAgICAgICAgICAgICB4OiBkLngsXG4gICAgICAgICAgICAgIHk6IGQueSxcbiAgICAgICAgICAgICAgdGV4dDogYENob2xlcmEgaW4gJHtkLm5hbWV9IWAsXG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIHRoaXMudHJpZ2dlclBvcHVwT25jZSgnY2hvbGVyYV9vdXRicmVhaycpO1xuICAgICAgICAgIH0gZWxzZSBpZiAoZC5vdXRicmVha1Jpc2sgPj0gNTIgJiYgZC5zdGF0dXMgPT09ICdoZWFsdGh5Jykge1xuICAgICAgICAgICAgZC5zdGF0dXMgPSAnd2FybmluZyc7XG4gICAgICAgICAgICB0aGlzLnBlbmRpbmdFdmVudHMucHVzaCh7XG4gICAgICAgICAgICAgIHR5cGU6ICdvdXRicmVha193YXJuaW5nJyxcbiAgICAgICAgICAgICAgeDogZC54LFxuICAgICAgICAgICAgICB5OiBkLnksXG4gICAgICAgICAgICAgIHRleHQ6IGBMb3cgaHlnaWVuZSBpbiAke2QubmFtZX1gLFxuICAgICAgICAgICAgfSk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGQub3V0YnJlYWtSaXNrID0gTWF0aC5tYXgoMCwgZC5vdXRicmVha1Jpc2sgLSAxMCAqIGR0KTtcbiAgICAgICAgICBpZiAoZC5vdXRicmVha1Jpc2sgPCAzMCAmJiBkLnN0YXR1cyA9PT0gJ3dhcm5pbmcnKSB7XG4gICAgICAgICAgICBkLnN0YXR1cyA9ICdoZWFsdGh5JztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0ZXBFY29ub215VGljaygpOiB2b2lkIHtcbiAgICBsZXQgcHJvZHVjZWRDb2FsID0gMDtcbiAgICBjb25zdCBhY3RpdmVNaWxsczogVGlsZURhdGFbXSA9IFtdO1xuXG4gICAgZm9yIChsZXQgeSA9IDA7IHkgPCBHUklEX1JPV1M7IHkrKykge1xuICAgICAgZm9yIChsZXQgeCA9IDA7IHggPCBHUklEX0NPTFM7IHgrKykge1xuICAgICAgICBjb25zdCB0ID0gdGhpcy50aWxlc1t5XVt4XTtcbiAgICAgICAgaWYgKHQuYnVpbGRpbmcgPT09ICdjb2FsX21pbmUnKSB7XG4gICAgICAgICAgcHJvZHVjZWRDb2FsICs9IHQubWluZUNvbm5lY3RlZCA/IDMgOiAxO1xuICAgICAgICB9IGVsc2UgaWYgKHQuYnVpbGRpbmcgPT09ICd0ZXh0aWxlX21pbGwnICYmIHQubWlsbEFjdGl2ZSkge1xuICAgICAgICAgIGFjdGl2ZU1pbGxzLnB1c2godCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAocHJvZHVjZWRDb2FsID4gMCkge1xuICAgICAgdGhpcy5jb2FsID0gTWF0aC5taW4oOTk5LCB0aGlzLmNvYWwgKyBwcm9kdWNlZENvYWwpO1xuICAgIH1cblxuICAgIGNvbnN0IGFjdGl2ZU91dGJyZWFrcyA9IHRoaXMuZGlzdHJpY3RzLmZpbHRlcigoZCkgPT4gZC5zdGF0dXMgPT09ICdjaG9sZXJhJykubGVuZ3RoO1xuICAgIGNvbnN0IHdvcmtmb3JjZUZhY3RvciA9IGFjdGl2ZU91dGJyZWFrcyA+IDAgPyBNYXRoLm1heCgwLjMyLCAxIC0gYWN0aXZlT3V0YnJlYWtzICogMC4zNSkgOiAxLjA7XG4gICAgY29uc3Qgc2Nob29saW5nTXVsdCA9IHRoaXMuZW5hY3RlZFJlZm9ybXMuaGFzKCdjaGlsZF9zY2hvb2xpbmcnKSA/IDEuMyA6IDEuMDtcbiAgICBjb25zdCBsYWJvck11bHQgPSB0aGlzLmVuYWN0ZWRSZWZvcm1zLmhhcygnbGFib3JfcHJvdGVjdGlvbnMnKSA/IDEuMTggOiAxLjA7XG4gICAgY29uc3QgcmFpbERpc3RyaWN0Qm9udXMgPSAxICsgdGhpcy5kaXN0cmljdHMuZmlsdGVyKChkKSA9PiBkLnJhaWxDb25uZWN0ZWQpLmxlbmd0aCAqIDAuMTI7XG5cbiAgICBsZXQgdGlja1Byb2ZpdCA9IDA7XG4gICAgbGV0IHRvdGFsT3V0cHV0ID0gMDtcblxuICAgIGZvciAoY29uc3QgbWlsbCBvZiBhY3RpdmVNaWxscykge1xuICAgICAgaWYgKHRoaXMuY29hbCA+PSAyKSB7XG4gICAgICAgIHRoaXMuY29hbCAtPSAyO1xuICAgICAgICBjb25zdCBtaWxsT3V0cHV0ID0gTWF0aC5yb3VuZCgyOCAqIHNjaG9vbGluZ011bHQgKiBsYWJvck11bHQgKiByYWlsRGlzdHJpY3RCb251cyAqIHdvcmtmb3JjZUZhY3Rvcik7XG4gICAgICAgIGNvbnN0IG1pbGxQcm9maXQgPSBNYXRoLnJvdW5kKDE4ICogc2Nob29saW5nTXVsdCAqIGxhYm9yTXVsdCAqIHJhaWxEaXN0cmljdEJvbnVzICogd29ya2ZvcmNlRmFjdG9yKTtcbiAgICAgICAgdG90YWxPdXRwdXQgKz0gbWlsbE91dHB1dDtcbiAgICAgICAgdGlja1Byb2ZpdCArPSBtaWxsUHJvZml0O1xuICAgICAgICB0aGlzLnBlbmRpbmdFdmVudHMucHVzaCh7XG4gICAgICAgICAgdHlwZTogJ3Byb2ZpdCcsXG4gICAgICAgICAgeDogbWlsbC54LFxuICAgICAgICAgIHk6IG1pbGwueSxcbiAgICAgICAgICBhbW91bnQ6IG1pbGxQcm9maXQsXG4gICAgICAgICAgdGV4dDogYCtcdTAwQTMke21pbGxQcm9maXR9YCxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5pbmR1c3RyaWFsT3V0cHV0ID0gdG90YWxPdXRwdXQ7XG4gICAgdGhpcy5mdW5kcyArPSB0aWNrUHJvZml0O1xuICB9XG5cbiAgcHJpdmF0ZSByZWNvbXB1dGVNZXRyaWNzKCk6IHZvaWQge1xuICAgIGNvbnN0IGFjdGl2ZU91dGJyZWFrcyA9IHRoaXMuZGlzdHJpY3RzLmZpbHRlcigoZCkgPT4gZC5zdGF0dXMgPT09ICdjaG9sZXJhJykubGVuZ3RoO1xuICAgIGNvbnN0IGF2Z0h5Z2llbmUgPVxuICAgICAgdGhpcy5kaXN0cmljdHMucmVkdWNlKChhY2MsIGQpID0+IGFjYyArIGQuaHlnaWVuZSwgMCkgLyBNYXRoLm1heCgxLCB0aGlzLmRpc3RyaWN0cy5sZW5ndGgpO1xuXG4gICAgY29uc3QgcmF3SGVhbHRoID0gYXZnSHlnaWVuZSAqIDAuODUgKyB0aGlzLmFpclF1YWxpdHkgKiAwLjE1IC0gYWN0aXZlT3V0YnJlYWtzICogMjI7XG4gICAgdGhpcy5wdWJsaWNIZWFsdGggPSBNYXRoLnJvdW5kKE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgcmF3SGVhbHRoKSkpO1xuXG4gICAgbGV0IHJlZm9ybUxpdmluZ0JvbnVzID0gMDtcbiAgICBpZiAodGhpcy5lbmFjdGVkUmVmb3Jtcy5oYXMoJ3B1YmxpY19oZWFsdGhfYWN0JykpIHJlZm9ybUxpdmluZ0JvbnVzICs9IDEyO1xuICAgIGlmICh0aGlzLmVuYWN0ZWRSZWZvcm1zLmhhcygnY2hpbGRfc2Nob29saW5nJykpIHJlZm9ybUxpdmluZ0JvbnVzICs9IDIyO1xuICAgIGlmICh0aGlzLmVuYWN0ZWRSZWZvcm1zLmhhcygnY2xlYW5fYWlyX2FjdCcpKSByZWZvcm1MaXZpbmdCb251cyArPSAyMDtcbiAgICBpZiAodGhpcy5lbmFjdGVkUmVmb3Jtcy5oYXMoJ2xhYm9yX3Byb3RlY3Rpb25zJykpIHJlZm9ybUxpdmluZ0JvbnVzICs9IDIyO1xuXG4gICAgY29uc3QgcmF3TGl2aW5nID1cbiAgICAgIHRoaXMucHVibGljSGVhbHRoICogMC40MiArXG4gICAgICB0aGlzLmFpclF1YWxpdHkgKiAwLjIyICtcbiAgICAgIHJlZm9ybUxpdmluZ0JvbnVzICogMC41MiArXG4gICAgICAodGhpcy5pbmR1c3RyaWFsT3V0cHV0ID49IDQwID8gNiA6IDApO1xuICAgIHRoaXMubGl2aW5nU3RhbmRhcmRzID0gTWF0aC5yb3VuZChNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHJhd0xpdmluZykpKTtcblxuICAgIC8vIFN1bmxpZ2h0IGZhY3RvciBkcml2ZXMgdmlzdWFsIHRyYW5zaXRpb24gZnJvbSBkYXJrIHNvb3QgdG8gc3VubGl0IGdvbGRlbiByYWlsIHRvd25cbiAgICBjb25zdCBjbGVhblNjb3JlID0gKHRoaXMuYWlyUXVhbGl0eSAqIDAuNTUgKyB0aGlzLmxpdmluZ1N0YW5kYXJkcyAqIDAuNDUpIC8gMTAwO1xuICAgIGNvbnN0IHRhcmdldFN1biA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIChjbGVhblNjb3JlIC0gMC4zNSkgLyAwLjU1KSk7XG4gICAgdGhpcy5zdW5saWdodEZhY3RvciA9IHRhcmdldFN1bjtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tXaW5Mb3NzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlT3V0YnJlYWtzID0gdGhpcy5kaXN0cmljdHMuZmlsdGVyKChkKSA9PiBkLnN0YXR1cyA9PT0gJ2Nob2xlcmEnKS5sZW5ndGg7XG5cbiAgICBpZiAoXG4gICAgICAhdGhpcy52aWN0b3J5QWNrbm93bGVkZ2VkICYmXG4gICAgICB0aGlzLmluZHVzdHJpYWxPdXRwdXQgPj0gR09BTFMuaW5kdXN0cmlhbE91dHB1dCAmJlxuICAgICAgdGhpcy5saXZpbmdTdGFuZGFyZHMgPj0gR09BTFMubGl2aW5nU3RhbmRhcmRzICYmXG4gICAgICB0aGlzLnB1YmxpY0hlYWx0aCA+PSBHT0FMUy5wdWJsaWNIZWFsdGggJiZcbiAgICAgIHRoaXMuZW5hY3RlZFJlZm9ybXMuc2l6ZSA+PSBHT0FMUy5yZWZvcm1zUmVxdWlyZWQgJiZcbiAgICAgIGFjdGl2ZU91dGJyZWFrcyA9PT0gMFxuICAgICkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgICB0aGlzLnBlbmRpbmdFdmVudHMucHVzaCh7IHR5cGU6ICd2aWN0b3J5JyB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5wdWJsaWNIZWFsdGggPD0gMCB8fCB0aGlzLmJhbmtydXB0Y3lUaW1lciA+PSAyMikge1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5wZW5kaW5nRXZlbnRzLnB1c2goeyB0eXBlOiAnZ2FtZW92ZXInIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3QgYWN0aXZlT3V0YnJlYWtzID0gdGhpcy5kaXN0cmljdHMuZmlsdGVyKChkKSA9PiBkLnN0YXR1cyA9PT0gJ2Nob2xlcmEnKS5sZW5ndGg7XG4gICAgY29uc3Qgc2NvcmUgPSBNYXRoLnJvdW5kKFxuICAgICAgdGhpcy5pbmR1c3RyaWFsT3V0cHV0ICogNSArXG4gICAgICAgIHRoaXMubGl2aW5nU3RhbmRhcmRzICogMTAgK1xuICAgICAgICB0aGlzLnB1YmxpY0hlYWx0aCAqIDggK1xuICAgICAgICB0aGlzLmVuYWN0ZWRSZWZvcm1zLnNpemUgKiAyNTAsXG4gICAgKTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlLFxuICAgICAgbGl2ZXM6IE1hdGgubWF4KDAsIDMgLSBhY3RpdmVPdXRicmVha3MpLFxuICAgICAgZnVuZHM6IHRoaXMuZnVuZHMsXG4gICAgICBjb2FsOiB0aGlzLmNvYWwsXG4gICAgICBpbmR1c3RyaWFsT3V0cHV0OiB0aGlzLmluZHVzdHJpYWxPdXRwdXQsXG4gICAgICBsaXZpbmdTdGFuZGFyZHM6IHRoaXMubGl2aW5nU3RhbmRhcmRzLFxuICAgICAgcHVibGljSGVhbHRoOiB0aGlzLnB1YmxpY0hlYWx0aCxcbiAgICAgIGFpclF1YWxpdHk6IE1hdGgucm91bmQodGhpcy5haXJRdWFsaXR5KSxcbiAgICAgIHN1bmxpZ2h0RmFjdG9yOiBOdW1iZXIodGhpcy5zdW5saWdodEZhY3Rvci50b0ZpeGVkKDIpKSxcbiAgICAgIGVuYWN0ZWRSZWZvcm1zOiBBcnJheS5mcm9tKHRoaXMuZW5hY3RlZFJlZm9ybXMpLFxuICAgICAgYWN0aXZlT3V0YnJlYWtzLFxuICAgICAgdHV0b3JpYWxTdGVwOiB0aGlzLnR1dG9yaWFsU3RlcCxcbiAgICAgIHR1dG9yaWFsQ29tcGxldGU6IHRoaXMudHV0b3JpYWxDb21wbGV0ZSxcbiAgICAgIHBhdXNlZDogdGhpcy5wYXVzZWQsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgdG9vbDogdGhpcy5hY3RpdmVUb29sLFxuICAgICAgICBzZXdlck92ZXJsYXk6IHRoaXMuc2V3ZXJPdmVybGF5LFxuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgRURVQ0FUSU9OX1BPUFVQUyxcbiAgR0xPU1NBUllfVEVSTVMsXG4gIEdPQUxTLFxuICBSRUZPUk1TLFxuICBUVVRPUklBTF9TVEVQUyxcbn0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB0eXBlIHsgVG93blNpbXVsYXRpb24gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBSZWZvcm1JZCwgVG9vbElkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVUlDYWxsYmFja3Mge1xuICBvblN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblNlbGVjdFRvb2w6ICh0b29sOiBUb29sSWQpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlU2V3ZXJWaWV3OiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZVBhdXNlOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IGJvb2xlYW47XG4gIG9uRW5hY3RSZWZvcm06IChpZDogUmVmb3JtSWQpID0+IHZvaWQ7XG4gIG9uU2tpcFR1dG9yaWFsOiAoKSA9PiB2b2lkO1xuICBvbk1vZGFsU3RhdGVDaGFuZ2U6IChvcGVuOiBib29sZWFuKSA9PiB2b2lkO1xuICBvblJlc3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uQ29udGludWVBZnRlclZpY3Rvcnk6ICgpID0+IHZvaWQ7XG4gIG9uRW1lcmdlbmN5QWlkOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVVJIHtcbiAgcHJpdmF0ZSBzaW06IFRvd25TaW11bGF0aW9uO1xuICBwcml2YXRlIGNiOiBVSUNhbGxiYWNrcztcblxuICBwcml2YXRlIHRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkUm9vdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhdEZ1bmRzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGF0Q29hbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhdE91dHB1dDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhdExpdmluZzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhdEhlYWx0aDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhdEFpcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYWxlcnRCYW5uZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGFsZXJ0VGV4dDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxCYW5uZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHR1dG9yaWFsU3RlcFRhZzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxCb2R5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBpbnNwZWN0b3JDYXJkOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBpbnNwZWN0b3JUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaW5zcGVjdG9yQm9keTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU2V3ZXJWaWV3OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZWZvcm1zOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWZvcm1CYWRnZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcGF1c2VJY286IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG11dGVJY286IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgcmVmb3Jtc01vZGFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWZvcm1zTGlzdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ29hbHNNb2RhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ29hbHNDaGVja2xpc3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdsb3NzYXJ5TGlzdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWR1TW9kYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVkdUtpY2tlcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWR1VGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVkdUJvZHk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVkdVRlcm06IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVkdURlZjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWR1SGlzdG9yeTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZW5kTW9kYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVuZEtpY2tlcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZW5kVGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVuZEJvZHk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVuZFN0YXRzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbmRQcmltYXJ5OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbmRTZWNvbmRhcnk6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdG9vbEJ1dHRvbnM6IEhUTUxCdXR0b25FbGVtZW50W10gPSBbXTtcbiAgcHJpdmF0ZSBlZHVRdWV1ZTogc3RyaW5nW10gPSBbXTtcbiAgcHJpdmF0ZSBhY3RpdmVNb2RhbDogJ25vbmUnIHwgJ3JlZm9ybXMnIHwgJ2dvYWxzJyB8ICdlZHUnIHwgJ2VuZCcgPSAnbm9uZSc7XG5cbiAgY29uc3RydWN0b3Ioc2ltOiBUb3duU2ltdWxhdGlvbiwgY2I6IFVJQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5jYiA9IGNiO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgICB0aGlzLmh1ZFJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJvb3QnKSE7XG4gICAgdGhpcy5zdGF0RnVuZHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1mdW5kcycpITtcbiAgICB0aGlzLnN0YXRDb2FsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtY29hbCcpITtcbiAgICB0aGlzLnN0YXRPdXRwdXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1vdXRwdXQnKSE7XG4gICAgdGhpcy5zdGF0TGl2aW5nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtbGl2aW5nJykhO1xuICAgIHRoaXMuc3RhdEhlYWx0aCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LWhlYWx0aCcpITtcbiAgICB0aGlzLnN0YXRBaXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1haXInKSE7XG4gICAgdGhpcy5hbGVydEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhbGVydC1iYW5uZXInKSE7XG4gICAgdGhpcy5hbGVydFRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWxlcnQtdGV4dCcpITtcbiAgICB0aGlzLnR1dG9yaWFsQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLWJhbm5lcicpITtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcFRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1zdGVwLXRhZycpITtcbiAgICB0aGlzLnR1dG9yaWFsVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtdGl0bGUnKSE7XG4gICAgdGhpcy50dXRvcmlhbEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtYm9keScpITtcbiAgICB0aGlzLmluc3BlY3RvckNhcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5zcGVjdG9yLWNhcmQnKSE7XG4gICAgdGhpcy5pbnNwZWN0b3JUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwZWN0b3ItdGl0bGUnKSE7XG4gICAgdGhpcy5pbnNwZWN0b3JCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3BlY3Rvci1ib2R5JykhO1xuICAgIHRoaXMuYnRuU2V3ZXJWaWV3ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zZXdlci12aWV3JykhO1xuICAgIHRoaXMuYnRuUmVmb3JtcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVmb3JtcycpITtcbiAgICB0aGlzLnJlZm9ybUJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlZm9ybS1iYWRnZScpITtcbiAgICB0aGlzLnBhdXNlSWNvID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhdXNlLWljbycpITtcbiAgICB0aGlzLm11dGVJY28gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbXV0ZS1pY28nKSE7XG5cbiAgICB0aGlzLnJlZm9ybXNNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZWZvcm1zLW1vZGFsJykhO1xuICAgIHRoaXMucmVmb3Jtc0xpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVmb3Jtcy1saXN0JykhO1xuICAgIHRoaXMuZ29hbHNNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnb2Fscy1tb2RhbCcpITtcbiAgICB0aGlzLmdvYWxzQ2hlY2tsaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvYWxzLWNoZWNrbGlzdCcpITtcbiAgICB0aGlzLmdsb3NzYXJ5TGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1saXN0JykhO1xuICAgIHRoaXMuZWR1TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZWR1LW1vZGFsJykhO1xuICAgIHRoaXMuZWR1S2lja2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VkdS1raWNrZXInKSE7XG4gICAgdGhpcy5lZHVUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlZHUtdGl0bGUnKSE7XG4gICAgdGhpcy5lZHVCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VkdS1ib2R5JykhO1xuICAgIHRoaXMuZWR1VGVybSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlZHUtdGVybScpITtcbiAgICB0aGlzLmVkdURlZiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlZHUtZGVmJykhO1xuICAgIHRoaXMuZWR1SGlzdG9yeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlZHUtaGlzdG9yeScpITtcbiAgICB0aGlzLmVuZE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1tb2RhbCcpITtcbiAgICB0aGlzLmVuZEtpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQta2lja2VyJykhO1xuICAgIHRoaXMuZW5kVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXRpdGxlJykhO1xuICAgIHRoaXMuZW5kQm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtYm9keScpITtcbiAgICB0aGlzLmVuZFN0YXRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1zdGF0cycpITtcbiAgICB0aGlzLmVuZFByaW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXByaW1hcnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmVuZFNlY29uZGFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtc2Vjb25kYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnBvcHVsYXRlR2xvc3NhcnkoKTtcbiAgICB0aGlzLnVwZGF0ZUNvbnRyb2xIaW50KCk7XG4gICAgdGhpcy5zeW5jKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUNvbnRyb2xIaW50KCk6IHZvaWQge1xuICAgIGNvbnN0IGhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29udHJvbC1oaW50Jyk7XG4gICAgaWYgKCFoaW50KSByZXR1cm47XG4gICAgY29uc3QgaXNUb3VjaCA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICBoaW50LnRleHRDb250ZW50ID0gaXNUb3VjaFxuICAgICAgPyAnVGFwIHRvIHBsYWNlIGJ1aWxkaW5ncyBcdTIwMjIgRHJhZyB0byBsYXkgcmFpbHMgJiBzZXdlcnMgXHUyMDIyIFVzZSBJbnNwZWN0L1BhbiB0byBzY3JvbGwnXG4gICAgICA6ICdDbGljayBvciBkcmFnIHRvIGxheSByYWlscyAmIHNld2VycyBcdTIwMjIgUmlnaHQtZHJhZyBvciBXQVNEIHRvIHBhbiBcdTIwMjIgV2hlZWwgdG8gem9vbSc7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXJ0LWJ0bicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25TdGFydCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy50b29sQnV0dG9ucyA9IEFycmF5LmZyb20oZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy50b29sLWJ0bltkYXRhLXRvb2xdJykpO1xuICAgIGZvciAoY29uc3QgYnRuIG9mIHRoaXMudG9vbEJ1dHRvbnMpIHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgdG9vbCA9IGJ0bi5kYXRhc2V0LnRvb2wgYXMgVG9vbElkO1xuICAgICAgICBpZiAodG9vbCkgdGhpcy5jYi5vblNlbGVjdFRvb2wodG9vbCk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmJ0blNld2VyVmlldy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25Ub2dnbGVTZXdlclZpZXcoKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wYXVzZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25Ub2dnbGVQYXVzZSgpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuY2Iub25Ub2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLm11dGVJY28udGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlZm9ybXMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLm9wZW5SZWZvcm1zTW9kYWwoKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlZm9ybXMtY2xvc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNsb3NlTW9kYWxzKCkpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ29hbHMnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLm9wZW5Hb2Fsc01vZGFsKCkpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnb2Fscy1jbG9zZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2xvc2VNb2RhbHMoKSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtc2tpcC1idG4nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uU2tpcFR1dG9yaWFsKCk7XG4gICAgICB0aGlzLnN5bmMoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwZWN0b3ItY2xvc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmhpZGVJbnNwZWN0b3IoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlZHUtY29udGludWUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNsb3NlRWR1TW9kYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZW5kUHJpbWFyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbHMoKTtcbiAgICAgIHRoaXMuY2Iub25SZXN0YXJ0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVuZFNlY29uZGFyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbHMoKTtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICd2aWN0b3J5Jykge1xuICAgICAgICB0aGlzLmNiLm9uQ29udGludWVBZnRlclZpY3RvcnkoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuY2Iub25FbWVyZ2VuY3lBaWQoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcG9wdWxhdGVHbG9zc2FyeSgpOiB2b2lkIHtcbiAgICB0aGlzLmdsb3NzYXJ5TGlzdC5pbm5lckhUTUwgPSBHTE9TU0FSWV9URVJNUy5tYXAoXG4gICAgICAoZykgPT4gYDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1pdGVtXCI+PHN0cm9uZz4ke2cudGVybX08L3N0cm9uZz4ke2cuZGVmfTwvZGl2PmAsXG4gICAgKS5qb2luKCcnKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZEljb24obXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVJY28udGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gIH1cblxuICBwdWJsaWMgc2hvd0luc3BlY3Rvcih0aXRsZTogc3RyaW5nLCBodG1sOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmluc3BlY3RvclRpdGxlLnRleHRDb250ZW50ID0gdGl0bGU7XG4gICAgdGhpcy5pbnNwZWN0b3JCb2R5LmlubmVySFRNTCA9IGh0bWw7XG4gICAgdGhpcy5pbnNwZWN0b3JDYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIGhpZGVJbnNwZWN0b3IoKTogdm9pZCB7XG4gICAgdGhpcy5pbnNwZWN0b3JDYXJkLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHF1ZXVlRWR1Y2F0aW9uUG9wdXAoaWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICghRURVQ0FUSU9OX1BPUFVQU1tpZF0pIHJldHVybjtcbiAgICBpZiAodGhpcy5lZHVRdWV1ZS5pbmNsdWRlcyhpZCkpIHJldHVybjtcbiAgICB0aGlzLmVkdVF1ZXVlLnB1c2goaWQpO1xuICAgIGlmICh0aGlzLmFjdGl2ZU1vZGFsID09PSAnbm9uZScpIHtcbiAgICAgIHRoaXMuc2hvd05leHRFZHVQb3B1cCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2hvd05leHRFZHVQb3B1cCgpOiB2b2lkIHtcbiAgICBjb25zdCBpZCA9IHRoaXMuZWR1UXVldWUuc2hpZnQoKTtcbiAgICBpZiAoIWlkKSByZXR1cm47XG4gICAgY29uc3QgZGF0YSA9IEVEVUNBVElPTl9QT1BVUFNbaWRdO1xuICAgIGlmICghZGF0YSkgcmV0dXJuO1xuXG4gICAgdGhpcy5lZHVLaWNrZXIudGV4dENvbnRlbnQgPSBkYXRhLmtpY2tlcjtcbiAgICB0aGlzLmVkdVRpdGxlLnRleHRDb250ZW50ID0gZGF0YS50aXRsZTtcbiAgICB0aGlzLmVkdUJvZHkudGV4dENvbnRlbnQgPSBkYXRhLmJvZHk7XG4gICAgdGhpcy5lZHVUZXJtLnRleHRDb250ZW50ID0gZGF0YS50ZXJtO1xuICAgIHRoaXMuZWR1RGVmLnRleHRDb250ZW50ID0gZGF0YS5kZWZpbml0aW9uO1xuICAgIHRoaXMuZWR1SGlzdG9yeS50ZXh0Q29udGVudCA9IGRhdGEuaGlzdG9yeTtcblxuICAgIHRoaXMuYWN0aXZlTW9kYWwgPSAnZWR1JztcbiAgICB0aGlzLmVkdU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuY2Iub25Nb2RhbFN0YXRlQ2hhbmdlKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbG9zZUVkdU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuZWR1TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5hY3RpdmVNb2RhbCA9ICdub25lJztcbiAgICBpZiAodGhpcy5lZHVRdWV1ZS5sZW5ndGggPiAwKSB7XG4gICAgICB0aGlzLnNob3dOZXh0RWR1UG9wdXAoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jYi5vbk1vZGFsU3RhdGVDaGFuZ2UoZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBvcGVuUmVmb3Jtc01vZGFsKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMucmVuZGVyUmVmb3Jtc0xpc3QoKTtcbiAgICB0aGlzLnJlZm9ybXNNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsID0gJ3JlZm9ybXMnO1xuICAgIHRoaXMuY2Iub25Nb2RhbFN0YXRlQ2hhbmdlKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJSZWZvcm1zTGlzdCgpOiB2b2lkIHtcbiAgICB0aGlzLnJlZm9ybXNMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgZGVmIG9mIFJFRk9STVMpIHtcbiAgICAgIGNvbnN0IGVuYWN0ZWQgPSB0aGlzLnNpbS5lbmFjdGVkUmVmb3Jtcy5oYXMoZGVmLmlkKTtcbiAgICAgIGNvbnN0IGNhbkFmZm9yZCA9IHRoaXMuc2ltLmZ1bmRzID49IGRlZi5jb3N0O1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSBgcmVmb3JtLWNhcmQke2VuYWN0ZWQgPyAnIGVuYWN0ZWQnIDogJyd9YDtcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxoMz4ke2RlZi5uYW1lfTwvaDM+XG4gICAgICAgICAgPHAgY2xhc3M9XCJyZWZvcm0tZGVzY1wiPiR7ZGVmLmRlc2NyaXB0aW9ufTwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicmVmb3JtLWVmZmVjdFwiPiR7ZGVmLmVmZmVjdFN1bW1hcnl9PC9kaXY+XG4gICAgICAgICAgPHAgY2xhc3M9XCJyZWZvcm0tbm90ZVwiPiR7ZGVmLmhpc3RvcmljYWxOb3RlfTwvcD5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJyZWZvcm0tYWN0aW9uLXJvd1wiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwibW9ub1wiIHN0eWxlPVwiY29sb3I6IHZhcigtLWJyYXNzLWJyaWdodCk7IGZvbnQtc2l6ZTogMTRweDtcIj5cdTAwQTMke2RlZi5jb3N0fTwvc3Bhbj5cbiAgICAgICAgICAke1xuICAgICAgICAgICAgZW5hY3RlZFxuICAgICAgICAgICAgICA/ICc8c3BhbiBjbGFzcz1cImVuYWN0ZWQtc3RhbXBcIj5FTkFDVEVEIFx1MjcxMzwvc3Bhbj4nXG4gICAgICAgICAgICAgIDogYDxidXR0b24gY2xhc3M9XCJidG4tcHJpbWFyeVwiIHR5cGU9XCJidXR0b25cIiAke2NhbkFmZm9yZCA/ICcnIDogJ2Rpc2FibGVkIHN0eWxlPVwib3BhY2l0eTowLjQ1O2N1cnNvcjpub3QtYWxsb3dlZDtcIid9PkVuYWN0IExhdzwvYnV0dG9uPmBcbiAgICAgICAgICB9XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICAgIGlmICghZW5hY3RlZCkge1xuICAgICAgICBjb25zdCBidG4gPSBjYXJkLnF1ZXJ5U2VsZWN0b3IoJ2J1dHRvbicpO1xuICAgICAgICBidG4/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuY2Iub25FbmFjdFJlZm9ybShkZWYuaWQpO1xuICAgICAgICAgIHRoaXMucmVuZGVyUmVmb3Jtc0xpc3QoKTtcbiAgICAgICAgICB0aGlzLnN5bmMoKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICB0aGlzLnJlZm9ybXNMaXN0LmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBvcGVuR29hbHNNb2RhbCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmVPdXRicmVha3MgPSB0aGlzLnNpbS5kaXN0cmljdHMuZmlsdGVyKChkKSA9PiBkLnN0YXR1cyA9PT0gJ2Nob2xlcmEnKS5sZW5ndGg7XG4gICAgY29uc3QgaXRlbXMgPSBbXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiBgSW5kdXN0cmlhbCBPdXRwdXQgXHUyMjY1ICR7R09BTFMuaW5kdXN0cmlhbE91dHB1dH1gLFxuICAgICAgICB2YWw6IGAke3RoaXMuc2ltLmluZHVzdHJpYWxPdXRwdXR9LyR7R09BTFMuaW5kdXN0cmlhbE91dHB1dH1gLFxuICAgICAgICBkb25lOiB0aGlzLnNpbS5pbmR1c3RyaWFsT3V0cHV0ID49IEdPQUxTLmluZHVzdHJpYWxPdXRwdXQsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBsYWJlbDogYExpdmluZyBTdGFuZGFyZHMgXHUyMjY1ICR7R09BTFMubGl2aW5nU3RhbmRhcmRzfSVgLFxuICAgICAgICB2YWw6IGAke3RoaXMuc2ltLmxpdmluZ1N0YW5kYXJkc30lYCxcbiAgICAgICAgZG9uZTogdGhpcy5zaW0ubGl2aW5nU3RhbmRhcmRzID49IEdPQUxTLmxpdmluZ1N0YW5kYXJkcyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiBgUHVibGljIEhlYWx0aCBcdTIyNjUgJHtHT0FMUy5wdWJsaWNIZWFsdGh9JWAsXG4gICAgICAgIHZhbDogYCR7dGhpcy5zaW0ucHVibGljSGVhbHRofSVgLFxuICAgICAgICBkb25lOiB0aGlzLnNpbS5wdWJsaWNIZWFsdGggPj0gR09BTFMucHVibGljSGVhbHRoLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6IGBQdWJsaWMgUmVmb3JtcyBcdTIyNjUgJHtHT0FMUy5yZWZvcm1zUmVxdWlyZWR9YCxcbiAgICAgICAgdmFsOiBgJHt0aGlzLnNpbS5lbmFjdGVkUmVmb3Jtcy5zaXplfS8ke0dPQUxTLnJlZm9ybXNSZXF1aXJlZH1gLFxuICAgICAgICBkb25lOiB0aGlzLnNpbS5lbmFjdGVkUmVmb3Jtcy5zaXplID49IEdPQUxTLnJlZm9ybXNSZXF1aXJlZCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnWmVybyBDaG9sZXJhIE91dGJyZWFrcycsXG4gICAgICAgIHZhbDogYWN0aXZlT3V0YnJlYWtzID09PSAwID8gJ0NsZWFyJyA6IGAke2FjdGl2ZU91dGJyZWFrc30gQWN0aXZlYCxcbiAgICAgICAgZG9uZTogYWN0aXZlT3V0YnJlYWtzID09PSAwLFxuICAgICAgfSxcbiAgICBdO1xuICAgIHRoaXMuZ29hbHNDaGVja2xpc3QuaW5uZXJIVE1MID0gaXRlbXNcbiAgICAgIC5tYXAoXG4gICAgICAgIChpdCkgPT5cbiAgICAgICAgICBgPGRpdiBjbGFzcz1cImdvYWwtaXRlbSR7aXQuZG9uZSA/ICcgZG9uZScgOiAnJ31cIj48c3Bhbj4ke2l0LmRvbmUgPyAnXHUyNzEzICcgOiAnXHUyNUNCICd9JHtpdC5sYWJlbH08L3NwYW4+PHN0cm9uZyBjbGFzcz1cIm1vbm9cIj4ke2l0LnZhbH08L3N0cm9uZz48L2Rpdj5gLFxuICAgICAgKVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgdGhpcy5nb2Fsc01vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuYWN0aXZlTW9kYWwgPSAnZ29hbHMnO1xuICAgIHRoaXMuY2Iub25Nb2RhbFN0YXRlQ2hhbmdlKHRydWUpO1xuICB9XG5cbiAgcHVibGljIHNob3dFbmRTY3JlZW4odHlwZTogJ3ZpY3RvcnknIHwgJ2dhbWVvdmVyJyk6IHZvaWQge1xuICAgIHRoaXMuY2xvc2VNb2RhbHMoKTtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsID0gJ2VuZCc7XG4gICAgaWYgKHR5cGUgPT09ICd2aWN0b3J5Jykge1xuICAgICAgdGhpcy5lbmRLaWNrZXIudGV4dENvbnRlbnQgPSAnVE9XTiBDSFJPTklDTEUgXHUyMDE0IFZJQ1RPUlknO1xuICAgICAgdGhpcy5lbmRUaXRsZS50ZXh0Q29udGVudCA9ICdBIFRocml2aW5nLCBTdW5saXQgUmFpbCBUb3duISc7XG4gICAgICB0aGlzLmVuZEJvZHkudGV4dENvbnRlbnQgPVxuICAgICAgICAnWW91IHByb3ZlZCB0aGF0IHN0ZWFtLXBvd2VyZWQgaW5kdXN0cnkgYW5kIHB1YmxpYyB3ZWxsLWJlaW5nIGJlbG9uZyB0b2dldGhlci4gWW91ciByYWlsIG5ldHdvcmsgZnVlbHMgcHJvc3Blcml0eSB3aGlsZSBzZXdlcnMsIGNsaW5pY3MsIGNsZWFuIGFpciwgYW5kIHNjaG9vbHMgbGlmdGVkIGxpdmluZyBzdGFuZGFyZHMgYWNyb3NzIHRoZSB2YWxsZXkuJztcbiAgICAgIHRoaXMuZW5kU2Vjb25kYXJ5LnRleHRDb250ZW50ID0gJ0tlZXAgQnVpbGRpbmcnO1xuICAgICAgdGhpcy5lbmRQcmltYXJ5LnRleHRDb250ZW50ID0gJ1BsYXkgQWdhaW4nO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVuZEtpY2tlci50ZXh0Q29udGVudCA9ICdDSVZJQyBDUklTSVMnO1xuICAgICAgdGhpcy5lbmRUaXRsZS50ZXh0Q29udGVudCA9ICdUb3duIE92ZXJ3aGVsbWVkIGJ5IENyaXNpcyc7XG4gICAgICB0aGlzLmVuZEJvZHkudGV4dENvbnRlbnQgPVxuICAgICAgICB0aGlzLnNpbS5wdWJsaWNIZWFsdGggPD0gMFxuICAgICAgICAgID8gJ1VuY2hlY2tlZCBjaG9sZXJhIG91dGJyZWFrcyBvdmVyd2hlbG1lZCB0aGUgdG93blx1MjAxOXMgd29ya2ZvcmNlIGFuZCBwdWJsaWMgaGVhbHRoLiBOZXh0IHRpbWUsIGNvbm5lY3QgU2V3ZXIgUGlwZXMgdG8gdGhlIFJpdmVyIE91dGZhbGxzIGVhcmx5IGFuZCBidWlsZCBDbGluaWNzIG5lYXIgY3Jvd2RlZCBkaXN0cmljdHMhJ1xuICAgICAgICAgIDogJ1RoZSB0b3duIHRyZWFzdXJ5IHJhbiBkcnkgd2l0aCBubyBhY3RpdmUgbWlsbHMgc3VwcGx5aW5nIGluY29tZS4gV2lyZSBhIENvYWwgTWluZSB0byBhIFRleHRpbGUgTWlsbCB2aWEgUmFpbCBMaW5lIGVhcmx5IHRvIGJ1aWxkIHN0ZWFkeSBwcm9maXRzLic7XG4gICAgICB0aGlzLmVuZFNlY29uZGFyeS50ZXh0Q29udGVudCA9ICdFbWVyZ2VuY3kgQWlkICgrXHUwMEEzMTQwKSc7XG4gICAgICB0aGlzLmVuZFByaW1hcnkudGV4dENvbnRlbnQgPSAnUmVzdGFydCBUb3duJztcbiAgICB9XG5cbiAgICB0aGlzLmVuZFN0YXRzLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJlbmQtc3RhdFwiPjxzcGFuPkluZHVzdHJpYWwgT3V0cHV0PC9zcGFuPjxzdHJvbmc+JHt0aGlzLnNpbS5pbmR1c3RyaWFsT3V0cHV0fTwvc3Ryb25nPjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImVuZC1zdGF0XCI+PHNwYW4+TGl2aW5nIFN0YW5kYXJkczwvc3Bhbj48c3Ryb25nPiR7dGhpcy5zaW0ubGl2aW5nU3RhbmRhcmRzfSU8L3N0cm9uZz48L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJlbmQtc3RhdFwiPjxzcGFuPlB1YmxpYyBIZWFsdGg8L3NwYW4+PHN0cm9uZz4ke3RoaXMuc2ltLnB1YmxpY0hlYWx0aH0lPC9zdHJvbmc+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiZW5kLXN0YXRcIj48c3Bhbj5SZWZvcm1zIEVuYWN0ZWQ8L3NwYW4+PHN0cm9uZz4ke3RoaXMuc2ltLmVuYWN0ZWRSZWZvcm1zLnNpemV9LzQ8L3N0cm9uZz48L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy5lbmRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNiLm9uTW9kYWxTdGF0ZUNoYW5nZSh0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyBjbG9zZU1vZGFscygpOiB2b2lkIHtcbiAgICB0aGlzLnJlZm9ybXNNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmdvYWxzTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5lZHVNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVuZE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuYWN0aXZlTW9kYWwgPSAnbm9uZSc7XG4gICAgdGhpcy5jYi5vbk1vZGFsU3RhdGVDaGFuZ2UoZmFsc2UpO1xuICB9XG5cbiAgcHVibGljIHN5bmMoKTogdm9pZCB7XG4gICAgY29uc3QgaXNUaXRsZSA9IHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNUaXRsZSk7XG4gICAgdGhpcy5odWRSb290LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzVGl0bGUpO1xuXG4gICAgaWYgKGlzVGl0bGUpIHJldHVybjtcblxuICAgIHRoaXMuc3RhdEZ1bmRzLnRleHRDb250ZW50ID0gYFx1MDBBMyR7dGhpcy5zaW0uZnVuZHN9YDtcbiAgICB0aGlzLnN0YXRGdW5kcy5jbGFzc05hbWUgPSBgc3RhdC12YWx1ZSBtb25vICR7dGhpcy5zaW0uZnVuZHMgPCA0MCA/ICd3YXJuJyA6ICdnb29kJ31gO1xuXG4gICAgdGhpcy5zdGF0Q29hbC50ZXh0Q29udGVudCA9IGAke3RoaXMuc2ltLmNvYWx9YDtcbiAgICB0aGlzLnN0YXRPdXRwdXQudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNpbS5pbmR1c3RyaWFsT3V0cHV0fS8ke0dPQUxTLmluZHVzdHJpYWxPdXRwdXR9YDtcbiAgICB0aGlzLnN0YXRPdXRwdXQuY2xhc3NOYW1lID0gYHN0YXQtdmFsdWUgbW9ubyAke3RoaXMuc2ltLmluZHVzdHJpYWxPdXRwdXQgPj0gR09BTFMuaW5kdXN0cmlhbE91dHB1dCA/ICdnb29kJyA6ICcnfWA7XG5cbiAgICB0aGlzLnN0YXRMaXZpbmcudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNpbS5saXZpbmdTdGFuZGFyZHN9JWA7XG4gICAgdGhpcy5zdGF0TGl2aW5nLmNsYXNzTmFtZSA9IGBzdGF0LXZhbHVlIG1vbm8gJHtcbiAgICAgIHRoaXMuc2ltLmxpdmluZ1N0YW5kYXJkcyA+PSBHT0FMUy5saXZpbmdTdGFuZGFyZHMgPyAnZ29vZCcgOiB0aGlzLnNpbS5saXZpbmdTdGFuZGFyZHMgPCA0NSA/ICd3YXJuJyA6ICcnXG4gICAgfWA7XG5cbiAgICB0aGlzLnN0YXRIZWFsdGgudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNpbS5wdWJsaWNIZWFsdGh9JWA7XG4gICAgdGhpcy5zdGF0SGVhbHRoLmNsYXNzTmFtZSA9IGBzdGF0LXZhbHVlIG1vbm8gJHtcbiAgICAgIHRoaXMuc2ltLnB1YmxpY0hlYWx0aCA+PSBHT0FMUy5wdWJsaWNIZWFsdGggPyAnZ29vZCcgOiB0aGlzLnNpbS5wdWJsaWNIZWFsdGggPCA0NSA/ICdiYWQnIDogJ3dhcm4nXG4gICAgfWA7XG5cbiAgICBjb25zdCBhaXIgPSBNYXRoLnJvdW5kKHRoaXMuc2ltLmFpclF1YWxpdHkpO1xuICAgIHRoaXMuc3RhdEFpci50ZXh0Q29udGVudCA9IGAke2Fpcn0lYDtcbiAgICB0aGlzLnN0YXRBaXIuY2xhc3NOYW1lID0gYHN0YXQtdmFsdWUgbW9ubyAke2FpciA+PSA3NSA/ICdnb29kJyA6IGFpciA8IDQ1ID8gJ3dhcm4nIDogJyd9YDtcblxuICAgIC8vIFRvb2wgYWN0aXZlIGhpZ2hsaWdodHNcbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLnRvb2xCdXR0b25zKSB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYnRuLmRhdGFzZXQudG9vbCA9PT0gdGhpcy5zaW0uYWN0aXZlVG9vbCk7XG4gICAgfVxuXG4gICAgdGhpcy5idG5TZXdlclZpZXcuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy5zaW0uc2V3ZXJPdmVybGF5KTtcbiAgICB0aGlzLnBhdXNlSWNvLnRleHRDb250ZW50ID0gdGhpcy5zaW0ucGF1c2VkID8gJ1x1MjVCNicgOiAnXHUyNzVBXHUyNzVBJztcblxuICAgIC8vIFJlZm9ybSBiYWRnZSAmIGFmZm9yZGFibGUgZ2xvd1xuICAgIHRoaXMucmVmb3JtQmFkZ2UudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNpbS5lbmFjdGVkUmVmb3Jtcy5zaXplfS8ke1JFRk9STVMubGVuZ3RofWA7XG4gICAgY29uc3QgYW55QWZmb3JkYWJsZVJlZm9ybSA9IFJFRk9STVMuc29tZShcbiAgICAgIChyKSA9PiAhdGhpcy5zaW0uZW5hY3RlZFJlZm9ybXMuaGFzKHIuaWQpICYmIHRoaXMuc2ltLmZ1bmRzID49IHIuY29zdCxcbiAgICApO1xuICAgIHRoaXMuYnRuUmVmb3Jtcy5jbGFzc0xpc3QudG9nZ2xlKCdhZmZvcmRhYmxlJywgYW55QWZmb3JkYWJsZVJlZm9ybSk7XG5cbiAgICAvLyBPdXRicmVhayBhbGVydCBiYW5uZXJcbiAgICBjb25zdCBjaG9sZXJhRGlzdHJpY3RzID0gdGhpcy5zaW0uZGlzdHJpY3RzLmZpbHRlcigoZCkgPT4gZC5zdGF0dXMgPT09ICdjaG9sZXJhJyk7XG4gICAgaWYgKGNob2xlcmFEaXN0cmljdHMubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgbmFtZXMgPSBjaG9sZXJhRGlzdHJpY3RzLm1hcCgoZCkgPT4gZC5uYW1lKS5qb2luKCcgJiAnKTtcbiAgICAgIHRoaXMuYWxlcnRUZXh0LnRleHRDb250ZW50ID0gYENob2xlcmEgT3V0YnJlYWsgaW4gJHtuYW1lc30hIEJ1aWxkIGEgQ2xpbmljIG5lYXJieSBhbmQgY29ubmVjdCBTZXdlciBQaXBlcyB0byBjdXJlIHdvcmtlcnMuYDtcbiAgICAgIHRoaXMuYWxlcnRCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYWxlcnRCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgLy8gSW50ZXJhY3RpdmUgVHV0b3JpYWwgQmFubmVyXG4gICAgaWYgKCF0aGlzLnNpbS50dXRvcmlhbENvbXBsZXRlICYmIHRoaXMuc2ltLnR1dG9yaWFsU3RlcCA8IFRVVE9SSUFMX1NURVBTLmxlbmd0aCkge1xuICAgICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3RoaXMuc2ltLnR1dG9yaWFsU3RlcF07XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcFRhZy50ZXh0Q29udGVudCA9IHN0ZXAudGFnO1xuICAgICAgdGhpcy50dXRvcmlhbFRpdGxlLnRleHRDb250ZW50ID0gc3RlcC50aXRsZTtcbiAgICAgIHRoaXMudHV0b3JpYWxCb2R5LnRleHRDb250ZW50ID0gc3RlcC5ib2R5O1xuICAgICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FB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QSxJQUNmLENBQUM7QUFHRCxTQUFLLFFBQVEsaUJBQWlCLG9CQUFvQixDQUFDLE9BQU87QUFDeEQsU0FBRyxlQUFlO0FBQUEsSUFDcEIsQ0FBQztBQUdELFdBQU8sT0FBTztBQUFBLE1BQ1osSUFBSSxRQUFRO0FBQ1YsZUFBTyxJQUFJLFlBQVk7QUFBQSxNQUN6QjtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxLQUFLLFVBQVUsR0FBRyxDQUFDO0FBQ2xELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGNBQU0sYUFBYSxJQUFJO0FBQ3ZCLFlBQUksU0FBUztBQUNiLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixjQUFJLEtBQUssRUFBRTtBQUFBLFFBQ2I7QUFDQSxZQUFJLFNBQVM7QUFDYixjQUFNLFNBQVMsSUFBSSxZQUFZO0FBQy9CLGNBQU0sZ0JBQWdCLE1BQU07QUFDNUIsd0JBQWdCLE1BQU07QUFDdEIsY0FBTSxtQkFBbUI7QUFDekIsV0FBRyxLQUFLO0FBQUEsTUFDVjtBQUFBLE1BQ0EsUUFBUTtBQUNOLHFCQUFhO0FBQ2IsdUJBQWU7QUFBQSxNQUNqQjtBQUFBLE1BQ0EsU0FBUztBQUNQLHFCQUFhO0FBQ2Isb0JBQVk7QUFDWix1QkFBZTtBQUFBLE1BQ2pCO0FBQUEsTUFDQSxRQUFRO0FBQ04sWUFBSSxNQUFNLFNBQVM7QUFDbkIscUJBQWE7QUFDYixvQkFBWTtBQUNaLGNBQU0sbUJBQW1CO0FBQ3pCLFdBQUcsS0FBSztBQUFBLE1BQ1Y7QUFBQSxNQUNBLFFBQVEsTUFBYztBQUNwQixZQUFJLGFBQWE7QUFDakIsWUFBSSxTQUFTLFFBQVMsS0FBSSxlQUFlO0FBQ3pDLGNBQU0sbUJBQW1CO0FBQ3pCLFdBQUcsS0FBSztBQUFBLE1BQ1Y7QUFBQSxNQUNBLFFBQVEsR0FBVyxHQUFXLE1BQWU7QUFDM0MsY0FBTSxLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsUUFBUSxJQUFJLFVBQVU7QUFDakQsWUFBSSxJQUFJO0FBQ04sZ0JBQU0sbUJBQW1CO0FBQ3pCLGdCQUFNLFNBQVMsSUFBSSxZQUFZO0FBQy9CLGdCQUFNLGdCQUFnQixNQUFNO0FBQzVCLDBCQUFnQixNQUFNO0FBQ3RCLGFBQUcsS0FBSztBQUFBLFFBQ1Y7QUFDQSxlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsWUFBWSxJQUFjO0FBQ3hCLGNBQU0sS0FBSyxJQUFJLFlBQVksRUFBRTtBQUM3QixZQUFJLElBQUk7QUFDTixnQkFBTSxTQUFTLElBQUksWUFBWTtBQUMvQixnQkFBTSxnQkFBZ0IsTUFBTTtBQUM1QiwwQkFBZ0IsTUFBTTtBQUN0QixnQkFBTSxtQkFBbUI7QUFDekIsYUFBRyxLQUFLO0FBQUEsUUFDVjtBQUNBLGVBQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxPQUFLLFVBQVU7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgInRpbGVQb3MiLCAiUGhhc2VyIl0KfQo=
