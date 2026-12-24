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

  // src/audioManager.ts
  var HarborAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.38,
        sfxVolume: 0.72,
        muteStorageKey: "comparative_advantage_harbor_mute",
        defaultSfxMinGapMs: 50
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/harbor_theme.mp3",
        click: "assets/audio/sfx_click.wav",
        trade: "assets/audio/sfx_trade.wav",
        stamp: "assets/audio/sfx_stamp.wav",
        horn: "assets/audio/sfx_horn.wav",
        alert: "assets/audio/sfx_alert.wav",
        victory: "assets/audio/sfx_victory.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
      }
    }
    play(key, opts) {
      this.audio.unlock();
      this.audio.playSfx(key, opts);
    }
    toggleMute() {
      const next = this.audio.toggleMute();
      return next;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/econ.ts
  var QUARTERS = [
    {
      number: 1,
      name: "Quarter 1: First Trade Route",
      subtitle: "Discover Comparative Advantage & Win-Win Exchange",
      goalShipments: 4,
      tradeVolumeLaptops: 6,
      islandA: {
        id: "A",
        name: "Techhaven",
        subtitle: "Absolute Advantage in Both",
        maxLaptops: 40,
        maxCoffee: 40,
        soloLaptops: 20,
        soloCoffee: 20,
        specFocus: 0.7,
        accentColor: "#1f7a8c"
      },
      islandB: {
        id: "B",
        name: "Beanbay",
        subtitle: "Rich Coffee Terraces",
        maxLaptops: 10,
        maxCoffee: 20,
        soloLaptops: 5,
        soloCoffee: 10,
        specFocus: 1,
        accentColor: "#c85a32"
      },
      initialRate: 1.5,
      initialTariff: 0,
      tariffEvents: [],
      conceptId: "ppf_intro"
    },
    {
      number: 2,
      name: "Quarter 2: First Tariff Spike!",
      subtitle: "Adjust your exchange rate when port customs strike",
      goalShipments: 5,
      tradeVolumeLaptops: 6,
      islandA: {
        id: "A",
        name: "Techhaven",
        subtitle: "Absolute Advantage in Both",
        maxLaptops: 40,
        maxCoffee: 40,
        soloLaptops: 20,
        soloCoffee: 20,
        specFocus: 0.7,
        accentColor: "#1f7a8c"
      },
      islandB: {
        id: "B",
        name: "Beanbay",
        subtitle: "Rich Coffee Terraces",
        maxLaptops: 10,
        maxCoffee: 20,
        soloLaptops: 5,
        soloCoffee: 10,
        specFocus: 1,
        accentColor: "#c85a32"
      },
      initialRate: 1.75,
      initialTariff: 0,
      tariffEvents: [
        {
          triggerTime: 5.5,
          tariffCoffeePerLaptop: 0.45,
          title: "Tariff Spike: +0.45 \u2615/Laptop!",
          headline: "Beanbay Port Authority imposes an import tariff!",
          explanation: "Every Laptop shipped now carries a 0.45 \u2615 customs fee. That shrinks the win-win window! Lower the Terms of Trade below 1.55 \u2615 so Beanbay still beats its 2.0 \u2615 solo cost."
        }
      ],
      conceptId: "tariff_intro"
    },
    {
      number: 3,
      name: "Quarter 3: Roastery Boom",
      subtitle: "Beanbay expands coffee output \u2014 recalculate opportunity costs!",
      goalShipments: 5,
      tradeVolumeLaptops: 7,
      islandA: {
        id: "A",
        name: "Techhaven",
        subtitle: "Solar Laptop Studio",
        maxLaptops: 44,
        maxCoffee: 44,
        soloLaptops: 22,
        soloCoffee: 22,
        specFocus: 0.7,
        accentColor: "#1f7a8c"
      },
      islandB: {
        id: "B",
        name: "Beanbay",
        subtitle: "Upgraded Coffee Hills",
        maxLaptops: 10,
        maxCoffee: 30,
        soloLaptops: 5,
        soloCoffee: 15,
        specFocus: 1,
        accentColor: "#c85a32"
      },
      initialRate: 2.55,
      initialTariff: 0.2,
      tariffEvents: [
        {
          triggerTime: 6,
          tariffCoffeePerLaptop: 0.7,
          title: "Customs Surge: +0.70 \u2615/Laptop!",
          headline: "A sudden trade barrier raises shipping duties to 0.70 \u2615!",
          explanation: "Beanbay\u2019s new solo cost is 3.0 \u2615 per Laptop. With a 0.70 \u2615 tariff, Beanbay can only pay up to 2.30 \u2615 before trade becomes a bad deal. Slide the rate inside the new win-win zone!"
        }
      ],
      conceptId: "productivity_shift"
    },
    {
      number: 4,
      name: "Quarter 4: Double Tariff Squeeze",
      subtitle: "Keep ships moving through back-to-back trade barriers",
      goalShipments: 6,
      tradeVolumeLaptops: 7,
      islandA: {
        id: "A",
        name: "Techhaven",
        subtitle: "High-Speed Chip Lab",
        maxLaptops: 50,
        maxCoffee: 40,
        soloLaptops: 25,
        soloCoffee: 20,
        specFocus: 0.7,
        accentColor: "#1f7a8c"
      },
      islandB: {
        id: "B",
        name: "Beanbay",
        subtitle: "Heritage Bean Estates",
        maxLaptops: 12,
        maxCoffee: 24,
        soloLaptops: 6,
        soloCoffee: 12,
        specFocus: 1,
        accentColor: "#c85a32"
      },
      initialRate: 1.65,
      initialTariff: 0.2,
      tariffEvents: [
        {
          triggerTime: 4.5,
          tariffCoffeePerLaptop: 0.6,
          title: "Tariff Spike: +0.60 \u2615/Laptop!",
          headline: "Harbor customs jump to 0.60 \u2615 per Laptop!",
          explanation: "Techhaven makes 1 Laptop for just 0.80 \u2615 now, while Beanbay\u2019s cost is 2.00 \u2615. With a 0.60 \u2615 tariff, keep the rate between 0.80 and 1.40 \u2615!"
        },
        {
          triggerTime: 11.5,
          tariffCoffeePerLaptop: 0.85,
          title: "Heavy Tariff: +0.85 \u2615/Laptop!",
          headline: "Emergency trade barrier! Tariff spikes to 0.85 \u2615!",
          explanation: "The win-win corridor just narrowed to 0.80 \u2013 1.15 \u2615! Precision economist skills required to keep both islands above their PPF ceilings."
        }
      ]
    },
    {
      number: 5,
      name: "Quarter 5: Global Trade Summit",
      subtitle: "Master shifting frontiers and rapid tariff storms",
      goalShipments: 6,
      tradeVolumeLaptops: 8,
      islandA: {
        id: "A",
        name: "Techhaven",
        subtitle: "Next-Gen Laptop Hub",
        maxLaptops: 60,
        maxCoffee: 45,
        soloLaptops: 30,
        soloCoffee: 22.5,
        specFocus: 0.68,
        accentColor: "#1f7a8c"
      },
      islandB: {
        id: "B",
        name: "Beanbay",
        subtitle: "Grand Roastery Co-op",
        maxLaptops: 12,
        maxCoffee: 30,
        soloLaptops: 6,
        soloCoffee: 15,
        specFocus: 1,
        accentColor: "#c85a32"
      },
      initialRate: 2.1,
      initialTariff: 0.3,
      tariffEvents: [
        {
          triggerTime: 5,
          tariffCoffeePerLaptop: 0.9,
          title: "Summit Tariff: +0.90 \u2615/Laptop!",
          headline: "Trade dispute slaps a 0.90 \u2615 tariff on laptop freighters!",
          explanation: "Techhaven\u2019s opportunity cost is 0.75 \u2615 and Beanbay\u2019s is 2.50 \u2615. Adjust the rate below 1.60 \u2615 so Beanbay still wins after paying customs!"
        },
        {
          triggerTime: 12,
          tariffCoffeePerLaptop: 1.25,
          title: "Peak Tariff Storm: +1.25 \u2615/Laptop!",
          headline: "Customs duties soar to 1.25 \u2615 per Laptop!",
          explanation: "Only rates between 0.75 \u2615 and 1.25 \u2615 keep both islands thriving beyond their solo frontiers. Steer into the golden zone!"
        }
      ]
    }
  ];
  var GLOSSARY_TERMS = [
    {
      id: "opportunity_cost",
      term: "Opportunity Cost",
      badge: "Core Rule",
      simpleDef: "What you give up to make or choose something else. Time and workers can only do one job at a time!",
      harborExample: "On Techhaven, making 1 Laptop means giving up 1 Coffee. On Beanbay, making 1 Laptop means giving up 2 Coffee.",
      realWorldLink: "If you spend 1 hour studying math instead of practicing guitar, your opportunity cost is 1 hour of guitar practice."
    },
    {
      id: "absolute_advantage",
      term: "Absolute Advantage",
      badge: "Productivity",
      simpleDef: "Being able to produce MORE of a good than someone else using the same amount of time or resources.",
      harborExample: "Techhaven has an Absolute Advantage in BOTH Laptops (40 vs 10) and Coffee (40 vs 20) \u2014 yet it STILL gains from trading with Beanbay!",
      realWorldLink: "A star chef might chop vegetables faster than a helper, but still saves time by letting the helper chop while the chef cooks."
    },
    {
      id: "comparative_advantage",
      term: "Comparative Advantage",
      badge: "Win-Win Secret",
      simpleDef: "Being able to produce a good at a LOWER opportunity cost than your trading partner.",
      harborExample: "Techhaven gives up only 1 Coffee per Laptop (vs Beanbay\u2019s 2 Coffee), so Techhaven has Comparative Advantage in Laptops. Beanbay gives up only 0.5 Laptops per Coffee (vs Techhaven\u2019s 1 Laptop), so Beanbay has Comparative Advantage in Coffee!",
      realWorldLink: "Countries export goods they make at lower opportunity cost and import goods that would be costly to make at home."
    },
    {
      id: "ppf",
      term: "PPF Curve (Production Possibilities Frontier)",
      badge: "Chart",
      simpleDef: "A line showing the maximum combination of two goods an island can make on its own without trade.",
      harborExample: "Points ON the line use all workers efficiently. Trade lets both islands reach golden points OUTSIDE their PPF line \u2014 impossible to reach alone!",
      realWorldLink: "Economists use PPF curves to measure a country\u2019s productive limits and see how trade or new technology expands prosperity."
    },
    {
      id: "specialization",
      term: "Specialization",
      badge: "Strategy",
      simpleDef: "Focusing your workers and factories on the good where you have a Comparative Advantage, then trading for the other good.",
      harborExample: "When Techhaven focuses on Laptops and Beanbay focuses on Coffee, total world goods jump above what both islands could make solo!",
      realWorldLink: "Instead of every family sewing clothes, farming food, and building phones, people specialize in careers and trade with money."
    },
    {
      id: "terms_of_trade",
      term: "Terms of Trade",
      badge: "Exchange Rate",
      simpleDef: "The agreed swap ratio between two goods \u2014 how many units of one good trade for one unit of the other.",
      harborExample: "For both islands to win, the price of 1 Laptop must sit BETWEEN their two opportunity costs (e.g., between 1.0 and 2.0 Coffee).",
      realWorldLink: "International commodity prices and trade agreements determine whether both trading partners benefit from an exchange."
    },
    {
      id: "tariff",
      term: "Tariff (Trade Barrier)",
      badge: "Disruption",
      simpleDef: "A government tax charged on imported goods crossing a border or harbor.",
      harborExample: "When a 0.5 \u2615 Tariff hits, Beanbay pays the trade rate PLUS 0.5 \u2615 customs tax. If the total exceeds Beanbay\u2019s solo cost, ships stall with a red TARIFF HIT stamp!",
      realWorldLink: "Tariffs raise prices for buyers and shrink the range of mutually beneficial trades, sometimes stalling global supply chains."
    },
    {
      id: "gains_from_trade",
      term: "Gains from Trade",
      badge: "Outcome",
      simpleDef: "The extra goods each partner enjoys after specializing and trading compared to producing everything alone.",
      harborExample: "Both Techhaven and Beanbay end up with MORE Laptops AND MORE Coffee than their solo ceilings!",
      realWorldLink: "Voluntary, fair trade is not a zero-sum game \u2014 both sides can come out ahead when specialization lowers opportunity costs."
    }
  ];
  var CONCEPT_POPUPS = {
    ppf_intro: {
      id: "ppf_intro",
      title: "Welcome to the PPF Curve!",
      badge: "New Concept",
      body: "Each island\u2019s Production Possibilities Frontier (PPF) shows the most Laptops and Coffee it can make alone. Even though Techhaven can make more of BOTH goods, specializing by lowest opportunity cost and trading lets BOTH islands consume OUTSIDE their solo curves!",
      tip: "Compare the Opportunity Cost badges under each chart to see who makes each good more cheaply."
    },
    tariff_intro: {
      id: "tariff_intro",
      title: "Watch Out for Tariff Spikes!",
      badge: "Trade Barrier",
      body: "A Tariff is a customs tax on imported cargo. When a tariff hits, the importing island pays the exchange rate PLUS the tariff fee. If that total beats their own solo cost, cargo ships stall with a red TARIFF HIT stamp!",
      tip: "Keep your eye on the red Tariff Wedge on the Terms of Trade bar and slide the rate back into the green Win-Win zone."
    },
    productivity_shift: {
      id: "productivity_shift",
      title: "Shifting Production Frontiers!",
      badge: "Real-World Economics",
      body: "Beanbay just upgraded its coffee terraces! Its PPF curve expanded outward, changing its opportunity cost from 2.0 \u2615 to 3.0 \u2615 per Laptop. In real economies, new technology constantly shifts comparative advantage and win-win trade prices.",
      tip: "Check the updated Opportunity Cost badges whenever an island upgrades its capacity."
    }
  };
  function getOpportunityCosts(island) {
    return {
      ocLaptopInCoffee: island.maxCoffee / island.maxLaptops,
      ocCoffeeInLaptops: island.maxLaptops / island.maxCoffee
    };
  }
  function getProductionPoint(island, spec) {
    if (spec === "solo") {
      return { laptops: island.soloLaptops, coffee: island.soloCoffee };
    }
    if (spec === "laptops") {
      const laptops2 = Number((island.maxLaptops * island.specFocus).toFixed(2));
      const coffee2 = Number((island.maxCoffee * (1 - island.specFocus)).toFixed(2));
      return { laptops: laptops2, coffee: coffee2 };
    }
    const coffee = Number((island.maxCoffee * island.specFocus).toFixed(2));
    const laptops = Number((island.maxLaptops * (1 - island.specFocus)).toFixed(2));
    return { laptops, coffee };
  }
  function evaluateTrade(quarter, specA, specB, rate, tariff) {
    const { islandA, islandB, tradeVolumeLaptops } = quarter;
    const ocA = getOpportunityCosts(islandA);
    const ocB = getOpportunityCosts(islandB);
    const prodA = getProductionPoint(islandA, specA);
    const prodB = getProductionPoint(islandB, specB);
    const effectiveRateA = rate;
    const effectiveRateB = rate + tariff;
    const margin = 0.02;
    const winMin = Number((ocA.ocLaptopInCoffee + margin).toFixed(2));
    const winMax = Number((ocB.ocLaptopInCoffee - tariff - margin).toFixed(2));
    const tariffImpossible = winMin >= winMax;
    let status = "win_win";
    let canShip = false;
    let statusLabel = "Win-Win Trade!";
    let statusHint = "Both islands consume BEYOND their solo PPF limits!";
    let consAL = prodA.laptops;
    let consAC = prodA.coffee;
    let consBL = prodB.laptops;
    let consBC = prodB.coffee;
    if (specA === "solo" || specB === "solo") {
      status = "no_specialization";
      statusLabel = "Solo Production";
      statusHint = "Specialize both islands to unlock trade routes!";
    } else if (specA === specB) {
      status = "same_specialization";
      statusLabel = "Same Specialty";
      statusHint = "Both islands picked the same good! Pick complementary specialties.";
    } else if (specA === "coffee" && specB === "laptops") {
      status = "wrong_specialization";
      statusLabel = "Wrong Comparative Advantage";
      statusHint = `Techhaven has lower cost in Laptops (${ocA.ocLaptopInCoffee.toFixed(2)}\u2615 vs ${ocB.ocLaptopInCoffee.toFixed(2)}\u2615). Swap specialties!`;
    } else {
      const q = tradeVolumeLaptops;
      const coffeeReceivedByA = q * effectiveRateA;
      const coffeePaidByB = q * effectiveRateB;
      consAL = prodA.laptops - q;
      consAC = prodA.coffee + coffeeReceivedByA;
      consBL = prodB.laptops + q;
      consBC = Math.max(0, prodB.coffee - coffeePaidByB);
      const aWins = effectiveRateA > ocA.ocLaptopInCoffee + 5e-3;
      const bWins = effectiveRateB < ocB.ocLaptopInCoffee - 5e-3;
      const bWouldWinWithoutTariff = rate < ocB.ocLaptopInCoffee - 5e-3;
      if (aWins && bWins) {
        status = "win_win";
        canShip = true;
        statusLabel = "Win-Win Route Active!";
        statusHint = `Both islands beat their solo ceilings! (${rate.toFixed(2)} \u2615/\u{1F4BB}${tariff > 0 ? `, +${tariff.toFixed(2)} tariff` : ""})`;
      } else if (!bWins && bWouldWinWithoutTariff && tariff > 0) {
        status = "tariff_blocked";
        canShip = false;
        statusLabel = "TARIFF HIT \u2014 Stalled!";
        statusHint = `With +${tariff.toFixed(2)} \u2615 tariff, Beanbay pays ${effectiveRateB.toFixed(2)} \u2615 (> ${ocB.ocLaptopInCoffee.toFixed(2)} \u2615 solo cost). Lower rate below ${(ocB.ocLaptopInCoffee - tariff).toFixed(2)} \u2615!`;
      } else if (!aWins) {
        status = "unfair_to_a";
        canShip = false;
        statusLabel = "Unfair to Techhaven";
        statusHint = `Techhaven won't sell Laptops for ${rate.toFixed(2)} \u2615 (its solo cost is ${ocA.ocLaptopInCoffee.toFixed(2)} \u2615). Raise the rate!`;
      } else {
        status = "unfair_to_b";
        canShip = false;
        statusLabel = "Unfair to Beanbay";
        statusHint = `Beanbay won't pay ${effectiveRateB.toFixed(2)} \u2615 per Laptop (its solo cost is ${ocB.ocLaptopInCoffee.toFixed(2)} \u2615). Lower the rate!`;
      }
    }
    const buildResult = (island, oc, prod, cL, cC) => {
      const finalL = canShip ? cL : prod.laptops;
      const finalC = canShip ? cC : prod.coffee;
      const ppfEquiv = finalL * oc.ocLaptopInCoffee + finalC;
      const ppfExpansionPct = Number(((ppfEquiv - island.maxCoffee) / island.maxCoffee * 100).toFixed(1));
      return {
        producedLaptops: Number(prod.laptops.toFixed(1)),
        producedCoffee: Number(prod.coffee.toFixed(1)),
        consumedLaptops: Number(finalL.toFixed(1)),
        consumedCoffee: Number(finalC.toFixed(1)),
        soloLaptops: island.soloLaptops,
        soloCoffee: island.soloCoffee,
        gainLaptops: Number((finalL - island.soloLaptops).toFixed(1)),
        gainCoffee: Number((finalC - island.soloCoffee).toFixed(1)),
        ppfExpansionPct,
        isGaining: canShip && ppfExpansionPct > 0.2,
        ocLaptopInCoffee: Number(oc.ocLaptopInCoffee.toFixed(2)),
        ocCoffeeInLaptops: Number(oc.ocCoffeeInLaptops.toFixed(2))
      };
    };
    const resA = buildResult(islandA, ocA, prodA, consAL, consAC);
    const resB = buildResult(islandB, ocB, prodB, consBL, consBC);
    const totalBonusGoods = canShip ? Number(
      (Math.max(0, resA.gainLaptops) + Math.max(0, resA.gainCoffee) + Math.max(0, resB.gainLaptops) + Math.max(0, resB.gainCoffee)).toFixed(1)
    ) : 0;
    return {
      status,
      canShip,
      statusLabel,
      statusHint,
      rate,
      tariff,
      effectiveRateA: Number(effectiveRateA.toFixed(2)),
      effectiveRateB: Number(effectiveRateB.toFixed(2)),
      winMin,
      winMax,
      tariffImpossible,
      islandA: resA,
      islandB: resB,
      totalBonusGoods
    };
  }

  // src/harborCanvas.ts
  var HarborCanvas = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    imgTechhaven = null;
    imgBeanbay = null;
    imgShipLaptops = null;
    imgShipCoffee = null;
    time = 0;
    shakeTime = 0;
    shakeIntensity = 0;
    ships = [];
    popups = [];
    clouds = [];
    gulls = [];
    nextShipId = 1;
    spawnTimer = 0;
    /** Visible harbor vertical band (pixels from top & bottom reserved for HUD/deck) */
    topInset = 64;
    bottomInset = 240;
    onShipmentDelivered = null;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not acquire 2D context for harbor canvas");
      this.ctx = ctx;
      for (let i = 0; i < 5; i++) {
        this.clouds.push({
          x: (i * 0.23 + 0.08) % 1,
          y: 0.06 + i % 3 * 0.055,
          scale: 0.75 + i % 3 * 0.22,
          speed: 8e-3 + i % 2 * 4e-3
        });
      }
      for (let i = 0; i < 4; i++) {
        this.gulls.push({
          x: 0.2 + i * 0.2,
          y: 0.18 + i % 2 * 0.09,
          vx: (i % 2 === 0 ? 1 : -1) * (0.025 + i * 5e-3),
          phase: i * 1.4,
          scale: 0.75 + i % 2 * 0.2
        });
      }
      this.loadSprites();
      this.seedInitialShips();
    }
    loadSprites() {
      const load = (src, assign) => {
        const img = new Image();
        img.onload = () => assign(img);
        img.src = src;
      };
      load("assets/sprites/island_techhaven.png", (img) => this.imgTechhaven = img);
      load("assets/sprites/island_beanbay.png", (img) => this.imgBeanbay = img);
      load("assets/sprites/ship_laptops.png", (img) => this.imgShipLaptops = img);
      load("assets/sprites/ship_coffee.png", (img) => this.imgShipCoffee = img);
    }
    setInsets(topPx, bottomPx) {
      this.topInset = topPx;
      this.bottomInset = bottomPx;
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      this.width = Math.max(320, rect.width || window.innerWidth);
      this.height = Math.max(240, rect.height || window.innerHeight);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
    }
    seedInitialShips() {
      this.ships = [
        {
          id: this.nextShipId++,
          direction: "AtoB",
          progress: 0.28,
          speed: 0.145,
          laneOffset: -22,
          stalled: false,
          stampAge: -1,
          stampText: "TARIFF HIT!",
          stampAngle: -0.18
        },
        {
          id: this.nextShipId++,
          direction: "BtoA",
          progress: 0.34,
          speed: 0.145,
          laneOffset: 24,
          stalled: false,
          stampAge: -1,
          stampText: "TARIFF HIT!",
          stampAngle: 0.16
        }
      ];
    }
    triggerTariffStamp(label = "TARIFF HIT!") {
      this.shakeTime = 0.42;
      this.shakeIntensity = 7;
      if (this.ships.length === 0) {
        this.seedInitialShips();
      }
      for (const s of this.ships) {
        s.stalled = true;
        s.stampAge = 0;
        s.stampText = label;
        s.stampAngle = s.direction === "AtoB" ? -0.17 : 0.15;
      }
    }
    clearTariffStamps() {
      for (const s of this.ships) {
        s.stalled = false;
        s.stampAge = -1;
      }
    }
    addPopup(normX, normY, text, color) {
      this.popups.push({
        x: normX,
        y: normY,
        text,
        color,
        age: 0,
        maxAge: 1.7
      });
    }
    update(dt, isTitleDemo, evaluation) {
      this.time += dt;
      if (this.shakeTime > 0) {
        this.shakeTime = Math.max(0, this.shakeTime - dt);
      }
      for (const c of this.clouds) {
        c.x = (c.x + c.speed * dt) % 1.25;
      }
      for (const g of this.gulls) {
        g.x += g.vx * dt;
        g.phase += dt * 5.2;
        if (g.x > 1.1) g.x = -0.1;
        if (g.x < -0.1) g.x = 1.1;
      }
      for (let i = this.popups.length - 1; i >= 0; i--) {
        this.popups[i].age += dt;
        if (this.popups[i].age >= this.popups[i].maxAge) {
          this.popups.splice(i, 1);
        }
      }
      const activeTrade = isTitleDemo || Boolean(evaluation?.canShip);
      const isBlockedByTariff = !isTitleDemo && evaluation !== null && (evaluation.status === "tariff_blocked" || evaluation.tariff > 0 && !evaluation.canShip && evaluation.status !== "no_specialization");
      if (activeTrade) {
        this.spawnTimer += dt;
        if (this.ships.length < 2 && this.spawnTimer > 1.6) {
          this.spawnTimer = 0;
          const hasAtoB = this.ships.some((s) => s.direction === "AtoB");
          const dir = hasAtoB ? "BtoA" : "AtoB";
          this.ships.push({
            id: this.nextShipId++,
            direction: dir,
            progress: 0.02,
            speed: 0.155,
            laneOffset: dir === "AtoB" ? -22 : 24,
            stalled: false,
            stampAge: -1,
            stampText: "TARIFF HIT!",
            stampAngle: dir === "AtoB" ? -0.17 : 0.15
          });
        }
        for (const s of this.ships) {
          s.stalled = false;
          s.stampAge = -1;
          s.progress += s.speed * dt;
          if (s.progress >= 1) {
            s.progress = 0.02;
            if (!isTitleDemo && evaluation) {
              if (s.direction === "AtoB") {
                this.addPopup(
                  0.81,
                  0.38,
                  `+${evaluation.islandB.gainLaptops > 0 ? evaluation.islandB.gainLaptops : 1} \u{1F4BB}`,
                  "#176b7c"
                );
              } else {
                this.addPopup(
                  0.19,
                  0.38,
                  `+${evaluation.islandA.gainCoffee > 0 ? evaluation.islandA.gainCoffee : 1} \u2615`,
                  "#b84c24"
                );
              }
              this.onShipmentDelivered?.(s.direction);
            }
          }
        }
      } else {
        for (const s of this.ships) {
          s.stalled = true;
          if (isBlockedByTariff) {
            if (s.stampAge < 0) s.stampAge = 0;
            s.stampAge += dt;
          } else {
            if (s.stampAge >= 0) {
              s.stampAge += dt;
            }
          }
        }
      }
    }
    render(quarter, evaluation, isTitleDemo) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      if (this.shakeTime > 0) {
        const mag = this.shakeIntensity * (this.shakeTime / 0.42);
        const sx = (Math.random() - 0.5) * 2 * mag;
        const sy = (Math.random() - 0.5) * 2 * mag;
        ctx.translate(sx, sy);
      }
      const skyH = Math.max(this.topInset + 24, h * 0.22);
      const skyGrad = ctx.createLinearGradient(0, 0, 0, skyH);
      skyGrad.addColorStop(0, "#f7e5c3");
      skyGrad.addColorStop(0.65, "#fcefd6");
      skyGrad.addColorStop(1, "#d7f0ee");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, skyH);
      const seaGrad = ctx.createLinearGradient(0, skyH - 8, 0, h);
      seaGrad.addColorStop(0, "#58b7bc");
      seaGrad.addColorStop(0.35, "#3b9ea6");
      seaGrad.addColorStop(1, "#226f7c");
      ctx.fillStyle = seaGrad;
      ctx.fillRect(0, skyH - 8, w, h - skyH + 8);
      ctx.strokeStyle = "rgba(255, 248, 228, 0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, skyH - 6);
      ctx.lineTo(w, skyH - 6);
      ctx.stroke();
      for (const c of this.clouds) {
        const cx = (c.x - 0.1) * w;
        const cy = c.y * h * 0.7 + this.topInset * 0.35;
        this.drawCloud(ctx, cx, cy, 34 * c.scale);
      }
      const harborTop = this.topInset;
      const harborBottom = Math.max(harborTop + 140, h - this.bottomInset);
      const harborMidY = (harborTop + harborBottom) * 0.52;
      const harborSpanH = harborBottom - harborTop;
      this.drawCompassWatermark(ctx, w * 0.5, harborMidY, Math.min(w * 0.14, harborSpanH * 0.36));
      this.drawWaveCrests(ctx, w, skyH + 14, harborBottom + 40);
      const isNarrow = w < 640;
      const islandSizeW = Math.min(w * (isNarrow ? 0.34 : 0.25), harborSpanH * 1.05, 310);
      const islandAX = isNarrow ? w * 0.18 : w * 0.165;
      const islandBX = isNarrow ? w * 0.82 : w * 0.835;
      const islandY = harborMidY + Math.min(18, harborSpanH * 0.04);
      const dockAX = islandAX + islandSizeW * 0.36;
      const dockBX = islandBX - islandSizeW * 0.36;
      const activeTrade = isTitleDemo || Boolean(evaluation?.canShip);
      this.drawTradeArcs(ctx, dockAX, dockBX, islandY, activeTrade, evaluation);
      this.drawIsland(
        ctx,
        this.imgTechhaven,
        islandAX,
        islandY,
        islandSizeW,
        quarter.islandA.name,
        isTitleDemo ? "Laptops & Coffee" : `Max ${quarter.islandA.maxLaptops}\u{1F4BB} / ${quarter.islandA.maxCoffee}\u2615`,
        "#1f7a8c",
        true
      );
      this.drawIsland(
        ctx,
        this.imgBeanbay,
        islandBX,
        islandY + 8,
        islandSizeW,
        quarter.islandB.name,
        isTitleDemo ? "Coffee Terraces" : `Max ${quarter.islandB.maxLaptops}\u{1F4BB} / ${quarter.islandB.maxCoffee}\u2615`,
        "#c85a32",
        false
      );
      const shipW = Math.max(58, Math.min(114, (dockBX - dockAX) * 0.24));
      for (const ship of this.ships) {
        const t = ship.direction === "AtoB" ? ship.progress : 1 - ship.progress;
        const sx = dockAX + (dockBX - dockAX) * t;
        const arcLift = Math.sin(ship.progress * Math.PI) * (ship.direction === "AtoB" ? -14 : 14);
        const bob = Math.sin(this.time * (ship.stalled ? 5.5 : 3.2) + ship.id * 2) * (ship.stalled ? 3.5 : 2.5);
        const sy = islandY + ship.laneOffset * (isNarrow ? 0.65 : 1) + arcLift + bob;
        this.drawShip(ctx, ship, sx, sy, shipW);
      }
      for (const g of this.gulls) {
        this.drawSeagull(ctx, g.x * w, g.y * skyH + this.topInset * 0.45, g.phase, g.scale);
      }
      for (const p of this.popups) {
        const alpha = Math.max(0, 1 - p.age / p.maxAge);
        const py = harborTop + p.y * harborSpanH - p.age * 36;
        const px = p.x * w;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = '700 18px "LilitaOne", sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineWidth = 4;
        ctx.strokeStyle = "#fff9ec";
        ctx.strokeText(p.text, px, py);
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, px, py);
        ctx.restore();
      }
      ctx.restore();
    }
    drawCloud(ctx, x, y, r) {
      ctx.save();
      ctx.fillStyle = "rgba(255, 250, 238, 0.72)";
      ctx.beginPath();
      ctx.arc(x, y, r * 0.55, 0, Math.PI * 2);
      ctx.arc(x + r * 0.48, y - r * 0.14, r * 0.65, 0, Math.PI * 2);
      ctx.arc(x + r * 1.05, y, r * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawSeagull(ctx, x, y, phase, scale) {
      const flap = Math.sin(phase) * 4 * scale;
      ctx.save();
      ctx.strokeStyle = "#2d4554";
      ctx.lineWidth = 1.8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x - 9 * scale, y + flap);
      ctx.quadraticCurveTo(x - 4 * scale, y - 4 * scale, x, y);
      ctx.quadraticCurveTo(x + 4 * scale, y - 4 * scale, x + 9 * scale, y + flap);
      ctx.stroke();
      ctx.restore();
    }
    drawCompassWatermark(ctx, cx, cy, radius) {
      if (radius < 24) return;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = "rgba(255, 248, 224, 0.16)";
      ctx.fillStyle = "rgba(255, 248, 224, 0.12)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.78, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.rotate(i * Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(0, -radius * 0.92);
        ctx.lineTo(radius * 0.14, -radius * 0.14);
        ctx.lineTo(0, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    drawWaveCrests(ctx, w, topY, bottomY) {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 250, 236, 0.25)";
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      const rows = 7;
      const span = Math.max(80, bottomY - topY);
      for (let r = 0; r < rows; r++) {
        const y = topY + span * (r + 0.5) / rows;
        const offset = (this.time * (14 + r % 3 * 6) + r * 95) % 160;
        for (let x = -160 + offset; x < w + 80; x += 160) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo(x + 14, y - 4, x + 28, y);
          ctx.quadraticCurveTo(x + 42, y + 4, x + 56, y);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    drawTradeArcs(ctx, x1, x2, y, activeTrade, evaluation) {
      if (x2 <= x1 + 20) return;
      ctx.save();
      const isTariffBlocked = evaluation?.status === "tariff_blocked";
      ctx.strokeStyle = activeTrade ? "rgba(255, 240, 190, 0.75)" : isTariffBlocked ? "rgba(220, 48, 48, 0.6)" : "rgba(255, 248, 228, 0.32)";
      ctx.lineWidth = activeTrade ? 3 : 2;
      ctx.setLineDash([8, 8]);
      ctx.lineDashOffset = activeTrade ? -this.time * 28 : 0;
      ctx.beginPath();
      ctx.moveTo(x1, y - 16);
      ctx.quadraticCurveTo((x1 + x2) * 0.5, y - 52, x2, y - 16);
      ctx.stroke();
      ctx.lineDashOffset = activeTrade ? this.time * 28 : 0;
      ctx.beginPath();
      ctx.moveTo(x1, y + 20);
      ctx.quadraticCurveTo((x1 + x2) * 0.5, y + 56, x2, y + 20);
      ctx.stroke();
      ctx.restore();
    }
    drawIsland(ctx, img, cx, cy, targetW, name, sub, badgeColor, isTechhaven) {
      const floatY = Math.sin(this.time * 1.4 + (isTechhaven ? 0 : 2.1)) * 2.5;
      const drawY = cy + floatY;
      ctx.save();
      ctx.strokeStyle = "rgba(255, 250, 232, 0.35)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(
        cx,
        drawY + targetW * 0.24,
        targetW * 0.52 + Math.sin(this.time * 2) * 3,
        targetW * 0.17,
        0,
        0,
        Math.PI * 2
      );
      ctx.stroke();
      if (img && img.complete && img.naturalWidth > 0) {
        const aspect = img.naturalHeight / img.naturalWidth;
        const drawW = targetW;
        const drawH = drawW * aspect;
        const yOffset = isTechhaven ? -drawH * 0.64 : -drawH * 0.52;
        ctx.drawImage(img, cx - drawW * 0.5, drawY + yOffset, drawW, drawH);
      } else {
        ctx.fillStyle = isTechhaven ? "#d9c39e" : "#73a95e";
        ctx.beginPath();
        ctx.ellipse(cx, drawY, targetW * 0.45, targetW * 0.25, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      const plateY = drawY + targetW * 0.31;
      ctx.font = '700 15px "LilitaOne", sans-serif';
      const nameW = ctx.measureText(name).width;
      ctx.font = '700 11px "VarelaRound", sans-serif';
      const subW = ctx.measureText(sub).width;
      const plateW = Math.max(nameW, subW) + 26;
      const plateH = 38;
      ctx.fillStyle = "rgba(255, 248, 231, 0.94)";
      ctx.strokeStyle = badgeColor;
      ctx.lineWidth = 2.2;
      this.roundRect(ctx, cx - plateW * 0.5, plateY - plateH * 0.5, plateW, plateH, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = badgeColor;
      ctx.font = '700 15px "LilitaOne", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(name, cx, plateY - 7);
      ctx.fillStyle = "#4a3a2a";
      ctx.font = '700 11px "VarelaRound", sans-serif';
      ctx.fillText(sub, cx, plateY + 9);
      ctx.restore();
    }
    drawShip(ctx, ship, x, y, shipW) {
      const img = ship.direction === "AtoB" ? this.imgShipLaptops : this.imgShipCoffee;
      const shipH = shipW * 0.55;
      ctx.save();
      ctx.translate(x, y);
      if (!ship.stalled) {
        const wakeDir = ship.direction === "AtoB" ? -1 : 1;
        ctx.strokeStyle = "rgba(255, 252, 240, 0.58)";
        ctx.lineWidth = 2.2;
        for (let i = 0; i < 3; i++) {
          const d = (this.time * 24 + i * 14) % 38 + 12;
          ctx.globalAlpha = Math.max(0, 1 - d / 50);
          ctx.beginPath();
          ctx.moveTo(wakeDir * (shipW * 0.36 + d), shipH * 0.28);
          ctx.lineTo(wakeDir * (shipW * 0.36 + d + 10), shipH * 0.28 + (i - 1) * 4);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      const tilt = ship.stalled ? Math.sin(this.time * 6 + ship.id) * 0.045 : Math.sin(this.time * 3 + ship.id) * 0.025;
      ctx.rotate(tilt);
      if (img && img.complete && img.naturalWidth > 0) {
        const drawW = shipW * 1.45;
        const drawH = drawW * (img.naturalHeight / img.naturalWidth);
        ctx.drawImage(img, -drawW * 0.5, -drawH * 0.68, drawW, drawH);
      } else {
        ctx.fillStyle = ship.direction === "AtoB" ? "#1f7a8c" : "#c85a32";
        ctx.fillRect(-shipW * 0.4, -shipH * 0.3, shipW * 0.8, shipH * 0.5);
      }
      if (ship.stalled && ship.stampAge >= 0) {
        ctx.rotate(-tilt);
        ctx.rotate(ship.stampAngle);
        const t = Math.min(1, ship.stampAge / 0.16);
        const stampScale = t < 0.7 ? 2.2 - t / 0.7 * 1.28 : 0.92 + (t - 0.7) / 0.3 * 0.08;
        ctx.scale(stampScale, stampScale);
        const boxW = Math.max(98, shipW * 1.12);
        const boxH = 32;
        ctx.fillStyle = "rgba(255, 244, 240, 0.88)";
        this.roundRect(ctx, -boxW * 0.5, -boxH * 0.5 - 6, boxW, boxH, 5);
        ctx.fill();
        ctx.strokeStyle = "#c91c1c";
        ctx.lineWidth = 3.2;
        this.roundRect(ctx, -boxW * 0.5, -boxH * 0.5 - 6, boxW, boxH, 5);
        ctx.stroke();
        ctx.lineWidth = 1.3;
        this.roundRect(ctx, -boxW * 0.5 + 3.5, -boxH * 0.5 - 2.5, boxW - 7, boxH - 7, 3);
        ctx.stroke();
        ctx.fillStyle = "#c91c1c";
        ctx.font = '700 14px "LilitaOne", sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(ship.stampText, 0, -5);
      }
      ctx.restore();
    }
    roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }
  };

  // src/ppfChart.ts
  function drawPPFChart(canvas, island, result, canShip, pulsePhase) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.save();
    ctx.scale(dpr, dpr);
    const w = rect.width;
    const h = rect.height;
    ctx.fillStyle = "#fbf5e6";
    ctx.fillRect(0, 0, w, h);
    const padL = 34;
    const padR = 14;
    const padT = 14;
    const padB = 26;
    const plotW = Math.max(20, w - padL - padR);
    const plotH = Math.max(20, h - padT - padB);
    const xMax = island.maxLaptops * 1.24;
    const yMax = island.maxCoffee * 1.24;
    const toX = (laptops) => padL + laptops / xMax * plotW;
    const toY = (coffee) => padT + plotH - coffee / yMax * plotH;
    ctx.strokeStyle = "rgba(120, 96, 68, 0.14)";
    ctx.lineWidth = 1;
    for (let i = 1; i <= 4; i++) {
      const gx = padL + plotW * i / 4;
      const gy = padT + plotH * i / 4;
      ctx.beginPath();
      ctx.moveTo(gx, padT);
      ctx.lineTo(gx, padT + plotH);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(padL, gy);
      ctx.lineTo(padL + plotW, gy);
      ctx.stroke();
    }
    const pTopY = toY(island.maxCoffee);
    const pRightX = toX(island.maxLaptops);
    const originX = toX(0);
    const originY = toY(0);
    ctx.fillStyle = island.id === "A" ? "rgba(31, 122, 140, 0.13)" : "rgba(200, 90, 50, 0.13)";
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.lineTo(originX, pTopY);
    ctx.lineTo(pRightX, originY);
    ctx.closePath();
    ctx.fill();
    if (result.isGaining) {
      ctx.fillStyle = "rgba(244, 185, 66, 0.12)";
      ctx.beginPath();
      ctx.moveTo(originX, pTopY);
      ctx.lineTo(pRightX, originY);
      ctx.lineTo(padL + plotW, originY);
      ctx.lineTo(padL + plotW, padT);
      ctx.lineTo(originX, padT);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = "#4a3a2a";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(originX, padT);
    ctx.lineTo(originX, originY);
    ctx.lineTo(padL + plotW, originY);
    ctx.stroke();
    ctx.strokeStyle = island.accentColor;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(originX, pTopY);
    ctx.lineTo(pRightX, originY);
    ctx.stroke();
    ctx.fillStyle = "#5a4633";
    ctx.font = '700 10px "VarelaRound", sans-serif';
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText(String(island.maxCoffee), originX - 5, pTopY);
    ctx.fillText("0", originX - 5, originY);
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(String(island.maxLaptops), pRightX, originY + 4);
    ctx.fillStyle = "#3b2d20";
    ctx.font = '700 10px "VarelaRound", sans-serif';
    ctx.textAlign = "right";
    ctx.textBaseline = "top";
    ctx.fillText("Laptops \u2192", padL + plotW, originY + 13);
    ctx.save();
    ctx.translate(10, padT + plotH * 0.48);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Coffee \u2191", 0, 0);
    ctx.restore();
    ctx.fillStyle = result.isGaining ? "rgba(180, 118, 12, 0.85)" : "rgba(120, 96, 68, 0.42)";
    ctx.font = '700 9px "VarelaRound", sans-serif';
    ctx.textAlign = "right";
    ctx.textBaseline = "top";
    ctx.fillText(
      result.isGaining ? "\u2605 BEYOND SOLO!" : "Beyond Solo Zone",
      padL + plotW - 3,
      padT + 2
    );
    const soloX = toX(result.soloLaptops);
    const soloY = toY(result.soloCoffee);
    ctx.fillStyle = "#e7dcc6";
    ctx.strokeStyle = "#6c5c4c";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(soloX, soloY, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    const prodX = toX(result.producedLaptops);
    const prodY = toY(result.producedCoffee);
    ctx.fillStyle = "#23395d";
    ctx.beginPath();
    ctx.arc(prodX, prodY, 4.5, 0, Math.PI * 2);
    ctx.fill();
    if (canShip) {
      const consX = toX(result.consumedLaptops);
      const consY = toY(result.consumedCoffee);
      ctx.save();
      ctx.strokeStyle = "#d98218";
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(prodX, prodY);
      ctx.lineTo(consX, consY);
      ctx.stroke();
      ctx.restore();
      const pulseR = 9 + Math.sin(pulsePhase * 4) * 2.5;
      ctx.fillStyle = "rgba(244, 185, 66, 0.35)";
      ctx.beginPath();
      ctx.arc(consX, consY, pulseR, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f5a623";
      ctx.strokeStyle = "#4a2b07";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(consX, consY, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const labelText = `(${result.consumedLaptops}, ${result.consumedCoffee})`;
      ctx.font = '700 10px "VarelaRound", sans-serif';
      const tw = ctx.measureText(labelText).width;
      let lx = consX + 7;
      if (lx + tw + 4 > padL + plotW) lx = consX - tw - 9;
      let ly = consY - 12;
      if (ly < padT + 14) ly = consY + 8;
      ctx.fillStyle = "rgba(255, 250, 236, 0.92)";
      ctx.fillRect(lx - 2, ly - 1, tw + 4, 13);
      ctx.fillStyle = "#9c5206";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(labelText, lx, ly);
    } else {
      ctx.fillStyle = "#6c5c4c";
      ctx.font = '700 9px "VarelaRound", sans-serif';
      ctx.textAlign = "left";
      ctx.textBaseline = "bottom";
      ctx.fillText("Solo", soloX + 6, soloY - 2);
    }
    ctx.restore();
  }

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    highestQuarter: 1,
    tutorialCompleted: false,
    seenConcepts: []
  };
  var ComparativeAdvantageGame = class {
    harbor;
    audio;
    saveData = structuredClone(DEFAULT_SAVE);
    screen = "title";
    paused = false;
    quarterIndex = 0;
    quarterElapsed = 0;
    triggeredTariffs = /* @__PURE__ */ new Set();
    specA = "solo";
    specB = "solo";
    rate = 1.5;
    tariff = 0;
    shipments = 0;
    score = 0;
    pulsePhase = 0;
    toastTimer = 0;
    tutorialActive = false;
    tutorialStepIndex = 0;
    activeModal = null;
    evaluation;
    lastTimestamp = 0;
    rafId = 0;
    unsubscribeAutoSave = null;
    // DOM refs
    elTitleOverlay;
    elTitleBest;
    elUiLayer;
    elTopHud;
    elControlDeck;
    elHudQuarter;
    elHudProgressFill;
    elHudShipments;
    elHudScore;
    elHudTariffPill;
    elHudTariffText;
    elBtnMute;
    elPpfA;
    elPpfB;
    elOcA;
    elOcB;
    elConsA;
    elConsB;
    elGainA;
    elGainB;
    elRateSlider;
    elRateValue;
    elEffectivePay;
    elCorridorWin;
    elCorridorTariff;
    elCorridorMarker;
    elWinRangeLabel;
    elStatusBanner;
    elStatusTitle;
    elStatusHint;
    elTutorialBar;
    elTutStepTag;
    elTutTitle;
    elTutBody;
    elBtnTutNext;
    elTariffToast;
    elConceptModal;
    elGlossaryModal;
    elSummaryModal;
    tutorialSteps = [];
    constructor() {
      const canvas = document.getElementById("harbor-canvas");
      this.harbor = new HarborCanvas(canvas);
      this.audio = new HarborAudio();
      this.evaluation = evaluateTrade(QUARTERS[0], "solo", "solo", 1.5, 0);
      this.bindDom();
      this.buildTutorialSteps();
      this.populateGlossary();
      this.bindEvents();
      this.registerWindowHandle();
      this.harbor.onShipmentDelivered = () => this.handleShipmentDelivered();
      void this.boot();
    }
    async boot() {
      this.audio.init().catch(() => {
      });
      try {
        const raw = await loadState("harbor_progress", DEFAULT_SAVE);
        if (raw && typeof raw === "object") {
          this.saveData = {
            ...structuredClone(DEFAULT_SAVE),
            ...raw,
            highScore: Number.isFinite(raw.highScore) ? Number(raw.highScore) : 0,
            highestQuarter: Number.isFinite(raw.highestQuarter) ? Number(raw.highestQuarter) : 1,
            seenConcepts: Array.isArray(raw.seenConcepts) ? raw.seenConcepts : []
          };
        }
      } catch {
        this.saveData = structuredClone(DEFAULT_SAVE);
      }
      if (this.saveData.highScore > 0) {
        this.elTitleBest.textContent = `Best Prosperity: ${this.saveData.highScore} \xB7 Reached Quarter ${this.saveData.highestQuarter}`;
      }
      this.unsubscribeAutoSave = registerAutoSave(
        () => ({
          harbor_progress: {
            ...this.saveData,
            highScore: Math.max(this.saveData.highScore, this.score)
          }
        }),
        { intervalMs: 12e3 }
      );
      try {
        await document.fonts.ready;
      } catch {
      }
      this.handleResize();
      this.updateUI();
      this.lastTimestamp = performance.now();
      this.rafId = requestAnimationFrame((ts) => this.loop(ts));
    }
    bindDom() {
      this.elTitleOverlay = document.getElementById("title-overlay");
      this.elTitleBest = document.getElementById("title-best");
      this.elUiLayer = document.getElementById("ui-layer");
      this.elTopHud = document.getElementById("top-hud");
      this.elControlDeck = document.getElementById("control-deck");
      this.elHudQuarter = document.getElementById("hud-quarter");
      this.elHudProgressFill = document.getElementById("hud-progress-fill");
      this.elHudShipments = document.getElementById("hud-shipments");
      this.elHudScore = document.getElementById("hud-score");
      this.elHudTariffPill = document.getElementById("hud-tariff-pill");
      this.elHudTariffText = document.getElementById("hud-tariff-text");
      this.elBtnMute = document.getElementById("btn-mute");
      this.elPpfA = document.getElementById("ppf-canvas-a");
      this.elPpfB = document.getElementById("ppf-canvas-b");
      this.elOcA = document.getElementById("oc-badge-a");
      this.elOcB = document.getElementById("oc-badge-b");
      this.elConsA = document.getElementById("cons-a");
      this.elConsB = document.getElementById("cons-b");
      this.elGainA = document.getElementById("gain-a");
      this.elGainB = document.getElementById("gain-b");
      this.elRateSlider = document.getElementById("rate-slider");
      this.elRateValue = document.getElementById("rate-value");
      this.elEffectivePay = document.getElementById("effective-pay-badge");
      this.elCorridorWin = document.getElementById("corridor-win");
      this.elCorridorTariff = document.getElementById("corridor-tariff");
      this.elCorridorMarker = document.getElementById("corridor-marker");
      this.elWinRangeLabel = document.getElementById("win-range-label");
      this.elStatusBanner = document.getElementById("status-banner");
      this.elStatusTitle = document.getElementById("status-title");
      this.elStatusHint = document.getElementById("status-hint");
      this.elTutorialBar = document.getElementById("tutorial-bar");
      this.elTutStepTag = document.getElementById("tut-step-tag");
      this.elTutTitle = document.getElementById("tut-title");
      this.elTutBody = document.getElementById("tut-body");
      this.elBtnTutNext = document.getElementById("btn-tut-next");
      this.elTariffToast = document.getElementById("tariff-toast");
      this.elConceptModal = document.getElementById("concept-modal");
      this.elGlossaryModal = document.getElementById("glossary-modal");
      this.elSummaryModal = document.getElementById("summary-modal");
    }
    buildTutorialSteps() {
      this.tutorialSteps = [
        {
          id: "meet_islands",
          title: "Absolute Advantage Isn\u2019t Everything!",
          body: "Techhaven can make MORE Laptops (40 vs 10) AND MORE Coffee (40 vs 20) than Beanbay. Yet BOTH islands can end up richer if they specialize and trade!",
          actionHint: "Next \u2192",
          highlightTarget: "harbor"
        },
        {
          id: "opportunity_cost",
          title: "Compare Opportunity Costs",
          body: "Look at the twin PPF charts: on Techhaven, 1 \u{1F4BB} costs 1.00 \u2615. On Beanbay, 1 \u{1F4BB} costs 2.00 \u2615! Techhaven makes Laptops at a LOWER opportunity cost (Comparative Advantage).",
          actionHint: "Next \u2192",
          highlightTarget: "ppf"
        },
        {
          id: "specialize",
          title: "Specialize Both Islands!",
          body: 'Click "\u{1F4BB} Laptops" on Techhaven and "\u2615 Coffee" on Beanbay so each island focuses on its Comparative Advantage.',
          actionHint: "Waiting...",
          highlightTarget: "spec",
          checkComplete: () => this.specA === "laptops" && this.specB === "coffee"
        },
        {
          id: "terms_of_trade",
          title: "Set Win-Win Terms of Trade!",
          body: "Keep the exchange rate inside the green zone (between 1.00 and 2.00 \u2615 per Laptop). Watch the gold star climb OUTSIDE both PPF curves as cargo ships sail!",
          actionHint: "Start Trading!",
          highlightTarget: "rate",
          checkComplete: () => this.evaluation.canShip
        }
      ];
    }
    populateGlossary() {
      const list = document.getElementById("glossary-list");
      list.innerHTML = "";
      for (const item of GLOSSARY_TERMS) {
        const div = document.createElement("div");
        div.className = "glossary-item";
        div.innerHTML = `
        <div class="glossary-item-head">
          <span class="glossary-term">${item.term}</span>
          <span class="glossary-tag">${item.badge}</span>
        </div>
        <p class="glossary-def">${item.simpleDef}</p>
        <p class="glossary-ex"><strong>In the Harbor:</strong> ${item.harborExample}</p>
        <p class="glossary-ex" style="margin-top:3px;"><strong>Real Life:</strong> ${item.realWorldLink}</p>
      `;
        list.appendChild(div);
      }
    }
    bindEvents() {
      window.addEventListener("resize", () => this.handleResize());
      window.addEventListener("beforeunload", () => this.unsubscribeAutoSave?.());
      document.getElementById("btn-start").addEventListener("click", () => {
        this.startGame();
      });
      document.querySelectorAll(".spec-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const group = btn.closest(".spec-group");
          const island = group?.dataset.island;
          const spec = btn.dataset.spec;
          if (island && spec) {
            this.audio.play("click");
            this.setSpec(island, spec);
          }
        });
      });
      this.elRateSlider.addEventListener("input", () => {
        this.setRate(parseFloat(this.elRateSlider.value));
      });
      document.getElementById("btn-glossary").addEventListener("click", () => {
        this.audio.play("click");
        this.openModal("glossary");
      });
      document.getElementById("btn-glossary-close").addEventListener("click", () => {
        this.audio.play("click");
        this.closeModal();
      });
      this.elBtnMute.addEventListener("click", () => {
        const muted = this.audio.toggleMute();
        this.elBtnMute.textContent = muted ? "\u{1F507} Muted" : "\u{1F50A} Sound";
      });
      document.getElementById("btn-concept-ok").addEventListener("click", () => {
        this.audio.play("click");
        this.closeModal();
      });
      document.getElementById("btn-summary-next").addEventListener("click", () => {
        this.audio.play("click");
        if (this.screen === "victory") {
          this.quarterIndex = 0;
          this.score = 0;
          this.screen = "playing";
          this.closeModal();
          this.loadQuarter(0, false);
        } else {
          this.closeModal();
          this.screen = "playing";
          this.loadQuarter(this.quarterIndex + 1, false);
        }
      });
      this.elBtnTutNext.addEventListener("click", () => {
        this.audio.play("click");
        this.advanceTutorial();
      });
      document.getElementById("btn-tut-skip").addEventListener("click", () => {
        this.audio.play("click");
        this.skipTutorial();
      });
      const tabTrade = document.getElementById("tab-trade");
      const tabPpf = document.getElementById("tab-ppf");
      tabTrade.addEventListener("click", () => {
        this.audio.play("click");
        this.elControlDeck.dataset.mobTab = "trade";
        tabTrade.classList.add("active");
        tabPpf.classList.remove("active");
        this.handleResize();
      });
      tabPpf.addEventListener("click", () => {
        this.audio.play("click");
        this.elControlDeck.dataset.mobTab = "ppf";
        tabPpf.classList.add("active");
        tabTrade.classList.remove("active");
        this.handleResize();
        this.renderPPFs();
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startGame();
          return;
        }
        if (this.activeModal) {
          if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            if (this.activeModal === "summary") {
              document.getElementById("btn-summary-next").click();
            } else {
              this.closeModal();
            }
          }
          return;
        }
        if (this.screen === "playing") {
          if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
            this.setRate(Math.max(0.5, Number((this.rate - 0.05).toFixed(2))));
          } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
            this.setRate(Math.min(3, Number((this.rate + 0.05).toFixed(2))));
          }
        }
      });
    }
    startGame() {
      this.audio.unlockAndStartBgm();
      this.audio.play("horn", { volume: 0.55 });
      this.elTitleOverlay.classList.add("hidden");
      this.elUiLayer.style.display = "flex";
      this.screen = "playing";
      this.score = 0;
      this.loadQuarter(0, !this.saveData.tutorialCompleted);
      this.handleResize();
    }
    getCurrentQuarter() {
      return QUARTERS[Math.min(this.quarterIndex, QUARTERS.length - 1)];
    }
    loadQuarter(index, runTutorial) {
      this.quarterIndex = Math.max(0, Math.min(index, QUARTERS.length - 1));
      const q = this.getCurrentQuarter();
      this.quarterElapsed = 0;
      this.triggeredTariffs.clear();
      this.shipments = 0;
      this.tariff = q.initialTariff;
      this.rate = q.initialRate;
      if (this.quarterIndex === 0) {
        this.specA = "solo";
        this.specB = "solo";
      } else {
        this.specA = "laptops";
        this.specB = "coffee";
      }
      this.elRateSlider.value = String(this.rate);
      this.recalculateTrade(false);
      this.harbor.seedInitialShips();
      if (runTutorial && this.quarterIndex === 0) {
        this.tutorialActive = true;
        this.tutorialStepIndex = 0;
        this.renderTutorial();
      } else {
        this.tutorialActive = false;
        this.elTutorialBar.classList.remove("visible");
        this.clearTutorialHighlights();
        if (q.conceptId && !this.saveData.seenConcepts.includes(q.conceptId)) {
          this.showConcept(q.conceptId);
        }
      }
      this.updateUI();
    }
    setSpec(island, spec) {
      const wasShipping = this.evaluation.canShip;
      if (island === "A") this.specA = spec;
      else this.specB = spec;
      this.recalculateTrade(wasShipping);
      this.checkTutorialAutoAdvance();
      this.updateUI();
    }
    setRate(nextRate) {
      const wasShipping = this.evaluation.canShip;
      this.rate = Math.max(0.5, Math.min(3, Number(nextRate.toFixed(2))));
      this.elRateSlider.value = String(this.rate);
      this.recalculateTrade(wasShipping);
      this.checkTutorialAutoAdvance();
      this.updateUI();
    }
    recalculateTrade(wasShipping) {
      const q = this.getCurrentQuarter();
      this.evaluation = evaluateTrade(q, this.specA, this.specB, this.rate, this.tariff);
      if (this.evaluation.canShip && !wasShipping) {
        this.harbor.clearTariffStamps();
        if (this.screen === "playing") {
          this.audio.play("horn", { volume: 0.45 });
        }
      } else if (!this.evaluation.canShip && this.evaluation.status === "tariff_blocked" && wasShipping) {
        this.harbor.triggerTariffStamp("TARIFF HIT!");
        if (this.screen === "playing") {
          this.audio.play("stamp", { volume: 0.8 });
        }
      }
    }
    handleShipmentDelivered() {
      if (this.screen !== "playing" || this.activeModal) return;
      this.shipments += 1;
      const bonus = Math.max(10, Math.round(this.evaluation.totalBonusGoods * 8));
      this.score += bonus;
      this.audio.play("trade", { volume: 0.65, jitter: 0.04 });
      const q = this.getCurrentQuarter();
      if (this.shipments >= q.goalShipments) {
        this.completeQuarter();
      }
      this.updateUI();
    }
    completeQuarter() {
      const q = this.getCurrentQuarter();
      this.audio.play("victory", { volume: 0.72 });
      this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
      this.saveData.highestQuarter = Math.max(
        this.saveData.highestQuarter,
        Math.min(QUARTERS.length, q.number + 1)
      );
      void saveState("harbor_progress", this.saveData);
      const isFinal = this.quarterIndex >= QUARTERS.length - 1;
      this.screen = isFinal ? "victory" : "quarter_clear";
      const badge = document.getElementById("summary-badge");
      const title = document.getElementById("summary-title");
      const body = document.getElementById("summary-body");
      const btnNext = document.getElementById("btn-summary-next");
      const gainA = document.getElementById("sum-gain-a");
      const gainB = document.getElementById("sum-gain-b");
      gainA.textContent = `+${Math.max(0, this.evaluation.islandA.ppfExpansionPct).toFixed(1)}%`;
      gainB.textContent = `+${Math.max(0, this.evaluation.islandB.ppfExpansionPct).toFixed(1)}%`;
      if (isFinal) {
        badge.textContent = "Master Trade Economist!";
        title.textContent = "All 5 Quarters Complete!";
        body.textContent = `Incredible work! You guided Techhaven and Beanbay through shifting production frontiers and heavy tariff storms, earning ${this.score} Prosperity Points while keeping both islands beyond their solo ceilings!`;
        btnNext.textContent = "Play Again";
      } else {
        badge.textContent = `Quarter ${q.number} Complete!`;
        title.textContent = "Win-Win Prosperity Reached!";
        body.textContent = `Both islands consumed strictly OUTSIDE their solo PPF curves! Up next: ${QUARTERS[this.quarterIndex + 1].name} \u2014 ${QUARTERS[this.quarterIndex + 1].subtitle}.`;
        btnNext.textContent = `Start Quarter ${q.number + 1} \u2192`;
      }
      this.openModal("summary");
    }
    showConcept(conceptId) {
      const data = CONCEPT_POPUPS[conceptId];
      if (!data) return;
      if (!this.saveData.seenConcepts.includes(conceptId)) {
        this.saveData.seenConcepts.push(conceptId);
        void saveState("harbor_progress", this.saveData);
      }
      document.getElementById("concept-badge").textContent = data.badge;
      document.getElementById("concept-title").textContent = data.title;
      document.getElementById("concept-body").textContent = data.body;
      document.getElementById("concept-tip").textContent = `\u{1F4A1} Economist Tip: ${data.tip}`;
      this.openModal("concept");
    }
    openModal(which) {
      this.activeModal = which;
      this.elConceptModal.classList.toggle("visible", which === "concept");
      this.elGlossaryModal.classList.toggle("visible", which === "glossary");
      this.elSummaryModal.classList.toggle("visible", which === "summary");
    }
    closeModal() {
      this.activeModal = null;
      this.elConceptModal.classList.remove("visible");
      this.elGlossaryModal.classList.remove("visible");
      this.elSummaryModal.classList.remove("visible");
    }
    renderTutorial() {
      if (!this.tutorialActive) {
        this.elTutorialBar.classList.remove("visible");
        this.clearTutorialHighlights();
        return;
      }
      const step = this.tutorialSteps[this.tutorialStepIndex];
      if (!step) {
        this.skipTutorial();
        return;
      }
      this.elTutorialBar.classList.add("visible");
      this.elTutStepTag.textContent = `Interactive Guide \xB7 Step ${this.tutorialStepIndex + 1} of ${this.tutorialSteps.length}`;
      this.elTutTitle.textContent = step.title;
      this.elTutBody.textContent = step.body;
      const ready = !step.checkComplete || step.checkComplete();
      this.elBtnTutNext.disabled = !ready;
      this.elBtnTutNext.style.opacity = ready ? "1" : "0.55";
      this.elBtnTutNext.textContent = ready ? this.tutorialStepIndex === this.tutorialSteps.length - 1 ? "Got It!" : "Next \u2192" : "Try It Below \u2193";
      this.clearTutorialHighlights();
      if (step.highlightTarget === "ppf" || step.highlightTarget === "spec") {
        document.getElementById("card-island-a").classList.add("tut-highlight");
        document.getElementById("card-island-b").classList.add("tut-highlight");
      } else if (step.highlightTarget === "rate") {
        document.getElementById("card-trade-center").classList.add("tut-highlight");
      }
    }
    clearTutorialHighlights() {
      document.getElementById("card-island-a")?.classList.remove("tut-highlight");
      document.getElementById("card-island-b")?.classList.remove("tut-highlight");
      document.getElementById("card-trade-center")?.classList.remove("tut-highlight");
    }
    checkTutorialAutoAdvance() {
      if (!this.tutorialActive) return;
      const step = this.tutorialSteps[this.tutorialStepIndex];
      if (step?.checkComplete && step.checkComplete()) {
        if (this.tutorialStepIndex === 2) {
          this.tutorialStepIndex = 3;
        }
        this.renderTutorial();
      }
    }
    advanceTutorial() {
      if (!this.tutorialActive) return;
      const step = this.tutorialSteps[this.tutorialStepIndex];
      if (step?.checkComplete && !step.checkComplete()) return;
      this.tutorialStepIndex += 1;
      if (this.tutorialStepIndex >= this.tutorialSteps.length) {
        this.skipTutorial();
      } else {
        this.renderTutorial();
      }
    }
    skipTutorial() {
      this.tutorialActive = false;
      this.saveData.tutorialCompleted = true;
      void saveState("harbor_progress", this.saveData);
      this.elTutorialBar.classList.remove("visible");
      this.clearTutorialHighlights();
    }
    updateUI() {
      const q = this.getCurrentQuarter();
      const ev = this.evaluation;
      this.elHudQuarter.textContent = `Q${q.number}: ${q.name.replace(/^Quarter \d+:\s*/, "")}`;
      this.elHudShipments.textContent = `${this.shipments} / ${q.goalShipments}`;
      this.elHudProgressFill.style.width = `${Math.min(100, this.shipments / q.goalShipments * 100)}%`;
      this.elHudScore.textContent = String(this.score);
      this.elHudTariffText.textContent = this.tariff > 0 ? `Tariff: +${this.tariff.toFixed(2)} \u2615/\u{1F4BB}` : "Tariff: 0.00 \u2615 (Free Trade)";
      this.elHudTariffPill.classList.toggle("clear", this.tariff <= 1e-3);
      this.elOcA.textContent = `1 \u{1F4BB} = ${ev.islandA.ocLaptopInCoffee.toFixed(2)} \u2615`;
      this.elOcB.textContent = `1 \u{1F4BB} = ${ev.islandB.ocLaptopInCoffee.toFixed(2)} \u2615`;
      document.querySelectorAll('.spec-group[data-island="A"] .spec-btn').forEach((b) => {
        b.classList.toggle("active", b.dataset.spec === this.specA);
      });
      document.querySelectorAll('.spec-group[data-island="B"] .spec-btn').forEach((b) => {
        b.classList.toggle("active", b.dataset.spec === this.specB);
      });
      this.elConsA.textContent = `${ev.islandA.consumedLaptops}\u{1F4BB} \xB7 ${ev.islandA.consumedCoffee}\u2615`;
      this.elConsB.textContent = `${ev.islandB.consumedLaptops}\u{1F4BB} \xB7 ${ev.islandB.consumedCoffee}\u2615`;
      if (ev.islandA.isGaining) {
        this.elGainA.textContent = `+${ev.islandA.ppfExpansionPct}% PPF!`;
        this.elGainA.className = "gain-tag";
      } else {
        this.elGainA.textContent = "Solo Limit";
        this.elGainA.className = "gain-tag neutral";
      }
      if (ev.islandB.isGaining) {
        this.elGainB.textContent = `+${ev.islandB.ppfExpansionPct}% PPF!`;
        this.elGainB.className = "gain-tag";
      } else {
        this.elGainB.textContent = "Solo Limit";
        this.elGainB.className = "gain-tag neutral";
      }
      this.elRateValue.textContent = this.rate.toFixed(2);
      this.elEffectivePay.textContent = this.tariff > 0 ? `Beanbay pays ${ev.effectiveRateB.toFixed(2)} \u2615 (incl. tariff)` : `Beanbay pays ${ev.effectiveRateB.toFixed(2)} \u2615`;
      const minS = 0.5;
      const maxS = 3;
      const toPct = (v) => Math.max(0, Math.min(100, (v - minS) / (maxS - minS) * 100));
      const ocA = ev.islandA.ocLaptopInCoffee;
      const ocB = ev.islandB.ocLaptopInCoffee;
      const effectiveMax = Math.max(ocA, ocB - this.tariff);
      this.elCorridorWin.style.left = `${toPct(ocA)}%`;
      this.elCorridorWin.style.width = `${Math.max(0, toPct(effectiveMax) - toPct(ocA))}%`;
      if (this.tariff > 0) {
        this.elCorridorTariff.style.left = `${toPct(effectiveMax)}%`;
        this.elCorridorTariff.style.width = `${Math.max(0, toPct(ocB) - toPct(effectiveMax))}%`;
      } else {
        this.elCorridorTariff.style.width = "0%";
      }
      this.elCorridorMarker.style.left = `${toPct(this.rate)}%`;
      this.elWinRangeLabel.textContent = `Win-Win: ${ocA.toFixed(2)} \u2013 ${effectiveMax.toFixed(2)} \u2615`;
      this.elStatusTitle.textContent = ev.statusLabel;
      this.elStatusHint.textContent = ev.statusHint;
      this.elStatusBanner.className = "status-banner";
      if (ev.status === "tariff_blocked" || ev.status === "wrong_specialization") {
        this.elStatusBanner.classList.add("danger");
      } else if (!ev.canShip) {
        this.elStatusBanner.classList.add("warn");
      }
      this.renderPPFs();
    }
    renderPPFs() {
      const q = this.getCurrentQuarter();
      drawPPFChart(this.elPpfA, q.islandA, this.evaluation.islandA, this.evaluation.canShip, this.pulsePhase);
      drawPPFChart(this.elPpfB, q.islandB, this.evaluation.islandB, this.evaluation.canShip, this.pulsePhase);
    }
    handleResize() {
      this.harbor.resize();
      const topH = this.elTopHud ? this.elTopHud.getBoundingClientRect().height + 16 : 64;
      const deckH = this.screen === "title" ? 40 : this.elControlDeck ? this.elControlDeck.getBoundingClientRect().height + 24 : 220;
      this.harbor.setInsets(topH, deckH);
      this.renderPPFs();
    }
    stepSimulation(dt) {
      const clampedDt = Math.min(0.1, Math.max(0, dt));
      this.pulsePhase += clampedDt;
      if (this.toastTimer > 0) {
        this.toastTimer -= clampedDt;
        if (this.toastTimer <= 0) {
          this.elTariffToast.classList.remove("visible");
        }
      }
      const q = this.getCurrentQuarter();
      if (this.screen === "playing" && !this.paused && !this.activeModal) {
        this.quarterElapsed += clampedDt;
        for (let i = 0; i < q.tariffEvents.length; i++) {
          const ev = q.tariffEvents[i];
          if (!this.triggeredTariffs.has(i) && this.quarterElapsed >= ev.triggerTime) {
            this.triggeredTariffs.add(i);
            this.triggerTariffSpike(ev.tariffCoffeePerLaptop, ev.title, ev.headline, ev.explanation);
          }
        }
      }
      const isTitleDemo = this.screen === "title";
      if (!this.paused && !this.activeModal) {
        this.harbor.update(clampedDt, isTitleDemo, isTitleDemo ? null : this.evaluation);
      }
      this.harbor.render(q, isTitleDemo ? null : this.evaluation, isTitleDemo);
      if (!isTitleDemo) {
        this.renderPPFs();
      }
    }
    triggerTariffSpike(newTariff, title, headline, explanation) {
      this.tariff = newTariff;
      this.recalculateTrade(true);
      this.audio.play("alert", { volume: 0.7 });
      this.audio.play("stamp", { volume: 0.85 });
      this.harbor.triggerTariffStamp(
        this.evaluation.canShip ? "TARIFF ALERT!" : "TARIFF HIT!"
      );
      this.elTariffToast.textContent = `\u26A0\uFE0F ${title} \u2014 ${headline}`;
      this.elTariffToast.classList.add("visible");
      this.toastTimer = 4.5;
      if (!this.saveData.seenConcepts.includes("first_tariff_hit")) {
        this.saveData.seenConcepts.push("first_tariff_hit");
        void saveState("harbor_progress", this.saveData);
        document.getElementById("concept-badge").textContent = "Tariff Spike!";
        document.getElementById("concept-title").textContent = title;
        document.getElementById("concept-body").textContent = `${headline} ${explanation}`;
        document.getElementById("concept-tip").textContent = "\u{1F4A1} Slide the Terms of Trade bar into the green zone to clear the red TARIFF HIT stamp and get cargo ships moving again!";
        this.openModal("concept");
      }
      this.updateUI();
    }
    loop(ts) {
      const dt = (ts - this.lastTimestamp) / 1e3;
      this.lastTimestamp = ts;
      this.stepSimulation(dt);
      this.rafId = requestAnimationFrame((nextTs) => this.loop(nextTs));
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          const q = self.getCurrentQuarter();
          return {
            screen: self.screen,
            score: self.score,
            quarter: q.number,
            shipments: self.shipments,
            goalShipments: q.goalShipments,
            tariff: self.tariff,
            rate: self.rate,
            specA: self.specA,
            specB: self.specB,
            tradeStatus: self.evaluation.status,
            canShip: self.evaluation.canShip,
            tutorialStep: self.tutorialActive ? self.tutorialStepIndex : -1,
            activeModal: self.activeModal,
            lives: 3,
            player: { x: Math.round(self.rate * 100), y: self.shipments }
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(dt);
          }
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        startGame() {
          self.startGame();
        },
        setSpec(island, spec) {
          self.setSpec(island, spec);
        },
        setRate(rate) {
          self.setRate(rate);
        },
        dismissModal() {
          self.closeModal();
        },
        skipTutorial() {
          self.skipTutorial();
        }
      };
    }
  };
  window.addEventListener("DOMContentLoaded", () => {
    new ComparativeAdvantageGame();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpb01hbmFnZXIudHMiLCAiLi4vc3JjL2Vjb24udHMiLCAiLi4vc3JjL2hhcmJvckNhbnZhcy50cyIsICIuLi9zcmMvcHBmQ2hhcnQudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID0gJ2NsaWNrJyB8ICd0cmFkZScgfCAnc3RhbXAnIHwgJ2hvcm4nIHwgJ2FsZXJ0JyB8ICd2aWN0b3J5JztcblxuZXhwb3J0IGNsYXNzIEhhcmJvckF1ZGlvIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM4LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdjb21wYXJhdGl2ZV9hZHZhbnRhZ2VfaGFyYm9yX211dGUnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA1MCxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vaGFyYm9yX3RoZW1lLm1wMycsXG4gICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgIHRyYWRlOiAnYXNzZXRzL2F1ZGlvL3NmeF90cmFkZS53YXYnLFxuICAgICAgc3RhbXA6ICdhc3NldHMvYXVkaW8vc2Z4X3N0YW1wLndhdicsXG4gICAgICBob3JuOiAnYXNzZXRzL2F1ZGlvL3NmeF9ob3JuLndhdicsXG4gICAgICBhbGVydDogJ2Fzc2V0cy9hdWRpby9zZnhfYWxlcnQud2F2JyxcbiAgICAgIHZpY3Rvcnk6ICdhc3NldHMvYXVkaW8vc2Z4X3ZpY3Rvcnkud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5KGtleTogU2Z4S2V5LCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoa2V5LCBvcHRzKTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbmV4dCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiBuZXh0O1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8uZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUge1xuICBDb25jZXB0UG9wdXAsXG4gIEdsb3NzYXJ5VGVybSxcbiAgSXNsYW5kQ29uZmlnLFxuICBJc2xhbmRUcmFkZVJlc3VsdCxcbiAgUXVhcnRlckNvbmZpZyxcbiAgU3BlY2lhbGl6YXRpb24sXG4gIFRyYWRlRXZhbHVhdGlvbixcbiAgVHJhZGVTdGF0dXMsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgUVVBUlRFUlM6IFF1YXJ0ZXJDb25maWdbXSA9IFtcbiAge1xuICAgIG51bWJlcjogMSxcbiAgICBuYW1lOiAnUXVhcnRlciAxOiBGaXJzdCBUcmFkZSBSb3V0ZScsXG4gICAgc3VidGl0bGU6ICdEaXNjb3ZlciBDb21wYXJhdGl2ZSBBZHZhbnRhZ2UgJiBXaW4tV2luIEV4Y2hhbmdlJyxcbiAgICBnb2FsU2hpcG1lbnRzOiA0LFxuICAgIHRyYWRlVm9sdW1lTGFwdG9wczogNixcbiAgICBpc2xhbmRBOiB7XG4gICAgICBpZDogJ0EnLFxuICAgICAgbmFtZTogJ1RlY2hoYXZlbicsXG4gICAgICBzdWJ0aXRsZTogJ0Fic29sdXRlIEFkdmFudGFnZSBpbiBCb3RoJyxcbiAgICAgIG1heExhcHRvcHM6IDQwLFxuICAgICAgbWF4Q29mZmVlOiA0MCxcbiAgICAgIHNvbG9MYXB0b3BzOiAyMCxcbiAgICAgIHNvbG9Db2ZmZWU6IDIwLFxuICAgICAgc3BlY0ZvY3VzOiAwLjcsXG4gICAgICBhY2NlbnRDb2xvcjogJyMxZjdhOGMnLFxuICAgIH0sXG4gICAgaXNsYW5kQjoge1xuICAgICAgaWQ6ICdCJyxcbiAgICAgIG5hbWU6ICdCZWFuYmF5JyxcbiAgICAgIHN1YnRpdGxlOiAnUmljaCBDb2ZmZWUgVGVycmFjZXMnLFxuICAgICAgbWF4TGFwdG9wczogMTAsXG4gICAgICBtYXhDb2ZmZWU6IDIwLFxuICAgICAgc29sb0xhcHRvcHM6IDUsXG4gICAgICBzb2xvQ29mZmVlOiAxMCxcbiAgICAgIHNwZWNGb2N1czogMS4wLFxuICAgICAgYWNjZW50Q29sb3I6ICcjYzg1YTMyJyxcbiAgICB9LFxuICAgIGluaXRpYWxSYXRlOiAxLjUsXG4gICAgaW5pdGlhbFRhcmlmZjogMCxcbiAgICB0YXJpZmZFdmVudHM6IFtdLFxuICAgIGNvbmNlcHRJZDogJ3BwZl9pbnRybycsXG4gIH0sXG4gIHtcbiAgICBudW1iZXI6IDIsXG4gICAgbmFtZTogJ1F1YXJ0ZXIgMjogRmlyc3QgVGFyaWZmIFNwaWtlIScsXG4gICAgc3VidGl0bGU6ICdBZGp1c3QgeW91ciBleGNoYW5nZSByYXRlIHdoZW4gcG9ydCBjdXN0b21zIHN0cmlrZScsXG4gICAgZ29hbFNoaXBtZW50czogNSxcbiAgICB0cmFkZVZvbHVtZUxhcHRvcHM6IDYsXG4gICAgaXNsYW5kQToge1xuICAgICAgaWQ6ICdBJyxcbiAgICAgIG5hbWU6ICdUZWNoaGF2ZW4nLFxuICAgICAgc3VidGl0bGU6ICdBYnNvbHV0ZSBBZHZhbnRhZ2UgaW4gQm90aCcsXG4gICAgICBtYXhMYXB0b3BzOiA0MCxcbiAgICAgIG1heENvZmZlZTogNDAsXG4gICAgICBzb2xvTGFwdG9wczogMjAsXG4gICAgICBzb2xvQ29mZmVlOiAyMCxcbiAgICAgIHNwZWNGb2N1czogMC43LFxuICAgICAgYWNjZW50Q29sb3I6ICcjMWY3YThjJyxcbiAgICB9LFxuICAgIGlzbGFuZEI6IHtcbiAgICAgIGlkOiAnQicsXG4gICAgICBuYW1lOiAnQmVhbmJheScsXG4gICAgICBzdWJ0aXRsZTogJ1JpY2ggQ29mZmVlIFRlcnJhY2VzJyxcbiAgICAgIG1heExhcHRvcHM6IDEwLFxuICAgICAgbWF4Q29mZmVlOiAyMCxcbiAgICAgIHNvbG9MYXB0b3BzOiA1LFxuICAgICAgc29sb0NvZmZlZTogMTAsXG4gICAgICBzcGVjRm9jdXM6IDEuMCxcbiAgICAgIGFjY2VudENvbG9yOiAnI2M4NWEzMicsXG4gICAgfSxcbiAgICBpbml0aWFsUmF0ZTogMS43NSxcbiAgICBpbml0aWFsVGFyaWZmOiAwLFxuICAgIHRhcmlmZkV2ZW50czogW1xuICAgICAge1xuICAgICAgICB0cmlnZ2VyVGltZTogNS41LFxuICAgICAgICB0YXJpZmZDb2ZmZWVQZXJMYXB0b3A6IDAuNDUsXG4gICAgICAgIHRpdGxlOiAnVGFyaWZmIFNwaWtlOiArMC40NSBcdTI2MTUvTGFwdG9wIScsXG4gICAgICAgIGhlYWRsaW5lOiAnQmVhbmJheSBQb3J0IEF1dGhvcml0eSBpbXBvc2VzIGFuIGltcG9ydCB0YXJpZmYhJyxcbiAgICAgICAgZXhwbGFuYXRpb246XG4gICAgICAgICAgJ0V2ZXJ5IExhcHRvcCBzaGlwcGVkIG5vdyBjYXJyaWVzIGEgMC40NSBcdTI2MTUgY3VzdG9tcyBmZWUuIFRoYXQgc2hyaW5rcyB0aGUgd2luLXdpbiB3aW5kb3chIExvd2VyIHRoZSBUZXJtcyBvZiBUcmFkZSBiZWxvdyAxLjU1IFx1MjYxNSBzbyBCZWFuYmF5IHN0aWxsIGJlYXRzIGl0cyAyLjAgXHUyNjE1IHNvbG8gY29zdC4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGNvbmNlcHRJZDogJ3RhcmlmZl9pbnRybycsXG4gIH0sXG4gIHtcbiAgICBudW1iZXI6IDMsXG4gICAgbmFtZTogJ1F1YXJ0ZXIgMzogUm9hc3RlcnkgQm9vbScsXG4gICAgc3VidGl0bGU6ICdCZWFuYmF5IGV4cGFuZHMgY29mZmVlIG91dHB1dCBcdTIwMTQgcmVjYWxjdWxhdGUgb3Bwb3J0dW5pdHkgY29zdHMhJyxcbiAgICBnb2FsU2hpcG1lbnRzOiA1LFxuICAgIHRyYWRlVm9sdW1lTGFwdG9wczogNyxcbiAgICBpc2xhbmRBOiB7XG4gICAgICBpZDogJ0EnLFxuICAgICAgbmFtZTogJ1RlY2hoYXZlbicsXG4gICAgICBzdWJ0aXRsZTogJ1NvbGFyIExhcHRvcCBTdHVkaW8nLFxuICAgICAgbWF4TGFwdG9wczogNDQsXG4gICAgICBtYXhDb2ZmZWU6IDQ0LFxuICAgICAgc29sb0xhcHRvcHM6IDIyLFxuICAgICAgc29sb0NvZmZlZTogMjIsXG4gICAgICBzcGVjRm9jdXM6IDAuNyxcbiAgICAgIGFjY2VudENvbG9yOiAnIzFmN2E4YycsXG4gICAgfSxcbiAgICBpc2xhbmRCOiB7XG4gICAgICBpZDogJ0InLFxuICAgICAgbmFtZTogJ0JlYW5iYXknLFxuICAgICAgc3VidGl0bGU6ICdVcGdyYWRlZCBDb2ZmZWUgSGlsbHMnLFxuICAgICAgbWF4TGFwdG9wczogMTAsXG4gICAgICBtYXhDb2ZmZWU6IDMwLFxuICAgICAgc29sb0xhcHRvcHM6IDUsXG4gICAgICBzb2xvQ29mZmVlOiAxNSxcbiAgICAgIHNwZWNGb2N1czogMS4wLFxuICAgICAgYWNjZW50Q29sb3I6ICcjYzg1YTMyJyxcbiAgICB9LFxuICAgIGluaXRpYWxSYXRlOiAyLjU1LFxuICAgIGluaXRpYWxUYXJpZmY6IDAuMixcbiAgICB0YXJpZmZFdmVudHM6IFtcbiAgICAgIHtcbiAgICAgICAgdHJpZ2dlclRpbWU6IDYuMCxcbiAgICAgICAgdGFyaWZmQ29mZmVlUGVyTGFwdG9wOiAwLjcsXG4gICAgICAgIHRpdGxlOiAnQ3VzdG9tcyBTdXJnZTogKzAuNzAgXHUyNjE1L0xhcHRvcCEnLFxuICAgICAgICBoZWFkbGluZTogJ0Egc3VkZGVuIHRyYWRlIGJhcnJpZXIgcmFpc2VzIHNoaXBwaW5nIGR1dGllcyB0byAwLjcwIFx1MjYxNSEnLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnQmVhbmJheVx1MjAxOXMgbmV3IHNvbG8gY29zdCBpcyAzLjAgXHUyNjE1IHBlciBMYXB0b3AuIFdpdGggYSAwLjcwIFx1MjYxNSB0YXJpZmYsIEJlYW5iYXkgY2FuIG9ubHkgcGF5IHVwIHRvIDIuMzAgXHUyNjE1IGJlZm9yZSB0cmFkZSBiZWNvbWVzIGEgYmFkIGRlYWwuIFNsaWRlIHRoZSByYXRlIGluc2lkZSB0aGUgbmV3IHdpbi13aW4gem9uZSEnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGNvbmNlcHRJZDogJ3Byb2R1Y3Rpdml0eV9zaGlmdCcsXG4gIH0sXG4gIHtcbiAgICBudW1iZXI6IDQsXG4gICAgbmFtZTogJ1F1YXJ0ZXIgNDogRG91YmxlIFRhcmlmZiBTcXVlZXplJyxcbiAgICBzdWJ0aXRsZTogJ0tlZXAgc2hpcHMgbW92aW5nIHRocm91Z2ggYmFjay10by1iYWNrIHRyYWRlIGJhcnJpZXJzJyxcbiAgICBnb2FsU2hpcG1lbnRzOiA2LFxuICAgIHRyYWRlVm9sdW1lTGFwdG9wczogNyxcbiAgICBpc2xhbmRBOiB7XG4gICAgICBpZDogJ0EnLFxuICAgICAgbmFtZTogJ1RlY2hoYXZlbicsXG4gICAgICBzdWJ0aXRsZTogJ0hpZ2gtU3BlZWQgQ2hpcCBMYWInLFxuICAgICAgbWF4TGFwdG9wczogNTAsXG4gICAgICBtYXhDb2ZmZWU6IDQwLFxuICAgICAgc29sb0xhcHRvcHM6IDI1LFxuICAgICAgc29sb0NvZmZlZTogMjAsXG4gICAgICBzcGVjRm9jdXM6IDAuNyxcbiAgICAgIGFjY2VudENvbG9yOiAnIzFmN2E4YycsXG4gICAgfSxcbiAgICBpc2xhbmRCOiB7XG4gICAgICBpZDogJ0InLFxuICAgICAgbmFtZTogJ0JlYW5iYXknLFxuICAgICAgc3VidGl0bGU6ICdIZXJpdGFnZSBCZWFuIEVzdGF0ZXMnLFxuICAgICAgbWF4TGFwdG9wczogMTIsXG4gICAgICBtYXhDb2ZmZWU6IDI0LFxuICAgICAgc29sb0xhcHRvcHM6IDYsXG4gICAgICBzb2xvQ29mZmVlOiAxMixcbiAgICAgIHNwZWNGb2N1czogMS4wLFxuICAgICAgYWNjZW50Q29sb3I6ICcjYzg1YTMyJyxcbiAgICB9LFxuICAgIGluaXRpYWxSYXRlOiAxLjY1LFxuICAgIGluaXRpYWxUYXJpZmY6IDAuMixcbiAgICB0YXJpZmZFdmVudHM6IFtcbiAgICAgIHtcbiAgICAgICAgdHJpZ2dlclRpbWU6IDQuNSxcbiAgICAgICAgdGFyaWZmQ29mZmVlUGVyTGFwdG9wOiAwLjYsXG4gICAgICAgIHRpdGxlOiAnVGFyaWZmIFNwaWtlOiArMC42MCBcdTI2MTUvTGFwdG9wIScsXG4gICAgICAgIGhlYWRsaW5lOiAnSGFyYm9yIGN1c3RvbXMganVtcCB0byAwLjYwIFx1MjYxNSBwZXIgTGFwdG9wIScsXG4gICAgICAgIGV4cGxhbmF0aW9uOlxuICAgICAgICAgICdUZWNoaGF2ZW4gbWFrZXMgMSBMYXB0b3AgZm9yIGp1c3QgMC44MCBcdTI2MTUgbm93LCB3aGlsZSBCZWFuYmF5XHUyMDE5cyBjb3N0IGlzIDIuMDAgXHUyNjE1LiBXaXRoIGEgMC42MCBcdTI2MTUgdGFyaWZmLCBrZWVwIHRoZSByYXRlIGJldHdlZW4gMC44MCBhbmQgMS40MCBcdTI2MTUhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRyaWdnZXJUaW1lOiAxMS41LFxuICAgICAgICB0YXJpZmZDb2ZmZWVQZXJMYXB0b3A6IDAuODUsXG4gICAgICAgIHRpdGxlOiAnSGVhdnkgVGFyaWZmOiArMC44NSBcdTI2MTUvTGFwdG9wIScsXG4gICAgICAgIGhlYWRsaW5lOiAnRW1lcmdlbmN5IHRyYWRlIGJhcnJpZXIhIFRhcmlmZiBzcGlrZXMgdG8gMC44NSBcdTI2MTUhJyxcbiAgICAgICAgZXhwbGFuYXRpb246XG4gICAgICAgICAgJ1RoZSB3aW4td2luIGNvcnJpZG9yIGp1c3QgbmFycm93ZWQgdG8gMC44MCBcdTIwMTMgMS4xNSBcdTI2MTUhIFByZWNpc2lvbiBlY29ub21pc3Qgc2tpbGxzIHJlcXVpcmVkIHRvIGtlZXAgYm90aCBpc2xhbmRzIGFib3ZlIHRoZWlyIFBQRiBjZWlsaW5ncy4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgbnVtYmVyOiA1LFxuICAgIG5hbWU6ICdRdWFydGVyIDU6IEdsb2JhbCBUcmFkZSBTdW1taXQnLFxuICAgIHN1YnRpdGxlOiAnTWFzdGVyIHNoaWZ0aW5nIGZyb250aWVycyBhbmQgcmFwaWQgdGFyaWZmIHN0b3JtcycsXG4gICAgZ29hbFNoaXBtZW50czogNixcbiAgICB0cmFkZVZvbHVtZUxhcHRvcHM6IDgsXG4gICAgaXNsYW5kQToge1xuICAgICAgaWQ6ICdBJyxcbiAgICAgIG5hbWU6ICdUZWNoaGF2ZW4nLFxuICAgICAgc3VidGl0bGU6ICdOZXh0LUdlbiBMYXB0b3AgSHViJyxcbiAgICAgIG1heExhcHRvcHM6IDYwLFxuICAgICAgbWF4Q29mZmVlOiA0NSxcbiAgICAgIHNvbG9MYXB0b3BzOiAzMCxcbiAgICAgIHNvbG9Db2ZmZWU6IDIyLjUsXG4gICAgICBzcGVjRm9jdXM6IDAuNjgsXG4gICAgICBhY2NlbnRDb2xvcjogJyMxZjdhOGMnLFxuICAgIH0sXG4gICAgaXNsYW5kQjoge1xuICAgICAgaWQ6ICdCJyxcbiAgICAgIG5hbWU6ICdCZWFuYmF5JyxcbiAgICAgIHN1YnRpdGxlOiAnR3JhbmQgUm9hc3RlcnkgQ28tb3AnLFxuICAgICAgbWF4TGFwdG9wczogMTIsXG4gICAgICBtYXhDb2ZmZWU6IDMwLFxuICAgICAgc29sb0xhcHRvcHM6IDYsXG4gICAgICBzb2xvQ29mZmVlOiAxNSxcbiAgICAgIHNwZWNGb2N1czogMS4wLFxuICAgICAgYWNjZW50Q29sb3I6ICcjYzg1YTMyJyxcbiAgICB9LFxuICAgIGluaXRpYWxSYXRlOiAyLjEsXG4gICAgaW5pdGlhbFRhcmlmZjogMC4zLFxuICAgIHRhcmlmZkV2ZW50czogW1xuICAgICAge1xuICAgICAgICB0cmlnZ2VyVGltZTogNS4wLFxuICAgICAgICB0YXJpZmZDb2ZmZWVQZXJMYXB0b3A6IDAuOSxcbiAgICAgICAgdGl0bGU6ICdTdW1taXQgVGFyaWZmOiArMC45MCBcdTI2MTUvTGFwdG9wIScsXG4gICAgICAgIGhlYWRsaW5lOiAnVHJhZGUgZGlzcHV0ZSBzbGFwcyBhIDAuOTAgXHUyNjE1IHRhcmlmZiBvbiBsYXB0b3AgZnJlaWdodGVycyEnLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnVGVjaGhhdmVuXHUyMDE5cyBvcHBvcnR1bml0eSBjb3N0IGlzIDAuNzUgXHUyNjE1IGFuZCBCZWFuYmF5XHUyMDE5cyBpcyAyLjUwIFx1MjYxNS4gQWRqdXN0IHRoZSByYXRlIGJlbG93IDEuNjAgXHUyNjE1IHNvIEJlYW5iYXkgc3RpbGwgd2lucyBhZnRlciBwYXlpbmcgY3VzdG9tcyEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdHJpZ2dlclRpbWU6IDEyLjAsXG4gICAgICAgIHRhcmlmZkNvZmZlZVBlckxhcHRvcDogMS4yNSxcbiAgICAgICAgdGl0bGU6ICdQZWFrIFRhcmlmZiBTdG9ybTogKzEuMjUgXHUyNjE1L0xhcHRvcCEnLFxuICAgICAgICBoZWFkbGluZTogJ0N1c3RvbXMgZHV0aWVzIHNvYXIgdG8gMS4yNSBcdTI2MTUgcGVyIExhcHRvcCEnLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnT25seSByYXRlcyBiZXR3ZWVuIDAuNzUgXHUyNjE1IGFuZCAxLjI1IFx1MjYxNSBrZWVwIGJvdGggaXNsYW5kcyB0aHJpdmluZyBiZXlvbmQgdGhlaXIgc29sbyBmcm9udGllcnMuIFN0ZWVyIGludG8gdGhlIGdvbGRlbiB6b25lIScsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgR0xPU1NBUllfVEVSTVM6IEdsb3NzYXJ5VGVybVtdID0gW1xuICB7XG4gICAgaWQ6ICdvcHBvcnR1bml0eV9jb3N0JyxcbiAgICB0ZXJtOiAnT3Bwb3J0dW5pdHkgQ29zdCcsXG4gICAgYmFkZ2U6ICdDb3JlIFJ1bGUnLFxuICAgIHNpbXBsZURlZjpcbiAgICAgICdXaGF0IHlvdSBnaXZlIHVwIHRvIG1ha2Ugb3IgY2hvb3NlIHNvbWV0aGluZyBlbHNlLiBUaW1lIGFuZCB3b3JrZXJzIGNhbiBvbmx5IGRvIG9uZSBqb2IgYXQgYSB0aW1lIScsXG4gICAgaGFyYm9yRXhhbXBsZTpcbiAgICAgICdPbiBUZWNoaGF2ZW4sIG1ha2luZyAxIExhcHRvcCBtZWFucyBnaXZpbmcgdXAgMSBDb2ZmZWUuIE9uIEJlYW5iYXksIG1ha2luZyAxIExhcHRvcCBtZWFucyBnaXZpbmcgdXAgMiBDb2ZmZWUuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ0lmIHlvdSBzcGVuZCAxIGhvdXIgc3R1ZHlpbmcgbWF0aCBpbnN0ZWFkIG9mIHByYWN0aWNpbmcgZ3VpdGFyLCB5b3VyIG9wcG9ydHVuaXR5IGNvc3QgaXMgMSBob3VyIG9mIGd1aXRhciBwcmFjdGljZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhYnNvbHV0ZV9hZHZhbnRhZ2UnLFxuICAgIHRlcm06ICdBYnNvbHV0ZSBBZHZhbnRhZ2UnLFxuICAgIGJhZGdlOiAnUHJvZHVjdGl2aXR5JyxcbiAgICBzaW1wbGVEZWY6XG4gICAgICAnQmVpbmcgYWJsZSB0byBwcm9kdWNlIE1PUkUgb2YgYSBnb29kIHRoYW4gc29tZW9uZSBlbHNlIHVzaW5nIHRoZSBzYW1lIGFtb3VudCBvZiB0aW1lIG9yIHJlc291cmNlcy4nLFxuICAgIGhhcmJvckV4YW1wbGU6XG4gICAgICAnVGVjaGhhdmVuIGhhcyBhbiBBYnNvbHV0ZSBBZHZhbnRhZ2UgaW4gQk9USCBMYXB0b3BzICg0MCB2cyAxMCkgYW5kIENvZmZlZSAoNDAgdnMgMjApIFx1MjAxNCB5ZXQgaXQgU1RJTEwgZ2FpbnMgZnJvbSB0cmFkaW5nIHdpdGggQmVhbmJheSEnLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnQSBzdGFyIGNoZWYgbWlnaHQgY2hvcCB2ZWdldGFibGVzIGZhc3RlciB0aGFuIGEgaGVscGVyLCBidXQgc3RpbGwgc2F2ZXMgdGltZSBieSBsZXR0aW5nIHRoZSBoZWxwZXIgY2hvcCB3aGlsZSB0aGUgY2hlZiBjb29rcy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjb21wYXJhdGl2ZV9hZHZhbnRhZ2UnLFxuICAgIHRlcm06ICdDb21wYXJhdGl2ZSBBZHZhbnRhZ2UnLFxuICAgIGJhZGdlOiAnV2luLVdpbiBTZWNyZXQnLFxuICAgIHNpbXBsZURlZjpcbiAgICAgICdCZWluZyBhYmxlIHRvIHByb2R1Y2UgYSBnb29kIGF0IGEgTE9XRVIgb3Bwb3J0dW5pdHkgY29zdCB0aGFuIHlvdXIgdHJhZGluZyBwYXJ0bmVyLicsXG4gICAgaGFyYm9yRXhhbXBsZTpcbiAgICAgICdUZWNoaGF2ZW4gZ2l2ZXMgdXAgb25seSAxIENvZmZlZSBwZXIgTGFwdG9wICh2cyBCZWFuYmF5XHUyMDE5cyAyIENvZmZlZSksIHNvIFRlY2hoYXZlbiBoYXMgQ29tcGFyYXRpdmUgQWR2YW50YWdlIGluIExhcHRvcHMuIEJlYW5iYXkgZ2l2ZXMgdXAgb25seSAwLjUgTGFwdG9wcyBwZXIgQ29mZmVlICh2cyBUZWNoaGF2ZW5cdTIwMTlzIDEgTGFwdG9wKSwgc28gQmVhbmJheSBoYXMgQ29tcGFyYXRpdmUgQWR2YW50YWdlIGluIENvZmZlZSEnLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnQ291bnRyaWVzIGV4cG9ydCBnb29kcyB0aGV5IG1ha2UgYXQgbG93ZXIgb3Bwb3J0dW5pdHkgY29zdCBhbmQgaW1wb3J0IGdvb2RzIHRoYXQgd291bGQgYmUgY29zdGx5IHRvIG1ha2UgYXQgaG9tZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwcGYnLFxuICAgIHRlcm06ICdQUEYgQ3VydmUgKFByb2R1Y3Rpb24gUG9zc2liaWxpdGllcyBGcm9udGllciknLFxuICAgIGJhZGdlOiAnQ2hhcnQnLFxuICAgIHNpbXBsZURlZjpcbiAgICAgICdBIGxpbmUgc2hvd2luZyB0aGUgbWF4aW11bSBjb21iaW5hdGlvbiBvZiB0d28gZ29vZHMgYW4gaXNsYW5kIGNhbiBtYWtlIG9uIGl0cyBvd24gd2l0aG91dCB0cmFkZS4nLFxuICAgIGhhcmJvckV4YW1wbGU6XG4gICAgICAnUG9pbnRzIE9OIHRoZSBsaW5lIHVzZSBhbGwgd29ya2VycyBlZmZpY2llbnRseS4gVHJhZGUgbGV0cyBib3RoIGlzbGFuZHMgcmVhY2ggZ29sZGVuIHBvaW50cyBPVVRTSURFIHRoZWlyIFBQRiBsaW5lIFx1MjAxNCBpbXBvc3NpYmxlIHRvIHJlYWNoIGFsb25lIScsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdFY29ub21pc3RzIHVzZSBQUEYgY3VydmVzIHRvIG1lYXN1cmUgYSBjb3VudHJ5XHUyMDE5cyBwcm9kdWN0aXZlIGxpbWl0cyBhbmQgc2VlIGhvdyB0cmFkZSBvciBuZXcgdGVjaG5vbG9neSBleHBhbmRzIHByb3NwZXJpdHkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3BlY2lhbGl6YXRpb24nLFxuICAgIHRlcm06ICdTcGVjaWFsaXphdGlvbicsXG4gICAgYmFkZ2U6ICdTdHJhdGVneScsXG4gICAgc2ltcGxlRGVmOlxuICAgICAgJ0ZvY3VzaW5nIHlvdXIgd29ya2VycyBhbmQgZmFjdG9yaWVzIG9uIHRoZSBnb29kIHdoZXJlIHlvdSBoYXZlIGEgQ29tcGFyYXRpdmUgQWR2YW50YWdlLCB0aGVuIHRyYWRpbmcgZm9yIHRoZSBvdGhlciBnb29kLicsXG4gICAgaGFyYm9yRXhhbXBsZTpcbiAgICAgICdXaGVuIFRlY2hoYXZlbiBmb2N1c2VzIG9uIExhcHRvcHMgYW5kIEJlYW5iYXkgZm9jdXNlcyBvbiBDb2ZmZWUsIHRvdGFsIHdvcmxkIGdvb2RzIGp1bXAgYWJvdmUgd2hhdCBib3RoIGlzbGFuZHMgY291bGQgbWFrZSBzb2xvIScsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdJbnN0ZWFkIG9mIGV2ZXJ5IGZhbWlseSBzZXdpbmcgY2xvdGhlcywgZmFybWluZyBmb29kLCBhbmQgYnVpbGRpbmcgcGhvbmVzLCBwZW9wbGUgc3BlY2lhbGl6ZSBpbiBjYXJlZXJzIGFuZCB0cmFkZSB3aXRoIG1vbmV5LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Rlcm1zX29mX3RyYWRlJyxcbiAgICB0ZXJtOiAnVGVybXMgb2YgVHJhZGUnLFxuICAgIGJhZGdlOiAnRXhjaGFuZ2UgUmF0ZScsXG4gICAgc2ltcGxlRGVmOlxuICAgICAgJ1RoZSBhZ3JlZWQgc3dhcCByYXRpbyBiZXR3ZWVuIHR3byBnb29kcyBcdTIwMTQgaG93IG1hbnkgdW5pdHMgb2Ygb25lIGdvb2QgdHJhZGUgZm9yIG9uZSB1bml0IG9mIHRoZSBvdGhlci4nLFxuICAgIGhhcmJvckV4YW1wbGU6XG4gICAgICAnRm9yIGJvdGggaXNsYW5kcyB0byB3aW4sIHRoZSBwcmljZSBvZiAxIExhcHRvcCBtdXN0IHNpdCBCRVRXRUVOIHRoZWlyIHR3byBvcHBvcnR1bml0eSBjb3N0cyAoZS5nLiwgYmV0d2VlbiAxLjAgYW5kIDIuMCBDb2ZmZWUpLicsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdJbnRlcm5hdGlvbmFsIGNvbW1vZGl0eSBwcmljZXMgYW5kIHRyYWRlIGFncmVlbWVudHMgZGV0ZXJtaW5lIHdoZXRoZXIgYm90aCB0cmFkaW5nIHBhcnRuZXJzIGJlbmVmaXQgZnJvbSBhbiBleGNoYW5nZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0YXJpZmYnLFxuICAgIHRlcm06ICdUYXJpZmYgKFRyYWRlIEJhcnJpZXIpJyxcbiAgICBiYWRnZTogJ0Rpc3J1cHRpb24nLFxuICAgIHNpbXBsZURlZjpcbiAgICAgICdBIGdvdmVybm1lbnQgdGF4IGNoYXJnZWQgb24gaW1wb3J0ZWQgZ29vZHMgY3Jvc3NpbmcgYSBib3JkZXIgb3IgaGFyYm9yLicsXG4gICAgaGFyYm9yRXhhbXBsZTpcbiAgICAgICdXaGVuIGEgMC41IFx1MjYxNSBUYXJpZmYgaGl0cywgQmVhbmJheSBwYXlzIHRoZSB0cmFkZSByYXRlIFBMVVMgMC41IFx1MjYxNSBjdXN0b21zIHRheC4gSWYgdGhlIHRvdGFsIGV4Y2VlZHMgQmVhbmJheVx1MjAxOXMgc29sbyBjb3N0LCBzaGlwcyBzdGFsbCB3aXRoIGEgcmVkIFRBUklGRiBISVQgc3RhbXAhJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ1RhcmlmZnMgcmFpc2UgcHJpY2VzIGZvciBidXllcnMgYW5kIHNocmluayB0aGUgcmFuZ2Ugb2YgbXV0dWFsbHkgYmVuZWZpY2lhbCB0cmFkZXMsIHNvbWV0aW1lcyBzdGFsbGluZyBnbG9iYWwgc3VwcGx5IGNoYWlucy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdnYWluc19mcm9tX3RyYWRlJyxcbiAgICB0ZXJtOiAnR2FpbnMgZnJvbSBUcmFkZScsXG4gICAgYmFkZ2U6ICdPdXRjb21lJyxcbiAgICBzaW1wbGVEZWY6XG4gICAgICAnVGhlIGV4dHJhIGdvb2RzIGVhY2ggcGFydG5lciBlbmpveXMgYWZ0ZXIgc3BlY2lhbGl6aW5nIGFuZCB0cmFkaW5nIGNvbXBhcmVkIHRvIHByb2R1Y2luZyBldmVyeXRoaW5nIGFsb25lLicsXG4gICAgaGFyYm9yRXhhbXBsZTpcbiAgICAgICdCb3RoIFRlY2hoYXZlbiBhbmQgQmVhbmJheSBlbmQgdXAgd2l0aCBNT1JFIExhcHRvcHMgQU5EIE1PUkUgQ29mZmVlIHRoYW4gdGhlaXIgc29sbyBjZWlsaW5ncyEnLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnVm9sdW50YXJ5LCBmYWlyIHRyYWRlIGlzIG5vdCBhIHplcm8tc3VtIGdhbWUgXHUyMDE0IGJvdGggc2lkZXMgY2FuIGNvbWUgb3V0IGFoZWFkIHdoZW4gc3BlY2lhbGl6YXRpb24gbG93ZXJzIG9wcG9ydHVuaXR5IGNvc3RzLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVF9QT1BVUFM6IFJlY29yZDxzdHJpbmcsIENvbmNlcHRQb3B1cD4gPSB7XG4gIHBwZl9pbnRybzoge1xuICAgIGlkOiAncHBmX2ludHJvJyxcbiAgICB0aXRsZTogJ1dlbGNvbWUgdG8gdGhlIFBQRiBDdXJ2ZSEnLFxuICAgIGJhZGdlOiAnTmV3IENvbmNlcHQnLFxuICAgIGJvZHk6ICdFYWNoIGlzbGFuZFx1MjAxOXMgUHJvZHVjdGlvbiBQb3NzaWJpbGl0aWVzIEZyb250aWVyIChQUEYpIHNob3dzIHRoZSBtb3N0IExhcHRvcHMgYW5kIENvZmZlZSBpdCBjYW4gbWFrZSBhbG9uZS4gRXZlbiB0aG91Z2ggVGVjaGhhdmVuIGNhbiBtYWtlIG1vcmUgb2YgQk9USCBnb29kcywgc3BlY2lhbGl6aW5nIGJ5IGxvd2VzdCBvcHBvcnR1bml0eSBjb3N0IGFuZCB0cmFkaW5nIGxldHMgQk9USCBpc2xhbmRzIGNvbnN1bWUgT1VUU0lERSB0aGVpciBzb2xvIGN1cnZlcyEnLFxuICAgIHRpcDogJ0NvbXBhcmUgdGhlIE9wcG9ydHVuaXR5IENvc3QgYmFkZ2VzIHVuZGVyIGVhY2ggY2hhcnQgdG8gc2VlIHdobyBtYWtlcyBlYWNoIGdvb2QgbW9yZSBjaGVhcGx5LicsXG4gIH0sXG4gIHRhcmlmZl9pbnRybzoge1xuICAgIGlkOiAndGFyaWZmX2ludHJvJyxcbiAgICB0aXRsZTogJ1dhdGNoIE91dCBmb3IgVGFyaWZmIFNwaWtlcyEnLFxuICAgIGJhZGdlOiAnVHJhZGUgQmFycmllcicsXG4gICAgYm9keTogJ0EgVGFyaWZmIGlzIGEgY3VzdG9tcyB0YXggb24gaW1wb3J0ZWQgY2FyZ28uIFdoZW4gYSB0YXJpZmYgaGl0cywgdGhlIGltcG9ydGluZyBpc2xhbmQgcGF5cyB0aGUgZXhjaGFuZ2UgcmF0ZSBQTFVTIHRoZSB0YXJpZmYgZmVlLiBJZiB0aGF0IHRvdGFsIGJlYXRzIHRoZWlyIG93biBzb2xvIGNvc3QsIGNhcmdvIHNoaXBzIHN0YWxsIHdpdGggYSByZWQgVEFSSUZGIEhJVCBzdGFtcCEnLFxuICAgIHRpcDogJ0tlZXAgeW91ciBleWUgb24gdGhlIHJlZCBUYXJpZmYgV2VkZ2Ugb24gdGhlIFRlcm1zIG9mIFRyYWRlIGJhciBhbmQgc2xpZGUgdGhlIHJhdGUgYmFjayBpbnRvIHRoZSBncmVlbiBXaW4tV2luIHpvbmUuJyxcbiAgfSxcbiAgcHJvZHVjdGl2aXR5X3NoaWZ0OiB7XG4gICAgaWQ6ICdwcm9kdWN0aXZpdHlfc2hpZnQnLFxuICAgIHRpdGxlOiAnU2hpZnRpbmcgUHJvZHVjdGlvbiBGcm9udGllcnMhJyxcbiAgICBiYWRnZTogJ1JlYWwtV29ybGQgRWNvbm9taWNzJyxcbiAgICBib2R5OiAnQmVhbmJheSBqdXN0IHVwZ3JhZGVkIGl0cyBjb2ZmZWUgdGVycmFjZXMhIEl0cyBQUEYgY3VydmUgZXhwYW5kZWQgb3V0d2FyZCwgY2hhbmdpbmcgaXRzIG9wcG9ydHVuaXR5IGNvc3QgZnJvbSAyLjAgXHUyNjE1IHRvIDMuMCBcdTI2MTUgcGVyIExhcHRvcC4gSW4gcmVhbCBlY29ub21pZXMsIG5ldyB0ZWNobm9sb2d5IGNvbnN0YW50bHkgc2hpZnRzIGNvbXBhcmF0aXZlIGFkdmFudGFnZSBhbmQgd2luLXdpbiB0cmFkZSBwcmljZXMuJyxcbiAgICB0aXA6ICdDaGVjayB0aGUgdXBkYXRlZCBPcHBvcnR1bml0eSBDb3N0IGJhZGdlcyB3aGVuZXZlciBhbiBpc2xhbmQgdXBncmFkZXMgaXRzIGNhcGFjaXR5LicsXG4gIH0sXG59O1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0T3Bwb3J0dW5pdHlDb3N0cyhpc2xhbmQ6IElzbGFuZENvbmZpZyk6IHtcbiAgb2NMYXB0b3BJbkNvZmZlZTogbnVtYmVyO1xuICBvY0NvZmZlZUluTGFwdG9wczogbnVtYmVyO1xufSB7XG4gIHJldHVybiB7XG4gICAgb2NMYXB0b3BJbkNvZmZlZTogaXNsYW5kLm1heENvZmZlZSAvIGlzbGFuZC5tYXhMYXB0b3BzLFxuICAgIG9jQ29mZmVlSW5MYXB0b3BzOiBpc2xhbmQubWF4TGFwdG9wcyAvIGlzbGFuZC5tYXhDb2ZmZWUsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRQcm9kdWN0aW9uUG9pbnQoXG4gIGlzbGFuZDogSXNsYW5kQ29uZmlnLFxuICBzcGVjOiBTcGVjaWFsaXphdGlvblxuKTogeyBsYXB0b3BzOiBudW1iZXI7IGNvZmZlZTogbnVtYmVyIH0ge1xuICBpZiAoc3BlYyA9PT0gJ3NvbG8nKSB7XG4gICAgcmV0dXJuIHsgbGFwdG9wczogaXNsYW5kLnNvbG9MYXB0b3BzLCBjb2ZmZWU6IGlzbGFuZC5zb2xvQ29mZmVlIH07XG4gIH1cbiAgaWYgKHNwZWMgPT09ICdsYXB0b3BzJykge1xuICAgIGNvbnN0IGxhcHRvcHMgPSBOdW1iZXIoKGlzbGFuZC5tYXhMYXB0b3BzICogaXNsYW5kLnNwZWNGb2N1cykudG9GaXhlZCgyKSk7XG4gICAgY29uc3QgY29mZmVlID0gTnVtYmVyKChpc2xhbmQubWF4Q29mZmVlICogKDEgLSBpc2xhbmQuc3BlY0ZvY3VzKSkudG9GaXhlZCgyKSk7XG4gICAgcmV0dXJuIHsgbGFwdG9wcywgY29mZmVlIH07XG4gIH1cbiAgLy8gc3BlYyA9PT0gJ2NvZmZlZSdcbiAgY29uc3QgY29mZmVlID0gTnVtYmVyKChpc2xhbmQubWF4Q29mZmVlICogaXNsYW5kLnNwZWNGb2N1cykudG9GaXhlZCgyKSk7XG4gIGNvbnN0IGxhcHRvcHMgPSBOdW1iZXIoKGlzbGFuZC5tYXhMYXB0b3BzICogKDEgLSBpc2xhbmQuc3BlY0ZvY3VzKSkudG9GaXhlZCgyKSk7XG4gIHJldHVybiB7IGxhcHRvcHMsIGNvZmZlZSB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZXZhbHVhdGVUcmFkZShcbiAgcXVhcnRlcjogUXVhcnRlckNvbmZpZyxcbiAgc3BlY0E6IFNwZWNpYWxpemF0aW9uLFxuICBzcGVjQjogU3BlY2lhbGl6YXRpb24sXG4gIHJhdGU6IG51bWJlcixcbiAgdGFyaWZmOiBudW1iZXJcbik6IFRyYWRlRXZhbHVhdGlvbiB7XG4gIGNvbnN0IHsgaXNsYW5kQSwgaXNsYW5kQiwgdHJhZGVWb2x1bWVMYXB0b3BzIH0gPSBxdWFydGVyO1xuICBjb25zdCBvY0EgPSBnZXRPcHBvcnR1bml0eUNvc3RzKGlzbGFuZEEpO1xuICBjb25zdCBvY0IgPSBnZXRPcHBvcnR1bml0eUNvc3RzKGlzbGFuZEIpO1xuXG4gIGNvbnN0IHByb2RBID0gZ2V0UHJvZHVjdGlvblBvaW50KGlzbGFuZEEsIHNwZWNBKTtcbiAgY29uc3QgcHJvZEIgPSBnZXRQcm9kdWN0aW9uUG9pbnQoaXNsYW5kQiwgc3BlY0IpO1xuXG4gIGNvbnN0IGVmZmVjdGl2ZVJhdGVBID0gcmF0ZTsgLy8gVGVjaGhhdmVuIHJlY2VpdmVzIGByYXRlYCBjb2ZmZWUgcGVyIGxhcHRvcCBleHBvcnRlZFxuICBjb25zdCBlZmZlY3RpdmVSYXRlQiA9IHJhdGUgKyB0YXJpZmY7IC8vIEJlYW5iYXkgcGF5cyBgcmF0ZSArIHRhcmlmZmAgY29mZmVlIHBlciBsYXB0b3AgaW1wb3J0ZWRcblxuICAvLyBXaW4td2luIGNvcnJpZG9yIHdoZW4gVGVjaGhhdmVuIHNwZWNpYWxpemVzIGluIExhcHRvcHMgJiBCZWFuYmF5IGluIENvZmZlZTpcbiAgLy8gVGVjaGhhdmVuIG5lZWRzIGVmZmVjdGl2ZVJhdGVBID4gb2NBLm9jTGFwdG9wSW5Db2ZmZWVcbiAgLy8gQmVhbmJheSBuZWVkcyBlZmZlY3RpdmVSYXRlQiA8IG9jQi5vY0xhcHRvcEluQ29mZmVlID0+IHJhdGUgPCBvY0Iub2NMYXB0b3BJbkNvZmZlZSAtIHRhcmlmZlxuICBjb25zdCBtYXJnaW4gPSAwLjAyO1xuICBjb25zdCB3aW5NaW4gPSBOdW1iZXIoKG9jQS5vY0xhcHRvcEluQ29mZmVlICsgbWFyZ2luKS50b0ZpeGVkKDIpKTtcbiAgY29uc3Qgd2luTWF4ID0gTnVtYmVyKChvY0Iub2NMYXB0b3BJbkNvZmZlZSAtIHRhcmlmZiAtIG1hcmdpbikudG9GaXhlZCgyKSk7XG4gIGNvbnN0IHRhcmlmZkltcG9zc2libGUgPSB3aW5NaW4gPj0gd2luTWF4O1xuXG4gIGxldCBzdGF0dXM6IFRyYWRlU3RhdHVzID0gJ3dpbl93aW4nO1xuICBsZXQgY2FuU2hpcCA9IGZhbHNlO1xuICBsZXQgc3RhdHVzTGFiZWwgPSAnV2luLVdpbiBUcmFkZSEnO1xuICBsZXQgc3RhdHVzSGludCA9ICdCb3RoIGlzbGFuZHMgY29uc3VtZSBCRVlPTkQgdGhlaXIgc29sbyBQUEYgbGltaXRzISc7XG5cbiAgbGV0IGNvbnNBTCA9IHByb2RBLmxhcHRvcHM7XG4gIGxldCBjb25zQUMgPSBwcm9kQS5jb2ZmZWU7XG4gIGxldCBjb25zQkwgPSBwcm9kQi5sYXB0b3BzO1xuICBsZXQgY29uc0JDID0gcHJvZEIuY29mZmVlO1xuXG4gIGlmIChzcGVjQSA9PT0gJ3NvbG8nIHx8IHNwZWNCID09PSAnc29sbycpIHtcbiAgICBzdGF0dXMgPSAnbm9fc3BlY2lhbGl6YXRpb24nO1xuICAgIHN0YXR1c0xhYmVsID0gJ1NvbG8gUHJvZHVjdGlvbic7XG4gICAgc3RhdHVzSGludCA9ICdTcGVjaWFsaXplIGJvdGggaXNsYW5kcyB0byB1bmxvY2sgdHJhZGUgcm91dGVzISc7XG4gIH0gZWxzZSBpZiAoc3BlY0EgPT09IHNwZWNCKSB7XG4gICAgc3RhdHVzID0gJ3NhbWVfc3BlY2lhbGl6YXRpb24nO1xuICAgIHN0YXR1c0xhYmVsID0gJ1NhbWUgU3BlY2lhbHR5JztcbiAgICBzdGF0dXNIaW50ID0gJ0JvdGggaXNsYW5kcyBwaWNrZWQgdGhlIHNhbWUgZ29vZCEgUGljayBjb21wbGVtZW50YXJ5IHNwZWNpYWx0aWVzLic7XG4gIH0gZWxzZSBpZiAoc3BlY0EgPT09ICdjb2ZmZWUnICYmIHNwZWNCID09PSAnbGFwdG9wcycpIHtcbiAgICBzdGF0dXMgPSAnd3Jvbmdfc3BlY2lhbGl6YXRpb24nO1xuICAgIHN0YXR1c0xhYmVsID0gJ1dyb25nIENvbXBhcmF0aXZlIEFkdmFudGFnZSc7XG4gICAgc3RhdHVzSGludCA9IGBUZWNoaGF2ZW4gaGFzIGxvd2VyIGNvc3QgaW4gTGFwdG9wcyAoJHtvY0Eub2NMYXB0b3BJbkNvZmZlZS50b0ZpeGVkKDIpfVx1MjYxNSB2cyAke29jQi5vY0xhcHRvcEluQ29mZmVlLnRvRml4ZWQoMil9XHUyNjE1KS4gU3dhcCBzcGVjaWFsdGllcyFgO1xuICB9IGVsc2Uge1xuICAgIC8vIENvcnJlY3Qgc3BlY2lhbGl6YXRpb246IEEgLT4gbGFwdG9wcywgQiAtPiBjb2ZmZWVcbiAgICBjb25zdCBxID0gdHJhZGVWb2x1bWVMYXB0b3BzO1xuICAgIGNvbnN0IGNvZmZlZVJlY2VpdmVkQnlBID0gcSAqIGVmZmVjdGl2ZVJhdGVBO1xuICAgIGNvbnN0IGNvZmZlZVBhaWRCeUIgPSBxICogZWZmZWN0aXZlUmF0ZUI7XG5cbiAgICBjb25zQUwgPSBwcm9kQS5sYXB0b3BzIC0gcTtcbiAgICBjb25zQUMgPSBwcm9kQS5jb2ZmZWUgKyBjb2ZmZWVSZWNlaXZlZEJ5QTtcbiAgICBjb25zQkwgPSBwcm9kQi5sYXB0b3BzICsgcTtcbiAgICBjb25zQkMgPSBNYXRoLm1heCgwLCBwcm9kQi5jb2ZmZWUgLSBjb2ZmZWVQYWlkQnlCKTtcblxuICAgIGNvbnN0IGFXaW5zID0gZWZmZWN0aXZlUmF0ZUEgPiBvY0Eub2NMYXB0b3BJbkNvZmZlZSArIDAuMDA1O1xuICAgIGNvbnN0IGJXaW5zID0gZWZmZWN0aXZlUmF0ZUIgPCBvY0Iub2NMYXB0b3BJbkNvZmZlZSAtIDAuMDA1O1xuICAgIGNvbnN0IGJXb3VsZFdpbldpdGhvdXRUYXJpZmYgPSByYXRlIDwgb2NCLm9jTGFwdG9wSW5Db2ZmZWUgLSAwLjAwNTtcblxuICAgIGlmIChhV2lucyAmJiBiV2lucykge1xuICAgICAgc3RhdHVzID0gJ3dpbl93aW4nO1xuICAgICAgY2FuU2hpcCA9IHRydWU7XG4gICAgICBzdGF0dXNMYWJlbCA9ICdXaW4tV2luIFJvdXRlIEFjdGl2ZSEnO1xuICAgICAgc3RhdHVzSGludCA9IGBCb3RoIGlzbGFuZHMgYmVhdCB0aGVpciBzb2xvIGNlaWxpbmdzISAoJHtyYXRlLnRvRml4ZWQoMil9IFx1MjYxNS9cdUQ4M0RcdURDQkIke3RhcmlmZiA+IDAgPyBgLCArJHt0YXJpZmYudG9GaXhlZCgyKX0gdGFyaWZmYCA6ICcnfSlgO1xuICAgIH0gZWxzZSBpZiAoIWJXaW5zICYmIGJXb3VsZFdpbldpdGhvdXRUYXJpZmYgJiYgdGFyaWZmID4gMCkge1xuICAgICAgc3RhdHVzID0gJ3RhcmlmZl9ibG9ja2VkJztcbiAgICAgIGNhblNoaXAgPSBmYWxzZTtcbiAgICAgIHN0YXR1c0xhYmVsID0gJ1RBUklGRiBISVQgXHUyMDE0IFN0YWxsZWQhJztcbiAgICAgIHN0YXR1c0hpbnQgPSBgV2l0aCArJHt0YXJpZmYudG9GaXhlZCgyKX0gXHUyNjE1IHRhcmlmZiwgQmVhbmJheSBwYXlzICR7ZWZmZWN0aXZlUmF0ZUIudG9GaXhlZCgyKX0gXHUyNjE1ICg+ICR7b2NCLm9jTGFwdG9wSW5Db2ZmZWUudG9GaXhlZCgyKX0gXHUyNjE1IHNvbG8gY29zdCkuIExvd2VyIHJhdGUgYmVsb3cgJHsob2NCLm9jTGFwdG9wSW5Db2ZmZWUgLSB0YXJpZmYpLnRvRml4ZWQoMil9IFx1MjYxNSFgO1xuICAgIH0gZWxzZSBpZiAoIWFXaW5zKSB7XG4gICAgICBzdGF0dXMgPSAndW5mYWlyX3RvX2EnO1xuICAgICAgY2FuU2hpcCA9IGZhbHNlO1xuICAgICAgc3RhdHVzTGFiZWwgPSAnVW5mYWlyIHRvIFRlY2hoYXZlbic7XG4gICAgICBzdGF0dXNIaW50ID0gYFRlY2hoYXZlbiB3b24ndCBzZWxsIExhcHRvcHMgZm9yICR7cmF0ZS50b0ZpeGVkKDIpfSBcdTI2MTUgKGl0cyBzb2xvIGNvc3QgaXMgJHtvY0Eub2NMYXB0b3BJbkNvZmZlZS50b0ZpeGVkKDIpfSBcdTI2MTUpLiBSYWlzZSB0aGUgcmF0ZSFgO1xuICAgIH0gZWxzZSB7XG4gICAgICBzdGF0dXMgPSAndW5mYWlyX3RvX2InO1xuICAgICAgY2FuU2hpcCA9IGZhbHNlO1xuICAgICAgc3RhdHVzTGFiZWwgPSAnVW5mYWlyIHRvIEJlYW5iYXknO1xuICAgICAgc3RhdHVzSGludCA9IGBCZWFuYmF5IHdvbid0IHBheSAke2VmZmVjdGl2ZVJhdGVCLnRvRml4ZWQoMil9IFx1MjYxNSBwZXIgTGFwdG9wIChpdHMgc29sbyBjb3N0IGlzICR7b2NCLm9jTGFwdG9wSW5Db2ZmZWUudG9GaXhlZCgyKX0gXHUyNjE1KS4gTG93ZXIgdGhlIHJhdGUhYDtcbiAgICB9XG4gIH1cblxuICBjb25zdCBidWlsZFJlc3VsdCA9IChcbiAgICBpc2xhbmQ6IElzbGFuZENvbmZpZyxcbiAgICBvYzogeyBvY0xhcHRvcEluQ29mZmVlOiBudW1iZXI7IG9jQ29mZmVlSW5MYXB0b3BzOiBudW1iZXIgfSxcbiAgICBwcm9kOiB7IGxhcHRvcHM6IG51bWJlcjsgY29mZmVlOiBudW1iZXIgfSxcbiAgICBjTDogbnVtYmVyLFxuICAgIGNDOiBudW1iZXJcbiAgKTogSXNsYW5kVHJhZGVSZXN1bHQgPT4ge1xuICAgIC8vIE9ubHkgYXBwbHkgdHJhZGUgY29uc3VtcHRpb24gaWYgc2hpcHBpbmcgaXMgYWN0aXZlOyBvdGhlcndpc2Ugc2hvdyBzb2xvL3Byb2R1Y3Rpb24gcG9pbnRcbiAgICBjb25zdCBmaW5hbEwgPSBjYW5TaGlwID8gY0wgOiBwcm9kLmxhcHRvcHM7XG4gICAgY29uc3QgZmluYWxDID0gY2FuU2hpcCA/IGNDIDogcHJvZC5jb2ZmZWU7XG4gICAgY29uc3QgcHBmRXF1aXYgPSBmaW5hbEwgKiBvYy5vY0xhcHRvcEluQ29mZmVlICsgZmluYWxDO1xuICAgIGNvbnN0IHBwZkV4cGFuc2lvblBjdCA9IE51bWJlcigoKChwcGZFcXVpdiAtIGlzbGFuZC5tYXhDb2ZmZWUpIC8gaXNsYW5kLm1heENvZmZlZSkgKiAxMDApLnRvRml4ZWQoMSkpO1xuICAgIHJldHVybiB7XG4gICAgICBwcm9kdWNlZExhcHRvcHM6IE51bWJlcihwcm9kLmxhcHRvcHMudG9GaXhlZCgxKSksXG4gICAgICBwcm9kdWNlZENvZmZlZTogTnVtYmVyKHByb2QuY29mZmVlLnRvRml4ZWQoMSkpLFxuICAgICAgY29uc3VtZWRMYXB0b3BzOiBOdW1iZXIoZmluYWxMLnRvRml4ZWQoMSkpLFxuICAgICAgY29uc3VtZWRDb2ZmZWU6IE51bWJlcihmaW5hbEMudG9GaXhlZCgxKSksXG4gICAgICBzb2xvTGFwdG9wczogaXNsYW5kLnNvbG9MYXB0b3BzLFxuICAgICAgc29sb0NvZmZlZTogaXNsYW5kLnNvbG9Db2ZmZWUsXG4gICAgICBnYWluTGFwdG9wczogTnVtYmVyKChmaW5hbEwgLSBpc2xhbmQuc29sb0xhcHRvcHMpLnRvRml4ZWQoMSkpLFxuICAgICAgZ2FpbkNvZmZlZTogTnVtYmVyKChmaW5hbEMgLSBpc2xhbmQuc29sb0NvZmZlZSkudG9GaXhlZCgxKSksXG4gICAgICBwcGZFeHBhbnNpb25QY3QsXG4gICAgICBpc0dhaW5pbmc6IGNhblNoaXAgJiYgcHBmRXhwYW5zaW9uUGN0ID4gMC4yLFxuICAgICAgb2NMYXB0b3BJbkNvZmZlZTogTnVtYmVyKG9jLm9jTGFwdG9wSW5Db2ZmZWUudG9GaXhlZCgyKSksXG4gICAgICBvY0NvZmZlZUluTGFwdG9wczogTnVtYmVyKG9jLm9jQ29mZmVlSW5MYXB0b3BzLnRvRml4ZWQoMikpLFxuICAgIH07XG4gIH07XG5cbiAgY29uc3QgcmVzQSA9IGJ1aWxkUmVzdWx0KGlzbGFuZEEsIG9jQSwgcHJvZEEsIGNvbnNBTCwgY29uc0FDKTtcbiAgY29uc3QgcmVzQiA9IGJ1aWxkUmVzdWx0KGlzbGFuZEIsIG9jQiwgcHJvZEIsIGNvbnNCTCwgY29uc0JDKTtcblxuICBjb25zdCB0b3RhbEJvbnVzR29vZHMgPSBjYW5TaGlwXG4gICAgPyBOdW1iZXIoXG4gICAgICAgIChcbiAgICAgICAgICBNYXRoLm1heCgwLCByZXNBLmdhaW5MYXB0b3BzKSArXG4gICAgICAgICAgTWF0aC5tYXgoMCwgcmVzQS5nYWluQ29mZmVlKSArXG4gICAgICAgICAgTWF0aC5tYXgoMCwgcmVzQi5nYWluTGFwdG9wcykgK1xuICAgICAgICAgIE1hdGgubWF4KDAsIHJlc0IuZ2FpbkNvZmZlZSlcbiAgICAgICAgKS50b0ZpeGVkKDEpXG4gICAgICApXG4gICAgOiAwO1xuXG4gIHJldHVybiB7XG4gICAgc3RhdHVzLFxuICAgIGNhblNoaXAsXG4gICAgc3RhdHVzTGFiZWwsXG4gICAgc3RhdHVzSGludCxcbiAgICByYXRlLFxuICAgIHRhcmlmZixcbiAgICBlZmZlY3RpdmVSYXRlQTogTnVtYmVyKGVmZmVjdGl2ZVJhdGVBLnRvRml4ZWQoMikpLFxuICAgIGVmZmVjdGl2ZVJhdGVCOiBOdW1iZXIoZWZmZWN0aXZlUmF0ZUIudG9GaXhlZCgyKSksXG4gICAgd2luTWluLFxuICAgIHdpbk1heCxcbiAgICB0YXJpZmZJbXBvc3NpYmxlLFxuICAgIGlzbGFuZEE6IHJlc0EsXG4gICAgaXNsYW5kQjogcmVzQixcbiAgICB0b3RhbEJvbnVzR29vZHMsXG4gIH07XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBRdWFydGVyQ29uZmlnLCBUcmFkZUV2YWx1YXRpb24gfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBGbG9hdGluZ1BvcHVwIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHRleHQ6IHN0cmluZztcbiAgY29sb3I6IHN0cmluZztcbiAgYWdlOiBudW1iZXI7XG4gIG1heEFnZTogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIENhcmdvU2hpcCB7XG4gIGlkOiBudW1iZXI7XG4gIC8qKiAnQXRvQicgY2FycmllcyBsYXB0b3BzIHJpZ2h0OyAnQnRvQScgY2FycmllcyBjb2ZmZWUgbGVmdCAqL1xuICBkaXJlY3Rpb246ICdBdG9CJyB8ICdCdG9BJztcbiAgLyoqIDAuLjEgcHJvZ3Jlc3MgYWxvbmcgcm91dGUgKi9cbiAgcHJvZ3Jlc3M6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgbGFuZU9mZnNldDogbnVtYmVyO1xuICBzdGFsbGVkOiBib29sZWFuO1xuICBzdGFtcEFnZTogbnVtYmVyOyAvLyA+PSAwIHdoZW4gcmVkIHRhcmlmZiBzdGFtcCBoYXMgc2xhcHBlZCBvbnRvIHRoaXMgc2hpcFxuICBzdGFtcFRleHQ6IHN0cmluZztcbiAgc3RhbXBBbmdsZTogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIENsb3VkUHVmZiB7XG4gIHg6IG51bWJlcjsgLy8gMC4uMSBub3JtYWxpemVkXG4gIHk6IG51bWJlcjsgLy8gMC4uMC4zNSBub3JtYWxpemVkXG4gIHNjYWxlOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2VhZ3VsbCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBzY2FsZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgSGFyYm9yQ2FudmFzIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcblxuICBwcml2YXRlIGltZ1RlY2hoYXZlbjogSFRNTEltYWdlRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGltZ0JlYW5iYXk6IEhUTUxJbWFnZUVsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBpbWdTaGlwTGFwdG9wczogSFRNTEltYWdlRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGltZ1NoaXBDb2ZmZWU6IEhUTUxJbWFnZUVsZW1lbnQgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIHRpbWUgPSAwO1xuICBwcml2YXRlIHNoYWtlVGltZSA9IDA7XG4gIHByaXZhdGUgc2hha2VJbnRlbnNpdHkgPSAwO1xuICBwcml2YXRlIHNoaXBzOiBDYXJnb1NoaXBbXSA9IFtdO1xuICBwcml2YXRlIHBvcHVwczogRmxvYXRpbmdQb3B1cFtdID0gW107XG4gIHByaXZhdGUgY2xvdWRzOiBDbG91ZFB1ZmZbXSA9IFtdO1xuICBwcml2YXRlIGd1bGxzOiBTZWFndWxsW10gPSBbXTtcbiAgcHJpdmF0ZSBuZXh0U2hpcElkID0gMTtcbiAgcHJpdmF0ZSBzcGF3blRpbWVyID0gMDtcblxuICAvKiogVmlzaWJsZSBoYXJib3IgdmVydGljYWwgYmFuZCAocGl4ZWxzIGZyb20gdG9wICYgYm90dG9tIHJlc2VydmVkIGZvciBIVUQvZGVjaykgKi9cbiAgcHJpdmF0ZSB0b3BJbnNldCA9IDY0O1xuICBwcml2YXRlIGJvdHRvbUluc2V0ID0gMjQwO1xuXG4gIHB1YmxpYyBvblNoaXBtZW50RGVsaXZlcmVkOiAoKGRpcmVjdGlvbjogJ0F0b0InIHwgJ0J0b0EnKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgYWNxdWlyZSAyRCBjb250ZXh0IGZvciBoYXJib3IgY2FudmFzJyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG5cbiAgICAvLyBTZWVkIGdlbnRsZSBjbG91ZHMgYW5kIHNlYWd1bGxzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA1OyBpKyspIHtcbiAgICAgIHRoaXMuY2xvdWRzLnB1c2goe1xuICAgICAgICB4OiAoaSAqIDAuMjMgKyAwLjA4KSAlIDEsXG4gICAgICAgIHk6IDAuMDYgKyAoaSAlIDMpICogMC4wNTUsXG4gICAgICAgIHNjYWxlOiAwLjc1ICsgKGkgJSAzKSAqIDAuMjIsXG4gICAgICAgIHNwZWVkOiAwLjAwOCArIChpICUgMikgKiAwLjAwNCxcbiAgICAgIH0pO1xuICAgIH1cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgdGhpcy5ndWxscy5wdXNoKHtcbiAgICAgICAgeDogMC4yICsgaSAqIDAuMixcbiAgICAgICAgeTogMC4xOCArIChpICUgMikgKiAwLjA5LFxuICAgICAgICB2eDogKGkgJSAyID09PSAwID8gMSA6IC0xKSAqICgwLjAyNSArIGkgKiAwLjAwNSksXG4gICAgICAgIHBoYXNlOiBpICogMS40LFxuICAgICAgICBzY2FsZTogMC43NSArIChpICUgMikgKiAwLjIsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmxvYWRTcHJpdGVzKCk7XG4gICAgdGhpcy5zZWVkSW5pdGlhbFNoaXBzKCk7XG4gIH1cblxuICBwcml2YXRlIGxvYWRTcHJpdGVzKCk6IHZvaWQge1xuICAgIGNvbnN0IGxvYWQgPSAoc3JjOiBzdHJpbmcsIGFzc2lnbjogKGltZzogSFRNTEltYWdlRWxlbWVudCkgPT4gdm9pZCkgPT4ge1xuICAgICAgY29uc3QgaW1nID0gbmV3IEltYWdlKCk7XG4gICAgICBpbWcub25sb2FkID0gKCkgPT4gYXNzaWduKGltZyk7XG4gICAgICBpbWcuc3JjID0gc3JjO1xuICAgIH07XG4gICAgbG9hZCgnYXNzZXRzL3Nwcml0ZXMvaXNsYW5kX3RlY2hoYXZlbi5wbmcnLCAoaW1nKSA9PiAodGhpcy5pbWdUZWNoaGF2ZW4gPSBpbWcpKTtcbiAgICBsb2FkKCdhc3NldHMvc3ByaXRlcy9pc2xhbmRfYmVhbmJheS5wbmcnLCAoaW1nKSA9PiAodGhpcy5pbWdCZWFuYmF5ID0gaW1nKSk7XG4gICAgbG9hZCgnYXNzZXRzL3Nwcml0ZXMvc2hpcF9sYXB0b3BzLnBuZycsIChpbWcpID0+ICh0aGlzLmltZ1NoaXBMYXB0b3BzID0gaW1nKSk7XG4gICAgbG9hZCgnYXNzZXRzL3Nwcml0ZXMvc2hpcF9jb2ZmZWUucG5nJywgKGltZykgPT4gKHRoaXMuaW1nU2hpcENvZmZlZSA9IGltZykpO1xuICB9XG5cbiAgcHVibGljIHNldEluc2V0cyh0b3BQeDogbnVtYmVyLCBib3R0b21QeDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50b3BJbnNldCA9IHRvcFB4O1xuICAgIHRoaXMuYm90dG9tSW5zZXQgPSBib3R0b21QeDtcbiAgfVxuXG4gIHB1YmxpYyByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIHRoaXMud2lkdGggPSBNYXRoLm1heCgzMjAsIHJlY3Qud2lkdGggfHwgd2luZG93LmlubmVyV2lkdGgpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5tYXgoMjQwLCByZWN0LmhlaWdodCB8fCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZCh0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWVkSW5pdGlhbFNoaXBzKCk6IHZvaWQge1xuICAgIHRoaXMuc2hpcHMgPSBbXG4gICAgICB7XG4gICAgICAgIGlkOiB0aGlzLm5leHRTaGlwSWQrKyxcbiAgICAgICAgZGlyZWN0aW9uOiAnQXRvQicsXG4gICAgICAgIHByb2dyZXNzOiAwLjI4LFxuICAgICAgICBzcGVlZDogMC4xNDUsXG4gICAgICAgIGxhbmVPZmZzZXQ6IC0yMixcbiAgICAgICAgc3RhbGxlZDogZmFsc2UsXG4gICAgICAgIHN0YW1wQWdlOiAtMSxcbiAgICAgICAgc3RhbXBUZXh0OiAnVEFSSUZGIEhJVCEnLFxuICAgICAgICBzdGFtcEFuZ2xlOiAtMC4xOCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiB0aGlzLm5leHRTaGlwSWQrKyxcbiAgICAgICAgZGlyZWN0aW9uOiAnQnRvQScsXG4gICAgICAgIHByb2dyZXNzOiAwLjM0LFxuICAgICAgICBzcGVlZDogMC4xNDUsXG4gICAgICAgIGxhbmVPZmZzZXQ6IDI0LFxuICAgICAgICBzdGFsbGVkOiBmYWxzZSxcbiAgICAgICAgc3RhbXBBZ2U6IC0xLFxuICAgICAgICBzdGFtcFRleHQ6ICdUQVJJRkYgSElUIScsXG4gICAgICAgIHN0YW1wQW5nbGU6IDAuMTYsXG4gICAgICB9LFxuICAgIF07XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclRhcmlmZlN0YW1wKGxhYmVsID0gJ1RBUklGRiBISVQhJyk6IHZvaWQge1xuICAgIHRoaXMuc2hha2VUaW1lID0gMC40MjtcbiAgICB0aGlzLnNoYWtlSW50ZW5zaXR5ID0gNztcblxuICAgIGlmICh0aGlzLnNoaXBzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5zZWVkSW5pdGlhbFNoaXBzKCk7XG4gICAgfVxuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNoaXBzKSB7XG4gICAgICBzLnN0YWxsZWQgPSB0cnVlO1xuICAgICAgcy5zdGFtcEFnZSA9IDA7XG4gICAgICBzLnN0YW1wVGV4dCA9IGxhYmVsO1xuICAgICAgcy5zdGFtcEFuZ2xlID0gcy5kaXJlY3Rpb24gPT09ICdBdG9CJyA/IC0wLjE3IDogMC4xNTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY2xlYXJUYXJpZmZTdGFtcHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2hpcHMpIHtcbiAgICAgIHMuc3RhbGxlZCA9IGZhbHNlO1xuICAgICAgcy5zdGFtcEFnZSA9IC0xO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBhZGRQb3B1cChub3JtWDogbnVtYmVyLCBub3JtWTogbnVtYmVyLCB0ZXh0OiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnBvcHVwcy5wdXNoKHtcbiAgICAgIHg6IG5vcm1YLFxuICAgICAgeTogbm9ybVksXG4gICAgICB0ZXh0LFxuICAgICAgY29sb3IsXG4gICAgICBhZ2U6IDAsXG4gICAgICBtYXhBZ2U6IDEuNyxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoXG4gICAgZHQ6IG51bWJlcixcbiAgICBpc1RpdGxlRGVtbzogYm9vbGVhbixcbiAgICBldmFsdWF0aW9uOiBUcmFkZUV2YWx1YXRpb24gfCBudWxsXG4gICk6IHZvaWQge1xuICAgIHRoaXMudGltZSArPSBkdDtcbiAgICBpZiAodGhpcy5zaGFrZVRpbWUgPiAwKSB7XG4gICAgICB0aGlzLnNoYWtlVGltZSA9IE1hdGgubWF4KDAsIHRoaXMuc2hha2VUaW1lIC0gZHQpO1xuICAgIH1cblxuICAgIC8vIENsb3VkcyAmIGd1bGxzIGFsd2F5cyBkcmlmdCBnZW50bHlcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jbG91ZHMpIHtcbiAgICAgIGMueCA9IChjLnggKyBjLnNwZWVkICogZHQpICUgMS4yNTtcbiAgICB9XG4gICAgZm9yIChjb25zdCBnIG9mIHRoaXMuZ3VsbHMpIHtcbiAgICAgIGcueCArPSBnLnZ4ICogZHQ7XG4gICAgICBnLnBoYXNlICs9IGR0ICogNS4yO1xuICAgICAgaWYgKGcueCA+IDEuMSkgZy54ID0gLTAuMTtcbiAgICAgIGlmIChnLnggPCAtMC4xKSBnLnggPSAxLjE7XG4gICAgfVxuXG4gICAgLy8gRmxvYXRpbmcgcG9wdXBzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucG9wdXBzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICB0aGlzLnBvcHVwc1tpXS5hZ2UgKz0gZHQ7XG4gICAgICBpZiAodGhpcy5wb3B1cHNbaV0uYWdlID49IHRoaXMucG9wdXBzW2ldLm1heEFnZSkge1xuICAgICAgICB0aGlzLnBvcHVwcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgYWN0aXZlVHJhZGUgPSBpc1RpdGxlRGVtbyB8fCBCb29sZWFuKGV2YWx1YXRpb24/LmNhblNoaXApO1xuICAgIGNvbnN0IGlzQmxvY2tlZEJ5VGFyaWZmID1cbiAgICAgICFpc1RpdGxlRGVtbyAmJlxuICAgICAgZXZhbHVhdGlvbiAhPT0gbnVsbCAmJlxuICAgICAgKGV2YWx1YXRpb24uc3RhdHVzID09PSAndGFyaWZmX2Jsb2NrZWQnIHx8XG4gICAgICAgIChldmFsdWF0aW9uLnRhcmlmZiA+IDAgJiYgIWV2YWx1YXRpb24uY2FuU2hpcCAmJiBldmFsdWF0aW9uLnN0YXR1cyAhPT0gJ25vX3NwZWNpYWxpemF0aW9uJykpO1xuXG4gICAgaWYgKGFjdGl2ZVRyYWRlKSB7XG4gICAgICB0aGlzLnNwYXduVGltZXIgKz0gZHQ7XG4gICAgICBpZiAodGhpcy5zaGlwcy5sZW5ndGggPCAyICYmIHRoaXMuc3Bhd25UaW1lciA+IDEuNikge1xuICAgICAgICB0aGlzLnNwYXduVGltZXIgPSAwO1xuICAgICAgICBjb25zdCBoYXNBdG9CID0gdGhpcy5zaGlwcy5zb21lKChzKSA9PiBzLmRpcmVjdGlvbiA9PT0gJ0F0b0InKTtcbiAgICAgICAgY29uc3QgZGlyOiAnQXRvQicgfCAnQnRvQScgPSBoYXNBdG9CID8gJ0J0b0EnIDogJ0F0b0InO1xuICAgICAgICB0aGlzLnNoaXBzLnB1c2goe1xuICAgICAgICAgIGlkOiB0aGlzLm5leHRTaGlwSWQrKyxcbiAgICAgICAgICBkaXJlY3Rpb246IGRpcixcbiAgICAgICAgICBwcm9ncmVzczogMC4wMixcbiAgICAgICAgICBzcGVlZDogMC4xNTUsXG4gICAgICAgICAgbGFuZU9mZnNldDogZGlyID09PSAnQXRvQicgPyAtMjIgOiAyNCxcbiAgICAgICAgICBzdGFsbGVkOiBmYWxzZSxcbiAgICAgICAgICBzdGFtcEFnZTogLTEsXG4gICAgICAgICAgc3RhbXBUZXh0OiAnVEFSSUZGIEhJVCEnLFxuICAgICAgICAgIHN0YW1wQW5nbGU6IGRpciA9PT0gJ0F0b0InID8gLTAuMTcgOiAwLjE1LFxuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2hpcHMpIHtcbiAgICAgICAgcy5zdGFsbGVkID0gZmFsc2U7XG4gICAgICAgIHMuc3RhbXBBZ2UgPSAtMTtcbiAgICAgICAgcy5wcm9ncmVzcyArPSBzLnNwZWVkICogZHQ7XG4gICAgICAgIGlmIChzLnByb2dyZXNzID49IDEuMCkge1xuICAgICAgICAgIHMucHJvZ3Jlc3MgPSAwLjAyO1xuICAgICAgICAgIGlmICghaXNUaXRsZURlbW8gJiYgZXZhbHVhdGlvbikge1xuICAgICAgICAgICAgaWYgKHMuZGlyZWN0aW9uID09PSAnQXRvQicpIHtcbiAgICAgICAgICAgICAgdGhpcy5hZGRQb3B1cChcbiAgICAgICAgICAgICAgICAwLjgxLFxuICAgICAgICAgICAgICAgIDAuMzgsXG4gICAgICAgICAgICAgICAgYCske2V2YWx1YXRpb24uaXNsYW5kQi5nYWluTGFwdG9wcyA+IDAgPyBldmFsdWF0aW9uLmlzbGFuZEIuZ2FpbkxhcHRvcHMgOiAxfSBcdUQ4M0RcdURDQkJgLFxuICAgICAgICAgICAgICAgICcjMTc2YjdjJ1xuICAgICAgICAgICAgICApO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgdGhpcy5hZGRQb3B1cChcbiAgICAgICAgICAgICAgICAwLjE5LFxuICAgICAgICAgICAgICAgIDAuMzgsXG4gICAgICAgICAgICAgICAgYCske2V2YWx1YXRpb24uaXNsYW5kQS5nYWluQ29mZmVlID4gMCA/IGV2YWx1YXRpb24uaXNsYW5kQS5nYWluQ29mZmVlIDogMX0gXHUyNjE1YCxcbiAgICAgICAgICAgICAgICAnI2I4NGMyNCdcbiAgICAgICAgICAgICAgKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHRoaXMub25TaGlwbWVudERlbGl2ZXJlZD8uKHMuZGlyZWN0aW9uKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gU3RhbGxlZCBzaGlwcyBib2IgbmVydm91c2x5IGluIHBsYWNlOyBhZHZhbmNlIHN0YW1wIHNsYW0gYW5pbWF0aW9uXG4gICAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zaGlwcykge1xuICAgICAgICBzLnN0YWxsZWQgPSB0cnVlO1xuICAgICAgICBpZiAoaXNCbG9ja2VkQnlUYXJpZmYpIHtcbiAgICAgICAgICBpZiAocy5zdGFtcEFnZSA8IDApIHMuc3RhbXBBZ2UgPSAwO1xuICAgICAgICAgIHMuc3RhbXBBZ2UgKz0gZHQ7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gSWYgbWVyZWx5IHVuc3BlY2lhbGl6ZWQgb3IgdW5mYWlyIHdpdGhvdXQgdGFyaWZmLCBzaG93IGdlbnRsZSBcIkhBTFRFRFwiIG9ubHkgaWYgYWxyZWFkeSBpbiB3YXRlclxuICAgICAgICAgIGlmIChzLnN0YW1wQWdlID49IDApIHtcbiAgICAgICAgICAgIHMuc3RhbXBBZ2UgKz0gZHQ7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlcihcbiAgICBxdWFydGVyOiBRdWFydGVyQ29uZmlnLFxuICAgIGV2YWx1YXRpb246IFRyYWRlRXZhbHVhdGlvbiB8IG51bGwsXG4gICAgaXNUaXRsZURlbW86IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgdyA9IHRoaXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuaGVpZ2h0O1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUodGhpcy5kcHIsIHRoaXMuZHByKTtcblxuICAgIC8vIFN1YnRsZSBzY3JlZW4gc2hha2Ugd2hlbiBhIHRhcmlmZiBzdGFtcCBzbGFtcyBkb3duXG4gICAgaWYgKHRoaXMuc2hha2VUaW1lID4gMCkge1xuICAgICAgY29uc3QgbWFnID0gdGhpcy5zaGFrZUludGVuc2l0eSAqICh0aGlzLnNoYWtlVGltZSAvIDAuNDIpO1xuICAgICAgY29uc3Qgc3ggPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyICogbWFnO1xuICAgICAgY29uc3Qgc3kgPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyICogbWFnO1xuICAgICAgY3R4LnRyYW5zbGF0ZShzeCwgc3kpO1xuICAgIH1cblxuICAgIC8vIDEuIFdhcm0gc3VubGl0IGNvYXN0YWwgc2t5ICYgdHVycXVvaXNlIG9jZWFuIGdyYWRpZW50XG4gICAgY29uc3Qgc2t5SCA9IE1hdGgubWF4KHRoaXMudG9wSW5zZXQgKyAyNCwgaCAqIDAuMjIpO1xuICAgIGNvbnN0IHNreUdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgMCwgMCwgc2t5SCk7XG4gICAgc2t5R3JhZC5hZGRDb2xvclN0b3AoMCwgJyNmN2U1YzMnKTtcbiAgICBza3lHcmFkLmFkZENvbG9yU3RvcCgwLjY1LCAnI2ZjZWZkNicpO1xuICAgIHNreUdyYWQuYWRkQ29sb3JTdG9wKDEsICcjZDdmMGVlJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHNreUdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIHNreUgpO1xuXG4gICAgY29uc3Qgc2VhR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCBza3lIIC0gOCwgMCwgaCk7XG4gICAgc2VhR3JhZC5hZGRDb2xvclN0b3AoMCwgJyM1OGI3YmMnKTtcbiAgICBzZWFHcmFkLmFkZENvbG9yU3RvcCgwLjM1LCAnIzNiOWVhNicpO1xuICAgIHNlYUdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMjI2ZjdjJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHNlYUdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIHNreUggLSA4LCB3LCBoIC0gc2t5SCArIDgpO1xuXG4gICAgLy8gSG9yaXpvbiBsaW5lIGFjY2VudFxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMjQ4LCAyMjgsIDAuNTUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygwLCBza3lIIC0gNik7XG4gICAgY3R4LmxpbmVUbyh3LCBza3lIIC0gNik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gMi4gU29mdCBzdW5saXQgY2xvdWRzXG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2xvdWRzKSB7XG4gICAgICBjb25zdCBjeCA9IChjLnggLSAwLjEpICogdztcbiAgICAgIGNvbnN0IGN5ID0gYy55ICogaCAqIDAuNyArIHRoaXMudG9wSW5zZXQgKiAwLjM1O1xuICAgICAgdGhpcy5kcmF3Q2xvdWQoY3R4LCBjeCwgY3ksIDM0ICogYy5zY2FsZSk7XG4gICAgfVxuXG4gICAgLy8gMy4gU3VidGxlIG5hdXRpY2FsIGNvbXBhc3Mgcm9zZSB3YXRlcm1hcmsgaW4gY2VudGVyIG9jZWFuXG4gICAgY29uc3QgaGFyYm9yVG9wID0gdGhpcy50b3BJbnNldDtcbiAgICBjb25zdCBoYXJib3JCb3R0b20gPSBNYXRoLm1heChoYXJib3JUb3AgKyAxNDAsIGggLSB0aGlzLmJvdHRvbUluc2V0KTtcbiAgICBjb25zdCBoYXJib3JNaWRZID0gKGhhcmJvclRvcCArIGhhcmJvckJvdHRvbSkgKiAwLjUyO1xuICAgIGNvbnN0IGhhcmJvclNwYW5IID0gaGFyYm9yQm90dG9tIC0gaGFyYm9yVG9wO1xuXG4gICAgdGhpcy5kcmF3Q29tcGFzc1dhdGVybWFyayhjdHgsIHcgKiAwLjUsIGhhcmJvck1pZFksIE1hdGgubWluKHcgKiAwLjE0LCBoYXJib3JTcGFuSCAqIDAuMzYpKTtcblxuICAgIC8vIDQuIEFuaW1hdGVkIHdhdmUgc3BhcmtsZXNcbiAgICB0aGlzLmRyYXdXYXZlQ3Jlc3RzKGN0eCwgdywgc2t5SCArIDE0LCBoYXJib3JCb3R0b20gKyA0MCk7XG5cbiAgICAvLyA1LiBDb21wdXRlIGlzbGFuZCBwb3NpdGlvbnMgaW5zaWRlIHZpc2libGUgaGFyYm9yIGJhbmRcbiAgICBjb25zdCBpc05hcnJvdyA9IHcgPCA2NDA7XG4gICAgY29uc3QgaXNsYW5kU2l6ZVcgPSBNYXRoLm1pbih3ICogKGlzTmFycm93ID8gMC4zNCA6IDAuMjUpLCBoYXJib3JTcGFuSCAqIDEuMDUsIDMxMCk7XG4gICAgY29uc3QgaXNsYW5kQVggPSBpc05hcnJvdyA/IHcgKiAwLjE4IDogdyAqIDAuMTY1O1xuICAgIGNvbnN0IGlzbGFuZEJYID0gaXNOYXJyb3cgPyB3ICogMC44MiA6IHcgKiAwLjgzNTtcbiAgICBjb25zdCBpc2xhbmRZID0gaGFyYm9yTWlkWSArIE1hdGgubWluKDE4LCBoYXJib3JTcGFuSCAqIDAuMDQpO1xuXG4gICAgLy8gNi4gRGFzaGVkIG5hdXRpY2FsIHRyYWRlIHJvdXRlIGFyY3MgYmV0d2VlbiBwaWVyc1xuICAgIGNvbnN0IGRvY2tBWCA9IGlzbGFuZEFYICsgaXNsYW5kU2l6ZVcgKiAwLjM2O1xuICAgIGNvbnN0IGRvY2tCWCA9IGlzbGFuZEJYIC0gaXNsYW5kU2l6ZVcgKiAwLjM2O1xuICAgIGNvbnN0IGFjdGl2ZVRyYWRlID0gaXNUaXRsZURlbW8gfHwgQm9vbGVhbihldmFsdWF0aW9uPy5jYW5TaGlwKTtcblxuICAgIHRoaXMuZHJhd1RyYWRlQXJjcyhjdHgsIGRvY2tBWCwgZG9ja0JYLCBpc2xhbmRZLCBhY3RpdmVUcmFkZSwgZXZhbHVhdGlvbik7XG5cbiAgICAvLyA3LiBEcmF3IElzbGFuZHMgKFRlY2hoYXZlbiBvbiBsZWZ0LCBCZWFuYmF5IG9uIHJpZ2h0KVxuICAgIHRoaXMuZHJhd0lzbGFuZChcbiAgICAgIGN0eCxcbiAgICAgIHRoaXMuaW1nVGVjaGhhdmVuLFxuICAgICAgaXNsYW5kQVgsXG4gICAgICBpc2xhbmRZLFxuICAgICAgaXNsYW5kU2l6ZVcsXG4gICAgICBxdWFydGVyLmlzbGFuZEEubmFtZSxcbiAgICAgIGlzVGl0bGVEZW1vID8gJ0xhcHRvcHMgJiBDb2ZmZWUnIDogYE1heCAke3F1YXJ0ZXIuaXNsYW5kQS5tYXhMYXB0b3BzfVx1RDgzRFx1RENCQiAvICR7cXVhcnRlci5pc2xhbmRBLm1heENvZmZlZX1cdTI2MTVgLFxuICAgICAgJyMxZjdhOGMnLFxuICAgICAgdHJ1ZVxuICAgICk7XG5cbiAgICB0aGlzLmRyYXdJc2xhbmQoXG4gICAgICBjdHgsXG4gICAgICB0aGlzLmltZ0JlYW5iYXksXG4gICAgICBpc2xhbmRCWCxcbiAgICAgIGlzbGFuZFkgKyA4LFxuICAgICAgaXNsYW5kU2l6ZVcsXG4gICAgICBxdWFydGVyLmlzbGFuZEIubmFtZSxcbiAgICAgIGlzVGl0bGVEZW1vID8gJ0NvZmZlZSBUZXJyYWNlcycgOiBgTWF4ICR7cXVhcnRlci5pc2xhbmRCLm1heExhcHRvcHN9XHVEODNEXHVEQ0JCIC8gJHtxdWFydGVyLmlzbGFuZEIubWF4Q29mZmVlfVx1MjYxNWAsXG4gICAgICAnI2M4NWEzMicsXG4gICAgICBmYWxzZVxuICAgICk7XG5cbiAgICAvLyA4LiBEcmF3IENhcmdvIFNoaXBzICYgUmVkIFRhcmlmZiBTdGFtcHNcbiAgICBjb25zdCBzaGlwVyA9IE1hdGgubWF4KDU4LCBNYXRoLm1pbigxMTQsIChkb2NrQlggLSBkb2NrQVgpICogMC4yNCkpO1xuICAgIGZvciAoY29uc3Qgc2hpcCBvZiB0aGlzLnNoaXBzKSB7XG4gICAgICBjb25zdCB0ID0gc2hpcC5kaXJlY3Rpb24gPT09ICdBdG9CJyA/IHNoaXAucHJvZ3Jlc3MgOiAxIC0gc2hpcC5wcm9ncmVzcztcbiAgICAgIGNvbnN0IHN4ID0gZG9ja0FYICsgKGRvY2tCWCAtIGRvY2tBWCkgKiB0O1xuICAgICAgY29uc3QgYXJjTGlmdCA9IE1hdGguc2luKHNoaXAucHJvZ3Jlc3MgKiBNYXRoLlBJKSAqIChzaGlwLmRpcmVjdGlvbiA9PT0gJ0F0b0InID8gLTE0IDogMTQpO1xuICAgICAgY29uc3QgYm9iID0gTWF0aC5zaW4odGhpcy50aW1lICogKHNoaXAuc3RhbGxlZCA/IDUuNSA6IDMuMikgKyBzaGlwLmlkICogMikgKiAoc2hpcC5zdGFsbGVkID8gMy41IDogMi41KTtcbiAgICAgIGNvbnN0IHN5ID0gaXNsYW5kWSArIHNoaXAubGFuZU9mZnNldCAqIChpc05hcnJvdyA/IDAuNjUgOiAxKSArIGFyY0xpZnQgKyBib2I7XG5cbiAgICAgIHRoaXMuZHJhd1NoaXAoY3R4LCBzaGlwLCBzeCwgc3ksIHNoaXBXKTtcbiAgICB9XG5cbiAgICAvLyA5LiBTZWFndWxscyBnbGlkaW5nIGFjcm9zcyB0aGUgc2t5XG4gICAgZm9yIChjb25zdCBnIG9mIHRoaXMuZ3VsbHMpIHtcbiAgICAgIHRoaXMuZHJhd1NlYWd1bGwoY3R4LCBnLnggKiB3LCBnLnkgKiBza3lIICsgdGhpcy50b3BJbnNldCAqIDAuNDUsIGcucGhhc2UsIGcuc2NhbGUpO1xuICAgIH1cblxuICAgIC8vIDEwLiBGbG9hdGluZyBcIitMYXB0b3BzXCIgLyBcIitDb2ZmZWVcIiBkZWxpdmVyeSBwb3B1cHNcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wb3B1cHMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHAuYWdlIC8gcC5tYXhBZ2UpO1xuICAgICAgY29uc3QgcHkgPSBoYXJib3JUb3AgKyBwLnkgKiBoYXJib3JTcGFuSCAtIHAuYWdlICogMzY7XG4gICAgICBjb25zdCBweCA9IHAueCAqIHc7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gYWxwaGE7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMThweCBcIkxpbGl0YU9uZVwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZmY5ZWMnO1xuICAgICAgY3R4LnN0cm9rZVRleHQocC50ZXh0LCBweCwgcHkpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuY29sb3I7XG4gICAgICBjdHguZmlsbFRleHQocC50ZXh0LCBweCwgcHkpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q2xvdWQoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHg6IG51bWJlciwgeTogbnVtYmVyLCByOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTUsIDI1MCwgMjM4LCAwLjcyKSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoeCwgeSwgciAqIDAuNTUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguYXJjKHggKyByICogMC40OCwgeSAtIHIgKiAwLjE0LCByICogMC42NSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5hcmMoeCArIHIgKiAxLjA1LCB5LCByICogMC41LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U2VhZ3VsbChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHBoYXNlOiBudW1iZXIsXG4gICAgc2NhbGU6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBmbGFwID0gTWF0aC5zaW4ocGhhc2UpICogNCAqIHNjYWxlO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyMyZDQ1NTQnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjg7XG4gICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHggLSA5ICogc2NhbGUsIHkgKyBmbGFwKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4IC0gNCAqIHNjYWxlLCB5IC0gNCAqIHNjYWxlLCB4LCB5KTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4ICsgNCAqIHNjYWxlLCB5IC0gNCAqIHNjYWxlLCB4ICsgOSAqIHNjYWxlLCB5ICsgZmxhcCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDb21wYXNzV2F0ZXJtYXJrKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICByYWRpdXM6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBpZiAocmFkaXVzIDwgMjQpIHJldHVybjtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoY3gsIGN5KTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDI0OCwgMjI0LCAwLjE2KSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI1NSwgMjQ4LCAyMjQsIDAuMTIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgMCwgcmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDAsIDAsIHJhZGl1cyAqIDAuNzgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyA0LXBvaW50IG5hdXRpY2FsIHN0YXJcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5yb3RhdGUoKGkgKiBNYXRoLlBJKSAvIDIpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygwLCAtcmFkaXVzICogMC45Mik7XG4gICAgICBjdHgubGluZVRvKHJhZGl1cyAqIDAuMTQsIC1yYWRpdXMgKiAwLjE0KTtcbiAgICAgIGN0eC5saW5lVG8oMCwgMCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1dhdmVDcmVzdHMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgdzogbnVtYmVyLFxuICAgIHRvcFk6IG51bWJlcixcbiAgICBib3R0b21ZOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDI1MCwgMjM2LCAwLjI1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuXG4gICAgY29uc3Qgcm93cyA9IDc7XG4gICAgY29uc3Qgc3BhbiA9IE1hdGgubWF4KDgwLCBib3R0b21ZIC0gdG9wWSk7XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCByb3dzOyByKyspIHtcbiAgICAgIGNvbnN0IHkgPSB0b3BZICsgKHNwYW4gKiAociArIDAuNSkpIC8gcm93cztcbiAgICAgIGNvbnN0IG9mZnNldCA9ICgodGhpcy50aW1lICogKDE0ICsgKHIgJSAzKSAqIDYpKSArIHIgKiA5NSkgJSAxNjA7XG4gICAgICBmb3IgKGxldCB4ID0gLTE2MCArIG9mZnNldDsgeCA8IHcgKyA4MDsgeCArPSAxNjApIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4ICsgMTQsIHkgLSA0LCB4ICsgMjgsIHkpO1xuICAgICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4ICsgNDIsIHkgKyA0LCB4ICsgNTYsIHkpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdUcmFkZUFyY3MoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgeDE6IG51bWJlcixcbiAgICB4MjogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICBhY3RpdmVUcmFkZTogYm9vbGVhbixcbiAgICBldmFsdWF0aW9uOiBUcmFkZUV2YWx1YXRpb24gfCBudWxsXG4gICk6IHZvaWQge1xuICAgIGlmICh4MiA8PSB4MSArIDIwKSByZXR1cm47XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjb25zdCBpc1RhcmlmZkJsb2NrZWQgPSBldmFsdWF0aW9uPy5zdGF0dXMgPT09ICd0YXJpZmZfYmxvY2tlZCc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYWN0aXZlVHJhZGVcbiAgICAgID8gJ3JnYmEoMjU1LCAyNDAsIDE5MCwgMC43NSknXG4gICAgICA6IGlzVGFyaWZmQmxvY2tlZFxuICAgICAgPyAncmdiYSgyMjAsIDQ4LCA0OCwgMC42KSdcbiAgICAgIDogJ3JnYmEoMjU1LCAyNDgsIDIyOCwgMC4zMiknO1xuICAgIGN0eC5saW5lV2lkdGggPSBhY3RpdmVUcmFkZSA/IDMgOiAyO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbOCwgOF0pO1xuICAgIGN0eC5saW5lRGFzaE9mZnNldCA9IGFjdGl2ZVRyYWRlID8gLXRoaXMudGltZSAqIDI4IDogMDtcblxuICAgIC8vIFVwcGVyIGxhbmUgKExhcHRvcHMgQSAtPiBCKVxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHgxLCB5IC0gMTYpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKCh4MSArIHgyKSAqIDAuNSwgeSAtIDUyLCB4MiwgeSAtIDE2KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBMb3dlciBsYW5lIChDb2ZmZWUgQiAtPiBBKVxuICAgIGN0eC5saW5lRGFzaE9mZnNldCA9IGFjdGl2ZVRyYWRlID8gdGhpcy50aW1lICogMjggOiAwO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHgxLCB5ICsgMjApO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKCh4MSArIHgyKSAqIDAuNSwgeSArIDU2LCB4MiwgeSArIDIwKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SXNsYW5kKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGltZzogSFRNTEltYWdlRWxlbWVudCB8IG51bGwsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHRhcmdldFc6IG51bWJlcixcbiAgICBuYW1lOiBzdHJpbmcsXG4gICAgc3ViOiBzdHJpbmcsXG4gICAgYmFkZ2VDb2xvcjogc3RyaW5nLFxuICAgIGlzVGVjaGhhdmVuOiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGZsb2F0WSA9IE1hdGguc2luKHRoaXMudGltZSAqIDEuNCArIChpc1RlY2hoYXZlbiA/IDAgOiAyLjEpKSAqIDIuNTtcbiAgICBjb25zdCBkcmF3WSA9IGN5ICsgZmxvYXRZO1xuXG4gICAgLy8gU29mdCBjb2FzdGFsIHdhdGVyIHJpcHBsZSByaW5nIGJlbmVhdGggaXNsYW5kXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDI1MCwgMjMyLCAwLjM1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmVsbGlwc2UoXG4gICAgICBjeCxcbiAgICAgIGRyYXdZICsgdGFyZ2V0VyAqIDAuMjQsXG4gICAgICB0YXJnZXRXICogMC41MiArIE1hdGguc2luKHRoaXMudGltZSAqIDIpICogMyxcbiAgICAgIHRhcmdldFcgKiAwLjE3LFxuICAgICAgMCxcbiAgICAgIDAsXG4gICAgICBNYXRoLlBJICogMlxuICAgICk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgaWYgKGltZyAmJiBpbWcuY29tcGxldGUgJiYgaW1nLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICAgIC8vIENyb3AgdGlnaHRseSBhcm91bmQgdGhlIGtub3duIGlzbGFuZCBib2R5IHNvIGJvdGggaXNsYW5kcyBhbGlnbiBjbGVhbmx5IGluIHNjYWxlXG4gICAgICBjb25zdCBhc3BlY3QgPSBpbWcubmF0dXJhbEhlaWdodCAvIGltZy5uYXR1cmFsV2lkdGg7XG4gICAgICBjb25zdCBkcmF3VyA9IHRhcmdldFc7XG4gICAgICBjb25zdCBkcmF3SCA9IGRyYXdXICogYXNwZWN0O1xuICAgICAgLy8gVGVjaGhhdmVuIHNpdHMgaW4gbG93ZXIgaGFsZiBvZiBpdHMgNTEyeDUxMiBjYW52YXM7IEJlYW5iYXkgZmlsbHMgNTEyeDI1NlxuICAgICAgY29uc3QgeU9mZnNldCA9IGlzVGVjaGhhdmVuID8gLWRyYXdIICogMC42NCA6IC1kcmF3SCAqIDAuNTI7XG4gICAgICBjdHguZHJhd0ltYWdlKGltZywgY3ggLSBkcmF3VyAqIDAuNSwgZHJhd1kgKyB5T2Zmc2V0LCBkcmF3VywgZHJhd0gpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBXYXJtIGZhbGxiYWNrIHNpbGhvdWV0dGUgd2hpbGUgaW1hZ2UgbG9hZHNcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBpc1RlY2hoYXZlbiA/ICcjZDljMzllJyA6ICcjNzNhOTVlJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKGN4LCBkcmF3WSwgdGFyZ2V0VyAqIDAuNDUsIHRhcmdldFcgKiAwLjI1LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIENyaXNwIGRpZWdldGljIG5hbWVwbGF0ZSBiYW5uZXIgYmVsb3cgaXNsYW5kXG4gICAgY29uc3QgcGxhdGVZID0gZHJhd1kgKyB0YXJnZXRXICogMC4zMTtcbiAgICBjdHguZm9udCA9ICc3MDAgMTVweCBcIkxpbGl0YU9uZVwiLCBzYW5zLXNlcmlmJztcbiAgICBjb25zdCBuYW1lVyA9IGN0eC5tZWFzdXJlVGV4dChuYW1lKS53aWR0aDtcbiAgICBjdHguZm9udCA9ICc3MDAgMTFweCBcIlZhcmVsYVJvdW5kXCIsIHNhbnMtc2VyaWYnO1xuICAgIGNvbnN0IHN1YlcgPSBjdHgubWVhc3VyZVRleHQoc3ViKS53aWR0aDtcbiAgICBjb25zdCBwbGF0ZVcgPSBNYXRoLm1heChuYW1lVywgc3ViVykgKyAyNjtcbiAgICBjb25zdCBwbGF0ZUggPSAzODtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTUsIDI0OCwgMjMxLCAwLjk0KSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYmFkZ2VDb2xvcjtcbiAgICBjdHgubGluZVdpZHRoID0gMi4yO1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgY3ggLSBwbGF0ZVcgKiAwLjUsIHBsYXRlWSAtIHBsYXRlSCAqIDAuNSwgcGxhdGVXLCBwbGF0ZUgsIDEwKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBiYWRnZUNvbG9yO1xuICAgIGN0eC5mb250ID0gJzcwMCAxNXB4IFwiTGlsaXRhT25lXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KG5hbWUsIGN4LCBwbGF0ZVkgLSA3KTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzRhM2EyYSc7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDExcHggXCJWYXJlbGFSb3VuZFwiLCBzYW5zLXNlcmlmJztcbiAgICBjdHguZmlsbFRleHQoc3ViLCBjeCwgcGxhdGVZICsgOSk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U2hpcChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBzaGlwOiBDYXJnb1NoaXAsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICBzaGlwVzogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGltZyA9IHNoaXAuZGlyZWN0aW9uID09PSAnQXRvQicgPyB0aGlzLmltZ1NoaXBMYXB0b3BzIDogdGhpcy5pbWdTaGlwQ29mZmVlO1xuICAgIGNvbnN0IHNoaXBIID0gc2hpcFcgKiAwLjU1O1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKHgsIHkpO1xuXG4gICAgLy8gQW5pbWF0ZWQgZm9hbSB3YWtlIGJlaGluZCBtb3Zpbmcgc2hpcFxuICAgIGlmICghc2hpcC5zdGFsbGVkKSB7XG4gICAgICBjb25zdCB3YWtlRGlyID0gc2hpcC5kaXJlY3Rpb24gPT09ICdBdG9CJyA/IC0xIDogMTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMjUyLCAyNDAsIDAuNTgpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjI7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgICBjb25zdCBkID0gKCh0aGlzLnRpbWUgKiAyNCArIGkgKiAxNCkgJSAzOCkgKyAxMjtcbiAgICAgICAgY3R4Lmdsb2JhbEFscGhhID0gTWF0aC5tYXgoMCwgMSAtIGQgLyA1MCk7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyh3YWtlRGlyICogKHNoaXBXICogMC4zNiArIGQpLCBzaGlwSCAqIDAuMjgpO1xuICAgICAgICBjdHgubGluZVRvKHdha2VEaXIgKiAoc2hpcFcgKiAwLjM2ICsgZCArIDEwKSwgc2hpcEggKiAwLjI4ICsgKGkgLSAxKSAqIDQpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICAgIH1cblxuICAgIC8vIEdlbnRsZSB0aWx0XG4gICAgY29uc3QgdGlsdCA9IHNoaXAuc3RhbGxlZFxuICAgICAgPyBNYXRoLnNpbih0aGlzLnRpbWUgKiA2ICsgc2hpcC5pZCkgKiAwLjA0NVxuICAgICAgOiBNYXRoLnNpbih0aGlzLnRpbWUgKiAzICsgc2hpcC5pZCkgKiAwLjAyNTtcbiAgICBjdHgucm90YXRlKHRpbHQpO1xuXG4gICAgaWYgKGltZyAmJiBpbWcuY29tcGxldGUgJiYgaW1nLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICAgIGNvbnN0IGRyYXdXID0gc2hpcFcgKiAxLjQ1O1xuICAgICAgY29uc3QgZHJhd0ggPSBkcmF3VyAqIChpbWcubmF0dXJhbEhlaWdodCAvIGltZy5uYXR1cmFsV2lkdGgpO1xuICAgICAgY3R4LmRyYXdJbWFnZShpbWcsIC1kcmF3VyAqIDAuNSwgLWRyYXdIICogMC42OCwgZHJhd1csIGRyYXdIKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHNoaXAuZGlyZWN0aW9uID09PSAnQXRvQicgPyAnIzFmN2E4YycgOiAnI2M4NWEzMic7XG4gICAgICBjdHguZmlsbFJlY3QoLXNoaXBXICogMC40LCAtc2hpcEggKiAwLjMsIHNoaXBXICogMC44LCBzaGlwSCAqIDAuNSk7XG4gICAgfVxuXG4gICAgLy8gT0ZGSUNJQUwgUkVEIFJVQkJFUiBXQVJOSU5HIFNUQU1QIHNsYXBwZWQgb250byBzdGFsbGVkIGNhcmdvIHNoaXAhXG4gICAgaWYgKHNoaXAuc3RhbGxlZCAmJiBzaGlwLnN0YW1wQWdlID49IDApIHtcbiAgICAgIGN0eC5yb3RhdGUoLXRpbHQpOyAvLyBrZWVwIHN0YW1wIGF0IGNyaXNwIGRlbGliZXJhdGUgYW5nbGVcbiAgICAgIGN0eC5yb3RhdGUoc2hpcC5zdGFtcEFuZ2xlKTtcblxuICAgICAgLy8gUHVuY2h5IHNwcmluZyBzbGFtLWRvd24gc2NhbGUgKG92ZXJzaG9vdHMgZnJvbSAyLjQgLT4gMC45NCAtPiAxLjApXG4gICAgICBjb25zdCB0ID0gTWF0aC5taW4oMSwgc2hpcC5zdGFtcEFnZSAvIDAuMTYpO1xuICAgICAgY29uc3Qgc3RhbXBTY2FsZSA9XG4gICAgICAgIHQgPCAwLjcgPyAyLjIgLSAodCAvIDAuNykgKiAxLjI4IDogMC45MiArICgodCAtIDAuNykgLyAwLjMpICogMC4wODtcblxuICAgICAgY3R4LnNjYWxlKHN0YW1wU2NhbGUsIHN0YW1wU2NhbGUpO1xuXG4gICAgICBjb25zdCBib3hXID0gTWF0aC5tYXgoOTgsIHNoaXBXICogMS4xMik7XG4gICAgICBjb25zdCBib3hIID0gMzI7XG5cbiAgICAgIC8vIENyaXNwIHdhcm0tcGFyY2htZW50IHN0YW1wIGJhY2tpbmcgZm9yIGhpZ2ggbGVnaWJpbGl0eSBvdmVyIHNoaXAgaHVsbHNcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTUsIDI0NCwgMjQwLCAwLjg4KSc7XG4gICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIC1ib3hXICogMC41LCAtYm94SCAqIDAuNSAtIDYsIGJveFcsIGJveEgsIDUpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgLy8gRG91YmxlIG9mZmljaWFsIHJ1YmJlci1zdGFtcCBib3JkZXJcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjYzkxYzFjJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzLjI7XG4gICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIC1ib3hXICogMC41LCAtYm94SCAqIDAuNSAtIDYsIGJveFcsIGJveEgsIDUpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHgubGluZVdpZHRoID0gMS4zO1xuICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCAtYm94VyAqIDAuNSArIDMuNSwgLWJveEggKiAwLjUgLSAyLjUsIGJveFcgLSA3LCBib3hIIC0gNywgMyk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIEJvbGQgc3RhbXAgdGV4dFxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjYzkxYzFjJztcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxNHB4IFwiTGlsaXRhT25lXCIsIHNhbnMtc2VyaWYnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY3R4LmZpbGxUZXh0KHNoaXAuc3RhbXBUZXh0LCAwLCAtNSk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcm91bmRSZWN0KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICByOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeCArIHIsIHkpO1xuICAgIGN0eC5hcmNUbyh4ICsgdywgeSwgeCArIHcsIHkgKyBoLCByKTtcbiAgICBjdHguYXJjVG8oeCArIHcsIHkgKyBoLCB4LCB5ICsgaCwgcik7XG4gICAgY3R4LmFyY1RvKHgsIHkgKyBoLCB4LCB5LCByKTtcbiAgICBjdHguYXJjVG8oeCwgeSwgeCArIHcsIHksIHIpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgSXNsYW5kQ29uZmlnLCBJc2xhbmRUcmFkZVJlc3VsdCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgZnVuY3Rpb24gZHJhd1BQRkNoYXJ0KFxuICBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50LFxuICBpc2xhbmQ6IElzbGFuZENvbmZpZyxcbiAgcmVzdWx0OiBJc2xhbmRUcmFkZVJlc3VsdCxcbiAgY2FuU2hpcDogYm9vbGVhbixcbiAgcHVsc2VQaGFzZTogbnVtYmVyXG4pOiB2b2lkIHtcbiAgY29uc3QgcmVjdCA9IGNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgaWYgKHJlY3Qud2lkdGggPCAxMCB8fCByZWN0LmhlaWdodCA8IDEwKSByZXR1cm47XG5cbiAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gIGNvbnN0IHRhcmdldFcgPSBNYXRoLnJvdW5kKHJlY3Qud2lkdGggKiBkcHIpO1xuICBjb25zdCB0YXJnZXRIID0gTWF0aC5yb3VuZChyZWN0LmhlaWdodCAqIGRwcik7XG4gIGlmIChjYW52YXMud2lkdGggIT09IHRhcmdldFcgfHwgY2FudmFzLmhlaWdodCAhPT0gdGFyZ2V0SCkge1xuICAgIGNhbnZhcy53aWR0aCA9IHRhcmdldFc7XG4gICAgY2FudmFzLmhlaWdodCA9IHRhcmdldEg7XG4gIH1cblxuICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgaWYgKCFjdHgpIHJldHVybjtcblxuICBjdHguc2F2ZSgpO1xuICBjdHguc2NhbGUoZHByLCBkcHIpO1xuXG4gIGNvbnN0IHcgPSByZWN0LndpZHRoO1xuICBjb25zdCBoID0gcmVjdC5oZWlnaHQ7XG5cbiAgLy8gV2FybSBwYXJjaG1lbnQgY2hhcnQgYmFja2dyb3VuZFxuICBjdHguZmlsbFN0eWxlID0gJyNmYmY1ZTYnO1xuICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgY29uc3QgcGFkTCA9IDM0O1xuICBjb25zdCBwYWRSID0gMTQ7XG4gIGNvbnN0IHBhZFQgPSAxNDtcbiAgY29uc3QgcGFkQiA9IDI2O1xuICBjb25zdCBwbG90VyA9IE1hdGgubWF4KDIwLCB3IC0gcGFkTCAtIHBhZFIpO1xuICBjb25zdCBwbG90SCA9IE1hdGgubWF4KDIwLCBoIC0gcGFkVCAtIHBhZEIpO1xuXG4gIC8vIEdpdmUgMjIlIGhlYWRyb29tIGJleW9uZCBtYXggc28gcG9zdC10cmFkZSBwb2ludHMgdmlzaWJseSBzaXQgT1VUU0lERSB0aGUgUFBGIVxuICBjb25zdCB4TWF4ID0gaXNsYW5kLm1heExhcHRvcHMgKiAxLjI0O1xuICBjb25zdCB5TWF4ID0gaXNsYW5kLm1heENvZmZlZSAqIDEuMjQ7XG5cbiAgY29uc3QgdG9YID0gKGxhcHRvcHM6IG51bWJlcikgPT4gcGFkTCArIChsYXB0b3BzIC8geE1heCkgKiBwbG90VztcbiAgY29uc3QgdG9ZID0gKGNvZmZlZTogbnVtYmVyKSA9PiBwYWRUICsgcGxvdEggLSAoY29mZmVlIC8geU1heCkgKiBwbG90SDtcblxuICAvLyBTdWJ0bGUgbmF1dGljYWwgZ3JpZCBsaW5lc1xuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMjAsIDk2LCA2OCwgMC4xNCknO1xuICBjdHgubGluZVdpZHRoID0gMTtcbiAgZm9yIChsZXQgaSA9IDE7IGkgPD0gNDsgaSsrKSB7XG4gICAgY29uc3QgZ3ggPSBwYWRMICsgKHBsb3RXICogaSkgLyA0O1xuICAgIGNvbnN0IGd5ID0gcGFkVCArIChwbG90SCAqIGkpIC8gNDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhneCwgcGFkVCk7XG4gICAgY3R4LmxpbmVUbyhneCwgcGFkVCArIHBsb3RIKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhwYWRMLCBneSk7XG4gICAgY3R4LmxpbmVUbyhwYWRMICsgcGxvdFcsIGd5KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cblxuICAvLyBTaGFkZWQgXCJTb2xvIEZlYXNpYmxlXCIgdHJpYW5nbGUgdW5kZXIgUFBGXG4gIGNvbnN0IHBUb3BZID0gdG9ZKGlzbGFuZC5tYXhDb2ZmZWUpO1xuICBjb25zdCBwUmlnaHRYID0gdG9YKGlzbGFuZC5tYXhMYXB0b3BzKTtcbiAgY29uc3Qgb3JpZ2luWCA9IHRvWCgwKTtcbiAgY29uc3Qgb3JpZ2luWSA9IHRvWSgwKTtcblxuICBjdHguZmlsbFN0eWxlID1cbiAgICBpc2xhbmQuaWQgPT09ICdBJyA/ICdyZ2JhKDMxLCAxMjIsIDE0MCwgMC4xMyknIDogJ3JnYmEoMjAwLCA5MCwgNTAsIDAuMTMpJztcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKG9yaWdpblgsIG9yaWdpblkpO1xuICBjdHgubGluZVRvKG9yaWdpblgsIHBUb3BZKTtcbiAgY3R4LmxpbmVUbyhwUmlnaHRYLCBvcmlnaW5ZKTtcbiAgY3R4LmNsb3NlUGF0aCgpO1xuICBjdHguZmlsbCgpO1xuXG4gIC8vIEdvbGRlbiBzdWJ0bGUgZ2xvdyBvdXRzaWRlIHRoZSBQUEYgd2hlbiBnYWluaW5nXG4gIGlmIChyZXN1bHQuaXNHYWluaW5nKSB7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI0NCwgMTg1LCA2NiwgMC4xMiknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKG9yaWdpblgsIHBUb3BZKTtcbiAgICBjdHgubGluZVRvKHBSaWdodFgsIG9yaWdpblkpO1xuICAgIGN0eC5saW5lVG8ocGFkTCArIHBsb3RXLCBvcmlnaW5ZKTtcbiAgICBjdHgubGluZVRvKHBhZEwgKyBwbG90VywgcGFkVCk7XG4gICAgY3R4LmxpbmVUbyhvcmlnaW5YLCBwYWRUKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgfVxuXG4gIC8vIEF4ZXNcbiAgY3R4LnN0cm9rZVN0eWxlID0gJyM0YTNhMmEnO1xuICBjdHgubGluZVdpZHRoID0gMS44O1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8ob3JpZ2luWCwgcGFkVCk7XG4gIGN0eC5saW5lVG8ob3JpZ2luWCwgb3JpZ2luWSk7XG4gIGN0eC5saW5lVG8ocGFkTCArIHBsb3RXLCBvcmlnaW5ZKTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIFBQRiBDdXJ2ZSBMaW5lXG4gIGN0eC5zdHJva2VTdHlsZSA9IGlzbGFuZC5hY2NlbnRDb2xvcjtcbiAgY3R4LmxpbmVXaWR0aCA9IDIuNjtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKG9yaWdpblgsIHBUb3BZKTtcbiAgY3R4LmxpbmVUbyhwUmlnaHRYLCBvcmlnaW5ZKTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIEF4aXMgZW5kLWNhcCBudW1iZXJzIChtYXggQ29mZmVlIG9uIFksIG1heCBMYXB0b3BzIG9uIFgpXG4gIGN0eC5maWxsU3R5bGUgPSAnIzVhNDYzMyc7XG4gIGN0eC5mb250ID0gJzcwMCAxMHB4IFwiVmFyZWxhUm91bmRcIiwgc2Fucy1zZXJpZic7XG4gIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gIGN0eC5maWxsVGV4dChTdHJpbmcoaXNsYW5kLm1heENvZmZlZSksIG9yaWdpblggLSA1LCBwVG9wWSk7XG4gIGN0eC5maWxsVGV4dCgnMCcsIG9yaWdpblggLSA1LCBvcmlnaW5ZKTtcblxuICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgY3R4LmZpbGxUZXh0KFN0cmluZyhpc2xhbmQubWF4TGFwdG9wcyksIHBSaWdodFgsIG9yaWdpblkgKyA0KTtcblxuICAvLyBBeGlzIGxhYmVsc1xuICBjdHguZmlsbFN0eWxlID0gJyMzYjJkMjAnO1xuICBjdHguZm9udCA9ICc3MDAgMTBweCBcIlZhcmVsYVJvdW5kXCIsIHNhbnMtc2VyaWYnO1xuICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICBjdHguZmlsbFRleHQoJ0xhcHRvcHMgXHUyMTkyJywgcGFkTCArIHBsb3RXLCBvcmlnaW5ZICsgMTMpO1xuXG4gIGN0eC5zYXZlKCk7XG4gIGN0eC50cmFuc2xhdGUoMTAsIHBhZFQgKyBwbG90SCAqIDAuNDgpO1xuICBjdHgucm90YXRlKC1NYXRoLlBJIC8gMik7XG4gIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICBjdHguZmlsbFRleHQoJ0NvZmZlZSBcdTIxOTEnLCAwLCAwKTtcbiAgY3R4LnJlc3RvcmUoKTtcblxuICAvLyBcIkJFWU9ORCBQUEZcIiBzdWJ0bGUgd2F0ZXJtYXJrIGluIHVwcGVyLXJpZ2h0IHdoZW4gZ2FpbmluZ1xuICBjdHguZmlsbFN0eWxlID0gcmVzdWx0LmlzR2FpbmluZ1xuICAgID8gJ3JnYmEoMTgwLCAxMTgsIDEyLCAwLjg1KSdcbiAgICA6ICdyZ2JhKDEyMCwgOTYsIDY4LCAwLjQyKSc7XG4gIGN0eC5mb250ID0gJzcwMCA5cHggXCJWYXJlbGFSb3VuZFwiLCBzYW5zLXNlcmlmJztcbiAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgY3R4LmZpbGxUZXh0KFxuICAgIHJlc3VsdC5pc0dhaW5pbmcgPyAnXHUyNjA1IEJFWU9ORCBTT0xPIScgOiAnQmV5b25kIFNvbG8gWm9uZScsXG4gICAgcGFkTCArIHBsb3RXIC0gMyxcbiAgICBwYWRUICsgMlxuICApO1xuXG4gIC8vIDEuIFNvbG8gUG9pbnQgKEdyYXkgaG9sbG93IGNpcmNsZSlcbiAgY29uc3Qgc29sb1ggPSB0b1gocmVzdWx0LnNvbG9MYXB0b3BzKTtcbiAgY29uc3Qgc29sb1kgPSB0b1kocmVzdWx0LnNvbG9Db2ZmZWUpO1xuICBjdHguZmlsbFN0eWxlID0gJyNlN2RjYzYnO1xuICBjdHguc3Ryb2tlU3R5bGUgPSAnIzZjNWM0Yyc7XG4gIGN0eC5saW5lV2lkdGggPSAyO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5hcmMoc29sb1gsIHNvbG9ZLCA0LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LmZpbGwoKTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIDIuIFByb2R1Y3Rpb24gUG9pbnQgKE5hdnkgZG90KVxuICBjb25zdCBwcm9kWCA9IHRvWChyZXN1bHQucHJvZHVjZWRMYXB0b3BzKTtcbiAgY29uc3QgcHJvZFkgPSB0b1kocmVzdWx0LnByb2R1Y2VkQ29mZmVlKTtcbiAgY3R4LmZpbGxTdHlsZSA9ICcjMjMzOTVkJztcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguYXJjKHByb2RYLCBwcm9kWSwgNC41LCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5maWxsKCk7XG5cbiAgLy8gMy4gUG9zdC1UcmFkZSBDb25zdW1wdGlvbiBQb2ludCAoaWYgdHJhZGluZylcbiAgaWYgKGNhblNoaXApIHtcbiAgICBjb25zdCBjb25zWCA9IHRvWChyZXN1bHQuY29uc3VtZWRMYXB0b3BzKTtcbiAgICBjb25zdCBjb25zWSA9IHRvWShyZXN1bHQuY29uc3VtZWRDb2ZmZWUpO1xuXG4gICAgLy8gRGFzaGVkIHRyYWRlIHZlY3RvciBhcnJvdyBmcm9tIFByb2R1Y3Rpb24gLT4gQ29uc3VtcHRpb25cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZDk4MjE4JztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguc2V0TGluZURhc2goWzQsIDNdKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhwcm9kWCwgcHJvZFkpO1xuICAgIGN0eC5saW5lVG8oY29uc1gsIGNvbnNZKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIFB1bHNpbmcgZ29sZCBoYWxvIGFyb3VuZCBDb25zdW1wdGlvbiBQb2ludFxuICAgIGNvbnN0IHB1bHNlUiA9IDkgKyBNYXRoLnNpbihwdWxzZVBoYXNlICogNCkgKiAyLjU7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI0NCwgMTg1LCA2NiwgMC4zNSknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGNvbnNYLCBjb25zWSwgcHVsc2VSLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIFN0YXIgLyBicmlnaHQgZ29sZCBkb3RcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmNWE2MjMnO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjNGEyYjA3JztcbiAgICBjdHgubGluZVdpZHRoID0gMS44O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGNvbnNYLCBjb25zWSwgNS41LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBDYWxsb3V0IGxhYmVsIG5lYXIgQ29uc3VtcHRpb24gUG9pbnRcbiAgICBjb25zdCBsYWJlbFRleHQgPSBgKCR7cmVzdWx0LmNvbnN1bWVkTGFwdG9wc30sICR7cmVzdWx0LmNvbnN1bWVkQ29mZmVlfSlgO1xuICAgIGN0eC5mb250ID0gJzcwMCAxMHB4IFwiVmFyZWxhUm91bmRcIiwgc2Fucy1zZXJpZic7XG4gICAgY29uc3QgdHcgPSBjdHgubWVhc3VyZVRleHQobGFiZWxUZXh0KS53aWR0aDtcbiAgICBsZXQgbHggPSBjb25zWCArIDc7XG4gICAgaWYgKGx4ICsgdHcgKyA0ID4gcGFkTCArIHBsb3RXKSBseCA9IGNvbnNYIC0gdHcgLSA5O1xuICAgIGxldCBseSA9IGNvbnNZIC0gMTI7XG4gICAgaWYgKGx5IDwgcGFkVCArIDE0KSBseSA9IGNvbnNZICsgODtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTUsIDI1MCwgMjM2LCAwLjkyKSc7XG4gICAgY3R4LmZpbGxSZWN0KGx4IC0gMiwgbHkgLSAxLCB0dyArIDQsIDEzKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyM5YzUyMDYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgIGN0eC5maWxsVGV4dChsYWJlbFRleHQsIGx4LCBseSk7XG4gIH0gZWxzZSB7XG4gICAgLy8gTGFiZWwgc29sbyBwb2ludFxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzZjNWM0Yyc7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDlweCBcIlZhcmVsYVJvdW5kXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdib3R0b20nO1xuICAgIGN0eC5maWxsVGV4dCgnU29sbycsIHNvbG9YICsgNiwgc29sb1kgLSAyKTtcbiAgfVxuXG4gIGN0eC5yZXN0b3JlKCk7XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IEhhcmJvckF1ZGlvIH0gZnJvbSAnLi9hdWRpb01hbmFnZXInO1xuaW1wb3J0IHtcbiAgQ09OQ0VQVF9QT1BVUFMsXG4gIGV2YWx1YXRlVHJhZGUsXG4gIEdMT1NTQVJZX1RFUk1TLFxuICBRVUFSVEVSUyxcbn0gZnJvbSAnLi9lY29uJztcbmltcG9ydCB7IEhhcmJvckNhbnZhcyB9IGZyb20gJy4vaGFyYm9yQ2FudmFzJztcbmltcG9ydCB7IGRyYXdQUEZDaGFydCB9IGZyb20gJy4vcHBmQ2hhcnQnO1xuaW1wb3J0IHR5cGUge1xuICBDb25jZXB0UG9wdXAsXG4gIFF1YXJ0ZXJDb25maWcsXG4gIFNhdmVEYXRhLFxuICBTY3JlZW5TdGF0ZSxcbiAgU3BlY2lhbGl6YXRpb24sXG4gIFRyYWRlRXZhbHVhdGlvbixcbiAgVHV0b3JpYWxTdGVwLFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICBoaWdoZXN0UXVhcnRlcjogMSxcbiAgdHV0b3JpYWxDb21wbGV0ZWQ6IGZhbHNlLFxuICBzZWVuQ29uY2VwdHM6IFtdLFxufTtcblxuY2xhc3MgQ29tcGFyYXRpdmVBZHZhbnRhZ2VHYW1lIHtcbiAgcHJpdmF0ZSBoYXJib3I6IEhhcmJvckNhbnZhcztcbiAgcHJpdmF0ZSBhdWRpbzogSGFyYm9yQXVkaW87XG4gIHByaXZhdGUgc2F2ZURhdGE6IFNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG5cbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBxdWFydGVySW5kZXggPSAwO1xuICBwcml2YXRlIHF1YXJ0ZXJFbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSB0cmlnZ2VyZWRUYXJpZmZzID0gbmV3IFNldDxudW1iZXI+KCk7XG5cbiAgcHJpdmF0ZSBzcGVjQTogU3BlY2lhbGl6YXRpb24gPSAnc29sbyc7XG4gIHByaXZhdGUgc3BlY0I6IFNwZWNpYWxpemF0aW9uID0gJ3NvbG8nO1xuICBwcml2YXRlIHJhdGUgPSAxLjU7XG4gIHByaXZhdGUgdGFyaWZmID0gMDtcblxuICBwcml2YXRlIHNoaXBtZW50cyA9IDA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIHB1bHNlUGhhc2UgPSAwO1xuICBwcml2YXRlIHRvYXN0VGltZXIgPSAwO1xuXG4gIHByaXZhdGUgdHV0b3JpYWxBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSB0dXRvcmlhbFN0ZXBJbmRleCA9IDA7XG4gIHByaXZhdGUgYWN0aXZlTW9kYWw6ICdjb25jZXB0JyB8ICdnbG9zc2FyeScgfCAnc3VtbWFyeScgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBldmFsdWF0aW9uOiBUcmFkZUV2YWx1YXRpb247XG5cbiAgcHJpdmF0ZSBsYXN0VGltZXN0YW1wID0gMDtcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gRE9NIHJlZnNcbiAgcHJpdmF0ZSBlbFRpdGxlT3ZlcmxheSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsVGl0bGVCZXN0ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxVaUxheWVyITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxUb3BIdWQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbENvbnRyb2xEZWNrITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxIdWRRdWFydGVyITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxIdWRQcm9ncmVzc0ZpbGwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEh1ZFNoaXBtZW50cyE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsSHVkU2NvcmUhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEh1ZFRhcmlmZlBpbGwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEh1ZFRhcmlmZlRleHQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJ0bk11dGUhOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGVsUHBmQSE6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGVsUHBmQiE6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGVsT2NBITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxPY0IhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbENvbnNBITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxDb25zQiE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsR2FpbkEhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEdhaW5CITogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlbFJhdGVTbGlkZXIhOiBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIGVsUmF0ZVZhbHVlITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxFZmZlY3RpdmVQYXkhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbENvcnJpZG9yV2luITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxDb3JyaWRvclRhcmlmZiE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQ29ycmlkb3JNYXJrZXIhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFdpblJhbmdlTGFiZWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFN0YXR1c0Jhbm5lciE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsU3RhdHVzVGl0bGUhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFN0YXR1c0hpbnQhOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGVsVHV0b3JpYWxCYXIhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFR1dFN0ZXBUYWchOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFR1dFRpdGxlITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxUdXRCb2R5ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5UdXROZXh0ITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlbFRhcmlmZlRvYXN0ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxDb25jZXB0TW9kYWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEdsb3NzYXJ5TW9kYWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFN1bW1hcnlNb2RhbCE6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwczogVHV0b3JpYWxTdGVwW10gPSBbXTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGFyYm9yLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMuaGFyYm9yID0gbmV3IEhhcmJvckNhbnZhcyhjYW52YXMpO1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgSGFyYm9yQXVkaW8oKTtcbiAgICB0aGlzLmV2YWx1YXRpb24gPSBldmFsdWF0ZVRyYWRlKFFVQVJURVJTWzBdLCAnc29sbycsICdzb2xvJywgMS41LCAwKTtcblxuICAgIHRoaXMuYmluZERvbSgpO1xuICAgIHRoaXMuYnVpbGRUdXRvcmlhbFN0ZXBzKCk7XG4gICAgdGhpcy5wb3B1bGF0ZUdsb3NzYXJ5KCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuXG4gICAgdGhpcy5oYXJib3Iub25TaGlwbWVudERlbGl2ZXJlZCA9ICgpID0+IHRoaXMuaGFuZGxlU2hpcG1lbnREZWxpdmVyZWQoKTtcblxuICAgIHZvaWQgdGhpcy5ib290KCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdGhpcy5hdWRpby5pbml0KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4+KCdoYXJib3JfcHJvZ3Jlc3MnLCBERUZBVUxUX1NBVkUpO1xuICAgICAgaWYgKHJhdyAmJiB0eXBlb2YgcmF3ID09PSAnb2JqZWN0Jykge1xuICAgICAgICB0aGlzLnNhdmVEYXRhID0ge1xuICAgICAgICAgIC4uLnN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpLFxuICAgICAgICAgIC4uLnJhdyxcbiAgICAgICAgICBoaWdoU2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXcuaGlnaFNjb3JlKSA/IE51bWJlcihyYXcuaGlnaFNjb3JlKSA6IDAsXG4gICAgICAgICAgaGlnaGVzdFF1YXJ0ZXI6IE51bWJlci5pc0Zpbml0ZShyYXcuaGlnaGVzdFF1YXJ0ZXIpID8gTnVtYmVyKHJhdy5oaWdoZXN0UXVhcnRlcikgOiAxLFxuICAgICAgICAgIHNlZW5Db25jZXB0czogQXJyYXkuaXNBcnJheShyYXcuc2VlbkNvbmNlcHRzKSA/IHJhdy5zZWVuQ29uY2VwdHMgOiBbXSxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUgPiAwKSB7XG4gICAgICB0aGlzLmVsVGl0bGVCZXN0LnRleHRDb250ZW50ID0gYEJlc3QgUHJvc3Blcml0eTogJHt0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZX0gXHUwMEI3IFJlYWNoZWQgUXVhcnRlciAke3RoaXMuc2F2ZURhdGEuaGlnaGVzdFF1YXJ0ZXJ9YDtcbiAgICB9XG5cbiAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSByZWdpc3RlckF1dG9TYXZlKFxuICAgICAgKCkgPT4gKHtcbiAgICAgICAgaGFyYm9yX3Byb2dyZXNzOiB7XG4gICAgICAgICAgLi4udGhpcy5zYXZlRGF0YSxcbiAgICAgICAgICBoaWdoU2NvcmU6IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKSxcbiAgICAgICAgfSxcbiAgICAgIH0pLFxuICAgICAgeyBpbnRlcnZhbE1zOiAxMjAwMCB9XG4gICAgKTtcblxuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIHByb2NlZWQgd2l0aCBmYWxsYmFjayBmb250cyBpZiBuZWVkZWRcbiAgICB9XG5cbiAgICB0aGlzLmhhbmRsZVJlc2l6ZSgpO1xuICAgIHRoaXMudXBkYXRlVUkoKTtcbiAgICB0aGlzLmxhc3RUaW1lc3RhbXAgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCh0cykgPT4gdGhpcy5sb29wKHRzKSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmREb20oKTogdm9pZCB7XG4gICAgdGhpcy5lbFRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICAgIHRoaXMuZWxUaXRsZUJlc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtYmVzdCcpITtcbiAgICB0aGlzLmVsVWlMYXllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1sYXllcicpITtcbiAgICB0aGlzLmVsVG9wSHVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvcC1odWQnKSE7XG4gICAgdGhpcy5lbENvbnRyb2xEZWNrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbnRyb2wtZGVjaycpITtcbiAgICB0aGlzLmVsSHVkUXVhcnRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcXVhcnRlcicpITtcbiAgICB0aGlzLmVsSHVkUHJvZ3Jlc3NGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1wcm9ncmVzcy1maWxsJykhO1xuICAgIHRoaXMuZWxIdWRTaGlwbWVudHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNoaXBtZW50cycpITtcbiAgICB0aGlzLmVsSHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICAgIHRoaXMuZWxIdWRUYXJpZmZQaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10YXJpZmYtcGlsbCcpITtcbiAgICB0aGlzLmVsSHVkVGFyaWZmVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdGFyaWZmLXRleHQnKSE7XG4gICAgdGhpcy5lbEJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuZWxQcGZBID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BwZi1jYW52YXMtYScpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMuZWxQcGZCID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BwZi1jYW52YXMtYicpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMuZWxPY0EgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb2MtYmFkZ2UtYScpITtcbiAgICB0aGlzLmVsT2NCID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29jLWJhZGdlLWInKSE7XG4gICAgdGhpcy5lbENvbnNBID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbnMtYScpITtcbiAgICB0aGlzLmVsQ29uc0IgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29ucy1iJykhO1xuICAgIHRoaXMuZWxHYWluQSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYWluLWEnKSE7XG4gICAgdGhpcy5lbEdhaW5CID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhaW4tYicpITtcblxuICAgIHRoaXMuZWxSYXRlU2xpZGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JhdGUtc2xpZGVyJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICB0aGlzLmVsUmF0ZVZhbHVlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JhdGUtdmFsdWUnKSE7XG4gICAgdGhpcy5lbEVmZmVjdGl2ZVBheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlZmZlY3RpdmUtcGF5LWJhZGdlJykhO1xuICAgIHRoaXMuZWxDb3JyaWRvcldpbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb3JyaWRvci13aW4nKSE7XG4gICAgdGhpcy5lbENvcnJpZG9yVGFyaWZmID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvcnJpZG9yLXRhcmlmZicpITtcbiAgICB0aGlzLmVsQ29ycmlkb3JNYXJrZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29ycmlkb3ItbWFya2VyJykhO1xuICAgIHRoaXMuZWxXaW5SYW5nZUxhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dpbi1yYW5nZS1sYWJlbCcpITtcbiAgICB0aGlzLmVsU3RhdHVzQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXR1cy1iYW5uZXInKSE7XG4gICAgdGhpcy5lbFN0YXR1c1RpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXR1cy10aXRsZScpITtcbiAgICB0aGlzLmVsU3RhdHVzSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0dXMtaGludCcpITtcblxuICAgIHRoaXMuZWxUdXRvcmlhbEJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1iYXInKSE7XG4gICAgdGhpcy5lbFR1dFN0ZXBUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXN0ZXAtdGFnJykhO1xuICAgIHRoaXMuZWxUdXRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtdGl0bGUnKSE7XG4gICAgdGhpcy5lbFR1dEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LWJvZHknKSE7XG4gICAgdGhpcy5lbEJ0blR1dE5leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dC1uZXh0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmVsVGFyaWZmVG9hc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFyaWZmLXRvYXN0JykhO1xuICAgIHRoaXMuZWxDb25jZXB0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1tb2RhbCcpITtcbiAgICB0aGlzLmVsR2xvc3NhcnlNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1tb2RhbCcpITtcbiAgICB0aGlzLmVsU3VtbWFyeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktbW9kYWwnKSE7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVHV0b3JpYWxTdGVwcygpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcHMgPSBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbWVldF9pc2xhbmRzJyxcbiAgICAgICAgdGl0bGU6ICdBYnNvbHV0ZSBBZHZhbnRhZ2UgSXNuXHUyMDE5dCBFdmVyeXRoaW5nIScsXG4gICAgICAgIGJvZHk6ICdUZWNoaGF2ZW4gY2FuIG1ha2UgTU9SRSBMYXB0b3BzICg0MCB2cyAxMCkgQU5EIE1PUkUgQ29mZmVlICg0MCB2cyAyMCkgdGhhbiBCZWFuYmF5LiBZZXQgQk9USCBpc2xhbmRzIGNhbiBlbmQgdXAgcmljaGVyIGlmIHRoZXkgc3BlY2lhbGl6ZSBhbmQgdHJhZGUhJyxcbiAgICAgICAgYWN0aW9uSGludDogJ05leHQgXHUyMTkyJyxcbiAgICAgICAgaGlnaGxpZ2h0VGFyZ2V0OiAnaGFyYm9yJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3Bwb3J0dW5pdHlfY29zdCcsXG4gICAgICAgIHRpdGxlOiAnQ29tcGFyZSBPcHBvcnR1bml0eSBDb3N0cycsXG4gICAgICAgIGJvZHk6ICdMb29rIGF0IHRoZSB0d2luIFBQRiBjaGFydHM6IG9uIFRlY2hoYXZlbiwgMSBcdUQ4M0RcdURDQkIgY29zdHMgMS4wMCBcdTI2MTUuIE9uIEJlYW5iYXksIDEgXHVEODNEXHVEQ0JCIGNvc3RzIDIuMDAgXHUyNjE1ISBUZWNoaGF2ZW4gbWFrZXMgTGFwdG9wcyBhdCBhIExPV0VSIG9wcG9ydHVuaXR5IGNvc3QgKENvbXBhcmF0aXZlIEFkdmFudGFnZSkuJyxcbiAgICAgICAgYWN0aW9uSGludDogJ05leHQgXHUyMTkyJyxcbiAgICAgICAgaGlnaGxpZ2h0VGFyZ2V0OiAncHBmJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc3BlY2lhbGl6ZScsXG4gICAgICAgIHRpdGxlOiAnU3BlY2lhbGl6ZSBCb3RoIElzbGFuZHMhJyxcbiAgICAgICAgYm9keTogJ0NsaWNrIFwiXHVEODNEXHVEQ0JCIExhcHRvcHNcIiBvbiBUZWNoaGF2ZW4gYW5kIFwiXHUyNjE1IENvZmZlZVwiIG9uIEJlYW5iYXkgc28gZWFjaCBpc2xhbmQgZm9jdXNlcyBvbiBpdHMgQ29tcGFyYXRpdmUgQWR2YW50YWdlLicsXG4gICAgICAgIGFjdGlvbkhpbnQ6ICdXYWl0aW5nLi4uJyxcbiAgICAgICAgaGlnaGxpZ2h0VGFyZ2V0OiAnc3BlYycsXG4gICAgICAgIGNoZWNrQ29tcGxldGU6ICgpID0+IHRoaXMuc3BlY0EgPT09ICdsYXB0b3BzJyAmJiB0aGlzLnNwZWNCID09PSAnY29mZmVlJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndGVybXNfb2ZfdHJhZGUnLFxuICAgICAgICB0aXRsZTogJ1NldCBXaW4tV2luIFRlcm1zIG9mIFRyYWRlIScsXG4gICAgICAgIGJvZHk6ICdLZWVwIHRoZSBleGNoYW5nZSByYXRlIGluc2lkZSB0aGUgZ3JlZW4gem9uZSAoYmV0d2VlbiAxLjAwIGFuZCAyLjAwIFx1MjYxNSBwZXIgTGFwdG9wKS4gV2F0Y2ggdGhlIGdvbGQgc3RhciBjbGltYiBPVVRTSURFIGJvdGggUFBGIGN1cnZlcyBhcyBjYXJnbyBzaGlwcyBzYWlsIScsXG4gICAgICAgIGFjdGlvbkhpbnQ6ICdTdGFydCBUcmFkaW5nIScsXG4gICAgICAgIGhpZ2hsaWdodFRhcmdldDogJ3JhdGUnLFxuICAgICAgICBjaGVja0NvbXBsZXRlOiAoKSA9PiB0aGlzLmV2YWx1YXRpb24uY2FuU2hpcCxcbiAgICAgIH0sXG4gICAgXTtcbiAgfVxuXG4gIHByaXZhdGUgcG9wdWxhdGVHbG9zc2FyeSgpOiB2b2lkIHtcbiAgICBjb25zdCBsaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LWxpc3QnKSE7XG4gICAgbGlzdC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgR0xPU1NBUllfVEVSTVMpIHtcbiAgICAgIGNvbnN0IGRpdiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgZGl2LmNsYXNzTmFtZSA9ICdnbG9zc2FyeS1pdGVtJztcbiAgICAgIGRpdi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1pdGVtLWhlYWRcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImdsb3NzYXJ5LXRlcm1cIj4ke2l0ZW0udGVybX08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJnbG9zc2FyeS10YWdcIj4ke2l0ZW0uYmFkZ2V9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPHAgY2xhc3M9XCJnbG9zc2FyeS1kZWZcIj4ke2l0ZW0uc2ltcGxlRGVmfTwvcD5cbiAgICAgICAgPHAgY2xhc3M9XCJnbG9zc2FyeS1leFwiPjxzdHJvbmc+SW4gdGhlIEhhcmJvcjo8L3N0cm9uZz4gJHtpdGVtLmhhcmJvckV4YW1wbGV9PC9wPlxuICAgICAgICA8cCBjbGFzcz1cImdsb3NzYXJ5LWV4XCIgc3R5bGU9XCJtYXJnaW4tdG9wOjNweDtcIj48c3Ryb25nPlJlYWwgTGlmZTo8L3N0cm9uZz4gJHtpdGVtLnJlYWxXb3JsZExpbmt9PC9wPlxuICAgICAgYDtcbiAgICAgIGxpc3QuYXBwZW5kQ2hpbGQoZGl2KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHRoaXMuaGFuZGxlUmVzaXplKCkpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdiZWZvcmV1bmxvYWQnLCAoKSA9PiB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmU/LigpKTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgLy8gU3BlY2lhbGl6YXRpb24gYnV0dG9uc1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuc3BlYy1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgZ3JvdXAgPSBidG4uY2xvc2VzdCgnLnNwZWMtZ3JvdXAnKSBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgICAgIGNvbnN0IGlzbGFuZCA9IGdyb3VwPy5kYXRhc2V0LmlzbGFuZCBhcyAnQScgfCAnQicgfCB1bmRlZmluZWQ7XG4gICAgICAgIGNvbnN0IHNwZWMgPSBidG4uZGF0YXNldC5zcGVjIGFzIFNwZWNpYWxpemF0aW9uIHwgdW5kZWZpbmVkO1xuICAgICAgICBpZiAoaXNsYW5kICYmIHNwZWMpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICAgICAgdGhpcy5zZXRTcGVjKGlzbGFuZCwgc3BlYyk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gVGVybXMgb2YgVHJhZGUgc2xpZGVyXG4gICAgdGhpcy5lbFJhdGVTbGlkZXIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLnNldFJhdGUocGFyc2VGbG9hdCh0aGlzLmVsUmF0ZVNsaWRlci52YWx1ZSkpO1xuICAgIH0pO1xuXG4gICAgLy8gR2xvc3NhcnkgJiBNdXRlXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMub3Blbk1vZGFsKCdnbG9zc2FyeScpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnktY2xvc2UnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxCdG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuZWxCdG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnXHVEODNEXHVERDA3IE11dGVkJyA6ICdcdUQ4M0RcdUREMEEgU291bmQnO1xuICAgIH0pO1xuXG4gICAgLy8gQ29uY2VwdCBtb2RhbCBPS1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29uY2VwdC1vaycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuXG4gICAgLy8gU3VtbWFyeSBOZXh0IFF1YXJ0ZXIgLyBQbGF5IEFnYWluXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdW1tYXJ5LW5leHQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd2aWN0b3J5Jykge1xuICAgICAgICB0aGlzLnF1YXJ0ZXJJbmRleCA9IDA7XG4gICAgICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICAgIHRoaXMubG9hZFF1YXJ0ZXIoMCwgZmFsc2UpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgICB0aGlzLmxvYWRRdWFydGVyKHRoaXMucXVhcnRlckluZGV4ICsgMSwgZmFsc2UpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gVHV0b3JpYWwgTmV4dCAvIFNraXBcbiAgICB0aGlzLmVsQnRuVHV0TmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuYWR2YW5jZVR1dG9yaWFsKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtc2tpcCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2tpcFR1dG9yaWFsKCk7XG4gICAgfSk7XG5cbiAgICAvLyBNb2JpbGUgcG9ydHJhaXQgdGFiIHN3aXRjaGVyXG4gICAgY29uc3QgdGFiVHJhZGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFiLXRyYWRlJykhO1xuICAgIGNvbnN0IHRhYlBwZiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YWItcHBmJykhO1xuICAgIHRhYlRyYWRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5lbENvbnRyb2xEZWNrLmRhdGFzZXQubW9iVGFiID0gJ3RyYWRlJztcbiAgICAgIHRhYlRyYWRlLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgICAgdGFiUHBmLmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpO1xuICAgICAgdGhpcy5oYW5kbGVSZXNpemUoKTtcbiAgICB9KTtcbiAgICB0YWJQcGYuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmVsQ29udHJvbERlY2suZGF0YXNldC5tb2JUYWIgPSAncHBmJztcbiAgICAgIHRhYlBwZi5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICAgIHRhYlRyYWRlLmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpO1xuICAgICAgdGhpcy5oYW5kbGVSZXNpemUoKTtcbiAgICAgIHRoaXMucmVuZGVyUFBGcygpO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmFjdGl2ZU1vZGFsKSB7XG4gICAgICAgIGlmIChlLmtleSA9PT0gJ0VzY2FwZScgfHwgZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICBpZiAodGhpcy5hY3RpdmVNb2RhbCA9PT0gJ3N1bW1hcnknKSB7XG4gICAgICAgICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN1bW1hcnktbmV4dCcpIS5jbGljaygpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgaWYgKGUua2V5ID09PSAnQXJyb3dMZWZ0JyB8fCBlLmtleSA9PT0gJ2EnIHx8IGUua2V5ID09PSAnQScpIHtcbiAgICAgICAgICB0aGlzLnNldFJhdGUoTWF0aC5tYXgoMC41LCBOdW1iZXIoKHRoaXMucmF0ZSAtIDAuMDUpLnRvRml4ZWQoMikpKSk7XG4gICAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd1JpZ2h0JyB8fCBlLmtleSA9PT0gJ2QnIHx8IGUua2V5ID09PSAnRCcpIHtcbiAgICAgICAgICB0aGlzLnNldFJhdGUoTWF0aC5taW4oMy4wLCBOdW1iZXIoKHRoaXMucmF0ZSArIDAuMDUpLnRvRml4ZWQoMikpKSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnaG9ybicsIHsgdm9sdW1lOiAwLjU1IH0pO1xuICAgIHRoaXMuZWxUaXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5lbFVpTGF5ZXIuc3R5bGUuZGlzcGxheSA9ICdmbGV4JztcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxvYWRRdWFydGVyKDAsICF0aGlzLnNhdmVEYXRhLnR1dG9yaWFsQ29tcGxldGVkKTtcbiAgICB0aGlzLmhhbmRsZVJlc2l6ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDdXJyZW50UXVhcnRlcigpOiBRdWFydGVyQ29uZmlnIHtcbiAgICByZXR1cm4gUVVBUlRFUlNbTWF0aC5taW4odGhpcy5xdWFydGVySW5kZXgsIFFVQVJURVJTLmxlbmd0aCAtIDEpXTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZFF1YXJ0ZXIoaW5kZXg6IG51bWJlciwgcnVuVHV0b3JpYWw6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnF1YXJ0ZXJJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKGluZGV4LCBRVUFSVEVSUy5sZW5ndGggLSAxKSk7XG4gICAgY29uc3QgcSA9IHRoaXMuZ2V0Q3VycmVudFF1YXJ0ZXIoKTtcbiAgICB0aGlzLnF1YXJ0ZXJFbGFwc2VkID0gMDtcbiAgICB0aGlzLnRyaWdnZXJlZFRhcmlmZnMuY2xlYXIoKTtcbiAgICB0aGlzLnNoaXBtZW50cyA9IDA7XG4gICAgdGhpcy50YXJpZmYgPSBxLmluaXRpYWxUYXJpZmY7XG4gICAgdGhpcy5yYXRlID0gcS5pbml0aWFsUmF0ZTtcblxuICAgIC8vIEluIFF1YXJ0ZXIgMSBzdGFydCBhdCBzb2xvIHNvIHBsYXllciBhY3RpdmVseSBzZXRzIHNwZWNpYWxpemF0aW9uO1xuICAgIC8vIGluIFF1YXJ0ZXJzIDIrIGtlZXAgb3B0aW1hbCBzcGVjaWFsaXphdGlvbiBhY3RpdmUgc28gcGxheWVyIGltbWVkaWF0ZWx5IHNlZXMgc2hpcHMgJiB0YXJpZmYgc2hvY2tzIVxuICAgIGlmICh0aGlzLnF1YXJ0ZXJJbmRleCA9PT0gMCkge1xuICAgICAgdGhpcy5zcGVjQSA9ICdzb2xvJztcbiAgICAgIHRoaXMuc3BlY0IgPSAnc29sbyc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3BlY0EgPSAnbGFwdG9wcyc7XG4gICAgICB0aGlzLnNwZWNCID0gJ2NvZmZlZSc7XG4gICAgfVxuXG4gICAgdGhpcy5lbFJhdGVTbGlkZXIudmFsdWUgPSBTdHJpbmcodGhpcy5yYXRlKTtcbiAgICB0aGlzLnJlY2FsY3VsYXRlVHJhZGUoZmFsc2UpO1xuICAgIHRoaXMuaGFyYm9yLnNlZWRJbml0aWFsU2hpcHMoKTtcblxuICAgIGlmIChydW5UdXRvcmlhbCAmJiB0aGlzLnF1YXJ0ZXJJbmRleCA9PT0gMCkge1xuICAgICAgdGhpcy50dXRvcmlhbEFjdGl2ZSA9IHRydWU7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcEluZGV4ID0gMDtcbiAgICAgIHRoaXMucmVuZGVyVHV0b3JpYWwoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICAgICAgdGhpcy5lbFR1dG9yaWFsQmFyLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICAgIHRoaXMuY2xlYXJUdXRvcmlhbEhpZ2hsaWdodHMoKTtcbiAgICAgIGlmIChxLmNvbmNlcHRJZCAmJiAhdGhpcy5zYXZlRGF0YS5zZWVuQ29uY2VwdHMuaW5jbHVkZXMocS5jb25jZXB0SWQpKSB7XG4gICAgICAgIHRoaXMuc2hvd0NvbmNlcHQocS5jb25jZXB0SWQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMudXBkYXRlVUkoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTcGVjKGlzbGFuZDogJ0EnIHwgJ0InLCBzcGVjOiBTcGVjaWFsaXphdGlvbik6IHZvaWQge1xuICAgIGNvbnN0IHdhc1NoaXBwaW5nID0gdGhpcy5ldmFsdWF0aW9uLmNhblNoaXA7XG4gICAgaWYgKGlzbGFuZCA9PT0gJ0EnKSB0aGlzLnNwZWNBID0gc3BlYztcbiAgICBlbHNlIHRoaXMuc3BlY0IgPSBzcGVjO1xuXG4gICAgdGhpcy5yZWNhbGN1bGF0ZVRyYWRlKHdhc1NoaXBwaW5nKTtcbiAgICB0aGlzLmNoZWNrVHV0b3JpYWxBdXRvQWR2YW5jZSgpO1xuICAgIHRoaXMudXBkYXRlVUkoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRSYXRlKG5leHRSYXRlOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB3YXNTaGlwcGluZyA9IHRoaXMuZXZhbHVhdGlvbi5jYW5TaGlwO1xuICAgIHRoaXMucmF0ZSA9IE1hdGgubWF4KDAuNSwgTWF0aC5taW4oMy4wLCBOdW1iZXIobmV4dFJhdGUudG9GaXhlZCgyKSkpKTtcbiAgICB0aGlzLmVsUmF0ZVNsaWRlci52YWx1ZSA9IFN0cmluZyh0aGlzLnJhdGUpO1xuXG4gICAgdGhpcy5yZWNhbGN1bGF0ZVRyYWRlKHdhc1NoaXBwaW5nKTtcbiAgICB0aGlzLmNoZWNrVHV0b3JpYWxBdXRvQWR2YW5jZSgpO1xuICAgIHRoaXMudXBkYXRlVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVjYWxjdWxhdGVUcmFkZSh3YXNTaGlwcGluZzogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHEgPSB0aGlzLmdldEN1cnJlbnRRdWFydGVyKCk7XG4gICAgdGhpcy5ldmFsdWF0aW9uID0gZXZhbHVhdGVUcmFkZShxLCB0aGlzLnNwZWNBLCB0aGlzLnNwZWNCLCB0aGlzLnJhdGUsIHRoaXMudGFyaWZmKTtcblxuICAgIGlmICh0aGlzLmV2YWx1YXRpb24uY2FuU2hpcCAmJiAhd2FzU2hpcHBpbmcpIHtcbiAgICAgIHRoaXMuaGFyYm9yLmNsZWFyVGFyaWZmU3RhbXBzKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2hvcm4nLCB7IHZvbHVtZTogMC40NSB9KTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKCF0aGlzLmV2YWx1YXRpb24uY2FuU2hpcCAmJiB0aGlzLmV2YWx1YXRpb24uc3RhdHVzID09PSAndGFyaWZmX2Jsb2NrZWQnICYmIHdhc1NoaXBwaW5nKSB7XG4gICAgICB0aGlzLmhhcmJvci50cmlnZ2VyVGFyaWZmU3RhbXAoJ1RBUklGRiBISVQhJyk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3N0YW1wJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVNoaXBtZW50RGVsaXZlcmVkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuYWN0aXZlTW9kYWwpIHJldHVybjtcblxuICAgIHRoaXMuc2hpcG1lbnRzICs9IDE7XG4gICAgY29uc3QgYm9udXMgPSBNYXRoLm1heCgxMCwgTWF0aC5yb3VuZCh0aGlzLmV2YWx1YXRpb24udG90YWxCb251c0dvb2RzICogOCkpO1xuICAgIHRoaXMuc2NvcmUgKz0gYm9udXM7XG4gICAgdGhpcy5hdWRpby5wbGF5KCd0cmFkZScsIHsgdm9sdW1lOiAwLjY1LCBqaXR0ZXI6IDAuMDQgfSk7XG5cbiAgICBjb25zdCBxID0gdGhpcy5nZXRDdXJyZW50UXVhcnRlcigpO1xuICAgIGlmICh0aGlzLnNoaXBtZW50cyA+PSBxLmdvYWxTaGlwbWVudHMpIHtcbiAgICAgIHRoaXMuY29tcGxldGVRdWFydGVyKCk7XG4gICAgfVxuICAgIHRoaXMudXBkYXRlVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVRdWFydGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IHEgPSB0aGlzLmdldEN1cnJlbnRRdWFydGVyKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCd2aWN0b3J5JywgeyB2b2x1bWU6IDAuNzIgfSk7XG5cbiAgICB0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICB0aGlzLnNhdmVEYXRhLmhpZ2hlc3RRdWFydGVyID0gTWF0aC5tYXgoXG4gICAgICB0aGlzLnNhdmVEYXRhLmhpZ2hlc3RRdWFydGVyLFxuICAgICAgTWF0aC5taW4oUVVBUlRFUlMubGVuZ3RoLCBxLm51bWJlciArIDEpXG4gICAgKTtcbiAgICB2b2lkIHNhdmVTdGF0ZSgnaGFyYm9yX3Byb2dyZXNzJywgdGhpcy5zYXZlRGF0YSk7XG5cbiAgICBjb25zdCBpc0ZpbmFsID0gdGhpcy5xdWFydGVySW5kZXggPj0gUVVBUlRFUlMubGVuZ3RoIC0gMTtcbiAgICB0aGlzLnNjcmVlbiA9IGlzRmluYWwgPyAndmljdG9yeScgOiAncXVhcnRlcl9jbGVhcic7XG5cbiAgICBjb25zdCBiYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LWJhZGdlJykhO1xuICAgIGNvbnN0IHRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktdGl0bGUnKSE7XG4gICAgY29uc3QgYm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LWJvZHknKSE7XG4gICAgY29uc3QgYnRuTmV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3VtbWFyeS1uZXh0JykhO1xuICAgIGNvbnN0IGdhaW5BID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS1nYWluLWEnKSE7XG4gICAgY29uc3QgZ2FpbkIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLWdhaW4tYicpITtcblxuICAgIGdhaW5BLnRleHRDb250ZW50ID0gYCske01hdGgubWF4KDAsIHRoaXMuZXZhbHVhdGlvbi5pc2xhbmRBLnBwZkV4cGFuc2lvblBjdCkudG9GaXhlZCgxKX0lYDtcbiAgICBnYWluQi50ZXh0Q29udGVudCA9IGArJHtNYXRoLm1heCgwLCB0aGlzLmV2YWx1YXRpb24uaXNsYW5kQi5wcGZFeHBhbnNpb25QY3QpLnRvRml4ZWQoMSl9JWA7XG5cbiAgICBpZiAoaXNGaW5hbCkge1xuICAgICAgYmFkZ2UudGV4dENvbnRlbnQgPSAnTWFzdGVyIFRyYWRlIEVjb25vbWlzdCEnO1xuICAgICAgdGl0bGUudGV4dENvbnRlbnQgPSAnQWxsIDUgUXVhcnRlcnMgQ29tcGxldGUhJztcbiAgICAgIGJvZHkudGV4dENvbnRlbnQgPSBgSW5jcmVkaWJsZSB3b3JrISBZb3UgZ3VpZGVkIFRlY2hoYXZlbiBhbmQgQmVhbmJheSB0aHJvdWdoIHNoaWZ0aW5nIHByb2R1Y3Rpb24gZnJvbnRpZXJzIGFuZCBoZWF2eSB0YXJpZmYgc3Rvcm1zLCBlYXJuaW5nICR7dGhpcy5zY29yZX0gUHJvc3Blcml0eSBQb2ludHMgd2hpbGUga2VlcGluZyBib3RoIGlzbGFuZHMgYmV5b25kIHRoZWlyIHNvbG8gY2VpbGluZ3MhYDtcbiAgICAgIGJ0bk5leHQudGV4dENvbnRlbnQgPSAnUGxheSBBZ2Fpbic7XG4gICAgfSBlbHNlIHtcbiAgICAgIGJhZGdlLnRleHRDb250ZW50ID0gYFF1YXJ0ZXIgJHtxLm51bWJlcn0gQ29tcGxldGUhYDtcbiAgICAgIHRpdGxlLnRleHRDb250ZW50ID0gJ1dpbi1XaW4gUHJvc3Blcml0eSBSZWFjaGVkISc7XG4gICAgICBib2R5LnRleHRDb250ZW50ID0gYEJvdGggaXNsYW5kcyBjb25zdW1lZCBzdHJpY3RseSBPVVRTSURFIHRoZWlyIHNvbG8gUFBGIGN1cnZlcyEgVXAgbmV4dDogJHtRVUFSVEVSU1t0aGlzLnF1YXJ0ZXJJbmRleCArIDFdLm5hbWV9IFx1MjAxNCAke1FVQVJURVJTW3RoaXMucXVhcnRlckluZGV4ICsgMV0uc3VidGl0bGV9LmA7XG4gICAgICBidG5OZXh0LnRleHRDb250ZW50ID0gYFN0YXJ0IFF1YXJ0ZXIgJHtxLm51bWJlciArIDF9IFx1MjE5MmA7XG4gICAgfVxuXG4gICAgdGhpcy5vcGVuTW9kYWwoJ3N1bW1hcnknKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0NvbmNlcHQoY29uY2VwdElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBkYXRhOiBDb25jZXB0UG9wdXAgfCB1bmRlZmluZWQgPSBDT05DRVBUX1BPUFVQU1tjb25jZXB0SWRdO1xuICAgIGlmICghZGF0YSkgcmV0dXJuO1xuXG4gICAgaWYgKCF0aGlzLnNhdmVEYXRhLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhjb25jZXB0SWQpKSB7XG4gICAgICB0aGlzLnNhdmVEYXRhLnNlZW5Db25jZXB0cy5wdXNoKGNvbmNlcHRJZCk7XG4gICAgICB2b2lkIHNhdmVTdGF0ZSgnaGFyYm9yX3Byb2dyZXNzJywgdGhpcy5zYXZlRGF0YSk7XG4gICAgfVxuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtYmFkZ2UnKSEudGV4dENvbnRlbnQgPSBkYXRhLmJhZGdlO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXRpdGxlJykhLnRleHRDb250ZW50ID0gZGF0YS50aXRsZTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1ib2R5JykhLnRleHRDb250ZW50ID0gZGF0YS5ib2R5O1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXRpcCcpIS50ZXh0Q29udGVudCA9IGBcdUQ4M0RcdURDQTEgRWNvbm9taXN0IFRpcDogJHtkYXRhLnRpcH1gO1xuICAgIHRoaXMub3Blbk1vZGFsKCdjb25jZXB0Jyk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5Nb2RhbCh3aGljaDogJ2NvbmNlcHQnIHwgJ2dsb3NzYXJ5JyB8ICdzdW1tYXJ5Jyk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlTW9kYWwgPSB3aGljaDtcbiAgICB0aGlzLmVsQ29uY2VwdE1vZGFsLmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCB3aGljaCA9PT0gJ2NvbmNlcHQnKTtcbiAgICB0aGlzLmVsR2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgd2hpY2ggPT09ICdnbG9zc2FyeScpO1xuICAgIHRoaXMuZWxTdW1tYXJ5TW9kYWwuY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScsIHdoaWNoID09PSAnc3VtbWFyeScpO1xuICB9XG5cbiAgcHVibGljIGNsb3NlTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVNb2RhbCA9IG51bGw7XG4gICAgdGhpcy5lbENvbmNlcHRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgdGhpcy5lbEdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIHRoaXMuZWxTdW1tYXJ5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudHV0b3JpYWxBY3RpdmUpIHtcbiAgICAgIHRoaXMuZWxUdXRvcmlhbEJhci5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgICB0aGlzLmNsZWFyVHV0b3JpYWxIaWdobGlnaHRzKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHN0ZXAgPSB0aGlzLnR1dG9yaWFsU3RlcHNbdGhpcy50dXRvcmlhbFN0ZXBJbmRleF07XG4gICAgaWYgKCFzdGVwKSB7XG4gICAgICB0aGlzLnNraXBUdXRvcmlhbCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmVsVHV0b3JpYWxCYXIuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIHRoaXMuZWxUdXRTdGVwVGFnLnRleHRDb250ZW50ID0gYEludGVyYWN0aXZlIEd1aWRlIFx1MDBCNyBTdGVwICR7dGhpcy50dXRvcmlhbFN0ZXBJbmRleCArIDF9IG9mICR7dGhpcy50dXRvcmlhbFN0ZXBzLmxlbmd0aH1gO1xuICAgIHRoaXMuZWxUdXRUaXRsZS50ZXh0Q29udGVudCA9IHN0ZXAudGl0bGU7XG4gICAgdGhpcy5lbFR1dEJvZHkudGV4dENvbnRlbnQgPSBzdGVwLmJvZHk7XG5cbiAgICBjb25zdCByZWFkeSA9ICFzdGVwLmNoZWNrQ29tcGxldGUgfHwgc3RlcC5jaGVja0NvbXBsZXRlKCk7XG4gICAgdGhpcy5lbEJ0blR1dE5leHQuZGlzYWJsZWQgPSAhcmVhZHk7XG4gICAgdGhpcy5lbEJ0blR1dE5leHQuc3R5bGUub3BhY2l0eSA9IHJlYWR5ID8gJzEnIDogJzAuNTUnO1xuICAgIHRoaXMuZWxCdG5UdXROZXh0LnRleHRDb250ZW50ID0gcmVhZHlcbiAgICAgID8gdGhpcy50dXRvcmlhbFN0ZXBJbmRleCA9PT0gdGhpcy50dXRvcmlhbFN0ZXBzLmxlbmd0aCAtIDFcbiAgICAgICAgPyAnR290IEl0ISdcbiAgICAgICAgOiAnTmV4dCBcdTIxOTInXG4gICAgICA6ICdUcnkgSXQgQmVsb3cgXHUyMTkzJztcblxuICAgIHRoaXMuY2xlYXJUdXRvcmlhbEhpZ2hsaWdodHMoKTtcbiAgICBpZiAoc3RlcC5oaWdobGlnaHRUYXJnZXQgPT09ICdwcGYnIHx8IHN0ZXAuaGlnaGxpZ2h0VGFyZ2V0ID09PSAnc3BlYycpIHtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXJkLWlzbGFuZC1hJykhLmNsYXNzTGlzdC5hZGQoJ3R1dC1oaWdobGlnaHQnKTtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXJkLWlzbGFuZC1iJykhLmNsYXNzTGlzdC5hZGQoJ3R1dC1oaWdobGlnaHQnKTtcbiAgICB9IGVsc2UgaWYgKHN0ZXAuaGlnaGxpZ2h0VGFyZ2V0ID09PSAncmF0ZScpIHtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXJkLXRyYWRlLWNlbnRlcicpIS5jbGFzc0xpc3QuYWRkKCd0dXQtaGlnaGxpZ2h0Jyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjbGVhclR1dG9yaWFsSGlnaGxpZ2h0cygpOiB2b2lkIHtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FyZC1pc2xhbmQtYScpPy5jbGFzc0xpc3QucmVtb3ZlKCd0dXQtaGlnaGxpZ2h0Jyk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhcmQtaXNsYW5kLWInKT8uY2xhc3NMaXN0LnJlbW92ZSgndHV0LWhpZ2hsaWdodCcpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXJkLXRyYWRlLWNlbnRlcicpPy5jbGFzc0xpc3QucmVtb3ZlKCd0dXQtaGlnaGxpZ2h0Jyk7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrVHV0b3JpYWxBdXRvQWR2YW5jZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudHV0b3JpYWxBY3RpdmUpIHJldHVybjtcbiAgICBjb25zdCBzdGVwID0gdGhpcy50dXRvcmlhbFN0ZXBzW3RoaXMudHV0b3JpYWxTdGVwSW5kZXhdO1xuICAgIGlmIChzdGVwPy5jaGVja0NvbXBsZXRlICYmIHN0ZXAuY2hlY2tDb21wbGV0ZSgpKSB7XG4gICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXBJbmRleCA9PT0gMikge1xuICAgICAgICAvLyBBdXRvbWF0aWNhbGx5IG1vdmUgdG8gc3RlcCA0IG9uY2UgYm90aCBpc2xhbmRzIGFyZSBzcGVjaWFsaXplZFxuICAgICAgICB0aGlzLnR1dG9yaWFsU3RlcEluZGV4ID0gMztcbiAgICAgIH1cbiAgICAgIHRoaXMucmVuZGVyVHV0b3JpYWwoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudHV0b3JpYWxBY3RpdmUpIHJldHVybjtcbiAgICBjb25zdCBzdGVwID0gdGhpcy50dXRvcmlhbFN0ZXBzW3RoaXMudHV0b3JpYWxTdGVwSW5kZXhdO1xuICAgIGlmIChzdGVwPy5jaGVja0NvbXBsZXRlICYmICFzdGVwLmNoZWNrQ29tcGxldGUoKSkgcmV0dXJuO1xuXG4gICAgdGhpcy50dXRvcmlhbFN0ZXBJbmRleCArPSAxO1xuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcEluZGV4ID49IHRoaXMudHV0b3JpYWxTdGVwcy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuc2tpcFR1dG9yaWFsKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucmVuZGVyVHV0b3JpYWwoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2tpcFR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMudHV0b3JpYWxBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnNhdmVEYXRhLnR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICB2b2lkIHNhdmVTdGF0ZSgnaGFyYm9yX3Byb2dyZXNzJywgdGhpcy5zYXZlRGF0YSk7XG4gICAgdGhpcy5lbFR1dG9yaWFsQmFyLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB0aGlzLmNsZWFyVHV0b3JpYWxIaWdobGlnaHRzKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVVJKCk6IHZvaWQge1xuICAgIGNvbnN0IHEgPSB0aGlzLmdldEN1cnJlbnRRdWFydGVyKCk7XG4gICAgY29uc3QgZXYgPSB0aGlzLmV2YWx1YXRpb247XG5cbiAgICAvLyBUb3AgSFVEXG4gICAgdGhpcy5lbEh1ZFF1YXJ0ZXIudGV4dENvbnRlbnQgPSBgUSR7cS5udW1iZXJ9OiAke3EubmFtZS5yZXBsYWNlKC9eUXVhcnRlciBcXGQrOlxccyovLCAnJyl9YDtcbiAgICB0aGlzLmVsSHVkU2hpcG1lbnRzLnRleHRDb250ZW50ID0gYCR7dGhpcy5zaGlwbWVudHN9IC8gJHtxLmdvYWxTaGlwbWVudHN9YDtcbiAgICB0aGlzLmVsSHVkUHJvZ3Jlc3NGaWxsLnN0eWxlLndpZHRoID0gYCR7TWF0aC5taW4oMTAwLCAodGhpcy5zaGlwbWVudHMgLyBxLmdvYWxTaGlwbWVudHMpICogMTAwKX0lYDtcbiAgICB0aGlzLmVsSHVkU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zY29yZSk7XG5cbiAgICB0aGlzLmVsSHVkVGFyaWZmVGV4dC50ZXh0Q29udGVudCA9XG4gICAgICB0aGlzLnRhcmlmZiA+IDAgPyBgVGFyaWZmOiArJHt0aGlzLnRhcmlmZi50b0ZpeGVkKDIpfSBcdTI2MTUvXHVEODNEXHVEQ0JCYCA6ICdUYXJpZmY6IDAuMDAgXHUyNjE1IChGcmVlIFRyYWRlKSc7XG4gICAgdGhpcy5lbEh1ZFRhcmlmZlBpbGwuY2xhc3NMaXN0LnRvZ2dsZSgnY2xlYXInLCB0aGlzLnRhcmlmZiA8PSAwLjAwMSk7XG5cbiAgICAvLyBPcHBvcnR1bml0eSBjb3N0IGJhZGdlc1xuICAgIHRoaXMuZWxPY0EudGV4dENvbnRlbnQgPSBgMSBcdUQ4M0RcdURDQkIgPSAke2V2LmlzbGFuZEEub2NMYXB0b3BJbkNvZmZlZS50b0ZpeGVkKDIpfSBcdTI2MTVgO1xuICAgIHRoaXMuZWxPY0IudGV4dENvbnRlbnQgPSBgMSBcdUQ4M0RcdURDQkIgPSAke2V2LmlzbGFuZEIub2NMYXB0b3BJbkNvZmZlZS50b0ZpeGVkKDIpfSBcdTI2MTVgO1xuXG4gICAgLy8gQWN0aXZlIHNwZWNpYWxpemF0aW9uIGJ1dHRvbiBzdHlsaW5nXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5zcGVjLWdyb3VwW2RhdGEtaXNsYW5kPVwiQVwiXSAuc3BlYy1idG4nKS5mb3JFYWNoKChiKSA9PiB7XG4gICAgICBiLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGIuZGF0YXNldC5zcGVjID09PSB0aGlzLnNwZWNBKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnNwZWMtZ3JvdXBbZGF0YS1pc2xhbmQ9XCJCXCJdIC5zcGVjLWJ0bicpLmZvckVhY2goKGIpID0+IHtcbiAgICAgIGIuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYi5kYXRhc2V0LnNwZWMgPT09IHRoaXMuc3BlY0IpO1xuICAgIH0pO1xuXG4gICAgLy8gQ29uc3VtcHRpb24gJiBHYWluIG1ldGVyc1xuICAgIHRoaXMuZWxDb25zQS50ZXh0Q29udGVudCA9IGAke2V2LmlzbGFuZEEuY29uc3VtZWRMYXB0b3BzfVx1RDgzRFx1RENCQiBcdTAwQjcgJHtldi5pc2xhbmRBLmNvbnN1bWVkQ29mZmVlfVx1MjYxNWA7XG4gICAgdGhpcy5lbENvbnNCLnRleHRDb250ZW50ID0gYCR7ZXYuaXNsYW5kQi5jb25zdW1lZExhcHRvcHN9XHVEODNEXHVEQ0JCIFx1MDBCNyAke2V2LmlzbGFuZEIuY29uc3VtZWRDb2ZmZWV9XHUyNjE1YDtcblxuICAgIGlmIChldi5pc2xhbmRBLmlzR2FpbmluZykge1xuICAgICAgdGhpcy5lbEdhaW5BLnRleHRDb250ZW50ID0gYCske2V2LmlzbGFuZEEucHBmRXhwYW5zaW9uUGN0fSUgUFBGIWA7XG4gICAgICB0aGlzLmVsR2FpbkEuY2xhc3NOYW1lID0gJ2dhaW4tdGFnJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbEdhaW5BLnRleHRDb250ZW50ID0gJ1NvbG8gTGltaXQnO1xuICAgICAgdGhpcy5lbEdhaW5BLmNsYXNzTmFtZSA9ICdnYWluLXRhZyBuZXV0cmFsJztcbiAgICB9XG5cbiAgICBpZiAoZXYuaXNsYW5kQi5pc0dhaW5pbmcpIHtcbiAgICAgIHRoaXMuZWxHYWluQi50ZXh0Q29udGVudCA9IGArJHtldi5pc2xhbmRCLnBwZkV4cGFuc2lvblBjdH0lIFBQRiFgO1xuICAgICAgdGhpcy5lbEdhaW5CLmNsYXNzTmFtZSA9ICdnYWluLXRhZyc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZWxHYWluQi50ZXh0Q29udGVudCA9ICdTb2xvIExpbWl0JztcbiAgICAgIHRoaXMuZWxHYWluQi5jbGFzc05hbWUgPSAnZ2Fpbi10YWcgbmV1dHJhbCc7XG4gICAgfVxuXG4gICAgLy8gQ2VudGVyIFRlcm1zIG9mIFRyYWRlIHJlYWRvdXQgJiBXaW4tV2luIENvcnJpZG9yIGJhclxuICAgIHRoaXMuZWxSYXRlVmFsdWUudGV4dENvbnRlbnQgPSB0aGlzLnJhdGUudG9GaXhlZCgyKTtcbiAgICB0aGlzLmVsRWZmZWN0aXZlUGF5LnRleHRDb250ZW50ID1cbiAgICAgIHRoaXMudGFyaWZmID4gMFxuICAgICAgICA/IGBCZWFuYmF5IHBheXMgJHtldi5lZmZlY3RpdmVSYXRlQi50b0ZpeGVkKDIpfSBcdTI2MTUgKGluY2wuIHRhcmlmZilgXG4gICAgICAgIDogYEJlYW5iYXkgcGF5cyAke2V2LmVmZmVjdGl2ZVJhdGVCLnRvRml4ZWQoMil9IFx1MjYxNWA7XG5cbiAgICBjb25zdCBtaW5TID0gMC41O1xuICAgIGNvbnN0IG1heFMgPSAzLjA7XG4gICAgY29uc3QgdG9QY3QgPSAodjogbnVtYmVyKSA9PiBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsICgodiAtIG1pblMpIC8gKG1heFMgLSBtaW5TKSkgKiAxMDApKTtcblxuICAgIGNvbnN0IG9jQSA9IGV2LmlzbGFuZEEub2NMYXB0b3BJbkNvZmZlZTtcbiAgICBjb25zdCBvY0IgPSBldi5pc2xhbmRCLm9jTGFwdG9wSW5Db2ZmZWU7XG4gICAgY29uc3QgZWZmZWN0aXZlTWF4ID0gTWF0aC5tYXgob2NBLCBvY0IgLSB0aGlzLnRhcmlmZik7XG5cbiAgICB0aGlzLmVsQ29ycmlkb3JXaW4uc3R5bGUubGVmdCA9IGAke3RvUGN0KG9jQSl9JWA7XG4gICAgdGhpcy5lbENvcnJpZG9yV2luLnN0eWxlLndpZHRoID0gYCR7TWF0aC5tYXgoMCwgdG9QY3QoZWZmZWN0aXZlTWF4KSAtIHRvUGN0KG9jQSkpfSVgO1xuXG4gICAgaWYgKHRoaXMudGFyaWZmID4gMCkge1xuICAgICAgdGhpcy5lbENvcnJpZG9yVGFyaWZmLnN0eWxlLmxlZnQgPSBgJHt0b1BjdChlZmZlY3RpdmVNYXgpfSVgO1xuICAgICAgdGhpcy5lbENvcnJpZG9yVGFyaWZmLnN0eWxlLndpZHRoID0gYCR7TWF0aC5tYXgoMCwgdG9QY3Qob2NCKSAtIHRvUGN0KGVmZmVjdGl2ZU1heCkpfSVgO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVsQ29ycmlkb3JUYXJpZmYuc3R5bGUud2lkdGggPSAnMCUnO1xuICAgIH1cblxuICAgIHRoaXMuZWxDb3JyaWRvck1hcmtlci5zdHlsZS5sZWZ0ID0gYCR7dG9QY3QodGhpcy5yYXRlKX0lYDtcbiAgICB0aGlzLmVsV2luUmFuZ2VMYWJlbC50ZXh0Q29udGVudCA9IGBXaW4tV2luOiAke29jQS50b0ZpeGVkKDIpfSBcdTIwMTMgJHtlZmZlY3RpdmVNYXgudG9GaXhlZCgyKX0gXHUyNjE1YDtcblxuICAgIC8vIFN0YXR1cyBCYW5uZXJcbiAgICB0aGlzLmVsU3RhdHVzVGl0bGUudGV4dENvbnRlbnQgPSBldi5zdGF0dXNMYWJlbDtcbiAgICB0aGlzLmVsU3RhdHVzSGludC50ZXh0Q29udGVudCA9IGV2LnN0YXR1c0hpbnQ7XG4gICAgdGhpcy5lbFN0YXR1c0Jhbm5lci5jbGFzc05hbWUgPSAnc3RhdHVzLWJhbm5lcic7XG4gICAgaWYgKGV2LnN0YXR1cyA9PT0gJ3RhcmlmZl9ibG9ja2VkJyB8fCBldi5zdGF0dXMgPT09ICd3cm9uZ19zcGVjaWFsaXphdGlvbicpIHtcbiAgICAgIHRoaXMuZWxTdGF0dXNCYW5uZXIuY2xhc3NMaXN0LmFkZCgnZGFuZ2VyJyk7XG4gICAgfSBlbHNlIGlmICghZXYuY2FuU2hpcCkge1xuICAgICAgdGhpcy5lbFN0YXR1c0Jhbm5lci5jbGFzc0xpc3QuYWRkKCd3YXJuJyk7XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJQUEZzKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclBQRnMoKTogdm9pZCB7XG4gICAgY29uc3QgcSA9IHRoaXMuZ2V0Q3VycmVudFF1YXJ0ZXIoKTtcbiAgICBkcmF3UFBGQ2hhcnQodGhpcy5lbFBwZkEsIHEuaXNsYW5kQSwgdGhpcy5ldmFsdWF0aW9uLmlzbGFuZEEsIHRoaXMuZXZhbHVhdGlvbi5jYW5TaGlwLCB0aGlzLnB1bHNlUGhhc2UpO1xuICAgIGRyYXdQUEZDaGFydCh0aGlzLmVsUHBmQiwgcS5pc2xhbmRCLCB0aGlzLmV2YWx1YXRpb24uaXNsYW5kQiwgdGhpcy5ldmFsdWF0aW9uLmNhblNoaXAsIHRoaXMucHVsc2VQaGFzZSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmhhcmJvci5yZXNpemUoKTtcbiAgICBjb25zdCB0b3BIID0gdGhpcy5lbFRvcEh1ZCA/IHRoaXMuZWxUb3BIdWQuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCkuaGVpZ2h0ICsgMTYgOiA2NDtcbiAgICBjb25zdCBkZWNrSCA9XG4gICAgICB0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJ1xuICAgICAgICA/IDQwXG4gICAgICAgIDogdGhpcy5lbENvbnRyb2xEZWNrXG4gICAgICAgID8gdGhpcy5lbENvbnRyb2xEZWNrLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpLmhlaWdodCArIDI0XG4gICAgICAgIDogMjIwO1xuICAgIHRoaXMuaGFyYm9yLnNldEluc2V0cyh0b3BILCBkZWNrSCk7XG4gICAgdGhpcy5yZW5kZXJQUEZzKCk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbigwLjEsIE1hdGgubWF4KDAsIGR0KSk7XG4gICAgdGhpcy5wdWxzZVBoYXNlICs9IGNsYW1wZWREdDtcblxuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnRvYXN0VGltZXIgLT0gY2xhbXBlZER0O1xuICAgICAgaWYgKHRoaXMudG9hc3RUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuZWxUYXJpZmZUb2FzdC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgcSA9IHRoaXMuZ2V0Q3VycmVudFF1YXJ0ZXIoKTtcblxuICAgIC8vIEFkdmFuY2UgcXVhcnRlciB0aW1lciBhbmQgY2hlY2sgVGFyaWZmIFNwaWtlIGV2ZW50cyB3aGlsZSBwbGF5aW5nIHdpdGhvdXQgbW9kYWxcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5wYXVzZWQgJiYgIXRoaXMuYWN0aXZlTW9kYWwpIHtcbiAgICAgIHRoaXMucXVhcnRlckVsYXBzZWQgKz0gY2xhbXBlZER0O1xuXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHEudGFyaWZmRXZlbnRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGV2ID0gcS50YXJpZmZFdmVudHNbaV07XG4gICAgICAgIGlmICghdGhpcy50cmlnZ2VyZWRUYXJpZmZzLmhhcyhpKSAmJiB0aGlzLnF1YXJ0ZXJFbGFwc2VkID49IGV2LnRyaWdnZXJUaW1lKSB7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyZWRUYXJpZmZzLmFkZChpKTtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJUYXJpZmZTcGlrZShldi50YXJpZmZDb2ZmZWVQZXJMYXB0b3AsIGV2LnRpdGxlLCBldi5oZWFkbGluZSwgZXYuZXhwbGFuYXRpb24pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgaXNUaXRsZURlbW8gPSB0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICBpZiAoIXRoaXMucGF1c2VkICYmICF0aGlzLmFjdGl2ZU1vZGFsKSB7XG4gICAgICB0aGlzLmhhcmJvci51cGRhdGUoY2xhbXBlZER0LCBpc1RpdGxlRGVtbywgaXNUaXRsZURlbW8gPyBudWxsIDogdGhpcy5ldmFsdWF0aW9uKTtcbiAgICB9XG5cbiAgICB0aGlzLmhhcmJvci5yZW5kZXIocSwgaXNUaXRsZURlbW8gPyBudWxsIDogdGhpcy5ldmFsdWF0aW9uLCBpc1RpdGxlRGVtbyk7XG4gICAgaWYgKCFpc1RpdGxlRGVtbykge1xuICAgICAgdGhpcy5yZW5kZXJQUEZzKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyVGFyaWZmU3Bpa2UoXG4gICAgbmV3VGFyaWZmOiBudW1iZXIsXG4gICAgdGl0bGU6IHN0cmluZyxcbiAgICBoZWFkbGluZTogc3RyaW5nLFxuICAgIGV4cGxhbmF0aW9uOiBzdHJpbmdcbiAgKTogdm9pZCB7XG4gICAgdGhpcy50YXJpZmYgPSBuZXdUYXJpZmY7XG4gICAgdGhpcy5yZWNhbGN1bGF0ZVRyYWRlKHRydWUpO1xuXG4gICAgdGhpcy5hdWRpby5wbGF5KCdhbGVydCcsIHsgdm9sdW1lOiAwLjcgfSk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdzdGFtcCcsIHsgdm9sdW1lOiAwLjg1IH0pO1xuXG4gICAgLy8gU2xhcCBvZmZpY2lhbCByZWQgcnViYmVyIHN0YW1wIG9udG8gc2hpcHMhXG4gICAgdGhpcy5oYXJib3IudHJpZ2dlclRhcmlmZlN0YW1wKFxuICAgICAgdGhpcy5ldmFsdWF0aW9uLmNhblNoaXAgPyAnVEFSSUZGIEFMRVJUIScgOiAnVEFSSUZGIEhJVCEnXG4gICAgKTtcblxuICAgIC8vIFNob3cgYm9sZCB0b2FzdCBiYW5uZXJcbiAgICB0aGlzLmVsVGFyaWZmVG9hc3QudGV4dENvbnRlbnQgPSBgXHUyNkEwXHVGRTBGICR7dGl0bGV9IFx1MjAxNCAke2hlYWRsaW5lfWA7XG4gICAgdGhpcy5lbFRhcmlmZlRvYXN0LmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICB0aGlzLnRvYXN0VGltZXIgPSA0LjU7XG5cbiAgICAvLyBPbiB0aGUgdmVyeSBmaXJzdCB0YXJpZmYgc3Bpa2UgZXZlciwgc2hvdyBhbiBhcHByb2FjaGFibGUgZXhwbGFuYXRpb24gZGlhbG9ndWVcbiAgICBpZiAoIXRoaXMuc2F2ZURhdGEuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKCdmaXJzdF90YXJpZmZfaGl0JykpIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEuc2VlbkNvbmNlcHRzLnB1c2goJ2ZpcnN0X3RhcmlmZl9oaXQnKTtcbiAgICAgIHZvaWQgc2F2ZVN0YXRlKCdoYXJib3JfcHJvZ3Jlc3MnLCB0aGlzLnNhdmVEYXRhKTtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWJhZGdlJykhLnRleHRDb250ZW50ID0gJ1RhcmlmZiBTcGlrZSEnO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtdGl0bGUnKSEudGV4dENvbnRlbnQgPSB0aXRsZTtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWJvZHknKSEudGV4dENvbnRlbnQgPSBgJHtoZWFkbGluZX0gJHtleHBsYW5hdGlvbn1gO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtdGlwJykhLnRleHRDb250ZW50ID1cbiAgICAgICAgJ1x1RDgzRFx1RENBMSBTbGlkZSB0aGUgVGVybXMgb2YgVHJhZGUgYmFyIGludG8gdGhlIGdyZWVuIHpvbmUgdG8gY2xlYXIgdGhlIHJlZCBUQVJJRkYgSElUIHN0YW1wIGFuZCBnZXQgY2FyZ28gc2hpcHMgbW92aW5nIGFnYWluISc7XG4gICAgICB0aGlzLm9wZW5Nb2RhbCgnY29uY2VwdCcpO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9vcCh0czogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSAodHMgLSB0aGlzLmxhc3RUaW1lc3RhbXApIC8gMTAwMDtcbiAgICB0aGlzLmxhc3RUaW1lc3RhbXAgPSB0cztcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKChuZXh0VHMpID0+IHRoaXMubG9vcChuZXh0VHMpKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2VsZiA9IHRoaXM7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBnZXQgc3RhdGUoKSB7XG4gICAgICAgIGNvbnN0IHEgPSBzZWxmLmdldEN1cnJlbnRRdWFydGVyKCk7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgc2NyZWVuOiBzZWxmLnNjcmVlbixcbiAgICAgICAgICBzY29yZTogc2VsZi5zY29yZSxcbiAgICAgICAgICBxdWFydGVyOiBxLm51bWJlcixcbiAgICAgICAgICBzaGlwbWVudHM6IHNlbGYuc2hpcG1lbnRzLFxuICAgICAgICAgIGdvYWxTaGlwbWVudHM6IHEuZ29hbFNoaXBtZW50cyxcbiAgICAgICAgICB0YXJpZmY6IHNlbGYudGFyaWZmLFxuICAgICAgICAgIHJhdGU6IHNlbGYucmF0ZSxcbiAgICAgICAgICBzcGVjQTogc2VsZi5zcGVjQSxcbiAgICAgICAgICBzcGVjQjogc2VsZi5zcGVjQixcbiAgICAgICAgICB0cmFkZVN0YXR1czogc2VsZi5ldmFsdWF0aW9uLnN0YXR1cyxcbiAgICAgICAgICBjYW5TaGlwOiBzZWxmLmV2YWx1YXRpb24uY2FuU2hpcCxcbiAgICAgICAgICB0dXRvcmlhbFN0ZXA6IHNlbGYudHV0b3JpYWxBY3RpdmUgPyBzZWxmLnR1dG9yaWFsU3RlcEluZGV4IDogLTEsXG4gICAgICAgICAgYWN0aXZlTW9kYWw6IHNlbGYuYWN0aXZlTW9kYWwsXG4gICAgICAgICAgbGl2ZXM6IDMsXG4gICAgICAgICAgcGxheWVyOiB7IHg6IE1hdGgucm91bmQoc2VsZi5yYXRlICogMTAwKSwgeTogc2VsZi5zaGlwbWVudHMgfSxcbiAgICAgICAgfTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHNlbGYuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2UoKSB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKSB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnRHYW1lKCkge1xuICAgICAgICBzZWxmLnN0YXJ0R2FtZSgpO1xuICAgICAgfSxcbiAgICAgIHNldFNwZWMoaXNsYW5kOiAnQScgfCAnQicsIHNwZWM6IFNwZWNpYWxpemF0aW9uKSB7XG4gICAgICAgIHNlbGYuc2V0U3BlYyhpc2xhbmQsIHNwZWMpO1xuICAgICAgfSxcbiAgICAgIHNldFJhdGUocmF0ZTogbnVtYmVyKSB7XG4gICAgICAgIHNlbGYuc2V0UmF0ZShyYXRlKTtcbiAgICAgIH0sXG4gICAgICBkaXNtaXNzTW9kYWwoKSB7XG4gICAgICAgIHNlbGYuY2xvc2VNb2RhbCgpO1xuICAgICAgfSxcbiAgICAgIHNraXBUdXRvcmlhbCgpIHtcbiAgICAgICAgc2VsZi5za2lwVHV0b3JpYWwoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuXG53aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcignRE9NQ29udGVudExvYWRlZCcsICgpID0+IHtcbiAgbmV3IENvbXBhcmF0aXZlQWR2YW50YWdlR2FtZSgpO1xufSk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1YsbUJBQU8sR0FBRztBQUFBLFVBQ1o7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0osQ0FBQztBQUFBLEVBQ0g7QUFFQSxXQUFTLGlCQUFvQixLQUFhLGNBQW9CO0FBQzVELFFBQUk7QUFDRixZQUFNLE1BQU0sV0FBVyxjQUFjLFFBQVEsR0FBRztBQUNoRCxVQUFJLFFBQVEsUUFBUSxRQUFRLE9BQVcsUUFBTztBQUM5QyxhQUFPLEtBQUssTUFBTSxHQUFHO0FBQUEsSUFDdkIsUUFBUTtBQUNOLGFBQU87QUFBQSxJQUNUO0FBQUEsRUFDRjtBQUVBLFdBQVMsa0JBQWtCLEtBQWEsT0FBc0I7QUFDNUQsUUFBSTtBQUNGLFVBQUksVUFBVSxRQUFXO0FBQ3ZCLG1CQUFXLGNBQWMsV0FBVyxHQUFHO0FBQ3ZDO0FBQUEsTUFDRjtBQUNBLFlBQU0sYUFBYSxLQUFLLFVBQVUsS0FBSztBQUN2QyxVQUFJLGVBQWUsUUFBVztBQUM1QixtQkFBVyxjQUFjLFFBQVEsS0FBSyxVQUFVO0FBQUEsTUFDbEQ7QUFBQSxJQUNGLFFBQVE7QUFBQSxJQUVSO0FBQUEsRUFDRjtBQU1BLGlCQUFzQixVQUFhLEtBQWEsY0FBNkI7QUFDM0UsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsY0FBTSxRQUFRLE1BQU07QUFBQSxVQUFnQjtBQUFBLFVBQVMsTUFDM0MsUUFBUSxJQUFPLEtBQUssWUFBWTtBQUFBLFFBQ2xDO0FBQ0EsZUFBTyxVQUFVLFFBQVEsVUFBVSxTQUFZLGVBQWU7QUFBQSxNQUNoRSxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxXQUFPLGlCQUFpQixLQUFLLFlBQVk7QUFBQSxFQUMzQztBQU1BLGlCQUFzQixVQUFhLEtBQWEsT0FBc0I7QUFDcEUsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsZUFBTyxNQUFNLGdCQUFnQixTQUFTLE1BQU0sUUFBUSxJQUFJLEtBQUssS0FBSyxDQUFDO0FBQUEsTUFDckUsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQ0Esc0JBQWtCLEtBQUssS0FBSztBQUM1QixXQUFPO0FBQUEsRUFDVDtBQW9CQSxXQUFTLDZCQUNQLE1BQ0EsU0FDTTtBQUNOLFFBQUksU0FBUyxVQUFhLFNBQVMsS0FBTTtBQUN6QyxRQUFJLFFBQVEsS0FBSztBQUNmLHdCQUFrQixRQUFRLEtBQUssSUFBSTtBQUFBLElBQ3JDLFdBQVcsT0FBTyxTQUFTLFlBQVksQ0FBQyxNQUFNLFFBQVEsSUFBSSxHQUFHO0FBQzNELGlCQUFXLENBQUMsR0FBRyxDQUFDLEtBQUssT0FBTyxRQUFRLElBQStCLEdBQUc7QUFDcEUsWUFBSSxNQUFNLE9BQVcsbUJBQWtCLEdBQUcsQ0FBQztBQUFBLE1BQzdDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxpQkFBZSxzQkFDYixNQUNBLFNBQ2U7QUFDZixRQUFJLFNBQVMsVUFBYSxTQUFTLEtBQU07QUFDekMsUUFBSSxRQUFRLEtBQUs7QUFDZixZQUFNLFVBQVUsUUFBUSxLQUFLLElBQUk7QUFBQSxJQUNuQyxXQUFXLE9BQU8sU0FBUyxZQUFZLENBQUMsTUFBTSxRQUFRLElBQUksR0FBRztBQUMzRCxZQUFNLFFBQVE7QUFBQSxRQUNaLE9BQU8sUUFBUSxJQUErQixFQUMzQyxPQUFPLENBQUMsQ0FBQyxFQUFFLENBQUMsTUFBTSxNQUFNLE1BQVMsRUFDakMsSUFBSSxDQUFDLENBQUMsR0FBRyxDQUFDLE1BQU0sVUFBVSxHQUFHLENBQUMsQ0FBQztBQUFBLE1BQ3BDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFPTyxXQUFTLGlCQUNkLFVBQ0EsVUFBMkIsQ0FBQyxHQUNoQjtBQUNaLFVBQU0sVUFBVSxjQUFjLEdBQUc7QUFDakMsUUFBSSxTQUFTLGNBQWMsQ0FBQyxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDekQsYUFBTyxRQUFRLFdBQVcsT0FBTyxXQUFXO0FBQzFDLGNBQU0sT0FBTyxNQUFNLFNBQVMsTUFBTTtBQUNsQyxZQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxnQkFBTSxzQkFBc0IsTUFBTSxPQUFPO0FBQ3pDLGlCQUFPO0FBQUEsUUFDVDtBQUlBLHFDQUE2QixNQUFNLE9BQU87QUFDMUMsZUFBTztBQUFBLE1BQ1QsR0FBRyxPQUFPO0FBQUEsSUFDWjtBQUVBLFFBQUksV0FBVztBQUNmLFVBQU0sTUFBTSxPQUFPLFdBQW1CO0FBQ3BDLFVBQUksU0FBVTtBQUNkLFVBQUk7QUFDRixjQUFNLE9BQU8sTUFBTSxTQUFTLE1BQU07QUFDbEMsY0FBTSxzQkFBc0IsTUFBTSxPQUFPO0FBQUEsTUFDM0MsU0FBUyxPQUFPO0FBQ2QsZ0JBQVEsTUFBTSx3QkFBd0IsS0FBSztBQUFBLE1BQzdDO0FBQUEsSUFDRjtBQUVBLFVBQU0sUUFBUSxJQUFJLGdCQUFnQjtBQUNsQyxVQUFNLGVBQWUsRUFBQyxRQUFRLE1BQU0sT0FBTTtBQUMxQyxVQUFNLE1BQU8sV0FBcUM7QUFDbEQsVUFBTSxNQUFPLFdBQWlDO0FBQzlDLFNBQUs7QUFBQSxNQUNIO0FBQUEsTUFDQSxNQUFNO0FBQ0osWUFBSSxLQUFLLG9CQUFvQixTQUFVLE1BQUssSUFBSSxrQkFBa0I7QUFBQSxNQUNwRTtBQUFBLE1BQ0E7QUFBQSxJQUNGO0FBQ0EsU0FBSyxpQkFBaUIsWUFBWSxNQUFNLEtBQUssSUFBSSxVQUFVLEdBQUcsWUFBWTtBQUUxRSxVQUFNLGNBQWMsUUFBUSxjQUFjO0FBQzFDLFFBQUksUUFBK0M7QUFDbkQsUUFBSSxPQUFPLFNBQVMsV0FBVyxLQUFLLGNBQWMsR0FBRztBQUNuRCxZQUFNLFlBQVksS0FBSyxJQUFJLEtBQU0sV0FBVztBQUM1QyxjQUFRLFlBQVksTUFBTSxLQUFLLElBQUksVUFBVSxHQUFHLFNBQVM7QUFBQSxJQUMzRDtBQUVBLFdBQU8sTUFBTTtBQUNYLGlCQUFXO0FBQ1gsWUFBTSxNQUFNO0FBQ1osVUFBSSxVQUFVLEtBQU0sZUFBYyxLQUFLO0FBQUEsSUFDekM7QUFBQSxFQUNGOzs7QUN2TUEsV0FBUyxRQUFRLEdBQW1CO0FBQ2xDLFdBQU8sT0FBTyxTQUFTLENBQUMsSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxDQUFDLENBQUMsSUFBSTtBQUFBLEVBQzVEO0FBRUEsaUJBQWUsY0FBYyxLQUFzQztBQUNqRSxVQUFNLE1BQU0sTUFBTSxVQUEwQixLQUFLLElBQUk7QUFDckQsV0FBTyxPQUFPLFFBQVEsWUFBWSxNQUFNO0FBQUEsRUFDMUM7QUFFQSxXQUFTLGVBQWUsS0FBYSxPQUFzQjtBQUN6RCxTQUFLLFVBQVUsS0FBSyxLQUFLO0FBQUEsRUFDM0I7QUFHTyxXQUFTLFlBQVksVUFBd0IsQ0FBQyxHQUFpQjtBQUNwRSxRQUFJLFlBQVksUUFBUSxRQUFRLGFBQWEsR0FBRztBQUNoRCxRQUFJLFlBQVksUUFBUSxRQUFRLGFBQWEsR0FBRztBQUNoRCxRQUFJLFFBQVEsUUFBUSxRQUFRLFNBQVMsS0FBSztBQUMxQyxVQUFNLGlCQUFpQixRQUFRO0FBQy9CLFVBQU0scUJBQXFCLEtBQUssSUFBSSxHQUFHLFFBQVEsc0JBQXNCLEVBQUU7QUFDdkUsVUFBTSxNQUFNLFFBQVEsUUFBUSxNQUFNLFlBQVksSUFBSTtBQUVsRCxRQUFJLE1BQTJCO0FBQy9CLFFBQUksYUFBOEI7QUFDbEMsUUFBSSxVQUEyQjtBQUMvQixRQUFJLFVBQTJCO0FBQy9CLFFBQUksV0FBVztBQUNmLFFBQUksb0JBQW9CO0FBRXhCLFVBQU0sV0FBVyxvQkFBSSxJQUF5QjtBQUM5QyxVQUFNLFVBQVUsb0JBQUksSUFBeUI7QUFDN0MsVUFBTSxlQUFlLG9CQUFJLElBQTJCO0FBQ3BELFVBQU0saUJBQWlCLG9CQUFJLElBQVk7QUFDdkMsVUFBTSxpQkFBaUIsb0JBQUksSUFBeUM7QUFDcEUsVUFBTSxZQUFZLG9CQUFJLElBQW9CO0FBRTFDLFFBQUksYUFJTztBQUNYLFFBQUksYUFBeUQ7QUFDN0QsUUFBSSxnQkFBK0I7QUFDbkMsUUFBSSxnQkFBZ0I7QUFFcEIsUUFBSSxnQkFBZ0I7QUFDbEIsV0FBSyxjQUFjLGNBQWMsRUFBRSxLQUFLLENBQUMsVUFBVTtBQUNqRCxZQUFJLENBQUMsWUFBWSxDQUFDLHFCQUFxQixVQUFVLE1BQU07QUFDckQsa0JBQVE7QUFDUixvQkFBVTtBQUFBLFFBQ1o7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBRUEsYUFBUyxZQUFrQjtBQUN6QixVQUFJLFdBQVksWUFBVyxLQUFLLFFBQVEsUUFBUSxJQUFJO0FBQ3BELFVBQUksUUFBUyxTQUFRLEtBQUssUUFBUTtBQUNsQyxVQUFJLFFBQVMsU0FBUSxLQUFLLFFBQVE7QUFBQSxJQUNwQztBQUVBLGFBQVMsZ0JBQXFDO0FBQzVDLFVBQUksU0FBVSxRQUFPO0FBQ3JCLFVBQUksSUFBSyxRQUFPO0FBQ2hCLFlBQU0sT0FDSixRQUFRLGtCQUNQLE1BQU07QUFDTCxjQUFNLFdBQ0osV0FBVyxnQkFDVixXQUNFO0FBQ0wsWUFBSSxDQUFDLFNBQVUsT0FBTSxJQUFJLE1BQU0sMEJBQTBCO0FBQ3pELGVBQU8sSUFBSSxTQUFTO0FBQUEsTUFDdEI7QUFDRixVQUFJO0FBQ0YsY0FBTSxLQUFLO0FBQ1gscUJBQWEsSUFBSSxXQUFXO0FBQzVCLGtCQUFVLElBQUksV0FBVztBQUN6QixrQkFBVSxJQUFJLFdBQVc7QUFDekIsZ0JBQVEsUUFBUSxVQUFVO0FBQzFCLGdCQUFRLFFBQVEsVUFBVTtBQUMxQixtQkFBVyxRQUFRLElBQUksV0FBVztBQUNsQyxrQkFBVTtBQUNWLGVBQU87QUFBQSxNQUNULFFBQVE7QUFDTixjQUFNO0FBQ04sZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBRUEsbUJBQWUsV0FBVyxLQUFnRDtBQUN4RSxVQUFJO0FBRUYsY0FBTSxNQUFNLE1BQU0sTUFBTSxPQUFPLEdBQUcsQ0FBQztBQUNuQyxZQUFJLENBQUMsSUFBSSxHQUFJLFFBQU87QUFDcEIsZUFBTyxNQUFNLElBQUksWUFBWTtBQUFBLE1BQy9CLFFBQVE7QUFDTixlQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFFQSxtQkFBZSxjQUFjLFVBQStDO0FBQzFFLFVBQUksU0FBVSxRQUFPO0FBQ3JCLFlBQU0sU0FBUyxRQUFRLElBQUksUUFBUTtBQUNuQyxVQUFJLE9BQVEsUUFBTztBQUNuQixZQUFNLFdBQVcsZUFBZSxJQUFJLFFBQVE7QUFDNUMsVUFBSSxTQUFVLFFBQU87QUFFckIsWUFBTSxRQUFRLFlBQVk7QUFDeEIsWUFBSTtBQUNGLGdCQUFNLGNBQWMsYUFBYSxJQUFJLFFBQVE7QUFDN0MsY0FBSSxhQUFhO0FBQ2Ysa0JBQU07QUFDTixnQkFBSSxTQUFVLFFBQU87QUFDckIsa0JBQU0sWUFBWSxRQUFRLElBQUksUUFBUTtBQUN0QyxnQkFBSSxVQUFXLFFBQU87QUFBQSxVQUN4QjtBQUNBLGdCQUFNLFdBQVcsY0FBYztBQUMvQixjQUFJLENBQUMsU0FBVSxRQUFPO0FBQ3RCLGNBQUksUUFBUSxTQUFTLElBQUksUUFBUTtBQUNqQyxjQUFJLENBQUMsT0FBTztBQUNWLGdCQUFJLGVBQWUsSUFBSSxRQUFRLEVBQUcsUUFBTztBQUN6QyxrQkFBTSxVQUFVLE1BQU0sV0FBVyxRQUFRO0FBQ3pDLGdCQUFJLENBQUMsV0FBVyxTQUFVLFFBQU87QUFDakMsb0JBQVE7QUFBQSxVQUNWO0FBRUEsZ0JBQU0sTUFBTSxNQUFNLFNBQVMsZ0JBQWdCLE1BQU0sTUFBTSxDQUFDLENBQUM7QUFDekQsY0FBSSxTQUFVLFFBQU87QUFDckIsbUJBQVMsT0FBTyxRQUFRO0FBQ3hCLGtCQUFRLElBQUksVUFBVSxHQUFHO0FBQ3pCLGlCQUFPO0FBQUEsUUFDVCxRQUFRO0FBQ04sbUJBQVMsT0FBTyxRQUFRO0FBQ3hCLGlCQUFPO0FBQUEsUUFDVCxVQUFFO0FBQ0EseUJBQWUsT0FBTyxRQUFRO0FBQUEsUUFDaEM7QUFBQSxNQUNGLEdBQUc7QUFDSCxxQkFBZSxJQUFJLFVBQVUsSUFBSTtBQUNqQyxhQUFPO0FBQUEsSUFDVDtBQUVBLGFBQVMsUUFBUSxTQUFTLEdBQVM7QUFDakM7QUFDQSxtQkFBYTtBQUNiLHNCQUFnQjtBQUNoQixVQUFJLENBQUMsV0FBWTtBQUNqQixZQUFNLFNBQVM7QUFDZixtQkFBYTtBQUNiLFVBQUk7QUFDRixZQUFJLFNBQVMsS0FBSyxPQUFPLE9BQU8sS0FBSyxLQUFLLHlCQUF5QjtBQUNqRSxnQkFBTSxJQUFJLElBQUk7QUFDZCxpQkFBTyxLQUFLLEtBQUssd0JBQXdCLENBQUM7QUFDMUMsaUJBQU8sS0FBSyxLQUFLLGlCQUFpQixPQUFPLEtBQUssS0FBSyxPQUFPLENBQUM7QUFDM0QsaUJBQU8sS0FBSyxLQUFLLHdCQUF3QixHQUFHLElBQUksU0FBUyxHQUFJO0FBQzdELGlCQUFPLE9BQU8sS0FBSyxJQUFJLFNBQVMsR0FBSTtBQUFBLFFBQ3RDLE9BQU87QUFDTCxpQkFBTyxPQUFPLEtBQUs7QUFBQSxRQUNyQjtBQUFBLE1BQ0YsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBRUEsYUFBUyxZQUFZLEtBQWEsTUFBc0IsS0FBbUI7QUFDekUsc0JBQWdCO0FBQ2hCLFdBQUssY0FBYyxHQUFHLEVBQUUsS0FBSyxDQUFDLFdBQVc7QUFDdkMsWUFBSSxRQUFRLGlCQUFpQixrQkFBa0IsS0FBSztBQUNsRCwwQkFBZ0I7QUFBQSxRQUNsQjtBQUNBLFlBQUksWUFBWSxRQUFRLGlCQUFpQixDQUFDLFVBQVUsQ0FBQyxPQUFPLENBQUMsU0FBUztBQUNwRTtBQUFBLFFBQ0Y7QUFDQSxZQUFJLElBQUksVUFBVSxhQUFhO0FBQzdCLHVCQUFhLEVBQUMsS0FBSyxLQUFJO0FBQ3ZCO0FBQUEsUUFDRjtBQUNBLGNBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxjQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLGNBQU0sWUFBWSxRQUFRLEtBQUssVUFBVSxDQUFDO0FBQzFDLGVBQU8sU0FBUztBQUNoQixlQUFPLE9BQU8sS0FBSyxRQUFRO0FBQzNCLGVBQU8sUUFBUSxJQUFJO0FBQ25CLGFBQUssUUFBUSxPQUFPO0FBQ3BCLGNBQU0sU0FBUyxLQUFLLElBQUksR0FBRyxLQUFLLFVBQVUsQ0FBQztBQUMzQyxZQUFJLFNBQVMsS0FBSyxLQUFLLEtBQUsseUJBQXlCO0FBQ25ELGdCQUFNLElBQUksSUFBSTtBQUNkLGVBQUssS0FBSyxpQkFBaUIsR0FBRyxDQUFDO0FBQy9CLGVBQUssS0FBSyx3QkFBd0IsV0FBVyxJQUFJLFNBQVMsR0FBSTtBQUFBLFFBQ2hFLE9BQU87QUFDTCxlQUFLLEtBQUssUUFBUTtBQUFBLFFBQ3BCO0FBQ0EsZUFBTyxVQUFVLE1BQU07QUFDckIsY0FBSSxZQUFZLFdBQVcsUUFBUTtBQUNqQyx5QkFBYTtBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQ0EsZUFBTyxNQUFNO0FBQ2IscUJBQWEsRUFBQyxLQUFLLFFBQVEsS0FBSTtBQUFBLE1BQ2pDLENBQUM7QUFBQSxJQUNIO0FBRUEsYUFBUyxRQUFRLFVBQWtCLE9BQXVCLENBQUMsR0FBUztBQUNsRSxVQUFJLFNBQVU7QUFDZCxVQUFJLFlBQVksUUFBUSxZQUFZLGtCQUFrQixTQUFVO0FBQ2hFLGNBQVEsS0FBSyxVQUFVLENBQUM7QUFDeEIsWUFBTSxNQUFNLEVBQUU7QUFDZCxZQUFNLFdBQVcsY0FBYztBQUMvQixVQUFJLENBQUMsWUFBWSxTQUFTLFVBQVUsYUFBYTtBQUMvQyxxQkFBYSxFQUFDLEtBQUssVUFBVSxLQUFJO0FBQ2pDO0FBQUEsTUFDRjtBQUNBLGtCQUFZLFVBQVUsTUFBTSxHQUFHO0FBQUEsSUFDakM7QUFFQSxtQkFBZSxTQUF3QjtBQUNyQyxVQUFJLFNBQVU7QUFDZCxZQUFNLFdBQVcsY0FBYztBQUMvQixVQUFJLENBQUMsU0FBVTtBQUNmLFVBQUksU0FBUyxVQUFVLGFBQWE7QUFDbEMsWUFBSTtBQUNGLGdCQUFNLFNBQVMsT0FBTztBQUFBLFFBQ3hCLFFBQVE7QUFDTjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQ0EsVUFBSSxTQUFTLFVBQVUsV0FBVztBQUNoQyxjQUFNLE1BQU07QUFDWixZQUFJLGNBQWMsQ0FBQyxVQUFVO0FBQzNCLGdCQUFNLEVBQUMsS0FBSyxLQUFJLElBQUk7QUFDcEIsdUJBQWE7QUFDYixzQkFBWSxLQUFLLE1BQU0sYUFBYTtBQUFBLFFBQ3RDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFFQSxVQUFNLFFBQVEsSUFBSSxnQkFBZ0I7QUFDbEMsVUFBTSxNQUFPLFdBQWlDO0FBQzlDLFFBQUksS0FBSyxrQkFBa0I7QUFDekIsWUFBTSxZQUFZLE1BQU07QUFDdEIsYUFBSyxPQUFPO0FBQUEsTUFDZDtBQUNBLFVBQUksaUJBQWlCLGVBQWUsV0FBVyxFQUFDLFFBQVEsTUFBTSxPQUFNLENBQUM7QUFDckUsVUFBSSxpQkFBaUIsV0FBVyxXQUFXLEVBQUMsUUFBUSxNQUFNLE9BQU0sQ0FBQztBQUFBLElBQ25FO0FBRUEsV0FBTztBQUFBLE1BQ0wsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0E7QUFBQSxNQUNBLE1BQU0sS0FBSyxRQUFRO0FBQ2pCLFlBQUksU0FBVSxRQUFPLEVBQUMsUUFBUSxDQUFDLEdBQUcsUUFBUSxPQUFPLEtBQUssTUFBTSxFQUFDO0FBQzdELGNBQU0sU0FBbUIsQ0FBQztBQUMxQixjQUFNLFNBQW1CLENBQUM7QUFDMUIsY0FBTSxRQUFRO0FBQUEsVUFDWixPQUFPLFFBQVEsTUFBTSxFQUFFLElBQUksQ0FBQyxDQUFDLEtBQUssR0FBRyxNQUFNO0FBQ3pDLDJCQUFlLElBQUksR0FBRztBQUN0QixrQkFBTSxRQUFRLFlBQVk7QUFDeEIsb0JBQU0sUUFBUSxNQUFNLFdBQVcsR0FBRztBQUNsQyxrQkFBSSxDQUFDLFNBQVMsVUFBVTtBQUN0Qix1QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGNBQ0Y7QUFDQSxrQkFBSSxLQUFLO0FBQ1Asb0JBQUk7QUFDRix3QkFBTSxNQUFNLE1BQU0sSUFBSSxnQkFBZ0IsTUFBTSxNQUFNLENBQUMsQ0FBQztBQUNwRCxzQkFBSSxVQUFVO0FBQ1osMkJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxrQkFDRjtBQUNBLDBCQUFRLElBQUksS0FBSyxHQUFHO0FBQ3BCLHlCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsZ0JBQ0YsUUFBUTtBQUNOLHlCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsZ0JBQ0Y7QUFBQSxjQUNGO0FBQ0EsdUJBQVMsSUFBSSxLQUFLLEtBQUs7QUFDdkIscUJBQU8sS0FBSyxHQUFHO0FBQUEsWUFDakIsR0FBRztBQUNILGtCQUFNLFVBQVUsS0FBSyxRQUFRLE1BQU07QUFDakMsa0JBQUksYUFBYSxJQUFJLEdBQUcsTUFBTSxTQUFTO0FBQ3JDLDZCQUFhLE9BQU8sR0FBRztBQUFBLGNBQ3pCO0FBQUEsWUFDRixDQUFDO0FBQ0QseUJBQWEsSUFBSSxLQUFLLE9BQU87QUFDN0IsbUJBQU87QUFBQSxVQUNULENBQUM7QUFBQSxRQUNIO0FBQ0EsZUFBTyxFQUFDLFFBQVEsT0FBTTtBQUFBLE1BQ3hCO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBLFFBQVEsVUFBVSxPQUFPLENBQUMsR0FBRztBQUMzQixZQUFJLFlBQVksTUFBTztBQUN2QixjQUFNLFdBQVcsY0FBYztBQUMvQixZQUFJLENBQUMsWUFBWSxTQUFTLFVBQVUsZUFBZSxDQUFDLFFBQVM7QUFDN0QsY0FBTSxTQUFTLEtBQUssWUFBWTtBQUNoQyxjQUFNLElBQUksSUFBSTtBQUNkLGNBQU0sT0FBTyxVQUFVLElBQUksUUFBUTtBQUNuQyxZQUFJLFNBQVMsS0FBSyxTQUFTLFVBQWEsSUFBSSxPQUFPLE9BQVE7QUFDM0Qsa0JBQVUsSUFBSSxVQUFVLENBQUM7QUFFekIsYUFBSyxjQUFjLFFBQVEsRUFBRSxLQUFLLENBQUMsV0FBVztBQUM1QyxjQUFJLFlBQVksU0FBUyxDQUFDLFVBQVUsQ0FBQyxPQUFPLENBQUMsUUFBUztBQUN0RCxnQkFBTSxTQUFTLElBQUksbUJBQW1CO0FBQ3RDLGdCQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLGlCQUFPLFNBQVM7QUFDaEIsZ0JBQU0sV0FBVyxLQUFLLFFBQVE7QUFDOUIsZ0JBQU0sU0FBUyxLQUFLLFVBQVU7QUFDOUIsY0FBSSxPQUFPLGNBQWM7QUFDdkIsbUJBQU8sYUFBYSxRQUNsQixTQUFTLElBQ0wsS0FBSyxJQUFJLE1BQU0sWUFBWSxLQUFLLE9BQU8sSUFBSSxJQUFJLEtBQUssTUFBTSxJQUMxRDtBQUFBLFVBQ1I7QUFDQSxlQUFLLEtBQUssUUFBUSxRQUFRLEtBQUssVUFBVSxDQUFDO0FBQzFDLGlCQUFPLFFBQVEsSUFBSTtBQUNuQixlQUFLLFFBQVEsT0FBTztBQUNwQixpQkFBTyxNQUFNO0FBQUEsUUFDZixDQUFDO0FBQUEsTUFDSDtBQUFBLE1BQ0EsU0FBUyxNQUFNO0FBQ2IsNEJBQW9CO0FBQ3BCLGdCQUFRLFFBQVEsSUFBSTtBQUNwQixrQkFBVTtBQUNWLFlBQUksZUFBZ0IsZ0JBQWUsZ0JBQWdCLEtBQUs7QUFBQSxNQUMxRDtBQUFBLE1BQ0EsYUFBYTtBQUNYLDRCQUFvQjtBQUNwQixnQkFBUSxDQUFDO0FBQ1Qsa0JBQVU7QUFDVixZQUFJLGVBQWdCLGdCQUFlLGdCQUFnQixLQUFLO0FBQ3hELGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxTQUFTLE1BQU07QUFBQSxNQUNmLGFBQWEsUUFBUTtBQUNuQixvQkFBWSxRQUFRLE1BQU07QUFDMUIsa0JBQVU7QUFBQSxNQUNaO0FBQUEsTUFDQSxhQUFhLFFBQVE7QUFDbkIsb0JBQVksUUFBUSxNQUFNO0FBQzFCLGtCQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsVUFBVTtBQUNSLG1CQUFXO0FBQ1gsZ0JBQVE7QUFDUixjQUFNLE1BQU07QUFDWixjQUFNLFVBQVU7QUFDaEIsY0FBTTtBQUNOLHFCQUFhO0FBQ2Isa0JBQVU7QUFDVixrQkFBVTtBQUNWLGFBQUssU0FBUyxRQUFRLEVBQUUsTUFBTSxNQUFNO0FBQUEsUUFBQyxDQUFDO0FBQUEsTUFDeEM7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FDeGJPLE1BQU0sY0FBTixNQUFrQjtBQUFBLElBQ2Y7QUFBQSxJQUNBLFNBQVM7QUFBQSxJQUNULGFBQWE7QUFBQSxJQUVyQixjQUFjO0FBQ1osV0FBSyxRQUFRLFlBQVk7QUFBQSxRQUN2QixXQUFXO0FBQUEsUUFDWCxXQUFXO0FBQUEsUUFDWCxnQkFBZ0I7QUFBQSxRQUNoQixvQkFBb0I7QUFBQSxNQUN0QixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRUEsTUFBTSxPQUFzQjtBQUMxQixVQUFJLEtBQUssT0FBUTtBQUNqQixXQUFLLFNBQVM7QUFDZCxZQUFNLEtBQUssTUFBTSxLQUFLO0FBQUEsUUFDcEIsS0FBSztBQUFBLFFBQ0wsT0FBTztBQUFBLFFBQ1AsT0FBTztBQUFBLFFBQ1AsT0FBTztBQUFBLFFBQ1AsTUFBTTtBQUFBLFFBQ04sT0FBTztBQUFBLFFBQ1AsU0FBUztBQUFBLE1BQ1gsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVBLG9CQUEwQjtBQUN4QixXQUFLLE1BQU0sT0FBTztBQUNsQixVQUFJLENBQUMsS0FBSyxZQUFZO0FBQ3BCLGFBQUssYUFBYTtBQUNsQixhQUFLLE1BQU0sUUFBUSxPQUFPLEVBQUUsTUFBTSxNQUFNLFFBQVEsTUFBTSxRQUFRLElBQUksQ0FBQztBQUFBLE1BQ3JFO0FBQUEsSUFDRjtBQUFBLElBRUEsS0FBSyxLQUFhLE1BQWtFO0FBQ2xGLFdBQUssTUFBTSxPQUFPO0FBQ2xCLFdBQUssTUFBTSxRQUFRLEtBQUssSUFBSTtBQUFBLElBQzlCO0FBQUEsSUFFQSxhQUFzQjtBQUNwQixZQUFNLE9BQU8sS0FBSyxNQUFNLFdBQVc7QUFDbkMsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVBLFVBQW1CO0FBQ2pCLGFBQU8sS0FBSyxNQUFNLFFBQVE7QUFBQSxJQUM1QjtBQUFBLElBRUEsVUFBZ0I7QUFDZCxXQUFLLE1BQU0sUUFBUTtBQUFBLElBQ3JCO0FBQUEsRUFDRjs7O0FDOUNPLE1BQU0sV0FBNEI7QUFBQSxJQUN2QztBQUFBLE1BQ0UsUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsZUFBZTtBQUFBLE1BQ2Ysb0JBQW9CO0FBQUEsTUFDcEIsU0FBUztBQUFBLFFBQ1AsSUFBSTtBQUFBLFFBQ0osTUFBTTtBQUFBLFFBQ04sVUFBVTtBQUFBLFFBQ1YsWUFBWTtBQUFBLFFBQ1osV0FBVztBQUFBLFFBQ1gsYUFBYTtBQUFBLFFBQ2IsWUFBWTtBQUFBLFFBQ1osV0FBVztBQUFBLFFBQ1gsYUFBYTtBQUFBLE1BQ2Y7QUFBQSxNQUNBLFNBQVM7QUFBQSxRQUNQLElBQUk7QUFBQSxRQUNKLE1BQU07QUFBQSxRQUNOLFVBQVU7QUFBQSxRQUNWLFlBQVk7QUFBQSxRQUNaLFdBQVc7QUFBQSxRQUNYLGFBQWE7QUFBQSxRQUNiLFlBQVk7QUFBQSxRQUNaLFdBQVc7QUFBQSxRQUNYLGFBQWE7QUFBQSxNQUNmO0FBQUEsTUFDQSxhQUFhO0FBQUEsTUFDYixlQUFlO0FBQUEsTUFDZixjQUFjLENBQUM7QUFBQSxNQUNmLFdBQVc7QUFBQSxJQUNiO0FBQUEsSUFDQTtBQUFBLE1BQ0UsUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsZUFBZTtBQUFBLE1BQ2Ysb0JBQW9CO0FBQUEsTUFDcEIsU0FBUztBQUFBLFFBQ1AsSUFBSTtBQUFBLFFBQ0osTUFBTTtBQUFBLFFBQ04sVUFBVTtBQUFBLFFBQ1YsWUFBWTtBQUFBLFFBQ1osV0FBVztBQUFBLFFBQ1gsYUFBYTtBQUFBLFFBQ2IsWUFBWTtBQUFBLFFBQ1osV0FBVztBQUFBLFFBQ1gsYUFBYTtBQUFBLE1BQ2Y7QUFBQSxNQUNBLFNBQVM7QUFBQSxRQUNQLElBQUk7QUFBQSxRQUNKLE1BQU07QUFBQSxRQUNOLFVBQVU7QUFBQSxRQUNWLFlBQVk7QUFBQSxRQUNaLFdBQVc7QUFBQSxRQUNYLGFBQWE7QUFBQSxRQUNiLFlBQVk7QUFBQSxRQUNaLFdBQVc7QUFBQSxRQUNYLGFBQWE7QUFBQSxNQUNmO0FBQUEsTUFDQSxhQUFhO0FBQUEsTUFDYixlQUFlO0FBQUEsTUFDZixjQUFjO0FBQUEsUUFDWjtBQUFBLFVBQ0UsYUFBYTtBQUFBLFVBQ2IsdUJBQXVCO0FBQUEsVUFDdkIsT0FBTztBQUFBLFVBQ1AsVUFBVTtBQUFBLFVBQ1YsYUFDRTtBQUFBLFFBQ0o7QUFBQSxNQUNGO0FBQUEsTUFDQSxXQUFXO0FBQUEsSUFDYjtBQUFBLElBQ0E7QUFBQSxNQUNFLFFBQVE7QUFBQSxNQUNSLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNmLG9CQUFvQjtBQUFBLE1BQ3BCLFNBQVM7QUFBQSxRQUNQLElBQUk7QUFBQSxRQUNKLE1BQU07QUFBQSxRQUNOLFVBQVU7QUFBQSxRQUNWLFlBQVk7QUFBQSxRQUNaLFdBQVc7QUFBQSxRQUNYLGFBQWE7QUFBQSxRQUNiLFlBQVk7QUFBQSxRQUNaLFdBQVc7QUFBQSxRQUNYLGFBQWE7QUFBQSxNQUNmO0FBQUEsTUFDQSxTQUFTO0FBQUEsUUFDUCxJQUFJO0FBQUEsUUFDSixNQUFNO0FBQUEsUUFDTixVQUFVO0FBQUEsUUFDVixZQUFZO0FBQUEsUUFDWixXQUFXO0FBQUEsUUFDWCxhQUFhO0FBQUEsUUFDYixZQUFZO0FBQUEsUUFDWixXQUFXO0FBQUEsUUFDWCxhQUFhO0FBQUEsTUFDZjtBQUFBLE1BQ0EsYUFBYTtBQUFBLE1BQ2IsZUFBZTtBQUFBLE1BQ2YsY0FBYztBQUFBLFFBQ1o7QUFBQSxVQUNFLGFBQWE7QUFBQSxVQUNiLHVCQUF1QjtBQUFBLFVBQ3ZCLE9BQU87QUFBQSxVQUNQLFVBQVU7QUFBQSxVQUNWLGFBQ0U7QUFBQSxRQUNKO0FBQUEsTUFDRjtBQUFBLE1BQ0EsV0FBVztBQUFBLElBQ2I7QUFBQSxJQUNBO0FBQUEsTUFDRSxRQUFRO0FBQUEsTUFDUixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixlQUFlO0FBQUEsTUFDZixvQkFBb0I7QUFBQSxNQUNwQixTQUFTO0FBQUEsUUFDUCxJQUFJO0FBQUEsUUFDSixNQUFNO0FBQUEsUUFDTixVQUFVO0FBQUEsUUFDVixZQUFZO0FBQUEsUUFDWixXQUFXO0FBQUEsUUFDWCxhQUFhO0FBQUEsUUFDYixZQUFZO0FBQUEsUUFDWixXQUFXO0FBQUEsUUFDWCxhQUFhO0FBQUEsTUFDZjtBQUFBLE1BQ0EsU0FBUztBQUFBLFFBQ1AsSUFBSTtBQUFBLFFBQ0osTUFBTTtBQUFBLFFBQ04sVUFBVTtBQUFBLFFBQ1YsWUFBWTtBQUFBLFFBQ1osV0FBVztBQUFBLFFBQ1gsYUFBYTtBQUFBLFFBQ2IsWUFBWTtBQUFBLFFBQ1osV0FBVztBQUFBLFFBQ1gsYUFBYTtBQUFBLE1BQ2Y7QUFBQSxNQUNBLGFBQWE7QUFBQSxNQUNiLGVBQWU7QUFBQSxNQUNmLGNBQWM7QUFBQSxRQUNaO0FBQUEsVUFDRSxhQUFhO0FBQUEsVUFDYix1QkFBdUI7QUFBQSxVQUN2QixPQUFPO0FBQUEsVUFDUCxVQUFVO0FBQUEsVUFDVixhQUNFO0FBQUEsUUFDSjtBQUFBLFFBQ0E7QUFBQSxVQUNFLGFBQWE7QUFBQSxVQUNiLHVCQUF1QjtBQUFBLFVBQ3ZCLE9BQU87QUFBQSxVQUNQLFVBQVU7QUFBQSxVQUNWLGFBQ0U7QUFBQSxRQUNKO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxRQUFRO0FBQUEsTUFDUixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixlQUFlO0FBQUEsTUFDZixvQkFBb0I7QUFBQSxNQUNwQixTQUFTO0FBQUEsUUFDUCxJQUFJO0FBQUEsUUFDSixNQUFNO0FBQUEsUUFDTixVQUFVO0FBQUEsUUFDVixZQUFZO0FBQUEsUUFDWixXQUFXO0FBQUEsUUFDWCxhQUFhO0FBQUEsUUFDYixZQUFZO0FBQUEsUUFDWixXQUFXO0FBQUEsUUFDWCxhQUFhO0FBQUEsTUFDZjtBQUFBLE1BQ0EsU0FBUztBQUFBLFFBQ1AsSUFBSTtBQUFBLFFBQ0osTUFBTTtBQUFBLFFBQ04sVUFBVTtBQUFBLFFBQ1YsWUFBWTtBQUFBLFFBQ1osV0FBVztBQUFBLFFBQ1gsYUFBYTtBQUFBLFFBQ2IsWUFBWTtBQUFBLFFBQ1osV0FBVztBQUFBLFFBQ1gsYUFBYTtBQUFBLE1BQ2Y7QUFBQSxNQUNBLGFBQWE7QUFBQSxNQUNiLGVBQWU7QUFBQSxNQUNmLGNBQWM7QUFBQSxRQUNaO0FBQUEsVUFDRSxhQUFhO0FBQUEsVUFDYix1QkFBdUI7QUFBQSxVQUN2QixPQUFPO0FBQUEsVUFDUCxVQUFVO0FBQUEsVUFDVixhQUNFO0FBQUEsUUFDSjtBQUFBLFFBQ0E7QUFBQSxVQUNFLGFBQWE7QUFBQSxVQUNiLHVCQUF1QjtBQUFBLFVBQ3ZCLE9BQU87QUFBQSxVQUNQLFVBQVU7QUFBQSxVQUNWLGFBQ0U7QUFBQSxRQUNKO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRU8sTUFBTSxpQkFBaUM7QUFBQSxJQUM1QztBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sT0FBTztBQUFBLE1BQ1AsV0FDRTtBQUFBLE1BQ0YsZUFDRTtBQUFBLE1BQ0YsZUFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixPQUFPO0FBQUEsTUFDUCxXQUNFO0FBQUEsTUFDRixlQUNFO0FBQUEsTUFDRixlQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLE9BQU87QUFBQSxNQUNQLFdBQ0U7QUFBQSxNQUNGLGVBQ0U7QUFBQSxNQUNGLGVBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sT0FBTztBQUFBLE1BQ1AsV0FDRTtBQUFBLE1BQ0YsZUFDRTtBQUFBLE1BQ0YsZUFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixPQUFPO0FBQUEsTUFDUCxXQUNFO0FBQUEsTUFDRixlQUNFO0FBQUEsTUFDRixlQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLE9BQU87QUFBQSxNQUNQLFdBQ0U7QUFBQSxNQUNGLGVBQ0U7QUFBQSxNQUNGLGVBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sT0FBTztBQUFBLE1BQ1AsV0FDRTtBQUFBLE1BQ0YsZUFDRTtBQUFBLE1BQ0YsZUFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixPQUFPO0FBQUEsTUFDUCxXQUNFO0FBQUEsTUFDRixlQUNFO0FBQUEsTUFDRixlQUNFO0FBQUEsSUFDSjtBQUFBLEVBQ0Y7QUFFTyxNQUFNLGlCQUErQztBQUFBLElBQzFELFdBQVc7QUFBQSxNQUNULElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLEtBQUs7QUFBQSxJQUNQO0FBQUEsSUFDQSxjQUFjO0FBQUEsTUFDWixJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixLQUFLO0FBQUEsSUFDUDtBQUFBLElBQ0Esb0JBQW9CO0FBQUEsTUFDbEIsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sS0FBSztBQUFBLElBQ1A7QUFBQSxFQUNGO0FBRU8sV0FBUyxvQkFBb0IsUUFHbEM7QUFDQSxXQUFPO0FBQUEsTUFDTCxrQkFBa0IsT0FBTyxZQUFZLE9BQU87QUFBQSxNQUM1QyxtQkFBbUIsT0FBTyxhQUFhLE9BQU87QUFBQSxJQUNoRDtBQUFBLEVBQ0Y7QUFFTyxXQUFTLG1CQUNkLFFBQ0EsTUFDcUM7QUFDckMsUUFBSSxTQUFTLFFBQVE7QUFDbkIsYUFBTyxFQUFFLFNBQVMsT0FBTyxhQUFhLFFBQVEsT0FBTyxXQUFXO0FBQUEsSUFDbEU7QUFDQSxRQUFJLFNBQVMsV0FBVztBQUN0QixZQUFNQSxXQUFVLFFBQVEsT0FBTyxhQUFhLE9BQU8sV0FBVyxRQUFRLENBQUMsQ0FBQztBQUN4RSxZQUFNQyxVQUFTLFFBQVEsT0FBTyxhQUFhLElBQUksT0FBTyxZQUFZLFFBQVEsQ0FBQyxDQUFDO0FBQzVFLGFBQU8sRUFBRSxTQUFBRCxVQUFTLFFBQUFDLFFBQU87QUFBQSxJQUMzQjtBQUVBLFVBQU0sU0FBUyxRQUFRLE9BQU8sWUFBWSxPQUFPLFdBQVcsUUFBUSxDQUFDLENBQUM7QUFDdEUsVUFBTSxVQUFVLFFBQVEsT0FBTyxjQUFjLElBQUksT0FBTyxZQUFZLFFBQVEsQ0FBQyxDQUFDO0FBQzlFLFdBQU8sRUFBRSxTQUFTLE9BQU87QUFBQSxFQUMzQjtBQUVPLFdBQVMsY0FDZCxTQUNBLE9BQ0EsT0FDQSxNQUNBLFFBQ2lCO0FBQ2pCLFVBQU0sRUFBRSxTQUFTLFNBQVMsbUJBQW1CLElBQUk7QUFDakQsVUFBTSxNQUFNLG9CQUFvQixPQUFPO0FBQ3ZDLFVBQU0sTUFBTSxvQkFBb0IsT0FBTztBQUV2QyxVQUFNLFFBQVEsbUJBQW1CLFNBQVMsS0FBSztBQUMvQyxVQUFNLFFBQVEsbUJBQW1CLFNBQVMsS0FBSztBQUUvQyxVQUFNLGlCQUFpQjtBQUN2QixVQUFNLGlCQUFpQixPQUFPO0FBSzlCLFVBQU0sU0FBUztBQUNmLFVBQU0sU0FBUyxRQUFRLElBQUksbUJBQW1CLFFBQVEsUUFBUSxDQUFDLENBQUM7QUFDaEUsVUFBTSxTQUFTLFFBQVEsSUFBSSxtQkFBbUIsU0FBUyxRQUFRLFFBQVEsQ0FBQyxDQUFDO0FBQ3pFLFVBQU0sbUJBQW1CLFVBQVU7QUFFbkMsUUFBSSxTQUFzQjtBQUMxQixRQUFJLFVBQVU7QUFDZCxRQUFJLGNBQWM7QUFDbEIsUUFBSSxhQUFhO0FBRWpCLFFBQUksU0FBUyxNQUFNO0FBQ25CLFFBQUksU0FBUyxNQUFNO0FBQ25CLFFBQUksU0FBUyxNQUFNO0FBQ25CLFFBQUksU0FBUyxNQUFNO0FBRW5CLFFBQUksVUFBVSxVQUFVLFVBQVUsUUFBUTtBQUN4QyxlQUFTO0FBQ1Qsb0JBQWM7QUFDZCxtQkFBYTtBQUFBLElBQ2YsV0FBVyxVQUFVLE9BQU87QUFDMUIsZUFBUztBQUNULG9CQUFjO0FBQ2QsbUJBQWE7QUFBQSxJQUNmLFdBQVcsVUFBVSxZQUFZLFVBQVUsV0FBVztBQUNwRCxlQUFTO0FBQ1Qsb0JBQWM7QUFDZCxtQkFBYSx3Q0FBd0MsSUFBSSxpQkFBaUIsUUFBUSxDQUFDLENBQUMsYUFBUSxJQUFJLGlCQUFpQixRQUFRLENBQUMsQ0FBQztBQUFBLElBQzdILE9BQU87QUFFTCxZQUFNLElBQUk7QUFDVixZQUFNLG9CQUFvQixJQUFJO0FBQzlCLFlBQU0sZ0JBQWdCLElBQUk7QUFFMUIsZUFBUyxNQUFNLFVBQVU7QUFDekIsZUFBUyxNQUFNLFNBQVM7QUFDeEIsZUFBUyxNQUFNLFVBQVU7QUFDekIsZUFBUyxLQUFLLElBQUksR0FBRyxNQUFNLFNBQVMsYUFBYTtBQUVqRCxZQUFNLFFBQVEsaUJBQWlCLElBQUksbUJBQW1CO0FBQ3RELFlBQU0sUUFBUSxpQkFBaUIsSUFBSSxtQkFBbUI7QUFDdEQsWUFBTSx5QkFBeUIsT0FBTyxJQUFJLG1CQUFtQjtBQUU3RCxVQUFJLFNBQVMsT0FBTztBQUNsQixpQkFBUztBQUNULGtCQUFVO0FBQ1Ysc0JBQWM7QUFDZCxxQkFBYSwyQ0FBMkMsS0FBSyxRQUFRLENBQUMsQ0FBQyxvQkFBUSxTQUFTLElBQUksTUFBTSxPQUFPLFFBQVEsQ0FBQyxDQUFDLFlBQVksRUFBRTtBQUFBLE1BQ25JLFdBQVcsQ0FBQyxTQUFTLDBCQUEwQixTQUFTLEdBQUc7QUFDekQsaUJBQVM7QUFDVCxrQkFBVTtBQUNWLHNCQUFjO0FBQ2QscUJBQWEsU0FBUyxPQUFPLFFBQVEsQ0FBQyxDQUFDLGdDQUEyQixlQUFlLFFBQVEsQ0FBQyxDQUFDLGNBQVMsSUFBSSxpQkFBaUIsUUFBUSxDQUFDLENBQUMseUNBQW9DLElBQUksbUJBQW1CLFFBQVEsUUFBUSxDQUFDLENBQUM7QUFBQSxNQUNsTixXQUFXLENBQUMsT0FBTztBQUNqQixpQkFBUztBQUNULGtCQUFVO0FBQ1Ysc0JBQWM7QUFDZCxxQkFBYSxvQ0FBb0MsS0FBSyxRQUFRLENBQUMsQ0FBQyw2QkFBd0IsSUFBSSxpQkFBaUIsUUFBUSxDQUFDLENBQUM7QUFBQSxNQUN6SCxPQUFPO0FBQ0wsaUJBQVM7QUFDVCxrQkFBVTtBQUNWLHNCQUFjO0FBQ2QscUJBQWEscUJBQXFCLGVBQWUsUUFBUSxDQUFDLENBQUMsd0NBQW1DLElBQUksaUJBQWlCLFFBQVEsQ0FBQyxDQUFDO0FBQUEsTUFDL0g7QUFBQSxJQUNGO0FBRUEsVUFBTSxjQUFjLENBQ2xCLFFBQ0EsSUFDQSxNQUNBLElBQ0EsT0FDc0I7QUFFdEIsWUFBTSxTQUFTLFVBQVUsS0FBSyxLQUFLO0FBQ25DLFlBQU0sU0FBUyxVQUFVLEtBQUssS0FBSztBQUNuQyxZQUFNLFdBQVcsU0FBUyxHQUFHLG1CQUFtQjtBQUNoRCxZQUFNLGtCQUFrQixTQUFVLFdBQVcsT0FBTyxhQUFhLE9BQU8sWUFBYSxLQUFLLFFBQVEsQ0FBQyxDQUFDO0FBQ3BHLGFBQU87QUFBQSxRQUNMLGlCQUFpQixPQUFPLEtBQUssUUFBUSxRQUFRLENBQUMsQ0FBQztBQUFBLFFBQy9DLGdCQUFnQixPQUFPLEtBQUssT0FBTyxRQUFRLENBQUMsQ0FBQztBQUFBLFFBQzdDLGlCQUFpQixPQUFPLE9BQU8sUUFBUSxDQUFDLENBQUM7QUFBQSxRQUN6QyxnQkFBZ0IsT0FBTyxPQUFPLFFBQVEsQ0FBQyxDQUFDO0FBQUEsUUFDeEMsYUFBYSxPQUFPO0FBQUEsUUFDcEIsWUFBWSxPQUFPO0FBQUEsUUFDbkIsYUFBYSxRQUFRLFNBQVMsT0FBTyxhQUFhLFFBQVEsQ0FBQyxDQUFDO0FBQUEsUUFDNUQsWUFBWSxRQUFRLFNBQVMsT0FBTyxZQUFZLFFBQVEsQ0FBQyxDQUFDO0FBQUEsUUFDMUQ7QUFBQSxRQUNBLFdBQVcsV0FBVyxrQkFBa0I7QUFBQSxRQUN4QyxrQkFBa0IsT0FBTyxHQUFHLGlCQUFpQixRQUFRLENBQUMsQ0FBQztBQUFBLFFBQ3ZELG1CQUFtQixPQUFPLEdBQUcsa0JBQWtCLFFBQVEsQ0FBQyxDQUFDO0FBQUEsTUFDM0Q7QUFBQSxJQUNGO0FBRUEsVUFBTSxPQUFPLFlBQVksU0FBUyxLQUFLLE9BQU8sUUFBUSxNQUFNO0FBQzVELFVBQU0sT0FBTyxZQUFZLFNBQVMsS0FBSyxPQUFPLFFBQVEsTUFBTTtBQUU1RCxVQUFNLGtCQUFrQixVQUNwQjtBQUFBLE9BRUksS0FBSyxJQUFJLEdBQUcsS0FBSyxXQUFXLElBQzVCLEtBQUssSUFBSSxHQUFHLEtBQUssVUFBVSxJQUMzQixLQUFLLElBQUksR0FBRyxLQUFLLFdBQVcsSUFDNUIsS0FBSyxJQUFJLEdBQUcsS0FBSyxVQUFVLEdBQzNCLFFBQVEsQ0FBQztBQUFBLElBQ2IsSUFDQTtBQUVKLFdBQU87QUFBQSxNQUNMO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBLGdCQUFnQixPQUFPLGVBQWUsUUFBUSxDQUFDLENBQUM7QUFBQSxNQUNoRCxnQkFBZ0IsT0FBTyxlQUFlLFFBQVEsQ0FBQyxDQUFDO0FBQUEsTUFDaEQ7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0EsU0FBUztBQUFBLE1BQ1QsU0FBUztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FDM2RPLE1BQU0sZUFBTixNQUFtQjtBQUFBLElBQ2hCO0FBQUEsSUFDQTtBQUFBLElBQ0EsUUFBUTtBQUFBLElBQ1IsU0FBUztBQUFBLElBQ1QsTUFBTTtBQUFBLElBRU4sZUFBd0M7QUFBQSxJQUN4QyxhQUFzQztBQUFBLElBQ3RDLGlCQUEwQztBQUFBLElBQzFDLGdCQUF5QztBQUFBLElBRXpDLE9BQU87QUFBQSxJQUNQLFlBQVk7QUFBQSxJQUNaLGlCQUFpQjtBQUFBLElBQ2pCLFFBQXFCLENBQUM7QUFBQSxJQUN0QixTQUEwQixDQUFDO0FBQUEsSUFDM0IsU0FBc0IsQ0FBQztBQUFBLElBQ3ZCLFFBQW1CLENBQUM7QUFBQSxJQUNwQixhQUFhO0FBQUEsSUFDYixhQUFhO0FBQUE7QUFBQSxJQUdiLFdBQVc7QUFBQSxJQUNYLGNBQWM7QUFBQSxJQUVmLHNCQUFxRTtBQUFBLElBRTVFLFlBQVksUUFBMkI7QUFDckMsV0FBSyxTQUFTO0FBQ2QsWUFBTSxNQUFNLE9BQU8sV0FBVyxJQUFJO0FBQ2xDLFVBQUksQ0FBQyxJQUFLLE9BQU0sSUFBSSxNQUFNLGdEQUFnRDtBQUMxRSxXQUFLLE1BQU07QUFHWCxlQUFTLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSztBQUMxQixhQUFLLE9BQU8sS0FBSztBQUFBLFVBQ2YsSUFBSSxJQUFJLE9BQU8sUUFBUTtBQUFBLFVBQ3ZCLEdBQUcsT0FBUSxJQUFJLElBQUs7QUFBQSxVQUNwQixPQUFPLE9BQVEsSUFBSSxJQUFLO0FBQUEsVUFDeEIsT0FBTyxPQUFTLElBQUksSUFBSztBQUFBLFFBQzNCLENBQUM7QUFBQSxNQUNIO0FBQ0EsZUFBUyxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDMUIsYUFBSyxNQUFNLEtBQUs7QUFBQSxVQUNkLEdBQUcsTUFBTSxJQUFJO0FBQUEsVUFDYixHQUFHLE9BQVEsSUFBSSxJQUFLO0FBQUEsVUFDcEIsS0FBSyxJQUFJLE1BQU0sSUFBSSxJQUFJLE9BQU8sUUFBUSxJQUFJO0FBQUEsVUFDMUMsT0FBTyxJQUFJO0FBQUEsVUFDWCxPQUFPLE9BQVEsSUFBSSxJQUFLO0FBQUEsUUFDMUIsQ0FBQztBQUFBLE1BQ0g7QUFFQSxXQUFLLFlBQVk7QUFDakIsV0FBSyxpQkFBaUI7QUFBQSxJQUN4QjtBQUFBLElBRVEsY0FBb0I7QUFDMUIsWUFBTSxPQUFPLENBQUMsS0FBYSxXQUE0QztBQUNyRSxjQUFNLE1BQU0sSUFBSSxNQUFNO0FBQ3RCLFlBQUksU0FBUyxNQUFNLE9BQU8sR0FBRztBQUM3QixZQUFJLE1BQU07QUFBQSxNQUNaO0FBQ0EsV0FBSyx1Q0FBdUMsQ0FBQyxRQUFTLEtBQUssZUFBZSxHQUFJO0FBQzlFLFdBQUsscUNBQXFDLENBQUMsUUFBUyxLQUFLLGFBQWEsR0FBSTtBQUMxRSxXQUFLLG1DQUFtQyxDQUFDLFFBQVMsS0FBSyxpQkFBaUIsR0FBSTtBQUM1RSxXQUFLLGtDQUFrQyxDQUFDLFFBQVMsS0FBSyxnQkFBZ0IsR0FBSTtBQUFBLElBQzVFO0FBQUEsSUFFTyxVQUFVLE9BQWUsVUFBd0I7QUFDdEQsV0FBSyxXQUFXO0FBQ2hCLFdBQUssY0FBYztBQUFBLElBQ3JCO0FBQUEsSUFFTyxTQUFlO0FBQ3BCLFlBQU0sT0FBTyxLQUFLLE9BQU8sc0JBQXNCO0FBQy9DLFdBQUssUUFBUSxLQUFLLElBQUksS0FBSyxLQUFLLFNBQVMsT0FBTyxVQUFVO0FBQzFELFdBQUssU0FBUyxLQUFLLElBQUksS0FBSyxLQUFLLFVBQVUsT0FBTyxXQUFXO0FBQzdELFdBQUssTUFBTSxLQUFLLElBQUksT0FBTyxvQkFBb0IsR0FBRyxDQUFDO0FBQ25ELFdBQUssT0FBTyxRQUFRLEtBQUssTUFBTSxLQUFLLFFBQVEsS0FBSyxHQUFHO0FBQ3BELFdBQUssT0FBTyxTQUFTLEtBQUssTUFBTSxLQUFLLFNBQVMsS0FBSyxHQUFHO0FBQUEsSUFDeEQ7QUFBQSxJQUVPLG1CQUF5QjtBQUM5QixXQUFLLFFBQVE7QUFBQSxRQUNYO0FBQUEsVUFDRSxJQUFJLEtBQUs7QUFBQSxVQUNULFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxVQUNWLE9BQU87QUFBQSxVQUNQLFlBQVk7QUFBQSxVQUNaLFNBQVM7QUFBQSxVQUNULFVBQVU7QUFBQSxVQUNWLFdBQVc7QUFBQSxVQUNYLFlBQVk7QUFBQSxRQUNkO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSSxLQUFLO0FBQUEsVUFDVCxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsVUFDVixPQUFPO0FBQUEsVUFDUCxZQUFZO0FBQUEsVUFDWixTQUFTO0FBQUEsVUFDVCxVQUFVO0FBQUEsVUFDVixXQUFXO0FBQUEsVUFDWCxZQUFZO0FBQUEsUUFDZDtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFTyxtQkFBbUIsUUFBUSxlQUFxQjtBQUNyRCxXQUFLLFlBQVk7QUFDakIsV0FBSyxpQkFBaUI7QUFFdEIsVUFBSSxLQUFLLE1BQU0sV0FBVyxHQUFHO0FBQzNCLGFBQUssaUJBQWlCO0FBQUEsTUFDeEI7QUFDQSxpQkFBVyxLQUFLLEtBQUssT0FBTztBQUMxQixVQUFFLFVBQVU7QUFDWixVQUFFLFdBQVc7QUFDYixVQUFFLFlBQVk7QUFDZCxVQUFFLGFBQWEsRUFBRSxjQUFjLFNBQVMsUUFBUTtBQUFBLE1BQ2xEO0FBQUEsSUFDRjtBQUFBLElBRU8sb0JBQTBCO0FBQy9CLGlCQUFXLEtBQUssS0FBSyxPQUFPO0FBQzFCLFVBQUUsVUFBVTtBQUNaLFVBQUUsV0FBVztBQUFBLE1BQ2Y7QUFBQSxJQUNGO0FBQUEsSUFFTyxTQUFTLE9BQWUsT0FBZSxNQUFjLE9BQXFCO0FBQy9FLFdBQUssT0FBTyxLQUFLO0FBQUEsUUFDZixHQUFHO0FBQUEsUUFDSCxHQUFHO0FBQUEsUUFDSDtBQUFBLFFBQ0E7QUFBQSxRQUNBLEtBQUs7QUFBQSxRQUNMLFFBQVE7QUFBQSxNQUNWLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFTyxPQUNMLElBQ0EsYUFDQSxZQUNNO0FBQ04sV0FBSyxRQUFRO0FBQ2IsVUFBSSxLQUFLLFlBQVksR0FBRztBQUN0QixhQUFLLFlBQVksS0FBSyxJQUFJLEdBQUcsS0FBSyxZQUFZLEVBQUU7QUFBQSxNQUNsRDtBQUdBLGlCQUFXLEtBQUssS0FBSyxRQUFRO0FBQzNCLFVBQUUsS0FBSyxFQUFFLElBQUksRUFBRSxRQUFRLE1BQU07QUFBQSxNQUMvQjtBQUNBLGlCQUFXLEtBQUssS0FBSyxPQUFPO0FBQzFCLFVBQUUsS0FBSyxFQUFFLEtBQUs7QUFDZCxVQUFFLFNBQVMsS0FBSztBQUNoQixZQUFJLEVBQUUsSUFBSSxJQUFLLEdBQUUsSUFBSTtBQUNyQixZQUFJLEVBQUUsSUFBSSxLQUFNLEdBQUUsSUFBSTtBQUFBLE1BQ3hCO0FBR0EsZUFBUyxJQUFJLEtBQUssT0FBTyxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDaEQsYUFBSyxPQUFPLENBQUMsRUFBRSxPQUFPO0FBQ3RCLFlBQUksS0FBSyxPQUFPLENBQUMsRUFBRSxPQUFPLEtBQUssT0FBTyxDQUFDLEVBQUUsUUFBUTtBQUMvQyxlQUFLLE9BQU8sT0FBTyxHQUFHLENBQUM7QUFBQSxRQUN6QjtBQUFBLE1BQ0Y7QUFFQSxZQUFNLGNBQWMsZUFBZSxRQUFRLFlBQVksT0FBTztBQUM5RCxZQUFNLG9CQUNKLENBQUMsZUFDRCxlQUFlLFNBQ2QsV0FBVyxXQUFXLG9CQUNwQixXQUFXLFNBQVMsS0FBSyxDQUFDLFdBQVcsV0FBVyxXQUFXLFdBQVc7QUFFM0UsVUFBSSxhQUFhO0FBQ2YsYUFBSyxjQUFjO0FBQ25CLFlBQUksS0FBSyxNQUFNLFNBQVMsS0FBSyxLQUFLLGFBQWEsS0FBSztBQUNsRCxlQUFLLGFBQWE7QUFDbEIsZ0JBQU0sVUFBVSxLQUFLLE1BQU0sS0FBSyxDQUFDLE1BQU0sRUFBRSxjQUFjLE1BQU07QUFDN0QsZ0JBQU0sTUFBdUIsVUFBVSxTQUFTO0FBQ2hELGVBQUssTUFBTSxLQUFLO0FBQUEsWUFDZCxJQUFJLEtBQUs7QUFBQSxZQUNULFdBQVc7QUFBQSxZQUNYLFVBQVU7QUFBQSxZQUNWLE9BQU87QUFBQSxZQUNQLFlBQVksUUFBUSxTQUFTLE1BQU07QUFBQSxZQUNuQyxTQUFTO0FBQUEsWUFDVCxVQUFVO0FBQUEsWUFDVixXQUFXO0FBQUEsWUFDWCxZQUFZLFFBQVEsU0FBUyxRQUFRO0FBQUEsVUFDdkMsQ0FBQztBQUFBLFFBQ0g7QUFFQSxtQkFBVyxLQUFLLEtBQUssT0FBTztBQUMxQixZQUFFLFVBQVU7QUFDWixZQUFFLFdBQVc7QUFDYixZQUFFLFlBQVksRUFBRSxRQUFRO0FBQ3hCLGNBQUksRUFBRSxZQUFZLEdBQUs7QUFDckIsY0FBRSxXQUFXO0FBQ2IsZ0JBQUksQ0FBQyxlQUFlLFlBQVk7QUFDOUIsa0JBQUksRUFBRSxjQUFjLFFBQVE7QUFDMUIscUJBQUs7QUFBQSxrQkFDSDtBQUFBLGtCQUNBO0FBQUEsa0JBQ0EsSUFBSSxXQUFXLFFBQVEsY0FBYyxJQUFJLFdBQVcsUUFBUSxjQUFjLENBQUM7QUFBQSxrQkFDM0U7QUFBQSxnQkFDRjtBQUFBLGNBQ0YsT0FBTztBQUNMLHFCQUFLO0FBQUEsa0JBQ0g7QUFBQSxrQkFDQTtBQUFBLGtCQUNBLElBQUksV0FBVyxRQUFRLGFBQWEsSUFBSSxXQUFXLFFBQVEsYUFBYSxDQUFDO0FBQUEsa0JBQ3pFO0FBQUEsZ0JBQ0Y7QUFBQSxjQUNGO0FBQ0EsbUJBQUssc0JBQXNCLEVBQUUsU0FBUztBQUFBLFlBQ3hDO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFBQSxNQUNGLE9BQU87QUFFTCxtQkFBVyxLQUFLLEtBQUssT0FBTztBQUMxQixZQUFFLFVBQVU7QUFDWixjQUFJLG1CQUFtQjtBQUNyQixnQkFBSSxFQUFFLFdBQVcsRUFBRyxHQUFFLFdBQVc7QUFDakMsY0FBRSxZQUFZO0FBQUEsVUFDaEIsT0FBTztBQUVMLGdCQUFJLEVBQUUsWUFBWSxHQUFHO0FBQ25CLGdCQUFFLFlBQVk7QUFBQSxZQUNoQjtBQUFBLFVBQ0Y7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVPLE9BQ0wsU0FDQSxZQUNBLGFBQ007QUFDTixZQUFNLE1BQU0sS0FBSztBQUNqQixZQUFNLElBQUksS0FBSztBQUNmLFlBQU0sSUFBSSxLQUFLO0FBRWYsVUFBSSxLQUFLO0FBQ1QsVUFBSSxNQUFNLEtBQUssS0FBSyxLQUFLLEdBQUc7QUFHNUIsVUFBSSxLQUFLLFlBQVksR0FBRztBQUN0QixjQUFNLE1BQU0sS0FBSyxrQkFBa0IsS0FBSyxZQUFZO0FBQ3BELGNBQU0sTUFBTSxLQUFLLE9BQU8sSUFBSSxPQUFPLElBQUk7QUFDdkMsY0FBTSxNQUFNLEtBQUssT0FBTyxJQUFJLE9BQU8sSUFBSTtBQUN2QyxZQUFJLFVBQVUsSUFBSSxFQUFFO0FBQUEsTUFDdEI7QUFHQSxZQUFNLE9BQU8sS0FBSyxJQUFJLEtBQUssV0FBVyxJQUFJLElBQUksSUFBSTtBQUNsRCxZQUFNLFVBQVUsSUFBSSxxQkFBcUIsR0FBRyxHQUFHLEdBQUcsSUFBSTtBQUN0RCxjQUFRLGFBQWEsR0FBRyxTQUFTO0FBQ2pDLGNBQVEsYUFBYSxNQUFNLFNBQVM7QUFDcEMsY0FBUSxhQUFhLEdBQUcsU0FBUztBQUNqQyxVQUFJLFlBQVk7QUFDaEIsVUFBSSxTQUFTLEdBQUcsR0FBRyxHQUFHLElBQUk7QUFFMUIsWUFBTSxVQUFVLElBQUkscUJBQXFCLEdBQUcsT0FBTyxHQUFHLEdBQUcsQ0FBQztBQUMxRCxjQUFRLGFBQWEsR0FBRyxTQUFTO0FBQ2pDLGNBQVEsYUFBYSxNQUFNLFNBQVM7QUFDcEMsY0FBUSxhQUFhLEdBQUcsU0FBUztBQUNqQyxVQUFJLFlBQVk7QUFDaEIsVUFBSSxTQUFTLEdBQUcsT0FBTyxHQUFHLEdBQUcsSUFBSSxPQUFPLENBQUM7QUFHekMsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWTtBQUNoQixVQUFJLFVBQVU7QUFDZCxVQUFJLE9BQU8sR0FBRyxPQUFPLENBQUM7QUFDdEIsVUFBSSxPQUFPLEdBQUcsT0FBTyxDQUFDO0FBQ3RCLFVBQUksT0FBTztBQUdYLGlCQUFXLEtBQUssS0FBSyxRQUFRO0FBQzNCLGNBQU0sTUFBTSxFQUFFLElBQUksT0FBTztBQUN6QixjQUFNLEtBQUssRUFBRSxJQUFJLElBQUksTUFBTSxLQUFLLFdBQVc7QUFDM0MsYUFBSyxVQUFVLEtBQUssSUFBSSxJQUFJLEtBQUssRUFBRSxLQUFLO0FBQUEsTUFDMUM7QUFHQSxZQUFNLFlBQVksS0FBSztBQUN2QixZQUFNLGVBQWUsS0FBSyxJQUFJLFlBQVksS0FBSyxJQUFJLEtBQUssV0FBVztBQUNuRSxZQUFNLGNBQWMsWUFBWSxnQkFBZ0I7QUFDaEQsWUFBTSxjQUFjLGVBQWU7QUFFbkMsV0FBSyxxQkFBcUIsS0FBSyxJQUFJLEtBQUssWUFBWSxLQUFLLElBQUksSUFBSSxNQUFNLGNBQWMsSUFBSSxDQUFDO0FBRzFGLFdBQUssZUFBZSxLQUFLLEdBQUcsT0FBTyxJQUFJLGVBQWUsRUFBRTtBQUd4RCxZQUFNLFdBQVcsSUFBSTtBQUNyQixZQUFNLGNBQWMsS0FBSyxJQUFJLEtBQUssV0FBVyxPQUFPLE9BQU8sY0FBYyxNQUFNLEdBQUc7QUFDbEYsWUFBTSxXQUFXLFdBQVcsSUFBSSxPQUFPLElBQUk7QUFDM0MsWUFBTSxXQUFXLFdBQVcsSUFBSSxPQUFPLElBQUk7QUFDM0MsWUFBTSxVQUFVLGFBQWEsS0FBSyxJQUFJLElBQUksY0FBYyxJQUFJO0FBRzVELFlBQU0sU0FBUyxXQUFXLGNBQWM7QUFDeEMsWUFBTSxTQUFTLFdBQVcsY0FBYztBQUN4QyxZQUFNLGNBQWMsZUFBZSxRQUFRLFlBQVksT0FBTztBQUU5RCxXQUFLLGNBQWMsS0FBSyxRQUFRLFFBQVEsU0FBUyxhQUFhLFVBQVU7QUFHeEUsV0FBSztBQUFBLFFBQ0g7QUFBQSxRQUNBLEtBQUs7QUFBQSxRQUNMO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBLFFBQVEsUUFBUTtBQUFBLFFBQ2hCLGNBQWMscUJBQXFCLE9BQU8sUUFBUSxRQUFRLFVBQVUsZUFBUSxRQUFRLFFBQVEsU0FBUztBQUFBLFFBQ3JHO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFFQSxXQUFLO0FBQUEsUUFDSDtBQUFBLFFBQ0EsS0FBSztBQUFBLFFBQ0w7QUFBQSxRQUNBLFVBQVU7QUFBQSxRQUNWO0FBQUEsUUFDQSxRQUFRLFFBQVE7QUFBQSxRQUNoQixjQUFjLG9CQUFvQixPQUFPLFFBQVEsUUFBUSxVQUFVLGVBQVEsUUFBUSxRQUFRLFNBQVM7QUFBQSxRQUNwRztBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBR0EsWUFBTSxRQUFRLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxNQUFNLFNBQVMsVUFBVSxJQUFJLENBQUM7QUFDbEUsaUJBQVcsUUFBUSxLQUFLLE9BQU87QUFDN0IsY0FBTSxJQUFJLEtBQUssY0FBYyxTQUFTLEtBQUssV0FBVyxJQUFJLEtBQUs7QUFDL0QsY0FBTSxLQUFLLFVBQVUsU0FBUyxVQUFVO0FBQ3hDLGNBQU0sVUFBVSxLQUFLLElBQUksS0FBSyxXQUFXLEtBQUssRUFBRSxLQUFLLEtBQUssY0FBYyxTQUFTLE1BQU07QUFDdkYsY0FBTSxNQUFNLEtBQUssSUFBSSxLQUFLLFFBQVEsS0FBSyxVQUFVLE1BQU0sT0FBTyxLQUFLLEtBQUssQ0FBQyxLQUFLLEtBQUssVUFBVSxNQUFNO0FBQ25HLGNBQU0sS0FBSyxVQUFVLEtBQUssY0FBYyxXQUFXLE9BQU8sS0FBSyxVQUFVO0FBRXpFLGFBQUssU0FBUyxLQUFLLE1BQU0sSUFBSSxJQUFJLEtBQUs7QUFBQSxNQUN4QztBQUdBLGlCQUFXLEtBQUssS0FBSyxPQUFPO0FBQzFCLGFBQUssWUFBWSxLQUFLLEVBQUUsSUFBSSxHQUFHLEVBQUUsSUFBSSxPQUFPLEtBQUssV0FBVyxNQUFNLEVBQUUsT0FBTyxFQUFFLEtBQUs7QUFBQSxNQUNwRjtBQUdBLGlCQUFXLEtBQUssS0FBSyxRQUFRO0FBQzNCLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxJQUFJLEVBQUUsTUFBTSxFQUFFLE1BQU07QUFDOUMsY0FBTSxLQUFLLFlBQVksRUFBRSxJQUFJLGNBQWMsRUFBRSxNQUFNO0FBQ25ELGNBQU0sS0FBSyxFQUFFLElBQUk7QUFDakIsWUFBSSxLQUFLO0FBQ1QsWUFBSSxjQUFjO0FBQ2xCLFlBQUksT0FBTztBQUNYLFlBQUksWUFBWTtBQUNoQixZQUFJLGVBQWU7QUFDbkIsWUFBSSxZQUFZO0FBQ2hCLFlBQUksY0FBYztBQUNsQixZQUFJLFdBQVcsRUFBRSxNQUFNLElBQUksRUFBRTtBQUM3QixZQUFJLFlBQVksRUFBRTtBQUNsQixZQUFJLFNBQVMsRUFBRSxNQUFNLElBQUksRUFBRTtBQUMzQixZQUFJLFFBQVE7QUFBQSxNQUNkO0FBRUEsVUFBSSxRQUFRO0FBQUEsSUFDZDtBQUFBLElBRVEsVUFBVSxLQUErQixHQUFXLEdBQVcsR0FBaUI7QUFDdEYsVUFBSSxLQUFLO0FBQ1QsVUFBSSxZQUFZO0FBQ2hCLFVBQUksVUFBVTtBQUNkLFVBQUksSUFBSSxHQUFHLEdBQUcsSUFBSSxNQUFNLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDdEMsVUFBSSxJQUFJLElBQUksSUFBSSxNQUFNLElBQUksSUFBSSxNQUFNLElBQUksTUFBTSxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQzVELFVBQUksSUFBSSxJQUFJLElBQUksTUFBTSxHQUFHLElBQUksS0FBSyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ2hELFVBQUksS0FBSztBQUNULFVBQUksUUFBUTtBQUFBLElBQ2Q7QUFBQSxJQUVRLFlBQ04sS0FDQSxHQUNBLEdBQ0EsT0FDQSxPQUNNO0FBQ04sWUFBTSxPQUFPLEtBQUssSUFBSSxLQUFLLElBQUksSUFBSTtBQUNuQyxVQUFJLEtBQUs7QUFDVCxVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksVUFBVTtBQUNkLFVBQUksVUFBVTtBQUNkLFVBQUksT0FBTyxJQUFJLElBQUksT0FBTyxJQUFJLElBQUk7QUFDbEMsVUFBSSxpQkFBaUIsSUFBSSxJQUFJLE9BQU8sSUFBSSxJQUFJLE9BQU8sR0FBRyxDQUFDO0FBQ3ZELFVBQUksaUJBQWlCLElBQUksSUFBSSxPQUFPLElBQUksSUFBSSxPQUFPLElBQUksSUFBSSxPQUFPLElBQUksSUFBSTtBQUMxRSxVQUFJLE9BQU87QUFDWCxVQUFJLFFBQVE7QUFBQSxJQUNkO0FBQUEsSUFFUSxxQkFDTixLQUNBLElBQ0EsSUFDQSxRQUNNO0FBQ04sVUFBSSxTQUFTLEdBQUk7QUFDakIsVUFBSSxLQUFLO0FBQ1QsVUFBSSxVQUFVLElBQUksRUFBRTtBQUNwQixVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksWUFBWTtBQUVoQixVQUFJLFVBQVU7QUFDZCxVQUFJLElBQUksR0FBRyxHQUFHLFFBQVEsR0FBRyxLQUFLLEtBQUssQ0FBQztBQUNwQyxVQUFJLE9BQU87QUFDWCxVQUFJLFVBQVU7QUFDZCxVQUFJLElBQUksR0FBRyxHQUFHLFNBQVMsTUFBTSxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQzNDLFVBQUksT0FBTztBQUdYLGVBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLFlBQUksS0FBSztBQUNULFlBQUksT0FBUSxJQUFJLEtBQUssS0FBTSxDQUFDO0FBQzVCLFlBQUksVUFBVTtBQUNkLFlBQUksT0FBTyxHQUFHLENBQUMsU0FBUyxJQUFJO0FBQzVCLFlBQUksT0FBTyxTQUFTLE1BQU0sQ0FBQyxTQUFTLElBQUk7QUFDeEMsWUFBSSxPQUFPLEdBQUcsQ0FBQztBQUNmLFlBQUksVUFBVTtBQUNkLFlBQUksS0FBSztBQUNULFlBQUksUUFBUTtBQUFBLE1BQ2Q7QUFDQSxVQUFJLFFBQVE7QUFBQSxJQUNkO0FBQUEsSUFFUSxlQUNOLEtBQ0EsR0FDQSxNQUNBLFNBQ007QUFDTixVQUFJLEtBQUs7QUFDVCxVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksVUFBVTtBQUVkLFlBQU0sT0FBTztBQUNiLFlBQU0sT0FBTyxLQUFLLElBQUksSUFBSSxVQUFVLElBQUk7QUFDeEMsZUFBUyxJQUFJLEdBQUcsSUFBSSxNQUFNLEtBQUs7QUFDN0IsY0FBTSxJQUFJLE9BQVEsUUFBUSxJQUFJLE9BQVE7QUFDdEMsY0FBTSxVQUFXLEtBQUssUUFBUSxLQUFNLElBQUksSUFBSyxLQUFNLElBQUksTUFBTTtBQUM3RCxpQkFBUyxJQUFJLE9BQU8sUUFBUSxJQUFJLElBQUksSUFBSSxLQUFLLEtBQUs7QUFDaEQsY0FBSSxVQUFVO0FBQ2QsY0FBSSxPQUFPLEdBQUcsQ0FBQztBQUNmLGNBQUksaUJBQWlCLElBQUksSUFBSSxJQUFJLEdBQUcsSUFBSSxJQUFJLENBQUM7QUFDN0MsY0FBSSxpQkFBaUIsSUFBSSxJQUFJLElBQUksR0FBRyxJQUFJLElBQUksQ0FBQztBQUM3QyxjQUFJLE9BQU87QUFBQSxRQUNiO0FBQUEsTUFDRjtBQUNBLFVBQUksUUFBUTtBQUFBLElBQ2Q7QUFBQSxJQUVRLGNBQ04sS0FDQSxJQUNBLElBQ0EsR0FDQSxhQUNBLFlBQ007QUFDTixVQUFJLE1BQU0sS0FBSyxHQUFJO0FBQ25CLFVBQUksS0FBSztBQUNULFlBQU0sa0JBQWtCLFlBQVksV0FBVztBQUMvQyxVQUFJLGNBQWMsY0FDZCw4QkFDQSxrQkFDQSwyQkFDQTtBQUNKLFVBQUksWUFBWSxjQUFjLElBQUk7QUFDbEMsVUFBSSxZQUFZLENBQUMsR0FBRyxDQUFDLENBQUM7QUFDdEIsVUFBSSxpQkFBaUIsY0FBYyxDQUFDLEtBQUssT0FBTyxLQUFLO0FBR3JELFVBQUksVUFBVTtBQUNkLFVBQUksT0FBTyxJQUFJLElBQUksRUFBRTtBQUNyQixVQUFJLGtCQUFrQixLQUFLLE1BQU0sS0FBSyxJQUFJLElBQUksSUFBSSxJQUFJLEVBQUU7QUFDeEQsVUFBSSxPQUFPO0FBR1gsVUFBSSxpQkFBaUIsY0FBYyxLQUFLLE9BQU8sS0FBSztBQUNwRCxVQUFJLFVBQVU7QUFDZCxVQUFJLE9BQU8sSUFBSSxJQUFJLEVBQUU7QUFDckIsVUFBSSxrQkFBa0IsS0FBSyxNQUFNLEtBQUssSUFBSSxJQUFJLElBQUksSUFBSSxFQUFFO0FBQ3hELFVBQUksT0FBTztBQUVYLFVBQUksUUFBUTtBQUFBLElBQ2Q7QUFBQSxJQUVRLFdBQ04sS0FDQSxLQUNBLElBQ0EsSUFDQSxTQUNBLE1BQ0EsS0FDQSxZQUNBLGFBQ007QUFDTixZQUFNLFNBQVMsS0FBSyxJQUFJLEtBQUssT0FBTyxPQUFPLGNBQWMsSUFBSSxJQUFJLElBQUk7QUFDckUsWUFBTSxRQUFRLEtBQUs7QUFHbkIsVUFBSSxLQUFLO0FBQ1QsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWTtBQUNoQixVQUFJLFVBQVU7QUFDZCxVQUFJO0FBQUEsUUFDRjtBQUFBLFFBQ0EsUUFBUSxVQUFVO0FBQUEsUUFDbEIsVUFBVSxPQUFPLEtBQUssSUFBSSxLQUFLLE9BQU8sQ0FBQyxJQUFJO0FBQUEsUUFDM0MsVUFBVTtBQUFBLFFBQ1Y7QUFBQSxRQUNBO0FBQUEsUUFDQSxLQUFLLEtBQUs7QUFBQSxNQUNaO0FBQ0EsVUFBSSxPQUFPO0FBRVgsVUFBSSxPQUFPLElBQUksWUFBWSxJQUFJLGVBQWUsR0FBRztBQUUvQyxjQUFNLFNBQVMsSUFBSSxnQkFBZ0IsSUFBSTtBQUN2QyxjQUFNLFFBQVE7QUFDZCxjQUFNLFFBQVEsUUFBUTtBQUV0QixjQUFNLFVBQVUsY0FBYyxDQUFDLFFBQVEsT0FBTyxDQUFDLFFBQVE7QUFDdkQsWUFBSSxVQUFVLEtBQUssS0FBSyxRQUFRLEtBQUssUUFBUSxTQUFTLE9BQU8sS0FBSztBQUFBLE1BQ3BFLE9BQU87QUFFTCxZQUFJLFlBQVksY0FBYyxZQUFZO0FBQzFDLFlBQUksVUFBVTtBQUNkLFlBQUksUUFBUSxJQUFJLE9BQU8sVUFBVSxNQUFNLFVBQVUsTUFBTSxHQUFHLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDeEUsWUFBSSxLQUFLO0FBQUEsTUFDWDtBQUdBLFlBQU0sU0FBUyxRQUFRLFVBQVU7QUFDakMsVUFBSSxPQUFPO0FBQ1gsWUFBTSxRQUFRLElBQUksWUFBWSxJQUFJLEVBQUU7QUFDcEMsVUFBSSxPQUFPO0FBQ1gsWUFBTSxPQUFPLElBQUksWUFBWSxHQUFHLEVBQUU7QUFDbEMsWUFBTSxTQUFTLEtBQUssSUFBSSxPQUFPLElBQUksSUFBSTtBQUN2QyxZQUFNLFNBQVM7QUFFZixVQUFJLFlBQVk7QUFDaEIsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWTtBQUNoQixXQUFLLFVBQVUsS0FBSyxLQUFLLFNBQVMsS0FBSyxTQUFTLFNBQVMsS0FBSyxRQUFRLFFBQVEsRUFBRTtBQUNoRixVQUFJLEtBQUs7QUFDVCxVQUFJLE9BQU87QUFFWCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxPQUFPO0FBQ1gsVUFBSSxZQUFZO0FBQ2hCLFVBQUksZUFBZTtBQUNuQixVQUFJLFNBQVMsTUFBTSxJQUFJLFNBQVMsQ0FBQztBQUVqQyxVQUFJLFlBQVk7QUFDaEIsVUFBSSxPQUFPO0FBQ1gsVUFBSSxTQUFTLEtBQUssSUFBSSxTQUFTLENBQUM7QUFFaEMsVUFBSSxRQUFRO0FBQUEsSUFDZDtBQUFBLElBRVEsU0FDTixLQUNBLE1BQ0EsR0FDQSxHQUNBLE9BQ007QUFDTixZQUFNLE1BQU0sS0FBSyxjQUFjLFNBQVMsS0FBSyxpQkFBaUIsS0FBSztBQUNuRSxZQUFNLFFBQVEsUUFBUTtBQUV0QixVQUFJLEtBQUs7QUFDVCxVQUFJLFVBQVUsR0FBRyxDQUFDO0FBR2xCLFVBQUksQ0FBQyxLQUFLLFNBQVM7QUFDakIsY0FBTSxVQUFVLEtBQUssY0FBYyxTQUFTLEtBQUs7QUFDakQsWUFBSSxjQUFjO0FBQ2xCLFlBQUksWUFBWTtBQUNoQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDMUIsZ0JBQU0sS0FBTSxLQUFLLE9BQU8sS0FBSyxJQUFJLE1BQU0sS0FBTTtBQUM3QyxjQUFJLGNBQWMsS0FBSyxJQUFJLEdBQUcsSUFBSSxJQUFJLEVBQUU7QUFDeEMsY0FBSSxVQUFVO0FBQ2QsY0FBSSxPQUFPLFdBQVcsUUFBUSxPQUFPLElBQUksUUFBUSxJQUFJO0FBQ3JELGNBQUksT0FBTyxXQUFXLFFBQVEsT0FBTyxJQUFJLEtBQUssUUFBUSxRQUFRLElBQUksS0FBSyxDQUFDO0FBQ3hFLGNBQUksT0FBTztBQUFBLFFBQ2I7QUFDQSxZQUFJLGNBQWM7QUFBQSxNQUNwQjtBQUdBLFlBQU0sT0FBTyxLQUFLLFVBQ2QsS0FBSyxJQUFJLEtBQUssT0FBTyxJQUFJLEtBQUssRUFBRSxJQUFJLFFBQ3BDLEtBQUssSUFBSSxLQUFLLE9BQU8sSUFBSSxLQUFLLEVBQUUsSUFBSTtBQUN4QyxVQUFJLE9BQU8sSUFBSTtBQUVmLFVBQUksT0FBTyxJQUFJLFlBQVksSUFBSSxlQUFlLEdBQUc7QUFDL0MsY0FBTSxRQUFRLFFBQVE7QUFDdEIsY0FBTSxRQUFRLFNBQVMsSUFBSSxnQkFBZ0IsSUFBSTtBQUMvQyxZQUFJLFVBQVUsS0FBSyxDQUFDLFFBQVEsS0FBSyxDQUFDLFFBQVEsTUFBTSxPQUFPLEtBQUs7QUFBQSxNQUM5RCxPQUFPO0FBQ0wsWUFBSSxZQUFZLEtBQUssY0FBYyxTQUFTLFlBQVk7QUFDeEQsWUFBSSxTQUFTLENBQUMsUUFBUSxLQUFLLENBQUMsUUFBUSxLQUFLLFFBQVEsS0FBSyxRQUFRLEdBQUc7QUFBQSxNQUNuRTtBQUdBLFVBQUksS0FBSyxXQUFXLEtBQUssWUFBWSxHQUFHO0FBQ3RDLFlBQUksT0FBTyxDQUFDLElBQUk7QUFDaEIsWUFBSSxPQUFPLEtBQUssVUFBVTtBQUcxQixjQUFNLElBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxXQUFXLElBQUk7QUFDMUMsY0FBTSxhQUNKLElBQUksTUFBTSxNQUFPLElBQUksTUFBTyxPQUFPLFFBQVMsSUFBSSxPQUFPLE1BQU87QUFFaEUsWUFBSSxNQUFNLFlBQVksVUFBVTtBQUVoQyxjQUFNLE9BQU8sS0FBSyxJQUFJLElBQUksUUFBUSxJQUFJO0FBQ3RDLGNBQU0sT0FBTztBQUdiLFlBQUksWUFBWTtBQUNoQixhQUFLLFVBQVUsS0FBSyxDQUFDLE9BQU8sS0FBSyxDQUFDLE9BQU8sTUFBTSxHQUFHLE1BQU0sTUFBTSxDQUFDO0FBQy9ELFlBQUksS0FBSztBQUdULFlBQUksY0FBYztBQUNsQixZQUFJLFlBQVk7QUFDaEIsYUFBSyxVQUFVLEtBQUssQ0FBQyxPQUFPLEtBQUssQ0FBQyxPQUFPLE1BQU0sR0FBRyxNQUFNLE1BQU0sQ0FBQztBQUMvRCxZQUFJLE9BQU87QUFFWCxZQUFJLFlBQVk7QUFDaEIsYUFBSyxVQUFVLEtBQUssQ0FBQyxPQUFPLE1BQU0sS0FBSyxDQUFDLE9BQU8sTUFBTSxLQUFLLE9BQU8sR0FBRyxPQUFPLEdBQUcsQ0FBQztBQUMvRSxZQUFJLE9BQU87QUFHWCxZQUFJLFlBQVk7QUFDaEIsWUFBSSxPQUFPO0FBQ1gsWUFBSSxZQUFZO0FBQ2hCLFlBQUksZUFBZTtBQUNuQixZQUFJLFNBQVMsS0FBSyxXQUFXLEdBQUcsRUFBRTtBQUFBLE1BQ3BDO0FBRUEsVUFBSSxRQUFRO0FBQUEsSUFDZDtBQUFBLElBRVEsVUFDTixLQUNBLEdBQ0EsR0FDQSxHQUNBLEdBQ0EsR0FDTTtBQUNOLFVBQUksVUFBVTtBQUNkLFVBQUksT0FBTyxJQUFJLEdBQUcsQ0FBQztBQUNuQixVQUFJLE1BQU0sSUFBSSxHQUFHLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxDQUFDO0FBQ25DLFVBQUksTUFBTSxJQUFJLEdBQUcsSUFBSSxHQUFHLEdBQUcsSUFBSSxHQUFHLENBQUM7QUFDbkMsVUFBSSxNQUFNLEdBQUcsSUFBSSxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQzNCLFVBQUksTUFBTSxHQUFHLEdBQUcsSUFBSSxHQUFHLEdBQUcsQ0FBQztBQUMzQixVQUFJLFVBQVU7QUFBQSxJQUNoQjtBQUFBLEVBQ0Y7OztBQ250Qk8sV0FBUyxhQUNkLFFBQ0EsUUFDQSxRQUNBLFNBQ0EsWUFDTTtBQUNOLFVBQU0sT0FBTyxPQUFPLHNCQUFzQjtBQUMxQyxRQUFJLEtBQUssUUFBUSxNQUFNLEtBQUssU0FBUyxHQUFJO0FBRXpDLFVBQU0sTUFBTSxLQUFLLElBQUksT0FBTyxvQkFBb0IsR0FBRyxDQUFDO0FBQ3BELFVBQU0sVUFBVSxLQUFLLE1BQU0sS0FBSyxRQUFRLEdBQUc7QUFDM0MsVUFBTSxVQUFVLEtBQUssTUFBTSxLQUFLLFNBQVMsR0FBRztBQUM1QyxRQUFJLE9BQU8sVUFBVSxXQUFXLE9BQU8sV0FBVyxTQUFTO0FBQ3pELGFBQU8sUUFBUTtBQUNmLGFBQU8sU0FBUztBQUFBLElBQ2xCO0FBRUEsVUFBTSxNQUFNLE9BQU8sV0FBVyxJQUFJO0FBQ2xDLFFBQUksQ0FBQyxJQUFLO0FBRVYsUUFBSSxLQUFLO0FBQ1QsUUFBSSxNQUFNLEtBQUssR0FBRztBQUVsQixVQUFNLElBQUksS0FBSztBQUNmLFVBQU0sSUFBSSxLQUFLO0FBR2YsUUFBSSxZQUFZO0FBQ2hCLFFBQUksU0FBUyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBRXZCLFVBQU0sT0FBTztBQUNiLFVBQU0sT0FBTztBQUNiLFVBQU0sT0FBTztBQUNiLFVBQU0sT0FBTztBQUNiLFVBQU0sUUFBUSxLQUFLLElBQUksSUFBSSxJQUFJLE9BQU8sSUFBSTtBQUMxQyxVQUFNLFFBQVEsS0FBSyxJQUFJLElBQUksSUFBSSxPQUFPLElBQUk7QUFHMUMsVUFBTSxPQUFPLE9BQU8sYUFBYTtBQUNqQyxVQUFNLE9BQU8sT0FBTyxZQUFZO0FBRWhDLFVBQU0sTUFBTSxDQUFDLFlBQW9CLE9BQVEsVUFBVSxPQUFRO0FBQzNELFVBQU0sTUFBTSxDQUFDLFdBQW1CLE9BQU8sUUFBUyxTQUFTLE9BQVE7QUFHakUsUUFBSSxjQUFjO0FBQ2xCLFFBQUksWUFBWTtBQUNoQixhQUFTLElBQUksR0FBRyxLQUFLLEdBQUcsS0FBSztBQUMzQixZQUFNLEtBQUssT0FBUSxRQUFRLElBQUs7QUFDaEMsWUFBTSxLQUFLLE9BQVEsUUFBUSxJQUFLO0FBQ2hDLFVBQUksVUFBVTtBQUNkLFVBQUksT0FBTyxJQUFJLElBQUk7QUFDbkIsVUFBSSxPQUFPLElBQUksT0FBTyxLQUFLO0FBQzNCLFVBQUksT0FBTztBQUVYLFVBQUksVUFBVTtBQUNkLFVBQUksT0FBTyxNQUFNLEVBQUU7QUFDbkIsVUFBSSxPQUFPLE9BQU8sT0FBTyxFQUFFO0FBQzNCLFVBQUksT0FBTztBQUFBLElBQ2I7QUFHQSxVQUFNLFFBQVEsSUFBSSxPQUFPLFNBQVM7QUFDbEMsVUFBTSxVQUFVLElBQUksT0FBTyxVQUFVO0FBQ3JDLFVBQU0sVUFBVSxJQUFJLENBQUM7QUFDckIsVUFBTSxVQUFVLElBQUksQ0FBQztBQUVyQixRQUFJLFlBQ0YsT0FBTyxPQUFPLE1BQU0sNkJBQTZCO0FBQ25ELFFBQUksVUFBVTtBQUNkLFFBQUksT0FBTyxTQUFTLE9BQU87QUFDM0IsUUFBSSxPQUFPLFNBQVMsS0FBSztBQUN6QixRQUFJLE9BQU8sU0FBUyxPQUFPO0FBQzNCLFFBQUksVUFBVTtBQUNkLFFBQUksS0FBSztBQUdULFFBQUksT0FBTyxXQUFXO0FBQ3BCLFVBQUksWUFBWTtBQUNoQixVQUFJLFVBQVU7QUFDZCxVQUFJLE9BQU8sU0FBUyxLQUFLO0FBQ3pCLFVBQUksT0FBTyxTQUFTLE9BQU87QUFDM0IsVUFBSSxPQUFPLE9BQU8sT0FBTyxPQUFPO0FBQ2hDLFVBQUksT0FBTyxPQUFPLE9BQU8sSUFBSTtBQUM3QixVQUFJLE9BQU8sU0FBUyxJQUFJO0FBQ3hCLFVBQUksVUFBVTtBQUNkLFVBQUksS0FBSztBQUFBLElBQ1g7QUFHQSxRQUFJLGNBQWM7QUFDbEIsUUFBSSxZQUFZO0FBQ2hCLFFBQUksVUFBVTtBQUNkLFFBQUksT0FBTyxTQUFTLElBQUk7QUFDeEIsUUFBSSxPQUFPLFNBQVMsT0FBTztBQUMzQixRQUFJLE9BQU8sT0FBTyxPQUFPLE9BQU87QUFDaEMsUUFBSSxPQUFPO0FBR1gsUUFBSSxjQUFjLE9BQU87QUFDekIsUUFBSSxZQUFZO0FBQ2hCLFFBQUksVUFBVTtBQUNkLFFBQUksT0FBTyxTQUFTLEtBQUs7QUFDekIsUUFBSSxPQUFPLFNBQVMsT0FBTztBQUMzQixRQUFJLE9BQU87QUFHWCxRQUFJLFlBQVk7QUFDaEIsUUFBSSxPQUFPO0FBQ1gsUUFBSSxZQUFZO0FBQ2hCLFFBQUksZUFBZTtBQUNuQixRQUFJLFNBQVMsT0FBTyxPQUFPLFNBQVMsR0FBRyxVQUFVLEdBQUcsS0FBSztBQUN6RCxRQUFJLFNBQVMsS0FBSyxVQUFVLEdBQUcsT0FBTztBQUV0QyxRQUFJLFlBQVk7QUFDaEIsUUFBSSxlQUFlO0FBQ25CLFFBQUksU0FBUyxPQUFPLE9BQU8sVUFBVSxHQUFHLFNBQVMsVUFBVSxDQUFDO0FBRzVELFFBQUksWUFBWTtBQUNoQixRQUFJLE9BQU87QUFDWCxRQUFJLFlBQVk7QUFDaEIsUUFBSSxlQUFlO0FBQ25CLFFBQUksU0FBUyxrQkFBYSxPQUFPLE9BQU8sVUFBVSxFQUFFO0FBRXBELFFBQUksS0FBSztBQUNULFFBQUksVUFBVSxJQUFJLE9BQU8sUUFBUSxJQUFJO0FBQ3JDLFFBQUksT0FBTyxDQUFDLEtBQUssS0FBSyxDQUFDO0FBQ3ZCLFFBQUksWUFBWTtBQUNoQixRQUFJLGVBQWU7QUFDbkIsUUFBSSxTQUFTLGlCQUFZLEdBQUcsQ0FBQztBQUM3QixRQUFJLFFBQVE7QUFHWixRQUFJLFlBQVksT0FBTyxZQUNuQiw2QkFDQTtBQUNKLFFBQUksT0FBTztBQUNYLFFBQUksWUFBWTtBQUNoQixRQUFJLGVBQWU7QUFDbkIsUUFBSTtBQUFBLE1BQ0YsT0FBTyxZQUFZLHdCQUFtQjtBQUFBLE1BQ3RDLE9BQU8sUUFBUTtBQUFBLE1BQ2YsT0FBTztBQUFBLElBQ1Q7QUFHQSxVQUFNLFFBQVEsSUFBSSxPQUFPLFdBQVc7QUFDcEMsVUFBTSxRQUFRLElBQUksT0FBTyxVQUFVO0FBQ25DLFFBQUksWUFBWTtBQUNoQixRQUFJLGNBQWM7QUFDbEIsUUFBSSxZQUFZO0FBQ2hCLFFBQUksVUFBVTtBQUNkLFFBQUksSUFBSSxPQUFPLE9BQU8sS0FBSyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ3pDLFFBQUksS0FBSztBQUNULFFBQUksT0FBTztBQUdYLFVBQU0sUUFBUSxJQUFJLE9BQU8sZUFBZTtBQUN4QyxVQUFNLFFBQVEsSUFBSSxPQUFPLGNBQWM7QUFDdkMsUUFBSSxZQUFZO0FBQ2hCLFFBQUksVUFBVTtBQUNkLFFBQUksSUFBSSxPQUFPLE9BQU8sS0FBSyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ3pDLFFBQUksS0FBSztBQUdULFFBQUksU0FBUztBQUNYLFlBQU0sUUFBUSxJQUFJLE9BQU8sZUFBZTtBQUN4QyxZQUFNLFFBQVEsSUFBSSxPQUFPLGNBQWM7QUFHdkMsVUFBSSxLQUFLO0FBQ1QsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWTtBQUNoQixVQUFJLFlBQVksQ0FBQyxHQUFHLENBQUMsQ0FBQztBQUN0QixVQUFJLFVBQVU7QUFDZCxVQUFJLE9BQU8sT0FBTyxLQUFLO0FBQ3ZCLFVBQUksT0FBTyxPQUFPLEtBQUs7QUFDdkIsVUFBSSxPQUFPO0FBQ1gsVUFBSSxRQUFRO0FBR1osWUFBTSxTQUFTLElBQUksS0FBSyxJQUFJLGFBQWEsQ0FBQyxJQUFJO0FBQzlDLFVBQUksWUFBWTtBQUNoQixVQUFJLFVBQVU7QUFDZCxVQUFJLElBQUksT0FBTyxPQUFPLFFBQVEsR0FBRyxLQUFLLEtBQUssQ0FBQztBQUM1QyxVQUFJLEtBQUs7QUFHVCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWTtBQUNoQixVQUFJLFVBQVU7QUFDZCxVQUFJLElBQUksT0FBTyxPQUFPLEtBQUssR0FBRyxLQUFLLEtBQUssQ0FBQztBQUN6QyxVQUFJLEtBQUs7QUFDVCxVQUFJLE9BQU87QUFHWCxZQUFNLFlBQVksSUFBSSxPQUFPLGVBQWUsS0FBSyxPQUFPLGNBQWM7QUFDdEUsVUFBSSxPQUFPO0FBQ1gsWUFBTSxLQUFLLElBQUksWUFBWSxTQUFTLEVBQUU7QUFDdEMsVUFBSSxLQUFLLFFBQVE7QUFDakIsVUFBSSxLQUFLLEtBQUssSUFBSSxPQUFPLE1BQU8sTUFBSyxRQUFRLEtBQUs7QUFDbEQsVUFBSSxLQUFLLFFBQVE7QUFDakIsVUFBSSxLQUFLLE9BQU8sR0FBSSxNQUFLLFFBQVE7QUFFakMsVUFBSSxZQUFZO0FBQ2hCLFVBQUksU0FBUyxLQUFLLEdBQUcsS0FBSyxHQUFHLEtBQUssR0FBRyxFQUFFO0FBQ3ZDLFVBQUksWUFBWTtBQUNoQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxlQUFlO0FBQ25CLFVBQUksU0FBUyxXQUFXLElBQUksRUFBRTtBQUFBLElBQ2hDLE9BQU87QUFFTCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxPQUFPO0FBQ1gsVUFBSSxZQUFZO0FBQ2hCLFVBQUksZUFBZTtBQUNuQixVQUFJLFNBQVMsUUFBUSxRQUFRLEdBQUcsUUFBUSxDQUFDO0FBQUEsSUFDM0M7QUFFQSxRQUFJLFFBQVE7QUFBQSxFQUNkOzs7QUM3TUEsTUFBTSxlQUF5QjtBQUFBLElBQzdCLGVBQWU7QUFBQSxJQUNmLFdBQVc7QUFBQSxJQUNYLGdCQUFnQjtBQUFBLElBQ2hCLG1CQUFtQjtBQUFBLElBQ25CLGNBQWMsQ0FBQztBQUFBLEVBQ2pCO0FBRUEsTUFBTSwyQkFBTixNQUErQjtBQUFBLElBQ3JCO0FBQUEsSUFDQTtBQUFBLElBQ0EsV0FBcUIsZ0JBQWdCLFlBQVk7QUFBQSxJQUVqRCxTQUFzQjtBQUFBLElBQ3RCLFNBQVM7QUFBQSxJQUNULGVBQWU7QUFBQSxJQUNmLGlCQUFpQjtBQUFBLElBQ2pCLG1CQUFtQixvQkFBSSxJQUFZO0FBQUEsSUFFbkMsUUFBd0I7QUFBQSxJQUN4QixRQUF3QjtBQUFBLElBQ3hCLE9BQU87QUFBQSxJQUNQLFNBQVM7QUFBQSxJQUVULFlBQVk7QUFBQSxJQUNaLFFBQVE7QUFBQSxJQUNSLGFBQWE7QUFBQSxJQUNiLGFBQWE7QUFBQSxJQUViLGlCQUFpQjtBQUFBLElBQ2pCLG9CQUFvQjtBQUFBLElBQ3BCLGNBQXlEO0FBQUEsSUFDekQ7QUFBQSxJQUVBLGdCQUFnQjtBQUFBLElBQ2hCLFFBQVE7QUFBQSxJQUNSLHNCQUEyQztBQUFBO0FBQUEsSUFHM0M7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFFQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFFQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUEsZ0JBQWdDLENBQUM7QUFBQSxJQUV6QyxjQUFjO0FBQ1osWUFBTSxTQUFTLFNBQVMsZUFBZSxlQUFlO0FBQ3RELFdBQUssU0FBUyxJQUFJLGFBQWEsTUFBTTtBQUNyQyxXQUFLLFFBQVEsSUFBSSxZQUFZO0FBQzdCLFdBQUssYUFBYSxjQUFjLFNBQVMsQ0FBQyxHQUFHLFFBQVEsUUFBUSxLQUFLLENBQUM7QUFFbkUsV0FBSyxRQUFRO0FBQ2IsV0FBSyxtQkFBbUI7QUFDeEIsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyxXQUFXO0FBQ2hCLFdBQUsscUJBQXFCO0FBRTFCLFdBQUssT0FBTyxzQkFBc0IsTUFBTSxLQUFLLHdCQUF3QjtBQUVyRSxXQUFLLEtBQUssS0FBSztBQUFBLElBQ2pCO0FBQUEsSUFFQSxNQUFjLE9BQXNCO0FBQ2xDLFdBQUssTUFBTSxLQUFLLEVBQUUsTUFBTSxNQUFNO0FBQUEsTUFBQyxDQUFDO0FBQ2hDLFVBQUk7QUFDRixjQUFNLE1BQU0sTUFBTSxVQUE2QixtQkFBbUIsWUFBWTtBQUM5RSxZQUFJLE9BQU8sT0FBTyxRQUFRLFVBQVU7QUFDbEMsZUFBSyxXQUFXO0FBQUEsWUFDZCxHQUFHLGdCQUFnQixZQUFZO0FBQUEsWUFDL0IsR0FBRztBQUFBLFlBQ0gsV0FBVyxPQUFPLFNBQVMsSUFBSSxTQUFTLElBQUksT0FBTyxJQUFJLFNBQVMsSUFBSTtBQUFBLFlBQ3BFLGdCQUFnQixPQUFPLFNBQVMsSUFBSSxjQUFjLElBQUksT0FBTyxJQUFJLGNBQWMsSUFBSTtBQUFBLFlBQ25GLGNBQWMsTUFBTSxRQUFRLElBQUksWUFBWSxJQUFJLElBQUksZUFBZSxDQUFDO0FBQUEsVUFDdEU7QUFBQSxRQUNGO0FBQUEsTUFDRixRQUFRO0FBQ04sYUFBSyxXQUFXLGdCQUFnQixZQUFZO0FBQUEsTUFDOUM7QUFFQSxVQUFJLEtBQUssU0FBUyxZQUFZLEdBQUc7QUFDL0IsYUFBSyxZQUFZLGNBQWMsb0JBQW9CLEtBQUssU0FBUyxTQUFTLHlCQUFzQixLQUFLLFNBQVMsY0FBYztBQUFBLE1BQzlIO0FBRUEsV0FBSyxzQkFBc0I7QUFBQSxRQUN6QixPQUFPO0FBQUEsVUFDTCxpQkFBaUI7QUFBQSxZQUNmLEdBQUcsS0FBSztBQUFBLFlBQ1IsV0FBVyxLQUFLLElBQUksS0FBSyxTQUFTLFdBQVcsS0FBSyxLQUFLO0FBQUEsVUFDekQ7QUFBQSxRQUNGO0FBQUEsUUFDQSxFQUFFLFlBQVksS0FBTTtBQUFBLE1BQ3RCO0FBRUEsVUFBSTtBQUNGLGNBQU0sU0FBUyxNQUFNO0FBQUEsTUFDdkIsUUFBUTtBQUFBLE1BRVI7QUFFQSxXQUFLLGFBQWE7QUFDbEIsV0FBSyxTQUFTO0FBQ2QsV0FBSyxnQkFBZ0IsWUFBWSxJQUFJO0FBQ3JDLFdBQUssUUFBUSxzQkFBc0IsQ0FBQyxPQUFPLEtBQUssS0FBSyxFQUFFLENBQUM7QUFBQSxJQUMxRDtBQUFBLElBRVEsVUFBZ0I7QUFDdEIsV0FBSyxpQkFBaUIsU0FBUyxlQUFlLGVBQWU7QUFDN0QsV0FBSyxjQUFjLFNBQVMsZUFBZSxZQUFZO0FBQ3ZELFdBQUssWUFBWSxTQUFTLGVBQWUsVUFBVTtBQUNuRCxXQUFLLFdBQVcsU0FBUyxlQUFlLFNBQVM7QUFDakQsV0FBSyxnQkFBZ0IsU0FBUyxlQUFlLGNBQWM7QUFDM0QsV0FBSyxlQUFlLFNBQVMsZUFBZSxhQUFhO0FBQ3pELFdBQUssb0JBQW9CLFNBQVMsZUFBZSxtQkFBbUI7QUFDcEUsV0FBSyxpQkFBaUIsU0FBUyxlQUFlLGVBQWU7QUFDN0QsV0FBSyxhQUFhLFNBQVMsZUFBZSxXQUFXO0FBQ3JELFdBQUssa0JBQWtCLFNBQVMsZUFBZSxpQkFBaUI7QUFDaEUsV0FBSyxrQkFBa0IsU0FBUyxlQUFlLGlCQUFpQjtBQUNoRSxXQUFLLFlBQVksU0FBUyxlQUFlLFVBQVU7QUFFbkQsV0FBSyxTQUFTLFNBQVMsZUFBZSxjQUFjO0FBQ3BELFdBQUssU0FBUyxTQUFTLGVBQWUsY0FBYztBQUNwRCxXQUFLLFFBQVEsU0FBUyxlQUFlLFlBQVk7QUFDakQsV0FBSyxRQUFRLFNBQVMsZUFBZSxZQUFZO0FBQ2pELFdBQUssVUFBVSxTQUFTLGVBQWUsUUFBUTtBQUMvQyxXQUFLLFVBQVUsU0FBUyxlQUFlLFFBQVE7QUFDL0MsV0FBSyxVQUFVLFNBQVMsZUFBZSxRQUFRO0FBQy9DLFdBQUssVUFBVSxTQUFTLGVBQWUsUUFBUTtBQUUvQyxXQUFLLGVBQWUsU0FBUyxlQUFlLGFBQWE7QUFDekQsV0FBSyxjQUFjLFNBQVMsZUFBZSxZQUFZO0FBQ3ZELFdBQUssaUJBQWlCLFNBQVMsZUFBZSxxQkFBcUI7QUFDbkUsV0FBSyxnQkFBZ0IsU0FBUyxlQUFlLGNBQWM7QUFDM0QsV0FBSyxtQkFBbUIsU0FBUyxlQUFlLGlCQUFpQjtBQUNqRSxXQUFLLG1CQUFtQixTQUFTLGVBQWUsaUJBQWlCO0FBQ2pFLFdBQUssa0JBQWtCLFNBQVMsZUFBZSxpQkFBaUI7QUFDaEUsV0FBSyxpQkFBaUIsU0FBUyxlQUFlLGVBQWU7QUFDN0QsV0FBSyxnQkFBZ0IsU0FBUyxlQUFlLGNBQWM7QUFDM0QsV0FBSyxlQUFlLFNBQVMsZUFBZSxhQUFhO0FBRXpELFdBQUssZ0JBQWdCLFNBQVMsZUFBZSxjQUFjO0FBQzNELFdBQUssZUFBZSxTQUFTLGVBQWUsY0FBYztBQUMxRCxXQUFLLGFBQWEsU0FBUyxlQUFlLFdBQVc7QUFDckQsV0FBSyxZQUFZLFNBQVMsZUFBZSxVQUFVO0FBQ25ELFdBQUssZUFBZSxTQUFTLGVBQWUsY0FBYztBQUUxRCxXQUFLLGdCQUFnQixTQUFTLGVBQWUsY0FBYztBQUMzRCxXQUFLLGlCQUFpQixTQUFTLGVBQWUsZUFBZTtBQUM3RCxXQUFLLGtCQUFrQixTQUFTLGVBQWUsZ0JBQWdCO0FBQy9ELFdBQUssaUJBQWlCLFNBQVMsZUFBZSxlQUFlO0FBQUEsSUFDL0Q7QUFBQSxJQUVRLHFCQUEyQjtBQUNqQyxXQUFLLGdCQUFnQjtBQUFBLFFBQ25CO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxNQUFNO0FBQUEsVUFDTixZQUFZO0FBQUEsVUFDWixpQkFBaUI7QUFBQSxRQUNuQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLE1BQU07QUFBQSxVQUNOLFlBQVk7QUFBQSxVQUNaLGlCQUFpQjtBQUFBLFFBQ25CO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsTUFBTTtBQUFBLFVBQ04sWUFBWTtBQUFBLFVBQ1osaUJBQWlCO0FBQUEsVUFDakIsZUFBZSxNQUFNLEtBQUssVUFBVSxhQUFhLEtBQUssVUFBVTtBQUFBLFFBQ2xFO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsTUFBTTtBQUFBLFVBQ04sWUFBWTtBQUFBLFVBQ1osaUJBQWlCO0FBQUEsVUFDakIsZUFBZSxNQUFNLEtBQUssV0FBVztBQUFBLFFBQ3ZDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLG1CQUF5QjtBQUMvQixZQUFNLE9BQU8sU0FBUyxlQUFlLGVBQWU7QUFDcEQsV0FBSyxZQUFZO0FBQ2pCLGlCQUFXLFFBQVEsZ0JBQWdCO0FBQ2pDLGNBQU0sTUFBTSxTQUFTLGNBQWMsS0FBSztBQUN4QyxZQUFJLFlBQVk7QUFDaEIsWUFBSSxZQUFZO0FBQUE7QUFBQSx3Q0FFa0IsS0FBSyxJQUFJO0FBQUEsdUNBQ1YsS0FBSyxLQUFLO0FBQUE7QUFBQSxrQ0FFZixLQUFLLFNBQVM7QUFBQSxpRUFDaUIsS0FBSyxhQUFhO0FBQUEscUZBQ0UsS0FBSyxhQUFhO0FBQUE7QUFFakcsYUFBSyxZQUFZLEdBQUc7QUFBQSxNQUN0QjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGFBQW1CO0FBQ3pCLGFBQU8saUJBQWlCLFVBQVUsTUFBTSxLQUFLLGFBQWEsQ0FBQztBQUMzRCxhQUFPLGlCQUFpQixnQkFBZ0IsTUFBTSxLQUFLLHNCQUFzQixDQUFDO0FBRTFFLGVBQVMsZUFBZSxXQUFXLEVBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUNwRSxhQUFLLFVBQVU7QUFBQSxNQUNqQixDQUFDO0FBR0QsZUFBUyxpQkFBb0MsV0FBVyxFQUFFLFFBQVEsQ0FBQyxRQUFRO0FBQ3pFLFlBQUksaUJBQWlCLFNBQVMsTUFBTTtBQUNsQyxnQkFBTSxRQUFRLElBQUksUUFBUSxhQUFhO0FBQ3ZDLGdCQUFNLFNBQVMsT0FBTyxRQUFRO0FBQzlCLGdCQUFNLE9BQU8sSUFBSSxRQUFRO0FBQ3pCLGNBQUksVUFBVSxNQUFNO0FBQ2xCLGlCQUFLLE1BQU0sS0FBSyxPQUFPO0FBQ3ZCLGlCQUFLLFFBQVEsUUFBUSxJQUFJO0FBQUEsVUFDM0I7QUFBQSxRQUNGLENBQUM7QUFBQSxNQUNILENBQUM7QUFHRCxXQUFLLGFBQWEsaUJBQWlCLFNBQVMsTUFBTTtBQUNoRCxhQUFLLFFBQVEsV0FBVyxLQUFLLGFBQWEsS0FBSyxDQUFDO0FBQUEsTUFDbEQsQ0FBQztBQUdELGVBQVMsZUFBZSxjQUFjLEVBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUN2RSxhQUFLLE1BQU0sS0FBSyxPQUFPO0FBQ3ZCLGFBQUssVUFBVSxVQUFVO0FBQUEsTUFDM0IsQ0FBQztBQUNELGVBQVMsZUFBZSxvQkFBb0IsRUFBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQzdFLGFBQUssTUFBTSxLQUFLLE9BQU87QUFDdkIsYUFBSyxXQUFXO0FBQUEsTUFDbEIsQ0FBQztBQUVELFdBQUssVUFBVSxpQkFBaUIsU0FBUyxNQUFNO0FBQzdDLGNBQU0sUUFBUSxLQUFLLE1BQU0sV0FBVztBQUNwQyxhQUFLLFVBQVUsY0FBYyxRQUFRLG9CQUFhO0FBQUEsTUFDcEQsQ0FBQztBQUdELGVBQVMsZUFBZSxnQkFBZ0IsRUFBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQ3pFLGFBQUssTUFBTSxLQUFLLE9BQU87QUFDdkIsYUFBSyxXQUFXO0FBQUEsTUFDbEIsQ0FBQztBQUdELGVBQVMsZUFBZSxrQkFBa0IsRUFBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQzNFLGFBQUssTUFBTSxLQUFLLE9BQU87QUFDdkIsWUFBSSxLQUFLLFdBQVcsV0FBVztBQUM3QixlQUFLLGVBQWU7QUFDcEIsZUFBSyxRQUFRO0FBQ2IsZUFBSyxTQUFTO0FBQ2QsZUFBSyxXQUFXO0FBQ2hCLGVBQUssWUFBWSxHQUFHLEtBQUs7QUFBQSxRQUMzQixPQUFPO0FBQ0wsZUFBSyxXQUFXO0FBQ2hCLGVBQUssU0FBUztBQUNkLGVBQUssWUFBWSxLQUFLLGVBQWUsR0FBRyxLQUFLO0FBQUEsUUFDL0M7QUFBQSxNQUNGLENBQUM7QUFHRCxXQUFLLGFBQWEsaUJBQWlCLFNBQVMsTUFBTTtBQUNoRCxhQUFLLE1BQU0sS0FBSyxPQUFPO0FBQ3ZCLGFBQUssZ0JBQWdCO0FBQUEsTUFDdkIsQ0FBQztBQUNELGVBQVMsZUFBZSxjQUFjLEVBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUN2RSxhQUFLLE1BQU0sS0FBSyxPQUFPO0FBQ3ZCLGFBQUssYUFBYTtBQUFBLE1BQ3BCLENBQUM7QUFHRCxZQUFNLFdBQVcsU0FBUyxlQUFlLFdBQVc7QUFDcEQsWUFBTSxTQUFTLFNBQVMsZUFBZSxTQUFTO0FBQ2hELGVBQVMsaUJBQWlCLFNBQVMsTUFBTTtBQUN2QyxhQUFLLE1BQU0sS0FBSyxPQUFPO0FBQ3ZCLGFBQUssY0FBYyxRQUFRLFNBQVM7QUFDcEMsaUJBQVMsVUFBVSxJQUFJLFFBQVE7QUFDL0IsZUFBTyxVQUFVLE9BQU8sUUFBUTtBQUNoQyxhQUFLLGFBQWE7QUFBQSxNQUNwQixDQUFDO0FBQ0QsYUFBTyxpQkFBaUIsU0FBUyxNQUFNO0FBQ3JDLGFBQUssTUFBTSxLQUFLLE9BQU87QUFDdkIsYUFBSyxjQUFjLFFBQVEsU0FBUztBQUNwQyxlQUFPLFVBQVUsSUFBSSxRQUFRO0FBQzdCLGlCQUFTLFVBQVUsT0FBTyxRQUFRO0FBQ2xDLGFBQUssYUFBYTtBQUNsQixhQUFLLFdBQVc7QUFBQSxNQUNsQixDQUFDO0FBR0QsYUFBTyxpQkFBaUIsV0FBVyxDQUFDLE1BQU07QUFDeEMsWUFBSSxLQUFLLFdBQVcsWUFBWSxFQUFFLFFBQVEsV0FBVyxFQUFFLFFBQVEsTUFBTTtBQUNuRSxZQUFFLGVBQWU7QUFDakIsZUFBSyxVQUFVO0FBQ2Y7QUFBQSxRQUNGO0FBQ0EsWUFBSSxLQUFLLGFBQWE7QUFDcEIsY0FBSSxFQUFFLFFBQVEsWUFBWSxFQUFFLFFBQVEsV0FBVyxFQUFFLFFBQVEsS0FBSztBQUM1RCxjQUFFLGVBQWU7QUFDakIsZ0JBQUksS0FBSyxnQkFBZ0IsV0FBVztBQUNsQyx1QkFBUyxlQUFlLGtCQUFrQixFQUFHLE1BQU07QUFBQSxZQUNyRCxPQUFPO0FBQ0wsbUJBQUssV0FBVztBQUFBLFlBQ2xCO0FBQUEsVUFDRjtBQUNBO0FBQUEsUUFDRjtBQUNBLFlBQUksS0FBSyxXQUFXLFdBQVc7QUFDN0IsY0FBSSxFQUFFLFFBQVEsZUFBZSxFQUFFLFFBQVEsT0FBTyxFQUFFLFFBQVEsS0FBSztBQUMzRCxpQkFBSyxRQUFRLEtBQUssSUFBSSxLQUFLLFFBQVEsS0FBSyxPQUFPLE1BQU0sUUFBUSxDQUFDLENBQUMsQ0FBQyxDQUFDO0FBQUEsVUFDbkUsV0FBVyxFQUFFLFFBQVEsZ0JBQWdCLEVBQUUsUUFBUSxPQUFPLEVBQUUsUUFBUSxLQUFLO0FBQ25FLGlCQUFLLFFBQVEsS0FBSyxJQUFJLEdBQUssUUFBUSxLQUFLLE9BQU8sTUFBTSxRQUFRLENBQUMsQ0FBQyxDQUFDLENBQUM7QUFBQSxVQUNuRTtBQUFBLFFBQ0Y7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFTyxZQUFrQjtBQUN2QixXQUFLLE1BQU0sa0JBQWtCO0FBQzdCLFdBQUssTUFBTSxLQUFLLFFBQVEsRUFBRSxRQUFRLEtBQUssQ0FBQztBQUN4QyxXQUFLLGVBQWUsVUFBVSxJQUFJLFFBQVE7QUFDMUMsV0FBSyxVQUFVLE1BQU0sVUFBVTtBQUMvQixXQUFLLFNBQVM7QUFDZCxXQUFLLFFBQVE7QUFDYixXQUFLLFlBQVksR0FBRyxDQUFDLEtBQUssU0FBUyxpQkFBaUI7QUFDcEQsV0FBSyxhQUFhO0FBQUEsSUFDcEI7QUFBQSxJQUVRLG9CQUFtQztBQUN6QyxhQUFPLFNBQVMsS0FBSyxJQUFJLEtBQUssY0FBYyxTQUFTLFNBQVMsQ0FBQyxDQUFDO0FBQUEsSUFDbEU7QUFBQSxJQUVRLFlBQVksT0FBZSxhQUE0QjtBQUM3RCxXQUFLLGVBQWUsS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLE9BQU8sU0FBUyxTQUFTLENBQUMsQ0FBQztBQUNwRSxZQUFNLElBQUksS0FBSyxrQkFBa0I7QUFDakMsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyxpQkFBaUIsTUFBTTtBQUM1QixXQUFLLFlBQVk7QUFDakIsV0FBSyxTQUFTLEVBQUU7QUFDaEIsV0FBSyxPQUFPLEVBQUU7QUFJZCxVQUFJLEtBQUssaUJBQWlCLEdBQUc7QUFDM0IsYUFBSyxRQUFRO0FBQ2IsYUFBSyxRQUFRO0FBQUEsTUFDZixPQUFPO0FBQ0wsYUFBSyxRQUFRO0FBQ2IsYUFBSyxRQUFRO0FBQUEsTUFDZjtBQUVBLFdBQUssYUFBYSxRQUFRLE9BQU8sS0FBSyxJQUFJO0FBQzFDLFdBQUssaUJBQWlCLEtBQUs7QUFDM0IsV0FBSyxPQUFPLGlCQUFpQjtBQUU3QixVQUFJLGVBQWUsS0FBSyxpQkFBaUIsR0FBRztBQUMxQyxhQUFLLGlCQUFpQjtBQUN0QixhQUFLLG9CQUFvQjtBQUN6QixhQUFLLGVBQWU7QUFBQSxNQUN0QixPQUFPO0FBQ0wsYUFBSyxpQkFBaUI7QUFDdEIsYUFBSyxjQUFjLFVBQVUsT0FBTyxTQUFTO0FBQzdDLGFBQUssd0JBQXdCO0FBQzdCLFlBQUksRUFBRSxhQUFhLENBQUMsS0FBSyxTQUFTLGFBQWEsU0FBUyxFQUFFLFNBQVMsR0FBRztBQUNwRSxlQUFLLFlBQVksRUFBRSxTQUFTO0FBQUEsUUFDOUI7QUFBQSxNQUNGO0FBRUEsV0FBSyxTQUFTO0FBQUEsSUFDaEI7QUFBQSxJQUVPLFFBQVEsUUFBbUIsTUFBNEI7QUFDNUQsWUFBTSxjQUFjLEtBQUssV0FBVztBQUNwQyxVQUFJLFdBQVcsSUFBSyxNQUFLLFFBQVE7QUFBQSxVQUM1QixNQUFLLFFBQVE7QUFFbEIsV0FBSyxpQkFBaUIsV0FBVztBQUNqQyxXQUFLLHlCQUF5QjtBQUM5QixXQUFLLFNBQVM7QUFBQSxJQUNoQjtBQUFBLElBRU8sUUFBUSxVQUF3QjtBQUNyQyxZQUFNLGNBQWMsS0FBSyxXQUFXO0FBQ3BDLFdBQUssT0FBTyxLQUFLLElBQUksS0FBSyxLQUFLLElBQUksR0FBSyxPQUFPLFNBQVMsUUFBUSxDQUFDLENBQUMsQ0FBQyxDQUFDO0FBQ3BFLFdBQUssYUFBYSxRQUFRLE9BQU8sS0FBSyxJQUFJO0FBRTFDLFdBQUssaUJBQWlCLFdBQVc7QUFDakMsV0FBSyx5QkFBeUI7QUFDOUIsV0FBSyxTQUFTO0FBQUEsSUFDaEI7QUFBQSxJQUVRLGlCQUFpQixhQUE0QjtBQUNuRCxZQUFNLElBQUksS0FBSyxrQkFBa0I7QUFDakMsV0FBSyxhQUFhLGNBQWMsR0FBRyxLQUFLLE9BQU8sS0FBSyxPQUFPLEtBQUssTUFBTSxLQUFLLE1BQU07QUFFakYsVUFBSSxLQUFLLFdBQVcsV0FBVyxDQUFDLGFBQWE7QUFDM0MsYUFBSyxPQUFPLGtCQUFrQjtBQUM5QixZQUFJLEtBQUssV0FBVyxXQUFXO0FBQzdCLGVBQUssTUFBTSxLQUFLLFFBQVEsRUFBRSxRQUFRLEtBQUssQ0FBQztBQUFBLFFBQzFDO0FBQUEsTUFDRixXQUFXLENBQUMsS0FBSyxXQUFXLFdBQVcsS0FBSyxXQUFXLFdBQVcsb0JBQW9CLGFBQWE7QUFDakcsYUFBSyxPQUFPLG1CQUFtQixhQUFhO0FBQzVDLFlBQUksS0FBSyxXQUFXLFdBQVc7QUFDN0IsZUFBSyxNQUFNLEtBQUssU0FBUyxFQUFFLFFBQVEsSUFBSSxDQUFDO0FBQUEsUUFDMUM7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsMEJBQWdDO0FBQ3RDLFVBQUksS0FBSyxXQUFXLGFBQWEsS0FBSyxZQUFhO0FBRW5ELFdBQUssYUFBYTtBQUNsQixZQUFNLFFBQVEsS0FBSyxJQUFJLElBQUksS0FBSyxNQUFNLEtBQUssV0FBVyxrQkFBa0IsQ0FBQyxDQUFDO0FBQzFFLFdBQUssU0FBUztBQUNkLFdBQUssTUFBTSxLQUFLLFNBQVMsRUFBRSxRQUFRLE1BQU0sUUFBUSxLQUFLLENBQUM7QUFFdkQsWUFBTSxJQUFJLEtBQUssa0JBQWtCO0FBQ2pDLFVBQUksS0FBSyxhQUFhLEVBQUUsZUFBZTtBQUNyQyxhQUFLLGdCQUFnQjtBQUFBLE1BQ3ZCO0FBQ0EsV0FBSyxTQUFTO0FBQUEsSUFDaEI7QUFBQSxJQUVRLGtCQUF3QjtBQUM5QixZQUFNLElBQUksS0FBSyxrQkFBa0I7QUFDakMsV0FBSyxNQUFNLEtBQUssV0FBVyxFQUFFLFFBQVEsS0FBSyxDQUFDO0FBRTNDLFdBQUssU0FBUyxZQUFZLEtBQUssSUFBSSxLQUFLLFNBQVMsV0FBVyxLQUFLLEtBQUs7QUFDdEUsV0FBSyxTQUFTLGlCQUFpQixLQUFLO0FBQUEsUUFDbEMsS0FBSyxTQUFTO0FBQUEsUUFDZCxLQUFLLElBQUksU0FBUyxRQUFRLEVBQUUsU0FBUyxDQUFDO0FBQUEsTUFDeEM7QUFDQSxXQUFLLFVBQVUsbUJBQW1CLEtBQUssUUFBUTtBQUUvQyxZQUFNLFVBQVUsS0FBSyxnQkFBZ0IsU0FBUyxTQUFTO0FBQ3ZELFdBQUssU0FBUyxVQUFVLFlBQVk7QUFFcEMsWUFBTSxRQUFRLFNBQVMsZUFBZSxlQUFlO0FBQ3JELFlBQU0sUUFBUSxTQUFTLGVBQWUsZUFBZTtBQUNyRCxZQUFNLE9BQU8sU0FBUyxlQUFlLGNBQWM7QUFDbkQsWUFBTSxVQUFVLFNBQVMsZUFBZSxrQkFBa0I7QUFDMUQsWUFBTSxRQUFRLFNBQVMsZUFBZSxZQUFZO0FBQ2xELFlBQU0sUUFBUSxTQUFTLGVBQWUsWUFBWTtBQUVsRCxZQUFNLGNBQWMsSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLFdBQVcsUUFBUSxlQUFlLEVBQUUsUUFBUSxDQUFDLENBQUM7QUFDdkYsWUFBTSxjQUFjLElBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxXQUFXLFFBQVEsZUFBZSxFQUFFLFFBQVEsQ0FBQyxDQUFDO0FBRXZGLFVBQUksU0FBUztBQUNYLGNBQU0sY0FBYztBQUNwQixjQUFNLGNBQWM7QUFDcEIsYUFBSyxjQUFjLDRIQUE0SCxLQUFLLEtBQUs7QUFDekosZ0JBQVEsY0FBYztBQUFBLE1BQ3hCLE9BQU87QUFDTCxjQUFNLGNBQWMsV0FBVyxFQUFFLE1BQU07QUFDdkMsY0FBTSxjQUFjO0FBQ3BCLGFBQUssY0FBYywwRUFBMEUsU0FBUyxLQUFLLGVBQWUsQ0FBQyxFQUFFLElBQUksV0FBTSxTQUFTLEtBQUssZUFBZSxDQUFDLEVBQUUsUUFBUTtBQUMvSyxnQkFBUSxjQUFjLGlCQUFpQixFQUFFLFNBQVMsQ0FBQztBQUFBLE1BQ3JEO0FBRUEsV0FBSyxVQUFVLFNBQVM7QUFBQSxJQUMxQjtBQUFBLElBRVEsWUFBWSxXQUF5QjtBQUMzQyxZQUFNLE9BQWlDLGVBQWUsU0FBUztBQUMvRCxVQUFJLENBQUMsS0FBTTtBQUVYLFVBQUksQ0FBQyxLQUFLLFNBQVMsYUFBYSxTQUFTLFNBQVMsR0FBRztBQUNuRCxhQUFLLFNBQVMsYUFBYSxLQUFLLFNBQVM7QUFDekMsYUFBSyxVQUFVLG1CQUFtQixLQUFLLFFBQVE7QUFBQSxNQUNqRDtBQUVBLGVBQVMsZUFBZSxlQUFlLEVBQUcsY0FBYyxLQUFLO0FBQzdELGVBQVMsZUFBZSxlQUFlLEVBQUcsY0FBYyxLQUFLO0FBQzdELGVBQVMsZUFBZSxjQUFjLEVBQUcsY0FBYyxLQUFLO0FBQzVELGVBQVMsZUFBZSxhQUFhLEVBQUcsY0FBYyw0QkFBcUIsS0FBSyxHQUFHO0FBQ25GLFdBQUssVUFBVSxTQUFTO0FBQUEsSUFDMUI7QUFBQSxJQUVRLFVBQVUsT0FBaUQ7QUFDakUsV0FBSyxjQUFjO0FBQ25CLFdBQUssZUFBZSxVQUFVLE9BQU8sV0FBVyxVQUFVLFNBQVM7QUFDbkUsV0FBSyxnQkFBZ0IsVUFBVSxPQUFPLFdBQVcsVUFBVSxVQUFVO0FBQ3JFLFdBQUssZUFBZSxVQUFVLE9BQU8sV0FBVyxVQUFVLFNBQVM7QUFBQSxJQUNyRTtBQUFBLElBRU8sYUFBbUI7QUFDeEIsV0FBSyxjQUFjO0FBQ25CLFdBQUssZUFBZSxVQUFVLE9BQU8sU0FBUztBQUM5QyxXQUFLLGdCQUFnQixVQUFVLE9BQU8sU0FBUztBQUMvQyxXQUFLLGVBQWUsVUFBVSxPQUFPLFNBQVM7QUFBQSxJQUNoRDtBQUFBLElBRVEsaUJBQXVCO0FBQzdCLFVBQUksQ0FBQyxLQUFLLGdCQUFnQjtBQUN4QixhQUFLLGNBQWMsVUFBVSxPQUFPLFNBQVM7QUFDN0MsYUFBSyx3QkFBd0I7QUFDN0I7QUFBQSxNQUNGO0FBQ0EsWUFBTSxPQUFPLEtBQUssY0FBYyxLQUFLLGlCQUFpQjtBQUN0RCxVQUFJLENBQUMsTUFBTTtBQUNULGFBQUssYUFBYTtBQUNsQjtBQUFBLE1BQ0Y7QUFDQSxXQUFLLGNBQWMsVUFBVSxJQUFJLFNBQVM7QUFDMUMsV0FBSyxhQUFhLGNBQWMsK0JBQTRCLEtBQUssb0JBQW9CLENBQUMsT0FBTyxLQUFLLGNBQWMsTUFBTTtBQUN0SCxXQUFLLFdBQVcsY0FBYyxLQUFLO0FBQ25DLFdBQUssVUFBVSxjQUFjLEtBQUs7QUFFbEMsWUFBTSxRQUFRLENBQUMsS0FBSyxpQkFBaUIsS0FBSyxjQUFjO0FBQ3hELFdBQUssYUFBYSxXQUFXLENBQUM7QUFDOUIsV0FBSyxhQUFhLE1BQU0sVUFBVSxRQUFRLE1BQU07QUFDaEQsV0FBSyxhQUFhLGNBQWMsUUFDNUIsS0FBSyxzQkFBc0IsS0FBSyxjQUFjLFNBQVMsSUFDckQsWUFDQSxnQkFDRjtBQUVKLFdBQUssd0JBQXdCO0FBQzdCLFVBQUksS0FBSyxvQkFBb0IsU0FBUyxLQUFLLG9CQUFvQixRQUFRO0FBQ3JFLGlCQUFTLGVBQWUsZUFBZSxFQUFHLFVBQVUsSUFBSSxlQUFlO0FBQ3ZFLGlCQUFTLGVBQWUsZUFBZSxFQUFHLFVBQVUsSUFBSSxlQUFlO0FBQUEsTUFDekUsV0FBVyxLQUFLLG9CQUFvQixRQUFRO0FBQzFDLGlCQUFTLGVBQWUsbUJBQW1CLEVBQUcsVUFBVSxJQUFJLGVBQWU7QUFBQSxNQUM3RTtBQUFBLElBQ0Y7QUFBQSxJQUVRLDBCQUFnQztBQUN0QyxlQUFTLGVBQWUsZUFBZSxHQUFHLFVBQVUsT0FBTyxlQUFlO0FBQzFFLGVBQVMsZUFBZSxlQUFlLEdBQUcsVUFBVSxPQUFPLGVBQWU7QUFDMUUsZUFBUyxlQUFlLG1CQUFtQixHQUFHLFVBQVUsT0FBTyxlQUFlO0FBQUEsSUFDaEY7QUFBQSxJQUVRLDJCQUFpQztBQUN2QyxVQUFJLENBQUMsS0FBSyxlQUFnQjtBQUMxQixZQUFNLE9BQU8sS0FBSyxjQUFjLEtBQUssaUJBQWlCO0FBQ3RELFVBQUksTUFBTSxpQkFBaUIsS0FBSyxjQUFjLEdBQUc7QUFDL0MsWUFBSSxLQUFLLHNCQUFzQixHQUFHO0FBRWhDLGVBQUssb0JBQW9CO0FBQUEsUUFDM0I7QUFDQSxhQUFLLGVBQWU7QUFBQSxNQUN0QjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGtCQUF3QjtBQUM5QixVQUFJLENBQUMsS0FBSyxlQUFnQjtBQUMxQixZQUFNLE9BQU8sS0FBSyxjQUFjLEtBQUssaUJBQWlCO0FBQ3RELFVBQUksTUFBTSxpQkFBaUIsQ0FBQyxLQUFLLGNBQWMsRUFBRztBQUVsRCxXQUFLLHFCQUFxQjtBQUMxQixVQUFJLEtBQUsscUJBQXFCLEtBQUssY0FBYyxRQUFRO0FBQ3ZELGFBQUssYUFBYTtBQUFBLE1BQ3BCLE9BQU87QUFDTCxhQUFLLGVBQWU7QUFBQSxNQUN0QjtBQUFBLElBQ0Y7QUFBQSxJQUVPLGVBQXFCO0FBQzFCLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssU0FBUyxvQkFBb0I7QUFDbEMsV0FBSyxVQUFVLG1CQUFtQixLQUFLLFFBQVE7QUFDL0MsV0FBSyxjQUFjLFVBQVUsT0FBTyxTQUFTO0FBQzdDLFdBQUssd0JBQXdCO0FBQUEsSUFDL0I7QUFBQSxJQUVRLFdBQWlCO0FBQ3ZCLFlBQU0sSUFBSSxLQUFLLGtCQUFrQjtBQUNqQyxZQUFNLEtBQUssS0FBSztBQUdoQixXQUFLLGFBQWEsY0FBYyxJQUFJLEVBQUUsTUFBTSxLQUFLLEVBQUUsS0FBSyxRQUFRLG9CQUFvQixFQUFFLENBQUM7QUFDdkYsV0FBSyxlQUFlLGNBQWMsR0FBRyxLQUFLLFNBQVMsTUFBTSxFQUFFLGFBQWE7QUFDeEUsV0FBSyxrQkFBa0IsTUFBTSxRQUFRLEdBQUcsS0FBSyxJQUFJLEtBQU0sS0FBSyxZQUFZLEVBQUUsZ0JBQWlCLEdBQUcsQ0FBQztBQUMvRixXQUFLLFdBQVcsY0FBYyxPQUFPLEtBQUssS0FBSztBQUUvQyxXQUFLLGdCQUFnQixjQUNuQixLQUFLLFNBQVMsSUFBSSxZQUFZLEtBQUssT0FBTyxRQUFRLENBQUMsQ0FBQyxzQkFBVTtBQUNoRSxXQUFLLGdCQUFnQixVQUFVLE9BQU8sU0FBUyxLQUFLLFVBQVUsSUFBSztBQUduRSxXQUFLLE1BQU0sY0FBYyxpQkFBVSxHQUFHLFFBQVEsaUJBQWlCLFFBQVEsQ0FBQyxDQUFDO0FBQ3pFLFdBQUssTUFBTSxjQUFjLGlCQUFVLEdBQUcsUUFBUSxpQkFBaUIsUUFBUSxDQUFDLENBQUM7QUFHekUsZUFBUyxpQkFBb0Msd0NBQXdDLEVBQUUsUUFBUSxDQUFDLE1BQU07QUFDcEcsVUFBRSxVQUFVLE9BQU8sVUFBVSxFQUFFLFFBQVEsU0FBUyxLQUFLLEtBQUs7QUFBQSxNQUM1RCxDQUFDO0FBQ0QsZUFBUyxpQkFBb0Msd0NBQXdDLEVBQUUsUUFBUSxDQUFDLE1BQU07QUFDcEcsVUFBRSxVQUFVLE9BQU8sVUFBVSxFQUFFLFFBQVEsU0FBUyxLQUFLLEtBQUs7QUFBQSxNQUM1RCxDQUFDO0FBR0QsV0FBSyxRQUFRLGNBQWMsR0FBRyxHQUFHLFFBQVEsZUFBZSxrQkFBUSxHQUFHLFFBQVEsY0FBYztBQUN6RixXQUFLLFFBQVEsY0FBYyxHQUFHLEdBQUcsUUFBUSxlQUFlLGtCQUFRLEdBQUcsUUFBUSxjQUFjO0FBRXpGLFVBQUksR0FBRyxRQUFRLFdBQVc7QUFDeEIsYUFBSyxRQUFRLGNBQWMsSUFBSSxHQUFHLFFBQVEsZUFBZTtBQUN6RCxhQUFLLFFBQVEsWUFBWTtBQUFBLE1BQzNCLE9BQU87QUFDTCxhQUFLLFFBQVEsY0FBYztBQUMzQixhQUFLLFFBQVEsWUFBWTtBQUFBLE1BQzNCO0FBRUEsVUFBSSxHQUFHLFFBQVEsV0FBVztBQUN4QixhQUFLLFFBQVEsY0FBYyxJQUFJLEdBQUcsUUFBUSxlQUFlO0FBQ3pELGFBQUssUUFBUSxZQUFZO0FBQUEsTUFDM0IsT0FBTztBQUNMLGFBQUssUUFBUSxjQUFjO0FBQzNCLGFBQUssUUFBUSxZQUFZO0FBQUEsTUFDM0I7QUFHQSxXQUFLLFlBQVksY0FBYyxLQUFLLEtBQUssUUFBUSxDQUFDO0FBQ2xELFdBQUssZUFBZSxjQUNsQixLQUFLLFNBQVMsSUFDVixnQkFBZ0IsR0FBRyxlQUFlLFFBQVEsQ0FBQyxDQUFDLDJCQUM1QyxnQkFBZ0IsR0FBRyxlQUFlLFFBQVEsQ0FBQyxDQUFDO0FBRWxELFlBQU0sT0FBTztBQUNiLFlBQU0sT0FBTztBQUNiLFlBQU0sUUFBUSxDQUFDLE1BQWMsS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLE1BQU8sSUFBSSxTQUFTLE9BQU8sUUFBUyxHQUFHLENBQUM7QUFFMUYsWUFBTSxNQUFNLEdBQUcsUUFBUTtBQUN2QixZQUFNLE1BQU0sR0FBRyxRQUFRO0FBQ3ZCLFlBQU0sZUFBZSxLQUFLLElBQUksS0FBSyxNQUFNLEtBQUssTUFBTTtBQUVwRCxXQUFLLGNBQWMsTUFBTSxPQUFPLEdBQUcsTUFBTSxHQUFHLENBQUM7QUFDN0MsV0FBSyxjQUFjLE1BQU0sUUFBUSxHQUFHLEtBQUssSUFBSSxHQUFHLE1BQU0sWUFBWSxJQUFJLE1BQU0sR0FBRyxDQUFDLENBQUM7QUFFakYsVUFBSSxLQUFLLFNBQVMsR0FBRztBQUNuQixhQUFLLGlCQUFpQixNQUFNLE9BQU8sR0FBRyxNQUFNLFlBQVksQ0FBQztBQUN6RCxhQUFLLGlCQUFpQixNQUFNLFFBQVEsR0FBRyxLQUFLLElBQUksR0FBRyxNQUFNLEdBQUcsSUFBSSxNQUFNLFlBQVksQ0FBQyxDQUFDO0FBQUEsTUFDdEYsT0FBTztBQUNMLGFBQUssaUJBQWlCLE1BQU0sUUFBUTtBQUFBLE1BQ3RDO0FBRUEsV0FBSyxpQkFBaUIsTUFBTSxPQUFPLEdBQUcsTUFBTSxLQUFLLElBQUksQ0FBQztBQUN0RCxXQUFLLGdCQUFnQixjQUFjLFlBQVksSUFBSSxRQUFRLENBQUMsQ0FBQyxXQUFNLGFBQWEsUUFBUSxDQUFDLENBQUM7QUFHMUYsV0FBSyxjQUFjLGNBQWMsR0FBRztBQUNwQyxXQUFLLGFBQWEsY0FBYyxHQUFHO0FBQ25DLFdBQUssZUFBZSxZQUFZO0FBQ2hDLFVBQUksR0FBRyxXQUFXLG9CQUFvQixHQUFHLFdBQVcsd0JBQXdCO0FBQzFFLGFBQUssZUFBZSxVQUFVLElBQUksUUFBUTtBQUFBLE1BQzVDLFdBQVcsQ0FBQyxHQUFHLFNBQVM7QUFDdEIsYUFBSyxlQUFlLFVBQVUsSUFBSSxNQUFNO0FBQUEsTUFDMUM7QUFFQSxXQUFLLFdBQVc7QUFBQSxJQUNsQjtBQUFBLElBRVEsYUFBbUI7QUFDekIsWUFBTSxJQUFJLEtBQUssa0JBQWtCO0FBQ2pDLG1CQUFhLEtBQUssUUFBUSxFQUFFLFNBQVMsS0FBSyxXQUFXLFNBQVMsS0FBSyxXQUFXLFNBQVMsS0FBSyxVQUFVO0FBQ3RHLG1CQUFhLEtBQUssUUFBUSxFQUFFLFNBQVMsS0FBSyxXQUFXLFNBQVMsS0FBSyxXQUFXLFNBQVMsS0FBSyxVQUFVO0FBQUEsSUFDeEc7QUFBQSxJQUVRLGVBQXFCO0FBQzNCLFdBQUssT0FBTyxPQUFPO0FBQ25CLFlBQU0sT0FBTyxLQUFLLFdBQVcsS0FBSyxTQUFTLHNCQUFzQixFQUFFLFNBQVMsS0FBSztBQUNqRixZQUFNLFFBQ0osS0FBSyxXQUFXLFVBQ1osS0FDQSxLQUFLLGdCQUNMLEtBQUssY0FBYyxzQkFBc0IsRUFBRSxTQUFTLEtBQ3BEO0FBQ04sV0FBSyxPQUFPLFVBQVUsTUFBTSxLQUFLO0FBQ2pDLFdBQUssV0FBVztBQUFBLElBQ2xCO0FBQUEsSUFFUSxlQUFlLElBQWtCO0FBQ3ZDLFlBQU0sWUFBWSxLQUFLLElBQUksS0FBSyxLQUFLLElBQUksR0FBRyxFQUFFLENBQUM7QUFDL0MsV0FBSyxjQUFjO0FBRW5CLFVBQUksS0FBSyxhQUFhLEdBQUc7QUFDdkIsYUFBSyxjQUFjO0FBQ25CLFlBQUksS0FBSyxjQUFjLEdBQUc7QUFDeEIsZUFBSyxjQUFjLFVBQVUsT0FBTyxTQUFTO0FBQUEsUUFDL0M7QUFBQSxNQUNGO0FBRUEsWUFBTSxJQUFJLEtBQUssa0JBQWtCO0FBR2pDLFVBQUksS0FBSyxXQUFXLGFBQWEsQ0FBQyxLQUFLLFVBQVUsQ0FBQyxLQUFLLGFBQWE7QUFDbEUsYUFBSyxrQkFBa0I7QUFFdkIsaUJBQVMsSUFBSSxHQUFHLElBQUksRUFBRSxhQUFhLFFBQVEsS0FBSztBQUM5QyxnQkFBTSxLQUFLLEVBQUUsYUFBYSxDQUFDO0FBQzNCLGNBQUksQ0FBQyxLQUFLLGlCQUFpQixJQUFJLENBQUMsS0FBSyxLQUFLLGtCQUFrQixHQUFHLGFBQWE7QUFDMUUsaUJBQUssaUJBQWlCLElBQUksQ0FBQztBQUMzQixpQkFBSyxtQkFBbUIsR0FBRyx1QkFBdUIsR0FBRyxPQUFPLEdBQUcsVUFBVSxHQUFHLFdBQVc7QUFBQSxVQUN6RjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBRUEsWUFBTSxjQUFjLEtBQUssV0FBVztBQUNwQyxVQUFJLENBQUMsS0FBSyxVQUFVLENBQUMsS0FBSyxhQUFhO0FBQ3JDLGFBQUssT0FBTyxPQUFPLFdBQVcsYUFBYSxjQUFjLE9BQU8sS0FBSyxVQUFVO0FBQUEsTUFDakY7QUFFQSxXQUFLLE9BQU8sT0FBTyxHQUFHLGNBQWMsT0FBTyxLQUFLLFlBQVksV0FBVztBQUN2RSxVQUFJLENBQUMsYUFBYTtBQUNoQixhQUFLLFdBQVc7QUFBQSxNQUNsQjtBQUFBLElBQ0Y7QUFBQSxJQUVRLG1CQUNOLFdBQ0EsT0FDQSxVQUNBLGFBQ007QUFDTixXQUFLLFNBQVM7QUFDZCxXQUFLLGlCQUFpQixJQUFJO0FBRTFCLFdBQUssTUFBTSxLQUFLLFNBQVMsRUFBRSxRQUFRLElBQUksQ0FBQztBQUN4QyxXQUFLLE1BQU0sS0FBSyxTQUFTLEVBQUUsUUFBUSxLQUFLLENBQUM7QUFHekMsV0FBSyxPQUFPO0FBQUEsUUFDVixLQUFLLFdBQVcsVUFBVSxrQkFBa0I7QUFBQSxNQUM5QztBQUdBLFdBQUssY0FBYyxjQUFjLGdCQUFNLEtBQUssV0FBTSxRQUFRO0FBQzFELFdBQUssY0FBYyxVQUFVLElBQUksU0FBUztBQUMxQyxXQUFLLGFBQWE7QUFHbEIsVUFBSSxDQUFDLEtBQUssU0FBUyxhQUFhLFNBQVMsa0JBQWtCLEdBQUc7QUFDNUQsYUFBSyxTQUFTLGFBQWEsS0FBSyxrQkFBa0I7QUFDbEQsYUFBSyxVQUFVLG1CQUFtQixLQUFLLFFBQVE7QUFDL0MsaUJBQVMsZUFBZSxlQUFlLEVBQUcsY0FBYztBQUN4RCxpQkFBUyxlQUFlLGVBQWUsRUFBRyxjQUFjO0FBQ3hELGlCQUFTLGVBQWUsY0FBYyxFQUFHLGNBQWMsR0FBRyxRQUFRLElBQUksV0FBVztBQUNqRixpQkFBUyxlQUFlLGFBQWEsRUFBRyxjQUN0QztBQUNGLGFBQUssVUFBVSxTQUFTO0FBQUEsTUFDMUI7QUFFQSxXQUFLLFNBQVM7QUFBQSxJQUNoQjtBQUFBLElBRVEsS0FBSyxJQUFrQjtBQUM3QixZQUFNLE1BQU0sS0FBSyxLQUFLLGlCQUFpQjtBQUN2QyxXQUFLLGdCQUFnQjtBQUNyQixXQUFLLGVBQWUsRUFBRTtBQUN0QixXQUFLLFFBQVEsc0JBQXNCLENBQUMsV0FBVyxLQUFLLEtBQUssTUFBTSxDQUFDO0FBQUEsSUFDbEU7QUFBQSxJQUVRLHVCQUE2QjtBQUNuQyxZQUFNLE9BQU87QUFDYixhQUFPLE9BQU87QUFBQSxRQUNaLElBQUksUUFBUTtBQUNWLGdCQUFNLElBQUksS0FBSyxrQkFBa0I7QUFDakMsaUJBQU87QUFBQSxZQUNMLFFBQVEsS0FBSztBQUFBLFlBQ2IsT0FBTyxLQUFLO0FBQUEsWUFDWixTQUFTLEVBQUU7QUFBQSxZQUNYLFdBQVcsS0FBSztBQUFBLFlBQ2hCLGVBQWUsRUFBRTtBQUFBLFlBQ2pCLFFBQVEsS0FBSztBQUFBLFlBQ2IsTUFBTSxLQUFLO0FBQUEsWUFDWCxPQUFPLEtBQUs7QUFBQSxZQUNaLE9BQU8sS0FBSztBQUFBLFlBQ1osYUFBYSxLQUFLLFdBQVc7QUFBQSxZQUM3QixTQUFTLEtBQUssV0FBVztBQUFBLFlBQ3pCLGNBQWMsS0FBSyxpQkFBaUIsS0FBSyxvQkFBb0I7QUFBQSxZQUM3RCxhQUFhLEtBQUs7QUFBQSxZQUNsQixPQUFPO0FBQUEsWUFDUCxRQUFRLEVBQUUsR0FBRyxLQUFLLE1BQU0sS0FBSyxPQUFPLEdBQUcsR0FBRyxHQUFHLEtBQUssVUFBVTtBQUFBLFVBQzlEO0FBQUEsUUFDRjtBQUFBLFFBQ0EsSUFBSSxTQUFpQjtBQUNuQixnQkFBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLEVBQUUsQ0FBQztBQUNsRCxnQkFBTSxLQUFLLFVBQVU7QUFDckIsbUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGlCQUFLLGVBQWUsRUFBRTtBQUFBLFVBQ3hCO0FBQUEsUUFDRjtBQUFBLFFBQ0EsUUFBUTtBQUNOLGVBQUssU0FBUztBQUFBLFFBQ2hCO0FBQUEsUUFDQSxTQUFTO0FBQ1AsZUFBSyxTQUFTO0FBQUEsUUFDaEI7QUFBQSxRQUNBLFlBQVk7QUFDVixlQUFLLFVBQVU7QUFBQSxRQUNqQjtBQUFBLFFBQ0EsUUFBUSxRQUFtQixNQUFzQjtBQUMvQyxlQUFLLFFBQVEsUUFBUSxJQUFJO0FBQUEsUUFDM0I7QUFBQSxRQUNBLFFBQVEsTUFBYztBQUNwQixlQUFLLFFBQVEsSUFBSTtBQUFBLFFBQ25CO0FBQUEsUUFDQSxlQUFlO0FBQ2IsZUFBSyxXQUFXO0FBQUEsUUFDbEI7QUFBQSxRQUNBLGVBQWU7QUFDYixlQUFLLGFBQWE7QUFBQSxRQUNwQjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLFNBQU8saUJBQWlCLG9CQUFvQixNQUFNO0FBQ2hELFFBQUkseUJBQXlCO0FBQUEsRUFDL0IsQ0FBQzsiLAogICJuYW1lcyI6IFsibGFwdG9wcyIsICJjb2ZmZWUiXQp9Cg==
