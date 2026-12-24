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

  // ../tmp/pf-build-phaser-shim-aY0PDX/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-aY0PDX/phaser-global-shim.cjs"(exports, module) {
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

  // src/data/scenarios.ts
  var CONCEPTS = {
    negative_externality: {
      id: "negative_externality",
      kicker: "Market Failure #1 \u2022 Negative Externality",
      title: "Factory Smoke & Pigouvian Taxes",
      body: "When a factory makes goods, it pays for steel and electricity\u2014but not for the smoke drifting over town homes. That hidden cost to neighbors is a Negative Externality. A Pigouvian Pollution Fee charges the factory for each ton of smoke, making its private cost match the true social cost!",
      realWorld: "Many cities and countries put a price on carbon emissions or industrial air pollution. Factories then install cleaner filters or cut waste, and the town can spend the fee revenue on parks, transit, or clean energy."
    },
    public_good: {
      id: "public_good",
      kicker: "Market Failure #2 \u2022 Public Goods",
      title: "The Lighthouse & Free-Rider Problem",
      body: "Once a lighthouse shines its beam, every ship sees it for free\u2014you cannot block one boat from using the light (non-excludable). Because every captain hopes someone else will pay, nobody pays solo! That is the Free-Rider Problem. A shared District Levy funds the lighthouse so every ship docks safely.",
      realWorld: "Streetlights, flood levees, neighborhood parks, and national weather radar are all public goods funded through shared community taxes because private businesses cannot easily charge each person individually."
    },
    positive_externality: {
      id: "positive_externality",
      kicker: "Market Failure #3 \u2022 Positive Externality",
      title: "Vaccines, Schools & Cash Rebates",
      body: "When one family gets vaccinated or finishes a class at the Community Clinic, they benefit\u2014AND their neighbors stay healthier and the whole town thrives! Because families only count their own private benefit, too few people sign up. A Cash Rebate (subsidy) lowers the price so community health reaches its social sweet spot.",
      realWorld: "Public libraries, free childhood vaccines, and solar-panel rebates all encourage choices that spill over with extra benefits for the entire neighborhood."
    },
    cap_and_trade: {
      id: "cap_and_trade",
      kicker: "Real-World Policy Tool \u2022 Cap-and-Trade",
      title: "Pollution Permits That Trade",
      body: "Instead of setting a fixed dollar tax, the town can set a strict total Smoke Cap and issue permits. Factories that can clean up cheaply cut extra smoke and sell their spare permits to heavier factories! The town hits the exact same clean-air goal at a lower total cost.",
      realWorld: "The U.S. Acid Rain Program and the European Union Emissions Trading System (EU ETS) used cap-and-trade markets to slash industrial pollution faster and cheaper than flat rules alone."
    },
    double_dividend: {
      id: "double_dividend",
      kicker: "Master Architect \u2022 Full Equilibrium",
      title: "The Double Dividend & Fiscal Balance",
      body: "Harbor Town is booming\u2014more ships, busier factories, and a seasonal flu wave! Notice how revenue from your Pollution Fee can help pay for the Lighthouse and Clinic Rebates. Economists call this a Double Dividend: cleaner air AND funding for public goods!",
      realWorld: "Cities often recycle congestion tolls or carbon fees directly into public buses, community clinics, and clean-energy rebates for families."
    }
  };
  var TUTORIAL_STEPS = [
    {
      id: 1,
      tag: "Step 1 of 3 \u2022 Meet Harbor Town",
      text: "Look at the three factories in the upper-left: dark smoke is drifting toward the cottages because pollution is currently free ($0/ton).",
      highlightElementId: "block-pollution"
    },
    {
      id: 2,
      tag: "Step 2 of 3 \u2022 Watch the Glowing Curves",
      text: "On the right, the coral Private curve sits far from the glowing cyan Social curve. The shaded gap between them is wasted town welfare (Deadweight Loss).",
      highlightElementId: "chart-panel"
    },
    {
      id: 3,
      tag: "Step 3 of 3 \u2022 Internalize the Cost",
      text: "Slide the Pigouvian Pollution Fee up until the coral and cyan curves align and the Balance Scale turns emerald! Hold 82%+ Welfare for 4 seconds to win Round 1.",
      highlightElementId: "block-pollution"
    }
  ];
  var ROUNDS = [
    {
      id: 0,
      tag: "Round 1 / 4",
      title: "Factory Smoke & Pigouvian Tax",
      subtitle: "Price the hidden cost of industrial smoke so private and social costs match.",
      targetWelfare: 82,
      holdDurationSec: 4,
      unlockLighthouse: false,
      unlockClinic: false,
      unlockCapTrade: false,
      externalDamagePerUnit: 26,
      baselineDemand: 100,
      lighthouseOptimalCost: 0,
      clinicExternalBenefit: 0,
      shipTrafficRate: 0.4,
      introConceptIds: ["negative_externality"],
      clearSummary: "Clean breezes are back over Harbor Town! By charging a Pigouvian fee near the true social damage of smoke, factories cut excess pollution without shutting down the economy.",
      clearTakeaway: "When a Pigouvian tax equals external damage, Private Cost + Tax = Social Cost\u2014eliminating Deadweight Loss."
    },
    {
      id: 1,
      tag: "Round 2 / 4",
      title: "The Free-Rider Lighthouse",
      subtitle: "Ships are arriving! Fund the non-excludable lighthouse while keeping air clean.",
      targetWelfare: 85,
      holdDurationSec: 4.5,
      unlockLighthouse: true,
      unlockClinic: false,
      unlockCapTrade: false,
      externalDamagePerUnit: 28,
      baselineDemand: 105,
      lighthouseOptimalCost: 100,
      clinicExternalBenefit: 0,
      shipTrafficRate: 0.85,
      introConceptIds: ["public_good"],
      clearSummary: "The lighthouse beam sweeps safely across the rocky shoals, guiding cargo ships to port while factories stay clean!",
      clearTakeaway: "Public goods are non-excludable, so shared community funding solves the Free-Rider Problem."
    },
    {
      id: 2,
      tag: "Round 3 / 4",
      title: "Vaccines & Cap-and-Trade",
      subtitle: "Subsidize the community clinic and try tradable pollution permits!",
      targetWelfare: 88,
      holdDurationSec: 5,
      unlockLighthouse: true,
      unlockClinic: true,
      unlockCapTrade: true,
      externalDamagePerUnit: 30,
      baselineDemand: 112,
      lighthouseOptimalCost: 100,
      clinicExternalBenefit: 24,
      shipTrafficRate: 0.95,
      introConceptIds: ["positive_externality", "cap_and_trade"],
      clearSummary: "Herd immunity is protecting every neighborhood cottage, and factories can hit clean-air targets efficiently via Pigouvian fees or Cap-and-Trade permits!",
      clearTakeaway: "Cash rebates align Private Benefit with Social Benefit for positive externalities like vaccines and education."
    },
    {
      id: 3,
      tag: "Round 4 / 4",
      title: "Full Harbor Equilibrium",
      subtitle: "Booming trade, heavy industry, and a seasonal flu wave\u2014balance the whole harbor!",
      targetWelfare: 90,
      holdDurationSec: 5.5,
      unlockLighthouse: true,
      unlockClinic: true,
      unlockCapTrade: true,
      externalDamagePerUnit: 36,
      baselineDemand: 125,
      lighthouseOptimalCost: 110,
      clinicExternalBenefit: 30,
      shipTrafficRate: 1.25,
      introConceptIds: ["double_dividend"],
      clearSummary: "Bravo, Master Welfare Architect! Harbor Town achieved full social equilibrium: sparkling skies, safe shipping lanes, thriving community health, and a balanced public budget.",
      clearTakeaway: "Combining Pigouvian pricing, public good funding, and positive-externality rebates turns market failures into shared prosperity."
    }
  ];

  // src/scenes/HarborScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var WORLD_W = 2048;
  var WORLD_H = 1024;
  var HarborScene = class extends import_phaser.default.Scene {
    mapImg;
    factories = [];
    lighthouse;
    clinic;
    houses = [];
    ships = [];
    fxGraphics;
    smokeGraphics;
    smogOverlay;
    smokePuffs = [];
    pulseRings = [];
    floatingBadges = [];
    beamAngle = 0;
    smokeTimer = 0;
    pulseTimer = 0;
    shipSpawnTimer = 1;
    permitArcPhase = 0;
    elapsed = 0;
    currentSnap;
    currentPolicy;
    currentRound;
    callbacks;
    resizeHandler;
    isPaused = false;
    constructor() {
      super({ key: "HarborScene" });
    }
    setCallbacks(cb) {
      this.callbacks = cb;
    }
    syncState(snap, policy, round) {
      this.currentSnap = snap;
      this.currentPolicy = policy;
      this.currentRound = round;
      if (this.lighthouse) {
        this.lighthouse.setAlpha(round.unlockLighthouse ? 1 : 0.65);
      }
      if (this.clinic) {
        this.clinic.setAlpha(round.unlockClinic ? 1 : 0.65);
      }
    }
    setPaused(paused) {
      this.isPaused = paused;
    }
    preload() {
      this.load.image("harbor_map", "assets/backgrounds/harbor_map.png");
      this.load.image("factory", "assets/sprites/factory.png");
      this.load.image("lighthouse", "assets/sprites/lighthouse.png");
      this.load.image("clinic", "assets/sprites/clinic.png");
      this.load.image("cargo_ship", "assets/sprites/cargo_ship.png");
      this.load.image("house", "assets/sprites/house.png");
    }
    create() {
      this.factories = [];
      this.houses = [];
      this.ships = [];
      this.smokePuffs = [];
      this.pulseRings = [];
      this.floatingBadges = [];
      this.beamAngle = 0;
      this.smokeTimer = 0;
      this.pulseTimer = 0;
      this.shipSpawnTimer = 0.6;
      this.elapsed = 0;
      this.isPaused = false;
      this.mapImg = this.add.image(WORLD_W / 2, WORLD_H / 2, "harbor_map").setDepth(0);
      const factoryPositions = [
        { x: 300, y: 168, name: "Harbor Cannery" },
        { x: 300, y: 286, name: "Bay Textile Mill" },
        { x: 300, y: 404, name: "Iron Foundry" }
      ];
      for (const fp of factoryPositions) {
        const f = this.add.image(fp.x, fp.y, "factory").setScale(0.46).setDepth(4).setInteractive({ useHandCursor: true });
        f.on("pointerdown", () => {
          this.callbacks?.onBuildingSelect("smoke", fp.name);
          this.spawnPulse(fp.x, fp.y, 2282478, 95);
        });
        this.factories.push(f);
      }
      this.clinic = this.add.image(332, 685, "clinic").setScale(0.62).setDepth(5).setInteractive({ useHandCursor: true });
      this.clinic.on("pointerdown", () => {
        this.callbacks?.onBuildingSelect("clinic", "Community Health Clinic");
        this.spawnPulse(332, 685, 3462041, 130);
      });
      const houseCoords = [
        { x: 54, y: 220, rot: 0 },
        { x: 54, y: 360, rot: 0 },
        { x: 54, y: 625, rot: 0 },
        { x: 54, y: 785, rot: 0 },
        { x: 520, y: 955, rot: -0.15 },
        { x: 650, y: 960, rot: 0.1 }
      ];
      for (const hc of houseCoords) {
        const h = this.add.image(hc.x, hc.y, "house").setScale(0.36).setRotation(hc.rot).setDepth(4);
        this.houses.push(h);
      }
      this.lighthouse = this.add.image(1780, 295, "lighthouse").setScale(0.48).setDepth(6).setInteractive({ useHandCursor: true });
      this.lighthouse.on("pointerdown", () => {
        this.callbacks?.onBuildingSelect("lighthouse", "Harbor Lighthouse");
        this.spawnPulse(1780, 295, 16498468, 130);
      });
      this.fxGraphics = this.add.graphics().setDepth(7);
      this.smokeGraphics = this.add.graphics().setDepth(9);
      this.smogOverlay = this.add.rectangle(WORLD_W / 2, WORLD_H / 2, WORLD_W, WORLD_H, 2830394, 0).setDepth(10);
      this.spawnShip(1520);
      this.updateCameraLayout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.updateCameraLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
    }
    updateCameraLayout(viewW, viewH) {
      if (!this.cameras || !this.cameras.main) return;
      const cam = this.cameras.main;
      const zoomX = viewW / WORLD_W;
      const zoomY = viewH / WORLD_H;
      const zoom = Math.max(zoomX, zoomY);
      cam.setZoom(zoom);
      cam.centerOn(WORLD_W * 0.5, WORLD_H * 0.5);
    }
    update(_time, deltaMs) {
      const dt = Math.min(deltaMs / 1e3, 0.1);
      this.simStep(dt);
    }
    /**
     * Deterministic simulation step callable by both Phaser's update loop and window.game.sim(seconds).
     */
    simStep(dt) {
      if (this.isPaused || dt <= 0) return;
      this.elapsed += dt;
      this.callbacks?.onTickSim(dt);
      const snap = this.currentSnap;
      const policy = this.currentPolicy;
      const round = this.currentRound;
      const lighthouseLit = !round || !round.unlockLighthouse ? true : (policy?.lighthouseFunding ?? 0) >= 65;
      this.beamAngle += dt * (lighthouseLit ? 1.15 : 0.25);
      this.smokeTimer += dt;
      if (this.smokeTimer >= 0.2) {
        this.smokeTimer = 0;
        this.factories.forEach((fac, idx) => {
          const em = snap?.factories[idx]?.emissions ?? 0.85;
          if (Math.random() < 0.25 + em * 0.65) {
            this.smokePuffs.push({
              x: fac.x + (Math.random() - 0.5) * 14,
              y: fac.y - 44,
              vx: -20 - Math.random() * 18 - em * 16,
              vy: -12 - Math.random() * 12,
              radius: 7 + em * 10,
              alpha: 0.2 + em * 0.36,
              age: 0,
              maxAge: 1.6 + em * 1.1,
              darkness: em
            });
          }
        });
      }
      for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
        const p = this.smokePuffs[i];
        p.age += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.radius += dt * (6 + p.darkness * 7);
        if (p.age >= p.maxAge) {
          this.smokePuffs.splice(i, 1);
        }
      }
      this.pulseTimer += dt;
      if (round?.unlockClinic && this.pulseTimer >= 1.8) {
        this.pulseTimer = 0;
        const healthFactor = (snap?.communityHealth ?? 50) / 100;
        if (healthFactor > 0.55 && this.clinic) {
          this.spawnPulse(this.clinic.x, this.clinic.y, 3462041, 140 + healthFactor * 160);
        }
      }
      for (let i = this.pulseRings.length - 1; i >= 0; i--) {
        const r = this.pulseRings[i];
        r.radius += dt * 130;
        r.alpha = Math.max(0, 1 - r.radius / r.maxRadius);
        if (r.radius >= r.maxRadius) {
          this.pulseRings.splice(i, 1);
        }
      }
      const spawnInterval = round ? Math.max(3.2, 6.5 / Math.max(0.4, round.shipTrafficRate)) : 6;
      this.shipSpawnTimer -= dt;
      if (this.shipSpawnTimer <= 0 && this.ships.length < 3) {
        this.shipSpawnTimer = spawnInterval;
        this.spawnShip(WORLD_W + 130);
      }
      for (let i = this.ships.length - 1; i >= 0; i--) {
        const sh = this.ships[i];
        if (sh.phase === "approaching") {
          sh.sprite.x -= sh.speed * dt;
          sh.sprite.y = sh.laneY + Math.sin(this.elapsed * 2 + i) * 4;
          if (sh.willCrash && !lighthouseLit && sh.sprite.x <= 1220) {
            sh.phase = "crashed";
            sh.crashTimer = 1.6;
            this.spawnPulse(sh.sprite.x, sh.sprite.y, 16478597, 110);
            this.spawnFloatingText(sh.sprite.x, sh.sprite.y - 26, "SHOAL HAZARD! (-Welfare)", "#fb7185");
            this.callbacks?.onShipEvent("crash");
          } else if (sh.sprite.x <= sh.dockX) {
            sh.phase = "docked";
            sh.dockTimer = 1.5;
            this.spawnFloatingText(sh.sprite.x, sh.sprite.y - 28, "Safe Dock +Trade", "#34d399");
            this.callbacks?.onShipEvent("dock");
          }
        } else if (sh.phase === "docked") {
          sh.dockTimer -= dt;
          if (sh.dockTimer <= 0) {
            sh.phase = "departing";
            sh.sprite.setFlipX(false);
          }
        } else if (sh.phase === "crashed") {
          sh.crashTimer -= dt;
          sh.sprite.setAlpha(0.5 + 0.5 * Math.sin(this.elapsed * 22));
          if (sh.crashTimer <= 0) {
            sh.sprite.setAlpha(1);
            sh.phase = "departing";
            sh.sprite.setFlipX(false);
          }
        } else if (sh.phase === "departing") {
          sh.sprite.x += sh.speed * 1.15 * dt;
          sh.sprite.y = sh.laneY + 24 + Math.sin(this.elapsed * 2 + i) * 4;
          if (sh.sprite.x > WORLD_W + 180) {
            sh.sprite.destroy();
            this.ships.splice(i, 1);
          }
        }
      }
      for (let i = this.floatingBadges.length - 1; i >= 0; i--) {
        const fb = this.floatingBadges[i];
        fb.life += dt;
        fb.text.y += fb.vy * dt;
        fb.text.setAlpha(Math.max(0, 1 - fb.life / fb.maxLife));
        if (fb.life >= fb.maxLife) {
          fb.text.destroy();
          this.floatingBadges.splice(i, 1);
        }
      }
      this.permitArcPhase += dt * 2.2;
      this.drawWorldEffects(lighthouseLit);
      if (this.smogOverlay) {
        const air = snap?.airQuality ?? 80;
        const smogAlpha = Math.max(0, (90 - air) / 90 * 0.28);
        this.smogOverlay.setAlpha(smogAlpha);
      }
    }
    spawnShip(startX) {
      const lanes = [
        { y: 470, dockX: 1055 },
        { y: 610, dockX: 1030 }
      ];
      const lane = lanes[Math.floor(Math.random() * lanes.length)];
      const sprite = this.add.image(startX, lane.y, "cargo_ship").setScale(0.52).setFlipX(true).setDepth(5);
      const fund = this.currentPolicy?.lighthouseFunding ?? 0;
      const isRisky = Boolean(this.currentRound?.unlockLighthouse && fund < 65);
      this.ships.push({
        sprite,
        phase: "approaching",
        laneY: lane.y,
        dockX: lane.dockX,
        dockTimer: 0,
        speed: 115 + Math.random() * 28,
        crashTimer: 0,
        willCrash: isRisky && Math.random() < 0.7
      });
    }
    spawnPulse(x, y, color, maxRadius) {
      this.pulseRings.push({ x, y, radius: 16, maxRadius, color, alpha: 0.9 });
    }
    spawnFloatingText(x, y, label, color) {
      const text = this.add.text(x, y, label, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "20px",
        fontStyle: "bold",
        color,
        stroke: "#061522",
        strokeThickness: 5
      }).setOrigin(0.5).setDepth(12);
      this.floatingBadges.push({ text, vy: -32, life: 0, maxLife: 1.8 });
    }
    drawWorldEffects(lighthouseLit) {
      if (!this.fxGraphics || !this.smokeGraphics) return;
      const fx = this.fxGraphics;
      const sm = this.smokeGraphics;
      fx.clear();
      sm.clear();
      for (const sh of this.ships) {
        const dir = sh.phase === "approaching" ? 1 : -1;
        const tailX = sh.sprite.x + dir * 64;
        fx.lineStyle(3, 14743551, 0.45);
        fx.beginPath();
        fx.moveTo(tailX, sh.sprite.y - 6);
        fx.lineTo(tailX + dir * 42, sh.sprite.y - 16);
        fx.moveTo(tailX, sh.sprite.y + 6);
        fx.lineTo(tailX + dir * 42, sh.sprite.y + 16);
        fx.strokePath();
      }
      if (this.lighthouse) {
        const lx = this.lighthouse.x;
        const ly = this.lighthouse.y;
        if (lighthouseLit) {
          const beamLen = 580;
          const spread = 0.24;
          fx.fillStyle(16707722, 0.22);
          fx.beginPath();
          fx.moveTo(lx, ly);
          fx.lineTo(lx + Math.cos(this.beamAngle - spread) * beamLen, ly + Math.sin(this.beamAngle - spread) * beamLen);
          fx.lineTo(lx + Math.cos(this.beamAngle + spread) * beamLen, ly + Math.sin(this.beamAngle + spread) * beamLen);
          fx.closePath();
          fx.fillPath();
          fx.fillStyle(16638023, 0.48);
          fx.fillCircle(lx, ly, 24);
        } else if (this.currentRound?.unlockLighthouse) {
          const pulse = 36 + Math.sin(this.elapsed * 6) * 12;
          fx.lineStyle(4, 16478597, 0.78);
          fx.strokeCircle(lx, ly, pulse);
        }
      }
      if (this.currentPolicy?.pollutionMode === "cap" && this.currentRound?.unlockCapTrade && this.factories.length === 3) {
        const fTop = this.factories[0];
        const fBot = this.factories[2];
        const t = this.permitArcPhase % 1;
        const midX = fTop.x + 95;
        const midY = (fTop.y + fBot.y) / 2;
        fx.lineStyle(3, 16498468, 0.55);
        fx.beginPath();
        fx.moveTo(fTop.x + 42, fTop.y);
        fx.lineTo(midX, midY);
        fx.lineTo(fBot.x + 42, fBot.y);
        fx.strokePath();
        const px = t < 0.5 ? import_phaser.default.Math.Linear(fTop.x + 42, midX, t * 2) : import_phaser.default.Math.Linear(midX, fBot.x + 42, (t - 0.5) * 2);
        const py = t < 0.5 ? import_phaser.default.Math.Linear(fTop.y, midY, t * 2) : import_phaser.default.Math.Linear(midY, fBot.y, (t - 0.5) * 2);
        fx.fillStyle(16638023, 0.95);
        fx.fillCircle(px, py, 8);
      }
      for (const r of this.pulseRings) {
        fx.lineStyle(4, r.color, r.alpha * 0.75);
        fx.strokeCircle(r.x, r.y, r.radius);
      }
      for (const p of this.smokePuffs) {
        const fade = Math.max(0, 1 - p.age / p.maxAge);
        const col = p.darkness > 0.6 ? 3094080 : p.darkness > 0.38 ? 6583435 : 13358561;
        sm.fillStyle(col, p.alpha * fade);
        sm.fillCircle(p.x, p.y, p.radius);
      }
    }
  };

  // src/sim/economics.ts
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  var FACTORY_PROFILES = [
    { name: "Harbor Cannery", abatementCostFactor: 0.65 },
    { name: "Bay Textile Mill", abatementCostFactor: 1 },
    { name: "Iron Foundry", abatementCostFactor: 1.45 }
  ];
  function computeEconomics(policy, round) {
    const mec = round.externalDamagePerUnit;
    const maxQ = round.baselineDemand;
    const priceSensitivity = 1.35;
    const qPrivRaw = maxQ;
    const qSocRaw = Math.max(maxQ * 0.35, maxQ - mec * priceSensitivity);
    let effectiveCarbonPrice = 0;
    let qCurRaw = qPrivRaw;
    let permitPrice = 0;
    if (policy.pollutionMode === "cap" && round.unlockCapTrade) {
      qCurRaw = policy.emissionCapPct / 100 * qPrivRaw;
      const reduction = Math.max(0, qPrivRaw - qCurRaw);
      permitPrice = clamp(reduction / priceSensitivity, 0, 55);
      effectiveCarbonPrice = permitPrice;
    } else {
      effectiveCarbonPrice = policy.pigouvianTax;
      qCurRaw = Math.max(maxQ * 0.18, qPrivRaw - effectiveCarbonPrice * priceSensitivity);
    }
    const targetRatio = clamp(qCurRaw / qPrivRaw, 0.15, 1);
    const factories = FACTORY_PROFILES.map((fp) => {
      const reductionShare = (1 - targetRatio) / fp.abatementCostFactor;
      const emissions = clamp(1 - reductionShare, 0.12, 1);
      const permitsTraded = policy.pollutionMode === "cap" && round.unlockCapTrade ? (emissions - targetRatio) * 10 : 0;
      return {
        name: fp.name,
        abatementCostFactor: fp.abatementCostFactor,
        emissions,
        permitsTraded
      };
    });
    const smokeGap = (qCurRaw - qSocRaw) / (qPrivRaw - qSocRaw);
    const pollutionDwl = clamp(Math.pow(smokeGap, 2), 0, 1.25);
    const airQuality = clamp(100 - Math.max(0, smokeGap) * 58 - Math.max(0, -smokeGap) * 8, 18, 100);
    const taxRevenue = Math.round(effectiveCarbonPrice * (qCurRaw / 28));
    let harborSafety = 100;
    let lighthouseDwl = 0;
    let lighthouseCost = 0;
    let lighthouseCur = 1;
    const lighthouseOpt = 1;
    if (round.unlockLighthouse) {
      const fundRatio = policy.lighthouseFunding / 100;
      lighthouseCur = clamp(fundRatio, 0, 1.2);
      const shortFall = Math.max(0, 1 - fundRatio);
      const overFund = Math.max(0, fundRatio - 1);
      lighthouseDwl = clamp(Math.pow(shortFall, 1.65) + Math.pow(overFund, 2) * 0.8, 0, 1.1);
      harborSafety = clamp(100 - shortFall * 78, 18, 100);
      lighthouseCost = Math.round(policy.lighthouseFunding / 100 * round.lighthouseOptimalCost * 0.62);
    }
    let communityHealth = 100;
    let clinicDwl = 0;
    let clinicCost = 0;
    let clinicQPriv = 0.36;
    let clinicQSoc = 0.78;
    let clinicQCur = 0.78;
    if (round.unlockClinic) {
      const optRebate = round.clinicExternalBenefit;
      const rebateRatio = optRebate > 0 ? policy.clinicRebate / optRebate : 1;
      clinicQCur = clamp(clinicQPriv + (clinicQSoc - clinicQPriv) * rebateRatio, 0.32, 0.96);
      const clinicGap = (clinicQSoc - clinicQCur) / (clinicQSoc - clinicQPriv);
      clinicDwl = clamp(Math.pow(clinicGap, 2), 0, 1.15);
      communityHealth = clamp(100 - Math.max(0, clinicGap) * 54 - Math.max(0, -clinicGap) * 10, 28, 100);
      clinicCost = Math.round(policy.clinicRebate * clinicQCur * 2.2);
    }
    let totalDwl = pollutionDwl;
    let activeSystems = 1;
    if (round.unlockLighthouse) {
      totalDwl += lighthouseDwl;
      activeSystems += 1;
    }
    if (round.unlockClinic) {
      totalDwl += clinicDwl;
      activeSystems += 1;
    }
    const avgDwl = totalDwl / activeSystems;
    const capBonus = policy.pollutionMode === "cap" && round.unlockCapTrade && Math.abs(smokeGap) < 0.25 ? 3 : 0;
    const welfareScore = clamp(Math.round(100 - avgDwl * 52 + capBonus), 15, 100);
    let tiltSum = clamp(smokeGap, -1, 1);
    if (round.unlockLighthouse) {
      tiltSum -= clamp(1 - policy.lighthouseFunding / 100, -0.5, 1) * 0.85;
    }
    if (round.unlockClinic) {
      const cGap = (clinicQSoc - clinicQCur) / (clinicQSoc - clinicQPriv);
      tiltSum -= clamp(cGap, -0.5, 1) * 0.75;
    }
    const balanceTilt = clamp(tiltSum / activeSystems, -1, 1);
    const isBalanced = welfareScore >= round.targetWelfare;
    const budgetNet = taxRevenue - lighthouseCost - clinicCost;
    const smokeQPriv = 0.82;
    const smokeQSoc = 0.5;
    const smokeQCur = clamp(smokeQSoc + smokeGap * (smokeQPriv - smokeQSoc), 0.22, 0.88);
    return {
      welfareScore,
      airQuality: Math.round(airQuality),
      harborSafety: Math.round(harborSafety),
      communityHealth: Math.round(communityHealth),
      pollutionDwl,
      lighthouseDwl,
      clinicDwl,
      balanceTilt,
      isBalanced,
      taxRevenue,
      lighthouseCost,
      clinicCost,
      budgetNet,
      permitPrice: Math.round(permitPrice),
      effectiveCarbonPrice: Math.round(effectiveCarbonPrice),
      factories,
      smokeQPriv,
      smokeQCur,
      smokeQSoc,
      clinicQPriv,
      clinicQCur,
      clinicQSoc,
      lighthouseCur,
      lighthouseOpt
    };
  }

  // src/ui/curveChart.ts
  function renderCurveChart(canvas, tab, snap, round, timeSec) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = canvas.clientWidth || 340;
    const cssH = canvas.clientHeight || 184;
    const targetW = Math.round(cssW * dpr);
    const targetH = Math.round(cssH * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, cssW, cssH);
    const padL = 32;
    const padR = 16;
    const padT = 22;
    const padB = 34;
    const chartW = Math.max(120, cssW - padL - padR - 86);
    const chartH = Math.max(80, cssH - padT - padB);
    ctx.strokeStyle = "rgba(72, 202, 228, 0.1)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const gx = padL + chartW * i / 4;
      const gy = padT + chartH * i / 4;
      ctx.beginPath();
      ctx.moveTo(gx, padT);
      ctx.lineTo(gx, padT + chartH);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(padL, gy);
      ctx.lineTo(padL + chartW, gy);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(180, 224, 240, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + chartH);
    ctx.lineTo(padL + chartW, padT + chartH);
    ctx.stroke();
    const toX = (q) => padL + q * chartW;
    const toY = (p) => padT + (1 - p) * chartH;
    ctx.font = "700 10px ChakraPetch, sans-serif";
    ctx.fillStyle = "#9ec3d8";
    ctx.fillText("Price / Cost ($)", padL - 2, padT - 7);
    ctx.fillText("Quantity (Q)", padL + chartW - 56, padT + chartH + 22);
    if (tab === "smoke") {
      drawSmokeCurves(ctx, toX, toY, snap, timeSec);
    } else if (tab === "lighthouse") {
      drawLighthouseCurves(ctx, toX, toY, snap, round, timeSec);
    } else {
      drawClinicCurves(ctx, toX, toY, snap, round, timeSec);
    }
    const scaleCx = padL + chartW + 46;
    const scaleCy = padT + chartH * 0.56;
    drawBalanceFulcrum(ctx, scaleCx, scaleCy, snap.balanceTilt, snap.isBalanced, timeSec);
    ctx.restore();
  }
  function drawGlowingLine(ctx, x1, y1, x2, y2, color, glowColor, dashed = false, width = 2.4) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 10;
    if (dashed) ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }
  function drawSmokeCurves(ctx, toX, toY, snap, timeSec) {
    const dem = (q) => 0.96 - 0.72 * q;
    const msc = (q) => 0.24 + 0.72 * q;
    const curShift = dem(snap.smokeQCur) - (0.04 + 0.72 * snap.smokeQCur);
    const mpcCur = (q) => Math.max(0.02, Math.min(0.98, 0.04 + curShift + 0.72 * q));
    const qSoc = snap.smokeQSoc;
    const qCur = snap.smokeQCur;
    if (Math.abs(qCur - qSoc) > 0.025) {
      ctx.save();
      ctx.fillStyle = "rgba(251, 113, 133, 0.26)";
      ctx.beginPath();
      ctx.moveTo(toX(qSoc), toY(dem(qSoc)));
      ctx.lineTo(toX(qCur), toY(dem(qCur)));
      ctx.lineTo(toX(qCur), toY(msc(qCur)));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    drawGlowingLine(ctx, toX(0.08), toY(dem(0.08)), toX(0.92), toY(dem(0.92)), "#cbd5e1", "rgba(203,213,225,0.4)", false, 1.8);
    const aligned = Math.abs(qCur - qSoc) < 0.055;
    const socialCol = aligned ? "#34d399" : "#22d3ee";
    drawGlowingLine(ctx, toX(0.08), toY(msc(0.08)), toX(0.9), toY(msc(0.9)), socialCol, socialCol, false, 2.8);
    drawGlowingLine(
      ctx,
      toX(0.08),
      toY(mpcCur(0.08)),
      toX(0.92),
      toY(mpcCur(0.92)),
      aligned ? "#34d399" : "#fb7185",
      aligned ? "#34d399" : "#fb7185",
      true,
      2.4
    );
    const pulse = 1 + 0.16 * Math.sin(timeSec * 5);
    drawDot(ctx, toX(qSoc), toY(dem(qSoc)), 4.5 * pulse, socialCol, "Social Opt");
    drawDot(ctx, toX(qCur), toY(dem(qCur)), 4.5, aligned ? "#34d399" : "#fbbf24", aligned ? "" : "Now");
    ctx.font = "700 9px ChakraPetch, sans-serif";
    ctx.fillStyle = socialCol;
    ctx.fillText("MSC (Social)", toX(0.04), toY(0.93));
    ctx.fillStyle = "#fb7185";
    ctx.fillText("MPC+Fee", toX(0.55), toY(0.06));
  }
  function drawLighthouseCurves(ctx, toX, toY, snap, round, timeSec) {
    if (!round.unlockLighthouse) {
      ctx.fillStyle = "#94b8cf";
      ctx.font = "700 12px ChakraPetch, sans-serif";
      ctx.fillText("Unlocks in Round 2", toX(0.18), toY(0.54));
      ctx.font = "400 11px VarelaRound, sans-serif";
      ctx.fillText("Public Goods & Free-Riders", toX(0.14), toY(0.38));
      return;
    }
    drawGlowingLine(ctx, toX(0.06), toY(0.48), toX(0.92), toY(0.48), "#cbd5e1", "rgba(203,213,225,0.3)", false, 1.8);
    const smb = (q) => 0.94 - 0.62 * q;
    const qOpt = 0.74;
    const qCur = Math.max(0.08, Math.min(0.9, snap.lighthouseCur * qOpt));
    drawGlowingLine(ctx, toX(0.06), toY(0.34), toX(0.5), toY(0.08), "#fb7185", "#fb7185", true, 2.1);
    const aligned = Math.abs(snap.lighthouseCur - 1) < 0.16;
    const socialCol = aligned ? "#34d399" : "#22d3ee";
    drawGlowingLine(ctx, toX(0.06), toY(smb(0.06)), toX(0.92), toY(smb(0.92)), socialCol, socialCol, false, 2.8);
    if (Math.abs(qCur - qOpt) > 0.04) {
      ctx.save();
      ctx.fillStyle = "rgba(251, 191, 36, 0.25)";
      ctx.beginPath();
      ctx.moveTo(toX(qOpt), toY(0.48));
      ctx.lineTo(toX(qCur), toY(0.48));
      ctx.lineTo(toX(qCur), toY(smb(qCur)));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    drawGlowingLine(ctx, toX(qCur), toY(0.04), toX(qCur), toY(0.86), aligned ? "#34d399" : "#fbbf24", "#fbbf24", true, 2);
    const pulse = 1 + 0.15 * Math.sin(timeSec * 5);
    drawDot(ctx, toX(qOpt), toY(0.48), 4.5 * pulse, socialCol, "Optimal");
    drawDot(ctx, toX(qCur), toY(0.48), 4.5, aligned ? "#34d399" : "#fbbf24", "");
    ctx.font = "700 9px ChakraPetch, sans-serif";
    ctx.fillStyle = socialCol;
    ctx.fillText("Social Benefit (All Ships)", toX(0.06), toY(0.92));
    ctx.fillStyle = "#fb7185";
    ctx.fillText("Solo Captain (Free-Ride)", toX(0.06), toY(0.08));
  }
  function drawClinicCurves(ctx, toX, toY, snap, round, timeSec) {
    if (!round.unlockClinic) {
      ctx.fillStyle = "#94b8cf";
      ctx.font = "700 12px ChakraPetch, sans-serif";
      ctx.fillText("Unlocks in Round 3", toX(0.18), toY(0.54));
      ctx.font = "400 11px VarelaRound, sans-serif";
      ctx.fillText("Positive Externalities & Rebates", toX(0.1), toY(0.38));
      return;
    }
    const mc = (q) => 0.12 + 0.68 * q;
    const msbAtOpt = mc(snap.clinicQSoc);
    const msb = (q) => msbAtOpt + 0.68 * (snap.clinicQSoc - q);
    const mpbAtCur = mc(snap.clinicQCur);
    const mpbCur = (q) => Math.max(0.04, Math.min(0.98, mpbAtCur + 0.68 * (snap.clinicQCur - q)));
    const qSoc = snap.clinicQSoc;
    const qCur = snap.clinicQCur;
    const aligned = Math.abs(qCur - qSoc) < 0.06;
    const socialCol = aligned ? "#34d399" : "#22d3ee";
    if (Math.abs(qCur - qSoc) > 0.03) {
      ctx.save();
      ctx.fillStyle = "rgba(52, 211, 153, 0.24)";
      ctx.beginPath();
      ctx.moveTo(toX(qSoc), toY(mc(qSoc)));
      ctx.lineTo(toX(qCur), toY(mc(qCur)));
      ctx.lineTo(toX(qCur), toY(msb(qCur)));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    drawGlowingLine(ctx, toX(0.08), toY(mc(0.08)), toX(0.92), toY(mc(0.92)), "#cbd5e1", "rgba(203,213,225,0.35)", false, 1.8);
    drawGlowingLine(ctx, toX(0.12), toY(Math.min(0.96, msb(0.12))), toX(0.92), toY(Math.max(0.04, msb(0.92))), socialCol, socialCol, false, 2.8);
    drawGlowingLine(
      ctx,
      toX(0.08),
      toY(mpbCur(0.08)),
      toX(0.88),
      toY(mpbCur(0.88)),
      aligned ? "#34d399" : "#fb7185",
      aligned ? "#34d399" : "#fb7185",
      true,
      2.4
    );
    const pulse = 1 + 0.15 * Math.sin(timeSec * 5);
    drawDot(ctx, toX(qSoc), toY(mc(qSoc)), 4.5 * pulse, socialCol, "Social Opt");
    drawDot(ctx, toX(qCur), toY(mc(qCur)), 4.5, aligned ? "#34d399" : "#fbbf24", aligned ? "" : "Now");
    ctx.font = "700 9px ChakraPetch, sans-serif";
    ctx.fillStyle = socialCol;
    ctx.fillText("MSB (Herd Benefit)", toX(0.3), toY(0.92));
    ctx.fillStyle = "#fb7185";
    ctx.fillText("MPB+Rebate", toX(0.05), toY(0.08));
  }
  function drawDot(ctx, x, y, r, color, label) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#061522";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    if (label) {
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#e8f6ff";
      ctx.font = "700 9px ChakraPetch, sans-serif";
      ctx.fillText(label, x + 6, y - 4);
    }
    ctx.restore();
  }
  function drawBalanceFulcrum(ctx, cx, cy, tilt, isBalanced, timeSec) {
    ctx.save();
    const accent = isBalanced ? "#34d399" : Math.abs(tilt) < 0.3 ? "#fbbf24" : "#fb7185";
    ctx.fillStyle = "rgba(148, 210, 189, 0.25)";
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx - 14, cy + 28);
    ctx.lineTo(cx + 14, cy + 28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    const wobble = isBalanced ? Math.sin(timeSec * 2.5) * 0.02 : Math.sin(timeSec * 4) * 0.04;
    const angle = Math.max(-0.42, Math.min(0.42, tilt * 0.4 + wobble));
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.strokeStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = isBalanced ? 12 : 6;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-28, 0);
    ctx.lineTo(28, 0);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#fb7185";
    ctx.beginPath();
    ctx.arc(-28, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#22d3ee";
    ctx.beginPath();
    ctx.arc(28, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = "700 9px ChakraPetch, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#9ec3d8";
    ctx.fillText("FULCRUM", cx, cy - 34);
    ctx.fillStyle = accent;
    ctx.fillText(isBalanced ? "BALANCED" : "OFF-BALANCE", cx, cy + 42);
    ctx.restore();
  }

  // src/ui/hudController.ts
  var HudController = class {
    audio;
    saveData;
    callbacks;
    screen = "title";
    roundIndex = 0;
    policy = {
      pollutionMode: "tax",
      pigouvianTax: 0,
      emissionCapPct: 100,
      lighthouseFunding: 0,
      clinicRebate: 0
    };
    snapshot;
    activeTab = "smoke";
    holdTimer = 0;
    score = 0;
    conceptQueue = [];
    tutorialIndex = -1;
    chartTime = 0;
    toastTimeout;
    lastBalancedSound = false;
    // DOM refs
    titleOverlay = document.getElementById("title-overlay");
    uiRoot = document.getElementById("ui-root");
    btnStart = document.getElementById("btn-start");
    btnTitleMute = document.getElementById("btn-title-mute");
    btnMute = document.getElementById("btn-mute");
    btnGlossary = document.getElementById("btn-glossary");
    hudRoundTag = document.getElementById("hud-round-tag");
    hudRoundTitle = document.getElementById("hud-round-title");
    hudGoalLabel = document.getElementById("hud-goal-label");
    hudHoldTimer = document.getElementById("hud-hold-timer");
    hudHoldFill = document.getElementById("hud-hold-fill");
    hudBudget = document.getElementById("hud-budget");
    valWelfare = document.getElementById("val-welfare");
    barWelfare = document.getElementById("bar-welfare");
    valAir = document.getElementById("val-air");
    barAir = document.getElementById("bar-air");
    valSafety = document.getElementById("val-safety");
    barSafety = document.getElementById("bar-safety");
    valHealth = document.getElementById("val-health");
    barHealth = document.getElementById("bar-health");
    metricSafetyWrap = document.getElementById("metric-safety-wrap");
    metricHealthWrap = document.getElementById("metric-health-wrap");
    blockPollution = document.getElementById("block-pollution");
    blockLighthouse = document.getElementById("block-lighthouse");
    blockClinic = document.getElementById("block-clinic");
    pollutionModeSwitch = document.getElementById("pollution-mode-switch");
    btnModeTax = document.getElementById("btn-mode-tax");
    btnModeCap = document.getElementById("btn-mode-cap");
    wrapPigouvian = document.getElementById("wrap-pigouvian");
    wrapCaptrade = document.getElementById("wrap-captrade");
    sliderTax = document.getElementById("slider-tax");
    sliderCap = document.getElementById("slider-cap");
    sliderLighthouse = document.getElementById("slider-lighthouse");
    sliderClinic = document.getElementById("slider-clinic");
    lblPollutionVal = document.getElementById("lbl-pollution-val");
    metaTaxRev = document.getElementById("meta-tax-rev");
    metaPermitPrice = document.getElementById("meta-permit-price");
    lblLighthouseVal = document.getElementById("lbl-lighthouse-val");
    descLighthouse = document.getElementById("desc-lighthouse");
    metaLighthouseCost = document.getElementById("meta-lighthouse-cost");
    lblClinicVal = document.getElementById("lbl-clinic-val");
    descClinic = document.getElementById("desc-clinic");
    metaClinicCost = document.getElementById("meta-clinic-cost");
    curveCanvas = document.getElementById("curve-canvas");
    scaleHint = document.getElementById("scale-hint");
    scaleStatus = document.getElementById("scale-status");
    bottomDock = document.getElementById("bottom-dock");
    tutorialBanner = document.getElementById("tutorial-banner");
    tutStepTag = document.getElementById("tut-step-tag");
    tutText = document.getElementById("tut-text");
    btnTutNext = document.getElementById("btn-tut-next");
    btnTutSkip = document.getElementById("btn-tut-skip");
    conceptModal = document.getElementById("concept-modal");
    conceptKicker = document.getElementById("concept-kicker");
    conceptTitle = document.getElementById("concept-title");
    conceptBody = document.getElementById("concept-body");
    conceptRealworld = document.getElementById("concept-realworld");
    btnConceptOk = document.getElementById("btn-concept-ok");
    glossaryModal = document.getElementById("glossary-modal");
    glossaryList = document.getElementById("glossary-list");
    btnGlossaryClose = document.getElementById("btn-glossary-close");
    roundModal = document.getElementById("round-modal");
    roundModalKicker = document.getElementById("round-modal-kicker");
    roundModalTitle = document.getElementById("round-modal-title");
    roundModalBody = document.getElementById("round-modal-body");
    roundModalTakeaway = document.getElementById("round-modal-takeaway");
    btnRoundReplay = document.getElementById("btn-round-replay");
    btnRoundNext = document.getElementById("btn-round-next");
    toastBanner = document.getElementById("toast-banner");
    constructor(audio, saveData, callbacks) {
      this.audio = audio;
      this.saveData = saveData;
      this.callbacks = callbacks;
      this.snapshot = computeEconomics(this.policy, ROUNDS[0]);
      this.bindEvents();
      this.populateGlossary();
      this.syncMuteLabels();
    }
    getCurrentRound() {
      return ROUNDS[this.roundIndex] || ROUNDS[0];
    }
    bindEvents() {
      const unlockAndStart = () => {
        this.audio.unlock();
        this.audio.playSfx("click");
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
        this.startRound(0, true);
        this.callbacks.onStartGame();
      };
      this.btnStart.addEventListener("click", unlockAndStart);
      const toggleMute = () => {
        this.audio.unlock();
        this.audio.toggleMute();
        this.syncMuteLabels();
        if (!this.audio.isMuted()) {
          this.audio.playSfx("click");
        }
      };
      this.btnTitleMute.addEventListener("click", toggleMute);
      this.btnMute.addEventListener("click", toggleMute);
      this.btnModeTax.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.policy.pollutionMode = "tax";
        this.recomputeAndRender();
      });
      this.btnModeCap.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.policy.pollutionMode = "cap";
        this.recomputeAndRender();
        this.maybeTriggerConcept("cap_and_trade");
      });
      this.sliderTax.addEventListener("input", () => {
        this.policy.pigouvianTax = Number(this.sliderTax.value);
        this.audio.playSfx("slider", { minGapMs: 85 });
        this.setActiveTab("smoke");
        this.recomputeAndRender();
      });
      this.sliderCap.addEventListener("input", () => {
        this.policy.emissionCapPct = Number(this.sliderCap.value);
        this.audio.playSfx("slider", { minGapMs: 85 });
        this.setActiveTab("smoke");
        this.recomputeAndRender();
      });
      this.sliderLighthouse.addEventListener("input", () => {
        this.policy.lighthouseFunding = Number(this.sliderLighthouse.value);
        this.audio.playSfx("slider", { minGapMs: 85 });
        this.setActiveTab("lighthouse");
        this.recomputeAndRender();
      });
      this.sliderClinic.addEventListener("input", () => {
        this.policy.clinicRebate = Number(this.sliderClinic.value);
        this.audio.playSfx("slider", { minGapMs: 85 });
        this.setActiveTab("clinic");
        this.recomputeAndRender();
      });
      document.querySelectorAll(".chart-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          const tab = btn.dataset.curveTab;
          if (tab) {
            this.audio.playSfx("click");
            this.setActiveTab(tab);
          }
        });
      });
      document.querySelectorAll("[data-mobile-select]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const mode = btn.dataset.mobileSelect || "policies";
          this.bottomDock.dataset.mobileTab = mode;
          this.audio.playSfx("click");
        });
      });
      this.btnTutNext.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.advanceTutorial();
      });
      this.btnTutSkip.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.finishTutorial();
      });
      this.btnConceptOk.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.conceptModal.classList.add("hidden");
        this.showNextQueuedConcept();
      });
      this.btnGlossary.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.uiRoot.classList.add("hidden");
        this.glossaryModal.classList.remove("hidden");
        this.callbacks.onPauseChanged(true);
      });
      this.btnGlossaryClose.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.glossaryModal.classList.add("hidden");
        this.uiRoot.classList.remove("hidden");
        this.callbacks.onPauseChanged(false);
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen !== "playing") return;
        const modalOpen = !this.conceptModal.classList.contains("hidden") || !this.glossaryModal.classList.contains("hidden");
        if (modalOpen) {
          if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
            if (!this.conceptModal.classList.contains("hidden")) {
              this.btnConceptOk.click();
            } else if (!this.glossaryModal.classList.contains("hidden")) {
              this.btnGlossaryClose.click();
            }
          }
          return;
        }
        if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
          this.nudgeActivePolicy(1);
        } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
          this.nudgeActivePolicy(-1);
        } else if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
          this.nudgeActivePolicy(2);
        } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
          this.nudgeActivePolicy(-2);
        } else if (e.key === "1") {
          this.setActiveTab("smoke");
        } else if (e.key === "2") {
          this.setActiveTab("lighthouse");
        } else if (e.key === "3") {
          this.setActiveTab("clinic");
        }
      });
      this.btnRoundReplay.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.roundModal.classList.add("hidden");
        this.uiRoot.classList.remove("hidden");
        this.screen = "playing";
        this.holdTimer = 0;
        this.callbacks.onPauseChanged(false);
      });
      this.btnRoundNext.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.roundModal.classList.add("hidden");
        const next = this.roundIndex + 1;
        if (next < ROUNDS.length) {
          this.startRound(next, false);
        } else {
          this.startRound(0, false);
        }
      });
    }
    nudgeActivePolicy(delta) {
      const round = this.getCurrentRound();
      if (this.activeTab === "lighthouse" && round.unlockLighthouse) {
        this.policy.lighthouseFunding = Math.max(0, Math.min(120, this.policy.lighthouseFunding + delta * 5));
      } else if (this.activeTab === "clinic" && round.unlockClinic) {
        this.policy.clinicRebate = Math.max(0, Math.min(45, this.policy.clinicRebate + delta * 2));
      } else if (this.policy.pollutionMode === "cap" && round.unlockCapTrade) {
        this.policy.emissionCapPct = Math.max(20, Math.min(100, this.policy.emissionCapPct - delta * 2));
      } else {
        this.policy.pigouvianTax = Math.max(0, Math.min(50, this.policy.pigouvianTax + delta * 2));
      }
      this.audio.playSfx("slider", { minGapMs: 85 });
      this.syncSliderInputs();
      this.recomputeAndRender();
    }
    startRound(index, showIntroTutorial) {
      this.roundIndex = Math.max(0, Math.min(ROUNDS.length - 1, index));
      const round = this.getCurrentRound();
      this.screen = "playing";
      this.holdTimer = 0;
      this.lastBalancedSound = false;
      if (this.roundIndex === 0) {
        this.policy = {
          pollutionMode: "tax",
          pigouvianTax: 0,
          emissionCapPct: 100,
          lighthouseFunding: 0,
          clinicRebate: 0
        };
      } else if (this.roundIndex === 1) {
        this.policy.lighthouseFunding = 0;
        this.setActiveTab("lighthouse");
      } else if (this.roundIndex === 2) {
        this.policy.clinicRebate = 0;
        this.setActiveTab("clinic");
      } else {
        this.policy.pigouvianTax = Math.min(this.policy.pigouvianTax, 14);
        this.policy.lighthouseFunding = Math.min(this.policy.lighthouseFunding, 45);
        this.policy.clinicRebate = Math.min(this.policy.clinicRebate, 8);
        this.setActiveTab("smoke");
      }
      this.titleOverlay.classList.add("hidden");
      this.uiRoot.classList.remove("hidden");
      this.roundModal.classList.add("hidden");
      this.syncSliderInputs();
      this.recomputeAndRender();
      this.callbacks.onRoundChanged(this.roundIndex);
      this.callbacks.onPauseChanged(false);
      this.conceptQueue = [];
      if (this.roundIndex > 0) {
        for (const cid of round.introConceptIds) {
          if (!this.saveData.seenConcepts.includes(cid)) {
            this.conceptQueue.push(cid);
          }
        }
      }
      if (showIntroTutorial && !this.saveData.tutorialDone) {
        this.startTutorial();
      } else {
        this.finishTutorial();
      }
      this.showNextQueuedConcept();
    }
    setPolicyProgrammatic(partial) {
      this.policy = { ...this.policy, ...partial };
      this.syncSliderInputs();
      this.recomputeAndRender();
    }
    setActiveTab(tab) {
      this.activeTab = tab;
      document.querySelectorAll(".chart-tab").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.curveTab === tab);
      });
      renderCurveChart(this.curveCanvas, this.activeTab, this.snapshot, this.getCurrentRound(), this.chartTime);
    }
    showToast(msg) {
      this.toastBanner.textContent = msg;
      this.toastBanner.classList.add("show");
      if (this.toastTimeout) window.clearTimeout(this.toastTimeout);
      this.toastTimeout = window.setTimeout(() => {
        this.toastBanner.classList.remove("show");
      }, 2400);
    }
    tick(dt) {
      this.chartTime += dt;
      if (this.screen === "playing") {
        renderCurveChart(this.curveCanvas, this.activeTab, this.snapshot, this.getCurrentRound(), this.chartTime);
        const round = this.getCurrentRound();
        const modalOpen = !this.conceptModal.classList.contains("hidden") || !this.glossaryModal.classList.contains("hidden");
        if (!modalOpen) {
          if (this.snapshot.isBalanced) {
            this.holdTimer = Math.min(round.holdDurationSec, this.holdTimer + dt);
            if (!this.lastBalancedSound) {
              this.lastBalancedSound = true;
              this.audio.playSfx("chime");
            }
            if (this.holdTimer >= round.holdDurationSec) {
              this.completeRound();
            }
          } else {
            this.holdTimer = Math.max(0, this.holdTimer - dt * 0.7);
            this.lastBalancedSound = false;
          }
          this.updateHoldBar();
        }
      }
    }
    completeRound() {
      const round = this.getCurrentRound();
      this.screen = this.roundIndex >= ROUNDS.length - 1 ? "victory" : "round_clear";
      this.score += Math.round(this.snapshot.welfareScore * 10);
      this.audio.playSfx("clear");
      this.callbacks.onPauseChanged(true);
      const prevBest = this.saveData.bestWelfareByRound[round.id] ?? 0;
      this.saveData.bestWelfareByRound[round.id] = Math.max(prevBest, this.snapshot.welfareScore);
      this.saveData.highestRoundUnlocked = Math.max(
        this.saveData.highestRoundUnlocked,
        Math.min(ROUNDS.length - 1, this.roundIndex + 1)
      );
      this.callbacks.onSaveProgress();
      this.roundModalKicker.textContent = this.screen === "victory" ? "Master Welfare Architect!" : `${round.tag} Solved!`;
      this.roundModalTitle.textContent = this.screen === "victory" ? `Full Harbor Equilibrium (${this.snapshot.welfareScore}% Welfare)` : `${round.title} Balanced!`;
      this.roundModalBody.textContent = round.clearSummary;
      this.roundModalTakeaway.textContent = round.clearTakeaway;
      this.btnRoundNext.textContent = this.screen === "victory" ? "Play Again from Round 1" : `Start Round ${this.roundIndex + 2}`;
      this.roundModal.classList.remove("hidden");
    }
    syncSliderInputs() {
      this.sliderTax.value = String(this.policy.pigouvianTax);
      this.sliderCap.value = String(this.policy.emissionCapPct);
      this.sliderLighthouse.value = String(this.policy.lighthouseFunding);
      this.sliderClinic.value = String(this.policy.clinicRebate);
    }
    recomputeAndRender() {
      const round = this.getCurrentRound();
      this.snapshot = computeEconomics(this.policy, round);
      this.hudRoundTag.textContent = round.tag;
      this.hudRoundTitle.textContent = round.title;
      this.hudGoalLabel.textContent = `Goal: ${round.targetWelfare}%+`;
      this.setMetric(this.valWelfare, this.barWelfare, this.snapshot.welfareScore, round.targetWelfare);
      this.setMetric(this.valAir, this.barAir, this.snapshot.airQuality, 80);
      this.setMetric(this.valSafety, this.barSafety, this.snapshot.harborSafety, 80);
      this.setMetric(this.valHealth, this.barHealth, this.snapshot.communityHealth, 80);
      this.metricSafetyWrap.style.opacity = round.unlockLighthouse ? "1" : "0.45";
      this.metricHealthWrap.style.opacity = round.unlockClinic ? "1" : "0.45";
      const net = this.snapshot.budgetNet;
      this.hudBudget.textContent = `Budget: ${net >= 0 ? "+" : "-"}$${Math.abs(net)}`;
      this.hudBudget.style.color = net >= 0 ? "#34d399" : "#fbbf24";
      this.pollutionModeSwitch.classList.toggle("hidden", !round.unlockCapTrade);
      const isCap = this.policy.pollutionMode === "cap" && round.unlockCapTrade;
      this.btnModeTax.classList.toggle("active", !isCap);
      this.btnModeCap.classList.toggle("active", isCap);
      this.wrapPigouvian.classList.toggle("hidden", isCap);
      this.wrapCaptrade.classList.toggle("hidden", !isCap);
      this.lblPollutionVal.textContent = isCap ? `${this.policy.emissionCapPct}% Cap` : `$${this.policy.pigouvianTax} / ton`;
      this.metaTaxRev.textContent = `Rev: +$${this.snapshot.taxRevenue}`;
      this.metaPermitPrice.textContent = `Permit: $${this.snapshot.permitPrice}`;
      this.blockLighthouse.classList.toggle("locked", !round.unlockLighthouse);
      this.lblLighthouseVal.textContent = `${this.policy.lighthouseFunding}% Funded`;
      this.descLighthouse.textContent = round.unlockLighthouse ? "Fund the beacon via shared harbor levy so ships never free-ride or crash." : "Unlocks in Round 2 \u2014 stops free-riding so ships never crash.";
      this.metaLighthouseCost.textContent = `Cost: -$${this.snapshot.lighthouseCost}`;
      this.blockClinic.classList.toggle("locked", !round.unlockClinic);
      this.lblClinicVal.textContent = `$${this.policy.clinicRebate} rebate`;
      this.descClinic.textContent = round.unlockClinic ? "Cash rebates encourage vaccines & classes, spreading herd benefits to neighbors." : "Unlocks in Round 3 \u2014 cash rebates boost vaccines & education.";
      this.metaClinicCost.textContent = `Cost: -$${this.snapshot.clinicCost}`;
      if (this.snapshot.isBalanced) {
        this.scaleStatus.textContent = "Equilibrium Reached!";
        this.scaleStatus.style.color = "#34d399";
        this.scaleHint.textContent = "Private & Social curves aligned";
      } else if (this.snapshot.balanceTilt > 0.15) {
        this.scaleStatus.textContent = "Too Much Smoke";
        this.scaleStatus.style.color = "#fb7185";
        this.scaleHint.textContent = "Raise Pollution Fee or tighten Cap";
      } else {
        this.scaleStatus.textContent = "Under-Provided";
        this.scaleStatus.style.color = "#fbbf24";
        this.scaleHint.textContent = round.unlockClinic ? "Check Lighthouse funding or Clinic rebate" : round.unlockLighthouse ? "Fund the Lighthouse or ease over-taxing" : "Tax is too high \u2014 ease it slightly";
      }
      this.updateHoldBar();
      renderCurveChart(this.curveCanvas, this.activeTab, this.snapshot, round, this.chartTime);
      this.callbacks.onPolicyChanged(this.policy, this.snapshot, round);
    }
    setMetric(valEl, barEl, value, goodThresh) {
      valEl.textContent = `${value}%`;
      barEl.style.width = `${value}%`;
      const color = value >= goodThresh ? "#34d399" : value >= 60 ? "#fbbf24" : "#fb7185";
      valEl.style.color = color;
      barEl.style.backgroundColor = color;
    }
    updateHoldBar() {
      const round = this.getCurrentRound();
      const pct = Math.min(100, this.holdTimer / round.holdDurationSec * 100);
      this.hudHoldTimer.textContent = `${this.holdTimer.toFixed(1)} / ${round.holdDurationSec.toFixed(1)}s`;
      this.hudHoldFill.style.width = `${pct}%`;
    }
    startTutorial() {
      this.tutorialIndex = 0;
      this.renderTutorialStep();
    }
    advanceTutorial() {
      this.tutorialIndex += 1;
      if (this.tutorialIndex >= TUTORIAL_STEPS.length) {
        this.finishTutorial();
      } else {
        this.renderTutorialStep();
      }
    }
    renderTutorialStep() {
      this.clearHighlights();
      const step = TUTORIAL_STEPS[this.tutorialIndex];
      if (!step) {
        this.finishTutorial();
        return;
      }
      this.tutorialBanner.classList.remove("hidden");
      this.tutStepTag.textContent = step.tag;
      this.tutText.textContent = step.text;
      this.btnTutNext.textContent = this.tutorialIndex === TUTORIAL_STEPS.length - 1 ? "Done" : "Next";
      if (step.highlightElementId) {
        document.getElementById(step.highlightElementId)?.classList.add("highlight-pulse");
      }
    }
    finishTutorial() {
      this.clearHighlights();
      this.tutorialBanner.classList.add("hidden");
      this.tutorialIndex = -1;
      if (!this.saveData.tutorialDone) {
        this.saveData.tutorialDone = true;
        this.callbacks.onSaveProgress();
      }
    }
    clearHighlights() {
      document.querySelectorAll(".highlight-pulse").forEach((el) => el.classList.remove("highlight-pulse"));
    }
    maybeTriggerConcept(conceptId) {
      if (this.saveData.seenConcepts.includes(conceptId)) return;
      this.conceptQueue.push(conceptId);
      if (this.conceptModal.classList.contains("hidden")) {
        this.showNextQueuedConcept();
      }
    }
    showNextQueuedConcept() {
      const nextId = this.conceptQueue.shift();
      if (!nextId) {
        this.uiRoot.classList.remove("hidden");
        this.callbacks.onPauseChanged(false);
        return;
      }
      const card = CONCEPTS[nextId];
      if (!card) return;
      if (!this.saveData.seenConcepts.includes(nextId)) {
        this.saveData.seenConcepts.push(nextId);
        this.callbacks.onSaveProgress();
      }
      this.conceptKicker.textContent = card.kicker;
      this.conceptTitle.textContent = card.title;
      this.conceptBody.textContent = card.body;
      this.conceptRealworld.textContent = card.realWorld;
      this.uiRoot.classList.add("hidden");
      this.conceptModal.classList.remove("hidden");
      this.callbacks.onPauseChanged(true);
    }
    populateGlossary() {
      this.glossaryList.innerHTML = "";
      Object.values(CONCEPTS).forEach((c) => {
        const div = document.createElement("div");
        div.className = "glossary-item";
        div.innerHTML = `<h3>${c.title}</h3><p>${c.body}</p>`;
        this.glossaryList.appendChild(div);
      });
    }
    syncMuteLabels() {
      const muted = this.audio.isMuted();
      this.btnTitleMute.textContent = muted ? "Sound: Off" : "Sound: On";
      this.btnMute.textContent = muted ? "Muted" : "SFX";
    }
  };

  // src/main.ts
  var SAVE_KEY = "harbor_market_balancer_v1";
  var DEFAULT_SAVE = {
    highestRoundUnlocked: 0,
    bestWelfareByRound: {},
    seenConcepts: [],
    tutorialDone: false
  };
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => window.setTimeout(resolve, 400))
      ]);
    }
    const audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: "harbor_balancer_muted"
    });
    void audio.load({
      bgm: "assets/audio/harbor_bgm.mp3",
      click: "assets/audio/sfx_click.wav",
      slider: "assets/audio/sfx_slider.wav",
      chime: "assets/audio/sfx_chime.wav",
      clear: "assets/audio/sfx_clear.wav",
      horn: "assets/audio/sfx_horn.wav",
      coins: "assets/audio/sfx_coins.wav",
      crash: "assets/audio/sfx_crash.wav"
    });
    const saveData = await loadState(SAVE_KEY, { ...DEFAULT_SAVE });
    const harborScene = new HarborScene();
    let hud;
    const persist = () => {
      void saveState(SAVE_KEY, saveData);
    };
    hud = new HudController(audio, saveData, {
      onPolicyChanged: (_policy, snap, round) => {
        harborScene.syncState(snap, hud.policy, round);
      },
      onStartGame: () => {
        harborScene.syncState(hud.snapshot, hud.policy, hud.getCurrentRound());
      },
      onRoundChanged: () => {
        harborScene.syncState(hud.snapshot, hud.policy, hud.getCurrentRound());
      },
      onPauseChanged: (paused) => {
        harborScene.setPaused(paused);
      },
      onSaveProgress: persist
    });
    harborScene.setCallbacks({
      onBuildingSelect: (tab, label) => {
        audio.playSfx("click");
        hud.setActiveTab(tab);
        hud.showToast(`Inspecting: ${label}`);
      },
      onShipEvent: (event) => {
        if (hud.screen !== "playing") return;
        if (event === "dock") {
          audio.playSfx("coins", { minGapMs: 1200 });
        } else {
          audio.playSfx("crash", { minGapMs: 1500 });
          audio.playSfx("horn", { minGapMs: 2500 });
          hud.showToast("Ship hit rocks! Fund the Lighthouse to stop free-riding.");
        }
      },
      onTickSim: (dt) => {
        hud.tick(dt);
      }
    });
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#0b2538",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [harborScene]
    };
    const game = new import_phaser2.default.Game(config);
    game.events.once(import_phaser2.default.Core.Events.READY, () => {
      harborScene.syncState(hud.snapshot, hud.policy, ROUNDS[0]);
    });
    registerAutoSave(() => saveData, { key: SAVE_KEY, intervalMs: 3e4 });
    window.game = {
      get state() {
        return {
          screen: hud.screen,
          score: hud.score,
          lives: 3,
          roundIndex: hud.roundIndex,
          welfare: hud.snapshot.welfareScore,
          airQuality: hud.snapshot.airQuality,
          harborSafety: hud.snapshot.harborSafety,
          communityHealth: hud.snapshot.communityHealth,
          holdTimer: Number(hud.holdTimer.toFixed(2)),
          policy: { ...hud.policy },
          player: { x: 1024, y: 512 }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 30)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          harborScene.simStep(dt);
        }
      },
      pause() {
        harborScene.setPaused(true);
      },
      resume() {
        harborScene.setPaused(false);
      },
      setPolicy(partial) {
        hud.setPolicyProgrammatic(partial);
      },
      startRound(index) {
        hud.startRound(index, false);
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWFZMFBEWC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvZGF0YS9zY2VuYXJpb3MudHMiLCAiLi4vc3JjL3NjZW5lcy9IYXJib3JTY2VuZS50cyIsICIuLi9zcmMvc2ltL2Vjb25vbWljcy50cyIsICIuLi9zcmMvdWkvY3VydmVDaGFydC50cyIsICIuLi9zcmMvdWkvaHVkQ29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBjcmVhdGVBdWRpbyB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IFJPVU5EUyB9IGZyb20gJy4vZGF0YS9zY2VuYXJpb3MnO1xuaW1wb3J0IHsgSGFyYm9yU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9IYXJib3JTY2VuZSc7XG5pbXBvcnQgeyBQb2xpY3lTdGF0ZSwgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL3VpL2h1ZENvbnRyb2xsZXInO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdoYXJib3JfbWFya2V0X2JhbGFuY2VyX3YxJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgaGlnaGVzdFJvdW5kVW5sb2NrZWQ6IDAsXG4gIGJlc3RXZWxmYXJlQnlSb3VuZDoge30sXG4gIHNlZW5Db25jZXB0czogW10sXG4gIHR1dG9yaWFsRG9uZTogZmFsc2Vcbn07XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBicmllZmx5IGZvciBvZmZsaW5lIE9GTCBmb250cyBzbyBDYW52YXMvSFVEIHRleHQgcmVuZGVycyBjbGVhbmx5XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiB3aW5kb3cuc2V0VGltZW91dChyZXNvbHZlLCA0MDApKVxuICAgIF0pO1xuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICBtdXRlU3RvcmFnZUtleTogJ2hhcmJvcl9iYWxhbmNlcl9tdXRlZCdcbiAgfSk7XG5cbiAgLy8gUHJlbG9hZCBCR00gKyBwcm9jZWR1cmFsIFNGWCBpbiBiYWNrZ3JvdW5kXG4gIHZvaWQgYXVkaW8ubG9hZCh7XG4gICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2hhcmJvcl9iZ20ubXAzJyxcbiAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICBzbGlkZXI6ICdhc3NldHMvYXVkaW8vc2Z4X3NsaWRlci53YXYnLFxuICAgIGNoaW1lOiAnYXNzZXRzL2F1ZGlvL3NmeF9jaGltZS53YXYnLFxuICAgIGNsZWFyOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGVhci53YXYnLFxuICAgIGhvcm46ICdhc3NldHMvYXVkaW8vc2Z4X2hvcm4ud2F2JyxcbiAgICBjb2luczogJ2Fzc2V0cy9hdWRpby9zZnhfY29pbnMud2F2JyxcbiAgICBjcmFzaDogJ2Fzc2V0cy9hdWRpby9zZnhfY3Jhc2gud2F2J1xuICB9KTtcblxuICBjb25zdCBzYXZlRGF0YSA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlRGF0YT4oU0FWRV9LRVksIHsgLi4uREVGQVVMVF9TQVZFIH0pO1xuICBjb25zdCBoYXJib3JTY2VuZSA9IG5ldyBIYXJib3JTY2VuZSgpO1xuXG4gIGxldCBodWQ6IEh1ZENvbnRyb2xsZXI7XG5cbiAgY29uc3QgcGVyc2lzdCA9ICgpID0+IHtcbiAgICB2b2lkIHNhdmVTdGF0ZShTQVZFX0tFWSwgc2F2ZURhdGEpO1xuICB9O1xuXG4gIGh1ZCA9IG5ldyBIdWRDb250cm9sbGVyKGF1ZGlvLCBzYXZlRGF0YSwge1xuICAgIG9uUG9saWN5Q2hhbmdlZDogKF9wb2xpY3ksIHNuYXAsIHJvdW5kKSA9PiB7XG4gICAgICBoYXJib3JTY2VuZS5zeW5jU3RhdGUoc25hcCwgaHVkLnBvbGljeSwgcm91bmQpO1xuICAgIH0sXG4gICAgb25TdGFydEdhbWU6ICgpID0+IHtcbiAgICAgIGhhcmJvclNjZW5lLnN5bmNTdGF0ZShodWQuc25hcHNob3QsIGh1ZC5wb2xpY3ksIGh1ZC5nZXRDdXJyZW50Um91bmQoKSk7XG4gICAgfSxcbiAgICBvblJvdW5kQ2hhbmdlZDogKCkgPT4ge1xuICAgICAgaGFyYm9yU2NlbmUuc3luY1N0YXRlKGh1ZC5zbmFwc2hvdCwgaHVkLnBvbGljeSwgaHVkLmdldEN1cnJlbnRSb3VuZCgpKTtcbiAgICB9LFxuICAgIG9uUGF1c2VDaGFuZ2VkOiAocGF1c2VkKSA9PiB7XG4gICAgICBoYXJib3JTY2VuZS5zZXRQYXVzZWQocGF1c2VkKTtcbiAgICB9LFxuICAgIG9uU2F2ZVByb2dyZXNzOiBwZXJzaXN0XG4gIH0pO1xuXG4gIGhhcmJvclNjZW5lLnNldENhbGxiYWNrcyh7XG4gICAgb25CdWlsZGluZ1NlbGVjdDogKHRhYiwgbGFiZWwpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICBodWQuc2V0QWN0aXZlVGFiKHRhYik7XG4gICAgICBodWQuc2hvd1RvYXN0KGBJbnNwZWN0aW5nOiAke2xhYmVsfWApO1xuICAgIH0sXG4gICAgb25TaGlwRXZlbnQ6IChldmVudCkgPT4ge1xuICAgICAgaWYgKGh1ZC5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgaWYgKGV2ZW50ID09PSAnZG9jaycpIHtcbiAgICAgICAgYXVkaW8ucGxheVNmeCgnY29pbnMnLCB7IG1pbkdhcE1zOiAxMjAwIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYXVkaW8ucGxheVNmeCgnY3Jhc2gnLCB7IG1pbkdhcE1zOiAxNTAwIH0pO1xuICAgICAgICBhdWRpby5wbGF5U2Z4KCdob3JuJywgeyBtaW5HYXBNczogMjUwMCB9KTtcbiAgICAgICAgaHVkLnNob3dUb2FzdCgnU2hpcCBoaXQgcm9ja3MhIEZ1bmQgdGhlIExpZ2h0aG91c2UgdG8gc3RvcCBmcmVlLXJpZGluZy4nKTtcbiAgICAgIH1cbiAgICB9LFxuICAgIG9uVGlja1NpbTogKGR0KSA9PiB7XG4gICAgICBodWQudGljayhkdCk7XG4gICAgfVxuICB9KTtcblxuICBjb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGIyNTM4JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVJcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInXG4gICAgfSxcbiAgICBzY2VuZTogW2hhcmJvclNjZW5lXVxuICB9O1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuICAvLyBTeW5jIGluaXRpYWwgd29ybGQgc3RhdGUgb25jZSBzY2VuZSBib290c1xuICBnYW1lLmV2ZW50cy5vbmNlKFBoYXNlci5Db3JlLkV2ZW50cy5SRUFEWSwgKCkgPT4ge1xuICAgIGhhcmJvclNjZW5lLnN5bmNTdGF0ZShodWQuc25hcHNob3QsIGh1ZC5wb2xpY3ksIFJPVU5EU1swXSk7XG4gIH0pO1xuXG4gIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gc2F2ZURhdGEsIHsga2V5OiBTQVZFX0tFWSwgaW50ZXJ2YWxNczogMzAwMDAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyBhbmQgaW5zcGVjdGlvblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzY3JlZW46IGh1ZC5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiBodWQuc2NvcmUsXG4gICAgICAgIGxpdmVzOiAzLFxuICAgICAgICByb3VuZEluZGV4OiBodWQucm91bmRJbmRleCxcbiAgICAgICAgd2VsZmFyZTogaHVkLnNuYXBzaG90LndlbGZhcmVTY29yZSxcbiAgICAgICAgYWlyUXVhbGl0eTogaHVkLnNuYXBzaG90LmFpclF1YWxpdHksXG4gICAgICAgIGhhcmJvclNhZmV0eTogaHVkLnNuYXBzaG90LmhhcmJvclNhZmV0eSxcbiAgICAgICAgY29tbXVuaXR5SGVhbHRoOiBodWQuc25hcHNob3QuY29tbXVuaXR5SGVhbHRoLFxuICAgICAgICBob2xkVGltZXI6IE51bWJlcihodWQuaG9sZFRpbWVyLnRvRml4ZWQoMikpLFxuICAgICAgICBwb2xpY3k6IHsgLi4uaHVkLnBvbGljeSB9LFxuICAgICAgICBwbGF5ZXI6IHsgeDogMTAyNCwgeTogNTEyIH1cbiAgICAgIH07XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gKDEgLyAzMCkpKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIGhhcmJvclNjZW5lLnNpbVN0ZXAoZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBoYXJib3JTY2VuZS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBoYXJib3JTY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH0sXG4gICAgc2V0UG9saWN5KHBhcnRpYWw6IFBhcnRpYWw8UG9saWN5U3RhdGU+KSB7XG4gICAgICBodWQuc2V0UG9saWN5UHJvZ3JhbW1hdGljKHBhcnRpYWwpO1xuICAgIH0sXG4gICAgc3RhcnRSb3VuZChpbmRleDogbnVtYmVyKSB7XG4gICAgICBodWQuc3RhcnRSb3VuZChpbmRleCwgZmFsc2UpO1xuICAgIH1cbiAgfTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgQ29uY2VwdENhcmQsIFJvdW5kQ29uZmlnLCBUdXRvcmlhbFN0ZXAgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUUzogUmVjb3JkPHN0cmluZywgQ29uY2VwdENhcmQ+ID0ge1xuICBuZWdhdGl2ZV9leHRlcm5hbGl0eToge1xuICAgIGlkOiAnbmVnYXRpdmVfZXh0ZXJuYWxpdHknLFxuICAgIGtpY2tlcjogJ01hcmtldCBGYWlsdXJlICMxIFx1MjAyMiBOZWdhdGl2ZSBFeHRlcm5hbGl0eScsXG4gICAgdGl0bGU6ICdGYWN0b3J5IFNtb2tlICYgUGlnb3V2aWFuIFRheGVzJyxcbiAgICBib2R5OiAnV2hlbiBhIGZhY3RvcnkgbWFrZXMgZ29vZHMsIGl0IHBheXMgZm9yIHN0ZWVsIGFuZCBlbGVjdHJpY2l0eVx1MjAxNGJ1dCBub3QgZm9yIHRoZSBzbW9rZSBkcmlmdGluZyBvdmVyIHRvd24gaG9tZXMuIFRoYXQgaGlkZGVuIGNvc3QgdG8gbmVpZ2hib3JzIGlzIGEgTmVnYXRpdmUgRXh0ZXJuYWxpdHkuIEEgUGlnb3V2aWFuIFBvbGx1dGlvbiBGZWUgY2hhcmdlcyB0aGUgZmFjdG9yeSBmb3IgZWFjaCB0b24gb2Ygc21va2UsIG1ha2luZyBpdHMgcHJpdmF0ZSBjb3N0IG1hdGNoIHRoZSB0cnVlIHNvY2lhbCBjb3N0IScsXG4gICAgcmVhbFdvcmxkOiAnTWFueSBjaXRpZXMgYW5kIGNvdW50cmllcyBwdXQgYSBwcmljZSBvbiBjYXJib24gZW1pc3Npb25zIG9yIGluZHVzdHJpYWwgYWlyIHBvbGx1dGlvbi4gRmFjdG9yaWVzIHRoZW4gaW5zdGFsbCBjbGVhbmVyIGZpbHRlcnMgb3IgY3V0IHdhc3RlLCBhbmQgdGhlIHRvd24gY2FuIHNwZW5kIHRoZSBmZWUgcmV2ZW51ZSBvbiBwYXJrcywgdHJhbnNpdCwgb3IgY2xlYW4gZW5lcmd5LidcbiAgfSxcbiAgcHVibGljX2dvb2Q6IHtcbiAgICBpZDogJ3B1YmxpY19nb29kJyxcbiAgICBraWNrZXI6ICdNYXJrZXQgRmFpbHVyZSAjMiBcdTIwMjIgUHVibGljIEdvb2RzJyxcbiAgICB0aXRsZTogJ1RoZSBMaWdodGhvdXNlICYgRnJlZS1SaWRlciBQcm9ibGVtJyxcbiAgICBib2R5OiAnT25jZSBhIGxpZ2h0aG91c2Ugc2hpbmVzIGl0cyBiZWFtLCBldmVyeSBzaGlwIHNlZXMgaXQgZm9yIGZyZWVcdTIwMTR5b3UgY2Fubm90IGJsb2NrIG9uZSBib2F0IGZyb20gdXNpbmcgdGhlIGxpZ2h0IChub24tZXhjbHVkYWJsZSkuIEJlY2F1c2UgZXZlcnkgY2FwdGFpbiBob3BlcyBzb21lb25lIGVsc2Ugd2lsbCBwYXksIG5vYm9keSBwYXlzIHNvbG8hIFRoYXQgaXMgdGhlIEZyZWUtUmlkZXIgUHJvYmxlbS4gQSBzaGFyZWQgRGlzdHJpY3QgTGV2eSBmdW5kcyB0aGUgbGlnaHRob3VzZSBzbyBldmVyeSBzaGlwIGRvY2tzIHNhZmVseS4nLFxuICAgIHJlYWxXb3JsZDogJ1N0cmVldGxpZ2h0cywgZmxvb2QgbGV2ZWVzLCBuZWlnaGJvcmhvb2QgcGFya3MsIGFuZCBuYXRpb25hbCB3ZWF0aGVyIHJhZGFyIGFyZSBhbGwgcHVibGljIGdvb2RzIGZ1bmRlZCB0aHJvdWdoIHNoYXJlZCBjb21tdW5pdHkgdGF4ZXMgYmVjYXVzZSBwcml2YXRlIGJ1c2luZXNzZXMgY2Fubm90IGVhc2lseSBjaGFyZ2UgZWFjaCBwZXJzb24gaW5kaXZpZHVhbGx5LidcbiAgfSxcbiAgcG9zaXRpdmVfZXh0ZXJuYWxpdHk6IHtcbiAgICBpZDogJ3Bvc2l0aXZlX2V4dGVybmFsaXR5JyxcbiAgICBraWNrZXI6ICdNYXJrZXQgRmFpbHVyZSAjMyBcdTIwMjIgUG9zaXRpdmUgRXh0ZXJuYWxpdHknLFxuICAgIHRpdGxlOiAnVmFjY2luZXMsIFNjaG9vbHMgJiBDYXNoIFJlYmF0ZXMnLFxuICAgIGJvZHk6ICdXaGVuIG9uZSBmYW1pbHkgZ2V0cyB2YWNjaW5hdGVkIG9yIGZpbmlzaGVzIGEgY2xhc3MgYXQgdGhlIENvbW11bml0eSBDbGluaWMsIHRoZXkgYmVuZWZpdFx1MjAxNEFORCB0aGVpciBuZWlnaGJvcnMgc3RheSBoZWFsdGhpZXIgYW5kIHRoZSB3aG9sZSB0b3duIHRocml2ZXMhIEJlY2F1c2UgZmFtaWxpZXMgb25seSBjb3VudCB0aGVpciBvd24gcHJpdmF0ZSBiZW5lZml0LCB0b28gZmV3IHBlb3BsZSBzaWduIHVwLiBBIENhc2ggUmViYXRlIChzdWJzaWR5KSBsb3dlcnMgdGhlIHByaWNlIHNvIGNvbW11bml0eSBoZWFsdGggcmVhY2hlcyBpdHMgc29jaWFsIHN3ZWV0IHNwb3QuJyxcbiAgICByZWFsV29ybGQ6ICdQdWJsaWMgbGlicmFyaWVzLCBmcmVlIGNoaWxkaG9vZCB2YWNjaW5lcywgYW5kIHNvbGFyLXBhbmVsIHJlYmF0ZXMgYWxsIGVuY291cmFnZSBjaG9pY2VzIHRoYXQgc3BpbGwgb3ZlciB3aXRoIGV4dHJhIGJlbmVmaXRzIGZvciB0aGUgZW50aXJlIG5laWdoYm9yaG9vZC4nXG4gIH0sXG4gIGNhcF9hbmRfdHJhZGU6IHtcbiAgICBpZDogJ2NhcF9hbmRfdHJhZGUnLFxuICAgIGtpY2tlcjogJ1JlYWwtV29ybGQgUG9saWN5IFRvb2wgXHUyMDIyIENhcC1hbmQtVHJhZGUnLFxuICAgIHRpdGxlOiAnUG9sbHV0aW9uIFBlcm1pdHMgVGhhdCBUcmFkZScsXG4gICAgYm9keTogJ0luc3RlYWQgb2Ygc2V0dGluZyBhIGZpeGVkIGRvbGxhciB0YXgsIHRoZSB0b3duIGNhbiBzZXQgYSBzdHJpY3QgdG90YWwgU21va2UgQ2FwIGFuZCBpc3N1ZSBwZXJtaXRzLiBGYWN0b3JpZXMgdGhhdCBjYW4gY2xlYW4gdXAgY2hlYXBseSBjdXQgZXh0cmEgc21va2UgYW5kIHNlbGwgdGhlaXIgc3BhcmUgcGVybWl0cyB0byBoZWF2aWVyIGZhY3RvcmllcyEgVGhlIHRvd24gaGl0cyB0aGUgZXhhY3Qgc2FtZSBjbGVhbi1haXIgZ29hbCBhdCBhIGxvd2VyIHRvdGFsIGNvc3QuJyxcbiAgICByZWFsV29ybGQ6ICdUaGUgVS5TLiBBY2lkIFJhaW4gUHJvZ3JhbSBhbmQgdGhlIEV1cm9wZWFuIFVuaW9uIEVtaXNzaW9ucyBUcmFkaW5nIFN5c3RlbSAoRVUgRVRTKSB1c2VkIGNhcC1hbmQtdHJhZGUgbWFya2V0cyB0byBzbGFzaCBpbmR1c3RyaWFsIHBvbGx1dGlvbiBmYXN0ZXIgYW5kIGNoZWFwZXIgdGhhbiBmbGF0IHJ1bGVzIGFsb25lLidcbiAgfSxcbiAgZG91YmxlX2RpdmlkZW5kOiB7XG4gICAgaWQ6ICdkb3VibGVfZGl2aWRlbmQnLFxuICAgIGtpY2tlcjogJ01hc3RlciBBcmNoaXRlY3QgXHUyMDIyIEZ1bGwgRXF1aWxpYnJpdW0nLFxuICAgIHRpdGxlOiAnVGhlIERvdWJsZSBEaXZpZGVuZCAmIEZpc2NhbCBCYWxhbmNlJyxcbiAgICBib2R5OiAnSGFyYm9yIFRvd24gaXMgYm9vbWluZ1x1MjAxNG1vcmUgc2hpcHMsIGJ1c2llciBmYWN0b3JpZXMsIGFuZCBhIHNlYXNvbmFsIGZsdSB3YXZlISBOb3RpY2UgaG93IHJldmVudWUgZnJvbSB5b3VyIFBvbGx1dGlvbiBGZWUgY2FuIGhlbHAgcGF5IGZvciB0aGUgTGlnaHRob3VzZSBhbmQgQ2xpbmljIFJlYmF0ZXMuIEVjb25vbWlzdHMgY2FsbCB0aGlzIGEgRG91YmxlIERpdmlkZW5kOiBjbGVhbmVyIGFpciBBTkQgZnVuZGluZyBmb3IgcHVibGljIGdvb2RzIScsXG4gICAgcmVhbFdvcmxkOiAnQ2l0aWVzIG9mdGVuIHJlY3ljbGUgY29uZ2VzdGlvbiB0b2xscyBvciBjYXJib24gZmVlcyBkaXJlY3RseSBpbnRvIHB1YmxpYyBidXNlcywgY29tbXVuaXR5IGNsaW5pY3MsIGFuZCBjbGVhbi1lbmVyZ3kgcmViYXRlcyBmb3IgZmFtaWxpZXMuJ1xuICB9XG59O1xuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcFtdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgdGFnOiAnU3RlcCAxIG9mIDMgXHUyMDIyIE1lZXQgSGFyYm9yIFRvd24nLFxuICAgIHRleHQ6ICdMb29rIGF0IHRoZSB0aHJlZSBmYWN0b3JpZXMgaW4gdGhlIHVwcGVyLWxlZnQ6IGRhcmsgc21va2UgaXMgZHJpZnRpbmcgdG93YXJkIHRoZSBjb3R0YWdlcyBiZWNhdXNlIHBvbGx1dGlvbiBpcyBjdXJyZW50bHkgZnJlZSAoJDAvdG9uKS4nLFxuICAgIGhpZ2hsaWdodEVsZW1lbnRJZDogJ2Jsb2NrLXBvbGx1dGlvbidcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIHRhZzogJ1N0ZXAgMiBvZiAzIFx1MjAyMiBXYXRjaCB0aGUgR2xvd2luZyBDdXJ2ZXMnLFxuICAgIHRleHQ6ICdPbiB0aGUgcmlnaHQsIHRoZSBjb3JhbCBQcml2YXRlIGN1cnZlIHNpdHMgZmFyIGZyb20gdGhlIGdsb3dpbmcgY3lhbiBTb2NpYWwgY3VydmUuIFRoZSBzaGFkZWQgZ2FwIGJldHdlZW4gdGhlbSBpcyB3YXN0ZWQgdG93biB3ZWxmYXJlIChEZWFkd2VpZ2h0IExvc3MpLicsXG4gICAgaGlnaGxpZ2h0RWxlbWVudElkOiAnY2hhcnQtcGFuZWwnXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICB0YWc6ICdTdGVwIDMgb2YgMyBcdTIwMjIgSW50ZXJuYWxpemUgdGhlIENvc3QnLFxuICAgIHRleHQ6ICdTbGlkZSB0aGUgUGlnb3V2aWFuIFBvbGx1dGlvbiBGZWUgdXAgdW50aWwgdGhlIGNvcmFsIGFuZCBjeWFuIGN1cnZlcyBhbGlnbiBhbmQgdGhlIEJhbGFuY2UgU2NhbGUgdHVybnMgZW1lcmFsZCEgSG9sZCA4MiUrIFdlbGZhcmUgZm9yIDQgc2Vjb25kcyB0byB3aW4gUm91bmQgMS4nLFxuICAgIGhpZ2hsaWdodEVsZW1lbnRJZDogJ2Jsb2NrLXBvbGx1dGlvbidcbiAgfVxuXTtcblxuZXhwb3J0IGNvbnN0IFJPVU5EUzogUm91bmRDb25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAwLFxuICAgIHRhZzogJ1JvdW5kIDEgLyA0JyxcbiAgICB0aXRsZTogJ0ZhY3RvcnkgU21va2UgJiBQaWdvdXZpYW4gVGF4JyxcbiAgICBzdWJ0aXRsZTogJ1ByaWNlIHRoZSBoaWRkZW4gY29zdCBvZiBpbmR1c3RyaWFsIHNtb2tlIHNvIHByaXZhdGUgYW5kIHNvY2lhbCBjb3N0cyBtYXRjaC4nLFxuICAgIHRhcmdldFdlbGZhcmU6IDgyLFxuICAgIGhvbGREdXJhdGlvblNlYzogNC4wLFxuICAgIHVubG9ja0xpZ2h0aG91c2U6IGZhbHNlLFxuICAgIHVubG9ja0NsaW5pYzogZmFsc2UsXG4gICAgdW5sb2NrQ2FwVHJhZGU6IGZhbHNlLFxuICAgIGV4dGVybmFsRGFtYWdlUGVyVW5pdDogMjYsXG4gICAgYmFzZWxpbmVEZW1hbmQ6IDEwMCxcbiAgICBsaWdodGhvdXNlT3B0aW1hbENvc3Q6IDAsXG4gICAgY2xpbmljRXh0ZXJuYWxCZW5lZml0OiAwLFxuICAgIHNoaXBUcmFmZmljUmF0ZTogMC40LFxuICAgIGludHJvQ29uY2VwdElkczogWyduZWdhdGl2ZV9leHRlcm5hbGl0eSddLFxuICAgIGNsZWFyU3VtbWFyeTogJ0NsZWFuIGJyZWV6ZXMgYXJlIGJhY2sgb3ZlciBIYXJib3IgVG93biEgQnkgY2hhcmdpbmcgYSBQaWdvdXZpYW4gZmVlIG5lYXIgdGhlIHRydWUgc29jaWFsIGRhbWFnZSBvZiBzbW9rZSwgZmFjdG9yaWVzIGN1dCBleGNlc3MgcG9sbHV0aW9uIHdpdGhvdXQgc2h1dHRpbmcgZG93biB0aGUgZWNvbm9teS4nLFxuICAgIGNsZWFyVGFrZWF3YXk6ICdXaGVuIGEgUGlnb3V2aWFuIHRheCBlcXVhbHMgZXh0ZXJuYWwgZGFtYWdlLCBQcml2YXRlIENvc3QgKyBUYXggPSBTb2NpYWwgQ29zdFx1MjAxNGVsaW1pbmF0aW5nIERlYWR3ZWlnaHQgTG9zcy4nXG4gIH0sXG4gIHtcbiAgICBpZDogMSxcbiAgICB0YWc6ICdSb3VuZCAyIC8gNCcsXG4gICAgdGl0bGU6ICdUaGUgRnJlZS1SaWRlciBMaWdodGhvdXNlJyxcbiAgICBzdWJ0aXRsZTogJ1NoaXBzIGFyZSBhcnJpdmluZyEgRnVuZCB0aGUgbm9uLWV4Y2x1ZGFibGUgbGlnaHRob3VzZSB3aGlsZSBrZWVwaW5nIGFpciBjbGVhbi4nLFxuICAgIHRhcmdldFdlbGZhcmU6IDg1LFxuICAgIGhvbGREdXJhdGlvblNlYzogNC41LFxuICAgIHVubG9ja0xpZ2h0aG91c2U6IHRydWUsXG4gICAgdW5sb2NrQ2xpbmljOiBmYWxzZSxcbiAgICB1bmxvY2tDYXBUcmFkZTogZmFsc2UsXG4gICAgZXh0ZXJuYWxEYW1hZ2VQZXJVbml0OiAyOCxcbiAgICBiYXNlbGluZURlbWFuZDogMTA1LFxuICAgIGxpZ2h0aG91c2VPcHRpbWFsQ29zdDogMTAwLFxuICAgIGNsaW5pY0V4dGVybmFsQmVuZWZpdDogMCxcbiAgICBzaGlwVHJhZmZpY1JhdGU6IDAuODUsXG4gICAgaW50cm9Db25jZXB0SWRzOiBbJ3B1YmxpY19nb29kJ10sXG4gICAgY2xlYXJTdW1tYXJ5OiAnVGhlIGxpZ2h0aG91c2UgYmVhbSBzd2VlcHMgc2FmZWx5IGFjcm9zcyB0aGUgcm9ja3kgc2hvYWxzLCBndWlkaW5nIGNhcmdvIHNoaXBzIHRvIHBvcnQgd2hpbGUgZmFjdG9yaWVzIHN0YXkgY2xlYW4hJyxcbiAgICBjbGVhclRha2Vhd2F5OiAnUHVibGljIGdvb2RzIGFyZSBub24tZXhjbHVkYWJsZSwgc28gc2hhcmVkIGNvbW11bml0eSBmdW5kaW5nIHNvbHZlcyB0aGUgRnJlZS1SaWRlciBQcm9ibGVtLidcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIHRhZzogJ1JvdW5kIDMgLyA0JyxcbiAgICB0aXRsZTogJ1ZhY2NpbmVzICYgQ2FwLWFuZC1UcmFkZScsXG4gICAgc3VidGl0bGU6ICdTdWJzaWRpemUgdGhlIGNvbW11bml0eSBjbGluaWMgYW5kIHRyeSB0cmFkYWJsZSBwb2xsdXRpb24gcGVybWl0cyEnLFxuICAgIHRhcmdldFdlbGZhcmU6IDg4LFxuICAgIGhvbGREdXJhdGlvblNlYzogNS4wLFxuICAgIHVubG9ja0xpZ2h0aG91c2U6IHRydWUsXG4gICAgdW5sb2NrQ2xpbmljOiB0cnVlLFxuICAgIHVubG9ja0NhcFRyYWRlOiB0cnVlLFxuICAgIGV4dGVybmFsRGFtYWdlUGVyVW5pdDogMzAsXG4gICAgYmFzZWxpbmVEZW1hbmQ6IDExMixcbiAgICBsaWdodGhvdXNlT3B0aW1hbENvc3Q6IDEwMCxcbiAgICBjbGluaWNFeHRlcm5hbEJlbmVmaXQ6IDI0LFxuICAgIHNoaXBUcmFmZmljUmF0ZTogMC45NSxcbiAgICBpbnRyb0NvbmNlcHRJZHM6IFsncG9zaXRpdmVfZXh0ZXJuYWxpdHknLCAnY2FwX2FuZF90cmFkZSddLFxuICAgIGNsZWFyU3VtbWFyeTogJ0hlcmQgaW1tdW5pdHkgaXMgcHJvdGVjdGluZyBldmVyeSBuZWlnaGJvcmhvb2QgY290dGFnZSwgYW5kIGZhY3RvcmllcyBjYW4gaGl0IGNsZWFuLWFpciB0YXJnZXRzIGVmZmljaWVudGx5IHZpYSBQaWdvdXZpYW4gZmVlcyBvciBDYXAtYW5kLVRyYWRlIHBlcm1pdHMhJyxcbiAgICBjbGVhclRha2Vhd2F5OiAnQ2FzaCByZWJhdGVzIGFsaWduIFByaXZhdGUgQmVuZWZpdCB3aXRoIFNvY2lhbCBCZW5lZml0IGZvciBwb3NpdGl2ZSBleHRlcm5hbGl0aWVzIGxpa2UgdmFjY2luZXMgYW5kIGVkdWNhdGlvbi4nXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICB0YWc6ICdSb3VuZCA0IC8gNCcsXG4gICAgdGl0bGU6ICdGdWxsIEhhcmJvciBFcXVpbGlicml1bScsXG4gICAgc3VidGl0bGU6ICdCb29taW5nIHRyYWRlLCBoZWF2eSBpbmR1c3RyeSwgYW5kIGEgc2Vhc29uYWwgZmx1IHdhdmVcdTIwMTRiYWxhbmNlIHRoZSB3aG9sZSBoYXJib3IhJyxcbiAgICB0YXJnZXRXZWxmYXJlOiA5MCxcbiAgICBob2xkRHVyYXRpb25TZWM6IDUuNSxcbiAgICB1bmxvY2tMaWdodGhvdXNlOiB0cnVlLFxuICAgIHVubG9ja0NsaW5pYzogdHJ1ZSxcbiAgICB1bmxvY2tDYXBUcmFkZTogdHJ1ZSxcbiAgICBleHRlcm5hbERhbWFnZVBlclVuaXQ6IDM2LFxuICAgIGJhc2VsaW5lRGVtYW5kOiAxMjUsXG4gICAgbGlnaHRob3VzZU9wdGltYWxDb3N0OiAxMTAsXG4gICAgY2xpbmljRXh0ZXJuYWxCZW5lZml0OiAzMCxcbiAgICBzaGlwVHJhZmZpY1JhdGU6IDEuMjUsXG4gICAgaW50cm9Db25jZXB0SWRzOiBbJ2RvdWJsZV9kaXZpZGVuZCddLFxuICAgIGNsZWFyU3VtbWFyeTogJ0JyYXZvLCBNYXN0ZXIgV2VsZmFyZSBBcmNoaXRlY3QhIEhhcmJvciBUb3duIGFjaGlldmVkIGZ1bGwgc29jaWFsIGVxdWlsaWJyaXVtOiBzcGFya2xpbmcgc2tpZXMsIHNhZmUgc2hpcHBpbmcgbGFuZXMsIHRocml2aW5nIGNvbW11bml0eSBoZWFsdGgsIGFuZCBhIGJhbGFuY2VkIHB1YmxpYyBidWRnZXQuJyxcbiAgICBjbGVhclRha2Vhd2F5OiAnQ29tYmluaW5nIFBpZ291dmlhbiBwcmljaW5nLCBwdWJsaWMgZ29vZCBmdW5kaW5nLCBhbmQgcG9zaXRpdmUtZXh0ZXJuYWxpdHkgcmViYXRlcyB0dXJucyBtYXJrZXQgZmFpbHVyZXMgaW50byBzaGFyZWQgcHJvc3Blcml0eS4nXG4gIH1cbl07XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQ3VydmVUYWIsIEVjb25vbWljc1NuYXBzaG90LCBQb2xpY3lTdGF0ZSwgUm91bmRDb25maWcgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBTbW9rZVB1ZmYge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIGFnZTogbnVtYmVyO1xuICBtYXhBZ2U6IG51bWJlcjtcbiAgZGFya25lc3M6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFB1bHNlUmluZyB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgbWF4UmFkaXVzOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBGbG9hdGluZ0JhZGdlIHtcbiAgdGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQ2FyZ29TaGlwRW50aXR5IHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHBoYXNlOiAnYXBwcm9hY2hpbmcnIHwgJ2RvY2tlZCcgfCAnZGVwYXJ0aW5nJyB8ICdjcmFzaGVkJztcbiAgbGFuZVk6IG51bWJlcjtcbiAgZG9ja1g6IG51bWJlcjtcbiAgZG9ja1RpbWVyOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIGNyYXNoVGltZXI6IG51bWJlcjtcbiAgd2lsbENyYXNoOiBib29sZWFuO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEhhcmJvclNjZW5lQ2FsbGJhY2tzIHtcbiAgb25CdWlsZGluZ1NlbGVjdDogKHRhYjogQ3VydmVUYWIsIGxhYmVsOiBzdHJpbmcpID0+IHZvaWQ7XG4gIG9uU2hpcEV2ZW50OiAoZXZlbnQ6ICdkb2NrJyB8ICdjcmFzaCcpID0+IHZvaWQ7XG4gIG9uVGlja1NpbTogKGR0OiBudW1iZXIpID0+IHZvaWQ7XG59XG5cbmNvbnN0IFdPUkxEX1cgPSAyMDQ4O1xuY29uc3QgV09STERfSCA9IDEwMjQ7XG5cbmV4cG9ydCBjbGFzcyBIYXJib3JTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgbWFwSW1nPzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGZhY3RvcmllczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSBsaWdodGhvdXNlPzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNsaW5pYz86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBob3VzZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgc2hpcHM6IENhcmdvU2hpcEVudGl0eVtdID0gW107XG5cbiAgcHJpdmF0ZSBmeEdyYXBoaWNzPzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNtb2tlR3JhcGhpY3M/OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc21vZ092ZXJsYXk/OiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuXG4gIHByaXZhdGUgc21va2VQdWZmczogU21va2VQdWZmW10gPSBbXTtcbiAgcHJpdmF0ZSBwdWxzZVJpbmdzOiBQdWxzZVJpbmdbXSA9IFtdO1xuICBwcml2YXRlIGZsb2F0aW5nQmFkZ2VzOiBGbG9hdGluZ0JhZGdlW10gPSBbXTtcblxuICBwcml2YXRlIGJlYW1BbmdsZSA9IDA7XG4gIHByaXZhdGUgc21va2VUaW1lciA9IDA7XG4gIHByaXZhdGUgcHVsc2VUaW1lciA9IDA7XG4gIHByaXZhdGUgc2hpcFNwYXduVGltZXIgPSAxLjA7XG4gIHByaXZhdGUgcGVybWl0QXJjUGhhc2UgPSAwO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuXG4gIHByaXZhdGUgY3VycmVudFNuYXA/OiBFY29ub21pY3NTbmFwc2hvdDtcbiAgcHJpdmF0ZSBjdXJyZW50UG9saWN5PzogUG9saWN5U3RhdGU7XG4gIHByaXZhdGUgY3VycmVudFJvdW5kPzogUm91bmRDb25maWc7XG4gIHByaXZhdGUgY2FsbGJhY2tzPzogSGFyYm9yU2NlbmVDYWxsYmFja3M7XG5cbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuICBwcml2YXRlIGlzUGF1c2VkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdIYXJib3JTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0Q2FsbGJhY2tzKGNiOiBIYXJib3JTY2VuZUNhbGxiYWNrcyk6IHZvaWQge1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2I7XG4gIH1cblxuICBwdWJsaWMgc3luY1N0YXRlKHNuYXA6IEVjb25vbWljc1NuYXBzaG90LCBwb2xpY3k6IFBvbGljeVN0YXRlLCByb3VuZDogUm91bmRDb25maWcpOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRTbmFwID0gc25hcDtcbiAgICB0aGlzLmN1cnJlbnRQb2xpY3kgPSBwb2xpY3k7XG4gICAgdGhpcy5jdXJyZW50Um91bmQgPSByb3VuZDtcblxuICAgIC8vIERpbSBsb2NrZWQgYnVpbGRpbmdzIHN1YnRseSBzbyBwbGF5ZXJzIGZvY3VzIG9uIGFjdGl2ZSByb3VuZCBzeXN0ZW1zXG4gICAgaWYgKHRoaXMubGlnaHRob3VzZSkge1xuICAgICAgdGhpcy5saWdodGhvdXNlLnNldEFscGhhKHJvdW5kLnVubG9ja0xpZ2h0aG91c2UgPyAxIDogMC42NSk7XG4gICAgfVxuICAgIGlmICh0aGlzLmNsaW5pYykge1xuICAgICAgdGhpcy5jbGluaWMuc2V0QWxwaGEocm91bmQudW5sb2NrQ2xpbmljID8gMSA6IDAuNjUpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocGF1c2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5pc1BhdXNlZCA9IHBhdXNlZDtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnaGFyYm9yX21hcCcsICdhc3NldHMvYmFja2dyb3VuZHMvaGFyYm9yX21hcC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2ZhY3RvcnknLCAnYXNzZXRzL3Nwcml0ZXMvZmFjdG9yeS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xpZ2h0aG91c2UnLCAnYXNzZXRzL3Nwcml0ZXMvbGlnaHRob3VzZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NsaW5pYycsICdhc3NldHMvc3ByaXRlcy9jbGluaWMucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYXJnb19zaGlwJywgJ2Fzc2V0cy9zcHJpdGVzL2NhcmdvX3NoaXAucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdob3VzZScsICdhc3NldHMvc3ByaXRlcy9ob3VzZS5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgcGVyLXJ1biBjb2xsZWN0aW9ucyBjbGVhbmx5IChQaGFzZXIgNCBzY2VuZSByZXVzZSBzYWZlZ3VhcmQpXG4gICAgdGhpcy5mYWN0b3JpZXMgPSBbXTtcbiAgICB0aGlzLmhvdXNlcyA9IFtdO1xuICAgIHRoaXMuc2hpcHMgPSBbXTtcbiAgICB0aGlzLnNtb2tlUHVmZnMgPSBbXTtcbiAgICB0aGlzLnB1bHNlUmluZ3MgPSBbXTtcbiAgICB0aGlzLmZsb2F0aW5nQmFkZ2VzID0gW107XG4gICAgdGhpcy5iZWFtQW5nbGUgPSAwO1xuICAgIHRoaXMuc21va2VUaW1lciA9IDA7XG4gICAgdGhpcy5wdWxzZVRpbWVyID0gMDtcbiAgICB0aGlzLnNoaXBTcGF3blRpbWVyID0gMC42O1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gICAgdGhpcy5pc1BhdXNlZCA9IGZhbHNlO1xuXG4gICAgLy8gQmFzZSBoYXJib3IgbWFwXG4gICAgdGhpcy5tYXBJbWcgPSB0aGlzLmFkZC5pbWFnZShXT1JMRF9XIC8gMiwgV09STERfSCAvIDIsICdoYXJib3JfbWFwJykuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyAzIEZhY3RvcmllcyBvbiB0aGUgY29uY3JldGUgaW5kdXN0cmlhbCBwYWRzICh1cHBlci1sZWZ0KVxuICAgIGNvbnN0IGZhY3RvcnlQb3NpdGlvbnMgPSBbXG4gICAgICB7IHg6IDMwMCwgeTogMTY4LCBuYW1lOiAnSGFyYm9yIENhbm5lcnknIH0sXG4gICAgICB7IHg6IDMwMCwgeTogMjg2LCBuYW1lOiAnQmF5IFRleHRpbGUgTWlsbCcgfSxcbiAgICAgIHsgeDogMzAwLCB5OiA0MDQsIG5hbWU6ICdJcm9uIEZvdW5kcnknIH1cbiAgICBdO1xuICAgIGZvciAoY29uc3QgZnAgb2YgZmFjdG9yeVBvc2l0aW9ucykge1xuICAgICAgY29uc3QgZiA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShmcC54LCBmcC55LCAnZmFjdG9yeScpXG4gICAgICAgIC5zZXRTY2FsZSgwLjQ2KVxuICAgICAgICAuc2V0RGVwdGgoNClcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGYub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcz8ub25CdWlsZGluZ1NlbGVjdCgnc21va2UnLCBmcC5uYW1lKTtcbiAgICAgICAgdGhpcy5zcGF3blB1bHNlKGZwLngsIGZwLnksIDB4MjJkM2VlLCA5NSk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuZmFjdG9yaWVzLnB1c2goZik7XG4gICAgfVxuXG4gICAgLy8gQ29tbXVuaXR5IEhlYWx0aCBDbGluaWMgJiBTY2hvb2wgaW4gbG93ZXItbGVmdCBwYXJrIHNxdWFyZVxuICAgIHRoaXMuY2xpbmljID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgzMzIsIDY4NSwgJ2NsaW5pYycpXG4gICAgICAuc2V0U2NhbGUoMC42MilcbiAgICAgIC5zZXREZXB0aCg1KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLmNsaW5pYy5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcz8ub25CdWlsZGluZ1NlbGVjdCgnY2xpbmljJywgJ0NvbW11bml0eSBIZWFsdGggQ2xpbmljJyk7XG4gICAgICB0aGlzLnNwYXduUHVsc2UoMzMyLCA2ODUsIDB4MzRkMzk5LCAxMzApO1xuICAgIH0pO1xuXG4gICAgLy8gQ29hc3RhbCByZXNpZGVudGlhbCBjb3R0YWdlcyBhcm91bmQgdG93blxuICAgIGNvbnN0IGhvdXNlQ29vcmRzID0gW1xuICAgICAgeyB4OiA1NCwgeTogMjIwLCByb3Q6IDAgfSxcbiAgICAgIHsgeDogNTQsIHk6IDM2MCwgcm90OiAwIH0sXG4gICAgICB7IHg6IDU0LCB5OiA2MjUsIHJvdDogMCB9LFxuICAgICAgeyB4OiA1NCwgeTogNzg1LCByb3Q6IDAgfSxcbiAgICAgIHsgeDogNTIwLCB5OiA5NTUsIHJvdDogLTAuMTUgfSxcbiAgICAgIHsgeDogNjUwLCB5OiA5NjAsIHJvdDogMC4xIH1cbiAgICBdO1xuICAgIGZvciAoY29uc3QgaGMgb2YgaG91c2VDb29yZHMpIHtcbiAgICAgIGNvbnN0IGggPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoaGMueCwgaGMueSwgJ2hvdXNlJylcbiAgICAgICAgLnNldFNjYWxlKDAuMzYpXG4gICAgICAgIC5zZXRSb3RhdGlvbihoYy5yb3QpXG4gICAgICAgIC5zZXREZXB0aCg0KTtcbiAgICAgIHRoaXMuaG91c2VzLnB1c2goaCk7XG4gICAgfVxuXG4gICAgLy8gSGFyYm9yIExpZ2h0aG91c2Ugb24gdGhlIHJvY2t5IGlzbGFuZCBoZWFkbGFuZCAocmlnaHQpXG4gICAgdGhpcy5saWdodGhvdXNlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgxNzgwLCAyOTUsICdsaWdodGhvdXNlJylcbiAgICAgIC5zZXRTY2FsZSgwLjQ4KVxuICAgICAgLnNldERlcHRoKDYpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMubGlnaHRob3VzZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcz8ub25CdWlsZGluZ1NlbGVjdCgnbGlnaHRob3VzZScsICdIYXJib3IgTGlnaHRob3VzZScpO1xuICAgICAgdGhpcy5zcGF3blB1bHNlKDE3ODAsIDI5NSwgMHhmYmJmMjQsIDEzMCk7XG4gICAgfSk7XG5cbiAgICAvLyBGWCBsYXllcnMgKGxpZ2h0IGJlYW0sIHBlcm1pdCB0cmFkZSBhcmNzLCB3ZWxsbmVzcyBwdWxzZXMsIHdha2VzKVxuICAgIHRoaXMuZnhHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNyk7XG4gICAgdGhpcy5zbW9rZUdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg5KTtcblxuICAgIC8vIFN1YnRsZSB0b3duIHNtb2cgaGF6ZSBvdmVybGF5IHdoZW4gYWlyIHF1YWxpdHkgZHJvcHNcbiAgICB0aGlzLnNtb2dPdmVybGF5ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoV09STERfVyAvIDIsIFdPUkxEX0ggLyAyLCBXT1JMRF9XLCBXT1JMRF9ILCAweDJiMzAzYSwgMClcbiAgICAgIC5zZXREZXB0aCgxMCk7XG5cbiAgICAvLyBTcGF3biBhbiBpbml0aWFsIGNhcmdvIHNoaXAgc28gdGhlIGhhcmJvciBmZWVscyBhbGl2ZSBpbW1lZGlhdGVseVxuICAgIHRoaXMuc3Bhd25TaGlwKDE1MjApO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSBjYW1lcmEgZnJhbWluZ1xuICAgIHRoaXMudXBkYXRlQ2FtZXJhTGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMudXBkYXRlQ2FtZXJhTGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKFBoYXNlci5TY2VuZXMuRXZlbnRzLlNIVVRET1dOLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUNhbWVyYUxheW91dCh2aWV3VzogbnVtYmVyLCB2aWV3SDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmNhbWVyYXMgfHwgIXRoaXMuY2FtZXJhcy5tYWluKSByZXR1cm47XG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgLy8gQ292ZXItZml0IGh5YnJpZCBzbyB0aGUgZnVsbCBoYXJib3IgbWFwIGZpbGxzIGNsZWFubHkgd2l0aG91dCBibGFjayBiYXJzXG4gICAgY29uc3Qgem9vbVggPSB2aWV3VyAvIFdPUkxEX1c7XG4gICAgY29uc3Qgem9vbVkgPSB2aWV3SCAvIFdPUkxEX0g7XG4gICAgY29uc3Qgem9vbSA9IE1hdGgubWF4KHpvb21YLCB6b29tWSk7XG4gICAgY2FtLnNldFpvb20oem9vbSk7XG4gICAgY2FtLmNlbnRlck9uKFdPUkxEX1cgKiAwLjUsIFdPUkxEX0ggKiAwLjUpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YU1zOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhTXMgLyAxMDAwLCAwLjEpO1xuICAgIHRoaXMuc2ltU3RlcChkdCk7XG4gIH1cblxuICAvKipcbiAgICogRGV0ZXJtaW5pc3RpYyBzaW11bGF0aW9uIHN0ZXAgY2FsbGFibGUgYnkgYm90aCBQaGFzZXIncyB1cGRhdGUgbG9vcCBhbmQgd2luZG93LmdhbWUuc2ltKHNlY29uZHMpLlxuICAgKi9cbiAgcHVibGljIHNpbVN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzUGF1c2VkIHx8IGR0IDw9IDApIHJldHVybjtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uVGlja1NpbShkdCk7XG5cbiAgICBjb25zdCBzbmFwID0gdGhpcy5jdXJyZW50U25hcDtcbiAgICBjb25zdCBwb2xpY3kgPSB0aGlzLmN1cnJlbnRQb2xpY3k7XG4gICAgY29uc3Qgcm91bmQgPSB0aGlzLmN1cnJlbnRSb3VuZDtcblxuICAgIC8vIDEuIFJvdGF0ZSBsaWdodGhvdXNlIGJlYW1cbiAgICBjb25zdCBsaWdodGhvdXNlTGl0ID1cbiAgICAgICFyb3VuZCB8fCAhcm91bmQudW5sb2NrTGlnaHRob3VzZSA/IHRydWUgOiAocG9saWN5Py5saWdodGhvdXNlRnVuZGluZyA/PyAwKSA+PSA2NTtcbiAgICB0aGlzLmJlYW1BbmdsZSArPSBkdCAqIChsaWdodGhvdXNlTGl0ID8gMS4xNSA6IDAuMjUpO1xuXG4gICAgLy8gMi4gU3Bhd24gZmFjdG9yeSBzbW9rZSBwdWZmcyBiYXNlZCBvbiBlYWNoIGZhY3RvcnkncyBlbWlzc2lvbnNcbiAgICB0aGlzLnNtb2tlVGltZXIgKz0gZHQ7XG4gICAgaWYgKHRoaXMuc21va2VUaW1lciA+PSAwLjIpIHtcbiAgICAgIHRoaXMuc21va2VUaW1lciA9IDA7XG4gICAgICB0aGlzLmZhY3Rvcmllcy5mb3JFYWNoKChmYWMsIGlkeCkgPT4ge1xuICAgICAgICBjb25zdCBlbSA9IHNuYXA/LmZhY3Rvcmllc1tpZHhdPy5lbWlzc2lvbnMgPz8gMC44NTtcbiAgICAgICAgaWYgKE1hdGgucmFuZG9tKCkgPCAwLjI1ICsgZW0gKiAwLjY1KSB7XG4gICAgICAgICAgdGhpcy5zbW9rZVB1ZmZzLnB1c2goe1xuICAgICAgICAgICAgeDogZmFjLnggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNCxcbiAgICAgICAgICAgIHk6IGZhYy55IC0gNDQsXG4gICAgICAgICAgICB2eDogLTIwIC0gTWF0aC5yYW5kb20oKSAqIDE4IC0gZW0gKiAxNixcbiAgICAgICAgICAgIHZ5OiAtMTIgLSBNYXRoLnJhbmRvbSgpICogMTIsXG4gICAgICAgICAgICByYWRpdXM6IDcgKyBlbSAqIDEwLFxuICAgICAgICAgICAgYWxwaGE6IDAuMiArIGVtICogMC4zNixcbiAgICAgICAgICAgIGFnZTogMCxcbiAgICAgICAgICAgIG1heEFnZTogMS42ICsgZW0gKiAxLjEsXG4gICAgICAgICAgICBkYXJrbmVzczogZW1cbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHNtb2tlIHB1ZmZzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc21va2VQdWZmcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMuc21va2VQdWZmc1tpXTtcbiAgICAgIHAuYWdlICs9IGR0O1xuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBwLnJhZGl1cyArPSBkdCAqICg2ICsgcC5kYXJrbmVzcyAqIDcpO1xuICAgICAgaWYgKHAuYWdlID49IHAubWF4QWdlKSB7XG4gICAgICAgIHRoaXMuc21va2VQdWZmcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gQ2xpbmljIHBvc2l0aXZlLWV4dGVybmFsaXR5IHdlbGxuZXNzIHB1bHNlc1xuICAgIHRoaXMucHVsc2VUaW1lciArPSBkdDtcbiAgICBpZiAocm91bmQ/LnVubG9ja0NsaW5pYyAmJiB0aGlzLnB1bHNlVGltZXIgPj0gMS44KSB7XG4gICAgICB0aGlzLnB1bHNlVGltZXIgPSAwO1xuICAgICAgY29uc3QgaGVhbHRoRmFjdG9yID0gKHNuYXA/LmNvbW11bml0eUhlYWx0aCA/PyA1MCkgLyAxMDA7XG4gICAgICBpZiAoaGVhbHRoRmFjdG9yID4gMC41NSAmJiB0aGlzLmNsaW5pYykge1xuICAgICAgICB0aGlzLnNwYXduUHVsc2UodGhpcy5jbGluaWMueCwgdGhpcy5jbGluaWMueSwgMHgzNGQzOTksIDE0MCArIGhlYWx0aEZhY3RvciAqIDE2MCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHB1bHNlIHJpbmdzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucHVsc2VSaW5ncy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgciA9IHRoaXMucHVsc2VSaW5nc1tpXTtcbiAgICAgIHIucmFkaXVzICs9IGR0ICogMTMwO1xuICAgICAgci5hbHBoYSA9IE1hdGgubWF4KDAsIDEgLSByLnJhZGl1cyAvIHIubWF4UmFkaXVzKTtcbiAgICAgIGlmIChyLnJhZGl1cyA+PSByLm1heFJhZGl1cykge1xuICAgICAgICB0aGlzLnB1bHNlUmluZ3Muc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIENhcmdvIHNoaXBzIGVudGVyaW5nICYgZG9ja2luZyBpbiBoYXJib3JcbiAgICBjb25zdCBzcGF3bkludGVydmFsID0gcm91bmQgPyBNYXRoLm1heCgzLjIsIDYuNSAvIE1hdGgubWF4KDAuNCwgcm91bmQuc2hpcFRyYWZmaWNSYXRlKSkgOiA2LjA7XG4gICAgdGhpcy5zaGlwU3Bhd25UaW1lciAtPSBkdDtcbiAgICBpZiAodGhpcy5zaGlwU3Bhd25UaW1lciA8PSAwICYmIHRoaXMuc2hpcHMubGVuZ3RoIDwgMykge1xuICAgICAgdGhpcy5zaGlwU3Bhd25UaW1lciA9IHNwYXduSW50ZXJ2YWw7XG4gICAgICB0aGlzLnNwYXduU2hpcChXT1JMRF9XICsgMTMwKTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5zaGlwcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3Qgc2ggPSB0aGlzLnNoaXBzW2ldO1xuICAgICAgaWYgKHNoLnBoYXNlID09PSAnYXBwcm9hY2hpbmcnKSB7XG4gICAgICAgIHNoLnNwcml0ZS54IC09IHNoLnNwZWVkICogZHQ7XG4gICAgICAgIHNoLnNwcml0ZS55ID0gc2gubGFuZVkgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyICsgaSkgKiA0O1xuICAgICAgICAvLyBDaGVjayBzaG9hbCBoYXphcmQgaWYgbGlnaHRob3VzZSBpcyBkYXJrIGluIFJvdW5kIDIrXG4gICAgICAgIGlmIChzaC53aWxsQ3Jhc2ggJiYgIWxpZ2h0aG91c2VMaXQgJiYgc2guc3ByaXRlLnggPD0gMTIyMCkge1xuICAgICAgICAgIHNoLnBoYXNlID0gJ2NyYXNoZWQnO1xuICAgICAgICAgIHNoLmNyYXNoVGltZXIgPSAxLjY7XG4gICAgICAgICAgdGhpcy5zcGF3blB1bHNlKHNoLnNwcml0ZS54LCBzaC5zcHJpdGUueSwgMHhmYjcxODUsIDExMCk7XG4gICAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChzaC5zcHJpdGUueCwgc2guc3ByaXRlLnkgLSAyNiwgJ1NIT0FMIEhBWkFSRCEgKC1XZWxmYXJlKScsICcjZmI3MTg1Jyk7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uU2hpcEV2ZW50KCdjcmFzaCcpO1xuICAgICAgICB9IGVsc2UgaWYgKHNoLnNwcml0ZS54IDw9IHNoLmRvY2tYKSB7XG4gICAgICAgICAgc2gucGhhc2UgPSAnZG9ja2VkJztcbiAgICAgICAgICBzaC5kb2NrVGltZXIgPSAxLjU7XG4gICAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChzaC5zcHJpdGUueCwgc2guc3ByaXRlLnkgLSAyOCwgJ1NhZmUgRG9jayArVHJhZGUnLCAnIzM0ZDM5OScpO1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzPy5vblNoaXBFdmVudCgnZG9jaycpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHNoLnBoYXNlID09PSAnZG9ja2VkJykge1xuICAgICAgICBzaC5kb2NrVGltZXIgLT0gZHQ7XG4gICAgICAgIGlmIChzaC5kb2NrVGltZXIgPD0gMCkge1xuICAgICAgICAgIHNoLnBoYXNlID0gJ2RlcGFydGluZyc7XG4gICAgICAgICAgc2guc3ByaXRlLnNldEZsaXBYKGZhbHNlKTsgLy8gRmFjZSByaWdodCB0byBzYWlsIGJhY2sgb3V0XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoc2gucGhhc2UgPT09ICdjcmFzaGVkJykge1xuICAgICAgICBzaC5jcmFzaFRpbWVyIC09IGR0O1xuICAgICAgICBzaC5zcHJpdGUuc2V0QWxwaGEoMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMjIpKTtcbiAgICAgICAgaWYgKHNoLmNyYXNoVGltZXIgPD0gMCkge1xuICAgICAgICAgIHNoLnNwcml0ZS5zZXRBbHBoYSgxKTtcbiAgICAgICAgICBzaC5waGFzZSA9ICdkZXBhcnRpbmcnO1xuICAgICAgICAgIHNoLnNwcml0ZS5zZXRGbGlwWChmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoc2gucGhhc2UgPT09ICdkZXBhcnRpbmcnKSB7XG4gICAgICAgIHNoLnNwcml0ZS54ICs9IHNoLnNwZWVkICogMS4xNSAqIGR0O1xuICAgICAgICBzaC5zcHJpdGUueSA9IHNoLmxhbmVZICsgMjQgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyICsgaSkgKiA0O1xuICAgICAgICBpZiAoc2guc3ByaXRlLnggPiBXT1JMRF9XICsgMTgwKSB7XG4gICAgICAgICAgc2guc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgICB0aGlzLnNoaXBzLnNwbGljZShpLCAxKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDUuIFVwZGF0ZSBmbG9hdGluZyBiYWRnZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5mbG9hdGluZ0JhZGdlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZmIgPSB0aGlzLmZsb2F0aW5nQmFkZ2VzW2ldO1xuICAgICAgZmIubGlmZSArPSBkdDtcbiAgICAgIGZiLnRleHQueSArPSBmYi52eSAqIGR0O1xuICAgICAgZmIudGV4dC5zZXRBbHBoYShNYXRoLm1heCgwLCAxIC0gZmIubGlmZSAvIGZiLm1heExpZmUpKTtcbiAgICAgIGlmIChmYi5saWZlID49IGZiLm1heExpZmUpIHtcbiAgICAgICAgZmIudGV4dC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuZmxvYXRpbmdCYWRnZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDYuIFJlZHJhdyBGWCAmIHNtb2tlIGdyYXBoaWNzXG4gICAgdGhpcy5wZXJtaXRBcmNQaGFzZSArPSBkdCAqIDIuMjtcbiAgICB0aGlzLmRyYXdXb3JsZEVmZmVjdHMobGlnaHRob3VzZUxpdCk7XG5cbiAgICAvLyA3LiBVcGRhdGUgc3VidGxlIHNtb2cgaGF6ZSBvdmVyIHRvd24gYmFzZWQgb24gYWlyIHF1YWxpdHlcbiAgICBpZiAodGhpcy5zbW9nT3ZlcmxheSkge1xuICAgICAgY29uc3QgYWlyID0gc25hcD8uYWlyUXVhbGl0eSA/PyA4MDtcbiAgICAgIGNvbnN0IHNtb2dBbHBoYSA9IE1hdGgubWF4KDAsICgoOTAgLSBhaXIpIC8gOTApICogMC4yOCk7XG4gICAgICB0aGlzLnNtb2dPdmVybGF5LnNldEFscGhhKHNtb2dBbHBoYSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNoaXAoc3RhcnRYOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBsYW5lcyA9IFtcbiAgICAgIHsgeTogNDcwLCBkb2NrWDogMTA1NSB9LFxuICAgICAgeyB5OiA2MTAsIGRvY2tYOiAxMDMwIH1cbiAgICBdO1xuICAgIGNvbnN0IGxhbmUgPSBsYW5lc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBsYW5lcy5sZW5ndGgpXTtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHN0YXJ0WCwgbGFuZS55LCAnY2FyZ29fc2hpcCcpXG4gICAgICAuc2V0U2NhbGUoMC41MilcbiAgICAgIC5zZXRGbGlwWCh0cnVlKSAvLyBTcHJpdGUgZmFjZXMgcmlnaHQgbmF0aXZlbHk7IGZsaXAgbGVmdCB3aGVuIGFwcHJvYWNoaW5nIGhhcmJvciBwaWVyc1xuICAgICAgLnNldERlcHRoKDUpO1xuXG4gICAgY29uc3QgZnVuZCA9IHRoaXMuY3VycmVudFBvbGljeT8ubGlnaHRob3VzZUZ1bmRpbmcgPz8gMDtcbiAgICBjb25zdCBpc1Jpc2t5ID0gQm9vbGVhbih0aGlzLmN1cnJlbnRSb3VuZD8udW5sb2NrTGlnaHRob3VzZSAmJiBmdW5kIDwgNjUpO1xuICAgIHRoaXMuc2hpcHMucHVzaCh7XG4gICAgICBzcHJpdGUsXG4gICAgICBwaGFzZTogJ2FwcHJvYWNoaW5nJyxcbiAgICAgIGxhbmVZOiBsYW5lLnksXG4gICAgICBkb2NrWDogbGFuZS5kb2NrWCxcbiAgICAgIGRvY2tUaW1lcjogMCxcbiAgICAgIHNwZWVkOiAxMTUgKyBNYXRoLnJhbmRvbSgpICogMjgsXG4gICAgICBjcmFzaFRpbWVyOiAwLFxuICAgICAgd2lsbENyYXNoOiBpc1Jpc2t5ICYmIE1hdGgucmFuZG9tKCkgPCAwLjdcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25QdWxzZSh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgbWF4UmFkaXVzOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnB1bHNlUmluZ3MucHVzaCh7IHgsIHksIHJhZGl1czogMTYsIG1heFJhZGl1cywgY29sb3IsIGFscGhhOiAwLjkgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdUZXh0KHg6IG51bWJlciwgeTogbnVtYmVyLCBsYWJlbDogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgdGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHN0cm9rZTogJyMwNjE1MjInLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDVcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMik7XG4gICAgdGhpcy5mbG9hdGluZ0JhZGdlcy5wdXNoKHsgdGV4dCwgdnk6IC0zMiwgbGlmZTogMCwgbWF4TGlmZTogMS44IH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3V29ybGRFZmZlY3RzKGxpZ2h0aG91c2VMaXQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZnhHcmFwaGljcyB8fCAhdGhpcy5zbW9rZUdyYXBoaWNzKSByZXR1cm47XG4gICAgY29uc3QgZnggPSB0aGlzLmZ4R3JhcGhpY3M7XG4gICAgY29uc3Qgc20gPSB0aGlzLnNtb2tlR3JhcGhpY3M7XG4gICAgZnguY2xlYXIoKTtcbiAgICBzbS5jbGVhcigpO1xuXG4gICAgLy8gU2hpcCB3YWtlc1xuICAgIGZvciAoY29uc3Qgc2ggb2YgdGhpcy5zaGlwcykge1xuICAgICAgY29uc3QgZGlyID0gc2gucGhhc2UgPT09ICdhcHByb2FjaGluZycgPyAxIDogLTE7XG4gICAgICBjb25zdCB0YWlsWCA9IHNoLnNwcml0ZS54ICsgZGlyICogNjQ7XG4gICAgICBmeC5saW5lU3R5bGUoMywgMHhlMGY3ZmYsIDAuNDUpO1xuICAgICAgZnguYmVnaW5QYXRoKCk7XG4gICAgICBmeC5tb3ZlVG8odGFpbFgsIHNoLnNwcml0ZS55IC0gNik7XG4gICAgICBmeC5saW5lVG8odGFpbFggKyBkaXIgKiA0Miwgc2guc3ByaXRlLnkgLSAxNik7XG4gICAgICBmeC5tb3ZlVG8odGFpbFgsIHNoLnNwcml0ZS55ICsgNik7XG4gICAgICBmeC5saW5lVG8odGFpbFggKyBkaXIgKiA0Miwgc2guc3ByaXRlLnkgKyAxNik7XG4gICAgICBmeC5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gTGlnaHRob3VzZSBzd2VlcGluZyBiZWFtIE9SIEZyZWUtUmlkZXIgcmVkIHdhcm5pbmcgcmluZ1xuICAgIGlmICh0aGlzLmxpZ2h0aG91c2UpIHtcbiAgICAgIGNvbnN0IGx4ID0gdGhpcy5saWdodGhvdXNlLng7XG4gICAgICBjb25zdCBseSA9IHRoaXMubGlnaHRob3VzZS55O1xuICAgICAgaWYgKGxpZ2h0aG91c2VMaXQpIHtcbiAgICAgICAgY29uc3QgYmVhbUxlbiA9IDU4MDtcbiAgICAgICAgY29uc3Qgc3ByZWFkID0gMC4yNDtcbiAgICAgICAgZnguZmlsbFN0eWxlKDB4ZmVmMDhhLCAwLjIyKTtcbiAgICAgICAgZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIGZ4Lm1vdmVUbyhseCwgbHkpO1xuICAgICAgICBmeC5saW5lVG8obHggKyBNYXRoLmNvcyh0aGlzLmJlYW1BbmdsZSAtIHNwcmVhZCkgKiBiZWFtTGVuLCBseSArIE1hdGguc2luKHRoaXMuYmVhbUFuZ2xlIC0gc3ByZWFkKSAqIGJlYW1MZW4pO1xuICAgICAgICBmeC5saW5lVG8obHggKyBNYXRoLmNvcyh0aGlzLmJlYW1BbmdsZSArIHNwcmVhZCkgKiBiZWFtTGVuLCBseSArIE1hdGguc2luKHRoaXMuYmVhbUFuZ2xlICsgc3ByZWFkKSAqIGJlYW1MZW4pO1xuICAgICAgICBmeC5jbG9zZVBhdGgoKTtcbiAgICAgICAgZnguZmlsbFBhdGgoKTtcblxuICAgICAgICAvLyBXYXJtIGxhbnRlcm4gY29yZSBnbG93XG4gICAgICAgIGZ4LmZpbGxTdHlsZSgweGZkZTA0NywgMC40OCk7XG4gICAgICAgIGZ4LmZpbGxDaXJjbGUobHgsIGx5LCAyNCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuY3VycmVudFJvdW5kPy51bmxvY2tMaWdodGhvdXNlKSB7XG4gICAgICAgIC8vIFB1bHNpbmcgcmVkIGFsZXJ0IHJpbmcgZm9yIHVubGl0IGxpZ2h0aG91c2VcbiAgICAgICAgY29uc3QgcHVsc2UgPSAzNiArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDYpICogMTI7XG4gICAgICAgIGZ4LmxpbmVTdHlsZSg0LCAweGZiNzE4NSwgMC43OCk7XG4gICAgICAgIGZ4LnN0cm9rZUNpcmNsZShseCwgbHksIHB1bHNlKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDYXAtYW5kLVRyYWRlIHBlcm1pdCB0cmFkaW5nIGFyY3MgYmV0d2VlbiBmYWN0b3JpZXMhXG4gICAgaWYgKFxuICAgICAgdGhpcy5jdXJyZW50UG9saWN5Py5wb2xsdXRpb25Nb2RlID09PSAnY2FwJyAmJlxuICAgICAgdGhpcy5jdXJyZW50Um91bmQ/LnVubG9ja0NhcFRyYWRlICYmXG4gICAgICB0aGlzLmZhY3Rvcmllcy5sZW5ndGggPT09IDNcbiAgICApIHtcbiAgICAgIGNvbnN0IGZUb3AgPSB0aGlzLmZhY3Rvcmllc1swXTtcbiAgICAgIGNvbnN0IGZCb3QgPSB0aGlzLmZhY3Rvcmllc1syXTtcbiAgICAgIGNvbnN0IHQgPSAodGhpcy5wZXJtaXRBcmNQaGFzZSAlIDEpO1xuICAgICAgY29uc3QgbWlkWCA9IGZUb3AueCArIDk1O1xuICAgICAgY29uc3QgbWlkWSA9IChmVG9wLnkgKyBmQm90LnkpIC8gMjtcblxuICAgICAgZngubGluZVN0eWxlKDMsIDB4ZmJiZjI0LCAwLjU1KTtcbiAgICAgIGZ4LmJlZ2luUGF0aCgpO1xuICAgICAgZngubW92ZVRvKGZUb3AueCArIDQyLCBmVG9wLnkpO1xuICAgICAgZngubGluZVRvKG1pZFgsIG1pZFkpO1xuICAgICAgZngubGluZVRvKGZCb3QueCArIDQyLCBmQm90LnkpO1xuICAgICAgZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBBbmltYXRlZCBnb2xkZW4gcGVybWl0IHBhY2tldCB0cmF2ZWxsaW5nIGZyb20gY2xlYW5lciBmYWN0b3J5IHRvIGhlYXZpZXIgZmFjdG9yeVxuICAgICAgY29uc3QgcHggPSB0IDwgMC41ID8gUGhhc2VyLk1hdGguTGluZWFyKGZUb3AueCArIDQyLCBtaWRYLCB0ICogMikgOiBQaGFzZXIuTWF0aC5MaW5lYXIobWlkWCwgZkJvdC54ICsgNDIsICh0IC0gMC41KSAqIDIpO1xuICAgICAgY29uc3QgcHkgPSB0IDwgMC41ID8gUGhhc2VyLk1hdGguTGluZWFyKGZUb3AueSwgbWlkWSwgdCAqIDIpIDogUGhhc2VyLk1hdGguTGluZWFyKG1pZFksIGZCb3QueSwgKHQgLSAwLjUpICogMik7XG4gICAgICBmeC5maWxsU3R5bGUoMHhmZGUwNDcsIDAuOTUpO1xuICAgICAgZnguZmlsbENpcmNsZShweCwgcHksIDgpO1xuICAgIH1cblxuICAgIC8vIFB1bHNlIHJpbmdzIChjbGluaWMgd2VsbG5lc3MsIGJ1aWxkaW5nIHNlbGVjdGlvbiwgc2hvYWwgYWxlcnRzKVxuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnB1bHNlUmluZ3MpIHtcbiAgICAgIGZ4LmxpbmVTdHlsZSg0LCByLmNvbG9yLCByLmFscGhhICogMC43NSk7XG4gICAgICBmeC5zdHJva2VDaXJjbGUoci54LCByLnksIHIucmFkaXVzKTtcbiAgICB9XG5cbiAgICAvLyBGYWN0b3J5IHNtb2tlIHB1ZmZzXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMuc21va2VQdWZmcykge1xuICAgICAgY29uc3QgZmFkZSA9IE1hdGgubWF4KDAsIDEgLSBwLmFnZSAvIHAubWF4QWdlKTtcbiAgICAgIC8vIERhcmtlciBzb290IGdyYXkgd2hlbiBlbWlzc2lvbnMgYXJlIGhpZ2g7IGNyaXNwIGxpZ2h0IHN0ZWFtIHdoZW4gY2xlYW4hXG4gICAgICBjb25zdCBjb2wgPSBwLmRhcmtuZXNzID4gMC42ID8gMHgyZjM2NDAgOiBwLmRhcmtuZXNzID4gMC4zOCA/IDB4NjQ3NDhiIDogMHhjYmQ1ZTE7XG4gICAgICBzbS5maWxsU3R5bGUoY29sLCBwLmFscGhhICogZmFkZSk7XG4gICAgICBzbS5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnJhZGl1cyk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgRWNvbm9taWNzU25hcHNob3QsIEZhY3RvcnlNZXRyaWNzLCBQb2xpY3lTdGF0ZSwgUm91bmRDb25maWcgfSBmcm9tICcuLi90eXBlcyc7XG5cbmZ1bmN0aW9uIGNsYW1wKHY6IG51bWJlciwgbWluOiBudW1iZXIsIG1heDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KG1pbiwgTWF0aC5taW4obWF4LCB2KSk7XG59XG5cbmNvbnN0IEZBQ1RPUllfUFJPRklMRVMgPSBbXG4gIHsgbmFtZTogJ0hhcmJvciBDYW5uZXJ5JywgYWJhdGVtZW50Q29zdEZhY3RvcjogMC42NSB9LFxuICB7IG5hbWU6ICdCYXkgVGV4dGlsZSBNaWxsJywgYWJhdGVtZW50Q29zdEZhY3RvcjogMS4wIH0sXG4gIHsgbmFtZTogJ0lyb24gRm91bmRyeScsIGFiYXRlbWVudENvc3RGYWN0b3I6IDEuNDUgfVxuXTtcblxuLyoqXG4gKiBQdXJlLCBkZXRlcm1pbmlzdGljIHdlbGZhcmUgZWNvbm9taWNzIG1vZGVsIGZvciBIYXJib3IgTWFya2V0IEJhbGFuY2VyLlxuICogQ29tcHV0ZXMgcHJpdmF0ZSB2cy4gc29jaWFsIG9wdGltYSwgRGVhZHdlaWdodCBMb3NzIChEV0wpLCBwZXJtaXQgdHJhZGluZyxcbiAqIHRvd24gd2VsZmFyZSBzY29yZSAoMC4uMTAwKSwgYW5kIG5vcm1hbGl6ZWQgY29vcmRpbmF0ZXMgZm9yIHRoZSBnbG93aW5nIGN1cnZlIGNoYXJ0LlxuICovXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZUVjb25vbWljcyhwb2xpY3k6IFBvbGljeVN0YXRlLCByb3VuZDogUm91bmRDb25maWcpOiBFY29ub21pY3NTbmFwc2hvdCB7XG4gIGNvbnN0IG1lYyA9IHJvdW5kLmV4dGVybmFsRGFtYWdlUGVyVW5pdDsgLy8gT3B0aW1hbCBQaWdvdXZpYW4gcHJpY2UgKCQpXG4gIGNvbnN0IG1heFEgPSByb3VuZC5iYXNlbGluZURlbWFuZDtcblxuICAvLyAxLiBOZWdhdGl2ZSBFeHRlcm5hbGl0eTogRmFjdG9yeSBTbW9rZSAoUGlnb3V2aWFuIFRheCBPUiBDYXAtYW5kLVRyYWRlKVxuICAvLyBVbnJlZ3VsYXRlZCBwcml2YXRlIGVxdWlsaWJyaXVtIFFfcHJpdiA9IG1heFEgKG5vcm1hbGl6ZWQgdG8gMC44NCBvbiBjaGFydClcbiAgLy8gU29jaWFsIG9wdGltYWwgUV9zb2MgPSBtYXhRIC0gbWVjICogMS4zNSAobm9ybWFsaXplZCB+MC40OC4uMC41NilcbiAgY29uc3QgcHJpY2VTZW5zaXRpdml0eSA9IDEuMzU7XG4gIGNvbnN0IHFQcml2UmF3ID0gbWF4UTtcbiAgY29uc3QgcVNvY1JhdyA9IE1hdGgubWF4KG1heFEgKiAwLjM1LCBtYXhRIC0gbWVjICogcHJpY2VTZW5zaXRpdml0eSk7XG5cbiAgbGV0IGVmZmVjdGl2ZUNhcmJvblByaWNlID0gMDtcbiAgbGV0IHFDdXJSYXcgPSBxUHJpdlJhdztcbiAgbGV0IHBlcm1pdFByaWNlID0gMDtcblxuICBpZiAocG9saWN5LnBvbGx1dGlvbk1vZGUgPT09ICdjYXAnICYmIHJvdW5kLnVubG9ja0NhcFRyYWRlKSB7XG4gICAgLy8gQ2FwIGlzICUgb2YgdW5yZWd1bGF0ZWQgYmFzZWxpbmVcbiAgICBxQ3VyUmF3ID0gKHBvbGljeS5lbWlzc2lvbkNhcFBjdCAvIDEwMCkgKiBxUHJpdlJhdztcbiAgICBjb25zdCByZWR1Y3Rpb24gPSBNYXRoLm1heCgwLCBxUHJpdlJhdyAtIHFDdXJSYXcpO1xuICAgIHBlcm1pdFByaWNlID0gY2xhbXAocmVkdWN0aW9uIC8gcHJpY2VTZW5zaXRpdml0eSwgMCwgNTUpO1xuICAgIGVmZmVjdGl2ZUNhcmJvblByaWNlID0gcGVybWl0UHJpY2U7XG4gIH0gZWxzZSB7XG4gICAgZWZmZWN0aXZlQ2FyYm9uUHJpY2UgPSBwb2xpY3kucGlnb3V2aWFuVGF4O1xuICAgIHFDdXJSYXcgPSBNYXRoLm1heChtYXhRICogMC4xOCwgcVByaXZSYXcgLSBlZmZlY3RpdmVDYXJib25QcmljZSAqIHByaWNlU2Vuc2l0aXZpdHkpO1xuICB9XG5cbiAgLy8gUGVyLWZhY3RvcnkgZW1pc3Npb25zICYgcGVybWl0IHRyYWRpbmcgKGxvdyBhYmF0ZW1lbnQgY29zdCBmYWN0b3JpZXMgY3V0IG1vcmUgYW5kIHNlbGwgcGVybWl0cyEpXG4gIGNvbnN0IHRhcmdldFJhdGlvID0gY2xhbXAocUN1clJhdyAvIHFQcml2UmF3LCAwLjE1LCAxLjApO1xuICBjb25zdCBmYWN0b3JpZXM6IEZhY3RvcnlNZXRyaWNzW10gPSBGQUNUT1JZX1BST0ZJTEVTLm1hcCgoZnApID0+IHtcbiAgICAvLyBIaWdoZXIgYWJhdGVtZW50Q29zdEZhY3RvciAtPiBjdXRzIGxlc3MgdW5kZXIgdW5pZm9ybSBwcmljZS9jYXAtYW5kLXRyYWRlXG4gICAgY29uc3QgcmVkdWN0aW9uU2hhcmUgPSAoMSAtIHRhcmdldFJhdGlvKSAvIGZwLmFiYXRlbWVudENvc3RGYWN0b3I7XG4gICAgY29uc3QgZW1pc3Npb25zID0gY2xhbXAoMSAtIHJlZHVjdGlvblNoYXJlLCAwLjEyLCAxLjApO1xuICAgIGNvbnN0IHBlcm1pdHNUcmFkZWQgPVxuICAgICAgcG9saWN5LnBvbGx1dGlvbk1vZGUgPT09ICdjYXAnICYmIHJvdW5kLnVubG9ja0NhcFRyYWRlXG4gICAgICAgID8gKGVtaXNzaW9ucyAtIHRhcmdldFJhdGlvKSAqIDEwXG4gICAgICAgIDogMDtcbiAgICByZXR1cm4ge1xuICAgICAgbmFtZTogZnAubmFtZSxcbiAgICAgIGFiYXRlbWVudENvc3RGYWN0b3I6IGZwLmFiYXRlbWVudENvc3RGYWN0b3IsXG4gICAgICBlbWlzc2lvbnMsXG4gICAgICBwZXJtaXRzVHJhZGVkXG4gICAgfTtcbiAgfSk7XG5cbiAgLy8gRGVhZHdlaWdodCBsb3NzIGlzIHF1YWRyYXRpYyBpbiBkaXN0YW5jZSBmcm9tIHNvY2lhbCBvcHRpbXVtXG4gIGNvbnN0IHNtb2tlR2FwID0gKHFDdXJSYXcgLSBxU29jUmF3KSAvIChxUHJpdlJhdyAtIHFTb2NSYXcpOyAvLyAxID0gdW5yZWd1bGF0ZWQsIDAgPSBvcHRpbWFsLCA8MCA9IG92ZXItdGF4ZWRcbiAgY29uc3QgcG9sbHV0aW9uRHdsID0gY2xhbXAoTWF0aC5wb3coc21va2VHYXAsIDIpLCAwLCAxLjI1KTtcblxuICAvLyBBaXIgcXVhbGl0eSBpbXByb3ZlcyBhcyBlbWlzc2lvbnMgZHJvcCAoMTAwJSBhdCBvciBiZWxvdyBvcHRpbWFsKVxuICBjb25zdCBhaXJRdWFsaXR5ID0gY2xhbXAoMTAwIC0gTWF0aC5tYXgoMCwgc21va2VHYXApICogNTggLSBNYXRoLm1heCgwLCAtc21va2VHYXApICogOCwgMTgsIDEwMCk7XG5cbiAgLy8gVGF4IG9yIHBlcm1pdCBhdWN0aW9uIHJldmVudWVcbiAgY29uc3QgdGF4UmV2ZW51ZSA9IE1hdGgucm91bmQoZWZmZWN0aXZlQ2FyYm9uUHJpY2UgKiAocUN1clJhdyAvIDI4KSk7XG5cbiAgLy8gMi4gUHVibGljIEdvb2Q6IEhhcmJvciBMaWdodGhvdXNlIChGcmVlLVJpZGVyIFByb2JsZW0pXG4gIGxldCBoYXJib3JTYWZldHkgPSAxMDA7XG4gIGxldCBsaWdodGhvdXNlRHdsID0gMDtcbiAgbGV0IGxpZ2h0aG91c2VDb3N0ID0gMDtcbiAgbGV0IGxpZ2h0aG91c2VDdXIgPSAxO1xuICBjb25zdCBsaWdodGhvdXNlT3B0ID0gMTtcblxuICBpZiAocm91bmQudW5sb2NrTGlnaHRob3VzZSkge1xuICAgIGNvbnN0IGZ1bmRSYXRpbyA9IHBvbGljeS5saWdodGhvdXNlRnVuZGluZyAvIDEwMDsgLy8gMS4wID0gb3B0aW1hbFxuICAgIGxpZ2h0aG91c2VDdXIgPSBjbGFtcChmdW5kUmF0aW8sIDAsIDEuMik7XG4gICAgY29uc3Qgc2hvcnRGYWxsID0gTWF0aC5tYXgoMCwgMSAtIGZ1bmRSYXRpbyk7XG4gICAgY29uc3Qgb3ZlckZ1bmQgPSBNYXRoLm1heCgwLCBmdW5kUmF0aW8gLSAxKTtcbiAgICBsaWdodGhvdXNlRHdsID0gY2xhbXAoTWF0aC5wb3coc2hvcnRGYWxsLCAxLjY1KSArIE1hdGgucG93KG92ZXJGdW5kLCAyKSAqIDAuOCwgMCwgMS4xKTtcbiAgICBoYXJib3JTYWZldHkgPSBjbGFtcCgxMDAgLSBzaG9ydEZhbGwgKiA3OCwgMTgsIDEwMCk7XG4gICAgbGlnaHRob3VzZUNvc3QgPSBNYXRoLnJvdW5kKChwb2xpY3kubGlnaHRob3VzZUZ1bmRpbmcgLyAxMDApICogcm91bmQubGlnaHRob3VzZU9wdGltYWxDb3N0ICogMC42Mik7XG4gIH1cblxuICAvLyAzLiBQb3NpdGl2ZSBFeHRlcm5hbGl0eTogQ29tbXVuaXR5IEhlYWx0aCBDbGluaWMgJiBFZHVjYXRpb25cbiAgbGV0IGNvbW11bml0eUhlYWx0aCA9IDEwMDtcbiAgbGV0IGNsaW5pY0R3bCA9IDA7XG4gIGxldCBjbGluaWNDb3N0ID0gMDtcbiAgbGV0IGNsaW5pY1FQcml2ID0gMC4zNjtcbiAgbGV0IGNsaW5pY1FTb2MgPSAwLjc4O1xuICBsZXQgY2xpbmljUUN1ciA9IDAuNzg7XG5cbiAgaWYgKHJvdW5kLnVubG9ja0NsaW5pYykge1xuICAgIGNvbnN0IG9wdFJlYmF0ZSA9IHJvdW5kLmNsaW5pY0V4dGVybmFsQmVuZWZpdDtcbiAgICBjb25zdCByZWJhdGVSYXRpbyA9IG9wdFJlYmF0ZSA+IDAgPyBwb2xpY3kuY2xpbmljUmViYXRlIC8gb3B0UmViYXRlIDogMTtcbiAgICBjbGluaWNRQ3VyID0gY2xhbXAoY2xpbmljUVByaXYgKyAoY2xpbmljUVNvYyAtIGNsaW5pY1FQcml2KSAqIHJlYmF0ZVJhdGlvLCAwLjMyLCAwLjk2KTtcbiAgICBjb25zdCBjbGluaWNHYXAgPSAoY2xpbmljUVNvYyAtIGNsaW5pY1FDdXIpIC8gKGNsaW5pY1FTb2MgLSBjbGluaWNRUHJpdik7IC8vIDEgPSBubyBzdWJzaWR5LCAwID0gb3B0aW1hbFxuICAgIGNsaW5pY0R3bCA9IGNsYW1wKE1hdGgucG93KGNsaW5pY0dhcCwgMiksIDAsIDEuMTUpO1xuICAgIGNvbW11bml0eUhlYWx0aCA9IGNsYW1wKDEwMCAtIE1hdGgubWF4KDAsIGNsaW5pY0dhcCkgKiA1NCAtIE1hdGgubWF4KDAsIC1jbGluaWNHYXApICogMTAsIDI4LCAxMDApO1xuICAgIGNsaW5pY0Nvc3QgPSBNYXRoLnJvdW5kKHBvbGljeS5jbGluaWNSZWJhdGUgKiBjbGluaWNRQ3VyICogMi4yKTtcbiAgfVxuXG4gIC8vIDQuIENvbWJpbmUgaW50byBvdmVyYWxsIFRvd24gV2VsZmFyZSBTY29yZSAoMC4uMTAwKVxuICAvLyBXZWlnaHQgYWN0aXZlIHN5c3RlbXMgZXZlbmx5IHNvIGV2ZXJ5IHVubG9ja2VkIG1hcmtldCBmYWlsdXJlIG1hdHRlcnNcbiAgbGV0IHRvdGFsRHdsID0gcG9sbHV0aW9uRHdsO1xuICBsZXQgYWN0aXZlU3lzdGVtcyA9IDE7XG4gIGlmIChyb3VuZC51bmxvY2tMaWdodGhvdXNlKSB7XG4gICAgdG90YWxEd2wgKz0gbGlnaHRob3VzZUR3bDtcbiAgICBhY3RpdmVTeXN0ZW1zICs9IDE7XG4gIH1cbiAgaWYgKHJvdW5kLnVubG9ja0NsaW5pYykge1xuICAgIHRvdGFsRHdsICs9IGNsaW5pY0R3bDtcbiAgICBhY3RpdmVTeXN0ZW1zICs9IDE7XG4gIH1cblxuICBjb25zdCBhdmdEd2wgPSB0b3RhbER3bCAvIGFjdGl2ZVN5c3RlbXM7XG4gIC8vIENhcC1hbmQtdHJhZGUgZWZmaWNpZW5jeSBib251cyAoKzMlIHdlbGZhcmUgd2hlbiBjYXAtYW5kLXRyYWRlIGlzIGFjdGl2ZSBhbmQgbmVhciBvcHRpbWFsKVxuICBjb25zdCBjYXBCb251cyA9XG4gICAgcG9saWN5LnBvbGx1dGlvbk1vZGUgPT09ICdjYXAnICYmIHJvdW5kLnVubG9ja0NhcFRyYWRlICYmIE1hdGguYWJzKHNtb2tlR2FwKSA8IDAuMjUgPyAzIDogMDtcblxuICBjb25zdCB3ZWxmYXJlU2NvcmUgPSBjbGFtcChNYXRoLnJvdW5kKDEwMCAtIGF2Z0R3bCAqIDUyICsgY2FwQm9udXMpLCAxNSwgMTAwKTtcblxuICAvLyBCYWxhbmNlIHNjYWxlIGZ1bGNydW0gdGlsdDogKyA9IG92ZXJwcm9kdWN0aW9uL3Ntb2tlLCAtID0gdW5kZXItcHJvdmlzaW9uL292ZXItdGF4XG4gIGxldCB0aWx0U3VtID0gY2xhbXAoc21va2VHYXAsIC0xLCAxKTtcbiAgaWYgKHJvdW5kLnVubG9ja0xpZ2h0aG91c2UpIHtcbiAgICB0aWx0U3VtIC09IGNsYW1wKDEgLSBwb2xpY3kubGlnaHRob3VzZUZ1bmRpbmcgLyAxMDAsIC0wLjUsIDEpICogMC44NTtcbiAgfVxuICBpZiAocm91bmQudW5sb2NrQ2xpbmljKSB7XG4gICAgY29uc3QgY0dhcCA9IChjbGluaWNRU29jIC0gY2xpbmljUUN1cikgLyAoY2xpbmljUVNvYyAtIGNsaW5pY1FQcml2KTtcbiAgICB0aWx0U3VtIC09IGNsYW1wKGNHYXAsIC0wLjUsIDEpICogMC43NTtcbiAgfVxuICBjb25zdCBiYWxhbmNlVGlsdCA9IGNsYW1wKHRpbHRTdW0gLyBhY3RpdmVTeXN0ZW1zLCAtMSwgMSk7XG4gIGNvbnN0IGlzQmFsYW5jZWQgPSB3ZWxmYXJlU2NvcmUgPj0gcm91bmQudGFyZ2V0V2VsZmFyZTtcblxuICBjb25zdCBidWRnZXROZXQgPSB0YXhSZXZlbnVlIC0gbGlnaHRob3VzZUNvc3QgLSBjbGluaWNDb3N0O1xuXG4gIC8vIE5vcm1hbGl6ZWQgMC4uMSBwb3NpdGlvbnMgZm9yIHRoZSBTbW9rZSBjdXJ2ZSBjaGFydFxuICBjb25zdCBzbW9rZVFQcml2ID0gMC44MjtcbiAgY29uc3Qgc21va2VRU29jID0gMC41MDtcbiAgY29uc3Qgc21va2VRQ3VyID0gY2xhbXAoc21va2VRU29jICsgc21va2VHYXAgKiAoc21va2VRUHJpdiAtIHNtb2tlUVNvYyksIDAuMjIsIDAuODgpO1xuXG4gIHJldHVybiB7XG4gICAgd2VsZmFyZVNjb3JlLFxuICAgIGFpclF1YWxpdHk6IE1hdGgucm91bmQoYWlyUXVhbGl0eSksXG4gICAgaGFyYm9yU2FmZXR5OiBNYXRoLnJvdW5kKGhhcmJvclNhZmV0eSksXG4gICAgY29tbXVuaXR5SGVhbHRoOiBNYXRoLnJvdW5kKGNvbW11bml0eUhlYWx0aCksXG4gICAgcG9sbHV0aW9uRHdsLFxuICAgIGxpZ2h0aG91c2VEd2wsXG4gICAgY2xpbmljRHdsLFxuICAgIGJhbGFuY2VUaWx0LFxuICAgIGlzQmFsYW5jZWQsXG4gICAgdGF4UmV2ZW51ZSxcbiAgICBsaWdodGhvdXNlQ29zdCxcbiAgICBjbGluaWNDb3N0LFxuICAgIGJ1ZGdldE5ldCxcbiAgICBwZXJtaXRQcmljZTogTWF0aC5yb3VuZChwZXJtaXRQcmljZSksXG4gICAgZWZmZWN0aXZlQ2FyYm9uUHJpY2U6IE1hdGgucm91bmQoZWZmZWN0aXZlQ2FyYm9uUHJpY2UpLFxuICAgIGZhY3RvcmllcyxcbiAgICBzbW9rZVFQcml2LFxuICAgIHNtb2tlUUN1cixcbiAgICBzbW9rZVFTb2MsXG4gICAgY2xpbmljUVByaXYsXG4gICAgY2xpbmljUUN1cixcbiAgICBjbGluaWNRU29jLFxuICAgIGxpZ2h0aG91c2VDdXIsXG4gICAgbGlnaHRob3VzZU9wdFxuICB9O1xufVxuIiwgImltcG9ydCB7IEN1cnZlVGFiLCBFY29ub21pY3NTbmFwc2hvdCwgUm91bmRDb25maWcgfSBmcm9tICcuLi90eXBlcyc7XG5cbi8qKlxuICogUmVuZGVycyBnbG93aW5nIFByaXZhdGUgdnMuIFNvY2lhbCBDb3N0L0JlbmVmaXQgY3VydmVzLCBzaGFkZWQgRGVhZHdlaWdodCBMb3NzIChEV0wpLFxuICogYW5kIGFuIGFuaW1hdGVkIEJhbGFuY2UgU2NhbGUgRnVsY3J1bSBvbnRvIHRoZSBIVUQgZXF1aWxpYnJpdW0gY2FudmFzLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVuZGVyQ3VydmVDaGFydChcbiAgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCxcbiAgdGFiOiBDdXJ2ZVRhYixcbiAgc25hcDogRWNvbm9taWNzU25hcHNob3QsXG4gIHJvdW5kOiBSb3VuZENvbmZpZyxcbiAgdGltZVNlYzogbnVtYmVyXG4pOiB2b2lkIHtcbiAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gIGlmICghY3R4KSByZXR1cm47XG5cbiAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gIGNvbnN0IGNzc1cgPSBjYW52YXMuY2xpZW50V2lkdGggfHwgMzQwO1xuICBjb25zdCBjc3NIID0gY2FudmFzLmNsaWVudEhlaWdodCB8fCAxODQ7XG4gIGNvbnN0IHRhcmdldFcgPSBNYXRoLnJvdW5kKGNzc1cgKiBkcHIpO1xuICBjb25zdCB0YXJnZXRIID0gTWF0aC5yb3VuZChjc3NIICogZHByKTtcbiAgaWYgKGNhbnZhcy53aWR0aCAhPT0gdGFyZ2V0VyB8fCBjYW52YXMuaGVpZ2h0ICE9PSB0YXJnZXRIKSB7XG4gICAgY2FudmFzLndpZHRoID0gdGFyZ2V0VztcbiAgICBjYW52YXMuaGVpZ2h0ID0gdGFyZ2V0SDtcbiAgfVxuXG4gIGN0eC5zYXZlKCk7XG4gIGN0eC5zY2FsZShkcHIsIGRwcik7XG4gIGN0eC5jbGVhclJlY3QoMCwgMCwgY3NzVywgY3NzSCk7XG5cbiAgLy8gU3VidGxlIGluZm9ncmFwaGljIGdyaWRcbiAgY29uc3QgcGFkTCA9IDMyO1xuICBjb25zdCBwYWRSID0gMTY7XG4gIGNvbnN0IHBhZFQgPSAyMjtcbiAgY29uc3QgcGFkQiA9IDM0O1xuICBjb25zdCBjaGFydFcgPSBNYXRoLm1heCgxMjAsIGNzc1cgLSBwYWRMIC0gcGFkUiAtIDg2KTsgLy8gTGVhdmUgcmlnaHQgc2lkZSBmb3IgQmFsYW5jZSBTY2FsZSBGdWxjcnVtXG4gIGNvbnN0IGNoYXJ0SCA9IE1hdGgubWF4KDgwLCBjc3NIIC0gcGFkVCAtIHBhZEIpO1xuXG4gIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDcyLCAyMDIsIDIyOCwgMC4xKSc7XG4gIGN0eC5saW5lV2lkdGggPSAxO1xuICBmb3IgKGxldCBpID0gMDsgaSA8PSA0OyBpKyspIHtcbiAgICBjb25zdCBneCA9IHBhZEwgKyAoY2hhcnRXICogaSkgLyA0O1xuICAgIGNvbnN0IGd5ID0gcGFkVCArIChjaGFydEggKiBpKSAvIDQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oZ3gsIHBhZFQpO1xuICAgIGN0eC5saW5lVG8oZ3gsIHBhZFQgKyBjaGFydEgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHBhZEwsIGd5KTtcbiAgICBjdHgubGluZVRvKHBhZEwgKyBjaGFydFcsIGd5KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cblxuICAvLyBBeGVzXG4gIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE4MCwgMjI0LCAyNDAsIDAuNTUpJztcbiAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKHBhZEwsIHBhZFQpO1xuICBjdHgubGluZVRvKHBhZEwsIHBhZFQgKyBjaGFydEgpO1xuICBjdHgubGluZVRvKHBhZEwgKyBjaGFydFcsIHBhZFQgKyBjaGFydEgpO1xuICBjdHguc3Ryb2tlKCk7XG5cbiAgY29uc3QgdG9YID0gKHE6IG51bWJlcikgPT4gcGFkTCArIHEgKiBjaGFydFc7XG4gIGNvbnN0IHRvWSA9IChwOiBudW1iZXIpID0+IHBhZFQgKyAoMSAtIHApICogY2hhcnRIO1xuXG4gIGN0eC5mb250ID0gJzcwMCAxMHB4IENoYWtyYVBldGNoLCBzYW5zLXNlcmlmJztcbiAgY3R4LmZpbGxTdHlsZSA9ICcjOWVjM2Q4JztcbiAgY3R4LmZpbGxUZXh0KCdQcmljZSAvIENvc3QgKCQpJywgcGFkTCAtIDIsIHBhZFQgLSA3KTtcbiAgY3R4LmZpbGxUZXh0KCdRdWFudGl0eSAoUSknLCBwYWRMICsgY2hhcnRXIC0gNTYsIHBhZFQgKyBjaGFydEggKyAyMik7XG5cbiAgaWYgKHRhYiA9PT0gJ3Ntb2tlJykge1xuICAgIGRyYXdTbW9rZUN1cnZlcyhjdHgsIHRvWCwgdG9ZLCBzbmFwLCB0aW1lU2VjKTtcbiAgfSBlbHNlIGlmICh0YWIgPT09ICdsaWdodGhvdXNlJykge1xuICAgIGRyYXdMaWdodGhvdXNlQ3VydmVzKGN0eCwgdG9YLCB0b1ksIHNuYXAsIHJvdW5kLCB0aW1lU2VjKTtcbiAgfSBlbHNlIHtcbiAgICBkcmF3Q2xpbmljQ3VydmVzKGN0eCwgdG9YLCB0b1ksIHNuYXAsIHJvdW5kLCB0aW1lU2VjKTtcbiAgfVxuXG4gIC8vIFJpZ2h0LXNpZGUgQmFsYW5jZSBTY2FsZSBGdWxjcnVtXG4gIGNvbnN0IHNjYWxlQ3ggPSBwYWRMICsgY2hhcnRXICsgNDY7XG4gIGNvbnN0IHNjYWxlQ3kgPSBwYWRUICsgY2hhcnRIICogMC41NjtcbiAgZHJhd0JhbGFuY2VGdWxjcnVtKGN0eCwgc2NhbGVDeCwgc2NhbGVDeSwgc25hcC5iYWxhbmNlVGlsdCwgc25hcC5pc0JhbGFuY2VkLCB0aW1lU2VjKTtcblxuICBjdHgucmVzdG9yZSgpO1xufVxuXG5mdW5jdGlvbiBkcmF3R2xvd2luZ0xpbmUoXG4gIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICB4MTogbnVtYmVyLFxuICB5MTogbnVtYmVyLFxuICB4MjogbnVtYmVyLFxuICB5MjogbnVtYmVyLFxuICBjb2xvcjogc3RyaW5nLFxuICBnbG93Q29sb3I6IHN0cmluZyxcbiAgZGFzaGVkID0gZmFsc2UsXG4gIHdpZHRoID0gMi40XG4pOiB2b2lkIHtcbiAgY3R4LnNhdmUoKTtcbiAgY3R4LnN0cm9rZVN0eWxlID0gY29sb3I7XG4gIGN0eC5saW5lV2lkdGggPSB3aWR0aDtcbiAgY3R4LnNoYWRvd0NvbG9yID0gZ2xvd0NvbG9yO1xuICBjdHguc2hhZG93Qmx1ciA9IDEwO1xuICBpZiAoZGFzaGVkKSBjdHguc2V0TGluZURhc2goWzUsIDRdKTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKHgxLCB5MSk7XG4gIGN0eC5saW5lVG8oeDIsIHkyKTtcbiAgY3R4LnN0cm9rZSgpO1xuICBjdHgucmVzdG9yZSgpO1xufVxuXG5mdW5jdGlvbiBkcmF3U21va2VDdXJ2ZXMoXG4gIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICB0b1g6IChxOiBudW1iZXIpID0+IG51bWJlcixcbiAgdG9ZOiAocDogbnVtYmVyKSA9PiBudW1iZXIsXG4gIHNuYXA6IEVjb25vbWljc1NuYXBzaG90LFxuICB0aW1lU2VjOiBudW1iZXJcbik6IHZvaWQge1xuICAvLyBEZW1hbmQgY3VydmU6IFAgPSAwLjk2IC0gMC43MiAqIFFcbiAgY29uc3QgZGVtID0gKHE6IG51bWJlcikgPT4gMC45NiAtIDAuNzIgKiBxO1xuICAvLyBNYXJnaW5hbCBTb2NpYWwgQ29zdCAoTVNDKTogUCA9IDAuMjQgKyAwLjcyICogUSAoaW50ZXJzZWN0cyBkZW1hbmQgYXQgUT0wLjUwLCBQPTAuNjApXG4gIGNvbnN0IG1zYyA9IChxOiBudW1iZXIpID0+IDAuMjQgKyAwLjcyICogcTtcbiAgLy8gQ3VycmVudCBQcml2YXRlICsgVGF4IGN1cnZlOiBzaGlmdHMgc28gaXQgaW50ZXJzZWN0cyBkZW1hbmQgYXQgc25hcC5zbW9rZVFDdXJcbiAgY29uc3QgY3VyU2hpZnQgPSBkZW0oc25hcC5zbW9rZVFDdXIpIC0gKDAuMDQgKyAwLjcyICogc25hcC5zbW9rZVFDdXIpO1xuICBjb25zdCBtcGNDdXIgPSAocTogbnVtYmVyKSA9PiBNYXRoLm1heCgwLjAyLCBNYXRoLm1pbigwLjk4LCAwLjA0ICsgY3VyU2hpZnQgKyAwLjcyICogcSkpO1xuXG4gIGNvbnN0IHFTb2MgPSBzbmFwLnNtb2tlUVNvYztcbiAgY29uc3QgcUN1ciA9IHNuYXAuc21va2VRQ3VyO1xuXG4gIC8vIFNoYWRlZCBEZWFkd2VpZ2h0IExvc3MgKERXTCkgdHJpYW5nbGUgYmV0d2VlbiBxU29jIGFuZCBxQ3VyXG4gIGlmIChNYXRoLmFicyhxQ3VyIC0gcVNvYykgPiAwLjAyNSkge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI1MSwgMTEzLCAxMzMsIDAuMjYpJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh0b1gocVNvYyksIHRvWShkZW0ocVNvYykpKTtcbiAgICBjdHgubGluZVRvKHRvWChxQ3VyKSwgdG9ZKGRlbShxQ3VyKSkpO1xuICAgIGN0eC5saW5lVG8odG9YKHFDdXIpLCB0b1kobXNjKHFDdXIpKSk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIC8vIERlbWFuZCAoTUIpXG4gIGRyYXdHbG93aW5nTGluZShjdHgsIHRvWCgwLjA4KSwgdG9ZKGRlbSgwLjA4KSksIHRvWCgwLjkyKSwgdG9ZKGRlbSgwLjkyKSksICcjY2JkNWUxJywgJ3JnYmEoMjAzLDIxMywyMjUsMC40KScsIGZhbHNlLCAxLjgpO1xuICAvLyBTb2NpYWwgQ29zdCAoTVNDKSAtIEdsb3dpbmcgQ3lhbi9FbWVyYWxkXG4gIGNvbnN0IGFsaWduZWQgPSBNYXRoLmFicyhxQ3VyIC0gcVNvYykgPCAwLjA1NTtcbiAgY29uc3Qgc29jaWFsQ29sID0gYWxpZ25lZCA/ICcjMzRkMzk5JyA6ICcjMjJkM2VlJztcbiAgZHJhd0dsb3dpbmdMaW5lKGN0eCwgdG9YKDAuMDgpLCB0b1kobXNjKDAuMDgpKSwgdG9YKDAuOTApLCB0b1kobXNjKDAuOTApKSwgc29jaWFsQ29sLCBzb2NpYWxDb2wsIGZhbHNlLCAyLjgpO1xuICAvLyBQcml2YXRlIENvc3QgKyBQb2xpY3kgKE1QQytUYXgpIC0gR2xvd2luZyBDb3JhbC9BbWJlclxuICBkcmF3R2xvd2luZ0xpbmUoXG4gICAgY3R4LFxuICAgIHRvWCgwLjA4KSxcbiAgICB0b1kobXBjQ3VyKDAuMDgpKSxcbiAgICB0b1goMC45MiksXG4gICAgdG9ZKG1wY0N1cigwLjkyKSksXG4gICAgYWxpZ25lZCA/ICcjMzRkMzk5JyA6ICcjZmI3MTg1JyxcbiAgICBhbGlnbmVkID8gJyMzNGQzOTknIDogJyNmYjcxODUnLFxuICAgIHRydWUsXG4gICAgMi40XG4gICk7XG5cbiAgLy8gRXF1aWxpYnJpdW0gZG90c1xuICBjb25zdCBwdWxzZSA9IDEgKyAwLjE2ICogTWF0aC5zaW4odGltZVNlYyAqIDUpO1xuICBkcmF3RG90KGN0eCwgdG9YKHFTb2MpLCB0b1koZGVtKHFTb2MpKSwgNC41ICogcHVsc2UsIHNvY2lhbENvbCwgJ1NvY2lhbCBPcHQnKTtcbiAgZHJhd0RvdChjdHgsIHRvWChxQ3VyKSwgdG9ZKGRlbShxQ3VyKSksIDQuNSwgYWxpZ25lZCA/ICcjMzRkMzk5JyA6ICcjZmJiZjI0JywgYWxpZ25lZCA/ICcnIDogJ05vdycpO1xuXG4gIC8vIExlZ2VuZFxuICBjdHguZm9udCA9ICc3MDAgOXB4IENoYWtyYVBldGNoLCBzYW5zLXNlcmlmJztcbiAgY3R4LmZpbGxTdHlsZSA9IHNvY2lhbENvbDtcbiAgY3R4LmZpbGxUZXh0KCdNU0MgKFNvY2lhbCknLCB0b1goMC4wNCksIHRvWSgwLjkzKSk7XG4gIGN0eC5maWxsU3R5bGUgPSAnI2ZiNzE4NSc7XG4gIGN0eC5maWxsVGV4dCgnTVBDK0ZlZScsIHRvWCgwLjU1KSwgdG9ZKDAuMDYpKTtcbn1cblxuZnVuY3Rpb24gZHJhd0xpZ2h0aG91c2VDdXJ2ZXMoXG4gIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICB0b1g6IChxOiBudW1iZXIpID0+IG51bWJlcixcbiAgdG9ZOiAocDogbnVtYmVyKSA9PiBudW1iZXIsXG4gIHNuYXA6IEVjb25vbWljc1NuYXBzaG90LFxuICByb3VuZDogUm91bmRDb25maWcsXG4gIHRpbWVTZWM6IG51bWJlclxuKTogdm9pZCB7XG4gIGlmICghcm91bmQudW5sb2NrTGlnaHRob3VzZSkge1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzk0YjhjZic7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDEycHggQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC5maWxsVGV4dCgnVW5sb2NrcyBpbiBSb3VuZCAyJywgdG9YKDAuMTgpLCB0b1koMC41NCkpO1xuICAgIGN0eC5mb250ID0gJzQwMCAxMXB4IFZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJztcbiAgICBjdHguZmlsbFRleHQoJ1B1YmxpYyBHb29kcyAmIEZyZWUtUmlkZXJzJywgdG9YKDAuMTQpLCB0b1koMC4zOCkpO1xuICAgIHJldHVybjtcbiAgfVxuXG4gIC8vIE1hcmdpbmFsIENvc3Qgb2YgTGlnaHRob3VzZSBiZWFtIChmbGF0IE1DID0gMC40OClcbiAgZHJhd0dsb3dpbmdMaW5lKGN0eCwgdG9YKDAuMDYpLCB0b1koMC40OCksIHRvWCgwLjkyKSwgdG9ZKDAuNDgpLCAnI2NiZDVlMScsICdyZ2JhKDIwMywyMTMsMjI1LDAuMyknLCBmYWxzZSwgMS44KTtcbiAgLy8gU3VtbWVkIFNvY2lhbCBNYXJnaW5hbCBCZW5lZml0IChTTUIpIGFjcm9zcyBhbGwgc2hpcHNcbiAgY29uc3Qgc21iID0gKHE6IG51bWJlcikgPT4gMC45NCAtIDAuNjIgKiBxOyAvLyBpbnRlcnNlY3RzIE1DPTAuNDggYXQgUT0wLjc0XG4gIGNvbnN0IHFPcHQgPSAwLjc0O1xuICBjb25zdCBxQ3VyID0gTWF0aC5tYXgoMC4wOCwgTWF0aC5taW4oMC45MCwgc25hcC5saWdodGhvdXNlQ3VyICogcU9wdCkpO1xuXG4gIC8vIFByaXZhdGUgVm9sdW50YXJ5IEJlbmVmaXQgKEZyZWUtcmlkZXI6IG5lYXIgemVybyEpXG4gIGRyYXdHbG93aW5nTGluZShjdHgsIHRvWCgwLjA2KSwgdG9ZKDAuMzQpLCB0b1goMC41MCksIHRvWSgwLjA4KSwgJyNmYjcxODUnLCAnI2ZiNzE4NScsIHRydWUsIDIuMSk7XG5cbiAgY29uc3QgYWxpZ25lZCA9IE1hdGguYWJzKHNuYXAubGlnaHRob3VzZUN1ciAtIDEpIDwgMC4xNjtcbiAgY29uc3Qgc29jaWFsQ29sID0gYWxpZ25lZCA/ICcjMzRkMzk5JyA6ICcjMjJkM2VlJztcbiAgZHJhd0dsb3dpbmdMaW5lKGN0eCwgdG9YKDAuMDYpLCB0b1koc21iKDAuMDYpKSwgdG9YKDAuOTIpLCB0b1koc21iKDAuOTIpKSwgc29jaWFsQ29sLCBzb2NpYWxDb2wsIGZhbHNlLCAyLjgpO1xuXG4gIC8vIFNoYWRlZCBEV0wgZm9yIHVuZGVyLXByb3Zpc2lvblxuICBpZiAoTWF0aC5hYnMocUN1ciAtIHFPcHQpID4gMC4wNCkge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI1MSwgMTkxLCAzNiwgMC4yNSknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHRvWChxT3B0KSwgdG9ZKDAuNDgpKTtcbiAgICBjdHgubGluZVRvKHRvWChxQ3VyKSwgdG9ZKDAuNDgpKTtcbiAgICBjdHgubGluZVRvKHRvWChxQ3VyKSwgdG9ZKHNtYihxQ3VyKSkpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICAvLyBDdXJyZW50IGZ1bmRpbmcgdmVydGljYWwgYmFyXG4gIGRyYXdHbG93aW5nTGluZShjdHgsIHRvWChxQ3VyKSwgdG9ZKDAuMDQpLCB0b1gocUN1ciksIHRvWSgwLjg2KSwgYWxpZ25lZCA/ICcjMzRkMzk5JyA6ICcjZmJiZjI0JywgJyNmYmJmMjQnLCB0cnVlLCAyKTtcblxuICBjb25zdCBwdWxzZSA9IDEgKyAwLjE1ICogTWF0aC5zaW4odGltZVNlYyAqIDUpO1xuICBkcmF3RG90KGN0eCwgdG9YKHFPcHQpLCB0b1koMC40OCksIDQuNSAqIHB1bHNlLCBzb2NpYWxDb2wsICdPcHRpbWFsJyk7XG4gIGRyYXdEb3QoY3R4LCB0b1gocUN1ciksIHRvWSgwLjQ4KSwgNC41LCBhbGlnbmVkID8gJyMzNGQzOTknIDogJyNmYmJmMjQnLCAnJyk7XG5cbiAgY3R4LmZvbnQgPSAnNzAwIDlweCBDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZic7XG4gIGN0eC5maWxsU3R5bGUgPSBzb2NpYWxDb2w7XG4gIGN0eC5maWxsVGV4dCgnU29jaWFsIEJlbmVmaXQgKEFsbCBTaGlwcyknLCB0b1goMC4wNiksIHRvWSgwLjkyKSk7XG4gIGN0eC5maWxsU3R5bGUgPSAnI2ZiNzE4NSc7XG4gIGN0eC5maWxsVGV4dCgnU29sbyBDYXB0YWluIChGcmVlLVJpZGUpJywgdG9YKDAuMDYpLCB0b1koMC4wOCkpO1xufVxuXG5mdW5jdGlvbiBkcmF3Q2xpbmljQ3VydmVzKFxuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgdG9YOiAocTogbnVtYmVyKSA9PiBudW1iZXIsXG4gIHRvWTogKHA6IG51bWJlcikgPT4gbnVtYmVyLFxuICBzbmFwOiBFY29ub21pY3NTbmFwc2hvdCxcbiAgcm91bmQ6IFJvdW5kQ29uZmlnLFxuICB0aW1lU2VjOiBudW1iZXJcbik6IHZvaWQge1xuICBpZiAoIXJvdW5kLnVubG9ja0NsaW5pYykge1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzk0YjhjZic7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDEycHggQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC5maWxsVGV4dCgnVW5sb2NrcyBpbiBSb3VuZCAzJywgdG9YKDAuMTgpLCB0b1koMC41NCkpO1xuICAgIGN0eC5mb250ID0gJzQwMCAxMXB4IFZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJztcbiAgICBjdHguZmlsbFRleHQoJ1Bvc2l0aXZlIEV4dGVybmFsaXRpZXMgJiBSZWJhdGVzJywgdG9YKDAuMTApLCB0b1koMC4zOCkpO1xuICAgIHJldHVybjtcbiAgfVxuXG4gIC8vIFN1cHBseSAoTUMpOiBQID0gMC4xMiArIDAuNjggKiBRXG4gIGNvbnN0IG1jID0gKHE6IG51bWJlcikgPT4gMC4xMiArIDAuNjggKiBxO1xuICAvLyBNYXJnaW5hbCBTb2NpYWwgQmVuZWZpdCAoTVNCKTogaW50ZXJzZWN0cyBNQyBhdCBRID0gc25hcC5jbGluaWNRU29jICgwLjc4KVxuICBjb25zdCBtc2JBdE9wdCA9IG1jKHNuYXAuY2xpbmljUVNvYyk7XG4gIGNvbnN0IG1zYiA9IChxOiBudW1iZXIpID0+IG1zYkF0T3B0ICsgMC42OCAqIChzbmFwLmNsaW5pY1FTb2MgLSBxKTtcbiAgLy8gUHJpdmF0ZSBCZW5lZml0ICsgUmViYXRlOiBpbnRlcnNlY3RzIE1DIGF0IHNuYXAuY2xpbmljUUN1clxuICBjb25zdCBtcGJBdEN1ciA9IG1jKHNuYXAuY2xpbmljUUN1cik7XG4gIGNvbnN0IG1wYkN1ciA9IChxOiBudW1iZXIpID0+IE1hdGgubWF4KDAuMDQsIE1hdGgubWluKDAuOTgsIG1wYkF0Q3VyICsgMC42OCAqIChzbmFwLmNsaW5pY1FDdXIgLSBxKSkpO1xuXG4gIGNvbnN0IHFTb2MgPSBzbmFwLmNsaW5pY1FTb2M7XG4gIGNvbnN0IHFDdXIgPSBzbmFwLmNsaW5pY1FDdXI7XG4gIGNvbnN0IGFsaWduZWQgPSBNYXRoLmFicyhxQ3VyIC0gcVNvYykgPCAwLjA2O1xuICBjb25zdCBzb2NpYWxDb2wgPSBhbGlnbmVkID8gJyMzNGQzOTknIDogJyMyMmQzZWUnO1xuXG4gIC8vIERXTCB0cmlhbmdsZVxuICBpZiAoTWF0aC5hYnMocUN1ciAtIHFTb2MpID4gMC4wMykge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDUyLCAyMTEsIDE1MywgMC4yNCknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHRvWChxU29jKSwgdG9ZKG1jKHFTb2MpKSk7XG4gICAgY3R4LmxpbmVUbyh0b1gocUN1ciksIHRvWShtYyhxQ3VyKSkpO1xuICAgIGN0eC5saW5lVG8odG9YKHFDdXIpLCB0b1kobXNiKHFDdXIpKSk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIGRyYXdHbG93aW5nTGluZShjdHgsIHRvWCgwLjA4KSwgdG9ZKG1jKDAuMDgpKSwgdG9YKDAuOTIpLCB0b1kobWMoMC45MikpLCAnI2NiZDVlMScsICdyZ2JhKDIwMywyMTMsMjI1LDAuMzUpJywgZmFsc2UsIDEuOCk7XG4gIGRyYXdHbG93aW5nTGluZShjdHgsIHRvWCgwLjEyKSwgdG9ZKE1hdGgubWluKDAuOTYsIG1zYigwLjEyKSkpLCB0b1goMC45MiksIHRvWShNYXRoLm1heCgwLjA0LCBtc2IoMC45MikpKSwgc29jaWFsQ29sLCBzb2NpYWxDb2wsIGZhbHNlLCAyLjgpO1xuICBkcmF3R2xvd2luZ0xpbmUoXG4gICAgY3R4LFxuICAgIHRvWCgwLjA4KSxcbiAgICB0b1kobXBiQ3VyKDAuMDgpKSxcbiAgICB0b1goMC44OCksXG4gICAgdG9ZKG1wYkN1cigwLjg4KSksXG4gICAgYWxpZ25lZCA/ICcjMzRkMzk5JyA6ICcjZmI3MTg1JyxcbiAgICBhbGlnbmVkID8gJyMzNGQzOTknIDogJyNmYjcxODUnLFxuICAgIHRydWUsXG4gICAgMi40XG4gICk7XG5cbiAgY29uc3QgcHVsc2UgPSAxICsgMC4xNSAqIE1hdGguc2luKHRpbWVTZWMgKiA1KTtcbiAgZHJhd0RvdChjdHgsIHRvWChxU29jKSwgdG9ZKG1jKHFTb2MpKSwgNC41ICogcHVsc2UsIHNvY2lhbENvbCwgJ1NvY2lhbCBPcHQnKTtcbiAgZHJhd0RvdChjdHgsIHRvWChxQ3VyKSwgdG9ZKG1jKHFDdXIpKSwgNC41LCBhbGlnbmVkID8gJyMzNGQzOTknIDogJyNmYmJmMjQnLCBhbGlnbmVkID8gJycgOiAnTm93Jyk7XG5cbiAgY3R4LmZvbnQgPSAnNzAwIDlweCBDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZic7XG4gIGN0eC5maWxsU3R5bGUgPSBzb2NpYWxDb2w7XG4gIGN0eC5maWxsVGV4dCgnTVNCIChIZXJkIEJlbmVmaXQpJywgdG9YKDAuMzApLCB0b1koMC45MikpO1xuICBjdHguZmlsbFN0eWxlID0gJyNmYjcxODUnO1xuICBjdHguZmlsbFRleHQoJ01QQitSZWJhdGUnLCB0b1goMC4wNSksIHRvWSgwLjA4KSk7XG59XG5cbmZ1bmN0aW9uIGRyYXdEb3QoXG4gIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICB4OiBudW1iZXIsXG4gIHk6IG51bWJlcixcbiAgcjogbnVtYmVyLFxuICBjb2xvcjogc3RyaW5nLFxuICBsYWJlbDogc3RyaW5nXG4pOiB2b2lkIHtcbiAgY3R4LnNhdmUoKTtcbiAgY3R4LmZpbGxTdHlsZSA9IGNvbG9yO1xuICBjdHguc2hhZG93Q29sb3IgPSBjb2xvcjtcbiAgY3R4LnNoYWRvd0JsdXIgPSAxMDtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguYXJjKHgsIHksIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LmZpbGwoKTtcbiAgY3R4LnN0cm9rZVN0eWxlID0gJyMwNjE1MjInO1xuICBjdHgubGluZVdpZHRoID0gMS41O1xuICBjdHguc3Ryb2tlKCk7XG4gIGlmIChsYWJlbCkge1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNlOGY2ZmYnO1xuICAgIGN0eC5mb250ID0gJzcwMCA5cHggQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC5maWxsVGV4dChsYWJlbCwgeCArIDYsIHkgLSA0KTtcbiAgfVxuICBjdHgucmVzdG9yZSgpO1xufVxuXG5mdW5jdGlvbiBkcmF3QmFsYW5jZUZ1bGNydW0oXG4gIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICBjeDogbnVtYmVyLFxuICBjeTogbnVtYmVyLFxuICB0aWx0OiBudW1iZXIsXG4gIGlzQmFsYW5jZWQ6IGJvb2xlYW4sXG4gIHRpbWVTZWM6IG51bWJlclxuKTogdm9pZCB7XG4gIGN0eC5zYXZlKCk7XG4gIGNvbnN0IGFjY2VudCA9IGlzQmFsYW5jZWQgPyAnIzM0ZDM5OScgOiBNYXRoLmFicyh0aWx0KSA8IDAuMyA/ICcjZmJiZjI0JyA6ICcjZmI3MTg1JztcblxuICAvLyBGdWxjcnVtIGJhc2UgdHJpYW5nbGVcbiAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE0OCwgMjEwLCAxODksIDAuMjUpJztcbiAgY3R4LnN0cm9rZVN0eWxlID0gYWNjZW50O1xuICBjdHgubGluZVdpZHRoID0gMS44O1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oY3gsIGN5KTtcbiAgY3R4LmxpbmVUbyhjeCAtIDE0LCBjeSArIDI4KTtcbiAgY3R4LmxpbmVUbyhjeCArIDE0LCBjeSArIDI4KTtcbiAgY3R4LmNsb3NlUGF0aCgpO1xuICBjdHguZmlsbCgpO1xuICBjdHguc3Ryb2tlKCk7XG5cbiAgLy8gVGlsdGluZyBiZWFtXG4gIGNvbnN0IHdvYmJsZSA9IGlzQmFsYW5jZWQgPyBNYXRoLnNpbih0aW1lU2VjICogMi41KSAqIDAuMDIgOiBNYXRoLnNpbih0aW1lU2VjICogNCkgKiAwLjA0O1xuICBjb25zdCBhbmdsZSA9IE1hdGgubWF4KC0wLjQyLCBNYXRoLm1pbigwLjQyLCB0aWx0ICogMC40ICsgd29iYmxlKSk7XG4gIGN0eC5zYXZlKCk7XG4gIGN0eC50cmFuc2xhdGUoY3gsIGN5KTtcbiAgY3R4LnJvdGF0ZShhbmdsZSk7XG5cbiAgY3R4LnN0cm9rZVN0eWxlID0gYWNjZW50O1xuICBjdHguc2hhZG93Q29sb3IgPSBhY2NlbnQ7XG4gIGN0eC5zaGFkb3dCbHVyID0gaXNCYWxhbmNlZCA/IDEyIDogNjtcbiAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbygtMjgsIDApO1xuICBjdHgubGluZVRvKDI4LCAwKTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIExlZnQgcGFuIChQcml2YXRlKVxuICBjdHguc2hhZG93Qmx1ciA9IDA7XG4gIGN0eC5maWxsU3R5bGUgPSAnI2ZiNzE4NSc7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmFyYygtMjgsIDAsIDQuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguZmlsbCgpO1xuXG4gIC8vIFJpZ2h0IHBhbiAoU29jaWFsKVxuICBjdHguZmlsbFN0eWxlID0gJyMyMmQzZWUnO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5hcmMoMjgsIDAsIDQuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguZmlsbCgpO1xuICBjdHgucmVzdG9yZSgpO1xuXG4gIC8vIFBpdm90IGNhcFxuICBjdHguZmlsbFN0eWxlID0gJyNmZmZmZmYnO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5hcmMoY3gsIGN5LCAzLjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LmZpbGwoKTtcblxuICAvLyBMYWJlbHNcbiAgY3R4LmZvbnQgPSAnNzAwIDlweCBDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZic7XG4gIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgY3R4LmZpbGxTdHlsZSA9ICcjOWVjM2Q4JztcbiAgY3R4LmZpbGxUZXh0KCdGVUxDUlVNJywgY3gsIGN5IC0gMzQpO1xuICBjdHguZmlsbFN0eWxlID0gYWNjZW50O1xuICBjdHguZmlsbFRleHQoaXNCYWxhbmNlZCA/ICdCQUxBTkNFRCcgOiAnT0ZGLUJBTEFOQ0UnLCBjeCwgY3kgKyA0Mik7XG4gIGN0eC5yZXN0b3JlKCk7XG59XG4iLCAiaW1wb3J0IHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5pbXBvcnQgeyBDT05DRVBUUywgUk9VTkRTLCBUVVRPUklBTF9TVEVQUyB9IGZyb20gJy4uL2RhdGEvc2NlbmFyaW9zJztcbmltcG9ydCB7IGNvbXB1dGVFY29ub21pY3MgfSBmcm9tICcuLi9zaW0vZWNvbm9taWNzJztcbmltcG9ydCB7IEN1cnZlVGFiLCBFY29ub21pY3NTbmFwc2hvdCwgR2FtZVNjcmVlbiwgUG9saWN5U3RhdGUsIFJvdW5kQ29uZmlnLCBTYXZlRGF0YSB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IHJlbmRlckN1cnZlQ2hhcnQgfSBmcm9tICcuL2N1cnZlQ2hhcnQnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEh1ZENhbGxiYWNrcyB7XG4gIG9uUG9saWN5Q2hhbmdlZDogKHBvbGljeTogUG9saWN5U3RhdGUsIHNuYXA6IEVjb25vbWljc1NuYXBzaG90LCByb3VuZDogUm91bmRDb25maWcpID0+IHZvaWQ7XG4gIG9uU3RhcnRHYW1lOiAoKSA9PiB2b2lkO1xuICBvblJvdW5kQ2hhbmdlZDogKHJvdW5kSW5kZXg6IG51bWJlcikgPT4gdm9pZDtcbiAgb25QYXVzZUNoYW5nZWQ6IChwYXVzZWQ6IGJvb2xlYW4pID0+IHZvaWQ7XG4gIG9uU2F2ZVByb2dyZXNzOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBzYXZlRGF0YTogU2F2ZURhdGE7XG4gIHByaXZhdGUgY2FsbGJhY2tzOiBIdWRDYWxsYmFja3M7XG5cbiAgcHVibGljIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHB1YmxpYyByb3VuZEluZGV4ID0gMDtcbiAgcHVibGljIHBvbGljeTogUG9saWN5U3RhdGUgPSB7XG4gICAgcG9sbHV0aW9uTW9kZTogJ3RheCcsXG4gICAgcGlnb3V2aWFuVGF4OiAwLFxuICAgIGVtaXNzaW9uQ2FwUGN0OiAxMDAsXG4gICAgbGlnaHRob3VzZUZ1bmRpbmc6IDAsXG4gICAgY2xpbmljUmViYXRlOiAwXG4gIH07XG4gIHB1YmxpYyBzbmFwc2hvdDogRWNvbm9taWNzU25hcHNob3Q7XG4gIHB1YmxpYyBhY3RpdmVUYWI6IEN1cnZlVGFiID0gJ3Ntb2tlJztcbiAgcHVibGljIGhvbGRUaW1lciA9IDA7XG4gIHB1YmxpYyBzY29yZSA9IDA7XG5cbiAgcHJpdmF0ZSBjb25jZXB0UXVldWU6IHN0cmluZ1tdID0gW107XG4gIHByaXZhdGUgdHV0b3JpYWxJbmRleCA9IC0xO1xuICBwcml2YXRlIGNoYXJ0VGltZSA9IDA7XG4gIHByaXZhdGUgdG9hc3RUaW1lb3V0PzogbnVtYmVyO1xuICBwcml2YXRlIGxhc3RCYWxhbmNlZFNvdW5kID0gZmFsc2U7XG5cbiAgLy8gRE9NIHJlZnNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSB1aVJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktcm9vdCcpITtcbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSE7XG4gIHByaXZhdGUgYnRuVGl0bGVNdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10aXRsZS1tdXRlJykhO1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSE7XG4gIHByaXZhdGUgYnRuR2xvc3NhcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5JykhO1xuICBwcml2YXRlIGh1ZFJvdW5kVGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1yb3VuZC10YWcnKSE7XG4gIHByaXZhdGUgaHVkUm91bmRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcm91bmQtdGl0bGUnKSE7XG4gIHByaXZhdGUgaHVkR29hbExhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1nb2FsLWxhYmVsJykhO1xuICBwcml2YXRlIGh1ZEhvbGRUaW1lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtaG9sZC10aW1lcicpITtcbiAgcHJpdmF0ZSBodWRIb2xkRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtaG9sZC1maWxsJykhO1xuICBwcml2YXRlIGh1ZEJ1ZGdldCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYnVkZ2V0JykhO1xuXG4gIHByaXZhdGUgdmFsV2VsZmFyZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtd2VsZmFyZScpITtcbiAgcHJpdmF0ZSBiYXJXZWxmYXJlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci13ZWxmYXJlJykhO1xuICBwcml2YXRlIHZhbEFpciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtYWlyJykhO1xuICBwcml2YXRlIGJhckFpciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItYWlyJykhO1xuICBwcml2YXRlIHZhbFNhZmV0eSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtc2FmZXR5JykhO1xuICBwcml2YXRlIGJhclNhZmV0eSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItc2FmZXR5JykhO1xuICBwcml2YXRlIHZhbEhlYWx0aCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtaGVhbHRoJykhO1xuICBwcml2YXRlIGJhckhlYWx0aCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItaGVhbHRoJykhO1xuICBwcml2YXRlIG1ldHJpY1NhZmV0eVdyYXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWV0cmljLXNhZmV0eS13cmFwJykhO1xuICBwcml2YXRlIG1ldHJpY0hlYWx0aFdyYXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWV0cmljLWhlYWx0aC13cmFwJykhO1xuXG4gIHByaXZhdGUgYmxvY2tQb2xsdXRpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmxvY2stcG9sbHV0aW9uJykhO1xuICBwcml2YXRlIGJsb2NrTGlnaHRob3VzZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdibG9jay1saWdodGhvdXNlJykhO1xuICBwcml2YXRlIGJsb2NrQ2xpbmljID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jsb2NrLWNsaW5pYycpITtcbiAgcHJpdmF0ZSBwb2xsdXRpb25Nb2RlU3dpdGNoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BvbGx1dGlvbi1tb2RlLXN3aXRjaCcpITtcbiAgcHJpdmF0ZSBidG5Nb2RlVGF4ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tb2RlLXRheCcpITtcbiAgcHJpdmF0ZSBidG5Nb2RlQ2FwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tb2RlLWNhcCcpITtcbiAgcHJpdmF0ZSB3cmFwUGlnb3V2aWFuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dyYXAtcGlnb3V2aWFuJykhO1xuICBwcml2YXRlIHdyYXBDYXB0cmFkZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3cmFwLWNhcHRyYWRlJykhO1xuXG4gIHByaXZhdGUgc2xpZGVyVGF4ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci10YXgnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHNsaWRlckNhcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItY2FwJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBzbGlkZXJMaWdodGhvdXNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1saWdodGhvdXNlJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBzbGlkZXJDbGluaWMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLWNsaW5pYycpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBsYmxQb2xsdXRpb25WYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGJsLXBvbGx1dGlvbi12YWwnKSE7XG4gIHByaXZhdGUgbWV0YVRheFJldiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtZXRhLXRheC1yZXYnKSE7XG4gIHByaXZhdGUgbWV0YVBlcm1pdFByaWNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21ldGEtcGVybWl0LXByaWNlJykhO1xuICBwcml2YXRlIGxibExpZ2h0aG91c2VWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGJsLWxpZ2h0aG91c2UtdmFsJykhO1xuICBwcml2YXRlIGRlc2NMaWdodGhvdXNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Rlc2MtbGlnaHRob3VzZScpITtcbiAgcHJpdmF0ZSBtZXRhTGlnaHRob3VzZUNvc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWV0YS1saWdodGhvdXNlLWNvc3QnKSE7XG4gIHByaXZhdGUgbGJsQ2xpbmljVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xibC1jbGluaWMtdmFsJykhO1xuICBwcml2YXRlIGRlc2NDbGluaWMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGVzYy1jbGluaWMnKSE7XG4gIHByaXZhdGUgbWV0YUNsaW5pY0Nvc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWV0YS1jbGluaWMtY29zdCcpITtcblxuICBwcml2YXRlIGN1cnZlQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2N1cnZlLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIHNjYWxlSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY2FsZS1oaW50JykhO1xuICBwcml2YXRlIHNjYWxlU3RhdHVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NjYWxlLXN0YXR1cycpITtcbiAgcHJpdmF0ZSBib3R0b21Eb2NrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JvdHRvbS1kb2NrJykhO1xuXG4gIHByaXZhdGUgdHV0b3JpYWxCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtYmFubmVyJykhO1xuICBwcml2YXRlIHR1dFN0ZXBUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXN0ZXAtdGFnJykhO1xuICBwcml2YXRlIHR1dFRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXRleHQnKSE7XG4gIHByaXZhdGUgYnRuVHV0TmV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LW5leHQnKSE7XG4gIHByaXZhdGUgYnRuVHV0U2tpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LXNraXAnKSE7XG5cbiAgcHJpdmF0ZSBjb25jZXB0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1tb2RhbCcpITtcbiAgcHJpdmF0ZSBjb25jZXB0S2lja2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQta2lja2VyJykhO1xuICBwcml2YXRlIGNvbmNlcHRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXRpdGxlJykhO1xuICBwcml2YXRlIGNvbmNlcHRCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtYm9keScpITtcbiAgcHJpdmF0ZSBjb25jZXB0UmVhbHdvcmxkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtcmVhbHdvcmxkJykhO1xuICBwcml2YXRlIGJ0bkNvbmNlcHRPayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29uY2VwdC1vaycpITtcblxuICBwcml2YXRlIGdsb3NzYXJ5TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktbW9kYWwnKSE7XG4gIHByaXZhdGUgZ2xvc3NhcnlMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LWxpc3QnKSE7XG4gIHByaXZhdGUgYnRuR2xvc3NhcnlDbG9zZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnktY2xvc2UnKSE7XG5cbiAgcHJpdmF0ZSByb3VuZE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JvdW5kLW1vZGFsJykhO1xuICBwcml2YXRlIHJvdW5kTW9kYWxLaWNrZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncm91bmQtbW9kYWwta2lja2VyJykhO1xuICBwcml2YXRlIHJvdW5kTW9kYWxUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyb3VuZC1tb2RhbC10aXRsZScpITtcbiAgcHJpdmF0ZSByb3VuZE1vZGFsQm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyb3VuZC1tb2RhbC1ib2R5JykhO1xuICBwcml2YXRlIHJvdW5kTW9kYWxUYWtlYXdheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyb3VuZC1tb2RhbC10YWtlYXdheScpITtcbiAgcHJpdmF0ZSBidG5Sb3VuZFJlcGxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcm91bmQtcmVwbGF5JykhO1xuICBwcml2YXRlIGJ0blJvdW5kTmV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcm91bmQtbmV4dCcpITtcblxuICBwcml2YXRlIHRvYXN0QmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvYXN0LWJhbm5lcicpITtcblxuICBjb25zdHJ1Y3RvcihhdWRpbzogQXVkaW9NYW5hZ2VyLCBzYXZlRGF0YTogU2F2ZURhdGEsIGNhbGxiYWNrczogSHVkQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMuc2F2ZURhdGEgPSBzYXZlRGF0YTtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICB0aGlzLnNuYXBzaG90ID0gY29tcHV0ZUVjb25vbWljcyh0aGlzLnBvbGljeSwgUk9VTkRTWzBdKTtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMucG9wdWxhdGVHbG9zc2FyeSgpO1xuICAgIHRoaXMuc3luY011dGVMYWJlbHMoKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRDdXJyZW50Um91bmQoKTogUm91bmRDb25maWcge1xuICAgIHJldHVybiBST1VORFNbdGhpcy5yb3VuZEluZGV4XSB8fCBST1VORFNbMF07XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgY29uc3QgdW5sb2NrQW5kU3RhcnQgPSAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICB0aGlzLnN0YXJ0Um91bmQoMCwgdHJ1ZSk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0R2FtZSgpO1xuICAgIH07XG5cbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgdW5sb2NrQW5kU3RhcnQpO1xuXG4gICAgY29uc3QgdG9nZ2xlTXV0ZSA9ICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc3luY011dGVMYWJlbHMoKTtcbiAgICAgIGlmICghdGhpcy5hdWRpby5pc011dGVkKCkpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgfVxuICAgIH07XG4gICAgdGhpcy5idG5UaXRsZU11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCB0b2dnbGVNdXRlKTtcbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCB0b2dnbGVNdXRlKTtcblxuICAgIC8vIFBvbGx1dGlvbiBtb2RlIHRvZ2dsZSAoVGF4IHZzIENhcC1hbmQtVHJhZGUpXG4gICAgdGhpcy5idG5Nb2RlVGF4LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5wb2xpY3kucG9sbHV0aW9uTW9kZSA9ICd0YXgnO1xuICAgICAgdGhpcy5yZWNvbXB1dGVBbmRSZW5kZXIoKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0bk1vZGVDYXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnBvbGljeS5wb2xsdXRpb25Nb2RlID0gJ2NhcCc7XG4gICAgICB0aGlzLnJlY29tcHV0ZUFuZFJlbmRlcigpO1xuICAgICAgdGhpcy5tYXliZVRyaWdnZXJDb25jZXB0KCdjYXBfYW5kX3RyYWRlJyk7XG4gICAgfSk7XG5cbiAgICAvLyBQb2xpY3kgc2xpZGVyc1xuICAgIHRoaXMuc2xpZGVyVGF4LmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5wb2xpY3kucGlnb3V2aWFuVGF4ID0gTnVtYmVyKHRoaXMuc2xpZGVyVGF4LnZhbHVlKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2xpZGVyJywgeyBtaW5HYXBNczogODUgfSk7XG4gICAgICB0aGlzLnNldEFjdGl2ZVRhYignc21va2UnKTtcbiAgICAgIHRoaXMucmVjb21wdXRlQW5kUmVuZGVyKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNsaWRlckNhcC5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMucG9saWN5LmVtaXNzaW9uQ2FwUGN0ID0gTnVtYmVyKHRoaXMuc2xpZGVyQ2FwLnZhbHVlKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2xpZGVyJywgeyBtaW5HYXBNczogODUgfSk7XG4gICAgICB0aGlzLnNldEFjdGl2ZVRhYignc21va2UnKTtcbiAgICAgIHRoaXMucmVjb21wdXRlQW5kUmVuZGVyKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNsaWRlckxpZ2h0aG91c2UuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLnBvbGljeS5saWdodGhvdXNlRnVuZGluZyA9IE51bWJlcih0aGlzLnNsaWRlckxpZ2h0aG91c2UudmFsdWUpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzbGlkZXInLCB7IG1pbkdhcE1zOiA4NSB9KTtcbiAgICAgIHRoaXMuc2V0QWN0aXZlVGFiKCdsaWdodGhvdXNlJyk7XG4gICAgICB0aGlzLnJlY29tcHV0ZUFuZFJlbmRlcigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zbGlkZXJDbGluaWMuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLnBvbGljeS5jbGluaWNSZWJhdGUgPSBOdW1iZXIodGhpcy5zbGlkZXJDbGluaWMudmFsdWUpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzbGlkZXInLCB7IG1pbkdhcE1zOiA4NSB9KTtcbiAgICAgIHRoaXMuc2V0QWN0aXZlVGFiKCdjbGluaWMnKTtcbiAgICAgIHRoaXMucmVjb21wdXRlQW5kUmVuZGVyKCk7XG4gICAgfSk7XG5cbiAgICAvLyBDaGFydCB0YWJzXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5jaGFydC10YWInKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgdGFiID0gYnRuLmRhdGFzZXQuY3VydmVUYWIgYXMgQ3VydmVUYWI7XG4gICAgICAgIGlmICh0YWIpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICAgICAgdGhpcy5zZXRBY3RpdmVUYWIodGFiKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBNb2JpbGUgZHJhd2VyIHRhYnNcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtbW9iaWxlLXNlbGVjdF0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgbW9kZSA9IGJ0bi5kYXRhc2V0Lm1vYmlsZVNlbGVjdCB8fCAncG9saWNpZXMnO1xuICAgICAgICB0aGlzLmJvdHRvbURvY2suZGF0YXNldC5tb2JpbGVUYWIgPSBtb2RlO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIFR1dG9yaWFsIGNvbnRyb2xzXG4gICAgdGhpcy5idG5UdXROZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5hZHZhbmNlVHV0b3JpYWwoKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0blR1dFNraXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmZpbmlzaFR1dG9yaWFsKCk7XG4gICAgfSk7XG5cbiAgICAvLyBDb25jZXB0IG1vZGFsXG4gICAgdGhpcy5idG5Db25jZXB0T2suYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2hvd05leHRRdWV1ZWRDb25jZXB0KCk7XG4gICAgfSk7XG5cbiAgICAvLyBHbG9zc2FyeSBtb2RhbFxuICAgIHRoaXMuYnRuR2xvc3NhcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnVpUm9vdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUGF1c2VDaGFuZ2VkKHRydWUpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuR2xvc3NhcnlDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudWlSb290LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25QYXVzZUNoYW5nZWQoZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzIHNvIGRlc2t0b3AgcGxheWVycyBjYW4gbnVkZ2UgYWN0aXZlIHBvbGljeSBzbGlkZXJzIHNtb290aGx5XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGNvbnN0IG1vZGFsT3BlbiA9XG4gICAgICAgICF0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpIHx8XG4gICAgICAgICF0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKTtcbiAgICAgIGlmIChtb2RhbE9wZW4pIHtcbiAgICAgICAgaWYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcgfHwgZS5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICAgICAgaWYgKCF0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICAgICAgICB0aGlzLmJ0bkNvbmNlcHRPay5jbGljaygpO1xuICAgICAgICAgIH0gZWxzZSBpZiAoIXRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICAgICAgICB0aGlzLmJ0bkdsb3NzYXJ5Q2xvc2UuY2xpY2soKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGUua2V5ID09PSAnQXJyb3dSaWdodCcgfHwgZS5rZXkgPT09ICdkJyB8fCBlLmtleSA9PT0gJ0QnKSB7XG4gICAgICAgIHRoaXMubnVkZ2VBY3RpdmVQb2xpY3koMSk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dMZWZ0JyB8fCBlLmtleSA9PT0gJ2EnIHx8IGUua2V5ID09PSAnQScpIHtcbiAgICAgICAgdGhpcy5udWRnZUFjdGl2ZVBvbGljeSgtMSk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dVcCcgfHwgZS5rZXkgPT09ICd3JyB8fCBlLmtleSA9PT0gJ1cnKSB7XG4gICAgICAgIHRoaXMubnVkZ2VBY3RpdmVQb2xpY3koMik7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dEb3duJyB8fCBlLmtleSA9PT0gJ3MnIHx8IGUua2V5ID09PSAnUycpIHtcbiAgICAgICAgdGhpcy5udWRnZUFjdGl2ZVBvbGljeSgtMik7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMScpIHtcbiAgICAgICAgdGhpcy5zZXRBY3RpdmVUYWIoJ3Ntb2tlJyk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMicpIHtcbiAgICAgICAgdGhpcy5zZXRBY3RpdmVUYWIoJ2xpZ2h0aG91c2UnKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICczJykge1xuICAgICAgICB0aGlzLnNldEFjdGl2ZVRhYignY2xpbmljJyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBSb3VuZCBDb21wbGV0ZSBtb2RhbFxuICAgIHRoaXMuYnRuUm91bmRSZXBsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnJvdW5kTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnVpUm9vdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgdGhpcy5ob2xkVGltZXIgPSAwO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25QYXVzZUNoYW5nZWQoZmFsc2UpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuUm91bmROZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5yb3VuZE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgY29uc3QgbmV4dCA9IHRoaXMucm91bmRJbmRleCArIDE7XG4gICAgICBpZiAobmV4dCA8IFJPVU5EUy5sZW5ndGgpIHtcbiAgICAgICAgdGhpcy5zdGFydFJvdW5kKG5leHQsIGZhbHNlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIExvb3AgYmFjayB0byBSb3VuZCAxIG9yIGtlZXAgc2FuZGJveCBwbGF5aW5nXG4gICAgICAgIHRoaXMuc3RhcnRSb3VuZCgwLCBmYWxzZSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIG51ZGdlQWN0aXZlUG9saWN5KGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCByb3VuZCA9IHRoaXMuZ2V0Q3VycmVudFJvdW5kKCk7XG4gICAgaWYgKHRoaXMuYWN0aXZlVGFiID09PSAnbGlnaHRob3VzZScgJiYgcm91bmQudW5sb2NrTGlnaHRob3VzZSkge1xuICAgICAgdGhpcy5wb2xpY3kubGlnaHRob3VzZUZ1bmRpbmcgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMjAsIHRoaXMucG9saWN5LmxpZ2h0aG91c2VGdW5kaW5nICsgZGVsdGEgKiA1KSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmFjdGl2ZVRhYiA9PT0gJ2NsaW5pYycgJiYgcm91bmQudW5sb2NrQ2xpbmljKSB7XG4gICAgICB0aGlzLnBvbGljeS5jbGluaWNSZWJhdGUgPSBNYXRoLm1heCgwLCBNYXRoLm1pbig0NSwgdGhpcy5wb2xpY3kuY2xpbmljUmViYXRlICsgZGVsdGEgKiAyKSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBvbGljeS5wb2xsdXRpb25Nb2RlID09PSAnY2FwJyAmJiByb3VuZC51bmxvY2tDYXBUcmFkZSkge1xuICAgICAgdGhpcy5wb2xpY3kuZW1pc3Npb25DYXBQY3QgPSBNYXRoLm1heCgyMCwgTWF0aC5taW4oMTAwLCB0aGlzLnBvbGljeS5lbWlzc2lvbkNhcFBjdCAtIGRlbHRhICogMikpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnBvbGljeS5waWdvdXZpYW5UYXggPSBNYXRoLm1heCgwLCBNYXRoLm1pbig1MCwgdGhpcy5wb2xpY3kucGlnb3V2aWFuVGF4ICsgZGVsdGEgKiAyKSk7XG4gICAgfVxuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2xpZGVyJywgeyBtaW5HYXBNczogODUgfSk7XG4gICAgdGhpcy5zeW5jU2xpZGVySW5wdXRzKCk7XG4gICAgdGhpcy5yZWNvbXB1dGVBbmRSZW5kZXIoKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydFJvdW5kKGluZGV4OiBudW1iZXIsIHNob3dJbnRyb1R1dG9yaWFsOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5yb3VuZEluZGV4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oUk9VTkRTLmxlbmd0aCAtIDEsIGluZGV4KSk7XG4gICAgY29uc3Qgcm91bmQgPSB0aGlzLmdldEN1cnJlbnRSb3VuZCgpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuaG9sZFRpbWVyID0gMDtcbiAgICB0aGlzLmxhc3RCYWxhbmNlZFNvdW5kID0gZmFsc2U7XG5cbiAgICAvLyBSZXNldCBuZXdseSB1bmxvY2tlZCBwb2xpY2llcyB0byAwIHNvIHRoZSBwbGF5ZXIgYWN0aXZlbHkgZml4ZXMgdGhlIG5ldyBtYXJrZXQgZmFpbHVyZSFcbiAgICBpZiAodGhpcy5yb3VuZEluZGV4ID09PSAwKSB7XG4gICAgICB0aGlzLnBvbGljeSA9IHtcbiAgICAgICAgcG9sbHV0aW9uTW9kZTogJ3RheCcsXG4gICAgICAgIHBpZ291dmlhblRheDogMCxcbiAgICAgICAgZW1pc3Npb25DYXBQY3Q6IDEwMCxcbiAgICAgICAgbGlnaHRob3VzZUZ1bmRpbmc6IDAsXG4gICAgICAgIGNsaW5pY1JlYmF0ZTogMFxuICAgICAgfTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucm91bmRJbmRleCA9PT0gMSkge1xuICAgICAgdGhpcy5wb2xpY3kubGlnaHRob3VzZUZ1bmRpbmcgPSAwO1xuICAgICAgdGhpcy5zZXRBY3RpdmVUYWIoJ2xpZ2h0aG91c2UnKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucm91bmRJbmRleCA9PT0gMikge1xuICAgICAgdGhpcy5wb2xpY3kuY2xpbmljUmViYXRlID0gMDtcbiAgICAgIHRoaXMuc2V0QWN0aXZlVGFiKCdjbGluaWMnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gUm91bmQgNCBzdXJnZTogc3RhcnQgcGFydGlhbGx5IGltYmFsYW5jZWQgdG8gY2hhbGxlbmdlIGZ1bGwgYmFsYW5jaW5nXG4gICAgICB0aGlzLnBvbGljeS5waWdvdXZpYW5UYXggPSBNYXRoLm1pbih0aGlzLnBvbGljeS5waWdvdXZpYW5UYXgsIDE0KTtcbiAgICAgIHRoaXMucG9saWN5LmxpZ2h0aG91c2VGdW5kaW5nID0gTWF0aC5taW4odGhpcy5wb2xpY3kubGlnaHRob3VzZUZ1bmRpbmcsIDQ1KTtcbiAgICAgIHRoaXMucG9saWN5LmNsaW5pY1JlYmF0ZSA9IE1hdGgubWluKHRoaXMucG9saWN5LmNsaW5pY1JlYmF0ZSwgOCk7XG4gICAgICB0aGlzLnNldEFjdGl2ZVRhYignc21va2UnKTtcbiAgICB9XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnVpUm9vdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnJvdW5kTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG5cbiAgICB0aGlzLnN5bmNTbGlkZXJJbnB1dHMoKTtcbiAgICB0aGlzLnJlY29tcHV0ZUFuZFJlbmRlcigpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uUm91bmRDaGFuZ2VkKHRoaXMucm91bmRJbmRleCk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25QYXVzZUNoYW5nZWQoZmFsc2UpO1xuXG4gICAgLy8gT24gUm91bmQgMSBzdGFydCwgbGVhZCBkaXJlY3RseSBpbnRvIHRoZSBsaXZlIG5vbi1ibG9ja2luZyBpbnRlcmFjdGl2ZSB0dXRvcmlhbFxuICAgIC8vIChhbmQgdHJpZ2dlciB0aGUgZnVsbCBDb25jZXB0IFdpemFyZCBvbiBSb3VuZCAyKyBvciB3aGVuIHN3aXRjaGluZyBwb2xpY3kgdG9vbHMpLlxuICAgIHRoaXMuY29uY2VwdFF1ZXVlID0gW107XG4gICAgaWYgKHRoaXMucm91bmRJbmRleCA+IDApIHtcbiAgICAgIGZvciAoY29uc3QgY2lkIG9mIHJvdW5kLmludHJvQ29uY2VwdElkcykge1xuICAgICAgICBpZiAoIXRoaXMuc2F2ZURhdGEuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKGNpZCkpIHtcbiAgICAgICAgICB0aGlzLmNvbmNlcHRRdWV1ZS5wdXNoKGNpZCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoc2hvd0ludHJvVHV0b3JpYWwgJiYgIXRoaXMuc2F2ZURhdGEudHV0b3JpYWxEb25lKSB7XG4gICAgICB0aGlzLnN0YXJ0VHV0b3JpYWwoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5maW5pc2hUdXRvcmlhbCgpO1xuICAgIH1cblxuICAgIHRoaXMuc2hvd05leHRRdWV1ZWRDb25jZXB0KCk7XG4gIH1cblxuICBwdWJsaWMgc2V0UG9saWN5UHJvZ3JhbW1hdGljKHBhcnRpYWw6IFBhcnRpYWw8UG9saWN5U3RhdGU+KTogdm9pZCB7XG4gICAgdGhpcy5wb2xpY3kgPSB7IC4uLnRoaXMucG9saWN5LCAuLi5wYXJ0aWFsIH07XG4gICAgdGhpcy5zeW5jU2xpZGVySW5wdXRzKCk7XG4gICAgdGhpcy5yZWNvbXB1dGVBbmRSZW5kZXIoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRBY3RpdmVUYWIodGFiOiBDdXJ2ZVRhYik6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlVGFiID0gdGFiO1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuY2hhcnQtdGFiJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYnRuLmRhdGFzZXQuY3VydmVUYWIgPT09IHRhYik7XG4gICAgfSk7XG4gICAgcmVuZGVyQ3VydmVDaGFydCh0aGlzLmN1cnZlQ2FudmFzLCB0aGlzLmFjdGl2ZVRhYiwgdGhpcy5zbmFwc2hvdCwgdGhpcy5nZXRDdXJyZW50Um91bmQoKSwgdGhpcy5jaGFydFRpbWUpO1xuICB9XG5cbiAgcHVibGljIHNob3dUb2FzdChtc2c6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMudG9hc3RCYW5uZXIudGV4dENvbnRlbnQgPSBtc2c7XG4gICAgdGhpcy50b2FzdEJhbm5lci5jbGFzc0xpc3QuYWRkKCdzaG93Jyk7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lb3V0KSB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMudG9hc3RUaW1lb3V0KTtcbiAgICB0aGlzLnRvYXN0VGltZW91dCA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMudG9hc3RCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnc2hvdycpO1xuICAgIH0sIDI0MDApO1xuICB9XG5cbiAgcHVibGljIHRpY2soZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuY2hhcnRUaW1lICs9IGR0O1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICByZW5kZXJDdXJ2ZUNoYXJ0KHRoaXMuY3VydmVDYW52YXMsIHRoaXMuYWN0aXZlVGFiLCB0aGlzLnNuYXBzaG90LCB0aGlzLmdldEN1cnJlbnRSb3VuZCgpLCB0aGlzLmNoYXJ0VGltZSk7XG5cbiAgICAgIGNvbnN0IHJvdW5kID0gdGhpcy5nZXRDdXJyZW50Um91bmQoKTtcbiAgICAgIGNvbnN0IG1vZGFsT3BlbiA9XG4gICAgICAgICF0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpIHx8XG4gICAgICAgICF0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKTtcblxuICAgICAgaWYgKCFtb2RhbE9wZW4pIHtcbiAgICAgICAgaWYgKHRoaXMuc25hcHNob3QuaXNCYWxhbmNlZCkge1xuICAgICAgICAgIHRoaXMuaG9sZFRpbWVyID0gTWF0aC5taW4ocm91bmQuaG9sZER1cmF0aW9uU2VjLCB0aGlzLmhvbGRUaW1lciArIGR0KTtcbiAgICAgICAgICBpZiAoIXRoaXMubGFzdEJhbGFuY2VkU291bmQpIHtcbiAgICAgICAgICAgIHRoaXMubGFzdEJhbGFuY2VkU291bmQgPSB0cnVlO1xuICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjaGltZScpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBpZiAodGhpcy5ob2xkVGltZXIgPj0gcm91bmQuaG9sZER1cmF0aW9uU2VjKSB7XG4gICAgICAgICAgICB0aGlzLmNvbXBsZXRlUm91bmQoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5ob2xkVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmhvbGRUaW1lciAtIGR0ICogMC43KTtcbiAgICAgICAgICB0aGlzLmxhc3RCYWxhbmNlZFNvdW5kID0gZmFsc2U7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy51cGRhdGVIb2xkQmFyKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZVJvdW5kKCk6IHZvaWQge1xuICAgIGNvbnN0IHJvdW5kID0gdGhpcy5nZXRDdXJyZW50Um91bmQoKTtcbiAgICB0aGlzLnNjcmVlbiA9IHRoaXMucm91bmRJbmRleCA+PSBST1VORFMubGVuZ3RoIC0gMSA/ICd2aWN0b3J5JyA6ICdyb3VuZF9jbGVhcic7XG4gICAgdGhpcy5zY29yZSArPSBNYXRoLnJvdW5kKHRoaXMuc25hcHNob3Qud2VsZmFyZVNjb3JlICogMTApO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xlYXInKTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblBhdXNlQ2hhbmdlZCh0cnVlKTtcblxuICAgIC8vIFNhdmUgYmVzdCB3ZWxmYXJlICYgcHJvZ3Jlc3NcbiAgICBjb25zdCBwcmV2QmVzdCA9IHRoaXMuc2F2ZURhdGEuYmVzdFdlbGZhcmVCeVJvdW5kW3JvdW5kLmlkXSA/PyAwO1xuICAgIHRoaXMuc2F2ZURhdGEuYmVzdFdlbGZhcmVCeVJvdW5kW3JvdW5kLmlkXSA9IE1hdGgubWF4KHByZXZCZXN0LCB0aGlzLnNuYXBzaG90LndlbGZhcmVTY29yZSk7XG4gICAgdGhpcy5zYXZlRGF0YS5oaWdoZXN0Um91bmRVbmxvY2tlZCA9IE1hdGgubWF4KFxuICAgICAgdGhpcy5zYXZlRGF0YS5oaWdoZXN0Um91bmRVbmxvY2tlZCxcbiAgICAgIE1hdGgubWluKFJPVU5EUy5sZW5ndGggLSAxLCB0aGlzLnJvdW5kSW5kZXggKyAxKVxuICAgICk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25TYXZlUHJvZ3Jlc3MoKTtcblxuICAgIHRoaXMucm91bmRNb2RhbEtpY2tlci50ZXh0Q29udGVudCA9XG4gICAgICB0aGlzLnNjcmVlbiA9PT0gJ3ZpY3RvcnknID8gJ01hc3RlciBXZWxmYXJlIEFyY2hpdGVjdCEnIDogYCR7cm91bmQudGFnfSBTb2x2ZWQhYDtcbiAgICB0aGlzLnJvdW5kTW9kYWxUaXRsZS50ZXh0Q29udGVudCA9XG4gICAgICB0aGlzLnNjcmVlbiA9PT0gJ3ZpY3RvcnknXG4gICAgICAgID8gYEZ1bGwgSGFyYm9yIEVxdWlsaWJyaXVtICgke3RoaXMuc25hcHNob3Qud2VsZmFyZVNjb3JlfSUgV2VsZmFyZSlgXG4gICAgICAgIDogYCR7cm91bmQudGl0bGV9IEJhbGFuY2VkIWA7XG4gICAgdGhpcy5yb3VuZE1vZGFsQm9keS50ZXh0Q29udGVudCA9IHJvdW5kLmNsZWFyU3VtbWFyeTtcbiAgICB0aGlzLnJvdW5kTW9kYWxUYWtlYXdheS50ZXh0Q29udGVudCA9IHJvdW5kLmNsZWFyVGFrZWF3YXk7XG4gICAgdGhpcy5idG5Sb3VuZE5leHQudGV4dENvbnRlbnQgPVxuICAgICAgdGhpcy5zY3JlZW4gPT09ICd2aWN0b3J5JyA/ICdQbGF5IEFnYWluIGZyb20gUm91bmQgMScgOiBgU3RhcnQgUm91bmQgJHt0aGlzLnJvdW5kSW5kZXggKyAyfWA7XG4gICAgdGhpcy5yb3VuZE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jU2xpZGVySW5wdXRzKCk6IHZvaWQge1xuICAgIHRoaXMuc2xpZGVyVGF4LnZhbHVlID0gU3RyaW5nKHRoaXMucG9saWN5LnBpZ291dmlhblRheCk7XG4gICAgdGhpcy5zbGlkZXJDYXAudmFsdWUgPSBTdHJpbmcodGhpcy5wb2xpY3kuZW1pc3Npb25DYXBQY3QpO1xuICAgIHRoaXMuc2xpZGVyTGlnaHRob3VzZS52YWx1ZSA9IFN0cmluZyh0aGlzLnBvbGljeS5saWdodGhvdXNlRnVuZGluZyk7XG4gICAgdGhpcy5zbGlkZXJDbGluaWMudmFsdWUgPSBTdHJpbmcodGhpcy5wb2xpY3kuY2xpbmljUmViYXRlKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlQW5kUmVuZGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IHJvdW5kID0gdGhpcy5nZXRDdXJyZW50Um91bmQoKTtcbiAgICB0aGlzLnNuYXBzaG90ID0gY29tcHV0ZUVjb25vbWljcyh0aGlzLnBvbGljeSwgcm91bmQpO1xuXG4gICAgLy8gVG9wIEhVRFxuICAgIHRoaXMuaHVkUm91bmRUYWcudGV4dENvbnRlbnQgPSByb3VuZC50YWc7XG4gICAgdGhpcy5odWRSb3VuZFRpdGxlLnRleHRDb250ZW50ID0gcm91bmQudGl0bGU7XG4gICAgdGhpcy5odWRHb2FsTGFiZWwudGV4dENvbnRlbnQgPSBgR29hbDogJHtyb3VuZC50YXJnZXRXZWxmYXJlfSUrYDtcblxuICAgIHRoaXMuc2V0TWV0cmljKHRoaXMudmFsV2VsZmFyZSwgdGhpcy5iYXJXZWxmYXJlLCB0aGlzLnNuYXBzaG90LndlbGZhcmVTY29yZSwgcm91bmQudGFyZ2V0V2VsZmFyZSk7XG4gICAgdGhpcy5zZXRNZXRyaWModGhpcy52YWxBaXIsIHRoaXMuYmFyQWlyLCB0aGlzLnNuYXBzaG90LmFpclF1YWxpdHksIDgwKTtcbiAgICB0aGlzLnNldE1ldHJpYyh0aGlzLnZhbFNhZmV0eSwgdGhpcy5iYXJTYWZldHksIHRoaXMuc25hcHNob3QuaGFyYm9yU2FmZXR5LCA4MCk7XG4gICAgdGhpcy5zZXRNZXRyaWModGhpcy52YWxIZWFsdGgsIHRoaXMuYmFySGVhbHRoLCB0aGlzLnNuYXBzaG90LmNvbW11bml0eUhlYWx0aCwgODApO1xuXG4gICAgdGhpcy5tZXRyaWNTYWZldHlXcmFwLnN0eWxlLm9wYWNpdHkgPSByb3VuZC51bmxvY2tMaWdodGhvdXNlID8gJzEnIDogJzAuNDUnO1xuICAgIHRoaXMubWV0cmljSGVhbHRoV3JhcC5zdHlsZS5vcGFjaXR5ID0gcm91bmQudW5sb2NrQ2xpbmljID8gJzEnIDogJzAuNDUnO1xuXG4gICAgLy8gQnVkZ2V0IGNoaXBcbiAgICBjb25zdCBuZXQgPSB0aGlzLnNuYXBzaG90LmJ1ZGdldE5ldDtcbiAgICB0aGlzLmh1ZEJ1ZGdldC50ZXh0Q29udGVudCA9IGBCdWRnZXQ6ICR7bmV0ID49IDAgPyAnKycgOiAnLSd9JCR7TWF0aC5hYnMobmV0KX1gO1xuICAgIHRoaXMuaHVkQnVkZ2V0LnN0eWxlLmNvbG9yID0gbmV0ID49IDAgPyAnIzM0ZDM5OScgOiAnI2ZiYmYyNCc7XG5cbiAgICAvLyBQb2xpY3kgMTogU21va2UgKFBpZ291dmlhbiBUYXggb3IgQ2FwICYgVHJhZGUpXG4gICAgdGhpcy5wb2xsdXRpb25Nb2RlU3dpdGNoLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFyb3VuZC51bmxvY2tDYXBUcmFkZSk7XG4gICAgY29uc3QgaXNDYXAgPSB0aGlzLnBvbGljeS5wb2xsdXRpb25Nb2RlID09PSAnY2FwJyAmJiByb3VuZC51bmxvY2tDYXBUcmFkZTtcbiAgICB0aGlzLmJ0bk1vZGVUYXguY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgIWlzQ2FwKTtcbiAgICB0aGlzLmJ0bk1vZGVDYXAuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgaXNDYXApO1xuICAgIHRoaXMud3JhcFBpZ291dmlhbi5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBpc0NhcCk7XG4gICAgdGhpcy53cmFwQ2FwdHJhZGUuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzQ2FwKTtcblxuICAgIHRoaXMubGJsUG9sbHV0aW9uVmFsLnRleHRDb250ZW50ID0gaXNDYXBcbiAgICAgID8gYCR7dGhpcy5wb2xpY3kuZW1pc3Npb25DYXBQY3R9JSBDYXBgXG4gICAgICA6IGAkJHt0aGlzLnBvbGljeS5waWdvdXZpYW5UYXh9IC8gdG9uYDtcbiAgICB0aGlzLm1ldGFUYXhSZXYudGV4dENvbnRlbnQgPSBgUmV2OiArJCR7dGhpcy5zbmFwc2hvdC50YXhSZXZlbnVlfWA7XG4gICAgdGhpcy5tZXRhUGVybWl0UHJpY2UudGV4dENvbnRlbnQgPSBgUGVybWl0OiAkJHt0aGlzLnNuYXBzaG90LnBlcm1pdFByaWNlfWA7XG5cbiAgICAvLyBQb2xpY3kgMjogTGlnaHRob3VzZVxuICAgIHRoaXMuYmxvY2tMaWdodGhvdXNlLmNsYXNzTGlzdC50b2dnbGUoJ2xvY2tlZCcsICFyb3VuZC51bmxvY2tMaWdodGhvdXNlKTtcbiAgICB0aGlzLmxibExpZ2h0aG91c2VWYWwudGV4dENvbnRlbnQgPSBgJHt0aGlzLnBvbGljeS5saWdodGhvdXNlRnVuZGluZ30lIEZ1bmRlZGA7XG4gICAgdGhpcy5kZXNjTGlnaHRob3VzZS50ZXh0Q29udGVudCA9IHJvdW5kLnVubG9ja0xpZ2h0aG91c2VcbiAgICAgID8gJ0Z1bmQgdGhlIGJlYWNvbiB2aWEgc2hhcmVkIGhhcmJvciBsZXZ5IHNvIHNoaXBzIG5ldmVyIGZyZWUtcmlkZSBvciBjcmFzaC4nXG4gICAgICA6ICdVbmxvY2tzIGluIFJvdW5kIDIgXHUyMDE0IHN0b3BzIGZyZWUtcmlkaW5nIHNvIHNoaXBzIG5ldmVyIGNyYXNoLic7XG4gICAgdGhpcy5tZXRhTGlnaHRob3VzZUNvc3QudGV4dENvbnRlbnQgPSBgQ29zdDogLSQke3RoaXMuc25hcHNob3QubGlnaHRob3VzZUNvc3R9YDtcblxuICAgIC8vIFBvbGljeSAzOiBDbGluaWNcbiAgICB0aGlzLmJsb2NrQ2xpbmljLmNsYXNzTGlzdC50b2dnbGUoJ2xvY2tlZCcsICFyb3VuZC51bmxvY2tDbGluaWMpO1xuICAgIHRoaXMubGJsQ2xpbmljVmFsLnRleHRDb250ZW50ID0gYCQke3RoaXMucG9saWN5LmNsaW5pY1JlYmF0ZX0gcmViYXRlYDtcbiAgICB0aGlzLmRlc2NDbGluaWMudGV4dENvbnRlbnQgPSByb3VuZC51bmxvY2tDbGluaWNcbiAgICAgID8gJ0Nhc2ggcmViYXRlcyBlbmNvdXJhZ2UgdmFjY2luZXMgJiBjbGFzc2VzLCBzcHJlYWRpbmcgaGVyZCBiZW5lZml0cyB0byBuZWlnaGJvcnMuJ1xuICAgICAgOiAnVW5sb2NrcyBpbiBSb3VuZCAzIFx1MjAxNCBjYXNoIHJlYmF0ZXMgYm9vc3QgdmFjY2luZXMgJiBlZHVjYXRpb24uJztcbiAgICB0aGlzLm1ldGFDbGluaWNDb3N0LnRleHRDb250ZW50ID0gYENvc3Q6IC0kJHt0aGlzLnNuYXBzaG90LmNsaW5pY0Nvc3R9YDtcblxuICAgIC8vIFNjYWxlIHN0YXR1c1xuICAgIGlmICh0aGlzLnNuYXBzaG90LmlzQmFsYW5jZWQpIHtcbiAgICAgIHRoaXMuc2NhbGVTdGF0dXMudGV4dENvbnRlbnQgPSAnRXF1aWxpYnJpdW0gUmVhY2hlZCEnO1xuICAgICAgdGhpcy5zY2FsZVN0YXR1cy5zdHlsZS5jb2xvciA9ICcjMzRkMzk5JztcbiAgICAgIHRoaXMuc2NhbGVIaW50LnRleHRDb250ZW50ID0gJ1ByaXZhdGUgJiBTb2NpYWwgY3VydmVzIGFsaWduZWQnO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zbmFwc2hvdC5iYWxhbmNlVGlsdCA+IDAuMTUpIHtcbiAgICAgIHRoaXMuc2NhbGVTdGF0dXMudGV4dENvbnRlbnQgPSAnVG9vIE11Y2ggU21va2UnO1xuICAgICAgdGhpcy5zY2FsZVN0YXR1cy5zdHlsZS5jb2xvciA9ICcjZmI3MTg1JztcbiAgICAgIHRoaXMuc2NhbGVIaW50LnRleHRDb250ZW50ID0gJ1JhaXNlIFBvbGx1dGlvbiBGZWUgb3IgdGlnaHRlbiBDYXAnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNjYWxlU3RhdHVzLnRleHRDb250ZW50ID0gJ1VuZGVyLVByb3ZpZGVkJztcbiAgICAgIHRoaXMuc2NhbGVTdGF0dXMuc3R5bGUuY29sb3IgPSAnI2ZiYmYyNCc7XG4gICAgICB0aGlzLnNjYWxlSGludC50ZXh0Q29udGVudCA9IHJvdW5kLnVubG9ja0NsaW5pY1xuICAgICAgICA/ICdDaGVjayBMaWdodGhvdXNlIGZ1bmRpbmcgb3IgQ2xpbmljIHJlYmF0ZSdcbiAgICAgICAgOiByb3VuZC51bmxvY2tMaWdodGhvdXNlXG4gICAgICAgID8gJ0Z1bmQgdGhlIExpZ2h0aG91c2Ugb3IgZWFzZSBvdmVyLXRheGluZydcbiAgICAgICAgOiAnVGF4IGlzIHRvbyBoaWdoIFx1MjAxNCBlYXNlIGl0IHNsaWdodGx5JztcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZUhvbGRCYXIoKTtcbiAgICByZW5kZXJDdXJ2ZUNoYXJ0KHRoaXMuY3VydmVDYW52YXMsIHRoaXMuYWN0aXZlVGFiLCB0aGlzLnNuYXBzaG90LCByb3VuZCwgdGhpcy5jaGFydFRpbWUpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uUG9saWN5Q2hhbmdlZCh0aGlzLnBvbGljeSwgdGhpcy5zbmFwc2hvdCwgcm91bmQpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRNZXRyaWModmFsRWw6IEhUTUxFbGVtZW50LCBiYXJFbDogSFRNTEVsZW1lbnQsIHZhbHVlOiBudW1iZXIsIGdvb2RUaHJlc2g6IG51bWJlcik6IHZvaWQge1xuICAgIHZhbEVsLnRleHRDb250ZW50ID0gYCR7dmFsdWV9JWA7XG4gICAgYmFyRWwuc3R5bGUud2lkdGggPSBgJHt2YWx1ZX0lYDtcbiAgICBjb25zdCBjb2xvciA9IHZhbHVlID49IGdvb2RUaHJlc2ggPyAnIzM0ZDM5OScgOiB2YWx1ZSA+PSA2MCA/ICcjZmJiZjI0JyA6ICcjZmI3MTg1JztcbiAgICB2YWxFbC5zdHlsZS5jb2xvciA9IGNvbG9yO1xuICAgIGJhckVsLnN0eWxlLmJhY2tncm91bmRDb2xvciA9IGNvbG9yO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIb2xkQmFyKCk6IHZvaWQge1xuICAgIGNvbnN0IHJvdW5kID0gdGhpcy5nZXRDdXJyZW50Um91bmQoKTtcbiAgICBjb25zdCBwY3QgPSBNYXRoLm1pbigxMDAsICh0aGlzLmhvbGRUaW1lciAvIHJvdW5kLmhvbGREdXJhdGlvblNlYykgKiAxMDApO1xuICAgIHRoaXMuaHVkSG9sZFRpbWVyLnRleHRDb250ZW50ID0gYCR7dGhpcy5ob2xkVGltZXIudG9GaXhlZCgxKX0gLyAke3JvdW5kLmhvbGREdXJhdGlvblNlYy50b0ZpeGVkKDEpfXNgO1xuICAgIHRoaXMuaHVkSG9sZEZpbGwuc3R5bGUud2lkdGggPSBgJHtwY3R9JWA7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0VHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbEluZGV4ID0gMDtcbiAgICB0aGlzLnJlbmRlclR1dG9yaWFsU3RlcCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbEluZGV4ICs9IDE7XG4gICAgaWYgKHRoaXMudHV0b3JpYWxJbmRleCA+PSBUVVRPUklBTF9TVEVQUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuZmluaXNoVHV0b3JpYWwoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yZW5kZXJUdXRvcmlhbFN0ZXAoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclR1dG9yaWFsU3RlcCgpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFySGlnaGxpZ2h0cygpO1xuICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1t0aGlzLnR1dG9yaWFsSW5kZXhdO1xuICAgIGlmICghc3RlcCkge1xuICAgICAgdGhpcy5maW5pc2hUdXRvcmlhbCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMudHV0U3RlcFRhZy50ZXh0Q29udGVudCA9IHN0ZXAudGFnO1xuICAgIHRoaXMudHV0VGV4dC50ZXh0Q29udGVudCA9IHN0ZXAudGV4dDtcbiAgICB0aGlzLmJ0blR1dE5leHQudGV4dENvbnRlbnQgPSB0aGlzLnR1dG9yaWFsSW5kZXggPT09IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDEgPyAnRG9uZScgOiAnTmV4dCc7XG4gICAgaWYgKHN0ZXAuaGlnaGxpZ2h0RWxlbWVudElkKSB7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChzdGVwLmhpZ2hsaWdodEVsZW1lbnRJZCk/LmNsYXNzTGlzdC5hZGQoJ2hpZ2hsaWdodC1wdWxzZScpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhckhpZ2hsaWdodHMoKTtcbiAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudHV0b3JpYWxJbmRleCA9IC0xO1xuICAgIGlmICghdGhpcy5zYXZlRGF0YS50dXRvcmlhbERvbmUpIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEudHV0b3JpYWxEb25lID0gdHJ1ZTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2F2ZVByb2dyZXNzKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckhpZ2hsaWdodHMoKTogdm9pZCB7XG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgnLmhpZ2hsaWdodC1wdWxzZScpLmZvckVhY2goKGVsKSA9PiBlbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWdobGlnaHQtcHVsc2UnKSk7XG4gIH1cblxuICBwcml2YXRlIG1heWJlVHJpZ2dlckNvbmNlcHQoY29uY2VwdElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zYXZlRGF0YS5zZWVuQ29uY2VwdHMuaW5jbHVkZXMoY29uY2VwdElkKSkgcmV0dXJuO1xuICAgIHRoaXMuY29uY2VwdFF1ZXVlLnB1c2goY29uY2VwdElkKTtcbiAgICBpZiAodGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgdGhpcy5zaG93TmV4dFF1ZXVlZENvbmNlcHQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dOZXh0UXVldWVkQ29uY2VwdCgpOiB2b2lkIHtcbiAgICBjb25zdCBuZXh0SWQgPSB0aGlzLmNvbmNlcHRRdWV1ZS5zaGlmdCgpO1xuICAgIGlmICghbmV4dElkKSB7XG4gICAgICB0aGlzLnVpUm9vdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUGF1c2VDaGFuZ2VkKGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgY2FyZCA9IENPTkNFUFRTW25leHRJZF07XG4gICAgaWYgKCFjYXJkKSByZXR1cm47XG4gICAgaWYgKCF0aGlzLnNhdmVEYXRhLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhuZXh0SWQpKSB7XG4gICAgICB0aGlzLnNhdmVEYXRhLnNlZW5Db25jZXB0cy5wdXNoKG5leHRJZCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblNhdmVQcm9ncmVzcygpO1xuICAgIH1cbiAgICB0aGlzLmNvbmNlcHRLaWNrZXIudGV4dENvbnRlbnQgPSBjYXJkLmtpY2tlcjtcbiAgICB0aGlzLmNvbmNlcHRUaXRsZS50ZXh0Q29udGVudCA9IGNhcmQudGl0bGU7XG4gICAgdGhpcy5jb25jZXB0Qm9keS50ZXh0Q29udGVudCA9IGNhcmQuYm9keTtcbiAgICB0aGlzLmNvbmNlcHRSZWFsd29ybGQudGV4dENvbnRlbnQgPSBjYXJkLnJlYWxXb3JsZDtcbiAgICB0aGlzLnVpUm9vdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblBhdXNlQ2hhbmdlZCh0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9wdWxhdGVHbG9zc2FyeSgpOiB2b2lkIHtcbiAgICB0aGlzLmdsb3NzYXJ5TGlzdC5pbm5lckhUTUwgPSAnJztcbiAgICBPYmplY3QudmFsdWVzKENPTkNFUFRTKS5mb3JFYWNoKChjKSA9PiB7XG4gICAgICBjb25zdCBkaXYgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGRpdi5jbGFzc05hbWUgPSAnZ2xvc3NhcnktaXRlbSc7XG4gICAgICBkaXYuaW5uZXJIVE1MID0gYDxoMz4ke2MudGl0bGV9PC9oMz48cD4ke2MuYm9keX08L3A+YDtcbiAgICAgIHRoaXMuZ2xvc3NhcnlMaXN0LmFwcGVuZENoaWxkKGRpdik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNNdXRlTGFiZWxzKCk6IHZvaWQge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gICAgdGhpcy5idG5UaXRsZU11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdTb3VuZDogT2ZmJyA6ICdTb3VuZDogT24nO1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ011dGVkJyA6ICdTRlgnO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQzREbkIsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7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UUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxPQUFPLENBQUMsV0FBVztBQUFBLElBQ3JCO0FBRUEsVUFBTSxPQUFPLElBQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07QUFHbkMsU0FBSyxPQUFPLEtBQUssZUFBQUEsUUFBTyxLQUFLLE9BQU8sT0FBTyxNQUFNO0FBQy9DLGtCQUFZLFVBQVUsSUFBSSxVQUFVLElBQUksUUFBUSxPQUFPLENBQUMsQ0FBQztBQUFBLElBQzNELENBQUM7QUFFRCxxQkFBaUIsTUFBTSxVQUFVLEVBQUUsS0FBSyxVQUFVLFlBQVksSUFBTSxDQUFDO0FBR3JFLFdBQU8sT0FBTztBQUFBLE1BQ1osSUFBSSxRQUFRO0FBQ1YsZUFBTztBQUFBLFVBQ0wsUUFBUSxJQUFJO0FBQUEsVUFDWixPQUFPLElBQUk7QUFBQSxVQUNYLE9BQU87QUFBQSxVQUNQLFlBQVksSUFBSTtBQUFBLFVBQ2hCLFNBQVMsSUFBSSxTQUFTO0FBQUEsVUFDdEIsWUFBWSxJQUFJLFNBQVM7QUFBQSxVQUN6QixjQUFjLElBQUksU0FBUztBQUFBLFVBQzNCLGlCQUFpQixJQUFJLFNBQVM7QUFBQSxVQUM5QixXQUFXLE9BQU8sSUFBSSxVQUFVLFFBQVEsQ0FBQyxDQUFDO0FBQUEsVUFDMUMsUUFBUSxFQUFFLEdBQUcsSUFBSSxPQUFPO0FBQUEsVUFDeEIsUUFBUSxFQUFFLEdBQUcsTUFBTSxHQUFHLElBQUk7QUFBQSxRQUM1QjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssS0FBSyxXQUFXLElBQUksR0FBRyxDQUFDO0FBQ3ZELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixzQkFBWSxRQUFRLEVBQUU7QUFBQSxRQUN4QjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQVE7QUFDTixvQkFBWSxVQUFVLElBQUk7QUFBQSxNQUM1QjtBQUFBLE1BQ0EsU0FBUztBQUNQLG9CQUFZLFVBQVUsS0FBSztBQUFBLE1BQzdCO0FBQUEsTUFDQSxVQUFVLFNBQStCO0FBQ3ZDLFlBQUksc0JBQXNCLE9BQU87QUFBQSxNQUNuQztBQUFBLE1BQ0EsV0FBVyxPQUFlO0FBQ3hCLFlBQUksV0FBVyxPQUFPLEtBQUs7QUFBQSxNQUM3QjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsT0FBSyxVQUFVOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
