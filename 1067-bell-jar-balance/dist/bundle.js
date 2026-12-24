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

  // ../tmp/pf-build-phaser-shim-clkgRs/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-clkgRs/phaser-global-shim.cjs"(exports, module) {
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
  async function deleteState(key) {
    const storage = getPillowfort()?.storage;
    if (storage?.delete) {
      try {
        await callHostStorage(storage, () => storage.delete(key));
        return;
      } catch {
      }
    }
    try {
      globalThis.localStorage?.removeItem(key);
    } catch {
    }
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

  // src/data.ts
  var WEIGHT_DENOMINATIONS_MG = [
    2e3,
    1e3,
    500,
    200,
    100,
    50,
    20,
    10,
    5,
    2,
    1
  ];
  var EXPERIMENTS = [
    {
      id: "mercury",
      index: 0,
      title: "Experiment 1: Heating Mercury",
      metalName: "Liquid Mercury",
      alchemicalProduct: "Calx of Mercury",
      modernProduct: "Mercury(II) Oxide",
      sampleMassMg: 2e3,
      jarAndAirMassMg: 3e3,
      oxygenGainedMg: 160,
      metalColor: 13226715,
      metalHighlight: 16054524,
      oxideColor: 13187883,
      oxideHighlight: 15757659,
      flameColor: 16754237,
      metalShape: "droplets",
      shortIntro: "Silvery liquid mercury sits in a porcelain dish. Seal it inside the glass bell jar and weigh it to the exact milligram.",
      combustionNote: "Focused heat turns silvery mercury into red Mercury(II) Oxide powder as oxygen gas from the trapped air bonds with it.",
      takeaway: "Total sealed mass stayed 5,000 mg before and after heating, while the solid gained +160 mg from oxygen gas."
    },
    {
      id: "tin",
      index: 1,
      title: "Experiment 2: Calcining Tin",
      metalName: "Tin Granules",
      alchemicalProduct: "Flowers of Tin",
      modernProduct: "Tin(IV) Oxide",
      sampleMassMg: 1500,
      jarAndAirMassMg: 3e3,
      oxygenGainedMg: 405,
      metalColor: 11910852,
      metalHighlight: 15134194,
      oxideColor: 15460056,
      oxideHighlight: 16777215,
      flameColor: 16761165,
      metalShape: "granules",
      shortIntro: "Shiny tin granules react readily when heated in trapped air. Seal the jar and test whether mass stays conserved.",
      combustionNote: "Heated tin granules crumble into bright white Tin(IV) Oxide ash as they pull oxygen molecules out of the sealed air.",
      takeaway: "The sealed jar stayed 4,500 mg, and the tin ash gained +405 mg\u2014matching the exact mass of oxygen removed from the air."
    },
    {
      id: "phosphorus",
      index: 2,
      title: "Experiment 3: Burning Phosphorus",
      metalName: "White Phosphorus",
      alchemicalProduct: "Flowers of Phosphorus",
      modernProduct: "Phosphorus Pentoxide",
      sampleMassMg: 1e3,
      jarAndAirMassMg: 3e3,
      oxygenGainedMg: 1290,
      metalColor: 15721396,
      metalHighlight: 16775650,
      oxideColor: 16119287,
      oxideHighlight: 16777215,
      flameColor: 16770168,
      metalShape: "chunks",
      shortIntro: "Phosphorus burns fiercely and fills the jar with dense white clouds. Will the total mass still remain unchanged?",
      combustionNote: "A dazzling yellow-white flame turns phosphorus into snowy Phosphorus Pentoxide crystals, consuming a large share of the trapped oxygen.",
      takeaway: "Even with dramatic flames and smoke, the sealed bell jar stayed 4,000 mg\u2014and the white solid gained +1,290 mg of oxygen!"
    },
    {
      id: "iron",
      index: 3,
      title: "Experiment 4: Oxidizing Iron Filings",
      metalName: "Fine Iron Filings",
      alchemicalProduct: "Saffron of Mars",
      modernProduct: "Iron(III) Oxide",
      sampleMassMg: 1800,
      jarAndAirMassMg: 3e3,
      oxygenGainedMg: 772,
      metalColor: 6054763,
      metalHighlight: 10134445,
      oxideColor: 9386275,
      oxideHighlight: 12737342,
      flameColor: 16747059,
      metalShape: "filings",
      shortIntro: "Fine iron filings glow like sparks when heated in oxygen. Complete this final test to cement the Law of Conservation of Mass.",
      combustionNote: "Glowing orange sparks sweep through the iron filings, transforming them into rust-red Iron(III) Oxide.",
      takeaway: "The sealed jar remained 4,800 mg to the milligram, while the rusted iron gained +772 mg by bonding with oxygen."
    }
  ];
  var CONCEPT_GUIDES = {
    phlogiston: {
      id: "phlogiston",
      tag: "Laboratory Briefing \u2022 Step 1",
      title: 'The "Phlogiston" Mystery',
      body: 'For a hundred years, chemists believed fire happened because burning objects released an invisible, weightless fluid called "phlogiston." As our Precision Chemist, you will put that theory to the test using airtight glass bell jars and a milligram balance scale.',
      callout: "Key Idea: If we seal both the metal and the air inside a glass bell jar, nothing can escape or sneak in\u2014so our scale will reveal the truth!"
    },
    calibration: {
      id: "calibration",
      tag: "New Tool \u2022 Precision Balance",
      title: "Weighing to the Milligram",
      body: "Tap brass counterweights in the tray below to place them on the right pan (tap the right pan or click Undo to remove them). Watch the brass indicator needle at the top of the scale.",
      callout: "Golden Needle: When both pans match to the exact milligram (0 mg difference), the brass needle glows golden\u2014meaning your scale is precisely calibrated!"
    },
    sealed_combustion: {
      id: "sealed_combustion",
      tag: "New Action \u2022 Sealed Heating",
      title: "Heating Inside a Sealed Jar",
      body: "We can heat the metal inside the airtight jar without ever lifting the glass! Use the brass magnifying lens to focus a warm beam of light directly onto the sample dish.",
      callout: "Watch Closely: Notice the glowing oxygen gas particles inside the jar as the metal heats up and changes color."
    },
    conservation: {
      id: "conservation",
      tag: "Discovery \u2022 Conservation of Mass",
      title: "Matter Is Never Created or Destroyed!",
      body: "Look at the brass needle\u2014it is STILL glowing golden! Even though the shiny metal transformed into a new powder and the air inside changed, the total mass inside the sealed bell jar did not change by a single milligram.",
      callout: "Law of Conservation of Mass: In a closed system, the total mass of the reactants before a reaction always equals the total mass of the products afterward."
    },
    refuting_phlogiston: {
      id: "refuting_phlogiston",
      tag: "Breakthrough \u2022 Refuting Phlogiston",
      title: "Why Did the Solid Get Heavier?",
      body: 'Now we have lifted the glass bell jar to weigh ONLY the transformed solid (the oxide) against brass weights. If burning released a substance called "phlogiston," the solid should have gotten lighter\u2014yet it is HEAVIER than the original metal!',
      callout: "The Truth About Fire: Burning does not lose phlogiston. Instead, the heated metal combines with oxygen gas from the air, adding oxygen's real mass to the solid!"
    },
    nomenclature: {
      id: "nomenclature",
      tag: "Modern Chemistry \u2022 Naming Rules",
      title: "Systematic Chemical Nomenclature",
      body: 'Old alchemists used poetic, confusing nicknames like "Oil of Vitriol" or "Saffron of Mars" that hid what substances were actually made of. Modern chemistry replaces nicknames with clear systematic names built from the elements inside each compound.',
      callout: "Your Task: Match each old alchemical nickname to its clear modern chemical name to update the Laboratory Journal!"
    }
  };
  var NOMENCLATURE_PUZZLES = [
    {
      id: "puzzle_1",
      title: "Nomenclature Workshop I: Gases & Calxes",
      afterExperimentIndex: 1,
      pairs: [
        {
          id: "oxygen",
          alchemical: "Dephlogisticated Air",
          modern: "Oxygen",
          formula: "O\u2082",
          definition: "The reactive gas in air that combines with metals and fuels during combustion."
        },
        {
          id: "mercury_oxide",
          alchemical: "Calx of Mercury",
          modern: "Mercury(II) Oxide",
          formula: "HgO",
          definition: "Bright red powder formed when liquid mercury bonds with oxygen gas."
        },
        {
          id: "carbon_dioxide",
          alchemical: "Fixed Air",
          modern: "Carbon Dioxide",
          formula: "CO\u2082",
          definition: "Heavy gas released by breathing, fermentation, and burning charcoal."
        },
        {
          id: "hydrogen",
          alchemical: "Inflammable Air",
          modern: "Hydrogen",
          formula: "H\u2082",
          definition: "The lightest element; burns cleanly in oxygen to form pure water."
        }
      ]
    },
    {
      id: "puzzle_2",
      title: "Nomenclature Workshop II: Acids & Oxides",
      afterExperimentIndex: 3,
      pairs: [
        {
          id: "sulfuric_acid",
          alchemical: "Oil of Vitriol",
          modern: "Sulfuric Acid",
          formula: "H\u2082SO\u2084",
          definition: "Dense, powerful acid made from sulfur, oxygen, and hydrogen."
        },
        {
          id: "tin_oxide",
          alchemical: "Flowers of Tin",
          modern: "Tin(IV) Oxide",
          formula: "SnO\u2082",
          definition: "White mineral powder formed when heated tin combines with oxygen."
        },
        {
          id: "iron_oxide",
          alchemical: "Saffron of Mars",
          modern: "Iron(III) Oxide",
          formula: "Fe\u2082O\u2083",
          definition: "Rust-red compound formed when iron bonds with oxygen gas."
        },
        {
          id: "ammonia",
          alchemical: "Spirit of Hartshorn",
          modern: "Ammonia",
          formula: "NH\u2083",
          definition: "Pungent gas made of nitrogen and hydrogen, important in cleaning and fertilizers."
        }
      ]
    }
  ];
  var ALL_NOMENCLATURE_PAIRS = NOMENCLATURE_PUZZLES.flatMap((p) => p.pairs);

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
  var LabAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.72,
        muteStorageKey: "bell_jar_balance_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm_lab: "assets/audio/bgm_lab.mp3",
        brass_clink: "assets/audio/sfx_brass_clink.wav",
        brass_remove: "assets/audio/sfx_brass_remove.wav",
        glass_seal: "assets/audio/sfx_glass_seal.wav",
        ignite: "assets/audio/sfx_ignite.wav",
        golden_chime: "assets/audio/sfx_golden_chime.wav",
        page_turn: "assets/audio/sfx_page_turn.wav",
        match_ok: "assets/audio/sfx_match_ok.wav",
        match_err: "assets/audio/sfx_match_err.wav"
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm_lab", { loop: true, volume: 0.36, fadeMs: 600 });
      }
    }
    playSfx(key, jitter = 0.04) {
      this.manager.unlock();
      this.manager.playSfx(key, { jitter });
    }
    toggleMute() {
      this.manager.unlock();
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };
  var labAudio = new LabAudio();

  // src/storage.ts
  var SAVE_KEY = "bell_jar_balance_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    score: 0,
    currentExperimentIndex: 0,
    completedExperiments: [],
    unlockedNomenclatureIds: [],
    seenConceptIds: [],
    completedPuzzleIds: []
  };
  async function loadLabSave() {
    const raw = await loadState(SAVE_KEY, null);
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    return {
      schemaVersion: 1,
      score: Number.isFinite(raw.score) ? raw.score : 0,
      currentExperimentIndex: Number.isFinite(raw.currentExperimentIndex) && raw.currentExperimentIndex >= 0 ? Math.min(3, raw.currentExperimentIndex) : 0,
      completedExperiments: Array.isArray(raw.completedExperiments) ? raw.completedExperiments : [],
      unlockedNomenclatureIds: Array.isArray(raw.unlockedNomenclatureIds) ? raw.unlockedNomenclatureIds : [],
      seenConceptIds: Array.isArray(raw.seenConceptIds) ? raw.seenConceptIds : [],
      completedPuzzleIds: Array.isArray(raw.completedPuzzleIds) ? raw.completedPuzzleIds : []
    };
  }
  async function saveLabState(data) {
    await saveState(SAVE_KEY, data);
  }
  async function clearLabSave() {
    await deleteState(SAVE_KEY);
  }

  // src/scenes/LabScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var LabScene = class extends import_phaser.default.Scene {
    bgImage;
    gfx;
    glowGfx;
    leftPanLabel;
    rightPanLabel;
    dialStatusText;
    visualState = {
      experiment: EXPERIMENTS[0],
      step: "place_jar",
      jarPlaced: false,
      jarSealed: false,
      isCombusting: false,
      combustionProgress: 0,
      combusted: false,
      leftMassMg: 0,
      rightMassMg: 0,
      weightsOnRightPan: [],
      isBalanced: false
    };
    // Physics-damped balance beam state
    beamAngle = 0;
    // radians, negative = left pan down, positive = right pan down
    beamVelocity = 0;
    idleTime = 0;
    goldenGlowAlpha = 0;
    jarDropAnim = 1;
    // 0 -> 1 drop-in animation
    lensAlpha = 0;
    // Layout metrics
    centerX = 640;
    plinthY = 520;
    unitScale = 1;
    rightPanHitRect = new import_phaser.default.Geom.Rectangle(0, 0, 120, 120);
    // Ambient & reaction particles
    dustMotes = [];
    gasMotes = [];
    sparks = [];
    onRemoveWeightCallback;
    onResizeHandler;
    constructor() {
      super({ key: "LabScene" });
    }
    setOnRemoveWeight(cb) {
      this.onRemoveWeightCallback = cb;
    }
    setVisualState(next) {
      const justPlacedJar = !this.visualState.jarPlaced && next.jarPlaced;
      const expChanged = this.visualState.experiment.id !== next.experiment.id;
      this.visualState = {
        ...next,
        weightsOnRightPan: [...next.weightsOnRightPan]
      };
      if (justPlacedJar) {
        this.jarDropAnim = 0;
      }
      if (expChanged) {
        this.initGasMotes();
      }
    }
    preload() {
      if (!this.textures.exists("bg_lab")) {
        this.load.image("bg_lab", "assets/bg_lab.png");
      }
    }
    create() {
      this.beamAngle = 0;
      this.beamVelocity = 0;
      this.idleTime = 0;
      this.goldenGlowAlpha = 0;
      this.jarDropAnim = 1;
      this.lensAlpha = 0;
      this.sparks = [];
      this.bgImage = this.add.image(0, 0, "bg_lab").setOrigin(0.5, 0.5).setDepth(0);
      this.gfx = this.add.graphics().setDepth(2);
      this.glowGfx = this.add.graphics().setDepth(3);
      const labelStyle = {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        color: "#f6edd9",
        backgroundColor: "#2d190fcc",
        padding: { x: 7, y: 3 },
        align: "center"
      };
      this.leftPanLabel = this.add.text(0, 0, "", labelStyle).setOrigin(0.5, 0).setDepth(5);
      this.rightPanLabel = this.add.text(0, 0, "", labelStyle).setOrigin(0.5, 0).setDepth(5);
      this.dialStatusText = this.add.text(0, 0, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#f2cf66",
        backgroundColor: "#24130ad8",
        padding: { x: 7, y: 3 }
      }).setOrigin(0.5, 1).setDepth(5);
      this.initDustMotes();
      this.initGasMotes();
      this.layoutScene(this.scale.width, this.scale.height);
      this.onResizeHandler = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.onResizeHandler);
      this.input.on("pointerdown", (pointer) => {
        if (this.visualState.weightsOnRightPan.length > 0 && this.rightPanHitRect.contains(pointer.x, pointer.y)) {
          this.onRemoveWeightCallback?.();
        }
      });
      this.events.once("shutdown", () => {
        if (this.onResizeHandler) {
          this.scale.off("resize", this.onResizeHandler);
          this.onResizeHandler = void 0;
        }
      });
    }
    initDustMotes() {
      this.dustMotes = [];
      for (let i = 0; i < 24; i++) {
        this.dustMotes.push({
          x: Math.random(),
          y: Math.random(),
          vx: 4e-3 + Math.random() * 7e-3,
          vy: -3e-3 + Math.random() * 6e-3,
          r: 1.4 + Math.random() * 2.2,
          alpha: 0.18 + Math.random() * 0.35,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    initGasMotes() {
      this.gasMotes = [];
      for (let i = 0; i < 18; i++) {
        this.gasMotes.push({
          angle: i / 18 * Math.PI * 2 + Math.random() * 0.5,
          radiusX: 10 + Math.random() * 34,
          heightFrac: 0.16 + Math.random() * 0.72,
          speed: 0.6 + Math.random() * 0.9,
          bonded: false,
          // ~65% of oxygen motes bond during combustion
          bondThreshold: i < 12 ? 0.15 + i / 12 * 0.78 : 2
        });
      }
    }
    layoutScene(w, h) {
      if (!this.bgImage) return;
      const texW = 2048;
      const texH = 1024;
      const coverScale = Math.max(w / texW, h / texH);
      this.bgImage.setPosition(w * 0.5, h * 0.5);
      this.bgImage.setScale(coverScale);
      const isCompactH = h < 480;
      const isPortrait = w < h;
      const topReserve = isCompactH ? 76 : isPortrait ? 196 : 114;
      const bottomReserve = isCompactH ? 96 : isPortrait ? 255 : 136;
      const usableH = Math.max(180, h - topReserve - bottomReserve);
      const usableW = Math.max(260, w - 24);
      const sW = usableW / 520;
      const sH = usableH / 345;
      this.unitScale = import_phaser.default.Math.Clamp(Math.min(sW, sH), 0.48, 1.28);
      this.centerX = w * 0.5;
      this.plinthY = topReserve + usableH * 0.94;
    }
    stepSimulation(dtSec) {
      const dt = Math.min(dtSec, 0.05);
      this.idleTime += dt;
      if (this.jarDropAnim < 1) {
        this.jarDropAnim = Math.min(1, this.jarDropAnim + dt * 3.4);
      }
      const targetLens = this.visualState.isCombusting ? 1 : 0;
      this.lensAlpha = import_phaser.default.Math.Linear(this.lensAlpha, targetLens, Math.min(1, dt * 6));
      const diff = this.visualState.rightMassMg - this.visualState.leftMassMg;
      let targetAngle = 0;
      if (this.visualState.leftMassMg === 0 && this.visualState.rightMassMg === 0) {
        targetAngle = Math.sin(this.idleTime * 1.15) * 0.045;
      } else {
        const sign = Math.sign(diff);
        const absDiff = Math.abs(diff);
        const mag = absDiff === 0 ? 0 : Math.min(0.27, 0.018 + 0.252 * (1 - Math.exp(-absDiff / 650)));
        targetAngle = sign * mag;
      }
      const stiffness = 24;
      const damping = 6.2;
      const accel = (targetAngle - this.beamAngle) * stiffness - this.beamVelocity * damping;
      this.beamVelocity += accel * dt;
      this.beamAngle += this.beamVelocity * dt;
      const shouldGlow = this.visualState.isBalanced && this.visualState.leftMassMg > 0 && Math.abs(this.beamAngle) < 0.035;
      const targetGlow = shouldGlow ? 1 : 0;
      this.goldenGlowAlpha = import_phaser.default.Math.Linear(this.goldenGlowAlpha, targetGlow, Math.min(1, dt * 5));
      if (this.goldenGlowAlpha > 0.65 && Math.random() < dt * 11) {
        const s = this.unitScale;
        const tipX = this.centerX;
        const tipY = this.plinthY - 268 * s;
        this.sparks.push({
          x: tipX + (Math.random() - 0.5) * 26 * s,
          y: tipY + (Math.random() - 0.5) * 18 * s,
          vx: (Math.random() - 0.5) * 20 * s,
          vy: -(14 + Math.random() * 24) * s,
          life: 0,
          maxLife: 0.65 + Math.random() * 0.45,
          color: 16770180,
          size: (2 + Math.random() * 2.2) * s
        });
      }
      for (const m of this.dustMotes) {
        m.x += m.vx * dt;
        m.y += (m.vy + Math.sin(this.idleTime + m.phase) * 2e-3) * dt;
        if (m.x > 1.05) m.x = -0.05;
        if (m.y < -0.05) m.y = 1.05;
        if (m.y > 1.05) m.y = -0.05;
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const p = this.sparks[i];
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.life >= p.maxLife) {
          this.sparks.splice(i, 1);
        }
      }
      this.renderScene();
    }
    update(_time, delta) {
      this.stepSimulation(delta / 1e3);
    }
    renderScene() {
      const g = this.gfx;
      const gg = this.glowGfx;
      if (!g || !gg) return;
      g.clear();
      gg.clear();
      const w = this.scale.width;
      const h = this.scale.height;
      const s = this.unitScale;
      const cx = this.centerX;
      const py = this.plinthY;
      for (const m of this.dustMotes) {
        const pulse = 0.6 + 0.4 * Math.sin(this.idleTime * 1.8 + m.phase);
        g.fillStyle(16773058, m.alpha * pulse);
        g.fillCircle(m.x * w, m.y * h, m.r);
      }
      g.fillStyle(1444356, 0.48);
      g.fillEllipse(cx, py + 6 * s, 260 * s, 26 * s);
      this.drawPlinth(g, cx, py, s);
      const pivotY = py - 226 * s;
      this.drawColumnAndDial(g, gg, cx, py, pivotY, s);
      const halfBeam = 166 * s;
      const cosA = Math.cos(this.beamAngle);
      const sinA = Math.sin(this.beamAngle);
      const leftTipX = cx - halfBeam * cosA;
      const leftTipY = pivotY - halfBeam * sinA;
      const rightTipX = cx + halfBeam * cosA;
      const rightTipY = pivotY + halfBeam * sinA;
      this.drawBalanceBeamAndNeedle(g, gg, cx, pivotY, halfBeam, s);
      const chainLen = 118 * s;
      const leftPanY = leftTipY + chainLen;
      const rightPanY = rightTipY + chainLen;
      this.drawBrassPan(g, leftTipX, leftTipY, leftPanY, s);
      this.drawLeftPanContents(g, gg, leftTipX, leftPanY, s);
      this.drawBrassPan(g, rightTipX, rightTipY, rightPanY, s);
      this.drawRightPanWeights(g, rightTipX, rightPanY, s);
      this.rightPanHitRect.setTo(
        rightTipX - 75 * s,
        rightPanY - 95 * s,
        150 * s,
        115 * s
      );
      if (this.lensAlpha > 0.02) {
        this.drawMagnifyingLens(g, gg, leftTipX, leftPanY, s);
      }
      for (const p of this.sparks) {
        const a = 1 - p.life / p.maxLife;
        gg.fillStyle(p.color, a);
        gg.fillCircle(p.x, p.y, p.size * a);
      }
      this.updateLabels(cx, pivotY, leftTipX, leftPanY, rightTipX, rightPanY, s);
    }
    drawPlinth(g, cx, py, s) {
      g.fillStyle(10186014, 1);
      g.fillRoundedRect(cx - 108 * s, py - 4 * s, 22 * s, 10 * s, 4 * s);
      g.fillRoundedRect(cx + 86 * s, py - 4 * s, 22 * s, 10 * s, 4 * s);
      g.fillStyle(4859670, 1);
      g.fillRoundedRect(cx - 118 * s, py - 24 * s, 236 * s, 22 * s, 5 * s);
      g.lineStyle(2 * s, 2494985, 1);
      g.strokeRoundedRect(cx - 118 * s, py - 24 * s, 236 * s, 22 * s, 5 * s);
      g.fillStyle(14198854, 1);
      g.fillRect(cx - 108 * s, py - 15 * s, 216 * s, 3 * s);
      g.fillStyle(6042141, 1);
      g.fillRoundedRect(cx - 92 * s, py - 38 * s, 184 * s, 16 * s, 4 * s);
      g.lineStyle(1.8 * s, 2494985, 1);
      g.strokeRoundedRect(cx - 92 * s, py - 38 * s, 184 * s, 16 * s, 4 * s);
      g.fillStyle(13211190, 1);
      g.fillRoundedRect(cx - 32 * s, py - 50 * s, 64 * s, 14 * s, 5 * s);
      g.fillStyle(15914364, 0.75);
      g.fillRect(cx - 24 * s, py - 47 * s, 12 * s, 8 * s);
      g.lineStyle(1.6 * s, 7030544, 1);
      g.strokeRoundedRect(cx - 32 * s, py - 50 * s, 64 * s, 14 * s, 5 * s);
    }
    drawColumnAndDial(g, gg, cx, py, pivotY, s) {
      g.fillStyle(12092455, 1);
      g.beginPath();
      g.moveTo(cx - 16 * s, py - 50 * s);
      g.lineTo(cx + 16 * s, py - 50 * s);
      g.lineTo(cx + 9 * s, pivotY + 10 * s);
      g.lineTo(cx - 9 * s, pivotY + 10 * s);
      g.closePath();
      g.fillPath();
      g.fillStyle(16112776, 0.72);
      g.beginPath();
      g.moveTo(cx - 9 * s, py - 52 * s);
      g.lineTo(cx - 2 * s, py - 52 * s);
      g.lineTo(cx - 1 * s, pivotY + 12 * s);
      g.lineTo(cx - 5 * s, pivotY + 12 * s);
      g.closePath();
      g.fillPath();
      g.lineStyle(1.6 * s, 6044684, 1);
      g.beginPath();
      g.moveTo(cx - 16 * s, py - 50 * s);
      g.lineTo(cx - 9 * s, pivotY + 10 * s);
      g.moveTo(cx + 16 * s, py - 50 * s);
      g.lineTo(cx + 9 * s, pivotY + 10 * s);
      g.strokePath();
      g.fillStyle(14461252, 1);
      g.fillRoundedRect(cx - 16 * s, py - 122 * s, 32 * s, 10 * s, 4 * s);
      g.lineStyle(1.4 * s, 6044684, 1);
      g.strokeRoundedRect(cx - 16 * s, py - 122 * s, 32 * s, 10 * s, 4 * s);
      const dialRadius = 56 * s;
      const dialStart = -Math.PI * 0.74;
      const dialEnd = -Math.PI * 0.26;
      g.lineStyle(16 * s, 15984846, 1);
      g.beginPath();
      g.arc(cx, pivotY, dialRadius, dialStart, dialEnd, false);
      g.strokePath();
      g.lineStyle(2.5 * s, 8214037, 1);
      g.beginPath();
      g.arc(cx, pivotY, dialRadius + 8 * s, dialStart - 0.03, dialEnd + 0.03, false);
      g.strokePath();
      g.beginPath();
      g.arc(cx, pivotY, dialRadius - 8 * s, dialStart - 0.03, dialEnd + 0.03, false);
      g.strokePath();
      for (let i = -6; i <= 6; i++) {
        const ang = -Math.PI * 0.5 + i * 0.11;
        const innerR = i === 0 ? dialRadius - 8 * s : dialRadius - 4 * s;
        const outerR = dialRadius + 7 * s;
        g.lineStyle(i === 0 ? 2.5 * s : 1.3 * s, i === 0 ? 12090900 : 3875862, 1);
        g.beginPath();
        g.moveTo(cx + Math.cos(ang) * innerR, pivotY + Math.sin(ang) * innerR);
        g.lineTo(cx + Math.cos(ang) * outerR, pivotY + Math.sin(ang) * outerR);
        g.strokePath();
      }
      if (this.goldenGlowAlpha > 0.03) {
        const pulse = 0.85 + 0.15 * Math.sin(this.idleTime * 6.5);
        const gx = cx;
        const gy = pivotY - dialRadius;
        gg.fillStyle(16768618, 0.22 * this.goldenGlowAlpha * pulse);
        gg.fillCircle(gx, gy, 32 * s);
        gg.fillStyle(16773286, 0.35 * this.goldenGlowAlpha * pulse);
        gg.fillCircle(gx, gy, 18 * s);
      }
      g.fillStyle(13145396, 1);
      g.fillTriangle(
        cx - 14 * s,
        pivotY + 12 * s,
        cx + 14 * s,
        pivotY + 12 * s,
        cx,
        pivotY - 4 * s
      );
      g.lineStyle(1.6 * s, 6044684, 1);
      g.strokeTriangle(
        cx - 14 * s,
        pivotY + 12 * s,
        cx + 14 * s,
        pivotY + 12 * s,
        cx,
        pivotY - 4 * s
      );
    }
    drawBalanceBeamAndNeedle(g, gg, cx, pivotY, halfBeam, s) {
      const cosA = Math.cos(this.beamAngle);
      const sinA = Math.sin(this.beamAngle);
      const rot = (lx2, ly2) => [
        cx + lx2 * cosA - ly2 * sinA,
        pivotY + lx2 * sinA + ly2 * cosA
      ];
      const pts = [
        rot(-halfBeam, -4 * s),
        rot(-16 * s, -10 * s),
        rot(16 * s, -10 * s),
        rot(halfBeam, -4 * s),
        rot(halfBeam, 4 * s),
        rot(16 * s, 9 * s),
        rot(-16 * s, 9 * s),
        rot(-halfBeam, 4 * s)
      ];
      g.fillStyle(14000702, 1);
      g.beginPath();
      g.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
      g.closePath();
      g.fillPath();
      const hl1 = rot(-halfBeam + 6 * s, -3 * s);
      const hl2 = rot(halfBeam - 6 * s, -3 * s);
      g.lineStyle(2.4 * s, 16311190, 0.85);
      g.beginPath();
      g.moveTo(hl1[0], hl1[1]);
      g.lineTo(hl2[0], hl2[1]);
      g.strokePath();
      g.lineStyle(1.8 * s, 6044684, 1);
      g.beginPath();
      g.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
      g.closePath();
      g.strokePath();
      const [lx, ly] = rot(-halfBeam, 0);
      const [rx, ry] = rot(halfBeam, 0);
      g.fillStyle(15912806, 1);
      g.fillCircle(lx, ly, 5.5 * s);
      g.fillCircle(rx, ry, 5.5 * s);
      g.lineStyle(1.5 * s, 6044684, 1);
      g.strokeCircle(lx, ly, 5.5 * s);
      g.strokeCircle(rx, ry, 5.5 * s);
      const needleLen = 62 * s;
      const nBaseL = rot(-4 * s, -6 * s);
      const nBaseR = rot(4 * s, -6 * s);
      const nTip = rot(0, -needleLen);
      if (this.goldenGlowAlpha > 0.03) {
        const pulse = 0.85 + 0.15 * Math.sin(this.idleTime * 7);
        gg.lineStyle(11 * s, 16766814, 0.35 * this.goldenGlowAlpha * pulse);
        gg.beginPath();
        gg.moveTo(cx, pivotY - 6 * s);
        gg.lineTo(nTip[0], nTip[1]);
        gg.strokePath();
        gg.fillStyle(16774590, 0.85 * this.goldenGlowAlpha * pulse);
        gg.fillCircle(nTip[0], nTip[1], 7 * s);
      }
      const needleColor = this.goldenGlowAlpha > 0.4 ? 16770168 : 14395202;
      g.fillStyle(needleColor, 1);
      g.fillTriangle(nBaseL[0], nBaseL[1], nBaseR[0], nBaseR[1], nTip[0], nTip[1]);
      g.lineStyle(1.3 * s, 6044684, 1);
      g.strokeTriangle(nBaseL[0], nBaseL[1], nBaseR[0], nBaseR[1], nTip[0], nTip[1]);
      g.fillStyle(15912806, 1);
      g.fillCircle(cx, pivotY, 8.5 * s);
      g.lineStyle(2 * s, 6044684, 1);
      g.strokeCircle(cx, pivotY, 8.5 * s);
      g.fillStyle(6044684, 1);
      g.fillCircle(cx, pivotY, 2.5 * s);
    }
    drawBrassPan(g, hookX, hookY, panY, s) {
      const panHalfW = 58 * s;
      g.lineStyle(1.8 * s, 10251807, 0.92);
      g.beginPath();
      g.moveTo(hookX, hookY + 5 * s);
      g.lineTo(hookX - panHalfW + 6 * s, panY);
      g.moveTo(hookX, hookY + 5 * s);
      g.lineTo(hookX + panHalfW - 6 * s, panY);
      g.moveTo(hookX, hookY + 5 * s);
      g.lineTo(hookX, panY + 2 * s);
      g.strokePath();
      g.fillStyle(13211190, 1);
      g.beginPath();
      g.moveTo(hookX - panHalfW, panY);
      g.lineTo(hookX + panHalfW, panY);
      g.lineTo(hookX + panHalfW * 0.72, panY + 13 * s);
      g.lineTo(hookX - panHalfW * 0.72, panY + 13 * s);
      g.closePath();
      g.fillPath();
      g.fillStyle(16046204, 1);
      g.fillRoundedRect(hookX - panHalfW - 3 * s, panY - 3 * s, (panHalfW + 3 * s) * 2, 6 * s, 3 * s);
      g.lineStyle(1.6 * s, 6044684, 1);
      g.strokeRoundedRect(
        hookX - panHalfW - 3 * s,
        panY - 3 * s,
        (panHalfW + 3 * s) * 2,
        6 * s,
        3 * s
      );
    }
    drawLeftPanContents(g, gg, panX, panY, s) {
      const st = this.visualState;
      if (!st.jarPlaced) return;
      const dropOffset = (1 - import_phaser.default.Math.Easing.Back.Out(this.jarDropAnim)) * 42 * s;
      const baseY = panY - 3 * s - dropOffset;
      g.fillStyle(15722712, 1);
      g.beginPath();
      g.moveTo(panX - 28 * s, baseY - 12 * s);
      g.lineTo(panX + 28 * s, baseY - 12 * s);
      g.lineTo(panX + 20 * s, baseY);
      g.lineTo(panX - 20 * s, baseY);
      g.closePath();
      g.fillPath();
      g.lineStyle(1.4 * s, 9404006, 1);
      g.strokePath();
      const prog = st.combusted ? 1 : st.combustionProgress;
      const cMetal = import_phaser.default.Display.Color.IntegerToColor(st.experiment.metalColor);
      const cOxide = import_phaser.default.Display.Color.IntegerToColor(st.experiment.oxideColor);
      const blended = import_phaser.default.Display.Color.Interpolate.ColorWithColor(
        cMetal,
        cOxide,
        100,
        Math.round(prog * 100)
      );
      const sampleColor = import_phaser.default.Display.Color.GetColor(blended.r, blended.g, blended.b);
      const hMetal = import_phaser.default.Display.Color.IntegerToColor(st.experiment.metalHighlight);
      const hOxide = import_phaser.default.Display.Color.IntegerToColor(st.experiment.oxideHighlight);
      const blendedH = import_phaser.default.Display.Color.Interpolate.ColorWithColor(
        hMetal,
        hOxide,
        100,
        Math.round(prog * 100)
      );
      const hiColor = import_phaser.default.Display.Color.GetColor(blendedH.r, blendedH.g, blendedH.b);
      const moundGrow = 1 + prog * 0.35;
      g.fillStyle(sampleColor, 1);
      if (st.experiment.metalShape === "droplets" && prog < 0.7) {
        g.fillEllipse(panX, baseY - 11 * s, 32 * s, 9 * s * moundGrow);
        g.fillStyle(hiColor, 0.85);
        g.fillEllipse(panX - 6 * s, baseY - 13 * s, 10 * s, 3.5 * s);
      } else {
        g.fillEllipse(panX, baseY - 11 * s, 34 * s, 13 * s * moundGrow);
        g.fillCircle(panX - 10 * s, baseY - 13 * s, 6 * s * moundGrow);
        g.fillCircle(panX + 9 * s, baseY - 13 * s, 5.5 * s * moundGrow);
        g.fillStyle(hiColor, 0.7);
        g.fillCircle(panX - 4 * s, baseY - 16 * s, 4 * s);
      }
      if (st.isCombusting) {
        const flicker = 0.75 + 0.25 * Math.sin(this.idleTime * 28);
        gg.fillStyle(st.experiment.flameColor, 0.55 * flicker);
        gg.fillCircle(panX, baseY - 16 * s, 22 * s * flicker);
        gg.fillStyle(16774338, 0.7 * flicker);
        gg.fillCircle(panX, baseY - 15 * s, 10 * s * flicker);
        if (Math.random() < 0.4) {
          this.sparks.push({
            x: panX + (Math.random() - 0.5) * 20 * s,
            y: baseY - 16 * s,
            vx: (Math.random() - 0.5) * 18 * s,
            vy: -(22 + Math.random() * 26) * s,
            life: 0,
            maxLife: 0.45,
            color: st.experiment.flameColor,
            size: 2.5 * s
          });
        }
      }
      if (st.jarSealed) {
        const jarW = 41 * s;
        const jarH = 86 * s;
        for (const gm of this.gasMotes) {
          const isConsumed = prog >= gm.bondThreshold;
          if (isConsumed) continue;
          let mx = panX + Math.sin(this.idleTime * gm.speed + gm.angle) * gm.radiusX * s;
          let my = baseY - 16 * s - gm.heightFrac * (jarH - 28 * s) + Math.cos(this.idleTime * gm.speed * 0.8 + gm.angle) * 5 * s;
          if (st.isCombusting && gm.bondThreshold <= 1) {
            const pull = import_phaser.default.Math.Clamp((prog - (gm.bondThreshold - 0.22)) / 0.22, 0, 1);
            mx = import_phaser.default.Math.Linear(mx, panX, pull);
            my = import_phaser.default.Math.Linear(my, baseY - 14 * s, pull);
          }
          gg.fillStyle(9167615, 0.65);
          gg.fillCircle(mx, my, 2.6 * s);
        }
        if (st.isCombusting || st.combusted && st.experiment.id === "phosphorus") {
          const hazeAlpha = st.isCombusting ? 0.22 * prog : 0.14;
          g.fillStyle(16118502, hazeAlpha);
          g.fillEllipse(panX, baseY - jarH * 0.52, jarW * 1.45, jarH * 0.62);
        }
        g.fillStyle(13167602, 0.2);
        g.beginPath();
        g.moveTo(panX - jarW, baseY - 3 * s);
        g.lineTo(panX - jarW, baseY - jarH * 0.55);
        g.arc(panX, baseY - jarH * 0.55, jarW, Math.PI, 0, false);
        g.lineTo(panX + jarW, baseY - 3 * s);
        g.closePath();
        g.fillPath();
        g.lineStyle(2.4 * s, 14677754, 0.82);
        g.beginPath();
        g.moveTo(panX - jarW, baseY - 3 * s);
        g.lineTo(panX - jarW, baseY - jarH * 0.55);
        g.arc(panX, baseY - jarH * 0.55, jarW, Math.PI, 0, false);
        g.lineTo(panX + jarW, baseY - 3 * s);
        g.strokePath();
        g.lineStyle(3.2 * s, 16777215, 0.55);
        g.beginPath();
        g.arc(panX, baseY - jarH * 0.55, jarW - 7 * s, Math.PI * 1.12, Math.PI * 1.38, false);
        g.strokePath();
        g.lineStyle(2 * s, 16777215, 0.35);
        g.beginPath();
        g.moveTo(panX - jarW + 7 * s, baseY - jarH * 0.48);
        g.lineTo(panX - jarW + 7 * s, baseY - 12 * s);
        g.strokePath();
        g.fillStyle(10302504, 0.92);
        g.fillRoundedRect(panX - jarW - 3 * s, baseY - 6 * s, (jarW + 3 * s) * 2, 7 * s, 3 * s);
        const topY = baseY - jarH * 0.55 - jarW;
        g.fillStyle(13211190, 1);
        g.fillRoundedRect(panX - 8 * s, topY - 10 * s, 16 * s, 12 * s, 3 * s);
        g.fillCircle(panX, topY - 13 * s, 6 * s);
        g.lineStyle(1.4 * s, 6044684, 1);
        g.strokeRoundedRect(panX - 8 * s, topY - 10 * s, 16 * s, 12 * s, 3 * s);
      }
    }
    drawRightPanWeights(g, panX, panY, s) {
      const weights = this.visualState.weightsOnRightPan;
      if (weights.length === 0) return;
      const sorted = [...weights].sort((a, b) => b - a);
      const baseY = panY - 3 * s;
      const cols = [-26 * s, 0, 26 * s];
      const colHeights = [0, 0, 0];
      sorted.forEach((mg, idx) => {
        const col = idx % 3;
        const wx = panX + cols[col];
        const wW = mg >= 1e3 ? 22 * s : mg >= 100 ? 18 * s : 14 * s;
        const wH = mg >= 1e3 ? 20 * s : mg >= 100 ? 15 * s : 11 * s;
        const wy = baseY - colHeights[col] - wH;
        colHeights[col] += wH + 2 * s;
        g.fillStyle(13934908, 1);
        g.fillRoundedRect(wx - wW * 0.5, wy, wW, wH, 2.5 * s);
        g.fillStyle(16310934, 0.72);
        g.fillRect(wx - wW * 0.34, wy + 2 * s, wW * 0.24, wH - 4 * s);
        g.fillStyle(15252827, 1);
        g.fillCircle(wx, wy - 2.5 * s, 3 * s);
        g.lineStyle(1.2 * s, 6044684, 1);
        g.strokeRoundedRect(wx - wW * 0.5, wy, wW, wH, 2.5 * s);
      });
    }
    drawMagnifyingLens(g, gg, panX, panY, s) {
      const a = this.lensAlpha;
      const lensX = panX - 74 * s;
      const lensY = panY - 96 * s;
      gg.fillStyle(16769400, 0.26 * a);
      gg.fillTriangle(
        lensX + 10 * s,
        lensY - 12 * s,
        lensX - 10 * s,
        lensY + 12 * s,
        panX,
        panY - 16 * s
      );
      gg.fillStyle(16774856, 0.42 * a);
      gg.fillTriangle(
        lensX + 4 * s,
        lensY - 5 * s,
        lensX - 4 * s,
        lensY + 5 * s,
        panX,
        panY - 16 * s
      );
      g.lineStyle(7 * s, 5188118, a);
      g.beginPath();
      g.moveTo(lensX - 18 * s, lensY - 14 * s);
      g.lineTo(lensX - 44 * s, lensY - 34 * s);
      g.strokePath();
      g.fillStyle(14284287, 0.45 * a);
      g.fillCircle(lensX, lensY, 20 * s);
      g.lineStyle(4 * s, 14198338, a);
      g.strokeCircle(lensX, lensY, 20 * s);
    }
    updateLabels(cx, pivotY, leftX, leftPanY, rightX, rightPanY, s) {
      if (!this.leftPanLabel || !this.rightPanLabel || !this.dialStatusText) return;
      const st = this.visualState;
      const showLabels = st.jarPlaced;
      this.leftPanLabel.setVisible(showLabels);
      this.rightPanLabel.setVisible(showLabels);
      this.dialStatusText.setVisible(showLabels);
      if (!showLabels) return;
      const leftTitle = st.jarSealed ? st.combusted ? `${st.experiment.modernProduct} + Sealed Jar` : `${st.experiment.metalName} + Sealed Jar` : `${st.experiment.modernProduct} (Unsealed)`;
      const w = this.scale.width;
      this.leftPanLabel.setText(leftTitle);
      const leftHalf = this.leftPanLabel.width * 0.5 + 8;
      this.leftPanLabel.setPosition(
        import_phaser.default.Math.Clamp(leftX, leftHalf, w - leftHalf),
        leftPanY + 18 * s
      );
      this.rightPanLabel.setText(`Weights: ${st.rightMassMg.toLocaleString()} mg`);
      const rightHalf = this.rightPanLabel.width * 0.5 + 8;
      this.rightPanLabel.setPosition(
        import_phaser.default.Math.Clamp(rightX, rightHalf, w - rightHalf),
        rightPanY + 18 * s
      );
      if (st.isBalanced && st.leftMassMg > 0) {
        this.dialStatusText.setText("CALIBRATED \u2022 0 mg");
        this.dialStatusText.setColor("#ffe57f");
      } else {
        const diff = st.rightMassMg - st.leftMassMg;
        const sign = diff > 0 ? "+" : "";
        this.dialStatusText.setText(`OFFSET: ${sign}${diff.toLocaleString()} mg`);
        this.dialStatusText.setColor("#f6edd9");
      }
      this.dialStatusText.setPosition(cx, pivotY - 72 * s);
    }
  };

  // src/ui/LabUI.ts
  var LabUI = class {
    cb;
    uiLayer = document.getElementById("ui-layer");
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start");
    btnContinue = document.getElementById("btn-continue");
    hudExpTitle = document.getElementById("hud-exp-title");
    hudExpSub = document.getElementById("hud-exp-sub");
    hudScore = document.getElementById("hud-score");
    btnJournal = document.getElementById("btn-journal");
    journalBadge = document.getElementById("journal-badge");
    btnMute = document.getElementById("btn-mute");
    stepRibbon = document.getElementById("step-ribbon");
    dockBottom = document.getElementById("dock-bottom");
    // Concept modal
    conceptModal = document.getElementById("concept-modal");
    conceptTag = document.getElementById("concept-tag");
    conceptTitle = document.getElementById("concept-title");
    conceptBody = document.getElementById("concept-body");
    conceptCallout = document.getElementById("concept-callout");
    btnConceptOk = document.getElementById("btn-concept-ok");
    // Nomenclature modal
    nomenModal = document.getElementById("nomen-modal");
    nomenTitle = document.getElementById("nomen-title");
    nomenLeftList = document.getElementById("nomen-left-list");
    nomenRightList = document.getElementById("nomen-right-list");
    nomenFeedback = document.getElementById("nomen-feedback");
    btnNomenDone = document.getElementById("btn-nomen-done");
    // Journal modal
    journalModal = document.getElementById("journal-modal");
    tabExperiments = document.getElementById("tab-experiments");
    tabNomenclature = document.getElementById("tab-nomenclature");
    journalContent = document.getElementById("journal-content");
    btnJournalClose = document.getElementById("btn-journal-close");
    // Completion modal
    completeModal = document.getElementById("complete-modal");
    completeSummary = document.getElementById("complete-summary");
    btnCompleteJournal = document.getElementById("btn-complete-journal");
    btnReplay = document.getElementById("btn-replay");
    // Active puzzle state
    activePuzzle = null;
    selectedAlchemicalId = null;
    matchedIds = /* @__PURE__ */ new Set();
    // Journal cache
    journalTab = "experiments";
    cachedExperiments = [];
    cachedUnlockedIds = [];
    constructor(cb) {
      this.cb = cb;
      this.btnStart.addEventListener("click", () => this.cb.onStartNew());
      this.btnContinue.addEventListener("click", () => this.cb.onContinue());
      this.btnConceptOk.addEventListener("click", () => {
        this.conceptModal.classList.add("hidden");
        this.cb.onDismissConcept();
      });
      this.btnJournal.addEventListener("click", () => {
        this.journalBadge.classList.remove("visible");
        this.cb.onOpenJournal();
        this.openJournalModal();
      });
      this.btnJournalClose.addEventListener("click", () => {
        this.journalModal.classList.add("hidden");
      });
      this.tabExperiments.addEventListener("click", () => {
        this.journalTab = "experiments";
        this.renderJournalContent();
      });
      this.tabNomenclature.addEventListener("click", () => {
        this.journalTab = "nomenclature";
        this.renderJournalContent();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.cb.onToggleMute();
        this.setMutedLabel(muted);
      });
      this.btnNomenDone.addEventListener("click", () => {
        if (!this.activePuzzle) return;
        const id = this.activePuzzle.id;
        this.nomenModal.classList.add("hidden");
        this.activePuzzle = null;
        this.cb.onNomenclatureFinished(id);
      });
      this.btnCompleteJournal.addEventListener("click", () => {
        this.openJournalModal();
      });
      this.btnReplay.addEventListener("click", () => {
        this.completeModal.classList.add("hidden");
        this.cb.onReplay();
      });
    }
    setContinueVisible(visible) {
      this.btnContinue.classList.toggle("hidden", !visible);
    }
    setMutedLabel(muted) {
      this.btnMute.textContent = muted ? "Sound: Off" : "Sound: On";
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.uiLayer.classList.add("hidden");
      this.completeModal.classList.add("hidden");
      this.nomenModal.classList.add("hidden");
      this.conceptModal.classList.add("hidden");
    }
    showGameplay() {
      this.titleOverlay.classList.add("hidden");
      this.uiLayer.classList.remove("hidden");
    }
    showConcept(guide) {
      this.conceptTag.textContent = guide.tag;
      this.conceptTitle.textContent = guide.title;
      this.conceptBody.textContent = guide.body;
      this.conceptCallout.textContent = guide.callout;
      this.conceptModal.classList.remove("hidden");
    }
    isModalOpen() {
      return !this.conceptModal.classList.contains("hidden") || !this.nomenModal.classList.contains("hidden") || !this.journalModal.classList.contains("hidden") || !this.completeModal.classList.contains("hidden");
    }
    markJournalUnread() {
      this.journalBadge.classList.add("visible");
    }
    updateJournalData(experiments, unlockedIds) {
      this.cachedExperiments = experiments;
      this.cachedUnlockedIds = unlockedIds;
      if (!this.journalModal.classList.contains("hidden")) {
        this.renderJournalContent();
      }
    }
    renderLabHUD(params) {
      const {
        experiment,
        step,
        score,
        leftMassMg,
        rightMassMg,
        isBalanced,
        isCombusting,
        combustionProgress
      } = params;
      const stepNumMap = {
        place_jar: "Step 1 of 6 \u2022 Prepare Apparatus",
        weigh_initial: "Step 2 of 6 \u2022 Initial Calibration",
        ignite: "Step 3 of 6 \u2022 Sealed Combustion",
        verify_sealed: "Step 4 of 6 \u2022 Conservation Check",
        unseal_jar: "Step 5 of 6 \u2022 Isolate Solid Product",
        weigh_oxide: "Step 6 of 6 \u2022 Weigh Oxide Product",
        complete_exp: "Experiment Verified"
      };
      this.hudExpTitle.textContent = experiment.title;
      this.hudExpSub.textContent = stepNumMap[step];
      this.hudScore.textContent = `${score.toLocaleString()} pts`;
      const ribbonMap = {
        place_jar: `<strong>Objective:</strong> ${experiment.shortIntro}`,
        weigh_initial: `<strong>Calibrate:</strong> Add brass weights to match the sealed bell jar until the brass needle <strong>glows golden</strong> (0 mg offset).`,
        ignite: isCombusting ? `<strong>Heating:</strong> ${experiment.combustionNote}` : `<strong>Ignite:</strong> Focus the magnifying lens to heat the ${experiment.metalName.toLowerCase()} inside the sealed glass jar.`,
        verify_sealed: `<strong>Observe the Needle!</strong> The brass needle is still glowing golden\u2014total sealed mass stayed <strong>${leftMassMg.toLocaleString()} mg</strong>!`,
        unseal_jar: `<strong>Next Test:</strong> Lift the bell jar to weigh ONLY the transformed ${experiment.modernProduct} against the original ${experiment.sampleMassMg.toLocaleString()} mg metal.`,
        weigh_oxide: `<strong>Refute Phlogiston:</strong> Original metal was <strong>${experiment.sampleMassMg.toLocaleString()} mg</strong>. Balance the ${experiment.modernProduct} to see how much oxygen mass it gained!`,
        complete_exp: `<strong>Recorded:</strong> ${experiment.takeaway}`
      };
      this.stepRibbon.innerHTML = ribbonMap[step];
      this.dockBottom.innerHTML = "";
      if (step === "place_jar") {
        const row = document.createElement("div");
        row.className = "dock-row";
        row.innerHTML = `
        <div class="mass-readout">
          <div class="mass-chip">${experiment.metalName}: ${experiment.sampleMassMg.toLocaleString()} mg</div>
          <div class="mass-chip">Jar + Air: ${experiment.jarAndAirMassMg.toLocaleString()} mg</div>
        </div>
      `;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn-brass glow";
        btn.textContent = "Seal Glass Bell Jar";
        btn.addEventListener("click", () => this.cb.onSealJar());
        row.appendChild(btn);
        this.dockBottom.appendChild(row);
        return;
      }
      if (step === "weigh_initial" || step === "weigh_oxide") {
        const diff = rightMassMg - leftMassMg;
        const topRow = document.createElement("div");
        topRow.className = "dock-row";
        const readout = document.createElement("div");
        readout.className = "mass-readout";
        const chipRight = document.createElement("div");
        chipRight.className = "mass-chip";
        chipRight.textContent = `Brass Weights: ${rightMassMg.toLocaleString()} mg`;
        readout.appendChild(chipRight);
        const chipDiff = document.createElement("div");
        chipDiff.className = `mass-chip ${isBalanced ? "balanced" : "off"}`;
        chipDiff.textContent = isBalanced ? "BALANCED \u2014 0 mg!" : diff < 0 ? `Need +${Math.abs(diff).toLocaleString()} mg` : `Too Heavy by +${diff.toLocaleString()} mg`;
        readout.appendChild(chipDiff);
        topRow.appendChild(readout);
        const confirmBtn = document.createElement("button");
        confirmBtn.type = "button";
        confirmBtn.className = `btn-brass ${isBalanced ? "glow" : ""}`;
        confirmBtn.disabled = !isBalanced;
        confirmBtn.textContent = step === "weigh_initial" ? "Confirm Initial Mass" : "Record Oxide Mass";
        confirmBtn.addEventListener("click", () => {
          if (step === "weigh_initial") {
            this.cb.onConfirmCalibration();
          } else {
            this.cb.onCompleteExperiment();
          }
        });
        topRow.appendChild(confirmBtn);
        this.dockBottom.appendChild(topRow);
        const rack = document.createElement("div");
        rack.className = "weight-rack";
        for (const mg of WEIGHT_DENOMINATIONS_MG) {
          const wBtn = document.createElement("button");
          wBtn.type = "button";
          wBtn.className = "weight-btn";
          wBtn.textContent = mg >= 1e3 ? `${mg / 1e3}g` : `${mg}mg`;
          wBtn.title = `Add ${mg} mg brass weight`;
          wBtn.addEventListener("click", () => this.cb.onAddWeight(mg));
          rack.appendChild(wBtn);
        }
        const undoBtn = document.createElement("button");
        undoBtn.type = "button";
        undoBtn.className = "weight-btn util";
        undoBtn.textContent = "Undo";
        undoBtn.addEventListener("click", () => this.cb.onUndoWeight());
        rack.appendChild(undoBtn);
        const clearBtn = document.createElement("button");
        clearBtn.type = "button";
        clearBtn.className = "weight-btn util";
        clearBtn.textContent = "Clear";
        clearBtn.addEventListener("click", () => this.cb.onClearWeights());
        rack.appendChild(clearBtn);
        this.dockBottom.appendChild(rack);
        return;
      }
      if (step === "ignite") {
        const row = document.createElement("div");
        row.className = "dock-row";
        if (isCombusting) {
          const pct = Math.round(combustionProgress * 100);
          row.innerHTML = `
          <div class="mass-chip">Combustion Reaction: ${pct}%</div>
          <div class="progress-bar-wrap">
            <div class="progress-bar-fill" style="width:${pct}%"></div>
          </div>
        `;
        } else {
          row.innerHTML = `
          <div class="mass-readout">
            <div class="mass-chip balanced">Sealed Jar Balanced: ${leftMassMg.toLocaleString()} mg</div>
          </div>
        `;
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "btn-brass glow";
          btn.textContent = "Focus Lens & Ignite Sample";
          btn.addEventListener("click", () => this.cb.onIgnite());
          row.appendChild(btn);
        }
        this.dockBottom.appendChild(row);
        return;
      }
      if (step === "verify_sealed") {
        const row = document.createElement("div");
        row.className = "dock-row";
        row.innerHTML = `
        <div class="mass-readout">
          <div class="mass-chip">Before Heating: ${leftMassMg.toLocaleString()} mg</div>
          <div class="mass-chip balanced">After Heating: ${leftMassMg.toLocaleString()} mg (0 mg Change!)</div>
        </div>
      `;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn-brass glow";
        btn.textContent = "Record Conservation of Mass";
        btn.addEventListener("click", () => this.cb.onRecordConservation());
        row.appendChild(btn);
        this.dockBottom.appendChild(row);
        return;
      }
      if (step === "unseal_jar") {
        const row = document.createElement("div");
        row.className = "dock-row";
        row.innerHTML = `
        <div class="mass-readout">
          <div class="mass-chip">Original ${experiment.metalName}: ${experiment.sampleMassMg.toLocaleString()} mg</div>
          <div class="mass-chip">Now Test: ${experiment.modernProduct} Alone</div>
        </div>
      `;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn-brass glow";
        btn.textContent = "Remove Bell Jar & Weigh Solid";
        btn.addEventListener("click", () => this.cb.onUnsealJar());
        row.appendChild(btn);
        this.dockBottom.appendChild(row);
        return;
      }
    }
    openNomenclaturePuzzle(puzzle) {
      this.activePuzzle = puzzle;
      this.selectedAlchemicalId = null;
      this.matchedIds.clear();
      this.nomenTitle.textContent = puzzle.title;
      this.nomenFeedback.textContent = "";
      this.nomenFeedback.classList.remove("error");
      this.btnNomenDone.classList.add("hidden");
      const rightPairs = [...puzzle.pairs].sort((a, b) => a.modern.localeCompare(b.modern));
      this.nomenLeftList.innerHTML = "";
      this.nomenRightList.innerHTML = "";
      for (const pair of puzzle.pairs) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "nomen-card";
        btn.dataset.id = pair.id;
        btn.innerHTML = `<strong>"${pair.alchemical}"</strong>`;
        btn.addEventListener("click", () => this.handleSelectLeft(pair.id));
        this.nomenLeftList.appendChild(btn);
      }
      for (const pair of rightPairs) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "nomen-card";
        btn.dataset.id = pair.id;
        btn.innerHTML = `<strong>${pair.modern}</strong> <span style="opacity:0.7">(${pair.formula})</span><small>${pair.definition}</small>`;
        btn.addEventListener("click", () => this.handleSelectRight(pair));
        this.nomenRightList.appendChild(btn);
      }
      this.nomenModal.classList.remove("hidden");
    }
    handleSelectLeft(id) {
      if (this.matchedIds.has(id)) return;
      this.selectedAlchemicalId = id;
      this.nomenLeftList.querySelectorAll(".nomen-card").forEach((el) => {
        const node = el;
        node.classList.toggle("selected", node.dataset.id === id);
      });
    }
    handleSelectRight(rightPair) {
      if (!this.selectedAlchemicalId || this.matchedIds.has(rightPair.id)) return;
      const leftBtn = this.nomenLeftList.querySelector(
        `[data-id="${this.selectedAlchemicalId}"]`
      );
      const rightBtn = this.nomenRightList.querySelector(
        `[data-id="${rightPair.id}"]`
      );
      if (this.selectedAlchemicalId === rightPair.id) {
        this.matchedIds.add(rightPair.id);
        this.selectedAlchemicalId = null;
        leftBtn?.classList.remove("selected");
        leftBtn?.classList.add("matched");
        if (leftBtn) leftBtn.disabled = true;
        rightBtn?.classList.add("matched");
        if (rightBtn) rightBtn.disabled = true;
        this.nomenFeedback.classList.remove("error");
        this.nomenFeedback.textContent = `Matched! "${rightPair.alchemical}" is now systematically named ${rightPair.modern} (${rightPair.formula}).`;
        this.cb.onNomenclatureMatched(rightPair);
        if (this.activePuzzle && this.matchedIds.size === this.activePuzzle.pairs.length) {
          this.btnNomenDone.classList.remove("hidden");
        }
      } else {
        rightBtn?.classList.add("wrong");
        setTimeout(() => rightBtn?.classList.remove("wrong"), 450);
        this.nomenFeedback.classList.add("error");
        this.nomenFeedback.textContent = "Not quite\u2014read the modern definition clue and try another pair!";
        this.cb.onNomenclatureWrong();
      }
    }
    openJournalModal() {
      this.renderJournalContent();
      this.journalModal.classList.remove("hidden");
    }
    renderJournalContent() {
      this.tabExperiments.classList.toggle("active", this.journalTab === "experiments");
      this.tabNomenclature.classList.toggle("active", this.journalTab === "nomenclature");
      this.journalContent.innerHTML = "";
      if (this.journalTab === "experiments") {
        if (this.cachedExperiments.length === 0) {
          this.journalContent.innerHTML = '<p class="modal-body">No completed experiments recorded yet. Seal a bell jar and balance the scale to log your first discovery!</p>';
          return;
        }
        for (const rec of this.cachedExperiments) {
          const div = document.createElement("div");
          div.className = "journal-entry";
          div.innerHTML = `
          <h4>${rec.title} &mdash; ${rec.modernProduct}</h4>
          <div class="ledger-grid">
            <div class="ledger-cell"><span>Sealed Before</span>${rec.initialSealedMg.toLocaleString()} mg</div>
            <div class="ledger-cell"><span>Sealed After</span>${rec.postCombustionSealedMg.toLocaleString()} mg</div>
            <div class="ledger-cell"><span>Original Metal</span>${rec.initialMetalMg.toLocaleString()} mg</div>
            <div class="ledger-cell"><span>Final Oxide</span>${rec.finalOxideMg.toLocaleString()} mg (+${rec.oxygenGainedMg.toLocaleString()} mg O\u2082)</div>
          </div>
          <div style="font-size:14px; color:#5f4533;">${rec.takeaway}</div>
        `;
          this.journalContent.appendChild(div);
        }
        return;
      }
      const unlockedSet = new Set(this.cachedUnlockedIds);
      const unlockedPairs = ALL_NOMENCLATURE_PAIRS.filter((p) => unlockedSet.has(p.id));
      if (unlockedPairs.length === 0) {
        this.journalContent.innerHTML = '<p class="modal-body">Complete Nomenclature Workshops between experiments to record modern systematic chemical names here.</p>';
        return;
      }
      for (const pair of unlockedPairs) {
        const div = document.createElement("div");
        div.className = "journal-entry";
        div.innerHTML = `
        <h4>${pair.modern} (${pair.formula}) <span style="font-weight:400; font-size:14px; color:#5f4533;">formerly "${pair.alchemical}"</span></h4>
        <div style="font-size:14px;">${pair.definition}</div>
      `;
        this.journalContent.appendChild(div);
      }
    }
    showCompletion(score, expCount, nomenCount) {
      this.completeSummary.textContent = `You completed all ${expCount} sealed-jar precision experiments and modernized ${nomenCount} alchemical terms, earning ${score.toLocaleString()} precision points!`;
      this.completeModal.classList.remove("hidden");
    }
  };

  // src/main.ts
  var BellJarBalanceController = class {
    phaserGame;
    scene;
    ui;
    screen = "title";
    saveData = structuredClone(DEFAULT_SAVE);
    experimentIndex = 0;
    step = "place_jar";
    jarPlaced = false;
    jarSealed = false;
    isCombusting = false;
    combustionProgress = 0;
    combusted = false;
    weightsOnRightPan = [];
    wasBalanced = false;
    pendingAfterConcept = null;
    combustionTimerId = null;
    constructor(phaserGame, scene) {
      this.phaserGame = phaserGame;
      this.scene = scene;
      this.scene.setOnRemoveWeight(() => this.handleUndoWeight());
      this.ui = new LabUI({
        onStartNew: () => void this.startNewRun(),
        onContinue: () => this.continueSavedRun(),
        onSealJar: () => this.handleSealJar(),
        onAddWeight: (mg) => this.handleAddWeight(mg),
        onUndoWeight: () => this.handleUndoWeight(),
        onClearWeights: () => this.handleClearWeights(),
        onConfirmCalibration: () => this.handleConfirmCalibration(),
        onIgnite: () => this.handleIgnite(),
        onRecordConservation: () => this.handleRecordConservation(),
        onUnsealJar: () => this.handleUnsealJar(),
        onCompleteExperiment: () => this.handleCompleteExperiment(),
        onDismissConcept: () => this.handleDismissConcept(),
        onNomenclatureMatched: (pair) => {
          labAudio.playSfx("match_ok");
          this.saveData.score += 75;
          if (!this.saveData.unlockedNomenclatureIds.includes(pair.id)) {
            this.saveData.unlockedNomenclatureIds.push(pair.id);
          }
          this.ui.updateJournalData(
            this.saveData.completedExperiments,
            this.saveData.unlockedNomenclatureIds
          );
          this.syncAll();
        },
        onNomenclatureWrong: () => {
          labAudio.playSfx("match_err");
        },
        onNomenclatureFinished: (puzzleId) => this.handleNomenclatureFinished(puzzleId),
        onToggleMute: () => labAudio.toggleMute(),
        onOpenJournal: () => labAudio.playSfx("page_turn"),
        onReplay: () => void this.startNewRun()
      });
      this.registerWindowHandle();
    }
    async init() {
      await labAudio.preload();
      this.ui.setMutedLabel(labAudio.isMuted());
      this.saveData = await loadLabSave();
      const hasProgress = this.saveData.completedExperiments.length > 0 || this.saveData.currentExperimentIndex > 0;
      this.ui.setContinueVisible(hasProgress);
      this.ui.updateJournalData(
        this.saveData.completedExperiments,
        this.saveData.unlockedNomenclatureIds
      );
      registerAutoSave(() => this.saveData, {
        intervalMs: 12e3,
        key: "bell_jar_balance_save_v1"
      });
      this.ui.showTitle();
      this.syncAll();
    }
    getCurrentExperiment() {
      return EXPERIMENTS[Math.min(this.experimentIndex, EXPERIMENTS.length - 1)];
    }
    getLeftMassMg() {
      if (!this.jarPlaced) return 0;
      const exp = this.getCurrentExperiment();
      if (this.jarSealed) {
        return exp.sampleMassMg + exp.jarAndAirMassMg;
      }
      return exp.sampleMassMg + exp.oxygenGainedMg;
    }
    getRightMassMg() {
      return this.weightsOnRightPan.reduce((sum, w) => sum + w, 0);
    }
    isBalanced() {
      const left = this.getLeftMassMg();
      return left > 0 && left === this.getRightMassMg();
    }
    async startNewRun() {
      labAudio.unlockAndStartBgm();
      labAudio.playSfx("page_turn");
      this.stopCombustionTimer();
      this.saveData = structuredClone(DEFAULT_SAVE);
      await clearLabSave();
      this.screen = "playing";
      this.experimentIndex = 0;
      this.ui.updateJournalData([], []);
      this.ui.showGameplay();
      this.beginExperiment(0);
      this.triggerConceptIfUnseen("phlogiston");
    }
    continueSavedRun() {
      labAudio.unlockAndStartBgm();
      labAudio.playSfx("page_turn");
      this.stopCombustionTimer();
      this.screen = "playing";
      const nextIdx = Math.min(
        this.saveData.completedExperiments.length,
        EXPERIMENTS.length - 1
      );
      this.ui.showGameplay();
      this.beginExperiment(nextIdx);
    }
    beginExperiment(index) {
      this.experimentIndex = index;
      this.saveData.currentExperimentIndex = index;
      this.step = "place_jar";
      this.jarPlaced = false;
      this.jarSealed = false;
      this.isCombusting = false;
      this.combustionProgress = 0;
      this.combusted = false;
      this.weightsOnRightPan = [];
      this.wasBalanced = false;
      this.syncAll();
    }
    triggerConceptIfUnseen(conceptId, afterDismiss) {
      if (this.saveData.seenConceptIds.includes(conceptId)) {
        afterDismiss?.();
        return;
      }
      const guide = CONCEPT_GUIDES[conceptId];
      if (!guide) {
        afterDismiss?.();
        return;
      }
      this.saveData.seenConceptIds.push(conceptId);
      this.pendingAfterConcept = afterDismiss ?? null;
      labAudio.playSfx("page_turn");
      this.ui.showConcept(guide);
    }
    handleDismissConcept() {
      labAudio.playSfx("page_turn");
      const fn = this.pendingAfterConcept;
      this.pendingAfterConcept = null;
      fn?.();
    }
    handleSealJar() {
      if (this.step !== "place_jar") return;
      labAudio.unlockAndStartBgm();
      labAudio.playSfx("glass_seal");
      this.jarPlaced = true;
      this.jarSealed = true;
      this.step = "weigh_initial";
      this.weightsOnRightPan = [];
      this.wasBalanced = false;
      this.syncAll();
      this.triggerConceptIfUnseen("calibration");
    }
    handleAddWeight(mg) {
      if (this.step !== "weigh_initial" && this.step !== "weigh_oxide") return;
      if (this.weightsOnRightPan.length >= 18) return;
      this.weightsOnRightPan.push(mg);
      this.checkBalanceSound("brass_clink");
      this.syncAll();
    }
    handleUndoWeight() {
      if (this.step !== "weigh_initial" && this.step !== "weigh_oxide") return;
      if (this.weightsOnRightPan.length === 0) return;
      this.weightsOnRightPan.pop();
      this.checkBalanceSound("brass_remove");
      this.syncAll();
    }
    handleClearWeights() {
      if (this.step !== "weigh_initial" && this.step !== "weigh_oxide") return;
      if (this.weightsOnRightPan.length === 0) return;
      this.weightsOnRightPan = [];
      this.wasBalanced = false;
      labAudio.playSfx("brass_remove");
      this.syncAll();
    }
    checkBalanceSound(baseSfx) {
      const balancedNow = this.isBalanced();
      if (balancedNow && !this.wasBalanced) {
        labAudio.playSfx("golden_chime", 0.01);
      } else {
        labAudio.playSfx(baseSfx);
      }
      this.wasBalanced = balancedNow;
    }
    handleConfirmCalibration() {
      if (this.step !== "weigh_initial" || !this.isBalanced()) return;
      labAudio.playSfx("golden_chime", 0.01);
      this.saveData.score += 100;
      this.step = "ignite";
      this.syncAll();
      this.triggerConceptIfUnseen("sealed_combustion");
    }
    handleIgnite() {
      if (this.step !== "ignite" || this.isCombusting) return;
      labAudio.playSfx("ignite", 0.02);
      this.isCombusting = true;
      this.combustionProgress = 0;
      this.syncAll();
      const durationMs = 2200;
      const start = performance.now();
      this.stopCombustionTimer();
      const tick = () => {
        const elapsed = performance.now() - start;
        this.combustionProgress = Math.min(1, elapsed / durationMs);
        this.syncAll();
        if (this.combustionProgress >= 1) {
          this.finishCombustion();
        } else {
          this.combustionTimerId = window.setTimeout(tick, 40);
        }
      };
      this.combustionTimerId = window.setTimeout(tick, 40);
    }
    finishCombustion() {
      this.stopCombustionTimer();
      this.isCombusting = false;
      this.combusted = true;
      this.combustionProgress = 1;
      this.step = "verify_sealed";
      labAudio.playSfx("golden_chime", 0.01);
      this.syncAll();
      this.triggerConceptIfUnseen("conservation");
    }
    stopCombustionTimer() {
      if (this.combustionTimerId !== null) {
        window.clearTimeout(this.combustionTimerId);
        this.combustionTimerId = null;
      }
    }
    handleRecordConservation() {
      if (this.step !== "verify_sealed") return;
      labAudio.playSfx("page_turn");
      this.saveData.score += 150;
      this.step = "unseal_jar";
      this.syncAll();
    }
    handleUnsealJar() {
      if (this.step !== "unseal_jar") return;
      labAudio.playSfx("glass_seal");
      this.jarSealed = false;
      const exp = this.getCurrentExperiment();
      this.weightsOnRightPan = this.decomposeMass(exp.sampleMassMg);
      this.wasBalanced = false;
      this.step = "weigh_oxide";
      this.syncAll();
      this.triggerConceptIfUnseen("refuting_phlogiston");
    }
    decomposeMass(targetMg) {
      const denoms = [2e3, 1e3, 500, 200, 100, 50, 20, 10, 5, 2, 1];
      const out = [];
      let rem = targetMg;
      for (const d of denoms) {
        while (rem >= d) {
          out.push(d);
          rem -= d;
        }
      }
      return out;
    }
    handleCompleteExperiment() {
      if (this.step !== "weigh_oxide" || !this.isBalanced()) return;
      labAudio.playSfx("golden_chime", 0.01);
      const exp = this.getCurrentExperiment();
      this.saveData.score += 200;
      const record = {
        experimentId: exp.id,
        title: exp.title,
        metalName: exp.metalName,
        modernProduct: exp.modernProduct,
        initialSealedMg: exp.sampleMassMg + exp.jarAndAirMassMg,
        postCombustionSealedMg: exp.sampleMassMg + exp.jarAndAirMassMg,
        initialMetalMg: exp.sampleMassMg,
        finalOxideMg: exp.sampleMassMg + exp.oxygenGainedMg,
        oxygenGainedMg: exp.oxygenGainedMg,
        takeaway: exp.takeaway
      };
      const existingIdx = this.saveData.completedExperiments.findIndex(
        (r) => r.experimentId === exp.id
      );
      if (existingIdx >= 0) {
        this.saveData.completedExperiments[existingIdx] = record;
      } else {
        this.saveData.completedExperiments.push(record);
      }
      this.ui.updateJournalData(
        this.saveData.completedExperiments,
        this.saveData.unlockedNomenclatureIds
      );
      this.ui.markJournalUnread();
      void saveLabState(this.saveData);
      const puzzle = NOMENCLATURE_PUZZLES.find(
        (p) => p.afterExperimentIndex === this.experimentIndex
      );
      if (puzzle && !this.saveData.completedPuzzleIds.includes(puzzle.id)) {
        this.screen = "nomenclature";
        this.syncAll();
        this.triggerConceptIfUnseen("nomenclature", () => {
          this.ui.openNomenclaturePuzzle(puzzle);
        });
        return;
      }
      this.advanceAfterExperiment();
    }
    handleNomenclatureFinished(puzzleId) {
      labAudio.playSfx("golden_chime", 0.01);
      if (!this.saveData.completedPuzzleIds.includes(puzzleId)) {
        this.saveData.completedPuzzleIds.push(puzzleId);
      }
      this.ui.markJournalUnread();
      void saveLabState(this.saveData);
      this.advanceAfterExperiment();
    }
    advanceAfterExperiment() {
      if (this.experimentIndex + 1 < EXPERIMENTS.length) {
        this.screen = "playing";
        this.beginExperiment(this.experimentIndex + 1);
      } else {
        this.screen = "gameover";
        this.step = "complete_exp";
        this.syncAll();
        this.ui.showCompletion(
          this.saveData.score,
          this.saveData.completedExperiments.length,
          this.saveData.unlockedNomenclatureIds.length
        );
      }
    }
    syncAll() {
      const exp = this.getCurrentExperiment();
      const leftMassMg = this.getLeftMassMg();
      const rightMassMg = this.getRightMassMg();
      const balanced = this.isBalanced();
      this.scene.setVisualState({
        experiment: exp,
        step: this.step,
        jarPlaced: this.jarPlaced,
        jarSealed: this.jarSealed,
        isCombusting: this.isCombusting,
        combustionProgress: this.combustionProgress,
        combusted: this.combusted,
        leftMassMg,
        rightMassMg,
        weightsOnRightPan: this.weightsOnRightPan,
        isBalanced: balanced
      });
      if (this.screen !== "title") {
        this.ui.renderLabHUD({
          experiment: exp,
          step: this.step,
          score: this.saveData.score,
          leftMassMg,
          rightMassMg,
          isBalanced: balanced,
          isCombusting: this.isCombusting,
          combustionProgress: this.combustionProgress
        });
      }
      this.syncWindowState();
    }
    buildStateSnapshot() {
      return {
        screen: this.screen,
        score: this.saveData.score,
        lives: 1,
        experimentIndex: this.experimentIndex,
        step: this.step,
        leftMassMg: this.getLeftMassMg(),
        rightMassMg: this.getRightMassMg(),
        isBalanced: this.isBalanced(),
        completedCount: this.saveData.completedExperiments.length,
        unlockedNomenclatureCount: this.saveData.unlockedNomenclatureIds.length,
        player: { x: 0, y: 0 }
      };
    }
    syncWindowState() {
      if (window.game) {
        window.game.state = this.buildStateSnapshot();
      }
    }
    registerWindowHandle() {
      window.game = {
        state: this.buildStateSnapshot(),
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            if (this.isCombusting) {
              this.combustionProgress = Math.min(1, this.combustionProgress + dt / 2.2);
              if (this.combustionProgress >= 1) {
                this.finishCombustion();
              }
            }
            this.scene.stepSimulation(dt);
          }
          this.syncWindowState();
        },
        pause: () => {
          this.phaserGame.scene.pause("LabScene");
        },
        resume: () => {
          this.phaserGame.scene.resume("LabScene");
        }
      };
    }
  };
  async function bootstrap() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const labScene = new LabScene();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#24140d",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [labScene]
    });
    game.events.once(import_phaser2.default.Core.Events.READY, () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    const controller = new BellJarBalanceController(game, labScene);
    await controller.init();
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWNsa2dScy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vc3JjL2RhdGEudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3N0b3JhZ2UudHMiLCAiLi4vc3JjL3NjZW5lcy9MYWJTY2VuZS50cyIsICIuLi9zcmMvdWkvTGFiVUkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHtcbiAgQ09OQ0VQVF9HVUlERVMsXG4gIEVYUEVSSU1FTlRTLFxuICBOT01FTkNMQVRVUkVfUFVaWkxFUyxcbn0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB7IGxhYkF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBjbGVhckxhYlNhdmUsIERFRkFVTFRfU0FWRSwgbG9hZExhYlNhdmUsIHNhdmVMYWJTdGF0ZSB9IGZyb20gJy4vc3RvcmFnZSc7XG5pbXBvcnQgeyBMYWJTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0xhYlNjZW5lJztcbmltcG9ydCB7IExhYlVJIH0gZnJvbSAnLi91aS9MYWJVSSc7XG5pbXBvcnQgdHlwZSB7XG4gIEV4cGVyaW1lbnRTdGVwLFxuICBHYW1lU2NyZWVuLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgSm91cm5hbEV4cGVyaW1lbnRSZWNvcmQsXG4gIFNhdmVEYXRhLFxufSBmcm9tICcuL3R5cGVzJztcblxuY2xhc3MgQmVsbEphckJhbGFuY2VDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBwaGFzZXJHYW1lOiBQaGFzZXIuR2FtZTtcbiAgcHJpdmF0ZSBzY2VuZTogTGFiU2NlbmU7XG4gIHByaXZhdGUgdWk6IExhYlVJO1xuXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBzYXZlRGF0YTogU2F2ZURhdGEgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgcHJpdmF0ZSBleHBlcmltZW50SW5kZXggPSAwO1xuICBwcml2YXRlIHN0ZXA6IEV4cGVyaW1lbnRTdGVwID0gJ3BsYWNlX2phcic7XG5cbiAgcHJpdmF0ZSBqYXJQbGFjZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBqYXJTZWFsZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBpc0NvbWJ1c3RpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBjb21idXN0aW9uUHJvZ3Jlc3MgPSAwO1xuICBwcml2YXRlIGNvbWJ1c3RlZCA9IGZhbHNlO1xuICBwcml2YXRlIHdlaWdodHNPblJpZ2h0UGFuOiBudW1iZXJbXSA9IFtdO1xuICBwcml2YXRlIHdhc0JhbGFuY2VkID0gZmFsc2U7XG4gIHByaXZhdGUgcGVuZGluZ0FmdGVyQ29uY2VwdDogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY29tYnVzdGlvblRpbWVySWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKHBoYXNlckdhbWU6IFBoYXNlci5HYW1lLCBzY2VuZTogTGFiU2NlbmUpIHtcbiAgICB0aGlzLnBoYXNlckdhbWUgPSBwaGFzZXJHYW1lO1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcblxuICAgIHRoaXMuc2NlbmUuc2V0T25SZW1vdmVXZWlnaHQoKCkgPT4gdGhpcy5oYW5kbGVVbmRvV2VpZ2h0KCkpO1xuXG4gICAgdGhpcy51aSA9IG5ldyBMYWJVSSh7XG4gICAgICBvblN0YXJ0TmV3OiAoKSA9PiB2b2lkIHRoaXMuc3RhcnROZXdSdW4oKSxcbiAgICAgIG9uQ29udGludWU6ICgpID0+IHRoaXMuY29udGludWVTYXZlZFJ1bigpLFxuICAgICAgb25TZWFsSmFyOiAoKSA9PiB0aGlzLmhhbmRsZVNlYWxKYXIoKSxcbiAgICAgIG9uQWRkV2VpZ2h0OiAobWcpID0+IHRoaXMuaGFuZGxlQWRkV2VpZ2h0KG1nKSxcbiAgICAgIG9uVW5kb1dlaWdodDogKCkgPT4gdGhpcy5oYW5kbGVVbmRvV2VpZ2h0KCksXG4gICAgICBvbkNsZWFyV2VpZ2h0czogKCkgPT4gdGhpcy5oYW5kbGVDbGVhcldlaWdodHMoKSxcbiAgICAgIG9uQ29uZmlybUNhbGlicmF0aW9uOiAoKSA9PiB0aGlzLmhhbmRsZUNvbmZpcm1DYWxpYnJhdGlvbigpLFxuICAgICAgb25JZ25pdGU6ICgpID0+IHRoaXMuaGFuZGxlSWduaXRlKCksXG4gICAgICBvblJlY29yZENvbnNlcnZhdGlvbjogKCkgPT4gdGhpcy5oYW5kbGVSZWNvcmRDb25zZXJ2YXRpb24oKSxcbiAgICAgIG9uVW5zZWFsSmFyOiAoKSA9PiB0aGlzLmhhbmRsZVVuc2VhbEphcigpLFxuICAgICAgb25Db21wbGV0ZUV4cGVyaW1lbnQ6ICgpID0+IHRoaXMuaGFuZGxlQ29tcGxldGVFeHBlcmltZW50KCksXG4gICAgICBvbkRpc21pc3NDb25jZXB0OiAoKSA9PiB0aGlzLmhhbmRsZURpc21pc3NDb25jZXB0KCksXG4gICAgICBvbk5vbWVuY2xhdHVyZU1hdGNoZWQ6IChwYWlyKSA9PiB7XG4gICAgICAgIGxhYkF1ZGlvLnBsYXlTZngoJ21hdGNoX29rJyk7XG4gICAgICAgIHRoaXMuc2F2ZURhdGEuc2NvcmUgKz0gNzU7XG4gICAgICAgIGlmICghdGhpcy5zYXZlRGF0YS51bmxvY2tlZE5vbWVuY2xhdHVyZUlkcy5pbmNsdWRlcyhwYWlyLmlkKSkge1xuICAgICAgICAgIHRoaXMuc2F2ZURhdGEudW5sb2NrZWROb21lbmNsYXR1cmVJZHMucHVzaChwYWlyLmlkKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnVpLnVwZGF0ZUpvdXJuYWxEYXRhKFxuICAgICAgICAgIHRoaXMuc2F2ZURhdGEuY29tcGxldGVkRXhwZXJpbWVudHMsXG4gICAgICAgICAgdGhpcy5zYXZlRGF0YS51bmxvY2tlZE5vbWVuY2xhdHVyZUlkc1xuICAgICAgICApO1xuICAgICAgICB0aGlzLnN5bmNBbGwoKTtcbiAgICAgIH0sXG4gICAgICBvbk5vbWVuY2xhdHVyZVdyb25nOiAoKSA9PiB7XG4gICAgICAgIGxhYkF1ZGlvLnBsYXlTZngoJ21hdGNoX2VycicpO1xuICAgICAgfSxcbiAgICAgIG9uTm9tZW5jbGF0dXJlRmluaXNoZWQ6IChwdXp6bGVJZCkgPT4gdGhpcy5oYW5kbGVOb21lbmNsYXR1cmVGaW5pc2hlZChwdXp6bGVJZCksXG4gICAgICBvblRvZ2dsZU11dGU6ICgpID0+IGxhYkF1ZGlvLnRvZ2dsZU11dGUoKSxcbiAgICAgIG9uT3BlbkpvdXJuYWw6ICgpID0+IGxhYkF1ZGlvLnBsYXlTZngoJ3BhZ2VfdHVybicpLFxuICAgICAgb25SZXBsYXk6ICgpID0+IHZvaWQgdGhpcy5zdGFydE5ld1J1bigpLFxuICAgIH0pO1xuXG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgYXdhaXQgbGFiQXVkaW8ucHJlbG9hZCgpO1xuICAgIHRoaXMudWkuc2V0TXV0ZWRMYWJlbChsYWJBdWRpby5pc011dGVkKCkpO1xuXG4gICAgdGhpcy5zYXZlRGF0YSA9IGF3YWl0IGxvYWRMYWJTYXZlKCk7XG4gICAgY29uc3QgaGFzUHJvZ3Jlc3MgPVxuICAgICAgdGhpcy5zYXZlRGF0YS5jb21wbGV0ZWRFeHBlcmltZW50cy5sZW5ndGggPiAwIHx8XG4gICAgICB0aGlzLnNhdmVEYXRhLmN1cnJlbnRFeHBlcmltZW50SW5kZXggPiAwO1xuICAgIHRoaXMudWkuc2V0Q29udGludWVWaXNpYmxlKGhhc1Byb2dyZXNzKTtcbiAgICB0aGlzLnVpLnVwZGF0ZUpvdXJuYWxEYXRhKFxuICAgICAgdGhpcy5zYXZlRGF0YS5jb21wbGV0ZWRFeHBlcmltZW50cyxcbiAgICAgIHRoaXMuc2F2ZURhdGEudW5sb2NrZWROb21lbmNsYXR1cmVJZHNcbiAgICApO1xuXG4gICAgcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiB0aGlzLnNhdmVEYXRhLCB7XG4gICAgICBpbnRlcnZhbE1zOiAxMjAwMCxcbiAgICAgIGtleTogJ2JlbGxfamFyX2JhbGFuY2Vfc2F2ZV92MScsXG4gICAgfSk7XG5cbiAgICB0aGlzLnVpLnNob3dUaXRsZSgpO1xuICAgIHRoaXMuc3luY0FsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDdXJyZW50RXhwZXJpbWVudCgpIHtcbiAgICByZXR1cm4gRVhQRVJJTUVOVFNbTWF0aC5taW4odGhpcy5leHBlcmltZW50SW5kZXgsIEVYUEVSSU1FTlRTLmxlbmd0aCAtIDEpXTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0TGVmdE1hc3NNZygpOiBudW1iZXIge1xuICAgIGlmICghdGhpcy5qYXJQbGFjZWQpIHJldHVybiAwO1xuICAgIGNvbnN0IGV4cCA9IHRoaXMuZ2V0Q3VycmVudEV4cGVyaW1lbnQoKTtcbiAgICBpZiAodGhpcy5qYXJTZWFsZWQpIHtcbiAgICAgIC8vIExhdyBvZiBDb25zZXJ2YXRpb24gb2YgTWFzczogdG90YWwgbWFzcyBpbnNpZGUgc2VhbGVkIGphciBzdGF5cyBpZGVudGljYWwhXG4gICAgICByZXR1cm4gZXhwLnNhbXBsZU1hc3NNZyArIGV4cC5qYXJBbmRBaXJNYXNzTWc7XG4gICAgfVxuICAgIC8vIFVuc2VhbGVkOiB3ZWlnaGluZyBzb2xpZCBveGlkZSBhbG9uZSAob3JpZ2luYWwgbWV0YWwgKyBnYWluZWQgb3h5Z2VuKVxuICAgIHJldHVybiBleHAuc2FtcGxlTWFzc01nICsgZXhwLm94eWdlbkdhaW5lZE1nO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRSaWdodE1hc3NNZygpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLndlaWdodHNPblJpZ2h0UGFuLnJlZHVjZSgoc3VtLCB3KSA9PiBzdW0gKyB3LCAwKTtcbiAgfVxuXG4gIHByaXZhdGUgaXNCYWxhbmNlZCgpOiBib29sZWFuIHtcbiAgICBjb25zdCBsZWZ0ID0gdGhpcy5nZXRMZWZ0TWFzc01nKCk7XG4gICAgcmV0dXJuIGxlZnQgPiAwICYmIGxlZnQgPT09IHRoaXMuZ2V0UmlnaHRNYXNzTWcoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgc3RhcnROZXdSdW4oKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgbGFiQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBsYWJBdWRpby5wbGF5U2Z4KCdwYWdlX3R1cm4nKTtcbiAgICB0aGlzLnN0b3BDb21idXN0aW9uVGltZXIoKTtcbiAgICB0aGlzLnNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gICAgYXdhaXQgY2xlYXJMYWJTYXZlKCk7XG5cbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmV4cGVyaW1lbnRJbmRleCA9IDA7XG4gICAgdGhpcy51aS51cGRhdGVKb3VybmFsRGF0YShbXSwgW10pO1xuICAgIHRoaXMudWkuc2hvd0dhbWVwbGF5KCk7XG4gICAgdGhpcy5iZWdpbkV4cGVyaW1lbnQoMCk7XG4gICAgdGhpcy50cmlnZ2VyQ29uY2VwdElmVW5zZWVuKCdwaGxvZ2lzdG9uJyk7XG4gIH1cblxuICBwcml2YXRlIGNvbnRpbnVlU2F2ZWRSdW4oKTogdm9pZCB7XG4gICAgbGFiQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBsYWJBdWRpby5wbGF5U2Z4KCdwYWdlX3R1cm4nKTtcbiAgICB0aGlzLnN0b3BDb21idXN0aW9uVGltZXIoKTtcblxuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIGNvbnN0IG5leHRJZHggPSBNYXRoLm1pbihcbiAgICAgIHRoaXMuc2F2ZURhdGEuY29tcGxldGVkRXhwZXJpbWVudHMubGVuZ3RoLFxuICAgICAgRVhQRVJJTUVOVFMubGVuZ3RoIC0gMVxuICAgICk7XG4gICAgdGhpcy51aS5zaG93R2FtZXBsYXkoKTtcbiAgICB0aGlzLmJlZ2luRXhwZXJpbWVudChuZXh0SWR4KTtcbiAgfVxuXG4gIHByaXZhdGUgYmVnaW5FeHBlcmltZW50KGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmV4cGVyaW1lbnRJbmRleCA9IGluZGV4O1xuICAgIHRoaXMuc2F2ZURhdGEuY3VycmVudEV4cGVyaW1lbnRJbmRleCA9IGluZGV4O1xuICAgIHRoaXMuc3RlcCA9ICdwbGFjZV9qYXInO1xuICAgIHRoaXMuamFyUGxhY2VkID0gZmFsc2U7XG4gICAgdGhpcy5qYXJTZWFsZWQgPSBmYWxzZTtcbiAgICB0aGlzLmlzQ29tYnVzdGluZyA9IGZhbHNlO1xuICAgIHRoaXMuY29tYnVzdGlvblByb2dyZXNzID0gMDtcbiAgICB0aGlzLmNvbWJ1c3RlZCA9IGZhbHNlO1xuICAgIHRoaXMud2VpZ2h0c09uUmlnaHRQYW4gPSBbXTtcbiAgICB0aGlzLndhc0JhbGFuY2VkID0gZmFsc2U7XG4gICAgdGhpcy5zeW5jQWxsKCk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJDb25jZXB0SWZVbnNlZW4oY29uY2VwdElkOiBzdHJpbmcsIGFmdGVyRGlzbWlzcz86ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zYXZlRGF0YS5zZWVuQ29uY2VwdElkcy5pbmNsdWRlcyhjb25jZXB0SWQpKSB7XG4gICAgICBhZnRlckRpc21pc3M/LigpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBndWlkZSA9IENPTkNFUFRfR1VJREVTW2NvbmNlcHRJZF07XG4gICAgaWYgKCFndWlkZSkge1xuICAgICAgYWZ0ZXJEaXNtaXNzPy4oKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5zYXZlRGF0YS5zZWVuQ29uY2VwdElkcy5wdXNoKGNvbmNlcHRJZCk7XG4gICAgdGhpcy5wZW5kaW5nQWZ0ZXJDb25jZXB0ID0gYWZ0ZXJEaXNtaXNzID8/IG51bGw7XG4gICAgbGFiQXVkaW8ucGxheVNmeCgncGFnZV90dXJuJyk7XG4gICAgdGhpcy51aS5zaG93Q29uY2VwdChndWlkZSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZURpc21pc3NDb25jZXB0KCk6IHZvaWQge1xuICAgIGxhYkF1ZGlvLnBsYXlTZngoJ3BhZ2VfdHVybicpO1xuICAgIGNvbnN0IGZuID0gdGhpcy5wZW5kaW5nQWZ0ZXJDb25jZXB0O1xuICAgIHRoaXMucGVuZGluZ0FmdGVyQ29uY2VwdCA9IG51bGw7XG4gICAgZm4/LigpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVTZWFsSmFyKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0ZXAgIT09ICdwbGFjZV9qYXInKSByZXR1cm47XG4gICAgbGFiQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBsYWJBdWRpby5wbGF5U2Z4KCdnbGFzc19zZWFsJyk7XG4gICAgdGhpcy5qYXJQbGFjZWQgPSB0cnVlO1xuICAgIHRoaXMuamFyU2VhbGVkID0gdHJ1ZTtcbiAgICB0aGlzLnN0ZXAgPSAnd2VpZ2hfaW5pdGlhbCc7XG4gICAgdGhpcy53ZWlnaHRzT25SaWdodFBhbiA9IFtdO1xuICAgIHRoaXMud2FzQmFsYW5jZWQgPSBmYWxzZTtcbiAgICB0aGlzLnN5bmNBbGwoKTtcbiAgICB0aGlzLnRyaWdnZXJDb25jZXB0SWZVbnNlZW4oJ2NhbGlicmF0aW9uJyk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUFkZFdlaWdodChtZzogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RlcCAhPT0gJ3dlaWdoX2luaXRpYWwnICYmIHRoaXMuc3RlcCAhPT0gJ3dlaWdoX294aWRlJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLndlaWdodHNPblJpZ2h0UGFuLmxlbmd0aCA+PSAxOCkgcmV0dXJuO1xuICAgIHRoaXMud2VpZ2h0c09uUmlnaHRQYW4ucHVzaChtZyk7XG4gICAgdGhpcy5jaGVja0JhbGFuY2VTb3VuZCgnYnJhc3NfY2xpbmsnKTtcbiAgICB0aGlzLnN5bmNBbGwoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlVW5kb1dlaWdodCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGVwICE9PSAnd2VpZ2hfaW5pdGlhbCcgJiYgdGhpcy5zdGVwICE9PSAnd2VpZ2hfb3hpZGUnKSByZXR1cm47XG4gICAgaWYgKHRoaXMud2VpZ2h0c09uUmlnaHRQYW4ubGVuZ3RoID09PSAwKSByZXR1cm47XG4gICAgdGhpcy53ZWlnaHRzT25SaWdodFBhbi5wb3AoKTtcbiAgICB0aGlzLmNoZWNrQmFsYW5jZVNvdW5kKCdicmFzc19yZW1vdmUnKTtcbiAgICB0aGlzLnN5bmNBbGwoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQ2xlYXJXZWlnaHRzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0ZXAgIT09ICd3ZWlnaF9pbml0aWFsJyAmJiB0aGlzLnN0ZXAgIT09ICd3ZWlnaF9veGlkZScpIHJldHVybjtcbiAgICBpZiAodGhpcy53ZWlnaHRzT25SaWdodFBhbi5sZW5ndGggPT09IDApIHJldHVybjtcbiAgICB0aGlzLndlaWdodHNPblJpZ2h0UGFuID0gW107XG4gICAgdGhpcy53YXNCYWxhbmNlZCA9IGZhbHNlO1xuICAgIGxhYkF1ZGlvLnBsYXlTZngoJ2JyYXNzX3JlbW92ZScpO1xuICAgIHRoaXMuc3luY0FsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja0JhbGFuY2VTb3VuZChiYXNlU2Z4OiAnYnJhc3NfY2xpbmsnIHwgJ2JyYXNzX3JlbW92ZScpOiB2b2lkIHtcbiAgICBjb25zdCBiYWxhbmNlZE5vdyA9IHRoaXMuaXNCYWxhbmNlZCgpO1xuICAgIGlmIChiYWxhbmNlZE5vdyAmJiAhdGhpcy53YXNCYWxhbmNlZCkge1xuICAgICAgbGFiQXVkaW8ucGxheVNmeCgnZ29sZGVuX2NoaW1lJywgMC4wMSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGxhYkF1ZGlvLnBsYXlTZngoYmFzZVNmeCk7XG4gICAgfVxuICAgIHRoaXMud2FzQmFsYW5jZWQgPSBiYWxhbmNlZE5vdztcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQ29uZmlybUNhbGlicmF0aW9uKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0ZXAgIT09ICd3ZWlnaF9pbml0aWFsJyB8fCAhdGhpcy5pc0JhbGFuY2VkKCkpIHJldHVybjtcbiAgICBsYWJBdWRpby5wbGF5U2Z4KCdnb2xkZW5fY2hpbWUnLCAwLjAxKTtcbiAgICB0aGlzLnNhdmVEYXRhLnNjb3JlICs9IDEwMDtcbiAgICB0aGlzLnN0ZXAgPSAnaWduaXRlJztcbiAgICB0aGlzLnN5bmNBbGwoKTtcbiAgICB0aGlzLnRyaWdnZXJDb25jZXB0SWZVbnNlZW4oJ3NlYWxlZF9jb21idXN0aW9uJyk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUlnbml0ZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGVwICE9PSAnaWduaXRlJyB8fCB0aGlzLmlzQ29tYnVzdGluZykgcmV0dXJuO1xuICAgIGxhYkF1ZGlvLnBsYXlTZngoJ2lnbml0ZScsIDAuMDIpO1xuICAgIHRoaXMuaXNDb21idXN0aW5nID0gdHJ1ZTtcbiAgICB0aGlzLmNvbWJ1c3Rpb25Qcm9ncmVzcyA9IDA7XG4gICAgdGhpcy5zeW5jQWxsKCk7XG5cbiAgICBjb25zdCBkdXJhdGlvbk1zID0gMjIwMDtcbiAgICBjb25zdCBzdGFydCA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHRoaXMuc3RvcENvbWJ1c3Rpb25UaW1lcigpO1xuXG4gICAgY29uc3QgdGljayA9ICgpID0+IHtcbiAgICAgIGNvbnN0IGVsYXBzZWQgPSBwZXJmb3JtYW5jZS5ub3coKSAtIHN0YXJ0O1xuICAgICAgdGhpcy5jb21idXN0aW9uUHJvZ3Jlc3MgPSBNYXRoLm1pbigxLCBlbGFwc2VkIC8gZHVyYXRpb25Ncyk7XG4gICAgICB0aGlzLnN5bmNBbGwoKTtcbiAgICAgIGlmICh0aGlzLmNvbWJ1c3Rpb25Qcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgIHRoaXMuZmluaXNoQ29tYnVzdGlvbigpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5jb21idXN0aW9uVGltZXJJZCA9IHdpbmRvdy5zZXRUaW1lb3V0KHRpY2ssIDQwKTtcbiAgICAgIH1cbiAgICB9O1xuICAgIHRoaXMuY29tYnVzdGlvblRpbWVySWQgPSB3aW5kb3cuc2V0VGltZW91dCh0aWNrLCA0MCk7XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaENvbWJ1c3Rpb24oKTogdm9pZCB7XG4gICAgdGhpcy5zdG9wQ29tYnVzdGlvblRpbWVyKCk7XG4gICAgdGhpcy5pc0NvbWJ1c3RpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmNvbWJ1c3RlZCA9IHRydWU7XG4gICAgdGhpcy5jb21idXN0aW9uUHJvZ3Jlc3MgPSAxO1xuICAgIHRoaXMuc3RlcCA9ICd2ZXJpZnlfc2VhbGVkJztcbiAgICBsYWJBdWRpby5wbGF5U2Z4KCdnb2xkZW5fY2hpbWUnLCAwLjAxKTtcbiAgICB0aGlzLnN5bmNBbGwoKTtcbiAgICB0aGlzLnRyaWdnZXJDb25jZXB0SWZVbnNlZW4oJ2NvbnNlcnZhdGlvbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdG9wQ29tYnVzdGlvblRpbWVyKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmNvbWJ1c3Rpb25UaW1lcklkICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMuY29tYnVzdGlvblRpbWVySWQpO1xuICAgICAgdGhpcy5jb21idXN0aW9uVGltZXJJZCA9IG51bGw7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZWNvcmRDb25zZXJ2YXRpb24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RlcCAhPT0gJ3ZlcmlmeV9zZWFsZWQnKSByZXR1cm47XG4gICAgbGFiQXVkaW8ucGxheVNmeCgncGFnZV90dXJuJyk7XG4gICAgdGhpcy5zYXZlRGF0YS5zY29yZSArPSAxNTA7XG4gICAgdGhpcy5zdGVwID0gJ3Vuc2VhbF9qYXInO1xuICAgIHRoaXMuc3luY0FsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVVbnNlYWxKYXIoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RlcCAhPT0gJ3Vuc2VhbF9qYXInKSByZXR1cm47XG4gICAgbGFiQXVkaW8ucGxheVNmeCgnZ2xhc3Nfc2VhbCcpO1xuICAgIHRoaXMuamFyU2VhbGVkID0gZmFsc2U7XG4gICAgLy8gU3RhcnQgcmlnaHQgcGFuIHdpdGggdGhlIG9yaWdpbmFsIG1ldGFsJ3MgbWFzcyBzbyB0aGUgcGxheWVyIGltbWVkaWF0ZWx5IHNlZXMgdGhlIG94aWRlIGlzIEhFQVZJRVIhXG4gICAgY29uc3QgZXhwID0gdGhpcy5nZXRDdXJyZW50RXhwZXJpbWVudCgpO1xuICAgIHRoaXMud2VpZ2h0c09uUmlnaHRQYW4gPSB0aGlzLmRlY29tcG9zZU1hc3MoZXhwLnNhbXBsZU1hc3NNZyk7XG4gICAgdGhpcy53YXNCYWxhbmNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc3RlcCA9ICd3ZWlnaF9veGlkZSc7XG4gICAgdGhpcy5zeW5jQWxsKCk7XG4gICAgdGhpcy50cmlnZ2VyQ29uY2VwdElmVW5zZWVuKCdyZWZ1dGluZ19waGxvZ2lzdG9uJyk7XG4gIH1cblxuICBwcml2YXRlIGRlY29tcG9zZU1hc3ModGFyZ2V0TWc6IG51bWJlcik6IG51bWJlcltdIHtcbiAgICBjb25zdCBkZW5vbXMgPSBbMjAwMCwgMTAwMCwgNTAwLCAyMDAsIDEwMCwgNTAsIDIwLCAxMCwgNSwgMiwgMV07XG4gICAgY29uc3Qgb3V0OiBudW1iZXJbXSA9IFtdO1xuICAgIGxldCByZW0gPSB0YXJnZXRNZztcbiAgICBmb3IgKGNvbnN0IGQgb2YgZGVub21zKSB7XG4gICAgICB3aGlsZSAocmVtID49IGQpIHtcbiAgICAgICAgb3V0LnB1c2goZCk7XG4gICAgICAgIHJlbSAtPSBkO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gb3V0O1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVDb21wbGV0ZUV4cGVyaW1lbnQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RlcCAhPT0gJ3dlaWdoX294aWRlJyB8fCAhdGhpcy5pc0JhbGFuY2VkKCkpIHJldHVybjtcbiAgICBsYWJBdWRpby5wbGF5U2Z4KCdnb2xkZW5fY2hpbWUnLCAwLjAxKTtcbiAgICBjb25zdCBleHAgPSB0aGlzLmdldEN1cnJlbnRFeHBlcmltZW50KCk7XG4gICAgdGhpcy5zYXZlRGF0YS5zY29yZSArPSAyMDA7XG5cbiAgICBjb25zdCByZWNvcmQ6IEpvdXJuYWxFeHBlcmltZW50UmVjb3JkID0ge1xuICAgICAgZXhwZXJpbWVudElkOiBleHAuaWQsXG4gICAgICB0aXRsZTogZXhwLnRpdGxlLFxuICAgICAgbWV0YWxOYW1lOiBleHAubWV0YWxOYW1lLFxuICAgICAgbW9kZXJuUHJvZHVjdDogZXhwLm1vZGVyblByb2R1Y3QsXG4gICAgICBpbml0aWFsU2VhbGVkTWc6IGV4cC5zYW1wbGVNYXNzTWcgKyBleHAuamFyQW5kQWlyTWFzc01nLFxuICAgICAgcG9zdENvbWJ1c3Rpb25TZWFsZWRNZzogZXhwLnNhbXBsZU1hc3NNZyArIGV4cC5qYXJBbmRBaXJNYXNzTWcsXG4gICAgICBpbml0aWFsTWV0YWxNZzogZXhwLnNhbXBsZU1hc3NNZyxcbiAgICAgIGZpbmFsT3hpZGVNZzogZXhwLnNhbXBsZU1hc3NNZyArIGV4cC5veHlnZW5HYWluZWRNZyxcbiAgICAgIG94eWdlbkdhaW5lZE1nOiBleHAub3h5Z2VuR2FpbmVkTWcsXG4gICAgICB0YWtlYXdheTogZXhwLnRha2Vhd2F5LFxuICAgIH07XG5cbiAgICBjb25zdCBleGlzdGluZ0lkeCA9IHRoaXMuc2F2ZURhdGEuY29tcGxldGVkRXhwZXJpbWVudHMuZmluZEluZGV4KFxuICAgICAgKHIpID0+IHIuZXhwZXJpbWVudElkID09PSBleHAuaWRcbiAgICApO1xuICAgIGlmIChleGlzdGluZ0lkeCA+PSAwKSB7XG4gICAgICB0aGlzLnNhdmVEYXRhLmNvbXBsZXRlZEV4cGVyaW1lbnRzW2V4aXN0aW5nSWR4XSA9IHJlY29yZDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zYXZlRGF0YS5jb21wbGV0ZWRFeHBlcmltZW50cy5wdXNoKHJlY29yZCk7XG4gICAgfVxuXG4gICAgdGhpcy51aS51cGRhdGVKb3VybmFsRGF0YShcbiAgICAgIHRoaXMuc2F2ZURhdGEuY29tcGxldGVkRXhwZXJpbWVudHMsXG4gICAgICB0aGlzLnNhdmVEYXRhLnVubG9ja2VkTm9tZW5jbGF0dXJlSWRzXG4gICAgKTtcbiAgICB0aGlzLnVpLm1hcmtKb3VybmFsVW5yZWFkKCk7XG4gICAgdm9pZCBzYXZlTGFiU3RhdGUodGhpcy5zYXZlRGF0YSk7XG5cbiAgICAvLyBDaGVjayBpZiBhIE5vbWVuY2xhdHVyZSBTb3J0aW5nIFB1enpsZSB0cmlnZ2VycyBhZnRlciB0aGlzIGV4cGVyaW1lbnRcbiAgICBjb25zdCBwdXp6bGUgPSBOT01FTkNMQVRVUkVfUFVaWkxFUy5maW5kKFxuICAgICAgKHApID0+IHAuYWZ0ZXJFeHBlcmltZW50SW5kZXggPT09IHRoaXMuZXhwZXJpbWVudEluZGV4XG4gICAgKTtcbiAgICBpZiAocHV6emxlICYmICF0aGlzLnNhdmVEYXRhLmNvbXBsZXRlZFB1enpsZUlkcy5pbmNsdWRlcyhwdXp6bGUuaWQpKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdub21lbmNsYXR1cmUnO1xuICAgICAgdGhpcy5zeW5jQWxsKCk7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0SWZVbnNlZW4oJ25vbWVuY2xhdHVyZScsICgpID0+IHtcbiAgICAgICAgdGhpcy51aS5vcGVuTm9tZW5jbGF0dXJlUHV6emxlKHB1enpsZSk7XG4gICAgICB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmFkdmFuY2VBZnRlckV4cGVyaW1lbnQoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlTm9tZW5jbGF0dXJlRmluaXNoZWQocHV6emxlSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGxhYkF1ZGlvLnBsYXlTZngoJ2dvbGRlbl9jaGltZScsIDAuMDEpO1xuICAgIGlmICghdGhpcy5zYXZlRGF0YS5jb21wbGV0ZWRQdXp6bGVJZHMuaW5jbHVkZXMocHV6emxlSWQpKSB7XG4gICAgICB0aGlzLnNhdmVEYXRhLmNvbXBsZXRlZFB1enpsZUlkcy5wdXNoKHB1enpsZUlkKTtcbiAgICB9XG4gICAgdGhpcy51aS5tYXJrSm91cm5hbFVucmVhZCgpO1xuICAgIHZvaWQgc2F2ZUxhYlN0YXRlKHRoaXMuc2F2ZURhdGEpO1xuICAgIHRoaXMuYWR2YW5jZUFmdGVyRXhwZXJpbWVudCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlQWZ0ZXJFeHBlcmltZW50KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmV4cGVyaW1lbnRJbmRleCArIDEgPCBFWFBFUklNRU5UUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgdGhpcy5iZWdpbkV4cGVyaW1lbnQodGhpcy5leHBlcmltZW50SW5kZXggKyAxKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5zdGVwID0gJ2NvbXBsZXRlX2V4cCc7XG4gICAgICB0aGlzLnN5bmNBbGwoKTtcbiAgICAgIHRoaXMudWkuc2hvd0NvbXBsZXRpb24oXG4gICAgICAgIHRoaXMuc2F2ZURhdGEuc2NvcmUsXG4gICAgICAgIHRoaXMuc2F2ZURhdGEuY29tcGxldGVkRXhwZXJpbWVudHMubGVuZ3RoLFxuICAgICAgICB0aGlzLnNhdmVEYXRhLnVubG9ja2VkTm9tZW5jbGF0dXJlSWRzLmxlbmd0aFxuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNBbGwoKTogdm9pZCB7XG4gICAgY29uc3QgZXhwID0gdGhpcy5nZXRDdXJyZW50RXhwZXJpbWVudCgpO1xuICAgIGNvbnN0IGxlZnRNYXNzTWcgPSB0aGlzLmdldExlZnRNYXNzTWcoKTtcbiAgICBjb25zdCByaWdodE1hc3NNZyA9IHRoaXMuZ2V0UmlnaHRNYXNzTWcoKTtcbiAgICBjb25zdCBiYWxhbmNlZCA9IHRoaXMuaXNCYWxhbmNlZCgpO1xuXG4gICAgdGhpcy5zY2VuZS5zZXRWaXN1YWxTdGF0ZSh7XG4gICAgICBleHBlcmltZW50OiBleHAsXG4gICAgICBzdGVwOiB0aGlzLnN0ZXAsXG4gICAgICBqYXJQbGFjZWQ6IHRoaXMuamFyUGxhY2VkLFxuICAgICAgamFyU2VhbGVkOiB0aGlzLmphclNlYWxlZCxcbiAgICAgIGlzQ29tYnVzdGluZzogdGhpcy5pc0NvbWJ1c3RpbmcsXG4gICAgICBjb21idXN0aW9uUHJvZ3Jlc3M6IHRoaXMuY29tYnVzdGlvblByb2dyZXNzLFxuICAgICAgY29tYnVzdGVkOiB0aGlzLmNvbWJ1c3RlZCxcbiAgICAgIGxlZnRNYXNzTWcsXG4gICAgICByaWdodE1hc3NNZyxcbiAgICAgIHdlaWdodHNPblJpZ2h0UGFuOiB0aGlzLndlaWdodHNPblJpZ2h0UGFuLFxuICAgICAgaXNCYWxhbmNlZDogYmFsYW5jZWQsXG4gICAgfSk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMudWkucmVuZGVyTGFiSFVEKHtcbiAgICAgICAgZXhwZXJpbWVudDogZXhwLFxuICAgICAgICBzdGVwOiB0aGlzLnN0ZXAsXG4gICAgICAgIHNjb3JlOiB0aGlzLnNhdmVEYXRhLnNjb3JlLFxuICAgICAgICBsZWZ0TWFzc01nLFxuICAgICAgICByaWdodE1hc3NNZyxcbiAgICAgICAgaXNCYWxhbmNlZDogYmFsYW5jZWQsXG4gICAgICAgIGlzQ29tYnVzdGluZzogdGhpcy5pc0NvbWJ1c3RpbmcsXG4gICAgICAgIGNvbWJ1c3Rpb25Qcm9ncmVzczogdGhpcy5jb21idXN0aW9uUHJvZ3Jlc3MsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2F2ZURhdGEuc2NvcmUsXG4gICAgICBsaXZlczogMSxcbiAgICAgIGV4cGVyaW1lbnRJbmRleDogdGhpcy5leHBlcmltZW50SW5kZXgsXG4gICAgICBzdGVwOiB0aGlzLnN0ZXAsXG4gICAgICBsZWZ0TWFzc01nOiB0aGlzLmdldExlZnRNYXNzTWcoKSxcbiAgICAgIHJpZ2h0TWFzc01nOiB0aGlzLmdldFJpZ2h0TWFzc01nKCksXG4gICAgICBpc0JhbGFuY2VkOiB0aGlzLmlzQmFsYW5jZWQoKSxcbiAgICAgIGNvbXBsZXRlZENvdW50OiB0aGlzLnNhdmVEYXRhLmNvbXBsZXRlZEV4cGVyaW1lbnRzLmxlbmd0aCxcbiAgICAgIHVubG9ja2VkTm9tZW5jbGF0dXJlQ291bnQ6IHRoaXMuc2F2ZURhdGEudW5sb2NrZWROb21lbmNsYXR1cmVJZHMubGVuZ3RoLFxuICAgICAgcGxheWVyOiB7IHg6IDAsIHk6IDAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jV2luZG93U3RhdGUoKTogdm9pZCB7XG4gICAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHRoaXMuYnVpbGRTdGF0ZVNuYXBzaG90KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB0aGlzLmJ1aWxkU3RhdGVTbmFwc2hvdCgpLFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIGlmICh0aGlzLmlzQ29tYnVzdGluZykge1xuICAgICAgICAgICAgdGhpcy5jb21idXN0aW9uUHJvZ3Jlc3MgPSBNYXRoLm1pbigxLCB0aGlzLmNvbWJ1c3Rpb25Qcm9ncmVzcyArIGR0IC8gMi4yKTtcbiAgICAgICAgICAgIGlmICh0aGlzLmNvbWJ1c3Rpb25Qcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgICAgICAgIHRoaXMuZmluaXNoQ29tYnVzdGlvbigpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgICB0aGlzLnNjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGhhc2VyR2FtZS5zY2VuZS5wYXVzZSgnTGFiU2NlbmUnKTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5waGFzZXJHYW1lLnNjZW5lLnJlc3VtZSgnTGFiU2NlbmUnKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBQcm9jZWVkIGV2ZW4gaWYgZm9udCByZWFkaW5lc3MgcmVqZWN0c1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGxhYlNjZW5lID0gbmV3IExhYlNjZW5lKCk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1yb290JyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzI0MTQwZCcsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW2xhYlNjZW5lXSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuZXZlbnRzLm9uY2UoUGhhc2VyLkNvcmUuRXZlbnRzLlJFQURZLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIGNvbnN0IGNvbnRyb2xsZXIgPSBuZXcgQmVsbEphckJhbGFuY2VDb250cm9sbGVyKGdhbWUsIGxhYlNjZW5lKTtcbiAgYXdhaXQgY29udHJvbGxlci5pbml0KCk7XG59XG5cbnZvaWQgYm9vdHN0cmFwKCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBDb25jZXB0R3VpZGUsIEV4cGVyaW1lbnREZWYsIE5vbWVuY2xhdHVyZVB1enpsZURlZiB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgV0VJR0hUX0RFTk9NSU5BVElPTlNfTUc6IHJlYWRvbmx5IG51bWJlcltdID0gW1xuICAyMDAwLCAxMDAwLCA1MDAsIDIwMCwgMTAwLCA1MCwgMjAsIDEwLCA1LCAyLCAxLFxuXTtcblxuZXhwb3J0IGNvbnN0IEVYUEVSSU1FTlRTOiBFeHBlcmltZW50RGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ21lcmN1cnknLFxuICAgIGluZGV4OiAwLFxuICAgIHRpdGxlOiAnRXhwZXJpbWVudCAxOiBIZWF0aW5nIE1lcmN1cnknLFxuICAgIG1ldGFsTmFtZTogJ0xpcXVpZCBNZXJjdXJ5JyxcbiAgICBhbGNoZW1pY2FsUHJvZHVjdDogJ0NhbHggb2YgTWVyY3VyeScsXG4gICAgbW9kZXJuUHJvZHVjdDogJ01lcmN1cnkoSUkpIE94aWRlJyxcbiAgICBzYW1wbGVNYXNzTWc6IDIwMDAsXG4gICAgamFyQW5kQWlyTWFzc01nOiAzMDAwLFxuICAgIG94eWdlbkdhaW5lZE1nOiAxNjAsXG4gICAgbWV0YWxDb2xvcjogMHhjOWQyZGIsXG4gICAgbWV0YWxIaWdobGlnaHQ6IDB4ZjRmOGZjLFxuICAgIG94aWRlQ29sb3I6IDB4YzkzYjJiLFxuICAgIG94aWRlSGlnaGxpZ2h0OiAweGYwNzE1YixcbiAgICBmbGFtZUNvbG9yOiAweGZmYTYzZCxcbiAgICBtZXRhbFNoYXBlOiAnZHJvcGxldHMnLFxuICAgIHNob3J0SW50cm86ICdTaWx2ZXJ5IGxpcXVpZCBtZXJjdXJ5IHNpdHMgaW4gYSBwb3JjZWxhaW4gZGlzaC4gU2VhbCBpdCBpbnNpZGUgdGhlIGdsYXNzIGJlbGwgamFyIGFuZCB3ZWlnaCBpdCB0byB0aGUgZXhhY3QgbWlsbGlncmFtLicsXG4gICAgY29tYnVzdGlvbk5vdGU6ICdGb2N1c2VkIGhlYXQgdHVybnMgc2lsdmVyeSBtZXJjdXJ5IGludG8gcmVkIE1lcmN1cnkoSUkpIE94aWRlIHBvd2RlciBhcyBveHlnZW4gZ2FzIGZyb20gdGhlIHRyYXBwZWQgYWlyIGJvbmRzIHdpdGggaXQuJyxcbiAgICB0YWtlYXdheTogJ1RvdGFsIHNlYWxlZCBtYXNzIHN0YXllZCA1LDAwMCBtZyBiZWZvcmUgYW5kIGFmdGVyIGhlYXRpbmcsIHdoaWxlIHRoZSBzb2xpZCBnYWluZWQgKzE2MCBtZyBmcm9tIG94eWdlbiBnYXMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAndGluJyxcbiAgICBpbmRleDogMSxcbiAgICB0aXRsZTogJ0V4cGVyaW1lbnQgMjogQ2FsY2luaW5nIFRpbicsXG4gICAgbWV0YWxOYW1lOiAnVGluIEdyYW51bGVzJyxcbiAgICBhbGNoZW1pY2FsUHJvZHVjdDogJ0Zsb3dlcnMgb2YgVGluJyxcbiAgICBtb2Rlcm5Qcm9kdWN0OiAnVGluKElWKSBPeGlkZScsXG4gICAgc2FtcGxlTWFzc01nOiAxNTAwLFxuICAgIGphckFuZEFpck1hc3NNZzogMzAwMCxcbiAgICBveHlnZW5HYWluZWRNZzogNDA1LFxuICAgIG1ldGFsQ29sb3I6IDB4YjViZWM0LFxuICAgIG1ldGFsSGlnaGxpZ2h0OiAweGU2ZWRmMixcbiAgICBveGlkZUNvbG9yOiAweGViZTZkOCxcbiAgICBveGlkZUhpZ2hsaWdodDogMHhmZmZmZmYsXG4gICAgZmxhbWVDb2xvcjogMHhmZmMxNGQsXG4gICAgbWV0YWxTaGFwZTogJ2dyYW51bGVzJyxcbiAgICBzaG9ydEludHJvOiAnU2hpbnkgdGluIGdyYW51bGVzIHJlYWN0IHJlYWRpbHkgd2hlbiBoZWF0ZWQgaW4gdHJhcHBlZCBhaXIuIFNlYWwgdGhlIGphciBhbmQgdGVzdCB3aGV0aGVyIG1hc3Mgc3RheXMgY29uc2VydmVkLicsXG4gICAgY29tYnVzdGlvbk5vdGU6ICdIZWF0ZWQgdGluIGdyYW51bGVzIGNydW1ibGUgaW50byBicmlnaHQgd2hpdGUgVGluKElWKSBPeGlkZSBhc2ggYXMgdGhleSBwdWxsIG94eWdlbiBtb2xlY3VsZXMgb3V0IG9mIHRoZSBzZWFsZWQgYWlyLicsXG4gICAgdGFrZWF3YXk6ICdUaGUgc2VhbGVkIGphciBzdGF5ZWQgNCw1MDAgbWcsIGFuZCB0aGUgdGluIGFzaCBnYWluZWQgKzQwNSBtZ1x1MjAxNG1hdGNoaW5nIHRoZSBleGFjdCBtYXNzIG9mIG94eWdlbiByZW1vdmVkIGZyb20gdGhlIGFpci4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwaG9zcGhvcnVzJyxcbiAgICBpbmRleDogMixcbiAgICB0aXRsZTogJ0V4cGVyaW1lbnQgMzogQnVybmluZyBQaG9zcGhvcnVzJyxcbiAgICBtZXRhbE5hbWU6ICdXaGl0ZSBQaG9zcGhvcnVzJyxcbiAgICBhbGNoZW1pY2FsUHJvZHVjdDogJ0Zsb3dlcnMgb2YgUGhvc3Bob3J1cycsXG4gICAgbW9kZXJuUHJvZHVjdDogJ1Bob3NwaG9ydXMgUGVudG94aWRlJyxcbiAgICBzYW1wbGVNYXNzTWc6IDEwMDAsXG4gICAgamFyQW5kQWlyTWFzc01nOiAzMDAwLFxuICAgIG94eWdlbkdhaW5lZE1nOiAxMjkwLFxuICAgIG1ldGFsQ29sb3I6IDB4ZWZlM2I0LFxuICAgIG1ldGFsSGlnaGxpZ2h0OiAweGZmZjllMixcbiAgICBveGlkZUNvbG9yOiAweGY1ZjVmNyxcbiAgICBveGlkZUhpZ2hsaWdodDogMHhmZmZmZmYsXG4gICAgZmxhbWVDb2xvcjogMHhmZmU0NzgsXG4gICAgbWV0YWxTaGFwZTogJ2NodW5rcycsXG4gICAgc2hvcnRJbnRybzogJ1Bob3NwaG9ydXMgYnVybnMgZmllcmNlbHkgYW5kIGZpbGxzIHRoZSBqYXIgd2l0aCBkZW5zZSB3aGl0ZSBjbG91ZHMuIFdpbGwgdGhlIHRvdGFsIG1hc3Mgc3RpbGwgcmVtYWluIHVuY2hhbmdlZD8nLFxuICAgIGNvbWJ1c3Rpb25Ob3RlOiAnQSBkYXp6bGluZyB5ZWxsb3ctd2hpdGUgZmxhbWUgdHVybnMgcGhvc3Bob3J1cyBpbnRvIHNub3d5IFBob3NwaG9ydXMgUGVudG94aWRlIGNyeXN0YWxzLCBjb25zdW1pbmcgYSBsYXJnZSBzaGFyZSBvZiB0aGUgdHJhcHBlZCBveHlnZW4uJyxcbiAgICB0YWtlYXdheTogJ0V2ZW4gd2l0aCBkcmFtYXRpYyBmbGFtZXMgYW5kIHNtb2tlLCB0aGUgc2VhbGVkIGJlbGwgamFyIHN0YXllZCA0LDAwMCBtZ1x1MjAxNGFuZCB0aGUgd2hpdGUgc29saWQgZ2FpbmVkICsxLDI5MCBtZyBvZiBveHlnZW4hJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnaXJvbicsXG4gICAgaW5kZXg6IDMsXG4gICAgdGl0bGU6ICdFeHBlcmltZW50IDQ6IE94aWRpemluZyBJcm9uIEZpbGluZ3MnLFxuICAgIG1ldGFsTmFtZTogJ0ZpbmUgSXJvbiBGaWxpbmdzJyxcbiAgICBhbGNoZW1pY2FsUHJvZHVjdDogJ1NhZmZyb24gb2YgTWFycycsXG4gICAgbW9kZXJuUHJvZHVjdDogJ0lyb24oSUlJKSBPeGlkZScsXG4gICAgc2FtcGxlTWFzc01nOiAxODAwLFxuICAgIGphckFuZEFpck1hc3NNZzogMzAwMCxcbiAgICBveHlnZW5HYWluZWRNZzogNzcyLFxuICAgIG1ldGFsQ29sb3I6IDB4NWM2MzZiLFxuICAgIG1ldGFsSGlnaGxpZ2h0OiAweDlhYTNhZCxcbiAgICBveGlkZUNvbG9yOiAweDhmMzkyMyxcbiAgICBveGlkZUhpZ2hsaWdodDogMHhjMjViM2UsXG4gICAgZmxhbWVDb2xvcjogMHhmZjhhMzMsXG4gICAgbWV0YWxTaGFwZTogJ2ZpbGluZ3MnLFxuICAgIHNob3J0SW50cm86ICdGaW5lIGlyb24gZmlsaW5ncyBnbG93IGxpa2Ugc3BhcmtzIHdoZW4gaGVhdGVkIGluIG94eWdlbi4gQ29tcGxldGUgdGhpcyBmaW5hbCB0ZXN0IHRvIGNlbWVudCB0aGUgTGF3IG9mIENvbnNlcnZhdGlvbiBvZiBNYXNzLicsXG4gICAgY29tYnVzdGlvbk5vdGU6ICdHbG93aW5nIG9yYW5nZSBzcGFya3Mgc3dlZXAgdGhyb3VnaCB0aGUgaXJvbiBmaWxpbmdzLCB0cmFuc2Zvcm1pbmcgdGhlbSBpbnRvIHJ1c3QtcmVkIElyb24oSUlJKSBPeGlkZS4nLFxuICAgIHRha2Vhd2F5OiAnVGhlIHNlYWxlZCBqYXIgcmVtYWluZWQgNCw4MDAgbWcgdG8gdGhlIG1pbGxpZ3JhbSwgd2hpbGUgdGhlIHJ1c3RlZCBpcm9uIGdhaW5lZCArNzcyIG1nIGJ5IGJvbmRpbmcgd2l0aCBveHlnZW4uJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUX0dVSURFUzogUmVjb3JkPHN0cmluZywgQ29uY2VwdEd1aWRlPiA9IHtcbiAgcGhsb2dpc3Rvbjoge1xuICAgIGlkOiAncGhsb2dpc3RvbicsXG4gICAgdGFnOiAnTGFib3JhdG9yeSBCcmllZmluZyBcdTIwMjIgU3RlcCAxJyxcbiAgICB0aXRsZTogJ1RoZSBcIlBobG9naXN0b25cIiBNeXN0ZXJ5JyxcbiAgICBib2R5OiAnRm9yIGEgaHVuZHJlZCB5ZWFycywgY2hlbWlzdHMgYmVsaWV2ZWQgZmlyZSBoYXBwZW5lZCBiZWNhdXNlIGJ1cm5pbmcgb2JqZWN0cyByZWxlYXNlZCBhbiBpbnZpc2libGUsIHdlaWdodGxlc3MgZmx1aWQgY2FsbGVkIFwicGhsb2dpc3Rvbi5cIiBBcyBvdXIgUHJlY2lzaW9uIENoZW1pc3QsIHlvdSB3aWxsIHB1dCB0aGF0IHRoZW9yeSB0byB0aGUgdGVzdCB1c2luZyBhaXJ0aWdodCBnbGFzcyBiZWxsIGphcnMgYW5kIGEgbWlsbGlncmFtIGJhbGFuY2Ugc2NhbGUuJyxcbiAgICBjYWxsb3V0OiAnS2V5IElkZWE6IElmIHdlIHNlYWwgYm90aCB0aGUgbWV0YWwgYW5kIHRoZSBhaXIgaW5zaWRlIGEgZ2xhc3MgYmVsbCBqYXIsIG5vdGhpbmcgY2FuIGVzY2FwZSBvciBzbmVhayBpblx1MjAxNHNvIG91ciBzY2FsZSB3aWxsIHJldmVhbCB0aGUgdHJ1dGghJyxcbiAgfSxcbiAgY2FsaWJyYXRpb246IHtcbiAgICBpZDogJ2NhbGlicmF0aW9uJyxcbiAgICB0YWc6ICdOZXcgVG9vbCBcdTIwMjIgUHJlY2lzaW9uIEJhbGFuY2UnLFxuICAgIHRpdGxlOiAnV2VpZ2hpbmcgdG8gdGhlIE1pbGxpZ3JhbScsXG4gICAgYm9keTogJ1RhcCBicmFzcyBjb3VudGVyd2VpZ2h0cyBpbiB0aGUgdHJheSBiZWxvdyB0byBwbGFjZSB0aGVtIG9uIHRoZSByaWdodCBwYW4gKHRhcCB0aGUgcmlnaHQgcGFuIG9yIGNsaWNrIFVuZG8gdG8gcmVtb3ZlIHRoZW0pLiBXYXRjaCB0aGUgYnJhc3MgaW5kaWNhdG9yIG5lZWRsZSBhdCB0aGUgdG9wIG9mIHRoZSBzY2FsZS4nLFxuICAgIGNhbGxvdXQ6ICdHb2xkZW4gTmVlZGxlOiBXaGVuIGJvdGggcGFucyBtYXRjaCB0byB0aGUgZXhhY3QgbWlsbGlncmFtICgwIG1nIGRpZmZlcmVuY2UpLCB0aGUgYnJhc3MgbmVlZGxlIGdsb3dzIGdvbGRlblx1MjAxNG1lYW5pbmcgeW91ciBzY2FsZSBpcyBwcmVjaXNlbHkgY2FsaWJyYXRlZCEnLFxuICB9LFxuICBzZWFsZWRfY29tYnVzdGlvbjoge1xuICAgIGlkOiAnc2VhbGVkX2NvbWJ1c3Rpb24nLFxuICAgIHRhZzogJ05ldyBBY3Rpb24gXHUyMDIyIFNlYWxlZCBIZWF0aW5nJyxcbiAgICB0aXRsZTogJ0hlYXRpbmcgSW5zaWRlIGEgU2VhbGVkIEphcicsXG4gICAgYm9keTogJ1dlIGNhbiBoZWF0IHRoZSBtZXRhbCBpbnNpZGUgdGhlIGFpcnRpZ2h0IGphciB3aXRob3V0IGV2ZXIgbGlmdGluZyB0aGUgZ2xhc3MhIFVzZSB0aGUgYnJhc3MgbWFnbmlmeWluZyBsZW5zIHRvIGZvY3VzIGEgd2FybSBiZWFtIG9mIGxpZ2h0IGRpcmVjdGx5IG9udG8gdGhlIHNhbXBsZSBkaXNoLicsXG4gICAgY2FsbG91dDogJ1dhdGNoIENsb3NlbHk6IE5vdGljZSB0aGUgZ2xvd2luZyBveHlnZW4gZ2FzIHBhcnRpY2xlcyBpbnNpZGUgdGhlIGphciBhcyB0aGUgbWV0YWwgaGVhdHMgdXAgYW5kIGNoYW5nZXMgY29sb3IuJyxcbiAgfSxcbiAgY29uc2VydmF0aW9uOiB7XG4gICAgaWQ6ICdjb25zZXJ2YXRpb24nLFxuICAgIHRhZzogJ0Rpc2NvdmVyeSBcdTIwMjIgQ29uc2VydmF0aW9uIG9mIE1hc3MnLFxuICAgIHRpdGxlOiAnTWF0dGVyIElzIE5ldmVyIENyZWF0ZWQgb3IgRGVzdHJveWVkIScsXG4gICAgYm9keTogJ0xvb2sgYXQgdGhlIGJyYXNzIG5lZWRsZVx1MjAxNGl0IGlzIFNUSUxMIGdsb3dpbmcgZ29sZGVuISBFdmVuIHRob3VnaCB0aGUgc2hpbnkgbWV0YWwgdHJhbnNmb3JtZWQgaW50byBhIG5ldyBwb3dkZXIgYW5kIHRoZSBhaXIgaW5zaWRlIGNoYW5nZWQsIHRoZSB0b3RhbCBtYXNzIGluc2lkZSB0aGUgc2VhbGVkIGJlbGwgamFyIGRpZCBub3QgY2hhbmdlIGJ5IGEgc2luZ2xlIG1pbGxpZ3JhbS4nLFxuICAgIGNhbGxvdXQ6ICdMYXcgb2YgQ29uc2VydmF0aW9uIG9mIE1hc3M6IEluIGEgY2xvc2VkIHN5c3RlbSwgdGhlIHRvdGFsIG1hc3Mgb2YgdGhlIHJlYWN0YW50cyBiZWZvcmUgYSByZWFjdGlvbiBhbHdheXMgZXF1YWxzIHRoZSB0b3RhbCBtYXNzIG9mIHRoZSBwcm9kdWN0cyBhZnRlcndhcmQuJyxcbiAgfSxcbiAgcmVmdXRpbmdfcGhsb2dpc3Rvbjoge1xuICAgIGlkOiAncmVmdXRpbmdfcGhsb2dpc3RvbicsXG4gICAgdGFnOiAnQnJlYWt0aHJvdWdoIFx1MjAyMiBSZWZ1dGluZyBQaGxvZ2lzdG9uJyxcbiAgICB0aXRsZTogJ1doeSBEaWQgdGhlIFNvbGlkIEdldCBIZWF2aWVyPycsXG4gICAgYm9keTogJ05vdyB3ZSBoYXZlIGxpZnRlZCB0aGUgZ2xhc3MgYmVsbCBqYXIgdG8gd2VpZ2ggT05MWSB0aGUgdHJhbnNmb3JtZWQgc29saWQgKHRoZSBveGlkZSkgYWdhaW5zdCBicmFzcyB3ZWlnaHRzLiBJZiBidXJuaW5nIHJlbGVhc2VkIGEgc3Vic3RhbmNlIGNhbGxlZCBcInBobG9naXN0b24sXCIgdGhlIHNvbGlkIHNob3VsZCBoYXZlIGdvdHRlbiBsaWdodGVyXHUyMDE0eWV0IGl0IGlzIEhFQVZJRVIgdGhhbiB0aGUgb3JpZ2luYWwgbWV0YWwhJyxcbiAgICBjYWxsb3V0OiAnVGhlIFRydXRoIEFib3V0IEZpcmU6IEJ1cm5pbmcgZG9lcyBub3QgbG9zZSBwaGxvZ2lzdG9uLiBJbnN0ZWFkLCB0aGUgaGVhdGVkIG1ldGFsIGNvbWJpbmVzIHdpdGggb3h5Z2VuIGdhcyBmcm9tIHRoZSBhaXIsIGFkZGluZyBveHlnZW5cXCdzIHJlYWwgbWFzcyB0byB0aGUgc29saWQhJyxcbiAgfSxcbiAgbm9tZW5jbGF0dXJlOiB7XG4gICAgaWQ6ICdub21lbmNsYXR1cmUnLFxuICAgIHRhZzogJ01vZGVybiBDaGVtaXN0cnkgXHUyMDIyIE5hbWluZyBSdWxlcycsXG4gICAgdGl0bGU6ICdTeXN0ZW1hdGljIENoZW1pY2FsIE5vbWVuY2xhdHVyZScsXG4gICAgYm9keTogJ09sZCBhbGNoZW1pc3RzIHVzZWQgcG9ldGljLCBjb25mdXNpbmcgbmlja25hbWVzIGxpa2UgXCJPaWwgb2YgVml0cmlvbFwiIG9yIFwiU2FmZnJvbiBvZiBNYXJzXCIgdGhhdCBoaWQgd2hhdCBzdWJzdGFuY2VzIHdlcmUgYWN0dWFsbHkgbWFkZSBvZi4gTW9kZXJuIGNoZW1pc3RyeSByZXBsYWNlcyBuaWNrbmFtZXMgd2l0aCBjbGVhciBzeXN0ZW1hdGljIG5hbWVzIGJ1aWx0IGZyb20gdGhlIGVsZW1lbnRzIGluc2lkZSBlYWNoIGNvbXBvdW5kLicsXG4gICAgY2FsbG91dDogJ1lvdXIgVGFzazogTWF0Y2ggZWFjaCBvbGQgYWxjaGVtaWNhbCBuaWNrbmFtZSB0byBpdHMgY2xlYXIgbW9kZXJuIGNoZW1pY2FsIG5hbWUgdG8gdXBkYXRlIHRoZSBMYWJvcmF0b3J5IEpvdXJuYWwhJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBOT01FTkNMQVRVUkVfUFVaWkxFUzogTm9tZW5jbGF0dXJlUHV6emxlRGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ3B1enpsZV8xJyxcbiAgICB0aXRsZTogJ05vbWVuY2xhdHVyZSBXb3Jrc2hvcCBJOiBHYXNlcyAmIENhbHhlcycsXG4gICAgYWZ0ZXJFeHBlcmltZW50SW5kZXg6IDEsXG4gICAgcGFpcnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdveHlnZW4nLFxuICAgICAgICBhbGNoZW1pY2FsOiAnRGVwaGxvZ2lzdGljYXRlZCBBaXInLFxuICAgICAgICBtb2Rlcm46ICdPeHlnZW4nLFxuICAgICAgICBmb3JtdWxhOiAnT1x1MjA4MicsXG4gICAgICAgIGRlZmluaXRpb246ICdUaGUgcmVhY3RpdmUgZ2FzIGluIGFpciB0aGF0IGNvbWJpbmVzIHdpdGggbWV0YWxzIGFuZCBmdWVscyBkdXJpbmcgY29tYnVzdGlvbi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtZXJjdXJ5X294aWRlJyxcbiAgICAgICAgYWxjaGVtaWNhbDogJ0NhbHggb2YgTWVyY3VyeScsXG4gICAgICAgIG1vZGVybjogJ01lcmN1cnkoSUkpIE94aWRlJyxcbiAgICAgICAgZm9ybXVsYTogJ0hnTycsXG4gICAgICAgIGRlZmluaXRpb246ICdCcmlnaHQgcmVkIHBvd2RlciBmb3JtZWQgd2hlbiBsaXF1aWQgbWVyY3VyeSBib25kcyB3aXRoIG94eWdlbiBnYXMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2FyYm9uX2Rpb3hpZGUnLFxuICAgICAgICBhbGNoZW1pY2FsOiAnRml4ZWQgQWlyJyxcbiAgICAgICAgbW9kZXJuOiAnQ2FyYm9uIERpb3hpZGUnLFxuICAgICAgICBmb3JtdWxhOiAnQ09cdTIwODInLFxuICAgICAgICBkZWZpbml0aW9uOiAnSGVhdnkgZ2FzIHJlbGVhc2VkIGJ5IGJyZWF0aGluZywgZmVybWVudGF0aW9uLCBhbmQgYnVybmluZyBjaGFyY29hbC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdoeWRyb2dlbicsXG4gICAgICAgIGFsY2hlbWljYWw6ICdJbmZsYW1tYWJsZSBBaXInLFxuICAgICAgICBtb2Rlcm46ICdIeWRyb2dlbicsXG4gICAgICAgIGZvcm11bGE6ICdIXHUyMDgyJyxcbiAgICAgICAgZGVmaW5pdGlvbjogJ1RoZSBsaWdodGVzdCBlbGVtZW50OyBidXJucyBjbGVhbmx5IGluIG94eWdlbiB0byBmb3JtIHB1cmUgd2F0ZXIuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAncHV6emxlXzInLFxuICAgIHRpdGxlOiAnTm9tZW5jbGF0dXJlIFdvcmtzaG9wIElJOiBBY2lkcyAmIE94aWRlcycsXG4gICAgYWZ0ZXJFeHBlcmltZW50SW5kZXg6IDMsXG4gICAgcGFpcnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzdWxmdXJpY19hY2lkJyxcbiAgICAgICAgYWxjaGVtaWNhbDogJ09pbCBvZiBWaXRyaW9sJyxcbiAgICAgICAgbW9kZXJuOiAnU3VsZnVyaWMgQWNpZCcsXG4gICAgICAgIGZvcm11bGE6ICdIXHUyMDgyU09cdTIwODQnLFxuICAgICAgICBkZWZpbml0aW9uOiAnRGVuc2UsIHBvd2VyZnVsIGFjaWQgbWFkZSBmcm9tIHN1bGZ1ciwgb3h5Z2VuLCBhbmQgaHlkcm9nZW4uJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndGluX294aWRlJyxcbiAgICAgICAgYWxjaGVtaWNhbDogJ0Zsb3dlcnMgb2YgVGluJyxcbiAgICAgICAgbW9kZXJuOiAnVGluKElWKSBPeGlkZScsXG4gICAgICAgIGZvcm11bGE6ICdTbk9cdTIwODInLFxuICAgICAgICBkZWZpbml0aW9uOiAnV2hpdGUgbWluZXJhbCBwb3dkZXIgZm9ybWVkIHdoZW4gaGVhdGVkIHRpbiBjb21iaW5lcyB3aXRoIG94eWdlbi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdpcm9uX294aWRlJyxcbiAgICAgICAgYWxjaGVtaWNhbDogJ1NhZmZyb24gb2YgTWFycycsXG4gICAgICAgIG1vZGVybjogJ0lyb24oSUlJKSBPeGlkZScsXG4gICAgICAgIGZvcm11bGE6ICdGZVx1MjA4Mk9cdTIwODMnLFxuICAgICAgICBkZWZpbml0aW9uOiAnUnVzdC1yZWQgY29tcG91bmQgZm9ybWVkIHdoZW4gaXJvbiBib25kcyB3aXRoIG94eWdlbiBnYXMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYW1tb25pYScsXG4gICAgICAgIGFsY2hlbWljYWw6ICdTcGlyaXQgb2YgSGFydHNob3JuJyxcbiAgICAgICAgbW9kZXJuOiAnQW1tb25pYScsXG4gICAgICAgIGZvcm11bGE6ICdOSFx1MjA4MycsXG4gICAgICAgIGRlZmluaXRpb246ICdQdW5nZW50IGdhcyBtYWRlIG9mIG5pdHJvZ2VuIGFuZCBoeWRyb2dlbiwgaW1wb3J0YW50IGluIGNsZWFuaW5nIGFuZCBmZXJ0aWxpemVycy4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEFMTF9OT01FTkNMQVRVUkVfUEFJUlMgPSBOT01FTkNMQVRVUkVfUFVaWkxFUy5mbGF0TWFwKChwKSA9PiBwLnBhaXJzKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ2JyYXNzX2NsaW5rJ1xuICB8ICdicmFzc19yZW1vdmUnXG4gIHwgJ2dsYXNzX3NlYWwnXG4gIHwgJ2lnbml0ZSdcbiAgfCAnZ29sZGVuX2NoaW1lJ1xuICB8ICdwYWdlX3R1cm4nXG4gIHwgJ21hdGNoX29rJ1xuICB8ICdtYXRjaF9lcnInO1xuXG5jbGFzcyBMYWJBdWRpbyB7XG4gIHByaXZhdGUgbWFuYWdlcjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzYsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2JlbGxfamFyX2JhbGFuY2VfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZCh7XG4gICAgICBiZ21fbGFiOiAnYXNzZXRzL2F1ZGlvL2JnbV9sYWIubXAzJyxcbiAgICAgIGJyYXNzX2NsaW5rOiAnYXNzZXRzL2F1ZGlvL3NmeF9icmFzc19jbGluay53YXYnLFxuICAgICAgYnJhc3NfcmVtb3ZlOiAnYXNzZXRzL2F1ZGlvL3NmeF9icmFzc19yZW1vdmUud2F2JyxcbiAgICAgIGdsYXNzX3NlYWw6ICdhc3NldHMvYXVkaW8vc2Z4X2dsYXNzX3NlYWwud2F2JyxcbiAgICAgIGlnbml0ZTogJ2Fzc2V0cy9hdWRpby9zZnhfaWduaXRlLndhdicsXG4gICAgICBnb2xkZW5fY2hpbWU6ICdhc3NldHMvYXVkaW8vc2Z4X2dvbGRlbl9jaGltZS53YXYnLFxuICAgICAgcGFnZV90dXJuOiAnYXNzZXRzL2F1ZGlvL3NmeF9wYWdlX3R1cm4ud2F2JyxcbiAgICAgIG1hdGNoX29rOiAnYXNzZXRzL2F1ZGlvL3NmeF9tYXRjaF9vay53YXYnLFxuICAgICAgbWF0Y2hfZXJyOiAnYXNzZXRzL2F1ZGlvL3NmeF9tYXRjaF9lcnIud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtX2xhYicsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChrZXk6IFNmeEtleSwgaml0dGVyID0gMC4wNCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeChrZXksIHsgaml0dGVyIH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IGxhYkF1ZGlvID0gbmV3IExhYkF1ZGlvKCk7XG4iLCAiaW1wb3J0IHsgZGVsZXRlU3RhdGUsIGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgdHlwZSB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ2JlbGxfamFyX2JhbGFuY2Vfc2F2ZV92MSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBzY29yZTogMCxcbiAgY3VycmVudEV4cGVyaW1lbnRJbmRleDogMCxcbiAgY29tcGxldGVkRXhwZXJpbWVudHM6IFtdLFxuICB1bmxvY2tlZE5vbWVuY2xhdHVyZUlkczogW10sXG4gIHNlZW5Db25jZXB0SWRzOiBbXSxcbiAgY29tcGxldGVkUHV6emxlSWRzOiBbXSxcbn07XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkTGFiU2F2ZSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPiB8IG51bGw+KFNBVkVfS0VZLCBudWxsKTtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIH1cbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIHNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3LnNjb3JlKSA/IChyYXcuc2NvcmUgYXMgbnVtYmVyKSA6IDAsXG4gICAgY3VycmVudEV4cGVyaW1lbnRJbmRleDpcbiAgICAgIE51bWJlci5pc0Zpbml0ZShyYXcuY3VycmVudEV4cGVyaW1lbnRJbmRleCkgJiYgKHJhdy5jdXJyZW50RXhwZXJpbWVudEluZGV4IGFzIG51bWJlcikgPj0gMFxuICAgICAgICA/IE1hdGgubWluKDMsIHJhdy5jdXJyZW50RXhwZXJpbWVudEluZGV4IGFzIG51bWJlcilcbiAgICAgICAgOiAwLFxuICAgIGNvbXBsZXRlZEV4cGVyaW1lbnRzOiBBcnJheS5pc0FycmF5KHJhdy5jb21wbGV0ZWRFeHBlcmltZW50cykgPyByYXcuY29tcGxldGVkRXhwZXJpbWVudHMgOiBbXSxcbiAgICB1bmxvY2tlZE5vbWVuY2xhdHVyZUlkczogQXJyYXkuaXNBcnJheShyYXcudW5sb2NrZWROb21lbmNsYXR1cmVJZHMpXG4gICAgICA/IHJhdy51bmxvY2tlZE5vbWVuY2xhdHVyZUlkc1xuICAgICAgOiBbXSxcbiAgICBzZWVuQ29uY2VwdElkczogQXJyYXkuaXNBcnJheShyYXcuc2VlbkNvbmNlcHRJZHMpID8gcmF3LnNlZW5Db25jZXB0SWRzIDogW10sXG4gICAgY29tcGxldGVkUHV6emxlSWRzOiBBcnJheS5pc0FycmF5KHJhdy5jb21wbGV0ZWRQdXp6bGVJZHMpID8gcmF3LmNvbXBsZXRlZFB1enpsZUlkcyA6IFtdLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZUxhYlN0YXRlKGRhdGE6IFNhdmVEYXRhKTogUHJvbWlzZTx2b2lkPiB7XG4gIGF3YWl0IHNhdmVTdGF0ZShTQVZFX0tFWSwgZGF0YSk7XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBjbGVhckxhYlNhdmUoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGF3YWl0IGRlbGV0ZVN0YXRlKFNBVkVfS0VZKTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgdHlwZSB7IFNjYWxlVmlzdWFsU3RhdGUgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBFWFBFUklNRU5UUyB9IGZyb20gJy4uL2RhdGEnO1xuXG5pbnRlcmZhY2UgRHVzdE1vdGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgR2FzTW90ZSB7XG4gIGFuZ2xlOiBudW1iZXI7XG4gIHJhZGl1c1g6IG51bWJlcjtcbiAgaGVpZ2h0RnJhYzogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBib25kZWQ6IGJvb2xlYW47XG4gIGJvbmRUaHJlc2hvbGQ6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFNwYXJrUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIExhYlNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBiZ0ltYWdlPzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGdmeD86IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBnbG93R2Z4PzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGxlZnRQYW5MYWJlbD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHJpZ2h0UGFuTGFiZWw/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBkaWFsU3RhdHVzVGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgdmlzdWFsU3RhdGU6IFNjYWxlVmlzdWFsU3RhdGUgPSB7XG4gICAgZXhwZXJpbWVudDogRVhQRVJJTUVOVFNbMF0sXG4gICAgc3RlcDogJ3BsYWNlX2phcicsXG4gICAgamFyUGxhY2VkOiBmYWxzZSxcbiAgICBqYXJTZWFsZWQ6IGZhbHNlLFxuICAgIGlzQ29tYnVzdGluZzogZmFsc2UsXG4gICAgY29tYnVzdGlvblByb2dyZXNzOiAwLFxuICAgIGNvbWJ1c3RlZDogZmFsc2UsXG4gICAgbGVmdE1hc3NNZzogMCxcbiAgICByaWdodE1hc3NNZzogMCxcbiAgICB3ZWlnaHRzT25SaWdodFBhbjogW10sXG4gICAgaXNCYWxhbmNlZDogZmFsc2UsXG4gIH07XG5cbiAgLy8gUGh5c2ljcy1kYW1wZWQgYmFsYW5jZSBiZWFtIHN0YXRlXG4gIHByaXZhdGUgYmVhbUFuZ2xlID0gMDsgLy8gcmFkaWFucywgbmVnYXRpdmUgPSBsZWZ0IHBhbiBkb3duLCBwb3NpdGl2ZSA9IHJpZ2h0IHBhbiBkb3duXG4gIHByaXZhdGUgYmVhbVZlbG9jaXR5ID0gMDtcbiAgcHJpdmF0ZSBpZGxlVGltZSA9IDA7XG4gIHByaXZhdGUgZ29sZGVuR2xvd0FscGhhID0gMDtcbiAgcHJpdmF0ZSBqYXJEcm9wQW5pbSA9IDE7IC8vIDAgLT4gMSBkcm9wLWluIGFuaW1hdGlvblxuICBwcml2YXRlIGxlbnNBbHBoYSA9IDA7XG5cbiAgLy8gTGF5b3V0IG1ldHJpY3NcbiAgcHJpdmF0ZSBjZW50ZXJYID0gNjQwO1xuICBwcml2YXRlIHBsaW50aFkgPSA1MjA7XG4gIHByaXZhdGUgdW5pdFNjYWxlID0gMTtcbiAgcHJpdmF0ZSByaWdodFBhbkhpdFJlY3QgPSBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKDAsIDAsIDEyMCwgMTIwKTtcblxuICAvLyBBbWJpZW50ICYgcmVhY3Rpb24gcGFydGljbGVzXG4gIHByaXZhdGUgZHVzdE1vdGVzOiBEdXN0TW90ZVtdID0gW107XG4gIHByaXZhdGUgZ2FzTW90ZXM6IEdhc01vdGVbXSA9IFtdO1xuICBwcml2YXRlIHNwYXJrczogU3BhcmtQYXJ0aWNsZVtdID0gW107XG5cbiAgcHJpdmF0ZSBvblJlbW92ZVdlaWdodENhbGxiYWNrPzogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvblJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdMYWJTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0T25SZW1vdmVXZWlnaHQoY2I6ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLm9uUmVtb3ZlV2VpZ2h0Q2FsbGJhY2sgPSBjYjtcbiAgfVxuXG4gIHB1YmxpYyBzZXRWaXN1YWxTdGF0ZShuZXh0OiBTY2FsZVZpc3VhbFN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QganVzdFBsYWNlZEphciA9ICF0aGlzLnZpc3VhbFN0YXRlLmphclBsYWNlZCAmJiBuZXh0LmphclBsYWNlZDtcbiAgICBjb25zdCBleHBDaGFuZ2VkID0gdGhpcy52aXN1YWxTdGF0ZS5leHBlcmltZW50LmlkICE9PSBuZXh0LmV4cGVyaW1lbnQuaWQ7XG4gICAgdGhpcy52aXN1YWxTdGF0ZSA9IHtcbiAgICAgIC4uLm5leHQsXG4gICAgICB3ZWlnaHRzT25SaWdodFBhbjogWy4uLm5leHQud2VpZ2h0c09uUmlnaHRQYW5dLFxuICAgIH07XG4gICAgaWYgKGp1c3RQbGFjZWRKYXIpIHtcbiAgICAgIHRoaXMuamFyRHJvcEFuaW0gPSAwO1xuICAgIH1cbiAgICBpZiAoZXhwQ2hhbmdlZCkge1xuICAgICAgdGhpcy5pbml0R2FzTW90ZXMoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdiZ19sYWInKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCdiZ19sYWInLCAnYXNzZXRzL2JnX2xhYi5wbmcnKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuYmVhbUFuZ2xlID0gMDtcbiAgICB0aGlzLmJlYW1WZWxvY2l0eSA9IDA7XG4gICAgdGhpcy5pZGxlVGltZSA9IDA7XG4gICAgdGhpcy5nb2xkZW5HbG93QWxwaGEgPSAwO1xuICAgIHRoaXMuamFyRHJvcEFuaW0gPSAxO1xuICAgIHRoaXMubGVuc0FscGhhID0gMDtcbiAgICB0aGlzLnNwYXJrcyA9IFtdO1xuXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2JnX2xhYicpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5nZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMuZ2xvd0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMyk7XG5cbiAgICBjb25zdCBsYWJlbFN0eWxlOiBQaGFzZXIuVHlwZXMuR2FtZU9iamVjdHMuVGV4dC5UZXh0U3R5bGUgPSB7XG4gICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgIGNvbG9yOiAnI2Y2ZWRkOScsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMmQxOTBmY2MnLFxuICAgICAgcGFkZGluZzogeyB4OiA3LCB5OiAzIH0sXG4gICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgfTtcblxuICAgIHRoaXMubGVmdFBhbkxhYmVsID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywgbGFiZWxTdHlsZSkuc2V0T3JpZ2luKDAuNSwgMCkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy5yaWdodFBhbkxhYmVsID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywgbGFiZWxTdHlsZSkuc2V0T3JpZ2luKDAuNSwgMCkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy5kaWFsU3RhdHVzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyNmMmNmNjYnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMjQxMzBhZDgnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDcsIHk6IDMgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgIC5zZXREZXB0aCg1KTtcblxuICAgIHRoaXMuaW5pdER1c3RNb3RlcygpO1xuICAgIHRoaXMuaW5pdEdhc01vdGVzKCk7XG4gICAgdGhpcy5sYXlvdXRTY2VuZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICB0aGlzLm9uUmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXRTY2VuZShnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVIYW5kbGVyKTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoXG4gICAgICAgIHRoaXMudmlzdWFsU3RhdGUud2VpZ2h0c09uUmlnaHRQYW4ubGVuZ3RoID4gMCAmJlxuICAgICAgICB0aGlzLnJpZ2h0UGFuSGl0UmVjdC5jb250YWlucyhwb2ludGVyLngsIHBvaW50ZXIueSlcbiAgICAgICkge1xuICAgICAgICB0aGlzLm9uUmVtb3ZlV2VpZ2h0Q2FsbGJhY2s/LigpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5vblJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVIYW5kbGVyKTtcbiAgICAgICAgdGhpcy5vblJlc2l6ZUhhbmRsZXIgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGluaXREdXN0TW90ZXMoKTogdm9pZCB7XG4gICAgdGhpcy5kdXN0TW90ZXMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI0OyBpKyspIHtcbiAgICAgIHRoaXMuZHVzdE1vdGVzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB2eDogMC4wMDQgKyBNYXRoLnJhbmRvbSgpICogMC4wMDcsXG4gICAgICAgIHZ5OiAtMC4wMDMgKyBNYXRoLnJhbmRvbSgpICogMC4wMDYsXG4gICAgICAgIHI6IDEuNCArIE1hdGgucmFuZG9tKCkgKiAyLjIsXG4gICAgICAgIGFscGhhOiAwLjE4ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGluaXRHYXNNb3RlcygpOiB2b2lkIHtcbiAgICB0aGlzLmdhc01vdGVzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxODsgaSsrKSB7XG4gICAgICB0aGlzLmdhc01vdGVzLnB1c2goe1xuICAgICAgICBhbmdsZTogKGkgLyAxOCkgKiBNYXRoLlBJICogMiArIE1hdGgucmFuZG9tKCkgKiAwLjUsXG4gICAgICAgIHJhZGl1c1g6IDEwICsgTWF0aC5yYW5kb20oKSAqIDM0LFxuICAgICAgICBoZWlnaHRGcmFjOiAwLjE2ICsgTWF0aC5yYW5kb20oKSAqIDAuNzIsXG4gICAgICAgIHNwZWVkOiAwLjYgKyBNYXRoLnJhbmRvbSgpICogMC45LFxuICAgICAgICBib25kZWQ6IGZhbHNlLFxuICAgICAgICAvLyB+NjUlIG9mIG94eWdlbiBtb3RlcyBib25kIGR1cmluZyBjb21idXN0aW9uXG4gICAgICAgIGJvbmRUaHJlc2hvbGQ6IGkgPCAxMiA/IDAuMTUgKyAoaSAvIDEyKSAqIDAuNzggOiAyLjAsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxheW91dFNjZW5lKHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmJnSW1hZ2UpIHJldHVybjtcblxuICAgIC8vIENvdmVyIGJhY2tncm91bmQgY2xlYW5seSB3aGlsZSBhbGlnbmluZyB3b3JrYmVuY2ggbmVhciBib3R0b21cbiAgICBjb25zdCB0ZXhXID0gMjA0ODtcbiAgICBjb25zdCB0ZXhIID0gMTAyNDtcbiAgICBjb25zdCBjb3ZlclNjYWxlID0gTWF0aC5tYXgodyAvIHRleFcsIGggLyB0ZXhIKTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odyAqIDAuNSwgaCAqIDAuNSk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFNjYWxlKGNvdmVyU2NhbGUpO1xuXG4gICAgY29uc3QgaXNDb21wYWN0SCA9IGggPCA0ODA7XG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IHcgPCBoO1xuICAgIGNvbnN0IHRvcFJlc2VydmUgPSBpc0NvbXBhY3RIID8gNzYgOiBpc1BvcnRyYWl0ID8gMTk2IDogMTE0O1xuICAgIGNvbnN0IGJvdHRvbVJlc2VydmUgPSBpc0NvbXBhY3RIID8gOTYgOiBpc1BvcnRyYWl0ID8gMjU1IDogMTM2O1xuICAgIGNvbnN0IHVzYWJsZUggPSBNYXRoLm1heCgxODAsIGggLSB0b3BSZXNlcnZlIC0gYm90dG9tUmVzZXJ2ZSk7XG4gICAgY29uc3QgdXNhYmxlVyA9IE1hdGgubWF4KDI2MCwgdyAtIDI0KTtcblxuICAgIC8vIENhbm9uaWNhbCBzY2FsZSBmb290cHJpbnQ6IDUyMHcgeCAzNDVoXG4gICAgY29uc3Qgc1cgPSB1c2FibGVXIC8gNTIwO1xuICAgIGNvbnN0IHNIID0gdXNhYmxlSCAvIDM0NTtcbiAgICB0aGlzLnVuaXRTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKHNXLCBzSCksIDAuNDgsIDEuMjgpO1xuXG4gICAgdGhpcy5jZW50ZXJYID0gdyAqIDAuNTtcbiAgICAvLyBQbGFjZSBwbGludGggYmFzZSBuZWFyIHRoZSBib3R0b20gb2YgdGhlIHVzYWJsZSBwbGF5IHpvbmVcbiAgICB0aGlzLnBsaW50aFkgPSB0b3BSZXNlcnZlICsgdXNhYmxlSCAqIDAuOTQ7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHRTZWM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZHRTZWMsIDAuMDUpO1xuICAgIHRoaXMuaWRsZVRpbWUgKz0gZHQ7XG5cbiAgICAvLyBKYXIgcGxhY2VtZW50IGRyb3AtaW4gYW5pbWF0aW9uXG4gICAgaWYgKHRoaXMuamFyRHJvcEFuaW0gPCAxKSB7XG4gICAgICB0aGlzLmphckRyb3BBbmltID0gTWF0aC5taW4oMSwgdGhpcy5qYXJEcm9wQW5pbSArIGR0ICogMy40KTtcbiAgICB9XG5cbiAgICAvLyBNYWduaWZ5aW5nIGxlbnMgZmFkZSBpbi9vdXRcbiAgICBjb25zdCB0YXJnZXRMZW5zID0gdGhpcy52aXN1YWxTdGF0ZS5pc0NvbWJ1c3RpbmcgPyAxIDogMDtcbiAgICB0aGlzLmxlbnNBbHBoYSA9IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLmxlbnNBbHBoYSwgdGFyZ2V0TGVucywgTWF0aC5taW4oMSwgZHQgKiA2KSk7XG5cbiAgICAvLyBUYXJnZXQgYmVhbSBhbmdsZSBiYXNlZCBvbiBtYXNzIGRpZmZlcmVuY2VcbiAgICBjb25zdCBkaWZmID0gdGhpcy52aXN1YWxTdGF0ZS5yaWdodE1hc3NNZyAtIHRoaXMudmlzdWFsU3RhdGUubGVmdE1hc3NNZztcbiAgICBsZXQgdGFyZ2V0QW5nbGUgPSAwO1xuICAgIGlmICh0aGlzLnZpc3VhbFN0YXRlLmxlZnRNYXNzTWcgPT09IDAgJiYgdGhpcy52aXN1YWxTdGF0ZS5yaWdodE1hc3NNZyA9PT0gMCkge1xuICAgICAgLy8gR2VudGxlIGxpdmluZyBzd2F5IG9uIHRpdGxlIHNjcmVlbiBvciBlbXB0eSBzY2FsZVxuICAgICAgdGFyZ2V0QW5nbGUgPSBNYXRoLnNpbih0aGlzLmlkbGVUaW1lICogMS4xNSkgKiAwLjA0NTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gU21vb3RoIG5vbi1saW5lYXIgc2Vuc2l0aXZpdHk6IGV2ZW4gMSBtZyBnaXZlcyBhIHZpc2libGUgc2xpZ2h0IHRpbHQsIHNhdHVyYXRpbmcgYXQgXHUwMEIxMC4yNyByYWQgKH4xNS41IGRlZylcbiAgICAgIGNvbnN0IHNpZ24gPSBNYXRoLnNpZ24oZGlmZik7XG4gICAgICBjb25zdCBhYnNEaWZmID0gTWF0aC5hYnMoZGlmZik7XG4gICAgICBjb25zdCBtYWcgPVxuICAgICAgICBhYnNEaWZmID09PSAwXG4gICAgICAgICAgPyAwXG4gICAgICAgICAgOiBNYXRoLm1pbigwLjI3LCAwLjAxOCArIDAuMjUyICogKDEgLSBNYXRoLmV4cCgtYWJzRGlmZiAvIDY1MCkpKTtcbiAgICAgIHRhcmdldEFuZ2xlID0gc2lnbiAqIG1hZztcbiAgICB9XG5cbiAgICAvLyBTcHJpbmctZGFtcGVyIHBoeXNpY3MgZm9yIHJlYWxpc3RpYyBicmFzcyBiYWxhbmNlIG9zY2lsbGF0aW9uXG4gICAgY29uc3Qgc3RpZmZuZXNzID0gMjQ7XG4gICAgY29uc3QgZGFtcGluZyA9IDYuMjtcbiAgICBjb25zdCBhY2NlbCA9ICh0YXJnZXRBbmdsZSAtIHRoaXMuYmVhbUFuZ2xlKSAqIHN0aWZmbmVzcyAtIHRoaXMuYmVhbVZlbG9jaXR5ICogZGFtcGluZztcbiAgICB0aGlzLmJlYW1WZWxvY2l0eSArPSBhY2NlbCAqIGR0O1xuICAgIHRoaXMuYmVhbUFuZ2xlICs9IHRoaXMuYmVhbVZlbG9jaXR5ICogZHQ7XG5cbiAgICAvLyBHb2xkZW4gbmVlZGxlIGdsb3cgd2hlbiBwcmVjaXNlbHkgYmFsYW5jZWRcbiAgICBjb25zdCBzaG91bGRHbG93ID1cbiAgICAgIHRoaXMudmlzdWFsU3RhdGUuaXNCYWxhbmNlZCAmJlxuICAgICAgdGhpcy52aXN1YWxTdGF0ZS5sZWZ0TWFzc01nID4gMCAmJlxuICAgICAgTWF0aC5hYnModGhpcy5iZWFtQW5nbGUpIDwgMC4wMzU7XG4gICAgY29uc3QgdGFyZ2V0R2xvdyA9IHNob3VsZEdsb3cgPyAxIDogMDtcbiAgICB0aGlzLmdvbGRlbkdsb3dBbHBoYSA9IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLmdvbGRlbkdsb3dBbHBoYSwgdGFyZ2V0R2xvdywgTWF0aC5taW4oMSwgZHQgKiA1KSk7XG5cbiAgICAvLyBTcGF3biBnb2xkZW4gY2VsZWJyYXRpb24gc3BhcmtsZXMgYXJvdW5kIG5lZWRsZSB0aXAgd2hlbiBnbG93aW5nXG4gICAgaWYgKHRoaXMuZ29sZGVuR2xvd0FscGhhID4gMC42NSAmJiBNYXRoLnJhbmRvbSgpIDwgZHQgKiAxMSkge1xuICAgICAgY29uc3QgcyA9IHRoaXMudW5pdFNjYWxlO1xuICAgICAgY29uc3QgdGlwWCA9IHRoaXMuY2VudGVyWDtcbiAgICAgIGNvbnN0IHRpcFkgPSB0aGlzLnBsaW50aFkgLSAyNjggKiBzO1xuICAgICAgdGhpcy5zcGFya3MucHVzaCh7XG4gICAgICAgIHg6IHRpcFggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyNiAqIHMsXG4gICAgICAgIHk6IHRpcFkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxOCAqIHMsXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyMCAqIHMsXG4gICAgICAgIHZ5OiAtKDE0ICsgTWF0aC5yYW5kb20oKSAqIDI0KSAqIHMsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuNjUgKyBNYXRoLnJhbmRvbSgpICogMC40NSxcbiAgICAgICAgY29sb3I6IDB4ZmZlNDg0LFxuICAgICAgICBzaXplOiAoMiArIE1hdGgucmFuZG9tKCkgKiAyLjIpICogcyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBhbWJpZW50IGR1c3QgbW90ZXNcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5kdXN0TW90ZXMpIHtcbiAgICAgIG0ueCArPSBtLnZ4ICogZHQ7XG4gICAgICBtLnkgKz0gKG0udnkgKyBNYXRoLnNpbih0aGlzLmlkbGVUaW1lICsgbS5waGFzZSkgKiAwLjAwMikgKiBkdDtcbiAgICAgIGlmIChtLnggPiAxLjA1KSBtLnggPSAtMC4wNTtcbiAgICAgIGlmIChtLnkgPCAtMC4wNSkgbS55ID0gMS4wNTtcbiAgICAgIGlmIChtLnkgPiAxLjA1KSBtLnkgPSAtMC4wNTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgc3BhcmtzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5zcGFya3NbaV07XG4gICAgICBwLmxpZmUgKz0gZHQ7XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMuc3BhcmtzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlclNjZW5lKCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGRlbHRhIC8gMTAwMCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclNjZW5lKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmdmeDtcbiAgICBjb25zdCBnZyA9IHRoaXMuZ2xvd0dmeDtcbiAgICBpZiAoIWcgfHwgIWdnKSByZXR1cm47XG5cbiAgICBnLmNsZWFyKCk7XG4gICAgZ2cuY2xlYXIoKTtcblxuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBzID0gdGhpcy51bml0U2NhbGU7XG4gICAgY29uc3QgY3ggPSB0aGlzLmNlbnRlclg7XG4gICAgY29uc3QgcHkgPSB0aGlzLnBsaW50aFk7XG5cbiAgICAvLyAxLiBBbWJpZW50IHN1bmxpdCBkdXN0IG1vdGVzXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMuZHVzdE1vdGVzKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNiArIDAuNCAqIE1hdGguc2luKHRoaXMuaWRsZVRpbWUgKiAxLjggKyBtLnBoYXNlKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZlZmMyLCBtLmFscGhhICogcHVsc2UpO1xuICAgICAgZy5maWxsQ2lyY2xlKG0ueCAqIHcsIG0ueSAqIGgsIG0ucik7XG4gICAgfVxuXG4gICAgLy8gMi4gU29mdCB3b3JrYmVuY2ggc2hhZG93IHVuZGVyIHBsaW50aFxuICAgIGcuZmlsbFN0eWxlKDB4MTYwYTA0LCAwLjQ4KTtcbiAgICBnLmZpbGxFbGxpcHNlKGN4LCBweSArIDYgKiBzLCAyNjAgKiBzLCAyNiAqIHMpO1xuXG4gICAgLy8gMy4gTWFob2dhbnkgJiBCcmFzcyBQbGludGggQmFzZVxuICAgIHRoaXMuZHJhd1BsaW50aChnLCBjeCwgcHksIHMpO1xuXG4gICAgLy8gNC4gQ2VudHJhbCBCcmFzcyBDb2x1bW4gJiBDYWxpYnJhdGlvbiBEaWFsIEFyY1xuICAgIGNvbnN0IHBpdm90WSA9IHB5IC0gMjI2ICogcztcbiAgICB0aGlzLmRyYXdDb2x1bW5BbmREaWFsKGcsIGdnLCBjeCwgcHksIHBpdm90WSwgcyk7XG5cbiAgICAvLyA1LiBQaXZvdGluZyBCcmFzcyBCYWxhbmNlIEJlYW0gJiBOZWVkbGVcbiAgICBjb25zdCBoYWxmQmVhbSA9IDE2NiAqIHM7XG4gICAgY29uc3QgY29zQSA9IE1hdGguY29zKHRoaXMuYmVhbUFuZ2xlKTtcbiAgICBjb25zdCBzaW5BID0gTWF0aC5zaW4odGhpcy5iZWFtQW5nbGUpO1xuICAgIGNvbnN0IGxlZnRUaXBYID0gY3ggLSBoYWxmQmVhbSAqIGNvc0E7XG4gICAgY29uc3QgbGVmdFRpcFkgPSBwaXZvdFkgLSBoYWxmQmVhbSAqIHNpbkE7XG4gICAgY29uc3QgcmlnaHRUaXBYID0gY3ggKyBoYWxmQmVhbSAqIGNvc0E7XG4gICAgY29uc3QgcmlnaHRUaXBZID0gcGl2b3RZICsgaGFsZkJlYW0gKiBzaW5BO1xuXG4gICAgdGhpcy5kcmF3QmFsYW5jZUJlYW1BbmROZWVkbGUoZywgZ2csIGN4LCBwaXZvdFksIGhhbGZCZWFtLCBzKTtcblxuICAgIC8vIDYuIExlZnQgUGFuIChTYW1wbGUgKyBUcmFuc2x1Y2VudCBHbGFzcyBCZWxsIEphcilcbiAgICBjb25zdCBjaGFpbkxlbiA9IDExOCAqIHM7XG4gICAgY29uc3QgbGVmdFBhblkgPSBsZWZ0VGlwWSArIGNoYWluTGVuO1xuICAgIGNvbnN0IHJpZ2h0UGFuWSA9IHJpZ2h0VGlwWSArIGNoYWluTGVuO1xuXG4gICAgdGhpcy5kcmF3QnJhc3NQYW4oZywgbGVmdFRpcFgsIGxlZnRUaXBZLCBsZWZ0UGFuWSwgcyk7XG4gICAgdGhpcy5kcmF3TGVmdFBhbkNvbnRlbnRzKGcsIGdnLCBsZWZ0VGlwWCwgbGVmdFBhblksIHMpO1xuXG4gICAgLy8gNy4gUmlnaHQgUGFuIChCcmFzcyBDb3VudGVyd2VpZ2h0cylcbiAgICB0aGlzLmRyYXdCcmFzc1BhbihnLCByaWdodFRpcFgsIHJpZ2h0VGlwWSwgcmlnaHRQYW5ZLCBzKTtcbiAgICB0aGlzLmRyYXdSaWdodFBhbldlaWdodHMoZywgcmlnaHRUaXBYLCByaWdodFBhblksIHMpO1xuXG4gICAgLy8gVXBkYXRlIGNsaWNrYWJsZSBoaXQgcmVjdCBmb3IgcmlnaHQgcGFuIHdlaWdodCByZW1vdmFsXG4gICAgdGhpcy5yaWdodFBhbkhpdFJlY3Quc2V0VG8oXG4gICAgICByaWdodFRpcFggLSA3NSAqIHMsXG4gICAgICByaWdodFBhblkgLSA5NSAqIHMsXG4gICAgICAxNTAgKiBzLFxuICAgICAgMTE1ICogc1xuICAgICk7XG5cbiAgICAvLyA4LiBNYWduaWZ5aW5nIExlbnMgJiBHb2xkZW4gU3VuYmVhbSBkdXJpbmcgY29tYnVzdGlvblxuICAgIGlmICh0aGlzLmxlbnNBbHBoYSA+IDAuMDIpIHtcbiAgICAgIHRoaXMuZHJhd01hZ25pZnlpbmdMZW5zKGcsIGdnLCBsZWZ0VGlwWCwgbGVmdFBhblksIHMpO1xuICAgIH1cblxuICAgIC8vIDkuIFNwYXJrIHBhcnRpY2xlc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnNwYXJrcykge1xuICAgICAgY29uc3QgYSA9IDEgLSBwLmxpZmUgLyBwLm1heExpZmU7XG4gICAgICBnZy5maWxsU3R5bGUocC5jb2xvciwgYSk7XG4gICAgICBnZy5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnNpemUgKiBhKTtcbiAgICB9XG5cbiAgICAvLyAxMC4gQ3Jpc3AgZmxvYXRpbmcgcGFuIGxhYmVscyAmIGNhbGlicmF0aW9uIHN0YXR1c1xuICAgIHRoaXMudXBkYXRlTGFiZWxzKGN4LCBwaXZvdFksIGxlZnRUaXBYLCBsZWZ0UGFuWSwgcmlnaHRUaXBYLCByaWdodFBhblksIHMpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGxpbnRoKGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcywgY3g6IG51bWJlciwgcHk6IG51bWJlciwgczogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gQnJhc3MgbGV2ZWxpbmcgZmVldFxuICAgIGcuZmlsbFN0eWxlKDB4OWI2ZDFlLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChjeCAtIDEwOCAqIHMsIHB5IC0gNCAqIHMsIDIyICogcywgMTAgKiBzLCA0ICogcyk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoY3ggKyA4NiAqIHMsIHB5IC0gNCAqIHMsIDIyICogcywgMTAgKiBzLCA0ICogcyk7XG5cbiAgICAvLyBMb3dlciBtYWhvZ2FueSB0aWVyXG4gICAgZy5maWxsU3R5bGUoMHg0YTI3MTYsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGN4IC0gMTE4ICogcywgcHkgLSAyNCAqIHMsIDIzNiAqIHMsIDIyICogcywgNSAqIHMpO1xuICAgIGcubGluZVN0eWxlKDIgKiBzLCAweDI2MTIwOSwgMSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChjeCAtIDExOCAqIHMsIHB5IC0gMjQgKiBzLCAyMzYgKiBzLCAyMiAqIHMsIDUgKiBzKTtcblxuICAgIC8vIEJyYXNzIHRyaW0gaW5sYXlcbiAgICBnLmZpbGxTdHlsZSgweGQ4YTg0NiwgMSk7XG4gICAgZy5maWxsUmVjdChjeCAtIDEwOCAqIHMsIHB5IC0gMTUgKiBzLCAyMTYgKiBzLCAzICogcyk7XG5cbiAgICAvLyBVcHBlciBzdGVwcGVkIHBsaW50aFxuICAgIGcuZmlsbFN0eWxlKDB4NWMzMjFkLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChjeCAtIDkyICogcywgcHkgLSAzOCAqIHMsIDE4NCAqIHMsIDE2ICogcywgNCAqIHMpO1xuICAgIGcubGluZVN0eWxlKDEuOCAqIHMsIDB4MjYxMjA5LCAxKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gOTIgKiBzLCBweSAtIDM4ICogcywgMTg0ICogcywgMTYgKiBzLCA0ICogcyk7XG5cbiAgICAvLyBCcmFzcyBwZWRlc3RhbCBjb2xsYXJcbiAgICBnLmZpbGxTdHlsZSgweGM5OTYzNiwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoY3ggLSAzMiAqIHMsIHB5IC0gNTAgKiBzLCA2NCAqIHMsIDE0ICogcywgNSAqIHMpO1xuICAgIGcuZmlsbFN0eWxlKDB4ZjJkNTdjLCAwLjc1KTtcbiAgICBnLmZpbGxSZWN0KGN4IC0gMjQgKiBzLCBweSAtIDQ3ICogcywgMTIgKiBzLCA4ICogcyk7XG4gICAgZy5saW5lU3R5bGUoMS42ICogcywgMHg2YjQ3MTAsIDEpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSAzMiAqIHMsIHB5IC0gNTAgKiBzLCA2NCAqIHMsIDE0ICogcywgNSAqIHMpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q29sdW1uQW5kRGlhbChcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgZ2c6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICBjeDogbnVtYmVyLFxuICAgIHB5OiBudW1iZXIsXG4gICAgcGl2b3RZOiBudW1iZXIsXG4gICAgczogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIC8vIFRhcGVyZWQgYnJhc3MgY29sdW1uXG4gICAgZy5maWxsU3R5bGUoMHhiODg0MjcsIDEpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8oY3ggLSAxNiAqIHMsIHB5IC0gNTAgKiBzKTtcbiAgICBnLmxpbmVUbyhjeCArIDE2ICogcywgcHkgLSA1MCAqIHMpO1xuICAgIGcubGluZVRvKGN4ICsgOSAqIHMsIHBpdm90WSArIDEwICogcyk7XG4gICAgZy5saW5lVG8oY3ggLSA5ICogcywgcGl2b3RZICsgMTAgKiBzKTtcbiAgICBnLmNsb3NlUGF0aCgpO1xuICAgIGcuZmlsbFBhdGgoKTtcblxuICAgIC8vIFNwZWN1bGFyIGhpZ2hsaWdodCBzdHJpcCBvbiBicmFzcyBwaWxsYXJcbiAgICBnLmZpbGxTdHlsZSgweGY1ZGM4OCwgMC43Mik7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhjeCAtIDkgKiBzLCBweSAtIDUyICogcyk7XG4gICAgZy5saW5lVG8oY3ggLSAyICogcywgcHkgLSA1MiAqIHMpO1xuICAgIGcubGluZVRvKGN4IC0gMSAqIHMsIHBpdm90WSArIDEyICogcyk7XG4gICAgZy5saW5lVG8oY3ggLSA1ICogcywgcGl2b3RZICsgMTIgKiBzKTtcbiAgICBnLmNsb3NlUGF0aCgpO1xuICAgIGcuZmlsbFBhdGgoKTtcblxuICAgIC8vIENvbHVtbiBvdXRsaW5lXG4gICAgZy5saW5lU3R5bGUoMS42ICogcywgMHg1YzNjMGMsIDEpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8oY3ggLSAxNiAqIHMsIHB5IC0gNTAgKiBzKTtcbiAgICBnLmxpbmVUbyhjeCAtIDkgKiBzLCBwaXZvdFkgKyAxMCAqIHMpO1xuICAgIGcubW92ZVRvKGN4ICsgMTYgKiBzLCBweSAtIDUwICogcyk7XG4gICAgZy5saW5lVG8oY3ggKyA5ICogcywgcGl2b3RZICsgMTAgKiBzKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIERlY29yYXRpdmUgbWlkLWNvbHVtbiBicmFzcyByaW5nXG4gICAgZy5maWxsU3R5bGUoMHhkY2E5NDQsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGN4IC0gMTYgKiBzLCBweSAtIDEyMiAqIHMsIDMyICogcywgMTAgKiBzLCA0ICogcyk7XG4gICAgZy5saW5lU3R5bGUoMS40ICogcywgMHg1YzNjMGMsIDEpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSAxNiAqIHMsIHB5IC0gMTIyICogcywgMzIgKiBzLCAxMCAqIHMsIDQgKiBzKTtcblxuICAgIC8vIENhbGlicmF0aW9uIERpYWwgQXJjIGFib3ZlIHBpdm90XG4gICAgY29uc3QgZGlhbFJhZGl1cyA9IDU2ICogcztcbiAgICBjb25zdCBkaWFsU3RhcnQgPSAtTWF0aC5QSSAqIDAuNzQ7XG4gICAgY29uc3QgZGlhbEVuZCA9IC1NYXRoLlBJICogMC4yNjtcblxuICAgIC8vIEl2b3J5IGRpYWwgcGxhdGUgYXJjXG4gICAgZy5saW5lU3R5bGUoMTYgKiBzLCAweGYzZThjZSwgMSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLmFyYyhjeCwgcGl2b3RZLCBkaWFsUmFkaXVzLCBkaWFsU3RhcnQsIGRpYWxFbmQsIGZhbHNlKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIEJyYXNzIGJlemVsIGJvcmRlciBvbiBkaWFsXG4gICAgZy5saW5lU3R5bGUoMi41ICogcywgMHg3ZDU2MTUsIDEpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5hcmMoY3gsIHBpdm90WSwgZGlhbFJhZGl1cyArIDggKiBzLCBkaWFsU3RhcnQgLSAwLjAzLCBkaWFsRW5kICsgMC4wMywgZmFsc2UpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5hcmMoY3gsIHBpdm90WSwgZGlhbFJhZGl1cyAtIDggKiBzLCBkaWFsU3RhcnQgLSAwLjAzLCBkaWFsRW5kICsgMC4wMywgZmFsc2UpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gR3JhZHVhdGlvbiB0aWNrc1xuICAgIGZvciAobGV0IGkgPSAtNjsgaSA8PSA2OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IC1NYXRoLlBJICogMC41ICsgaSAqIDAuMTE7XG4gICAgICBjb25zdCBpbm5lclIgPSBpID09PSAwID8gZGlhbFJhZGl1cyAtIDggKiBzIDogZGlhbFJhZGl1cyAtIDQgKiBzO1xuICAgICAgY29uc3Qgb3V0ZXJSID0gZGlhbFJhZGl1cyArIDcgKiBzO1xuICAgICAgZy5saW5lU3R5bGUoaSA9PT0gMCA/IDIuNSAqIHMgOiAxLjMgKiBzLCBpID09PSAwID8gMHhiODdlMTQgOiAweDNiMjQxNiwgMSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oY3ggKyBNYXRoLmNvcyhhbmcpICogaW5uZXJSLCBwaXZvdFkgKyBNYXRoLnNpbihhbmcpICogaW5uZXJSKTtcbiAgICAgIGcubGluZVRvKGN4ICsgTWF0aC5jb3MoYW5nKSAqIG91dGVyUiwgcGl2b3RZICsgTWF0aC5zaW4oYW5nKSAqIG91dGVyUik7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyBHb2xkZW4gaGFsbyBhdCAwLW1hcmsgd2hlbiBiYWxhbmNlZFxuICAgIGlmICh0aGlzLmdvbGRlbkdsb3dBbHBoYSA+IDAuMDMpIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC44NSArIDAuMTUgKiBNYXRoLnNpbih0aGlzLmlkbGVUaW1lICogNi41KTtcbiAgICAgIGNvbnN0IGd4ID0gY3g7XG4gICAgICBjb25zdCBneSA9IHBpdm90WSAtIGRpYWxSYWRpdXM7XG4gICAgICBnZy5maWxsU3R5bGUoMHhmZmRlNmEsIDAuMjIgKiB0aGlzLmdvbGRlbkdsb3dBbHBoYSAqIHB1bHNlKTtcbiAgICAgIGdnLmZpbGxDaXJjbGUoZ3gsIGd5LCAzMiAqIHMpO1xuICAgICAgZ2cuZmlsbFN0eWxlKDB4ZmZmMGE2LCAwLjM1ICogdGhpcy5nb2xkZW5HbG93QWxwaGEgKiBwdWxzZSk7XG4gICAgICBnZy5maWxsQ2lyY2xlKGd4LCBneSwgMTggKiBzKTtcbiAgICB9XG5cbiAgICAvLyBGdWxjcnVtIGZvcmsgYnJhY2tldFxuICAgIGcuZmlsbFN0eWxlKDB4Yzg5NTM0LCAxKTtcbiAgICBnLmZpbGxUcmlhbmdsZShcbiAgICAgIGN4IC0gMTQgKiBzLFxuICAgICAgcGl2b3RZICsgMTIgKiBzLFxuICAgICAgY3ggKyAxNCAqIHMsXG4gICAgICBwaXZvdFkgKyAxMiAqIHMsXG4gICAgICBjeCxcbiAgICAgIHBpdm90WSAtIDQgKiBzXG4gICAgKTtcbiAgICBnLmxpbmVTdHlsZSgxLjYgKiBzLCAweDVjM2MwYywgMSk7XG4gICAgZy5zdHJva2VUcmlhbmdsZShcbiAgICAgIGN4IC0gMTQgKiBzLFxuICAgICAgcGl2b3RZICsgMTIgKiBzLFxuICAgICAgY3ggKyAxNCAqIHMsXG4gICAgICBwaXZvdFkgKyAxMiAqIHMsXG4gICAgICBjeCxcbiAgICAgIHBpdm90WSAtIDQgKiBzXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JhbGFuY2VCZWFtQW5kTmVlZGxlKFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICBnZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIGN4OiBudW1iZXIsXG4gICAgcGl2b3RZOiBudW1iZXIsXG4gICAgaGFsZkJlYW06IG51bWJlcixcbiAgICBzOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY29zQSA9IE1hdGguY29zKHRoaXMuYmVhbUFuZ2xlKTtcbiAgICBjb25zdCBzaW5BID0gTWF0aC5zaW4odGhpcy5iZWFtQW5nbGUpO1xuICAgIGNvbnN0IHJvdCA9IChseDogbnVtYmVyLCBseTogbnVtYmVyKTogW251bWJlciwgbnVtYmVyXSA9PiBbXG4gICAgICBjeCArIGx4ICogY29zQSAtIGx5ICogc2luQSxcbiAgICAgIHBpdm90WSArIGx4ICogc2luQSArIGx5ICogY29zQSxcbiAgICBdO1xuXG4gICAgLy8gVGFwZXJlZCBicmFzcyBiYWxhbmNlIGJlYW0gcG9seWdvblxuICAgIGNvbnN0IHB0cyA9IFtcbiAgICAgIHJvdCgtaGFsZkJlYW0sIC00ICogcyksXG4gICAgICByb3QoLTE2ICogcywgLTEwICogcyksXG4gICAgICByb3QoMTYgKiBzLCAtMTAgKiBzKSxcbiAgICAgIHJvdChoYWxmQmVhbSwgLTQgKiBzKSxcbiAgICAgIHJvdChoYWxmQmVhbSwgNCAqIHMpLFxuICAgICAgcm90KDE2ICogcywgOSAqIHMpLFxuICAgICAgcm90KC0xNiAqIHMsIDkgKiBzKSxcbiAgICAgIHJvdCgtaGFsZkJlYW0sIDQgKiBzKSxcbiAgICBdO1xuXG4gICAgZy5maWxsU3R5bGUoMHhkNWEyM2UsIDEpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8ocHRzWzBdWzBdLCBwdHNbMF1bMV0pO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgcHRzLmxlbmd0aDsgaSsrKSBnLmxpbmVUbyhwdHNbaV1bMF0sIHB0c1tpXVsxXSk7XG4gICAgZy5jbG9zZVBhdGgoKTtcbiAgICBnLmZpbGxQYXRoKCk7XG5cbiAgICAvLyBUb3AgZWRnZSBnb2xkZW4gc3BlY3VsYXIgaGlnaGxpZ2h0XG4gICAgY29uc3QgaGwxID0gcm90KC1oYWxmQmVhbSArIDYgKiBzLCAtMyAqIHMpO1xuICAgIGNvbnN0IGhsMiA9IHJvdChoYWxmQmVhbSAtIDYgKiBzLCAtMyAqIHMpO1xuICAgIGcubGluZVN0eWxlKDIuNCAqIHMsIDB4ZjhlMzk2LCAwLjg1KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKGhsMVswXSwgaGwxWzFdKTtcbiAgICBnLmxpbmVUbyhobDJbMF0sIGhsMlsxXSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBCZWFtIG91dGxpbmVcbiAgICBnLmxpbmVTdHlsZSgxLjggKiBzLCAweDVjM2MwYywgMSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhwdHNbMF1bMF0sIHB0c1swXVsxXSk7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCBwdHMubGVuZ3RoOyBpKyspIGcubGluZVRvKHB0c1tpXVswXSwgcHRzW2ldWzFdKTtcbiAgICBnLmNsb3NlUGF0aCgpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gRW5kIGhvb2sgcmluZ3NcbiAgICBjb25zdCBbbHgsIGx5XSA9IHJvdCgtaGFsZkJlYW0sIDApO1xuICAgIGNvbnN0IFtyeCwgcnldID0gcm90KGhhbGZCZWFtLCAwKTtcbiAgICBnLmZpbGxTdHlsZSgweGYyY2Y2NiwgMSk7XG4gICAgZy5maWxsQ2lyY2xlKGx4LCBseSwgNS41ICogcyk7XG4gICAgZy5maWxsQ2lyY2xlKHJ4LCByeSwgNS41ICogcyk7XG4gICAgZy5saW5lU3R5bGUoMS41ICogcywgMHg1YzNjMGMsIDEpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKGx4LCBseSwgNS41ICogcyk7XG4gICAgZy5zdHJva2VDaXJjbGUocngsIHJ5LCA1LjUgKiBzKTtcblxuICAgIC8vIFByZWNpc2lvbiBJbmRpY2F0b3IgTmVlZGxlIHBvaW50aW5nIHVwIGZyb20gY2VudGVyIG9mIGJlYW1cbiAgICBjb25zdCBuZWVkbGVMZW4gPSA2MiAqIHM7XG4gICAgY29uc3QgbkJhc2VMID0gcm90KC00ICogcywgLTYgKiBzKTtcbiAgICBjb25zdCBuQmFzZVIgPSByb3QoNCAqIHMsIC02ICogcyk7XG4gICAgY29uc3QgblRpcCA9IHJvdCgwLCAtbmVlZGxlTGVuKTtcblxuICAgIC8vIEdvbGRlbiBnbG93IGFsb25nIHRoZSBuZWVkbGUgd2hlbiBwcmVjaXNlbHkgYmFsYW5jZWQhXG4gICAgaWYgKHRoaXMuZ29sZGVuR2xvd0FscGhhID4gMC4wMykge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjg1ICsgMC4xNSAqIE1hdGguc2luKHRoaXMuaWRsZVRpbWUgKiA3KTtcbiAgICAgIGdnLmxpbmVTdHlsZSgxMSAqIHMsIDB4ZmZkNzVlLCAwLjM1ICogdGhpcy5nb2xkZW5HbG93QWxwaGEgKiBwdWxzZSk7XG4gICAgICBnZy5iZWdpblBhdGgoKTtcbiAgICAgIGdnLm1vdmVUbyhjeCwgcGl2b3RZIC0gNiAqIHMpO1xuICAgICAgZ2cubGluZVRvKG5UaXBbMF0sIG5UaXBbMV0pO1xuICAgICAgZ2cuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICBnZy5maWxsU3R5bGUoMHhmZmY1YmUsIDAuODUgKiB0aGlzLmdvbGRlbkdsb3dBbHBoYSAqIHB1bHNlKTtcbiAgICAgIGdnLmZpbGxDaXJjbGUoblRpcFswXSwgblRpcFsxXSwgNyAqIHMpO1xuICAgIH1cblxuICAgIGNvbnN0IG5lZWRsZUNvbG9yID0gdGhpcy5nb2xkZW5HbG93QWxwaGEgPiAwLjQgPyAweGZmZTQ3OCA6IDB4ZGJhNzQyO1xuICAgIGcuZmlsbFN0eWxlKG5lZWRsZUNvbG9yLCAxKTtcbiAgICBnLmZpbGxUcmlhbmdsZShuQmFzZUxbMF0sIG5CYXNlTFsxXSwgbkJhc2VSWzBdLCBuQmFzZVJbMV0sIG5UaXBbMF0sIG5UaXBbMV0pO1xuICAgIGcubGluZVN0eWxlKDEuMyAqIHMsIDB4NWMzYzBjLCAxKTtcbiAgICBnLnN0cm9rZVRyaWFuZ2xlKG5CYXNlTFswXSwgbkJhc2VMWzFdLCBuQmFzZVJbMF0sIG5CYXNlUlsxXSwgblRpcFswXSwgblRpcFsxXSk7XG5cbiAgICAvLyBDZW50cmFsIGJyYXNzIHBpdm90IG1lZGFsbGlvblxuICAgIGcuZmlsbFN0eWxlKDB4ZjJjZjY2LCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoY3gsIHBpdm90WSwgOC41ICogcyk7XG4gICAgZy5saW5lU3R5bGUoMiAqIHMsIDB4NWMzYzBjLCAxKTtcbiAgICBnLnN0cm9rZUNpcmNsZShjeCwgcGl2b3RZLCA4LjUgKiBzKTtcbiAgICBnLmZpbGxTdHlsZSgweDVjM2MwYywgMSk7XG4gICAgZy5maWxsQ2lyY2xlKGN4LCBwaXZvdFksIDIuNSAqIHMpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QnJhc3NQYW4oXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIGhvb2tYOiBudW1iZXIsXG4gICAgaG9va1k6IG51bWJlcixcbiAgICBwYW5ZOiBudW1iZXIsXG4gICAgczogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHBhbkhhbGZXID0gNTggKiBzO1xuXG4gICAgLy8gMyB0YXV0IGJyYXNzIHN1c3BlbnNpb24gY2hhaW5zXG4gICAgZy5saW5lU3R5bGUoMS44ICogcywgMHg5YzZlMWYsIDAuOTIpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8oaG9va1gsIGhvb2tZICsgNSAqIHMpO1xuICAgIGcubGluZVRvKGhvb2tYIC0gcGFuSGFsZlcgKyA2ICogcywgcGFuWSk7XG4gICAgZy5tb3ZlVG8oaG9va1gsIGhvb2tZICsgNSAqIHMpO1xuICAgIGcubGluZVRvKGhvb2tYICsgcGFuSGFsZlcgLSA2ICogcywgcGFuWSk7XG4gICAgZy5tb3ZlVG8oaG9va1gsIGhvb2tZICsgNSAqIHMpO1xuICAgIGcubGluZVRvKGhvb2tYLCBwYW5ZICsgMiAqIHMpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gQ3VydmVkIGJyYXNzIHdlaWdoaW5nIGRpc2hcbiAgICBnLmZpbGxTdHlsZSgweGM5OTYzNiwgMSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhob29rWCAtIHBhbkhhbGZXLCBwYW5ZKTtcbiAgICBnLmxpbmVUbyhob29rWCArIHBhbkhhbGZXLCBwYW5ZKTtcbiAgICBnLmxpbmVUbyhob29rWCArIHBhbkhhbGZXICogMC43MiwgcGFuWSArIDEzICogcyk7XG4gICAgZy5saW5lVG8oaG9va1ggLSBwYW5IYWxmVyAqIDAuNzIsIHBhblkgKyAxMyAqIHMpO1xuICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgZy5maWxsUGF0aCgpO1xuXG4gICAgLy8gUGFuIHRvcCByaW0gaGlnaGxpZ2h0XG4gICAgZy5maWxsU3R5bGUoMHhmNGQ4N2MsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGhvb2tYIC0gcGFuSGFsZlcgLSAzICogcywgcGFuWSAtIDMgKiBzLCAocGFuSGFsZlcgKyAzICogcykgKiAyLCA2ICogcywgMyAqIHMpO1xuXG4gICAgZy5saW5lU3R5bGUoMS42ICogcywgMHg1YzNjMGMsIDEpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoXG4gICAgICBob29rWCAtIHBhbkhhbGZXIC0gMyAqIHMsXG4gICAgICBwYW5ZIC0gMyAqIHMsXG4gICAgICAocGFuSGFsZlcgKyAzICogcykgKiAyLFxuICAgICAgNiAqIHMsXG4gICAgICAzICogc1xuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdMZWZ0UGFuQ29udGVudHMoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIGdnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgcGFuWDogbnVtYmVyLFxuICAgIHBhblk6IG51bWJlcixcbiAgICBzOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgc3QgPSB0aGlzLnZpc3VhbFN0YXRlO1xuICAgIGlmICghc3QuamFyUGxhY2VkKSByZXR1cm47XG5cbiAgICBjb25zdCBkcm9wT2Zmc2V0ID0gKDEgLSBQaGFzZXIuTWF0aC5FYXNpbmcuQmFjay5PdXQodGhpcy5qYXJEcm9wQW5pbSkpICogNDIgKiBzO1xuICAgIGNvbnN0IGJhc2VZID0gcGFuWSAtIDMgKiBzIC0gZHJvcE9mZnNldDtcblxuICAgIC8vIDEuIFBvcmNlbGFpbiBjcnVjaWJsZSBkaXNoIGhvbGRpbmcgdGhlIHNhbXBsZVxuICAgIGcuZmlsbFN0eWxlKDB4ZWZlOGQ4LCAxKTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKHBhblggLSAyOCAqIHMsIGJhc2VZIC0gMTIgKiBzKTtcbiAgICBnLmxpbmVUbyhwYW5YICsgMjggKiBzLCBiYXNlWSAtIDEyICogcyk7XG4gICAgZy5saW5lVG8ocGFuWCArIDIwICogcywgYmFzZVkpO1xuICAgIGcubGluZVRvKHBhblggLSAyMCAqIHMsIGJhc2VZKTtcbiAgICBnLmNsb3NlUGF0aCgpO1xuICAgIGcuZmlsbFBhdGgoKTtcbiAgICBnLmxpbmVTdHlsZSgxLjQgKiBzLCAweDhmN2U2NiwgMSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyAyLiBNZXRhbCAtPiBPeGlkZSBzYW1wbGUgaW5zaWRlIGNydWNpYmxlXG4gICAgY29uc3QgcHJvZyA9IHN0LmNvbWJ1c3RlZCA/IDEgOiBzdC5jb21idXN0aW9uUHJvZ3Jlc3M7XG4gICAgY29uc3QgY01ldGFsID0gUGhhc2VyLkRpc3BsYXkuQ29sb3IuSW50ZWdlclRvQ29sb3Ioc3QuZXhwZXJpbWVudC5tZXRhbENvbG9yKTtcbiAgICBjb25zdCBjT3hpZGUgPSBQaGFzZXIuRGlzcGxheS5Db2xvci5JbnRlZ2VyVG9Db2xvcihzdC5leHBlcmltZW50Lm94aWRlQ29sb3IpO1xuICAgIGNvbnN0IGJsZW5kZWQgPSBQaGFzZXIuRGlzcGxheS5Db2xvci5JbnRlcnBvbGF0ZS5Db2xvcldpdGhDb2xvcihcbiAgICAgIGNNZXRhbCxcbiAgICAgIGNPeGlkZSxcbiAgICAgIDEwMCxcbiAgICAgIE1hdGgucm91bmQocHJvZyAqIDEwMClcbiAgICApO1xuICAgIGNvbnN0IHNhbXBsZUNvbG9yID0gUGhhc2VyLkRpc3BsYXkuQ29sb3IuR2V0Q29sb3IoYmxlbmRlZC5yLCBibGVuZGVkLmcsIGJsZW5kZWQuYik7XG5cbiAgICBjb25zdCBoTWV0YWwgPSBQaGFzZXIuRGlzcGxheS5Db2xvci5JbnRlZ2VyVG9Db2xvcihzdC5leHBlcmltZW50Lm1ldGFsSGlnaGxpZ2h0KTtcbiAgICBjb25zdCBoT3hpZGUgPSBQaGFzZXIuRGlzcGxheS5Db2xvci5JbnRlZ2VyVG9Db2xvcihzdC5leHBlcmltZW50Lm94aWRlSGlnaGxpZ2h0KTtcbiAgICBjb25zdCBibGVuZGVkSCA9IFBoYXNlci5EaXNwbGF5LkNvbG9yLkludGVycG9sYXRlLkNvbG9yV2l0aENvbG9yKFxuICAgICAgaE1ldGFsLFxuICAgICAgaE94aWRlLFxuICAgICAgMTAwLFxuICAgICAgTWF0aC5yb3VuZChwcm9nICogMTAwKVxuICAgICk7XG4gICAgY29uc3QgaGlDb2xvciA9IFBoYXNlci5EaXNwbGF5LkNvbG9yLkdldENvbG9yKGJsZW5kZWRILnIsIGJsZW5kZWRILmcsIGJsZW5kZWRILmIpO1xuXG4gICAgLy8gRHJhdyBzYW1wbGUgbW91bmQgKGdyb3dzIHNsaWdodGx5IHRhbGxlciBhcyBpdCBveGlkaXplcyBpbnRvIHBvd2RlcilcbiAgICBjb25zdCBtb3VuZEdyb3cgPSAxICsgcHJvZyAqIDAuMzU7XG4gICAgZy5maWxsU3R5bGUoc2FtcGxlQ29sb3IsIDEpO1xuICAgIGlmIChzdC5leHBlcmltZW50Lm1ldGFsU2hhcGUgPT09ICdkcm9wbGV0cycgJiYgcHJvZyA8IDAuNykge1xuICAgICAgZy5maWxsRWxsaXBzZShwYW5YLCBiYXNlWSAtIDExICogcywgMzIgKiBzLCA5ICogcyAqIG1vdW5kR3Jvdyk7XG4gICAgICBnLmZpbGxTdHlsZShoaUNvbG9yLCAwLjg1KTtcbiAgICAgIGcuZmlsbEVsbGlwc2UocGFuWCAtIDYgKiBzLCBiYXNlWSAtIDEzICogcywgMTAgKiBzLCAzLjUgKiBzKTtcbiAgICB9IGVsc2Uge1xuICAgICAgZy5maWxsRWxsaXBzZShwYW5YLCBiYXNlWSAtIDExICogcywgMzQgKiBzLCAxMyAqIHMgKiBtb3VuZEdyb3cpO1xuICAgICAgZy5maWxsQ2lyY2xlKHBhblggLSAxMCAqIHMsIGJhc2VZIC0gMTMgKiBzLCA2ICogcyAqIG1vdW5kR3Jvdyk7XG4gICAgICBnLmZpbGxDaXJjbGUocGFuWCArIDkgKiBzLCBiYXNlWSAtIDEzICogcywgNS41ICogcyAqIG1vdW5kR3Jvdyk7XG4gICAgICBnLmZpbGxTdHlsZShoaUNvbG9yLCAwLjcpO1xuICAgICAgZy5maWxsQ2lyY2xlKHBhblggLSA0ICogcywgYmFzZVkgLSAxNiAqIHMsIDQgKiBzKTtcbiAgICB9XG5cbiAgICAvLyBDb21idXN0aW9uIGdsb3cgJiB0cmFwcGVkIHNtb2tlIGluc2lkZSBkaXNoXG4gICAgaWYgKHN0LmlzQ29tYnVzdGluZykge1xuICAgICAgY29uc3QgZmxpY2tlciA9IDAuNzUgKyAwLjI1ICogTWF0aC5zaW4odGhpcy5pZGxlVGltZSAqIDI4KTtcbiAgICAgIGdnLmZpbGxTdHlsZShzdC5leHBlcmltZW50LmZsYW1lQ29sb3IsIDAuNTUgKiBmbGlja2VyKTtcbiAgICAgIGdnLmZpbGxDaXJjbGUocGFuWCwgYmFzZVkgLSAxNiAqIHMsIDIyICogcyAqIGZsaWNrZXIpO1xuICAgICAgZ2cuZmlsbFN0eWxlKDB4ZmZmNGMyLCAwLjcgKiBmbGlja2VyKTtcbiAgICAgIGdnLmZpbGxDaXJjbGUocGFuWCwgYmFzZVkgLSAxNSAqIHMsIDEwICogcyAqIGZsaWNrZXIpO1xuXG4gICAgICAvLyBSaXNpbmcgZW1iZXIgc3BhcmtzIHRyYXBwZWQgaW5zaWRlIGJlbGwgamFyXG4gICAgICBpZiAoTWF0aC5yYW5kb20oKSA8IDAuNCkge1xuICAgICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgICB4OiBwYW5YICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjAgKiBzLFxuICAgICAgICAgIHk6IGJhc2VZIC0gMTYgKiBzLFxuICAgICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxOCAqIHMsXG4gICAgICAgICAgdnk6IC0oMjIgKyBNYXRoLnJhbmRvbSgpICogMjYpICogcyxcbiAgICAgICAgICBsaWZlOiAwLFxuICAgICAgICAgIG1heExpZmU6IDAuNDUsXG4gICAgICAgICAgY29sb3I6IHN0LmV4cGVyaW1lbnQuZmxhbWVDb2xvcixcbiAgICAgICAgICBzaXplOiAyLjUgKiBzLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBUcmFuc2x1Y2VudCBHbGFzcyBCZWxsIEphciAod2hlbiBzZWFsZWQpXG4gICAgaWYgKHN0LmphclNlYWxlZCkge1xuICAgICAgY29uc3QgamFyVyA9IDQxICogcztcbiAgICAgIGNvbnN0IGphckggPSA4NiAqIHM7XG5cbiAgICAgIC8vIERyaWZ0aW5nIG94eWdlbiBnYXMgbW9sZWN1bGVzIGluc2lkZSBqYXJcbiAgICAgIGZvciAoY29uc3QgZ20gb2YgdGhpcy5nYXNNb3Rlcykge1xuICAgICAgICBjb25zdCBpc0NvbnN1bWVkID0gcHJvZyA+PSBnbS5ib25kVGhyZXNob2xkO1xuICAgICAgICBpZiAoaXNDb25zdW1lZCkgY29udGludWU7XG5cbiAgICAgICAgbGV0IG14ID0gcGFuWCArIE1hdGguc2luKHRoaXMuaWRsZVRpbWUgKiBnbS5zcGVlZCArIGdtLmFuZ2xlKSAqIGdtLnJhZGl1c1ggKiBzO1xuICAgICAgICBsZXQgbXkgPVxuICAgICAgICAgIGJhc2VZIC1cbiAgICAgICAgICAxNiAqIHMgLVxuICAgICAgICAgIGdtLmhlaWdodEZyYWMgKiAoamFySCAtIDI4ICogcykgK1xuICAgICAgICAgIE1hdGguY29zKHRoaXMuaWRsZVRpbWUgKiBnbS5zcGVlZCAqIDAuOCArIGdtLmFuZ2xlKSAqIDUgKiBzO1xuXG4gICAgICAgIC8vIFN3aXJsIHRvd2FyZCBkaXNoIHJpZ2h0IGJlZm9yZSBib25kaW5nIGR1cmluZyBjb21idXN0aW9uXG4gICAgICAgIGlmIChzdC5pc0NvbWJ1c3RpbmcgJiYgZ20uYm9uZFRocmVzaG9sZCA8PSAxLjApIHtcbiAgICAgICAgICBjb25zdCBwdWxsID0gUGhhc2VyLk1hdGguQ2xhbXAoKHByb2cgLSAoZ20uYm9uZFRocmVzaG9sZCAtIDAuMjIpKSAvIDAuMjIsIDAsIDEpO1xuICAgICAgICAgIG14ID0gUGhhc2VyLk1hdGguTGluZWFyKG14LCBwYW5YLCBwdWxsKTtcbiAgICAgICAgICBteSA9IFBoYXNlci5NYXRoLkxpbmVhcihteSwgYmFzZVkgLSAxNCAqIHMsIHB1bGwpO1xuICAgICAgICB9XG5cbiAgICAgICAgZ2cuZmlsbFN0eWxlKDB4OGJlMmZmLCAwLjY1KTtcbiAgICAgICAgZ2cuZmlsbENpcmNsZShteCwgbXksIDIuNiAqIHMpO1xuICAgICAgfVxuXG4gICAgICAvLyBGYWludCB0cmFwcGVkIHZhcG9yIGNsb3VkIGR1cmluZy9hZnRlciBwaG9zcGhvcnVzIG9yIHRpbiBjb21idXN0aW9uXG4gICAgICBpZiAoc3QuaXNDb21idXN0aW5nIHx8IChzdC5jb21idXN0ZWQgJiYgc3QuZXhwZXJpbWVudC5pZCA9PT0gJ3Bob3NwaG9ydXMnKSkge1xuICAgICAgICBjb25zdCBoYXplQWxwaGEgPSBzdC5pc0NvbWJ1c3RpbmcgPyAwLjIyICogcHJvZyA6IDAuMTQ7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4ZjVmMmU2LCBoYXplQWxwaGEpO1xuICAgICAgICBnLmZpbGxFbGxpcHNlKHBhblgsIGJhc2VZIC0gamFySCAqIDAuNTIsIGphclcgKiAxLjQ1LCBqYXJIICogMC42Mik7XG4gICAgICB9XG5cbiAgICAgIC8vIFRyYW5zbHVjZW50IGdsYXNzIGRvbWUgZmlsbFxuICAgICAgZy5maWxsU3R5bGUoMHhjOGViZjIsIDAuMik7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8ocGFuWCAtIGphclcsIGJhc2VZIC0gMyAqIHMpO1xuICAgICAgZy5saW5lVG8ocGFuWCAtIGphclcsIGJhc2VZIC0gamFySCAqIDAuNTUpO1xuICAgICAgZy5hcmMocGFuWCwgYmFzZVkgLSBqYXJIICogMC41NSwgamFyVywgTWF0aC5QSSwgMCwgZmFsc2UpO1xuICAgICAgZy5saW5lVG8ocGFuWCArIGphclcsIGJhc2VZIC0gMyAqIHMpO1xuICAgICAgZy5jbG9zZVBhdGgoKTtcbiAgICAgIGcuZmlsbFBhdGgoKTtcblxuICAgICAgLy8gR2xhc3Mgb3V0ZXIgb3V0bGluZVxuICAgICAgZy5saW5lU3R5bGUoMi40ICogcywgMHhkZmY2ZmEsIDAuODIpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHBhblggLSBqYXJXLCBiYXNlWSAtIDMgKiBzKTtcbiAgICAgIGcubGluZVRvKHBhblggLSBqYXJXLCBiYXNlWSAtIGphckggKiAwLjU1KTtcbiAgICAgIGcuYXJjKHBhblgsIGJhc2VZIC0gamFySCAqIDAuNTUsIGphclcsIE1hdGguUEksIDAsIGZhbHNlKTtcbiAgICAgIGcubGluZVRvKHBhblggKyBqYXJXLCBiYXNlWSAtIDMgKiBzKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBDdXJ2ZWQgZ2xhc3Mgc3BlY3VsYXIgaGlnaGxpZ2h0IG9uIGxlZnQgc2hvdWxkZXJcbiAgICAgIGcubGluZVN0eWxlKDMuMiAqIHMsIDB4ZmZmZmZmLCAwLjU1KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLmFyYyhwYW5YLCBiYXNlWSAtIGphckggKiAwLjU1LCBqYXJXIC0gNyAqIHMsIE1hdGguUEkgKiAxLjEyLCBNYXRoLlBJICogMS4zOCwgZmFsc2UpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIFN1YnRsZSB2ZXJ0aWNhbCByaW0gcmVmbGVjdGlvblxuICAgICAgZy5saW5lU3R5bGUoMiAqIHMsIDB4ZmZmZmZmLCAwLjM1KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhwYW5YIC0gamFyVyArIDcgKiBzLCBiYXNlWSAtIGphckggKiAwLjQ4KTtcbiAgICAgIGcubGluZVRvKHBhblggLSBqYXJXICsgNyAqIHMsIGJhc2VZIC0gMTIgKiBzKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBXYXgtcmVkIGFpcnRpZ2h0IGJhc2UgZ2Fza2V0IHJpbmdcbiAgICAgIGcuZmlsbFN0eWxlKDB4OWQzNDI4LCAwLjkyKTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KHBhblggLSBqYXJXIC0gMyAqIHMsIGJhc2VZIC0gNiAqIHMsIChqYXJXICsgMyAqIHMpICogMiwgNyAqIHMsIDMgKiBzKTtcblxuICAgICAgLy8gQnJhc3Mgc3RvcGNvY2sgZmluaWFsIGF0IGFwZXggb2YgYmVsbCBqYXJcbiAgICAgIGNvbnN0IHRvcFkgPSBiYXNlWSAtIGphckggKiAwLjU1IC0gamFyVztcbiAgICAgIGcuZmlsbFN0eWxlKDB4Yzk5NjM2LCAxKTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KHBhblggLSA4ICogcywgdG9wWSAtIDEwICogcywgMTYgKiBzLCAxMiAqIHMsIDMgKiBzKTtcbiAgICAgIGcuZmlsbENpcmNsZShwYW5YLCB0b3BZIC0gMTMgKiBzLCA2ICogcyk7XG4gICAgICBnLmxpbmVTdHlsZSgxLjQgKiBzLCAweDVjM2MwYywgMSk7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHBhblggLSA4ICogcywgdG9wWSAtIDEwICogcywgMTYgKiBzLCAxMiAqIHMsIDMgKiBzKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdSaWdodFBhbldlaWdodHMoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIHBhblg6IG51bWJlcixcbiAgICBwYW5ZOiBudW1iZXIsXG4gICAgczogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHdlaWdodHMgPSB0aGlzLnZpc3VhbFN0YXRlLndlaWdodHNPblJpZ2h0UGFuO1xuICAgIGlmICh3ZWlnaHRzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuXG4gICAgLy8gU29ydCBkZXNjZW5kaW5nIHZpc3VhbGx5IHNvIGxhcmdlciBicmFzcyB3ZWlnaHRzIHNpdCBhdCB0aGUgYm90dG9tXG4gICAgY29uc3Qgc29ydGVkID0gWy4uLndlaWdodHNdLnNvcnQoKGEsIGIpID0+IGIgLSBhKTtcbiAgICBjb25zdCBiYXNlWSA9IHBhblkgLSAzICogcztcblxuICAgIC8vIEFycmFuZ2UgbmVhdGx5IGluIHVwIHRvIDMgY29sdW1ucyBvbiB0aGUgcGFuXG4gICAgY29uc3QgY29scyA9IFstMjYgKiBzLCAwLCAyNiAqIHNdO1xuICAgIGNvbnN0IGNvbEhlaWdodHMgPSBbMCwgMCwgMF07XG5cbiAgICBzb3J0ZWQuZm9yRWFjaCgobWcsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgY29sID0gaWR4ICUgMztcbiAgICAgIGNvbnN0IHd4ID0gcGFuWCArIGNvbHNbY29sXTtcbiAgICAgIGNvbnN0IHdXID0gbWcgPj0gMTAwMCA/IDIyICogcyA6IG1nID49IDEwMCA/IDE4ICogcyA6IDE0ICogcztcbiAgICAgIGNvbnN0IHdIID0gbWcgPj0gMTAwMCA/IDIwICogcyA6IG1nID49IDEwMCA/IDE1ICogcyA6IDExICogcztcbiAgICAgIGNvbnN0IHd5ID0gYmFzZVkgLSBjb2xIZWlnaHRzW2NvbF0gLSB3SDtcbiAgICAgIGNvbEhlaWdodHNbY29sXSArPSB3SCArIDIgKiBzO1xuXG4gICAgICAvLyBCcmFzcyBjeWxpbmRlciBib2R5XG4gICAgICBnLmZpbGxTdHlsZSgweGQ0YTEzYywgMSk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdCh3eCAtIHdXICogMC41LCB3eSwgd1csIHdILCAyLjUgKiBzKTtcblxuICAgICAgLy8gSGlnaGxpZ2h0IHN0cmlwXG4gICAgICBnLmZpbGxTdHlsZSgweGY4ZTI5NiwgMC43Mik7XG4gICAgICBnLmZpbGxSZWN0KHd4IC0gd1cgKiAwLjM0LCB3eSArIDIgKiBzLCB3VyAqIDAuMjQsIHdIIC0gNCAqIHMpO1xuXG4gICAgICAvLyBTbWFsbCBsaWZ0aW5nIGtub2Igb24gdG9wXG4gICAgICBnLmZpbGxTdHlsZSgweGU4YmQ1YiwgMSk7XG4gICAgICBnLmZpbGxDaXJjbGUod3gsIHd5IC0gMi41ICogcywgMyAqIHMpO1xuXG4gICAgICBnLmxpbmVTdHlsZSgxLjIgKiBzLCAweDVjM2MwYywgMSk7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHd4IC0gd1cgKiAwLjUsIHd5LCB3Vywgd0gsIDIuNSAqIHMpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TWFnbmlmeWluZ0xlbnMoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIGdnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgcGFuWDogbnVtYmVyLFxuICAgIHBhblk6IG51bWJlcixcbiAgICBzOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgYSA9IHRoaXMubGVuc0FscGhhO1xuICAgIGNvbnN0IGxlbnNYID0gcGFuWCAtIDc0ICogcztcbiAgICBjb25zdCBsZW5zWSA9IHBhblkgLSA5NiAqIHM7XG5cbiAgICAvLyBGb2N1c2VkIGdvbGRlbiBzdW5iZWFtIGNvbmUgb250byBzYW1wbGUgZGlzaFxuICAgIGdnLmZpbGxTdHlsZSgweGZmZTE3OCwgMC4yNiAqIGEpO1xuICAgIGdnLmZpbGxUcmlhbmdsZShcbiAgICAgIGxlbnNYICsgMTAgKiBzLFxuICAgICAgbGVuc1kgLSAxMiAqIHMsXG4gICAgICBsZW5zWCAtIDEwICogcyxcbiAgICAgIGxlbnNZICsgMTIgKiBzLFxuICAgICAgcGFuWCxcbiAgICAgIHBhblkgLSAxNiAqIHNcbiAgICApO1xuICAgIGdnLmZpbGxTdHlsZSgweGZmZjZjOCwgMC40MiAqIGEpO1xuICAgIGdnLmZpbGxUcmlhbmdsZShcbiAgICAgIGxlbnNYICsgNCAqIHMsXG4gICAgICBsZW5zWSAtIDUgKiBzLFxuICAgICAgbGVuc1ggLSA0ICogcyxcbiAgICAgIGxlbnNZICsgNSAqIHMsXG4gICAgICBwYW5YLFxuICAgICAgcGFuWSAtIDE2ICogc1xuICAgICk7XG5cbiAgICAvLyBXb29kZW4gaGFuZGxlXG4gICAgZy5saW5lU3R5bGUoNyAqIHMsIDB4NGYyYTE2LCBhKTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKGxlbnNYIC0gMTggKiBzLCBsZW5zWSAtIDE0ICogcyk7XG4gICAgZy5saW5lVG8obGVuc1ggLSA0NCAqIHMsIGxlbnNZIC0gMzQgKiBzKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIEdsYXNzIGxlbnMgZGlzY1xuICAgIGcuZmlsbFN0eWxlKDB4ZDlmNWZmLCAwLjQ1ICogYSk7XG4gICAgZy5maWxsQ2lyY2xlKGxlbnNYLCBsZW5zWSwgMjAgKiBzKTtcblxuICAgIC8vIEJyYXNzIHJpbVxuICAgIGcubGluZVN0eWxlKDQgKiBzLCAweGQ4YTY0MiwgYSk7XG4gICAgZy5zdHJva2VDaXJjbGUobGVuc1gsIGxlbnNZLCAyMCAqIHMpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVMYWJlbHMoXG4gICAgY3g6IG51bWJlcixcbiAgICBwaXZvdFk6IG51bWJlcixcbiAgICBsZWZ0WDogbnVtYmVyLFxuICAgIGxlZnRQYW5ZOiBudW1iZXIsXG4gICAgcmlnaHRYOiBudW1iZXIsXG4gICAgcmlnaHRQYW5ZOiBudW1iZXIsXG4gICAgczogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sZWZ0UGFuTGFiZWwgfHwgIXRoaXMucmlnaHRQYW5MYWJlbCB8fCAhdGhpcy5kaWFsU3RhdHVzVGV4dCkgcmV0dXJuO1xuXG4gICAgY29uc3Qgc3QgPSB0aGlzLnZpc3VhbFN0YXRlO1xuICAgIGNvbnN0IHNob3dMYWJlbHMgPSBzdC5qYXJQbGFjZWQ7XG5cbiAgICB0aGlzLmxlZnRQYW5MYWJlbC5zZXRWaXNpYmxlKHNob3dMYWJlbHMpO1xuICAgIHRoaXMucmlnaHRQYW5MYWJlbC5zZXRWaXNpYmxlKHNob3dMYWJlbHMpO1xuICAgIHRoaXMuZGlhbFN0YXR1c1RleHQuc2V0VmlzaWJsZShzaG93TGFiZWxzKTtcblxuICAgIGlmICghc2hvd0xhYmVscykgcmV0dXJuO1xuXG4gICAgY29uc3QgbGVmdFRpdGxlID0gc3QuamFyU2VhbGVkXG4gICAgICA/IHN0LmNvbWJ1c3RlZFxuICAgICAgICA/IGAke3N0LmV4cGVyaW1lbnQubW9kZXJuUHJvZHVjdH0gKyBTZWFsZWQgSmFyYFxuICAgICAgICA6IGAke3N0LmV4cGVyaW1lbnQubWV0YWxOYW1lfSArIFNlYWxlZCBKYXJgXG4gICAgICA6IGAke3N0LmV4cGVyaW1lbnQubW9kZXJuUHJvZHVjdH0gKFVuc2VhbGVkKWA7XG5cbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICB0aGlzLmxlZnRQYW5MYWJlbC5zZXRUZXh0KGxlZnRUaXRsZSk7XG4gICAgY29uc3QgbGVmdEhhbGYgPSB0aGlzLmxlZnRQYW5MYWJlbC53aWR0aCAqIDAuNSArIDg7XG4gICAgdGhpcy5sZWZ0UGFuTGFiZWwuc2V0UG9zaXRpb24oXG4gICAgICBQaGFzZXIuTWF0aC5DbGFtcChsZWZ0WCwgbGVmdEhhbGYsIHcgLSBsZWZ0SGFsZiksXG4gICAgICBsZWZ0UGFuWSArIDE4ICogc1xuICAgICk7XG5cbiAgICB0aGlzLnJpZ2h0UGFuTGFiZWwuc2V0VGV4dChgV2VpZ2h0czogJHtzdC5yaWdodE1hc3NNZy50b0xvY2FsZVN0cmluZygpfSBtZ2ApO1xuICAgIGNvbnN0IHJpZ2h0SGFsZiA9IHRoaXMucmlnaHRQYW5MYWJlbC53aWR0aCAqIDAuNSArIDg7XG4gICAgdGhpcy5yaWdodFBhbkxhYmVsLnNldFBvc2l0aW9uKFxuICAgICAgUGhhc2VyLk1hdGguQ2xhbXAocmlnaHRYLCByaWdodEhhbGYsIHcgLSByaWdodEhhbGYpLFxuICAgICAgcmlnaHRQYW5ZICsgMTggKiBzXG4gICAgKTtcblxuICAgIGlmIChzdC5pc0JhbGFuY2VkICYmIHN0LmxlZnRNYXNzTWcgPiAwKSB7XG4gICAgICB0aGlzLmRpYWxTdGF0dXNUZXh0LnNldFRleHQoJ0NBTElCUkFURUQgXHUyMDIyIDAgbWcnKTtcbiAgICAgIHRoaXMuZGlhbFN0YXR1c1RleHQuc2V0Q29sb3IoJyNmZmU1N2YnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgZGlmZiA9IHN0LnJpZ2h0TWFzc01nIC0gc3QubGVmdE1hc3NNZztcbiAgICAgIGNvbnN0IHNpZ24gPSBkaWZmID4gMCA/ICcrJyA6ICcnO1xuICAgICAgdGhpcy5kaWFsU3RhdHVzVGV4dC5zZXRUZXh0KGBPRkZTRVQ6ICR7c2lnbn0ke2RpZmYudG9Mb2NhbGVTdHJpbmcoKX0gbWdgKTtcbiAgICAgIHRoaXMuZGlhbFN0YXR1c1RleHQuc2V0Q29sb3IoJyNmNmVkZDknKTtcbiAgICB9XG4gICAgdGhpcy5kaWFsU3RhdHVzVGV4dC5zZXRQb3NpdGlvbihjeCwgcGl2b3RZIC0gNzIgKiBzKTtcbiAgfVxufVxuIiwgImltcG9ydCB7XG4gIEFMTF9OT01FTkNMQVRVUkVfUEFJUlMsXG4gIFdFSUdIVF9ERU5PTUlOQVRJT05TX01HLFxufSBmcm9tICcuLi9kYXRhJztcbmltcG9ydCB0eXBlIHtcbiAgQ29uY2VwdEd1aWRlLFxuICBFeHBlcmltZW50RGVmLFxuICBFeHBlcmltZW50U3RlcCxcbiAgSm91cm5hbEV4cGVyaW1lbnRSZWNvcmQsXG4gIE5vbWVuY2xhdHVyZVBhaXIsXG4gIE5vbWVuY2xhdHVyZVB1enpsZURlZixcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIExhYlVJQ2FsbGJhY2tzIHtcbiAgb25TdGFydE5ldzogKCkgPT4gdm9pZDtcbiAgb25Db250aW51ZTogKCkgPT4gdm9pZDtcbiAgb25TZWFsSmFyOiAoKSA9PiB2b2lkO1xuICBvbkFkZFdlaWdodDogKG1nOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uVW5kb1dlaWdodDogKCkgPT4gdm9pZDtcbiAgb25DbGVhcldlaWdodHM6ICgpID0+IHZvaWQ7XG4gIG9uQ29uZmlybUNhbGlicmF0aW9uOiAoKSA9PiB2b2lkO1xuICBvbklnbml0ZTogKCkgPT4gdm9pZDtcbiAgb25SZWNvcmRDb25zZXJ2YXRpb246ICgpID0+IHZvaWQ7XG4gIG9uVW5zZWFsSmFyOiAoKSA9PiB2b2lkO1xuICBvbkNvbXBsZXRlRXhwZXJpbWVudDogKCkgPT4gdm9pZDtcbiAgb25EaXNtaXNzQ29uY2VwdDogKCkgPT4gdm9pZDtcbiAgb25Ob21lbmNsYXR1cmVNYXRjaGVkOiAocGFpcjogTm9tZW5jbGF0dXJlUGFpcikgPT4gdm9pZDtcbiAgb25Ob21lbmNsYXR1cmVXcm9uZzogKCkgPT4gdm9pZDtcbiAgb25Ob21lbmNsYXR1cmVGaW5pc2hlZDogKHB1enpsZUlkOiBzdHJpbmcpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYm9vbGVhbjtcbiAgb25PcGVuSm91cm5hbDogKCkgPT4gdm9pZDtcbiAgb25SZXBsYXk6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBMYWJVSSB7XG4gIHByaXZhdGUgY2I6IExhYlVJQ2FsbGJhY2tzO1xuXG4gIHByaXZhdGUgdWlMYXllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1sYXllcicpITtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Db250aW51ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29udGludWUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGh1ZEV4cFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1leHAtdGl0bGUnKSE7XG4gIHByaXZhdGUgaHVkRXhwU3ViID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1leHAtc3ViJykhO1xuICBwcml2YXRlIGh1ZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgcHJpdmF0ZSBidG5Kb3VybmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1qb3VybmFsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgam91cm5hbEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2pvdXJuYWwtYmFkZ2UnKSE7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHN0ZXBSaWJib24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RlcC1yaWJib24nKSE7XG4gIHByaXZhdGUgZG9ja0JvdHRvbSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkb2NrLWJvdHRvbScpITtcblxuICAvLyBDb25jZXB0IG1vZGFsXG4gIHByaXZhdGUgY29uY2VwdE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtbW9kYWwnKSE7XG4gIHByaXZhdGUgY29uY2VwdFRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXRhZycpITtcbiAgcHJpdmF0ZSBjb25jZXB0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10aXRsZScpITtcbiAgcHJpdmF0ZSBjb25jZXB0Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWJvZHknKSE7XG4gIHByaXZhdGUgY29uY2VwdENhbGxvdXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1jYWxsb3V0JykhO1xuICBwcml2YXRlIGJ0bkNvbmNlcHRPayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29uY2VwdC1vaycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIC8vIE5vbWVuY2xhdHVyZSBtb2RhbFxuICBwcml2YXRlIG5vbWVuTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbm9tZW4tbW9kYWwnKSE7XG4gIHByaXZhdGUgbm9tZW5UaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdub21lbi10aXRsZScpITtcbiAgcHJpdmF0ZSBub21lbkxlZnRMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ25vbWVuLWxlZnQtbGlzdCcpITtcbiAgcHJpdmF0ZSBub21lblJpZ2h0TGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdub21lbi1yaWdodC1saXN0JykhO1xuICBwcml2YXRlIG5vbWVuRmVlZGJhY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbm9tZW4tZmVlZGJhY2snKSE7XG4gIHByaXZhdGUgYnRuTm9tZW5Eb25lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ub21lbi1kb25lJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgLy8gSm91cm5hbCBtb2RhbFxuICBwcml2YXRlIGpvdXJuYWxNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdqb3VybmFsLW1vZGFsJykhO1xuICBwcml2YXRlIHRhYkV4cGVyaW1lbnRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhYi1leHBlcmltZW50cycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRhYk5vbWVuY2xhdHVyZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YWItbm9tZW5jbGF0dXJlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgam91cm5hbENvbnRlbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnam91cm5hbC1jb250ZW50JykhO1xuICBwcml2YXRlIGJ0bkpvdXJuYWxDbG9zZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tam91cm5hbC1jbG9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIC8vIENvbXBsZXRpb24gbW9kYWxcbiAgcHJpdmF0ZSBjb21wbGV0ZU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbXBsZXRlLW1vZGFsJykhO1xuICBwcml2YXRlIGNvbXBsZXRlU3VtbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21wbGV0ZS1zdW1tYXJ5JykhO1xuICBwcml2YXRlIGJ0bkNvbXBsZXRlSm91cm5hbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29tcGxldGUtam91cm5hbCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlcGxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVwbGF5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgLy8gQWN0aXZlIHB1enpsZSBzdGF0ZVxuICBwcml2YXRlIGFjdGl2ZVB1enpsZTogTm9tZW5jbGF0dXJlUHV6emxlRGVmIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2VsZWN0ZWRBbGNoZW1pY2FsSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG1hdGNoZWRJZHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcblxuICAvLyBKb3VybmFsIGNhY2hlXG4gIHByaXZhdGUgam91cm5hbFRhYjogJ2V4cGVyaW1lbnRzJyB8ICdub21lbmNsYXR1cmUnID0gJ2V4cGVyaW1lbnRzJztcbiAgcHJpdmF0ZSBjYWNoZWRFeHBlcmltZW50czogSm91cm5hbEV4cGVyaW1lbnRSZWNvcmRbXSA9IFtdO1xuICBwcml2YXRlIGNhY2hlZFVubG9ja2VkSWRzOiBzdHJpbmdbXSA9IFtdO1xuXG4gIGNvbnN0cnVjdG9yKGNiOiBMYWJVSUNhbGxiYWNrcykge1xuICAgIHRoaXMuY2IgPSBjYjtcblxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uU3RhcnROZXcoKSk7XG4gICAgdGhpcy5idG5Db250aW51ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25Db250aW51ZSgpKTtcbiAgICB0aGlzLmJ0bkNvbmNlcHRPay5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5jYi5vbkRpc21pc3NDb25jZXB0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkpvdXJuYWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmpvdXJuYWxCYWRnZS5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgICB0aGlzLmNiLm9uT3BlbkpvdXJuYWwoKTtcbiAgICAgIHRoaXMub3BlbkpvdXJuYWxNb2RhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Kb3VybmFsQ2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmpvdXJuYWxNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMudGFiRXhwZXJpbWVudHMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmpvdXJuYWxUYWIgPSAnZXhwZXJpbWVudHMnO1xuICAgICAgdGhpcy5yZW5kZXJKb3VybmFsQ29udGVudCgpO1xuICAgIH0pO1xuICAgIHRoaXMudGFiTm9tZW5jbGF0dXJlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5qb3VybmFsVGFiID0gJ25vbWVuY2xhdHVyZSc7XG4gICAgICB0aGlzLnJlbmRlckpvdXJuYWxDb250ZW50KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuY2Iub25Ub2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnNldE11dGVkTGFiZWwobXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Ob21lbkRvbmUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuYWN0aXZlUHV6emxlKSByZXR1cm47XG4gICAgICBjb25zdCBpZCA9IHRoaXMuYWN0aXZlUHV6emxlLmlkO1xuICAgICAgdGhpcy5ub21lbk1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5hY3RpdmVQdXp6bGUgPSBudWxsO1xuICAgICAgdGhpcy5jYi5vbk5vbWVuY2xhdHVyZUZpbmlzaGVkKGlkKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ29tcGxldGVKb3VybmFsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5vcGVuSm91cm5hbE1vZGFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlcGxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY29tcGxldGVNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuY2Iub25SZXBsYXkoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRDb250aW51ZVZpc2libGUodmlzaWJsZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuQ29udGludWUuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXZpc2libGUpO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkTGFiZWwobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdTb3VuZDogT2ZmJyA6ICdTb3VuZDogT24nO1xuICB9XG5cbiAgcHVibGljIHNob3dUaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnVpTGF5ZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5jb21wbGV0ZU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMubm9tZW5Nb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93R2FtZXBsYXkoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy51aUxheWVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHNob3dDb25jZXB0KGd1aWRlOiBDb25jZXB0R3VpZGUpOiB2b2lkIHtcbiAgICB0aGlzLmNvbmNlcHRUYWcudGV4dENvbnRlbnQgPSBndWlkZS50YWc7XG4gICAgdGhpcy5jb25jZXB0VGl0bGUudGV4dENvbnRlbnQgPSBndWlkZS50aXRsZTtcbiAgICB0aGlzLmNvbmNlcHRCb2R5LnRleHRDb250ZW50ID0gZ3VpZGUuYm9keTtcbiAgICB0aGlzLmNvbmNlcHRDYWxsb3V0LnRleHRDb250ZW50ID0gZ3VpZGUuY2FsbG91dDtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBpc01vZGFsT3BlbigpOiBib29sZWFuIHtcbiAgICByZXR1cm4gKFxuICAgICAgIXRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgfHxcbiAgICAgICF0aGlzLm5vbWVuTW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSB8fFxuICAgICAgIXRoaXMuam91cm5hbE1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgfHxcbiAgICAgICF0aGlzLmNvbXBsZXRlTW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKVxuICAgICk7XG4gIH1cblxuICBwdWJsaWMgbWFya0pvdXJuYWxVbnJlYWQoKTogdm9pZCB7XG4gICAgdGhpcy5qb3VybmFsQmFkZ2UuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZUpvdXJuYWxEYXRhKFxuICAgIGV4cGVyaW1lbnRzOiBKb3VybmFsRXhwZXJpbWVudFJlY29yZFtdLFxuICAgIHVubG9ja2VkSWRzOiBzdHJpbmdbXVxuICApOiB2b2lkIHtcbiAgICB0aGlzLmNhY2hlZEV4cGVyaW1lbnRzID0gZXhwZXJpbWVudHM7XG4gICAgdGhpcy5jYWNoZWRVbmxvY2tlZElkcyA9IHVubG9ja2VkSWRzO1xuICAgIGlmICghdGhpcy5qb3VybmFsTW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgdGhpcy5yZW5kZXJKb3VybmFsQ29udGVudCgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZW5kZXJMYWJIVUQocGFyYW1zOiB7XG4gICAgZXhwZXJpbWVudDogRXhwZXJpbWVudERlZjtcbiAgICBzdGVwOiBFeHBlcmltZW50U3RlcDtcbiAgICBzY29yZTogbnVtYmVyO1xuICAgIGxlZnRNYXNzTWc6IG51bWJlcjtcbiAgICByaWdodE1hc3NNZzogbnVtYmVyO1xuICAgIGlzQmFsYW5jZWQ6IGJvb2xlYW47XG4gICAgaXNDb21idXN0aW5nOiBib29sZWFuO1xuICAgIGNvbWJ1c3Rpb25Qcm9ncmVzczogbnVtYmVyO1xuICB9KTogdm9pZCB7XG4gICAgY29uc3Qge1xuICAgICAgZXhwZXJpbWVudCxcbiAgICAgIHN0ZXAsXG4gICAgICBzY29yZSxcbiAgICAgIGxlZnRNYXNzTWcsXG4gICAgICByaWdodE1hc3NNZyxcbiAgICAgIGlzQmFsYW5jZWQsXG4gICAgICBpc0NvbWJ1c3RpbmcsXG4gICAgICBjb21idXN0aW9uUHJvZ3Jlc3MsXG4gICAgfSA9IHBhcmFtcztcblxuICAgIGNvbnN0IHN0ZXBOdW1NYXA6IFJlY29yZDxFeHBlcmltZW50U3RlcCwgc3RyaW5nPiA9IHtcbiAgICAgIHBsYWNlX2phcjogJ1N0ZXAgMSBvZiA2IFx1MjAyMiBQcmVwYXJlIEFwcGFyYXR1cycsXG4gICAgICB3ZWlnaF9pbml0aWFsOiAnU3RlcCAyIG9mIDYgXHUyMDIyIEluaXRpYWwgQ2FsaWJyYXRpb24nLFxuICAgICAgaWduaXRlOiAnU3RlcCAzIG9mIDYgXHUyMDIyIFNlYWxlZCBDb21idXN0aW9uJyxcbiAgICAgIHZlcmlmeV9zZWFsZWQ6ICdTdGVwIDQgb2YgNiBcdTIwMjIgQ29uc2VydmF0aW9uIENoZWNrJyxcbiAgICAgIHVuc2VhbF9qYXI6ICdTdGVwIDUgb2YgNiBcdTIwMjIgSXNvbGF0ZSBTb2xpZCBQcm9kdWN0JyxcbiAgICAgIHdlaWdoX294aWRlOiAnU3RlcCA2IG9mIDYgXHUyMDIyIFdlaWdoIE94aWRlIFByb2R1Y3QnLFxuICAgICAgY29tcGxldGVfZXhwOiAnRXhwZXJpbWVudCBWZXJpZmllZCcsXG4gICAgfTtcblxuICAgIHRoaXMuaHVkRXhwVGl0bGUudGV4dENvbnRlbnQgPSBleHBlcmltZW50LnRpdGxlO1xuICAgIHRoaXMuaHVkRXhwU3ViLnRleHRDb250ZW50ID0gc3RlcE51bU1hcFtzdGVwXTtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gYCR7c2NvcmUudG9Mb2NhbGVTdHJpbmcoKX0gcHRzYDtcblxuICAgIC8vIEd1aWRlZCBvYmplY3RpdmUgYmFubmVyXG4gICAgY29uc3QgcmliYm9uTWFwOiBSZWNvcmQ8RXhwZXJpbWVudFN0ZXAsIHN0cmluZz4gPSB7XG4gICAgICBwbGFjZV9qYXI6IGA8c3Ryb25nPk9iamVjdGl2ZTo8L3N0cm9uZz4gJHtleHBlcmltZW50LnNob3J0SW50cm99YCxcbiAgICAgIHdlaWdoX2luaXRpYWw6IGA8c3Ryb25nPkNhbGlicmF0ZTo8L3N0cm9uZz4gQWRkIGJyYXNzIHdlaWdodHMgdG8gbWF0Y2ggdGhlIHNlYWxlZCBiZWxsIGphciB1bnRpbCB0aGUgYnJhc3MgbmVlZGxlIDxzdHJvbmc+Z2xvd3MgZ29sZGVuPC9zdHJvbmc+ICgwIG1nIG9mZnNldCkuYCxcbiAgICAgIGlnbml0ZTogaXNDb21idXN0aW5nXG4gICAgICAgID8gYDxzdHJvbmc+SGVhdGluZzo8L3N0cm9uZz4gJHtleHBlcmltZW50LmNvbWJ1c3Rpb25Ob3RlfWBcbiAgICAgICAgOiBgPHN0cm9uZz5JZ25pdGU6PC9zdHJvbmc+IEZvY3VzIHRoZSBtYWduaWZ5aW5nIGxlbnMgdG8gaGVhdCB0aGUgJHtleHBlcmltZW50Lm1ldGFsTmFtZS50b0xvd2VyQ2FzZSgpfSBpbnNpZGUgdGhlIHNlYWxlZCBnbGFzcyBqYXIuYCxcbiAgICAgIHZlcmlmeV9zZWFsZWQ6IGA8c3Ryb25nPk9ic2VydmUgdGhlIE5lZWRsZSE8L3N0cm9uZz4gVGhlIGJyYXNzIG5lZWRsZSBpcyBzdGlsbCBnbG93aW5nIGdvbGRlblx1MjAxNHRvdGFsIHNlYWxlZCBtYXNzIHN0YXllZCA8c3Ryb25nPiR7bGVmdE1hc3NNZy50b0xvY2FsZVN0cmluZygpfSBtZzwvc3Ryb25nPiFgLFxuICAgICAgdW5zZWFsX2phcjogYDxzdHJvbmc+TmV4dCBUZXN0Ojwvc3Ryb25nPiBMaWZ0IHRoZSBiZWxsIGphciB0byB3ZWlnaCBPTkxZIHRoZSB0cmFuc2Zvcm1lZCAke2V4cGVyaW1lbnQubW9kZXJuUHJvZHVjdH0gYWdhaW5zdCB0aGUgb3JpZ2luYWwgJHtleHBlcmltZW50LnNhbXBsZU1hc3NNZy50b0xvY2FsZVN0cmluZygpfSBtZyBtZXRhbC5gLFxuICAgICAgd2VpZ2hfb3hpZGU6IGA8c3Ryb25nPlJlZnV0ZSBQaGxvZ2lzdG9uOjwvc3Ryb25nPiBPcmlnaW5hbCBtZXRhbCB3YXMgPHN0cm9uZz4ke2V4cGVyaW1lbnQuc2FtcGxlTWFzc01nLnRvTG9jYWxlU3RyaW5nKCl9IG1nPC9zdHJvbmc+LiBCYWxhbmNlIHRoZSAke2V4cGVyaW1lbnQubW9kZXJuUHJvZHVjdH0gdG8gc2VlIGhvdyBtdWNoIG94eWdlbiBtYXNzIGl0IGdhaW5lZCFgLFxuICAgICAgY29tcGxldGVfZXhwOiBgPHN0cm9uZz5SZWNvcmRlZDo8L3N0cm9uZz4gJHtleHBlcmltZW50LnRha2Vhd2F5fWAsXG4gICAgfTtcbiAgICB0aGlzLnN0ZXBSaWJib24uaW5uZXJIVE1MID0gcmliYm9uTWFwW3N0ZXBdO1xuXG4gICAgLy8gQm90dG9tIERvY2sgQ29udHJvbHNcbiAgICB0aGlzLmRvY2tCb3R0b20uaW5uZXJIVE1MID0gJyc7XG5cbiAgICBpZiAoc3RlcCA9PT0gJ3BsYWNlX2phcicpIHtcbiAgICAgIGNvbnN0IHJvdyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgcm93LmNsYXNzTmFtZSA9ICdkb2NrLXJvdyc7XG4gICAgICByb3cuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibWFzcy1yZWFkb3V0XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1hc3MtY2hpcFwiPiR7ZXhwZXJpbWVudC5tZXRhbE5hbWV9OiAke2V4cGVyaW1lbnQuc2FtcGxlTWFzc01nLnRvTG9jYWxlU3RyaW5nKCl9IG1nPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1hc3MtY2hpcFwiPkphciArIEFpcjogJHtleHBlcmltZW50LmphckFuZEFpck1hc3NNZy50b0xvY2FsZVN0cmluZygpfSBtZzwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ2J0bi1icmFzcyBnbG93JztcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9ICdTZWFsIEdsYXNzIEJlbGwgSmFyJztcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25TZWFsSmFyKCkpO1xuICAgICAgcm93LmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB0aGlzLmRvY2tCb3R0b20uYXBwZW5kQ2hpbGQocm93KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoc3RlcCA9PT0gJ3dlaWdoX2luaXRpYWwnIHx8IHN0ZXAgPT09ICd3ZWlnaF9veGlkZScpIHtcbiAgICAgIGNvbnN0IGRpZmYgPSByaWdodE1hc3NNZyAtIGxlZnRNYXNzTWc7XG4gICAgICBjb25zdCB0b3BSb3cgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHRvcFJvdy5jbGFzc05hbWUgPSAnZG9jay1yb3cnO1xuXG4gICAgICBjb25zdCByZWFkb3V0ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICByZWFkb3V0LmNsYXNzTmFtZSA9ICdtYXNzLXJlYWRvdXQnO1xuXG4gICAgICBjb25zdCBjaGlwUmlnaHQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNoaXBSaWdodC5jbGFzc05hbWUgPSAnbWFzcy1jaGlwJztcbiAgICAgIGNoaXBSaWdodC50ZXh0Q29udGVudCA9IGBCcmFzcyBXZWlnaHRzOiAke3JpZ2h0TWFzc01nLnRvTG9jYWxlU3RyaW5nKCl9IG1nYDtcbiAgICAgIHJlYWRvdXQuYXBwZW5kQ2hpbGQoY2hpcFJpZ2h0KTtcblxuICAgICAgY29uc3QgY2hpcERpZmYgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNoaXBEaWZmLmNsYXNzTmFtZSA9IGBtYXNzLWNoaXAgJHtpc0JhbGFuY2VkID8gJ2JhbGFuY2VkJyA6ICdvZmYnfWA7XG4gICAgICBjaGlwRGlmZi50ZXh0Q29udGVudCA9IGlzQmFsYW5jZWRcbiAgICAgICAgPyAnQkFMQU5DRUQgXHUyMDE0IDAgbWchJ1xuICAgICAgICA6IGRpZmYgPCAwXG4gICAgICAgID8gYE5lZWQgKyR7TWF0aC5hYnMoZGlmZikudG9Mb2NhbGVTdHJpbmcoKX0gbWdgXG4gICAgICAgIDogYFRvbyBIZWF2eSBieSArJHtkaWZmLnRvTG9jYWxlU3RyaW5nKCl9IG1nYDtcbiAgICAgIHJlYWRvdXQuYXBwZW5kQ2hpbGQoY2hpcERpZmYpO1xuXG4gICAgICB0b3BSb3cuYXBwZW5kQ2hpbGQocmVhZG91dCk7XG5cbiAgICAgIGNvbnN0IGNvbmZpcm1CdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGNvbmZpcm1CdG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgY29uZmlybUJ0bi5jbGFzc05hbWUgPSBgYnRuLWJyYXNzICR7aXNCYWxhbmNlZCA/ICdnbG93JyA6ICcnfWA7XG4gICAgICBjb25maXJtQnRuLmRpc2FibGVkID0gIWlzQmFsYW5jZWQ7XG4gICAgICBjb25maXJtQnRuLnRleHRDb250ZW50ID1cbiAgICAgICAgc3RlcCA9PT0gJ3dlaWdoX2luaXRpYWwnID8gJ0NvbmZpcm0gSW5pdGlhbCBNYXNzJyA6ICdSZWNvcmQgT3hpZGUgTWFzcyc7XG4gICAgICBjb25maXJtQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBpZiAoc3RlcCA9PT0gJ3dlaWdoX2luaXRpYWwnKSB7XG4gICAgICAgICAgdGhpcy5jYi5vbkNvbmZpcm1DYWxpYnJhdGlvbigpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuY2Iub25Db21wbGV0ZUV4cGVyaW1lbnQoKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICB0b3BSb3cuYXBwZW5kQ2hpbGQoY29uZmlybUJ0bik7XG4gICAgICB0aGlzLmRvY2tCb3R0b20uYXBwZW5kQ2hpbGQodG9wUm93KTtcblxuICAgICAgLy8gV2VpZ2h0IFJhY2tcbiAgICAgIGNvbnN0IHJhY2sgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHJhY2suY2xhc3NOYW1lID0gJ3dlaWdodC1yYWNrJztcbiAgICAgIGZvciAoY29uc3QgbWcgb2YgV0VJR0hUX0RFTk9NSU5BVElPTlNfTUcpIHtcbiAgICAgICAgY29uc3Qgd0J0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICB3QnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgICAgd0J0bi5jbGFzc05hbWUgPSAnd2VpZ2h0LWJ0bic7XG4gICAgICAgIHdCdG4udGV4dENvbnRlbnQgPSBtZyA+PSAxMDAwID8gYCR7bWcgLyAxMDAwfWdgIDogYCR7bWd9bWdgO1xuICAgICAgICB3QnRuLnRpdGxlID0gYEFkZCAke21nfSBtZyBicmFzcyB3ZWlnaHRgO1xuICAgICAgICB3QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbkFkZFdlaWdodChtZykpO1xuICAgICAgICByYWNrLmFwcGVuZENoaWxkKHdCdG4pO1xuICAgICAgfVxuXG4gICAgICBjb25zdCB1bmRvQnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICB1bmRvQnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIHVuZG9CdG4uY2xhc3NOYW1lID0gJ3dlaWdodC1idG4gdXRpbCc7XG4gICAgICB1bmRvQnRuLnRleHRDb250ZW50ID0gJ1VuZG8nO1xuICAgICAgdW5kb0J0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25VbmRvV2VpZ2h0KCkpO1xuICAgICAgcmFjay5hcHBlbmRDaGlsZCh1bmRvQnRuKTtcblxuICAgICAgY29uc3QgY2xlYXJCdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGNsZWFyQnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGNsZWFyQnRuLmNsYXNzTmFtZSA9ICd3ZWlnaHQtYnRuIHV0aWwnO1xuICAgICAgY2xlYXJCdG4udGV4dENvbnRlbnQgPSAnQ2xlYXInO1xuICAgICAgY2xlYXJCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uQ2xlYXJXZWlnaHRzKCkpO1xuICAgICAgcmFjay5hcHBlbmRDaGlsZChjbGVhckJ0bik7XG5cbiAgICAgIHRoaXMuZG9ja0JvdHRvbS5hcHBlbmRDaGlsZChyYWNrKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoc3RlcCA9PT0gJ2lnbml0ZScpIHtcbiAgICAgIGNvbnN0IHJvdyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgcm93LmNsYXNzTmFtZSA9ICdkb2NrLXJvdyc7XG4gICAgICBpZiAoaXNDb21idXN0aW5nKSB7XG4gICAgICAgIGNvbnN0IHBjdCA9IE1hdGgucm91bmQoY29tYnVzdGlvblByb2dyZXNzICogMTAwKTtcbiAgICAgICAgcm93LmlubmVySFRNTCA9IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWFzcy1jaGlwXCI+Q29tYnVzdGlvbiBSZWFjdGlvbjogJHtwY3R9JTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJwcm9ncmVzcy1iYXItd3JhcFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInByb2dyZXNzLWJhci1maWxsXCIgc3R5bGU9XCJ3aWR0aDoke3BjdH0lXCI+PC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByb3cuaW5uZXJIVE1MID0gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtYXNzLXJlYWRvdXRcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtYXNzLWNoaXAgYmFsYW5jZWRcIj5TZWFsZWQgSmFyIEJhbGFuY2VkOiAke2xlZnRNYXNzTWcudG9Mb2NhbGVTdHJpbmcoKX0gbWc8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYDtcbiAgICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICAgIGJ0bi5jbGFzc05hbWUgPSAnYnRuLWJyYXNzIGdsb3cnO1xuICAgICAgICBidG4udGV4dENvbnRlbnQgPSAnRm9jdXMgTGVucyAmIElnbml0ZSBTYW1wbGUnO1xuICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uSWduaXRlKCkpO1xuICAgICAgICByb3cuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZG9ja0JvdHRvbS5hcHBlbmRDaGlsZChyb3cpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChzdGVwID09PSAndmVyaWZ5X3NlYWxlZCcpIHtcbiAgICAgIGNvbnN0IHJvdyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgcm93LmNsYXNzTmFtZSA9ICdkb2NrLXJvdyc7XG4gICAgICByb3cuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibWFzcy1yZWFkb3V0XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1hc3MtY2hpcFwiPkJlZm9yZSBIZWF0aW5nOiAke2xlZnRNYXNzTWcudG9Mb2NhbGVTdHJpbmcoKX0gbWc8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWFzcy1jaGlwIGJhbGFuY2VkXCI+QWZ0ZXIgSGVhdGluZzogJHtsZWZ0TWFzc01nLnRvTG9jYWxlU3RyaW5nKCl9IG1nICgwIG1nIENoYW5nZSEpPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnYnRuLWJyYXNzIGdsb3cnO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gJ1JlY29yZCBDb25zZXJ2YXRpb24gb2YgTWFzcyc7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uUmVjb3JkQ29uc2VydmF0aW9uKCkpO1xuICAgICAgcm93LmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB0aGlzLmRvY2tCb3R0b20uYXBwZW5kQ2hpbGQocm93KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoc3RlcCA9PT0gJ3Vuc2VhbF9qYXInKSB7XG4gICAgICBjb25zdCByb3cgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHJvdy5jbGFzc05hbWUgPSAnZG9jay1yb3cnO1xuICAgICAgcm93LmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cIm1hc3MtcmVhZG91dFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtYXNzLWNoaXBcIj5PcmlnaW5hbCAke2V4cGVyaW1lbnQubWV0YWxOYW1lfTogJHtleHBlcmltZW50LnNhbXBsZU1hc3NNZy50b0xvY2FsZVN0cmluZygpfSBtZzwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtYXNzLWNoaXBcIj5Ob3cgVGVzdDogJHtleHBlcmltZW50Lm1vZGVyblByb2R1Y3R9IEFsb25lPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnYnRuLWJyYXNzIGdsb3cnO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gJ1JlbW92ZSBCZWxsIEphciAmIFdlaWdoIFNvbGlkJztcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25VbnNlYWxKYXIoKSk7XG4gICAgICByb3cuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIHRoaXMuZG9ja0JvdHRvbS5hcHBlbmRDaGlsZChyb3cpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBvcGVuTm9tZW5jbGF0dXJlUHV6emxlKHB1enpsZTogTm9tZW5jbGF0dXJlUHV6emxlRGVmKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVQdXp6bGUgPSBwdXp6bGU7XG4gICAgdGhpcy5zZWxlY3RlZEFsY2hlbWljYWxJZCA9IG51bGw7XG4gICAgdGhpcy5tYXRjaGVkSWRzLmNsZWFyKCk7XG5cbiAgICB0aGlzLm5vbWVuVGl0bGUudGV4dENvbnRlbnQgPSBwdXp6bGUudGl0bGU7XG4gICAgdGhpcy5ub21lbkZlZWRiYWNrLnRleHRDb250ZW50ID0gJyc7XG4gICAgdGhpcy5ub21lbkZlZWRiYWNrLmNsYXNzTGlzdC5yZW1vdmUoJ2Vycm9yJyk7XG4gICAgdGhpcy5idG5Ob21lbkRvbmUuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG5cbiAgICAvLyBEZXRlcm1pbmlzdGljIHNodWZmbGVkIG9yZGVyIGZvciByaWdodCBjb2x1bW4gc28gaXQgZG9lc24ndCBsaW5lIHVwIDEtdG8tMVxuICAgIGNvbnN0IHJpZ2h0UGFpcnMgPSBbLi4ucHV6emxlLnBhaXJzXS5zb3J0KChhLCBiKSA9PiBhLm1vZGVybi5sb2NhbGVDb21wYXJlKGIubW9kZXJuKSk7XG5cbiAgICB0aGlzLm5vbWVuTGVmdExpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgdGhpcy5ub21lblJpZ2h0TGlzdC5pbm5lckhUTUwgPSAnJztcblxuICAgIGZvciAoY29uc3QgcGFpciBvZiBwdXp6bGUucGFpcnMpIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnbm9tZW4tY2FyZCc7XG4gICAgICBidG4uZGF0YXNldC5pZCA9IHBhaXIuaWQ7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYDxzdHJvbmc+XCIke3BhaXIuYWxjaGVtaWNhbH1cIjwvc3Ryb25nPmA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZVNlbGVjdExlZnQocGFpci5pZCkpO1xuICAgICAgdGhpcy5ub21lbkxlZnRMaXN0LmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBwYWlyIG9mIHJpZ2h0UGFpcnMpIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnbm9tZW4tY2FyZCc7XG4gICAgICBidG4uZGF0YXNldC5pZCA9IHBhaXIuaWQ7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYDxzdHJvbmc+JHtwYWlyLm1vZGVybn08L3N0cm9uZz4gPHNwYW4gc3R5bGU9XCJvcGFjaXR5OjAuN1wiPigke3BhaXIuZm9ybXVsYX0pPC9zcGFuPjxzbWFsbD4ke3BhaXIuZGVmaW5pdGlvbn08L3NtYWxsPmA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZVNlbGVjdFJpZ2h0KHBhaXIpKTtcbiAgICAgIHRoaXMubm9tZW5SaWdodExpc3QuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG5cbiAgICB0aGlzLm5vbWVuTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVNlbGVjdExlZnQoaWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLm1hdGNoZWRJZHMuaGFzKGlkKSkgcmV0dXJuO1xuICAgIHRoaXMuc2VsZWN0ZWRBbGNoZW1pY2FsSWQgPSBpZDtcbiAgICB0aGlzLm5vbWVuTGVmdExpc3QucXVlcnlTZWxlY3RvckFsbCgnLm5vbWVuLWNhcmQnKS5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgY29uc3Qgbm9kZSA9IGVsIGFzIEhUTUxFbGVtZW50O1xuICAgICAgbm9kZS5jbGFzc0xpc3QudG9nZ2xlKCdzZWxlY3RlZCcsIG5vZGUuZGF0YXNldC5pZCA9PT0gaWQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVTZWxlY3RSaWdodChyaWdodFBhaXI6IE5vbWVuY2xhdHVyZVBhaXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2VsZWN0ZWRBbGNoZW1pY2FsSWQgfHwgdGhpcy5tYXRjaGVkSWRzLmhhcyhyaWdodFBhaXIuaWQpKSByZXR1cm47XG5cbiAgICBjb25zdCBsZWZ0QnRuID0gdGhpcy5ub21lbkxlZnRMaXN0LnF1ZXJ5U2VsZWN0b3IoXG4gICAgICBgW2RhdGEtaWQ9XCIke3RoaXMuc2VsZWN0ZWRBbGNoZW1pY2FsSWR9XCJdYFxuICAgICkgYXMgSFRNTEJ1dHRvbkVsZW1lbnQgfCBudWxsO1xuICAgIGNvbnN0IHJpZ2h0QnRuID0gdGhpcy5ub21lblJpZ2h0TGlzdC5xdWVyeVNlbGVjdG9yKFxuICAgICAgYFtkYXRhLWlkPVwiJHtyaWdodFBhaXIuaWR9XCJdYFxuICAgICkgYXMgSFRNTEJ1dHRvbkVsZW1lbnQgfCBudWxsO1xuXG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRBbGNoZW1pY2FsSWQgPT09IHJpZ2h0UGFpci5pZCkge1xuICAgICAgdGhpcy5tYXRjaGVkSWRzLmFkZChyaWdodFBhaXIuaWQpO1xuICAgICAgdGhpcy5zZWxlY3RlZEFsY2hlbWljYWxJZCA9IG51bGw7XG5cbiAgICAgIGxlZnRCdG4/LmNsYXNzTGlzdC5yZW1vdmUoJ3NlbGVjdGVkJyk7XG4gICAgICBsZWZ0QnRuPy5jbGFzc0xpc3QuYWRkKCdtYXRjaGVkJyk7XG4gICAgICBpZiAobGVmdEJ0bikgbGVmdEJ0bi5kaXNhYmxlZCA9IHRydWU7XG5cbiAgICAgIHJpZ2h0QnRuPy5jbGFzc0xpc3QuYWRkKCdtYXRjaGVkJyk7XG4gICAgICBpZiAocmlnaHRCdG4pIHJpZ2h0QnRuLmRpc2FibGVkID0gdHJ1ZTtcblxuICAgICAgdGhpcy5ub21lbkZlZWRiYWNrLmNsYXNzTGlzdC5yZW1vdmUoJ2Vycm9yJyk7XG4gICAgICB0aGlzLm5vbWVuRmVlZGJhY2sudGV4dENvbnRlbnQgPSBgTWF0Y2hlZCEgXCIke3JpZ2h0UGFpci5hbGNoZW1pY2FsfVwiIGlzIG5vdyBzeXN0ZW1hdGljYWxseSBuYW1lZCAke3JpZ2h0UGFpci5tb2Rlcm59ICgke3JpZ2h0UGFpci5mb3JtdWxhfSkuYDtcbiAgICAgIHRoaXMuY2Iub25Ob21lbmNsYXR1cmVNYXRjaGVkKHJpZ2h0UGFpcik7XG5cbiAgICAgIGlmICh0aGlzLmFjdGl2ZVB1enpsZSAmJiB0aGlzLm1hdGNoZWRJZHMuc2l6ZSA9PT0gdGhpcy5hY3RpdmVQdXp6bGUucGFpcnMubGVuZ3RoKSB7XG4gICAgICAgIHRoaXMuYnRuTm9tZW5Eb25lLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICByaWdodEJ0bj8uY2xhc3NMaXN0LmFkZCgnd3JvbmcnKTtcbiAgICAgIHNldFRpbWVvdXQoKCkgPT4gcmlnaHRCdG4/LmNsYXNzTGlzdC5yZW1vdmUoJ3dyb25nJyksIDQ1MCk7XG4gICAgICB0aGlzLm5vbWVuRmVlZGJhY2suY2xhc3NMaXN0LmFkZCgnZXJyb3InKTtcbiAgICAgIHRoaXMubm9tZW5GZWVkYmFjay50ZXh0Q29udGVudCA9ICdOb3QgcXVpdGVcdTIwMTRyZWFkIHRoZSBtb2Rlcm4gZGVmaW5pdGlvbiBjbHVlIGFuZCB0cnkgYW5vdGhlciBwYWlyISc7XG4gICAgICB0aGlzLmNiLm9uTm9tZW5jbGF0dXJlV3JvbmcoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG9wZW5Kb3VybmFsTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5yZW5kZXJKb3VybmFsQ29udGVudCgpO1xuICAgIHRoaXMuam91cm5hbE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJKb3VybmFsQ29udGVudCgpOiB2b2lkIHtcbiAgICB0aGlzLnRhYkV4cGVyaW1lbnRzLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRoaXMuam91cm5hbFRhYiA9PT0gJ2V4cGVyaW1lbnRzJyk7XG4gICAgdGhpcy50YWJOb21lbmNsYXR1cmUuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy5qb3VybmFsVGFiID09PSAnbm9tZW5jbGF0dXJlJyk7XG5cbiAgICB0aGlzLmpvdXJuYWxDb250ZW50LmlubmVySFRNTCA9ICcnO1xuXG4gICAgaWYgKHRoaXMuam91cm5hbFRhYiA9PT0gJ2V4cGVyaW1lbnRzJykge1xuICAgICAgaWYgKHRoaXMuY2FjaGVkRXhwZXJpbWVudHMubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIHRoaXMuam91cm5hbENvbnRlbnQuaW5uZXJIVE1MID1cbiAgICAgICAgICAnPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCI+Tm8gY29tcGxldGVkIGV4cGVyaW1lbnRzIHJlY29yZGVkIHlldC4gU2VhbCBhIGJlbGwgamFyIGFuZCBiYWxhbmNlIHRoZSBzY2FsZSB0byBsb2cgeW91ciBmaXJzdCBkaXNjb3ZlcnkhPC9wPic7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgZm9yIChjb25zdCByZWMgb2YgdGhpcy5jYWNoZWRFeHBlcmltZW50cykge1xuICAgICAgICBjb25zdCBkaXYgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgICAgZGl2LmNsYXNzTmFtZSA9ICdqb3VybmFsLWVudHJ5JztcbiAgICAgICAgZGl2LmlubmVySFRNTCA9IGBcbiAgICAgICAgICA8aDQ+JHtyZWMudGl0bGV9ICZtZGFzaDsgJHtyZWMubW9kZXJuUHJvZHVjdH08L2g0PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJsZWRnZXItZ3JpZFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImxlZGdlci1jZWxsXCI+PHNwYW4+U2VhbGVkIEJlZm9yZTwvc3Bhbj4ke3JlYy5pbml0aWFsU2VhbGVkTWcudG9Mb2NhbGVTdHJpbmcoKX0gbWc8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJsZWRnZXItY2VsbFwiPjxzcGFuPlNlYWxlZCBBZnRlcjwvc3Bhbj4ke3JlYy5wb3N0Q29tYnVzdGlvblNlYWxlZE1nLnRvTG9jYWxlU3RyaW5nKCl9IG1nPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibGVkZ2VyLWNlbGxcIj48c3Bhbj5PcmlnaW5hbCBNZXRhbDwvc3Bhbj4ke3JlYy5pbml0aWFsTWV0YWxNZy50b0xvY2FsZVN0cmluZygpfSBtZzwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImxlZGdlci1jZWxsXCI+PHNwYW4+RmluYWwgT3hpZGU8L3NwYW4+JHtyZWMuZmluYWxPeGlkZU1nLnRvTG9jYWxlU3RyaW5nKCl9IG1nICgrJHtyZWMub3h5Z2VuR2FpbmVkTWcudG9Mb2NhbGVTdHJpbmcoKX0gbWcgT1x1MjA4Mik8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC1zaXplOjE0cHg7IGNvbG9yOiM1ZjQ1MzM7XCI+JHtyZWMudGFrZWF3YXl9PC9kaXY+XG4gICAgICAgIGA7XG4gICAgICAgIHRoaXMuam91cm5hbENvbnRlbnQuYXBwZW5kQ2hpbGQoZGl2KTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBOb21lbmNsYXR1cmUgdGFiXG4gICAgY29uc3QgdW5sb2NrZWRTZXQgPSBuZXcgU2V0KHRoaXMuY2FjaGVkVW5sb2NrZWRJZHMpO1xuICAgIGNvbnN0IHVubG9ja2VkUGFpcnMgPSBBTExfTk9NRU5DTEFUVVJFX1BBSVJTLmZpbHRlcigocCkgPT4gdW5sb2NrZWRTZXQuaGFzKHAuaWQpKTtcbiAgICBpZiAodW5sb2NrZWRQYWlycy5sZW5ndGggPT09IDApIHtcbiAgICAgIHRoaXMuam91cm5hbENvbnRlbnQuaW5uZXJIVE1MID1cbiAgICAgICAgJzxwIGNsYXNzPVwibW9kYWwtYm9keVwiPkNvbXBsZXRlIE5vbWVuY2xhdHVyZSBXb3Jrc2hvcHMgYmV0d2VlbiBleHBlcmltZW50cyB0byByZWNvcmQgbW9kZXJuIHN5c3RlbWF0aWMgY2hlbWljYWwgbmFtZXMgaGVyZS48L3A+JztcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IHBhaXIgb2YgdW5sb2NrZWRQYWlycykge1xuICAgICAgY29uc3QgZGl2ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBkaXYuY2xhc3NOYW1lID0gJ2pvdXJuYWwtZW50cnknO1xuICAgICAgZGl2LmlubmVySFRNTCA9IGBcbiAgICAgICAgPGg0PiR7cGFpci5tb2Rlcm59ICgke3BhaXIuZm9ybXVsYX0pIDxzcGFuIHN0eWxlPVwiZm9udC13ZWlnaHQ6NDAwOyBmb250LXNpemU6MTRweDsgY29sb3I6IzVmNDUzMztcIj5mb3JtZXJseSBcIiR7cGFpci5hbGNoZW1pY2FsfVwiPC9zcGFuPjwvaDQ+XG4gICAgICAgIDxkaXYgc3R5bGU9XCJmb250LXNpemU6MTRweDtcIj4ke3BhaXIuZGVmaW5pdGlvbn08L2Rpdj5cbiAgICAgIGA7XG4gICAgICB0aGlzLmpvdXJuYWxDb250ZW50LmFwcGVuZENoaWxkKGRpdik7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNob3dDb21wbGV0aW9uKHNjb3JlOiBudW1iZXIsIGV4cENvdW50OiBudW1iZXIsIG5vbWVuQ291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuY29tcGxldGVTdW1tYXJ5LnRleHRDb250ZW50ID0gYFlvdSBjb21wbGV0ZWQgYWxsICR7ZXhwQ291bnR9IHNlYWxlZC1qYXIgcHJlY2lzaW9uIGV4cGVyaW1lbnRzIGFuZCBtb2Rlcm5pemVkICR7bm9tZW5Db3VudH0gYWxjaGVtaWNhbCB0ZXJtcywgZWFybmluZyAke3Njb3JlLnRvTG9jYWxlU3RyaW5nKCl9IHByZWNpc2lvbiBwb2ludHMhYDtcbiAgICB0aGlzLmNvbXBsZXRlTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNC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QVMsT0FBTyxPQUFPO0FBQ3pCLFVBQUk7QUFDRixjQUFNLFNBQVMsTUFBTTtBQUFBLE1BQ3ZCLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUVBLFVBQU0sV0FBVyxJQUFJLFNBQVM7QUFFOUIsVUFBTSxPQUFPLElBQUksZUFBQUcsUUFBTyxLQUFLO0FBQUEsTUFDM0IsTUFBTSxlQUFBQSxRQUFPO0FBQUEsTUFDYixRQUFRO0FBQUEsTUFDUixPQUFPLE9BQU87QUFBQSxNQUNkLFFBQVEsT0FBTztBQUFBLE1BQ2YsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixZQUFZLGVBQUFBLFFBQU8sTUFBTTtBQUFBLE1BQzNCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsTUFDaEI7QUFBQSxNQUNBLE9BQU8sQ0FBQyxRQUFRO0FBQUEsSUFDbEIsQ0FBQztBQUdELFNBQUssT0FBTyxLQUFLLGVBQUFBLFFBQU8sS0FBSyxPQUFPLE9BQU8sTUFBTTtBQUMvQyxZQUFNLFNBQVMsS0FBSztBQUNwQixVQUFJLFFBQVE7QUFDVixlQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ2pELFlBQUUsZUFBZTtBQUFBLFFBQ25CLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRixDQUFDO0FBRUQsVUFBTSxhQUFhLElBQUkseUJBQXlCLE1BQU0sUUFBUTtBQUM5RCxVQUFNLFdBQVcsS0FBSztBQUFBLEVBQ3hCO0FBRUEsT0FBSyxVQUFVOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJseCIsICJseSIsICJQaGFzZXIiXQp9Cg==
