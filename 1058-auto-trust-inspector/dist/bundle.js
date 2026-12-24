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

  // ../tmp/pf-build-phaser-shim-4psqlC/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-4psqlC/phaser-global-shim.cjs"(exports, module) {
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
  var AUDIO_TRACKS = {
    plaza_bgm: "assets/audio/plaza_bgm.mp3",
    stamp_thud: "assets/audio/stamp_thud.wav",
    verify_chime: "assets/audio/verify_chime.wav",
    lemon_buzz: "assets/audio/lemon_buzz.wav",
    scan_beep: "assets/audio/scan_beep.wav",
    coin_clink: "assets/audio/coin_clink.wav",
    ui_click: "assets/audio/ui_click.wav",
    car_arrive: "assets/audio/car_arrive.wav",
    unlock_fanfare: "assets/audio/unlock_fanfare.wav"
  };
  var GameAudio = class {
    mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: "auto_trust_inspector_muted",
      defaultSfxMinGapMs: 45
    });
    loaded = false;
    bgmStarted = false;
    async initAndUnlock() {
      this.mgr.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.mgr.load(AUDIO_TRACKS);
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("plaza_bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playSfx(key, opts) {
      if (!this.loaded) return;
      this.mgr.playSfx(key, opts);
    }
    toggleMute() {
      this.mgr.toggleMute();
      return this.mgr.isMuted();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    dispose() {
      this.mgr.dispose();
    }
  };

  // src/data/vehicles.ts
  var TEMPLATES = [
    {
      name: "1964 Harbor Sedan",
      spriteKey: "car_sedan",
      vehicleClass: "Classic",
      isHeavy: false,
      baseValue: 6800,
      baseCertFee: 135,
      visibleTraits: ["Freshly waxed teal paint", "Clean chrome bumpers", "Spotless cream roof"]
    },
    {
      name: "1968 Suncrest Coupe",
      spriteKey: "car_coupe",
      vehicleClass: "Sport",
      isHeavy: false,
      baseValue: 9400,
      baseCertFee: 165,
      visibleTraits: ["Bold racing stripe", "Polished alloy trim", "Tinted classic glass"]
    },
    {
      name: "1973 Meadow Wagon",
      spriteKey: "car_hatchback",
      vehicleClass: "Compact",
      isHeavy: false,
      baseValue: 5900,
      baseCertFee: 125,
      visibleTraits: ["Roof luggage rack", "Retro woodgrain panels", "Roomy family trunk"]
    },
    {
      name: "1969 Ironworks Flatbed",
      spriteKey: "car_truck",
      vehicleClass: "Heavy Commercial",
      isHeavy: true,
      baseValue: 16500,
      baseCertFee: 245,
      visibleTraits: ["Oak plank cargo bed", "Dual rear work tires", "Amber roof safety beacon"]
    }
  ];
  var SELLERS = [
    "Clara M.",
    "Arthur B.",
    "Nadia K.",
    "Samir P.",
    "Hector R.",
    "Evelyn T.",
    "Marcus D.",
    "Tessa W.",
    "Owen L.",
    "Priya S."
  ];
  var PEACH_QUOTES = [
    '"I kept every single oil-change receipt in the glovebox!"',
    '"Garaged every winter\u2014happy to let your mechanics inspect everything."',
    '"I just want a fair price from a buyer who trusts its condition."',
    '"Serviced last month. Runs smooth as butter on the highway."'
  ];
  var LEMON_QUOTES = [
    `"Don't bother checking under the hood\u2014it looks great, right?"`,
    '"Just a tiny squeak sometimes, totally normal for a vintage classic!"',
    `"I'm in a big hurry today, can we skip the extra paperwork?"`,
    '"Fresh paint job yesterday! Pay no attention to that faint rattle."'
  ];
  var GOOD_ATTRS = {
    scanner: [
      "Engine compression strong; brake pads at 90%.",
      "Clean oil pressure; responsive hydraulic brakes.",
      "Tuned carburetor and fresh brake lines."
    ],
    testdrive: [
      "Frame straight and rust-free; shifts smoothly.",
      "Balanced steering; suspension absorbs bumps cleanly.",
      "Solid chassis alignment; zero transmission slip."
    ],
    history: [
      "Verified 48,000 miles; zero accidents on record.",
      "Single careful owner; complete maintenance log.",
      "Clean title; verified mileage matches dashboard."
    ]
  };
  var WARN_ATTRS = {
    scanner: [
      "Minor belt squeak, but engine & brakes pass safety spec.",
      "Brake pads at 55%\u2014still safe and roadworthy."
    ],
    testdrive: [
      "Slightly stiff vintage shocks, frame is completely sound.",
      "Light steering play typical of age; safe to drive."
    ],
    history: [
      "Two previous owners; minor bumper repaint in 1978.",
      "Higher mileage (82k), but regular mechanic stamps."
    ]
  };
  var BAD_ATTRS = {
    scanner: [
      "CRITICAL: Cracked engine block & leaking brake cylinder!",
      "CRITICAL: Severe overheating and worn-out brake drums!",
      "CRITICAL: Failing alternator and oil pouring into pistons!"
    ],
    testdrive: [
      "CRITICAL: Rusted-through frame rail & slipping gears!",
      "CRITICAL: Bent front axle\u2014pulls dangerously to the left!",
      "CRITICAL: Transmission grinds and stalls in second gear!"
    ],
    history: [
      "CRITICAL: Flood salvage title & rolled-back odometer!",
      "CRITICAL: Major frame-collision accident hidden under paint!",
      "CRITICAL: Unreported total-loss wreck on insurance log!"
    ]
  };
  function pick(arr, seed) {
    const idx = seed !== void 0 ? Math.abs(seed) % arr.length : Math.floor(Math.random() * arr.length);
    return arr[idx];
  }
  function getToolCost(tool, isHeavy) {
    const base = {
      scanner: 35,
      testdrive: 55,
      history: 45
    };
    return isHeavy ? base[tool] + 20 : base[tool];
  }
  function createTutorialVehicle() {
    return {
      id: "veh-tutorial-1",
      name: "1964 Harbor Sedan",
      sellerName: "Clara M.",
      spriteKey: "car_sedan",
      vehicleClass: "Classic",
      isHeavy: false,
      isLemon: false,
      hasMoralHazardTrap: false,
      visibleTrait: "Freshly waxed teal paint",
      sellerQuote: '"I kept every oil-change receipt! Please verify it so buyers offer a fair price."',
      trueValue: 7200,
      baseCertFee: 145,
      attributes: {
        scanner: {
          rating: "good",
          summary: "Engine compression strong; brake pads at 90%."
        },
        testdrive: {
          rating: "good",
          summary: "Frame straight and rust-free; shifts smoothly."
        },
        history: {
          rating: "good",
          summary: "Verified 44,000 miles; zero accidents on record."
        }
      },
      revealed: {
        scanner: false,
        testdrive: false,
        history: false
      }
    };
  }
  function createDay1LemonVehicle() {
    return {
      id: "veh-day1-lemon",
      name: "1973 Meadow Wagon",
      sellerName: "Hector R.",
      spriteKey: "car_hatchback",
      vehicleClass: "Compact",
      isHeavy: false,
      isLemon: true,
      hasMoralHazardTrap: false,
      visibleTrait: "Freshly polished roof rack",
      sellerQuote: `"Looks shiny, right? I'm in a rush\u2014no need to check under the hood!"`,
      trueValue: 5800,
      baseCertFee: 130,
      attributes: {
        scanner: {
          rating: "bad",
          summary: "CRITICAL: Cracked engine block & leaking brake cylinder!"
        },
        testdrive: {
          rating: "warn",
          summary: "Slightly stiff vintage shocks, steering feels loose."
        },
        history: {
          rating: "bad",
          summary: "CRITICAL: Flood salvage title & rolled-back odometer!"
        }
      },
      revealed: {
        scanner: false,
        testdrive: false,
        history: false
      }
    };
  }
  function generateVehicle(day, indexInDay, marketTrust, expansionUnlocked, escrowUnlocked) {
    if (day === 1 && indexInDay === 0) {
      return createTutorialVehicle();
    }
    if (day === 1 && indexInDay === 1) {
      return createDay1LemonVehicle();
    }
    const peachChance = Math.min(0.82, Math.max(0.32, 0.25 + marketTrust / 100 * 0.62));
    const isLemon = Math.random() > peachChance;
    const pool = expansionUnlocked ? [TEMPLATES[0], TEMPLATES[1], TEMPLATES[2], TEMPLATES[3], TEMPLATES[3]] : [TEMPLATES[0], TEMPLATES[1], TEMPLATES[2]];
    const tpl = pick(pool);
    const sellerName = pick(SELLERS);
    const visibleTrait = pick(tpl.visibleTraits);
    const sellerQuote = isLemon ? pick(LEMON_QUOTES) : pick(PEACH_QUOTES);
    const keys = ["scanner", "testdrive", "history"];
    const attrs = {
      scanner: { rating: "good", summary: pick(GOOD_ATTRS.scanner) },
      testdrive: { rating: "good", summary: pick(GOOD_ATTRS.testdrive) },
      history: { rating: "good", summary: pick(GOOD_ATTRS.history) }
    };
    if (!isLemon) {
      if (Math.random() < 0.45) {
        const warnKey = pick(keys);
        attrs[warnKey] = { rating: "warn", summary: pick(WARN_ATTRS[warnKey]) };
      }
    } else {
      const shuffled = [...keys].sort(() => Math.random() - 0.5);
      const badCount = Math.random() < 0.55 ? 2 : 1;
      for (let i = 0; i < badCount; i++) {
        const k = shuffled[i];
        attrs[k] = { rating: "bad", summary: pick(BAD_ATTRS[k]) };
      }
      if (badCount === 1 && Math.random() < 0.5) {
        const wKey = shuffled[1];
        attrs[wKey] = { rating: "warn", summary: pick(WARN_ATTRS[wKey]) };
      }
    }
    const hasMoralHazardTrap = escrowUnlocked && !isLemon && Math.random() < 0.28;
    const valueJitter = Math.round((Math.random() * 0.16 - 0.08) * tpl.baseValue / 100) * 100;
    return {
      id: `veh-d${day}-i${indexInDay}-${Date.now().toString(36)}`,
      name: tpl.name,
      sellerName,
      spriteKey: tpl.spriteKey,
      vehicleClass: tpl.vehicleClass,
      isHeavy: tpl.isHeavy,
      isLemon,
      hasMoralHazardTrap,
      visibleTrait,
      sellerQuote,
      trueValue: tpl.baseValue + valueJitter,
      baseCertFee: tpl.baseCertFee,
      attributes: attrs,
      revealed: {
        scanner: false,
        testdrive: false,
        history: false
      }
    };
  }
  function getTrustTierLabel(trust) {
    if (trust < 30) return "Collapsed";
    if (trust < 55) return "Cautious";
    if (trust < 78) return "Recovering";
    if (trust < 95) return "Thriving";
    return "Gold Standard";
  }
  function computePriceMetrics(vehicle, marketTrust, warrantyActive, escrowActive) {
    const unverifiedRatio = 0.42 + marketTrust / 100 * 0.28;
    const unverifiedPrice = Math.round(vehicle.trueValue * unverifiedRatio / 50) * 50;
    let verifiedRatio = 0.84 + marketTrust / 100 * 0.24;
    let certFeeTotal = vehicle.baseCertFee;
    const bonusTags = ["Sealed"];
    if (warrantyActive) {
      verifiedRatio += 0.16;
      certFeeTotal += vehicle.isHeavy ? 80 : 55;
      bonusTags.push("+Warranty");
    }
    if (escrowActive) {
      verifiedRatio += 0.11;
      certFeeTotal += vehicle.isHeavy ? 60 : 40;
      bonusTags.push("+Escrow");
    }
    const verifiedPrice = Math.round(vehicle.trueValue * verifiedRatio / 50) * 50;
    const buyerMultPct = Math.round(verifiedRatio * 100);
    return {
      unverifiedPrice,
      verifiedPrice,
      buyerMultPct,
      certFeeTotal,
      signalBonusLabel: bonusTags.join(" ")
    };
  }

  // src/scenes/PlazaScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var PlazaScene = class extends import_phaser.default.Scene {
    bgImage;
    bayGlowGfx;
    heavyBayBadge;
    vehicleContainer;
    vehicleShadow;
    vehicleSprite;
    stampSprite;
    stampRing;
    scanBar;
    dustMotes = [];
    currentSpriteKey = null;
    expansionActive = false;
    bayCenterX = 400;
    bayCenterY = 360;
    bayScale = 1;
    idleTime = 0;
    onReadyCallback;
    constructor() {
      super({ key: "PlazaScene" });
    }
    setOnReady(cb) {
      this.onReadyCallback = cb;
    }
    preload() {
      this.load.image("plaza_bg", "assets/backgrounds/plaza_bg.png");
      this.load.image("car_sedan", "assets/sprites/car_sedan.png");
      this.load.image("car_coupe", "assets/sprites/car_coupe.png");
      this.load.image("car_hatchback", "assets/sprites/car_hatchback.png");
      this.load.image("car_truck", "assets/sprites/car_truck.png");
      this.load.image("seal_verified", "assets/sprites/seal_verified.png");
      this.load.image("seal_rejected", "assets/sprites/seal_rejected.png");
    }
    create() {
      this.idleTime = 0;
      this.dustMotes = [];
      this.bgImage = this.add.image(0, 0, "plaza_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.bayGlowGfx = this.add.graphics().setDepth(2);
      this.heavyBayBadge = this.add.container(0, 0).setDepth(3).setVisible(this.expansionActive);
      const badgeBg = this.add.rectangle(0, 0, 220, 32, 3876376, 0.82).setStrokeStyle(2, 16039497, 0.95);
      const badgeTxt = this.add.text(0, 0, "HEAVY MACHINERY BAY ACTIVE", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "14px",
        color: "#f4be49"
      }).setOrigin(0.5);
      this.heavyBayBadge.add([badgeBg, badgeTxt]);
      this.vehicleContainer = this.add.container(0, 0).setDepth(10);
      this.vehicleShadow = this.add.ellipse(0, 12, 340, 130, 2364426, 0.28);
      this.vehicleSprite = this.add.image(0, 0, "car_sedan").setOrigin(0.5, 0.5).setVisible(false);
      this.vehicleContainer.add([this.vehicleShadow, this.vehicleSprite]);
      this.scanBar = this.add.rectangle(0, 0, 12, 180, 2610116, 0.72).setDepth(15).setVisible(false);
      this.stampRing = this.add.circle(0, 0, 84, 16039497, 0).setStrokeStyle(6, 16039497, 0.9).setDepth(19).setVisible(false);
      this.stampSprite = this.add.image(0, 0, "seal_verified").setOrigin(0.5, 0.5).setDepth(20).setVisible(false);
      for (let i = 0; i < 18; i++) {
        const mote = this.add.circle(
          import_phaser.default.Math.Between(40, Math.max(200, this.scale.width - 40)),
          import_phaser.default.Math.Between(40, Math.max(200, this.scale.height - 40)),
          import_phaser.default.Math.Between(2, 4),
          16774084,
          import_phaser.default.Math.FloatBetween(0.18, 0.42)
        ).setDepth(25);
        this.dustMotes.push({
          obj: mote,
          vx: import_phaser.default.Math.FloatBetween(6, 16),
          vy: import_phaser.default.Math.FloatBetween(-6, 6),
          phase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2)
        });
      }
      this.layoutScene(this.scale.width, this.scale.height);
      const onResize = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
      this.showVehicle("car_sedan", true);
      if (this.onReadyCallback) {
        this.onReadyCallback();
      }
    }
    layoutScene(width, height) {
      if (!this.bgImage || !this.vehicleContainer) return;
      const isPortraitPhone = width <= 720 && height > width;
      const deskWidth = isPortraitPhone ? 0 : Math.min(410, Math.round(width * 0.43));
      const hudTop = isPortraitPhone ? 88 : 66;
      const openW = Math.max(240, width - deskWidth);
      const openH = isPortraitPhone ? Math.max(180, height * 0.38) : Math.max(240, height - hudTop);
      this.bayCenterX = openW * 0.5;
      this.bayCenterY = isPortraitPhone ? hudTop + openH * 0.54 : hudTop + openH * 0.52;
      const bgScale = Math.max(width / 2048, height / 1024) * 1.02;
      this.bgImage.setPosition(width * 0.5, height * 0.5);
      this.bgImage.setScale(bgScale);
      const targetCarWidth = Math.min(openW * 0.68, openH * 1.12, 420);
      this.bayScale = Math.max(0.42, targetCarWidth / 448);
      this.vehicleContainer.setPosition(this.bayCenterX, this.bayCenterY);
      this.vehicleContainer.setScale(this.bayScale);
      if (this.heavyBayBadge) {
        this.heavyBayBadge.setPosition(this.bayCenterX, this.bayCenterY + 120 * this.bayScale);
        this.heavyBayBadge.setScale(Math.max(0.75, Math.min(1.05, this.bayScale)));
      }
      if (this.stampSprite && this.stampSprite.visible) {
        this.stampSprite.setPosition(this.bayCenterX + 80 * this.bayScale, this.bayCenterY - 26 * this.bayScale);
      }
      this.drawBayHighlight();
    }
    drawBayHighlight() {
      if (!this.bayGlowGfx) return;
      this.bayGlowGfx.clear();
      const w = 460 * this.bayScale;
      const h = 215 * this.bayScale;
      const x = this.bayCenterX - w / 2;
      const y = this.bayCenterY - h / 2;
      const color = this.expansionActive ? 16039497 : 1997428;
      this.bayGlowGfx.lineStyle(4, color, 0.55);
      this.bayGlowGfx.strokeRoundedRect(x, y, w, h, 18);
      this.bayGlowGfx.fillStyle(color, 0.06);
      this.bayGlowGfx.fillRoundedRect(x, y, w, h, 18);
    }
    setExpansionUnlocked(unlocked) {
      this.expansionActive = unlocked;
      if (this.heavyBayBadge) {
        this.heavyBayBadge.setVisible(unlocked);
      }
      this.drawBayHighlight();
    }
    showVehicle(spriteKey, instant = false) {
      this.currentSpriteKey = spriteKey;
      if (!this.vehicleSprite || !this.vehicleContainer) return;
      this.tweens.killTweensOf(this.vehicleContainer);
      if (this.stampSprite) {
        this.tweens.killTweensOf(this.stampSprite);
        this.stampSprite.setVisible(false);
      }
      if (this.stampRing) {
        this.tweens.killTweensOf(this.stampRing);
        this.stampRing.setVisible(false);
      }
      this.vehicleSprite.setTexture(spriteKey).setVisible(true);
      if (this.vehicleShadow) {
        this.vehicleShadow.setSize(spriteKey === "car_truck" ? 420 : 370, 145);
      }
      if (instant) {
        this.vehicleContainer.setPosition(this.bayCenterX, this.bayCenterY);
        this.vehicleContainer.setAlpha(1);
        return;
      }
      this.vehicleContainer.setPosition(this.bayCenterX - 360 * this.bayScale, this.bayCenterY);
      this.vehicleContainer.setAlpha(0.2);
      this.tweens.add({
        targets: this.vehicleContainer,
        x: this.bayCenterX,
        alpha: 1,
        duration: 540,
        ease: "Cubic.easeOut"
      });
    }
    playInspectionEffect(tool, rating) {
      if (!this.vehicleContainer) return;
      const colorMap = {
        good: 2332256,
        warn: 14854164,
        bad: 13126449
      };
      const hexColor = colorMap[rating];
      if (tool === "scanner" && this.scanBar) {
        const halfW = 210 * this.bayScale;
        this.scanBar.setVisible(true).setFillStyle(hexColor, 0.72).setSize(14 * this.bayScale, 195 * this.bayScale).setPosition(this.bayCenterX - halfW, this.bayCenterY);
        this.tweens.killTweensOf(this.scanBar);
        this.tweens.add({
          targets: this.scanBar,
          x: this.bayCenterX + halfW,
          duration: 480,
          ease: "Sine.easeInOut",
          onComplete: () => this.scanBar?.setVisible(false)
        });
      } else if (tool === "testdrive") {
        this.tweens.add({
          targets: this.vehicleContainer,
          x: this.bayCenterX + 26 * this.bayScale,
          duration: 160,
          yoyo: true,
          repeat: 1,
          ease: "Quad.easeInOut"
        });
        for (let i = 0; i < 6; i++) {
          const puff = this.add.circle(
            this.bayCenterX - 150 * this.bayScale,
            this.bayCenterY + import_phaser.default.Math.Between(-45, 45) * this.bayScale,
            import_phaser.default.Math.Between(6, 12) * this.bayScale,
            14668732,
            0.7
          ).setDepth(9);
          this.tweens.add({
            targets: puff,
            x: puff.x - import_phaser.default.Math.Between(35, 75) * this.bayScale,
            scale: 2.2,
            alpha: 0,
            duration: 480,
            onComplete: () => puff.destroy()
          });
        }
      } else {
        const pulse = this.add.circle(this.bayCenterX, this.bayCenterY, 32 * this.bayScale, hexColor, 0.25).setStrokeStyle(4, hexColor, 0.9).setDepth(16);
        this.tweens.add({
          targets: pulse,
          scale: 4.5,
          alpha: 0,
          duration: 520,
          ease: "Cubic.easeOut",
          onComplete: () => pulse.destroy()
        });
      }
      const labelMap = {
        good: "PASS!",
        warn: "MINOR WEAR",
        bad: "FLAW FOUND!"
      };
      const badgeColor = {
        good: "#239660",
        warn: "#c28108",
        bad: "#c84b31"
      };
      const txt = this.add.text(this.bayCenterX, this.bayCenterY - 82 * this.bayScale, labelMap[rating], {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: `${Math.round(24 * Math.max(0.75, this.bayScale))}px`,
        color: "#fffaf0",
        backgroundColor: badgeColor[rating],
        padding: { x: 10, y: 4 }
      }).setOrigin(0.5).setDepth(26);
      this.tweens.add({
        targets: txt,
        y: txt.y - 42,
        alpha: 0,
        duration: 950,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    playStampAnimation(type, isMistake) {
      if (!this.stampSprite || !this.stampRing) return;
      const tex = type === "verified" ? "seal_verified" : "seal_rejected";
      const stampX = this.bayCenterX + 76 * this.bayScale;
      const stampY = this.bayCenterY - 22 * this.bayScale;
      const targetScale = 0.62 * this.bayScale;
      this.stampSprite.setTexture(tex).setPosition(stampX, stampY).setScale(targetScale * 2.4).setAngle(type === "verified" ? -10 : 12).setAlpha(0.2).setVisible(true);
      this.tweens.killTweensOf(this.stampSprite);
      this.tweens.add({
        targets: this.stampSprite,
        scale: targetScale,
        alpha: 1,
        duration: 210,
        ease: "Back.easeOut",
        onComplete: () => {
          this.cameras.main.shake(150, isMistake ? 8e-3 : 4e-3);
        }
      });
      const ringColor = type === "verified" ? isMistake ? 13126449 : 16039497 : 13126449;
      this.stampRing.setPosition(stampX, stampY).setStrokeStyle(6, ringColor, 0.95).setScale(0.4).setAlpha(1).setVisible(true);
      this.tweens.killTweensOf(this.stampRing);
      this.tweens.add({
        targets: this.stampRing,
        scale: 2 * this.bayScale,
        alpha: 0,
        duration: 580,
        ease: "Cubic.easeOut",
        onComplete: () => this.stampRing?.setVisible(false)
      });
      const burstCount = 12;
      for (let i = 0; i < burstCount; i++) {
        const ang = Math.PI * 2 * i / burstCount + import_phaser.default.Math.FloatBetween(-0.15, 0.15);
        const dist = import_phaser.default.Math.Between(55, 115) * this.bayScale;
        const dot = this.add.circle(stampX, stampY, import_phaser.default.Math.Between(4, 7) * this.bayScale, ringColor, 0.95).setDepth(21);
        this.tweens.add({
          targets: dot,
          x: stampX + Math.cos(ang) * dist,
          y: stampY + Math.sin(ang) * dist,
          scale: 0.2,
          alpha: 0,
          duration: 520,
          ease: "Cubic.easeOut",
          onComplete: () => dot.destroy()
        });
      }
    }
    getVehiclePosition() {
      return {
        x: Math.round(this.bayCenterX),
        y: Math.round(this.bayCenterY)
      };
    }
    update(_time, delta) {
      const dt = delta / 1e3;
      this.idleTime += dt;
      if (this.vehicleSprite && this.vehicleSprite.visible && this.currentSpriteKey) {
        this.vehicleSprite.y = Math.sin(this.idleTime * 18) * 0.7;
      }
      const w = this.scale.width;
      const h = this.scale.height;
      for (const m of this.dustMotes) {
        m.obj.x += m.vx * dt;
        m.obj.y += (m.vy + Math.sin(this.idleTime * 1.4 + m.phase) * 4) * dt;
        if (m.obj.x > w + 20) m.obj.x = -15;
        if (m.obj.y < -15) m.obj.y = h + 15;
        if (m.obj.y > h + 15) m.obj.y = -15;
      }
    }
  };

  // src/data/concepts.ts
  var ECON_CONCEPTS = {
    asymmetric_info: {
      id: "asymmetric_info",
      tag: "Core Concept",
      title: "Asymmetric Information",
      definition: "Asymmetric information happens when one side of a trade knows much more than the other. Here, used-car sellers know if their car has hidden engine trouble, while buyers only see shiny paint!",
      realWorld: "Whenever you shop online for used electronics, bicycles, or cars, you cannot inspect them in person first. Independent inspections and verified seller ratings help close that information gap."
    },
    adverse_selection: {
      id: "adverse_selection",
      tag: "Market Problem",
      title: 'Adverse Selection ("Market for Lemons")',
      definition: 'When buyers cannot tell good cars ("peaches") from bad cars ("lemons"), they refuse to pay top dollar. Owners of great cars leave the market because offers are too low\u2014leaving mostly lemons behind!',
      realWorld: "Economist George Akerlof won a Nobel Prize for explaining this exact pattern. Without trust, whole markets can shrink or collapse even when honest buyers and sellers want to trade."
    },
    quality_signaling: {
      id: "quality_signaling",
      tag: "Trust Builder",
      title: "Credible Quality Signaling",
      definition: "A quality signal is trustworthy proof that a product really is good. Your Independent Mechanic Seal proves a car passed inspection, so buyers happily pay a higher verified price!",
      realWorld: "Certified Pre-Owned (CPO) car programs, safety labels on bike helmets, and independent restaurant health grades are all credible signals that help buyers shop with confidence."
    },
    warranty: {
      id: "warranty",
      tag: "New Tool Unlocked \u2014 Day 2",
      title: "Money-Back Guarantee (Warranty)",
      definition: "A warranty promises buyers their money back if a hidden flaw breaks the car. Because offering a warranty is expensive for bad cars, it acts as a strong signal that a car is truly healthy!",
      realWorld: "If you certify a lemon with a warranty, you must pay a big refund penalty\u2014just like real dealerships and brands that stand behind 30-day return guarantees."
    },
    escrow_moral_hazard: {
      id: "escrow_moral_hazard",
      tag: "New Tool Unlocked \u2014 Day 3",
      title: "Moral Hazard & Escrow Protection",
      definition: "Moral hazard happens when someone takes risky shortcuts after a deal is signed\u2014like a sneaky seller swapping out good tires before handing over the keys. Escrow holds the buyer's money safely until final delivery passes!",
      realWorld: "Online marketplaces and home buyers use escrow accounts to hold payment until the item arrives as promised, keeping both sides honest."
    },
    expansion_bay: {
      id: "expansion_bay",
      tag: "Plaza Upgrade Available",
      title: "Specialized Heavy Machinery Bay",
      definition: "High-value commercial trucks and work rigs cost much more than everyday sedans, so information gaps are even scarier for buyers. Unlocking a specialized bay brings top-tier commercial sellers to your plaza!",
      realWorld: "Real-world heavy equipment auctions use certified heavy-duty inspectors to verify hydraulics, frames, and service logs before construction companies bid tens of thousands of dollars."
    }
  };
  var TUTORIAL_STEPS = [
    {
      stepNum: 1,
      title: "Step 1: Uncover Hidden Info",
      body: `Right now buyers fear hidden "lemons," so they only offer a low price. Click "Scan ($35)" on the Diagnostic Scanner to check this car's hidden engine and brakes!`,
      highlightId: "btn-scan",
      requireAction: true
    },
    {
      stepNum: 2,
      title: "Step 2: Check the Rest of the Story",
      body: 'Great scan! A shiny engine can still hide a bent frame or rolled-back odometer. Try the "History Report ($45)" to verify mileage and accidents.',
      highlightId: "btn-history",
      requireAction: true
    },
    {
      stepNum: 3,
      title: "Step 3: Watch the Price Meter",
      body: 'This sedan is a healthy "peach"! Look at the Live Price Meter: issuing your Verified Seal raises buyer willingness-to-pay and earns you a certification fee.',
      highlightId: "btn-certify",
      requireAction: false
    },
    {
      stepNum: 4,
      title: "Step 4: Stamp Your First Seal!",
      body: 'Click "CERTIFY & STAMP" to issue an Independent Mechanic Certificate. (If you ever find a hidden flaw on a future car, click "REJECT LEMON" instead!)',
      highlightId: "btn-certify",
      requireAction: true
    }
  ];

  // src/ui/OverlayUI.ts
  var EXPANSION_COST = 420;
  var EXPANSION_TRUST_REQ = 55;
  var OverlayUI = class {
    actions;
    conceptQueue = [];
    activeConcept = null;
    constructor(actions) {
      this.actions = actions;
      this.bindEvents();
      this.populateGlossary();
    }
    el(id) {
      return document.getElementById(id);
    }
    bindEvents() {
      this.el("btn-start-game").addEventListener("click", () => {
        this.actions.onStartGame();
      });
      this.el("btn-scan").addEventListener("click", () => this.actions.onInspectTool("scanner"));
      this.el("btn-testdrive").addEventListener("click", () => this.actions.onInspectTool("testdrive"));
      this.el("btn-history").addEventListener("click", () => this.actions.onInspectTool("history"));
      this.el("btn-toggle-warranty").addEventListener("click", () => this.actions.onToggleWarranty());
      this.el("btn-toggle-escrow").addEventListener("click", () => this.actions.onToggleEscrow());
      this.el("expansion-btn").addEventListener("click", () => this.actions.onUnlockExpansion());
      this.el("btn-certify").addEventListener("click", () => this.actions.onDecide("certify"));
      this.el("btn-reject").addEventListener("click", () => this.actions.onDecide("reject"));
      this.el("btn-next-vehicle").addEventListener("click", () => this.actions.onNextVehicle());
      this.el("btn-tut-next").addEventListener("click", () => this.actions.onTutorialNext());
      this.el("btn-tut-skip").addEventListener("click", () => this.actions.onTutorialSkip());
      this.el("btn-concept-ok").addEventListener("click", () => {
        this.actions.onUiClick();
        this.closeConceptModal();
      });
      this.el("btn-glossary").addEventListener("click", () => {
        this.actions.onUiClick();
        this.el("glossary-modal").classList.remove("hidden");
      });
      this.el("btn-glossary-close").addEventListener("click", () => {
        this.actions.onUiClick();
        this.el("glossary-modal").classList.add("hidden");
      });
      this.el("btn-mute").addEventListener("click", () => {
        const muted = this.actions.onToggleMute();
        this.el("btn-mute").textContent = muted ? "Sound: Off" : "Sound: On";
      });
      this.el("btn-restart-game").addEventListener("click", () => this.actions.onRestart());
      this.el("btn-continue-endless").addEventListener("click", () => this.actions.onContinueEndless());
    }
    populateGlossary() {
      const list = this.el("glossary-list");
      list.innerHTML = "";
      for (const c of Object.values(ECON_CONCEPTS)) {
        const div = document.createElement("div");
        div.className = "glossary-item";
        div.innerHTML = `<h4>${c.title}</h4><p>${c.definition}</p><p style="margin-top:4px;color:#145550;"><strong>Real life:</strong> ${c.realWorld}</p>`;
        list.appendChild(div);
      }
    }
    queueConceptPopup(conceptId) {
      const entry = ECON_CONCEPTS[conceptId];
      if (!entry) return;
      if (this.activeConcept?.id === entry.id || this.conceptQueue.some((c) => c.id === entry.id)) {
        return;
      }
      this.conceptQueue.push(entry);
      if (!this.activeConcept) {
        this.showNextConcept();
      }
    }
    showNextConcept() {
      const next = this.conceptQueue.shift() || null;
      this.activeConcept = next;
      const modal = this.el("concept-modal");
      if (!next) {
        modal.classList.add("hidden");
        return;
      }
      this.el("concept-tag").textContent = next.tag;
      this.el("concept-title").textContent = next.title;
      this.el("concept-def").textContent = next.definition;
      this.el("concept-real").textContent = next.realWorld;
      modal.classList.remove("hidden");
    }
    closeConceptModal() {
      this.activeConcept = null;
      this.showNextConcept();
    }
    setMuteLabel(muted) {
      this.el("btn-mute").textContent = muted ? "Sound: Off" : "Sound: On";
    }
    render(state, vehicle, outcome) {
      const onTitle = state.screen === "title";
      const onPlaying = state.screen === "playing";
      this.el("title-modal").classList.toggle("hidden", !onTitle);
      this.el("hud-bar").classList.toggle("hidden", onTitle);
      this.el("play-workspace").classList.toggle("hidden", onTitle);
      if (onTitle) {
        this.el("end-modal").classList.add("hidden");
        this.el("concept-modal").classList.add("hidden");
        return;
      }
      this.el("hud-day").textContent = String(state.day);
      this.el("hud-trust-val").textContent = `${Math.round(state.marketTrust)}%`;
      this.el("hud-trust-tier").textContent = getTrustTierLabel(state.marketTrust);
      this.el("hud-trust-fill").style.width = `${Math.max(2, Math.min(100, state.marketTrust))}%`;
      this.el("hud-funds").textContent = `$${Math.round(state.funds)}`;
      this.el("hud-rep").textContent = String(Math.round(state.reputation));
      this.el("bay-label").textContent = state.expansionUnlocked ? "Standard + Heavy Machinery Bays" : "Standard Inspection Bay";
      this.el("bay-queue-label").textContent = `Vehicle ${state.vehicleIndexInDay + 1} of ${state.vehiclesPerDay}`;
      this.renderTutorial(state);
      if (vehicle) {
        this.renderVehicleDesk(state, vehicle, outcome);
      }
      if (!onPlaying) {
        this.renderEndModal(state);
      } else {
        this.el("end-modal").classList.add("hidden");
      }
    }
    renderTutorial(state) {
      document.querySelectorAll(".pulse-highlight").forEach((el) => el.classList.remove("pulse-highlight"));
      const banner = this.el("tutorial-banner");
      if (state.tutorialStep < 0 || state.tutorialStep >= TUTORIAL_STEPS.length || state.screen !== "playing") {
        banner.classList.add("hidden");
        return;
      }
      const step = TUTORIAL_STEPS[state.tutorialStep];
      banner.classList.remove("hidden");
      this.el("tut-step-badge").textContent = `Tutorial ${step.stepNum} of ${TUTORIAL_STEPS.length}`;
      this.el("tut-title").textContent = step.title;
      this.el("tut-body").textContent = step.body;
      const nextBtn = this.el("btn-tut-next");
      nextBtn.classList.toggle("hidden", step.requireAction);
      if (step.highlightId) {
        const target = document.getElementById(step.highlightId);
        if (target) target.classList.add("pulse-highlight");
      }
    }
    renderVehicleDesk(state, vehicle, outcome) {
      this.el("veh-name").textContent = vehicle.name;
      this.el("veh-seller").textContent = `Seller: ${vehicle.sellerName} \u2022 ${vehicle.visibleTrait}`;
      const classBadge = this.el("veh-class");
      classBadge.textContent = vehicle.vehicleClass;
      classBadge.classList.toggle("heavy", vehicle.isHeavy);
      this.el("veh-quote").textContent = vehicle.sellerQuote;
      const metrics = computePriceMetrics(
        vehicle,
        state.marketTrust,
        state.warrantyUnlocked && state.warrantyActive,
        state.escrowUnlocked && state.escrowActive
      );
      this.el("hud-price-mult").textContent = `${metrics.buyerMultPct}%`;
      this.el("price-signal-bonus").textContent = metrics.signalBonusLabel;
      this.el("price-unverified").textContent = `$${metrics.unverifiedPrice.toLocaleString()}`;
      this.el("price-verified").textContent = `$${metrics.verifiedPrice.toLocaleString()}`;
      const maxScale = vehicle.trueValue * 1.38;
      const basePct = Math.min(100, Math.round(metrics.unverifiedPrice / maxScale * 100));
      const verPct = Math.min(100, Math.round(metrics.verifiedPrice / maxScale * 100));
      this.el("price-bar-base").style.width = `${basePct}%`;
      this.el("price-bar-verified").style.width = `${verPct}%`;
      const toolDefs = [
        {
          key: "scanner",
          cardId: "tool-card-scanner",
          btnId: "btn-scan",
          findId: "finding-scanner",
          verb: "Scan",
          hiddenText: "Hidden: Engine & Brakes condition unknown."
        },
        {
          key: "testdrive",
          cardId: "tool-card-testdrive",
          btnId: "btn-testdrive",
          findId: "finding-testdrive",
          verb: "Drive",
          hiddenText: "Hidden: Frame & Transmission unknown."
        },
        {
          key: "history",
          cardId: "tool-card-history",
          btnId: "btn-history",
          findId: "finding-history",
          verb: "Report",
          hiddenText: "Hidden: Mileage & Accident log unknown."
        }
      ];
      for (const td of toolDefs) {
        const card = this.el(td.cardId);
        const btn = this.el(td.btnId);
        const findEl = this.el(td.findId);
        const cost = getToolCost(td.key, vehicle.isHeavy);
        const isRev = vehicle.revealed[td.key];
        card.classList.remove("revealed-good", "revealed-warn", "revealed-bad");
        if (isRev) {
          const attr = vehicle.attributes[td.key];
          card.classList.add(`revealed-${attr.rating}`);
          btn.textContent = "Checked";
          btn.disabled = true;
          const tagText = attr.rating === "good" ? "PASS" : attr.rating === "warn" ? "MINOR" : "FLAW";
          findEl.innerHTML = `<span class="status-pill ${attr.rating}">${tagText}</span>${attr.summary}`;
        } else {
          btn.textContent = `${td.verb} ($${cost})`;
          btn.disabled = Boolean(outcome) || state.funds < cost;
          findEl.textContent = td.hiddenText;
        }
      }
      const warBtn = this.el("btn-toggle-warranty");
      const warState = this.el("warranty-state");
      warBtn.classList.toggle("locked", !state.warrantyUnlocked);
      warBtn.classList.toggle("active", state.warrantyUnlocked && state.warrantyActive);
      warBtn.disabled = !state.warrantyUnlocked || Boolean(outcome);
      warState.textContent = !state.warrantyUnlocked ? "Day 2" : state.warrantyActive ? "ON" : "OFF";
      const escBtn = this.el("btn-toggle-escrow");
      const escState = this.el("escrow-state");
      escBtn.classList.toggle("locked", !state.escrowUnlocked);
      escBtn.classList.toggle("active", state.escrowUnlocked && state.escrowActive);
      escBtn.disabled = !state.escrowUnlocked || Boolean(outcome);
      escState.textContent = !state.escrowUnlocked ? "Day 3" : state.escrowActive ? "ON" : "OFF";
      const expBtn = this.el("expansion-btn");
      if (state.expansionUnlocked) {
        expBtn.classList.add("hidden");
      } else if (state.day >= 2) {
        expBtn.classList.remove("hidden");
        const canBuy = state.funds >= EXPANSION_COST && state.marketTrust >= EXPANSION_TRUST_REQ && !outcome;
        expBtn.disabled = !canBuy;
        this.el("expansion-cost").textContent = state.marketTrust < EXPANSION_TRUST_REQ ? `Need ${EXPANSION_TRUST_REQ}% Trust` : `$${EXPANSION_COST}`;
      } else {
        expBtn.classList.add("hidden");
      }
      const actionsBar = this.el("desk-actions");
      const outcomeCard = this.el("outcome-card");
      if (outcome) {
        actionsBar.classList.add("hidden");
        outcomeCard.classList.remove("hidden");
        const hl = this.el("outcome-headline");
        hl.textContent = outcome.headline;
        hl.classList.toggle("good", outcome.isGood);
        hl.classList.toggle("bad", !outcome.isGood);
        this.el("outcome-text").textContent = outcome.body;
        const deltasWrap = this.el("outcome-deltas");
        deltasWrap.innerHTML = "";
        for (const d of outcome.deltas) {
          const span = document.createElement("span");
          span.className = `delta-chip ${d.positive ? "pos" : "neg"}`;
          span.textContent = d.label;
          deltasWrap.appendChild(span);
        }
      } else {
        actionsBar.classList.remove("hidden");
        outcomeCard.classList.add("hidden");
        this.el("certify-sub").textContent = `Verified Seal (+$${metrics.certFeeTotal})`;
        this.el("reject-sub").textContent = `Block Lemon (+$65 bounty)`;
      }
    }
    renderEndModal(state) {
      const modal = this.el("end-modal");
      modal.classList.remove("hidden");
      const isWin = state.screen === "victory";
      this.el("end-badge").textContent = isWin ? "Market Revived!" : "Market Collapsed";
      this.el("end-title").textContent = isWin ? "Gold Standard Plaza!" : "Lemons Took Over";
      this.el("end-desc").textContent = isWin ? "Amazing work! By eliminating asymmetric information with verified seals, warranties, and escrow, you brought honest sellers and confident buyers back to a thriving 100% trust market!" : state.funds < 0 ? "Your plaza ran out of funds from inspection costs and lemon refund penalties. Use targeted checks before certifying\u2014and only offer warranties when you are sure a car is a peach!" : "Market trust dropped to 0%! Because buyers feared hidden lemons, good-car sellers exited the market completely (Adverse Selection). Try again and catch those lemons early!";
      const stats = this.el("end-stats");
      stats.innerHTML = `
      <div class="stat-tile"><div class="stat-tile-num">${Math.round(state.marketTrust)}%</div><div class="stat-tile-lbl">Final Market Trust</div></div>
      <div class="stat-tile"><div class="stat-tile-num">$${Math.round(state.funds)}</div><div class="stat-tile-lbl">Plaza Funds</div></div>
      <div class="stat-tile"><div class="stat-tile-num">${state.peachesCertified}</div><div class="stat-tile-lbl">Peaches Certified</div></div>
      <div class="stat-tile"><div class="stat-tile-num">${state.lemonsBlocked}</div><div class="stat-tile-lbl">Lemons Blocked</div></div>
    `;
      this.el("btn-continue-endless").classList.toggle("hidden", !isWin);
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestTrust: 25,
    bestFunds: 320,
    totalPeachesCertified: 0,
    totalLemonsBlocked: 0,
    victories: 0
  };
  var EXPANSION_COST2 = 420;
  var EXPANSION_TRUST_REQ2 = 55;
  var AutoTrustApp = class {
    game;
    scene;
    audio = new GameAudio();
    ui;
    saveRecord = { ...DEFAULT_SAVE };
    seenConcepts = /* @__PURE__ */ new Set();
    state = this.createInitialState();
    currentVehicle = null;
    currentOutcome = null;
    paused = false;
    createInitialState() {
      return {
        screen: "title",
        day: 1,
        vehicleIndexInDay: 0,
        vehiclesPerDay: 3,
        marketTrust: 28,
        funds: 320,
        reputation: 50,
        score: 0,
        lives: 3,
        warrantyUnlocked: false,
        escrowUnlocked: false,
        expansionUnlocked: false,
        warrantyActive: false,
        escrowActive: false,
        peachesCertified: 0,
        lemonsBlocked: 0,
        lemonsCertifiedMistakes: 0,
        endlessMode: false,
        tutorialStep: 0,
        player: { x: 400, y: 360 }
      };
    }
    async boot() {
      void loadState("auto_trust_records", DEFAULT_SAVE).then((loaded) => {
        this.saveRecord = {
          ...DEFAULT_SAVE,
          ...loaded,
          bestTrust: Number.isFinite(loaded?.bestTrust) ? Number(loaded.bestTrust) : DEFAULT_SAVE.bestTrust,
          bestFunds: Number.isFinite(loaded?.bestFunds) ? Number(loaded.bestFunds) : DEFAULT_SAVE.bestFunds,
          totalPeachesCertified: Number.isFinite(loaded?.totalPeachesCertified) ? Number(loaded.totalPeachesCertified) : 0,
          totalLemonsBlocked: Number.isFinite(loaded?.totalLemonsBlocked) ? Number(loaded.totalLemonsBlocked) : 0,
          victories: Number.isFinite(loaded?.victories) ? Number(loaded.victories) : 0
        };
      });
      registerAutoSave(() => ({ auto_trust_records: this.saveRecord }), { intervalMs: 15e3 });
      this.ui = new OverlayUI({
        onStartGame: () => this.startNewGame(),
        onInspectTool: (tool) => this.inspectTool(tool),
        onToggleWarranty: () => this.toggleWarranty(),
        onToggleEscrow: () => this.toggleEscrow(),
        onUnlockExpansion: () => this.unlockExpansion(),
        onDecide: (decision) => this.decideVehicle(decision),
        onNextVehicle: () => this.nextVehicle(),
        onTutorialNext: () => this.advanceTutorialManual(),
        onTutorialSkip: () => this.skipTutorial(),
        onToggleMute: () => {
          const muted = this.audio.toggleMute();
          return muted;
        },
        onRestart: () => this.startNewGame(),
        onContinueEndless: () => this.continueEndless(),
        onUiClick: () => this.audio.playSfx("ui_click")
      });
      this.ui.setMuteLabel(this.audio.isMuted());
      this.scene = new PlazaScene();
      this.scene.setOnReady(() => {
        this.syncPlayerPos();
        this.renderAll();
      });
      this.game = new import_phaser2.default.Game({
        type: import_phaser2.default.AUTO,
        parent: "game-root",
        backgroundColor: "#2b1d13",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          width: window.innerWidth,
          height: window.innerHeight
        },
        render: {
          antialias: true,
          mipmapFilter: "LINEAR_MIPMAP_LINEAR"
        },
        scene: [this.scene]
      });
      this.game.canvas?.addEventListener("webglcontextlost", (ev) => {
        ev.preventDefault();
      });
      window.game = {
        state: this.state,
        sim: (seconds) => this.sim(seconds),
        pause: () => this.pause(),
        resume: () => this.resume(),
        startNewGame: () => this.startNewGame(),
        inspectTool: (tool) => this.inspectTool(tool),
        decideVehicle: (decision) => this.decideVehicle(decision),
        nextVehicle: () => this.nextVehicle()
      };
      this.renderAll();
    }
    syncPlayerPos() {
      if (this.scene) {
        const pos = this.scene.getVehiclePosition();
        this.state.player.x = pos.x;
        this.state.player.y = pos.y;
      }
    }
    triggerConceptOnce(conceptId) {
      if (this.seenConcepts.has(conceptId)) return;
      this.seenConcepts.add(conceptId);
      this.ui.queueConceptPopup(conceptId);
    }
    startNewGame() {
      void this.audio.initAndUnlock();
      this.audio.playSfx("ui_click");
      this.seenConcepts.clear();
      Object.assign(this.state, this.createInitialState());
      this.state.screen = "playing";
      this.currentOutcome = null;
      this.scene?.setExpansionUnlocked(false);
      this.spawnCurrentVehicle(false);
      this.triggerConceptOnce("asymmetric_info");
      this.renderAll();
    }
    spawnCurrentVehicle(instant) {
      this.currentVehicle = generateVehicle(
        this.state.day,
        this.state.vehicleIndexInDay,
        this.state.marketTrust,
        this.state.expansionUnlocked,
        this.state.escrowUnlocked
      );
      this.currentOutcome = null;
      this.scene?.showVehicle(this.currentVehicle.spriteKey, instant);
      if (!instant) {
        this.audio.playSfx("car_arrive", { volume: 0.65 });
      }
      this.syncPlayerPos();
    }
    inspectTool(tool) {
      if (this.state.screen !== "playing" || !this.currentVehicle || this.currentOutcome) {
        return false;
      }
      if (this.currentVehicle.revealed[tool]) return false;
      const cost = getToolCost(tool, this.currentVehicle.isHeavy);
      if (this.state.funds < cost) return false;
      this.state.funds -= cost;
      this.currentVehicle.revealed[tool] = true;
      const rating = this.currentVehicle.attributes[tool].rating;
      this.audio.playSfx("scan_beep");
      this.scene?.playInspectionEffect(tool, rating);
      if (this.state.tutorialStep === 0 && tool === "scanner") {
        this.state.tutorialStep = 1;
      } else if (this.state.tutorialStep === 1 && tool === "history") {
        this.state.tutorialStep = 2;
      }
      this.renderAll();
      return true;
    }
    toggleWarranty() {
      if (!this.state.warrantyUnlocked || this.currentOutcome) return;
      this.state.warrantyActive = !this.state.warrantyActive;
      this.audio.playSfx("ui_click");
      this.renderAll();
    }
    toggleEscrow() {
      if (!this.state.escrowUnlocked || this.currentOutcome) return;
      this.state.escrowActive = !this.state.escrowActive;
      this.audio.playSfx("ui_click");
      this.renderAll();
    }
    unlockExpansion() {
      if (this.state.expansionUnlocked || this.currentOutcome || this.state.funds < EXPANSION_COST2 || this.state.marketTrust < EXPANSION_TRUST_REQ2) {
        return;
      }
      this.state.funds -= EXPANSION_COST2;
      this.state.expansionUnlocked = true;
      this.state.marketTrust = Math.min(100, this.state.marketTrust + 6);
      this.state.score += 350;
      this.scene?.setExpansionUnlocked(true);
      this.audio.playSfx("unlock_fanfare");
      this.checkWinOrLoss();
      this.renderAll();
    }
    advanceTutorialManual() {
      if (this.state.tutorialStep === 2) {
        this.state.tutorialStep = 3;
        this.audio.playSfx("ui_click");
        this.renderAll();
      }
    }
    skipTutorial() {
      this.state.tutorialStep = -1;
      this.audio.playSfx("ui_click");
      this.renderAll();
    }
    decideVehicle(decision) {
      if (this.state.screen !== "playing" || !this.currentVehicle || this.currentOutcome) {
        return;
      }
      const v = this.currentVehicle;
      const warrantyOn = this.state.warrantyUnlocked && this.state.warrantyActive;
      const escrowOn = this.state.escrowUnlocked && this.state.escrowActive;
      const metrics = computePriceMetrics(v, this.state.marketTrust, warrantyOn, escrowOn);
      if (this.state.tutorialStep >= 0) {
        this.state.tutorialStep = -1;
      }
      this.audio.playSfx("stamp_thud");
      if (decision === "certify") {
        if (v.isLemon) {
          const refundPenalty = warrantyOn ? v.isHeavy ? 340 : 260 : v.isHeavy ? 210 : 150;
          const trustDrop = warrantyOn ? 16 : 12;
          const repDrop = 14;
          this.state.funds -= refundPenalty;
          this.state.marketTrust = Math.max(0, this.state.marketTrust - trustDrop);
          this.state.reputation = Math.max(0, this.state.reputation - repDrop);
          this.state.lemonsCertifiedMistakes += 1;
          this.state.lives = Math.max(0, this.state.lives - 1);
          this.scene?.playStampAnimation("verified", true);
          this.audio.playSfx("lemon_buzz");
          this.currentOutcome = {
            isGood: false,
            headline: "Buyer Backlash \u2014 Hidden Lemon!",
            body: warrantyOn ? `Oh no! ${v.name} had hidden flaws! Because you backed it with a Money-Back Warranty, you had to refund the angry buyer and lost market trust.` : `Ouch! ${v.name} broke down right after sale! Buyers feel tricked, lowering market trust and costing you a penalty.`,
            deltas: [
              { label: `-$${refundPenalty} Refund`, positive: false },
              { label: `-${trustDrop}% Trust`, positive: false },
              { label: `-${repDrop} Rep`, positive: false }
            ]
          };
        } else if (v.hasMoralHazardTrap && !escrowOn) {
          const penalty = 110;
          const trustDrop = 8;
          this.state.funds -= penalty;
          this.state.marketTrust = Math.max(0, this.state.marketTrust - trustDrop);
          this.state.reputation = Math.max(0, this.state.reputation - 8);
          this.scene?.playStampAnimation("verified", true);
          this.audio.playSfx("lemon_buzz");
          this.currentOutcome = {
            isGood: false,
            headline: "Moral Hazard! Post-Deal Swap",
            body: `The car passed inspection, but without Escrow Hold, ${v.sellerName} swapped out the new tires before delivery! Turn on Escrow Hold to prevent seller shortcuts.`,
            deltas: [
              { label: `-$${penalty} Dispute`, positive: false },
              { label: `-${trustDrop}% Trust`, positive: false }
            ]
          };
        } else {
          const trustGain = (v.isHeavy ? 12 : 9) + (warrantyOn ? 4 : 0) + (escrowOn ? 3 : 0);
          const repGain = v.isHeavy ? 10 : 7;
          this.state.funds += metrics.certFeeTotal;
          this.state.marketTrust = Math.min(100, this.state.marketTrust + trustGain);
          this.state.reputation = Math.min(100, this.state.reputation + repGain);
          this.state.peachesCertified += 1;
          this.state.score += metrics.certFeeTotal + trustGain * 15;
          this.scene?.playStampAnimation("verified", false);
          this.audio.playSfx("verify_chime");
          this.audio.playSfx("coin_clink", { volume: 0.55 });
          const escrowNote = v.hasMoralHazardTrap && escrowOn ? " Escrow Hold also prevented a sneaky post-deal part swap!" : "";
          this.currentOutcome = {
            isGood: true,
            headline: "Verified Seal Approved!",
            body: `${v.name} sold at the higher verified price ($${metrics.verifiedPrice.toLocaleString()})! Buyers trust your seal, bringing more good cars back to the plaza.${escrowNote}`,
            deltas: [
              { label: `+$${metrics.certFeeTotal} Fee`, positive: true },
              { label: `+${trustGain}% Trust`, positive: true },
              { label: `+${repGain} Rep`, positive: true }
            ]
          };
          this.triggerConceptOnce("quality_signaling");
        }
      } else {
        if (v.isLemon) {
          const bounty = v.isHeavy ? 90 : 65;
          const trustGain = 5;
          const repGain = 6;
          this.state.funds += bounty;
          this.state.marketTrust = Math.min(100, this.state.marketTrust + trustGain);
          this.state.reputation = Math.min(100, this.state.reputation + repGain);
          this.state.lemonsBlocked += 1;
          this.state.score += 120;
          this.scene?.playStampAnimation("rejected", false);
          this.audio.playSfx("verify_chime", { rate: 1.08 });
          this.currentOutcome = {
            isGood: true,
            headline: "Lemon Blocked \u2014 Buyers Protected!",
            body: `Sharp eyes! You stopped ${v.name} from fooling a buyer. The plaza's buyer-protection fund rewarded your honest inspection!`,
            deltas: [
              { label: `+$${bounty} Bounty`, positive: true },
              { label: `+${trustGain}% Trust`, positive: true },
              { label: `+${repGain} Rep`, positive: true }
            ]
          };
          this.triggerConceptOnce("adverse_selection");
        } else {
          const trustDrop = 4;
          const repDrop = 5;
          this.state.marketTrust = Math.max(0, this.state.marketTrust - trustDrop);
          this.state.reputation = Math.max(0, this.state.reputation - repDrop);
          this.scene?.playStampAnimation("rejected", true);
          this.audio.playSfx("lemon_buzz", { volume: 0.55 });
          this.currentOutcome = {
            isGood: false,
            headline: "Oops \u2014 That Was a Healthy Peach!",
            body: `${v.name} had no critical flaws! Turning away good cars discourages honest sellers from visiting your plaza.`,
            deltas: [
              { label: `-${trustDrop}% Trust`, positive: false },
              { label: `-${repDrop} Rep`, positive: false }
            ]
          };
        }
      }
      this.persistRecords();
      this.checkWinOrLoss();
      this.renderAll();
    }
    nextVehicle() {
      if (this.state.screen !== "playing" || !this.currentOutcome) return;
      this.audio.playSfx("ui_click");
      this.state.vehicleIndexInDay += 1;
      if (this.state.vehicleIndexInDay >= this.state.vehiclesPerDay) {
        this.state.day += 1;
        this.state.vehicleIndexInDay = 0;
        if (this.state.day >= 2 && !this.state.warrantyUnlocked) {
          this.state.warrantyUnlocked = true;
          this.state.warrantyActive = true;
          this.audio.playSfx("unlock_fanfare");
          this.triggerConceptOnce("warranty");
        }
        if (this.state.day >= 3 && !this.state.escrowUnlocked) {
          this.state.escrowUnlocked = true;
          this.state.escrowActive = true;
          this.audio.playSfx("unlock_fanfare");
          this.triggerConceptOnce("escrow_moral_hazard");
        }
      }
      if (!this.state.expansionUnlocked && this.state.day >= 2 && this.state.marketTrust >= EXPANSION_TRUST_REQ2) {
        this.triggerConceptOnce("expansion_bay");
      }
      this.spawnCurrentVehicle(false);
      this.renderAll();
    }
    checkWinOrLoss() {
      if (this.state.screen !== "playing") return;
      if (this.state.funds < 0 || this.state.marketTrust <= 0) {
        this.state.screen = "gameover";
        this.audio.playSfx("lemon_buzz");
        return;
      }
      if (!this.state.endlessMode && this.state.marketTrust >= 100) {
        this.state.screen = "victory";
        this.saveRecord.victories += 1;
        this.persistRecords();
        this.audio.playSfx("unlock_fanfare");
      }
    }
    continueEndless() {
      this.audio.playSfx("ui_click");
      this.state.endlessMode = true;
      this.state.screen = "playing";
      this.renderAll();
    }
    persistRecords() {
      this.saveRecord.bestTrust = Math.max(this.saveRecord.bestTrust, Math.round(this.state.marketTrust));
      this.saveRecord.bestFunds = Math.max(this.saveRecord.bestFunds, Math.round(this.state.funds));
      this.saveRecord.totalPeachesCertified = Math.max(
        this.saveRecord.totalPeachesCertified,
        this.state.peachesCertified
      );
      this.saveRecord.totalLemonsBlocked = Math.max(
        this.saveRecord.totalLemonsBlocked,
        this.state.lemonsBlocked
      );
      void saveState("auto_trust_records", this.saveRecord);
    }
    renderAll() {
      this.ui.render(this.state, this.currentVehicle, this.currentOutcome);
    }
    sim(seconds) {
      if (this.paused || !this.game) return;
      const stepMs = 16.666;
      const steps = Math.max(1, Math.round(seconds * 1e3 / stepMs));
      for (let i = 0; i < steps; i++) {
        this.scene?.update(performance.now(), stepMs);
      }
    }
    pause() {
      this.paused = true;
      this.scene?.scene.pause();
    }
    resume() {
      this.paused = false;
      this.scene?.scene.resume();
    }
  };
  var app = new AutoTrustApp();
  void app.boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTRwc3FsQy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2RhdGEvdmVoaWNsZXMudHMiLCAiLi4vc3JjL3NjZW5lcy9QbGF6YVNjZW5lLnRzIiwgIi4uL3NyYy9kYXRhL2NvbmNlcHRzLnRzIiwgIi4uL3NyYy91aS9PdmVybGF5VUkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IEdhbWVBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgY29tcHV0ZVByaWNlTWV0cmljcywgZ2VuZXJhdGVWZWhpY2xlLCBnZXRUb29sQ29zdCB9IGZyb20gJy4vZGF0YS92ZWhpY2xlcyc7XG5pbXBvcnQgeyBQbGF6YVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvUGxhemFTY2VuZSc7XG5pbXBvcnQgeyBHYW1lU3RhdGVTbmFwc2hvdCwgU2F2ZVJlY29yZCwgVG9vbEtleSwgVmVoaWNsZURhdGEgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IE91dGNvbWVEaXNwbGF5LCBPdmVybGF5VUkgfSBmcm9tICcuL3VpL092ZXJsYXlVSSc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZVJlY29yZCA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgYmVzdFRydXN0OiAyNSxcbiAgYmVzdEZ1bmRzOiAzMjAsXG4gIHRvdGFsUGVhY2hlc0NlcnRpZmllZDogMCxcbiAgdG90YWxMZW1vbnNCbG9ja2VkOiAwLFxuICB2aWN0b3JpZXM6IDAsXG59O1xuXG5jb25zdCBFWFBBTlNJT05fQ09TVCA9IDQyMDtcbmNvbnN0IEVYUEFOU0lPTl9UUlVTVF9SRVEgPSA1NTtcblxuY2xhc3MgQXV0b1RydXN0QXBwIHtcbiAgcHJpdmF0ZSBnYW1lITogUGhhc2VyLkdhbWU7XG4gIHByaXZhdGUgc2NlbmUhOiBQbGF6YVNjZW5lO1xuICBwcml2YXRlIGF1ZGlvID0gbmV3IEdhbWVBdWRpbygpO1xuICBwcml2YXRlIHVpITogT3ZlcmxheVVJO1xuICBwcml2YXRlIHNhdmVSZWNvcmQ6IFNhdmVSZWNvcmQgPSB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICBwcml2YXRlIHNlZW5Db25jZXB0cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuXG4gIHByaXZhdGUgc3RhdGU6IEdhbWVTdGF0ZVNuYXBzaG90ID0gdGhpcy5jcmVhdGVJbml0aWFsU3RhdGUoKTtcbiAgcHJpdmF0ZSBjdXJyZW50VmVoaWNsZTogVmVoaWNsZURhdGEgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBjdXJyZW50T3V0Y29tZTogT3V0Y29tZURpc3BsYXkgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcblxuICBwcml2YXRlIGNyZWF0ZUluaXRpYWxTdGF0ZSgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICAgIGRheTogMSxcbiAgICAgIHZlaGljbGVJbmRleEluRGF5OiAwLFxuICAgICAgdmVoaWNsZXNQZXJEYXk6IDMsXG4gICAgICBtYXJrZXRUcnVzdDogMjgsXG4gICAgICBmdW5kczogMzIwLFxuICAgICAgcmVwdXRhdGlvbjogNTAsXG4gICAgICBzY29yZTogMCxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgd2FycmFudHlVbmxvY2tlZDogZmFsc2UsXG4gICAgICBlc2Nyb3dVbmxvY2tlZDogZmFsc2UsXG4gICAgICBleHBhbnNpb25VbmxvY2tlZDogZmFsc2UsXG4gICAgICB3YXJyYW50eUFjdGl2ZTogZmFsc2UsXG4gICAgICBlc2Nyb3dBY3RpdmU6IGZhbHNlLFxuICAgICAgcGVhY2hlc0NlcnRpZmllZDogMCxcbiAgICAgIGxlbW9uc0Jsb2NrZWQ6IDAsXG4gICAgICBsZW1vbnNDZXJ0aWZpZWRNaXN0YWtlczogMCxcbiAgICAgIGVuZGxlc3NNb2RlOiBmYWxzZSxcbiAgICAgIHR1dG9yaWFsU3RlcDogMCxcbiAgICAgIHBsYXllcjogeyB4OiA0MDAsIHk6IDM2MCB9LFxuICAgIH07XG4gIH1cblxuICBhc3luYyBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIC8vIEh5ZHJhdGUgbGlmZXRpbWUgcmVjb3JkcyBpbiB0aGUgYmFja2dyb3VuZCBzbyBTdGFydCBidXR0b24gaXMgY2xpY2thYmxlIGltbWVkaWF0ZWx5XG4gICAgdm9pZCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlUmVjb3JkPj4oJ2F1dG9fdHJ1c3RfcmVjb3JkcycsIERFRkFVTFRfU0FWRSkudGhlbigobG9hZGVkKSA9PiB7XG4gICAgICB0aGlzLnNhdmVSZWNvcmQgPSB7XG4gICAgICAgIC4uLkRFRkFVTFRfU0FWRSxcbiAgICAgICAgLi4ubG9hZGVkLFxuICAgICAgICBiZXN0VHJ1c3Q6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQ/LmJlc3RUcnVzdCkgPyBOdW1iZXIobG9hZGVkLmJlc3RUcnVzdCkgOiBERUZBVUxUX1NBVkUuYmVzdFRydXN0LFxuICAgICAgICBiZXN0RnVuZHM6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQ/LmJlc3RGdW5kcykgPyBOdW1iZXIobG9hZGVkLmJlc3RGdW5kcykgOiBERUZBVUxUX1NBVkUuYmVzdEZ1bmRzLFxuICAgICAgICB0b3RhbFBlYWNoZXNDZXJ0aWZpZWQ6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQ/LnRvdGFsUGVhY2hlc0NlcnRpZmllZClcbiAgICAgICAgICA/IE51bWJlcihsb2FkZWQudG90YWxQZWFjaGVzQ2VydGlmaWVkKVxuICAgICAgICAgIDogMCxcbiAgICAgICAgdG90YWxMZW1vbnNCbG9ja2VkOiBOdW1iZXIuaXNGaW5pdGUobG9hZGVkPy50b3RhbExlbW9uc0Jsb2NrZWQpXG4gICAgICAgICAgPyBOdW1iZXIobG9hZGVkLnRvdGFsTGVtb25zQmxvY2tlZClcbiAgICAgICAgICA6IDAsXG4gICAgICAgIHZpY3RvcmllczogTnVtYmVyLmlzRmluaXRlKGxvYWRlZD8udmljdG9yaWVzKSA/IE51bWJlcihsb2FkZWQudmljdG9yaWVzKSA6IDAsXG4gICAgICB9O1xuICAgIH0pO1xuXG4gICAgcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoeyBhdXRvX3RydXN0X3JlY29yZHM6IHRoaXMuc2F2ZVJlY29yZCB9KSwgeyBpbnRlcnZhbE1zOiAxNTAwMCB9KTtcblxuICAgIHRoaXMudWkgPSBuZXcgT3ZlcmxheVVJKHtcbiAgICAgIG9uU3RhcnRHYW1lOiAoKSA9PiB0aGlzLnN0YXJ0TmV3R2FtZSgpLFxuICAgICAgb25JbnNwZWN0VG9vbDogKHRvb2wpID0+IHRoaXMuaW5zcGVjdFRvb2wodG9vbCksXG4gICAgICBvblRvZ2dsZVdhcnJhbnR5OiAoKSA9PiB0aGlzLnRvZ2dsZVdhcnJhbnR5KCksXG4gICAgICBvblRvZ2dsZUVzY3JvdzogKCkgPT4gdGhpcy50b2dnbGVFc2Nyb3coKSxcbiAgICAgIG9uVW5sb2NrRXhwYW5zaW9uOiAoKSA9PiB0aGlzLnVubG9ja0V4cGFuc2lvbigpLFxuICAgICAgb25EZWNpZGU6IChkZWNpc2lvbikgPT4gdGhpcy5kZWNpZGVWZWhpY2xlKGRlY2lzaW9uKSxcbiAgICAgIG9uTmV4dFZlaGljbGU6ICgpID0+IHRoaXMubmV4dFZlaGljbGUoKSxcbiAgICAgIG9uVHV0b3JpYWxOZXh0OiAoKSA9PiB0aGlzLmFkdmFuY2VUdXRvcmlhbE1hbnVhbCgpLFxuICAgICAgb25UdXRvcmlhbFNraXA6ICgpID0+IHRoaXMuc2tpcFR1dG9yaWFsKCksXG4gICAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgcmV0dXJuIG11dGVkO1xuICAgICAgfSxcbiAgICAgIG9uUmVzdGFydDogKCkgPT4gdGhpcy5zdGFydE5ld0dhbWUoKSxcbiAgICAgIG9uQ29udGludWVFbmRsZXNzOiAoKSA9PiB0aGlzLmNvbnRpbnVlRW5kbGVzcygpLFxuICAgICAgb25VaUNsaWNrOiAoKSA9PiB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyksXG4gICAgfSk7XG5cbiAgICB0aGlzLnVpLnNldE11dGVMYWJlbCh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSk7XG5cbiAgICB0aGlzLnNjZW5lID0gbmV3IFBsYXphU2NlbmUoKTtcbiAgICB0aGlzLnNjZW5lLnNldE9uUmVhZHkoKCkgPT4ge1xuICAgICAgdGhpcy5zeW5jUGxheWVyUG9zKCk7XG4gICAgICB0aGlzLnJlbmRlckFsbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5nYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgICAgcGFyZW50OiAnZ2FtZS1yb290JyxcbiAgICAgIGJhY2tncm91bmRDb2xvcjogJyMyYjFkMTMnLFxuICAgICAgc2NhbGU6IHtcbiAgICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICAgIH0sXG4gICAgICByZW5kZXI6IHtcbiAgICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICB9LFxuICAgICAgc2NlbmU6IFt0aGlzLnNjZW5lXSxcbiAgICB9KTtcblxuICAgIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICAgIHRoaXMuZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXYpID0+IHtcbiAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG5cbiAgICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGVcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB0aGlzLnN0YXRlLFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB0aGlzLnNpbShzZWNvbmRzKSxcbiAgICAgIHBhdXNlOiAoKSA9PiB0aGlzLnBhdXNlKCksXG4gICAgICByZXN1bWU6ICgpID0+IHRoaXMucmVzdW1lKCksXG4gICAgICBzdGFydE5ld0dhbWU6ICgpID0+IHRoaXMuc3RhcnROZXdHYW1lKCksXG4gICAgICBpbnNwZWN0VG9vbDogKHRvb2w6IFRvb2xLZXkpID0+IHRoaXMuaW5zcGVjdFRvb2wodG9vbCksXG4gICAgICBkZWNpZGVWZWhpY2xlOiAoZGVjaXNpb246ICdjZXJ0aWZ5JyB8ICdyZWplY3QnKSA9PiB0aGlzLmRlY2lkZVZlaGljbGUoZGVjaXNpb24pLFxuICAgICAgbmV4dFZlaGljbGU6ICgpID0+IHRoaXMubmV4dFZlaGljbGUoKSxcbiAgICB9O1xuXG4gICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1BsYXllclBvcygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY2VuZSkge1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5zY2VuZS5nZXRWZWhpY2xlUG9zaXRpb24oKTtcbiAgICAgIHRoaXMuc3RhdGUucGxheWVyLnggPSBwb3MueDtcbiAgICAgIHRoaXMuc3RhdGUucGxheWVyLnkgPSBwb3MueTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJDb25jZXB0T25jZShjb25jZXB0SWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNlZW5Db25jZXB0cy5oYXMoY29uY2VwdElkKSkgcmV0dXJuO1xuICAgIHRoaXMuc2VlbkNvbmNlcHRzLmFkZChjb25jZXB0SWQpO1xuICAgIHRoaXMudWkucXVldWVDb25jZXB0UG9wdXAoY29uY2VwdElkKTtcbiAgfVxuXG4gIHN0YXJ0TmV3R2FtZSgpOiB2b2lkIHtcbiAgICB2b2lkIHRoaXMuYXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcblxuICAgIHRoaXMuc2VlbkNvbmNlcHRzLmNsZWFyKCk7XG4gICAgT2JqZWN0LmFzc2lnbih0aGlzLnN0YXRlLCB0aGlzLmNyZWF0ZUluaXRpYWxTdGF0ZSgpKTtcbiAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmN1cnJlbnRPdXRjb21lID0gbnVsbDtcblxuICAgIHRoaXMuc2NlbmU/LnNldEV4cGFuc2lvblVubG9ja2VkKGZhbHNlKTtcbiAgICB0aGlzLnNwYXduQ3VycmVudFZlaGljbGUoZmFsc2UpO1xuXG4gICAgLy8gRXhwbGFpbiBBc3ltbWV0cmljIEluZm9ybWF0aW9uIHJpZ2h0IGFzIHRoZSBwbGF5ZXIgZW50ZXJzIERheSAxXG4gICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ2FzeW1tZXRyaWNfaW5mbycpO1xuICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduQ3VycmVudFZlaGljbGUoaW5zdGFudDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudFZlaGljbGUgPSBnZW5lcmF0ZVZlaGljbGUoXG4gICAgICB0aGlzLnN0YXRlLmRheSxcbiAgICAgIHRoaXMuc3RhdGUudmVoaWNsZUluZGV4SW5EYXksXG4gICAgICB0aGlzLnN0YXRlLm1hcmtldFRydXN0LFxuICAgICAgdGhpcy5zdGF0ZS5leHBhbnNpb25VbmxvY2tlZCxcbiAgICAgIHRoaXMuc3RhdGUuZXNjcm93VW5sb2NrZWRcbiAgICApO1xuICAgIHRoaXMuY3VycmVudE91dGNvbWUgPSBudWxsO1xuICAgIHRoaXMuc2NlbmU/LnNob3dWZWhpY2xlKHRoaXMuY3VycmVudFZlaGljbGUuc3ByaXRlS2V5LCBpbnN0YW50KTtcbiAgICBpZiAoIWluc3RhbnQpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2FyX2Fycml2ZScsIHsgdm9sdW1lOiAwLjY1IH0pO1xuICAgIH1cbiAgICB0aGlzLnN5bmNQbGF5ZXJQb3MoKTtcbiAgfVxuXG4gIGluc3BlY3RUb29sKHRvb2w6IFRvb2xLZXkpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhdGhpcy5jdXJyZW50VmVoaWNsZSB8fCB0aGlzLmN1cnJlbnRPdXRjb21lKSB7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIGlmICh0aGlzLmN1cnJlbnRWZWhpY2xlLnJldmVhbGVkW3Rvb2xdKSByZXR1cm4gZmFsc2U7XG5cbiAgICBjb25zdCBjb3N0ID0gZ2V0VG9vbENvc3QodG9vbCwgdGhpcy5jdXJyZW50VmVoaWNsZS5pc0hlYXZ5KTtcbiAgICBpZiAodGhpcy5zdGF0ZS5mdW5kcyA8IGNvc3QpIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMuc3RhdGUuZnVuZHMgLT0gY29zdDtcbiAgICB0aGlzLmN1cnJlbnRWZWhpY2xlLnJldmVhbGVkW3Rvb2xdID0gdHJ1ZTtcblxuICAgIGNvbnN0IHJhdGluZyA9IHRoaXMuY3VycmVudFZlaGljbGUuYXR0cmlidXRlc1t0b29sXS5yYXRpbmc7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzY2FuX2JlZXAnKTtcbiAgICB0aGlzLnNjZW5lPy5wbGF5SW5zcGVjdGlvbkVmZmVjdCh0b29sLCByYXRpbmcpO1xuXG4gICAgLy8gVHV0b3JpYWwgcHJvZ3Jlc3Npb24gaG9va3NcbiAgICBpZiAodGhpcy5zdGF0ZS50dXRvcmlhbFN0ZXAgPT09IDAgJiYgdG9vbCA9PT0gJ3NjYW5uZXInKSB7XG4gICAgICB0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA9IDE7XG4gICAgfSBlbHNlIGlmICh0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA9PT0gMSAmJiB0b29sID09PSAnaGlzdG9yeScpIHtcbiAgICAgIHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwID0gMjtcbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlckFsbCgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVXYXJyYW50eSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc3RhdGUud2FycmFudHlVbmxvY2tlZCB8fCB0aGlzLmN1cnJlbnRPdXRjb21lKSByZXR1cm47XG4gICAgdGhpcy5zdGF0ZS53YXJyYW50eUFjdGl2ZSA9ICF0aGlzLnN0YXRlLndhcnJhbnR5QWN0aXZlO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICB0aGlzLnJlbmRlckFsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVFc2Nyb3coKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnN0YXRlLmVzY3Jvd1VubG9ja2VkIHx8IHRoaXMuY3VycmVudE91dGNvbWUpIHJldHVybjtcbiAgICB0aGlzLnN0YXRlLmVzY3Jvd0FjdGl2ZSA9ICF0aGlzLnN0YXRlLmVzY3Jvd0FjdGl2ZTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgfVxuXG4gIHByaXZhdGUgdW5sb2NrRXhwYW5zaW9uKCk6IHZvaWQge1xuICAgIGlmIChcbiAgICAgIHRoaXMuc3RhdGUuZXhwYW5zaW9uVW5sb2NrZWQgfHxcbiAgICAgIHRoaXMuY3VycmVudE91dGNvbWUgfHxcbiAgICAgIHRoaXMuc3RhdGUuZnVuZHMgPCBFWFBBTlNJT05fQ09TVCB8fFxuICAgICAgdGhpcy5zdGF0ZS5tYXJrZXRUcnVzdCA8IEVYUEFOU0lPTl9UUlVTVF9SRVFcbiAgICApIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5zdGF0ZS5mdW5kcyAtPSBFWFBBTlNJT05fQ09TVDtcbiAgICB0aGlzLnN0YXRlLmV4cGFuc2lvblVubG9ja2VkID0gdHJ1ZTtcbiAgICB0aGlzLnN0YXRlLm1hcmtldFRydXN0ID0gTWF0aC5taW4oMTAwLCB0aGlzLnN0YXRlLm1hcmtldFRydXN0ICsgNik7XG4gICAgdGhpcy5zdGF0ZS5zY29yZSArPSAzNTA7XG4gICAgdGhpcy5zY2VuZT8uc2V0RXhwYW5zaW9uVW5sb2NrZWQodHJ1ZSk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1bmxvY2tfZmFuZmFyZScpO1xuICAgIHRoaXMuY2hlY2tXaW5Pckxvc3MoKTtcbiAgICB0aGlzLnJlbmRlckFsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlVHV0b3JpYWxNYW51YWwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwID09PSAyKSB7XG4gICAgICB0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA9IDM7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLnJlbmRlckFsbCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2tpcFR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwID0gLTE7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gIH1cblxuICBkZWNpZGVWZWhpY2xlKGRlY2lzaW9uOiAnY2VydGlmeScgfCAncmVqZWN0Jyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8ICF0aGlzLmN1cnJlbnRWZWhpY2xlIHx8IHRoaXMuY3VycmVudE91dGNvbWUpIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCB2ID0gdGhpcy5jdXJyZW50VmVoaWNsZTtcbiAgICBjb25zdCB3YXJyYW50eU9uID0gdGhpcy5zdGF0ZS53YXJyYW50eVVubG9ja2VkICYmIHRoaXMuc3RhdGUud2FycmFudHlBY3RpdmU7XG4gICAgY29uc3QgZXNjcm93T24gPSB0aGlzLnN0YXRlLmVzY3Jvd1VubG9ja2VkICYmIHRoaXMuc3RhdGUuZXNjcm93QWN0aXZlO1xuICAgIGNvbnN0IG1ldHJpY3MgPSBjb21wdXRlUHJpY2VNZXRyaWNzKHYsIHRoaXMuc3RhdGUubWFya2V0VHJ1c3QsIHdhcnJhbnR5T24sIGVzY3Jvd09uKTtcblxuICAgIC8vIENvbXBsZXRlIHR1dG9yaWFsIG9uIGZpcnN0IGRlY2lzaW9uXG4gICAgaWYgKHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwID49IDApIHtcbiAgICAgIHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwID0gLTE7XG4gICAgfVxuXG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzdGFtcF90aHVkJyk7XG5cbiAgICBpZiAoZGVjaXNpb24gPT09ICdjZXJ0aWZ5Jykge1xuICAgICAgaWYgKHYuaXNMZW1vbikge1xuICAgICAgICAvLyBDZXJ0aWZpZWQgYSBMZW1vbiEgQnV5ZXIgYmFja2xhc2ggKyBkaXJlY3QgcmVmdW5kIHBlbmFsdHlcbiAgICAgICAgY29uc3QgcmVmdW5kUGVuYWx0eSA9IHdhcnJhbnR5T25cbiAgICAgICAgICA/IHYuaXNIZWF2eVxuICAgICAgICAgICAgPyAzNDBcbiAgICAgICAgICAgIDogMjYwXG4gICAgICAgICAgOiB2LmlzSGVhdnlcbiAgICAgICAgICA/IDIxMFxuICAgICAgICAgIDogMTUwO1xuICAgICAgICBjb25zdCB0cnVzdERyb3AgPSB3YXJyYW50eU9uID8gMTYgOiAxMjtcbiAgICAgICAgY29uc3QgcmVwRHJvcCA9IDE0O1xuXG4gICAgICAgIHRoaXMuc3RhdGUuZnVuZHMgLT0gcmVmdW5kUGVuYWx0eTtcbiAgICAgICAgdGhpcy5zdGF0ZS5tYXJrZXRUcnVzdCA9IE1hdGgubWF4KDAsIHRoaXMuc3RhdGUubWFya2V0VHJ1c3QgLSB0cnVzdERyb3ApO1xuICAgICAgICB0aGlzLnN0YXRlLnJlcHV0YXRpb24gPSBNYXRoLm1heCgwLCB0aGlzLnN0YXRlLnJlcHV0YXRpb24gLSByZXBEcm9wKTtcbiAgICAgICAgdGhpcy5zdGF0ZS5sZW1vbnNDZXJ0aWZpZWRNaXN0YWtlcyArPSAxO1xuICAgICAgICB0aGlzLnN0YXRlLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5zdGF0ZS5saXZlcyAtIDEpO1xuXG4gICAgICAgIHRoaXMuc2NlbmU/LnBsYXlTdGFtcEFuaW1hdGlvbigndmVyaWZpZWQnLCB0cnVlKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdsZW1vbl9idXp6Jyk7XG5cbiAgICAgICAgdGhpcy5jdXJyZW50T3V0Y29tZSA9IHtcbiAgICAgICAgICBpc0dvb2Q6IGZhbHNlLFxuICAgICAgICAgIGhlYWRsaW5lOiAnQnV5ZXIgQmFja2xhc2ggXHUyMDE0IEhpZGRlbiBMZW1vbiEnLFxuICAgICAgICAgIGJvZHk6IHdhcnJhbnR5T25cbiAgICAgICAgICAgID8gYE9oIG5vISAke3YubmFtZX0gaGFkIGhpZGRlbiBmbGF3cyEgQmVjYXVzZSB5b3UgYmFja2VkIGl0IHdpdGggYSBNb25leS1CYWNrIFdhcnJhbnR5LCB5b3UgaGFkIHRvIHJlZnVuZCB0aGUgYW5ncnkgYnV5ZXIgYW5kIGxvc3QgbWFya2V0IHRydXN0LmBcbiAgICAgICAgICAgIDogYE91Y2ghICR7di5uYW1lfSBicm9rZSBkb3duIHJpZ2h0IGFmdGVyIHNhbGUhIEJ1eWVycyBmZWVsIHRyaWNrZWQsIGxvd2VyaW5nIG1hcmtldCB0cnVzdCBhbmQgY29zdGluZyB5b3UgYSBwZW5hbHR5LmAsXG4gICAgICAgICAgZGVsdGFzOiBbXG4gICAgICAgICAgICB7IGxhYmVsOiBgLSQke3JlZnVuZFBlbmFsdHl9IFJlZnVuZGAsIHBvc2l0aXZlOiBmYWxzZSB9LFxuICAgICAgICAgICAgeyBsYWJlbDogYC0ke3RydXN0RHJvcH0lIFRydXN0YCwgcG9zaXRpdmU6IGZhbHNlIH0sXG4gICAgICAgICAgICB7IGxhYmVsOiBgLSR7cmVwRHJvcH0gUmVwYCwgcG9zaXRpdmU6IGZhbHNlIH0sXG4gICAgICAgICAgXSxcbiAgICAgICAgfTtcbiAgICAgIH0gZWxzZSBpZiAodi5oYXNNb3JhbEhhemFyZFRyYXAgJiYgIWVzY3Jvd09uKSB7XG4gICAgICAgIC8vIFNlbGxlciBwdWxsZWQgYSBwb3N0LWluc3BlY3Rpb24gcGFydCBzd2FwIChNb3JhbCBIYXphcmQhKVxuICAgICAgICBjb25zdCBwZW5hbHR5ID0gMTEwO1xuICAgICAgICBjb25zdCB0cnVzdERyb3AgPSA4O1xuICAgICAgICB0aGlzLnN0YXRlLmZ1bmRzIC09IHBlbmFsdHk7XG4gICAgICAgIHRoaXMuc3RhdGUubWFya2V0VHJ1c3QgPSBNYXRoLm1heCgwLCB0aGlzLnN0YXRlLm1hcmtldFRydXN0IC0gdHJ1c3REcm9wKTtcbiAgICAgICAgdGhpcy5zdGF0ZS5yZXB1dGF0aW9uID0gTWF0aC5tYXgoMCwgdGhpcy5zdGF0ZS5yZXB1dGF0aW9uIC0gOCk7XG5cbiAgICAgICAgdGhpcy5zY2VuZT8ucGxheVN0YW1wQW5pbWF0aW9uKCd2ZXJpZmllZCcsIHRydWUpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2xlbW9uX2J1enonKTtcblxuICAgICAgICB0aGlzLmN1cnJlbnRPdXRjb21lID0ge1xuICAgICAgICAgIGlzR29vZDogZmFsc2UsXG4gICAgICAgICAgaGVhZGxpbmU6ICdNb3JhbCBIYXphcmQhIFBvc3QtRGVhbCBTd2FwJyxcbiAgICAgICAgICBib2R5OiBgVGhlIGNhciBwYXNzZWQgaW5zcGVjdGlvbiwgYnV0IHdpdGhvdXQgRXNjcm93IEhvbGQsICR7di5zZWxsZXJOYW1lfSBzd2FwcGVkIG91dCB0aGUgbmV3IHRpcmVzIGJlZm9yZSBkZWxpdmVyeSEgVHVybiBvbiBFc2Nyb3cgSG9sZCB0byBwcmV2ZW50IHNlbGxlciBzaG9ydGN1dHMuYCxcbiAgICAgICAgICBkZWx0YXM6IFtcbiAgICAgICAgICAgIHsgbGFiZWw6IGAtJCR7cGVuYWx0eX0gRGlzcHV0ZWAsIHBvc2l0aXZlOiBmYWxzZSB9LFxuICAgICAgICAgICAgeyBsYWJlbDogYC0ke3RydXN0RHJvcH0lIFRydXN0YCwgcG9zaXRpdmU6IGZhbHNlIH0sXG4gICAgICAgICAgXSxcbiAgICAgICAgfTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIENlcnRpZmllZCBhIGdlbnVpbmUgUGVhY2ghXG4gICAgICAgIGNvbnN0IHRydXN0R2FpbiA9ICh2LmlzSGVhdnkgPyAxMiA6IDkpICsgKHdhcnJhbnR5T24gPyA0IDogMCkgKyAoZXNjcm93T24gPyAzIDogMCk7XG4gICAgICAgIGNvbnN0IHJlcEdhaW4gPSB2LmlzSGVhdnkgPyAxMCA6IDc7XG5cbiAgICAgICAgdGhpcy5zdGF0ZS5mdW5kcyArPSBtZXRyaWNzLmNlcnRGZWVUb3RhbDtcbiAgICAgICAgdGhpcy5zdGF0ZS5tYXJrZXRUcnVzdCA9IE1hdGgubWluKDEwMCwgdGhpcy5zdGF0ZS5tYXJrZXRUcnVzdCArIHRydXN0R2Fpbik7XG4gICAgICAgIHRoaXMuc3RhdGUucmVwdXRhdGlvbiA9IE1hdGgubWluKDEwMCwgdGhpcy5zdGF0ZS5yZXB1dGF0aW9uICsgcmVwR2Fpbik7XG4gICAgICAgIHRoaXMuc3RhdGUucGVhY2hlc0NlcnRpZmllZCArPSAxO1xuICAgICAgICB0aGlzLnN0YXRlLnNjb3JlICs9IG1ldHJpY3MuY2VydEZlZVRvdGFsICsgdHJ1c3RHYWluICogMTU7XG5cbiAgICAgICAgdGhpcy5zY2VuZT8ucGxheVN0YW1wQW5pbWF0aW9uKCd2ZXJpZmllZCcsIGZhbHNlKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd2ZXJpZnlfY2hpbWUnKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjb2luX2NsaW5rJywgeyB2b2x1bWU6IDAuNTUgfSk7XG5cbiAgICAgICAgY29uc3QgZXNjcm93Tm90ZSA9XG4gICAgICAgICAgdi5oYXNNb3JhbEhhemFyZFRyYXAgJiYgZXNjcm93T25cbiAgICAgICAgICAgID8gJyBFc2Nyb3cgSG9sZCBhbHNvIHByZXZlbnRlZCBhIHNuZWFreSBwb3N0LWRlYWwgcGFydCBzd2FwISdcbiAgICAgICAgICAgIDogJyc7XG5cbiAgICAgICAgdGhpcy5jdXJyZW50T3V0Y29tZSA9IHtcbiAgICAgICAgICBpc0dvb2Q6IHRydWUsXG4gICAgICAgICAgaGVhZGxpbmU6ICdWZXJpZmllZCBTZWFsIEFwcHJvdmVkIScsXG4gICAgICAgICAgYm9keTogYCR7di5uYW1lfSBzb2xkIGF0IHRoZSBoaWdoZXIgdmVyaWZpZWQgcHJpY2UgKCQke21ldHJpY3MudmVyaWZpZWRQcmljZS50b0xvY2FsZVN0cmluZygpfSkhIEJ1eWVycyB0cnVzdCB5b3VyIHNlYWwsIGJyaW5naW5nIG1vcmUgZ29vZCBjYXJzIGJhY2sgdG8gdGhlIHBsYXphLiR7ZXNjcm93Tm90ZX1gLFxuICAgICAgICAgIGRlbHRhczogW1xuICAgICAgICAgICAgeyBsYWJlbDogYCskJHttZXRyaWNzLmNlcnRGZWVUb3RhbH0gRmVlYCwgcG9zaXRpdmU6IHRydWUgfSxcbiAgICAgICAgICAgIHsgbGFiZWw6IGArJHt0cnVzdEdhaW59JSBUcnVzdGAsIHBvc2l0aXZlOiB0cnVlIH0sXG4gICAgICAgICAgICB7IGxhYmVsOiBgKyR7cmVwR2Fpbn0gUmVwYCwgcG9zaXRpdmU6IHRydWUgfSxcbiAgICAgICAgICBdLFxuICAgICAgICB9O1xuXG4gICAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCdxdWFsaXR5X3NpZ25hbGluZycpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBEZWNpc2lvbjogUkVKRUNUIExFTU9OXG4gICAgICBpZiAodi5pc0xlbW9uKSB7XG4gICAgICAgIGNvbnN0IGJvdW50eSA9IHYuaXNIZWF2eSA/IDkwIDogNjU7XG4gICAgICAgIGNvbnN0IHRydXN0R2FpbiA9IDU7XG4gICAgICAgIGNvbnN0IHJlcEdhaW4gPSA2O1xuXG4gICAgICAgIHRoaXMuc3RhdGUuZnVuZHMgKz0gYm91bnR5O1xuICAgICAgICB0aGlzLnN0YXRlLm1hcmtldFRydXN0ID0gTWF0aC5taW4oMTAwLCB0aGlzLnN0YXRlLm1hcmtldFRydXN0ICsgdHJ1c3RHYWluKTtcbiAgICAgICAgdGhpcy5zdGF0ZS5yZXB1dGF0aW9uID0gTWF0aC5taW4oMTAwLCB0aGlzLnN0YXRlLnJlcHV0YXRpb24gKyByZXBHYWluKTtcbiAgICAgICAgdGhpcy5zdGF0ZS5sZW1vbnNCbG9ja2VkICs9IDE7XG4gICAgICAgIHRoaXMuc3RhdGUuc2NvcmUgKz0gMTIwO1xuXG4gICAgICAgIHRoaXMuc2NlbmU/LnBsYXlTdGFtcEFuaW1hdGlvbigncmVqZWN0ZWQnLCBmYWxzZSk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndmVyaWZ5X2NoaW1lJywgeyByYXRlOiAxLjA4IH0pO1xuXG4gICAgICAgIHRoaXMuY3VycmVudE91dGNvbWUgPSB7XG4gICAgICAgICAgaXNHb29kOiB0cnVlLFxuICAgICAgICAgIGhlYWRsaW5lOiAnTGVtb24gQmxvY2tlZCBcdTIwMTQgQnV5ZXJzIFByb3RlY3RlZCEnLFxuICAgICAgICAgIGJvZHk6IGBTaGFycCBleWVzISBZb3Ugc3RvcHBlZCAke3YubmFtZX0gZnJvbSBmb29saW5nIGEgYnV5ZXIuIFRoZSBwbGF6YSdzIGJ1eWVyLXByb3RlY3Rpb24gZnVuZCByZXdhcmRlZCB5b3VyIGhvbmVzdCBpbnNwZWN0aW9uIWAsXG4gICAgICAgICAgZGVsdGFzOiBbXG4gICAgICAgICAgICB7IGxhYmVsOiBgKyQke2JvdW50eX0gQm91bnR5YCwgcG9zaXRpdmU6IHRydWUgfSxcbiAgICAgICAgICAgIHsgbGFiZWw6IGArJHt0cnVzdEdhaW59JSBUcnVzdGAsIHBvc2l0aXZlOiB0cnVlIH0sXG4gICAgICAgICAgICB7IGxhYmVsOiBgKyR7cmVwR2Fpbn0gUmVwYCwgcG9zaXRpdmU6IHRydWUgfSxcbiAgICAgICAgICBdLFxuICAgICAgICB9O1xuXG4gICAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCdhZHZlcnNlX3NlbGVjdGlvbicpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gTWlzdGFrZW5seSByZWplY3RlZCBhIGhlYWx0aHkgUGVhY2hcbiAgICAgICAgY29uc3QgdHJ1c3REcm9wID0gNDtcbiAgICAgICAgY29uc3QgcmVwRHJvcCA9IDU7XG4gICAgICAgIHRoaXMuc3RhdGUubWFya2V0VHJ1c3QgPSBNYXRoLm1heCgwLCB0aGlzLnN0YXRlLm1hcmtldFRydXN0IC0gdHJ1c3REcm9wKTtcbiAgICAgICAgdGhpcy5zdGF0ZS5yZXB1dGF0aW9uID0gTWF0aC5tYXgoMCwgdGhpcy5zdGF0ZS5yZXB1dGF0aW9uIC0gcmVwRHJvcCk7XG5cbiAgICAgICAgdGhpcy5zY2VuZT8ucGxheVN0YW1wQW5pbWF0aW9uKCdyZWplY3RlZCcsIHRydWUpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2xlbW9uX2J1enonLCB7IHZvbHVtZTogMC41NSB9KTtcblxuICAgICAgICB0aGlzLmN1cnJlbnRPdXRjb21lID0ge1xuICAgICAgICAgIGlzR29vZDogZmFsc2UsXG4gICAgICAgICAgaGVhZGxpbmU6ICdPb3BzIFx1MjAxNCBUaGF0IFdhcyBhIEhlYWx0aHkgUGVhY2ghJyxcbiAgICAgICAgICBib2R5OiBgJHt2Lm5hbWV9IGhhZCBubyBjcml0aWNhbCBmbGF3cyEgVHVybmluZyBhd2F5IGdvb2QgY2FycyBkaXNjb3VyYWdlcyBob25lc3Qgc2VsbGVycyBmcm9tIHZpc2l0aW5nIHlvdXIgcGxhemEuYCxcbiAgICAgICAgICBkZWx0YXM6IFtcbiAgICAgICAgICAgIHsgbGFiZWw6IGAtJHt0cnVzdERyb3B9JSBUcnVzdGAsIHBvc2l0aXZlOiBmYWxzZSB9LFxuICAgICAgICAgICAgeyBsYWJlbDogYC0ke3JlcERyb3B9IFJlcGAsIHBvc2l0aXZlOiBmYWxzZSB9LFxuICAgICAgICAgIF0sXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5wZXJzaXN0UmVjb3JkcygpO1xuICAgIHRoaXMuY2hlY2tXaW5Pckxvc3MoKTtcbiAgICB0aGlzLnJlbmRlckFsbCgpO1xuICB9XG5cbiAgbmV4dFZlaGljbGUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycgfHwgIXRoaXMuY3VycmVudE91dGNvbWUpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG5cbiAgICB0aGlzLnN0YXRlLnZlaGljbGVJbmRleEluRGF5ICs9IDE7XG4gICAgaWYgKHRoaXMuc3RhdGUudmVoaWNsZUluZGV4SW5EYXkgPj0gdGhpcy5zdGF0ZS52ZWhpY2xlc1BlckRheSkge1xuICAgICAgdGhpcy5zdGF0ZS5kYXkgKz0gMTtcbiAgICAgIHRoaXMuc3RhdGUudmVoaWNsZUluZGV4SW5EYXkgPSAwO1xuXG4gICAgICAvLyBVbmxvY2sgTW9uZXktQmFjayBXYXJyYW50eSBvbiBEYXkgMlxuICAgICAgaWYgKHRoaXMuc3RhdGUuZGF5ID49IDIgJiYgIXRoaXMuc3RhdGUud2FycmFudHlVbmxvY2tlZCkge1xuICAgICAgICB0aGlzLnN0YXRlLndhcnJhbnR5VW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLnN0YXRlLndhcnJhbnR5QWN0aXZlID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1bmxvY2tfZmFuZmFyZScpO1xuICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgnd2FycmFudHknKTtcbiAgICAgIH1cblxuICAgICAgLy8gVW5sb2NrIEVzY3JvdyBQcm90ZWN0aW9uIG9uIERheSAzXG4gICAgICBpZiAodGhpcy5zdGF0ZS5kYXkgPj0gMyAmJiAhdGhpcy5zdGF0ZS5lc2Nyb3dVbmxvY2tlZCkge1xuICAgICAgICB0aGlzLnN0YXRlLmVzY3Jvd1VubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5zdGF0ZS5lc2Nyb3dBY3RpdmUgPSB0cnVlO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VubG9ja19mYW5mYXJlJyk7XG4gICAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCdlc2Nyb3dfbW9yYWxfaGF6YXJkJyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gTm90aWZ5IGFib3V0IEhlYXZ5IE1hY2hpbmVyeSBFeHBhbnNpb24gQmF5IHdoZW4gcGxheWVyIGNyb3NzZXMgNTUlIHRydXN0XG4gICAgaWYgKFxuICAgICAgIXRoaXMuc3RhdGUuZXhwYW5zaW9uVW5sb2NrZWQgJiZcbiAgICAgIHRoaXMuc3RhdGUuZGF5ID49IDIgJiZcbiAgICAgIHRoaXMuc3RhdGUubWFya2V0VHJ1c3QgPj0gRVhQQU5TSU9OX1RSVVNUX1JFUVxuICAgICkge1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ2V4cGFuc2lvbl9iYXknKTtcbiAgICB9XG5cbiAgICB0aGlzLnNwYXduQ3VycmVudFZlaGljbGUoZmFsc2UpO1xuICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrV2luT3JMb3NzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5zdGF0ZS5mdW5kcyA8IDAgfHwgdGhpcy5zdGF0ZS5tYXJrZXRUcnVzdCA8PSAwKSB7XG4gICAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2xlbW9uX2J1enonKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMuc3RhdGUuZW5kbGVzc01vZGUgJiYgdGhpcy5zdGF0ZS5tYXJrZXRUcnVzdCA+PSAxMDApIHtcbiAgICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgICAgdGhpcy5zYXZlUmVjb3JkLnZpY3RvcmllcyArPSAxO1xuICAgICAgdGhpcy5wZXJzaXN0UmVjb3JkcygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1bmxvY2tfZmFuZmFyZScpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY29udGludWVFbmRsZXNzKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICB0aGlzLnN0YXRlLmVuZGxlc3NNb2RlID0gdHJ1ZTtcbiAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnJlbmRlckFsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBwZXJzaXN0UmVjb3JkcygpOiB2b2lkIHtcbiAgICB0aGlzLnNhdmVSZWNvcmQuYmVzdFRydXN0ID0gTWF0aC5tYXgodGhpcy5zYXZlUmVjb3JkLmJlc3RUcnVzdCwgTWF0aC5yb3VuZCh0aGlzLnN0YXRlLm1hcmtldFRydXN0KSk7XG4gICAgdGhpcy5zYXZlUmVjb3JkLmJlc3RGdW5kcyA9IE1hdGgubWF4KHRoaXMuc2F2ZVJlY29yZC5iZXN0RnVuZHMsIE1hdGgucm91bmQodGhpcy5zdGF0ZS5mdW5kcykpO1xuICAgIHRoaXMuc2F2ZVJlY29yZC50b3RhbFBlYWNoZXNDZXJ0aWZpZWQgPSBNYXRoLm1heChcbiAgICAgIHRoaXMuc2F2ZVJlY29yZC50b3RhbFBlYWNoZXNDZXJ0aWZpZWQsXG4gICAgICB0aGlzLnN0YXRlLnBlYWNoZXNDZXJ0aWZpZWRcbiAgICApO1xuICAgIHRoaXMuc2F2ZVJlY29yZC50b3RhbExlbW9uc0Jsb2NrZWQgPSBNYXRoLm1heChcbiAgICAgIHRoaXMuc2F2ZVJlY29yZC50b3RhbExlbW9uc0Jsb2NrZWQsXG4gICAgICB0aGlzLnN0YXRlLmxlbW9uc0Jsb2NrZWRcbiAgICApO1xuICAgIHZvaWQgc2F2ZVN0YXRlKCdhdXRvX3RydXN0X3JlY29yZHMnLCB0aGlzLnNhdmVSZWNvcmQpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJBbGwoKTogdm9pZCB7XG4gICAgdGhpcy51aS5yZW5kZXIodGhpcy5zdGF0ZSwgdGhpcy5jdXJyZW50VmVoaWNsZSwgdGhpcy5jdXJyZW50T3V0Y29tZSk7XG4gIH1cblxuICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkIHx8ICF0aGlzLmdhbWUpIHJldHVybjtcbiAgICBjb25zdCBzdGVwTXMgPSAxNi42NjY7XG4gICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKChzZWNvbmRzICogMTAwMCkgLyBzdGVwTXMpKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgIHRoaXMuc2NlbmU/LnVwZGF0ZShwZXJmb3JtYW5jZS5ub3coKSwgc3RlcE1zKTtcbiAgICB9XG4gIH1cblxuICBwYXVzZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgdGhpcy5zY2VuZT8uc2NlbmUucGF1c2UoKTtcbiAgfVxuXG4gIHJlc3VtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2NlbmU/LnNjZW5lLnJlc3VtZSgpO1xuICB9XG59XG5cbmNvbnN0IGFwcCA9IG5ldyBBdXRvVHJ1c3RBcHAoKTtcbnZvaWQgYXBwLmJvb3QoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8gfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnc3RhbXBfdGh1ZCdcbiAgfCAndmVyaWZ5X2NoaW1lJ1xuICB8ICdsZW1vbl9idXp6J1xuICB8ICdzY2FuX2JlZXAnXG4gIHwgJ2NvaW5fY2xpbmsnXG4gIHwgJ3VpX2NsaWNrJ1xuICB8ICdjYXJfYXJyaXZlJ1xuICB8ICd1bmxvY2tfZmFuZmFyZSc7XG5cbmNvbnN0IEFVRElPX1RSQUNLUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgcGxhemFfYmdtOiAnYXNzZXRzL2F1ZGlvL3BsYXphX2JnbS5tcDMnLFxuICBzdGFtcF90aHVkOiAnYXNzZXRzL2F1ZGlvL3N0YW1wX3RodWQud2F2JyxcbiAgdmVyaWZ5X2NoaW1lOiAnYXNzZXRzL2F1ZGlvL3ZlcmlmeV9jaGltZS53YXYnLFxuICBsZW1vbl9idXp6OiAnYXNzZXRzL2F1ZGlvL2xlbW9uX2J1enoud2F2JyxcbiAgc2Nhbl9iZWVwOiAnYXNzZXRzL2F1ZGlvL3NjYW5fYmVlcC53YXYnLFxuICBjb2luX2NsaW5rOiAnYXNzZXRzL2F1ZGlvL2NvaW5fY2xpbmsud2F2JyxcbiAgdWlfY2xpY2s6ICdhc3NldHMvYXVkaW8vdWlfY2xpY2sud2F2JyxcbiAgY2FyX2Fycml2ZTogJ2Fzc2V0cy9hdWRpby9jYXJfYXJyaXZlLndhdicsXG4gIHVubG9ja19mYW5mYXJlOiAnYXNzZXRzL2F1ZGlvL3VubG9ja19mYW5mYXJlLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgR2FtZUF1ZGlvIHtcbiAgcHJpdmF0ZSBtZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgIHNmeFZvbHVtZTogMC43MixcbiAgICBtdXRlU3RvcmFnZUtleTogJ2F1dG9fdHJ1c3RfaW5zcGVjdG9yX211dGVkJyxcbiAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICB9KTtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgYXN5bmMgaW5pdEFuZFVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSB7XG4gICAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgICBhd2FpdCB0aGlzLm1nci5sb2FkKEFVRElPX1RSQUNLUyk7XG4gICAgfVxuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tZ3IucGxheUJnbSgncGxhemFfYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXlTZngoa2V5OiBTZnhLZXksIG9wdHM/OiB7IHZvbHVtZT86IG51bWJlcjsgcmF0ZT86IG51bWJlcjsgaml0dGVyPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5tZ3IucGxheVNmeChrZXksIG9wdHMpO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IuZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgVG9vbEtleSwgVmVoaWNsZUF0dHJpYnV0ZSwgVmVoaWNsZURhdGEsIFZlaGljbGVTcHJpdGVLZXkgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBWZWhpY2xlVGVtcGxhdGUge1xuICBuYW1lOiBzdHJpbmc7XG4gIHNwcml0ZUtleTogVmVoaWNsZVNwcml0ZUtleTtcbiAgdmVoaWNsZUNsYXNzOiAnQ29tcGFjdCcgfCAnQ2xhc3NpYycgfCAnU3BvcnQnIHwgJ0hlYXZ5IENvbW1lcmNpYWwnO1xuICBpc0hlYXZ5OiBib29sZWFuO1xuICBiYXNlVmFsdWU6IG51bWJlcjtcbiAgYmFzZUNlcnRGZWU6IG51bWJlcjtcbiAgdmlzaWJsZVRyYWl0czogc3RyaW5nW107XG59XG5cbmNvbnN0IFRFTVBMQVRFUzogVmVoaWNsZVRlbXBsYXRlW10gPSBbXG4gIHtcbiAgICBuYW1lOiAnMTk2NCBIYXJib3IgU2VkYW4nLFxuICAgIHNwcml0ZUtleTogJ2Nhcl9zZWRhbicsXG4gICAgdmVoaWNsZUNsYXNzOiAnQ2xhc3NpYycsXG4gICAgaXNIZWF2eTogZmFsc2UsXG4gICAgYmFzZVZhbHVlOiA2ODAwLFxuICAgIGJhc2VDZXJ0RmVlOiAxMzUsXG4gICAgdmlzaWJsZVRyYWl0czogWydGcmVzaGx5IHdheGVkIHRlYWwgcGFpbnQnLCAnQ2xlYW4gY2hyb21lIGJ1bXBlcnMnLCAnU3BvdGxlc3MgY3JlYW0gcm9vZiddLFxuICB9LFxuICB7XG4gICAgbmFtZTogJzE5NjggU3VuY3Jlc3QgQ291cGUnLFxuICAgIHNwcml0ZUtleTogJ2Nhcl9jb3VwZScsXG4gICAgdmVoaWNsZUNsYXNzOiAnU3BvcnQnLFxuICAgIGlzSGVhdnk6IGZhbHNlLFxuICAgIGJhc2VWYWx1ZTogOTQwMCxcbiAgICBiYXNlQ2VydEZlZTogMTY1LFxuICAgIHZpc2libGVUcmFpdHM6IFsnQm9sZCByYWNpbmcgc3RyaXBlJywgJ1BvbGlzaGVkIGFsbG95IHRyaW0nLCAnVGludGVkIGNsYXNzaWMgZ2xhc3MnXSxcbiAgfSxcbiAge1xuICAgIG5hbWU6ICcxOTczIE1lYWRvdyBXYWdvbicsXG4gICAgc3ByaXRlS2V5OiAnY2FyX2hhdGNoYmFjaycsXG4gICAgdmVoaWNsZUNsYXNzOiAnQ29tcGFjdCcsXG4gICAgaXNIZWF2eTogZmFsc2UsXG4gICAgYmFzZVZhbHVlOiA1OTAwLFxuICAgIGJhc2VDZXJ0RmVlOiAxMjUsXG4gICAgdmlzaWJsZVRyYWl0czogWydSb29mIGx1Z2dhZ2UgcmFjaycsICdSZXRybyB3b29kZ3JhaW4gcGFuZWxzJywgJ1Jvb215IGZhbWlseSB0cnVuayddLFxuICB9LFxuICB7XG4gICAgbmFtZTogJzE5NjkgSXJvbndvcmtzIEZsYXRiZWQnLFxuICAgIHNwcml0ZUtleTogJ2Nhcl90cnVjaycsXG4gICAgdmVoaWNsZUNsYXNzOiAnSGVhdnkgQ29tbWVyY2lhbCcsXG4gICAgaXNIZWF2eTogdHJ1ZSxcbiAgICBiYXNlVmFsdWU6IDE2NTAwLFxuICAgIGJhc2VDZXJ0RmVlOiAyNDUsXG4gICAgdmlzaWJsZVRyYWl0czogWydPYWsgcGxhbmsgY2FyZ28gYmVkJywgJ0R1YWwgcmVhciB3b3JrIHRpcmVzJywgJ0FtYmVyIHJvb2Ygc2FmZXR5IGJlYWNvbiddLFxuICB9LFxuXTtcblxuY29uc3QgU0VMTEVSUyA9IFtcbiAgJ0NsYXJhIE0uJywgJ0FydGh1ciBCLicsICdOYWRpYSBLLicsICdTYW1pciBQLicsICdIZWN0b3IgUi4nLFxuICAnRXZlbHluIFQuJywgJ01hcmN1cyBELicsICdUZXNzYSBXLicsICdPd2VuIEwuJywgJ1ByaXlhIFMuJyxcbl07XG5cbmNvbnN0IFBFQUNIX1FVT1RFUyA9IFtcbiAgJ1wiSSBrZXB0IGV2ZXJ5IHNpbmdsZSBvaWwtY2hhbmdlIHJlY2VpcHQgaW4gdGhlIGdsb3ZlYm94IVwiJyxcbiAgJ1wiR2FyYWdlZCBldmVyeSB3aW50ZXJcdTIwMTRoYXBweSB0byBsZXQgeW91ciBtZWNoYW5pY3MgaW5zcGVjdCBldmVyeXRoaW5nLlwiJyxcbiAgJ1wiSSBqdXN0IHdhbnQgYSBmYWlyIHByaWNlIGZyb20gYSBidXllciB3aG8gdHJ1c3RzIGl0cyBjb25kaXRpb24uXCInLFxuICAnXCJTZXJ2aWNlZCBsYXN0IG1vbnRoLiBSdW5zIHNtb290aCBhcyBidXR0ZXIgb24gdGhlIGhpZ2h3YXkuXCInLFxuXTtcblxuY29uc3QgTEVNT05fUVVPVEVTID0gW1xuICAnXCJEb25cXCd0IGJvdGhlciBjaGVja2luZyB1bmRlciB0aGUgaG9vZFx1MjAxNGl0IGxvb2tzIGdyZWF0LCByaWdodD9cIicsXG4gICdcIkp1c3QgYSB0aW55IHNxdWVhayBzb21ldGltZXMsIHRvdGFsbHkgbm9ybWFsIGZvciBhIHZpbnRhZ2UgY2xhc3NpYyFcIicsXG4gICdcIklcXCdtIGluIGEgYmlnIGh1cnJ5IHRvZGF5LCBjYW4gd2Ugc2tpcCB0aGUgZXh0cmEgcGFwZXJ3b3JrP1wiJyxcbiAgJ1wiRnJlc2ggcGFpbnQgam9iIHllc3RlcmRheSEgUGF5IG5vIGF0dGVudGlvbiB0byB0aGF0IGZhaW50IHJhdHRsZS5cIicsXG5dO1xuXG5jb25zdCBHT09EX0FUVFJTOiBSZWNvcmQ8VG9vbEtleSwgc3RyaW5nW10+ID0ge1xuICBzY2FubmVyOiBbXG4gICAgJ0VuZ2luZSBjb21wcmVzc2lvbiBzdHJvbmc7IGJyYWtlIHBhZHMgYXQgOTAlLicsXG4gICAgJ0NsZWFuIG9pbCBwcmVzc3VyZTsgcmVzcG9uc2l2ZSBoeWRyYXVsaWMgYnJha2VzLicsXG4gICAgJ1R1bmVkIGNhcmJ1cmV0b3IgYW5kIGZyZXNoIGJyYWtlIGxpbmVzLicsXG4gIF0sXG4gIHRlc3Rkcml2ZTogW1xuICAgICdGcmFtZSBzdHJhaWdodCBhbmQgcnVzdC1mcmVlOyBzaGlmdHMgc21vb3RobHkuJyxcbiAgICAnQmFsYW5jZWQgc3RlZXJpbmc7IHN1c3BlbnNpb24gYWJzb3JicyBidW1wcyBjbGVhbmx5LicsXG4gICAgJ1NvbGlkIGNoYXNzaXMgYWxpZ25tZW50OyB6ZXJvIHRyYW5zbWlzc2lvbiBzbGlwLicsXG4gIF0sXG4gIGhpc3Rvcnk6IFtcbiAgICAnVmVyaWZpZWQgNDgsMDAwIG1pbGVzOyB6ZXJvIGFjY2lkZW50cyBvbiByZWNvcmQuJyxcbiAgICAnU2luZ2xlIGNhcmVmdWwgb3duZXI7IGNvbXBsZXRlIG1haW50ZW5hbmNlIGxvZy4nLFxuICAgICdDbGVhbiB0aXRsZTsgdmVyaWZpZWQgbWlsZWFnZSBtYXRjaGVzIGRhc2hib2FyZC4nLFxuICBdLFxufTtcblxuY29uc3QgV0FSTl9BVFRSUzogUmVjb3JkPFRvb2xLZXksIHN0cmluZ1tdPiA9IHtcbiAgc2Nhbm5lcjogW1xuICAgICdNaW5vciBiZWx0IHNxdWVhaywgYnV0IGVuZ2luZSAmIGJyYWtlcyBwYXNzIHNhZmV0eSBzcGVjLicsXG4gICAgJ0JyYWtlIHBhZHMgYXQgNTUlXHUyMDE0c3RpbGwgc2FmZSBhbmQgcm9hZHdvcnRoeS4nLFxuICBdLFxuICB0ZXN0ZHJpdmU6IFtcbiAgICAnU2xpZ2h0bHkgc3RpZmYgdmludGFnZSBzaG9ja3MsIGZyYW1lIGlzIGNvbXBsZXRlbHkgc291bmQuJyxcbiAgICAnTGlnaHQgc3RlZXJpbmcgcGxheSB0eXBpY2FsIG9mIGFnZTsgc2FmZSB0byBkcml2ZS4nLFxuICBdLFxuICBoaXN0b3J5OiBbXG4gICAgJ1R3byBwcmV2aW91cyBvd25lcnM7IG1pbm9yIGJ1bXBlciByZXBhaW50IGluIDE5NzguJyxcbiAgICAnSGlnaGVyIG1pbGVhZ2UgKDgyayksIGJ1dCByZWd1bGFyIG1lY2hhbmljIHN0YW1wcy4nLFxuICBdLFxufTtcblxuY29uc3QgQkFEX0FUVFJTOiBSZWNvcmQ8VG9vbEtleSwgc3RyaW5nW10+ID0ge1xuICBzY2FubmVyOiBbXG4gICAgJ0NSSVRJQ0FMOiBDcmFja2VkIGVuZ2luZSBibG9jayAmIGxlYWtpbmcgYnJha2UgY3lsaW5kZXIhJyxcbiAgICAnQ1JJVElDQUw6IFNldmVyZSBvdmVyaGVhdGluZyBhbmQgd29ybi1vdXQgYnJha2UgZHJ1bXMhJyxcbiAgICAnQ1JJVElDQUw6IEZhaWxpbmcgYWx0ZXJuYXRvciBhbmQgb2lsIHBvdXJpbmcgaW50byBwaXN0b25zIScsXG4gIF0sXG4gIHRlc3Rkcml2ZTogW1xuICAgICdDUklUSUNBTDogUnVzdGVkLXRocm91Z2ggZnJhbWUgcmFpbCAmIHNsaXBwaW5nIGdlYXJzIScsXG4gICAgJ0NSSVRJQ0FMOiBCZW50IGZyb250IGF4bGVcdTIwMTRwdWxscyBkYW5nZXJvdXNseSB0byB0aGUgbGVmdCEnLFxuICAgICdDUklUSUNBTDogVHJhbnNtaXNzaW9uIGdyaW5kcyBhbmQgc3RhbGxzIGluIHNlY29uZCBnZWFyIScsXG4gIF0sXG4gIGhpc3Rvcnk6IFtcbiAgICAnQ1JJVElDQUw6IEZsb29kIHNhbHZhZ2UgdGl0bGUgJiByb2xsZWQtYmFjayBvZG9tZXRlciEnLFxuICAgICdDUklUSUNBTDogTWFqb3IgZnJhbWUtY29sbGlzaW9uIGFjY2lkZW50IGhpZGRlbiB1bmRlciBwYWludCEnLFxuICAgICdDUklUSUNBTDogVW5yZXBvcnRlZCB0b3RhbC1sb3NzIHdyZWNrIG9uIGluc3VyYW5jZSBsb2chJyxcbiAgXSxcbn07XG5cbmZ1bmN0aW9uIHBpY2s8VD4oYXJyOiBUW10sIHNlZWQ/OiBudW1iZXIpOiBUIHtcbiAgY29uc3QgaWR4ID0gc2VlZCAhPT0gdW5kZWZpbmVkID8gTWF0aC5hYnMoc2VlZCkgJSBhcnIubGVuZ3RoIDogTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogYXJyLmxlbmd0aCk7XG4gIHJldHVybiBhcnJbaWR4XTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFRvb2xDb3N0KHRvb2w6IFRvb2xLZXksIGlzSGVhdnk6IGJvb2xlYW4pOiBudW1iZXIge1xuICBjb25zdCBiYXNlOiBSZWNvcmQ8VG9vbEtleSwgbnVtYmVyPiA9IHtcbiAgICBzY2FubmVyOiAzNSxcbiAgICB0ZXN0ZHJpdmU6IDU1LFxuICAgIGhpc3Rvcnk6IDQ1LFxuICB9O1xuICByZXR1cm4gaXNIZWF2eSA/IGJhc2VbdG9vbF0gKyAyMCA6IGJhc2VbdG9vbF07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVUdXRvcmlhbFZlaGljbGUoKTogVmVoaWNsZURhdGEge1xuICByZXR1cm4ge1xuICAgIGlkOiAndmVoLXR1dG9yaWFsLTEnLFxuICAgIG5hbWU6ICcxOTY0IEhhcmJvciBTZWRhbicsXG4gICAgc2VsbGVyTmFtZTogJ0NsYXJhIE0uJyxcbiAgICBzcHJpdGVLZXk6ICdjYXJfc2VkYW4nLFxuICAgIHZlaGljbGVDbGFzczogJ0NsYXNzaWMnLFxuICAgIGlzSGVhdnk6IGZhbHNlLFxuICAgIGlzTGVtb246IGZhbHNlLFxuICAgIGhhc01vcmFsSGF6YXJkVHJhcDogZmFsc2UsXG4gICAgdmlzaWJsZVRyYWl0OiAnRnJlc2hseSB3YXhlZCB0ZWFsIHBhaW50JyxcbiAgICBzZWxsZXJRdW90ZTogJ1wiSSBrZXB0IGV2ZXJ5IG9pbC1jaGFuZ2UgcmVjZWlwdCEgUGxlYXNlIHZlcmlmeSBpdCBzbyBidXllcnMgb2ZmZXIgYSBmYWlyIHByaWNlLlwiJyxcbiAgICB0cnVlVmFsdWU6IDcyMDAsXG4gICAgYmFzZUNlcnRGZWU6IDE0NSxcbiAgICBhdHRyaWJ1dGVzOiB7XG4gICAgICBzY2FubmVyOiB7XG4gICAgICAgIHJhdGluZzogJ2dvb2QnLFxuICAgICAgICBzdW1tYXJ5OiAnRW5naW5lIGNvbXByZXNzaW9uIHN0cm9uZzsgYnJha2UgcGFkcyBhdCA5MCUuJyxcbiAgICAgIH0sXG4gICAgICB0ZXN0ZHJpdmU6IHtcbiAgICAgICAgcmF0aW5nOiAnZ29vZCcsXG4gICAgICAgIHN1bW1hcnk6ICdGcmFtZSBzdHJhaWdodCBhbmQgcnVzdC1mcmVlOyBzaGlmdHMgc21vb3RobHkuJyxcbiAgICAgIH0sXG4gICAgICBoaXN0b3J5OiB7XG4gICAgICAgIHJhdGluZzogJ2dvb2QnLFxuICAgICAgICBzdW1tYXJ5OiAnVmVyaWZpZWQgNDQsMDAwIG1pbGVzOyB6ZXJvIGFjY2lkZW50cyBvbiByZWNvcmQuJyxcbiAgICAgIH0sXG4gICAgfSxcbiAgICByZXZlYWxlZDoge1xuICAgICAgc2Nhbm5lcjogZmFsc2UsXG4gICAgICB0ZXN0ZHJpdmU6IGZhbHNlLFxuICAgICAgaGlzdG9yeTogZmFsc2UsXG4gICAgfSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZURheTFMZW1vblZlaGljbGUoKTogVmVoaWNsZURhdGEge1xuICByZXR1cm4ge1xuICAgIGlkOiAndmVoLWRheTEtbGVtb24nLFxuICAgIG5hbWU6ICcxOTczIE1lYWRvdyBXYWdvbicsXG4gICAgc2VsbGVyTmFtZTogJ0hlY3RvciBSLicsXG4gICAgc3ByaXRlS2V5OiAnY2FyX2hhdGNoYmFjaycsXG4gICAgdmVoaWNsZUNsYXNzOiAnQ29tcGFjdCcsXG4gICAgaXNIZWF2eTogZmFsc2UsXG4gICAgaXNMZW1vbjogdHJ1ZSxcbiAgICBoYXNNb3JhbEhhemFyZFRyYXA6IGZhbHNlLFxuICAgIHZpc2libGVUcmFpdDogJ0ZyZXNobHkgcG9saXNoZWQgcm9vZiByYWNrJyxcbiAgICBzZWxsZXJRdW90ZTogJ1wiTG9va3Mgc2hpbnksIHJpZ2h0PyBJXFwnbSBpbiBhIHJ1c2hcdTIwMTRubyBuZWVkIHRvIGNoZWNrIHVuZGVyIHRoZSBob29kIVwiJyxcbiAgICB0cnVlVmFsdWU6IDU4MDAsXG4gICAgYmFzZUNlcnRGZWU6IDEzMCxcbiAgICBhdHRyaWJ1dGVzOiB7XG4gICAgICBzY2FubmVyOiB7XG4gICAgICAgIHJhdGluZzogJ2JhZCcsXG4gICAgICAgIHN1bW1hcnk6ICdDUklUSUNBTDogQ3JhY2tlZCBlbmdpbmUgYmxvY2sgJiBsZWFraW5nIGJyYWtlIGN5bGluZGVyIScsXG4gICAgICB9LFxuICAgICAgdGVzdGRyaXZlOiB7XG4gICAgICAgIHJhdGluZzogJ3dhcm4nLFxuICAgICAgICBzdW1tYXJ5OiAnU2xpZ2h0bHkgc3RpZmYgdmludGFnZSBzaG9ja3MsIHN0ZWVyaW5nIGZlZWxzIGxvb3NlLicsXG4gICAgICB9LFxuICAgICAgaGlzdG9yeToge1xuICAgICAgICByYXRpbmc6ICdiYWQnLFxuICAgICAgICBzdW1tYXJ5OiAnQ1JJVElDQUw6IEZsb29kIHNhbHZhZ2UgdGl0bGUgJiByb2xsZWQtYmFjayBvZG9tZXRlciEnLFxuICAgICAgfSxcbiAgICB9LFxuICAgIHJldmVhbGVkOiB7XG4gICAgICBzY2FubmVyOiBmYWxzZSxcbiAgICAgIHRlc3Rkcml2ZTogZmFsc2UsXG4gICAgICBoaXN0b3J5OiBmYWxzZSxcbiAgICB9LFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2VuZXJhdGVWZWhpY2xlKFxuICBkYXk6IG51bWJlcixcbiAgaW5kZXhJbkRheTogbnVtYmVyLFxuICBtYXJrZXRUcnVzdDogbnVtYmVyLFxuICBleHBhbnNpb25VbmxvY2tlZDogYm9vbGVhbixcbiAgZXNjcm93VW5sb2NrZWQ6IGJvb2xlYW5cbik6IFZlaGljbGVEYXRhIHtcbiAgLy8gU2NyaXB0ZWQgZmlyc3QgdHdvIHZlaGljbGVzIG9uIERheSAxIGZvciByb2NrLXNvbGlkIEstMTIgb25ib2FyZGluZ1xuICBpZiAoZGF5ID09PSAxICYmIGluZGV4SW5EYXkgPT09IDApIHtcbiAgICByZXR1cm4gY3JlYXRlVHV0b3JpYWxWZWhpY2xlKCk7XG4gIH1cbiAgaWYgKGRheSA9PT0gMSAmJiBpbmRleEluRGF5ID09PSAxKSB7XG4gICAgcmV0dXJuIGNyZWF0ZURheTFMZW1vblZlaGljbGUoKTtcbiAgfVxuXG4gIC8vIEFkdmVyc2UgU2VsZWN0aW9uIGN1cnZlOiBoaWdoZXIgbWFya2V0IHRydXN0IGF0dHJhY3RzIG1vcmUgaG9uZXN0IFwicGVhY2hcIiBzZWxsZXJzIVxuICAvLyBBdCAyMCUgdHJ1c3QgLT4gfjM4JSBwZWFjaGVzOyBhdCA1MCUgdHJ1c3QgLT4gfjU4JSBwZWFjaGVzOyBhdCA4NSUgdHJ1c3QgLT4gfjc4JSBwZWFjaGVzLlxuICBjb25zdCBwZWFjaENoYW5jZSA9IE1hdGgubWluKDAuODIsIE1hdGgubWF4KDAuMzIsIDAuMjUgKyAobWFya2V0VHJ1c3QgLyAxMDApICogMC42MikpO1xuICBjb25zdCBpc0xlbW9uID0gTWF0aC5yYW5kb20oKSA+IHBlYWNoQ2hhbmNlO1xuXG4gIC8vIENob29zZSB2ZWhpY2xlIGNsYXNzIChIZWF2eSBDb21tZXJjaWFsIGFycml2ZXMgZnJlcXVlbnRseSBvbmNlIEV4cGFuc2lvbiBCYXkgaXMgdW5sb2NrZWQpXG4gIGNvbnN0IHBvb2wgPSBleHBhbnNpb25VbmxvY2tlZFxuICAgID8gW1RFTVBMQVRFU1swXSwgVEVNUExBVEVTWzFdLCBURU1QTEFURVNbMl0sIFRFTVBMQVRFU1szXSwgVEVNUExBVEVTWzNdXVxuICAgIDogW1RFTVBMQVRFU1swXSwgVEVNUExBVEVTWzFdLCBURU1QTEFURVNbMl1dO1xuICBjb25zdCB0cGwgPSBwaWNrKHBvb2wpO1xuXG4gIGNvbnN0IHNlbGxlck5hbWUgPSBwaWNrKFNFTExFUlMpO1xuICBjb25zdCB2aXNpYmxlVHJhaXQgPSBwaWNrKHRwbC52aXNpYmxlVHJhaXRzKTtcbiAgY29uc3Qgc2VsbGVyUXVvdGUgPSBpc0xlbW9uID8gcGljayhMRU1PTl9RVU9URVMpIDogcGljayhQRUFDSF9RVU9URVMpO1xuXG4gIC8vIEJ1aWxkIGF0dHJpYnV0ZXM6IFBlYWNoZXMgaGF2ZSBnb29kL3dhcm4gb25seTsgTGVtb25zIGhhdmUgMSBvciAyIGhpZGRlbiAnYmFkJyBmbGF3cyFcbiAgY29uc3Qga2V5czogVG9vbEtleVtdID0gWydzY2FubmVyJywgJ3Rlc3Rkcml2ZScsICdoaXN0b3J5J107XG4gIGNvbnN0IGF0dHJzOiBSZWNvcmQ8VG9vbEtleSwgVmVoaWNsZUF0dHJpYnV0ZT4gPSB7XG4gICAgc2Nhbm5lcjogeyByYXRpbmc6ICdnb29kJywgc3VtbWFyeTogcGljayhHT09EX0FUVFJTLnNjYW5uZXIpIH0sXG4gICAgdGVzdGRyaXZlOiB7IHJhdGluZzogJ2dvb2QnLCBzdW1tYXJ5OiBwaWNrKEdPT0RfQVRUUlMudGVzdGRyaXZlKSB9LFxuICAgIGhpc3Rvcnk6IHsgcmF0aW5nOiAnZ29vZCcsIHN1bW1hcnk6IHBpY2soR09PRF9BVFRSUy5oaXN0b3J5KSB9LFxuICB9O1xuXG4gIGlmICghaXNMZW1vbikge1xuICAgIC8vIE9wdGlvbmFsbHkgZ2l2ZSAxIGhhcm1sZXNzICd3YXJuJyBzbyBwbGF5ZXJzIGxlYXJuIHRvIGRpc3Rpbmd1aXNoIG1pbm9yIHdlYXIgdnMgY3JpdGljYWwgZmxhd3NcbiAgICBpZiAoTWF0aC5yYW5kb20oKSA8IDAuNDUpIHtcbiAgICAgIGNvbnN0IHdhcm5LZXkgPSBwaWNrKGtleXMpO1xuICAgICAgYXR0cnNbd2FybktleV0gPSB7IHJhdGluZzogJ3dhcm4nLCBzdW1tYXJ5OiBwaWNrKFdBUk5fQVRUUlNbd2FybktleV0pIH07XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIC8vIExlbW9uOiAxIG9yIDIgY3JpdGljYWwgZmxhd3MgaGlkZGVuIGFjcm9zcyB0aGUgMyBjaGVja3NcbiAgICBjb25zdCBzaHVmZmxlZCA9IFsuLi5rZXlzXS5zb3J0KCgpID0+IE1hdGgucmFuZG9tKCkgLSAwLjUpO1xuICAgIGNvbnN0IGJhZENvdW50ID0gTWF0aC5yYW5kb20oKSA8IDAuNTUgPyAyIDogMTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJhZENvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGsgPSBzaHVmZmxlZFtpXTtcbiAgICAgIGF0dHJzW2tdID0geyByYXRpbmc6ICdiYWQnLCBzdW1tYXJ5OiBwaWNrKEJBRF9BVFRSU1trXSkgfTtcbiAgICB9XG4gICAgaWYgKGJhZENvdW50ID09PSAxICYmIE1hdGgucmFuZG9tKCkgPCAwLjUpIHtcbiAgICAgIGNvbnN0IHdLZXkgPSBzaHVmZmxlZFsxXTtcbiAgICAgIGF0dHJzW3dLZXldID0geyByYXRpbmc6ICd3YXJuJywgc3VtbWFyeTogcGljayhXQVJOX0FUVFJTW3dLZXldKSB9O1xuICAgIH1cbiAgfVxuXG4gIC8vIE1vcmFsIGhhemFyZCB0cmFwIChEYXkgMyspOiBzbmVha3kgc2VsbGVyIHRyaWVzIHRvIHN3YXAgcGFydHMgYWZ0ZXIgaW5zcGVjdGlvbiBpZiBFc2Nyb3cgaXMgT0ZGXG4gIGNvbnN0IGhhc01vcmFsSGF6YXJkVHJhcCA9IGVzY3Jvd1VubG9ja2VkICYmICFpc0xlbW9uICYmIE1hdGgucmFuZG9tKCkgPCAwLjI4O1xuXG4gIGNvbnN0IHZhbHVlSml0dGVyID0gTWF0aC5yb3VuZCgoTWF0aC5yYW5kb20oKSAqIDAuMTYgLSAwLjA4KSAqIHRwbC5iYXNlVmFsdWUgLyAxMDApICogMTAwO1xuXG4gIHJldHVybiB7XG4gICAgaWQ6IGB2ZWgtZCR7ZGF5fS1pJHtpbmRleEluRGF5fS0ke0RhdGUubm93KCkudG9TdHJpbmcoMzYpfWAsXG4gICAgbmFtZTogdHBsLm5hbWUsXG4gICAgc2VsbGVyTmFtZSxcbiAgICBzcHJpdGVLZXk6IHRwbC5zcHJpdGVLZXksXG4gICAgdmVoaWNsZUNsYXNzOiB0cGwudmVoaWNsZUNsYXNzLFxuICAgIGlzSGVhdnk6IHRwbC5pc0hlYXZ5LFxuICAgIGlzTGVtb24sXG4gICAgaGFzTW9yYWxIYXphcmRUcmFwLFxuICAgIHZpc2libGVUcmFpdCxcbiAgICBzZWxsZXJRdW90ZSxcbiAgICB0cnVlVmFsdWU6IHRwbC5iYXNlVmFsdWUgKyB2YWx1ZUppdHRlcixcbiAgICBiYXNlQ2VydEZlZTogdHBsLmJhc2VDZXJ0RmVlLFxuICAgIGF0dHJpYnV0ZXM6IGF0dHJzLFxuICAgIHJldmVhbGVkOiB7XG4gICAgICBzY2FubmVyOiBmYWxzZSxcbiAgICAgIHRlc3Rkcml2ZTogZmFsc2UsXG4gICAgICBoaXN0b3J5OiBmYWxzZSxcbiAgICB9LFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0VHJ1c3RUaWVyTGFiZWwodHJ1c3Q6IG51bWJlcik6IHN0cmluZyB7XG4gIGlmICh0cnVzdCA8IDMwKSByZXR1cm4gJ0NvbGxhcHNlZCc7XG4gIGlmICh0cnVzdCA8IDU1KSByZXR1cm4gJ0NhdXRpb3VzJztcbiAgaWYgKHRydXN0IDwgNzgpIHJldHVybiAnUmVjb3ZlcmluZyc7XG4gIGlmICh0cnVzdCA8IDk1KSByZXR1cm4gJ1Rocml2aW5nJztcbiAgcmV0dXJuICdHb2xkIFN0YW5kYXJkJztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVQcmljZU1ldHJpY3MoXG4gIHZlaGljbGU6IFZlaGljbGVEYXRhLFxuICBtYXJrZXRUcnVzdDogbnVtYmVyLFxuICB3YXJyYW50eUFjdGl2ZTogYm9vbGVhbixcbiAgZXNjcm93QWN0aXZlOiBib29sZWFuXG4pOiB7XG4gIHVudmVyaWZpZWRQcmljZTogbnVtYmVyO1xuICB2ZXJpZmllZFByaWNlOiBudW1iZXI7XG4gIGJ1eWVyTXVsdFBjdDogbnVtYmVyO1xuICBjZXJ0RmVlVG90YWw6IG51bWJlcjtcbiAgc2lnbmFsQm9udXNMYWJlbDogc3RyaW5nO1xufSB7XG4gIC8vIFdpdGhvdXQgdmVyaWZpY2F0aW9uLCBidXllcnMgZGlzY291bnQgaGVhdmlseSB3aGVuIHRydXN0IGlzIGxvd1xuICBjb25zdCB1bnZlcmlmaWVkUmF0aW8gPSAwLjQyICsgKG1hcmtldFRydXN0IC8gMTAwKSAqIDAuMjg7IC8vIDQyJS4uNzAlXG4gIGNvbnN0IHVudmVyaWZpZWRQcmljZSA9IE1hdGgucm91bmQoKHZlaGljbGUudHJ1ZVZhbHVlICogdW52ZXJpZmllZFJhdGlvKSAvIDUwKSAqIDUwO1xuXG4gIC8vIFdpdGggVmVyaWZpZWQgU2VhbCArIG9wdGlvbmFsIFdhcnJhbnR5ICsgRXNjcm93XG4gIGxldCB2ZXJpZmllZFJhdGlvID0gMC44NCArIChtYXJrZXRUcnVzdCAvIDEwMCkgKiAwLjI0OyAvLyA4NCUuLjEwOCVcbiAgbGV0IGNlcnRGZWVUb3RhbCA9IHZlaGljbGUuYmFzZUNlcnRGZWU7XG4gIGNvbnN0IGJvbnVzVGFnczogc3RyaW5nW10gPSBbJ1NlYWxlZCddO1xuXG4gIGlmICh3YXJyYW50eUFjdGl2ZSkge1xuICAgIHZlcmlmaWVkUmF0aW8gKz0gMC4xNjtcbiAgICBjZXJ0RmVlVG90YWwgKz0gdmVoaWNsZS5pc0hlYXZ5ID8gODAgOiA1NTtcbiAgICBib251c1RhZ3MucHVzaCgnK1dhcnJhbnR5Jyk7XG4gIH1cbiAgaWYgKGVzY3Jvd0FjdGl2ZSkge1xuICAgIHZlcmlmaWVkUmF0aW8gKz0gMC4xMTtcbiAgICBjZXJ0RmVlVG90YWwgKz0gdmVoaWNsZS5pc0hlYXZ5ID8gNjAgOiA0MDtcbiAgICBib251c1RhZ3MucHVzaCgnK0VzY3JvdycpO1xuICB9XG5cbiAgY29uc3QgdmVyaWZpZWRQcmljZSA9IE1hdGgucm91bmQoKHZlaGljbGUudHJ1ZVZhbHVlICogdmVyaWZpZWRSYXRpbykgLyA1MCkgKiA1MDtcbiAgY29uc3QgYnV5ZXJNdWx0UGN0ID0gTWF0aC5yb3VuZCh2ZXJpZmllZFJhdGlvICogMTAwKTtcblxuICByZXR1cm4ge1xuICAgIHVudmVyaWZpZWRQcmljZSxcbiAgICB2ZXJpZmllZFByaWNlLFxuICAgIGJ1eWVyTXVsdFBjdCxcbiAgICBjZXJ0RmVlVG90YWwsXG4gICAgc2lnbmFsQm9udXNMYWJlbDogYm9udXNUYWdzLmpvaW4oJyAnKSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBBdHRyaWJ1dGVSYXRpbmcsIFRvb2xLZXksIFZlaGljbGVTcHJpdGVLZXkgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBQbGF6YVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBiZ0ltYWdlPzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJheUdsb3dHZng/OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaGVhdnlCYXlCYWRnZT86IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdmVoaWNsZUNvbnRhaW5lcj86IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdmVoaWNsZVNoYWRvdz86IFBoYXNlci5HYW1lT2JqZWN0cy5FbGxpcHNlO1xuICBwcml2YXRlIHZlaGljbGVTcHJpdGU/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc3RhbXBTcHJpdGU/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc3RhbXBSaW5nPzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgcHJpdmF0ZSBzY2FuQmFyPzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBkdXN0TW90ZXM6IEFycmF5PHsgb2JqOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjOyB2eDogbnVtYmVyOyB2eTogbnVtYmVyOyBwaGFzZTogbnVtYmVyIH0+ID0gW107XG5cbiAgcHJpdmF0ZSBjdXJyZW50U3ByaXRlS2V5OiBWZWhpY2xlU3ByaXRlS2V5IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZXhwYW5zaW9uQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgYmF5Q2VudGVyWCA9IDQwMDtcbiAgcHJpdmF0ZSBiYXlDZW50ZXJZID0gMzYwO1xuICBwcml2YXRlIGJheVNjYWxlID0gMTtcbiAgcHJpdmF0ZSBpZGxlVGltZSA9IDA7XG4gIHByaXZhdGUgb25SZWFkeUNhbGxiYWNrPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1BsYXphU2NlbmUnIH0pO1xuICB9XG5cbiAgc2V0T25SZWFkeShjYjogKCkgPT4gdm9pZCk6IHZvaWQge1xuICAgIHRoaXMub25SZWFkeUNhbGxiYWNrID0gY2I7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGxhemFfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL3BsYXphX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2FyX3NlZGFuJywgJ2Fzc2V0cy9zcHJpdGVzL2Nhcl9zZWRhbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Nhcl9jb3VwZScsICdhc3NldHMvc3ByaXRlcy9jYXJfY291cGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYXJfaGF0Y2hiYWNrJywgJ2Fzc2V0cy9zcHJpdGVzL2Nhcl9oYXRjaGJhY2sucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYXJfdHJ1Y2snLCAnYXNzZXRzL3Nwcml0ZXMvY2FyX3RydWNrLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2VhbF92ZXJpZmllZCcsICdhc3NldHMvc3ByaXRlcy9zZWFsX3ZlcmlmaWVkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2VhbF9yZWplY3RlZCcsICdhc3NldHMvc3ByaXRlcy9zZWFsX3JlamVjdGVkLnBuZycpO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuaWRsZVRpbWUgPSAwO1xuICAgIHRoaXMuZHVzdE1vdGVzID0gW107XG5cbiAgICAvLyBCYWNrZ3JvdW5kIGltYWdlXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3BsYXphX2JnJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIFN1YnRsZSBhbmltYXRlZCBpbnNwZWN0aW9uIGJheSBoaWdobGlnaHQgcmluZy9icmFja2V0c1xuICAgIHRoaXMuYmF5R2xvd0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG5cbiAgICAvLyBIZWF2eSBNYWNoaW5lcnkgRXhwYW5zaW9uIEJheSBmbG9vciBzdGVuY2lsIGJhZGdlIChoaWRkZW4gdW50aWwgdW5sb2NrZWQpXG4gICAgdGhpcy5oZWF2eUJheUJhZGdlID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDMpLnNldFZpc2libGUodGhpcy5leHBhbnNpb25BY3RpdmUpO1xuICAgIGNvbnN0IGJhZGdlQmcgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgMjIwLCAzMiwgMHgzYjI2MTgsIDAuODIpLnNldFN0cm9rZVN0eWxlKDIsIDB4ZjRiZTQ5LCAwLjk1KTtcbiAgICBjb25zdCBiYWRnZVR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnSEVBVlkgTUFDSElORVJZIEJBWSBBQ1RJVkUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBjb2xvcjogJyNmNGJlNDknLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmhlYXZ5QmF5QmFkZ2UuYWRkKFtiYWRnZUJnLCBiYWRnZVR4dF0pO1xuXG4gICAgLy8gVmVoaWNsZSBjb250YWluZXIgKHNoYWRvdyArIGNhciBzcHJpdGUpXG4gICAgdGhpcy52ZWhpY2xlQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEwKTtcbiAgICB0aGlzLnZlaGljbGVTaGFkb3cgPSB0aGlzLmFkZC5lbGxpcHNlKDAsIDEyLCAzNDAsIDEzMCwgMHgyNDE0MGEsIDAuMjgpO1xuICAgIHRoaXMudmVoaWNsZVNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjYXJfc2VkYW4nKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMudmVoaWNsZUNvbnRhaW5lci5hZGQoW3RoaXMudmVoaWNsZVNoYWRvdywgdGhpcy52ZWhpY2xlU3ByaXRlXSk7XG5cbiAgICAvLyBTY2FubmVyIGJhciBvdmVybGF5XG4gICAgdGhpcy5zY2FuQmFyID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMTIsIDE4MCwgMHgyN2QzYzQsIDAuNzIpXG4gICAgICAuc2V0RGVwdGgoMTUpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBTdGFtcCBnbG93IHJpbmcgKyBzdGFtcCBlbWJsZW1cbiAgICB0aGlzLnN0YW1wUmluZyA9IHRoaXMuYWRkXG4gICAgICAuY2lyY2xlKDAsIDAsIDg0LCAweGY0YmU0OSwgMClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSg2LCAweGY0YmU0OSwgMC45KVxuICAgICAgLnNldERlcHRoKDE5KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5zdGFtcFNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ3NlYWxfdmVyaWZpZWQnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgyMClcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIEFtYmllbnQgc3VubGl0IGR1c3QgbW90ZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE4OyBpKyspIHtcbiAgICAgIGNvbnN0IG1vdGUgPSB0aGlzLmFkZFxuICAgICAgICAuY2lyY2xlKFxuICAgICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oNDAsIE1hdGgubWF4KDIwMCwgdGhpcy5zY2FsZS53aWR0aCAtIDQwKSksXG4gICAgICAgICAgUGhhc2VyLk1hdGguQmV0d2Vlbig0MCwgTWF0aC5tYXgoMjAwLCB0aGlzLnNjYWxlLmhlaWdodCAtIDQwKSksXG4gICAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbigyLCA0KSxcbiAgICAgICAgICAweGZmZjNjNCxcbiAgICAgICAgICBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC4xOCwgMC40MilcbiAgICAgICAgKVxuICAgICAgICAuc2V0RGVwdGgoMjUpO1xuICAgICAgdGhpcy5kdXN0TW90ZXMucHVzaCh7XG4gICAgICAgIG9iajogbW90ZSxcbiAgICAgICAgdng6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2Vlbig2LCAxNiksXG4gICAgICAgIHZ5OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTYsIDYpLFxuICAgICAgICBwaGFzZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAsIE1hdGguUEkgKiAyKSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMubGF5b3V0U2NlbmUodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgY29uc3Qgb25SZXNpemUgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0U2NlbmUoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgb25SZXNpemUpO1xuICAgIH0pO1xuXG4gICAgLy8gU2hvdyBhIHByZXZpZXcgY2FyIG9uIHRoZSB0aXRsZSBzY3JlZW4gc28gdGhlIHBsYXphIGZlZWxzIGFsaXZlIGltbWVkaWF0ZWx5XG4gICAgdGhpcy5zaG93VmVoaWNsZSgnY2FyX3NlZGFuJywgdHJ1ZSk7XG5cbiAgICBpZiAodGhpcy5vblJlYWR5Q2FsbGJhY2spIHtcbiAgICAgIHRoaXMub25SZWFkeUNhbGxiYWNrKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRTY2VuZSh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZ0ltYWdlIHx8ICF0aGlzLnZlaGljbGVDb250YWluZXIpIHJldHVybjtcblxuICAgIGNvbnN0IGlzUG9ydHJhaXRQaG9uZSA9IHdpZHRoIDw9IDcyMCAmJiBoZWlnaHQgPiB3aWR0aDtcbiAgICBjb25zdCBkZXNrV2lkdGggPSBpc1BvcnRyYWl0UGhvbmUgPyAwIDogTWF0aC5taW4oNDEwLCBNYXRoLnJvdW5kKHdpZHRoICogMC40MykpO1xuICAgIGNvbnN0IGh1ZFRvcCA9IGlzUG9ydHJhaXRQaG9uZSA/IDg4IDogNjY7XG5cbiAgICAvLyBWaXNpYmxlIHBsYXphIGNlbnRlciAobGVmdCBvZiBzaWRlYmFyIG9uIGRlc2t0b3AvbGFuZHNjYXBlLCB1cHBlciBiYW5kIG9uIHBvcnRyYWl0IHBob25lKVxuICAgIGNvbnN0IG9wZW5XID0gTWF0aC5tYXgoMjQwLCB3aWR0aCAtIGRlc2tXaWR0aCk7XG4gICAgY29uc3Qgb3BlbkggPSBpc1BvcnRyYWl0UGhvbmUgPyBNYXRoLm1heCgxODAsIGhlaWdodCAqIDAuMzgpIDogTWF0aC5tYXgoMjQwLCBoZWlnaHQgLSBodWRUb3ApO1xuXG4gICAgdGhpcy5iYXlDZW50ZXJYID0gb3BlblcgKiAwLjU7XG4gICAgdGhpcy5iYXlDZW50ZXJZID0gaXNQb3J0cmFpdFBob25lID8gaHVkVG9wICsgb3BlbkggKiAwLjU0IDogaHVkVG9wICsgb3BlbkggKiAwLjUyO1xuXG4gICAgLy8gQ292ZXItZml0IGJhY2tncm91bmQgY2VudGVyZWQgZWRnZS10by1lZGdlIGFjcm9zcyB0aGUgZW50aXJlIHZpZXdwb3J0XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHdpZHRoIC8gMjA0OCwgaGVpZ2h0IC8gMTAyNCkgKiAxLjAyO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNSwgaGVpZ2h0ICogMC41KTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICAvLyBTY2FsZSB2ZWhpY2xlIHByb3BvcnRpb25hbGx5IHRvIG9wZW4gcGxhemEgc3BhY2VcbiAgICBjb25zdCB0YXJnZXRDYXJXaWR0aCA9IE1hdGgubWluKG9wZW5XICogMC42OCwgb3BlbkggKiAxLjEyLCA0MjApO1xuICAgIHRoaXMuYmF5U2NhbGUgPSBNYXRoLm1heCgwLjQyLCB0YXJnZXRDYXJXaWR0aCAvIDQ0OCk7XG5cbiAgICB0aGlzLnZlaGljbGVDb250YWluZXIuc2V0UG9zaXRpb24odGhpcy5iYXlDZW50ZXJYLCB0aGlzLmJheUNlbnRlclkpO1xuICAgIHRoaXMudmVoaWNsZUNvbnRhaW5lci5zZXRTY2FsZSh0aGlzLmJheVNjYWxlKTtcblxuICAgIGlmICh0aGlzLmhlYXZ5QmF5QmFkZ2UpIHtcbiAgICAgIHRoaXMuaGVhdnlCYXlCYWRnZS5zZXRQb3NpdGlvbih0aGlzLmJheUNlbnRlclgsIHRoaXMuYmF5Q2VudGVyWSArIDEyMCAqIHRoaXMuYmF5U2NhbGUpO1xuICAgICAgdGhpcy5oZWF2eUJheUJhZGdlLnNldFNjYWxlKE1hdGgubWF4KDAuNzUsIE1hdGgubWluKDEuMDUsIHRoaXMuYmF5U2NhbGUpKSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc3RhbXBTcHJpdGUgJiYgdGhpcy5zdGFtcFNwcml0ZS52aXNpYmxlKSB7XG4gICAgICB0aGlzLnN0YW1wU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMuYmF5Q2VudGVyWCArIDgwICogdGhpcy5iYXlTY2FsZSwgdGhpcy5iYXlDZW50ZXJZIC0gMjYgKiB0aGlzLmJheVNjYWxlKTtcbiAgICB9XG5cbiAgICB0aGlzLmRyYXdCYXlIaWdobGlnaHQoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JheUhpZ2hsaWdodCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmF5R2xvd0dmeCkgcmV0dXJuO1xuICAgIHRoaXMuYmF5R2xvd0dmeC5jbGVhcigpO1xuXG4gICAgY29uc3QgdyA9IDQ2MCAqIHRoaXMuYmF5U2NhbGU7XG4gICAgY29uc3QgaCA9IDIxNSAqIHRoaXMuYmF5U2NhbGU7XG4gICAgY29uc3QgeCA9IHRoaXMuYmF5Q2VudGVyWCAtIHcgLyAyO1xuICAgIGNvbnN0IHkgPSB0aGlzLmJheUNlbnRlclkgLSBoIC8gMjtcbiAgICBjb25zdCBjb2xvciA9IHRoaXMuZXhwYW5zaW9uQWN0aXZlID8gMHhmNGJlNDkgOiAweDFlN2E3NDtcblxuICAgIHRoaXMuYmF5R2xvd0dmeC5saW5lU3R5bGUoNCwgY29sb3IsIDAuNTUpO1xuICAgIHRoaXMuYmF5R2xvd0dmeC5zdHJva2VSb3VuZGVkUmVjdCh4LCB5LCB3LCBoLCAxOCk7XG5cbiAgICAvLyBTdWJ0bGUgd2FybSBiYXkgZmxvb3IgdGludFxuICAgIHRoaXMuYmF5R2xvd0dmeC5maWxsU3R5bGUoY29sb3IsIDAuMDYpO1xuICAgIHRoaXMuYmF5R2xvd0dmeC5maWxsUm91bmRlZFJlY3QoeCwgeSwgdywgaCwgMTgpO1xuICB9XG5cbiAgc2V0RXhwYW5zaW9uVW5sb2NrZWQodW5sb2NrZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmV4cGFuc2lvbkFjdGl2ZSA9IHVubG9ja2VkO1xuICAgIGlmICh0aGlzLmhlYXZ5QmF5QmFkZ2UpIHtcbiAgICAgIHRoaXMuaGVhdnlCYXlCYWRnZS5zZXRWaXNpYmxlKHVubG9ja2VkKTtcbiAgICB9XG4gICAgdGhpcy5kcmF3QmF5SGlnaGxpZ2h0KCk7XG4gIH1cblxuICBzaG93VmVoaWNsZShzcHJpdGVLZXk6IFZlaGljbGVTcHJpdGVLZXksIGluc3RhbnQgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudFNwcml0ZUtleSA9IHNwcml0ZUtleTtcbiAgICBpZiAoIXRoaXMudmVoaWNsZVNwcml0ZSB8fCAhdGhpcy52ZWhpY2xlQ29udGFpbmVyKSByZXR1cm47XG5cbiAgICB0aGlzLnR3ZWVucy5raWxsVHdlZW5zT2YodGhpcy52ZWhpY2xlQ29udGFpbmVyKTtcbiAgICBpZiAodGhpcy5zdGFtcFNwcml0ZSkge1xuICAgICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKHRoaXMuc3RhbXBTcHJpdGUpO1xuICAgICAgdGhpcy5zdGFtcFNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuc3RhbXBSaW5nKSB7XG4gICAgICB0aGlzLnR3ZWVucy5raWxsVHdlZW5zT2YodGhpcy5zdGFtcFJpbmcpO1xuICAgICAgdGhpcy5zdGFtcFJpbmcuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgdGhpcy52ZWhpY2xlU3ByaXRlLnNldFRleHR1cmUoc3ByaXRlS2V5KS5zZXRWaXNpYmxlKHRydWUpO1xuXG4gICAgLy8gQWRqdXN0IHNoYWRvdyBzbGlnaHRseSBmb3IgaGVhdnkgdHJ1Y2tcbiAgICBpZiAodGhpcy52ZWhpY2xlU2hhZG93KSB7XG4gICAgICB0aGlzLnZlaGljbGVTaGFkb3cuc2V0U2l6ZShzcHJpdGVLZXkgPT09ICdjYXJfdHJ1Y2snID8gNDIwIDogMzcwLCAxNDUpO1xuICAgIH1cblxuICAgIGlmIChpbnN0YW50KSB7XG4gICAgICB0aGlzLnZlaGljbGVDb250YWluZXIuc2V0UG9zaXRpb24odGhpcy5iYXlDZW50ZXJYLCB0aGlzLmJheUNlbnRlclkpO1xuICAgICAgdGhpcy52ZWhpY2xlQ29udGFpbmVyLnNldEFscGhhKDEpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIERyaXZlIHNtb290aGx5IGludG8gdGhlIGJheSBmcm9tIHRoZSBsZWZ0IGVudHJhbmNlXG4gICAgdGhpcy52ZWhpY2xlQ29udGFpbmVyLnNldFBvc2l0aW9uKHRoaXMuYmF5Q2VudGVyWCAtIDM2MCAqIHRoaXMuYmF5U2NhbGUsIHRoaXMuYmF5Q2VudGVyWSk7XG4gICAgdGhpcy52ZWhpY2xlQ29udGFpbmVyLnNldEFscGhhKDAuMik7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy52ZWhpY2xlQ29udGFpbmVyLFxuICAgICAgeDogdGhpcy5iYXlDZW50ZXJYLFxuICAgICAgYWxwaGE6IDEsXG4gICAgICBkdXJhdGlvbjogNTQwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgIH0pO1xuICB9XG5cbiAgcGxheUluc3BlY3Rpb25FZmZlY3QodG9vbDogVG9vbEtleSwgcmF0aW5nOiBBdHRyaWJ1dGVSYXRpbmcpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudmVoaWNsZUNvbnRhaW5lcikgcmV0dXJuO1xuXG4gICAgY29uc3QgY29sb3JNYXA6IFJlY29yZDxBdHRyaWJ1dGVSYXRpbmcsIG51bWJlcj4gPSB7XG4gICAgICBnb29kOiAweDIzOTY2MCxcbiAgICAgIHdhcm46IDB4ZTJhODE0LFxuICAgICAgYmFkOiAweGM4NGIzMSxcbiAgICB9O1xuICAgIGNvbnN0IGhleENvbG9yID0gY29sb3JNYXBbcmF0aW5nXTtcblxuICAgIGlmICh0b29sID09PSAnc2Nhbm5lcicgJiYgdGhpcy5zY2FuQmFyKSB7XG4gICAgICBjb25zdCBoYWxmVyA9IDIxMCAqIHRoaXMuYmF5U2NhbGU7XG4gICAgICB0aGlzLnNjYW5CYXJcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgICAgLnNldEZpbGxTdHlsZShoZXhDb2xvciwgMC43MilcbiAgICAgICAgLnNldFNpemUoMTQgKiB0aGlzLmJheVNjYWxlLCAxOTUgKiB0aGlzLmJheVNjYWxlKVxuICAgICAgICAuc2V0UG9zaXRpb24odGhpcy5iYXlDZW50ZXJYIC0gaGFsZlcsIHRoaXMuYmF5Q2VudGVyWSk7XG5cbiAgICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLnNjYW5CYXIpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdGhpcy5zY2FuQmFyLFxuICAgICAgICB4OiB0aGlzLmJheUNlbnRlclggKyBoYWxmVyxcbiAgICAgICAgZHVyYXRpb246IDQ4MCxcbiAgICAgICAgZWFzZTogJ1NpbmUuZWFzZUluT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gdGhpcy5zY2FuQmFyPy5zZXRWaXNpYmxlKGZhbHNlKSxcbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAodG9vbCA9PT0gJ3Rlc3Rkcml2ZScpIHtcbiAgICAgIC8vIFF1aWNrIGZvcndhcmQtYmFjayByZXYgKyB0aXJlIGR1c3QgcHVmZnNcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRoaXMudmVoaWNsZUNvbnRhaW5lcixcbiAgICAgICAgeDogdGhpcy5iYXlDZW50ZXJYICsgMjYgKiB0aGlzLmJheVNjYWxlLFxuICAgICAgICBkdXJhdGlvbjogMTYwLFxuICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICByZXBlYXQ6IDEsXG4gICAgICAgIGVhc2U6ICdRdWFkLmVhc2VJbk91dCcsXG4gICAgICB9KTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHB1ZmYgPSB0aGlzLmFkZFxuICAgICAgICAgIC5jaXJjbGUoXG4gICAgICAgICAgICB0aGlzLmJheUNlbnRlclggLSAxNTAgKiB0aGlzLmJheVNjYWxlLFxuICAgICAgICAgICAgdGhpcy5iYXlDZW50ZXJZICsgUGhhc2VyLk1hdGguQmV0d2VlbigtNDUsIDQ1KSAqIHRoaXMuYmF5U2NhbGUsXG4gICAgICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKDYsIDEyKSAqIHRoaXMuYmF5U2NhbGUsXG4gICAgICAgICAgICAweGRmZDNiYyxcbiAgICAgICAgICAgIDAuN1xuICAgICAgICAgIClcbiAgICAgICAgICAuc2V0RGVwdGgoOSk7XG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogcHVmZixcbiAgICAgICAgICB4OiBwdWZmLnggLSBQaGFzZXIuTWF0aC5CZXR3ZWVuKDM1LCA3NSkgKiB0aGlzLmJheVNjYWxlLFxuICAgICAgICAgIHNjYWxlOiAyLjIsXG4gICAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgICAgZHVyYXRpb246IDQ4MCxcbiAgICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBwdWZmLmRlc3Ryb3koKSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEhpc3RvcnkgcmVwb3J0IGdvbGRlbiByaW5nIHB1bHNlXG4gICAgICBjb25zdCBwdWxzZSA9IHRoaXMuYWRkXG4gICAgICAgIC5jaXJjbGUodGhpcy5iYXlDZW50ZXJYLCB0aGlzLmJheUNlbnRlclksIDMyICogdGhpcy5iYXlTY2FsZSwgaGV4Q29sb3IsIDAuMjUpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSg0LCBoZXhDb2xvciwgMC45KVxuICAgICAgICAuc2V0RGVwdGgoMTYpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogcHVsc2UsXG4gICAgICAgIHNjYWxlOiA0LjUsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBkdXJhdGlvbjogNTIwLFxuICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHB1bHNlLmRlc3Ryb3koKSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIEZsb2F0aW5nIHN0YXR1cyBiYWRnZSBhYm92ZSB0aGUgY2FyXG4gICAgY29uc3QgbGFiZWxNYXA6IFJlY29yZDxBdHRyaWJ1dGVSYXRpbmcsIHN0cmluZz4gPSB7XG4gICAgICBnb29kOiAnUEFTUyEnLFxuICAgICAgd2FybjogJ01JTk9SIFdFQVInLFxuICAgICAgYmFkOiAnRkxBVyBGT1VORCEnLFxuICAgIH07XG4gICAgY29uc3QgYmFkZ2VDb2xvcjogUmVjb3JkPEF0dHJpYnV0ZVJhdGluZywgc3RyaW5nPiA9IHtcbiAgICAgIGdvb2Q6ICcjMjM5NjYwJyxcbiAgICAgIHdhcm46ICcjYzI4MTA4JyxcbiAgICAgIGJhZDogJyNjODRiMzEnLFxuICAgIH07XG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHRoaXMuYmF5Q2VudGVyWCwgdGhpcy5iYXlDZW50ZXJZIC0gODIgKiB0aGlzLmJheVNjYWxlLCBsYWJlbE1hcFtyYXRpbmddLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogYCR7TWF0aC5yb3VuZCgyNCAqIE1hdGgubWF4KDAuNzUsIHRoaXMuYmF5U2NhbGUpKX1weGAsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmFmMCcsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogYmFkZ2VDb2xvcltyYXRpbmddLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDEwLCB5OiA0IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMjYpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHR4dCxcbiAgICAgIHk6IHR4dC55IC0gNDIsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiA5NTAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0eHQuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcGxheVN0YW1wQW5pbWF0aW9uKHR5cGU6ICd2ZXJpZmllZCcgfCAncmVqZWN0ZWQnLCBpc01pc3Rha2U6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc3RhbXBTcHJpdGUgfHwgIXRoaXMuc3RhbXBSaW5nKSByZXR1cm47XG5cbiAgICBjb25zdCB0ZXggPSB0eXBlID09PSAndmVyaWZpZWQnID8gJ3NlYWxfdmVyaWZpZWQnIDogJ3NlYWxfcmVqZWN0ZWQnO1xuICAgIGNvbnN0IHN0YW1wWCA9IHRoaXMuYmF5Q2VudGVyWCArIDc2ICogdGhpcy5iYXlTY2FsZTtcbiAgICBjb25zdCBzdGFtcFkgPSB0aGlzLmJheUNlbnRlclkgLSAyMiAqIHRoaXMuYmF5U2NhbGU7XG4gICAgY29uc3QgdGFyZ2V0U2NhbGUgPSAwLjYyICogdGhpcy5iYXlTY2FsZTtcblxuICAgIHRoaXMuc3RhbXBTcHJpdGVcbiAgICAgIC5zZXRUZXh0dXJlKHRleClcbiAgICAgIC5zZXRQb3NpdGlvbihzdGFtcFgsIHN0YW1wWSlcbiAgICAgIC5zZXRTY2FsZSh0YXJnZXRTY2FsZSAqIDIuNClcbiAgICAgIC5zZXRBbmdsZSh0eXBlID09PSAndmVyaWZpZWQnID8gLTEwIDogMTIpXG4gICAgICAuc2V0QWxwaGEoMC4yKVxuICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG5cbiAgICB0aGlzLnR3ZWVucy5raWxsVHdlZW5zT2YodGhpcy5zdGFtcFNwcml0ZSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuc3RhbXBTcHJpdGUsXG4gICAgICBzY2FsZTogdGFyZ2V0U2NhbGUsXG4gICAgICBhbHBoYTogMSxcbiAgICAgIGR1cmF0aW9uOiAyMTAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgLy8gR2VudGxlIGNhbWVyYSBwdW5jaCBvbiBpbmsgc3RhbXAgaW1wYWN0XG4gICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE1MCwgaXNNaXN0YWtlID8gMC4wMDggOiAwLjAwNCk7XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgLy8gUmFkaWFudCBzZWFsIHJpbmdcbiAgICBjb25zdCByaW5nQ29sb3IgPSB0eXBlID09PSAndmVyaWZpZWQnID8gKGlzTWlzdGFrZSA/IDB4Yzg0YjMxIDogMHhmNGJlNDkpIDogMHhjODRiMzE7XG4gICAgdGhpcy5zdGFtcFJpbmdcbiAgICAgIC5zZXRQb3NpdGlvbihzdGFtcFgsIHN0YW1wWSlcbiAgICAgIC5zZXRTdHJva2VTdHlsZSg2LCByaW5nQ29sb3IsIDAuOTUpXG4gICAgICAuc2V0U2NhbGUoMC40KVxuICAgICAgLnNldEFscGhhKDEpXG4gICAgICAuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLnN0YW1wUmluZyk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuc3RhbXBSaW5nLFxuICAgICAgc2NhbGU6IDIuMCAqIHRoaXMuYmF5U2NhbGUsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiA1ODAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0aGlzLnN0YW1wUmluZz8uc2V0VmlzaWJsZShmYWxzZSksXG4gICAgfSk7XG5cbiAgICAvLyBTcGFya2xlIG9yIGluayBidXJzdCBwYXJ0aWNsZXNcbiAgICBjb25zdCBidXJzdENvdW50ID0gMTI7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBidXJzdENvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IChNYXRoLlBJICogMiAqIGkpIC8gYnVyc3RDb3VudCArIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMC4xNSwgMC4xNSk7XG4gICAgICBjb25zdCBkaXN0ID0gUGhhc2VyLk1hdGguQmV0d2Vlbig1NSwgMTE1KSAqIHRoaXMuYmF5U2NhbGU7XG4gICAgICBjb25zdCBkb3QgPSB0aGlzLmFkZFxuICAgICAgICAuY2lyY2xlKHN0YW1wWCwgc3RhbXBZLCBQaGFzZXIuTWF0aC5CZXR3ZWVuKDQsIDcpICogdGhpcy5iYXlTY2FsZSwgcmluZ0NvbG9yLCAwLjk1KVxuICAgICAgICAuc2V0RGVwdGgoMjEpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogZG90LFxuICAgICAgICB4OiBzdGFtcFggKyBNYXRoLmNvcyhhbmcpICogZGlzdCxcbiAgICAgICAgeTogc3RhbXBZICsgTWF0aC5zaW4oYW5nKSAqIGRpc3QsXG4gICAgICAgIHNjYWxlOiAwLjIsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBkdXJhdGlvbjogNTIwLFxuICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IGRvdC5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBnZXRWZWhpY2xlUG9zaXRpb24oKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4ge1xuICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLmJheUNlbnRlclgpLFxuICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLmJheUNlbnRlclkpLFxuICAgIH07XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gZGVsdGEgLyAxMDAwO1xuICAgIHRoaXMuaWRsZVRpbWUgKz0gZHQ7XG5cbiAgICAvLyBHZW50bGUgZW5naW5lIGlkbGUgbWljcm8tdmlicmF0aW9uIG9uIHBhcmtlZCBjYXJcbiAgICBpZiAodGhpcy52ZWhpY2xlU3ByaXRlICYmIHRoaXMudmVoaWNsZVNwcml0ZS52aXNpYmxlICYmIHRoaXMuY3VycmVudFNwcml0ZUtleSkge1xuICAgICAgdGhpcy52ZWhpY2xlU3ByaXRlLnkgPSBNYXRoLnNpbih0aGlzLmlkbGVUaW1lICogMTgpICogMC43O1xuICAgIH1cblxuICAgIC8vIERyaWZ0IHN1bmxpdCBkdXN0IG1vdGVzXG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLmR1c3RNb3Rlcykge1xuICAgICAgbS5vYmoueCArPSBtLnZ4ICogZHQ7XG4gICAgICBtLm9iai55ICs9IChtLnZ5ICsgTWF0aC5zaW4odGhpcy5pZGxlVGltZSAqIDEuNCArIG0ucGhhc2UpICogNCkgKiBkdDtcbiAgICAgIGlmIChtLm9iai54ID4gdyArIDIwKSBtLm9iai54ID0gLTE1O1xuICAgICAgaWYgKG0ub2JqLnkgPCAtMTUpIG0ub2JqLnkgPSBoICsgMTU7XG4gICAgICBpZiAobS5vYmoueSA+IGggKyAxNSkgbS5vYmoueSA9IC0xNTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDb25jZXB0RW50cnksIFR1dG9yaWFsU3RlcCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEVDT05fQ09OQ0VQVFM6IFJlY29yZDxzdHJpbmcsIENvbmNlcHRFbnRyeT4gPSB7XG4gIGFzeW1tZXRyaWNfaW5mbzoge1xuICAgIGlkOiAnYXN5bW1ldHJpY19pbmZvJyxcbiAgICB0YWc6ICdDb3JlIENvbmNlcHQnLFxuICAgIHRpdGxlOiAnQXN5bW1ldHJpYyBJbmZvcm1hdGlvbicsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdBc3ltbWV0cmljIGluZm9ybWF0aW9uIGhhcHBlbnMgd2hlbiBvbmUgc2lkZSBvZiBhIHRyYWRlIGtub3dzIG11Y2ggbW9yZSB0aGFuIHRoZSBvdGhlci4gSGVyZSwgdXNlZC1jYXIgc2VsbGVycyBrbm93IGlmIHRoZWlyIGNhciBoYXMgaGlkZGVuIGVuZ2luZSB0cm91YmxlLCB3aGlsZSBidXllcnMgb25seSBzZWUgc2hpbnkgcGFpbnQhJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnV2hlbmV2ZXIgeW91IHNob3Agb25saW5lIGZvciB1c2VkIGVsZWN0cm9uaWNzLCBiaWN5Y2xlcywgb3IgY2FycywgeW91IGNhbm5vdCBpbnNwZWN0IHRoZW0gaW4gcGVyc29uIGZpcnN0LiBJbmRlcGVuZGVudCBpbnNwZWN0aW9ucyBhbmQgdmVyaWZpZWQgc2VsbGVyIHJhdGluZ3MgaGVscCBjbG9zZSB0aGF0IGluZm9ybWF0aW9uIGdhcC4nLFxuICB9LFxuICBhZHZlcnNlX3NlbGVjdGlvbjoge1xuICAgIGlkOiAnYWR2ZXJzZV9zZWxlY3Rpb24nLFxuICAgIHRhZzogJ01hcmtldCBQcm9ibGVtJyxcbiAgICB0aXRsZTogJ0FkdmVyc2UgU2VsZWN0aW9uIChcIk1hcmtldCBmb3IgTGVtb25zXCIpJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ1doZW4gYnV5ZXJzIGNhbm5vdCB0ZWxsIGdvb2QgY2FycyAoXCJwZWFjaGVzXCIpIGZyb20gYmFkIGNhcnMgKFwibGVtb25zXCIpLCB0aGV5IHJlZnVzZSB0byBwYXkgdG9wIGRvbGxhci4gT3duZXJzIG9mIGdyZWF0IGNhcnMgbGVhdmUgdGhlIG1hcmtldCBiZWNhdXNlIG9mZmVycyBhcmUgdG9vIGxvd1x1MjAxNGxlYXZpbmcgbW9zdGx5IGxlbW9ucyBiZWhpbmQhJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnRWNvbm9taXN0IEdlb3JnZSBBa2VybG9mIHdvbiBhIE5vYmVsIFByaXplIGZvciBleHBsYWluaW5nIHRoaXMgZXhhY3QgcGF0dGVybi4gV2l0aG91dCB0cnVzdCwgd2hvbGUgbWFya2V0cyBjYW4gc2hyaW5rIG9yIGNvbGxhcHNlIGV2ZW4gd2hlbiBob25lc3QgYnV5ZXJzIGFuZCBzZWxsZXJzIHdhbnQgdG8gdHJhZGUuJyxcbiAgfSxcbiAgcXVhbGl0eV9zaWduYWxpbmc6IHtcbiAgICBpZDogJ3F1YWxpdHlfc2lnbmFsaW5nJyxcbiAgICB0YWc6ICdUcnVzdCBCdWlsZGVyJyxcbiAgICB0aXRsZTogJ0NyZWRpYmxlIFF1YWxpdHkgU2lnbmFsaW5nJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0EgcXVhbGl0eSBzaWduYWwgaXMgdHJ1c3R3b3J0aHkgcHJvb2YgdGhhdCBhIHByb2R1Y3QgcmVhbGx5IGlzIGdvb2QuIFlvdXIgSW5kZXBlbmRlbnQgTWVjaGFuaWMgU2VhbCBwcm92ZXMgYSBjYXIgcGFzc2VkIGluc3BlY3Rpb24sIHNvIGJ1eWVycyBoYXBwaWx5IHBheSBhIGhpZ2hlciB2ZXJpZmllZCBwcmljZSEnLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdDZXJ0aWZpZWQgUHJlLU93bmVkIChDUE8pIGNhciBwcm9ncmFtcywgc2FmZXR5IGxhYmVscyBvbiBiaWtlIGhlbG1ldHMsIGFuZCBpbmRlcGVuZGVudCByZXN0YXVyYW50IGhlYWx0aCBncmFkZXMgYXJlIGFsbCBjcmVkaWJsZSBzaWduYWxzIHRoYXQgaGVscCBidXllcnMgc2hvcCB3aXRoIGNvbmZpZGVuY2UuJyxcbiAgfSxcbiAgd2FycmFudHk6IHtcbiAgICBpZDogJ3dhcnJhbnR5JyxcbiAgICB0YWc6ICdOZXcgVG9vbCBVbmxvY2tlZCBcdTIwMTQgRGF5IDInLFxuICAgIHRpdGxlOiAnTW9uZXktQmFjayBHdWFyYW50ZWUgKFdhcnJhbnR5KScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdBIHdhcnJhbnR5IHByb21pc2VzIGJ1eWVycyB0aGVpciBtb25leSBiYWNrIGlmIGEgaGlkZGVuIGZsYXcgYnJlYWtzIHRoZSBjYXIuIEJlY2F1c2Ugb2ZmZXJpbmcgYSB3YXJyYW50eSBpcyBleHBlbnNpdmUgZm9yIGJhZCBjYXJzLCBpdCBhY3RzIGFzIGEgc3Ryb25nIHNpZ25hbCB0aGF0IGEgY2FyIGlzIHRydWx5IGhlYWx0aHkhJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnSWYgeW91IGNlcnRpZnkgYSBsZW1vbiB3aXRoIGEgd2FycmFudHksIHlvdSBtdXN0IHBheSBhIGJpZyByZWZ1bmQgcGVuYWx0eVx1MjAxNGp1c3QgbGlrZSByZWFsIGRlYWxlcnNoaXBzIGFuZCBicmFuZHMgdGhhdCBzdGFuZCBiZWhpbmQgMzAtZGF5IHJldHVybiBndWFyYW50ZWVzLicsXG4gIH0sXG4gIGVzY3Jvd19tb3JhbF9oYXphcmQ6IHtcbiAgICBpZDogJ2VzY3Jvd19tb3JhbF9oYXphcmQnLFxuICAgIHRhZzogJ05ldyBUb29sIFVubG9ja2VkIFx1MjAxNCBEYXkgMycsXG4gICAgdGl0bGU6ICdNb3JhbCBIYXphcmQgJiBFc2Nyb3cgUHJvdGVjdGlvbicsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdNb3JhbCBoYXphcmQgaGFwcGVucyB3aGVuIHNvbWVvbmUgdGFrZXMgcmlza3kgc2hvcnRjdXRzIGFmdGVyIGEgZGVhbCBpcyBzaWduZWRcdTIwMTRsaWtlIGEgc25lYWt5IHNlbGxlciBzd2FwcGluZyBvdXQgZ29vZCB0aXJlcyBiZWZvcmUgaGFuZGluZyBvdmVyIHRoZSBrZXlzLiBFc2Nyb3cgaG9sZHMgdGhlIGJ1eWVyXFwncyBtb25leSBzYWZlbHkgdW50aWwgZmluYWwgZGVsaXZlcnkgcGFzc2VzIScsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ09ubGluZSBtYXJrZXRwbGFjZXMgYW5kIGhvbWUgYnV5ZXJzIHVzZSBlc2Nyb3cgYWNjb3VudHMgdG8gaG9sZCBwYXltZW50IHVudGlsIHRoZSBpdGVtIGFycml2ZXMgYXMgcHJvbWlzZWQsIGtlZXBpbmcgYm90aCBzaWRlcyBob25lc3QuJyxcbiAgfSxcbiAgZXhwYW5zaW9uX2JheToge1xuICAgIGlkOiAnZXhwYW5zaW9uX2JheScsXG4gICAgdGFnOiAnUGxhemEgVXBncmFkZSBBdmFpbGFibGUnLFxuICAgIHRpdGxlOiAnU3BlY2lhbGl6ZWQgSGVhdnkgTWFjaGluZXJ5IEJheScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdIaWdoLXZhbHVlIGNvbW1lcmNpYWwgdHJ1Y2tzIGFuZCB3b3JrIHJpZ3MgY29zdCBtdWNoIG1vcmUgdGhhbiBldmVyeWRheSBzZWRhbnMsIHNvIGluZm9ybWF0aW9uIGdhcHMgYXJlIGV2ZW4gc2NhcmllciBmb3IgYnV5ZXJzLiBVbmxvY2tpbmcgYSBzcGVjaWFsaXplZCBiYXkgYnJpbmdzIHRvcC10aWVyIGNvbW1lcmNpYWwgc2VsbGVycyB0byB5b3VyIHBsYXphIScsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ1JlYWwtd29ybGQgaGVhdnkgZXF1aXBtZW50IGF1Y3Rpb25zIHVzZSBjZXJ0aWZpZWQgaGVhdnktZHV0eSBpbnNwZWN0b3JzIHRvIHZlcmlmeSBoeWRyYXVsaWNzLCBmcmFtZXMsIGFuZCBzZXJ2aWNlIGxvZ3MgYmVmb3JlIGNvbnN0cnVjdGlvbiBjb21wYW5pZXMgYmlkIHRlbnMgb2YgdGhvdXNhbmRzIG9mIGRvbGxhcnMuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwW10gPSBbXG4gIHtcbiAgICBzdGVwTnVtOiAxLFxuICAgIHRpdGxlOiAnU3RlcCAxOiBVbmNvdmVyIEhpZGRlbiBJbmZvJyxcbiAgICBib2R5OiAnUmlnaHQgbm93IGJ1eWVycyBmZWFyIGhpZGRlbiBcImxlbW9ucyxcIiBzbyB0aGV5IG9ubHkgb2ZmZXIgYSBsb3cgcHJpY2UuIENsaWNrIFwiU2NhbiAoJDM1KVwiIG9uIHRoZSBEaWFnbm9zdGljIFNjYW5uZXIgdG8gY2hlY2sgdGhpcyBjYXJcXCdzIGhpZGRlbiBlbmdpbmUgYW5kIGJyYWtlcyEnLFxuICAgIGhpZ2hsaWdodElkOiAnYnRuLXNjYW4nLFxuICAgIHJlcXVpcmVBY3Rpb246IHRydWUsXG4gIH0sXG4gIHtcbiAgICBzdGVwTnVtOiAyLFxuICAgIHRpdGxlOiAnU3RlcCAyOiBDaGVjayB0aGUgUmVzdCBvZiB0aGUgU3RvcnknLFxuICAgIGJvZHk6ICdHcmVhdCBzY2FuISBBIHNoaW55IGVuZ2luZSBjYW4gc3RpbGwgaGlkZSBhIGJlbnQgZnJhbWUgb3Igcm9sbGVkLWJhY2sgb2RvbWV0ZXIuIFRyeSB0aGUgXCJIaXN0b3J5IFJlcG9ydCAoJDQ1KVwiIHRvIHZlcmlmeSBtaWxlYWdlIGFuZCBhY2NpZGVudHMuJyxcbiAgICBoaWdobGlnaHRJZDogJ2J0bi1oaXN0b3J5JyxcbiAgICByZXF1aXJlQWN0aW9uOiB0cnVlLFxuICB9LFxuICB7XG4gICAgc3RlcE51bTogMyxcbiAgICB0aXRsZTogJ1N0ZXAgMzogV2F0Y2ggdGhlIFByaWNlIE1ldGVyJyxcbiAgICBib2R5OiAnVGhpcyBzZWRhbiBpcyBhIGhlYWx0aHkgXCJwZWFjaFwiISBMb29rIGF0IHRoZSBMaXZlIFByaWNlIE1ldGVyOiBpc3N1aW5nIHlvdXIgVmVyaWZpZWQgU2VhbCByYWlzZXMgYnV5ZXIgd2lsbGluZ25lc3MtdG8tcGF5IGFuZCBlYXJucyB5b3UgYSBjZXJ0aWZpY2F0aW9uIGZlZS4nLFxuICAgIGhpZ2hsaWdodElkOiAnYnRuLWNlcnRpZnknLFxuICAgIHJlcXVpcmVBY3Rpb246IGZhbHNlLFxuICB9LFxuICB7XG4gICAgc3RlcE51bTogNCxcbiAgICB0aXRsZTogJ1N0ZXAgNDogU3RhbXAgWW91ciBGaXJzdCBTZWFsIScsXG4gICAgYm9keTogJ0NsaWNrIFwiQ0VSVElGWSAmIFNUQU1QXCIgdG8gaXNzdWUgYW4gSW5kZXBlbmRlbnQgTWVjaGFuaWMgQ2VydGlmaWNhdGUuIChJZiB5b3UgZXZlciBmaW5kIGEgaGlkZGVuIGZsYXcgb24gYSBmdXR1cmUgY2FyLCBjbGljayBcIlJFSkVDVCBMRU1PTlwiIGluc3RlYWQhKScsXG4gICAgaGlnaGxpZ2h0SWQ6ICdidG4tY2VydGlmeScsXG4gICAgcmVxdWlyZUFjdGlvbjogdHJ1ZSxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgRUNPTl9DT05DRVBUUywgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuLi9kYXRhL2NvbmNlcHRzJztcbmltcG9ydCB7IGNvbXB1dGVQcmljZU1ldHJpY3MsIGdldFRvb2xDb3N0LCBnZXRUcnVzdFRpZXJMYWJlbCB9IGZyb20gJy4uL2RhdGEvdmVoaWNsZXMnO1xuaW1wb3J0IHsgQ29uY2VwdEVudHJ5LCBHYW1lU3RhdGVTbmFwc2hvdCwgVG9vbEtleSwgVmVoaWNsZURhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVUlBY3Rpb25zIHtcbiAgb25TdGFydEdhbWU6ICgpID0+IHZvaWQ7XG4gIG9uSW5zcGVjdFRvb2w6ICh0b29sOiBUb29sS2V5KSA9PiB2b2lkO1xuICBvblRvZ2dsZVdhcnJhbnR5OiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZUVzY3JvdzogKCkgPT4gdm9pZDtcbiAgb25VbmxvY2tFeHBhbnNpb246ICgpID0+IHZvaWQ7XG4gIG9uRGVjaWRlOiAoZGVjaXNpb246ICdjZXJ0aWZ5JyB8ICdyZWplY3QnKSA9PiB2b2lkO1xuICBvbk5leHRWZWhpY2xlOiAoKSA9PiB2b2lkO1xuICBvblR1dG9yaWFsTmV4dDogKCkgPT4gdm9pZDtcbiAgb25UdXRvcmlhbFNraXA6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYm9vbGVhbjtcbiAgb25SZXN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvbkNvbnRpbnVlRW5kbGVzczogKCkgPT4gdm9pZDtcbiAgb25VaUNsaWNrOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIE91dGNvbWVEaXNwbGF5IHtcbiAgaXNHb29kOiBib29sZWFuO1xuICBoZWFkbGluZTogc3RyaW5nO1xuICBib2R5OiBzdHJpbmc7XG4gIGRlbHRhczogQXJyYXk8eyBsYWJlbDogc3RyaW5nOyBwb3NpdGl2ZTogYm9vbGVhbiB9Pjtcbn1cblxuY29uc3QgRVhQQU5TSU9OX0NPU1QgPSA0MjA7XG5jb25zdCBFWFBBTlNJT05fVFJVU1RfUkVRID0gNTU7XG5cbmV4cG9ydCBjbGFzcyBPdmVybGF5VUkge1xuICBwcml2YXRlIGFjdGlvbnM6IFVJQWN0aW9ucztcbiAgcHJpdmF0ZSBjb25jZXB0UXVldWU6IENvbmNlcHRFbnRyeVtdID0gW107XG4gIHByaXZhdGUgYWN0aXZlQ29uY2VwdDogQ29uY2VwdEVudHJ5IHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoYWN0aW9uczogVUlBY3Rpb25zKSB7XG4gICAgdGhpcy5hY3Rpb25zID0gYWN0aW9ucztcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnBvcHVsYXRlR2xvc3NhcnkoKTtcbiAgfVxuXG4gIHByaXZhdGUgZWw8VCBleHRlbmRzIEhUTUxFbGVtZW50PihpZDogc3RyaW5nKTogVCB7XG4gICAgcmV0dXJuIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKSBhcyBUO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuZWwoJ2J0bi1zdGFydC1nYW1lJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmFjdGlvbnMub25TdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWwoJ2J0bi1zY2FuJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFjdGlvbnMub25JbnNwZWN0VG9vbCgnc2Nhbm5lcicpKTtcbiAgICB0aGlzLmVsKCdidG4tdGVzdGRyaXZlJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFjdGlvbnMub25JbnNwZWN0VG9vbCgndGVzdGRyaXZlJykpO1xuICAgIHRoaXMuZWwoJ2J0bi1oaXN0b3J5JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFjdGlvbnMub25JbnNwZWN0VG9vbCgnaGlzdG9yeScpKTtcblxuICAgIHRoaXMuZWwoJ2J0bi10b2dnbGUtd2FycmFudHknKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWN0aW9ucy5vblRvZ2dsZVdhcnJhbnR5KCkpO1xuICAgIHRoaXMuZWwoJ2J0bi10b2dnbGUtZXNjcm93JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFjdGlvbnMub25Ub2dnbGVFc2Nyb3coKSk7XG4gICAgdGhpcy5lbCgnZXhwYW5zaW9uLWJ0bicpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hY3Rpb25zLm9uVW5sb2NrRXhwYW5zaW9uKCkpO1xuXG4gICAgdGhpcy5lbCgnYnRuLWNlcnRpZnknKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWN0aW9ucy5vbkRlY2lkZSgnY2VydGlmeScpKTtcbiAgICB0aGlzLmVsKCdidG4tcmVqZWN0JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFjdGlvbnMub25EZWNpZGUoJ3JlamVjdCcpKTtcbiAgICB0aGlzLmVsKCdidG4tbmV4dC12ZWhpY2xlJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFjdGlvbnMub25OZXh0VmVoaWNsZSgpKTtcblxuICAgIHRoaXMuZWwoJ2J0bi10dXQtbmV4dCcpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hY3Rpb25zLm9uVHV0b3JpYWxOZXh0KCkpO1xuICAgIHRoaXMuZWwoJ2J0bi10dXQtc2tpcCcpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hY3Rpb25zLm9uVHV0b3JpYWxTa2lwKCkpO1xuXG4gICAgdGhpcy5lbCgnYnRuLWNvbmNlcHQtb2snKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYWN0aW9ucy5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMuY2xvc2VDb25jZXB0TW9kYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWwoJ2J0bi1nbG9zc2FyeScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hY3Rpb25zLm9uVWlDbGljaygpO1xuICAgICAgdGhpcy5lbCgnZ2xvc3NhcnktbW9kYWwnKS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9KTtcbiAgICB0aGlzLmVsKCdidG4tZ2xvc3NhcnktY2xvc2UnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYWN0aW9ucy5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMuZWwoJ2dsb3NzYXJ5LW1vZGFsJykuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsKCdidG4tbXV0ZScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmFjdGlvbnMub25Ub2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmVsKCdidG4tbXV0ZScpLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU291bmQ6IE9mZicgOiAnU291bmQ6IE9uJztcbiAgICB9KTtcblxuICAgIHRoaXMuZWwoJ2J0bi1yZXN0YXJ0LWdhbWUnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWN0aW9ucy5vblJlc3RhcnQoKSk7XG4gICAgdGhpcy5lbCgnYnRuLWNvbnRpbnVlLWVuZGxlc3MnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWN0aW9ucy5vbkNvbnRpbnVlRW5kbGVzcygpKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9wdWxhdGVHbG9zc2FyeSgpOiB2b2lkIHtcbiAgICBjb25zdCBsaXN0ID0gdGhpcy5lbCgnZ2xvc3NhcnktbGlzdCcpO1xuICAgIGxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBjIG9mIE9iamVjdC52YWx1ZXMoRUNPTl9DT05DRVBUUykpIHtcbiAgICAgIGNvbnN0IGRpdiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgZGl2LmNsYXNzTmFtZSA9ICdnbG9zc2FyeS1pdGVtJztcbiAgICAgIGRpdi5pbm5lckhUTUwgPSBgPGg0PiR7Yy50aXRsZX08L2g0PjxwPiR7Yy5kZWZpbml0aW9ufTwvcD48cCBzdHlsZT1cIm1hcmdpbi10b3A6NHB4O2NvbG9yOiMxNDU1NTA7XCI+PHN0cm9uZz5SZWFsIGxpZmU6PC9zdHJvbmc+ICR7Yy5yZWFsV29ybGR9PC9wPmA7XG4gICAgICBsaXN0LmFwcGVuZENoaWxkKGRpdik7XG4gICAgfVxuICB9XG5cbiAgcXVldWVDb25jZXB0UG9wdXAoY29uY2VwdElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBlbnRyeSA9IEVDT05fQ09OQ0VQVFNbY29uY2VwdElkXTtcbiAgICBpZiAoIWVudHJ5KSByZXR1cm47XG4gICAgaWYgKHRoaXMuYWN0aXZlQ29uY2VwdD8uaWQgPT09IGVudHJ5LmlkIHx8IHRoaXMuY29uY2VwdFF1ZXVlLnNvbWUoKGMpID0+IGMuaWQgPT09IGVudHJ5LmlkKSkge1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmNvbmNlcHRRdWV1ZS5wdXNoKGVudHJ5KTtcbiAgICBpZiAoIXRoaXMuYWN0aXZlQ29uY2VwdCkge1xuICAgICAgdGhpcy5zaG93TmV4dENvbmNlcHQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dOZXh0Q29uY2VwdCgpOiB2b2lkIHtcbiAgICBjb25zdCBuZXh0ID0gdGhpcy5jb25jZXB0UXVldWUuc2hpZnQoKSB8fCBudWxsO1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IG5leHQ7XG4gICAgY29uc3QgbW9kYWwgPSB0aGlzLmVsKCdjb25jZXB0LW1vZGFsJyk7XG4gICAgaWYgKCFuZXh0KSB7XG4gICAgICBtb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5lbCgnY29uY2VwdC10YWcnKS50ZXh0Q29udGVudCA9IG5leHQudGFnO1xuICAgIHRoaXMuZWwoJ2NvbmNlcHQtdGl0bGUnKS50ZXh0Q29udGVudCA9IG5leHQudGl0bGU7XG4gICAgdGhpcy5lbCgnY29uY2VwdC1kZWYnKS50ZXh0Q29udGVudCA9IG5leHQuZGVmaW5pdGlvbjtcbiAgICB0aGlzLmVsKCdjb25jZXB0LXJlYWwnKS50ZXh0Q29udGVudCA9IG5leHQucmVhbFdvcmxkO1xuICAgIG1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbG9zZUNvbmNlcHRNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZUNvbmNlcHQgPSBudWxsO1xuICAgIHRoaXMuc2hvd05leHRDb25jZXB0KCk7XG4gIH1cblxuICBzZXRNdXRlTGFiZWwobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmVsKCdidG4tbXV0ZScpLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU291bmQ6IE9mZicgOiAnU291bmQ6IE9uJztcbiAgfVxuXG4gIHJlbmRlcihzdGF0ZTogR2FtZVN0YXRlU25hcHNob3QsIHZlaGljbGU6IFZlaGljbGVEYXRhIHwgbnVsbCwgb3V0Y29tZTogT3V0Y29tZURpc3BsYXkgfCBudWxsKTogdm9pZCB7XG4gICAgY29uc3Qgb25UaXRsZSA9IHN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICBjb25zdCBvblBsYXlpbmcgPSBzdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJztcblxuICAgIHRoaXMuZWwoJ3RpdGxlLW1vZGFsJykuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIW9uVGl0bGUpO1xuICAgIHRoaXMuZWwoJ2h1ZC1iYXInKS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBvblRpdGxlKTtcbiAgICB0aGlzLmVsKCdwbGF5LXdvcmtzcGFjZScpLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIG9uVGl0bGUpO1xuXG4gICAgaWYgKG9uVGl0bGUpIHtcbiAgICAgIHRoaXMuZWwoJ2VuZC1tb2RhbCcpLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5lbCgnY29uY2VwdC1tb2RhbCcpLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBUb3AgSFVEXG4gICAgdGhpcy5lbCgnaHVkLWRheScpLnRleHRDb250ZW50ID0gU3RyaW5nKHN0YXRlLmRheSk7XG4gICAgdGhpcy5lbCgnaHVkLXRydXN0LXZhbCcpLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzdGF0ZS5tYXJrZXRUcnVzdCl9JWA7XG4gICAgdGhpcy5lbCgnaHVkLXRydXN0LXRpZXInKS50ZXh0Q29udGVudCA9IGdldFRydXN0VGllckxhYmVsKHN0YXRlLm1hcmtldFRydXN0KTtcbiAgICB0aGlzLmVsKCdodWQtdHJ1c3QtZmlsbCcpLnN0eWxlLndpZHRoID0gYCR7TWF0aC5tYXgoMiwgTWF0aC5taW4oMTAwLCBzdGF0ZS5tYXJrZXRUcnVzdCkpfSVgO1xuICAgIHRoaXMuZWwoJ2h1ZC1mdW5kcycpLnRleHRDb250ZW50ID0gYCQke01hdGgucm91bmQoc3RhdGUuZnVuZHMpfWA7XG4gICAgdGhpcy5lbCgnaHVkLXJlcCcpLnRleHRDb250ZW50ID0gU3RyaW5nKE1hdGgucm91bmQoc3RhdGUucmVwdXRhdGlvbikpO1xuXG4gICAgLy8gQmF5IHN0YXR1cyBjaGlwXG4gICAgdGhpcy5lbCgnYmF5LWxhYmVsJykudGV4dENvbnRlbnQgPSBzdGF0ZS5leHBhbnNpb25VbmxvY2tlZFxuICAgICAgPyAnU3RhbmRhcmQgKyBIZWF2eSBNYWNoaW5lcnkgQmF5cydcbiAgICAgIDogJ1N0YW5kYXJkIEluc3BlY3Rpb24gQmF5JztcbiAgICB0aGlzLmVsKCdiYXktcXVldWUtbGFiZWwnKS50ZXh0Q29udGVudCA9IGBWZWhpY2xlICR7c3RhdGUudmVoaWNsZUluZGV4SW5EYXkgKyAxfSBvZiAke3N0YXRlLnZlaGljbGVzUGVyRGF5fWA7XG5cbiAgICAvLyBUdXRvcmlhbCBiYW5uZXJcbiAgICB0aGlzLnJlbmRlclR1dG9yaWFsKHN0YXRlKTtcblxuICAgIGlmICh2ZWhpY2xlKSB7XG4gICAgICB0aGlzLnJlbmRlclZlaGljbGVEZXNrKHN0YXRlLCB2ZWhpY2xlLCBvdXRjb21lKTtcbiAgICB9XG5cbiAgICAvLyBWaWN0b3J5IC8gR2FtZSBPdmVyIE1vZGFsXG4gICAgaWYgKCFvblBsYXlpbmcpIHtcbiAgICAgIHRoaXMucmVuZGVyRW5kTW9kYWwoc3RhdGUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVsKCdlbmQtbW9kYWwnKS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclR1dG9yaWFsKHN0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdCk6IHZvaWQge1xuICAgIC8vIENsZWFyIHByZXZpb3VzIHB1bHNlIGhpZ2hsaWdodHNcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKCcucHVsc2UtaGlnaGxpZ2h0JykuZm9yRWFjaCgoZWwpID0+IGVsLmNsYXNzTGlzdC5yZW1vdmUoJ3B1bHNlLWhpZ2hsaWdodCcpKTtcblxuICAgIGNvbnN0IGJhbm5lciA9IHRoaXMuZWwoJ3R1dG9yaWFsLWJhbm5lcicpO1xuICAgIGlmIChzdGF0ZS50dXRvcmlhbFN0ZXAgPCAwIHx8IHN0YXRlLnR1dG9yaWFsU3RlcCA+PSBUVVRPUklBTF9TVEVQUy5sZW5ndGggfHwgc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHtcbiAgICAgIGJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbc3RhdGUudHV0b3JpYWxTdGVwXTtcbiAgICBiYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5lbCgndHV0LXN0ZXAtYmFkZ2UnKS50ZXh0Q29udGVudCA9IGBUdXRvcmlhbCAke3N0ZXAuc3RlcE51bX0gb2YgJHtUVVRPUklBTF9TVEVQUy5sZW5ndGh9YDtcbiAgICB0aGlzLmVsKCd0dXQtdGl0bGUnKS50ZXh0Q29udGVudCA9IHN0ZXAudGl0bGU7XG4gICAgdGhpcy5lbCgndHV0LWJvZHknKS50ZXh0Q29udGVudCA9IHN0ZXAuYm9keTtcblxuICAgIGNvbnN0IG5leHRCdG4gPSB0aGlzLmVsKCdidG4tdHV0LW5leHQnKTtcbiAgICBuZXh0QnRuLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHN0ZXAucmVxdWlyZUFjdGlvbik7XG5cbiAgICBpZiAoc3RlcC5oaWdobGlnaHRJZCkge1xuICAgICAgY29uc3QgdGFyZ2V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoc3RlcC5oaWdobGlnaHRJZCk7XG4gICAgICBpZiAodGFyZ2V0KSB0YXJnZXQuY2xhc3NMaXN0LmFkZCgncHVsc2UtaGlnaGxpZ2h0Jyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJWZWhpY2xlRGVzayhcbiAgICBzdGF0ZTogR2FtZVN0YXRlU25hcHNob3QsXG4gICAgdmVoaWNsZTogVmVoaWNsZURhdGEsXG4gICAgb3V0Y29tZTogT3V0Y29tZURpc3BsYXkgfCBudWxsXG4gICk6IHZvaWQge1xuICAgIHRoaXMuZWwoJ3ZlaC1uYW1lJykudGV4dENvbnRlbnQgPSB2ZWhpY2xlLm5hbWU7XG4gICAgdGhpcy5lbCgndmVoLXNlbGxlcicpLnRleHRDb250ZW50ID0gYFNlbGxlcjogJHt2ZWhpY2xlLnNlbGxlck5hbWV9IFx1MjAyMiAke3ZlaGljbGUudmlzaWJsZVRyYWl0fWA7XG4gICAgY29uc3QgY2xhc3NCYWRnZSA9IHRoaXMuZWwoJ3ZlaC1jbGFzcycpO1xuICAgIGNsYXNzQmFkZ2UudGV4dENvbnRlbnQgPSB2ZWhpY2xlLnZlaGljbGVDbGFzcztcbiAgICBjbGFzc0JhZGdlLmNsYXNzTGlzdC50b2dnbGUoJ2hlYXZ5JywgdmVoaWNsZS5pc0hlYXZ5KTtcblxuICAgIHRoaXMuZWwoJ3ZlaC1xdW90ZScpLnRleHRDb250ZW50ID0gdmVoaWNsZS5zZWxsZXJRdW90ZTtcblxuICAgIC8vIExpdmUgUHJpY2UgTWV0ZXJcbiAgICBjb25zdCBtZXRyaWNzID0gY29tcHV0ZVByaWNlTWV0cmljcyhcbiAgICAgIHZlaGljbGUsXG4gICAgICBzdGF0ZS5tYXJrZXRUcnVzdCxcbiAgICAgIHN0YXRlLndhcnJhbnR5VW5sb2NrZWQgJiYgc3RhdGUud2FycmFudHlBY3RpdmUsXG4gICAgICBzdGF0ZS5lc2Nyb3dVbmxvY2tlZCAmJiBzdGF0ZS5lc2Nyb3dBY3RpdmVcbiAgICApO1xuICAgIHRoaXMuZWwoJ2h1ZC1wcmljZS1tdWx0JykudGV4dENvbnRlbnQgPSBgJHttZXRyaWNzLmJ1eWVyTXVsdFBjdH0lYDtcbiAgICB0aGlzLmVsKCdwcmljZS1zaWduYWwtYm9udXMnKS50ZXh0Q29udGVudCA9IG1ldHJpY3Muc2lnbmFsQm9udXNMYWJlbDtcbiAgICB0aGlzLmVsKCdwcmljZS11bnZlcmlmaWVkJykudGV4dENvbnRlbnQgPSBgJCR7bWV0cmljcy51bnZlcmlmaWVkUHJpY2UudG9Mb2NhbGVTdHJpbmcoKX1gO1xuICAgIHRoaXMuZWwoJ3ByaWNlLXZlcmlmaWVkJykudGV4dENvbnRlbnQgPSBgJCR7bWV0cmljcy52ZXJpZmllZFByaWNlLnRvTG9jYWxlU3RyaW5nKCl9YDtcblxuICAgIGNvbnN0IG1heFNjYWxlID0gdmVoaWNsZS50cnVlVmFsdWUgKiAxLjM4O1xuICAgIGNvbnN0IGJhc2VQY3QgPSBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoKG1ldHJpY3MudW52ZXJpZmllZFByaWNlIC8gbWF4U2NhbGUpICogMTAwKSk7XG4gICAgY29uc3QgdmVyUGN0ID0gTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKChtZXRyaWNzLnZlcmlmaWVkUHJpY2UgLyBtYXhTY2FsZSkgKiAxMDApKTtcbiAgICB0aGlzLmVsKCdwcmljZS1iYXItYmFzZScpLnN0eWxlLndpZHRoID0gYCR7YmFzZVBjdH0lYDtcbiAgICB0aGlzLmVsKCdwcmljZS1iYXItdmVyaWZpZWQnKS5zdHlsZS53aWR0aCA9IGAke3ZlclBjdH0lYDtcblxuICAgIC8vIEluc3BlY3Rpb24gVG9vbHNcbiAgICBjb25zdCB0b29sRGVmczogQXJyYXk8eyBrZXk6IFRvb2xLZXk7IGNhcmRJZDogc3RyaW5nOyBidG5JZDogc3RyaW5nOyBmaW5kSWQ6IHN0cmluZzsgdmVyYjogc3RyaW5nOyBoaWRkZW5UZXh0OiBzdHJpbmcgfT4gPSBbXG4gICAgICB7XG4gICAgICAgIGtleTogJ3NjYW5uZXInLFxuICAgICAgICBjYXJkSWQ6ICd0b29sLWNhcmQtc2Nhbm5lcicsXG4gICAgICAgIGJ0bklkOiAnYnRuLXNjYW4nLFxuICAgICAgICBmaW5kSWQ6ICdmaW5kaW5nLXNjYW5uZXInLFxuICAgICAgICB2ZXJiOiAnU2NhbicsXG4gICAgICAgIGhpZGRlblRleHQ6ICdIaWRkZW46IEVuZ2luZSAmIEJyYWtlcyBjb25kaXRpb24gdW5rbm93bi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAga2V5OiAndGVzdGRyaXZlJyxcbiAgICAgICAgY2FyZElkOiAndG9vbC1jYXJkLXRlc3Rkcml2ZScsXG4gICAgICAgIGJ0bklkOiAnYnRuLXRlc3Rkcml2ZScsXG4gICAgICAgIGZpbmRJZDogJ2ZpbmRpbmctdGVzdGRyaXZlJyxcbiAgICAgICAgdmVyYjogJ0RyaXZlJyxcbiAgICAgICAgaGlkZGVuVGV4dDogJ0hpZGRlbjogRnJhbWUgJiBUcmFuc21pc3Npb24gdW5rbm93bi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAga2V5OiAnaGlzdG9yeScsXG4gICAgICAgIGNhcmRJZDogJ3Rvb2wtY2FyZC1oaXN0b3J5JyxcbiAgICAgICAgYnRuSWQ6ICdidG4taGlzdG9yeScsXG4gICAgICAgIGZpbmRJZDogJ2ZpbmRpbmctaGlzdG9yeScsXG4gICAgICAgIHZlcmI6ICdSZXBvcnQnLFxuICAgICAgICBoaWRkZW5UZXh0OiAnSGlkZGVuOiBNaWxlYWdlICYgQWNjaWRlbnQgbG9nIHVua25vd24uJyxcbiAgICAgIH0sXG4gICAgXTtcblxuICAgIGZvciAoY29uc3QgdGQgb2YgdG9vbERlZnMpIHtcbiAgICAgIGNvbnN0IGNhcmQgPSB0aGlzLmVsKHRkLmNhcmRJZCk7XG4gICAgICBjb25zdCBidG4gPSB0aGlzLmVsPEhUTUxCdXR0b25FbGVtZW50Pih0ZC5idG5JZCk7XG4gICAgICBjb25zdCBmaW5kRWwgPSB0aGlzLmVsKHRkLmZpbmRJZCk7XG4gICAgICBjb25zdCBjb3N0ID0gZ2V0VG9vbENvc3QodGQua2V5LCB2ZWhpY2xlLmlzSGVhdnkpO1xuICAgICAgY29uc3QgaXNSZXYgPSB2ZWhpY2xlLnJldmVhbGVkW3RkLmtleV07XG5cbiAgICAgIGNhcmQuY2xhc3NMaXN0LnJlbW92ZSgncmV2ZWFsZWQtZ29vZCcsICdyZXZlYWxlZC13YXJuJywgJ3JldmVhbGVkLWJhZCcpO1xuICAgICAgaWYgKGlzUmV2KSB7XG4gICAgICAgIGNvbnN0IGF0dHIgPSB2ZWhpY2xlLmF0dHJpYnV0ZXNbdGQua2V5XTtcbiAgICAgICAgY2FyZC5jbGFzc0xpc3QuYWRkKGByZXZlYWxlZC0ke2F0dHIucmF0aW5nfWApO1xuICAgICAgICBidG4udGV4dENvbnRlbnQgPSAnQ2hlY2tlZCc7XG4gICAgICAgIGJ0bi5kaXNhYmxlZCA9IHRydWU7XG4gICAgICAgIGNvbnN0IHRhZ1RleHQgPSBhdHRyLnJhdGluZyA9PT0gJ2dvb2QnID8gJ1BBU1MnIDogYXR0ci5yYXRpbmcgPT09ICd3YXJuJyA/ICdNSU5PUicgOiAnRkxBVyc7XG4gICAgICAgIGZpbmRFbC5pbm5lckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJzdGF0dXMtcGlsbCAke2F0dHIucmF0aW5nfVwiPiR7dGFnVGV4dH08L3NwYW4+JHthdHRyLnN1bW1hcnl9YDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGJ0bi50ZXh0Q29udGVudCA9IGAke3RkLnZlcmJ9ICgkJHtjb3N0fSlgO1xuICAgICAgICBidG4uZGlzYWJsZWQgPSBCb29sZWFuKG91dGNvbWUpIHx8IHN0YXRlLmZ1bmRzIDwgY29zdDtcbiAgICAgICAgZmluZEVsLnRleHRDb250ZW50ID0gdGQuaGlkZGVuVGV4dDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTaWduYWxzOiBXYXJyYW50eSAmIEVzY3Jvd1xuICAgIGNvbnN0IHdhckJ0biA9IHRoaXMuZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tdG9nZ2xlLXdhcnJhbnR5Jyk7XG4gICAgY29uc3Qgd2FyU3RhdGUgPSB0aGlzLmVsKCd3YXJyYW50eS1zdGF0ZScpO1xuICAgIHdhckJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdsb2NrZWQnLCAhc3RhdGUud2FycmFudHlVbmxvY2tlZCk7XG4gICAgd2FyQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHN0YXRlLndhcnJhbnR5VW5sb2NrZWQgJiYgc3RhdGUud2FycmFudHlBY3RpdmUpO1xuICAgIHdhckJ0bi5kaXNhYmxlZCA9ICFzdGF0ZS53YXJyYW50eVVubG9ja2VkIHx8IEJvb2xlYW4ob3V0Y29tZSk7XG4gICAgd2FyU3RhdGUudGV4dENvbnRlbnQgPSAhc3RhdGUud2FycmFudHlVbmxvY2tlZCA/ICdEYXkgMicgOiBzdGF0ZS53YXJyYW50eUFjdGl2ZSA/ICdPTicgOiAnT0ZGJztcblxuICAgIGNvbnN0IGVzY0J0biA9IHRoaXMuZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tdG9nZ2xlLWVzY3JvdycpO1xuICAgIGNvbnN0IGVzY1N0YXRlID0gdGhpcy5lbCgnZXNjcm93LXN0YXRlJyk7XG4gICAgZXNjQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2xvY2tlZCcsICFzdGF0ZS5lc2Nyb3dVbmxvY2tlZCk7XG4gICAgZXNjQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHN0YXRlLmVzY3Jvd1VubG9ja2VkICYmIHN0YXRlLmVzY3Jvd0FjdGl2ZSk7XG4gICAgZXNjQnRuLmRpc2FibGVkID0gIXN0YXRlLmVzY3Jvd1VubG9ja2VkIHx8IEJvb2xlYW4ob3V0Y29tZSk7XG4gICAgZXNjU3RhdGUudGV4dENvbnRlbnQgPSAhc3RhdGUuZXNjcm93VW5sb2NrZWQgPyAnRGF5IDMnIDogc3RhdGUuZXNjcm93QWN0aXZlID8gJ09OJyA6ICdPRkYnO1xuXG4gICAgLy8gRXhwYW5zaW9uIEJheSBidXR0b25cbiAgICBjb25zdCBleHBCdG4gPSB0aGlzLmVsPEhUTUxCdXR0b25FbGVtZW50PignZXhwYW5zaW9uLWJ0bicpO1xuICAgIGlmIChzdGF0ZS5leHBhbnNpb25VbmxvY2tlZCkge1xuICAgICAgZXhwQnRuLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUuZGF5ID49IDIpIHtcbiAgICAgIGV4cEJ0bi5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIGNvbnN0IGNhbkJ1eSA9IHN0YXRlLmZ1bmRzID49IEVYUEFOU0lPTl9DT1NUICYmIHN0YXRlLm1hcmtldFRydXN0ID49IEVYUEFOU0lPTl9UUlVTVF9SRVEgJiYgIW91dGNvbWU7XG4gICAgICBleHBCdG4uZGlzYWJsZWQgPSAhY2FuQnV5O1xuICAgICAgdGhpcy5lbCgnZXhwYW5zaW9uLWNvc3QnKS50ZXh0Q29udGVudCA9XG4gICAgICAgIHN0YXRlLm1hcmtldFRydXN0IDwgRVhQQU5TSU9OX1RSVVNUX1JFUVxuICAgICAgICAgID8gYE5lZWQgJHtFWFBBTlNJT05fVFJVU1RfUkVRfSUgVHJ1c3RgXG4gICAgICAgICAgOiBgJCR7RVhQQU5TSU9OX0NPU1R9YDtcbiAgICB9IGVsc2Uge1xuICAgICAgZXhwQnRuLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIC8vIERlY2lzaW9uIEFjdGlvbnMgdnMgT3V0Y29tZSBDYXJkXG4gICAgY29uc3QgYWN0aW9uc0JhciA9IHRoaXMuZWwoJ2Rlc2stYWN0aW9ucycpO1xuICAgIGNvbnN0IG91dGNvbWVDYXJkID0gdGhpcy5lbCgnb3V0Y29tZS1jYXJkJyk7XG5cbiAgICBpZiAob3V0Y29tZSkge1xuICAgICAgYWN0aW9uc0Jhci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIG91dGNvbWVDYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgY29uc3QgaGwgPSB0aGlzLmVsKCdvdXRjb21lLWhlYWRsaW5lJyk7XG4gICAgICBobC50ZXh0Q29udGVudCA9IG91dGNvbWUuaGVhZGxpbmU7XG4gICAgICBobC5jbGFzc0xpc3QudG9nZ2xlKCdnb29kJywgb3V0Y29tZS5pc0dvb2QpO1xuICAgICAgaGwuY2xhc3NMaXN0LnRvZ2dsZSgnYmFkJywgIW91dGNvbWUuaXNHb29kKTtcbiAgICAgIHRoaXMuZWwoJ291dGNvbWUtdGV4dCcpLnRleHRDb250ZW50ID0gb3V0Y29tZS5ib2R5O1xuXG4gICAgICBjb25zdCBkZWx0YXNXcmFwID0gdGhpcy5lbCgnb3V0Y29tZS1kZWx0YXMnKTtcbiAgICAgIGRlbHRhc1dyYXAuaW5uZXJIVE1MID0gJyc7XG4gICAgICBmb3IgKGNvbnN0IGQgb2Ygb3V0Y29tZS5kZWx0YXMpIHtcbiAgICAgICAgY29uc3Qgc3BhbiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgICAgc3Bhbi5jbGFzc05hbWUgPSBgZGVsdGEtY2hpcCAke2QucG9zaXRpdmUgPyAncG9zJyA6ICduZWcnfWA7XG4gICAgICAgIHNwYW4udGV4dENvbnRlbnQgPSBkLmxhYmVsO1xuICAgICAgICBkZWx0YXNXcmFwLmFwcGVuZENoaWxkKHNwYW4pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBhY3Rpb25zQmFyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgb3V0Y29tZUNhcmQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmVsKCdjZXJ0aWZ5LXN1YicpLnRleHRDb250ZW50ID0gYFZlcmlmaWVkIFNlYWwgKCskJHttZXRyaWNzLmNlcnRGZWVUb3RhbH0pYDtcbiAgICAgIHRoaXMuZWwoJ3JlamVjdC1zdWInKS50ZXh0Q29udGVudCA9IGBCbG9jayBMZW1vbiAoKyQ2NSBib3VudHkpYDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckVuZE1vZGFsKHN0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IG1vZGFsID0gdGhpcy5lbCgnZW5kLW1vZGFsJyk7XG4gICAgbW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICBjb25zdCBpc1dpbiA9IHN0YXRlLnNjcmVlbiA9PT0gJ3ZpY3RvcnknO1xuICAgIHRoaXMuZWwoJ2VuZC1iYWRnZScpLnRleHRDb250ZW50ID0gaXNXaW4gPyAnTWFya2V0IFJldml2ZWQhJyA6ICdNYXJrZXQgQ29sbGFwc2VkJztcbiAgICB0aGlzLmVsKCdlbmQtdGl0bGUnKS50ZXh0Q29udGVudCA9IGlzV2luID8gJ0dvbGQgU3RhbmRhcmQgUGxhemEhJyA6ICdMZW1vbnMgVG9vayBPdmVyJztcbiAgICB0aGlzLmVsKCdlbmQtZGVzYycpLnRleHRDb250ZW50ID0gaXNXaW5cbiAgICAgID8gJ0FtYXppbmcgd29yayEgQnkgZWxpbWluYXRpbmcgYXN5bW1ldHJpYyBpbmZvcm1hdGlvbiB3aXRoIHZlcmlmaWVkIHNlYWxzLCB3YXJyYW50aWVzLCBhbmQgZXNjcm93LCB5b3UgYnJvdWdodCBob25lc3Qgc2VsbGVycyBhbmQgY29uZmlkZW50IGJ1eWVycyBiYWNrIHRvIGEgdGhyaXZpbmcgMTAwJSB0cnVzdCBtYXJrZXQhJ1xuICAgICAgOiBzdGF0ZS5mdW5kcyA8IDBcbiAgICAgID8gJ1lvdXIgcGxhemEgcmFuIG91dCBvZiBmdW5kcyBmcm9tIGluc3BlY3Rpb24gY29zdHMgYW5kIGxlbW9uIHJlZnVuZCBwZW5hbHRpZXMuIFVzZSB0YXJnZXRlZCBjaGVja3MgYmVmb3JlIGNlcnRpZnlpbmdcdTIwMTRhbmQgb25seSBvZmZlciB3YXJyYW50aWVzIHdoZW4geW91IGFyZSBzdXJlIGEgY2FyIGlzIGEgcGVhY2ghJ1xuICAgICAgOiAnTWFya2V0IHRydXN0IGRyb3BwZWQgdG8gMCUhIEJlY2F1c2UgYnV5ZXJzIGZlYXJlZCBoaWRkZW4gbGVtb25zLCBnb29kLWNhciBzZWxsZXJzIGV4aXRlZCB0aGUgbWFya2V0IGNvbXBsZXRlbHkgKEFkdmVyc2UgU2VsZWN0aW9uKS4gVHJ5IGFnYWluIGFuZCBjYXRjaCB0aG9zZSBsZW1vbnMgZWFybHkhJztcblxuICAgIGNvbnN0IHN0YXRzID0gdGhpcy5lbCgnZW5kLXN0YXRzJyk7XG4gICAgc3RhdHMuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInN0YXQtdGlsZVwiPjxkaXYgY2xhc3M9XCJzdGF0LXRpbGUtbnVtXCI+JHtNYXRoLnJvdW5kKHN0YXRlLm1hcmtldFRydXN0KX0lPC9kaXY+PGRpdiBjbGFzcz1cInN0YXQtdGlsZS1sYmxcIj5GaW5hbCBNYXJrZXQgVHJ1c3Q8L2Rpdj48L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXRpbGVcIj48ZGl2IGNsYXNzPVwic3RhdC10aWxlLW51bVwiPiQke01hdGgucm91bmQoc3RhdGUuZnVuZHMpfTwvZGl2PjxkaXYgY2xhc3M9XCJzdGF0LXRpbGUtbGJsXCI+UGxhemEgRnVuZHM8L2Rpdj48L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXRpbGVcIj48ZGl2IGNsYXNzPVwic3RhdC10aWxlLW51bVwiPiR7c3RhdGUucGVhY2hlc0NlcnRpZmllZH08L2Rpdj48ZGl2IGNsYXNzPVwic3RhdC10aWxlLWxibFwiPlBlYWNoZXMgQ2VydGlmaWVkPC9kaXY+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwic3RhdC10aWxlXCI+PGRpdiBjbGFzcz1cInN0YXQtdGlsZS1udW1cIj4ke3N0YXRlLmxlbW9uc0Jsb2NrZWR9PC9kaXY+PGRpdiBjbGFzcz1cInN0YXQtdGlsZS1sYmxcIj5MZW1vbnMgQmxvY2tlZDwvZGl2PjwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLmVsKCdidG4tY29udGludWUtZW5kbGVzcycpLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1dpbik7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVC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
