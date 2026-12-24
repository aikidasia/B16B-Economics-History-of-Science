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

  // ../tmp/pf-build-phaser-shim-1j2pFJ/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-1j2pFJ/phaser-global-shim.cjs"(exports, module) {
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
  var MarketAudio = class {
    mgr;
    bgmLoaded = false;
    bgmStarted = false;
    lastTickTime = 0;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.65,
        muteStorageKey: "sd_plaza_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async initOnGesture() {
      try {
        await this.mgr.unlock();
        if (!this.bgmLoaded) {
          const res = await this.mgr.load({ bgm: "assets/audio/market_bgm.mp3" });
          this.bgmLoaded = res.loaded.includes("bgm");
        }
        if (this.bgmLoaded && !this.bgmStarted) {
          this.bgmStarted = true;
          this.mgr.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 600 });
        }
      } catch {
      }
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    toggleMute() {
      this.mgr.toggleMute();
      return this.mgr.isMuted();
    }
    synthTone(freqStart, freqEnd, duration, type = "sine", gainPeak = 0.18, delay = 0) {
      const ctx = this.mgr.context;
      const dest = this.mgr.sfxGain;
      if (!ctx || !dest || this.mgr.isMuted()) return;
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {
        });
      }
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
      }
      g.gain.setValueAtTime(1e-4, now);
      g.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
      g.gain.exponentialRampToValueAtTime(1e-4, now + duration);
      osc.connect(g);
      g.connect(dest);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }
    playUiClick() {
      this.synthTone(520, 680, 0.065, "triangle", 0.14);
    }
    playSliderTick(norm) {
      const now = performance.now();
      if (now - this.lastTickTime < 45) return;
      this.lastTickTime = now;
      const freq = 320 + Math.max(0, Math.min(1, norm)) * 420;
      this.synthTone(freq, freq * 1.06, 0.04, "sine", 0.09);
    }
    playCurveShift(up) {
      if (up) {
        this.synthTone(330, 560, 0.18, "triangle", 0.16);
        this.synthTone(495, 740, 0.16, "sine", 0.11, 0.06);
      } else {
        this.synthTone(520, 310, 0.18, "triangle", 0.16);
        this.synthTone(390, 240, 0.16, "sine", 0.11, 0.06);
      }
    }
    playWarningChime(type) {
      if (type === "shortage") {
        this.synthTone(587, 587, 0.12, "sawtooth", 0.08);
        this.synthTone(440, 440, 0.16, "sawtooth", 0.08, 0.13);
      } else {
        this.synthTone(494, 440, 0.13, "triangle", 0.12);
        this.synthTone(392, 349, 0.16, "triangle", 0.12, 0.12);
      }
    }
    playCashRegister() {
      this.synthTone(880, 880, 0.08, "triangle", 0.16, 0);
      this.synthTone(1318.5, 1318.5, 0.24, "sine", 0.18, 0.07);
      this.synthTone(1760, 1760, 0.22, "sine", 0.12, 0.11);
    }
    playClearanceBell() {
      this.synthTone(1046.5, 1046.5, 0.12, "sine", 0.15, 0);
      this.synthTone(1318.5, 1318.5, 0.12, "sine", 0.15, 0.1);
      this.synthTone(1568, 1568, 0.2, "sine", 0.14, 0.2);
    }
    playRotSplat() {
      this.synthTone(240, 95, 0.24, "sawtooth", 0.11, 0);
      this.synthTone(165, 72, 0.22, "triangle", 0.12, 0.06);
    }
    playTutorialChime() {
      this.synthTone(523.25, 523.25, 0.09, "sine", 0.12, 0);
      this.synthTone(659.25, 659.25, 0.14, "sine", 0.13, 0.08);
    }
  };

  // src/plazaScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var PlazaScene = class extends import_phaser.default.Scene {
    cobble;
    plazaCarpet;
    warningRing;
    weatherOverlay;
    fxGraphics;
    stall;
    planters = [];
    crates = [];
    shoppers = [];
    rainDrops = [];
    motes = [];
    metrics = null;
    elapsed = 0;
    centerX = 320;
    centerY = 260;
    resolutionMode = "none";
    resolutionTimer = 0;
    onReadyCb;
    constructor() {
      super({ key: "PlazaScene" });
    }
    setOnReady(cb) {
      this.onReadyCb = cb;
    }
    preload() {
      this.load.image("plaza_cobble", "assets/backgrounds/plaza_cobble.png");
      this.load.image("stall_strawberries", "assets/sprites/stall_strawberries.png");
      this.load.image("stall_cinema", "assets/sprites/stall_cinema.png");
      this.load.image("stall_pharmacy", "assets/sprites/stall_pharmacy.png");
      this.load.image("stall_housing", "assets/sprites/stall_housing.png");
      this.load.image("plaza_planter", "assets/sprites/plaza_planter.png");
      this.load.spritesheet("crates_sheet", "assets/sprites/crates_sheet_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("shopper_sheet", "assets/sprites/shopper_sheet_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
    }
    create() {
      this.planters = [];
      this.crates = [];
      this.shoppers = [];
      this.rainDrops = [];
      this.motes = [];
      this.elapsed = 0;
      this.resolutionMode = "none";
      this.resolutionTimer = 0;
      const w = Math.max(200, this.scale.width);
      const h = Math.max(200, this.scale.height);
      this.cobble = this.add.tileSprite(0, 0, w, h, "plaza_cobble").setOrigin(0, 0);
      this.cobble.setTileScale(0.32, 0.32);
      this.plazaCarpet = this.add.graphics().setDepth(2);
      this.warningRing = this.add.graphics().setDepth(3);
      for (let i = 0; i < 4; i++) {
        const p = this.add.image(0, 0, "plaza_planter").setDepth(4);
        this.planters.push(p);
      }
      this.stall = this.add.image(w / 2, h * 0.42, "stall_strawberries").setDepth(6);
      for (let i = 0; i < 14; i++) {
        const sprite = this.add.sprite(0, 0, "crates_sheet", 0).setDepth(5).setVisible(false);
        this.crates.push({ sprite, baseX: 0, baseY: 0, isSurplus: i >= 4 });
      }
      const umbrellaColors = [15680580, 3900150, 16096779, 1096065, 11032055];
      for (let i = 0; i < 14; i++) {
        const frame = i % 4;
        const startAngle = i / 14 * Math.PI * 1.4 + 0.15;
        const startR = Math.min(w, h) * (0.22 + i % 3 * 0.05);
        const sx = import_phaser.default.Math.Clamp(w * 0.5 + Math.cos(startAngle) * startR, 48, w - 48);
        const sy = import_phaser.default.Math.Clamp(h * 0.55 + Math.sin(startAngle) * startR * 0.55, h * 0.42, h - 82);
        const sprite = this.add.sprite(sx, sy, "shopper_sheet", frame).setDepth(8);
        const umbrella = this.add.circle(sx, sy - 6, 16, umbrellaColors[i % umbrellaColors.length], 0.92).setStrokeStyle(2, 2366486).setDepth(9).setVisible(false);
        const bubble = this.add.text(sx, sy - 22, "", {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "12px",
          color: "#241c16",
          backgroundColor: "#fffdf7",
          padding: { x: 5, y: 2 }
        }).setOrigin(0.5, 1).setDepth(12).setVisible(false);
        this.shoppers.push({
          sprite,
          umbrella,
          bubble,
          role: "browse",
          targetX: sx,
          targetY: sy,
          speed: 98 + i % 4 * 14,
          phase: i * 1.1,
          timer: 0.6 + i % 5 * 0.6,
          queueSlot: i
        });
      }
      for (let i = 0; i < 55; i++) {
        this.rainDrops.push({
          x: Math.random() * w,
          y: Math.random() * h,
          speed: 320 + Math.random() * 140,
          len: 12 + Math.random() * 10
        });
      }
      this.weatherOverlay = this.add.graphics().setDepth(14);
      this.fxGraphics = this.add.graphics().setDepth(15);
      this.layoutScene(w, h);
      const onResize = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
      if (this.metrics) {
        this.applyMetrics(this.metrics, false);
      }
      if (this.onReadyCb) {
        this.onReadyCb();
      }
    }
    layoutScene(width, height) {
      const w = Math.max(200, width);
      const h = Math.max(180, height);
      this.centerX = w * 0.5;
      this.centerY = h * 0.44;
      if (this.cobble) {
        this.cobble.setSize(w, h);
      }
      const minDim = Math.min(w, h);
      const stallScale = import_phaser.default.Math.Clamp(minDim / 920, 0.28, 0.48);
      this.stall.setPosition(this.centerX, this.centerY - minDim * 0.04).setScale(stallScale);
      this.plazaCarpet.clear();
      const matW = 240 * (stallScale / 0.4);
      const matH = 145 * (stallScale / 0.4);
      this.plazaCarpet.fillStyle(16115404, 0.55);
      this.plazaCarpet.fillRoundedRect(this.centerX - matW / 2, this.centerY - matH * 0.48, matW, matH, 18);
      this.plazaCarpet.lineStyle(3, 9136970, 0.55);
      this.plazaCarpet.strokeRoundedRect(this.centerX - matW / 2, this.centerY - matH * 0.48, matW, matH, 18);
      const pScale = import_phaser.default.Math.Clamp(minDim / 1500, 0.16, 0.26);
      const padX = Math.max(36, w * 0.12);
      const padYTop = Math.max(70, h * 0.22);
      const padYBot = Math.max(76, h * 0.22);
      const coords = [
        [padX, padYTop],
        [w - padX, padYTop],
        [padX, h - padYBot],
        [w - padX, h - padYBot]
      ];
      this.planters.forEach((p, idx) => {
        p.setPosition(coords[idx][0], coords[idx][1]).setScale(pScale);
      });
      const crateScale = import_phaser.default.Math.Clamp(minDim / 2700, 0.085, 0.14);
      const spreadX = Math.max(66, matW * 0.46);
      const crateOffsets = [
        [-spreadX * 0.85, 16],
        [spreadX * 0.85, 16],
        [-spreadX * 0.95, -24],
        [spreadX * 0.95, -24],
        // Surplus overflow crates spilling out around the plaza
        [-spreadX * 1.35, 30],
        [spreadX * 1.35, 30],
        [-spreadX * 1.38, -8],
        [spreadX * 1.38, -8],
        [-spreadX * 1.15, 58],
        [spreadX * 1.15, 58],
        [-spreadX * 0.68, 56],
        [spreadX * 0.68, 56],
        [-spreadX * 1.55, 62],
        [spreadX * 1.55, 62]
      ];
      this.crates.forEach((c, idx) => {
        const [ox, oy] = crateOffsets[idx];
        c.baseX = this.centerX + ox;
        c.baseY = this.centerY + oy;
        c.sprite.setPosition(c.baseX, c.baseY).setScale(crateScale);
      });
      const shopperScale = import_phaser.default.Math.Clamp(minDim / 2150, 0.14, 0.22);
      this.shoppers.forEach((s) => {
        s.sprite.setScale(shopperScale);
        s.umbrella.setRadius(Math.max(12, 22 * (shopperScale / 0.18)));
      });
    }
    applyMetrics(m, animateStall = true) {
      const prevGood = this.metrics?.good.id;
      this.metrics = m;
      if (!this.stall) return;
      if (prevGood !== m.good.id) {
        this.stall.setTexture(m.good.stallTexture);
        if (animateStall) {
          const baseScale = this.stall.scaleX;
          this.tweens.add({
            targets: this.stall,
            scaleX: baseScale * 1.1,
            scaleY: baseScale * 1.1,
            duration: 110,
            yoyo: true,
            ease: "Back.easeOut"
          });
        }
      }
      if (this.resolutionTimer <= 0) {
        this.resolutionMode = "none";
      }
      this.updateCrateVisibility();
    }
    triggerDayEndVisual(resolution) {
      if (!this.crates.length) return;
      if (resolution === "rot") {
        this.resolutionMode = "rot";
        this.resolutionTimer = 3.2;
        this.crates.forEach((c) => {
          if (c.sprite.visible && c.isSurplus) {
            c.sprite.setFrame(2);
            this.spawnMotes(c.baseX, c.baseY - 6, 6660877, 6);
          }
        });
      } else if (resolution === "clearance") {
        this.resolutionMode = "clearance";
        this.resolutionTimer = 3.2;
        this.crates.forEach((c) => {
          if (c.sprite.visible && c.isSurplus) {
            c.sprite.setFrame(1);
            this.spawnMotes(c.baseX, c.baseY - 6, 16096779, 6);
          }
        });
      } else if (resolution === "balanced") {
        this.resolutionMode = "none";
        this.spawnMotes(this.centerX, this.centerY - 12, 1096065, 14);
      }
    }
    spawnMotes(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        this.motes.push({
          x: x + (Math.random() - 0.5) * 26,
          y: y + (Math.random() - 0.5) * 14,
          vx: (Math.random() - 0.5) * 24,
          vy: -28 - Math.random() * 28,
          life: 0,
          maxLife: 1 + Math.random() * 0.7,
          color,
          size: 3 + Math.random() * 3
        });
      }
    }
    updateCrateVisibility() {
      if (!this.metrics) return;
      const m = this.metrics;
      let visibleCount = 4;
      if (m.imbalanceType === "shortage") {
        visibleCount = Math.max(1, Math.min(3, Math.round(m.qtySupplied / 18)));
      } else if (m.imbalanceType === "surplus") {
        const extra = Math.min(10, Math.max(3, Math.round(m.imbalanceAmount / 6)));
        visibleCount = 4 + extra;
      } else {
        visibleCount = Math.max(2, Math.min(5, Math.round(m.qtyTraded / 14)));
      }
      this.crates.forEach((c, idx) => {
        const show = idx < visibleCount;
        c.sprite.setVisible(show);
        if (show) {
          if (this.resolutionMode === "rot" && c.isSurplus) {
            c.sprite.setFrame(2);
          } else if (this.resolutionMode === "clearance" && c.isSurplus) {
            c.sprite.setFrame(1);
          } else {
            c.sprite.setFrame(0);
          }
        }
      });
    }
    stepSimulation(dtSec) {
      const dt = Math.min(0.05, Math.max(1e-3, dtSec));
      this.elapsed += dt;
      if (this.resolutionTimer > 0) {
        this.resolutionTimer -= dt;
        if (this.resolutionTimer <= 0) {
          this.resolutionMode = "none";
          this.updateCrateVisibility();
        }
      }
      const w = Math.max(200, this.scale.width);
      const h = Math.max(180, this.scale.height);
      const m = this.metrics;
      this.warningRing.clear();
      if (m && m.imbalanceType !== "balanced") {
        const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 6.5);
        const color = m.imbalanceType === "shortage" ? 15680580 : 15357964;
        const radius = Math.min(w, h) * (0.24 + pulse * 0.03);
        this.warningRing.lineStyle(5, color, 0.35 + pulse * 0.45);
        this.warningRing.strokeCircle(this.centerX, this.centerY, radius);
      }
      const isRain = m?.shock === "rainstorm";
      const isCraze = m?.shock === "craze";
      const activeShoppers = m?.imbalanceType === "shortage" ? 14 : m?.imbalanceType === "surplus" ? 5 : isCraze ? 12 : 8;
      const queueStartY = this.centerY + Math.min(w, h) * 0.16;
      const queueStep = Math.max(22, Math.min(34, h * 0.075));
      this.shoppers.forEach((s, idx) => {
        const active = idx < activeShoppers;
        s.sprite.setVisible(active);
        if (!active) {
          s.umbrella.setVisible(false);
          s.bubble.setVisible(false);
          return;
        }
        if (m?.imbalanceType === "shortage") {
          const row = Math.floor(idx / 5);
          const col = idx % 5;
          const dir = row % 2 === 0 ? 1 : -1;
          const offsetX = (col - 2) * queueStep * 0.95 * dir;
          s.targetX = import_phaser.default.Math.Clamp(this.centerX + offsetX, 34, w - 34);
          s.targetY = import_phaser.default.Math.Clamp(queueStartY + row * queueStep, queueStartY, h - 68);
          s.role = "queue";
        } else {
          s.timer -= dt;
          if (s.timer <= 0) {
            if (s.role === "browse") {
              s.role = "leave";
              s.targetX = idx % 2 === 0 ? -30 : w + 30;
              s.targetY = import_phaser.default.Math.Clamp(this.centerY + 40 + idx % 4 * 28, 70, h - 64);
              s.timer = 2.6 + idx % 3 * 0.6;
              if (m?.imbalanceType === "surplus") {
                s.bubble.setText("Too pricey!").setVisible(true);
              } else {
                s.bubble.setText("Great deal!").setVisible(true);
              }
            } else {
              s.role = "browse";
              const angle = idx / Math.max(1, activeShoppers) * Math.PI * 1.1 + 0.25;
              const dist2 = Math.min(w, h) * 0.2 + idx % 3 * 14;
              s.targetX = import_phaser.default.Math.Clamp(this.centerX + Math.cos(angle) * dist2, 40, w - 40);
              s.targetY = import_phaser.default.Math.Clamp(this.centerY + Math.sin(angle) * dist2 * 0.7 + 16, 75, h - 68);
              s.timer = 2.4 + idx % 4 * 0.7;
              s.bubble.setVisible(false);
            }
          }
        }
        const dx = s.targetX - s.sprite.x;
        const dy = s.targetY - s.sprite.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 3) {
          const step = Math.min(dist, s.speed * dt);
          s.sprite.x += dx / dist * step;
          s.sprite.y += dy / dist * step;
          s.sprite.rotation = Math.sin(this.elapsed * 9 + s.phase) * 0.1;
        } else {
          s.sprite.rotation = s.role === "queue" ? Math.sin(this.elapsed * 7 + s.phase) * 0.08 : 0;
        }
        if (s.sprite.x < -36 || s.sprite.x > w + 36) {
          s.sprite.x = s.sprite.x < 0 ? w + 24 : -24;
        }
        s.umbrella.setVisible(Boolean(isRain));
        if (isRain) {
          s.umbrella.setPosition(s.sprite.x, s.sprite.y - 6);
        }
        if (m?.imbalanceType === "shortage") {
          const showQ = idx % 4 === 0 && Math.sin(this.elapsed * 1.8 + idx) > 0.15;
          s.bubble.setVisible(showQ);
          if (showQ) {
            s.bubble.setText(idx === 0 ? "Sold out?!" : "Long line!");
          }
        }
        if (s.bubble.visible) {
          s.bubble.setPosition(s.sprite.x, s.sprite.y - 22);
        }
      });
      this.weatherOverlay.clear();
      this.fxGraphics.clear();
      if (isRain) {
        this.weatherOverlay.fillStyle(1981023, 0.22);
        this.weatherOverlay.fillRect(0, 0, w, h);
        this.fxGraphics.lineStyle(1.8, 13100799, 0.72);
        for (const drop of this.rainDrops) {
          drop.x -= drop.speed * 0.24 * dt;
          drop.y += drop.speed * dt;
          if (drop.y > h) {
            drop.y = -15;
            drop.x = Math.random() * (w + 80);
          }
          if (drop.x < -20) drop.x = w + 20;
          this.fxGraphics.lineBetween(drop.x, drop.y, drop.x - drop.len * 0.24, drop.y + drop.len);
        }
      } else if (m?.shock === "harvest") {
        this.weatherOverlay.fillStyle(16498468, 0.12);
        this.weatherOverlay.fillRect(0, 0, w, h);
        if (Math.random() < dt * 5) {
          this.spawnMotes(Math.random() * w, h * 0.75, 16096779, 1);
        }
      } else if (isCraze) {
        if (Math.random() < dt * 8) {
          this.spawnMotes(
            this.centerX + (Math.random() - 0.5) * 140,
            this.centerY + (Math.random() - 0.5) * 80,
            Math.random() > 0.5 ? 16007006 : 16096779,
            1
          );
        }
      }
      for (let i = this.motes.length - 1; i >= 0; i--) {
        const pt = this.motes[i];
        pt.life += dt;
        if (pt.life >= pt.maxLife) {
          this.motes.splice(i, 1);
          continue;
        }
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        const alpha = 1 - pt.life / pt.maxLife;
        this.fxGraphics.fillStyle(pt.color, alpha * 0.85);
        this.fxGraphics.fillCircle(pt.x, pt.y, pt.size * (0.7 + alpha * 0.4));
      }
    }
    update(_time, delta) {
      this.stepSimulation(delta / 1e3);
    }
  };

  // src/econ.ts
  var GOODS = {
    strawberries: {
      id: "strawberries",
      name: "Gourmet Strawberries",
      shortName: "Strawberries",
      icon: "\u{1F353}",
      elasticity: "elastic",
      elasticityLabel: "Elastic Good",
      stallTexture: "stall_strawberries",
      unitLabel: "baskets",
      perishable: "rot",
      // Flat demand (elastic: small price rise -> big drop in buying!)
      aS: 2,
      bS: 0.12,
      aD: 12,
      bD: 0.08,
      maxPrice: 18,
      maxQty: 100,
      priceStep: 0.5,
      pricePrefix: "$",
      realWorldNote: "Gourmet fruit is elastic: shoppers have lots of substitutes (like apples or peaches), so raising prices sharply reduces sales, and unsold baskets spoil fast!",
      shocks: {
        normal: { supplyShift: 0, demandShift: 0, note: "Clear sunny morning at the farmers market." },
        rainstorm: {
          supplyShift: -20,
          demandShift: -8,
          note: "Rainstorm delays berry trucks (Supply shifts left) and keeps casual browsers home."
        },
        craze: {
          supplyShift: 0,
          demandShift: 26,
          note: "Viral strawberry shortcake recipe! Demand surges right."
        },
        harvest: {
          supplyShift: 28,
          demandShift: 0,
          note: "Bumper harvest floods the plaza with extra baskets (Supply shifts right)."
        }
      }
    },
    cinema: {
      id: "cinema",
      name: "Cinema Tickets",
      shortName: "Cinema",
      icon: "\u{1F3AC}",
      elasticity: "elastic",
      elasticityLabel: "Elastic Good",
      stallTexture: "stall_cinema",
      unitLabel: "tickets",
      perishable: "clearance",
      // Elastic leisure good
      aS: 3,
      bS: 0.14,
      aD: 15.5,
      bD: 0.11,
      maxPrice: 22,
      maxQty: 100,
      priceStep: 0.5,
      pricePrefix: "$",
      realWorldNote: "Movie tickets are elastic: families can easily stream at home instead if ticket prices jump, so theaters often run matinee clearance discounts to fill empty seats.",
      shocks: {
        normal: { supplyShift: 0, demandShift: 0, note: "Regular neighborhood showtimes." },
        rainstorm: {
          supplyShift: 0,
          demandShift: 24,
          note: "Sudden rainstorm drives families indoors to the cinema (Demand shifts right)!"
        },
        craze: {
          supplyShift: 0,
          demandShift: 30,
          note: "Blockbuster opening weekend sparks a huge ticket craze (Demand shifts right)!"
        },
        harvest: {
          supplyShift: 26,
          demandShift: 0,
          note: "New extra screening rooms open up (Supply shifts right)."
        }
      }
    },
    insulin: {
      id: "insulin",
      name: "Insulin Vials",
      shortName: "Insulin",
      icon: "\u{1F48A}",
      elasticity: "inelastic",
      elasticityLabel: "Inelastic Essential",
      stallTexture: "stall_pharmacy",
      unitLabel: "vials",
      perishable: "clearance",
      // Very steep demand curve! Buyers need it regardless of price.
      aS: 10,
      bS: 0.45,
      aD: 92,
      bD: 1.25,
      maxPrice: 100,
      maxQty: 100,
      priceStep: 2,
      pricePrefix: "$",
      realWorldNote: "Life-saving medicine is highly inelastic: patients must buy it even at steep prices. A poorly designed price cap without extra supply can trigger dangerous pharmacy shortages.",
      shocks: {
        normal: { supplyShift: 0, demandShift: 0, note: "Steady clinic supply and patient refills." },
        rainstorm: {
          supplyShift: -16,
          demandShift: 0,
          note: "Storm slows refrigerated delivery vans (Supply shifts left) while patients still need refills."
        },
        craze: {
          supplyShift: 0,
          demandShift: 14,
          note: "More new neighborhood residents register at the pharmacy (Demand shifts right)."
        },
        harvest: {
          supplyShift: 22,
          demandShift: 0,
          note: "New local lab expands production capacity (Supply shifts right), lowering prices!"
        }
      }
    },
    housing: {
      id: "housing",
      name: "Cozy Apartments",
      shortName: "Housing",
      icon: "\u{1F3E0}",
      elasticity: "inelastic",
      elasticityLabel: "Inelastic Essential",
      stallTexture: "stall_housing",
      unitLabel: "units",
      perishable: "clearance",
      // Steep supply (hard to build apartments fast) + steep demand (everyone needs shelter)
      aS: 300,
      bS: 16,
      aD: 2200,
      bD: 22,
      maxPrice: 2400,
      maxQty: 100,
      priceStep: 50,
      pricePrefix: "$",
      realWorldNote: "Neighborhood housing is inelastic in the short run: buildings take years to construct, and families need shelter. Rent ceilings below equilibrium create long waiting lists.",
      shocks: {
        normal: { supplyShift: 0, demandShift: 0, note: "Balanced neighborhood rental market." },
        rainstorm: {
          supplyShift: -12,
          demandShift: 0,
          note: "Storm roof damage takes several apartments off the market for repairs (Supply shifts left)."
        },
        craze: {
          supplyShift: 0,
          demandShift: 18,
          note: "New transit station makes the plaza trendy! More renters apply (Demand shifts right)."
        },
        harvest: {
          supplyShift: 20,
          demandShift: 0,
          note: "New townhouses finish construction (Supply shifts right), easing rents!"
        }
      }
    }
  };
  var GOOD_ORDER = ["strawberries", "cinema", "insulin", "housing"];
  var SHOCK_LABELS = {
    normal: { icon: "\u2600\uFE0F", name: "Sunny Normal" },
    rainstorm: { icon: "\u{1F327}\uFE0F", name: "Rainstorm" },
    craze: { icon: "\u{1F525}", name: "Trendy Craze" },
    harvest: { icon: "\u{1F33E}", name: "Bumper Supply" }
  };
  function formatPrice(price, good) {
    if (good.priceStep >= 1) {
      return `${good.pricePrefix}${Math.round(price).toLocaleString("en-US")}`;
    }
    return `${good.pricePrefix}${price.toFixed(2)}`;
  }
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  function computeMarketMetrics(goodId, shock, policy, controlledPrice) {
    const good = GOODS[goodId];
    const effect = good.shocks[shock];
    const baseEqQty = clamp((good.aD - good.aS) / (good.bS + good.bD), 5, good.maxQty - 5);
    const baseEqPrice = clamp(good.aS + good.bS * baseEqQty, good.priceStep, good.maxPrice - good.priceStep);
    const aS = good.aS - good.bS * effect.supplyShift;
    const aD = good.aD + good.bD * effect.demandShift;
    const eqQty = clamp((aD - aS) / (good.bS + good.bD), 6, good.maxQty - 4);
    const eqPrice = clamp(aS + good.bS * eqQty, good.priceStep, good.maxPrice - good.priceStep);
    let activePrice = eqPrice;
    let isBinding = false;
    if (policy === "ceiling") {
      if (controlledPrice < eqPrice - good.priceStep * 0.25) {
        activePrice = clamp(controlledPrice, good.priceStep, good.maxPrice);
        isBinding = true;
      } else {
        activePrice = eqPrice;
        isBinding = false;
      }
    } else if (policy === "floor") {
      if (controlledPrice > eqPrice + good.priceStep * 0.25) {
        activePrice = clamp(controlledPrice, good.priceStep, good.maxPrice);
        isBinding = true;
      } else {
        activePrice = eqPrice;
        isBinding = false;
      }
    }
    const qtySupplied = clamp((activePrice - aS) / good.bS, 0, good.maxQty);
    const qtyDemanded = clamp((aD - activePrice) / good.bD, 0, good.maxQty);
    const qtyTraded = Math.min(qtySupplied, qtyDemanded);
    const rawDiff = qtyDemanded - qtySupplied;
    let imbalanceType = "balanced";
    let imbalanceAmount = 0;
    if (isBinding && rawDiff > 1.2) {
      imbalanceType = "shortage";
      imbalanceAmount = Math.round(rawDiff);
    } else if (isBinding && rawDiff < -1.2) {
      imbalanceType = "surplus";
      imbalanceAmount = Math.round(Math.abs(rawDiff));
    }
    let dwlTriangle = null;
    let dwlDollars = 0;
    if (isBinding && qtyTraded < eqQty - 0.5) {
      const pHigh = clamp(aD - good.bD * qtyTraded, 0, good.maxPrice);
      const pLow = clamp(aS + good.bS * qtyTraded, 0, good.maxPrice);
      dwlTriangle = {
        q1: qtyTraded,
        pHigh,
        pLow,
        qEq: eqQty,
        pEq: eqPrice
      };
      dwlDollars = Math.max(0, 0.5 * (pHigh - pLow) * (eqQty - qtyTraded));
    }
    const pDemandAt0 = Math.min(good.maxPrice, aD);
    const pSupplyAt0 = Math.max(0, aS);
    const maxTotalSurplus = Math.max(1, 0.5 * (pDemandAt0 - pSupplyAt0) * eqQty);
    const efficiencyPct = Math.round(clamp((1 - dwlDollars / maxTotalSurplus) * 100, 15, 100));
    let consumerSatisfactionPct = 96;
    if (imbalanceType === "shortage") {
      const unfilledRatio = imbalanceAmount / Math.max(1, qtyDemanded);
      consumerSatisfactionPct = Math.round(clamp(94 - unfilledRatio * 75, 22, 95));
    } else if (imbalanceType === "surplus") {
      const priceOver = (activePrice - eqPrice) / Math.max(1, eqPrice);
      consumerSatisfactionPct = Math.round(clamp(92 - priceOver * 55, 30, 94));
    } else if (shock === "rainstorm" && goodId === "strawberries") {
      consumerSatisfactionPct = 86;
    } else if (shock === "harvest") {
      consumerSatisfactionPct = 99;
    }
    return {
      good,
      shock,
      policy,
      aS,
      bS: good.bS,
      aD,
      bD: good.bD,
      baseEqPrice,
      baseEqQty,
      eqPrice,
      eqQty,
      activePrice,
      isBinding,
      qtySupplied,
      qtyDemanded,
      qtyTraded,
      imbalanceType,
      imbalanceAmount,
      dwlTriangle,
      dwlDollars,
      efficiencyPct,
      consumerSatisfactionPct
    };
  }
  function buildDayReport(day, m) {
    const policyLabel = m.policy === "free" ? "Free Market" : m.policy === "ceiling" ? `Price Ceiling (${formatPrice(m.activePrice, m.good)})` : `Price Floor (${formatPrice(m.activePrice, m.good)})`;
    const shockLabel = SHOCK_LABELS[m.shock].name;
    if (m.imbalanceType === "shortage") {
      const scoreDelta2 = Math.max(25, Math.round(m.efficiencyPct * 0.7));
      return {
        day,
        goodName: m.good.name,
        policyLabel,
        shockLabel,
        qtyTraded: Math.round(m.qtyTraded),
        imbalanceType: "shortage",
        imbalanceAmount: m.imbalanceAmount,
        resolutionType: "shortage",
        clearanceDiscountPct: 0,
        satisfactionPct: m.consumerSatisfactionPct,
        efficiencyPct: m.efficiencyPct,
        dwlDollars: Math.round(m.dwlDollars),
        scoreDelta: scoreDelta2,
        headline: `Long Lines & Empty Shelves!`,
        subtext: `Your price ceiling kept ${m.good.shortName} cheap, so ${m.imbalanceAmount} eager buyers waited in line and went home empty-handed.`,
        takeaway: `A binding price ceiling below Equilibrium (P*) creates a shortage and Deadweight Loss ($${Math.round(m.dwlDollars).toLocaleString()} in missed trades). ${m.good.realWorldNote}`
      };
    }
    if (m.imbalanceType === "surplus") {
      const isRot = m.good.perishable === "rot";
      const discountPct = isRot ? 0 : Math.min(60, Math.max(20, Math.round((m.activePrice - m.eqPrice) / m.activePrice * 100)));
      const scoreDelta2 = Math.max(30, Math.round(m.efficiencyPct * 0.75));
      return {
        day,
        goodName: m.good.name,
        policyLabel,
        shockLabel,
        qtyTraded: Math.round(m.qtyTraded),
        imbalanceType: "surplus",
        imbalanceAmount: m.imbalanceAmount,
        resolutionType: isRot ? "rot" : "clearance",
        clearanceDiscountPct: discountPct,
        satisfactionPct: m.consumerSatisfactionPct,
        efficiencyPct: m.efficiencyPct,
        dwlDollars: Math.round(m.dwlDollars),
        scoreDelta: scoreDelta2,
        headline: isRot ? `Surplus Crates Spoiled!` : `Clearance Sale Triggered!`,
        subtext: isRot ? `At ${formatPrice(m.activePrice, m.good)}, ${m.imbalanceAmount} leftover ${m.good.unitLabel} went unsold and began to rot at closing time.` : `At ${formatPrice(m.activePrice, m.good)}, ${m.imbalanceAmount} ${m.good.unitLabel} stayed unsold until sellers slashed prices by ${discountPct}% for clearance!`,
        takeaway: `A binding price floor above Equilibrium (P*) creates a surplus and Deadweight Loss ($${Math.round(m.dwlDollars).toLocaleString()}). ${m.good.realWorldNote}`
      };
    }
    const scoreDelta = 100 + (m.shock !== "normal" ? 20 : 0);
    return {
      day,
      goodName: m.good.name,
      policyLabel,
      shockLabel,
      qtyTraded: Math.round(m.qtyTraded),
      imbalanceType: "balanced",
      imbalanceAmount: 0,
      resolutionType: "balanced",
      clearanceDiscountPct: 0,
      satisfactionPct: m.consumerSatisfactionPct,
      efficiencyPct: 100,
      dwlDollars: 0,
      scoreDelta,
      headline: `Market Cleared at Equilibrium!`,
      subtext: `All ${Math.round(m.qtyTraded)} ${m.good.unitLabel} sold smoothly at ${formatPrice(m.activePrice, m.good)} with zero waste and no frustrated lines.`,
      takeaway: `At Equilibrium (E), Quantity Supplied equals Quantity Demanded \u2014 maximizing market efficiency (100%) with zero Deadweight Loss. ${m.good.realWorldNote}`
    };
  }

  // src/education.ts
  var TUTORIAL_STEPS = [
    {
      id: "plaza",
      targetSelector: "#plaza-stage",
      title: "Welcome to Supply & Demand Plaza!",
      body: "Watch the live neighborhood market here! Shoppers walk up to buy goods. When prices are too low, lines stretch out the door; when prices are too high, unsold crates pile up."
    },
    {
      id: "supply",
      targetSelector: "#svg-supply-curve",
      title: "The Supply Curve (Green)",
      body: "This upward green line shows Sellers. Higher prices give farmers and shops a reason to bring MORE goods to the plaza."
    },
    {
      id: "demand",
      targetSelector: "#svg-demand-curve",
      title: "The Demand Curve (Blue)",
      body: "This downward blue line shows Buyers. Lower prices encourage more neighbors to buy. Notice how steep it gets for essentials like Insulin!"
    },
    {
      id: "equilibrium",
      targetSelector: "#svg-eq-dot",
      title: "The Equilibrium Dot (Gold E)",
      body: "Where Supply meets Demand is the sweet spot! Every buyer willing to pay the market price gets what they want, and zero crates are wasted."
    },
    {
      id: "policy",
      targetSelector: "#policy-panel",
      title: "Try a Price Ceiling or Floor!",
      body: "As market regulator, switch from Free Market to Price Ceiling (a max price) or Price Floor (a min price), then drag the slider\u2014or drag the line right on the graph!"
    },
    {
      id: "shocks",
      targetSelector: "#shocks-and-day",
      title: "Weather Shocks & Market Day",
      body: 'Trigger a Rainstorm, Trendy Craze, or Bumper Supply to shift the curves, then press "Run Market Day" to see whether leftover crates rot or go on clearance!'
    }
  ];
  var CONCEPT_CARDS = {
    elasticity: {
      id: "elasticity",
      badge: "ELASTICITY",
      title: "Elastic vs. Inelastic Essentials",
      body: "Elastic goods (Strawberries, Cinema Tickets) have flatter curves\u2014buyers easily switch to something else if prices rise. Inelastic essentials (Insulin, Housing) have steep curves because families still need them even when prices climb!"
    },
    ceiling_shortage: {
      id: "ceiling_shortage",
      badge: "PRICE CEILING",
      title: "Why Did Lines Form? (Shortage)",
      body: "A Price Ceiling caps prices below Equilibrium. More shoppers want the bargain, but sellers bring fewer crates\u2014creating a Shortage and lines out the door!"
    },
    floor_surplus: {
      id: "floor_surplus",
      badge: "PRICE FLOOR",
      title: "Why Are Crates Piling Up? (Surplus)",
      body: "A Price Floor forces prices above Equilibrium. Sellers bring lots of goods, but fewer shoppers want to pay that much\u2014leaving a Surplus of unsold crates!"
    },
    dwl: {
      id: "dwl",
      badge: "EFFICIENCY",
      title: "What Is the Purple DWL Triangle?",
      body: "Deadweight Loss (DWL) measures helpful trades that never happened because a price cap or floor got in the way. The bigger the purple triangle, the lower the Market Efficiency!"
    },
    shock: {
      id: "shock",
      badge: "MARKET SHOCK",
      title: "Shifting the Whole Curve!",
      body: "Weather and trends shift the entire Supply or Demand curve left or right (shown against the faded dashed original line), moving Equilibrium to a brand-new price!"
    },
    nonbinding: {
      id: "nonbinding",
      badge: "NON-BINDING",
      title: "Non-Binding Price Control",
      body: "Right now your cap or floor does not block Equilibrium, so the market still trades smoothly at P*! Move the slider across P* to see a binding control in action."
    }
  };
  var GLOSSARY_ITEMS = [
    {
      term: "Equilibrium (E, P*, Q*)",
      def: "The balance price (P*) where the number of items sellers bring (Supply) exactly matches the number buyers want (Demand)."
    },
    {
      term: "Elastic Good (Flatter Demand)",
      def: "A treat or flexible item (like Gourmet Strawberries or Cinema Tickets) where a small price change causes a big swing in how many people buy."
    },
    {
      term: "Inelastic Essential (Steeper Demand)",
      def: "A vital necessity (like Insulin or Housing) that people still have to buy even when prices rise."
    },
    {
      term: "Price Ceiling & Shortage",
      def: "A legal maximum price. When set below Equilibrium, buyers want more than sellers offer, causing a Shortage (long queues)."
    },
    {
      term: "Price Floor & Surplus",
      def: "A legal minimum price. When set above Equilibrium, sellers bring more than buyers want, causing a Surplus (unsold crates that rot or need clearance discounts)."
    },
    {
      term: "Deadweight Loss (DWL)",
      def: "The purple triangle of lost value from mutually beneficial trades that could not happen because of a price restriction."
    }
  ];

  // src/graphView.ts
  var SVG_NS = "http://www.w3.org/2000/svg";
  var MARGIN = { left: 56, right: 24, top: 20, bottom: 38 };
  var PLOT_W = 460 - MARGIN.left - MARGIN.right;
  var PLOT_H = 285 - MARGIN.top - MARGIN.bottom;
  function el(tag, attrs = {}, text) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, String(v));
    }
    if (text !== void 0) node.textContent = text;
    return node;
  }
  var GraphView = class {
    svg;
    onDragPrice;
    currentMetrics = null;
    dragging = false;
    constructor(svg, onDragPrice) {
      this.svg = svg;
      this.onDragPrice = onDragPrice;
      this.bindPointerDrag();
    }
    qToX(q, maxQty) {
      return MARGIN.left + Math.max(0, Math.min(maxQty, q)) / maxQty * PLOT_W;
    }
    pToY(p, maxPrice) {
      return MARGIN.top + (1 - Math.max(0, Math.min(maxPrice, p)) / maxPrice) * PLOT_H;
    }
    yToP(clientY) {
      if (!this.currentMetrics) return null;
      const rect = this.svg.getBoundingClientRect();
      if (rect.height <= 0) return null;
      const svgY = (clientY - rect.top) / rect.height * 285;
      const norm = 1 - (svgY - MARGIN.top) / PLOT_H;
      const { maxPrice, priceStep } = this.currentMetrics.good;
      const raw = Math.max(priceStep, Math.min(maxPrice - priceStep, norm * maxPrice));
      return Math.round(raw / priceStep) * priceStep;
    }
    bindPointerDrag() {
      const startDrag = (e) => {
        if (!this.currentMetrics || this.currentMetrics.policy === "free") return;
        const target = e.target;
        if (!target || !target.closest("#svg-price-line-group")) return;
        this.dragging = true;
        this.svg.setPointerCapture(e.pointerId);
        const p = this.yToP(e.clientY);
        if (p !== null) this.onDragPrice(p);
      };
      const moveDrag = (e) => {
        if (!this.dragging) return;
        const p = this.yToP(e.clientY);
        if (p !== null) this.onDragPrice(p);
      };
      const endDrag = (e) => {
        if (!this.dragging) return;
        this.dragging = false;
        try {
          this.svg.releasePointerCapture(e.pointerId);
        } catch {
        }
      };
      this.svg.addEventListener("pointerdown", startDrag);
      this.svg.addEventListener("pointermove", moveDrag);
      this.svg.addEventListener("pointerup", endDrag);
      this.svg.addEventListener("pointercancel", endDrag);
    }
    /** Clip a linear curve P = intercept + slope * Q to the plot box [0..maxQty] x [0..maxPrice] */
    clipLine(intercept, slope, maxQty, maxPrice) {
      const pts = [];
      const addIfValid = (q, p) => {
        if (q >= -0.01 && q <= maxQty + 0.01 && p >= -0.01 && p <= maxPrice + 0.01) {
          const cq = Math.max(0, Math.min(maxQty, q));
          const cp = Math.max(0, Math.min(maxPrice, p));
          if (!pts.some((pt) => Math.abs(pt.q - cq) < 0.2 && Math.abs(pt.p - cp) < 0.2)) {
            pts.push({ q: cq, p: cp });
          }
        }
      };
      addIfValid(0, intercept);
      addIfValid(maxQty, intercept + slope * maxQty);
      if (Math.abs(slope) > 1e-6) {
        addIfValid((0 - intercept) / slope, 0);
        addIfValid((maxPrice - intercept) / slope, maxPrice);
      }
      if (pts.length < 2) return null;
      pts.sort((a, b) => a.q - b.q);
      return { q0: pts[0].q, p0: pts[0].p, q1: pts[pts.length - 1].q, p1: pts[pts.length - 1].p };
    }
    render(m) {
      this.currentMetrics = m;
      const { good } = m;
      const maxP = good.maxPrice;
      const maxQ = good.maxQty;
      this.svg.innerHTML = "";
      this.svg.appendChild(
        el("rect", {
          x: MARGIN.left,
          y: MARGIN.top,
          width: PLOT_W,
          height: PLOT_H,
          rx: 6,
          fill: "#fdfaf3",
          stroke: "#e5dac7",
          "stroke-width": 1.5
        })
      );
      const ySteps = 4;
      for (let i = 0; i <= ySteps; i++) {
        const pVal = maxP / ySteps * i;
        const y = this.pToY(pVal, maxP);
        if (i > 0 && i < ySteps) {
          this.svg.appendChild(
            el("line", {
              x1: MARGIN.left,
              y1: y,
              x2: MARGIN.left + PLOT_W,
              y2: y,
              stroke: "#ede5d8",
              "stroke-width": 1
            })
          );
        }
        this.svg.appendChild(
          el(
            "text",
            {
              x: MARGIN.left - 8,
              y: y + 4,
              "text-anchor": "end",
              fill: "#6b5c4f",
              "font-size": 10.5,
              "font-family": "SpaceMono, monospace"
            },
            formatPrice(pVal, good)
          )
        );
      }
      const xSteps = 4;
      for (let i = 0; i <= xSteps; i++) {
        const qVal = Math.round(maxQ / xSteps * i);
        const x = this.qToX(qVal, maxQ);
        if (i > 0 && i < xSteps) {
          this.svg.appendChild(
            el("line", {
              x1: x,
              y1: MARGIN.top,
              x2: x,
              y2: MARGIN.top + PLOT_H,
              stroke: "#ede5d8",
              "stroke-width": 1
            })
          );
        }
        this.svg.appendChild(
          el(
            "text",
            {
              x,
              y: MARGIN.top + PLOT_H + 15,
              "text-anchor": "middle",
              fill: "#6b5c4f",
              "font-size": 10.5,
              "font-family": "SpaceMono, monospace"
            },
            String(qVal)
          )
        );
      }
      this.svg.appendChild(
        el("line", {
          x1: MARGIN.left,
          y1: MARGIN.top,
          x2: MARGIN.left,
          y2: MARGIN.top + PLOT_H,
          stroke: "#3d2c1e",
          "stroke-width": 2.2
        })
      );
      this.svg.appendChild(
        el("line", {
          x1: MARGIN.left,
          y1: MARGIN.top + PLOT_H,
          x2: MARGIN.left + PLOT_W,
          y2: MARGIN.top + PLOT_H,
          stroke: "#3d2c1e",
          "stroke-width": 2.2
        })
      );
      this.svg.appendChild(
        el(
          "text",
          {
            x: 14,
            y: MARGIN.top + PLOT_H / 2,
            transform: `rotate(-90 14 ${MARGIN.top + PLOT_H / 2})`,
            "text-anchor": "middle",
            fill: "#241c16",
            "font-size": 11.5,
            "font-weight": 700
          },
          "Price ($)"
        )
      );
      this.svg.appendChild(
        el(
          "text",
          {
            x: MARGIN.left + PLOT_W / 2,
            y: 280,
            "text-anchor": "middle",
            fill: "#241c16",
            "font-size": 11.5,
            "font-weight": 700
          },
          `Quantity (${good.unitLabel})`
        )
      );
      if (m.dwlTriangle) {
        const { q1, pHigh, pLow, qEq, pEq } = m.dwlTriangle;
        const x1 = this.qToX(q1, maxQ);
        const yHigh = this.pToY(pHigh, maxP);
        const yLow = this.pToY(pLow, maxP);
        const xEq2 = this.qToX(qEq, maxQ);
        const yEq2 = this.pToY(pEq, maxP);
        const poly = el("polygon", {
          id: "svg-dwl-triangle",
          points: `${x1},${yHigh} ${x1},${yLow} ${xEq2},${yEq2}`,
          fill: "rgba(139, 92, 246, 0.34)",
          stroke: "#7c3aed",
          "stroke-width": 2,
          "stroke-dasharray": "4 2"
        });
        this.svg.appendChild(poly);
        const cx = (x1 + x1 + xEq2) / 3;
        const cy = (yHigh + yLow + yEq2) / 3;
        this.svg.appendChild(
          el(
            "text",
            {
              x: cx,
              y: cy + 4,
              "text-anchor": "middle",
              fill: "#5b21b6",
              "font-size": 11,
              "font-weight": 700,
              "font-family": "SpaceMono, monospace"
            },
            "DWL"
          )
        );
      }
      if (m.imbalanceType !== "balanced") {
        const xS = this.qToX(m.qtySupplied, maxQ);
        const xD = this.qToX(m.qtyDemanded, maxQ);
        const yP = this.pToY(m.activePrice, maxP);
        const leftX = Math.min(xS, xD);
        const gapW = Math.max(4, Math.abs(xD - xS));
        const isShortage = m.imbalanceType === "shortage";
        const color = isShortage ? "#ef4444" : "#ea580c";
        this.svg.appendChild(
          el("rect", {
            id: "svg-gap-zone",
            class: "gap-pulse",
            x: leftX,
            y: yP - 10,
            width: gapW,
            height: 20,
            rx: 5,
            fill: color
          })
        );
        const midX = leftX + gapW / 2;
        const labelY = isShortage ? Math.min(MARGIN.top + PLOT_H - 8, yP + 26) : Math.max(MARGIN.top + 16, yP - 18);
        const pillText = isShortage ? `SHORTAGE: -${m.imbalanceAmount}` : `SURPLUS: +${m.imbalanceAmount}`;
        const pillW = Math.max(106, pillText.length * 7.2);
        this.svg.appendChild(
          el("rect", {
            x: Math.max(MARGIN.left + 2, Math.min(MARGIN.left + PLOT_W - pillW - 2, midX - pillW / 2)),
            y: labelY - 12,
            width: pillW,
            height: 18,
            rx: 9,
            fill: color
          })
        );
        this.svg.appendChild(
          el(
            "text",
            {
              x: Math.max(MARGIN.left + pillW / 2 + 2, Math.min(MARGIN.left + PLOT_W - pillW / 2 - 2, midX)),
              y: labelY + 1,
              "text-anchor": "middle",
              fill: "#ffffff",
              "font-size": 10.5,
              "font-weight": 700,
              "font-family": "SpaceMono, monospace"
            },
            pillText
          )
        );
      }
      if (m.shock !== "normal") {
        const baseS = this.clipLine(good.aS, good.bS, maxQ, maxP);
        if (baseS) {
          this.svg.appendChild(
            el("line", {
              x1: this.qToX(baseS.q0, maxQ),
              y1: this.pToY(baseS.p0, maxP),
              x2: this.qToX(baseS.q1, maxQ),
              y2: this.pToY(baseS.p1, maxP),
              stroke: "#10b981",
              "stroke-width": 2,
              "stroke-dasharray": "5 5",
              opacity: 0.35
            })
          );
        }
        const baseD = this.clipLine(good.aD, -good.bD, maxQ, maxP);
        if (baseD) {
          this.svg.appendChild(
            el("line", {
              x1: this.qToX(baseD.q0, maxQ),
              y1: this.pToY(baseD.p0, maxP),
              x2: this.qToX(baseD.q1, maxQ),
              y2: this.pToY(baseD.p1, maxP),
              stroke: "#2563eb",
              "stroke-width": 2,
              "stroke-dasharray": "5 5",
              opacity: 0.35
            })
          );
        }
      }
      const sLine = this.clipLine(m.aS, m.bS, maxQ, maxP);
      if (sLine) {
        const x1 = this.qToX(sLine.q0, maxQ);
        const y1 = this.pToY(sLine.p0, maxP);
        const x2 = this.qToX(sLine.q1, maxQ);
        const y2 = this.pToY(sLine.p1, maxP);
        this.svg.appendChild(
          el("line", {
            id: "svg-supply-curve",
            class: m.imbalanceType === "surplus" ? "curve-pulse" : "",
            x1,
            y1,
            x2,
            y2,
            stroke: m.imbalanceType === "surplus" ? "#ea580c" : "#10b981",
            "stroke-width": 4,
            "stroke-linecap": "round"
          })
        );
        const bx = Math.min(MARGIN.left + PLOT_W - 14, x2 - 4);
        const by = Math.max(MARGIN.top + 12, y2 + 12);
        this.svg.appendChild(el("circle", { cx: bx, cy: by, r: 10, fill: "#10b981", stroke: "#ffffff", "stroke-width": 2 }));
        this.svg.appendChild(
          el("text", { x: bx, y: by + 4, "text-anchor": "middle", fill: "#fff", "font-size": 11, "font-weight": 700 }, "S")
        );
      }
      const dLine = this.clipLine(m.aD, -m.bD, maxQ, maxP);
      if (dLine) {
        const x1 = this.qToX(dLine.q0, maxQ);
        const y1 = this.pToY(dLine.p0, maxP);
        const x2 = this.qToX(dLine.q1, maxQ);
        const y2 = this.pToY(dLine.p1, maxP);
        this.svg.appendChild(
          el("line", {
            id: "svg-demand-curve",
            class: m.imbalanceType === "shortage" ? "curve-pulse" : "",
            x1,
            y1,
            x2,
            y2,
            stroke: m.imbalanceType === "shortage" ? "#ef4444" : "#2563eb",
            "stroke-width": 4,
            "stroke-linecap": "round"
          })
        );
        const bx = Math.min(MARGIN.left + PLOT_W - 14, x2 - 6);
        const by = Math.min(MARGIN.top + PLOT_H - 12, y2 - 10);
        this.svg.appendChild(el("circle", { cx: bx, cy: by, r: 10, fill: "#2563eb", stroke: "#ffffff", "stroke-width": 2 }));
        this.svg.appendChild(
          el("text", { x: bx, y: by + 4, "text-anchor": "middle", fill: "#fff", "font-size": 11, "font-weight": 700 }, "D")
        );
      }
      const xEq = this.qToX(m.eqQty, maxQ);
      const yEq = this.pToY(m.eqPrice, maxP);
      this.svg.appendChild(
        el("line", {
          x1: MARGIN.left,
          y1: yEq,
          x2: xEq,
          y2: yEq,
          stroke: "#d97706",
          "stroke-width": 1.5,
          "stroke-dasharray": "4 3",
          opacity: 0.75
        })
      );
      this.svg.appendChild(
        el("line", {
          x1: xEq,
          y1: yEq,
          x2: xEq,
          y2: MARGIN.top + PLOT_H,
          stroke: "#d97706",
          "stroke-width": 1.5,
          "stroke-dasharray": "4 3",
          opacity: 0.75
        })
      );
      this.svg.appendChild(
        el("circle", {
          id: "svg-eq-dot",
          cx: xEq,
          cy: yEq,
          r: 7.5,
          fill: "#f59e0b",
          stroke: "#241c16",
          "stroke-width": 2.2
        })
      );
      this.svg.appendChild(
        el(
          "text",
          {
            x: xEq + 11,
            y: yEq - 8,
            fill: "#92400e",
            "font-size": 11,
            "font-weight": 700,
            "font-family": "SpaceMono, monospace"
          },
          `E (${Math.round(m.eqQty)}, ${formatPrice(m.eqPrice, good)})`
        )
      );
      if (m.policy !== "free") {
        const displayP = m.isBinding ? m.activePrice : Number(document.getElementById("price-slider")?.value ?? m.activePrice);
        const yLine = this.pToY(displayP, maxP);
        const isCeiling = m.policy === "ceiling";
        const lineColor = m.isBinding ? isCeiling ? "#dc2626" : "#ea580c" : "#64748b";
        const g = el("g", {
          id: "svg-price-line-group",
          style: "cursor: ns-resize;"
        });
        g.appendChild(
          el("rect", {
            x: MARGIN.left,
            y: yLine - 14,
            width: PLOT_W,
            height: 28,
            fill: "transparent"
          })
        );
        g.appendChild(
          el("line", {
            x1: MARGIN.left,
            y1: yLine,
            x2: MARGIN.left + PLOT_W,
            y2: yLine,
            stroke: lineColor,
            "stroke-width": 3,
            "stroke-dasharray": "7 4"
          })
        );
        const tagLabel = `${isCeiling ? "CAP" : "FLOOR"} ${formatPrice(displayP, good)}`;
        const tagW = Math.max(82, tagLabel.length * 6.8);
        g.appendChild(
          el("rect", {
            x: MARGIN.left + PLOT_W - tagW - 4,
            y: yLine - 11,
            width: tagW,
            height: 22,
            rx: 11,
            fill: lineColor,
            stroke: "#ffffff",
            "stroke-width": 1.5
          })
        );
        g.appendChild(
          el(
            "text",
            {
              x: MARGIN.left + PLOT_W - tagW / 2 - 4,
              y: yLine + 4,
              "text-anchor": "middle",
              fill: "#ffffff",
              "font-size": 10,
              "font-weight": 700,
              "font-family": "SpaceMono, monospace"
            },
            tagLabel
          )
        );
        if (m.isBinding) {
          const xS = this.qToX(m.qtySupplied, maxQ);
          const xD = this.qToX(m.qtyDemanded, maxQ);
          g.appendChild(el("circle", { cx: xS, cy: yLine, r: 5, fill: "#10b981", stroke: "#fff", "stroke-width": 1.8 }));
          g.appendChild(el("circle", { cx: xD, cy: yLine, r: 5, fill: "#2563eb", stroke: "#fff", "stroke-width": 1.8 }));
        }
        this.svg.appendChild(g);
      }
    }
  };

  // src/uiController.ts
  var UIController = class {
    audio;
    plaza;
    graph;
    screen = "title";
    score = 0;
    day = 1;
    goodId = "strawberries";
    policy = "free";
    controlledPrice = 8;
    shock = "normal";
    metrics;
    tutorialActive = false;
    tutorialStep = 0;
    seenConcepts = /* @__PURE__ */ new Set();
    prevImbalance = "balanced";
    hasShownTutorialOnce = false;
    // DOM refs
    elTitleOverlay;
    elStartBtn;
    elGoodsBar;
    elAlertBanner;
    elAlertText;
    elKpiEq;
    elKpiEff;
    elKpiDwl;
    elDragHint;
    elPolicyBtns;
    elPriceSlider;
    elPriceTitle;
    elPriceReadout;
    elPriceNote;
    elShockBtns;
    elRunDayBtn;
    elDayNum;
    elScoreNum;
    elWeatherIcon;
    elWeatherLabel;
    elPlazaStallName;
    elPlazaElasticity;
    elPlazaTraded;
    elPlazaImbalance;
    elMuteBtn;
    elConceptToast;
    elConceptBadge;
    elConceptTitle;
    elConceptBody;
    elTutOverlay;
    elTutSpot;
    elTutBanner;
    elTutPill;
    elTutTitle;
    elTutBody;
    elTutPrev;
    elTutNext;
    elReportModal;
    elGlossaryModal;
    constructor(audio, plaza) {
      this.audio = audio;
      this.plaza = plaza;
      const svgEl = document.getElementById("econ-graph");
      this.graph = new GraphView(svgEl, (newPrice) => {
        if (this.policy === "free") return;
        this.controlledPrice = newPrice;
        const g = GOODS[this.goodId];
        this.audio.playSliderTick((newPrice - g.priceStep) / g.maxPrice);
        this.refresh();
      });
      this.elTitleOverlay = document.getElementById("title-overlay");
      this.elStartBtn = document.getElementById("btn-start-game");
      this.elGoodsBar = document.getElementById("goods-selector");
      this.elAlertBanner = document.getElementById("alert-banner");
      this.elAlertText = document.getElementById("alert-text");
      this.elKpiEq = document.getElementById("kpi-eq-price");
      this.elKpiEff = document.getElementById("kpi-efficiency");
      this.elKpiDwl = document.getElementById("kpi-dwl");
      this.elDragHint = document.getElementById("graph-drag-hint");
      this.elPolicyBtns = document.querySelectorAll("#policy-modes .seg-btn");
      this.elPriceSlider = document.getElementById("price-slider");
      this.elPriceTitle = document.getElementById("price-slider-title");
      this.elPriceReadout = document.getElementById("price-readout");
      this.elPriceNote = document.getElementById("price-binding-note");
      this.elShockBtns = document.querySelectorAll("#shock-buttons .shock-btn");
      this.elRunDayBtn = document.getElementById("btn-run-day");
      this.elDayNum = document.getElementById("day-number");
      this.elScoreNum = document.getElementById("score-number");
      this.elWeatherIcon = document.getElementById("weather-icon");
      this.elWeatherLabel = document.getElementById("weather-label");
      this.elPlazaStallName = document.getElementById("plaza-stall-name");
      this.elPlazaElasticity = document.getElementById("plaza-elasticity-badge");
      this.elPlazaTraded = document.getElementById("plaza-traded-count");
      this.elPlazaImbalance = document.getElementById("plaza-imbalance-chip");
      this.elMuteBtn = document.getElementById("btn-mute");
      this.elConceptToast = document.getElementById("concept-toast");
      this.elConceptBadge = document.getElementById("concept-badge");
      this.elConceptTitle = document.getElementById("concept-title");
      this.elConceptBody = document.getElementById("concept-body");
      this.elTutOverlay = document.getElementById("tutorial-overlay");
      this.elTutSpot = document.getElementById("tutorial-spotlight");
      this.elTutBanner = document.getElementById("tutorial-banner");
      this.elTutPill = document.getElementById("tut-step-pill");
      this.elTutTitle = document.getElementById("tut-title");
      this.elTutBody = document.getElementById("tut-body");
      this.elTutPrev = document.getElementById("btn-tut-prev");
      this.elTutNext = document.getElementById("btn-tut-next");
      this.elReportModal = document.getElementById("day-report-modal");
      this.elGlossaryModal = document.getElementById("glossary-modal");
      this.metrics = computeMarketMetrics(this.goodId, this.shock, this.policy, this.controlledPrice);
      this.buildGoodsTabs();
      this.buildGlossary();
      this.bindEvents();
      this.updateMuteIcon();
      this.refresh(false);
    }
    enableStartButton() {
      this.elStartBtn.disabled = false;
      this.elStartBtn.textContent = "Open the Market Plaza!";
    }
    buildGoodsTabs() {
      this.elGoodsBar.innerHTML = "";
      for (const id of GOOD_ORDER) {
        const g = GOODS[id];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `good-tab ${id === this.goodId ? "active" : ""}`;
        btn.dataset.good = id;
        btn.innerHTML = `
        <span class="good-tab-top"><span>${g.icon}</span><span>${g.shortName}</span></span>
        <span class="good-tab-sub ${g.elasticity}">${g.elasticity}</span>
      `;
        btn.addEventListener("click", () => {
          this.audio.initOnGesture();
          this.audio.playUiClick();
          this.selectGood(id);
        });
        this.elGoodsBar.appendChild(btn);
      }
    }
    buildGlossary() {
      const list = document.getElementById("glossary-list");
      list.innerHTML = "";
      for (const item of GLOSSARY_ITEMS) {
        const div = document.createElement("div");
        div.className = "glossary-item";
        div.innerHTML = `<h4>${item.term}</h4><p>${item.def}</p>`;
        list.appendChild(div);
      }
    }
    bindEvents() {
      const handleStart = () => {
        if (this.elStartBtn.disabled || this.screen !== "title") return;
        this.audio.initOnGesture();
        this.audio.playCashRegister();
        this.screen = "playing";
        document.body.classList.remove("screen-title");
        this.elTitleOverlay.classList.add("hidden");
        this.refresh(true);
        if (!this.hasShownTutorialOnce) {
          this.hasShownTutorialOnce = true;
          this.startTutorial();
        }
      };
      this.elStartBtn.addEventListener("click", handleStart);
      this.elTitleOverlay.addEventListener("click", (e) => {
        if (e.target === this.elTitleOverlay) handleStart();
      });
      this.elPolicyBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.initOnGesture();
          this.audio.playUiClick();
          const mode = btn.dataset.mode;
          this.setPolicy(mode);
        });
      });
      this.elPriceSlider.addEventListener("input", () => {
        this.audio.initOnGesture();
        const val = Number(this.elPriceSlider.value);
        this.controlledPrice = val;
        const g = GOODS[this.goodId];
        this.audio.playSliderTick((val - g.priceStep) / g.maxPrice);
        this.refresh(true);
      });
      this.elShockBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.initOnGesture();
          const shock = btn.dataset.shock;
          this.setShock(shock);
        });
      });
      this.elRunDayBtn.addEventListener("click", () => {
        this.audio.initOnGesture();
        this.runDay();
      });
      document.getElementById("btn-next-day").addEventListener("click", () => {
        this.audio.playUiClick();
        this.elReportModal.classList.add("hidden");
        this.screen = "playing";
        this.day += 1;
        const cycle = ["normal", "rainstorm", "craze", "harvest"];
        const nextShock = cycle[(this.day - 1) % cycle.length];
        this.shock = nextShock;
        this.refresh(true);
      });
      this.elMuteBtn.addEventListener("click", () => {
        this.audio.initOnGesture();
        this.audio.toggleMute();
        this.updateMuteIcon();
      });
      document.getElementById("btn-tutorial").addEventListener("click", () => {
        this.audio.initOnGesture();
        this.audio.playTutorialChime();
        this.startTutorial();
      });
      document.getElementById("btn-glossary").addEventListener("click", () => {
        this.audio.initOnGesture();
        this.audio.playUiClick();
        this.elGlossaryModal.classList.remove("hidden");
      });
      document.getElementById("btn-close-glossary").addEventListener("click", () => {
        this.audio.playUiClick();
        this.elGlossaryModal.classList.add("hidden");
      });
      this.elGlossaryModal.addEventListener("click", (e) => {
        if (e.target === this.elGlossaryModal) this.elGlossaryModal.classList.add("hidden");
      });
      document.getElementById("btn-close-concept").addEventListener("click", () => {
        this.audio.playUiClick();
        this.elConceptToast.classList.add("hidden");
      });
      document.getElementById("btn-tut-skip").addEventListener("click", () => {
        this.audio.playUiClick();
        this.dismissTutorial();
      });
      this.elTutPrev.addEventListener("click", () => {
        this.audio.playUiClick();
        if (this.tutorialStep > 0) {
          this.tutorialStep -= 1;
          this.renderTutorialStep();
        }
      });
      this.elTutNext.addEventListener("click", () => {
        this.audio.playTutorialChime();
        if (this.tutorialStep < TUTORIAL_STEPS.length - 1) {
          this.tutorialStep += 1;
          this.renderTutorialStep();
        } else {
          this.dismissTutorial();
        }
      });
      window.addEventListener("resize", () => {
        if (this.tutorialActive) this.renderTutorialStep();
      });
    }
    updateMuteIcon() {
      this.elMuteBtn.textContent = this.audio.isMuted() ? "\u{1F507}" : "\u{1F50A}";
    }
    selectGood(id) {
      const prevElasticity = GOODS[this.goodId].elasticity;
      this.goodId = id;
      const g = GOODS[id];
      const baseMetrics = computeMarketMetrics(id, this.shock, "free", 0);
      if (this.policy === "ceiling") {
        this.controlledPrice = Math.max(
          g.priceStep,
          Math.round(baseMetrics.eqPrice * 0.72 / g.priceStep) * g.priceStep
        );
      } else if (this.policy === "floor") {
        this.controlledPrice = Math.min(
          g.maxPrice - g.priceStep,
          Math.round(baseMetrics.eqPrice * 1.28 / g.priceStep) * g.priceStep
        );
      } else {
        this.controlledPrice = baseMetrics.eqPrice;
      }
      this.refresh(true);
      if (prevElasticity !== g.elasticity && this.screen === "playing" && !this.tutorialActive) {
        this.maybeShowConcept("elasticity");
      }
    }
    setPolicy(mode, explicitPrice) {
      this.policy = mode;
      const g = GOODS[this.goodId];
      const eqP = computeMarketMetrics(this.goodId, this.shock, "free", 0).eqPrice;
      if (explicitPrice !== void 0) {
        this.controlledPrice = explicitPrice;
      } else if (mode === "ceiling") {
        this.controlledPrice = Math.max(
          g.priceStep,
          Math.round(eqP * 0.7 / g.priceStep) * g.priceStep
        );
      } else if (mode === "floor") {
        this.controlledPrice = Math.min(
          g.maxPrice - g.priceStep,
          Math.round(eqP * 1.3 / g.priceStep) * g.priceStep
        );
      } else {
        this.controlledPrice = eqP;
      }
      this.refresh(true);
    }
    setShock(shock) {
      const prevShock = this.shock;
      this.shock = shock;
      this.audio.playCurveShift(shock === "craze" || shock === "harvest");
      this.refresh(true);
      if (shock !== "normal" && prevShock !== shock && this.screen === "playing" && !this.tutorialActive) {
        this.maybeShowConcept("shock");
      }
    }
    runDay() {
      if (this.screen !== "playing") return;
      if (this.tutorialActive) this.dismissTutorial();
      const report = buildDayReport(this.day, this.metrics);
      this.score += report.scoreDelta;
      this.plaza.triggerDayEndVisual(report.resolutionType);
      if (report.resolutionType === "rot") {
        this.audio.playRotSplat();
      } else if (report.resolutionType === "clearance") {
        this.audio.playClearanceBell();
      } else if (report.resolutionType === "shortage") {
        this.audio.playWarningChime("shortage");
      } else {
        this.audio.playCashRegister();
      }
      document.getElementById("report-day-badge").textContent = `DAY ${report.day} COMPLETE \u2022 ${report.goodName.toUpperCase()}`;
      document.getElementById("report-headline").textContent = report.headline;
      document.getElementById("report-sub").textContent = report.subtext;
      document.getElementById("rep-satisfaction").textContent = `${report.satisfactionPct}%`;
      document.getElementById("rep-efficiency").textContent = `${report.efficiencyPct}%`;
      document.getElementById("rep-imbalance").textContent = report.imbalanceType === "balanced" ? "Balanced" : report.imbalanceType === "shortage" ? `-${report.imbalanceAmount} short` : `+${report.imbalanceAmount} extra`;
      document.getElementById("rep-points").textContent = `+${report.scoreDelta}`;
      document.getElementById("report-takeaway").innerHTML = `<strong>Real-World Takeaway:</strong> ${report.takeaway}`;
      this.elScoreNum.textContent = String(this.score);
      this.screen = "report";
      this.elReportModal.classList.remove("hidden");
    }
    startTutorial() {
      this.tutorialActive = true;
      this.tutorialStep = 0;
      this.elConceptToast.classList.add("hidden");
      this.elTutBanner.classList.remove("hidden");
      this.elTutOverlay.classList.remove("hidden");
      requestAnimationFrame(() => this.renderTutorialStep());
    }
    dismissTutorial() {
      this.tutorialActive = false;
      this.elTutBanner.classList.add("hidden");
      this.elTutOverlay.classList.add("hidden");
    }
    renderTutorialStep() {
      const step = TUTORIAL_STEPS[this.tutorialStep];
      this.elTutPill.textContent = `Step ${this.tutorialStep + 1} of ${TUTORIAL_STEPS.length}`;
      this.elTutTitle.textContent = step.title;
      this.elTutBody.textContent = step.body;
      this.elTutPrev.style.display = this.tutorialStep === 0 ? "none" : "inline-flex";
      this.elTutNext.textContent = this.tutorialStep === TUTORIAL_STEPS.length - 1 ? "Done!" : "Next \u2192";
      const target = document.querySelector(step.targetSelector);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      let rect = { left: vw * 0.25, top: vh * 0.25, width: vw * 0.5, height: vh * 0.3 };
      if (target) {
        const r = target.getBoundingClientRect();
        if (r.width > 4 && r.height > 4) {
          const pad = 6;
          rect = {
            left: Math.max(4, r.left - pad),
            top: Math.max(4, r.top - pad),
            width: Math.min(vw - 8, r.width + pad * 2),
            height: Math.min(vh - 8, r.height + pad * 2)
          };
        }
      }
      this.elTutSpot.style.left = `${rect.left}px`;
      this.elTutSpot.style.top = `${rect.top}px`;
      this.elTutSpot.style.width = `${rect.width}px`;
      this.elTutSpot.style.height = `${rect.height}px`;
    }
    maybeShowConcept(key) {
      if (this.seenConcepts.has(key) || this.tutorialActive || this.screen !== "playing") return;
      const card = CONCEPT_CARDS[key];
      if (!card) return;
      this.seenConcepts.add(key);
      this.elConceptBadge.textContent = card.badge;
      this.elConceptTitle.textContent = card.title;
      this.elConceptBody.textContent = card.body;
      this.elConceptToast.classList.remove("hidden");
    }
    refresh(withAudioFeedback = false) {
      const g = GOODS[this.goodId];
      this.metrics = computeMarketMetrics(this.goodId, this.shock, this.policy, this.controlledPrice);
      const m = this.metrics;
      this.elGoodsBar.querySelectorAll(".good-tab").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.good === this.goodId);
      });
      this.elPolicyBtns.forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.mode === this.policy);
      });
      this.elShockBtns.forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.shock === this.shock);
      });
      this.elPriceSlider.min = String(g.priceStep);
      this.elPriceSlider.max = String(g.maxPrice - g.priceStep);
      this.elPriceSlider.step = String(g.priceStep);
      const sliderVal = this.policy === "free" ? m.eqPrice : this.controlledPrice;
      this.elPriceSlider.value = String(sliderVal);
      this.elPriceSlider.disabled = this.policy === "free";
      this.elPriceTitle.textContent = this.policy === "free" ? "Equilibrium Market Price" : this.policy === "ceiling" ? "Price Ceiling (Max Allowed)" : "Price Floor (Min Allowed)";
      this.elPriceReadout.textContent = formatPrice(sliderVal, g);
      if (this.policy === "free") {
        this.elPriceNote.textContent = g.shocks[this.shock].note;
        this.elDragHint.textContent = "Equilibrium clears the market automatically";
      } else if (m.isBinding) {
        this.elPriceNote.textContent = this.policy === "ceiling" ? `Binding ceiling below P* (${formatPrice(m.eqPrice, g)}) \u2014 sellers bring only ${Math.round(m.qtySupplied)} while ${Math.round(m.qtyDemanded)} buyers want to buy!` : `Binding floor above P* (${formatPrice(m.eqPrice, g)}) \u2014 sellers bring ${Math.round(m.qtySupplied)} while only ${Math.round(m.qtyDemanded)} buyers will pay!`;
        this.elDragHint.textContent = "Drag the dashed price line or slider!";
      } else {
        this.elPriceNote.textContent = `Non-binding! Market still settles at Equilibrium P* (${formatPrice(m.eqPrice, g)}).`;
        this.elDragHint.textContent = "Move the line across E to make it binding";
      }
      this.elKpiEq.textContent = formatPrice(m.eqPrice, g);
      this.elKpiEff.textContent = `${m.efficiencyPct}%`;
      this.elKpiDwl.textContent = `$${Math.round(m.dwlDollars).toLocaleString("en-US")}`;
      this.elAlertBanner.className = `alert-banner ${m.imbalanceType}`;
      if (m.imbalanceType === "shortage") {
        this.elAlertText.textContent = `SHORTAGE! ${m.imbalanceAmount} ${g.unitLabel} short \u2014 lines stretching out the door!`;
      } else if (m.imbalanceType === "surplus") {
        const risk = g.perishable === "rot" ? "risk of rotting crates!" : "clearance discounts needed!";
        this.elAlertText.textContent = `SURPLUS! ${m.imbalanceAmount} unsold ${g.unitLabel} piling up \u2014 ${risk}`;
      } else {
        this.elAlertText.textContent = `Balanced at Equilibrium! ${Math.round(m.qtyTraded)} ${g.unitLabel} traded at ${formatPrice(m.activePrice, g)}.`;
      }
      this.elDayNum.textContent = String(this.day);
      this.elScoreNum.textContent = String(this.score);
      this.elWeatherIcon.textContent = SHOCK_LABELS[this.shock].icon;
      this.elWeatherLabel.textContent = SHOCK_LABELS[this.shock].name;
      this.elPlazaStallName.textContent = `${g.icon} ${g.name}`;
      this.elPlazaElasticity.textContent = g.elasticityLabel;
      this.elPlazaElasticity.className = `elasticity-badge ${g.elasticity}`;
      this.elPlazaTraded.textContent = String(Math.round(m.qtyTraded));
      this.elPlazaImbalance.className = `count-chip ${m.imbalanceType}`;
      this.elPlazaImbalance.textContent = m.imbalanceType === "shortage" ? `\u26A0\uFE0F Queue: -${m.imbalanceAmount}` : m.imbalanceType === "surplus" ? `\u{1F4E6} Extra: +${m.imbalanceAmount}` : "\u2696\uFE0F Balanced";
      this.graph.render(m);
      this.plaza.applyMetrics(m, withAudioFeedback);
      if (withAudioFeedback && m.imbalanceType !== this.prevImbalance) {
        if (m.imbalanceType === "shortage") {
          this.audio.playWarningChime("shortage");
          this.maybeShowConcept("ceiling_shortage");
        } else if (m.imbalanceType === "surplus") {
          this.audio.playWarningChime("surplus");
          this.maybeShowConcept("floor_surplus");
        }
      }
      if (withAudioFeedback && m.dwlDollars > 0 && this.seenConcepts.size > 0 && !this.seenConcepts.has("dwl")) {
        if (m.imbalanceType === "shortage" && this.seenConcepts.has("ceiling_shortage") || m.imbalanceType === "surplus" && this.seenConcepts.has("floor_surplus")) {
          this.maybeShowConcept("dwl");
        }
      }
      this.prevImbalance = m.imbalanceType;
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
    texturer.run = function(ctx, go, el2) {
      origRun.call(this, ctx, go, el2);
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
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const audio = new MarketAudio();
    const plazaScene = new PlazaScene();
    const ui = new UIController(audio, plazaScene);
    plazaScene.setOnReady(() => {
      ui.enableStartButton();
      ui.refresh(false);
    });
    const host = document.getElementById("plaza-canvas-host");
    const rect = host.getBoundingClientRect();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "plaza-canvas-host",
      width: Math.max(240, Math.floor(rect.width || 560)),
      height: Math.max(200, Math.floor(rect.height || 520)),
      backgroundColor: "#c7aa82",
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      },
      scene: [plazaScene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    const getState = () => ({
      screen: ui.screen,
      score: ui.score,
      day: ui.day,
      goodId: ui.goodId,
      policy: ui.policy,
      controlledPrice: ui.controlledPrice,
      shock: ui.shock,
      imbalanceType: ui.metrics.imbalanceType,
      imbalanceAmount: ui.metrics.imbalanceAmount,
      efficiencyPct: ui.metrics.efficiencyPct,
      dwlDollars: Math.round(ui.metrics.dwlDollars),
      tutorialActive: ui.tutorialActive,
      tutorialStep: ui.tutorialStep,
      muted: audio.isMuted(),
      lives: 3,
      player: { x: 0, y: 0 }
    });
    window.game = {
      get state() {
        return getState();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          plazaScene.stepSimulation(dt);
        }
      },
      pause() {
        game.scene.pause("PlazaScene");
      },
      resume() {
        game.scene.resume("PlazaScene");
      },
      selectGood(id) {
        ui.selectGood(id);
      },
      setPolicy(mode, price) {
        ui.setPolicy(mode, price);
      },
      setShock(shock) {
        ui.setShock(shock);
      },
      runDay() {
        ui.runDay();
      },
      dismissTutorial() {
        ui.dismissTutorial();
      }
    };
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTFqMnBGSi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3BsYXphU2NlbmUudHMiLCAiLi4vc3JjL2Vjb24udHMiLCAiLi4vc3JjL2VkdWNhdGlvbi50cyIsICIuLi9zcmMvZ3JhcGhWaWV3LnRzIiwgIi4uL3NyYy91aUNvbnRyb2xsZXIudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgTWFya2V0QXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IFBsYXphU2NlbmUgfSBmcm9tICcuL3BsYXphU2NlbmUnO1xuaW1wb3J0IHR5cGUgeyBHYW1lSGFuZGxlU3RhdGUsIEdvb2RJZCwgUG9saWN5TW9kZSwgU2hvY2tJZCB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgVUlDb250cm9sbGVyIH0gZnJvbSAnLi91aUNvbnRyb2xsZXInO1xuXG4vKipcbiAqIFBoYXNlciA0IFRpbGVTcHJpdGUgaGFyZHdhcmUtcmVwZWF0IHBhdGNoIHRvIHByZXZlbnQgMS0ycHggbWlwbWFwIGJvcmRlciBzZWFtc1xuICogd2hlbiBMSU5FQVJfTUlQTUFQX0xJTkVBUiBpcyBhY3RpdmUgb24gcG93ZXItb2YtdHdvIHNlYW1sZXNzIHRleHR1cmVzLlxuICovXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyB1bmtub3duIGFzIHsgcmVuZGVyTm9kZXM/OiB7IGdldE5vZGU/OiAobjogc3RyaW5nKSA9PiBhbnkgfSB9KVxuICAgID8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKTtcbiAgY29uc3QgdGV4dHVyZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdUZXh0dXJlclRpbGVTcHJpdGUnKTtcbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQpIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uICh0aGlzOiBhbnksIGN0eDogYW55LCBnbzogYW55LCBlbDogYW55KSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmLnUwID09PSAwICYmXG4gICAgICBmLnYwID09PSAxICYmXG4gICAgICBmLnUxID09PSAxICYmXG4gICAgICBmLnYxID09PSAwO1xuICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgaWYgKGh3UmVwZWF0KSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgdHJ5IHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gRmFsbGJhY2sgaWYgZm9udHMgQVBJIHVuYXZhaWxhYmxlXG4gIH1cblxuICBjb25zdCBhdWRpbyA9IG5ldyBNYXJrZXRBdWRpbygpO1xuICBjb25zdCBwbGF6YVNjZW5lID0gbmV3IFBsYXphU2NlbmUoKTtcbiAgY29uc3QgdWkgPSBuZXcgVUlDb250cm9sbGVyKGF1ZGlvLCBwbGF6YVNjZW5lKTtcblxuICBwbGF6YVNjZW5lLnNldE9uUmVhZHkoKCkgPT4ge1xuICAgIHVpLmVuYWJsZVN0YXJ0QnV0dG9uKCk7XG4gICAgdWkucmVmcmVzaChmYWxzZSk7XG4gIH0pO1xuXG4gIGNvbnN0IGhvc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGxhemEtY2FudmFzLWhvc3QnKSE7XG4gIGNvbnN0IHJlY3QgPSBob3N0LmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ3BsYXphLWNhbnZhcy1ob3N0JyxcbiAgICB3aWR0aDogTWF0aC5tYXgoMjQwLCBNYXRoLmZsb29yKHJlY3Qud2lkdGggfHwgNTYwKSksXG4gICAgaGVpZ2h0OiBNYXRoLm1heCgyMDAsIE1hdGguZmxvb3IocmVjdC5oZWlnaHQgfHwgNTIwKSksXG4gICAgYmFja2dyb3VuZENvbG9yOiAnI2M3YWE4MicsXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQsXG4gICAgfSxcbiAgICBzY2VuZTogW3BsYXphU2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyAmIGluc3BlY3Rpb25cbiAgY29uc3QgZ2V0U3RhdGUgPSAoKTogR2FtZUhhbmRsZVN0YXRlID0+ICh7XG4gICAgc2NyZWVuOiB1aS5zY3JlZW4sXG4gICAgc2NvcmU6IHVpLnNjb3JlLFxuICAgIGRheTogdWkuZGF5LFxuICAgIGdvb2RJZDogdWkuZ29vZElkLFxuICAgIHBvbGljeTogdWkucG9saWN5LFxuICAgIGNvbnRyb2xsZWRQcmljZTogdWkuY29udHJvbGxlZFByaWNlLFxuICAgIHNob2NrOiB1aS5zaG9jayxcbiAgICBpbWJhbGFuY2VUeXBlOiB1aS5tZXRyaWNzLmltYmFsYW5jZVR5cGUsXG4gICAgaW1iYWxhbmNlQW1vdW50OiB1aS5tZXRyaWNzLmltYmFsYW5jZUFtb3VudCxcbiAgICBlZmZpY2llbmN5UGN0OiB1aS5tZXRyaWNzLmVmZmljaWVuY3lQY3QsXG4gICAgZHdsRG9sbGFyczogTWF0aC5yb3VuZCh1aS5tZXRyaWNzLmR3bERvbGxhcnMpLFxuICAgIHR1dG9yaWFsQWN0aXZlOiB1aS50dXRvcmlhbEFjdGl2ZSxcbiAgICB0dXRvcmlhbFN0ZXA6IHVpLnR1dG9yaWFsU3RlcCxcbiAgICBtdXRlZDogYXVkaW8uaXNNdXRlZCgpLFxuICAgIGxpdmVzOiAzLFxuICAgIHBsYXllcjogeyB4OiAwLCB5OiAwIH0sXG4gIH0pO1xuXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBnZXRTdGF0ZSgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgcGxhemFTY2VuZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIGdhbWUuc2NlbmUucGF1c2UoJ1BsYXphU2NlbmUnKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGdhbWUuc2NlbmUucmVzdW1lKCdQbGF6YVNjZW5lJyk7XG4gICAgfSxcbiAgICBzZWxlY3RHb29kKGlkOiBHb29kSWQpIHtcbiAgICAgIHVpLnNlbGVjdEdvb2QoaWQpO1xuICAgIH0sXG4gICAgc2V0UG9saWN5KG1vZGU6IFBvbGljeU1vZGUsIHByaWNlPzogbnVtYmVyKSB7XG4gICAgICB1aS5zZXRQb2xpY3kobW9kZSwgcHJpY2UpO1xuICAgIH0sXG4gICAgc2V0U2hvY2soc2hvY2s6IFNob2NrSWQpIHtcbiAgICAgIHVpLnNldFNob2NrKHNob2NrKTtcbiAgICB9LFxuICAgIHJ1bkRheSgpIHtcbiAgICAgIHVpLnJ1bkRheSgpO1xuICAgIH0sXG4gICAgZGlzbWlzc1R1dG9yaWFsKCkge1xuICAgICAgdWkuZGlzbWlzc1R1dG9yaWFsKCk7XG4gICAgfSxcbiAgfTtcbn1cblxuYm9vdCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIE1hcmtldEF1ZGlvIHtcbiAgcHJpdmF0ZSBtZ3I6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFRpY2tUaW1lID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4yOCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnc2RfcGxhemFfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBpbml0T25HZXN0dXJlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCB0aGlzLm1nci51bmxvY2soKTtcbiAgICAgIGlmICghdGhpcy5iZ21Mb2FkZWQpIHtcbiAgICAgICAgY29uc3QgcmVzID0gYXdhaXQgdGhpcy5tZ3IubG9hZCh7IGJnbTogJ2Fzc2V0cy9hdWRpby9tYXJrZXRfYmdtLm1wMycgfSk7XG4gICAgICAgIHRoaXMuYmdtTG9hZGVkID0gcmVzLmxvYWRlZC5pbmNsdWRlcygnYmdtJyk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5iZ21Mb2FkZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4yOCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgYXV0b3BsYXkvZGVjb2RlIGVycm9ycyBpbiBoZWFkbGVzcyBlbnZpcm9ubWVudHNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tZ3IudG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cblxuICBwcml2YXRlIHN5bnRoVG9uZShcbiAgICBmcmVxU3RhcnQ6IG51bWJlcixcbiAgICBmcmVxRW5kOiBudW1iZXIsXG4gICAgZHVyYXRpb246IG51bWJlcixcbiAgICB0eXBlOiBPc2NpbGxhdG9yVHlwZSA9ICdzaW5lJyxcbiAgICBnYWluUGVhayA9IDAuMTgsXG4gICAgZGVsYXkgPSAwLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1nci5jb250ZXh0O1xuICAgIGNvbnN0IGRlc3QgPSB0aGlzLm1nci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFkZXN0IHx8IHRoaXMubWdyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBjdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWUgKyBkZWxheTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gdHlwZTtcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXFTdGFydCwgbm93KTtcbiAgICBpZiAoZnJlcUVuZCAhPT0gZnJlcVN0YXJ0KSB7XG4gICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoTWF0aC5tYXgoMjAsIGZyZXFFbmQpLCBub3cgKyBkdXJhdGlvbik7XG4gICAgfVxuICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyk7XG4gICAgZy5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKGdhaW5QZWFrLCBub3cgKyAwLjAxMik7XG4gICAgZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyBkdXJhdGlvbik7XG4gICAgb3NjLmNvbm5lY3QoZyk7XG4gICAgZy5jb25uZWN0KGRlc3QpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIGR1cmF0aW9uICsgMC4wMik7XG4gIH1cblxuICBwdWJsaWMgcGxheVVpQ2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy5zeW50aFRvbmUoNTIwLCA2ODAsIDAuMDY1LCAndHJpYW5nbGUnLCAwLjE0KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2xpZGVyVGljayhub3JtOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBub3cgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBpZiAobm93IC0gdGhpcy5sYXN0VGlja1RpbWUgPCA0NSkgcmV0dXJuO1xuICAgIHRoaXMubGFzdFRpY2tUaW1lID0gbm93O1xuICAgIGNvbnN0IGZyZXEgPSAzMjAgKyBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBub3JtKSkgKiA0MjA7XG4gICAgdGhpcy5zeW50aFRvbmUoZnJlcSwgZnJlcSAqIDEuMDYsIDAuMDQsICdzaW5lJywgMC4wOSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUN1cnZlU2hpZnQodXA6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAodXApIHtcbiAgICAgIHRoaXMuc3ludGhUb25lKDMzMCwgNTYwLCAwLjE4LCAndHJpYW5nbGUnLCAwLjE2KTtcbiAgICAgIHRoaXMuc3ludGhUb25lKDQ5NSwgNzQwLCAwLjE2LCAnc2luZScsIDAuMTEsIDAuMDYpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN5bnRoVG9uZSg1MjAsIDMxMCwgMC4xOCwgJ3RyaWFuZ2xlJywgMC4xNik7XG4gICAgICB0aGlzLnN5bnRoVG9uZSgzOTAsIDI0MCwgMC4xNiwgJ3NpbmUnLCAwLjExLCAwLjA2KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVdhcm5pbmdDaGltZSh0eXBlOiAnc2hvcnRhZ2UnIHwgJ3N1cnBsdXMnKTogdm9pZCB7XG4gICAgaWYgKHR5cGUgPT09ICdzaG9ydGFnZScpIHtcbiAgICAgIHRoaXMuc3ludGhUb25lKDU4NywgNTg3LCAwLjEyLCAnc2F3dG9vdGgnLCAwLjA4KTtcbiAgICAgIHRoaXMuc3ludGhUb25lKDQ0MCwgNDQwLCAwLjE2LCAnc2F3dG9vdGgnLCAwLjA4LCAwLjEzKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zeW50aFRvbmUoNDk0LCA0NDAsIDAuMTMsICd0cmlhbmdsZScsIDAuMTIpO1xuICAgICAgdGhpcy5zeW50aFRvbmUoMzkyLCAzNDksIDAuMTYsICd0cmlhbmdsZScsIDAuMTIsIDAuMTIpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q2FzaFJlZ2lzdGVyKCk6IHZvaWQge1xuICAgIHRoaXMuc3ludGhUb25lKDg4MCwgODgwLCAwLjA4LCAndHJpYW5nbGUnLCAwLjE2LCAwKTtcbiAgICB0aGlzLnN5bnRoVG9uZSgxMzE4LjUsIDEzMTguNSwgMC4yNCwgJ3NpbmUnLCAwLjE4LCAwLjA3KTtcbiAgICB0aGlzLnN5bnRoVG9uZSgxNzYwLCAxNzYwLCAwLjIyLCAnc2luZScsIDAuMTIsIDAuMTEpO1xuICB9XG5cbiAgcHVibGljIHBsYXlDbGVhcmFuY2VCZWxsKCk6IHZvaWQge1xuICAgIHRoaXMuc3ludGhUb25lKDEwNDYuNSwgMTA0Ni41LCAwLjEyLCAnc2luZScsIDAuMTUsIDApO1xuICAgIHRoaXMuc3ludGhUb25lKDEzMTguNSwgMTMxOC41LCAwLjEyLCAnc2luZScsIDAuMTUsIDAuMSk7XG4gICAgdGhpcy5zeW50aFRvbmUoMTU2OCwgMTU2OCwgMC4yLCAnc2luZScsIDAuMTQsIDAuMik7XG4gIH1cblxuICBwdWJsaWMgcGxheVJvdFNwbGF0KCk6IHZvaWQge1xuICAgIHRoaXMuc3ludGhUb25lKDI0MCwgOTUsIDAuMjQsICdzYXd0b290aCcsIDAuMTEsIDApO1xuICAgIHRoaXMuc3ludGhUb25lKDE2NSwgNzIsIDAuMjIsICd0cmlhbmdsZScsIDAuMTIsIDAuMDYpO1xuICB9XG5cbiAgcHVibGljIHBsYXlUdXRvcmlhbENoaW1lKCk6IHZvaWQge1xuICAgIHRoaXMuc3ludGhUb25lKDUyMy4yNSwgNTIzLjI1LCAwLjA5LCAnc2luZScsIDAuMTIsIDApO1xuICAgIHRoaXMuc3ludGhUb25lKDY1OS4yNSwgNjU5LjI1LCAwLjE0LCAnc2luZScsIDAuMTMsIDAuMDgpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHR5cGUgeyBNYXJrZXRNZXRyaWNzIH0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBTaG9wcGVyQWdlbnQge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHVtYnJlbGxhOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBidWJibGU6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICByb2xlOiAnYnJvd3NlJyB8ICdxdWV1ZScgfCAnbGVhdmUnO1xuICB0YXJnZXRYOiBudW1iZXI7XG4gIHRhcmdldFk6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbiAgdGltZXI6IG51bWJlcjtcbiAgcXVldWVTbG90OiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBDcmF0ZVNsb3Qge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIGJhc2VYOiBudW1iZXI7XG4gIGJhc2VZOiBudW1iZXI7XG4gIGlzU3VycGx1czogYm9vbGVhbjtcbn1cblxuaW50ZXJmYWNlIFJhaW5Ecm9wIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIGxlbjogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgUGFydGljbGVNb3RlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBQbGF6YVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBjb2JibGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBwbGF6YUNhcnBldCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB3YXJuaW5nUmluZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB3ZWF0aGVyT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgc3RhbGwhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcGxhbnRlcnM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgY3JhdGVzOiBDcmF0ZVNsb3RbXSA9IFtdO1xuICBwcml2YXRlIHNob3BwZXJzOiBTaG9wcGVyQWdlbnRbXSA9IFtdO1xuICBwcml2YXRlIHJhaW5Ecm9wczogUmFpbkRyb3BbXSA9IFtdO1xuICBwcml2YXRlIG1vdGVzOiBQYXJ0aWNsZU1vdGVbXSA9IFtdO1xuXG4gIHByaXZhdGUgbWV0cmljczogTWFya2V0TWV0cmljcyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuICBwcml2YXRlIGNlbnRlclggPSAzMjA7XG4gIHByaXZhdGUgY2VudGVyWSA9IDI2MDtcbiAgcHJpdmF0ZSByZXNvbHV0aW9uTW9kZTogJ25vbmUnIHwgJ3JvdCcgfCAnY2xlYXJhbmNlJyA9ICdub25lJztcbiAgcHJpdmF0ZSByZXNvbHV0aW9uVGltZXIgPSAwO1xuXG4gIHByaXZhdGUgb25SZWFkeUNiPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1BsYXphU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHNldE9uUmVhZHkoY2I6ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLm9uUmVhZHlDYiA9IGNiO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwbGF6YV9jb2JibGUnLCAnYXNzZXRzL2JhY2tncm91bmRzL3BsYXphX2NvYmJsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N0YWxsX3N0cmF3YmVycmllcycsICdhc3NldHMvc3ByaXRlcy9zdGFsbF9zdHJhd2JlcnJpZXMucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdGFsbF9jaW5lbWEnLCAnYXNzZXRzL3Nwcml0ZXMvc3RhbGxfY2luZW1hLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3RhbGxfcGhhcm1hY3knLCAnYXNzZXRzL3Nwcml0ZXMvc3RhbGxfcGhhcm1hY3kucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdGFsbF9ob3VzaW5nJywgJ2Fzc2V0cy9zcHJpdGVzL3N0YWxsX2hvdXNpbmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwbGF6YV9wbGFudGVyJywgJ2Fzc2V0cy9zcHJpdGVzL3BsYXphX3BsYW50ZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdjcmF0ZXNfc2hlZXQnLCAnYXNzZXRzL3Nwcml0ZXMvY3JhdGVzX3NoZWV0XzR4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnc2hvcHBlcl9zaGVldCcsICdhc3NldHMvc3ByaXRlcy9zaG9wcGVyX3NoZWV0XzR4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiAyNTYsXG4gICAgICBmcmFtZUhlaWdodDogMjU2LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBsYW50ZXJzID0gW107XG4gICAgdGhpcy5jcmF0ZXMgPSBbXTtcbiAgICB0aGlzLnNob3BwZXJzID0gW107XG4gICAgdGhpcy5yYWluRHJvcHMgPSBbXTtcbiAgICB0aGlzLm1vdGVzID0gW107XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcbiAgICB0aGlzLnJlc29sdXRpb25Nb2RlID0gJ25vbmUnO1xuICAgIHRoaXMucmVzb2x1dGlvblRpbWVyID0gMDtcblxuICAgIGNvbnN0IHcgPSBNYXRoLm1heCgyMDAsIHRoaXMuc2NhbGUud2lkdGgpO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heCgyMDAsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIC8vIFNlYW1sZXNzIHRpbGVkIGNvYmJsZXN0b25lIGdyb3VuZFxuICAgIHRoaXMuY29iYmxlID0gdGhpcy5hZGQudGlsZVNwcml0ZSgwLCAwLCB3LCBoLCAncGxhemFfY29iYmxlJykuc2V0T3JpZ2luKDAsIDApO1xuICAgIHRoaXMuY29iYmxlLnNldFRpbGVTY2FsZSgwLjMyLCAwLjMyKTtcblxuICAgIC8vIFN1YnRsZSB3YXJtIHBsYXphIGFwcm9uIC8gc3RhbGwgbWF0ICsgd2FybmluZyByaW5nIGdyYXBoaWNzXG4gICAgdGhpcy5wbGF6YUNhcnBldCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy53YXJuaW5nUmluZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMyk7XG5cbiAgICAvLyBEZWNvcmF0aXZlIGNvcm5lciBwbGFudGVyc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3BsYXphX3BsYW50ZXInKS5zZXREZXB0aCg0KTtcbiAgICAgIHRoaXMucGxhbnRlcnMucHVzaChwKTtcbiAgICB9XG5cbiAgICAvLyBBY3RpdmUgbWFya2V0IHN0YWxsXG4gICAgdGhpcy5zdGFsbCA9IHRoaXMuYWRkLmltYWdlKHcgLyAyLCBoICogMC40MiwgJ3N0YWxsX3N0cmF3YmVycmllcycpLnNldERlcHRoKDYpO1xuXG4gICAgLy8gUG9vbCBvZiAxNCBzdXBwbHkgY3JhdGVzIGFyb3VuZCB0aGUgc3RhbGxcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE0OyBpKyspIHtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLnNwcml0ZSgwLCAwLCAnY3JhdGVzX3NoZWV0JywgMCkuc2V0RGVwdGgoNSkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmNyYXRlcy5wdXNoKHsgc3ByaXRlLCBiYXNlWDogMCwgYmFzZVk6IDAsIGlzU3VycGx1czogaSA+PSA0IH0pO1xuICAgIH1cblxuICAgIC8vIFBvb2wgb2YgMTQgbmVpZ2hib3Job29kIHNob3BwZXJzIChzdGFydCByaWdodCBpbnNpZGUgdGhlIHBsYXphIGZvciBpbW1lZGlhdGUgbGlmZSEpXG4gICAgY29uc3QgdW1icmVsbGFDb2xvcnMgPSBbMHhlZjQ0NDQsIDB4M2I4MmY2LCAweGY1OWUwYiwgMHgxMGI5ODEsIDB4YTg1NWY3XTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE0OyBpKyspIHtcbiAgICAgIGNvbnN0IGZyYW1lID0gaSAlIDQ7XG4gICAgICBjb25zdCBzdGFydEFuZ2xlID0gKGkgLyAxNCkgKiBNYXRoLlBJICogMS40ICsgMC4xNTtcbiAgICAgIGNvbnN0IHN0YXJ0UiA9IE1hdGgubWluKHcsIGgpICogKDAuMjIgKyAoaSAlIDMpICogMC4wNSk7XG4gICAgICBjb25zdCBzeCA9IFBoYXNlci5NYXRoLkNsYW1wKHcgKiAwLjUgKyBNYXRoLmNvcyhzdGFydEFuZ2xlKSAqIHN0YXJ0UiwgNDgsIHcgLSA0OCk7XG4gICAgICBjb25zdCBzeSA9IFBoYXNlci5NYXRoLkNsYW1wKGggKiAwLjU1ICsgTWF0aC5zaW4oc3RhcnRBbmdsZSkgKiBzdGFydFIgKiAwLjU1LCBoICogMC40MiwgaCAtIDgyKTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLnNwcml0ZShzeCwgc3ksICdzaG9wcGVyX3NoZWV0JywgZnJhbWUpLnNldERlcHRoKDgpO1xuICAgICAgY29uc3QgdW1icmVsbGEgPSB0aGlzLmFkZFxuICAgICAgICAuY2lyY2xlKHN4LCBzeSAtIDYsIDE2LCB1bWJyZWxsYUNvbG9yc1tpICUgdW1icmVsbGFDb2xvcnMubGVuZ3RoXSwgMC45MilcbiAgICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4MjQxYzE2KVxuICAgICAgICAuc2V0RGVwdGgoOSlcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgY29uc3QgYnViYmxlID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoc3gsIHN5IC0gMjIsICcnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzI0MWMxNicsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnI2ZmZmRmNycsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiA1LCB5OiAyIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgICAuc2V0RGVwdGgoMTIpXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgICAgdGhpcy5zaG9wcGVycy5wdXNoKHtcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICB1bWJyZWxsYSxcbiAgICAgICAgYnViYmxlLFxuICAgICAgICByb2xlOiAnYnJvd3NlJyxcbiAgICAgICAgdGFyZ2V0WDogc3gsXG4gICAgICAgIHRhcmdldFk6IHN5LFxuICAgICAgICBzcGVlZDogOTggKyAoaSAlIDQpICogMTQsXG4gICAgICAgIHBoYXNlOiBpICogMS4xLFxuICAgICAgICB0aW1lcjogMC42ICsgKGkgJSA1KSAqIDAuNixcbiAgICAgICAgcXVldWVTbG90OiBpLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gUmFpbmRyb3BzIHBvb2xcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDU1OyBpKyspIHtcbiAgICAgIHRoaXMucmFpbkRyb3BzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpICogdyxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSAqIGgsXG4gICAgICAgIHNwZWVkOiAzMjAgKyBNYXRoLnJhbmRvbSgpICogMTQwLFxuICAgICAgICBsZW46IDEyICsgTWF0aC5yYW5kb20oKSAqIDEwLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gV2VhdGhlciB0aW50ICYgcGFydGljbGUgb3ZlcmxheVxuICAgIHRoaXMud2VhdGhlck92ZXJsYXkgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE0KTtcbiAgICB0aGlzLmZ4R3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE1KTtcblxuICAgIHRoaXMubGF5b3V0U2NlbmUodywgaCk7XG5cbiAgICBjb25zdCBvblJlc2l6ZSA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXRTY2VuZShnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgfSk7XG5cbiAgICBpZiAodGhpcy5tZXRyaWNzKSB7XG4gICAgICB0aGlzLmFwcGx5TWV0cmljcyh0aGlzLm1ldHJpY3MsIGZhbHNlKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5vblJlYWR5Q2IpIHtcbiAgICAgIHRoaXMub25SZWFkeUNiKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRTY2VuZSh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHcgPSBNYXRoLm1heCgyMDAsIHdpZHRoKTtcbiAgICBjb25zdCBoID0gTWF0aC5tYXgoMTgwLCBoZWlnaHQpO1xuICAgIHRoaXMuY2VudGVyWCA9IHcgKiAwLjU7XG4gICAgdGhpcy5jZW50ZXJZID0gaCAqIDAuNDQ7XG5cbiAgICBpZiAodGhpcy5jb2JibGUpIHtcbiAgICAgIHRoaXMuY29iYmxlLnNldFNpemUodywgaCk7XG4gICAgfVxuXG4gICAgY29uc3QgbWluRGltID0gTWF0aC5taW4odywgaCk7XG4gICAgY29uc3Qgc3RhbGxTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKG1pbkRpbSAvIDkyMCwgMC4yOCwgMC40OCk7XG4gICAgdGhpcy5zdGFsbC5zZXRQb3NpdGlvbih0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSAtIG1pbkRpbSAqIDAuMDQpLnNldFNjYWxlKHN0YWxsU2NhbGUpO1xuXG4gICAgLy8gRHJhdyB3YXJtIHBsYXphIG1hdCB1bmRlciBzdGFsbFxuICAgIHRoaXMucGxhemFDYXJwZXQuY2xlYXIoKTtcbiAgICBjb25zdCBtYXRXID0gMjQwICogKHN0YWxsU2NhbGUgLyAwLjQpO1xuICAgIGNvbnN0IG1hdEggPSAxNDUgKiAoc3RhbGxTY2FsZSAvIDAuNCk7XG4gICAgdGhpcy5wbGF6YUNhcnBldC5maWxsU3R5bGUoMHhmNWU2Y2MsIDAuNTUpO1xuICAgIHRoaXMucGxhemFDYXJwZXQuZmlsbFJvdW5kZWRSZWN0KHRoaXMuY2VudGVyWCAtIG1hdFcgLyAyLCB0aGlzLmNlbnRlclkgLSBtYXRIICogMC40OCwgbWF0VywgbWF0SCwgMTgpO1xuICAgIHRoaXMucGxhemFDYXJwZXQubGluZVN0eWxlKDMsIDB4OGI2YjRhLCAwLjU1KTtcbiAgICB0aGlzLnBsYXphQ2FycGV0LnN0cm9rZVJvdW5kZWRSZWN0KHRoaXMuY2VudGVyWCAtIG1hdFcgLyAyLCB0aGlzLmNlbnRlclkgLSBtYXRIICogMC40OCwgbWF0VywgbWF0SCwgMTgpO1xuXG4gICAgLy8gQ29ybmVyIHBsYW50ZXJzXG4gICAgY29uc3QgcFNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAobWluRGltIC8gMTUwMCwgMC4xNiwgMC4yNik7XG4gICAgY29uc3QgcGFkWCA9IE1hdGgubWF4KDM2LCB3ICogMC4xMik7XG4gICAgY29uc3QgcGFkWVRvcCA9IE1hdGgubWF4KDcwLCBoICogMC4yMik7XG4gICAgY29uc3QgcGFkWUJvdCA9IE1hdGgubWF4KDc2LCBoICogMC4yMik7XG4gICAgY29uc3QgY29vcmRzID0gW1xuICAgICAgW3BhZFgsIHBhZFlUb3BdLFxuICAgICAgW3cgLSBwYWRYLCBwYWRZVG9wXSxcbiAgICAgIFtwYWRYLCBoIC0gcGFkWUJvdF0sXG4gICAgICBbdyAtIHBhZFgsIGggLSBwYWRZQm90XSxcbiAgICBdO1xuICAgIHRoaXMucGxhbnRlcnMuZm9yRWFjaCgocCwgaWR4KSA9PiB7XG4gICAgICBwLnNldFBvc2l0aW9uKGNvb3Jkc1tpZHhdWzBdLCBjb29yZHNbaWR4XVsxXSkuc2V0U2NhbGUocFNjYWxlKTtcbiAgICB9KTtcblxuICAgIC8vIFBvc2l0aW9uIGNyYXRlIHNsb3RzIG5lYXRseSBmbGFua2luZyB0aGUgc3RhbGwgKGZpcnN0IDQgPSBub3JtYWwgc3RvY2ssIHJlc3QgPSBzdXJwbHVzIG92ZXJmbG93KVxuICAgIGNvbnN0IGNyYXRlU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChtaW5EaW0gLyAyNzAwLCAwLjA4NSwgMC4xNCk7XG4gICAgY29uc3Qgc3ByZWFkWCA9IE1hdGgubWF4KDY2LCBtYXRXICogMC40Nik7XG4gICAgY29uc3QgY3JhdGVPZmZzZXRzOiBBcnJheTxbbnVtYmVyLCBudW1iZXJdPiA9IFtcbiAgICAgIFstc3ByZWFkWCAqIDAuODUsIDE2XSxcbiAgICAgIFtzcHJlYWRYICogMC44NSwgMTZdLFxuICAgICAgWy1zcHJlYWRYICogMC45NSwgLTI0XSxcbiAgICAgIFtzcHJlYWRYICogMC45NSwgLTI0XSxcbiAgICAgIC8vIFN1cnBsdXMgb3ZlcmZsb3cgY3JhdGVzIHNwaWxsaW5nIG91dCBhcm91bmQgdGhlIHBsYXphXG4gICAgICBbLXNwcmVhZFggKiAxLjM1LCAzMF0sXG4gICAgICBbc3ByZWFkWCAqIDEuMzUsIDMwXSxcbiAgICAgIFstc3ByZWFkWCAqIDEuMzgsIC04XSxcbiAgICAgIFtzcHJlYWRYICogMS4zOCwgLThdLFxuICAgICAgWy1zcHJlYWRYICogMS4xNSwgNThdLFxuICAgICAgW3NwcmVhZFggKiAxLjE1LCA1OF0sXG4gICAgICBbLXNwcmVhZFggKiAwLjY4LCA1Nl0sXG4gICAgICBbc3ByZWFkWCAqIDAuNjgsIDU2XSxcbiAgICAgIFstc3ByZWFkWCAqIDEuNTUsIDYyXSxcbiAgICAgIFtzcHJlYWRYICogMS41NSwgNjJdLFxuICAgIF07XG4gICAgdGhpcy5jcmF0ZXMuZm9yRWFjaCgoYywgaWR4KSA9PiB7XG4gICAgICBjb25zdCBbb3gsIG95XSA9IGNyYXRlT2Zmc2V0c1tpZHhdO1xuICAgICAgYy5iYXNlWCA9IHRoaXMuY2VudGVyWCArIG94O1xuICAgICAgYy5iYXNlWSA9IHRoaXMuY2VudGVyWSArIG95O1xuICAgICAgYy5zcHJpdGUuc2V0UG9zaXRpb24oYy5iYXNlWCwgYy5iYXNlWSkuc2V0U2NhbGUoY3JhdGVTY2FsZSk7XG4gICAgfSk7XG5cbiAgICAvLyBTY2FsZSBzaG9wcGVycyBwcm9wb3J0aW9uYWxseVxuICAgIGNvbnN0IHNob3BwZXJTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKG1pbkRpbSAvIDIxNTAsIDAuMTQsIDAuMjIpO1xuICAgIHRoaXMuc2hvcHBlcnMuZm9yRWFjaCgocykgPT4ge1xuICAgICAgcy5zcHJpdGUuc2V0U2NhbGUoc2hvcHBlclNjYWxlKTtcbiAgICAgIHMudW1icmVsbGEuc2V0UmFkaXVzKE1hdGgubWF4KDEyLCAyMiAqIChzaG9wcGVyU2NhbGUgLyAwLjE4KSkpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFwcGx5TWV0cmljcyhtOiBNYXJrZXRNZXRyaWNzLCBhbmltYXRlU3RhbGwgPSB0cnVlKTogdm9pZCB7XG4gICAgY29uc3QgcHJldkdvb2QgPSB0aGlzLm1ldHJpY3M/Lmdvb2QuaWQ7XG4gICAgdGhpcy5tZXRyaWNzID0gbTtcbiAgICBpZiAoIXRoaXMuc3RhbGwpIHJldHVybjtcblxuICAgIGlmIChwcmV2R29vZCAhPT0gbS5nb29kLmlkKSB7XG4gICAgICB0aGlzLnN0YWxsLnNldFRleHR1cmUobS5nb29kLnN0YWxsVGV4dHVyZSk7XG4gICAgICBpZiAoYW5pbWF0ZVN0YWxsKSB7XG4gICAgICAgIGNvbnN0IGJhc2VTY2FsZSA9IHRoaXMuc3RhbGwuc2NhbGVYO1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IHRoaXMuc3RhbGwsXG4gICAgICAgICAgc2NhbGVYOiBiYXNlU2NhbGUgKiAxLjEsXG4gICAgICAgICAgc2NhbGVZOiBiYXNlU2NhbGUgKiAxLjEsXG4gICAgICAgICAgZHVyYXRpb246IDExMCxcbiAgICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBSZXNldCBkYXktZW5kIHJvdC9jbGVhcmFuY2UgdmlzdWFsIG9uY2UgdXNlciB0d2Vha3MgY29udHJvbHNcbiAgICBpZiAodGhpcy5yZXNvbHV0aW9uVGltZXIgPD0gMCkge1xuICAgICAgdGhpcy5yZXNvbHV0aW9uTW9kZSA9ICdub25lJztcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZUNyYXRlVmlzaWJpbGl0eSgpO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJEYXlFbmRWaXN1YWwocmVzb2x1dGlvbjogJ2JhbGFuY2VkJyB8ICdzaG9ydGFnZScgfCAncm90JyB8ICdjbGVhcmFuY2UnKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmNyYXRlcy5sZW5ndGgpIHJldHVybjtcbiAgICBpZiAocmVzb2x1dGlvbiA9PT0gJ3JvdCcpIHtcbiAgICAgIHRoaXMucmVzb2x1dGlvbk1vZGUgPSAncm90JztcbiAgICAgIHRoaXMucmVzb2x1dGlvblRpbWVyID0gMy4yO1xuICAgICAgdGhpcy5jcmF0ZXMuZm9yRWFjaCgoYykgPT4ge1xuICAgICAgICBpZiAoYy5zcHJpdGUudmlzaWJsZSAmJiBjLmlzU3VycGx1cykge1xuICAgICAgICAgIGMuc3ByaXRlLnNldEZyYW1lKDIpOyAvLyBSb3R0aW5nIGNyYXRlXG4gICAgICAgICAgdGhpcy5zcGF3bk1vdGVzKGMuYmFzZVgsIGMuYmFzZVkgLSA2LCAweDY1YTMwZCwgNik7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAocmVzb2x1dGlvbiA9PT0gJ2NsZWFyYW5jZScpIHtcbiAgICAgIHRoaXMucmVzb2x1dGlvbk1vZGUgPSAnY2xlYXJhbmNlJztcbiAgICAgIHRoaXMucmVzb2x1dGlvblRpbWVyID0gMy4yO1xuICAgICAgdGhpcy5jcmF0ZXMuZm9yRWFjaCgoYykgPT4ge1xuICAgICAgICBpZiAoYy5zcHJpdGUudmlzaWJsZSAmJiBjLmlzU3VycGx1cykge1xuICAgICAgICAgIGMuc3ByaXRlLnNldEZyYW1lKDEpOyAvLyBDbGVhcmFuY2UgeWVsbG93LXRhZyBjcmF0ZVxuICAgICAgICAgIHRoaXMuc3Bhd25Nb3RlcyhjLmJhc2VYLCBjLmJhc2VZIC0gNiwgMHhmNTllMGIsIDYpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9IGVsc2UgaWYgKHJlc29sdXRpb24gPT09ICdiYWxhbmNlZCcpIHtcbiAgICAgIHRoaXMucmVzb2x1dGlvbk1vZGUgPSAnbm9uZSc7XG4gICAgICB0aGlzLnNwYXduTW90ZXModGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclkgLSAxMiwgMHgxMGI5ODEsIDE0KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduTW90ZXMoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIHRoaXMubW90ZXMucHVzaCh7XG4gICAgICAgIHg6IHggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyNixcbiAgICAgICAgeTogeSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0LFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjQsXG4gICAgICAgIHZ5OiAtMjggLSBNYXRoLnJhbmRvbSgpICogMjgsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDEuMCArIE1hdGgucmFuZG9tKCkgKiAwLjcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzaXplOiAzICsgTWF0aC5yYW5kb20oKSAqIDMsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUNyYXRlVmlzaWJpbGl0eSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubWV0cmljcykgcmV0dXJuO1xuICAgIGNvbnN0IG0gPSB0aGlzLm1ldHJpY3M7XG4gICAgbGV0IHZpc2libGVDb3VudCA9IDQ7XG4gICAgaWYgKG0uaW1iYWxhbmNlVHlwZSA9PT0gJ3Nob3J0YWdlJykge1xuICAgICAgdmlzaWJsZUNvdW50ID0gTWF0aC5tYXgoMSwgTWF0aC5taW4oMywgTWF0aC5yb3VuZChtLnF0eVN1cHBsaWVkIC8gMTgpKSk7XG4gICAgfSBlbHNlIGlmIChtLmltYmFsYW5jZVR5cGUgPT09ICdzdXJwbHVzJykge1xuICAgICAgY29uc3QgZXh0cmEgPSBNYXRoLm1pbigxMCwgTWF0aC5tYXgoMywgTWF0aC5yb3VuZChtLmltYmFsYW5jZUFtb3VudCAvIDYpKSk7XG4gICAgICB2aXNpYmxlQ291bnQgPSA0ICsgZXh0cmE7XG4gICAgfSBlbHNlIHtcbiAgICAgIHZpc2libGVDb3VudCA9IE1hdGgubWF4KDIsIE1hdGgubWluKDUsIE1hdGgucm91bmQobS5xdHlUcmFkZWQgLyAxNCkpKTtcbiAgICB9XG5cbiAgICB0aGlzLmNyYXRlcy5mb3JFYWNoKChjLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHNob3cgPSBpZHggPCB2aXNpYmxlQ291bnQ7XG4gICAgICBjLnNwcml0ZS5zZXRWaXNpYmxlKHNob3cpO1xuICAgICAgaWYgKHNob3cpIHtcbiAgICAgICAgaWYgKHRoaXMucmVzb2x1dGlvbk1vZGUgPT09ICdyb3QnICYmIGMuaXNTdXJwbHVzKSB7XG4gICAgICAgICAgYy5zcHJpdGUuc2V0RnJhbWUoMik7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5yZXNvbHV0aW9uTW9kZSA9PT0gJ2NsZWFyYW5jZScgJiYgYy5pc1N1cnBsdXMpIHtcbiAgICAgICAgICBjLnNwcml0ZS5zZXRGcmFtZSgxKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjLnNwcml0ZS5zZXRGcmFtZSgwKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0U2VjOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAuMDAxLCBkdFNlYykpO1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcblxuICAgIGlmICh0aGlzLnJlc29sdXRpb25UaW1lciA+IDApIHtcbiAgICAgIHRoaXMucmVzb2x1dGlvblRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMucmVzb2x1dGlvblRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5yZXNvbHV0aW9uTW9kZSA9ICdub25lJztcbiAgICAgICAgdGhpcy51cGRhdGVDcmF0ZVZpc2liaWxpdHkoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCB3ID0gTWF0aC5tYXgoMjAwLCB0aGlzLnNjYWxlLndpZHRoKTtcbiAgICBjb25zdCBoID0gTWF0aC5tYXgoMTgwLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgY29uc3QgbSA9IHRoaXMubWV0cmljcztcblxuICAgIC8vIDEuIFB1bHNpbmcgd2FybmluZyByaW5nIGFyb3VuZCBzdGFsbCBkdXJpbmcgbWFya2V0IGltYmFsYW5jZVxuICAgIHRoaXMud2FybmluZ1JpbmcuY2xlYXIoKTtcbiAgICBpZiAobSAmJiBtLmltYmFsYW5jZVR5cGUgIT09ICdiYWxhbmNlZCcpIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNi41KTtcbiAgICAgIGNvbnN0IGNvbG9yID0gbS5pbWJhbGFuY2VUeXBlID09PSAnc2hvcnRhZ2UnID8gMHhlZjQ0NDQgOiAweGVhNTgwYztcbiAgICAgIGNvbnN0IHJhZGl1cyA9IE1hdGgubWluKHcsIGgpICogKDAuMjQgKyBwdWxzZSAqIDAuMDMpO1xuICAgICAgdGhpcy53YXJuaW5nUmluZy5saW5lU3R5bGUoNSwgY29sb3IsIDAuMzUgKyBwdWxzZSAqIDAuNDUpO1xuICAgICAgdGhpcy53YXJuaW5nUmluZy5zdHJva2VDaXJjbGUodGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclksIHJhZGl1cyk7XG4gICAgfVxuXG4gICAgLy8gMi4gVXBkYXRlIFNob3BwZXJzIChxdWV1ZSBkdXJpbmcgc2hvcnRhZ2UsIHNwYXJzZSBkdXJpbmcgc3VycGx1cywgc3RlYWR5IGZsb3cgYXQgZXF1aWxpYnJpdW0pXG4gICAgY29uc3QgaXNSYWluID0gbT8uc2hvY2sgPT09ICdyYWluc3Rvcm0nO1xuICAgIGNvbnN0IGlzQ3JhemUgPSBtPy5zaG9jayA9PT0gJ2NyYXplJztcbiAgICBjb25zdCBhY3RpdmVTaG9wcGVycyA9XG4gICAgICBtPy5pbWJhbGFuY2VUeXBlID09PSAnc2hvcnRhZ2UnXG4gICAgICAgID8gMTRcbiAgICAgICAgOiBtPy5pbWJhbGFuY2VUeXBlID09PSAnc3VycGx1cydcbiAgICAgICAgICA/IDVcbiAgICAgICAgICA6IGlzQ3JhemVcbiAgICAgICAgICAgID8gMTJcbiAgICAgICAgICAgIDogODtcblxuICAgIGNvbnN0IHF1ZXVlU3RhcnRZID0gdGhpcy5jZW50ZXJZICsgTWF0aC5taW4odywgaCkgKiAwLjE2O1xuICAgIGNvbnN0IHF1ZXVlU3RlcCA9IE1hdGgubWF4KDIyLCBNYXRoLm1pbigzNCwgaCAqIDAuMDc1KSk7XG5cbiAgICB0aGlzLnNob3BwZXJzLmZvckVhY2goKHMsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgYWN0aXZlID0gaWR4IDwgYWN0aXZlU2hvcHBlcnM7XG4gICAgICBzLnNwcml0ZS5zZXRWaXNpYmxlKGFjdGl2ZSk7XG4gICAgICBpZiAoIWFjdGl2ZSkge1xuICAgICAgICBzLnVtYnJlbGxhLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICBzLmJ1YmJsZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAobT8uaW1iYWxhbmNlVHlwZSA9PT0gJ3Nob3J0YWdlJykge1xuICAgICAgICAvLyBXaW5kaW5nIHF1ZXVlIG91dCB0aGUgZG9vciFcbiAgICAgICAgY29uc3Qgcm93ID0gTWF0aC5mbG9vcihpZHggLyA1KTtcbiAgICAgICAgY29uc3QgY29sID0gaWR4ICUgNTtcbiAgICAgICAgY29uc3QgZGlyID0gcm93ICUgMiA9PT0gMCA/IDEgOiAtMTtcbiAgICAgICAgY29uc3Qgb2Zmc2V0WCA9IChjb2wgLSAyKSAqIHF1ZXVlU3RlcCAqIDAuOTUgKiBkaXI7XG4gICAgICAgIHMudGFyZ2V0WCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuY2VudGVyWCArIG9mZnNldFgsIDM0LCB3IC0gMzQpO1xuICAgICAgICBzLnRhcmdldFkgPSBQaGFzZXIuTWF0aC5DbGFtcChxdWV1ZVN0YXJ0WSArIHJvdyAqIHF1ZXVlU3RlcCwgcXVldWVTdGFydFksIGggLSA2OCk7XG4gICAgICAgIHMucm9sZSA9ICdxdWV1ZSc7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBTbW9vdGggbWFya2V0IGJyb3dzaW5nICYgYnV5aW5nIGN5Y2xlXG4gICAgICAgIHMudGltZXIgLT0gZHQ7XG4gICAgICAgIGlmIChzLnRpbWVyIDw9IDApIHtcbiAgICAgICAgICBpZiAocy5yb2xlID09PSAnYnJvd3NlJykge1xuICAgICAgICAgICAgcy5yb2xlID0gJ2xlYXZlJztcbiAgICAgICAgICAgIHMudGFyZ2V0WCA9IGlkeCAlIDIgPT09IDAgPyAtMzAgOiB3ICsgMzA7XG4gICAgICAgICAgICBzLnRhcmdldFkgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmNlbnRlclkgKyA0MCArIChpZHggJSA0KSAqIDI4LCA3MCwgaCAtIDY0KTtcbiAgICAgICAgICAgIHMudGltZXIgPSAyLjYgKyAoaWR4ICUgMykgKiAwLjY7XG4gICAgICAgICAgICBpZiAobT8uaW1iYWxhbmNlVHlwZSA9PT0gJ3N1cnBsdXMnKSB7XG4gICAgICAgICAgICAgIHMuYnViYmxlLnNldFRleHQoJ1RvbyBwcmljZXkhJykuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHMuYnViYmxlLnNldFRleHQoJ0dyZWF0IGRlYWwhJykuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgcy5yb2xlID0gJ2Jyb3dzZSc7XG4gICAgICAgICAgICBjb25zdCBhbmdsZSA9IChpZHggLyBNYXRoLm1heCgxLCBhY3RpdmVTaG9wcGVycykpICogTWF0aC5QSSAqIDEuMSArIDAuMjU7XG4gICAgICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5taW4odywgaCkgKiAwLjIgKyAoaWR4ICUgMykgKiAxNDtcbiAgICAgICAgICAgIHMudGFyZ2V0WCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuY2VudGVyWCArIE1hdGguY29zKGFuZ2xlKSAqIGRpc3QsIDQwLCB3IC0gNDApO1xuICAgICAgICAgICAgcy50YXJnZXRZID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5jZW50ZXJZICsgTWF0aC5zaW4oYW5nbGUpICogZGlzdCAqIDAuNyArIDE2LCA3NSwgaCAtIDY4KTtcbiAgICAgICAgICAgIHMudGltZXIgPSAyLjQgKyAoaWR4ICUgNCkgKiAwLjc7XG4gICAgICAgICAgICBzLmJ1YmJsZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gTW92ZSB0b3dhcmQgdGFyZ2V0XG4gICAgICBjb25zdCBkeCA9IHMudGFyZ2V0WCAtIHMuc3ByaXRlLng7XG4gICAgICBjb25zdCBkeSA9IHMudGFyZ2V0WSAtIHMuc3ByaXRlLnk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgaWYgKGRpc3QgPiAzKSB7XG4gICAgICAgIGNvbnN0IHN0ZXAgPSBNYXRoLm1pbihkaXN0LCBzLnNwZWVkICogZHQpO1xuICAgICAgICBzLnNwcml0ZS54ICs9IChkeCAvIGRpc3QpICogc3RlcDtcbiAgICAgICAgcy5zcHJpdGUueSArPSAoZHkgLyBkaXN0KSAqIHN0ZXA7XG4gICAgICAgIC8vIENoZWVyZnVsIHdhbGtpbmcgYm9iXG4gICAgICAgIHMuc3ByaXRlLnJvdGF0aW9uID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogOSArIHMucGhhc2UpICogMC4xO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gUXVldWUgaW1wYXRpZW5jZSB3aWdnbGVcbiAgICAgICAgcy5zcHJpdGUucm90YXRpb24gPVxuICAgICAgICAgIHMucm9sZSA9PT0gJ3F1ZXVlJyA/IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDcgKyBzLnBoYXNlKSAqIDAuMDggOiAwO1xuICAgICAgfVxuXG4gICAgICAvLyBXcmFwIG9mZi1zY3JlZW4gc2hvcHBlcnMgYmFjayBpbiBzbW9vdGhseVxuICAgICAgaWYgKHMuc3ByaXRlLnggPCAtMzYgfHwgcy5zcHJpdGUueCA+IHcgKyAzNikge1xuICAgICAgICBzLnNwcml0ZS54ID0gcy5zcHJpdGUueCA8IDAgPyB3ICsgMjQgOiAtMjQ7XG4gICAgICB9XG5cbiAgICAgIC8vIFJhaW4gdW1icmVsbGFcbiAgICAgIHMudW1icmVsbGEuc2V0VmlzaWJsZShCb29sZWFuKGlzUmFpbikpO1xuICAgICAgaWYgKGlzUmFpbikge1xuICAgICAgICBzLnVtYnJlbGxhLnNldFBvc2l0aW9uKHMuc3ByaXRlLngsIHMuc3ByaXRlLnkgLSA2KTtcbiAgICAgIH1cblxuICAgICAgLy8gU2hvcnRhZ2UgcXVldWUgYnViYmxlcyBvbiBmaXJzdCBmZXcgd2FpdGluZyBzaG9wcGVyc1xuICAgICAgaWYgKG0/LmltYmFsYW5jZVR5cGUgPT09ICdzaG9ydGFnZScpIHtcbiAgICAgICAgY29uc3Qgc2hvd1EgPSBpZHggJSA0ID09PSAwICYmIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDEuOCArIGlkeCkgPiAwLjE1O1xuICAgICAgICBzLmJ1YmJsZS5zZXRWaXNpYmxlKHNob3dRKTtcbiAgICAgICAgaWYgKHNob3dRKSB7XG4gICAgICAgICAgcy5idWJibGUuc2V0VGV4dChpZHggPT09IDAgPyAnU29sZCBvdXQ/IScgOiAnTG9uZyBsaW5lIScpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAocy5idWJibGUudmlzaWJsZSkge1xuICAgICAgICBzLmJ1YmJsZS5zZXRQb3NpdGlvbihzLnNwcml0ZS54LCBzLnNwcml0ZS55IC0gMjIpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gMy4gV2VhdGhlciAmIFNob2NrIFZGWFxuICAgIHRoaXMud2VhdGhlck92ZXJsYXkuY2xlYXIoKTtcbiAgICB0aGlzLmZ4R3JhcGhpY3MuY2xlYXIoKTtcblxuICAgIGlmIChpc1JhaW4pIHtcbiAgICAgIHRoaXMud2VhdGhlck92ZXJsYXkuZmlsbFN0eWxlKDB4MWUzYTVmLCAwLjIyKTtcbiAgICAgIHRoaXMud2VhdGhlck92ZXJsYXkuZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAgIHRoaXMuZnhHcmFwaGljcy5saW5lU3R5bGUoMS44LCAweGM3ZTZmZiwgMC43Mik7XG4gICAgICBmb3IgKGNvbnN0IGRyb3Agb2YgdGhpcy5yYWluRHJvcHMpIHtcbiAgICAgICAgZHJvcC54IC09IGRyb3Auc3BlZWQgKiAwLjI0ICogZHQ7XG4gICAgICAgIGRyb3AueSArPSBkcm9wLnNwZWVkICogZHQ7XG4gICAgICAgIGlmIChkcm9wLnkgPiBoKSB7XG4gICAgICAgICAgZHJvcC55ID0gLTE1O1xuICAgICAgICAgIGRyb3AueCA9IE1hdGgucmFuZG9tKCkgKiAodyArIDgwKTtcbiAgICAgICAgfVxuICAgICAgICBpZiAoZHJvcC54IDwgLTIwKSBkcm9wLnggPSB3ICsgMjA7XG4gICAgICAgIHRoaXMuZnhHcmFwaGljcy5saW5lQmV0d2Vlbihkcm9wLngsIGRyb3AueSwgZHJvcC54IC0gZHJvcC5sZW4gKiAwLjI0LCBkcm9wLnkgKyBkcm9wLmxlbik7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChtPy5zaG9jayA9PT0gJ2hhcnZlc3QnKSB7XG4gICAgICAvLyBXYXJtIHN1bmxpdCBoYXJ2ZXN0IGdsb3dcbiAgICAgIHRoaXMud2VhdGhlck92ZXJsYXkuZmlsbFN0eWxlKDB4ZmJiZjI0LCAwLjEyKTtcbiAgICAgIHRoaXMud2VhdGhlck92ZXJsYXkuZmlsbFJlY3QoMCwgMCwgdywgaCk7XG4gICAgICBpZiAoTWF0aC5yYW5kb20oKSA8IGR0ICogNSkge1xuICAgICAgICB0aGlzLnNwYXduTW90ZXMoTWF0aC5yYW5kb20oKSAqIHcsIGggKiAwLjc1LCAweGY1OWUwYiwgMSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChpc0NyYXplKSB7XG4gICAgICAvLyBIeXBlIHNwYXJrbGVzIGFyb3VuZCBzdGFsbFxuICAgICAgaWYgKE1hdGgucmFuZG9tKCkgPCBkdCAqIDgpIHtcbiAgICAgICAgdGhpcy5zcGF3bk1vdGVzKFxuICAgICAgICAgIHRoaXMuY2VudGVyWCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0MCxcbiAgICAgICAgICB0aGlzLmNlbnRlclkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA4MCxcbiAgICAgICAgICBNYXRoLnJhbmRvbSgpID4gMC41ID8gMHhmNDNmNWUgOiAweGY1OWUwYixcbiAgICAgICAgICAxLFxuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIEZsb2F0aW5nIHBhcnRpY2xlIG1vdGVzIChzdGluayBwdWZmcywgY2xlYXJhbmNlIHNwYXJrbGVzLCBjcmF6ZSBoZWFydHMpXG4gICAgZm9yIChsZXQgaSA9IHRoaXMubW90ZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHB0ID0gdGhpcy5tb3Rlc1tpXTtcbiAgICAgIHB0LmxpZmUgKz0gZHQ7XG4gICAgICBpZiAocHQubGlmZSA+PSBwdC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMubW90ZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHB0LnggKz0gcHQudnggKiBkdDtcbiAgICAgIHB0LnkgKz0gcHQudnkgKiBkdDtcbiAgICAgIGNvbnN0IGFscGhhID0gMSAtIHB0LmxpZmUgLyBwdC5tYXhMaWZlO1xuICAgICAgdGhpcy5meEdyYXBoaWNzLmZpbGxTdHlsZShwdC5jb2xvciwgYWxwaGEgKiAwLjg1KTtcbiAgICAgIHRoaXMuZnhHcmFwaGljcy5maWxsQ2lyY2xlKHB0LngsIHB0LnksIHB0LnNpemUgKiAoMC43ICsgYWxwaGEgKiAwLjQpKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGRlbHRhIC8gMTAwMCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7XG4gIERheVJlcG9ydCxcbiAgR29vZENvbmZpZyxcbiAgR29vZElkLFxuICBJbWJhbGFuY2VUeXBlLFxuICBNYXJrZXRNZXRyaWNzLFxuICBQb2xpY3lNb2RlLFxuICBTaG9ja0lkLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEdPT0RTOiBSZWNvcmQ8R29vZElkLCBHb29kQ29uZmlnPiA9IHtcbiAgc3RyYXdiZXJyaWVzOiB7XG4gICAgaWQ6ICdzdHJhd2JlcnJpZXMnLFxuICAgIG5hbWU6ICdHb3VybWV0IFN0cmF3YmVycmllcycsXG4gICAgc2hvcnROYW1lOiAnU3RyYXdiZXJyaWVzJyxcbiAgICBpY29uOiAnXHVEODNDXHVERjUzJyxcbiAgICBlbGFzdGljaXR5OiAnZWxhc3RpYycsXG4gICAgZWxhc3RpY2l0eUxhYmVsOiAnRWxhc3RpYyBHb29kJyxcbiAgICBzdGFsbFRleHR1cmU6ICdzdGFsbF9zdHJhd2JlcnJpZXMnLFxuICAgIHVuaXRMYWJlbDogJ2Jhc2tldHMnLFxuICAgIHBlcmlzaGFibGU6ICdyb3QnLFxuICAgIC8vIEZsYXQgZGVtYW5kIChlbGFzdGljOiBzbWFsbCBwcmljZSByaXNlIC0+IGJpZyBkcm9wIGluIGJ1eWluZyEpXG4gICAgYVM6IDIuMCxcbiAgICBiUzogMC4xMixcbiAgICBhRDogMTIuMCxcbiAgICBiRDogMC4wOCxcbiAgICBtYXhQcmljZTogMTgsXG4gICAgbWF4UXR5OiAxMDAsXG4gICAgcHJpY2VTdGVwOiAwLjUsXG4gICAgcHJpY2VQcmVmaXg6ICckJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ0dvdXJtZXQgZnJ1aXQgaXMgZWxhc3RpYzogc2hvcHBlcnMgaGF2ZSBsb3RzIG9mIHN1YnN0aXR1dGVzIChsaWtlIGFwcGxlcyBvciBwZWFjaGVzKSwgc28gcmFpc2luZyBwcmljZXMgc2hhcnBseSByZWR1Y2VzIHNhbGVzLCBhbmQgdW5zb2xkIGJhc2tldHMgc3BvaWwgZmFzdCEnLFxuICAgIHNob2Nrczoge1xuICAgICAgbm9ybWFsOiB7IHN1cHBseVNoaWZ0OiAwLCBkZW1hbmRTaGlmdDogMCwgbm90ZTogJ0NsZWFyIHN1bm55IG1vcm5pbmcgYXQgdGhlIGZhcm1lcnMgbWFya2V0LicgfSxcbiAgICAgIHJhaW5zdG9ybToge1xuICAgICAgICBzdXBwbHlTaGlmdDogLTIwLFxuICAgICAgICBkZW1hbmRTaGlmdDogLTgsXG4gICAgICAgIG5vdGU6ICdSYWluc3Rvcm0gZGVsYXlzIGJlcnJ5IHRydWNrcyAoU3VwcGx5IHNoaWZ0cyBsZWZ0KSBhbmQga2VlcHMgY2FzdWFsIGJyb3dzZXJzIGhvbWUuJyxcbiAgICAgIH0sXG4gICAgICBjcmF6ZToge1xuICAgICAgICBzdXBwbHlTaGlmdDogMCxcbiAgICAgICAgZGVtYW5kU2hpZnQ6IDI2LFxuICAgICAgICBub3RlOiAnVmlyYWwgc3RyYXdiZXJyeSBzaG9ydGNha2UgcmVjaXBlISBEZW1hbmQgc3VyZ2VzIHJpZ2h0LicsXG4gICAgICB9LFxuICAgICAgaGFydmVzdDoge1xuICAgICAgICBzdXBwbHlTaGlmdDogMjgsXG4gICAgICAgIGRlbWFuZFNoaWZ0OiAwLFxuICAgICAgICBub3RlOiAnQnVtcGVyIGhhcnZlc3QgZmxvb2RzIHRoZSBwbGF6YSB3aXRoIGV4dHJhIGJhc2tldHMgKFN1cHBseSBzaGlmdHMgcmlnaHQpLicsXG4gICAgICB9LFxuICAgIH0sXG4gIH0sXG4gIGNpbmVtYToge1xuICAgIGlkOiAnY2luZW1hJyxcbiAgICBuYW1lOiAnQ2luZW1hIFRpY2tldHMnLFxuICAgIHNob3J0TmFtZTogJ0NpbmVtYScsXG4gICAgaWNvbjogJ1x1RDgzQ1x1REZBQycsXG4gICAgZWxhc3RpY2l0eTogJ2VsYXN0aWMnLFxuICAgIGVsYXN0aWNpdHlMYWJlbDogJ0VsYXN0aWMgR29vZCcsXG4gICAgc3RhbGxUZXh0dXJlOiAnc3RhbGxfY2luZW1hJyxcbiAgICB1bml0TGFiZWw6ICd0aWNrZXRzJyxcbiAgICBwZXJpc2hhYmxlOiAnY2xlYXJhbmNlJyxcbiAgICAvLyBFbGFzdGljIGxlaXN1cmUgZ29vZFxuICAgIGFTOiAzLjAsXG4gICAgYlM6IDAuMTQsXG4gICAgYUQ6IDE1LjUsXG4gICAgYkQ6IDAuMTEsXG4gICAgbWF4UHJpY2U6IDIyLFxuICAgIG1heFF0eTogMTAwLFxuICAgIHByaWNlU3RlcDogMC41LFxuICAgIHByaWNlUHJlZml4OiAnJCcsXG4gICAgcmVhbFdvcmxkTm90ZTpcbiAgICAgICdNb3ZpZSB0aWNrZXRzIGFyZSBlbGFzdGljOiBmYW1pbGllcyBjYW4gZWFzaWx5IHN0cmVhbSBhdCBob21lIGluc3RlYWQgaWYgdGlja2V0IHByaWNlcyBqdW1wLCBzbyB0aGVhdGVycyBvZnRlbiBydW4gbWF0aW5lZSBjbGVhcmFuY2UgZGlzY291bnRzIHRvIGZpbGwgZW1wdHkgc2VhdHMuJyxcbiAgICBzaG9ja3M6IHtcbiAgICAgIG5vcm1hbDogeyBzdXBwbHlTaGlmdDogMCwgZGVtYW5kU2hpZnQ6IDAsIG5vdGU6ICdSZWd1bGFyIG5laWdoYm9yaG9vZCBzaG93dGltZXMuJyB9LFxuICAgICAgcmFpbnN0b3JtOiB7XG4gICAgICAgIHN1cHBseVNoaWZ0OiAwLFxuICAgICAgICBkZW1hbmRTaGlmdDogMjQsXG4gICAgICAgIG5vdGU6ICdTdWRkZW4gcmFpbnN0b3JtIGRyaXZlcyBmYW1pbGllcyBpbmRvb3JzIHRvIHRoZSBjaW5lbWEgKERlbWFuZCBzaGlmdHMgcmlnaHQpIScsXG4gICAgICB9LFxuICAgICAgY3JhemU6IHtcbiAgICAgICAgc3VwcGx5U2hpZnQ6IDAsXG4gICAgICAgIGRlbWFuZFNoaWZ0OiAzMCxcbiAgICAgICAgbm90ZTogJ0Jsb2NrYnVzdGVyIG9wZW5pbmcgd2Vla2VuZCBzcGFya3MgYSBodWdlIHRpY2tldCBjcmF6ZSAoRGVtYW5kIHNoaWZ0cyByaWdodCkhJyxcbiAgICAgIH0sXG4gICAgICBoYXJ2ZXN0OiB7XG4gICAgICAgIHN1cHBseVNoaWZ0OiAyNixcbiAgICAgICAgZGVtYW5kU2hpZnQ6IDAsXG4gICAgICAgIG5vdGU6ICdOZXcgZXh0cmEgc2NyZWVuaW5nIHJvb21zIG9wZW4gdXAgKFN1cHBseSBzaGlmdHMgcmlnaHQpLicsXG4gICAgICB9LFxuICAgIH0sXG4gIH0sXG4gIGluc3VsaW46IHtcbiAgICBpZDogJ2luc3VsaW4nLFxuICAgIG5hbWU6ICdJbnN1bGluIFZpYWxzJyxcbiAgICBzaG9ydE5hbWU6ICdJbnN1bGluJyxcbiAgICBpY29uOiAnXHVEODNEXHVEQzhBJyxcbiAgICBlbGFzdGljaXR5OiAnaW5lbGFzdGljJyxcbiAgICBlbGFzdGljaXR5TGFiZWw6ICdJbmVsYXN0aWMgRXNzZW50aWFsJyxcbiAgICBzdGFsbFRleHR1cmU6ICdzdGFsbF9waGFybWFjeScsXG4gICAgdW5pdExhYmVsOiAndmlhbHMnLFxuICAgIHBlcmlzaGFibGU6ICdjbGVhcmFuY2UnLFxuICAgIC8vIFZlcnkgc3RlZXAgZGVtYW5kIGN1cnZlISBCdXllcnMgbmVlZCBpdCByZWdhcmRsZXNzIG9mIHByaWNlLlxuICAgIGFTOiAxMC4wLFxuICAgIGJTOiAwLjQ1LFxuICAgIGFEOiA5Mi4wLFxuICAgIGJEOiAxLjI1LFxuICAgIG1heFByaWNlOiAxMDAsXG4gICAgbWF4UXR5OiAxMDAsXG4gICAgcHJpY2VTdGVwOiAyLFxuICAgIHByaWNlUHJlZml4OiAnJCcsXG4gICAgcmVhbFdvcmxkTm90ZTpcbiAgICAgICdMaWZlLXNhdmluZyBtZWRpY2luZSBpcyBoaWdobHkgaW5lbGFzdGljOiBwYXRpZW50cyBtdXN0IGJ1eSBpdCBldmVuIGF0IHN0ZWVwIHByaWNlcy4gQSBwb29ybHkgZGVzaWduZWQgcHJpY2UgY2FwIHdpdGhvdXQgZXh0cmEgc3VwcGx5IGNhbiB0cmlnZ2VyIGRhbmdlcm91cyBwaGFybWFjeSBzaG9ydGFnZXMuJyxcbiAgICBzaG9ja3M6IHtcbiAgICAgIG5vcm1hbDogeyBzdXBwbHlTaGlmdDogMCwgZGVtYW5kU2hpZnQ6IDAsIG5vdGU6ICdTdGVhZHkgY2xpbmljIHN1cHBseSBhbmQgcGF0aWVudCByZWZpbGxzLicgfSxcbiAgICAgIHJhaW5zdG9ybToge1xuICAgICAgICBzdXBwbHlTaGlmdDogLTE2LFxuICAgICAgICBkZW1hbmRTaGlmdDogMCxcbiAgICAgICAgbm90ZTogJ1N0b3JtIHNsb3dzIHJlZnJpZ2VyYXRlZCBkZWxpdmVyeSB2YW5zIChTdXBwbHkgc2hpZnRzIGxlZnQpIHdoaWxlIHBhdGllbnRzIHN0aWxsIG5lZWQgcmVmaWxscy4nLFxuICAgICAgfSxcbiAgICAgIGNyYXplOiB7XG4gICAgICAgIHN1cHBseVNoaWZ0OiAwLFxuICAgICAgICBkZW1hbmRTaGlmdDogMTQsXG4gICAgICAgIG5vdGU6ICdNb3JlIG5ldyBuZWlnaGJvcmhvb2QgcmVzaWRlbnRzIHJlZ2lzdGVyIGF0IHRoZSBwaGFybWFjeSAoRGVtYW5kIHNoaWZ0cyByaWdodCkuJyxcbiAgICAgIH0sXG4gICAgICBoYXJ2ZXN0OiB7XG4gICAgICAgIHN1cHBseVNoaWZ0OiAyMixcbiAgICAgICAgZGVtYW5kU2hpZnQ6IDAsXG4gICAgICAgIG5vdGU6ICdOZXcgbG9jYWwgbGFiIGV4cGFuZHMgcHJvZHVjdGlvbiBjYXBhY2l0eSAoU3VwcGx5IHNoaWZ0cyByaWdodCksIGxvd2VyaW5nIHByaWNlcyEnLFxuICAgICAgfSxcbiAgICB9LFxuICB9LFxuICBob3VzaW5nOiB7XG4gICAgaWQ6ICdob3VzaW5nJyxcbiAgICBuYW1lOiAnQ296eSBBcGFydG1lbnRzJyxcbiAgICBzaG9ydE5hbWU6ICdIb3VzaW5nJyxcbiAgICBpY29uOiAnXHVEODNDXHVERkUwJyxcbiAgICBlbGFzdGljaXR5OiAnaW5lbGFzdGljJyxcbiAgICBlbGFzdGljaXR5TGFiZWw6ICdJbmVsYXN0aWMgRXNzZW50aWFsJyxcbiAgICBzdGFsbFRleHR1cmU6ICdzdGFsbF9ob3VzaW5nJyxcbiAgICB1bml0TGFiZWw6ICd1bml0cycsXG4gICAgcGVyaXNoYWJsZTogJ2NsZWFyYW5jZScsXG4gICAgLy8gU3RlZXAgc3VwcGx5IChoYXJkIHRvIGJ1aWxkIGFwYXJ0bWVudHMgZmFzdCkgKyBzdGVlcCBkZW1hbmQgKGV2ZXJ5b25lIG5lZWRzIHNoZWx0ZXIpXG4gICAgYVM6IDMwMCxcbiAgICBiUzogMTYsXG4gICAgYUQ6IDIyMDAsXG4gICAgYkQ6IDIyLFxuICAgIG1heFByaWNlOiAyNDAwLFxuICAgIG1heFF0eTogMTAwLFxuICAgIHByaWNlU3RlcDogNTAsXG4gICAgcHJpY2VQcmVmaXg6ICckJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ05laWdoYm9yaG9vZCBob3VzaW5nIGlzIGluZWxhc3RpYyBpbiB0aGUgc2hvcnQgcnVuOiBidWlsZGluZ3MgdGFrZSB5ZWFycyB0byBjb25zdHJ1Y3QsIGFuZCBmYW1pbGllcyBuZWVkIHNoZWx0ZXIuIFJlbnQgY2VpbGluZ3MgYmVsb3cgZXF1aWxpYnJpdW0gY3JlYXRlIGxvbmcgd2FpdGluZyBsaXN0cy4nLFxuICAgIHNob2Nrczoge1xuICAgICAgbm9ybWFsOiB7IHN1cHBseVNoaWZ0OiAwLCBkZW1hbmRTaGlmdDogMCwgbm90ZTogJ0JhbGFuY2VkIG5laWdoYm9yaG9vZCByZW50YWwgbWFya2V0LicgfSxcbiAgICAgIHJhaW5zdG9ybToge1xuICAgICAgICBzdXBwbHlTaGlmdDogLTEyLFxuICAgICAgICBkZW1hbmRTaGlmdDogMCxcbiAgICAgICAgbm90ZTogJ1N0b3JtIHJvb2YgZGFtYWdlIHRha2VzIHNldmVyYWwgYXBhcnRtZW50cyBvZmYgdGhlIG1hcmtldCBmb3IgcmVwYWlycyAoU3VwcGx5IHNoaWZ0cyBsZWZ0KS4nLFxuICAgICAgfSxcbiAgICAgIGNyYXplOiB7XG4gICAgICAgIHN1cHBseVNoaWZ0OiAwLFxuICAgICAgICBkZW1hbmRTaGlmdDogMTgsXG4gICAgICAgIG5vdGU6ICdOZXcgdHJhbnNpdCBzdGF0aW9uIG1ha2VzIHRoZSBwbGF6YSB0cmVuZHkhIE1vcmUgcmVudGVycyBhcHBseSAoRGVtYW5kIHNoaWZ0cyByaWdodCkuJyxcbiAgICAgIH0sXG4gICAgICBoYXJ2ZXN0OiB7XG4gICAgICAgIHN1cHBseVNoaWZ0OiAyMCxcbiAgICAgICAgZGVtYW5kU2hpZnQ6IDAsXG4gICAgICAgIG5vdGU6ICdOZXcgdG93bmhvdXNlcyBmaW5pc2ggY29uc3RydWN0aW9uIChTdXBwbHkgc2hpZnRzIHJpZ2h0KSwgZWFzaW5nIHJlbnRzIScsXG4gICAgICB9LFxuICAgIH0sXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgR09PRF9PUkRFUjogR29vZElkW10gPSBbJ3N0cmF3YmVycmllcycsICdjaW5lbWEnLCAnaW5zdWxpbicsICdob3VzaW5nJ107XG5cbmV4cG9ydCBjb25zdCBTSE9DS19MQUJFTFM6IFJlY29yZDxTaG9ja0lkLCB7IGljb246IHN0cmluZzsgbmFtZTogc3RyaW5nIH0+ID0ge1xuICBub3JtYWw6IHsgaWNvbjogJ1x1MjYwMFx1RkUwRicsIG5hbWU6ICdTdW5ueSBOb3JtYWwnIH0sXG4gIHJhaW5zdG9ybTogeyBpY29uOiAnXHVEODNDXHVERjI3XHVGRTBGJywgbmFtZTogJ1JhaW5zdG9ybScgfSxcbiAgY3JhemU6IHsgaWNvbjogJ1x1RDgzRFx1REQyNScsIG5hbWU6ICdUcmVuZHkgQ3JhemUnIH0sXG4gIGhhcnZlc3Q6IHsgaWNvbjogJ1x1RDgzQ1x1REYzRScsIG5hbWU6ICdCdW1wZXIgU3VwcGx5JyB9LFxufTtcblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdFByaWNlKHByaWNlOiBudW1iZXIsIGdvb2Q6IEdvb2RDb25maWcpOiBzdHJpbmcge1xuICBpZiAoZ29vZC5wcmljZVN0ZXAgPj0gMSkge1xuICAgIHJldHVybiBgJHtnb29kLnByaWNlUHJlZml4fSR7TWF0aC5yb3VuZChwcmljZSkudG9Mb2NhbGVTdHJpbmcoJ2VuLVVTJyl9YDtcbiAgfVxuICByZXR1cm4gYCR7Z29vZC5wcmljZVByZWZpeH0ke3ByaWNlLnRvRml4ZWQoMil9YDtcbn1cblxuZnVuY3Rpb24gY2xhbXAodjogbnVtYmVyLCBtaW46IG51bWJlciwgbWF4OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5tYXgobWluLCBNYXRoLm1pbihtYXgsIHYpKTtcbn1cblxuLyoqXG4gKiBDb21wdXRlIGxpdmUgbWljcm9lY29ub21pY3MgZXF1aWxpYnJpdW0sIHNob3J0YWdlL3N1cnBsdXMsIGFuZCBEZWFkd2VpZ2h0IExvc3MuXG4gKiBTaGlmdGluZyBzdXBwbHkgaG9yaXpvbnRhbGx5IGJ5IGRRcyBzaGlmdHMgUC1pbnRlcmNlcHQgYnkgLWJTICogZFFzLlxuICogU2hpZnRpbmcgZGVtYW5kIGhvcml6b250YWxseSBieSBkUWQgc2hpZnRzIFAtaW50ZXJjZXB0IGJ5ICtiRCAqIGRRZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVNYXJrZXRNZXRyaWNzKFxuICBnb29kSWQ6IEdvb2RJZCxcbiAgc2hvY2s6IFNob2NrSWQsXG4gIHBvbGljeTogUG9saWN5TW9kZSxcbiAgY29udHJvbGxlZFByaWNlOiBudW1iZXIsXG4pOiBNYXJrZXRNZXRyaWNzIHtcbiAgY29uc3QgZ29vZCA9IEdPT0RTW2dvb2RJZF07XG4gIGNvbnN0IGVmZmVjdCA9IGdvb2Quc2hvY2tzW3Nob2NrXTtcblxuICBjb25zdCBiYXNlRXFRdHkgPSBjbGFtcCgoZ29vZC5hRCAtIGdvb2QuYVMpIC8gKGdvb2QuYlMgKyBnb29kLmJEKSwgNSwgZ29vZC5tYXhRdHkgLSA1KTtcbiAgY29uc3QgYmFzZUVxUHJpY2UgPSBjbGFtcChnb29kLmFTICsgZ29vZC5iUyAqIGJhc2VFcVF0eSwgZ29vZC5wcmljZVN0ZXAsIGdvb2QubWF4UHJpY2UgLSBnb29kLnByaWNlU3RlcCk7XG5cbiAgY29uc3QgYVMgPSBnb29kLmFTIC0gZ29vZC5iUyAqIGVmZmVjdC5zdXBwbHlTaGlmdDtcbiAgY29uc3QgYUQgPSBnb29kLmFEICsgZ29vZC5iRCAqIGVmZmVjdC5kZW1hbmRTaGlmdDtcblxuICBjb25zdCBlcVF0eSA9IGNsYW1wKChhRCAtIGFTKSAvIChnb29kLmJTICsgZ29vZC5iRCksIDYsIGdvb2QubWF4UXR5IC0gNCk7XG4gIGNvbnN0IGVxUHJpY2UgPSBjbGFtcChhUyArIGdvb2QuYlMgKiBlcVF0eSwgZ29vZC5wcmljZVN0ZXAsIGdvb2QubWF4UHJpY2UgLSBnb29kLnByaWNlU3RlcCk7XG5cbiAgbGV0IGFjdGl2ZVByaWNlID0gZXFQcmljZTtcbiAgbGV0IGlzQmluZGluZyA9IGZhbHNlO1xuXG4gIGlmIChwb2xpY3kgPT09ICdjZWlsaW5nJykge1xuICAgIGlmIChjb250cm9sbGVkUHJpY2UgPCBlcVByaWNlIC0gZ29vZC5wcmljZVN0ZXAgKiAwLjI1KSB7XG4gICAgICBhY3RpdmVQcmljZSA9IGNsYW1wKGNvbnRyb2xsZWRQcmljZSwgZ29vZC5wcmljZVN0ZXAsIGdvb2QubWF4UHJpY2UpO1xuICAgICAgaXNCaW5kaW5nID0gdHJ1ZTtcbiAgICB9IGVsc2Uge1xuICAgICAgYWN0aXZlUHJpY2UgPSBlcVByaWNlO1xuICAgICAgaXNCaW5kaW5nID0gZmFsc2U7XG4gICAgfVxuICB9IGVsc2UgaWYgKHBvbGljeSA9PT0gJ2Zsb29yJykge1xuICAgIGlmIChjb250cm9sbGVkUHJpY2UgPiBlcVByaWNlICsgZ29vZC5wcmljZVN0ZXAgKiAwLjI1KSB7XG4gICAgICBhY3RpdmVQcmljZSA9IGNsYW1wKGNvbnRyb2xsZWRQcmljZSwgZ29vZC5wcmljZVN0ZXAsIGdvb2QubWF4UHJpY2UpO1xuICAgICAgaXNCaW5kaW5nID0gdHJ1ZTtcbiAgICB9IGVsc2Uge1xuICAgICAgYWN0aXZlUHJpY2UgPSBlcVByaWNlO1xuICAgICAgaXNCaW5kaW5nID0gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgY29uc3QgcXR5U3VwcGxpZWQgPSBjbGFtcCgoYWN0aXZlUHJpY2UgLSBhUykgLyBnb29kLmJTLCAwLCBnb29kLm1heFF0eSk7XG4gIGNvbnN0IHF0eURlbWFuZGVkID0gY2xhbXAoKGFEIC0gYWN0aXZlUHJpY2UpIC8gZ29vZC5iRCwgMCwgZ29vZC5tYXhRdHkpO1xuICBjb25zdCBxdHlUcmFkZWQgPSBNYXRoLm1pbihxdHlTdXBwbGllZCwgcXR5RGVtYW5kZWQpO1xuXG4gIGNvbnN0IHJhd0RpZmYgPSBxdHlEZW1hbmRlZCAtIHF0eVN1cHBsaWVkO1xuICBsZXQgaW1iYWxhbmNlVHlwZTogSW1iYWxhbmNlVHlwZSA9ICdiYWxhbmNlZCc7XG4gIGxldCBpbWJhbGFuY2VBbW91bnQgPSAwO1xuXG4gIGlmIChpc0JpbmRpbmcgJiYgcmF3RGlmZiA+IDEuMikge1xuICAgIGltYmFsYW5jZVR5cGUgPSAnc2hvcnRhZ2UnO1xuICAgIGltYmFsYW5jZUFtb3VudCA9IE1hdGgucm91bmQocmF3RGlmZik7XG4gIH0gZWxzZSBpZiAoaXNCaW5kaW5nICYmIHJhd0RpZmYgPCAtMS4yKSB7XG4gICAgaW1iYWxhbmNlVHlwZSA9ICdzdXJwbHVzJztcbiAgICBpbWJhbGFuY2VBbW91bnQgPSBNYXRoLnJvdW5kKE1hdGguYWJzKHJhd0RpZmYpKTtcbiAgfVxuXG4gIGxldCBkd2xUcmlhbmdsZTogTWFya2V0TWV0cmljc1snZHdsVHJpYW5nbGUnXSA9IG51bGw7XG4gIGxldCBkd2xEb2xsYXJzID0gMDtcblxuICBpZiAoaXNCaW5kaW5nICYmIHF0eVRyYWRlZCA8IGVxUXR5IC0gMC41KSB7XG4gICAgY29uc3QgcEhpZ2ggPSBjbGFtcChhRCAtIGdvb2QuYkQgKiBxdHlUcmFkZWQsIDAsIGdvb2QubWF4UHJpY2UpO1xuICAgIGNvbnN0IHBMb3cgPSBjbGFtcChhUyArIGdvb2QuYlMgKiBxdHlUcmFkZWQsIDAsIGdvb2QubWF4UHJpY2UpO1xuICAgIGR3bFRyaWFuZ2xlID0ge1xuICAgICAgcTE6IHF0eVRyYWRlZCxcbiAgICAgIHBIaWdoLFxuICAgICAgcExvdyxcbiAgICAgIHFFcTogZXFRdHksXG4gICAgICBwRXE6IGVxUHJpY2UsXG4gICAgfTtcbiAgICBkd2xEb2xsYXJzID0gTWF0aC5tYXgoMCwgMC41ICogKHBIaWdoIC0gcExvdykgKiAoZXFRdHkgLSBxdHlUcmFkZWQpKTtcbiAgfVxuXG4gIC8vIE1heCB0b3RhbCBzdXJwbHVzIGF0IGVxdWlsaWJyaXVtIChjbGlwcGVkIHRvIHBvc2l0aXZlIHByaWNlcylcbiAgY29uc3QgcERlbWFuZEF0MCA9IE1hdGgubWluKGdvb2QubWF4UHJpY2UsIGFEKTtcbiAgY29uc3QgcFN1cHBseUF0MCA9IE1hdGgubWF4KDAsIGFTKTtcbiAgY29uc3QgbWF4VG90YWxTdXJwbHVzID0gTWF0aC5tYXgoMSwgMC41ICogKHBEZW1hbmRBdDAgLSBwU3VwcGx5QXQwKSAqIGVxUXR5KTtcbiAgY29uc3QgZWZmaWNpZW5jeVBjdCA9IE1hdGgucm91bmQoY2xhbXAoKDEgLSBkd2xEb2xsYXJzIC8gbWF4VG90YWxTdXJwbHVzKSAqIDEwMCwgMTUsIDEwMCkpO1xuXG4gIC8vIENvbnN1bWVyIHNhdGlzZmFjdGlvbiByZWZsZWN0cyBib3RoIGF2YWlsYWJpbGl0eSAoc2hvcnRhZ2UgaHVydHMpIGFuZCBhZmZvcmRhYmlsaXR5XG4gIGxldCBjb25zdW1lclNhdGlzZmFjdGlvblBjdCA9IDk2O1xuICBpZiAoaW1iYWxhbmNlVHlwZSA9PT0gJ3Nob3J0YWdlJykge1xuICAgIGNvbnN0IHVuZmlsbGVkUmF0aW8gPSBpbWJhbGFuY2VBbW91bnQgLyBNYXRoLm1heCgxLCBxdHlEZW1hbmRlZCk7XG4gICAgY29uc3VtZXJTYXRpc2ZhY3Rpb25QY3QgPSBNYXRoLnJvdW5kKGNsYW1wKDk0IC0gdW5maWxsZWRSYXRpbyAqIDc1LCAyMiwgOTUpKTtcbiAgfSBlbHNlIGlmIChpbWJhbGFuY2VUeXBlID09PSAnc3VycGx1cycpIHtcbiAgICBjb25zdCBwcmljZU92ZXIgPSAoYWN0aXZlUHJpY2UgLSBlcVByaWNlKSAvIE1hdGgubWF4KDEsIGVxUHJpY2UpO1xuICAgIGNvbnN1bWVyU2F0aXNmYWN0aW9uUGN0ID0gTWF0aC5yb3VuZChjbGFtcCg5MiAtIHByaWNlT3ZlciAqIDU1LCAzMCwgOTQpKTtcbiAgfSBlbHNlIGlmIChzaG9jayA9PT0gJ3JhaW5zdG9ybScgJiYgZ29vZElkID09PSAnc3RyYXdiZXJyaWVzJykge1xuICAgIGNvbnN1bWVyU2F0aXNmYWN0aW9uUGN0ID0gODY7XG4gIH0gZWxzZSBpZiAoc2hvY2sgPT09ICdoYXJ2ZXN0Jykge1xuICAgIGNvbnN1bWVyU2F0aXNmYWN0aW9uUGN0ID0gOTk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdvb2QsXG4gICAgc2hvY2ssXG4gICAgcG9saWN5LFxuICAgIGFTLFxuICAgIGJTOiBnb29kLmJTLFxuICAgIGFELFxuICAgIGJEOiBnb29kLmJELFxuICAgIGJhc2VFcVByaWNlLFxuICAgIGJhc2VFcVF0eSxcbiAgICBlcVByaWNlLFxuICAgIGVxUXR5LFxuICAgIGFjdGl2ZVByaWNlLFxuICAgIGlzQmluZGluZyxcbiAgICBxdHlTdXBwbGllZCxcbiAgICBxdHlEZW1hbmRlZCxcbiAgICBxdHlUcmFkZWQsXG4gICAgaW1iYWxhbmNlVHlwZSxcbiAgICBpbWJhbGFuY2VBbW91bnQsXG4gICAgZHdsVHJpYW5nbGUsXG4gICAgZHdsRG9sbGFycyxcbiAgICBlZmZpY2llbmN5UGN0LFxuICAgIGNvbnN1bWVyU2F0aXNmYWN0aW9uUGN0LFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYnVpbGREYXlSZXBvcnQoZGF5OiBudW1iZXIsIG06IE1hcmtldE1ldHJpY3MpOiBEYXlSZXBvcnQge1xuICBjb25zdCBwb2xpY3lMYWJlbCA9XG4gICAgbS5wb2xpY3kgPT09ICdmcmVlJ1xuICAgICAgPyAnRnJlZSBNYXJrZXQnXG4gICAgICA6IG0ucG9saWN5ID09PSAnY2VpbGluZydcbiAgICAgICAgPyBgUHJpY2UgQ2VpbGluZyAoJHtmb3JtYXRQcmljZShtLmFjdGl2ZVByaWNlLCBtLmdvb2QpfSlgXG4gICAgICAgIDogYFByaWNlIEZsb29yICgke2Zvcm1hdFByaWNlKG0uYWN0aXZlUHJpY2UsIG0uZ29vZCl9KWA7XG5cbiAgY29uc3Qgc2hvY2tMYWJlbCA9IFNIT0NLX0xBQkVMU1ttLnNob2NrXS5uYW1lO1xuXG4gIGlmIChtLmltYmFsYW5jZVR5cGUgPT09ICdzaG9ydGFnZScpIHtcbiAgICBjb25zdCBzY29yZURlbHRhID0gTWF0aC5tYXgoMjUsIE1hdGgucm91bmQobS5lZmZpY2llbmN5UGN0ICogMC43KSk7XG4gICAgcmV0dXJuIHtcbiAgICAgIGRheSxcbiAgICAgIGdvb2ROYW1lOiBtLmdvb2QubmFtZSxcbiAgICAgIHBvbGljeUxhYmVsLFxuICAgICAgc2hvY2tMYWJlbCxcbiAgICAgIHF0eVRyYWRlZDogTWF0aC5yb3VuZChtLnF0eVRyYWRlZCksXG4gICAgICBpbWJhbGFuY2VUeXBlOiAnc2hvcnRhZ2UnLFxuICAgICAgaW1iYWxhbmNlQW1vdW50OiBtLmltYmFsYW5jZUFtb3VudCxcbiAgICAgIHJlc29sdXRpb25UeXBlOiAnc2hvcnRhZ2UnLFxuICAgICAgY2xlYXJhbmNlRGlzY291bnRQY3Q6IDAsXG4gICAgICBzYXRpc2ZhY3Rpb25QY3Q6IG0uY29uc3VtZXJTYXRpc2ZhY3Rpb25QY3QsXG4gICAgICBlZmZpY2llbmN5UGN0OiBtLmVmZmljaWVuY3lQY3QsXG4gICAgICBkd2xEb2xsYXJzOiBNYXRoLnJvdW5kKG0uZHdsRG9sbGFycyksXG4gICAgICBzY29yZURlbHRhLFxuICAgICAgaGVhZGxpbmU6IGBMb25nIExpbmVzICYgRW1wdHkgU2hlbHZlcyFgLFxuICAgICAgc3VidGV4dDogYFlvdXIgcHJpY2UgY2VpbGluZyBrZXB0ICR7bS5nb29kLnNob3J0TmFtZX0gY2hlYXAsIHNvICR7bS5pbWJhbGFuY2VBbW91bnR9IGVhZ2VyIGJ1eWVycyB3YWl0ZWQgaW4gbGluZSBhbmQgd2VudCBob21lIGVtcHR5LWhhbmRlZC5gLFxuICAgICAgdGFrZWF3YXk6IGBBIGJpbmRpbmcgcHJpY2UgY2VpbGluZyBiZWxvdyBFcXVpbGlicml1bSAoUCopIGNyZWF0ZXMgYSBzaG9ydGFnZSBhbmQgRGVhZHdlaWdodCBMb3NzICgkJHtNYXRoLnJvdW5kKG0uZHdsRG9sbGFycykudG9Mb2NhbGVTdHJpbmcoKX0gaW4gbWlzc2VkIHRyYWRlcykuICR7bS5nb29kLnJlYWxXb3JsZE5vdGV9YCxcbiAgICB9O1xuICB9XG5cbiAgaWYgKG0uaW1iYWxhbmNlVHlwZSA9PT0gJ3N1cnBsdXMnKSB7XG4gICAgY29uc3QgaXNSb3QgPSBtLmdvb2QucGVyaXNoYWJsZSA9PT0gJ3JvdCc7XG4gICAgY29uc3QgZGlzY291bnRQY3QgPSBpc1JvdCA/IDAgOiBNYXRoLm1pbig2MCwgTWF0aC5tYXgoMjAsIE1hdGgucm91bmQoKChtLmFjdGl2ZVByaWNlIC0gbS5lcVByaWNlKSAvIG0uYWN0aXZlUHJpY2UpICogMTAwKSkpO1xuICAgIGNvbnN0IHNjb3JlRGVsdGEgPSBNYXRoLm1heCgzMCwgTWF0aC5yb3VuZChtLmVmZmljaWVuY3lQY3QgKiAwLjc1KSk7XG4gICAgcmV0dXJuIHtcbiAgICAgIGRheSxcbiAgICAgIGdvb2ROYW1lOiBtLmdvb2QubmFtZSxcbiAgICAgIHBvbGljeUxhYmVsLFxuICAgICAgc2hvY2tMYWJlbCxcbiAgICAgIHF0eVRyYWRlZDogTWF0aC5yb3VuZChtLnF0eVRyYWRlZCksXG4gICAgICBpbWJhbGFuY2VUeXBlOiAnc3VycGx1cycsXG4gICAgICBpbWJhbGFuY2VBbW91bnQ6IG0uaW1iYWxhbmNlQW1vdW50LFxuICAgICAgcmVzb2x1dGlvblR5cGU6IGlzUm90ID8gJ3JvdCcgOiAnY2xlYXJhbmNlJyxcbiAgICAgIGNsZWFyYW5jZURpc2NvdW50UGN0OiBkaXNjb3VudFBjdCxcbiAgICAgIHNhdGlzZmFjdGlvblBjdDogbS5jb25zdW1lclNhdGlzZmFjdGlvblBjdCxcbiAgICAgIGVmZmljaWVuY3lQY3Q6IG0uZWZmaWNpZW5jeVBjdCxcbiAgICAgIGR3bERvbGxhcnM6IE1hdGgucm91bmQobS5kd2xEb2xsYXJzKSxcbiAgICAgIHNjb3JlRGVsdGEsXG4gICAgICBoZWFkbGluZTogaXNSb3QgPyBgU3VycGx1cyBDcmF0ZXMgU3BvaWxlZCFgIDogYENsZWFyYW5jZSBTYWxlIFRyaWdnZXJlZCFgLFxuICAgICAgc3VidGV4dDogaXNSb3RcbiAgICAgICAgPyBgQXQgJHtmb3JtYXRQcmljZShtLmFjdGl2ZVByaWNlLCBtLmdvb2QpfSwgJHttLmltYmFsYW5jZUFtb3VudH0gbGVmdG92ZXIgJHttLmdvb2QudW5pdExhYmVsfSB3ZW50IHVuc29sZCBhbmQgYmVnYW4gdG8gcm90IGF0IGNsb3NpbmcgdGltZS5gXG4gICAgICAgIDogYEF0ICR7Zm9ybWF0UHJpY2UobS5hY3RpdmVQcmljZSwgbS5nb29kKX0sICR7bS5pbWJhbGFuY2VBbW91bnR9ICR7bS5nb29kLnVuaXRMYWJlbH0gc3RheWVkIHVuc29sZCB1bnRpbCBzZWxsZXJzIHNsYXNoZWQgcHJpY2VzIGJ5ICR7ZGlzY291bnRQY3R9JSBmb3IgY2xlYXJhbmNlIWAsXG4gICAgICB0YWtlYXdheTogYEEgYmluZGluZyBwcmljZSBmbG9vciBhYm92ZSBFcXVpbGlicml1bSAoUCopIGNyZWF0ZXMgYSBzdXJwbHVzIGFuZCBEZWFkd2VpZ2h0IExvc3MgKCQke01hdGgucm91bmQobS5kd2xEb2xsYXJzKS50b0xvY2FsZVN0cmluZygpfSkuICR7bS5nb29kLnJlYWxXb3JsZE5vdGV9YCxcbiAgICB9O1xuICB9XG5cbiAgY29uc3Qgc2NvcmVEZWx0YSA9IDEwMCArIChtLnNob2NrICE9PSAnbm9ybWFsJyA/IDIwIDogMCk7XG4gIHJldHVybiB7XG4gICAgZGF5LFxuICAgIGdvb2ROYW1lOiBtLmdvb2QubmFtZSxcbiAgICBwb2xpY3lMYWJlbCxcbiAgICBzaG9ja0xhYmVsLFxuICAgIHF0eVRyYWRlZDogTWF0aC5yb3VuZChtLnF0eVRyYWRlZCksXG4gICAgaW1iYWxhbmNlVHlwZTogJ2JhbGFuY2VkJyxcbiAgICBpbWJhbGFuY2VBbW91bnQ6IDAsXG4gICAgcmVzb2x1dGlvblR5cGU6ICdiYWxhbmNlZCcsXG4gICAgY2xlYXJhbmNlRGlzY291bnRQY3Q6IDAsXG4gICAgc2F0aXNmYWN0aW9uUGN0OiBtLmNvbnN1bWVyU2F0aXNmYWN0aW9uUGN0LFxuICAgIGVmZmljaWVuY3lQY3Q6IDEwMCxcbiAgICBkd2xEb2xsYXJzOiAwLFxuICAgIHNjb3JlRGVsdGEsXG4gICAgaGVhZGxpbmU6IGBNYXJrZXQgQ2xlYXJlZCBhdCBFcXVpbGlicml1bSFgLFxuICAgIHN1YnRleHQ6IGBBbGwgJHtNYXRoLnJvdW5kKG0ucXR5VHJhZGVkKX0gJHttLmdvb2QudW5pdExhYmVsfSBzb2xkIHNtb290aGx5IGF0ICR7Zm9ybWF0UHJpY2UobS5hY3RpdmVQcmljZSwgbS5nb29kKX0gd2l0aCB6ZXJvIHdhc3RlIGFuZCBubyBmcnVzdHJhdGVkIGxpbmVzLmAsXG4gICAgdGFrZWF3YXk6IGBBdCBFcXVpbGlicml1bSAoRSksIFF1YW50aXR5IFN1cHBsaWVkIGVxdWFscyBRdWFudGl0eSBEZW1hbmRlZCBcdTIwMTQgbWF4aW1pemluZyBtYXJrZXQgZWZmaWNpZW5jeSAoMTAwJSkgd2l0aCB6ZXJvIERlYWR3ZWlnaHQgTG9zcy4gJHttLmdvb2QucmVhbFdvcmxkTm90ZX1gLFxuICB9O1xufVxuIiwgImV4cG9ydCBpbnRlcmZhY2UgVHV0b3JpYWxTdGVwIHtcbiAgaWQ6IHN0cmluZztcbiAgdGFyZ2V0U2VsZWN0b3I6IHN0cmluZztcbiAgdGl0bGU6IHN0cmluZztcbiAgYm9keTogc3RyaW5nO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIENvbmNlcHRJbmZvIHtcbiAgaWQ6IHN0cmluZztcbiAgYmFkZ2U6IHN0cmluZztcbiAgdGl0bGU6IHN0cmluZztcbiAgYm9keTogc3RyaW5nO1xufVxuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcFtdID0gW1xuICB7XG4gICAgaWQ6ICdwbGF6YScsXG4gICAgdGFyZ2V0U2VsZWN0b3I6ICcjcGxhemEtc3RhZ2UnLFxuICAgIHRpdGxlOiAnV2VsY29tZSB0byBTdXBwbHkgJiBEZW1hbmQgUGxhemEhJyxcbiAgICBib2R5OiAnV2F0Y2ggdGhlIGxpdmUgbmVpZ2hib3Job29kIG1hcmtldCBoZXJlISBTaG9wcGVycyB3YWxrIHVwIHRvIGJ1eSBnb29kcy4gV2hlbiBwcmljZXMgYXJlIHRvbyBsb3csIGxpbmVzIHN0cmV0Y2ggb3V0IHRoZSBkb29yOyB3aGVuIHByaWNlcyBhcmUgdG9vIGhpZ2gsIHVuc29sZCBjcmF0ZXMgcGlsZSB1cC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzdXBwbHknLFxuICAgIHRhcmdldFNlbGVjdG9yOiAnI3N2Zy1zdXBwbHktY3VydmUnLFxuICAgIHRpdGxlOiAnVGhlIFN1cHBseSBDdXJ2ZSAoR3JlZW4pJyxcbiAgICBib2R5OiAnVGhpcyB1cHdhcmQgZ3JlZW4gbGluZSBzaG93cyBTZWxsZXJzLiBIaWdoZXIgcHJpY2VzIGdpdmUgZmFybWVycyBhbmQgc2hvcHMgYSByZWFzb24gdG8gYnJpbmcgTU9SRSBnb29kcyB0byB0aGUgcGxhemEuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZGVtYW5kJyxcbiAgICB0YXJnZXRTZWxlY3RvcjogJyNzdmctZGVtYW5kLWN1cnZlJyxcbiAgICB0aXRsZTogJ1RoZSBEZW1hbmQgQ3VydmUgKEJsdWUpJyxcbiAgICBib2R5OiAnVGhpcyBkb3dud2FyZCBibHVlIGxpbmUgc2hvd3MgQnV5ZXJzLiBMb3dlciBwcmljZXMgZW5jb3VyYWdlIG1vcmUgbmVpZ2hib3JzIHRvIGJ1eS4gTm90aWNlIGhvdyBzdGVlcCBpdCBnZXRzIGZvciBlc3NlbnRpYWxzIGxpa2UgSW5zdWxpbiEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdlcXVpbGlicml1bScsXG4gICAgdGFyZ2V0U2VsZWN0b3I6ICcjc3ZnLWVxLWRvdCcsXG4gICAgdGl0bGU6ICdUaGUgRXF1aWxpYnJpdW0gRG90IChHb2xkIEUpJyxcbiAgICBib2R5OiAnV2hlcmUgU3VwcGx5IG1lZXRzIERlbWFuZCBpcyB0aGUgc3dlZXQgc3BvdCEgRXZlcnkgYnV5ZXIgd2lsbGluZyB0byBwYXkgdGhlIG1hcmtldCBwcmljZSBnZXRzIHdoYXQgdGhleSB3YW50LCBhbmQgemVybyBjcmF0ZXMgYXJlIHdhc3RlZC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwb2xpY3knLFxuICAgIHRhcmdldFNlbGVjdG9yOiAnI3BvbGljeS1wYW5lbCcsXG4gICAgdGl0bGU6ICdUcnkgYSBQcmljZSBDZWlsaW5nIG9yIEZsb29yIScsXG4gICAgYm9keTogJ0FzIG1hcmtldCByZWd1bGF0b3IsIHN3aXRjaCBmcm9tIEZyZWUgTWFya2V0IHRvIFByaWNlIENlaWxpbmcgKGEgbWF4IHByaWNlKSBvciBQcmljZSBGbG9vciAoYSBtaW4gcHJpY2UpLCB0aGVuIGRyYWcgdGhlIHNsaWRlclx1MjAxNG9yIGRyYWcgdGhlIGxpbmUgcmlnaHQgb24gdGhlIGdyYXBoIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Nob2NrcycsXG4gICAgdGFyZ2V0U2VsZWN0b3I6ICcjc2hvY2tzLWFuZC1kYXknLFxuICAgIHRpdGxlOiAnV2VhdGhlciBTaG9ja3MgJiBNYXJrZXQgRGF5JyxcbiAgICBib2R5OiAnVHJpZ2dlciBhIFJhaW5zdG9ybSwgVHJlbmR5IENyYXplLCBvciBCdW1wZXIgU3VwcGx5IHRvIHNoaWZ0IHRoZSBjdXJ2ZXMsIHRoZW4gcHJlc3MgXCJSdW4gTWFya2V0IERheVwiIHRvIHNlZSB3aGV0aGVyIGxlZnRvdmVyIGNyYXRlcyByb3Qgb3IgZ28gb24gY2xlYXJhbmNlIScsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVF9DQVJEUzogUmVjb3JkPHN0cmluZywgQ29uY2VwdEluZm8+ID0ge1xuICBlbGFzdGljaXR5OiB7XG4gICAgaWQ6ICdlbGFzdGljaXR5JyxcbiAgICBiYWRnZTogJ0VMQVNUSUNJVFknLFxuICAgIHRpdGxlOiAnRWxhc3RpYyB2cy4gSW5lbGFzdGljIEVzc2VudGlhbHMnLFxuICAgIGJvZHk6ICdFbGFzdGljIGdvb2RzIChTdHJhd2JlcnJpZXMsIENpbmVtYSBUaWNrZXRzKSBoYXZlIGZsYXR0ZXIgY3VydmVzXHUyMDE0YnV5ZXJzIGVhc2lseSBzd2l0Y2ggdG8gc29tZXRoaW5nIGVsc2UgaWYgcHJpY2VzIHJpc2UuIEluZWxhc3RpYyBlc3NlbnRpYWxzIChJbnN1bGluLCBIb3VzaW5nKSBoYXZlIHN0ZWVwIGN1cnZlcyBiZWNhdXNlIGZhbWlsaWVzIHN0aWxsIG5lZWQgdGhlbSBldmVuIHdoZW4gcHJpY2VzIGNsaW1iIScsXG4gIH0sXG4gIGNlaWxpbmdfc2hvcnRhZ2U6IHtcbiAgICBpZDogJ2NlaWxpbmdfc2hvcnRhZ2UnLFxuICAgIGJhZGdlOiAnUFJJQ0UgQ0VJTElORycsXG4gICAgdGl0bGU6ICdXaHkgRGlkIExpbmVzIEZvcm0/IChTaG9ydGFnZSknLFxuICAgIGJvZHk6ICdBIFByaWNlIENlaWxpbmcgY2FwcyBwcmljZXMgYmVsb3cgRXF1aWxpYnJpdW0uIE1vcmUgc2hvcHBlcnMgd2FudCB0aGUgYmFyZ2FpbiwgYnV0IHNlbGxlcnMgYnJpbmcgZmV3ZXIgY3JhdGVzXHUyMDE0Y3JlYXRpbmcgYSBTaG9ydGFnZSBhbmQgbGluZXMgb3V0IHRoZSBkb29yIScsXG4gIH0sXG4gIGZsb29yX3N1cnBsdXM6IHtcbiAgICBpZDogJ2Zsb29yX3N1cnBsdXMnLFxuICAgIGJhZGdlOiAnUFJJQ0UgRkxPT1InLFxuICAgIHRpdGxlOiAnV2h5IEFyZSBDcmF0ZXMgUGlsaW5nIFVwPyAoU3VycGx1cyknLFxuICAgIGJvZHk6ICdBIFByaWNlIEZsb29yIGZvcmNlcyBwcmljZXMgYWJvdmUgRXF1aWxpYnJpdW0uIFNlbGxlcnMgYnJpbmcgbG90cyBvZiBnb29kcywgYnV0IGZld2VyIHNob3BwZXJzIHdhbnQgdG8gcGF5IHRoYXQgbXVjaFx1MjAxNGxlYXZpbmcgYSBTdXJwbHVzIG9mIHVuc29sZCBjcmF0ZXMhJyxcbiAgfSxcbiAgZHdsOiB7XG4gICAgaWQ6ICdkd2wnLFxuICAgIGJhZGdlOiAnRUZGSUNJRU5DWScsXG4gICAgdGl0bGU6ICdXaGF0IElzIHRoZSBQdXJwbGUgRFdMIFRyaWFuZ2xlPycsXG4gICAgYm9keTogJ0RlYWR3ZWlnaHQgTG9zcyAoRFdMKSBtZWFzdXJlcyBoZWxwZnVsIHRyYWRlcyB0aGF0IG5ldmVyIGhhcHBlbmVkIGJlY2F1c2UgYSBwcmljZSBjYXAgb3IgZmxvb3IgZ290IGluIHRoZSB3YXkuIFRoZSBiaWdnZXIgdGhlIHB1cnBsZSB0cmlhbmdsZSwgdGhlIGxvd2VyIHRoZSBNYXJrZXQgRWZmaWNpZW5jeSEnLFxuICB9LFxuICBzaG9jazoge1xuICAgIGlkOiAnc2hvY2snLFxuICAgIGJhZGdlOiAnTUFSS0VUIFNIT0NLJyxcbiAgICB0aXRsZTogJ1NoaWZ0aW5nIHRoZSBXaG9sZSBDdXJ2ZSEnLFxuICAgIGJvZHk6ICdXZWF0aGVyIGFuZCB0cmVuZHMgc2hpZnQgdGhlIGVudGlyZSBTdXBwbHkgb3IgRGVtYW5kIGN1cnZlIGxlZnQgb3IgcmlnaHQgKHNob3duIGFnYWluc3QgdGhlIGZhZGVkIGRhc2hlZCBvcmlnaW5hbCBsaW5lKSwgbW92aW5nIEVxdWlsaWJyaXVtIHRvIGEgYnJhbmQtbmV3IHByaWNlIScsXG4gIH0sXG4gIG5vbmJpbmRpbmc6IHtcbiAgICBpZDogJ25vbmJpbmRpbmcnLFxuICAgIGJhZGdlOiAnTk9OLUJJTkRJTkcnLFxuICAgIHRpdGxlOiAnTm9uLUJpbmRpbmcgUHJpY2UgQ29udHJvbCcsXG4gICAgYm9keTogJ1JpZ2h0IG5vdyB5b3VyIGNhcCBvciBmbG9vciBkb2VzIG5vdCBibG9jayBFcXVpbGlicml1bSwgc28gdGhlIG1hcmtldCBzdGlsbCB0cmFkZXMgc21vb3RobHkgYXQgUCohIE1vdmUgdGhlIHNsaWRlciBhY3Jvc3MgUCogdG8gc2VlIGEgYmluZGluZyBjb250cm9sIGluIGFjdGlvbi4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZX0lURU1TOiBBcnJheTx7IHRlcm06IHN0cmluZzsgZGVmOiBzdHJpbmcgfT4gPSBbXG4gIHtcbiAgICB0ZXJtOiAnRXF1aWxpYnJpdW0gKEUsIFAqLCBRKiknLFxuICAgIGRlZjogJ1RoZSBiYWxhbmNlIHByaWNlIChQKikgd2hlcmUgdGhlIG51bWJlciBvZiBpdGVtcyBzZWxsZXJzIGJyaW5nIChTdXBwbHkpIGV4YWN0bHkgbWF0Y2hlcyB0aGUgbnVtYmVyIGJ1eWVycyB3YW50IChEZW1hbmQpLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnRWxhc3RpYyBHb29kIChGbGF0dGVyIERlbWFuZCknLFxuICAgIGRlZjogJ0EgdHJlYXQgb3IgZmxleGlibGUgaXRlbSAobGlrZSBHb3VybWV0IFN0cmF3YmVycmllcyBvciBDaW5lbWEgVGlja2V0cykgd2hlcmUgYSBzbWFsbCBwcmljZSBjaGFuZ2UgY2F1c2VzIGEgYmlnIHN3aW5nIGluIGhvdyBtYW55IHBlb3BsZSBidXkuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdJbmVsYXN0aWMgRXNzZW50aWFsIChTdGVlcGVyIERlbWFuZCknLFxuICAgIGRlZjogJ0Egdml0YWwgbmVjZXNzaXR5IChsaWtlIEluc3VsaW4gb3IgSG91c2luZykgdGhhdCBwZW9wbGUgc3RpbGwgaGF2ZSB0byBidXkgZXZlbiB3aGVuIHByaWNlcyByaXNlLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnUHJpY2UgQ2VpbGluZyAmIFNob3J0YWdlJyxcbiAgICBkZWY6ICdBIGxlZ2FsIG1heGltdW0gcHJpY2UuIFdoZW4gc2V0IGJlbG93IEVxdWlsaWJyaXVtLCBidXllcnMgd2FudCBtb3JlIHRoYW4gc2VsbGVycyBvZmZlciwgY2F1c2luZyBhIFNob3J0YWdlIChsb25nIHF1ZXVlcykuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdQcmljZSBGbG9vciAmIFN1cnBsdXMnLFxuICAgIGRlZjogJ0EgbGVnYWwgbWluaW11bSBwcmljZS4gV2hlbiBzZXQgYWJvdmUgRXF1aWxpYnJpdW0sIHNlbGxlcnMgYnJpbmcgbW9yZSB0aGFuIGJ1eWVycyB3YW50LCBjYXVzaW5nIGEgU3VycGx1cyAodW5zb2xkIGNyYXRlcyB0aGF0IHJvdCBvciBuZWVkIGNsZWFyYW5jZSBkaXNjb3VudHMpLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnRGVhZHdlaWdodCBMb3NzIChEV0wpJyxcbiAgICBkZWY6ICdUaGUgcHVycGxlIHRyaWFuZ2xlIG9mIGxvc3QgdmFsdWUgZnJvbSBtdXR1YWxseSBiZW5lZmljaWFsIHRyYWRlcyB0aGF0IGNvdWxkIG5vdCBoYXBwZW4gYmVjYXVzZSBvZiBhIHByaWNlIHJlc3RyaWN0aW9uLicsXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IGZvcm1hdFByaWNlIH0gZnJvbSAnLi9lY29uJztcbmltcG9ydCB0eXBlIHsgTWFya2V0TWV0cmljcyB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTVkdfTlMgPSAnaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnO1xuXG4vLyBQbG90IGNvb3JkaW5hdGVzIGluc2lkZSB2aWV3Qm94IDAgMCA0NjAgMjg1XG5jb25zdCBNQVJHSU4gPSB7IGxlZnQ6IDU2LCByaWdodDogMjQsIHRvcDogMjAsIGJvdHRvbTogMzggfTtcbmNvbnN0IFBMT1RfVyA9IDQ2MCAtIE1BUkdJTi5sZWZ0IC0gTUFSR0lOLnJpZ2h0OyAvLyAzODBcbmNvbnN0IFBMT1RfSCA9IDI4NSAtIE1BUkdJTi50b3AgLSBNQVJHSU4uYm90dG9tOyAvLyAyMjdcblxuZnVuY3Rpb24gZWw8SyBleHRlbmRzIGtleW9mIFNWR0VsZW1lbnRUYWdOYW1lTWFwPihcbiAgdGFnOiBLLFxuICBhdHRyczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgbnVtYmVyPiA9IHt9LFxuICB0ZXh0Pzogc3RyaW5nLFxuKTogU1ZHRWxlbWVudFRhZ05hbWVNYXBbS10ge1xuICBjb25zdCBub2RlID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudE5TKFNWR19OUywgdGFnKTtcbiAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoYXR0cnMpKSB7XG4gICAgbm9kZS5zZXRBdHRyaWJ1dGUoaywgU3RyaW5nKHYpKTtcbiAgfVxuICBpZiAodGV4dCAhPT0gdW5kZWZpbmVkKSBub2RlLnRleHRDb250ZW50ID0gdGV4dDtcbiAgcmV0dXJuIG5vZGU7XG59XG5cbmV4cG9ydCBjbGFzcyBHcmFwaFZpZXcge1xuICBwcml2YXRlIHN2ZzogU1ZHU1ZHRWxlbWVudDtcbiAgcHJpdmF0ZSBvbkRyYWdQcmljZTogKHByaWNlOiBudW1iZXIpID0+IHZvaWQ7XG4gIHByaXZhdGUgY3VycmVudE1ldHJpY3M6IE1hcmtldE1ldHJpY3MgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnZ2luZyA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKHN2ZzogU1ZHU1ZHRWxlbWVudCwgb25EcmFnUHJpY2U6IChwcmljZTogbnVtYmVyKSA9PiB2b2lkKSB7XG4gICAgdGhpcy5zdmcgPSBzdmc7XG4gICAgdGhpcy5vbkRyYWdQcmljZSA9IG9uRHJhZ1ByaWNlO1xuICAgIHRoaXMuYmluZFBvaW50ZXJEcmFnKCk7XG4gIH1cblxuICBwcml2YXRlIHFUb1gocTogbnVtYmVyLCBtYXhRdHk6IG51bWJlcik6IG51bWJlciB7XG4gICAgcmV0dXJuIE1BUkdJTi5sZWZ0ICsgKE1hdGgubWF4KDAsIE1hdGgubWluKG1heFF0eSwgcSkpIC8gbWF4UXR5KSAqIFBMT1RfVztcbiAgfVxuXG4gIHByaXZhdGUgcFRvWShwOiBudW1iZXIsIG1heFByaWNlOiBudW1iZXIpOiBudW1iZXIge1xuICAgIHJldHVybiBNQVJHSU4udG9wICsgKDEgLSBNYXRoLm1heCgwLCBNYXRoLm1pbihtYXhQcmljZSwgcCkpIC8gbWF4UHJpY2UpICogUExPVF9IO1xuICB9XG5cbiAgcHJpdmF0ZSB5VG9QKGNsaWVudFk6IG51bWJlcik6IG51bWJlciB8IG51bGwge1xuICAgIGlmICghdGhpcy5jdXJyZW50TWV0cmljcykgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuc3ZnLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGlmIChyZWN0LmhlaWdodCA8PSAwKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBzdmdZID0gKChjbGllbnRZIC0gcmVjdC50b3ApIC8gcmVjdC5oZWlnaHQpICogMjg1O1xuICAgIGNvbnN0IG5vcm0gPSAxIC0gKHN2Z1kgLSBNQVJHSU4udG9wKSAvIFBMT1RfSDtcbiAgICBjb25zdCB7IG1heFByaWNlLCBwcmljZVN0ZXAgfSA9IHRoaXMuY3VycmVudE1ldHJpY3MuZ29vZDtcbiAgICBjb25zdCByYXcgPSBNYXRoLm1heChwcmljZVN0ZXAsIE1hdGgubWluKG1heFByaWNlIC0gcHJpY2VTdGVwLCBub3JtICogbWF4UHJpY2UpKTtcbiAgICByZXR1cm4gTWF0aC5yb3VuZChyYXcgLyBwcmljZVN0ZXApICogcHJpY2VTdGVwO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kUG9pbnRlckRyYWcoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnREcmFnID0gKGU6IFBvaW50ZXJFdmVudCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmN1cnJlbnRNZXRyaWNzIHx8IHRoaXMuY3VycmVudE1ldHJpY3MucG9saWN5ID09PSAnZnJlZScpIHJldHVybjtcbiAgICAgIGNvbnN0IHRhcmdldCA9IGUudGFyZ2V0IGFzIEVsZW1lbnQgfCBudWxsO1xuICAgICAgaWYgKCF0YXJnZXQgfHwgIXRhcmdldC5jbG9zZXN0KCcjc3ZnLXByaWNlLWxpbmUtZ3JvdXAnKSkgcmV0dXJuO1xuICAgICAgdGhpcy5kcmFnZ2luZyA9IHRydWU7XG4gICAgICB0aGlzLnN2Zy5zZXRQb2ludGVyQ2FwdHVyZShlLnBvaW50ZXJJZCk7XG4gICAgICBjb25zdCBwID0gdGhpcy55VG9QKGUuY2xpZW50WSk7XG4gICAgICBpZiAocCAhPT0gbnVsbCkgdGhpcy5vbkRyYWdQcmljZShwKTtcbiAgICB9O1xuXG4gICAgY29uc3QgbW92ZURyYWcgPSAoZTogUG9pbnRlckV2ZW50KSA9PiB7XG4gICAgICBpZiAoIXRoaXMuZHJhZ2dpbmcpIHJldHVybjtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnlUb1AoZS5jbGllbnRZKTtcbiAgICAgIGlmIChwICE9PSBudWxsKSB0aGlzLm9uRHJhZ1ByaWNlKHApO1xuICAgIH07XG5cbiAgICBjb25zdCBlbmREcmFnID0gKGU6IFBvaW50ZXJFdmVudCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmRyYWdnaW5nKSByZXR1cm47XG4gICAgICB0aGlzLmRyYWdnaW5nID0gZmFsc2U7XG4gICAgICB0cnkge1xuICAgICAgICB0aGlzLnN2Zy5yZWxlYXNlUG9pbnRlckNhcHR1cmUoZS5wb2ludGVySWQpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIC8vIElnbm9yZSBpZiBjYXB0dXJlIGFscmVhZHkgcmVsZWFzZWRcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgdGhpcy5zdmcuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBzdGFydERyYWcpO1xuICAgIHRoaXMuc3ZnLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgbW92ZURyYWcpO1xuICAgIHRoaXMuc3ZnLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIGVuZERyYWcpO1xuICAgIHRoaXMuc3ZnLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCBlbmREcmFnKTtcbiAgfVxuXG4gIC8qKiBDbGlwIGEgbGluZWFyIGN1cnZlIFAgPSBpbnRlcmNlcHQgKyBzbG9wZSAqIFEgdG8gdGhlIHBsb3QgYm94IFswLi5tYXhRdHldIHggWzAuLm1heFByaWNlXSAqL1xuICBwcml2YXRlIGNsaXBMaW5lKFxuICAgIGludGVyY2VwdDogbnVtYmVyLFxuICAgIHNsb3BlOiBudW1iZXIsXG4gICAgbWF4UXR5OiBudW1iZXIsXG4gICAgbWF4UHJpY2U6IG51bWJlcixcbiAgKTogeyBxMDogbnVtYmVyOyBwMDogbnVtYmVyOyBxMTogbnVtYmVyOyBwMTogbnVtYmVyIH0gfCBudWxsIHtcbiAgICBjb25zdCBwdHM6IEFycmF5PHsgcTogbnVtYmVyOyBwOiBudW1iZXIgfT4gPSBbXTtcbiAgICBjb25zdCBhZGRJZlZhbGlkID0gKHE6IG51bWJlciwgcDogbnVtYmVyKSA9PiB7XG4gICAgICBpZiAocSA+PSAtMC4wMSAmJiBxIDw9IG1heFF0eSArIDAuMDEgJiYgcCA+PSAtMC4wMSAmJiBwIDw9IG1heFByaWNlICsgMC4wMSkge1xuICAgICAgICBjb25zdCBjcSA9IE1hdGgubWF4KDAsIE1hdGgubWluKG1heFF0eSwgcSkpO1xuICAgICAgICBjb25zdCBjcCA9IE1hdGgubWF4KDAsIE1hdGgubWluKG1heFByaWNlLCBwKSk7XG4gICAgICAgIGlmICghcHRzLnNvbWUoKHB0KSA9PiBNYXRoLmFicyhwdC5xIC0gY3EpIDwgMC4yICYmIE1hdGguYWJzKHB0LnAgLSBjcCkgPCAwLjIpKSB7XG4gICAgICAgICAgcHRzLnB1c2goeyBxOiBjcSwgcDogY3AgfSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9O1xuXG4gICAgLy8gSW50ZXJzZWN0aW9ucyB3aXRoIFE9MCwgUT1tYXhRdHlcbiAgICBhZGRJZlZhbGlkKDAsIGludGVyY2VwdCk7XG4gICAgYWRkSWZWYWxpZChtYXhRdHksIGludGVyY2VwdCArIHNsb3BlICogbWF4UXR5KTtcblxuICAgIC8vIEludGVyc2VjdGlvbnMgd2l0aCBQPTAsIFA9bWF4UHJpY2VcbiAgICBpZiAoTWF0aC5hYnMoc2xvcGUpID4gMWUtNikge1xuICAgICAgYWRkSWZWYWxpZCgoMCAtIGludGVyY2VwdCkgLyBzbG9wZSwgMCk7XG4gICAgICBhZGRJZlZhbGlkKChtYXhQcmljZSAtIGludGVyY2VwdCkgLyBzbG9wZSwgbWF4UHJpY2UpO1xuICAgIH1cblxuICAgIGlmIChwdHMubGVuZ3RoIDwgMikgcmV0dXJuIG51bGw7XG4gICAgcHRzLnNvcnQoKGEsIGIpID0+IGEucSAtIGIucSk7XG4gICAgcmV0dXJuIHsgcTA6IHB0c1swXS5xLCBwMDogcHRzWzBdLnAsIHExOiBwdHNbcHRzLmxlbmd0aCAtIDFdLnEsIHAxOiBwdHNbcHRzLmxlbmd0aCAtIDFdLnAgfTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIobTogTWFya2V0TWV0cmljcyk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudE1ldHJpY3MgPSBtO1xuICAgIGNvbnN0IHsgZ29vZCB9ID0gbTtcbiAgICBjb25zdCBtYXhQID0gZ29vZC5tYXhQcmljZTtcbiAgICBjb25zdCBtYXhRID0gZ29vZC5tYXhRdHk7XG5cbiAgICB0aGlzLnN2Zy5pbm5lckhUTUwgPSAnJztcblxuICAgIC8vIEJhY2tncm91bmQgcGxvdCBhcmVhXG4gICAgdGhpcy5zdmcuYXBwZW5kQ2hpbGQoXG4gICAgICBlbCgncmVjdCcsIHtcbiAgICAgICAgeDogTUFSR0lOLmxlZnQsXG4gICAgICAgIHk6IE1BUkdJTi50b3AsXG4gICAgICAgIHdpZHRoOiBQTE9UX1csXG4gICAgICAgIGhlaWdodDogUExPVF9ILFxuICAgICAgICByeDogNixcbiAgICAgICAgZmlsbDogJyNmZGZhZjMnLFxuICAgICAgICBzdHJva2U6ICcjZTVkYWM3JyxcbiAgICAgICAgJ3N0cm9rZS13aWR0aCc6IDEuNSxcbiAgICAgIH0pLFxuICAgICk7XG5cbiAgICAvLyBTdWJ0bGUgZ3JpZCBsaW5lcyAmIHRpY2tzXG4gICAgY29uc3QgeVN0ZXBzID0gNDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSB5U3RlcHM7IGkrKykge1xuICAgICAgY29uc3QgcFZhbCA9IChtYXhQIC8geVN0ZXBzKSAqIGk7XG4gICAgICBjb25zdCB5ID0gdGhpcy5wVG9ZKHBWYWwsIG1heFApO1xuICAgICAgaWYgKGkgPiAwICYmIGkgPCB5U3RlcHMpIHtcbiAgICAgICAgdGhpcy5zdmcuYXBwZW5kQ2hpbGQoXG4gICAgICAgICAgZWwoJ2xpbmUnLCB7XG4gICAgICAgICAgICB4MTogTUFSR0lOLmxlZnQsXG4gICAgICAgICAgICB5MTogeSxcbiAgICAgICAgICAgIHgyOiBNQVJHSU4ubGVmdCArIFBMT1RfVyxcbiAgICAgICAgICAgIHkyOiB5LFxuICAgICAgICAgICAgc3Ryb2tlOiAnI2VkZTVkOCcsXG4gICAgICAgICAgICAnc3Ryb2tlLXdpZHRoJzogMSxcbiAgICAgICAgICB9KSxcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3ZnLmFwcGVuZENoaWxkKFxuICAgICAgICBlbChcbiAgICAgICAgICAndGV4dCcsXG4gICAgICAgICAge1xuICAgICAgICAgICAgeDogTUFSR0lOLmxlZnQgLSA4LFxuICAgICAgICAgICAgeTogeSArIDQsXG4gICAgICAgICAgICAndGV4dC1hbmNob3InOiAnZW5kJyxcbiAgICAgICAgICAgIGZpbGw6ICcjNmI1YzRmJyxcbiAgICAgICAgICAgICdmb250LXNpemUnOiAxMC41LFxuICAgICAgICAgICAgJ2ZvbnQtZmFtaWx5JzogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIGZvcm1hdFByaWNlKHBWYWwsIGdvb2QpLFxuICAgICAgICApLFxuICAgICAgKTtcbiAgICB9XG5cbiAgICBjb25zdCB4U3RlcHMgPSA0O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHhTdGVwczsgaSsrKSB7XG4gICAgICBjb25zdCBxVmFsID0gTWF0aC5yb3VuZCgobWF4USAvIHhTdGVwcykgKiBpKTtcbiAgICAgIGNvbnN0IHggPSB0aGlzLnFUb1gocVZhbCwgbWF4USk7XG4gICAgICBpZiAoaSA+IDAgJiYgaSA8IHhTdGVwcykge1xuICAgICAgICB0aGlzLnN2Zy5hcHBlbmRDaGlsZChcbiAgICAgICAgICBlbCgnbGluZScsIHtcbiAgICAgICAgICAgIHgxOiB4LFxuICAgICAgICAgICAgeTE6IE1BUkdJTi50b3AsXG4gICAgICAgICAgICB4MjogeCxcbiAgICAgICAgICAgIHkyOiBNQVJHSU4udG9wICsgUExPVF9ILFxuICAgICAgICAgICAgc3Ryb2tlOiAnI2VkZTVkOCcsXG4gICAgICAgICAgICAnc3Ryb2tlLXdpZHRoJzogMSxcbiAgICAgICAgICB9KSxcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3ZnLmFwcGVuZENoaWxkKFxuICAgICAgICBlbChcbiAgICAgICAgICAndGV4dCcsXG4gICAgICAgICAge1xuICAgICAgICAgICAgeCxcbiAgICAgICAgICAgIHk6IE1BUkdJTi50b3AgKyBQTE9UX0ggKyAxNSxcbiAgICAgICAgICAgICd0ZXh0LWFuY2hvcic6ICdtaWRkbGUnLFxuICAgICAgICAgICAgZmlsbDogJyM2YjVjNGYnLFxuICAgICAgICAgICAgJ2ZvbnQtc2l6ZSc6IDEwLjUsXG4gICAgICAgICAgICAnZm9udC1mYW1pbHknOiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIH0sXG4gICAgICAgICAgU3RyaW5nKHFWYWwpLFxuICAgICAgICApLFxuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyBBeGVzIGxpbmVzXG4gICAgdGhpcy5zdmcuYXBwZW5kQ2hpbGQoXG4gICAgICBlbCgnbGluZScsIHtcbiAgICAgICAgeDE6IE1BUkdJTi5sZWZ0LFxuICAgICAgICB5MTogTUFSR0lOLnRvcCxcbiAgICAgICAgeDI6IE1BUkdJTi5sZWZ0LFxuICAgICAgICB5MjogTUFSR0lOLnRvcCArIFBMT1RfSCxcbiAgICAgICAgc3Ryb2tlOiAnIzNkMmMxZScsXG4gICAgICAgICdzdHJva2Utd2lkdGgnOiAyLjIsXG4gICAgICB9KSxcbiAgICApO1xuICAgIHRoaXMuc3ZnLmFwcGVuZENoaWxkKFxuICAgICAgZWwoJ2xpbmUnLCB7XG4gICAgICAgIHgxOiBNQVJHSU4ubGVmdCxcbiAgICAgICAgeTE6IE1BUkdJTi50b3AgKyBQTE9UX0gsXG4gICAgICAgIHgyOiBNQVJHSU4ubGVmdCArIFBMT1RfVyxcbiAgICAgICAgeTI6IE1BUkdJTi50b3AgKyBQTE9UX0gsXG4gICAgICAgIHN0cm9rZTogJyMzZDJjMWUnLFxuICAgICAgICAnc3Ryb2tlLXdpZHRoJzogMi4yLFxuICAgICAgfSksXG4gICAgKTtcblxuICAgIC8vIEF4aXMgdGl0bGVzXG4gICAgdGhpcy5zdmcuYXBwZW5kQ2hpbGQoXG4gICAgICBlbChcbiAgICAgICAgJ3RleHQnLFxuICAgICAgICB7XG4gICAgICAgICAgeDogMTQsXG4gICAgICAgICAgeTogTUFSR0lOLnRvcCArIFBMT1RfSCAvIDIsXG4gICAgICAgICAgdHJhbnNmb3JtOiBgcm90YXRlKC05MCAxNCAke01BUkdJTi50b3AgKyBQTE9UX0ggLyAyfSlgLFxuICAgICAgICAgICd0ZXh0LWFuY2hvcic6ICdtaWRkbGUnLFxuICAgICAgICAgIGZpbGw6ICcjMjQxYzE2JyxcbiAgICAgICAgICAnZm9udC1zaXplJzogMTEuNSxcbiAgICAgICAgICAnZm9udC13ZWlnaHQnOiA3MDAsXG4gICAgICAgIH0sXG4gICAgICAgICdQcmljZSAoJCknLFxuICAgICAgKSxcbiAgICApO1xuICAgIHRoaXMuc3ZnLmFwcGVuZENoaWxkKFxuICAgICAgZWwoXG4gICAgICAgICd0ZXh0JyxcbiAgICAgICAge1xuICAgICAgICAgIHg6IE1BUkdJTi5sZWZ0ICsgUExPVF9XIC8gMixcbiAgICAgICAgICB5OiAyODAsXG4gICAgICAgICAgJ3RleHQtYW5jaG9yJzogJ21pZGRsZScsXG4gICAgICAgICAgZmlsbDogJyMyNDFjMTYnLFxuICAgICAgICAgICdmb250LXNpemUnOiAxMS41LFxuICAgICAgICAgICdmb250LXdlaWdodCc6IDcwMCxcbiAgICAgICAgfSxcbiAgICAgICAgYFF1YW50aXR5ICgke2dvb2QudW5pdExhYmVsfSlgLFxuICAgICAgKSxcbiAgICApO1xuXG4gICAgLy8gMS4gU2hhZGVkIERlYWR3ZWlnaHQgTG9zcyAoRFdMKSBUcmlhbmdsZVxuICAgIGlmIChtLmR3bFRyaWFuZ2xlKSB7XG4gICAgICBjb25zdCB7IHExLCBwSGlnaCwgcExvdywgcUVxLCBwRXEgfSA9IG0uZHdsVHJpYW5nbGU7XG4gICAgICBjb25zdCB4MSA9IHRoaXMucVRvWChxMSwgbWF4USk7XG4gICAgICBjb25zdCB5SGlnaCA9IHRoaXMucFRvWShwSGlnaCwgbWF4UCk7XG4gICAgICBjb25zdCB5TG93ID0gdGhpcy5wVG9ZKHBMb3csIG1heFApO1xuICAgICAgY29uc3QgeEVxID0gdGhpcy5xVG9YKHFFcSwgbWF4USk7XG4gICAgICBjb25zdCB5RXEgPSB0aGlzLnBUb1kocEVxLCBtYXhQKTtcblxuICAgICAgY29uc3QgcG9seSA9IGVsKCdwb2x5Z29uJywge1xuICAgICAgICBpZDogJ3N2Zy1kd2wtdHJpYW5nbGUnLFxuICAgICAgICBwb2ludHM6IGAke3gxfSwke3lIaWdofSAke3gxfSwke3lMb3d9ICR7eEVxfSwke3lFcX1gLFxuICAgICAgICBmaWxsOiAncmdiYSgxMzksIDkyLCAyNDYsIDAuMzQpJyxcbiAgICAgICAgc3Ryb2tlOiAnIzdjM2FlZCcsXG4gICAgICAgICdzdHJva2Utd2lkdGgnOiAyLFxuICAgICAgICAnc3Ryb2tlLWRhc2hhcnJheSc6ICc0IDInLFxuICAgICAgfSk7XG4gICAgICB0aGlzLnN2Zy5hcHBlbmRDaGlsZChwb2x5KTtcblxuICAgICAgLy8gRFdMIExhYmVsIGluc2lkZS9uZWFyIGNlbnRyb2lkXG4gICAgICBjb25zdCBjeCA9ICh4MSArIHgxICsgeEVxKSAvIDM7XG4gICAgICBjb25zdCBjeSA9ICh5SGlnaCArIHlMb3cgKyB5RXEpIC8gMztcbiAgICAgIHRoaXMuc3ZnLmFwcGVuZENoaWxkKFxuICAgICAgICBlbChcbiAgICAgICAgICAndGV4dCcsXG4gICAgICAgICAge1xuICAgICAgICAgICAgeDogY3gsXG4gICAgICAgICAgICB5OiBjeSArIDQsXG4gICAgICAgICAgICAndGV4dC1hbmNob3InOiAnbWlkZGxlJyxcbiAgICAgICAgICAgIGZpbGw6ICcjNWIyMWI2JyxcbiAgICAgICAgICAgICdmb250LXNpemUnOiAxMSxcbiAgICAgICAgICAgICdmb250LXdlaWdodCc6IDcwMCxcbiAgICAgICAgICAgICdmb250LWZhbWlseSc6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICAnRFdMJyxcbiAgICAgICAgKSxcbiAgICAgICk7XG4gICAgfVxuXG4gICAgLy8gMi4gU2hvcnRhZ2UgLyBTdXJwbHVzIEZsYXNoaW5nIEdhcCBab25lXG4gICAgaWYgKG0uaW1iYWxhbmNlVHlwZSAhPT0gJ2JhbGFuY2VkJykge1xuICAgICAgY29uc3QgeFMgPSB0aGlzLnFUb1gobS5xdHlTdXBwbGllZCwgbWF4USk7XG4gICAgICBjb25zdCB4RCA9IHRoaXMucVRvWChtLnF0eURlbWFuZGVkLCBtYXhRKTtcbiAgICAgIGNvbnN0IHlQID0gdGhpcy5wVG9ZKG0uYWN0aXZlUHJpY2UsIG1heFApO1xuICAgICAgY29uc3QgbGVmdFggPSBNYXRoLm1pbih4UywgeEQpO1xuICAgICAgY29uc3QgZ2FwVyA9IE1hdGgubWF4KDQsIE1hdGguYWJzKHhEIC0geFMpKTtcbiAgICAgIGNvbnN0IGlzU2hvcnRhZ2UgPSBtLmltYmFsYW5jZVR5cGUgPT09ICdzaG9ydGFnZSc7XG4gICAgICBjb25zdCBjb2xvciA9IGlzU2hvcnRhZ2UgPyAnI2VmNDQ0NCcgOiAnI2VhNTgwYyc7XG5cbiAgICAgIHRoaXMuc3ZnLmFwcGVuZENoaWxkKFxuICAgICAgICBlbCgncmVjdCcsIHtcbiAgICAgICAgICBpZDogJ3N2Zy1nYXAtem9uZScsXG4gICAgICAgICAgY2xhc3M6ICdnYXAtcHVsc2UnLFxuICAgICAgICAgIHg6IGxlZnRYLFxuICAgICAgICAgIHk6IHlQIC0gMTAsXG4gICAgICAgICAgd2lkdGg6IGdhcFcsXG4gICAgICAgICAgaGVpZ2h0OiAyMCxcbiAgICAgICAgICByeDogNSxcbiAgICAgICAgICBmaWxsOiBjb2xvcixcbiAgICAgICAgfSksXG4gICAgICApO1xuXG4gICAgICAvLyBCcmFja2V0IGJhciAmIGxhYmVsXG4gICAgICBjb25zdCBtaWRYID0gbGVmdFggKyBnYXBXIC8gMjtcbiAgICAgIGNvbnN0IGxhYmVsWSA9IGlzU2hvcnRhZ2UgPyBNYXRoLm1pbihNQVJHSU4udG9wICsgUExPVF9IIC0gOCwgeVAgKyAyNikgOiBNYXRoLm1heChNQVJHSU4udG9wICsgMTYsIHlQIC0gMTgpO1xuICAgICAgY29uc3QgcGlsbFRleHQgPSBpc1Nob3J0YWdlXG4gICAgICAgID8gYFNIT1JUQUdFOiAtJHttLmltYmFsYW5jZUFtb3VudH1gXG4gICAgICAgIDogYFNVUlBMVVM6ICske20uaW1iYWxhbmNlQW1vdW50fWA7XG4gICAgICBjb25zdCBwaWxsVyA9IE1hdGgubWF4KDEwNiwgcGlsbFRleHQubGVuZ3RoICogNy4yKTtcblxuICAgICAgdGhpcy5zdmcuYXBwZW5kQ2hpbGQoXG4gICAgICAgIGVsKCdyZWN0Jywge1xuICAgICAgICAgIHg6IE1hdGgubWF4KE1BUkdJTi5sZWZ0ICsgMiwgTWF0aC5taW4oTUFSR0lOLmxlZnQgKyBQTE9UX1cgLSBwaWxsVyAtIDIsIG1pZFggLSBwaWxsVyAvIDIpKSxcbiAgICAgICAgICB5OiBsYWJlbFkgLSAxMixcbiAgICAgICAgICB3aWR0aDogcGlsbFcsXG4gICAgICAgICAgaGVpZ2h0OiAxOCxcbiAgICAgICAgICByeDogOSxcbiAgICAgICAgICBmaWxsOiBjb2xvcixcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgdGhpcy5zdmcuYXBwZW5kQ2hpbGQoXG4gICAgICAgIGVsKFxuICAgICAgICAgICd0ZXh0JyxcbiAgICAgICAgICB7XG4gICAgICAgICAgICB4OiBNYXRoLm1heChNQVJHSU4ubGVmdCArIHBpbGxXIC8gMiArIDIsIE1hdGgubWluKE1BUkdJTi5sZWZ0ICsgUExPVF9XIC0gcGlsbFcgLyAyIC0gMiwgbWlkWCkpLFxuICAgICAgICAgICAgeTogbGFiZWxZICsgMSxcbiAgICAgICAgICAgICd0ZXh0LWFuY2hvcic6ICdtaWRkbGUnLFxuICAgICAgICAgICAgZmlsbDogJyNmZmZmZmYnLFxuICAgICAgICAgICAgJ2ZvbnQtc2l6ZSc6IDEwLjUsXG4gICAgICAgICAgICAnZm9udC13ZWlnaHQnOiA3MDAsXG4gICAgICAgICAgICAnZm9udC1mYW1pbHknOiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIH0sXG4gICAgICAgICAgcGlsbFRleHQsXG4gICAgICAgICksXG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIDMuIEdob3N0IEJhc2VsaW5lIEN1cnZlcyB3aGVuIFNob2NrIGlzIGFjdGl2ZVxuICAgIGlmIChtLnNob2NrICE9PSAnbm9ybWFsJykge1xuICAgICAgY29uc3QgYmFzZVMgPSB0aGlzLmNsaXBMaW5lKGdvb2QuYVMsIGdvb2QuYlMsIG1heFEsIG1heFApO1xuICAgICAgaWYgKGJhc2VTKSB7XG4gICAgICAgIHRoaXMuc3ZnLmFwcGVuZENoaWxkKFxuICAgICAgICAgIGVsKCdsaW5lJywge1xuICAgICAgICAgICAgeDE6IHRoaXMucVRvWChiYXNlUy5xMCwgbWF4USksXG4gICAgICAgICAgICB5MTogdGhpcy5wVG9ZKGJhc2VTLnAwLCBtYXhQKSxcbiAgICAgICAgICAgIHgyOiB0aGlzLnFUb1goYmFzZVMucTEsIG1heFEpLFxuICAgICAgICAgICAgeTI6IHRoaXMucFRvWShiYXNlUy5wMSwgbWF4UCksXG4gICAgICAgICAgICBzdHJva2U6ICcjMTBiOTgxJyxcbiAgICAgICAgICAgICdzdHJva2Utd2lkdGgnOiAyLFxuICAgICAgICAgICAgJ3N0cm9rZS1kYXNoYXJyYXknOiAnNSA1JyxcbiAgICAgICAgICAgIG9wYWNpdHk6IDAuMzUsXG4gICAgICAgICAgfSksXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgICBjb25zdCBiYXNlRCA9IHRoaXMuY2xpcExpbmUoZ29vZC5hRCwgLWdvb2QuYkQsIG1heFEsIG1heFApO1xuICAgICAgaWYgKGJhc2VEKSB7XG4gICAgICAgIHRoaXMuc3ZnLmFwcGVuZENoaWxkKFxuICAgICAgICAgIGVsKCdsaW5lJywge1xuICAgICAgICAgICAgeDE6IHRoaXMucVRvWChiYXNlRC5xMCwgbWF4USksXG4gICAgICAgICAgICB5MTogdGhpcy5wVG9ZKGJhc2VELnAwLCBtYXhQKSxcbiAgICAgICAgICAgIHgyOiB0aGlzLnFUb1goYmFzZUQucTEsIG1heFEpLFxuICAgICAgICAgICAgeTI6IHRoaXMucFRvWShiYXNlRC5wMSwgbWF4UCksXG4gICAgICAgICAgICBzdHJva2U6ICcjMjU2M2ViJyxcbiAgICAgICAgICAgICdzdHJva2Utd2lkdGgnOiAyLFxuICAgICAgICAgICAgJ3N0cm9rZS1kYXNoYXJyYXknOiAnNSA1JyxcbiAgICAgICAgICAgIG9wYWNpdHk6IDAuMzUsXG4gICAgICAgICAgfSksXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNC4gQWN0aXZlIFN1cHBseSBDdXJ2ZSAoR3JlZW4pXG4gICAgY29uc3Qgc0xpbmUgPSB0aGlzLmNsaXBMaW5lKG0uYVMsIG0uYlMsIG1heFEsIG1heFApO1xuICAgIGlmIChzTGluZSkge1xuICAgICAgY29uc3QgeDEgPSB0aGlzLnFUb1goc0xpbmUucTAsIG1heFEpO1xuICAgICAgY29uc3QgeTEgPSB0aGlzLnBUb1koc0xpbmUucDAsIG1heFApO1xuICAgICAgY29uc3QgeDIgPSB0aGlzLnFUb1goc0xpbmUucTEsIG1heFEpO1xuICAgICAgY29uc3QgeTIgPSB0aGlzLnBUb1koc0xpbmUucDEsIG1heFApO1xuICAgICAgdGhpcy5zdmcuYXBwZW5kQ2hpbGQoXG4gICAgICAgIGVsKCdsaW5lJywge1xuICAgICAgICAgIGlkOiAnc3ZnLXN1cHBseS1jdXJ2ZScsXG4gICAgICAgICAgY2xhc3M6IG0uaW1iYWxhbmNlVHlwZSA9PT0gJ3N1cnBsdXMnID8gJ2N1cnZlLXB1bHNlJyA6ICcnLFxuICAgICAgICAgIHgxLFxuICAgICAgICAgIHkxLFxuICAgICAgICAgIHgyLFxuICAgICAgICAgIHkyLFxuICAgICAgICAgIHN0cm9rZTogbS5pbWJhbGFuY2VUeXBlID09PSAnc3VycGx1cycgPyAnI2VhNTgwYycgOiAnIzEwYjk4MScsXG4gICAgICAgICAgJ3N0cm9rZS13aWR0aCc6IDQsXG4gICAgICAgICAgJ3N0cm9rZS1saW5lY2FwJzogJ3JvdW5kJyxcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgLy8gU3VwcGx5IGJhZGdlICdTJ1xuICAgICAgY29uc3QgYnggPSBNYXRoLm1pbihNQVJHSU4ubGVmdCArIFBMT1RfVyAtIDE0LCB4MiAtIDQpO1xuICAgICAgY29uc3QgYnkgPSBNYXRoLm1heChNQVJHSU4udG9wICsgMTIsIHkyICsgMTIpO1xuICAgICAgdGhpcy5zdmcuYXBwZW5kQ2hpbGQoZWwoJ2NpcmNsZScsIHsgY3g6IGJ4LCBjeTogYnksIHI6IDEwLCBmaWxsOiAnIzEwYjk4MScsIHN0cm9rZTogJyNmZmZmZmYnLCAnc3Ryb2tlLXdpZHRoJzogMiB9KSk7XG4gICAgICB0aGlzLnN2Zy5hcHBlbmRDaGlsZChcbiAgICAgICAgZWwoJ3RleHQnLCB7IHg6IGJ4LCB5OiBieSArIDQsICd0ZXh0LWFuY2hvcic6ICdtaWRkbGUnLCBmaWxsOiAnI2ZmZicsICdmb250LXNpemUnOiAxMSwgJ2ZvbnQtd2VpZ2h0JzogNzAwIH0sICdTJyksXG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIDUuIEFjdGl2ZSBEZW1hbmQgQ3VydmUgKEJsdWUpXG4gICAgY29uc3QgZExpbmUgPSB0aGlzLmNsaXBMaW5lKG0uYUQsIC1tLmJELCBtYXhRLCBtYXhQKTtcbiAgICBpZiAoZExpbmUpIHtcbiAgICAgIGNvbnN0IHgxID0gdGhpcy5xVG9YKGRMaW5lLnEwLCBtYXhRKTtcbiAgICAgIGNvbnN0IHkxID0gdGhpcy5wVG9ZKGRMaW5lLnAwLCBtYXhQKTtcbiAgICAgIGNvbnN0IHgyID0gdGhpcy5xVG9YKGRMaW5lLnExLCBtYXhRKTtcbiAgICAgIGNvbnN0IHkyID0gdGhpcy5wVG9ZKGRMaW5lLnAxLCBtYXhQKTtcbiAgICAgIHRoaXMuc3ZnLmFwcGVuZENoaWxkKFxuICAgICAgICBlbCgnbGluZScsIHtcbiAgICAgICAgICBpZDogJ3N2Zy1kZW1hbmQtY3VydmUnLFxuICAgICAgICAgIGNsYXNzOiBtLmltYmFsYW5jZVR5cGUgPT09ICdzaG9ydGFnZScgPyAnY3VydmUtcHVsc2UnIDogJycsXG4gICAgICAgICAgeDEsXG4gICAgICAgICAgeTEsXG4gICAgICAgICAgeDIsXG4gICAgICAgICAgeTIsXG4gICAgICAgICAgc3Ryb2tlOiBtLmltYmFsYW5jZVR5cGUgPT09ICdzaG9ydGFnZScgPyAnI2VmNDQ0NCcgOiAnIzI1NjNlYicsXG4gICAgICAgICAgJ3N0cm9rZS13aWR0aCc6IDQsXG4gICAgICAgICAgJ3N0cm9rZS1saW5lY2FwJzogJ3JvdW5kJyxcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgLy8gRGVtYW5kIGJhZGdlICdEJ1xuICAgICAgY29uc3QgYnggPSBNYXRoLm1pbihNQVJHSU4ubGVmdCArIFBMT1RfVyAtIDE0LCB4MiAtIDYpO1xuICAgICAgY29uc3QgYnkgPSBNYXRoLm1pbihNQVJHSU4udG9wICsgUExPVF9IIC0gMTIsIHkyIC0gMTApO1xuICAgICAgdGhpcy5zdmcuYXBwZW5kQ2hpbGQoZWwoJ2NpcmNsZScsIHsgY3g6IGJ4LCBjeTogYnksIHI6IDEwLCBmaWxsOiAnIzI1NjNlYicsIHN0cm9rZTogJyNmZmZmZmYnLCAnc3Ryb2tlLXdpZHRoJzogMiB9KSk7XG4gICAgICB0aGlzLnN2Zy5hcHBlbmRDaGlsZChcbiAgICAgICAgZWwoJ3RleHQnLCB7IHg6IGJ4LCB5OiBieSArIDQsICd0ZXh0LWFuY2hvcic6ICdtaWRkbGUnLCBmaWxsOiAnI2ZmZicsICdmb250LXNpemUnOiAxMSwgJ2ZvbnQtd2VpZ2h0JzogNzAwIH0sICdEJyksXG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIDYuIEVxdWlsaWJyaXVtIENyb3NzaGFpciAmIEdvbGQgRG90XG4gICAgY29uc3QgeEVxID0gdGhpcy5xVG9YKG0uZXFRdHksIG1heFEpO1xuICAgIGNvbnN0IHlFcSA9IHRoaXMucFRvWShtLmVxUHJpY2UsIG1heFApO1xuICAgIHRoaXMuc3ZnLmFwcGVuZENoaWxkKFxuICAgICAgZWwoJ2xpbmUnLCB7XG4gICAgICAgIHgxOiBNQVJHSU4ubGVmdCxcbiAgICAgICAgeTE6IHlFcSxcbiAgICAgICAgeDI6IHhFcSxcbiAgICAgICAgeTI6IHlFcSxcbiAgICAgICAgc3Ryb2tlOiAnI2Q5NzcwNicsXG4gICAgICAgICdzdHJva2Utd2lkdGgnOiAxLjUsXG4gICAgICAgICdzdHJva2UtZGFzaGFycmF5JzogJzQgMycsXG4gICAgICAgIG9wYWNpdHk6IDAuNzUsXG4gICAgICB9KSxcbiAgICApO1xuICAgIHRoaXMuc3ZnLmFwcGVuZENoaWxkKFxuICAgICAgZWwoJ2xpbmUnLCB7XG4gICAgICAgIHgxOiB4RXEsXG4gICAgICAgIHkxOiB5RXEsXG4gICAgICAgIHgyOiB4RXEsXG4gICAgICAgIHkyOiBNQVJHSU4udG9wICsgUExPVF9ILFxuICAgICAgICBzdHJva2U6ICcjZDk3NzA2JyxcbiAgICAgICAgJ3N0cm9rZS13aWR0aCc6IDEuNSxcbiAgICAgICAgJ3N0cm9rZS1kYXNoYXJyYXknOiAnNCAzJyxcbiAgICAgICAgb3BhY2l0eTogMC43NSxcbiAgICAgIH0pLFxuICAgICk7XG4gICAgdGhpcy5zdmcuYXBwZW5kQ2hpbGQoXG4gICAgICBlbCgnY2lyY2xlJywge1xuICAgICAgICBpZDogJ3N2Zy1lcS1kb3QnLFxuICAgICAgICBjeDogeEVxLFxuICAgICAgICBjeTogeUVxLFxuICAgICAgICByOiA3LjUsXG4gICAgICAgIGZpbGw6ICcjZjU5ZTBiJyxcbiAgICAgICAgc3Ryb2tlOiAnIzI0MWMxNicsXG4gICAgICAgICdzdHJva2Utd2lkdGgnOiAyLjIsXG4gICAgICB9KSxcbiAgICApO1xuICAgIHRoaXMuc3ZnLmFwcGVuZENoaWxkKFxuICAgICAgZWwoXG4gICAgICAgICd0ZXh0JyxcbiAgICAgICAge1xuICAgICAgICAgIHg6IHhFcSArIDExLFxuICAgICAgICAgIHk6IHlFcSAtIDgsXG4gICAgICAgICAgZmlsbDogJyM5MjQwMGUnLFxuICAgICAgICAgICdmb250LXNpemUnOiAxMSxcbiAgICAgICAgICAnZm9udC13ZWlnaHQnOiA3MDAsXG4gICAgICAgICAgJ2ZvbnQtZmFtaWx5JzogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgfSxcbiAgICAgICAgYEUgKCR7TWF0aC5yb3VuZChtLmVxUXR5KX0sICR7Zm9ybWF0UHJpY2UobS5lcVByaWNlLCBnb29kKX0pYCxcbiAgICAgICksXG4gICAgKTtcblxuICAgIC8vIDcuIEludGVyYWN0aXZlIFByaWNlIENlaWxpbmcgLyBGbG9vciBIb3Jpem9udGFsIENvbnRyb2wgTGluZVxuICAgIGlmIChtLnBvbGljeSAhPT0gJ2ZyZWUnKSB7XG4gICAgICBjb25zdCBkaXNwbGF5UCA9IG0uaXNCaW5kaW5nID8gbS5hY3RpdmVQcmljZSA6IE51bWJlcigoZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ByaWNlLXNsaWRlcicpIGFzIEhUTUxJbnB1dEVsZW1lbnQgfCBudWxsKT8udmFsdWUgPz8gbS5hY3RpdmVQcmljZSk7XG4gICAgICBjb25zdCB5TGluZSA9IHRoaXMucFRvWShkaXNwbGF5UCwgbWF4UCk7XG4gICAgICBjb25zdCBpc0NlaWxpbmcgPSBtLnBvbGljeSA9PT0gJ2NlaWxpbmcnO1xuICAgICAgY29uc3QgbGluZUNvbG9yID0gbS5pc0JpbmRpbmcgPyAoaXNDZWlsaW5nID8gJyNkYzI2MjYnIDogJyNlYTU4MGMnKSA6ICcjNjQ3NDhiJztcblxuICAgICAgY29uc3QgZyA9IGVsKCdnJywge1xuICAgICAgICBpZDogJ3N2Zy1wcmljZS1saW5lLWdyb3VwJyxcbiAgICAgICAgc3R5bGU6ICdjdXJzb3I6IG5zLXJlc2l6ZTsnLFxuICAgICAgfSk7XG5cbiAgICAgIC8vIEludmlzaWJsZSB3aWRlciBoaXQgYmFuZCBmb3IgZWFzeSB0b3VjaCBkcmFnZ2luZ1xuICAgICAgZy5hcHBlbmRDaGlsZChcbiAgICAgICAgZWwoJ3JlY3QnLCB7XG4gICAgICAgICAgeDogTUFSR0lOLmxlZnQsXG4gICAgICAgICAgeTogeUxpbmUgLSAxNCxcbiAgICAgICAgICB3aWR0aDogUExPVF9XLFxuICAgICAgICAgIGhlaWdodDogMjgsXG4gICAgICAgICAgZmlsbDogJ3RyYW5zcGFyZW50JyxcbiAgICAgICAgfSksXG4gICAgICApO1xuXG4gICAgICBnLmFwcGVuZENoaWxkKFxuICAgICAgICBlbCgnbGluZScsIHtcbiAgICAgICAgICB4MTogTUFSR0lOLmxlZnQsXG4gICAgICAgICAgeTE6IHlMaW5lLFxuICAgICAgICAgIHgyOiBNQVJHSU4ubGVmdCArIFBMT1RfVyxcbiAgICAgICAgICB5MjogeUxpbmUsXG4gICAgICAgICAgc3Ryb2tlOiBsaW5lQ29sb3IsXG4gICAgICAgICAgJ3N0cm9rZS13aWR0aCc6IDMsXG4gICAgICAgICAgJ3N0cm9rZS1kYXNoYXJyYXknOiAnNyA0JyxcbiAgICAgICAgfSksXG4gICAgICApO1xuXG4gICAgICAvLyBEcmFnIGhhbmRsZSBwaWxsIG9uIHJpZ2h0IHNpZGVcbiAgICAgIGNvbnN0IHRhZ0xhYmVsID0gYCR7aXNDZWlsaW5nID8gJ0NBUCcgOiAnRkxPT1InfSAke2Zvcm1hdFByaWNlKGRpc3BsYXlQLCBnb29kKX1gO1xuICAgICAgY29uc3QgdGFnVyA9IE1hdGgubWF4KDgyLCB0YWdMYWJlbC5sZW5ndGggKiA2LjgpO1xuICAgICAgZy5hcHBlbmRDaGlsZChcbiAgICAgICAgZWwoJ3JlY3QnLCB7XG4gICAgICAgICAgeDogTUFSR0lOLmxlZnQgKyBQTE9UX1cgLSB0YWdXIC0gNCxcbiAgICAgICAgICB5OiB5TGluZSAtIDExLFxuICAgICAgICAgIHdpZHRoOiB0YWdXLFxuICAgICAgICAgIGhlaWdodDogMjIsXG4gICAgICAgICAgcng6IDExLFxuICAgICAgICAgIGZpbGw6IGxpbmVDb2xvcixcbiAgICAgICAgICBzdHJva2U6ICcjZmZmZmZmJyxcbiAgICAgICAgICAnc3Ryb2tlLXdpZHRoJzogMS41LFxuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICBnLmFwcGVuZENoaWxkKFxuICAgICAgICBlbChcbiAgICAgICAgICAndGV4dCcsXG4gICAgICAgICAge1xuICAgICAgICAgICAgeDogTUFSR0lOLmxlZnQgKyBQTE9UX1cgLSB0YWdXIC8gMiAtIDQsXG4gICAgICAgICAgICB5OiB5TGluZSArIDQsXG4gICAgICAgICAgICAndGV4dC1hbmNob3InOiAnbWlkZGxlJyxcbiAgICAgICAgICAgIGZpbGw6ICcjZmZmZmZmJyxcbiAgICAgICAgICAgICdmb250LXNpemUnOiAxMCxcbiAgICAgICAgICAgICdmb250LXdlaWdodCc6IDcwMCxcbiAgICAgICAgICAgICdmb250LWZhbWlseSc6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB0YWdMYWJlbCxcbiAgICAgICAgKSxcbiAgICAgICk7XG5cbiAgICAgIC8vIFFzIGFuZCBRZCBkb3RzIG9uIHRoZSBjb250cm9sbGVkIHByaWNlIGxpbmUgd2hlbiBiaW5kaW5nXG4gICAgICBpZiAobS5pc0JpbmRpbmcpIHtcbiAgICAgICAgY29uc3QgeFMgPSB0aGlzLnFUb1gobS5xdHlTdXBwbGllZCwgbWF4USk7XG4gICAgICAgIGNvbnN0IHhEID0gdGhpcy5xVG9YKG0ucXR5RGVtYW5kZWQsIG1heFEpO1xuICAgICAgICBnLmFwcGVuZENoaWxkKGVsKCdjaXJjbGUnLCB7IGN4OiB4UywgY3k6IHlMaW5lLCByOiA1LCBmaWxsOiAnIzEwYjk4MScsIHN0cm9rZTogJyNmZmYnLCAnc3Ryb2tlLXdpZHRoJzogMS44IH0pKTtcbiAgICAgICAgZy5hcHBlbmRDaGlsZChlbCgnY2lyY2xlJywgeyBjeDogeEQsIGN5OiB5TGluZSwgcjogNSwgZmlsbDogJyMyNTYzZWInLCBzdHJva2U6ICcjZmZmJywgJ3N0cm9rZS13aWR0aCc6IDEuOCB9KSk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuc3ZnLmFwcGVuZENoaWxkKGcpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgTWFya2V0QXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7XG4gIGJ1aWxkRGF5UmVwb3J0LFxuICBjb21wdXRlTWFya2V0TWV0cmljcyxcbiAgZm9ybWF0UHJpY2UsXG4gIEdPT0RfT1JERVIsXG4gIEdPT0RTLFxuICBTSE9DS19MQUJFTFMsXG59IGZyb20gJy4vZWNvbic7XG5pbXBvcnQgeyBDT05DRVBUX0NBUkRTLCBHTE9TU0FSWV9JVEVNUywgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuL2VkdWNhdGlvbic7XG5pbXBvcnQgeyBHcmFwaFZpZXcgfSBmcm9tICcuL2dyYXBoVmlldyc7XG5pbXBvcnQgdHlwZSB7IFBsYXphU2NlbmUgfSBmcm9tICcuL3BsYXphU2NlbmUnO1xuaW1wb3J0IHR5cGUge1xuICBHb29kSWQsXG4gIEltYmFsYW5jZVR5cGUsXG4gIE1hcmtldE1ldHJpY3MsXG4gIFBvbGljeU1vZGUsXG4gIFNjcmVlblN0YXRlLFxuICBTaG9ja0lkLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIFVJQ29udHJvbGxlciB7XG4gIHByaXZhdGUgYXVkaW86IE1hcmtldEF1ZGlvO1xuICBwcml2YXRlIHBsYXphOiBQbGF6YVNjZW5lO1xuICBwcml2YXRlIGdyYXBoOiBHcmFwaFZpZXc7XG5cbiAgcHVibGljIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwdWJsaWMgc2NvcmUgPSAwO1xuICBwdWJsaWMgZGF5ID0gMTtcbiAgcHVibGljIGdvb2RJZDogR29vZElkID0gJ3N0cmF3YmVycmllcyc7XG4gIHB1YmxpYyBwb2xpY3k6IFBvbGljeU1vZGUgPSAnZnJlZSc7XG4gIHB1YmxpYyBjb250cm9sbGVkUHJpY2UgPSA4O1xuICBwdWJsaWMgc2hvY2s6IFNob2NrSWQgPSAnbm9ybWFsJztcbiAgcHVibGljIG1ldHJpY3M6IE1hcmtldE1ldHJpY3M7XG5cbiAgcHVibGljIHR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gIHB1YmxpYyB0dXRvcmlhbFN0ZXAgPSAwO1xuICBwcml2YXRlIHNlZW5Db25jZXB0cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIHByZXZJbWJhbGFuY2U6IEltYmFsYW5jZVR5cGUgPSAnYmFsYW5jZWQnO1xuICBwcml2YXRlIGhhc1Nob3duVHV0b3JpYWxPbmNlID0gZmFsc2U7XG5cbiAgLy8gRE9NIHJlZnNcbiAgcHJpdmF0ZSBlbFRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxTdGFydEJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxHb29kc0JhcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxBbGVydEJhbm5lcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxBbGVydFRleHQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsS3BpRXE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsS3BpRWZmOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEtwaUR3bDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxEcmFnSGludDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxQb2xpY3lCdG5zOiBOb2RlTGlzdE9mPEhUTUxCdXR0b25FbGVtZW50PjtcbiAgcHJpdmF0ZSBlbFByaWNlU2xpZGVyOiBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIGVsUHJpY2VUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxQcmljZVJlYWRvdXQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsUHJpY2VOb3RlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFNob2NrQnRuczogTm9kZUxpc3RPZjxIVE1MQnV0dG9uRWxlbWVudD47XG4gIHByaXZhdGUgZWxSdW5EYXlCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZWxEYXlOdW06IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsU2NvcmVOdW06IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsV2VhdGhlckljb246IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsV2VhdGhlckxhYmVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFBsYXphU3RhbGxOYW1lOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFBsYXphRWxhc3RpY2l0eTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxQbGF6YVRyYWRlZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxQbGF6YUltYmFsYW5jZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxNdXRlQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGVsQ29uY2VwdFRvYXN0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbENvbmNlcHRCYWRnZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxDb25jZXB0VGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQ29uY2VwdEJvZHk6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgZWxUdXRPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFR1dFNwb3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsVHV0QmFubmVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFR1dFBpbGw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsVHV0VGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsVHV0Qm9keTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxUdXRQcmV2OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFR1dE5leHQ6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZWxSZXBvcnRNb2RhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxHbG9zc2FyeU1vZGFsOiBIVE1MRWxlbWVudDtcblxuICBjb25zdHJ1Y3RvcihhdWRpbzogTWFya2V0QXVkaW8sIHBsYXphOiBQbGF6YVNjZW5lKSB7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMucGxhemEgPSBwbGF6YTtcblxuICAgIGNvbnN0IHN2Z0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Vjb24tZ3JhcGgnKSBhcyB1bmtub3duIGFzIFNWR1NWR0VsZW1lbnQ7XG4gICAgdGhpcy5ncmFwaCA9IG5ldyBHcmFwaFZpZXcoc3ZnRWwsIChuZXdQcmljZSkgPT4ge1xuICAgICAgaWYgKHRoaXMucG9saWN5ID09PSAnZnJlZScpIHJldHVybjtcbiAgICAgIHRoaXMuY29udHJvbGxlZFByaWNlID0gbmV3UHJpY2U7XG4gICAgICBjb25zdCBnID0gR09PRFNbdGhpcy5nb29kSWRdO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2xpZGVyVGljaygobmV3UHJpY2UgLSBnLnByaWNlU3RlcCkgLyBnLm1heFByaWNlKTtcbiAgICAgIHRoaXMucmVmcmVzaCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbFRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICAgIHRoaXMuZWxTdGFydEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtZ2FtZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuZWxHb29kc0JhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnb29kcy1zZWxlY3RvcicpITtcbiAgICB0aGlzLmVsQWxlcnRCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWxlcnQtYmFubmVyJykhO1xuICAgIHRoaXMuZWxBbGVydFRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWxlcnQtdGV4dCcpITtcbiAgICB0aGlzLmVsS3BpRXEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgna3BpLWVxLXByaWNlJykhO1xuICAgIHRoaXMuZWxLcGlFZmYgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgna3BpLWVmZmljaWVuY3knKSE7XG4gICAgdGhpcy5lbEtwaUR3bCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdrcGktZHdsJykhO1xuICAgIHRoaXMuZWxEcmFnSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdncmFwaC1kcmFnLWhpbnQnKSE7XG4gICAgdGhpcy5lbFBvbGljeUJ0bnMgPSBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKCcjcG9saWN5LW1vZGVzIC5zZWctYnRuJyk7XG4gICAgdGhpcy5lbFByaWNlU2xpZGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ByaWNlLXNsaWRlcicpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gICAgdGhpcy5lbFByaWNlVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHJpY2Utc2xpZGVyLXRpdGxlJykhO1xuICAgIHRoaXMuZWxQcmljZVJlYWRvdXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHJpY2UtcmVhZG91dCcpITtcbiAgICB0aGlzLmVsUHJpY2VOb3RlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ByaWNlLWJpbmRpbmctbm90ZScpITtcbiAgICB0aGlzLmVsU2hvY2tCdG5zID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgnI3Nob2NrLWJ1dHRvbnMgLnNob2NrLWJ0bicpO1xuICAgIHRoaXMuZWxSdW5EYXlCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJ1bi1kYXknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuZWxEYXlOdW0gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGF5LW51bWJlcicpITtcbiAgICB0aGlzLmVsU2NvcmVOdW0gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2NvcmUtbnVtYmVyJykhO1xuICAgIHRoaXMuZWxXZWF0aGVySWNvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3ZWF0aGVyLWljb24nKSE7XG4gICAgdGhpcy5lbFdlYXRoZXJMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3ZWF0aGVyLWxhYmVsJykhO1xuICAgIHRoaXMuZWxQbGF6YVN0YWxsTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwbGF6YS1zdGFsbC1uYW1lJykhO1xuICAgIHRoaXMuZWxQbGF6YUVsYXN0aWNpdHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGxhemEtZWxhc3RpY2l0eS1iYWRnZScpITtcbiAgICB0aGlzLmVsUGxhemFUcmFkZWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGxhemEtdHJhZGVkLWNvdW50JykhO1xuICAgIHRoaXMuZWxQbGF6YUltYmFsYW5jZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwbGF6YS1pbWJhbGFuY2UtY2hpcCcpITtcbiAgICB0aGlzLmVsTXV0ZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5lbENvbmNlcHRUb2FzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXRvYXN0JykhO1xuICAgIHRoaXMuZWxDb25jZXB0QmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1iYWRnZScpITtcbiAgICB0aGlzLmVsQ29uY2VwdFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtdGl0bGUnKSE7XG4gICAgdGhpcy5lbENvbmNlcHRCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtYm9keScpITtcblxuICAgIHRoaXMuZWxUdXRPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLW92ZXJsYXknKSE7XG4gICAgdGhpcy5lbFR1dFNwb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtc3BvdGxpZ2h0JykhO1xuICAgIHRoaXMuZWxUdXRCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtYmFubmVyJykhO1xuICAgIHRoaXMuZWxUdXRQaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1zdGVwLXBpbGwnKSE7XG4gICAgdGhpcy5lbFR1dFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC10aXRsZScpITtcbiAgICB0aGlzLmVsVHV0Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtYm9keScpITtcbiAgICB0aGlzLmVsVHV0UHJldiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LXByZXYnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmVsVHV0TmV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LW5leHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuZWxSZXBvcnRNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkYXktcmVwb3J0LW1vZGFsJykhO1xuICAgIHRoaXMuZWxHbG9zc2FyeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LW1vZGFsJykhO1xuXG4gICAgdGhpcy5tZXRyaWNzID0gY29tcHV0ZU1hcmtldE1ldHJpY3ModGhpcy5nb29kSWQsIHRoaXMuc2hvY2ssIHRoaXMucG9saWN5LCB0aGlzLmNvbnRyb2xsZWRQcmljZSk7XG5cbiAgICB0aGlzLmJ1aWxkR29vZHNUYWJzKCk7XG4gICAgdGhpcy5idWlsZEdsb3NzYXJ5KCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy51cGRhdGVNdXRlSWNvbigpO1xuICAgIHRoaXMucmVmcmVzaChmYWxzZSk7XG4gIH1cblxuICBwdWJsaWMgZW5hYmxlU3RhcnRCdXR0b24oKTogdm9pZCB7XG4gICAgdGhpcy5lbFN0YXJ0QnRuLmRpc2FibGVkID0gZmFsc2U7XG4gICAgdGhpcy5lbFN0YXJ0QnRuLnRleHRDb250ZW50ID0gJ09wZW4gdGhlIE1hcmtldCBQbGF6YSEnO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEdvb2RzVGFicygpOiB2b2lkIHtcbiAgICB0aGlzLmVsR29vZHNCYXIuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBpZCBvZiBHT09EX09SREVSKSB7XG4gICAgICBjb25zdCBnID0gR09PRFNbaWRdO1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9IGBnb29kLXRhYiAke2lkID09PSB0aGlzLmdvb2RJZCA/ICdhY3RpdmUnIDogJyd9YDtcbiAgICAgIGJ0bi5kYXRhc2V0Lmdvb2QgPSBpZDtcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuIGNsYXNzPVwiZ29vZC10YWItdG9wXCI+PHNwYW4+JHtnLmljb259PC9zcGFuPjxzcGFuPiR7Zy5zaG9ydE5hbWV9PC9zcGFuPjwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJnb29kLXRhYi1zdWIgJHtnLmVsYXN0aWNpdHl9XCI+JHtnLmVsYXN0aWNpdHl9PC9zcGFuPlxuICAgICAgYDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5pbml0T25HZXN0dXJlKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgICAgdGhpcy5zZWxlY3RHb29kKGlkKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5lbEdvb2RzQmFyLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEdsb3NzYXJ5KCk6IHZvaWQge1xuICAgIGNvbnN0IGxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktbGlzdCcpITtcbiAgICBsaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgaXRlbSBvZiBHTE9TU0FSWV9JVEVNUykge1xuICAgICAgY29uc3QgZGl2ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBkaXYuY2xhc3NOYW1lID0gJ2dsb3NzYXJ5LWl0ZW0nO1xuICAgICAgZGl2LmlubmVySFRNTCA9IGA8aDQ+JHtpdGVtLnRlcm19PC9oND48cD4ke2l0ZW0uZGVmfTwvcD5gO1xuICAgICAgbGlzdC5hcHBlbmRDaGlsZChkaXYpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICAvLyBTdGFydCBHYW1lIENUQVxuICAgIGNvbnN0IGhhbmRsZVN0YXJ0ID0gKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuZWxTdGFydEJ0bi5kaXNhYmxlZCB8fCB0aGlzLnNjcmVlbiAhPT0gJ3RpdGxlJykgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby5pbml0T25HZXN0dXJlKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDYXNoUmVnaXN0ZXIoKTtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgZG9jdW1lbnQuYm9keS5jbGFzc0xpc3QucmVtb3ZlKCdzY3JlZW4tdGl0bGUnKTtcbiAgICAgIHRoaXMuZWxUaXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnJlZnJlc2godHJ1ZSk7XG4gICAgICBpZiAoIXRoaXMuaGFzU2hvd25UdXRvcmlhbE9uY2UpIHtcbiAgICAgICAgdGhpcy5oYXNTaG93blR1dG9yaWFsT25jZSA9IHRydWU7XG4gICAgICAgIHRoaXMuc3RhcnRUdXRvcmlhbCgpO1xuICAgICAgfVxuICAgIH07XG4gICAgdGhpcy5lbFN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgaGFuZGxlU3RhcnQpO1xuICAgIHRoaXMuZWxUaXRsZU92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLmVsVGl0bGVPdmVybGF5KSBoYW5kbGVTdGFydCgpO1xuICAgIH0pO1xuXG4gICAgLy8gUG9saWN5IE1vZGUgYnV0dG9uc1xuICAgIHRoaXMuZWxQb2xpY3lCdG5zLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLmluaXRPbkdlc3R1cmUoKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgICBjb25zdCBtb2RlID0gYnRuLmRhdGFzZXQubW9kZSBhcyBQb2xpY3lNb2RlO1xuICAgICAgICB0aGlzLnNldFBvbGljeShtb2RlKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gUHJpY2Ugc2xpZGVyXG4gICAgdGhpcy5lbFByaWNlU2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5pbml0T25HZXN0dXJlKCk7XG4gICAgICBjb25zdCB2YWwgPSBOdW1iZXIodGhpcy5lbFByaWNlU2xpZGVyLnZhbHVlKTtcbiAgICAgIHRoaXMuY29udHJvbGxlZFByaWNlID0gdmFsO1xuICAgICAgY29uc3QgZyA9IEdPT0RTW3RoaXMuZ29vZElkXTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNsaWRlclRpY2soKHZhbCAtIGcucHJpY2VTdGVwKSAvIGcubWF4UHJpY2UpO1xuICAgICAgdGhpcy5yZWZyZXNoKHRydWUpO1xuICAgIH0pO1xuXG4gICAgLy8gTWFya2V0IFNob2NrIGJ1dHRvbnNcbiAgICB0aGlzLmVsU2hvY2tCdG5zLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLmluaXRPbkdlc3R1cmUoKTtcbiAgICAgICAgY29uc3Qgc2hvY2sgPSBidG4uZGF0YXNldC5zaG9jayBhcyBTaG9ja0lkO1xuICAgICAgICB0aGlzLnNldFNob2NrKHNob2NrKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gUnVuIE1hcmtldCBEYXlcbiAgICB0aGlzLmVsUnVuRGF5QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5pbml0T25HZXN0dXJlKCk7XG4gICAgICB0aGlzLnJ1bkRheSgpO1xuICAgIH0pO1xuXG4gICAgLy8gTmV4dCBEYXkgYnV0dG9uIGluc2lkZSByZXBvcnQgbW9kYWxcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtZGF5JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgdGhpcy5lbFJlcG9ydE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLmRheSArPSAxO1xuICAgICAgLy8gSW50cm9kdWNlIGEgZ2VudGxlIGR5bmFtaWMgd2VhdGhlciBjeWNsZSBldmVyeSBjb3VwbGUgb2YgZGF5c1xuICAgICAgY29uc3QgY3ljbGU6IFNob2NrSWRbXSA9IFsnbm9ybWFsJywgJ3JhaW5zdG9ybScsICdjcmF6ZScsICdoYXJ2ZXN0J107XG4gICAgICBjb25zdCBuZXh0U2hvY2sgPSBjeWNsZVsodGhpcy5kYXkgLSAxKSAlIGN5Y2xlLmxlbmd0aF07XG4gICAgICB0aGlzLnNob2NrID0gbmV4dFNob2NrO1xuICAgICAgdGhpcy5yZWZyZXNoKHRydWUpO1xuICAgIH0pO1xuXG4gICAgLy8gTXV0ZSwgVHV0b3JpYWwsIEdsb3NzYXJ5IGJ1dHRvbnNcbiAgICB0aGlzLmVsTXV0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8uaW5pdE9uR2VzdHVyZSgpO1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVJY29uKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dG9yaWFsJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5pbml0T25HZXN0dXJlKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlUdXRvcmlhbENoaW1lKCk7XG4gICAgICB0aGlzLnN0YXJ0VHV0b3JpYWwoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnknKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLmluaXRPbkdlc3R1cmUoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuZWxHbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1nbG9zc2FyeScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuZWxHbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEdsb3NzYXJ5TW9kYWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLmVsR2xvc3NhcnlNb2RhbCkgdGhpcy5lbEdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICAvLyBDb25jZXB0IHRvYXN0IGRpc21pc3NcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLWNvbmNlcHQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLmVsQ29uY2VwdFRvYXN0LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgLy8gVHV0b3JpYWwgbmF2aWdhdGlvblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LXNraXAnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLmRpc21pc3NUdXRvcmlhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbFR1dFByZXYuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPiAwKSB7XG4gICAgICAgIHRoaXMudHV0b3JpYWxTdGVwIC09IDE7XG4gICAgICAgIHRoaXMucmVuZGVyVHV0b3JpYWxTdGVwKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsVHV0TmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVR1dG9yaWFsQ2hpbWUoKTtcbiAgICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA8IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgKz0gMTtcbiAgICAgICAgdGhpcy5yZW5kZXJUdXRvcmlhbFN0ZXAoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZGlzbWlzc1R1dG9yaWFsKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBSZS1wb3NpdGlvbiB0dXRvcmlhbCBzcG90bGlnaHQgb24gd2luZG93IHJlc2l6ZVxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy50dXRvcmlhbEFjdGl2ZSkgdGhpcy5yZW5kZXJUdXRvcmlhbFN0ZXAoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUljb24oKTogdm9pZCB7XG4gICAgdGhpcy5lbE11dGVCdG4udGV4dENvbnRlbnQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0R29vZChpZDogR29vZElkKTogdm9pZCB7XG4gICAgY29uc3QgcHJldkVsYXN0aWNpdHkgPSBHT09EU1t0aGlzLmdvb2RJZF0uZWxhc3RpY2l0eTtcbiAgICB0aGlzLmdvb2RJZCA9IGlkO1xuICAgIGNvbnN0IGcgPSBHT09EU1tpZF07XG4gICAgLy8gUmVzZXQgcG9saWN5IHByaWNlIGNsZWFubHkgbmVhciB0aGUgbmV3IGdvb2QncyBlcXVpbGlicml1bVxuICAgIGNvbnN0IGJhc2VNZXRyaWNzID0gY29tcHV0ZU1hcmtldE1ldHJpY3MoaWQsIHRoaXMuc2hvY2ssICdmcmVlJywgMCk7XG4gICAgaWYgKHRoaXMucG9saWN5ID09PSAnY2VpbGluZycpIHtcbiAgICAgIHRoaXMuY29udHJvbGxlZFByaWNlID0gTWF0aC5tYXgoXG4gICAgICAgIGcucHJpY2VTdGVwLFxuICAgICAgICBNYXRoLnJvdW5kKChiYXNlTWV0cmljcy5lcVByaWNlICogMC43MikgLyBnLnByaWNlU3RlcCkgKiBnLnByaWNlU3RlcCxcbiAgICAgICk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBvbGljeSA9PT0gJ2Zsb29yJykge1xuICAgICAgdGhpcy5jb250cm9sbGVkUHJpY2UgPSBNYXRoLm1pbihcbiAgICAgICAgZy5tYXhQcmljZSAtIGcucHJpY2VTdGVwLFxuICAgICAgICBNYXRoLnJvdW5kKChiYXNlTWV0cmljcy5lcVByaWNlICogMS4yOCkgLyBnLnByaWNlU3RlcCkgKiBnLnByaWNlU3RlcCxcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY29udHJvbGxlZFByaWNlID0gYmFzZU1ldHJpY3MuZXFQcmljZTtcbiAgICB9XG5cbiAgICB0aGlzLnJlZnJlc2godHJ1ZSk7XG5cbiAgICBpZiAocHJldkVsYXN0aWNpdHkgIT09IGcuZWxhc3RpY2l0eSAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnR1dG9yaWFsQWN0aXZlKSB7XG4gICAgICB0aGlzLm1heWJlU2hvd0NvbmNlcHQoJ2VsYXN0aWNpdHknKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0UG9saWN5KG1vZGU6IFBvbGljeU1vZGUsIGV4cGxpY2l0UHJpY2U/OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnBvbGljeSA9IG1vZGU7XG4gICAgY29uc3QgZyA9IEdPT0RTW3RoaXMuZ29vZElkXTtcbiAgICBjb25zdCBlcVAgPSBjb21wdXRlTWFya2V0TWV0cmljcyh0aGlzLmdvb2RJZCwgdGhpcy5zaG9jaywgJ2ZyZWUnLCAwKS5lcVByaWNlO1xuICAgIGlmIChleHBsaWNpdFByaWNlICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIHRoaXMuY29udHJvbGxlZFByaWNlID0gZXhwbGljaXRQcmljZTtcbiAgICB9IGVsc2UgaWYgKG1vZGUgPT09ICdjZWlsaW5nJykge1xuICAgICAgdGhpcy5jb250cm9sbGVkUHJpY2UgPSBNYXRoLm1heChcbiAgICAgICAgZy5wcmljZVN0ZXAsXG4gICAgICAgIE1hdGgucm91bmQoKGVxUCAqIDAuNykgLyBnLnByaWNlU3RlcCkgKiBnLnByaWNlU3RlcCxcbiAgICAgICk7XG4gICAgfSBlbHNlIGlmIChtb2RlID09PSAnZmxvb3InKSB7XG4gICAgICB0aGlzLmNvbnRyb2xsZWRQcmljZSA9IE1hdGgubWluKFxuICAgICAgICBnLm1heFByaWNlIC0gZy5wcmljZVN0ZXAsXG4gICAgICAgIE1hdGgucm91bmQoKGVxUCAqIDEuMykgLyBnLnByaWNlU3RlcCkgKiBnLnByaWNlU3RlcCxcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY29udHJvbGxlZFByaWNlID0gZXFQO1xuICAgIH1cbiAgICB0aGlzLnJlZnJlc2godHJ1ZSk7XG4gIH1cblxuICBwdWJsaWMgc2V0U2hvY2soc2hvY2s6IFNob2NrSWQpOiB2b2lkIHtcbiAgICBjb25zdCBwcmV2U2hvY2sgPSB0aGlzLnNob2NrO1xuICAgIHRoaXMuc2hvY2sgPSBzaG9jaztcbiAgICB0aGlzLmF1ZGlvLnBsYXlDdXJ2ZVNoaWZ0KHNob2NrID09PSAnY3JhemUnIHx8IHNob2NrID09PSAnaGFydmVzdCcpO1xuICAgIHRoaXMucmVmcmVzaCh0cnVlKTtcbiAgICBpZiAoc2hvY2sgIT09ICdub3JtYWwnICYmIHByZXZTaG9jayAhPT0gc2hvY2sgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy50dXRvcmlhbEFjdGl2ZSkge1xuICAgICAgdGhpcy5tYXliZVNob3dDb25jZXB0KCdzaG9jaycpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBydW5EYXkoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy50dXRvcmlhbEFjdGl2ZSkgdGhpcy5kaXNtaXNzVHV0b3JpYWwoKTtcblxuICAgIGNvbnN0IHJlcG9ydCA9IGJ1aWxkRGF5UmVwb3J0KHRoaXMuZGF5LCB0aGlzLm1ldHJpY3MpO1xuICAgIHRoaXMuc2NvcmUgKz0gcmVwb3J0LnNjb3JlRGVsdGE7XG5cbiAgICAvLyBUcmlnZ2VyIFBsYXphIGVuZC1vZi1kYXkgcm90IG9yIGNsZWFyYW5jZSBhbmltYXRpb24gJiBzb3VuZFxuICAgIHRoaXMucGxhemEudHJpZ2dlckRheUVuZFZpc3VhbChyZXBvcnQucmVzb2x1dGlvblR5cGUpO1xuICAgIGlmIChyZXBvcnQucmVzb2x1dGlvblR5cGUgPT09ICdyb3QnKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlSb3RTcGxhdCgpO1xuICAgIH0gZWxzZSBpZiAocmVwb3J0LnJlc29sdXRpb25UeXBlID09PSAnY2xlYXJhbmNlJykge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xlYXJhbmNlQmVsbCgpO1xuICAgIH0gZWxzZSBpZiAocmVwb3J0LnJlc29sdXRpb25UeXBlID09PSAnc2hvcnRhZ2UnKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlXYXJuaW5nQ2hpbWUoJ3Nob3J0YWdlJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNhc2hSZWdpc3RlcigpO1xuICAgIH1cblxuICAgIC8vIFBvcHVsYXRlIHJlcG9ydCBtb2RhbFxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXBvcnQtZGF5LWJhZGdlJykhLnRleHRDb250ZW50ID0gYERBWSAke3JlcG9ydC5kYXl9IENPTVBMRVRFIFx1MjAyMiAke3JlcG9ydC5nb29kTmFtZS50b1VwcGVyQ2FzZSgpfWA7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcG9ydC1oZWFkbGluZScpIS50ZXh0Q29udGVudCA9IHJlcG9ydC5oZWFkbGluZTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwb3J0LXN1YicpIS50ZXh0Q29udGVudCA9IHJlcG9ydC5zdWJ0ZXh0O1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXAtc2F0aXNmYWN0aW9uJykhLnRleHRDb250ZW50ID0gYCR7cmVwb3J0LnNhdGlzZmFjdGlvblBjdH0lYDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwLWVmZmljaWVuY3knKSEudGV4dENvbnRlbnQgPSBgJHtyZXBvcnQuZWZmaWNpZW5jeVBjdH0lYDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwLWltYmFsYW5jZScpIS50ZXh0Q29udGVudCA9XG4gICAgICByZXBvcnQuaW1iYWxhbmNlVHlwZSA9PT0gJ2JhbGFuY2VkJ1xuICAgICAgICA/ICdCYWxhbmNlZCdcbiAgICAgICAgOiByZXBvcnQuaW1iYWxhbmNlVHlwZSA9PT0gJ3Nob3J0YWdlJ1xuICAgICAgICAgID8gYC0ke3JlcG9ydC5pbWJhbGFuY2VBbW91bnR9IHNob3J0YFxuICAgICAgICAgIDogYCske3JlcG9ydC5pbWJhbGFuY2VBbW91bnR9IGV4dHJhYDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwLXBvaW50cycpIS50ZXh0Q29udGVudCA9IGArJHtyZXBvcnQuc2NvcmVEZWx0YX1gO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXBvcnQtdGFrZWF3YXknKSEuaW5uZXJIVE1MID0gYDxzdHJvbmc+UmVhbC1Xb3JsZCBUYWtlYXdheTo8L3N0cm9uZz4gJHtyZXBvcnQudGFrZWF3YXl9YDtcblxuICAgIHRoaXMuZWxTY29yZU51bS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNjb3JlKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdyZXBvcnQnO1xuICAgIHRoaXMuZWxSZXBvcnRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydFR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMudHV0b3JpYWxBY3RpdmUgPSB0cnVlO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICB0aGlzLmVsQ29uY2VwdFRvYXN0LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZWxUdXRCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5lbFR1dE92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgLy8gV2FpdCBvbmUgbGF5b3V0IGZyYW1lIHNvIGdyaWQgc2V0dGxlcyBhZnRlciBzaG93aW5nIGRvY2tlZCB0dXRvcmlhbCBiYW5uZXJcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKCkgPT4gdGhpcy5yZW5kZXJUdXRvcmlhbFN0ZXAoKSk7XG4gIH1cblxuICBwdWJsaWMgZGlzbWlzc1R1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMudHV0b3JpYWxBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmVsVHV0QmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZWxUdXRPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUdXRvcmlhbFN0ZXAoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3RoaXMudHV0b3JpYWxTdGVwXTtcbiAgICB0aGlzLmVsVHV0UGlsbC50ZXh0Q29udGVudCA9IGBTdGVwICR7dGhpcy50dXRvcmlhbFN0ZXAgKyAxfSBvZiAke1RVVE9SSUFMX1NURVBTLmxlbmd0aH1gO1xuICAgIHRoaXMuZWxUdXRUaXRsZS50ZXh0Q29udGVudCA9IHN0ZXAudGl0bGU7XG4gICAgdGhpcy5lbFR1dEJvZHkudGV4dENvbnRlbnQgPSBzdGVwLmJvZHk7XG4gICAgdGhpcy5lbFR1dFByZXYuc3R5bGUuZGlzcGxheSA9IHRoaXMudHV0b3JpYWxTdGVwID09PSAwID8gJ25vbmUnIDogJ2lubGluZS1mbGV4JztcbiAgICB0aGlzLmVsVHV0TmV4dC50ZXh0Q29udGVudCA9IHRoaXMudHV0b3JpYWxTdGVwID09PSBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxID8gJ0RvbmUhJyA6ICdOZXh0IFx1MjE5Mic7XG5cbiAgICBjb25zdCB0YXJnZXQgPSBkb2N1bWVudC5xdWVyeVNlbGVjdG9yKHN0ZXAudGFyZ2V0U2VsZWN0b3IpO1xuICAgIGNvbnN0IHZ3ID0gd2luZG93LmlubmVyV2lkdGg7XG4gICAgY29uc3QgdmggPSB3aW5kb3cuaW5uZXJIZWlnaHQ7XG5cbiAgICBsZXQgcmVjdCA9IHsgbGVmdDogdncgKiAwLjI1LCB0b3A6IHZoICogMC4yNSwgd2lkdGg6IHZ3ICogMC41LCBoZWlnaHQ6IHZoICogMC4zIH07XG4gICAgaWYgKHRhcmdldCkge1xuICAgICAgY29uc3QgciA9IHRhcmdldC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIGlmIChyLndpZHRoID4gNCAmJiByLmhlaWdodCA+IDQpIHtcbiAgICAgICAgY29uc3QgcGFkID0gNjtcbiAgICAgICAgcmVjdCA9IHtcbiAgICAgICAgICBsZWZ0OiBNYXRoLm1heCg0LCByLmxlZnQgLSBwYWQpLFxuICAgICAgICAgIHRvcDogTWF0aC5tYXgoNCwgci50b3AgLSBwYWQpLFxuICAgICAgICAgIHdpZHRoOiBNYXRoLm1pbih2dyAtIDgsIHIud2lkdGggKyBwYWQgKiAyKSxcbiAgICAgICAgICBoZWlnaHQ6IE1hdGgubWluKHZoIC0gOCwgci5oZWlnaHQgKyBwYWQgKiAyKSxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmVsVHV0U3BvdC5zdHlsZS5sZWZ0ID0gYCR7cmVjdC5sZWZ0fXB4YDtcbiAgICB0aGlzLmVsVHV0U3BvdC5zdHlsZS50b3AgPSBgJHtyZWN0LnRvcH1weGA7XG4gICAgdGhpcy5lbFR1dFNwb3Quc3R5bGUud2lkdGggPSBgJHtyZWN0LndpZHRofXB4YDtcbiAgICB0aGlzLmVsVHV0U3BvdC5zdHlsZS5oZWlnaHQgPSBgJHtyZWN0LmhlaWdodH1weGA7XG4gIH1cblxuICBwcml2YXRlIG1heWJlU2hvd0NvbmNlcHQoa2V5OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zZWVuQ29uY2VwdHMuaGFzKGtleSkgfHwgdGhpcy50dXRvcmlhbEFjdGl2ZSB8fCB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3QgY2FyZCA9IENPTkNFUFRfQ0FSRFNba2V5XTtcbiAgICBpZiAoIWNhcmQpIHJldHVybjtcbiAgICB0aGlzLnNlZW5Db25jZXB0cy5hZGQoa2V5KTtcbiAgICB0aGlzLmVsQ29uY2VwdEJhZGdlLnRleHRDb250ZW50ID0gY2FyZC5iYWRnZTtcbiAgICB0aGlzLmVsQ29uY2VwdFRpdGxlLnRleHRDb250ZW50ID0gY2FyZC50aXRsZTtcbiAgICB0aGlzLmVsQ29uY2VwdEJvZHkudGV4dENvbnRlbnQgPSBjYXJkLmJvZHk7XG4gICAgdGhpcy5lbENvbmNlcHRUb2FzdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyByZWZyZXNoKHdpdGhBdWRpb0ZlZWRiYWNrID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gR09PRFNbdGhpcy5nb29kSWRdO1xuICAgIHRoaXMubWV0cmljcyA9IGNvbXB1dGVNYXJrZXRNZXRyaWNzKHRoaXMuZ29vZElkLCB0aGlzLnNob2NrLCB0aGlzLnBvbGljeSwgdGhpcy5jb250cm9sbGVkUHJpY2UpO1xuICAgIGNvbnN0IG0gPSB0aGlzLm1ldHJpY3M7XG5cbiAgICAvLyBVcGRhdGUgZ29vZHMgYWN0aXZlIHRhYlxuICAgIHRoaXMuZWxHb29kc0Jhci5xdWVyeVNlbGVjdG9yQWxsKCcuZ29vZC10YWInKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCAoYnRuIGFzIEhUTUxFbGVtZW50KS5kYXRhc2V0Lmdvb2QgPT09IHRoaXMuZ29vZElkKTtcbiAgICB9KTtcblxuICAgIC8vIFVwZGF0ZSBQb2xpY3kgc2VnbWVudGVkIGJ1dHRvbnNcbiAgICB0aGlzLmVsUG9saWN5QnRucy5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBidG4uZGF0YXNldC5tb2RlID09PSB0aGlzLnBvbGljeSk7XG4gICAgfSk7XG5cbiAgICAvLyBVcGRhdGUgU2hvY2sgYnV0dG9uc1xuICAgIHRoaXMuZWxTaG9ja0J0bnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYnRuLmRhdGFzZXQuc2hvY2sgPT09IHRoaXMuc2hvY2spO1xuICAgIH0pO1xuXG4gICAgLy8gVXBkYXRlIFNsaWRlciByYW5nZSAmIHN0YXRlXG4gICAgdGhpcy5lbFByaWNlU2xpZGVyLm1pbiA9IFN0cmluZyhnLnByaWNlU3RlcCk7XG4gICAgdGhpcy5lbFByaWNlU2xpZGVyLm1heCA9IFN0cmluZyhnLm1heFByaWNlIC0gZy5wcmljZVN0ZXApO1xuICAgIHRoaXMuZWxQcmljZVNsaWRlci5zdGVwID0gU3RyaW5nKGcucHJpY2VTdGVwKTtcbiAgICBjb25zdCBzbGlkZXJWYWwgPSB0aGlzLnBvbGljeSA9PT0gJ2ZyZWUnID8gbS5lcVByaWNlIDogdGhpcy5jb250cm9sbGVkUHJpY2U7XG4gICAgdGhpcy5lbFByaWNlU2xpZGVyLnZhbHVlID0gU3RyaW5nKHNsaWRlclZhbCk7XG4gICAgdGhpcy5lbFByaWNlU2xpZGVyLmRpc2FibGVkID0gdGhpcy5wb2xpY3kgPT09ICdmcmVlJztcblxuICAgIHRoaXMuZWxQcmljZVRpdGxlLnRleHRDb250ZW50ID1cbiAgICAgIHRoaXMucG9saWN5ID09PSAnZnJlZSdcbiAgICAgICAgPyAnRXF1aWxpYnJpdW0gTWFya2V0IFByaWNlJ1xuICAgICAgICA6IHRoaXMucG9saWN5ID09PSAnY2VpbGluZydcbiAgICAgICAgICA/ICdQcmljZSBDZWlsaW5nIChNYXggQWxsb3dlZCknXG4gICAgICAgICAgOiAnUHJpY2UgRmxvb3IgKE1pbiBBbGxvd2VkKSc7XG4gICAgdGhpcy5lbFByaWNlUmVhZG91dC50ZXh0Q29udGVudCA9IGZvcm1hdFByaWNlKHNsaWRlclZhbCwgZyk7XG5cbiAgICBpZiAodGhpcy5wb2xpY3kgPT09ICdmcmVlJykge1xuICAgICAgdGhpcy5lbFByaWNlTm90ZS50ZXh0Q29udGVudCA9IGcuc2hvY2tzW3RoaXMuc2hvY2tdLm5vdGU7XG4gICAgICB0aGlzLmVsRHJhZ0hpbnQudGV4dENvbnRlbnQgPSAnRXF1aWxpYnJpdW0gY2xlYXJzIHRoZSBtYXJrZXQgYXV0b21hdGljYWxseSc7XG4gICAgfSBlbHNlIGlmIChtLmlzQmluZGluZykge1xuICAgICAgdGhpcy5lbFByaWNlTm90ZS50ZXh0Q29udGVudCA9XG4gICAgICAgIHRoaXMucG9saWN5ID09PSAnY2VpbGluZydcbiAgICAgICAgICA/IGBCaW5kaW5nIGNlaWxpbmcgYmVsb3cgUCogKCR7Zm9ybWF0UHJpY2UobS5lcVByaWNlLCBnKX0pIFx1MjAxNCBzZWxsZXJzIGJyaW5nIG9ubHkgJHtNYXRoLnJvdW5kKG0ucXR5U3VwcGxpZWQpfSB3aGlsZSAke01hdGgucm91bmQobS5xdHlEZW1hbmRlZCl9IGJ1eWVycyB3YW50IHRvIGJ1eSFgXG4gICAgICAgICAgOiBgQmluZGluZyBmbG9vciBhYm92ZSBQKiAoJHtmb3JtYXRQcmljZShtLmVxUHJpY2UsIGcpfSkgXHUyMDE0IHNlbGxlcnMgYnJpbmcgJHtNYXRoLnJvdW5kKG0ucXR5U3VwcGxpZWQpfSB3aGlsZSBvbmx5ICR7TWF0aC5yb3VuZChtLnF0eURlbWFuZGVkKX0gYnV5ZXJzIHdpbGwgcGF5IWA7XG4gICAgICB0aGlzLmVsRHJhZ0hpbnQudGV4dENvbnRlbnQgPSAnRHJhZyB0aGUgZGFzaGVkIHByaWNlIGxpbmUgb3Igc2xpZGVyISc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZWxQcmljZU5vdGUudGV4dENvbnRlbnQgPSBgTm9uLWJpbmRpbmchIE1hcmtldCBzdGlsbCBzZXR0bGVzIGF0IEVxdWlsaWJyaXVtIFAqICgke2Zvcm1hdFByaWNlKG0uZXFQcmljZSwgZyl9KS5gO1xuICAgICAgdGhpcy5lbERyYWdIaW50LnRleHRDb250ZW50ID0gJ01vdmUgdGhlIGxpbmUgYWNyb3NzIEUgdG8gbWFrZSBpdCBiaW5kaW5nJztcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgS1BJIGNoaXBzXG4gICAgdGhpcy5lbEtwaUVxLnRleHRDb250ZW50ID0gZm9ybWF0UHJpY2UobS5lcVByaWNlLCBnKTtcbiAgICB0aGlzLmVsS3BpRWZmLnRleHRDb250ZW50ID0gYCR7bS5lZmZpY2llbmN5UGN0fSVgO1xuICAgIHRoaXMuZWxLcGlEd2wudGV4dENvbnRlbnQgPSBgJCR7TWF0aC5yb3VuZChtLmR3bERvbGxhcnMpLnRvTG9jYWxlU3RyaW5nKCdlbi1VUycpfWA7XG5cbiAgICAvLyBVcGRhdGUgR3JhcGhpY2FsIEFsZXJ0IEJhbm5lclxuICAgIHRoaXMuZWxBbGVydEJhbm5lci5jbGFzc05hbWUgPSBgYWxlcnQtYmFubmVyICR7bS5pbWJhbGFuY2VUeXBlfWA7XG4gICAgaWYgKG0uaW1iYWxhbmNlVHlwZSA9PT0gJ3Nob3J0YWdlJykge1xuICAgICAgdGhpcy5lbEFsZXJ0VGV4dC50ZXh0Q29udGVudCA9IGBTSE9SVEFHRSEgJHttLmltYmFsYW5jZUFtb3VudH0gJHtnLnVuaXRMYWJlbH0gc2hvcnQgXHUyMDE0IGxpbmVzIHN0cmV0Y2hpbmcgb3V0IHRoZSBkb29yIWA7XG4gICAgfSBlbHNlIGlmIChtLmltYmFsYW5jZVR5cGUgPT09ICdzdXJwbHVzJykge1xuICAgICAgY29uc3QgcmlzayA9IGcucGVyaXNoYWJsZSA9PT0gJ3JvdCcgPyAncmlzayBvZiByb3R0aW5nIGNyYXRlcyEnIDogJ2NsZWFyYW5jZSBkaXNjb3VudHMgbmVlZGVkISc7XG4gICAgICB0aGlzLmVsQWxlcnRUZXh0LnRleHRDb250ZW50ID0gYFNVUlBMVVMhICR7bS5pbWJhbGFuY2VBbW91bnR9IHVuc29sZCAke2cudW5pdExhYmVsfSBwaWxpbmcgdXAgXHUyMDE0ICR7cmlza31gO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVsQWxlcnRUZXh0LnRleHRDb250ZW50ID0gYEJhbGFuY2VkIGF0IEVxdWlsaWJyaXVtISAke01hdGgucm91bmQobS5xdHlUcmFkZWQpfSAke2cudW5pdExhYmVsfSB0cmFkZWQgYXQgJHtmb3JtYXRQcmljZShtLmFjdGl2ZVByaWNlLCBnKX0uYDtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgUGxhemEgSFVEIHBpbGxzXG4gICAgdGhpcy5lbERheU51bS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLmRheSk7XG4gICAgdGhpcy5lbFNjb3JlTnVtLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2NvcmUpO1xuICAgIHRoaXMuZWxXZWF0aGVySWNvbi50ZXh0Q29udGVudCA9IFNIT0NLX0xBQkVMU1t0aGlzLnNob2NrXS5pY29uO1xuICAgIHRoaXMuZWxXZWF0aGVyTGFiZWwudGV4dENvbnRlbnQgPSBTSE9DS19MQUJFTFNbdGhpcy5zaG9ja10ubmFtZTtcbiAgICB0aGlzLmVsUGxhemFTdGFsbE5hbWUudGV4dENvbnRlbnQgPSBgJHtnLmljb259ICR7Zy5uYW1lfWA7XG4gICAgdGhpcy5lbFBsYXphRWxhc3RpY2l0eS50ZXh0Q29udGVudCA9IGcuZWxhc3RpY2l0eUxhYmVsO1xuICAgIHRoaXMuZWxQbGF6YUVsYXN0aWNpdHkuY2xhc3NOYW1lID0gYGVsYXN0aWNpdHktYmFkZ2UgJHtnLmVsYXN0aWNpdHl9YDtcbiAgICB0aGlzLmVsUGxhemFUcmFkZWQudGV4dENvbnRlbnQgPSBTdHJpbmcoTWF0aC5yb3VuZChtLnF0eVRyYWRlZCkpO1xuXG4gICAgdGhpcy5lbFBsYXphSW1iYWxhbmNlLmNsYXNzTmFtZSA9IGBjb3VudC1jaGlwICR7bS5pbWJhbGFuY2VUeXBlfWA7XG4gICAgdGhpcy5lbFBsYXphSW1iYWxhbmNlLnRleHRDb250ZW50ID1cbiAgICAgIG0uaW1iYWxhbmNlVHlwZSA9PT0gJ3Nob3J0YWdlJ1xuICAgICAgICA/IGBcdTI2QTBcdUZFMEYgUXVldWU6IC0ke20uaW1iYWxhbmNlQW1vdW50fWBcbiAgICAgICAgOiBtLmltYmFsYW5jZVR5cGUgPT09ICdzdXJwbHVzJ1xuICAgICAgICAgID8gYFx1RDgzRFx1RENFNiBFeHRyYTogKyR7bS5pbWJhbGFuY2VBbW91bnR9YFxuICAgICAgICAgIDogJ1x1MjY5Nlx1RkUwRiBCYWxhbmNlZCc7XG5cbiAgICAvLyBSZW5kZXIgU1ZHIEdyYXBoICYgdXBkYXRlIFBoYXNlciBQbGF6YVxuICAgIHRoaXMuZ3JhcGgucmVuZGVyKG0pO1xuICAgIHRoaXMucGxhemEuYXBwbHlNZXRyaWNzKG0sIHdpdGhBdWRpb0ZlZWRiYWNrKTtcblxuICAgIC8vIFRyaWdnZXIgd2FybmluZyBjaGltZSAmIGNvbnRleHR1YWwgY29uY2VwdCB0aXBzIHdoZW4gaW1iYWxhbmNlIHN0YXRlIGNoYW5nZXNcbiAgICBpZiAod2l0aEF1ZGlvRmVlZGJhY2sgJiYgbS5pbWJhbGFuY2VUeXBlICE9PSB0aGlzLnByZXZJbWJhbGFuY2UpIHtcbiAgICAgIGlmIChtLmltYmFsYW5jZVR5cGUgPT09ICdzaG9ydGFnZScpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5V2FybmluZ0NoaW1lKCdzaG9ydGFnZScpO1xuICAgICAgICB0aGlzLm1heWJlU2hvd0NvbmNlcHQoJ2NlaWxpbmdfc2hvcnRhZ2UnKTtcbiAgICAgIH0gZWxzZSBpZiAobS5pbWJhbGFuY2VUeXBlID09PSAnc3VycGx1cycpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5V2FybmluZ0NoaW1lKCdzdXJwbHVzJyk7XG4gICAgICAgIHRoaXMubWF5YmVTaG93Q29uY2VwdCgnZmxvb3Jfc3VycGx1cycpO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAod2l0aEF1ZGlvRmVlZGJhY2sgJiYgbS5kd2xEb2xsYXJzID4gMCAmJiB0aGlzLnNlZW5Db25jZXB0cy5zaXplID4gMCAmJiAhdGhpcy5zZWVuQ29uY2VwdHMuaGFzKCdkd2wnKSkge1xuICAgICAgLy8gU2hvdyBEV0wgdGlwIHRoZSBzZWNvbmQgdGltZSB0aGV5IGNyZWF0ZSBhIGJpbmRpbmcgcmVzdHJpY3Rpb25cbiAgICAgIGlmIChcbiAgICAgICAgKG0uaW1iYWxhbmNlVHlwZSA9PT0gJ3Nob3J0YWdlJyAmJiB0aGlzLnNlZW5Db25jZXB0cy5oYXMoJ2NlaWxpbmdfc2hvcnRhZ2UnKSkgfHxcbiAgICAgICAgKG0uaW1iYWxhbmNlVHlwZSA9PT0gJ3N1cnBsdXMnICYmIHRoaXMuc2VlbkNvbmNlcHRzLmhhcygnZmxvb3Jfc3VycGx1cycpKVxuICAgICAgKSB7XG4gICAgICAgIHRoaXMubWF5YmVTaG93Q29uY2VwdCgnZHdsJyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5wcmV2SW1iYWxhbmNlID0gbS5pbWJhbGFuY2VUeXBlO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQzREbkIsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsUUFDQyxDQUFDLFVBQVU7QUFDVCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixvQkFBUSxLQUFLO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLENBQUMsUUFBUTtBQUNQLHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNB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Q3ZCO0FBRUEsV0FBTyxPQUFPO0FBQUEsTUFDWixJQUFJLFFBQVE7QUFDVixlQUFPLFNBQVM7QUFBQSxNQUNsQjtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixxQkFBVyxlQUFlLEVBQUU7QUFBQSxRQUM5QjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQVE7QUFDTixhQUFLLE1BQU0sTUFBTSxZQUFZO0FBQUEsTUFDL0I7QUFBQSxNQUNBLFNBQVM7QUFDUCxhQUFLLE1BQU0sT0FBTyxZQUFZO0FBQUEsTUFDaEM7QUFBQSxNQUNBLFdBQVcsSUFBWTtBQUNyQixXQUFHLFdBQVcsRUFBRTtBQUFBLE1BQ2xCO0FBQUEsTUFDQSxVQUFVLE1BQWtCLE9BQWdCO0FBQzFDLFdBQUcsVUFBVSxNQUFNLEtBQUs7QUFBQSxNQUMxQjtBQUFBLE1BQ0EsU0FBUyxPQUFnQjtBQUN2QixXQUFHLFNBQVMsS0FBSztBQUFBLE1BQ25CO0FBQUEsTUFDQSxTQUFTO0FBQ1AsV0FBRyxPQUFPO0FBQUEsTUFDWjtBQUFBLE1BQ0Esa0JBQWtCO0FBQ2hCLFdBQUcsZ0JBQWdCO0FBQUEsTUFDckI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUs7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImRpc3QiLCAic2NvcmVEZWx0YSIsICJ4RXEiLCAieUVxIiwgImVsIiwgIlBoYXNlciJdCn0K
