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
  var AtlasAudio = class {
    manager;
    bgmLoaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.55,
        muteStorageKey: "columbian_atlas_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async init() {
      try {
        const res = await this.manager.load({
          theme: "assets/audio/atlas_theme.mp3"
        });
        this.bgmLoaded = res.loaded.includes("theme");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndPlayBgm() {
      this.manager.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("theme", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    toggleMute() {
      this.manager.unlock();
      const muted = this.manager.toggleMute();
      if (!muted && this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("theme", { loop: true, volume: 0.34, fadeMs: 600 });
      }
      return muted;
    }
    isMuted() {
      return this.manager.isMuted();
    }
    play(kind) {
      if (this.manager.isMuted()) return;
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || ctx.state !== "running") return;
      const now = ctx.currentTime;
      switch (kind) {
        case "select":
          this.tone(ctx, bus, 520, 640, 0.08, "triangle", 0.16, now);
          break;
        case "launch":
          this.tone(ctx, bus, 330, 495, 0.14, "triangle", 0.18, now);
          this.tone(ctx, bus, 495, 660, 0.16, "sine", 0.14, now + 0.07);
          break;
        case "arrive":
          this.tone(ctx, bus, 440, 440, 0.12, "triangle", 0.16, now);
          this.tone(ctx, bus, 554.37, 554.37, 0.14, "triangle", 0.16, now + 0.08);
          this.tone(ctx, bus, 659.25, 659.25, 0.22, "sine", 0.18, now + 0.16);
          break;
        case "remix":
          this.tone(ctx, bus, 523.25, 523.25, 0.11, "triangle", 0.18, now);
          this.tone(ctx, bus, 659.25, 659.25, 0.11, "triangle", 0.18, now + 0.08);
          this.tone(ctx, bus, 783.99, 783.99, 0.12, "triangle", 0.18, now + 0.16);
          this.tone(ctx, bus, 1046.5, 1046.5, 0.28, "sine", 0.2, now + 0.24);
          break;
        case "mission":
          this.tone(ctx, bus, 392, 392, 0.12, "triangle", 0.2, now);
          this.tone(ctx, bus, 493.88, 493.88, 0.12, "triangle", 0.2, now + 0.1);
          this.tone(ctx, bus, 587.33, 587.33, 0.14, "triangle", 0.2, now + 0.2);
          this.tone(ctx, bus, 783.99, 783.99, 0.36, "sine", 0.22, now + 0.31);
          break;
        case "warning":
          this.tone(ctx, bus, 293.66, 246.94, 0.22, "sine", 0.18, now);
          this.tone(ctx, bus, 220, 196, 0.28, "triangle", 0.16, now + 0.18);
          break;
        case "page":
          this.tone(ctx, bus, 420, 320, 0.07, "sine", 0.1, now);
          break;
      }
    }
    tone(ctx, bus, freqStart, freqEnd, duration, type, volume, startTime) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, startTime);
      if (freqStart !== freqEnd) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), startTime + duration);
      }
      gain.gain.setValueAtTime(1e-4, startTime);
      gain.gain.linearRampToValueAtTime(volume, startTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(1e-4, startTime + duration);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.02);
    }
  };

  // src/data/items.ts
  var ITEMS = {
    potatoes: {
      id: "potatoes",
      name: "Potatoes",
      origin: "west",
      originLabel: "New World",
      category: "crop",
      color: "#C9975B",
      accentColor: "#7B5326",
      caloricValue: 36,
      ecologicalLoad: 12,
      shortTag: "+36 Cal \xB7 Tuber",
      description: "Andean highland tuber that yields 3x more calories per acre than wheat in cool European soils."
    },
    maize: {
      id: "maize",
      name: "Maize",
      origin: "west",
      originLabel: "New World",
      category: "crop",
      color: "#E5B93E",
      accentColor: "#9C7212",
      caloricValue: 30,
      ecologicalLoad: 8,
      shortTag: "+30 Cal \xB7 Grain",
      description: "Versatile Mesoamerican corn that thrives in uplands where rice and wheat struggle."
    },
    tomatoes: {
      id: "tomatoes",
      name: "Tomatoes",
      origin: "west",
      originLabel: "New World",
      category: "crop",
      color: "#D6453A",
      accentColor: "#8B231B",
      caloricValue: 16,
      ecologicalLoad: 2,
      shortTag: "+16 Cal \xB7 Remix",
      description: "Mesoamerican fruit that diversified Mediterranean diets and created iconic Italian sauces."
    },
    chili_peppers: {
      id: "chili_peppers",
      name: "Chili Peppers",
      origin: "west",
      originLabel: "New World",
      category: "crop",
      color: "#C82B2B",
      accentColor: "#6F1414",
      caloricValue: 12,
      ecologicalLoad: 2,
      shortTag: "+12 Cal \xB7 Spice",
      description: "Vitamin-rich spicy pods that transformed cuisines across Thailand, India, Sichuan, and West Africa."
    },
    cassava: {
      id: "cassava",
      name: "Cassava",
      origin: "west",
      originLabel: "New World",
      category: "crop",
      color: "#B89B74",
      accentColor: "#695338",
      caloricValue: 34,
      ecologicalLoad: 6,
      shortTag: "+34 Cal \xB7 Hardy",
      description: "Drought-resilient South American root that became a lifesaving staple across tropical Africa and Asia."
    },
    cacao: {
      id: "cacao",
      name: "Cacao",
      origin: "west",
      originLabel: "New World",
      category: "crop",
      color: "#734227",
      accentColor: "#422211",
      caloricValue: 14,
      ecologicalLoad: 5,
      shortTag: "+14 Cal \xB7 Luxury",
      description: "Sacred Mesoamerican bean prized for ceremonial drinks and later European chocolate houses."
    },
    silver: {
      id: "silver",
      name: "Andean Silver",
      origin: "west",
      originLabel: "New World",
      category: "resource",
      color: "#A7B8C2",
      accentColor: "#526570",
      caloricValue: 18,
      ecologicalLoad: 14,
      shortTag: "Global Trade",
      description: "Mined in the Andes and shipped across the Pacific to Ming China, linking the first global economy."
    },
    horses: {
      id: "horses",
      name: "Horses",
      origin: "east",
      originLabel: "Old World",
      category: "livestock",
      color: "#9C5E36",
      accentColor: "#583118",
      caloricValue: 22,
      ecologicalLoad: 14,
      shortTag: "+22 Mobility",
      description: "Reintroduced to the Americas after 10,000 years; revolutionized Plains hunting, travel, and herding."
    },
    cattle: {
      id: "cattle",
      name: "Cattle",
      origin: "east",
      originLabel: "Old World",
      category: "livestock",
      color: "#8D6951",
      accentColor: "#4D3628",
      caloricValue: 24,
      ecologicalLoad: 16,
      shortTag: "+24 Cal \xB7 Herd",
      description: "Brought meat, milk, leather, and plowing power to the Americas, while reshaping native grasslands."
    },
    wheat: {
      id: "wheat",
      name: "Wheat",
      origin: "east",
      originLabel: "Old World",
      category: "crop",
      color: "#D8B158",
      accentColor: "#8B6B22",
      caloricValue: 24,
      ecologicalLoad: 5,
      shortTag: "+24 Cal \xB7 Balance",
      description: "Eurasian staple grain that diversified American agriculture and helped stabilize local food supplies."
    },
    sugar: {
      id: "sugar",
      name: "Sugarcane",
      origin: "east",
      originLabel: "Old World",
      category: "crop",
      color: "#84B558",
      accentColor: "#4A6E2B",
      caloricValue: 18,
      ecologicalLoad: 20,
      shortTag: "Cash Crop",
      description: "High-demand Old-World crop that expanded plantation agriculture and strained island ecosystems."
    }
  };

  // src/data/regions.ts
  var CONTINENT_SHAPES = [
    // === WESTERN HEMISPHERE (Americas) ===
    // Northern Canada / Arctic landmass (non-interactive backdrop land)
    {
      id: "arctic_na",
      hemisphere: "west",
      fill: "#C4CFA8",
      points: [
        { x: -0.66, y: -0.58 },
        { x: -0.42, y: -0.74 },
        { x: -0.1, y: -0.78 },
        { x: 0.22, y: -0.72 },
        { x: 0.34, y: -0.56 },
        { x: 0.16, y: -0.44 },
        { x: -0.25, y: -0.42 },
        { x: -0.58, y: -0.46 }
      ]
    },
    // Eastern & Plains North America
    {
      id: "north_america_poly",
      hemisphere: "west",
      regionId: "north_america",
      fill: "#8FB378",
      points: [
        { x: -0.56, y: -0.46 },
        { x: 0.16, y: -0.46 },
        { x: 0.34, y: -0.34 },
        { x: 0.24, y: -0.16 },
        { x: 0.08, y: -0.06 },
        { x: 0.02, y: 0.04 },
        { x: -0.12, y: -0.04 },
        { x: -0.34, y: -0.06 },
        { x: -0.5, y: -0.22 }
      ]
    },
    // Mesoamerica & Central Land Bridge
    {
      id: "mesoamerica_poly",
      hemisphere: "west",
      regionId: "mesoamerica",
      fill: "#C29A52",
      points: [
        { x: -0.36, y: -0.06 },
        { x: -0.1, y: -0.04 },
        { x: -0.02, y: 0.08 },
        { x: 0.06, y: 0.18 },
        { x: -0.06, y: 0.22 },
        { x: -0.22, y: 0.12 }
      ]
    },
    // Caribbean Islands (visual cluster for Mesoamerica)
    {
      id: "caribbean_poly",
      hemisphere: "west",
      regionId: "mesoamerica",
      fill: "#C29A52",
      points: [
        { x: 0.06, y: 0.04 },
        { x: 0.22, y: 0.06 },
        { x: 0.26, y: 0.12 },
        { x: 0.12, y: 0.12 }
      ]
    },
    // Andes & South America
    {
      id: "andes_poly",
      hemisphere: "west",
      regionId: "andes",
      fill: "#6E9B6D",
      points: [
        { x: 0.02, y: 0.18 },
        { x: 0.28, y: 0.2 },
        { x: 0.5, y: 0.34 },
        { x: 0.44, y: 0.52 },
        { x: 0.24, y: 0.68 },
        { x: 0.1, y: 0.8 },
        { x: -0.02, y: 0.66 },
        { x: -0.1, y: 0.44 },
        { x: -0.08, y: 0.26 }
      ]
    },
    // === EASTERN HEMISPHERE (Afro-Eurasia & Oceania) ===
    // Western Europe & Mediterranean
    {
      id: "europe_poly",
      hemisphere: "east",
      regionId: "europe",
      fill: "#7E9E72",
      points: [
        { x: -0.68, y: -0.38 },
        { x: -0.54, y: -0.6 },
        { x: -0.28, y: -0.68 },
        { x: -0.12, y: -0.52 },
        { x: -0.18, y: -0.32 },
        { x: -0.32, y: -0.26 },
        { x: -0.44, y: -0.3 },
        { x: -0.58, y: -0.24 },
        { x: -0.7, y: -0.28 }
      ]
    },
    // British Isles / Ireland
    {
      id: "ireland_britain_poly",
      hemisphere: "east",
      regionId: "europe",
      fill: "#7E9E72",
      points: [
        { x: -0.76, y: -0.5 },
        { x: -0.66, y: -0.54 },
        { x: -0.64, y: -0.44 },
        { x: -0.74, y: -0.42 }
      ]
    },
    // Northern Eurasia Steppe (backdrop land)
    {
      id: "northern_eurasia",
      hemisphere: "east",
      fill: "#C4C8A5",
      points: [
        { x: -0.26, y: -0.68 },
        { x: 0.16, y: -0.74 },
        { x: 0.58, y: -0.62 },
        { x: 0.68, y: -0.42 },
        { x: 0.28, y: -0.36 },
        { x: -0.16, y: -0.34 }
      ]
    },
    // West & Central Africa (plus Sahara/Southern Africa)
    {
      id: "west_africa_poly",
      hemisphere: "east",
      regionId: "west_africa",
      fill: "#C79B59",
      points: [
        { x: -0.66, y: -0.18 },
        { x: -0.36, y: -0.2 },
        { x: -0.16, y: -0.12 },
        { x: -0.06, y: 0.08 },
        { x: -0.18, y: 0.36 },
        { x: -0.28, y: 0.62 },
        { x: -0.42, y: 0.56 },
        { x: -0.48, y: 0.28 },
        { x: -0.66, y: 0.12 },
        { x: -0.74, y: -0.04 }
      ]
    },
    // Arabian Peninsula / Southwest Asia connector
    {
      id: "sw_asia",
      hemisphere: "east",
      fill: "#CEB482",
      points: [
        { x: -0.18, y: -0.32 },
        { x: 0.04, y: -0.34 },
        { x: 0.12, y: -0.16 },
        { x: -0.04, y: -0.06 },
        { x: -0.16, y: -0.14 }
      ]
    },
    // East Asia (Ming China, Korea, Japan)
    {
      id: "east_asia_poly",
      hemisphere: "east",
      regionId: "east_asia",
      fill: "#7FA385",
      points: [
        { x: 0.2, y: -0.4 },
        { x: 0.62, y: -0.42 },
        { x: 0.74, y: -0.22 },
        { x: 0.66, y: -0.02 },
        { x: 0.44, y: 0.02 },
        { x: 0.24, y: -0.14 }
      ]
    },
    // Japan Archipelago
    {
      id: "japan_poly",
      hemisphere: "east",
      regionId: "east_asia",
      fill: "#7FA385",
      points: [
        { x: 0.78, y: -0.3 },
        { x: 0.84, y: -0.26 },
        { x: 0.8, y: -0.14 },
        { x: 0.74, y: -0.18 }
      ]
    },
    // South & Southeast Asia (India, Thailand, Maritime SE Asia)
    {
      id: "south_se_asia_poly",
      hemisphere: "east",
      regionId: "south_se_asia",
      fill: "#89A86A",
      points: [
        { x: 0.08, y: -0.2 },
        { x: 0.28, y: -0.14 },
        { x: 0.48, y: 0 },
        { x: 0.56, y: 0.18 },
        { x: 0.42, y: 0.24 },
        { x: 0.28, y: 0.12 },
        { x: 0.18, y: 0.2 },
        { x: 0.08, y: 0.02 }
      ]
    },
    // Spice Islands & Australia/Oceania
    {
      id: "oceania_poly",
      hemisphere: "east",
      regionId: "south_se_asia",
      fill: "#B6A36D",
      points: [
        { x: 0.42, y: 0.36 },
        { x: 0.66, y: 0.36 },
        { x: 0.72, y: 0.54 },
        { x: 0.56, y: 0.64 },
        { x: 0.38, y: 0.54 }
      ]
    }
  ];
  var REGIONS = {
    north_america: {
      id: "north_america",
      name: "Eastern North America",
      shortName: "N. America",
      hemisphere: "west",
      anchor: { x: -0.16, y: -0.24 },
      baseColor: "#8FB378",
      borderColor: "#4E6B3E",
      initialPopM: 6,
      initialCalories: 100,
      nativeItems: ["maize"],
      initiallyUnlocked: false,
      climateNote: "Temperate woodlands and vast grasslands; transformed by Old-World horses and grains."
    },
    mesoamerica: {
      id: "mesoamerica",
      name: "Mesoamerica & Caribbean",
      shortName: "Mesoamerica",
      hemisphere: "west",
      anchor: { x: -0.12, y: 0.06 },
      baseColor: "#C29A52",
      borderColor: "#7A5B25",
      initialPopM: 25,
      initialCalories: 104,
      nativeItems: ["maize", "tomatoes", "chili_peppers", "cacao"],
      initiallyUnlocked: true,
      climateNote: "Cradle of maize, tomatoes, chilies, and cacao; first point of 1492 transatlantic contact."
    },
    andes: {
      id: "andes",
      name: "Andes & South America",
      shortName: "Andes",
      hemisphere: "west",
      anchor: { x: 0.16, y: 0.42 },
      baseColor: "#6E9B6D",
      borderColor: "#3B5E3B",
      initialPopM: 24,
      initialCalories: 105,
      nativeItems: ["potatoes", "cassava", "silver"],
      initiallyUnlocked: true,
      climateNote: "High-altitude terraced farms home to potatoes, Amazonian cassava, and Potosi silver."
    },
    europe: {
      id: "europe",
      name: "Western Europe",
      shortName: "W. Europe",
      hemisphere: "east",
      anchor: { x: -0.46, y: -0.42 },
      baseColor: "#7E9E72",
      borderColor: "#445E3B",
      initialPopM: 68,
      initialCalories: 96,
      nativeItems: ["wheat", "horses", "cattle"],
      initiallyUnlocked: true,
      climateNote: "Cool Atlantic & Mediterranean climates; eager for high-calorie crops to end frequent famines."
    },
    west_africa: {
      id: "west_africa",
      name: "West & Central Africa",
      shortName: "W. Africa",
      hemisphere: "east",
      anchor: { x: -0.44, y: 0.06 },
      baseColor: "#C79B59",
      borderColor: "#7E5A24",
      initialPopM: 52,
      initialCalories: 98,
      nativeItems: ["sugar"],
      initiallyUnlocked: false,
      climateNote: "Tropical savannas and forest kingdoms where drought-hardy cassava and maize reshaped diets."
    },
    south_se_asia: {
      id: "south_se_asia",
      name: "South & Southeast Asia",
      shortName: "S & SE Asia",
      hemisphere: "east",
      anchor: { x: 0.34, y: 0.08 },
      baseColor: "#89A86A",
      borderColor: "#4A6334",
      initialPopM: 128,
      initialCalories: 102,
      nativeItems: ["sugar"],
      initiallyUnlocked: false,
      climateNote: "Monsoon spice hubs from India to Thailand; chili peppers revolutionized regional cuisines."
    },
    east_asia: {
      id: "east_asia",
      name: "East Asia",
      shortName: "East Asia",
      hemisphere: "east",
      anchor: { x: 0.48, y: -0.22 },
      baseColor: "#7FA385",
      borderColor: "#406046",
      initialPopM: 135,
      initialCalories: 103,
      nativeItems: [],
      initiallyUnlocked: false,
      climateNote: "Ming China and neighbors; New-World maize, sweet potatoes, and Andean silver fueled a huge boom."
    }
  };
  var REGION_ORDER = [
    "mesoamerica",
    "andes",
    "north_america",
    "europe",
    "west_africa",
    "south_se_asia",
    "east_asia"
  ];

  // src/renderer.ts
  function hexToRgb(hex) {
    const clean = hex.replace("#", "");
    const n = parseInt(clean, 16);
    return [n >> 16 & 255, n >> 8 & 255, n & 255];
  }
  function rgbToCss(r, g, b, a = 1) {
    return a < 1 ? `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${a})` : `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
  }
  function applyStressDesaturation(hex, stress) {
    const [r, g, b] = hexToRgb(hex);
    const clamped = Math.max(0, Math.min(1, stress));
    if (clamped <= 0.01) return hex;
    const lum = r * 0.3 + g * 0.59 + b * 0.11;
    const targetR = lum * 0.96 + 10;
    const targetG = lum * 0.92 + 5;
    const targetB = lum * 0.86;
    const t = clamped * 0.82;
    return rgbToCss(
      r + (targetR - r) * t,
      g + (targetG - g) * t,
      b + (targetB - b) * t
    );
  }
  var AtlasRenderer = class {
    canvas;
    ctx;
    layout;
    animTime = 0;
    pointerPos = null;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = ctx;
      this.layout = this.computeLayout(canvas.clientWidth || 1280, canvas.clientHeight || 720);
    }
    setPointer(pos) {
      this.pointerPos = pos;
    }
    resize(width, height) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.max(1, Math.floor(width * dpr));
      this.canvas.height = Math.max(1, Math.floor(height * dpr));
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.layout = this.computeLayout(width, height);
    }
    getLayout() {
      return this.layout;
    }
    computeLayout(width, height) {
      const portrait = width < height * 0.92;
      const shortLandscape = !portrait && height < 520;
      const topPad = portrait ? 182 : shortLandscape ? 64 : 94;
      const bottomPad = portrait ? 184 : shortLandscape ? 104 : 136;
      const sidePad = portrait ? 18 : 28;
      const availW = Math.max(220, width - sidePad * 2);
      const availH = Math.max(220, height - topPad - bottomPad);
      let west;
      let east;
      if (portrait) {
        const gap = 16;
        const r = Math.min(availW * 0.45, (availH - gap) / 4.08);
        const cx = width * 0.5;
        const midY = topPad + availH * 0.5;
        west = { cx, cy: midY - r - gap * 0.5, r };
        east = { cx, cy: midY + r + gap * 0.5, r };
      } else {
        const gap = Math.min(36, availW * 0.035);
        const r = Math.min((availW - gap) / 4.06, availH * 0.47);
        const midX = width * 0.5;
        const cy = topPad + availH * 0.52;
        west = { cx: midX - r - gap * 0.5, cy, r };
        east = { cx: midX + r + gap * 0.5, cy, r };
      }
      const pinPositions = {};
      for (const id of REGION_ORDER) {
        const cfg = REGIONS[id];
        const g = cfg.hemisphere === "west" ? west : east;
        pinPositions[id] = {
          x: g.cx + cfg.anchor.x * g.r,
          y: g.cy + cfg.anchor.y * g.r
        };
      }
      const pinRadius = Math.max(15, Math.min(24, west.r * 0.115));
      return {
        width,
        height,
        portrait,
        west,
        east,
        pinPositions,
        pinRadius
      };
    }
    hitTestRegion(x, y, snap) {
      const hitR = Math.max(26, this.layout.pinRadius + 14);
      let closest = null;
      let bestDist = Infinity;
      for (const id of REGION_ORDER) {
        if (!snap.regions[id].unlocked) continue;
        const p = this.layout.pinPositions[id];
        const d = Math.hypot(x - p.x, y - p.y);
        if (d <= hitR && d < bestDist) {
          bestDist = d;
          closest = id;
        }
      }
      return closest;
    }
    render(snap, dt) {
      this.animTime += dt;
      const ctx = this.ctx;
      const { width, height, west, east } = this.layout;
      const bgGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.45,
        Math.min(width, height) * 0.1,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.78
      );
      bgGrad.addColorStop(0, "#F7F1E2");
      bgGrad.addColorStop(0.65, "#EFE5CE");
      bgGrad.addColorStop(1, "#DFCFAF");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);
      ctx.save();
      ctx.strokeStyle = "rgba(122, 95, 58, 0.25)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(10, 10, width - 20, height - 20);
      ctx.strokeStyle = "rgba(122, 95, 58, 0.12)";
      ctx.strokeRect(15, 15, width - 30, height - 30);
      ctx.restore();
      this.drawHemisphere(ctx, west, "west", "WESTERN HEMISPHERE \xB7 NEW WORLD", snap);
      this.drawHemisphere(ctx, east, "east", "EASTERN HEMISPHERE \xB7 OLD WORLD", snap);
      this.drawCompassRose(ctx);
      this.drawTradeRoutes(ctx, snap);
      if (snap.selectedSource && snap.selectedItem && this.pointerPos) {
        this.drawTargetingPreview(ctx, snap.selectedSource, this.pointerPos, snap.selectedItem);
      }
      this.drawShipments(ctx, snap);
      this.drawRegionPins(ctx, snap);
      this.drawCallouts(ctx, snap);
    }
    drawHemisphere(ctx, globe, hemisphere, label, snap) {
      const { cx, cy, r } = globe;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(43, 33, 24, 0.08)";
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      const oceanGrad = ctx.createRadialGradient(
        cx - r * 0.22,
        cy - r * 0.25,
        r * 0.1,
        cx,
        cy,
        r * 1.05
      );
      oceanGrad.addColorStop(0, "#236478");
      oceanGrad.addColorStop(0.58, "#174859");
      oceanGrad.addColorStop(1, "#0F3240");
      ctx.fillStyle = oceanGrad;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      ctx.strokeStyle = "rgba(232, 220, 192, 0.14)";
      ctx.lineWidth = 1;
      for (const lat of [-0.6, -0.3, 0, 0.3, 0.6]) {
        const y = cy + lat * r;
        ctx.beginPath();
        ctx.moveTo(cx - r, y);
        ctx.lineTo(cx + r, y);
        ctx.stroke();
      }
      for (const lon of [-0.55, -0.25, 0, 0.25, 0.55]) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, Math.abs(lon) * r + 0.5, r, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (const shape of CONTINENT_SHAPES) {
        if (shape.hemisphere !== hemisphere) continue;
        const regState = shape.regionId ? snap.regions[shape.regionId] : null;
        const isUnlocked = regState ? regState.unlocked : true;
        const stress = regState ? regState.stress : 0;
        ctx.beginPath();
        shape.points.forEach((pt, idx) => {
          const px = cx + pt.x * r;
          const py = cy + pt.y * r;
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.closePath();
        ctx.save();
        ctx.strokeStyle = "rgba(130, 198, 206, 0.28)";
        ctx.lineWidth = 6;
        ctx.lineJoin = "round";
        ctx.stroke();
        ctx.restore();
        if (!isUnlocked) {
          ctx.fillStyle = "#9BA49A";
        } else {
          ctx.fillStyle = applyStressDesaturation(shape.fill, stress);
        }
        ctx.fill();
        const isSelected = shape.regionId && snap.selectedSource === shape.regionId;
        const isHovered = shape.regionId && snap.hoveredRegion === shape.regionId;
        ctx.strokeStyle = isSelected ? "#F7D560" : isHovered ? "#FFF4C8" : "rgba(56, 44, 28, 0.55)";
        ctx.lineWidth = isSelected ? 2.6 : isHovered ? 2 : 1.3;
        ctx.lineJoin = "round";
        ctx.stroke();
      }
      ctx.restore();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = "#6E5535";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r + 4.5, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(110, 85, 53, 0.45)";
      ctx.lineWidth = 1;
      ctx.stroke();
      const fontSize = Math.max(10, Math.min(12, r * 0.068));
      ctx.font = `700 ${fontSize}px Spectral, Georgia, serif`;
      ctx.textAlign = "center";
      ctx.fillStyle = "#5D462B";
      ctx.fillText(label, cx, cy - r - 10);
      ctx.restore();
    }
    drawCompassRose(ctx) {
      const { west, east, portrait } = this.layout;
      const cx = portrait ? west.cx + west.r * 0.78 : (west.cx + east.cx) * 0.5;
      const cy = portrait ? (west.cy + east.cy) * 0.5 : west.cy + west.r * 0.72;
      const size = Math.max(14, Math.min(24, west.r * 0.12));
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = "rgba(110, 85, 53, 0.55)";
      ctx.fillStyle = "rgba(110, 85, 53, 0.65)";
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(0, -size);
        ctx.lineTo(size * 0.22, -size * 0.22);
        ctx.lineTo(0, 0);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, -size);
        ctx.lineTo(-size * 0.22, -size * 0.22);
        ctx.lineTo(0, 0);
        ctx.closePath();
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.16, 0, Math.PI * 2);
      ctx.fillStyle = "#F7F1E2";
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    getCurveControlPoint(from, to) {
      const mx = (from.x + to.x) * 0.5;
      const my = (from.y + to.y) * 0.5;
      const dist = Math.hypot(to.x - from.x, to.y - from.y);
      return {
        x: mx,
        y: my - Math.min(95, dist * 0.22)
      };
    }
    evalQuadBezier(p0, p1, p2, t) {
      const inv = 1 - t;
      return {
        x: inv * inv * p0.x + 2 * inv * t * p1.x + t * t * p2.x,
        y: inv * inv * p0.y + 2 * inv * t * p1.y + t * t * p2.y
      };
    }
    drawTradeRoutes(ctx, snap) {
      const { pinPositions } = this.layout;
      for (const route of snap.routes) {
        const p0 = pinPositions[route.from];
        const p2 = pinPositions[route.to];
        const p1 = this.getCurveControlPoint(p0, p2);
        const item = ITEMS[route.item];
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.quadraticCurveTo(p1.x, p1.y, p2.x, p2.y);
        ctx.strokeStyle = "rgba(20, 32, 38, 0.36)";
        ctx.lineWidth = 4.2;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.quadraticCurveTo(p1.x, p1.y, p2.x, p2.y);
        ctx.strokeStyle = item.color;
        ctx.lineWidth = 2.2;
        ctx.setLineDash([7, 5]);
        ctx.lineDashOffset = -this.animTime * 22;
        ctx.stroke();
        const pip = this.evalQuadBezier(p0, p1, p2, route.pulse);
        ctx.beginPath();
        ctx.arc(pip.x, pip.y, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = "#FFF9E8";
        ctx.fill();
        ctx.restore();
      }
    }
    drawTargetingPreview(ctx, sourceId, targetPos, itemId) {
      const p0 = this.layout.pinPositions[sourceId];
      const p1 = this.getCurveControlPoint(p0, targetPos);
      const item = ITEMS[itemId];
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.quadraticCurveTo(p1.x, p1.y, targetPos.x, targetPos.y);
      ctx.strokeStyle = item.color;
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 6]);
      ctx.lineDashOffset = -this.animTime * 35;
      ctx.stroke();
      ctx.restore();
    }
    drawShipments(ctx, snap) {
      const { pinPositions } = this.layout;
      for (const s of snap.shipments) {
        const p0 = pinPositions[s.from];
        const p2 = pinPositions[s.to];
        const p1 = this.getCurveControlPoint(p0, p2);
        const pos = this.evalQuadBezier(p0, p1, p2, s.progress);
        const item = ITEMS[s.item];
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.quadraticCurveTo(p1.x, p1.y, p2.x, p2.y);
        ctx.strokeStyle = "rgba(247, 213, 96, 0.78)";
        ctx.lineWidth = 2.8;
        ctx.stroke();
        ctx.translate(pos.x, pos.y);
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fillStyle = "#F7F1E2";
        ctx.fill();
        ctx.strokeStyle = item.accentColor;
        ctx.lineWidth = 2.4;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-5, 4);
        ctx.lineTo(5, 4);
        ctx.lineTo(3, 7);
        ctx.lineTo(-3, 7);
        ctx.closePath();
        ctx.fillStyle = "#5D3C20";
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.lineTo(6, 2);
        ctx.lineTo(0, 2);
        ctx.closePath();
        ctx.fillStyle = item.color;
        ctx.fill();
        ctx.restore();
      }
    }
    drawRegionPins(ctx, snap) {
      const { pinPositions, pinRadius } = this.layout;
      const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 4.2);
      for (const id of REGION_ORDER) {
        const cfg = REGIONS[id];
        const st = snap.regions[id];
        const pos = pinPositions[id];
        ctx.save();
        const isTutorialTarget = snap.tutorial.active && (snap.tutorial.step === 0 && id === "andes" || snap.tutorial.step === 2 && id === "europe");
        const isValidDest = snap.selectedSource !== null && snap.selectedItem !== null && snap.selectedSource !== id && st.unlocked;
        const isSelected = snap.selectedSource === id;
        if (isTutorialTarget || isValidDest) {
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, pinRadius + 6 + pulse * 6, 0, Math.PI * 2);
          ctx.strokeStyle = isTutorialTarget ? `rgba(250, 204, 65, ${0.55 + pulse * 0.45})` : `rgba(247, 213, 96, ${0.38 + pulse * 0.35})`;
          ctx.lineWidth = isTutorialTarget ? 3.2 : 2.2;
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(pos.x, pos.y + 2, pinRadius, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(18, 22, 24, 0.35)";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, pinRadius, 0, Math.PI * 2);
        if (!st.unlocked) {
          ctx.fillStyle = "#D5CFC1";
        } else {
          ctx.fillStyle = st.stress > 0.25 ? "#E6DDD0" : "#FAF4E6";
        }
        ctx.fill();
        ctx.lineWidth = isSelected ? 3.5 : 2.4;
        ctx.strokeStyle = !st.unlocked ? "#8B8579" : isSelected ? "#E6A817" : st.stress > 0.4 ? "#A6463E" : cfg.borderColor;
        ctx.stroke();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        if (!st.unlocked) {
          ctx.fillStyle = "#6B665D";
          ctx.font = `700 ${Math.round(pinRadius * 0.62)}px Spectral, Georgia, serif`;
          ctx.fillText("LOCK", pos.x, pos.y);
        } else {
          ctx.fillStyle = st.stress > 0.4 ? "#7A2E28" : "#2B2118";
          ctx.font = `700 ${Math.round(pinRadius * 0.68)}px Spectral, Georgia, serif`;
          ctx.fillText(`${Math.round(st.populationM)}M`, pos.x, pos.y);
        }
        const labelY = pos.y + pinRadius + 13;
        const labelText = cfg.shortName;
        ctx.font = "700 12px Spectral, Georgia, serif";
        const textW = ctx.measureText(labelText).width;
        const pillW = textW + 14;
        const pillH = 19;
        ctx.beginPath();
        ctx.roundRect(pos.x - pillW * 0.5, labelY - pillH * 0.5, pillW, pillH, 9);
        ctx.fillStyle = st.unlocked ? "rgba(26, 22, 18, 0.82)" : "rgba(60, 58, 54, 0.68)";
        ctx.fill();
        ctx.fillStyle = st.unlocked ? "#FAF4E6" : "#D5D0C5";
        ctx.fillText(labelText, pos.x, labelY + 0.5);
        if (st.unlocked && st.stress > 0.25 && st.stressReason) {
          const badgeY = pos.y - pinRadius - 12;
          ctx.font = "700 10.5px Spectral, Georgia, serif";
          const bw = ctx.measureText(st.stressReason).width + 12;
          ctx.beginPath();
          ctx.roundRect(pos.x - bw * 0.5, badgeY - 9, bw, 18, 8);
          ctx.fillStyle = "rgba(145, 50, 42, 0.92)";
          ctx.fill();
          ctx.fillStyle = "#FFF5EE";
          ctx.fillText(st.stressReason, pos.x, badgeY + 0.5);
        }
        ctx.restore();
      }
    }
    drawCallouts(ctx, snap) {
      const { pinPositions, pinRadius } = this.layout;
      for (const c of snap.callouts) {
        const base = pinPositions[c.regionId];
        const t = c.age / c.maxAge;
        const y = base.y - pinRadius - 16 - t * 34;
        const alpha = t < 0.75 ? 1 : (1 - t) / 0.25;
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.font = "700 13px Spectral, Georgia, serif";
        const w = ctx.measureText(c.text).width + 16;
        ctx.beginPath();
        ctx.roundRect(base.x - w * 0.5, y - 11, w, 22, 10);
        ctx.fillStyle = "rgba(250, 244, 230, 0.96)";
        ctx.fill();
        ctx.strokeStyle = c.color;
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.fillStyle = "#2B2118";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(c.text, base.x, y + 0.5);
        ctx.restore();
      }
    }
  };

  // src/data/missions.ts
  var MISSIONS = [
    {
      id: "m1_potatoes",
      number: 1,
      title: "The Andean Superfood",
      eraLabel: "Era I \xB7 1492\u20131540",
      summary: "Bring nutrient-dense Potatoes from the Andes to Western Europe to spark a caloric boom.",
      objectiveHint: "Transfer Potatoes from Andes \u2192 Western Europe",
      requirements: [
        { from: "andes", to: "europe", item: "potatoes", label: "Potatoes \u2192 Western Europe" }
      ],
      unlocksRegions: ["west_africa", "south_se_asia"],
      rewardScore: 250
    },
    {
      id: "m2_spice_cassava",
      number: 2,
      title: "Spice, Heat & Hardy Roots",
      eraLabel: "Era II \xB7 1540\u20131590",
      summary: "Trace how New-World Chili Peppers remade Asian cooking and Cassava fortified African food security.",
      objectiveHint: "Send Chili Peppers \u2192 S & SE Asia, and Cassava \u2192 West Africa",
      requirements: [
        { to: "south_se_asia", item: "chili_peppers", label: "Chili Peppers \u2192 S & SE Asia" },
        { to: "west_africa", item: "cassava", label: "Cassava \u2192 West Africa" }
      ],
      unlocksRegions: ["north_america"],
      rewardScore: 350
    },
    {
      id: "m3_plains_contact",
      number: 3,
      title: "Plains Transformation & Contact",
      eraLabel: "Era III \xB7 1590\u20131640",
      summary: "Introduce Old-World Horses to Eastern North America and observe the profound ecological and demographic shifts.",
      objectiveHint: "Transfer Horses from Western Europe \u2192 Eastern North America",
      requirements: [
        { to: "north_america", item: "horses", label: "Horses \u2192 Eastern North America" }
      ],
      unlocksRegions: ["east_asia"],
      rewardScore: 350
    },
    {
      id: "m4_diversify",
      number: 4,
      title: "Culinary Remix & Ecological Balance",
      eraLabel: "Era IV \xB7 1640\u20131700",
      summary: "Prevent monoculture bottlenecks by bringing Tomatoes to Europe and diversifying Mesoamerica with Wheat.",
      objectiveHint: "Send Tomatoes \u2192 Western Europe, and Wheat \u2192 Mesoamerica",
      requirements: [
        { to: "europe", item: "tomatoes", label: "Tomatoes \u2192 Western Europe" },
        { to: "mesoamerica", item: "wheat", label: "Wheat \u2192 Mesoamerica" }
      ],
      unlocksRegions: [],
      rewardScore: 400
    },
    {
      id: "m5_silver_web",
      number: 5,
      title: "The Global Silver & Calorie Web",
      eraLabel: "Era V \xB7 1700\u20131750",
      summary: "Complete the planetary network by linking Andean Silver and Maize to East Asia via the Pacific.",
      objectiveHint: "Send Andean Silver \u2192 East Asia, and Maize \u2192 East Asia",
      requirements: [
        { to: "east_asia", item: "silver", label: "Andean Silver \u2192 East Asia" },
        { to: "east_asia", item: "maize", label: "Maize \u2192 East Asia" }
      ],
      unlocksRegions: [],
      rewardScore: 500
    }
  ];
  var CULINARY_REMIXES = [
    {
      id: "remix_ireland_potato",
      item: "potatoes",
      targetRegion: "europe",
      title: "European Potato Revolution",
      dishExample: "Irish Colcannon & Northern European Mash",
      fact: "Before 1492, Europe had zero potatoes! Within two centuries, potatoes tripled calories per acre in Ireland and Northern Europe."
    },
    {
      id: "remix_italy_tomato",
      item: "tomatoes",
      targetRegion: "europe",
      title: "Mediterranean Tomato Sauce",
      dishExample: "Italian Marinara & Neapolitan Pizza",
      fact: "Before the Columbian Exchange, Italian cooking had no tomatoes\u2014Mesoamerican farmers domesticated them thousands of years earlier."
    },
    {
      id: "remix_thai_chili",
      item: "chili_peppers",
      targetRegion: "south_se_asia",
      title: "Southeast Asian Spice Remix",
      dishExample: "Thai Red Curry & Spicy Indian Vindaloo",
      fact: "Chili peppers came from the Americas! Traders carried them across oceans so fast that they became essential to Thai and Indian cuisine."
    },
    {
      id: "remix_africa_cassava",
      item: "cassava",
      targetRegion: "west_africa",
      title: "West African Cassava Staple",
      dishExample: "Fufu & Garri",
      fact: "South American cassava thrived in West African soils and resisted droughts and locusts, helping sustain growing communities."
    },
    {
      id: "remix_china_maize",
      item: "maize",
      targetRegion: "east_asia",
      title: "East Asian Upland Boom",
      dishExample: "Corn Porridge & Highland Harvests",
      fact: "Maize and sweet potatoes grew on hillsides where rice could not, helping Ming & Qing China double its population."
    },
    {
      id: "remix_europe_cacao",
      item: "cacao",
      targetRegion: "europe",
      title: "European Chocolate Houses",
      dishExample: "Spiced Drinking Chocolate",
      fact: "Mesoamerican cacao beans traveled to Spain and across Europe, inspiring centuries of sweet chocolate traditions."
    },
    {
      id: "remix_plains_horses",
      item: "horses",
      targetRegion: "north_america",
      title: "Plains Equestrian Transformation",
      dishExample: "Great Plains Mounted Mobility",
      fact: "Old-World horses rapidly spread across North America, transforming travel, trade, and bison hunting for Plains nations."
    }
  ];
  var CONCEPTS = {
    caloric_surplus: {
      id: "caloric_surplus",
      badge: "New Concept \xB7 Ecology & Food",
      title: "Caloric Surplus & Population Boom",
      plainDefinition: "A caloric surplus happens when a region grows more food energy (calories) than its people need just to survive.",
      historicalImpact: "New-World crops like potatoes, maize, and cassava produced far more calories per acre than many Old-World grains. Fewer famines meant global population surged from ~430 million in 1500 to over 900 million by 1800.",
      realWorldConnection: "Today, more than one-third of all food calories eaten on Earth come from crops originally domesticated in the Americas.",
      tone: "discovery"
    },
    culinary_remix: {
      id: "culinary_remix",
      badge: "New Concept \xB7 Cultural History",
      title: "The Global Culinary Remix",
      plainDefinition: "A culinary remix is when people adopt ingredients from across the world and blend them into their own local cooking traditions.",
      historicalImpact: "Italian tomato sauce, Irish potatoes, Thai chili curries, and Swiss chocolate all became possible only because the Columbian Exchange connected two hemispheres that had been separated for 10,000+ years.",
      realWorldConnection: "Look at any school lunch or family dinner tonight\u2014chances are it mixes Old-World grains or dairy with New-World potatoes, corn, or tomatoes!",
      tone: "triumph"
    },
    demographic_collapse: {
      id: "demographic_collapse",
      badge: "Historical Reckoning \xB7 Public Health",
      title: "Old-World Epidemics & Demographic Toll",
      plainDefinition: "An epidemic is a rapid outbreak of contagious disease. Because Indigenous societies in the Americas had no prior exposure to Old-World pathogens like smallpox and measles, their immune systems had no built-in defenses.",
      historicalImpact: "Alongside conquest and displacement, Old-World diseases traveled along early trade and contact routes, causing a devastating demographic collapse across Mesoamerica, the Andes, and North America\u2014with some regions losing 50% to 90% of their population within a century. Notice how affected regions gently desaturate on the atlas to show this immense human toll.",
      realWorldConnection: "Understanding how pathogens spread across connected worlds helps modern public health scientists design vaccines and protect vulnerable communities.",
      tone: "solemn"
    },
    monoculture_bottleneck: {
      id: "monoculture_bottleneck",
      badge: "Ecological Warning \xB7 Farming",
      title: "Monoculture Bottleneck",
      plainDefinition: "Monoculture means relying too heavily on a single crop or species in one region, which leaves farms vulnerable to pests, soil exhaustion, or plant disease.",
      historicalImpact: "When Western Europe leaned heavily on a single potato variety, it created a fragile bottleneck\u2014later demonstrated tragically by the 1840s Irish Potato Famine. Regions experiencing bottlenecks desaturate slightly and suffer temporary yield penalties.",
      realWorldConnection: "Modern farmers rotate diverse crops and protect seed banks so one blight or drought cannot wipe out an entire harvest. Send a second crop (like Tomatoes or Wheat) to diversify and restore color!",
      tone: "warning"
    },
    ecological_recovery: {
      id: "ecological_recovery",
      badge: "Ecological Insight \xB7 Resilience",
      title: "Agricultural Diversification & Recovery",
      plainDefinition: "Diversification means growing a balanced mix of crops and livestock so soils stay healthy and communities have backup food sources.",
      historicalImpact: "As regions blended Old-World and New-World staples together, agricultural yields stabilized and ecosystems gradually recovered from single-crop shocks.",
      realWorldConnection: "Biodiversity acts like an insurance policy for both wild ecosystems and human food supplies.",
      tone: "discovery"
    },
    global_silver_web: {
      id: "global_silver_web",
      badge: "Milestone \xB7 World Economy",
      title: "The First Truly Global Economy",
      plainDefinition: "For the first time in human history, ships regularly linked the Americas, Europe, Africa, and Asia in one continuous web of trade.",
      historicalImpact: "Silver mined in the Andes sailed across the Pacific on Manila Galleons to Ming China in exchange for silk and porcelain, while American crops fed growing cities on every continent.",
      realWorldConnection: "Every international supply chain today\u2014from smartphones to groceries\u2014traces its roots to the post-1492 planetary network you just mapped.",
      tone: "triumph"
    }
  };
  var GLOSSARY_ENTRIES = [
    {
      term: "Columbian Exchange",
      category: "Core Concept",
      definition: "The widespread transfer of plants, animals, people, ideas, silver, and diseases between the Americas (New World) and Afro-Eurasia (Old World) starting in 1492.",
      example: "Potatoes moving from the Andes to Europe, while horses and wheat traveled from Europe to the Americas."
    },
    {
      term: "Old World vs. New World",
      category: "Core Concept",
      definition: "Historical geography terms for the Eastern Hemisphere (Europe, Africa, Asia) and the Western Hemisphere (North and South America), which evolved separately for millennia.",
      example: "Tomatoes and maize were New-World plants; wheat, horses, and cattle were Old-World."
    },
    {
      term: "Caloric Surplus",
      category: "Ecology & Farming",
      definition: "Growing more food energy (calories) than needed for basic survival, allowing populations to grow and cities to expand.",
      example: "Andean potatoes produced far more calories per acre than European rye or oats."
    },
    {
      term: "Monoculture",
      category: "Ecology & Farming",
      definition: "Farming mostly one single crop across a wide area. It boosts short-term yield but risks devastating crop failure if a pest or blight arrives.",
      example: "Over-reliance on one potato variety in Europe created a fragile agricultural bottleneck."
    },
    {
      term: "Pathogen & Immunity",
      category: "History & Trade",
      definition: "A pathogen is a germ (virus or bacterium) that causes disease. Immunity is the body\u2019s ability to fight it off after prior exposure or vaccination.",
      example: "Dense Afro-Eurasian cities and livestock herds produced pathogens like smallpox that devastated Indigenous Americans who had no prior immunity."
    },
    {
      term: "Culinary Remix",
      category: "Core Concept",
      definition: "How local cooks creatively adopt newly arrived ingredients and turn them into beloved regional dishes.",
      example: "Thai chili curries, Italian tomato sauces, and West African cassava fufu."
    },
    {
      term: "Ecological Diversification",
      category: "Ecology & Farming",
      definition: "Balancing multiple crops and grazing practices so soil nutrients recover and food systems stay resilient.",
      example: "Pairing New-World tomatoes or maize with Old-World wheat to stabilize yields."
    },
    {
      term: "Manila Galleon",
      category: "History & Trade",
      definition: "Spanish treasure ships that sailed across the Pacific Ocean between Mexico/Peru and Manila in Southeast Asia, carrying Andean silver to East Asia.",
      example: "Connected the Americas directly to Ming China\u2019s economy starting in the 1570s."
    }
  ];

  // src/simulation.ts
  var AtlasSimulation = class {
    screen = "title";
    year = 1492;
    score = 0;
    paused = false;
    speed = 1;
    activeMissionIndex = 0;
    completedMissions = [];
    discoveredRemixes = [];
    seenConcepts = [];
    conceptQueue = [];
    pendingConcept = null;
    latestRemix = null;
    remixTimer = 0;
    selectedSource = null;
    selectedItem = null;
    hoveredRegion = null;
    tutorial = {
      active: true,
      step: 0,
      completed: false
    };
    regions;
    routes = [];
    shipments = [];
    callouts = [];
    nextId = 1;
    events;
    constructor(events = {}) {
      this.events = events;
      this.regions = this.createInitialRegions();
    }
    createInitialRegions() {
      const map = {};
      for (const id of REGION_ORDER) {
        const cfg = REGIONS[id];
        map[id] = {
          id,
          unlocked: cfg.initiallyUnlocked,
          populationM: cfg.initialPopM,
          targetPopulationM: cfg.initialPopM,
          caloricIndex: cfg.initialCalories,
          stress: 0,
          stressReason: null,
          items: [...cfg.nativeItems],
          receivedCounts: {},
          epidemicTriggered: false,
          recoveryBoost: 0
        };
      }
      return map;
    }
    reset(startImmediately = true) {
      this.screen = startImmediately ? "playing" : "title";
      this.year = 1492;
      this.score = 0;
      this.paused = false;
      this.speed = 1;
      this.activeMissionIndex = 0;
      this.completedMissions = [];
      this.discoveredRemixes = [];
      this.seenConcepts = [];
      this.conceptQueue = [];
      this.pendingConcept = null;
      this.latestRemix = null;
      this.remixTimer = 0;
      this.selectedSource = null;
      this.selectedItem = null;
      this.hoveredRegion = null;
      this.tutorial = { active: true, step: 0, completed: false };
      this.regions = this.createInitialRegions();
      this.routes = [];
      this.shipments = [];
      this.callouts = [];
      this.events.onStateChange?.();
    }
    start() {
      if (this.screen === "title") {
        this.screen = "playing";
        this.events.onSfx?.("select");
        this.events.onStateChange?.();
      }
    }
    continueSandbox() {
      if (this.screen === "victory") {
        this.screen = "playing";
        for (const id of REGION_ORDER) {
          this.regions[id].unlocked = true;
        }
        this.events.onSfx?.("select");
        this.events.onStateChange?.();
      }
    }
    setPaused(paused) {
      this.paused = paused;
      this.events.onStateChange?.();
    }
    togglePause() {
      this.paused = !this.paused;
      this.events.onSfx?.("select");
      this.events.onStateChange?.();
    }
    toggleSpeed() {
      this.speed = this.speed === 1 ? 2 : 1;
      this.events.onSfx?.("select");
      this.events.onStateChange?.();
    }
    skipTutorial() {
      this.tutorial = { active: false, step: 3, completed: true };
      this.events.onSfx?.("page");
      this.events.onStateChange?.();
    }
    finishTutorialStep3() {
      if (this.tutorial.active && this.tutorial.step === 3) {
        this.tutorial = { active: false, step: 3, completed: true };
        this.events.onSfx?.("select");
        this.events.onStateChange?.();
      }
    }
    setHoveredRegion(regionId) {
      if (this.hoveredRegion !== regionId) {
        this.hoveredRegion = regionId;
      }
    }
    selectRegion(regionId) {
      if (this.screen !== "playing") return;
      const reg = this.regions[regionId];
      if (!reg || !reg.unlocked) return;
      if (this.selectedSource && this.selectedItem && regionId !== this.selectedSource) {
        const ok = this.launchTransfer(this.selectedSource, regionId, this.selectedItem);
        if (ok) {
          return;
        }
      }
      this.selectedSource = regionId;
      this.selectedItem = null;
      this.events.onSfx?.("select");
      if (this.tutorial.active && this.tutorial.step === 0 && regionId === "andes") {
        this.tutorial.step = 1;
      }
      this.events.onStateChange?.();
    }
    selectItem(itemId) {
      if (this.screen !== "playing" || !this.selectedSource) return;
      const reg = this.regions[this.selectedSource];
      if (!reg.items.includes(itemId)) return;
      this.selectedItem = this.selectedItem === itemId ? null : itemId;
      this.events.onSfx?.("select");
      if (this.tutorial.active && this.tutorial.step === 1 && this.selectedSource === "andes" && this.selectedItem === "potatoes") {
        this.tutorial.step = 2;
      }
      this.events.onStateChange?.();
    }
    clearSelection() {
      this.selectedSource = null;
      this.selectedItem = null;
      this.events.onStateChange?.();
    }
    launchTransfer(from, to, item) {
      if (this.screen !== "playing") return false;
      if (from === to) return false;
      const src = this.regions[from];
      const dst = this.regions[to];
      if (!src || !dst || !src.unlocked || !dst.unlocked) return false;
      if (!src.items.includes(item)) return false;
      const duplicateInFlight = this.shipments.some(
        (s) => s.from === from && s.to === to && s.item === item
      );
      if (duplicateInFlight) return false;
      const shipment = {
        id: `ship_${this.nextId++}`,
        from,
        to,
        item,
        progress: 0,
        duration: 2.1
      };
      this.shipments.push(shipment);
      this.selectedItem = null;
      this.events.onSfx?.("launch");
      if (this.tutorial.active && this.tutorial.step === 2 && from === "andes" && to === "europe" && item === "potatoes") {
        this.tutorial.step = 3;
      }
      this.events.onStateChange?.();
      return true;
    }
    dismissConceptModal() {
      if (!this.pendingConcept) return;
      this.pendingConcept = null;
      this.events.onSfx?.("page");
      if (this.conceptQueue.length > 0) {
        const nextId = this.conceptQueue.shift();
        this.pendingConcept = CONCEPTS[nextId];
      }
      this.events.onStateChange?.();
    }
    queueConcept(id) {
      if (this.seenConcepts.includes(id)) return;
      this.seenConcepts.push(id);
      if (!this.pendingConcept) {
        this.pendingConcept = CONCEPTS[id];
      } else {
        this.conceptQueue.push(id);
      }
    }
    step(dtSeconds) {
      const dt = Math.min(Math.max(dtSeconds, 0), 0.1);
      if (this.screen !== "playing") return;
      if (this.remixTimer > 0) {
        this.remixTimer -= dt;
        if (this.remixTimer <= 0) {
          this.latestRemix = null;
          this.events.onStateChange?.();
        }
      }
      for (let i = this.callouts.length - 1; i >= 0; i--) {
        this.callouts[i].age += dt;
        if (this.callouts[i].age >= this.callouts[i].maxAge) {
          this.callouts.splice(i, 1);
        }
      }
      if (this.paused || this.pendingConcept) return;
      const simDt = dt * this.speed;
      if (this.year < 1765) {
        this.year += simDt * 1.8;
      }
      for (const r of this.routes) {
        r.pulse = (r.pulse + simDt * 0.35) % 1;
      }
      let stateChanged = false;
      for (let i = this.shipments.length - 1; i >= 0; i--) {
        const s = this.shipments[i];
        s.progress += simDt / s.duration;
        if (s.progress >= 1) {
          this.shipments.splice(i, 1);
          this.resolveShipmentArrival(s);
          stateChanged = true;
        }
      }
      for (const id of REGION_ORDER) {
        const reg = this.regions[id];
        const popDiff = reg.targetPopulationM - reg.populationM;
        if (Math.abs(popDiff) > 0.02) {
          reg.populationM += popDiff * Math.min(1, simDt * 0.65);
        }
        if (reg.stress > 0) {
          const recoveryRate = 0.018 + reg.recoveryBoost * 0.09;
          reg.stress = Math.max(0, reg.stress - recoveryRate * simDt);
          if (reg.stress <= 0.04) {
            reg.stress = 0;
            reg.stressReason = null;
            reg.recoveryBoost = 0;
            stateChanged = true;
          }
        }
      }
      if (stateChanged) {
        this.events.onStateChange?.();
      }
    }
    resolveShipmentArrival(s) {
      const itemCfg = ITEMS[s.item];
      const dst = this.regions[s.to];
      const dstCfg = REGIONS[s.to];
      const srcCfg = REGIONS[s.from];
      const routeKey = `${s.from}->${s.to}:${s.item}`;
      const existingRoute = this.routes.find((r) => r.id === routeKey);
      if (!existingRoute) {
        this.routes.push({
          id: routeKey,
          from: s.from,
          to: s.to,
          item: s.item,
          establishedYear: Math.floor(this.year),
          pulse: 0
        });
      }
      if (!dst.items.includes(s.item)) {
        dst.items.push(s.item);
      }
      const prevCount = dst.receivedCounts[s.item] ?? 0;
      dst.receivedCounts[s.item] = prevCount + 1;
      const isCrossHemisphere = srcCfg.hemisphere !== dstCfg.hemisphere;
      const isFirstTimeForItem = prevCount === 0;
      const stressMultiplier = 1 - dst.stress * 0.45;
      let calGain = Math.round(
        itemCfg.caloricValue * (isFirstTimeForItem ? 1 : 0.35) * stressMultiplier
      );
      if (s.item === "potatoes" && s.to === "europe") calGain += 16;
      if (s.item === "cassava" && s.to === "west_africa") calGain += 14;
      if (s.item === "maize" && s.to === "east_asia") calGain += 14;
      dst.caloricIndex = Math.min(220, dst.caloricIndex + calGain);
      const popGainM = Math.max(1.2, dst.populationM * (calGain / 180));
      dst.targetPopulationM = Math.min(340, dst.targetPopulationM + popGainM);
      this.score += isFirstTimeForItem ? 100 : 35;
      this.events.onSfx?.("arrive");
      this.addCallout(
        s.to,
        `+${calGain} Cal \xB7 ${itemCfg.name}`,
        itemCfg.color
      );
      if (calGain >= 28 && !this.seenConcepts.includes("caloric_surplus")) {
        this.queueConcept("caloric_surplus");
      }
      const uniqueImportedCount = Object.keys(dst.receivedCounts).length;
      if (s.to === "europe" && s.item === "potatoes" && uniqueImportedCount === 1) {
        dst.stress = Math.max(dst.stress, 0.58);
        dst.stressReason = "Potato Monoculture";
        this.addCallout(s.to, "Monoculture Risk!", "#C26D2D");
        this.events.onSfx?.("warning");
        this.queueConcept("monoculture_bottleneck");
      } else if (prevCount >= 1 && uniqueImportedCount <= 1 && itemCfg.ecologicalLoad >= 12) {
        dst.stress = Math.min(0.85, dst.stress + 0.35);
        dst.stressReason = "Resource Bottleneck";
        this.addCallout(s.to, "Soil Bottleneck", "#C26D2D");
        this.events.onSfx?.("warning");
        this.queueConcept("monoculture_bottleneck");
      } else if (dst.stress > 0.1 && isFirstTimeForItem && itemCfg.category === "crop") {
        dst.stress = Math.max(0, dst.stress - 0.42);
        dst.recoveryBoost = Math.min(1, dst.recoveryBoost + 0.75);
        this.addCallout(s.to, "Soil Diversified!", "#3F7D4E");
        if (dst.stress <= 0.15) {
          dst.stress = 0;
          dst.stressReason = null;
          this.queueConcept("ecological_recovery");
        }
      }
      if (isCrossHemisphere && srcCfg.hemisphere === "east" && dstCfg.hemisphere === "west" && !this.seenConcepts.includes("demographic_collapse")) {
        this.triggerEpidemicReckoning(s.to);
      }
      const remix = CULINARY_REMIXES.find(
        (r) => r.item === s.item && r.targetRegion === s.to && !this.discoveredRemixes.includes(r.id)
      );
      if (remix) {
        this.discoveredRemixes.push(remix.id);
        this.latestRemix = remix;
        this.remixTimer = 7;
        this.score += 150;
        this.events.onSfx?.("remix");
        this.addCallout(s.to, `Remix: ${remix.title}`, "#B97A18");
        if (!this.seenConcepts.includes("culinary_remix") && this.discoveredRemixes.length >= 2) {
          this.queueConcept("culinary_remix");
        }
      }
      if (s.item === "silver" && s.to === "east_asia") {
        this.queueConcept("global_silver_web");
      }
      this.checkMissionProgress();
    }
    triggerEpidemicReckoning(primaryTarget) {
      const affected = ["mesoamerica", "andes", primaryTarget];
      const uniqueAffected = Array.from(new Set(affected));
      for (const id of uniqueAffected) {
        const reg = this.regions[id];
        if (!reg.epidemicTriggered) {
          reg.epidemicTriggered = true;
          reg.targetPopulationM = Math.max(2.5, reg.populationM * 0.42);
          reg.stress = 0.82;
          reg.stressReason = "Old-World Epidemic";
          this.addCallout(id, "Epidemic Shock", "#8C3B3B");
        }
      }
      this.events.onSfx?.("warning");
      this.queueConcept("demographic_collapse");
    }
    addCallout(regionId, text, color) {
      this.callouts.push({
        id: `call_${this.nextId++}`,
        regionId,
        text,
        color,
        age: 0,
        maxAge: 2.8
      });
    }
    checkMissionProgress() {
      const mission = MISSIONS[this.activeMissionIndex];
      if (!mission) return;
      const allMet = mission.requirements.every(
        (req) => this.routes.some(
          (r) => r.to === req.to && r.item === req.item && (req.from ? r.from === req.from : true)
        )
      );
      if (allMet) {
        if (!this.completedMissions.includes(mission.id)) {
          this.completedMissions.push(mission.id);
          this.score += mission.rewardScore;
          this.events.onSfx?.("mission");
        }
        for (const unlockId of mission.unlocksRegions) {
          if (!this.regions[unlockId].unlocked) {
            this.regions[unlockId].unlocked = true;
            this.addCallout(unlockId, "Route Unlocked!", "#2B6E7D");
          }
        }
        if (this.activeMissionIndex < MISSIONS.length - 1) {
          this.activeMissionIndex += 1;
        } else {
          this.screen = "victory";
        }
      }
    }
    isRequirementMet(mission, reqIndex) {
      const req = mission.requirements[reqIndex];
      if (!req) return false;
      return this.routes.some(
        (r) => r.to === req.to && r.item === req.item && (req.from ? r.from === req.from : true)
      );
    }
    getGlobalPopulationM() {
      let sum = 0;
      for (const id of REGION_ORDER) {
        sum += this.regions[id].populationM;
      }
      return Math.round(sum);
    }
    getGlobalCaloricIndex() {
      let totalWeighted = 0;
      let totalPop = 0;
      for (const id of REGION_ORDER) {
        const r = this.regions[id];
        totalWeighted += r.caloricIndex * r.populationM;
        totalPop += r.populationM;
      }
      return totalPop > 0 ? Math.round(totalWeighted / totalPop) : 100;
    }
    getSnapshot() {
      return {
        screen: this.screen,
        year: Math.floor(this.year),
        score: this.score,
        paused: this.paused,
        speed: this.speed,
        globalPopulationM: this.getGlobalPopulationM(),
        globalCaloricIndex: this.getGlobalCaloricIndex(),
        activeMissionIndex: this.activeMissionIndex,
        completedMissions: [...this.completedMissions],
        discoveredRemixes: [...this.discoveredRemixes],
        seenConcepts: [...this.seenConcepts],
        pendingConcept: this.pendingConcept,
        latestRemix: this.latestRemix,
        selectedSource: this.selectedSource,
        selectedItem: this.selectedItem,
        hoveredRegion: this.hoveredRegion,
        tutorial: { ...this.tutorial },
        regions: this.regions,
        routes: this.routes,
        shipments: this.shipments,
        callouts: this.callouts
      };
    }
  };

  // src/ui.ts
  var AtlasUI = class {
    sim;
    cb;
    glossaryOpen = false;
    glossaryFilter = "All";
    // Cached DOM references
    titleOverlay;
    hudRoot;
    yearValue;
    popValue;
    calValue;
    pauseBtn;
    speedBtn;
    muteBtn;
    missionTitle;
    missionChecks;
    tutorialBar;
    tutorialText;
    tutorialActionBtn;
    remixToast;
    exchangeTray;
    conceptModal;
    glossaryModal;
    victoryModal;
    lastSignature = "";
    constructor(sim, cb) {
      this.sim = sim;
      this.cb = cb;
      this.titleOverlay = this.el("title-overlay");
      this.hudRoot = this.el("hud-root");
      this.yearValue = this.el("hud-year");
      this.popValue = this.el("hud-pop");
      this.calValue = this.el("hud-cal");
      this.pauseBtn = this.el("btn-pause");
      this.speedBtn = this.el("btn-speed");
      this.muteBtn = this.el("btn-mute");
      this.missionTitle = this.el("mission-title");
      this.missionChecks = this.el("mission-checks");
      this.tutorialBar = this.el("tutorial-bar");
      this.tutorialText = this.el("tutorial-text");
      this.tutorialActionBtn = this.el("btn-tutorial-done");
      this.remixToast = this.el("remix-toast");
      this.exchangeTray = this.el("exchange-tray");
      this.conceptModal = this.el("concept-modal");
      this.glossaryModal = this.el("glossary-modal");
      this.victoryModal = this.el("victory-modal");
      this.bindStaticEvents();
    }
    el(id) {
      const node = document.getElementById(id);
      if (!node) throw new Error(`Missing DOM element #${id}`);
      return node;
    }
    bindStaticEvents() {
      const startBtn = this.el("btn-start");
      startBtn.addEventListener("click", () => this.cb.onStart());
      this.pauseBtn.addEventListener("click", () => this.sim.togglePause());
      this.speedBtn.addEventListener("click", () => this.sim.toggleSpeed());
      this.muteBtn.addEventListener("click", () => {
        this.cb.onToggleMute();
        this.updateMuteLabel();
      });
      this.el("btn-glossary").addEventListener("click", () => this.toggleGlossary());
      this.el("btn-glossary-close").addEventListener("click", () => this.setGlossaryOpen(false));
      this.el("btn-tutorial-skip").addEventListener("click", () => this.sim.skipTutorial());
      this.tutorialActionBtn.addEventListener("click", () => this.sim.finishTutorialStep3());
      this.el("btn-concept-dismiss").addEventListener("click", () => this.sim.dismissConceptModal());
      this.el("btn-victory-sandbox").addEventListener("click", () => this.sim.continueSandbox());
      this.el("btn-victory-restart").addEventListener("click", () => this.sim.reset(true));
      const filterButtons = this.glossaryModal.querySelectorAll("[data-gcat]");
      filterButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          this.glossaryFilter = btn.dataset.gcat || "All";
          filterButtons.forEach((b) => b.classList.toggle("active", b === btn));
          this.renderGlossaryList();
        });
      });
      this.renderGlossaryList();
      this.updateMuteLabel();
    }
    toggleGlossary() {
      this.setGlossaryOpen(!this.glossaryOpen);
    }
    setGlossaryOpen(open) {
      if (this.glossaryOpen === open) return;
      this.glossaryOpen = open;
      this.glossaryModal.classList.toggle("hidden", !open);
      this.cb.onPlayPageSfx();
    }
    isGlossaryOpen() {
      return this.glossaryOpen;
    }
    updateMuteLabel() {
      const muted = this.cb.isMuted();
      this.muteBtn.textContent = muted ? "Muted" : "Sound";
      this.muteBtn.setAttribute("aria-pressed", String(muted));
    }
    renderGlossaryList() {
      const container = this.el("glossary-list");
      const items = this.glossaryFilter === "All" ? GLOSSARY_ENTRIES : GLOSSARY_ENTRIES.filter((g) => g.category === this.glossaryFilter);
      container.innerHTML = items.map(
        (entry) => `
      <div class="glossary-item">
        <div class="glossary-item-head">
          <strong>${entry.term}</strong>
          <span class="glossary-cat">${entry.category}</span>
        </div>
        <p class="glossary-def">${entry.definition}</p>
        <p class="glossary-ex"><em>Example:</em> ${entry.example}</p>
      </div>`
      ).join("");
    }
    sync(snap) {
      this.yearValue.textContent = String(snap.year);
      this.popValue.textContent = `${snap.globalPopulationM}M`;
      this.calValue.textContent = `${snap.globalCaloricIndex}`;
      const sig = JSON.stringify({
        screen: snap.screen,
        paused: snap.paused,
        speed: snap.speed,
        mission: snap.activeMissionIndex,
        completed: snap.completedMissions.length,
        routes: snap.routes.length,
        remixes: snap.discoveredRemixes.length,
        latestRemix: snap.latestRemix?.id ?? null,
        concept: snap.pendingConcept?.id ?? null,
        src: snap.selectedSource,
        item: snap.selectedItem,
        tut: snap.tutorial,
        stress: REGION_ORDER.map((r) => Math.round(snap.regions[r].stress * 10)),
        unlocked: REGION_ORDER.map((r) => snap.regions[r].unlocked)
      });
      if (sig === this.lastSignature) return;
      this.lastSignature = sig;
      const onTitle = snap.screen === "title";
      this.titleOverlay.classList.toggle("hidden", !onTitle);
      this.hudRoot.classList.toggle("hidden", onTitle);
      this.pauseBtn.textContent = snap.paused ? "Resume" : "Pause";
      this.speedBtn.textContent = `${snap.speed}x`;
      const mission = MISSIONS[snap.activeMissionIndex];
      if (mission && snap.completedMissions.length < MISSIONS.length) {
        this.missionTitle.textContent = `Mission ${mission.number}: ${mission.title}`;
        this.missionChecks.innerHTML = mission.requirements.map((req, idx) => {
          const done = this.sim.isRequirementMet(mission, idx);
          return `<span class="mission-req ${done ? "done" : ""}">${done ? "\u2713" : "\u25CB"} ${req.label}</span>`;
        }).join("");
      } else {
        this.missionTitle.textContent = "All 5 Historical Missions Complete \xB7 Sandbox Mode";
        this.missionChecks.innerHTML = `<span class="mission-req done">\u2713 Remixes Discovered: ${snap.discoveredRemixes.length}/7</span>`;
      }
      if (snap.screen === "playing" && snap.tutorial.active && !snap.pendingConcept) {
        this.tutorialBar.classList.remove("hidden");
        const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
        const tapWord = isCoarse ? "Tap" : "Click";
        if (snap.tutorial.step === 0) {
          this.tutorialText.innerHTML = `<strong>Tutorial 1/4:</strong> ${tapWord} the pulsing <strong>Andes</strong> medallion in the Western Hemisphere to view its New-World crops.`;
          this.tutorialActionBtn.classList.add("hidden");
        } else if (snap.tutorial.step === 1) {
          this.tutorialText.innerHTML = `<strong>Tutorial 2/4:</strong> Select <strong>Potatoes</strong> in the Exchange Bar below to load a transatlantic shipment.`;
          this.tutorialActionBtn.classList.add("hidden");
        } else if (snap.tutorial.step === 2) {
          this.tutorialText.innerHTML = `<strong>Tutorial 3/4:</strong> Now ${tapWord} <strong>Western Europe</strong> (on the map or in the bar) to launch your first trade route!`;
          this.tutorialActionBtn.classList.add("hidden");
        } else {
          this.tutorialText.innerHTML = `<strong>Tutorial 4/4:</strong> Your ship is crossing the Atlantic! Watch <strong>Global Population</strong> and <strong>Caloric Index</strong> rise, and check the <strong>Glossary</strong> anytime.`;
          this.tutorialActionBtn.classList.remove("hidden");
        }
      } else {
        this.tutorialBar.classList.add("hidden");
      }
      if (snap.latestRemix && !snap.pendingConcept && snap.screen === "playing") {
        this.remixToast.classList.remove("hidden");
        this.remixToast.innerHTML = `
        <div class="remix-badge">Culinary Remix Discovered!</div>
        <div class="remix-title">${snap.latestRemix.title} \u2014 <em>${snap.latestRemix.dishExample}</em></div>
        <div class="remix-fact">${snap.latestRemix.fact}</div>
      `;
      } else {
        this.remixToast.classList.add("hidden");
      }
      this.renderExchangeTray(snap);
      if (snap.pendingConcept && snap.screen === "playing") {
        this.conceptModal.classList.remove("hidden");
        const card = snap.pendingConcept;
        const box = this.el("concept-card-box");
        box.dataset.tone = card.tone;
        this.el("concept-badge").textContent = card.badge;
        this.el("concept-title").textContent = card.title;
        this.el("concept-def").textContent = card.plainDefinition;
        this.el("concept-history").textContent = card.historicalImpact;
        this.el("concept-modern").textContent = card.realWorldConnection;
      } else {
        this.conceptModal.classList.add("hidden");
      }
      if (snap.screen === "victory") {
        this.victoryModal.classList.remove("hidden");
        this.el("victory-pop").textContent = `${snap.globalPopulationM}M`;
        this.el("victory-cal").textContent = String(snap.globalCaloricIndex);
        this.el("victory-remixes").textContent = `${snap.discoveredRemixes.length} / 7`;
        this.el("victory-score").textContent = String(snap.score);
      } else {
        this.victoryModal.classList.add("hidden");
      }
    }
    renderExchangeTray(snap) {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      const tapWord = isCoarse ? "Tap" : "Click";
      if (!snap.selectedSource) {
        const unlockedList = REGION_ORDER.filter((id) => snap.regions[id].unlocked);
        this.exchangeTray.innerHTML = `
        <div class="tray-idle">
          <div class="tray-idle-copy">
            <strong>Select a Source Region</strong> \u2014 ${tapWord} a globe medallion or choose below to trace a transfer.
          </div>
          <div class="tray-quick-regions">
            ${unlockedList.map((id) => {
          const cfg = REGIONS[id];
          const st = snap.regions[id];
          const tutPulse = snap.tutorial.active && snap.tutorial.step === 0 && id === "andes";
          return `<button class="pill-btn ${tutPulse ? "tut-highlight" : ""}" data-pick-region="${id}">
                  ${cfg.shortName} <span class="pill-sub">${Math.round(st.populationM)}M</span>
                </button>`;
        }).join("")}
          </div>
        </div>
      `;
        this.exchangeTray.querySelectorAll("[data-pick-region]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const id = btn.dataset.pickRegion;
            this.sim.selectRegion(id);
          });
        });
        return;
      }
      const srcCfg = REGIONS[snap.selectedSource];
      const srcState = snap.regions[snap.selectedSource];
      if (snap.selectedItem) {
        const itemCfg = ITEMS[snap.selectedItem];
        const destinations = REGION_ORDER.filter(
          (id) => id !== snap.selectedSource && snap.regions[id].unlocked
        );
        this.exchangeTray.innerHTML = `
        <div class="tray-header">
          <div>
            <strong>Send ${itemCfg.name}</strong> from ${srcCfg.shortName}
            <span class="tray-sub">\u2192 ${tapWord} destination on map or pick below:</span>
          </div>
          <button class="text-btn" id="btn-cancel-item">Back</button>
        </div>
        <div class="tray-dest-row">
          ${destinations.map((id) => {
          const dCfg = REGIONS[id];
          const tutPulse = snap.tutorial.active && snap.tutorial.step === 2 && id === "europe";
          return `<button class="dest-btn ${tutPulse ? "tut-highlight" : ""}" data-send-to="${id}">
                \u2192 ${dCfg.name}
              </button>`;
        }).join("")}
        </div>
      `;
        this.el("btn-cancel-item").addEventListener("click", () => {
          if (snap.selectedItem) this.sim.selectItem(snap.selectedItem);
        });
        this.exchangeTray.querySelectorAll("[data-send-to]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const to = btn.dataset.sendTo;
            if (snap.selectedSource && snap.selectedItem) {
              this.sim.launchTransfer(snap.selectedSource, to, snap.selectedItem);
            }
          });
        });
        return;
      }
      const statusBadge = srcState.stress > 0.25 && srcState.stressReason ? `<span class="status-warn">${srcState.stressReason}</span>` : `<span class="status-ok">Caloric Index ${srcState.caloricIndex}</span>`;
      const itemsHtml = srcState.items.length > 0 ? srcState.items.map((itemId) => {
        const it = ITEMS[itemId];
        const tutPulse = snap.tutorial.active && snap.tutorial.step === 1 && snap.selectedSource === "andes" && itemId === "potatoes";
        return `<button class="item-chip ${tutPulse ? "tut-highlight" : ""}" data-pick-item="${itemId}">
                <span class="item-dot" style="background:${it.color};border-color:${it.accentColor}"></span>
                <span class="item-meta">
                  <span class="item-name">${it.name}</span>
                  <span class="item-tag">${it.shortTag}</span>
                </span>
              </button>`;
      }).join("") : `<div class="tray-empty">No native exports yet \u2014 send crops here first to build trade!</div>`;
      this.exchangeTray.innerHTML = `
      <div class="tray-header">
        <div class="tray-region-info">
          <strong>${srcCfg.name}</strong>
          <span class="tray-stat">Pop: ${Math.round(srcState.populationM)}M</span>
          ${statusBadge}
        </div>
        <button class="text-btn" id="btn-clear-src">Close</button>
      </div>
      <div class="tray-items-row">${itemsHtml}</div>
    `;
      this.el("btn-clear-src").addEventListener("click", () => this.sim.clearSelection());
      this.exchangeTray.querySelectorAll("[data-pick-item]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const itemId = btn.dataset.pickItem;
          this.sim.selectItem(itemId);
        });
      });
    }
  };

  // src/main.ts
  function bootstrap() {
    const canvas = document.getElementById("atlas-canvas");
    if (!canvas) throw new Error("Missing #atlas-canvas");
    const audio = new AtlasAudio();
    void audio.init();
    const sim = new AtlasSimulation({
      onSfx: (kind) => audio.play(kind)
    });
    const renderer = new AtlasRenderer(canvas);
    const ui = new AtlasUI(sim, {
      onStart: () => {
        audio.unlockAndPlayBgm();
        sim.start();
        ui.sync(sim.getSnapshot());
      },
      onToggleMute: () => audio.toggleMute(),
      isMuted: () => audio.isMuted(),
      onPlayPageSfx: () => audio.play("page")
    });
    const unlockOnce = () => {
      audio.unlockAndPlayBgm();
      window.removeEventListener("pointerdown", unlockOnce);
      window.removeEventListener("keydown", unlockOnce);
    };
    window.addEventListener("pointerdown", unlockOnce, { passive: true });
    window.addEventListener("keydown", unlockOnce, { passive: true });
    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.resize(w, h);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    const getCanvasPoint = (e) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    };
    let dragStartRegion = null;
    canvas.addEventListener("pointermove", (e) => {
      const pt = getCanvasPoint(e);
      renderer.setPointer(pt);
      const snap = sim.getSnapshot();
      const hit = renderer.hitTestRegion(pt.x, pt.y, snap);
      sim.setHoveredRegion(hit);
      canvas.style.cursor = hit ? "pointer" : "default";
    });
    canvas.addEventListener("pointerleave", () => {
      renderer.setPointer(null);
      sim.setHoveredRegion(null);
    });
    canvas.addEventListener("pointerdown", (e) => {
      audio.unlockAndPlayBgm();
      const pt = getCanvasPoint(e);
      const snap = sim.getSnapshot();
      if (snap.screen !== "playing" || snap.pendingConcept || ui.isGlossaryOpen()) return;
      const hit = renderer.hitTestRegion(pt.x, pt.y, snap);
      if (hit) {
        dragStartRegion = hit;
        sim.selectRegion(hit);
        ui.sync(sim.getSnapshot());
      } else if (snap.selectedSource) {
        sim.clearSelection();
        ui.sync(sim.getSnapshot());
      }
    });
    canvas.addEventListener("pointerup", (e) => {
      if (!dragStartRegion) return;
      const pt = getCanvasPoint(e);
      const snap = sim.getSnapshot();
      const hit = renderer.hitTestRegion(pt.x, pt.y, snap);
      if (hit && hit !== dragStartRegion && snap.selectedSource && snap.selectedItem) {
        sim.launchTransfer(snap.selectedSource, hit, snap.selectedItem);
        ui.sync(sim.getSnapshot());
      }
      dragStartRegion = null;
    });
    window.addEventListener("keydown", (e) => {
      const snap = sim.getSnapshot();
      if (e.key === "Enter" && snap.screen === "title") {
        audio.unlockAndPlayBgm();
        sim.start();
        ui.sync(sim.getSnapshot());
        return;
      }
      if (snap.screen !== "playing") return;
      if (e.key === "Escape") {
        if (ui.isGlossaryOpen()) ui.setGlossaryOpen(false);
        else if (snap.pendingConcept) sim.dismissConceptModal();
        else sim.clearSelection();
        ui.sync(sim.getSnapshot());
      } else if (e.key === " " && !snap.pendingConcept && !ui.isGlossaryOpen()) {
        e.preventDefault();
        sim.togglePause();
        ui.sync(sim.getSnapshot());
      } else if (e.key.toLowerCase() === "g" && !snap.pendingConcept) {
        ui.toggleGlossary();
      } else if (e.key.toLowerCase() === "m") {
        audio.toggleMute();
        ui.updateMuteLabel();
      }
    });
    const updateWindowHandle = () => {
      const snap = sim.getSnapshot();
      const layout = renderer.getLayout();
      const selPos = snap.selectedSource ? layout.pinPositions[snap.selectedSource] : layout.west;
      if (window.game) {
        window.game.state = {
          screen: snap.screen === "victory" ? "gameover" : snap.screen,
          score: snap.score,
          lives: 3,
          year: snap.year,
          globalPopulationM: snap.globalPopulationM,
          globalCaloricIndex: snap.globalCaloricIndex,
          missionIndex: snap.activeMissionIndex,
          completedMissions: snap.completedMissions.length,
          routesCount: snap.routes.length,
          tutorialStep: snap.tutorial.step,
          tutorialActive: snap.tutorial.active,
          player: {
            x: Math.round("x" in selPos ? selPos.x : selPos.cx),
            y: Math.round("y" in selPos ? selPos.y : selPos.cy),
            selectedRegion: snap.selectedSource
          }
        };
      }
    };
    window.game = {
      state: {
        screen: "title",
        score: 0,
        lives: 3,
        year: 1492,
        globalPopulationM: 438,
        globalCaloricIndex: 101,
        missionIndex: 0,
        completedMissions: 0,
        routesCount: 0,
        tutorialStep: 0,
        tutorialActive: true,
        player: { x: 0, y: 0, selectedRegion: null }
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        const snap = sim.getSnapshot();
        renderer.render(snap, dt);
        ui.sync(snap);
        updateWindowHandle();
      },
      pause() {
        sim.setPaused(true);
        ui.sync(sim.getSnapshot());
        updateWindowHandle();
      },
      resume() {
        sim.setPaused(false);
        ui.sync(sim.getSnapshot());
        updateWindowHandle();
      },
      start() {
        sim.start();
        ui.sync(sim.getSnapshot());
        updateWindowHandle();
      },
      transfer(from, to, item) {
        const ok = sim.launchTransfer(from, to, item);
        ui.sync(sim.getSnapshot());
        updateWindowHandle();
        return ok;
      },
      dismissModal() {
        sim.dismissConceptModal();
        ui.setGlossaryOpen(false);
        ui.sync(sim.getSnapshot());
        updateWindowHandle();
      },
      skipTutorial() {
        sim.skipTutorial();
        ui.sync(sim.getSnapshot());
        updateWindowHandle();
      }
    };
    let lastTs = performance.now();
    const loop = (ts) => {
      const dt = Math.min(0.1, Math.max(0, (ts - lastTs) / 1e3));
      lastTs = ts;
      sim.step(dt);
      const snap = sim.getSnapshot();
      renderer.render(snap, dt);
      ui.sync(snap);
      updateWindowHandle();
      requestAnimationFrame(loop);
    };
    const startLoop = () => {
      const snap = sim.getSnapshot();
      renderer.render(snap, 0);
      ui.sync(snap);
      updateWindowHandle();
      requestAnimationFrame(loop);
    };
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(startLoop, startLoop);
    } else {
      startLoop();
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS9pdGVtcy50cyIsICIuLi9zcmMvZGF0YS9yZWdpb25zLnRzIiwgIi4uL3NyYy9yZW5kZXJlci50cyIsICIuLi9zcmMvZGF0YS9taXNzaW9ucy50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvdWkudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2luZCA9XG4gIHwgJ3NlbGVjdCdcbiAgfCAnbGF1bmNoJ1xuICB8ICdhcnJpdmUnXG4gIHwgJ3JlbWl4J1xuICB8ICdtaXNzaW9uJ1xuICB8ICd3YXJuaW5nJ1xuICB8ICdwYWdlJztcblxuZXhwb3J0IGNsYXNzIEF0bGFzQXVkaW8ge1xuICBwcml2YXRlIG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjU1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdjb2x1bWJpYW5fYXRsYXNfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IHRoaXMubWFuYWdlci5sb2FkKHtcbiAgICAgICAgdGhlbWU6ICdhc3NldHMvYXVkaW8vYXRsYXNfdGhlbWUubXAzJyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSByZXMubG9hZGVkLmluY2x1ZGVzKCd0aGVtZScpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICB1bmxvY2tBbmRQbGF5QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAodGhpcy5iZ21Mb2FkZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCd0aGVtZScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDkwMCB9KTtcbiAgICB9XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFtdXRlZCAmJiB0aGlzLmJnbUxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ3RoZW1lJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG5cbiAgcGxheShraW5kOiBTZnhLaW5kKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubWFuYWdlci5pc011dGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1hbmFnZXIuY29udGV4dDtcbiAgICBjb25zdCBidXMgPSB0aGlzLm1hbmFnZXIuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhYnVzIHx8IGN0eC5zdGF0ZSAhPT0gJ3J1bm5pbmcnKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBzd2l0Y2ggKGtpbmQpIHtcbiAgICAgIGNhc2UgJ3NlbGVjdCc6XG4gICAgICAgIHRoaXMudG9uZShjdHgsIGJ1cywgNTIwLCA2NDAsIDAuMDgsICd0cmlhbmdsZScsIDAuMTYsIG5vdyk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnbGF1bmNoJzpcbiAgICAgICAgdGhpcy50b25lKGN0eCwgYnVzLCAzMzAsIDQ5NSwgMC4xNCwgJ3RyaWFuZ2xlJywgMC4xOCwgbm93KTtcbiAgICAgICAgdGhpcy50b25lKGN0eCwgYnVzLCA0OTUsIDY2MCwgMC4xNiwgJ3NpbmUnLCAwLjE0LCBub3cgKyAwLjA3KTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdhcnJpdmUnOlxuICAgICAgICB0aGlzLnRvbmUoY3R4LCBidXMsIDQ0MCwgNDQwLCAwLjEyLCAndHJpYW5nbGUnLCAwLjE2LCBub3cpO1xuICAgICAgICB0aGlzLnRvbmUoY3R4LCBidXMsIDU1NC4zNywgNTU0LjM3LCAwLjE0LCAndHJpYW5nbGUnLCAwLjE2LCBub3cgKyAwLjA4KTtcbiAgICAgICAgdGhpcy50b25lKGN0eCwgYnVzLCA2NTkuMjUsIDY1OS4yNSwgMC4yMiwgJ3NpbmUnLCAwLjE4LCBub3cgKyAwLjE2KTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdyZW1peCc6XG4gICAgICAgIHRoaXMudG9uZShjdHgsIGJ1cywgNTIzLjI1LCA1MjMuMjUsIDAuMTEsICd0cmlhbmdsZScsIDAuMTgsIG5vdyk7XG4gICAgICAgIHRoaXMudG9uZShjdHgsIGJ1cywgNjU5LjI1LCA2NTkuMjUsIDAuMTEsICd0cmlhbmdsZScsIDAuMTgsIG5vdyArIDAuMDgpO1xuICAgICAgICB0aGlzLnRvbmUoY3R4LCBidXMsIDc4My45OSwgNzgzLjk5LCAwLjEyLCAndHJpYW5nbGUnLCAwLjE4LCBub3cgKyAwLjE2KTtcbiAgICAgICAgdGhpcy50b25lKGN0eCwgYnVzLCAxMDQ2LjUsIDEwNDYuNSwgMC4yOCwgJ3NpbmUnLCAwLjIsIG5vdyArIDAuMjQpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ21pc3Npb24nOlxuICAgICAgICB0aGlzLnRvbmUoY3R4LCBidXMsIDM5Mi4wLCAzOTIuMCwgMC4xMiwgJ3RyaWFuZ2xlJywgMC4yLCBub3cpO1xuICAgICAgICB0aGlzLnRvbmUoY3R4LCBidXMsIDQ5My44OCwgNDkzLjg4LCAwLjEyLCAndHJpYW5nbGUnLCAwLjIsIG5vdyArIDAuMSk7XG4gICAgICAgIHRoaXMudG9uZShjdHgsIGJ1cywgNTg3LjMzLCA1ODcuMzMsIDAuMTQsICd0cmlhbmdsZScsIDAuMiwgbm93ICsgMC4yKTtcbiAgICAgICAgdGhpcy50b25lKGN0eCwgYnVzLCA3ODMuOTksIDc4My45OSwgMC4zNiwgJ3NpbmUnLCAwLjIyLCBub3cgKyAwLjMxKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICd3YXJuaW5nJzpcbiAgICAgICAgdGhpcy50b25lKGN0eCwgYnVzLCAyOTMuNjYsIDI0Ni45NCwgMC4yMiwgJ3NpbmUnLCAwLjE4LCBub3cpO1xuICAgICAgICB0aGlzLnRvbmUoY3R4LCBidXMsIDIyMC4wLCAxOTYuMCwgMC4yOCwgJ3RyaWFuZ2xlJywgMC4xNiwgbm93ICsgMC4xOCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAncGFnZSc6XG4gICAgICAgIHRoaXMudG9uZShjdHgsIGJ1cywgNDIwLCAzMjAsIDAuMDcsICdzaW5lJywgMC4xLCBub3cpO1xuICAgICAgICBicmVhaztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRvbmUoXG4gICAgY3R4OiBBdWRpb0NvbnRleHQsXG4gICAgYnVzOiBHYWluTm9kZSxcbiAgICBmcmVxU3RhcnQ6IG51bWJlcixcbiAgICBmcmVxRW5kOiBudW1iZXIsXG4gICAgZHVyYXRpb246IG51bWJlcixcbiAgICB0eXBlOiBPc2NpbGxhdG9yVHlwZSxcbiAgICB2b2x1bWU6IG51bWJlcixcbiAgICBzdGFydFRpbWU6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gdHlwZTtcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXFTdGFydCwgc3RhcnRUaW1lKTtcbiAgICBpZiAoZnJlcVN0YXJ0ICE9PSBmcmVxRW5kKSB7XG4gICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoTWF0aC5tYXgoNDAsIGZyZXFFbmQpLCBzdGFydFRpbWUgKyBkdXJhdGlvbik7XG4gICAgfVxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIHN0YXJ0VGltZSk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHZvbHVtZSwgc3RhcnRUaW1lICsgMC4wMTUpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgc3RhcnRUaW1lICsgZHVyYXRpb24pO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgb3NjLnN0YXJ0KHN0YXJ0VGltZSk7XG4gICAgb3NjLnN0b3Aoc3RhcnRUaW1lICsgZHVyYXRpb24gKyAwLjAyKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEl0ZW1Db25maWcsIEl0ZW1JZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IElURU1TOiBSZWNvcmQ8SXRlbUlkLCBJdGVtQ29uZmlnPiA9IHtcbiAgcG90YXRvZXM6IHtcbiAgICBpZDogJ3BvdGF0b2VzJyxcbiAgICBuYW1lOiAnUG90YXRvZXMnLFxuICAgIG9yaWdpbjogJ3dlc3QnLFxuICAgIG9yaWdpbkxhYmVsOiAnTmV3IFdvcmxkJyxcbiAgICBjYXRlZ29yeTogJ2Nyb3AnLFxuICAgIGNvbG9yOiAnI0M5OTc1QicsXG4gICAgYWNjZW50Q29sb3I6ICcjN0I1MzI2JyxcbiAgICBjYWxvcmljVmFsdWU6IDM2LFxuICAgIGVjb2xvZ2ljYWxMb2FkOiAxMixcbiAgICBzaG9ydFRhZzogJyszNiBDYWwgXHUwMEI3IFR1YmVyJyxcbiAgICBkZXNjcmlwdGlvbjogJ0FuZGVhbiBoaWdobGFuZCB0dWJlciB0aGF0IHlpZWxkcyAzeCBtb3JlIGNhbG9yaWVzIHBlciBhY3JlIHRoYW4gd2hlYXQgaW4gY29vbCBFdXJvcGVhbiBzb2lscy4nLFxuICB9LFxuICBtYWl6ZToge1xuICAgIGlkOiAnbWFpemUnLFxuICAgIG5hbWU6ICdNYWl6ZScsXG4gICAgb3JpZ2luOiAnd2VzdCcsXG4gICAgb3JpZ2luTGFiZWw6ICdOZXcgV29ybGQnLFxuICAgIGNhdGVnb3J5OiAnY3JvcCcsXG4gICAgY29sb3I6ICcjRTVCOTNFJyxcbiAgICBhY2NlbnRDb2xvcjogJyM5QzcyMTInLFxuICAgIGNhbG9yaWNWYWx1ZTogMzAsXG4gICAgZWNvbG9naWNhbExvYWQ6IDgsXG4gICAgc2hvcnRUYWc6ICcrMzAgQ2FsIFx1MDBCNyBHcmFpbicsXG4gICAgZGVzY3JpcHRpb246ICdWZXJzYXRpbGUgTWVzb2FtZXJpY2FuIGNvcm4gdGhhdCB0aHJpdmVzIGluIHVwbGFuZHMgd2hlcmUgcmljZSBhbmQgd2hlYXQgc3RydWdnbGUuJyxcbiAgfSxcbiAgdG9tYXRvZXM6IHtcbiAgICBpZDogJ3RvbWF0b2VzJyxcbiAgICBuYW1lOiAnVG9tYXRvZXMnLFxuICAgIG9yaWdpbjogJ3dlc3QnLFxuICAgIG9yaWdpbkxhYmVsOiAnTmV3IFdvcmxkJyxcbiAgICBjYXRlZ29yeTogJ2Nyb3AnLFxuICAgIGNvbG9yOiAnI0Q2NDUzQScsXG4gICAgYWNjZW50Q29sb3I6ICcjOEIyMzFCJyxcbiAgICBjYWxvcmljVmFsdWU6IDE2LFxuICAgIGVjb2xvZ2ljYWxMb2FkOiAyLFxuICAgIHNob3J0VGFnOiAnKzE2IENhbCBcdTAwQjcgUmVtaXgnLFxuICAgIGRlc2NyaXB0aW9uOiAnTWVzb2FtZXJpY2FuIGZydWl0IHRoYXQgZGl2ZXJzaWZpZWQgTWVkaXRlcnJhbmVhbiBkaWV0cyBhbmQgY3JlYXRlZCBpY29uaWMgSXRhbGlhbiBzYXVjZXMuJyxcbiAgfSxcbiAgY2hpbGlfcGVwcGVyczoge1xuICAgIGlkOiAnY2hpbGlfcGVwcGVycycsXG4gICAgbmFtZTogJ0NoaWxpIFBlcHBlcnMnLFxuICAgIG9yaWdpbjogJ3dlc3QnLFxuICAgIG9yaWdpbkxhYmVsOiAnTmV3IFdvcmxkJyxcbiAgICBjYXRlZ29yeTogJ2Nyb3AnLFxuICAgIGNvbG9yOiAnI0M4MkIyQicsXG4gICAgYWNjZW50Q29sb3I6ICcjNkYxNDE0JyxcbiAgICBjYWxvcmljVmFsdWU6IDEyLFxuICAgIGVjb2xvZ2ljYWxMb2FkOiAyLFxuICAgIHNob3J0VGFnOiAnKzEyIENhbCBcdTAwQjcgU3BpY2UnLFxuICAgIGRlc2NyaXB0aW9uOiAnVml0YW1pbi1yaWNoIHNwaWN5IHBvZHMgdGhhdCB0cmFuc2Zvcm1lZCBjdWlzaW5lcyBhY3Jvc3MgVGhhaWxhbmQsIEluZGlhLCBTaWNodWFuLCBhbmQgV2VzdCBBZnJpY2EuJyxcbiAgfSxcbiAgY2Fzc2F2YToge1xuICAgIGlkOiAnY2Fzc2F2YScsXG4gICAgbmFtZTogJ0Nhc3NhdmEnLFxuICAgIG9yaWdpbjogJ3dlc3QnLFxuICAgIG9yaWdpbkxhYmVsOiAnTmV3IFdvcmxkJyxcbiAgICBjYXRlZ29yeTogJ2Nyb3AnLFxuICAgIGNvbG9yOiAnI0I4OUI3NCcsXG4gICAgYWNjZW50Q29sb3I6ICcjNjk1MzM4JyxcbiAgICBjYWxvcmljVmFsdWU6IDM0LFxuICAgIGVjb2xvZ2ljYWxMb2FkOiA2LFxuICAgIHNob3J0VGFnOiAnKzM0IENhbCBcdTAwQjcgSGFyZHknLFxuICAgIGRlc2NyaXB0aW9uOiAnRHJvdWdodC1yZXNpbGllbnQgU291dGggQW1lcmljYW4gcm9vdCB0aGF0IGJlY2FtZSBhIGxpZmVzYXZpbmcgc3RhcGxlIGFjcm9zcyB0cm9waWNhbCBBZnJpY2EgYW5kIEFzaWEuJyxcbiAgfSxcbiAgY2FjYW86IHtcbiAgICBpZDogJ2NhY2FvJyxcbiAgICBuYW1lOiAnQ2FjYW8nLFxuICAgIG9yaWdpbjogJ3dlc3QnLFxuICAgIG9yaWdpbkxhYmVsOiAnTmV3IFdvcmxkJyxcbiAgICBjYXRlZ29yeTogJ2Nyb3AnLFxuICAgIGNvbG9yOiAnIzczNDIyNycsXG4gICAgYWNjZW50Q29sb3I6ICcjNDIyMjExJyxcbiAgICBjYWxvcmljVmFsdWU6IDE0LFxuICAgIGVjb2xvZ2ljYWxMb2FkOiA1LFxuICAgIHNob3J0VGFnOiAnKzE0IENhbCBcdTAwQjcgTHV4dXJ5JyxcbiAgICBkZXNjcmlwdGlvbjogJ1NhY3JlZCBNZXNvYW1lcmljYW4gYmVhbiBwcml6ZWQgZm9yIGNlcmVtb25pYWwgZHJpbmtzIGFuZCBsYXRlciBFdXJvcGVhbiBjaG9jb2xhdGUgaG91c2VzLicsXG4gIH0sXG4gIHNpbHZlcjoge1xuICAgIGlkOiAnc2lsdmVyJyxcbiAgICBuYW1lOiAnQW5kZWFuIFNpbHZlcicsXG4gICAgb3JpZ2luOiAnd2VzdCcsXG4gICAgb3JpZ2luTGFiZWw6ICdOZXcgV29ybGQnLFxuICAgIGNhdGVnb3J5OiAncmVzb3VyY2UnLFxuICAgIGNvbG9yOiAnI0E3QjhDMicsXG4gICAgYWNjZW50Q29sb3I6ICcjNTI2NTcwJyxcbiAgICBjYWxvcmljVmFsdWU6IDE4LFxuICAgIGVjb2xvZ2ljYWxMb2FkOiAxNCxcbiAgICBzaG9ydFRhZzogJ0dsb2JhbCBUcmFkZScsXG4gICAgZGVzY3JpcHRpb246ICdNaW5lZCBpbiB0aGUgQW5kZXMgYW5kIHNoaXBwZWQgYWNyb3NzIHRoZSBQYWNpZmljIHRvIE1pbmcgQ2hpbmEsIGxpbmtpbmcgdGhlIGZpcnN0IGdsb2JhbCBlY29ub215LicsXG4gIH0sXG4gIGhvcnNlczoge1xuICAgIGlkOiAnaG9yc2VzJyxcbiAgICBuYW1lOiAnSG9yc2VzJyxcbiAgICBvcmlnaW46ICdlYXN0JyxcbiAgICBvcmlnaW5MYWJlbDogJ09sZCBXb3JsZCcsXG4gICAgY2F0ZWdvcnk6ICdsaXZlc3RvY2snLFxuICAgIGNvbG9yOiAnIzlDNUUzNicsXG4gICAgYWNjZW50Q29sb3I6ICcjNTgzMTE4JyxcbiAgICBjYWxvcmljVmFsdWU6IDIyLFxuICAgIGVjb2xvZ2ljYWxMb2FkOiAxNCxcbiAgICBzaG9ydFRhZzogJysyMiBNb2JpbGl0eScsXG4gICAgZGVzY3JpcHRpb246ICdSZWludHJvZHVjZWQgdG8gdGhlIEFtZXJpY2FzIGFmdGVyIDEwLDAwMCB5ZWFyczsgcmV2b2x1dGlvbml6ZWQgUGxhaW5zIGh1bnRpbmcsIHRyYXZlbCwgYW5kIGhlcmRpbmcuJyxcbiAgfSxcbiAgY2F0dGxlOiB7XG4gICAgaWQ6ICdjYXR0bGUnLFxuICAgIG5hbWU6ICdDYXR0bGUnLFxuICAgIG9yaWdpbjogJ2Vhc3QnLFxuICAgIG9yaWdpbkxhYmVsOiAnT2xkIFdvcmxkJyxcbiAgICBjYXRlZ29yeTogJ2xpdmVzdG9jaycsXG4gICAgY29sb3I6ICcjOEQ2OTUxJyxcbiAgICBhY2NlbnRDb2xvcjogJyM0RDM2MjgnLFxuICAgIGNhbG9yaWNWYWx1ZTogMjQsXG4gICAgZWNvbG9naWNhbExvYWQ6IDE2LFxuICAgIHNob3J0VGFnOiAnKzI0IENhbCBcdTAwQjcgSGVyZCcsXG4gICAgZGVzY3JpcHRpb246ICdCcm91Z2h0IG1lYXQsIG1pbGssIGxlYXRoZXIsIGFuZCBwbG93aW5nIHBvd2VyIHRvIHRoZSBBbWVyaWNhcywgd2hpbGUgcmVzaGFwaW5nIG5hdGl2ZSBncmFzc2xhbmRzLicsXG4gIH0sXG4gIHdoZWF0OiB7XG4gICAgaWQ6ICd3aGVhdCcsXG4gICAgbmFtZTogJ1doZWF0JyxcbiAgICBvcmlnaW46ICdlYXN0JyxcbiAgICBvcmlnaW5MYWJlbDogJ09sZCBXb3JsZCcsXG4gICAgY2F0ZWdvcnk6ICdjcm9wJyxcbiAgICBjb2xvcjogJyNEOEIxNTgnLFxuICAgIGFjY2VudENvbG9yOiAnIzhCNkIyMicsXG4gICAgY2Fsb3JpY1ZhbHVlOiAyNCxcbiAgICBlY29sb2dpY2FsTG9hZDogNSxcbiAgICBzaG9ydFRhZzogJysyNCBDYWwgXHUwMEI3IEJhbGFuY2UnLFxuICAgIGRlc2NyaXB0aW9uOiAnRXVyYXNpYW4gc3RhcGxlIGdyYWluIHRoYXQgZGl2ZXJzaWZpZWQgQW1lcmljYW4gYWdyaWN1bHR1cmUgYW5kIGhlbHBlZCBzdGFiaWxpemUgbG9jYWwgZm9vZCBzdXBwbGllcy4nLFxuICB9LFxuICBzdWdhcjoge1xuICAgIGlkOiAnc3VnYXInLFxuICAgIG5hbWU6ICdTdWdhcmNhbmUnLFxuICAgIG9yaWdpbjogJ2Vhc3QnLFxuICAgIG9yaWdpbkxhYmVsOiAnT2xkIFdvcmxkJyxcbiAgICBjYXRlZ29yeTogJ2Nyb3AnLFxuICAgIGNvbG9yOiAnIzg0QjU1OCcsXG4gICAgYWNjZW50Q29sb3I6ICcjNEE2RTJCJyxcbiAgICBjYWxvcmljVmFsdWU6IDE4LFxuICAgIGVjb2xvZ2ljYWxMb2FkOiAyMCxcbiAgICBzaG9ydFRhZzogJ0Nhc2ggQ3JvcCcsXG4gICAgZGVzY3JpcHRpb246ICdIaWdoLWRlbWFuZCBPbGQtV29ybGQgY3JvcCB0aGF0IGV4cGFuZGVkIHBsYW50YXRpb24gYWdyaWN1bHR1cmUgYW5kIHN0cmFpbmVkIGlzbGFuZCBlY29zeXN0ZW1zLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgSVRFTV9PUkRFUjogSXRlbUlkW10gPSBbXG4gICdwb3RhdG9lcycsXG4gICdtYWl6ZScsXG4gICd0b21hdG9lcycsXG4gICdjaGlsaV9wZXBwZXJzJyxcbiAgJ2Nhc3NhdmEnLFxuICAnY2FjYW8nLFxuICAnc2lsdmVyJyxcbiAgJ2hvcnNlcycsXG4gICdjYXR0bGUnLFxuICAnd2hlYXQnLFxuICAnc3VnYXInLFxuXTtcbiIsICJpbXBvcnQgeyBSZWdpb25Db25maWcsIFJlZ2lvbklkLCBWZWMyIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG4vKipcbiAqIFZlY3RvciBjb250aW5lbnQgcG9seWdvbnMgaW4gbm9ybWFsaXplZCBoZW1pc3BoZXJlIGNvb3JkaW5hdGVzOlxuICogeCwgeSBpbiBbLTEsIDFdIHJlbGF0aXZlIHRvIHRoZSBjZW50ZXIgb2YgZWFjaCBjaXJjdWxhciBoZW1pc3BoZXJlIGdsb2JlLlxuICovXG5leHBvcnQgaW50ZXJmYWNlIENvbnRpbmVudFNoYXBlIHtcbiAgaWQ6IHN0cmluZztcbiAgaGVtaXNwaGVyZTogJ3dlc3QnIHwgJ2Vhc3QnO1xuICByZWdpb25JZD86IFJlZ2lvbklkO1xuICBmaWxsOiBzdHJpbmc7XG4gIHBvaW50czogVmVjMltdO1xufVxuXG5leHBvcnQgY29uc3QgQ09OVElORU5UX1NIQVBFUzogQ29udGluZW50U2hhcGVbXSA9IFtcbiAgLy8gPT09IFdFU1RFUk4gSEVNSVNQSEVSRSAoQW1lcmljYXMpID09PVxuICAvLyBOb3J0aGVybiBDYW5hZGEgLyBBcmN0aWMgbGFuZG1hc3MgKG5vbi1pbnRlcmFjdGl2ZSBiYWNrZHJvcCBsYW5kKVxuICB7XG4gICAgaWQ6ICdhcmN0aWNfbmEnLFxuICAgIGhlbWlzcGhlcmU6ICd3ZXN0JyxcbiAgICBmaWxsOiAnI0M0Q0ZBOCcsXG4gICAgcG9pbnRzOiBbXG4gICAgICB7IHg6IC0wLjY2LCB5OiAtMC41OCB9LFxuICAgICAgeyB4OiAtMC40MiwgeTogLTAuNzQgfSxcbiAgICAgIHsgeDogLTAuMTAsIHk6IC0wLjc4IH0sXG4gICAgICB7IHg6IDAuMjIsIHk6IC0wLjcyIH0sXG4gICAgICB7IHg6IDAuMzQsIHk6IC0wLjU2IH0sXG4gICAgICB7IHg6IDAuMTYsIHk6IC0wLjQ0IH0sXG4gICAgICB7IHg6IC0wLjI1LCB5OiAtMC40MiB9LFxuICAgICAgeyB4OiAtMC41OCwgeTogLTAuNDYgfSxcbiAgICBdLFxuICB9LFxuICAvLyBFYXN0ZXJuICYgUGxhaW5zIE5vcnRoIEFtZXJpY2FcbiAge1xuICAgIGlkOiAnbm9ydGhfYW1lcmljYV9wb2x5JyxcbiAgICBoZW1pc3BoZXJlOiAnd2VzdCcsXG4gICAgcmVnaW9uSWQ6ICdub3J0aF9hbWVyaWNhJyxcbiAgICBmaWxsOiAnIzhGQjM3OCcsXG4gICAgcG9pbnRzOiBbXG4gICAgICB7IHg6IC0wLjU2LCB5OiAtMC40NiB9LFxuICAgICAgeyB4OiAwLjE2LCB5OiAtMC40NiB9LFxuICAgICAgeyB4OiAwLjM0LCB5OiAtMC4zNCB9LFxuICAgICAgeyB4OiAwLjI0LCB5OiAtMC4xNiB9LFxuICAgICAgeyB4OiAwLjA4LCB5OiAtMC4wNiB9LFxuICAgICAgeyB4OiAwLjAyLCB5OiAwLjA0IH0sXG4gICAgICB7IHg6IC0wLjEyLCB5OiAtMC4wNCB9LFxuICAgICAgeyB4OiAtMC4zNCwgeTogLTAuMDYgfSxcbiAgICAgIHsgeDogLTAuNTAsIHk6IC0wLjIyIH0sXG4gICAgXSxcbiAgfSxcbiAgLy8gTWVzb2FtZXJpY2EgJiBDZW50cmFsIExhbmQgQnJpZGdlXG4gIHtcbiAgICBpZDogJ21lc29hbWVyaWNhX3BvbHknLFxuICAgIGhlbWlzcGhlcmU6ICd3ZXN0JyxcbiAgICByZWdpb25JZDogJ21lc29hbWVyaWNhJyxcbiAgICBmaWxsOiAnI0MyOUE1MicsXG4gICAgcG9pbnRzOiBbXG4gICAgICB7IHg6IC0wLjM2LCB5OiAtMC4wNiB9LFxuICAgICAgeyB4OiAtMC4xMCwgeTogLTAuMDQgfSxcbiAgICAgIHsgeDogLTAuMDIsIHk6IDAuMDggfSxcbiAgICAgIHsgeDogMC4wNiwgeTogMC4xOCB9LFxuICAgICAgeyB4OiAtMC4wNiwgeTogMC4yMiB9LFxuICAgICAgeyB4OiAtMC4yMiwgeTogMC4xMiB9LFxuICAgIF0sXG4gIH0sXG4gIC8vIENhcmliYmVhbiBJc2xhbmRzICh2aXN1YWwgY2x1c3RlciBmb3IgTWVzb2FtZXJpY2EpXG4gIHtcbiAgICBpZDogJ2NhcmliYmVhbl9wb2x5JyxcbiAgICBoZW1pc3BoZXJlOiAnd2VzdCcsXG4gICAgcmVnaW9uSWQ6ICdtZXNvYW1lcmljYScsXG4gICAgZmlsbDogJyNDMjlBNTInLFxuICAgIHBvaW50czogW1xuICAgICAgeyB4OiAwLjA2LCB5OiAwLjA0IH0sXG4gICAgICB7IHg6IDAuMjIsIHk6IDAuMDYgfSxcbiAgICAgIHsgeDogMC4yNiwgeTogMC4xMiB9LFxuICAgICAgeyB4OiAwLjEyLCB5OiAwLjEyIH0sXG4gICAgXSxcbiAgfSxcbiAgLy8gQW5kZXMgJiBTb3V0aCBBbWVyaWNhXG4gIHtcbiAgICBpZDogJ2FuZGVzX3BvbHknLFxuICAgIGhlbWlzcGhlcmU6ICd3ZXN0JyxcbiAgICByZWdpb25JZDogJ2FuZGVzJyxcbiAgICBmaWxsOiAnIzZFOUI2RCcsXG4gICAgcG9pbnRzOiBbXG4gICAgICB7IHg6IDAuMDIsIHk6IDAuMTggfSxcbiAgICAgIHsgeDogMC4yOCwgeTogMC4yMCB9LFxuICAgICAgeyB4OiAwLjUwLCB5OiAwLjM0IH0sXG4gICAgICB7IHg6IDAuNDQsIHk6IDAuNTIgfSxcbiAgICAgIHsgeDogMC4yNCwgeTogMC42OCB9LFxuICAgICAgeyB4OiAwLjEwLCB5OiAwLjgwIH0sXG4gICAgICB7IHg6IC0wLjAyLCB5OiAwLjY2IH0sXG4gICAgICB7IHg6IC0wLjEwLCB5OiAwLjQ0IH0sXG4gICAgICB7IHg6IC0wLjA4LCB5OiAwLjI2IH0sXG4gICAgXSxcbiAgfSxcblxuICAvLyA9PT0gRUFTVEVSTiBIRU1JU1BIRVJFIChBZnJvLUV1cmFzaWEgJiBPY2VhbmlhKSA9PT1cbiAgLy8gV2VzdGVybiBFdXJvcGUgJiBNZWRpdGVycmFuZWFuXG4gIHtcbiAgICBpZDogJ2V1cm9wZV9wb2x5JyxcbiAgICBoZW1pc3BoZXJlOiAnZWFzdCcsXG4gICAgcmVnaW9uSWQ6ICdldXJvcGUnLFxuICAgIGZpbGw6ICcjN0U5RTcyJyxcbiAgICBwb2ludHM6IFtcbiAgICAgIHsgeDogLTAuNjgsIHk6IC0wLjM4IH0sXG4gICAgICB7IHg6IC0wLjU0LCB5OiAtMC42MCB9LFxuICAgICAgeyB4OiAtMC4yOCwgeTogLTAuNjggfSxcbiAgICAgIHsgeDogLTAuMTIsIHk6IC0wLjUyIH0sXG4gICAgICB7IHg6IC0wLjE4LCB5OiAtMC4zMiB9LFxuICAgICAgeyB4OiAtMC4zMiwgeTogLTAuMjYgfSxcbiAgICAgIHsgeDogLTAuNDQsIHk6IC0wLjMwIH0sXG4gICAgICB7IHg6IC0wLjU4LCB5OiAtMC4yNCB9LFxuICAgICAgeyB4OiAtMC43MCwgeTogLTAuMjggfSxcbiAgICBdLFxuICB9LFxuICAvLyBCcml0aXNoIElzbGVzIC8gSXJlbGFuZFxuICB7XG4gICAgaWQ6ICdpcmVsYW5kX2JyaXRhaW5fcG9seScsXG4gICAgaGVtaXNwaGVyZTogJ2Vhc3QnLFxuICAgIHJlZ2lvbklkOiAnZXVyb3BlJyxcbiAgICBmaWxsOiAnIzdFOUU3MicsXG4gICAgcG9pbnRzOiBbXG4gICAgICB7IHg6IC0wLjc2LCB5OiAtMC41MCB9LFxuICAgICAgeyB4OiAtMC42NiwgeTogLTAuNTQgfSxcbiAgICAgIHsgeDogLTAuNjQsIHk6IC0wLjQ0IH0sXG4gICAgICB7IHg6IC0wLjc0LCB5OiAtMC40MiB9LFxuICAgIF0sXG4gIH0sXG4gIC8vIE5vcnRoZXJuIEV1cmFzaWEgU3RlcHBlIChiYWNrZHJvcCBsYW5kKVxuICB7XG4gICAgaWQ6ICdub3J0aGVybl9ldXJhc2lhJyxcbiAgICBoZW1pc3BoZXJlOiAnZWFzdCcsXG4gICAgZmlsbDogJyNDNEM4QTUnLFxuICAgIHBvaW50czogW1xuICAgICAgeyB4OiAtMC4yNiwgeTogLTAuNjggfSxcbiAgICAgIHsgeDogMC4xNiwgeTogLTAuNzQgfSxcbiAgICAgIHsgeDogMC41OCwgeTogLTAuNjIgfSxcbiAgICAgIHsgeDogMC42OCwgeTogLTAuNDIgfSxcbiAgICAgIHsgeDogMC4yOCwgeTogLTAuMzYgfSxcbiAgICAgIHsgeDogLTAuMTYsIHk6IC0wLjM0IH0sXG4gICAgXSxcbiAgfSxcbiAgLy8gV2VzdCAmIENlbnRyYWwgQWZyaWNhIChwbHVzIFNhaGFyYS9Tb3V0aGVybiBBZnJpY2EpXG4gIHtcbiAgICBpZDogJ3dlc3RfYWZyaWNhX3BvbHknLFxuICAgIGhlbWlzcGhlcmU6ICdlYXN0JyxcbiAgICByZWdpb25JZDogJ3dlc3RfYWZyaWNhJyxcbiAgICBmaWxsOiAnI0M3OUI1OScsXG4gICAgcG9pbnRzOiBbXG4gICAgICB7IHg6IC0wLjY2LCB5OiAtMC4xOCB9LFxuICAgICAgeyB4OiAtMC4zNiwgeTogLTAuMjAgfSxcbiAgICAgIHsgeDogLTAuMTYsIHk6IC0wLjEyIH0sXG4gICAgICB7IHg6IC0wLjA2LCB5OiAwLjA4IH0sXG4gICAgICB7IHg6IC0wLjE4LCB5OiAwLjM2IH0sXG4gICAgICB7IHg6IC0wLjI4LCB5OiAwLjYyIH0sXG4gICAgICB7IHg6IC0wLjQyLCB5OiAwLjU2IH0sXG4gICAgICB7IHg6IC0wLjQ4LCB5OiAwLjI4IH0sXG4gICAgICB7IHg6IC0wLjY2LCB5OiAwLjEyIH0sXG4gICAgICB7IHg6IC0wLjc0LCB5OiAtMC4wNCB9LFxuICAgIF0sXG4gIH0sXG4gIC8vIEFyYWJpYW4gUGVuaW5zdWxhIC8gU291dGh3ZXN0IEFzaWEgY29ubmVjdG9yXG4gIHtcbiAgICBpZDogJ3N3X2FzaWEnLFxuICAgIGhlbWlzcGhlcmU6ICdlYXN0JyxcbiAgICBmaWxsOiAnI0NFQjQ4MicsXG4gICAgcG9pbnRzOiBbXG4gICAgICB7IHg6IC0wLjE4LCB5OiAtMC4zMiB9LFxuICAgICAgeyB4OiAwLjA0LCB5OiAtMC4zNCB9LFxuICAgICAgeyB4OiAwLjEyLCB5OiAtMC4xNiB9LFxuICAgICAgeyB4OiAtMC4wNCwgeTogLTAuMDYgfSxcbiAgICAgIHsgeDogLTAuMTYsIHk6IC0wLjE0IH0sXG4gICAgXSxcbiAgfSxcbiAgLy8gRWFzdCBBc2lhIChNaW5nIENoaW5hLCBLb3JlYSwgSmFwYW4pXG4gIHtcbiAgICBpZDogJ2Vhc3RfYXNpYV9wb2x5JyxcbiAgICBoZW1pc3BoZXJlOiAnZWFzdCcsXG4gICAgcmVnaW9uSWQ6ICdlYXN0X2FzaWEnLFxuICAgIGZpbGw6ICcjN0ZBMzg1JyxcbiAgICBwb2ludHM6IFtcbiAgICAgIHsgeDogMC4yMCwgeTogLTAuNDAgfSxcbiAgICAgIHsgeDogMC42MiwgeTogLTAuNDIgfSxcbiAgICAgIHsgeDogMC43NCwgeTogLTAuMjIgfSxcbiAgICAgIHsgeDogMC42NiwgeTogLTAuMDIgfSxcbiAgICAgIHsgeDogMC40NCwgeTogMC4wMiB9LFxuICAgICAgeyB4OiAwLjI0LCB5OiAtMC4xNCB9LFxuICAgIF0sXG4gIH0sXG4gIC8vIEphcGFuIEFyY2hpcGVsYWdvXG4gIHtcbiAgICBpZDogJ2phcGFuX3BvbHknLFxuICAgIGhlbWlzcGhlcmU6ICdlYXN0JyxcbiAgICByZWdpb25JZDogJ2Vhc3RfYXNpYScsXG4gICAgZmlsbDogJyM3RkEzODUnLFxuICAgIHBvaW50czogW1xuICAgICAgeyB4OiAwLjc4LCB5OiAtMC4zMCB9LFxuICAgICAgeyB4OiAwLjg0LCB5OiAtMC4yNiB9LFxuICAgICAgeyB4OiAwLjgwLCB5OiAtMC4xNCB9LFxuICAgICAgeyB4OiAwLjc0LCB5OiAtMC4xOCB9LFxuICAgIF0sXG4gIH0sXG4gIC8vIFNvdXRoICYgU291dGhlYXN0IEFzaWEgKEluZGlhLCBUaGFpbGFuZCwgTWFyaXRpbWUgU0UgQXNpYSlcbiAge1xuICAgIGlkOiAnc291dGhfc2VfYXNpYV9wb2x5JyxcbiAgICBoZW1pc3BoZXJlOiAnZWFzdCcsXG4gICAgcmVnaW9uSWQ6ICdzb3V0aF9zZV9hc2lhJyxcbiAgICBmaWxsOiAnIzg5QTg2QScsXG4gICAgcG9pbnRzOiBbXG4gICAgICB7IHg6IDAuMDgsIHk6IC0wLjIwIH0sXG4gICAgICB7IHg6IDAuMjgsIHk6IC0wLjE0IH0sXG4gICAgICB7IHg6IDAuNDgsIHk6IDAuMDAgfSxcbiAgICAgIHsgeDogMC41NiwgeTogMC4xOCB9LFxuICAgICAgeyB4OiAwLjQyLCB5OiAwLjI0IH0sXG4gICAgICB7IHg6IDAuMjgsIHk6IDAuMTIgfSxcbiAgICAgIHsgeDogMC4xOCwgeTogMC4yMCB9LFxuICAgICAgeyB4OiAwLjA4LCB5OiAwLjAyIH0sXG4gICAgXSxcbiAgfSxcbiAgLy8gU3BpY2UgSXNsYW5kcyAmIEF1c3RyYWxpYS9PY2VhbmlhXG4gIHtcbiAgICBpZDogJ29jZWFuaWFfcG9seScsXG4gICAgaGVtaXNwaGVyZTogJ2Vhc3QnLFxuICAgIHJlZ2lvbklkOiAnc291dGhfc2VfYXNpYScsXG4gICAgZmlsbDogJyNCNkEzNkQnLFxuICAgIHBvaW50czogW1xuICAgICAgeyB4OiAwLjQyLCB5OiAwLjM2IH0sXG4gICAgICB7IHg6IDAuNjYsIHk6IDAuMzYgfSxcbiAgICAgIHsgeDogMC43MiwgeTogMC41NCB9LFxuICAgICAgeyB4OiAwLjU2LCB5OiAwLjY0IH0sXG4gICAgICB7IHg6IDAuMzgsIHk6IDAuNTQgfSxcbiAgICBdLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFJFR0lPTlM6IFJlY29yZDxSZWdpb25JZCwgUmVnaW9uQ29uZmlnPiA9IHtcbiAgbm9ydGhfYW1lcmljYToge1xuICAgIGlkOiAnbm9ydGhfYW1lcmljYScsXG4gICAgbmFtZTogJ0Vhc3Rlcm4gTm9ydGggQW1lcmljYScsXG4gICAgc2hvcnROYW1lOiAnTi4gQW1lcmljYScsXG4gICAgaGVtaXNwaGVyZTogJ3dlc3QnLFxuICAgIGFuY2hvcjogeyB4OiAtMC4xNiwgeTogLTAuMjQgfSxcbiAgICBiYXNlQ29sb3I6ICcjOEZCMzc4JyxcbiAgICBib3JkZXJDb2xvcjogJyM0RTZCM0UnLFxuICAgIGluaXRpYWxQb3BNOiA2LFxuICAgIGluaXRpYWxDYWxvcmllczogMTAwLFxuICAgIG5hdGl2ZUl0ZW1zOiBbJ21haXplJ10sXG4gICAgaW5pdGlhbGx5VW5sb2NrZWQ6IGZhbHNlLFxuICAgIGNsaW1hdGVOb3RlOiAnVGVtcGVyYXRlIHdvb2RsYW5kcyBhbmQgdmFzdCBncmFzc2xhbmRzOyB0cmFuc2Zvcm1lZCBieSBPbGQtV29ybGQgaG9yc2VzIGFuZCBncmFpbnMuJyxcbiAgfSxcbiAgbWVzb2FtZXJpY2E6IHtcbiAgICBpZDogJ21lc29hbWVyaWNhJyxcbiAgICBuYW1lOiAnTWVzb2FtZXJpY2EgJiBDYXJpYmJlYW4nLFxuICAgIHNob3J0TmFtZTogJ01lc29hbWVyaWNhJyxcbiAgICBoZW1pc3BoZXJlOiAnd2VzdCcsXG4gICAgYW5jaG9yOiB7IHg6IC0wLjEyLCB5OiAwLjA2IH0sXG4gICAgYmFzZUNvbG9yOiAnI0MyOUE1MicsXG4gICAgYm9yZGVyQ29sb3I6ICcjN0E1QjI1JyxcbiAgICBpbml0aWFsUG9wTTogMjUsXG4gICAgaW5pdGlhbENhbG9yaWVzOiAxMDQsXG4gICAgbmF0aXZlSXRlbXM6IFsnbWFpemUnLCAndG9tYXRvZXMnLCAnY2hpbGlfcGVwcGVycycsICdjYWNhbyddLFxuICAgIGluaXRpYWxseVVubG9ja2VkOiB0cnVlLFxuICAgIGNsaW1hdGVOb3RlOiAnQ3JhZGxlIG9mIG1haXplLCB0b21hdG9lcywgY2hpbGllcywgYW5kIGNhY2FvOyBmaXJzdCBwb2ludCBvZiAxNDkyIHRyYW5zYXRsYW50aWMgY29udGFjdC4nLFxuICB9LFxuICBhbmRlczoge1xuICAgIGlkOiAnYW5kZXMnLFxuICAgIG5hbWU6ICdBbmRlcyAmIFNvdXRoIEFtZXJpY2EnLFxuICAgIHNob3J0TmFtZTogJ0FuZGVzJyxcbiAgICBoZW1pc3BoZXJlOiAnd2VzdCcsXG4gICAgYW5jaG9yOiB7IHg6IDAuMTYsIHk6IDAuNDIgfSxcbiAgICBiYXNlQ29sb3I6ICcjNkU5QjZEJyxcbiAgICBib3JkZXJDb2xvcjogJyMzQjVFM0InLFxuICAgIGluaXRpYWxQb3BNOiAyNCxcbiAgICBpbml0aWFsQ2Fsb3JpZXM6IDEwNSxcbiAgICBuYXRpdmVJdGVtczogWydwb3RhdG9lcycsICdjYXNzYXZhJywgJ3NpbHZlciddLFxuICAgIGluaXRpYWxseVVubG9ja2VkOiB0cnVlLFxuICAgIGNsaW1hdGVOb3RlOiAnSGlnaC1hbHRpdHVkZSB0ZXJyYWNlZCBmYXJtcyBob21lIHRvIHBvdGF0b2VzLCBBbWF6b25pYW4gY2Fzc2F2YSwgYW5kIFBvdG9zaSBzaWx2ZXIuJyxcbiAgfSxcbiAgZXVyb3BlOiB7XG4gICAgaWQ6ICdldXJvcGUnLFxuICAgIG5hbWU6ICdXZXN0ZXJuIEV1cm9wZScsXG4gICAgc2hvcnROYW1lOiAnVy4gRXVyb3BlJyxcbiAgICBoZW1pc3BoZXJlOiAnZWFzdCcsXG4gICAgYW5jaG9yOiB7IHg6IC0wLjQ2LCB5OiAtMC40MiB9LFxuICAgIGJhc2VDb2xvcjogJyM3RTlFNzInLFxuICAgIGJvcmRlckNvbG9yOiAnIzQ0NUUzQicsXG4gICAgaW5pdGlhbFBvcE06IDY4LFxuICAgIGluaXRpYWxDYWxvcmllczogOTYsXG4gICAgbmF0aXZlSXRlbXM6IFsnd2hlYXQnLCAnaG9yc2VzJywgJ2NhdHRsZSddLFxuICAgIGluaXRpYWxseVVubG9ja2VkOiB0cnVlLFxuICAgIGNsaW1hdGVOb3RlOiAnQ29vbCBBdGxhbnRpYyAmIE1lZGl0ZXJyYW5lYW4gY2xpbWF0ZXM7IGVhZ2VyIGZvciBoaWdoLWNhbG9yaWUgY3JvcHMgdG8gZW5kIGZyZXF1ZW50IGZhbWluZXMuJyxcbiAgfSxcbiAgd2VzdF9hZnJpY2E6IHtcbiAgICBpZDogJ3dlc3RfYWZyaWNhJyxcbiAgICBuYW1lOiAnV2VzdCAmIENlbnRyYWwgQWZyaWNhJyxcbiAgICBzaG9ydE5hbWU6ICdXLiBBZnJpY2EnLFxuICAgIGhlbWlzcGhlcmU6ICdlYXN0JyxcbiAgICBhbmNob3I6IHsgeDogLTAuNDQsIHk6IDAuMDYgfSxcbiAgICBiYXNlQ29sb3I6ICcjQzc5QjU5JyxcbiAgICBib3JkZXJDb2xvcjogJyM3RTVBMjQnLFxuICAgIGluaXRpYWxQb3BNOiA1MixcbiAgICBpbml0aWFsQ2Fsb3JpZXM6IDk4LFxuICAgIG5hdGl2ZUl0ZW1zOiBbJ3N1Z2FyJ10sXG4gICAgaW5pdGlhbGx5VW5sb2NrZWQ6IGZhbHNlLFxuICAgIGNsaW1hdGVOb3RlOiAnVHJvcGljYWwgc2F2YW5uYXMgYW5kIGZvcmVzdCBraW5nZG9tcyB3aGVyZSBkcm91Z2h0LWhhcmR5IGNhc3NhdmEgYW5kIG1haXplIHJlc2hhcGVkIGRpZXRzLicsXG4gIH0sXG4gIHNvdXRoX3NlX2FzaWE6IHtcbiAgICBpZDogJ3NvdXRoX3NlX2FzaWEnLFxuICAgIG5hbWU6ICdTb3V0aCAmIFNvdXRoZWFzdCBBc2lhJyxcbiAgICBzaG9ydE5hbWU6ICdTICYgU0UgQXNpYScsXG4gICAgaGVtaXNwaGVyZTogJ2Vhc3QnLFxuICAgIGFuY2hvcjogeyB4OiAwLjM0LCB5OiAwLjA4IH0sXG4gICAgYmFzZUNvbG9yOiAnIzg5QTg2QScsXG4gICAgYm9yZGVyQ29sb3I6ICcjNEE2MzM0JyxcbiAgICBpbml0aWFsUG9wTTogMTI4LFxuICAgIGluaXRpYWxDYWxvcmllczogMTAyLFxuICAgIG5hdGl2ZUl0ZW1zOiBbJ3N1Z2FyJ10sXG4gICAgaW5pdGlhbGx5VW5sb2NrZWQ6IGZhbHNlLFxuICAgIGNsaW1hdGVOb3RlOiAnTW9uc29vbiBzcGljZSBodWJzIGZyb20gSW5kaWEgdG8gVGhhaWxhbmQ7IGNoaWxpIHBlcHBlcnMgcmV2b2x1dGlvbml6ZWQgcmVnaW9uYWwgY3Vpc2luZXMuJyxcbiAgfSxcbiAgZWFzdF9hc2lhOiB7XG4gICAgaWQ6ICdlYXN0X2FzaWEnLFxuICAgIG5hbWU6ICdFYXN0IEFzaWEnLFxuICAgIHNob3J0TmFtZTogJ0Vhc3QgQXNpYScsXG4gICAgaGVtaXNwaGVyZTogJ2Vhc3QnLFxuICAgIGFuY2hvcjogeyB4OiAwLjQ4LCB5OiAtMC4yMiB9LFxuICAgIGJhc2VDb2xvcjogJyM3RkEzODUnLFxuICAgIGJvcmRlckNvbG9yOiAnIzQwNjA0NicsXG4gICAgaW5pdGlhbFBvcE06IDEzNSxcbiAgICBpbml0aWFsQ2Fsb3JpZXM6IDEwMyxcbiAgICBuYXRpdmVJdGVtczogW10sXG4gICAgaW5pdGlhbGx5VW5sb2NrZWQ6IGZhbHNlLFxuICAgIGNsaW1hdGVOb3RlOiAnTWluZyBDaGluYSBhbmQgbmVpZ2hib3JzOyBOZXctV29ybGQgbWFpemUsIHN3ZWV0IHBvdGF0b2VzLCBhbmQgQW5kZWFuIHNpbHZlciBmdWVsZWQgYSBodWdlIGJvb20uJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBSRUdJT05fT1JERVI6IFJlZ2lvbklkW10gPSBbXG4gICdtZXNvYW1lcmljYScsXG4gICdhbmRlcycsXG4gICdub3J0aF9hbWVyaWNhJyxcbiAgJ2V1cm9wZScsXG4gICd3ZXN0X2FmcmljYScsXG4gICdzb3V0aF9zZV9hc2lhJyxcbiAgJ2Vhc3RfYXNpYScsXG5dO1xuIiwgImltcG9ydCB7IElURU1TIH0gZnJvbSAnLi9kYXRhL2l0ZW1zJztcbmltcG9ydCB7IENPTlRJTkVOVF9TSEFQRVMsIFJFR0lPTl9PUkRFUiwgUkVHSU9OUyB9IGZyb20gJy4vZGF0YS9yZWdpb25zJztcbmltcG9ydCB7IEl0ZW1JZCwgUmVnaW9uSWQsIFNpbVNuYXBzaG90LCBWZWMyIH0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBHbG9iZUxheW91dCB7XG4gIGN4OiBudW1iZXI7XG4gIGN5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBNYXBMYXlvdXQge1xuICB3aWR0aDogbnVtYmVyO1xuICBoZWlnaHQ6IG51bWJlcjtcbiAgcG9ydHJhaXQ6IGJvb2xlYW47XG4gIHdlc3Q6IEdsb2JlTGF5b3V0O1xuICBlYXN0OiBHbG9iZUxheW91dDtcbiAgcGluUG9zaXRpb25zOiBSZWNvcmQ8UmVnaW9uSWQsIFZlYzI+O1xuICBwaW5SYWRpdXM6IG51bWJlcjtcbn1cblxuZnVuY3Rpb24gaGV4VG9SZ2IoaGV4OiBzdHJpbmcpOiBbbnVtYmVyLCBudW1iZXIsIG51bWJlcl0ge1xuICBjb25zdCBjbGVhbiA9IGhleC5yZXBsYWNlKCcjJywgJycpO1xuICBjb25zdCBuID0gcGFyc2VJbnQoY2xlYW4sIDE2KTtcbiAgcmV0dXJuIFsobiA+PiAxNikgJiAyNTUsIChuID4+IDgpICYgMjU1LCBuICYgMjU1XTtcbn1cblxuZnVuY3Rpb24gcmdiVG9Dc3MocjogbnVtYmVyLCBnOiBudW1iZXIsIGI6IG51bWJlciwgYSA9IDEpOiBzdHJpbmcge1xuICByZXR1cm4gYSA8IDFcbiAgICA/IGByZ2JhKCR7TWF0aC5yb3VuZChyKX0sICR7TWF0aC5yb3VuZChnKX0sICR7TWF0aC5yb3VuZChiKX0sICR7YX0pYFxuICAgIDogYHJnYigke01hdGgucm91bmQocil9LCAke01hdGgucm91bmQoZyl9LCAke01hdGgucm91bmQoYil9KWA7XG59XG5cbi8qKlxuICogRGVzYXR1cmF0ZXMgYSB2aWJyYW50IGJvdGFuaWNhbCBjb250aW5lbnQgY29sb3Igc21vb3RobHkgdG93YXJkIGEgbXV0ZWQgd2FybSBzbGF0ZS1wYXJjaG1lbnRcbiAqIHdoZW4gYSByZWdpb24gZXhwZXJpZW5jZXMgY2Fsb3JpYyBkZWZpY2l0LCBtb25vY3VsdHVyZSBib3R0bGVuZWNrLCBvciBlcGlkZW1pYyBzaG9jay5cbiAqL1xuZnVuY3Rpb24gYXBwbHlTdHJlc3NEZXNhdHVyYXRpb24oaGV4OiBzdHJpbmcsIHN0cmVzczogbnVtYmVyKTogc3RyaW5nIHtcbiAgY29uc3QgW3IsIGcsIGJdID0gaGV4VG9SZ2IoaGV4KTtcbiAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHN0cmVzcykpO1xuICBpZiAoY2xhbXBlZCA8PSAwLjAxKSByZXR1cm4gaGV4O1xuICBjb25zdCBsdW0gPSByICogMC4zICsgZyAqIDAuNTkgKyBiICogMC4xMTtcbiAgLy8gQmxlbmQgc2xpZ2h0bHkgdG93YXJkIHdhcm0gc2VwaWEtZ3JleSBzbyBkZXNhdHVyYXRpb24gbG9va3MgY2FydG9ncmFwaGljICYgbGVnaWJsZVxuICBjb25zdCB0YXJnZXRSID0gbHVtICogMC45NiArIDEwO1xuICBjb25zdCB0YXJnZXRHID0gbHVtICogMC45MiArIDU7XG4gIGNvbnN0IHRhcmdldEIgPSBsdW0gKiAwLjg2O1xuICBjb25zdCB0ID0gY2xhbXBlZCAqIDAuODI7XG4gIHJldHVybiByZ2JUb0NzcyhcbiAgICByICsgKHRhcmdldFIgLSByKSAqIHQsXG4gICAgZyArICh0YXJnZXRHIC0gZykgKiB0LFxuICAgIGIgKyAodGFyZ2V0QiAtIGIpICogdFxuICApO1xufVxuXG5leHBvcnQgY2xhc3MgQXRsYXNSZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBsYXlvdXQ6IE1hcExheW91dDtcbiAgcHJpdmF0ZSBhbmltVGltZSA9IDA7XG4gIHByaXZhdGUgcG9pbnRlclBvczogVmVjMiB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgaW5pdGlhbGl6ZSAyRCBjYW52YXMgY29udGV4dCcpO1xuICAgIH1cbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgICB0aGlzLmxheW91dCA9IHRoaXMuY29tcHV0ZUxheW91dChjYW52YXMuY2xpZW50V2lkdGggfHwgMTI4MCwgY2FudmFzLmNsaWVudEhlaWdodCB8fCA3MjApO1xuICB9XG5cbiAgc2V0UG9pbnRlcihwb3M6IFZlYzIgfCBudWxsKTogdm9pZCB7XG4gICAgdGhpcy5wb2ludGVyUG9zID0gcG9zO1xuICB9XG5cbiAgcmVzaXplKHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKHdpZHRoICogZHByKSk7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcihoZWlnaHQgKiBkcHIpKTtcbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0oZHByLCAwLCAwLCBkcHIsIDAsIDApO1xuICAgIHRoaXMubGF5b3V0ID0gdGhpcy5jb21wdXRlTGF5b3V0KHdpZHRoLCBoZWlnaHQpO1xuICB9XG5cbiAgZ2V0TGF5b3V0KCk6IE1hcExheW91dCB7XG4gICAgcmV0dXJuIHRoaXMubGF5b3V0O1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlTGF5b3V0KHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogTWFwTGF5b3V0IHtcbiAgICBjb25zdCBwb3J0cmFpdCA9IHdpZHRoIDwgaGVpZ2h0ICogMC45MjtcbiAgICBjb25zdCBzaG9ydExhbmRzY2FwZSA9ICFwb3J0cmFpdCAmJiBoZWlnaHQgPCA1MjA7XG4gICAgLy8gUmVzZXJ2ZSBjbGVhbiB2ZXJ0aWNhbCBzYWZlIHpvbmVzIGZvciB0b3AgSFVEIGFuZCBib3R0b20gRXhjaGFuZ2UvVHV0b3JpYWwgc3RhY2tcbiAgICBjb25zdCB0b3BQYWQgPSBwb3J0cmFpdCA/IDE4MiA6IHNob3J0TGFuZHNjYXBlID8gNjQgOiA5NDtcbiAgICBjb25zdCBib3R0b21QYWQgPSBwb3J0cmFpdCA/IDE4NCA6IHNob3J0TGFuZHNjYXBlID8gMTA0IDogMTM2O1xuICAgIGNvbnN0IHNpZGVQYWQgPSBwb3J0cmFpdCA/IDE4IDogMjg7XG5cbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyMjAsIHdpZHRoIC0gc2lkZVBhZCAqIDIpO1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDIyMCwgaGVpZ2h0IC0gdG9wUGFkIC0gYm90dG9tUGFkKTtcblxuICAgIGxldCB3ZXN0OiBHbG9iZUxheW91dDtcbiAgICBsZXQgZWFzdDogR2xvYmVMYXlvdXQ7XG5cbiAgICBpZiAocG9ydHJhaXQpIHtcbiAgICAgIGNvbnN0IGdhcCA9IDE2O1xuICAgICAgY29uc3QgciA9IE1hdGgubWluKGF2YWlsVyAqIDAuNDUsIChhdmFpbEggLSBnYXApIC8gNC4wOCk7XG4gICAgICBjb25zdCBjeCA9IHdpZHRoICogMC41O1xuICAgICAgY29uc3QgbWlkWSA9IHRvcFBhZCArIGF2YWlsSCAqIDAuNTtcbiAgICAgIHdlc3QgPSB7IGN4LCBjeTogbWlkWSAtIHIgLSBnYXAgKiAwLjUsIHIgfTtcbiAgICAgIGVhc3QgPSB7IGN4LCBjeTogbWlkWSArIHIgKyBnYXAgKiAwLjUsIHIgfTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgZ2FwID0gTWF0aC5taW4oMzYsIGF2YWlsVyAqIDAuMDM1KTtcbiAgICAgIGNvbnN0IHIgPSBNYXRoLm1pbigoYXZhaWxXIC0gZ2FwKSAvIDQuMDYsIGF2YWlsSCAqIDAuNDcpO1xuICAgICAgY29uc3QgbWlkWCA9IHdpZHRoICogMC41O1xuICAgICAgY29uc3QgY3kgPSB0b3BQYWQgKyBhdmFpbEggKiAwLjUyO1xuICAgICAgd2VzdCA9IHsgY3g6IG1pZFggLSByIC0gZ2FwICogMC41LCBjeSwgciB9O1xuICAgICAgZWFzdCA9IHsgY3g6IG1pZFggKyByICsgZ2FwICogMC41LCBjeSwgciB9O1xuICAgIH1cblxuICAgIGNvbnN0IHBpblBvc2l0aW9ucyA9IHt9IGFzIFJlY29yZDxSZWdpb25JZCwgVmVjMj47XG4gICAgZm9yIChjb25zdCBpZCBvZiBSRUdJT05fT1JERVIpIHtcbiAgICAgIGNvbnN0IGNmZyA9IFJFR0lPTlNbaWRdO1xuICAgICAgY29uc3QgZyA9IGNmZy5oZW1pc3BoZXJlID09PSAnd2VzdCcgPyB3ZXN0IDogZWFzdDtcbiAgICAgIHBpblBvc2l0aW9uc1tpZF0gPSB7XG4gICAgICAgIHg6IGcuY3ggKyBjZmcuYW5jaG9yLnggKiBnLnIsXG4gICAgICAgIHk6IGcuY3kgKyBjZmcuYW5jaG9yLnkgKiBnLnIsXG4gICAgICB9O1xuICAgIH1cblxuICAgIGNvbnN0IHBpblJhZGl1cyA9IE1hdGgubWF4KDE1LCBNYXRoLm1pbigyNCwgd2VzdC5yICogMC4xMTUpKTtcblxuICAgIHJldHVybiB7XG4gICAgICB3aWR0aCxcbiAgICAgIGhlaWdodCxcbiAgICAgIHBvcnRyYWl0LFxuICAgICAgd2VzdCxcbiAgICAgIGVhc3QsXG4gICAgICBwaW5Qb3NpdGlvbnMsXG4gICAgICBwaW5SYWRpdXMsXG4gICAgfTtcbiAgfVxuXG4gIGhpdFRlc3RSZWdpb24oeDogbnVtYmVyLCB5OiBudW1iZXIsIHNuYXA6IFNpbVNuYXBzaG90KTogUmVnaW9uSWQgfCBudWxsIHtcbiAgICBjb25zdCBoaXRSID0gTWF0aC5tYXgoMjYsIHRoaXMubGF5b3V0LnBpblJhZGl1cyArIDE0KTtcbiAgICBsZXQgY2xvc2VzdDogUmVnaW9uSWQgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSBJbmZpbml0eTtcblxuICAgIGZvciAoY29uc3QgaWQgb2YgUkVHSU9OX09SREVSKSB7XG4gICAgICBpZiAoIXNuYXAucmVnaW9uc1tpZF0udW5sb2NrZWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgcCA9IHRoaXMubGF5b3V0LnBpblBvc2l0aW9uc1tpZF07XG4gICAgICBjb25zdCBkID0gTWF0aC5oeXBvdCh4IC0gcC54LCB5IC0gcC55KTtcbiAgICAgIGlmIChkIDw9IGhpdFIgJiYgZCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgY2xvc2VzdCA9IGlkO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gY2xvc2VzdDtcbiAgfVxuXG4gIHJlbmRlcihzbmFwOiBTaW1TbmFwc2hvdCwgZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYW5pbVRpbWUgKz0gZHQ7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0LCB3ZXN0LCBlYXN0IH0gPSB0aGlzLmxheW91dDtcblxuICAgIC8vIDEuIFdhcm0gUGFyY2htZW50IEF0bGFzIEJhY2tncm91bmRcbiAgICBjb25zdCBiZ0dyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICB3aWR0aCAqIDAuNSxcbiAgICAgIGhlaWdodCAqIDAuNDUsXG4gICAgICBNYXRoLm1pbih3aWR0aCwgaGVpZ2h0KSAqIDAuMSxcbiAgICAgIHdpZHRoICogMC41LFxuICAgICAgaGVpZ2h0ICogMC41LFxuICAgICAgTWF0aC5tYXgod2lkdGgsIGhlaWdodCkgKiAwLjc4XG4gICAgKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDAsICcjRjdGMUUyJyk7XG4gICAgYmdHcmFkLmFkZENvbG9yU3RvcCgwLjY1LCAnI0VGRTVDRScpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMSwgJyNERkNGQUYnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gYmdHcmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3aWR0aCwgaGVpZ2h0KTtcblxuICAgIC8vIFN1YnRsZSBib3RhbmljYWwgcGFwZXIgYm9yZGVyIGZyYW1lXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMjIsIDk1LCA1OCwgMC4yNSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY3R4LnN0cm9rZVJlY3QoMTAsIDEwLCB3aWR0aCAtIDIwLCBoZWlnaHQgLSAyMCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTIyLCA5NSwgNTgsIDAuMTIpJztcbiAgICBjdHguc3Ryb2tlUmVjdCgxNSwgMTUsIHdpZHRoIC0gMzAsIGhlaWdodCAtIDMwKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gMi4gUmVuZGVyIFR3aW4gSGVtaXNwaGVyZXNcbiAgICB0aGlzLmRyYXdIZW1pc3BoZXJlKGN0eCwgd2VzdCwgJ3dlc3QnLCAnV0VTVEVSTiBIRU1JU1BIRVJFIFx1MDBCNyBORVcgV09STEQnLCBzbmFwKTtcbiAgICB0aGlzLmRyYXdIZW1pc3BoZXJlKGN0eCwgZWFzdCwgJ2Vhc3QnLCAnRUFTVEVSTiBIRU1JU1BIRVJFIFx1MDBCNyBPTEQgV09STEQnLCBzbmFwKTtcblxuICAgIC8vIDMuIERlY29yYXRpdmUgQ29tcGFzcyBSb3NlIGluIHRoZSBjZW50ZXIgYnJpZGdlXG4gICAgdGhpcy5kcmF3Q29tcGFzc1Jvc2UoY3R4KTtcblxuICAgIC8vIDQuIEVzdGFibGlzaGVkIFRyYWRlIFJvdXRlcyAoQ3VydmVkIEJlemllciBBcmNzKVxuICAgIHRoaXMuZHJhd1RyYWRlUm91dGVzKGN0eCwgc25hcCk7XG5cbiAgICAvLyA1LiBJbnRlcmFjdGl2ZSBUYXJnZXQgUHJldmlldyBMaW5lIHdoZW4gc2VsZWN0aW5nIGRlc3RpbmF0aW9uXG4gICAgaWYgKHNuYXAuc2VsZWN0ZWRTb3VyY2UgJiYgc25hcC5zZWxlY3RlZEl0ZW0gJiYgdGhpcy5wb2ludGVyUG9zKSB7XG4gICAgICB0aGlzLmRyYXdUYXJnZXRpbmdQcmV2aWV3KGN0eCwgc25hcC5zZWxlY3RlZFNvdXJjZSwgdGhpcy5wb2ludGVyUG9zLCBzbmFwLnNlbGVjdGVkSXRlbSk7XG4gICAgfVxuXG4gICAgLy8gNi4gQWN0aXZlIFNoaXBtZW50cyAoQW5pbWF0ZWQgVmVzc2VscyBhbG9uZyBBcmNzKVxuICAgIHRoaXMuZHJhd1NoaXBtZW50cyhjdHgsIHNuYXApO1xuXG4gICAgLy8gNy4gUmVnaW9uIE1lZGFsbGlvbnMgJiBMYWJlbHNcbiAgICB0aGlzLmRyYXdSZWdpb25QaW5zKGN0eCwgc25hcCk7XG5cbiAgICAvLyA4LiBGbG9hdGluZyBDYWxvcmljIC8gRXZlbnQgQ2FsbG91dHNcbiAgICB0aGlzLmRyYXdDYWxsb3V0cyhjdHgsIHNuYXApO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SGVtaXNwaGVyZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBnbG9iZTogR2xvYmVMYXlvdXQsXG4gICAgaGVtaXNwaGVyZTogJ3dlc3QnIHwgJ2Vhc3QnLFxuICAgIGxhYmVsOiBzdHJpbmcsXG4gICAgc25hcDogU2ltU25hcHNob3RcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgeyBjeCwgY3ksIHIgfSA9IGdsb2JlO1xuXG4gICAgY3R4LnNhdmUoKTtcblxuICAgIC8vIE91dGVyIHBhcmNobWVudCBkcm9wLXNoYWRvdyAmIGJyYXNzIGNhcnRvZ3JhcGhpYyByaW5nXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCByICsgNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg0MywgMzMsIDI0LCAwLjA4KSc7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIENsaXAgdG8gb2NlYW4gZ2xvYmVcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICAvLyBSaWNoIE9jZWFuIFRlYWwgLyBOYXZ5IEdyYWRpZW50XG4gICAgY29uc3Qgb2NlYW5HcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgY3ggLSByICogMC4yMixcbiAgICAgIGN5IC0gciAqIDAuMjUsXG4gICAgICByICogMC4xLFxuICAgICAgY3gsXG4gICAgICBjeSxcbiAgICAgIHIgKiAxLjA1XG4gICAgKTtcbiAgICBvY2VhbkdyYWQuYWRkQ29sb3JTdG9wKDAsICcjMjM2NDc4Jyk7XG4gICAgb2NlYW5HcmFkLmFkZENvbG9yU3RvcCgwLjU4LCAnIzE3NDg1OScpO1xuICAgIG9jZWFuR3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwRjMyNDAnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gb2NlYW5HcmFkO1xuICAgIGN0eC5maWxsUmVjdChjeCAtIHIsIGN5IC0gciwgciAqIDIsIHIgKiAyKTtcblxuICAgIC8vIFN1YnRsZSBMYXRpdHVkZSAmIExvbmdpdHVkZSBHcmF0aWN1bGUgKyBSaHVtYiBMaW5lc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIzMiwgMjIwLCAxOTIsIDAuMTQpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICAvLyBMYXRpdHVkZXNcbiAgICBmb3IgKGNvbnN0IGxhdCBvZiBbLTAuNiwgLTAuMywgMCwgMC4zLCAwLjZdKSB7XG4gICAgICBjb25zdCB5ID0gY3kgKyBsYXQgKiByO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhjeCAtIHIsIHkpO1xuICAgICAgY3R4LmxpbmVUbyhjeCArIHIsIHkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICAvLyBDdXJ2ZWQgTWVyaWRpYW5zXG4gICAgZm9yIChjb25zdCBsb24gb2YgWy0wLjU1LCAtMC4yNSwgMCwgMC4yNSwgMC41NV0pIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKGN4LCBjeSwgTWF0aC5hYnMobG9uKSAqIHIgKyAwLjUsIHIsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBEcmF3IFZlY3RvciBDb250aW5lbnRzIGZvciB0aGlzIGhlbWlzcGhlcmVcbiAgICBmb3IgKGNvbnN0IHNoYXBlIG9mIENPTlRJTkVOVF9TSEFQRVMpIHtcbiAgICAgIGlmIChzaGFwZS5oZW1pc3BoZXJlICE9PSBoZW1pc3BoZXJlKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHJlZ1N0YXRlID0gc2hhcGUucmVnaW9uSWQgPyBzbmFwLnJlZ2lvbnNbc2hhcGUucmVnaW9uSWRdIDogbnVsbDtcbiAgICAgIGNvbnN0IGlzVW5sb2NrZWQgPSByZWdTdGF0ZSA/IHJlZ1N0YXRlLnVubG9ja2VkIDogdHJ1ZTtcbiAgICAgIGNvbnN0IHN0cmVzcyA9IHJlZ1N0YXRlID8gcmVnU3RhdGUuc3RyZXNzIDogMDtcblxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgc2hhcGUucG9pbnRzLmZvckVhY2goKHB0LCBpZHgpID0+IHtcbiAgICAgICAgY29uc3QgcHggPSBjeCArIHB0LnggKiByO1xuICAgICAgICBjb25zdCBweSA9IGN5ICsgcHQueSAqIHI7XG4gICAgICAgIGlmIChpZHggPT09IDApIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHB4LCBweSk7XG4gICAgICB9KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcblxuICAgICAgLy8gQ29hc3RhbCBzaGFsbG93LXdhdGVyIGhhbG9cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMzAsIDE5OCwgMjA2LCAwLjI4KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gNjtcbiAgICAgIGN0eC5saW5lSm9pbiA9ICdyb3VuZCc7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgICAvLyBDb250aW5lbnQgYm90YW5pY2FsIGZpbGwgKHdpdGggc21vb3RoIHN0cmVzcyBkZXNhdHVyYXRpb24gb3IgbG9ja2VkIHBhcmNobWVudCBtaXN0KVxuICAgICAgaWYgKCFpc1VubG9ja2VkKSB7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzlCQTQ5QSc7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gYXBwbHlTdHJlc3NEZXNhdHVyYXRpb24oc2hhcGUuZmlsbCwgc3RyZXNzKTtcbiAgICAgIH1cbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIFN1YnRsZSBib3RhbmljYWwgaGF0Y2hpbmcgLyBoaWdobGlnaHQgc3Ryb2tlIGZvciBob3ZlcmVkIG9yIHNlbGVjdGVkIHJlZ2lvblxuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IHNoYXBlLnJlZ2lvbklkICYmIHNuYXAuc2VsZWN0ZWRTb3VyY2UgPT09IHNoYXBlLnJlZ2lvbklkO1xuICAgICAgY29uc3QgaXNIb3ZlcmVkID0gc2hhcGUucmVnaW9uSWQgJiYgc25hcC5ob3ZlcmVkUmVnaW9uID09PSBzaGFwZS5yZWdpb25JZDtcblxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaXNTZWxlY3RlZFxuICAgICAgICA/ICcjRjdENTYwJ1xuICAgICAgICA6IGlzSG92ZXJlZFxuICAgICAgICA/ICcjRkZGNEM4J1xuICAgICAgICA6ICdyZ2JhKDU2LCA0NCwgMjgsIDAuNTUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSBpc1NlbGVjdGVkID8gMi42IDogaXNIb3ZlcmVkID8gMi4wIDogMS4zO1xuICAgICAgY3R4LmxpbmVKb2luID0gJ3JvdW5kJztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpOyAvLyBlbmQgZ2xvYmUgY2xpcFxuXG4gICAgLy8gQ3Jpc3AgRG91YmxlIENhcnRvZ3JhcGhpYyBHbG9iZSBSaW1cbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzZFNTUzNSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIHIgKyA0LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMTAsIDg1LCA1MywgMC40NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEhlbWlzcGhlcmUgVGl0bGUgUGxhcXVlIGJlbG93IG9yIGFib3ZlIHJpbVxuICAgIGNvbnN0IGZvbnRTaXplID0gTWF0aC5tYXgoMTAsIE1hdGgubWluKDEyLCByICogMC4wNjgpKTtcbiAgICBjdHguZm9udCA9IGA3MDAgJHtmb250U2l6ZX1weCBTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWZgO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyM1RDQ2MkInO1xuICAgIGN0eC5maWxsVGV4dChsYWJlbCwgY3gsIGN5IC0gciAtIDEwKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDb21wYXNzUm9zZShjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCk6IHZvaWQge1xuICAgIGNvbnN0IHsgd2VzdCwgZWFzdCwgcG9ydHJhaXQgfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGN4ID0gcG9ydHJhaXQgPyB3ZXN0LmN4ICsgd2VzdC5yICogMC43OCA6ICh3ZXN0LmN4ICsgZWFzdC5jeCkgKiAwLjU7XG4gICAgY29uc3QgY3kgPSBwb3J0cmFpdCA/ICh3ZXN0LmN5ICsgZWFzdC5jeSkgKiAwLjUgOiB3ZXN0LmN5ICsgd2VzdC5yICogMC43MjtcbiAgICBjb25zdCBzaXplID0gTWF0aC5tYXgoMTQsIE1hdGgubWluKDI0LCB3ZXN0LnIgKiAwLjEyKSk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoY3gsIGN5KTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMTAsIDg1LCA1MywgMC41NSknO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxMTAsIDg1LCA1MywgMC42NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgY3R4LnJvdGF0ZShNYXRoLlBJIC8gMik7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDAsIC1zaXplKTtcbiAgICAgIGN0eC5saW5lVG8oc2l6ZSAqIDAuMjIsIC1zaXplICogMC4yMik7XG4gICAgICBjdHgubGluZVRvKDAsIDApO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygwLCAtc2l6ZSk7XG4gICAgICBjdHgubGluZVRvKC1zaXplICogMC4yMiwgLXNpemUgKiAwLjIyKTtcbiAgICAgIGN0eC5saW5lVG8oMCwgMCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgMCwgc2l6ZSAqIDAuMTYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNGN0YxRTInO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGdldEN1cnZlQ29udHJvbFBvaW50KGZyb206IFZlYzIsIHRvOiBWZWMyKTogVmVjMiB7XG4gICAgY29uc3QgbXggPSAoZnJvbS54ICsgdG8ueCkgKiAwLjU7XG4gICAgY29uc3QgbXkgPSAoZnJvbS55ICsgdG8ueSkgKiAwLjU7XG4gICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QodG8ueCAtIGZyb20ueCwgdG8ueSAtIGZyb20ueSk7XG4gICAgLy8gQXJjaCBnZW50bHkgdXB3YXJkIGZvciBjbGVhciB2aXN1YWwgc2VwYXJhdGlvblxuICAgIHJldHVybiB7XG4gICAgICB4OiBteCxcbiAgICAgIHk6IG15IC0gTWF0aC5taW4oOTUsIGRpc3QgKiAwLjIyKSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBldmFsUXVhZEJlemllcihwMDogVmVjMiwgcDE6IFZlYzIsIHAyOiBWZWMyLCB0OiBudW1iZXIpOiBWZWMyIHtcbiAgICBjb25zdCBpbnYgPSAxIC0gdDtcbiAgICByZXR1cm4ge1xuICAgICAgeDogaW52ICogaW52ICogcDAueCArIDIgKiBpbnYgKiB0ICogcDEueCArIHQgKiB0ICogcDIueCxcbiAgICAgIHk6IGludiAqIGludiAqIHAwLnkgKyAyICogaW52ICogdCAqIHAxLnkgKyB0ICogdCAqIHAyLnksXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RyYWRlUm91dGVzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzbmFwOiBTaW1TbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IHsgcGluUG9zaXRpb25zIH0gPSB0aGlzLmxheW91dDtcbiAgICBmb3IgKGNvbnN0IHJvdXRlIG9mIHNuYXAucm91dGVzKSB7XG4gICAgICBjb25zdCBwMCA9IHBpblBvc2l0aW9uc1tyb3V0ZS5mcm9tXTtcbiAgICAgIGNvbnN0IHAyID0gcGluUG9zaXRpb25zW3JvdXRlLnRvXTtcbiAgICAgIGNvbnN0IHAxID0gdGhpcy5nZXRDdXJ2ZUNvbnRyb2xQb2ludChwMCwgcDIpO1xuICAgICAgY29uc3QgaXRlbSA9IElURU1TW3JvdXRlLml0ZW1dO1xuXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgLy8gU29mdCBkYXJrIGJhY2tpbmcgc3Ryb2tlIGZvciBjb250cmFzdCBvdmVyIGJvdGggb2NlYW4gYW5kIGxhbmRcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocDAueCwgcDAueSk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhwMS54LCBwMS55LCBwMi54LCBwMi55KTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIwLCAzMiwgMzgsIDAuMzYpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0LjI7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIEFuaW1hdGVkIGRhc2hlZCBib3RhbmljYWwgdHJhZGUgbGluZVxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhwMC54LCBwMC55KTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHAxLngsIHAxLnksIHAyLngsIHAyLnkpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaXRlbS5jb2xvcjtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjI7XG4gICAgICBjdHguc2V0TGluZURhc2goWzcsIDVdKTtcbiAgICAgIGN0eC5saW5lRGFzaE9mZnNldCA9IC10aGlzLmFuaW1UaW1lICogMjI7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIFRyYXZlbGluZyBjYXJnbyBnbG93IHBpcCBhbG9uZyBlc3RhYmxpc2hlZCByb3V0ZVxuICAgICAgY29uc3QgcGlwID0gdGhpcy5ldmFsUXVhZEJlemllcihwMCwgcDEsIHAyLCByb3V0ZS5wdWxzZSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHBpcC54LCBwaXAueSwgMy4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNGRkY5RTgnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VGFyZ2V0aW5nUHJldmlldyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBzb3VyY2VJZDogUmVnaW9uSWQsXG4gICAgdGFyZ2V0UG9zOiBWZWMyLFxuICAgIGl0ZW1JZDogSXRlbUlkXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHAwID0gdGhpcy5sYXlvdXQucGluUG9zaXRpb25zW3NvdXJjZUlkXTtcbiAgICBjb25zdCBwMSA9IHRoaXMuZ2V0Q3VydmVDb250cm9sUG9pbnQocDAsIHRhcmdldFBvcyk7XG4gICAgY29uc3QgaXRlbSA9IElURU1TW2l0ZW1JZF07XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHAwLngsIHAwLnkpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHAxLngsIHAxLnksIHRhcmdldFBvcy54LCB0YXJnZXRQb3MueSk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gaXRlbS5jb2xvcjtcbiAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICBjdHguc2V0TGluZURhc2goWzYsIDZdKTtcbiAgICBjdHgubGluZURhc2hPZmZzZXQgPSAtdGhpcy5hbmltVGltZSAqIDM1O1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U2hpcG1lbnRzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzbmFwOiBTaW1TbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IHsgcGluUG9zaXRpb25zIH0gPSB0aGlzLmxheW91dDtcbiAgICBmb3IgKGNvbnN0IHMgb2Ygc25hcC5zaGlwbWVudHMpIHtcbiAgICAgIGNvbnN0IHAwID0gcGluUG9zaXRpb25zW3MuZnJvbV07XG4gICAgICBjb25zdCBwMiA9IHBpblBvc2l0aW9uc1tzLnRvXTtcbiAgICAgIGNvbnN0IHAxID0gdGhpcy5nZXRDdXJ2ZUNvbnRyb2xQb2ludChwMCwgcDIpO1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5ldmFsUXVhZEJlemllcihwMCwgcDEsIHAyLCBzLnByb2dyZXNzKTtcbiAgICAgIGNvbnN0IGl0ZW0gPSBJVEVNU1tzLml0ZW1dO1xuXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgLy8gQWN0aXZlIGdvbGRlbiBhcmMgdHJhY2VcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocDAueCwgcDAueSk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhwMS54LCBwMS55LCBwMi54LCBwMi55KTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI0NywgMjEzLCA5NiwgMC43OCknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuODtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gTWluaWF0dXJlIHdvb2RlbiBjYXJhdmVsIC8gY2FyZ28gbWVkYWxsaW9uXG4gICAgICBjdHgudHJhbnNsYXRlKHBvcy54LCBwb3MueSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIDAsIDEyLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNGN0YxRTInO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGl0ZW0uYWNjZW50Q29sb3I7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi40O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBTaW1wbGUgc2FpbCBpY29uIGluc2lkZSBtZWRhbGxpb25cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oLTUsIDQpO1xuICAgICAgY3R4LmxpbmVUbyg1LCA0KTtcbiAgICAgIGN0eC5saW5lVG8oMywgNyk7XG4gICAgICBjdHgubGluZVRvKC0zLCA3KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzVEM0MyMCc7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDAsIC02KTtcbiAgICAgIGN0eC5saW5lVG8oNiwgMik7XG4gICAgICBjdHgubGluZVRvKDAsIDIpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGl0ZW0uY29sb3I7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdSZWdpb25QaW5zKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzbmFwOiBTaW1TbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IHsgcGluUG9zaXRpb25zLCBwaW5SYWRpdXMgfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDQuMik7XG5cbiAgICBmb3IgKGNvbnN0IGlkIG9mIFJFR0lPTl9PUkRFUikge1xuICAgICAgY29uc3QgY2ZnID0gUkVHSU9OU1tpZF07XG4gICAgICBjb25zdCBzdCA9IHNuYXAucmVnaW9uc1tpZF07XG4gICAgICBjb25zdCBwb3MgPSBwaW5Qb3NpdGlvbnNbaWRdO1xuXG4gICAgICBjdHguc2F2ZSgpO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdHV0b3JpYWwgb3IgdGFyZ2V0IGhpZ2hsaWdodHNcbiAgICAgIGNvbnN0IGlzVHV0b3JpYWxUYXJnZXQgPVxuICAgICAgICBzbmFwLnR1dG9yaWFsLmFjdGl2ZSAmJlxuICAgICAgICAoKHNuYXAudHV0b3JpYWwuc3RlcCA9PT0gMCAmJiBpZCA9PT0gJ2FuZGVzJykgfHxcbiAgICAgICAgICAoc25hcC50dXRvcmlhbC5zdGVwID09PSAyICYmIGlkID09PSAnZXVyb3BlJykpO1xuICAgICAgY29uc3QgaXNWYWxpZERlc3QgPVxuICAgICAgICBzbmFwLnNlbGVjdGVkU291cmNlICE9PSBudWxsICYmXG4gICAgICAgIHNuYXAuc2VsZWN0ZWRJdGVtICE9PSBudWxsICYmXG4gICAgICAgIHNuYXAuc2VsZWN0ZWRTb3VyY2UgIT09IGlkICYmXG4gICAgICAgIHN0LnVubG9ja2VkO1xuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IHNuYXAuc2VsZWN0ZWRTb3VyY2UgPT09IGlkO1xuXG4gICAgICAvLyBQdWxzaW5nIGdvbGRlbiBhdXJhIGZvciB0dXRvcmlhbCBvciB2YWxpZCB0cmFuc2ZlciBkZXN0aW5hdGlvbnNcbiAgICAgIGlmIChpc1R1dG9yaWFsVGFyZ2V0IHx8IGlzVmFsaWREZXN0KSB7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhwb3MueCwgcG9zLnksIHBpblJhZGl1cyArIDYgKyBwdWxzZSAqIDYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaXNUdXRvcmlhbFRhcmdldFxuICAgICAgICAgID8gYHJnYmEoMjUwLCAyMDQsIDY1LCAkezAuNTUgKyBwdWxzZSAqIDAuNDV9KWBcbiAgICAgICAgICA6IGByZ2JhKDI0NywgMjEzLCA5NiwgJHswLjM4ICsgcHVsc2UgKiAwLjM1fSlgO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gaXNUdXRvcmlhbFRhcmdldCA/IDMuMiA6IDIuMjtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyBNZWRhbGxpb24gc2hhZG93XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHBvcy54LCBwb3MueSArIDIsIHBpblJhZGl1cywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE4LCAyMiwgMjQsIDAuMzUpJztcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIE1lZGFsbGlvbiBib2R5XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHBvcy54LCBwb3MueSwgcGluUmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBpZiAoIXN0LnVubG9ja2VkKSB7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI0Q1Q0ZDMSc7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gc3Quc3RyZXNzID4gMC4yNSA/ICcjRTZEREQwJyA6ICcjRkFGNEU2JztcbiAgICAgIH1cbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIFJpbmcgY29sb3IgcmVmbGVjdHMgc2VsZWN0aW9uLCBzdHJlc3MsIG9yIGx1c2ggaGVhbHRoXG4gICAgICBjdHgubGluZVdpZHRoID0gaXNTZWxlY3RlZCA/IDMuNSA6IDIuNDtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICFzdC51bmxvY2tlZFxuICAgICAgICA/ICcjOEI4NTc5J1xuICAgICAgICA6IGlzU2VsZWN0ZWRcbiAgICAgICAgPyAnI0U2QTgxNydcbiAgICAgICAgOiBzdC5zdHJlc3MgPiAwLjRcbiAgICAgICAgPyAnI0E2NDYzRSdcbiAgICAgICAgOiBjZmcuYm9yZGVyQ29sb3I7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIElubmVyIGNvbnRlbnQ6IFBvcHVsYXRpb24gbnVtYmVyIG9yIExvY2sgbWFya1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgaWYgKCFzdC51bmxvY2tlZCkge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyM2QjY2NUQnO1xuICAgICAgICBjdHguZm9udCA9IGA3MDAgJHtNYXRoLnJvdW5kKHBpblJhZGl1cyAqIDAuNjIpfXB4IFNwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZmA7XG4gICAgICAgIGN0eC5maWxsVGV4dCgnTE9DSycsIHBvcy54LCBwb3MueSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gc3Quc3RyZXNzID4gMC40ID8gJyM3QTJFMjgnIDogJyMyQjIxMTgnO1xuICAgICAgICBjdHguZm9udCA9IGA3MDAgJHtNYXRoLnJvdW5kKHBpblJhZGl1cyAqIDAuNjgpfXB4IFNwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZmA7XG4gICAgICAgIGN0eC5maWxsVGV4dChgJHtNYXRoLnJvdW5kKHN0LnBvcHVsYXRpb25NKX1NYCwgcG9zLngsIHBvcy55KTtcbiAgICAgIH1cblxuICAgICAgLy8gQ3Jpc3AgTmFtZSBQaWxsIGJlbG93IG1lZGFsbGlvblxuICAgICAgY29uc3QgbGFiZWxZID0gcG9zLnkgKyBwaW5SYWRpdXMgKyAxMztcbiAgICAgIGNvbnN0IGxhYmVsVGV4dCA9IGNmZy5zaG9ydE5hbWU7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTJweCBTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnO1xuICAgICAgY29uc3QgdGV4dFcgPSBjdHgubWVhc3VyZVRleHQobGFiZWxUZXh0KS53aWR0aDtcbiAgICAgIGNvbnN0IHBpbGxXID0gdGV4dFcgKyAxNDtcbiAgICAgIGNvbnN0IHBpbGxIID0gMTk7XG5cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5yb3VuZFJlY3QocG9zLnggLSBwaWxsVyAqIDAuNSwgbGFiZWxZIC0gcGlsbEggKiAwLjUsIHBpbGxXLCBwaWxsSCwgOSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gc3QudW5sb2NrZWRcbiAgICAgICAgPyAncmdiYSgyNiwgMjIsIDE4LCAwLjgyKSdcbiAgICAgICAgOiAncmdiYSg2MCwgNTgsIDU0LCAwLjY4KSc7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gc3QudW5sb2NrZWQgPyAnI0ZBRjRFNicgOiAnI0Q1RDBDNSc7XG4gICAgICBjdHguZmlsbFRleHQobGFiZWxUZXh0LCBwb3MueCwgbGFiZWxZICsgMC41KTtcblxuICAgICAgLy8gU3RyZXNzIC8gRGVmaWNpdCBzdGF0dXMgYmFkZ2UgYWJvdmUgbWVkYWxsaW9uIHdoZW4gc3RyZXNzZWRcbiAgICAgIGlmIChzdC51bmxvY2tlZCAmJiBzdC5zdHJlc3MgPiAwLjI1ICYmIHN0LnN0cmVzc1JlYXNvbikge1xuICAgICAgICBjb25zdCBiYWRnZVkgPSBwb3MueSAtIHBpblJhZGl1cyAtIDEyO1xuICAgICAgICBjdHguZm9udCA9ICc3MDAgMTAuNXB4IFNwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZic7XG4gICAgICAgIGNvbnN0IGJ3ID0gY3R4Lm1lYXN1cmVUZXh0KHN0LnN0cmVzc1JlYXNvbikud2lkdGggKyAxMjtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgucm91bmRSZWN0KHBvcy54IC0gYncgKiAwLjUsIGJhZGdlWSAtIDksIGJ3LCAxOCwgOCk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNDUsIDUwLCA0MiwgMC45MiknO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNGRkY1RUUnO1xuICAgICAgICBjdHguZmlsbFRleHQoc3Quc3RyZXNzUmVhc29uLCBwb3MueCwgYmFkZ2VZICsgMC41KTtcbiAgICAgIH1cblxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdDYWxsb3V0cyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc25hcDogU2ltU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCB7IHBpblBvc2l0aW9ucywgcGluUmFkaXVzIH0gPSB0aGlzLmxheW91dDtcbiAgICBmb3IgKGNvbnN0IGMgb2Ygc25hcC5jYWxsb3V0cykge1xuICAgICAgY29uc3QgYmFzZSA9IHBpblBvc2l0aW9uc1tjLnJlZ2lvbklkXTtcbiAgICAgIGNvbnN0IHQgPSBjLmFnZSAvIGMubWF4QWdlO1xuICAgICAgY29uc3QgeSA9IGJhc2UueSAtIHBpblJhZGl1cyAtIDE2IC0gdCAqIDM0O1xuICAgICAgY29uc3QgYWxwaGEgPSB0IDwgMC43NSA/IDEgOiAoMSAtIHQpIC8gMC4yNTtcblxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIGFscGhhKSk7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTNweCBTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnO1xuICAgICAgY29uc3QgdyA9IGN0eC5tZWFzdXJlVGV4dChjLnRleHQpLndpZHRoICsgMTY7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgucm91bmRSZWN0KGJhc2UueCAtIHcgKiAwLjUsIHkgLSAxMSwgdywgMjIsIDEwKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTAsIDI0NCwgMjMwLCAwLjk2KSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYy5jb2xvcjtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjg7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzJCMjExOCc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICBjdHguZmlsbFRleHQoYy50ZXh0LCBiYXNlLngsIHkgKyAwLjUpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDb25jZXB0Q2FyZCwgQ29uY2VwdElkLCBDdWxpbmFyeVJlbWl4LCBHbG9zc2FyeUVudHJ5LCBNaXNzaW9uQ29uZmlnIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTUlTU0lPTlM6IE1pc3Npb25Db25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAnbTFfcG90YXRvZXMnLFxuICAgIG51bWJlcjogMSxcbiAgICB0aXRsZTogJ1RoZSBBbmRlYW4gU3VwZXJmb29kJyxcbiAgICBlcmFMYWJlbDogJ0VyYSBJIFx1MDBCNyAxNDkyXHUyMDEzMTU0MCcsXG4gICAgc3VtbWFyeTogJ0JyaW5nIG51dHJpZW50LWRlbnNlIFBvdGF0b2VzIGZyb20gdGhlIEFuZGVzIHRvIFdlc3Rlcm4gRXVyb3BlIHRvIHNwYXJrIGEgY2Fsb3JpYyBib29tLicsXG4gICAgb2JqZWN0aXZlSGludDogJ1RyYW5zZmVyIFBvdGF0b2VzIGZyb20gQW5kZXMgXHUyMTkyIFdlc3Rlcm4gRXVyb3BlJyxcbiAgICByZXF1aXJlbWVudHM6IFtcbiAgICAgIHsgZnJvbTogJ2FuZGVzJywgdG86ICdldXJvcGUnLCBpdGVtOiAncG90YXRvZXMnLCBsYWJlbDogJ1BvdGF0b2VzIFx1MjE5MiBXZXN0ZXJuIEV1cm9wZScgfSxcbiAgICBdLFxuICAgIHVubG9ja3NSZWdpb25zOiBbJ3dlc3RfYWZyaWNhJywgJ3NvdXRoX3NlX2FzaWEnXSxcbiAgICByZXdhcmRTY29yZTogMjUwLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtMl9zcGljZV9jYXNzYXZhJyxcbiAgICBudW1iZXI6IDIsXG4gICAgdGl0bGU6ICdTcGljZSwgSGVhdCAmIEhhcmR5IFJvb3RzJyxcbiAgICBlcmFMYWJlbDogJ0VyYSBJSSBcdTAwQjcgMTU0MFx1MjAxMzE1OTAnLFxuICAgIHN1bW1hcnk6ICdUcmFjZSBob3cgTmV3LVdvcmxkIENoaWxpIFBlcHBlcnMgcmVtYWRlIEFzaWFuIGNvb2tpbmcgYW5kIENhc3NhdmEgZm9ydGlmaWVkIEFmcmljYW4gZm9vZCBzZWN1cml0eS4nLFxuICAgIG9iamVjdGl2ZUhpbnQ6ICdTZW5kIENoaWxpIFBlcHBlcnMgXHUyMTkyIFMgJiBTRSBBc2lhLCBhbmQgQ2Fzc2F2YSBcdTIxOTIgV2VzdCBBZnJpY2EnLFxuICAgIHJlcXVpcmVtZW50czogW1xuICAgICAgeyB0bzogJ3NvdXRoX3NlX2FzaWEnLCBpdGVtOiAnY2hpbGlfcGVwcGVycycsIGxhYmVsOiAnQ2hpbGkgUGVwcGVycyBcdTIxOTIgUyAmIFNFIEFzaWEnIH0sXG4gICAgICB7IHRvOiAnd2VzdF9hZnJpY2EnLCBpdGVtOiAnY2Fzc2F2YScsIGxhYmVsOiAnQ2Fzc2F2YSBcdTIxOTIgV2VzdCBBZnJpY2EnIH0sXG4gICAgXSxcbiAgICB1bmxvY2tzUmVnaW9uczogWydub3J0aF9hbWVyaWNhJ10sXG4gICAgcmV3YXJkU2NvcmU6IDM1MCxcbiAgfSxcbiAge1xuICAgIGlkOiAnbTNfcGxhaW5zX2NvbnRhY3QnLFxuICAgIG51bWJlcjogMyxcbiAgICB0aXRsZTogJ1BsYWlucyBUcmFuc2Zvcm1hdGlvbiAmIENvbnRhY3QnLFxuICAgIGVyYUxhYmVsOiAnRXJhIElJSSBcdTAwQjcgMTU5MFx1MjAxMzE2NDAnLFxuICAgIHN1bW1hcnk6ICdJbnRyb2R1Y2UgT2xkLVdvcmxkIEhvcnNlcyB0byBFYXN0ZXJuIE5vcnRoIEFtZXJpY2EgYW5kIG9ic2VydmUgdGhlIHByb2ZvdW5kIGVjb2xvZ2ljYWwgYW5kIGRlbW9ncmFwaGljIHNoaWZ0cy4nLFxuICAgIG9iamVjdGl2ZUhpbnQ6ICdUcmFuc2ZlciBIb3JzZXMgZnJvbSBXZXN0ZXJuIEV1cm9wZSBcdTIxOTIgRWFzdGVybiBOb3J0aCBBbWVyaWNhJyxcbiAgICByZXF1aXJlbWVudHM6IFtcbiAgICAgIHsgdG86ICdub3J0aF9hbWVyaWNhJywgaXRlbTogJ2hvcnNlcycsIGxhYmVsOiAnSG9yc2VzIFx1MjE5MiBFYXN0ZXJuIE5vcnRoIEFtZXJpY2EnIH0sXG4gICAgXSxcbiAgICB1bmxvY2tzUmVnaW9uczogWydlYXN0X2FzaWEnXSxcbiAgICByZXdhcmRTY29yZTogMzUwLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtNF9kaXZlcnNpZnknLFxuICAgIG51bWJlcjogNCxcbiAgICB0aXRsZTogJ0N1bGluYXJ5IFJlbWl4ICYgRWNvbG9naWNhbCBCYWxhbmNlJyxcbiAgICBlcmFMYWJlbDogJ0VyYSBJViBcdTAwQjcgMTY0MFx1MjAxMzE3MDAnLFxuICAgIHN1bW1hcnk6ICdQcmV2ZW50IG1vbm9jdWx0dXJlIGJvdHRsZW5lY2tzIGJ5IGJyaW5naW5nIFRvbWF0b2VzIHRvIEV1cm9wZSBhbmQgZGl2ZXJzaWZ5aW5nIE1lc29hbWVyaWNhIHdpdGggV2hlYXQuJyxcbiAgICBvYmplY3RpdmVIaW50OiAnU2VuZCBUb21hdG9lcyBcdTIxOTIgV2VzdGVybiBFdXJvcGUsIGFuZCBXaGVhdCBcdTIxOTIgTWVzb2FtZXJpY2EnLFxuICAgIHJlcXVpcmVtZW50czogW1xuICAgICAgeyB0bzogJ2V1cm9wZScsIGl0ZW06ICd0b21hdG9lcycsIGxhYmVsOiAnVG9tYXRvZXMgXHUyMTkyIFdlc3Rlcm4gRXVyb3BlJyB9LFxuICAgICAgeyB0bzogJ21lc29hbWVyaWNhJywgaXRlbTogJ3doZWF0JywgbGFiZWw6ICdXaGVhdCBcdTIxOTIgTWVzb2FtZXJpY2EnIH0sXG4gICAgXSxcbiAgICB1bmxvY2tzUmVnaW9uczogW10sXG4gICAgcmV3YXJkU2NvcmU6IDQwMCxcbiAgfSxcbiAge1xuICAgIGlkOiAnbTVfc2lsdmVyX3dlYicsXG4gICAgbnVtYmVyOiA1LFxuICAgIHRpdGxlOiAnVGhlIEdsb2JhbCBTaWx2ZXIgJiBDYWxvcmllIFdlYicsXG4gICAgZXJhTGFiZWw6ICdFcmEgViBcdTAwQjcgMTcwMFx1MjAxMzE3NTAnLFxuICAgIHN1bW1hcnk6ICdDb21wbGV0ZSB0aGUgcGxhbmV0YXJ5IG5ldHdvcmsgYnkgbGlua2luZyBBbmRlYW4gU2lsdmVyIGFuZCBNYWl6ZSB0byBFYXN0IEFzaWEgdmlhIHRoZSBQYWNpZmljLicsXG4gICAgb2JqZWN0aXZlSGludDogJ1NlbmQgQW5kZWFuIFNpbHZlciBcdTIxOTIgRWFzdCBBc2lhLCBhbmQgTWFpemUgXHUyMTkyIEVhc3QgQXNpYScsXG4gICAgcmVxdWlyZW1lbnRzOiBbXG4gICAgICB7IHRvOiAnZWFzdF9hc2lhJywgaXRlbTogJ3NpbHZlcicsIGxhYmVsOiAnQW5kZWFuIFNpbHZlciBcdTIxOTIgRWFzdCBBc2lhJyB9LFxuICAgICAgeyB0bzogJ2Vhc3RfYXNpYScsIGl0ZW06ICdtYWl6ZScsIGxhYmVsOiAnTWFpemUgXHUyMTkyIEVhc3QgQXNpYScgfSxcbiAgICBdLFxuICAgIHVubG9ja3NSZWdpb25zOiBbXSxcbiAgICByZXdhcmRTY29yZTogNTAwLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IENVTElOQVJZX1JFTUlYRVM6IEN1bGluYXJ5UmVtaXhbXSA9IFtcbiAge1xuICAgIGlkOiAncmVtaXhfaXJlbGFuZF9wb3RhdG8nLFxuICAgIGl0ZW06ICdwb3RhdG9lcycsXG4gICAgdGFyZ2V0UmVnaW9uOiAnZXVyb3BlJyxcbiAgICB0aXRsZTogJ0V1cm9wZWFuIFBvdGF0byBSZXZvbHV0aW9uJyxcbiAgICBkaXNoRXhhbXBsZTogJ0lyaXNoIENvbGNhbm5vbiAmIE5vcnRoZXJuIEV1cm9wZWFuIE1hc2gnLFxuICAgIGZhY3Q6ICdCZWZvcmUgMTQ5MiwgRXVyb3BlIGhhZCB6ZXJvIHBvdGF0b2VzISBXaXRoaW4gdHdvIGNlbnR1cmllcywgcG90YXRvZXMgdHJpcGxlZCBjYWxvcmllcyBwZXIgYWNyZSBpbiBJcmVsYW5kIGFuZCBOb3J0aGVybiBFdXJvcGUuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncmVtaXhfaXRhbHlfdG9tYXRvJyxcbiAgICBpdGVtOiAndG9tYXRvZXMnLFxuICAgIHRhcmdldFJlZ2lvbjogJ2V1cm9wZScsXG4gICAgdGl0bGU6ICdNZWRpdGVycmFuZWFuIFRvbWF0byBTYXVjZScsXG4gICAgZGlzaEV4YW1wbGU6ICdJdGFsaWFuIE1hcmluYXJhICYgTmVhcG9saXRhbiBQaXp6YScsXG4gICAgZmFjdDogJ0JlZm9yZSB0aGUgQ29sdW1iaWFuIEV4Y2hhbmdlLCBJdGFsaWFuIGNvb2tpbmcgaGFkIG5vIHRvbWF0b2VzXHUyMDE0TWVzb2FtZXJpY2FuIGZhcm1lcnMgZG9tZXN0aWNhdGVkIHRoZW0gdGhvdXNhbmRzIG9mIHllYXJzIGVhcmxpZXIuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncmVtaXhfdGhhaV9jaGlsaScsXG4gICAgaXRlbTogJ2NoaWxpX3BlcHBlcnMnLFxuICAgIHRhcmdldFJlZ2lvbjogJ3NvdXRoX3NlX2FzaWEnLFxuICAgIHRpdGxlOiAnU291dGhlYXN0IEFzaWFuIFNwaWNlIFJlbWl4JyxcbiAgICBkaXNoRXhhbXBsZTogJ1RoYWkgUmVkIEN1cnJ5ICYgU3BpY3kgSW5kaWFuIFZpbmRhbG9vJyxcbiAgICBmYWN0OiAnQ2hpbGkgcGVwcGVycyBjYW1lIGZyb20gdGhlIEFtZXJpY2FzISBUcmFkZXJzIGNhcnJpZWQgdGhlbSBhY3Jvc3Mgb2NlYW5zIHNvIGZhc3QgdGhhdCB0aGV5IGJlY2FtZSBlc3NlbnRpYWwgdG8gVGhhaSBhbmQgSW5kaWFuIGN1aXNpbmUuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncmVtaXhfYWZyaWNhX2Nhc3NhdmEnLFxuICAgIGl0ZW06ICdjYXNzYXZhJyxcbiAgICB0YXJnZXRSZWdpb246ICd3ZXN0X2FmcmljYScsXG4gICAgdGl0bGU6ICdXZXN0IEFmcmljYW4gQ2Fzc2F2YSBTdGFwbGUnLFxuICAgIGRpc2hFeGFtcGxlOiAnRnVmdSAmIEdhcnJpJyxcbiAgICBmYWN0OiAnU291dGggQW1lcmljYW4gY2Fzc2F2YSB0aHJpdmVkIGluIFdlc3QgQWZyaWNhbiBzb2lscyBhbmQgcmVzaXN0ZWQgZHJvdWdodHMgYW5kIGxvY3VzdHMsIGhlbHBpbmcgc3VzdGFpbiBncm93aW5nIGNvbW11bml0aWVzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3JlbWl4X2NoaW5hX21haXplJyxcbiAgICBpdGVtOiAnbWFpemUnLFxuICAgIHRhcmdldFJlZ2lvbjogJ2Vhc3RfYXNpYScsXG4gICAgdGl0bGU6ICdFYXN0IEFzaWFuIFVwbGFuZCBCb29tJyxcbiAgICBkaXNoRXhhbXBsZTogJ0Nvcm4gUG9ycmlkZ2UgJiBIaWdobGFuZCBIYXJ2ZXN0cycsXG4gICAgZmFjdDogJ01haXplIGFuZCBzd2VldCBwb3RhdG9lcyBncmV3IG9uIGhpbGxzaWRlcyB3aGVyZSByaWNlIGNvdWxkIG5vdCwgaGVscGluZyBNaW5nICYgUWluZyBDaGluYSBkb3VibGUgaXRzIHBvcHVsYXRpb24uJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncmVtaXhfZXVyb3BlX2NhY2FvJyxcbiAgICBpdGVtOiAnY2FjYW8nLFxuICAgIHRhcmdldFJlZ2lvbjogJ2V1cm9wZScsXG4gICAgdGl0bGU6ICdFdXJvcGVhbiBDaG9jb2xhdGUgSG91c2VzJyxcbiAgICBkaXNoRXhhbXBsZTogJ1NwaWNlZCBEcmlua2luZyBDaG9jb2xhdGUnLFxuICAgIGZhY3Q6ICdNZXNvYW1lcmljYW4gY2FjYW8gYmVhbnMgdHJhdmVsZWQgdG8gU3BhaW4gYW5kIGFjcm9zcyBFdXJvcGUsIGluc3BpcmluZyBjZW50dXJpZXMgb2Ygc3dlZXQgY2hvY29sYXRlIHRyYWRpdGlvbnMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncmVtaXhfcGxhaW5zX2hvcnNlcycsXG4gICAgaXRlbTogJ2hvcnNlcycsXG4gICAgdGFyZ2V0UmVnaW9uOiAnbm9ydGhfYW1lcmljYScsXG4gICAgdGl0bGU6ICdQbGFpbnMgRXF1ZXN0cmlhbiBUcmFuc2Zvcm1hdGlvbicsXG4gICAgZGlzaEV4YW1wbGU6ICdHcmVhdCBQbGFpbnMgTW91bnRlZCBNb2JpbGl0eScsXG4gICAgZmFjdDogJ09sZC1Xb3JsZCBob3JzZXMgcmFwaWRseSBzcHJlYWQgYWNyb3NzIE5vcnRoIEFtZXJpY2EsIHRyYW5zZm9ybWluZyB0cmF2ZWwsIHRyYWRlLCBhbmQgYmlzb24gaHVudGluZyBmb3IgUGxhaW5zIG5hdGlvbnMuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUUzogUmVjb3JkPENvbmNlcHRJZCwgQ29uY2VwdENhcmQ+ID0ge1xuICBjYWxvcmljX3N1cnBsdXM6IHtcbiAgICBpZDogJ2NhbG9yaWNfc3VycGx1cycsXG4gICAgYmFkZ2U6ICdOZXcgQ29uY2VwdCBcdTAwQjcgRWNvbG9neSAmIEZvb2QnLFxuICAgIHRpdGxlOiAnQ2Fsb3JpYyBTdXJwbHVzICYgUG9wdWxhdGlvbiBCb29tJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQSBjYWxvcmljIHN1cnBsdXMgaGFwcGVucyB3aGVuIGEgcmVnaW9uIGdyb3dzIG1vcmUgZm9vZCBlbmVyZ3kgKGNhbG9yaWVzKSB0aGFuIGl0cyBwZW9wbGUgbmVlZCBqdXN0IHRvIHN1cnZpdmUuJyxcbiAgICBoaXN0b3JpY2FsSW1wYWN0OlxuICAgICAgJ05ldy1Xb3JsZCBjcm9wcyBsaWtlIHBvdGF0b2VzLCBtYWl6ZSwgYW5kIGNhc3NhdmEgcHJvZHVjZWQgZmFyIG1vcmUgY2Fsb3JpZXMgcGVyIGFjcmUgdGhhbiBtYW55IE9sZC1Xb3JsZCBncmFpbnMuIEZld2VyIGZhbWluZXMgbWVhbnQgZ2xvYmFsIHBvcHVsYXRpb24gc3VyZ2VkIGZyb20gfjQzMCBtaWxsaW9uIGluIDE1MDAgdG8gb3ZlciA5MDAgbWlsbGlvbiBieSAxODAwLicsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdUb2RheSwgbW9yZSB0aGFuIG9uZS10aGlyZCBvZiBhbGwgZm9vZCBjYWxvcmllcyBlYXRlbiBvbiBFYXJ0aCBjb21lIGZyb20gY3JvcHMgb3JpZ2luYWxseSBkb21lc3RpY2F0ZWQgaW4gdGhlIEFtZXJpY2FzLicsXG4gICAgdG9uZTogJ2Rpc2NvdmVyeScsXG4gIH0sXG4gIGN1bGluYXJ5X3JlbWl4OiB7XG4gICAgaWQ6ICdjdWxpbmFyeV9yZW1peCcsXG4gICAgYmFkZ2U6ICdOZXcgQ29uY2VwdCBcdTAwQjcgQ3VsdHVyYWwgSGlzdG9yeScsXG4gICAgdGl0bGU6ICdUaGUgR2xvYmFsIEN1bGluYXJ5IFJlbWl4JyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQSBjdWxpbmFyeSByZW1peCBpcyB3aGVuIHBlb3BsZSBhZG9wdCBpbmdyZWRpZW50cyBmcm9tIGFjcm9zcyB0aGUgd29ybGQgYW5kIGJsZW5kIHRoZW0gaW50byB0aGVpciBvd24gbG9jYWwgY29va2luZyB0cmFkaXRpb25zLicsXG4gICAgaGlzdG9yaWNhbEltcGFjdDpcbiAgICAgICdJdGFsaWFuIHRvbWF0byBzYXVjZSwgSXJpc2ggcG90YXRvZXMsIFRoYWkgY2hpbGkgY3VycmllcywgYW5kIFN3aXNzIGNob2NvbGF0ZSBhbGwgYmVjYW1lIHBvc3NpYmxlIG9ubHkgYmVjYXVzZSB0aGUgQ29sdW1iaWFuIEV4Y2hhbmdlIGNvbm5lY3RlZCB0d28gaGVtaXNwaGVyZXMgdGhhdCBoYWQgYmVlbiBzZXBhcmF0ZWQgZm9yIDEwLDAwMCsgeWVhcnMuJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ0xvb2sgYXQgYW55IHNjaG9vbCBsdW5jaCBvciBmYW1pbHkgZGlubmVyIHRvbmlnaHRcdTIwMTRjaGFuY2VzIGFyZSBpdCBtaXhlcyBPbGQtV29ybGQgZ3JhaW5zIG9yIGRhaXJ5IHdpdGggTmV3LVdvcmxkIHBvdGF0b2VzLCBjb3JuLCBvciB0b21hdG9lcyEnLFxuICAgIHRvbmU6ICd0cml1bXBoJyxcbiAgfSxcbiAgZGVtb2dyYXBoaWNfY29sbGFwc2U6IHtcbiAgICBpZDogJ2RlbW9ncmFwaGljX2NvbGxhcHNlJyxcbiAgICBiYWRnZTogJ0hpc3RvcmljYWwgUmVja29uaW5nIFx1MDBCNyBQdWJsaWMgSGVhbHRoJyxcbiAgICB0aXRsZTogJ09sZC1Xb3JsZCBFcGlkZW1pY3MgJiBEZW1vZ3JhcGhpYyBUb2xsJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQW4gZXBpZGVtaWMgaXMgYSByYXBpZCBvdXRicmVhayBvZiBjb250YWdpb3VzIGRpc2Vhc2UuIEJlY2F1c2UgSW5kaWdlbm91cyBzb2NpZXRpZXMgaW4gdGhlIEFtZXJpY2FzIGhhZCBubyBwcmlvciBleHBvc3VyZSB0byBPbGQtV29ybGQgcGF0aG9nZW5zIGxpa2Ugc21hbGxwb3ggYW5kIG1lYXNsZXMsIHRoZWlyIGltbXVuZSBzeXN0ZW1zIGhhZCBubyBidWlsdC1pbiBkZWZlbnNlcy4nLFxuICAgIGhpc3RvcmljYWxJbXBhY3Q6XG4gICAgICAnQWxvbmdzaWRlIGNvbnF1ZXN0IGFuZCBkaXNwbGFjZW1lbnQsIE9sZC1Xb3JsZCBkaXNlYXNlcyB0cmF2ZWxlZCBhbG9uZyBlYXJseSB0cmFkZSBhbmQgY29udGFjdCByb3V0ZXMsIGNhdXNpbmcgYSBkZXZhc3RhdGluZyBkZW1vZ3JhcGhpYyBjb2xsYXBzZSBhY3Jvc3MgTWVzb2FtZXJpY2EsIHRoZSBBbmRlcywgYW5kIE5vcnRoIEFtZXJpY2FcdTIwMTR3aXRoIHNvbWUgcmVnaW9ucyBsb3NpbmcgNTAlIHRvIDkwJSBvZiB0aGVpciBwb3B1bGF0aW9uIHdpdGhpbiBhIGNlbnR1cnkuIE5vdGljZSBob3cgYWZmZWN0ZWQgcmVnaW9ucyBnZW50bHkgZGVzYXR1cmF0ZSBvbiB0aGUgYXRsYXMgdG8gc2hvdyB0aGlzIGltbWVuc2UgaHVtYW4gdG9sbC4nLFxuICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAnVW5kZXJzdGFuZGluZyBob3cgcGF0aG9nZW5zIHNwcmVhZCBhY3Jvc3MgY29ubmVjdGVkIHdvcmxkcyBoZWxwcyBtb2Rlcm4gcHVibGljIGhlYWx0aCBzY2llbnRpc3RzIGRlc2lnbiB2YWNjaW5lcyBhbmQgcHJvdGVjdCB2dWxuZXJhYmxlIGNvbW11bml0aWVzLicsXG4gICAgdG9uZTogJ3NvbGVtbicsXG4gIH0sXG4gIG1vbm9jdWx0dXJlX2JvdHRsZW5lY2s6IHtcbiAgICBpZDogJ21vbm9jdWx0dXJlX2JvdHRsZW5lY2snLFxuICAgIGJhZGdlOiAnRWNvbG9naWNhbCBXYXJuaW5nIFx1MDBCNyBGYXJtaW5nJyxcbiAgICB0aXRsZTogJ01vbm9jdWx0dXJlIEJvdHRsZW5lY2snLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdNb25vY3VsdHVyZSBtZWFucyByZWx5aW5nIHRvbyBoZWF2aWx5IG9uIGEgc2luZ2xlIGNyb3Agb3Igc3BlY2llcyBpbiBvbmUgcmVnaW9uLCB3aGljaCBsZWF2ZXMgZmFybXMgdnVsbmVyYWJsZSB0byBwZXN0cywgc29pbCBleGhhdXN0aW9uLCBvciBwbGFudCBkaXNlYXNlLicsXG4gICAgaGlzdG9yaWNhbEltcGFjdDpcbiAgICAgICdXaGVuIFdlc3Rlcm4gRXVyb3BlIGxlYW5lZCBoZWF2aWx5IG9uIGEgc2luZ2xlIHBvdGF0byB2YXJpZXR5LCBpdCBjcmVhdGVkIGEgZnJhZ2lsZSBib3R0bGVuZWNrXHUyMDE0bGF0ZXIgZGVtb25zdHJhdGVkIHRyYWdpY2FsbHkgYnkgdGhlIDE4NDBzIElyaXNoIFBvdGF0byBGYW1pbmUuIFJlZ2lvbnMgZXhwZXJpZW5jaW5nIGJvdHRsZW5lY2tzIGRlc2F0dXJhdGUgc2xpZ2h0bHkgYW5kIHN1ZmZlciB0ZW1wb3JhcnkgeWllbGQgcGVuYWx0aWVzLicsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdNb2Rlcm4gZmFybWVycyByb3RhdGUgZGl2ZXJzZSBjcm9wcyBhbmQgcHJvdGVjdCBzZWVkIGJhbmtzIHNvIG9uZSBibGlnaHQgb3IgZHJvdWdodCBjYW5ub3Qgd2lwZSBvdXQgYW4gZW50aXJlIGhhcnZlc3QuIFNlbmQgYSBzZWNvbmQgY3JvcCAobGlrZSBUb21hdG9lcyBvciBXaGVhdCkgdG8gZGl2ZXJzaWZ5IGFuZCByZXN0b3JlIGNvbG9yIScsXG4gICAgdG9uZTogJ3dhcm5pbmcnLFxuICB9LFxuICBlY29sb2dpY2FsX3JlY292ZXJ5OiB7XG4gICAgaWQ6ICdlY29sb2dpY2FsX3JlY292ZXJ5JyxcbiAgICBiYWRnZTogJ0Vjb2xvZ2ljYWwgSW5zaWdodCBcdTAwQjcgUmVzaWxpZW5jZScsXG4gICAgdGl0bGU6ICdBZ3JpY3VsdHVyYWwgRGl2ZXJzaWZpY2F0aW9uICYgUmVjb3ZlcnknLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdEaXZlcnNpZmljYXRpb24gbWVhbnMgZ3Jvd2luZyBhIGJhbGFuY2VkIG1peCBvZiBjcm9wcyBhbmQgbGl2ZXN0b2NrIHNvIHNvaWxzIHN0YXkgaGVhbHRoeSBhbmQgY29tbXVuaXRpZXMgaGF2ZSBiYWNrdXAgZm9vZCBzb3VyY2VzLicsXG4gICAgaGlzdG9yaWNhbEltcGFjdDpcbiAgICAgICdBcyByZWdpb25zIGJsZW5kZWQgT2xkLVdvcmxkIGFuZCBOZXctV29ybGQgc3RhcGxlcyB0b2dldGhlciwgYWdyaWN1bHR1cmFsIHlpZWxkcyBzdGFiaWxpemVkIGFuZCBlY29zeXN0ZW1zIGdyYWR1YWxseSByZWNvdmVyZWQgZnJvbSBzaW5nbGUtY3JvcCBzaG9ja3MuJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ0Jpb2RpdmVyc2l0eSBhY3RzIGxpa2UgYW4gaW5zdXJhbmNlIHBvbGljeSBmb3IgYm90aCB3aWxkIGVjb3N5c3RlbXMgYW5kIGh1bWFuIGZvb2Qgc3VwcGxpZXMuJyxcbiAgICB0b25lOiAnZGlzY292ZXJ5JyxcbiAgfSxcbiAgZ2xvYmFsX3NpbHZlcl93ZWI6IHtcbiAgICBpZDogJ2dsb2JhbF9zaWx2ZXJfd2ViJyxcbiAgICBiYWRnZTogJ01pbGVzdG9uZSBcdTAwQjcgV29ybGQgRWNvbm9teScsXG4gICAgdGl0bGU6ICdUaGUgRmlyc3QgVHJ1bHkgR2xvYmFsIEVjb25vbXknLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdGb3IgdGhlIGZpcnN0IHRpbWUgaW4gaHVtYW4gaGlzdG9yeSwgc2hpcHMgcmVndWxhcmx5IGxpbmtlZCB0aGUgQW1lcmljYXMsIEV1cm9wZSwgQWZyaWNhLCBhbmQgQXNpYSBpbiBvbmUgY29udGludW91cyB3ZWIgb2YgdHJhZGUuJyxcbiAgICBoaXN0b3JpY2FsSW1wYWN0OlxuICAgICAgJ1NpbHZlciBtaW5lZCBpbiB0aGUgQW5kZXMgc2FpbGVkIGFjcm9zcyB0aGUgUGFjaWZpYyBvbiBNYW5pbGEgR2FsbGVvbnMgdG8gTWluZyBDaGluYSBpbiBleGNoYW5nZSBmb3Igc2lsayBhbmQgcG9yY2VsYWluLCB3aGlsZSBBbWVyaWNhbiBjcm9wcyBmZWQgZ3Jvd2luZyBjaXRpZXMgb24gZXZlcnkgY29udGluZW50LicsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdFdmVyeSBpbnRlcm5hdGlvbmFsIHN1cHBseSBjaGFpbiB0b2RheVx1MjAxNGZyb20gc21hcnRwaG9uZXMgdG8gZ3JvY2VyaWVzXHUyMDE0dHJhY2VzIGl0cyByb290cyB0byB0aGUgcG9zdC0xNDkyIHBsYW5ldGFyeSBuZXR3b3JrIHlvdSBqdXN0IG1hcHBlZC4nLFxuICAgIHRvbmU6ICd0cml1bXBoJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWV9FTlRSSUVTOiBHbG9zc2FyeUVudHJ5W10gPSBbXG4gIHtcbiAgICB0ZXJtOiAnQ29sdW1iaWFuIEV4Y2hhbmdlJyxcbiAgICBjYXRlZ29yeTogJ0NvcmUgQ29uY2VwdCcsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdUaGUgd2lkZXNwcmVhZCB0cmFuc2ZlciBvZiBwbGFudHMsIGFuaW1hbHMsIHBlb3BsZSwgaWRlYXMsIHNpbHZlciwgYW5kIGRpc2Vhc2VzIGJldHdlZW4gdGhlIEFtZXJpY2FzIChOZXcgV29ybGQpIGFuZCBBZnJvLUV1cmFzaWEgKE9sZCBXb3JsZCkgc3RhcnRpbmcgaW4gMTQ5Mi4nLFxuICAgIGV4YW1wbGU6ICdQb3RhdG9lcyBtb3ZpbmcgZnJvbSB0aGUgQW5kZXMgdG8gRXVyb3BlLCB3aGlsZSBob3JzZXMgYW5kIHdoZWF0IHRyYXZlbGVkIGZyb20gRXVyb3BlIHRvIHRoZSBBbWVyaWNhcy4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ09sZCBXb3JsZCB2cy4gTmV3IFdvcmxkJyxcbiAgICBjYXRlZ29yeTogJ0NvcmUgQ29uY2VwdCcsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdIaXN0b3JpY2FsIGdlb2dyYXBoeSB0ZXJtcyBmb3IgdGhlIEVhc3Rlcm4gSGVtaXNwaGVyZSAoRXVyb3BlLCBBZnJpY2EsIEFzaWEpIGFuZCB0aGUgV2VzdGVybiBIZW1pc3BoZXJlIChOb3J0aCBhbmQgU291dGggQW1lcmljYSksIHdoaWNoIGV2b2x2ZWQgc2VwYXJhdGVseSBmb3IgbWlsbGVubmlhLicsXG4gICAgZXhhbXBsZTogJ1RvbWF0b2VzIGFuZCBtYWl6ZSB3ZXJlIE5ldy1Xb3JsZCBwbGFudHM7IHdoZWF0LCBob3JzZXMsIGFuZCBjYXR0bGUgd2VyZSBPbGQtV29ybGQuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdDYWxvcmljIFN1cnBsdXMnLFxuICAgIGNhdGVnb3J5OiAnRWNvbG9neSAmIEZhcm1pbmcnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnR3Jvd2luZyBtb3JlIGZvb2QgZW5lcmd5IChjYWxvcmllcykgdGhhbiBuZWVkZWQgZm9yIGJhc2ljIHN1cnZpdmFsLCBhbGxvd2luZyBwb3B1bGF0aW9ucyB0byBncm93IGFuZCBjaXRpZXMgdG8gZXhwYW5kLicsXG4gICAgZXhhbXBsZTogJ0FuZGVhbiBwb3RhdG9lcyBwcm9kdWNlZCBmYXIgbW9yZSBjYWxvcmllcyBwZXIgYWNyZSB0aGFuIEV1cm9wZWFuIHJ5ZSBvciBvYXRzLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnTW9ub2N1bHR1cmUnLFxuICAgIGNhdGVnb3J5OiAnRWNvbG9neSAmIEZhcm1pbmcnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnRmFybWluZyBtb3N0bHkgb25lIHNpbmdsZSBjcm9wIGFjcm9zcyBhIHdpZGUgYXJlYS4gSXQgYm9vc3RzIHNob3J0LXRlcm0geWllbGQgYnV0IHJpc2tzIGRldmFzdGF0aW5nIGNyb3AgZmFpbHVyZSBpZiBhIHBlc3Qgb3IgYmxpZ2h0IGFycml2ZXMuJyxcbiAgICBleGFtcGxlOiAnT3Zlci1yZWxpYW5jZSBvbiBvbmUgcG90YXRvIHZhcmlldHkgaW4gRXVyb3BlIGNyZWF0ZWQgYSBmcmFnaWxlIGFncmljdWx0dXJhbCBib3R0bGVuZWNrLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnUGF0aG9nZW4gJiBJbW11bml0eScsXG4gICAgY2F0ZWdvcnk6ICdIaXN0b3J5ICYgVHJhZGUnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSBwYXRob2dlbiBpcyBhIGdlcm0gKHZpcnVzIG9yIGJhY3Rlcml1bSkgdGhhdCBjYXVzZXMgZGlzZWFzZS4gSW1tdW5pdHkgaXMgdGhlIGJvZHlcdTIwMTlzIGFiaWxpdHkgdG8gZmlnaHQgaXQgb2ZmIGFmdGVyIHByaW9yIGV4cG9zdXJlIG9yIHZhY2NpbmF0aW9uLicsXG4gICAgZXhhbXBsZTogJ0RlbnNlIEFmcm8tRXVyYXNpYW4gY2l0aWVzIGFuZCBsaXZlc3RvY2sgaGVyZHMgcHJvZHVjZWQgcGF0aG9nZW5zIGxpa2Ugc21hbGxwb3ggdGhhdCBkZXZhc3RhdGVkIEluZGlnZW5vdXMgQW1lcmljYW5zIHdobyBoYWQgbm8gcHJpb3IgaW1tdW5pdHkuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdDdWxpbmFyeSBSZW1peCcsXG4gICAgY2F0ZWdvcnk6ICdDb3JlIENvbmNlcHQnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnSG93IGxvY2FsIGNvb2tzIGNyZWF0aXZlbHkgYWRvcHQgbmV3bHkgYXJyaXZlZCBpbmdyZWRpZW50cyBhbmQgdHVybiB0aGVtIGludG8gYmVsb3ZlZCByZWdpb25hbCBkaXNoZXMuJyxcbiAgICBleGFtcGxlOiAnVGhhaSBjaGlsaSBjdXJyaWVzLCBJdGFsaWFuIHRvbWF0byBzYXVjZXMsIGFuZCBXZXN0IEFmcmljYW4gY2Fzc2F2YSBmdWZ1LicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnRWNvbG9naWNhbCBEaXZlcnNpZmljYXRpb24nLFxuICAgIGNhdGVnb3J5OiAnRWNvbG9neSAmIEZhcm1pbmcnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQmFsYW5jaW5nIG11bHRpcGxlIGNyb3BzIGFuZCBncmF6aW5nIHByYWN0aWNlcyBzbyBzb2lsIG51dHJpZW50cyByZWNvdmVyIGFuZCBmb29kIHN5c3RlbXMgc3RheSByZXNpbGllbnQuJyxcbiAgICBleGFtcGxlOiAnUGFpcmluZyBOZXctV29ybGQgdG9tYXRvZXMgb3IgbWFpemUgd2l0aCBPbGQtV29ybGQgd2hlYXQgdG8gc3RhYmlsaXplIHlpZWxkcy4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ01hbmlsYSBHYWxsZW9uJyxcbiAgICBjYXRlZ29yeTogJ0hpc3RvcnkgJiBUcmFkZScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdTcGFuaXNoIHRyZWFzdXJlIHNoaXBzIHRoYXQgc2FpbGVkIGFjcm9zcyB0aGUgUGFjaWZpYyBPY2VhbiBiZXR3ZWVuIE1leGljby9QZXJ1IGFuZCBNYW5pbGEgaW4gU291dGhlYXN0IEFzaWEsIGNhcnJ5aW5nIEFuZGVhbiBzaWx2ZXIgdG8gRWFzdCBBc2lhLicsXG4gICAgZXhhbXBsZTogJ0Nvbm5lY3RlZCB0aGUgQW1lcmljYXMgZGlyZWN0bHkgdG8gTWluZyBDaGluYVx1MjAxOXMgZWNvbm9teSBzdGFydGluZyBpbiB0aGUgMTU3MHMuJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgSVRFTVMgfSBmcm9tICcuL2RhdGEvaXRlbXMnO1xuaW1wb3J0IHsgQ09OQ0VQVFMsIENVTElOQVJZX1JFTUlYRVMsIE1JU1NJT05TIH0gZnJvbSAnLi9kYXRhL21pc3Npb25zJztcbmltcG9ydCB7IFJFR0lPTl9PUkRFUiwgUkVHSU9OUyB9IGZyb20gJy4vZGF0YS9yZWdpb25zJztcbmltcG9ydCB7XG4gIEFjdGl2ZVNoaXBtZW50LFxuICBDb25jZXB0Q2FyZCxcbiAgQ29uY2VwdElkLFxuICBDdWxpbmFyeVJlbWl4LFxuICBGbG9hdGluZ0NhbGxvdXQsXG4gIEl0ZW1JZCxcbiAgTWlzc2lvbkNvbmZpZyxcbiAgUmVnaW9uSWQsXG4gIFJlZ2lvblN0YXRlLFxuICBTY3JlZW5Nb2RlLFxuICBTaW1TbmFwc2hvdCxcbiAgVHJhZGVSb3V0ZSxcbiAgVHV0b3JpYWxTdGF0ZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltRXZlbnRzIHtcbiAgb25TZng/OiAoa2luZDogJ3NlbGVjdCcgfCAnbGF1bmNoJyB8ICdhcnJpdmUnIHwgJ3JlbWl4JyB8ICdtaXNzaW9uJyB8ICd3YXJuaW5nJyB8ICdwYWdlJykgPT4gdm9pZDtcbiAgb25TdGF0ZUNoYW5nZT86ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBBdGxhc1NpbXVsYXRpb24ge1xuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuTW9kZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgeWVhciA9IDE0OTI7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHNwZWVkOiAxIHwgMiA9IDE7XG4gIHByaXZhdGUgYWN0aXZlTWlzc2lvbkluZGV4ID0gMDtcbiAgcHJpdmF0ZSBjb21wbGV0ZWRNaXNzaW9uczogc3RyaW5nW10gPSBbXTtcbiAgcHJpdmF0ZSBkaXNjb3ZlcmVkUmVtaXhlczogc3RyaW5nW10gPSBbXTtcbiAgcHJpdmF0ZSBzZWVuQ29uY2VwdHM6IENvbmNlcHRJZFtdID0gW107XG4gIHByaXZhdGUgY29uY2VwdFF1ZXVlOiBDb25jZXB0SWRbXSA9IFtdO1xuICBwcml2YXRlIHBlbmRpbmdDb25jZXB0OiBDb25jZXB0Q2FyZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhdGVzdFJlbWl4OiBDdWxpbmFyeVJlbWl4IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcmVtaXhUaW1lciA9IDA7XG5cbiAgcHJpdmF0ZSBzZWxlY3RlZFNvdXJjZTogUmVnaW9uSWQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZWxlY3RlZEl0ZW06IEl0ZW1JZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGhvdmVyZWRSZWdpb246IFJlZ2lvbklkIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSB0dXRvcmlhbDogVHV0b3JpYWxTdGF0ZSA9IHtcbiAgICBhY3RpdmU6IHRydWUsXG4gICAgc3RlcDogMCxcbiAgICBjb21wbGV0ZWQ6IGZhbHNlLFxuICB9O1xuXG4gIHByaXZhdGUgcmVnaW9uczogUmVjb3JkPFJlZ2lvbklkLCBSZWdpb25TdGF0ZT47XG4gIHByaXZhdGUgcm91dGVzOiBUcmFkZVJvdXRlW10gPSBbXTtcbiAgcHJpdmF0ZSBzaGlwbWVudHM6IEFjdGl2ZVNoaXBtZW50W10gPSBbXTtcbiAgcHJpdmF0ZSBjYWxsb3V0czogRmxvYXRpbmdDYWxsb3V0W10gPSBbXTtcbiAgcHJpdmF0ZSBuZXh0SWQgPSAxO1xuICBwcml2YXRlIGV2ZW50czogU2ltRXZlbnRzO1xuXG4gIGNvbnN0cnVjdG9yKGV2ZW50czogU2ltRXZlbnRzID0ge30pIHtcbiAgICB0aGlzLmV2ZW50cyA9IGV2ZW50cztcbiAgICB0aGlzLnJlZ2lvbnMgPSB0aGlzLmNyZWF0ZUluaXRpYWxSZWdpb25zKCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUluaXRpYWxSZWdpb25zKCk6IFJlY29yZDxSZWdpb25JZCwgUmVnaW9uU3RhdGU+IHtcbiAgICBjb25zdCBtYXAgPSB7fSBhcyBSZWNvcmQ8UmVnaW9uSWQsIFJlZ2lvblN0YXRlPjtcbiAgICBmb3IgKGNvbnN0IGlkIG9mIFJFR0lPTl9PUkRFUikge1xuICAgICAgY29uc3QgY2ZnID0gUkVHSU9OU1tpZF07XG4gICAgICBtYXBbaWRdID0ge1xuICAgICAgICBpZCxcbiAgICAgICAgdW5sb2NrZWQ6IGNmZy5pbml0aWFsbHlVbmxvY2tlZCxcbiAgICAgICAgcG9wdWxhdGlvbk06IGNmZy5pbml0aWFsUG9wTSxcbiAgICAgICAgdGFyZ2V0UG9wdWxhdGlvbk06IGNmZy5pbml0aWFsUG9wTSxcbiAgICAgICAgY2Fsb3JpY0luZGV4OiBjZmcuaW5pdGlhbENhbG9yaWVzLFxuICAgICAgICBzdHJlc3M6IDAsXG4gICAgICAgIHN0cmVzc1JlYXNvbjogbnVsbCxcbiAgICAgICAgaXRlbXM6IFsuLi5jZmcubmF0aXZlSXRlbXNdLFxuICAgICAgICByZWNlaXZlZENvdW50czoge30sXG4gICAgICAgIGVwaWRlbWljVHJpZ2dlcmVkOiBmYWxzZSxcbiAgICAgICAgcmVjb3ZlcnlCb29zdDogMCxcbiAgICAgIH07XG4gICAgfVxuICAgIHJldHVybiBtYXA7XG4gIH1cblxuICByZXNldChzdGFydEltbWVkaWF0ZWx5ID0gdHJ1ZSk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gc3RhcnRJbW1lZGlhdGVseSA/ICdwbGF5aW5nJyA6ICd0aXRsZSc7XG4gICAgdGhpcy55ZWFyID0gMTQ5MjtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc3BlZWQgPSAxO1xuICAgIHRoaXMuYWN0aXZlTWlzc2lvbkluZGV4ID0gMDtcbiAgICB0aGlzLmNvbXBsZXRlZE1pc3Npb25zID0gW107XG4gICAgdGhpcy5kaXNjb3ZlcmVkUmVtaXhlcyA9IFtdO1xuICAgIHRoaXMuc2VlbkNvbmNlcHRzID0gW107XG4gICAgdGhpcy5jb25jZXB0UXVldWUgPSBbXTtcbiAgICB0aGlzLnBlbmRpbmdDb25jZXB0ID0gbnVsbDtcbiAgICB0aGlzLmxhdGVzdFJlbWl4ID0gbnVsbDtcbiAgICB0aGlzLnJlbWl4VGltZXIgPSAwO1xuICAgIHRoaXMuc2VsZWN0ZWRTb3VyY2UgPSBudWxsO1xuICAgIHRoaXMuc2VsZWN0ZWRJdGVtID0gbnVsbDtcbiAgICB0aGlzLmhvdmVyZWRSZWdpb24gPSBudWxsO1xuICAgIHRoaXMudHV0b3JpYWwgPSB7IGFjdGl2ZTogdHJ1ZSwgc3RlcDogMCwgY29tcGxldGVkOiBmYWxzZSB9O1xuICAgIHRoaXMucmVnaW9ucyA9IHRoaXMuY3JlYXRlSW5pdGlhbFJlZ2lvbnMoKTtcbiAgICB0aGlzLnJvdXRlcyA9IFtdO1xuICAgIHRoaXMuc2hpcG1lbnRzID0gW107XG4gICAgdGhpcy5jYWxsb3V0cyA9IFtdO1xuICAgIHRoaXMuZXZlbnRzLm9uU3RhdGVDaGFuZ2U/LigpO1xuICB9XG5cbiAgc3RhcnQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMuZXZlbnRzLm9uU2Z4Py4oJ3NlbGVjdCcpO1xuICAgICAgdGhpcy5ldmVudHMub25TdGF0ZUNoYW5nZT8uKCk7XG4gICAgfVxuICB9XG5cbiAgY29udGludWVTYW5kYm94KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIGZvciAoY29uc3QgaWQgb2YgUkVHSU9OX09SREVSKSB7XG4gICAgICAgIHRoaXMucmVnaW9uc1tpZF0udW5sb2NrZWQgPSB0cnVlO1xuICAgICAgfVxuICAgICAgdGhpcy5ldmVudHMub25TZng/Lignc2VsZWN0Jyk7XG4gICAgICB0aGlzLmV2ZW50cy5vblN0YXRlQ2hhbmdlPy4oKTtcbiAgICB9XG4gIH1cblxuICBzZXRQYXVzZWQocGF1c2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBwYXVzZWQ7XG4gICAgdGhpcy5ldmVudHMub25TdGF0ZUNoYW5nZT8uKCk7XG4gIH1cblxuICB0b2dnbGVQYXVzZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9ICF0aGlzLnBhdXNlZDtcbiAgICB0aGlzLmV2ZW50cy5vblNmeD8uKCdzZWxlY3QnKTtcbiAgICB0aGlzLmV2ZW50cy5vblN0YXRlQ2hhbmdlPy4oKTtcbiAgfVxuXG4gIHRvZ2dsZVNwZWVkKCk6IHZvaWQge1xuICAgIHRoaXMuc3BlZWQgPSB0aGlzLnNwZWVkID09PSAxID8gMiA6IDE7XG4gICAgdGhpcy5ldmVudHMub25TZng/Lignc2VsZWN0Jyk7XG4gICAgdGhpcy5ldmVudHMub25TdGF0ZUNoYW5nZT8uKCk7XG4gIH1cblxuICBza2lwVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbCA9IHsgYWN0aXZlOiBmYWxzZSwgc3RlcDogMywgY29tcGxldGVkOiB0cnVlIH07XG4gICAgdGhpcy5ldmVudHMub25TZng/LigncGFnZScpO1xuICAgIHRoaXMuZXZlbnRzLm9uU3RhdGVDaGFuZ2U/LigpO1xuICB9XG5cbiAgZmluaXNoVHV0b3JpYWxTdGVwMygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50dXRvcmlhbC5hY3RpdmUgJiYgdGhpcy50dXRvcmlhbC5zdGVwID09PSAzKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsID0geyBhY3RpdmU6IGZhbHNlLCBzdGVwOiAzLCBjb21wbGV0ZWQ6IHRydWUgfTtcbiAgICAgIHRoaXMuZXZlbnRzLm9uU2Z4Py4oJ3NlbGVjdCcpO1xuICAgICAgdGhpcy5ldmVudHMub25TdGF0ZUNoYW5nZT8uKCk7XG4gICAgfVxuICB9XG5cbiAgc2V0SG92ZXJlZFJlZ2lvbihyZWdpb25JZDogUmVnaW9uSWQgfCBudWxsKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaG92ZXJlZFJlZ2lvbiAhPT0gcmVnaW9uSWQpIHtcbiAgICAgIHRoaXMuaG92ZXJlZFJlZ2lvbiA9IHJlZ2lvbklkO1xuICAgIH1cbiAgfVxuXG4gIHNlbGVjdFJlZ2lvbihyZWdpb25JZDogUmVnaW9uSWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IHJlZyA9IHRoaXMucmVnaW9uc1tyZWdpb25JZF07XG4gICAgaWYgKCFyZWcgfHwgIXJlZy51bmxvY2tlZCkgcmV0dXJuO1xuXG4gICAgLy8gSWYgd2UgYWxyZWFkeSBoYXZlIGEgc291cmNlIGFuZCBpdGVtIHNlbGVjdGVkLCBjbGlja2luZyBhIGRpZmZlcmVudCByZWdpb24gZXhlY3V0ZXMgdHJhbnNmZXIhXG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRTb3VyY2UgJiYgdGhpcy5zZWxlY3RlZEl0ZW0gJiYgcmVnaW9uSWQgIT09IHRoaXMuc2VsZWN0ZWRTb3VyY2UpIHtcbiAgICAgIGNvbnN0IG9rID0gdGhpcy5sYXVuY2hUcmFuc2Zlcih0aGlzLnNlbGVjdGVkU291cmNlLCByZWdpb25JZCwgdGhpcy5zZWxlY3RlZEl0ZW0pO1xuICAgICAgaWYgKG9rKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnNlbGVjdGVkU291cmNlID0gcmVnaW9uSWQ7XG4gICAgdGhpcy5zZWxlY3RlZEl0ZW0gPSBudWxsO1xuICAgIHRoaXMuZXZlbnRzLm9uU2Z4Py4oJ3NlbGVjdCcpO1xuXG4gICAgLy8gVHV0b3JpYWwgU3RlcCAwIC0+IDEgd2hlbiBwbGF5ZXIgY2xpY2tzIEFuZGVzXG4gICAgaWYgKHRoaXMudHV0b3JpYWwuYWN0aXZlICYmIHRoaXMudHV0b3JpYWwuc3RlcCA9PT0gMCAmJiByZWdpb25JZCA9PT0gJ2FuZGVzJykge1xuICAgICAgdGhpcy50dXRvcmlhbC5zdGVwID0gMTtcbiAgICB9XG4gICAgdGhpcy5ldmVudHMub25TdGF0ZUNoYW5nZT8uKCk7XG4gIH1cblxuICBzZWxlY3RJdGVtKGl0ZW1JZDogSXRlbUlkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgIXRoaXMuc2VsZWN0ZWRTb3VyY2UpIHJldHVybjtcbiAgICBjb25zdCByZWcgPSB0aGlzLnJlZ2lvbnNbdGhpcy5zZWxlY3RlZFNvdXJjZV07XG4gICAgaWYgKCFyZWcuaXRlbXMuaW5jbHVkZXMoaXRlbUlkKSkgcmV0dXJuO1xuXG4gICAgdGhpcy5zZWxlY3RlZEl0ZW0gPSB0aGlzLnNlbGVjdGVkSXRlbSA9PT0gaXRlbUlkID8gbnVsbCA6IGl0ZW1JZDtcbiAgICB0aGlzLmV2ZW50cy5vblNmeD8uKCdzZWxlY3QnKTtcblxuICAgIC8vIFR1dG9yaWFsIFN0ZXAgMSAtPiAyIHdoZW4gcGxheWVyIHBpY2tzIFBvdGF0b2VzXG4gICAgaWYgKFxuICAgICAgdGhpcy50dXRvcmlhbC5hY3RpdmUgJiZcbiAgICAgIHRoaXMudHV0b3JpYWwuc3RlcCA9PT0gMSAmJlxuICAgICAgdGhpcy5zZWxlY3RlZFNvdXJjZSA9PT0gJ2FuZGVzJyAmJlxuICAgICAgdGhpcy5zZWxlY3RlZEl0ZW0gPT09ICdwb3RhdG9lcydcbiAgICApIHtcbiAgICAgIHRoaXMudHV0b3JpYWwuc3RlcCA9IDI7XG4gICAgfVxuICAgIHRoaXMuZXZlbnRzLm9uU3RhdGVDaGFuZ2U/LigpO1xuICB9XG5cbiAgY2xlYXJTZWxlY3Rpb24oKTogdm9pZCB7XG4gICAgdGhpcy5zZWxlY3RlZFNvdXJjZSA9IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZEl0ZW0gPSBudWxsO1xuICAgIHRoaXMuZXZlbnRzLm9uU3RhdGVDaGFuZ2U/LigpO1xuICB9XG5cbiAgbGF1bmNoVHJhbnNmZXIoZnJvbTogUmVnaW9uSWQsIHRvOiBSZWdpb25JZCwgaXRlbTogSXRlbUlkKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBpZiAoZnJvbSA9PT0gdG8pIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBzcmMgPSB0aGlzLnJlZ2lvbnNbZnJvbV07XG4gICAgY29uc3QgZHN0ID0gdGhpcy5yZWdpb25zW3RvXTtcbiAgICBpZiAoIXNyYyB8fCAhZHN0IHx8ICFzcmMudW5sb2NrZWQgfHwgIWRzdC51bmxvY2tlZCkgcmV0dXJuIGZhbHNlO1xuICAgIGlmICghc3JjLml0ZW1zLmluY2x1ZGVzKGl0ZW0pKSByZXR1cm4gZmFsc2U7XG5cbiAgICAvLyBBdm9pZCBkdXBsaWNhdGUgaW4tZmxpZ2h0IHNoaXBtZW50IG9mIGV4YWN0IHNhbWUgaXRlbSBvbiBzYW1lIHJvdXRlXG4gICAgY29uc3QgZHVwbGljYXRlSW5GbGlnaHQgPSB0aGlzLnNoaXBtZW50cy5zb21lKFxuICAgICAgKHMpID0+IHMuZnJvbSA9PT0gZnJvbSAmJiBzLnRvID09PSB0byAmJiBzLml0ZW0gPT09IGl0ZW1cbiAgICApO1xuICAgIGlmIChkdXBsaWNhdGVJbkZsaWdodCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3Qgc2hpcG1lbnQ6IEFjdGl2ZVNoaXBtZW50ID0ge1xuICAgICAgaWQ6IGBzaGlwXyR7dGhpcy5uZXh0SWQrK31gLFxuICAgICAgZnJvbSxcbiAgICAgIHRvLFxuICAgICAgaXRlbSxcbiAgICAgIHByb2dyZXNzOiAwLFxuICAgICAgZHVyYXRpb246IDIuMSxcbiAgICB9O1xuICAgIHRoaXMuc2hpcG1lbnRzLnB1c2goc2hpcG1lbnQpO1xuICAgIHRoaXMuc2VsZWN0ZWRJdGVtID0gbnVsbDtcbiAgICB0aGlzLmV2ZW50cy5vblNmeD8uKCdsYXVuY2gnKTtcblxuICAgIC8vIFR1dG9yaWFsIFN0ZXAgMiAtPiAzIHdoZW4gcGxheWVyIGxhdW5jaGVzIEFuZGVzIC0+IEV1cm9wZSBwb3RhdG9lc1xuICAgIGlmIChcbiAgICAgIHRoaXMudHV0b3JpYWwuYWN0aXZlICYmXG4gICAgICB0aGlzLnR1dG9yaWFsLnN0ZXAgPT09IDIgJiZcbiAgICAgIGZyb20gPT09ICdhbmRlcycgJiZcbiAgICAgIHRvID09PSAnZXVyb3BlJyAmJlxuICAgICAgaXRlbSA9PT0gJ3BvdGF0b2VzJ1xuICAgICkge1xuICAgICAgdGhpcy50dXRvcmlhbC5zdGVwID0gMztcbiAgICB9XG5cbiAgICB0aGlzLmV2ZW50cy5vblN0YXRlQ2hhbmdlPy4oKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIGRpc21pc3NDb25jZXB0TW9kYWwoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnBlbmRpbmdDb25jZXB0KSByZXR1cm47XG4gICAgdGhpcy5wZW5kaW5nQ29uY2VwdCA9IG51bGw7XG4gICAgdGhpcy5ldmVudHMub25TZng/LigncGFnZScpO1xuICAgIC8vIFBvcCBuZXh0IHF1ZXVlZCBjb25jZXB0IGlmIGFueVxuICAgIGlmICh0aGlzLmNvbmNlcHRRdWV1ZS5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBuZXh0SWQgPSB0aGlzLmNvbmNlcHRRdWV1ZS5zaGlmdCgpITtcbiAgICAgIHRoaXMucGVuZGluZ0NvbmNlcHQgPSBDT05DRVBUU1tuZXh0SWRdO1xuICAgIH1cbiAgICB0aGlzLmV2ZW50cy5vblN0YXRlQ2hhbmdlPy4oKTtcbiAgfVxuXG4gIHByaXZhdGUgcXVldWVDb25jZXB0KGlkOiBDb25jZXB0SWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zZWVuQ29uY2VwdHMuaW5jbHVkZXMoaWQpKSByZXR1cm47XG4gICAgdGhpcy5zZWVuQ29uY2VwdHMucHVzaChpZCk7XG4gICAgaWYgKCF0aGlzLnBlbmRpbmdDb25jZXB0KSB7XG4gICAgICB0aGlzLnBlbmRpbmdDb25jZXB0ID0gQ09OQ0VQVFNbaWRdO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNvbmNlcHRRdWV1ZS5wdXNoKGlkKTtcbiAgICB9XG4gIH1cblxuICBzdGVwKGR0U2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihNYXRoLm1heChkdFNlY29uZHMsIDApLCAwLjEpO1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAvLyBVcGRhdGUgcmVtaXggdG9hc3QgdGltZXIgZXZlbiB3aGlsZSBjb25jZXB0IG1vZGFsIGlzIG9wZW5cbiAgICBpZiAodGhpcy5yZW1peFRpbWVyID4gMCkge1xuICAgICAgdGhpcy5yZW1peFRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMucmVtaXhUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMubGF0ZXN0UmVtaXggPSBudWxsO1xuICAgICAgICB0aGlzLmV2ZW50cy5vblN0YXRlQ2hhbmdlPy4oKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgZmxvYXRpbmcgY2FsbG91dHNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5jYWxsb3V0cy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgdGhpcy5jYWxsb3V0c1tpXS5hZ2UgKz0gZHQ7XG4gICAgICBpZiAodGhpcy5jYWxsb3V0c1tpXS5hZ2UgPj0gdGhpcy5jYWxsb3V0c1tpXS5tYXhBZ2UpIHtcbiAgICAgICAgdGhpcy5jYWxsb3V0cy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUGF1c2Ugc2ltdWxhdGlvbiBwcm9ncmVzc2lvbiB3aGlsZSBwYXVzZWQgb3IgcmVhZGluZyBhbiBleHBsYW5hdGlvbiBjYXJkXG4gICAgaWYgKHRoaXMucGF1c2VkIHx8IHRoaXMucGVuZGluZ0NvbmNlcHQpIHJldHVybjtcblxuICAgIGNvbnN0IHNpbUR0ID0gZHQgKiB0aGlzLnNwZWVkO1xuXG4gICAgLy8gQWR2YW5jZSBoaXN0b3JpY2FsIHllYXIgc21vb3RobHkgKGFwcHJveCAxLjggeWVhcnMgcGVyIHJlYWwgc2Vjb25kIGF0IDF4LCBjYXBwZWQgZ2VudGx5IGFyb3VuZCAxNzY1KVxuICAgIGlmICh0aGlzLnllYXIgPCAxNzY1KSB7XG4gICAgICB0aGlzLnllYXIgKz0gc2ltRHQgKiAxLjg7XG4gICAgfVxuXG4gICAgLy8gUHVsc2UgZXhpc3RpbmcgdHJhZGUgcm91dGVzXG4gICAgZm9yIChjb25zdCByIG9mIHRoaXMucm91dGVzKSB7XG4gICAgICByLnB1bHNlID0gKHIucHVsc2UgKyBzaW1EdCAqIDAuMzUpICUgMTtcbiAgICB9XG5cbiAgICAvLyBBZHZhbmNlIGFjdGl2ZSBzaGlwbWVudHNcbiAgICBsZXQgc3RhdGVDaGFuZ2VkID0gZmFsc2U7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc2hpcG1lbnRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zaGlwbWVudHNbaV07XG4gICAgICBzLnByb2dyZXNzICs9IHNpbUR0IC8gcy5kdXJhdGlvbjtcbiAgICAgIGlmIChzLnByb2dyZXNzID49IDEpIHtcbiAgICAgICAgdGhpcy5zaGlwbWVudHMuc3BsaWNlKGksIDEpO1xuICAgICAgICB0aGlzLnJlc29sdmVTaGlwbWVudEFycml2YWwocyk7XG4gICAgICAgIHN0YXRlQ2hhbmdlZCA9IHRydWU7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU21vb3RoIHBvcHVsYXRpb24gY29udmVyZ2VuY2UgYW5kIGdyYWR1YWwgc3RyZXNzIHJlY292ZXJ5XG4gICAgZm9yIChjb25zdCBpZCBvZiBSRUdJT05fT1JERVIpIHtcbiAgICAgIGNvbnN0IHJlZyA9IHRoaXMucmVnaW9uc1tpZF07XG4gICAgICBjb25zdCBwb3BEaWZmID0gcmVnLnRhcmdldFBvcHVsYXRpb25NIC0gcmVnLnBvcHVsYXRpb25NO1xuICAgICAgaWYgKE1hdGguYWJzKHBvcERpZmYpID4gMC4wMikge1xuICAgICAgICByZWcucG9wdWxhdGlvbk0gKz0gcG9wRGlmZiAqIE1hdGgubWluKDEsIHNpbUR0ICogMC42NSk7XG4gICAgICB9XG5cbiAgICAgIC8vIEdyYWR1YWwgc3RyZXNzIHJlY292ZXJ5IHdoZW4gZGl2ZXJzaWZpZWQgb3IgdGltZSBwYXNzZXNcbiAgICAgIGlmIChyZWcuc3RyZXNzID4gMCkge1xuICAgICAgICBjb25zdCByZWNvdmVyeVJhdGUgPSAwLjAxOCArIHJlZy5yZWNvdmVyeUJvb3N0ICogMC4wOTtcbiAgICAgICAgcmVnLnN0cmVzcyA9IE1hdGgubWF4KDAsIHJlZy5zdHJlc3MgLSByZWNvdmVyeVJhdGUgKiBzaW1EdCk7XG4gICAgICAgIGlmIChyZWcuc3RyZXNzIDw9IDAuMDQpIHtcbiAgICAgICAgICByZWcuc3RyZXNzID0gMDtcbiAgICAgICAgICByZWcuc3RyZXNzUmVhc29uID0gbnVsbDtcbiAgICAgICAgICByZWcucmVjb3ZlcnlCb29zdCA9IDA7XG4gICAgICAgICAgc3RhdGVDaGFuZ2VkID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChzdGF0ZUNoYW5nZWQpIHtcbiAgICAgIHRoaXMuZXZlbnRzLm9uU3RhdGVDaGFuZ2U/LigpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVzb2x2ZVNoaXBtZW50QXJyaXZhbChzOiBBY3RpdmVTaGlwbWVudCk6IHZvaWQge1xuICAgIGNvbnN0IGl0ZW1DZmcgPSBJVEVNU1tzLml0ZW1dO1xuICAgIGNvbnN0IGRzdCA9IHRoaXMucmVnaW9uc1tzLnRvXTtcbiAgICBjb25zdCBkc3RDZmcgPSBSRUdJT05TW3MudG9dO1xuICAgIGNvbnN0IHNyY0NmZyA9IFJFR0lPTlNbcy5mcm9tXTtcblxuICAgIC8vIFJlY29yZCBwZXJtYW5lbnQgcm91dGUgaWYgbmV3XG4gICAgY29uc3Qgcm91dGVLZXkgPSBgJHtzLmZyb219LT4ke3MudG99OiR7cy5pdGVtfWA7XG4gICAgY29uc3QgZXhpc3RpbmdSb3V0ZSA9IHRoaXMucm91dGVzLmZpbmQoKHIpID0+IHIuaWQgPT09IHJvdXRlS2V5KTtcbiAgICBpZiAoIWV4aXN0aW5nUm91dGUpIHtcbiAgICAgIHRoaXMucm91dGVzLnB1c2goe1xuICAgICAgICBpZDogcm91dGVLZXksXG4gICAgICAgIGZyb206IHMuZnJvbSxcbiAgICAgICAgdG86IHMudG8sXG4gICAgICAgIGl0ZW06IHMuaXRlbSxcbiAgICAgICAgZXN0YWJsaXNoZWRZZWFyOiBNYXRoLmZsb29yKHRoaXMueWVhciksXG4gICAgICAgIHB1bHNlOiAwLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gQWRkIGl0ZW0gdG8gZGVzdGluYXRpb24ncyBjYXRhbG9nIHNvIGl0IGNhbiBhbHNvIHJlLWV4cG9ydCBpZiBkZXNpcmVkXG4gICAgaWYgKCFkc3QuaXRlbXMuaW5jbHVkZXMocy5pdGVtKSkge1xuICAgICAgZHN0Lml0ZW1zLnB1c2gocy5pdGVtKTtcbiAgICB9XG5cbiAgICBjb25zdCBwcmV2Q291bnQgPSBkc3QucmVjZWl2ZWRDb3VudHNbcy5pdGVtXSA/PyAwO1xuICAgIGRzdC5yZWNlaXZlZENvdW50c1tzLml0ZW1dID0gcHJldkNvdW50ICsgMTtcblxuICAgIC8vIENhbGN1bGF0ZSBjYWxvcmljICYgcG9wdWxhdGlvbiBpbXBhY3RcbiAgICBjb25zdCBpc0Nyb3NzSGVtaXNwaGVyZSA9IHNyY0NmZy5oZW1pc3BoZXJlICE9PSBkc3RDZmcuaGVtaXNwaGVyZTtcbiAgICBjb25zdCBpc0ZpcnN0VGltZUZvckl0ZW0gPSBwcmV2Q291bnQgPT09IDA7XG5cbiAgICAvLyBTdHJlc3MgcGVuYWx0eSBtdWx0aXBsaWVyIGlmIHJlZ2lvbiBpcyBjdXJyZW50bHkgc3RyZXNzZWRcbiAgICBjb25zdCBzdHJlc3NNdWx0aXBsaWVyID0gMSAtIGRzdC5zdHJlc3MgKiAwLjQ1O1xuICAgIGxldCBjYWxHYWluID0gTWF0aC5yb3VuZChcbiAgICAgIGl0ZW1DZmcuY2Fsb3JpY1ZhbHVlICogKGlzRmlyc3RUaW1lRm9ySXRlbSA/IDEuMCA6IDAuMzUpICogc3RyZXNzTXVsdGlwbGllclxuICAgICk7XG5cbiAgICAvLyBJY29uaWMgaGlzdG9yaWNhbCBzdXBlci15aWVsZHNcbiAgICBpZiAocy5pdGVtID09PSAncG90YXRvZXMnICYmIHMudG8gPT09ICdldXJvcGUnKSBjYWxHYWluICs9IDE2O1xuICAgIGlmIChzLml0ZW0gPT09ICdjYXNzYXZhJyAmJiBzLnRvID09PSAnd2VzdF9hZnJpY2EnKSBjYWxHYWluICs9IDE0O1xuICAgIGlmIChzLml0ZW0gPT09ICdtYWl6ZScgJiYgcy50byA9PT0gJ2Vhc3RfYXNpYScpIGNhbEdhaW4gKz0gMTQ7XG5cbiAgICBkc3QuY2Fsb3JpY0luZGV4ID0gTWF0aC5taW4oMjIwLCBkc3QuY2Fsb3JpY0luZGV4ICsgY2FsR2Fpbik7XG4gICAgY29uc3QgcG9wR2Fpbk0gPSBNYXRoLm1heCgxLjIsIChkc3QucG9wdWxhdGlvbk0gKiAoY2FsR2FpbiAvIDE4MCkpKTtcbiAgICBkc3QudGFyZ2V0UG9wdWxhdGlvbk0gPSBNYXRoLm1pbigzNDAsIGRzdC50YXJnZXRQb3B1bGF0aW9uTSArIHBvcEdhaW5NKTtcblxuICAgIHRoaXMuc2NvcmUgKz0gaXNGaXJzdFRpbWVGb3JJdGVtID8gMTAwIDogMzU7XG4gICAgdGhpcy5ldmVudHMub25TZng/LignYXJyaXZlJyk7XG5cbiAgICB0aGlzLmFkZENhbGxvdXQoXG4gICAgICBzLnRvLFxuICAgICAgYCske2NhbEdhaW59IENhbCBcdTAwQjcgJHtpdGVtQ2ZnLm5hbWV9YCxcbiAgICAgIGl0ZW1DZmcuY29sb3JcbiAgICApO1xuXG4gICAgLy8gMS4gVHJpZ2dlciBDYWxvcmljIFN1cnBsdXMgY29uY2VwdCBvbiBmaXJzdCBtYWpvciBib29tXG4gICAgaWYgKGNhbEdhaW4gPj0gMjggJiYgIXRoaXMuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKCdjYWxvcmljX3N1cnBsdXMnKSkge1xuICAgICAgdGhpcy5xdWV1ZUNvbmNlcHQoJ2NhbG9yaWNfc3VycGx1cycpO1xuICAgIH1cblxuICAgIC8vIDIuIENoZWNrIE1vbm9jdWx0dXJlIEJvdHRsZW5lY2sgLyBFY29sb2dpY2FsIExvYWRcbiAgICBjb25zdCB1bmlxdWVJbXBvcnRlZENvdW50ID0gT2JqZWN0LmtleXMoZHN0LnJlY2VpdmVkQ291bnRzKS5sZW5ndGg7XG4gICAgaWYgKHMudG8gPT09ICdldXJvcGUnICYmIHMuaXRlbSA9PT0gJ3BvdGF0b2VzJyAmJiB1bmlxdWVJbXBvcnRlZENvdW50ID09PSAxKSB7XG4gICAgICAvLyBXZXN0ZXJuIEV1cm9wZSBpbml0aWFsbHkgbGVhbnMgaGVhdmlseSBvbiBwb3RhdG9lcyAtPiB0ZWFjaCBNb25vY3VsdHVyZSBCb3R0bGVuZWNrIVxuICAgICAgZHN0LnN0cmVzcyA9IE1hdGgubWF4KGRzdC5zdHJlc3MsIDAuNTgpO1xuICAgICAgZHN0LnN0cmVzc1JlYXNvbiA9ICdQb3RhdG8gTW9ub2N1bHR1cmUnO1xuICAgICAgdGhpcy5hZGRDYWxsb3V0KHMudG8sICdNb25vY3VsdHVyZSBSaXNrIScsICcjQzI2RDJEJyk7XG4gICAgICB0aGlzLmV2ZW50cy5vblNmeD8uKCd3YXJuaW5nJyk7XG4gICAgICB0aGlzLnF1ZXVlQ29uY2VwdCgnbW9ub2N1bHR1cmVfYm90dGxlbmVjaycpO1xuICAgIH0gZWxzZSBpZiAocHJldkNvdW50ID49IDEgJiYgdW5pcXVlSW1wb3J0ZWRDb3VudCA8PSAxICYmIGl0ZW1DZmcuZWNvbG9naWNhbExvYWQgPj0gMTIpIHtcbiAgICAgIGRzdC5zdHJlc3MgPSBNYXRoLm1pbigwLjg1LCBkc3Quc3RyZXNzICsgMC4zNSk7XG4gICAgICBkc3Quc3RyZXNzUmVhc29uID0gJ1Jlc291cmNlIEJvdHRsZW5lY2snO1xuICAgICAgdGhpcy5hZGRDYWxsb3V0KHMudG8sICdTb2lsIEJvdHRsZW5lY2snLCAnI0MyNkQyRCcpO1xuICAgICAgdGhpcy5ldmVudHMub25TZng/Lignd2FybmluZycpO1xuICAgICAgdGhpcy5xdWV1ZUNvbmNlcHQoJ21vbm9jdWx0dXJlX2JvdHRsZW5lY2snKTtcbiAgICB9IGVsc2UgaWYgKGRzdC5zdHJlc3MgPiAwLjEgJiYgaXNGaXJzdFRpbWVGb3JJdGVtICYmIGl0ZW1DZmcuY2F0ZWdvcnkgPT09ICdjcm9wJykge1xuICAgICAgLy8gRGl2ZXJzaWZ5aW5nIHdpdGggYSBuZXcgY3JvcCBoZWxwcyBzdGFiaWxpemUgJiByZWNvdmVyIGNvbG9yIVxuICAgICAgZHN0LnN0cmVzcyA9IE1hdGgubWF4KDAsIGRzdC5zdHJlc3MgLSAwLjQyKTtcbiAgICAgIGRzdC5yZWNvdmVyeUJvb3N0ID0gTWF0aC5taW4oMSwgZHN0LnJlY292ZXJ5Qm9vc3QgKyAwLjc1KTtcbiAgICAgIHRoaXMuYWRkQ2FsbG91dChzLnRvLCAnU29pbCBEaXZlcnNpZmllZCEnLCAnIzNGN0Q0RScpO1xuICAgICAgaWYgKGRzdC5zdHJlc3MgPD0gMC4xNSkge1xuICAgICAgICBkc3Quc3RyZXNzID0gMDtcbiAgICAgICAgZHN0LnN0cmVzc1JlYXNvbiA9IG51bGw7XG4gICAgICAgIHRoaXMucXVldWVDb25jZXB0KCdlY29sb2dpY2FsX3JlY292ZXJ5Jyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gSG9uZXN0IEstMTIgUmVja29uaW5nIHdpdGggT2xkLVdvcmxkIEVwaWRlbWljcyB3aGVuIE9sZC1Xb3JsZCAtPiBBbWVyaWNhcyBjb250YWN0IG9wZW5zXG4gICAgaWYgKFxuICAgICAgaXNDcm9zc0hlbWlzcGhlcmUgJiZcbiAgICAgIHNyY0NmZy5oZW1pc3BoZXJlID09PSAnZWFzdCcgJiZcbiAgICAgIGRzdENmZy5oZW1pc3BoZXJlID09PSAnd2VzdCcgJiZcbiAgICAgICF0aGlzLnNlZW5Db25jZXB0cy5pbmNsdWRlcygnZGVtb2dyYXBoaWNfY29sbGFwc2UnKVxuICAgICkge1xuICAgICAgdGhpcy50cmlnZ2VyRXBpZGVtaWNSZWNrb25pbmcocy50byk7XG4gICAgfVxuXG4gICAgLy8gNC4gQ2hlY2sgQ3VsaW5hcnkgUmVtaXggbWlsZXN0b25lc1xuICAgIGNvbnN0IHJlbWl4ID0gQ1VMSU5BUllfUkVNSVhFUy5maW5kKFxuICAgICAgKHIpID0+IHIuaXRlbSA9PT0gcy5pdGVtICYmIHIudGFyZ2V0UmVnaW9uID09PSBzLnRvICYmICF0aGlzLmRpc2NvdmVyZWRSZW1peGVzLmluY2x1ZGVzKHIuaWQpXG4gICAgKTtcbiAgICBpZiAocmVtaXgpIHtcbiAgICAgIHRoaXMuZGlzY292ZXJlZFJlbWl4ZXMucHVzaChyZW1peC5pZCk7XG4gICAgICB0aGlzLmxhdGVzdFJlbWl4ID0gcmVtaXg7XG4gICAgICB0aGlzLnJlbWl4VGltZXIgPSA3LjA7XG4gICAgICB0aGlzLnNjb3JlICs9IDE1MDtcbiAgICAgIHRoaXMuZXZlbnRzLm9uU2Z4Py4oJ3JlbWl4Jyk7XG4gICAgICB0aGlzLmFkZENhbGxvdXQocy50bywgYFJlbWl4OiAke3JlbWl4LnRpdGxlfWAsICcjQjk3QTE4Jyk7XG4gICAgICBpZiAoIXRoaXMuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKCdjdWxpbmFyeV9yZW1peCcpICYmIHRoaXMuZGlzY292ZXJlZFJlbWl4ZXMubGVuZ3RoID49IDIpIHtcbiAgICAgICAgdGhpcy5xdWV1ZUNvbmNlcHQoJ2N1bGluYXJ5X3JlbWl4Jyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gQ2hlY2sgR2xvYmFsIFNpbHZlciBXZWIgY29uY2VwdFxuICAgIGlmIChzLml0ZW0gPT09ICdzaWx2ZXInICYmIHMudG8gPT09ICdlYXN0X2FzaWEnKSB7XG4gICAgICB0aGlzLnF1ZXVlQ29uY2VwdCgnZ2xvYmFsX3NpbHZlcl93ZWInKTtcbiAgICB9XG5cbiAgICAvLyA2LiBFdmFsdWF0ZSBBY3RpdmUgTWlzc2lvbiBjb21wbGV0aW9uXG4gICAgdGhpcy5jaGVja01pc3Npb25Qcm9ncmVzcygpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyRXBpZGVtaWNSZWNrb25pbmcocHJpbWFyeVRhcmdldDogUmVnaW9uSWQpOiB2b2lkIHtcbiAgICBjb25zdCBhZmZlY3RlZDogUmVnaW9uSWRbXSA9IFsnbWVzb2FtZXJpY2EnLCAnYW5kZXMnLCBwcmltYXJ5VGFyZ2V0XTtcbiAgICBjb25zdCB1bmlxdWVBZmZlY3RlZCA9IEFycmF5LmZyb20obmV3IFNldChhZmZlY3RlZCkpO1xuICAgIGZvciAoY29uc3QgaWQgb2YgdW5pcXVlQWZmZWN0ZWQpIHtcbiAgICAgIGNvbnN0IHJlZyA9IHRoaXMucmVnaW9uc1tpZF07XG4gICAgICBpZiAoIXJlZy5lcGlkZW1pY1RyaWdnZXJlZCkge1xuICAgICAgICByZWcuZXBpZGVtaWNUcmlnZ2VyZWQgPSB0cnVlO1xuICAgICAgICAvLyBSZWZsZWN0IGRldmFzdGF0aW5nIGRlbW9ncmFwaGljIHRvbGwgcmVzcGVjdGZ1bGx5ICYgYWNjdXJhdGVseVxuICAgICAgICByZWcudGFyZ2V0UG9wdWxhdGlvbk0gPSBNYXRoLm1heCgyLjUsIHJlZy5wb3B1bGF0aW9uTSAqIDAuNDIpO1xuICAgICAgICByZWcuc3RyZXNzID0gMC44MjtcbiAgICAgICAgcmVnLnN0cmVzc1JlYXNvbiA9ICdPbGQtV29ybGQgRXBpZGVtaWMnO1xuICAgICAgICB0aGlzLmFkZENhbGxvdXQoaWQsICdFcGlkZW1pYyBTaG9jaycsICcjOEMzQjNCJyk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuZXZlbnRzLm9uU2Z4Py4oJ3dhcm5pbmcnKTtcbiAgICB0aGlzLnF1ZXVlQ29uY2VwdCgnZGVtb2dyYXBoaWNfY29sbGFwc2UnKTtcbiAgfVxuXG4gIHByaXZhdGUgYWRkQ2FsbG91dChyZWdpb25JZDogUmVnaW9uSWQsIHRleHQ6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuY2FsbG91dHMucHVzaCh7XG4gICAgICBpZDogYGNhbGxfJHt0aGlzLm5leHRJZCsrfWAsXG4gICAgICByZWdpb25JZCxcbiAgICAgIHRleHQsXG4gICAgICBjb2xvcixcbiAgICAgIGFnZTogMCxcbiAgICAgIG1heEFnZTogMi44LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja01pc3Npb25Qcm9ncmVzcygpOiB2b2lkIHtcbiAgICBjb25zdCBtaXNzaW9uID0gTUlTU0lPTlNbdGhpcy5hY3RpdmVNaXNzaW9uSW5kZXhdO1xuICAgIGlmICghbWlzc2lvbikgcmV0dXJuO1xuXG4gICAgY29uc3QgYWxsTWV0ID0gbWlzc2lvbi5yZXF1aXJlbWVudHMuZXZlcnkoKHJlcSkgPT5cbiAgICAgIHRoaXMucm91dGVzLnNvbWUoXG4gICAgICAgIChyKSA9PlxuICAgICAgICAgIHIudG8gPT09IHJlcS50byAmJlxuICAgICAgICAgIHIuaXRlbSA9PT0gcmVxLml0ZW0gJiZcbiAgICAgICAgICAocmVxLmZyb20gPyByLmZyb20gPT09IHJlcS5mcm9tIDogdHJ1ZSlcbiAgICAgIClcbiAgICApO1xuXG4gICAgaWYgKGFsbE1ldCkge1xuICAgICAgaWYgKCF0aGlzLmNvbXBsZXRlZE1pc3Npb25zLmluY2x1ZGVzKG1pc3Npb24uaWQpKSB7XG4gICAgICAgIHRoaXMuY29tcGxldGVkTWlzc2lvbnMucHVzaChtaXNzaW9uLmlkKTtcbiAgICAgICAgdGhpcy5zY29yZSArPSBtaXNzaW9uLnJld2FyZFNjb3JlO1xuICAgICAgICB0aGlzLmV2ZW50cy5vblNmeD8uKCdtaXNzaW9uJyk7XG4gICAgICB9XG5cbiAgICAgIC8vIFVubG9jayBuZXcgcmVnaW9uc1xuICAgICAgZm9yIChjb25zdCB1bmxvY2tJZCBvZiBtaXNzaW9uLnVubG9ja3NSZWdpb25zKSB7XG4gICAgICAgIGlmICghdGhpcy5yZWdpb25zW3VubG9ja0lkXS51bmxvY2tlZCkge1xuICAgICAgICAgIHRoaXMucmVnaW9uc1t1bmxvY2tJZF0udW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICAgIHRoaXMuYWRkQ2FsbG91dCh1bmxvY2tJZCwgJ1JvdXRlIFVubG9ja2VkIScsICcjMkI2RTdEJyk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gQWR2YW5jZSBtaXNzaW9uIG9yIGNvbXBsZXRlIEF0bGFzIGNhbXBhaWduXG4gICAgICBpZiAodGhpcy5hY3RpdmVNaXNzaW9uSW5kZXggPCBNSVNTSU9OUy5sZW5ndGggLSAxKSB7XG4gICAgICAgIHRoaXMuYWN0aXZlTWlzc2lvbkluZGV4ICs9IDE7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNjcmVlbiA9ICd2aWN0b3J5JztcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBpc1JlcXVpcmVtZW50TWV0KG1pc3Npb246IE1pc3Npb25Db25maWcsIHJlcUluZGV4OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBjb25zdCByZXEgPSBtaXNzaW9uLnJlcXVpcmVtZW50c1tyZXFJbmRleF07XG4gICAgaWYgKCFyZXEpIHJldHVybiBmYWxzZTtcbiAgICByZXR1cm4gdGhpcy5yb3V0ZXMuc29tZShcbiAgICAgIChyKSA9PlxuICAgICAgICByLnRvID09PSByZXEudG8gJiZcbiAgICAgICAgci5pdGVtID09PSByZXEuaXRlbSAmJlxuICAgICAgICAocmVxLmZyb20gPyByLmZyb20gPT09IHJlcS5mcm9tIDogdHJ1ZSlcbiAgICApO1xuICB9XG5cbiAgZ2V0R2xvYmFsUG9wdWxhdGlvbk0oKTogbnVtYmVyIHtcbiAgICBsZXQgc3VtID0gMDtcbiAgICBmb3IgKGNvbnN0IGlkIG9mIFJFR0lPTl9PUkRFUikge1xuICAgICAgc3VtICs9IHRoaXMucmVnaW9uc1tpZF0ucG9wdWxhdGlvbk07XG4gICAgfVxuICAgIHJldHVybiBNYXRoLnJvdW5kKHN1bSk7XG4gIH1cblxuICBnZXRHbG9iYWxDYWxvcmljSW5kZXgoKTogbnVtYmVyIHtcbiAgICBsZXQgdG90YWxXZWlnaHRlZCA9IDA7XG4gICAgbGV0IHRvdGFsUG9wID0gMDtcbiAgICBmb3IgKGNvbnN0IGlkIG9mIFJFR0lPTl9PUkRFUikge1xuICAgICAgY29uc3QgciA9IHRoaXMucmVnaW9uc1tpZF07XG4gICAgICB0b3RhbFdlaWdodGVkICs9IHIuY2Fsb3JpY0luZGV4ICogci5wb3B1bGF0aW9uTTtcbiAgICAgIHRvdGFsUG9wICs9IHIucG9wdWxhdGlvbk07XG4gICAgfVxuICAgIHJldHVybiB0b3RhbFBvcCA+IDAgPyBNYXRoLnJvdW5kKHRvdGFsV2VpZ2h0ZWQgLyB0b3RhbFBvcCkgOiAxMDA7XG4gIH1cblxuICBnZXRTbmFwc2hvdCgpOiBTaW1TbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICB5ZWFyOiBNYXRoLmZsb29yKHRoaXMueWVhciksXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIHBhdXNlZDogdGhpcy5wYXVzZWQsXG4gICAgICBzcGVlZDogdGhpcy5zcGVlZCxcbiAgICAgIGdsb2JhbFBvcHVsYXRpb25NOiB0aGlzLmdldEdsb2JhbFBvcHVsYXRpb25NKCksXG4gICAgICBnbG9iYWxDYWxvcmljSW5kZXg6IHRoaXMuZ2V0R2xvYmFsQ2Fsb3JpY0luZGV4KCksXG4gICAgICBhY3RpdmVNaXNzaW9uSW5kZXg6IHRoaXMuYWN0aXZlTWlzc2lvbkluZGV4LFxuICAgICAgY29tcGxldGVkTWlzc2lvbnM6IFsuLi50aGlzLmNvbXBsZXRlZE1pc3Npb25zXSxcbiAgICAgIGRpc2NvdmVyZWRSZW1peGVzOiBbLi4udGhpcy5kaXNjb3ZlcmVkUmVtaXhlc10sXG4gICAgICBzZWVuQ29uY2VwdHM6IFsuLi50aGlzLnNlZW5Db25jZXB0c10sXG4gICAgICBwZW5kaW5nQ29uY2VwdDogdGhpcy5wZW5kaW5nQ29uY2VwdCxcbiAgICAgIGxhdGVzdFJlbWl4OiB0aGlzLmxhdGVzdFJlbWl4LFxuICAgICAgc2VsZWN0ZWRTb3VyY2U6IHRoaXMuc2VsZWN0ZWRTb3VyY2UsXG4gICAgICBzZWxlY3RlZEl0ZW06IHRoaXMuc2VsZWN0ZWRJdGVtLFxuICAgICAgaG92ZXJlZFJlZ2lvbjogdGhpcy5ob3ZlcmVkUmVnaW9uLFxuICAgICAgdHV0b3JpYWw6IHsgLi4udGhpcy50dXRvcmlhbCB9LFxuICAgICAgcmVnaW9uczogdGhpcy5yZWdpb25zLFxuICAgICAgcm91dGVzOiB0aGlzLnJvdXRlcyxcbiAgICAgIHNoaXBtZW50czogdGhpcy5zaGlwbWVudHMsXG4gICAgICBjYWxsb3V0czogdGhpcy5jYWxsb3V0cyxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IHsgSVRFTVMgfSBmcm9tICcuL2RhdGEvaXRlbXMnO1xuaW1wb3J0IHsgR0xPU1NBUllfRU5UUklFUywgTUlTU0lPTlMgfSBmcm9tICcuL2RhdGEvbWlzc2lvbnMnO1xuaW1wb3J0IHsgUkVHSU9OX09SREVSLCBSRUdJT05TIH0gZnJvbSAnLi9kYXRhL3JlZ2lvbnMnO1xuaW1wb3J0IHsgQXRsYXNTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7IEl0ZW1JZCwgUmVnaW9uSWQsIFNpbVNuYXBzaG90IH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVWlDYWxsYmFja3Mge1xuICBvblN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IHZvaWQ7XG4gIGlzTXV0ZWQ6ICgpID0+IGJvb2xlYW47XG4gIG9uUGxheVBhZ2VTZng6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBBdGxhc1VJIHtcbiAgcHJpdmF0ZSBzaW06IEF0bGFzU2ltdWxhdGlvbjtcbiAgcHJpdmF0ZSBjYjogVWlDYWxsYmFja3M7XG4gIHByaXZhdGUgZ2xvc3NhcnlPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgZ2xvc3NhcnlGaWx0ZXI6IHN0cmluZyA9ICdBbGwnO1xuXG4gIC8vIENhY2hlZCBET00gcmVmZXJlbmNlc1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkUm9vdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgeWVhclZhbHVlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwb3BWYWx1ZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2FsVmFsdWU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHBhdXNlQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBzcGVlZEJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgbXV0ZUJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgbWlzc2lvblRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtaXNzaW9uQ2hlY2tzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRvcmlhbEJhcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxUZXh0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRvcmlhbEFjdGlvbkJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVtaXhUb2FzdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZXhjaGFuZ2VUcmF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0TW9kYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdsb3NzYXJ5TW9kYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZpY3RvcnlNb2RhbDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBsYXN0U2lnbmF0dXJlID0gJyc7XG5cbiAgY29uc3RydWN0b3Ioc2ltOiBBdGxhc1NpbXVsYXRpb24sIGNiOiBVaUNhbGxiYWNrcykge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMuY2IgPSBjYjtcblxuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gdGhpcy5lbCgndGl0bGUtb3ZlcmxheScpO1xuICAgIHRoaXMuaHVkUm9vdCA9IHRoaXMuZWwoJ2h1ZC1yb290Jyk7XG4gICAgdGhpcy55ZWFyVmFsdWUgPSB0aGlzLmVsKCdodWQteWVhcicpO1xuICAgIHRoaXMucG9wVmFsdWUgPSB0aGlzLmVsKCdodWQtcG9wJyk7XG4gICAgdGhpcy5jYWxWYWx1ZSA9IHRoaXMuZWwoJ2h1ZC1jYWwnKTtcbiAgICB0aGlzLnBhdXNlQnRuID0gdGhpcy5lbCgnYnRuLXBhdXNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5zcGVlZEJ0biA9IHRoaXMuZWwoJ2J0bi1zcGVlZCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMubXV0ZUJ0biA9IHRoaXMuZWwoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5taXNzaW9uVGl0bGUgPSB0aGlzLmVsKCdtaXNzaW9uLXRpdGxlJyk7XG4gICAgdGhpcy5taXNzaW9uQ2hlY2tzID0gdGhpcy5lbCgnbWlzc2lvbi1jaGVja3MnKTtcbiAgICB0aGlzLnR1dG9yaWFsQmFyID0gdGhpcy5lbCgndHV0b3JpYWwtYmFyJyk7XG4gICAgdGhpcy50dXRvcmlhbFRleHQgPSB0aGlzLmVsKCd0dXRvcmlhbC10ZXh0Jyk7XG4gICAgdGhpcy50dXRvcmlhbEFjdGlvbkJ0biA9IHRoaXMuZWwoJ2J0bi10dXRvcmlhbC1kb25lJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5yZW1peFRvYXN0ID0gdGhpcy5lbCgncmVtaXgtdG9hc3QnKTtcbiAgICB0aGlzLmV4Y2hhbmdlVHJheSA9IHRoaXMuZWwoJ2V4Y2hhbmdlLXRyYXknKTtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbCA9IHRoaXMuZWwoJ2NvbmNlcHQtbW9kYWwnKTtcbiAgICB0aGlzLmdsb3NzYXJ5TW9kYWwgPSB0aGlzLmVsKCdnbG9zc2FyeS1tb2RhbCcpO1xuICAgIHRoaXMudmljdG9yeU1vZGFsID0gdGhpcy5lbCgndmljdG9yeS1tb2RhbCcpO1xuXG4gICAgdGhpcy5iaW5kU3RhdGljRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIGVsKGlkOiBzdHJpbmcpOiBIVE1MRWxlbWVudCB7XG4gICAgY29uc3Qgbm9kZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgICBpZiAoIW5vZGUpIHRocm93IG5ldyBFcnJvcihgTWlzc2luZyBET00gZWxlbWVudCAjJHtpZH1gKTtcbiAgICByZXR1cm4gbm9kZTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFN0YXRpY0V2ZW50cygpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFydEJ0biA9IHRoaXMuZWwoJ2J0bi1zdGFydCcpO1xuICAgIHN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblN0YXJ0KCkpO1xuXG4gICAgdGhpcy5wYXVzZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2ltLnRvZ2dsZVBhdXNlKCkpO1xuICAgIHRoaXMuc3BlZWRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNpbS50b2dnbGVTcGVlZCgpKTtcbiAgICB0aGlzLm11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWwoJ2J0bi1nbG9zc2FyeScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy50b2dnbGVHbG9zc2FyeSgpKTtcbiAgICB0aGlzLmVsKCdidG4tZ2xvc3NhcnktY2xvc2UnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2V0R2xvc3NhcnlPcGVuKGZhbHNlKSk7XG4gICAgdGhpcy5lbCgnYnRuLXR1dG9yaWFsLXNraXAnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2ltLnNraXBUdXRvcmlhbCgpKTtcbiAgICB0aGlzLnR1dG9yaWFsQWN0aW9uQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zaW0uZmluaXNoVHV0b3JpYWxTdGVwMygpKTtcbiAgICB0aGlzLmVsKCdidG4tY29uY2VwdC1kaXNtaXNzJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNpbS5kaXNtaXNzQ29uY2VwdE1vZGFsKCkpO1xuICAgIHRoaXMuZWwoJ2J0bi12aWN0b3J5LXNhbmRib3gnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2ltLmNvbnRpbnVlU2FuZGJveCgpKTtcbiAgICB0aGlzLmVsKCdidG4tdmljdG9yeS1yZXN0YXJ0JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNpbS5yZXNldCh0cnVlKSk7XG5cbiAgICAvLyBHbG9zc2FyeSBmaWx0ZXIgdGFic1xuICAgIGNvbnN0IGZpbHRlckJ1dHRvbnMgPSB0aGlzLmdsb3NzYXJ5TW9kYWwucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLWdjYXRdJyk7XG4gICAgZmlsdGVyQnV0dG9ucy5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5nbG9zc2FyeUZpbHRlciA9IGJ0bi5kYXRhc2V0LmdjYXQgfHwgJ0FsbCc7XG4gICAgICAgIGZpbHRlckJ1dHRvbnMuZm9yRWFjaCgoYikgPT4gYi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBiID09PSBidG4pKTtcbiAgICAgICAgdGhpcy5yZW5kZXJHbG9zc2FyeUxpc3QoKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yZW5kZXJHbG9zc2FyeUxpc3QoKTtcbiAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbCgpO1xuICB9XG5cbiAgdG9nZ2xlR2xvc3NhcnkoKTogdm9pZCB7XG4gICAgdGhpcy5zZXRHbG9zc2FyeU9wZW4oIXRoaXMuZ2xvc3NhcnlPcGVuKTtcbiAgfVxuXG4gIHNldEdsb3NzYXJ5T3BlbihvcGVuOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZ2xvc3NhcnlPcGVuID09PSBvcGVuKSByZXR1cm47XG4gICAgdGhpcy5nbG9zc2FyeU9wZW4gPSBvcGVuO1xuICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhb3Blbik7XG4gICAgdGhpcy5jYi5vblBsYXlQYWdlU2Z4KCk7XG4gIH1cblxuICBpc0dsb3NzYXJ5T3BlbigpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5nbG9zc2FyeU9wZW47XG4gIH1cblxuICB1cGRhdGVNdXRlTGFiZWwoKTogdm9pZCB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmNiLmlzTXV0ZWQoKTtcbiAgICB0aGlzLm11dGVCdG4udGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNdXRlZCcgOiAnU291bmQnO1xuICAgIHRoaXMubXV0ZUJ0bi5zZXRBdHRyaWJ1dGUoJ2FyaWEtcHJlc3NlZCcsIFN0cmluZyhtdXRlZCkpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJHbG9zc2FyeUxpc3QoKTogdm9pZCB7XG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5lbCgnZ2xvc3NhcnktbGlzdCcpO1xuICAgIGNvbnN0IGl0ZW1zID1cbiAgICAgIHRoaXMuZ2xvc3NhcnlGaWx0ZXIgPT09ICdBbGwnXG4gICAgICAgID8gR0xPU1NBUllfRU5UUklFU1xuICAgICAgICA6IEdMT1NTQVJZX0VOVFJJRVMuZmlsdGVyKChnKSA9PiBnLmNhdGVnb3J5ID09PSB0aGlzLmdsb3NzYXJ5RmlsdGVyKTtcblxuICAgIGNvbnRhaW5lci5pbm5lckhUTUwgPSBpdGVtc1xuICAgICAgLm1hcChcbiAgICAgICAgKGVudHJ5KSA9PiBgXG4gICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktaXRlbVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktaXRlbS1oZWFkXCI+XG4gICAgICAgICAgPHN0cm9uZz4ke2VudHJ5LnRlcm19PC9zdHJvbmc+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJnbG9zc2FyeS1jYXRcIj4ke2VudHJ5LmNhdGVnb3J5fTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxwIGNsYXNzPVwiZ2xvc3NhcnktZGVmXCI+JHtlbnRyeS5kZWZpbml0aW9ufTwvcD5cbiAgICAgICAgPHAgY2xhc3M9XCJnbG9zc2FyeS1leFwiPjxlbT5FeGFtcGxlOjwvZW0+ICR7ZW50cnkuZXhhbXBsZX08L3A+XG4gICAgICA8L2Rpdj5gXG4gICAgICApXG4gICAgICAuam9pbignJyk7XG4gIH1cblxuICBzeW5jKHNuYXA6IFNpbVNuYXBzaG90KTogdm9pZCB7XG4gICAgLy8gQWx3YXlzIHVwZGF0ZSBmYXN0LWNoYW5naW5nIG51bWVyaWMgY291bnRlcnNcbiAgICB0aGlzLnllYXJWYWx1ZS50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLnllYXIpO1xuICAgIHRoaXMucG9wVmFsdWUudGV4dENvbnRlbnQgPSBgJHtzbmFwLmdsb2JhbFBvcHVsYXRpb25NfU1gO1xuICAgIHRoaXMuY2FsVmFsdWUudGV4dENvbnRlbnQgPSBgJHtzbmFwLmdsb2JhbENhbG9yaWNJbmRleH1gO1xuXG4gICAgLy8gQnVpbGQgc3RydWN0dXJhbCBzaWduYXR1cmUgdG8gYXZvaWQgdW5uZWNlc3NhcnkgaW5uZXJIVE1MIGNodXJuIGF0IDYwZnBzXG4gICAgY29uc3Qgc2lnID0gSlNPTi5zdHJpbmdpZnkoe1xuICAgICAgc2NyZWVuOiBzbmFwLnNjcmVlbixcbiAgICAgIHBhdXNlZDogc25hcC5wYXVzZWQsXG4gICAgICBzcGVlZDogc25hcC5zcGVlZCxcbiAgICAgIG1pc3Npb246IHNuYXAuYWN0aXZlTWlzc2lvbkluZGV4LFxuICAgICAgY29tcGxldGVkOiBzbmFwLmNvbXBsZXRlZE1pc3Npb25zLmxlbmd0aCxcbiAgICAgIHJvdXRlczogc25hcC5yb3V0ZXMubGVuZ3RoLFxuICAgICAgcmVtaXhlczogc25hcC5kaXNjb3ZlcmVkUmVtaXhlcy5sZW5ndGgsXG4gICAgICBsYXRlc3RSZW1peDogc25hcC5sYXRlc3RSZW1peD8uaWQgPz8gbnVsbCxcbiAgICAgIGNvbmNlcHQ6IHNuYXAucGVuZGluZ0NvbmNlcHQ/LmlkID8/IG51bGwsXG4gICAgICBzcmM6IHNuYXAuc2VsZWN0ZWRTb3VyY2UsXG4gICAgICBpdGVtOiBzbmFwLnNlbGVjdGVkSXRlbSxcbiAgICAgIHR1dDogc25hcC50dXRvcmlhbCxcbiAgICAgIHN0cmVzczogUkVHSU9OX09SREVSLm1hcCgocikgPT4gTWF0aC5yb3VuZChzbmFwLnJlZ2lvbnNbcl0uc3RyZXNzICogMTApKSxcbiAgICAgIHVubG9ja2VkOiBSRUdJT05fT1JERVIubWFwKChyKSA9PiBzbmFwLnJlZ2lvbnNbcl0udW5sb2NrZWQpLFxuICAgIH0pO1xuXG4gICAgaWYgKHNpZyA9PT0gdGhpcy5sYXN0U2lnbmF0dXJlKSByZXR1cm47XG4gICAgdGhpcy5sYXN0U2lnbmF0dXJlID0gc2lnO1xuXG4gICAgLy8gMS4gVGl0bGUgJiBIVUQgdmlzaWJpbGl0eVxuICAgIGNvbnN0IG9uVGl0bGUgPSBzbmFwLnNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhb25UaXRsZSk7XG4gICAgdGhpcy5odWRSb290LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIG9uVGl0bGUpO1xuXG4gICAgLy8gMi4gUGF1c2UgJiBTcGVlZCBidXR0b25zXG4gICAgdGhpcy5wYXVzZUJ0bi50ZXh0Q29udGVudCA9IHNuYXAucGF1c2VkID8gJ1Jlc3VtZScgOiAnUGF1c2UnO1xuICAgIHRoaXMuc3BlZWRCdG4udGV4dENvbnRlbnQgPSBgJHtzbmFwLnNwZWVkfXhgO1xuXG4gICAgLy8gMy4gQWN0aXZlIE1pc3Npb24gQmFubmVyXG4gICAgY29uc3QgbWlzc2lvbiA9IE1JU1NJT05TW3NuYXAuYWN0aXZlTWlzc2lvbkluZGV4XTtcbiAgICBpZiAobWlzc2lvbiAmJiBzbmFwLmNvbXBsZXRlZE1pc3Npb25zLmxlbmd0aCA8IE1JU1NJT05TLmxlbmd0aCkge1xuICAgICAgdGhpcy5taXNzaW9uVGl0bGUudGV4dENvbnRlbnQgPSBgTWlzc2lvbiAke21pc3Npb24ubnVtYmVyfTogJHttaXNzaW9uLnRpdGxlfWA7XG4gICAgICB0aGlzLm1pc3Npb25DaGVja3MuaW5uZXJIVE1MID0gbWlzc2lvbi5yZXF1aXJlbWVudHNcbiAgICAgICAgLm1hcCgocmVxLCBpZHgpID0+IHtcbiAgICAgICAgICBjb25zdCBkb25lID0gdGhpcy5zaW0uaXNSZXF1aXJlbWVudE1ldChtaXNzaW9uLCBpZHgpO1xuICAgICAgICAgIHJldHVybiBgPHNwYW4gY2xhc3M9XCJtaXNzaW9uLXJlcSAke2RvbmUgPyAnZG9uZScgOiAnJ31cIj4ke2RvbmUgPyAnXHUyNzEzJyA6ICdcdTI1Q0InfSAke3JlcS5sYWJlbH08L3NwYW4+YDtcbiAgICAgICAgfSlcbiAgICAgICAgLmpvaW4oJycpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm1pc3Npb25UaXRsZS50ZXh0Q29udGVudCA9ICdBbGwgNSBIaXN0b3JpY2FsIE1pc3Npb25zIENvbXBsZXRlIFx1MDBCNyBTYW5kYm94IE1vZGUnO1xuICAgICAgdGhpcy5taXNzaW9uQ2hlY2tzLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cIm1pc3Npb24tcmVxIGRvbmVcIj5cdTI3MTMgUmVtaXhlcyBEaXNjb3ZlcmVkOiAke3NuYXAuZGlzY292ZXJlZFJlbWl4ZXMubGVuZ3RofS83PC9zcGFuPmA7XG4gICAgfVxuXG4gICAgLy8gNC4gSW50ZXJhY3RpdmUgT25ib2FyZGluZyBUdXRvcmlhbCBCYXJcbiAgICBpZiAoc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiBzbmFwLnR1dG9yaWFsLmFjdGl2ZSAmJiAhc25hcC5wZW5kaW5nQ29uY2VwdCkge1xuICAgICAgdGhpcy50dXRvcmlhbEJhci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIGNvbnN0IGlzQ29hcnNlID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgICAgY29uc3QgdGFwV29yZCA9IGlzQ29hcnNlID8gJ1RhcCcgOiAnQ2xpY2snO1xuICAgICAgaWYgKHNuYXAudHV0b3JpYWwuc3RlcCA9PT0gMCkge1xuICAgICAgICB0aGlzLnR1dG9yaWFsVGV4dC5pbm5lckhUTUwgPSBgPHN0cm9uZz5UdXRvcmlhbCAxLzQ6PC9zdHJvbmc+ICR7dGFwV29yZH0gdGhlIHB1bHNpbmcgPHN0cm9uZz5BbmRlczwvc3Ryb25nPiBtZWRhbGxpb24gaW4gdGhlIFdlc3Rlcm4gSGVtaXNwaGVyZSB0byB2aWV3IGl0cyBOZXctV29ybGQgY3JvcHMuYDtcbiAgICAgICAgdGhpcy50dXRvcmlhbEFjdGlvbkJ0bi5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIH0gZWxzZSBpZiAoc25hcC50dXRvcmlhbC5zdGVwID09PSAxKSB7XG4gICAgICAgIHRoaXMudHV0b3JpYWxUZXh0LmlubmVySFRNTCA9IGA8c3Ryb25nPlR1dG9yaWFsIDIvNDo8L3N0cm9uZz4gU2VsZWN0IDxzdHJvbmc+UG90YXRvZXM8L3N0cm9uZz4gaW4gdGhlIEV4Y2hhbmdlIEJhciBiZWxvdyB0byBsb2FkIGEgdHJhbnNhdGxhbnRpYyBzaGlwbWVudC5gO1xuICAgICAgICB0aGlzLnR1dG9yaWFsQWN0aW9uQnRuLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgfSBlbHNlIGlmIChzbmFwLnR1dG9yaWFsLnN0ZXAgPT09IDIpIHtcbiAgICAgICAgdGhpcy50dXRvcmlhbFRleHQuaW5uZXJIVE1MID0gYDxzdHJvbmc+VHV0b3JpYWwgMy80Ojwvc3Ryb25nPiBOb3cgJHt0YXBXb3JkfSA8c3Ryb25nPldlc3Rlcm4gRXVyb3BlPC9zdHJvbmc+IChvbiB0aGUgbWFwIG9yIGluIHRoZSBiYXIpIHRvIGxhdW5jaCB5b3VyIGZpcnN0IHRyYWRlIHJvdXRlIWA7XG4gICAgICAgIHRoaXMudHV0b3JpYWxBY3Rpb25CdG4uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnR1dG9yaWFsVGV4dC5pbm5lckhUTUwgPSBgPHN0cm9uZz5UdXRvcmlhbCA0LzQ6PC9zdHJvbmc+IFlvdXIgc2hpcCBpcyBjcm9zc2luZyB0aGUgQXRsYW50aWMhIFdhdGNoIDxzdHJvbmc+R2xvYmFsIFBvcHVsYXRpb248L3N0cm9uZz4gYW5kIDxzdHJvbmc+Q2Fsb3JpYyBJbmRleDwvc3Ryb25nPiByaXNlLCBhbmQgY2hlY2sgdGhlIDxzdHJvbmc+R2xvc3Nhcnk8L3N0cm9uZz4gYW55dGltZS5gO1xuICAgICAgICB0aGlzLnR1dG9yaWFsQWN0aW9uQnRuLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIC8vIDUuIEN1bGluYXJ5IFJlbWl4IFRvYXN0XG4gICAgaWYgKHNuYXAubGF0ZXN0UmVtaXggJiYgIXNuYXAucGVuZGluZ0NvbmNlcHQgJiYgc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5yZW1peFRvYXN0LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5yZW1peFRvYXN0LmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cInJlbWl4LWJhZGdlXCI+Q3VsaW5hcnkgUmVtaXggRGlzY292ZXJlZCE8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInJlbWl4LXRpdGxlXCI+JHtzbmFwLmxhdGVzdFJlbWl4LnRpdGxlfSBcdTIwMTQgPGVtPiR7c25hcC5sYXRlc3RSZW1peC5kaXNoRXhhbXBsZX08L2VtPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwicmVtaXgtZmFjdFwiPiR7c25hcC5sYXRlc3RSZW1peC5mYWN0fTwvZGl2PlxuICAgICAgYDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yZW1peFRvYXN0LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIC8vIDYuIEJvdHRvbSBFeGNoYW5nZSBUcmF5XG4gICAgdGhpcy5yZW5kZXJFeGNoYW5nZVRyYXkoc25hcCk7XG5cbiAgICAvLyA3LiBDb25jZXB0IEV4cGxhbmF0aW9uIFBvcC11cCBDYXJkXG4gICAgaWYgKHNuYXAucGVuZGluZ0NvbmNlcHQgJiYgc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICBjb25zdCBjYXJkID0gc25hcC5wZW5kaW5nQ29uY2VwdDtcbiAgICAgIGNvbnN0IGJveCA9IHRoaXMuZWwoJ2NvbmNlcHQtY2FyZC1ib3gnKTtcbiAgICAgIGJveC5kYXRhc2V0LnRvbmUgPSBjYXJkLnRvbmU7XG4gICAgICB0aGlzLmVsKCdjb25jZXB0LWJhZGdlJykudGV4dENvbnRlbnQgPSBjYXJkLmJhZGdlO1xuICAgICAgdGhpcy5lbCgnY29uY2VwdC10aXRsZScpLnRleHRDb250ZW50ID0gY2FyZC50aXRsZTtcbiAgICAgIHRoaXMuZWwoJ2NvbmNlcHQtZGVmJykudGV4dENvbnRlbnQgPSBjYXJkLnBsYWluRGVmaW5pdGlvbjtcbiAgICAgIHRoaXMuZWwoJ2NvbmNlcHQtaGlzdG9yeScpLnRleHRDb250ZW50ID0gY2FyZC5oaXN0b3JpY2FsSW1wYWN0O1xuICAgICAgdGhpcy5lbCgnY29uY2VwdC1tb2Rlcm4nKS50ZXh0Q29udGVudCA9IGNhcmQucmVhbFdvcmxkQ29ubmVjdGlvbjtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgLy8gOC4gRmluYWwgQXRsYXMgUmVwb3J0IChWaWN0b3J5KVxuICAgIGlmIChzbmFwLnNjcmVlbiA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICB0aGlzLnZpY3RvcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZWwoJ3ZpY3RvcnktcG9wJykudGV4dENvbnRlbnQgPSBgJHtzbmFwLmdsb2JhbFBvcHVsYXRpb25NfU1gO1xuICAgICAgdGhpcy5lbCgndmljdG9yeS1jYWwnKS50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLmdsb2JhbENhbG9yaWNJbmRleCk7XG4gICAgICB0aGlzLmVsKCd2aWN0b3J5LXJlbWl4ZXMnKS50ZXh0Q29udGVudCA9IGAke3NuYXAuZGlzY292ZXJlZFJlbWl4ZXMubGVuZ3RofSAvIDdgO1xuICAgICAgdGhpcy5lbCgndmljdG9yeS1zY29yZScpLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAuc2NvcmUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnZpY3RvcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckV4Y2hhbmdlVHJheShzbmFwOiBTaW1TbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IGlzQ29hcnNlID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgIGNvbnN0IHRhcFdvcmQgPSBpc0NvYXJzZSA/ICdUYXAnIDogJ0NsaWNrJztcblxuICAgIGlmICghc25hcC5zZWxlY3RlZFNvdXJjZSkge1xuICAgICAgY29uc3QgdW5sb2NrZWRMaXN0ID0gUkVHSU9OX09SREVSLmZpbHRlcigoaWQpID0+IHNuYXAucmVnaW9uc1tpZF0udW5sb2NrZWQpO1xuICAgICAgdGhpcy5leGNoYW5nZVRyYXkuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwidHJheS1pZGxlXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRyYXktaWRsZS1jb3B5XCI+XG4gICAgICAgICAgICA8c3Ryb25nPlNlbGVjdCBhIFNvdXJjZSBSZWdpb248L3N0cm9uZz4gXHUyMDE0ICR7dGFwV29yZH0gYSBnbG9iZSBtZWRhbGxpb24gb3IgY2hvb3NlIGJlbG93IHRvIHRyYWNlIGEgdHJhbnNmZXIuXG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRyYXktcXVpY2stcmVnaW9uc1wiPlxuICAgICAgICAgICAgJHt1bmxvY2tlZExpc3RcbiAgICAgICAgICAgICAgLm1hcCgoaWQpID0+IHtcbiAgICAgICAgICAgICAgICBjb25zdCBjZmcgPSBSRUdJT05TW2lkXTtcbiAgICAgICAgICAgICAgICBjb25zdCBzdCA9IHNuYXAucmVnaW9uc1tpZF07XG4gICAgICAgICAgICAgICAgY29uc3QgdHV0UHVsc2UgPSBzbmFwLnR1dG9yaWFsLmFjdGl2ZSAmJiBzbmFwLnR1dG9yaWFsLnN0ZXAgPT09IDAgJiYgaWQgPT09ICdhbmRlcyc7XG4gICAgICAgICAgICAgICAgcmV0dXJuIGA8YnV0dG9uIGNsYXNzPVwicGlsbC1idG4gJHt0dXRQdWxzZSA/ICd0dXQtaGlnaGxpZ2h0JyA6ICcnfVwiIGRhdGEtcGljay1yZWdpb249XCIke2lkfVwiPlxuICAgICAgICAgICAgICAgICAgJHtjZmcuc2hvcnROYW1lfSA8c3BhbiBjbGFzcz1cInBpbGwtc3ViXCI+JHtNYXRoLnJvdW5kKHN0LnBvcHVsYXRpb25NKX1NPC9zcGFuPlxuICAgICAgICAgICAgICAgIDwvYnV0dG9uPmA7XG4gICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgIC5qb2luKCcnKX1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuXG4gICAgICB0aGlzLmV4Y2hhbmdlVHJheVxuICAgICAgICAucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLXBpY2stcmVnaW9uXScpXG4gICAgICAgIC5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBpZCA9IGJ0bi5kYXRhc2V0LnBpY2tSZWdpb24gYXMgUmVnaW9uSWQ7XG4gICAgICAgICAgICB0aGlzLnNpbS5zZWxlY3RSZWdpb24oaWQpO1xuICAgICAgICAgIH0pO1xuICAgICAgICB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBzcmNDZmcgPSBSRUdJT05TW3NuYXAuc2VsZWN0ZWRTb3VyY2VdO1xuICAgIGNvbnN0IHNyY1N0YXRlID0gc25hcC5yZWdpb25zW3NuYXAuc2VsZWN0ZWRTb3VyY2VdO1xuXG4gICAgLy8gSWYgYW4gaXRlbSBpcyBzZWxlY3RlZCwgc2hvdyBkZXN0aW5hdGlvbiBxdWljay1waWNrcyBhbG9uZ3NpZGUgbWFwIGNsaWNrXG4gICAgaWYgKHNuYXAuc2VsZWN0ZWRJdGVtKSB7XG4gICAgICBjb25zdCBpdGVtQ2ZnID0gSVRFTVNbc25hcC5zZWxlY3RlZEl0ZW1dO1xuICAgICAgY29uc3QgZGVzdGluYXRpb25zID0gUkVHSU9OX09SREVSLmZpbHRlcihcbiAgICAgICAgKGlkKSA9PiBpZCAhPT0gc25hcC5zZWxlY3RlZFNvdXJjZSAmJiBzbmFwLnJlZ2lvbnNbaWRdLnVubG9ja2VkXG4gICAgICApO1xuICAgICAgdGhpcy5leGNoYW5nZVRyYXkuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwidHJheS1oZWFkZXJcIj5cbiAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgPHN0cm9uZz5TZW5kICR7aXRlbUNmZy5uYW1lfTwvc3Ryb25nPiBmcm9tICR7c3JjQ2ZnLnNob3J0TmFtZX1cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidHJheS1zdWJcIj5cdTIxOTIgJHt0YXBXb3JkfSBkZXN0aW5hdGlvbiBvbiBtYXAgb3IgcGljayBiZWxvdzo8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInRleHQtYnRuXCIgaWQ9XCJidG4tY2FuY2VsLWl0ZW1cIj5CYWNrPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwidHJheS1kZXN0LXJvd1wiPlxuICAgICAgICAgICR7ZGVzdGluYXRpb25zXG4gICAgICAgICAgICAubWFwKChpZCkgPT4ge1xuICAgICAgICAgICAgICBjb25zdCBkQ2ZnID0gUkVHSU9OU1tpZF07XG4gICAgICAgICAgICAgIGNvbnN0IHR1dFB1bHNlID1cbiAgICAgICAgICAgICAgICBzbmFwLnR1dG9yaWFsLmFjdGl2ZSAmJiBzbmFwLnR1dG9yaWFsLnN0ZXAgPT09IDIgJiYgaWQgPT09ICdldXJvcGUnO1xuICAgICAgICAgICAgICByZXR1cm4gYDxidXR0b24gY2xhc3M9XCJkZXN0LWJ0biAke3R1dFB1bHNlID8gJ3R1dC1oaWdobGlnaHQnIDogJyd9XCIgZGF0YS1zZW5kLXRvPVwiJHtpZH1cIj5cbiAgICAgICAgICAgICAgICBcdTIxOTIgJHtkQ2ZnLm5hbWV9XG4gICAgICAgICAgICAgIDwvYnV0dG9uPmA7XG4gICAgICAgICAgICB9KVxuICAgICAgICAgICAgLmpvaW4oJycpfVxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG5cbiAgICAgIHRoaXMuZWwoJ2J0bi1jYW5jZWwtaXRlbScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBpZiAoc25hcC5zZWxlY3RlZEl0ZW0pIHRoaXMuc2ltLnNlbGVjdEl0ZW0oc25hcC5zZWxlY3RlZEl0ZW0pO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmV4Y2hhbmdlVHJheVxuICAgICAgICAucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLXNlbmQtdG9dJylcbiAgICAgICAgLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IHRvID0gYnRuLmRhdGFzZXQuc2VuZFRvIGFzIFJlZ2lvbklkO1xuICAgICAgICAgICAgaWYgKHNuYXAuc2VsZWN0ZWRTb3VyY2UgJiYgc25hcC5zZWxlY3RlZEl0ZW0pIHtcbiAgICAgICAgICAgICAgdGhpcy5zaW0ubGF1bmNoVHJhbnNmZXIoc25hcC5zZWxlY3RlZFNvdXJjZSwgdG8sIHNuYXAuc2VsZWN0ZWRJdGVtKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgfSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gU291cmNlIHNlbGVjdGVkLCBjaG9vc2UgYW4gaXRlbSB0byBleHBvcnRcbiAgICBjb25zdCBzdGF0dXNCYWRnZSA9XG4gICAgICBzcmNTdGF0ZS5zdHJlc3MgPiAwLjI1ICYmIHNyY1N0YXRlLnN0cmVzc1JlYXNvblxuICAgICAgICA/IGA8c3BhbiBjbGFzcz1cInN0YXR1cy13YXJuXCI+JHtzcmNTdGF0ZS5zdHJlc3NSZWFzb259PC9zcGFuPmBcbiAgICAgICAgOiBgPHNwYW4gY2xhc3M9XCJzdGF0dXMtb2tcIj5DYWxvcmljIEluZGV4ICR7c3JjU3RhdGUuY2Fsb3JpY0luZGV4fTwvc3Bhbj5gO1xuXG4gICAgY29uc3QgaXRlbXNIdG1sID1cbiAgICAgIHNyY1N0YXRlLml0ZW1zLmxlbmd0aCA+IDBcbiAgICAgICAgPyBzcmNTdGF0ZS5pdGVtc1xuICAgICAgICAgICAgLm1hcCgoaXRlbUlkKSA9PiB7XG4gICAgICAgICAgICAgIGNvbnN0IGl0ID0gSVRFTVNbaXRlbUlkXTtcbiAgICAgICAgICAgICAgY29uc3QgdHV0UHVsc2UgPVxuICAgICAgICAgICAgICAgIHNuYXAudHV0b3JpYWwuYWN0aXZlICYmXG4gICAgICAgICAgICAgICAgc25hcC50dXRvcmlhbC5zdGVwID09PSAxICYmXG4gICAgICAgICAgICAgICAgc25hcC5zZWxlY3RlZFNvdXJjZSA9PT0gJ2FuZGVzJyAmJlxuICAgICAgICAgICAgICAgIGl0ZW1JZCA9PT0gJ3BvdGF0b2VzJztcbiAgICAgICAgICAgICAgcmV0dXJuIGA8YnV0dG9uIGNsYXNzPVwiaXRlbS1jaGlwICR7dHV0UHVsc2UgPyAndHV0LWhpZ2hsaWdodCcgOiAnJ31cIiBkYXRhLXBpY2staXRlbT1cIiR7aXRlbUlkfVwiPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaXRlbS1kb3RcIiBzdHlsZT1cImJhY2tncm91bmQ6JHtpdC5jb2xvcn07Ym9yZGVyLWNvbG9yOiR7aXQuYWNjZW50Q29sb3J9XCI+PC9zcGFuPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaXRlbS1tZXRhXCI+XG4gICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIml0ZW0tbmFtZVwiPiR7aXQubmFtZX08L3NwYW4+XG4gICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIml0ZW0tdGFnXCI+JHtpdC5zaG9ydFRhZ308L3NwYW4+XG4gICAgICAgICAgICAgICAgPC9zcGFuPlxuICAgICAgICAgICAgICA8L2J1dHRvbj5gO1xuICAgICAgICAgICAgfSlcbiAgICAgICAgICAgIC5qb2luKCcnKVxuICAgICAgICA6IGA8ZGl2IGNsYXNzPVwidHJheS1lbXB0eVwiPk5vIG5hdGl2ZSBleHBvcnRzIHlldCBcdTIwMTQgc2VuZCBjcm9wcyBoZXJlIGZpcnN0IHRvIGJ1aWxkIHRyYWRlITwvZGl2PmA7XG5cbiAgICB0aGlzLmV4Y2hhbmdlVHJheS5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwidHJheS1oZWFkZXJcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRyYXktcmVnaW9uLWluZm9cIj5cbiAgICAgICAgICA8c3Ryb25nPiR7c3JjQ2ZnLm5hbWV9PC9zdHJvbmc+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0cmF5LXN0YXRcIj5Qb3A6ICR7TWF0aC5yb3VuZChzcmNTdGF0ZS5wb3B1bGF0aW9uTSl9TTwvc3Bhbj5cbiAgICAgICAgICAke3N0YXR1c0JhZGdlfVxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInRleHQtYnRuXCIgaWQ9XCJidG4tY2xlYXItc3JjXCI+Q2xvc2U8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInRyYXktaXRlbXMtcm93XCI+JHtpdGVtc0h0bWx9PC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMuZWwoJ2J0bi1jbGVhci1zcmMnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2ltLmNsZWFyU2VsZWN0aW9uKCkpO1xuICAgIHRoaXMuZXhjaGFuZ2VUcmF5XG4gICAgICAucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLXBpY2staXRlbV0nKVxuICAgICAgLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgY29uc3QgaXRlbUlkID0gYnRuLmRhdGFzZXQucGlja0l0ZW0gYXMgSXRlbUlkO1xuICAgICAgICAgIHRoaXMuc2ltLnNlbGVjdEl0ZW0oaXRlbUlkKTtcbiAgICAgICAgfSk7XG4gICAgICB9KTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEF0bGFzQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEF0bGFzUmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlcmVyJztcbmltcG9ydCB7IEF0bGFzU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBBdGxhc1VJIH0gZnJvbSAnLi91aSc7XG5pbXBvcnQgeyBJdGVtSWQsIFJlZ2lvbklkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIGJvb3RzdHJhcCgpOiB2b2lkIHtcbiAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2F0bGFzLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50IHwgbnVsbDtcbiAgaWYgKCFjYW52YXMpIHRocm93IG5ldyBFcnJvcignTWlzc2luZyAjYXRsYXMtY2FudmFzJyk7XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgQXRsYXNBdWRpbygpO1xuICB2b2lkIGF1ZGlvLmluaXQoKTtcblxuICBjb25zdCBzaW0gPSBuZXcgQXRsYXNTaW11bGF0aW9uKHtcbiAgICBvblNmeDogKGtpbmQpID0+IGF1ZGlvLnBsYXkoa2luZCksXG4gIH0pO1xuXG4gIGNvbnN0IHJlbmRlcmVyID0gbmV3IEF0bGFzUmVuZGVyZXIoY2FudmFzKTtcblxuICBjb25zdCB1aSA9IG5ldyBBdGxhc1VJKHNpbSwge1xuICAgIG9uU3RhcnQ6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFBsYXlCZ20oKTtcbiAgICAgIHNpbS5zdGFydCgpO1xuICAgICAgdWkuc3luYyhzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgfSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IGF1ZGlvLnRvZ2dsZU11dGUoKSxcbiAgICBpc011dGVkOiAoKSA9PiBhdWRpby5pc011dGVkKCksXG4gICAgb25QbGF5UGFnZVNmeDogKCkgPT4gYXVkaW8ucGxheSgncGFnZScpLFxuICB9KTtcblxuICAvLyBVbmxvY2sgYXVkaW8gb24gZmlyc3QgcG9pbnRlciBvciBrZXkgaW50ZXJhY3Rpb24gYW55d2hlcmVcbiAgY29uc3QgdW5sb2NrT25jZSA9ICgpID0+IHtcbiAgICBhdWRpby51bmxvY2tBbmRQbGF5QmdtKCk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdW5sb2NrT25jZSk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2tPbmNlKTtcbiAgfTtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdW5sb2NrT25jZSwgeyBwYXNzaXZlOiB0cnVlIH0pO1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9ja09uY2UsIHsgcGFzc2l2ZTogdHJ1ZSB9KTtcblxuICAvLyBSZXNpemUgY2FudmFzIGNsZWFubHkgdG8gZmlsbCAxMDB2dyB4IDEwMGR2aFxuICBjb25zdCBoYW5kbGVSZXNpemUgPSAoKSA9PiB7XG4gICAgY29uc3QgdyA9IHdpbmRvdy5pbm5lcldpZHRoO1xuICAgIGNvbnN0IGggPSB3aW5kb3cuaW5uZXJIZWlnaHQ7XG4gICAgcmVuZGVyZXIucmVzaXplKHcsIGgpO1xuICB9O1xuICBoYW5kbGVSZXNpemUoKTtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIGhhbmRsZVJlc2l6ZSk7XG5cbiAgLy8gQ2FudmFzIFBvaW50ZXIgSW50ZXJhY3Rpb25zIChDbGljay9UYXAgJiBEcmFnLXRvLVRyYWNlKVxuICBjb25zdCBnZXRDYW52YXNQb2ludCA9IChlOiBQb2ludGVyRXZlbnQpID0+IHtcbiAgICBjb25zdCByZWN0ID0gY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIHJldHVybiB7XG4gICAgICB4OiBlLmNsaWVudFggLSByZWN0LmxlZnQsXG4gICAgICB5OiBlLmNsaWVudFkgLSByZWN0LnRvcCxcbiAgICB9O1xuICB9O1xuXG4gIGxldCBkcmFnU3RhcnRSZWdpb246IFJlZ2lvbklkIHwgbnVsbCA9IG51bGw7XG5cbiAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHtcbiAgICBjb25zdCBwdCA9IGdldENhbnZhc1BvaW50KGUpO1xuICAgIHJlbmRlcmVyLnNldFBvaW50ZXIocHQpO1xuICAgIGNvbnN0IHNuYXAgPSBzaW0uZ2V0U25hcHNob3QoKTtcbiAgICBjb25zdCBoaXQgPSByZW5kZXJlci5oaXRUZXN0UmVnaW9uKHB0LngsIHB0LnksIHNuYXApO1xuICAgIHNpbS5zZXRIb3ZlcmVkUmVnaW9uKGhpdCk7XG4gICAgY2FudmFzLnN0eWxlLmN1cnNvciA9IGhpdCA/ICdwb2ludGVyJyA6ICdkZWZhdWx0JztcbiAgfSk7XG5cbiAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJsZWF2ZScsICgpID0+IHtcbiAgICByZW5kZXJlci5zZXRQb2ludGVyKG51bGwpO1xuICAgIHNpbS5zZXRIb3ZlcmVkUmVnaW9uKG51bGwpO1xuICB9KTtcblxuICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgIGF1ZGlvLnVubG9ja0FuZFBsYXlCZ20oKTtcbiAgICBjb25zdCBwdCA9IGdldENhbnZhc1BvaW50KGUpO1xuICAgIGNvbnN0IHNuYXAgPSBzaW0uZ2V0U25hcHNob3QoKTtcbiAgICBpZiAoc25hcC5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCBzbmFwLnBlbmRpbmdDb25jZXB0IHx8IHVpLmlzR2xvc3NhcnlPcGVuKCkpIHJldHVybjtcblxuICAgIGNvbnN0IGhpdCA9IHJlbmRlcmVyLmhpdFRlc3RSZWdpb24ocHQueCwgcHQueSwgc25hcCk7XG4gICAgaWYgKGhpdCkge1xuICAgICAgZHJhZ1N0YXJ0UmVnaW9uID0gaGl0O1xuICAgICAgc2ltLnNlbGVjdFJlZ2lvbihoaXQpO1xuICAgICAgdWkuc3luYyhzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgfSBlbHNlIGlmIChzbmFwLnNlbGVjdGVkU291cmNlKSB7XG4gICAgICBzaW0uY2xlYXJTZWxlY3Rpb24oKTtcbiAgICAgIHVpLnN5bmMoc2ltLmdldFNuYXBzaG90KCkpO1xuICAgIH1cbiAgfSk7XG5cbiAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIChlKSA9PiB7XG4gICAgaWYgKCFkcmFnU3RhcnRSZWdpb24pIHJldHVybjtcbiAgICBjb25zdCBwdCA9IGdldENhbnZhc1BvaW50KGUpO1xuICAgIGNvbnN0IHNuYXAgPSBzaW0uZ2V0U25hcHNob3QoKTtcbiAgICBjb25zdCBoaXQgPSByZW5kZXJlci5oaXRUZXN0UmVnaW9uKHB0LngsIHB0LnksIHNuYXApO1xuICAgIGlmIChoaXQgJiYgaGl0ICE9PSBkcmFnU3RhcnRSZWdpb24gJiYgc25hcC5zZWxlY3RlZFNvdXJjZSAmJiBzbmFwLnNlbGVjdGVkSXRlbSkge1xuICAgICAgc2ltLmxhdW5jaFRyYW5zZmVyKHNuYXAuc2VsZWN0ZWRTb3VyY2UsIGhpdCwgc25hcC5zZWxlY3RlZEl0ZW0pO1xuICAgICAgdWkuc3luYyhzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgfVxuICAgIGRyYWdTdGFydFJlZ2lvbiA9IG51bGw7XG4gIH0pO1xuXG4gIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgY29uc3Qgc25hcCA9IHNpbS5nZXRTbmFwc2hvdCgpO1xuICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyAmJiBzbmFwLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgYXVkaW8udW5sb2NrQW5kUGxheUJnbSgpO1xuICAgICAgc2ltLnN0YXJ0KCk7XG4gICAgICB1aS5zeW5jKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHNuYXAuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIGlmIChlLmtleSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgIGlmICh1aS5pc0dsb3NzYXJ5T3BlbigpKSB1aS5zZXRHbG9zc2FyeU9wZW4oZmFsc2UpO1xuICAgICAgZWxzZSBpZiAoc25hcC5wZW5kaW5nQ29uY2VwdCkgc2ltLmRpc21pc3NDb25jZXB0TW9kYWwoKTtcbiAgICAgIGVsc2Ugc2ltLmNsZWFyU2VsZWN0aW9uKCk7XG4gICAgICB1aS5zeW5jKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnICcgJiYgIXNuYXAucGVuZGluZ0NvbmNlcHQgJiYgIXVpLmlzR2xvc3NhcnlPcGVuKCkpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHNpbS50b2dnbGVQYXVzZSgpO1xuICAgICAgdWkuc3luYyhzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgfSBlbHNlIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnZycgJiYgIXNuYXAucGVuZGluZ0NvbmNlcHQpIHtcbiAgICAgIHVpLnRvZ2dsZUdsb3NzYXJ5KCk7XG4gICAgfSBlbHNlIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnbScpIHtcbiAgICAgIGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHVpLnVwZGF0ZU11dGVMYWJlbCgpO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBhdXRvbWF0ZWQgcGxheXRlc3RpbmcgJiBpbnNwZWN0aW9uXG4gIGNvbnN0IHVwZGF0ZVdpbmRvd0hhbmRsZSA9ICgpID0+IHtcbiAgICBjb25zdCBzbmFwID0gc2ltLmdldFNuYXBzaG90KCk7XG4gICAgY29uc3QgbGF5b3V0ID0gcmVuZGVyZXIuZ2V0TGF5b3V0KCk7XG4gICAgY29uc3Qgc2VsUG9zID0gc25hcC5zZWxlY3RlZFNvdXJjZVxuICAgICAgPyBsYXlvdXQucGluUG9zaXRpb25zW3NuYXAuc2VsZWN0ZWRTb3VyY2VdXG4gICAgICA6IGxheW91dC53ZXN0O1xuXG4gICAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHtcbiAgICAgICAgc2NyZWVuOiBzbmFwLnNjcmVlbiA9PT0gJ3ZpY3RvcnknID8gJ2dhbWVvdmVyJyA6IHNuYXAuc2NyZWVuLFxuICAgICAgICBzY29yZTogc25hcC5zY29yZSxcbiAgICAgICAgbGl2ZXM6IDMsXG4gICAgICAgIHllYXI6IHNuYXAueWVhcixcbiAgICAgICAgZ2xvYmFsUG9wdWxhdGlvbk06IHNuYXAuZ2xvYmFsUG9wdWxhdGlvbk0sXG4gICAgICAgIGdsb2JhbENhbG9yaWNJbmRleDogc25hcC5nbG9iYWxDYWxvcmljSW5kZXgsXG4gICAgICAgIG1pc3Npb25JbmRleDogc25hcC5hY3RpdmVNaXNzaW9uSW5kZXgsXG4gICAgICAgIGNvbXBsZXRlZE1pc3Npb25zOiBzbmFwLmNvbXBsZXRlZE1pc3Npb25zLmxlbmd0aCxcbiAgICAgICAgcm91dGVzQ291bnQ6IHNuYXAucm91dGVzLmxlbmd0aCxcbiAgICAgICAgdHV0b3JpYWxTdGVwOiBzbmFwLnR1dG9yaWFsLnN0ZXAsXG4gICAgICAgIHR1dG9yaWFsQWN0aXZlOiBzbmFwLnR1dG9yaWFsLmFjdGl2ZSxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgeDogTWF0aC5yb3VuZCgneCcgaW4gc2VsUG9zID8gc2VsUG9zLnggOiBzZWxQb3MuY3gpLFxuICAgICAgICAgIHk6IE1hdGgucm91bmQoJ3knIGluIHNlbFBvcyA/IHNlbFBvcy55IDogc2VsUG9zLmN5KSxcbiAgICAgICAgICBzZWxlY3RlZFJlZ2lvbjogc25hcC5zZWxlY3RlZFNvdXJjZSxcbiAgICAgICAgfSxcbiAgICAgIH07XG4gICAgfVxuICB9O1xuXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIHN0YXRlOiB7XG4gICAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgICBzY29yZTogMCxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgeWVhcjogMTQ5MixcbiAgICAgIGdsb2JhbFBvcHVsYXRpb25NOiA0MzgsXG4gICAgICBnbG9iYWxDYWxvcmljSW5kZXg6IDEwMSxcbiAgICAgIG1pc3Npb25JbmRleDogMCxcbiAgICAgIGNvbXBsZXRlZE1pc3Npb25zOiAwLFxuICAgICAgcm91dGVzQ291bnQ6IDAsXG4gICAgICB0dXRvcmlhbFN0ZXA6IDAsXG4gICAgICB0dXRvcmlhbEFjdGl2ZTogdHJ1ZSxcbiAgICAgIHBsYXllcjogeyB4OiAwLCB5OiAwLCBzZWxlY3RlZFJlZ2lvbjogbnVsbCB9LFxuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMDUpKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNpbS5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNuYXAgPSBzaW0uZ2V0U25hcHNob3QoKTtcbiAgICAgIHJlbmRlcmVyLnJlbmRlcihzbmFwLCBkdCk7XG4gICAgICB1aS5zeW5jKHNuYXApO1xuICAgICAgdXBkYXRlV2luZG93SGFuZGxlKCk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNpbS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgICB1aS5zeW5jKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICAgIHVwZGF0ZVdpbmRvd0hhbmRsZSgpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2ltLnNldFBhdXNlZChmYWxzZSk7XG4gICAgICB1aS5zeW5jKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICAgIHVwZGF0ZVdpbmRvd0hhbmRsZSgpO1xuICAgIH0sXG4gICAgc3RhcnQoKSB7XG4gICAgICBzaW0uc3RhcnQoKTtcbiAgICAgIHVpLnN5bmMoc2ltLmdldFNuYXBzaG90KCkpO1xuICAgICAgdXBkYXRlV2luZG93SGFuZGxlKCk7XG4gICAgfSxcbiAgICB0cmFuc2Zlcihmcm9tOiBSZWdpb25JZCwgdG86IFJlZ2lvbklkLCBpdGVtOiBJdGVtSWQpIHtcbiAgICAgIGNvbnN0IG9rID0gc2ltLmxhdW5jaFRyYW5zZmVyKGZyb20sIHRvLCBpdGVtKTtcbiAgICAgIHVpLnN5bmMoc2ltLmdldFNuYXBzaG90KCkpO1xuICAgICAgdXBkYXRlV2luZG93SGFuZGxlKCk7XG4gICAgICByZXR1cm4gb2s7XG4gICAgfSxcbiAgICBkaXNtaXNzTW9kYWwoKSB7XG4gICAgICBzaW0uZGlzbWlzc0NvbmNlcHRNb2RhbCgpO1xuICAgICAgdWkuc2V0R2xvc3NhcnlPcGVuKGZhbHNlKTtcbiAgICAgIHVpLnN5bmMoc2ltLmdldFNuYXBzaG90KCkpO1xuICAgICAgdXBkYXRlV2luZG93SGFuZGxlKCk7XG4gICAgfSxcbiAgICBza2lwVHV0b3JpYWwoKSB7XG4gICAgICBzaW0uc2tpcFR1dG9yaWFsKCk7XG4gICAgICB1aS5zeW5jKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICAgIHVwZGF0ZVdpbmRvd0hhbmRsZSgpO1xuICAgIH0sXG4gIH07XG5cbiAgLy8gTWFpbiByZXF1ZXN0QW5pbWF0aW9uRnJhbWUgbG9vcFxuICBsZXQgbGFzdFRzID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gIGNvbnN0IGxvb3AgPSAodHM6IG51bWJlcikgPT4ge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4xLCBNYXRoLm1heCgwLCAodHMgLSBsYXN0VHMpIC8gMTAwMCkpO1xuICAgIGxhc3RUcyA9IHRzO1xuXG4gICAgc2ltLnN0ZXAoZHQpO1xuICAgIGNvbnN0IHNuYXAgPSBzaW0uZ2V0U25hcHNob3QoKTtcbiAgICByZW5kZXJlci5yZW5kZXIoc25hcCwgZHQpO1xuICAgIHVpLnN5bmMoc25hcCk7XG4gICAgdXBkYXRlV2luZG93SGFuZGxlKCk7XG5cbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUobG9vcCk7XG4gIH07XG5cbiAgLy8gV2FpdCBmb3IgYnVuZGxlZCBTcGVjdHJhbCBmb250cyBiZWZvcmUgaW5pdGlhbCBkcmF3LCB3aXRoIHNhZmUgZmFsbGJhY2tcbiAgY29uc3Qgc3RhcnRMb29wID0gKCkgPT4ge1xuICAgIGNvbnN0IHNuYXAgPSBzaW0uZ2V0U25hcHNob3QoKTtcbiAgICByZW5kZXJlci5yZW5kZXIoc25hcCwgMCk7XG4gICAgdWkuc3luYyhzbmFwKTtcbiAgICB1cGRhdGVXaW5kb3dIYW5kbGUoKTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUobG9vcCk7XG4gIH07XG5cbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgZG9jdW1lbnQuZm9udHMucmVhZHkudGhlbihzdGFydExvb3AsIHN0YXJ0TG9vcCk7XG4gIH0gZWxzZSB7XG4gICAgc3RhcnRMb29wKCk7XG4gIH1cbn1cblxuaWYgKGRvY3VtZW50LnJlYWR5U3RhdGUgPT09ICdsb2FkaW5nJykge1xuICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdET01Db250ZW50TG9hZGVkJywgYm9vdHN0cmFwKTtcbn0gZWxzZSB7XG4gIGJvb3RzdHJhcCgpO1xufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtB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
