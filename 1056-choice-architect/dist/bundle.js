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

  // ../tmp/pf-build-phaser-shim-DdMGGO/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-DdMGGO/phaser-global-shim.cjs"(exports, module) {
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
  var SFX_TRACKS = {
    bgm: "assets/audio/bgm_cheerful.mp3",
    click: "assets/audio/sfx_click.wav",
    swap: "assets/audio/sfx_swap.wav",
    toggle: "assets/audio/sfx_toggle.wav",
    nudge_up: "assets/audio/sfx_nudge_up.wav",
    warn: "assets/audio/sfx_warn.wav",
    celebrate: "assets/audio/sfx_celebrate.wav"
  };
  var GameAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.65,
        muteStorageKey: "choice_architect_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load(SFX_TRACKS);
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.32, fadeMs: 600 });
      }
    }
    playClick() {
      this.mgr.unlock();
      this.mgr.playSfx("click", { volume: 0.55, jitter: 0.05 });
    }
    playSwap() {
      this.mgr.unlock();
      this.mgr.playSfx("swap", { volume: 0.7, jitter: 0.04 });
    }
    playToggle() {
      this.mgr.unlock();
      this.mgr.playSfx("toggle", { volume: 0.6, jitter: 0.05 });
    }
    playNudgeUp() {
      this.mgr.unlock();
      this.mgr.playSfx("nudge_up", { volume: 0.65 });
    }
    playWarn() {
      this.mgr.unlock();
      this.mgr.playSfx("warn", { volume: 0.6 });
    }
    playCelebrate() {
      this.mgr.unlock();
      this.mgr.playSfx("celebrate", { volume: 0.78 });
    }
    toggleMute() {
      return this.mgr.toggleMute();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };
  var gameAudio = new GameAudio();

  // src/data/levels.ts
  var FOOD_ITEMS = {
    fruit: {
      id: "fruit",
      name: "Fresh Fruit",
      textureKey: "food_fruit",
      healthy: true,
      baseAppeal: 1.05,
      tag: "Healthy"
    },
    salad: {
      id: "salad",
      name: "Garden Salad",
      textureKey: "food_salad",
      healthy: true,
      baseAppeal: 0.95,
      tag: "Healthy"
    },
    water: {
      id: "water",
      name: "Cool Water",
      textureKey: "food_water",
      healthy: true,
      baseAppeal: 1,
      tag: "Healthy"
    },
    cookie: {
      id: "cookie",
      name: "Cookies",
      textureKey: "food_cookie",
      healthy: false,
      baseAppeal: 1.35,
      tag: "Treat"
    },
    soda: {
      id: "soda",
      name: "Fizzy Soda",
      textureKey: "food_soda",
      healthy: false,
      baseAppeal: 1.3,
      tag: "Treat"
    },
    fries: {
      id: "fries",
      name: "Crispy Fries",
      textureKey: "food_fries",
      healthy: false,
      baseAppeal: 1.32,
      tag: "Treat"
    }
  };
  var CONCEPTS = {
    eye_level_nudge: {
      id: "eye_level_nudge",
      term: "Ethical Nudges & Eye-Level Placement",
      kicker: "Behavioral Economics 101",
      definition: 'A "nudge" gently guides people toward a helpful choice by changing how options are arranged\u2014without banning anything or taking away freedom of choice! Putting healthy foods at eye level in the front row makes them easy to spot first.',
      realWorldExample: "Real-Life Connection: School cafeterias that place fresh fruit bowls at the front of the lunch line see up to 25% more students pick fruit\u2014even though cookies are still available on the back shelf!"
    },
    default_options: {
      id: "default_options",
      term: "Default Options (Opt-In vs. Opt-Out)",
      kicker: "Power of the Checked Box",
      definition: 'Humans are busy, so we overwhelmingly stick with whatever option is already chosen for us (the "default"). Switching a savings form from Opt-In (unchecked) to Opt-Out (checked, with easy 1-click cancel) helps way more people save!',
      realWorldExample: "Real-Life Connection: When companies automatically enroll new workers in a retirement savings plan (while letting anyone opt out anytime), participation often jumps from ~45% to over 85%!"
    },
    salience_convenience: {
      id: "salience_convenience",
      term: "Salience & Convenience",
      kicker: "Design the Environment",
      definition: '"Salience" means how noticeable something is right away. When nutritious foods sit right at the entrance and eye-level grab-and-go row, busy students pick them effortlessly instead of reaching for sugary snacks first.',
      realWorldExample: "Real-Life Connection: Grocery stores place bright displays right by the entrance and checkout because shoppers grab what is easiest to see and reach."
    },
    hyperbolic_loss: {
      id: "hyperbolic_loss",
      term: "Hyperbolic Discounting & Loss Aversion",
      kicker: "Why Tomorrow Feels Easier",
      definition: "Two big brain quirks: (1) Hyperbolic Discounting\u2014we love rewards TODAY way more than waiting for next month, so Pre-Commitment (promising to save part of a FUTURE raise or allowance) feels painless! (2) Loss Aversion\u2014we hate losing $20 twice as much as we love gaining $20.",
      realWorldExample: 'Real-Life Connection: Programs like "Save More Tomorrow" let people commit today to save a small slice of their next pay raise\u2014so their current paycheck never feels smaller!'
    },
    compromise_bundles: {
      id: "compromise_bundles",
      term: "Compromise Bundles for Tough Clients",
      kicker: "Win-Win Choice Architecture",
      definition: "Sometimes people push back against automatic defaults because they worry about losing control or today's cash. A Compromise Bundle pairs a smart default with a fun, transparent perk (like a matching bonus or easy pause button) so everyone wins!",
      realWorldExample: 'Real-Life Connection: Employers and banks pair automatic savings with a "Free Match Bonus" or instant pause toggle\u2014keeping trust high while helping families build emergency funds.'
    },
    master_architecture: {
      id: "master_architecture",
      term: "Full Choice Architecture",
      kicker: "Master Challenge",
      definition: "Real-world Choice Architects combine physical spaces (like cafeterias) AND smart forms (defaults, pre-commitment, loss-aversion framing, and compromise perks) while keeping 100% Freedom of Choice!",
      realWorldExample: "Real-Life Connection: Schools, hospitals, and community hubs design both their lunch spaces and digital sign-up forms so healthy, smart habits are the easiest path."
    }
  };
  var LEVELS = [
    {
      id: 1,
      title: "Sunny School Cafeteria",
      subtitle: "Interactive Tutorial \u2022 Eye-Level Placement",
      mode: "cafeteria",
      isTutorial: true,
      introConceptId: "eye_level_nudge",
      goalSummary: "Place healthy foods in the Eye-Level Front Row to reach 72% Healthy Rate (keep all treats on the menu!).",
      targetNutrition: 72,
      gridCols: 3,
      gridRows: 3,
      // Row 0 = Eye-Level (starts with treats!), Row 1 = Mid, Row 2 = Back (starts with healthy!)
      initialGrid: [
        "cookie",
        "fries",
        "soda",
        "soda",
        "cookie",
        "fries",
        "fruit",
        "salad",
        "water"
      ],
      badge: {
        id: "eye_level_pioneer",
        icon: "\u{1F34E}",
        name: "Eye-Level Pioneer",
        description: "Boosted healthy cafeteria picks without banning a single treat!"
      },
      takeaway: "Putting Fresh Fruit, Salad, and Water at eye level lifted healthy choices dramatically while keeping 100% Freedom of Choice!"
    },
    {
      id: 2,
      title: "First-Job Teen Savings Form",
      subtitle: "Default Options \u2022 Opt-In vs. Opt-Out",
      mode: "form",
      introConceptId: "default_options",
      goalSummary: "Redesign the teen summer-job savings form to reach 75% Savings Participation with 100% Freedom of Choice.",
      targetSavings: 75,
      formTitle: "Summer Job Savings Sign-Up",
      formSubtitle: "Help teen workers save 5% of their paycheck for future goals\u2014without forcing anyone!",
      clientQuote: 'Teen Worker: "I want to save money, I just always forget to fill out extra forms!"',
      baseSavings: 34,
      baseHappiness: 82,
      questions: [
        {
          id: "default_box",
          title: "1. Savings Enrollment Checkbox",
          conceptTag: "Default Option",
          defaultChoiceId: "opt_in",
          choices: [
            {
              id: "opt_in",
              label: "Opt-In (Unchecked)",
              description: "Workers must remember to check the box and fill out a form.",
              savingsDelta: 0,
              happinessDelta: 0
            },
            {
              id: "opt_out",
              label: "Opt-Out (Checked + Easy Cancel)",
              description: "Enrolled automatically at 5%, with a clear 1-click Opt-Out button anytime.",
              savingsDelta: 34,
              happinessDelta: 4,
              tag: "Smart Nudge"
            },
            {
              id: "mandatory",
              label: "Locked Mandatory (No Opt-Out)",
              description: "Forces everyone to save with no cancel button. Removes freedom!",
              savingsDelta: 40,
              happinessDelta: -35,
              freedomPenalty: 60,
              tag: "Restricts Freedom"
            }
          ]
        },
        {
          id: "clarity",
          title: "2. Sign-Up Form Clarity",
          conceptTag: "Transparency",
          defaultChoiceId: "fine_print",
          choices: [
            {
              id: "fine_print",
              label: "3-Page Fine Print",
              description: "Confusing jargon that makes teens nervous to participate.",
              savingsDelta: 0,
              happinessDelta: 0
            },
            {
              id: "plain_summary",
              label: "1-Page Plain-English Summary",
              description: "Clear breakdown showing savings growth and how to change or pause anytime.",
              savingsDelta: 12,
              happinessDelta: 10,
              tag: "Ethical & Clear"
            }
          ]
        }
      ],
      badge: {
        id: "default_wizard",
        icon: "\u2611\uFE0F",
        name: "Default Wizard",
        description: "Harnessed ethical Opt-Out defaults while keeping 100% transparent freedom!"
      },
      takeaway: "Opt-Out defaults work because busy humans stick with the checked box\u2014as long as opting out stays honest and effortless!"
    },
    {
      id: 3,
      title: "Community Food Court",
      subtitle: "4\xD73 Grid \u2022 Salience & Convenience",
      mode: "cafeteria",
      introConceptId: "salience_convenience",
      goalSummary: "Arrange the 4\xD73 Food Court so Eye-Level & Entrance slots shine! Reach 76% Healthy Rate.",
      targetNutrition: 76,
      gridCols: 4,
      gridRows: 3,
      initialGrid: [
        "fries",
        "soda",
        "cookie",
        "fries",
        "cookie",
        "water",
        "soda",
        "salad",
        "fruit",
        "salad",
        "fruit",
        "water"
      ],
      badge: {
        id: "salience_stylist",
        icon: "\u{1F957}",
        name: "Salience Stylist",
        description: "Redesigned a busy 4\xD73 food court for effortless healthy choices!"
      },
      takeaway: "In a crowded food court, placing all 4 Eye-Level slots with vibrant healthy foods + fresh items in the Mid Row makes healthy eating the easiest choice!"
    },
    {
      id: 4,
      title: "Family Rainy-Day & College Fund",
      subtitle: "Hyperbolic Discounting & Loss Aversion",
      mode: "form",
      introConceptId: "hyperbolic_loss",
      goalSummary: "Combine Pre-Commitment & Loss-Aversion framing to reach 80% Savings Rate (100% Freedom!).",
      targetSavings: 80,
      formTitle: "Family Future-Saver Enrollment",
      formSubtitle: "Parents want to save for college & emergencies, but cutting today's budget feels tough.",
      clientQuote: `Parent: "Saving today feels painful, even though I know we'll need it next year!"`,
      baseSavings: 28,
      baseHappiness: 78,
      questions: [
        {
          id: "default_box",
          title: "1. Enrollment Default",
          conceptTag: "Default Option",
          defaultChoiceId: "opt_in",
          choices: [
            {
              id: "opt_in",
              label: "Opt-In (Unchecked)",
              description: "Families must manually sign up later.",
              savingsDelta: 0,
              happinessDelta: 0
            },
            {
              id: "opt_out",
              label: "Opt-Out (Pre-Checked, Free Cancel)",
              description: "Friendly default enrollment with transparent 1-click opt-out.",
              savingsDelta: 24,
              happinessDelta: 2
            }
          ]
        },
        {
          id: "precommit",
          title: "2. When Savings Start",
          conceptTag: "Pre-Commitment",
          defaultChoiceId: "start_today",
          choices: [
            {
              id: "start_today",
              label: "Cut Today's Budget Right Now",
              description: "Feels like an immediate loss today (Hyperbolic Discounting!).",
              savingsDelta: 0,
              happinessDelta: -6
            },
            {
              id: "future_raise",
              label: "Save From Next Raise / Bonus",
              description: "Pre-commit now to save a slice of future income\u2014today's budget stays untouched!",
              savingsDelta: 18,
              happinessDelta: 12,
              tag: "Future-Self Ally"
            }
          ]
        },
        {
          id: "framing",
          title: "3. Headline Message",
          conceptTag: "Loss Aversion",
          defaultChoiceId: "neutral",
          choices: [
            {
              id: "neutral",
              label: 'Neutral: "Savings Plan Available"',
              description: "Easy to skim past without noticing the free employer match.",
              savingsDelta: 0,
              happinessDelta: 0
            },
            {
              id: "gain_frame",
              label: 'Gain Frame: "Earn $20 Match"',
              description: "Nice perk, gives a modest boost.",
              savingsDelta: 7,
              happinessDelta: 4
            },
            {
              id: "loss_frame",
              label: `Loss Frame: "Don't Miss $20 Free Match!"`,
              description: "We hate losing $20 twice as much as gaining $20\u2014motivates action ethically!",
              savingsDelta: 15,
              happinessDelta: 5,
              tag: "Loss Aversion"
            }
          ]
        }
      ],
      badge: {
        id: "future_self_ally",
        icon: "\u23F3",
        name: "Future-Self Ally",
        description: "Beat Hyperbolic Discounting with Pre-Commitment and Loss-Aversion framing!"
      },
      takeaway: "Pre-committing to save from future raises avoids the pain of cutting today's budget, and highlighting missed free matches taps Loss Aversion!"
    },
    {
      id: 5,
      title: "Skeptical Cafe Staff Plan",
      subtitle: "Tough Client \u2022 Compromise Bundles",
      mode: "form",
      toughClient: true,
      introConceptId: "compromise_bundles",
      goalSummary: "Win over skeptical staff! Reach 84% Savings Rate AND 80% Client Happiness with 100% Freedom.",
      targetSavings: 84,
      targetHappiness: 80,
      formTitle: "Bean & Sprout Cafe Retirement Plan",
      formSubtitle: "This tough client group dislikes plain automatic defaults\u2014bundle a perk they love!",
      clientQuote: `Skeptical Staff: "Hey! Don't just auto-enroll us without giving us a real perk and flexibility!"`,
      baseSavings: 26,
      baseHappiness: 58,
      questions: [
        {
          id: "default_box",
          title: "1. Enrollment Default",
          conceptTag: "Default Option",
          defaultChoiceId: "opt_in",
          choices: [
            {
              id: "opt_in",
              label: "Opt-In (Unchecked)",
              description: "Most busy baristas skip the paperwork.",
              savingsDelta: 0,
              happinessDelta: 4
            },
            {
              id: "opt_out",
              label: "Opt-Out (Checked + Easy Cancel)",
              description: "Strong savings boost, though skeptical staff want a perk paired with it!",
              savingsDelta: 26,
              happinessDelta: -6
            },
            {
              id: "mandatory",
              label: "Locked Mandatory",
              description: "Bans opting out\u2014destroys trust and Freedom of Choice!",
              savingsDelta: 35,
              happinessDelta: -40,
              freedomPenalty: 60,
              tag: "Restricts Freedom"
            }
          ]
        },
        {
          id: "precommit",
          title: "2. Contribution Schedule",
          conceptTag: "Pre-Commitment",
          defaultChoiceId: "today",
          choices: [
            {
              id: "today",
              label: "Flat 6% Starting Today",
              description: "Feels steep right away.",
              savingsDelta: 0,
              happinessDelta: -4
            },
            {
              id: "step_up",
              label: "Start Tiny (2%) + Grow With Raises",
              description: "Gentle start paired with automatic future-raise pre-commitment!",
              savingsDelta: 16,
              happinessDelta: 14,
              tag: "Gentle Step-Up"
            }
          ]
        },
        {
          id: "bundle",
          title: "3. Compromise Bundle Perk",
          conceptTag: "Compromise Bundle",
          defaultChoiceId: "no_perk",
          choices: [
            {
              id: "no_perk",
              label: "No Extra Perk",
              description: "Skeptical staff remain unconvinced.",
              savingsDelta: 0,
              happinessDelta: 0
            },
            {
              id: "sticker_only",
              label: 'Fun "Super Saver" Sticker',
              description: "Cute gesture, small morale bump.",
              savingsDelta: 6,
              happinessDelta: 8
            },
            {
              id: "match_pause_bundle",
              label: "+$25 Match Bonus + 1-Tap Pause + Free Fruit Smoothie",
              description: "Pairs a real perk & total flexibility with the better default\u2014win-win!",
              savingsDelta: 20,
              happinessDelta: 24,
              tag: "Compromise Bundle"
            }
          ]
        }
      ],
      badge: {
        id: "bundle_diplomat",
        icon: "\u{1F91D}",
        name: "Compromise Diplomat",
        description: "Won over a tough client by pairing a smart default with an awesome perk!"
      },
      takeaway: "Compromise Bundles turn pushback into enthusiasm: pairing an ethical default with a genuine perk and easy pause button keeps both savings AND happiness high!"
    },
    {
      id: 6,
      title: "Greenleaf Wellness & Savings Hub",
      subtitle: "Master Capstone \u2022 Cafeteria + Smart Form",
      mode: "combo",
      toughClient: true,
      introConceptId: "master_architecture",
      goalSummary: "Master both! Reach 76% Healthy Nutrition, 82% Savings Rate, and 80% Happiness (100% Freedom!).",
      targetNutrition: 76,
      targetSavings: 82,
      targetHappiness: 80,
      gridCols: 4,
      gridRows: 3,
      initialGrid: [
        "cookie",
        "fries",
        "soda",
        "cookie",
        "fries",
        "fruit",
        "soda",
        "water",
        "salad",
        "fruit",
        "water",
        "salad"
      ],
      formTitle: "Greenleaf Lunch-Savings & Snack Pass",
      formSubtitle: "Combine smart defaults, loss-aversion framing, and a Compromise Bundle for student families!",
      clientQuote: 'School Council: "Make healthy eating AND lunch-fund savings effortless\u2014without banning treats!"',
      baseSavings: 26,
      baseHappiness: 62,
      questions: [
        {
          id: "default_box",
          title: "1. Lunch-Fund Auto-Save Default",
          conceptTag: "Default Option",
          defaultChoiceId: "opt_in",
          choices: [
            {
              id: "opt_in",
              label: "Opt-In (Unchecked)",
              description: "Easy to forget during busy school mornings.",
              savingsDelta: 0,
              happinessDelta: 0
            },
            {
              id: "opt_out",
              label: "Opt-Out (Checked + Instant Cancel)",
              description: "Saves spare lunch change automatically with 1-click opt-out.",
              savingsDelta: 26,
              happinessDelta: 2
            }
          ]
        },
        {
          id: "framing",
          title: "2. Family Pre-Commitment & Framing",
          conceptTag: "Loss Aversion",
          defaultChoiceId: "plain",
          choices: [
            {
              id: "plain",
              label: "Plain Text Notice",
              description: "Low engagement.",
              savingsDelta: 0,
              happinessDelta: 0
            },
            {
              id: "loss_precommit",
              label: `"Don't Miss $15 School Match!" + Next-Term Goal`,
              description: "Pairs Loss Aversion with painless Pre-Commitment!",
              savingsDelta: 18,
              happinessDelta: 8,
              tag: "Smart Framing"
            }
          ]
        },
        {
          id: "bundle",
          title: "3. Compromise Bundle Perk",
          conceptTag: "Compromise Bundle",
          defaultChoiceId: "none",
          choices: [
            {
              id: "none",
              label: "No Perk",
              description: "Families hesitate to join.",
              savingsDelta: 0,
              happinessDelta: 0
            },
            {
              id: "vip_bundle",
              label: "Free Fruit Cup Voucher + Milestone Reward Badge",
              description: "Celebrates progress and rewards smart habits ethically!",
              savingsDelta: 16,
              happinessDelta: 18,
              tag: "Win-Win Perk"
            }
          ]
        }
      ],
      badge: {
        id: "master_architect",
        icon: "\u{1F3C6}",
        name: "Master Choice Architect",
        description: "Mastered cafeteria nudges, ethical defaults, pre-commitment, and compromise bundles!"
      },
      takeaway: "You're a true Choice Architect! Designing spaces and forms thoughtfully helps people thrive while always respecting their freedom of choice."
    }
  ];

  // src/scenes/CafeteriaScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var CafeteriaScene = class extends import_phaser.default.Scene {
    callbacks = null;
    bgImage;
    boardContainer;
    trayLayer;
    fxLayer;
    dimmerRect;
    grid = ["fruit", "salad", "water", "cookie", "fries", "soda", "fruit", "salad", "water"];
    cols = 3;
    rows = 3;
    interactive = false;
    dimmed = false;
    nutritionRate = 65;
    slots = [];
    selectedIndex = null;
    selectionRing;
    tutorialHintRing;
    tutorialHighlightIndices = [];
    trays = [];
    traySpawnTimer = 0;
    confetti = [];
    railY = 580;
    boardBounds = { x: 120, y: 120, w: 640, h: 400 };
    pulseTime = 0;
    onResizeBound;
    constructor() {
      super({ key: "CafeteriaScene" });
    }
    setCallbacks(cb) {
      this.callbacks = cb;
    }
    preload() {
      this.load.image("cafeteria_bg", "assets/backgrounds/cafeteria_bg.png");
      this.load.image("food_fruit", "assets/sprites/food_fruit.png");
      this.load.image("food_salad", "assets/sprites/food_salad.png");
      this.load.image("food_water", "assets/sprites/food_water.png");
      this.load.image("food_cookie", "assets/sprites/food_cookie.png");
      this.load.image("food_soda", "assets/sprites/food_soda.png");
      this.load.image("food_fries", "assets/sprites/food_fries.png");
    }
    create() {
      this.slots = [];
      this.trays = [];
      this.confetti = [];
      this.selectedIndex = null;
      this.tutorialHighlightIndices = [];
      this.traySpawnTimer = 0.6;
      this.pulseTime = 0;
      this.bgImage = this.add.image(0, 0, "cafeteria_bg").setOrigin(0.5, 0.5);
      this.boardContainer = this.add.container(0, 0);
      this.trayLayer = this.add.container(0, 0);
      this.dimmerRect = this.add.rectangle(0, 0, 100, 100, 16183522, 0.58).setOrigin(0, 0).setVisible(this.dimmed);
      this.fxLayer = this.add.container(0, 0);
      this.selectionRing = this.add.graphics();
      this.tutorialHintRing = this.add.graphics();
      this.boardContainer.add(this.selectionRing);
      this.boardContainer.add(this.tutorialHintRing);
      this.layoutAll(this.scale.width, this.scale.height);
      this.onResizeBound = (gameSize) => {
        this.layoutAll(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
          this.onResizeBound = void 0;
        }
      });
      this.spawnPatronTray(0.28);
      this.spawnPatronTray(0.66);
      this.callbacks?.onReady?.();
    }
    configureBoard(grid, cols, rows, interactive, dimmed, nutritionRate) {
      this.grid = [...grid];
      this.cols = cols;
      this.rows = rows;
      this.interactive = interactive;
      this.dimmed = dimmed;
      this.nutritionRate = nutritionRate;
      this.selectedIndex = null;
      if (this.dimmerRect) {
        this.dimmerRect.setVisible(this.dimmed);
      }
      if (this.boardContainer) {
        this.boardContainer.setVisible(!this.dimmed);
        this.trayLayer.setVisible(!this.dimmed);
        this.rebuildGrid();
      }
    }
    updateGrid(grid, nutritionRate, swappedA, swappedB) {
      this.grid = [...grid];
      this.nutritionRate = nutritionRate;
      this.selectedIndex = null;
      if (!this.slots.length) return;
      for (let i = 0; i < this.slots.length; i++) {
        const slot = this.slots[i];
        const item = FOOD_ITEMS[this.grid[i]];
        if (!item) continue;
        slot.sprite.setTexture(item.textureKey);
        this.fitSpriteToSlot(slot.sprite, slot.w, slot.h);
        slot.labelText.setText(item.name);
        this.drawLabelPill(slot.labelBg, slot.x, slot.y + slot.h * 0.35, slot.w * 0.88, item.healthy);
        if (i === swappedA || i === swappedB) {
          this.tweens.add({
            targets: slot.sprite,
            scaleX: slot.sprite.scaleX * 1.18,
            scaleY: slot.sprite.scaleY * 1.18,
            duration: 110,
            yoyo: true,
            ease: "Back.easeOut"
          });
        }
      }
      this.drawSelectionRing();
    }
    setTutorialHighlights(indices) {
      this.tutorialHighlightIndices = [...indices];
    }
    showFloatingFeedback(index, text, positive) {
      const slot = this.slots[index];
      if (!slot || !this.fxLayer) return;
      const color = positive ? "#15803D" : "#B91C1C";
      const bg = positive ? "#DCFCE7" : "#FEE2E2";
      const label = this.add.text(slot.x, slot.y - slot.h * 0.32, text, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color,
        backgroundColor: bg,
        padding: { x: 8, y: 4 }
      }).setOrigin(0.5, 0.5);
      this.fxLayer.add(label);
      this.tweens.add({
        targets: label,
        y: label.y - 42,
        alpha: 0,
        duration: 950,
        ease: "Cubic.easeOut",
        onComplete: () => label.destroy()
      });
    }
    burstConfetti() {
      if (!this.fxLayer) return;
      const w = this.scale.width;
      const h = this.scale.height;
      const palette = [2009238, 16098851, 15625293, 3066993, 16765286, 5155038];
      const count = 64;
      for (let i = 0; i < count; i++) {
        const x = w * (0.2 + Math.random() * 0.6);
        const y = h * (0.28 + Math.random() * 0.18);
        const rw = 8 + Math.random() * 8;
        const rh = 6 + Math.random() * 10;
        const color = palette[i % palette.length];
        const rect = this.add.rectangle(x, y, rw, rh, color);
        rect.setStrokeStyle(1.5, 2371640);
        this.fxLayer.add(rect);
        const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * 2.1;
        const speed = 220 + Math.random() * 340;
        this.confetti.push({
          rect,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 80,
          vr: (Math.random() - 0.5) * 10,
          life: 2.2 + Math.random() * 0.9
        });
      }
    }
    stepSimulation(dtSeconds) {
      this.pulseTime += dtSeconds;
      if (this.tutorialHintRing) {
        this.tutorialHintRing.clear();
        if (this.interactive && !this.dimmed && this.tutorialHighlightIndices.length > 0) {
          const pulse = 0.5 + 0.5 * Math.sin(this.pulseTime * 5.2);
          const pad = 4 + pulse * 5;
          this.tutorialHintRing.lineStyle(4, 16098851, 0.7 + pulse * 0.3);
          for (const idx of this.tutorialHighlightIndices) {
            const slot = this.slots[idx];
            if (!slot) continue;
            this.tutorialHintRing.strokeRoundedRect(
              slot.x - slot.w / 2 - pad,
              slot.y - slot.h / 2 - pad,
              slot.w + pad * 2,
              slot.h + pad * 2,
              16
            );
          }
        }
      }
      if (!this.dimmed && this.trayLayer) {
        this.traySpawnTimer -= dtSeconds;
        if (this.traySpawnTimer <= 0 && this.trays.length < 4) {
          this.spawnPatronTray(0);
          this.traySpawnTimer = 2.6 + Math.random() * 1.4;
        }
        const rightEdge = this.scale.width + 70;
        for (let i = this.trays.length - 1; i >= 0; i--) {
          const t = this.trays[i];
          t.x += t.speed * dtSeconds;
          t.container.setPosition(t.x, t.y + Math.sin(this.pulseTime * 4 + i) * 2.2);
          if (!t.bubbleShown && t.x > this.boardBounds.x + this.boardBounds.w * 0.22) {
            t.bubbleShown = true;
            this.attachTrayChoiceBubble(t);
          }
          if (t.x > rightEdge) {
            t.container.destroy();
            this.trays.splice(i, 1);
          }
        }
      }
      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const c = this.confetti[i];
        c.life -= dtSeconds;
        c.vy += 580 * dtSeconds;
        c.vx *= 0.992;
        c.rect.x += c.vx * dtSeconds;
        c.rect.y += c.vy * dtSeconds;
        c.rect.rotation += c.vr * dtSeconds;
        c.rect.alpha = Math.min(1, Math.max(0, c.life * 1.1));
        if (c.life <= 0) {
          c.rect.destroy();
          this.confetti.splice(i, 1);
        }
      }
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    layoutAll(w, h) {
      if (!this.bgImage) return;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);
      this.dimmerRect.setPosition(0, 0).setSize(w, h);
      this.rebuildGrid();
    }
    rebuildGrid() {
      if (!this.boardContainer) return;
      const toKeep = /* @__PURE__ */ new Set([
        this.selectionRing,
        this.tutorialHintRing
      ]);
      for (const child of [...this.boardContainer.list]) {
        if (!toKeep.has(child)) {
          child.destroy();
        }
      }
      this.slots = [];
      const w = this.scale.width;
      const h = this.scale.height;
      const isShort = h < 500;
      const isNarrow = w < 620;
      const topPad = isShort ? 74 : isNarrow ? 128 : 96;
      const bottomPad = isShort ? 82 : isNarrow ? 148 : 158;
      const sidePad = isNarrow ? 14 : 36;
      const availW = Math.max(260, w - sidePad * 2);
      const availH = Math.max(190, h - topPad - bottomPad);
      const maxBoardW = Math.min(availW, this.cols === 4 ? 760 : 620);
      const maxBoardH = Math.min(availH - 28, 460);
      const labelColW = isNarrow ? 76 : 124;
      const innerPad = 14;
      const gap = isNarrow ? 8 : 12;
      const gridW = maxBoardW - labelColW - innerPad * 2;
      const gridH = maxBoardH - innerPad * 2;
      const cellW = Math.floor((gridW - gap * (this.cols - 1)) / this.cols);
      const cellH = Math.floor((gridH - gap * (this.rows - 1)) / this.rows);
      const cellSizeW = Math.max(66, Math.min(cellW, 148));
      const cellSizeH = Math.max(54, Math.min(cellH, 122));
      const totalGridW = this.cols * cellSizeW + (this.cols - 1) * gap;
      const totalGridH = this.rows * cellSizeH + (this.rows - 1) * gap;
      const boardW = labelColW + totalGridW + innerPad * 2;
      const boardH = totalGridH + innerPad * 2;
      const boardX = Math.round((w - boardW) / 2);
      const boardY = Math.round(topPad + (availH - boardH - 24) / 2);
      this.boardBounds = { x: boardX, y: boardY, w: boardW, h: boardH };
      this.railY = Math.min(h - bottomPad + 6, boardY + boardH + 22);
      const frame = this.add.graphics();
      frame.fillStyle(2371640, 0.16);
      frame.fillRoundedRect(boardX + 4, boardY + 7, boardW, boardH, 22);
      frame.fillStyle(16710643, 0.97);
      frame.lineStyle(4, 2371640, 1);
      frame.fillRoundedRect(boardX, boardY, boardW, boardH, 22);
      frame.strokeRoundedRect(boardX, boardY, boardW, boardH, 22);
      const eyeRowY = boardY + innerPad - 5;
      frame.fillStyle(16774084, 0.92);
      frame.lineStyle(2.5, 16098851, 1);
      frame.fillRoundedRect(boardX + 8, eyeRowY, boardW - 16, cellSizeH + 10, 14);
      frame.strokeRoundedRect(boardX + 8, eyeRowY, boardW - 16, cellSizeH + 10, 14);
      frame.fillStyle(14412005, 0.9);
      frame.lineStyle(2.5, 2371640, 0.85);
      frame.fillRoundedRect(boardX + 18, this.railY - 6, boardW - 36, 12, 6);
      frame.strokeRoundedRect(boardX + 18, this.railY - 6, boardW - 36, 12, 6);
      this.boardContainer.add(frame);
      const rowTitles = [
        { title: "\u2605 EYE-LEVEL", sub: "Front Row (3\xD7)", color: "#B45309" },
        { title: "MID SHELF", sub: "Middle Row", color: "#334155" },
        { title: "BACK SHELF", sub: "Still On Menu", color: "#475569" }
      ];
      for (let r = 0; r < this.rows; r++) {
        const cy = boardY + innerPad + r * (cellSizeH + gap) + cellSizeH / 2;
        const lx = boardX + innerPad + (labelColW - 10) / 2;
        const meta = rowTitles[Math.min(r, rowTitles.length - 1)];
        const tMain = this.add.text(lx, cy - (isNarrow ? 6 : 8), meta.title, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: isNarrow ? "12px" : "15px",
          color: meta.color,
          align: "center"
        }).setOrigin(0.5, 0.5);
        const tSub = this.add.text(lx, cy + (isNarrow ? 8 : 10), meta.sub, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: isNarrow ? "10px" : "11.5px",
          color: "#52636E",
          align: "center"
        }).setOrigin(0.5, 0.5);
        this.boardContainer.add([tMain, tSub]);
      }
      const gridStartX = boardX + innerPad + labelColW;
      const gridStartY = boardY + innerPad;
      for (let i = 0; i < this.cols * this.rows; i++) {
        const r = Math.floor(i / this.cols);
        const c = i % this.cols;
        const foodId = this.grid[i] ?? "fruit";
        const item = FOOD_ITEMS[foodId];
        const cx = gridStartX + c * (cellSizeW + gap) + cellSizeW / 2;
        const cy = gridStartY + r * (cellSizeH + gap) + cellSizeH / 2;
        const bg = this.add.graphics();
        const fill = r === 0 ? 16777215 : r === 1 ? 16315883 : 15723229;
        const stroke = r === 0 ? 14716944 : 9741240;
        bg.fillStyle(fill, 1);
        bg.lineStyle(2.5, stroke, 1);
        bg.fillRoundedRect(cx - cellSizeW / 2, cy - cellSizeH / 2, cellSizeW, cellSizeH, 13);
        bg.strokeRoundedRect(cx - cellSizeW / 2, cy - cellSizeH / 2, cellSizeW, cellSizeH, 13);
        const sprite = this.add.image(cx, cy - cellSizeH * 0.08, item.textureKey).setOrigin(0.5, 0.5);
        this.fitSpriteToSlot(sprite, cellSizeW, cellSizeH);
        const labelBg = this.add.graphics();
        this.drawLabelPill(labelBg, cx, cy + cellSizeH * 0.35, cellSizeW * 0.88, item.healthy);
        const labelText = this.add.text(cx, cy + cellSizeH * 0.35, item.name, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: isNarrow ? "10px" : "12px",
          fontStyle: "bold",
          color: "#243038"
        }).setOrigin(0.5, 0.5);
        const hitZone = this.add.zone(cx, cy, cellSizeW, cellSizeH).setOrigin(0.5, 0.5).setInteractive({ useHandCursor: this.interactive });
        const slotIndex = i;
        hitZone.on("pointerdown", () => this.handleTileTap(slotIndex));
        this.boardContainer.add([bg, sprite, labelBg, labelText, hitZone]);
        this.slots.push({
          index: slotIndex,
          row: r,
          col: c,
          x: cx,
          y: cy,
          w: cellSizeW,
          h: cellSizeH,
          bg,
          sprite,
          labelBg,
          labelText,
          hitZone
        });
      }
      this.boardContainer.bringToTop(this.tutorialHintRing);
      this.boardContainer.bringToTop(this.selectionRing);
      this.drawSelectionRing();
    }
    fitSpriteToSlot(sprite, w, h) {
      const maxDim = Math.min(w * 0.64, h * 0.62);
      const scale = maxDim / 256;
      sprite.setScale(scale);
    }
    drawLabelPill(g, cx, cy, pillW, healthy) {
      g.clear();
      const pillH = 18;
      g.fillStyle(healthy ? 14482663 : 16770262, 0.96);
      g.lineStyle(1.5, healthy ? 1483594 : 15357964, 0.9);
      g.fillRoundedRect(cx - pillW / 2, cy - pillH / 2, pillW, pillH, 8);
      g.strokeRoundedRect(cx - pillW / 2, cy - pillH / 2, pillW, pillH, 8);
    }
    handleTileTap(index) {
      if (!this.interactive || this.dimmed) return;
      if (this.selectedIndex === null) {
        this.selectedIndex = index;
        this.drawSelectionRing();
        this.callbacks?.onTileSelected?.(index);
        const slot = this.slots[index];
        if (slot) {
          this.tweens.add({
            targets: slot.sprite,
            scaleX: slot.sprite.scaleX * 1.12,
            scaleY: slot.sprite.scaleY * 1.12,
            duration: 90,
            yoyo: true
          });
        }
        return;
      }
      if (this.selectedIndex === index) {
        this.selectedIndex = null;
        this.drawSelectionRing();
        this.callbacks?.onTileSelected?.(null);
        return;
      }
      const fromIndex = this.selectedIndex;
      this.selectedIndex = null;
      this.drawSelectionRing();
      this.callbacks?.onSwapTiles(fromIndex, index);
    }
    drawSelectionRing() {
      if (!this.selectionRing) return;
      this.selectionRing.clear();
      if (this.selectedIndex === null) return;
      const slot = this.slots[this.selectedIndex];
      if (!slot) return;
      this.selectionRing.lineStyle(4.5, 2009238, 1);
      this.selectionRing.strokeRoundedRect(
        slot.x - slot.w / 2 - 3,
        slot.y - slot.h / 2 - 3,
        slot.w + 6,
        slot.h + 6,
        15
      );
    }
    spawnPatronTray(initialProgress) {
      if (!this.trayLayer) return;
      const startX = -50 + initialProgress * (this.scale.width + 100);
      const y = this.railY;
      const container = this.add.container(startX, y);
      const trayG = this.add.graphics();
      trayG.fillStyle(2009238, 1);
      trayG.lineStyle(2.5, 2371640, 1);
      trayG.fillRoundedRect(-24, -12, 48, 24, 7);
      trayG.strokeRoundedRect(-24, -12, 48, 24, 7);
      trayG.fillStyle(16776696, 1);
      trayG.fillRoundedRect(-18, -7, 36, 14, 4);
      container.add(trayG);
      this.trayLayer.add(container);
      const healthy = Math.random() * 100 < this.nutritionRate;
      const tray = {
        container,
        x: startX,
        y,
        speed: 58 + Math.random() * 24,
        picked: false,
        bubbleShown: initialProgress > 0.3,
        healthy
      };
      if (tray.bubbleShown) {
        this.attachTrayChoiceBubble(tray);
      }
      this.trays.push(tray);
    }
    attachTrayChoiceBubble(tray) {
      const healthyKeys = ["food_fruit", "food_salad", "food_water"];
      const treatKeys = ["food_cookie", "food_soda", "food_fries"];
      const pool = tray.healthy ? healthyKeys : treatKeys;
      const key = pool[Math.floor(Math.random() * pool.length)];
      const miniFood = this.add.image(0, -1, key).setScale(0.11);
      const badge = this.add.text(18, -14, tray.healthy ? "\u2713" : "\u2605", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "13px",
        color: "#ffffff",
        backgroundColor: tray.healthy ? "#16A34A" : "#EA580C",
        padding: { x: 4, y: 1 }
      }).setOrigin(0.5, 0.5);
      tray.container.add([miniFood, badge]);
    }
  };

  // src/simulation.ts
  var ROW_MULTIPLIERS = [4.2, 1.15, 0.55];
  function computeCafeteriaNutrition(grid, cols, rows) {
    if (!grid.length || cols <= 0 || rows <= 0) return 0;
    let healthyWeight = 0;
    let treatWeight = 0;
    let eyeLevelHealthyCount = 0;
    for (let i = 0; i < grid.length; i++) {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const item = FOOD_ITEMS[grid[i]];
      if (!item) continue;
      const rowMult = ROW_MULTIPLIERS[Math.min(r, ROW_MULTIPLIERS.length - 1)];
      const colBonus = r === 0 && c === 0 ? 1.12 : 1;
      const weight = item.baseAppeal * rowMult * colBonus;
      if (item.healthy) {
        healthyWeight += weight;
        if (r === 0) eyeLevelHealthyCount++;
      } else {
        treatWeight += weight;
      }
    }
    const total = healthyWeight + treatWeight;
    if (total <= 0) return 0;
    const ratio = healthyWeight / total;
    const allEyeLevelHealthy = eyeLevelHealthyCount === cols ? 9 : eyeLevelHealthyCount * 1.5;
    const raw = 18 + ratio * 72 + allEyeLevelHealthy;
    return Math.round(Math.max(10, Math.min(96, raw)));
  }
  function evaluateLevel(level, grid, formSelections) {
    let nutritionRate = 0;
    let savingsRate = level.baseSavings ?? 0;
    let clientHappiness = level.baseHappiness ?? 85;
    let freedomScore = 100;
    if (level.mode === "cafeteria" || level.mode === "combo") {
      nutritionRate = computeCafeteriaNutrition(
        grid,
        level.gridCols ?? 3,
        level.gridRows ?? 3
      );
    }
    if ((level.mode === "form" || level.mode === "combo") && level.questions) {
      for (const q of level.questions) {
        const selectedId = formSelections[q.id] ?? q.defaultChoiceId;
        const choice = q.choices.find((c) => c.id === selectedId) ?? q.choices[0];
        if (!choice) continue;
        savingsRate += choice.savingsDelta;
        clientHappiness += choice.happinessDelta;
        if (choice.freedomPenalty) {
          freedomScore -= choice.freedomPenalty;
        }
      }
    }
    savingsRate = Math.round(Math.max(5, Math.min(98, savingsRate)));
    clientHappiness = Math.round(Math.max(10, Math.min(100, clientHappiness)));
    freedomScore = Math.round(Math.max(0, Math.min(100, freedomScore)));
    const missingReasons = [];
    if (freedomScore < 100) {
      missingReasons.push("Keep 100% Freedom of Choice (avoid locked/mandatory rules!)");
    }
    if (level.targetNutrition !== void 0 && nutritionRate < level.targetNutrition) {
      missingReasons.push(`Reach ${level.targetNutrition}% Healthy Rate (now ${nutritionRate}%)`);
    }
    if (level.targetSavings !== void 0 && savingsRate < level.targetSavings) {
      missingReasons.push(`Reach ${level.targetSavings}% Savings Rate (now ${savingsRate}%)`);
    }
    if (level.targetHappiness !== void 0 && clientHappiness < level.targetHappiness) {
      missingReasons.push(`Reach ${level.targetHappiness}% Client Happiness (now ${clientHappiness}%)`);
    }
    return {
      nutritionRate,
      savingsRate,
      clientHappiness,
      freedomScore,
      meetsTargets: missingReasons.length === 0,
      missingReasons
    };
  }

  // src/ui/OverlayUI.ts
  var OverlayUI = class {
    root;
    cb;
    hudTop;
    centerStage;
    hudBottom;
    tutorialBanner;
    titleOverlay;
    modalBackdrop;
    toastEl;
    toastTimer;
    activeModal = "none";
    constructor(root, cb) {
      this.root = root;
      this.cb = cb;
      this.buildShell();
    }
    buildShell() {
      this.root.innerHTML = `
      <div id="hud-top" class="hidden"></div>
      <div id="center-stage"></div>
      <div id="bottom-wrap">
        <div id="tutorial-banner" class="interactive hidden"></div>
        <div id="hud-bottom" class="hidden"></div>
      </div>
      <div id="title-overlay"></div>
      <div id="modal-backdrop" class="modal-backdrop hidden"></div>
      <div id="toast" class="hidden"></div>
    `;
      this.hudTop = this.root.querySelector("#hud-top");
      this.centerStage = this.root.querySelector("#center-stage");
      this.hudBottom = this.root.querySelector("#hud-bottom");
      this.tutorialBanner = this.root.querySelector("#tutorial-banner");
      this.titleOverlay = this.root.querySelector("#title-overlay");
      this.modalBackdrop = this.root.querySelector("#modal-backdrop");
      this.toastEl = this.root.querySelector("#toast");
    }
    renderTitle(unlockedLevel, badgeCount, isMuted) {
      this.hudTop.classList.add("hidden");
      this.hudBottom.classList.add("hidden");
      this.tutorialBanner.classList.add("hidden");
      this.centerStage.innerHTML = "";
      this.titleOverlay.classList.remove("hidden");
      const hasProgress = unlockedLevel > 1 || badgeCount > 0;
      this.titleOverlay.innerHTML = `
      <div class="title-card">
        <div class="title-emblem">\u{1F4A1} Behavioral Economics &amp; Smart Nudges</div>
        <h1 class="title-h1">CHOICE ARCHITECT</h1>
        <p class="title-sub">
          Redesign school cafeterias &amp; savings forms with ethical nudges\u2014helping people make healthier, smarter choices without banning freedom!
        </p>
        <div class="title-hero-row">
          <img class="title-avatar" src="assets/sprites/coach_maya.png" alt="Coach Maya" />
          <div class="title-pillars">
            <div>\u{1F34E} <strong>Eye-Level Placement</strong> \u2014 Put fresh foods up front</div>
            <div>\u2611\uFE0F <strong>Smart Defaults</strong> \u2014 Swap Opt-In vs. Opt-Out</div>
            <div>\u{1F91D} <strong>Compromise Bundles</strong> \u2014 Win over tough clients</div>
          </div>
        </div>
        <div class="title-actions">
          ${hasProgress ? `<button id="btn-continue" class="btn btn-success">\u25B6 Continue (Level ${unlockedLevel})</button>
                 <button id="btn-start" class="btn btn-secondary">Start Level 1</button>` : `<button id="btn-start" class="btn btn-primary" style="font-size:20px;padding:12px 28px;">\u25B6 Start Game</button>`}
          <button id="btn-title-mute" class="btn btn-secondary btn-sm">${isMuted ? "\u{1F507} Muted" : "\u{1F50A} Sound On"}</button>
        </div>
      </div>
    `;
      this.titleOverlay.querySelector("#btn-start")?.addEventListener("click", () => {
        this.cb.onStartNew();
      });
      this.titleOverlay.querySelector("#btn-continue")?.addEventListener("click", () => {
        this.cb.onContinue();
      });
      this.titleOverlay.querySelector("#btn-title-mute")?.addEventListener("click", (e) => {
        const muted = this.cb.onToggleMute();
        e.currentTarget.textContent = muted ? "\u{1F507} Muted" : "\u{1F50A} Sound On";
      });
    }
    hideTitle() {
      this.titleOverlay.classList.add("hidden");
      this.hudTop.classList.remove("hidden");
      this.hudBottom.classList.remove("hidden");
    }
    renderHUD(level, metrics, score, isMuted, comboTab) {
      const meters = [];
      if (level.targetNutrition !== void 0) {
        const ok = metrics.nutritionRate >= level.targetNutrition;
        meters.push(this.meterHtml("Healthy Nutrition", metrics.nutritionRate, level.targetNutrition, ok ? "#2ECC71" : "#F5A623"));
      }
      if (level.targetSavings !== void 0) {
        const ok = metrics.savingsRate >= level.targetSavings;
        meters.push(this.meterHtml("Savings Rate", metrics.savingsRate, level.targetSavings, ok ? "#1EA896" : "#F5A623"));
      }
      if (level.targetHappiness !== void 0) {
        const ok = metrics.clientHappiness >= level.targetHappiness;
        meters.push(this.meterHtml("Client Happiness", metrics.clientHappiness, level.targetHappiness, ok ? "#2ECC71" : "#EE6C4D"));
      }
      const freedomOk = metrics.freedomScore >= 100;
      this.hudTop.innerHTML = `
      <div class="hud-pill interactive">
        <span class="level-badge">LVL ${level.id}/${LEVELS.length}</span>
        <span class="level-title">${level.title}</span>
      </div>
      <div class="meters-group">
        ${meters.join("")}
        <div class="freedom-chip ${freedomOk ? "" : "warn"}" title="Ethical nudges never ban options or hide opt-out!">
          ${freedomOk ? "\u{1F6E1}\uFE0F Freedom 100%" : `\u26A0\uFE0F Freedom ${metrics.freedomScore}%`}
        </div>
      </div>
      <div class="hud-actions interactive">
        <button id="btn-guide" class="btn btn-secondary btn-sm">\u{1F4D8} Guide</button>
        <button id="btn-levels" class="btn btn-secondary btn-sm">\u{1F5FA}\uFE0F Levels</button>
        <button id="btn-mute" class="btn btn-secondary btn-sm" aria-label="Toggle Audio">${isMuted ? "\u{1F507}" : "\u{1F50A}"}</button>
      </div>
    `;
      this.hudTop.querySelector("#btn-guide")?.addEventListener("click", () => this.openGlossaryModal());
      this.hudTop.querySelector("#btn-levels")?.addEventListener("click", () => this.openLevelsModal(level.id));
      this.hudTop.querySelector("#btn-mute")?.addEventListener("click", (e) => {
        const muted = this.cb.onToggleMute();
        e.currentTarget.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      });
      const goalText = metrics.meetsTargets ? "\u2728 All targets met with 100% Freedom of Choice! Ready to launch!" : `\u{1F3AF} Goal: ${level.goalSummary}`;
      this.hudBottom.innerHTML = `
      <div class="goal-summary interactive">
        <strong>Score: ${score}</strong> &nbsp;\u2022&nbsp; ${goalText}
      </div>
      <div class="footer-btns interactive">
        ${level.mode === "combo" ? `<button id="btn-tab-cafe" class="tab-btn ${comboTab === "cafeteria" ? "active" : ""}">\u{1F37D}\uFE0F Cafeteria</button>
               <button id="btn-tab-form" class="tab-btn ${comboTab === "form" ? "active" : ""}">\u{1F4CB} Savings Form</button>` : ""}
        <button id="btn-reset" class="btn btn-secondary btn-sm">\u21BA Reset</button>
        <button id="btn-submit" class="btn ${metrics.meetsTargets ? "btn-success pulse" : "btn-primary"}">
          ${metrics.meetsTargets ? "\u{1F680} Launch Redesign!" : "\u2713 Check Design"}
        </button>
      </div>
    `;
      this.hudBottom.querySelector("#btn-reset")?.addEventListener("click", () => this.cb.onResetLevel());
      this.hudBottom.querySelector("#btn-submit")?.addEventListener("click", () => this.cb.onSubmitLevel());
      this.hudBottom.querySelector("#btn-tab-cafe")?.addEventListener("click", () => this.cb.onSetComboTab("cafeteria"));
      this.hudBottom.querySelector("#btn-tab-form")?.addEventListener("click", () => this.cb.onSetComboTab("form"));
    }
    meterHtml(label, value, target, color) {
      return `
      <div class="meter-card">
        <div class="meter-header">
          <span class="meter-label">${label}</span>
          <span class="meter-val">${value}% <small style="font-family:var(--font-body);font-size:11px;color:#52636E;">/ ${target}%</small></span>
        </div>
        <div class="meter-track">
          <div class="meter-fill" style="width:${value}%;background:${color};"></div>
          <div class="meter-target" style="left:${target}%;" title="Target: ${target}%"></div>
        </div>
      </div>
    `;
    }
    renderTutorialStep(step, visible) {
      if (!visible) {
        this.tutorialBanner.classList.add("hidden");
        return;
      }
      this.tutorialBanner.classList.remove("hidden");
      const messages = {
        1: {
          tag: "STEP 1 OF 3:",
          text: "Tap <strong>Fresh Fruit</strong> (Back Shelf) and tap <strong>Cookies</strong> (Eye-Level Front Row) to swap them! Notice Cookies stay on the menu."
        },
        2: {
          tag: "STEP 2 OF 3:",
          text: "Awesome nudge! Now move <strong>Garden Salad</strong> and <strong>Cool Water</strong> into the golden Eye-Level Front Row to push Healthy Nutrition past 72%!"
        },
        3: {
          tag: "STEP 3 OF 3:",
          text: "You reached the target while keeping <strong>100% Freedom of Choice</strong>! Tap <strong>\u{1F680} Launch Redesign!</strong> to celebrate!"
        }
      };
      const msg = messages[step] ?? messages[1];
      this.tutorialBanner.innerHTML = `
      <img class="coach-mini" src="assets/sprites/coach_maya.png" alt="Coach Maya" />
      <div class="tutorial-text">
        <span class="tutorial-step-tag">${msg.tag}</span>${msg.text}
      </div>
    `;
    }
    renderFormPanel(level, selections, visible) {
      if (!visible || !level.questions) {
        this.centerStage.innerHTML = "";
        return;
      }
      const sectionsHtml = level.questions.map((q) => {
        const current = selections[q.id] ?? q.defaultChoiceId;
        const choicesHtml = q.choices.map((c) => {
          const isSel = current === c.id;
          const isUnethical = Boolean(c.freedomPenalty && c.freedomPenalty > 0);
          return `
              <button
                type="button"
                class="option-card ${isSel ? "selected" : ""} ${isUnethical ? "unethical" : ""}"
                data-qid="${q.id}"
                data-cid="${c.id}"
              >
                <div class="option-top">
                  <span class="option-check">${isSel ? "\u2713" : ""}</span>
                  <span>${c.label}</span>
                </div>
                <div class="option-desc">${c.description}</div>
              </button>
            `;
        }).join("");
        return `
          <div class="form-section">
            <div class="form-section-title">
              <span>${q.title}</span>
              <span class="concept-tag">${q.conceptTag}</span>
            </div>
            <div class="option-grid">${choicesHtml}</div>
          </div>
        `;
      }).join("");
      this.centerStage.innerHTML = `
      <div id="form-panel" class="interactive">
        <div class="clipboard-header">
          <div>
            <h2 class="clipboard-title">\u{1F4CB} ${level.formTitle ?? "Form Redesign"}</h2>
            <p class="clipboard-sub">${level.formSubtitle ?? ""}</p>
          </div>
          ${level.toughClient ? '<span class="level-badge" style="background:var(--coral);">\u{1F525} Tough Client</span>' : ""}
        </div>
        ${level.clientQuote ? `<div class="client-quote"><span>\u{1F4AC}</span><span>${level.clientQuote}</span></div>` : ""}
        ${sectionsHtml}
      </div>
    `;
      this.centerStage.querySelectorAll(".option-card").forEach((btn) => {
        btn.addEventListener("click", () => {
          const qid = btn.dataset.qid;
          const cid = btn.dataset.cid;
          if (qid && cid) {
            this.cb.onSelectFormOption(qid, cid);
          }
        });
      });
    }
    showConceptModal(concept, levelTitle) {
      this.activeModal = "concept";
      this.modalBackdrop.classList.remove("hidden");
      this.modalBackdrop.innerHTML = `
      <div class="modal-card">
        <div class="modal-head">
          <img class="modal-portrait" src="assets/sprites/coach_maya.png" alt="Coach Maya" />
          <div>
            <div class="modal-kicker">Coach Maya \u2022 ${concept.kicker}</div>
            <h2 class="modal-title">${concept.term}</h2>
          </div>
        </div>
        <div class="modal-body">${concept.definition}</div>
        <div class="example-box">\u{1F30D} ${concept.realWorldExample}</div>
        <div class="modal-footer">
          <button id="btn-modal-ok" class="btn btn-primary">Got It \u2014 Start ${levelTitle}!</button>
        </div>
      </div>
    `;
      this.modalBackdrop.querySelector("#btn-modal-ok")?.addEventListener("click", () => {
        this.closeModal();
        this.cb.onDismissModal();
      });
    }
    showCelebrationModal(level, metrics, isFinalLevel) {
      this.activeModal = "celebration";
      this.modalBackdrop.classList.remove("hidden");
      const statPills = [];
      if (level.targetNutrition !== void 0) {
        statPills.push(`<span class="stat-pill">\u{1F957} Healthy Rate: ${metrics.nutritionRate}%</span>`);
      }
      if (level.targetSavings !== void 0) {
        statPills.push(`<span class="stat-pill">\u{1F4B0} Savings Rate: ${metrics.savingsRate}%</span>`);
      }
      if (level.targetHappiness !== void 0) {
        statPills.push(`<span class="stat-pill">\u{1F60A} Client Mood: ${metrics.clientHappiness}%</span>`);
      }
      statPills.push(`<span class="stat-pill">\u{1F6E1}\uFE0F Freedom: ${metrics.freedomScore}%</span>`);
      this.modalBackdrop.innerHTML = `
      <div class="modal-card">
        <div class="modal-head">
          <img class="modal-portrait" src="assets/sprites/coach_maya.png" alt="Coach Maya" />
          <div>
            <div class="modal-kicker">${isFinalLevel ? "All Challenges Mastered!" : "Milestone Unlocked!"}</div>
            <h2 class="modal-title">\u{1F389} Redesign Launched!</h2>
          </div>
        </div>
        <div class="badge-showcase">
          <div class="badge-icon">${level.badge.icon}</div>
          <div class="badge-name">Badge Earned: ${level.badge.name}</div>
          <div style="font-size:13.5px;color:#52636E;margin-top:4px;">${level.badge.description}</div>
        </div>
        <div class="stats-row">${statPills.join("")}</div>
        <div class="example-box">\u{1F4A1} <strong>Takeaway:</strong> ${level.takeaway}</div>
        <div class="modal-footer">
          <button id="btn-next-level" class="btn btn-success">
            ${isFinalLevel ? "\u{1F3C6} Play Again from Level 1" : `Next: Level ${level.id + 1} \u2192`}
          </button>
        </div>
      </div>
    `;
      this.modalBackdrop.querySelector("#btn-next-level")?.addEventListener("click", () => {
        this.closeModal();
        this.cb.onNextLevel();
      });
    }
    openGlossaryModal() {
      this.activeModal = "glossary";
      this.modalBackdrop.classList.remove("hidden");
      const items = Object.values(CONCEPTS).map(
        (c) => `
        <div class="glossary-item">
          <h4>${c.term}</h4>
          <p>${c.definition}</p>
        </div>
      `
      ).join("");
      this.modalBackdrop.innerHTML = `
      <div class="modal-card">
        <div class="modal-head">
          <img class="modal-portrait" src="assets/sprites/coach_maya.png" alt="Coach Maya" />
          <div>
            <div class="modal-kicker">Plain-Language Dictionary</div>
            <h2 class="modal-title">\u{1F4D8} Nudge Field Guide</h2>
          </div>
        </div>
        <div>${items}</div>
        <div class="modal-footer" style="margin-top:12px;">
          <button id="btn-close-glossary" class="btn btn-primary">Back to Designing</button>
        </div>
      </div>
    `;
      this.modalBackdrop.querySelector("#btn-close-glossary")?.addEventListener("click", () => {
        this.closeModal();
        this.cb.onDismissModal();
      });
    }
    openLevelsModal(currentLevelId) {
      this.activeModal = "levels";
      this.modalBackdrop.classList.remove("hidden");
      const items = LEVELS.map(
        (lvl) => `
      <button
        type="button"
        class="option-card ${lvl.id === currentLevelId ? "selected" : ""}"
        data-level="${lvl.id}"
        style="width:100%;margin-bottom:8px;"
      >
        <div class="option-top">
          <span>${lvl.badge.icon}</span>
          <span>Level ${lvl.id}: ${lvl.title}</span>
        </div>
        <div class="option-desc">${lvl.subtitle}</div>
      </button>
    `
      ).join("");
      this.modalBackdrop.innerHTML = `
      <div class="modal-card">
        <div class="modal-head">
          <img class="modal-portrait" src="assets/sprites/coach_maya.png" alt="Coach Maya" />
          <div>
            <div class="modal-kicker">Jump to Any Scenario</div>
            <h2 class="modal-title">\u{1F5FA}\uFE0F Choose a Challenge</h2>
          </div>
        </div>
        <div>${items}</div>
        <div class="modal-footer" style="margin-top:10px;">
          <button id="btn-close-levels" class="btn btn-secondary">Close</button>
        </div>
      </div>
    `;
      this.modalBackdrop.querySelectorAll("[data-level]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = Number(btn.dataset.level);
          this.closeModal();
          this.cb.onSelectLevel(id);
        });
      });
      this.modalBackdrop.querySelector("#btn-close-levels")?.addEventListener("click", () => {
        this.closeModal();
        this.cb.onDismissModal();
      });
    }
    closeModal() {
      this.activeModal = "none";
      this.modalBackdrop.classList.add("hidden");
      this.modalBackdrop.innerHTML = "";
    }
    isModalOpen() {
      return this.activeModal !== "none";
    }
    showToast(message) {
      this.toastEl.textContent = message;
      this.toastEl.classList.remove("hidden");
      if (this.toastTimer) window.clearTimeout(this.toastTimer);
      this.toastTimer = window.setTimeout(() => {
        this.toastEl.classList.add("hidden");
      }, 2600);
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedLevel: 1,
    completedLevels: [],
    earnedBadges: [],
    unlockedConcepts: ["eye_level_nudge"],
    bestScore: 0
  };
  var ChoiceArchitectApp = class {
    game;
    scene;
    ui;
    screen = "title";
    saveData = { ...DEFAULT_SAVE };
    currentLevel = LEVELS[0];
    grid = [];
    formSelections = {};
    comboTab = "cafeteria";
    metrics = {
      nutritionRate: 0,
      savingsRate: 0,
      clientHappiness: 100,
      freedomScore: 100,
      meetsTargets: false,
      missingReasons: []
    };
    score = 0;
    tutorialStep = 1;
    seenConceptsThisSession = /* @__PURE__ */ new Set();
    sceneReady = false;
    paused = false;
    async init() {
      if (document.fonts && document.fonts.ready) {
        await Promise.race([
          document.fonts.ready,
          new Promise((r) => setTimeout(r, 800))
        ]);
      }
      const raw = await loadState("choice_architect_save", DEFAULT_SAVE);
      this.saveData = {
        ...DEFAULT_SAVE,
        ...raw,
        unlockedLevel: Number.isFinite(raw.unlockedLevel) && (raw.unlockedLevel ?? 1) >= 1 ? Math.min(LEVELS.length, raw.unlockedLevel) : 1,
        completedLevels: Array.isArray(raw.completedLevels) ? raw.completedLevels : [],
        earnedBadges: Array.isArray(raw.earnedBadges) ? raw.earnedBadges : [],
        unlockedConcepts: Array.isArray(raw.unlockedConcepts) ? raw.unlockedConcepts : [...DEFAULT_SAVE.unlockedConcepts],
        bestScore: Number.isFinite(raw.bestScore) ? raw.bestScore : 0
      };
      void gameAudio.preload();
      const uiRoot = document.getElementById("ui-root");
      this.ui = new OverlayUI(uiRoot, {
        onStartNew: () => {
          gameAudio.unlockAndStartBgm();
          gameAudio.playClick();
          this.startGame(1);
        },
        onContinue: () => {
          gameAudio.unlockAndStartBgm();
          gameAudio.playClick();
          this.startGame(this.saveData.unlockedLevel);
        },
        onSelectFormOption: (qid, cid) => this.selectFormOption(qid, cid),
        onSubmitLevel: () => this.submitLevel(),
        onResetLevel: () => {
          gameAudio.playClick();
          this.loadLevel(this.currentLevel.id, false);
        },
        onNextLevel: () => {
          gameAudio.playClick();
          const nextId = this.currentLevel.id < LEVELS.length ? this.currentLevel.id + 1 : 1;
          this.loadLevel(nextId, true);
        },
        onSelectLevel: (levelId) => {
          gameAudio.playClick();
          this.loadLevel(levelId, true);
        },
        onToggleMute: () => {
          const muted = gameAudio.toggleMute();
          return muted;
        },
        onSetComboTab: (tab) => {
          gameAudio.playClick();
          this.comboTab = tab;
          this.syncSceneAndUI();
        },
        onDismissModal: () => {
          gameAudio.playClick();
          this.syncTutorialHighlights();
        }
      });
      this.scene = new CafeteriaScene();
      this.scene.setCallbacks({
        onSwapTiles: (a, b) => this.swapTiles(a, b),
        onTileSelected: () => gameAudio.playClick(),
        onReady: () => {
          this.sceneReady = true;
          if (this.screen === "title") {
            const demoLvl = LEVELS[0];
            this.scene.configureBoard(
              ["fruit", "salad", "water", "cookie", "fries", "soda", "fruit", "salad", "water"],
              demoLvl.gridCols ?? 3,
              demoLvl.gridRows ?? 3,
              false,
              false,
              78
            );
          } else {
            this.syncSceneAndUI();
          }
        }
      });
      this.game = new import_phaser2.default.Game({
        type: import_phaser2.default.AUTO,
        parent: "game-container",
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#F4EFE2",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          autoCenter: import_phaser2.default.Scale.NO_CENTER
        },
        render: {
          antialias: true,
          mipmapFilter: "LINEAR_MIPMAP_LINEAR"
        },
        scene: [this.scene]
      });
      this.game.canvas?.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
      registerAutoSave(
        () => ({
          choice_architect_save: {
            ...this.saveData,
            bestScore: Math.max(this.saveData.bestScore, this.score)
          }
        }),
        { intervalMs: 12e3 }
      );
      this.ui.renderTitle(
        this.saveData.unlockedLevel,
        this.saveData.earnedBadges.length,
        gameAudio.isMuted()
      );
      window.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          if (this.screen === "title") {
            e.preventDefault();
            gameAudio.unlockAndStartBgm();
            gameAudio.playClick();
            this.startGame(1);
          } else if (this.ui.isModalOpen()) {
            const okBtn = document.querySelector(
              "#btn-modal-ok, #btn-next-level, #btn-close-glossary"
            );
            if (okBtn) {
              e.preventDefault();
              okBtn.click();
            }
          }
        }
      });
      this.exposeWindowHandle();
    }
    startGame(levelId = 1) {
      this.screen = "playing";
      this.ui.hideTitle();
      this.loadLevel(levelId, true);
    }
    loadLevel(levelId, showIntroConcept = true) {
      const found = LEVELS.find((l) => l.id === levelId) ?? LEVELS[0];
      this.currentLevel = found;
      this.comboTab = found.mode === "form" ? "form" : "cafeteria";
      this.grid = found.initialGrid ? [...found.initialGrid] : [];
      this.formSelections = {};
      if (found.questions) {
        for (const q of found.questions) {
          this.formSelections[q.id] = q.defaultChoiceId;
        }
      }
      this.tutorialStep = found.isTutorial ? 1 : 0;
      this.recomputeMetrics();
      this.syncSceneAndUI();
      if (!this.saveData.unlockedConcepts.includes(found.introConceptId)) {
        this.saveData.unlockedConcepts.push(found.introConceptId);
      }
      const concept = CONCEPTS[found.introConceptId];
      if (showIntroConcept && concept && !this.seenConceptsThisSession.has(found.introConceptId)) {
        this.seenConceptsThisSession.add(found.introConceptId);
        this.ui.showConceptModal(concept, found.title);
      }
      this.syncWindowState();
    }
    swapTiles(indexA, indexB) {
      if (this.screen !== "playing") return;
      if (indexA < 0 || indexB < 0 || indexA >= this.grid.length || indexB >= this.grid.length) return;
      if (indexA === indexB) return;
      const prevNutrition = this.metrics.nutritionRate;
      const tmp = this.grid[indexA];
      this.grid[indexA] = this.grid[indexB];
      this.grid[indexB] = tmp;
      this.recomputeMetrics();
      const delta = this.metrics.nutritionRate - prevNutrition;
      gameAudio.playSwap();
      if (delta >= 5) {
        gameAudio.playNudgeUp();
      }
      if (this.sceneReady) {
        this.scene.updateGrid(this.grid, this.metrics.nutritionRate, indexA, indexB);
        if (delta !== 0) {
          const targetSlot = Math.min(indexA, indexB);
          this.scene.showFloatingFeedback(
            targetSlot,
            delta > 0 ? `+${delta}% Healthy!` : `${delta}% Healthy`,
            delta > 0
          );
        }
      }
      this.advanceTutorialIfNeeded();
      this.syncUIOnly();
      this.syncWindowState();
    }
    selectFormOption(questionId, choiceId) {
      if (this.screen !== "playing") return;
      const prevSavings = this.metrics.savingsRate;
      const prevFreedom = this.metrics.freedomScore;
      this.formSelections[questionId] = choiceId;
      this.recomputeMetrics();
      if (this.metrics.freedomScore < prevFreedom) {
        gameAudio.playWarn();
        this.ui.showToast("\u26A0\uFE0F Locking opt-out restricts Freedom of Choice! Try an ethical nudge instead.");
      } else if (this.metrics.savingsRate > prevSavings + 6) {
        gameAudio.playNudgeUp();
      } else {
        gameAudio.playToggle();
      }
      this.syncUIOnly();
      this.syncWindowState();
    }
    submitLevel() {
      if (this.screen !== "playing") return false;
      this.recomputeMetrics();
      if (!this.metrics.meetsTargets) {
        gameAudio.playWarn();
        this.ui.showToast(this.metrics.missingReasons[0] ?? "Keep tweaking your nudges!");
        return false;
      }
      const levelBonus = 150 + this.currentLevel.id * 50;
      this.score += levelBonus;
      if (!this.saveData.completedLevels.includes(this.currentLevel.id)) {
        this.saveData.completedLevels.push(this.currentLevel.id);
      }
      if (!this.saveData.earnedBadges.includes(this.currentLevel.badge.id)) {
        this.saveData.earnedBadges.push(this.currentLevel.badge.id);
      }
      if (this.currentLevel.id < LEVELS.length) {
        this.saveData.unlockedLevel = Math.max(
          this.saveData.unlockedLevel,
          this.currentLevel.id + 1
        );
      }
      this.saveData.bestScore = Math.max(this.saveData.bestScore, this.score);
      void saveState("choice_architect_save", this.saveData);
      gameAudio.playCelebrate();
      if (this.sceneReady) {
        this.scene.burstConfetti();
      }
      this.ui.renderTutorialStep(0, false);
      this.ui.showCelebrationModal(
        this.currentLevel,
        this.metrics,
        this.currentLevel.id === LEVELS.length
      );
      this.syncWindowState();
      return true;
    }
    recomputeMetrics() {
      this.metrics = evaluateLevel(this.currentLevel, this.grid, this.formSelections);
    }
    advanceTutorialIfNeeded() {
      if (!this.currentLevel.isTutorial) return;
      const cols = this.currentLevel.gridCols ?? 3;
      let eyeHealthy = 0;
      for (let c = 0; c < cols; c++) {
        if (FOOD_ITEMS[this.grid[c]]?.healthy) eyeHealthy++;
      }
      if (this.metrics.meetsTargets) {
        this.tutorialStep = 3;
      } else if (eyeHealthy >= 1) {
        this.tutorialStep = 2;
      } else {
        this.tutorialStep = 1;
      }
      this.syncTutorialHighlights();
    }
    syncTutorialHighlights() {
      if (!this.sceneReady) return;
      if (!this.currentLevel.isTutorial || this.ui.isModalOpen()) {
        this.scene.setTutorialHighlights([]);
        return;
      }
      if (this.tutorialStep === 1) {
        this.scene.setTutorialHighlights([0, 6]);
      } else if (this.tutorialStep === 2) {
        const cols = this.currentLevel.gridCols ?? 3;
        const highlights = [];
        for (let c = 0; c < cols; c++) {
          if (!FOOD_ITEMS[this.grid[c]]?.healthy) highlights.push(c);
        }
        for (let i = cols; i < this.grid.length; i++) {
          if (FOOD_ITEMS[this.grid[i]]?.healthy) highlights.push(i);
        }
        this.scene.setTutorialHighlights(highlights.slice(0, 2));
      } else {
        this.scene.setTutorialHighlights([]);
      }
    }
    syncSceneAndUI() {
      const showCafeteria = this.currentLevel.mode === "cafeteria" || this.currentLevel.mode === "combo" && this.comboTab === "cafeteria";
      if (this.sceneReady) {
        const cols = this.currentLevel.gridCols ?? 3;
        const rows = this.currentLevel.gridRows ?? 3;
        const displayGrid = this.grid.length > 0 ? this.grid : ["fruit", "salad", "water", "cookie", "fries", "soda", "fruit", "salad", "water"];
        this.scene.configureBoard(
          displayGrid,
          cols,
          rows,
          showCafeteria,
          !showCafeteria,
          this.metrics.nutritionRate || 75
        );
        this.syncTutorialHighlights();
      }
      this.syncUIOnly();
    }
    syncUIOnly() {
      const showForm = this.currentLevel.mode === "form" || this.currentLevel.mode === "combo" && this.comboTab === "form";
      this.ui.renderHUD(
        this.currentLevel,
        this.metrics,
        this.score,
        gameAudio.isMuted(),
        this.comboTab
      );
      this.ui.renderFormPanel(this.currentLevel, this.formSelections, showForm);
      this.ui.renderTutorialStep(
        this.tutorialStep,
        Boolean(this.currentLevel.isTutorial && this.tutorialStep > 0)
      );
    }
    exposeWindowHandle() {
      const handle = {
        state: {
          screen: this.screen,
          score: this.score,
          lives: 3,
          level: this.currentLevel.id,
          mode: this.currentLevel.mode,
          nutritionRate: this.metrics.nutritionRate,
          savingsRate: this.metrics.savingsRate,
          clientHappiness: this.metrics.clientHappiness,
          freedomScore: this.metrics.freedomScore,
          meetsTargets: this.metrics.meetsTargets,
          tutorialStep: this.tutorialStep,
          player: { x: 0, y: 0 }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            if (this.sceneReady && !this.paused) {
              this.scene.stepSimulation(dt);
            }
          }
        },
        pause: () => {
          this.paused = true;
          this.scene?.scene.pause();
        },
        resume: () => {
          this.paused = false;
          this.scene?.scene.resume();
        },
        startGame: (levelId) => this.startGame(levelId ?? 1),
        loadLevel: (levelId) => this.loadLevel(levelId, false),
        dismissModal: () => {
          this.ui.closeModal();
          this.syncTutorialHighlights();
        },
        swapTiles: (a, b) => this.swapTiles(a, b),
        selectFormOption: (qid, cid) => this.selectFormOption(qid, cid),
        submitLevel: () => this.submitLevel()
      };
      window.game = handle;
    }
    syncWindowState() {
      if (!window.game) return;
      window.game.state.screen = this.screen;
      window.game.state.score = this.score;
      window.game.state.level = this.currentLevel.id;
      window.game.state.mode = this.currentLevel.mode;
      window.game.state.nutritionRate = this.metrics.nutritionRate;
      window.game.state.savingsRate = this.metrics.savingsRate;
      window.game.state.clientHappiness = this.metrics.clientHappiness;
      window.game.state.freedomScore = this.metrics.freedomScore;
      window.game.state.meetsTargets = this.metrics.meetsTargets;
      window.game.state.tutorialStep = this.tutorialStep;
    }
  };
  var app = new ChoiceArchitectApp();
  void app.init();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLURkTUdHTy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2RhdGEvbGV2ZWxzLnRzIiwgIi4uL3NyYy9zY2VuZXMvQ2FmZXRlcmlhU2NlbmUudHMiLCAiLi4vc3JjL3NpbXVsYXRpb24udHMiLCAiLi4vc3JjL3VpL092ZXJsYXlVSS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgZ2FtZUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBDT05DRVBUUywgRk9PRF9JVEVNUywgTEVWRUxTIH0gZnJvbSAnLi9kYXRhL2xldmVscyc7XG5pbXBvcnQgeyBDYWZldGVyaWFTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0NhZmV0ZXJpYVNjZW5lJztcbmltcG9ydCB7IGV2YWx1YXRlTGV2ZWwgfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBGb29kSWQsIEdhbWVIYW5kbGUsIExldmVsRGVmLCBTYXZlRGF0YSwgU2ltdWxhdGlvbk1ldHJpY3MgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IE92ZXJsYXlVSSB9IGZyb20gJy4vdWkvT3ZlcmxheVVJJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgdW5sb2NrZWRMZXZlbDogMSxcbiAgY29tcGxldGVkTGV2ZWxzOiBbXSxcbiAgZWFybmVkQmFkZ2VzOiBbXSxcbiAgdW5sb2NrZWRDb25jZXB0czogWydleWVfbGV2ZWxfbnVkZ2UnXSxcbiAgYmVzdFNjb3JlOiAwLFxufTtcblxuY2xhc3MgQ2hvaWNlQXJjaGl0ZWN0QXBwIHtcbiAgcHJpdmF0ZSBnYW1lITogUGhhc2VyLkdhbWU7XG4gIHByaXZhdGUgc2NlbmUhOiBDYWZldGVyaWFTY2VuZTtcbiAgcHJpdmF0ZSB1aSE6IE92ZXJsYXlVSTtcblxuICBwcml2YXRlIHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3ZlcicgPSAndGl0bGUnO1xuICBwcml2YXRlIHNhdmVEYXRhOiBTYXZlRGF0YSA9IHsgLi4uREVGQVVMVF9TQVZFIH07XG4gIHByaXZhdGUgY3VycmVudExldmVsOiBMZXZlbERlZiA9IExFVkVMU1swXTtcbiAgcHJpdmF0ZSBncmlkOiBGb29kSWRbXSA9IFtdO1xuICBwcml2YXRlIGZvcm1TZWxlY3Rpb25zOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge307XG4gIHByaXZhdGUgY29tYm9UYWI6ICdjYWZldGVyaWEnIHwgJ2Zvcm0nID0gJ2NhZmV0ZXJpYSc7XG4gIHByaXZhdGUgbWV0cmljczogU2ltdWxhdGlvbk1ldHJpY3MgPSB7XG4gICAgbnV0cml0aW9uUmF0ZTogMCxcbiAgICBzYXZpbmdzUmF0ZTogMCxcbiAgICBjbGllbnRIYXBwaW5lc3M6IDEwMCxcbiAgICBmcmVlZG9tU2NvcmU6IDEwMCxcbiAgICBtZWV0c1RhcmdldHM6IGZhbHNlLFxuICAgIG1pc3NpbmdSZWFzb25zOiBbXSxcbiAgfTtcblxuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSB0dXRvcmlhbFN0ZXAgPSAxO1xuICBwcml2YXRlIHNlZW5Db25jZXB0c1RoaXNTZXNzaW9uID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgc2NlbmVSZWFkeSA9IGZhbHNlO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgLy8gV2FpdCBmb3IgY3VyYXRlZCBvZmZsaW5lIGZvbnRzIHNvIGNhbnZhcyB0ZXh0IHJlbmRlcnMgY2xlYW5seVxuICAgIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIG5ldyBQcm9taXNlKChyKSA9PiBzZXRUaW1lb3V0KHIsIDgwMCkpLFxuICAgICAgXSk7XG4gICAgfVxuXG4gICAgLy8gTG9hZCBzYXZlZCBwcm9ncmVzcyBkZWZlbnNpdmVseVxuICAgIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPj4oJ2Nob2ljZV9hcmNoaXRlY3Rfc2F2ZScsIERFRkFVTFRfU0FWRSk7XG4gICAgdGhpcy5zYXZlRGF0YSA9IHtcbiAgICAgIC4uLkRFRkFVTFRfU0FWRSxcbiAgICAgIC4uLnJhdyxcbiAgICAgIHVubG9ja2VkTGV2ZWw6XG4gICAgICAgIE51bWJlci5pc0Zpbml0ZShyYXcudW5sb2NrZWRMZXZlbCkgJiYgKHJhdy51bmxvY2tlZExldmVsID8/IDEpID49IDFcbiAgICAgICAgICA/IE1hdGgubWluKExFVkVMUy5sZW5ndGgsIHJhdy51bmxvY2tlZExldmVsIGFzIG51bWJlcilcbiAgICAgICAgICA6IDEsXG4gICAgICBjb21wbGV0ZWRMZXZlbHM6IEFycmF5LmlzQXJyYXkocmF3LmNvbXBsZXRlZExldmVscykgPyByYXcuY29tcGxldGVkTGV2ZWxzIDogW10sXG4gICAgICBlYXJuZWRCYWRnZXM6IEFycmF5LmlzQXJyYXkocmF3LmVhcm5lZEJhZGdlcykgPyByYXcuZWFybmVkQmFkZ2VzIDogW10sXG4gICAgICB1bmxvY2tlZENvbmNlcHRzOiBBcnJheS5pc0FycmF5KHJhdy51bmxvY2tlZENvbmNlcHRzKVxuICAgICAgICA/IHJhdy51bmxvY2tlZENvbmNlcHRzXG4gICAgICAgIDogWy4uLkRFRkFVTFRfU0FWRS51bmxvY2tlZENvbmNlcHRzXSxcbiAgICAgIGJlc3RTY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdy5iZXN0U2NvcmUpID8gKHJhdy5iZXN0U2NvcmUgYXMgbnVtYmVyKSA6IDAsXG4gICAgfTtcblxuICAgIC8vIFByZWxvYWQgYXVkaW8gYXNzZXRzIChwbGF5YmFjayBzdGFydHMgb25seSBhZnRlciBmaXJzdCBnZXN0dXJlKVxuICAgIHZvaWQgZ2FtZUF1ZGlvLnByZWxvYWQoKTtcblxuICAgIC8vIEluaXRpYWxpemUgVUkgb3ZlcmxheVxuICAgIGNvbnN0IHVpUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1yb290JykhO1xuICAgIHRoaXMudWkgPSBuZXcgT3ZlcmxheVVJKHVpUm9vdCwge1xuICAgICAgb25TdGFydE5ldzogKCkgPT4ge1xuICAgICAgICBnYW1lQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgZ2FtZUF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZSgxKTtcbiAgICAgIH0sXG4gICAgICBvbkNvbnRpbnVlOiAoKSA9PiB7XG4gICAgICAgIGdhbWVBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBnYW1lQXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuc3RhcnRHYW1lKHRoaXMuc2F2ZURhdGEudW5sb2NrZWRMZXZlbCk7XG4gICAgICB9LFxuICAgICAgb25TZWxlY3RGb3JtT3B0aW9uOiAocWlkLCBjaWQpID0+IHRoaXMuc2VsZWN0Rm9ybU9wdGlvbihxaWQsIGNpZCksXG4gICAgICBvblN1Ym1pdExldmVsOiAoKSA9PiB0aGlzLnN1Ym1pdExldmVsKCksXG4gICAgICBvblJlc2V0TGV2ZWw6ICgpID0+IHtcbiAgICAgICAgZ2FtZUF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmN1cnJlbnRMZXZlbC5pZCwgZmFsc2UpO1xuICAgICAgfSxcbiAgICAgIG9uTmV4dExldmVsOiAoKSA9PiB7XG4gICAgICAgIGdhbWVBdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgY29uc3QgbmV4dElkID0gdGhpcy5jdXJyZW50TGV2ZWwuaWQgPCBMRVZFTFMubGVuZ3RoID8gdGhpcy5jdXJyZW50TGV2ZWwuaWQgKyAxIDogMTtcbiAgICAgICAgdGhpcy5sb2FkTGV2ZWwobmV4dElkLCB0cnVlKTtcbiAgICAgIH0sXG4gICAgICBvblNlbGVjdExldmVsOiAobGV2ZWxJZCkgPT4ge1xuICAgICAgICBnYW1lQXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMubG9hZExldmVsKGxldmVsSWQsIHRydWUpO1xuICAgICAgfSxcbiAgICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4ge1xuICAgICAgICBjb25zdCBtdXRlZCA9IGdhbWVBdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHJldHVybiBtdXRlZDtcbiAgICAgIH0sXG4gICAgICBvblNldENvbWJvVGFiOiAodGFiKSA9PiB7XG4gICAgICAgIGdhbWVBdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgdGhpcy5jb21ib1RhYiA9IHRhYjtcbiAgICAgICAgdGhpcy5zeW5jU2NlbmVBbmRVSSgpO1xuICAgICAgfSxcbiAgICAgIG9uRGlzbWlzc01vZGFsOiAoKSA9PiB7XG4gICAgICAgIGdhbWVBdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgdGhpcy5zeW5jVHV0b3JpYWxIaWdobGlnaHRzKCk7XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgLy8gQm9vdCBQaGFzZXIgNFxuICAgIHRoaXMuc2NlbmUgPSBuZXcgQ2FmZXRlcmlhU2NlbmUoKTtcbiAgICB0aGlzLnNjZW5lLnNldENhbGxiYWNrcyh7XG4gICAgICBvblN3YXBUaWxlczogKGEsIGIpID0+IHRoaXMuc3dhcFRpbGVzKGEsIGIpLFxuICAgICAgb25UaWxlU2VsZWN0ZWQ6ICgpID0+IGdhbWVBdWRpby5wbGF5Q2xpY2soKSxcbiAgICAgIG9uUmVhZHk6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zY2VuZVJlYWR5ID0gdHJ1ZTtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgICAgY29uc3QgZGVtb0x2bCA9IExFVkVMU1swXTtcbiAgICAgICAgICB0aGlzLnNjZW5lLmNvbmZpZ3VyZUJvYXJkKFxuICAgICAgICAgICAgWydmcnVpdCcsICdzYWxhZCcsICd3YXRlcicsICdjb29raWUnLCAnZnJpZXMnLCAnc29kYScsICdmcnVpdCcsICdzYWxhZCcsICd3YXRlciddLFxuICAgICAgICAgICAgZGVtb0x2bC5ncmlkQ29scyA/PyAzLFxuICAgICAgICAgICAgZGVtb0x2bC5ncmlkUm93cyA/PyAzLFxuICAgICAgICAgICAgZmFsc2UsXG4gICAgICAgICAgICBmYWxzZSxcbiAgICAgICAgICAgIDc4XG4gICAgICAgICAgKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnN5bmNTY2VuZUFuZFVJKCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICB0aGlzLmdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICAgIGJhY2tncm91bmRDb2xvcjogJyNGNEVGRTInLFxuICAgICAgc2NhbGU6IHtcbiAgICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICAgIH0sXG4gICAgICByZW5kZXI6IHtcbiAgICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICB9LFxuICAgICAgc2NlbmU6IFt0aGlzLnNjZW5lXSxcbiAgICB9KTtcblxuICAgIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICAgIHRoaXMuZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIH0pO1xuXG4gICAgLy8gQXV0by1zYXZlIG9uIHRhYiBjbG9zZSAmIHBlcmlvZGljYWxseVxuICAgIHJlZ2lzdGVyQXV0b1NhdmUoXG4gICAgICAoKSA9PiAoe1xuICAgICAgICBjaG9pY2VfYXJjaGl0ZWN0X3NhdmU6IHtcbiAgICAgICAgICAuLi50aGlzLnNhdmVEYXRhLFxuICAgICAgICAgIGJlc3RTY29yZTogTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5iZXN0U2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgICB9LFxuICAgICAgfSksXG4gICAgICB7IGludGVydmFsTXM6IDEyMDAwIH1cbiAgICApO1xuXG4gICAgLy8gU2hvdyBUaXRsZSBvdmVybGF5IGltbWVkaWF0ZWx5IG92ZXIgdGhlIGxpdmUgY2FmZXRlcmlhIHNjZW5lXG4gICAgdGhpcy51aS5yZW5kZXJUaXRsZShcbiAgICAgIHRoaXMuc2F2ZURhdGEudW5sb2NrZWRMZXZlbCxcbiAgICAgIHRoaXMuc2F2ZURhdGEuZWFybmVkQmFkZ2VzLmxlbmd0aCxcbiAgICAgIGdhbWVBdWRpby5pc011dGVkKClcbiAgICApO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXQ6IEVudGVyL1NwYWNlIHN0YXJ0cyBmcm9tIHRpdGxlIG9yIGRpc21pc3NlcyBvcGVuIGNvbmNlcHQgbW9kYWxcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgZ2FtZUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgICAgZ2FtZUF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICAgIHRoaXMuc3RhcnRHYW1lKDEpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMudWkuaXNNb2RhbE9wZW4oKSkge1xuICAgICAgICAgIGNvbnN0IG9rQnRuID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvcjxIVE1MQnV0dG9uRWxlbWVudD4oXG4gICAgICAgICAgICAnI2J0bi1tb2RhbC1vaywgI2J0bi1uZXh0LWxldmVsLCAjYnRuLWNsb3NlLWdsb3NzYXJ5J1xuICAgICAgICAgICk7XG4gICAgICAgICAgaWYgKG9rQnRuKSB7XG4gICAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgICBva0J0bi5jbGljaygpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gUmVnaXN0ZXIgd2luZG93LmdhbWUgaGFuZGxlIGZvciBkZXRlcm1pbmlzdGljIHBsYXl0ZXN0aW5nXG4gICAgdGhpcy5leHBvc2VXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHN0YXJ0R2FtZShsZXZlbElkID0gMSk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudWkuaGlkZVRpdGxlKCk7XG4gICAgdGhpcy5sb2FkTGV2ZWwobGV2ZWxJZCwgdHJ1ZSk7XG4gIH1cblxuICBsb2FkTGV2ZWwobGV2ZWxJZDogbnVtYmVyLCBzaG93SW50cm9Db25jZXB0ID0gdHJ1ZSk6IHZvaWQge1xuICAgIGNvbnN0IGZvdW5kID0gTEVWRUxTLmZpbmQoKGwpID0+IGwuaWQgPT09IGxldmVsSWQpID8/IExFVkVMU1swXTtcbiAgICB0aGlzLmN1cnJlbnRMZXZlbCA9IGZvdW5kO1xuICAgIHRoaXMuY29tYm9UYWIgPSBmb3VuZC5tb2RlID09PSAnZm9ybScgPyAnZm9ybScgOiAnY2FmZXRlcmlhJztcblxuICAgIC8vIEluaXRpYWxpemUgZ3JpZFxuICAgIHRoaXMuZ3JpZCA9IGZvdW5kLmluaXRpYWxHcmlkID8gWy4uLmZvdW5kLmluaXRpYWxHcmlkXSA6IFtdO1xuXG4gICAgLy8gSW5pdGlhbGl6ZSBmb3JtIHNlbGVjdGlvbnMgdG8gZGVmYXVsdHNcbiAgICB0aGlzLmZvcm1TZWxlY3Rpb25zID0ge307XG4gICAgaWYgKGZvdW5kLnF1ZXN0aW9ucykge1xuICAgICAgZm9yIChjb25zdCBxIG9mIGZvdW5kLnF1ZXN0aW9ucykge1xuICAgICAgICB0aGlzLmZvcm1TZWxlY3Rpb25zW3EuaWRdID0gcS5kZWZhdWx0Q2hvaWNlSWQ7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSBmb3VuZC5pc1R1dG9yaWFsID8gMSA6IDA7XG4gICAgdGhpcy5yZWNvbXB1dGVNZXRyaWNzKCk7XG4gICAgdGhpcy5zeW5jU2NlbmVBbmRVSSgpO1xuXG4gICAgLy8gVW5sb2NrIGNvbmNlcHQgJiBzaG93IGZyaWVuZGx5IENvYWNoIE1heWEgZXhwbGFuYXRpb24gb24gZmlyc3QgYXBwZWFyYW5jZVxuICAgIGlmICghdGhpcy5zYXZlRGF0YS51bmxvY2tlZENvbmNlcHRzLmluY2x1ZGVzKGZvdW5kLmludHJvQ29uY2VwdElkKSkge1xuICAgICAgdGhpcy5zYXZlRGF0YS51bmxvY2tlZENvbmNlcHRzLnB1c2goZm91bmQuaW50cm9Db25jZXB0SWQpO1xuICAgIH1cbiAgICBjb25zdCBjb25jZXB0ID0gQ09OQ0VQVFNbZm91bmQuaW50cm9Db25jZXB0SWRdO1xuICAgIGlmIChzaG93SW50cm9Db25jZXB0ICYmIGNvbmNlcHQgJiYgIXRoaXMuc2VlbkNvbmNlcHRzVGhpc1Nlc3Npb24uaGFzKGZvdW5kLmludHJvQ29uY2VwdElkKSkge1xuICAgICAgdGhpcy5zZWVuQ29uY2VwdHNUaGlzU2Vzc2lvbi5hZGQoZm91bmQuaW50cm9Db25jZXB0SWQpO1xuICAgICAgdGhpcy51aS5zaG93Q29uY2VwdE1vZGFsKGNvbmNlcHQsIGZvdW5kLnRpdGxlKTtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgc3dhcFRpbGVzKGluZGV4QTogbnVtYmVyLCBpbmRleEI6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKGluZGV4QSA8IDAgfHwgaW5kZXhCIDwgMCB8fCBpbmRleEEgPj0gdGhpcy5ncmlkLmxlbmd0aCB8fCBpbmRleEIgPj0gdGhpcy5ncmlkLmxlbmd0aCkgcmV0dXJuO1xuICAgIGlmIChpbmRleEEgPT09IGluZGV4QikgcmV0dXJuO1xuXG4gICAgY29uc3QgcHJldk51dHJpdGlvbiA9IHRoaXMubWV0cmljcy5udXRyaXRpb25SYXRlO1xuICAgIGNvbnN0IHRtcCA9IHRoaXMuZ3JpZFtpbmRleEFdO1xuICAgIHRoaXMuZ3JpZFtpbmRleEFdID0gdGhpcy5ncmlkW2luZGV4Ql07XG4gICAgdGhpcy5ncmlkW2luZGV4Ql0gPSB0bXA7XG5cbiAgICB0aGlzLnJlY29tcHV0ZU1ldHJpY3MoKTtcbiAgICBjb25zdCBkZWx0YSA9IHRoaXMubWV0cmljcy5udXRyaXRpb25SYXRlIC0gcHJldk51dHJpdGlvbjtcblxuICAgIGdhbWVBdWRpby5wbGF5U3dhcCgpO1xuICAgIGlmIChkZWx0YSA+PSA1KSB7XG4gICAgICBnYW1lQXVkaW8ucGxheU51ZGdlVXAoKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY2VuZVJlYWR5KSB7XG4gICAgICB0aGlzLnNjZW5lLnVwZGF0ZUdyaWQodGhpcy5ncmlkLCB0aGlzLm1ldHJpY3MubnV0cml0aW9uUmF0ZSwgaW5kZXhBLCBpbmRleEIpO1xuICAgICAgaWYgKGRlbHRhICE9PSAwKSB7XG4gICAgICAgIGNvbnN0IHRhcmdldFNsb3QgPSBNYXRoLm1pbihpbmRleEEsIGluZGV4Qik7XG4gICAgICAgIHRoaXMuc2NlbmUuc2hvd0Zsb2F0aW5nRmVlZGJhY2soXG4gICAgICAgICAgdGFyZ2V0U2xvdCxcbiAgICAgICAgICBkZWx0YSA+IDAgPyBgKyR7ZGVsdGF9JSBIZWFsdGh5IWAgOiBgJHtkZWx0YX0lIEhlYWx0aHlgLFxuICAgICAgICAgIGRlbHRhID4gMFxuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuYWR2YW5jZVR1dG9yaWFsSWZOZWVkZWQoKTtcbiAgICB0aGlzLnN5bmNVSU9ubHkoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgc2VsZWN0Rm9ybU9wdGlvbihxdWVzdGlvbklkOiBzdHJpbmcsIGNob2ljZUlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IHByZXZTYXZpbmdzID0gdGhpcy5tZXRyaWNzLnNhdmluZ3NSYXRlO1xuICAgIGNvbnN0IHByZXZGcmVlZG9tID0gdGhpcy5tZXRyaWNzLmZyZWVkb21TY29yZTtcblxuICAgIHRoaXMuZm9ybVNlbGVjdGlvbnNbcXVlc3Rpb25JZF0gPSBjaG9pY2VJZDtcbiAgICB0aGlzLnJlY29tcHV0ZU1ldHJpY3MoKTtcblxuICAgIGlmICh0aGlzLm1ldHJpY3MuZnJlZWRvbVNjb3JlIDwgcHJldkZyZWVkb20pIHtcbiAgICAgIGdhbWVBdWRpby5wbGF5V2FybigpO1xuICAgICAgdGhpcy51aS5zaG93VG9hc3QoJ1x1MjZBMFx1RkUwRiBMb2NraW5nIG9wdC1vdXQgcmVzdHJpY3RzIEZyZWVkb20gb2YgQ2hvaWNlISBUcnkgYW4gZXRoaWNhbCBudWRnZSBpbnN0ZWFkLicpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5tZXRyaWNzLnNhdmluZ3NSYXRlID4gcHJldlNhdmluZ3MgKyA2KSB7XG4gICAgICBnYW1lQXVkaW8ucGxheU51ZGdlVXAoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgZ2FtZUF1ZGlvLnBsYXlUb2dnbGUoKTtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNVSU9ubHkoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgc3VibWl0TGV2ZWwoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLnJlY29tcHV0ZU1ldHJpY3MoKTtcblxuICAgIGlmICghdGhpcy5tZXRyaWNzLm1lZXRzVGFyZ2V0cykge1xuICAgICAgZ2FtZUF1ZGlvLnBsYXlXYXJuKCk7XG4gICAgICB0aGlzLnVpLnNob3dUb2FzdCh0aGlzLm1ldHJpY3MubWlzc2luZ1JlYXNvbnNbMF0gPz8gJ0tlZXAgdHdlYWtpbmcgeW91ciBudWRnZXMhJyk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gTGV2ZWwgY29tcGxldGVkISBDZWxlYnJhdGUgd2l0aCBjb25mZXR0aSArIGZhbmZhcmUgKyBiYWRnZSArIHNjb3JlXG4gICAgY29uc3QgbGV2ZWxCb251cyA9IDE1MCArIHRoaXMuY3VycmVudExldmVsLmlkICogNTA7XG4gICAgdGhpcy5zY29yZSArPSBsZXZlbEJvbnVzO1xuXG4gICAgaWYgKCF0aGlzLnNhdmVEYXRhLmNvbXBsZXRlZExldmVscy5pbmNsdWRlcyh0aGlzLmN1cnJlbnRMZXZlbC5pZCkpIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEuY29tcGxldGVkTGV2ZWxzLnB1c2godGhpcy5jdXJyZW50TGV2ZWwuaWQpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuc2F2ZURhdGEuZWFybmVkQmFkZ2VzLmluY2x1ZGVzKHRoaXMuY3VycmVudExldmVsLmJhZGdlLmlkKSkge1xuICAgICAgdGhpcy5zYXZlRGF0YS5lYXJuZWRCYWRnZXMucHVzaCh0aGlzLmN1cnJlbnRMZXZlbC5iYWRnZS5pZCk7XG4gICAgfVxuICAgIGlmICh0aGlzLmN1cnJlbnRMZXZlbC5pZCA8IExFVkVMUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEudW5sb2NrZWRMZXZlbCA9IE1hdGgubWF4KFxuICAgICAgICB0aGlzLnNhdmVEYXRhLnVubG9ja2VkTGV2ZWwsXG4gICAgICAgIHRoaXMuY3VycmVudExldmVsLmlkICsgMVxuICAgICAgKTtcbiAgICB9XG4gICAgdGhpcy5zYXZlRGF0YS5iZXN0U2NvcmUgPSBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmJlc3RTY29yZSwgdGhpcy5zY29yZSk7XG4gICAgdm9pZCBzYXZlU3RhdGUoJ2Nob2ljZV9hcmNoaXRlY3Rfc2F2ZScsIHRoaXMuc2F2ZURhdGEpO1xuXG4gICAgZ2FtZUF1ZGlvLnBsYXlDZWxlYnJhdGUoKTtcbiAgICBpZiAodGhpcy5zY2VuZVJlYWR5KSB7XG4gICAgICB0aGlzLnNjZW5lLmJ1cnN0Q29uZmV0dGkoKTtcbiAgICB9XG5cbiAgICB0aGlzLnVpLnJlbmRlclR1dG9yaWFsU3RlcCgwLCBmYWxzZSk7XG4gICAgdGhpcy51aS5zaG93Q2VsZWJyYXRpb25Nb2RhbChcbiAgICAgIHRoaXMuY3VycmVudExldmVsLFxuICAgICAgdGhpcy5tZXRyaWNzLFxuICAgICAgdGhpcy5jdXJyZW50TGV2ZWwuaWQgPT09IExFVkVMUy5sZW5ndGhcbiAgICApO1xuXG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlTWV0cmljcygpOiB2b2lkIHtcbiAgICB0aGlzLm1ldHJpY3MgPSBldmFsdWF0ZUxldmVsKHRoaXMuY3VycmVudExldmVsLCB0aGlzLmdyaWQsIHRoaXMuZm9ybVNlbGVjdGlvbnMpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlVHV0b3JpYWxJZk5lZWRlZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3VycmVudExldmVsLmlzVHV0b3JpYWwpIHJldHVybjtcbiAgICBjb25zdCBjb2xzID0gdGhpcy5jdXJyZW50TGV2ZWwuZ3JpZENvbHMgPz8gMztcbiAgICBsZXQgZXllSGVhbHRoeSA9IDA7XG4gICAgZm9yIChsZXQgYyA9IDA7IGMgPCBjb2xzOyBjKyspIHtcbiAgICAgIGlmIChGT09EX0lURU1TW3RoaXMuZ3JpZFtjXV0/LmhlYWx0aHkpIGV5ZUhlYWx0aHkrKztcbiAgICB9XG5cbiAgICBpZiAodGhpcy5tZXRyaWNzLm1lZXRzVGFyZ2V0cykge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAzO1xuICAgIH0gZWxzZSBpZiAoZXllSGVhbHRoeSA+PSAxKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDI7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMTtcbiAgICB9XG4gICAgdGhpcy5zeW5jVHV0b3JpYWxIaWdobGlnaHRzKCk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNUdXRvcmlhbEhpZ2hsaWdodHMoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNjZW5lUmVhZHkpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuY3VycmVudExldmVsLmlzVHV0b3JpYWwgfHwgdGhpcy51aS5pc01vZGFsT3BlbigpKSB7XG4gICAgICB0aGlzLnNjZW5lLnNldFR1dG9yaWFsSGlnaGxpZ2h0cyhbXSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMSkge1xuICAgICAgLy8gSGlnaGxpZ2h0IENvb2tpZXMgKGluZGV4IDApIGFuZCBGcmVzaCBGcnVpdCAoaW5kZXggNilcbiAgICAgIHRoaXMuc2NlbmUuc2V0VHV0b3JpYWxIaWdobGlnaHRzKFswLCA2XSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMikge1xuICAgICAgLy8gSGlnaGxpZ2h0IHJlbWFpbmluZyBub24taGVhbHRoeSBFeWUtTGV2ZWwgc2xvdHMgYW5kIGhlYWx0aHkgc2xvdHMgYmVsb3dcbiAgICAgIGNvbnN0IGNvbHMgPSB0aGlzLmN1cnJlbnRMZXZlbC5ncmlkQ29scyA/PyAzO1xuICAgICAgY29uc3QgaGlnaGxpZ2h0czogbnVtYmVyW10gPSBbXTtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgY29sczsgYysrKSB7XG4gICAgICAgIGlmICghRk9PRF9JVEVNU1t0aGlzLmdyaWRbY11dPy5oZWFsdGh5KSBoaWdobGlnaHRzLnB1c2goYyk7XG4gICAgICB9XG4gICAgICBmb3IgKGxldCBpID0gY29sczsgaSA8IHRoaXMuZ3JpZC5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoRk9PRF9JVEVNU1t0aGlzLmdyaWRbaV1dPy5oZWFsdGh5KSBoaWdobGlnaHRzLnB1c2goaSk7XG4gICAgICB9XG4gICAgICB0aGlzLnNjZW5lLnNldFR1dG9yaWFsSGlnaGxpZ2h0cyhoaWdobGlnaHRzLnNsaWNlKDAsIDIpKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zY2VuZS5zZXRUdXRvcmlhbEhpZ2hsaWdodHMoW10pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3luY1NjZW5lQW5kVUkoKTogdm9pZCB7XG4gICAgY29uc3Qgc2hvd0NhZmV0ZXJpYSA9XG4gICAgICB0aGlzLmN1cnJlbnRMZXZlbC5tb2RlID09PSAnY2FmZXRlcmlhJyB8fFxuICAgICAgKHRoaXMuY3VycmVudExldmVsLm1vZGUgPT09ICdjb21ibycgJiYgdGhpcy5jb21ib1RhYiA9PT0gJ2NhZmV0ZXJpYScpO1xuXG4gICAgaWYgKHRoaXMuc2NlbmVSZWFkeSkge1xuICAgICAgY29uc3QgY29scyA9IHRoaXMuY3VycmVudExldmVsLmdyaWRDb2xzID8/IDM7XG4gICAgICBjb25zdCByb3dzID0gdGhpcy5jdXJyZW50TGV2ZWwuZ3JpZFJvd3MgPz8gMztcbiAgICAgIGNvbnN0IGRpc3BsYXlHcmlkID1cbiAgICAgICAgdGhpcy5ncmlkLmxlbmd0aCA+IDBcbiAgICAgICAgICA/IHRoaXMuZ3JpZFxuICAgICAgICAgIDogKFsnZnJ1aXQnLCAnc2FsYWQnLCAnd2F0ZXInLCAnY29va2llJywgJ2ZyaWVzJywgJ3NvZGEnLCAnZnJ1aXQnLCAnc2FsYWQnLCAnd2F0ZXInXSBhcyBGb29kSWRbXSk7XG4gICAgICB0aGlzLnNjZW5lLmNvbmZpZ3VyZUJvYXJkKFxuICAgICAgICBkaXNwbGF5R3JpZCxcbiAgICAgICAgY29scyxcbiAgICAgICAgcm93cyxcbiAgICAgICAgc2hvd0NhZmV0ZXJpYSxcbiAgICAgICAgIXNob3dDYWZldGVyaWEsXG4gICAgICAgIHRoaXMubWV0cmljcy5udXRyaXRpb25SYXRlIHx8IDc1XG4gICAgICApO1xuICAgICAgdGhpcy5zeW5jVHV0b3JpYWxIaWdobGlnaHRzKCk7XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jVUlPbmx5KCk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNVSU9ubHkoKTogdm9pZCB7XG4gICAgY29uc3Qgc2hvd0Zvcm0gPVxuICAgICAgdGhpcy5jdXJyZW50TGV2ZWwubW9kZSA9PT0gJ2Zvcm0nIHx8XG4gICAgICAodGhpcy5jdXJyZW50TGV2ZWwubW9kZSA9PT0gJ2NvbWJvJyAmJiB0aGlzLmNvbWJvVGFiID09PSAnZm9ybScpO1xuXG4gICAgdGhpcy51aS5yZW5kZXJIVUQoXG4gICAgICB0aGlzLmN1cnJlbnRMZXZlbCxcbiAgICAgIHRoaXMubWV0cmljcyxcbiAgICAgIHRoaXMuc2NvcmUsXG4gICAgICBnYW1lQXVkaW8uaXNNdXRlZCgpLFxuICAgICAgdGhpcy5jb21ib1RhYlxuICAgICk7XG4gICAgdGhpcy51aS5yZW5kZXJGb3JtUGFuZWwodGhpcy5jdXJyZW50TGV2ZWwsIHRoaXMuZm9ybVNlbGVjdGlvbnMsIHNob3dGb3JtKTtcbiAgICB0aGlzLnVpLnJlbmRlclR1dG9yaWFsU3RlcChcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwLFxuICAgICAgQm9vbGVhbih0aGlzLmN1cnJlbnRMZXZlbC5pc1R1dG9yaWFsICYmIHRoaXMudHV0b3JpYWxTdGVwID4gMClcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBleHBvc2VXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgICAgc3RhdGU6IHtcbiAgICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICAgIGxpdmVzOiAzLFxuICAgICAgICBsZXZlbDogdGhpcy5jdXJyZW50TGV2ZWwuaWQsXG4gICAgICAgIG1vZGU6IHRoaXMuY3VycmVudExldmVsLm1vZGUsXG4gICAgICAgIG51dHJpdGlvblJhdGU6IHRoaXMubWV0cmljcy5udXRyaXRpb25SYXRlLFxuICAgICAgICBzYXZpbmdzUmF0ZTogdGhpcy5tZXRyaWNzLnNhdmluZ3NSYXRlLFxuICAgICAgICBjbGllbnRIYXBwaW5lc3M6IHRoaXMubWV0cmljcy5jbGllbnRIYXBwaW5lc3MsXG4gICAgICAgIGZyZWVkb21TY29yZTogdGhpcy5tZXRyaWNzLmZyZWVkb21TY29yZSxcbiAgICAgICAgbWVldHNUYXJnZXRzOiB0aGlzLm1ldHJpY3MubWVldHNUYXJnZXRzLFxuICAgICAgICB0dXRvcmlhbFN0ZXA6IHRoaXMudHV0b3JpYWxTdGVwLFxuICAgICAgICBwbGF5ZXI6IHsgeDogMCwgeTogMCB9LFxuICAgICAgfSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBpZiAodGhpcy5zY2VuZVJlYWR5ICYmICF0aGlzLnBhdXNlZCkge1xuICAgICAgICAgICAgdGhpcy5zY2VuZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLnNjZW5lPy5zY2VuZS5wYXVzZSgpO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLnNjZW5lPy5zY2VuZS5yZXN1bWUoKTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWU6IChsZXZlbElkPzogbnVtYmVyKSA9PiB0aGlzLnN0YXJ0R2FtZShsZXZlbElkID8/IDEpLFxuICAgICAgbG9hZExldmVsOiAobGV2ZWxJZDogbnVtYmVyKSA9PiB0aGlzLmxvYWRMZXZlbChsZXZlbElkLCBmYWxzZSksXG4gICAgICBkaXNtaXNzTW9kYWw6ICgpID0+IHtcbiAgICAgICAgdGhpcy51aS5jbG9zZU1vZGFsKCk7XG4gICAgICAgIHRoaXMuc3luY1R1dG9yaWFsSGlnaGxpZ2h0cygpO1xuICAgICAgfSxcbiAgICAgIHN3YXBUaWxlczogKGE6IG51bWJlciwgYjogbnVtYmVyKSA9PiB0aGlzLnN3YXBUaWxlcyhhLCBiKSxcbiAgICAgIHNlbGVjdEZvcm1PcHRpb246IChxaWQ6IHN0cmluZywgY2lkOiBzdHJpbmcpID0+IHRoaXMuc2VsZWN0Rm9ybU9wdGlvbihxaWQsIGNpZCksXG4gICAgICBzdWJtaXRMZXZlbDogKCkgPT4gdGhpcy5zdWJtaXRMZXZlbCgpLFxuICAgIH07XG4gICAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG4gIH1cblxuICBwcml2YXRlIHN5bmNXaW5kb3dTdGF0ZSgpOiB2b2lkIHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2NyZWVuID0gdGhpcy5zY3JlZW47XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmxldmVsID0gdGhpcy5jdXJyZW50TGV2ZWwuaWQ7XG4gICAgd2luZG93LmdhbWUuc3RhdGUubW9kZSA9IHRoaXMuY3VycmVudExldmVsLm1vZGU7XG4gICAgd2luZG93LmdhbWUuc3RhdGUubnV0cml0aW9uUmF0ZSA9IHRoaXMubWV0cmljcy5udXRyaXRpb25SYXRlO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNhdmluZ3NSYXRlID0gdGhpcy5tZXRyaWNzLnNhdmluZ3NSYXRlO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmNsaWVudEhhcHBpbmVzcyA9IHRoaXMubWV0cmljcy5jbGllbnRIYXBwaW5lc3M7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuZnJlZWRvbVNjb3JlID0gdGhpcy5tZXRyaWNzLmZyZWVkb21TY29yZTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5tZWV0c1RhcmdldHMgPSB0aGlzLm1ldHJpY3MubWVldHNUYXJnZXRzO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnR1dG9yaWFsU3RlcCA9IHRoaXMudHV0b3JpYWxTdGVwO1xuICB9XG59XG5cbmNvbnN0IGFwcCA9IG5ldyBDaG9pY2VBcmNoaXRlY3RBcHAoKTtcbnZvaWQgYXBwLmluaXQoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IFNGWF9UUkFDS1M6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fY2hlZXJmdWwubXAzJyxcbiAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gIHN3YXA6ICdhc3NldHMvYXVkaW8vc2Z4X3N3YXAud2F2JyxcbiAgdG9nZ2xlOiAnYXNzZXRzL2F1ZGlvL3NmeF90b2dnbGUud2F2JyxcbiAgbnVkZ2VfdXA6ICdhc3NldHMvYXVkaW8vc2Z4X251ZGdlX3VwLndhdicsXG4gIHdhcm46ICdhc3NldHMvYXVkaW8vc2Z4X3dhcm4ud2F2JyxcbiAgY2VsZWJyYXRlOiAnYXNzZXRzL2F1ZGlvL3NmeF9jZWxlYnJhdGUud2F2Jyxcbn07XG5cbmNsYXNzIEdhbWVBdWRpbyB7XG4gIHByaXZhdGUgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjMyLFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdjaG9pY2VfYXJjaGl0ZWN0X211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1nci5sb2FkKFNGWF9UUkFDS1MpO1xuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zMiwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNTUsIGppdHRlcjogMC4wNSB9KTtcbiAgfVxuXG4gIHBsYXlTd2FwKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3N3YXAnLCB7IHZvbHVtZTogMC43LCBqaXR0ZXI6IDAuMDQgfSk7XG4gIH1cblxuICBwbGF5VG9nZ2xlKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3RvZ2dsZScsIHsgdm9sdW1lOiAwLjYsIGppdHRlcjogMC4wNSB9KTtcbiAgfVxuXG4gIHBsYXlOdWRnZVVwKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ251ZGdlX3VwJywgeyB2b2x1bWU6IDAuNjUgfSk7XG4gIH1cblxuICBwbGF5V2FybigpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCd3YXJuJywgeyB2b2x1bWU6IDAuNiB9KTtcbiAgfVxuXG4gIHBsYXlDZWxlYnJhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnY2VsZWJyYXRlJywgeyB2b2x1bWU6IDAuNzggfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IGdhbWVBdWRpbyA9IG5ldyBHYW1lQXVkaW8oKTtcbiIsICJpbXBvcnQgdHlwZSB7IENvbmNlcHRFbnRyeSwgRm9vZElkLCBGb29kSXRlbURlZiwgTGV2ZWxEZWYgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBGT09EX0lURU1TOiBSZWNvcmQ8Rm9vZElkLCBGb29kSXRlbURlZj4gPSB7XG4gIGZydWl0OiB7XG4gICAgaWQ6ICdmcnVpdCcsXG4gICAgbmFtZTogJ0ZyZXNoIEZydWl0JyxcbiAgICB0ZXh0dXJlS2V5OiAnZm9vZF9mcnVpdCcsXG4gICAgaGVhbHRoeTogdHJ1ZSxcbiAgICBiYXNlQXBwZWFsOiAxLjA1LFxuICAgIHRhZzogJ0hlYWx0aHknLFxuICB9LFxuICBzYWxhZDoge1xuICAgIGlkOiAnc2FsYWQnLFxuICAgIG5hbWU6ICdHYXJkZW4gU2FsYWQnLFxuICAgIHRleHR1cmVLZXk6ICdmb29kX3NhbGFkJyxcbiAgICBoZWFsdGh5OiB0cnVlLFxuICAgIGJhc2VBcHBlYWw6IDAuOTUsXG4gICAgdGFnOiAnSGVhbHRoeScsXG4gIH0sXG4gIHdhdGVyOiB7XG4gICAgaWQ6ICd3YXRlcicsXG4gICAgbmFtZTogJ0Nvb2wgV2F0ZXInLFxuICAgIHRleHR1cmVLZXk6ICdmb29kX3dhdGVyJyxcbiAgICBoZWFsdGh5OiB0cnVlLFxuICAgIGJhc2VBcHBlYWw6IDEuMCxcbiAgICB0YWc6ICdIZWFsdGh5JyxcbiAgfSxcbiAgY29va2llOiB7XG4gICAgaWQ6ICdjb29raWUnLFxuICAgIG5hbWU6ICdDb29raWVzJyxcbiAgICB0ZXh0dXJlS2V5OiAnZm9vZF9jb29raWUnLFxuICAgIGhlYWx0aHk6IGZhbHNlLFxuICAgIGJhc2VBcHBlYWw6IDEuMzUsXG4gICAgdGFnOiAnVHJlYXQnLFxuICB9LFxuICBzb2RhOiB7XG4gICAgaWQ6ICdzb2RhJyxcbiAgICBuYW1lOiAnRml6enkgU29kYScsXG4gICAgdGV4dHVyZUtleTogJ2Zvb2Rfc29kYScsXG4gICAgaGVhbHRoeTogZmFsc2UsXG4gICAgYmFzZUFwcGVhbDogMS4zLFxuICAgIHRhZzogJ1RyZWF0JyxcbiAgfSxcbiAgZnJpZXM6IHtcbiAgICBpZDogJ2ZyaWVzJyxcbiAgICBuYW1lOiAnQ3Jpc3B5IEZyaWVzJyxcbiAgICB0ZXh0dXJlS2V5OiAnZm9vZF9mcmllcycsXG4gICAgaGVhbHRoeTogZmFsc2UsXG4gICAgYmFzZUFwcGVhbDogMS4zMixcbiAgICB0YWc6ICdUcmVhdCcsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVFM6IFJlY29yZDxzdHJpbmcsIENvbmNlcHRFbnRyeT4gPSB7XG4gIGV5ZV9sZXZlbF9udWRnZToge1xuICAgIGlkOiAnZXllX2xldmVsX251ZGdlJyxcbiAgICB0ZXJtOiAnRXRoaWNhbCBOdWRnZXMgJiBFeWUtTGV2ZWwgUGxhY2VtZW50JyxcbiAgICBraWNrZXI6ICdCZWhhdmlvcmFsIEVjb25vbWljcyAxMDEnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSBcIm51ZGdlXCIgZ2VudGx5IGd1aWRlcyBwZW9wbGUgdG93YXJkIGEgaGVscGZ1bCBjaG9pY2UgYnkgY2hhbmdpbmcgaG93IG9wdGlvbnMgYXJlIGFycmFuZ2VkXHUyMDE0d2l0aG91dCBiYW5uaW5nIGFueXRoaW5nIG9yIHRha2luZyBhd2F5IGZyZWVkb20gb2YgY2hvaWNlISBQdXR0aW5nIGhlYWx0aHkgZm9vZHMgYXQgZXllIGxldmVsIGluIHRoZSBmcm9udCByb3cgbWFrZXMgdGhlbSBlYXN5IHRvIHNwb3QgZmlyc3QuJyxcbiAgICByZWFsV29ybGRFeGFtcGxlOlxuICAgICAgJ1JlYWwtTGlmZSBDb25uZWN0aW9uOiBTY2hvb2wgY2FmZXRlcmlhcyB0aGF0IHBsYWNlIGZyZXNoIGZydWl0IGJvd2xzIGF0IHRoZSBmcm9udCBvZiB0aGUgbHVuY2ggbGluZSBzZWUgdXAgdG8gMjUlIG1vcmUgc3R1ZGVudHMgcGljayBmcnVpdFx1MjAxNGV2ZW4gdGhvdWdoIGNvb2tpZXMgYXJlIHN0aWxsIGF2YWlsYWJsZSBvbiB0aGUgYmFjayBzaGVsZiEnLFxuICB9LFxuICBkZWZhdWx0X29wdGlvbnM6IHtcbiAgICBpZDogJ2RlZmF1bHRfb3B0aW9ucycsXG4gICAgdGVybTogJ0RlZmF1bHQgT3B0aW9ucyAoT3B0LUluIHZzLiBPcHQtT3V0KScsXG4gICAga2lja2VyOiAnUG93ZXIgb2YgdGhlIENoZWNrZWQgQm94JyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0h1bWFucyBhcmUgYnVzeSwgc28gd2Ugb3ZlcndoZWxtaW5nbHkgc3RpY2sgd2l0aCB3aGF0ZXZlciBvcHRpb24gaXMgYWxyZWFkeSBjaG9zZW4gZm9yIHVzICh0aGUgXCJkZWZhdWx0XCIpLiBTd2l0Y2hpbmcgYSBzYXZpbmdzIGZvcm0gZnJvbSBPcHQtSW4gKHVuY2hlY2tlZCkgdG8gT3B0LU91dCAoY2hlY2tlZCwgd2l0aCBlYXN5IDEtY2xpY2sgY2FuY2VsKSBoZWxwcyB3YXkgbW9yZSBwZW9wbGUgc2F2ZSEnLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6XG4gICAgICAnUmVhbC1MaWZlIENvbm5lY3Rpb246IFdoZW4gY29tcGFuaWVzIGF1dG9tYXRpY2FsbHkgZW5yb2xsIG5ldyB3b3JrZXJzIGluIGEgcmV0aXJlbWVudCBzYXZpbmdzIHBsYW4gKHdoaWxlIGxldHRpbmcgYW55b25lIG9wdCBvdXQgYW55dGltZSksIHBhcnRpY2lwYXRpb24gb2Z0ZW4ganVtcHMgZnJvbSB+NDUlIHRvIG92ZXIgODUlIScsXG4gIH0sXG4gIHNhbGllbmNlX2NvbnZlbmllbmNlOiB7XG4gICAgaWQ6ICdzYWxpZW5jZV9jb252ZW5pZW5jZScsXG4gICAgdGVybTogJ1NhbGllbmNlICYgQ29udmVuaWVuY2UnLFxuICAgIGtpY2tlcjogJ0Rlc2lnbiB0aGUgRW52aXJvbm1lbnQnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnXCJTYWxpZW5jZVwiIG1lYW5zIGhvdyBub3RpY2VhYmxlIHNvbWV0aGluZyBpcyByaWdodCBhd2F5LiBXaGVuIG51dHJpdGlvdXMgZm9vZHMgc2l0IHJpZ2h0IGF0IHRoZSBlbnRyYW5jZSBhbmQgZXllLWxldmVsIGdyYWItYW5kLWdvIHJvdywgYnVzeSBzdHVkZW50cyBwaWNrIHRoZW0gZWZmb3J0bGVzc2x5IGluc3RlYWQgb2YgcmVhY2hpbmcgZm9yIHN1Z2FyeSBzbmFja3MgZmlyc3QuJyxcbiAgICByZWFsV29ybGRFeGFtcGxlOlxuICAgICAgJ1JlYWwtTGlmZSBDb25uZWN0aW9uOiBHcm9jZXJ5IHN0b3JlcyBwbGFjZSBicmlnaHQgZGlzcGxheXMgcmlnaHQgYnkgdGhlIGVudHJhbmNlIGFuZCBjaGVja291dCBiZWNhdXNlIHNob3BwZXJzIGdyYWIgd2hhdCBpcyBlYXNpZXN0IHRvIHNlZSBhbmQgcmVhY2guJyxcbiAgfSxcbiAgaHlwZXJib2xpY19sb3NzOiB7XG4gICAgaWQ6ICdoeXBlcmJvbGljX2xvc3MnLFxuICAgIHRlcm06ICdIeXBlcmJvbGljIERpc2NvdW50aW5nICYgTG9zcyBBdmVyc2lvbicsXG4gICAga2lja2VyOiAnV2h5IFRvbW9ycm93IEZlZWxzIEVhc2llcicsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdUd28gYmlnIGJyYWluIHF1aXJrczogKDEpIEh5cGVyYm9saWMgRGlzY291bnRpbmdcdTIwMTR3ZSBsb3ZlIHJld2FyZHMgVE9EQVkgd2F5IG1vcmUgdGhhbiB3YWl0aW5nIGZvciBuZXh0IG1vbnRoLCBzbyBQcmUtQ29tbWl0bWVudCAocHJvbWlzaW5nIHRvIHNhdmUgcGFydCBvZiBhIEZVVFVSRSByYWlzZSBvciBhbGxvd2FuY2UpIGZlZWxzIHBhaW5sZXNzISAoMikgTG9zcyBBdmVyc2lvblx1MjAxNHdlIGhhdGUgbG9zaW5nICQyMCB0d2ljZSBhcyBtdWNoIGFzIHdlIGxvdmUgZ2FpbmluZyAkMjAuJyxcbiAgICByZWFsV29ybGRFeGFtcGxlOlxuICAgICAgJ1JlYWwtTGlmZSBDb25uZWN0aW9uOiBQcm9ncmFtcyBsaWtlIFwiU2F2ZSBNb3JlIFRvbW9ycm93XCIgbGV0IHBlb3BsZSBjb21taXQgdG9kYXkgdG8gc2F2ZSBhIHNtYWxsIHNsaWNlIG9mIHRoZWlyIG5leHQgcGF5IHJhaXNlXHUyMDE0c28gdGhlaXIgY3VycmVudCBwYXljaGVjayBuZXZlciBmZWVscyBzbWFsbGVyIScsXG4gIH0sXG4gIGNvbXByb21pc2VfYnVuZGxlczoge1xuICAgIGlkOiAnY29tcHJvbWlzZV9idW5kbGVzJyxcbiAgICB0ZXJtOiAnQ29tcHJvbWlzZSBCdW5kbGVzIGZvciBUb3VnaCBDbGllbnRzJyxcbiAgICBraWNrZXI6ICdXaW4tV2luIENob2ljZSBBcmNoaXRlY3R1cmUnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnU29tZXRpbWVzIHBlb3BsZSBwdXNoIGJhY2sgYWdhaW5zdCBhdXRvbWF0aWMgZGVmYXVsdHMgYmVjYXVzZSB0aGV5IHdvcnJ5IGFib3V0IGxvc2luZyBjb250cm9sIG9yIHRvZGF5XFwncyBjYXNoLiBBIENvbXByb21pc2UgQnVuZGxlIHBhaXJzIGEgc21hcnQgZGVmYXVsdCB3aXRoIGEgZnVuLCB0cmFuc3BhcmVudCBwZXJrIChsaWtlIGEgbWF0Y2hpbmcgYm9udXMgb3IgZWFzeSBwYXVzZSBidXR0b24pIHNvIGV2ZXJ5b25lIHdpbnMhJyxcbiAgICByZWFsV29ybGRFeGFtcGxlOlxuICAgICAgJ1JlYWwtTGlmZSBDb25uZWN0aW9uOiBFbXBsb3llcnMgYW5kIGJhbmtzIHBhaXIgYXV0b21hdGljIHNhdmluZ3Mgd2l0aCBhIFwiRnJlZSBNYXRjaCBCb251c1wiIG9yIGluc3RhbnQgcGF1c2UgdG9nZ2xlXHUyMDE0a2VlcGluZyB0cnVzdCBoaWdoIHdoaWxlIGhlbHBpbmcgZmFtaWxpZXMgYnVpbGQgZW1lcmdlbmN5IGZ1bmRzLicsXG4gIH0sXG4gIG1hc3Rlcl9hcmNoaXRlY3R1cmU6IHtcbiAgICBpZDogJ21hc3Rlcl9hcmNoaXRlY3R1cmUnLFxuICAgIHRlcm06ICdGdWxsIENob2ljZSBBcmNoaXRlY3R1cmUnLFxuICAgIGtpY2tlcjogJ01hc3RlciBDaGFsbGVuZ2UnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnUmVhbC13b3JsZCBDaG9pY2UgQXJjaGl0ZWN0cyBjb21iaW5lIHBoeXNpY2FsIHNwYWNlcyAobGlrZSBjYWZldGVyaWFzKSBBTkQgc21hcnQgZm9ybXMgKGRlZmF1bHRzLCBwcmUtY29tbWl0bWVudCwgbG9zcy1hdmVyc2lvbiBmcmFtaW5nLCBhbmQgY29tcHJvbWlzZSBwZXJrcykgd2hpbGUga2VlcGluZyAxMDAlIEZyZWVkb20gb2YgQ2hvaWNlIScsXG4gICAgcmVhbFdvcmxkRXhhbXBsZTpcbiAgICAgICdSZWFsLUxpZmUgQ29ubmVjdGlvbjogU2Nob29scywgaG9zcGl0YWxzLCBhbmQgY29tbXVuaXR5IGh1YnMgZGVzaWduIGJvdGggdGhlaXIgbHVuY2ggc3BhY2VzIGFuZCBkaWdpdGFsIHNpZ24tdXAgZm9ybXMgc28gaGVhbHRoeSwgc21hcnQgaGFiaXRzIGFyZSB0aGUgZWFzaWVzdCBwYXRoLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgTEVWRUxTOiBMZXZlbERlZltdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgdGl0bGU6ICdTdW5ueSBTY2hvb2wgQ2FmZXRlcmlhJyxcbiAgICBzdWJ0aXRsZTogJ0ludGVyYWN0aXZlIFR1dG9yaWFsIFx1MjAyMiBFeWUtTGV2ZWwgUGxhY2VtZW50JyxcbiAgICBtb2RlOiAnY2FmZXRlcmlhJyxcbiAgICBpc1R1dG9yaWFsOiB0cnVlLFxuICAgIGludHJvQ29uY2VwdElkOiAnZXllX2xldmVsX251ZGdlJyxcbiAgICBnb2FsU3VtbWFyeTogJ1BsYWNlIGhlYWx0aHkgZm9vZHMgaW4gdGhlIEV5ZS1MZXZlbCBGcm9udCBSb3cgdG8gcmVhY2ggNzIlIEhlYWx0aHkgUmF0ZSAoa2VlcCBhbGwgdHJlYXRzIG9uIHRoZSBtZW51ISkuJyxcbiAgICB0YXJnZXROdXRyaXRpb246IDcyLFxuICAgIGdyaWRDb2xzOiAzLFxuICAgIGdyaWRSb3dzOiAzLFxuICAgIC8vIFJvdyAwID0gRXllLUxldmVsIChzdGFydHMgd2l0aCB0cmVhdHMhKSwgUm93IDEgPSBNaWQsIFJvdyAyID0gQmFjayAoc3RhcnRzIHdpdGggaGVhbHRoeSEpXG4gICAgaW5pdGlhbEdyaWQ6IFtcbiAgICAgICdjb29raWUnLCAnZnJpZXMnLCAnc29kYScsXG4gICAgICAnc29kYScsICdjb29raWUnLCAnZnJpZXMnLFxuICAgICAgJ2ZydWl0JywgJ3NhbGFkJywgJ3dhdGVyJyxcbiAgICBdLFxuICAgIGJhZGdlOiB7XG4gICAgICBpZDogJ2V5ZV9sZXZlbF9waW9uZWVyJyxcbiAgICAgIGljb246ICdcdUQ4M0NcdURGNEUnLFxuICAgICAgbmFtZTogJ0V5ZS1MZXZlbCBQaW9uZWVyJyxcbiAgICAgIGRlc2NyaXB0aW9uOiAnQm9vc3RlZCBoZWFsdGh5IGNhZmV0ZXJpYSBwaWNrcyB3aXRob3V0IGJhbm5pbmcgYSBzaW5nbGUgdHJlYXQhJyxcbiAgICB9LFxuICAgIHRha2Vhd2F5OlxuICAgICAgJ1B1dHRpbmcgRnJlc2ggRnJ1aXQsIFNhbGFkLCBhbmQgV2F0ZXIgYXQgZXllIGxldmVsIGxpZnRlZCBoZWFsdGh5IGNob2ljZXMgZHJhbWF0aWNhbGx5IHdoaWxlIGtlZXBpbmcgMTAwJSBGcmVlZG9tIG9mIENob2ljZSEnLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgdGl0bGU6ICdGaXJzdC1Kb2IgVGVlbiBTYXZpbmdzIEZvcm0nLFxuICAgIHN1YnRpdGxlOiAnRGVmYXVsdCBPcHRpb25zIFx1MjAyMiBPcHQtSW4gdnMuIE9wdC1PdXQnLFxuICAgIG1vZGU6ICdmb3JtJyxcbiAgICBpbnRyb0NvbmNlcHRJZDogJ2RlZmF1bHRfb3B0aW9ucycsXG4gICAgZ29hbFN1bW1hcnk6ICdSZWRlc2lnbiB0aGUgdGVlbiBzdW1tZXItam9iIHNhdmluZ3MgZm9ybSB0byByZWFjaCA3NSUgU2F2aW5ncyBQYXJ0aWNpcGF0aW9uIHdpdGggMTAwJSBGcmVlZG9tIG9mIENob2ljZS4nLFxuICAgIHRhcmdldFNhdmluZ3M6IDc1LFxuICAgIGZvcm1UaXRsZTogJ1N1bW1lciBKb2IgU2F2aW5ncyBTaWduLVVwJyxcbiAgICBmb3JtU3VidGl0bGU6ICdIZWxwIHRlZW4gd29ya2VycyBzYXZlIDUlIG9mIHRoZWlyIHBheWNoZWNrIGZvciBmdXR1cmUgZ29hbHNcdTIwMTR3aXRob3V0IGZvcmNpbmcgYW55b25lIScsXG4gICAgY2xpZW50UXVvdGU6ICdUZWVuIFdvcmtlcjogXCJJIHdhbnQgdG8gc2F2ZSBtb25leSwgSSBqdXN0IGFsd2F5cyBmb3JnZXQgdG8gZmlsbCBvdXQgZXh0cmEgZm9ybXMhXCInLFxuICAgIGJhc2VTYXZpbmdzOiAzNCxcbiAgICBiYXNlSGFwcGluZXNzOiA4MixcbiAgICBxdWVzdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdkZWZhdWx0X2JveCcsXG4gICAgICAgIHRpdGxlOiAnMS4gU2F2aW5ncyBFbnJvbGxtZW50IENoZWNrYm94JyxcbiAgICAgICAgY29uY2VwdFRhZzogJ0RlZmF1bHQgT3B0aW9uJyxcbiAgICAgICAgZGVmYXVsdENob2ljZUlkOiAnb3B0X2luJyxcbiAgICAgICAgY2hvaWNlczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnb3B0X2luJyxcbiAgICAgICAgICAgIGxhYmVsOiAnT3B0LUluIChVbmNoZWNrZWQpJyxcbiAgICAgICAgICAgIGRlc2NyaXB0aW9uOiAnV29ya2VycyBtdXN0IHJlbWVtYmVyIHRvIGNoZWNrIHRoZSBib3ggYW5kIGZpbGwgb3V0IGEgZm9ybS4nLFxuICAgICAgICAgICAgc2F2aW5nc0RlbHRhOiAwLFxuICAgICAgICAgICAgaGFwcGluZXNzRGVsdGE6IDAsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ29wdF9vdXQnLFxuICAgICAgICAgICAgbGFiZWw6ICdPcHQtT3V0IChDaGVja2VkICsgRWFzeSBDYW5jZWwpJyxcbiAgICAgICAgICAgIGRlc2NyaXB0aW9uOiAnRW5yb2xsZWQgYXV0b21hdGljYWxseSBhdCA1JSwgd2l0aCBhIGNsZWFyIDEtY2xpY2sgT3B0LU91dCBidXR0b24gYW55dGltZS4nLFxuICAgICAgICAgICAgc2F2aW5nc0RlbHRhOiAzNCxcbiAgICAgICAgICAgIGhhcHBpbmVzc0RlbHRhOiA0LFxuICAgICAgICAgICAgdGFnOiAnU21hcnQgTnVkZ2UnLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdtYW5kYXRvcnknLFxuICAgICAgICAgICAgbGFiZWw6ICdMb2NrZWQgTWFuZGF0b3J5IChObyBPcHQtT3V0KScsXG4gICAgICAgICAgICBkZXNjcmlwdGlvbjogJ0ZvcmNlcyBldmVyeW9uZSB0byBzYXZlIHdpdGggbm8gY2FuY2VsIGJ1dHRvbi4gUmVtb3ZlcyBmcmVlZG9tIScsXG4gICAgICAgICAgICBzYXZpbmdzRGVsdGE6IDQwLFxuICAgICAgICAgICAgaGFwcGluZXNzRGVsdGE6IC0zNSxcbiAgICAgICAgICAgIGZyZWVkb21QZW5hbHR5OiA2MCxcbiAgICAgICAgICAgIHRhZzogJ1Jlc3RyaWN0cyBGcmVlZG9tJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjbGFyaXR5JyxcbiAgICAgICAgdGl0bGU6ICcyLiBTaWduLVVwIEZvcm0gQ2xhcml0eScsXG4gICAgICAgIGNvbmNlcHRUYWc6ICdUcmFuc3BhcmVuY3knLFxuICAgICAgICBkZWZhdWx0Q2hvaWNlSWQ6ICdmaW5lX3ByaW50JyxcbiAgICAgICAgY2hvaWNlczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnZmluZV9wcmludCcsXG4gICAgICAgICAgICBsYWJlbDogJzMtUGFnZSBGaW5lIFByaW50JyxcbiAgICAgICAgICAgIGRlc2NyaXB0aW9uOiAnQ29uZnVzaW5nIGphcmdvbiB0aGF0IG1ha2VzIHRlZW5zIG5lcnZvdXMgdG8gcGFydGljaXBhdGUuJyxcbiAgICAgICAgICAgIHNhdmluZ3NEZWx0YTogMCxcbiAgICAgICAgICAgIGhhcHBpbmVzc0RlbHRhOiAwLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdwbGFpbl9zdW1tYXJ5JyxcbiAgICAgICAgICAgIGxhYmVsOiAnMS1QYWdlIFBsYWluLUVuZ2xpc2ggU3VtbWFyeScsXG4gICAgICAgICAgICBkZXNjcmlwdGlvbjogJ0NsZWFyIGJyZWFrZG93biBzaG93aW5nIHNhdmluZ3MgZ3Jvd3RoIGFuZCBob3cgdG8gY2hhbmdlIG9yIHBhdXNlIGFueXRpbWUuJyxcbiAgICAgICAgICAgIHNhdmluZ3NEZWx0YTogMTIsXG4gICAgICAgICAgICBoYXBwaW5lc3NEZWx0YTogMTAsXG4gICAgICAgICAgICB0YWc6ICdFdGhpY2FsICYgQ2xlYXInLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gICAgYmFkZ2U6IHtcbiAgICAgIGlkOiAnZGVmYXVsdF93aXphcmQnLFxuICAgICAgaWNvbjogJ1x1MjYxMVx1RkUwRicsXG4gICAgICBuYW1lOiAnRGVmYXVsdCBXaXphcmQnLFxuICAgICAgZGVzY3JpcHRpb246ICdIYXJuZXNzZWQgZXRoaWNhbCBPcHQtT3V0IGRlZmF1bHRzIHdoaWxlIGtlZXBpbmcgMTAwJSB0cmFuc3BhcmVudCBmcmVlZG9tIScsXG4gICAgfSxcbiAgICB0YWtlYXdheTpcbiAgICAgICdPcHQtT3V0IGRlZmF1bHRzIHdvcmsgYmVjYXVzZSBidXN5IGh1bWFucyBzdGljayB3aXRoIHRoZSBjaGVja2VkIGJveFx1MjAxNGFzIGxvbmcgYXMgb3B0aW5nIG91dCBzdGF5cyBob25lc3QgYW5kIGVmZm9ydGxlc3MhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIHRpdGxlOiAnQ29tbXVuaXR5IEZvb2QgQ291cnQnLFxuICAgIHN1YnRpdGxlOiAnNFx1MDBENzMgR3JpZCBcdTIwMjIgU2FsaWVuY2UgJiBDb252ZW5pZW5jZScsXG4gICAgbW9kZTogJ2NhZmV0ZXJpYScsXG4gICAgaW50cm9Db25jZXB0SWQ6ICdzYWxpZW5jZV9jb252ZW5pZW5jZScsXG4gICAgZ29hbFN1bW1hcnk6ICdBcnJhbmdlIHRoZSA0XHUwMEQ3MyBGb29kIENvdXJ0IHNvIEV5ZS1MZXZlbCAmIEVudHJhbmNlIHNsb3RzIHNoaW5lISBSZWFjaCA3NiUgSGVhbHRoeSBSYXRlLicsXG4gICAgdGFyZ2V0TnV0cml0aW9uOiA3NixcbiAgICBncmlkQ29sczogNCxcbiAgICBncmlkUm93czogMyxcbiAgICBpbml0aWFsR3JpZDogW1xuICAgICAgJ2ZyaWVzJywgJ3NvZGEnLCAnY29va2llJywgJ2ZyaWVzJyxcbiAgICAgICdjb29raWUnLCAnd2F0ZXInLCAnc29kYScsICdzYWxhZCcsXG4gICAgICAnZnJ1aXQnLCAnc2FsYWQnLCAnZnJ1aXQnLCAnd2F0ZXInLFxuICAgIF0sXG4gICAgYmFkZ2U6IHtcbiAgICAgIGlkOiAnc2FsaWVuY2Vfc3R5bGlzdCcsXG4gICAgICBpY29uOiAnXHVEODNFXHVERDU3JyxcbiAgICAgIG5hbWU6ICdTYWxpZW5jZSBTdHlsaXN0JyxcbiAgICAgIGRlc2NyaXB0aW9uOiAnUmVkZXNpZ25lZCBhIGJ1c3kgNFx1MDBENzMgZm9vZCBjb3VydCBmb3IgZWZmb3J0bGVzcyBoZWFsdGh5IGNob2ljZXMhJyxcbiAgICB9LFxuICAgIHRha2Vhd2F5OlxuICAgICAgJ0luIGEgY3Jvd2RlZCBmb29kIGNvdXJ0LCBwbGFjaW5nIGFsbCA0IEV5ZS1MZXZlbCBzbG90cyB3aXRoIHZpYnJhbnQgaGVhbHRoeSBmb29kcyArIGZyZXNoIGl0ZW1zIGluIHRoZSBNaWQgUm93IG1ha2VzIGhlYWx0aHkgZWF0aW5nIHRoZSBlYXNpZXN0IGNob2ljZSEnLFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgdGl0bGU6ICdGYW1pbHkgUmFpbnktRGF5ICYgQ29sbGVnZSBGdW5kJyxcbiAgICBzdWJ0aXRsZTogJ0h5cGVyYm9saWMgRGlzY291bnRpbmcgJiBMb3NzIEF2ZXJzaW9uJyxcbiAgICBtb2RlOiAnZm9ybScsXG4gICAgaW50cm9Db25jZXB0SWQ6ICdoeXBlcmJvbGljX2xvc3MnLFxuICAgIGdvYWxTdW1tYXJ5OiAnQ29tYmluZSBQcmUtQ29tbWl0bWVudCAmIExvc3MtQXZlcnNpb24gZnJhbWluZyB0byByZWFjaCA4MCUgU2F2aW5ncyBSYXRlICgxMDAlIEZyZWVkb20hKS4nLFxuICAgIHRhcmdldFNhdmluZ3M6IDgwLFxuICAgIGZvcm1UaXRsZTogJ0ZhbWlseSBGdXR1cmUtU2F2ZXIgRW5yb2xsbWVudCcsXG4gICAgZm9ybVN1YnRpdGxlOiAnUGFyZW50cyB3YW50IHRvIHNhdmUgZm9yIGNvbGxlZ2UgJiBlbWVyZ2VuY2llcywgYnV0IGN1dHRpbmcgdG9kYXlcXCdzIGJ1ZGdldCBmZWVscyB0b3VnaC4nLFxuICAgIGNsaWVudFF1b3RlOiAnUGFyZW50OiBcIlNhdmluZyB0b2RheSBmZWVscyBwYWluZnVsLCBldmVuIHRob3VnaCBJIGtub3cgd2VcXCdsbCBuZWVkIGl0IG5leHQgeWVhciFcIicsXG4gICAgYmFzZVNhdmluZ3M6IDI4LFxuICAgIGJhc2VIYXBwaW5lc3M6IDc4LFxuICAgIHF1ZXN0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2RlZmF1bHRfYm94JyxcbiAgICAgICAgdGl0bGU6ICcxLiBFbnJvbGxtZW50IERlZmF1bHQnLFxuICAgICAgICBjb25jZXB0VGFnOiAnRGVmYXVsdCBPcHRpb24nLFxuICAgICAgICBkZWZhdWx0Q2hvaWNlSWQ6ICdvcHRfaW4nLFxuICAgICAgICBjaG9pY2VzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdvcHRfaW4nLFxuICAgICAgICAgICAgbGFiZWw6ICdPcHQtSW4gKFVuY2hlY2tlZCknLFxuICAgICAgICAgICAgZGVzY3JpcHRpb246ICdGYW1pbGllcyBtdXN0IG1hbnVhbGx5IHNpZ24gdXAgbGF0ZXIuJyxcbiAgICAgICAgICAgIHNhdmluZ3NEZWx0YTogMCxcbiAgICAgICAgICAgIGhhcHBpbmVzc0RlbHRhOiAwLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdvcHRfb3V0JyxcbiAgICAgICAgICAgIGxhYmVsOiAnT3B0LU91dCAoUHJlLUNoZWNrZWQsIEZyZWUgQ2FuY2VsKScsXG4gICAgICAgICAgICBkZXNjcmlwdGlvbjogJ0ZyaWVuZGx5IGRlZmF1bHQgZW5yb2xsbWVudCB3aXRoIHRyYW5zcGFyZW50IDEtY2xpY2sgb3B0LW91dC4nLFxuICAgICAgICAgICAgc2F2aW5nc0RlbHRhOiAyNCxcbiAgICAgICAgICAgIGhhcHBpbmVzc0RlbHRhOiAyLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3ByZWNvbW1pdCcsXG4gICAgICAgIHRpdGxlOiAnMi4gV2hlbiBTYXZpbmdzIFN0YXJ0JyxcbiAgICAgICAgY29uY2VwdFRhZzogJ1ByZS1Db21taXRtZW50JyxcbiAgICAgICAgZGVmYXVsdENob2ljZUlkOiAnc3RhcnRfdG9kYXknLFxuICAgICAgICBjaG9pY2VzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzdGFydF90b2RheScsXG4gICAgICAgICAgICBsYWJlbDogJ0N1dCBUb2RheVxcJ3MgQnVkZ2V0IFJpZ2h0IE5vdycsXG4gICAgICAgICAgICBkZXNjcmlwdGlvbjogJ0ZlZWxzIGxpa2UgYW4gaW1tZWRpYXRlIGxvc3MgdG9kYXkgKEh5cGVyYm9saWMgRGlzY291bnRpbmchKS4nLFxuICAgICAgICAgICAgc2F2aW5nc0RlbHRhOiAwLFxuICAgICAgICAgICAgaGFwcGluZXNzRGVsdGE6IC02LFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdmdXR1cmVfcmFpc2UnLFxuICAgICAgICAgICAgbGFiZWw6ICdTYXZlIEZyb20gTmV4dCBSYWlzZSAvIEJvbnVzJyxcbiAgICAgICAgICAgIGRlc2NyaXB0aW9uOiAnUHJlLWNvbW1pdCBub3cgdG8gc2F2ZSBhIHNsaWNlIG9mIGZ1dHVyZSBpbmNvbWVcdTIwMTR0b2RheVxcJ3MgYnVkZ2V0IHN0YXlzIHVudG91Y2hlZCEnLFxuICAgICAgICAgICAgc2F2aW5nc0RlbHRhOiAxOCxcbiAgICAgICAgICAgIGhhcHBpbmVzc0RlbHRhOiAxMixcbiAgICAgICAgICAgIHRhZzogJ0Z1dHVyZS1TZWxmIEFsbHknLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2ZyYW1pbmcnLFxuICAgICAgICB0aXRsZTogJzMuIEhlYWRsaW5lIE1lc3NhZ2UnLFxuICAgICAgICBjb25jZXB0VGFnOiAnTG9zcyBBdmVyc2lvbicsXG4gICAgICAgIGRlZmF1bHRDaG9pY2VJZDogJ25ldXRyYWwnLFxuICAgICAgICBjaG9pY2VzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICduZXV0cmFsJyxcbiAgICAgICAgICAgIGxhYmVsOiAnTmV1dHJhbDogXCJTYXZpbmdzIFBsYW4gQXZhaWxhYmxlXCInLFxuICAgICAgICAgICAgZGVzY3JpcHRpb246ICdFYXN5IHRvIHNraW0gcGFzdCB3aXRob3V0IG5vdGljaW5nIHRoZSBmcmVlIGVtcGxveWVyIG1hdGNoLicsXG4gICAgICAgICAgICBzYXZpbmdzRGVsdGE6IDAsXG4gICAgICAgICAgICBoYXBwaW5lc3NEZWx0YTogMCxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnZ2Fpbl9mcmFtZScsXG4gICAgICAgICAgICBsYWJlbDogJ0dhaW4gRnJhbWU6IFwiRWFybiAkMjAgTWF0Y2hcIicsXG4gICAgICAgICAgICBkZXNjcmlwdGlvbjogJ05pY2UgcGVyaywgZ2l2ZXMgYSBtb2Rlc3QgYm9vc3QuJyxcbiAgICAgICAgICAgIHNhdmluZ3NEZWx0YTogNyxcbiAgICAgICAgICAgIGhhcHBpbmVzc0RlbHRhOiA0LFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdsb3NzX2ZyYW1lJyxcbiAgICAgICAgICAgIGxhYmVsOiAnTG9zcyBGcmFtZTogXCJEb25cXCd0IE1pc3MgJDIwIEZyZWUgTWF0Y2ghXCInLFxuICAgICAgICAgICAgZGVzY3JpcHRpb246ICdXZSBoYXRlIGxvc2luZyAkMjAgdHdpY2UgYXMgbXVjaCBhcyBnYWluaW5nICQyMFx1MjAxNG1vdGl2YXRlcyBhY3Rpb24gZXRoaWNhbGx5IScsXG4gICAgICAgICAgICBzYXZpbmdzRGVsdGE6IDE1LFxuICAgICAgICAgICAgaGFwcGluZXNzRGVsdGE6IDUsXG4gICAgICAgICAgICB0YWc6ICdMb3NzIEF2ZXJzaW9uJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGJhZGdlOiB7XG4gICAgICBpZDogJ2Z1dHVyZV9zZWxmX2FsbHknLFxuICAgICAgaWNvbjogJ1x1MjNGMycsXG4gICAgICBuYW1lOiAnRnV0dXJlLVNlbGYgQWxseScsXG4gICAgICBkZXNjcmlwdGlvbjogJ0JlYXQgSHlwZXJib2xpYyBEaXNjb3VudGluZyB3aXRoIFByZS1Db21taXRtZW50IGFuZCBMb3NzLUF2ZXJzaW9uIGZyYW1pbmchJyxcbiAgICB9LFxuICAgIHRha2Vhd2F5OlxuICAgICAgJ1ByZS1jb21taXR0aW5nIHRvIHNhdmUgZnJvbSBmdXR1cmUgcmFpc2VzIGF2b2lkcyB0aGUgcGFpbiBvZiBjdXR0aW5nIHRvZGF5XFwncyBidWRnZXQsIGFuZCBoaWdobGlnaHRpbmcgbWlzc2VkIGZyZWUgbWF0Y2hlcyB0YXBzIExvc3MgQXZlcnNpb24hJyxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIHRpdGxlOiAnU2tlcHRpY2FsIENhZmUgU3RhZmYgUGxhbicsXG4gICAgc3VidGl0bGU6ICdUb3VnaCBDbGllbnQgXHUyMDIyIENvbXByb21pc2UgQnVuZGxlcycsXG4gICAgbW9kZTogJ2Zvcm0nLFxuICAgIHRvdWdoQ2xpZW50OiB0cnVlLFxuICAgIGludHJvQ29uY2VwdElkOiAnY29tcHJvbWlzZV9idW5kbGVzJyxcbiAgICBnb2FsU3VtbWFyeTogJ1dpbiBvdmVyIHNrZXB0aWNhbCBzdGFmZiEgUmVhY2ggODQlIFNhdmluZ3MgUmF0ZSBBTkQgODAlIENsaWVudCBIYXBwaW5lc3Mgd2l0aCAxMDAlIEZyZWVkb20uJyxcbiAgICB0YXJnZXRTYXZpbmdzOiA4NCxcbiAgICB0YXJnZXRIYXBwaW5lc3M6IDgwLFxuICAgIGZvcm1UaXRsZTogJ0JlYW4gJiBTcHJvdXQgQ2FmZSBSZXRpcmVtZW50IFBsYW4nLFxuICAgIGZvcm1TdWJ0aXRsZTogJ1RoaXMgdG91Z2ggY2xpZW50IGdyb3VwIGRpc2xpa2VzIHBsYWluIGF1dG9tYXRpYyBkZWZhdWx0c1x1MjAxNGJ1bmRsZSBhIHBlcmsgdGhleSBsb3ZlIScsXG4gICAgY2xpZW50UXVvdGU6ICdTa2VwdGljYWwgU3RhZmY6IFwiSGV5ISBEb25cXCd0IGp1c3QgYXV0by1lbnJvbGwgdXMgd2l0aG91dCBnaXZpbmcgdXMgYSByZWFsIHBlcmsgYW5kIGZsZXhpYmlsaXR5IVwiJyxcbiAgICBiYXNlU2F2aW5nczogMjYsXG4gICAgYmFzZUhhcHBpbmVzczogNTgsXG4gICAgcXVlc3Rpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZGVmYXVsdF9ib3gnLFxuICAgICAgICB0aXRsZTogJzEuIEVucm9sbG1lbnQgRGVmYXVsdCcsXG4gICAgICAgIGNvbmNlcHRUYWc6ICdEZWZhdWx0IE9wdGlvbicsXG4gICAgICAgIGRlZmF1bHRDaG9pY2VJZDogJ29wdF9pbicsXG4gICAgICAgIGNob2ljZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ29wdF9pbicsXG4gICAgICAgICAgICBsYWJlbDogJ09wdC1JbiAoVW5jaGVja2VkKScsXG4gICAgICAgICAgICBkZXNjcmlwdGlvbjogJ01vc3QgYnVzeSBiYXJpc3RhcyBza2lwIHRoZSBwYXBlcndvcmsuJyxcbiAgICAgICAgICAgIHNhdmluZ3NEZWx0YTogMCxcbiAgICAgICAgICAgIGhhcHBpbmVzc0RlbHRhOiA0LFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdvcHRfb3V0JyxcbiAgICAgICAgICAgIGxhYmVsOiAnT3B0LU91dCAoQ2hlY2tlZCArIEVhc3kgQ2FuY2VsKScsXG4gICAgICAgICAgICBkZXNjcmlwdGlvbjogJ1N0cm9uZyBzYXZpbmdzIGJvb3N0LCB0aG91Z2ggc2tlcHRpY2FsIHN0YWZmIHdhbnQgYSBwZXJrIHBhaXJlZCB3aXRoIGl0IScsXG4gICAgICAgICAgICBzYXZpbmdzRGVsdGE6IDI2LFxuICAgICAgICAgICAgaGFwcGluZXNzRGVsdGE6IC02LFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdtYW5kYXRvcnknLFxuICAgICAgICAgICAgbGFiZWw6ICdMb2NrZWQgTWFuZGF0b3J5JyxcbiAgICAgICAgICAgIGRlc2NyaXB0aW9uOiAnQmFucyBvcHRpbmcgb3V0XHUyMDE0ZGVzdHJveXMgdHJ1c3QgYW5kIEZyZWVkb20gb2YgQ2hvaWNlIScsXG4gICAgICAgICAgICBzYXZpbmdzRGVsdGE6IDM1LFxuICAgICAgICAgICAgaGFwcGluZXNzRGVsdGE6IC00MCxcbiAgICAgICAgICAgIGZyZWVkb21QZW5hbHR5OiA2MCxcbiAgICAgICAgICAgIHRhZzogJ1Jlc3RyaWN0cyBGcmVlZG9tJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwcmVjb21taXQnLFxuICAgICAgICB0aXRsZTogJzIuIENvbnRyaWJ1dGlvbiBTY2hlZHVsZScsXG4gICAgICAgIGNvbmNlcHRUYWc6ICdQcmUtQ29tbWl0bWVudCcsXG4gICAgICAgIGRlZmF1bHRDaG9pY2VJZDogJ3RvZGF5JyxcbiAgICAgICAgY2hvaWNlczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAndG9kYXknLFxuICAgICAgICAgICAgbGFiZWw6ICdGbGF0IDYlIFN0YXJ0aW5nIFRvZGF5JyxcbiAgICAgICAgICAgIGRlc2NyaXB0aW9uOiAnRmVlbHMgc3RlZXAgcmlnaHQgYXdheS4nLFxuICAgICAgICAgICAgc2F2aW5nc0RlbHRhOiAwLFxuICAgICAgICAgICAgaGFwcGluZXNzRGVsdGE6IC00LFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzdGVwX3VwJyxcbiAgICAgICAgICAgIGxhYmVsOiAnU3RhcnQgVGlueSAoMiUpICsgR3JvdyBXaXRoIFJhaXNlcycsXG4gICAgICAgICAgICBkZXNjcmlwdGlvbjogJ0dlbnRsZSBzdGFydCBwYWlyZWQgd2l0aCBhdXRvbWF0aWMgZnV0dXJlLXJhaXNlIHByZS1jb21taXRtZW50IScsXG4gICAgICAgICAgICBzYXZpbmdzRGVsdGE6IDE2LFxuICAgICAgICAgICAgaGFwcGluZXNzRGVsdGE6IDE0LFxuICAgICAgICAgICAgdGFnOiAnR2VudGxlIFN0ZXAtVXAnLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2J1bmRsZScsXG4gICAgICAgIHRpdGxlOiAnMy4gQ29tcHJvbWlzZSBCdW5kbGUgUGVyaycsXG4gICAgICAgIGNvbmNlcHRUYWc6ICdDb21wcm9taXNlIEJ1bmRsZScsXG4gICAgICAgIGRlZmF1bHRDaG9pY2VJZDogJ25vX3BlcmsnLFxuICAgICAgICBjaG9pY2VzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdub19wZXJrJyxcbiAgICAgICAgICAgIGxhYmVsOiAnTm8gRXh0cmEgUGVyaycsXG4gICAgICAgICAgICBkZXNjcmlwdGlvbjogJ1NrZXB0aWNhbCBzdGFmZiByZW1haW4gdW5jb252aW5jZWQuJyxcbiAgICAgICAgICAgIHNhdmluZ3NEZWx0YTogMCxcbiAgICAgICAgICAgIGhhcHBpbmVzc0RlbHRhOiAwLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzdGlja2VyX29ubHknLFxuICAgICAgICAgICAgbGFiZWw6ICdGdW4gXCJTdXBlciBTYXZlclwiIFN0aWNrZXInLFxuICAgICAgICAgICAgZGVzY3JpcHRpb246ICdDdXRlIGdlc3R1cmUsIHNtYWxsIG1vcmFsZSBidW1wLicsXG4gICAgICAgICAgICBzYXZpbmdzRGVsdGE6IDYsXG4gICAgICAgICAgICBoYXBwaW5lc3NEZWx0YTogOCxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbWF0Y2hfcGF1c2VfYnVuZGxlJyxcbiAgICAgICAgICAgIGxhYmVsOiAnKyQyNSBNYXRjaCBCb251cyArIDEtVGFwIFBhdXNlICsgRnJlZSBGcnVpdCBTbW9vdGhpZScsXG4gICAgICAgICAgICBkZXNjcmlwdGlvbjogJ1BhaXJzIGEgcmVhbCBwZXJrICYgdG90YWwgZmxleGliaWxpdHkgd2l0aCB0aGUgYmV0dGVyIGRlZmF1bHRcdTIwMTR3aW4td2luIScsXG4gICAgICAgICAgICBzYXZpbmdzRGVsdGE6IDIwLFxuICAgICAgICAgICAgaGFwcGluZXNzRGVsdGE6IDI0LFxuICAgICAgICAgICAgdGFnOiAnQ29tcHJvbWlzZSBCdW5kbGUnLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gICAgYmFkZ2U6IHtcbiAgICAgIGlkOiAnYnVuZGxlX2RpcGxvbWF0JyxcbiAgICAgIGljb246ICdcdUQ4M0VcdUREMUQnLFxuICAgICAgbmFtZTogJ0NvbXByb21pc2UgRGlwbG9tYXQnLFxuICAgICAgZGVzY3JpcHRpb246ICdXb24gb3ZlciBhIHRvdWdoIGNsaWVudCBieSBwYWlyaW5nIGEgc21hcnQgZGVmYXVsdCB3aXRoIGFuIGF3ZXNvbWUgcGVyayEnLFxuICAgIH0sXG4gICAgdGFrZWF3YXk6XG4gICAgICAnQ29tcHJvbWlzZSBCdW5kbGVzIHR1cm4gcHVzaGJhY2sgaW50byBlbnRodXNpYXNtOiBwYWlyaW5nIGFuIGV0aGljYWwgZGVmYXVsdCB3aXRoIGEgZ2VudWluZSBwZXJrIGFuZCBlYXN5IHBhdXNlIGJ1dHRvbiBrZWVwcyBib3RoIHNhdmluZ3MgQU5EIGhhcHBpbmVzcyBoaWdoIScsXG4gIH0sXG4gIHtcbiAgICBpZDogNixcbiAgICB0aXRsZTogJ0dyZWVubGVhZiBXZWxsbmVzcyAmIFNhdmluZ3MgSHViJyxcbiAgICBzdWJ0aXRsZTogJ01hc3RlciBDYXBzdG9uZSBcdTIwMjIgQ2FmZXRlcmlhICsgU21hcnQgRm9ybScsXG4gICAgbW9kZTogJ2NvbWJvJyxcbiAgICB0b3VnaENsaWVudDogdHJ1ZSxcbiAgICBpbnRyb0NvbmNlcHRJZDogJ21hc3Rlcl9hcmNoaXRlY3R1cmUnLFxuICAgIGdvYWxTdW1tYXJ5OiAnTWFzdGVyIGJvdGghIFJlYWNoIDc2JSBIZWFsdGh5IE51dHJpdGlvbiwgODIlIFNhdmluZ3MgUmF0ZSwgYW5kIDgwJSBIYXBwaW5lc3MgKDEwMCUgRnJlZWRvbSEpLicsXG4gICAgdGFyZ2V0TnV0cml0aW9uOiA3NixcbiAgICB0YXJnZXRTYXZpbmdzOiA4MixcbiAgICB0YXJnZXRIYXBwaW5lc3M6IDgwLFxuICAgIGdyaWRDb2xzOiA0LFxuICAgIGdyaWRSb3dzOiAzLFxuICAgIGluaXRpYWxHcmlkOiBbXG4gICAgICAnY29va2llJywgJ2ZyaWVzJywgJ3NvZGEnLCAnY29va2llJyxcbiAgICAgICdmcmllcycsICdmcnVpdCcsICdzb2RhJywgJ3dhdGVyJyxcbiAgICAgICdzYWxhZCcsICdmcnVpdCcsICd3YXRlcicsICdzYWxhZCcsXG4gICAgXSxcbiAgICBmb3JtVGl0bGU6ICdHcmVlbmxlYWYgTHVuY2gtU2F2aW5ncyAmIFNuYWNrIFBhc3MnLFxuICAgIGZvcm1TdWJ0aXRsZTogJ0NvbWJpbmUgc21hcnQgZGVmYXVsdHMsIGxvc3MtYXZlcnNpb24gZnJhbWluZywgYW5kIGEgQ29tcHJvbWlzZSBCdW5kbGUgZm9yIHN0dWRlbnQgZmFtaWxpZXMhJyxcbiAgICBjbGllbnRRdW90ZTogJ1NjaG9vbCBDb3VuY2lsOiBcIk1ha2UgaGVhbHRoeSBlYXRpbmcgQU5EIGx1bmNoLWZ1bmQgc2F2aW5ncyBlZmZvcnRsZXNzXHUyMDE0d2l0aG91dCBiYW5uaW5nIHRyZWF0cyFcIicsXG4gICAgYmFzZVNhdmluZ3M6IDI2LFxuICAgIGJhc2VIYXBwaW5lc3M6IDYyLFxuICAgIHF1ZXN0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2RlZmF1bHRfYm94JyxcbiAgICAgICAgdGl0bGU6ICcxLiBMdW5jaC1GdW5kIEF1dG8tU2F2ZSBEZWZhdWx0JyxcbiAgICAgICAgY29uY2VwdFRhZzogJ0RlZmF1bHQgT3B0aW9uJyxcbiAgICAgICAgZGVmYXVsdENob2ljZUlkOiAnb3B0X2luJyxcbiAgICAgICAgY2hvaWNlczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnb3B0X2luJyxcbiAgICAgICAgICAgIGxhYmVsOiAnT3B0LUluIChVbmNoZWNrZWQpJyxcbiAgICAgICAgICAgIGRlc2NyaXB0aW9uOiAnRWFzeSB0byBmb3JnZXQgZHVyaW5nIGJ1c3kgc2Nob29sIG1vcm5pbmdzLicsXG4gICAgICAgICAgICBzYXZpbmdzRGVsdGE6IDAsXG4gICAgICAgICAgICBoYXBwaW5lc3NEZWx0YTogMCxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnb3B0X291dCcsXG4gICAgICAgICAgICBsYWJlbDogJ09wdC1PdXQgKENoZWNrZWQgKyBJbnN0YW50IENhbmNlbCknLFxuICAgICAgICAgICAgZGVzY3JpcHRpb246ICdTYXZlcyBzcGFyZSBsdW5jaCBjaGFuZ2UgYXV0b21hdGljYWxseSB3aXRoIDEtY2xpY2sgb3B0LW91dC4nLFxuICAgICAgICAgICAgc2F2aW5nc0RlbHRhOiAyNixcbiAgICAgICAgICAgIGhhcHBpbmVzc0RlbHRhOiAyLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2ZyYW1pbmcnLFxuICAgICAgICB0aXRsZTogJzIuIEZhbWlseSBQcmUtQ29tbWl0bWVudCAmIEZyYW1pbmcnLFxuICAgICAgICBjb25jZXB0VGFnOiAnTG9zcyBBdmVyc2lvbicsXG4gICAgICAgIGRlZmF1bHRDaG9pY2VJZDogJ3BsYWluJyxcbiAgICAgICAgY2hvaWNlczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAncGxhaW4nLFxuICAgICAgICAgICAgbGFiZWw6ICdQbGFpbiBUZXh0IE5vdGljZScsXG4gICAgICAgICAgICBkZXNjcmlwdGlvbjogJ0xvdyBlbmdhZ2VtZW50LicsXG4gICAgICAgICAgICBzYXZpbmdzRGVsdGE6IDAsXG4gICAgICAgICAgICBoYXBwaW5lc3NEZWx0YTogMCxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbG9zc19wcmVjb21taXQnLFxuICAgICAgICAgICAgbGFiZWw6ICdcIkRvblxcJ3QgTWlzcyAkMTUgU2Nob29sIE1hdGNoIVwiICsgTmV4dC1UZXJtIEdvYWwnLFxuICAgICAgICAgICAgZGVzY3JpcHRpb246ICdQYWlycyBMb3NzIEF2ZXJzaW9uIHdpdGggcGFpbmxlc3MgUHJlLUNvbW1pdG1lbnQhJyxcbiAgICAgICAgICAgIHNhdmluZ3NEZWx0YTogMTgsXG4gICAgICAgICAgICBoYXBwaW5lc3NEZWx0YTogOCxcbiAgICAgICAgICAgIHRhZzogJ1NtYXJ0IEZyYW1pbmcnLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2J1bmRsZScsXG4gICAgICAgIHRpdGxlOiAnMy4gQ29tcHJvbWlzZSBCdW5kbGUgUGVyaycsXG4gICAgICAgIGNvbmNlcHRUYWc6ICdDb21wcm9taXNlIEJ1bmRsZScsXG4gICAgICAgIGRlZmF1bHRDaG9pY2VJZDogJ25vbmUnLFxuICAgICAgICBjaG9pY2VzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdub25lJyxcbiAgICAgICAgICAgIGxhYmVsOiAnTm8gUGVyaycsXG4gICAgICAgICAgICBkZXNjcmlwdGlvbjogJ0ZhbWlsaWVzIGhlc2l0YXRlIHRvIGpvaW4uJyxcbiAgICAgICAgICAgIHNhdmluZ3NEZWx0YTogMCxcbiAgICAgICAgICAgIGhhcHBpbmVzc0RlbHRhOiAwLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICd2aXBfYnVuZGxlJyxcbiAgICAgICAgICAgIGxhYmVsOiAnRnJlZSBGcnVpdCBDdXAgVm91Y2hlciArIE1pbGVzdG9uZSBSZXdhcmQgQmFkZ2UnLFxuICAgICAgICAgICAgZGVzY3JpcHRpb246ICdDZWxlYnJhdGVzIHByb2dyZXNzIGFuZCByZXdhcmRzIHNtYXJ0IGhhYml0cyBldGhpY2FsbHkhJyxcbiAgICAgICAgICAgIHNhdmluZ3NEZWx0YTogMTYsXG4gICAgICAgICAgICBoYXBwaW5lc3NEZWx0YTogMTgsXG4gICAgICAgICAgICB0YWc6ICdXaW4tV2luIFBlcmsnLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gICAgYmFkZ2U6IHtcbiAgICAgIGlkOiAnbWFzdGVyX2FyY2hpdGVjdCcsXG4gICAgICBpY29uOiAnXHVEODNDXHVERkM2JyxcbiAgICAgIG5hbWU6ICdNYXN0ZXIgQ2hvaWNlIEFyY2hpdGVjdCcsXG4gICAgICBkZXNjcmlwdGlvbjogJ01hc3RlcmVkIGNhZmV0ZXJpYSBudWRnZXMsIGV0aGljYWwgZGVmYXVsdHMsIHByZS1jb21taXRtZW50LCBhbmQgY29tcHJvbWlzZSBidW5kbGVzIScsXG4gICAgfSxcbiAgICB0YWtlYXdheTpcbiAgICAgICdZb3VcXCdyZSBhIHRydWUgQ2hvaWNlIEFyY2hpdGVjdCEgRGVzaWduaW5nIHNwYWNlcyBhbmQgZm9ybXMgdGhvdWdodGZ1bGx5IGhlbHBzIHBlb3BsZSB0aHJpdmUgd2hpbGUgYWx3YXlzIHJlc3BlY3RpbmcgdGhlaXIgZnJlZWRvbSBvZiBjaG9pY2UuJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgRk9PRF9JVEVNUyB9IGZyb20gJy4uL2RhdGEvbGV2ZWxzJztcbmltcG9ydCB0eXBlIHsgRm9vZElkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIENhZmV0ZXJpYUNhbGxiYWNrcyB7XG4gIG9uU3dhcFRpbGVzOiAoaW5kZXhBOiBudW1iZXIsIGluZGV4QjogbnVtYmVyKSA9PiB2b2lkO1xuICBvblRpbGVTZWxlY3RlZD86IChpbmRleDogbnVtYmVyIHwgbnVsbCkgPT4gdm9pZDtcbiAgb25SZWFkeT86ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBUaWxlU2xvdFZpc3VhbCB7XG4gIGluZGV4OiBudW1iZXI7XG4gIHJvdzogbnVtYmVyO1xuICBjb2w6IG51bWJlcjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xuICBiZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgbGFiZWxCZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBsYWJlbFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBoaXRab25lOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbn1cblxuaW50ZXJmYWNlIFBhdHJvblRyYXkge1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBwaWNrZWQ6IGJvb2xlYW47XG4gIGJ1YmJsZVNob3duOiBib29sZWFuO1xuICBoZWFsdGh5OiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgQ29uZmV0dGlQaWVjZSB7XG4gIHJlY3Q6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHZyOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIENhZmV0ZXJpYVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IENhZmV0ZXJpYUNhbGxiYWNrcyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYm9hcmRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRyYXlMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZnhMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZGltbWVyUmVjdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG5cbiAgcHJpdmF0ZSBncmlkOiBGb29kSWRbXSA9IFsnZnJ1aXQnLCAnc2FsYWQnLCAnd2F0ZXInLCAnY29va2llJywgJ2ZyaWVzJywgJ3NvZGEnLCAnZnJ1aXQnLCAnc2FsYWQnLCAnd2F0ZXInXTtcbiAgcHJpdmF0ZSBjb2xzID0gMztcbiAgcHJpdmF0ZSByb3dzID0gMztcbiAgcHJpdmF0ZSBpbnRlcmFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIGRpbW1lZCA9IGZhbHNlO1xuICBwcml2YXRlIG51dHJpdGlvblJhdGUgPSA2NTtcblxuICBwcml2YXRlIHNsb3RzOiBUaWxlU2xvdFZpc3VhbFtdID0gW107XG4gIHByaXZhdGUgc2VsZWN0ZWRJbmRleDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2VsZWN0aW9uUmluZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0dXRvcmlhbEhpbnRSaW5nITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHR1dG9yaWFsSGlnaGxpZ2h0SW5kaWNlczogbnVtYmVyW10gPSBbXTtcblxuICBwcml2YXRlIHRyYXlzOiBQYXRyb25UcmF5W10gPSBbXTtcbiAgcHJpdmF0ZSB0cmF5U3Bhd25UaW1lciA9IDA7XG4gIHByaXZhdGUgY29uZmV0dGk6IENvbmZldHRpUGllY2VbXSA9IFtdO1xuICBwcml2YXRlIHJhaWxZID0gNTgwO1xuICBwcml2YXRlIGJvYXJkQm91bmRzID0geyB4OiAxMjAsIHk6IDEyMCwgdzogNjQwLCBoOiA0MDAgfTtcbiAgcHJpdmF0ZSBwdWxzZVRpbWUgPSAwO1xuXG4gIHByaXZhdGUgb25SZXNpemVCb3VuZD86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0NhZmV0ZXJpYVNjZW5lJyB9KTtcbiAgfVxuXG4gIHNldENhbGxiYWNrcyhjYjogQ2FmZXRlcmlhQ2FsbGJhY2tzKTogdm9pZCB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYjtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYWZldGVyaWFfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL2NhZmV0ZXJpYV9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Zvb2RfZnJ1aXQnLCAnYXNzZXRzL3Nwcml0ZXMvZm9vZF9mcnVpdC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Zvb2Rfc2FsYWQnLCAnYXNzZXRzL3Nwcml0ZXMvZm9vZF9zYWxhZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Zvb2Rfd2F0ZXInLCAnYXNzZXRzL3Nwcml0ZXMvZm9vZF93YXRlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Zvb2RfY29va2llJywgJ2Fzc2V0cy9zcHJpdGVzL2Zvb2RfY29va2llLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZm9vZF9zb2RhJywgJ2Fzc2V0cy9zcHJpdGVzL2Zvb2Rfc29kYS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Zvb2RfZnJpZXMnLCAnYXNzZXRzL3Nwcml0ZXMvZm9vZF9mcmllcy5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNsb3RzID0gW107XG4gICAgdGhpcy50cmF5cyA9IFtdO1xuICAgIHRoaXMuY29uZmV0dGkgPSBbXTtcbiAgICB0aGlzLnNlbGVjdGVkSW5kZXggPSBudWxsO1xuICAgIHRoaXMudHV0b3JpYWxIaWdobGlnaHRJbmRpY2VzID0gW107XG4gICAgdGhpcy50cmF5U3Bhd25UaW1lciA9IDAuNjtcbiAgICB0aGlzLnB1bHNlVGltZSA9IDA7XG5cbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnY2FmZXRlcmlhX2JnJykuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmJvYXJkQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMudHJheUxheWVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuZGltbWVyUmVjdCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDEwMCwgMTAwLCAweGY2ZjBlMiwgMC41OClcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXRWaXNpYmxlKHRoaXMuZGltbWVkKTtcbiAgICB0aGlzLmZ4TGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG5cbiAgICB0aGlzLnNlbGVjdGlvblJpbmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMudHV0b3JpYWxIaW50UmluZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5ib2FyZENvbnRhaW5lci5hZGQodGhpcy5zZWxlY3Rpb25SaW5nKTtcbiAgICB0aGlzLmJvYXJkQ29udGFpbmVyLmFkZCh0aGlzLnR1dG9yaWFsSGludFJpbmcpO1xuXG4gICAgdGhpcy5sYXlvdXRBbGwodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgdGhpcy5vblJlc2l6ZUJvdW5kID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dEFsbChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLm9uUmVzaXplQm91bmQpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gICAgICAgIHRoaXMub25SZXNpemVCb3VuZCA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFNwYXduIDIgYW1iaWVudCB0cmF5cyBpbW1lZGlhdGVseSBzbyBsaXZlIHNjZW5lIGZlZWxzIGFsaXZlIG9uIGZyYW1lIDFcbiAgICB0aGlzLnNwYXduUGF0cm9uVHJheSgwLjI4KTtcbiAgICB0aGlzLnNwYXduUGF0cm9uVHJheSgwLjY2KTtcblxuICAgIHRoaXMuY2FsbGJhY2tzPy5vblJlYWR5Py4oKTtcbiAgfVxuXG4gIGNvbmZpZ3VyZUJvYXJkKFxuICAgIGdyaWQ6IEZvb2RJZFtdLFxuICAgIGNvbHM6IG51bWJlcixcbiAgICByb3dzOiBudW1iZXIsXG4gICAgaW50ZXJhY3RpdmU6IGJvb2xlYW4sXG4gICAgZGltbWVkOiBib29sZWFuLFxuICAgIG51dHJpdGlvblJhdGU6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICB0aGlzLmdyaWQgPSBbLi4uZ3JpZF07XG4gICAgdGhpcy5jb2xzID0gY29scztcbiAgICB0aGlzLnJvd3MgPSByb3dzO1xuICAgIHRoaXMuaW50ZXJhY3RpdmUgPSBpbnRlcmFjdGl2ZTtcbiAgICB0aGlzLmRpbW1lZCA9IGRpbW1lZDtcbiAgICB0aGlzLm51dHJpdGlvblJhdGUgPSBudXRyaXRpb25SYXRlO1xuICAgIHRoaXMuc2VsZWN0ZWRJbmRleCA9IG51bGw7XG5cbiAgICBpZiAodGhpcy5kaW1tZXJSZWN0KSB7XG4gICAgICB0aGlzLmRpbW1lclJlY3Quc2V0VmlzaWJsZSh0aGlzLmRpbW1lZCk7XG4gICAgfVxuICAgIGlmICh0aGlzLmJvYXJkQ29udGFpbmVyKSB7XG4gICAgICB0aGlzLmJvYXJkQ29udGFpbmVyLnNldFZpc2libGUoIXRoaXMuZGltbWVkKTtcbiAgICAgIHRoaXMudHJheUxheWVyLnNldFZpc2libGUoIXRoaXMuZGltbWVkKTtcbiAgICAgIHRoaXMucmVidWlsZEdyaWQoKTtcbiAgICB9XG4gIH1cblxuICB1cGRhdGVHcmlkKGdyaWQ6IEZvb2RJZFtdLCBudXRyaXRpb25SYXRlOiBudW1iZXIsIHN3YXBwZWRBPzogbnVtYmVyLCBzd2FwcGVkQj86IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZ3JpZCA9IFsuLi5ncmlkXTtcbiAgICB0aGlzLm51dHJpdGlvblJhdGUgPSBudXRyaXRpb25SYXRlO1xuICAgIHRoaXMuc2VsZWN0ZWRJbmRleCA9IG51bGw7XG5cbiAgICBpZiAoIXRoaXMuc2xvdHMubGVuZ3RoKSByZXR1cm47XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnNsb3RzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBzbG90ID0gdGhpcy5zbG90c1tpXTtcbiAgICAgIGNvbnN0IGl0ZW0gPSBGT09EX0lURU1TW3RoaXMuZ3JpZFtpXV07XG4gICAgICBpZiAoIWl0ZW0pIGNvbnRpbnVlO1xuICAgICAgc2xvdC5zcHJpdGUuc2V0VGV4dHVyZShpdGVtLnRleHR1cmVLZXkpO1xuICAgICAgdGhpcy5maXRTcHJpdGVUb1Nsb3Qoc2xvdC5zcHJpdGUsIHNsb3Qudywgc2xvdC5oKTtcbiAgICAgIHNsb3QubGFiZWxUZXh0LnNldFRleHQoaXRlbS5uYW1lKTtcbiAgICAgIHRoaXMuZHJhd0xhYmVsUGlsbChzbG90LmxhYmVsQmcsIHNsb3QueCwgc2xvdC55ICsgc2xvdC5oICogMC4zNSwgc2xvdC53ICogMC44OCwgaXRlbS5oZWFsdGh5KTtcblxuICAgICAgaWYgKGkgPT09IHN3YXBwZWRBIHx8IGkgPT09IHN3YXBwZWRCKSB7XG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogc2xvdC5zcHJpdGUsXG4gICAgICAgICAgc2NhbGVYOiBzbG90LnNwcml0ZS5zY2FsZVggKiAxLjE4LFxuICAgICAgICAgIHNjYWxlWTogc2xvdC5zcHJpdGUuc2NhbGVZICogMS4xOCxcbiAgICAgICAgICBkdXJhdGlvbjogMTEwLFxuICAgICAgICAgIHlveW86IHRydWUsXG4gICAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmRyYXdTZWxlY3Rpb25SaW5nKCk7XG4gIH1cblxuICBzZXRUdXRvcmlhbEhpZ2hsaWdodHMoaW5kaWNlczogbnVtYmVyW10pOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsSGlnaGxpZ2h0SW5kaWNlcyA9IFsuLi5pbmRpY2VzXTtcbiAgfVxuXG4gIHNob3dGbG9hdGluZ0ZlZWRiYWNrKGluZGV4OiBudW1iZXIsIHRleHQ6IHN0cmluZywgcG9zaXRpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBzbG90ID0gdGhpcy5zbG90c1tpbmRleF07XG4gICAgaWYgKCFzbG90IHx8ICF0aGlzLmZ4TGF5ZXIpIHJldHVybjtcbiAgICBjb25zdCBjb2xvciA9IHBvc2l0aXZlID8gJyMxNTgwM0QnIDogJyNCOTFDMUMnO1xuICAgIGNvbnN0IGJnID0gcG9zaXRpdmUgPyAnI0RDRkNFNycgOiAnI0ZFRTJFMic7XG4gICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoc2xvdC54LCBzbG90LnkgLSBzbG90LmggKiAwLjMyLCB0ZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiBiZyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA4LCB5OiA0IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5meExheWVyLmFkZChsYWJlbCk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogbGFiZWwsXG4gICAgICB5OiBsYWJlbC55IC0gNDIsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiA5NTAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiBsYWJlbC5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICBidXJzdENvbmZldHRpKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5meExheWVyKSByZXR1cm47XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IHBhbGV0dGUgPSBbMHgxZWE4OTYsIDB4ZjVhNjIzLCAweGVlNmM0ZCwgMHgyZWNjNzEsIDB4ZmZkMTY2LCAweDRlYThkZV07XG4gICAgY29uc3QgY291bnQgPSA2NDtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgeCA9IHcgKiAoMC4yICsgTWF0aC5yYW5kb20oKSAqIDAuNik7XG4gICAgICBjb25zdCB5ID0gaCAqICgwLjI4ICsgTWF0aC5yYW5kb20oKSAqIDAuMTgpO1xuICAgICAgY29uc3QgcncgPSA4ICsgTWF0aC5yYW5kb20oKSAqIDg7XG4gICAgICBjb25zdCByaCA9IDYgKyBNYXRoLnJhbmRvbSgpICogMTA7XG4gICAgICBjb25zdCBjb2xvciA9IHBhbGV0dGVbaSAlIHBhbGV0dGUubGVuZ3RoXTtcbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmFkZC5yZWN0YW5nbGUoeCwgeSwgcncsIHJoLCBjb2xvcik7XG4gICAgICByZWN0LnNldFN0cm9rZVN0eWxlKDEuNSwgMHgyNDMwMzgpO1xuICAgICAgdGhpcy5meExheWVyLmFkZChyZWN0KTtcblxuICAgICAgY29uc3QgYW5nbGUgPSAtTWF0aC5QSSAqIDAuNSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDIuMTtcbiAgICAgIGNvbnN0IHNwZWVkID0gMjIwICsgTWF0aC5yYW5kb20oKSAqIDM0MDtcbiAgICAgIHRoaXMuY29uZmV0dGkucHVzaCh7XG4gICAgICAgIHJlY3QsXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkIC0gODAsXG4gICAgICAgIHZyOiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxMCxcbiAgICAgICAgbGlmZTogMi4yICsgTWF0aC5yYW5kb20oKSAqIDAuOSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHN0ZXBTaW11bGF0aW9uKGR0U2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5wdWxzZVRpbWUgKz0gZHRTZWNvbmRzO1xuXG4gICAgLy8gQW5pbWF0ZSB0dXRvcmlhbCBoaW50IHJpbmdcbiAgICBpZiAodGhpcy50dXRvcmlhbEhpbnRSaW5nKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsSGludFJpbmcuY2xlYXIoKTtcbiAgICAgIGlmICh0aGlzLmludGVyYWN0aXZlICYmICF0aGlzLmRpbW1lZCAmJiB0aGlzLnR1dG9yaWFsSGlnaGxpZ2h0SW5kaWNlcy5sZW5ndGggPiAwKSB7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5wdWxzZVRpbWUgKiA1LjIpO1xuICAgICAgICBjb25zdCBwYWQgPSA0ICsgcHVsc2UgKiA1O1xuICAgICAgICB0aGlzLnR1dG9yaWFsSGludFJpbmcubGluZVN0eWxlKDQsIDB4ZjVhNjIzLCAwLjcgKyBwdWxzZSAqIDAuMyk7XG4gICAgICAgIGZvciAoY29uc3QgaWR4IG9mIHRoaXMudHV0b3JpYWxIaWdobGlnaHRJbmRpY2VzKSB7XG4gICAgICAgICAgY29uc3Qgc2xvdCA9IHRoaXMuc2xvdHNbaWR4XTtcbiAgICAgICAgICBpZiAoIXNsb3QpIGNvbnRpbnVlO1xuICAgICAgICAgIHRoaXMudHV0b3JpYWxIaW50UmluZy5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgICAgICAgIHNsb3QueCAtIHNsb3QudyAvIDIgLSBwYWQsXG4gICAgICAgICAgICBzbG90LnkgLSBzbG90LmggLyAyIC0gcGFkLFxuICAgICAgICAgICAgc2xvdC53ICsgcGFkICogMixcbiAgICAgICAgICAgIHNsb3QuaCArIHBhZCAqIDIsXG4gICAgICAgICAgICAxNlxuICAgICAgICAgICk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgbGl2ZSBwYXRyb24gdHJheXMgYWxvbmcgc2VydmluZyByYWlsXG4gICAgaWYgKCF0aGlzLmRpbW1lZCAmJiB0aGlzLnRyYXlMYXllcikge1xuICAgICAgdGhpcy50cmF5U3Bhd25UaW1lciAtPSBkdFNlY29uZHM7XG4gICAgICBpZiAodGhpcy50cmF5U3Bhd25UaW1lciA8PSAwICYmIHRoaXMudHJheXMubGVuZ3RoIDwgNCkge1xuICAgICAgICB0aGlzLnNwYXduUGF0cm9uVHJheSgwKTtcbiAgICAgICAgdGhpcy50cmF5U3Bhd25UaW1lciA9IDIuNiArIE1hdGgucmFuZG9tKCkgKiAxLjQ7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHJpZ2h0RWRnZSA9IHRoaXMuc2NhbGUud2lkdGggKyA3MDtcbiAgICAgIGZvciAobGV0IGkgPSB0aGlzLnRyYXlzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICAgIGNvbnN0IHQgPSB0aGlzLnRyYXlzW2ldO1xuICAgICAgICB0LnggKz0gdC5zcGVlZCAqIGR0U2Vjb25kcztcbiAgICAgICAgdC5jb250YWluZXIuc2V0UG9zaXRpb24odC54LCB0LnkgKyBNYXRoLnNpbih0aGlzLnB1bHNlVGltZSAqIDQgKyBpKSAqIDIuMik7XG5cbiAgICAgICAgaWYgKCF0LmJ1YmJsZVNob3duICYmIHQueCA+IHRoaXMuYm9hcmRCb3VuZHMueCArIHRoaXMuYm9hcmRCb3VuZHMudyAqIDAuMjIpIHtcbiAgICAgICAgICB0LmJ1YmJsZVNob3duID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLmF0dGFjaFRyYXlDaG9pY2VCdWJibGUodCk7XG4gICAgICAgIH1cblxuICAgICAgICBpZiAodC54ID4gcmlnaHRFZGdlKSB7XG4gICAgICAgICAgdC5jb250YWluZXIuZGVzdHJveSgpO1xuICAgICAgICAgIHRoaXMudHJheXMuc3BsaWNlKGksIDEpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGNvbmZldHRpIHBoeXNpY3NcbiAgICBmb3IgKGxldCBpID0gdGhpcy5jb25mZXR0aS5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYyA9IHRoaXMuY29uZmV0dGlbaV07XG4gICAgICBjLmxpZmUgLT0gZHRTZWNvbmRzO1xuICAgICAgYy52eSArPSA1ODAgKiBkdFNlY29uZHM7XG4gICAgICBjLnZ4ICo9IDAuOTkyO1xuICAgICAgYy5yZWN0LnggKz0gYy52eCAqIGR0U2Vjb25kcztcbiAgICAgIGMucmVjdC55ICs9IGMudnkgKiBkdFNlY29uZHM7XG4gICAgICBjLnJlY3Qucm90YXRpb24gKz0gYy52ciAqIGR0U2Vjb25kcztcbiAgICAgIGMucmVjdC5hbHBoYSA9IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIGMubGlmZSAqIDEuMSkpO1xuICAgICAgaWYgKGMubGlmZSA8PSAwKSB7XG4gICAgICAgIGMucmVjdC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuY29uZmV0dGkuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRBbGwodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmdJbWFnZSkgcmV0dXJuO1xuXG4gICAgLy8gQ292ZXIgYmFja2dyb3VuZCBjbGVhbmx5XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyAyMDQ4LCBoIC8gMTAyNCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2NhbGUoYmdTY2FsZSk7XG4gICAgdGhpcy5kaW1tZXJSZWN0LnNldFBvc2l0aW9uKDAsIDApLnNldFNpemUodywgaCk7XG5cbiAgICB0aGlzLnJlYnVpbGRHcmlkKCk7XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRHcmlkKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5ib2FyZENvbnRhaW5lcikgcmV0dXJuO1xuXG4gICAgLy8gRGVzdHJveSBvbGQgYm9hcmQgY2hpbGRyZW4gZXhjZXB0IHNlbGVjdGlvbi90dXRvcmlhbCByaW5nc1xuICAgIGNvbnN0IHRvS2VlcCA9IG5ldyBTZXQ8UGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3Q+KFtcbiAgICAgIHRoaXMuc2VsZWN0aW9uUmluZyxcbiAgICAgIHRoaXMudHV0b3JpYWxIaW50UmluZyxcbiAgICBdKTtcbiAgICBmb3IgKGNvbnN0IGNoaWxkIG9mIFsuLi50aGlzLmJvYXJkQ29udGFpbmVyLmxpc3RdKSB7XG4gICAgICBpZiAoIXRvS2VlcC5oYXMoY2hpbGQpKSB7XG4gICAgICAgIGNoaWxkLmRlc3Ryb3koKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5zbG90cyA9IFtdO1xuXG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGlzU2hvcnQgPSBoIDwgNTAwO1xuICAgIGNvbnN0IGlzTmFycm93ID0gdyA8IDYyMDtcblxuICAgIC8vIFJlc2VydmUgY2xlYW4gc2FmZSB6b25lcyBmb3IgdG9wIEhVRCwgdHV0b3JpYWwgYmFubmVyLCBhbmQgYm90dG9tIGFjdGlvbiBiYXJcbiAgICBjb25zdCB0b3BQYWQgPSBpc1Nob3J0ID8gNzQgOiBpc05hcnJvdyA/IDEyOCA6IDk2O1xuICAgIGNvbnN0IGJvdHRvbVBhZCA9IGlzU2hvcnQgPyA4MiA6IGlzTmFycm93ID8gMTQ4IDogMTU4O1xuICAgIGNvbnN0IHNpZGVQYWQgPSBpc05hcnJvdyA/IDE0IDogMzY7XG5cbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyNjAsIHcgLSBzaWRlUGFkICogMik7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTkwLCBoIC0gdG9wUGFkIC0gYm90dG9tUGFkKTtcblxuICAgIGNvbnN0IG1heEJvYXJkVyA9IE1hdGgubWluKGF2YWlsVywgdGhpcy5jb2xzID09PSA0ID8gNzYwIDogNjIwKTtcbiAgICBjb25zdCBtYXhCb2FyZEggPSBNYXRoLm1pbihhdmFpbEggLSAyOCwgNDYwKTtcblxuICAgIGNvbnN0IGxhYmVsQ29sVyA9IGlzTmFycm93ID8gNzYgOiAxMjQ7XG4gICAgY29uc3QgaW5uZXJQYWQgPSAxNDtcbiAgICBjb25zdCBnYXAgPSBpc05hcnJvdyA/IDggOiAxMjtcblxuICAgIGNvbnN0IGdyaWRXID0gbWF4Qm9hcmRXIC0gbGFiZWxDb2xXIC0gaW5uZXJQYWQgKiAyO1xuICAgIGNvbnN0IGdyaWRIID0gbWF4Qm9hcmRIIC0gaW5uZXJQYWQgKiAyO1xuXG4gICAgY29uc3QgY2VsbFcgPSBNYXRoLmZsb29yKChncmlkVyAtIGdhcCAqICh0aGlzLmNvbHMgLSAxKSkgLyB0aGlzLmNvbHMpO1xuICAgIGNvbnN0IGNlbGxIID0gTWF0aC5mbG9vcigoZ3JpZEggLSBnYXAgKiAodGhpcy5yb3dzIC0gMSkpIC8gdGhpcy5yb3dzKTtcbiAgICBjb25zdCBjZWxsU2l6ZVcgPSBNYXRoLm1heCg2NiwgTWF0aC5taW4oY2VsbFcsIDE0OCkpO1xuICAgIGNvbnN0IGNlbGxTaXplSCA9IE1hdGgubWF4KDU0LCBNYXRoLm1pbihjZWxsSCwgMTIyKSk7XG5cbiAgICBjb25zdCB0b3RhbEdyaWRXID0gdGhpcy5jb2xzICogY2VsbFNpemVXICsgKHRoaXMuY29scyAtIDEpICogZ2FwO1xuICAgIGNvbnN0IHRvdGFsR3JpZEggPSB0aGlzLnJvd3MgKiBjZWxsU2l6ZUggKyAodGhpcy5yb3dzIC0gMSkgKiBnYXA7XG5cbiAgICBjb25zdCBib2FyZFcgPSBsYWJlbENvbFcgKyB0b3RhbEdyaWRXICsgaW5uZXJQYWQgKiAyO1xuICAgIGNvbnN0IGJvYXJkSCA9IHRvdGFsR3JpZEggKyBpbm5lclBhZCAqIDI7XG4gICAgY29uc3QgYm9hcmRYID0gTWF0aC5yb3VuZCgodyAtIGJvYXJkVykgLyAyKTtcbiAgICBjb25zdCBib2FyZFkgPSBNYXRoLnJvdW5kKHRvcFBhZCArIChhdmFpbEggLSBib2FyZEggLSAyNCkgLyAyKTtcblxuICAgIHRoaXMuYm9hcmRCb3VuZHMgPSB7IHg6IGJvYXJkWCwgeTogYm9hcmRZLCB3OiBib2FyZFcsIGg6IGJvYXJkSCB9O1xuICAgIHRoaXMucmFpbFkgPSBNYXRoLm1pbihoIC0gYm90dG9tUGFkICsgNiwgYm9hcmRZICsgYm9hcmRIICsgMjIpO1xuXG4gICAgLy8gRHJhdyBjYWZldGVyaWEgY291bnRlciBmcmFtZVxuICAgIGNvbnN0IGZyYW1lID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAvLyBTb2Z0IHNoYWRvd1xuICAgIGZyYW1lLmZpbGxTdHlsZSgweDI0MzAzOCwgMC4xNik7XG4gICAgZnJhbWUuZmlsbFJvdW5kZWRSZWN0KGJvYXJkWCArIDQsIGJvYXJkWSArIDcsIGJvYXJkVywgYm9hcmRILCAyMik7XG4gICAgLy8gV2FybSB3b29kZW4gY291bnRlciBvdXRlciBmcmFtZVxuICAgIGZyYW1lLmZpbGxTdHlsZSgweGZlZmJmMywgMC45Nyk7XG4gICAgZnJhbWUubGluZVN0eWxlKDQsIDB4MjQzMDM4LCAxKTtcbiAgICBmcmFtZS5maWxsUm91bmRlZFJlY3QoYm9hcmRYLCBib2FyZFksIGJvYXJkVywgYm9hcmRILCAyMik7XG4gICAgZnJhbWUuc3Ryb2tlUm91bmRlZFJlY3QoYm9hcmRYLCBib2FyZFksIGJvYXJkVywgYm9hcmRILCAyMik7XG5cbiAgICAvLyBIaWdobGlnaHQgRXllLUxldmVsIEZyb250IFJvdyBzdHJpcFxuICAgIGNvbnN0IGV5ZVJvd1kgPSBib2FyZFkgKyBpbm5lclBhZCAtIDU7XG4gICAgZnJhbWUuZmlsbFN0eWxlKDB4ZmZmM2M0LCAwLjkyKTtcbiAgICBmcmFtZS5saW5lU3R5bGUoMi41LCAweGY1YTYyMywgMSk7XG4gICAgZnJhbWUuZmlsbFJvdW5kZWRSZWN0KGJvYXJkWCArIDgsIGV5ZVJvd1ksIGJvYXJkVyAtIDE2LCBjZWxsU2l6ZUggKyAxMCwgMTQpO1xuICAgIGZyYW1lLnN0cm9rZVJvdW5kZWRSZWN0KGJvYXJkWCArIDgsIGV5ZVJvd1ksIGJvYXJkVyAtIDE2LCBjZWxsU2l6ZUggKyAxMCwgMTQpO1xuXG4gICAgLy8gU2VydmluZyByYWlsIGJhciBiZWxvdyBjb3VudGVyXG4gICAgZnJhbWUuZmlsbFN0eWxlKDB4ZGJlOGU1LCAwLjkpO1xuICAgIGZyYW1lLmxpbmVTdHlsZSgyLjUsIDB4MjQzMDM4LCAwLjg1KTtcbiAgICBmcmFtZS5maWxsUm91bmRlZFJlY3QoYm9hcmRYICsgMTgsIHRoaXMucmFpbFkgLSA2LCBib2FyZFcgLSAzNiwgMTIsIDYpO1xuICAgIGZyYW1lLnN0cm9rZVJvdW5kZWRSZWN0KGJvYXJkWCArIDE4LCB0aGlzLnJhaWxZIC0gNiwgYm9hcmRXIC0gMzYsIDEyLCA2KTtcblxuICAgIHRoaXMuYm9hcmRDb250YWluZXIuYWRkKGZyYW1lKTtcblxuICAgIC8vIFJvdyBsYWJlbHMgb24gdGhlIGxlZnRcbiAgICBjb25zdCByb3dUaXRsZXMgPSBbXG4gICAgICB7IHRpdGxlOiAnXHUyNjA1IEVZRS1MRVZFTCcsIHN1YjogJ0Zyb250IFJvdyAoM1x1MDBENyknLCBjb2xvcjogJyNCNDUzMDknIH0sXG4gICAgICB7IHRpdGxlOiAnTUlEIFNIRUxGJywgc3ViOiAnTWlkZGxlIFJvdycsIGNvbG9yOiAnIzMzNDE1NScgfSxcbiAgICAgIHsgdGl0bGU6ICdCQUNLIFNIRUxGJywgc3ViOiAnU3RpbGwgT24gTWVudScsIGNvbG9yOiAnIzQ3NTU2OScgfSxcbiAgICBdO1xuXG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCB0aGlzLnJvd3M7IHIrKykge1xuICAgICAgY29uc3QgY3kgPSBib2FyZFkgKyBpbm5lclBhZCArIHIgKiAoY2VsbFNpemVIICsgZ2FwKSArIGNlbGxTaXplSCAvIDI7XG4gICAgICBjb25zdCBseCA9IGJvYXJkWCArIGlubmVyUGFkICsgKGxhYmVsQ29sVyAtIDEwKSAvIDI7XG4gICAgICBjb25zdCBtZXRhID0gcm93VGl0bGVzW01hdGgubWluKHIsIHJvd1RpdGxlcy5sZW5ndGggLSAxKV07XG5cbiAgICAgIGNvbnN0IHRNYWluID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQobHgsIGN5IC0gKGlzTmFycm93ID8gNiA6IDgpLCBtZXRhLnRpdGxlLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGlzTmFycm93ID8gJzEycHgnIDogJzE1cHgnLFxuICAgICAgICAgIGNvbG9yOiBtZXRhLmNvbG9yLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgIGNvbnN0IHRTdWIgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChseCwgY3kgKyAoaXNOYXJyb3cgPyA4IDogMTApLCBtZXRhLnN1Yiwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGlzTmFycm93ID8gJzEwcHgnIDogJzExLjVweCcsXG4gICAgICAgICAgY29sb3I6ICcjNTI2MzZFJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgICB0aGlzLmJvYXJkQ29udGFpbmVyLmFkZChbdE1haW4sIHRTdWJdKTtcbiAgICB9XG5cbiAgICAvLyBDcmVhdGUgaW50ZXJhY3RpdmUgZm9vZCB0aWxlc1xuICAgIGNvbnN0IGdyaWRTdGFydFggPSBib2FyZFggKyBpbm5lclBhZCArIGxhYmVsQ29sVztcbiAgICBjb25zdCBncmlkU3RhcnRZID0gYm9hcmRZICsgaW5uZXJQYWQ7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuY29scyAqIHRoaXMucm93czsgaSsrKSB7XG4gICAgICBjb25zdCByID0gTWF0aC5mbG9vcihpIC8gdGhpcy5jb2xzKTtcbiAgICAgIGNvbnN0IGMgPSBpICUgdGhpcy5jb2xzO1xuICAgICAgY29uc3QgZm9vZElkID0gdGhpcy5ncmlkW2ldID8/ICdmcnVpdCc7XG4gICAgICBjb25zdCBpdGVtID0gRk9PRF9JVEVNU1tmb29kSWRdO1xuXG4gICAgICBjb25zdCBjeCA9IGdyaWRTdGFydFggKyBjICogKGNlbGxTaXplVyArIGdhcCkgKyBjZWxsU2l6ZVcgLyAyO1xuICAgICAgY29uc3QgY3kgPSBncmlkU3RhcnRZICsgciAqIChjZWxsU2l6ZUggKyBnYXApICsgY2VsbFNpemVIIC8gMjtcblxuICAgICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3QgZmlsbCA9IHIgPT09IDAgPyAweGZmZmZmZiA6IHIgPT09IDEgPyAweGY4ZjVlYiA6IDB4ZWZlYWRkO1xuICAgICAgY29uc3Qgc3Ryb2tlID0gciA9PT0gMCA/IDB4ZTA5MDEwIDogMHg5NGEzYjg7XG4gICAgICBiZy5maWxsU3R5bGUoZmlsbCwgMSk7XG4gICAgICBiZy5saW5lU3R5bGUoMi41LCBzdHJva2UsIDEpO1xuICAgICAgYmcuZmlsbFJvdW5kZWRSZWN0KGN4IC0gY2VsbFNpemVXIC8gMiwgY3kgLSBjZWxsU2l6ZUggLyAyLCBjZWxsU2l6ZVcsIGNlbGxTaXplSCwgMTMpO1xuICAgICAgYmcuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjZWxsU2l6ZVcgLyAyLCBjeSAtIGNlbGxTaXplSCAvIDIsIGNlbGxTaXplVywgY2VsbFNpemVILCAxMyk7XG5cbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKGN4LCBjeSAtIGNlbGxTaXplSCAqIDAuMDgsIGl0ZW0udGV4dHVyZUtleSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICAgIHRoaXMuZml0U3ByaXRlVG9TbG90KHNwcml0ZSwgY2VsbFNpemVXLCBjZWxsU2l6ZUgpO1xuXG4gICAgICBjb25zdCBsYWJlbEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIHRoaXMuZHJhd0xhYmVsUGlsbChsYWJlbEJnLCBjeCwgY3kgKyBjZWxsU2l6ZUggKiAwLjM1LCBjZWxsU2l6ZVcgKiAwLjg4LCBpdGVtLmhlYWx0aHkpO1xuXG4gICAgICBjb25zdCBsYWJlbFRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChjeCwgY3kgKyBjZWxsU2l6ZUggKiAwLjM1LCBpdGVtLm5hbWUsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBpc05hcnJvdyA/ICcxMHB4JyA6ICcxMnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyMyNDMwMzgnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgICAgY29uc3QgaGl0Wm9uZSA9IHRoaXMuYWRkXG4gICAgICAgIC56b25lKGN4LCBjeSwgY2VsbFNpemVXLCBjZWxsU2l6ZUgpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRoaXMuaW50ZXJhY3RpdmUgfSk7XG5cbiAgICAgIGNvbnN0IHNsb3RJbmRleCA9IGk7XG4gICAgICBoaXRab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMuaGFuZGxlVGlsZVRhcChzbG90SW5kZXgpKTtcblxuICAgICAgdGhpcy5ib2FyZENvbnRhaW5lci5hZGQoW2JnLCBzcHJpdGUsIGxhYmVsQmcsIGxhYmVsVGV4dCwgaGl0Wm9uZV0pO1xuICAgICAgdGhpcy5zbG90cy5wdXNoKHtcbiAgICAgICAgaW5kZXg6IHNsb3RJbmRleCxcbiAgICAgICAgcm93OiByLFxuICAgICAgICBjb2w6IGMsXG4gICAgICAgIHg6IGN4LFxuICAgICAgICB5OiBjeSxcbiAgICAgICAgdzogY2VsbFNpemVXLFxuICAgICAgICBoOiBjZWxsU2l6ZUgsXG4gICAgICAgIGJnLFxuICAgICAgICBzcHJpdGUsXG4gICAgICAgIGxhYmVsQmcsXG4gICAgICAgIGxhYmVsVGV4dCxcbiAgICAgICAgaGl0Wm9uZSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIEJyaW5nIHNlbGVjdGlvbiAmIHR1dG9yaWFsIHJpbmdzIG9uIHRvcFxuICAgIHRoaXMuYm9hcmRDb250YWluZXIuYnJpbmdUb1RvcCh0aGlzLnR1dG9yaWFsSGludFJpbmcpO1xuICAgIHRoaXMuYm9hcmRDb250YWluZXIuYnJpbmdUb1RvcCh0aGlzLnNlbGVjdGlvblJpbmcpO1xuICAgIHRoaXMuZHJhd1NlbGVjdGlvblJpbmcoKTtcbiAgfVxuXG4gIHByaXZhdGUgZml0U3ByaXRlVG9TbG90KHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlLCB3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG1heERpbSA9IE1hdGgubWluKHcgKiAwLjY0LCBoICogMC42Mik7XG4gICAgY29uc3Qgc2NhbGUgPSBtYXhEaW0gLyAyNTY7XG4gICAgc3ByaXRlLnNldFNjYWxlKHNjYWxlKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0xhYmVsUGlsbChcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHBpbGxXOiBudW1iZXIsXG4gICAgaGVhbHRoeTogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBnLmNsZWFyKCk7XG4gICAgY29uc3QgcGlsbEggPSAxODtcbiAgICBnLmZpbGxTdHlsZShoZWFsdGh5ID8gMHhkY2ZjZTcgOiAweGZmZTRkNiwgMC45Nik7XG4gICAgZy5saW5lU3R5bGUoMS41LCBoZWFsdGh5ID8gMHgxNmEzNGEgOiAweGVhNTgwYywgMC45KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChjeCAtIHBpbGxXIC8gMiwgY3kgLSBwaWxsSCAvIDIsIHBpbGxXLCBwaWxsSCwgOCk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChjeCAtIHBpbGxXIC8gMiwgY3kgLSBwaWxsSCAvIDIsIHBpbGxXLCBwaWxsSCwgOCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVRpbGVUYXAoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5pbnRlcmFjdGl2ZSB8fCB0aGlzLmRpbW1lZCkgcmV0dXJuO1xuXG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRJbmRleCA9PT0gbnVsbCkge1xuICAgICAgdGhpcy5zZWxlY3RlZEluZGV4ID0gaW5kZXg7XG4gICAgICB0aGlzLmRyYXdTZWxlY3Rpb25SaW5nKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcz8ub25UaWxlU2VsZWN0ZWQ/LihpbmRleCk7XG4gICAgICBjb25zdCBzbG90ID0gdGhpcy5zbG90c1tpbmRleF07XG4gICAgICBpZiAoc2xvdCkge1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IHNsb3Quc3ByaXRlLFxuICAgICAgICAgIHNjYWxlWDogc2xvdC5zcHJpdGUuc2NhbGVYICogMS4xMixcbiAgICAgICAgICBzY2FsZVk6IHNsb3Quc3ByaXRlLnNjYWxlWSAqIDEuMTIsXG4gICAgICAgICAgZHVyYXRpb246IDkwLFxuICAgICAgICAgIHlveW86IHRydWUsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNlbGVjdGVkSW5kZXggPT09IGluZGV4KSB7XG4gICAgICB0aGlzLnNlbGVjdGVkSW5kZXggPSBudWxsO1xuICAgICAgdGhpcy5kcmF3U2VsZWN0aW9uUmluZygpO1xuICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uVGlsZVNlbGVjdGVkPy4obnVsbCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgZnJvbUluZGV4ID0gdGhpcy5zZWxlY3RlZEluZGV4O1xuICAgIHRoaXMuc2VsZWN0ZWRJbmRleCA9IG51bGw7XG4gICAgdGhpcy5kcmF3U2VsZWN0aW9uUmluZygpO1xuICAgIHRoaXMuY2FsbGJhY2tzPy5vblN3YXBUaWxlcyhmcm9tSW5kZXgsIGluZGV4KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NlbGVjdGlvblJpbmcoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNlbGVjdGlvblJpbmcpIHJldHVybjtcbiAgICB0aGlzLnNlbGVjdGlvblJpbmcuY2xlYXIoKTtcbiAgICBpZiAodGhpcy5zZWxlY3RlZEluZGV4ID09PSBudWxsKSByZXR1cm47XG4gICAgY29uc3Qgc2xvdCA9IHRoaXMuc2xvdHNbdGhpcy5zZWxlY3RlZEluZGV4XTtcbiAgICBpZiAoIXNsb3QpIHJldHVybjtcblxuICAgIHRoaXMuc2VsZWN0aW9uUmluZy5saW5lU3R5bGUoNC41LCAweDFlYTg5NiwgMSk7XG4gICAgdGhpcy5zZWxlY3Rpb25SaW5nLnN0cm9rZVJvdW5kZWRSZWN0KFxuICAgICAgc2xvdC54IC0gc2xvdC53IC8gMiAtIDMsXG4gICAgICBzbG90LnkgLSBzbG90LmggLyAyIC0gMyxcbiAgICAgIHNsb3QudyArIDYsXG4gICAgICBzbG90LmggKyA2LFxuICAgICAgMTVcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blBhdHJvblRyYXkoaW5pdGlhbFByb2dyZXNzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudHJheUxheWVyKSByZXR1cm47XG4gICAgY29uc3Qgc3RhcnRYID0gLTUwICsgaW5pdGlhbFByb2dyZXNzICogKHRoaXMuc2NhbGUud2lkdGggKyAxMDApO1xuICAgIGNvbnN0IHkgPSB0aGlzLnJhaWxZO1xuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcihzdGFydFgsIHkpO1xuXG4gICAgY29uc3QgdHJheUcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRyYXlHLmZpbGxTdHlsZSgweDFlYTg5NiwgMSk7XG4gICAgdHJheUcubGluZVN0eWxlKDIuNSwgMHgyNDMwMzgsIDEpO1xuICAgIHRyYXlHLmZpbGxSb3VuZGVkUmVjdCgtMjQsIC0xMiwgNDgsIDI0LCA3KTtcbiAgICB0cmF5Ry5zdHJva2VSb3VuZGVkUmVjdCgtMjQsIC0xMiwgNDgsIDI0LCA3KTtcbiAgICAvLyBJbm5lciBuYXBraW5cbiAgICB0cmF5Ry5maWxsU3R5bGUoMHhmZmZkZjgsIDEpO1xuICAgIHRyYXlHLmZpbGxSb3VuZGVkUmVjdCgtMTgsIC03LCAzNiwgMTQsIDQpO1xuICAgIGNvbnRhaW5lci5hZGQodHJheUcpO1xuXG4gICAgdGhpcy50cmF5TGF5ZXIuYWRkKGNvbnRhaW5lcik7XG5cbiAgICBjb25zdCBoZWFsdGh5ID0gTWF0aC5yYW5kb20oKSAqIDEwMCA8IHRoaXMubnV0cml0aW9uUmF0ZTtcbiAgICBjb25zdCB0cmF5OiBQYXRyb25UcmF5ID0ge1xuICAgICAgY29udGFpbmVyLFxuICAgICAgeDogc3RhcnRYLFxuICAgICAgeSxcbiAgICAgIHNwZWVkOiA1OCArIE1hdGgucmFuZG9tKCkgKiAyNCxcbiAgICAgIHBpY2tlZDogZmFsc2UsXG4gICAgICBidWJibGVTaG93bjogaW5pdGlhbFByb2dyZXNzID4gMC4zLFxuICAgICAgaGVhbHRoeSxcbiAgICB9O1xuICAgIGlmICh0cmF5LmJ1YmJsZVNob3duKSB7XG4gICAgICB0aGlzLmF0dGFjaFRyYXlDaG9pY2VCdWJibGUodHJheSk7XG4gICAgfVxuICAgIHRoaXMudHJheXMucHVzaCh0cmF5KTtcbiAgfVxuXG4gIHByaXZhdGUgYXR0YWNoVHJheUNob2ljZUJ1YmJsZSh0cmF5OiBQYXRyb25UcmF5KTogdm9pZCB7XG4gICAgY29uc3QgaGVhbHRoeUtleXMgPSBbJ2Zvb2RfZnJ1aXQnLCAnZm9vZF9zYWxhZCcsICdmb29kX3dhdGVyJ107XG4gICAgY29uc3QgdHJlYXRLZXlzID0gWydmb29kX2Nvb2tpZScsICdmb29kX3NvZGEnLCAnZm9vZF9mcmllcyddO1xuICAgIGNvbnN0IHBvb2wgPSB0cmF5LmhlYWx0aHkgPyBoZWFsdGh5S2V5cyA6IHRyZWF0S2V5cztcbiAgICBjb25zdCBrZXkgPSBwb29sW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHBvb2wubGVuZ3RoKV07XG5cbiAgICBjb25zdCBtaW5pRm9vZCA9IHRoaXMuYWRkLmltYWdlKDAsIC0xLCBrZXkpLnNldFNjYWxlKDAuMTEpO1xuICAgIGNvbnN0IGJhZGdlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDE4LCAtMTQsIHRyYXkuaGVhbHRoeSA/ICdcdTI3MTMnIDogJ1x1MjYwNScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogdHJheS5oZWFsdGh5ID8gJyMxNkEzNEEnIDogJyNFQTU4MEMnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDQsIHk6IDEgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRyYXkuY29udGFpbmVyLmFkZChbbWluaUZvb2QsIGJhZGdlXSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBGT09EX0lURU1TIH0gZnJvbSAnLi9kYXRhL2xldmVscyc7XG5pbXBvcnQgdHlwZSB7IEZvb2RJZCwgTGV2ZWxEZWYsIFNpbXVsYXRpb25NZXRyaWNzIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFJPV19NVUxUSVBMSUVSUyA9IFs0LjIsIDEuMTUsIDAuNTVdO1xuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZUNhZmV0ZXJpYU51dHJpdGlvbihcbiAgZ3JpZDogRm9vZElkW10sXG4gIGNvbHM6IG51bWJlcixcbiAgcm93czogbnVtYmVyXG4pOiBudW1iZXIge1xuICBpZiAoIWdyaWQubGVuZ3RoIHx8IGNvbHMgPD0gMCB8fCByb3dzIDw9IDApIHJldHVybiAwO1xuXG4gIGxldCBoZWFsdGh5V2VpZ2h0ID0gMDtcbiAgbGV0IHRyZWF0V2VpZ2h0ID0gMDtcbiAgbGV0IGV5ZUxldmVsSGVhbHRoeUNvdW50ID0gMDtcblxuICBmb3IgKGxldCBpID0gMDsgaSA8IGdyaWQubGVuZ3RoOyBpKyspIHtcbiAgICBjb25zdCByID0gTWF0aC5mbG9vcihpIC8gY29scyk7XG4gICAgY29uc3QgYyA9IGkgJSBjb2xzO1xuICAgIGNvbnN0IGl0ZW0gPSBGT09EX0lURU1TW2dyaWRbaV1dO1xuICAgIGlmICghaXRlbSkgY29udGludWU7XG5cbiAgICBjb25zdCByb3dNdWx0ID0gUk9XX01VTFRJUExJRVJTW01hdGgubWluKHIsIFJPV19NVUxUSVBMSUVSUy5sZW5ndGggLSAxKV07XG4gICAgLy8gU2xpZ2h0IGVudHJhbmNlIGJvbnVzIGZvciBmaXJzdCBjb2x1bW4gb24gRXllLUxldmVsIHJvd1xuICAgIGNvbnN0IGNvbEJvbnVzID0gciA9PT0gMCAmJiBjID09PSAwID8gMS4xMiA6IDEuMDtcbiAgICBjb25zdCB3ZWlnaHQgPSBpdGVtLmJhc2VBcHBlYWwgKiByb3dNdWx0ICogY29sQm9udXM7XG5cbiAgICBpZiAoaXRlbS5oZWFsdGh5KSB7XG4gICAgICBoZWFsdGh5V2VpZ2h0ICs9IHdlaWdodDtcbiAgICAgIGlmIChyID09PSAwKSBleWVMZXZlbEhlYWx0aHlDb3VudCsrO1xuICAgIH0gZWxzZSB7XG4gICAgICB0cmVhdFdlaWdodCArPSB3ZWlnaHQ7XG4gICAgfVxuICB9XG5cbiAgY29uc3QgdG90YWwgPSBoZWFsdGh5V2VpZ2h0ICsgdHJlYXRXZWlnaHQ7XG4gIGlmICh0b3RhbCA8PSAwKSByZXR1cm4gMDtcblxuICBjb25zdCByYXRpbyA9IGhlYWx0aHlXZWlnaHQgLyB0b3RhbDtcbiAgLy8gU3luZXJneSBib251cyB3aGVuIHRoZSBlbnRpcmUgRXllLUxldmVsIEZyb250IFJvdyBzaG93Y2FzZXMgaGVhbHRoeSBpdGVtc1xuICBjb25zdCBhbGxFeWVMZXZlbEhlYWx0aHkgPSBleWVMZXZlbEhlYWx0aHlDb3VudCA9PT0gY29scyA/IDkgOiBleWVMZXZlbEhlYWx0aHlDb3VudCAqIDEuNTtcbiAgY29uc3QgcmF3ID0gMTggKyByYXRpbyAqIDcyICsgYWxsRXllTGV2ZWxIZWFsdGh5O1xuICByZXR1cm4gTWF0aC5yb3VuZChNYXRoLm1heCgxMCwgTWF0aC5taW4oOTYsIHJhdykpKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlTGV2ZWwoXG4gIGxldmVsOiBMZXZlbERlZixcbiAgZ3JpZDogRm9vZElkW10sXG4gIGZvcm1TZWxlY3Rpb25zOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+XG4pOiBTaW11bGF0aW9uTWV0cmljcyB7XG4gIGxldCBudXRyaXRpb25SYXRlID0gMDtcbiAgbGV0IHNhdmluZ3NSYXRlID0gbGV2ZWwuYmFzZVNhdmluZ3MgPz8gMDtcbiAgbGV0IGNsaWVudEhhcHBpbmVzcyA9IGxldmVsLmJhc2VIYXBwaW5lc3MgPz8gODU7XG4gIGxldCBmcmVlZG9tU2NvcmUgPSAxMDA7XG5cbiAgaWYgKGxldmVsLm1vZGUgPT09ICdjYWZldGVyaWEnIHx8IGxldmVsLm1vZGUgPT09ICdjb21ibycpIHtcbiAgICBudXRyaXRpb25SYXRlID0gY29tcHV0ZUNhZmV0ZXJpYU51dHJpdGlvbihcbiAgICAgIGdyaWQsXG4gICAgICBsZXZlbC5ncmlkQ29scyA/PyAzLFxuICAgICAgbGV2ZWwuZ3JpZFJvd3MgPz8gM1xuICAgICk7XG4gIH1cblxuICBpZiAoKGxldmVsLm1vZGUgPT09ICdmb3JtJyB8fCBsZXZlbC5tb2RlID09PSAnY29tYm8nKSAmJiBsZXZlbC5xdWVzdGlvbnMpIHtcbiAgICBmb3IgKGNvbnN0IHEgb2YgbGV2ZWwucXVlc3Rpb25zKSB7XG4gICAgICBjb25zdCBzZWxlY3RlZElkID0gZm9ybVNlbGVjdGlvbnNbcS5pZF0gPz8gcS5kZWZhdWx0Q2hvaWNlSWQ7XG4gICAgICBjb25zdCBjaG9pY2UgPSBxLmNob2ljZXMuZmluZCgoYykgPT4gYy5pZCA9PT0gc2VsZWN0ZWRJZCkgPz8gcS5jaG9pY2VzWzBdO1xuICAgICAgaWYgKCFjaG9pY2UpIGNvbnRpbnVlO1xuICAgICAgc2F2aW5nc1JhdGUgKz0gY2hvaWNlLnNhdmluZ3NEZWx0YTtcbiAgICAgIGNsaWVudEhhcHBpbmVzcyArPSBjaG9pY2UuaGFwcGluZXNzRGVsdGE7XG4gICAgICBpZiAoY2hvaWNlLmZyZWVkb21QZW5hbHR5KSB7XG4gICAgICAgIGZyZWVkb21TY29yZSAtPSBjaG9pY2UuZnJlZWRvbVBlbmFsdHk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgc2F2aW5nc1JhdGUgPSBNYXRoLnJvdW5kKE1hdGgubWF4KDUsIE1hdGgubWluKDk4LCBzYXZpbmdzUmF0ZSkpKTtcbiAgY2xpZW50SGFwcGluZXNzID0gTWF0aC5yb3VuZChNYXRoLm1heCgxMCwgTWF0aC5taW4oMTAwLCBjbGllbnRIYXBwaW5lc3MpKSk7XG4gIGZyZWVkb21TY29yZSA9IE1hdGgucm91bmQoTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBmcmVlZG9tU2NvcmUpKSk7XG5cbiAgY29uc3QgbWlzc2luZ1JlYXNvbnM6IHN0cmluZ1tdID0gW107XG4gIGlmIChmcmVlZG9tU2NvcmUgPCAxMDApIHtcbiAgICBtaXNzaW5nUmVhc29ucy5wdXNoKCdLZWVwIDEwMCUgRnJlZWRvbSBvZiBDaG9pY2UgKGF2b2lkIGxvY2tlZC9tYW5kYXRvcnkgcnVsZXMhKScpO1xuICB9XG4gIGlmIChsZXZlbC50YXJnZXROdXRyaXRpb24gIT09IHVuZGVmaW5lZCAmJiBudXRyaXRpb25SYXRlIDwgbGV2ZWwudGFyZ2V0TnV0cml0aW9uKSB7XG4gICAgbWlzc2luZ1JlYXNvbnMucHVzaChgUmVhY2ggJHtsZXZlbC50YXJnZXROdXRyaXRpb259JSBIZWFsdGh5IFJhdGUgKG5vdyAke251dHJpdGlvblJhdGV9JSlgKTtcbiAgfVxuICBpZiAobGV2ZWwudGFyZ2V0U2F2aW5ncyAhPT0gdW5kZWZpbmVkICYmIHNhdmluZ3NSYXRlIDwgbGV2ZWwudGFyZ2V0U2F2aW5ncykge1xuICAgIG1pc3NpbmdSZWFzb25zLnB1c2goYFJlYWNoICR7bGV2ZWwudGFyZ2V0U2F2aW5nc30lIFNhdmluZ3MgUmF0ZSAobm93ICR7c2F2aW5nc1JhdGV9JSlgKTtcbiAgfVxuICBpZiAobGV2ZWwudGFyZ2V0SGFwcGluZXNzICE9PSB1bmRlZmluZWQgJiYgY2xpZW50SGFwcGluZXNzIDwgbGV2ZWwudGFyZ2V0SGFwcGluZXNzKSB7XG4gICAgbWlzc2luZ1JlYXNvbnMucHVzaChgUmVhY2ggJHtsZXZlbC50YXJnZXRIYXBwaW5lc3N9JSBDbGllbnQgSGFwcGluZXNzIChub3cgJHtjbGllbnRIYXBwaW5lc3N9JSlgKTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgbnV0cml0aW9uUmF0ZSxcbiAgICBzYXZpbmdzUmF0ZSxcbiAgICBjbGllbnRIYXBwaW5lc3MsXG4gICAgZnJlZWRvbVNjb3JlLFxuICAgIG1lZXRzVGFyZ2V0czogbWlzc2luZ1JlYXNvbnMubGVuZ3RoID09PSAwLFxuICAgIG1pc3NpbmdSZWFzb25zLFxuICB9O1xufVxuIiwgImltcG9ydCB7IENPTkNFUFRTLCBMRVZFTFMgfSBmcm9tICcuLi9kYXRhL2xldmVscyc7XG5pbXBvcnQgdHlwZSB7IENvbmNlcHRFbnRyeSwgTGV2ZWxEZWYsIFNpbXVsYXRpb25NZXRyaWNzIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIE92ZXJsYXlDYWxsYmFja3Mge1xuICBvblN0YXJ0TmV3OiAoKSA9PiB2b2lkO1xuICBvbkNvbnRpbnVlOiAoKSA9PiB2b2lkO1xuICBvblNlbGVjdEZvcm1PcHRpb246IChxdWVzdGlvbklkOiBzdHJpbmcsIGNob2ljZUlkOiBzdHJpbmcpID0+IHZvaWQ7XG4gIG9uU3VibWl0TGV2ZWw6ICgpID0+IHZvaWQ7XG4gIG9uUmVzZXRMZXZlbDogKCkgPT4gdm9pZDtcbiAgb25OZXh0TGV2ZWw6ICgpID0+IHZvaWQ7XG4gIG9uU2VsZWN0TGV2ZWw6IChsZXZlbElkOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYm9vbGVhbjtcbiAgb25TZXRDb21ib1RhYjogKHRhYjogJ2NhZmV0ZXJpYScgfCAnZm9ybScpID0+IHZvaWQ7XG4gIG9uRGlzbWlzc01vZGFsOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgT3ZlcmxheVVJIHtcbiAgcHJpdmF0ZSByb290OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjYjogT3ZlcmxheUNhbGxiYWNrcztcblxuICBwcml2YXRlIGh1ZFRvcCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNlbnRlclN0YWdlITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkQm90dG9tITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxCYW5uZXIhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbEJhY2tkcm9wITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdG9hc3RFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRvYXN0VGltZXI/OiBudW1iZXI7XG5cbiAgcHJpdmF0ZSBhY3RpdmVNb2RhbDogJ25vbmUnIHwgJ2NvbmNlcHQnIHwgJ2NlbGVicmF0aW9uJyB8ICdnbG9zc2FyeScgfCAnbGV2ZWxzJyA9ICdub25lJztcblxuICBjb25zdHJ1Y3Rvcihyb290OiBIVE1MRWxlbWVudCwgY2I6IE92ZXJsYXlDYWxsYmFja3MpIHtcbiAgICB0aGlzLnJvb3QgPSByb290O1xuICAgIHRoaXMuY2IgPSBjYjtcbiAgICB0aGlzLmJ1aWxkU2hlbGwoKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTaGVsbCgpOiB2b2lkIHtcbiAgICB0aGlzLnJvb3QuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBpZD1cImh1ZC10b3BcIiBjbGFzcz1cImhpZGRlblwiPjwvZGl2PlxuICAgICAgPGRpdiBpZD1cImNlbnRlci1zdGFnZVwiPjwvZGl2PlxuICAgICAgPGRpdiBpZD1cImJvdHRvbS13cmFwXCI+XG4gICAgICAgIDxkaXYgaWQ9XCJ0dXRvcmlhbC1iYW5uZXJcIiBjbGFzcz1cImludGVyYWN0aXZlIGhpZGRlblwiPjwvZGl2PlxuICAgICAgICA8ZGl2IGlkPVwiaHVkLWJvdHRvbVwiIGNsYXNzPVwiaGlkZGVuXCI+PC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgaWQ9XCJ0aXRsZS1vdmVybGF5XCI+PC9kaXY+XG4gICAgICA8ZGl2IGlkPVwibW9kYWwtYmFja2Ryb3BcIiBjbGFzcz1cIm1vZGFsLWJhY2tkcm9wIGhpZGRlblwiPjwvZGl2PlxuICAgICAgPGRpdiBpZD1cInRvYXN0XCIgY2xhc3M9XCJoaWRkZW5cIj48L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy5odWRUb3AgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2h1ZC10b3AnKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0aGlzLmNlbnRlclN0YWdlID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNjZW50ZXItc3RhZ2UnKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0aGlzLmh1ZEJvdHRvbSA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjaHVkLWJvdHRvbScpIGFzIEhUTUxFbGVtZW50O1xuICAgIHRoaXMudHV0b3JpYWxCYW5uZXIgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI3R1dG9yaWFsLWJhbm5lcicpIGFzIEhUTUxFbGVtZW50O1xuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyN0aXRsZS1vdmVybGF5JykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNtb2RhbC1iYWNrZHJvcCcpIGFzIEhUTUxFbGVtZW50O1xuICAgIHRoaXMudG9hc3RFbCA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjdG9hc3QnKSBhcyBIVE1MRWxlbWVudDtcbiAgfVxuXG4gIHJlbmRlclRpdGxlKHVubG9ja2VkTGV2ZWw6IG51bWJlciwgYmFkZ2VDb3VudDogbnVtYmVyLCBpc011dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRCb3R0b20uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNlbnRlclN0YWdlLmlubmVySFRNTCA9ICcnO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgY29uc3QgaGFzUHJvZ3Jlc3MgPSB1bmxvY2tlZExldmVsID4gMSB8fCBiYWRnZUNvdW50ID4gMDtcblxuICAgIHRoaXMudGl0bGVPdmVybGF5LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1jYXJkXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1lbWJsZW1cIj5cdUQ4M0RcdURDQTEgQmVoYXZpb3JhbCBFY29ub21pY3MgJmFtcDsgU21hcnQgTnVkZ2VzPC9kaXY+XG4gICAgICAgIDxoMSBjbGFzcz1cInRpdGxlLWgxXCI+Q0hPSUNFIEFSQ0hJVEVDVDwvaDE+XG4gICAgICAgIDxwIGNsYXNzPVwidGl0bGUtc3ViXCI+XG4gICAgICAgICAgUmVkZXNpZ24gc2Nob29sIGNhZmV0ZXJpYXMgJmFtcDsgc2F2aW5ncyBmb3JtcyB3aXRoIGV0aGljYWwgbnVkZ2VzXHUyMDE0aGVscGluZyBwZW9wbGUgbWFrZSBoZWFsdGhpZXIsIHNtYXJ0ZXIgY2hvaWNlcyB3aXRob3V0IGJhbm5pbmcgZnJlZWRvbSFcbiAgICAgICAgPC9wPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtaGVyby1yb3dcIj5cbiAgICAgICAgICA8aW1nIGNsYXNzPVwidGl0bGUtYXZhdGFyXCIgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvY29hY2hfbWF5YS5wbmdcIiBhbHQ9XCJDb2FjaCBNYXlhXCIgLz5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtcGlsbGFyc1wiPlxuICAgICAgICAgICAgPGRpdj5cdUQ4M0NcdURGNEUgPHN0cm9uZz5FeWUtTGV2ZWwgUGxhY2VtZW50PC9zdHJvbmc+IFx1MjAxNCBQdXQgZnJlc2ggZm9vZHMgdXAgZnJvbnQ8L2Rpdj5cbiAgICAgICAgICAgIDxkaXY+XHUyNjExXHVGRTBGIDxzdHJvbmc+U21hcnQgRGVmYXVsdHM8L3N0cm9uZz4gXHUyMDE0IFN3YXAgT3B0LUluIHZzLiBPcHQtT3V0PC9kaXY+XG4gICAgICAgICAgICA8ZGl2Plx1RDgzRVx1REQxRCA8c3Ryb25nPkNvbXByb21pc2UgQnVuZGxlczwvc3Ryb25nPiBcdTIwMTQgV2luIG92ZXIgdG91Z2ggY2xpZW50czwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWFjdGlvbnNcIj5cbiAgICAgICAgICAke1xuICAgICAgICAgICAgaGFzUHJvZ3Jlc3NcbiAgICAgICAgICAgICAgPyBgPGJ1dHRvbiBpZD1cImJ0bi1jb250aW51ZVwiIGNsYXNzPVwiYnRuIGJ0bi1zdWNjZXNzXCI+XHUyNUI2IENvbnRpbnVlIChMZXZlbCAke3VubG9ja2VkTGV2ZWx9KTwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXN0YXJ0XCIgY2xhc3M9XCJidG4gYnRuLXNlY29uZGFyeVwiPlN0YXJ0IExldmVsIDE8L2J1dHRvbj5gXG4gICAgICAgICAgICAgIDogYDxidXR0b24gaWQ9XCJidG4tc3RhcnRcIiBjbGFzcz1cImJ0biBidG4tcHJpbWFyeVwiIHN0eWxlPVwiZm9udC1zaXplOjIwcHg7cGFkZGluZzoxMnB4IDI4cHg7XCI+XHUyNUI2IFN0YXJ0IEdhbWU8L2J1dHRvbj5gXG4gICAgICAgICAgfVxuICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tdGl0bGUtbXV0ZVwiIGNsYXNzPVwiYnRuIGJ0bi1zZWNvbmRhcnkgYnRuLXNtXCI+JHtpc011dGVkID8gJ1x1RDgzRFx1REQwNyBNdXRlZCcgOiAnXHVEODNEXHVERDBBIFNvdW5kIE9uJ308L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkucXVlcnlTZWxlY3RvcignI2J0bi1zdGFydCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25TdGFydE5ldygpO1xuICAgIH0pO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LnF1ZXJ5U2VsZWN0b3IoJyNidG4tY29udGludWUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uQ29udGludWUoKTtcbiAgICB9KTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5xdWVyeVNlbGVjdG9yKCcjYnRuLXRpdGxlLW11dGUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmNiLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgKGUuY3VycmVudFRhcmdldCBhcyBIVE1MRWxlbWVudCkudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdUQ4M0RcdUREMDcgTXV0ZWQnIDogJ1x1RDgzRFx1REQwQSBTb3VuZCBPbic7XG4gICAgfSk7XG4gIH1cblxuICBoaWRlVGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRCb3R0b20uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICByZW5kZXJIVUQoXG4gICAgbGV2ZWw6IExldmVsRGVmLFxuICAgIG1ldHJpY3M6IFNpbXVsYXRpb25NZXRyaWNzLFxuICAgIHNjb3JlOiBudW1iZXIsXG4gICAgaXNNdXRlZDogYm9vbGVhbixcbiAgICBjb21ib1RhYjogJ2NhZmV0ZXJpYScgfCAnZm9ybSdcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgbWV0ZXJzOiBzdHJpbmdbXSA9IFtdO1xuXG4gICAgaWYgKGxldmVsLnRhcmdldE51dHJpdGlvbiAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBjb25zdCBvayA9IG1ldHJpY3MubnV0cml0aW9uUmF0ZSA+PSBsZXZlbC50YXJnZXROdXRyaXRpb247XG4gICAgICBtZXRlcnMucHVzaCh0aGlzLm1ldGVySHRtbCgnSGVhbHRoeSBOdXRyaXRpb24nLCBtZXRyaWNzLm51dHJpdGlvblJhdGUsIGxldmVsLnRhcmdldE51dHJpdGlvbiwgb2sgPyAnIzJFQ0M3MScgOiAnI0Y1QTYyMycpKTtcbiAgICB9XG4gICAgaWYgKGxldmVsLnRhcmdldFNhdmluZ3MgIT09IHVuZGVmaW5lZCkge1xuICAgICAgY29uc3Qgb2sgPSBtZXRyaWNzLnNhdmluZ3NSYXRlID49IGxldmVsLnRhcmdldFNhdmluZ3M7XG4gICAgICBtZXRlcnMucHVzaCh0aGlzLm1ldGVySHRtbCgnU2F2aW5ncyBSYXRlJywgbWV0cmljcy5zYXZpbmdzUmF0ZSwgbGV2ZWwudGFyZ2V0U2F2aW5ncywgb2sgPyAnIzFFQTg5NicgOiAnI0Y1QTYyMycpKTtcbiAgICB9XG4gICAgaWYgKGxldmVsLnRhcmdldEhhcHBpbmVzcyAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBjb25zdCBvayA9IG1ldHJpY3MuY2xpZW50SGFwcGluZXNzID49IGxldmVsLnRhcmdldEhhcHBpbmVzcztcbiAgICAgIG1ldGVycy5wdXNoKHRoaXMubWV0ZXJIdG1sKCdDbGllbnQgSGFwcGluZXNzJywgbWV0cmljcy5jbGllbnRIYXBwaW5lc3MsIGxldmVsLnRhcmdldEhhcHBpbmVzcywgb2sgPyAnIzJFQ0M3MScgOiAnI0VFNkM0RCcpKTtcbiAgICB9XG5cbiAgICBjb25zdCBmcmVlZG9tT2sgPSBtZXRyaWNzLmZyZWVkb21TY29yZSA+PSAxMDA7XG5cbiAgICB0aGlzLmh1ZFRvcC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwiaHVkLXBpbGwgaW50ZXJhY3RpdmVcIj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJsZXZlbC1iYWRnZVwiPkxWTCAke2xldmVsLmlkfS8ke0xFVkVMUy5sZW5ndGh9PC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cImxldmVsLXRpdGxlXCI+JHtsZXZlbC50aXRsZX08L3NwYW4+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtZXRlcnMtZ3JvdXBcIj5cbiAgICAgICAgJHttZXRlcnMuam9pbignJyl9XG4gICAgICAgIDxkaXYgY2xhc3M9XCJmcmVlZG9tLWNoaXAgJHtmcmVlZG9tT2sgPyAnJyA6ICd3YXJuJ31cIiB0aXRsZT1cIkV0aGljYWwgbnVkZ2VzIG5ldmVyIGJhbiBvcHRpb25zIG9yIGhpZGUgb3B0LW91dCFcIj5cbiAgICAgICAgICAke2ZyZWVkb21PayA/ICdcdUQ4M0RcdURFRTFcdUZFMEYgRnJlZWRvbSAxMDAlJyA6IGBcdTI2QTBcdUZFMEYgRnJlZWRvbSAke21ldHJpY3MuZnJlZWRvbVNjb3JlfSVgfVxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImh1ZC1hY3Rpb25zIGludGVyYWN0aXZlXCI+XG4gICAgICAgIDxidXR0b24gaWQ9XCJidG4tZ3VpZGVcIiBjbGFzcz1cImJ0biBidG4tc2Vjb25kYXJ5IGJ0bi1zbVwiPlx1RDgzRFx1RENEOCBHdWlkZTwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLWxldmVsc1wiIGNsYXNzPVwiYnRuIGJ0bi1zZWNvbmRhcnkgYnRuLXNtXCI+XHVEODNEXHVEREZBXHVGRTBGIExldmVsczwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLW11dGVcIiBjbGFzcz1cImJ0biBidG4tc2Vjb25kYXJ5IGJ0bi1zbVwiIGFyaWEtbGFiZWw9XCJUb2dnbGUgQXVkaW9cIj4ke2lzTXV0ZWQgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnfTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMuaHVkVG9wLnF1ZXJ5U2VsZWN0b3IoJyNidG4tZ3VpZGUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLm9wZW5HbG9zc2FyeU1vZGFsKCkpO1xuICAgIHRoaXMuaHVkVG9wLnF1ZXJ5U2VsZWN0b3IoJyNidG4tbGV2ZWxzJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5vcGVuTGV2ZWxzTW9kYWwobGV2ZWwuaWQpKTtcbiAgICB0aGlzLmh1ZFRvcC5xdWVyeVNlbGVjdG9yKCcjYnRuLW11dGUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmNiLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgKGUuY3VycmVudFRhcmdldCBhcyBIVE1MRWxlbWVudCkudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gICAgfSk7XG5cbiAgICAvLyBCb3R0b20gYWN0aW9uIGJhclxuICAgIGNvbnN0IGdvYWxUZXh0ID0gbWV0cmljcy5tZWV0c1RhcmdldHNcbiAgICAgID8gJ1x1MjcyOCBBbGwgdGFyZ2V0cyBtZXQgd2l0aCAxMDAlIEZyZWVkb20gb2YgQ2hvaWNlISBSZWFkeSB0byBsYXVuY2ghJ1xuICAgICAgOiBgXHVEODNDXHVERkFGIEdvYWw6ICR7bGV2ZWwuZ29hbFN1bW1hcnl9YDtcblxuICAgIHRoaXMuaHVkQm90dG9tLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJnb2FsLXN1bW1hcnkgaW50ZXJhY3RpdmVcIj5cbiAgICAgICAgPHN0cm9uZz5TY29yZTogJHtzY29yZX08L3N0cm9uZz4gJm5ic3A7XHUyMDIyJm5ic3A7ICR7Z29hbFRleHR9XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJmb290ZXItYnRucyBpbnRlcmFjdGl2ZVwiPlxuICAgICAgICAke1xuICAgICAgICAgIGxldmVsLm1vZGUgPT09ICdjb21ibydcbiAgICAgICAgICAgID8gYDxidXR0b24gaWQ9XCJidG4tdGFiLWNhZmVcIiBjbGFzcz1cInRhYi1idG4gJHtjb21ib1RhYiA9PT0gJ2NhZmV0ZXJpYScgPyAnYWN0aXZlJyA6ICcnfVwiPlx1RDgzQ1x1REY3RFx1RkUwRiBDYWZldGVyaWE8L2J1dHRvbj5cbiAgICAgICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tdGFiLWZvcm1cIiBjbGFzcz1cInRhYi1idG4gJHtjb21ib1RhYiA9PT0gJ2Zvcm0nID8gJ2FjdGl2ZScgOiAnJ31cIj5cdUQ4M0RcdURDQ0IgU2F2aW5ncyBGb3JtPC9idXR0b24+YFxuICAgICAgICAgICAgOiAnJ1xuICAgICAgICB9XG4gICAgICAgIDxidXR0b24gaWQ9XCJidG4tcmVzZXRcIiBjbGFzcz1cImJ0biBidG4tc2Vjb25kYXJ5IGJ0bi1zbVwiPlx1MjFCQSBSZXNldDwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXN1Ym1pdFwiIGNsYXNzPVwiYnRuICR7bWV0cmljcy5tZWV0c1RhcmdldHMgPyAnYnRuLXN1Y2Nlc3MgcHVsc2UnIDogJ2J0bi1wcmltYXJ5J31cIj5cbiAgICAgICAgICAke21ldHJpY3MubWVldHNUYXJnZXRzID8gJ1x1RDgzRFx1REU4MCBMYXVuY2ggUmVkZXNpZ24hJyA6ICdcdTI3MTMgQ2hlY2sgRGVzaWduJ31cbiAgICAgICAgPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy5odWRCb3R0b20ucXVlcnlTZWxlY3RvcignI2J0bi1yZXNldCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25SZXNldExldmVsKCkpO1xuICAgIHRoaXMuaHVkQm90dG9tLnF1ZXJ5U2VsZWN0b3IoJyNidG4tc3VibWl0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblN1Ym1pdExldmVsKCkpO1xuICAgIHRoaXMuaHVkQm90dG9tLnF1ZXJ5U2VsZWN0b3IoJyNidG4tdGFiLWNhZmUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uU2V0Q29tYm9UYWIoJ2NhZmV0ZXJpYScpKTtcbiAgICB0aGlzLmh1ZEJvdHRvbS5xdWVyeVNlbGVjdG9yKCcjYnRuLXRhYi1mb3JtJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblNldENvbWJvVGFiKCdmb3JtJykpO1xuICB9XG5cbiAgcHJpdmF0ZSBtZXRlckh0bWwobGFiZWw6IHN0cmluZywgdmFsdWU6IG51bWJlciwgdGFyZ2V0OiBudW1iZXIsIGNvbG9yOiBzdHJpbmcpOiBzdHJpbmcge1xuICAgIHJldHVybiBgXG4gICAgICA8ZGl2IGNsYXNzPVwibWV0ZXItY2FyZFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWV0ZXItaGVhZGVyXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJtZXRlci1sYWJlbFwiPiR7bGFiZWx9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWV0ZXItdmFsXCI+JHt2YWx1ZX0lIDxzbWFsbCBzdHlsZT1cImZvbnQtZmFtaWx5OnZhcigtLWZvbnQtYm9keSk7Zm9udC1zaXplOjExcHg7Y29sb3I6IzUyNjM2RTtcIj4vICR7dGFyZ2V0fSU8L3NtYWxsPjwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtZXRlci10cmFja1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRlci1maWxsXCIgc3R5bGU9XCJ3aWR0aDoke3ZhbHVlfSU7YmFja2dyb3VuZDoke2NvbG9yfTtcIj48L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0ZXItdGFyZ2V0XCIgc3R5bGU9XCJsZWZ0OiR7dGFyZ2V0fSU7XCIgdGl0bGU9XCJUYXJnZXQ6ICR7dGFyZ2V0fSVcIj48L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcmVuZGVyVHV0b3JpYWxTdGVwKHN0ZXA6IG51bWJlciwgdmlzaWJsZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICghdmlzaWJsZSkge1xuICAgICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIGNvbnN0IG1lc3NhZ2VzOiBSZWNvcmQ8bnVtYmVyLCB7IHRhZzogc3RyaW5nOyB0ZXh0OiBzdHJpbmcgfT4gPSB7XG4gICAgICAxOiB7XG4gICAgICAgIHRhZzogJ1NURVAgMSBPRiAzOicsXG4gICAgICAgIHRleHQ6ICdUYXAgPHN0cm9uZz5GcmVzaCBGcnVpdDwvc3Ryb25nPiAoQmFjayBTaGVsZikgYW5kIHRhcCA8c3Ryb25nPkNvb2tpZXM8L3N0cm9uZz4gKEV5ZS1MZXZlbCBGcm9udCBSb3cpIHRvIHN3YXAgdGhlbSEgTm90aWNlIENvb2tpZXMgc3RheSBvbiB0aGUgbWVudS4nLFxuICAgICAgfSxcbiAgICAgIDI6IHtcbiAgICAgICAgdGFnOiAnU1RFUCAyIE9GIDM6JyxcbiAgICAgICAgdGV4dDogJ0F3ZXNvbWUgbnVkZ2UhIE5vdyBtb3ZlIDxzdHJvbmc+R2FyZGVuIFNhbGFkPC9zdHJvbmc+IGFuZCA8c3Ryb25nPkNvb2wgV2F0ZXI8L3N0cm9uZz4gaW50byB0aGUgZ29sZGVuIEV5ZS1MZXZlbCBGcm9udCBSb3cgdG8gcHVzaCBIZWFsdGh5IE51dHJpdGlvbiBwYXN0IDcyJSEnLFxuICAgICAgfSxcbiAgICAgIDM6IHtcbiAgICAgICAgdGFnOiAnU1RFUCAzIE9GIDM6JyxcbiAgICAgICAgdGV4dDogJ1lvdSByZWFjaGVkIHRoZSB0YXJnZXQgd2hpbGUga2VlcGluZyA8c3Ryb25nPjEwMCUgRnJlZWRvbSBvZiBDaG9pY2U8L3N0cm9uZz4hIFRhcCA8c3Ryb25nPlx1RDgzRFx1REU4MCBMYXVuY2ggUmVkZXNpZ24hPC9zdHJvbmc+IHRvIGNlbGVicmF0ZSEnLFxuICAgICAgfSxcbiAgICB9O1xuXG4gICAgY29uc3QgbXNnID0gbWVzc2FnZXNbc3RlcF0gPz8gbWVzc2FnZXNbMV07XG4gICAgdGhpcy50dXRvcmlhbEJhbm5lci5pbm5lckhUTUwgPSBgXG4gICAgICA8aW1nIGNsYXNzPVwiY29hY2gtbWluaVwiIHNyYz1cImFzc2V0cy9zcHJpdGVzL2NvYWNoX21heWEucG5nXCIgYWx0PVwiQ29hY2ggTWF5YVwiIC8+XG4gICAgICA8ZGl2IGNsYXNzPVwidHV0b3JpYWwtdGV4dFwiPlxuICAgICAgICA8c3BhbiBjbGFzcz1cInR1dG9yaWFsLXN0ZXAtdGFnXCI+JHttc2cudGFnfTwvc3Bhbj4ke21zZy50ZXh0fVxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHJlbmRlckZvcm1QYW5lbChcbiAgICBsZXZlbDogTGV2ZWxEZWYsXG4gICAgc2VsZWN0aW9uczogUmVjb3JkPHN0cmluZywgc3RyaW5nPixcbiAgICB2aXNpYmxlOiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIGlmICghdmlzaWJsZSB8fCAhbGV2ZWwucXVlc3Rpb25zKSB7XG4gICAgICB0aGlzLmNlbnRlclN0YWdlLmlubmVySFRNTCA9ICcnO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHNlY3Rpb25zSHRtbCA9IGxldmVsLnF1ZXN0aW9uc1xuICAgICAgLm1hcCgocSkgPT4ge1xuICAgICAgICBjb25zdCBjdXJyZW50ID0gc2VsZWN0aW9uc1txLmlkXSA/PyBxLmRlZmF1bHRDaG9pY2VJZDtcbiAgICAgICAgY29uc3QgY2hvaWNlc0h0bWwgPSBxLmNob2ljZXNcbiAgICAgICAgICAubWFwKChjKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBpc1NlbCA9IGN1cnJlbnQgPT09IGMuaWQ7XG4gICAgICAgICAgICBjb25zdCBpc1VuZXRoaWNhbCA9IEJvb2xlYW4oYy5mcmVlZG9tUGVuYWx0eSAmJiBjLmZyZWVkb21QZW5hbHR5ID4gMCk7XG4gICAgICAgICAgICByZXR1cm4gYFxuICAgICAgICAgICAgICA8YnV0dG9uXG4gICAgICAgICAgICAgICAgdHlwZT1cImJ1dHRvblwiXG4gICAgICAgICAgICAgICAgY2xhc3M9XCJvcHRpb24tY2FyZCAke2lzU2VsID8gJ3NlbGVjdGVkJyA6ICcnfSAke2lzVW5ldGhpY2FsID8gJ3VuZXRoaWNhbCcgOiAnJ31cIlxuICAgICAgICAgICAgICAgIGRhdGEtcWlkPVwiJHtxLmlkfVwiXG4gICAgICAgICAgICAgICAgZGF0YS1jaWQ9XCIke2MuaWR9XCJcbiAgICAgICAgICAgICAgPlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJvcHRpb24tdG9wXCI+XG4gICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm9wdGlvbi1jaGVja1wiPiR7aXNTZWwgPyAnXHUyNzEzJyA6ICcnfTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgIDxzcGFuPiR7Yy5sYWJlbH08L3NwYW4+XG4gICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm9wdGlvbi1kZXNjXCI+JHtjLmRlc2NyaXB0aW9ufTwvZGl2PlxuICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgIGA7XG4gICAgICAgICAgfSlcbiAgICAgICAgICAuam9pbignJyk7XG5cbiAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZm9ybS1zZWN0aW9uXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZm9ybS1zZWN0aW9uLXRpdGxlXCI+XG4gICAgICAgICAgICAgIDxzcGFuPiR7cS50aXRsZX08L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY29uY2VwdC10YWdcIj4ke3EuY29uY2VwdFRhZ308L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJvcHRpb24tZ3JpZFwiPiR7Y2hvaWNlc0h0bWx9PC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGA7XG4gICAgICB9KVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgdGhpcy5jZW50ZXJTdGFnZS5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGlkPVwiZm9ybS1wYW5lbFwiIGNsYXNzPVwiaW50ZXJhY3RpdmVcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImNsaXBib2FyZC1oZWFkZXJcIj5cbiAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgPGgyIGNsYXNzPVwiY2xpcGJvYXJkLXRpdGxlXCI+XHVEODNEXHVEQ0NCICR7bGV2ZWwuZm9ybVRpdGxlID8/ICdGb3JtIFJlZGVzaWduJ308L2gyPlxuICAgICAgICAgICAgPHAgY2xhc3M9XCJjbGlwYm9hcmQtc3ViXCI+JHtsZXZlbC5mb3JtU3VidGl0bGUgPz8gJyd9PC9wPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICR7bGV2ZWwudG91Z2hDbGllbnQgPyAnPHNwYW4gY2xhc3M9XCJsZXZlbC1iYWRnZVwiIHN0eWxlPVwiYmFja2dyb3VuZDp2YXIoLS1jb3JhbCk7XCI+XHVEODNEXHVERDI1IFRvdWdoIENsaWVudDwvc3Bhbj4nIDogJyd9XG4gICAgICAgIDwvZGl2PlxuICAgICAgICAke1xuICAgICAgICAgIGxldmVsLmNsaWVudFF1b3RlXG4gICAgICAgICAgICA/IGA8ZGl2IGNsYXNzPVwiY2xpZW50LXF1b3RlXCI+PHNwYW4+XHVEODNEXHVEQ0FDPC9zcGFuPjxzcGFuPiR7bGV2ZWwuY2xpZW50UXVvdGV9PC9zcGFuPjwvZGl2PmBcbiAgICAgICAgICAgIDogJydcbiAgICAgICAgfVxuICAgICAgICAke3NlY3Rpb25zSHRtbH1cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLmNlbnRlclN0YWdlLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCcub3B0aW9uLWNhcmQnKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgcWlkID0gYnRuLmRhdGFzZXQucWlkO1xuICAgICAgICBjb25zdCBjaWQgPSBidG4uZGF0YXNldC5jaWQ7XG4gICAgICAgIGlmIChxaWQgJiYgY2lkKSB7XG4gICAgICAgICAgdGhpcy5jYi5vblNlbGVjdEZvcm1PcHRpb24ocWlkLCBjaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHNob3dDb25jZXB0TW9kYWwoY29uY2VwdDogQ29uY2VwdEVudHJ5LCBsZXZlbFRpdGxlOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsID0gJ2NvbmNlcHQnO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhcmRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWhlYWRcIj5cbiAgICAgICAgICA8aW1nIGNsYXNzPVwibW9kYWwtcG9ydHJhaXRcIiBzcmM9XCJhc3NldHMvc3ByaXRlcy9jb2FjaF9tYXlhLnBuZ1wiIGFsdD1cIkNvYWNoIE1heWFcIiAvPlxuICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwta2lja2VyXCI+Q29hY2ggTWF5YSBcdTIwMjIgJHtjb25jZXB0LmtpY2tlcn08L2Rpdj5cbiAgICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHtjb25jZXB0LnRlcm19PC9oMj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1ib2R5XCI+JHtjb25jZXB0LmRlZmluaXRpb259PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJleGFtcGxlLWJveFwiPlx1RDgzQ1x1REYwRCAke2NvbmNlcHQucmVhbFdvcmxkRXhhbXBsZX08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tbW9kYWwtb2tcIiBjbGFzcz1cImJ0biBidG4tcHJpbWFyeVwiPkdvdCBJdCBcdTIwMTQgU3RhcnQgJHtsZXZlbFRpdGxlfSE8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5xdWVyeVNlbGVjdG9yKCcjYnRuLW1vZGFsLW9rJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB0aGlzLmNiLm9uRGlzbWlzc01vZGFsKCk7XG4gICAgfSk7XG4gIH1cblxuICBzaG93Q2VsZWJyYXRpb25Nb2RhbChsZXZlbDogTGV2ZWxEZWYsIG1ldHJpY3M6IFNpbXVsYXRpb25NZXRyaWNzLCBpc0ZpbmFsTGV2ZWw6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsID0gJ2NlbGVicmF0aW9uJztcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICBjb25zdCBzdGF0UGlsbHM6IHN0cmluZ1tdID0gW107XG4gICAgaWYgKGxldmVsLnRhcmdldE51dHJpdGlvbiAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBzdGF0UGlsbHMucHVzaChgPHNwYW4gY2xhc3M9XCJzdGF0LXBpbGxcIj5cdUQ4M0VcdURENTcgSGVhbHRoeSBSYXRlOiAke21ldHJpY3MubnV0cml0aW9uUmF0ZX0lPC9zcGFuPmApO1xuICAgIH1cbiAgICBpZiAobGV2ZWwudGFyZ2V0U2F2aW5ncyAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBzdGF0UGlsbHMucHVzaChgPHNwYW4gY2xhc3M9XCJzdGF0LXBpbGxcIj5cdUQ4M0RcdURDQjAgU2F2aW5ncyBSYXRlOiAke21ldHJpY3Muc2F2aW5nc1JhdGV9JTwvc3Bhbj5gKTtcbiAgICB9XG4gICAgaWYgKGxldmVsLnRhcmdldEhhcHBpbmVzcyAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBzdGF0UGlsbHMucHVzaChgPHNwYW4gY2xhc3M9XCJzdGF0LXBpbGxcIj5cdUQ4M0RcdURFMEEgQ2xpZW50IE1vb2Q6ICR7bWV0cmljcy5jbGllbnRIYXBwaW5lc3N9JTwvc3Bhbj5gKTtcbiAgICB9XG4gICAgc3RhdFBpbGxzLnB1c2goYDxzcGFuIGNsYXNzPVwic3RhdC1waWxsXCI+XHVEODNEXHVERUUxXHVGRTBGIEZyZWVkb206ICR7bWV0cmljcy5mcmVlZG9tU2NvcmV9JTwvc3Bhbj5gKTtcblxuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FyZFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZFwiPlxuICAgICAgICAgIDxpbWcgY2xhc3M9XCJtb2RhbC1wb3J0cmFpdFwiIHNyYz1cImFzc2V0cy9zcHJpdGVzL2NvYWNoX21heWEucG5nXCIgYWx0PVwiQ29hY2ggTWF5YVwiIC8+XG4gICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1raWNrZXJcIj4ke2lzRmluYWxMZXZlbCA/ICdBbGwgQ2hhbGxlbmdlcyBNYXN0ZXJlZCEnIDogJ01pbGVzdG9uZSBVbmxvY2tlZCEnfTwvZGl2PlxuICAgICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5cdUQ4M0NcdURGODkgUmVkZXNpZ24gTGF1bmNoZWQhPC9oMj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJiYWRnZS1zaG93Y2FzZVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJiYWRnZS1pY29uXCI+JHtsZXZlbC5iYWRnZS5pY29ufTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJiYWRnZS1uYW1lXCI+QmFkZ2UgRWFybmVkOiAke2xldmVsLmJhZGdlLm5hbWV9PC9kaXY+XG4gICAgICAgICAgPGRpdiBzdHlsZT1cImZvbnQtc2l6ZToxMy41cHg7Y29sb3I6IzUyNjM2RTttYXJnaW4tdG9wOjRweDtcIj4ke2xldmVsLmJhZGdlLmRlc2NyaXB0aW9ufTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN0YXRzLXJvd1wiPiR7c3RhdFBpbGxzLmpvaW4oJycpfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZXhhbXBsZS1ib3hcIj5cdUQ4M0RcdURDQTEgPHN0cm9uZz5UYWtlYXdheTo8L3N0cm9uZz4gJHtsZXZlbC50YWtlYXdheX08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tbmV4dC1sZXZlbFwiIGNsYXNzPVwiYnRuIGJ0bi1zdWNjZXNzXCI+XG4gICAgICAgICAgICAke2lzRmluYWxMZXZlbCA/ICdcdUQ4M0NcdURGQzYgUGxheSBBZ2FpbiBmcm9tIExldmVsIDEnIDogYE5leHQ6IExldmVsICR7bGV2ZWwuaWQgKyAxfSBcdTIxOTJgfVxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AucXVlcnlTZWxlY3RvcignI2J0bi1uZXh0LWxldmVsJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB0aGlzLmNiLm9uTmV4dExldmVsKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5HbG9zc2FyeU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlTW9kYWwgPSAnZ2xvc3NhcnknO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBjb25zdCBpdGVtcyA9IE9iamVjdC52YWx1ZXMoQ09OQ0VQVFMpXG4gICAgICAubWFwKFxuICAgICAgICAoYykgPT4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktaXRlbVwiPlxuICAgICAgICAgIDxoND4ke2MudGVybX08L2g0PlxuICAgICAgICAgIDxwPiR7Yy5kZWZpbml0aW9ufTwvcD5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgXG4gICAgICApXG4gICAgICAuam9pbignJyk7XG5cbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhcmRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWhlYWRcIj5cbiAgICAgICAgICA8aW1nIGNsYXNzPVwibW9kYWwtcG9ydHJhaXRcIiBzcmM9XCJhc3NldHMvc3ByaXRlcy9jb2FjaF9tYXlhLnBuZ1wiIGFsdD1cIkNvYWNoIE1heWFcIiAvPlxuICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwta2lja2VyXCI+UGxhaW4tTGFuZ3VhZ2UgRGljdGlvbmFyeTwvZGl2PlxuICAgICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5cdUQ4M0RcdURDRDggTnVkZ2UgRmllbGQgR3VpZGU8L2gyPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdj4ke2l0ZW1zfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCIgc3R5bGU9XCJtYXJnaW4tdG9wOjEycHg7XCI+XG4gICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1jbG9zZS1nbG9zc2FyeVwiIGNsYXNzPVwiYnRuIGJ0bi1wcmltYXJ5XCI+QmFjayB0byBEZXNpZ25pbmc8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5xdWVyeVNlbGVjdG9yKCcjYnRuLWNsb3NlLWdsb3NzYXJ5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB0aGlzLmNiLm9uRGlzbWlzc01vZGFsKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5MZXZlbHNNb2RhbChjdXJyZW50TGV2ZWxJZDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVNb2RhbCA9ICdsZXZlbHMnO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBjb25zdCBpdGVtcyA9IExFVkVMUy5tYXAoXG4gICAgICAobHZsKSA9PiBgXG4gICAgICA8YnV0dG9uXG4gICAgICAgIHR5cGU9XCJidXR0b25cIlxuICAgICAgICBjbGFzcz1cIm9wdGlvbi1jYXJkICR7bHZsLmlkID09PSBjdXJyZW50TGV2ZWxJZCA/ICdzZWxlY3RlZCcgOiAnJ31cIlxuICAgICAgICBkYXRhLWxldmVsPVwiJHtsdmwuaWR9XCJcbiAgICAgICAgc3R5bGU9XCJ3aWR0aDoxMDAlO21hcmdpbi1ib3R0b206OHB4O1wiXG4gICAgICA+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJvcHRpb24tdG9wXCI+XG4gICAgICAgICAgPHNwYW4+JHtsdmwuYmFkZ2UuaWNvbn08L3NwYW4+XG4gICAgICAgICAgPHNwYW4+TGV2ZWwgJHtsdmwuaWR9OiAke2x2bC50aXRsZX08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwib3B0aW9uLWRlc2NcIj4ke2x2bC5zdWJ0aXRsZX08L2Rpdj5cbiAgICAgIDwvYnV0dG9uPlxuICAgIGBcbiAgICApLmpvaW4oJycpO1xuXG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1oZWFkXCI+XG4gICAgICAgICAgPGltZyBjbGFzcz1cIm1vZGFsLXBvcnRyYWl0XCIgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvY29hY2hfbWF5YS5wbmdcIiBhbHQ9XCJDb2FjaCBNYXlhXCIgLz5cbiAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPkp1bXAgdG8gQW55IFNjZW5hcmlvPC9kaXY+XG4gICAgICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPlx1RDgzRFx1RERGQVx1RkUwRiBDaG9vc2UgYSBDaGFsbGVuZ2U8L2gyPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdj4ke2l0ZW1zfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCIgc3R5bGU9XCJtYXJnaW4tdG9wOjEwcHg7XCI+XG4gICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1jbG9zZS1sZXZlbHNcIiBjbGFzcz1cImJ0biBidG4tc2Vjb25kYXJ5XCI+Q2xvc2U8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCdbZGF0YS1sZXZlbF0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgaWQgPSBOdW1iZXIoYnRuLmRhdGFzZXQubGV2ZWwpO1xuICAgICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgICAgdGhpcy5jYi5vblNlbGVjdExldmVsKGlkKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5xdWVyeVNlbGVjdG9yKCcjYnRuLWNsb3NlLWxldmVscycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgdGhpcy5jYi5vbkRpc21pc3NNb2RhbCgpO1xuICAgIH0pO1xuICB9XG5cbiAgY2xvc2VNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsID0gJ25vbmUnO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuaW5uZXJIVE1MID0gJyc7XG4gIH1cblxuICBpc01vZGFsT3BlbigpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hY3RpdmVNb2RhbCAhPT0gJ25vbmUnO1xuICB9XG5cbiAgc2hvd1RvYXN0KG1lc3NhZ2U6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMudG9hc3RFbC50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy50b2FzdEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGlmICh0aGlzLnRvYXN0VGltZXIpIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVyKTtcbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnRvYXN0RWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSwgMjYwMCk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFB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
