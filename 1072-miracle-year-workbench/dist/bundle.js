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

  // src/audio.ts
  var AudioController = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "miracle_year_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async initAndPreload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/bgm_patent_office.mp3",
        tick: "assets/audio/sfx_tick.wav",
        chalk: "assets/audio/sfx_chalk.wav",
        photon_red: "assets/audio/sfx_photon_red.wav",
        photon_blue: "assets/audio/sfx_photon_blue.wav",
        stamp: "assets/audio/sfx_stamp.wav",
        complete: "assets/audio/sfx_complete.wav",
        click: "assets/audio/sfx_click.wav"
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playSfx(name, opts) {
      this.manager.playSfx(name, {
        volume: opts?.volume ?? 0.72,
        rate: opts?.rate ?? 1,
        jitter: name === "photon_blue" || name === "photon_red" ? 0.08 : 0.03
      });
    }
    toggleMute() {
      const next = this.manager.toggleMute();
      return next;
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };

  // src/content.ts
  var PAPER_ORDER = [
    "photoelectric",
    "brownian",
    "relativity",
    "mass_energy"
  ];
  var TUTORIAL_CARDS = [
    {
      id: "tut_1",
      speaker: "Lukas Halden \u2022 Guided Tutorial (1/3)",
      title: "Welcome to the 1905 Bern Patent Office!",
      body: "I\u2019m Lukas Halden, a patent clerk who loves solving physics puzzles between reviewing inventions. Today, you will recreate four revolutionary 1905 papers right here on my chalkboard workbench. Complete all four to earn your Miracle Year wax seals!",
      vocab: [
        {
          term: "Miracle Year (1905)",
          definition: "A famous year in science history when four short physics papers transformed how we understand light, atoms, time, and energy."
        }
      ],
      actionLabel: "Next: Meet Your Desk Tools \u2192",
      stepHint: "Tutorial Step 1 of 3"
    },
    {
      id: "tut_2",
      speaker: "Lukas Halden \u2022 Guided Tutorial (2/3)",
      title: "Your Two Precision Desk Tools",
      body: "Keep an eye on the top toolbar and desk! You have a Ticking Pocket Watch to measure time intervals and a Brass Compass to measure distances and angles. You can toggle either tool on or off anytime during an experiment.",
      vocab: [
        {
          term: "Pocket Watch",
          definition: "Measures steady seconds and lets you compare how fast two different clocks tick."
        },
        {
          term: "Brass Compass",
          definition: "Measures geometric paths, random-walk trails, and triangle angles on the chalkboard."
        }
      ],
      actionLabel: "Next: Choosing a Paper \u2192",
      stepHint: "Tutorial Step 2 of 3"
    },
    {
      id: "tut_3",
      speaker: "Lukas Halden \u2022 Guided Tutorial (3/3)",
      title: "Pick Any Paper to Begin!",
      body: "Four parchment dossiers sit ready on the workbench. Tap any dossier\u2014or click Paper I below\u2014to start. Whenever a new physics idea appears, I\u2019ll pop up with a friendly plain-language guide. Finish an experiment to press the crimson wax stamp!",
      vocab: [
        {
          term: "Scientific Method",
          definition: "Test a prediction, observe what really happens, and adjust your model\u2014just like a real 1905 physicist!"
        }
      ],
      actionLabel: "Open the Workbench!",
      stepHint: "Tutorial Step 3 of 3"
    }
  ];
  var PAPERS = {
    photoelectric: {
      id: "photoelectric",
      roman: "I",
      shortTitle: "Quantum Light",
      fullTitle: "Paper I: The Photoelectric Effect",
      subtitle: "Knock electrons off metal with light packets",
      formula: "E = h\xB7f",
      introCard: {
        id: "intro_photoelectric",
        speaker: "Lukas Halden \u2022 Paper I Guide",
        title: "Does Light Act Like Waves or Tiny Packets?",
        body: "Aim the brass lamp at the zinc metal plate. First, test bright Red light and watch if any electrons escape. Then switch to Blue/UV light! You\u2019ll discover that light\u2019s color (energy per packet)\u2014not just its brightness\u2014decides whether electrons pop loose.",
        vocab: [
          {
            term: "Photon (Light Quantum)",
            definition: "A tiny individual packet of light energy. Blue/UV photons pack more punch than red photons."
          },
          {
            term: "Frequency",
            definition: "How fast a light wave vibrates. Higher frequency means higher energy per photon."
          },
          {
            term: "Electron",
            definition: "A tiny negatively charged particle bound inside metal atoms that can be knocked free by a strong enough photon."
          }
        ],
        actionLabel: "Start Experiment I",
        stepHint: "Paper I \u2022 Quantum Light"
      },
      completionSummary: "Brilliant! Even blindingly bright red light could not free a single electron, yet blue/UV photons knocked electrons loose immediately. That proves light delivers energy in discrete packets called photons\u2014the birth of quantum physics!"
    },
    brownian: {
      id: "brownian",
      roman: "II",
      shortTitle: "Atomic Jitters",
      fullTitle: "Paper II: Brownian Motion",
      subtitle: "Track jittering pollen to prove atoms exist",
      formula: "\u27E8x\xB2\u27E9 \u221D t",
      introCard: {
        id: "intro_brownian",
        speaker: "Lukas Halden \u2022 Paper II Guide",
        title: "Why Do Pollen Grains Dance in Still Water?",
        body: "Peer through the brass microscope at tiny pollen grains floating in a drop of water. Even though the water looks calm, the pollen jitters wildly! Use the Brass Compass tracker to trace its zig-zag path, then turn on Atomic Vision to reveal the invisible culprit.",
        vocab: [
          {
            term: "Atom & Molecule",
            definition: "Microscopic building blocks of matter too small to see directly, constantly zipping around with heat energy."
          },
          {
            term: "Random Walk",
            definition: "A jagged, unpredictable zig-zag path caused by millions of tiny random bumps from every direction."
          }
        ],
        actionLabel: "Start Experiment II",
        stepHint: "Paper II \u2022 Atomic Theory"
      },
      completionSummary: "Superb! By tracing the pollen grain\u2019s jagged random walk and revealing the invisible water molecules bumping it from all sides, you proved that matter really is made of tiny moving atoms and molecules!"
    },
    relativity: {
      id: "relativity",
      roman: "III",
      shortTitle: "Light-Clocks",
      fullTitle: "Paper III: Special Relativity",
      subtitle: "Compare a station clock with a speeding train",
      formula: "\u0394t\u2032 = \u03B3\xB7\u0394t",
      introCard: {
        id: "intro_relativity",
        speaker: "Lukas Halden \u2022 Paper III Guide",
        title: "Can Speed Actually Slow Down Time?",
        body: "Here are two identical light-clocks: a pulse of light bouncing between two mirrors. One sits still at Bern Station; the other rides a super-fast train. Because the speed of light never changes, watch what happens to the diagonal path and the Pocket Watch when you speed up the train!",
        vocab: [
          {
            term: "Speed of Light (c)",
            definition: "The universe\u2019s ultimate speed limit (~300,000 km/s). Every observer always measures light moving at the exact same speed."
          },
          {
            term: "Time Dilation",
            definition: "Because light must travel a longer diagonal path on the moving train at the same speed c, each tick takes longer\u2014so time runs slower on the moving train!"
          }
        ],
        actionLabel: "Start Experiment III",
        stepHint: "Paper III \u2022 Special Relativity"
      },
      completionSummary: "Extraordinary! As the train approached the speed of light, the bouncing beam traced a longer diagonal triangle, making the train\u2019s clock tick noticeably slower than the station clock. Space and time are woven together!"
    },
    mass_energy: {
      id: "mass_energy",
      roman: "IV",
      shortTitle: "E = mc\xB2",
      fullTitle: "Paper IV: Mass-Energy Equivalence",
      subtitle: "Weigh a mass defect and unlock cosmic energy",
      formula: "E = m\xB7c\xB2",
      introCard: {
        id: "intro_mass_energy",
        speaker: "Lukas Halden \u2022 Paper IV Guide",
        title: "Is Matter Actually Frozen Energy?",
        body: "Place a split atom\u2019s pieces onto our precision brass balance scale. Notice something astonishing: the pieces weigh slightly less than the original whole atom! Where did that missing sliver of mass go? Multiply it by c\xB2 to find out!",
        vocab: [
          {
            term: "Mass Defect (\u0394m)",
            definition: "A tiny amount of missing mass that transforms directly into pure energy during nuclear reactions."
          },
          {
            term: "E = mc\xB2",
            definition: "Energy equals mass times the speed of light squared (a gigantic number: 90,000,000,000,000,000!). Even a speck of mass holds tremendous energy."
          }
        ],
        actionLabel: "Start Experiment IV",
        stepHint: "Paper IV \u2022 Mass & Energy"
      },
      completionSummary: "Magnificent! Multiplying even a tiny fraction of a gram by the speed of light squared releases enough energy to power an entire city. Mass and energy are two sides of the exact same coin!"
    }
  };
  var VICTORY_CARD = {
    id: "victory_all_four",
    speaker: "Lukas Halden \u2022 1905 Miracle Year Complete!",
    title: "All Four Breakthrough Papers Stamped!",
    body: "Congratulations, physicist! You have mastered Quantum Light (Photons), Atomic Theory (Brownian Motion), Special Relativity (Time Dilation), and Mass-Energy Equivalence (E = mc\xB2). Your Bern workbench has reshaped modern physics\u2014feel free to revisit any experiment anytime!",
    vocab: [
      {
        term: "Your 1905 Achievement",
        definition: "4 of 4 Miracle Year Papers Stamped \u2022 Master of Classical & Modern Physics Foundations."
      }
    ],
    actionLabel: "Return to Workbench",
    stepHint: "4/4 Papers Complete \u2605"
  };

  // src/experiments/brownian.ts
  var BrownianExperiment = class {
    id = "brownian";
    pollens = [];
    molecules = [];
    trail = [];
    flashes = [];
    tracking = false;
    showMolecules = false;
    temperature = 55;
    // 20..100
    trackSteps = 0;
    moleculeCollisionsSeen = 0;
    trailTimer = 0;
    atomsAhaShown = false;
    completed = false;
    completedTriggered = false;
    btnTrack = null;
    btnAtoms = null;
    enter(ctx, dockEl) {
      this.pollens = [];
      this.molecules = [];
      this.trail = [];
      this.flashes = [];
      this.tracking = false;
      this.showMolecules = false;
      this.temperature = 55;
      this.trackSteps = 0;
      this.moleculeCollisionsSeen = 0;
      this.trailTimer = 0;
      this.atomsAhaShown = false;
      this.completed = false;
      this.completedTriggered = false;
      this.pollens.push({ x: 0, y: 0, vx: 0, vy: 0, r: 0.11, featured: true });
      for (let i = 0; i < 6; i++) {
        const ang = i / 6 * Math.PI * 2;
        this.pollens.push({
          x: Math.cos(ang) * (0.45 + Math.random() * 0.25),
          y: Math.sin(ang) * (0.45 + Math.random() * 0.25),
          vx: 0,
          vy: 0,
          r: 0.075,
          featured: false
        });
      }
      for (let i = 0; i < 75; i++) {
        const a = Math.random() * Math.PI * 2;
        const rad = Math.sqrt(Math.random()) * 0.92;
        const spd = 0.7 + Math.random() * 0.7;
        const dir = Math.random() * Math.PI * 2;
        this.molecules.push({
          x: Math.cos(a) * rad,
          y: Math.sin(a) * rad,
          vx: Math.cos(dir) * spd,
          vy: Math.sin(dir) * spd
        });
      }
      this.trail.push({ x: 0, y: 0 });
      dockEl.innerHTML = "";
      const g1 = document.createElement("div");
      g1.className = "control-group";
      const btnTrack = document.createElement("button");
      btnTrack.className = "btn-primary";
      btnTrack.style.padding = "8px 15px";
      btnTrack.style.fontSize = "14px";
      btnTrack.textContent = "\u{1F4D0} Track Random Walk";
      btnTrack.addEventListener("click", () => {
        ctx.playSfx("click");
        this.tracking = !this.tracking;
        if (this.tracking) {
          ctx.tools.compassActive = true;
        }
        this.syncButtons();
      });
      this.btnTrack = btnTrack;
      const btnAtoms = document.createElement("button");
      btnAtoms.className = "btn-brass";
      btnAtoms.textContent = "\u{1F52C} Atomic Vision: OFF";
      btnAtoms.addEventListener("click", () => {
        ctx.playSfx("click");
        this.showMolecules = !this.showMolecules;
        this.syncButtons();
        if (this.showMolecules && !this.atomsAhaShown) {
          this.atomsAhaShown = true;
          ctx.showDialogue({
            id: "aha_atoms",
            speaker: "Lukas Halden \u2022 Aha! Discovery",
            title: "Invisible Water Molecules Revealed!",
            body: "Look at those tiny blue water molecules zipping around! Millions of them bombard the pollen grain from every side. When slightly more hit one side than the other, the pollen gets kicked\u2014creating that jagged random-walk trail!",
            vocab: [
              {
                term: "Thermal Motion",
                definition: "Warmer water makes molecules zip faster, causing bigger, faster jitters in the pollen grain."
              }
            ],
            actionLabel: "Watch the Collisions \u2192",
            stepHint: "Atomic Proof Unlocked!"
          });
        }
      });
      this.btnAtoms = btnAtoms;
      const tempGroup = document.createElement("div");
      tempGroup.className = "control-group";
      const tLabel = document.createElement("span");
      tLabel.className = "control-label";
      tLabel.textContent = "Water Temp:";
      const slider = document.createElement("input");
      slider.type = "range";
      slider.className = "brass-slider";
      slider.min = "25";
      slider.max = "100";
      slider.value = String(this.temperature);
      const readout = document.createElement("span");
      readout.className = "mono-readout";
      readout.textContent = `${Math.round(15 + this.temperature / 100 * 55)}\xB0C`;
      slider.addEventListener("input", () => {
        this.temperature = Number(slider.value);
        readout.textContent = `${Math.round(15 + this.temperature / 100 * 55)}\xB0C`;
      });
      g1.append(btnTrack, btnAtoms);
      tempGroup.append(tLabel, slider, readout);
      dockEl.append(g1, tempGroup);
    }
    syncButtons() {
      if (this.btnTrack) {
        this.btnTrack.textContent = this.tracking ? "\u{1F4D0} Tracking Active..." : "\u{1F4D0} Track Random Walk";
      }
      if (this.btnAtoms) {
        this.btnAtoms.textContent = this.showMolecules ? "\u{1F52C} Atomic Vision: ON" : "\u{1F52C} Atomic Vision: OFF";
        this.btnAtoms.classList.toggle("active", this.showMolecules);
      }
    }
    leave() {
    }
    getScope(ctx) {
      const b = ctx.boardRect;
      const radius = Math.min(b.w * 0.28, b.h * 0.41);
      const cx = b.x + b.w * 0.42;
      const cy = b.y + b.h * 0.53;
      return { cx, cy, radius };
    }
    update(dt, ctx) {
      const tempScale = 0.55 + this.temperature / 100 * 1.15;
      const featured = this.pollens[0];
      for (const m of this.molecules) {
        m.x += m.vx * tempScale * dt;
        m.y += m.vy * tempScale * dt;
        const distSq = m.x * m.x + m.y * m.y;
        if (distSq > 0.92 * 0.92) {
          const d = Math.sqrt(distSq);
          const nx = m.x / d;
          const ny = m.y / d;
          const dot = m.vx * nx + m.vy * ny;
          m.vx -= 2 * dot * nx;
          m.vy -= 2 * dot * ny;
          m.x = nx * 0.91;
          m.y = ny * 0.91;
        }
        for (const p of this.pollens) {
          const dx = p.x - m.x;
          const dy = p.y - m.y;
          const minDist = p.r + 0.025;
          if (dx * dx + dy * dy < minDist * minDist) {
            const d = Math.max(1e-3, Math.sqrt(dx * dx + dy * dy));
            const nx = dx / d;
            const ny = dy / d;
            p.vx += nx * 0.24 * tempScale;
            p.vy += ny * 0.24 * tempScale;
            m.vx = -nx * (0.7 + Math.random() * 0.5);
            m.vy = -ny * (0.7 + Math.random() * 0.5);
            m.x = p.x - nx * (minDist + 0.01);
            m.y = p.y - ny * (minDist + 0.01);
            if (p.featured && this.showMolecules) {
              this.flashes.push({ x: p.x - nx * p.r, y: p.y - ny * p.r, life: 0.28 });
              this.moleculeCollisionsSeen++;
              if (this.moleculeCollisionsSeen === 10) {
                ctx.onObjectiveChange();
              }
            }
          }
        }
      }
      for (const p of this.pollens) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= Math.pow(0.08, dt);
        p.vy *= Math.pow(0.08, dt);
        const maxR = 0.78 - p.r;
        const d = Math.hypot(p.x, p.y);
        if (d > maxR) {
          p.x = p.x / d * maxR;
          p.y = p.y / d * maxR;
          p.vx *= -0.5;
          p.vy *= -0.5;
        }
      }
      if (this.tracking && featured) {
        this.trailTimer += dt;
        if (this.trailTimer >= 0.28) {
          this.trailTimer = 0;
          const last = this.trail[this.trail.length - 1];
          if (!last || Math.hypot(featured.x - last.x, featured.y - last.y) > 0.012) {
            this.trail.push({ x: featured.x, y: featured.y });
            if (this.trail.length > 40) this.trail.shift();
            if (this.trackSteps < 12) {
              this.trackSteps++;
              ctx.playSfx("chalk", { volume: 0.32, rate: 0.9 + Math.random() * 0.25 });
              ctx.onObjectiveChange();
            }
          }
        }
      }
      for (let i = this.flashes.length - 1; i >= 0; i--) {
        this.flashes[i].life -= dt;
        if (this.flashes[i].life <= 0) this.flashes.splice(i, 1);
      }
      if (this.trackSteps >= 12 && this.moleculeCollisionsSeen >= 10 && !this.completedTriggered) {
        this.completed = true;
        this.completedTriggered = true;
        ctx.onObjectiveChange();
        ctx.onComplete();
      }
    }
    render(g, ctx) {
      const b = ctx.boardRect;
      const scope = this.getScope(ctx);
      g.save();
      g.fillStyle = "rgba(245, 235, 211, 0.92)";
      g.font = `700 ${Math.max(14, Math.min(20, b.w * 0.022))}px Spectral, Georgia, serif`;
      g.textAlign = "left";
      g.fillText("Paper II: Brownian Motion  (Atomic Proof)", b.x + 18, b.y + 28);
      g.save();
      g.beginPath();
      g.arc(scope.cx, scope.cy, scope.radius, 0, Math.PI * 2);
      g.clip();
      const waterGrad = g.createRadialGradient(
        scope.cx - scope.radius * 0.2,
        scope.cy - scope.radius * 0.2,
        scope.radius * 0.1,
        scope.cx,
        scope.cy,
        scope.radius
      );
      waterGrad.addColorStop(0, "#274f52");
      waterGrad.addColorStop(0.75, "#193538");
      waterGrad.addColorStop(1, "#0e2022");
      g.fillStyle = waterGrad;
      g.fillRect(scope.cx - scope.radius, scope.cy - scope.radius, scope.radius * 2, scope.radius * 2);
      g.strokeStyle = "rgba(245, 235, 211, 0.12)";
      g.lineWidth = 1;
      const step = scope.radius / 3;
      for (let k = -3; k <= 3; k++) {
        g.beginPath();
        g.moveTo(scope.cx + k * step, scope.cy - scope.radius);
        g.lineTo(scope.cx + k * step, scope.cy + scope.radius);
        g.stroke();
        g.beginPath();
        g.moveTo(scope.cx - scope.radius, scope.cy + k * step);
        g.lineTo(scope.cx + scope.radius, scope.cy + k * step);
        g.stroke();
      }
      if (this.showMolecules) {
        for (const m of this.molecules) {
          const mx = scope.cx + m.x * scope.radius;
          const my = scope.cy + m.y * scope.radius;
          g.fillStyle = "rgba(116, 224, 255, 0.78)";
          g.beginPath();
          g.arc(mx, my, 3.2, 0, Math.PI * 2);
          g.fill();
        }
      }
      if (this.trail.length > 1) {
        g.strokeStyle = "#f4c96b";
        g.lineWidth = 2.5;
        g.beginPath();
        this.trail.forEach((pt, idx) => {
          const px = scope.cx + pt.x * scope.radius;
          const py = scope.cy + pt.y * scope.radius;
          if (idx === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        });
        g.stroke();
        g.fillStyle = "#fff5d6";
        for (const pt of this.trail) {
          g.beginPath();
          g.arc(scope.cx + pt.x * scope.radius, scope.cy + pt.y * scope.radius, 2.5, 0, Math.PI * 2);
          g.fill();
        }
      }
      for (const p of this.pollens) {
        const px = scope.cx + p.x * scope.radius;
        const py = scope.cy + p.y * scope.radius;
        const pr = p.r * scope.radius;
        const pg = g.createRadialGradient(px - pr * 0.3, py - pr * 0.3, pr * 0.15, px, py, pr);
        if (p.featured) {
          pg.addColorStop(0, "#fff2a6");
          pg.addColorStop(0.65, "#e8a935");
          pg.addColorStop(1, "#8c5a14");
        } else {
          pg.addColorStop(0, "#c8b878");
          pg.addColorStop(1, "#6e6338");
        }
        g.fillStyle = pg;
        g.beginPath();
        g.arc(px, py, pr, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = p.featured ? "#fff7d6" : "rgba(255,240,200,0.35)";
        g.lineWidth = p.featured ? 2 : 1;
        g.stroke();
        if (p.featured && (this.tracking || ctx.tools.compassActive)) {
          g.strokeStyle = "#e8ba58";
          g.setLineDash([4, 3]);
          g.lineWidth = 1.6;
          g.beginPath();
          g.arc(px, py, pr + 7, 0, Math.PI * 2);
          g.stroke();
          g.setLineDash([]);
        }
      }
      for (const f of this.flashes) {
        g.fillStyle = `rgba(108, 229, 255, ${Math.min(1, f.life * 3.5)})`;
        g.beginPath();
        g.arc(scope.cx + f.x * scope.radius, scope.cy + f.y * scope.radius, 6, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
      g.strokeStyle = "#d49a38";
      g.lineWidth = 7;
      g.beginPath();
      g.arc(scope.cx, scope.cy, scope.radius + 3, 0, Math.PI * 2);
      g.stroke();
      g.strokeStyle = "#fff0c2";
      g.lineWidth = 1.5;
      g.beginPath();
      g.arc(scope.cx, scope.cy, scope.radius - 1, 0, Math.PI * 2);
      g.stroke();
      const noteX = scope.cx + scope.radius + 26;
      const noteW = b.x + b.w - noteX - 16;
      if (noteW > 120) {
        const noteY = b.y + b.h * 0.26;
        g.fillStyle = "rgba(245, 235, 211, 0.92)";
        g.font = "700 14px Spectral, Georgia, serif";
        g.textAlign = "left";
        g.fillText("Chalk Observation Log", noteX, noteY);
        g.fillStyle = "#e8ba58";
        g.font = "700 12px SpaceMono, monospace";
        g.fillText(`Trail Steps: ${Math.min(12, this.trackSteps)} / 12`, noteX, noteY + 28);
        g.fillText(`Atomic Hits: ${Math.min(10, this.moleculeCollisionsSeen)} / 10`, noteX, noteY + 50);
        g.fillStyle = "rgba(245, 235, 211, 0.78)";
        g.font = "400 13px Spectral, Georgia, serif";
        const hint1 = this.tracking ? "Compass locked! Watch the" : "Tap the microscope or press";
        const hint2 = this.tracking ? "golden zig-zag random walk." : "Track Random Walk below.";
        g.fillText(hint1, noteX, noteY + 84);
        g.fillText(hint2, noteX, noteY + 102);
        const hint3 = this.showMolecules ? "Blue dots = H\u2082O molecules!" : "Toggle Atomic Vision to see";
        const hint4 = this.showMolecules ? "Each bump kicks the pollen." : "what is kicking the pollen!";
        g.fillStyle = this.showMolecules ? "#6ce5ff" : "rgba(245, 235, 211, 0.78)";
        g.fillText(hint3, noteX, noteY + 132);
        g.fillText(hint4, noteX, noteY + 150);
      }
      g.restore();
    }
    onPointerDown(x, y, ctx) {
      const scope = this.getScope(ctx);
      if (Math.hypot(x - scope.cx, y - scope.cy) <= scope.radius + 10) {
        ctx.playSfx("click");
        this.tracking = true;
        ctx.tools.compassActive = true;
        this.syncButtons();
      }
    }
    onPointerMove() {
    }
    onPointerUp() {
    }
    getObjectives() {
      return [
        {
          label: `1. Track pollen random walk (${Math.min(12, this.trackSteps)}/12)`,
          done: this.trackSteps >= 12
        },
        {
          label: `2. Toggle Atomic Vision & observe hits (${Math.min(10, this.moleculeCollisionsSeen)}/10)`,
          done: this.moleculeCollisionsSeen >= 10
        }
      ];
    }
    isComplete() {
      return this.completed;
    }
    getDebugState() {
      return {
        tracking: this.tracking,
        showMolecules: this.showMolecules,
        trackSteps: this.trackSteps,
        moleculeCollisionsSeen: this.moleculeCollisionsSeen,
        completed: this.completed
      };
    }
  };

  // src/experiments/massEnergy.ts
  var C_SQUARED = 9e16;
  var MassEnergyExperiment = class {
    id = "mass_energy";
    weighed = false;
    tiltAngle = 0;
    // animated balance beam tilt
    targetTilt = 0;
    massGrams = 0.05;
    // 0.001g .. 1.000g
    energyWave = 0;
    // 0..1 golden light burst animation
    computedHighMass = false;
    defectAhaShown = false;
    completed = false;
    completedTriggered = false;
    btnWeigh = null;
    massReadout = null;
    enter(ctx, dockEl) {
      this.weighed = false;
      this.tiltAngle = 0;
      this.targetTilt = 0;
      this.massGrams = 0.05;
      this.energyWave = 0;
      this.computedHighMass = false;
      this.defectAhaShown = false;
      this.completed = false;
      this.completedTriggered = false;
      dockEl.innerHTML = "";
      const g1 = document.createElement("div");
      g1.className = "control-group";
      const btnWeigh = document.createElement("button");
      btnWeigh.className = "btn-primary";
      btnWeigh.style.padding = "8px 14px";
      btnWeigh.style.fontSize = "14px";
      btnWeigh.textContent = "\u2696 Weigh Split Atom";
      btnWeigh.addEventListener("click", () => {
        ctx.playSfx("chalk", { volume: 0.55 });
        this.weighed = true;
        this.targetTilt = -0.17;
        btnWeigh.textContent = "\u2713 Mass Defect Found!";
        ctx.onObjectiveChange();
        if (!this.defectAhaShown) {
          this.defectAhaShown = true;
          ctx.showDialogue({
            id: "aha_mass_defect",
            speaker: "Lukas Halden \u2022 Aha! Discovery",
            title: "The Missing Sliver of Mass!",
            body: "Look at the brass balance: the split pieces weigh slightly less than the original whole atom! That tiny missing sliver (\u0394m) didn\u2019t vanish\u2014it turned into pure energy. Now slide the mass defect up and press Compute E = mc\xB2!",
            vocab: [
              {
                term: "c\xB2 = 90,000,000,000,000,000",
                definition: "Because the speed of light (c) is huge, squaring it makes even a tiny speck of mass equal an astonishing amount of energy."
              }
            ],
            actionLabel: "Compute E = mc\xB2 \u2192",
            stepHint: "Mass Defect Discovered!"
          });
        }
      });
      this.btnWeigh = btnWeigh;
      const mLabel = document.createElement("span");
      mLabel.className = "control-label";
      mLabel.textContent = "Mass (m):";
      const slider = document.createElement("input");
      slider.type = "range";
      slider.className = "brass-slider";
      slider.min = "1";
      slider.max = "1000";
      slider.value = "50";
      const readout = document.createElement("span");
      readout.className = "mono-readout";
      readout.textContent = "0.050 g";
      this.massReadout = readout;
      slider.addEventListener("input", () => {
        this.massGrams = Number(slider.value) / 1e3;
        readout.textContent = `${this.massGrams.toFixed(3)} g`;
        ctx.onObjectiveChange();
      });
      const btnCompute = document.createElement("button");
      btnCompute.className = "btn-brass active";
      btnCompute.textContent = "\u2728 Compute E = m\xB7c\xB2";
      btnCompute.addEventListener("click", () => {
        ctx.playSfx("photon_blue", { rate: 0.85, volume: 0.65 });
        this.energyWave = 1;
        if (this.massGrams >= 0.5) {
          this.computedHighMass = true;
          ctx.onObjectiveChange();
        }
      });
      g1.append(btnWeigh, mLabel, slider, readout, btnCompute);
      dockEl.append(g1);
    }
    leave() {
    }
    getEnergyJoules() {
      const massKg = this.massGrams / 1e3;
      return massKg * C_SQUARED;
    }
    getRealWorldComparison(joules) {
      if (joules < 5e11) return "Powers a desk lamp for ~150 years!";
      if (joules < 15e12) return "Powers Bern\u2019s streetlamps for a month!";
      if (joules < 45e12) return "Powers a whole town for a full week!";
      return "Powers an entire city for a full day!";
    }
    update(dt, ctx) {
      this.tiltAngle += (this.targetTilt - this.tiltAngle) * Math.min(1, dt * 6);
      if (this.energyWave > 0) {
        this.energyWave = Math.max(0, this.energyWave - dt * 0.9);
      }
      if (this.weighed && this.computedHighMass && !this.completedTriggered) {
        this.completed = true;
        this.completedTriggered = true;
        ctx.onObjectiveChange();
        ctx.onComplete();
      }
    }
    render(g, ctx) {
      const b = ctx.boardRect;
      const joules = this.getEnergyJoules();
      const tj = joules / 1e12;
      g.save();
      g.fillStyle = "rgba(245, 235, 211, 0.92)";
      g.font = `700 ${Math.max(14, Math.min(20, b.w * 0.022))}px Spectral, Georgia, serif`;
      g.textAlign = "left";
      g.fillText("Paper IV: Mass-Energy Equivalence  (E = m\xB7c\xB2)", b.x + 18, b.y + 28);
      if (this.energyWave > 0.01) {
        const cx2 = b.x + b.w * 0.68;
        const cy = b.y + b.h * 0.54;
        const rad = b.w * 0.48 * (1.2 - this.energyWave * 0.5);
        const burst = g.createRadialGradient(cx2, cy, 6, cx2, cy, rad);
        burst.addColorStop(0, `rgba(255, 240, 180, ${this.energyWave * 0.55})`);
        burst.addColorStop(0.5, `rgba(232, 186, 88, ${this.energyWave * 0.25})`);
        burst.addColorStop(1, "rgba(232, 186, 88, 0)");
        g.fillStyle = burst;
        g.fillRect(b.x, b.y, b.w, b.h);
      }
      const scaleX = b.x + b.w * 0.28;
      const baseY = b.y + b.h * 0.82;
      const pivotY = b.y + b.h * 0.36;
      const armHalf = Math.min(105, b.w * 0.14);
      g.fillStyle = "#c98d2e";
      g.strokeStyle = "#fff0c2";
      g.lineWidth = 2;
      g.beginPath();
      g.roundRect(scaleX - 36, baseY - 12, 72, 14, 5);
      g.fill();
      g.stroke();
      g.beginPath();
      g.moveTo(scaleX, baseY - 12);
      g.lineTo(scaleX, pivotY);
      g.lineWidth = 6;
      g.strokeStyle = "#c98d2e";
      g.stroke();
      const lx = scaleX - Math.cos(this.tiltAngle) * armHalf;
      const ly = pivotY - Math.sin(this.tiltAngle) * armHalf;
      const rx = scaleX + Math.cos(this.tiltAngle) * armHalf;
      const ry = pivotY + Math.sin(this.tiltAngle) * armHalf;
      g.strokeStyle = "#f4c96b";
      g.lineWidth = 4.5;
      g.beginPath();
      g.moveTo(lx, ly);
      g.lineTo(rx, ry);
      g.stroke();
      g.fillStyle = "#fff0c2";
      g.beginPath();
      g.arc(scaleX, pivotY, 6, 0, Math.PI * 2);
      g.fill();
      this.drawPan(g, lx, ly, 46, "Whole Atom");
      g.fillStyle = "#e8ba58";
      g.beginPath();
      g.arc(lx, ly + 40, 12, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "#fff5d6";
      g.lineWidth = 1.5;
      g.stroke();
      this.drawPan(g, rx, ry, 46, this.weighed ? "Split Pieces" : "Empty Pan");
      if (this.weighed) {
        g.fillStyle = "#6ce5ff";
        g.beginPath();
        g.arc(rx - 9, ry + 42, 7.5, 0, Math.PI * 2);
        g.arc(rx + 9, ry + 42, 7.5, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#ffdf85";
        g.font = "700 12px SpaceMono, monospace";
        g.textAlign = "center";
        g.fillText("\u2212 \u0394m missing!", rx, ry - 12);
      }
      const panelX = b.x + b.w * 0.54;
      const panelY = b.y + b.h * 0.22;
      const panelW = b.w * 0.41;
      const panelH = b.h * 0.64;
      g.fillStyle = "rgba(15, 25, 22, 0.72)";
      g.strokeStyle = "rgba(232, 186, 88, 0.65)";
      g.lineWidth = 2;
      g.beginPath();
      g.roundRect(panelX, panelY, panelW, panelH, 12);
      g.fill();
      g.stroke();
      const cx = panelX + panelW * 0.5;
      g.fillStyle = "#fff2cc";
      g.font = `700 ${Math.max(18, Math.min(28, panelW * 0.08))}px Spectral, Georgia, serif`;
      g.textAlign = "center";
      g.fillText("E = m \xD7 c\xB2", cx, panelY + 34);
      g.fillStyle = "#e8ba58";
      g.font = "700 12.5px SpaceMono, monospace";
      g.fillText(`m = ${this.massGrams.toFixed(3)} g  (${(this.massGrams / 1e3).toExponential(1)} kg)`, cx, panelY + 60);
      g.fillText("c\xB2 = 9.0 \xD7 10\xB9\u2076 m\xB2/s\xB2", cx, panelY + 80);
      const meterX = panelX + 20;
      const meterW = panelW - 40;
      const meterY = panelY + 98;
      const meterH = 22;
      const fillFrac = Math.min(1, this.massGrams / 1);
      g.fillStyle = "rgba(255, 255, 255, 0.1)";
      g.beginPath();
      g.roundRect(meterX, meterY, meterW, meterH, 6);
      g.fill();
      const barGrad = g.createLinearGradient(meterX, meterY, meterX + meterW, meterY);
      barGrad.addColorStop(0, "#c98d2e");
      barGrad.addColorStop(0.6, "#f4c96b");
      barGrad.addColorStop(1, "#fff5cc");
      g.fillStyle = barGrad;
      g.beginPath();
      g.roundRect(meterX, meterY, Math.max(8, meterW * fillFrac), meterH, 6);
      g.fill();
      g.fillStyle = "#6ce5ff";
      g.font = `700 ${Math.max(14, Math.min(20, panelW * 0.06))}px SpaceMono, monospace`;
      g.fillText(`E = ${tj.toFixed(1)} Terajoules`, cx, meterY + 50);
      g.fillStyle = "#f5ebd3";
      g.font = "400 13.5px Spectral, Georgia, serif";
      g.fillText(this.getRealWorldComparison(joules), cx, meterY + 74);
      g.restore();
    }
    drawPan(g, x, y, drop, label) {
      g.strokeStyle = "rgba(245, 235, 211, 0.7)";
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - 24, y + drop);
      g.moveTo(x, y);
      g.lineTo(x + 24, y + drop);
      g.stroke();
      g.fillStyle = "#d49a38";
      g.beginPath();
      g.ellipse(x, y + drop + 4, 28, 7, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "#fff0c2";
      g.lineWidth = 1.2;
      g.stroke();
      g.fillStyle = "rgba(245, 235, 211, 0.85)";
      g.font = "700 11px SpaceMono, monospace";
      g.textAlign = "center";
      g.fillText(label, x, y + drop + 24);
    }
    onPointerDown(x, y, ctx) {
      const b = ctx.boardRect;
      if (!this.weighed && x >= b.x && x <= b.x + b.w * 0.5 && y >= b.y && y <= b.y + b.h) {
        this.btnWeigh?.click();
      }
    }
    onPointerMove() {
    }
    onPointerUp() {
    }
    getObjectives() {
      return [
        {
          label: this.weighed ? "\u2713 Weighed split atom & discovered the Mass Defect (\u0394m)" : "1. Press Weigh Split Atom on the brass balance",
          done: this.weighed
        },
        {
          label: this.computedHighMass ? "\u2713 Computed E = mc\xB2 at \u2265 0.50 g!" : "2. Slide Mass to \u2265 0.50 g and press Compute E = m\xB7c\xB2",
          done: this.computedHighMass
        }
      ];
    }
    isComplete() {
      return this.completed;
    }
    getDebugState() {
      return {
        weighed: this.weighed,
        massGrams: this.massGrams,
        computedHighMass: this.computedHighMass,
        completed: this.completed
      };
    }
  };

  // src/experiments/photoelectric.ts
  var BAND_INFO = {
    red: {
      label: "Red",
      color: "#ff5247",
      glow: "rgba(255, 82, 71, 0.35)",
      ev: 1.8,
      freqLabel: "1.8 eV"
    },
    green: {
      label: "Green",
      color: "#52e07a",
      glow: "rgba(82, 224, 122, 0.35)",
      ev: 2.3,
      freqLabel: "2.3 eV"
    },
    blue: {
      label: "Blue/UV",
      color: "#6ce5ff",
      glow: "rgba(108, 229, 255, 0.45)",
      ev: 3.6,
      freqLabel: "3.6 eV"
    }
  };
  var WORK_FUNCTION_EV = 2.8;
  var PhotoelectricExperiment = class {
    id = "photoelectric";
    band = "red";
    intensity = 55;
    // 15..100
    photons = [];
    electrons = [];
    sparks = [];
    spawnTimer = 0;
    redHitsHighIntensity = 0;
    testedRedHigh = false;
    redAhaShown = false;
    ejectedCount = 0;
    ammeterValue = 0;
    completed = false;
    completedTriggered = false;
    simTime = 0;
    dockBtns = {};
    intensityReadout = null;
    enter(ctx, dockEl) {
      this.band = "red";
      this.intensity = 55;
      this.photons = [];
      this.electrons = [];
      this.sparks = [];
      this.spawnTimer = 0;
      this.redHitsHighIntensity = 0;
      this.testedRedHigh = false;
      this.redAhaShown = false;
      this.ejectedCount = 0;
      this.ammeterValue = 0;
      this.completed = false;
      this.completedTriggered = false;
      this.simTime = 0;
      dockEl.innerHTML = "";
      const bandGroup = document.createElement("div");
      bandGroup.className = "control-group";
      const bandLabel = document.createElement("span");
      bandLabel.className = "control-label";
      bandLabel.textContent = "Light Color:";
      bandGroup.appendChild(bandLabel);
      ["red", "green", "blue"].forEach((b) => {
        const btn = document.createElement("button");
        btn.className = "btn-brass" + (b === this.band ? " active" : "");
        btn.textContent = BAND_INFO[b].label;
        btn.addEventListener("click", () => {
          ctx.playSfx("click");
          this.band = b;
          this.syncButtons();
        });
        this.dockBtns[b] = btn;
        bandGroup.appendChild(btn);
      });
      const intGroup = document.createElement("div");
      intGroup.className = "control-group";
      const intLabel = document.createElement("span");
      intLabel.className = "control-label";
      intLabel.textContent = "Brightness:";
      const slider = document.createElement("input");
      slider.type = "range";
      slider.className = "brass-slider";
      slider.min = "20";
      slider.max = "100";
      slider.value = String(this.intensity);
      const readout = document.createElement("span");
      readout.className = "mono-readout";
      readout.textContent = `${this.intensity}%`;
      this.intensityReadout = readout;
      slider.addEventListener("input", () => {
        this.intensity = Number(slider.value);
        readout.textContent = `${this.intensity}%`;
      });
      const pulseBtn = document.createElement("button");
      pulseBtn.className = "btn-primary";
      pulseBtn.style.padding = "8px 14px";
      pulseBtn.style.fontSize = "14px";
      pulseBtn.textContent = "\u26A1 Fire Burst";
      pulseBtn.addEventListener("click", () => {
        ctx.playSfx("chalk", { volume: 0.45 });
        this.spawnBurst(ctx, 5);
      });
      intGroup.append(intLabel, slider, readout, pulseBtn);
      dockEl.append(bandGroup, intGroup);
    }
    syncButtons() {
      ["red", "green", "blue"].forEach((b) => {
        const btn = this.dockBtns[b];
        if (btn) btn.classList.toggle("active", b === this.band);
      });
    }
    leave() {
      this.photons = [];
      this.electrons = [];
      this.sparks = [];
    }
    getGeometry(ctx) {
      const b = ctx.boardRect;
      const lampX = b.x + b.w * 0.16;
      const lampY = b.y + b.h * 0.48;
      const plateX = b.x + b.w * 0.64;
      const plateTop = b.y + b.h * 0.22;
      const plateBot = b.y + b.h * 0.78;
      const collectorX = b.x + b.w * 0.87;
      return { lampX, lampY, plateX, plateTop, plateBot, collectorX };
    }
    spawnBurst(ctx, count) {
      const g = this.getGeometry(ctx);
      for (let i = 0; i < count; i++) {
        const spreadY = (Math.random() - 0.5) * (g.plateBot - g.plateTop) * 0.68;
        this.photons.push({
          x: g.lampX + 26 + Math.random() * 14,
          y: g.lampY + spreadY * 0.25,
          vx: ctx.boardRect.w * 0.58 * (0.94 + Math.random() * 0.12),
          vy: spreadY * 0.9,
          band: this.band,
          phase: Math.random() * Math.PI * 2,
          bounced: false,
          alpha: 1
        });
      }
    }
    update(dt, ctx) {
      this.simTime += dt;
      const g = this.getGeometry(ctx);
      const ratePerSec = 1.6 + this.intensity / 100 * 6.5;
      this.spawnTimer += dt;
      if (this.spawnTimer >= 1 / ratePerSec) {
        this.spawnTimer = 0;
        this.spawnBurst(ctx, 1);
      }
      for (let i = this.photons.length - 1; i >= 0; i--) {
        const p = this.photons[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.phase += dt * (p.band === "blue" ? 22 : p.band === "green" ? 15 : 10);
        if (!p.bounced && p.x >= g.plateX - 8) {
          const info = BAND_INFO[p.band];
          if (info.ev >= WORK_FUNCTION_EV) {
            ctx.playSfx("photon_blue", { volume: 0.55 });
            this.electrons.push({
              x: g.plateX + 8,
              y: Math.max(g.plateTop + 14, Math.min(g.plateBot - 14, p.y)),
              vx: ctx.boardRect.w * (0.34 + Math.random() * 0.12),
              vy: (Math.random() - 0.5) * 40,
              alpha: 1
            });
            for (let s = 0; s < 5; s++) {
              this.sparks.push({
                x: g.plateX,
                y: p.y,
                vx: (Math.random() - 0.2) * 90,
                vy: (Math.random() - 0.5) * 90,
                color: "#6ce5ff",
                life: 0.35
              });
            }
            this.ejectedCount++;
            this.ammeterValue = Math.min(1, this.ammeterValue + 0.22);
            ctx.onObjectiveChange();
            this.photons.splice(i, 1);
            continue;
          } else {
            p.bounced = true;
            p.vx = -Math.abs(p.vx) * 0.45;
            p.vy = (Math.random() - 0.5) * 110;
            ctx.playSfx("photon_red", { volume: 0.35 });
            if (p.band === "red" && this.intensity >= 75) {
              this.redHitsHighIntensity++;
              if (this.redHitsHighIntensity >= 5 && !this.testedRedHigh) {
                this.testedRedHigh = true;
                ctx.onObjectiveChange();
                if (!this.redAhaShown) {
                  this.redAhaShown = true;
                  ctx.showDialogue({
                    id: "aha_red_light",
                    speaker: "Lukas Halden \u2022 Aha! Discovery",
                    title: "Bright Red Light Freed Zero Electrons!",
                    body: "Look at the ammeter: even when you cranked Red light up to high brightness, not a single electron escaped! Why? Because each red photon carries only 1.8 eV\u2014below the metal\u2019s 2.8 eV escape threshold. Try switching to Blue/UV light now!",
                    vocab: [
                      {
                        term: "Work Function (2.8 eV)",
                        definition: "The minimum energy a single photon needs to knock an electron free from this zinc metal plate."
                      }
                    ],
                    actionLabel: "Try Blue/UV Light \u2192",
                    stepHint: "Clue Discovered!"
                  });
                }
              }
            }
          }
        }
        if (p.bounced) {
          p.alpha -= dt * 2.2;
        }
        if (p.alpha <= 0 || p.x < ctx.boardRect.x - 40 || p.x > ctx.boardRect.x + ctx.boardRect.w + 40) {
          this.photons.splice(i, 1);
        }
      }
      for (let i = this.electrons.length - 1; i >= 0; i--) {
        const e = this.electrons[i];
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        if (e.x >= g.collectorX) {
          e.alpha -= dt * 4;
        }
        if (e.alpha <= 0 || e.x > g.collectorX + 24) {
          this.electrons.splice(i, 1);
        }
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= dt;
        if (s.life <= 0) this.sparks.splice(i, 1);
      }
      this.ammeterValue = Math.max(0, this.ammeterValue - dt * 0.35);
      if (this.testedRedHigh && this.ejectedCount >= 8 && !this.completedTriggered) {
        this.completed = true;
        this.completedTriggered = true;
        ctx.onObjectiveChange();
        ctx.onComplete();
      }
    }
    render(g, ctx) {
      const b = ctx.boardRect;
      const geom = this.getGeometry(ctx);
      const info = BAND_INFO[this.band];
      g.save();
      g.fillStyle = "rgba(245, 235, 211, 0.92)";
      g.font = `700 ${Math.max(14, Math.min(20, b.w * 0.022))}px Spectral, Georgia, serif`;
      g.textAlign = "left";
      g.fillText("Paper I: Photoelectric Effect  (E = h\xB7f)", b.x + 18, b.y + 28);
      const coneGrad = g.createLinearGradient(geom.lampX, geom.lampY, geom.plateX, geom.lampY);
      coneGrad.addColorStop(0, info.glow);
      coneGrad.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = coneGrad;
      g.beginPath();
      g.moveTo(geom.lampX + 18, geom.lampY - 16);
      g.lineTo(geom.plateX, geom.plateTop + 10);
      g.lineTo(geom.plateX, geom.plateBot - 10);
      g.lineTo(geom.lampX + 18, geom.lampY + 16);
      g.closePath();
      g.fill();
      g.fillStyle = "#c98d2e";
      g.strokeStyle = "#fff0c2";
      g.lineWidth = 2;
      g.beginPath();
      g.roundRect(geom.lampX - 28, geom.lampY - 24, 46, 48, 8);
      g.fill();
      g.stroke();
      g.fillStyle = info.color;
      g.beginPath();
      g.ellipse(geom.lampX + 18, geom.lampY, 7, 19, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#f5ebd3";
      g.font = "700 12px SpaceMono, monospace";
      g.textAlign = "center";
      g.fillText(info.freqLabel, geom.lampX - 5, geom.lampY + 42);
      const plateGrad = g.createLinearGradient(geom.plateX - 10, geom.plateTop, geom.plateX + 10, geom.plateBot);
      plateGrad.addColorStop(0, "#9fb1b8");
      plateGrad.addColorStop(0.5, "#d8e4e8");
      plateGrad.addColorStop(1, "#6f8187");
      g.fillStyle = plateGrad;
      g.strokeStyle = "#f5ebd3";
      g.lineWidth = 2;
      g.beginPath();
      g.roundRect(geom.plateX - 9, geom.plateTop, 18, geom.plateBot - geom.plateTop, 4);
      g.fill();
      g.stroke();
      g.fillStyle = "#6ce5ff";
      const slots = 6;
      for (let i = 0; i < slots; i++) {
        const ey = geom.plateTop + 22 + (geom.plateBot - geom.plateTop - 44) * i / (slots - 1);
        g.beginPath();
        g.arc(geom.plateX, ey + Math.sin(this.simTime * 4 + i) * 2, 4, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = "rgba(245, 235, 211, 0.85)";
      g.font = "700 12px SpaceMono, monospace";
      g.textAlign = "center";
      g.fillText("ZINC PLATE", geom.plateX, geom.plateTop - 10);
      g.fillStyle = "#e8ba58";
      g.fillText("Needs 2.8 eV", geom.plateX, geom.plateBot + 18);
      g.strokeStyle = "rgba(232, 186, 88, 0.75)";
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(geom.collectorX, geom.plateTop + 18);
      g.lineTo(geom.collectorX, geom.plateBot - 18);
      g.stroke();
      const meterX = geom.collectorX;
      const meterY = geom.plateTop - 4;
      const meterR = Math.max(22, Math.min(30, b.w * 0.036));
      g.fillStyle = "#182622";
      g.strokeStyle = "#e8ba58";
      g.lineWidth = 2.5;
      g.beginPath();
      g.arc(meterX, meterY, meterR, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      const angle = -Math.PI * 0.8 + this.ammeterValue * Math.PI * 0.65;
      g.strokeStyle = this.ammeterValue > 0.1 ? "#6ce5ff" : "#e8ba58";
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(meterX, meterY);
      g.lineTo(meterX + Math.cos(angle) * (meterR - 6), meterY + Math.sin(angle) * (meterR - 6));
      g.stroke();
      g.fillStyle = "#f5ebd3";
      g.font = "700 11px SpaceMono, monospace";
      g.fillText(`e\u207B: ${this.ejectedCount}/8`, meterX, meterY + meterR + 15);
      for (const p of this.photons) {
        const pInfo = BAND_INFO[p.band];
        g.save();
        g.globalAlpha = Math.max(0, p.alpha);
        g.strokeStyle = pInfo.color;
        g.lineWidth = 2.5;
        g.beginPath();
        for (let k = -10; k <= 10; k += 2) {
          const wy = Math.sin(p.phase + k * 0.65) * 4.5;
          if (k === -10) g.moveTo(p.x + k, p.y + wy);
          else g.lineTo(p.x + k, p.y + wy);
        }
        g.stroke();
        g.fillStyle = "#fff";
        g.beginPath();
        g.arc(p.x + 8, p.y, 3.2, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      for (const e of this.electrons) {
        g.save();
        g.globalAlpha = Math.max(0, e.alpha);
        g.fillStyle = "#6ce5ff";
        g.shadowColor = "#6ce5ff";
        g.shadowBlur = 10;
        g.beginPath();
        g.arc(e.x, e.y, 6, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#0e2228";
        g.font = "700 10px SpaceMono, monospace";
        g.textAlign = "center";
        g.fillText("-", e.x, e.y + 3.5);
        g.restore();
      }
      for (const s of this.sparks) {
        g.fillStyle = s.color;
        g.globalAlpha = Math.max(0, s.life * 2.8);
        g.beginPath();
        g.arc(s.x, s.y, 2.5, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
      const barW = Math.min(240, b.w * 0.36);
      const barX = b.x + b.w * 0.28;
      const barY = b.y + b.h - 32;
      g.fillStyle = "rgba(0,0,0,0.35)";
      g.fillRect(barX, barY, barW, 12);
      g.fillStyle = info.color;
      g.fillRect(barX, barY, barW * (info.ev / 4.2), 12);
      const threshX = barX + barW * (WORK_FUNCTION_EV / 4.2);
      g.strokeStyle = "#f5ebd3";
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(threshX, barY - 4);
      g.lineTo(threshX, barY + 16);
      g.stroke();
      g.fillStyle = "#f5ebd3";
      g.font = "700 11px SpaceMono, monospace";
      g.textAlign = "left";
      g.fillText(`Photon Energy: ${info.ev.toFixed(1)} eV  |  Threshold: 2.8 eV`, barX, barY - 7);
      if (ctx.tools.compassActive) {
        g.strokeStyle = "rgba(232, 186, 88, 0.55)";
        g.setLineDash([5, 5]);
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(geom.lampX + 18, geom.lampY);
        g.lineTo(geom.plateX, geom.lampY);
        g.stroke();
        g.setLineDash([]);
        g.fillStyle = "#e8ba58";
        g.font = "700 11px SpaceMono, monospace";
        g.textAlign = "center";
        g.fillText("\u03BB wavelength: " + (this.band === "red" ? "680 nm" : this.band === "green" ? "530 nm" : "340 nm"), (geom.lampX + geom.plateX) * 0.5, geom.lampY - 10);
      }
      g.restore();
    }
    onPointerDown(x, y, ctx) {
      const b = ctx.boardRect;
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        ctx.playSfx("chalk", { volume: 0.4 });
        this.spawnBurst(ctx, 4);
      }
    }
    onPointerMove() {
    }
    onPointerUp() {
    }
    getObjectives() {
      return [
        {
          label: this.testedRedHigh ? "\u2713 Tested Red light at high brightness (0 electrons!)" : "1. Crank Red light brightness \u2265 75% to test if electrons escape",
          done: this.testedRedHigh
        },
        {
          label: `2. Switch to Blue/UV light & eject electrons (${Math.min(8, this.ejectedCount)}/8)`,
          done: this.ejectedCount >= 8
        }
      ];
    }
    isComplete() {
      return this.completed;
    }
    getDebugState() {
      return {
        band: this.band,
        intensity: this.intensity,
        testedRedHigh: this.testedRedHigh,
        ejectedCount: this.ejectedCount,
        completed: this.completed
      };
    }
  };

  // src/experiments/relativity.ts
  var RelativityExperiment = class {
    id = "relativity";
    speedFrac = 0;
    // 0.00c to 0.85c
    running = true;
    showTriangle = true;
    stationPhase = 0;
    // 0..2 (0->1 down, 1->2 up)
    trainPhase = 0;
    stationTicks = 0;
    trainTicks = 0;
    fastStationTicks = 0;
    trainPosX = 0;
    diagTrail = [];
    dilationAhaShown = false;
    completed = false;
    completedTriggered = false;
    speedReadout = null;
    btnSync = null;
    enter(ctx, dockEl) {
      this.speedFrac = 0;
      this.running = true;
      this.showTriangle = true;
      this.stationPhase = 0;
      this.trainPhase = 0;
      this.stationTicks = 0;
      this.trainTicks = 0;
      this.fastStationTicks = 0;
      this.trainPosX = 0;
      this.diagTrail = [];
      this.dilationAhaShown = false;
      this.completed = false;
      this.completedTriggered = false;
      ctx.tools.watchActive = true;
      dockEl.innerHTML = "";
      const speedGroup = document.createElement("div");
      speedGroup.className = "control-group";
      const sLabel = document.createElement("span");
      sLabel.className = "control-label";
      sLabel.textContent = "Train Speed:";
      const slider = document.createElement("input");
      slider.type = "range";
      slider.className = "brass-slider";
      slider.min = "0";
      slider.max = "85";
      slider.value = "0";
      const readout = document.createElement("span");
      readout.className = "mono-readout";
      readout.textContent = "0.00 c";
      this.speedReadout = readout;
      slider.addEventListener("input", () => {
        this.speedFrac = Number(slider.value) / 100;
        readout.textContent = `${this.speedFrac.toFixed(2)} c`;
        if (this.speedFrac >= 0.6 && !this.dilationAhaShown) {
          this.dilationAhaShown = true;
          ctx.showDialogue({
            id: "aha_time_dilation",
            speaker: "Lukas Halden \u2022 Aha! Discovery",
            title: "Look at That Diagonal Light Path!",
            body: "Because the train is racing forward while light bounces up and down at the fixed speed c, the beam must travel a longer diagonal path! Longer path at the same speed means each tick takes longer\u2014so the moving train\u2019s clock ticks slower than the station clock!",
            vocab: [
              {
                term: "Lorentz Factor (\u03B3)",
                definition: "Tells you how much slower time ticks on the moving train. At 0.80c, time runs 1.67\xD7 slower!"
              }
            ],
            actionLabel: "Measure Ticks with Pocket Watch \u2192",
            stepHint: "Time Dilation Observed!"
          });
        }
        ctx.onObjectiveChange();
      });
      const btnSync = document.createElement("button");
      btnSync.className = "btn-brass active";
      btnSync.textContent = "\u23F1 Pocket Watch: Running";
      btnSync.addEventListener("click", () => {
        ctx.playSfx("click");
        this.running = !this.running;
        btnSync.textContent = this.running ? "\u23F1 Pocket Watch: Running" : "\u23F1 Pocket Watch: Paused";
        btnSync.classList.toggle("active", this.running);
      });
      this.btnSync = btnSync;
      const btnReset = document.createElement("button");
      btnReset.className = "btn-brass";
      btnReset.textContent = "\u21BA Reset Ticks";
      btnReset.addEventListener("click", () => {
        ctx.playSfx("click");
        this.stationTicks = 0;
        this.trainTicks = 0;
        this.stationPhase = 0;
        this.trainPhase = 0;
        this.diagTrail = [];
      });
      const btnTri = document.createElement("button");
      btnTri.className = "btn-brass active";
      btnTri.textContent = "\u{1F4D0} Diagonal Path";
      btnTri.addEventListener("click", () => {
        ctx.playSfx("click");
        this.showTriangle = !this.showTriangle;
        btnTri.classList.toggle("active", this.showTriangle);
      });
      speedGroup.append(sLabel, slider, readout, btnSync, btnTri, btnReset);
      dockEl.append(speedGroup);
    }
    leave() {
    }
    getGamma() {
      return 1 / Math.sqrt(Math.max(0.05, 1 - this.speedFrac * this.speedFrac));
    }
    update(dt, ctx) {
      if (!this.running) return;
      const baseRate = 1.05;
      const gamma = this.getGamma();
      const prevStationHalf = Math.floor(this.stationPhase);
      this.stationPhase += dt * baseRate;
      if (Math.floor(this.stationPhase) > prevStationHalf) {
        this.stationTicks++;
        ctx.playSfx("tick", { rate: 1, volume: 0.45 });
        if (this.speedFrac >= 0.6) {
          this.fastStationTicks++;
          ctx.onObjectiveChange();
        }
      }
      const prevTrainHalf = Math.floor(this.trainPhase);
      this.trainPhase += dt * baseRate / gamma;
      if (Math.floor(this.trainPhase) > prevTrainHalf) {
        this.trainTicks++;
        ctx.playSfx("tick", { rate: 0.78, volume: 0.32 });
      }
      const trackW = ctx.boardRect.w * 0.78;
      const trainSpeedPx = this.speedFrac * ctx.boardRect.w * 0.32;
      this.trainPosX += trainSpeedPx * dt;
      if (this.trainPosX > trackW) {
        this.trainPosX -= trackW;
        this.diagTrail = [];
      }
      const trainNormY = this.getPulseY(this.trainPhase);
      this.diagTrail.push({ x: this.trainPosX, y: trainNormY });
      if (this.diagTrail.length > 90) this.diagTrail.shift();
      if (this.speedFrac >= 0.6 && this.fastStationTicks >= 4 && !this.completedTriggered) {
        this.completed = true;
        this.completedTriggered = true;
        ctx.onObjectiveChange();
        ctx.onComplete();
      }
    }
    getPulseY(phase) {
      const p = phase % 2;
      return p <= 1 ? p : 2 - p;
    }
    render(g, ctx) {
      const b = ctx.boardRect;
      const gamma = this.getGamma();
      g.save();
      g.fillStyle = "rgba(245, 235, 211, 0.92)";
      g.font = `700 ${Math.max(14, Math.min(20, b.w * 0.022))}px Spectral, Georgia, serif`;
      g.textAlign = "left";
      g.fillText("Paper III: Special Relativity  (Light-Clocks)", b.x + 18, b.y + 28);
      g.fillStyle = "#e8ba58";
      g.font = "700 13px SpaceMono, monospace";
      g.textAlign = "right";
      g.fillText(`Slowdown \u03B3 = ${gamma.toFixed(2)}\xD7`, b.x + b.w - 18, b.y + 28);
      const clockH = Math.max(54, b.h * 0.25);
      const stTop = b.y + b.h * 0.17;
      const stBot = stTop + clockH;
      const stX = b.x + b.w * 0.26;
      g.strokeStyle = "rgba(245, 235, 211, 0.28)";
      g.setLineDash([4, 4]);
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(stX, stTop);
      g.lineTo(stX, stBot);
      g.stroke();
      g.setLineDash([]);
      this.drawMirror(g, stX, stTop, 54);
      this.drawMirror(g, stX, stBot, 54);
      const stY = stTop + this.getPulseY(this.stationPhase) * clockH;
      this.drawLightPulse(g, stX, stY, "#f4c96b");
      g.fillStyle = "#f5ebd3";
      g.font = "700 13px Spectral, Georgia, serif";
      g.textAlign = "left";
      g.fillText("Station Clock (Still: 0.00 c)", stX + 46, stTop + 18);
      g.fillStyle = "#f4c96b";
      g.font = "700 15px SpaceMono, monospace";
      g.fillText(`Station Ticks: ${this.stationTicks}`, stX + 46, stTop + 42);
      const divY = b.y + b.h * 0.5;
      g.strokeStyle = "rgba(245, 235, 211, 0.18)";
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(b.x + 16, divY);
      g.lineTo(b.x + b.w - 16, divY);
      g.stroke();
      const trTop = b.y + b.h * 0.59;
      const trBot = trTop + clockH;
      const trackLeft = b.x + Math.max(150, b.w * 0.19);
      const trX = trackLeft + this.trainPosX * 0.82;
      g.strokeStyle = "rgba(232, 186, 88, 0.45)";
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(trackLeft - 36, trBot + 14);
      g.lineTo(b.x + b.w - 20, trBot + 14);
      g.stroke();
      if (this.showTriangle && this.diagTrail.length > 1) {
        g.strokeStyle = "rgba(108, 229, 255, 0.85)";
        g.lineWidth = 2.5;
        g.beginPath();
        this.diagTrail.forEach((pt, idx) => {
          const px = trackLeft + pt.x * 0.82;
          const py = trTop + pt.y * clockH;
          if (idx === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        });
        g.stroke();
      }
      g.strokeStyle = "rgba(232, 186, 88, 0.85)";
      g.fillStyle = "rgba(232, 186, 88, 0.1)";
      g.lineWidth = 2;
      g.beginPath();
      g.roundRect(trX - 42, trTop - 10, 84, clockH + 20, 8);
      g.fill();
      g.stroke();
      g.fillStyle = "#c98d2e";
      g.beginPath();
      g.arc(trX - 24, trBot + 11, 6, 0, Math.PI * 2);
      g.arc(trX + 24, trBot + 11, 6, 0, Math.PI * 2);
      g.fill();
      this.drawMirror(g, trX, trTop, 50);
      this.drawMirror(g, trX, trBot, 50);
      const trY = trTop + this.getPulseY(this.trainPhase) * clockH;
      this.drawLightPulse(g, trX, trY, "#6ce5ff");
      g.fillStyle = "#f5ebd3";
      g.font = "700 13px Spectral, Georgia, serif";
      g.textAlign = "left";
      g.fillText(`Moving Train Clock (${this.speedFrac.toFixed(2)} c)`, b.x + 20, divY + 20);
      g.fillStyle = "#6ce5ff";
      g.font = "700 15px SpaceMono, monospace";
      g.textAlign = "right";
      g.fillText(`Train Ticks: ${this.trainTicks}`, b.x + b.w - 20, divY + 20);
      g.restore();
    }
    drawMirror(g, cx, y, w) {
      g.fillStyle = "#e8ba58";
      g.fillRect(cx - w / 2, y - 3, w, 6);
      g.fillStyle = "#fff5d6";
      g.fillRect(cx - w / 2 + 3, y - 1, w - 6, 2);
    }
    drawLightPulse(g, x, y, color) {
      g.save();
      g.fillStyle = color;
      g.shadowColor = color;
      g.shadowBlur = 14;
      g.beginPath();
      g.arc(x, y, 7, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.arc(x, y, 3, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    onPointerDown() {
    }
    onPointerMove() {
    }
    onPointerUp() {
    }
    getObjectives() {
      return [
        {
          label: this.speedFrac >= 0.6 ? `\u2713 Train speed \u2265 0.60 c (now ${this.speedFrac.toFixed(2)} c)` : "1. Slide Train Speed up to at least 0.60 c",
          done: this.speedFrac >= 0.6
        },
        {
          label: `2. Measure 4 Station Ticks at high speed to see time dilation (${Math.min(4, this.fastStationTicks)}/4)`,
          done: this.fastStationTicks >= 4
        }
      ];
    }
    isComplete() {
      return this.completed;
    }
    getDebugState() {
      return {
        speedFrac: this.speedFrac,
        gamma: Number(this.getGamma().toFixed(2)),
        stationTicks: this.stationTicks,
        trainTicks: this.trainTicks,
        fastStationTicks: this.fastStationTicks,
        completed: this.completed
      };
    }
  };

  // src/workbench.ts
  var WorkbenchRenderer = class {
    motes = [];
    time = 0;
    paperHitBoxes = [];
    hoveredPaper = null;
    constructor() {
      for (let i = 0; i < 38; i++) {
        this.motes.push({
          x: Math.random() * 0.65,
          y: 0.1 + Math.random() * 0.72,
          r: 1.2 + Math.random() * 2.2,
          vx: 4e-3 + Math.random() * 8e-3,
          vy: (Math.random() - 0.5) * 5e-3,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    update(dt) {
      this.time += dt;
      for (const m of this.motes) {
        m.x += m.vx * dt;
        m.y += (m.vy + Math.sin(this.time * 1.4 + m.phase) * 4e-3) * dt;
        if (m.x > 0.7) {
          m.x = 0.05;
          m.y = 0.12 + Math.random() * 0.58;
        }
      }
    }
    setHover(x, y) {
      for (const box of this.paperHitBoxes) {
        if (x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h) {
          this.hoveredPaper = box.id;
          return box.id;
        }
      }
      this.hoveredPaper = null;
      return null;
    }
    /**
     * Computes a responsive chalkboard rectangle that sits nicely between the top HUD and bottom dock
     * across desktop (1280x720), editor pane (~820px), landscape phone (844x390), and portrait phone (390x844).
     */
    computeBoardRect(width, height) {
      const isShort = height < 480;
      const isNarrow = width < 640;
      const topSafe = isShort ? 92 : isNarrow ? 132 : 114;
      const botSafe = isShort ? 88 : isNarrow ? 156 : 108;
      const sidePad = isNarrow ? 12 : Math.max(28, width * 0.075);
      const w = Math.max(260, width - sidePad * 2);
      const h = Math.max(170, height - topSafe - botSafe);
      return {
        x: Math.round((width - w) * 0.5),
        y: Math.round(topSafe),
        w: Math.round(w),
        h: Math.round(h)
      };
    }
    renderBackdrop(g, width, height, assets, inExperiment) {
      if (assets.bgOffice && assets.bgOffice.complete && assets.bgOffice.naturalWidth > 0) {
        const img = assets.bgOffice;
        const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        const dx = (width - dw) * 0.5;
        const dy = (height - dh) * 0.5;
        g.drawImage(img, dx, dy, dw, dh);
      } else {
        g.fillStyle = "#182622";
        g.fillRect(0, 0, width, height);
      }
      const pulse = 0.92 + Math.sin(this.time * 1.8) * 0.08;
      const cone = g.createRadialGradient(
        width * 0.14,
        height * 0.2,
        10,
        width * 0.26,
        height * 0.45,
        Math.max(width, height) * 0.52
      );
      cone.addColorStop(0, `rgba(255, 224, 140, ${0.22 * pulse})`);
      cone.addColorStop(0.5, `rgba(232, 186, 88, ${0.09 * pulse})`);
      cone.addColorStop(1, "rgba(232, 186, 88, 0)");
      g.fillStyle = cone;
      g.fillRect(0, 0, width, height);
      for (const m of this.motes) {
        const alpha = 0.22 + 0.32 * (0.5 + 0.5 * Math.sin(this.time * 2.2 + m.phase));
        g.fillStyle = `rgba(255, 236, 178, ${alpha})`;
        g.beginPath();
        g.arc(m.x * width, m.y * height, m.r, 0, Math.PI * 2);
        g.fill();
      }
      const board = this.computeBoardRect(width, height);
      g.save();
      g.fillStyle = inExperiment ? "rgba(23, 39, 34, 0.92)" : "rgba(23, 39, 34, 0.78)";
      g.strokeStyle = "#6f4824";
      g.lineWidth = 6;
      g.beginPath();
      g.roundRect(board.x, board.y, board.w, board.h, 10);
      g.fill();
      g.stroke();
      g.strokeStyle = "rgba(232, 186, 88, 0.35)";
      g.lineWidth = 1.5;
      g.beginPath();
      g.roundRect(board.x + 5, board.y + 5, board.w - 10, board.h - 10, 7);
      g.stroke();
      g.restore();
      return board;
    }
    renderWorkbenchHub(g, board, completed, assets, tools) {
      g.save();
      const titleSize = Math.max(15, Math.min(24, board.w * 0.028));
      g.fillStyle = "rgba(245, 235, 211, 0.95)";
      g.font = `700 ${titleSize}px Spectral, Georgia, serif`;
      g.textAlign = "center";
      g.fillText("1905 Miracle Year \u2014 Select a Paper to Investigate", board.x + board.w * 0.5, board.y + Math.max(28, board.h * 0.1));
      const isGrid2x2 = board.w < 680 || board.h > board.w * 0.85;
      const cols = isGrid2x2 ? 2 : 4;
      const rows = isGrid2x2 ? 2 : 1;
      const padX = Math.max(14, board.w * 0.035);
      const gap = Math.max(10, Math.min(18, board.w * 0.02));
      const topOff = Math.max(44, board.h * 0.17);
      const botOff = Math.max(16, board.h * 0.08);
      const availW = board.w - padX * 2 - gap * (cols - 1);
      const availH = board.h - topOff - botOff - gap * (rows - 1);
      const cardW = availW / cols;
      const cardH = Math.min(availH, isGrid2x2 ? availH : board.h * 0.66);
      this.paperHitBoxes = [];
      PAPER_ORDER.forEach((id, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const cx = board.x + padX + col * (cardW + gap);
        const cy = board.y + topOff + row * (cardH + gap);
        const meta = PAPERS[id];
        const isDone = completed[id];
        const isHover = this.hoveredPaper === id;
        this.paperHitBoxes.push({ id, x: cx, y: cy, w: cardW, h: cardH });
        g.save();
        if (isHover) {
          g.translate(0, -4);
        }
        if (isDone) {
          g.shadowColor = "rgba(244, 201, 107, 0.55)";
          g.shadowBlur = 18;
        } else {
          g.shadowColor = "rgba(0, 0, 0, 0.45)";
          g.shadowBlur = 10;
        }
        const pg = g.createLinearGradient(cx, cy, cx, cy + cardH);
        pg.addColorStop(0, "#faf1db");
        pg.addColorStop(1, "#e6d2a4");
        g.fillStyle = pg;
        g.strokeStyle = isDone ? "#b52c28" : isHover ? "#fff0c2" : "#9c7432";
        g.lineWidth = isDone || isHover ? 2.5 : 1.5;
        g.beginPath();
        g.roundRect(cx, cy, cardW, cardH, 8);
        g.fill();
        g.stroke();
        g.shadowBlur = 0;
        g.fillStyle = isDone ? "#b52c28" : "#1d2f29";
        g.beginPath();
        g.roundRect(cx + 10, cy + 10, 34, 22, 5);
        g.fill();
        g.fillStyle = "#fff3d1";
        g.font = "700 12px SpaceMono, monospace";
        g.textAlign = "center";
        g.fillText(meta.roman, cx + 27, cy + 25);
        g.fillStyle = "#5c4322";
        g.font = "700 12px SpaceMono, monospace";
        g.textAlign = "right";
        g.fillText(meta.formula, cx + cardW - 10, cy + 25);
        g.fillStyle = "#241a12";
        const fTitle = Math.max(13, Math.min(18, cardW * 0.1));
        g.font = `700 ${fTitle}px Spectral, Georgia, serif`;
        g.textAlign = "left";
        g.fillText(meta.shortTitle, cx + 12, cy + Math.max(54, cardH * 0.42));
        g.fillStyle = "#4e3d2c";
        g.font = `400 ${Math.max(11.5, Math.min(13.5, cardW * 0.075))}px Spectral, Georgia, serif`;
        this.drawWrappedText(g, meta.subtitle, cx + 12, cy + Math.max(72, cardH * 0.56), cardW - 24, 16);
        if (isDone) {
          const sx = cx + cardW - 28;
          const sy = cy + cardH - 26;
          g.fillStyle = "#b52c28";
          g.beginPath();
          g.arc(sx, sy, 16, 0, Math.PI * 2);
          g.fill();
          g.strokeStyle = "#f4c96b";
          g.lineWidth = 2;
          g.stroke();
          g.fillStyle = "#fff5d6";
          g.font = "700 13px SpaceMono, monospace";
          g.textAlign = "center";
          g.fillText("\u2605", sx, sy + 5);
          g.fillStyle = "#7b1a17";
          g.font = "700 11.5px SpaceMono, monospace";
          g.textAlign = "left";
          g.fillText("STAMPED \u2713", cx + 12, cy + cardH - 14);
        } else {
          g.fillStyle = "#1d4a3a";
          g.font = "700 11.5px SpaceMono, monospace";
          g.textAlign = "left";
          g.fillText("TAP TO TEST \u2192", cx + 12, cy + cardH - 14);
        }
        g.restore();
      });
      this.renderActiveToolsOverlay(g, board, assets, tools);
      g.restore();
    }
    renderActiveToolsOverlay(g, board, assets, tools) {
      if (tools.watchActive) {
        const size = Math.max(54, Math.min(72, board.w * 0.08));
        const wx = board.x + 12;
        const wy = board.y + board.h - size - 10;
        g.save();
        if (assets.pocketWatch && assets.pocketWatch.complete) {
          g.drawImage(assets.pocketWatch, wx, wy, size, size);
        }
        const cx = wx + size * 0.5;
        const cy = wy + size * 0.52;
        const secAngle = tools.watchTimeSec % 60 / 60 * Math.PI * 2 - Math.PI / 2;
        g.strokeStyle = "#b52c28";
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(cx, cy);
        g.lineTo(cx + Math.cos(secAngle) * (size * 0.24), cy + Math.sin(secAngle) * (size * 0.24));
        g.stroke();
        g.fillStyle = "rgba(20, 32, 28, 0.88)";
        g.strokeStyle = "#e8ba58";
        g.lineWidth = 1.2;
        g.beginPath();
        g.roundRect(wx + size + 4, wy + size * 0.34, 62, 22, 5);
        g.fill();
        g.stroke();
        g.fillStyle = "#fff2cc";
        g.font = "700 11.5px SpaceMono, monospace";
        g.textAlign = "center";
        g.fillText(`${tools.watchTimeSec.toFixed(1)}s`, wx + size + 35, wy + size * 0.34 + 15);
        g.restore();
      }
      if (tools.compassActive && assets.brassCompass && assets.brassCompass.complete) {
        const ch = Math.max(58, Math.min(76, board.h * 0.2));
        const cw = ch * 0.52;
        const cx = board.x + board.w - cw - 12;
        const cy = board.y + board.h - ch - 10;
        g.save();
        g.globalAlpha = 0.92;
        g.drawImage(assets.brassCompass, cx, cy, cw, ch);
        g.restore();
      }
    }
    drawWrappedText(g, text, x, y, maxW, lineH) {
      const words = text.split(" ");
      let line = "";
      let curY = y;
      let lines = 0;
      for (const w of words) {
        const test = line ? `${line} ${w}` : w;
        if (g.measureText(test).width > maxW && line) {
          g.fillText(line, x, curY);
          line = w;
          curY += lineH;
          lines++;
          if (lines >= 2) break;
        } else {
          line = test;
        }
      }
      if (line && lines < 3) {
        g.fillText(line, x, curY);
      }
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    completed: {
      photoelectric: false,
      brownian: false,
      relativity: false,
      mass_energy: false
    },
    tutorialDone: false,
    score: 0
  };
  function loadImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }
  var MiracleYearGame = class {
    canvas;
    g;
    audio = new AudioController();
    workbench = new WorkbenchRenderer();
    assets = {
      bgOffice: null,
      clerkPortrait: null,
      pocketWatch: null,
      brassCompass: null,
      waxStamp: null
    };
    experiments = {
      photoelectric: new PhotoelectricExperiment(),
      brownian: new BrownianExperiment(),
      relativity: new RelativityExperiment(),
      mass_energy: new MassEnergyExperiment()
    };
    save = structuredClone(DEFAULT_SAVE);
    subScreen = "title";
    activeExperiment = null;
    tutorialStep = 0;
    paused = false;
    tools = {
      watchActive: true,
      compassActive: false,
      watchTimeSec: 0,
      lastTickSecond: 0
    };
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    // DOM elements
    uiLayer = document.getElementById("ui-layer");
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start-game");
    btnBackDesk = document.getElementById("btn-back-desk");
    hudModeTitle = document.getElementById("hud-mode-title");
    hudProgressText = document.getElementById("hud-progress-text");
    sealDotsEl = document.getElementById("seal-dots");
    btnToolWatch = document.getElementById("btn-tool-watch");
    btnToolCompass = document.getElementById("btn-tool-compass");
    btnGuide = document.getElementById("btn-guide");
    btnMute = document.getElementById("btn-mute");
    objectiveBar = document.getElementById("objective-bar");
    dockPanel = document.getElementById("dock-panel");
    dialogueModal = document.getElementById("dialogue-modal");
    dialogueSpeaker = document.getElementById("dialogue-speaker");
    dialogueTitle = document.getElementById("dialogue-title");
    dialogueBody = document.getElementById("dialogue-body");
    dialogueVocab = document.getElementById("dialogue-vocab");
    dialogueStepHint = document.getElementById("dialogue-step-hint");
    btnDialogueNext = document.getElementById("btn-dialogue-next");
    stampModal = document.getElementById("stamp-modal");
    stampTitle = document.getElementById("stamp-title");
    stampSummary = document.getElementById("stamp-summary");
    btnStampWorkbench = document.getElementById("btn-stamp-workbench");
    btnStampNext = document.getElementById("btn-stamp-next");
    onDialogueDone = null;
    dialogueOpen = false;
    stampOpen = false;
    lastRafTime = 0;
    constructor() {
      this.canvas = document.getElementById("game-canvas");
      const ctx = this.canvas.getContext("2d");
      if (!ctx) throw new Error("Could not acquire 2D canvas context");
      this.g = ctx;
      this.resize();
      window.addEventListener("resize", () => this.resize());
      this.bindUI();
      this.bindCanvasEvents();
      this.registerWindowHandle();
    }
    async boot() {
      await Promise.all([
        document.fonts?.ready?.catch(() => void 0),
        this.loadAssets(),
        this.audio.initAndPreload(),
        this.hydrateSave()
      ]);
      this.syncProgressHUD();
      this.syncToolButtons();
      this.syncMuteButton();
      this.renderWorkbenchDock();
      this.syncUiLayerVisibility();
      registerAutoSave(() => ({ miracle_year_save: this.save }), { intervalMs: 1e4 });
      this.lastRafTime = performance.now();
      requestAnimationFrame((t) => this.loop(t));
    }
    syncUiLayerVisibility() {
      const blocked = this.subScreen === "title" || this.dialogueOpen || this.stampOpen;
      this.uiLayer.style.display = blocked ? "none" : "flex";
    }
    async loadAssets() {
      const [bg, clerk, watch, compass, stamp] = await Promise.all([
        loadImage("assets/backgrounds/office_workbench.png"),
        loadImage("assets/sprites/clerk_portrait.png"),
        loadImage("assets/sprites/pocket_watch.png"),
        loadImage("assets/sprites/brass_compass.png"),
        loadImage("assets/sprites/wax_stamp.png")
      ]);
      this.assets = {
        bgOffice: bg,
        clerkPortrait: clerk,
        pocketWatch: watch,
        brassCompass: compass,
        waxStamp: stamp
      };
    }
    async hydrateSave() {
      const loaded = await loadState("miracle_year_save", DEFAULT_SAVE);
      const comp = loaded?.completed ?? DEFAULT_SAVE.completed;
      this.save = {
        schemaVersion: 1,
        completed: {
          photoelectric: Boolean(comp.photoelectric),
          brownian: Boolean(comp.brownian),
          relativity: Boolean(comp.relativity),
          mass_energy: Boolean(comp.mass_energy)
        },
        tutorialDone: Boolean(loaded?.tutorialDone),
        score: Number.isFinite(loaded?.score) ? Number(loaded?.score) : 0
      };
    }
    persistSave() {
      void saveState("miracle_year_save", this.save);
    }
    resize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
      this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
      this.g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    bindUI() {
      const startFromTitle = () => {
        if (this.subScreen !== "title") return;
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.titleOverlay.style.display = "none";
        this.subScreen = "workbench";
        this.renderWorkbenchDock();
        this.syncProgressHUD();
        if (!this.save.tutorialDone) {
          this.tutorialStep = 0;
          this.showTutorialStep(0);
        }
        this.syncUiLayerVisibility();
      };
      this.btnStart.addEventListener("click", startFromTitle);
      this.btnBackDesk.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.returnToWorkbench();
      });
      this.btnToolWatch.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("tick");
        this.tools.watchActive = !this.tools.watchActive;
        this.syncToolButtons();
      });
      this.btnToolCompass.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.tools.compassActive = !this.tools.compassActive;
        this.syncToolButtons();
      });
      this.btnGuide.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("chalk");
        if (this.activeExperiment) {
          this.showDialogue(PAPERS[this.activeExperiment].introCard);
        } else {
          this.showTutorialStep(0);
        }
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.syncMuteButton();
      });
      this.btnDialogueNext.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.closeDialogue();
      });
      this.btnStampWorkbench.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.stampModal.style.display = "none";
        this.stampOpen = false;
        this.returnToWorkbench();
        this.syncUiLayerVisibility();
      });
      this.btnStampNext.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.stampModal.style.display = "none";
        this.stampOpen = false;
        const nextUnfinished = PAPER_ORDER.find((id) => !this.save.completed[id]);
        if (nextUnfinished) {
          this.startExperiment(nextUnfinished);
        } else {
          this.returnToWorkbench();
          this.showDialogue(VICTORY_CARD);
        }
        this.syncUiLayerVisibility();
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          if (this.subScreen === "title") {
            e.preventDefault();
            startFromTitle();
          } else if (this.dialogueOpen) {
            e.preventDefault();
            this.closeDialogue();
          }
        } else if (e.key === "Escape") {
          if (this.dialogueOpen) {
            this.closeDialogue();
          } else if (this.activeExperiment) {
            this.returnToWorkbench();
          }
        }
      });
    }
    bindCanvasEvents() {
      const getPos = (ev) => {
        const rect = this.canvas.getBoundingClientRect();
        return { x: ev.clientX - rect.left, y: ev.clientY - rect.top };
      };
      this.canvas.addEventListener("pointerdown", (ev) => {
        this.audio.unlockAndStartBgm();
        if (this.dialogueOpen || this.stampOpen || this.subScreen === "title") return;
        const pos = getPos(ev);
        if (this.subScreen === "workbench") {
          const hit = this.workbench.setHover(pos.x, pos.y);
          if (hit) {
            this.audio.playSfx("chalk");
            this.startExperiment(hit);
          }
        } else if (this.subScreen === "experiment" && this.activeExperiment) {
          this.experiments[this.activeExperiment].onPointerDown(pos.x, pos.y, this.makeExpContext());
        }
      });
      this.canvas.addEventListener("pointermove", (ev) => {
        const pos = getPos(ev);
        if (this.subScreen === "workbench") {
          const hit = this.workbench.setHover(pos.x, pos.y);
          this.canvas.style.cursor = hit ? "pointer" : "default";
        } else if (this.subScreen === "experiment" && this.activeExperiment) {
          this.canvas.style.cursor = "crosshair";
          this.experiments[this.activeExperiment].onPointerMove(pos.x, pos.y, this.makeExpContext());
        }
      });
      this.canvas.addEventListener("pointerup", () => {
        if (this.subScreen === "experiment" && this.activeExperiment) {
          this.experiments[this.activeExperiment].onPointerUp();
        }
      });
    }
    showTutorialStep(idx) {
      const card = TUTORIAL_CARDS[idx];
      if (!card) {
        this.save.tutorialDone = true;
        this.persistSave();
        return;
      }
      this.tutorialStep = idx + 1;
      this.showDialogue(card, () => {
        if (idx + 1 < TUTORIAL_CARDS.length) {
          this.showTutorialStep(idx + 1);
        } else {
          this.save.tutorialDone = true;
          this.persistSave();
        }
      });
    }
    showDialogue(card, onDone) {
      this.dialogueSpeaker.textContent = card.speaker;
      this.dialogueTitle.textContent = card.title;
      this.dialogueBody.textContent = card.body;
      this.dialogueStepHint.textContent = card.stepHint ?? "";
      this.btnDialogueNext.textContent = card.actionLabel || "Got It";
      this.dialogueVocab.innerHTML = "";
      for (const v of card.vocab) {
        const item = document.createElement("div");
        item.className = "vocab-item";
        item.innerHTML = `<span class="vocab-term">${v.term}:</span> ${v.definition}`;
        this.dialogueVocab.appendChild(item);
      }
      this.onDialogueDone = onDone ?? null;
      this.dialogueOpen = true;
      this.dialogueModal.style.display = "flex";
      this.syncUiLayerVisibility();
    }
    closeDialogue() {
      this.dialogueModal.style.display = "none";
      this.dialogueOpen = false;
      this.syncUiLayerVisibility();
      const cb = this.onDialogueDone;
      this.onDialogueDone = null;
      if (cb) cb();
    }
    makeExpContext() {
      return {
        width: this.width,
        height: this.height,
        boardRect: this.workbench.computeBoardRect(this.width, this.height),
        tools: this.tools,
        playSfx: (name, opts) => this.audio.playSfx(name, opts),
        showDialogue: (card, onDone) => this.showDialogue(card, onDone),
        onObjectiveChange: () => this.renderObjectiveBar(),
        onComplete: () => this.handleExperimentComplete(),
        assets: this.assets
      };
    }
    startExperiment(id) {
      if (this.activeExperiment) {
        this.experiments[this.activeExperiment].leave();
      }
      this.activeExperiment = id;
      this.subScreen = "experiment";
      this.btnBackDesk.style.display = "inline-flex";
      this.hudModeTitle.textContent = PAPERS[id].fullTitle;
      const exp = this.experiments[id];
      exp.enter(this.makeExpContext(), this.dockPanel);
      this.renderObjectiveBar();
      this.syncToolButtons();
      this.showDialogue(PAPERS[id].introCard);
    }
    returnToWorkbench() {
      if (this.activeExperiment) {
        this.experiments[this.activeExperiment].leave();
        this.activeExperiment = null;
      }
      this.subScreen = "workbench";
      this.btnBackDesk.style.display = "none";
      this.hudModeTitle.textContent = "1905 Bern Workbench";
      this.objectiveBar.style.display = "none";
      this.renderWorkbenchDock();
      this.syncProgressHUD();
      this.syncUiLayerVisibility();
    }
    handleExperimentComplete() {
      if (!this.activeExperiment) return;
      const id = this.activeExperiment;
      const wasAlreadyDone = this.save.completed[id];
      this.save.completed[id] = true;
      const doneCount = this.getCompletedCount();
      this.save.score = Math.max(this.save.score, doneCount * 250);
      if (!wasAlreadyDone) {
        this.persistSave();
      }
      this.syncProgressHUD();
      this.audio.playSfx("stamp", { volume: 0.9 });
      setTimeout(() => this.audio.playSfx("complete", { volume: 0.8 }), 220);
      const meta = PAPERS[id];
      this.stampTitle.textContent = `${meta.fullTitle} \u2014 Stamped!`;
      this.stampSummary.textContent = meta.completionSummary;
      const remaining = PAPER_ORDER.find((p) => !this.save.completed[p]);
      this.btnStampNext.textContent = remaining ? `Next: ${PAPERS[remaining].shortTitle} \u2192` : "View Miracle Year Award \u2605";
      this.stampOpen = true;
      this.stampModal.style.display = "flex";
      this.syncUiLayerVisibility();
    }
    renderWorkbenchDock() {
      this.dockPanel.innerHTML = "";
      for (const id of PAPER_ORDER) {
        const meta = PAPERS[id];
        const done = this.save.completed[id];
        const btn = document.createElement("button");
        btn.className = "paper-dock-btn" + (done ? " completed" : "");
        btn.innerHTML = `
        <span class="paper-num">${done ? "\u2605" : meta.roman}</span>
        <span class="paper-btn-text">
          <span class="paper-btn-title">${meta.shortTitle}</span>
          <span class="paper-btn-sub">${meta.formula}${done ? " \u2022 Stamped" : ""}</span>
        </span>
      `;
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.playSfx("chalk");
          this.startExperiment(id);
        });
        this.dockPanel.appendChild(btn);
      }
    }
    renderObjectiveBar() {
      if (!this.activeExperiment) {
        this.objectiveBar.style.display = "none";
        return;
      }
      const steps = this.experiments[this.activeExperiment].getObjectives();
      this.objectiveBar.innerHTML = "";
      steps.forEach((s) => {
        const span = document.createElement("span");
        span.className = "obj-step" + (s.done ? " done" : "");
        span.textContent = s.label;
        this.objectiveBar.appendChild(span);
      });
      this.objectiveBar.style.display = "flex";
    }
    getCompletedCount() {
      return PAPER_ORDER.filter((id) => this.save.completed[id]).length;
    }
    syncProgressHUD() {
      const count = this.getCompletedCount();
      this.hudProgressText.textContent = `${count}/4`;
      const dots = this.sealDotsEl.querySelectorAll(".seal-dot");
      dots.forEach((dot) => {
        const paper = dot.dataset.paper;
        if (paper) {
          dot.classList.toggle("stamped", Boolean(this.save.completed[paper]));
        }
      });
    }
    syncToolButtons() {
      this.btnToolWatch.classList.toggle("active", this.tools.watchActive);
      this.btnToolCompass.classList.toggle("active", this.tools.compassActive);
    }
    syncMuteButton() {
      this.btnMute.textContent = this.audio.isMuted() ? "\u{1F507}" : "\u{1F50A}";
    }
    step(dt) {
      this.workbench.update(dt);
      if (this.tools.watchActive && this.subScreen !== "title" && !this.dialogueOpen && !this.stampOpen) {
        this.tools.watchTimeSec += dt;
        const wholeSec = Math.floor(this.tools.watchTimeSec);
        if (wholeSec > this.tools.lastTickSecond) {
          this.tools.lastTickSecond = wholeSec;
          if (this.activeExperiment !== "relativity") {
            this.audio.playSfx("tick", { volume: 0.16 });
          }
        }
      }
      if (this.subScreen === "experiment" && this.activeExperiment && !this.dialogueOpen && !this.stampOpen) {
        this.experiments[this.activeExperiment].update(dt, this.makeExpContext());
      }
    }
    render() {
      this.g.clearRect(0, 0, this.width, this.height);
      const inExp = this.subScreen === "experiment" && Boolean(this.activeExperiment);
      const board = this.workbench.renderBackdrop(this.g, this.width, this.height, this.assets, inExp);
      if (inExp && this.activeExperiment) {
        const ctx = this.makeExpContext();
        this.experiments[this.activeExperiment].render(this.g, ctx);
        this.workbench.renderActiveToolsOverlay(this.g, board, this.assets, this.tools);
      } else {
        this.workbench.renderWorkbenchHub(this.g, board, this.save.completed, this.assets, this.tools);
      }
    }
    loop(now) {
      const dt = Math.min(0.05, Math.max(1e-3, (now - this.lastRafTime) / 1e3));
      this.lastRafTime = now;
      if (!this.paused) {
        this.step(dt);
      }
      this.render();
      requestAnimationFrame((t) => this.loop(t));
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          const expDebug = self.activeExperiment ? self.experiments[self.activeExperiment].getDebugState() : void 0;
          const screen = self.subScreen === "title" ? "title" : "playing";
          return {
            screen,
            subScreen: self.subScreen,
            score: self.save.score,
            lives: 4,
            completedCount: self.getCompletedCount(),
            completed: { ...self.save.completed },
            activeExperiment: self.activeExperiment,
            tutorialStep: self.tutorialStep,
            dialogueOpen: self.dialogueOpen,
            stampOpen: self.stampOpen,
            watchActive: self.tools.watchActive,
            compassActive: self.tools.compassActive,
            player: { name: "Lukas Halden", x: Math.round(self.width * 0.5), y: Math.round(self.height * 0.5) },
            experimentDebug: expDebug
          };
        },
        sim(seconds) {
          const stepSize = 1 / 60;
          const steps = Math.max(1, Math.round(seconds / stepSize));
          for (let i = 0; i < steps; i++) {
            self.step(stepSize);
          }
          self.render();
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        startExperiment(id) {
          if (self.subScreen === "title") {
            self.titleOverlay.style.display = "none";
            self.subScreen = "workbench";
          }
          self.closeDialogue();
          self.startExperiment(id);
        },
        returnToWorkbench() {
          self.closeDialogue();
          self.stampModal.style.display = "none";
          self.stampOpen = false;
          self.returnToWorkbench();
        },
        dismissModal() {
          if (self.dialogueOpen) self.closeDialogue();
          if (self.stampOpen) {
            self.stampModal.style.display = "none";
            self.stampOpen = false;
          }
        }
      };
    }
  };
  var game = new MiracleYearGame();
  void game.boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvY29udGVudC50cyIsICIuLi9zcmMvZXhwZXJpbWVudHMvYnJvd25pYW4udHMiLCAiLi4vc3JjL2V4cGVyaW1lbnRzL21hc3NFbmVyZ3kudHMiLCAiLi4vc3JjL2V4cGVyaW1lbnRzL3Bob3RvZWxlY3RyaWMudHMiLCAiLi4vc3JjL2V4cGVyaW1lbnRzL3JlbGF0aXZpdHkudHMiLCAiLi4vc3JjL3dvcmtiZW5jaC50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuaW1wb3J0IHsgU2Z4TmFtZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgQXVkaW9Db250cm9sbGVyIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnbWlyYWNsZV95ZWFyX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0QW5kUHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5tYW5hZ2VyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9wYXRlbnRfb2ZmaWNlLm1wMycsXG4gICAgICB0aWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF90aWNrLndhdicsXG4gICAgICBjaGFsazogJ2Fzc2V0cy9hdWRpby9zZnhfY2hhbGsud2F2JyxcbiAgICAgIHBob3Rvbl9yZWQ6ICdhc3NldHMvYXVkaW8vc2Z4X3Bob3Rvbl9yZWQud2F2JyxcbiAgICAgIHBob3Rvbl9ibHVlOiAnYXNzZXRzL2F1ZGlvL3NmeF9waG90b25fYmx1ZS53YXYnLFxuICAgICAgc3RhbXA6ICdhc3NldHMvYXVkaW8vc2Z4X3N0YW1wLndhdicsXG4gICAgICBjb21wbGV0ZTogJ2Fzc2V0cy9hdWRpby9zZnhfY29tcGxldGUud2F2JyxcbiAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICAgIH0pO1xuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5U2Z4KG5hbWU6IFNmeE5hbWUsIG9wdHM/OiB7IHJhdGU/OiBudW1iZXI7IHZvbHVtZT86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngobmFtZSwge1xuICAgICAgdm9sdW1lOiBvcHRzPy52b2x1bWUgPz8gMC43MixcbiAgICAgIHJhdGU6IG9wdHM/LnJhdGUgPz8gMSxcbiAgICAgIGppdHRlcjogbmFtZSA9PT0gJ3Bob3Rvbl9ibHVlJyB8fCBuYW1lID09PSAncGhvdG9uX3JlZCcgPyAwLjA4IDogMC4wMyxcbiAgICB9KTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbmV4dCA9IHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIG5leHQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgRGlhbG9ndWVDYXJkLCBFeHBlcmltZW50SWQsIFBhcGVyTWV0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgUEFQRVJfT1JERVI6IEV4cGVyaW1lbnRJZFtdID0gW1xuICAncGhvdG9lbGVjdHJpYycsXG4gICdicm93bmlhbicsXG4gICdyZWxhdGl2aXR5JyxcbiAgJ21hc3NfZW5lcmd5Jyxcbl07XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9DQVJEUzogRGlhbG9ndWVDYXJkW10gPSBbXG4gIHtcbiAgICBpZDogJ3R1dF8xJyxcbiAgICBzcGVha2VyOiAnTHVrYXMgSGFsZGVuIFx1MjAyMiBHdWlkZWQgVHV0b3JpYWwgKDEvMyknLFxuICAgIHRpdGxlOiAnV2VsY29tZSB0byB0aGUgMTkwNSBCZXJuIFBhdGVudCBPZmZpY2UhJyxcbiAgICBib2R5OiAnSVx1MjAxOW0gTHVrYXMgSGFsZGVuLCBhIHBhdGVudCBjbGVyayB3aG8gbG92ZXMgc29sdmluZyBwaHlzaWNzIHB1enpsZXMgYmV0d2VlbiByZXZpZXdpbmcgaW52ZW50aW9ucy4gVG9kYXksIHlvdSB3aWxsIHJlY3JlYXRlIGZvdXIgcmV2b2x1dGlvbmFyeSAxOTA1IHBhcGVycyByaWdodCBoZXJlIG9uIG15IGNoYWxrYm9hcmQgd29ya2JlbmNoLiBDb21wbGV0ZSBhbGwgZm91ciB0byBlYXJuIHlvdXIgTWlyYWNsZSBZZWFyIHdheCBzZWFscyEnLFxuICAgIHZvY2FiOiBbXG4gICAgICB7XG4gICAgICAgIHRlcm06ICdNaXJhY2xlIFllYXIgKDE5MDUpJyxcbiAgICAgICAgZGVmaW5pdGlvbjogJ0EgZmFtb3VzIHllYXIgaW4gc2NpZW5jZSBoaXN0b3J5IHdoZW4gZm91ciBzaG9ydCBwaHlzaWNzIHBhcGVycyB0cmFuc2Zvcm1lZCBob3cgd2UgdW5kZXJzdGFuZCBsaWdodCwgYXRvbXMsIHRpbWUsIGFuZCBlbmVyZ3kuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBhY3Rpb25MYWJlbDogJ05leHQ6IE1lZXQgWW91ciBEZXNrIFRvb2xzIFx1MjE5MicsXG4gICAgc3RlcEhpbnQ6ICdUdXRvcmlhbCBTdGVwIDEgb2YgMycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3R1dF8yJyxcbiAgICBzcGVha2VyOiAnTHVrYXMgSGFsZGVuIFx1MjAyMiBHdWlkZWQgVHV0b3JpYWwgKDIvMyknLFxuICAgIHRpdGxlOiAnWW91ciBUd28gUHJlY2lzaW9uIERlc2sgVG9vbHMnLFxuICAgIGJvZHk6ICdLZWVwIGFuIGV5ZSBvbiB0aGUgdG9wIHRvb2xiYXIgYW5kIGRlc2shIFlvdSBoYXZlIGEgVGlja2luZyBQb2NrZXQgV2F0Y2ggdG8gbWVhc3VyZSB0aW1lIGludGVydmFscyBhbmQgYSBCcmFzcyBDb21wYXNzIHRvIG1lYXN1cmUgZGlzdGFuY2VzIGFuZCBhbmdsZXMuIFlvdSBjYW4gdG9nZ2xlIGVpdGhlciB0b29sIG9uIG9yIG9mZiBhbnl0aW1lIGR1cmluZyBhbiBleHBlcmltZW50LicsXG4gICAgdm9jYWI6IFtcbiAgICAgIHtcbiAgICAgICAgdGVybTogJ1BvY2tldCBXYXRjaCcsXG4gICAgICAgIGRlZmluaXRpb246ICdNZWFzdXJlcyBzdGVhZHkgc2Vjb25kcyBhbmQgbGV0cyB5b3UgY29tcGFyZSBob3cgZmFzdCB0d28gZGlmZmVyZW50IGNsb2NrcyB0aWNrLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0ZXJtOiAnQnJhc3MgQ29tcGFzcycsXG4gICAgICAgIGRlZmluaXRpb246ICdNZWFzdXJlcyBnZW9tZXRyaWMgcGF0aHMsIHJhbmRvbS13YWxrIHRyYWlscywgYW5kIHRyaWFuZ2xlIGFuZ2xlcyBvbiB0aGUgY2hhbGtib2FyZC4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGFjdGlvbkxhYmVsOiAnTmV4dDogQ2hvb3NpbmcgYSBQYXBlciBcdTIxOTInLFxuICAgIHN0ZXBIaW50OiAnVHV0b3JpYWwgU3RlcCAyIG9mIDMnLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0dXRfMycsXG4gICAgc3BlYWtlcjogJ0x1a2FzIEhhbGRlbiBcdTIwMjIgR3VpZGVkIFR1dG9yaWFsICgzLzMpJyxcbiAgICB0aXRsZTogJ1BpY2sgQW55IFBhcGVyIHRvIEJlZ2luIScsXG4gICAgYm9keTogJ0ZvdXIgcGFyY2htZW50IGRvc3NpZXJzIHNpdCByZWFkeSBvbiB0aGUgd29ya2JlbmNoLiBUYXAgYW55IGRvc3NpZXJcdTIwMTRvciBjbGljayBQYXBlciBJIGJlbG93XHUyMDE0dG8gc3RhcnQuIFdoZW5ldmVyIGEgbmV3IHBoeXNpY3MgaWRlYSBhcHBlYXJzLCBJXHUyMDE5bGwgcG9wIHVwIHdpdGggYSBmcmllbmRseSBwbGFpbi1sYW5ndWFnZSBndWlkZS4gRmluaXNoIGFuIGV4cGVyaW1lbnQgdG8gcHJlc3MgdGhlIGNyaW1zb24gd2F4IHN0YW1wIScsXG4gICAgdm9jYWI6IFtcbiAgICAgIHtcbiAgICAgICAgdGVybTogJ1NjaWVudGlmaWMgTWV0aG9kJyxcbiAgICAgICAgZGVmaW5pdGlvbjogJ1Rlc3QgYSBwcmVkaWN0aW9uLCBvYnNlcnZlIHdoYXQgcmVhbGx5IGhhcHBlbnMsIGFuZCBhZGp1c3QgeW91ciBtb2RlbFx1MjAxNGp1c3QgbGlrZSBhIHJlYWwgMTkwNSBwaHlzaWNpc3QhJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBhY3Rpb25MYWJlbDogJ09wZW4gdGhlIFdvcmtiZW5jaCEnLFxuICAgIHN0ZXBIaW50OiAnVHV0b3JpYWwgU3RlcCAzIG9mIDMnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFBBUEVSUzogUmVjb3JkPEV4cGVyaW1lbnRJZCwgUGFwZXJNZXRhPiA9IHtcbiAgcGhvdG9lbGVjdHJpYzoge1xuICAgIGlkOiAncGhvdG9lbGVjdHJpYycsXG4gICAgcm9tYW46ICdJJyxcbiAgICBzaG9ydFRpdGxlOiAnUXVhbnR1bSBMaWdodCcsXG4gICAgZnVsbFRpdGxlOiAnUGFwZXIgSTogVGhlIFBob3RvZWxlY3RyaWMgRWZmZWN0JyxcbiAgICBzdWJ0aXRsZTogJ0tub2NrIGVsZWN0cm9ucyBvZmYgbWV0YWwgd2l0aCBsaWdodCBwYWNrZXRzJyxcbiAgICBmb3JtdWxhOiAnRSA9IGhcdTAwQjdmJyxcbiAgICBpbnRyb0NhcmQ6IHtcbiAgICAgIGlkOiAnaW50cm9fcGhvdG9lbGVjdHJpYycsXG4gICAgICBzcGVha2VyOiAnTHVrYXMgSGFsZGVuIFx1MjAyMiBQYXBlciBJIEd1aWRlJyxcbiAgICAgIHRpdGxlOiAnRG9lcyBMaWdodCBBY3QgTGlrZSBXYXZlcyBvciBUaW55IFBhY2tldHM/JyxcbiAgICAgIGJvZHk6ICdBaW0gdGhlIGJyYXNzIGxhbXAgYXQgdGhlIHppbmMgbWV0YWwgcGxhdGUuIEZpcnN0LCB0ZXN0IGJyaWdodCBSZWQgbGlnaHQgYW5kIHdhdGNoIGlmIGFueSBlbGVjdHJvbnMgZXNjYXBlLiBUaGVuIHN3aXRjaCB0byBCbHVlL1VWIGxpZ2h0ISBZb3VcdTIwMTlsbCBkaXNjb3ZlciB0aGF0IGxpZ2h0XHUyMDE5cyBjb2xvciAoZW5lcmd5IHBlciBwYWNrZXQpXHUyMDE0bm90IGp1c3QgaXRzIGJyaWdodG5lc3NcdTIwMTRkZWNpZGVzIHdoZXRoZXIgZWxlY3Ryb25zIHBvcCBsb29zZS4nLFxuICAgICAgdm9jYWI6IFtcbiAgICAgICAge1xuICAgICAgICAgIHRlcm06ICdQaG90b24gKExpZ2h0IFF1YW50dW0pJyxcbiAgICAgICAgICBkZWZpbml0aW9uOiAnQSB0aW55IGluZGl2aWR1YWwgcGFja2V0IG9mIGxpZ2h0IGVuZXJneS4gQmx1ZS9VViBwaG90b25zIHBhY2sgbW9yZSBwdW5jaCB0aGFuIHJlZCBwaG90b25zLicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICB0ZXJtOiAnRnJlcXVlbmN5JyxcbiAgICAgICAgICBkZWZpbml0aW9uOiAnSG93IGZhc3QgYSBsaWdodCB3YXZlIHZpYnJhdGVzLiBIaWdoZXIgZnJlcXVlbmN5IG1lYW5zIGhpZ2hlciBlbmVyZ3kgcGVyIHBob3Rvbi4nLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgdGVybTogJ0VsZWN0cm9uJyxcbiAgICAgICAgICBkZWZpbml0aW9uOiAnQSB0aW55IG5lZ2F0aXZlbHkgY2hhcmdlZCBwYXJ0aWNsZSBib3VuZCBpbnNpZGUgbWV0YWwgYXRvbXMgdGhhdCBjYW4gYmUga25vY2tlZCBmcmVlIGJ5IGEgc3Ryb25nIGVub3VnaCBwaG90b24uJyxcbiAgICAgICAgfSxcbiAgICAgIF0sXG4gICAgICBhY3Rpb25MYWJlbDogJ1N0YXJ0IEV4cGVyaW1lbnQgSScsXG4gICAgICBzdGVwSGludDogJ1BhcGVyIEkgXHUyMDIyIFF1YW50dW0gTGlnaHQnLFxuICAgIH0sXG4gICAgY29tcGxldGlvblN1bW1hcnk6XG4gICAgICAnQnJpbGxpYW50ISBFdmVuIGJsaW5kaW5nbHkgYnJpZ2h0IHJlZCBsaWdodCBjb3VsZCBub3QgZnJlZSBhIHNpbmdsZSBlbGVjdHJvbiwgeWV0IGJsdWUvVVYgcGhvdG9ucyBrbm9ja2VkIGVsZWN0cm9ucyBsb29zZSBpbW1lZGlhdGVseS4gVGhhdCBwcm92ZXMgbGlnaHQgZGVsaXZlcnMgZW5lcmd5IGluIGRpc2NyZXRlIHBhY2tldHMgY2FsbGVkIHBob3RvbnNcdTIwMTR0aGUgYmlydGggb2YgcXVhbnR1bSBwaHlzaWNzIScsXG4gIH0sXG4gIGJyb3duaWFuOiB7XG4gICAgaWQ6ICdicm93bmlhbicsXG4gICAgcm9tYW46ICdJSScsXG4gICAgc2hvcnRUaXRsZTogJ0F0b21pYyBKaXR0ZXJzJyxcbiAgICBmdWxsVGl0bGU6ICdQYXBlciBJSTogQnJvd25pYW4gTW90aW9uJyxcbiAgICBzdWJ0aXRsZTogJ1RyYWNrIGppdHRlcmluZyBwb2xsZW4gdG8gcHJvdmUgYXRvbXMgZXhpc3QnLFxuICAgIGZvcm11bGE6ICdcdTI3RTh4XHUwMEIyXHUyN0U5IFx1MjIxRCB0JyxcbiAgICBpbnRyb0NhcmQ6IHtcbiAgICAgIGlkOiAnaW50cm9fYnJvd25pYW4nLFxuICAgICAgc3BlYWtlcjogJ0x1a2FzIEhhbGRlbiBcdTIwMjIgUGFwZXIgSUkgR3VpZGUnLFxuICAgICAgdGl0bGU6ICdXaHkgRG8gUG9sbGVuIEdyYWlucyBEYW5jZSBpbiBTdGlsbCBXYXRlcj8nLFxuICAgICAgYm9keTogJ1BlZXIgdGhyb3VnaCB0aGUgYnJhc3MgbWljcm9zY29wZSBhdCB0aW55IHBvbGxlbiBncmFpbnMgZmxvYXRpbmcgaW4gYSBkcm9wIG9mIHdhdGVyLiBFdmVuIHRob3VnaCB0aGUgd2F0ZXIgbG9va3MgY2FsbSwgdGhlIHBvbGxlbiBqaXR0ZXJzIHdpbGRseSEgVXNlIHRoZSBCcmFzcyBDb21wYXNzIHRyYWNrZXIgdG8gdHJhY2UgaXRzIHppZy16YWcgcGF0aCwgdGhlbiB0dXJuIG9uIEF0b21pYyBWaXNpb24gdG8gcmV2ZWFsIHRoZSBpbnZpc2libGUgY3VscHJpdC4nLFxuICAgICAgdm9jYWI6IFtcbiAgICAgICAge1xuICAgICAgICAgIHRlcm06ICdBdG9tICYgTW9sZWN1bGUnLFxuICAgICAgICAgIGRlZmluaXRpb246ICdNaWNyb3Njb3BpYyBidWlsZGluZyBibG9ja3Mgb2YgbWF0dGVyIHRvbyBzbWFsbCB0byBzZWUgZGlyZWN0bHksIGNvbnN0YW50bHkgemlwcGluZyBhcm91bmQgd2l0aCBoZWF0IGVuZXJneS4nLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgdGVybTogJ1JhbmRvbSBXYWxrJyxcbiAgICAgICAgICBkZWZpbml0aW9uOiAnQSBqYWdnZWQsIHVucHJlZGljdGFibGUgemlnLXphZyBwYXRoIGNhdXNlZCBieSBtaWxsaW9ucyBvZiB0aW55IHJhbmRvbSBidW1wcyBmcm9tIGV2ZXJ5IGRpcmVjdGlvbi4nLFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICAgIGFjdGlvbkxhYmVsOiAnU3RhcnQgRXhwZXJpbWVudCBJSScsXG4gICAgICBzdGVwSGludDogJ1BhcGVyIElJIFx1MjAyMiBBdG9taWMgVGhlb3J5JyxcbiAgICB9LFxuICAgIGNvbXBsZXRpb25TdW1tYXJ5OlxuICAgICAgJ1N1cGVyYiEgQnkgdHJhY2luZyB0aGUgcG9sbGVuIGdyYWluXHUyMDE5cyBqYWdnZWQgcmFuZG9tIHdhbGsgYW5kIHJldmVhbGluZyB0aGUgaW52aXNpYmxlIHdhdGVyIG1vbGVjdWxlcyBidW1waW5nIGl0IGZyb20gYWxsIHNpZGVzLCB5b3UgcHJvdmVkIHRoYXQgbWF0dGVyIHJlYWxseSBpcyBtYWRlIG9mIHRpbnkgbW92aW5nIGF0b21zIGFuZCBtb2xlY3VsZXMhJyxcbiAgfSxcbiAgcmVsYXRpdml0eToge1xuICAgIGlkOiAncmVsYXRpdml0eScsXG4gICAgcm9tYW46ICdJSUknLFxuICAgIHNob3J0VGl0bGU6ICdMaWdodC1DbG9ja3MnLFxuICAgIGZ1bGxUaXRsZTogJ1BhcGVyIElJSTogU3BlY2lhbCBSZWxhdGl2aXR5JyxcbiAgICBzdWJ0aXRsZTogJ0NvbXBhcmUgYSBzdGF0aW9uIGNsb2NrIHdpdGggYSBzcGVlZGluZyB0cmFpbicsXG4gICAgZm9ybXVsYTogJ1x1MDM5NHRcdTIwMzIgPSBcdTAzQjNcdTAwQjdcdTAzOTR0JyxcbiAgICBpbnRyb0NhcmQ6IHtcbiAgICAgIGlkOiAnaW50cm9fcmVsYXRpdml0eScsXG4gICAgICBzcGVha2VyOiAnTHVrYXMgSGFsZGVuIFx1MjAyMiBQYXBlciBJSUkgR3VpZGUnLFxuICAgICAgdGl0bGU6ICdDYW4gU3BlZWQgQWN0dWFsbHkgU2xvdyBEb3duIFRpbWU/JyxcbiAgICAgIGJvZHk6ICdIZXJlIGFyZSB0d28gaWRlbnRpY2FsIGxpZ2h0LWNsb2NrczogYSBwdWxzZSBvZiBsaWdodCBib3VuY2luZyBiZXR3ZWVuIHR3byBtaXJyb3JzLiBPbmUgc2l0cyBzdGlsbCBhdCBCZXJuIFN0YXRpb247IHRoZSBvdGhlciByaWRlcyBhIHN1cGVyLWZhc3QgdHJhaW4uIEJlY2F1c2UgdGhlIHNwZWVkIG9mIGxpZ2h0IG5ldmVyIGNoYW5nZXMsIHdhdGNoIHdoYXQgaGFwcGVucyB0byB0aGUgZGlhZ29uYWwgcGF0aCBhbmQgdGhlIFBvY2tldCBXYXRjaCB3aGVuIHlvdSBzcGVlZCB1cCB0aGUgdHJhaW4hJyxcbiAgICAgIHZvY2FiOiBbXG4gICAgICAgIHtcbiAgICAgICAgICB0ZXJtOiAnU3BlZWQgb2YgTGlnaHQgKGMpJyxcbiAgICAgICAgICBkZWZpbml0aW9uOiAnVGhlIHVuaXZlcnNlXHUyMDE5cyB1bHRpbWF0ZSBzcGVlZCBsaW1pdCAofjMwMCwwMDAga20vcykuIEV2ZXJ5IG9ic2VydmVyIGFsd2F5cyBtZWFzdXJlcyBsaWdodCBtb3ZpbmcgYXQgdGhlIGV4YWN0IHNhbWUgc3BlZWQuJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIHRlcm06ICdUaW1lIERpbGF0aW9uJyxcbiAgICAgICAgICBkZWZpbml0aW9uOiAnQmVjYXVzZSBsaWdodCBtdXN0IHRyYXZlbCBhIGxvbmdlciBkaWFnb25hbCBwYXRoIG9uIHRoZSBtb3ZpbmcgdHJhaW4gYXQgdGhlIHNhbWUgc3BlZWQgYywgZWFjaCB0aWNrIHRha2VzIGxvbmdlclx1MjAxNHNvIHRpbWUgcnVucyBzbG93ZXIgb24gdGhlIG1vdmluZyB0cmFpbiEnLFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICAgIGFjdGlvbkxhYmVsOiAnU3RhcnQgRXhwZXJpbWVudCBJSUknLFxuICAgICAgc3RlcEhpbnQ6ICdQYXBlciBJSUkgXHUyMDIyIFNwZWNpYWwgUmVsYXRpdml0eScsXG4gICAgfSxcbiAgICBjb21wbGV0aW9uU3VtbWFyeTpcbiAgICAgICdFeHRyYW9yZGluYXJ5ISBBcyB0aGUgdHJhaW4gYXBwcm9hY2hlZCB0aGUgc3BlZWQgb2YgbGlnaHQsIHRoZSBib3VuY2luZyBiZWFtIHRyYWNlZCBhIGxvbmdlciBkaWFnb25hbCB0cmlhbmdsZSwgbWFraW5nIHRoZSB0cmFpblx1MjAxOXMgY2xvY2sgdGljayBub3RpY2VhYmx5IHNsb3dlciB0aGFuIHRoZSBzdGF0aW9uIGNsb2NrLiBTcGFjZSBhbmQgdGltZSBhcmUgd292ZW4gdG9nZXRoZXIhJyxcbiAgfSxcbiAgbWFzc19lbmVyZ3k6IHtcbiAgICBpZDogJ21hc3NfZW5lcmd5JyxcbiAgICByb21hbjogJ0lWJyxcbiAgICBzaG9ydFRpdGxlOiAnRSA9IG1jXHUwMEIyJyxcbiAgICBmdWxsVGl0bGU6ICdQYXBlciBJVjogTWFzcy1FbmVyZ3kgRXF1aXZhbGVuY2UnLFxuICAgIHN1YnRpdGxlOiAnV2VpZ2ggYSBtYXNzIGRlZmVjdCBhbmQgdW5sb2NrIGNvc21pYyBlbmVyZ3knLFxuICAgIGZvcm11bGE6ICdFID0gbVx1MDBCN2NcdTAwQjInLFxuICAgIGludHJvQ2FyZDoge1xuICAgICAgaWQ6ICdpbnRyb19tYXNzX2VuZXJneScsXG4gICAgICBzcGVha2VyOiAnTHVrYXMgSGFsZGVuIFx1MjAyMiBQYXBlciBJViBHdWlkZScsXG4gICAgICB0aXRsZTogJ0lzIE1hdHRlciBBY3R1YWxseSBGcm96ZW4gRW5lcmd5PycsXG4gICAgICBib2R5OiAnUGxhY2UgYSBzcGxpdCBhdG9tXHUyMDE5cyBwaWVjZXMgb250byBvdXIgcHJlY2lzaW9uIGJyYXNzIGJhbGFuY2Ugc2NhbGUuIE5vdGljZSBzb21ldGhpbmcgYXN0b25pc2hpbmc6IHRoZSBwaWVjZXMgd2VpZ2ggc2xpZ2h0bHkgbGVzcyB0aGFuIHRoZSBvcmlnaW5hbCB3aG9sZSBhdG9tISBXaGVyZSBkaWQgdGhhdCBtaXNzaW5nIHNsaXZlciBvZiBtYXNzIGdvPyBNdWx0aXBseSBpdCBieSBjXHUwMEIyIHRvIGZpbmQgb3V0IScsXG4gICAgICB2b2NhYjogW1xuICAgICAgICB7XG4gICAgICAgICAgdGVybTogJ01hc3MgRGVmZWN0IChcdTAzOTRtKScsXG4gICAgICAgICAgZGVmaW5pdGlvbjogJ0EgdGlueSBhbW91bnQgb2YgbWlzc2luZyBtYXNzIHRoYXQgdHJhbnNmb3JtcyBkaXJlY3RseSBpbnRvIHB1cmUgZW5lcmd5IGR1cmluZyBudWNsZWFyIHJlYWN0aW9ucy4nLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgdGVybTogJ0UgPSBtY1x1MDBCMicsXG4gICAgICAgICAgZGVmaW5pdGlvbjogJ0VuZXJneSBlcXVhbHMgbWFzcyB0aW1lcyB0aGUgc3BlZWQgb2YgbGlnaHQgc3F1YXJlZCAoYSBnaWdhbnRpYyBudW1iZXI6IDkwLDAwMCwwMDAsMDAwLDAwMCwwMDAhKS4gRXZlbiBhIHNwZWNrIG9mIG1hc3MgaG9sZHMgdHJlbWVuZG91cyBlbmVyZ3kuJyxcbiAgICAgICAgfSxcbiAgICAgIF0sXG4gICAgICBhY3Rpb25MYWJlbDogJ1N0YXJ0IEV4cGVyaW1lbnQgSVYnLFxuICAgICAgc3RlcEhpbnQ6ICdQYXBlciBJViBcdTIwMjIgTWFzcyAmIEVuZXJneScsXG4gICAgfSxcbiAgICBjb21wbGV0aW9uU3VtbWFyeTpcbiAgICAgICdNYWduaWZpY2VudCEgTXVsdGlwbHlpbmcgZXZlbiBhIHRpbnkgZnJhY3Rpb24gb2YgYSBncmFtIGJ5IHRoZSBzcGVlZCBvZiBsaWdodCBzcXVhcmVkIHJlbGVhc2VzIGVub3VnaCBlbmVyZ3kgdG8gcG93ZXIgYW4gZW50aXJlIGNpdHkuIE1hc3MgYW5kIGVuZXJneSBhcmUgdHdvIHNpZGVzIG9mIHRoZSBleGFjdCBzYW1lIGNvaW4hJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBWSUNUT1JZX0NBUkQ6IERpYWxvZ3VlQ2FyZCA9IHtcbiAgaWQ6ICd2aWN0b3J5X2FsbF9mb3VyJyxcbiAgc3BlYWtlcjogJ0x1a2FzIEhhbGRlbiBcdTIwMjIgMTkwNSBNaXJhY2xlIFllYXIgQ29tcGxldGUhJyxcbiAgdGl0bGU6ICdBbGwgRm91ciBCcmVha3Rocm91Z2ggUGFwZXJzIFN0YW1wZWQhJyxcbiAgYm9keTogJ0NvbmdyYXR1bGF0aW9ucywgcGh5c2ljaXN0ISBZb3UgaGF2ZSBtYXN0ZXJlZCBRdWFudHVtIExpZ2h0IChQaG90b25zKSwgQXRvbWljIFRoZW9yeSAoQnJvd25pYW4gTW90aW9uKSwgU3BlY2lhbCBSZWxhdGl2aXR5IChUaW1lIERpbGF0aW9uKSwgYW5kIE1hc3MtRW5lcmd5IEVxdWl2YWxlbmNlIChFID0gbWNcdTAwQjIpLiBZb3VyIEJlcm4gd29ya2JlbmNoIGhhcyByZXNoYXBlZCBtb2Rlcm4gcGh5c2ljc1x1MjAxNGZlZWwgZnJlZSB0byByZXZpc2l0IGFueSBleHBlcmltZW50IGFueXRpbWUhJyxcbiAgdm9jYWI6IFtcbiAgICB7XG4gICAgICB0ZXJtOiAnWW91ciAxOTA1IEFjaGlldmVtZW50JyxcbiAgICAgIGRlZmluaXRpb246ICc0IG9mIDQgTWlyYWNsZSBZZWFyIFBhcGVycyBTdGFtcGVkIFx1MjAyMiBNYXN0ZXIgb2YgQ2xhc3NpY2FsICYgTW9kZXJuIFBoeXNpY3MgRm91bmRhdGlvbnMuJyxcbiAgICB9LFxuICBdLFxuICBhY3Rpb25MYWJlbDogJ1JldHVybiB0byBXb3JrYmVuY2gnLFxuICBzdGVwSGludDogJzQvNCBQYXBlcnMgQ29tcGxldGUgXHUyNjA1Jyxcbn07XG4iLCAiaW1wb3J0IHsgRXhwZXJpbWVudENvbnRleHQsIEV4cGVyaW1lbnRNb2R1bGUsIE9iamVjdGl2ZVN0ZXAgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBXYXRlck1vbCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgUG9sbGVuIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgZmVhdHVyZWQ6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBCdW1wRmxhc2gge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgQnJvd25pYW5FeHBlcmltZW50IGltcGxlbWVudHMgRXhwZXJpbWVudE1vZHVsZSB7XG4gIGlkID0gJ2Jyb3duaWFuJyBhcyBjb25zdDtcblxuICBwcml2YXRlIHBvbGxlbnM6IFBvbGxlbltdID0gW107XG4gIHByaXZhdGUgbW9sZWN1bGVzOiBXYXRlck1vbFtdID0gW107XG4gIHByaXZhdGUgdHJhaWw6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfVtdID0gW107XG4gIHByaXZhdGUgZmxhc2hlczogQnVtcEZsYXNoW10gPSBbXTtcblxuICBwcml2YXRlIHRyYWNraW5nID0gZmFsc2U7XG4gIHByaXZhdGUgc2hvd01vbGVjdWxlcyA9IGZhbHNlO1xuICBwcml2YXRlIHRlbXBlcmF0dXJlID0gNTU7IC8vIDIwLi4xMDBcbiAgcHJpdmF0ZSB0cmFja1N0ZXBzID0gMDtcbiAgcHJpdmF0ZSBtb2xlY3VsZUNvbGxpc2lvbnNTZWVuID0gMDtcbiAgcHJpdmF0ZSB0cmFpbFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBhdG9tc0FoYVNob3duID0gZmFsc2U7XG4gIHByaXZhdGUgY29tcGxldGVkID0gZmFsc2U7XG4gIHByaXZhdGUgY29tcGxldGVkVHJpZ2dlcmVkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBidG5UcmFjazogSFRNTEJ1dHRvbkVsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBidG5BdG9tczogSFRNTEJ1dHRvbkVsZW1lbnQgfCBudWxsID0gbnVsbDtcblxuICBlbnRlcihjdHg6IEV4cGVyaW1lbnRDb250ZXh0LCBkb2NrRWw6IEhUTUxFbGVtZW50KTogdm9pZCB7XG4gICAgdGhpcy5wb2xsZW5zID0gW107XG4gICAgdGhpcy5tb2xlY3VsZXMgPSBbXTtcbiAgICB0aGlzLnRyYWlsID0gW107XG4gICAgdGhpcy5mbGFzaGVzID0gW107XG4gICAgdGhpcy50cmFja2luZyA9IGZhbHNlO1xuICAgIHRoaXMuc2hvd01vbGVjdWxlcyA9IGZhbHNlO1xuICAgIHRoaXMudGVtcGVyYXR1cmUgPSA1NTtcbiAgICB0aGlzLnRyYWNrU3RlcHMgPSAwO1xuICAgIHRoaXMubW9sZWN1bGVDb2xsaXNpb25zU2VlbiA9IDA7XG4gICAgdGhpcy50cmFpbFRpbWVyID0gMDtcbiAgICB0aGlzLmF0b21zQWhhU2hvd24gPSBmYWxzZTtcbiAgICB0aGlzLmNvbXBsZXRlZCA9IGZhbHNlO1xuICAgIHRoaXMuY29tcGxldGVkVHJpZ2dlcmVkID0gZmFsc2U7XG5cbiAgICAvLyBTZWVkIGZlYXR1cmVkIHBvbGxlbiBhdCAoMCwgMCkgaW4gbm9ybWFsaXplZCBtaWNyb3Njb3BlIHNwYWNlICgtMS4uMSlcbiAgICB0aGlzLnBvbGxlbnMucHVzaCh7IHg6IDAsIHk6IDAsIHZ4OiAwLCB2eTogMCwgcjogMC4xMSwgZmVhdHVyZWQ6IHRydWUgfSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IChpIC8gNikgKiBNYXRoLlBJICogMjtcbiAgICAgIHRoaXMucG9sbGVucy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5jb3MoYW5nKSAqICgwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuMjUpLFxuICAgICAgICB5OiBNYXRoLnNpbihhbmcpICogKDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC4yNSksXG4gICAgICAgIHZ4OiAwLFxuICAgICAgICB2eTogMCxcbiAgICAgICAgcjogMC4wNzUsXG4gICAgICAgIGZlYXR1cmVkOiBmYWxzZSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFNlZWQgNzUgaW52aXNpYmxlIHdhdGVyIG1vbGVjdWxlc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNzU7IGkrKykge1xuICAgICAgY29uc3QgYSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHJhZCA9IE1hdGguc3FydChNYXRoLnJhbmRvbSgpKSAqIDAuOTI7XG4gICAgICBjb25zdCBzcGQgPSAwLjcgKyBNYXRoLnJhbmRvbSgpICogMC43O1xuICAgICAgY29uc3QgZGlyID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgdGhpcy5tb2xlY3VsZXMucHVzaCh7XG4gICAgICAgIHg6IE1hdGguY29zKGEpICogcmFkLFxuICAgICAgICB5OiBNYXRoLnNpbihhKSAqIHJhZCxcbiAgICAgICAgdng6IE1hdGguY29zKGRpcikgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihkaXIpICogc3BkLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy50cmFpbC5wdXNoKHsgeDogMCwgeTogMCB9KTtcblxuICAgIC8vIEJ1aWxkIGNvbnRyb2xzXG4gICAgZG9ja0VsLmlubmVySFRNTCA9ICcnO1xuICAgIGNvbnN0IGcxID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgZzEuY2xhc3NOYW1lID0gJ2NvbnRyb2wtZ3JvdXAnO1xuXG4gICAgY29uc3QgYnRuVHJhY2sgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICBidG5UcmFjay5jbGFzc05hbWUgPSAnYnRuLXByaW1hcnknO1xuICAgIGJ0blRyYWNrLnN0eWxlLnBhZGRpbmcgPSAnOHB4IDE1cHgnO1xuICAgIGJ0blRyYWNrLnN0eWxlLmZvbnRTaXplID0gJzE0cHgnO1xuICAgIGJ0blRyYWNrLnRleHRDb250ZW50ID0gJ1x1RDgzRFx1RENEMCBUcmFjayBSYW5kb20gV2Fsayc7XG4gICAgYnRuVHJhY2suYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjdHgucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMudHJhY2tpbmcgPSAhdGhpcy50cmFja2luZztcbiAgICAgIGlmICh0aGlzLnRyYWNraW5nKSB7XG4gICAgICAgIGN0eC50b29scy5jb21wYXNzQWN0aXZlID0gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3luY0J1dHRvbnMoKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0blRyYWNrID0gYnRuVHJhY2s7XG5cbiAgICBjb25zdCBidG5BdG9tcyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgIGJ0bkF0b21zLmNsYXNzTmFtZSA9ICdidG4tYnJhc3MnO1xuICAgIGJ0bkF0b21zLnRleHRDb250ZW50ID0gJ1x1RDgzRFx1REQyQyBBdG9taWMgVmlzaW9uOiBPRkYnO1xuICAgIGJ0bkF0b21zLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY3R4LnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnNob3dNb2xlY3VsZXMgPSAhdGhpcy5zaG93TW9sZWN1bGVzO1xuICAgICAgdGhpcy5zeW5jQnV0dG9ucygpO1xuICAgICAgaWYgKHRoaXMuc2hvd01vbGVjdWxlcyAmJiAhdGhpcy5hdG9tc0FoYVNob3duKSB7XG4gICAgICAgIHRoaXMuYXRvbXNBaGFTaG93biA9IHRydWU7XG4gICAgICAgIGN0eC5zaG93RGlhbG9ndWUoe1xuICAgICAgICAgIGlkOiAnYWhhX2F0b21zJyxcbiAgICAgICAgICBzcGVha2VyOiAnTHVrYXMgSGFsZGVuIFx1MjAyMiBBaGEhIERpc2NvdmVyeScsXG4gICAgICAgICAgdGl0bGU6ICdJbnZpc2libGUgV2F0ZXIgTW9sZWN1bGVzIFJldmVhbGVkIScsXG4gICAgICAgICAgYm9keTogJ0xvb2sgYXQgdGhvc2UgdGlueSBibHVlIHdhdGVyIG1vbGVjdWxlcyB6aXBwaW5nIGFyb3VuZCEgTWlsbGlvbnMgb2YgdGhlbSBib21iYXJkIHRoZSBwb2xsZW4gZ3JhaW4gZnJvbSBldmVyeSBzaWRlLiBXaGVuIHNsaWdodGx5IG1vcmUgaGl0IG9uZSBzaWRlIHRoYW4gdGhlIG90aGVyLCB0aGUgcG9sbGVuIGdldHMga2lja2VkXHUyMDE0Y3JlYXRpbmcgdGhhdCBqYWdnZWQgcmFuZG9tLXdhbGsgdHJhaWwhJyxcbiAgICAgICAgICB2b2NhYjogW1xuICAgICAgICAgICAge1xuICAgICAgICAgICAgICB0ZXJtOiAnVGhlcm1hbCBNb3Rpb24nLFxuICAgICAgICAgICAgICBkZWZpbml0aW9uOiAnV2FybWVyIHdhdGVyIG1ha2VzIG1vbGVjdWxlcyB6aXAgZmFzdGVyLCBjYXVzaW5nIGJpZ2dlciwgZmFzdGVyIGppdHRlcnMgaW4gdGhlIHBvbGxlbiBncmFpbi4nLFxuICAgICAgICAgICAgfSxcbiAgICAgICAgICBdLFxuICAgICAgICAgIGFjdGlvbkxhYmVsOiAnV2F0Y2ggdGhlIENvbGxpc2lvbnMgXHUyMTkyJyxcbiAgICAgICAgICBzdGVwSGludDogJ0F0b21pYyBQcm9vZiBVbmxvY2tlZCEnLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmJ0bkF0b21zID0gYnRuQXRvbXM7XG5cbiAgICBjb25zdCB0ZW1wR3JvdXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICB0ZW1wR3JvdXAuY2xhc3NOYW1lID0gJ2NvbnRyb2wtZ3JvdXAnO1xuICAgIGNvbnN0IHRMYWJlbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICB0TGFiZWwuY2xhc3NOYW1lID0gJ2NvbnRyb2wtbGFiZWwnO1xuICAgIHRMYWJlbC50ZXh0Q29udGVudCA9ICdXYXRlciBUZW1wOic7XG4gICAgY29uc3Qgc2xpZGVyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnaW5wdXQnKTtcbiAgICBzbGlkZXIudHlwZSA9ICdyYW5nZSc7XG4gICAgc2xpZGVyLmNsYXNzTmFtZSA9ICdicmFzcy1zbGlkZXInO1xuICAgIHNsaWRlci5taW4gPSAnMjUnO1xuICAgIHNsaWRlci5tYXggPSAnMTAwJztcbiAgICBzbGlkZXIudmFsdWUgPSBTdHJpbmcodGhpcy50ZW1wZXJhdHVyZSk7XG4gICAgY29uc3QgcmVhZG91dCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICByZWFkb3V0LmNsYXNzTmFtZSA9ICdtb25vLXJlYWRvdXQnO1xuICAgIHJlYWRvdXQudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKDE1ICsgKHRoaXMudGVtcGVyYXR1cmUgLyAxMDApICogNTUpfVx1MDBCMENgO1xuXG4gICAgc2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy50ZW1wZXJhdHVyZSA9IE51bWJlcihzbGlkZXIudmFsdWUpO1xuICAgICAgcmVhZG91dC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoMTUgKyAodGhpcy50ZW1wZXJhdHVyZSAvIDEwMCkgKiA1NSl9XHUwMEIwQ2A7XG4gICAgfSk7XG5cbiAgICBnMS5hcHBlbmQoYnRuVHJhY2ssIGJ0bkF0b21zKTtcbiAgICB0ZW1wR3JvdXAuYXBwZW5kKHRMYWJlbCwgc2xpZGVyLCByZWFkb3V0KTtcbiAgICBkb2NrRWwuYXBwZW5kKGcxLCB0ZW1wR3JvdXApO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jQnV0dG9ucygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5idG5UcmFjaykge1xuICAgICAgdGhpcy5idG5UcmFjay50ZXh0Q29udGVudCA9IHRoaXMudHJhY2tpbmcgPyAnXHVEODNEXHVEQ0QwIFRyYWNraW5nIEFjdGl2ZS4uLicgOiAnXHVEODNEXHVEQ0QwIFRyYWNrIFJhbmRvbSBXYWxrJztcbiAgICB9XG4gICAgaWYgKHRoaXMuYnRuQXRvbXMpIHtcbiAgICAgIHRoaXMuYnRuQXRvbXMudGV4dENvbnRlbnQgPSB0aGlzLnNob3dNb2xlY3VsZXMgPyAnXHVEODNEXHVERDJDIEF0b21pYyBWaXNpb246IE9OJyA6ICdcdUQ4M0RcdUREMkMgQXRvbWljIFZpc2lvbjogT0ZGJztcbiAgICAgIHRoaXMuYnRuQXRvbXMuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy5zaG93TW9sZWN1bGVzKTtcbiAgICB9XG4gIH1cblxuICBsZWF2ZSgpOiB2b2lkIHt9XG5cbiAgcHJpdmF0ZSBnZXRTY29wZShjdHg6IEV4cGVyaW1lbnRDb250ZXh0KSB7XG4gICAgY29uc3QgYiA9IGN0eC5ib2FyZFJlY3Q7XG4gICAgY29uc3QgcmFkaXVzID0gTWF0aC5taW4oYi53ICogMC4yOCwgYi5oICogMC40MSk7XG4gICAgY29uc3QgY3ggPSBiLnggKyBiLncgKiAwLjQyO1xuICAgIGNvbnN0IGN5ID0gYi55ICsgYi5oICogMC41MztcbiAgICByZXR1cm4geyBjeCwgY3ksIHJhZGl1cyB9O1xuICB9XG5cbiAgdXBkYXRlKGR0OiBudW1iZXIsIGN0eDogRXhwZXJpbWVudENvbnRleHQpOiB2b2lkIHtcbiAgICBjb25zdCB0ZW1wU2NhbGUgPSAwLjU1ICsgKHRoaXMudGVtcGVyYXR1cmUgLyAxMDApICogMS4xNTtcbiAgICBjb25zdCBmZWF0dXJlZCA9IHRoaXMucG9sbGVuc1swXTtcblxuICAgIC8vIE1vdmUgd2F0ZXIgbW9sZWN1bGVzICYgY29sbGlkZSB3aXRoIHBvbGxlblxuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vbGVjdWxlcykge1xuICAgICAgbS54ICs9IG0udnggKiB0ZW1wU2NhbGUgKiBkdDtcbiAgICAgIG0ueSArPSBtLnZ5ICogdGVtcFNjYWxlICogZHQ7XG5cbiAgICAgIGNvbnN0IGRpc3RTcSA9IG0ueCAqIG0ueCArIG0ueSAqIG0ueTtcbiAgICAgIGlmIChkaXN0U3EgPiAwLjkyICogMC45Mikge1xuICAgICAgICBjb25zdCBkID0gTWF0aC5zcXJ0KGRpc3RTcSk7XG4gICAgICAgIGNvbnN0IG54ID0gbS54IC8gZDtcbiAgICAgICAgY29uc3QgbnkgPSBtLnkgLyBkO1xuICAgICAgICBjb25zdCBkb3QgPSBtLnZ4ICogbnggKyBtLnZ5ICogbnk7XG4gICAgICAgIG0udnggLT0gMiAqIGRvdCAqIG54O1xuICAgICAgICBtLnZ5IC09IDIgKiBkb3QgKiBueTtcbiAgICAgICAgbS54ID0gbnggKiAwLjkxO1xuICAgICAgICBtLnkgPSBueSAqIDAuOTE7XG4gICAgICB9XG5cbiAgICAgIC8vIENvbGxpZGUgd2l0aCBlYWNoIHBvbGxlbiBncmFpblxuICAgICAgZm9yIChjb25zdCBwIG9mIHRoaXMucG9sbGVucykge1xuICAgICAgICBjb25zdCBkeCA9IHAueCAtIG0ueDtcbiAgICAgICAgY29uc3QgZHkgPSBwLnkgLSBtLnk7XG4gICAgICAgIGNvbnN0IG1pbkRpc3QgPSBwLnIgKyAwLjAyNTtcbiAgICAgICAgaWYgKGR4ICogZHggKyBkeSAqIGR5IDwgbWluRGlzdCAqIG1pbkRpc3QpIHtcbiAgICAgICAgICBjb25zdCBkID0gTWF0aC5tYXgoMC4wMDEsIE1hdGguc3FydChkeCAqIGR4ICsgZHkgKiBkeSkpO1xuICAgICAgICAgIGNvbnN0IG54ID0gZHggLyBkO1xuICAgICAgICAgIGNvbnN0IG55ID0gZHkgLyBkO1xuICAgICAgICAgIHAudnggKz0gbnggKiAwLjI0ICogdGVtcFNjYWxlO1xuICAgICAgICAgIHAudnkgKz0gbnkgKiAwLjI0ICogdGVtcFNjYWxlO1xuICAgICAgICAgIG0udnggPSAtbnggKiAoMC43ICsgTWF0aC5yYW5kb20oKSAqIDAuNSk7XG4gICAgICAgICAgbS52eSA9IC1ueSAqICgwLjcgKyBNYXRoLnJhbmRvbSgpICogMC41KTtcbiAgICAgICAgICBtLnggPSBwLnggLSBueCAqIChtaW5EaXN0ICsgMC4wMSk7XG4gICAgICAgICAgbS55ID0gcC55IC0gbnkgKiAobWluRGlzdCArIDAuMDEpO1xuXG4gICAgICAgICAgaWYgKHAuZmVhdHVyZWQgJiYgdGhpcy5zaG93TW9sZWN1bGVzKSB7XG4gICAgICAgICAgICB0aGlzLmZsYXNoZXMucHVzaCh7IHg6IHAueCAtIG54ICogcC5yLCB5OiBwLnkgLSBueSAqIHAuciwgbGlmZTogMC4yOCB9KTtcbiAgICAgICAgICAgIHRoaXMubW9sZWN1bGVDb2xsaXNpb25zU2VlbisrO1xuICAgICAgICAgICAgaWYgKHRoaXMubW9sZWN1bGVDb2xsaXNpb25zU2VlbiA9PT0gMTApIHtcbiAgICAgICAgICAgICAgY3R4Lm9uT2JqZWN0aXZlQ2hhbmdlKCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHBvbGxlbnMgd2l0aCB2aXNjb3VzIHdhdGVyIGRhbXBpbmdcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wb2xsZW5zKSB7XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAudnggKj0gTWF0aC5wb3coMC4wOCwgZHQpO1xuICAgICAgcC52eSAqPSBNYXRoLnBvdygwLjA4LCBkdCk7XG5cbiAgICAgIGNvbnN0IG1heFIgPSAwLjc4IC0gcC5yO1xuICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QocC54LCBwLnkpO1xuICAgICAgaWYgKGQgPiBtYXhSKSB7XG4gICAgICAgIHAueCA9IChwLnggLyBkKSAqIG1heFI7XG4gICAgICAgIHAueSA9IChwLnkgLyBkKSAqIG1heFI7XG4gICAgICAgIHAudnggKj0gLTAuNTtcbiAgICAgICAgcC52eSAqPSAtMC41O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFJlY29yZCByYW5kb20td2FsayBjaGFsayB0cmFpbCB3aGlsZSB0cmFja2luZ1xuICAgIGlmICh0aGlzLnRyYWNraW5nICYmIGZlYXR1cmVkKSB7XG4gICAgICB0aGlzLnRyYWlsVGltZXIgKz0gZHQ7XG4gICAgICBpZiAodGhpcy50cmFpbFRpbWVyID49IDAuMjgpIHtcbiAgICAgICAgdGhpcy50cmFpbFRpbWVyID0gMDtcbiAgICAgICAgY29uc3QgbGFzdCA9IHRoaXMudHJhaWxbdGhpcy50cmFpbC5sZW5ndGggLSAxXTtcbiAgICAgICAgaWYgKCFsYXN0IHx8IE1hdGguaHlwb3QoZmVhdHVyZWQueCAtIGxhc3QueCwgZmVhdHVyZWQueSAtIGxhc3QueSkgPiAwLjAxMikge1xuICAgICAgICAgIHRoaXMudHJhaWwucHVzaCh7IHg6IGZlYXR1cmVkLngsIHk6IGZlYXR1cmVkLnkgfSk7XG4gICAgICAgICAgaWYgKHRoaXMudHJhaWwubGVuZ3RoID4gNDApIHRoaXMudHJhaWwuc2hpZnQoKTtcbiAgICAgICAgICBpZiAodGhpcy50cmFja1N0ZXBzIDwgMTIpIHtcbiAgICAgICAgICAgIHRoaXMudHJhY2tTdGVwcysrO1xuICAgICAgICAgICAgY3R4LnBsYXlTZngoJ2NoYWxrJywgeyB2b2x1bWU6IDAuMzIsIHJhdGU6IDAuOSArIE1hdGgucmFuZG9tKCkgKiAwLjI1IH0pO1xuICAgICAgICAgICAgY3R4Lm9uT2JqZWN0aXZlQ2hhbmdlKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZmxhc2hlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgdGhpcy5mbGFzaGVzW2ldLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5mbGFzaGVzW2ldLmxpZmUgPD0gMCkgdGhpcy5mbGFzaGVzLnNwbGljZShpLCAxKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy50cmFja1N0ZXBzID49IDEyICYmIHRoaXMubW9sZWN1bGVDb2xsaXNpb25zU2VlbiA+PSAxMCAmJiAhdGhpcy5jb21wbGV0ZWRUcmlnZ2VyZWQpIHtcbiAgICAgIHRoaXMuY29tcGxldGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuY29tcGxldGVkVHJpZ2dlcmVkID0gdHJ1ZTtcbiAgICAgIGN0eC5vbk9iamVjdGl2ZUNoYW5nZSgpO1xuICAgICAgY3R4Lm9uQ29tcGxldGUoKTtcbiAgICB9XG4gIH1cblxuICByZW5kZXIoZzogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBjdHg6IEV4cGVyaW1lbnRDb250ZXh0KTogdm9pZCB7XG4gICAgY29uc3QgYiA9IGN0eC5ib2FyZFJlY3Q7XG4gICAgY29uc3Qgc2NvcGUgPSB0aGlzLmdldFNjb3BlKGN0eCk7XG5cbiAgICBnLnNhdmUoKTtcbiAgICBnLmZpbGxTdHlsZSA9ICdyZ2JhKDI0NSwgMjM1LCAyMTEsIDAuOTIpJztcbiAgICBnLmZvbnQgPSBgNzAwICR7TWF0aC5tYXgoMTQsIE1hdGgubWluKDIwLCBiLncgKiAwLjAyMikpfXB4IFNwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZmA7XG4gICAgZy50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgZy5maWxsVGV4dCgnUGFwZXIgSUk6IEJyb3duaWFuIE1vdGlvbiAgKEF0b21pYyBQcm9vZiknLCBiLnggKyAxOCwgYi55ICsgMjgpO1xuXG4gICAgLy8gTWljcm9zY29wZSBpbGx1bWluYXRlZCB3YXRlciBjaXJjbGVcbiAgICBnLnNhdmUoKTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcuYXJjKHNjb3BlLmN4LCBzY29wZS5jeSwgc2NvcGUucmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgZy5jbGlwKCk7XG5cbiAgICBjb25zdCB3YXRlckdyYWQgPSBnLmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgc2NvcGUuY3ggLSBzY29wZS5yYWRpdXMgKiAwLjIsXG4gICAgICBzY29wZS5jeSAtIHNjb3BlLnJhZGl1cyAqIDAuMixcbiAgICAgIHNjb3BlLnJhZGl1cyAqIDAuMSxcbiAgICAgIHNjb3BlLmN4LFxuICAgICAgc2NvcGUuY3ksXG4gICAgICBzY29wZS5yYWRpdXNcbiAgICApO1xuICAgIHdhdGVyR3JhZC5hZGRDb2xvclN0b3AoMCwgJyMyNzRmNTInKTtcbiAgICB3YXRlckdyYWQuYWRkQ29sb3JTdG9wKDAuNzUsICcjMTkzNTM4Jyk7XG4gICAgd2F0ZXJHcmFkLmFkZENvbG9yU3RvcCgxLCAnIzBlMjAyMicpO1xuICAgIGcuZmlsbFN0eWxlID0gd2F0ZXJHcmFkO1xuICAgIGcuZmlsbFJlY3Qoc2NvcGUuY3ggLSBzY29wZS5yYWRpdXMsIHNjb3BlLmN5IC0gc2NvcGUucmFkaXVzLCBzY29wZS5yYWRpdXMgKiAyLCBzY29wZS5yYWRpdXMgKiAyKTtcblxuICAgIC8vIFN1YnRsZSBtZWFzdXJlbWVudCBncmlkIGluc2lkZSBsZW5zXG4gICAgZy5zdHJva2VTdHlsZSA9ICdyZ2JhKDI0NSwgMjM1LCAyMTEsIDAuMTIpJztcbiAgICBnLmxpbmVXaWR0aCA9IDE7XG4gICAgY29uc3Qgc3RlcCA9IHNjb3BlLnJhZGl1cyAvIDM7XG4gICAgZm9yIChsZXQgayA9IC0zOyBrIDw9IDM7IGsrKykge1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHNjb3BlLmN4ICsgayAqIHN0ZXAsIHNjb3BlLmN5IC0gc2NvcGUucmFkaXVzKTtcbiAgICAgIGcubGluZVRvKHNjb3BlLmN4ICsgayAqIHN0ZXAsIHNjb3BlLmN5ICsgc2NvcGUucmFkaXVzKTtcbiAgICAgIGcuc3Ryb2tlKCk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oc2NvcGUuY3ggLSBzY29wZS5yYWRpdXMsIHNjb3BlLmN5ICsgayAqIHN0ZXApO1xuICAgICAgZy5saW5lVG8oc2NvcGUuY3ggKyBzY29wZS5yYWRpdXMsIHNjb3BlLmN5ICsgayAqIHN0ZXApO1xuICAgICAgZy5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBXYXRlciBtb2xlY3VsZXMgKGlmIEF0b21pYyBWaXNpb24gT04pXG4gICAgaWYgKHRoaXMuc2hvd01vbGVjdWxlcykge1xuICAgICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW9sZWN1bGVzKSB7XG4gICAgICAgIGNvbnN0IG14ID0gc2NvcGUuY3ggKyBtLnggKiBzY29wZS5yYWRpdXM7XG4gICAgICAgIGNvbnN0IG15ID0gc2NvcGUuY3kgKyBtLnkgKiBzY29wZS5yYWRpdXM7XG4gICAgICAgIGcuZmlsbFN0eWxlID0gJ3JnYmEoMTE2LCAyMjQsIDI1NSwgMC43OCknO1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLmFyYyhteCwgbXksIDMuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBnLmZpbGwoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFsayByYW5kb20td2FsayB0cmFpbFxuICAgIGlmICh0aGlzLnRyYWlsLmxlbmd0aCA+IDEpIHtcbiAgICAgIGcuc3Ryb2tlU3R5bGUgPSAnI2Y0Yzk2Yic7XG4gICAgICBnLmxpbmVXaWR0aCA9IDIuNTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLnRyYWlsLmZvckVhY2goKHB0LCBpZHgpID0+IHtcbiAgICAgICAgY29uc3QgcHggPSBzY29wZS5jeCArIHB0LnggKiBzY29wZS5yYWRpdXM7XG4gICAgICAgIGNvbnN0IHB5ID0gc2NvcGUuY3kgKyBwdC55ICogc2NvcGUucmFkaXVzO1xuICAgICAgICBpZiAoaWR4ID09PSAwKSBnLm1vdmVUbyhweCwgcHkpO1xuICAgICAgICBlbHNlIGcubGluZVRvKHB4LCBweSk7XG4gICAgICB9KTtcbiAgICAgIGcuc3Ryb2tlKCk7XG5cbiAgICAgIC8vIERvdHMgYXQgdmVydGljZXNcbiAgICAgIGcuZmlsbFN0eWxlID0gJyNmZmY1ZDYnO1xuICAgICAgZm9yIChjb25zdCBwdCBvZiB0aGlzLnRyYWlsKSB7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcuYXJjKHNjb3BlLmN4ICsgcHQueCAqIHNjb3BlLnJhZGl1cywgc2NvcGUuY3kgKyBwdC55ICogc2NvcGUucmFkaXVzLCAyLjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgZy5maWxsKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUG9sbGVuIGdyYWluc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBvbGxlbnMpIHtcbiAgICAgIGNvbnN0IHB4ID0gc2NvcGUuY3ggKyBwLnggKiBzY29wZS5yYWRpdXM7XG4gICAgICBjb25zdCBweSA9IHNjb3BlLmN5ICsgcC55ICogc2NvcGUucmFkaXVzO1xuICAgICAgY29uc3QgcHIgPSBwLnIgKiBzY29wZS5yYWRpdXM7XG4gICAgICBjb25zdCBwZyA9IGcuY3JlYXRlUmFkaWFsR3JhZGllbnQocHggLSBwciAqIDAuMywgcHkgLSBwciAqIDAuMywgcHIgKiAwLjE1LCBweCwgcHksIHByKTtcbiAgICAgIGlmIChwLmZlYXR1cmVkKSB7XG4gICAgICAgIHBnLmFkZENvbG9yU3RvcCgwLCAnI2ZmZjJhNicpO1xuICAgICAgICBwZy5hZGRDb2xvclN0b3AoMC42NSwgJyNlOGE5MzUnKTtcbiAgICAgICAgcGcuYWRkQ29sb3JTdG9wKDEsICcjOGM1YTE0Jyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBwZy5hZGRDb2xvclN0b3AoMCwgJyNjOGI4NzgnKTtcbiAgICAgICAgcGcuYWRkQ29sb3JTdG9wKDEsICcjNmU2MzM4Jyk7XG4gICAgICB9XG4gICAgICBnLmZpbGxTdHlsZSA9IHBnO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcuYXJjKHB4LCBweSwgcHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGcuZmlsbCgpO1xuICAgICAgZy5zdHJva2VTdHlsZSA9IHAuZmVhdHVyZWQgPyAnI2ZmZjdkNicgOiAncmdiYSgyNTUsMjQwLDIwMCwwLjM1KSc7XG4gICAgICBnLmxpbmVXaWR0aCA9IHAuZmVhdHVyZWQgPyAyIDogMTtcbiAgICAgIGcuc3Ryb2tlKCk7XG5cbiAgICAgIGlmIChwLmZlYXR1cmVkICYmICh0aGlzLnRyYWNraW5nIHx8IGN0eC50b29scy5jb21wYXNzQWN0aXZlKSkge1xuICAgICAgICBnLnN0cm9rZVN0eWxlID0gJyNlOGJhNTgnO1xuICAgICAgICBnLnNldExpbmVEYXNoKFs0LCAzXSk7XG4gICAgICAgIGcubGluZVdpZHRoID0gMS42O1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLmFyYyhweCwgcHksIHByICsgNywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBnLnN0cm9rZSgpO1xuICAgICAgICBnLnNldExpbmVEYXNoKFtdKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDb2xsaXNpb24gZmxhc2hlc1xuICAgIGZvciAoY29uc3QgZiBvZiB0aGlzLmZsYXNoZXMpIHtcbiAgICAgIGcuZmlsbFN0eWxlID0gYHJnYmEoMTA4LCAyMjksIDI1NSwgJHtNYXRoLm1pbigxLCBmLmxpZmUgKiAzLjUpfSlgO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcuYXJjKHNjb3BlLmN4ICsgZi54ICogc2NvcGUucmFkaXVzLCBzY29wZS5jeSArIGYueSAqIHNjb3BlLnJhZGl1cywgNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgZy5maWxsKCk7XG4gICAgfVxuXG4gICAgZy5yZXN0b3JlKCk7XG5cbiAgICAvLyBCcmFzcyBtaWNyb3Njb3BlIGV5ZXBpZWNlIHJpbVxuICAgIGcuc3Ryb2tlU3R5bGUgPSAnI2Q0OWEzOCc7XG4gICAgZy5saW5lV2lkdGggPSA3O1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5hcmMoc2NvcGUuY3gsIHNjb3BlLmN5LCBzY29wZS5yYWRpdXMgKyAzLCAwLCBNYXRoLlBJICogMik7XG4gICAgZy5zdHJva2UoKTtcbiAgICBnLnN0cm9rZVN0eWxlID0gJyNmZmYwYzInO1xuICAgIGcubGluZVdpZHRoID0gMS41O1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5hcmMoc2NvcGUuY3gsIHNjb3BlLmN5LCBzY29wZS5yYWRpdXMgLSAxLCAwLCBNYXRoLlBJICogMik7XG4gICAgZy5zdHJva2UoKTtcblxuICAgIC8vIENoYWxrIG5vdGVib29rIHJlYWRvdXQgb24gdGhlIHJpZ2h0IHNpZGUgb2YgdGhlIGJvYXJkXG4gICAgY29uc3Qgbm90ZVggPSBzY29wZS5jeCArIHNjb3BlLnJhZGl1cyArIDI2O1xuICAgIGNvbnN0IG5vdGVXID0gYi54ICsgYi53IC0gbm90ZVggLSAxNjtcbiAgICBpZiAobm90ZVcgPiAxMjApIHtcbiAgICAgIGNvbnN0IG5vdGVZID0gYi55ICsgYi5oICogMC4yNjtcbiAgICAgIGcuZmlsbFN0eWxlID0gJ3JnYmEoMjQ1LCAyMzUsIDIxMSwgMC45MiknO1xuICAgICAgZy5mb250ID0gJzcwMCAxNHB4IFNwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZic7XG4gICAgICBnLnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICAgIGcuZmlsbFRleHQoJ0NoYWxrIE9ic2VydmF0aW9uIExvZycsIG5vdGVYLCBub3RlWSk7XG5cbiAgICAgIGcuZmlsbFN0eWxlID0gJyNlOGJhNTgnO1xuICAgICAgZy5mb250ID0gJzcwMCAxMnB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICAgIGcuZmlsbFRleHQoYFRyYWlsIFN0ZXBzOiAke01hdGgubWluKDEyLCB0aGlzLnRyYWNrU3RlcHMpfSAvIDEyYCwgbm90ZVgsIG5vdGVZICsgMjgpO1xuICAgICAgZy5maWxsVGV4dChgQXRvbWljIEhpdHM6ICR7TWF0aC5taW4oMTAsIHRoaXMubW9sZWN1bGVDb2xsaXNpb25zU2Vlbil9IC8gMTBgLCBub3RlWCwgbm90ZVkgKyA1MCk7XG5cbiAgICAgIGcuZmlsbFN0eWxlID0gJ3JnYmEoMjQ1LCAyMzUsIDIxMSwgMC43OCknO1xuICAgICAgZy5mb250ID0gJzQwMCAxM3B4IFNwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZic7XG4gICAgICBjb25zdCBoaW50MSA9IHRoaXMudHJhY2tpbmdcbiAgICAgICAgPyAnQ29tcGFzcyBsb2NrZWQhIFdhdGNoIHRoZSdcbiAgICAgICAgOiAnVGFwIHRoZSBtaWNyb3Njb3BlIG9yIHByZXNzJztcbiAgICAgIGNvbnN0IGhpbnQyID0gdGhpcy50cmFja2luZ1xuICAgICAgICA/ICdnb2xkZW4gemlnLXphZyByYW5kb20gd2Fsay4nXG4gICAgICAgIDogJ1RyYWNrIFJhbmRvbSBXYWxrIGJlbG93Lic7XG4gICAgICBnLmZpbGxUZXh0KGhpbnQxLCBub3RlWCwgbm90ZVkgKyA4NCk7XG4gICAgICBnLmZpbGxUZXh0KGhpbnQyLCBub3RlWCwgbm90ZVkgKyAxMDIpO1xuXG4gICAgICBjb25zdCBoaW50MyA9IHRoaXMuc2hvd01vbGVjdWxlc1xuICAgICAgICA/ICdCbHVlIGRvdHMgPSBIXHUyMDgyTyBtb2xlY3VsZXMhJ1xuICAgICAgICA6ICdUb2dnbGUgQXRvbWljIFZpc2lvbiB0byBzZWUnO1xuICAgICAgY29uc3QgaGludDQgPSB0aGlzLnNob3dNb2xlY3VsZXNcbiAgICAgICAgPyAnRWFjaCBidW1wIGtpY2tzIHRoZSBwb2xsZW4uJ1xuICAgICAgICA6ICd3aGF0IGlzIGtpY2tpbmcgdGhlIHBvbGxlbiEnO1xuICAgICAgZy5maWxsU3R5bGUgPSB0aGlzLnNob3dNb2xlY3VsZXMgPyAnIzZjZTVmZicgOiAncmdiYSgyNDUsIDIzNSwgMjExLCAwLjc4KSc7XG4gICAgICBnLmZpbGxUZXh0KGhpbnQzLCBub3RlWCwgbm90ZVkgKyAxMzIpO1xuICAgICAgZy5maWxsVGV4dChoaW50NCwgbm90ZVgsIG5vdGVZICsgMTUwKTtcbiAgICB9XG5cbiAgICBnLnJlc3RvcmUoKTtcbiAgfVxuXG4gIG9uUG9pbnRlckRvd24oeDogbnVtYmVyLCB5OiBudW1iZXIsIGN0eDogRXhwZXJpbWVudENvbnRleHQpOiB2b2lkIHtcbiAgICBjb25zdCBzY29wZSA9IHRoaXMuZ2V0U2NvcGUoY3R4KTtcbiAgICBpZiAoTWF0aC5oeXBvdCh4IC0gc2NvcGUuY3gsIHkgLSBzY29wZS5jeSkgPD0gc2NvcGUucmFkaXVzICsgMTApIHtcbiAgICAgIGN0eC5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy50cmFja2luZyA9IHRydWU7XG4gICAgICBjdHgudG9vbHMuY29tcGFzc0FjdGl2ZSA9IHRydWU7XG4gICAgICB0aGlzLnN5bmNCdXR0b25zKCk7XG4gICAgfVxuICB9XG5cbiAgb25Qb2ludGVyTW92ZSgpOiB2b2lkIHt9XG4gIG9uUG9pbnRlclVwKCk6IHZvaWQge31cblxuICBnZXRPYmplY3RpdmVzKCk6IE9iamVjdGl2ZVN0ZXBbXSB7XG4gICAgcmV0dXJuIFtcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6IGAxLiBUcmFjayBwb2xsZW4gcmFuZG9tIHdhbGsgKCR7TWF0aC5taW4oMTIsIHRoaXMudHJhY2tTdGVwcyl9LzEyKWAsXG4gICAgICAgIGRvbmU6IHRoaXMudHJhY2tTdGVwcyA+PSAxMixcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiBgMi4gVG9nZ2xlIEF0b21pYyBWaXNpb24gJiBvYnNlcnZlIGhpdHMgKCR7TWF0aC5taW4oMTAsIHRoaXMubW9sZWN1bGVDb2xsaXNpb25zU2Vlbil9LzEwKWAsXG4gICAgICAgIGRvbmU6IHRoaXMubW9sZWN1bGVDb2xsaXNpb25zU2VlbiA+PSAxMCxcbiAgICAgIH0sXG4gICAgXTtcbiAgfVxuXG4gIGlzQ29tcGxldGUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuY29tcGxldGVkO1xuICB9XG5cbiAgZ2V0RGVidWdTdGF0ZSgpOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHRyYWNraW5nOiB0aGlzLnRyYWNraW5nLFxuICAgICAgc2hvd01vbGVjdWxlczogdGhpcy5zaG93TW9sZWN1bGVzLFxuICAgICAgdHJhY2tTdGVwczogdGhpcy50cmFja1N0ZXBzLFxuICAgICAgbW9sZWN1bGVDb2xsaXNpb25zU2VlbjogdGhpcy5tb2xlY3VsZUNvbGxpc2lvbnNTZWVuLFxuICAgICAgY29tcGxldGVkOiB0aGlzLmNvbXBsZXRlZCxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IHsgRXhwZXJpbWVudENvbnRleHQsIEV4cGVyaW1lbnRNb2R1bGUsIE9iamVjdGl2ZVN0ZXAgfSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IENfU1FVQVJFRCA9IDllMTY7IC8vIG1eMiAvIHNeMlxuXG5leHBvcnQgY2xhc3MgTWFzc0VuZXJneUV4cGVyaW1lbnQgaW1wbGVtZW50cyBFeHBlcmltZW50TW9kdWxlIHtcbiAgaWQgPSAnbWFzc19lbmVyZ3knIGFzIGNvbnN0O1xuXG4gIHByaXZhdGUgd2VpZ2hlZCA9IGZhbHNlO1xuICBwcml2YXRlIHRpbHRBbmdsZSA9IDA7IC8vIGFuaW1hdGVkIGJhbGFuY2UgYmVhbSB0aWx0XG4gIHByaXZhdGUgdGFyZ2V0VGlsdCA9IDA7XG4gIHByaXZhdGUgbWFzc0dyYW1zID0gMC4wNTsgLy8gMC4wMDFnIC4uIDEuMDAwZ1xuICBwcml2YXRlIGVuZXJneVdhdmUgPSAwOyAvLyAwLi4xIGdvbGRlbiBsaWdodCBidXJzdCBhbmltYXRpb25cbiAgcHJpdmF0ZSBjb21wdXRlZEhpZ2hNYXNzID0gZmFsc2U7XG4gIHByaXZhdGUgZGVmZWN0QWhhU2hvd24gPSBmYWxzZTtcbiAgcHJpdmF0ZSBjb21wbGV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBjb21wbGV0ZWRUcmlnZ2VyZWQgPSBmYWxzZTtcblxuICBwcml2YXRlIGJ0bldlaWdoOiBIVE1MQnV0dG9uRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG1hc3NSZWFkb3V0OiBIVE1MU3BhbkVsZW1lbnQgfCBudWxsID0gbnVsbDtcblxuICBlbnRlcihjdHg6IEV4cGVyaW1lbnRDb250ZXh0LCBkb2NrRWw6IEhUTUxFbGVtZW50KTogdm9pZCB7XG4gICAgdGhpcy53ZWlnaGVkID0gZmFsc2U7XG4gICAgdGhpcy50aWx0QW5nbGUgPSAwO1xuICAgIHRoaXMudGFyZ2V0VGlsdCA9IDA7XG4gICAgdGhpcy5tYXNzR3JhbXMgPSAwLjA1O1xuICAgIHRoaXMuZW5lcmd5V2F2ZSA9IDA7XG4gICAgdGhpcy5jb21wdXRlZEhpZ2hNYXNzID0gZmFsc2U7XG4gICAgdGhpcy5kZWZlY3RBaGFTaG93biA9IGZhbHNlO1xuICAgIHRoaXMuY29tcGxldGVkID0gZmFsc2U7XG4gICAgdGhpcy5jb21wbGV0ZWRUcmlnZ2VyZWQgPSBmYWxzZTtcblxuICAgIGRvY2tFbC5pbm5lckhUTUwgPSAnJztcblxuICAgIGNvbnN0IGcxID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgZzEuY2xhc3NOYW1lID0gJ2NvbnRyb2wtZ3JvdXAnO1xuXG4gICAgY29uc3QgYnRuV2VpZ2ggPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICBidG5XZWlnaC5jbGFzc05hbWUgPSAnYnRuLXByaW1hcnknO1xuICAgIGJ0bldlaWdoLnN0eWxlLnBhZGRpbmcgPSAnOHB4IDE0cHgnO1xuICAgIGJ0bldlaWdoLnN0eWxlLmZvbnRTaXplID0gJzE0cHgnO1xuICAgIGJ0bldlaWdoLnRleHRDb250ZW50ID0gJ1x1MjY5NiBXZWlnaCBTcGxpdCBBdG9tJztcbiAgICBidG5XZWlnaC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGN0eC5wbGF5U2Z4KCdjaGFsaycsIHsgdm9sdW1lOiAwLjU1IH0pO1xuICAgICAgdGhpcy53ZWlnaGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMudGFyZ2V0VGlsdCA9IC0wLjE3OyAvLyBMZWZ0IHBhbiAod2hvbGUgYXRvbSkgaGVhdmllciB0aGFuIHJpZ2h0IHBhbiAoc3BsaXQgcGllY2VzKVxuICAgICAgYnRuV2VpZ2gudGV4dENvbnRlbnQgPSAnXHUyNzEzIE1hc3MgRGVmZWN0IEZvdW5kISc7XG4gICAgICBjdHgub25PYmplY3RpdmVDaGFuZ2UoKTtcbiAgICAgIGlmICghdGhpcy5kZWZlY3RBaGFTaG93bikge1xuICAgICAgICB0aGlzLmRlZmVjdEFoYVNob3duID0gdHJ1ZTtcbiAgICAgICAgY3R4LnNob3dEaWFsb2d1ZSh7XG4gICAgICAgICAgaWQ6ICdhaGFfbWFzc19kZWZlY3QnLFxuICAgICAgICAgIHNwZWFrZXI6ICdMdWthcyBIYWxkZW4gXHUyMDIyIEFoYSEgRGlzY292ZXJ5JyxcbiAgICAgICAgICB0aXRsZTogJ1RoZSBNaXNzaW5nIFNsaXZlciBvZiBNYXNzIScsXG4gICAgICAgICAgYm9keTogJ0xvb2sgYXQgdGhlIGJyYXNzIGJhbGFuY2U6IHRoZSBzcGxpdCBwaWVjZXMgd2VpZ2ggc2xpZ2h0bHkgbGVzcyB0aGFuIHRoZSBvcmlnaW5hbCB3aG9sZSBhdG9tISBUaGF0IHRpbnkgbWlzc2luZyBzbGl2ZXIgKFx1MDM5NG0pIGRpZG5cdTIwMTl0IHZhbmlzaFx1MjAxNGl0IHR1cm5lZCBpbnRvIHB1cmUgZW5lcmd5LiBOb3cgc2xpZGUgdGhlIG1hc3MgZGVmZWN0IHVwIGFuZCBwcmVzcyBDb21wdXRlIEUgPSBtY1x1MDBCMiEnLFxuICAgICAgICAgIHZvY2FiOiBbXG4gICAgICAgICAgICB7XG4gICAgICAgICAgICAgIHRlcm06ICdjXHUwMEIyID0gOTAsMDAwLDAwMCwwMDAsMDAwLDAwMCcsXG4gICAgICAgICAgICAgIGRlZmluaXRpb246ICdCZWNhdXNlIHRoZSBzcGVlZCBvZiBsaWdodCAoYykgaXMgaHVnZSwgc3F1YXJpbmcgaXQgbWFrZXMgZXZlbiBhIHRpbnkgc3BlY2sgb2YgbWFzcyBlcXVhbCBhbiBhc3RvbmlzaGluZyBhbW91bnQgb2YgZW5lcmd5LicsXG4gICAgICAgICAgICB9LFxuICAgICAgICAgIF0sXG4gICAgICAgICAgYWN0aW9uTGFiZWw6ICdDb21wdXRlIEUgPSBtY1x1MDBCMiBcdTIxOTInLFxuICAgICAgICAgIHN0ZXBIaW50OiAnTWFzcyBEZWZlY3QgRGlzY292ZXJlZCEnLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmJ0bldlaWdoID0gYnRuV2VpZ2g7XG5cbiAgICBjb25zdCBtTGFiZWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgbUxhYmVsLmNsYXNzTmFtZSA9ICdjb250cm9sLWxhYmVsJztcbiAgICBtTGFiZWwudGV4dENvbnRlbnQgPSAnTWFzcyAobSk6JztcbiAgICBjb25zdCBzbGlkZXIgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdpbnB1dCcpO1xuICAgIHNsaWRlci50eXBlID0gJ3JhbmdlJztcbiAgICBzbGlkZXIuY2xhc3NOYW1lID0gJ2JyYXNzLXNsaWRlcic7XG4gICAgc2xpZGVyLm1pbiA9ICcxJztcbiAgICBzbGlkZXIubWF4ID0gJzEwMDAnO1xuICAgIHNsaWRlci52YWx1ZSA9ICc1MCc7XG4gICAgY29uc3QgcmVhZG91dCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICByZWFkb3V0LmNsYXNzTmFtZSA9ICdtb25vLXJlYWRvdXQnO1xuICAgIHJlYWRvdXQudGV4dENvbnRlbnQgPSAnMC4wNTAgZyc7XG4gICAgdGhpcy5tYXNzUmVhZG91dCA9IHJlYWRvdXQ7XG5cbiAgICBzbGlkZXIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLm1hc3NHcmFtcyA9IE51bWJlcihzbGlkZXIudmFsdWUpIC8gMTAwMDtcbiAgICAgIHJlYWRvdXQudGV4dENvbnRlbnQgPSBgJHt0aGlzLm1hc3NHcmFtcy50b0ZpeGVkKDMpfSBnYDtcbiAgICAgIGN0eC5vbk9iamVjdGl2ZUNoYW5nZSgpO1xuICAgIH0pO1xuXG4gICAgY29uc3QgYnRuQ29tcHV0ZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgIGJ0bkNvbXB1dGUuY2xhc3NOYW1lID0gJ2J0bi1icmFzcyBhY3RpdmUnO1xuICAgIGJ0bkNvbXB1dGUudGV4dENvbnRlbnQgPSAnXHUyNzI4IENvbXB1dGUgRSA9IG1cdTAwQjdjXHUwMEIyJztcbiAgICBidG5Db21wdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY3R4LnBsYXlTZngoJ3Bob3Rvbl9ibHVlJywgeyByYXRlOiAwLjg1LCB2b2x1bWU6IDAuNjUgfSk7XG4gICAgICB0aGlzLmVuZXJneVdhdmUgPSAxLjA7XG4gICAgICBpZiAodGhpcy5tYXNzR3JhbXMgPj0gMC41KSB7XG4gICAgICAgIHRoaXMuY29tcHV0ZWRIaWdoTWFzcyA9IHRydWU7XG4gICAgICAgIGN0eC5vbk9iamVjdGl2ZUNoYW5nZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgZzEuYXBwZW5kKGJ0bldlaWdoLCBtTGFiZWwsIHNsaWRlciwgcmVhZG91dCwgYnRuQ29tcHV0ZSk7XG4gICAgZG9ja0VsLmFwcGVuZChnMSk7XG4gIH1cblxuICBsZWF2ZSgpOiB2b2lkIHt9XG5cbiAgcHJpdmF0ZSBnZXRFbmVyZ3lKb3VsZXMoKTogbnVtYmVyIHtcbiAgICBjb25zdCBtYXNzS2cgPSB0aGlzLm1hc3NHcmFtcyAvIDEwMDA7XG4gICAgcmV0dXJuIG1hc3NLZyAqIENfU1FVQVJFRDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0UmVhbFdvcmxkQ29tcGFyaXNvbihqb3VsZXM6IG51bWJlcik6IHN0cmluZyB7XG4gICAgaWYgKGpvdWxlcyA8IDVlMTEpIHJldHVybiAnUG93ZXJzIGEgZGVzayBsYW1wIGZvciB+MTUwIHllYXJzISc7XG4gICAgaWYgKGpvdWxlcyA8IDEuNWUxMykgcmV0dXJuICdQb3dlcnMgQmVyblx1MjAxOXMgc3RyZWV0bGFtcHMgZm9yIGEgbW9udGghJztcbiAgICBpZiAoam91bGVzIDwgNC41ZTEzKSByZXR1cm4gJ1Bvd2VycyBhIHdob2xlIHRvd24gZm9yIGEgZnVsbCB3ZWVrISc7XG4gICAgcmV0dXJuICdQb3dlcnMgYW4gZW50aXJlIGNpdHkgZm9yIGEgZnVsbCBkYXkhJztcbiAgfVxuXG4gIHVwZGF0ZShkdDogbnVtYmVyLCBjdHg6IEV4cGVyaW1lbnRDb250ZXh0KTogdm9pZCB7XG4gICAgdGhpcy50aWx0QW5nbGUgKz0gKHRoaXMudGFyZ2V0VGlsdCAtIHRoaXMudGlsdEFuZ2xlKSAqIE1hdGgubWluKDEsIGR0ICogNik7XG4gICAgaWYgKHRoaXMuZW5lcmd5V2F2ZSA+IDApIHtcbiAgICAgIHRoaXMuZW5lcmd5V2F2ZSA9IE1hdGgubWF4KDAsIHRoaXMuZW5lcmd5V2F2ZSAtIGR0ICogMC45KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy53ZWlnaGVkICYmIHRoaXMuY29tcHV0ZWRIaWdoTWFzcyAmJiAhdGhpcy5jb21wbGV0ZWRUcmlnZ2VyZWQpIHtcbiAgICAgIHRoaXMuY29tcGxldGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuY29tcGxldGVkVHJpZ2dlcmVkID0gdHJ1ZTtcbiAgICAgIGN0eC5vbk9iamVjdGl2ZUNoYW5nZSgpO1xuICAgICAgY3R4Lm9uQ29tcGxldGUoKTtcbiAgICB9XG4gIH1cblxuICByZW5kZXIoZzogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBjdHg6IEV4cGVyaW1lbnRDb250ZXh0KTogdm9pZCB7XG4gICAgY29uc3QgYiA9IGN0eC5ib2FyZFJlY3Q7XG4gICAgY29uc3Qgam91bGVzID0gdGhpcy5nZXRFbmVyZ3lKb3VsZXMoKTtcbiAgICBjb25zdCB0aiA9IGpvdWxlcyAvIDFlMTI7IC8vIFRlcmFqb3VsZXNcblxuICAgIGcuc2F2ZSgpO1xuICAgIGcuZmlsbFN0eWxlID0gJ3JnYmEoMjQ1LCAyMzUsIDIxMSwgMC45MiknO1xuICAgIGcuZm9udCA9IGA3MDAgJHtNYXRoLm1heCgxNCwgTWF0aC5taW4oMjAsIGIudyAqIDAuMDIyKSl9cHggU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmYDtcbiAgICBnLnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBnLmZpbGxUZXh0KCdQYXBlciBJVjogTWFzcy1FbmVyZ3kgRXF1aXZhbGVuY2UgIChFID0gbVx1MDBCN2NcdTAwQjIpJywgYi54ICsgMTgsIGIueSArIDI4KTtcblxuICAgIC8vIEdvbGRlbiBlbmVyZ3kgYnVyc3QgZ2xvdyBhY3Jvc3MgY2hhbGtib2FyZCB3aGVuIGNvbXB1dGVkXG4gICAgaWYgKHRoaXMuZW5lcmd5V2F2ZSA+IDAuMDEpIHtcbiAgICAgIGNvbnN0IGN4ID0gYi54ICsgYi53ICogMC42ODtcbiAgICAgIGNvbnN0IGN5ID0gYi55ICsgYi5oICogMC41NDtcbiAgICAgIGNvbnN0IHJhZCA9IGIudyAqIDAuNDggKiAoMS4yIC0gdGhpcy5lbmVyZ3lXYXZlICogMC41KTtcbiAgICAgIGNvbnN0IGJ1cnN0ID0gZy5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCwgY3ksIDYsIGN4LCBjeSwgcmFkKTtcbiAgICAgIGJ1cnN0LmFkZENvbG9yU3RvcCgwLCBgcmdiYSgyNTUsIDI0MCwgMTgwLCAke3RoaXMuZW5lcmd5V2F2ZSAqIDAuNTV9KWApO1xuICAgICAgYnVyc3QuYWRkQ29sb3JTdG9wKDAuNSwgYHJnYmEoMjMyLCAxODYsIDg4LCAke3RoaXMuZW5lcmd5V2F2ZSAqIDAuMjV9KWApO1xuICAgICAgYnVyc3QuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDIzMiwgMTg2LCA4OCwgMCknKTtcbiAgICAgIGcuZmlsbFN0eWxlID0gYnVyc3Q7XG4gICAgICBnLmZpbGxSZWN0KGIueCwgYi55LCBiLncsIGIuaCk7XG4gICAgfVxuXG4gICAgLy8gPT09IExFRlQ6IDE5MDUgQnJhc3MgUHJlY2lzaW9uIEJhbGFuY2UgU2NhbGUgPT09XG4gICAgY29uc3Qgc2NhbGVYID0gYi54ICsgYi53ICogMC4yODtcbiAgICBjb25zdCBiYXNlWSA9IGIueSArIGIuaCAqIDAuODI7XG4gICAgY29uc3QgcGl2b3RZID0gYi55ICsgYi5oICogMC4zNjtcbiAgICBjb25zdCBhcm1IYWxmID0gTWF0aC5taW4oMTA1LCBiLncgKiAwLjE0KTtcblxuICAgIC8vIFBlZGVzdGFsICYgUGlsbGFyXG4gICAgZy5maWxsU3R5bGUgPSAnI2M5OGQyZSc7XG4gICAgZy5zdHJva2VTdHlsZSA9ICcjZmZmMGMyJztcbiAgICBnLmxpbmVXaWR0aCA9IDI7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLnJvdW5kUmVjdChzY2FsZVggLSAzNiwgYmFzZVkgLSAxMiwgNzIsIDE0LCA1KTtcbiAgICBnLmZpbGwoKTtcbiAgICBnLnN0cm9rZSgpO1xuXG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhzY2FsZVgsIGJhc2VZIC0gMTIpO1xuICAgIGcubGluZVRvKHNjYWxlWCwgcGl2b3RZKTtcbiAgICBnLmxpbmVXaWR0aCA9IDY7XG4gICAgZy5zdHJva2VTdHlsZSA9ICcjYzk4ZDJlJztcbiAgICBnLnN0cm9rZSgpO1xuXG4gICAgLy8gVGlsdGluZyBCZWFtXG4gICAgY29uc3QgbHggPSBzY2FsZVggLSBNYXRoLmNvcyh0aGlzLnRpbHRBbmdsZSkgKiBhcm1IYWxmO1xuICAgIGNvbnN0IGx5ID0gcGl2b3RZIC0gTWF0aC5zaW4odGhpcy50aWx0QW5nbGUpICogYXJtSGFsZjtcbiAgICBjb25zdCByeCA9IHNjYWxlWCArIE1hdGguY29zKHRoaXMudGlsdEFuZ2xlKSAqIGFybUhhbGY7XG4gICAgY29uc3QgcnkgPSBwaXZvdFkgKyBNYXRoLnNpbih0aGlzLnRpbHRBbmdsZSkgKiBhcm1IYWxmO1xuXG4gICAgZy5zdHJva2VTdHlsZSA9ICcjZjRjOTZiJztcbiAgICBnLmxpbmVXaWR0aCA9IDQuNTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKGx4LCBseSk7XG4gICAgZy5saW5lVG8ocngsIHJ5KTtcbiAgICBnLnN0cm9rZSgpO1xuXG4gICAgLy8gUGl2b3QgamV3ZWxcbiAgICBnLmZpbGxTdHlsZSA9ICcjZmZmMGMyJztcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcuYXJjKHNjYWxlWCwgcGl2b3RZLCA2LCAwLCBNYXRoLlBJICogMik7XG4gICAgZy5maWxsKCk7XG5cbiAgICAvLyBMZWZ0IFBhbjogV2hvbGUgQXRvbVxuICAgIHRoaXMuZHJhd1BhbihnLCBseCwgbHksIDQ2LCAnV2hvbGUgQXRvbScpO1xuICAgIGcuZmlsbFN0eWxlID0gJyNlOGJhNTgnO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5hcmMobHgsIGx5ICsgNDAsIDEyLCAwLCBNYXRoLlBJICogMik7XG4gICAgZy5maWxsKCk7XG4gICAgZy5zdHJva2VTdHlsZSA9ICcjZmZmNWQ2JztcbiAgICBnLmxpbmVXaWR0aCA9IDEuNTtcbiAgICBnLnN0cm9rZSgpO1xuXG4gICAgLy8gUmlnaHQgUGFuOiBTcGxpdCBQaWVjZXMgKG9ubHkgcGxhY2VkIHdoZW4gd2VpZ2hlZClcbiAgICB0aGlzLmRyYXdQYW4oZywgcngsIHJ5LCA0NiwgdGhpcy53ZWlnaGVkID8gJ1NwbGl0IFBpZWNlcycgOiAnRW1wdHkgUGFuJyk7XG4gICAgaWYgKHRoaXMud2VpZ2hlZCkge1xuICAgICAgZy5maWxsU3R5bGUgPSAnIzZjZTVmZic7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5hcmMocnggLSA5LCByeSArIDQyLCA3LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGcuYXJjKHJ4ICsgOSwgcnkgKyA0MiwgNy41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBnLmZpbGwoKTtcblxuICAgICAgLy8gTGFiZWwgbWlzc2luZyBtYXNzXG4gICAgICBnLmZpbGxTdHlsZSA9ICcjZmZkZjg1JztcbiAgICAgIGcuZm9udCA9ICc3MDAgMTJweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgICBnLnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgZy5maWxsVGV4dCgnXHUyMjEyIFx1MDM5NG0gbWlzc2luZyEnLCByeCwgcnkgLSAxMik7XG4gICAgfVxuXG4gICAgLy8gPT09IFJJR0hUOiBFID0gbWNeMiBHb2xkZW4gRW5lcmd5IEFtcGxpZmllciA9PT1cbiAgICBjb25zdCBwYW5lbFggPSBiLnggKyBiLncgKiAwLjU0O1xuICAgIGNvbnN0IHBhbmVsWSA9IGIueSArIGIuaCAqIDAuMjI7XG4gICAgY29uc3QgcGFuZWxXID0gYi53ICogMC40MTtcbiAgICBjb25zdCBwYW5lbEggPSBiLmggKiAwLjY0O1xuXG4gICAgZy5maWxsU3R5bGUgPSAncmdiYSgxNSwgMjUsIDIyLCAwLjcyKSc7XG4gICAgZy5zdHJva2VTdHlsZSA9ICdyZ2JhKDIzMiwgMTg2LCA4OCwgMC42NSknO1xuICAgIGcubGluZVdpZHRoID0gMjtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcucm91bmRSZWN0KHBhbmVsWCwgcGFuZWxZLCBwYW5lbFcsIHBhbmVsSCwgMTIpO1xuICAgIGcuZmlsbCgpO1xuICAgIGcuc3Ryb2tlKCk7XG5cbiAgICBjb25zdCBjeCA9IHBhbmVsWCArIHBhbmVsVyAqIDAuNTtcbiAgICBnLmZpbGxTdHlsZSA9ICcjZmZmMmNjJztcbiAgICBnLmZvbnQgPSBgNzAwICR7TWF0aC5tYXgoMTgsIE1hdGgubWluKDI4LCBwYW5lbFcgKiAwLjA4KSl9cHggU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmYDtcbiAgICBnLnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGcuZmlsbFRleHQoJ0UgPSBtIFx1MDBENyBjXHUwMEIyJywgY3gsIHBhbmVsWSArIDM0KTtcblxuICAgIGcuZmlsbFN0eWxlID0gJyNlOGJhNTgnO1xuICAgIGcuZm9udCA9ICc3MDAgMTIuNXB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICBnLmZpbGxUZXh0KGBtID0gJHt0aGlzLm1hc3NHcmFtcy50b0ZpeGVkKDMpfSBnICAoJHsodGhpcy5tYXNzR3JhbXMgLyAxMDAwKS50b0V4cG9uZW50aWFsKDEpfSBrZylgLCBjeCwgcGFuZWxZICsgNjApO1xuICAgIGcuZmlsbFRleHQoJ2NcdTAwQjIgPSA5LjAgXHUwMEQ3IDEwXHUwMEI5XHUyMDc2IG1cdTAwQjIvc1x1MDBCMicsIGN4LCBwYW5lbFkgKyA4MCk7XG5cbiAgICAvLyBHb2xkZW4gRW5lcmd5IE1ldGVyIEJhclxuICAgIGNvbnN0IG1ldGVyWCA9IHBhbmVsWCArIDIwO1xuICAgIGNvbnN0IG1ldGVyVyA9IHBhbmVsVyAtIDQwO1xuICAgIGNvbnN0IG1ldGVyWSA9IHBhbmVsWSArIDk4O1xuICAgIGNvbnN0IG1ldGVySCA9IDIyO1xuICAgIGNvbnN0IGZpbGxGcmFjID0gTWF0aC5taW4oMSwgdGhpcy5tYXNzR3JhbXMgLyAxLjApO1xuXG4gICAgZy5maWxsU3R5bGUgPSAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjEpJztcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcucm91bmRSZWN0KG1ldGVyWCwgbWV0ZXJZLCBtZXRlclcsIG1ldGVySCwgNik7XG4gICAgZy5maWxsKCk7XG5cbiAgICBjb25zdCBiYXJHcmFkID0gZy5jcmVhdGVMaW5lYXJHcmFkaWVudChtZXRlclgsIG1ldGVyWSwgbWV0ZXJYICsgbWV0ZXJXLCBtZXRlclkpO1xuICAgIGJhckdyYWQuYWRkQ29sb3JTdG9wKDAsICcjYzk4ZDJlJyk7XG4gICAgYmFyR3JhZC5hZGRDb2xvclN0b3AoMC42LCAnI2Y0Yzk2YicpO1xuICAgIGJhckdyYWQuYWRkQ29sb3JTdG9wKDEsICcjZmZmNWNjJyk7XG4gICAgZy5maWxsU3R5bGUgPSBiYXJHcmFkO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5yb3VuZFJlY3QobWV0ZXJYLCBtZXRlclksIE1hdGgubWF4KDgsIG1ldGVyVyAqIGZpbGxGcmFjKSwgbWV0ZXJILCA2KTtcbiAgICBnLmZpbGwoKTtcblxuICAgIC8vIEJpZyBKb3VsZSBSZWFkb3V0XG4gICAgZy5maWxsU3R5bGUgPSAnIzZjZTVmZic7XG4gICAgZy5mb250ID0gYDcwMCAke01hdGgubWF4KDE0LCBNYXRoLm1pbigyMCwgcGFuZWxXICogMC4wNikpfXB4IFNwYWNlTW9ubywgbW9ub3NwYWNlYDtcbiAgICBnLmZpbGxUZXh0KGBFID0gJHt0ai50b0ZpeGVkKDEpfSBUZXJham91bGVzYCwgY3gsIG1ldGVyWSArIDUwKTtcblxuICAgIGcuZmlsbFN0eWxlID0gJyNmNWViZDMnO1xuICAgIGcuZm9udCA9ICc0MDAgMTMuNXB4IFNwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZic7XG4gICAgZy5maWxsVGV4dCh0aGlzLmdldFJlYWxXb3JsZENvbXBhcmlzb24oam91bGVzKSwgY3gsIG1ldGVyWSArIDc0KTtcblxuICAgIGcucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGFuKGc6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgeDogbnVtYmVyLCB5OiBudW1iZXIsIGRyb3A6IG51bWJlciwgbGFiZWw6IHN0cmluZyk6IHZvaWQge1xuICAgIGcuc3Ryb2tlU3R5bGUgPSAncmdiYSgyNDUsIDIzNSwgMjExLCAwLjcpJztcbiAgICBnLmxpbmVXaWR0aCA9IDEuNTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKHgsIHkpO1xuICAgIGcubGluZVRvKHggLSAyNCwgeSArIGRyb3ApO1xuICAgIGcubW92ZVRvKHgsIHkpO1xuICAgIGcubGluZVRvKHggKyAyNCwgeSArIGRyb3ApO1xuICAgIGcuc3Ryb2tlKCk7XG5cbiAgICBnLmZpbGxTdHlsZSA9ICcjZDQ5YTM4JztcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcuZWxsaXBzZSh4LCB5ICsgZHJvcCArIDQsIDI4LCA3LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgZy5maWxsKCk7XG4gICAgZy5zdHJva2VTdHlsZSA9ICcjZmZmMGMyJztcbiAgICBnLmxpbmVXaWR0aCA9IDEuMjtcbiAgICBnLnN0cm9rZSgpO1xuXG4gICAgZy5maWxsU3R5bGUgPSAncmdiYSgyNDUsIDIzNSwgMjExLCAwLjg1KSc7XG4gICAgZy5mb250ID0gJzcwMCAxMXB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICBnLnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGcuZmlsbFRleHQobGFiZWwsIHgsIHkgKyBkcm9wICsgMjQpO1xuICB9XG5cbiAgb25Qb2ludGVyRG93bih4OiBudW1iZXIsIHk6IG51bWJlciwgY3R4OiBFeHBlcmltZW50Q29udGV4dCk6IHZvaWQge1xuICAgIGNvbnN0IGIgPSBjdHguYm9hcmRSZWN0O1xuICAgIGlmICghdGhpcy53ZWlnaGVkICYmIHggPj0gYi54ICYmIHggPD0gYi54ICsgYi53ICogMC41ICYmIHkgPj0gYi55ICYmIHkgPD0gYi55ICsgYi5oKSB7XG4gICAgICB0aGlzLmJ0bldlaWdoPy5jbGljaygpO1xuICAgIH1cbiAgfVxuXG4gIG9uUG9pbnRlck1vdmUoKTogdm9pZCB7fVxuICBvblBvaW50ZXJVcCgpOiB2b2lkIHt9XG5cbiAgZ2V0T2JqZWN0aXZlcygpOiBPYmplY3RpdmVTdGVwW10ge1xuICAgIHJldHVybiBbXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiB0aGlzLndlaWdoZWRcbiAgICAgICAgICA/ICdcdTI3MTMgV2VpZ2hlZCBzcGxpdCBhdG9tICYgZGlzY292ZXJlZCB0aGUgTWFzcyBEZWZlY3QgKFx1MDM5NG0pJ1xuICAgICAgICAgIDogJzEuIFByZXNzIFdlaWdoIFNwbGl0IEF0b20gb24gdGhlIGJyYXNzIGJhbGFuY2UnLFxuICAgICAgICBkb25lOiB0aGlzLndlaWdoZWQsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBsYWJlbDogdGhpcy5jb21wdXRlZEhpZ2hNYXNzXG4gICAgICAgICAgPyAnXHUyNzEzIENvbXB1dGVkIEUgPSBtY1x1MDBCMiBhdCBcdTIyNjUgMC41MCBnISdcbiAgICAgICAgICA6ICcyLiBTbGlkZSBNYXNzIHRvIFx1MjI2NSAwLjUwIGcgYW5kIHByZXNzIENvbXB1dGUgRSA9IG1cdTAwQjdjXHUwMEIyJyxcbiAgICAgICAgZG9uZTogdGhpcy5jb21wdXRlZEhpZ2hNYXNzLFxuICAgICAgfSxcbiAgICBdO1xuICB9XG5cbiAgaXNDb21wbGV0ZSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5jb21wbGV0ZWQ7XG4gIH1cblxuICBnZXREZWJ1Z1N0YXRlKCk6IFJlY29yZDxzdHJpbmcsIHVua25vd24+IHtcbiAgICByZXR1cm4ge1xuICAgICAgd2VpZ2hlZDogdGhpcy53ZWlnaGVkLFxuICAgICAgbWFzc0dyYW1zOiB0aGlzLm1hc3NHcmFtcyxcbiAgICAgIGNvbXB1dGVkSGlnaE1hc3M6IHRoaXMuY29tcHV0ZWRIaWdoTWFzcyxcbiAgICAgIGNvbXBsZXRlZDogdGhpcy5jb21wbGV0ZWQsXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEV4cGVyaW1lbnRDb250ZXh0LCBFeHBlcmltZW50TW9kdWxlLCBPYmplY3RpdmVTdGVwIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG50eXBlIExpZ2h0QmFuZCA9ICdyZWQnIHwgJ2dyZWVuJyB8ICdibHVlJztcblxuaW50ZXJmYWNlIFBob3RvbiB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBiYW5kOiBMaWdodEJhbmQ7XG4gIHBoYXNlOiBudW1iZXI7XG4gIGJvdW5jZWQ6IGJvb2xlYW47XG4gIGFscGhhOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBFbGVjdHJvbiB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU3Bhcmsge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbiAgbGlmZTogbnVtYmVyO1xufVxuXG5jb25zdCBCQU5EX0lORk86IFJlY29yZDxcbiAgTGlnaHRCYW5kLFxuICB7IGxhYmVsOiBzdHJpbmc7IGNvbG9yOiBzdHJpbmc7IGdsb3c6IHN0cmluZzsgZXY6IG51bWJlcjsgZnJlcUxhYmVsOiBzdHJpbmcgfVxuPiA9IHtcbiAgcmVkOiB7XG4gICAgbGFiZWw6ICdSZWQnLFxuICAgIGNvbG9yOiAnI2ZmNTI0NycsXG4gICAgZ2xvdzogJ3JnYmEoMjU1LCA4MiwgNzEsIDAuMzUpJyxcbiAgICBldjogMS44LFxuICAgIGZyZXFMYWJlbDogJzEuOCBlVicsXG4gIH0sXG4gIGdyZWVuOiB7XG4gICAgbGFiZWw6ICdHcmVlbicsXG4gICAgY29sb3I6ICcjNTJlMDdhJyxcbiAgICBnbG93OiAncmdiYSg4MiwgMjI0LCAxMjIsIDAuMzUpJyxcbiAgICBldjogMi4zLFxuICAgIGZyZXFMYWJlbDogJzIuMyBlVicsXG4gIH0sXG4gIGJsdWU6IHtcbiAgICBsYWJlbDogJ0JsdWUvVVYnLFxuICAgIGNvbG9yOiAnIzZjZTVmZicsXG4gICAgZ2xvdzogJ3JnYmEoMTA4LCAyMjksIDI1NSwgMC40NSknLFxuICAgIGV2OiAzLjYsXG4gICAgZnJlcUxhYmVsOiAnMy42IGVWJyxcbiAgfSxcbn07XG5cbmNvbnN0IFdPUktfRlVOQ1RJT05fRVYgPSAyLjg7XG5cbmV4cG9ydCBjbGFzcyBQaG90b2VsZWN0cmljRXhwZXJpbWVudCBpbXBsZW1lbnRzIEV4cGVyaW1lbnRNb2R1bGUge1xuICBpZCA9ICdwaG90b2VsZWN0cmljJyBhcyBjb25zdDtcblxuICBwcml2YXRlIGJhbmQ6IExpZ2h0QmFuZCA9ICdyZWQnO1xuICBwcml2YXRlIGludGVuc2l0eSA9IDU1OyAvLyAxNS4uMTAwXG4gIHByaXZhdGUgcGhvdG9uczogUGhvdG9uW10gPSBbXTtcbiAgcHJpdmF0ZSBlbGVjdHJvbnM6IEVsZWN0cm9uW10gPSBbXTtcbiAgcHJpdmF0ZSBzcGFya3M6IFNwYXJrW10gPSBbXTtcbiAgcHJpdmF0ZSBzcGF3blRpbWVyID0gMDtcblxuICBwcml2YXRlIHJlZEhpdHNIaWdoSW50ZW5zaXR5ID0gMDtcbiAgcHJpdmF0ZSB0ZXN0ZWRSZWRIaWdoID0gZmFsc2U7XG4gIHByaXZhdGUgcmVkQWhhU2hvd24gPSBmYWxzZTtcbiAgcHJpdmF0ZSBlamVjdGVkQ291bnQgPSAwO1xuICBwcml2YXRlIGFtbWV0ZXJWYWx1ZSA9IDA7XG4gIHByaXZhdGUgY29tcGxldGVkID0gZmFsc2U7XG4gIHByaXZhdGUgY29tcGxldGVkVHJpZ2dlcmVkID0gZmFsc2U7XG4gIHByaXZhdGUgc2ltVGltZSA9IDA7XG5cbiAgcHJpdmF0ZSBkb2NrQnRuczogUGFydGlhbDxSZWNvcmQ8TGlnaHRCYW5kLCBIVE1MQnV0dG9uRWxlbWVudD4+ID0ge307XG4gIHByaXZhdGUgaW50ZW5zaXR5UmVhZG91dDogSFRNTFNwYW5FbGVtZW50IHwgbnVsbCA9IG51bGw7XG5cbiAgZW50ZXIoY3R4OiBFeHBlcmltZW50Q29udGV4dCwgZG9ja0VsOiBIVE1MRWxlbWVudCk6IHZvaWQge1xuICAgIHRoaXMuYmFuZCA9ICdyZWQnO1xuICAgIHRoaXMuaW50ZW5zaXR5ID0gNTU7XG4gICAgdGhpcy5waG90b25zID0gW107XG4gICAgdGhpcy5lbGVjdHJvbnMgPSBbXTtcbiAgICB0aGlzLnNwYXJrcyA9IFtdO1xuICAgIHRoaXMuc3Bhd25UaW1lciA9IDA7XG4gICAgdGhpcy5yZWRIaXRzSGlnaEludGVuc2l0eSA9IDA7XG4gICAgdGhpcy50ZXN0ZWRSZWRIaWdoID0gZmFsc2U7XG4gICAgdGhpcy5yZWRBaGFTaG93biA9IGZhbHNlO1xuICAgIHRoaXMuZWplY3RlZENvdW50ID0gMDtcbiAgICB0aGlzLmFtbWV0ZXJWYWx1ZSA9IDA7XG4gICAgdGhpcy5jb21wbGV0ZWQgPSBmYWxzZTtcbiAgICB0aGlzLmNvbXBsZXRlZFRyaWdnZXJlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2ltVGltZSA9IDA7XG5cbiAgICBkb2NrRWwuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBjb25zdCBiYW5kR3JvdXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBiYW5kR3JvdXAuY2xhc3NOYW1lID0gJ2NvbnRyb2wtZ3JvdXAnO1xuICAgIGNvbnN0IGJhbmRMYWJlbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICBiYW5kTGFiZWwuY2xhc3NOYW1lID0gJ2NvbnRyb2wtbGFiZWwnO1xuICAgIGJhbmRMYWJlbC50ZXh0Q29udGVudCA9ICdMaWdodCBDb2xvcjonO1xuICAgIGJhbmRHcm91cC5hcHBlbmRDaGlsZChiYW5kTGFiZWwpO1xuXG4gICAgKFsncmVkJywgJ2dyZWVuJywgJ2JsdWUnXSBhcyBMaWdodEJhbmRbXSkuZm9yRWFjaCgoYikgPT4ge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ2J0bi1icmFzcycgKyAoYiA9PT0gdGhpcy5iYW5kID8gJyBhY3RpdmUnIDogJycpO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gQkFORF9JTkZPW2JdLmxhYmVsO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjdHgucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5iYW5kID0gYjtcbiAgICAgICAgdGhpcy5zeW5jQnV0dG9ucygpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmRvY2tCdG5zW2JdID0gYnRuO1xuICAgICAgYmFuZEdyb3VwLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfSk7XG5cbiAgICBjb25zdCBpbnRHcm91cCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIGludEdyb3VwLmNsYXNzTmFtZSA9ICdjb250cm9sLWdyb3VwJztcbiAgICBjb25zdCBpbnRMYWJlbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICBpbnRMYWJlbC5jbGFzc05hbWUgPSAnY29udHJvbC1sYWJlbCc7XG4gICAgaW50TGFiZWwudGV4dENvbnRlbnQgPSAnQnJpZ2h0bmVzczonO1xuICAgIGNvbnN0IHNsaWRlciA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2lucHV0Jyk7XG4gICAgc2xpZGVyLnR5cGUgPSAncmFuZ2UnO1xuICAgIHNsaWRlci5jbGFzc05hbWUgPSAnYnJhc3Mtc2xpZGVyJztcbiAgICBzbGlkZXIubWluID0gJzIwJztcbiAgICBzbGlkZXIubWF4ID0gJzEwMCc7XG4gICAgc2xpZGVyLnZhbHVlID0gU3RyaW5nKHRoaXMuaW50ZW5zaXR5KTtcbiAgICBjb25zdCByZWFkb3V0ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgIHJlYWRvdXQuY2xhc3NOYW1lID0gJ21vbm8tcmVhZG91dCc7XG4gICAgcmVhZG91dC50ZXh0Q29udGVudCA9IGAke3RoaXMuaW50ZW5zaXR5fSVgO1xuICAgIHRoaXMuaW50ZW5zaXR5UmVhZG91dCA9IHJlYWRvdXQ7XG5cbiAgICBzbGlkZXIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmludGVuc2l0eSA9IE51bWJlcihzbGlkZXIudmFsdWUpO1xuICAgICAgcmVhZG91dC50ZXh0Q29udGVudCA9IGAke3RoaXMuaW50ZW5zaXR5fSVgO1xuICAgIH0pO1xuXG4gICAgY29uc3QgcHVsc2VCdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICBwdWxzZUJ0bi5jbGFzc05hbWUgPSAnYnRuLXByaW1hcnknO1xuICAgIHB1bHNlQnRuLnN0eWxlLnBhZGRpbmcgPSAnOHB4IDE0cHgnO1xuICAgIHB1bHNlQnRuLnN0eWxlLmZvbnRTaXplID0gJzE0cHgnO1xuICAgIHB1bHNlQnRuLnRleHRDb250ZW50ID0gJ1x1MjZBMSBGaXJlIEJ1cnN0JztcbiAgICBwdWxzZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGN0eC5wbGF5U2Z4KCdjaGFsaycsIHsgdm9sdW1lOiAwLjQ1IH0pO1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KGN0eCwgNSk7XG4gICAgfSk7XG5cbiAgICBpbnRHcm91cC5hcHBlbmQoaW50TGFiZWwsIHNsaWRlciwgcmVhZG91dCwgcHVsc2VCdG4pO1xuICAgIGRvY2tFbC5hcHBlbmQoYmFuZEdyb3VwLCBpbnRHcm91cCk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNCdXR0b25zKCk6IHZvaWQge1xuICAgIChbJ3JlZCcsICdncmVlbicsICdibHVlJ10gYXMgTGlnaHRCYW5kW10pLmZvckVhY2goKGIpID0+IHtcbiAgICAgIGNvbnN0IGJ0biA9IHRoaXMuZG9ja0J0bnNbYl07XG4gICAgICBpZiAoYnRuKSBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYiA9PT0gdGhpcy5iYW5kKTtcbiAgICB9KTtcbiAgfVxuXG4gIGxlYXZlKCk6IHZvaWQge1xuICAgIHRoaXMucGhvdG9ucyA9IFtdO1xuICAgIHRoaXMuZWxlY3Ryb25zID0gW107XG4gICAgdGhpcy5zcGFya3MgPSBbXTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0R2VvbWV0cnkoY3R4OiBFeHBlcmltZW50Q29udGV4dCkge1xuICAgIGNvbnN0IGIgPSBjdHguYm9hcmRSZWN0O1xuICAgIGNvbnN0IGxhbXBYID0gYi54ICsgYi53ICogMC4xNjtcbiAgICBjb25zdCBsYW1wWSA9IGIueSArIGIuaCAqIDAuNDg7XG4gICAgY29uc3QgcGxhdGVYID0gYi54ICsgYi53ICogMC42NDtcbiAgICBjb25zdCBwbGF0ZVRvcCA9IGIueSArIGIuaCAqIDAuMjI7XG4gICAgY29uc3QgcGxhdGVCb3QgPSBiLnkgKyBiLmggKiAwLjc4O1xuICAgIGNvbnN0IGNvbGxlY3RvclggPSBiLnggKyBiLncgKiAwLjg3O1xuICAgIHJldHVybiB7IGxhbXBYLCBsYW1wWSwgcGxhdGVYLCBwbGF0ZVRvcCwgcGxhdGVCb3QsIGNvbGxlY3RvclggfTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25CdXJzdChjdHg6IEV4cGVyaW1lbnRDb250ZXh0LCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZ2V0R2VvbWV0cnkoY3R4KTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IHNwcmVhZFkgPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAoZy5wbGF0ZUJvdCAtIGcucGxhdGVUb3ApICogMC42ODtcbiAgICAgIHRoaXMucGhvdG9ucy5wdXNoKHtcbiAgICAgICAgeDogZy5sYW1wWCArIDI2ICsgTWF0aC5yYW5kb20oKSAqIDE0LFxuICAgICAgICB5OiBnLmxhbXBZICsgc3ByZWFkWSAqIDAuMjUsXG4gICAgICAgIHZ4OiAoY3R4LmJvYXJkUmVjdC53ICogMC41OCkgKiAoMC45NCArIE1hdGgucmFuZG9tKCkgKiAwLjEyKSxcbiAgICAgICAgdnk6IHNwcmVhZFkgKiAwLjksXG4gICAgICAgIGJhbmQ6IHRoaXMuYmFuZCxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgYm91bmNlZDogZmFsc2UsXG4gICAgICAgIGFscGhhOiAxLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgdXBkYXRlKGR0OiBudW1iZXIsIGN0eDogRXhwZXJpbWVudENvbnRleHQpOiB2b2lkIHtcbiAgICB0aGlzLnNpbVRpbWUgKz0gZHQ7XG4gICAgY29uc3QgZyA9IHRoaXMuZ2V0R2VvbWV0cnkoY3R4KTtcblxuICAgIC8vIENvbnRpbnVvdXMgcGhvdG9uIHN0cmVhbSBzY2FsZWQgYnkgYnJpZ2h0bmVzc1xuICAgIGNvbnN0IHJhdGVQZXJTZWMgPSAxLjYgKyAodGhpcy5pbnRlbnNpdHkgLyAxMDApICogNi41O1xuICAgIHRoaXMuc3Bhd25UaW1lciArPSBkdDtcbiAgICBpZiAodGhpcy5zcGF3blRpbWVyID49IDEgLyByYXRlUGVyU2VjKSB7XG4gICAgICB0aGlzLnNwYXduVGltZXIgPSAwO1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KGN0eCwgMSk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHBob3RvbnNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5waG90b25zLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5waG90b25zW2ldO1xuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBwLnBoYXNlICs9IGR0ICogKHAuYmFuZCA9PT0gJ2JsdWUnID8gMjIgOiBwLmJhbmQgPT09ICdncmVlbicgPyAxNSA6IDEwKTtcblxuICAgICAgaWYgKCFwLmJvdW5jZWQgJiYgcC54ID49IGcucGxhdGVYIC0gOCkge1xuICAgICAgICBjb25zdCBpbmZvID0gQkFORF9JTkZPW3AuYmFuZF07XG4gICAgICAgIGlmIChpbmZvLmV2ID49IFdPUktfRlVOQ1RJT05fRVYpIHtcbiAgICAgICAgICAvLyBLbm9jayBsb29zZSBhbiBlbGVjdHJvbiFcbiAgICAgICAgICBjdHgucGxheVNmeCgncGhvdG9uX2JsdWUnLCB7IHZvbHVtZTogMC41NSB9KTtcbiAgICAgICAgICB0aGlzLmVsZWN0cm9ucy5wdXNoKHtcbiAgICAgICAgICAgIHg6IGcucGxhdGVYICsgOCxcbiAgICAgICAgICAgIHk6IE1hdGgubWF4KGcucGxhdGVUb3AgKyAxNCwgTWF0aC5taW4oZy5wbGF0ZUJvdCAtIDE0LCBwLnkpKSxcbiAgICAgICAgICAgIHZ4OiBjdHguYm9hcmRSZWN0LncgKiAoMC4zNCArIE1hdGgucmFuZG9tKCkgKiAwLjEyKSxcbiAgICAgICAgICAgIHZ5OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA0MCxcbiAgICAgICAgICAgIGFscGhhOiAxLFxuICAgICAgICAgIH0pO1xuICAgICAgICAgIGZvciAobGV0IHMgPSAwOyBzIDwgNTsgcysrKSB7XG4gICAgICAgICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgICAgICAgeDogZy5wbGF0ZVgsXG4gICAgICAgICAgICAgIHk6IHAueSxcbiAgICAgICAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC4yKSAqIDkwLFxuICAgICAgICAgICAgICB2eTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogOTAsXG4gICAgICAgICAgICAgIGNvbG9yOiAnIzZjZTVmZicsXG4gICAgICAgICAgICAgIGxpZmU6IDAuMzUsXG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICB9XG4gICAgICAgICAgdGhpcy5lamVjdGVkQ291bnQrKztcbiAgICAgICAgICB0aGlzLmFtbWV0ZXJWYWx1ZSA9IE1hdGgubWluKDEsIHRoaXMuYW1tZXRlclZhbHVlICsgMC4yMik7XG4gICAgICAgICAgY3R4Lm9uT2JqZWN0aXZlQ2hhbmdlKCk7XG4gICAgICAgICAgdGhpcy5waG90b25zLnNwbGljZShpLCAxKTtcbiAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBOb3QgZW5vdWdoIGVuZXJneSBwZXIgcGhvdG9uIFx1MjAxNCBib3VuY2VzIG9mZiBoYXJtbGVzc2x5IVxuICAgICAgICAgIHAuYm91bmNlZCA9IHRydWU7XG4gICAgICAgICAgcC52eCA9IC1NYXRoLmFicyhwLnZ4KSAqIDAuNDU7XG4gICAgICAgICAgcC52eSA9IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDExMDtcbiAgICAgICAgICBjdHgucGxheVNmeCgncGhvdG9uX3JlZCcsIHsgdm9sdW1lOiAwLjM1IH0pO1xuICAgICAgICAgIGlmIChwLmJhbmQgPT09ICdyZWQnICYmIHRoaXMuaW50ZW5zaXR5ID49IDc1KSB7XG4gICAgICAgICAgICB0aGlzLnJlZEhpdHNIaWdoSW50ZW5zaXR5Kys7XG4gICAgICAgICAgICBpZiAodGhpcy5yZWRIaXRzSGlnaEludGVuc2l0eSA+PSA1ICYmICF0aGlzLnRlc3RlZFJlZEhpZ2gpIHtcbiAgICAgICAgICAgICAgdGhpcy50ZXN0ZWRSZWRIaWdoID0gdHJ1ZTtcbiAgICAgICAgICAgICAgY3R4Lm9uT2JqZWN0aXZlQ2hhbmdlKCk7XG4gICAgICAgICAgICAgIGlmICghdGhpcy5yZWRBaGFTaG93bikge1xuICAgICAgICAgICAgICAgIHRoaXMucmVkQWhhU2hvd24gPSB0cnVlO1xuICAgICAgICAgICAgICAgIGN0eC5zaG93RGlhbG9ndWUoe1xuICAgICAgICAgICAgICAgICAgaWQ6ICdhaGFfcmVkX2xpZ2h0JyxcbiAgICAgICAgICAgICAgICAgIHNwZWFrZXI6ICdMdWthcyBIYWxkZW4gXHUyMDIyIEFoYSEgRGlzY292ZXJ5JyxcbiAgICAgICAgICAgICAgICAgIHRpdGxlOiAnQnJpZ2h0IFJlZCBMaWdodCBGcmVlZCBaZXJvIEVsZWN0cm9ucyEnLFxuICAgICAgICAgICAgICAgICAgYm9keTogJ0xvb2sgYXQgdGhlIGFtbWV0ZXI6IGV2ZW4gd2hlbiB5b3UgY3JhbmtlZCBSZWQgbGlnaHQgdXAgdG8gaGlnaCBicmlnaHRuZXNzLCBub3QgYSBzaW5nbGUgZWxlY3Ryb24gZXNjYXBlZCEgV2h5PyBCZWNhdXNlIGVhY2ggcmVkIHBob3RvbiBjYXJyaWVzIG9ubHkgMS44IGVWXHUyMDE0YmVsb3cgdGhlIG1ldGFsXHUyMDE5cyAyLjggZVYgZXNjYXBlIHRocmVzaG9sZC4gVHJ5IHN3aXRjaGluZyB0byBCbHVlL1VWIGxpZ2h0IG5vdyEnLFxuICAgICAgICAgICAgICAgICAgdm9jYWI6IFtcbiAgICAgICAgICAgICAgICAgICAge1xuICAgICAgICAgICAgICAgICAgICAgIHRlcm06ICdXb3JrIEZ1bmN0aW9uICgyLjggZVYpJyxcbiAgICAgICAgICAgICAgICAgICAgICBkZWZpbml0aW9uOiAnVGhlIG1pbmltdW0gZW5lcmd5IGEgc2luZ2xlIHBob3RvbiBuZWVkcyB0byBrbm9jayBhbiBlbGVjdHJvbiBmcmVlIGZyb20gdGhpcyB6aW5jIG1ldGFsIHBsYXRlLicsXG4gICAgICAgICAgICAgICAgICAgIH0sXG4gICAgICAgICAgICAgICAgICBdLFxuICAgICAgICAgICAgICAgICAgYWN0aW9uTGFiZWw6ICdUcnkgQmx1ZS9VViBMaWdodCBcdTIxOTInLFxuICAgICAgICAgICAgICAgICAgc3RlcEhpbnQ6ICdDbHVlIERpc2NvdmVyZWQhJyxcbiAgICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAocC5ib3VuY2VkKSB7XG4gICAgICAgIHAuYWxwaGEgLT0gZHQgKiAyLjI7XG4gICAgICB9XG4gICAgICBpZiAocC5hbHBoYSA8PSAwIHx8IHAueCA8IGN0eC5ib2FyZFJlY3QueCAtIDQwIHx8IHAueCA+IGN0eC5ib2FyZFJlY3QueCArIGN0eC5ib2FyZFJlY3QudyArIDQwKSB7XG4gICAgICAgIHRoaXMucGhvdG9ucy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGVsZWN0cm9uc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmVsZWN0cm9ucy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZSA9IHRoaXMuZWxlY3Ryb25zW2ldO1xuICAgICAgZS54ICs9IGUudnggKiBkdDtcbiAgICAgIGUueSArPSBlLnZ5ICogZHQ7XG4gICAgICBpZiAoZS54ID49IGcuY29sbGVjdG9yWCkge1xuICAgICAgICBlLmFscGhhIC09IGR0ICogNDtcbiAgICAgIH1cbiAgICAgIGlmIChlLmFscGhhIDw9IDAgfHwgZS54ID4gZy5jb2xsZWN0b3JYICsgMjQpIHtcbiAgICAgICAgdGhpcy5lbGVjdHJvbnMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBzcGFya3NcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnNwYXJrc1tpXTtcbiAgICAgIHMueCArPSBzLnZ4ICogZHQ7XG4gICAgICBzLnkgKz0gcy52eSAqIGR0O1xuICAgICAgcy5saWZlIC09IGR0O1xuICAgICAgaWYgKHMubGlmZSA8PSAwKSB0aGlzLnNwYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuXG4gICAgdGhpcy5hbW1ldGVyVmFsdWUgPSBNYXRoLm1heCgwLCB0aGlzLmFtbWV0ZXJWYWx1ZSAtIGR0ICogMC4zNSk7XG5cbiAgICBpZiAodGhpcy50ZXN0ZWRSZWRIaWdoICYmIHRoaXMuZWplY3RlZENvdW50ID49IDggJiYgIXRoaXMuY29tcGxldGVkVHJpZ2dlcmVkKSB7XG4gICAgICB0aGlzLmNvbXBsZXRlZCA9IHRydWU7XG4gICAgICB0aGlzLmNvbXBsZXRlZFRyaWdnZXJlZCA9IHRydWU7XG4gICAgICBjdHgub25PYmplY3RpdmVDaGFuZ2UoKTtcbiAgICAgIGN0eC5vbkNvbXBsZXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcmVuZGVyKGc6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgY3R4OiBFeHBlcmltZW50Q29udGV4dCk6IHZvaWQge1xuICAgIGNvbnN0IGIgPSBjdHguYm9hcmRSZWN0O1xuICAgIGNvbnN0IGdlb20gPSB0aGlzLmdldEdlb21ldHJ5KGN0eCk7XG4gICAgY29uc3QgaW5mbyA9IEJBTkRfSU5GT1t0aGlzLmJhbmRdO1xuXG4gICAgZy5zYXZlKCk7XG5cbiAgICAvLyBDaGFsayB0aXRsZSBoZWFkZXIgb24gYm9hcmRcbiAgICBnLmZpbGxTdHlsZSA9ICdyZ2JhKDI0NSwgMjM1LCAyMTEsIDAuOTIpJztcbiAgICBnLmZvbnQgPSBgNzAwICR7TWF0aC5tYXgoMTQsIE1hdGgubWluKDIwLCBiLncgKiAwLjAyMikpfXB4IFNwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZmA7XG4gICAgZy50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgZy5maWxsVGV4dCgnUGFwZXIgSTogUGhvdG9lbGVjdHJpYyBFZmZlY3QgIChFID0gaFx1MDBCN2YpJywgYi54ICsgMTgsIGIueSArIDI4KTtcblxuICAgIC8vIFN1YnRsZSBjaGFsayBiZWFtIGNvbmUgZnJvbSBsYW1wIHRvIG1ldGFsIHBsYXRlXG4gICAgY29uc3QgY29uZUdyYWQgPSBnLmNyZWF0ZUxpbmVhckdyYWRpZW50KGdlb20ubGFtcFgsIGdlb20ubGFtcFksIGdlb20ucGxhdGVYLCBnZW9tLmxhbXBZKTtcbiAgICBjb25lR3JhZC5hZGRDb2xvclN0b3AoMCwgaW5mby5nbG93KTtcbiAgICBjb25lR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMCwwLDAsMCknKTtcbiAgICBnLmZpbGxTdHlsZSA9IGNvbmVHcmFkO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8oZ2VvbS5sYW1wWCArIDE4LCBnZW9tLmxhbXBZIC0gMTYpO1xuICAgIGcubGluZVRvKGdlb20ucGxhdGVYLCBnZW9tLnBsYXRlVG9wICsgMTApO1xuICAgIGcubGluZVRvKGdlb20ucGxhdGVYLCBnZW9tLnBsYXRlQm90IC0gMTApO1xuICAgIGcubGluZVRvKGdlb20ubGFtcFggKyAxOCwgZ2VvbS5sYW1wWSArIDE2KTtcbiAgICBnLmNsb3NlUGF0aCgpO1xuICAgIGcuZmlsbCgpO1xuXG4gICAgLy8gQnJhc3MgTGFtcCBFbWl0dGVyIG9uIGxlZnRcbiAgICBnLmZpbGxTdHlsZSA9ICcjYzk4ZDJlJztcbiAgICBnLnN0cm9rZVN0eWxlID0gJyNmZmYwYzInO1xuICAgIGcubGluZVdpZHRoID0gMjtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcucm91bmRSZWN0KGdlb20ubGFtcFggLSAyOCwgZ2VvbS5sYW1wWSAtIDI0LCA0NiwgNDgsIDgpO1xuICAgIGcuZmlsbCgpO1xuICAgIGcuc3Ryb2tlKCk7XG5cbiAgICAvLyBHbG93aW5nIGxlbnNcbiAgICBnLmZpbGxTdHlsZSA9IGluZm8uY29sb3I7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLmVsbGlwc2UoZ2VvbS5sYW1wWCArIDE4LCBnZW9tLmxhbXBZLCA3LCAxOSwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGcuZmlsbCgpO1xuXG4gICAgLy8gTGFtcCBsYWJlbFxuICAgIGcuZmlsbFN0eWxlID0gJyNmNWViZDMnO1xuICAgIGcuZm9udCA9ICc3MDAgMTJweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgZy50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBnLmZpbGxUZXh0KGluZm8uZnJlcUxhYmVsLCBnZW9tLmxhbXBYIC0gNSwgZ2VvbS5sYW1wWSArIDQyKTtcblxuICAgIC8vIFppbmMgTWV0YWwgUGxhdGVcbiAgICBjb25zdCBwbGF0ZUdyYWQgPSBnLmNyZWF0ZUxpbmVhckdyYWRpZW50KGdlb20ucGxhdGVYIC0gMTAsIGdlb20ucGxhdGVUb3AsIGdlb20ucGxhdGVYICsgMTAsIGdlb20ucGxhdGVCb3QpO1xuICAgIHBsYXRlR3JhZC5hZGRDb2xvclN0b3AoMCwgJyM5ZmIxYjgnKTtcbiAgICBwbGF0ZUdyYWQuYWRkQ29sb3JTdG9wKDAuNSwgJyNkOGU0ZTgnKTtcbiAgICBwbGF0ZUdyYWQuYWRkQ29sb3JTdG9wKDEsICcjNmY4MTg3Jyk7XG4gICAgZy5maWxsU3R5bGUgPSBwbGF0ZUdyYWQ7XG4gICAgZy5zdHJva2VTdHlsZSA9ICcjZjVlYmQzJztcbiAgICBnLmxpbmVXaWR0aCA9IDI7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLnJvdW5kUmVjdChnZW9tLnBsYXRlWCAtIDksIGdlb20ucGxhdGVUb3AsIDE4LCBnZW9tLnBsYXRlQm90IC0gZ2VvbS5wbGF0ZVRvcCwgNCk7XG4gICAgZy5maWxsKCk7XG4gICAgZy5zdHJva2UoKTtcblxuICAgIC8vIEJvdW5kIGVsZWN0cm9ucyB2aXNpYmxlIGluc2lkZSBtZXRhbCBwbGF0ZVxuICAgIGcuZmlsbFN0eWxlID0gJyM2Y2U1ZmYnO1xuICAgIGNvbnN0IHNsb3RzID0gNjtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNsb3RzOyBpKyspIHtcbiAgICAgIGNvbnN0IGV5ID0gZ2VvbS5wbGF0ZVRvcCArIDIyICsgKChnZW9tLnBsYXRlQm90IC0gZ2VvbS5wbGF0ZVRvcCAtIDQ0KSAqIGkpIC8gKHNsb3RzIC0gMSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5hcmMoZ2VvbS5wbGF0ZVgsIGV5ICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogNCArIGkpICogMiwgNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgZy5maWxsKCk7XG4gICAgfVxuXG4gICAgZy5maWxsU3R5bGUgPSAncmdiYSgyNDUsIDIzNSwgMjExLCAwLjg1KSc7XG4gICAgZy5mb250ID0gJzcwMCAxMnB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICBnLnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGcuZmlsbFRleHQoJ1pJTkMgUExBVEUnLCBnZW9tLnBsYXRlWCwgZ2VvbS5wbGF0ZVRvcCAtIDEwKTtcbiAgICBnLmZpbGxTdHlsZSA9ICcjZThiYTU4JztcbiAgICBnLmZpbGxUZXh0KCdOZWVkcyAyLjggZVYnLCBnZW9tLnBsYXRlWCwgZ2VvbS5wbGF0ZUJvdCArIDE4KTtcblxuICAgIC8vIENvbGxlY3RvciBwbGF0ZSAmIEJyYXNzIEFtbWV0ZXIgb24gcmlnaHRcbiAgICBnLnN0cm9rZVN0eWxlID0gJ3JnYmEoMjMyLCAxODYsIDg4LCAwLjc1KSc7XG4gICAgZy5saW5lV2lkdGggPSAzO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8oZ2VvbS5jb2xsZWN0b3JYLCBnZW9tLnBsYXRlVG9wICsgMTgpO1xuICAgIGcubGluZVRvKGdlb20uY29sbGVjdG9yWCwgZ2VvbS5wbGF0ZUJvdCAtIDE4KTtcbiAgICBnLnN0cm9rZSgpO1xuXG4gICAgLy8gQnJhc3MgQW1tZXRlciBEaWFsXG4gICAgY29uc3QgbWV0ZXJYID0gZ2VvbS5jb2xsZWN0b3JYO1xuICAgIGNvbnN0IG1ldGVyWSA9IGdlb20ucGxhdGVUb3AgLSA0O1xuICAgIGNvbnN0IG1ldGVyUiA9IE1hdGgubWF4KDIyLCBNYXRoLm1pbigzMCwgYi53ICogMC4wMzYpKTtcbiAgICBnLmZpbGxTdHlsZSA9ICcjMTgyNjIyJztcbiAgICBnLnN0cm9rZVN0eWxlID0gJyNlOGJhNTgnO1xuICAgIGcubGluZVdpZHRoID0gMi41O1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5hcmMobWV0ZXJYLCBtZXRlclksIG1ldGVyUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGcuZmlsbCgpO1xuICAgIGcuc3Ryb2tlKCk7XG5cbiAgICBjb25zdCBhbmdsZSA9IC1NYXRoLlBJICogMC44ICsgdGhpcy5hbW1ldGVyVmFsdWUgKiBNYXRoLlBJICogMC42NTtcbiAgICBnLnN0cm9rZVN0eWxlID0gdGhpcy5hbW1ldGVyVmFsdWUgPiAwLjEgPyAnIzZjZTVmZicgOiAnI2U4YmE1OCc7XG4gICAgZy5saW5lV2lkdGggPSAyLjU7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhtZXRlclgsIG1ldGVyWSk7XG4gICAgZy5saW5lVG8obWV0ZXJYICsgTWF0aC5jb3MoYW5nbGUpICogKG1ldGVyUiAtIDYpLCBtZXRlclkgKyBNYXRoLnNpbihhbmdsZSkgKiAobWV0ZXJSIC0gNikpO1xuICAgIGcuc3Ryb2tlKCk7XG5cbiAgICBnLmZpbGxTdHlsZSA9ICcjZjVlYmQzJztcbiAgICBnLmZvbnQgPSAnNzAwIDExcHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgIGcuZmlsbFRleHQoYGVcdTIwN0I6ICR7dGhpcy5lamVjdGVkQ291bnR9LzhgLCBtZXRlclgsIG1ldGVyWSArIG1ldGVyUiArIDE1KTtcblxuICAgIC8vIFBob3RvbnMgKHdhdnkgcXVhbnR1bSBwYWNrZXRzKVxuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBob3RvbnMpIHtcbiAgICAgIGNvbnN0IHBJbmZvID0gQkFORF9JTkZPW3AuYmFuZF07XG4gICAgICBnLnNhdmUoKTtcbiAgICAgIGcuZ2xvYmFsQWxwaGEgPSBNYXRoLm1heCgwLCBwLmFscGhhKTtcbiAgICAgIGcuc3Ryb2tlU3R5bGUgPSBwSW5mby5jb2xvcjtcbiAgICAgIGcubGluZVdpZHRoID0gMi41O1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGsgPSAtMTA7IGsgPD0gMTA7IGsgKz0gMikge1xuICAgICAgICBjb25zdCB3eSA9IE1hdGguc2luKHAucGhhc2UgKyBrICogMC42NSkgKiA0LjU7XG4gICAgICAgIGlmIChrID09PSAtMTApIGcubW92ZVRvKHAueCArIGssIHAueSArIHd5KTtcbiAgICAgICAgZWxzZSBnLmxpbmVUbyhwLnggKyBrLCBwLnkgKyB3eSk7XG4gICAgICB9XG4gICAgICBnLnN0cm9rZSgpO1xuXG4gICAgICBnLmZpbGxTdHlsZSA9ICcjZmZmJztcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLmFyYyhwLnggKyA4LCBwLnksIDMuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgZy5maWxsKCk7XG4gICAgICBnLnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBFamVjdGVkIEVsZWN0cm9uc1xuICAgIGZvciAoY29uc3QgZSBvZiB0aGlzLmVsZWN0cm9ucykge1xuICAgICAgZy5zYXZlKCk7XG4gICAgICBnLmdsb2JhbEFscGhhID0gTWF0aC5tYXgoMCwgZS5hbHBoYSk7XG4gICAgICBnLmZpbGxTdHlsZSA9ICcjNmNlNWZmJztcbiAgICAgIGcuc2hhZG93Q29sb3IgPSAnIzZjZTVmZic7XG4gICAgICBnLnNoYWRvd0JsdXIgPSAxMDtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLmFyYyhlLngsIGUueSwgNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgZy5maWxsKCk7XG4gICAgICBnLmZpbGxTdHlsZSA9ICcjMGUyMjI4JztcbiAgICAgIGcuZm9udCA9ICc3MDAgMTBweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgICBnLnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgZy5maWxsVGV4dCgnLScsIGUueCwgZS55ICsgMy41KTtcbiAgICAgIGcucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIFNwYXJrc1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNwYXJrcykge1xuICAgICAgZy5maWxsU3R5bGUgPSBzLmNvbG9yO1xuICAgICAgZy5nbG9iYWxBbHBoYSA9IE1hdGgubWF4KDAsIHMubGlmZSAqIDIuOCk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5hcmMocy54LCBzLnksIDIuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgZy5maWxsKCk7XG4gICAgfVxuICAgIGcuZ2xvYmFsQWxwaGEgPSAxO1xuXG4gICAgLy8gRW5lcmd5IEJhciBjb21wYXJpc29uIGF0IGJvdHRvbS1jZW50ZXIgb2YgYm9hcmQgKGNsZWFyIG9mIGJvdHRvbS1sZWZ0IHBvY2tldCB3YXRjaClcbiAgICBjb25zdCBiYXJXID0gTWF0aC5taW4oMjQwLCBiLncgKiAwLjM2KTtcbiAgICBjb25zdCBiYXJYID0gYi54ICsgYi53ICogMC4yODtcbiAgICBjb25zdCBiYXJZID0gYi55ICsgYi5oIC0gMzI7XG4gICAgZy5maWxsU3R5bGUgPSAncmdiYSgwLDAsMCwwLjM1KSc7XG4gICAgZy5maWxsUmVjdChiYXJYLCBiYXJZLCBiYXJXLCAxMik7XG4gICAgZy5maWxsU3R5bGUgPSBpbmZvLmNvbG9yO1xuICAgIGcuZmlsbFJlY3QoYmFyWCwgYmFyWSwgYmFyVyAqIChpbmZvLmV2IC8gNC4yKSwgMTIpO1xuICAgIC8vIFRocmVzaG9sZCBtYXJrZXJcbiAgICBjb25zdCB0aHJlc2hYID0gYmFyWCArIGJhclcgKiAoV09SS19GVU5DVElPTl9FViAvIDQuMik7XG4gICAgZy5zdHJva2VTdHlsZSA9ICcjZjVlYmQzJztcbiAgICBnLmxpbmVXaWR0aCA9IDI7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyh0aHJlc2hYLCBiYXJZIC0gNCk7XG4gICAgZy5saW5lVG8odGhyZXNoWCwgYmFyWSArIDE2KTtcbiAgICBnLnN0cm9rZSgpO1xuXG4gICAgZy5maWxsU3R5bGUgPSAnI2Y1ZWJkMyc7XG4gICAgZy5mb250ID0gJzcwMCAxMXB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICBnLnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBnLmZpbGxUZXh0KGBQaG90b24gRW5lcmd5OiAke2luZm8uZXYudG9GaXhlZCgxKX0gZVYgIHwgIFRocmVzaG9sZDogMi44IGVWYCwgYmFyWCwgYmFyWSAtIDcpO1xuXG4gICAgLy8gQ29tcGFzcyBvdmVybGF5IGlmIGFjdGl2ZVxuICAgIGlmIChjdHgudG9vbHMuY29tcGFzc0FjdGl2ZSkge1xuICAgICAgZy5zdHJva2VTdHlsZSA9ICdyZ2JhKDIzMiwgMTg2LCA4OCwgMC41NSknO1xuICAgICAgZy5zZXRMaW5lRGFzaChbNSwgNV0pO1xuICAgICAgZy5saW5lV2lkdGggPSAxLjU7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oZ2VvbS5sYW1wWCArIDE4LCBnZW9tLmxhbXBZKTtcbiAgICAgIGcubGluZVRvKGdlb20ucGxhdGVYLCBnZW9tLmxhbXBZKTtcbiAgICAgIGcuc3Ryb2tlKCk7XG4gICAgICBnLnNldExpbmVEYXNoKFtdKTtcbiAgICAgIGcuZmlsbFN0eWxlID0gJyNlOGJhNTgnO1xuICAgICAgZy5mb250ID0gJzcwMCAxMXB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICAgIGcudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBnLmZpbGxUZXh0KCdcdTAzQkIgd2F2ZWxlbmd0aDogJyArICh0aGlzLmJhbmQgPT09ICdyZWQnID8gJzY4MCBubScgOiB0aGlzLmJhbmQgPT09ICdncmVlbicgPyAnNTMwIG5tJyA6ICczNDAgbm0nKSwgKGdlb20ubGFtcFggKyBnZW9tLnBsYXRlWCkgKiAwLjUsIGdlb20ubGFtcFkgLSAxMCk7XG4gICAgfVxuXG4gICAgZy5yZXN0b3JlKCk7XG4gIH1cblxuICBvblBvaW50ZXJEb3duKHg6IG51bWJlciwgeTogbnVtYmVyLCBjdHg6IEV4cGVyaW1lbnRDb250ZXh0KTogdm9pZCB7XG4gICAgY29uc3QgYiA9IGN0eC5ib2FyZFJlY3Q7XG4gICAgaWYgKHggPj0gYi54ICYmIHggPD0gYi54ICsgYi53ICYmIHkgPj0gYi55ICYmIHkgPD0gYi55ICsgYi5oKSB7XG4gICAgICBjdHgucGxheVNmeCgnY2hhbGsnLCB7IHZvbHVtZTogMC40IH0pO1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KGN0eCwgNCk7XG4gICAgfVxuICB9XG5cbiAgb25Qb2ludGVyTW92ZSgpOiB2b2lkIHt9XG4gIG9uUG9pbnRlclVwKCk6IHZvaWQge31cblxuICBnZXRPYmplY3RpdmVzKCk6IE9iamVjdGl2ZVN0ZXBbXSB7XG4gICAgcmV0dXJuIFtcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6IHRoaXMudGVzdGVkUmVkSGlnaFxuICAgICAgICAgID8gJ1x1MjcxMyBUZXN0ZWQgUmVkIGxpZ2h0IGF0IGhpZ2ggYnJpZ2h0bmVzcyAoMCBlbGVjdHJvbnMhKSdcbiAgICAgICAgICA6ICcxLiBDcmFuayBSZWQgbGlnaHQgYnJpZ2h0bmVzcyBcdTIyNjUgNzUlIHRvIHRlc3QgaWYgZWxlY3Ryb25zIGVzY2FwZScsXG4gICAgICAgIGRvbmU6IHRoaXMudGVzdGVkUmVkSGlnaCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiBgMi4gU3dpdGNoIHRvIEJsdWUvVVYgbGlnaHQgJiBlamVjdCBlbGVjdHJvbnMgKCR7TWF0aC5taW4oOCwgdGhpcy5lamVjdGVkQ291bnQpfS84KWAsXG4gICAgICAgIGRvbmU6IHRoaXMuZWplY3RlZENvdW50ID49IDgsXG4gICAgICB9LFxuICAgIF07XG4gIH1cblxuICBpc0NvbXBsZXRlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmNvbXBsZXRlZDtcbiAgfVxuXG4gIGdldERlYnVnU3RhdGUoKTogUmVjb3JkPHN0cmluZywgdW5rbm93bj4ge1xuICAgIHJldHVybiB7XG4gICAgICBiYW5kOiB0aGlzLmJhbmQsXG4gICAgICBpbnRlbnNpdHk6IHRoaXMuaW50ZW5zaXR5LFxuICAgICAgdGVzdGVkUmVkSGlnaDogdGhpcy50ZXN0ZWRSZWRIaWdoLFxuICAgICAgZWplY3RlZENvdW50OiB0aGlzLmVqZWN0ZWRDb3VudCxcbiAgICAgIGNvbXBsZXRlZDogdGhpcy5jb21wbGV0ZWQsXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEV4cGVyaW1lbnRDb250ZXh0LCBFeHBlcmltZW50TW9kdWxlLCBPYmplY3RpdmVTdGVwIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgUmVsYXRpdml0eUV4cGVyaW1lbnQgaW1wbGVtZW50cyBFeHBlcmltZW50TW9kdWxlIHtcbiAgaWQgPSAncmVsYXRpdml0eScgYXMgY29uc3Q7XG5cbiAgcHJpdmF0ZSBzcGVlZEZyYWMgPSAwLjA7IC8vIDAuMDBjIHRvIDAuODVjXG4gIHByaXZhdGUgcnVubmluZyA9IHRydWU7XG4gIHByaXZhdGUgc2hvd1RyaWFuZ2xlID0gdHJ1ZTtcblxuICBwcml2YXRlIHN0YXRpb25QaGFzZSA9IDA7IC8vIDAuLjIgKDAtPjEgZG93biwgMS0+MiB1cClcbiAgcHJpdmF0ZSB0cmFpblBoYXNlID0gMDtcbiAgcHJpdmF0ZSBzdGF0aW9uVGlja3MgPSAwO1xuICBwcml2YXRlIHRyYWluVGlja3MgPSAwO1xuICBwcml2YXRlIGZhc3RTdGF0aW9uVGlja3MgPSAwO1xuICBwcml2YXRlIHRyYWluUG9zWCA9IDA7XG4gIHByaXZhdGUgZGlhZ1RyYWlsOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH1bXSA9IFtdO1xuXG4gIHByaXZhdGUgZGlsYXRpb25BaGFTaG93biA9IGZhbHNlO1xuICBwcml2YXRlIGNvbXBsZXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGNvbXBsZXRlZFRyaWdnZXJlZCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgc3BlZWRSZWFkb3V0OiBIVE1MU3BhbkVsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBidG5TeW5jOiBIVE1MQnV0dG9uRWxlbWVudCB8IG51bGwgPSBudWxsO1xuXG4gIGVudGVyKGN0eDogRXhwZXJpbWVudENvbnRleHQsIGRvY2tFbDogSFRNTEVsZW1lbnQpOiB2b2lkIHtcbiAgICB0aGlzLnNwZWVkRnJhYyA9IDAuMDtcbiAgICB0aGlzLnJ1bm5pbmcgPSB0cnVlO1xuICAgIHRoaXMuc2hvd1RyaWFuZ2xlID0gdHJ1ZTtcbiAgICB0aGlzLnN0YXRpb25QaGFzZSA9IDA7XG4gICAgdGhpcy50cmFpblBoYXNlID0gMDtcbiAgICB0aGlzLnN0YXRpb25UaWNrcyA9IDA7XG4gICAgdGhpcy50cmFpblRpY2tzID0gMDtcbiAgICB0aGlzLmZhc3RTdGF0aW9uVGlja3MgPSAwO1xuICAgIHRoaXMudHJhaW5Qb3NYID0gMDtcbiAgICB0aGlzLmRpYWdUcmFpbCA9IFtdO1xuICAgIHRoaXMuZGlsYXRpb25BaGFTaG93biA9IGZhbHNlO1xuICAgIHRoaXMuY29tcGxldGVkID0gZmFsc2U7XG4gICAgdGhpcy5jb21wbGV0ZWRUcmlnZ2VyZWQgPSBmYWxzZTtcblxuICAgIGN0eC50b29scy53YXRjaEFjdGl2ZSA9IHRydWU7XG5cbiAgICBkb2NrRWwuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBjb25zdCBzcGVlZEdyb3VwID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgc3BlZWRHcm91cC5jbGFzc05hbWUgPSAnY29udHJvbC1ncm91cCc7XG4gICAgY29uc3Qgc0xhYmVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgIHNMYWJlbC5jbGFzc05hbWUgPSAnY29udHJvbC1sYWJlbCc7XG4gICAgc0xhYmVsLnRleHRDb250ZW50ID0gJ1RyYWluIFNwZWVkOic7XG4gICAgY29uc3Qgc2xpZGVyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnaW5wdXQnKTtcbiAgICBzbGlkZXIudHlwZSA9ICdyYW5nZSc7XG4gICAgc2xpZGVyLmNsYXNzTmFtZSA9ICdicmFzcy1zbGlkZXInO1xuICAgIHNsaWRlci5taW4gPSAnMCc7XG4gICAgc2xpZGVyLm1heCA9ICc4NSc7XG4gICAgc2xpZGVyLnZhbHVlID0gJzAnO1xuICAgIGNvbnN0IHJlYWRvdXQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgcmVhZG91dC5jbGFzc05hbWUgPSAnbW9uby1yZWFkb3V0JztcbiAgICByZWFkb3V0LnRleHRDb250ZW50ID0gJzAuMDAgYyc7XG4gICAgdGhpcy5zcGVlZFJlYWRvdXQgPSByZWFkb3V0O1xuXG4gICAgc2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5zcGVlZEZyYWMgPSBOdW1iZXIoc2xpZGVyLnZhbHVlKSAvIDEwMDtcbiAgICAgIHJlYWRvdXQudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNwZWVkRnJhYy50b0ZpeGVkKDIpfSBjYDtcbiAgICAgIGlmICh0aGlzLnNwZWVkRnJhYyA+PSAwLjYgJiYgIXRoaXMuZGlsYXRpb25BaGFTaG93bikge1xuICAgICAgICB0aGlzLmRpbGF0aW9uQWhhU2hvd24gPSB0cnVlO1xuICAgICAgICBjdHguc2hvd0RpYWxvZ3VlKHtcbiAgICAgICAgICBpZDogJ2FoYV90aW1lX2RpbGF0aW9uJyxcbiAgICAgICAgICBzcGVha2VyOiAnTHVrYXMgSGFsZGVuIFx1MjAyMiBBaGEhIERpc2NvdmVyeScsXG4gICAgICAgICAgdGl0bGU6ICdMb29rIGF0IFRoYXQgRGlhZ29uYWwgTGlnaHQgUGF0aCEnLFxuICAgICAgICAgIGJvZHk6ICdCZWNhdXNlIHRoZSB0cmFpbiBpcyByYWNpbmcgZm9yd2FyZCB3aGlsZSBsaWdodCBib3VuY2VzIHVwIGFuZCBkb3duIGF0IHRoZSBmaXhlZCBzcGVlZCBjLCB0aGUgYmVhbSBtdXN0IHRyYXZlbCBhIGxvbmdlciBkaWFnb25hbCBwYXRoISBMb25nZXIgcGF0aCBhdCB0aGUgc2FtZSBzcGVlZCBtZWFucyBlYWNoIHRpY2sgdGFrZXMgbG9uZ2VyXHUyMDE0c28gdGhlIG1vdmluZyB0cmFpblx1MjAxOXMgY2xvY2sgdGlja3Mgc2xvd2VyIHRoYW4gdGhlIHN0YXRpb24gY2xvY2shJyxcbiAgICAgICAgICB2b2NhYjogW1xuICAgICAgICAgICAge1xuICAgICAgICAgICAgICB0ZXJtOiAnTG9yZW50eiBGYWN0b3IgKFx1MDNCMyknLFxuICAgICAgICAgICAgICBkZWZpbml0aW9uOiAnVGVsbHMgeW91IGhvdyBtdWNoIHNsb3dlciB0aW1lIHRpY2tzIG9uIHRoZSBtb3ZpbmcgdHJhaW4uIEF0IDAuODBjLCB0aW1lIHJ1bnMgMS42N1x1MDBENyBzbG93ZXIhJyxcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgXSxcbiAgICAgICAgICBhY3Rpb25MYWJlbDogJ01lYXN1cmUgVGlja3Mgd2l0aCBQb2NrZXQgV2F0Y2ggXHUyMTkyJyxcbiAgICAgICAgICBzdGVwSGludDogJ1RpbWUgRGlsYXRpb24gT2JzZXJ2ZWQhJyxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICBjdHgub25PYmplY3RpdmVDaGFuZ2UoKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGJ0blN5bmMgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICBidG5TeW5jLmNsYXNzTmFtZSA9ICdidG4tYnJhc3MgYWN0aXZlJztcbiAgICBidG5TeW5jLnRleHRDb250ZW50ID0gJ1x1MjNGMSBQb2NrZXQgV2F0Y2g6IFJ1bm5pbmcnO1xuICAgIGJ0blN5bmMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjdHgucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMucnVubmluZyA9ICF0aGlzLnJ1bm5pbmc7XG4gICAgICBidG5TeW5jLnRleHRDb250ZW50ID0gdGhpcy5ydW5uaW5nID8gJ1x1MjNGMSBQb2NrZXQgV2F0Y2g6IFJ1bm5pbmcnIDogJ1x1MjNGMSBQb2NrZXQgV2F0Y2g6IFBhdXNlZCc7XG4gICAgICBidG5TeW5jLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRoaXMucnVubmluZyk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5TeW5jID0gYnRuU3luYztcblxuICAgIGNvbnN0IGJ0blJlc2V0ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgYnRuUmVzZXQuY2xhc3NOYW1lID0gJ2J0bi1icmFzcyc7XG4gICAgYnRuUmVzZXQudGV4dENvbnRlbnQgPSAnXHUyMUJBIFJlc2V0IFRpY2tzJztcbiAgICBidG5SZXNldC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGN0eC5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5zdGF0aW9uVGlja3MgPSAwO1xuICAgICAgdGhpcy50cmFpblRpY2tzID0gMDtcbiAgICAgIHRoaXMuc3RhdGlvblBoYXNlID0gMDtcbiAgICAgIHRoaXMudHJhaW5QaGFzZSA9IDA7XG4gICAgICB0aGlzLmRpYWdUcmFpbCA9IFtdO1xuICAgIH0pO1xuXG4gICAgY29uc3QgYnRuVHJpID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgYnRuVHJpLmNsYXNzTmFtZSA9ICdidG4tYnJhc3MgYWN0aXZlJztcbiAgICBidG5UcmkudGV4dENvbnRlbnQgPSAnXHVEODNEXHVEQ0QwIERpYWdvbmFsIFBhdGgnO1xuICAgIGJ0blRyaS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGN0eC5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5zaG93VHJpYW5nbGUgPSAhdGhpcy5zaG93VHJpYW5nbGU7XG4gICAgICBidG5UcmkuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy5zaG93VHJpYW5nbGUpO1xuICAgIH0pO1xuXG4gICAgc3BlZWRHcm91cC5hcHBlbmQoc0xhYmVsLCBzbGlkZXIsIHJlYWRvdXQsIGJ0blN5bmMsIGJ0blRyaSwgYnRuUmVzZXQpO1xuICAgIGRvY2tFbC5hcHBlbmQoc3BlZWRHcm91cCk7XG4gIH1cblxuICBsZWF2ZSgpOiB2b2lkIHt9XG5cbiAgcHJpdmF0ZSBnZXRHYW1tYSgpOiBudW1iZXIge1xuICAgIHJldHVybiAxIC8gTWF0aC5zcXJ0KE1hdGgubWF4KDAuMDUsIDEgLSB0aGlzLnNwZWVkRnJhYyAqIHRoaXMuc3BlZWRGcmFjKSk7XG4gIH1cblxuICB1cGRhdGUoZHQ6IG51bWJlciwgY3R4OiBFeHBlcmltZW50Q29udGV4dCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5ydW5uaW5nKSByZXR1cm47XG5cbiAgICBjb25zdCBiYXNlUmF0ZSA9IDEuMDU7IC8vIGhhbGYtYm91bmNlcyBwZXIgc2Vjb25kIGZvciBzdGF0aW9uIGNsb2NrXG4gICAgY29uc3QgZ2FtbWEgPSB0aGlzLmdldEdhbW1hKCk7XG5cbiAgICBjb25zdCBwcmV2U3RhdGlvbkhhbGYgPSBNYXRoLmZsb29yKHRoaXMuc3RhdGlvblBoYXNlKTtcbiAgICB0aGlzLnN0YXRpb25QaGFzZSArPSBkdCAqIGJhc2VSYXRlO1xuICAgIGlmIChNYXRoLmZsb29yKHRoaXMuc3RhdGlvblBoYXNlKSA+IHByZXZTdGF0aW9uSGFsZikge1xuICAgICAgdGhpcy5zdGF0aW9uVGlja3MrKztcbiAgICAgIGN0eC5wbGF5U2Z4KCd0aWNrJywgeyByYXRlOiAxLjAsIHZvbHVtZTogMC40NSB9KTtcbiAgICAgIGlmICh0aGlzLnNwZWVkRnJhYyA+PSAwLjYpIHtcbiAgICAgICAgdGhpcy5mYXN0U3RhdGlvblRpY2tzKys7XG4gICAgICAgIGN0eC5vbk9iamVjdGl2ZUNoYW5nZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHByZXZUcmFpbkhhbGYgPSBNYXRoLmZsb29yKHRoaXMudHJhaW5QaGFzZSk7XG4gICAgdGhpcy50cmFpblBoYXNlICs9IChkdCAqIGJhc2VSYXRlKSAvIGdhbW1hO1xuICAgIGlmIChNYXRoLmZsb29yKHRoaXMudHJhaW5QaGFzZSkgPiBwcmV2VHJhaW5IYWxmKSB7XG4gICAgICB0aGlzLnRyYWluVGlja3MrKztcbiAgICAgIGN0eC5wbGF5U2Z4KCd0aWNrJywgeyByYXRlOiAwLjc4LCB2b2x1bWU6IDAuMzIgfSk7XG4gICAgfVxuXG4gICAgLy8gTW92ZSB0cmFpbiBob3Jpem9udGFsbHkgYWNyb3NzIHRoZSBsb3dlciB0cmFja1xuICAgIGNvbnN0IHRyYWNrVyA9IGN0eC5ib2FyZFJlY3QudyAqIDAuNzg7XG4gICAgY29uc3QgdHJhaW5TcGVlZFB4ID0gdGhpcy5zcGVlZEZyYWMgKiBjdHguYm9hcmRSZWN0LncgKiAwLjMyO1xuICAgIHRoaXMudHJhaW5Qb3NYICs9IHRyYWluU3BlZWRQeCAqIGR0O1xuICAgIGlmICh0aGlzLnRyYWluUG9zWCA+IHRyYWNrVykge1xuICAgICAgdGhpcy50cmFpblBvc1ggLT0gdHJhY2tXO1xuICAgICAgdGhpcy5kaWFnVHJhaWwgPSBbXTtcbiAgICB9XG5cbiAgICAvLyBSZWNvcmQgZGlhZ29uYWwgbGlnaHQgcHVsc2UgcG9pbnQgaW4gYm9hcmQtcmVsYXRpdmUgY29vcmRzXG4gICAgY29uc3QgdHJhaW5Ob3JtWSA9IHRoaXMuZ2V0UHVsc2VZKHRoaXMudHJhaW5QaGFzZSk7XG4gICAgdGhpcy5kaWFnVHJhaWwucHVzaCh7IHg6IHRoaXMudHJhaW5Qb3NYLCB5OiB0cmFpbk5vcm1ZIH0pO1xuICAgIGlmICh0aGlzLmRpYWdUcmFpbC5sZW5ndGggPiA5MCkgdGhpcy5kaWFnVHJhaWwuc2hpZnQoKTtcblxuICAgIGlmICh0aGlzLnNwZWVkRnJhYyA+PSAwLjYgJiYgdGhpcy5mYXN0U3RhdGlvblRpY2tzID49IDQgJiYgIXRoaXMuY29tcGxldGVkVHJpZ2dlcmVkKSB7XG4gICAgICB0aGlzLmNvbXBsZXRlZCA9IHRydWU7XG4gICAgICB0aGlzLmNvbXBsZXRlZFRyaWdnZXJlZCA9IHRydWU7XG4gICAgICBjdHgub25PYmplY3RpdmVDaGFuZ2UoKTtcbiAgICAgIGN0eC5vbkNvbXBsZXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRQdWxzZVkocGhhc2U6IG51bWJlcik6IG51bWJlciB7XG4gICAgY29uc3QgcCA9IHBoYXNlICUgMjtcbiAgICByZXR1cm4gcCA8PSAxID8gcCA6IDIgLSBwO1xuICB9XG5cbiAgcmVuZGVyKGc6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgY3R4OiBFeHBlcmltZW50Q29udGV4dCk6IHZvaWQge1xuICAgIGNvbnN0IGIgPSBjdHguYm9hcmRSZWN0O1xuICAgIGNvbnN0IGdhbW1hID0gdGhpcy5nZXRHYW1tYSgpO1xuXG4gICAgZy5zYXZlKCk7XG4gICAgZy5maWxsU3R5bGUgPSAncmdiYSgyNDUsIDIzNSwgMjExLCAwLjkyKSc7XG4gICAgZy5mb250ID0gYDcwMCAke01hdGgubWF4KDE0LCBNYXRoLm1pbigyMCwgYi53ICogMC4wMjIpKX1weCBTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWZgO1xuICAgIGcudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgIGcuZmlsbFRleHQoJ1BhcGVyIElJSTogU3BlY2lhbCBSZWxhdGl2aXR5ICAoTGlnaHQtQ2xvY2tzKScsIGIueCArIDE4LCBiLnkgKyAyOCk7XG5cbiAgICAvLyBMb3JlbnR6IHJlYWRvdXQgYmFkZ2UgdG9wLXJpZ2h0IG9mIGJvYXJkXG4gICAgZy5maWxsU3R5bGUgPSAnI2U4YmE1OCc7XG4gICAgZy5mb250ID0gJzcwMCAxM3B4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICBnLnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgZy5maWxsVGV4dChgU2xvd2Rvd24gXHUwM0IzID0gJHtnYW1tYS50b0ZpeGVkKDIpfVx1MDBEN2AsIGIueCArIGIudyAtIDE4LCBiLnkgKyAyOCk7XG5cbiAgICBjb25zdCBjbG9ja0ggPSBNYXRoLm1heCg1NCwgYi5oICogMC4yNSk7XG5cbiAgICAvLyA9PT0gVE9QOiBTdGF0aW9uYXJ5IEJlcm4gU3RhdGlvbiBMaWdodC1DbG9jayA9PT1cbiAgICBjb25zdCBzdFRvcCA9IGIueSArIGIuaCAqIDAuMTc7XG4gICAgY29uc3Qgc3RCb3QgPSBzdFRvcCArIGNsb2NrSDtcbiAgICBjb25zdCBzdFggPSBiLnggKyBiLncgKiAwLjI2O1xuXG4gICAgLy8gVmVydGljYWwgY2hhbGsgZ3VpZGVcbiAgICBnLnN0cm9rZVN0eWxlID0gJ3JnYmEoMjQ1LCAyMzUsIDIxMSwgMC4yOCknO1xuICAgIGcuc2V0TGluZURhc2goWzQsIDRdKTtcbiAgICBnLmxpbmVXaWR0aCA9IDEuNTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKHN0WCwgc3RUb3ApO1xuICAgIGcubGluZVRvKHN0WCwgc3RCb3QpO1xuICAgIGcuc3Ryb2tlKCk7XG4gICAgZy5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAvLyBCcmFzcyBtaXJyb3JzXG4gICAgdGhpcy5kcmF3TWlycm9yKGcsIHN0WCwgc3RUb3AsIDU0KTtcbiAgICB0aGlzLmRyYXdNaXJyb3IoZywgc3RYLCBzdEJvdCwgNTQpO1xuXG4gICAgLy8gU3RhdGlvbiBsaWdodCBwdWxzZVxuICAgIGNvbnN0IHN0WSA9IHN0VG9wICsgdGhpcy5nZXRQdWxzZVkodGhpcy5zdGF0aW9uUGhhc2UpICogY2xvY2tIO1xuICAgIHRoaXMuZHJhd0xpZ2h0UHVsc2UoZywgc3RYLCBzdFksICcjZjRjOTZiJyk7XG5cbiAgICBnLmZpbGxTdHlsZSA9ICcjZjVlYmQzJztcbiAgICBnLmZvbnQgPSAnNzAwIDEzcHggU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJztcbiAgICBnLnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBnLmZpbGxUZXh0KCdTdGF0aW9uIENsb2NrIChTdGlsbDogMC4wMCBjKScsIHN0WCArIDQ2LCBzdFRvcCArIDE4KTtcbiAgICBnLmZpbGxTdHlsZSA9ICcjZjRjOTZiJztcbiAgICBnLmZvbnQgPSAnNzAwIDE1cHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgIGcuZmlsbFRleHQoYFN0YXRpb24gVGlja3M6ICR7dGhpcy5zdGF0aW9uVGlja3N9YCwgc3RYICsgNDYsIHN0VG9wICsgNDIpO1xuXG4gICAgLy8gPT09IERpdmlkZXIgTGluZSA9PT1cbiAgICBjb25zdCBkaXZZID0gYi55ICsgYi5oICogMC41MDtcbiAgICBnLnN0cm9rZVN0eWxlID0gJ3JnYmEoMjQ1LCAyMzUsIDIxMSwgMC4xOCknO1xuICAgIGcubGluZVdpZHRoID0gMTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKGIueCArIDE2LCBkaXZZKTtcbiAgICBnLmxpbmVUbyhiLnggKyBiLncgLSAxNiwgZGl2WSk7XG4gICAgZy5zdHJva2UoKTtcblxuICAgIC8vID09PSBCT1RUT006IE1vdmluZyBFeHByZXNzIFRyYWluIExpZ2h0LUNsb2NrID09PVxuICAgIGNvbnN0IHRyVG9wID0gYi55ICsgYi5oICogMC41OTtcbiAgICBjb25zdCB0ckJvdCA9IHRyVG9wICsgY2xvY2tIO1xuICAgIGNvbnN0IHRyYWNrTGVmdCA9IGIueCArIE1hdGgubWF4KDE1MCwgYi53ICogMC4xOSk7XG4gICAgY29uc3QgdHJYID0gdHJhY2tMZWZ0ICsgdGhpcy50cmFpblBvc1ggKiAwLjgyO1xuXG4gICAgLy8gUmFpbHdheSB0cmFjayBjaGFsayBsaW5lXG4gICAgZy5zdHJva2VTdHlsZSA9ICdyZ2JhKDIzMiwgMTg2LCA4OCwgMC40NSknO1xuICAgIGcubGluZVdpZHRoID0gMjtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKHRyYWNrTGVmdCAtIDM2LCB0ckJvdCArIDE0KTtcbiAgICBnLmxpbmVUbyhiLnggKyBiLncgLSAyMCwgdHJCb3QgKyAxNCk7XG4gICAgZy5zdHJva2UoKTtcblxuICAgIC8vIERpYWdvbmFsIGxpZ2h0IHRyYWlsIG9uIGNoYWxrYm9hcmQhXG4gICAgaWYgKHRoaXMuc2hvd1RyaWFuZ2xlICYmIHRoaXMuZGlhZ1RyYWlsLmxlbmd0aCA+IDEpIHtcbiAgICAgIGcuc3Ryb2tlU3R5bGUgPSAncmdiYSgxMDgsIDIyOSwgMjU1LCAwLjg1KSc7XG4gICAgICBnLmxpbmVXaWR0aCA9IDIuNTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLmRpYWdUcmFpbC5mb3JFYWNoKChwdCwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IHB4ID0gdHJhY2tMZWZ0ICsgcHQueCAqIDAuODI7XG4gICAgICAgIGNvbnN0IHB5ID0gdHJUb3AgKyBwdC55ICogY2xvY2tIO1xuICAgICAgICBpZiAoaWR4ID09PSAwKSBnLm1vdmVUbyhweCwgcHkpO1xuICAgICAgICBlbHNlIGcubGluZVRvKHB4LCBweSk7XG4gICAgICB9KTtcbiAgICAgIGcuc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gU3R5bGl6ZWQgMTkwNSBTd2lzcyBUcmFpbiBDYXJyaWFnZSBmcmFtZSBhcm91bmQgbW92aW5nIGxpZ2h0IGNsb2NrXG4gICAgZy5zdHJva2VTdHlsZSA9ICdyZ2JhKDIzMiwgMTg2LCA4OCwgMC44NSknO1xuICAgIGcuZmlsbFN0eWxlID0gJ3JnYmEoMjMyLCAxODYsIDg4LCAwLjEpJztcbiAgICBnLmxpbmVXaWR0aCA9IDI7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLnJvdW5kUmVjdCh0clggLSA0MiwgdHJUb3AgLSAxMCwgODQsIGNsb2NrSCArIDIwLCA4KTtcbiAgICBnLmZpbGwoKTtcbiAgICBnLnN0cm9rZSgpO1xuXG4gICAgLy8gVHJhaW4gd2hlZWxzXG4gICAgZy5maWxsU3R5bGUgPSAnI2M5OGQyZSc7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLmFyYyh0clggLSAyNCwgdHJCb3QgKyAxMSwgNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGcuYXJjKHRyWCArIDI0LCB0ckJvdCArIDExLCA2LCAwLCBNYXRoLlBJICogMik7XG4gICAgZy5maWxsKCk7XG5cbiAgICB0aGlzLmRyYXdNaXJyb3IoZywgdHJYLCB0clRvcCwgNTApO1xuICAgIHRoaXMuZHJhd01pcnJvcihnLCB0clgsIHRyQm90LCA1MCk7XG5cbiAgICBjb25zdCB0clkgPSB0clRvcCArIHRoaXMuZ2V0UHVsc2VZKHRoaXMudHJhaW5QaGFzZSkgKiBjbG9ja0g7XG4gICAgdGhpcy5kcmF3TGlnaHRQdWxzZShnLCB0clgsIHRyWSwgJyM2Y2U1ZmYnKTtcblxuICAgIC8vIFRyYWluIENsb2NrIHJlYWRvdXRcbiAgICBnLmZpbGxTdHlsZSA9ICcjZjVlYmQzJztcbiAgICBnLmZvbnQgPSAnNzAwIDEzcHggU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJztcbiAgICBnLnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBnLmZpbGxUZXh0KGBNb3ZpbmcgVHJhaW4gQ2xvY2sgKCR7dGhpcy5zcGVlZEZyYWMudG9GaXhlZCgyKX0gYylgLCBiLnggKyAyMCwgZGl2WSArIDIwKTtcbiAgICBnLmZpbGxTdHlsZSA9ICcjNmNlNWZmJztcbiAgICBnLmZvbnQgPSAnNzAwIDE1cHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgIGcudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICBnLmZpbGxUZXh0KGBUcmFpbiBUaWNrczogJHt0aGlzLnRyYWluVGlja3N9YCwgYi54ICsgYi53IC0gMjAsIGRpdlkgKyAyMCk7XG5cbiAgICBnLnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd01pcnJvcihnOiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIGN4OiBudW1iZXIsIHk6IG51bWJlciwgdzogbnVtYmVyKTogdm9pZCB7XG4gICAgZy5maWxsU3R5bGUgPSAnI2U4YmE1OCc7XG4gICAgZy5maWxsUmVjdChjeCAtIHcgLyAyLCB5IC0gMywgdywgNik7XG4gICAgZy5maWxsU3R5bGUgPSAnI2ZmZjVkNic7XG4gICAgZy5maWxsUmVjdChjeCAtIHcgLyAyICsgMywgeSAtIDEsIHcgLSA2LCAyKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0xpZ2h0UHVsc2UoZzogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCB4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGcuc2F2ZSgpO1xuICAgIGcuZmlsbFN0eWxlID0gY29sb3I7XG4gICAgZy5zaGFkb3dDb2xvciA9IGNvbG9yO1xuICAgIGcuc2hhZG93Qmx1ciA9IDE0O1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5hcmMoeCwgeSwgNywgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGcuZmlsbCgpO1xuICAgIGcuZmlsbFN0eWxlID0gJyNmZmZmZmYnO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5hcmMoeCwgeSwgMywgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGcuZmlsbCgpO1xuICAgIGcucmVzdG9yZSgpO1xuICB9XG5cbiAgb25Qb2ludGVyRG93bigpOiB2b2lkIHt9XG4gIG9uUG9pbnRlck1vdmUoKTogdm9pZCB7fVxuICBvblBvaW50ZXJVcCgpOiB2b2lkIHt9XG5cbiAgZ2V0T2JqZWN0aXZlcygpOiBPYmplY3RpdmVTdGVwW10ge1xuICAgIHJldHVybiBbXG4gICAgICB7XG4gICAgICAgIGxhYmVsOlxuICAgICAgICAgIHRoaXMuc3BlZWRGcmFjID49IDAuNlxuICAgICAgICAgICAgPyBgXHUyNzEzIFRyYWluIHNwZWVkIFx1MjI2NSAwLjYwIGMgKG5vdyAke3RoaXMuc3BlZWRGcmFjLnRvRml4ZWQoMil9IGMpYFxuICAgICAgICAgICAgOiAnMS4gU2xpZGUgVHJhaW4gU3BlZWQgdXAgdG8gYXQgbGVhc3QgMC42MCBjJyxcbiAgICAgICAgZG9uZTogdGhpcy5zcGVlZEZyYWMgPj0gMC42LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6IGAyLiBNZWFzdXJlIDQgU3RhdGlvbiBUaWNrcyBhdCBoaWdoIHNwZWVkIHRvIHNlZSB0aW1lIGRpbGF0aW9uICgke01hdGgubWluKDQsIHRoaXMuZmFzdFN0YXRpb25UaWNrcyl9LzQpYCxcbiAgICAgICAgZG9uZTogdGhpcy5mYXN0U3RhdGlvblRpY2tzID49IDQsXG4gICAgICB9LFxuICAgIF07XG4gIH1cblxuICBpc0NvbXBsZXRlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmNvbXBsZXRlZDtcbiAgfVxuXG4gIGdldERlYnVnU3RhdGUoKTogUmVjb3JkPHN0cmluZywgdW5rbm93bj4ge1xuICAgIHJldHVybiB7XG4gICAgICBzcGVlZEZyYWM6IHRoaXMuc3BlZWRGcmFjLFxuICAgICAgZ2FtbWE6IE51bWJlcih0aGlzLmdldEdhbW1hKCkudG9GaXhlZCgyKSksXG4gICAgICBzdGF0aW9uVGlja3M6IHRoaXMuc3RhdGlvblRpY2tzLFxuICAgICAgdHJhaW5UaWNrczogdGhpcy50cmFpblRpY2tzLFxuICAgICAgZmFzdFN0YXRpb25UaWNrczogdGhpcy5mYXN0U3RhdGlvblRpY2tzLFxuICAgICAgY29tcGxldGVkOiB0aGlzLmNvbXBsZXRlZCxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IHsgUEFQRVJfT1JERVIsIFBBUEVSUyB9IGZyb20gJy4vY29udGVudCc7XG5pbXBvcnQgeyBEZXNrVG9vbHNTdGF0ZSwgRXhwZXJpbWVudElkLCBMb2FkZWRBc3NldHMgfSBmcm9tICcuL3R5cGVzJztcblxuaW50ZXJmYWNlIER1c3RNb3RlIHtcbiAgeDogbnVtYmVyOyAvLyAwLi4xXG4gIHk6IG51bWJlcjsgLy8gMC4uMVxuICByOiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgUGFwZXJIaXRCb3gge1xuICBpZDogRXhwZXJpbWVudElkO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBXb3JrYmVuY2hSZW5kZXJlciB7XG4gIHByaXZhdGUgbW90ZXM6IER1c3RNb3RlW10gPSBbXTtcbiAgcHJpdmF0ZSB0aW1lID0gMDtcbiAgcHVibGljIHBhcGVySGl0Qm94ZXM6IFBhcGVySGl0Qm94W10gPSBbXTtcbiAgcHJpdmF0ZSBob3ZlcmVkUGFwZXI6IEV4cGVyaW1lbnRJZCB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzg7IGkrKykge1xuICAgICAgdGhpcy5tb3Rlcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSAqIDAuNjUsXG4gICAgICAgIHk6IDAuMSArIE1hdGgucmFuZG9tKCkgKiAwLjcyLFxuICAgICAgICByOiAxLjIgKyBNYXRoLnJhbmRvbSgpICogMi4yLFxuICAgICAgICB2eDogMC4wMDQgKyBNYXRoLnJhbmRvbSgpICogMC4wMDgsXG4gICAgICAgIHZ5OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjAwNSxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHVwZGF0ZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50aW1lICs9IGR0O1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vdGVzKSB7XG4gICAgICBtLnggKz0gbS52eCAqIGR0O1xuICAgICAgbS55ICs9IChtLnZ5ICsgTWF0aC5zaW4odGhpcy50aW1lICogMS40ICsgbS5waGFzZSkgKiAwLjAwNCkgKiBkdDtcbiAgICAgIGlmIChtLnggPiAwLjcpIHtcbiAgICAgICAgbS54ID0gMC4wNTtcbiAgICAgICAgbS55ID0gMC4xMiArIE1hdGgucmFuZG9tKCkgKiAwLjU4O1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHNldEhvdmVyKHg6IG51bWJlciwgeTogbnVtYmVyKTogRXhwZXJpbWVudElkIHwgbnVsbCB7XG4gICAgZm9yIChjb25zdCBib3ggb2YgdGhpcy5wYXBlckhpdEJveGVzKSB7XG4gICAgICBpZiAoeCA+PSBib3gueCAmJiB4IDw9IGJveC54ICsgYm94LncgJiYgeSA+PSBib3gueSAmJiB5IDw9IGJveC55ICsgYm94LmgpIHtcbiAgICAgICAgdGhpcy5ob3ZlcmVkUGFwZXIgPSBib3guaWQ7XG4gICAgICAgIHJldHVybiBib3guaWQ7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuaG92ZXJlZFBhcGVyID0gbnVsbDtcbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIC8qKlxuICAgKiBDb21wdXRlcyBhIHJlc3BvbnNpdmUgY2hhbGtib2FyZCByZWN0YW5nbGUgdGhhdCBzaXRzIG5pY2VseSBiZXR3ZWVuIHRoZSB0b3AgSFVEIGFuZCBib3R0b20gZG9ja1xuICAgKiBhY3Jvc3MgZGVza3RvcCAoMTI4MHg3MjApLCBlZGl0b3IgcGFuZSAofjgyMHB4KSwgbGFuZHNjYXBlIHBob25lICg4NDR4MzkwKSwgYW5kIHBvcnRyYWl0IHBob25lICgzOTB4ODQ0KS5cbiAgICovXG4gIGNvbXB1dGVCb2FyZFJlY3Qod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyB3OiBudW1iZXI7IGg6IG51bWJlciB9IHtcbiAgICBjb25zdCBpc1Nob3J0ID0gaGVpZ2h0IDwgNDgwO1xuICAgIGNvbnN0IGlzTmFycm93ID0gd2lkdGggPCA2NDA7XG4gICAgY29uc3QgdG9wU2FmZSA9IGlzU2hvcnQgPyA5MiA6IGlzTmFycm93ID8gMTMyIDogMTE0O1xuICAgIGNvbnN0IGJvdFNhZmUgPSBpc1Nob3J0ID8gODggOiBpc05hcnJvdyA/IDE1NiA6IDEwODtcbiAgICBjb25zdCBzaWRlUGFkID0gaXNOYXJyb3cgPyAxMiA6IE1hdGgubWF4KDI4LCB3aWR0aCAqIDAuMDc1KTtcblxuICAgIGNvbnN0IHcgPSBNYXRoLm1heCgyNjAsIHdpZHRoIC0gc2lkZVBhZCAqIDIpO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heCgxNzAsIGhlaWdodCAtIHRvcFNhZmUgLSBib3RTYWZlKTtcbiAgICByZXR1cm4ge1xuICAgICAgeDogTWF0aC5yb3VuZCgod2lkdGggLSB3KSAqIDAuNSksXG4gICAgICB5OiBNYXRoLnJvdW5kKHRvcFNhZmUpLFxuICAgICAgdzogTWF0aC5yb3VuZCh3KSxcbiAgICAgIGg6IE1hdGgucm91bmQoaCksXG4gICAgfTtcbiAgfVxuXG4gIHJlbmRlckJhY2tkcm9wKFxuICAgIGc6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB3aWR0aDogbnVtYmVyLFxuICAgIGhlaWdodDogbnVtYmVyLFxuICAgIGFzc2V0czogTG9hZGVkQXNzZXRzLFxuICAgIGluRXhwZXJpbWVudDogYm9vbGVhblxuICApOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyB3OiBudW1iZXI7IGg6IG51bWJlciB9IHtcbiAgICAvLyBDb3Zlci1maWxsIHRoZSAxOTA1IEJlcm4gcGF0ZW50IG9mZmljZSBiYWNrZ3JvdW5kXG4gICAgaWYgKGFzc2V0cy5iZ09mZmljZSAmJiBhc3NldHMuYmdPZmZpY2UuY29tcGxldGUgJiYgYXNzZXRzLmJnT2ZmaWNlLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICAgIGNvbnN0IGltZyA9IGFzc2V0cy5iZ09mZmljZTtcbiAgICAgIGNvbnN0IHNjYWxlID0gTWF0aC5tYXgod2lkdGggLyBpbWcubmF0dXJhbFdpZHRoLCBoZWlnaHQgLyBpbWcubmF0dXJhbEhlaWdodCk7XG4gICAgICBjb25zdCBkdyA9IGltZy5uYXR1cmFsV2lkdGggKiBzY2FsZTtcbiAgICAgIGNvbnN0IGRoID0gaW1nLm5hdHVyYWxIZWlnaHQgKiBzY2FsZTtcbiAgICAgIGNvbnN0IGR4ID0gKHdpZHRoIC0gZHcpICogMC41O1xuICAgICAgY29uc3QgZHkgPSAoaGVpZ2h0IC0gZGgpICogMC41O1xuICAgICAgZy5kcmF3SW1hZ2UoaW1nLCBkeCwgZHksIGR3LCBkaCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGcuZmlsbFN0eWxlID0gJyMxODI2MjInO1xuICAgICAgZy5maWxsUmVjdCgwLCAwLCB3aWR0aCwgaGVpZ2h0KTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgd2FybSBnb2xkZW4gbGlnaHQgY29uZSBzaGltbWVyIGZyb20gdXBwZXItbGVmdCBicmFzcyBsYW1wXG4gICAgY29uc3QgcHVsc2UgPSAwLjkyICsgTWF0aC5zaW4odGhpcy50aW1lICogMS44KSAqIDAuMDg7XG4gICAgY29uc3QgY29uZSA9IGcuY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICB3aWR0aCAqIDAuMTQsXG4gICAgICBoZWlnaHQgKiAwLjIsXG4gICAgICAxMCxcbiAgICAgIHdpZHRoICogMC4yNixcbiAgICAgIGhlaWdodCAqIDAuNDUsXG4gICAgICBNYXRoLm1heCh3aWR0aCwgaGVpZ2h0KSAqIDAuNTJcbiAgICApO1xuICAgIGNvbmUuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKDI1NSwgMjI0LCAxNDAsICR7MC4yMiAqIHB1bHNlfSlgKTtcbiAgICBjb25lLmFkZENvbG9yU3RvcCgwLjUsIGByZ2JhKDIzMiwgMTg2LCA4OCwgJHswLjA5ICogcHVsc2V9KWApO1xuICAgIGNvbmUuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDIzMiwgMTg2LCA4OCwgMCknKTtcbiAgICBnLmZpbGxTdHlsZSA9IGNvbmU7XG4gICAgZy5maWxsUmVjdCgwLCAwLCB3aWR0aCwgaGVpZ2h0KTtcblxuICAgIC8vIEZsb2F0aW5nIGR1c3QgbW90ZXMgaW4gdGhlIGdvbGRlbiBsYW1wIGJlYW1cbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb3Rlcykge1xuICAgICAgY29uc3QgYWxwaGEgPSAwLjIyICsgMC4zMiAqICgwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLnRpbWUgKiAyLjIgKyBtLnBoYXNlKSk7XG4gICAgICBnLmZpbGxTdHlsZSA9IGByZ2JhKDI1NSwgMjM2LCAxNzgsICR7YWxwaGF9KWA7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5hcmMobS54ICogd2lkdGgsIG0ueSAqIGhlaWdodCwgbS5yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBnLmZpbGwoKTtcbiAgICB9XG5cbiAgICBjb25zdCBib2FyZCA9IHRoaXMuY29tcHV0ZUJvYXJkUmVjdCh3aWR0aCwgaGVpZ2h0KTtcblxuICAgIC8vIERyYXcgY3Jpc3AgZnJhbWVkIGRhcmsgc2xhdGUgY2hhbGtib2FyZCBhcmVhIHNvIGRpYWdyYW1zICYgY2FyZHMgaGF2ZSBoaWdoIGNvbnRyYXN0IGF0IGFsbCBhc3BlY3QgcmF0aW9zXG4gICAgZy5zYXZlKCk7XG4gICAgZy5maWxsU3R5bGUgPSBpbkV4cGVyaW1lbnQgPyAncmdiYSgyMywgMzksIDM0LCAwLjkyKScgOiAncmdiYSgyMywgMzksIDM0LCAwLjc4KSc7XG4gICAgZy5zdHJva2VTdHlsZSA9ICcjNmY0ODI0JztcbiAgICBnLmxpbmVXaWR0aCA9IDY7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLnJvdW5kUmVjdChib2FyZC54LCBib2FyZC55LCBib2FyZC53LCBib2FyZC5oLCAxMCk7XG4gICAgZy5maWxsKCk7XG4gICAgZy5zdHJva2UoKTtcblxuICAgIC8vIElubmVyIGJyYXNzIGhhaXJsaW5lIHRyaW1cbiAgICBnLnN0cm9rZVN0eWxlID0gJ3JnYmEoMjMyLCAxODYsIDg4LCAwLjM1KSc7XG4gICAgZy5saW5lV2lkdGggPSAxLjU7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLnJvdW5kUmVjdChib2FyZC54ICsgNSwgYm9hcmQueSArIDUsIGJvYXJkLncgLSAxMCwgYm9hcmQuaCAtIDEwLCA3KTtcbiAgICBnLnN0cm9rZSgpO1xuICAgIGcucmVzdG9yZSgpO1xuXG4gICAgcmV0dXJuIGJvYXJkO1xuICB9XG5cbiAgcmVuZGVyV29ya2JlbmNoSHViKFxuICAgIGc6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBib2FyZDogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgdzogbnVtYmVyOyBoOiBudW1iZXIgfSxcbiAgICBjb21wbGV0ZWQ6IFJlY29yZDxFeHBlcmltZW50SWQsIGJvb2xlYW4+LFxuICAgIGFzc2V0czogTG9hZGVkQXNzZXRzLFxuICAgIHRvb2xzOiBEZXNrVG9vbHNTdGF0ZVxuICApOiB2b2lkIHtcbiAgICBnLnNhdmUoKTtcblxuICAgIC8vIENoYWxrYm9hcmQgaGVhZGluZ1xuICAgIGNvbnN0IHRpdGxlU2l6ZSA9IE1hdGgubWF4KDE1LCBNYXRoLm1pbigyNCwgYm9hcmQudyAqIDAuMDI4KSk7XG4gICAgZy5maWxsU3R5bGUgPSAncmdiYSgyNDUsIDIzNSwgMjExLCAwLjk1KSc7XG4gICAgZy5mb250ID0gYDcwMCAke3RpdGxlU2l6ZX1weCBTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWZgO1xuICAgIGcudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgZy5maWxsVGV4dCgnMTkwNSBNaXJhY2xlIFllYXIgXHUyMDE0IFNlbGVjdCBhIFBhcGVyIHRvIEludmVzdGlnYXRlJywgYm9hcmQueCArIGJvYXJkLncgKiAwLjUsIGJvYXJkLnkgKyBNYXRoLm1heCgyOCwgYm9hcmQuaCAqIDAuMSkpO1xuXG4gICAgLy8gTGF5b3V0IDQgcGFyY2htZW50IGRvc3NpZXJzIGluc2lkZSB0aGUgY2hhbGtib2FyZCAoMngyIG9uIG5hcnJvdy9wb3J0cmFpdCwgNHgxIG9uIHdpZGUpXG4gICAgY29uc3QgaXNHcmlkMngyID0gYm9hcmQudyA8IDY4MCB8fCBib2FyZC5oID4gYm9hcmQudyAqIDAuODU7XG4gICAgY29uc3QgY29scyA9IGlzR3JpZDJ4MiA/IDIgOiA0O1xuICAgIGNvbnN0IHJvd3MgPSBpc0dyaWQyeDIgPyAyIDogMTtcbiAgICBjb25zdCBwYWRYID0gTWF0aC5tYXgoMTQsIGJvYXJkLncgKiAwLjAzNSk7XG4gICAgY29uc3QgZ2FwID0gTWF0aC5tYXgoMTAsIE1hdGgubWluKDE4LCBib2FyZC53ICogMC4wMikpO1xuICAgIGNvbnN0IHRvcE9mZiA9IE1hdGgubWF4KDQ0LCBib2FyZC5oICogMC4xNyk7XG4gICAgY29uc3QgYm90T2ZmID0gTWF0aC5tYXgoMTYsIGJvYXJkLmggKiAwLjA4KTtcbiAgICBjb25zdCBhdmFpbFcgPSBib2FyZC53IC0gcGFkWCAqIDIgLSBnYXAgKiAoY29scyAtIDEpO1xuICAgIGNvbnN0IGF2YWlsSCA9IGJvYXJkLmggLSB0b3BPZmYgLSBib3RPZmYgLSBnYXAgKiAocm93cyAtIDEpO1xuICAgIGNvbnN0IGNhcmRXID0gYXZhaWxXIC8gY29scztcbiAgICBjb25zdCBjYXJkSCA9IE1hdGgubWluKGF2YWlsSCwgaXNHcmlkMngyID8gYXZhaWxIIDogYm9hcmQuaCAqIDAuNjYpO1xuXG4gICAgdGhpcy5wYXBlckhpdEJveGVzID0gW107XG5cbiAgICBQQVBFUl9PUkRFUi5mb3JFYWNoKChpZCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBjb2wgPSBpZHggJSBjb2xzO1xuICAgICAgY29uc3Qgcm93ID0gTWF0aC5mbG9vcihpZHggLyBjb2xzKTtcbiAgICAgIGNvbnN0IGN4ID0gYm9hcmQueCArIHBhZFggKyBjb2wgKiAoY2FyZFcgKyBnYXApO1xuICAgICAgY29uc3QgY3kgPSBib2FyZC55ICsgdG9wT2ZmICsgcm93ICogKGNhcmRIICsgZ2FwKTtcbiAgICAgIGNvbnN0IG1ldGEgPSBQQVBFUlNbaWRdO1xuICAgICAgY29uc3QgaXNEb25lID0gY29tcGxldGVkW2lkXTtcbiAgICAgIGNvbnN0IGlzSG92ZXIgPSB0aGlzLmhvdmVyZWRQYXBlciA9PT0gaWQ7XG5cbiAgICAgIHRoaXMucGFwZXJIaXRCb3hlcy5wdXNoKHsgaWQsIHg6IGN4LCB5OiBjeSwgdzogY2FyZFcsIGg6IGNhcmRIIH0pO1xuXG4gICAgICBnLnNhdmUoKTtcbiAgICAgIGlmIChpc0hvdmVyKSB7XG4gICAgICAgIGcudHJhbnNsYXRlKDAsIC00KTtcbiAgICAgIH1cblxuICAgICAgLy8gR29sZGVuIGdsb3cgYmVoaW5kIGNvbXBsZXRlZCBwYXBlclxuICAgICAgaWYgKGlzRG9uZSkge1xuICAgICAgICBnLnNoYWRvd0NvbG9yID0gJ3JnYmEoMjQ0LCAyMDEsIDEwNywgMC41NSknO1xuICAgICAgICBnLnNoYWRvd0JsdXIgPSAxODtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGcuc2hhZG93Q29sb3IgPSAncmdiYSgwLCAwLCAwLCAwLjQ1KSc7XG4gICAgICAgIGcuc2hhZG93Qmx1ciA9IDEwO1xuICAgICAgfVxuXG4gICAgICAvLyBBZ2VkIHBhcmNobWVudCBzaGVldFxuICAgICAgY29uc3QgcGcgPSBnLmNyZWF0ZUxpbmVhckdyYWRpZW50KGN4LCBjeSwgY3gsIGN5ICsgY2FyZEgpO1xuICAgICAgcGcuYWRkQ29sb3JTdG9wKDAsICcjZmFmMWRiJyk7XG4gICAgICBwZy5hZGRDb2xvclN0b3AoMSwgJyNlNmQyYTQnKTtcbiAgICAgIGcuZmlsbFN0eWxlID0gcGc7XG4gICAgICBnLnN0cm9rZVN0eWxlID0gaXNEb25lID8gJyNiNTJjMjgnIDogaXNIb3ZlciA/ICcjZmZmMGMyJyA6ICcjOWM3NDMyJztcbiAgICAgIGcubGluZVdpZHRoID0gaXNEb25lIHx8IGlzSG92ZXIgPyAyLjUgOiAxLjU7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5yb3VuZFJlY3QoY3gsIGN5LCBjYXJkVywgY2FyZEgsIDgpO1xuICAgICAgZy5maWxsKCk7XG4gICAgICBnLnN0cm9rZSgpO1xuICAgICAgZy5zaGFkb3dCbHVyID0gMDtcblxuICAgICAgLy8gUGFwZXIgUm9tYW4gbnVtZXJhbCBiYWRnZVxuICAgICAgZy5maWxsU3R5bGUgPSBpc0RvbmUgPyAnI2I1MmMyOCcgOiAnIzFkMmYyOSc7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5yb3VuZFJlY3QoY3ggKyAxMCwgY3kgKyAxMCwgMzQsIDIyLCA1KTtcbiAgICAgIGcuZmlsbCgpO1xuICAgICAgZy5maWxsU3R5bGUgPSAnI2ZmZjNkMSc7XG4gICAgICBnLmZvbnQgPSAnNzAwIDEycHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgICAgZy50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGcuZmlsbFRleHQobWV0YS5yb21hbiwgY3ggKyAyNywgY3kgKyAyNSk7XG5cbiAgICAgIC8vIEZvcm11bGEgY2hhbGstaW5rIGJhZGdlIHRvcC1yaWdodFxuICAgICAgZy5maWxsU3R5bGUgPSAnIzVjNDMyMic7XG4gICAgICBnLmZvbnQgPSAnNzAwIDEycHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgICAgZy50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgICAgZy5maWxsVGV4dChtZXRhLmZvcm11bGEsIGN4ICsgY2FyZFcgLSAxMCwgY3kgKyAyNSk7XG5cbiAgICAgIC8vIFBhcGVyIFRpdGxlXG4gICAgICBnLmZpbGxTdHlsZSA9ICcjMjQxYTEyJztcbiAgICAgIGNvbnN0IGZUaXRsZSA9IE1hdGgubWF4KDEzLCBNYXRoLm1pbigxOCwgY2FyZFcgKiAwLjEpKTtcbiAgICAgIGcuZm9udCA9IGA3MDAgJHtmVGl0bGV9cHggU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmYDtcbiAgICAgIGcudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgICAgZy5maWxsVGV4dChtZXRhLnNob3J0VGl0bGUsIGN4ICsgMTIsIGN5ICsgTWF0aC5tYXgoNTQsIGNhcmRIICogMC40MikpO1xuXG4gICAgICAvLyBTdWJ0aXRsZSB3cmFwcGVkIHNpbXBseSBpbnRvIDIgbGluZXNcbiAgICAgIGcuZmlsbFN0eWxlID0gJyM0ZTNkMmMnO1xuICAgICAgZy5mb250ID0gYDQwMCAke01hdGgubWF4KDExLjUsIE1hdGgubWluKDEzLjUsIGNhcmRXICogMC4wNzUpKX1weCBTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWZgO1xuICAgICAgdGhpcy5kcmF3V3JhcHBlZFRleHQoZywgbWV0YS5zdWJ0aXRsZSwgY3ggKyAxMiwgY3kgKyBNYXRoLm1heCg3MiwgY2FyZEggKiAwLjU2KSwgY2FyZFcgLSAyNCwgMTYpO1xuXG4gICAgICAvLyBCb3R0b20gc3RhdHVzIG9yIGNyaW1zb24gd2F4IHNlYWxcbiAgICAgIGlmIChpc0RvbmUpIHtcbiAgICAgICAgY29uc3Qgc3ggPSBjeCArIGNhcmRXIC0gMjg7XG4gICAgICAgIGNvbnN0IHN5ID0gY3kgKyBjYXJkSCAtIDI2O1xuICAgICAgICBnLmZpbGxTdHlsZSA9ICcjYjUyYzI4JztcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5hcmMoc3gsIHN5LCAxNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBnLmZpbGwoKTtcbiAgICAgICAgZy5zdHJva2VTdHlsZSA9ICcjZjRjOTZiJztcbiAgICAgICAgZy5saW5lV2lkdGggPSAyO1xuICAgICAgICBnLnN0cm9rZSgpO1xuICAgICAgICBnLmZpbGxTdHlsZSA9ICcjZmZmNWQ2JztcbiAgICAgICAgZy5mb250ID0gJzcwMCAxM3B4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICAgICAgZy50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgICAgZy5maWxsVGV4dCgnXHUyNjA1Jywgc3gsIHN5ICsgNSk7XG5cbiAgICAgICAgZy5maWxsU3R5bGUgPSAnIzdiMWExNyc7XG4gICAgICAgIGcuZm9udCA9ICc3MDAgMTEuNXB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICAgICAgZy50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgICAgIGcuZmlsbFRleHQoJ1NUQU1QRUQgXHUyNzEzJywgY3ggKyAxMiwgY3kgKyBjYXJkSCAtIDE0KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGcuZmlsbFN0eWxlID0gJyMxZDRhM2EnO1xuICAgICAgICBnLmZvbnQgPSAnNzAwIDExLjVweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgICAgIGcudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgICAgICBnLmZpbGxUZXh0KCdUQVAgVE8gVEVTVCBcdTIxOTInLCBjeCArIDEyLCBjeSArIGNhcmRIIC0gMTQpO1xuICAgICAgfVxuXG4gICAgICBnLnJlc3RvcmUoKTtcbiAgICB9KTtcblxuICAgIC8vIFN1YnRsZSBkZXNrIHRvb2xzIHByZXZpZXcgYmFkZ2VzIG9uIHRoZSBjaGFsa2JvYXJkIGNvcm5lcnMgaWYgdG9nZ2xlZCBvblxuICAgIHRoaXMucmVuZGVyQWN0aXZlVG9vbHNPdmVybGF5KGcsIGJvYXJkLCBhc3NldHMsIHRvb2xzKTtcblxuICAgIGcucmVzdG9yZSgpO1xuICB9XG5cbiAgcmVuZGVyQWN0aXZlVG9vbHNPdmVybGF5KFxuICAgIGc6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBib2FyZDogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgdzogbnVtYmVyOyBoOiBudW1iZXIgfSxcbiAgICBhc3NldHM6IExvYWRlZEFzc2V0cyxcbiAgICB0b29sczogRGVza1Rvb2xzU3RhdGVcbiAgKTogdm9pZCB7XG4gICAgLy8gUG9ja2V0IFdhdGNoIGxpdmUgbWluaWF0dXJlIG9uIGJvdHRvbS1sZWZ0IG9mIGNoYWxrYm9hcmQgd2hlbiBhY3RpdmVcbiAgICBpZiAodG9vbHMud2F0Y2hBY3RpdmUpIHtcbiAgICAgIGNvbnN0IHNpemUgPSBNYXRoLm1heCg1NCwgTWF0aC5taW4oNzIsIGJvYXJkLncgKiAwLjA4KSk7XG4gICAgICBjb25zdCB3eCA9IGJvYXJkLnggKyAxMjtcbiAgICAgIGNvbnN0IHd5ID0gYm9hcmQueSArIGJvYXJkLmggLSBzaXplIC0gMTA7XG4gICAgICBnLnNhdmUoKTtcbiAgICAgIGlmIChhc3NldHMucG9ja2V0V2F0Y2ggJiYgYXNzZXRzLnBvY2tldFdhdGNoLmNvbXBsZXRlKSB7XG4gICAgICAgIGcuZHJhd0ltYWdlKGFzc2V0cy5wb2NrZXRXYXRjaCwgd3gsIHd5LCBzaXplLCBzaXplKTtcbiAgICAgIH1cbiAgICAgIC8vIExpdmUgdGlja2luZyBzZWNvbmQgaGFuZCBvdmVybGF5XG4gICAgICBjb25zdCBjeCA9IHd4ICsgc2l6ZSAqIDAuNTtcbiAgICAgIGNvbnN0IGN5ID0gd3kgKyBzaXplICogMC41MjtcbiAgICAgIGNvbnN0IHNlY0FuZ2xlID0gKCh0b29scy53YXRjaFRpbWVTZWMgJSA2MCkgLyA2MCkgKiBNYXRoLlBJICogMiAtIE1hdGguUEkgLyAyO1xuICAgICAgZy5zdHJva2VTdHlsZSA9ICcjYjUyYzI4JztcbiAgICAgIGcubGluZVdpZHRoID0gMjtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhjeCwgY3kpO1xuICAgICAgZy5saW5lVG8oY3ggKyBNYXRoLmNvcyhzZWNBbmdsZSkgKiAoc2l6ZSAqIDAuMjQpLCBjeSArIE1hdGguc2luKHNlY0FuZ2xlKSAqIChzaXplICogMC4yNCkpO1xuICAgICAgZy5zdHJva2UoKTtcblxuICAgICAgLy8gRGlnaXRhbCBzZWNvbmRzIHBpbGwgbmV4dCB0byB3YXRjaFxuICAgICAgZy5maWxsU3R5bGUgPSAncmdiYSgyMCwgMzIsIDI4LCAwLjg4KSc7XG4gICAgICBnLnN0cm9rZVN0eWxlID0gJyNlOGJhNTgnO1xuICAgICAgZy5saW5lV2lkdGggPSAxLjI7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5yb3VuZFJlY3Qod3ggKyBzaXplICsgNCwgd3kgKyBzaXplICogMC4zNCwgNjIsIDIyLCA1KTtcbiAgICAgIGcuZmlsbCgpO1xuICAgICAgZy5zdHJva2UoKTtcbiAgICAgIGcuZmlsbFN0eWxlID0gJyNmZmYyY2MnO1xuICAgICAgZy5mb250ID0gJzcwMCAxMS41cHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgICAgZy50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGcuZmlsbFRleHQoYCR7dG9vbHMud2F0Y2hUaW1lU2VjLnRvRml4ZWQoMSl9c2AsIHd4ICsgc2l6ZSArIDM1LCB3eSArIHNpemUgKiAwLjM0ICsgMTUpO1xuICAgICAgZy5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gQnJhc3MgQ29tcGFzcyBpY29uIG9uIGJvdHRvbS1yaWdodCBvZiBjaGFsa2JvYXJkIHdoZW4gYWN0aXZlXG4gICAgaWYgKHRvb2xzLmNvbXBhc3NBY3RpdmUgJiYgYXNzZXRzLmJyYXNzQ29tcGFzcyAmJiBhc3NldHMuYnJhc3NDb21wYXNzLmNvbXBsZXRlKSB7XG4gICAgICBjb25zdCBjaCA9IE1hdGgubWF4KDU4LCBNYXRoLm1pbig3NiwgYm9hcmQuaCAqIDAuMikpO1xuICAgICAgY29uc3QgY3cgPSBjaCAqIDAuNTI7XG4gICAgICBjb25zdCBjeCA9IGJvYXJkLnggKyBib2FyZC53IC0gY3cgLSAxMjtcbiAgICAgIGNvbnN0IGN5ID0gYm9hcmQueSArIGJvYXJkLmggLSBjaCAtIDEwO1xuICAgICAgZy5zYXZlKCk7XG4gICAgICBnLmdsb2JhbEFscGhhID0gMC45MjtcbiAgICAgIGcuZHJhd0ltYWdlKGFzc2V0cy5icmFzc0NvbXBhc3MsIGN4LCBjeSwgY3csIGNoKTtcbiAgICAgIGcucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1dyYXBwZWRUZXh0KFxuICAgIGc6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB0ZXh0OiBzdHJpbmcsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICBtYXhXOiBudW1iZXIsXG4gICAgbGluZUg6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCB3b3JkcyA9IHRleHQuc3BsaXQoJyAnKTtcbiAgICBsZXQgbGluZSA9ICcnO1xuICAgIGxldCBjdXJZID0geTtcbiAgICBsZXQgbGluZXMgPSAwO1xuICAgIGZvciAoY29uc3QgdyBvZiB3b3Jkcykge1xuICAgICAgY29uc3QgdGVzdCA9IGxpbmUgPyBgJHtsaW5lfSAke3d9YCA6IHc7XG4gICAgICBpZiAoZy5tZWFzdXJlVGV4dCh0ZXN0KS53aWR0aCA+IG1heFcgJiYgbGluZSkge1xuICAgICAgICBnLmZpbGxUZXh0KGxpbmUsIHgsIGN1clkpO1xuICAgICAgICBsaW5lID0gdztcbiAgICAgICAgY3VyWSArPSBsaW5lSDtcbiAgICAgICAgbGluZXMrKztcbiAgICAgICAgaWYgKGxpbmVzID49IDIpIGJyZWFrO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgbGluZSA9IHRlc3Q7XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChsaW5lICYmIGxpbmVzIDwgMykge1xuICAgICAgZy5maWxsVGV4dChsaW5lLCB4LCBjdXJZKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgQXVkaW9Db250cm9sbGVyIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBQQVBFUl9PUkRFUiwgUEFQRVJTLCBUVVRPUklBTF9DQVJEUywgVklDVE9SWV9DQVJEIH0gZnJvbSAnLi9jb250ZW50JztcbmltcG9ydCB7IEJyb3duaWFuRXhwZXJpbWVudCB9IGZyb20gJy4vZXhwZXJpbWVudHMvYnJvd25pYW4nO1xuaW1wb3J0IHsgTWFzc0VuZXJneUV4cGVyaW1lbnQgfSBmcm9tICcuL2V4cGVyaW1lbnRzL21hc3NFbmVyZ3knO1xuaW1wb3J0IHsgUGhvdG9lbGVjdHJpY0V4cGVyaW1lbnQgfSBmcm9tICcuL2V4cGVyaW1lbnRzL3Bob3RvZWxlY3RyaWMnO1xuaW1wb3J0IHsgUmVsYXRpdml0eUV4cGVyaW1lbnQgfSBmcm9tICcuL2V4cGVyaW1lbnRzL3JlbGF0aXZpdHknO1xuaW1wb3J0IHtcbiAgRGVza1Rvb2xzU3RhdGUsXG4gIERpYWxvZ3VlQ2FyZCxcbiAgRXhwZXJpbWVudENvbnRleHQsXG4gIEV4cGVyaW1lbnRJZCxcbiAgRXhwZXJpbWVudE1vZHVsZSxcbiAgTG9hZGVkQXNzZXRzLFxuICBTYXZlRGF0YSxcbiAgU3ViU2NyZWVuLFxufSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IFdvcmtiZW5jaFJlbmRlcmVyIH0gZnJvbSAnLi93b3JrYmVuY2gnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBjb21wbGV0ZWQ6IHtcbiAgICBwaG90b2VsZWN0cmljOiBmYWxzZSxcbiAgICBicm93bmlhbjogZmFsc2UsXG4gICAgcmVsYXRpdml0eTogZmFsc2UsXG4gICAgbWFzc19lbmVyZ3k6IGZhbHNlLFxuICB9LFxuICB0dXRvcmlhbERvbmU6IGZhbHNlLFxuICBzY29yZTogMCxcbn07XG5cbmZ1bmN0aW9uIGxvYWRJbWFnZShzcmM6IHN0cmluZyk6IFByb21pc2U8SFRNTEltYWdlRWxlbWVudCB8IG51bGw+IHtcbiAgcmV0dXJuIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiB7XG4gICAgY29uc3QgaW1nID0gbmV3IEltYWdlKCk7XG4gICAgaW1nLm9ubG9hZCA9ICgpID0+IHJlc29sdmUoaW1nKTtcbiAgICBpbWcub25lcnJvciA9ICgpID0+IHJlc29sdmUobnVsbCk7XG4gICAgaW1nLnNyYyA9IHNyYztcbiAgfSk7XG59XG5cbmNsYXNzIE1pcmFjbGVZZWFyR2FtZSB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBnOiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgYXVkaW8gPSBuZXcgQXVkaW9Db250cm9sbGVyKCk7XG4gIHByaXZhdGUgd29ya2JlbmNoID0gbmV3IFdvcmtiZW5jaFJlbmRlcmVyKCk7XG5cbiAgcHJpdmF0ZSBhc3NldHM6IExvYWRlZEFzc2V0cyA9IHtcbiAgICBiZ09mZmljZTogbnVsbCxcbiAgICBjbGVya1BvcnRyYWl0OiBudWxsLFxuICAgIHBvY2tldFdhdGNoOiBudWxsLFxuICAgIGJyYXNzQ29tcGFzczogbnVsbCxcbiAgICB3YXhTdGFtcDogbnVsbCxcbiAgfTtcblxuICBwcml2YXRlIGV4cGVyaW1lbnRzOiBSZWNvcmQ8RXhwZXJpbWVudElkLCBFeHBlcmltZW50TW9kdWxlPiA9IHtcbiAgICBwaG90b2VsZWN0cmljOiBuZXcgUGhvdG9lbGVjdHJpY0V4cGVyaW1lbnQoKSxcbiAgICBicm93bmlhbjogbmV3IEJyb3duaWFuRXhwZXJpbWVudCgpLFxuICAgIHJlbGF0aXZpdHk6IG5ldyBSZWxhdGl2aXR5RXhwZXJpbWVudCgpLFxuICAgIG1hc3NfZW5lcmd5OiBuZXcgTWFzc0VuZXJneUV4cGVyaW1lbnQoKSxcbiAgfTtcblxuICBwcml2YXRlIHNhdmU6IFNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIHByaXZhdGUgc3ViU2NyZWVuOiBTdWJTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIGFjdGl2ZUV4cGVyaW1lbnQ6IEV4cGVyaW1lbnRJZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHR1dG9yaWFsU3RlcCA9IDA7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSB0b29sczogRGVza1Rvb2xzU3RhdGUgPSB7XG4gICAgd2F0Y2hBY3RpdmU6IHRydWUsXG4gICAgY29tcGFzc0FjdGl2ZTogZmFsc2UsXG4gICAgd2F0Y2hUaW1lU2VjOiAwLFxuICAgIGxhc3RUaWNrU2Vjb25kOiAwLFxuICB9O1xuXG4gIHByaXZhdGUgd2lkdGggPSB3aW5kb3cuaW5uZXJXaWR0aDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSB3aW5kb3cuaW5uZXJIZWlnaHQ7XG4gIHByaXZhdGUgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG5cbiAgLy8gRE9NIGVsZW1lbnRzXG4gIHByaXZhdGUgdWlMYXllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1sYXllcicpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LWdhbWUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5CYWNrRGVzayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYmFjay1kZXNrJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkTW9kZVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1tb2RlLXRpdGxlJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIGh1ZFByb2dyZXNzVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcHJvZ3Jlc3MtdGV4dCcpIGFzIEhUTUxTcGFuRWxlbWVudDtcbiAgcHJpdmF0ZSBzZWFsRG90c0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NlYWwtZG90cycpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGJ0blRvb2xXYXRjaCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdG9vbC13YXRjaCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blRvb2xDb21wYXNzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10b29sLWNvbXBhc3MnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5HdWlkZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ3VpZGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgb2JqZWN0aXZlQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29iamVjdGl2ZS1iYXInKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBkb2NrUGFuZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZG9jay1wYW5lbCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuXG4gIHByaXZhdGUgZGlhbG9ndWVNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaWFsb2d1ZS1tb2RhbCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGRpYWxvZ3VlU3BlYWtlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaWFsb2d1ZS1zcGVha2VyJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgZGlhbG9ndWVUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaWFsb2d1ZS10aXRsZScpIGFzIEhUTUxIZWFkaW5nRWxlbWVudDtcbiAgcHJpdmF0ZSBkaWFsb2d1ZUJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGlhbG9ndWUtYm9keScpIGFzIEhUTUxQYXJhZ3JhcGhFbGVtZW50O1xuICBwcml2YXRlIGRpYWxvZ3VlVm9jYWIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGlhbG9ndWUtdm9jYWInKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBkaWFsb2d1ZVN0ZXBIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RpYWxvZ3VlLXN0ZXAtaGludCcpIGFzIEhUTUxTcGFuRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5EaWFsb2d1ZU5leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWRpYWxvZ3VlLW5leHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHN0YW1wTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhbXAtbW9kYWwnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBzdGFtcFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YW1wLXRpdGxlJykgYXMgSFRNTEhlYWRpbmdFbGVtZW50O1xuICBwcml2YXRlIHN0YW1wU3VtbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFtcC1zdW1tYXJ5JykgYXMgSFRNTFBhcmFncmFwaEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3RhbXBXb3JrYmVuY2ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YW1wLXdvcmtiZW5jaCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blN0YW1wTmV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhbXAtbmV4dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgb25EaWFsb2d1ZURvbmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRpYWxvZ3VlT3BlbiA9IGZhbHNlO1xuICBwcml2YXRlIHN0YW1wT3BlbiA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RSYWZUaW1lID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGFjcXVpcmUgMkQgY2FudmFzIGNvbnRleHQnKTtcbiAgICB0aGlzLmcgPSBjdHg7XG5cbiAgICB0aGlzLnJlc2l6ZSgpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB0aGlzLnJlc2l6ZSgpKTtcbiAgICB0aGlzLmJpbmRVSSgpO1xuICAgIHRoaXMuYmluZENhbnZhc0V2ZW50cygpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIGFzeW5jIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgLy8gTG9hZCBmb250cywgYXNzZXRzLCBhdWRpbywgYW5kIHNhdmVkIHByb2dyZXNzIGluIHBhcmFsbGVsXG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoW1xuICAgICAgZG9jdW1lbnQuZm9udHM/LnJlYWR5Py5jYXRjaCgoKSA9PiB1bmRlZmluZWQpLFxuICAgICAgdGhpcy5sb2FkQXNzZXRzKCksXG4gICAgICB0aGlzLmF1ZGlvLmluaXRBbmRQcmVsb2FkKCksXG4gICAgICB0aGlzLmh5ZHJhdGVTYXZlKCksXG4gICAgXSk7XG5cbiAgICB0aGlzLnN5bmNQcm9ncmVzc0hVRCgpO1xuICAgIHRoaXMuc3luY1Rvb2xCdXR0b25zKCk7XG4gICAgdGhpcy5zeW5jTXV0ZUJ1dHRvbigpO1xuICAgIHRoaXMucmVuZGVyV29ya2JlbmNoRG9jaygpO1xuICAgIHRoaXMuc3luY1VpTGF5ZXJWaXNpYmlsaXR5KCk7XG5cbiAgICByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IG1pcmFjbGVfeWVhcl9zYXZlOiB0aGlzLnNhdmUgfSksIHsgaW50ZXJ2YWxNczogMTAwMDAgfSk7XG5cbiAgICB0aGlzLmxhc3RSYWZUaW1lID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCh0KSA9PiB0aGlzLmxvb3AodCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jVWlMYXllclZpc2liaWxpdHkoKTogdm9pZCB7XG4gICAgY29uc3QgYmxvY2tlZCA9IHRoaXMuc3ViU2NyZWVuID09PSAndGl0bGUnIHx8IHRoaXMuZGlhbG9ndWVPcGVuIHx8IHRoaXMuc3RhbXBPcGVuO1xuICAgIHRoaXMudWlMYXllci5zdHlsZS5kaXNwbGF5ID0gYmxvY2tlZCA/ICdub25lJyA6ICdmbGV4JztcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgbG9hZEFzc2V0cygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCBbYmcsIGNsZXJrLCB3YXRjaCwgY29tcGFzcywgc3RhbXBdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuICAgICAgbG9hZEltYWdlKCdhc3NldHMvYmFja2dyb3VuZHMvb2ZmaWNlX3dvcmtiZW5jaC5wbmcnKSxcbiAgICAgIGxvYWRJbWFnZSgnYXNzZXRzL3Nwcml0ZXMvY2xlcmtfcG9ydHJhaXQucG5nJyksXG4gICAgICBsb2FkSW1hZ2UoJ2Fzc2V0cy9zcHJpdGVzL3BvY2tldF93YXRjaC5wbmcnKSxcbiAgICAgIGxvYWRJbWFnZSgnYXNzZXRzL3Nwcml0ZXMvYnJhc3NfY29tcGFzcy5wbmcnKSxcbiAgICAgIGxvYWRJbWFnZSgnYXNzZXRzL3Nwcml0ZXMvd2F4X3N0YW1wLnBuZycpLFxuICAgIF0pO1xuICAgIHRoaXMuYXNzZXRzID0ge1xuICAgICAgYmdPZmZpY2U6IGJnLFxuICAgICAgY2xlcmtQb3J0cmFpdDogY2xlcmssXG4gICAgICBwb2NrZXRXYXRjaDogd2F0Y2gsXG4gICAgICBicmFzc0NvbXBhc3M6IGNvbXBhc3MsXG4gICAgICB3YXhTdGFtcDogc3RhbXAsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVNhdmUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3QgbG9hZGVkID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZURhdGE+PignbWlyYWNsZV95ZWFyX3NhdmUnLCBERUZBVUxUX1NBVkUpO1xuICAgIGNvbnN0IGNvbXAgPSBsb2FkZWQ/LmNvbXBsZXRlZCA/PyBERUZBVUxUX1NBVkUuY29tcGxldGVkO1xuICAgIHRoaXMuc2F2ZSA9IHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICBjb21wbGV0ZWQ6IHtcbiAgICAgICAgcGhvdG9lbGVjdHJpYzogQm9vbGVhbihjb21wLnBob3RvZWxlY3RyaWMpLFxuICAgICAgICBicm93bmlhbjogQm9vbGVhbihjb21wLmJyb3duaWFuKSxcbiAgICAgICAgcmVsYXRpdml0eTogQm9vbGVhbihjb21wLnJlbGF0aXZpdHkpLFxuICAgICAgICBtYXNzX2VuZXJneTogQm9vbGVhbihjb21wLm1hc3NfZW5lcmd5KSxcbiAgICAgIH0sXG4gICAgICB0dXRvcmlhbERvbmU6IEJvb2xlYW4obG9hZGVkPy50dXRvcmlhbERvbmUpLFxuICAgICAgc2NvcmU6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQ/LnNjb3JlKSA/IE51bWJlcihsb2FkZWQ/LnNjb3JlKSA6IDAsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcGVyc2lzdFNhdmUoKTogdm9pZCB7XG4gICAgdm9pZCBzYXZlU3RhdGUoJ21pcmFjbGVfeWVhcl9zYXZlJywgdGhpcy5zYXZlKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzaXplKCk6IHZvaWQge1xuICAgIHRoaXMud2lkdGggPSB3aW5kb3cuaW5uZXJXaWR0aDtcbiAgICB0aGlzLmhlaWdodCA9IHdpbmRvdy5pbm5lckhlaWdodDtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcih0aGlzLndpZHRoICogdGhpcy5kcHIpKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKHRoaXMuaGVpZ2h0ICogdGhpcy5kcHIpKTtcbiAgICB0aGlzLmcuc2V0VHJhbnNmb3JtKHRoaXMuZHByLCAwLCAwLCB0aGlzLmRwciwgMCwgMCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRVSSgpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFydEZyb21UaXRsZSA9ICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnN1YlNjcmVlbiAhPT0gJ3RpdGxlJykgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy50aXRsZU92ZXJsYXkuc3R5bGUuZGlzcGxheSA9ICdub25lJztcbiAgICAgIHRoaXMuc3ViU2NyZWVuID0gJ3dvcmtiZW5jaCc7XG4gICAgICB0aGlzLnJlbmRlcldvcmtiZW5jaERvY2soKTtcbiAgICAgIHRoaXMuc3luY1Byb2dyZXNzSFVEKCk7XG5cbiAgICAgIGlmICghdGhpcy5zYXZlLnR1dG9yaWFsRG9uZSkge1xuICAgICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgICAgIHRoaXMuc2hvd1R1dG9yaWFsU3RlcCgwKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3luY1VpTGF5ZXJWaXNpYmlsaXR5KCk7XG4gICAgfTtcblxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBzdGFydEZyb21UaXRsZSk7XG5cbiAgICB0aGlzLmJ0bkJhY2tEZXNrLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5yZXR1cm5Ub1dvcmtiZW5jaCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Ub29sV2F0Y2guYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3RpY2snKTtcbiAgICAgIHRoaXMudG9vbHMud2F0Y2hBY3RpdmUgPSAhdGhpcy50b29scy53YXRjaEFjdGl2ZTtcbiAgICAgIHRoaXMuc3luY1Rvb2xCdXR0b25zKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blRvb2xDb21wYXNzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy50b29scy5jb21wYXNzQWN0aXZlID0gIXRoaXMudG9vbHMuY29tcGFzc0FjdGl2ZTtcbiAgICAgIHRoaXMuc3luY1Rvb2xCdXR0b25zKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkd1aWRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjaGFsaycpO1xuICAgICAgaWYgKHRoaXMuYWN0aXZlRXhwZXJpbWVudCkge1xuICAgICAgICB0aGlzLnNob3dEaWFsb2d1ZShQQVBFUlNbdGhpcy5hY3RpdmVFeHBlcmltZW50XS5pbnRyb0NhcmQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zaG93VHV0b3JpYWxTdGVwKDApO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnN5bmNNdXRlQnV0dG9uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkRpYWxvZ3VlTmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuY2xvc2VEaWFsb2d1ZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TdGFtcFdvcmtiZW5jaC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc3RhbXBNb2RhbC5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICAgICAgdGhpcy5zdGFtcE9wZW4gPSBmYWxzZTtcbiAgICAgIHRoaXMucmV0dXJuVG9Xb3JrYmVuY2goKTtcbiAgICAgIHRoaXMuc3luY1VpTGF5ZXJWaXNpYmlsaXR5KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blN0YW1wTmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc3RhbXBNb2RhbC5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICAgICAgdGhpcy5zdGFtcE9wZW4gPSBmYWxzZTtcbiAgICAgIGNvbnN0IG5leHRVbmZpbmlzaGVkID0gUEFQRVJfT1JERVIuZmluZCgoaWQpID0+ICF0aGlzLnNhdmUuY29tcGxldGVkW2lkXSk7XG4gICAgICBpZiAobmV4dFVuZmluaXNoZWQpIHtcbiAgICAgICAgdGhpcy5zdGFydEV4cGVyaW1lbnQobmV4dFVuZmluaXNoZWQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5yZXR1cm5Ub1dvcmtiZW5jaCgpO1xuICAgICAgICB0aGlzLnNob3dEaWFsb2d1ZShWSUNUT1JZX0NBUkQpO1xuICAgICAgfVxuICAgICAgdGhpcy5zeW5jVWlMYXllclZpc2liaWxpdHkoKTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0cyAoRXNjYXBlIHJldHVybnMgdG8gd29ya2JlbmNoIG9yIGNsb3NlcyBtb2RhbCwgRW50ZXIgYWR2YW5jZXMgZGlhbG9ndWUpXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpIHtcbiAgICAgICAgaWYgKHRoaXMuc3ViU2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHN0YXJ0RnJvbVRpdGxlKCk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5kaWFsb2d1ZU9wZW4pIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5jbG9zZURpYWxvZ3VlKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICAgIGlmICh0aGlzLmRpYWxvZ3VlT3Blbikge1xuICAgICAgICAgIHRoaXMuY2xvc2VEaWFsb2d1ZSgpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuYWN0aXZlRXhwZXJpbWVudCkge1xuICAgICAgICAgIHRoaXMucmV0dXJuVG9Xb3JrYmVuY2goKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kQ2FudmFzRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IGdldFBvcyA9IChldjogUG9pbnRlckV2ZW50KSA9PiB7XG4gICAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICByZXR1cm4geyB4OiBldi5jbGllbnRYIC0gcmVjdC5sZWZ0LCB5OiBldi5jbGllbnRZIC0gcmVjdC50b3AgfTtcbiAgICB9O1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZXYpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmICh0aGlzLmRpYWxvZ3VlT3BlbiB8fCB0aGlzLnN0YW1wT3BlbiB8fCB0aGlzLnN1YlNjcmVlbiA9PT0gJ3RpdGxlJykgcmV0dXJuO1xuICAgICAgY29uc3QgcG9zID0gZ2V0UG9zKGV2KTtcblxuICAgICAgaWYgKHRoaXMuc3ViU2NyZWVuID09PSAnd29ya2JlbmNoJykge1xuICAgICAgICBjb25zdCBoaXQgPSB0aGlzLndvcmtiZW5jaC5zZXRIb3Zlcihwb3MueCwgcG9zLnkpO1xuICAgICAgICBpZiAoaGl0KSB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjaGFsaycpO1xuICAgICAgICAgIHRoaXMuc3RhcnRFeHBlcmltZW50KGhpdCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zdWJTY3JlZW4gPT09ICdleHBlcmltZW50JyAmJiB0aGlzLmFjdGl2ZUV4cGVyaW1lbnQpIHtcbiAgICAgICAgdGhpcy5leHBlcmltZW50c1t0aGlzLmFjdGl2ZUV4cGVyaW1lbnRdLm9uUG9pbnRlckRvd24ocG9zLngsIHBvcy55LCB0aGlzLm1ha2VFeHBDb250ZXh0KCkpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZXYpID0+IHtcbiAgICAgIGNvbnN0IHBvcyA9IGdldFBvcyhldik7XG4gICAgICBpZiAodGhpcy5zdWJTY3JlZW4gPT09ICd3b3JrYmVuY2gnKSB7XG4gICAgICAgIGNvbnN0IGhpdCA9IHRoaXMud29ya2JlbmNoLnNldEhvdmVyKHBvcy54LCBwb3MueSk7XG4gICAgICAgIHRoaXMuY2FudmFzLnN0eWxlLmN1cnNvciA9IGhpdCA/ICdwb2ludGVyJyA6ICdkZWZhdWx0JztcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zdWJTY3JlZW4gPT09ICdleHBlcmltZW50JyAmJiB0aGlzLmFjdGl2ZUV4cGVyaW1lbnQpIHtcbiAgICAgICAgdGhpcy5jYW52YXMuc3R5bGUuY3Vyc29yID0gJ2Nyb3NzaGFpcic7XG4gICAgICAgIHRoaXMuZXhwZXJpbWVudHNbdGhpcy5hY3RpdmVFeHBlcmltZW50XS5vblBvaW50ZXJNb3ZlKHBvcy54LCBwb3MueSwgdGhpcy5tYWtlRXhwQ29udGV4dCgpKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnN1YlNjcmVlbiA9PT0gJ2V4cGVyaW1lbnQnICYmIHRoaXMuYWN0aXZlRXhwZXJpbWVudCkge1xuICAgICAgICB0aGlzLmV4cGVyaW1lbnRzW3RoaXMuYWN0aXZlRXhwZXJpbWVudF0ub25Qb2ludGVyVXAoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1R1dG9yaWFsU3RlcChpZHg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNhcmQgPSBUVVRPUklBTF9DQVJEU1tpZHhdO1xuICAgIGlmICghY2FyZCkge1xuICAgICAgdGhpcy5zYXZlLnR1dG9yaWFsRG9uZSA9IHRydWU7XG4gICAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gaWR4ICsgMTtcbiAgICB0aGlzLnNob3dEaWFsb2d1ZShjYXJkLCAoKSA9PiB7XG4gICAgICBpZiAoaWR4ICsgMSA8IFRVVE9SSUFMX0NBUkRTLmxlbmd0aCkge1xuICAgICAgICB0aGlzLnNob3dUdXRvcmlhbFN0ZXAoaWR4ICsgMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNhdmUudHV0b3JpYWxEb25lID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93RGlhbG9ndWUoY2FyZDogRGlhbG9ndWVDYXJkLCBvbkRvbmU/OiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgdGhpcy5kaWFsb2d1ZVNwZWFrZXIudGV4dENvbnRlbnQgPSBjYXJkLnNwZWFrZXI7XG4gICAgdGhpcy5kaWFsb2d1ZVRpdGxlLnRleHRDb250ZW50ID0gY2FyZC50aXRsZTtcbiAgICB0aGlzLmRpYWxvZ3VlQm9keS50ZXh0Q29udGVudCA9IGNhcmQuYm9keTtcbiAgICB0aGlzLmRpYWxvZ3VlU3RlcEhpbnQudGV4dENvbnRlbnQgPSBjYXJkLnN0ZXBIaW50ID8/ICcnO1xuICAgIHRoaXMuYnRuRGlhbG9ndWVOZXh0LnRleHRDb250ZW50ID0gY2FyZC5hY3Rpb25MYWJlbCB8fCAnR290IEl0JztcblxuICAgIHRoaXMuZGlhbG9ndWVWb2NhYi5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHYgb2YgY2FyZC52b2NhYikge1xuICAgICAgY29uc3QgaXRlbSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgaXRlbS5jbGFzc05hbWUgPSAndm9jYWItaXRlbSc7XG4gICAgICBpdGVtLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cInZvY2FiLXRlcm1cIj4ke3YudGVybX06PC9zcGFuPiAke3YuZGVmaW5pdGlvbn1gO1xuICAgICAgdGhpcy5kaWFsb2d1ZVZvY2FiLmFwcGVuZENoaWxkKGl0ZW0pO1xuICAgIH1cblxuICAgIHRoaXMub25EaWFsb2d1ZURvbmUgPSBvbkRvbmUgPz8gbnVsbDtcbiAgICB0aGlzLmRpYWxvZ3VlT3BlbiA9IHRydWU7XG4gICAgdGhpcy5kaWFsb2d1ZU1vZGFsLnN0eWxlLmRpc3BsYXkgPSAnZmxleCc7XG4gICAgdGhpcy5zeW5jVWlMYXllclZpc2liaWxpdHkoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xvc2VEaWFsb2d1ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmRpYWxvZ3VlTW9kYWwuc3R5bGUuZGlzcGxheSA9ICdub25lJztcbiAgICB0aGlzLmRpYWxvZ3VlT3BlbiA9IGZhbHNlO1xuICAgIHRoaXMuc3luY1VpTGF5ZXJWaXNpYmlsaXR5KCk7XG4gICAgY29uc3QgY2IgPSB0aGlzLm9uRGlhbG9ndWVEb25lO1xuICAgIHRoaXMub25EaWFsb2d1ZURvbmUgPSBudWxsO1xuICAgIGlmIChjYikgY2IoKTtcbiAgfVxuXG4gIHByaXZhdGUgbWFrZUV4cENvbnRleHQoKTogRXhwZXJpbWVudENvbnRleHQge1xuICAgIHJldHVybiB7XG4gICAgICB3aWR0aDogdGhpcy53aWR0aCxcbiAgICAgIGhlaWdodDogdGhpcy5oZWlnaHQsXG4gICAgICBib2FyZFJlY3Q6IHRoaXMud29ya2JlbmNoLmNvbXB1dGVCb2FyZFJlY3QodGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpLFxuICAgICAgdG9vbHM6IHRoaXMudG9vbHMsXG4gICAgICBwbGF5U2Z4OiAobmFtZSwgb3B0cykgPT4gdGhpcy5hdWRpby5wbGF5U2Z4KG5hbWUsIG9wdHMpLFxuICAgICAgc2hvd0RpYWxvZ3VlOiAoY2FyZCwgb25Eb25lKSA9PiB0aGlzLnNob3dEaWFsb2d1ZShjYXJkLCBvbkRvbmUpLFxuICAgICAgb25PYmplY3RpdmVDaGFuZ2U6ICgpID0+IHRoaXMucmVuZGVyT2JqZWN0aXZlQmFyKCksXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0aGlzLmhhbmRsZUV4cGVyaW1lbnRDb21wbGV0ZSgpLFxuICAgICAgYXNzZXRzOiB0aGlzLmFzc2V0cyxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHN0YXJ0RXhwZXJpbWVudChpZDogRXhwZXJpbWVudElkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYWN0aXZlRXhwZXJpbWVudCkge1xuICAgICAgdGhpcy5leHBlcmltZW50c1t0aGlzLmFjdGl2ZUV4cGVyaW1lbnRdLmxlYXZlKCk7XG4gICAgfVxuICAgIHRoaXMuYWN0aXZlRXhwZXJpbWVudCA9IGlkO1xuICAgIHRoaXMuc3ViU2NyZWVuID0gJ2V4cGVyaW1lbnQnO1xuICAgIHRoaXMuYnRuQmFja0Rlc2suc3R5bGUuZGlzcGxheSA9ICdpbmxpbmUtZmxleCc7XG4gICAgdGhpcy5odWRNb2RlVGl0bGUudGV4dENvbnRlbnQgPSBQQVBFUlNbaWRdLmZ1bGxUaXRsZTtcblxuICAgIGNvbnN0IGV4cCA9IHRoaXMuZXhwZXJpbWVudHNbaWRdO1xuICAgIGV4cC5lbnRlcih0aGlzLm1ha2VFeHBDb250ZXh0KCksIHRoaXMuZG9ja1BhbmVsKTtcbiAgICB0aGlzLnJlbmRlck9iamVjdGl2ZUJhcigpO1xuICAgIHRoaXMuc3luY1Rvb2xCdXR0b25zKCk7XG5cbiAgICAvLyBBdXRvbWF0aWNhbGx5IHRyaWdnZXIgZnJpZW5kbHkgSy0xMiBleHBsYW5hdGlvbiBkaWFsb2d1ZSBpbnRyb2R1Y2luZyB0aGlzIHBhcGVyJ3MgY29uY2VwdFxuICAgIHRoaXMuc2hvd0RpYWxvZ3VlKFBBUEVSU1tpZF0uaW50cm9DYXJkKTtcbiAgfVxuXG4gIHB1YmxpYyByZXR1cm5Ub1dvcmtiZW5jaCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hY3RpdmVFeHBlcmltZW50KSB7XG4gICAgICB0aGlzLmV4cGVyaW1lbnRzW3RoaXMuYWN0aXZlRXhwZXJpbWVudF0ubGVhdmUoKTtcbiAgICAgIHRoaXMuYWN0aXZlRXhwZXJpbWVudCA9IG51bGw7XG4gICAgfVxuICAgIHRoaXMuc3ViU2NyZWVuID0gJ3dvcmtiZW5jaCc7XG4gICAgdGhpcy5idG5CYWNrRGVzay5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICAgIHRoaXMuaHVkTW9kZVRpdGxlLnRleHRDb250ZW50ID0gJzE5MDUgQmVybiBXb3JrYmVuY2gnO1xuICAgIHRoaXMub2JqZWN0aXZlQmFyLnN0eWxlLmRpc3BsYXkgPSAnbm9uZSc7XG4gICAgdGhpcy5yZW5kZXJXb3JrYmVuY2hEb2NrKCk7XG4gICAgdGhpcy5zeW5jUHJvZ3Jlc3NIVUQoKTtcbiAgICB0aGlzLnN5bmNVaUxheWVyVmlzaWJpbGl0eSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVFeHBlcmltZW50Q29tcGxldGUoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmFjdGl2ZUV4cGVyaW1lbnQpIHJldHVybjtcbiAgICBjb25zdCBpZCA9IHRoaXMuYWN0aXZlRXhwZXJpbWVudDtcbiAgICBjb25zdCB3YXNBbHJlYWR5RG9uZSA9IHRoaXMuc2F2ZS5jb21wbGV0ZWRbaWRdO1xuICAgIHRoaXMuc2F2ZS5jb21wbGV0ZWRbaWRdID0gdHJ1ZTtcbiAgICBjb25zdCBkb25lQ291bnQgPSB0aGlzLmdldENvbXBsZXRlZENvdW50KCk7XG4gICAgdGhpcy5zYXZlLnNjb3JlID0gTWF0aC5tYXgodGhpcy5zYXZlLnNjb3JlLCBkb25lQ291bnQgKiAyNTApO1xuICAgIGlmICghd2FzQWxyZWFkeURvbmUpIHtcbiAgICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcbiAgICB9XG4gICAgdGhpcy5zeW5jUHJvZ3Jlc3NIVUQoKTtcblxuICAgIC8vIFNhdGlzZnlpbmcgd2F4IHN0YW1wIHRodWQgKyBnb2xkZW4gY29tcGxldGlvbiBjaGltZSFcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3N0YW1wJywgeyB2b2x1bWU6IDAuOSB9KTtcbiAgICBzZXRUaW1lb3V0KCgpID0+IHRoaXMuYXVkaW8ucGxheVNmeCgnY29tcGxldGUnLCB7IHZvbHVtZTogMC44IH0pLCAyMjApO1xuXG4gICAgY29uc3QgbWV0YSA9IFBBUEVSU1tpZF07XG4gICAgdGhpcy5zdGFtcFRpdGxlLnRleHRDb250ZW50ID0gYCR7bWV0YS5mdWxsVGl0bGV9IFx1MjAxNCBTdGFtcGVkIWA7XG4gICAgdGhpcy5zdGFtcFN1bW1hcnkudGV4dENvbnRlbnQgPSBtZXRhLmNvbXBsZXRpb25TdW1tYXJ5O1xuXG4gICAgY29uc3QgcmVtYWluaW5nID0gUEFQRVJfT1JERVIuZmluZCgocCkgPT4gIXRoaXMuc2F2ZS5jb21wbGV0ZWRbcF0pO1xuICAgIHRoaXMuYnRuU3RhbXBOZXh0LnRleHRDb250ZW50ID0gcmVtYWluaW5nID8gYE5leHQ6ICR7UEFQRVJTW3JlbWFpbmluZ10uc2hvcnRUaXRsZX0gXHUyMTkyYCA6ICdWaWV3IE1pcmFjbGUgWWVhciBBd2FyZCBcdTI2MDUnO1xuXG4gICAgdGhpcy5zdGFtcE9wZW4gPSB0cnVlO1xuICAgIHRoaXMuc3RhbXBNb2RhbC5zdHlsZS5kaXNwbGF5ID0gJ2ZsZXgnO1xuICAgIHRoaXMuc3luY1VpTGF5ZXJWaXNpYmlsaXR5KCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlcldvcmtiZW5jaERvY2soKTogdm9pZCB7XG4gICAgdGhpcy5kb2NrUGFuZWwuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBpZCBvZiBQQVBFUl9PUkRFUikge1xuICAgICAgY29uc3QgbWV0YSA9IFBBUEVSU1tpZF07XG4gICAgICBjb25zdCBkb25lID0gdGhpcy5zYXZlLmNvbXBsZXRlZFtpZF07XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAncGFwZXItZG9jay1idG4nICsgKGRvbmUgPyAnIGNvbXBsZXRlZCcgOiAnJyk7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8c3BhbiBjbGFzcz1cInBhcGVyLW51bVwiPiR7ZG9uZSA/ICdcdTI2MDUnIDogbWV0YS5yb21hbn08L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwicGFwZXItYnRuLXRleHRcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInBhcGVyLWJ0bi10aXRsZVwiPiR7bWV0YS5zaG9ydFRpdGxlfTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInBhcGVyLWJ0bi1zdWJcIj4ke21ldGEuZm9ybXVsYX0ke2RvbmUgPyAnIFx1MjAyMiBTdGFtcGVkJyA6ICcnfTwvc3Bhbj5cbiAgICAgICAgPC9zcGFuPlxuICAgICAgYDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NoYWxrJyk7XG4gICAgICAgIHRoaXMuc3RhcnRFeHBlcmltZW50KGlkKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5kb2NrUGFuZWwuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlck9iamVjdGl2ZUJhcigpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYWN0aXZlRXhwZXJpbWVudCkge1xuICAgICAgdGhpcy5vYmplY3RpdmVCYXIuc3R5bGUuZGlzcGxheSA9ICdub25lJztcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc3RlcHMgPSB0aGlzLmV4cGVyaW1lbnRzW3RoaXMuYWN0aXZlRXhwZXJpbWVudF0uZ2V0T2JqZWN0aXZlcygpO1xuICAgIHRoaXMub2JqZWN0aXZlQmFyLmlubmVySFRNTCA9ICcnO1xuICAgIHN0ZXBzLmZvckVhY2goKHMpID0+IHtcbiAgICAgIGNvbnN0IHNwYW4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBzcGFuLmNsYXNzTmFtZSA9ICdvYmotc3RlcCcgKyAocy5kb25lID8gJyBkb25lJyA6ICcnKTtcbiAgICAgIHNwYW4udGV4dENvbnRlbnQgPSBzLmxhYmVsO1xuICAgICAgdGhpcy5vYmplY3RpdmVCYXIuYXBwZW5kQ2hpbGQoc3Bhbik7XG4gICAgfSk7XG4gICAgdGhpcy5vYmplY3RpdmVCYXIuc3R5bGUuZGlzcGxheSA9ICdmbGV4JztcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q29tcGxldGVkQ291bnQoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gUEFQRVJfT1JERVIuZmlsdGVyKChpZCkgPT4gdGhpcy5zYXZlLmNvbXBsZXRlZFtpZF0pLmxlbmd0aDtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1Byb2dyZXNzSFVEKCk6IHZvaWQge1xuICAgIGNvbnN0IGNvdW50ID0gdGhpcy5nZXRDb21wbGV0ZWRDb3VudCgpO1xuICAgIHRoaXMuaHVkUHJvZ3Jlc3NUZXh0LnRleHRDb250ZW50ID0gYCR7Y291bnR9LzRgO1xuICAgIGNvbnN0IGRvdHMgPSB0aGlzLnNlYWxEb3RzRWwucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJy5zZWFsLWRvdCcpO1xuICAgIGRvdHMuZm9yRWFjaCgoZG90KSA9PiB7XG4gICAgICBjb25zdCBwYXBlciA9IGRvdC5kYXRhc2V0LnBhcGVyIGFzIEV4cGVyaW1lbnRJZCB8IHVuZGVmaW5lZDtcbiAgICAgIGlmIChwYXBlcikge1xuICAgICAgICBkb3QuY2xhc3NMaXN0LnRvZ2dsZSgnc3RhbXBlZCcsIEJvb2xlYW4odGhpcy5zYXZlLmNvbXBsZXRlZFtwYXBlcl0pKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1Rvb2xCdXR0b25zKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuVG9vbFdhdGNoLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRoaXMudG9vbHMud2F0Y2hBY3RpdmUpO1xuICAgIHRoaXMuYnRuVG9vbENvbXBhc3MuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy50b29scy5jb21wYXNzQWN0aXZlKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY011dGVCdXR0b24oKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gdGhpcy5hdWRpby5pc011dGVkKCkgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnO1xuICB9XG5cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMud29ya2JlbmNoLnVwZGF0ZShkdCk7XG5cbiAgICBpZiAodGhpcy50b29scy53YXRjaEFjdGl2ZSAmJiB0aGlzLnN1YlNjcmVlbiAhPT0gJ3RpdGxlJyAmJiAhdGhpcy5kaWFsb2d1ZU9wZW4gJiYgIXRoaXMuc3RhbXBPcGVuKSB7XG4gICAgICB0aGlzLnRvb2xzLndhdGNoVGltZVNlYyArPSBkdDtcbiAgICAgIGNvbnN0IHdob2xlU2VjID0gTWF0aC5mbG9vcih0aGlzLnRvb2xzLndhdGNoVGltZVNlYyk7XG4gICAgICBpZiAod2hvbGVTZWMgPiB0aGlzLnRvb2xzLmxhc3RUaWNrU2Vjb25kKSB7XG4gICAgICAgIHRoaXMudG9vbHMubGFzdFRpY2tTZWNvbmQgPSB3aG9sZVNlYztcbiAgICAgICAgLy8gU29mdCBhbWJpZW50IHBvY2tldCB3YXRjaCB0aWNrIG9ubHkgd2hlbiBub3QgaW4gcmVsYXRpdml0eSAocmVsYXRpdml0eSBoYXMgaXRzIG93biBkdWFsIGxpZ2h0LWNsb2NrIHRpY2tzKVxuICAgICAgICBpZiAodGhpcy5hY3RpdmVFeHBlcmltZW50ICE9PSAncmVsYXRpdml0eScpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3RpY2snLCB7IHZvbHVtZTogMC4xNiB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLnN1YlNjcmVlbiA9PT0gJ2V4cGVyaW1lbnQnICYmIHRoaXMuYWN0aXZlRXhwZXJpbWVudCAmJiAhdGhpcy5kaWFsb2d1ZU9wZW4gJiYgIXRoaXMuc3RhbXBPcGVuKSB7XG4gICAgICB0aGlzLmV4cGVyaW1lbnRzW3RoaXMuYWN0aXZlRXhwZXJpbWVudF0udXBkYXRlKGR0LCB0aGlzLm1ha2VFeHBDb250ZXh0KCkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyKCk6IHZvaWQge1xuICAgIHRoaXMuZy5jbGVhclJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuICAgIGNvbnN0IGluRXhwID0gdGhpcy5zdWJTY3JlZW4gPT09ICdleHBlcmltZW50JyAmJiBCb29sZWFuKHRoaXMuYWN0aXZlRXhwZXJpbWVudCk7XG4gICAgY29uc3QgYm9hcmQgPSB0aGlzLndvcmtiZW5jaC5yZW5kZXJCYWNrZHJvcCh0aGlzLmcsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0LCB0aGlzLmFzc2V0cywgaW5FeHApO1xuXG4gICAgaWYgKGluRXhwICYmIHRoaXMuYWN0aXZlRXhwZXJpbWVudCkge1xuICAgICAgY29uc3QgY3R4ID0gdGhpcy5tYWtlRXhwQ29udGV4dCgpO1xuICAgICAgdGhpcy5leHBlcmltZW50c1t0aGlzLmFjdGl2ZUV4cGVyaW1lbnRdLnJlbmRlcih0aGlzLmcsIGN0eCk7XG4gICAgICB0aGlzLndvcmtiZW5jaC5yZW5kZXJBY3RpdmVUb29sc092ZXJsYXkodGhpcy5nLCBib2FyZCwgdGhpcy5hc3NldHMsIHRoaXMudG9vbHMpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLndvcmtiZW5jaC5yZW5kZXJXb3JrYmVuY2hIdWIodGhpcy5nLCBib2FyZCwgdGhpcy5zYXZlLmNvbXBsZXRlZCwgdGhpcy5hc3NldHMsIHRoaXMudG9vbHMpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbG9vcChub3c6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMC4wMDEsIChub3cgLSB0aGlzLmxhc3RSYWZUaW1lKSAvIDEwMDApKTtcbiAgICB0aGlzLmxhc3RSYWZUaW1lID0gbm93O1xuXG4gICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgdGhpcy5zdGVwKGR0KTtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXIoKTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKHQpID0+IHRoaXMubG9vcCh0KSk7XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCkge1xuICAgICAgICBjb25zdCBleHBEZWJ1ZyA9IHNlbGYuYWN0aXZlRXhwZXJpbWVudFxuICAgICAgICAgID8gc2VsZi5leHBlcmltZW50c1tzZWxmLmFjdGl2ZUV4cGVyaW1lbnRdLmdldERlYnVnU3RhdGUoKVxuICAgICAgICAgIDogdW5kZWZpbmVkO1xuICAgICAgICBjb25zdCBzY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInID1cbiAgICAgICAgICBzZWxmLnN1YlNjcmVlbiA9PT0gJ3RpdGxlJyA/ICd0aXRsZScgOiAncGxheWluZyc7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgc2NyZWVuLFxuICAgICAgICAgIHN1YlNjcmVlbjogc2VsZi5zdWJTY3JlZW4sXG4gICAgICAgICAgc2NvcmU6IHNlbGYuc2F2ZS5zY29yZSxcbiAgICAgICAgICBsaXZlczogNCxcbiAgICAgICAgICBjb21wbGV0ZWRDb3VudDogc2VsZi5nZXRDb21wbGV0ZWRDb3VudCgpLFxuICAgICAgICAgIGNvbXBsZXRlZDogeyAuLi5zZWxmLnNhdmUuY29tcGxldGVkIH0sXG4gICAgICAgICAgYWN0aXZlRXhwZXJpbWVudDogc2VsZi5hY3RpdmVFeHBlcmltZW50LFxuICAgICAgICAgIHR1dG9yaWFsU3RlcDogc2VsZi50dXRvcmlhbFN0ZXAsXG4gICAgICAgICAgZGlhbG9ndWVPcGVuOiBzZWxmLmRpYWxvZ3VlT3BlbixcbiAgICAgICAgICBzdGFtcE9wZW46IHNlbGYuc3RhbXBPcGVuLFxuICAgICAgICAgIHdhdGNoQWN0aXZlOiBzZWxmLnRvb2xzLndhdGNoQWN0aXZlLFxuICAgICAgICAgIGNvbXBhc3NBY3RpdmU6IHNlbGYudG9vbHMuY29tcGFzc0FjdGl2ZSxcbiAgICAgICAgICBwbGF5ZXI6IHsgbmFtZTogJ0x1a2FzIEhhbGRlbicsIHg6IE1hdGgucm91bmQoc2VsZi53aWR0aCAqIDAuNSksIHk6IE1hdGgucm91bmQoc2VsZi5oZWlnaHQgKiAwLjUpIH0sXG4gICAgICAgICAgZXhwZXJpbWVudERlYnVnOiBleHBEZWJ1ZyxcbiAgICAgICAgfTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHN0ZXBTaXplID0gMSAvIDYwO1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAvIHN0ZXBTaXplKSk7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHNlbGYuc3RlcChzdGVwU2l6ZSk7XG4gICAgICAgIH1cbiAgICAgICAgc2VsZi5yZW5kZXIoKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydEV4cGVyaW1lbnQoaWQ6IEV4cGVyaW1lbnRJZCkge1xuICAgICAgICBpZiAoc2VsZi5zdWJTY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgICBzZWxmLnRpdGxlT3ZlcmxheS5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICAgICAgICAgIHNlbGYuc3ViU2NyZWVuID0gJ3dvcmtiZW5jaCc7XG4gICAgICAgIH1cbiAgICAgICAgc2VsZi5jbG9zZURpYWxvZ3VlKCk7XG4gICAgICAgIHNlbGYuc3RhcnRFeHBlcmltZW50KGlkKTtcbiAgICAgIH0sXG4gICAgICByZXR1cm5Ub1dvcmtiZW5jaCgpIHtcbiAgICAgICAgc2VsZi5jbG9zZURpYWxvZ3VlKCk7XG4gICAgICAgIHNlbGYuc3RhbXBNb2RhbC5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICAgICAgICBzZWxmLnN0YW1wT3BlbiA9IGZhbHNlO1xuICAgICAgICBzZWxmLnJldHVyblRvV29ya2JlbmNoKCk7XG4gICAgICB9LFxuICAgICAgZGlzbWlzc01vZGFsKCkge1xuICAgICAgICBpZiAoc2VsZi5kaWFsb2d1ZU9wZW4pIHNlbGYuY2xvc2VEaWFsb2d1ZSgpO1xuICAgICAgICBpZiAoc2VsZi5zdGFtcE9wZW4pIHtcbiAgICAgICAgICBzZWxmLnN0YW1wTW9kYWwuc3R5bGUuZGlzcGxheSA9ICdub25lJztcbiAgICAgICAgICBzZWxmLnN0YW1wT3BlbiA9IGZhbHNlO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cblxuY29uc3QgZ2FtZSA9IG5ldyBNaXJhY2xlWWVhckdhbWUoKTtcbnZvaWQgZ2FtZS5ib290KCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztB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
