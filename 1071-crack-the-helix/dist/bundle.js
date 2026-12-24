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
  var LabAudio = class {
    audio;
    bgmLoaded = false;
    bgmStarted = false;
    lastTickTime = 0;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.72,
        muteStorageKey: "crack_the_helix_muted",
        defaultSfxMinGapMs: 30
      });
    }
    async preload() {
      try {
        const res = await this.audio.load({
          bgm: "assets/audio/bgm_darkroom.mp3"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted && this.bgmLoaded) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.32, fadeMs: 600 });
      }
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      const next = this.audio.toggleMute();
      if (!next && !this.bgmStarted && this.bgmLoaded) {
        this.unlockAndStartBgm();
      }
      return next;
    }
    getCtx() {
      if (this.audio.isMuted()) return null;
      const ctx = this.audio.context;
      const dest = this.audio.sfxGain;
      if (!ctx || !dest) return null;
      if (ctx.state === "suspended") {
        void ctx.resume();
      }
      return { ctx, dest };
    }
    playUiClick() {
      const out = this.getCtx();
      if (!out) return;
      const { ctx, dest } = out;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.045);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.055);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.06);
    }
    playDialTick(alignmentRatio) {
      const out = this.getCtx();
      if (!out) return;
      const nowMs = performance.now();
      if (nowMs - this.lastTickTime < 45) return;
      this.lastTickTime = nowMs;
      const { ctx, dest } = out;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const baseFreq = 260 + alignmentRatio * 420;
      osc.type = "sine";
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.18, now + 0.03);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.038);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.042);
    }
    playShutterSnap() {
      const out = this.getCtx();
      if (!out) return;
      const { ctx, dest } = out;
      const now = ctx.currentTime;
      const bufferSize = Math.floor(ctx.sampleRate * 0.08);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.18));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1800, now);
      filter.Q.setValueAtTime(1.4, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.45, now);
      nGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.08);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(dest);
      noise.start(now);
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + 0.04 + idx * 0.055;
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.14, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.45);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(t);
        osc.stop(t + 0.48);
      });
    }
    playBaseSnap(rungIndex, bonds) {
      const out = this.getCtx();
      if (!out) return;
      const { ctx, dest } = out;
      const now = ctx.currentTime;
      const scale = [329.63, 369.99, 440, 493.88, 554.37, 659.25, 739.99, 880, 987.77, 1108.73];
      const root = scale[rungIndex % scale.length];
      const harmonics = bonds === 3 ? [1, 1.25, 1.5] : [1, 1.5];
      harmonics.forEach((mult, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + idx * 0.032;
        osc.type = idx === 0 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(root * mult, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.15 / (idx * 0.35 + 1), t + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.34);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(t);
        osc.stop(t + 0.36);
      });
    }
    playMismatchZap() {
      const out = this.getCtx();
      if (!out) return;
      const { ctx, dest } = out;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(125, now + 0.14);
      osc.frequency.exponentialRampToValueAtTime(165, now + 0.22);
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(900, now);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.24);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.25);
    }
    playUnlockChime() {
      const out = this.getCtx();
      if (!out) return;
      const { ctx, dest } = out;
      const now = ctx.currentTime;
      const freqs = [587.33, 880, 1174.66];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + idx * 0.07;
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.13, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.42);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(t);
        osc.stop(t + 0.45);
      });
    }
  };

  // src/data.ts
  var BASES = {
    A: {
      code: "A",
      name: "Adenine",
      family: "Purine",
      sizeHint: "2-ring (wide)",
      bonds: 2,
      complement: "T",
      color: "#2ef2ff",
      glow: "rgba(46, 242, 255, 0.7)"
    },
    T: {
      code: "T",
      name: "Thymine",
      family: "Pyrimidine",
      sizeHint: "1-ring (compact)",
      bonds: 2,
      complement: "A",
      color: "#ffb84d",
      glow: "rgba(255, 184, 77, 0.7)"
    },
    C: {
      code: "C",
      name: "Cytosine",
      family: "Pyrimidine",
      sizeHint: "1-ring (compact)",
      bonds: 3,
      complement: "G",
      color: "#3dffb5",
      glow: "rgba(61, 255, 181, 0.7)"
    },
    G: {
      code: "G",
      name: "Guanine",
      family: "Purine",
      sizeHint: "2-ring (wide)",
      bonds: 3,
      complement: "C",
      color: "#b688ff",
      glow: "rgba(182, 136, 255, 0.7)"
    }
  };
  var TEMPLATE_SEQUENCE = [
    "A",
    "G",
    "C",
    "T",
    "A",
    "T",
    "C",
    "G",
    "A",
    "T"
  ];
  var TUTORIAL_STEPS = [
    {
      eyebrow: "STEP 1 OF 3 \xB7 MISSION BRIEFING",
      title: "Welcome, Molecular Detective!",
      body: "It is 1952. Scientists know DNA carries the instructions for life, but nobody knows its 3D shape. Your mission is to shine X-rays through crystallized DNA fibers, capture the famous Photo 51, and assemble the Double Helix.",
      glossary: [
        {
          term: "DNA (Deoxyribonucleic Acid)",
          definition: "The microscopic molecule inside cells that stores genetic instructions like a chemical recipe book."
        }
      ]
    },
    {
      eyebrow: "STEP 2 OF 3 \xB7 X-RAY DARKROOM",
      title: "Calibrate the X-Ray Beam",
      body: 'In Phase 1, adjust Beam Angle, Wave Frequency, and Fiber Hydration using the sliders or \u2212 / + buttons. Watch the oscilloscope wave lock into phase and the darkroom film plate sharpen into a crisp glowing "X".',
      glossary: [
        {
          term: "X-Ray Diffraction",
          definition: "Bouncing tiny X-ray waves off a crystal to create a shadow-and-band pattern that reveals hidden 3D geometry."
        }
      ]
    },
    {
      eyebrow: "STEP 3 OF 3 \xB7 HELIX & TIMELINE",
      title: "Snap Rungs & Credit the Team",
      body: "Once Photo 51 unlocks DNA's exact measurements, you will snap nucleotide bases (A, T, C, G) onto the glowing backbone using Chargaff's parity rules\u2014then explore the Discovery Timeline to credit every scientist fairly.",
      glossary: [
        {
          term: "Base Pair",
          definition: "Two chemical letters linked across the center of DNA like rungs on a twisted ladder: A pairs with T, and C pairs with G."
        }
      ]
    }
  ];
  var CONCEPTS = {
    xray_diffraction: {
      id: "xray_diffraction",
      eyebrow: "CONCEPT UNLOCKED \xB7 OPTICS & CRYSTALLOGRAPHY",
      title: "How X-Ray Diffraction Sees the Invisible",
      body: "DNA is far too small for an ordinary light microscope. By shining a narrow beam of X-rays through damp, hair-thin DNA fibers, the waves scatter off the molecule's atoms and paint a glowing pattern onto darkroom film.",
      glossary: [
        {
          term: "Fiber Hydration (B-Form DNA)",
          definition: 'Adding gentle humidity stretches DNA into its natural hydrated "B-form," producing the crystal-clear X-pattern Rosalind Franklin mastered.'
        },
        {
          term: "Wave Interference",
          definition: "When scattered X-ray peaks line up together, they glow brightly on the film plate."
        }
      ],
      ctaLabel: "Start Calibration"
    },
    photo_51_decoded: {
      id: "photo_51_decoded",
      eyebrow: "PHOTO 51 CAPTURED \xB7 HELICAL MEASUREMENTS",
      title: 'Why the "X" Proves DNA Is a Helix!',
      body: 'That crisp glowing "X" on the film is the unmistakable fingerprint of a spiral (helix)! Even better, the missing 4th horizontal band tells us there are TWO offset strands twisting around each other.',
      glossary: [
        {
          term: "Helical Pitch (3.4 nm)",
          definition: "The height of one complete 360\xB0 twist of the spiral\u2014about 3.4 billionths of a meter."
        },
        {
          term: "Helix Diameter (2.0 nm) & 10 Bases/Turn",
          definition: "Every full twist holds exactly 10 rungs (0.34 nm apart) and stays an even 2.0 nm wide from top to bottom."
        }
      ],
      ctaLabel: "Enter Helix Assembly"
    },
    chargaff_rules: {
      id: "chargaff_rules",
      eyebrow: "CONCEPT UNLOCKED \xB7 CHARGAFF'S PARITY",
      title: "Pairing Rungs: A=T and C=G",
      body: "Biochemist Erwin Chargaff discovered a startling pattern: in every living thing, the amount of Adenine (A) always equals Thymine (T), and Cytosine (C) always equals Guanine (G). Why? Each wide 2-ring Purine must pair with a compact 1-ring Pyrimidine to keep the helix an exact 2.0 nm wide!",
      glossary: [
        {
          term: "A \u2194 T (2 Hydrogen Bonds)",
          definition: "Adenine (Purine) snaps cleanly to Thymine (Pyrimidine) with 2 chemical bridges."
        },
        {
          term: "C \u2194 G (3 Hydrogen Bonds)",
          definition: "Cytosine (Pyrimidine) snaps cleanly to Guanine (Purine) with 3 stronger bridges."
        }
      ],
      ctaLabel: "Build the Helix"
    },
    discovery_team: {
      id: "discovery_team",
      eyebrow: "DISCOVERY COMPLETE \xB7 HISTORY OF SCIENCE",
      title: "How the Pieces Came Together",
      body: "Cracking the Double Helix was not a solo flash of luck\u2014it took precise X-ray photography, chemical ratio math, fiber preparation, and 3D model building working together. Explore the Discovery Timeline to credit every contributor.",
      glossary: [
        {
          term: "Scientific Collaboration",
          definition: "Breakthroughs rely on combining experimental measurements (like Photo 51) with chemical data (Chargaff's ratios) and physical models."
        }
      ],
      ctaLabel: "View Discovery Timeline"
    }
  };
  var CONTRIBUTORS = [
    {
      id: "chargaff",
      year: "1950",
      name: "Erwin Chargaff",
      role: "Biochemist \xB7 Columbia University",
      summary: "Measured the chemical makeup of DNA across many species and proved that Adenine always matches Thymine (A=T) and Cytosine always matches Guanine (C=G).",
      clue: "KEY EVIDENCE: A=T & C=G chemical parity rules.",
      unlockPhase: 2
    },
    {
      id: "franklin",
      year: "1952",
      name: "Rosalind Franklin",
      role: "X-Ray Crystallographer \xB7 King's College London",
      summary: "Mastered DNA fiber humidity control and, with PhD student Raymond Gosling, captured Photo 51\u2014proving DNA's hydrated B-form helix, external sugar-phosphate backbone, and exact 3.4 nm pitch & 2.0 nm width.",
      clue: "KEY EVIDENCE: Photo 51 X-pattern, 3.4 nm pitch, 2.0 nm width.",
      unlockPhase: 1
    },
    {
      id: "wilkins",
      year: "1951\u20131953",
      name: "Maurice Wilkins",
      role: "Biophysicist \xB7 King's College London",
      summary: "Produced early uniform crystalline DNA fibers, captured initial X-ray diffraction images, and spent years verifying the Double Helix model with further X-ray experiments.",
      clue: "KEY EVIDENCE: Early crystalline DNA fibers & helical verification.",
      unlockPhase: 2
    },
    {
      id: "watson_crick",
      year: "1953",
      name: "James Watson & Francis Crick",
      role: "Molecular Modelers \xB7 Cavendish Lab, Cambridge",
      summary: "Combined Franklin's Photo 51 helical dimensions with Chargaff's base-pairing ratios to construct the accurate 3D antiparallel Double Helix model showing how DNA copies itself.",
      clue: "KEY EVIDENCE: 3D complementary Double Helix synthesis.",
      unlockPhase: 3
    }
  ];

  // src/renderer.ts
  var LabRenderer = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    dust = [];
    sparks = [];
    helixSpin = 0;
    manualSpinOffset = 0;
    shakeTimer = 0;
    rebound = null;
    lastRungScreenPos = { x: 640, y: 320 };
    constructor(canvas) {
      this.canvas = canvas;
      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = context;
      this.initDust();
      this.resize();
    }
    initDust() {
      this.dust = [];
      for (let i = 0; i < 42; i++) {
        this.dust.push({
          x: Math.random(),
          y: Math.random(),
          vx: (Math.random() - 0.5) * 0.012,
          vy: -4e-3 - Math.random() * 0.01,
          r: 0.9 + Math.random() * 1.8,
          alpha: 0.12 + Math.random() * 0.25
        });
      }
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(320, window.innerWidth);
      this.height = Math.max(320, window.innerHeight);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
    }
    addManualSpin(deltaRad) {
      this.manualSpinOffset += deltaRad;
    }
    triggerSnapSparks(color) {
      const { x, y } = this.lastRungScreenPos;
      for (let i = 0; i < 18; i++) {
        const ang = Math.PI * 2 * i / 18 + Math.random() * 0.25;
        const spd = 70 + Math.random() * 140;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.25,
          color,
          size: 2 + Math.random() * 2.5
        });
      }
    }
    triggerRebound(rungIndex, attemptedBase) {
      this.rebound = {
        rungIndex,
        attemptedBase,
        timer: 0,
        duration: 0.52
      };
      this.shakeTimer = 0.26;
      const { x, y } = this.lastRungScreenPos;
      for (let i = 0; i < 16; i++) {
        const ang = (Math.random() - 0.5) * Math.PI * 1.3;
        const spd = 85 + Math.random() * 140;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0,
          maxLife: 0.38 + Math.random() * 0.2,
          color: "#ff5a78",
          size: 2.2 + Math.random() * 2.4
        });
      }
    }
    update(dt, state) {
      this.helixSpin += dt * (state.screen === "title" ? 0.52 : 0.45);
      if (this.shakeTimer > 0) {
        this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      }
      if (this.rebound) {
        this.rebound.timer += dt;
        if (this.rebound.timer >= this.rebound.duration) {
          this.rebound = null;
        }
      }
      for (const m of this.dust) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.y < -0.02) {
          m.y = 1.02;
          m.x = Math.random();
        }
        if (m.x < -0.02) m.x = 1.02;
        if (m.x > 1.02) m.x = -0.02;
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life += dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= 0.94;
        s.vy *= 0.94;
        if (s.life >= s.maxLife) {
          this.sparks.splice(i, 1);
        }
      }
    }
    render(state) {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      if (this.shakeTimer > 0) {
        const mag = this.shakeTimer / 0.26 * 5;
        ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
      }
      this.drawDarkroomBackdrop(ctx, state);
      if (state.screen === "title") {
        this.drawTitleHelixBackdrop(ctx, state.elapsed);
      } else if (state.phase === 1) {
        this.drawPhase1Bench(ctx, state);
      } else {
        this.drawHelixStage(ctx, state);
      }
      this.drawSparks(ctx);
      if (state.calibration.captureFlash > 0) {
        ctx.fillStyle = `rgba(215, 250, 255, ${state.calibration.captureFlash * 0.82})`;
        ctx.fillRect(0, 0, this.width, this.height);
      }
      ctx.restore();
    }
    drawDarkroomBackdrop(ctx, state) {
      const w = this.width;
      const h = this.height;
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.42, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
      grad.addColorStop(0, "#0c1c31");
      grad.addColorStop(0.55, "#071120");
      grad.addColorStop(1, "#03070e");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      const gridStep = w < 640 ? 32 : 44;
      ctx.strokeStyle = "rgba(46, 242, 255, 0.045)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = w % gridStep * 0.5; x < w; x += gridStep) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = h % gridStep * 0.5; y < h; y += gridStep) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();
      const safeGrad = ctx.createRadialGradient(w * 0.9, h * 0.08, 10, w * 0.9, h * 0.08, Math.min(w, h) * 0.4);
      safeGrad.addColorStop(0, "rgba(255, 168, 60, 0.08)");
      safeGrad.addColorStop(1, "rgba(255, 168, 60, 0)");
      ctx.fillStyle = safeGrad;
      ctx.fillRect(0, 0, w, h);
      for (const m of this.dust) {
        ctx.fillStyle = `rgba(141, 238, 255, ${m.alpha * (state.phase === 1 ? 0.9 : 0.7)})`;
        ctx.beginPath();
        ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawTitleHelixBackdrop(ctx, elapsed) {
      const cx = this.width * 0.5;
      const cy = this.height * 0.5;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = "rgba(46, 242, 255, 0.09)";
      ctx.lineWidth = 1.2;
      const maxR = Math.min(this.width, this.height) * 0.44;
      for (let r = maxR * 0.35; r <= maxR; r += maxR * 0.22) {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      const tilt = 0.58;
      for (const sign of [-1, 1]) {
        ctx.strokeStyle = "rgba(46, 242, 255, 0.14)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-Math.cos(tilt) * maxR, -Math.sin(tilt) * maxR * sign);
        ctx.lineTo(Math.cos(tilt) * maxR, Math.sin(tilt) * maxR * sign);
        ctx.stroke();
      }
      ctx.restore();
      const steps = 28;
      const span = Math.max(this.width, this.height) * 0.92;
      const amp = Math.min(this.width, this.height) * 0.11;
      const baseColors = ["#2ef2ff", "#ffb84d", "#3dffb5", "#b688ff"];
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.28);
      for (let i = 0; i < steps; i++) {
        const t = i / (steps - 1);
        const x = (t - 0.5) * span;
        const phase = t * Math.PI * 3.4 + elapsed * 1.1;
        const y1 = Math.sin(phase) * amp;
        const y2 = -y1;
        const depth = Math.cos(phase);
        ctx.strokeStyle = baseColors[i % 4];
        ctx.globalAlpha = 0.22 + (depth + 1) * 0.14;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, y1);
        ctx.lineTo(x, y2);
        ctx.stroke();
        ctx.globalAlpha = 0.35 + (depth + 1) * 0.25;
        ctx.fillStyle = "#2ef2ff";
        ctx.beginPath();
        ctx.arc(x, y1, 3.6 + depth * 1.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#3dffb5";
        ctx.beginPath();
        ctx.arc(x, y2, 3.6 - depth * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    }
    getSafeStageBounds(state) {
      const hud = document.getElementById("hud-bar");
      const dock = document.getElementById("bottom-dock");
      const hudRect = hud && !hud.classList.contains("hidden") ? hud.getBoundingClientRect() : null;
      const dockRect = dock ? dock.getBoundingClientRect() : null;
      const topY = hudRect ? Math.max(52, hudRect.bottom + 14) : 64;
      let bottomY = this.height - 20;
      if (state.phase === 3 && !state.inspectingHelix) {
        bottomY = this.height - 24;
      } else if (dockRect && dockRect.height > 10) {
        bottomY = Math.max(topY + 110, dockRect.top - 12);
      }
      return { topY, bottomY, height: Math.max(110, bottomY - topY) };
    }
    drawPhase1Bench(ctx, state) {
      const w = this.width;
      const cal = state.calibration;
      const bounds = this.getSafeStageBounds(state);
      const topMargin = bounds.topY;
      const stageH = bounds.height;
      const stageCy = topMargin + stageH * 0.5;
      const isPortrait = w < 680;
      if (isPortrait) {
        const showOsc = stageH >= 285;
        const oscH = showOsc ? Math.min(72, stageH * 0.24) : 0;
        const availForPlate = stageH - (showOsc ? oscH + 30 : 24);
        const plateR = Math.max(54, Math.min(w * 0.34, availForPlate * 0.45));
        const plateCy = topMargin + plateR + (showOsc ? 8 : (stageH - plateR * 2 - 18) * 0.5);
        this.drawPhoto51Plate(ctx, w * 0.5, plateCy, plateR, state);
        if (showOsc) {
          const oscW = Math.min(w - 32, 360);
          const oscY = plateCy + plateR + 24;
          this.drawOscilloscope(ctx, (w - oscW) * 0.5, oscY, oscW, oscH, state);
        }
      } else {
        const plateR = Math.max(62, Math.min(stageH * 0.42, w * 0.17, 168));
        const plateCx = w * 0.46;
        const plateCy = stageCy - 4;
        const emitterX = Math.max(36, plateCx - plateR - Math.min(230, w * 0.22));
        const fiberX = emitterX + (plateCx - plateR - emitterX) * 0.56;
        this.drawXrayApparatus(ctx, emitterX, fiberX, plateCx - plateR, plateCy, plateR, state);
        this.drawPhoto51Plate(ctx, plateCx, plateCy, plateR, state);
        const oscX = plateCx + plateR + Math.min(34, w * 0.03);
        const oscW = Math.max(150, Math.min(280, w - oscX - 24));
        const oscH = Math.min(plateR * 1.45, 200);
        if (oscW >= 145) {
          this.drawOscilloscope(ctx, oscX, plateCy - oscH * 0.5, oscW, oscH, state);
        }
      }
      if (cal.captured && !isPortrait) {
        ctx.save();
        ctx.font = '700 13px "Space Mono", monospace';
        ctx.fillStyle = "#3dffb5";
        ctx.textAlign = "center";
        ctx.fillText("PHOTO 51 LOCKED \xB7 HELIX PARAMETERS UNLOCKED", w * 0.5, topMargin + 8);
        ctx.restore();
      }
    }
    drawXrayApparatus(ctx, emitterX, fiberX, plateLeftX, cy, plateR, state) {
      const cal = state.calibration;
      const pulse = 0.65 + 0.35 * Math.sin(state.elapsed * (3 + cal.frequency * 0.8));
      ctx.save();
      const beamGrad = ctx.createLinearGradient(emitterX, cy, fiberX, cy);
      beamGrad.addColorStop(0, "rgba(46, 242, 255, 0.85)");
      beamGrad.addColorStop(1, "rgba(46, 242, 255, 0.35)");
      ctx.strokeStyle = beamGrad;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(emitterX + 22, cy);
      ctx.lineTo(fiberX, cy);
      ctx.stroke();
      const fanGrad = ctx.createLinearGradient(fiberX, cy, plateLeftX + 12, cy);
      fanGrad.addColorStop(0, `rgba(46, 242, 255, ${0.26 * pulse})`);
      fanGrad.addColorStop(1, `rgba(61, 255, 181, ${0.05 + cal.signalLock * 0.14})`);
      ctx.fillStyle = fanGrad;
      ctx.beginPath();
      ctx.moveTo(fiberX, cy);
      ctx.lineTo(plateLeftX + 10, cy - plateR * 0.78);
      ctx.lineTo(plateLeftX + 10, cy + plateR * 0.78);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#0e2038";
      ctx.strokeStyle = "rgba(46, 242, 255, 0.65)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(emitterX - 24, cy - 22, 48, 44, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#2ef2ff";
      ctx.beginPath();
      ctx.arc(emitterX + 14, cy, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 184, 77, 0.8)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(fiberX, cy - 36);
      ctx.lineTo(fiberX, cy - 16);
      ctx.moveTo(fiberX, cy + 16);
      ctx.lineTo(fiberX, cy + 36);
      ctx.stroke();
      const hydrRatio = (cal.hydration - 40) / 55;
      ctx.strokeStyle = `rgba(61, 255, 181, ${0.45 + hydrRatio * 0.55})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(fiberX, cy - 15);
      ctx.lineTo(fiberX, cy + 15);
      ctx.stroke();
      ctx.font = '700 11px "Space Mono", monospace';
      ctx.fillStyle = "#9eb6cc";
      ctx.textAlign = "center";
      ctx.fillText("X-RAY TUBE", emitterX, cy + 40);
      ctx.fillText("DNA FIBER", fiberX, cy + 52);
      ctx.restore();
    }
    drawPhoto51Plate(ctx, cx, cy, r, state) {
      const cal = state.calibration;
      const angleErr = (cal.angle - cal.targetAngle) / 30;
      const freqErr = (cal.frequency - cal.targetFrequency) / 3.5;
      const hydrErr = Math.abs(cal.hydration - cal.targetHydration) / 35;
      const lock = cal.signalLock;
      ctx.save();
      ctx.translate(cx, cy);
      const outerGrad = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r);
      outerGrad.addColorStop(0, "#071422");
      outerGrad.addColorStop(0.85, "#040b14");
      outerGrad.addColorStop(1, "#0b1c30");
      ctx.fillStyle = outerGrad;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = lock >= 0.92 ? "#3dffb5" : "rgba(46, 242, 255, 0.55)";
      ctx.lineWidth = lock >= 0.92 ? 2.8 : 1.8;
      ctx.stroke();
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, r - 3, 0, Math.PI * 2);
      ctx.clip();
      ctx.strokeStyle = "rgba(141, 238, 255, 0.14)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-r, 0);
      ctx.lineTo(r, 0);
      ctx.moveTo(0, -r);
      ctx.lineTo(0, r);
      ctx.stroke();
      for (const frac of [0.32, 0.62, 0.88]) {
        ctx.beginPath();
        ctx.arc(0, 0, r * frac, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.save();
      ctx.rotate(angleErr * 0.65);
      const xArmTilt = 0.6 + angleErr * 0.22;
      const layerSpacing = r * 0.082 * (1 + freqErr * 0.32);
      const smear = Math.min(1, hydrErr * 1.15 + Math.abs(freqErr) * 0.35);
      const layers = [1, 2, 3, 5, 6, 7, 8, 9];
      for (const layer of layers) {
        for (const vSign of [-1, 1]) {
          const y = vSign * layer * layerSpacing;
          const armX = Math.abs(y) * Math.tan(xArmTilt);
          for (const hSign of [-1, 1]) {
            const x = hSign * armX;
            const dist = Math.hypot(x, y);
            if (dist > r * 0.95) continue;
            const arcWidth = (r * 0.07 + smear * r * 0.14) * (layer <= 3 ? 1.15 : 0.85);
            const arcHeight = 2.6 + smear * 9.5;
            const intensity = Math.max(0.18, (1 - smear * 0.62) * (layer <= 5 ? 0.95 : 0.65));
            const glow = ctx.createRadialGradient(x, y, 1, x, y, Math.max(arcWidth, arcHeight) * 1.35);
            const coreColor = lock >= 0.92 ? `rgba(180, 255, 240, ${intensity})` : `rgba(105, 232, 255, ${intensity})`;
            glow.addColorStop(0, coreColor);
            glow.addColorStop(0.5, `rgba(46, 242, 255, ${intensity * 0.42})`);
            glow.addColorStop(1, "rgba(46, 242, 255, 0)");
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.ellipse(x, y, arcWidth, arcHeight, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      const capY = 9.4 * layerSpacing;
      if (capY < r * 0.96) {
        for (const vSign of [-1, 1]) {
          const y = vSign * capY;
          const capW = r * (0.24 + smear * 0.14);
          const capH = 4.5 + smear * 8;
          const capGrad = ctx.createRadialGradient(0, y, 1, 0, y, capW);
          capGrad.addColorStop(0, `rgba(220, 255, 250, ${0.95 - smear * 0.5})`);
          capGrad.addColorStop(0.55, `rgba(46, 242, 255, ${0.42 - smear * 0.2})`);
          capGrad.addColorStop(1, "rgba(46, 242, 255, 0)");
          ctx.fillStyle = capGrad;
          ctx.beginPath();
          ctx.ellipse(0, y, capW, capH, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      const centerGlow = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 0.24);
      centerGlow.addColorStop(0, "rgba(6, 14, 24, 0.95)");
      centerGlow.addColorStop(0.45, "rgba(46, 242, 255, 0.25)");
      centerGlow.addColorStop(1, "rgba(46, 242, 255, 0)");
      ctx.fillStyle = centerGlow;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (cal.captured || lock >= 0.92) {
        ctx.strokeStyle = "rgba(61, 255, 181, 0.78)";
        ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(r * 0.52, -r * 0.52);
        ctx.lineTo(r * 0.52, r * 0.52);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = '700 11px "Space Mono", monospace';
        ctx.fillStyle = "#3dffb5";
        ctx.textAlign = "left";
        ctx.fillText("3.4 nm", r * 0.56, -4);
        ctx.fillText("10 bp", r * 0.56, 12);
      }
      ctx.restore();
      ctx.font = '700 11px "Space Mono", monospace';
      ctx.fillStyle = lock >= 0.92 ? "#3dffb5" : "#8deeff";
      ctx.textAlign = "center";
      ctx.fillText(
        cal.captured ? "PHOTO 51 \xB7 B-FORM DNA LOCKED" : "DARKROOM FILM PLATE \xB7 PHOTO 51",
        0,
        r + 16
      );
      ctx.restore();
    }
    drawOscilloscope(ctx, x, y, w, h, state) {
      const cal = state.calibration;
      ctx.save();
      ctx.fillStyle = "rgba(7, 16, 28, 0.88)";
      ctx.strokeStyle = cal.signalLock >= 0.92 ? "rgba(61, 255, 181, 0.7)" : "rgba(46, 242, 255, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 12);
      ctx.fill();
      ctx.stroke();
      ctx.font = '700 11px "Space Mono", monospace';
      ctx.fillStyle = "#9eb6cc";
      ctx.textAlign = "left";
      ctx.fillText("WAVE OSCILLOSCOPE", x + 10, y + 16);
      const plotX = x + 10;
      const plotY = y + 24;
      const plotW = w - 20;
      const plotH = h - 34;
      const midY = plotY + plotH * 0.5;
      ctx.strokeStyle = "rgba(141, 238, 255, 0.16)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(plotX, midY);
      ctx.lineTo(plotX + plotW, midY);
      ctx.stroke();
      ctx.strokeStyle = "rgba(61, 255, 181, 0.45)";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      for (let i = 0; i <= 48; i++) {
        const t = i / 48;
        const px = plotX + t * plotW;
        const py = midY + Math.sin(t * Math.PI * 4 - state.elapsed * 3.2) * (plotH * 0.36);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      const freqRatio = cal.frequency / cal.targetFrequency;
      const phaseShift = (cal.angle - cal.targetAngle) / 30 * 1.9;
      const ampScale = Math.max(0.35, 1 - Math.abs(cal.hydration - cal.targetHydration) / 65);
      ctx.strokeStyle = cal.signalLock >= 0.92 ? "#3dffb5" : "#2ef2ff";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) {
        const t = i / 60;
        const px = plotX + t * plotW;
        const py = midY + Math.sin(t * Math.PI * 4 * freqRatio - state.elapsed * 3.2 + phaseShift) * (plotH * 0.36 * ampScale);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    }
    drawHelixStage(ctx, state) {
      const w = this.width;
      const bounds = this.getSafeStageBounds(state);
      const toastOffset = w < 680 ? 32 : 28;
      const topMargin = bounds.topY + toastOffset;
      const stageH = Math.max(130, bounds.bottomY - topMargin);
      const cx = w * 0.5;
      const topY = topMargin + stageH * 0.06;
      const botY = topMargin + stageH * 0.94;
      const helixH = botY - topY;
      const radiusX = Math.max(54, Math.min(w * 0.2, helixH * 0.29, 138));
      const spin = this.helixSpin + this.manualSpinOffset;
      ctx.save();
      if (w >= 540 && (state.phase === 2 || state.inspectingHelix)) {
        const calX = cx + radiusX + Math.min(64, w * 0.08);
        ctx.strokeStyle = "rgba(46, 242, 255, 0.35)";
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(calX, topY);
        ctx.lineTo(calX, botY);
        ctx.moveTo(calX - 8, topY);
        ctx.lineTo(calX + 8, topY);
        ctx.moveTo(calX - 8, botY);
        ctx.lineTo(calX + 8, botY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = '700 12px "Space Mono", monospace';
        ctx.fillStyle = "#8deeff";
        ctx.textAlign = "left";
        ctx.fillText("PITCH: 3.4 nm", calX + 12, (topY + botY) * 0.5 - 6);
        ctx.fillStyle = "#9eb6cc";
        ctx.fillText("(10 bp / turn)", calX + 12, (topY + botY) * 0.5 + 10);
        const diaY = topY - 14;
        ctx.strokeStyle = "rgba(61, 255, 181, 0.45)";
        ctx.beginPath();
        ctx.moveTo(cx - radiusX, diaY);
        ctx.lineTo(cx + radiusX, diaY);
        ctx.stroke();
        ctx.fillStyle = "#3dffb5";
        ctx.textAlign = "center";
        ctx.fillText("WIDTH: 2.0 nm", cx, diaY - 5);
      }
      const segs = 40;
      const strandA = [];
      const strandB = [];
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const y = botY - t * helixH;
        const theta = t * Math.PI * 2 + spin;
        strandA.push({ x: cx + Math.sin(theta) * radiusX, y, z: Math.cos(theta) });
        strandB.push({ x: cx + Math.sin(theta + Math.PI) * radiusX, y, z: Math.cos(theta + Math.PI) });
      }
      this.drawBackboneLayer(ctx, strandA, "#2ef2ff", false);
      this.drawBackboneLayer(ctx, strandB, "#3dffb5", false);
      const total = state.rungs.length;
      for (let i = 0; i < total; i++) {
        const rung = state.rungs[i];
        const t = (i + 0.5) / total;
        const y = botY - t * helixH;
        const theta = t * Math.PI * 2 + spin;
        const sinT = Math.sin(theta);
        const cosT = Math.cos(theta);
        const xLeft = cx + sinT * radiusX;
        const xRight = cx - sinT * radiusX;
        const isActive = state.phase === 2 && i === state.activeRungIndex;
        if (isActive) {
          this.lastRungScreenPos = { x: (xLeft + xRight) * 0.5, y };
        }
        const templateMeta = BASES[rung.templateBase];
        if (isActive) {
          const pulse = 0.55 + 0.45 * Math.sin(state.elapsed * 6);
          ctx.strokeStyle = `rgba(46, 242, 255, ${0.35 + pulse * 0.45})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(cx - radiusX - 24, y - 15, (radiusX + 24) * 2, 30, 14);
          ctx.stroke();
        }
        const midX = (xLeft + xRight) * 0.5;
        ctx.strokeStyle = templateMeta.color;
        ctx.lineWidth = isActive ? 5.5 : 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(xLeft, y);
        ctx.lineTo(midX + (xLeft < xRight ? -6 : 6), y);
        ctx.stroke();
        const badgeA_X = xLeft + (midX - xLeft) * 0.48;
        this.drawBaseNode(ctx, badgeA_X, y, rung.templateBase, templateMeta.color, isActive ? 13 : 11);
        if (rung.pairedBase) {
          const pairMeta = BASES[rung.pairedBase];
          const p = Math.min(1, rung.snapProgress);
          const startX = xRight + (xRight >= cx ? 40 : -40) * (1 - p);
          const endX = midX + (xRight > xLeft ? 6 : -6);
          ctx.strokeStyle = pairMeta.color;
          ctx.lineWidth = 4.2;
          ctx.beginPath();
          ctx.moveTo(startX, y);
          ctx.lineTo(endX + (startX - xRight) * 0.5, y);
          ctx.stroke();
          if (p > 0.75) {
            const bondCount = rung.bonds;
            ctx.fillStyle = "#ffffff";
            for (let b = 0; b < bondCount; b++) {
              const offset = (b - (bondCount - 1) * 0.5) * 6;
              ctx.beginPath();
              ctx.arc(midX, y + offset * 0.65, 2.2, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          const badgeB_X = xRight + (midX - xRight) * 0.48 + (startX - xRight) * 0.4;
          this.drawBaseNode(ctx, badgeB_X, y, rung.pairedBase, pairMeta.color, 11);
        } else if (isActive) {
          const socketX = xRight + (midX - xRight) * 0.48;
          ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
          ctx.lineWidth = 1.8;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.arc(socketX, y, 12, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.font = '700 12px "Space Mono", monospace';
          ctx.fillStyle = "#eef7ff";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("?", socketX, y + 0.5);
        }
        if (this.rebound && this.rebound.rungIndex === i) {
          const prog = this.rebound.timer / this.rebound.duration;
          const bounce = Math.sin(prog * Math.PI);
          const dir = xRight >= cx ? 1 : -1;
          const bx = midX + dir * (22 + bounce * 64);
          const by = y - bounce * 18;
          ctx.save();
          ctx.globalAlpha = 1 - prog;
          this.drawBaseNode(ctx, bx, by, this.rebound.attemptedBase, "#ff5a78", 13);
          ctx.restore();
        }
        ctx.fillStyle = cosT >= 0 ? "#aef7ff" : "rgba(46, 242, 255, 0.45)";
        ctx.beginPath();
        ctx.arc(xLeft, y, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = -cosT >= 0 ? "#a8ffdf" : "rgba(61, 255, 181, 0.45)";
        ctx.beginPath();
        ctx.arc(xRight, y, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
      this.drawBackboneLayer(ctx, strandA, "#2ef2ff", true);
      this.drawBackboneLayer(ctx, strandB, "#3dffb5", true);
      ctx.restore();
    }
    drawBackboneLayer(ctx, pts, color, front) {
      ctx.save();
      ctx.lineCap = "round";
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const zMid = (a.z + b.z) * 0.5;
        if (front ? zMid < 0 : zMid >= 0) continue;
        ctx.strokeStyle = color;
        ctx.globalAlpha = front ? 0.92 : 0.28;
        ctx.lineWidth = front ? 5.2 : 3.2;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawBaseNode(ctx, x, y, letter, color, radius) {
      ctx.save();
      ctx.fillStyle = "#061221";
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = `700 ${Math.round(radius * 1.05)}px "Space Mono", monospace`;
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(letter, x, y + 0.5);
      ctx.restore();
    }
    drawSparks(ctx) {
      for (const s of this.sparks) {
        const alpha = 1 - s.life / s.maxLife;
        ctx.fillStyle = s.color;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * alpha, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  };

  // src/ui.ts
  var LabUI = class {
    cb;
    toastTimeout = null;
    titleScreen = document.getElementById("title-screen");
    hudBar = document.getElementById("hud-bar");
    hudPhaseBadge = document.getElementById("hud-phase-badge");
    hudPhaseTitle = document.getElementById("hud-phase-title");
    hudScoreValue = document.getElementById("hud-score-value");
    archiveBadge = document.getElementById("archive-badge");
    muteLabel = document.getElementById("mute-label");
    toastBanner = document.getElementById("toast-banner");
    phase1Panel = document.getElementById("phase1-panel");
    phase2Panel = document.getElementById("phase2-panel");
    phase3Panel = document.getElementById("phase3-panel");
    inspectBar = document.getElementById("inspect-bar");
    // Phase 1 controls
    lockPct = document.getElementById("lock-pct");
    lockBarFill = document.getElementById("lock-bar-fill");
    calibrationHint = document.getElementById("calibration-hint");
    btnCapture = document.getElementById("btn-capture");
    sliderAngle = document.getElementById("slider-angle");
    sliderFreq = document.getElementById("slider-freq");
    sliderHydr = document.getElementById("slider-hydr");
    valAngle = document.getElementById("val-angle");
    valFreq = document.getElementById("val-freq");
    valHydr = document.getElementById("val-hydr");
    dialAngleCard = document.getElementById("dial-angle-card");
    dialFreqCard = document.getElementById("dial-freq-card");
    dialHydrCard = document.getElementById("dial-hydr-card");
    // Phase 2 controls
    rungCounter = document.getElementById("rung-counter");
    templateChip = document.getElementById("template-chip");
    pctA = document.getElementById("pct-a");
    pctT = document.getElementById("pct-t");
    pctC = document.getElementById("pct-c");
    pctG = document.getElementById("pct-g");
    // Phase 3 controls
    statScore = document.getElementById("stat-score");
    statLock = document.getElementById("stat-lock");
    statAccuracy = document.getElementById("stat-accuracy");
    contributorsGrid = document.getElementById("contributors-grid");
    // Modal controls
    modalBackdrop = document.getElementById("modal-backdrop");
    modalEyebrow = document.getElementById("modal-eyebrow");
    modalTitle = document.getElementById("modal-title");
    modalBody = document.getElementById("modal-body");
    modalGlossary = document.getElementById("modal-glossary");
    modalExtra = document.getElementById("modal-extra");
    modalSteps = document.getElementById("modal-steps");
    modalPrimaryBtn = document.getElementById("modal-primary-btn");
    modalSecondaryBtn = document.getElementById("modal-secondary-btn");
    constructor(callbacks) {
      this.cb = callbacks;
      this.bindEvents();
    }
    bindEvents() {
      document.getElementById("btn-start-lab")?.addEventListener("click", () => this.cb.onStartLab());
      document.getElementById("btn-mute")?.addEventListener("click", () => this.cb.onToggleMute());
      document.getElementById("btn-guide")?.addEventListener("click", () => this.cb.onOpenGuide());
      document.getElementById("btn-archive")?.addEventListener("click", () => this.cb.onOpenArchive());
      this.sliderAngle.addEventListener("input", () => {
        this.cb.onDialChange("angle", Number(this.sliderAngle.value));
      });
      this.sliderFreq.addEventListener("input", () => {
        this.cb.onDialChange("frequency", Number(this.sliderFreq.value));
      });
      this.sliderHydr.addEventListener("input", () => {
        this.cb.onDialChange("hydration", Number(this.sliderHydr.value));
      });
      document.querySelectorAll(".nudge-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const dial = btn.dataset.dial;
          const delta = Number(btn.dataset.delta);
          const input = dial === "angle" ? this.sliderAngle : dial === "frequency" ? this.sliderFreq : this.sliderHydr;
          const min = Number(input.min);
          const max = Number(input.max);
          const next = Math.min(max, Math.max(min, Number((Number(input.value) + delta).toFixed(1))));
          input.value = String(next);
          this.cb.onDialChange(dial, next);
        });
      });
      this.btnCapture.addEventListener("click", () => this.cb.onCapturePhoto51());
      document.querySelectorAll(".base-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const base = btn.dataset.base;
          this.cb.onSelectBase(base);
        });
      });
      this.modalPrimaryBtn.addEventListener("click", () => this.cb.onModalPrimary());
      this.modalSecondaryBtn.addEventListener("click", () => this.cb.onModalSecondary());
      document.getElementById("btn-inspect-helix")?.addEventListener("click", () => this.cb.onInspectHelix(true));
      document.getElementById("btn-back-timeline")?.addEventListener("click", () => this.cb.onInspectHelix(false));
      document.getElementById("btn-replay-lab")?.addEventListener("click", () => this.cb.onReplay());
      document.getElementById("btn-replay-inspect")?.addEventListener("click", () => this.cb.onReplay());
    }
    showToast(message, tone = "info", durationMs = 2800) {
      this.toastBanner.textContent = message;
      this.toastBanner.className = tone;
      if (this.toastTimeout !== null) {
        window.clearTimeout(this.toastTimeout);
      }
      this.toastTimeout = window.setTimeout(() => {
        this.toastBanner.classList.add("hidden");
        this.toastTimeout = null;
      }, durationMs);
    }
    hideToast() {
      this.toastBanner.classList.add("hidden");
    }
    sync(state) {
      const onTitle = state.screen === "title";
      const anyModal = state.tutorialOpen || state.conceptOpen || state.archiveOpen;
      this.titleScreen.classList.toggle("hidden", !onTitle);
      this.hudBar.classList.toggle("hidden", onTitle || anyModal);
      this.muteLabel.textContent = state.muted ? "Muted" : "SFX On";
      this.hudScoreValue.textContent = String(state.score);
      this.archiveBadge.textContent = String(state.unlockedNotes.length);
      if (state.phase === 1) {
        this.hudPhaseBadge.textContent = "PHASE 1/3";
        this.hudPhaseTitle.textContent = "Photo 51 X-Ray Bench";
      } else if (state.phase === 2) {
        this.hudPhaseBadge.textContent = "PHASE 2/3";
        this.hudPhaseTitle.textContent = "Double Helix Assembly";
      } else {
        this.hudPhaseBadge.textContent = "PHASE 3/3";
        this.hudPhaseTitle.textContent = "Discovery Timeline";
      }
      this.phase1Panel.classList.toggle("hidden", onTitle || anyModal || state.phase !== 1);
      this.phase2Panel.classList.toggle("hidden", onTitle || anyModal || state.phase !== 2);
      this.phase3Panel.classList.toggle("hidden", onTitle || anyModal || state.phase !== 3 || state.inspectingHelix);
      this.inspectBar.classList.toggle("hidden", onTitle || anyModal || state.phase !== 3 || !state.inspectingHelix);
      if (state.phase === 1) {
        this.syncPhase1(state);
      } else if (state.phase === 2) {
        this.syncPhase2(state);
      } else if (state.phase === 3) {
        this.syncPhase3(state);
      }
      this.syncModal(state);
    }
    syncPhase1(state) {
      const cal = state.calibration;
      const pct = Math.round(cal.signalLock * 100);
      this.lockPct.textContent = `${pct}%`;
      this.lockBarFill.style.width = `${pct}%`;
      this.sliderAngle.value = String(cal.angle);
      this.sliderFreq.value = String(cal.frequency.toFixed(1));
      this.sliderHydr.value = String(cal.hydration);
      this.valAngle.textContent = `${Math.round(cal.angle)}\xB0`;
      this.valFreq.textContent = `${cal.frequency.toFixed(1)} keV`;
      this.valHydr.textContent = `${Math.round(cal.hydration)}% RH`;
      const angleOk = Math.abs(cal.angle - cal.targetAngle) <= 4;
      const freqOk = Math.abs(cal.frequency - cal.targetFrequency) <= 0.5;
      const hydrOk = Math.abs(cal.hydration - cal.targetHydration) <= 5;
      this.dialAngleCard.classList.toggle("aligned", angleOk);
      this.dialFreqCard.classList.toggle("aligned", freqOk);
      this.dialHydrCard.classList.toggle("aligned", hydrOk);
      if (cal.captured) {
        this.calibrationHint.textContent = "Photo 51 captured! Helical pitch (3.4 nm) & width (2.0 nm) unlocked.";
        this.btnCapture.disabled = true;
        this.btnCapture.classList.remove("ready");
        this.btnCapture.textContent = "Photo 51 Captured";
      } else if (cal.signalLock >= 0.92) {
        this.calibrationHint.textContent = "Crisp X-pattern locked! Press Capture Photo 51 to develop the film.";
        this.btnCapture.disabled = false;
        this.btnCapture.classList.add("ready");
        this.btnCapture.textContent = "Capture Photo 51";
      } else {
        const hints = [];
        if (!angleOk) {
          hints.push(cal.angle < cal.targetAngle ? "Raise Beam Angle" : "Lower Beam Angle");
        }
        if (!freqOk) {
          hints.push(cal.frequency < cal.targetFrequency ? "Increase Frequency" : "Decrease Frequency");
        }
        if (!hydrOk) {
          hints.push(
            cal.hydration < cal.targetHydration ? "Increase Hydration toward B-form DNA" : "Lower Hydration slightly"
          );
        }
        this.calibrationHint.textContent = `Tip: ${hints.slice(0, 2).join(" \xB7 ")}.`;
        this.btnCapture.disabled = true;
        this.btnCapture.classList.remove("ready");
        this.btnCapture.textContent = "Align to Capture";
      }
    }
    syncPhase2(state) {
      const active = state.rungs[state.activeRungIndex];
      this.rungCounter.textContent = `RUNG ${Math.min(state.assembledCount + 1, state.totalRungs)}/${state.totalRungs}`;
      if (active) {
        const meta = BASES[active.templateBase];
        this.templateChip.textContent = `Template: ${meta.code} \xB7 ${meta.name} (${meta.family})`;
        this.templateChip.style.color = meta.color;
      }
      const counts = { A: 0, T: 0, C: 0, G: 0 };
      let totalBases = 0;
      for (const r of state.rungs) {
        if (r.pairedBase) {
          counts[r.templateBase]++;
          counts[r.pairedBase]++;
          totalBases += 2;
        }
      }
      const pct = (b) => totalBases === 0 ? 0 : Math.round(counts[b] / totalBases * 100);
      this.pctA.textContent = String(pct("A"));
      this.pctT.textContent = String(pct("T"));
      this.pctC.textContent = String(pct("C"));
      this.pctG.textContent = String(pct("G"));
    }
    syncPhase3(state) {
      this.statScore.textContent = String(state.score);
      this.statLock.textContent = `${state.calibration.captureLockPct}%`;
      const acc = state.player.attempts > 0 ? Math.round(state.player.correctPairs / state.player.attempts * 100) : 100;
      this.statAccuracy.textContent = `${acc}%`;
      this.contributorsGrid.innerHTML = "";
      for (const c of CONTRIBUTORS) {
        const reviewed = state.reviewedNotes.includes(c.id);
        const card = document.createElement("button");
        card.type = "button";
        card.className = `contributor-card${reviewed ? " reviewed" : ""}`;
        card.style.textAlign = "left";
        card.innerHTML = `
        <div class="contributor-top">
          <span class="contributor-year">${c.year}</span>
          <span class="contributor-status">${reviewed ? "CREDITED \u2713" : "TAP TO CREDIT"}</span>
        </div>
        <div class="contributor-name">${c.name}</div>
        <div class="contributor-role">${c.role}</div>
        <p class="contributor-desc">${c.summary}</p>
        <div class="contributor-clue">${c.clue}</div>
      `;
        card.addEventListener("click", () => this.cb.onReviewContributor(c.id));
        this.contributorsGrid.appendChild(card);
      }
    }
    syncModal(state) {
      const anyModal = state.tutorialOpen || state.conceptOpen || state.archiveOpen;
      this.modalBackdrop.classList.toggle("hidden", !anyModal);
      if (!anyModal) return;
      this.modalExtra.classList.add("hidden");
      this.modalExtra.innerHTML = "";
      this.modalSteps.classList.add("hidden");
      this.modalSecondaryBtn.classList.add("hidden");
      if (state.tutorialOpen) {
        const step = TUTORIAL_STEPS[state.tutorialStep] || TUTORIAL_STEPS[0];
        this.modalEyebrow.textContent = step.eyebrow;
        this.modalTitle.textContent = step.title;
        this.modalBody.textContent = step.body;
        this.renderGlossary(step.glossary);
        this.modalSteps.classList.remove("hidden");
        this.modalSteps.innerHTML = TUTORIAL_STEPS.map(
          (_, i) => `<span class="step-dot${i === state.tutorialStep ? " active" : ""}"></span>`
        ).join("");
        const isLast = state.tutorialStep >= TUTORIAL_STEPS.length - 1;
        this.modalPrimaryBtn.textContent = isLast ? "Start Darkroom Lab" : "Next Step";
        this.modalSecondaryBtn.textContent = "Skip Tour";
        this.modalSecondaryBtn.classList.remove("hidden");
        return;
      }
      if (state.conceptOpen && state.activeConceptId) {
        const card = CONCEPTS[state.activeConceptId];
        if (!card) return;
        this.modalEyebrow.textContent = card.eyebrow;
        this.modalTitle.textContent = card.title;
        this.modalBody.textContent = card.body;
        this.renderGlossary(card.glossary);
        this.modalPrimaryBtn.textContent = card.ctaLabel;
        return;
      }
      if (state.archiveOpen) {
        this.modalEyebrow.textContent = "ARCHIVAL DOSSIER \xB7 DISCOVERY TIMELINE";
        this.modalTitle.textContent = "Contributor Spotlight";
        this.modalBody.textContent = "Complete lab phases to unlock every scientist's archival note and see how X-ray crystallography and Chargaff's ratios came together.";
        this.modalGlossary.classList.add("hidden");
        this.modalExtra.classList.remove("hidden");
        this.modalExtra.innerHTML = CONTRIBUTORS.map((c) => {
          const unlocked = state.unlockedNotes.includes(c.id);
          return `
          <div style="padding:10px 12px; margin-bottom:8px; border-radius:10px; border:1px solid ${unlocked ? "rgba(61,255,181,0.45)" : "rgba(141,238,255,0.18)"}; background:rgba(12,24,42,0.85);">
            <div style="display:flex; justify-content:space-between; font-family:var(--font-mono); font-size:12px; color:${unlocked ? "var(--amber)" : "var(--text-muted)"};">
              <span>${c.year} \xB7 ${c.name}</span>
              <span>${unlocked ? "UNLOCKED" : "LOCKED"}</span>
            </div>
            <div style="font-size:13px; color:#d6e6f5; margin-top:4px; line-height:1.4;">
              ${unlocked ? c.summary : "Complete the next lab phase to unlock this archival note."}
            </div>
          </div>
        `;
        }).join("");
        this.modalPrimaryBtn.textContent = "Close Archive";
      }
    }
    renderGlossary(terms) {
      if (!terms.length) {
        this.modalGlossary.classList.add("hidden");
        return;
      }
      this.modalGlossary.classList.remove("hidden");
      this.modalGlossary.innerHTML = terms.map(
        (t) => `<div class="glossary-item"><span class="glossary-term">${t.term}:</span> ${t.definition}</div>`
      ).join("");
    }
  };

  // src/main.ts
  function createInitialState(muted) {
    return {
      screen: "title",
      phase: 1,
      score: 0,
      lives: 3,
      player: {
        streak: 0,
        attempts: 0,
        correctPairs: 0
      },
      calibration: {
        angle: 20,
        frequency: 3.4,
        hydration: 48,
        targetAngle: 42,
        targetFrequency: 6.4,
        targetHydration: 78,
        signalLock: 0,
        captured: false,
        captureFlash: 0,
        captureLockPct: 0
      },
      rungs: TEMPLATE_SEQUENCE.map((templateBase, index) => ({
        index,
        templateBase,
        pairedBase: null,
        snapProgress: 0,
        bonds: BASES[templateBase].bonds
      })),
      activeRungIndex: 0,
      assembledCount: 0,
      totalRungs: TEMPLATE_SEQUENCE.length,
      unlockedNotes: [],
      reviewedNotes: [],
      inspectingHelix: false,
      tutorialOpen: false,
      tutorialStep: 0,
      conceptOpen: false,
      activeConceptId: null,
      archiveOpen: false,
      muted,
      paused: false,
      elapsed: 0
    };
  }
  var CrackTheHelixGame = class {
    state;
    audio;
    renderer;
    ui;
    lastTs = 0;
    rafId = 0;
    pendingConceptQueue = [];
    draggingCanvas = false;
    lastPointerX = 0;
    constructor() {
      this.audio = new LabAudio();
      void this.audio.preload();
      const canvas = document.getElementById("game-canvas");
      this.renderer = new LabRenderer(canvas);
      this.state = createInitialState(this.audio.isMuted());
      this.recomputeSignalLock();
      this.ui = new LabUI({
        onStartLab: () => this.startLab(),
        onDialChange: (field, value) => this.handleDialChange(field, value),
        onCapturePhoto51: () => this.capturePhoto51(),
        onSelectBase: (base) => this.tryPairBase(base),
        onToggleMute: () => this.toggleMute(),
        onOpenGuide: () => this.openCurrentGuide(),
        onOpenArchive: () => this.openArchive(),
        onModalPrimary: () => this.handleModalPrimary(),
        onModalSecondary: () => this.handleModalSecondary(),
        onReviewContributor: (id) => this.reviewContributor(id),
        onInspectHelix: (inspecting) => this.setInspectingHelix(inspecting),
        onReplay: () => this.restart()
      });
      this.bindGlobalListeners(canvas);
      this.ui.sync(this.state);
      this.registerWindowHandle();
      const startLoop = () => {
        this.lastTs = performance.now();
        this.rafId = requestAnimationFrame((ts) => this.loop(ts));
      };
      if (document.fonts && document.fonts.ready) {
        void document.fonts.ready.then(startLoop);
      } else {
        startLoop();
      }
    }
    bindGlobalListeners(canvas) {
      window.addEventListener("resize", () => this.renderer.resize());
      canvas.addEventListener("pointerdown", (e) => {
        this.audio.unlockAndStartBgm();
        if (this.state.phase >= 2 && this.state.screen !== "title") {
          this.draggingCanvas = true;
          this.lastPointerX = e.clientX;
        }
      });
      window.addEventListener("pointermove", (e) => {
        if (!this.draggingCanvas) return;
        const dx = e.clientX - this.lastPointerX;
        this.lastPointerX = e.clientX;
        this.renderer.addManualSpin(dx * 0.012);
      });
      window.addEventListener("pointerup", () => {
        this.draggingCanvas = false;
      });
      window.addEventListener("keydown", (e) => {
        const key = e.key.toUpperCase();
        if (this.state.screen === "title" && (key === "ENTER" || key === " ")) {
          e.preventDefault();
          this.startLab();
          return;
        }
        if (this.state.tutorialOpen || this.state.conceptOpen || this.state.archiveOpen) {
          if (key === "ENTER" || key === " " || key === "ESCAPE") {
            e.preventDefault();
            this.handleModalPrimary();
          }
          return;
        }
        if (this.state.phase === 1 && (key === "ENTER" || key === " ")) {
          if (this.state.calibration.signalLock >= 0.92 && !this.state.calibration.captured) {
            e.preventDefault();
            this.capturePhoto51();
          }
        } else if (this.state.phase === 2 && (key === "A" || key === "T" || key === "C" || key === "G")) {
          e.preventDefault();
          this.tryPairBase(key);
        }
      });
    }
    registerWindowHandle() {
      const handle = {
        state: this.state,
        sim: (seconds) => this.sim(seconds),
        pause: () => {
          this.state.paused = true;
        },
        resume: () => {
          this.state.paused = false;
        },
        startLab: () => this.startLab(),
        setCalibration: (angle, frequency, hydration) => {
          this.state.calibration.angle = angle;
          this.state.calibration.frequency = frequency;
          this.state.calibration.hydration = hydration;
          this.recomputeSignalLock();
          this.ui.sync(this.state);
        },
        capturePhoto51: () => this.capturePhoto51(),
        tryPairBase: (base) => this.tryPairBase(base),
        dismissModal: () => this.dismissModal(),
        restart: () => this.restart()
      };
      window.game = handle;
    }
    loop(ts) {
      const rawDt = (ts - this.lastTs) / 1e3;
      this.lastTs = ts;
      const dt = Math.min(0.05, Math.max(0, rawDt));
      if (!this.state.paused) {
        this.step(dt);
      }
      this.renderer.render(this.state);
      this.rafId = requestAnimationFrame((nextTs) => this.loop(nextTs));
    }
    sim(seconds) {
      const stepSize = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 0) {
        const dt = Math.min(stepSize, remaining);
        this.step(dt);
        remaining -= dt;
      }
      this.renderer.render(this.state);
    }
    step(dt) {
      this.state.elapsed += dt;
      if (this.state.calibration.captureFlash > 0) {
        this.state.calibration.captureFlash = Math.max(0, this.state.calibration.captureFlash - dt * 1.9);
      }
      for (const rung of this.state.rungs) {
        if (rung.pairedBase && rung.snapProgress < 1) {
          rung.snapProgress = Math.min(1, rung.snapProgress + dt * 3.8);
        }
      }
      this.renderer.update(dt, this.state);
    }
    startLab() {
      this.audio.unlockAndStartBgm();
      this.audio.playUiClick();
      this.state.screen = "playing";
      this.state.phase = 1;
      this.state.tutorialOpen = true;
      this.state.tutorialStep = 0;
      this.pendingConceptQueue = ["xray_diffraction"];
      this.ui.sync(this.state);
    }
    recomputeSignalLock() {
      const cal = this.state.calibration;
      const angleScore = Math.max(0, 1 - Math.abs(cal.angle - cal.targetAngle) / 28);
      const freqScore = Math.max(0, 1 - Math.abs(cal.frequency - cal.targetFrequency) / 3.2);
      const hydrScore = Math.max(0, 1 - Math.abs(cal.hydration - cal.targetHydration) / 30);
      cal.signalLock = Math.max(0, Math.min(1, angleScore * 0.35 + freqScore * 0.35 + hydrScore * 0.3));
    }
    handleDialChange(field, value) {
      if (this.state.phase !== 1 || this.state.calibration.captured) return;
      this.audio.unlockAndStartBgm();
      this.state.calibration[field] = value;
      this.recomputeSignalLock();
      this.audio.playDialTick(this.state.calibration.signalLock);
      this.ui.sync(this.state);
    }
    capturePhoto51() {
      if (this.state.phase !== 1 || this.state.calibration.captured) return false;
      if (this.state.calibration.signalLock < 0.92) return false;
      this.audio.unlockAndStartBgm();
      this.audio.playShutterSnap();
      const cal = this.state.calibration;
      cal.captured = true;
      cal.captureFlash = 1;
      cal.captureLockPct = Math.round(cal.signalLock * 100);
      this.state.score += 300 + cal.captureLockPct * 2;
      this.unlockNote("franklin");
      this.ui.showToast("Photo 51 captured! Unlocked 3.4 nm pitch & 2.0 nm diameter.", "success", 3200);
      this.openConcept("photo_51_decoded");
      this.ui.sync(this.state);
      return true;
    }
    tryPairBase(base) {
      if (this.state.phase !== 2 || this.state.tutorialOpen || this.state.conceptOpen) return false;
      const rung = this.state.rungs[this.state.activeRungIndex];
      if (!rung || rung.pairedBase) return false;
      this.audio.unlockAndStartBgm();
      this.state.player.attempts++;
      const templateMeta = BASES[rung.templateBase];
      const chosenMeta = BASES[base];
      if (base === templateMeta.complement) {
        rung.pairedBase = base;
        rung.snapProgress = 0.05;
        this.state.assembledCount++;
        this.state.player.correctPairs++;
        this.state.player.streak++;
        const bonus = Math.min(50, (this.state.player.streak - 1) * 10);
        this.state.score += 100 + bonus;
        this.audio.playBaseSnap(rung.index, rung.bonds);
        this.renderer.triggerSnapSparks(chosenMeta.color);
        this.ui.showToast(
          `${templateMeta.code} \u2194 ${chosenMeta.code} locked! (${rung.bonds} hydrogen bonds \xB7 +${100 + bonus} pts)`,
          "success",
          2100
        );
        if (this.state.assembledCount === 3) {
          this.unlockNote("chargaff");
        } else if (this.state.assembledCount === 7) {
          this.unlockNote("wilkins");
        }
        if (this.state.assembledCount >= this.state.totalRungs) {
          this.unlockNote("chargaff");
          this.unlockNote("wilkins");
          this.unlockNote("watson_crick");
          this.state.phase = 3;
          this.state.screen = "gameover";
          this.ui.hideToast();
          this.audio.playUnlockChime();
          this.openConcept("discovery_team");
        } else {
          this.state.activeRungIndex = this.state.assembledCount;
        }
        this.ui.sync(this.state);
        return true;
      }
      this.state.player.streak = 0;
      this.audio.playMismatchZap();
      this.renderer.triggerRebound(rung.index, base);
      let hint = `${templateMeta.code} (${templateMeta.name}) only pairs with ${templateMeta.complement} (${BASES[templateMeta.complement].name}).`;
      if (templateMeta.family === chosenMeta.family) {
        hint = templateMeta.family === "Purine" ? `Rebound! Two wide Purines (${templateMeta.code}+${chosenMeta.code}) would bulge the 2.0 nm helix\u2014pair with ${templateMeta.complement}!` : `Rebound! Two compact Pyrimidines (${templateMeta.code}+${chosenMeta.code}) are too narrow\u2014pair with ${templateMeta.complement}!`;
      }
      this.ui.showToast(hint, "warn", 3200);
      this.ui.sync(this.state);
      return false;
    }
    unlockNote(id) {
      if (!this.state.unlockedNotes.includes(id)) {
        this.state.unlockedNotes.push(id);
      }
    }
    reviewContributor(id) {
      this.audio.unlockAndStartBgm();
      if (!this.state.reviewedNotes.includes(id)) {
        this.state.reviewedNotes.push(id);
        this.state.score += 50;
        this.audio.playUnlockChime();
        this.ui.showToast("Contributor credited in your archival log! (+50 pts)", "success", 2e3);
      } else {
        this.audio.playUiClick();
      }
      this.ui.sync(this.state);
    }
    openConcept(id) {
      this.state.conceptOpen = true;
      this.state.activeConceptId = id;
      this.state.archiveOpen = false;
    }
    openCurrentGuide() {
      this.audio.unlockAndStartBgm();
      this.audio.playUiClick();
      if (this.state.phase === 1) {
        this.openConcept("xray_diffraction");
      } else if (this.state.phase === 2) {
        this.openConcept("chargaff_rules");
      } else {
        this.openConcept("discovery_team");
      }
      this.ui.sync(this.state);
    }
    openArchive() {
      this.audio.unlockAndStartBgm();
      this.audio.playUiClick();
      this.state.archiveOpen = true;
      this.state.tutorialOpen = false;
      this.state.conceptOpen = false;
      this.ui.sync(this.state);
    }
    handleModalPrimary() {
      this.audio.unlockAndStartBgm();
      this.audio.playUiClick();
      if (this.state.tutorialOpen) {
        if (this.state.tutorialStep < TUTORIAL_STEPS.length - 1) {
          this.state.tutorialStep++;
        } else {
          this.state.tutorialOpen = false;
          const nextConcept = this.pendingConceptQueue.shift();
          if (nextConcept) {
            this.openConcept(nextConcept);
          }
        }
        this.ui.sync(this.state);
        return;
      }
      if (this.state.conceptOpen) {
        const closedId = this.state.activeConceptId;
        this.state.conceptOpen = false;
        this.state.activeConceptId = null;
        if (closedId === "photo_51_decoded") {
          this.state.phase = 2;
          this.openConcept("chargaff_rules");
        }
        this.ui.sync(this.state);
        return;
      }
      if (this.state.archiveOpen) {
        this.state.archiveOpen = false;
        this.ui.sync(this.state);
      }
    }
    handleModalSecondary() {
      this.audio.unlockAndStartBgm();
      this.audio.playUiClick();
      this.state.tutorialOpen = false;
      this.pendingConceptQueue = [];
      this.ui.sync(this.state);
    }
    dismissModal() {
      const wasPhoto51 = this.state.conceptOpen && this.state.activeConceptId === "photo_51_decoded";
      this.state.tutorialOpen = false;
      this.state.conceptOpen = false;
      this.state.activeConceptId = null;
      this.state.archiveOpen = false;
      this.pendingConceptQueue = [];
      if (wasPhoto51) {
        this.state.phase = 2;
      }
      this.ui.sync(this.state);
    }
    setInspectingHelix(inspecting) {
      this.audio.playUiClick();
      this.state.inspectingHelix = inspecting;
      this.ui.sync(this.state);
    }
    toggleMute() {
      this.state.muted = this.audio.toggleMute();
      this.ui.sync(this.state);
    }
    restart() {
      this.audio.unlockAndStartBgm();
      this.audio.playUiClick();
      const muted = this.state.muted;
      const fresh = createInitialState(muted);
      Object.assign(this.state, fresh);
      this.state.screen = "playing";
      this.state.phase = 1;
      this.recomputeSignalLock();
      this.pendingConceptQueue = [];
      this.ui.hideToast();
      this.ui.sync(this.state);
    }
    dispose() {
      cancelAnimationFrame(this.rafId);
    }
  };
  new CrackTheHelixGame();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS50cyIsICIuLi9zcmMvcmVuZGVyZXIudHMiLCAiLi4vc3JjL3VpLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBMYWJBdWRpbyB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFRpY2tUaW1lID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjMyLFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdjcmFja190aGVfaGVsaXhfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiAzMCxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fZGFya3Jvb20ubXAzJyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSByZXMubG9hZGVkLmluY2x1ZGVzKCdiZ20nKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuYmdtTG9hZGVkID0gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCAmJiB0aGlzLmJnbUxvYWRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzIsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBuZXh0ID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFuZXh0ICYmICF0aGlzLmJnbVN0YXJ0ZWQgJiYgdGhpcy5iZ21Mb2FkZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB9XG4gICAgcmV0dXJuIG5leHQ7XG4gIH1cblxuICBwcml2YXRlIGdldEN0eCgpOiB7IGN0eDogQXVkaW9Db250ZXh0OyBkZXN0OiBHYWluTm9kZSB9IHwgbnVsbCB7XG4gICAgaWYgKHRoaXMuYXVkaW8uaXNNdXRlZCgpKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3QgZGVzdCA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhZGVzdCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHZvaWQgY3R4LnJlc3VtZSgpO1xuICAgIH1cbiAgICByZXR1cm4geyBjdHgsIGRlc3QgfTtcbiAgfVxuXG4gIHBsYXlVaUNsaWNrKCk6IHZvaWQge1xuICAgIGNvbnN0IG91dCA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFvdXQpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgZGVzdCB9ID0gb3V0O1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDY0MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoOTIwLCBub3cgKyAwLjA0NSk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTQsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDU1KTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wNik7XG4gIH1cblxuICBwbGF5RGlhbFRpY2soYWxpZ25tZW50UmF0aW86IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG91dCA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFvdXQpIHJldHVybjtcbiAgICBjb25zdCBub3dNcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGlmIChub3dNcyAtIHRoaXMubGFzdFRpY2tUaW1lIDwgNDUpIHJldHVybjtcbiAgICB0aGlzLmxhc3RUaWNrVGltZSA9IG5vd01zO1xuXG4gICAgY29uc3QgeyBjdHgsIGRlc3QgfSA9IG91dDtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBjb25zdCBiYXNlRnJlcSA9IDI2MCArIGFsaWdubWVudFJhdGlvICogNDIwO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoYmFzZUZyZXEsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGJhc2VGcmVxICogMS4xOCwgbm93ICsgMC4wMyk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDgsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDM4KTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wNDIpO1xuICB9XG5cbiAgcGxheVNodXR0ZXJTbmFwKCk6IHZvaWQge1xuICAgIGNvbnN0IG91dCA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFvdXQpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgZGVzdCB9ID0gb3V0O1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIC8vIENyaXNwIG1lY2hhbmljYWwgc2h1dHRlciBjbGljayAoZmlsdGVyZWQgc2hvcnQgd2hpdGUgbm9pc2UgYnVyc3QpXG4gICAgY29uc3QgYnVmZmVyU2l6ZSA9IE1hdGguZmxvb3IoY3R4LnNhbXBsZVJhdGUgKiAwLjA4KTtcbiAgICBjb25zdCBidWZmZXIgPSBjdHguY3JlYXRlQnVmZmVyKDEsIGJ1ZmZlclNpemUsIGN0eC5zYW1wbGVSYXRlKTtcbiAgICBjb25zdCBkYXRhID0gYnVmZmVyLmdldENoYW5uZWxEYXRhKDApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYnVmZmVyU2l6ZTsgaSsrKSB7XG4gICAgICBkYXRhW2ldID0gKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBNYXRoLmV4cCgtaSAvIChidWZmZXJTaXplICogMC4xOCkpO1xuICAgIH1cbiAgICBjb25zdCBub2lzZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICBub2lzZS5idWZmZXIgPSBidWZmZXI7XG4gICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGZpbHRlci50eXBlID0gJ2JhbmRwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE4MDAsIG5vdyk7XG4gICAgZmlsdGVyLlEuc2V0VmFsdWVBdFRpbWUoMS40LCBub3cpO1xuICAgIGNvbnN0IG5HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBuR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuNDUsIG5vdyk7XG4gICAgbkdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA4KTtcbiAgICBub2lzZS5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QobkdhaW4pO1xuICAgIG5HYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgbm9pc2Uuc3RhcnQobm93KTtcblxuICAgIC8vIFdhcm0gZGFya3Jvb20gY29uZmlybWF0aW9uIGNob3JkXG4gICAgY29uc3Qgbm90ZXMgPSBbNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgMTA0Ni41XTtcbiAgICBub3Rlcy5mb3JFYWNoKChmcmVxLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyAwLjA0ICsgaWR4ICogMC4wNTU7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTQsIHQgKyAwLjAyKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC40NSk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChkZXN0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjQ4KTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlCYXNlU25hcChydW5nSW5kZXg6IG51bWJlciwgYm9uZHM6IDIgfCAzKTogdm9pZCB7XG4gICAgY29uc3Qgb3V0ID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIW91dCkgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBkZXN0IH0gPSBvdXQ7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgLy8gUGVudGF0b25pYyBhc2NlbmRpbmcgc2NhbGUgYXMgdGhlIDEwLXJ1bmcgaGVsaXggY2xpbWJzXG4gICAgY29uc3Qgc2NhbGUgPSBbMzI5LjYzLCAzNjkuOTksIDQ0MC4wLCA0OTMuODgsIDU1NC4zNywgNjU5LjI1LCA3MzkuOTksIDg4MC4wLCA5ODcuNzcsIDExMDguNzNdO1xuICAgIGNvbnN0IHJvb3QgPSBzY2FsZVtydW5nSW5kZXggJSBzY2FsZS5sZW5ndGhdO1xuICAgIGNvbnN0IGhhcm1vbmljcyA9IGJvbmRzID09PSAzID8gWzEsIDEuMjUsIDEuNV0gOiBbMSwgMS41XTtcblxuICAgIGhhcm1vbmljcy5mb3JFYWNoKChtdWx0LCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpZHggKiAwLjAzMjtcbiAgICAgIG9zYy50eXBlID0gaWR4ID09PSAwID8gJ3RyaWFuZ2xlJyA6ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUocm9vdCAqIG11bHQsIHQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE1IC8gKGlkeCAqIDAuMzUgKyAxKSwgdCArIDAuMDE1KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4zNCk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChkZXN0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjM2KTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlNaXNtYXRjaFphcCgpOiB2b2lkIHtcbiAgICBjb25zdCBvdXQgPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghb3V0KSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIGRlc3QgfSA9IG91dDtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDI0MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTI1LCBub3cgKyAwLjE0KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTY1LCBub3cgKyAwLjIyKTtcblxuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdsb3dwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDkwMCwgbm93KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE2LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjI0KTtcblxuICAgIG9zYy5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMjUpO1xuICB9XG5cbiAgcGxheVVubG9ja0NoaW1lKCk6IHZvaWQge1xuICAgIGNvbnN0IG91dCA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFvdXQpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgZGVzdCB9ID0gb3V0O1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBmcmVxcyA9IFs1ODcuMzMsIDg4MC4wLCAxMTc0LjY2XTtcbiAgICBmcmVxcy5mb3JFYWNoKChmLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpZHggKiAwLjA3O1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGYsIHQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjEzLCB0ICsgMC4wMik7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuNDIpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC40NSk7XG4gICAgfSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IEJhc2VNZXRhZGF0YSwgQmFzZVR5cGUsIENvbmNlcHRDYXJkLCBDb250cmlidXRvck5vdGUsIFR1dG9yaWFsU3RlcCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQkFTRVM6IFJlY29yZDxCYXNlVHlwZSwgQmFzZU1ldGFkYXRhPiA9IHtcbiAgQToge1xuICAgIGNvZGU6ICdBJyxcbiAgICBuYW1lOiAnQWRlbmluZScsXG4gICAgZmFtaWx5OiAnUHVyaW5lJyxcbiAgICBzaXplSGludDogJzItcmluZyAod2lkZSknLFxuICAgIGJvbmRzOiAyLFxuICAgIGNvbXBsZW1lbnQ6ICdUJyxcbiAgICBjb2xvcjogJyMyZWYyZmYnLFxuICAgIGdsb3c6ICdyZ2JhKDQ2LCAyNDIsIDI1NSwgMC43KScsXG4gIH0sXG4gIFQ6IHtcbiAgICBjb2RlOiAnVCcsXG4gICAgbmFtZTogJ1RoeW1pbmUnLFxuICAgIGZhbWlseTogJ1B5cmltaWRpbmUnLFxuICAgIHNpemVIaW50OiAnMS1yaW5nIChjb21wYWN0KScsXG4gICAgYm9uZHM6IDIsXG4gICAgY29tcGxlbWVudDogJ0EnLFxuICAgIGNvbG9yOiAnI2ZmYjg0ZCcsXG4gICAgZ2xvdzogJ3JnYmEoMjU1LCAxODQsIDc3LCAwLjcpJyxcbiAgfSxcbiAgQzoge1xuICAgIGNvZGU6ICdDJyxcbiAgICBuYW1lOiAnQ3l0b3NpbmUnLFxuICAgIGZhbWlseTogJ1B5cmltaWRpbmUnLFxuICAgIHNpemVIaW50OiAnMS1yaW5nIChjb21wYWN0KScsXG4gICAgYm9uZHM6IDMsXG4gICAgY29tcGxlbWVudDogJ0cnLFxuICAgIGNvbG9yOiAnIzNkZmZiNScsXG4gICAgZ2xvdzogJ3JnYmEoNjEsIDI1NSwgMTgxLCAwLjcpJyxcbiAgfSxcbiAgRzoge1xuICAgIGNvZGU6ICdHJyxcbiAgICBuYW1lOiAnR3VhbmluZScsXG4gICAgZmFtaWx5OiAnUHVyaW5lJyxcbiAgICBzaXplSGludDogJzItcmluZyAod2lkZSknLFxuICAgIGJvbmRzOiAzLFxuICAgIGNvbXBsZW1lbnQ6ICdDJyxcbiAgICBjb2xvcjogJyNiNjg4ZmYnLFxuICAgIGdsb3c6ICdyZ2JhKDE4MiwgMTM2LCAyNTUsIDAuNyknLFxuICB9LFxufTtcblxuLy8gMTAgcnVuZ3MgPSAxIGZ1bGwgMzYwLWRlZ3JlZSBoZWxpY2FsIHR1cm4gKDMuNCBubSBwaXRjaCwgMC4zNCBubSByaXNlIHBlciBydW5nKVxuLy8gQmFsYW5jZWQgc2VxdWVuY2Ugc28gZmluYWwgZG91YmxlLXN0cmFuZGVkIHRvdGFscyBzaG93IGV4YWN0IEE9VCAoMzAlLzMwJSkgYW5kIEM9RyAoMjAlLzIwJSlcbmV4cG9ydCBjb25zdCBURU1QTEFURV9TRVFVRU5DRTogQmFzZVR5cGVbXSA9IFtcbiAgJ0EnLCAnRycsICdDJywgJ1QnLCAnQScsICdUJywgJ0MnLCAnRycsICdBJywgJ1QnLFxuXTtcblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBUdXRvcmlhbFN0ZXBbXSA9IFtcbiAge1xuICAgIGV5ZWJyb3c6ICdTVEVQIDEgT0YgMyBcdTAwQjcgTUlTU0lPTiBCUklFRklORycsXG4gICAgdGl0bGU6ICdXZWxjb21lLCBNb2xlY3VsYXIgRGV0ZWN0aXZlIScsXG4gICAgYm9keTogJ0l0IGlzIDE5NTIuIFNjaWVudGlzdHMga25vdyBETkEgY2FycmllcyB0aGUgaW5zdHJ1Y3Rpb25zIGZvciBsaWZlLCBidXQgbm9ib2R5IGtub3dzIGl0cyAzRCBzaGFwZS4gWW91ciBtaXNzaW9uIGlzIHRvIHNoaW5lIFgtcmF5cyB0aHJvdWdoIGNyeXN0YWxsaXplZCBETkEgZmliZXJzLCBjYXB0dXJlIHRoZSBmYW1vdXMgUGhvdG8gNTEsIGFuZCBhc3NlbWJsZSB0aGUgRG91YmxlIEhlbGl4LicsXG4gICAgZ2xvc3Nhcnk6IFtcbiAgICAgIHtcbiAgICAgICAgdGVybTogJ0ROQSAoRGVveHlyaWJvbnVjbGVpYyBBY2lkKScsXG4gICAgICAgIGRlZmluaXRpb246ICdUaGUgbWljcm9zY29waWMgbW9sZWN1bGUgaW5zaWRlIGNlbGxzIHRoYXQgc3RvcmVzIGdlbmV0aWMgaW5zdHJ1Y3Rpb25zIGxpa2UgYSBjaGVtaWNhbCByZWNpcGUgYm9vay4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgZXllYnJvdzogJ1NURVAgMiBPRiAzIFx1MDBCNyBYLVJBWSBEQVJLUk9PTScsXG4gICAgdGl0bGU6ICdDYWxpYnJhdGUgdGhlIFgtUmF5IEJlYW0nLFxuICAgIGJvZHk6ICdJbiBQaGFzZSAxLCBhZGp1c3QgQmVhbSBBbmdsZSwgV2F2ZSBGcmVxdWVuY3ksIGFuZCBGaWJlciBIeWRyYXRpb24gdXNpbmcgdGhlIHNsaWRlcnMgb3IgXHUyMjEyIC8gKyBidXR0b25zLiBXYXRjaCB0aGUgb3NjaWxsb3Njb3BlIHdhdmUgbG9jayBpbnRvIHBoYXNlIGFuZCB0aGUgZGFya3Jvb20gZmlsbSBwbGF0ZSBzaGFycGVuIGludG8gYSBjcmlzcCBnbG93aW5nIFwiWFwiLicsXG4gICAgZ2xvc3Nhcnk6IFtcbiAgICAgIHtcbiAgICAgICAgdGVybTogJ1gtUmF5IERpZmZyYWN0aW9uJyxcbiAgICAgICAgZGVmaW5pdGlvbjogJ0JvdW5jaW5nIHRpbnkgWC1yYXkgd2F2ZXMgb2ZmIGEgY3J5c3RhbCB0byBjcmVhdGUgYSBzaGFkb3ctYW5kLWJhbmQgcGF0dGVybiB0aGF0IHJldmVhbHMgaGlkZGVuIDNEIGdlb21ldHJ5LicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBleWVicm93OiAnU1RFUCAzIE9GIDMgXHUwMEI3IEhFTElYICYgVElNRUxJTkUnLFxuICAgIHRpdGxlOiAnU25hcCBSdW5ncyAmIENyZWRpdCB0aGUgVGVhbScsXG4gICAgYm9keTogJ09uY2UgUGhvdG8gNTEgdW5sb2NrcyBETkFcXCdzIGV4YWN0IG1lYXN1cmVtZW50cywgeW91IHdpbGwgc25hcCBudWNsZW90aWRlIGJhc2VzIChBLCBULCBDLCBHKSBvbnRvIHRoZSBnbG93aW5nIGJhY2tib25lIHVzaW5nIENoYXJnYWZmXFwncyBwYXJpdHkgcnVsZXNcdTIwMTR0aGVuIGV4cGxvcmUgdGhlIERpc2NvdmVyeSBUaW1lbGluZSB0byBjcmVkaXQgZXZlcnkgc2NpZW50aXN0IGZhaXJseS4nLFxuICAgIGdsb3NzYXJ5OiBbXG4gICAgICB7XG4gICAgICAgIHRlcm06ICdCYXNlIFBhaXInLFxuICAgICAgICBkZWZpbml0aW9uOiAnVHdvIGNoZW1pY2FsIGxldHRlcnMgbGlua2VkIGFjcm9zcyB0aGUgY2VudGVyIG9mIEROQSBsaWtlIHJ1bmdzIG9uIGEgdHdpc3RlZCBsYWRkZXI6IEEgcGFpcnMgd2l0aCBULCBhbmQgQyBwYWlycyB3aXRoIEcuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUUzogUmVjb3JkPHN0cmluZywgQ29uY2VwdENhcmQ+ID0ge1xuICB4cmF5X2RpZmZyYWN0aW9uOiB7XG4gICAgaWQ6ICd4cmF5X2RpZmZyYWN0aW9uJyxcbiAgICBleWVicm93OiAnQ09OQ0VQVCBVTkxPQ0tFRCBcdTAwQjcgT1BUSUNTICYgQ1JZU1RBTExPR1JBUEhZJyxcbiAgICB0aXRsZTogJ0hvdyBYLVJheSBEaWZmcmFjdGlvbiBTZWVzIHRoZSBJbnZpc2libGUnLFxuICAgIGJvZHk6ICdETkEgaXMgZmFyIHRvbyBzbWFsbCBmb3IgYW4gb3JkaW5hcnkgbGlnaHQgbWljcm9zY29wZS4gQnkgc2hpbmluZyBhIG5hcnJvdyBiZWFtIG9mIFgtcmF5cyB0aHJvdWdoIGRhbXAsIGhhaXItdGhpbiBETkEgZmliZXJzLCB0aGUgd2F2ZXMgc2NhdHRlciBvZmYgdGhlIG1vbGVjdWxlXFwncyBhdG9tcyBhbmQgcGFpbnQgYSBnbG93aW5nIHBhdHRlcm4gb250byBkYXJrcm9vbSBmaWxtLicsXG4gICAgZ2xvc3Nhcnk6IFtcbiAgICAgIHtcbiAgICAgICAgdGVybTogJ0ZpYmVyIEh5ZHJhdGlvbiAoQi1Gb3JtIEROQSknLFxuICAgICAgICBkZWZpbml0aW9uOiAnQWRkaW5nIGdlbnRsZSBodW1pZGl0eSBzdHJldGNoZXMgRE5BIGludG8gaXRzIG5hdHVyYWwgaHlkcmF0ZWQgXCJCLWZvcm0sXCIgcHJvZHVjaW5nIHRoZSBjcnlzdGFsLWNsZWFyIFgtcGF0dGVybiBSb3NhbGluZCBGcmFua2xpbiBtYXN0ZXJlZC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGVybTogJ1dhdmUgSW50ZXJmZXJlbmNlJyxcbiAgICAgICAgZGVmaW5pdGlvbjogJ1doZW4gc2NhdHRlcmVkIFgtcmF5IHBlYWtzIGxpbmUgdXAgdG9nZXRoZXIsIHRoZXkgZ2xvdyBicmlnaHRseSBvbiB0aGUgZmlsbSBwbGF0ZS4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGN0YUxhYmVsOiAnU3RhcnQgQ2FsaWJyYXRpb24nLFxuICB9LFxuICBwaG90b181MV9kZWNvZGVkOiB7XG4gICAgaWQ6ICdwaG90b181MV9kZWNvZGVkJyxcbiAgICBleWVicm93OiAnUEhPVE8gNTEgQ0FQVFVSRUQgXHUwMEI3IEhFTElDQUwgTUVBU1VSRU1FTlRTJyxcbiAgICB0aXRsZTogJ1doeSB0aGUgXCJYXCIgUHJvdmVzIEROQSBJcyBhIEhlbGl4IScsXG4gICAgYm9keTogJ1RoYXQgY3Jpc3AgZ2xvd2luZyBcIlhcIiBvbiB0aGUgZmlsbSBpcyB0aGUgdW5taXN0YWthYmxlIGZpbmdlcnByaW50IG9mIGEgc3BpcmFsIChoZWxpeCkhIEV2ZW4gYmV0dGVyLCB0aGUgbWlzc2luZyA0dGggaG9yaXpvbnRhbCBiYW5kIHRlbGxzIHVzIHRoZXJlIGFyZSBUV08gb2Zmc2V0IHN0cmFuZHMgdHdpc3RpbmcgYXJvdW5kIGVhY2ggb3RoZXIuJyxcbiAgICBnbG9zc2FyeTogW1xuICAgICAge1xuICAgICAgICB0ZXJtOiAnSGVsaWNhbCBQaXRjaCAoMy40IG5tKScsXG4gICAgICAgIGRlZmluaXRpb246ICdUaGUgaGVpZ2h0IG9mIG9uZSBjb21wbGV0ZSAzNjBcdTAwQjAgdHdpc3Qgb2YgdGhlIHNwaXJhbFx1MjAxNGFib3V0IDMuNCBiaWxsaW9udGhzIG9mIGEgbWV0ZXIuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRlcm06ICdIZWxpeCBEaWFtZXRlciAoMi4wIG5tKSAmIDEwIEJhc2VzL1R1cm4nLFxuICAgICAgICBkZWZpbml0aW9uOiAnRXZlcnkgZnVsbCB0d2lzdCBob2xkcyBleGFjdGx5IDEwIHJ1bmdzICgwLjM0IG5tIGFwYXJ0KSBhbmQgc3RheXMgYW4gZXZlbiAyLjAgbm0gd2lkZSBmcm9tIHRvcCB0byBib3R0b20uJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBjdGFMYWJlbDogJ0VudGVyIEhlbGl4IEFzc2VtYmx5JyxcbiAgfSxcbiAgY2hhcmdhZmZfcnVsZXM6IHtcbiAgICBpZDogJ2NoYXJnYWZmX3J1bGVzJyxcbiAgICBleWVicm93OiAnQ09OQ0VQVCBVTkxPQ0tFRCBcdTAwQjcgQ0hBUkdBRkZcXCdTIFBBUklUWScsXG4gICAgdGl0bGU6ICdQYWlyaW5nIFJ1bmdzOiBBPVQgYW5kIEM9RycsXG4gICAgYm9keTogJ0Jpb2NoZW1pc3QgRXJ3aW4gQ2hhcmdhZmYgZGlzY292ZXJlZCBhIHN0YXJ0bGluZyBwYXR0ZXJuOiBpbiBldmVyeSBsaXZpbmcgdGhpbmcsIHRoZSBhbW91bnQgb2YgQWRlbmluZSAoQSkgYWx3YXlzIGVxdWFscyBUaHltaW5lIChUKSwgYW5kIEN5dG9zaW5lIChDKSBhbHdheXMgZXF1YWxzIEd1YW5pbmUgKEcpLiBXaHk/IEVhY2ggd2lkZSAyLXJpbmcgUHVyaW5lIG11c3QgcGFpciB3aXRoIGEgY29tcGFjdCAxLXJpbmcgUHlyaW1pZGluZSB0byBrZWVwIHRoZSBoZWxpeCBhbiBleGFjdCAyLjAgbm0gd2lkZSEnLFxuICAgIGdsb3NzYXJ5OiBbXG4gICAgICB7XG4gICAgICAgIHRlcm06ICdBIFx1MjE5NCBUICgyIEh5ZHJvZ2VuIEJvbmRzKScsXG4gICAgICAgIGRlZmluaXRpb246ICdBZGVuaW5lIChQdXJpbmUpIHNuYXBzIGNsZWFubHkgdG8gVGh5bWluZSAoUHlyaW1pZGluZSkgd2l0aCAyIGNoZW1pY2FsIGJyaWRnZXMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRlcm06ICdDIFx1MjE5NCBHICgzIEh5ZHJvZ2VuIEJvbmRzKScsXG4gICAgICAgIGRlZmluaXRpb246ICdDeXRvc2luZSAoUHlyaW1pZGluZSkgc25hcHMgY2xlYW5seSB0byBHdWFuaW5lIChQdXJpbmUpIHdpdGggMyBzdHJvbmdlciBicmlkZ2VzLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgY3RhTGFiZWw6ICdCdWlsZCB0aGUgSGVsaXgnLFxuICB9LFxuICBkaXNjb3ZlcnlfdGVhbToge1xuICAgIGlkOiAnZGlzY292ZXJ5X3RlYW0nLFxuICAgIGV5ZWJyb3c6ICdESVNDT1ZFUlkgQ09NUExFVEUgXHUwMEI3IEhJU1RPUlkgT0YgU0NJRU5DRScsXG4gICAgdGl0bGU6ICdIb3cgdGhlIFBpZWNlcyBDYW1lIFRvZ2V0aGVyJyxcbiAgICBib2R5OiAnQ3JhY2tpbmcgdGhlIERvdWJsZSBIZWxpeCB3YXMgbm90IGEgc29sbyBmbGFzaCBvZiBsdWNrXHUyMDE0aXQgdG9vayBwcmVjaXNlIFgtcmF5IHBob3RvZ3JhcGh5LCBjaGVtaWNhbCByYXRpbyBtYXRoLCBmaWJlciBwcmVwYXJhdGlvbiwgYW5kIDNEIG1vZGVsIGJ1aWxkaW5nIHdvcmtpbmcgdG9nZXRoZXIuIEV4cGxvcmUgdGhlIERpc2NvdmVyeSBUaW1lbGluZSB0byBjcmVkaXQgZXZlcnkgY29udHJpYnV0b3IuJyxcbiAgICBnbG9zc2FyeTogW1xuICAgICAge1xuICAgICAgICB0ZXJtOiAnU2NpZW50aWZpYyBDb2xsYWJvcmF0aW9uJyxcbiAgICAgICAgZGVmaW5pdGlvbjogJ0JyZWFrdGhyb3VnaHMgcmVseSBvbiBjb21iaW5pbmcgZXhwZXJpbWVudGFsIG1lYXN1cmVtZW50cyAobGlrZSBQaG90byA1MSkgd2l0aCBjaGVtaWNhbCBkYXRhIChDaGFyZ2FmZlxcJ3MgcmF0aW9zKSBhbmQgcGh5c2ljYWwgbW9kZWxzLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgY3RhTGFiZWw6ICdWaWV3IERpc2NvdmVyeSBUaW1lbGluZScsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgQ09OVFJJQlVUT1JTOiBDb250cmlidXRvck5vdGVbXSA9IFtcbiAge1xuICAgIGlkOiAnY2hhcmdhZmYnLFxuICAgIHllYXI6ICcxOTUwJyxcbiAgICBuYW1lOiAnRXJ3aW4gQ2hhcmdhZmYnLFxuICAgIHJvbGU6ICdCaW9jaGVtaXN0IFx1MDBCNyBDb2x1bWJpYSBVbml2ZXJzaXR5JyxcbiAgICBzdW1tYXJ5OiAnTWVhc3VyZWQgdGhlIGNoZW1pY2FsIG1ha2V1cCBvZiBETkEgYWNyb3NzIG1hbnkgc3BlY2llcyBhbmQgcHJvdmVkIHRoYXQgQWRlbmluZSBhbHdheXMgbWF0Y2hlcyBUaHltaW5lIChBPVQpIGFuZCBDeXRvc2luZSBhbHdheXMgbWF0Y2hlcyBHdWFuaW5lIChDPUcpLicsXG4gICAgY2x1ZTogJ0tFWSBFVklERU5DRTogQT1UICYgQz1HIGNoZW1pY2FsIHBhcml0eSBydWxlcy4nLFxuICAgIHVubG9ja1BoYXNlOiAyLFxuICB9LFxuICB7XG4gICAgaWQ6ICdmcmFua2xpbicsXG4gICAgeWVhcjogJzE5NTInLFxuICAgIG5hbWU6ICdSb3NhbGluZCBGcmFua2xpbicsXG4gICAgcm9sZTogJ1gtUmF5IENyeXN0YWxsb2dyYXBoZXIgXHUwMEI3IEtpbmdcXCdzIENvbGxlZ2UgTG9uZG9uJyxcbiAgICBzdW1tYXJ5OiAnTWFzdGVyZWQgRE5BIGZpYmVyIGh1bWlkaXR5IGNvbnRyb2wgYW5kLCB3aXRoIFBoRCBzdHVkZW50IFJheW1vbmQgR29zbGluZywgY2FwdHVyZWQgUGhvdG8gNTFcdTIwMTRwcm92aW5nIEROQVxcJ3MgaHlkcmF0ZWQgQi1mb3JtIGhlbGl4LCBleHRlcm5hbCBzdWdhci1waG9zcGhhdGUgYmFja2JvbmUsIGFuZCBleGFjdCAzLjQgbm0gcGl0Y2ggJiAyLjAgbm0gd2lkdGguJyxcbiAgICBjbHVlOiAnS0VZIEVWSURFTkNFOiBQaG90byA1MSBYLXBhdHRlcm4sIDMuNCBubSBwaXRjaCwgMi4wIG5tIHdpZHRoLicsXG4gICAgdW5sb2NrUGhhc2U6IDEsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3dpbGtpbnMnLFxuICAgIHllYXI6ICcxOTUxXHUyMDEzMTk1MycsXG4gICAgbmFtZTogJ01hdXJpY2UgV2lsa2lucycsXG4gICAgcm9sZTogJ0Jpb3BoeXNpY2lzdCBcdTAwQjcgS2luZ1xcJ3MgQ29sbGVnZSBMb25kb24nLFxuICAgIHN1bW1hcnk6ICdQcm9kdWNlZCBlYXJseSB1bmlmb3JtIGNyeXN0YWxsaW5lIEROQSBmaWJlcnMsIGNhcHR1cmVkIGluaXRpYWwgWC1yYXkgZGlmZnJhY3Rpb24gaW1hZ2VzLCBhbmQgc3BlbnQgeWVhcnMgdmVyaWZ5aW5nIHRoZSBEb3VibGUgSGVsaXggbW9kZWwgd2l0aCBmdXJ0aGVyIFgtcmF5IGV4cGVyaW1lbnRzLicsXG4gICAgY2x1ZTogJ0tFWSBFVklERU5DRTogRWFybHkgY3J5c3RhbGxpbmUgRE5BIGZpYmVycyAmIGhlbGljYWwgdmVyaWZpY2F0aW9uLicsXG4gICAgdW5sb2NrUGhhc2U6IDIsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3dhdHNvbl9jcmljaycsXG4gICAgeWVhcjogJzE5NTMnLFxuICAgIG5hbWU6ICdKYW1lcyBXYXRzb24gJiBGcmFuY2lzIENyaWNrJyxcbiAgICByb2xlOiAnTW9sZWN1bGFyIE1vZGVsZXJzIFx1MDBCNyBDYXZlbmRpc2ggTGFiLCBDYW1icmlkZ2UnLFxuICAgIHN1bW1hcnk6ICdDb21iaW5lZCBGcmFua2xpblxcJ3MgUGhvdG8gNTEgaGVsaWNhbCBkaW1lbnNpb25zIHdpdGggQ2hhcmdhZmZcXCdzIGJhc2UtcGFpcmluZyByYXRpb3MgdG8gY29uc3RydWN0IHRoZSBhY2N1cmF0ZSAzRCBhbnRpcGFyYWxsZWwgRG91YmxlIEhlbGl4IG1vZGVsIHNob3dpbmcgaG93IEROQSBjb3BpZXMgaXRzZWxmLicsXG4gICAgY2x1ZTogJ0tFWSBFVklERU5DRTogM0QgY29tcGxlbWVudGFyeSBEb3VibGUgSGVsaXggc3ludGhlc2lzLicsXG4gICAgdW5sb2NrUGhhc2U6IDMsXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IEJBU0VTIH0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB0eXBlIHsgQmFzZVR5cGUsIEdhbWVTdGF0ZSwgUmVib3VuZEVmZmVjdCB9IGZyb20gJy4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgRHVzdE1vdGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU3Bhcmsge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG4gIHNpemU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIExhYlJlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcbiAgcHJpdmF0ZSBkdXN0OiBEdXN0TW90ZVtdID0gW107XG4gIHByaXZhdGUgc3BhcmtzOiBTcGFya1tdID0gW107XG4gIHByaXZhdGUgaGVsaXhTcGluID0gMDtcbiAgcHJpdmF0ZSBtYW51YWxTcGluT2Zmc2V0ID0gMDtcbiAgcHJpdmF0ZSBzaGFrZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSByZWJvdW5kOiBSZWJvdW5kRWZmZWN0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbGFzdFJ1bmdTY3JlZW5Qb3MgPSB7IHg6IDY0MCwgeTogMzIwIH07XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGNvbnRleHQgPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWNvbnRleHQpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGluaXRpYWxpemUgMkQgY2FudmFzIGNvbnRleHQnKTtcbiAgICB9XG4gICAgdGhpcy5jdHggPSBjb250ZXh0O1xuICAgIHRoaXMuaW5pdER1c3QoKTtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0RHVzdCgpOiB2b2lkIHtcbiAgICB0aGlzLmR1c3QgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQyOyBpKyspIHtcbiAgICAgIHRoaXMuZHVzdC5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMDEyLFxuICAgICAgICB2eTogLTAuMDA0IC0gTWF0aC5yYW5kb20oKSAqIDAuMDEsXG4gICAgICAgIHI6IDAuOSArIE1hdGgucmFuZG9tKCkgKiAxLjgsXG4gICAgICAgIGFscGhhOiAwLjEyICsgTWF0aC5yYW5kb20oKSAqIDAuMjUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICByZXNpemUoKTogdm9pZCB7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gTWF0aC5tYXgoMzIwLCB3aW5kb3cuaW5uZXJXaWR0aCk7XG4gICAgdGhpcy5oZWlnaHQgPSBNYXRoLm1heCgzMjAsIHdpbmRvdy5pbm5lckhlaWdodCk7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZCh0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgfVxuXG4gIGFkZE1hbnVhbFNwaW4oZGVsdGFSYWQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMubWFudWFsU3Bpbk9mZnNldCArPSBkZWx0YVJhZDtcbiAgfVxuXG4gIHRyaWdnZXJTbmFwU3BhcmtzKGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB7IHgsIHkgfSA9IHRoaXMubGFzdFJ1bmdTY3JlZW5Qb3M7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxODsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIDE4ICsgTWF0aC5yYW5kb20oKSAqIDAuMjU7XG4gICAgICBjb25zdCBzcGQgPSA3MCArIE1hdGgucmFuZG9tKCkgKiAxNDA7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuMjUsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzaXplOiAyICsgTWF0aC5yYW5kb20oKSAqIDIuNSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHRyaWdnZXJSZWJvdW5kKHJ1bmdJbmRleDogbnVtYmVyLCBhdHRlbXB0ZWRCYXNlOiBCYXNlVHlwZSk6IHZvaWQge1xuICAgIHRoaXMucmVib3VuZCA9IHtcbiAgICAgIHJ1bmdJbmRleCxcbiAgICAgIGF0dGVtcHRlZEJhc2UsXG4gICAgICB0aW1lcjogMCxcbiAgICAgIGR1cmF0aW9uOiAwLjUyLFxuICAgIH07XG4gICAgdGhpcy5zaGFrZVRpbWVyID0gMC4yNjtcbiAgICBjb25zdCB7IHgsIHkgfSA9IHRoaXMubGFzdFJ1bmdTY3JlZW5Qb3M7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNjsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiBNYXRoLlBJICogMS4zO1xuICAgICAgY29uc3Qgc3BkID0gODUgKyBNYXRoLnJhbmRvbSgpICogMTQwO1xuICAgICAgdGhpcy5zcGFya3MucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIHNwZCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC4zOCArIE1hdGgucmFuZG9tKCkgKiAwLjIsXG4gICAgICAgIGNvbG9yOiAnI2ZmNWE3OCcsXG4gICAgICAgIHNpemU6IDIuMiArIE1hdGgucmFuZG9tKCkgKiAyLjQsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICB1cGRhdGUoZHQ6IG51bWJlciwgc3RhdGU6IEdhbWVTdGF0ZSk6IHZvaWQge1xuICAgIHRoaXMuaGVsaXhTcGluICs9IGR0ICogKHN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJyA/IDAuNTIgOiAwLjQ1KTtcbiAgICBpZiAodGhpcy5zaGFrZVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5zaGFrZVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5zaGFrZVRpbWVyIC0gZHQpO1xuICAgIH1cbiAgICBpZiAodGhpcy5yZWJvdW5kKSB7XG4gICAgICB0aGlzLnJlYm91bmQudGltZXIgKz0gZHQ7XG4gICAgICBpZiAodGhpcy5yZWJvdW5kLnRpbWVyID49IHRoaXMucmVib3VuZC5kdXJhdGlvbikge1xuICAgICAgICB0aGlzLnJlYm91bmQgPSBudWxsO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLmR1c3QpIHtcbiAgICAgIG0ueCArPSBtLnZ4ICogZHQ7XG4gICAgICBtLnkgKz0gbS52eSAqIGR0O1xuICAgICAgaWYgKG0ueSA8IC0wLjAyKSB7XG4gICAgICAgIG0ueSA9IDEuMDI7XG4gICAgICAgIG0ueCA9IE1hdGgucmFuZG9tKCk7XG4gICAgICB9XG4gICAgICBpZiAobS54IDwgLTAuMDIpIG0ueCA9IDEuMDI7XG4gICAgICBpZiAobS54ID4gMS4wMikgbS54ID0gLTAuMDI7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zcGFya3NbaV07XG4gICAgICBzLmxpZmUgKz0gZHQ7XG4gICAgICBzLnggKz0gcy52eCAqIGR0O1xuICAgICAgcy55ICs9IHMudnkgKiBkdDtcbiAgICAgIHMudnggKj0gMC45NDtcbiAgICAgIHMudnkgKj0gMC45NDtcbiAgICAgIGlmIChzLmxpZmUgPj0gcy5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMuc3BhcmtzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZW5kZXIoc3RhdGU6IEdhbWVTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNjYWxlKHRoaXMuZHByLCB0aGlzLmRwcik7XG5cbiAgICAvLyBTdWJ0bGUgbWljcm8tc2hha2Ugb24gbWlzbWF0Y2ggcmVib3VuZFxuICAgIGlmICh0aGlzLnNoYWtlVGltZXIgPiAwKSB7XG4gICAgICBjb25zdCBtYWcgPSAodGhpcy5zaGFrZVRpbWVyIC8gMC4yNikgKiA1O1xuICAgICAgY3R4LnRyYW5zbGF0ZSgoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiBtYWcgKiAyLCAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiBtYWcgKiAyKTtcbiAgICB9XG5cbiAgICB0aGlzLmRyYXdEYXJrcm9vbUJhY2tkcm9wKGN0eCwgc3RhdGUpO1xuXG4gICAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5kcmF3VGl0bGVIZWxpeEJhY2tkcm9wKGN0eCwgc3RhdGUuZWxhcHNlZCk7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5waGFzZSA9PT0gMSkge1xuICAgICAgdGhpcy5kcmF3UGhhc2UxQmVuY2goY3R4LCBzdGF0ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZHJhd0hlbGl4U3RhZ2UoY3R4LCBzdGF0ZSk7XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3U3BhcmtzKGN0eCk7XG5cbiAgICAvLyBQaG90byA1MSBjYW1lcmEgc2h1dHRlciBmbGFzaFxuICAgIGlmIChzdGF0ZS5jYWxpYnJhdGlvbi5jYXB0dXJlRmxhc2ggPiAwKSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjE1LCAyNTAsIDI1NSwgJHtzdGF0ZS5jYWxpYnJhdGlvbi5jYXB0dXJlRmxhc2ggKiAwLjgyfSlgO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RGFya3Jvb21CYWNrZHJvcChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc3RhdGU6IEdhbWVTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmhlaWdodDtcblxuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQodyAqIDAuNSwgaCAqIDAuNDIsIDQwLCB3ICogMC41LCBoICogMC41LCBNYXRoLm1heCh3LCBoKSAqIDAuNzgpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICcjMGMxYzMxJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMC41NSwgJyMwNzExMjAnKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAnIzAzMDcwZScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIFN1YnRsZSBkYXJrcm9vbSBvcHRpY2FsIGJlbmNoIGdyaWRcbiAgICBjb25zdCBncmlkU3RlcCA9IHcgPCA2NDAgPyAzMiA6IDQ0O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDQ2LCAyNDIsIDI1NSwgMC4wNDUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgeCA9ICh3ICUgZ3JpZFN0ZXApICogMC41OyB4IDwgdzsgeCArPSBncmlkU3RlcCkge1xuICAgICAgY3R4Lm1vdmVUbyh4LCAwKTtcbiAgICAgIGN0eC5saW5lVG8oeCwgaCk7XG4gICAgfVxuICAgIGZvciAobGV0IHkgPSAoaCAlIGdyaWRTdGVwKSAqIDAuNTsgeSA8IGg7IHkgKz0gZ3JpZFN0ZXApIHtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgeSk7XG4gICAgICBjdHgubGluZVRvKHcsIHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBTdWJ0bGUgd2FybSBhbWJlciBkYXJrcm9vbSBzYWZlbGlnaHQgZ2xvdyBpbiB0b3AgY29ybmVyXG4gICAgY29uc3Qgc2FmZUdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQodyAqIDAuOSwgaCAqIDAuMDgsIDEwLCB3ICogMC45LCBoICogMC4wOCwgTWF0aC5taW4odywgaCkgKiAwLjQpO1xuICAgIHNhZmVHcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsIDE2OCwgNjAsIDAuMDgpJyk7XG4gICAgc2FmZUdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwgMTY4LCA2MCwgMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gc2FmZUdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gRHJpZnRpbmcgZGFya3Jvb20gZHVzdCBtb3Rlc1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLmR1c3QpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgxNDEsIDIzOCwgMjU1LCAke20uYWxwaGEgKiAoc3RhdGUucGhhc2UgPT09IDEgPyAwLjkgOiAwLjcpfSlgO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhtLnggKiB3LCBtLnkgKiBoLCBtLnIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VGl0bGVIZWxpeEJhY2tkcm9wKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBlbGFwc2VkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9IHRoaXMud2lkdGggKiAwLjU7XG4gICAgY29uc3QgY3kgPSB0aGlzLmhlaWdodCAqIDAuNTtcblxuICAgIC8vIFN1YnRsZSBYLXJheSBkaWZmcmFjdGlvbiBjcm9zc2hhaXJzIGJlaGluZCB0aXRsZSBjYXJkXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKGN4LCBjeSk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNDYsIDI0MiwgMjU1LCAwLjA5KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICBjb25zdCBtYXhSID0gTWF0aC5taW4odGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpICogMC40NDtcbiAgICBmb3IgKGxldCByID0gbWF4UiAqIDAuMzU7IHIgPD0gbWF4UjsgciArPSBtYXhSICogMC4yMikge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygwLCAwLCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIC8vIEZhaW50IFggcGF0dGVybiBhdXJhXG4gICAgY29uc3QgdGlsdCA9IDAuNTg7XG4gICAgZm9yIChjb25zdCBzaWduIG9mIFstMSwgMV0pIHtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDQ2LCAyNDIsIDI1NSwgMC4xNCknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKC1NYXRoLmNvcyh0aWx0KSAqIG1heFIsIC1NYXRoLnNpbih0aWx0KSAqIG1heFIgKiBzaWduKTtcbiAgICAgIGN0eC5saW5lVG8oTWF0aC5jb3ModGlsdCkgKiBtYXhSLCBNYXRoLnNpbih0aWx0KSAqIG1heFIgKiBzaWduKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIEFuaW1hdGVkIGRpYWdvbmFsIGdsb3dpbmcgRG91YmxlIEhlbGl4IHN3ZWVwaW5nIGFjcm9zcyB0aGUgdmlld3BvcnRcbiAgICBjb25zdCBzdGVwcyA9IDI4O1xuICAgIGNvbnN0IHNwYW4gPSBNYXRoLm1heCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjkyO1xuICAgIGNvbnN0IGFtcCA9IE1hdGgubWluKHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KSAqIDAuMTE7XG4gICAgY29uc3QgYmFzZUNvbG9ycyA9IFsnIzJlZjJmZicsICcjZmZiODRkJywgJyMzZGZmYjUnLCAnI2I2ODhmZiddO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKGN4LCBjeSk7XG4gICAgY3R4LnJvdGF0ZSgtMC4yOCk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSBpIC8gKHN0ZXBzIC0gMSk7XG4gICAgICBjb25zdCB4ID0gKHQgLSAwLjUpICogc3BhbjtcbiAgICAgIGNvbnN0IHBoYXNlID0gdCAqIE1hdGguUEkgKiAzLjQgKyBlbGFwc2VkICogMS4xO1xuICAgICAgY29uc3QgeTEgPSBNYXRoLnNpbihwaGFzZSkgKiBhbXA7XG4gICAgICBjb25zdCB5MiA9IC15MTtcbiAgICAgIGNvbnN0IGRlcHRoID0gTWF0aC5jb3MocGhhc2UpO1xuXG4gICAgICAvLyBSdW5nXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBiYXNlQ29sb3JzW2kgJSA0XTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuMjIgKyAoZGVwdGggKyAxKSAqIDAuMTQ7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgeTEpO1xuICAgICAgY3R4LmxpbmVUbyh4LCB5Mik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIEJhY2tib25lIG5vZGVzXG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjM1ICsgKGRlcHRoICsgMSkgKiAwLjI1O1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMmVmMmZmJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoeCwgeTEsIDMuNiArIGRlcHRoICogMS4xLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMzZGZmYjUnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyh4LCB5MiwgMy42IC0gZGVwdGggKiAxLjEsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U2FmZVN0YWdlQm91bmRzKHN0YXRlOiBHYW1lU3RhdGUpOiB7IHRvcFk6IG51bWJlcjsgYm90dG9tWTogbnVtYmVyOyBoZWlnaHQ6IG51bWJlciB9IHtcbiAgICBjb25zdCBodWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJhcicpO1xuICAgIGNvbnN0IGRvY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYm90dG9tLWRvY2snKTtcbiAgICBjb25zdCBodWRSZWN0ID0gaHVkICYmICFodWQuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSA/IGh1ZC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKSA6IG51bGw7XG4gICAgY29uc3QgZG9ja1JlY3QgPSBkb2NrID8gZG9jay5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKSA6IG51bGw7XG5cbiAgICBjb25zdCB0b3BZID0gaHVkUmVjdCA/IE1hdGgubWF4KDUyLCBodWRSZWN0LmJvdHRvbSArIDE0KSA6IDY0O1xuICAgIGxldCBib3R0b21ZID0gdGhpcy5oZWlnaHQgLSAyMDtcbiAgICBpZiAoc3RhdGUucGhhc2UgPT09IDMgJiYgIXN0YXRlLmluc3BlY3RpbmdIZWxpeCkge1xuICAgICAgYm90dG9tWSA9IHRoaXMuaGVpZ2h0IC0gMjQ7XG4gICAgfSBlbHNlIGlmIChkb2NrUmVjdCAmJiBkb2NrUmVjdC5oZWlnaHQgPiAxMCkge1xuICAgICAgYm90dG9tWSA9IE1hdGgubWF4KHRvcFkgKyAxMTAsIGRvY2tSZWN0LnRvcCAtIDEyKTtcbiAgICB9XG4gICAgcmV0dXJuIHsgdG9wWSwgYm90dG9tWSwgaGVpZ2h0OiBNYXRoLm1heCgxMTAsIGJvdHRvbVkgLSB0b3BZKSB9O1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGhhc2UxQmVuY2goY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHN0YXRlOiBHYW1lU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBjYWwgPSBzdGF0ZS5jYWxpYnJhdGlvbjtcbiAgICBjb25zdCBib3VuZHMgPSB0aGlzLmdldFNhZmVTdGFnZUJvdW5kcyhzdGF0ZSk7XG4gICAgY29uc3QgdG9wTWFyZ2luID0gYm91bmRzLnRvcFk7XG4gICAgY29uc3Qgc3RhZ2VIID0gYm91bmRzLmhlaWdodDtcbiAgICBjb25zdCBzdGFnZUN5ID0gdG9wTWFyZ2luICsgc3RhZ2VIICogMC41O1xuICAgIGNvbnN0IGlzUG9ydHJhaXQgPSB3IDwgNjgwO1xuXG4gICAgaWYgKGlzUG9ydHJhaXQpIHtcbiAgICAgIC8vIFBvcnRyYWl0IGxheW91dDogZml0IGZpbG0gcGxhdGUgKyBvcHRpb25hbCBvc2NpbGxvc2NvcGUgY2xlYW5seSBpbnNpZGUgbWVhc3VyZWQgc3RhZ2UgYm91bmRzXG4gICAgICBjb25zdCBzaG93T3NjID0gc3RhZ2VIID49IDI4NTtcbiAgICAgIGNvbnN0IG9zY0ggPSBzaG93T3NjID8gTWF0aC5taW4oNzIsIHN0YWdlSCAqIDAuMjQpIDogMDtcbiAgICAgIGNvbnN0IGF2YWlsRm9yUGxhdGUgPSBzdGFnZUggLSAoc2hvd09zYyA/IG9zY0ggKyAzMCA6IDI0KTtcbiAgICAgIGNvbnN0IHBsYXRlUiA9IE1hdGgubWF4KDU0LCBNYXRoLm1pbih3ICogMC4zNCwgYXZhaWxGb3JQbGF0ZSAqIDAuNDUpKTtcbiAgICAgIGNvbnN0IHBsYXRlQ3kgPSB0b3BNYXJnaW4gKyBwbGF0ZVIgKyAoc2hvd09zYyA/IDggOiAoc3RhZ2VIIC0gcGxhdGVSICogMiAtIDE4KSAqIDAuNSk7XG4gICAgICB0aGlzLmRyYXdQaG90bzUxUGxhdGUoY3R4LCB3ICogMC41LCBwbGF0ZUN5LCBwbGF0ZVIsIHN0YXRlKTtcblxuICAgICAgaWYgKHNob3dPc2MpIHtcbiAgICAgICAgY29uc3Qgb3NjVyA9IE1hdGgubWluKHcgLSAzMiwgMzYwKTtcbiAgICAgICAgY29uc3Qgb3NjWSA9IHBsYXRlQ3kgKyBwbGF0ZVIgKyAyNDtcbiAgICAgICAgdGhpcy5kcmF3T3NjaWxsb3Njb3BlKGN0eCwgKHcgLSBvc2NXKSAqIDAuNSwgb3NjWSwgb3NjVywgb3NjSCwgc3RhdGUpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBXaWRlIC8gTGFuZHNjYXBlIGxheW91dDogW1gtUmF5IEVtaXR0ZXJdIC0tLT4gW1Bob3RvIDUxIEZpbG0gUGxhdGVdIHwgW09zY2lsbG9zY29wZV1cbiAgICAgIGNvbnN0IHBsYXRlUiA9IE1hdGgubWF4KDYyLCBNYXRoLm1pbihzdGFnZUggKiAwLjQyLCB3ICogMC4xNywgMTY4KSk7XG4gICAgICBjb25zdCBwbGF0ZUN4ID0gdyAqIDAuNDY7XG4gICAgICBjb25zdCBwbGF0ZUN5ID0gc3RhZ2VDeSAtIDQ7XG5cbiAgICAgIC8vIExlZnQ6IFgtcmF5IHR1YmUgKyBjcnlzdGFsbGl6ZWQgRE5BIGZpYmVyIHNhbXBsZSArIGJlYW0gY29uZVxuICAgICAgY29uc3QgZW1pdHRlclggPSBNYXRoLm1heCgzNiwgcGxhdGVDeCAtIHBsYXRlUiAtIE1hdGgubWluKDIzMCwgdyAqIDAuMjIpKTtcbiAgICAgIGNvbnN0IGZpYmVyWCA9IGVtaXR0ZXJYICsgKHBsYXRlQ3ggLSBwbGF0ZVIgLSBlbWl0dGVyWCkgKiAwLjU2O1xuICAgICAgdGhpcy5kcmF3WHJheUFwcGFyYXR1cyhjdHgsIGVtaXR0ZXJYLCBmaWJlclgsIHBsYXRlQ3ggLSBwbGF0ZVIsIHBsYXRlQ3ksIHBsYXRlUiwgc3RhdGUpO1xuXG4gICAgICAvLyBDZW50ZXI6IFBob3RvIDUxIERhcmtyb29tIEZpbG0gUGxhdGVcbiAgICAgIHRoaXMuZHJhd1Bob3RvNTFQbGF0ZShjdHgsIHBsYXRlQ3gsIHBsYXRlQ3ksIHBsYXRlUiwgc3RhdGUpO1xuXG4gICAgICAvLyBSaWdodDogTGl2ZSBXYXZlIEludGVyZmVyZW5jZSBPc2NpbGxvc2NvcGVcbiAgICAgIGNvbnN0IG9zY1ggPSBwbGF0ZUN4ICsgcGxhdGVSICsgTWF0aC5taW4oMzQsIHcgKiAwLjAzKTtcbiAgICAgIGNvbnN0IG9zY1cgPSBNYXRoLm1heCgxNTAsIE1hdGgubWluKDI4MCwgdyAtIG9zY1ggLSAyNCkpO1xuICAgICAgY29uc3Qgb3NjSCA9IE1hdGgubWluKHBsYXRlUiAqIDEuNDUsIDIwMCk7XG4gICAgICBpZiAob3NjVyA+PSAxNDUpIHtcbiAgICAgICAgdGhpcy5kcmF3T3NjaWxsb3Njb3BlKGN0eCwgb3NjWCwgcGxhdGVDeSAtIG9zY0ggKiAwLjUsIG9zY1csIG9zY0gsIHN0YXRlKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgaGVscGVyIHN0YXR1cyBwaWxsIGlmIGNhcHR1cmVkXG4gICAgaWYgKGNhbC5jYXB0dXJlZCAmJiAhaXNQb3J0cmFpdCkge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxM3B4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjM2RmZmI1JztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dCgnUEhPVE8gNTEgTE9DS0VEIFx1MDBCNyBIRUxJWCBQQVJBTUVURVJTIFVOTE9DS0VEJywgdyAqIDAuNSwgdG9wTWFyZ2luICsgOCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1hyYXlBcHBhcmF0dXMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgZW1pdHRlclg6IG51bWJlcixcbiAgICBmaWJlclg6IG51bWJlcixcbiAgICBwbGF0ZUxlZnRYOiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICBwbGF0ZVI6IG51bWJlcixcbiAgICBzdGF0ZTogR2FtZVN0YXRlXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGNhbCA9IHN0YXRlLmNhbGlicmF0aW9uO1xuICAgIGNvbnN0IHB1bHNlID0gMC42NSArIDAuMzUgKiBNYXRoLnNpbihzdGF0ZS5lbGFwc2VkICogKDMgKyBjYWwuZnJlcXVlbmN5ICogMC44KSk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIC8vIFgtcmF5IGJlYW0gZnJvbSBlbWl0dGVyIHRvIEROQSBmaWJlclxuICAgIGNvbnN0IGJlYW1HcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KGVtaXR0ZXJYLCBjeSwgZmliZXJYLCBjeSk7XG4gICAgYmVhbUdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDQ2LCAyNDIsIDI1NSwgMC44NSknKTtcbiAgICBiZWFtR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNDYsIDI0MiwgMjU1LCAwLjM1KScpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGJlYW1HcmFkO1xuICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGVtaXR0ZXJYICsgMjIsIGN5KTtcbiAgICBjdHgubGluZVRvKGZpYmVyWCwgY3kpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIERpZmZyYWN0aW9uIGZhbiBjb25lIGZyb20gRE5BIGZpYmVyIG9udG8gZmlsbSBwbGF0ZVxuICAgIGNvbnN0IGZhbkdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoZmliZXJYLCBjeSwgcGxhdGVMZWZ0WCArIDEyLCBjeSk7XG4gICAgZmFuR3JhZC5hZGRDb2xvclN0b3AoMCwgYHJnYmEoNDYsIDI0MiwgMjU1LCAkezAuMjYgKiBwdWxzZX0pYCk7XG4gICAgZmFuR3JhZC5hZGRDb2xvclN0b3AoMSwgYHJnYmEoNjEsIDI1NSwgMTgxLCAkezAuMDUgKyBjYWwuc2lnbmFsTG9jayAqIDAuMTR9KWApO1xuICAgIGN0eC5maWxsU3R5bGUgPSBmYW5HcmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGZpYmVyWCwgY3kpO1xuICAgIGN0eC5saW5lVG8ocGxhdGVMZWZ0WCArIDEwLCBjeSAtIHBsYXRlUiAqIDAuNzgpO1xuICAgIGN0eC5saW5lVG8ocGxhdGVMZWZ0WCArIDEwLCBjeSArIHBsYXRlUiAqIDAuNzgpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gWC1yYXkgVHViZSBIb3VzaW5nXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMGUyMDM4JztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg0NiwgMjQyLCAyNTUsIDAuNjUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgucm91bmRSZWN0KGVtaXR0ZXJYIC0gMjQsIGN5IC0gMjIsIDQ4LCA0NCwgOCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBFbWl0dGVyIGdsb3dpbmcgY29yZVxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzJlZjJmZic7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoZW1pdHRlclggKyAxNCwgY3ksIDQuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBETkEgRmliZXIgSG9sZGVyICh2ZXJ0aWNhbCBnbG93aW5nIGZpYmVyKVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMTg0LCA3NywgMC44KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oZmliZXJYLCBjeSAtIDM2KTtcbiAgICBjdHgubGluZVRvKGZpYmVyWCwgY3kgLSAxNik7XG4gICAgY3R4Lm1vdmVUbyhmaWJlclgsIGN5ICsgMTYpO1xuICAgIGN0eC5saW5lVG8oZmliZXJYLCBjeSArIDM2KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBIeWRyYXRlZCBETkEgZmliZXIgc2hpbW1lclxuICAgIGNvbnN0IGh5ZHJSYXRpbyA9IChjYWwuaHlkcmF0aW9uIC0gNDApIC8gNTU7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoNjEsIDI1NSwgMTgxLCAkezAuNDUgKyBoeWRyUmF0aW8gKiAwLjU1fSlgO1xuICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGZpYmVyWCwgY3kgLSAxNSk7XG4gICAgY3R4LmxpbmVUbyhmaWJlclgsIGN5ICsgMTUpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIExhYmVsc1xuICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzllYjZjYyc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC5maWxsVGV4dCgnWC1SQVkgVFVCRScsIGVtaXR0ZXJYLCBjeSArIDQwKTtcbiAgICBjdHguZmlsbFRleHQoJ0ROQSBGSUJFUicsIGZpYmVyWCwgY3kgKyA1Mik7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1Bob3RvNTFQbGF0ZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcjogbnVtYmVyLFxuICAgIHN0YXRlOiBHYW1lU3RhdGVcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY2FsID0gc3RhdGUuY2FsaWJyYXRpb247XG4gICAgY29uc3QgYW5nbGVFcnIgPSAoY2FsLmFuZ2xlIC0gY2FsLnRhcmdldEFuZ2xlKSAvIDMwOyAgICAgIC8vIC0xLi4xXG4gICAgY29uc3QgZnJlcUVyciA9IChjYWwuZnJlcXVlbmN5IC0gY2FsLnRhcmdldEZyZXF1ZW5jeSkgLyAzLjU7XG4gICAgY29uc3QgaHlkckVyciA9IE1hdGguYWJzKGNhbC5oeWRyYXRpb24gLSBjYWwudGFyZ2V0SHlkcmF0aW9uKSAvIDM1O1xuICAgIGNvbnN0IGxvY2sgPSBjYWwuc2lnbmFsTG9jaztcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZShjeCwgY3kpO1xuXG4gICAgLy8gT3V0ZXIgZGFya3Jvb20gZmlsbSBmcmFtZSByaW5nXG4gICAgY29uc3Qgb3V0ZXJHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KDAsIDAsIHIgKiAwLjE1LCAwLCAwLCByKTtcbiAgICBvdXRlckdyYWQuYWRkQ29sb3JTdG9wKDAsICcjMDcxNDIyJyk7XG4gICAgb3V0ZXJHcmFkLmFkZENvbG9yU3RvcCgwLjg1LCAnIzA0MGIxNCcpO1xuICAgIG91dGVyR3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwYjFjMzAnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gb3V0ZXJHcmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDAsIDAsIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gbG9jayA+PSAwLjkyID8gJyMzZGZmYjUnIDogJ3JnYmEoNDYsIDI0MiwgMjU1LCAwLjU1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IGxvY2sgPj0gMC45MiA/IDIuOCA6IDEuODtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBDbGlwIGRpZmZyYWN0aW9uIHBhdHRlcm4gaW5zaWRlIHRoZSBmaWxtIHBsYXRlXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAwLCByIC0gMywgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICAvLyBDcm9zc2hhaXIgbWVhc3VyZW1lbnQgZ3JpZFxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0MSwgMjM4LCAyNTUsIDAuMTQpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygtciwgMCk7XG4gICAgY3R4LmxpbmVUbyhyLCAwKTtcbiAgICBjdHgubW92ZVRvKDAsIC1yKTtcbiAgICBjdHgubGluZVRvKDAsIHIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFN1YnRsZSBjb25jZW50cmljIGNhbGlicmF0aW9uIHJpbmdzXG4gICAgZm9yIChjb25zdCBmcmFjIG9mIFswLjMyLCAwLjYyLCAwLjg4XSkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygwLCAwLCByICogZnJhYywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIFJvdGF0ZSBYLXBhdHRlcm4gYnkgYmVhbSBhbmdsZSBvZmZzZXRcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5yb3RhdGUoYW5nbGVFcnIgKiAwLjY1KTtcblxuICAgIC8vIERyYXcgdGhlIGljb25pYyBQaG90byA1MSBYLWNyb3NzIGxheWVyIGxpbmVzIVxuICAgIC8vIFJlYWwgUGhvdG8gNTEgaGFzIGxheWVyIGxpbmVzIDEsIDIsIDMsIChNSVNTSU5HIDQhKSwgNSwgNiwgNywgOCwgOSwgYW5kIHN0cm9uZyBtZXJpZGlhbiBjYXAgYXQgMTBcbiAgICBjb25zdCB4QXJtVGlsdCA9IDAuNjAgKyBhbmdsZUVyciAqIDAuMjI7IC8vIH4zNCBkZWdyZWVzIGhhbGYtYW5nbGUgd2hlbiBhbGlnbmVkXG4gICAgY29uc3QgbGF5ZXJTcGFjaW5nID0gKHIgKiAwLjA4MikgKiAoMSArIGZyZXFFcnIgKiAwLjMyKTtcbiAgICBjb25zdCBzbWVhciA9IE1hdGgubWluKDEsIGh5ZHJFcnIgKiAxLjE1ICsgTWF0aC5hYnMoZnJlcUVycikgKiAwLjM1KTtcblxuICAgIGNvbnN0IGxheWVycyA9IFsxLCAyLCAzLCA1LCA2LCA3LCA4LCA5XTtcbiAgICBmb3IgKGNvbnN0IGxheWVyIG9mIGxheWVycykge1xuICAgICAgZm9yIChjb25zdCB2U2lnbiBvZiBbLTEsIDFdKSB7XG4gICAgICAgIGNvbnN0IHkgPSB2U2lnbiAqIGxheWVyICogbGF5ZXJTcGFjaW5nO1xuICAgICAgICBjb25zdCBhcm1YID0gTWF0aC5hYnMoeSkgKiBNYXRoLnRhbih4QXJtVGlsdCk7XG5cbiAgICAgICAgZm9yIChjb25zdCBoU2lnbiBvZiBbLTEsIDFdKSB7XG4gICAgICAgICAgY29uc3QgeCA9IGhTaWduICogYXJtWDtcbiAgICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdCh4LCB5KTtcbiAgICAgICAgICBpZiAoZGlzdCA+IHIgKiAwLjk1KSBjb250aW51ZTtcblxuICAgICAgICAgIC8vIEJhbmQgc2hhcnBuZXNzIGltcHJvdmVzIGRyYW1hdGljYWxseSBhcyBzbWVhciAtPiAwXG4gICAgICAgICAgY29uc3QgYXJjV2lkdGggPSAociAqIDAuMDcgKyBzbWVhciAqIHIgKiAwLjE0KSAqIChsYXllciA8PSAzID8gMS4xNSA6IDAuODUpO1xuICAgICAgICAgIGNvbnN0IGFyY0hlaWdodCA9IDIuNiArIHNtZWFyICogOS41O1xuICAgICAgICAgIGNvbnN0IGludGVuc2l0eSA9IE1hdGgubWF4KDAuMTgsICgxIC0gc21lYXIgKiAwLjYyKSAqIChsYXllciA8PSA1ID8gMC45NSA6IDAuNjUpKTtcblxuICAgICAgICAgIGNvbnN0IGdsb3cgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoeCwgeSwgMSwgeCwgeSwgTWF0aC5tYXgoYXJjV2lkdGgsIGFyY0hlaWdodCkgKiAxLjM1KTtcbiAgICAgICAgICBjb25zdCBjb3JlQ29sb3IgPSBsb2NrID49IDAuOTIgPyBgcmdiYSgxODAsIDI1NSwgMjQwLCAke2ludGVuc2l0eX0pYCA6IGByZ2JhKDEwNSwgMjMyLCAyNTUsICR7aW50ZW5zaXR5fSlgO1xuICAgICAgICAgIGdsb3cuYWRkQ29sb3JTdG9wKDAsIGNvcmVDb2xvcik7XG4gICAgICAgICAgZ2xvdy5hZGRDb2xvclN0b3AoMC41LCBgcmdiYSg0NiwgMjQyLCAyNTUsICR7aW50ZW5zaXR5ICogMC40Mn0pYCk7XG4gICAgICAgICAgZ2xvdy5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNDYsIDI0MiwgMjU1LCAwKScpO1xuXG4gICAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGdsb3c7XG4gICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGN0eC5lbGxpcHNlKHgsIHksIGFyY1dpZHRoLCBhcmNIZWlnaHQsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gTGF5ZXIgMTAgc3Ryb25nIG1lcmlkaWFuIGFyY3MgKHRvcCBhbmQgYm90dG9tIGRpYW1vbmQgY2FwcyByZXByZXNlbnRpbmcgMC4zNCBubSBiYXNlIHN0YWNraW5nKVxuICAgIGNvbnN0IGNhcFkgPSA5LjQgKiBsYXllclNwYWNpbmc7XG4gICAgaWYgKGNhcFkgPCByICogMC45Nikge1xuICAgICAgZm9yIChjb25zdCB2U2lnbiBvZiBbLTEsIDFdKSB7XG4gICAgICAgIGNvbnN0IHkgPSB2U2lnbiAqIGNhcFk7XG4gICAgICAgIGNvbnN0IGNhcFcgPSByICogKDAuMjQgKyBzbWVhciAqIDAuMTQpO1xuICAgICAgICBjb25zdCBjYXBIID0gNC41ICsgc21lYXIgKiA4O1xuICAgICAgICBjb25zdCBjYXBHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KDAsIHksIDEsIDAsIHksIGNhcFcpO1xuICAgICAgICBjYXBHcmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgyMjAsIDI1NSwgMjUwLCAkezAuOTUgLSBzbWVhciAqIDAuNX0pYCk7XG4gICAgICAgIGNhcEdyYWQuYWRkQ29sb3JTdG9wKDAuNTUsIGByZ2JhKDQ2LCAyNDIsIDI1NSwgJHswLjQyIC0gc21lYXIgKiAwLjJ9KWApO1xuICAgICAgICBjYXBHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg0NiwgMjQyLCAyNTUsIDApJyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBjYXBHcmFkO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5lbGxpcHNlKDAsIHksIGNhcFcsIGNhcEgsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDZW50cmFsIGJlYW1zdG9wIGhhbG9cbiAgICBjb25zdCBjZW50ZXJHbG93ID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KDAsIDAsIDIsIDAsIDAsIHIgKiAwLjI0KTtcbiAgICBjZW50ZXJHbG93LmFkZENvbG9yU3RvcCgwLCAncmdiYSg2LCAxNCwgMjQsIDAuOTUpJyk7XG4gICAgY2VudGVyR2xvdy5hZGRDb2xvclN0b3AoMC40NSwgJ3JnYmEoNDYsIDI0MiwgMjU1LCAwLjI1KScpO1xuICAgIGNlbnRlckdsb3cuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDQ2LCAyNDIsIDI1NSwgMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gY2VudGVyR2xvdztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAwLCByICogMC4yNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICBjdHgucmVzdG9yZSgpOyAvLyB1bnJvdGF0ZVxuXG4gICAgLy8gSWYgUGhvdG8gNTEgaXMgY2FwdHVyZWQgb3Igc2lnbmFsIGxvY2sgPj0gOTIlLCBzaG93IGNyaXNwIGhlbGljYWwgbWVhc3VyZW1lbnQgY2FsaXBlcnMhXG4gICAgaWYgKGNhbC5jYXB0dXJlZCB8fCBsb2NrID49IDAuOTIpIHtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDYxLCAyNTUsIDE4MSwgMC43OCknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgNF0pO1xuICAgICAgLy8gUGl0Y2ggY2FsaXBlclxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhyICogMC41MiwgLXIgKiAwLjUyKTtcbiAgICAgIGN0eC5saW5lVG8ociAqIDAuNTIsIHIgKiAwLjUyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjM2RmZmI1JztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgICBjdHguZmlsbFRleHQoJzMuNCBubScsIHIgKiAwLjU2LCAtNCk7XG4gICAgICBjdHguZmlsbFRleHQoJzEwIGJwJywgciAqIDAuNTYsIDEyKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpOyAvLyB1bmNsaXBcblxuICAgIC8vIFBsYXRlIGNhcHRpb24gYmVsb3cgY2lyY2xlXG4gICAgY3R4LmZvbnQgPSAnNzAwIDExcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGxvY2sgPj0gMC45MiA/ICcjM2RmZmI1JyA6ICcjOGRlZWZmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KFxuICAgICAgY2FsLmNhcHR1cmVkID8gJ1BIT1RPIDUxIFx1MDBCNyBCLUZPUk0gRE5BIExPQ0tFRCcgOiAnREFSS1JPT00gRklMTSBQTEFURSBcdTAwQjcgUEhPVE8gNTEnLFxuICAgICAgMCxcbiAgICAgIHIgKyAxNlxuICAgICk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd09zY2lsbG9zY29wZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgc3RhdGU6IEdhbWVTdGF0ZVxuICApOiB2b2lkIHtcbiAgICBjb25zdCBjYWwgPSBzdGF0ZS5jYWxpYnJhdGlvbjtcbiAgICBjdHguc2F2ZSgpO1xuXG4gICAgLy8gT3NjaWxsb3Njb3BlIGNoYXNzaXNcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNywgMTYsIDI4LCAwLjg4KSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gY2FsLnNpZ25hbExvY2sgPj0gMC45MiA/ICdyZ2JhKDYxLCAyNTUsIDE4MSwgMC43KScgOiAncmdiYSg0NiwgMjQyLCAyNTUsIDAuMzUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgucm91bmRSZWN0KHgsIHksIHcsIGgsIDEyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFRpdGxlXG4gICAgY3R4LmZvbnQgPSAnNzAwIDExcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjOWViNmNjJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgIGN0eC5maWxsVGV4dCgnV0FWRSBPU0NJTExPU0NPUEUnLCB4ICsgMTAsIHkgKyAxNik7XG5cbiAgICBjb25zdCBwbG90WCA9IHggKyAxMDtcbiAgICBjb25zdCBwbG90WSA9IHkgKyAyNDtcbiAgICBjb25zdCBwbG90VyA9IHcgLSAyMDtcbiAgICBjb25zdCBwbG90SCA9IGggLSAzNDtcbiAgICBjb25zdCBtaWRZID0gcGxvdFkgKyBwbG90SCAqIDAuNTtcblxuICAgIC8vIENlbnRlciBheGlzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQxLCAyMzgsIDI1NSwgMC4xNiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHBsb3RYLCBtaWRZKTtcbiAgICBjdHgubGluZVRvKHBsb3RYICsgcGxvdFcsIG1pZFkpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFJlZmVyZW5jZSB0YXJnZXQgd2F2ZSAoZGFzaGVkIGVtZXJhbGQpXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNjEsIDI1NSwgMTgxLCAwLjQ1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICBjdHguc2V0TGluZURhc2goWzQsIDRdKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gNDg7IGkrKykge1xuICAgICAgY29uc3QgdCA9IGkgLyA0ODtcbiAgICAgIGNvbnN0IHB4ID0gcGxvdFggKyB0ICogcGxvdFc7XG4gICAgICBjb25zdCBweSA9IG1pZFkgKyBNYXRoLnNpbih0ICogTWF0aC5QSSAqIDQgLSBzdGF0ZS5lbGFwc2VkICogMy4yKSAqIChwbG90SCAqIDAuMzYpO1xuICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyhweCwgcHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIC8vIFBsYXllciBsaXZlIFgtcmF5IHdhdmUgKGN5YW4gLT4gZW1lcmFsZCBhcyBsb2NrIGFwcHJvYWNoZXMgMTAwJSlcbiAgICBjb25zdCBmcmVxUmF0aW8gPSBjYWwuZnJlcXVlbmN5IC8gY2FsLnRhcmdldEZyZXF1ZW5jeTtcbiAgICBjb25zdCBwaGFzZVNoaWZ0ID0gKChjYWwuYW5nbGUgLSBjYWwudGFyZ2V0QW5nbGUpIC8gMzApICogMS45O1xuICAgIGNvbnN0IGFtcFNjYWxlID0gTWF0aC5tYXgoMC4zNSwgMSAtIE1hdGguYWJzKGNhbC5oeWRyYXRpb24gLSBjYWwudGFyZ2V0SHlkcmF0aW9uKSAvIDY1KTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBjYWwuc2lnbmFsTG9jayA+PSAwLjkyID8gJyMzZGZmYjUnIDogJyMyZWYyZmYnO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDYwOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSBpIC8gNjA7XG4gICAgICBjb25zdCBweCA9IHBsb3RYICsgdCAqIHBsb3RXO1xuICAgICAgY29uc3QgcHkgPVxuICAgICAgICBtaWRZICtcbiAgICAgICAgTWF0aC5zaW4odCAqIE1hdGguUEkgKiA0ICogZnJlcVJhdGlvIC0gc3RhdGUuZWxhcHNlZCAqIDMuMiArIHBoYXNlU2hpZnQpICpcbiAgICAgICAgICAocGxvdEggKiAwLjM2ICogYW1wU2NhbGUpO1xuICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyhweCwgcHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SGVsaXhTdGFnZShjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc3RhdGU6IEdhbWVTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGJvdW5kcyA9IHRoaXMuZ2V0U2FmZVN0YWdlQm91bmRzKHN0YXRlKTtcbiAgICBjb25zdCB0b2FzdE9mZnNldCA9IHcgPCA2ODAgPyAzMiA6IDI4O1xuICAgIGNvbnN0IHRvcE1hcmdpbiA9IGJvdW5kcy50b3BZICsgdG9hc3RPZmZzZXQ7XG4gICAgY29uc3Qgc3RhZ2VIID0gTWF0aC5tYXgoMTMwLCBib3VuZHMuYm90dG9tWSAtIHRvcE1hcmdpbik7XG4gICAgY29uc3QgY3ggPSB3ICogMC41O1xuICAgIGNvbnN0IHRvcFkgPSB0b3BNYXJnaW4gKyBzdGFnZUggKiAwLjA2O1xuICAgIGNvbnN0IGJvdFkgPSB0b3BNYXJnaW4gKyBzdGFnZUggKiAwLjk0O1xuICAgIGNvbnN0IGhlbGl4SCA9IGJvdFkgLSB0b3BZO1xuICAgIGNvbnN0IHJhZGl1c1ggPSBNYXRoLm1heCg1NCwgTWF0aC5taW4odyAqIDAuMiwgaGVsaXhIICogMC4yOSwgMTM4KSk7XG4gICAgY29uc3Qgc3BpbiA9IHRoaXMuaGVsaXhTcGluICsgdGhpcy5tYW51YWxTcGluT2Zmc2V0O1xuXG4gICAgY3R4LnNhdmUoKTtcblxuICAgIC8vIFN1YnRsZSBjYWxpcGVyIGd1aWRlcyAoMy40IG5tIHBpdGNoICYgMi4wIG5tIGRpYW1ldGVyKVxuICAgIGlmICh3ID49IDU0MCAmJiAoc3RhdGUucGhhc2UgPT09IDIgfHwgc3RhdGUuaW5zcGVjdGluZ0hlbGl4KSkge1xuICAgICAgY29uc3QgY2FsWCA9IGN4ICsgcmFkaXVzWCArIE1hdGgubWluKDY0LCB3ICogMC4wOCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg0NiwgMjQyLCAyNTUsIDAuMzUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgICBjdHguc2V0TGluZURhc2goWzQsIDRdKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oY2FsWCwgdG9wWSk7XG4gICAgICBjdHgubGluZVRvKGNhbFgsIGJvdFkpO1xuICAgICAgY3R4Lm1vdmVUbyhjYWxYIC0gOCwgdG9wWSk7XG4gICAgICBjdHgubGluZVRvKGNhbFggKyA4LCB0b3BZKTtcbiAgICAgIGN0eC5tb3ZlVG8oY2FsWCAtIDgsIGJvdFkpO1xuICAgICAgY3R4LmxpbmVUbyhjYWxYICsgOCwgYm90WSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgICBjdHguZm9udCA9ICc3MDAgMTJweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzhkZWVmZic7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgICAgY3R4LmZpbGxUZXh0KCdQSVRDSDogMy40IG5tJywgY2FsWCArIDEyLCAodG9wWSArIGJvdFkpICogMC41IC0gNik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM5ZWI2Y2MnO1xuICAgICAgY3R4LmZpbGxUZXh0KCcoMTAgYnAgLyB0dXJuKScsIGNhbFggKyAxMiwgKHRvcFkgKyBib3RZKSAqIDAuNSArIDEwKTtcblxuICAgICAgLy8gRGlhbWV0ZXIgY2FsaXBlciBhYm92ZSBoZWxpeFxuICAgICAgY29uc3QgZGlhWSA9IHRvcFkgLSAxNDtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDYxLCAyNTUsIDE4MSwgMC40NSknO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhjeCAtIHJhZGl1c1gsIGRpYVkpO1xuICAgICAgY3R4LmxpbmVUbyhjeCArIHJhZGl1c1gsIGRpYVkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjM2RmZmI1JztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dCgnV0lEVEg6IDIuMCBubScsIGN4LCBkaWFZIC0gNSk7XG4gICAgfVxuXG4gICAgLy8gQnVpbGQgYmFja2JvbmUgcG9seWxpbmUgc2FtcGxlIHBvaW50cyAoNDAgc21vb3RoIHN1YmRpdmlzaW9ucylcbiAgICBjb25zdCBzZWdzID0gNDA7XG4gICAgY29uc3Qgc3RyYW5kQTogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgejogbnVtYmVyIH1bXSA9IFtdO1xuICAgIGNvbnN0IHN0cmFuZEI6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHo6IG51bWJlciB9W10gPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzZWdzOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSBpIC8gc2VncztcbiAgICAgIGNvbnN0IHkgPSBib3RZIC0gdCAqIGhlbGl4SDtcbiAgICAgIGNvbnN0IHRoZXRhID0gdCAqIE1hdGguUEkgKiAyICsgc3BpbjtcbiAgICAgIHN0cmFuZEEucHVzaCh7IHg6IGN4ICsgTWF0aC5zaW4odGhldGEpICogcmFkaXVzWCwgeSwgejogTWF0aC5jb3ModGhldGEpIH0pO1xuICAgICAgc3RyYW5kQi5wdXNoKHsgeDogY3ggKyBNYXRoLnNpbih0aGV0YSArIE1hdGguUEkpICogcmFkaXVzWCwgeSwgejogTWF0aC5jb3ModGhldGEgKyBNYXRoLlBJKSB9KTtcbiAgICB9XG5cbiAgICAvLyBEcmF3IGJhY2staGFsZiBiYWNrYm9uZSBzZWdtZW50cyBmaXJzdFxuICAgIHRoaXMuZHJhd0JhY2tib25lTGF5ZXIoY3R4LCBzdHJhbmRBLCAnIzJlZjJmZicsIGZhbHNlKTtcbiAgICB0aGlzLmRyYXdCYWNrYm9uZUxheWVyKGN0eCwgc3RyYW5kQiwgJyMzZGZmYjUnLCBmYWxzZSk7XG5cbiAgICAvLyBEcmF3IGVhY2ggb2YgdGhlIDEwIHJ1bmdzXG4gICAgY29uc3QgdG90YWwgPSBzdGF0ZS5ydW5ncy5sZW5ndGg7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0b3RhbDsgaSsrKSB7XG4gICAgICBjb25zdCBydW5nID0gc3RhdGUucnVuZ3NbaV07XG4gICAgICBjb25zdCB0ID0gKGkgKyAwLjUpIC8gdG90YWw7XG4gICAgICBjb25zdCB5ID0gYm90WSAtIHQgKiBoZWxpeEg7XG4gICAgICBjb25zdCB0aGV0YSA9IHQgKiBNYXRoLlBJICogMiArIHNwaW47XG4gICAgICBjb25zdCBzaW5UID0gTWF0aC5zaW4odGhldGEpO1xuICAgICAgY29uc3QgY29zVCA9IE1hdGguY29zKHRoZXRhKTtcblxuICAgICAgY29uc3QgeExlZnQgPSBjeCArIHNpblQgKiByYWRpdXNYO1xuICAgICAgY29uc3QgeFJpZ2h0ID0gY3ggLSBzaW5UICogcmFkaXVzWDtcbiAgICAgIGNvbnN0IGlzQWN0aXZlID0gc3RhdGUucGhhc2UgPT09IDIgJiYgaSA9PT0gc3RhdGUuYWN0aXZlUnVuZ0luZGV4O1xuXG4gICAgICBpZiAoaXNBY3RpdmUpIHtcbiAgICAgICAgdGhpcy5sYXN0UnVuZ1NjcmVlblBvcyA9IHsgeDogKHhMZWZ0ICsgeFJpZ2h0KSAqIDAuNSwgeSB9O1xuICAgICAgfVxuXG4gICAgICBjb25zdCB0ZW1wbGF0ZU1ldGEgPSBCQVNFU1tydW5nLnRlbXBsYXRlQmFzZV07XG5cbiAgICAgIC8vIEFjdGl2ZSBydW5nIGhpZ2hsaWdodCBoYWxvXG4gICAgICBpZiAoaXNBY3RpdmUpIHtcbiAgICAgICAgY29uc3QgcHVsc2UgPSAwLjU1ICsgMC40NSAqIE1hdGguc2luKHN0YXRlLmVsYXBzZWQgKiA2KTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoNDYsIDI0MiwgMjU1LCAkezAuMzUgKyBwdWxzZSAqIDAuNDV9KWA7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5yb3VuZFJlY3QoY3ggLSByYWRpdXNYIC0gMjQsIHkgLSAxNSwgKHJhZGl1c1ggKyAyNCkgKiAyLCAzMCwgMTQpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIERyYXcgdGVtcGxhdGUgaGFsZi1ydW5nIChmcm9tIHhMZWZ0IHRvd2FyZCBjZW50ZXIpXG4gICAgICBjb25zdCBtaWRYID0gKHhMZWZ0ICsgeFJpZ2h0KSAqIDAuNTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHRlbXBsYXRlTWV0YS5jb2xvcjtcbiAgICAgIGN0eC5saW5lV2lkdGggPSBpc0FjdGl2ZSA/IDUuNSA6IDQuMjtcbiAgICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeExlZnQsIHkpO1xuICAgICAgY3R4LmxpbmVUbyhtaWRYICsgKHhMZWZ0IDwgeFJpZ2h0ID8gLTYgOiA2KSwgeSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIFRlbXBsYXRlIGJhc2UgYmFkZ2VcbiAgICAgIGNvbnN0IGJhZGdlQV9YID0geExlZnQgKyAobWlkWCAtIHhMZWZ0KSAqIDAuNDg7XG4gICAgICB0aGlzLmRyYXdCYXNlTm9kZShjdHgsIGJhZGdlQV9YLCB5LCBydW5nLnRlbXBsYXRlQmFzZSwgdGVtcGxhdGVNZXRhLmNvbG9yLCBpc0FjdGl2ZSA/IDEzIDogMTEpO1xuXG4gICAgICAvLyBQYWlyZWQgY29tcGxlbWVudGFyeSBoYWxmLXJ1bmdcbiAgICAgIGlmIChydW5nLnBhaXJlZEJhc2UpIHtcbiAgICAgICAgY29uc3QgcGFpck1ldGEgPSBCQVNFU1tydW5nLnBhaXJlZEJhc2VdO1xuICAgICAgICBjb25zdCBwID0gTWF0aC5taW4oMSwgcnVuZy5zbmFwUHJvZ3Jlc3MpO1xuICAgICAgICBjb25zdCBzdGFydFggPSB4UmlnaHQgKyAoeFJpZ2h0ID49IGN4ID8gNDAgOiAtNDApICogKDEgLSBwKTtcbiAgICAgICAgY29uc3QgZW5kWCA9IG1pZFggKyAoeFJpZ2h0ID4geExlZnQgPyA2IDogLTYpO1xuXG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHBhaXJNZXRhLmNvbG9yO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gNC4yO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oc3RhcnRYLCB5KTtcbiAgICAgICAgY3R4LmxpbmVUbyhlbmRYICsgKHN0YXJ0WCAtIHhSaWdodCkgKiAwLjUsIHkpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgICAgLy8gR2xvd2luZyBoeWRyb2dlbiBib25kcyAoMiBvciAzIGRvdHMgaW4gY2VudGVyKVxuICAgICAgICBpZiAocCA+IDAuNzUpIHtcbiAgICAgICAgICBjb25zdCBib25kQ291bnQgPSBydW5nLmJvbmRzO1xuICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgICAgICAgZm9yIChsZXQgYiA9IDA7IGIgPCBib25kQ291bnQ7IGIrKykge1xuICAgICAgICAgICAgY29uc3Qgb2Zmc2V0ID0gKGIgLSAoYm9uZENvdW50IC0gMSkgKiAwLjUpICogNjtcbiAgICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICAgIGN0eC5hcmMobWlkWCwgeSArIG9mZnNldCAqIDAuNjUsIDIuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICBjb25zdCBiYWRnZUJfWCA9IHhSaWdodCArIChtaWRYIC0geFJpZ2h0KSAqIDAuNDggKyAoc3RhcnRYIC0geFJpZ2h0KSAqIDAuNDtcbiAgICAgICAgdGhpcy5kcmF3QmFzZU5vZGUoY3R4LCBiYWRnZUJfWCwgeSwgcnVuZy5wYWlyZWRCYXNlLCBwYWlyTWV0YS5jb2xvciwgMTEpO1xuICAgICAgfSBlbHNlIGlmIChpc0FjdGl2ZSkge1xuICAgICAgICAvLyBQdWxzaW5nIGVtcHR5IHNvY2tldCB3YWl0aW5nIGZvciBjb21wbGVtZW50YXJ5IGJhc2VcbiAgICAgICAgY29uc3Qgc29ja2V0WCA9IHhSaWdodCArIChtaWRYIC0geFJpZ2h0KSAqIDAuNDg7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuNyknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS44O1xuICAgICAgICBjdHguc2V0TGluZURhc2goWzMsIDNdKTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHNvY2tldFgsIHksIDEyLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgICAgICBjdHguZm9udCA9ICc3MDAgMTJweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZWVmN2ZmJztcbiAgICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICAgIGN0eC5maWxsVGV4dCgnPycsIHNvY2tldFgsIHkgKyAwLjUpO1xuICAgICAgfVxuXG4gICAgICAvLyBNaXNtYXRjaCByZWJvdW5kIGFuaW1hdGlvblxuICAgICAgaWYgKHRoaXMucmVib3VuZCAmJiB0aGlzLnJlYm91bmQucnVuZ0luZGV4ID09PSBpKSB7XG4gICAgICAgIGNvbnN0IHByb2cgPSB0aGlzLnJlYm91bmQudGltZXIgLyB0aGlzLnJlYm91bmQuZHVyYXRpb247XG4gICAgICAgIGNvbnN0IGJvdW5jZSA9IE1hdGguc2luKHByb2cgKiBNYXRoLlBJKTtcbiAgICAgICAgY29uc3QgZGlyID0geFJpZ2h0ID49IGN4ID8gMSA6IC0xO1xuICAgICAgICBjb25zdCBieCA9IG1pZFggKyBkaXIgKiAoMjIgKyBib3VuY2UgKiA2NCk7XG4gICAgICAgIGNvbnN0IGJ5ID0geSAtIGJvdW5jZSAqIDE4O1xuICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICBjdHguZ2xvYmFsQWxwaGEgPSAxIC0gcHJvZztcbiAgICAgICAgdGhpcy5kcmF3QmFzZU5vZGUoY3R4LCBieCwgYnksIHRoaXMucmVib3VuZC5hdHRlbXB0ZWRCYXNlLCAnI2ZmNWE3OCcsIDEzKTtcbiAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gU3VidGxlIGRlcHRoIHBob3NwaGF0ZSBkb3RzIGF0IGJhY2tib25lIGFuY2hvclxuICAgICAgY3R4LmZpbGxTdHlsZSA9IGNvc1QgPj0gMCA/ICcjYWVmN2ZmJyA6ICdyZ2JhKDQ2LCAyNDIsIDI1NSwgMC40NSknO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyh4TGVmdCwgeSwgNC4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gLWNvc1QgPj0gMCA/ICcjYThmZmRmJyA6ICdyZ2JhKDYxLCAyNTUsIDE4MSwgMC40NSknO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyh4UmlnaHQsIHksIDQuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICAvLyBEcmF3IGZyb250LWhhbGYgYmFja2JvbmUgc2VnbWVudHMgb24gdG9wIGZvciBjcmlzcCAzRCBkZXB0aCBpbGx1c2lvblxuICAgIHRoaXMuZHJhd0JhY2tib25lTGF5ZXIoY3R4LCBzdHJhbmRBLCAnIzJlZjJmZicsIHRydWUpO1xuICAgIHRoaXMuZHJhd0JhY2tib25lTGF5ZXIoY3R4LCBzdHJhbmRCLCAnIzNkZmZiNScsIHRydWUpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JhY2tib25lTGF5ZXIoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgcHRzOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyB6OiBudW1iZXIgfVtdLFxuICAgIGNvbG9yOiBzdHJpbmcsXG4gICAgZnJvbnQ6IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwdHMubGVuZ3RoIC0gMTsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gcHRzW2ldO1xuICAgICAgY29uc3QgYiA9IHB0c1tpICsgMV07XG4gICAgICBjb25zdCB6TWlkID0gKGEueiArIGIueikgKiAwLjU7XG4gICAgICBpZiAoZnJvbnQgPyB6TWlkIDwgMCA6IHpNaWQgPj0gMCkgY29udGludWU7XG5cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gZnJvbnQgPyAwLjkyIDogMC4yODtcbiAgICAgIGN0eC5saW5lV2lkdGggPSBmcm9udCA/IDUuMiA6IDMuMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oYS54LCBhLnkpO1xuICAgICAgY3R4LmxpbmVUbyhiLngsIGIueSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdCYXNlTm9kZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIGxldHRlcjogQmFzZVR5cGUsXG4gICAgY29sb3I6IHN0cmluZyxcbiAgICByYWRpdXM6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzA2MTIyMSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gY29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoeCwgeSwgcmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZm9udCA9IGA3MDAgJHtNYXRoLnJvdW5kKHJhZGl1cyAqIDEuMDUpfXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgIGN0eC5maWxsU3R5bGUgPSBjb2xvcjtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dChsZXR0ZXIsIHgsIHkgKyAwLjUpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTcGFya3MoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zcGFya3MpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gMSAtIHMubGlmZSAvIHMubWF4TGlmZTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBzLmNvbG9yO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gYWxwaGE7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHMueCwgcy55LCBzLnNpemUgKiBhbHBoYSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEJBU0VTLCBDT05DRVBUUywgQ09OVFJJQlVUT1JTLCBUVVRPUklBTF9TVEVQUyB9IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgdHlwZSB7IEJhc2VUeXBlLCBHYW1lU3RhdGUgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBVaUNhbGxiYWNrcyB7XG4gIG9uU3RhcnRMYWI6ICgpID0+IHZvaWQ7XG4gIG9uRGlhbENoYW5nZTogKGZpZWxkOiAnYW5nbGUnIHwgJ2ZyZXF1ZW5jeScgfCAnaHlkcmF0aW9uJywgdmFsdWU6IG51bWJlcikgPT4gdm9pZDtcbiAgb25DYXB0dXJlUGhvdG81MTogKCkgPT4gdm9pZDtcbiAgb25TZWxlY3RCYXNlOiAoYmFzZTogQmFzZVR5cGUpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdm9pZDtcbiAgb25PcGVuR3VpZGU6ICgpID0+IHZvaWQ7XG4gIG9uT3BlbkFyY2hpdmU6ICgpID0+IHZvaWQ7XG4gIG9uTW9kYWxQcmltYXJ5OiAoKSA9PiB2b2lkO1xuICBvbk1vZGFsU2Vjb25kYXJ5OiAoKSA9PiB2b2lkO1xuICBvblJldmlld0NvbnRyaWJ1dG9yOiAoaWQ6IHN0cmluZykgPT4gdm9pZDtcbiAgb25JbnNwZWN0SGVsaXg6IChpbnNwZWN0aW5nOiBib29sZWFuKSA9PiB2b2lkO1xuICBvblJlcGxheTogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIExhYlVJIHtcbiAgcHJpdmF0ZSBjYjogVWlDYWxsYmFja3M7XG4gIHByaXZhdGUgdG9hc3RUaW1lb3V0OiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIHRpdGxlU2NyZWVuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLXNjcmVlbicpITtcbiAgcHJpdmF0ZSBodWRCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJhcicpITtcbiAgcHJpdmF0ZSBodWRQaGFzZUJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1waGFzZS1iYWRnZScpITtcbiAgcHJpdmF0ZSBodWRQaGFzZVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1waGFzZS10aXRsZScpITtcbiAgcHJpdmF0ZSBodWRTY29yZVZhbHVlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZS12YWx1ZScpITtcbiAgcHJpdmF0ZSBhcmNoaXZlQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYXJjaGl2ZS1iYWRnZScpITtcbiAgcHJpdmF0ZSBtdXRlTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbXV0ZS1sYWJlbCcpITtcblxuICBwcml2YXRlIHRvYXN0QmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvYXN0LWJhbm5lcicpITtcbiAgcHJpdmF0ZSBwaGFzZTFQYW5lbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwaGFzZTEtcGFuZWwnKSE7XG4gIHByaXZhdGUgcGhhc2UyUGFuZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGhhc2UyLXBhbmVsJykhO1xuICBwcml2YXRlIHBoYXNlM1BhbmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BoYXNlMy1wYW5lbCcpITtcbiAgcHJpdmF0ZSBpbnNwZWN0QmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3BlY3QtYmFyJykhO1xuXG4gIC8vIFBoYXNlIDEgY29udHJvbHNcbiAgcHJpdmF0ZSBsb2NrUGN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xvY2stcGN0JykhO1xuICBwcml2YXRlIGxvY2tCYXJGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xvY2stYmFyLWZpbGwnKSE7XG4gIHByaXZhdGUgY2FsaWJyYXRpb25IaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhbGlicmF0aW9uLWhpbnQnKSE7XG4gIHByaXZhdGUgYnRuQ2FwdHVyZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2FwdHVyZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHNsaWRlckFuZ2xlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1hbmdsZScpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgc2xpZGVyRnJlcSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItZnJlcScpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgc2xpZGVySHlkciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItaHlkcicpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsQW5nbGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWFuZ2xlJykhO1xuICBwcml2YXRlIHZhbEZyZXEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWZyZXEnKSE7XG4gIHByaXZhdGUgdmFsSHlkciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtaHlkcicpITtcbiAgcHJpdmF0ZSBkaWFsQW5nbGVDYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RpYWwtYW5nbGUtY2FyZCcpITtcbiAgcHJpdmF0ZSBkaWFsRnJlcUNhcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGlhbC1mcmVxLWNhcmQnKSE7XG4gIHByaXZhdGUgZGlhbEh5ZHJDYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RpYWwtaHlkci1jYXJkJykhO1xuXG4gIC8vIFBoYXNlIDIgY29udHJvbHNcbiAgcHJpdmF0ZSBydW5nQ291bnRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdydW5nLWNvdW50ZXInKSE7XG4gIHByaXZhdGUgdGVtcGxhdGVDaGlwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RlbXBsYXRlLWNoaXAnKSE7XG4gIHByaXZhdGUgcGN0QSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwY3QtYScpITtcbiAgcHJpdmF0ZSBwY3RUID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BjdC10JykhO1xuICBwcml2YXRlIHBjdEMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGN0LWMnKSE7XG4gIHByaXZhdGUgcGN0RyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwY3QtZycpITtcblxuICAvLyBQaGFzZSAzIGNvbnRyb2xzXG4gIHByaXZhdGUgc3RhdFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtc2NvcmUnKSE7XG4gIHByaXZhdGUgc3RhdExvY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1sb2NrJykhO1xuICBwcml2YXRlIHN0YXRBY2N1cmFjeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LWFjY3VyYWN5JykhO1xuICBwcml2YXRlIGNvbnRyaWJ1dG9yc0dyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29udHJpYnV0b3JzLWdyaWQnKSE7XG5cbiAgLy8gTW9kYWwgY29udHJvbHNcbiAgcHJpdmF0ZSBtb2RhbEJhY2tkcm9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWJhY2tkcm9wJykhO1xuICBwcml2YXRlIG1vZGFsRXllYnJvdyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1leWVicm93JykhO1xuICBwcml2YXRlIG1vZGFsVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtdGl0bGUnKSE7XG4gIHByaXZhdGUgbW9kYWxCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWJvZHknKSE7XG4gIHByaXZhdGUgbW9kYWxHbG9zc2FyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1nbG9zc2FyeScpITtcbiAgcHJpdmF0ZSBtb2RhbEV4dHJhID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWV4dHJhJykhO1xuICBwcml2YXRlIG1vZGFsU3RlcHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtc3RlcHMnKSE7XG4gIHByaXZhdGUgbW9kYWxQcmltYXJ5QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXByaW1hcnktYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxTZWNvbmRhcnlCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtc2Vjb25kYXJ5LWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogVWlDYWxsYmFja3MpIHtcbiAgICB0aGlzLmNiID0gY2FsbGJhY2tzO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtbGFiJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblN0YXJ0TGFiKCkpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25Ub2dnbGVNdXRlKCkpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ3VpZGUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uT3Blbkd1aWRlKCkpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYXJjaGl2ZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25PcGVuQXJjaGl2ZSgpKTtcblxuICAgIHRoaXMuc2xpZGVyQW5nbGUuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uRGlhbENoYW5nZSgnYW5nbGUnLCBOdW1iZXIodGhpcy5zbGlkZXJBbmdsZS52YWx1ZSkpO1xuICAgIH0pO1xuICAgIHRoaXMuc2xpZGVyRnJlcS5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25EaWFsQ2hhbmdlKCdmcmVxdWVuY3knLCBOdW1iZXIodGhpcy5zbGlkZXJGcmVxLnZhbHVlKSk7XG4gICAgfSk7XG4gICAgdGhpcy5zbGlkZXJIeWRyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vbkRpYWxDaGFuZ2UoJ2h5ZHJhdGlvbicsIE51bWJlcih0aGlzLnNsaWRlckh5ZHIudmFsdWUpKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcubnVkZ2UtYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGRpYWwgPSBidG4uZGF0YXNldC5kaWFsIGFzICdhbmdsZScgfCAnZnJlcXVlbmN5JyB8ICdoeWRyYXRpb24nO1xuICAgICAgICBjb25zdCBkZWx0YSA9IE51bWJlcihidG4uZGF0YXNldC5kZWx0YSk7XG4gICAgICAgIGNvbnN0IGlucHV0ID1cbiAgICAgICAgICBkaWFsID09PSAnYW5nbGUnID8gdGhpcy5zbGlkZXJBbmdsZSA6IGRpYWwgPT09ICdmcmVxdWVuY3knID8gdGhpcy5zbGlkZXJGcmVxIDogdGhpcy5zbGlkZXJIeWRyO1xuICAgICAgICBjb25zdCBtaW4gPSBOdW1iZXIoaW5wdXQubWluKTtcbiAgICAgICAgY29uc3QgbWF4ID0gTnVtYmVyKGlucHV0Lm1heCk7XG4gICAgICAgIGNvbnN0IG5leHQgPSBNYXRoLm1pbihtYXgsIE1hdGgubWF4KG1pbiwgTnVtYmVyKChOdW1iZXIoaW5wdXQudmFsdWUpICsgZGVsdGEpLnRvRml4ZWQoMSkpKSk7XG4gICAgICAgIGlucHV0LnZhbHVlID0gU3RyaW5nKG5leHQpO1xuICAgICAgICB0aGlzLmNiLm9uRGlhbENoYW5nZShkaWFsLCBuZXh0KTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5DYXB0dXJlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbkNhcHR1cmVQaG90bzUxKCkpO1xuXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5iYXNlLWJ0bicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBiYXNlID0gYnRuLmRhdGFzZXQuYmFzZSBhcyBCYXNlVHlwZTtcbiAgICAgICAgdGhpcy5jYi5vblNlbGVjdEJhc2UoYmFzZSk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMubW9kYWxQcmltYXJ5QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbk1vZGFsUHJpbWFyeSgpKTtcbiAgICB0aGlzLm1vZGFsU2Vjb25kYXJ5QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbk1vZGFsU2Vjb25kYXJ5KCkpO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1pbnNwZWN0LWhlbGl4Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbkluc3BlY3RIZWxpeCh0cnVlKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1iYWNrLXRpbWVsaW5lJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbkluc3BlY3RIZWxpeChmYWxzZSkpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVwbGF5LWxhYicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25SZXBsYXkoKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXBsYXktaW5zcGVjdCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25SZXBsYXkoKSk7XG4gIH1cblxuICBzaG93VG9hc3QobWVzc2FnZTogc3RyaW5nLCB0b25lOiAnaW5mbycgfCAnc3VjY2VzcycgfCAnd2FybicgPSAnaW5mbycsIGR1cmF0aW9uTXMgPSAyODAwKTogdm9pZCB7XG4gICAgdGhpcy50b2FzdEJhbm5lci50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy50b2FzdEJhbm5lci5jbGFzc05hbWUgPSB0b25lO1xuICAgIGlmICh0aGlzLnRvYXN0VGltZW91dCAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZW91dCk7XG4gICAgfVxuICAgIHRoaXMudG9hc3RUaW1lb3V0ID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy50b2FzdEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudG9hc3RUaW1lb3V0ID0gbnVsbDtcbiAgICB9LCBkdXJhdGlvbk1zKTtcbiAgfVxuXG4gIGhpZGVUb2FzdCgpOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0QmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgc3luYyhzdGF0ZTogR2FtZVN0YXRlKTogdm9pZCB7XG4gICAgY29uc3Qgb25UaXRsZSA9IHN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICBjb25zdCBhbnlNb2RhbCA9IHN0YXRlLnR1dG9yaWFsT3BlbiB8fCBzdGF0ZS5jb25jZXB0T3BlbiB8fCBzdGF0ZS5hcmNoaXZlT3BlbjtcbiAgICB0aGlzLnRpdGxlU2NyZWVuLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFvblRpdGxlKTtcbiAgICB0aGlzLmh1ZEJhci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBvblRpdGxlIHx8IGFueU1vZGFsKTtcblxuICAgIHRoaXMubXV0ZUxhYmVsLnRleHRDb250ZW50ID0gc3RhdGUubXV0ZWQgPyAnTXV0ZWQnIDogJ1NGWCBPbic7XG4gICAgdGhpcy5odWRTY29yZVZhbHVlLnRleHRDb250ZW50ID0gU3RyaW5nKHN0YXRlLnNjb3JlKTtcbiAgICB0aGlzLmFyY2hpdmVCYWRnZS50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0ZS51bmxvY2tlZE5vdGVzLmxlbmd0aCk7XG5cbiAgICBpZiAoc3RhdGUucGhhc2UgPT09IDEpIHtcbiAgICAgIHRoaXMuaHVkUGhhc2VCYWRnZS50ZXh0Q29udGVudCA9ICdQSEFTRSAxLzMnO1xuICAgICAgdGhpcy5odWRQaGFzZVRpdGxlLnRleHRDb250ZW50ID0gJ1Bob3RvIDUxIFgtUmF5IEJlbmNoJztcbiAgICB9IGVsc2UgaWYgKHN0YXRlLnBoYXNlID09PSAyKSB7XG4gICAgICB0aGlzLmh1ZFBoYXNlQmFkZ2UudGV4dENvbnRlbnQgPSAnUEhBU0UgMi8zJztcbiAgICAgIHRoaXMuaHVkUGhhc2VUaXRsZS50ZXh0Q29udGVudCA9ICdEb3VibGUgSGVsaXggQXNzZW1ibHknO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmh1ZFBoYXNlQmFkZ2UudGV4dENvbnRlbnQgPSAnUEhBU0UgMy8zJztcbiAgICAgIHRoaXMuaHVkUGhhc2VUaXRsZS50ZXh0Q29udGVudCA9ICdEaXNjb3ZlcnkgVGltZWxpbmUnO1xuICAgIH1cblxuICAgIC8vIFRvZ2dsZSBwaGFzZSBwYW5lbHMgKGhpZGRlbiB3aGlsZSBhIG1vZGFsIGlzIGFjdGl2ZSB0byBrZWVwIHZpZXcgY2xlYW4gYW5kIG9jY2x1c2lvbi1mcmVlKVxuICAgIHRoaXMucGhhc2UxUGFuZWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgb25UaXRsZSB8fCBhbnlNb2RhbCB8fCBzdGF0ZS5waGFzZSAhPT0gMSk7XG4gICAgdGhpcy5waGFzZTJQYW5lbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBvblRpdGxlIHx8IGFueU1vZGFsIHx8IHN0YXRlLnBoYXNlICE9PSAyKTtcbiAgICB0aGlzLnBoYXNlM1BhbmVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIG9uVGl0bGUgfHwgYW55TW9kYWwgfHwgc3RhdGUucGhhc2UgIT09IDMgfHwgc3RhdGUuaW5zcGVjdGluZ0hlbGl4KTtcbiAgICB0aGlzLmluc3BlY3RCYXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgb25UaXRsZSB8fCBhbnlNb2RhbCB8fCBzdGF0ZS5waGFzZSAhPT0gMyB8fCAhc3RhdGUuaW5zcGVjdGluZ0hlbGl4KTtcblxuICAgIGlmIChzdGF0ZS5waGFzZSA9PT0gMSkge1xuICAgICAgdGhpcy5zeW5jUGhhc2UxKHN0YXRlKTtcbiAgICB9IGVsc2UgaWYgKHN0YXRlLnBoYXNlID09PSAyKSB7XG4gICAgICB0aGlzLnN5bmNQaGFzZTIoc3RhdGUpO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUucGhhc2UgPT09IDMpIHtcbiAgICAgIHRoaXMuc3luY1BoYXNlMyhzdGF0ZSk7XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jTW9kYWwoc3RhdGUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jUGhhc2UxKHN0YXRlOiBHYW1lU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBjYWwgPSBzdGF0ZS5jYWxpYnJhdGlvbjtcbiAgICBjb25zdCBwY3QgPSBNYXRoLnJvdW5kKGNhbC5zaWduYWxMb2NrICogMTAwKTtcbiAgICB0aGlzLmxvY2tQY3QudGV4dENvbnRlbnQgPSBgJHtwY3R9JWA7XG4gICAgdGhpcy5sb2NrQmFyRmlsbC5zdHlsZS53aWR0aCA9IGAke3BjdH0lYDtcblxuICAgIHRoaXMuc2xpZGVyQW5nbGUudmFsdWUgPSBTdHJpbmcoY2FsLmFuZ2xlKTtcbiAgICB0aGlzLnNsaWRlckZyZXEudmFsdWUgPSBTdHJpbmcoY2FsLmZyZXF1ZW5jeS50b0ZpeGVkKDEpKTtcbiAgICB0aGlzLnNsaWRlckh5ZHIudmFsdWUgPSBTdHJpbmcoY2FsLmh5ZHJhdGlvbik7XG5cbiAgICB0aGlzLnZhbEFuZ2xlLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChjYWwuYW5nbGUpfVx1MDBCMGA7XG4gICAgdGhpcy52YWxGcmVxLnRleHRDb250ZW50ID0gYCR7Y2FsLmZyZXF1ZW5jeS50b0ZpeGVkKDEpfSBrZVZgO1xuICAgIHRoaXMudmFsSHlkci50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoY2FsLmh5ZHJhdGlvbil9JSBSSGA7XG5cbiAgICBjb25zdCBhbmdsZU9rID0gTWF0aC5hYnMoY2FsLmFuZ2xlIC0gY2FsLnRhcmdldEFuZ2xlKSA8PSA0O1xuICAgIGNvbnN0IGZyZXFPayA9IE1hdGguYWJzKGNhbC5mcmVxdWVuY3kgLSBjYWwudGFyZ2V0RnJlcXVlbmN5KSA8PSAwLjU7XG4gICAgY29uc3QgaHlkck9rID0gTWF0aC5hYnMoY2FsLmh5ZHJhdGlvbiAtIGNhbC50YXJnZXRIeWRyYXRpb24pIDw9IDU7XG5cbiAgICB0aGlzLmRpYWxBbmdsZUNhcmQuY2xhc3NMaXN0LnRvZ2dsZSgnYWxpZ25lZCcsIGFuZ2xlT2spO1xuICAgIHRoaXMuZGlhbEZyZXFDYXJkLmNsYXNzTGlzdC50b2dnbGUoJ2FsaWduZWQnLCBmcmVxT2spO1xuICAgIHRoaXMuZGlhbEh5ZHJDYXJkLmNsYXNzTGlzdC50b2dnbGUoJ2FsaWduZWQnLCBoeWRyT2spO1xuXG4gICAgaWYgKGNhbC5jYXB0dXJlZCkge1xuICAgICAgdGhpcy5jYWxpYnJhdGlvbkhpbnQudGV4dENvbnRlbnQgPSAnUGhvdG8gNTEgY2FwdHVyZWQhIEhlbGljYWwgcGl0Y2ggKDMuNCBubSkgJiB3aWR0aCAoMi4wIG5tKSB1bmxvY2tlZC4nO1xuICAgICAgdGhpcy5idG5DYXB0dXJlLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYnRuQ2FwdHVyZS5jbGFzc0xpc3QucmVtb3ZlKCdyZWFkeScpO1xuICAgICAgdGhpcy5idG5DYXB0dXJlLnRleHRDb250ZW50ID0gJ1Bob3RvIDUxIENhcHR1cmVkJztcbiAgICB9IGVsc2UgaWYgKGNhbC5zaWduYWxMb2NrID49IDAuOTIpIHtcbiAgICAgIHRoaXMuY2FsaWJyYXRpb25IaW50LnRleHRDb250ZW50ID0gJ0NyaXNwIFgtcGF0dGVybiBsb2NrZWQhIFByZXNzIENhcHR1cmUgUGhvdG8gNTEgdG8gZGV2ZWxvcCB0aGUgZmlsbS4nO1xuICAgICAgdGhpcy5idG5DYXB0dXJlLmRpc2FibGVkID0gZmFsc2U7XG4gICAgICB0aGlzLmJ0bkNhcHR1cmUuY2xhc3NMaXN0LmFkZCgncmVhZHknKTtcbiAgICAgIHRoaXMuYnRuQ2FwdHVyZS50ZXh0Q29udGVudCA9ICdDYXB0dXJlIFBob3RvIDUxJztcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gSGVscGZ1bCwgYXBwcm9hY2hhYmxlIGRpcmVjdGlvbmFsIGhpbnRcbiAgICAgIGNvbnN0IGhpbnRzOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgaWYgKCFhbmdsZU9rKSB7XG4gICAgICAgIGhpbnRzLnB1c2goY2FsLmFuZ2xlIDwgY2FsLnRhcmdldEFuZ2xlID8gJ1JhaXNlIEJlYW0gQW5nbGUnIDogJ0xvd2VyIEJlYW0gQW5nbGUnKTtcbiAgICAgIH1cbiAgICAgIGlmICghZnJlcU9rKSB7XG4gICAgICAgIGhpbnRzLnB1c2goY2FsLmZyZXF1ZW5jeSA8IGNhbC50YXJnZXRGcmVxdWVuY3kgPyAnSW5jcmVhc2UgRnJlcXVlbmN5JyA6ICdEZWNyZWFzZSBGcmVxdWVuY3knKTtcbiAgICAgIH1cbiAgICAgIGlmICghaHlkck9rKSB7XG4gICAgICAgIGhpbnRzLnB1c2goXG4gICAgICAgICAgY2FsLmh5ZHJhdGlvbiA8IGNhbC50YXJnZXRIeWRyYXRpb25cbiAgICAgICAgICAgID8gJ0luY3JlYXNlIEh5ZHJhdGlvbiB0b3dhcmQgQi1mb3JtIEROQSdcbiAgICAgICAgICAgIDogJ0xvd2VyIEh5ZHJhdGlvbiBzbGlnaHRseSdcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuY2FsaWJyYXRpb25IaW50LnRleHRDb250ZW50ID0gYFRpcDogJHtoaW50cy5zbGljZSgwLCAyKS5qb2luKCcgXHUwMEI3ICcpfS5gO1xuICAgICAgdGhpcy5idG5DYXB0dXJlLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYnRuQ2FwdHVyZS5jbGFzc0xpc3QucmVtb3ZlKCdyZWFkeScpO1xuICAgICAgdGhpcy5idG5DYXB0dXJlLnRleHRDb250ZW50ID0gJ0FsaWduIHRvIENhcHR1cmUnO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3luY1BoYXNlMihzdGF0ZTogR2FtZVN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgYWN0aXZlID0gc3RhdGUucnVuZ3Nbc3RhdGUuYWN0aXZlUnVuZ0luZGV4XTtcbiAgICB0aGlzLnJ1bmdDb3VudGVyLnRleHRDb250ZW50ID0gYFJVTkcgJHtNYXRoLm1pbihzdGF0ZS5hc3NlbWJsZWRDb3VudCArIDEsIHN0YXRlLnRvdGFsUnVuZ3MpfS8ke3N0YXRlLnRvdGFsUnVuZ3N9YDtcblxuICAgIGlmIChhY3RpdmUpIHtcbiAgICAgIGNvbnN0IG1ldGEgPSBCQVNFU1thY3RpdmUudGVtcGxhdGVCYXNlXTtcbiAgICAgIHRoaXMudGVtcGxhdGVDaGlwLnRleHRDb250ZW50ID0gYFRlbXBsYXRlOiAke21ldGEuY29kZX0gXHUwMEI3ICR7bWV0YS5uYW1lfSAoJHttZXRhLmZhbWlseX0pYDtcbiAgICAgIHRoaXMudGVtcGxhdGVDaGlwLnN0eWxlLmNvbG9yID0gbWV0YS5jb2xvcjtcbiAgICB9XG5cbiAgICAvLyBMaXZlIENoYXJnYWZmIHJhdGlvIHBlcmNlbnRhZ2VzIGFjcm9zcyBhbGwgY29tcGxldGVkIHJ1bmdzIChib3RoIHN0cmFuZHMpXG4gICAgY29uc3QgY291bnRzOiBSZWNvcmQ8QmFzZVR5cGUsIG51bWJlcj4gPSB7IEE6IDAsIFQ6IDAsIEM6IDAsIEc6IDAgfTtcbiAgICBsZXQgdG90YWxCYXNlcyA9IDA7XG4gICAgZm9yIChjb25zdCByIG9mIHN0YXRlLnJ1bmdzKSB7XG4gICAgICBpZiAoci5wYWlyZWRCYXNlKSB7XG4gICAgICAgIGNvdW50c1tyLnRlbXBsYXRlQmFzZV0rKztcbiAgICAgICAgY291bnRzW3IucGFpcmVkQmFzZV0rKztcbiAgICAgICAgdG90YWxCYXNlcyArPSAyO1xuICAgICAgfVxuICAgIH1cbiAgICBjb25zdCBwY3QgPSAoYjogQmFzZVR5cGUpID0+ICh0b3RhbEJhc2VzID09PSAwID8gMCA6IE1hdGgucm91bmQoKGNvdW50c1tiXSAvIHRvdGFsQmFzZXMpICogMTAwKSk7XG4gICAgdGhpcy5wY3RBLnRleHRDb250ZW50ID0gU3RyaW5nKHBjdCgnQScpKTtcbiAgICB0aGlzLnBjdFQudGV4dENvbnRlbnQgPSBTdHJpbmcocGN0KCdUJykpO1xuICAgIHRoaXMucGN0Qy50ZXh0Q29udGVudCA9IFN0cmluZyhwY3QoJ0MnKSk7XG4gICAgdGhpcy5wY3RHLnRleHRDb250ZW50ID0gU3RyaW5nKHBjdCgnRycpKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1BoYXNlMyhzdGF0ZTogR2FtZVN0YXRlKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0U2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoc3RhdGUuc2NvcmUpO1xuICAgIHRoaXMuc3RhdExvY2sudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5jYWxpYnJhdGlvbi5jYXB0dXJlTG9ja1BjdH0lYDtcbiAgICBjb25zdCBhY2MgPVxuICAgICAgc3RhdGUucGxheWVyLmF0dGVtcHRzID4gMFxuICAgICAgICA/IE1hdGgucm91bmQoKHN0YXRlLnBsYXllci5jb3JyZWN0UGFpcnMgLyBzdGF0ZS5wbGF5ZXIuYXR0ZW1wdHMpICogMTAwKVxuICAgICAgICA6IDEwMDtcbiAgICB0aGlzLnN0YXRBY2N1cmFjeS50ZXh0Q29udGVudCA9IGAke2FjY30lYDtcblxuICAgIHRoaXMuY29udHJpYnV0b3JzR3JpZC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGMgb2YgQ09OVFJJQlVUT1JTKSB7XG4gICAgICBjb25zdCByZXZpZXdlZCA9IHN0YXRlLnJldmlld2VkTm90ZXMuaW5jbHVkZXMoYy5pZCk7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBjYXJkLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gYGNvbnRyaWJ1dG9yLWNhcmQke3Jldmlld2VkID8gJyByZXZpZXdlZCcgOiAnJ31gO1xuICAgICAgY2FyZC5zdHlsZS50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImNvbnRyaWJ1dG9yLXRvcFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY29udHJpYnV0b3IteWVhclwiPiR7Yy55ZWFyfTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImNvbnRyaWJ1dG9yLXN0YXR1c1wiPiR7cmV2aWV3ZWQgPyAnQ1JFRElURUQgXHUyNzEzJyA6ICdUQVAgVE8gQ1JFRElUJ308L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiY29udHJpYnV0b3ItbmFtZVwiPiR7Yy5uYW1lfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiY29udHJpYnV0b3Itcm9sZVwiPiR7Yy5yb2xlfTwvZGl2PlxuICAgICAgICA8cCBjbGFzcz1cImNvbnRyaWJ1dG9yLWRlc2NcIj4ke2Muc3VtbWFyeX08L3A+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjb250cmlidXRvci1jbHVlXCI+JHtjLmNsdWV9PC9kaXY+XG4gICAgICBgO1xuICAgICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25SZXZpZXdDb250cmlidXRvcihjLmlkKSk7XG4gICAgICB0aGlzLmNvbnRyaWJ1dG9yc0dyaWQuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jTW9kYWwoc3RhdGU6IEdhbWVTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IGFueU1vZGFsID0gc3RhdGUudHV0b3JpYWxPcGVuIHx8IHN0YXRlLmNvbmNlcHRPcGVuIHx8IHN0YXRlLmFyY2hpdmVPcGVuO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhYW55TW9kYWwpO1xuICAgIGlmICghYW55TW9kYWwpIHJldHVybjtcblxuICAgIHRoaXMubW9kYWxFeHRyYS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLm1vZGFsRXh0cmEuaW5uZXJIVE1MID0gJyc7XG4gICAgdGhpcy5tb2RhbFN0ZXBzLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMubW9kYWxTZWNvbmRhcnlCdG4uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG5cbiAgICBpZiAoc3RhdGUudHV0b3JpYWxPcGVuKSB7XG4gICAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbc3RhdGUudHV0b3JpYWxTdGVwXSB8fCBUVVRPUklBTF9TVEVQU1swXTtcbiAgICAgIHRoaXMubW9kYWxFeWVicm93LnRleHRDb250ZW50ID0gc3RlcC5leWVicm93O1xuICAgICAgdGhpcy5tb2RhbFRpdGxlLnRleHRDb250ZW50ID0gc3RlcC50aXRsZTtcbiAgICAgIHRoaXMubW9kYWxCb2R5LnRleHRDb250ZW50ID0gc3RlcC5ib2R5O1xuICAgICAgdGhpcy5yZW5kZXJHbG9zc2FyeShzdGVwLmdsb3NzYXJ5KTtcblxuICAgICAgdGhpcy5tb2RhbFN0ZXBzLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5tb2RhbFN0ZXBzLmlubmVySFRNTCA9IFRVVE9SSUFMX1NURVBTLm1hcChcbiAgICAgICAgKF8sIGkpID0+IGA8c3BhbiBjbGFzcz1cInN0ZXAtZG90JHtpID09PSBzdGF0ZS50dXRvcmlhbFN0ZXAgPyAnIGFjdGl2ZScgOiAnJ31cIj48L3NwYW4+YFxuICAgICAgKS5qb2luKCcnKTtcblxuICAgICAgY29uc3QgaXNMYXN0ID0gc3RhdGUudHV0b3JpYWxTdGVwID49IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDE7XG4gICAgICB0aGlzLm1vZGFsUHJpbWFyeUJ0bi50ZXh0Q29udGVudCA9IGlzTGFzdCA/ICdTdGFydCBEYXJrcm9vbSBMYWInIDogJ05leHQgU3RlcCc7XG4gICAgICB0aGlzLm1vZGFsU2Vjb25kYXJ5QnRuLnRleHRDb250ZW50ID0gJ1NraXAgVG91cic7XG4gICAgICB0aGlzLm1vZGFsU2Vjb25kYXJ5QnRuLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChzdGF0ZS5jb25jZXB0T3BlbiAmJiBzdGF0ZS5hY3RpdmVDb25jZXB0SWQpIHtcbiAgICAgIGNvbnN0IGNhcmQgPSBDT05DRVBUU1tzdGF0ZS5hY3RpdmVDb25jZXB0SWRdO1xuICAgICAgaWYgKCFjYXJkKSByZXR1cm47XG4gICAgICB0aGlzLm1vZGFsRXllYnJvdy50ZXh0Q29udGVudCA9IGNhcmQuZXllYnJvdztcbiAgICAgIHRoaXMubW9kYWxUaXRsZS50ZXh0Q29udGVudCA9IGNhcmQudGl0bGU7XG4gICAgICB0aGlzLm1vZGFsQm9keS50ZXh0Q29udGVudCA9IGNhcmQuYm9keTtcbiAgICAgIHRoaXMucmVuZGVyR2xvc3NhcnkoY2FyZC5nbG9zc2FyeSk7XG4gICAgICB0aGlzLm1vZGFsUHJpbWFyeUJ0bi50ZXh0Q29udGVudCA9IGNhcmQuY3RhTGFiZWw7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHN0YXRlLmFyY2hpdmVPcGVuKSB7XG4gICAgICB0aGlzLm1vZGFsRXllYnJvdy50ZXh0Q29udGVudCA9ICdBUkNISVZBTCBET1NTSUVSIFx1MDBCNyBESVNDT1ZFUlkgVElNRUxJTkUnO1xuICAgICAgdGhpcy5tb2RhbFRpdGxlLnRleHRDb250ZW50ID0gJ0NvbnRyaWJ1dG9yIFNwb3RsaWdodCc7XG4gICAgICB0aGlzLm1vZGFsQm9keS50ZXh0Q29udGVudCA9XG4gICAgICAgICdDb21wbGV0ZSBsYWIgcGhhc2VzIHRvIHVubG9jayBldmVyeSBzY2llbnRpc3RcXCdzIGFyY2hpdmFsIG5vdGUgYW5kIHNlZSBob3cgWC1yYXkgY3J5c3RhbGxvZ3JhcGh5IGFuZCBDaGFyZ2FmZlxcJ3MgcmF0aW9zIGNhbWUgdG9nZXRoZXIuJztcbiAgICAgIHRoaXMubW9kYWxHbG9zc2FyeS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMubW9kYWxFeHRyYS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMubW9kYWxFeHRyYS5pbm5lckhUTUwgPSBDT05UUklCVVRPUlMubWFwKChjKSA9PiB7XG4gICAgICAgIGNvbnN0IHVubG9ja2VkID0gc3RhdGUudW5sb2NrZWROb3Rlcy5pbmNsdWRlcyhjLmlkKTtcbiAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICA8ZGl2IHN0eWxlPVwicGFkZGluZzoxMHB4IDEycHg7IG1hcmdpbi1ib3R0b206OHB4OyBib3JkZXItcmFkaXVzOjEwcHg7IGJvcmRlcjoxcHggc29saWQgJHtcbiAgICAgICAgICAgIHVubG9ja2VkID8gJ3JnYmEoNjEsMjU1LDE4MSwwLjQ1KScgOiAncmdiYSgxNDEsMjM4LDI1NSwwLjE4KSdcbiAgICAgICAgICB9OyBiYWNrZ3JvdW5kOnJnYmEoMTIsMjQsNDIsMC44NSk7XCI+XG4gICAgICAgICAgICA8ZGl2IHN0eWxlPVwiZGlzcGxheTpmbGV4OyBqdXN0aWZ5LWNvbnRlbnQ6c3BhY2UtYmV0d2VlbjsgZm9udC1mYW1pbHk6dmFyKC0tZm9udC1tb25vKTsgZm9udC1zaXplOjEycHg7IGNvbG9yOiR7XG4gICAgICAgICAgICAgIHVubG9ja2VkID8gJ3ZhcigtLWFtYmVyKScgOiAndmFyKC0tdGV4dC1tdXRlZCknXG4gICAgICAgICAgICB9O1wiPlxuICAgICAgICAgICAgICA8c3Bhbj4ke2MueWVhcn0gXHUwMEI3ICR7Yy5uYW1lfTwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4+JHt1bmxvY2tlZCA/ICdVTkxPQ0tFRCcgOiAnTE9DS0VEJ308L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgc3R5bGU9XCJmb250LXNpemU6MTNweDsgY29sb3I6I2Q2ZTZmNTsgbWFyZ2luLXRvcDo0cHg7IGxpbmUtaGVpZ2h0OjEuNDtcIj5cbiAgICAgICAgICAgICAgJHt1bmxvY2tlZCA/IGMuc3VtbWFyeSA6ICdDb21wbGV0ZSB0aGUgbmV4dCBsYWIgcGhhc2UgdG8gdW5sb2NrIHRoaXMgYXJjaGl2YWwgbm90ZS4nfVxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGA7XG4gICAgICB9KS5qb2luKCcnKTtcbiAgICAgIHRoaXMubW9kYWxQcmltYXJ5QnRuLnRleHRDb250ZW50ID0gJ0Nsb3NlIEFyY2hpdmUnO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyR2xvc3NhcnkodGVybXM6IHsgdGVybTogc3RyaW5nOyBkZWZpbml0aW9uOiBzdHJpbmcgfVtdKTogdm9pZCB7XG4gICAgaWYgKCF0ZXJtcy5sZW5ndGgpIHtcbiAgICAgIHRoaXMubW9kYWxHbG9zc2FyeS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5tb2RhbEdsb3NzYXJ5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMubW9kYWxHbG9zc2FyeS5pbm5lckhUTUwgPSB0ZXJtc1xuICAgICAgLm1hcChcbiAgICAgICAgKHQpID0+XG4gICAgICAgICAgYDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1pdGVtXCI+PHNwYW4gY2xhc3M9XCJnbG9zc2FyeS10ZXJtXCI+JHt0LnRlcm19Ojwvc3Bhbj4gJHt0LmRlZmluaXRpb259PC9kaXY+YFxuICAgICAgKVxuICAgICAgLmpvaW4oJycpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgTGFiQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEJBU0VTLCBURU1QTEFURV9TRVFVRU5DRSwgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHsgTGFiUmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlcmVyJztcbmltcG9ydCB0eXBlIHsgQmFzZVR5cGUsIEdhbWVIYW5kbGUsIEdhbWVTdGF0ZSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgTGFiVUkgfSBmcm9tICcuL3VpJztcblxuZnVuY3Rpb24gY3JlYXRlSW5pdGlhbFN0YXRlKG11dGVkOiBib29sZWFuKTogR2FtZVN0YXRlIHtcbiAgcmV0dXJuIHtcbiAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgcGhhc2U6IDEsXG4gICAgc2NvcmU6IDAsXG4gICAgbGl2ZXM6IDMsXG4gICAgcGxheWVyOiB7XG4gICAgICBzdHJlYWs6IDAsXG4gICAgICBhdHRlbXB0czogMCxcbiAgICAgIGNvcnJlY3RQYWlyczogMCxcbiAgICB9LFxuICAgIGNhbGlicmF0aW9uOiB7XG4gICAgICBhbmdsZTogMjAsXG4gICAgICBmcmVxdWVuY3k6IDMuNCxcbiAgICAgIGh5ZHJhdGlvbjogNDgsXG4gICAgICB0YXJnZXRBbmdsZTogNDIsXG4gICAgICB0YXJnZXRGcmVxdWVuY3k6IDYuNCxcbiAgICAgIHRhcmdldEh5ZHJhdGlvbjogNzgsXG4gICAgICBzaWduYWxMb2NrOiAwLFxuICAgICAgY2FwdHVyZWQ6IGZhbHNlLFxuICAgICAgY2FwdHVyZUZsYXNoOiAwLFxuICAgICAgY2FwdHVyZUxvY2tQY3Q6IDAsXG4gICAgfSxcbiAgICBydW5nczogVEVNUExBVEVfU0VRVUVOQ0UubWFwKCh0ZW1wbGF0ZUJhc2UsIGluZGV4KSA9PiAoe1xuICAgICAgaW5kZXgsXG4gICAgICB0ZW1wbGF0ZUJhc2UsXG4gICAgICBwYWlyZWRCYXNlOiBudWxsLFxuICAgICAgc25hcFByb2dyZXNzOiAwLFxuICAgICAgYm9uZHM6IEJBU0VTW3RlbXBsYXRlQmFzZV0uYm9uZHMsXG4gICAgfSkpLFxuICAgIGFjdGl2ZVJ1bmdJbmRleDogMCxcbiAgICBhc3NlbWJsZWRDb3VudDogMCxcbiAgICB0b3RhbFJ1bmdzOiBURU1QTEFURV9TRVFVRU5DRS5sZW5ndGgsXG4gICAgdW5sb2NrZWROb3RlczogW10sXG4gICAgcmV2aWV3ZWROb3RlczogW10sXG4gICAgaW5zcGVjdGluZ0hlbGl4OiBmYWxzZSxcbiAgICB0dXRvcmlhbE9wZW46IGZhbHNlLFxuICAgIHR1dG9yaWFsU3RlcDogMCxcbiAgICBjb25jZXB0T3BlbjogZmFsc2UsXG4gICAgYWN0aXZlQ29uY2VwdElkOiBudWxsLFxuICAgIGFyY2hpdmVPcGVuOiBmYWxzZSxcbiAgICBtdXRlZCxcbiAgICBwYXVzZWQ6IGZhbHNlLFxuICAgIGVsYXBzZWQ6IDAsXG4gIH07XG59XG5cbmNsYXNzIENyYWNrVGhlSGVsaXhHYW1lIHtcbiAgcHVibGljIHN0YXRlOiBHYW1lU3RhdGU7XG4gIHByaXZhdGUgYXVkaW86IExhYkF1ZGlvO1xuICBwcml2YXRlIHJlbmRlcmVyOiBMYWJSZW5kZXJlcjtcbiAgcHJpdmF0ZSB1aTogTGFiVUk7XG4gIHByaXZhdGUgbGFzdFRzID0gMDtcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgcGVuZGluZ0NvbmNlcHRRdWV1ZTogc3RyaW5nW10gPSBbXTtcbiAgcHJpdmF0ZSBkcmFnZ2luZ0NhbnZhcyA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RQb2ludGVyWCA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IG5ldyBMYWJBdWRpbygpO1xuICAgIHZvaWQgdGhpcy5hdWRpby5wcmVsb2FkKCk7XG5cbiAgICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLnJlbmRlcmVyID0gbmV3IExhYlJlbmRlcmVyKGNhbnZhcyk7XG4gICAgdGhpcy5zdGF0ZSA9IGNyZWF0ZUluaXRpYWxTdGF0ZSh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSk7XG4gICAgdGhpcy5yZWNvbXB1dGVTaWduYWxMb2NrKCk7XG5cbiAgICB0aGlzLnVpID0gbmV3IExhYlVJKHtcbiAgICAgIG9uU3RhcnRMYWI6ICgpID0+IHRoaXMuc3RhcnRMYWIoKSxcbiAgICAgIG9uRGlhbENoYW5nZTogKGZpZWxkLCB2YWx1ZSkgPT4gdGhpcy5oYW5kbGVEaWFsQ2hhbmdlKGZpZWxkLCB2YWx1ZSksXG4gICAgICBvbkNhcHR1cmVQaG90bzUxOiAoKSA9PiB0aGlzLmNhcHR1cmVQaG90bzUxKCksXG4gICAgICBvblNlbGVjdEJhc2U6IChiYXNlKSA9PiB0aGlzLnRyeVBhaXJCYXNlKGJhc2UpLFxuICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB0aGlzLnRvZ2dsZU11dGUoKSxcbiAgICAgIG9uT3Blbkd1aWRlOiAoKSA9PiB0aGlzLm9wZW5DdXJyZW50R3VpZGUoKSxcbiAgICAgIG9uT3BlbkFyY2hpdmU6ICgpID0+IHRoaXMub3BlbkFyY2hpdmUoKSxcbiAgICAgIG9uTW9kYWxQcmltYXJ5OiAoKSA9PiB0aGlzLmhhbmRsZU1vZGFsUHJpbWFyeSgpLFxuICAgICAgb25Nb2RhbFNlY29uZGFyeTogKCkgPT4gdGhpcy5oYW5kbGVNb2RhbFNlY29uZGFyeSgpLFxuICAgICAgb25SZXZpZXdDb250cmlidXRvcjogKGlkKSA9PiB0aGlzLnJldmlld0NvbnRyaWJ1dG9yKGlkKSxcbiAgICAgIG9uSW5zcGVjdEhlbGl4OiAoaW5zcGVjdGluZykgPT4gdGhpcy5zZXRJbnNwZWN0aW5nSGVsaXgoaW5zcGVjdGluZyksXG4gICAgICBvblJlcGxheTogKCkgPT4gdGhpcy5yZXN0YXJ0KCksXG4gICAgfSk7XG5cbiAgICB0aGlzLmJpbmRHbG9iYWxMaXN0ZW5lcnMoY2FudmFzKTtcbiAgICB0aGlzLnVpLnN5bmModGhpcy5zdGF0ZSk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuXG4gICAgLy8gU3RhcnQgbG9vcCBvbmNlIGZvbnRzIGFyZSByZWFkeSAob3IgaW1tZWRpYXRlbHkgZmFsbGJhY2spXG4gICAgY29uc3Qgc3RhcnRMb29wID0gKCkgPT4ge1xuICAgICAgdGhpcy5sYXN0VHMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKHRzKSA9PiB0aGlzLmxvb3AodHMpKTtcbiAgICB9O1xuICAgIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgICAgdm9pZCBkb2N1bWVudC5mb250cy5yZWFkeS50aGVuKHN0YXJ0TG9vcCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHN0YXJ0TG9vcCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEdsb2JhbExpc3RlbmVycyhjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KTogdm9pZCB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHRoaXMucmVuZGVyZXIucmVzaXplKCkpO1xuXG4gICAgLy8gRHJhZyBjYW52YXMgdG8gcm90YXRlIERvdWJsZSBIZWxpeCBpbiBQaGFzZSAyICYgM1xuICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zdGF0ZS5waGFzZSA+PSAyICYmIHRoaXMuc3RhdGUuc2NyZWVuICE9PSAndGl0bGUnKSB7XG4gICAgICAgIHRoaXMuZHJhZ2dpbmdDYW52YXMgPSB0cnVlO1xuICAgICAgICB0aGlzLmxhc3RQb2ludGVyWCA9IGUuY2xpZW50WDtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmRyYWdnaW5nQ2FudmFzKSByZXR1cm47XG4gICAgICBjb25zdCBkeCA9IGUuY2xpZW50WCAtIHRoaXMubGFzdFBvaW50ZXJYO1xuICAgICAgdGhpcy5sYXN0UG9pbnRlclggPSBlLmNsaWVudFg7XG4gICAgICB0aGlzLnJlbmRlcmVyLmFkZE1hbnVhbFNwaW4oZHggKiAwLjAxMik7XG4gICAgfSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMuZHJhZ2dpbmdDYW52YXMgPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0cyBmb3IgZGVza3RvcCBwbGF5ZXJzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgY29uc3Qga2V5ID0gZS5rZXkudG9VcHBlckNhc2UoKTtcbiAgICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoa2V5ID09PSAnRU5URVInIHx8IGtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RhcnRMYWIoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc3RhdGUudHV0b3JpYWxPcGVuIHx8IHRoaXMuc3RhdGUuY29uY2VwdE9wZW4gfHwgdGhpcy5zdGF0ZS5hcmNoaXZlT3Blbikge1xuICAgICAgICBpZiAoa2V5ID09PSAnRU5URVInIHx8IGtleSA9PT0gJyAnIHx8IGtleSA9PT0gJ0VTQ0FQRScpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5oYW5kbGVNb2RhbFByaW1hcnkoKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zdGF0ZS5waGFzZSA9PT0gMSAmJiAoa2V5ID09PSAnRU5URVInIHx8IGtleSA9PT0gJyAnKSkge1xuICAgICAgICBpZiAodGhpcy5zdGF0ZS5jYWxpYnJhdGlvbi5zaWduYWxMb2NrID49IDAuOTIgJiYgIXRoaXMuc3RhdGUuY2FsaWJyYXRpb24uY2FwdHVyZWQpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5jYXB0dXJlUGhvdG81MSgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc3RhdGUucGhhc2UgPT09IDIgJiYgKGtleSA9PT0gJ0EnIHx8IGtleSA9PT0gJ1QnIHx8IGtleSA9PT0gJ0MnIHx8IGtleSA9PT0gJ0cnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMudHJ5UGFpckJhc2Uoa2V5IGFzIEJhc2VUeXBlKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgICAgc3RhdGU6IHRoaXMuc3RhdGUsXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHRoaXMuc2ltKHNlY29uZHMpLFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zdGF0ZS5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnN0YXRlLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0TGFiOiAoKSA9PiB0aGlzLnN0YXJ0TGFiKCksXG4gICAgICBzZXRDYWxpYnJhdGlvbjogKGFuZ2xlLCBmcmVxdWVuY3ksIGh5ZHJhdGlvbikgPT4ge1xuICAgICAgICB0aGlzLnN0YXRlLmNhbGlicmF0aW9uLmFuZ2xlID0gYW5nbGU7XG4gICAgICAgIHRoaXMuc3RhdGUuY2FsaWJyYXRpb24uZnJlcXVlbmN5ID0gZnJlcXVlbmN5O1xuICAgICAgICB0aGlzLnN0YXRlLmNhbGlicmF0aW9uLmh5ZHJhdGlvbiA9IGh5ZHJhdGlvbjtcbiAgICAgICAgdGhpcy5yZWNvbXB1dGVTaWduYWxMb2NrKCk7XG4gICAgICAgIHRoaXMudWkuc3luYyh0aGlzLnN0YXRlKTtcbiAgICAgIH0sXG4gICAgICBjYXB0dXJlUGhvdG81MTogKCkgPT4gdGhpcy5jYXB0dXJlUGhvdG81MSgpLFxuICAgICAgdHJ5UGFpckJhc2U6IChiYXNlKSA9PiB0aGlzLnRyeVBhaXJCYXNlKGJhc2UpLFxuICAgICAgZGlzbWlzc01vZGFsOiAoKSA9PiB0aGlzLmRpc21pc3NNb2RhbCgpLFxuICAgICAgcmVzdGFydDogKCkgPT4gdGhpcy5yZXN0YXJ0KCksXG4gICAgfTtcbiAgICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbiAgfVxuXG4gIHByaXZhdGUgbG9vcCh0czogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcmF3RHQgPSAodHMgLSB0aGlzLmxhc3RUcykgLyAxMDAwO1xuICAgIHRoaXMubGFzdFRzID0gdHM7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCByYXdEdCkpO1xuXG4gICAgaWYgKCF0aGlzLnN0YXRlLnBhdXNlZCkge1xuICAgICAgdGhpcy5zdGVwKGR0KTtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJlci5yZW5kZXIodGhpcy5zdGF0ZSk7XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSgobmV4dFRzKSA9PiB0aGlzLmxvb3AobmV4dFRzKSk7XG4gIH1cblxuICBwdWJsaWMgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXBTaXplID0gMSAvIDYwO1xuICAgIGxldCByZW1haW5pbmcgPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICB3aGlsZSAocmVtYWluaW5nID4gMCkge1xuICAgICAgY29uc3QgZHQgPSBNYXRoLm1pbihzdGVwU2l6ZSwgcmVtYWluaW5nKTtcbiAgICAgIHRoaXMuc3RlcChkdCk7XG4gICAgICByZW1haW5pbmcgLT0gZHQ7XG4gICAgfVxuICAgIHRoaXMucmVuZGVyZXIucmVuZGVyKHRoaXMuc3RhdGUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLmVsYXBzZWQgKz0gZHQ7XG5cbiAgICBpZiAodGhpcy5zdGF0ZS5jYWxpYnJhdGlvbi5jYXB0dXJlRmxhc2ggPiAwKSB7XG4gICAgICB0aGlzLnN0YXRlLmNhbGlicmF0aW9uLmNhcHR1cmVGbGFzaCA9IE1hdGgubWF4KDAsIHRoaXMuc3RhdGUuY2FsaWJyYXRpb24uY2FwdHVyZUZsYXNoIC0gZHQgKiAxLjkpO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgcnVuZyBvZiB0aGlzLnN0YXRlLnJ1bmdzKSB7XG4gICAgICBpZiAocnVuZy5wYWlyZWRCYXNlICYmIHJ1bmcuc25hcFByb2dyZXNzIDwgMSkge1xuICAgICAgICBydW5nLnNuYXBQcm9ncmVzcyA9IE1hdGgubWluKDEsIHJ1bmcuc25hcFByb2dyZXNzICsgZHQgKiAzLjgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucmVuZGVyZXIudXBkYXRlKGR0LCB0aGlzLnN0YXRlKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydExhYigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc3RhdGUucGhhc2UgPSAxO1xuICAgIHRoaXMuc3RhdGUudHV0b3JpYWxPcGVuID0gdHJ1ZTtcbiAgICB0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgdGhpcy5wZW5kaW5nQ29uY2VwdFF1ZXVlID0gWyd4cmF5X2RpZmZyYWN0aW9uJ107XG4gICAgdGhpcy51aS5zeW5jKHRoaXMuc3RhdGUpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWNvbXB1dGVTaWduYWxMb2NrKCk6IHZvaWQge1xuICAgIGNvbnN0IGNhbCA9IHRoaXMuc3RhdGUuY2FsaWJyYXRpb247XG4gICAgY29uc3QgYW5nbGVTY29yZSA9IE1hdGgubWF4KDAsIDEgLSBNYXRoLmFicyhjYWwuYW5nbGUgLSBjYWwudGFyZ2V0QW5nbGUpIC8gMjgpO1xuICAgIGNvbnN0IGZyZXFTY29yZSA9IE1hdGgubWF4KDAsIDEgLSBNYXRoLmFicyhjYWwuZnJlcXVlbmN5IC0gY2FsLnRhcmdldEZyZXF1ZW5jeSkgLyAzLjIpO1xuICAgIGNvbnN0IGh5ZHJTY29yZSA9IE1hdGgubWF4KDAsIDEgLSBNYXRoLmFicyhjYWwuaHlkcmF0aW9uIC0gY2FsLnRhcmdldEh5ZHJhdGlvbikgLyAzMCk7XG4gICAgY2FsLnNpZ25hbExvY2sgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBhbmdsZVNjb3JlICogMC4zNSArIGZyZXFTY29yZSAqIDAuMzUgKyBoeWRyU2NvcmUgKiAwLjMpKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlRGlhbENoYW5nZShmaWVsZDogJ2FuZ2xlJyB8ICdmcmVxdWVuY3knIHwgJ2h5ZHJhdGlvbicsIHZhbHVlOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5waGFzZSAhPT0gMSB8fCB0aGlzLnN0YXRlLmNhbGlicmF0aW9uLmNhcHR1cmVkKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc3RhdGUuY2FsaWJyYXRpb25bZmllbGRdID0gdmFsdWU7XG4gICAgdGhpcy5yZWNvbXB1dGVTaWduYWxMb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5RGlhbFRpY2sodGhpcy5zdGF0ZS5jYWxpYnJhdGlvbi5zaWduYWxMb2NrKTtcbiAgICB0aGlzLnVpLnN5bmModGhpcy5zdGF0ZSk7XG4gIH1cblxuICBwdWJsaWMgY2FwdHVyZVBob3RvNTEoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc3RhdGUucGhhc2UgIT09IDEgfHwgdGhpcy5zdGF0ZS5jYWxpYnJhdGlvbi5jYXB0dXJlZCkgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLnN0YXRlLmNhbGlicmF0aW9uLnNpZ25hbExvY2sgPCAwLjkyKSByZXR1cm4gZmFsc2U7XG5cbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2h1dHRlclNuYXAoKTtcblxuICAgIGNvbnN0IGNhbCA9IHRoaXMuc3RhdGUuY2FsaWJyYXRpb247XG4gICAgY2FsLmNhcHR1cmVkID0gdHJ1ZTtcbiAgICBjYWwuY2FwdHVyZUZsYXNoID0gMTtcbiAgICBjYWwuY2FwdHVyZUxvY2tQY3QgPSBNYXRoLnJvdW5kKGNhbC5zaWduYWxMb2NrICogMTAwKTtcbiAgICB0aGlzLnN0YXRlLnNjb3JlICs9IDMwMCArIGNhbC5jYXB0dXJlTG9ja1BjdCAqIDI7XG4gICAgdGhpcy51bmxvY2tOb3RlKCdmcmFua2xpbicpO1xuXG4gICAgdGhpcy51aS5zaG93VG9hc3QoJ1Bob3RvIDUxIGNhcHR1cmVkISBVbmxvY2tlZCAzLjQgbm0gcGl0Y2ggJiAyLjAgbm0gZGlhbWV0ZXIuJywgJ3N1Y2Nlc3MnLCAzMjAwKTtcbiAgICB0aGlzLm9wZW5Db25jZXB0KCdwaG90b181MV9kZWNvZGVkJyk7XG4gICAgdGhpcy51aS5zeW5jKHRoaXMuc3RhdGUpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHRyeVBhaXJCYXNlKGJhc2U6IEJhc2VUeXBlKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc3RhdGUucGhhc2UgIT09IDIgfHwgdGhpcy5zdGF0ZS50dXRvcmlhbE9wZW4gfHwgdGhpcy5zdGF0ZS5jb25jZXB0T3BlbikgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHJ1bmcgPSB0aGlzLnN0YXRlLnJ1bmdzW3RoaXMuc3RhdGUuYWN0aXZlUnVuZ0luZGV4XTtcbiAgICBpZiAoIXJ1bmcgfHwgcnVuZy5wYWlyZWRCYXNlKSByZXR1cm4gZmFsc2U7XG5cbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5zdGF0ZS5wbGF5ZXIuYXR0ZW1wdHMrKztcbiAgICBjb25zdCB0ZW1wbGF0ZU1ldGEgPSBCQVNFU1tydW5nLnRlbXBsYXRlQmFzZV07XG4gICAgY29uc3QgY2hvc2VuTWV0YSA9IEJBU0VTW2Jhc2VdO1xuXG4gICAgaWYgKGJhc2UgPT09IHRlbXBsYXRlTWV0YS5jb21wbGVtZW50KSB7XG4gICAgICBydW5nLnBhaXJlZEJhc2UgPSBiYXNlO1xuICAgICAgcnVuZy5zbmFwUHJvZ3Jlc3MgPSAwLjA1O1xuICAgICAgdGhpcy5zdGF0ZS5hc3NlbWJsZWRDb3VudCsrO1xuICAgICAgdGhpcy5zdGF0ZS5wbGF5ZXIuY29ycmVjdFBhaXJzKys7XG4gICAgICB0aGlzLnN0YXRlLnBsYXllci5zdHJlYWsrKztcbiAgICAgIGNvbnN0IGJvbnVzID0gTWF0aC5taW4oNTAsICh0aGlzLnN0YXRlLnBsYXllci5zdHJlYWsgLSAxKSAqIDEwKTtcbiAgICAgIHRoaXMuc3RhdGUuc2NvcmUgKz0gMTAwICsgYm9udXM7XG5cbiAgICAgIHRoaXMuYXVkaW8ucGxheUJhc2VTbmFwKHJ1bmcuaW5kZXgsIHJ1bmcuYm9uZHMpO1xuICAgICAgdGhpcy5yZW5kZXJlci50cmlnZ2VyU25hcFNwYXJrcyhjaG9zZW5NZXRhLmNvbG9yKTtcbiAgICAgIHRoaXMudWkuc2hvd1RvYXN0KFxuICAgICAgICBgJHt0ZW1wbGF0ZU1ldGEuY29kZX0gXHUyMTk0ICR7Y2hvc2VuTWV0YS5jb2RlfSBsb2NrZWQhICgke3J1bmcuYm9uZHN9IGh5ZHJvZ2VuIGJvbmRzIFx1MDBCNyArJHsxMDAgKyBib251c30gcHRzKWAsXG4gICAgICAgICdzdWNjZXNzJyxcbiAgICAgICAgMjEwMFxuICAgICAgKTtcblxuICAgICAgaWYgKHRoaXMuc3RhdGUuYXNzZW1ibGVkQ291bnQgPT09IDMpIHtcbiAgICAgICAgdGhpcy51bmxvY2tOb3RlKCdjaGFyZ2FmZicpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnN0YXRlLmFzc2VtYmxlZENvdW50ID09PSA3KSB7XG4gICAgICAgIHRoaXMudW5sb2NrTm90ZSgnd2lsa2lucycpO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5zdGF0ZS5hc3NlbWJsZWRDb3VudCA+PSB0aGlzLnN0YXRlLnRvdGFsUnVuZ3MpIHtcbiAgICAgICAgdGhpcy51bmxvY2tOb3RlKCdjaGFyZ2FmZicpO1xuICAgICAgICB0aGlzLnVubG9ja05vdGUoJ3dpbGtpbnMnKTtcbiAgICAgICAgdGhpcy51bmxvY2tOb3RlKCd3YXRzb25fY3JpY2snKTtcbiAgICAgICAgdGhpcy5zdGF0ZS5waGFzZSA9IDM7XG4gICAgICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgICAgdGhpcy51aS5oaWRlVG9hc3QoKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5VW5sb2NrQ2hpbWUoKTtcbiAgICAgICAgdGhpcy5vcGVuQ29uY2VwdCgnZGlzY292ZXJ5X3RlYW0nKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc3RhdGUuYWN0aXZlUnVuZ0luZGV4ID0gdGhpcy5zdGF0ZS5hc3NlbWJsZWRDb3VudDtcbiAgICAgIH1cblxuICAgICAgdGhpcy51aS5zeW5jKHRoaXMuc3RhdGUpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuXG4gICAgLy8gTWlzbWF0Y2g6IGdlbnRsZSByZWJvdW5kIHphcCArIGVkdWNhdGlvbmFsIGhpbnRcbiAgICB0aGlzLnN0YXRlLnBsYXllci5zdHJlYWsgPSAwO1xuICAgIHRoaXMuYXVkaW8ucGxheU1pc21hdGNoWmFwKCk7XG4gICAgdGhpcy5yZW5kZXJlci50cmlnZ2VyUmVib3VuZChydW5nLmluZGV4LCBiYXNlKTtcblxuICAgIGxldCBoaW50ID0gYCR7dGVtcGxhdGVNZXRhLmNvZGV9ICgke3RlbXBsYXRlTWV0YS5uYW1lfSkgb25seSBwYWlycyB3aXRoICR7dGVtcGxhdGVNZXRhLmNvbXBsZW1lbnR9ICgke0JBU0VTW3RlbXBsYXRlTWV0YS5jb21wbGVtZW50XS5uYW1lfSkuYDtcbiAgICBpZiAodGVtcGxhdGVNZXRhLmZhbWlseSA9PT0gY2hvc2VuTWV0YS5mYW1pbHkpIHtcbiAgICAgIGhpbnQgPVxuICAgICAgICB0ZW1wbGF0ZU1ldGEuZmFtaWx5ID09PSAnUHVyaW5lJ1xuICAgICAgICAgID8gYFJlYm91bmQhIFR3byB3aWRlIFB1cmluZXMgKCR7dGVtcGxhdGVNZXRhLmNvZGV9KyR7Y2hvc2VuTWV0YS5jb2RlfSkgd291bGQgYnVsZ2UgdGhlIDIuMCBubSBoZWxpeFx1MjAxNHBhaXIgd2l0aCAke3RlbXBsYXRlTWV0YS5jb21wbGVtZW50fSFgXG4gICAgICAgICAgOiBgUmVib3VuZCEgVHdvIGNvbXBhY3QgUHlyaW1pZGluZXMgKCR7dGVtcGxhdGVNZXRhLmNvZGV9KyR7Y2hvc2VuTWV0YS5jb2RlfSkgYXJlIHRvbyBuYXJyb3dcdTIwMTRwYWlyIHdpdGggJHt0ZW1wbGF0ZU1ldGEuY29tcGxlbWVudH0hYDtcbiAgICB9XG4gICAgdGhpcy51aS5zaG93VG9hc3QoaGludCwgJ3dhcm4nLCAzMjAwKTtcbiAgICB0aGlzLnVpLnN5bmModGhpcy5zdGF0ZSk7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgcHJpdmF0ZSB1bmxvY2tOb3RlKGlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc3RhdGUudW5sb2NrZWROb3Rlcy5pbmNsdWRlcyhpZCkpIHtcbiAgICAgIHRoaXMuc3RhdGUudW5sb2NrZWROb3Rlcy5wdXNoKGlkKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJldmlld0NvbnRyaWJ1dG9yKGlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgaWYgKCF0aGlzLnN0YXRlLnJldmlld2VkTm90ZXMuaW5jbHVkZXMoaWQpKSB7XG4gICAgICB0aGlzLnN0YXRlLnJldmlld2VkTm90ZXMucHVzaChpZCk7XG4gICAgICB0aGlzLnN0YXRlLnNjb3JlICs9IDUwO1xuICAgICAgdGhpcy5hdWRpby5wbGF5VW5sb2NrQ2hpbWUoKTtcbiAgICAgIHRoaXMudWkuc2hvd1RvYXN0KCdDb250cmlidXRvciBjcmVkaXRlZCBpbiB5b3VyIGFyY2hpdmFsIGxvZyEgKCs1MCBwdHMpJywgJ3N1Y2Nlc3MnLCAyMDAwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgIH1cbiAgICB0aGlzLnVpLnN5bmModGhpcy5zdGF0ZSk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5Db25jZXB0KGlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLmNvbmNlcHRPcGVuID0gdHJ1ZTtcbiAgICB0aGlzLnN0YXRlLmFjdGl2ZUNvbmNlcHRJZCA9IGlkO1xuICAgIHRoaXMuc3RhdGUuYXJjaGl2ZU9wZW4gPSBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbkN1cnJlbnRHdWlkZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgIGlmICh0aGlzLnN0YXRlLnBoYXNlID09PSAxKSB7XG4gICAgICB0aGlzLm9wZW5Db25jZXB0KCd4cmF5X2RpZmZyYWN0aW9uJyk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnN0YXRlLnBoYXNlID09PSAyKSB7XG4gICAgICB0aGlzLm9wZW5Db25jZXB0KCdjaGFyZ2FmZl9ydWxlcycpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm9wZW5Db25jZXB0KCdkaXNjb3ZlcnlfdGVhbScpO1xuICAgIH1cbiAgICB0aGlzLnVpLnN5bmModGhpcy5zdGF0ZSk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5BcmNoaXZlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgdGhpcy5zdGF0ZS5hcmNoaXZlT3BlbiA9IHRydWU7XG4gICAgdGhpcy5zdGF0ZS50dXRvcmlhbE9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLnN0YXRlLmNvbmNlcHRPcGVuID0gZmFsc2U7XG4gICAgdGhpcy51aS5zeW5jKHRoaXMuc3RhdGUpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVNb2RhbFByaW1hcnkoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcblxuICAgIGlmICh0aGlzLnN0YXRlLnR1dG9yaWFsT3Blbikge1xuICAgICAgaWYgKHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwIDwgVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSkge1xuICAgICAgICB0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCsrO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zdGF0ZS50dXRvcmlhbE9wZW4gPSBmYWxzZTtcbiAgICAgICAgY29uc3QgbmV4dENvbmNlcHQgPSB0aGlzLnBlbmRpbmdDb25jZXB0UXVldWUuc2hpZnQoKTtcbiAgICAgICAgaWYgKG5leHRDb25jZXB0KSB7XG4gICAgICAgICAgdGhpcy5vcGVuQ29uY2VwdChuZXh0Q29uY2VwdCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMudWkuc3luYyh0aGlzLnN0YXRlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zdGF0ZS5jb25jZXB0T3Blbikge1xuICAgICAgY29uc3QgY2xvc2VkSWQgPSB0aGlzLnN0YXRlLmFjdGl2ZUNvbmNlcHRJZDtcbiAgICAgIHRoaXMuc3RhdGUuY29uY2VwdE9wZW4gPSBmYWxzZTtcbiAgICAgIHRoaXMuc3RhdGUuYWN0aXZlQ29uY2VwdElkID0gbnVsbDtcblxuICAgICAgaWYgKGNsb3NlZElkID09PSAncGhvdG9fNTFfZGVjb2RlZCcpIHtcbiAgICAgICAgdGhpcy5zdGF0ZS5waGFzZSA9IDI7XG4gICAgICAgIHRoaXMub3BlbkNvbmNlcHQoJ2NoYXJnYWZmX3J1bGVzJyk7XG4gICAgICB9XG4gICAgICB0aGlzLnVpLnN5bmModGhpcy5zdGF0ZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc3RhdGUuYXJjaGl2ZU9wZW4pIHtcbiAgICAgIHRoaXMuc3RhdGUuYXJjaGl2ZU9wZW4gPSBmYWxzZTtcbiAgICAgIHRoaXMudWkuc3luYyh0aGlzLnN0YXRlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZU1vZGFsU2Vjb25kYXJ5KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgdGhpcy5zdGF0ZS50dXRvcmlhbE9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLnBlbmRpbmdDb25jZXB0UXVldWUgPSBbXTtcbiAgICB0aGlzLnVpLnN5bmModGhpcy5zdGF0ZSk7XG4gIH1cblxuICBwdWJsaWMgZGlzbWlzc01vZGFsKCk6IHZvaWQge1xuICAgIGNvbnN0IHdhc1Bob3RvNTEgPSB0aGlzLnN0YXRlLmNvbmNlcHRPcGVuICYmIHRoaXMuc3RhdGUuYWN0aXZlQ29uY2VwdElkID09PSAncGhvdG9fNTFfZGVjb2RlZCc7XG4gICAgdGhpcy5zdGF0ZS50dXRvcmlhbE9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLnN0YXRlLmNvbmNlcHRPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5zdGF0ZS5hY3RpdmVDb25jZXB0SWQgPSBudWxsO1xuICAgIHRoaXMuc3RhdGUuYXJjaGl2ZU9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLnBlbmRpbmdDb25jZXB0UXVldWUgPSBbXTtcbiAgICBpZiAod2FzUGhvdG81MSkge1xuICAgICAgdGhpcy5zdGF0ZS5waGFzZSA9IDI7XG4gICAgfVxuICAgIHRoaXMudWkuc3luYyh0aGlzLnN0YXRlKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0SW5zcGVjdGluZ0hlbGl4KGluc3BlY3Rpbmc6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgdGhpcy5zdGF0ZS5pbnNwZWN0aW5nSGVsaXggPSBpbnNwZWN0aW5nO1xuICAgIHRoaXMudWkuc3luYyh0aGlzLnN0YXRlKTtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlTXV0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLm11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgdGhpcy51aS5zeW5jKHRoaXMuc3RhdGUpO1xuICB9XG5cbiAgcHVibGljIHJlc3RhcnQoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuc3RhdGUubXV0ZWQ7XG4gICAgY29uc3QgZnJlc2ggPSBjcmVhdGVJbml0aWFsU3RhdGUobXV0ZWQpO1xuICAgIE9iamVjdC5hc3NpZ24odGhpcy5zdGF0ZSwgZnJlc2gpO1xuICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc3RhdGUucGhhc2UgPSAxO1xuICAgIHRoaXMucmVjb21wdXRlU2lnbmFsTG9jaygpO1xuICAgIHRoaXMucGVuZGluZ0NvbmNlcHRRdWV1ZSA9IFtdO1xuICAgIHRoaXMudWkuaGlkZVRvYXN0KCk7XG4gICAgdGhpcy51aS5zeW5jKHRoaXMuc3RhdGUpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgY2FuY2VsQW5pbWF0aW9uRnJhbWUodGhpcy5yYWZJZCk7XG4gIH1cbn1cblxubmV3IENyYWNrVGhlSGVsaXhHYW1lKCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxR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
