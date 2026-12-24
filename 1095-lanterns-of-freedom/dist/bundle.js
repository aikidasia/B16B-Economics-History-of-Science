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

  // ../tmp/pf-build-phaser-shim-YXIMPm/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-YXIMPm/phaser-global-shim.cjs"(exports, module) {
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
  var SoundController = class {
    mgr;
    loaded = false;
    unlocked = false;
    bgmStarted = false;
    heartbeatCooldown = 0;
    footstepCooldown = 0;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.42,
        sfxVolume: 0.72,
        muteStorageKey: "lanterns_of_freedom_muted",
        defaultSfxMinGapMs: 60
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load({
        bgm: "assets/audio/bgm_starlight.mp3",
        footstep: "assets/audio/sfx_footstep.wav",
        lantern: "assets/audio/sfx_lantern.wav",
        heartbeat: "assets/audio/sfx_heartbeat.wav",
        map: "assets/audio/sfx_map.wav",
        pass: "assets/audio/sfx_pass.wav",
        chime: "assets/audio/sfx_chime.wav",
        alert: "assets/audio/sfx_alert.wav",
        victory: "assets/audio/sfx_victory.wav"
      });
      if (this.unlocked && !this.bgmStarted) {
        this.startBgm();
      }
    }
    unlock() {
      if (!this.unlocked) {
        this.unlocked = true;
        this.mgr.unlock();
      }
      if (!this.bgmStarted) {
        this.startBgm();
      }
    }
    startBgm() {
      if (this.bgmStarted) return;
      this.bgmStarted = true;
      this.mgr.playBgm("bgm", { loop: true, volume: 0.9, fadeMs: 900 });
    }
    toggleMute() {
      this.unlock();
      return this.mgr.toggleMute();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    playSfx(key, opts) {
      if (!this.unlocked) return;
      this.mgr.playSfx(key, opts);
    }
    tickFootstep(dt, isMoving) {
      if (!isMoving) {
        this.footstepCooldown = Math.min(this.footstepCooldown, 0.08);
        return;
      }
      this.footstepCooldown -= dt;
      if (this.footstepCooldown <= 0) {
        this.footstepCooldown = 0.32;
        this.playSfx("footstep", { volume: 0.35, rate: 0.95, jitter: 0.08 });
      }
    }
    tickHeartbeat(dt, proximity01) {
      if (proximity01 <= 0.05) {
        this.heartbeatCooldown = Math.min(this.heartbeatCooldown, 0.12);
        return false;
      }
      this.heartbeatCooldown -= dt;
      if (this.heartbeatCooldown <= 0) {
        this.heartbeatCooldown = 1.15 - proximity01 * 0.68;
        this.playSfx("heartbeat", {
          volume: 0.28 + proximity01 * 0.65,
          rate: 0.92 + proximity01 * 0.2
        });
        return true;
      }
      return false;
    }
  };

  // src/scenes/MapScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/chapters.ts
  var CHAPTERS = [
    {
      id: 1,
      title: "Chapter 1: Eastern Shore Crossing",
      region: "Maryland -> Delaware Trail",
      objective: "Visit the Relay Print-Shop, then reach the Northern Safe-House.",
      reflection: "Every journey began with a single careful step. By using wooded shadows, watching patrol sightlines, and trusting local safe-houses, conductors turned familiar terrain into pathways to freedom.",
      worldWidth: 1600,
      worldHeight: 1120,
      startPos: { x: 180, y: 920 },
      startingKit: {
        maps: 2,
        passes: 0,
        lanternUnlocked: true,
        mapUnlocked: true,
        passUnlocked: false
      },
      rivers: [
        { x: 0, y: 470, width: 690, height: 84 },
        { x: 840, y: 470, width: 760, height: 84 }
      ],
      bridges: [
        {
          id: "ch1_bridge",
          x: 690,
          y: 462,
          width: 150,
          height: 100,
          label: "Timber Creek Bridge"
        }
      ],
      coverZones: [
        { x: 350, y: 830, radius: 74 },
        { x: 560, y: 690, radius: 78 },
        { x: 820, y: 690, radius: 74 },
        { x: 570, y: 340, radius: 78 },
        { x: 960, y: 310, radius: 80 },
        { x: 1210, y: 240, radius: 76 }
      ],
      patrols: [
        {
          id: "ch1_p1",
          waypoints: [
            { x: 460, y: 720 },
            { x: 760, y: 720 }
          ],
          speed: 74,
          visionRange: 175,
          visionAngleDeg: 52,
          pauseAtEndsSec: 0.9
        },
        {
          id: "ch1_p2",
          waypoints: [
            { x: 640, y: 330 },
            { x: 1100, y: 330 }
          ],
          speed: 82,
          visionRange: 185,
          visionAngleDeg: 52,
          pauseAtEndsSec: 0.8
        }
      ],
      nodes: [
        {
          id: "ch1_mid_safe",
          type: "safehouse",
          name: "Pine Hollow Station",
          x: 960,
          y: 830,
          quoteId: "tubman_north_star",
          explanationId: "safehouse"
        },
        {
          id: "ch1_print",
          type: "printshop",
          name: "Eastern Press Relay",
          x: 340,
          y: 260,
          quoteId: "douglass_north_star_motto",
          explanationId: "printshop"
        },
        {
          id: "ch1_goal",
          type: "goal",
          name: "Delaware Border Safe-House",
          x: 1390,
          y: 190
        }
      ],
      routeHints: [
        [
          { x: 180, y: 920 },
          { x: 350, y: 830 },
          { x: 960, y: 830 },
          { x: 765, y: 512 },
          { x: 340, y: 260 },
          { x: 960, y: 310 },
          { x: 1390, y: 190 }
        ]
      ]
    },
    {
      id: 2,
      title: "Chapter 2: Susquehanna River Network",
      region: "Pennsylvania Crossing",
      objective: "Signal the River Ferry with your Lantern, visit the Print-Shop, and reach the Station.",
      reflection: "Lantern signals and coded route knowledge let separate communities act together across rivers and county lines\u2014while abolitionist newspapers spread courageous speeches far beyond one town.",
      worldWidth: 1760,
      worldHeight: 1200,
      startPos: { x: 190, y: 1020 },
      startingKit: {
        maps: 2,
        passes: 0,
        lanternUnlocked: true,
        mapUnlocked: true,
        passUnlocked: false
      },
      introExplanationId: "lantern_signal",
      rivers: [
        { x: 0, y: 560, width: 1080, height: 96 },
        { x: 1240, y: 560, width: 520, height: 96 }
      ],
      bridges: [
        {
          id: "ch2_ferry",
          x: 1080,
          y: 552,
          width: 160,
          height: 112,
          requiresSignal: true,
          label: "Susquehanna Night Ferry"
        }
      ],
      coverZones: [
        { x: 380, y: 940, radius: 78 },
        { x: 700, y: 820, radius: 80 },
        { x: 940, y: 910, radius: 76 },
        { x: 1330, y: 790, radius: 74 },
        { x: 1040, y: 390, radius: 80 },
        { x: 640, y: 340, radius: 80 },
        { x: 310, y: 260, radius: 74 }
      ],
      patrols: [
        {
          id: "ch2_p1",
          waypoints: [
            { x: 460, y: 800 },
            { x: 1010, y: 800 }
          ],
          speed: 88,
          visionRange: 190,
          visionAngleDeg: 54,
          pauseAtEndsSec: 0.7
        },
        {
          id: "ch2_p2",
          waypoints: [
            { x: 1220, y: 420 },
            { x: 740, y: 420 },
            { x: 740, y: 240 },
            { x: 1220, y: 240 }
          ],
          speed: 86,
          visionRange: 190,
          visionAngleDeg: 54,
          pauseAtEndsSec: 0.5
        },
        {
          id: "ch2_p3",
          waypoints: [
            { x: 350, y: 430 },
            { x: 600, y: 190 }
          ],
          speed: 80,
          visionRange: 180,
          visionAngleDeg: 52,
          pauseAtEndsSec: 0.8
        }
      ],
      nodes: [
        {
          id: "ch2_cache",
          type: "supply_cache",
          name: "Quilt-Code Supply Cache",
          x: 520,
          y: 1020,
          explanationId: "coded_map",
          supplyGrant: { maps: 1 }
        },
        {
          id: "ch2_signal",
          type: "signal_post",
          name: "Riverbank Signal Post",
          x: 1160,
          y: 720,
          activatesBridgeId: "ch2_ferry"
        },
        {
          id: "ch2_safe_mid",
          type: "safehouse",
          name: "Columbia Station House",
          x: 1470,
          y: 380,
          quoteId: "douglass_first_issue"
        },
        {
          id: "ch2_print",
          type: "printshop",
          name: "Anti-Slavery Bugle Press",
          x: 840,
          y: 170,
          quoteId: "truth_akron_1851"
        },
        {
          id: "ch2_goal",
          type: "goal",
          name: "Susquehanna Valley Safe-House",
          x: 210,
          y: 180
        }
      ],
      routeHints: [
        [
          { x: 190, y: 1020 },
          { x: 520, y: 1020 },
          { x: 1160, y: 720 },
          { x: 1160, y: 608 },
          { x: 1470, y: 380 },
          { x: 840, y: 170 },
          { x: 210, y: 180 }
        ]
      ]
    },
    {
      id: 3,
      title: "Chapter 3: The Lake Erie Press & Border",
      region: "Rochester, NY -> Freedom",
      objective: "Use a Travel Pass at the Checkpoint, visit Rochester Press, and reach Freedom Terminal.",
      reflection: "In Rochester, Frederick Douglass printed The North Star by day and sheltered freedom seekers by night\u2014proving that journalism, courage, and community logistics worked hand in hand to dismantle slavery.",
      worldWidth: 1840,
      worldHeight: 1240,
      startPos: { x: 210, y: 1060 },
      startingKit: {
        maps: 2,
        passes: 2,
        lanternUnlocked: true,
        mapUnlocked: true,
        passUnlocked: true
      },
      introExplanationId: "travel_pass",
      rivers: [
        { x: 0, y: 610, width: 760, height: 96 },
        { x: 920, y: 610, width: 920, height: 96 }
      ],
      bridges: [
        {
          id: "ch3_checkpoint",
          x: 760,
          y: 600,
          width: 160,
          height: 116,
          requiresPass: true,
          label: "Toll Bridge Checkpoint"
        }
      ],
      coverZones: [
        { x: 430, y: 980, radius: 78 },
        { x: 760, y: 840, radius: 78 },
        { x: 1160, y: 920, radius: 80 },
        { x: 520, y: 420, radius: 80 },
        { x: 980, y: 430, radius: 82 },
        { x: 1360, y: 420, radius: 78 },
        { x: 1140, y: 200, radius: 76 }
      ],
      patrols: [
        {
          id: "ch3_p1",
          waypoints: [
            { x: 480, y: 830 },
            { x: 1100, y: 830 }
          ],
          speed: 92,
          visionRange: 195,
          visionAngleDeg: 55,
          pauseAtEndsSec: 0.6
        },
        {
          id: "ch3_p2",
          waypoints: [
            { x: 360, y: 360 },
            { x: 860, y: 360 }
          ],
          speed: 94,
          visionRange: 195,
          visionAngleDeg: 55,
          pauseAtEndsSec: 0.6
        },
        {
          id: "ch3_p3",
          waypoints: [
            { x: 1040, y: 320 },
            { x: 1560, y: 320 },
            { x: 1560, y: 490 },
            { x: 1040, y: 490 }
          ],
          speed: 90,
          visionRange: 195,
          visionAngleDeg: 54,
          pauseAtEndsSec: 0.5
        }
      ],
      nodes: [
        {
          id: "ch3_cache",
          type: "supply_cache",
          name: "Vigilance Committee Cache",
          x: 1360,
          y: 980,
          supplyGrant: { maps: 1, passes: 1 }
        },
        {
          id: "ch3_print1",
          type: "printshop",
          name: "The North Star Print-Shop (Rochester)",
          x: 340,
          y: 220,
          quoteId: "douglass_demand_1857"
        },
        {
          id: "ch3_safe",
          type: "safehouse",
          name: "Lakeview Safe-House",
          x: 1060,
          y: 180,
          quoteId: "north_star_freedom"
        },
        {
          id: "ch3_goal",
          type: "goal",
          name: "Freedom Terminal (Border Harbor)",
          x: 1640,
          y: 180
        }
      ],
      routeHints: [
        [
          { x: 210, y: 1060 },
          { x: 840, y: 658 },
          { x: 340, y: 220 },
          { x: 1060, y: 180 },
          { x: 1640, y: 180 }
        ]
      ]
    }
  ];

  // src/data/historicalContent.ts
  var PRIMARY_QUOTES = {
    tubman_north_star: {
      id: "tubman_north_star",
      speaker: "Harriet Tubman (Historical Record)",
      publication: "Underground Railroad Testimony",
      year: "1850s",
      quote: "I never ran my train off the track, and I never lost a passenger.",
      meaning: "Harriet Tubman used railroad code words to describe her work as a Conductor. She returned to Maryland about 13 times, guiding roughly 70 people to freedom through careful planning, local intelligence, and unshakable courage.",
      workflow: "Real-world Underground Railroad stations were decentralized: each safe-house agent knew only the next nearby stop so that if one route was compromised, the rest of the network stayed safe."
    },
    douglass_north_star_motto: {
      id: "douglass_north_star_motto",
      speaker: "Frederick Douglass",
      publication: "The North Star (Rochester, NY \u2014 Masthead Motto)",
      year: "1847",
      quote: "Right is of no Sex \u2014 Truth is of no Color \u2014 God is the Father of us all, and we are all brethren.",
      meaning: "Douglass founded The North Star to prove that formerly enslaved people could speak and publish for themselves. His motto declared that equal justice and human rights belong to everyone.",
      workflow: "Abolitionist newspapers were funded by community subscriptions, speaking tours, and local anti-slavery societies. Print shops also served as information hubs and quiet shelters along northern routes."
    },
    douglass_first_issue: {
      id: "douglass_first_issue",
      speaker: "Frederick Douglass",
      publication: "The North Star, Inaugural Editorial",
      year: "December 3, 1847",
      quote: "It has long been our anxious wish to see, in this slave-holding, slave-trading, and Negro-hating land, a printing-press and paper, permanently established, under the complete control and direction of the immediate victims of slavery and oppression.",
      meaning: "Controlling a printing press meant controlling the story. Douglass argued that people who had lived through slavery must lead the public conversation to abolish it.",
      workflow: "Printers hand-set lead type letter by letter, inked broadsheets on wooden or iron presses, and mailed bundles across state lines to spark debates in churches, town halls, and classrooms."
    },
    truth_akron_1851: {
      id: "truth_akron_1851",
      speaker: "Sojourner Truth",
      publication: "Address to the Women\u2019s Rights Convention (Akron, Ohio)",
      year: "1851",
      quote: "I am a woman\u2019s rights. I have as much muscle as any man, and can do as much work as any man... I can\u2019t read, but I can hear. I have heard the bible and have learned that Eve caused man to sin. Well, if woman upset the world, do give her a chance to set it right side up again.",
      meaning: "Recorded by journalist Marius Robinson in the Anti-Slavery Bugle in 1851, Sojourner Truth used sharp wit and lived experience to link the fight against slavery with equal rights for women.",
      workflow: "Abolitionist speakers traveled town to town while abolitionist newspapers printed transcripts of their speeches, carrying one voice from a single hall to thousands of readers nationwide."
    },
    douglass_demand_1857: {
      id: "douglass_demand_1857",
      speaker: "Frederick Douglass",
      publication: "West India Emancipation Speech (Canandaigua, NY)",
      year: "August 3, 1857",
      quote: "If there is no struggle, there is no progress... Power concedes nothing without a demand. It never did and it never will.",
      meaning: "Lasting justice does not happen by accident. Douglass reminded citizens that peaceful organizing, moral courage, and persistent public advocacy are what move society forward.",
      workflow: "Abolitionist networks paired direct action (guiding freedom seekers to safety) with civic action (petitions, newspapers, and speeches) to change laws and public conscience."
    },
    north_star_freedom: {
      id: "north_star_freedom",
      speaker: "Frederick Douglass",
      publication: "Narrative of the Life of Frederick Douglass",
      year: "1845",
      quote: "Knowledge makes a man unfit to be a slave.",
      meaning: "Learning to read, write, and share true information empowers people to challenge unfair systems. Literacy and independent journalism were essential tools of freedom.",
      workflow: "Across northern border towns, abolitionist print shops, vigilance committees, and station masters coordinated letters, coded notices, and travel passes to help newcomers build free lives."
    }
  };
  var SYSTEM_EXPLANATIONS = {
    safehouse: {
      id: "safehouse",
      tag: "New Concept \xB7 Safe-House Station",
      title: "Safe-House Stations & Checkpoints",
      body: 'A Safe-House ("Station") is a friendly home or barn where freedom seekers can rest safely. Stepping near a glowing Safe-House saves your checkpoint, restores your Resolve lanterns, and often unlocks a Primary-Quote Card.',
      history: 'On the Underground Railroad, homeowners who offered shelter were called "Station Masters." They hung a lit lantern on a porch post or placed a subtle signal in a window to show the house was safe to approach.'
    },
    sightlines: {
      id: "sightlines",
      tag: "New Concept \xB7 Patrol Sightlines",
      title: "Shadows, Sightlines & Heartbeat Cues",
      body: "Watchful patrols sweep the roads with hooded torches shown as faint chalk-mark sightlines. Step inside dark pine groves to enter Shadow Cover \u2014 while hidden in shadows, patrols cannot spot you unless they walk right beside you. Listen for the heartbeat pulse when a patrol draws close!",
      history: "Freedom seekers traveled mostly at night, following the North Star (Polaris) and hiding in wooded thickets, swamps, and barns during daylight to avoid slave catchers and armed patrols."
    },
    printshop: {
      id: "printshop",
      tag: "New Concept \xB7 Abolitionist Press",
      title: "Print-Shop Nodes & Primary Quotes",
      body: "Brick Print-Shop nodes are hubs of the Abolitionist Press. Visiting a Print-Shop collects primary-source speeches and newspaper excerpts from Frederick Douglass and Sojourner Truth for your Historical Archive.",
      history: "Newspapers like Frederick Douglass\u2019s The North Star (founded in Rochester, NY in 1847) and the Anti-Slavery Bugle exposed the injustice of slavery and rallied everyday citizens to support the movement."
    },
    lantern_signal: {
      id: "lantern_signal",
      tag: "Logistics Kit \xB7 Tool 1",
      title: "Brass Lantern Signal",
      body: "Press [1] or tap the Lantern button to switch between Dim (stealthy) and Bright Signal mode. Standing near a River Signal Post with a Bright Lantern signals the Station Agent across the water to launch the ferry bridge! Dim your lantern again near patrols so they do not spot you from farther away.",
      history: "Conductors used lantern flashes, bird calls, and coded songs to signal safely across rivers and fields in the dark without shouting."
    },
    coded_map: {
      id: "coded_map",
      tag: "Logistics Kit \xB7 Tool 2",
      title: "Coded Route Map",
      body: "Press [2] or tap the Coded Map button to reveal dotted starlight routes to every Safe-House, Print-Shop, and patrol path across the whole chapter for 8 seconds. Pick up Supply Caches along the trail to replenish your maps.",
      history: "Because written maps could endanger station masters if captured, networks relied on memorized geography, star charts, river bends, and coded verbal directions shared from station to station."
    },
    travel_pass: {
      id: "travel_pass",
      tag: "Logistics Kit \xB7 Tool 3",
      title: "Forged Travel Pass",
      body: "Press [3] or tap the Travel Pass button before approaching a guarded Bridge Checkpoint. For 6.5 seconds, your verified travel papers let you pass straight through the checkpoint gate safely while lowering patrol suspicion.",
      history: "Enslaved travelers were required by law to carry written passes. Abolitionist allies and skilled writers\u2014including Frederick Douglass in his own 1838 escape using borrowed sailor papers\u2014crafted travel documents to pass inspections."
    }
  };
  var GLOSSARY_ENTRIES = [
    {
      term: "Underground Railroad",
      definition: "Not an actual train, but a secret, decentralized network of routes, safe houses, and brave helpers who guided enslaved people toward freedom in the northern United States and Canada."
    },
    {
      term: "Conductor",
      definition: "A guide\u2014such as Harriet Tubman\u2014who led freedom seekers along hidden trails from one safe house to the next."
    },
    {
      term: "Station & Station Master",
      definition: 'A "Station" was a safe house, barn, church, or print shop offering shelter and food. The "Station Master" was the person who kept it safe.'
    },
    {
      term: "Abolitionist",
      definition: 'A person who worked to end ("abolish") slavery completely through organizing, writing, speaking, and direct aid.'
    },
    {
      term: "The North Star (Newspaper)",
      definition: "An influential anti-slavery newspaper founded by Frederick Douglass in Rochester, New York in 1847, named after the star freedom seekers followed north."
    },
    {
      term: "Broadsheet",
      definition: "A large single sheet of newspaper printed on a press and distributed widely to share news, speeches, and persuasive essays."
    },
    {
      term: "Sightline & Shadow Cover",
      definition: "A sightline is the path a patrol guard can see ahead of them. Shadow cover (like dense pine trees) blocks their view so you can wait safely until they pass."
    },
    {
      term: "Forged Travel Pass",
      definition: "Written permission papers used in the 1800s at road and river checkpoints. Abolitionist allies sometimes created passes to help freedom seekers cross guarded borders."
    }
  ];

  // src/scenes/MapScene.ts
  var MapScene = class extends import_phaser.default.Scene {
    deps;
    screenState = "title";
    pausedByModal = false;
    chapterIndex = 0;
    chapter;
    // Player state
    playerX = 200;
    playerY = 900;
    checkpointPos = { x: 200, y: 900 };
    playerFacing = 1;
    walkPhase = 0;
    score = 0;
    lives = 3;
    inCover = false;
    lanternBright = false;
    lanternPulseTimer = 0;
    mapRevealLeft = 0;
    passActiveLeft = 0;
    mapsCount = 2;
    passesCount = 0;
    invulnTimer = 0;
    // Interactive tutorial state (Chapter 1: steps 1..4, 0 = inactive)
    tutorialStep = 0;
    tutorialTarget = null;
    closeCallTetherTimer = 0;
    closeCallFrom = null;
    // World & display objects
    titleGroup = null;
    titleStars = [];
    worldContainer = null;
    mapTile = null;
    terrainGfx = null;
    sightGfx = null;
    routeGfx = null;
    fxGfx = null;
    playerSprite = null;
    lanternGlow = null;
    patrols = [];
    nodes = [];
    bridges = [];
    // Input state
    cursors = null;
    keys = {};
    pointerTarget = null;
    isPointerDown = false;
    elapsedSec = 0;
    resizeHandler = null;
    sceneReady = false;
    pendingChapter = null;
    constructor() {
      super("MapScene");
    }
    setDependencies(deps) {
      this.deps = deps;
    }
    preload() {
      this.load.image("map_parchment_tile", "assets/backgrounds/map_parchment_tile.png");
      this.load.image("title_backdrop", "assets/backgrounds/title_backdrop.png");
      this.load.image("conductor", "assets/sprites/conductor.png");
      this.load.image("patrol", "assets/sprites/patrol.png");
      this.load.image("safehouse", "assets/sprites/safehouse.png");
      this.load.image("printshop", "assets/sprites/printshop.png");
      this.load.image("pine_cluster", "assets/sprites/pine_cluster.png");
      this.load.image("checkpoint", "assets/sprites/checkpoint.png");
    }
    create() {
      this.pausedByModal = false;
      this.pointerTarget = null;
      this.isPointerDown = false;
      this.playerFacing = 1;
      this.walkPhase = 0;
      this.patrols = [];
      this.nodes = [];
      this.bridges = [];
      this.titleStars = [];
      this.elapsedSec = 0;
      if (!this.textures.exists("lantern_halo")) {
        const tex = this.textures.createCanvas("lantern_halo", 256, 256);
        if (tex) {
          const ctx = tex.getContext();
          const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 128);
          grad.addColorStop(0, "rgba(255, 224, 150, 0.72)");
          grad.addColorStop(0.35, "rgba(245, 185, 91, 0.34)");
          grad.addColorStop(0.7, "rgba(245, 165, 65, 0.10)");
          grad.addColorStop(1, "rgba(245, 165, 65, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 256, 256);
          tex.refresh();
        }
      }
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keys = {
          W: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          A: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          S: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          D: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
          ONE: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ONE),
          TWO: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.TWO),
          THREE: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.THREE),
          M: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.M)
        };
        this.keys.ONE.on("down", () => this.useLantern());
        this.keys.TWO.on("down", () => this.useCodedMap());
        this.keys.THREE.on("down", () => this.useTravelPass());
        this.keys.M.on("down", () => {
          const muted = this.deps.sound.toggleMute();
          this.deps.overlay.setMutedVisual(muted);
        });
      }
      this.input.on("pointerdown", (pointer) => {
        this.deps.sound.unlock();
        if (this.screenState !== "playing" || this.pausedByModal) return;
        this.isPointerDown = true;
        const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.pointerTarget = { x: wp.x, y: wp.y };
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.isPointerDown || this.screenState !== "playing" || this.pausedByModal) return;
        const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.pointerTarget = { x: wp.x, y: wp.y };
      });
      this.input.on("pointerup", () => {
        this.isPointerDown = false;
      });
      this.resizeHandler = () => this.applyResponsiveCamera();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        this.sceneReady = false;
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = null;
        }
      });
      this.sceneReady = true;
      if (this.pendingChapter !== null) {
        const ch = this.pendingChapter;
        this.pendingChapter = null;
        this.startChapter(ch);
      } else {
        this.buildTitleBackdrop();
        this.showTitleScreen();
      }
    }
    buildTitleBackdrop() {
      this.clearTitleBackdrop();
      const w = this.scale.width;
      const h = this.scale.height;
      const container = this.add.container(0, 0).setDepth(1);
      const bg = this.add.image(w / 2, h / 2, "title_backdrop");
      const coverScale = Math.max(w / bg.width, h / bg.height);
      bg.setScale(coverScale);
      container.add(bg);
      this.titleStars = [];
      for (let i = 0; i < 28; i++) {
        const sx = (i * 197 + 83) % 1e3 / 1e3 * w;
        const sy = (i * 131 + 41) % 450 / 1e3 * h;
        const dot = this.add.circle(sx, sy, i % 5 === 0 ? 2.4 : 1.5, 16774095, 0.75);
        container.add(dot);
        this.titleStars.push({ dot, phase: i * 0.7, speed: 1.4 + i % 4 * 0.45 });
      }
      this.titleGroup = container;
    }
    clearTitleBackdrop() {
      if (this.titleGroup) {
        this.titleGroup.destroy(true);
        this.titleGroup = null;
        this.titleStars = [];
      }
    }
    clearWorld() {
      if (this.worldContainer) {
        this.worldContainer.destroy(true);
        this.worldContainer = null;
      }
      this.mapTile = null;
      this.terrainGfx = null;
      this.sightGfx = null;
      this.routeGfx = null;
      this.fxGfx = null;
      this.playerSprite = null;
      this.lanternGlow = null;
      this.patrols = [];
      this.nodes = [];
      this.bridges = [];
    }
    showTitleScreen() {
      this.screenState = "title";
      this.pausedByModal = false;
      this.clearWorld();
      this.cameras.main.stopFollow();
      this.cameras.main.setZoom(1);
      this.cameras.main.setScroll(0, 0);
      this.cameras.main.removeBounds();
      this.buildTitleBackdrop();
      this.deps.overlay.showTitle();
    }
    startChapter(chapterNum) {
      this.deps.sound.unlock();
      if (!this.sceneReady) {
        this.pendingChapter = chapterNum;
        return;
      }
      const idx = Math.max(0, Math.min(CHAPTERS.length - 1, chapterNum - 1));
      this.chapterIndex = idx;
      this.chapter = CHAPTERS[idx];
      this.screenState = "playing";
      this.pausedByModal = false;
      this.playerFacing = 1;
      this.walkPhase = 0;
      this.clearTitleBackdrop();
      this.clearWorld();
      this.playerX = this.chapter.startPos.x;
      this.playerY = this.chapter.startPos.y;
      this.checkpointPos = { ...this.chapter.startPos };
      this.lives = 3;
      this.inCover = false;
      this.lanternBright = false;
      this.lanternPulseTimer = 0;
      this.mapRevealLeft = 0;
      this.passActiveLeft = 0;
      this.invulnTimer = 0;
      this.closeCallTetherTimer = 0;
      this.pointerTarget = null;
      this.mapsCount = this.chapter.startingKit.maps;
      this.passesCount = this.chapter.startingKit.passes;
      this.buildChapterWorld();
      this.deps.overlay.showGameplay(this.chapter.id, this.chapter.objective);
      this.applyResponsiveCamera();
      if (this.chapter.id === 1 && !this.deps.saveData.tutorialCompleted) {
        this.startTutorialStep(1);
      } else {
        this.tutorialStep = 0;
        this.tutorialTarget = null;
        this.deps.overlay.hideTutorial();
      }
      if (this.chapter.introExplanationId) {
        this.triggerExplanationOnce(this.chapter.introExplanationId);
      }
      this.syncOverlayHud(false);
    }
    buildChapterWorld() {
      const ch = this.chapter;
      const root = this.add.container(0, 0);
      this.worldContainer = root;
      this.mapTile = this.add.tileSprite(ch.worldWidth / 2, ch.worldHeight / 2, ch.worldWidth, ch.worldHeight, "map_parchment_tile").setOrigin(0.5);
      root.add(this.mapTile);
      this.terrainGfx = this.add.graphics();
      root.add(this.terrainGfx);
      this.routeGfx = this.add.graphics();
      root.add(this.routeGfx);
      for (const cz of ch.coverZones) {
        const shadow = this.add.circle(cz.x, cz.y, cz.radius, 397342, 0.55);
        shadow.setStrokeStyle(1.5, 6065274, 0.35);
        root.add(shadow);
        const pine = this.add.image(cz.x, cz.y - 6, "pine_cluster");
        const scale = cz.radius * 2.05 / 256;
        pine.setScale(scale).setAlpha(0.92);
        root.add(pine);
      }
      this.bridges = [];
      for (const b of ch.bridges) {
        const unlocked = !b.requiresSignal;
        let checkpointSprite;
        if (b.requiresPass) {
          checkpointSprite = this.add.image(b.x + b.width / 2, b.y + b.height / 2 - 12, "checkpoint").setScale(0.52);
          root.add(checkpointSprite);
        }
        const label = this.add.text(b.x + b.width / 2, b.y - 16, b.label, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "12px",
          color: "#f5eedc",
          backgroundColor: "rgba(11, 19, 36, 0.82)",
          padding: { x: 6, y: 3 }
        }).setOrigin(0.5);
        root.add(label);
        this.bridges.push({ def: b, unlocked, checkpointSprite, label });
      }
      this.nodes = [];
      for (const n of ch.nodes) {
        let tex = "safehouse";
        let scale = 0.44;
        let ringColor = 15775834;
        if (n.type === "printshop") {
          tex = "printshop";
          scale = 0.44;
          ringColor = 9098495;
        } else if (n.type === "goal") {
          tex = "safehouse";
          scale = 0.52;
          ringColor = 8319157;
        } else if (n.type === "signal_post") {
          tex = "checkpoint";
          scale = 0.32;
          ringColor = 16764782;
        } else if (n.type === "supply_cache") {
          tex = "pine_cluster";
          scale = 0.25;
          ringColor = 15257742;
        }
        const sprite = this.add.image(n.x, n.y, tex).setScale(scale);
        if (n.type === "supply_cache") {
          sprite.setTint(16111246);
        }
        root.add(sprite);
        const badgeTag = n.type === "goal" ? `\u2605 ${n.name}` : n.type === "printshop" ? `\u2726 ${n.name}` : n.name;
        const label = this.add.text(n.x, n.y + 52, badgeTag, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "14px",
          fontStyle: "bold",
          color: n.type === "goal" ? "#9cf5c6" : "#f7e5b7",
          backgroundColor: "rgba(10, 18, 34, 0.86)",
          padding: { x: 7, y: 3 }
        }).setOrigin(0.5);
        root.add(label);
        this.nodes.push({ def: n, visited: false, sprite, label, ringColor });
      }
      this.sightGfx = this.add.graphics();
      root.add(this.sightGfx);
      this.patrols = [];
      for (const p of ch.patrols) {
        const start = p.waypoints[0];
        const next = p.waypoints[1] ?? start;
        const angle = Math.atan2(next.y - start.y, next.x - start.x);
        const sprite = this.add.image(start.x, start.y, "patrol").setScale(0.32);
        root.add(sprite);
        this.patrols.push({
          def: p,
          x: start.x,
          y: start.y,
          angle,
          wpIndex: 1 % p.waypoints.length,
          wpDir: 1,
          pauseTimer: 0,
          suspicion: 0,
          wasAlerting: false,
          sprite
        });
      }
      this.lanternGlow = this.add.image(this.playerX, this.playerY, "lantern_halo").setBlendMode(import_phaser.default.BlendModes.ADD).setScale(0.75).setAlpha(0.75);
      root.add(this.lanternGlow);
      this.playerSprite = this.add.image(this.playerX, this.playerY, "conductor").setScale(0.34);
      root.add(this.playerSprite);
      this.fxGfx = this.add.graphics();
      root.add(this.fxGfx);
      this.cameras.main.setBounds(0, 0, ch.worldWidth, ch.worldHeight);
      this.cameras.main.startFollow(this.playerSprite, true, 0.12, 0.12);
      this.drawStaticTerrain();
    }
    applyResponsiveCamera() {
      const w = this.scale.width;
      const h = this.scale.height;
      if (this.screenState === "title") {
        this.buildTitleBackdrop();
        return;
      }
      if (!this.chapter) return;
      const minDim = Math.min(w, h);
      let zoom = 1;
      if (minDim < 440) {
        zoom = 0.72;
      } else if (minDim < 620) {
        zoom = 0.85;
      } else {
        zoom = 1;
      }
      this.cameras.main.setZoom(zoom);
    }
    drawStaticTerrain() {
      if (!this.terrainGfx || !this.chapter) return;
      const g = this.terrainGfx;
      g.clear();
      g.lineStyle(4, 12028222, 0.45);
      g.strokeRect(18, 18, this.chapter.worldWidth - 36, this.chapter.worldHeight - 36);
      for (const r of this.chapter.rivers) {
        g.fillStyle(795712, 0.92);
        g.fillRect(r.x, r.y, r.width, r.height);
        g.lineStyle(3, 4945054, 0.6);
        g.beginPath();
        g.moveTo(r.x, r.y);
        g.lineTo(r.x + r.width, r.y);
        g.moveTo(r.x, r.y + r.height);
        g.lineTo(r.x + r.width, r.y + r.height);
        g.strokePath();
        g.lineStyle(1.5, 9418974, 0.25);
        for (let rx = r.x + 24; rx < r.x + r.width - 40; rx += 84) {
          const ry = r.y + 22 + rx * 13 % Math.max(12, r.height - 44);
          g.beginPath();
          g.moveTo(rx, ry);
          g.lineTo(rx + 42, ry);
          g.strokePath();
        }
      }
      for (const b of this.bridges) {
        const d = b.def;
        if (b.unlocked) {
          g.fillStyle(5980712, 0.95);
          g.fillRect(d.x, d.y, d.width, d.height);
          g.lineStyle(2, 13936996, 0.75);
          g.strokeRect(d.x, d.y, d.width, d.height);
          g.lineStyle(1.5, 2825744, 0.5);
          for (let py = d.y + 14; py < d.y + d.height; py += 16) {
            g.beginPath();
            g.moveTo(d.x + 4, py);
            g.lineTo(d.x + d.width - 4, py);
            g.strokePath();
          }
        } else {
          g.fillStyle(795712, 0.85);
          g.fillRect(d.x, d.y, d.width, d.height);
          g.lineStyle(2, 15775834, 0.5);
          g.strokeRect(d.x + 6, d.y + 6, d.width - 12, d.height - 12);
        }
      }
    }
    startTutorialStep(step) {
      this.tutorialStep = step;
      const isTouch = this.deps.overlay.isTouchDevice();
      if (step === 1) {
        this.tutorialTarget = { x: 350, y: 830 };
        this.deps.overlay.showTutorialStep(
          1,
          4,
          "Movement & Shadow Cover",
          isTouch ? "Tap or drag toward the glowing Pine Grove ahead. Dark pine groves give you Shadow Cover." : "Use WASD or Arrow Keys (or click) to walk into the glowing Pine Grove ahead for Shadow Cover."
        );
      } else if (step === 2) {
        this.tutorialTarget = { x: 960, y: 830 };
        this.deps.overlay.showTutorialStep(
          2,
          4,
          "Patrol Sightlines & Safe-Houses",
          "Watch the patrol\u2019s chalk sightline cone. Wait for an opening, then reach Pine Hollow Station to the right."
        );
      } else if (step === 3) {
        this.tutorialTarget = { x: 340, y: 260 };
        this.deps.overlay.showTutorialStep(
          3,
          4,
          "Abolitionist Press",
          "Cross Timber Creek Bridge and visit the Eastern Press Relay (brick print-shop) to collect a Primary-Quote Card."
        );
      } else if (step === 4) {
        this.tutorialTarget = { x: 1390, y: 190 };
        this.deps.overlay.showTutorialStep(
          4,
          4,
          "Reach the Northern Safe-House",
          "Now guide your group east to the Delaware Border Safe-House (\u2605) to complete Chapter 1! Press [2] anytime for Coded Map."
        );
      } else {
        this.tutorialStep = 0;
        this.tutorialTarget = null;
        this.deps.overlay.hideTutorial();
        this.deps.saveData.tutorialCompleted = true;
        this.deps.persistSave();
      }
    }
    skipTutorial() {
      this.tutorialStep = 0;
      this.tutorialTarget = null;
      this.deps.overlay.hideTutorial();
      this.deps.saveData.tutorialCompleted = true;
      this.deps.persistSave();
    }
    setModalPaused(paused) {
      this.pausedByModal = paused;
      if (paused) {
        this.pointerTarget = null;
        this.isPointerDown = false;
      }
    }
    useLantern() {
      if (this.screenState !== "playing" || this.pausedByModal) return;
      if (!this.chapter.startingKit.lanternUnlocked) return;
      this.deps.sound.unlock();
      this.lanternBright = !this.lanternBright;
      this.lanternPulseTimer = 0.9;
      this.deps.sound.playSfx("lantern", { volume: 0.75 });
      this.deps.overlay.showToast(
        this.lanternBright ? "Lantern Bright \u2014 Signals nearby stations!" : "Lantern Dimmed \u2014 Easier to stay hidden."
      );
      if (this.lanternBright) {
        this.checkSignalPosts();
      }
    }
    useCodedMap() {
      if (this.screenState !== "playing" || this.pausedByModal) return;
      if (!this.chapter.startingKit.mapUnlocked || this.mapsCount <= 0 || this.mapRevealLeft > 0) return;
      this.deps.sound.unlock();
      this.mapsCount -= 1;
      this.mapRevealLeft = 8;
      this.deps.sound.playSfx("map", { volume: 0.8 });
      this.deps.overlay.showToast("Coded Map opened \u2014 Routes & patrol paths revealed for 8s!");
    }
    useTravelPass() {
      if (this.screenState !== "playing" || this.pausedByModal) return;
      if (!this.chapter.startingKit.passUnlocked || this.passesCount <= 0 || this.passActiveLeft > 0) return;
      this.deps.sound.unlock();
      this.passesCount -= 1;
      this.passActiveLeft = 6.5;
      this.deps.sound.playSfx("pass", { volume: 0.8 });
      this.deps.overlay.showToast("Forged Travel Pass ready \u2014 Safe checkpoint passage for 6.5s!");
    }
    checkSignalPosts() {
      for (const node of this.nodes) {
        if (node.def.type !== "signal_post" || node.visited) continue;
        const dist = import_phaser.default.Math.Distance.Between(this.playerX, this.playerY, node.def.x, node.def.y);
        if (dist <= 130 && node.def.activatesBridgeId) {
          node.visited = true;
          const bridge = this.bridges.find((b) => b.def.id === node.def.activatesBridgeId);
          if (bridge && !bridge.unlocked) {
            bridge.unlocked = true;
            this.drawStaticTerrain();
            this.score += 150;
            this.deps.sound.playSfx("chime", { volume: 0.85 });
            this.deps.overlay.showToast("Signal received! The Night Ferry has crossed the river.");
          }
        }
      }
    }
    triggerExplanationOnce(id) {
      if (this.deps.saveData.seenExplanations.includes(id)) return;
      const exp = SYSTEM_EXPLANATIONS[id];
      if (!exp) return;
      this.deps.saveData.seenExplanations.push(id);
      this.deps.persistSave();
      void this.deps.overlay.showExplanation(exp);
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSim(dt);
    }
    stepSim(dt) {
      this.elapsedSec += dt;
      if (this.screenState === "title") {
        for (const s of this.titleStars) {
          s.dot.setAlpha(0.35 + 0.55 * (0.5 + 0.5 * Math.sin(this.elapsedSec * s.speed + s.phase)));
        }
        return;
      }
      if (this.screenState !== "playing" || this.pausedByModal || !this.chapter) {
        return;
      }
      if (this.mapRevealLeft > 0) this.mapRevealLeft = Math.max(0, this.mapRevealLeft - dt);
      if (this.passActiveLeft > 0) this.passActiveLeft = Math.max(0, this.passActiveLeft - dt);
      if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      if (this.lanternPulseTimer > 0) this.lanternPulseTimer = Math.max(0, this.lanternPulseTimer - dt);
      if (this.closeCallTetherTimer > 0) this.closeCallTetherTimer = Math.max(0, this.closeCallTetherTimer - dt);
      let vx = 0;
      let vy = 0;
      if (this.cursors) {
        if (this.cursors.left.isDown || this.keys.A?.isDown) vx -= 1;
        if (this.cursors.right.isDown || this.keys.D?.isDown) vx += 1;
        if (this.cursors.up.isDown || this.keys.W?.isDown) vy -= 1;
        if (this.cursors.down.isDown || this.keys.S?.isDown) vy += 1;
      }
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads?.[0];
      if (pad) {
        if (Math.abs(pad.axes[0] ?? 0) > 0.25) vx += pad.axes[0];
        if (Math.abs(pad.axes[1] ?? 0) > 0.25) vy += pad.axes[1];
      }
      if (vx !== 0 || vy !== 0) {
        this.pointerTarget = null;
        const len = Math.hypot(vx, vy);
        vx /= len;
        vy /= len;
      } else if (this.pointerTarget) {
        const dx = this.pointerTarget.x - this.playerX;
        const dy = this.pointerTarget.y - this.playerY;
        const dist = Math.hypot(dx, dy);
        if (dist > 10) {
          vx = dx / dist;
          vy = dy / dist;
        } else {
          this.pointerTarget = null;
        }
      }
      const speed = this.inCover ? 168 : 205;
      const nextX = import_phaser.default.Math.Clamp(this.playerX + vx * speed * dt, 42, this.chapter.worldWidth - 42);
      const nextY = import_phaser.default.Math.Clamp(this.playerY + vy * speed * dt, 42, this.chapter.worldHeight - 42);
      if (!this.isBlockedByWaterOrGate(nextX, this.playerY)) {
        this.playerX = nextX;
      }
      if (!this.isBlockedByWaterOrGate(this.playerX, nextY)) {
        this.playerY = nextY;
      }
      const isMoving = Math.abs(vx) > 0.05 || Math.abs(vy) > 0.05;
      if (vx > 0.1) this.playerFacing = 1;
      else if (vx < -0.1) this.playerFacing = -1;
      if (isMoving) {
        this.walkPhase += dt * 10;
      }
      this.deps.sound.tickFootstep(dt, isMoving);
      this.inCover = false;
      for (const cz of this.chapter.coverZones) {
        if (import_phaser.default.Math.Distance.Between(this.playerX, this.playerY, cz.x, cz.y) <= cz.radius - 6) {
          this.inCover = true;
          break;
        }
      }
      if (this.playerSprite && this.lanternGlow) {
        const bobY = isMoving ? Math.sin(this.walkPhase) * 3 : Math.sin(this.elapsedSec * 2.2) * 1.2;
        this.playerSprite.setPosition(this.playerX, this.playerY + bobY);
        this.playerSprite.setFlipX(this.playerFacing < 0);
        this.playerSprite.setAlpha(this.inCover ? 0.65 : this.invulnTimer > 0 ? 0.72 : 1);
        const flicker = Math.sin(this.elapsedSec * 14) * 0.04 + Math.cos(this.elapsedSec * 23) * 0.025;
        const baseScale = this.lanternBright ? 1.25 : this.inCover ? 0.48 : 0.78;
        this.lanternGlow.setPosition(this.playerX + this.playerFacing * 8, this.playerY + 6);
        this.lanternGlow.setScale(baseScale + flicker);
        this.lanternGlow.setAlpha(this.lanternBright ? 0.95 : this.inCover ? 0.42 : 0.72);
        if (this.passActiveLeft > 0) {
          this.lanternGlow.setTint(8319157);
        } else {
          this.lanternGlow.clearTint();
        }
      }
      let closestPatrolDist = Infinity;
      for (const p of this.patrols) {
        this.updatePatrol(p, dt);
        const d = import_phaser.default.Math.Distance.Between(this.playerX, this.playerY, p.x, p.y);
        if (d < closestPatrolDist) closestPatrolDist = d;
      }
      if (closestPatrolDist < 290) {
        this.triggerExplanationOnce("sightlines");
      }
      const proximity01 = import_phaser.default.Math.Clamp(1 - (closestPatrolDist - 70) / 240, 0, 1);
      if (this.deps.sound.tickHeartbeat(dt, proximity01)) {
        this.deps.overlay.pulseHeartbeat(proximity01);
      }
      this.checkNodes();
      if (this.lanternBright) {
        this.checkSignalPosts();
      }
      this.updateTutorialProgress();
      this.drawDynamicGraphics();
      this.syncOverlayHud(closestPatrolDist < 260);
    }
    isBlockedByWaterOrGate(x, y) {
      for (const b of this.bridges) {
        const d = b.def;
        if (x >= d.x && x <= d.x + d.width && y >= d.y && y <= d.y + d.height) {
          if (!b.unlocked) {
            this.deps.overlay.showToast("Use your Bright Lantern [1] at the Signal Post to call the ferry!");
            return true;
          }
          if (b.def.requiresPass && this.passActiveLeft <= 0) {
            this.deps.overlay.showToast("Checkpoint Guarded \u2014 Activate a Forged Travel Pass [3] to cross!");
            return true;
          }
          return false;
        }
      }
      for (const r of this.chapter.rivers) {
        if (x >= r.x && x <= r.x + r.width && y >= r.y && y <= r.y + r.height) {
          return true;
        }
      }
      return false;
    }
    updatePatrol(p, dt) {
      const wps = p.def.waypoints;
      if (wps.length > 1) {
        if (p.pauseTimer > 0) {
          p.pauseTimer -= dt;
        } else {
          const target = wps[p.wpIndex];
          const dx = target.x - p.x;
          const dy = target.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist <= p.def.speed * dt + 2) {
            p.x = target.x;
            p.y = target.y;
            p.pauseTimer = p.def.pauseAtEndsSec ?? 0.5;
            if (wps.length === 2) {
              p.wpIndex = p.wpIndex === 0 ? 1 : 0;
            } else {
              p.wpIndex = (p.wpIndex + 1) % wps.length;
            }
          } else {
            const desiredAngle = Math.atan2(dy, dx);
            p.angle = import_phaser.default.Math.Angle.RotateTo(p.angle, desiredAngle, dt * 4.5);
            p.x += dx / dist * p.def.speed * dt;
            p.y += dy / dist * p.def.speed * dt;
          }
        }
      }
      p.sprite.setPosition(p.x, p.y);
      p.sprite.setFlipX(Math.cos(p.angle) < 0);
      const distToPlayer = import_phaser.default.Math.Distance.Between(p.x, p.y, this.playerX, this.playerY);
      const effectiveRange = this.lanternBright ? p.def.visionRange * 1.28 : this.inCover ? 46 : p.def.visionRange;
      let spotted = false;
      if (this.invulnTimer <= 0 && distToPlayer <= effectiveRange) {
        const angleToPlayer = Math.atan2(this.playerY - p.y, this.playerX - p.x);
        const angleDiff = Math.abs(import_phaser.default.Math.Angle.Wrap(angleToPlayer - p.angle));
        const halfCone = import_phaser.default.Math.DegToRad(p.def.visionAngleDeg / 2);
        if (angleDiff <= halfCone || distToPlayer < 42) {
          spotted = true;
        }
      }
      if (spotted) {
        const rate = this.passActiveLeft > 0 ? 0.35 : 1.55;
        p.suspicion = Math.min(1, p.suspicion + dt * rate);
        p.wasAlerting = true;
        if (p.suspicion >= 1) {
          this.onPlayerSpotted(p);
        }
      } else {
        if (p.wasAlerting && p.suspicion > 0.25) {
          this.closeCallTetherTimer = 1.1;
          this.closeCallFrom = { x: p.x, y: p.y };
          this.score += 35;
          this.deps.overlay.showToast(
            this.inCover ? "Close Call! Slipped into shadow cover (+35)" : "Close Call! Evaded patrol sightline (+35)",
            1900
          );
        }
        p.wasAlerting = false;
        p.suspicion = Math.max(0, p.suspicion - dt * 0.9);
      }
    }
    onPlayerSpotted(p) {
      p.suspicion = 0;
      p.wasAlerting = false;
      this.lives -= 1;
      this.invulnTimer = 2.4;
      this.pointerTarget = null;
      this.deps.sound.playSfx("alert", { volume: 0.85 });
      if (this.lives <= 0) {
        this.screenState = "gameover";
        this.deps.overlay.showChapterResult({
          mode: "loss",
          tag: "Route Compromised",
          title: "Regroup at the Last Station",
          summary: `A patrol spotted your lanterns along ${this.chapter.region}. Remember to dim your lantern near patrols and wait inside dark pine cover until their chalk sightlines sweep away.`,
          reflection: "Historical conductors often delayed crossings for hours or took secondary trails rather than risk being seen in open moonlight."
        });
        return;
      }
      this.playerX = this.checkpointPos.x;
      this.playerY = this.checkpointPos.y;
      this.lanternBright = false;
      this.deps.overlay.showToast(
        `Spotted! Regrouped at last Safe-House (${this.lives} Resolve left).`
      );
    }
    checkNodes() {
      for (const n of this.nodes) {
        const dist = import_phaser.default.Math.Distance.Between(this.playerX, this.playerY, n.def.x, n.def.y);
        if (dist > 64) continue;
        if (n.def.type === "signal_post") {
          if (!n.visited && !this.lanternBright) {
            this.deps.overlay.showToast("Press [1] or tap Lantern to signal across the river!", 1800);
          }
          continue;
        }
        if (n.def.type === "goal") {
          if (!n.visited) {
            n.visited = true;
            this.onChapterComplete();
          }
          continue;
        }
        if (n.visited) continue;
        n.visited = true;
        n.label.setColor("#7ef0b5");
        if (n.def.type === "safehouse") {
          this.checkpointPos = { x: n.def.x, y: n.def.y + 42 };
          this.lives = 3;
          this.score += 150;
          this.deps.sound.playSfx("chime", { volume: 0.85 });
          this.deps.overlay.showToast(`Safe-House Reached: ${n.def.name} (Checkpoint Saved)`);
        } else if (n.def.type === "printshop") {
          this.score += 200;
          this.deps.sound.playSfx("chime", { volume: 0.9 });
          this.deps.overlay.showToast(`Abolitionist Press Visited: ${n.def.name}`);
        } else if (n.def.type === "supply_cache") {
          if (n.def.supplyGrant?.maps) this.mapsCount += n.def.supplyGrant.maps;
          if (n.def.supplyGrant?.passes) this.passesCount += n.def.supplyGrant.passes;
          this.score += 100;
          this.deps.sound.playSfx("map", { volume: 0.8 });
          this.deps.overlay.showToast(`Supplies gathered at ${n.def.name}!`);
        }
        const showNodeModals = async () => {
          if (n.def.explanationId && !this.deps.saveData.seenExplanations.includes(n.def.explanationId)) {
            const exp = SYSTEM_EXPLANATIONS[n.def.explanationId];
            if (exp) {
              this.deps.saveData.seenExplanations.push(n.def.explanationId);
              this.deps.persistSave();
              await this.deps.overlay.showExplanation(exp);
            }
          }
          if (n.def.quoteId) {
            const q = PRIMARY_QUOTES[n.def.quoteId];
            if (q) {
              if (!this.deps.saveData.collectedQuoteIds.includes(q.id)) {
                this.deps.saveData.collectedQuoteIds.push(q.id);
                this.deps.persistSave();
              }
              await this.deps.overlay.showQuote(q);
            }
          }
        };
        void showNodeModals();
      }
    }
    updateTutorialProgress() {
      if (this.tutorialStep === 0 || this.chapter.id !== 1) return;
      if (this.tutorialStep === 1 && this.inCover) {
        this.deps.sound.playSfx("chime", { volume: 0.65 });
        this.startTutorialStep(2);
      } else if (this.tutorialStep === 2) {
        const safe = this.nodes.find((n) => n.def.id === "ch1_mid_safe");
        if (safe?.visited) {
          this.startTutorialStep(3);
        }
      } else if (this.tutorialStep === 3) {
        const print = this.nodes.find((n) => n.def.id === "ch1_print");
        if (print?.visited) {
          this.startTutorialStep(4);
        }
      }
    }
    onChapterComplete() {
      this.score += 300 + this.lives * 50;
      this.deps.sound.playSfx("victory", { volume: 0.9 });
      if (this.chapter.id === 1) {
        this.deps.saveData.tutorialCompleted = true;
        this.deps.overlay.hideTutorial();
      }
      const nextUnlocked = Math.min(CHAPTERS.length, this.chapter.id + 1);
      if (nextUnlocked > this.deps.saveData.unlockedChapter) {
        this.deps.saveData.unlockedChapter = nextUnlocked;
      }
      if (this.score > this.deps.saveData.highScore) {
        this.deps.saveData.highScore = this.score;
      }
      this.deps.persistSave();
      const isFinal = this.chapter.id >= CHAPTERS.length;
      this.screenState = isFinal ? "victory" : "playing";
      this.deps.overlay.showChapterResult({
        mode: isFinal ? "campaign_win" : "chapter_win",
        tag: isFinal ? "All Routes Mapped \xB7 Freedom Reached" : `Chapter ${this.chapter.id} Complete`,
        title: isFinal ? "The North Star Shines Bright" : `${this.chapter.title} Cleared`,
        summary: `Score: ${this.score} \xB7 Primary Quotes Collected: ${this.deps.saveData.collectedQuoteIds.length}/${Object.keys(PRIMARY_QUOTES).length}.`,
        reflection: this.chapter.reflection
      });
    }
    drawDynamicGraphics() {
      if (!this.sightGfx || !this.routeGfx || !this.fxGfx) return;
      const sg = this.sightGfx;
      sg.clear();
      for (const p of this.patrols) {
        const range = this.lanternBright ? p.def.visionRange * 1.28 : p.def.visionRange;
        const half = import_phaser.default.Math.DegToRad(p.def.visionAngleDeg / 2);
        const a0 = p.angle - half;
        const a1 = p.angle + half;
        const alertTint = p.suspicion > 0.15 ? 14707292 : 15331061;
        const fillAlpha = p.suspicion > 0.15 ? 0.16 + p.suspicion * 0.22 : 0.09;
        sg.fillStyle(alertTint, fillAlpha);
        sg.beginPath();
        sg.moveTo(p.x, p.y);
        sg.arc(p.x, p.y, range, a0, a1, false);
        sg.closePath();
        sg.fillPath();
        sg.lineStyle(1.6, alertTint, p.suspicion > 0.15 ? 0.72 : 0.36);
        this.drawDashedLine(sg, p.x, p.y, p.x + Math.cos(a0) * range, p.y + Math.sin(a0) * range, 10, 8);
        this.drawDashedLine(sg, p.x, p.y, p.x + Math.cos(a1) * range, p.y + Math.sin(a1) * range, 10, 8);
        sg.lineStyle(1.2, alertTint, 0.28);
        sg.beginPath();
        sg.arc(p.x, p.y, range, a0, a1, false);
        sg.strokePath();
        if (p.suspicion > 0.05) {
          sg.lineStyle(3.5, 14707292, 0.9);
          sg.beginPath();
          sg.arc(p.x, p.y - 34, 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p.suspicion, false);
          sg.strokePath();
        }
      }
      const rg = this.routeGfx;
      rg.clear();
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsedSec * 3.2);
      for (const n of this.nodes) {
        const r = n.visited ? 38 : 42 + pulse * 8;
        rg.lineStyle(2, n.visited ? 7259292 : n.ringColor, n.visited ? 0.45 : 0.65);
        rg.strokeCircle(n.def.x, n.def.y, r);
      }
      if (this.mapRevealLeft > 0) {
        rg.lineStyle(2.5, 15775834, 0.72);
        for (const path of this.chapter.routeHints) {
          for (let i = 0; i < path.length - 1; i++) {
            this.drawDashedLine(rg, path[i].x, path[i].y, path[i + 1].x, path[i + 1].y, 12, 10);
          }
        }
        rg.lineStyle(1.8, 14707292, 0.55);
        for (const p of this.patrols) {
          const wps = p.def.waypoints;
          for (let i = 0; i < wps.length; i++) {
            const next = wps[(i + 1) % wps.length];
            if (wps.length === 2 && i === 1) break;
            this.drawDashedLine(rg, wps[i].x, wps[i].y, next.x, next.y, 8, 8);
          }
        }
      }
      if (this.tutorialTarget) {
        rg.lineStyle(3, 16769674, 0.85);
        rg.strokeCircle(this.tutorialTarget.x, this.tutorialTarget.y, 34 + pulse * 14);
      }
      const fg = this.fxGfx;
      fg.clear();
      if (this.lanternPulseTimer > 0) {
        const t = 1 - this.lanternPulseTimer / 0.9;
        fg.lineStyle(3, 16107886, (1 - t) * 0.85);
        fg.strokeCircle(this.playerX, this.playerY, 30 + t * 145);
      }
      if (this.closeCallTetherTimer > 0 && this.closeCallFrom) {
        const a = Math.min(1, this.closeCallTetherTimer);
        fg.lineStyle(2, 16249832, a * 0.85);
        this.drawDashedLine(fg, this.closeCallFrom.x, this.closeCallFrom.y, this.playerX, this.playerY, 7, 7);
      }
      if (this.pointerTarget) {
        fg.lineStyle(2, 15775834, 0.7);
        fg.strokeCircle(this.pointerTarget.x, this.pointerTarget.y, 10 + pulse * 5);
      }
      const compassTarget = this.getCompassTarget();
      if (compassTarget) {
        const ang = Math.atan2(compassTarget.y - this.playerY, compassTarget.x - this.playerX);
        const dist = import_phaser.default.Math.Distance.Between(this.playerX, this.playerY, compassTarget.x, compassTarget.y);
        if (dist > 130) {
          const cx = this.playerX + Math.cos(ang) * 48;
          const cy = this.playerY + Math.sin(ang) * 48;
          fg.fillStyle(16110722, 0.85);
          fg.fillTriangle(
            cx + Math.cos(ang) * 9,
            cy + Math.sin(ang) * 9,
            cx + Math.cos(ang + 2.4) * 7,
            cy + Math.sin(ang + 2.4) * 7,
            cx + Math.cos(ang - 2.4) * 7,
            cy + Math.sin(ang - 2.4) * 7
          );
        }
      }
    }
    getCompassTarget() {
      if (this.tutorialTarget) return this.tutorialTarget;
      const goal = this.nodes.find((n) => n.def.type === "goal");
      return goal ? { x: goal.def.x, y: goal.def.y } : null;
    }
    drawDashedLine(g, x1, y1, x2, y2, dash, gap) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy);
      if (len < 1) return;
      const ux = dx / len;
      const uy = dy / len;
      let d = 0;
      g.beginPath();
      while (d < len) {
        const end = Math.min(d + dash, len);
        g.moveTo(x1 + ux * d, y1 + uy * d);
        g.lineTo(x1 + ux * end, y1 + uy * end);
        d += dash + gap;
      }
      g.strokePath();
    }
    syncOverlayHud(nearPatrol) {
      if (!this.chapter) return;
      this.deps.overlay.updateHud(this.getStateSnapshot(), nearPatrol, {
        lantern: this.chapter.startingKit.lanternUnlocked,
        map: this.chapter.startingKit.mapUnlocked,
        pass: this.chapter.startingKit.passUnlocked
      });
    }
    getStateSnapshot() {
      return {
        screen: this.screenState,
        score: this.score,
        lives: this.lives,
        chapter: this.chapter?.id ?? 1,
        tutorialStep: this.tutorialStep,
        quotesCollected: this.deps.saveData.collectedQuoteIds.length,
        totalQuotes: Object.keys(PRIMARY_QUOTES).length,
        inCover: this.inCover,
        lanternBright: this.lanternBright,
        mapRevealLeft: Number(this.mapRevealLeft.toFixed(2)),
        passActiveLeft: Number(this.passActiveLeft.toFixed(2)),
        mapsCount: this.mapsCount,
        passesCount: this.passesCount,
        player: {
          x: Math.round(this.playerX),
          y: Math.round(this.playerY)
        }
      };
    }
    nextChapter() {
      const next = Math.min(CHAPTERS.length, (this.chapter?.id ?? 1) + 1);
      this.startChapter(next);
    }
    retryChapter() {
      this.startChapter(this.chapter?.id ?? 1);
    }
  };

  // src/ui/OverlayManager.ts
  var OverlayManager = class {
    cb;
    isTouch = false;
    selectedChapter = 1;
    activeModal = "none";
    archiveTab = "quotes";
    toastTimer = null;
    explainResolve = null;
    quoteResolve = null;
    // DOM elements
    titleOverlay = document.getElementById("title-overlay");
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    tutorialBanner = document.getElementById("tutorial-banner");
    tutorialStepTag = document.getElementById("tutorial-step-tag");
    tutorialText = document.getElementById("tutorial-text");
    statusToast = document.getElementById("status-toast");
    heartbeatVignette = document.getElementById("heartbeat-vignette");
    hudChapter = document.getElementById("hud-chapter");
    hudResolve = document.getElementById("hud-resolve");
    hudObjective = document.getElementById("hud-objective");
    hudQuotes = document.getElementById("hud-quotes");
    stealthBadge = document.getElementById("stealth-badge");
    scoreBadge = document.getElementById("score-badge");
    kitLanternBtn = document.getElementById("kit-lantern");
    kitMapBtn = document.getElementById("kit-map");
    kitPassBtn = document.getElementById("kit-pass");
    kitLanternSub = document.getElementById("kit-lantern-sub");
    kitMapSub = document.getElementById("kit-map-sub");
    kitPassSub = document.getElementById("kit-pass-sub");
    btnMute = document.getElementById("btn-mute");
    btnArchive = document.getElementById("btn-archive");
    btnStart = document.getElementById("btn-start");
    btnTitleArchive = document.getElementById("btn-title-archive");
    btnSkipTutorial = document.getElementById("btn-skip-tutorial");
    chapterPills = document.getElementById("chapter-pills");
    titleHint = document.getElementById("title-hint");
    explainModal = document.getElementById("explain-modal");
    explainTag = document.getElementById("explain-tag");
    explainTitle = document.getElementById("explain-title");
    explainBody = document.getElementById("explain-body");
    explainHistory = document.getElementById("explain-history");
    btnExplainOk = document.getElementById("btn-explain-ok");
    quoteModal = document.getElementById("quote-modal");
    quoteTag = document.getElementById("quote-tag");
    quoteTitle = document.getElementById("quote-title");
    quoteText = document.getElementById("quote-text");
    quoteSource = document.getElementById("quote-source");
    quoteMeaning = document.getElementById("quote-meaning");
    quoteWorkflow = document.getElementById("quote-workflow");
    btnQuoteOk = document.getElementById("btn-quote-ok");
    archiveModal = document.getElementById("archive-modal");
    tabQuotes = document.getElementById("tab-quotes");
    tabGlossary = document.getElementById("tab-glossary");
    archiveList = document.getElementById("archive-list");
    btnArchiveClose = document.getElementById("btn-archive-close");
    resultModal = document.getElementById("result-modal");
    resultTag = document.getElementById("result-tag");
    resultTitle = document.getElementById("result-title");
    resultSummary = document.getElementById("result-summary");
    resultReflection = document.getElementById("result-reflection");
    resultReflectionBox = document.getElementById("result-reflection-box");
    btnResultMenu = document.getElementById("btn-result-menu");
    btnResultNext = document.getElementById("btn-result-next");
    resultMode = "chapter_win";
    constructor(callbacks) {
      this.cb = callbacks;
      this.isTouch = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      this.updateDeviceHints();
      this.bindEvents();
      this.renderChapterPills();
    }
    updateDeviceHints() {
      this.titleHint.textContent = this.isTouch ? "Tap or drag on the map to move \xB7 Tap Logistics Kit buttons below" : "WASD / Arrows or Click to move \xB7 Keys 1\u20133 for Logistics Kit \xB7 H for Archive";
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        this.cb.onStartGame(this.selectedChapter);
      });
      this.btnTitleArchive.addEventListener("click", () => {
        this.openArchive();
      });
      this.btnArchive.addEventListener("click", () => {
        this.openArchive();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.cb.onToggleMute();
        this.setMutedVisual(muted);
      });
      this.btnSkipTutorial.addEventListener("click", () => {
        this.cb.onSkipTutorial();
      });
      this.kitLanternBtn.addEventListener("click", () => this.cb.onUseLantern());
      this.kitMapBtn.addEventListener("click", () => this.cb.onUseMap());
      this.kitPassBtn.addEventListener("click", () => this.cb.onUsePass());
      this.btnExplainOk.addEventListener("click", () => this.closeExplain());
      this.btnQuoteOk.addEventListener("click", () => this.closeQuote());
      this.tabQuotes.addEventListener("click", () => {
        this.archiveTab = "quotes";
        this.renderArchiveList();
      });
      this.tabGlossary.addEventListener("click", () => {
        this.archiveTab = "glossary";
        this.renderArchiveList();
      });
      this.btnArchiveClose.addEventListener("click", () => this.closeArchive());
      this.btnResultMenu.addEventListener("click", () => {
        this.hideResult();
        this.cb.onReturnToTitle();
      });
      this.btnResultNext.addEventListener("click", () => {
        this.hideResult();
        if (this.resultMode === "loss") {
          this.cb.onRetryChapter();
        } else if (this.resultMode === "chapter_win") {
          this.cb.onNextChapter();
        } else {
          this.cb.onReturnToTitle();
        }
      });
      window.addEventListener("keydown", (e) => {
        if (this.activeModal === "explain" && (e.key === "Enter" || e.key === " " || e.key === "Escape")) {
          e.preventDefault();
          this.closeExplain();
        } else if (this.activeModal === "quote" && (e.key === "Enter" || e.key === " " || e.key === "Escape")) {
          e.preventDefault();
          this.closeQuote();
        } else if (this.activeModal === "archive" && e.key === "Escape") {
          e.preventDefault();
          this.closeArchive();
        } else if (this.activeModal === "none" && (e.key === "h" || e.key === "H")) {
          if (!this.hudTop.classList.contains("hidden")) {
            this.openArchive();
          }
        }
      });
    }
    setMutedVisual(muted) {
      this.btnMute.textContent = muted ? "Muted" : "Sound";
    }
    renderChapterPills() {
      const unlocked = this.cb.getUnlockedChapter();
      if (this.selectedChapter > unlocked) {
        this.selectedChapter = unlocked;
      }
      this.chapterPills.innerHTML = "";
      for (const ch of CHAPTERS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chapter-pill" + (ch.id === this.selectedChapter ? " active" : "");
        btn.disabled = ch.id > unlocked;
        btn.textContent = ch.id > unlocked ? `Ch ${ch.id} (Locked)` : `Ch ${ch.id}: ${ch.region.split("->")[0].trim()}`;
        btn.addEventListener("click", () => {
          this.selectedChapter = ch.id;
          this.renderChapterPills();
        });
        this.chapterPills.appendChild(btn);
      }
    }
    showTitle() {
      this.closeAllModals();
      this.renderChapterPills();
      this.titleOverlay.classList.remove("hidden");
      this.hudTop.classList.add("hidden");
      this.hudBottom.classList.add("hidden");
      this.tutorialBanner.classList.add("hidden");
      this.heartbeatVignette.style.opacity = "0";
    }
    showGameplay(chapterId, objective) {
      this.titleOverlay.classList.add("hidden");
      this.hudTop.classList.remove("hidden");
      this.hudBottom.classList.remove("hidden");
      this.hudChapter.textContent = `CH ${chapterId}`;
      this.hudObjective.textContent = objective;
    }
    setObjective(text) {
      this.hudObjective.textContent = text;
    }
    updateHud(snap, nearPatrol, kitUnlocked) {
      this.hudResolve.innerHTML = "";
      for (let i = 0; i < 3; i++) {
        const pip = document.createElement("span");
        pip.className = "flame-pip" + (i >= snap.lives ? " spent" : "");
        this.hudResolve.appendChild(pip);
      }
      this.hudQuotes.textContent = `${snap.quotesCollected}/${snap.totalQuotes}`;
      this.scoreBadge.textContent = `PTS ${snap.score}`;
      this.stealthBadge.classList.remove("hidden-cover", "alert-near");
      if (snap.passActiveLeft > 0) {
        this.stealthBadge.textContent = `PASS ${snap.passActiveLeft.toFixed(1)}s`;
        this.stealthBadge.classList.add("hidden-cover");
      } else if (snap.inCover) {
        this.stealthBadge.textContent = "SHADOW COVER";
        this.stealthBadge.classList.add("hidden-cover");
      } else if (nearPatrol) {
        this.stealthBadge.textContent = "PATROL NEAR";
        this.stealthBadge.classList.add("alert-near");
      } else {
        this.stealthBadge.textContent = "OPEN TRAIL";
      }
      this.kitLanternBtn.disabled = !kitUnlocked.lantern;
      this.kitLanternBtn.classList.toggle("active", snap.lanternBright);
      this.kitLanternSub.textContent = this.isTouch ? snap.lanternBright ? "Bright" : "Dim" : `[1] ${snap.lanternBright ? "Bright" : "Dim"}`;
      this.kitMapBtn.disabled = !kitUnlocked.map || snap.mapsCount <= 0 && snap.mapRevealLeft <= 0;
      this.kitMapBtn.classList.toggle("active", snap.mapRevealLeft > 0);
      this.kitMapSub.textContent = snap.mapRevealLeft > 0 ? `${snap.mapRevealLeft.toFixed(1)}s` : this.isTouch ? `\xD7${snap.mapsCount}` : `[2] \xD7${snap.mapsCount}`;
      this.kitPassBtn.disabled = !kitUnlocked.pass || snap.passesCount <= 0 && snap.passActiveLeft <= 0;
      this.kitPassBtn.classList.toggle("active", snap.passActiveLeft > 0);
      this.kitPassSub.textContent = snap.passActiveLeft > 0 ? `${snap.passActiveLeft.toFixed(1)}s` : this.isTouch ? `\xD7${snap.passesCount}` : `[3] \xD7${snap.passesCount}`;
    }
    pulseHeartbeat(intensity01) {
      const peak = Math.min(0.85, 0.2 + intensity01 * 0.65);
      this.heartbeatVignette.style.opacity = String(peak);
      window.setTimeout(() => {
        this.heartbeatVignette.style.opacity = "0";
      }, 180);
    }
    showTutorialStep(stepIndex, totalSteps, title, instruction) {
      this.tutorialBanner.classList.remove("hidden");
      this.tutorialStepTag.textContent = `Interactive Tutorial \xB7 Step ${stepIndex} of ${totalSteps} \u2014 ${title}`;
      this.tutorialText.textContent = instruction;
    }
    hideTutorial() {
      this.tutorialBanner.classList.add("hidden");
    }
    showToast(message, durationMs = 2400) {
      this.statusToast.textContent = message;
      this.statusToast.classList.add("visible");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.statusToast.classList.remove("visible");
        this.toastTimer = null;
      }, durationMs);
    }
    showExplanation(exp) {
      return new Promise((resolve) => {
        this.explainResolve = resolve;
        this.activeModal = "explain";
        this.explainTag.textContent = exp.tag;
        this.explainTitle.textContent = exp.title;
        this.explainBody.textContent = exp.body;
        this.explainHistory.textContent = exp.history;
        this.explainModal.classList.remove("hidden");
        this.cb.onModalPauseChange(true);
      });
    }
    closeExplain() {
      if (this.activeModal !== "explain") return;
      this.explainModal.classList.add("hidden");
      this.activeModal = "none";
      this.cb.onModalPauseChange(false);
      const r = this.explainResolve;
      this.explainResolve = null;
      r?.();
    }
    showQuote(quote) {
      return new Promise((resolve) => {
        this.quoteResolve = resolve;
        this.activeModal = "quote";
        this.quoteTag.textContent = `Primary-Quote Card \xB7 ${quote.year}`;
        this.quoteTitle.textContent = quote.speaker;
        this.quoteText.textContent = `\u201C${quote.quote}\u201D`;
        this.quoteSource.textContent = `Source: ${quote.publication} (${quote.year})`;
        this.quoteMeaning.textContent = quote.meaning;
        this.quoteWorkflow.textContent = quote.workflow;
        this.quoteModal.classList.remove("hidden");
        this.cb.onModalPauseChange(true);
      });
    }
    closeQuote() {
      if (this.activeModal !== "quote") return;
      this.quoteModal.classList.add("hidden");
      this.activeModal = "none";
      this.cb.onModalPauseChange(false);
      const r = this.quoteResolve;
      this.quoteResolve = null;
      r?.();
    }
    openArchive() {
      if (this.activeModal !== "none") return;
      this.activeModal = "archive";
      this.archiveModal.classList.remove("hidden");
      this.renderArchiveList();
      this.cb.onModalPauseChange(true);
    }
    closeArchive() {
      if (this.activeModal !== "archive") return;
      this.archiveModal.classList.add("hidden");
      this.activeModal = "none";
      this.cb.onModalPauseChange(false);
    }
    renderArchiveList() {
      this.tabQuotes.classList.toggle("btn-secondary", this.archiveTab !== "quotes");
      this.tabGlossary.classList.toggle("btn-secondary", this.archiveTab !== "glossary");
      this.archiveList.innerHTML = "";
      if (this.archiveTab === "quotes") {
        const collected = new Set(this.cb.getCollectedQuoteIds());
        const allQuotes = Object.values(PRIMARY_QUOTES);
        for (const q of allQuotes) {
          const div = document.createElement("div");
          div.className = "archive-item";
          if (collected.has(q.id)) {
            div.innerHTML = `
            <h4>${q.speaker} \u2014 ${q.publication} (${q.year})</h4>
            <p style="font-style:italic;margin-bottom:6px;">\u201C${q.quote}\u201D</p>
            <p>${q.meaning}</p>
          `;
          } else {
            div.innerHTML = `
            <h4 style="opacity:0.6;">Undiscovered Primary Source (${q.year})</h4>
            <p style="opacity:0.65;">Visit Safe-Houses and Abolitionist Print-Shops on the map to add this primary quote to your archive.</p>
          `;
          }
          this.archiveList.appendChild(div);
        }
      } else {
        for (const entry of GLOSSARY_ENTRIES) {
          const div = document.createElement("div");
          div.className = "archive-item";
          div.innerHTML = `<h4>${entry.term}</h4><p>${entry.definition}</p>`;
          this.archiveList.appendChild(div);
        }
      }
    }
    showChapterResult(opts) {
      this.resultMode = opts.mode;
      this.activeModal = "result";
      this.resultTag.textContent = opts.tag;
      this.resultTitle.textContent = opts.title;
      this.resultSummary.textContent = opts.summary;
      this.resultReflection.textContent = opts.reflection;
      this.resultReflectionBox.classList.toggle("hidden", !opts.reflection);
      this.btnResultNext.textContent = opts.mode === "loss" ? "Retry Chapter" : opts.mode === "chapter_win" ? "Next Chapter" : "Finish & Return";
      this.resultModal.classList.remove("hidden");
      this.cb.onModalPauseChange(true);
    }
    hideResult() {
      this.resultModal.classList.add("hidden");
      this.activeModal = "none";
      this.cb.onModalPauseChange(false);
    }
    closeAllModals() {
      this.explainModal.classList.add("hidden");
      this.quoteModal.classList.add("hidden");
      this.archiveModal.classList.add("hidden");
      this.resultModal.classList.add("hidden");
      this.activeModal = "none";
      this.explainResolve = null;
      this.quoteResolve = null;
    }
    isTouchDevice() {
      return this.isTouch;
    }
  };

  // src/main.ts
  var SAVE_KEY = "lanterns_of_freedom_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedChapter: 1,
    collectedQuoteIds: [],
    seenExplanations: [],
    highScore: 0,
    tutorialCompleted: false
  };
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
  function hydrateSave(raw) {
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const obj = raw;
    return {
      schemaVersion: 1,
      unlockedChapter: Number.isFinite(obj.unlockedChapter) ? Math.max(1, Math.min(3, Math.floor(obj.unlockedChapter))) : 1,
      collectedQuoteIds: Array.isArray(obj.collectedQuoteIds) ? obj.collectedQuoteIds.filter((x) => typeof x === "string") : [],
      seenExplanations: Array.isArray(obj.seenExplanations) ? obj.seenExplanations.filter((x) => typeof x === "string") : [],
      highScore: Number.isFinite(obj.highScore) ? Math.max(0, obj.highScore) : 0,
      tutorialCompleted: Boolean(obj.tutorialCompleted)
    };
  }
  async function boot() {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    const rawSave = await loadState(SAVE_KEY, DEFAULT_SAVE);
    const saveData = hydrateSave(rawSave);
    const sound = new SoundController();
    void sound.preload();
    const mapScene = new MapScene();
    const persistSave = () => {
      void saveState(SAVE_KEY, saveData);
    };
    registerAutoSave(() => ({ [SAVE_KEY]: saveData }), { intervalMs: 12e3 });
    const overlay = new OverlayManager({
      onStartGame: (chapterId) => {
        sound.unlock();
        mapScene.startChapter(chapterId);
      },
      onUseLantern: () => mapScene.useLantern(),
      onUseMap: () => mapScene.useCodedMap(),
      onUsePass: () => mapScene.useTravelPass(),
      onToggleMute: () => sound.toggleMute(),
      onSkipTutorial: () => mapScene.skipTutorial(),
      onModalPauseChange: (paused) => mapScene.setModalPaused(paused),
      onNextChapter: () => mapScene.nextChapter(),
      onRetryChapter: () => mapScene.retryChapter(),
      onReturnToTitle: () => mapScene.showTitleScreen(),
      getCollectedQuoteIds: () => saveData.collectedQuoteIds,
      getUnlockedChapter: () => saveData.unlockedChapter
    });
    overlay.setMutedVisual(sound.isMuted());
    mapScene.setDependencies({ sound, overlay, saveData, persistSave });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#0b1324",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      },
      scene: [mapScene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    window.game = {
      get state() {
        return mapScene.getStateSnapshot();
      },
      sim(seconds) {
        const step = 1 / 60;
        const steps = Math.max(1, Math.round(seconds / step));
        for (let i = 0; i < steps; i++) {
          mapScene.stepSim(step);
        }
      },
      pause() {
        mapScene.setModalPaused(true);
      },
      resume() {
        mapScene.setModalPaused(false);
      },
      startChapter(chapterNum) {
        mapScene.startChapter(chapterNum);
      },
      skipTutorial() {
        mapScene.skipTutorial();
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVlYSU1QbS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9NYXBTY2VuZS50cyIsICIuLi9zcmMvZGF0YS9jaGFwdGVycy50cyIsICIuLi9zcmMvZGF0YS9oaXN0b3JpY2FsQ29udGVudC50cyIsICIuLi9zcmMvdWkvT3ZlcmxheU1hbmFnZXIudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IFNvdW5kQ29udHJvbGxlciB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgTWFwU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9NYXBTY2VuZSc7XG5pbXBvcnQgeyBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgT3ZlcmxheU1hbmFnZXIgfSBmcm9tICcuL3VpL092ZXJsYXlNYW5hZ2VyJztcblxuY29uc3QgU0FWRV9LRVkgPSAnbGFudGVybnNfb2ZfZnJlZWRvbV9zYXZlX3YxJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgdW5sb2NrZWRDaGFwdGVyOiAxLFxuICBjb2xsZWN0ZWRRdW90ZUlkczogW10sXG4gIHNlZW5FeHBsYW5hdGlvbnM6IFtdLFxuICBoaWdoU2NvcmU6IDAsXG4gIHR1dG9yaWFsQ29tcGxldGVkOiBmYWxzZSxcbn07XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIGFueSk/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmZ1bmN0aW9uIGh5ZHJhdGVTYXZlKHJhdzogdW5rbm93bik6IFNhdmVEYXRhIHtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIH1cbiAgY29uc3Qgb2JqID0gcmF3IGFzIFBhcnRpYWw8U2F2ZURhdGE+O1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgdW5sb2NrZWRDaGFwdGVyOiBOdW1iZXIuaXNGaW5pdGUob2JqLnVubG9ja2VkQ2hhcHRlcilcbiAgICAgID8gTWF0aC5tYXgoMSwgTWF0aC5taW4oMywgTWF0aC5mbG9vcihvYmoudW5sb2NrZWRDaGFwdGVyISkpKVxuICAgICAgOiAxLFxuICAgIGNvbGxlY3RlZFF1b3RlSWRzOiBBcnJheS5pc0FycmF5KG9iai5jb2xsZWN0ZWRRdW90ZUlkcylcbiAgICAgID8gb2JqLmNvbGxlY3RlZFF1b3RlSWRzLmZpbHRlcigoeCk6IHggaXMgc3RyaW5nID0+IHR5cGVvZiB4ID09PSAnc3RyaW5nJylcbiAgICAgIDogW10sXG4gICAgc2VlbkV4cGxhbmF0aW9uczogQXJyYXkuaXNBcnJheShvYmouc2VlbkV4cGxhbmF0aW9ucylcbiAgICAgID8gb2JqLnNlZW5FeHBsYW5hdGlvbnMuZmlsdGVyKCh4KTogeCBpcyBzdHJpbmcgPT4gdHlwZW9mIHggPT09ICdzdHJpbmcnKVxuICAgICAgOiBbXSxcbiAgICBoaWdoU2NvcmU6IE51bWJlci5pc0Zpbml0ZShvYmouaGlnaFNjb3JlKSA/IE1hdGgubWF4KDAsIG9iai5oaWdoU2NvcmUhKSA6IDAsXG4gICAgdHV0b3JpYWxDb21wbGV0ZWQ6IEJvb2xlYW4ob2JqLnR1dG9yaWFsQ29tcGxldGVkKSxcbiAgfTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9XG5cbiAgY29uc3QgcmF3U2F2ZSA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlRGF0YT4oU0FWRV9LRVksIERFRkFVTFRfU0FWRSk7XG4gIGNvbnN0IHNhdmVEYXRhID0gaHlkcmF0ZVNhdmUocmF3U2F2ZSk7XG5cbiAgY29uc3Qgc291bmQgPSBuZXcgU291bmRDb250cm9sbGVyKCk7XG4gIHZvaWQgc291bmQucHJlbG9hZCgpO1xuXG4gIGNvbnN0IG1hcFNjZW5lID0gbmV3IE1hcFNjZW5lKCk7XG5cbiAgY29uc3QgcGVyc2lzdFNhdmUgPSAoKTogdm9pZCA9PiB7XG4gICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHNhdmVEYXRhKTtcbiAgfTtcblxuICByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IFtTQVZFX0tFWV06IHNhdmVEYXRhIH0pLCB7IGludGVydmFsTXM6IDEyMDAwIH0pO1xuXG4gIGNvbnN0IG92ZXJsYXkgPSBuZXcgT3ZlcmxheU1hbmFnZXIoe1xuICAgIG9uU3RhcnRHYW1lOiAoY2hhcHRlcklkKSA9PiB7XG4gICAgICBzb3VuZC51bmxvY2soKTtcbiAgICAgIG1hcFNjZW5lLnN0YXJ0Q2hhcHRlcihjaGFwdGVySWQpO1xuICAgIH0sXG4gICAgb25Vc2VMYW50ZXJuOiAoKSA9PiBtYXBTY2VuZS51c2VMYW50ZXJuKCksXG4gICAgb25Vc2VNYXA6ICgpID0+IG1hcFNjZW5lLnVzZUNvZGVkTWFwKCksXG4gICAgb25Vc2VQYXNzOiAoKSA9PiBtYXBTY2VuZS51c2VUcmF2ZWxQYXNzKCksXG4gICAgb25Ub2dnbGVNdXRlOiAoKSA9PiBzb3VuZC50b2dnbGVNdXRlKCksXG4gICAgb25Ta2lwVHV0b3JpYWw6ICgpID0+IG1hcFNjZW5lLnNraXBUdXRvcmlhbCgpLFxuICAgIG9uTW9kYWxQYXVzZUNoYW5nZTogKHBhdXNlZCkgPT4gbWFwU2NlbmUuc2V0TW9kYWxQYXVzZWQocGF1c2VkKSxcbiAgICBvbk5leHRDaGFwdGVyOiAoKSA9PiBtYXBTY2VuZS5uZXh0Q2hhcHRlcigpLFxuICAgIG9uUmV0cnlDaGFwdGVyOiAoKSA9PiBtYXBTY2VuZS5yZXRyeUNoYXB0ZXIoKSxcbiAgICBvblJldHVyblRvVGl0bGU6ICgpID0+IG1hcFNjZW5lLnNob3dUaXRsZVNjcmVlbigpLFxuICAgIGdldENvbGxlY3RlZFF1b3RlSWRzOiAoKSA9PiBzYXZlRGF0YS5jb2xsZWN0ZWRRdW90ZUlkcyxcbiAgICBnZXRVbmxvY2tlZENoYXB0ZXI6ICgpID0+IHNhdmVEYXRhLnVubG9ja2VkQ2hhcHRlcixcbiAgfSk7XG5cbiAgb3ZlcmxheS5zZXRNdXRlZFZpc3VhbChzb3VuZC5pc011dGVkKCkpO1xuICBtYXBTY2VuZS5zZXREZXBlbmRlbmNpZXMoeyBzb3VuZCwgb3ZlcmxheSwgc2F2ZURhdGEsIHBlcnNpc3RTYXZlIH0pO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGIxMzI0JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQsXG4gICAgfSxcbiAgICBzY2VuZTogW21hcFNjZW5lXSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSB0eXBlZCB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIGRldGVybWluaXN0aWMgdGVzdGluZyAmIGRlYnVnZ2luZ1xuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gbWFwU2NlbmUuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcCA9IDEgLyA2MDtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzIC8gc3RlcCkpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIG1hcFNjZW5lLnN0ZXBTaW0oc3RlcCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIG1hcFNjZW5lLnNldE1vZGFsUGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgbWFwU2NlbmUuc2V0TW9kYWxQYXVzZWQoZmFsc2UpO1xuICAgIH0sXG4gICAgc3RhcnRDaGFwdGVyKGNoYXB0ZXJOdW06IG51bWJlcikge1xuICAgICAgbWFwU2NlbmUuc3RhcnRDaGFwdGVyKGNoYXB0ZXJOdW0pO1xuICAgIH0sXG4gICAgc2tpcFR1dG9yaWFsKCkge1xuICAgICAgbWFwU2NlbmUuc2tpcFR1dG9yaWFsKCk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgU291bmRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBtZ3I6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBoZWFydGJlYXRDb29sZG93biA9IDA7XG4gIHByaXZhdGUgZm9vdHN0ZXBDb29sZG93biA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuNDIsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2xhbnRlcm5zX29mX2ZyZWVkb21fbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA2MCxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9zdGFybGlnaHQubXAzJyxcbiAgICAgIGZvb3RzdGVwOiAnYXNzZXRzL2F1ZGlvL3NmeF9mb290c3RlcC53YXYnLFxuICAgICAgbGFudGVybjogJ2Fzc2V0cy9hdWRpby9zZnhfbGFudGVybi53YXYnLFxuICAgICAgaGVhcnRiZWF0OiAnYXNzZXRzL2F1ZGlvL3NmeF9oZWFydGJlYXQud2F2JyxcbiAgICAgIG1hcDogJ2Fzc2V0cy9hdWRpby9zZnhfbWFwLndhdicsXG4gICAgICBwYXNzOiAnYXNzZXRzL2F1ZGlvL3NmeF9wYXNzLndhdicsXG4gICAgICBjaGltZTogJ2Fzc2V0cy9hdWRpby9zZnhfY2hpbWUud2F2JyxcbiAgICAgIGFsZXJ0OiAnYXNzZXRzL2F1ZGlvL3NmeF9hbGVydC53YXYnLFxuICAgICAgdmljdG9yeTogJ2Fzc2V0cy9hdWRpby9zZnhfdmljdG9yeS53YXYnLFxuICAgIH0pO1xuICAgIGlmICh0aGlzLnVubG9ja2VkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuc3RhcnRCZ20oKTtcbiAgICB9XG4gIH1cblxuICB1bmxvY2soKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnVubG9ja2VkKSB7XG4gICAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5zdGFydEJnbSgpO1xuICAgIH1cbiAgfVxuXG4gIHN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmJnbVN0YXJ0ZWQpIHJldHVybjtcbiAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjksIGZhZGVNczogOTAwIH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLnVubG9jaygpO1xuICAgIHJldHVybiB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cblxuICBwbGF5U2Z4KFxuICAgIGtleTogJ2Zvb3RzdGVwJyB8ICdsYW50ZXJuJyB8ICdoZWFydGJlYXQnIHwgJ21hcCcgfCAncGFzcycgfCAnY2hpbWUnIHwgJ2FsZXJ0JyB8ICd2aWN0b3J5JyxcbiAgICBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9XG4gICk6IHZvaWQge1xuICAgIGlmICghdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIHRoaXMubWdyLnBsYXlTZngoa2V5LCBvcHRzKTtcbiAgfVxuXG4gIHRpY2tGb290c3RlcChkdDogbnVtYmVyLCBpc01vdmluZzogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICghaXNNb3ZpbmcpIHtcbiAgICAgIHRoaXMuZm9vdHN0ZXBDb29sZG93biA9IE1hdGgubWluKHRoaXMuZm9vdHN0ZXBDb29sZG93biwgMC4wOCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuZm9vdHN0ZXBDb29sZG93biAtPSBkdDtcbiAgICBpZiAodGhpcy5mb290c3RlcENvb2xkb3duIDw9IDApIHtcbiAgICAgIHRoaXMuZm9vdHN0ZXBDb29sZG93biA9IDAuMzI7XG4gICAgICB0aGlzLnBsYXlTZngoJ2Zvb3RzdGVwJywgeyB2b2x1bWU6IDAuMzUsIHJhdGU6IDAuOTUsIGppdHRlcjogMC4wOCB9KTtcbiAgICB9XG4gIH1cblxuICB0aWNrSGVhcnRiZWF0KGR0OiBudW1iZXIsIHByb3hpbWl0eTAxOiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBpZiAocHJveGltaXR5MDEgPD0gMC4wNSkge1xuICAgICAgdGhpcy5oZWFydGJlYXRDb29sZG93biA9IE1hdGgubWluKHRoaXMuaGVhcnRiZWF0Q29vbGRvd24sIDAuMTIpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICB0aGlzLmhlYXJ0YmVhdENvb2xkb3duIC09IGR0O1xuICAgIGlmICh0aGlzLmhlYXJ0YmVhdENvb2xkb3duIDw9IDApIHtcbiAgICAgIC8vIENsb3NlciBwYXRyb2wgLT4gZmFzdGVyLCBsb3VkZXIgaGVhcnRiZWF0IHB1bHNlXG4gICAgICB0aGlzLmhlYXJ0YmVhdENvb2xkb3duID0gMS4xNSAtIHByb3hpbWl0eTAxICogMC42ODtcbiAgICAgIHRoaXMucGxheVNmeCgnaGVhcnRiZWF0Jywge1xuICAgICAgICB2b2x1bWU6IDAuMjggKyBwcm94aW1pdHkwMSAqIDAuNjUsXG4gICAgICAgIHJhdGU6IDAuOTIgKyBwcm94aW1pdHkwMSAqIDAuMixcbiAgICAgIH0pO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFNvdW5kQ29udHJvbGxlciB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IENIQVBURVJTIH0gZnJvbSAnLi4vZGF0YS9jaGFwdGVycyc7XG5pbXBvcnQgeyBQUklNQVJZX1FVT1RFUywgU1lTVEVNX0VYUExBTkFUSU9OUyB9IGZyb20gJy4uL2RhdGEvaGlzdG9yaWNhbENvbnRlbnQnO1xuaW1wb3J0IHtcbiAgQnJpZGdlRGVmLFxuICBDaGFwdGVyRGVmLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgTm9kZURlZixcbiAgUGF0cm9sRGVmLFxuICBTYXZlRGF0YSxcbiAgU2NyZWVuU3RhdGUsXG4gIFZlYzIsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IE92ZXJsYXlNYW5hZ2VyIH0gZnJvbSAnLi4vdWkvT3ZlcmxheU1hbmFnZXInO1xuXG5pbnRlcmZhY2UgUnVudGltZVBhdHJvbCB7XG4gIGRlZjogUGF0cm9sRGVmO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgYW5nbGU6IG51bWJlcjtcbiAgd3BJbmRleDogbnVtYmVyO1xuICB3cERpcjogMSB8IC0xO1xuICBwYXVzZVRpbWVyOiBudW1iZXI7XG4gIHN1c3BpY2lvbjogbnVtYmVyOyAvLyAwLi4xXG4gIHdhc0FsZXJ0aW5nOiBib29sZWFuO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbn1cblxuaW50ZXJmYWNlIFJ1bnRpbWVOb2RlIHtcbiAgZGVmOiBOb2RlRGVmO1xuICB2aXNpdGVkOiBib29sZWFuO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgbGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICByaW5nQ29sb3I6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFJ1bnRpbWVCcmlkZ2Uge1xuICBkZWY6IEJyaWRnZURlZjtcbiAgdW5sb2NrZWQ6IGJvb2xlYW47XG4gIGNoZWNrcG9pbnRTcHJpdGU/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBTY2VuZURlcHMge1xuICBzb3VuZDogU291bmRDb250cm9sbGVyO1xuICBvdmVybGF5OiBPdmVybGF5TWFuYWdlcjtcbiAgc2F2ZURhdGE6IFNhdmVEYXRhO1xuICBwZXJzaXN0U2F2ZTogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIE1hcFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBkZXBzITogU2NlbmVEZXBzO1xuICBwcml2YXRlIHNjcmVlblN0YXRlOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkQnlNb2RhbCA9IGZhbHNlO1xuICBwcml2YXRlIGNoYXB0ZXJJbmRleCA9IDA7XG4gIHByaXZhdGUgY2hhcHRlciE6IENoYXB0ZXJEZWY7XG5cbiAgLy8gUGxheWVyIHN0YXRlXG4gIHByaXZhdGUgcGxheWVyWCA9IDIwMDtcbiAgcHJpdmF0ZSBwbGF5ZXJZID0gOTAwO1xuICBwcml2YXRlIGNoZWNrcG9pbnRQb3M6IFZlYzIgPSB7IHg6IDIwMCwgeTogOTAwIH07XG4gIHByaXZhdGUgcGxheWVyRmFjaW5nID0gMTtcbiAgcHJpdmF0ZSB3YWxrUGhhc2UgPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBsaXZlcyA9IDM7XG4gIHByaXZhdGUgaW5Db3ZlciA9IGZhbHNlO1xuICBwcml2YXRlIGxhbnRlcm5CcmlnaHQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYW50ZXJuUHVsc2VUaW1lciA9IDA7XG4gIHByaXZhdGUgbWFwUmV2ZWFsTGVmdCA9IDA7XG4gIHByaXZhdGUgcGFzc0FjdGl2ZUxlZnQgPSAwO1xuICBwcml2YXRlIG1hcHNDb3VudCA9IDI7XG4gIHByaXZhdGUgcGFzc2VzQ291bnQgPSAwO1xuICBwcml2YXRlIGludnVsblRpbWVyID0gMDtcblxuICAvLyBJbnRlcmFjdGl2ZSB0dXRvcmlhbCBzdGF0ZSAoQ2hhcHRlciAxOiBzdGVwcyAxLi40LCAwID0gaW5hY3RpdmUpXG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwID0gMDtcbiAgcHJpdmF0ZSB0dXRvcmlhbFRhcmdldDogVmVjMiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGNsb3NlQ2FsbFRldGhlclRpbWVyID0gMDtcbiAgcHJpdmF0ZSBjbG9zZUNhbGxGcm9tOiBWZWMyIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gV29ybGQgJiBkaXNwbGF5IG9iamVjdHNcbiAgcHJpdmF0ZSB0aXRsZUdyb3VwOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdGl0bGVTdGFyczogQXJyYXk8eyBkb3Q6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7IHBoYXNlOiBudW1iZXI7IHNwZWVkOiBudW1iZXIgfT4gPSBbXTtcbiAgcHJpdmF0ZSB3b3JsZENvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG1hcFRpbGU6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdGVycmFpbkdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2lnaHRHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHJvdXRlR2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBmeEdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcGxheWVyU3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2UgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsYW50ZXJuR2xvdzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcGF0cm9sczogUnVudGltZVBhdHJvbFtdID0gW107XG4gIHByaXZhdGUgbm9kZXM6IFJ1bnRpbWVOb2RlW10gPSBbXTtcbiAgcHJpdmF0ZSBicmlkZ2VzOiBSdW50aW1lQnJpZGdlW10gPSBbXTtcblxuICAvLyBJbnB1dCBzdGF0ZVxuICBwcml2YXRlIGN1cnNvcnM6IFBoYXNlci5UeXBlcy5JbnB1dC5LZXlib2FyZC5DdXJzb3JLZXlzIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUga2V5czogUmVjb3JkPHN0cmluZywgUGhhc2VyLklucHV0LktleWJvYXJkLktleT4gPSB7fTtcbiAgcHJpdmF0ZSBwb2ludGVyVGFyZ2V0OiBWZWMyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaXNQb2ludGVyRG93biA9IGZhbHNlO1xuICBwcml2YXRlIGVsYXBzZWRTZWMgPSAwO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNjZW5lUmVhZHkgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwZW5kaW5nQ2hhcHRlcjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ01hcFNjZW5lJyk7XG4gIH1cblxuICBzZXREZXBlbmRlbmNpZXMoZGVwczogU2NlbmVEZXBzKTogdm9pZCB7XG4gICAgdGhpcy5kZXBzID0gZGVwcztcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtYXBfcGFyY2htZW50X3RpbGUnLCAnYXNzZXRzL2JhY2tncm91bmRzL21hcF9wYXJjaG1lbnRfdGlsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RpdGxlX2JhY2tkcm9wJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy90aXRsZV9iYWNrZHJvcC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NvbmR1Y3RvcicsICdhc3NldHMvc3ByaXRlcy9jb25kdWN0b3IucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwYXRyb2wnLCAnYXNzZXRzL3Nwcml0ZXMvcGF0cm9sLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2FmZWhvdXNlJywgJ2Fzc2V0cy9zcHJpdGVzL3NhZmVob3VzZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3ByaW50c2hvcCcsICdhc3NldHMvc3ByaXRlcy9wcmludHNob3AucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwaW5lX2NsdXN0ZXInLCAnYXNzZXRzL3Nwcml0ZXMvcGluZV9jbHVzdGVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2hlY2twb2ludCcsICdhc3NldHMvc3ByaXRlcy9jaGVja3BvaW50LnBuZycpO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIENsZWFuIHNpbmdsZXRvbiByZXNldFxuICAgIHRoaXMucGF1c2VkQnlNb2RhbCA9IGZhbHNlO1xuICAgIHRoaXMucG9pbnRlclRhcmdldCA9IG51bGw7XG4gICAgdGhpcy5pc1BvaW50ZXJEb3duID0gZmFsc2U7XG4gICAgdGhpcy5wbGF5ZXJGYWNpbmcgPSAxO1xuICAgIHRoaXMud2Fsa1BoYXNlID0gMDtcbiAgICB0aGlzLnBhdHJvbHMgPSBbXTtcbiAgICB0aGlzLm5vZGVzID0gW107XG4gICAgdGhpcy5icmlkZ2VzID0gW107XG4gICAgdGhpcy50aXRsZVN0YXJzID0gW107XG4gICAgdGhpcy5lbGFwc2VkU2VjID0gMDtcblxuICAgIC8vIFNvZnQgcmFkaWFsIGxhbnRlcm4gZ2xvdyB0ZXh0dXJlIChjcmVhdGVkIG9uY2UgYWNyb3NzIHJlc3RhcnRzKVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2xhbnRlcm5faGFsbycpKSB7XG4gICAgICBjb25zdCB0ZXggPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygnbGFudGVybl9oYWxvJywgMjU2LCAyNTYpO1xuICAgICAgaWYgKHRleCkge1xuICAgICAgICBjb25zdCBjdHggPSB0ZXguZ2V0Q29udGV4dCgpO1xuICAgICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KDEyOCwgMTI4LCA4LCAxMjgsIDEyOCwgMTI4KTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyMjQsIDE1MCwgMC43MiknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC4zNSwgJ3JnYmEoMjQ1LCAxODUsIDkxLCAwLjM0KScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjcsICdyZ2JhKDI0NSwgMTY1LCA2NSwgMC4xMCknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjQ1LCAxNjUsIDY1LCAwKScpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIDI1NiwgMjU2KTtcbiAgICAgICAgdGV4LnJlZnJlc2goKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBJbnB1dCBiaW5kaW5nc1xuICAgIGlmICh0aGlzLmlucHV0LmtleWJvYXJkKSB7XG4gICAgICB0aGlzLmN1cnNvcnMgPSB0aGlzLmlucHV0LmtleWJvYXJkLmNyZWF0ZUN1cnNvcktleXMoKTtcbiAgICAgIHRoaXMua2V5cyA9IHtcbiAgICAgICAgVzogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpLFxuICAgICAgICBBOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSksXG4gICAgICAgIFM6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TKSxcbiAgICAgICAgRDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkQpLFxuICAgICAgICBPTkU6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5PTkUpLFxuICAgICAgICBUV086IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5UV08pLFxuICAgICAgICBUSFJFRTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlRIUkVFKSxcbiAgICAgICAgTTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLk0pLFxuICAgICAgfTtcbiAgICAgIHRoaXMua2V5cy5PTkUub24oJ2Rvd24nLCAoKSA9PiB0aGlzLnVzZUxhbnRlcm4oKSk7XG4gICAgICB0aGlzLmtleXMuVFdPLm9uKCdkb3duJywgKCkgPT4gdGhpcy51c2VDb2RlZE1hcCgpKTtcbiAgICAgIHRoaXMua2V5cy5USFJFRS5vbignZG93bicsICgpID0+IHRoaXMudXNlVHJhdmVsUGFzcygpKTtcbiAgICAgIHRoaXMua2V5cy5NLm9uKCdkb3duJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBtdXRlZCA9IHRoaXMuZGVwcy5zb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMuZGVwcy5vdmVybGF5LnNldE11dGVkVmlzdWFsKG11dGVkKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFRvdWNoIC8gQ2xpY2stdG8tbW92ZSBkaXJlY3RseSBvbiBtYXBcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgdGhpcy5kZXBzLnNvdW5kLnVubG9jaygpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZEJ5TW9kYWwpIHJldHVybjtcbiAgICAgIHRoaXMuaXNQb2ludGVyRG93biA9IHRydWU7XG4gICAgICBjb25zdCB3cCA9IHRoaXMuY2FtZXJhcy5tYWluLmdldFdvcmxkUG9pbnQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgdGhpcy5wb2ludGVyVGFyZ2V0ID0geyB4OiB3cC54LCB5OiB3cC55IH07XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5pc1BvaW50ZXJEb3duIHx8IHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZEJ5TW9kYWwpIHJldHVybjtcbiAgICAgIGNvbnN0IHdwID0gdGhpcy5jYW1lcmFzLm1haW4uZ2V0V29ybGRQb2ludChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICB0aGlzLnBvaW50ZXJUYXJnZXQgPSB7IHg6IHdwLngsIHk6IHdwLnkgfTtcbiAgICB9KTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICB0aGlzLmlzUG9pbnRlckRvd24gPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9ICgpID0+IHRoaXMuYXBwbHlSZXNwb25zaXZlQ2FtZXJhKCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmVSZWFkeSA9IGZhbHNlO1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgICAgdGhpcy5yZXNpemVIYW5kbGVyID0gbnVsbDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuc2NlbmVSZWFkeSA9IHRydWU7XG4gICAgaWYgKHRoaXMucGVuZGluZ0NoYXB0ZXIgIT09IG51bGwpIHtcbiAgICAgIGNvbnN0IGNoID0gdGhpcy5wZW5kaW5nQ2hhcHRlcjtcbiAgICAgIHRoaXMucGVuZGluZ0NoYXB0ZXIgPSBudWxsO1xuICAgICAgdGhpcy5zdGFydENoYXB0ZXIoY2gpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmJ1aWxkVGl0bGVCYWNrZHJvcCgpO1xuICAgICAgdGhpcy5zaG93VGl0bGVTY3JlZW4oKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVGl0bGVCYWNrZHJvcCgpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyVGl0bGVCYWNrZHJvcCgpO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMSk7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5pbWFnZSh3IC8gMiwgaCAvIDIsICd0aXRsZV9iYWNrZHJvcCcpO1xuICAgIGNvbnN0IGNvdmVyU2NhbGUgPSBNYXRoLm1heCh3IC8gYmcud2lkdGgsIGggLyBiZy5oZWlnaHQpO1xuICAgIGJnLnNldFNjYWxlKGNvdmVyU2NhbGUpO1xuICAgIGNvbnRhaW5lci5hZGQoYmcpO1xuXG4gICAgLy8gU3VidGxlIGFuaW1hdGVkIHN0YXJzIG92ZXIgdGhlIHNreVxuICAgIHRoaXMudGl0bGVTdGFycyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjg7IGkrKykge1xuICAgICAgY29uc3Qgc3ggPSAoKGkgKiAxOTcgKyA4MykgJSAxMDAwKSAvIDEwMDAgKiB3O1xuICAgICAgY29uc3Qgc3kgPSAoKGkgKiAxMzEgKyA0MSkgJSA0NTApIC8gMTAwMCAqIGg7XG4gICAgICBjb25zdCBkb3QgPSB0aGlzLmFkZC5jaXJjbGUoc3gsIHN5LCBpICUgNSA9PT0gMCA/IDIuNCA6IDEuNSwgMHhmZmYzY2YsIDAuNzUpO1xuICAgICAgY29udGFpbmVyLmFkZChkb3QpO1xuICAgICAgdGhpcy50aXRsZVN0YXJzLnB1c2goeyBkb3QsIHBoYXNlOiBpICogMC43LCBzcGVlZDogMS40ICsgKGkgJSA0KSAqIDAuNDUgfSk7XG4gICAgfVxuICAgIHRoaXMudGl0bGVHcm91cCA9IGNvbnRhaW5lcjtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJUaXRsZUJhY2tkcm9wKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnRpdGxlR3JvdXApIHtcbiAgICAgIHRoaXMudGl0bGVHcm91cC5kZXN0cm95KHRydWUpO1xuICAgICAgdGhpcy50aXRsZUdyb3VwID0gbnVsbDtcbiAgICAgIHRoaXMudGl0bGVTdGFycyA9IFtdO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJXb3JsZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy53b3JsZENvbnRhaW5lcikge1xuICAgICAgdGhpcy53b3JsZENvbnRhaW5lci5kZXN0cm95KHRydWUpO1xuICAgICAgdGhpcy53b3JsZENvbnRhaW5lciA9IG51bGw7XG4gICAgfVxuICAgIHRoaXMubWFwVGlsZSA9IG51bGw7XG4gICAgdGhpcy50ZXJyYWluR2Z4ID0gbnVsbDtcbiAgICB0aGlzLnNpZ2h0R2Z4ID0gbnVsbDtcbiAgICB0aGlzLnJvdXRlR2Z4ID0gbnVsbDtcbiAgICB0aGlzLmZ4R2Z4ID0gbnVsbDtcbiAgICB0aGlzLnBsYXllclNwcml0ZSA9IG51bGw7XG4gICAgdGhpcy5sYW50ZXJuR2xvdyA9IG51bGw7XG4gICAgdGhpcy5wYXRyb2xzID0gW107XG4gICAgdGhpcy5ub2RlcyA9IFtdO1xuICAgIHRoaXMuYnJpZGdlcyA9IFtdO1xuICB9XG5cbiAgc2hvd1RpdGxlU2NyZWVuKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICAgIHRoaXMucGF1c2VkQnlNb2RhbCA9IGZhbHNlO1xuICAgIHRoaXMuY2xlYXJXb3JsZCgpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnN0b3BGb2xsb3coKTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRab29tKDEpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldFNjcm9sbCgwLCAwKTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5yZW1vdmVCb3VuZHMoKTtcbiAgICB0aGlzLmJ1aWxkVGl0bGVCYWNrZHJvcCgpO1xuICAgIHRoaXMuZGVwcy5vdmVybGF5LnNob3dUaXRsZSgpO1xuICB9XG5cbiAgc3RhcnRDaGFwdGVyKGNoYXB0ZXJOdW06IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZGVwcy5zb3VuZC51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuc2NlbmVSZWFkeSkge1xuICAgICAgdGhpcy5wZW5kaW5nQ2hhcHRlciA9IGNoYXB0ZXJOdW07XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IGlkeCA9IE1hdGgubWF4KDAsIE1hdGgubWluKENIQVBURVJTLmxlbmd0aCAtIDEsIGNoYXB0ZXJOdW0gLSAxKSk7XG4gICAgdGhpcy5jaGFwdGVySW5kZXggPSBpZHg7XG4gICAgdGhpcy5jaGFwdGVyID0gQ0hBUFRFUlNbaWR4XTtcbiAgICB0aGlzLnNjcmVlblN0YXRlID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGF1c2VkQnlNb2RhbCA9IGZhbHNlO1xuICAgIHRoaXMucGxheWVyRmFjaW5nID0gMTtcbiAgICB0aGlzLndhbGtQaGFzZSA9IDA7XG5cbiAgICB0aGlzLmNsZWFyVGl0bGVCYWNrZHJvcCgpO1xuICAgIHRoaXMuY2xlYXJXb3JsZCgpO1xuXG4gICAgLy8gUmVzZXQgY2hhcHRlciBzdGF0c1xuICAgIHRoaXMucGxheWVyWCA9IHRoaXMuY2hhcHRlci5zdGFydFBvcy54O1xuICAgIHRoaXMucGxheWVyWSA9IHRoaXMuY2hhcHRlci5zdGFydFBvcy55O1xuICAgIHRoaXMuY2hlY2twb2ludFBvcyA9IHsgLi4udGhpcy5jaGFwdGVyLnN0YXJ0UG9zIH07XG4gICAgdGhpcy5saXZlcyA9IDM7XG4gICAgdGhpcy5pbkNvdmVyID0gZmFsc2U7XG4gICAgdGhpcy5sYW50ZXJuQnJpZ2h0ID0gZmFsc2U7XG4gICAgdGhpcy5sYW50ZXJuUHVsc2VUaW1lciA9IDA7XG4gICAgdGhpcy5tYXBSZXZlYWxMZWZ0ID0gMDtcbiAgICB0aGlzLnBhc3NBY3RpdmVMZWZ0ID0gMDtcbiAgICB0aGlzLmludnVsblRpbWVyID0gMDtcbiAgICB0aGlzLmNsb3NlQ2FsbFRldGhlclRpbWVyID0gMDtcbiAgICB0aGlzLnBvaW50ZXJUYXJnZXQgPSBudWxsO1xuICAgIHRoaXMubWFwc0NvdW50ID0gdGhpcy5jaGFwdGVyLnN0YXJ0aW5nS2l0Lm1hcHM7XG4gICAgdGhpcy5wYXNzZXNDb3VudCA9IHRoaXMuY2hhcHRlci5zdGFydGluZ0tpdC5wYXNzZXM7XG5cbiAgICB0aGlzLmJ1aWxkQ2hhcHRlcldvcmxkKCk7XG4gICAgdGhpcy5kZXBzLm92ZXJsYXkuc2hvd0dhbWVwbGF5KHRoaXMuY2hhcHRlci5pZCwgdGhpcy5jaGFwdGVyLm9iamVjdGl2ZSk7XG4gICAgdGhpcy5hcHBseVJlc3BvbnNpdmVDYW1lcmEoKTtcblxuICAgIC8vIEludGVyYWN0aXZlIHR1dG9yaWFsIG9uIENoYXB0ZXIgMSAodW5sZXNzIGFscmVhZHkgY29tcGxldGVkKVxuICAgIGlmICh0aGlzLmNoYXB0ZXIuaWQgPT09IDEgJiYgIXRoaXMuZGVwcy5zYXZlRGF0YS50dXRvcmlhbENvbXBsZXRlZCkge1xuICAgICAgdGhpcy5zdGFydFR1dG9yaWFsU3RlcCgxKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAwO1xuICAgICAgdGhpcy50dXRvcmlhbFRhcmdldCA9IG51bGw7XG4gICAgICB0aGlzLmRlcHMub3ZlcmxheS5oaWRlVHV0b3JpYWwoKTtcbiAgICB9XG5cbiAgICAvLyBUcmlnZ2VyIGNoYXB0ZXIncyBuZXctc3lzdGVtIGV4cGxhbmF0aW9uIGlmIG5vdCBzZWVuIHlldFxuICAgIGlmICh0aGlzLmNoYXB0ZXIuaW50cm9FeHBsYW5hdGlvbklkKSB7XG4gICAgICB0aGlzLnRyaWdnZXJFeHBsYW5hdGlvbk9uY2UodGhpcy5jaGFwdGVyLmludHJvRXhwbGFuYXRpb25JZCk7XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jT3ZlcmxheUh1ZChmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQ2hhcHRlcldvcmxkKCk6IHZvaWQge1xuICAgIGNvbnN0IGNoID0gdGhpcy5jaGFwdGVyO1xuICAgIGNvbnN0IHJvb3QgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy53b3JsZENvbnRhaW5lciA9IHJvb3Q7XG5cbiAgICAvLyAxLiBTZWFtbGVzcyBwYXJjaG1lbnQgbWFwIGJhY2tncm91bmQgdGlsZVxuICAgIHRoaXMubWFwVGlsZSA9IHRoaXMuYWRkXG4gICAgICAudGlsZVNwcml0ZShjaC53b3JsZFdpZHRoIC8gMiwgY2gud29ybGRIZWlnaHQgLyAyLCBjaC53b3JsZFdpZHRoLCBjaC53b3JsZEhlaWdodCwgJ21hcF9wYXJjaG1lbnRfdGlsZScpXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgcm9vdC5hZGQodGhpcy5tYXBUaWxlKTtcblxuICAgIC8vIDIuIFRlcnJhaW4gbGF5ZXIgKHJpdmVycywgYnJpZGdlcywgYW50aXF1ZSBjb21wYXNzIHJvc2UsIHN1YnRsZSBjYXJ0b2dyYXBoaWMgYm9yZGVyKVxuICAgIHRoaXMudGVycmFpbkdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgcm9vdC5hZGQodGhpcy50ZXJyYWluR2Z4KTtcblxuICAgIC8vIDMuIENvZGVkIHJvdXRlIGhpbnRzICYgdHV0b3JpYWwgZ3VpZGVzIGxheWVyXG4gICAgdGhpcy5yb3V0ZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgcm9vdC5hZGQodGhpcy5yb3V0ZUdmeCk7XG5cbiAgICAvLyA0LiBQaW5lIGNvdmVyIHpvbmVzIChzaGFkb3cgY2lyY2xlcyArIHBpbmVfY2x1c3RlciBzcHJpdGVzKVxuICAgIGZvciAoY29uc3QgY3ogb2YgY2guY292ZXJab25lcykge1xuICAgICAgY29uc3Qgc2hhZG93ID0gdGhpcy5hZGQuY2lyY2xlKGN6LngsIGN6LnksIGN6LnJhZGl1cywgMHgwNjEwMWUsIDAuNTUpO1xuICAgICAgc2hhZG93LnNldFN0cm9rZVN0eWxlKDEuNSwgMHg1YzhjN2EsIDAuMzUpO1xuICAgICAgcm9vdC5hZGQoc2hhZG93KTtcblxuICAgICAgY29uc3QgcGluZSA9IHRoaXMuYWRkLmltYWdlKGN6LngsIGN6LnkgLSA2LCAncGluZV9jbHVzdGVyJyk7XG4gICAgICBjb25zdCBzY2FsZSA9IChjei5yYWRpdXMgKiAyLjA1KSAvIDI1NjtcbiAgICAgIHBpbmUuc2V0U2NhbGUoc2NhbGUpLnNldEFscGhhKDAuOTIpO1xuICAgICAgcm9vdC5hZGQocGluZSk7XG4gICAgfVxuXG4gICAgLy8gNS4gQnJpZGdlcyAmIENoZWNrcG9pbnRzXG4gICAgdGhpcy5icmlkZ2VzID0gW107XG4gICAgZm9yIChjb25zdCBiIG9mIGNoLmJyaWRnZXMpIHtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gIWIucmVxdWlyZXNTaWduYWw7XG4gICAgICBsZXQgY2hlY2twb2ludFNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlIHwgdW5kZWZpbmVkO1xuICAgICAgaWYgKGIucmVxdWlyZXNQYXNzKSB7XG4gICAgICAgIGNoZWNrcG9pbnRTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAgIC5pbWFnZShiLnggKyBiLndpZHRoIC8gMiwgYi55ICsgYi5oZWlnaHQgLyAyIC0gMTIsICdjaGVja3BvaW50JylcbiAgICAgICAgICAuc2V0U2NhbGUoMC41Mik7XG4gICAgICAgIHJvb3QuYWRkKGNoZWNrcG9pbnRTcHJpdGUpO1xuICAgICAgfVxuICAgICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChiLnggKyBiLndpZHRoIC8gMiwgYi55IC0gMTYsIGIubGFiZWwsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgY29sb3I6ICcjZjVlZWRjJyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDExLCAxOSwgMzYsIDAuODIpJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDMgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgcm9vdC5hZGQobGFiZWwpO1xuICAgICAgdGhpcy5icmlkZ2VzLnB1c2goeyBkZWY6IGIsIHVubG9ja2VkLCBjaGVja3BvaW50U3ByaXRlLCBsYWJlbCB9KTtcbiAgICB9XG5cbiAgICAvLyA2LiBNYXAgTm9kZXMgKFNhZmUtSG91c2VzLCBQcmludC1TaG9wcywgU2lnbmFsIFBvc3RzLCBTdXBwbHkgQ2FjaGVzLCBHb2FsKVxuICAgIHRoaXMubm9kZXMgPSBbXTtcbiAgICBmb3IgKGNvbnN0IG4gb2YgY2gubm9kZXMpIHtcbiAgICAgIGxldCB0ZXggPSAnc2FmZWhvdXNlJztcbiAgICAgIGxldCBzY2FsZSA9IDAuNDQ7XG4gICAgICBsZXQgcmluZ0NvbG9yID0gMHhmMGI4NWE7XG4gICAgICBpZiAobi50eXBlID09PSAncHJpbnRzaG9wJykge1xuICAgICAgICB0ZXggPSAncHJpbnRzaG9wJztcbiAgICAgICAgc2NhbGUgPSAwLjQ0O1xuICAgICAgICByaW5nQ29sb3IgPSAweDhhZDRmZjtcbiAgICAgIH0gZWxzZSBpZiAobi50eXBlID09PSAnZ29hbCcpIHtcbiAgICAgICAgdGV4ID0gJ3NhZmVob3VzZSc7XG4gICAgICAgIHNjYWxlID0gMC41MjtcbiAgICAgICAgcmluZ0NvbG9yID0gMHg3ZWYwYjU7XG4gICAgICB9IGVsc2UgaWYgKG4udHlwZSA9PT0gJ3NpZ25hbF9wb3N0Jykge1xuICAgICAgICB0ZXggPSAnY2hlY2twb2ludCc7XG4gICAgICAgIHNjYWxlID0gMC4zMjtcbiAgICAgICAgcmluZ0NvbG9yID0gMHhmZmNmNmU7XG4gICAgICB9IGVsc2UgaWYgKG4udHlwZSA9PT0gJ3N1cHBseV9jYWNoZScpIHtcbiAgICAgICAgdGV4ID0gJ3BpbmVfY2x1c3Rlcic7XG4gICAgICAgIHNjYWxlID0gMC4yNTtcbiAgICAgICAgcmluZ0NvbG9yID0gMHhlOGQwOGU7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKG4ueCwgbi55LCB0ZXgpLnNldFNjYWxlKHNjYWxlKTtcbiAgICAgIGlmIChuLnR5cGUgPT09ICdzdXBwbHlfY2FjaGUnKSB7XG4gICAgICAgIHNwcml0ZS5zZXRUaW50KDB4ZjVkNjhlKTtcbiAgICAgIH1cbiAgICAgIHJvb3QuYWRkKHNwcml0ZSk7XG5cbiAgICAgIGNvbnN0IGJhZGdlVGFnID1cbiAgICAgICAgbi50eXBlID09PSAnZ29hbCdcbiAgICAgICAgICA/IGBcdTI2MDUgJHtuLm5hbWV9YFxuICAgICAgICAgIDogbi50eXBlID09PSAncHJpbnRzaG9wJ1xuICAgICAgICAgICAgPyBgXHUyNzI2ICR7bi5uYW1lfWBcbiAgICAgICAgICAgIDogbi5uYW1lO1xuXG4gICAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KG4ueCwgbi55ICsgNTIsIGJhZGdlVGFnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogbi50eXBlID09PSAnZ29hbCcgPyAnIzljZjVjNicgOiAnI2Y3ZTViNycsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgxMCwgMTgsIDM0LCAwLjg2KScsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiA3LCB5OiAzIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIHJvb3QuYWRkKGxhYmVsKTtcblxuICAgICAgdGhpcy5ub2Rlcy5wdXNoKHsgZGVmOiBuLCB2aXNpdGVkOiBmYWxzZSwgc3ByaXRlLCBsYWJlbCwgcmluZ0NvbG9yIH0pO1xuICAgIH1cblxuICAgIC8vIDcuIENoYWxrLW1hcmsgc2lnaHRsaW5lcyBncmFwaGljcyAoZHJhd24gdW5kZXJuZWF0aCBzcHJpdGVzKVxuICAgIHRoaXMuc2lnaHRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHJvb3QuYWRkKHRoaXMuc2lnaHRHZngpO1xuXG4gICAgLy8gOC4gUGF0cm9sc1xuICAgIHRoaXMucGF0cm9scyA9IFtdO1xuICAgIGZvciAoY29uc3QgcCBvZiBjaC5wYXRyb2xzKSB7XG4gICAgICBjb25zdCBzdGFydCA9IHAud2F5cG9pbnRzWzBdO1xuICAgICAgY29uc3QgbmV4dCA9IHAud2F5cG9pbnRzWzFdID8/IHN0YXJ0O1xuICAgICAgY29uc3QgYW5nbGUgPSBNYXRoLmF0YW4yKG5leHQueSAtIHN0YXJ0LnksIG5leHQueCAtIHN0YXJ0LngpO1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2Uoc3RhcnQueCwgc3RhcnQueSwgJ3BhdHJvbCcpLnNldFNjYWxlKDAuMzIpO1xuICAgICAgcm9vdC5hZGQoc3ByaXRlKTtcbiAgICAgIHRoaXMucGF0cm9scy5wdXNoKHtcbiAgICAgICAgZGVmOiBwLFxuICAgICAgICB4OiBzdGFydC54LFxuICAgICAgICB5OiBzdGFydC55LFxuICAgICAgICBhbmdsZSxcbiAgICAgICAgd3BJbmRleDogMSAlIHAud2F5cG9pbnRzLmxlbmd0aCxcbiAgICAgICAgd3BEaXI6IDEsXG4gICAgICAgIHBhdXNlVGltZXI6IDAsXG4gICAgICAgIHN1c3BpY2lvbjogMCxcbiAgICAgICAgd2FzQWxlcnRpbmc6IGZhbHNlLFxuICAgICAgICBzcHJpdGUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyA5LiBQbGF5ZXIgbGFudGVybiBnbG93ICsgQ29uZHVjdG9yIHNwcml0ZVxuICAgIHRoaXMubGFudGVybkdsb3cgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHRoaXMucGxheWVyWCwgdGhpcy5wbGF5ZXJZLCAnbGFudGVybl9oYWxvJylcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgLnNldFNjYWxlKDAuNzUpXG4gICAgICAuc2V0QWxwaGEoMC43NSk7XG4gICAgcm9vdC5hZGQodGhpcy5sYW50ZXJuR2xvdyk7XG5cbiAgICB0aGlzLnBsYXllclNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKHRoaXMucGxheWVyWCwgdGhpcy5wbGF5ZXJZLCAnY29uZHVjdG9yJykuc2V0U2NhbGUoMC4zNCk7XG4gICAgcm9vdC5hZGQodGhpcy5wbGF5ZXJTcHJpdGUpO1xuXG4gICAgLy8gMTAuIEZvcmVncm91bmQgRlggZ3JhcGhpY3MgKGNsb3NlLWNhbGwgY2hhbGsgdGV0aGVyLCBwdWxzZSByaW5ncywgTm9ydGggU3RhciBjb21wYXNzKVxuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHJvb3QuYWRkKHRoaXMuZnhHZngpO1xuXG4gICAgLy8gQ2FtZXJhIGJvdW5kcyAmIHNtb290aCBmb2xsb3dcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCb3VuZHMoMCwgMCwgY2gud29ybGRXaWR0aCwgY2gud29ybGRIZWlnaHQpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnN0YXJ0Rm9sbG93KHRoaXMucGxheWVyU3ByaXRlLCB0cnVlLCAwLjEyLCAwLjEyKTtcblxuICAgIHRoaXMuZHJhd1N0YXRpY1RlcnJhaW4oKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlSZXNwb25zaXZlQ2FtZXJhKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5idWlsZFRpdGxlQmFja2Ryb3AoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmNoYXB0ZXIpIHJldHVybjtcbiAgICAvLyBTY2FsZSB6b29tIGdlbnRseSBzbyBib3RoIGRlc2t0b3AgYW5kIG1vYmlsZSBwaG9uZXMgc2VlIHBsZW50eSBvZiB0YWN0aWNhbCBjb250ZXh0XG4gICAgY29uc3QgbWluRGltID0gTWF0aC5taW4odywgaCk7XG4gICAgbGV0IHpvb20gPSAxLjA7XG4gICAgaWYgKG1pbkRpbSA8IDQ0MCkge1xuICAgICAgem9vbSA9IDAuNzI7XG4gICAgfSBlbHNlIGlmIChtaW5EaW0gPCA2MjApIHtcbiAgICAgIHpvb20gPSAwLjg1O1xuICAgIH0gZWxzZSB7XG4gICAgICB6b29tID0gMS4wO1xuICAgIH1cbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRab29tKHpvb20pO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3RhdGljVGVycmFpbigpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudGVycmFpbkdmeCB8fCAhdGhpcy5jaGFwdGVyKSByZXR1cm47XG4gICAgY29uc3QgZyA9IHRoaXMudGVycmFpbkdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICAvLyBBbnRpcXVlIGJvcmRlciBmcmFtZVxuICAgIGcubGluZVN0eWxlKDQsIDB4Yjc4OTNlLCAwLjQ1KTtcbiAgICBnLnN0cm9rZVJlY3QoMTgsIDE4LCB0aGlzLmNoYXB0ZXIud29ybGRXaWR0aCAtIDM2LCB0aGlzLmNoYXB0ZXIud29ybGRIZWlnaHQgLSAzNik7XG5cbiAgICAvLyBSaXZlciBzZWdtZW50c1xuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLmNoYXB0ZXIucml2ZXJzKSB7XG4gICAgICBnLmZpbGxTdHlsZSgweDBjMjQ0MCwgMC45Mik7XG4gICAgICBnLmZpbGxSZWN0KHIueCwgci55LCByLndpZHRoLCByLmhlaWdodCk7XG4gICAgICBnLmxpbmVTdHlsZSgzLCAweDRiNzQ5ZSwgMC42KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhyLngsIHIueSk7XG4gICAgICBnLmxpbmVUbyhyLnggKyByLndpZHRoLCByLnkpO1xuICAgICAgZy5tb3ZlVG8oci54LCByLnkgKyByLmhlaWdodCk7XG4gICAgICBnLmxpbmVUbyhyLnggKyByLndpZHRoLCByLnkgKyByLmhlaWdodCk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gU3VidGxlIHJpdmVyIGN1cnJlbnQgbGluZXNcbiAgICAgIGcubGluZVN0eWxlKDEuNSwgMHg4ZmI4ZGUsIDAuMjUpO1xuICAgICAgZm9yIChsZXQgcnggPSByLnggKyAyNDsgcnggPCByLnggKyByLndpZHRoIC0gNDA7IHJ4ICs9IDg0KSB7XG4gICAgICAgIGNvbnN0IHJ5ID0gci55ICsgMjIgKyAoKHJ4ICogMTMpICUgTWF0aC5tYXgoMTIsIHIuaGVpZ2h0IC0gNDQpKTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8ocngsIHJ5KTtcbiAgICAgICAgZy5saW5lVG8ocnggKyA0MiwgcnkpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBCcmlkZ2VzIC8gRmVycmllc1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJyaWRnZXMpIHtcbiAgICAgIGNvbnN0IGQgPSBiLmRlZjtcbiAgICAgIGlmIChiLnVubG9ja2VkKSB7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4NWI0MjI4LCAwLjk1KTtcbiAgICAgICAgZy5maWxsUmVjdChkLngsIGQueSwgZC53aWR0aCwgZC5oZWlnaHQpO1xuICAgICAgICBnLmxpbmVTdHlsZSgyLCAweGQ0YTk2NCwgMC43NSk7XG4gICAgICAgIGcuc3Ryb2tlUmVjdChkLngsIGQueSwgZC53aWR0aCwgZC5oZWlnaHQpO1xuICAgICAgICAvLyBQbGFua3NcbiAgICAgICAgZy5saW5lU3R5bGUoMS41LCAweDJiMWUxMCwgMC41KTtcbiAgICAgICAgZm9yIChsZXQgcHkgPSBkLnkgKyAxNDsgcHkgPCBkLnkgKyBkLmhlaWdodDsgcHkgKz0gMTYpIHtcbiAgICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGcubW92ZVRvKGQueCArIDQsIHB5KTtcbiAgICAgICAgICBnLmxpbmVUbyhkLnggKyBkLndpZHRoIC0gNCwgcHkpO1xuICAgICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBMb2NrZWQgZmVycnkgY3Jvc3NpbmcgXHUyMDE0IHdhdGVyIHdpdGggZGFzaGVkIHdhaXRpbmcgb3V0bGluZVxuICAgICAgICBnLmZpbGxTdHlsZSgweDBjMjQ0MCwgMC44NSk7XG4gICAgICAgIGcuZmlsbFJlY3QoZC54LCBkLnksIGQud2lkdGgsIGQuaGVpZ2h0KTtcbiAgICAgICAgZy5saW5lU3R5bGUoMiwgMHhmMGI4NWEsIDAuNSk7XG4gICAgICAgIGcuc3Ryb2tlUmVjdChkLnggKyA2LCBkLnkgKyA2LCBkLndpZHRoIC0gMTIsIGQuaGVpZ2h0IC0gMTIpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRUdXRvcmlhbFN0ZXAoc3RlcDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSBzdGVwO1xuICAgIGNvbnN0IGlzVG91Y2ggPSB0aGlzLmRlcHMub3ZlcmxheS5pc1RvdWNoRGV2aWNlKCk7XG4gICAgaWYgKHN0ZXAgPT09IDEpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxUYXJnZXQgPSB7IHg6IDM1MCwgeTogODMwIH07XG4gICAgICB0aGlzLmRlcHMub3ZlcmxheS5zaG93VHV0b3JpYWxTdGVwKFxuICAgICAgICAxLFxuICAgICAgICA0LFxuICAgICAgICAnTW92ZW1lbnQgJiBTaGFkb3cgQ292ZXInLFxuICAgICAgICBpc1RvdWNoXG4gICAgICAgICAgPyAnVGFwIG9yIGRyYWcgdG93YXJkIHRoZSBnbG93aW5nIFBpbmUgR3JvdmUgYWhlYWQuIERhcmsgcGluZSBncm92ZXMgZ2l2ZSB5b3UgU2hhZG93IENvdmVyLidcbiAgICAgICAgICA6ICdVc2UgV0FTRCBvciBBcnJvdyBLZXlzIChvciBjbGljaykgdG8gd2FsayBpbnRvIHRoZSBnbG93aW5nIFBpbmUgR3JvdmUgYWhlYWQgZm9yIFNoYWRvdyBDb3Zlci4nXG4gICAgICApO1xuICAgIH0gZWxzZSBpZiAoc3RlcCA9PT0gMikge1xuICAgICAgdGhpcy50dXRvcmlhbFRhcmdldCA9IHsgeDogOTYwLCB5OiA4MzAgfTtcbiAgICAgIHRoaXMuZGVwcy5vdmVybGF5LnNob3dUdXRvcmlhbFN0ZXAoXG4gICAgICAgIDIsXG4gICAgICAgIDQsXG4gICAgICAgICdQYXRyb2wgU2lnaHRsaW5lcyAmIFNhZmUtSG91c2VzJyxcbiAgICAgICAgJ1dhdGNoIHRoZSBwYXRyb2xcdTIwMTlzIGNoYWxrIHNpZ2h0bGluZSBjb25lLiBXYWl0IGZvciBhbiBvcGVuaW5nLCB0aGVuIHJlYWNoIFBpbmUgSG9sbG93IFN0YXRpb24gdG8gdGhlIHJpZ2h0LidcbiAgICAgICk7XG4gICAgfSBlbHNlIGlmIChzdGVwID09PSAzKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsVGFyZ2V0ID0geyB4OiAzNDAsIHk6IDI2MCB9O1xuICAgICAgdGhpcy5kZXBzLm92ZXJsYXkuc2hvd1R1dG9yaWFsU3RlcChcbiAgICAgICAgMyxcbiAgICAgICAgNCxcbiAgICAgICAgJ0Fib2xpdGlvbmlzdCBQcmVzcycsXG4gICAgICAgICdDcm9zcyBUaW1iZXIgQ3JlZWsgQnJpZGdlIGFuZCB2aXNpdCB0aGUgRWFzdGVybiBQcmVzcyBSZWxheSAoYnJpY2sgcHJpbnQtc2hvcCkgdG8gY29sbGVjdCBhIFByaW1hcnktUXVvdGUgQ2FyZC4nXG4gICAgICApO1xuICAgIH0gZWxzZSBpZiAoc3RlcCA9PT0gNCkge1xuICAgICAgdGhpcy50dXRvcmlhbFRhcmdldCA9IHsgeDogMTM5MCwgeTogMTkwIH07XG4gICAgICB0aGlzLmRlcHMub3ZlcmxheS5zaG93VHV0b3JpYWxTdGVwKFxuICAgICAgICA0LFxuICAgICAgICA0LFxuICAgICAgICAnUmVhY2ggdGhlIE5vcnRoZXJuIFNhZmUtSG91c2UnLFxuICAgICAgICAnTm93IGd1aWRlIHlvdXIgZ3JvdXAgZWFzdCB0byB0aGUgRGVsYXdhcmUgQm9yZGVyIFNhZmUtSG91c2UgKFx1MjYwNSkgdG8gY29tcGxldGUgQ2hhcHRlciAxISBQcmVzcyBbMl0gYW55dGltZSBmb3IgQ29kZWQgTWFwLidcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICAgIHRoaXMudHV0b3JpYWxUYXJnZXQgPSBudWxsO1xuICAgICAgdGhpcy5kZXBzLm92ZXJsYXkuaGlkZVR1dG9yaWFsKCk7XG4gICAgICB0aGlzLmRlcHMuc2F2ZURhdGEudHV0b3JpYWxDb21wbGV0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5kZXBzLnBlcnNpc3RTYXZlKCk7XG4gICAgfVxuICB9XG5cbiAgc2tpcFR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICB0aGlzLnR1dG9yaWFsVGFyZ2V0ID0gbnVsbDtcbiAgICB0aGlzLmRlcHMub3ZlcmxheS5oaWRlVHV0b3JpYWwoKTtcbiAgICB0aGlzLmRlcHMuc2F2ZURhdGEudHV0b3JpYWxDb21wbGV0ZWQgPSB0cnVlO1xuICAgIHRoaXMuZGVwcy5wZXJzaXN0U2F2ZSgpO1xuICB9XG5cbiAgc2V0TW9kYWxQYXVzZWQocGF1c2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWRCeU1vZGFsID0gcGF1c2VkO1xuICAgIGlmIChwYXVzZWQpIHtcbiAgICAgIHRoaXMucG9pbnRlclRhcmdldCA9IG51bGw7XG4gICAgICB0aGlzLmlzUG9pbnRlckRvd24gPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICB1c2VMYW50ZXJuKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWRCeU1vZGFsKSByZXR1cm47XG4gICAgaWYgKCF0aGlzLmNoYXB0ZXIuc3RhcnRpbmdLaXQubGFudGVyblVubG9ja2VkKSByZXR1cm47XG4gICAgdGhpcy5kZXBzLnNvdW5kLnVubG9jaygpO1xuICAgIHRoaXMubGFudGVybkJyaWdodCA9ICF0aGlzLmxhbnRlcm5CcmlnaHQ7XG4gICAgdGhpcy5sYW50ZXJuUHVsc2VUaW1lciA9IDAuOTtcbiAgICB0aGlzLmRlcHMuc291bmQucGxheVNmeCgnbGFudGVybicsIHsgdm9sdW1lOiAwLjc1IH0pO1xuICAgIHRoaXMuZGVwcy5vdmVybGF5LnNob3dUb2FzdChcbiAgICAgIHRoaXMubGFudGVybkJyaWdodCA/ICdMYW50ZXJuIEJyaWdodCBcdTIwMTQgU2lnbmFscyBuZWFyYnkgc3RhdGlvbnMhJyA6ICdMYW50ZXJuIERpbW1lZCBcdTIwMTQgRWFzaWVyIHRvIHN0YXkgaGlkZGVuLidcbiAgICApO1xuXG4gICAgLy8gQ2hlY2sgaWYgbmVhciBhIHNpZ25hbCBwb3N0IHdoaWxlIHR1cm5pbmcgbGFudGVybiBicmlnaHRcbiAgICBpZiAodGhpcy5sYW50ZXJuQnJpZ2h0KSB7XG4gICAgICB0aGlzLmNoZWNrU2lnbmFsUG9zdHMoKTtcbiAgICB9XG4gIH1cblxuICB1c2VDb2RlZE1hcCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkQnlNb2RhbCkgcmV0dXJuO1xuICAgIGlmICghdGhpcy5jaGFwdGVyLnN0YXJ0aW5nS2l0Lm1hcFVubG9ja2VkIHx8IHRoaXMubWFwc0NvdW50IDw9IDAgfHwgdGhpcy5tYXBSZXZlYWxMZWZ0ID4gMCkgcmV0dXJuO1xuICAgIHRoaXMuZGVwcy5zb3VuZC51bmxvY2soKTtcbiAgICB0aGlzLm1hcHNDb3VudCAtPSAxO1xuICAgIHRoaXMubWFwUmV2ZWFsTGVmdCA9IDguMDtcbiAgICB0aGlzLmRlcHMuc291bmQucGxheVNmeCgnbWFwJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgICB0aGlzLmRlcHMub3ZlcmxheS5zaG93VG9hc3QoJ0NvZGVkIE1hcCBvcGVuZWQgXHUyMDE0IFJvdXRlcyAmIHBhdHJvbCBwYXRocyByZXZlYWxlZCBmb3IgOHMhJyk7XG4gIH1cblxuICB1c2VUcmF2ZWxQYXNzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWRCeU1vZGFsKSByZXR1cm47XG4gICAgaWYgKCF0aGlzLmNoYXB0ZXIuc3RhcnRpbmdLaXQucGFzc1VubG9ja2VkIHx8IHRoaXMucGFzc2VzQ291bnQgPD0gMCB8fCB0aGlzLnBhc3NBY3RpdmVMZWZ0ID4gMCkgcmV0dXJuO1xuICAgIHRoaXMuZGVwcy5zb3VuZC51bmxvY2soKTtcbiAgICB0aGlzLnBhc3Nlc0NvdW50IC09IDE7XG4gICAgdGhpcy5wYXNzQWN0aXZlTGVmdCA9IDYuNTtcbiAgICB0aGlzLmRlcHMuc291bmQucGxheVNmeCgncGFzcycsIHsgdm9sdW1lOiAwLjggfSk7XG4gICAgdGhpcy5kZXBzLm92ZXJsYXkuc2hvd1RvYXN0KCdGb3JnZWQgVHJhdmVsIFBhc3MgcmVhZHkgXHUyMDE0IFNhZmUgY2hlY2twb2ludCBwYXNzYWdlIGZvciA2LjVzIScpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja1NpZ25hbFBvc3RzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3Qgbm9kZSBvZiB0aGlzLm5vZGVzKSB7XG4gICAgICBpZiAobm9kZS5kZWYudHlwZSAhPT0gJ3NpZ25hbF9wb3N0JyB8fCBub2RlLnZpc2l0ZWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odGhpcy5wbGF5ZXJYLCB0aGlzLnBsYXllclksIG5vZGUuZGVmLngsIG5vZGUuZGVmLnkpO1xuICAgICAgaWYgKGRpc3QgPD0gMTMwICYmIG5vZGUuZGVmLmFjdGl2YXRlc0JyaWRnZUlkKSB7XG4gICAgICAgIG5vZGUudmlzaXRlZCA9IHRydWU7XG4gICAgICAgIGNvbnN0IGJyaWRnZSA9IHRoaXMuYnJpZGdlcy5maW5kKChiKSA9PiBiLmRlZi5pZCA9PT0gbm9kZS5kZWYuYWN0aXZhdGVzQnJpZGdlSWQpO1xuICAgICAgICBpZiAoYnJpZGdlICYmICFicmlkZ2UudW5sb2NrZWQpIHtcbiAgICAgICAgICBicmlkZ2UudW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICAgIHRoaXMuZHJhd1N0YXRpY1RlcnJhaW4oKTtcbiAgICAgICAgICB0aGlzLnNjb3JlICs9IDE1MDtcbiAgICAgICAgICB0aGlzLmRlcHMuc291bmQucGxheVNmeCgnY2hpbWUnLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgICAgICAgICB0aGlzLmRlcHMub3ZlcmxheS5zaG93VG9hc3QoJ1NpZ25hbCByZWNlaXZlZCEgVGhlIE5pZ2h0IEZlcnJ5IGhhcyBjcm9zc2VkIHRoZSByaXZlci4nKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckV4cGxhbmF0aW9uT25jZShpZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZGVwcy5zYXZlRGF0YS5zZWVuRXhwbGFuYXRpb25zLmluY2x1ZGVzKGlkKSkgcmV0dXJuO1xuICAgIGNvbnN0IGV4cCA9IFNZU1RFTV9FWFBMQU5BVElPTlNbaWRdO1xuICAgIGlmICghZXhwKSByZXR1cm47XG4gICAgdGhpcy5kZXBzLnNhdmVEYXRhLnNlZW5FeHBsYW5hdGlvbnMucHVzaChpZCk7XG4gICAgdGhpcy5kZXBzLnBlcnNpc3RTYXZlKCk7XG4gICAgdm9pZCB0aGlzLmRlcHMub3ZlcmxheS5zaG93RXhwbGFuYXRpb24oZXhwKTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc3RlcFNpbShkdCk7XG4gIH1cblxuICBzdGVwU2ltKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWRTZWMgKz0gZHQ7XG5cbiAgICAvLyBBbmltYXRlIHRpdGxlIHN0YXJzIHdoZW4gb24gdGl0bGUgc2NyZWVuXG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICd0aXRsZScpIHtcbiAgICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnRpdGxlU3RhcnMpIHtcbiAgICAgICAgcy5kb3Quc2V0QWxwaGEoMC4zNSArIDAuNTUgKiAoMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkU2VjICogcy5zcGVlZCArIHMucGhhc2UpKSk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZEJ5TW9kYWwgfHwgIXRoaXMuY2hhcHRlcikge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFRpbWVyc1xuICAgIGlmICh0aGlzLm1hcFJldmVhbExlZnQgPiAwKSB0aGlzLm1hcFJldmVhbExlZnQgPSBNYXRoLm1heCgwLCB0aGlzLm1hcFJldmVhbExlZnQgLSBkdCk7XG4gICAgaWYgKHRoaXMucGFzc0FjdGl2ZUxlZnQgPiAwKSB0aGlzLnBhc3NBY3RpdmVMZWZ0ID0gTWF0aC5tYXgoMCwgdGhpcy5wYXNzQWN0aXZlTGVmdCAtIGR0KTtcbiAgICBpZiAodGhpcy5pbnZ1bG5UaW1lciA+IDApIHRoaXMuaW52dWxuVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmludnVsblRpbWVyIC0gZHQpO1xuICAgIGlmICh0aGlzLmxhbnRlcm5QdWxzZVRpbWVyID4gMCkgdGhpcy5sYW50ZXJuUHVsc2VUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMubGFudGVyblB1bHNlVGltZXIgLSBkdCk7XG4gICAgaWYgKHRoaXMuY2xvc2VDYWxsVGV0aGVyVGltZXIgPiAwKSB0aGlzLmNsb3NlQ2FsbFRldGhlclRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5jbG9zZUNhbGxUZXRoZXJUaW1lciAtIGR0KTtcblxuICAgIC8vIDEuIFBsYXllciBtb3ZlbWVudCAoS2V5Ym9hcmQgKyBIYXJkd2FyZSBHYW1lcGFkICsgVGFwL0RyYWcpXG4gICAgbGV0IHZ4ID0gMDtcbiAgICBsZXQgdnkgPSAwO1xuICAgIGlmICh0aGlzLmN1cnNvcnMpIHtcbiAgICAgIGlmICh0aGlzLmN1cnNvcnMubGVmdC5pc0Rvd24gfHwgdGhpcy5rZXlzLkE/LmlzRG93bikgdnggLT0gMTtcbiAgICAgIGlmICh0aGlzLmN1cnNvcnMucmlnaHQuaXNEb3duIHx8IHRoaXMua2V5cy5EPy5pc0Rvd24pIHZ4ICs9IDE7XG4gICAgICBpZiAodGhpcy5jdXJzb3JzLnVwLmlzRG93biB8fCB0aGlzLmtleXMuVz8uaXNEb3duKSB2eSAtPSAxO1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycy5kb3duLmlzRG93biB8fCB0aGlzLmtleXMuUz8uaXNEb3duKSB2eSArPSAxO1xuICAgIH1cblxuICAgIC8vIEhhcmR3YXJlIGdhbWVwYWQgc3VwcG9ydFxuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgPyBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKSA6IFtdO1xuICAgIGNvbnN0IHBhZCA9IHBhZHM/LlswXTtcbiAgICBpZiAocGFkKSB7XG4gICAgICBpZiAoTWF0aC5hYnMocGFkLmF4ZXNbMF0gPz8gMCkgPiAwLjI1KSB2eCArPSBwYWQuYXhlc1swXTtcbiAgICAgIGlmIChNYXRoLmFicyhwYWQuYXhlc1sxXSA/PyAwKSA+IDAuMjUpIHZ5ICs9IHBhZC5heGVzWzFdO1xuICAgIH1cblxuICAgIGlmICh2eCAhPT0gMCB8fCB2eSAhPT0gMCkge1xuICAgICAgdGhpcy5wb2ludGVyVGFyZ2V0ID0gbnVsbDtcbiAgICAgIGNvbnN0IGxlbiA9IE1hdGguaHlwb3QodngsIHZ5KTtcbiAgICAgIHZ4IC89IGxlbjtcbiAgICAgIHZ5IC89IGxlbjtcbiAgICB9IGVsc2UgaWYgKHRoaXMucG9pbnRlclRhcmdldCkge1xuICAgICAgY29uc3QgZHggPSB0aGlzLnBvaW50ZXJUYXJnZXQueCAtIHRoaXMucGxheWVyWDtcbiAgICAgIGNvbnN0IGR5ID0gdGhpcy5wb2ludGVyVGFyZ2V0LnkgLSB0aGlzLnBsYXllclk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgaWYgKGRpc3QgPiAxMCkge1xuICAgICAgICB2eCA9IGR4IC8gZGlzdDtcbiAgICAgICAgdnkgPSBkeSAvIGRpc3Q7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnBvaW50ZXJUYXJnZXQgPSBudWxsO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHNwZWVkID0gdGhpcy5pbkNvdmVyID8gMTY4IDogMjA1O1xuICAgIGNvbnN0IG5leHRYID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5wbGF5ZXJYICsgdnggKiBzcGVlZCAqIGR0LCA0MiwgdGhpcy5jaGFwdGVyLndvcmxkV2lkdGggLSA0Mik7XG4gICAgY29uc3QgbmV4dFkgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnBsYXllclkgKyB2eSAqIHNwZWVkICogZHQsIDQyLCB0aGlzLmNoYXB0ZXIud29ybGRIZWlnaHQgLSA0Mik7XG5cbiAgICAvLyBSaXZlciAmIEJyaWRnZSBjb2xsaXNpb24gY2hlY2sgKHNsaWRpbmcgb24gWC9ZIGluZGVwZW5kZW50bHkpXG4gICAgaWYgKCF0aGlzLmlzQmxvY2tlZEJ5V2F0ZXJPckdhdGUobmV4dFgsIHRoaXMucGxheWVyWSkpIHtcbiAgICAgIHRoaXMucGxheWVyWCA9IG5leHRYO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuaXNCbG9ja2VkQnlXYXRlck9yR2F0ZSh0aGlzLnBsYXllclgsIG5leHRZKSkge1xuICAgICAgdGhpcy5wbGF5ZXJZID0gbmV4dFk7XG4gICAgfVxuXG4gICAgY29uc3QgaXNNb3ZpbmcgPSBNYXRoLmFicyh2eCkgPiAwLjA1IHx8IE1hdGguYWJzKHZ5KSA+IDAuMDU7XG4gICAgaWYgKHZ4ID4gMC4xKSB0aGlzLnBsYXllckZhY2luZyA9IDE7XG4gICAgZWxzZSBpZiAodnggPCAtMC4xKSB0aGlzLnBsYXllckZhY2luZyA9IC0xO1xuXG4gICAgaWYgKGlzTW92aW5nKSB7XG4gICAgICB0aGlzLndhbGtQaGFzZSArPSBkdCAqIDEwO1xuICAgIH1cbiAgICB0aGlzLmRlcHMuc291bmQudGlja0Zvb3RzdGVwKGR0LCBpc01vdmluZyk7XG5cbiAgICAvLyAyLiBDaGVjayBTaGFkb3cgQ292ZXJcbiAgICB0aGlzLmluQ292ZXIgPSBmYWxzZTtcbiAgICBmb3IgKGNvbnN0IGN6IG9mIHRoaXMuY2hhcHRlci5jb3ZlclpvbmVzKSB7XG4gICAgICBpZiAoUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih0aGlzLnBsYXllclgsIHRoaXMucGxheWVyWSwgY3oueCwgY3oueSkgPD0gY3oucmFkaXVzIC0gNikge1xuICAgICAgICB0aGlzLmluQ292ZXIgPSB0cnVlO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBVcGRhdGUgQ29uZHVjdG9yIHNwcml0ZSAmIGZsaWNrZXJpbmcgbGFudGVybiBoYWxvXG4gICAgaWYgKHRoaXMucGxheWVyU3ByaXRlICYmIHRoaXMubGFudGVybkdsb3cpIHtcbiAgICAgIGNvbnN0IGJvYlkgPSBpc01vdmluZyA/IE1hdGguc2luKHRoaXMud2Fsa1BoYXNlKSAqIDMgOiBNYXRoLnNpbih0aGlzLmVsYXBzZWRTZWMgKiAyLjIpICogMS4yO1xuICAgICAgdGhpcy5wbGF5ZXJTcHJpdGUuc2V0UG9zaXRpb24odGhpcy5wbGF5ZXJYLCB0aGlzLnBsYXllclkgKyBib2JZKTtcbiAgICAgIHRoaXMucGxheWVyU3ByaXRlLnNldEZsaXBYKHRoaXMucGxheWVyRmFjaW5nIDwgMCk7XG4gICAgICB0aGlzLnBsYXllclNwcml0ZS5zZXRBbHBoYSh0aGlzLmluQ292ZXIgPyAwLjY1IDogdGhpcy5pbnZ1bG5UaW1lciA+IDAgPyAwLjcyIDogMS4wKTtcblxuICAgICAgY29uc3QgZmxpY2tlciA9IE1hdGguc2luKHRoaXMuZWxhcHNlZFNlYyAqIDE0KSAqIDAuMDQgKyBNYXRoLmNvcyh0aGlzLmVsYXBzZWRTZWMgKiAyMykgKiAwLjAyNTtcbiAgICAgIGNvbnN0IGJhc2VTY2FsZSA9IHRoaXMubGFudGVybkJyaWdodCA/IDEuMjUgOiB0aGlzLmluQ292ZXIgPyAwLjQ4IDogMC43ODtcbiAgICAgIHRoaXMubGFudGVybkdsb3cuc2V0UG9zaXRpb24odGhpcy5wbGF5ZXJYICsgdGhpcy5wbGF5ZXJGYWNpbmcgKiA4LCB0aGlzLnBsYXllclkgKyA2KTtcbiAgICAgIHRoaXMubGFudGVybkdsb3cuc2V0U2NhbGUoYmFzZVNjYWxlICsgZmxpY2tlcik7XG4gICAgICB0aGlzLmxhbnRlcm5HbG93LnNldEFscGhhKHRoaXMubGFudGVybkJyaWdodCA/IDAuOTUgOiB0aGlzLmluQ292ZXIgPyAwLjQyIDogMC43Mik7XG4gICAgICBpZiAodGhpcy5wYXNzQWN0aXZlTGVmdCA+IDApIHtcbiAgICAgICAgdGhpcy5sYW50ZXJuR2xvdy5zZXRUaW50KDB4N2VmMGI1KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMubGFudGVybkdsb3cuY2xlYXJUaW50KCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNC4gVXBkYXRlIFBhdHJvbHMsIFNpZ2h0bGluZXMgJiBIZWFydGJlYXQgUHJveGltaXR5XG4gICAgbGV0IGNsb3Nlc3RQYXRyb2xEaXN0ID0gSW5maW5pdHk7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGF0cm9scykge1xuICAgICAgdGhpcy51cGRhdGVQYXRyb2wocCwgZHQpO1xuICAgICAgY29uc3QgZCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odGhpcy5wbGF5ZXJYLCB0aGlzLnBsYXllclksIHAueCwgcC55KTtcbiAgICAgIGlmIChkIDwgY2xvc2VzdFBhdHJvbERpc3QpIGNsb3Nlc3RQYXRyb2xEaXN0ID0gZDtcbiAgICB9XG5cbiAgICAvLyBUcmlnZ2VyIFNpZ2h0bGluZXMgZXhwbGFuYXRpb24gb25jZSB3aGVuIGZpcnN0IGFwcHJvYWNoaW5nIGEgcGF0cm9sIGluIENoYXB0ZXIgMVxuICAgIGlmIChjbG9zZXN0UGF0cm9sRGlzdCA8IDI5MCkge1xuICAgICAgdGhpcy50cmlnZ2VyRXhwbGFuYXRpb25PbmNlKCdzaWdodGxpbmVzJyk7XG4gICAgfVxuXG4gICAgLy8gSGVhcnRiZWF0IGF1ZGlvICsgc3VidGxlIHZpZ25ldHRlIHB1bHNlIHdoZW4gYSBwYXRyb2wgaXMgbmVhclxuICAgIGNvbnN0IHByb3hpbWl0eTAxID0gUGhhc2VyLk1hdGguQ2xhbXAoMSAtIChjbG9zZXN0UGF0cm9sRGlzdCAtIDcwKSAvIDI0MCwgMCwgMSk7XG4gICAgaWYgKHRoaXMuZGVwcy5zb3VuZC50aWNrSGVhcnRiZWF0KGR0LCBwcm94aW1pdHkwMSkpIHtcbiAgICAgIHRoaXMuZGVwcy5vdmVybGF5LnB1bHNlSGVhcnRiZWF0KHByb3hpbWl0eTAxKTtcbiAgICB9XG5cbiAgICAvLyA1LiBDaGVjayBNYXAgTm9kZXMgJiBJbnRlcmFjdGl2ZSBUdXRvcmlhbCBtaWxlc3RvbmVzXG4gICAgdGhpcy5jaGVja05vZGVzKCk7XG4gICAgaWYgKHRoaXMubGFudGVybkJyaWdodCkge1xuICAgICAgdGhpcy5jaGVja1NpZ25hbFBvc3RzKCk7XG4gICAgfVxuICAgIHRoaXMudXBkYXRlVHV0b3JpYWxQcm9ncmVzcygpO1xuXG4gICAgLy8gNi4gUmVkcmF3IGR5bmFtaWMgb3ZlcmxheXMgKGNoYWxrIHNpZ2h0bGluZXMsIGNvZGVkIHJvdXRlcywgRlgpXG4gICAgdGhpcy5kcmF3RHluYW1pY0dyYXBoaWNzKCk7XG4gICAgdGhpcy5zeW5jT3ZlcmxheUh1ZChjbG9zZXN0UGF0cm9sRGlzdCA8IDI2MCk7XG4gIH1cblxuICBwcml2YXRlIGlzQmxvY2tlZEJ5V2F0ZXJPckdhdGUoeDogbnVtYmVyLCB5OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICAvLyBDaGVjayBpZiBpbnNpZGUgYW4gdW5sb2NrZWQgYnJpZGdlIGZpcnN0XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYnJpZGdlcykge1xuICAgICAgY29uc3QgZCA9IGIuZGVmO1xuICAgICAgaWYgKHggPj0gZC54ICYmIHggPD0gZC54ICsgZC53aWR0aCAmJiB5ID49IGQueSAmJiB5IDw9IGQueSArIGQuaGVpZ2h0KSB7XG4gICAgICAgIGlmICghYi51bmxvY2tlZCkge1xuICAgICAgICAgIHRoaXMuZGVwcy5vdmVybGF5LnNob3dUb2FzdCgnVXNlIHlvdXIgQnJpZ2h0IExhbnRlcm4gWzFdIGF0IHRoZSBTaWduYWwgUG9zdCB0byBjYWxsIHRoZSBmZXJyeSEnKTtcbiAgICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgICBpZiAoYi5kZWYucmVxdWlyZXNQYXNzICYmIHRoaXMucGFzc0FjdGl2ZUxlZnQgPD0gMCkge1xuICAgICAgICAgIHRoaXMuZGVwcy5vdmVybGF5LnNob3dUb2FzdCgnQ2hlY2twb2ludCBHdWFyZGVkIFx1MjAxNCBBY3RpdmF0ZSBhIEZvcmdlZCBUcmF2ZWwgUGFzcyBbM10gdG8gY3Jvc3MhJyk7XG4gICAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuIGZhbHNlO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIE90aGVyd2lzZSBjaGVjayByaXZlcnNcbiAgICBmb3IgKGNvbnN0IHIgb2YgdGhpcy5jaGFwdGVyLnJpdmVycykge1xuICAgICAgaWYgKHggPj0gci54ICYmIHggPD0gci54ICsgci53aWR0aCAmJiB5ID49IHIueSAmJiB5IDw9IHIueSArIHIuaGVpZ2h0KSB7XG4gICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBhdHJvbChwOiBSdW50aW1lUGF0cm9sLCBkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgd3BzID0gcC5kZWYud2F5cG9pbnRzO1xuICAgIGlmICh3cHMubGVuZ3RoID4gMSkge1xuICAgICAgaWYgKHAucGF1c2VUaW1lciA+IDApIHtcbiAgICAgICAgcC5wYXVzZVRpbWVyIC09IGR0O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgdGFyZ2V0ID0gd3BzW3Aud3BJbmRleF07XG4gICAgICAgIGNvbnN0IGR4ID0gdGFyZ2V0LnggLSBwLng7XG4gICAgICAgIGNvbnN0IGR5ID0gdGFyZ2V0LnkgLSBwLnk7XG4gICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICAgIGlmIChkaXN0IDw9IHAuZGVmLnNwZWVkICogZHQgKyAyKSB7XG4gICAgICAgICAgcC54ID0gdGFyZ2V0Lng7XG4gICAgICAgICAgcC55ID0gdGFyZ2V0Lnk7XG4gICAgICAgICAgcC5wYXVzZVRpbWVyID0gcC5kZWYucGF1c2VBdEVuZHNTZWMgPz8gMC41O1xuICAgICAgICAgIGlmICh3cHMubGVuZ3RoID09PSAyKSB7XG4gICAgICAgICAgICBwLndwSW5kZXggPSBwLndwSW5kZXggPT09IDAgPyAxIDogMDtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgcC53cEluZGV4ID0gKHAud3BJbmRleCArIDEpICUgd3BzLmxlbmd0aDtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY29uc3QgZGVzaXJlZEFuZ2xlID0gTWF0aC5hdGFuMihkeSwgZHgpO1xuICAgICAgICAgIHAuYW5nbGUgPSBQaGFzZXIuTWF0aC5BbmdsZS5Sb3RhdGVUbyhwLmFuZ2xlLCBkZXNpcmVkQW5nbGUsIGR0ICogNC41KTtcbiAgICAgICAgICBwLnggKz0gKGR4IC8gZGlzdCkgKiBwLmRlZi5zcGVlZCAqIGR0O1xuICAgICAgICAgIHAueSArPSAoZHkgLyBkaXN0KSAqIHAuZGVmLnNwZWVkICogZHQ7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBwLnNwcml0ZS5zZXRQb3NpdGlvbihwLngsIHAueSk7XG4gICAgcC5zcHJpdGUuc2V0RmxpcFgoTWF0aC5jb3MocC5hbmdsZSkgPCAwKTtcblxuICAgIC8vIERldGVjdGlvbiBjb25lIGNhbGN1bGF0aW9uXG4gICAgY29uc3QgZGlzdFRvUGxheWVyID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihwLngsIHAueSwgdGhpcy5wbGF5ZXJYLCB0aGlzLnBsYXllclkpO1xuICAgIGNvbnN0IGVmZmVjdGl2ZVJhbmdlID0gdGhpcy5sYW50ZXJuQnJpZ2h0XG4gICAgICA/IHAuZGVmLnZpc2lvblJhbmdlICogMS4yOFxuICAgICAgOiB0aGlzLmluQ292ZXJcbiAgICAgICAgPyA0NlxuICAgICAgICA6IHAuZGVmLnZpc2lvblJhbmdlO1xuXG4gICAgbGV0IHNwb3R0ZWQgPSBmYWxzZTtcbiAgICBpZiAodGhpcy5pbnZ1bG5UaW1lciA8PSAwICYmIGRpc3RUb1BsYXllciA8PSBlZmZlY3RpdmVSYW5nZSkge1xuICAgICAgY29uc3QgYW5nbGVUb1BsYXllciA9IE1hdGguYXRhbjIodGhpcy5wbGF5ZXJZIC0gcC55LCB0aGlzLnBsYXllclggLSBwLngpO1xuICAgICAgY29uc3QgYW5nbGVEaWZmID0gTWF0aC5hYnMoUGhhc2VyLk1hdGguQW5nbGUuV3JhcChhbmdsZVRvUGxheWVyIC0gcC5hbmdsZSkpO1xuICAgICAgY29uc3QgaGFsZkNvbmUgPSBQaGFzZXIuTWF0aC5EZWdUb1JhZChwLmRlZi52aXNpb25BbmdsZURlZyAvIDIpO1xuICAgICAgaWYgKGFuZ2xlRGlmZiA8PSBoYWxmQ29uZSB8fCBkaXN0VG9QbGF5ZXIgPCA0Mikge1xuICAgICAgICBzcG90dGVkID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoc3BvdHRlZCkge1xuICAgICAgY29uc3QgcmF0ZSA9IHRoaXMucGFzc0FjdGl2ZUxlZnQgPiAwID8gMC4zNSA6IDEuNTU7XG4gICAgICBwLnN1c3BpY2lvbiA9IE1hdGgubWluKDEsIHAuc3VzcGljaW9uICsgZHQgKiByYXRlKTtcbiAgICAgIHAud2FzQWxlcnRpbmcgPSB0cnVlO1xuICAgICAgaWYgKHAuc3VzcGljaW9uID49IDEpIHtcbiAgICAgICAgdGhpcy5vblBsYXllclNwb3R0ZWQocCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIENsb3NlLWNhbGwgZmVlZGJhY2sgd2hlbiBlc2NhcGluZyByaWdodCBhZnRlciBhIHBhdHJvbCBzdGFydGVkIG5vdGljaW5nIHlvdVxuICAgICAgaWYgKHAud2FzQWxlcnRpbmcgJiYgcC5zdXNwaWNpb24gPiAwLjI1KSB7XG4gICAgICAgIHRoaXMuY2xvc2VDYWxsVGV0aGVyVGltZXIgPSAxLjE7XG4gICAgICAgIHRoaXMuY2xvc2VDYWxsRnJvbSA9IHsgeDogcC54LCB5OiBwLnkgfTtcbiAgICAgICAgdGhpcy5zY29yZSArPSAzNTtcbiAgICAgICAgdGhpcy5kZXBzLm92ZXJsYXkuc2hvd1RvYXN0KFxuICAgICAgICAgIHRoaXMuaW5Db3ZlciA/ICdDbG9zZSBDYWxsISBTbGlwcGVkIGludG8gc2hhZG93IGNvdmVyICgrMzUpJyA6ICdDbG9zZSBDYWxsISBFdmFkZWQgcGF0cm9sIHNpZ2h0bGluZSAoKzM1KScsXG4gICAgICAgICAgMTkwMFxuICAgICAgICApO1xuICAgICAgfVxuICAgICAgcC53YXNBbGVydGluZyA9IGZhbHNlO1xuICAgICAgcC5zdXNwaWNpb24gPSBNYXRoLm1heCgwLCBwLnN1c3BpY2lvbiAtIGR0ICogMC45KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG9uUGxheWVyU3BvdHRlZChwOiBSdW50aW1lUGF0cm9sKTogdm9pZCB7XG4gICAgcC5zdXNwaWNpb24gPSAwO1xuICAgIHAud2FzQWxlcnRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmxpdmVzIC09IDE7XG4gICAgdGhpcy5pbnZ1bG5UaW1lciA9IDIuNDtcbiAgICB0aGlzLnBvaW50ZXJUYXJnZXQgPSBudWxsO1xuICAgIHRoaXMuZGVwcy5zb3VuZC5wbGF5U2Z4KCdhbGVydCcsIHsgdm9sdW1lOiAwLjg1IH0pO1xuXG4gICAgaWYgKHRoaXMubGl2ZXMgPD0gMCkge1xuICAgICAgdGhpcy5zY3JlZW5TdGF0ZSA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLmRlcHMub3ZlcmxheS5zaG93Q2hhcHRlclJlc3VsdCh7XG4gICAgICAgIG1vZGU6ICdsb3NzJyxcbiAgICAgICAgdGFnOiAnUm91dGUgQ29tcHJvbWlzZWQnLFxuICAgICAgICB0aXRsZTogJ1JlZ3JvdXAgYXQgdGhlIExhc3QgU3RhdGlvbicsXG4gICAgICAgIHN1bW1hcnk6IGBBIHBhdHJvbCBzcG90dGVkIHlvdXIgbGFudGVybnMgYWxvbmcgJHt0aGlzLmNoYXB0ZXIucmVnaW9ufS4gUmVtZW1iZXIgdG8gZGltIHlvdXIgbGFudGVybiBuZWFyIHBhdHJvbHMgYW5kIHdhaXQgaW5zaWRlIGRhcmsgcGluZSBjb3ZlciB1bnRpbCB0aGVpciBjaGFsayBzaWdodGxpbmVzIHN3ZWVwIGF3YXkuYCxcbiAgICAgICAgcmVmbGVjdGlvbjpcbiAgICAgICAgICAnSGlzdG9yaWNhbCBjb25kdWN0b3JzIG9mdGVuIGRlbGF5ZWQgY3Jvc3NpbmdzIGZvciBob3VycyBvciB0b29rIHNlY29uZGFyeSB0cmFpbHMgcmF0aGVyIHRoYW4gcmlzayBiZWluZyBzZWVuIGluIG9wZW4gbW9vbmxpZ2h0LicsXG4gICAgICB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBTYWZlbHkgcmV0dXJuIHRvIGxhc3QgU2FmZS1Ib3VzZSBjaGVja3BvaW50XG4gICAgdGhpcy5wbGF5ZXJYID0gdGhpcy5jaGVja3BvaW50UG9zLng7XG4gICAgdGhpcy5wbGF5ZXJZID0gdGhpcy5jaGVja3BvaW50UG9zLnk7XG4gICAgdGhpcy5sYW50ZXJuQnJpZ2h0ID0gZmFsc2U7XG4gICAgdGhpcy5kZXBzLm92ZXJsYXkuc2hvd1RvYXN0KFxuICAgICAgYFNwb3R0ZWQhIFJlZ3JvdXBlZCBhdCBsYXN0IFNhZmUtSG91c2UgKCR7dGhpcy5saXZlc30gUmVzb2x2ZSBsZWZ0KS5gXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tOb2RlcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IG4gb2YgdGhpcy5ub2Rlcykge1xuICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odGhpcy5wbGF5ZXJYLCB0aGlzLnBsYXllclksIG4uZGVmLngsIG4uZGVmLnkpO1xuICAgICAgaWYgKGRpc3QgPiA2NCkgY29udGludWU7XG5cbiAgICAgIGlmIChuLmRlZi50eXBlID09PSAnc2lnbmFsX3Bvc3QnKSB7XG4gICAgICAgIGlmICghbi52aXNpdGVkICYmICF0aGlzLmxhbnRlcm5CcmlnaHQpIHtcbiAgICAgICAgICB0aGlzLmRlcHMub3ZlcmxheS5zaG93VG9hc3QoJ1ByZXNzIFsxXSBvciB0YXAgTGFudGVybiB0byBzaWduYWwgYWNyb3NzIHRoZSByaXZlciEnLCAxODAwKTtcbiAgICAgICAgfVxuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgaWYgKG4uZGVmLnR5cGUgPT09ICdnb2FsJykge1xuICAgICAgICBpZiAoIW4udmlzaXRlZCkge1xuICAgICAgICAgIG4udmlzaXRlZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5vbkNoYXB0ZXJDb21wbGV0ZSgpO1xuICAgICAgICB9XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBpZiAobi52aXNpdGVkKSBjb250aW51ZTtcbiAgICAgIG4udmlzaXRlZCA9IHRydWU7XG4gICAgICBuLmxhYmVsLnNldENvbG9yKCcjN2VmMGI1Jyk7XG5cbiAgICAgIGlmIChuLmRlZi50eXBlID09PSAnc2FmZWhvdXNlJykge1xuICAgICAgICB0aGlzLmNoZWNrcG9pbnRQb3MgPSB7IHg6IG4uZGVmLngsIHk6IG4uZGVmLnkgKyA0MiB9O1xuICAgICAgICB0aGlzLmxpdmVzID0gMztcbiAgICAgICAgdGhpcy5zY29yZSArPSAxNTA7XG4gICAgICAgIHRoaXMuZGVwcy5zb3VuZC5wbGF5U2Z4KCdjaGltZScsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICAgICAgICB0aGlzLmRlcHMub3ZlcmxheS5zaG93VG9hc3QoYFNhZmUtSG91c2UgUmVhY2hlZDogJHtuLmRlZi5uYW1lfSAoQ2hlY2twb2ludCBTYXZlZClgKTtcbiAgICAgIH0gZWxzZSBpZiAobi5kZWYudHlwZSA9PT0gJ3ByaW50c2hvcCcpIHtcbiAgICAgICAgdGhpcy5zY29yZSArPSAyMDA7XG4gICAgICAgIHRoaXMuZGVwcy5zb3VuZC5wbGF5U2Z4KCdjaGltZScsIHsgdm9sdW1lOiAwLjkgfSk7XG4gICAgICAgIHRoaXMuZGVwcy5vdmVybGF5LnNob3dUb2FzdChgQWJvbGl0aW9uaXN0IFByZXNzIFZpc2l0ZWQ6ICR7bi5kZWYubmFtZX1gKTtcbiAgICAgIH0gZWxzZSBpZiAobi5kZWYudHlwZSA9PT0gJ3N1cHBseV9jYWNoZScpIHtcbiAgICAgICAgaWYgKG4uZGVmLnN1cHBseUdyYW50Py5tYXBzKSB0aGlzLm1hcHNDb3VudCArPSBuLmRlZi5zdXBwbHlHcmFudC5tYXBzO1xuICAgICAgICBpZiAobi5kZWYuc3VwcGx5R3JhbnQ/LnBhc3NlcykgdGhpcy5wYXNzZXNDb3VudCArPSBuLmRlZi5zdXBwbHlHcmFudC5wYXNzZXM7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gMTAwO1xuICAgICAgICB0aGlzLmRlcHMuc291bmQucGxheVNmeCgnbWFwJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgICAgICAgdGhpcy5kZXBzLm92ZXJsYXkuc2hvd1RvYXN0KGBTdXBwbGllcyBnYXRoZXJlZCBhdCAke24uZGVmLm5hbWV9IWApO1xuICAgICAgfVxuXG4gICAgICAvLyBTaG93IG5vZGUgZXhwbGFuYXRpb24gZmlyc3QgKGlmIHVuc2VlbiksIHRoZW4gcHJpbWFyeS1xdW90ZSBjYXJkXG4gICAgICBjb25zdCBzaG93Tm9kZU1vZGFscyA9IGFzeW5jICgpID0+IHtcbiAgICAgICAgaWYgKG4uZGVmLmV4cGxhbmF0aW9uSWQgJiYgIXRoaXMuZGVwcy5zYXZlRGF0YS5zZWVuRXhwbGFuYXRpb25zLmluY2x1ZGVzKG4uZGVmLmV4cGxhbmF0aW9uSWQpKSB7XG4gICAgICAgICAgY29uc3QgZXhwID0gU1lTVEVNX0VYUExBTkFUSU9OU1tuLmRlZi5leHBsYW5hdGlvbklkXTtcbiAgICAgICAgICBpZiAoZXhwKSB7XG4gICAgICAgICAgICB0aGlzLmRlcHMuc2F2ZURhdGEuc2VlbkV4cGxhbmF0aW9ucy5wdXNoKG4uZGVmLmV4cGxhbmF0aW9uSWQpO1xuICAgICAgICAgICAgdGhpcy5kZXBzLnBlcnNpc3RTYXZlKCk7XG4gICAgICAgICAgICBhd2FpdCB0aGlzLmRlcHMub3ZlcmxheS5zaG93RXhwbGFuYXRpb24oZXhwKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKG4uZGVmLnF1b3RlSWQpIHtcbiAgICAgICAgICBjb25zdCBxID0gUFJJTUFSWV9RVU9URVNbbi5kZWYucXVvdGVJZF07XG4gICAgICAgICAgaWYgKHEpIHtcbiAgICAgICAgICAgIGlmICghdGhpcy5kZXBzLnNhdmVEYXRhLmNvbGxlY3RlZFF1b3RlSWRzLmluY2x1ZGVzKHEuaWQpKSB7XG4gICAgICAgICAgICAgIHRoaXMuZGVwcy5zYXZlRGF0YS5jb2xsZWN0ZWRRdW90ZUlkcy5wdXNoKHEuaWQpO1xuICAgICAgICAgICAgICB0aGlzLmRlcHMucGVyc2lzdFNhdmUoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGF3YWl0IHRoaXMuZGVwcy5vdmVybGF5LnNob3dRdW90ZShxKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICB2b2lkIHNob3dOb2RlTW9kYWxzKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVUdXRvcmlhbFByb2dyZXNzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMCB8fCB0aGlzLmNoYXB0ZXIuaWQgIT09IDEpIHJldHVybjtcblxuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMSAmJiB0aGlzLmluQ292ZXIpIHtcbiAgICAgIHRoaXMuZGVwcy5zb3VuZC5wbGF5U2Z4KCdjaGltZScsIHsgdm9sdW1lOiAwLjY1IH0pO1xuICAgICAgdGhpcy5zdGFydFR1dG9yaWFsU3RlcCgyKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAyKSB7XG4gICAgICBjb25zdCBzYWZlID0gdGhpcy5ub2Rlcy5maW5kKChuKSA9PiBuLmRlZi5pZCA9PT0gJ2NoMV9taWRfc2FmZScpO1xuICAgICAgaWYgKHNhZmU/LnZpc2l0ZWQpIHtcbiAgICAgICAgdGhpcy5zdGFydFR1dG9yaWFsU3RlcCgzKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAzKSB7XG4gICAgICBjb25zdCBwcmludCA9IHRoaXMubm9kZXMuZmluZCgobikgPT4gbi5kZWYuaWQgPT09ICdjaDFfcHJpbnQnKTtcbiAgICAgIGlmIChwcmludD8udmlzaXRlZCkge1xuICAgICAgICB0aGlzLnN0YXJ0VHV0b3JpYWxTdGVwKDQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb25DaGFwdGVyQ29tcGxldGUoKTogdm9pZCB7XG4gICAgdGhpcy5zY29yZSArPSAzMDAgKyB0aGlzLmxpdmVzICogNTA7XG4gICAgdGhpcy5kZXBzLnNvdW5kLnBsYXlTZngoJ3ZpY3RvcnknLCB7IHZvbHVtZTogMC45IH0pO1xuXG4gICAgaWYgKHRoaXMuY2hhcHRlci5pZCA9PT0gMSkge1xuICAgICAgdGhpcy5kZXBzLnNhdmVEYXRhLnR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuZGVwcy5vdmVybGF5LmhpZGVUdXRvcmlhbCgpO1xuICAgIH1cblxuICAgIGNvbnN0IG5leHRVbmxvY2tlZCA9IE1hdGgubWluKENIQVBURVJTLmxlbmd0aCwgdGhpcy5jaGFwdGVyLmlkICsgMSk7XG4gICAgaWYgKG5leHRVbmxvY2tlZCA+IHRoaXMuZGVwcy5zYXZlRGF0YS51bmxvY2tlZENoYXB0ZXIpIHtcbiAgICAgIHRoaXMuZGVwcy5zYXZlRGF0YS51bmxvY2tlZENoYXB0ZXIgPSBuZXh0VW5sb2NrZWQ7XG4gICAgfVxuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5kZXBzLnNhdmVEYXRhLmhpZ2hTY29yZSkge1xuICAgICAgdGhpcy5kZXBzLnNhdmVEYXRhLmhpZ2hTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgfVxuICAgIHRoaXMuZGVwcy5wZXJzaXN0U2F2ZSgpO1xuXG4gICAgY29uc3QgaXNGaW5hbCA9IHRoaXMuY2hhcHRlci5pZCA+PSBDSEFQVEVSUy5sZW5ndGg7XG4gICAgdGhpcy5zY3JlZW5TdGF0ZSA9IGlzRmluYWwgPyAndmljdG9yeScgOiAncGxheWluZyc7XG5cbiAgICB0aGlzLmRlcHMub3ZlcmxheS5zaG93Q2hhcHRlclJlc3VsdCh7XG4gICAgICBtb2RlOiBpc0ZpbmFsID8gJ2NhbXBhaWduX3dpbicgOiAnY2hhcHRlcl93aW4nLFxuICAgICAgdGFnOiBpc0ZpbmFsID8gJ0FsbCBSb3V0ZXMgTWFwcGVkIFx1MDBCNyBGcmVlZG9tIFJlYWNoZWQnIDogYENoYXB0ZXIgJHt0aGlzLmNoYXB0ZXIuaWR9IENvbXBsZXRlYCxcbiAgICAgIHRpdGxlOiBpc0ZpbmFsID8gJ1RoZSBOb3J0aCBTdGFyIFNoaW5lcyBCcmlnaHQnIDogYCR7dGhpcy5jaGFwdGVyLnRpdGxlfSBDbGVhcmVkYCxcbiAgICAgIHN1bW1hcnk6IGBTY29yZTogJHt0aGlzLnNjb3JlfSBcdTAwQjcgUHJpbWFyeSBRdW90ZXMgQ29sbGVjdGVkOiAke3RoaXMuZGVwcy5zYXZlRGF0YS5jb2xsZWN0ZWRRdW90ZUlkcy5sZW5ndGh9LyR7T2JqZWN0LmtleXMoUFJJTUFSWV9RVU9URVMpLmxlbmd0aH0uYCxcbiAgICAgIHJlZmxlY3Rpb246IHRoaXMuY2hhcHRlci5yZWZsZWN0aW9uLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RHluYW1pY0dyYXBoaWNzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zaWdodEdmeCB8fCAhdGhpcy5yb3V0ZUdmeCB8fCAhdGhpcy5meEdmeCkgcmV0dXJuO1xuXG4gICAgLy8gMS4gRmFpbnQgY2hhbGstbWFyayBzaWdodGxpbmVzIGZvciBwYXRyb2xzXG4gICAgY29uc3Qgc2cgPSB0aGlzLnNpZ2h0R2Z4O1xuICAgIHNnLmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGF0cm9scykge1xuICAgICAgY29uc3QgcmFuZ2UgPSB0aGlzLmxhbnRlcm5CcmlnaHQgPyBwLmRlZi52aXNpb25SYW5nZSAqIDEuMjggOiBwLmRlZi52aXNpb25SYW5nZTtcbiAgICAgIGNvbnN0IGhhbGYgPSBQaGFzZXIuTWF0aC5EZWdUb1JhZChwLmRlZi52aXNpb25BbmdsZURlZyAvIDIpO1xuICAgICAgY29uc3QgYTAgPSBwLmFuZ2xlIC0gaGFsZjtcbiAgICAgIGNvbnN0IGExID0gcC5hbmdsZSArIGhhbGY7XG5cbiAgICAgIC8vIFRyYW5zbHVjZW50IHdhcm0tY2hhbGsgc3dlZXBcbiAgICAgIGNvbnN0IGFsZXJ0VGludCA9IHAuc3VzcGljaW9uID4gMC4xNSA/IDB4ZTA2YTVjIDogMHhlOWVlZjU7XG4gICAgICBjb25zdCBmaWxsQWxwaGEgPSBwLnN1c3BpY2lvbiA+IDAuMTUgPyAwLjE2ICsgcC5zdXNwaWNpb24gKiAwLjIyIDogMC4wOTtcbiAgICAgIHNnLmZpbGxTdHlsZShhbGVydFRpbnQsIGZpbGxBbHBoYSk7XG4gICAgICBzZy5iZWdpblBhdGgoKTtcbiAgICAgIHNnLm1vdmVUbyhwLngsIHAueSk7XG4gICAgICBzZy5hcmMocC54LCBwLnksIHJhbmdlLCBhMCwgYTEsIGZhbHNlKTtcbiAgICAgIHNnLmNsb3NlUGF0aCgpO1xuICAgICAgc2cuZmlsbFBhdGgoKTtcblxuICAgICAgLy8gRmFpbnQgY2hhbGstbWFyayBkYXNoZWQgYm91bmRhcnkgbGluZXNcbiAgICAgIHNnLmxpbmVTdHlsZSgxLjYsIGFsZXJ0VGludCwgcC5zdXNwaWNpb24gPiAwLjE1ID8gMC43MiA6IDAuMzYpO1xuICAgICAgdGhpcy5kcmF3RGFzaGVkTGluZShzZywgcC54LCBwLnksIHAueCArIE1hdGguY29zKGEwKSAqIHJhbmdlLCBwLnkgKyBNYXRoLnNpbihhMCkgKiByYW5nZSwgMTAsIDgpO1xuICAgICAgdGhpcy5kcmF3RGFzaGVkTGluZShzZywgcC54LCBwLnksIHAueCArIE1hdGguY29zKGExKSAqIHJhbmdlLCBwLnkgKyBNYXRoLnNpbihhMSkgKiByYW5nZSwgMTAsIDgpO1xuXG4gICAgICAvLyBTdWJ0bGUgb3V0ZXIgY2hhbGsgYXJjXG4gICAgICBzZy5saW5lU3R5bGUoMS4yLCBhbGVydFRpbnQsIDAuMjgpO1xuICAgICAgc2cuYmVnaW5QYXRoKCk7XG4gICAgICBzZy5hcmMocC54LCBwLnksIHJhbmdlLCBhMCwgYTEsIGZhbHNlKTtcbiAgICAgIHNnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gU3VzcGljaW9uIHByb2dyZXNzIGFyYyBhYm92ZSBwYXRyb2wgd2hlbiBub3RpY2luZyBwbGF5ZXJcbiAgICAgIGlmIChwLnN1c3BpY2lvbiA+IDAuMDUpIHtcbiAgICAgICAgc2cubGluZVN0eWxlKDMuNSwgMHhlMDZhNWMsIDAuOSk7XG4gICAgICAgIHNnLmJlZ2luUGF0aCgpO1xuICAgICAgICBzZy5hcmMocC54LCBwLnkgLSAzNCwgMTQsIC1NYXRoLlBJIC8gMiwgLU1hdGguUEkgLyAyICsgTWF0aC5QSSAqIDIgKiBwLnN1c3BpY2lvbiwgZmFsc2UpO1xuICAgICAgICBzZy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gQ29kZWQgTWFwIHJvdXRlcyAmIE5vZGUgcHVsc2luZyBiZWFjb25zXG4gICAgY29uc3QgcmcgPSB0aGlzLnJvdXRlR2Z4O1xuICAgIHJnLmNsZWFyKCk7XG5cbiAgICAvLyBOb2RlIGJlYWNvbiByaW5nc1xuICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkU2VjICogMy4yKTtcbiAgICBmb3IgKGNvbnN0IG4gb2YgdGhpcy5ub2Rlcykge1xuICAgICAgY29uc3QgciA9IG4udmlzaXRlZCA/IDM4IDogNDIgKyBwdWxzZSAqIDg7XG4gICAgICByZy5saW5lU3R5bGUoMiwgbi52aXNpdGVkID8gMHg2ZWM0OWMgOiBuLnJpbmdDb2xvciwgbi52aXNpdGVkID8gMC40NSA6IDAuNjUpO1xuICAgICAgcmcuc3Ryb2tlQ2lyY2xlKG4uZGVmLngsIG4uZGVmLnksIHIpO1xuICAgIH1cblxuICAgIC8vIENvZGVkIE1hcCBhY3RpdmUgcmV2ZWFsOiBzaG93IGZ1bGwgZG90dGVkIHN0YXJsaWdodCB0cmFpbCArIHBhdHJvbCB3YXlwb2ludCBwYXRoc1xuICAgIGlmICh0aGlzLm1hcFJldmVhbExlZnQgPiAwKSB7XG4gICAgICByZy5saW5lU3R5bGUoMi41LCAweGYwYjg1YSwgMC43Mik7XG4gICAgICBmb3IgKGNvbnN0IHBhdGggb2YgdGhpcy5jaGFwdGVyLnJvdXRlSGludHMpIHtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwYXRoLmxlbmd0aCAtIDE7IGkrKykge1xuICAgICAgICAgIHRoaXMuZHJhd0Rhc2hlZExpbmUocmcsIHBhdGhbaV0ueCwgcGF0aFtpXS55LCBwYXRoW2kgKyAxXS54LCBwYXRoW2kgKyAxXS55LCAxMiwgMTApO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICByZy5saW5lU3R5bGUoMS44LCAweGUwNmE1YywgMC41NSk7XG4gICAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXRyb2xzKSB7XG4gICAgICAgIGNvbnN0IHdwcyA9IHAuZGVmLndheXBvaW50cztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCB3cHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBjb25zdCBuZXh0ID0gd3BzWyhpICsgMSkgJSB3cHMubGVuZ3RoXTtcbiAgICAgICAgICBpZiAod3BzLmxlbmd0aCA9PT0gMiAmJiBpID09PSAxKSBicmVhaztcbiAgICAgICAgICB0aGlzLmRyYXdEYXNoZWRMaW5lKHJnLCB3cHNbaV0ueCwgd3BzW2ldLnksIG5leHQueCwgbmV4dC55LCA4LCA4KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFR1dG9yaWFsIHRhcmdldCBwdWxzaW5nIHJpbmdcbiAgICBpZiAodGhpcy50dXRvcmlhbFRhcmdldCkge1xuICAgICAgcmcubGluZVN0eWxlKDMsIDB4ZmZlMjhhLCAwLjg1KTtcbiAgICAgIHJnLnN0cm9rZUNpcmNsZSh0aGlzLnR1dG9yaWFsVGFyZ2V0LngsIHRoaXMudHV0b3JpYWxUYXJnZXQueSwgMzQgKyBwdWxzZSAqIDE0KTtcbiAgICB9XG5cbiAgICAvLyAzLiBGb3JlZ3JvdW5kIEZYIChMYW50ZXJuIHNpZ25hbCB3YXZlLCBjbG9zZS1jYWxsIGNoYWxrIHRldGhlciwgdGFwIHdheXBvaW50LCBOb3J0aCBTdGFyIHBvaW50ZXIpXG4gICAgY29uc3QgZmcgPSB0aGlzLmZ4R2Z4O1xuICAgIGZnLmNsZWFyKCk7XG5cbiAgICBpZiAodGhpcy5sYW50ZXJuUHVsc2VUaW1lciA+IDApIHtcbiAgICAgIGNvbnN0IHQgPSAxIC0gdGhpcy5sYW50ZXJuUHVsc2VUaW1lciAvIDAuOTtcbiAgICAgIGZnLmxpbmVTdHlsZSgzLCAweGY1Yzk2ZSwgKDEgLSB0KSAqIDAuODUpO1xuICAgICAgZmcuc3Ryb2tlQ2lyY2xlKHRoaXMucGxheWVyWCwgdGhpcy5wbGF5ZXJZLCAzMCArIHQgKiAxNDUpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmNsb3NlQ2FsbFRldGhlclRpbWVyID4gMCAmJiB0aGlzLmNsb3NlQ2FsbEZyb20pIHtcbiAgICAgIGNvbnN0IGEgPSBNYXRoLm1pbigxLCB0aGlzLmNsb3NlQ2FsbFRldGhlclRpbWVyKTtcbiAgICAgIGZnLmxpbmVTdHlsZSgyLCAweGY3ZjNlOCwgYSAqIDAuODUpO1xuICAgICAgdGhpcy5kcmF3RGFzaGVkTGluZShmZywgdGhpcy5jbG9zZUNhbGxGcm9tLngsIHRoaXMuY2xvc2VDYWxsRnJvbS55LCB0aGlzLnBsYXllclgsIHRoaXMucGxheWVyWSwgNywgNyk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucG9pbnRlclRhcmdldCkge1xuICAgICAgZmcubGluZVN0eWxlKDIsIDB4ZjBiODVhLCAwLjcpO1xuICAgICAgZmcuc3Ryb2tlQ2lyY2xlKHRoaXMucG9pbnRlclRhcmdldC54LCB0aGlzLnBvaW50ZXJUYXJnZXQueSwgMTAgKyBwdWxzZSAqIDUpO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSBOb3J0aCBTdGFyIGRpcmVjdGlvbmFsIGNoZXZyb24gYXJvdW5kIHBsYXllciBwb2ludGluZyB0byBuZXh0IHVudmlzaXRlZCBnb2FsL3RhcmdldFxuICAgIGNvbnN0IGNvbXBhc3NUYXJnZXQgPSB0aGlzLmdldENvbXBhc3NUYXJnZXQoKTtcbiAgICBpZiAoY29tcGFzc1RhcmdldCkge1xuICAgICAgY29uc3QgYW5nID0gTWF0aC5hdGFuMihjb21wYXNzVGFyZ2V0LnkgLSB0aGlzLnBsYXllclksIGNvbXBhc3NUYXJnZXQueCAtIHRoaXMucGxheWVyWCk7XG4gICAgICBjb25zdCBkaXN0ID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih0aGlzLnBsYXllclgsIHRoaXMucGxheWVyWSwgY29tcGFzc1RhcmdldC54LCBjb21wYXNzVGFyZ2V0LnkpO1xuICAgICAgaWYgKGRpc3QgPiAxMzApIHtcbiAgICAgICAgY29uc3QgY3ggPSB0aGlzLnBsYXllclggKyBNYXRoLmNvcyhhbmcpICogNDg7XG4gICAgICAgIGNvbnN0IGN5ID0gdGhpcy5wbGF5ZXJZICsgTWF0aC5zaW4oYW5nKSAqIDQ4O1xuICAgICAgICBmZy5maWxsU3R5bGUoMHhmNWQ0ODIsIDAuODUpO1xuICAgICAgICBmZy5maWxsVHJpYW5nbGUoXG4gICAgICAgICAgY3ggKyBNYXRoLmNvcyhhbmcpICogOSxcbiAgICAgICAgICBjeSArIE1hdGguc2luKGFuZykgKiA5LFxuICAgICAgICAgIGN4ICsgTWF0aC5jb3MoYW5nICsgMi40KSAqIDcsXG4gICAgICAgICAgY3kgKyBNYXRoLnNpbihhbmcgKyAyLjQpICogNyxcbiAgICAgICAgICBjeCArIE1hdGguY29zKGFuZyAtIDIuNCkgKiA3LFxuICAgICAgICAgIGN5ICsgTWF0aC5zaW4oYW5nIC0gMi40KSAqIDdcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldENvbXBhc3NUYXJnZXQoKTogVmVjMiB8IG51bGwge1xuICAgIGlmICh0aGlzLnR1dG9yaWFsVGFyZ2V0KSByZXR1cm4gdGhpcy50dXRvcmlhbFRhcmdldDtcbiAgICBjb25zdCBnb2FsID0gdGhpcy5ub2Rlcy5maW5kKChuKSA9PiBuLmRlZi50eXBlID09PSAnZ29hbCcpO1xuICAgIHJldHVybiBnb2FsID8geyB4OiBnb2FsLmRlZi54LCB5OiBnb2FsLmRlZi55IH0gOiBudWxsO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RGFzaGVkTGluZShcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgeDE6IG51bWJlcixcbiAgICB5MTogbnVtYmVyLFxuICAgIHgyOiBudW1iZXIsXG4gICAgeTI6IG51bWJlcixcbiAgICBkYXNoOiBudW1iZXIsXG4gICAgZ2FwOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgZHggPSB4MiAtIHgxO1xuICAgIGNvbnN0IGR5ID0geTIgLSB5MTtcbiAgICBjb25zdCBsZW4gPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgaWYgKGxlbiA8IDEpIHJldHVybjtcbiAgICBjb25zdCB1eCA9IGR4IC8gbGVuO1xuICAgIGNvbnN0IHV5ID0gZHkgLyBsZW47XG4gICAgbGV0IGQgPSAwO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgd2hpbGUgKGQgPCBsZW4pIHtcbiAgICAgIGNvbnN0IGVuZCA9IE1hdGgubWluKGQgKyBkYXNoLCBsZW4pO1xuICAgICAgZy5tb3ZlVG8oeDEgKyB1eCAqIGQsIHkxICsgdXkgKiBkKTtcbiAgICAgIGcubGluZVRvKHgxICsgdXggKiBlbmQsIHkxICsgdXkgKiBlbmQpO1xuICAgICAgZCArPSBkYXNoICsgZ2FwO1xuICAgIH1cbiAgICBnLnN0cm9rZVBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY092ZXJsYXlIdWQobmVhclBhdHJvbDogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICghdGhpcy5jaGFwdGVyKSByZXR1cm47XG4gICAgdGhpcy5kZXBzLm92ZXJsYXkudXBkYXRlSHVkKHRoaXMuZ2V0U3RhdGVTbmFwc2hvdCgpLCBuZWFyUGF0cm9sLCB7XG4gICAgICBsYW50ZXJuOiB0aGlzLmNoYXB0ZXIuc3RhcnRpbmdLaXQubGFudGVyblVubG9ja2VkLFxuICAgICAgbWFwOiB0aGlzLmNoYXB0ZXIuc3RhcnRpbmdLaXQubWFwVW5sb2NrZWQsXG4gICAgICBwYXNzOiB0aGlzLmNoYXB0ZXIuc3RhcnRpbmdLaXQucGFzc1VubG9ja2VkLFxuICAgIH0pO1xuICB9XG5cbiAgZ2V0U3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW5TdGF0ZSxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICBjaGFwdGVyOiB0aGlzLmNoYXB0ZXI/LmlkID8/IDEsXG4gICAgICB0dXRvcmlhbFN0ZXA6IHRoaXMudHV0b3JpYWxTdGVwLFxuICAgICAgcXVvdGVzQ29sbGVjdGVkOiB0aGlzLmRlcHMuc2F2ZURhdGEuY29sbGVjdGVkUXVvdGVJZHMubGVuZ3RoLFxuICAgICAgdG90YWxRdW90ZXM6IE9iamVjdC5rZXlzKFBSSU1BUllfUVVPVEVTKS5sZW5ndGgsXG4gICAgICBpbkNvdmVyOiB0aGlzLmluQ292ZXIsXG4gICAgICBsYW50ZXJuQnJpZ2h0OiB0aGlzLmxhbnRlcm5CcmlnaHQsXG4gICAgICBtYXBSZXZlYWxMZWZ0OiBOdW1iZXIodGhpcy5tYXBSZXZlYWxMZWZ0LnRvRml4ZWQoMikpLFxuICAgICAgcGFzc0FjdGl2ZUxlZnQ6IE51bWJlcih0aGlzLnBhc3NBY3RpdmVMZWZ0LnRvRml4ZWQoMikpLFxuICAgICAgbWFwc0NvdW50OiB0aGlzLm1hcHNDb3VudCxcbiAgICAgIHBhc3Nlc0NvdW50OiB0aGlzLnBhc3Nlc0NvdW50LFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5wbGF5ZXJYKSxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLnBsYXllclkpLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgbmV4dENoYXB0ZXIoKTogdm9pZCB7XG4gICAgY29uc3QgbmV4dCA9IE1hdGgubWluKENIQVBURVJTLmxlbmd0aCwgKHRoaXMuY2hhcHRlcj8uaWQgPz8gMSkgKyAxKTtcbiAgICB0aGlzLnN0YXJ0Q2hhcHRlcihuZXh0KTtcbiAgfVxuXG4gIHJldHJ5Q2hhcHRlcigpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0Q2hhcHRlcih0aGlzLmNoYXB0ZXI/LmlkID8/IDEpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgQ2hhcHRlckRlZiB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IENIQVBURVJTOiBDaGFwdGVyRGVmW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICB0aXRsZTogJ0NoYXB0ZXIgMTogRWFzdGVybiBTaG9yZSBDcm9zc2luZycsXG4gICAgcmVnaW9uOiAnTWFyeWxhbmQgLT4gRGVsYXdhcmUgVHJhaWwnLFxuICAgIG9iamVjdGl2ZTogJ1Zpc2l0IHRoZSBSZWxheSBQcmludC1TaG9wLCB0aGVuIHJlYWNoIHRoZSBOb3J0aGVybiBTYWZlLUhvdXNlLicsXG4gICAgcmVmbGVjdGlvbjpcbiAgICAgICdFdmVyeSBqb3VybmV5IGJlZ2FuIHdpdGggYSBzaW5nbGUgY2FyZWZ1bCBzdGVwLiBCeSB1c2luZyB3b29kZWQgc2hhZG93cywgd2F0Y2hpbmcgcGF0cm9sIHNpZ2h0bGluZXMsIGFuZCB0cnVzdGluZyBsb2NhbCBzYWZlLWhvdXNlcywgY29uZHVjdG9ycyB0dXJuZWQgZmFtaWxpYXIgdGVycmFpbiBpbnRvIHBhdGh3YXlzIHRvIGZyZWVkb20uJyxcbiAgICB3b3JsZFdpZHRoOiAxNjAwLFxuICAgIHdvcmxkSGVpZ2h0OiAxMTIwLFxuICAgIHN0YXJ0UG9zOiB7IHg6IDE4MCwgeTogOTIwIH0sXG4gICAgc3RhcnRpbmdLaXQ6IHtcbiAgICAgIG1hcHM6IDIsXG4gICAgICBwYXNzZXM6IDAsXG4gICAgICBsYW50ZXJuVW5sb2NrZWQ6IHRydWUsXG4gICAgICBtYXBVbmxvY2tlZDogdHJ1ZSxcbiAgICAgIHBhc3NVbmxvY2tlZDogZmFsc2UsXG4gICAgfSxcbiAgICByaXZlcnM6IFtcbiAgICAgIHsgeDogMCwgeTogNDcwLCB3aWR0aDogNjkwLCBoZWlnaHQ6IDg0IH0sXG4gICAgICB7IHg6IDg0MCwgeTogNDcwLCB3aWR0aDogNzYwLCBoZWlnaHQ6IDg0IH0sXG4gICAgXSxcbiAgICBicmlkZ2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2gxX2JyaWRnZScsXG4gICAgICAgIHg6IDY5MCxcbiAgICAgICAgeTogNDYyLFxuICAgICAgICB3aWR0aDogMTUwLFxuICAgICAgICBoZWlnaHQ6IDEwMCxcbiAgICAgICAgbGFiZWw6ICdUaW1iZXIgQ3JlZWsgQnJpZGdlJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBjb3ZlclpvbmVzOiBbXG4gICAgICB7IHg6IDM1MCwgeTogODMwLCByYWRpdXM6IDc0IH0sXG4gICAgICB7IHg6IDU2MCwgeTogNjkwLCByYWRpdXM6IDc4IH0sXG4gICAgICB7IHg6IDgyMCwgeTogNjkwLCByYWRpdXM6IDc0IH0sXG4gICAgICB7IHg6IDU3MCwgeTogMzQwLCByYWRpdXM6IDc4IH0sXG4gICAgICB7IHg6IDk2MCwgeTogMzEwLCByYWRpdXM6IDgwIH0sXG4gICAgICB7IHg6IDEyMTAsIHk6IDI0MCwgcmFkaXVzOiA3NiB9LFxuICAgIF0sXG4gICAgcGF0cm9sczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2NoMV9wMScsXG4gICAgICAgIHdheXBvaW50czogW1xuICAgICAgICAgIHsgeDogNDYwLCB5OiA3MjAgfSxcbiAgICAgICAgICB7IHg6IDc2MCwgeTogNzIwIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHNwZWVkOiA3NCxcbiAgICAgICAgdmlzaW9uUmFuZ2U6IDE3NSxcbiAgICAgICAgdmlzaW9uQW5nbGVEZWc6IDUyLFxuICAgICAgICBwYXVzZUF0RW5kc1NlYzogMC45LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjaDFfcDInLFxuICAgICAgICB3YXlwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IDY0MCwgeTogMzMwIH0sXG4gICAgICAgICAgeyB4OiAxMTAwLCB5OiAzMzAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgc3BlZWQ6IDgyLFxuICAgICAgICB2aXNpb25SYW5nZTogMTg1LFxuICAgICAgICB2aXNpb25BbmdsZURlZzogNTIsXG4gICAgICAgIHBhdXNlQXRFbmRzU2VjOiAwLjgsXG4gICAgICB9LFxuICAgIF0sXG4gICAgbm9kZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjaDFfbWlkX3NhZmUnLFxuICAgICAgICB0eXBlOiAnc2FmZWhvdXNlJyxcbiAgICAgICAgbmFtZTogJ1BpbmUgSG9sbG93IFN0YXRpb24nLFxuICAgICAgICB4OiA5NjAsXG4gICAgICAgIHk6IDgzMCxcbiAgICAgICAgcXVvdGVJZDogJ3R1Ym1hbl9ub3J0aF9zdGFyJyxcbiAgICAgICAgZXhwbGFuYXRpb25JZDogJ3NhZmVob3VzZScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NoMV9wcmludCcsXG4gICAgICAgIHR5cGU6ICdwcmludHNob3AnLFxuICAgICAgICBuYW1lOiAnRWFzdGVybiBQcmVzcyBSZWxheScsXG4gICAgICAgIHg6IDM0MCxcbiAgICAgICAgeTogMjYwLFxuICAgICAgICBxdW90ZUlkOiAnZG91Z2xhc3Nfbm9ydGhfc3Rhcl9tb3R0bycsXG4gICAgICAgIGV4cGxhbmF0aW9uSWQ6ICdwcmludHNob3AnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjaDFfZ29hbCcsXG4gICAgICAgIHR5cGU6ICdnb2FsJyxcbiAgICAgICAgbmFtZTogJ0RlbGF3YXJlIEJvcmRlciBTYWZlLUhvdXNlJyxcbiAgICAgICAgeDogMTM5MCxcbiAgICAgICAgeTogMTkwLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHJvdXRlSGludHM6IFtcbiAgICAgIFtcbiAgICAgICAgeyB4OiAxODAsIHk6IDkyMCB9LFxuICAgICAgICB7IHg6IDM1MCwgeTogODMwIH0sXG4gICAgICAgIHsgeDogOTYwLCB5OiA4MzAgfSxcbiAgICAgICAgeyB4OiA3NjUsIHk6IDUxMiB9LFxuICAgICAgICB7IHg6IDM0MCwgeTogMjYwIH0sXG4gICAgICAgIHsgeDogOTYwLCB5OiAzMTAgfSxcbiAgICAgICAgeyB4OiAxMzkwLCB5OiAxOTAgfSxcbiAgICAgIF0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIHRpdGxlOiAnQ2hhcHRlciAyOiBTdXNxdWVoYW5uYSBSaXZlciBOZXR3b3JrJyxcbiAgICByZWdpb246ICdQZW5uc3lsdmFuaWEgQ3Jvc3NpbmcnLFxuICAgIG9iamVjdGl2ZTogJ1NpZ25hbCB0aGUgUml2ZXIgRmVycnkgd2l0aCB5b3VyIExhbnRlcm4sIHZpc2l0IHRoZSBQcmludC1TaG9wLCBhbmQgcmVhY2ggdGhlIFN0YXRpb24uJyxcbiAgICByZWZsZWN0aW9uOlxuICAgICAgJ0xhbnRlcm4gc2lnbmFscyBhbmQgY29kZWQgcm91dGUga25vd2xlZGdlIGxldCBzZXBhcmF0ZSBjb21tdW5pdGllcyBhY3QgdG9nZXRoZXIgYWNyb3NzIHJpdmVycyBhbmQgY291bnR5IGxpbmVzXHUyMDE0d2hpbGUgYWJvbGl0aW9uaXN0IG5ld3NwYXBlcnMgc3ByZWFkIGNvdXJhZ2VvdXMgc3BlZWNoZXMgZmFyIGJleW9uZCBvbmUgdG93bi4nLFxuICAgIHdvcmxkV2lkdGg6IDE3NjAsXG4gICAgd29ybGRIZWlnaHQ6IDEyMDAsXG4gICAgc3RhcnRQb3M6IHsgeDogMTkwLCB5OiAxMDIwIH0sXG4gICAgc3RhcnRpbmdLaXQ6IHtcbiAgICAgIG1hcHM6IDIsXG4gICAgICBwYXNzZXM6IDAsXG4gICAgICBsYW50ZXJuVW5sb2NrZWQ6IHRydWUsXG4gICAgICBtYXBVbmxvY2tlZDogdHJ1ZSxcbiAgICAgIHBhc3NVbmxvY2tlZDogZmFsc2UsXG4gICAgfSxcbiAgICBpbnRyb0V4cGxhbmF0aW9uSWQ6ICdsYW50ZXJuX3NpZ25hbCcsXG4gICAgcml2ZXJzOiBbXG4gICAgICB7IHg6IDAsIHk6IDU2MCwgd2lkdGg6IDEwODAsIGhlaWdodDogOTYgfSxcbiAgICAgIHsgeDogMTI0MCwgeTogNTYwLCB3aWR0aDogNTIwLCBoZWlnaHQ6IDk2IH0sXG4gICAgXSxcbiAgICBicmlkZ2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2gyX2ZlcnJ5JyxcbiAgICAgICAgeDogMTA4MCxcbiAgICAgICAgeTogNTUyLFxuICAgICAgICB3aWR0aDogMTYwLFxuICAgICAgICBoZWlnaHQ6IDExMixcbiAgICAgICAgcmVxdWlyZXNTaWduYWw6IHRydWUsXG4gICAgICAgIGxhYmVsOiAnU3VzcXVlaGFubmEgTmlnaHQgRmVycnknLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGNvdmVyWm9uZXM6IFtcbiAgICAgIHsgeDogMzgwLCB5OiA5NDAsIHJhZGl1czogNzggfSxcbiAgICAgIHsgeDogNzAwLCB5OiA4MjAsIHJhZGl1czogODAgfSxcbiAgICAgIHsgeDogOTQwLCB5OiA5MTAsIHJhZGl1czogNzYgfSxcbiAgICAgIHsgeDogMTMzMCwgeTogNzkwLCByYWRpdXM6IDc0IH0sXG4gICAgICB7IHg6IDEwNDAsIHk6IDM5MCwgcmFkaXVzOiA4MCB9LFxuICAgICAgeyB4OiA2NDAsIHk6IDM0MCwgcmFkaXVzOiA4MCB9LFxuICAgICAgeyB4OiAzMTAsIHk6IDI2MCwgcmFkaXVzOiA3NCB9LFxuICAgIF0sXG4gICAgcGF0cm9sczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2NoMl9wMScsXG4gICAgICAgIHdheXBvaW50czogW1xuICAgICAgICAgIHsgeDogNDYwLCB5OiA4MDAgfSxcbiAgICAgICAgICB7IHg6IDEwMTAsIHk6IDgwMCB9LFxuICAgICAgICBdLFxuICAgICAgICBzcGVlZDogODgsXG4gICAgICAgIHZpc2lvblJhbmdlOiAxOTAsXG4gICAgICAgIHZpc2lvbkFuZ2xlRGVnOiA1NCxcbiAgICAgICAgcGF1c2VBdEVuZHNTZWM6IDAuNyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2gyX3AyJyxcbiAgICAgICAgd2F5cG9pbnRzOiBbXG4gICAgICAgICAgeyB4OiAxMjIwLCB5OiA0MjAgfSxcbiAgICAgICAgICB7IHg6IDc0MCwgeTogNDIwIH0sXG4gICAgICAgICAgeyB4OiA3NDAsIHk6IDI0MCB9LFxuICAgICAgICAgIHsgeDogMTIyMCwgeTogMjQwIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHNwZWVkOiA4NixcbiAgICAgICAgdmlzaW9uUmFuZ2U6IDE5MCxcbiAgICAgICAgdmlzaW9uQW5nbGVEZWc6IDU0LFxuICAgICAgICBwYXVzZUF0RW5kc1NlYzogMC41LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjaDJfcDMnLFxuICAgICAgICB3YXlwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IDM1MCwgeTogNDMwIH0sXG4gICAgICAgICAgeyB4OiA2MDAsIHk6IDE5MCB9LFxuICAgICAgICBdLFxuICAgICAgICBzcGVlZDogODAsXG4gICAgICAgIHZpc2lvblJhbmdlOiAxODAsXG4gICAgICAgIHZpc2lvbkFuZ2xlRGVnOiA1MixcbiAgICAgICAgcGF1c2VBdEVuZHNTZWM6IDAuOCxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBub2RlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2NoMl9jYWNoZScsXG4gICAgICAgIHR5cGU6ICdzdXBwbHlfY2FjaGUnLFxuICAgICAgICBuYW1lOiAnUXVpbHQtQ29kZSBTdXBwbHkgQ2FjaGUnLFxuICAgICAgICB4OiA1MjAsXG4gICAgICAgIHk6IDEwMjAsXG4gICAgICAgIGV4cGxhbmF0aW9uSWQ6ICdjb2RlZF9tYXAnLFxuICAgICAgICBzdXBwbHlHcmFudDogeyBtYXBzOiAxIH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NoMl9zaWduYWwnLFxuICAgICAgICB0eXBlOiAnc2lnbmFsX3Bvc3QnLFxuICAgICAgICBuYW1lOiAnUml2ZXJiYW5rIFNpZ25hbCBQb3N0JyxcbiAgICAgICAgeDogMTE2MCxcbiAgICAgICAgeTogNzIwLFxuICAgICAgICBhY3RpdmF0ZXNCcmlkZ2VJZDogJ2NoMl9mZXJyeScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NoMl9zYWZlX21pZCcsXG4gICAgICAgIHR5cGU6ICdzYWZlaG91c2UnLFxuICAgICAgICBuYW1lOiAnQ29sdW1iaWEgU3RhdGlvbiBIb3VzZScsXG4gICAgICAgIHg6IDE0NzAsXG4gICAgICAgIHk6IDM4MCxcbiAgICAgICAgcXVvdGVJZDogJ2RvdWdsYXNzX2ZpcnN0X2lzc3VlJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2gyX3ByaW50JyxcbiAgICAgICAgdHlwZTogJ3ByaW50c2hvcCcsXG4gICAgICAgIG5hbWU6ICdBbnRpLVNsYXZlcnkgQnVnbGUgUHJlc3MnLFxuICAgICAgICB4OiA4NDAsXG4gICAgICAgIHk6IDE3MCxcbiAgICAgICAgcXVvdGVJZDogJ3RydXRoX2Frcm9uXzE4NTEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjaDJfZ29hbCcsXG4gICAgICAgIHR5cGU6ICdnb2FsJyxcbiAgICAgICAgbmFtZTogJ1N1c3F1ZWhhbm5hIFZhbGxleSBTYWZlLUhvdXNlJyxcbiAgICAgICAgeDogMjEwLFxuICAgICAgICB5OiAxODAsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcm91dGVIaW50czogW1xuICAgICAgW1xuICAgICAgICB7IHg6IDE5MCwgeTogMTAyMCB9LFxuICAgICAgICB7IHg6IDUyMCwgeTogMTAyMCB9LFxuICAgICAgICB7IHg6IDExNjAsIHk6IDcyMCB9LFxuICAgICAgICB7IHg6IDExNjAsIHk6IDYwOCB9LFxuICAgICAgICB7IHg6IDE0NzAsIHk6IDM4MCB9LFxuICAgICAgICB7IHg6IDg0MCwgeTogMTcwIH0sXG4gICAgICAgIHsgeDogMjEwLCB5OiAxODAgfSxcbiAgICAgIF0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIHRpdGxlOiAnQ2hhcHRlciAzOiBUaGUgTGFrZSBFcmllIFByZXNzICYgQm9yZGVyJyxcbiAgICByZWdpb246ICdSb2NoZXN0ZXIsIE5ZIC0+IEZyZWVkb20nLFxuICAgIG9iamVjdGl2ZTogJ1VzZSBhIFRyYXZlbCBQYXNzIGF0IHRoZSBDaGVja3BvaW50LCB2aXNpdCBSb2NoZXN0ZXIgUHJlc3MsIGFuZCByZWFjaCBGcmVlZG9tIFRlcm1pbmFsLicsXG4gICAgcmVmbGVjdGlvbjpcbiAgICAgICdJbiBSb2NoZXN0ZXIsIEZyZWRlcmljayBEb3VnbGFzcyBwcmludGVkIFRoZSBOb3J0aCBTdGFyIGJ5IGRheSBhbmQgc2hlbHRlcmVkIGZyZWVkb20gc2Vla2VycyBieSBuaWdodFx1MjAxNHByb3ZpbmcgdGhhdCBqb3VybmFsaXNtLCBjb3VyYWdlLCBhbmQgY29tbXVuaXR5IGxvZ2lzdGljcyB3b3JrZWQgaGFuZCBpbiBoYW5kIHRvIGRpc21hbnRsZSBzbGF2ZXJ5LicsXG4gICAgd29ybGRXaWR0aDogMTg0MCxcbiAgICB3b3JsZEhlaWdodDogMTI0MCxcbiAgICBzdGFydFBvczogeyB4OiAyMTAsIHk6IDEwNjAgfSxcbiAgICBzdGFydGluZ0tpdDoge1xuICAgICAgbWFwczogMixcbiAgICAgIHBhc3NlczogMixcbiAgICAgIGxhbnRlcm5VbmxvY2tlZDogdHJ1ZSxcbiAgICAgIG1hcFVubG9ja2VkOiB0cnVlLFxuICAgICAgcGFzc1VubG9ja2VkOiB0cnVlLFxuICAgIH0sXG4gICAgaW50cm9FeHBsYW5hdGlvbklkOiAndHJhdmVsX3Bhc3MnLFxuICAgIHJpdmVyczogW1xuICAgICAgeyB4OiAwLCB5OiA2MTAsIHdpZHRoOiA3NjAsIGhlaWdodDogOTYgfSxcbiAgICAgIHsgeDogOTIwLCB5OiA2MTAsIHdpZHRoOiA5MjAsIGhlaWdodDogOTYgfSxcbiAgICBdLFxuICAgIGJyaWRnZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjaDNfY2hlY2twb2ludCcsXG4gICAgICAgIHg6IDc2MCxcbiAgICAgICAgeTogNjAwLFxuICAgICAgICB3aWR0aDogMTYwLFxuICAgICAgICBoZWlnaHQ6IDExNixcbiAgICAgICAgcmVxdWlyZXNQYXNzOiB0cnVlLFxuICAgICAgICBsYWJlbDogJ1RvbGwgQnJpZGdlIENoZWNrcG9pbnQnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGNvdmVyWm9uZXM6IFtcbiAgICAgIHsgeDogNDMwLCB5OiA5ODAsIHJhZGl1czogNzggfSxcbiAgICAgIHsgeDogNzYwLCB5OiA4NDAsIHJhZGl1czogNzggfSxcbiAgICAgIHsgeDogMTE2MCwgeTogOTIwLCByYWRpdXM6IDgwIH0sXG4gICAgICB7IHg6IDUyMCwgeTogNDIwLCByYWRpdXM6IDgwIH0sXG4gICAgICB7IHg6IDk4MCwgeTogNDMwLCByYWRpdXM6IDgyIH0sXG4gICAgICB7IHg6IDEzNjAsIHk6IDQyMCwgcmFkaXVzOiA3OCB9LFxuICAgICAgeyB4OiAxMTQwLCB5OiAyMDAsIHJhZGl1czogNzYgfSxcbiAgICBdLFxuICAgIHBhdHJvbHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjaDNfcDEnLFxuICAgICAgICB3YXlwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IDQ4MCwgeTogODMwIH0sXG4gICAgICAgICAgeyB4OiAxMTAwLCB5OiA4MzAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgc3BlZWQ6IDkyLFxuICAgICAgICB2aXNpb25SYW5nZTogMTk1LFxuICAgICAgICB2aXNpb25BbmdsZURlZzogNTUsXG4gICAgICAgIHBhdXNlQXRFbmRzU2VjOiAwLjYsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NoM19wMicsXG4gICAgICAgIHdheXBvaW50czogW1xuICAgICAgICAgIHsgeDogMzYwLCB5OiAzNjAgfSxcbiAgICAgICAgICB7IHg6IDg2MCwgeTogMzYwIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHNwZWVkOiA5NCxcbiAgICAgICAgdmlzaW9uUmFuZ2U6IDE5NSxcbiAgICAgICAgdmlzaW9uQW5nbGVEZWc6IDU1LFxuICAgICAgICBwYXVzZUF0RW5kc1NlYzogMC42LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjaDNfcDMnLFxuICAgICAgICB3YXlwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IDEwNDAsIHk6IDMyMCB9LFxuICAgICAgICAgIHsgeDogMTU2MCwgeTogMzIwIH0sXG4gICAgICAgICAgeyB4OiAxNTYwLCB5OiA0OTAgfSxcbiAgICAgICAgICB7IHg6IDEwNDAsIHk6IDQ5MCB9LFxuICAgICAgICBdLFxuICAgICAgICBzcGVlZDogOTAsXG4gICAgICAgIHZpc2lvblJhbmdlOiAxOTUsXG4gICAgICAgIHZpc2lvbkFuZ2xlRGVnOiA1NCxcbiAgICAgICAgcGF1c2VBdEVuZHNTZWM6IDAuNSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBub2RlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2NoM19jYWNoZScsXG4gICAgICAgIHR5cGU6ICdzdXBwbHlfY2FjaGUnLFxuICAgICAgICBuYW1lOiAnVmlnaWxhbmNlIENvbW1pdHRlZSBDYWNoZScsXG4gICAgICAgIHg6IDEzNjAsXG4gICAgICAgIHk6IDk4MCxcbiAgICAgICAgc3VwcGx5R3JhbnQ6IHsgbWFwczogMSwgcGFzc2VzOiAxIH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NoM19wcmludDEnLFxuICAgICAgICB0eXBlOiAncHJpbnRzaG9wJyxcbiAgICAgICAgbmFtZTogJ1RoZSBOb3J0aCBTdGFyIFByaW50LVNob3AgKFJvY2hlc3RlciknLFxuICAgICAgICB4OiAzNDAsXG4gICAgICAgIHk6IDIyMCxcbiAgICAgICAgcXVvdGVJZDogJ2RvdWdsYXNzX2RlbWFuZF8xODU3JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2gzX3NhZmUnLFxuICAgICAgICB0eXBlOiAnc2FmZWhvdXNlJyxcbiAgICAgICAgbmFtZTogJ0xha2V2aWV3IFNhZmUtSG91c2UnLFxuICAgICAgICB4OiAxMDYwLFxuICAgICAgICB5OiAxODAsXG4gICAgICAgIHF1b3RlSWQ6ICdub3J0aF9zdGFyX2ZyZWVkb20nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjaDNfZ29hbCcsXG4gICAgICAgIHR5cGU6ICdnb2FsJyxcbiAgICAgICAgbmFtZTogJ0ZyZWVkb20gVGVybWluYWwgKEJvcmRlciBIYXJib3IpJyxcbiAgICAgICAgeDogMTY0MCxcbiAgICAgICAgeTogMTgwLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHJvdXRlSGludHM6IFtcbiAgICAgIFtcbiAgICAgICAgeyB4OiAyMTAsIHk6IDEwNjAgfSxcbiAgICAgICAgeyB4OiA4NDAsIHk6IDY1OCB9LFxuICAgICAgICB7IHg6IDM0MCwgeTogMjIwIH0sXG4gICAgICAgIHsgeDogMTA2MCwgeTogMTgwIH0sXG4gICAgICAgIHsgeDogMTY0MCwgeTogMTgwIH0sXG4gICAgICBdLFxuICAgIF0sXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IEdsb3NzYXJ5RW50cnksIFByaW1hcnlRdW90ZSwgU3lzdGVtRXhwbGFuYXRpb24gfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBQUklNQVJZX1FVT1RFUzogUmVjb3JkPHN0cmluZywgUHJpbWFyeVF1b3RlPiA9IHtcbiAgdHVibWFuX25vcnRoX3N0YXI6IHtcbiAgICBpZDogJ3R1Ym1hbl9ub3J0aF9zdGFyJyxcbiAgICBzcGVha2VyOiAnSGFycmlldCBUdWJtYW4gKEhpc3RvcmljYWwgUmVjb3JkKScsXG4gICAgcHVibGljYXRpb246ICdVbmRlcmdyb3VuZCBSYWlscm9hZCBUZXN0aW1vbnknLFxuICAgIHllYXI6ICcxODUwcycsXG4gICAgcXVvdGU6XG4gICAgICAnSSBuZXZlciByYW4gbXkgdHJhaW4gb2ZmIHRoZSB0cmFjaywgYW5kIEkgbmV2ZXIgbG9zdCBhIHBhc3Nlbmdlci4nLFxuICAgIG1lYW5pbmc6XG4gICAgICAnSGFycmlldCBUdWJtYW4gdXNlZCByYWlscm9hZCBjb2RlIHdvcmRzIHRvIGRlc2NyaWJlIGhlciB3b3JrIGFzIGEgQ29uZHVjdG9yLiBTaGUgcmV0dXJuZWQgdG8gTWFyeWxhbmQgYWJvdXQgMTMgdGltZXMsIGd1aWRpbmcgcm91Z2hseSA3MCBwZW9wbGUgdG8gZnJlZWRvbSB0aHJvdWdoIGNhcmVmdWwgcGxhbm5pbmcsIGxvY2FsIGludGVsbGlnZW5jZSwgYW5kIHVuc2hha2FibGUgY291cmFnZS4nLFxuICAgIHdvcmtmbG93OlxuICAgICAgJ1JlYWwtd29ybGQgVW5kZXJncm91bmQgUmFpbHJvYWQgc3RhdGlvbnMgd2VyZSBkZWNlbnRyYWxpemVkOiBlYWNoIHNhZmUtaG91c2UgYWdlbnQga25ldyBvbmx5IHRoZSBuZXh0IG5lYXJieSBzdG9wIHNvIHRoYXQgaWYgb25lIHJvdXRlIHdhcyBjb21wcm9taXNlZCwgdGhlIHJlc3Qgb2YgdGhlIG5ldHdvcmsgc3RheWVkIHNhZmUuJyxcbiAgfSxcbiAgZG91Z2xhc3Nfbm9ydGhfc3Rhcl9tb3R0bzoge1xuICAgIGlkOiAnZG91Z2xhc3Nfbm9ydGhfc3Rhcl9tb3R0bycsXG4gICAgc3BlYWtlcjogJ0ZyZWRlcmljayBEb3VnbGFzcycsXG4gICAgcHVibGljYXRpb246ICdUaGUgTm9ydGggU3RhciAoUm9jaGVzdGVyLCBOWSBcdTIwMTQgTWFzdGhlYWQgTW90dG8pJyxcbiAgICB5ZWFyOiAnMTg0NycsXG4gICAgcXVvdGU6XG4gICAgICAnUmlnaHQgaXMgb2Ygbm8gU2V4IFx1MjAxNCBUcnV0aCBpcyBvZiBubyBDb2xvciBcdTIwMTQgR29kIGlzIHRoZSBGYXRoZXIgb2YgdXMgYWxsLCBhbmQgd2UgYXJlIGFsbCBicmV0aHJlbi4nLFxuICAgIG1lYW5pbmc6XG4gICAgICAnRG91Z2xhc3MgZm91bmRlZCBUaGUgTm9ydGggU3RhciB0byBwcm92ZSB0aGF0IGZvcm1lcmx5IGVuc2xhdmVkIHBlb3BsZSBjb3VsZCBzcGVhayBhbmQgcHVibGlzaCBmb3IgdGhlbXNlbHZlcy4gSGlzIG1vdHRvIGRlY2xhcmVkIHRoYXQgZXF1YWwganVzdGljZSBhbmQgaHVtYW4gcmlnaHRzIGJlbG9uZyB0byBldmVyeW9uZS4nLFxuICAgIHdvcmtmbG93OlxuICAgICAgJ0Fib2xpdGlvbmlzdCBuZXdzcGFwZXJzIHdlcmUgZnVuZGVkIGJ5IGNvbW11bml0eSBzdWJzY3JpcHRpb25zLCBzcGVha2luZyB0b3VycywgYW5kIGxvY2FsIGFudGktc2xhdmVyeSBzb2NpZXRpZXMuIFByaW50IHNob3BzIGFsc28gc2VydmVkIGFzIGluZm9ybWF0aW9uIGh1YnMgYW5kIHF1aWV0IHNoZWx0ZXJzIGFsb25nIG5vcnRoZXJuIHJvdXRlcy4nLFxuICB9LFxuICBkb3VnbGFzc19maXJzdF9pc3N1ZToge1xuICAgIGlkOiAnZG91Z2xhc3NfZmlyc3RfaXNzdWUnLFxuICAgIHNwZWFrZXI6ICdGcmVkZXJpY2sgRG91Z2xhc3MnLFxuICAgIHB1YmxpY2F0aW9uOiAnVGhlIE5vcnRoIFN0YXIsIEluYXVndXJhbCBFZGl0b3JpYWwnLFxuICAgIHllYXI6ICdEZWNlbWJlciAzLCAxODQ3JyxcbiAgICBxdW90ZTpcbiAgICAgICdJdCBoYXMgbG9uZyBiZWVuIG91ciBhbnhpb3VzIHdpc2ggdG8gc2VlLCBpbiB0aGlzIHNsYXZlLWhvbGRpbmcsIHNsYXZlLXRyYWRpbmcsIGFuZCBOZWdyby1oYXRpbmcgbGFuZCwgYSBwcmludGluZy1wcmVzcyBhbmQgcGFwZXIsIHBlcm1hbmVudGx5IGVzdGFibGlzaGVkLCB1bmRlciB0aGUgY29tcGxldGUgY29udHJvbCBhbmQgZGlyZWN0aW9uIG9mIHRoZSBpbW1lZGlhdGUgdmljdGltcyBvZiBzbGF2ZXJ5IGFuZCBvcHByZXNzaW9uLicsXG4gICAgbWVhbmluZzpcbiAgICAgICdDb250cm9sbGluZyBhIHByaW50aW5nIHByZXNzIG1lYW50IGNvbnRyb2xsaW5nIHRoZSBzdG9yeS4gRG91Z2xhc3MgYXJndWVkIHRoYXQgcGVvcGxlIHdobyBoYWQgbGl2ZWQgdGhyb3VnaCBzbGF2ZXJ5IG11c3QgbGVhZCB0aGUgcHVibGljIGNvbnZlcnNhdGlvbiB0byBhYm9saXNoIGl0LicsXG4gICAgd29ya2Zsb3c6XG4gICAgICAnUHJpbnRlcnMgaGFuZC1zZXQgbGVhZCB0eXBlIGxldHRlciBieSBsZXR0ZXIsIGlua2VkIGJyb2Fkc2hlZXRzIG9uIHdvb2RlbiBvciBpcm9uIHByZXNzZXMsIGFuZCBtYWlsZWQgYnVuZGxlcyBhY3Jvc3Mgc3RhdGUgbGluZXMgdG8gc3BhcmsgZGViYXRlcyBpbiBjaHVyY2hlcywgdG93biBoYWxscywgYW5kIGNsYXNzcm9vbXMuJyxcbiAgfSxcbiAgdHJ1dGhfYWtyb25fMTg1MToge1xuICAgIGlkOiAndHJ1dGhfYWtyb25fMTg1MScsXG4gICAgc3BlYWtlcjogJ1Nvam91cm5lciBUcnV0aCcsXG4gICAgcHVibGljYXRpb246ICdBZGRyZXNzIHRvIHRoZSBXb21lblx1MjAxOXMgUmlnaHRzIENvbnZlbnRpb24gKEFrcm9uLCBPaGlvKScsXG4gICAgeWVhcjogJzE4NTEnLFxuICAgIHF1b3RlOlxuICAgICAgJ0kgYW0gYSB3b21hblx1MjAxOXMgcmlnaHRzLiBJIGhhdmUgYXMgbXVjaCBtdXNjbGUgYXMgYW55IG1hbiwgYW5kIGNhbiBkbyBhcyBtdWNoIHdvcmsgYXMgYW55IG1hbi4uLiBJIGNhblx1MjAxOXQgcmVhZCwgYnV0IEkgY2FuIGhlYXIuIEkgaGF2ZSBoZWFyZCB0aGUgYmlibGUgYW5kIGhhdmUgbGVhcm5lZCB0aGF0IEV2ZSBjYXVzZWQgbWFuIHRvIHNpbi4gV2VsbCwgaWYgd29tYW4gdXBzZXQgdGhlIHdvcmxkLCBkbyBnaXZlIGhlciBhIGNoYW5jZSB0byBzZXQgaXQgcmlnaHQgc2lkZSB1cCBhZ2Fpbi4nLFxuICAgIG1lYW5pbmc6XG4gICAgICAnUmVjb3JkZWQgYnkgam91cm5hbGlzdCBNYXJpdXMgUm9iaW5zb24gaW4gdGhlIEFudGktU2xhdmVyeSBCdWdsZSBpbiAxODUxLCBTb2pvdXJuZXIgVHJ1dGggdXNlZCBzaGFycCB3aXQgYW5kIGxpdmVkIGV4cGVyaWVuY2UgdG8gbGluayB0aGUgZmlnaHQgYWdhaW5zdCBzbGF2ZXJ5IHdpdGggZXF1YWwgcmlnaHRzIGZvciB3b21lbi4nLFxuICAgIHdvcmtmbG93OlxuICAgICAgJ0Fib2xpdGlvbmlzdCBzcGVha2VycyB0cmF2ZWxlZCB0b3duIHRvIHRvd24gd2hpbGUgYWJvbGl0aW9uaXN0IG5ld3NwYXBlcnMgcHJpbnRlZCB0cmFuc2NyaXB0cyBvZiB0aGVpciBzcGVlY2hlcywgY2Fycnlpbmcgb25lIHZvaWNlIGZyb20gYSBzaW5nbGUgaGFsbCB0byB0aG91c2FuZHMgb2YgcmVhZGVycyBuYXRpb253aWRlLicsXG4gIH0sXG4gIGRvdWdsYXNzX2RlbWFuZF8xODU3OiB7XG4gICAgaWQ6ICdkb3VnbGFzc19kZW1hbmRfMTg1NycsXG4gICAgc3BlYWtlcjogJ0ZyZWRlcmljayBEb3VnbGFzcycsXG4gICAgcHVibGljYXRpb246ICdXZXN0IEluZGlhIEVtYW5jaXBhdGlvbiBTcGVlY2ggKENhbmFuZGFpZ3VhLCBOWSknLFxuICAgIHllYXI6ICdBdWd1c3QgMywgMTg1NycsXG4gICAgcXVvdGU6XG4gICAgICAnSWYgdGhlcmUgaXMgbm8gc3RydWdnbGUsIHRoZXJlIGlzIG5vIHByb2dyZXNzLi4uIFBvd2VyIGNvbmNlZGVzIG5vdGhpbmcgd2l0aG91dCBhIGRlbWFuZC4gSXQgbmV2ZXIgZGlkIGFuZCBpdCBuZXZlciB3aWxsLicsXG4gICAgbWVhbmluZzpcbiAgICAgICdMYXN0aW5nIGp1c3RpY2UgZG9lcyBub3QgaGFwcGVuIGJ5IGFjY2lkZW50LiBEb3VnbGFzcyByZW1pbmRlZCBjaXRpemVucyB0aGF0IHBlYWNlZnVsIG9yZ2FuaXppbmcsIG1vcmFsIGNvdXJhZ2UsIGFuZCBwZXJzaXN0ZW50IHB1YmxpYyBhZHZvY2FjeSBhcmUgd2hhdCBtb3ZlIHNvY2lldHkgZm9yd2FyZC4nLFxuICAgIHdvcmtmbG93OlxuICAgICAgJ0Fib2xpdGlvbmlzdCBuZXR3b3JrcyBwYWlyZWQgZGlyZWN0IGFjdGlvbiAoZ3VpZGluZyBmcmVlZG9tIHNlZWtlcnMgdG8gc2FmZXR5KSB3aXRoIGNpdmljIGFjdGlvbiAocGV0aXRpb25zLCBuZXdzcGFwZXJzLCBhbmQgc3BlZWNoZXMpIHRvIGNoYW5nZSBsYXdzIGFuZCBwdWJsaWMgY29uc2NpZW5jZS4nLFxuICB9LFxuICBub3J0aF9zdGFyX2ZyZWVkb206IHtcbiAgICBpZDogJ25vcnRoX3N0YXJfZnJlZWRvbScsXG4gICAgc3BlYWtlcjogJ0ZyZWRlcmljayBEb3VnbGFzcycsXG4gICAgcHVibGljYXRpb246ICdOYXJyYXRpdmUgb2YgdGhlIExpZmUgb2YgRnJlZGVyaWNrIERvdWdsYXNzJyxcbiAgICB5ZWFyOiAnMTg0NScsXG4gICAgcXVvdGU6XG4gICAgICAnS25vd2xlZGdlIG1ha2VzIGEgbWFuIHVuZml0IHRvIGJlIGEgc2xhdmUuJyxcbiAgICBtZWFuaW5nOlxuICAgICAgJ0xlYXJuaW5nIHRvIHJlYWQsIHdyaXRlLCBhbmQgc2hhcmUgdHJ1ZSBpbmZvcm1hdGlvbiBlbXBvd2VycyBwZW9wbGUgdG8gY2hhbGxlbmdlIHVuZmFpciBzeXN0ZW1zLiBMaXRlcmFjeSBhbmQgaW5kZXBlbmRlbnQgam91cm5hbGlzbSB3ZXJlIGVzc2VudGlhbCB0b29scyBvZiBmcmVlZG9tLicsXG4gICAgd29ya2Zsb3c6XG4gICAgICAnQWNyb3NzIG5vcnRoZXJuIGJvcmRlciB0b3ducywgYWJvbGl0aW9uaXN0IHByaW50IHNob3BzLCB2aWdpbGFuY2UgY29tbWl0dGVlcywgYW5kIHN0YXRpb24gbWFzdGVycyBjb29yZGluYXRlZCBsZXR0ZXJzLCBjb2RlZCBub3RpY2VzLCBhbmQgdHJhdmVsIHBhc3NlcyB0byBoZWxwIG5ld2NvbWVycyBidWlsZCBmcmVlIGxpdmVzLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgU1lTVEVNX0VYUExBTkFUSU9OUzogUmVjb3JkPHN0cmluZywgU3lzdGVtRXhwbGFuYXRpb24+ID0ge1xuICBzYWZlaG91c2U6IHtcbiAgICBpZDogJ3NhZmVob3VzZScsXG4gICAgdGFnOiAnTmV3IENvbmNlcHQgXHUwMEI3IFNhZmUtSG91c2UgU3RhdGlvbicsXG4gICAgdGl0bGU6ICdTYWZlLUhvdXNlIFN0YXRpb25zICYgQ2hlY2twb2ludHMnLFxuICAgIGJvZHk6ICdBIFNhZmUtSG91c2UgKFwiU3RhdGlvblwiKSBpcyBhIGZyaWVuZGx5IGhvbWUgb3IgYmFybiB3aGVyZSBmcmVlZG9tIHNlZWtlcnMgY2FuIHJlc3Qgc2FmZWx5LiBTdGVwcGluZyBuZWFyIGEgZ2xvd2luZyBTYWZlLUhvdXNlIHNhdmVzIHlvdXIgY2hlY2twb2ludCwgcmVzdG9yZXMgeW91ciBSZXNvbHZlIGxhbnRlcm5zLCBhbmQgb2Z0ZW4gdW5sb2NrcyBhIFByaW1hcnktUXVvdGUgQ2FyZC4nLFxuICAgIGhpc3Rvcnk6XG4gICAgICAnT24gdGhlIFVuZGVyZ3JvdW5kIFJhaWxyb2FkLCBob21lb3duZXJzIHdobyBvZmZlcmVkIHNoZWx0ZXIgd2VyZSBjYWxsZWQgXCJTdGF0aW9uIE1hc3RlcnMuXCIgVGhleSBodW5nIGEgbGl0IGxhbnRlcm4gb24gYSBwb3JjaCBwb3N0IG9yIHBsYWNlZCBhIHN1YnRsZSBzaWduYWwgaW4gYSB3aW5kb3cgdG8gc2hvdyB0aGUgaG91c2Ugd2FzIHNhZmUgdG8gYXBwcm9hY2guJyxcbiAgfSxcbiAgc2lnaHRsaW5lczoge1xuICAgIGlkOiAnc2lnaHRsaW5lcycsXG4gICAgdGFnOiAnTmV3IENvbmNlcHQgXHUwMEI3IFBhdHJvbCBTaWdodGxpbmVzJyxcbiAgICB0aXRsZTogJ1NoYWRvd3MsIFNpZ2h0bGluZXMgJiBIZWFydGJlYXQgQ3VlcycsXG4gICAgYm9keTogJ1dhdGNoZnVsIHBhdHJvbHMgc3dlZXAgdGhlIHJvYWRzIHdpdGggaG9vZGVkIHRvcmNoZXMgc2hvd24gYXMgZmFpbnQgY2hhbGstbWFyayBzaWdodGxpbmVzLiBTdGVwIGluc2lkZSBkYXJrIHBpbmUgZ3JvdmVzIHRvIGVudGVyIFNoYWRvdyBDb3ZlciBcdTIwMTQgd2hpbGUgaGlkZGVuIGluIHNoYWRvd3MsIHBhdHJvbHMgY2Fubm90IHNwb3QgeW91IHVubGVzcyB0aGV5IHdhbGsgcmlnaHQgYmVzaWRlIHlvdS4gTGlzdGVuIGZvciB0aGUgaGVhcnRiZWF0IHB1bHNlIHdoZW4gYSBwYXRyb2wgZHJhd3MgY2xvc2UhJyxcbiAgICBoaXN0b3J5OlxuICAgICAgJ0ZyZWVkb20gc2Vla2VycyB0cmF2ZWxlZCBtb3N0bHkgYXQgbmlnaHQsIGZvbGxvd2luZyB0aGUgTm9ydGggU3RhciAoUG9sYXJpcykgYW5kIGhpZGluZyBpbiB3b29kZWQgdGhpY2tldHMsIHN3YW1wcywgYW5kIGJhcm5zIGR1cmluZyBkYXlsaWdodCB0byBhdm9pZCBzbGF2ZSBjYXRjaGVycyBhbmQgYXJtZWQgcGF0cm9scy4nLFxuICB9LFxuICBwcmludHNob3A6IHtcbiAgICBpZDogJ3ByaW50c2hvcCcsXG4gICAgdGFnOiAnTmV3IENvbmNlcHQgXHUwMEI3IEFib2xpdGlvbmlzdCBQcmVzcycsXG4gICAgdGl0bGU6ICdQcmludC1TaG9wIE5vZGVzICYgUHJpbWFyeSBRdW90ZXMnLFxuICAgIGJvZHk6ICdCcmljayBQcmludC1TaG9wIG5vZGVzIGFyZSBodWJzIG9mIHRoZSBBYm9saXRpb25pc3QgUHJlc3MuIFZpc2l0aW5nIGEgUHJpbnQtU2hvcCBjb2xsZWN0cyBwcmltYXJ5LXNvdXJjZSBzcGVlY2hlcyBhbmQgbmV3c3BhcGVyIGV4Y2VycHRzIGZyb20gRnJlZGVyaWNrIERvdWdsYXNzIGFuZCBTb2pvdXJuZXIgVHJ1dGggZm9yIHlvdXIgSGlzdG9yaWNhbCBBcmNoaXZlLicsXG4gICAgaGlzdG9yeTpcbiAgICAgICdOZXdzcGFwZXJzIGxpa2UgRnJlZGVyaWNrIERvdWdsYXNzXHUyMDE5cyBUaGUgTm9ydGggU3RhciAoZm91bmRlZCBpbiBSb2NoZXN0ZXIsIE5ZIGluIDE4NDcpIGFuZCB0aGUgQW50aS1TbGF2ZXJ5IEJ1Z2xlIGV4cG9zZWQgdGhlIGluanVzdGljZSBvZiBzbGF2ZXJ5IGFuZCByYWxsaWVkIGV2ZXJ5ZGF5IGNpdGl6ZW5zIHRvIHN1cHBvcnQgdGhlIG1vdmVtZW50LicsXG4gIH0sXG4gIGxhbnRlcm5fc2lnbmFsOiB7XG4gICAgaWQ6ICdsYW50ZXJuX3NpZ25hbCcsXG4gICAgdGFnOiAnTG9naXN0aWNzIEtpdCBcdTAwQjcgVG9vbCAxJyxcbiAgICB0aXRsZTogJ0JyYXNzIExhbnRlcm4gU2lnbmFsJyxcbiAgICBib2R5OiAnUHJlc3MgWzFdIG9yIHRhcCB0aGUgTGFudGVybiBidXR0b24gdG8gc3dpdGNoIGJldHdlZW4gRGltIChzdGVhbHRoeSkgYW5kIEJyaWdodCBTaWduYWwgbW9kZS4gU3RhbmRpbmcgbmVhciBhIFJpdmVyIFNpZ25hbCBQb3N0IHdpdGggYSBCcmlnaHQgTGFudGVybiBzaWduYWxzIHRoZSBTdGF0aW9uIEFnZW50IGFjcm9zcyB0aGUgd2F0ZXIgdG8gbGF1bmNoIHRoZSBmZXJyeSBicmlkZ2UhIERpbSB5b3VyIGxhbnRlcm4gYWdhaW4gbmVhciBwYXRyb2xzIHNvIHRoZXkgZG8gbm90IHNwb3QgeW91IGZyb20gZmFydGhlciBhd2F5LicsXG4gICAgaGlzdG9yeTpcbiAgICAgICdDb25kdWN0b3JzIHVzZWQgbGFudGVybiBmbGFzaGVzLCBiaXJkIGNhbGxzLCBhbmQgY29kZWQgc29uZ3MgdG8gc2lnbmFsIHNhZmVseSBhY3Jvc3Mgcml2ZXJzIGFuZCBmaWVsZHMgaW4gdGhlIGRhcmsgd2l0aG91dCBzaG91dGluZy4nLFxuICB9LFxuICBjb2RlZF9tYXA6IHtcbiAgICBpZDogJ2NvZGVkX21hcCcsXG4gICAgdGFnOiAnTG9naXN0aWNzIEtpdCBcdTAwQjcgVG9vbCAyJyxcbiAgICB0aXRsZTogJ0NvZGVkIFJvdXRlIE1hcCcsXG4gICAgYm9keTogJ1ByZXNzIFsyXSBvciB0YXAgdGhlIENvZGVkIE1hcCBidXR0b24gdG8gcmV2ZWFsIGRvdHRlZCBzdGFybGlnaHQgcm91dGVzIHRvIGV2ZXJ5IFNhZmUtSG91c2UsIFByaW50LVNob3AsIGFuZCBwYXRyb2wgcGF0aCBhY3Jvc3MgdGhlIHdob2xlIGNoYXB0ZXIgZm9yIDggc2Vjb25kcy4gUGljayB1cCBTdXBwbHkgQ2FjaGVzIGFsb25nIHRoZSB0cmFpbCB0byByZXBsZW5pc2ggeW91ciBtYXBzLicsXG4gICAgaGlzdG9yeTpcbiAgICAgICdCZWNhdXNlIHdyaXR0ZW4gbWFwcyBjb3VsZCBlbmRhbmdlciBzdGF0aW9uIG1hc3RlcnMgaWYgY2FwdHVyZWQsIG5ldHdvcmtzIHJlbGllZCBvbiBtZW1vcml6ZWQgZ2VvZ3JhcGh5LCBzdGFyIGNoYXJ0cywgcml2ZXIgYmVuZHMsIGFuZCBjb2RlZCB2ZXJiYWwgZGlyZWN0aW9ucyBzaGFyZWQgZnJvbSBzdGF0aW9uIHRvIHN0YXRpb24uJyxcbiAgfSxcbiAgdHJhdmVsX3Bhc3M6IHtcbiAgICBpZDogJ3RyYXZlbF9wYXNzJyxcbiAgICB0YWc6ICdMb2dpc3RpY3MgS2l0IFx1MDBCNyBUb29sIDMnLFxuICAgIHRpdGxlOiAnRm9yZ2VkIFRyYXZlbCBQYXNzJyxcbiAgICBib2R5OiAnUHJlc3MgWzNdIG9yIHRhcCB0aGUgVHJhdmVsIFBhc3MgYnV0dG9uIGJlZm9yZSBhcHByb2FjaGluZyBhIGd1YXJkZWQgQnJpZGdlIENoZWNrcG9pbnQuIEZvciA2LjUgc2Vjb25kcywgeW91ciB2ZXJpZmllZCB0cmF2ZWwgcGFwZXJzIGxldCB5b3UgcGFzcyBzdHJhaWdodCB0aHJvdWdoIHRoZSBjaGVja3BvaW50IGdhdGUgc2FmZWx5IHdoaWxlIGxvd2VyaW5nIHBhdHJvbCBzdXNwaWNpb24uJyxcbiAgICBoaXN0b3J5OlxuICAgICAgJ0Vuc2xhdmVkIHRyYXZlbGVycyB3ZXJlIHJlcXVpcmVkIGJ5IGxhdyB0byBjYXJyeSB3cml0dGVuIHBhc3Nlcy4gQWJvbGl0aW9uaXN0IGFsbGllcyBhbmQgc2tpbGxlZCB3cml0ZXJzXHUyMDE0aW5jbHVkaW5nIEZyZWRlcmljayBEb3VnbGFzcyBpbiBoaXMgb3duIDE4MzggZXNjYXBlIHVzaW5nIGJvcnJvd2VkIHNhaWxvciBwYXBlcnNcdTIwMTRjcmFmdGVkIHRyYXZlbCBkb2N1bWVudHMgdG8gcGFzcyBpbnNwZWN0aW9ucy4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZX0VOVFJJRVM6IEdsb3NzYXJ5RW50cnlbXSA9IFtcbiAge1xuICAgIHRlcm06ICdVbmRlcmdyb3VuZCBSYWlscm9hZCcsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdOb3QgYW4gYWN0dWFsIHRyYWluLCBidXQgYSBzZWNyZXQsIGRlY2VudHJhbGl6ZWQgbmV0d29yayBvZiByb3V0ZXMsIHNhZmUgaG91c2VzLCBhbmQgYnJhdmUgaGVscGVycyB3aG8gZ3VpZGVkIGVuc2xhdmVkIHBlb3BsZSB0b3dhcmQgZnJlZWRvbSBpbiB0aGUgbm9ydGhlcm4gVW5pdGVkIFN0YXRlcyBhbmQgQ2FuYWRhLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnQ29uZHVjdG9yJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0EgZ3VpZGVcdTIwMTRzdWNoIGFzIEhhcnJpZXQgVHVibWFuXHUyMDE0d2hvIGxlZCBmcmVlZG9tIHNlZWtlcnMgYWxvbmcgaGlkZGVuIHRyYWlscyBmcm9tIG9uZSBzYWZlIGhvdXNlIHRvIHRoZSBuZXh0LicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnU3RhdGlvbiAmIFN0YXRpb24gTWFzdGVyJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0EgXCJTdGF0aW9uXCIgd2FzIGEgc2FmZSBob3VzZSwgYmFybiwgY2h1cmNoLCBvciBwcmludCBzaG9wIG9mZmVyaW5nIHNoZWx0ZXIgYW5kIGZvb2QuIFRoZSBcIlN0YXRpb24gTWFzdGVyXCIgd2FzIHRoZSBwZXJzb24gd2hvIGtlcHQgaXQgc2FmZS4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0Fib2xpdGlvbmlzdCcsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdBIHBlcnNvbiB3aG8gd29ya2VkIHRvIGVuZCAoXCJhYm9saXNoXCIpIHNsYXZlcnkgY29tcGxldGVseSB0aHJvdWdoIG9yZ2FuaXppbmcsIHdyaXRpbmcsIHNwZWFraW5nLCBhbmQgZGlyZWN0IGFpZC4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ1RoZSBOb3J0aCBTdGFyIChOZXdzcGFwZXIpJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0FuIGluZmx1ZW50aWFsIGFudGktc2xhdmVyeSBuZXdzcGFwZXIgZm91bmRlZCBieSBGcmVkZXJpY2sgRG91Z2xhc3MgaW4gUm9jaGVzdGVyLCBOZXcgWW9yayBpbiAxODQ3LCBuYW1lZCBhZnRlciB0aGUgc3RhciBmcmVlZG9tIHNlZWtlcnMgZm9sbG93ZWQgbm9ydGguJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdCcm9hZHNoZWV0JyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0EgbGFyZ2Ugc2luZ2xlIHNoZWV0IG9mIG5ld3NwYXBlciBwcmludGVkIG9uIGEgcHJlc3MgYW5kIGRpc3RyaWJ1dGVkIHdpZGVseSB0byBzaGFyZSBuZXdzLCBzcGVlY2hlcywgYW5kIHBlcnN1YXNpdmUgZXNzYXlzLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnU2lnaHRsaW5lICYgU2hhZG93IENvdmVyJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0Egc2lnaHRsaW5lIGlzIHRoZSBwYXRoIGEgcGF0cm9sIGd1YXJkIGNhbiBzZWUgYWhlYWQgb2YgdGhlbS4gU2hhZG93IGNvdmVyIChsaWtlIGRlbnNlIHBpbmUgdHJlZXMpIGJsb2NrcyB0aGVpciB2aWV3IHNvIHlvdSBjYW4gd2FpdCBzYWZlbHkgdW50aWwgdGhleSBwYXNzLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnRm9yZ2VkIFRyYXZlbCBQYXNzJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ1dyaXR0ZW4gcGVybWlzc2lvbiBwYXBlcnMgdXNlZCBpbiB0aGUgMTgwMHMgYXQgcm9hZCBhbmQgcml2ZXIgY2hlY2twb2ludHMuIEFib2xpdGlvbmlzdCBhbGxpZXMgc29tZXRpbWVzIGNyZWF0ZWQgcGFzc2VzIHRvIGhlbHAgZnJlZWRvbSBzZWVrZXJzIGNyb3NzIGd1YXJkZWQgYm9yZGVycy4nLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgeyBDSEFQVEVSUyB9IGZyb20gJy4uL2RhdGEvY2hhcHRlcnMnO1xuaW1wb3J0IHtcbiAgR0xPU1NBUllfRU5UUklFUyxcbiAgUFJJTUFSWV9RVU9URVMsXG59IGZyb20gJy4uL2RhdGEvaGlzdG9yaWNhbENvbnRlbnQnO1xuaW1wb3J0IHtcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIFByaW1hcnlRdW90ZSxcbiAgU3lzdGVtRXhwbGFuYXRpb24sXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBPdmVybGF5Q2FsbGJhY2tzIHtcbiAgb25TdGFydEdhbWU6IChjaGFwdGVySWQ6IG51bWJlcikgPT4gdm9pZDtcbiAgb25Vc2VMYW50ZXJuOiAoKSA9PiB2b2lkO1xuICBvblVzZU1hcDogKCkgPT4gdm9pZDtcbiAgb25Vc2VQYXNzOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IGJvb2xlYW47XG4gIG9uU2tpcFR1dG9yaWFsOiAoKSA9PiB2b2lkO1xuICBvbk1vZGFsUGF1c2VDaGFuZ2U6IChwYXVzZWQ6IGJvb2xlYW4pID0+IHZvaWQ7XG4gIG9uTmV4dENoYXB0ZXI6ICgpID0+IHZvaWQ7XG4gIG9uUmV0cnlDaGFwdGVyOiAoKSA9PiB2b2lkO1xuICBvblJldHVyblRvVGl0bGU6ICgpID0+IHZvaWQ7XG4gIGdldENvbGxlY3RlZFF1b3RlSWRzOiAoKSA9PiBzdHJpbmdbXTtcbiAgZ2V0VW5sb2NrZWRDaGFwdGVyOiAoKSA9PiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBPdmVybGF5TWFuYWdlciB7XG4gIHByaXZhdGUgY2I6IE92ZXJsYXlDYWxsYmFja3M7XG4gIHByaXZhdGUgaXNUb3VjaCA9IGZhbHNlO1xuICBwcml2YXRlIHNlbGVjdGVkQ2hhcHRlciA9IDE7XG4gIHByaXZhdGUgYWN0aXZlTW9kYWw6ICdub25lJyB8ICdleHBsYWluJyB8ICdxdW90ZScgfCAnYXJjaGl2ZScgfCAncmVzdWx0JyA9ICdub25lJztcbiAgcHJpdmF0ZSBhcmNoaXZlVGFiOiAncXVvdGVzJyB8ICdnbG9zc2FyeScgPSAncXVvdGVzJztcbiAgcHJpdmF0ZSB0b2FzdFRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBleHBsYWluUmVzb2x2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcXVvdGVSZXNvbHZlOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICAvLyBET00gZWxlbWVudHNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBodWRUb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRvcCcpITtcbiAgcHJpdmF0ZSBodWRCb3R0b20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJvdHRvbScpITtcbiAgcHJpdmF0ZSB0dXRvcmlhbEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1iYW5uZXInKSE7XG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwVGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLXN0ZXAtdGFnJykhO1xuICBwcml2YXRlIHR1dG9yaWFsVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC10ZXh0JykhO1xuICBwcml2YXRlIHN0YXR1c1RvYXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXR1cy10b2FzdCcpITtcbiAgcHJpdmF0ZSBoZWFydGJlYXRWaWduZXR0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoZWFydGJlYXQtdmlnbmV0dGUnKSE7XG5cbiAgcHJpdmF0ZSBodWRDaGFwdGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1jaGFwdGVyJykhO1xuICBwcml2YXRlIGh1ZFJlc29sdmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJlc29sdmUnKSE7XG4gIHByaXZhdGUgaHVkT2JqZWN0aXZlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1vYmplY3RpdmUnKSE7XG4gIHByaXZhdGUgaHVkUXVvdGVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1xdW90ZXMnKSE7XG4gIHByaXZhdGUgc3RlYWx0aEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0ZWFsdGgtYmFkZ2UnKSE7XG4gIHByaXZhdGUgc2NvcmVCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY29yZS1iYWRnZScpITtcblxuICBwcml2YXRlIGtpdExhbnRlcm5CdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgna2l0LWxhbnRlcm4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBraXRNYXBCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgna2l0LW1hcCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGtpdFBhc3NCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgna2l0LXBhc3MnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBraXRMYW50ZXJuU3ViID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2tpdC1sYW50ZXJuLXN1YicpITtcbiAgcHJpdmF0ZSBraXRNYXBTdWIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgna2l0LW1hcC1zdWInKSE7XG4gIHByaXZhdGUga2l0UGFzc1N1YiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdraXQtcGFzcy1zdWInKSE7XG5cbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQXJjaGl2ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYXJjaGl2ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blRpdGxlQXJjaGl2ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdGl0bGUtYXJjaGl2ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blNraXBUdXRvcmlhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2tpcC10dXRvcmlhbCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGNoYXB0ZXJQaWxscyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaGFwdGVyLXBpbGxzJykhO1xuICBwcml2YXRlIHRpdGxlSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1oaW50JykhO1xuXG4gIHByaXZhdGUgZXhwbGFpbk1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V4cGxhaW4tbW9kYWwnKSE7XG4gIHByaXZhdGUgZXhwbGFpblRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdleHBsYWluLXRhZycpITtcbiAgcHJpdmF0ZSBleHBsYWluVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXhwbGFpbi10aXRsZScpITtcbiAgcHJpdmF0ZSBleHBsYWluQm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdleHBsYWluLWJvZHknKSE7XG4gIHByaXZhdGUgZXhwbGFpbkhpc3RvcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXhwbGFpbi1oaXN0b3J5JykhO1xuICBwcml2YXRlIGJ0bkV4cGxhaW5PayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZXhwbGFpbi1vaycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcXVvdGVNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdxdW90ZS1tb2RhbCcpITtcbiAgcHJpdmF0ZSBxdW90ZVRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdxdW90ZS10YWcnKSE7XG4gIHByaXZhdGUgcXVvdGVUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdxdW90ZS10aXRsZScpITtcbiAgcHJpdmF0ZSBxdW90ZVRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncXVvdGUtdGV4dCcpITtcbiAgcHJpdmF0ZSBxdW90ZVNvdXJjZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdxdW90ZS1zb3VyY2UnKSE7XG4gIHByaXZhdGUgcXVvdGVNZWFuaW5nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3F1b3RlLW1lYW5pbmcnKSE7XG4gIHByaXZhdGUgcXVvdGVXb3JrZmxvdyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdxdW90ZS13b3JrZmxvdycpITtcbiAgcHJpdmF0ZSBidG5RdW90ZU9rID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1xdW90ZS1vaycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgYXJjaGl2ZU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FyY2hpdmUtbW9kYWwnKSE7XG4gIHByaXZhdGUgdGFiUXVvdGVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhYi1xdW90ZXMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0YWJHbG9zc2FyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YWItZ2xvc3NhcnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBhcmNoaXZlTGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhcmNoaXZlLWxpc3QnKSE7XG4gIHByaXZhdGUgYnRuQXJjaGl2ZUNsb3NlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1hcmNoaXZlLWNsb3NlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSByZXN1bHRNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtbW9kYWwnKSE7XG4gIHByaXZhdGUgcmVzdWx0VGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC10YWcnKSE7XG4gIHByaXZhdGUgcmVzdWx0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXRpdGxlJykhO1xuICBwcml2YXRlIHJlc3VsdFN1bW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXN1bW1hcnknKSE7XG4gIHByaXZhdGUgcmVzdWx0UmVmbGVjdGlvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtcmVmbGVjdGlvbicpITtcbiAgcHJpdmF0ZSByZXN1bHRSZWZsZWN0aW9uQm94ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1yZWZsZWN0aW9uLWJveCcpITtcbiAgcHJpdmF0ZSBidG5SZXN1bHRNZW51ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN1bHQtbWVudScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlc3VsdE5leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3VsdC1uZXh0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSByZXN1bHRNb2RlOiAnY2hhcHRlcl93aW4nIHwgJ2NhbXBhaWduX3dpbicgfCAnbG9zcycgPSAnY2hhcHRlcl93aW4nO1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogT3ZlcmxheUNhbGxiYWNrcykge1xuICAgIHRoaXMuY2IgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5pc1RvdWNoID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzID8/IGZhbHNlO1xuICAgIHRoaXMudXBkYXRlRGV2aWNlSGludHMoKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnJlbmRlckNoYXB0ZXJQaWxscygpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVEZXZpY2VIaW50cygpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlSGludC50ZXh0Q29udGVudCA9IHRoaXMuaXNUb3VjaFxuICAgICAgPyAnVGFwIG9yIGRyYWcgb24gdGhlIG1hcCB0byBtb3ZlIFx1MDBCNyBUYXAgTG9naXN0aWNzIEtpdCBidXR0b25zIGJlbG93J1xuICAgICAgOiAnV0FTRCAvIEFycm93cyBvciBDbGljayB0byBtb3ZlIFx1MDBCNyBLZXlzIDFcdTIwMTMzIGZvciBMb2dpc3RpY3MgS2l0IFx1MDBCNyBIIGZvciBBcmNoaXZlJztcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblN0YXJ0R2FtZSh0aGlzLnNlbGVjdGVkQ2hhcHRlcik7XG4gICAgfSk7XG4gICAgdGhpcy5idG5UaXRsZUFyY2hpdmUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLm9wZW5BcmNoaXZlKCk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5BcmNoaXZlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5vcGVuQXJjaGl2ZSgpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5jYi5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc2V0TXV0ZWRWaXN1YWwobXV0ZWQpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuU2tpcFR1dG9yaWFsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblNraXBUdXRvcmlhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5raXRMYW50ZXJuQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblVzZUxhbnRlcm4oKSk7XG4gICAgdGhpcy5raXRNYXBCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uVXNlTWFwKCkpO1xuICAgIHRoaXMua2l0UGFzc0J0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25Vc2VQYXNzKCkpO1xuXG4gICAgdGhpcy5idG5FeHBsYWluT2suYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNsb3NlRXhwbGFpbigpKTtcbiAgICB0aGlzLmJ0blF1b3RlT2suYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNsb3NlUXVvdGUoKSk7XG5cbiAgICB0aGlzLnRhYlF1b3Rlcy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXJjaGl2ZVRhYiA9ICdxdW90ZXMnO1xuICAgICAgdGhpcy5yZW5kZXJBcmNoaXZlTGlzdCgpO1xuICAgIH0pO1xuICAgIHRoaXMudGFiR2xvc3NhcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmFyY2hpdmVUYWIgPSAnZ2xvc3NhcnknO1xuICAgICAgdGhpcy5yZW5kZXJBcmNoaXZlTGlzdCgpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuQXJjaGl2ZUNsb3NlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jbG9zZUFyY2hpdmUoKSk7XG5cbiAgICB0aGlzLmJ0blJlc3VsdE1lbnUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmhpZGVSZXN1bHQoKTtcbiAgICAgIHRoaXMuY2Iub25SZXR1cm5Ub1RpdGxlKCk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5SZXN1bHROZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5oaWRlUmVzdWx0KCk7XG4gICAgICBpZiAodGhpcy5yZXN1bHRNb2RlID09PSAnbG9zcycpIHtcbiAgICAgICAgdGhpcy5jYi5vblJldHJ5Q2hhcHRlcigpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnJlc3VsdE1vZGUgPT09ICdjaGFwdGVyX3dpbicpIHtcbiAgICAgICAgdGhpcy5jYi5vbk5leHRDaGFwdGVyKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNiLm9uUmV0dXJuVG9UaXRsZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuYWN0aXZlTW9kYWwgPT09ICdleHBsYWluJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJyB8fCBlLmtleSA9PT0gJ0VzY2FwZScpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5jbG9zZUV4cGxhaW4oKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5hY3RpdmVNb2RhbCA9PT0gJ3F1b3RlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJyB8fCBlLmtleSA9PT0gJ0VzY2FwZScpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5jbG9zZVF1b3RlKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuYWN0aXZlTW9kYWwgPT09ICdhcmNoaXZlJyAmJiBlLmtleSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmNsb3NlQXJjaGl2ZSgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLmFjdGl2ZU1vZGFsID09PSAnbm9uZScgJiYgKGUua2V5ID09PSAnaCcgfHwgZS5rZXkgPT09ICdIJykpIHtcbiAgICAgICAgaWYgKCF0aGlzLmh1ZFRvcC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICAgICAgdGhpcy5vcGVuQXJjaGl2ZSgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBzZXRNdXRlZFZpc3VhbChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ011dGVkJyA6ICdTb3VuZCc7XG4gIH1cblxuICByZW5kZXJDaGFwdGVyUGlsbHMoKTogdm9pZCB7XG4gICAgY29uc3QgdW5sb2NrZWQgPSB0aGlzLmNiLmdldFVubG9ja2VkQ2hhcHRlcigpO1xuICAgIGlmICh0aGlzLnNlbGVjdGVkQ2hhcHRlciA+IHVubG9ja2VkKSB7XG4gICAgICB0aGlzLnNlbGVjdGVkQ2hhcHRlciA9IHVubG9ja2VkO1xuICAgIH1cbiAgICB0aGlzLmNoYXB0ZXJQaWxscy5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGNoIG9mIENIQVBURVJTKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ2NoYXB0ZXItcGlsbCcgKyAoY2guaWQgPT09IHRoaXMuc2VsZWN0ZWRDaGFwdGVyID8gJyBhY3RpdmUnIDogJycpO1xuICAgICAgYnRuLmRpc2FibGVkID0gY2guaWQgPiB1bmxvY2tlZDtcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IGNoLmlkID4gdW5sb2NrZWQgPyBgQ2ggJHtjaC5pZH0gKExvY2tlZClgIDogYENoICR7Y2guaWR9OiAke2NoLnJlZ2lvbi5zcGxpdCgnLT4nKVswXS50cmltKCl9YDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5zZWxlY3RlZENoYXB0ZXIgPSBjaC5pZDtcbiAgICAgICAgdGhpcy5yZW5kZXJDaGFwdGVyUGlsbHMoKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5jaGFwdGVyUGlsbHMuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH1cblxuICBzaG93VGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy5jbG9zZUFsbE1vZGFscygpO1xuICAgIHRoaXMucmVuZGVyQ2hhcHRlclBpbGxzKCk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRCb3R0b20uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmhlYXJ0YmVhdFZpZ25ldHRlLnN0eWxlLm9wYWNpdHkgPSAnMCc7XG4gIH1cblxuICBzaG93R2FtZXBsYXkoY2hhcHRlcklkOiBudW1iZXIsIG9iamVjdGl2ZTogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRCb3R0b20uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRDaGFwdGVyLnRleHRDb250ZW50ID0gYENIICR7Y2hhcHRlcklkfWA7XG4gICAgdGhpcy5odWRPYmplY3RpdmUudGV4dENvbnRlbnQgPSBvYmplY3RpdmU7XG4gIH1cblxuICBzZXRPYmplY3RpdmUodGV4dDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5odWRPYmplY3RpdmUudGV4dENvbnRlbnQgPSB0ZXh0O1xuICB9XG5cbiAgdXBkYXRlSHVkKHNuYXA6IEdhbWVTdGF0ZVNuYXBzaG90LCBuZWFyUGF0cm9sOiBib29sZWFuLCBraXRVbmxvY2tlZDogeyBsYW50ZXJuOiBib29sZWFuOyBtYXA6IGJvb2xlYW47IHBhc3M6IGJvb2xlYW4gfSk6IHZvaWQge1xuICAgIC8vIFJlc29sdmUgcGlwcyAoMyBtYXgpXG4gICAgdGhpcy5odWRSZXNvbHZlLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCBwaXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBwaXAuY2xhc3NOYW1lID0gJ2ZsYW1lLXBpcCcgKyAoaSA+PSBzbmFwLmxpdmVzID8gJyBzcGVudCcgOiAnJyk7XG4gICAgICB0aGlzLmh1ZFJlc29sdmUuYXBwZW5kQ2hpbGQocGlwKTtcbiAgICB9XG5cbiAgICB0aGlzLmh1ZFF1b3Rlcy50ZXh0Q29udGVudCA9IGAke3NuYXAucXVvdGVzQ29sbGVjdGVkfS8ke3NuYXAudG90YWxRdW90ZXN9YDtcbiAgICB0aGlzLnNjb3JlQmFkZ2UudGV4dENvbnRlbnQgPSBgUFRTICR7c25hcC5zY29yZX1gO1xuXG4gICAgLy8gU3RlYWx0aCBzdGF0dXMgYmFkZ2VcbiAgICB0aGlzLnN0ZWFsdGhCYWRnZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4tY292ZXInLCAnYWxlcnQtbmVhcicpO1xuICAgIGlmIChzbmFwLnBhc3NBY3RpdmVMZWZ0ID4gMCkge1xuICAgICAgdGhpcy5zdGVhbHRoQmFkZ2UudGV4dENvbnRlbnQgPSBgUEFTUyAke3NuYXAucGFzc0FjdGl2ZUxlZnQudG9GaXhlZCgxKX1zYDtcbiAgICAgIHRoaXMuc3RlYWx0aEJhZGdlLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbi1jb3ZlcicpO1xuICAgIH0gZWxzZSBpZiAoc25hcC5pbkNvdmVyKSB7XG4gICAgICB0aGlzLnN0ZWFsdGhCYWRnZS50ZXh0Q29udGVudCA9ICdTSEFET1cgQ09WRVInO1xuICAgICAgdGhpcy5zdGVhbHRoQmFkZ2UuY2xhc3NMaXN0LmFkZCgnaGlkZGVuLWNvdmVyJyk7XG4gICAgfSBlbHNlIGlmIChuZWFyUGF0cm9sKSB7XG4gICAgICB0aGlzLnN0ZWFsdGhCYWRnZS50ZXh0Q29udGVudCA9ICdQQVRST0wgTkVBUic7XG4gICAgICB0aGlzLnN0ZWFsdGhCYWRnZS5jbGFzc0xpc3QuYWRkKCdhbGVydC1uZWFyJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RlYWx0aEJhZGdlLnRleHRDb250ZW50ID0gJ09QRU4gVFJBSUwnO1xuICAgIH1cblxuICAgIC8vIEtpdCBidXR0b25zXG4gICAgdGhpcy5raXRMYW50ZXJuQnRuLmRpc2FibGVkID0gIWtpdFVubG9ja2VkLmxhbnRlcm47XG4gICAgdGhpcy5raXRMYW50ZXJuQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHNuYXAubGFudGVybkJyaWdodCk7XG4gICAgdGhpcy5raXRMYW50ZXJuU3ViLnRleHRDb250ZW50ID0gdGhpcy5pc1RvdWNoXG4gICAgICA/IHNuYXAubGFudGVybkJyaWdodCA/ICdCcmlnaHQnIDogJ0RpbSdcbiAgICAgIDogYFsxXSAke3NuYXAubGFudGVybkJyaWdodCA/ICdCcmlnaHQnIDogJ0RpbSd9YDtcblxuICAgIHRoaXMua2l0TWFwQnRuLmRpc2FibGVkID0gIWtpdFVubG9ja2VkLm1hcCB8fCAoc25hcC5tYXBzQ291bnQgPD0gMCAmJiBzbmFwLm1hcFJldmVhbExlZnQgPD0gMCk7XG4gICAgdGhpcy5raXRNYXBCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc25hcC5tYXBSZXZlYWxMZWZ0ID4gMCk7XG4gICAgdGhpcy5raXRNYXBTdWIudGV4dENvbnRlbnQgPSBzbmFwLm1hcFJldmVhbExlZnQgPiAwXG4gICAgICA/IGAke3NuYXAubWFwUmV2ZWFsTGVmdC50b0ZpeGVkKDEpfXNgXG4gICAgICA6IHRoaXMuaXNUb3VjaCA/IGBcdTAwRDcke3NuYXAubWFwc0NvdW50fWAgOiBgWzJdIFx1MDBENyR7c25hcC5tYXBzQ291bnR9YDtcblxuICAgIHRoaXMua2l0UGFzc0J0bi5kaXNhYmxlZCA9ICFraXRVbmxvY2tlZC5wYXNzIHx8IChzbmFwLnBhc3Nlc0NvdW50IDw9IDAgJiYgc25hcC5wYXNzQWN0aXZlTGVmdCA8PSAwKTtcbiAgICB0aGlzLmtpdFBhc3NCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc25hcC5wYXNzQWN0aXZlTGVmdCA+IDApO1xuICAgIHRoaXMua2l0UGFzc1N1Yi50ZXh0Q29udGVudCA9IHNuYXAucGFzc0FjdGl2ZUxlZnQgPiAwXG4gICAgICA/IGAke3NuYXAucGFzc0FjdGl2ZUxlZnQudG9GaXhlZCgxKX1zYFxuICAgICAgOiB0aGlzLmlzVG91Y2ggPyBgXHUwMEQ3JHtzbmFwLnBhc3Nlc0NvdW50fWAgOiBgWzNdIFx1MDBENyR7c25hcC5wYXNzZXNDb3VudH1gO1xuICB9XG5cbiAgcHVsc2VIZWFydGJlYXQoaW50ZW5zaXR5MDE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHBlYWsgPSBNYXRoLm1pbigwLjg1LCAwLjIgKyBpbnRlbnNpdHkwMSAqIDAuNjUpO1xuICAgIHRoaXMuaGVhcnRiZWF0VmlnbmV0dGUuc3R5bGUub3BhY2l0eSA9IFN0cmluZyhwZWFrKTtcbiAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLmhlYXJ0YmVhdFZpZ25ldHRlLnN0eWxlLm9wYWNpdHkgPSAnMCc7XG4gICAgfSwgMTgwKTtcbiAgfVxuXG4gIHNob3dUdXRvcmlhbFN0ZXAoc3RlcEluZGV4OiBudW1iZXIsIHRvdGFsU3RlcHM6IG51bWJlciwgdGl0bGU6IHN0cmluZywgaW5zdHJ1Y3Rpb246IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXBUYWcudGV4dENvbnRlbnQgPSBgSW50ZXJhY3RpdmUgVHV0b3JpYWwgXHUwMEI3IFN0ZXAgJHtzdGVwSW5kZXh9IG9mICR7dG90YWxTdGVwc30gXHUyMDE0ICR7dGl0bGV9YDtcbiAgICB0aGlzLnR1dG9yaWFsVGV4dC50ZXh0Q29udGVudCA9IGluc3RydWN0aW9uO1xuICB9XG5cbiAgaGlkZVR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBzaG93VG9hc3QobWVzc2FnZTogc3RyaW5nLCBkdXJhdGlvbk1zID0gMjQwMCk6IHZvaWQge1xuICAgIHRoaXMuc3RhdHVzVG9hc3QudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIHRoaXMuc3RhdHVzVG9hc3QuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVyKTtcbiAgICB9XG4gICAgdGhpcy50b2FzdFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy5zdGF0dXNUb2FzdC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgICB0aGlzLnRvYXN0VGltZXIgPSBudWxsO1xuICAgIH0sIGR1cmF0aW9uTXMpO1xuICB9XG5cbiAgc2hvd0V4cGxhbmF0aW9uKGV4cDogU3lzdGVtRXhwbGFuYXRpb24pOiBQcm9taXNlPHZvaWQ+IHtcbiAgICByZXR1cm4gbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHtcbiAgICAgIHRoaXMuZXhwbGFpblJlc29sdmUgPSByZXNvbHZlO1xuICAgICAgdGhpcy5hY3RpdmVNb2RhbCA9ICdleHBsYWluJztcbiAgICAgIHRoaXMuZXhwbGFpblRhZy50ZXh0Q29udGVudCA9IGV4cC50YWc7XG4gICAgICB0aGlzLmV4cGxhaW5UaXRsZS50ZXh0Q29udGVudCA9IGV4cC50aXRsZTtcbiAgICAgIHRoaXMuZXhwbGFpbkJvZHkudGV4dENvbnRlbnQgPSBleHAuYm9keTtcbiAgICAgIHRoaXMuZXhwbGFpbkhpc3RvcnkudGV4dENvbnRlbnQgPSBleHAuaGlzdG9yeTtcbiAgICAgIHRoaXMuZXhwbGFpbk1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5jYi5vbk1vZGFsUGF1c2VDaGFuZ2UodHJ1ZSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGNsb3NlRXhwbGFpbigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hY3RpdmVNb2RhbCAhPT0gJ2V4cGxhaW4nKSByZXR1cm47XG4gICAgdGhpcy5leHBsYWluTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5hY3RpdmVNb2RhbCA9ICdub25lJztcbiAgICB0aGlzLmNiLm9uTW9kYWxQYXVzZUNoYW5nZShmYWxzZSk7XG4gICAgY29uc3QgciA9IHRoaXMuZXhwbGFpblJlc29sdmU7XG4gICAgdGhpcy5leHBsYWluUmVzb2x2ZSA9IG51bGw7XG4gICAgcj8uKCk7XG4gIH1cblxuICBzaG93UXVvdGUocXVvdGU6IFByaW1hcnlRdW90ZSk6IFByb21pc2U8dm9pZD4ge1xuICAgIHJldHVybiBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4ge1xuICAgICAgdGhpcy5xdW90ZVJlc29sdmUgPSByZXNvbHZlO1xuICAgICAgdGhpcy5hY3RpdmVNb2RhbCA9ICdxdW90ZSc7XG4gICAgICB0aGlzLnF1b3RlVGFnLnRleHRDb250ZW50ID0gYFByaW1hcnktUXVvdGUgQ2FyZCBcdTAwQjcgJHtxdW90ZS55ZWFyfWA7XG4gICAgICB0aGlzLnF1b3RlVGl0bGUudGV4dENvbnRlbnQgPSBxdW90ZS5zcGVha2VyO1xuICAgICAgdGhpcy5xdW90ZVRleHQudGV4dENvbnRlbnQgPSBgXHUyMDFDJHtxdW90ZS5xdW90ZX1cdTIwMURgO1xuICAgICAgdGhpcy5xdW90ZVNvdXJjZS50ZXh0Q29udGVudCA9IGBTb3VyY2U6ICR7cXVvdGUucHVibGljYXRpb259ICgke3F1b3RlLnllYXJ9KWA7XG4gICAgICB0aGlzLnF1b3RlTWVhbmluZy50ZXh0Q29udGVudCA9IHF1b3RlLm1lYW5pbmc7XG4gICAgICB0aGlzLnF1b3RlV29ya2Zsb3cudGV4dENvbnRlbnQgPSBxdW90ZS53b3JrZmxvdztcbiAgICAgIHRoaXMucXVvdGVNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuY2Iub25Nb2RhbFBhdXNlQ2hhbmdlKHRydWUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjbG9zZVF1b3RlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmFjdGl2ZU1vZGFsICE9PSAncXVvdGUnKSByZXR1cm47XG4gICAgdGhpcy5xdW90ZU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuYWN0aXZlTW9kYWwgPSAnbm9uZSc7XG4gICAgdGhpcy5jYi5vbk1vZGFsUGF1c2VDaGFuZ2UoZmFsc2UpO1xuICAgIGNvbnN0IHIgPSB0aGlzLnF1b3RlUmVzb2x2ZTtcbiAgICB0aGlzLnF1b3RlUmVzb2x2ZSA9IG51bGw7XG4gICAgcj8uKCk7XG4gIH1cblxuICBvcGVuQXJjaGl2ZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hY3RpdmVNb2RhbCAhPT0gJ25vbmUnKSByZXR1cm47XG4gICAgdGhpcy5hY3RpdmVNb2RhbCA9ICdhcmNoaXZlJztcbiAgICB0aGlzLmFyY2hpdmVNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnJlbmRlckFyY2hpdmVMaXN0KCk7XG4gICAgdGhpcy5jYi5vbk1vZGFsUGF1c2VDaGFuZ2UodHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGNsb3NlQXJjaGl2ZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hY3RpdmVNb2RhbCAhPT0gJ2FyY2hpdmUnKSByZXR1cm47XG4gICAgdGhpcy5hcmNoaXZlTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5hY3RpdmVNb2RhbCA9ICdub25lJztcbiAgICB0aGlzLmNiLm9uTW9kYWxQYXVzZUNoYW5nZShmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckFyY2hpdmVMaXN0KCk6IHZvaWQge1xuICAgIHRoaXMudGFiUXVvdGVzLmNsYXNzTGlzdC50b2dnbGUoJ2J0bi1zZWNvbmRhcnknLCB0aGlzLmFyY2hpdmVUYWIgIT09ICdxdW90ZXMnKTtcbiAgICB0aGlzLnRhYkdsb3NzYXJ5LmNsYXNzTGlzdC50b2dnbGUoJ2J0bi1zZWNvbmRhcnknLCB0aGlzLmFyY2hpdmVUYWIgIT09ICdnbG9zc2FyeScpO1xuICAgIHRoaXMuYXJjaGl2ZUxpc3QuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBpZiAodGhpcy5hcmNoaXZlVGFiID09PSAncXVvdGVzJykge1xuICAgICAgY29uc3QgY29sbGVjdGVkID0gbmV3IFNldCh0aGlzLmNiLmdldENvbGxlY3RlZFF1b3RlSWRzKCkpO1xuICAgICAgY29uc3QgYWxsUXVvdGVzID0gT2JqZWN0LnZhbHVlcyhQUklNQVJZX1FVT1RFUyk7XG4gICAgICBmb3IgKGNvbnN0IHEgb2YgYWxsUXVvdGVzKSB7XG4gICAgICAgIGNvbnN0IGRpdiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBkaXYuY2xhc3NOYW1lID0gJ2FyY2hpdmUtaXRlbSc7XG4gICAgICAgIGlmIChjb2xsZWN0ZWQuaGFzKHEuaWQpKSB7XG4gICAgICAgICAgZGl2LmlubmVySFRNTCA9IGBcbiAgICAgICAgICAgIDxoND4ke3Euc3BlYWtlcn0gXHUyMDE0ICR7cS5wdWJsaWNhdGlvbn0gKCR7cS55ZWFyfSk8L2g0PlxuICAgICAgICAgICAgPHAgc3R5bGU9XCJmb250LXN0eWxlOml0YWxpYzttYXJnaW4tYm90dG9tOjZweDtcIj5cdTIwMUMke3EucXVvdGV9XHUyMDFEPC9wPlxuICAgICAgICAgICAgPHA+JHtxLm1lYW5pbmd9PC9wPlxuICAgICAgICAgIGA7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgZGl2LmlubmVySFRNTCA9IGBcbiAgICAgICAgICAgIDxoNCBzdHlsZT1cIm9wYWNpdHk6MC42O1wiPlVuZGlzY292ZXJlZCBQcmltYXJ5IFNvdXJjZSAoJHtxLnllYXJ9KTwvaDQ+XG4gICAgICAgICAgICA8cCBzdHlsZT1cIm9wYWNpdHk6MC42NTtcIj5WaXNpdCBTYWZlLUhvdXNlcyBhbmQgQWJvbGl0aW9uaXN0IFByaW50LVNob3BzIG9uIHRoZSBtYXAgdG8gYWRkIHRoaXMgcHJpbWFyeSBxdW90ZSB0byB5b3VyIGFyY2hpdmUuPC9wPlxuICAgICAgICAgIGA7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5hcmNoaXZlTGlzdC5hcHBlbmRDaGlsZChkaXYpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBmb3IgKGNvbnN0IGVudHJ5IG9mIEdMT1NTQVJZX0VOVFJJRVMpIHtcbiAgICAgICAgY29uc3QgZGl2ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgIGRpdi5jbGFzc05hbWUgPSAnYXJjaGl2ZS1pdGVtJztcbiAgICAgICAgZGl2LmlubmVySFRNTCA9IGA8aDQ+JHtlbnRyeS50ZXJtfTwvaDQ+PHA+JHtlbnRyeS5kZWZpbml0aW9ufTwvcD5gO1xuICAgICAgICB0aGlzLmFyY2hpdmVMaXN0LmFwcGVuZENoaWxkKGRpdik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgc2hvd0NoYXB0ZXJSZXN1bHQob3B0czoge1xuICAgIG1vZGU6ICdjaGFwdGVyX3dpbicgfCAnY2FtcGFpZ25fd2luJyB8ICdsb3NzJztcbiAgICB0YWc6IHN0cmluZztcbiAgICB0aXRsZTogc3RyaW5nO1xuICAgIHN1bW1hcnk6IHN0cmluZztcbiAgICByZWZsZWN0aW9uOiBzdHJpbmc7XG4gIH0pOiB2b2lkIHtcbiAgICB0aGlzLnJlc3VsdE1vZGUgPSBvcHRzLm1vZGU7XG4gICAgdGhpcy5hY3RpdmVNb2RhbCA9ICdyZXN1bHQnO1xuICAgIHRoaXMucmVzdWx0VGFnLnRleHRDb250ZW50ID0gb3B0cy50YWc7XG4gICAgdGhpcy5yZXN1bHRUaXRsZS50ZXh0Q29udGVudCA9IG9wdHMudGl0bGU7XG4gICAgdGhpcy5yZXN1bHRTdW1tYXJ5LnRleHRDb250ZW50ID0gb3B0cy5zdW1tYXJ5O1xuICAgIHRoaXMucmVzdWx0UmVmbGVjdGlvbi50ZXh0Q29udGVudCA9IG9wdHMucmVmbGVjdGlvbjtcbiAgICB0aGlzLnJlc3VsdFJlZmxlY3Rpb25Cb3guY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIW9wdHMucmVmbGVjdGlvbik7XG4gICAgdGhpcy5idG5SZXN1bHROZXh0LnRleHRDb250ZW50ID1cbiAgICAgIG9wdHMubW9kZSA9PT0gJ2xvc3MnXG4gICAgICAgID8gJ1JldHJ5IENoYXB0ZXInXG4gICAgICAgIDogb3B0cy5tb2RlID09PSAnY2hhcHRlcl93aW4nXG4gICAgICAgICAgPyAnTmV4dCBDaGFwdGVyJ1xuICAgICAgICAgIDogJ0ZpbmlzaCAmIFJldHVybic7XG4gICAgdGhpcy5yZXN1bHRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNiLm9uTW9kYWxQYXVzZUNoYW5nZSh0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgaGlkZVJlc3VsdCgpOiB2b2lkIHtcbiAgICB0aGlzLnJlc3VsdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuYWN0aXZlTW9kYWwgPSAnbm9uZSc7XG4gICAgdGhpcy5jYi5vbk1vZGFsUGF1c2VDaGFuZ2UoZmFsc2UpO1xuICB9XG5cbiAgY2xvc2VBbGxNb2RhbHMoKTogdm9pZCB7XG4gICAgdGhpcy5leHBsYWluTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5xdW90ZU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuYXJjaGl2ZU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMucmVzdWx0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5hY3RpdmVNb2RhbCA9ICdub25lJztcbiAgICB0aGlzLmV4cGxhaW5SZXNvbHZlID0gbnVsbDtcbiAgICB0aGlzLnF1b3RlUmVzb2x2ZSA9IG51bGw7XG4gIH1cblxuICBpc1RvdWNoRGV2aWNlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmlzVG91Y2g7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJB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QU0sU0FBUyxhQUFhO0FBQUEsTUFDNUMsb0JBQW9CLENBQUMsV0FBVyxTQUFTLGVBQWUsTUFBTTtBQUFBLE1BQzlELGVBQWUsTUFBTSxTQUFTLFlBQVk7QUFBQSxNQUMxQyxnQkFBZ0IsTUFBTSxTQUFTLGFBQWE7QUFBQSxNQUM1QyxpQkFBaUIsTUFBTSxTQUFTLGdCQUFnQjtBQUFBLE1BQ2hELHNCQUFzQixNQUFNLFNBQVM7QUFBQSxNQUNyQyxvQkFBb0IsTUFBTSxTQUFTO0FBQUEsSUFDckMsQ0FBQztBQUVELFlBQVEsZUFBZSxNQUFNLFFBQVEsQ0FBQztBQUN0QyxhQUFTLGdCQUFnQixFQUFFLE9BQU8sU0FBUyxVQUFVLFlBQVksQ0FBQztBQUVsRSxVQUFNLE9BQU8sSUFBSSxlQUFBQSxRQUFPLEtBQUs7QUFBQSxNQUMzQixNQUFNLGVBQUFBLFFBQU87QUFBQSxNQUNiLFFBQVE7QUFBQSxNQUNSLGlCQUFpQjtBQUFBLE1BQ2pCLE9BQU87QUFBQSxRQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsUUFDbkIsT0FBTyxPQUFPO0FBQUEsUUFDZCxRQUFRLE9BQU87QUFBQSxNQUNqQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxXQUFXO0FBQUEsUUFDVCxVQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsT0FBTyxDQUFDLFFBQVE7QUFBQSxJQUNsQixDQUFDO0FBR0QsU0FBSyxRQUFRLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ3ZELFFBQUUsZUFBZTtBQUFBLElBQ25CLENBQUM7QUFHRCxXQUFPLE9BQU87QUFBQSxNQUNaLElBQUksUUFBUTtBQUNWLGVBQU8sU0FBUyxpQkFBaUI7QUFBQSxNQUNuQztBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLE9BQU8sSUFBSTtBQUNqQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsSUFBSSxDQUFDO0FBQ3BELGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixtQkFBUyxRQUFRLElBQUk7QUFBQSxRQUN2QjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQVE7QUFDTixpQkFBUyxlQUFlLElBQUk7QUFBQSxNQUM5QjtBQUFBLE1BQ0EsU0FBUztBQUNQLGlCQUFTLGVBQWUsS0FBSztBQUFBLE1BQy9CO0FBQUEsTUFDQSxhQUFhLFlBQW9CO0FBQy9CLGlCQUFTLGFBQWEsVUFBVTtBQUFBLE1BQ2xDO0FBQUEsTUFDQSxlQUFlO0FBQ2IsaUJBQVMsYUFBYTtBQUFBLE1BQ3hCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
