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
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.55,
        muteStorageKey: "ripples1848_muted",
        defaultSfxMinGapMs: 65
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load({
        bgm: "assets/audio/chamber_atlas.mp3",
        click: "assets/audio/click.wav",
        ripple: "assets/audio/ripple.wav",
        tick: "assets/audio/tick.wav",
        crackdown: "assets/audio/crackdown.wav",
        unlock: "assets/audio/unlock.wav",
        victory: "assets/audio/victory.wav",
        defeat: "assets/audio/defeat.wav"
      });
    }
    unlockAndStartBgm() {
      void this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    play(key, opts) {
      void this.mgr.unlock();
      this.mgr.playSfx(key, {
        volume: opts?.volume ?? 0.6,
        rate: opts?.rate ?? 1,
        jitter: key === "tick" || key === "click" ? 0.05 : 0.02
      });
    }
    toggleMute() {
      const muted = this.mgr.toggleMute();
      return muted;
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };

  // src/data/eras.ts
  var START_YEAR = 1815;
  var END_YEAR = 1871;
  var REFORM_GOAL_TARGET = 10;
  var IDEOLOGY_COLORS = {
    conservative: {
      main: "#5b4b7a",
      glow: "rgba(110, 90, 150, 0.55)",
      fill: "rgba(91, 75, 122, 0.24)",
      label: "Conservatism"
    },
    liberal: {
      main: "#c88a1e",
      glow: "rgba(224, 165, 50, 0.62)",
      fill: "rgba(200, 138, 30, 0.27)",
      label: "Liberalism"
    },
    nationalist: {
      main: "#c24136",
      glow: "rgba(218, 82, 70, 0.60)",
      fill: "rgba(194, 65, 54, 0.25)",
      label: "Nationalism"
    }
  };
  var ERAS = [
    {
      id: "vienna",
      startYear: 1815,
      name: "Congress of Vienna",
      shortName: "Congress of Vienna",
      eyebrow: "Era I \xB7 1815\u20131829",
      title: "The Congress of Vienna",
      body: "After decades of war, European monarchs met in Vienna to redraw borders and restore royal rule. Yet new ideas\u2014free speech, written constitutions, and national identity\u2014were already circulating in coffeehouses and print shops.",
      callout: "Goal: Guide Europe from 1815 to 1871 by spreading Liberalism or Nationalism to at least 4 of the 5 Target Capitals (starred on the map) and keeping reform alive for 10 years, while protecting Political Freedom and Economic Growth."
    },
    {
      id: "railways",
      startYear: 1830,
      name: "Age of Reform & Railways",
      shortName: "Reform & Railways",
      eyebrow: "Era II \xB7 1830\u20131847 \xB7 New Tool Unlocked",
      title: "Railways, Telegraphs & Crackdowns",
      body: "In 1830, street protests in Paris toppled an absolutist king and sent shockwaves across Europe. At the same time, steam railways and telegraph wires began linking distant capitals\u2014carrying both commerce and news in hours instead of weeks!",
      callout: "Unlocked: Rail & Telegraph Links! Build rail corridors between neighboring capitals to speed up ideological ripples (+60% spread) and boost Economic Growth. Watch out: conservative monarchies can now launch Crackdowns & Censorship."
    },
    {
      id: "springtime",
      startYear: 1848,
      name: "Springtime of Nations",
      shortName: "Springtime of Nations",
      eyebrow: "Era III \xB7 1848\u20131858 \xB7 Historic Wave",
      title: "1848: The Springtime of Nations!",
      body: "Synchronized revolutions have erupted from Paris to Vienna, Berlin, Budapest, and Milan! Printers, students, artisans, and middle-class reformers are demanding written constitutions, parliaments, and national self-rule.",
      callout: "Unlocked: Constitutional Convention! Use it in any capital where Liberalism + Nationalism is at least 45% to lock in constitutional reform, boost Political Freedom, and resist Conservative Crackdowns."
    },
    {
      id: "unification",
      startYear: 1859,
      name: "Era of Unification",
      shortName: "Era of Unification",
      eyebrow: "Era IV \xB7 1859\u20131871 \xB7 Final Chapter",
      title: "Italian & German Unification",
      body: "Even after conservative backlash slowed the 1848 revolutions, Nationalism kept reshaping the map. Between 1859 and 1871, scattered Italian kingdoms and German states forged unified nation-states that transformed modern Europe.",
      callout: "Final Push: Nationalist ripples now carry extra momentum in the Italian States, Prussia, and Frankfurt. Keep Political Freedom strong and hold reformed capitals through 1871!"
    }
  ];
  var CRACKDOWN_POPUP = {
    eyebrow: "Monarchy Counter-Pressure",
    title: "Conservative Crackdown & Censorship",
    body: "Royal ministers have ordered police censorship and closed independent newspapers to quiet unrest. Crackdowns temporarily raise Conservatism, but silencing citizens and restricting commerce causes lasting harm.",
    callout: "Key Takeaway: Every suppressed region loses Political Freedom and Economic Growth over time. Counter crackdowns with Printing Presses, Rail Links, and Constitutional Conventions!"
  };
  var GLOSSARY = {
    "Concert of Europe": {
      term: "Concert of Europe",
      definition: "An agreement made in 1815 by Europe\u2019s great monarchies (Austria, Prussia, Russia, Britain, and France) to cooperate and stop new revolutions from upsetting royal borders."
    },
    Conservatism: {
      term: "Conservatism",
      definition: "A political outlook favoring monarchy, traditional institutions, social order, and slow change\u2014often using censorship to prevent rapid upheaval."
    },
    Liberalism: {
      term: "Liberalism",
      definition: "A 19th-century movement calling for written constitutions, elected parliaments, free speech, a free press, and legal equality for citizens."
    },
    Nationalism: {
      term: "Nationalism",
      definition: "The belief that people who share a common language, culture, or history should govern themselves in a unified nation-state rather than live under a distant empire."
    },
    "Constitutional Monarchy": {
      term: "Constitutional Monarchy",
      definition: "A government where a king or queen remains head of state, but their power is limited by a written constitution and an elected parliament."
    },
    Suffrage: {
      term: "Suffrage",
      definition: "The legal right to vote in public elections. In the 1800s, middle-class citizens and later working-class people campaigned to expand suffrage."
    },
    Censorship: {
      term: "Censorship",
      definition: "Official government control over newspapers, pamphlets, and speeches to ban ideas that challenge the rulers."
    },
    "Self-Determination": {
      term: "Self-Determination",
      definition: "The idea that a community or cultural group should decide its own laws and political future instead of being ruled by an outside empire."
    },
    Unification: {
      term: "Unification",
      definition: "Joining separate small kingdoms, duchies, or states into one shared country\u2014such as the unification of Italy (1861) and Germany (1871)."
    },
    "Industrial Railways": {
      term: "Industrial Railways",
      definition: "Steam-powered train networks built across 19th-century Europe that connected cities, boosted trade, and carried newspapers and ideas rapidly across borders."
    }
  };
  function getEraForYear(year) {
    let current = ERAS[0];
    for (const era of ERAS) {
      if (year >= era.startYear) current = era;
    }
    return current;
  }

  // src/data/regions.ts
  var MAP_WIDTH = 1e3;
  var MAP_HEIGHT = 620;
  var CONTEXT_LANDMASSES = [
    {
      name: "Iberia",
      polygon: [
        { x: 112, y: 416 },
        { x: 164, y: 412 },
        { x: 214, y: 418 },
        { x: 256, y: 428 },
        { x: 264, y: 446 },
        { x: 242, y: 472 },
        { x: 226, y: 504 },
        { x: 194, y: 526 },
        { x: 152, y: 530 },
        { x: 120, y: 516 },
        { x: 106, y: 486 },
        { x: 112, y: 454 },
        { x: 100, y: 434 }
      ]
    },
    {
      name: "Scandinavia",
      polygon: [
        { x: 416, y: 158 },
        { x: 432, y: 112 },
        { x: 468, y: 68 },
        { x: 524, y: 40 },
        { x: 576, y: 46 },
        { x: 602, y: 74 },
        { x: 578, y: 108 },
        { x: 554, y: 138 },
        { x: 530, y: 168 },
        { x: 492, y: 192 },
        { x: 462, y: 192 },
        { x: 444, y: 166 }
      ]
    },
    {
      name: "Denmark",
      polygon: [
        { x: 416, y: 204 },
        { x: 440, y: 200 },
        { x: 444, y: 230 },
        { x: 420, y: 234 },
        { x: 410, y: 220 }
      ]
    },
    {
      name: "Ottoman Balkans",
      polygon: [
        { x: 560, y: 438 },
        { x: 616, y: 442 },
        { x: 678, y: 438 },
        { x: 726, y: 452 },
        { x: 748, y: 482 },
        { x: 728, y: 516 },
        { x: 696, y: 534 },
        { x: 678, y: 572 },
        { x: 650, y: 586 },
        { x: 626, y: 562 },
        { x: 604, y: 522 },
        { x: 580, y: 486 }
      ]
    },
    {
      name: "North Africa",
      polygon: [
        { x: 94, y: 566 },
        { x: 186, y: 562 },
        { x: 288, y: 566 },
        { x: 394, y: 572 },
        { x: 472, y: 584 },
        { x: 526, y: 612 },
        { x: 94, y: 612 }
      ]
    }
  ];
  var REGIONS = [
    {
      id: "london",
      name: "Great Britain",
      capital: "London",
      isTargetCapital: false,
      polygons: [
        [
          { x: 238, y: 148 },
          { x: 264, y: 158 },
          { x: 274, y: 194 },
          { x: 292, y: 224 },
          { x: 306, y: 256 },
          { x: 310, y: 282 },
          { x: 292, y: 298 },
          { x: 252, y: 304 },
          { x: 214, y: 306 },
          { x: 232, y: 282 },
          { x: 222, y: 256 },
          { x: 234, y: 232 },
          { x: 218, y: 204 },
          { x: 222, y: 174 }
        ],
        // Ireland
        [
          { x: 176, y: 214 },
          { x: 202, y: 212 },
          { x: 206, y: 242 },
          { x: 198, y: 272 },
          { x: 168, y: 276 },
          { x: 154, y: 256 },
          { x: 160, y: 230 }
        ]
      ],
      capitalPos: { x: 274, y: 280 },
      labelPos: { x: 246, y: 238 },
      neighbors: ["paris", "frankfurt"],
      initial: {
        conservative: 36,
        liberal: 54,
        nationalist: 10,
        freedom: 68,
        economy: 74
      },
      summary: "An industrial powerhouse with a Parliament and relatively free press. British reformers gradually expanded voting rights through laws like the 1832 Reform Act rather than sudden revolution.",
      eraNote: "Industrial railways and printed newspapers spread quickly from Britain across the English Channel.",
      keyTerms: ["Constitutional Monarchy", "Suffrage", "Industrial Railways"]
    },
    {
      id: "paris",
      name: "France",
      capital: "Paris",
      isTargetCapital: true,
      polygons: [
        [
          { x: 254, y: 326 },
          { x: 296, y: 316 },
          { x: 340, y: 314 },
          { x: 374, y: 336 },
          { x: 382, y: 366 },
          { x: 376, y: 404 },
          { x: 366, y: 432 },
          { x: 332, y: 444 },
          { x: 294, y: 442 },
          { x: 256, y: 428 },
          { x: 244, y: 394 },
          { x: 222, y: 368 },
          { x: 206, y: 350 },
          { x: 234, y: 338 }
        ]
      ],
      capitalPos: { x: 300, y: 356 },
      labelPos: { x: 296, y: 394 },
      neighbors: ["london", "frankfurt", "italy"],
      initial: {
        conservative: 56,
        liberal: 32,
        nationalist: 12,
        freedom: 48,
        economy: 58
      },
      summary: "After 1815, the Bourbon monarchy returned under a limited charter. Paris remained the spark of European politics\u2014when Parisians rose in 1830 and February 1848, ripples raced across the continent.",
      eraNote: "Target Capital: Keep Liberal or Nationalist reform thriving in Paris to inspire neighboring states.",
      keyTerms: ["Liberalism", "Suffrage", "Censorship"]
    },
    {
      id: "frankfurt",
      name: "German Confederation",
      capital: "Frankfurt",
      isTargetCapital: false,
      polygons: [
        [
          { x: 344, y: 296 },
          { x: 370, y: 266 },
          { x: 414, y: 242 },
          { x: 442, y: 248 },
          { x: 454, y: 282 },
          { x: 468, y: 322 },
          { x: 462, y: 364 },
          { x: 434, y: 390 },
          { x: 394, y: 390 },
          { x: 378, y: 364 },
          { x: 374, y: 334 },
          { x: 344, y: 314 }
        ]
      ],
      capitalPos: { x: 414, y: 326 },
      labelPos: { x: 408, y: 292 },
      neighbors: ["london", "paris", "berlin", "vienna", "italy"],
      initial: {
        conservative: 54,
        liberal: 24,
        nationalist: 22,
        freedom: 46,
        economy: 56
      },
      summary: "A loose association of 39 German states created at the Congress of Vienna. In 1848, delegates met at the Frankfurt Parliament hoping to draft a constitution for a united Germany.",
      eraNote: "Central crossroads: Rail links through Frankfurt rapidly carry ideological waves between West and East.",
      keyTerms: ["Unification", "Liberalism", "Nationalism"]
    },
    {
      id: "berlin",
      name: "Prussia",
      capital: "Berlin",
      isTargetCapital: true,
      polygons: [
        [
          { x: 440, y: 238 },
          { x: 486, y: 224 },
          { x: 538, y: 212 },
          { x: 586, y: 214 },
          { x: 616, y: 228 },
          { x: 612, y: 264 },
          { x: 598, y: 294 },
          { x: 552, y: 308 },
          { x: 496, y: 314 },
          { x: 466, y: 310 },
          { x: 452, y: 274 }
        ]
      ],
      capitalPos: { x: 516, y: 264 },
      labelPos: { x: 522, y: 238 },
      neighbors: ["frankfurt", "vienna", "stpetersburg"],
      initial: {
        conservative: 64,
        liberal: 18,
        nationalist: 18,
        freedom: 40,
        economy: 60
      },
      summary: "A disciplined northern German kingdom with strong universities, growing industry, and a powerful royal army. In March 1848, citizens in Berlin demanded a written constitution and parliament.",
      eraNote: "Target Capital: Prussia plays a decisive role in both 1848 constitutional debates and 1871 German Unification.",
      keyTerms: ["Conservatism", "Unification", "Industrial Railways"]
    },
    {
      id: "vienna",
      name: "Austrian Empire",
      capital: "Vienna",
      isTargetCapital: true,
      polygons: [
        [
          { x: 466, y: 314 },
          { x: 522, y: 310 },
          { x: 578, y: 304 },
          { x: 606, y: 332 },
          { x: 590, y: 368 },
          { x: 568, y: 406 },
          { x: 530, y: 416 },
          { x: 486, y: 414 },
          { x: 456, y: 392 },
          { x: 462, y: 356 }
        ]
      ],
      capitalPos: { x: 540, y: 360 },
      labelPos: { x: 514, y: 338 },
      neighbors: ["frankfurt", "berlin", "budapest", "italy", "stpetersburg"],
      initial: {
        conservative: 72,
        liberal: 16,
        nationalist: 12,
        freedom: 34,
        economy: 50
      },
      summary: "The diplomatic center of the Concert of Europe. Ruling a multi-ethnic empire, Vienna relied heavily on censorship\u2014until March 1848 protests forced rapid constitutional promises.",
      eraNote: "Target Capital: Reforming Vienna weakens conservative censorship across all of Central Europe.",
      keyTerms: ["Concert of Europe", "Censorship", "Conservatism"]
    },
    {
      id: "budapest",
      name: "Kingdom of Hungary",
      capital: "Budapest",
      isTargetCapital: true,
      polygons: [
        [
          { x: 586, y: 340 },
          { x: 636, y: 332 },
          { x: 682, y: 344 },
          { x: 712, y: 378 },
          { x: 704, y: 416 },
          { x: 674, y: 438 },
          { x: 616, y: 440 },
          { x: 568, y: 432 },
          { x: 568, y: 396 },
          { x: 584, y: 366 }
        ]
      ],
      capitalPos: { x: 628, y: 386 },
      labelPos: { x: 636, y: 362 },
      neighbors: ["vienna", "stpetersburg", "italy"],
      initial: {
        conservative: 54,
        liberal: 18,
        nationalist: 28,
        freedom: 38,
        economy: 46
      },
      summary: "Part of the Habsburg lands with a proud parliamentary tradition. In 1848, Hungarian reformers pushed for press freedom, an end to serfdom, and national self-rule.",
      eraNote: "Target Capital: Strong Nationalist energy here responds quickly to ripples from Vienna.",
      keyTerms: ["Self-Determination", "Nationalism", "Liberalism"]
    },
    {
      id: "italy",
      name: "Italian States",
      capital: "Milan & Rome",
      isTargetCapital: true,
      polygons: [
        // Classic Italian boot
        [
          { x: 384, y: 406 },
          { x: 424, y: 396 },
          { x: 466, y: 404 },
          { x: 478, y: 428 },
          { x: 496, y: 458 },
          { x: 522, y: 486 },
          { x: 544, y: 506 },
          { x: 538, y: 520 },
          { x: 522, y: 514 },
          { x: 524, y: 542 },
          { x: 506, y: 550 },
          { x: 498, y: 524 },
          { x: 474, y: 496 },
          { x: 448, y: 466 },
          { x: 422, y: 444 },
          { x: 392, y: 436 }
        ],
        // Sicily
        [
          { x: 464, y: 548 },
          { x: 502, y: 548 },
          { x: 494, y: 570 },
          { x: 460, y: 562 }
        ],
        // Sardinia
        [
          { x: 400, y: 484 },
          { x: 420, y: 484 },
          { x: 418, y: 526 },
          { x: 398, y: 522 }
        ]
      ],
      capitalPos: { x: 462, y: 462 },
      labelPos: { x: 440, y: 424 },
      neighbors: ["paris", "frankfurt", "vienna", "budapest"],
      initial: {
        conservative: 60,
        liberal: 18,
        nationalist: 22,
        freedom: 36,
        economy: 48
      },
      summary: 'Divided after 1815 into separate kingdoms, duchies, and Austrian-controlled northern provinces. The Risorgimento ("Resurgence") united citizens dreaming of one constitutional Italy.',
      eraNote: "Target Capital: Both Milan (north) and Rome (center) became iconic symbols of Italian Unification.",
      keyTerms: ["Unification", "Self-Determination", "Nationalism"]
    },
    {
      id: "stpetersburg",
      name: "Russian Empire",
      capital: "St. Petersburg",
      isTargetCapital: false,
      polygons: [
        [
          { x: 626, y: 126 },
          { x: 698, y: 112 },
          { x: 784, y: 108 },
          { x: 856, y: 120 },
          { x: 874, y: 196 },
          { x: 868, y: 292 },
          { x: 854, y: 374 },
          { x: 786, y: 406 },
          { x: 726, y: 392 },
          { x: 706, y: 356 },
          { x: 668, y: 332 },
          { x: 610, y: 316 },
          { x: 616, y: 256 },
          { x: 618, y: 204 },
          { x: 638, y: 170 }
        ]
      ],
      capitalPos: { x: 724, y: 184 },
      labelPos: { x: 764, y: 258 },
      neighbors: ["berlin", "vienna", "budapest"],
      initial: {
        conservative: 82,
        liberal: 10,
        nationalist: 8,
        freedom: 24,
        economy: 40
      },
      summary: "A vast conservative monarchy that acted as the strongest defender of the 1815 order, sometimes sending troops to help neighboring monarchs suppress revolutions.",
      eraNote: "Even in Russia, growing debate over modernization eventually led to major reforms like the 1861 emancipation of the serfs.",
      keyTerms: ["Conservatism", "Concert of Europe", "Censorship"]
    }
  ];
  var REGION_MAP = REGIONS.reduce(
    (acc, r) => {
      acc[r.id] = r;
      return acc;
    },
    {}
  );

  // src/renderer.ts
  function pointInPolygon(pt, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i].x;
      const yi = poly[i].y;
      const xj = poly[j].x;
      const yj = poly[j].y;
      const intersect = yi > pt.y !== yj > pt.y && pt.x < (xj - xi) * (pt.y - yi) / (yj - yi + 1e-9) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }
  var AtlasRenderer = class {
    canvas;
    ctx;
    parchmentImg;
    parchmentLoaded = false;
    width = 1280;
    height = 720;
    scale = 1;
    offsetX = 0;
    offsetY = 0;
    hoveredRegion = null;
    animTime = 0;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not initialize 2D context");
      this.ctx = ctx;
      this.parchmentImg = new Image();
      this.parchmentImg.onload = () => {
        this.parchmentLoaded = true;
      };
      this.parchmentImg.src = "assets/parchment_bg.png";
    }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.max(1, Math.floor(this.width * dpr));
      this.canvas.height = Math.max(1, Math.floor(this.height * dpr));
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const topSafe = this.height < 450 ? 50 : 66;
      const bottomSafe = this.height < 450 ? 56 : 74;
      const sidePad = this.width < 640 ? 10 : 26;
      const availW = Math.max(200, this.width - sidePad * 2);
      const availH = Math.max(180, this.height - topSafe - bottomSafe);
      this.scale = Math.min(availW / MAP_WIDTH, availH / MAP_HEIGHT);
      this.offsetX = (this.width - MAP_WIDTH * this.scale) * 0.5;
      this.offsetY = topSafe + (availH - MAP_HEIGHT * this.scale) * 0.5;
    }
    screenToMap(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const x = (clientX - rect.left - this.offsetX) / this.scale;
      const y = (clientY - rect.top - this.offsetY) / this.scale;
      return { x, y };
    }
    hitTest(clientX, clientY) {
      const pt = this.screenToMap(clientX, clientY);
      for (const def of REGIONS) {
        const dist = Math.hypot(pt.x - def.capitalPos.x, pt.y - def.capitalPos.y);
        if (dist <= 28) return def.id;
      }
      for (const def of REGIONS) {
        for (const poly of def.polygons) {
          if (pointInPolygon(pt, poly)) return def.id;
        }
      }
      return null;
    }
    setHovered(id) {
      this.hoveredRegion = id;
      this.canvas.style.cursor = id ? "pointer" : "default";
    }
    render(sim, dt) {
      this.animTime += Math.min(dt, 0.1);
      const ctx = this.ctx;
      ctx.fillStyle = "#eadec5";
      ctx.fillRect(0, 0, this.width, this.height);
      if (this.parchmentLoaded) {
        ctx.save();
        ctx.globalAlpha = 0.92;
        const imgRatio = this.parchmentImg.width / this.parchmentImg.height;
        const viewRatio = this.width / this.height;
        let drawW = this.width;
        let drawH = this.height;
        let dx = 0;
        let dy = 0;
        if (viewRatio > imgRatio) {
          drawH = this.width / imgRatio;
          dy = (this.height - drawH) * 0.5;
        } else {
          drawW = this.height * imgRatio;
          dx = (this.width - drawW) * 0.5;
        }
        ctx.drawImage(this.parchmentImg, dx, dy, drawW, drawH);
        ctx.restore();
      }
      ctx.fillStyle = "rgba(182, 202, 206, 0.17)";
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.save();
      ctx.translate(this.offsetX, this.offsetY);
      ctx.scale(this.scale, this.scale);
      this.drawAtlasDecor(ctx);
      for (const land of CONTEXT_LANDMASSES) {
        ctx.save();
        this.tracePolygon(ctx, land.polygon);
        ctx.fillStyle = "rgba(226, 214, 188, 0.72)";
        ctx.fill();
        ctx.strokeStyle = "rgba(116, 94, 68, 0.45)";
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
      }
      for (const def of REGIONS) {
        const state = sim.regions[def.id];
        const palette = IDEOLOGY_COLORS[state.dominant];
        const isSelected = sim.selectedRegion === def.id;
        const isHovered = this.hoveredRegion === def.id;
        const isTutorialTarget = sim.screen === "playing" && sim.tutorialStep === 0 && def.id === "paris";
        for (const poly of def.polygons) {
          ctx.save();
          this.tracePolygon(ctx, poly);
          ctx.fillStyle = "#f5ecd9";
          ctx.fill();
          ctx.fillStyle = palette.fill;
          ctx.fill();
          const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 3.2 + def.capitalPos.x * 0.01);
          ctx.shadowColor = palette.glow;
          ctx.shadowBlur = isSelected ? 22 : isHovered || isTutorialTarget ? 16 : 8 + state.agitation / 100 * 8;
          ctx.strokeStyle = isSelected ? "#2a2017" : palette.main;
          ctx.lineWidth = isSelected ? 3.2 : isHovered ? 2.6 : 1.9;
          ctx.stroke();
          ctx.shadowBlur = 0;
          ctx.strokeStyle = "rgba(54, 40, 26, 0.78)";
          ctx.lineWidth = 1.1;
          ctx.stroke();
          if (isTutorialTarget) {
            ctx.strokeStyle = `rgba(200, 138, 30, ${0.45 + pulse * 0.45})`;
            ctx.lineWidth = 3.5;
            ctx.stroke();
          }
          ctx.restore();
        }
      }
      this.drawRailNetwork(ctx, sim);
      for (const rp of sim.ripples) {
        const col = IDEOLOGY_COLORS[rp.ideology];
        ctx.save();
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, Math.max(2, rp.radius), 0, Math.PI * 2);
        ctx.strokeStyle = col.main;
        ctx.globalAlpha = rp.alpha * 0.85;
        ctx.lineWidth = rp.inward ? 3.2 : 2.6;
        ctx.stroke();
        if (!rp.inward && rp.radius > 20) {
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.radius * 0.72, 0, Math.PI * 2);
          ctx.globalAlpha = rp.alpha * 0.4;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        ctx.restore();
      }
      for (const def of REGIONS) {
        this.drawCapitalBadge(ctx, sim, def.id);
      }
      ctx.restore();
    }
    tracePolygon(ctx, pts) {
      ctx.beginPath();
      pts.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.closePath();
    }
    drawAtlasDecor(ctx) {
      ctx.save();
      ctx.font = "italic 16px AtlasSerif, Georgia, serif";
      ctx.fillStyle = "rgba(72, 62, 48, 0.45)";
      ctx.textAlign = "center";
      ctx.fillText("ATLANTIC OCEAN", 105, 310);
      ctx.fillText("NORTH SEA", 344, 212);
      ctx.fillText("MEDITERRANEAN SEA", 354, 520);
      const cx = 86;
      const cy = 112;
      const r = 34;
      ctx.strokeStyle = "rgba(92, 75, 55, 0.45)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.78, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const ang = i * Math.PI / 4;
        const len = i % 2 === 0 ? r * 0.92 : r * 0.6;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.font = "bold 11px AtlasSerif, Georgia, serif";
      ctx.fillStyle = "rgba(72, 56, 38, 0.72)";
      ctx.fillText("N", cx, cy - r - 5);
      ctx.restore();
    }
    drawRailNetwork(ctx, sim) {
      const drawn = /* @__PURE__ */ new Set();
      for (const def of REGIONS) {
        const state = sim.regions[def.id];
        for (const nId of state.railLinks) {
          const pairKey = [def.id, nId].sort().join("-");
          if (drawn.has(pairKey)) continue;
          drawn.add(pairKey);
          const a = def.capitalPos;
          const b = REGION_MAP[nId].capitalPos;
          ctx.save();
          ctx.strokeStyle = "rgba(200, 138, 30, 0.35)";
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
          ctx.strokeStyle = "#3b2c1d";
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
          ctx.strokeStyle = "#faf3e5";
          ctx.lineWidth = 1.4;
          ctx.setLineDash([5, 5]);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
          ctx.restore();
        }
      }
      for (const p of sim.railPulses) {
        const a = REGION_MAP[p.from].capitalPos;
        const b = REGION_MAP[p.to].capitalPos;
        const x = a.x + (b.x - a.x) * p.progress;
        const y = a.y + (b.y - a.y) * p.progress;
        ctx.save();
        ctx.fillStyle = IDEOLOGY_COLORS[p.ideology].main;
        ctx.shadowColor = IDEOLOGY_COLORS[p.ideology].glow;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(x, y, 4.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    drawCapitalBadge(ctx, sim, id) {
      const def = REGION_MAP[id];
      const state = sim.regions[id];
      const col = IDEOLOGY_COLORS[state.dominant];
      const { x, y } = def.capitalPos;
      const isSelected = sim.selectedRegion === id;
      ctx.save();
      if (state.agitation >= 40) {
        const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 4.5 + x * 0.02);
        ctx.beginPath();
        ctx.arc(x, y, 13 + pulse * 6, 0, Math.PI * 2);
        ctx.strokeStyle = col.main;
        ctx.globalAlpha = 0.4 + pulse * 0.3;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      const radius = def.isTargetCapital ? 10 : 8;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = "#fbf5e6";
      ctx.fill();
      ctx.lineWidth = isSelected ? 3 : 2.2;
      ctx.strokeStyle = col.main;
      ctx.stroke();
      ctx.fillStyle = col.main;
      if (def.isTargetCapital) {
        this.drawStar(ctx, x, y, 5, 5.8, 2.7);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(x, y, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
      if (state.reformLocked) {
        ctx.fillStyle = "#2b6e3f";
        ctx.beginPath();
        ctx.arc(x + 12, y - 9, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.font = "bold 9px AtlasUI, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("\u2713", x + 12, y - 8.5);
      } else if (state.crackdownTurns > 0) {
        ctx.fillStyle = "#5b4b7a";
        ctx.beginPath();
        ctx.arc(x + 12, y - 9, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.font = "bold 9px AtlasUI, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("!", x + 12, y - 8.5);
      }
      const labelText = def.capital;
      ctx.font = "700 13px AtlasSerif, Georgia, serif";
      const textW = ctx.measureText(labelText).width;
      const padX = 7;
      const boxW = textW + padX * 2;
      const boxH = 20;
      const bx = x - boxW * 0.5;
      const by = y + radius + 5;
      ctx.fillStyle = isSelected ? "#3d2d1e" : "rgba(251, 245, 230, 0.92)";
      ctx.strokeStyle = isSelected ? "#c88a1e" : col.main;
      ctx.lineWidth = isSelected ? 1.8 : 1.2;
      this.roundRect(ctx, bx, by, boxW, boxH, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isSelected ? "#fbf5e6" : "#2a2017";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(labelText, x, by + boxH * 0.5 + 0.5);
      ctx.restore();
    }
    drawStar(ctx, cx, cy, spikes, outerR, innerR) {
      let rot = Math.PI / 2 * 3;
      const step = Math.PI / spikes;
      ctx.beginPath();
      ctx.moveTo(cx, cy - outerR);
      for (let i = 0; i < spikes; i++) {
        ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
        rot += step;
        ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
        rot += step;
      }
      ctx.closePath();
    }
    roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }
  };

  // src/simulation.ts
  var YEAR_INTERVAL_SEC = 2.4;
  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }
  function normalizeIdeologies(r) {
    r.conservative = Math.max(4, r.conservative);
    r.liberal = Math.max(4, r.liberal);
    r.nationalist = Math.max(4, r.nationalist);
    const sum = r.conservative + r.liberal + r.nationalist;
    r.conservative = Math.round(r.conservative / sum * 100);
    r.liberal = Math.round(r.liberal / sum * 100);
    r.nationalist = Math.max(4, 100 - r.conservative - r.liberal);
    if (r.liberal >= r.conservative && r.liberal >= r.nationalist) {
      r.dominant = "liberal";
    } else if (r.nationalist >= r.conservative && r.nationalist >= r.liberal) {
      r.dominant = "nationalist";
    } else {
      r.dominant = "conservative";
    }
  }
  var AtlasSimulation = class {
    screen = "title";
    year = START_YEAR;
    playing = false;
    influence = 4;
    maxInfluence = 6;
    reformGoalYears = 0;
    selectedRegion = null;
    tutorialStep = 0;
    // 0: click region, 1: deploy tool, 2: advance timeline, 3: done
    outcome = "none";
    outcomeTitle = "";
    outcomeReflection = "";
    activePopup = null;
    regions;
    ripples = [];
    railPulses = [];
    nextRippleId = 1;
    yearTimer = 0;
    titleAmbientTimer = 0;
    simTime = 0;
    shownEras = /* @__PURE__ */ new Set(["vienna"]);
    shownCrackdownPopup = false;
    callbacks;
    constructor(callbacks = {}) {
      this.callbacks = callbacks;
      this.regions = this.createInitialRegions();
    }
    createInitialRegions() {
      const map = {};
      for (const def of REGIONS) {
        const state = {
          id: def.id,
          conservative: def.initial.conservative,
          liberal: def.initial.liberal,
          nationalist: def.initial.nationalist,
          dominant: "conservative",
          agitation: def.id === "paris" ? 28 : 14,
          freedom: def.initial.freedom,
          economy: def.initial.economy,
          reformLocked: false,
          crackdownTurns: 0,
          crackdownCount: 0,
          reformYears: 0,
          railLinks: [],
          lastSurgeAt: -10
        };
        normalizeIdeologies(state);
        map[def.id] = state;
      }
      return map;
    }
    reset(startImmediately = true) {
      this.year = START_YEAR;
      this.playing = false;
      this.influence = 4;
      this.reformGoalYears = 0;
      this.selectedRegion = null;
      this.tutorialStep = 0;
      this.outcome = "none";
      this.outcomeTitle = "";
      this.outcomeReflection = "";
      this.activePopup = null;
      this.yearTimer = 0;
      this.shownEras = /* @__PURE__ */ new Set(["vienna"]);
      this.shownCrackdownPopup = false;
      this.regions = this.createInitialRegions();
      this.ripples = [];
      this.railPulses = [];
      this.screen = startImmediately ? "playing" : "title";
      this.spawnRipple("paris", "liberal", 110);
      this.callbacks.onStateChange?.();
    }
    startGame() {
      this.reset(true);
      this.callbacks.onSfx?.("unlock");
    }
    getUnlockedTools() {
      return {
        press: true,
        rally: true,
        rail: this.year >= 1830,
        convention: this.year >= 1848
      };
    }
    selectRegion(id) {
      this.selectedRegion = id;
      if (id) {
        this.callbacks.onSfx?.("click");
        if (this.tutorialStep === 0 && this.screen === "playing") {
          this.tutorialStep = 1;
        }
      }
      this.callbacks.onStateChange?.();
    }
    skipTutorial() {
      this.tutorialStep = 3;
      this.callbacks.onSfx?.("click");
      this.callbacks.onStateChange?.();
    }
    dismissPopup() {
      this.activePopup = null;
      this.callbacks.onSfx?.("click");
      this.callbacks.onStateChange?.();
    }
    togglePlay() {
      if (this.screen !== "playing" || this.activePopup) return;
      this.playing = !this.playing;
      this.callbacks.onSfx?.("click");
      if (this.playing && this.tutorialStep === 2) {
        this.tutorialStep = 3;
        this.callbacks.onToast?.("Tutorial complete! Guide Europe toward reform through 1871.");
      }
      this.callbacks.onStateChange?.();
    }
    setPlaying(value) {
      this.playing = value;
      this.callbacks.onStateChange?.();
    }
    getNextUnlinkedNeighbor(regionId) {
      const def = REGION_MAP[regionId];
      const state = this.regions[regionId];
      let best = null;
      let bestDist = Infinity;
      for (const nId of def.neighbors) {
        if (state.railLinks.includes(nId)) continue;
        const nDef = REGION_MAP[nId];
        const dx = nDef.capitalPos.x - def.capitalPos.x;
        const dy = nDef.capitalPos.y - def.capitalPos.y;
        const d = Math.hypot(dx, dy);
        if (d < bestDist) {
          bestDist = d;
          best = nId;
        }
      }
      return best;
    }
    deployTool(regionId, toolId) {
      if (this.screen !== "playing" || this.activePopup) return false;
      const unlocked = this.getUnlockedTools();
      if (!unlocked[toolId]) return false;
      const r = this.regions[regionId];
      const def = REGION_MAP[regionId];
      const costs = {
        press: 1,
        rally: 1,
        rail: 2,
        convention: 2
      };
      const cost = costs[toolId];
      if (this.influence < cost) {
        this.callbacks.onToast?.("Not enough Influence. Advance the timeline (+1 Yr) to earn more.");
        return false;
      }
      if (toolId === "press") {
        this.influence -= cost;
        const crackdownMod = r.crackdownTurns > 0 ? 0.72 : 1;
        r.liberal += Math.round(18 * crackdownMod);
        r.nationalist += Math.round(5 * crackdownMod);
        r.conservative -= Math.round(14 * crackdownMod);
        r.agitation = clamp(r.agitation + 22, 0, 100);
        r.freedom = clamp(r.freedom + 5, 0, 100);
        r.lastSurgeAt = this.simTime;
        normalizeIdeologies(r);
        this.spawnRipple(regionId, "liberal", 155);
        this.spreadToNeighbors(regionId, "liberal", 9);
        this.callbacks.onSfx?.("ripple");
        this.callbacks.onToast?.(`Printing Press distributed reform pamphlets from ${def.capital}!`);
      } else if (toolId === "rally") {
        this.influence -= cost;
        const unificationBonus = this.year >= 1859 && (regionId === "italy" || regionId === "berlin" || regionId === "frankfurt") ? 1.35 : 1;
        r.nationalist += Math.round(19 * unificationBonus);
        r.liberal += 5;
        r.conservative -= Math.round(15 * unificationBonus);
        r.agitation = clamp(r.agitation + 24, 0, 100);
        r.lastSurgeAt = this.simTime;
        normalizeIdeologies(r);
        this.spawnRipple(regionId, "nationalist", 160);
        this.spreadToNeighbors(regionId, "nationalist", 9);
        this.callbacks.onSfx?.("ripple");
        this.callbacks.onToast?.(`Civic Coalition rallied national unity in ${def.name}!`);
      } else if (toolId === "rail") {
        const targetNeighbor = this.getNextUnlinkedNeighbor(regionId);
        if (!targetNeighbor) {
          this.callbacks.onToast?.(`${def.capital} is already linked by rail to all neighbors.`);
          return false;
        }
        this.influence -= cost;
        r.railLinks.push(targetNeighbor);
        this.regions[targetNeighbor].railLinks.push(regionId);
        r.economy = clamp(r.economy + 9, 0, 100);
        this.regions[targetNeighbor].economy = clamp(this.regions[targetNeighbor].economy + 8, 0, 100);
        r.liberal += 6;
        this.regions[targetNeighbor].liberal += 6;
        normalizeIdeologies(r);
        normalizeIdeologies(this.regions[targetNeighbor]);
        this.spawnRailPulse(regionId, targetNeighbor, "liberal");
        this.spawnRipple(regionId, "liberal", 120);
        this.callbacks.onSfx?.("unlock");
        this.callbacks.onToast?.(
          `Rail & Telegraph linked ${def.capital} to ${REGION_MAP[targetNeighbor].capital}!`
        );
      } else if (toolId === "convention") {
        if (r.reformLocked) {
          this.callbacks.onToast?.(`${def.capital} already has a Constitutional Convention active.`);
          return false;
        }
        if (r.liberal + r.nationalist < 45) {
          this.callbacks.onToast?.("Need at least 45% combined Liberal + Nationalist support first.");
          return false;
        }
        this.influence -= cost;
        r.reformLocked = true;
        r.crackdownTurns = 0;
        r.freedom = clamp(r.freedom + 14, 0, 100);
        r.economy = clamp(r.economy + 6, 0, 100);
        r.liberal += 10;
        r.nationalist += 6;
        normalizeIdeologies(r);
        const waveType = r.nationalist > r.liberal ? "nationalist" : "liberal";
        this.spawnRipple(regionId, waveType, 185);
        this.spreadToNeighbors(regionId, waveType, 12);
        this.callbacks.onSfx?.("unlock");
        this.callbacks.onToast?.(`Constitutional Convention ratified in ${def.capital}!`);
      }
      if (this.tutorialStep === 1) {
        this.tutorialStep = 2;
      }
      this.callbacks.onStateChange?.();
      return true;
    }
    spreadToNeighbors(sourceId, ideology, baseStrength) {
      const source = this.regions[sourceId];
      const def = REGION_MAP[sourceId];
      for (const nId of def.neighbors) {
        const n = this.regions[nId];
        const hasRail = source.railLinks.includes(nId);
        const mult = hasRail ? 1.6 : 1;
        const delta = Math.round(baseStrength * mult);
        if (ideology === "liberal") {
          n.liberal += delta;
          n.conservative -= Math.round(delta * 0.7);
        } else if (ideology === "nationalist") {
          n.nationalist += delta;
          n.conservative -= Math.round(delta * 0.7);
        }
        n.agitation = clamp(n.agitation + Math.round(14 * mult), 0, 100);
        normalizeIdeologies(n);
        if (hasRail) {
          this.spawnRailPulse(sourceId, nId, ideology);
        }
      }
    }
    spawnRipple(regionId, ideology, maxRadius = 150, inward = false) {
      const pos = REGION_MAP[regionId].capitalPos;
      this.ripples.push({
        id: this.nextRippleId++,
        x: pos.x,
        y: pos.y,
        ideology,
        radius: inward ? maxRadius * 0.75 : 14,
        maxRadius,
        alpha: 0.9,
        inward
      });
    }
    spawnRailPulse(from, to, ideology) {
      this.railPulses.push({ from, to, progress: 0, ideology });
    }
    stepYear() {
      if (this.screen !== "playing" || this.activePopup) return;
      if (this.tutorialStep === 2) {
        this.tutorialStep = 3;
        this.callbacks.onToast?.("Great! Keep spreading reform and watch for era milestones.");
      }
      this.year += 1;
      this.yearTimer = 0;
      this.influence = Math.min(this.maxInfluence, this.influence + 2);
      this.callbacks.onSfx?.("tick");
      this.processEraMilestones();
      const neighborBoosts = {
        paris: { lib: 0, nat: 0, agit: 0 },
        london: { lib: 0, nat: 0, agit: 0 },
        frankfurt: { lib: 0, nat: 0, agit: 0 },
        berlin: { lib: 0, nat: 0, agit: 0 },
        vienna: { lib: 0, nat: 0, agit: 0 },
        budapest: { lib: 0, nat: 0, agit: 0 },
        italy: { lib: 0, nat: 0, agit: 0 },
        stpetersburg: { lib: 0, nat: 0, agit: 0 }
      };
      for (const def of REGIONS) {
        const r = this.regions[def.id];
        if (r.crackdownTurns > 0) {
          r.crackdownTurns -= 1;
          r.freedom = clamp(r.freedom - 5, 8, 100);
          r.economy = clamp(r.economy - 4, 10, 100);
          r.conservative += 4;
          r.agitation = clamp(r.agitation - 10, 0, 100);
        } else {
          if (r.dominant !== "conservative") {
            r.freedom = clamp(r.freedom + 2, 0, 100);
            r.economy = clamp(r.economy + 1.5, 0, 100);
            r.reformYears += 1;
          } else {
            r.freedom = clamp(r.freedom - 0.5, 10, 100);
          }
          if (r.railLinks.length > 0) {
            r.economy = clamp(r.economy + r.railLinks.length * 1.2, 0, 100);
          }
        }
        if (r.reformLocked) {
          r.conservative = Math.max(8, r.conservative - 3);
          r.freedom = clamp(r.freedom + 1.5, 0, 100);
        }
        if (r.dominant !== "conservative" && r.agitation >= 28) {
          for (const nId of def.neighbors) {
            const hasRail = r.railLinks.includes(nId);
            const rate = hasRail ? 4.5 : 2.5;
            if (r.dominant === "liberal") neighborBoosts[nId].lib += rate;
            else neighborBoosts[nId].nat += rate;
            neighborBoosts[nId].agit += hasRail ? 8 : 4;
            if (hasRail) {
              this.spawnRailPulse(def.id, nId, r.dominant);
            }
          }
        }
        r.agitation = clamp(r.agitation - 5, 6, 100);
      }
      for (const def of REGIONS) {
        const r = this.regions[def.id];
        const b = neighborBoosts[def.id];
        r.liberal += b.lib;
        r.nationalist += b.nat;
        r.agitation = clamp(r.agitation + b.agit, 0, 100);
        normalizeIdeologies(r);
      }
      this.processConservativeAI();
      const reformedTargets = this.getReformedTargetCount();
      if (reformedTargets >= 4) {
        this.reformGoalYears += 1;
      }
      this.checkEndConditions();
      this.callbacks.onStateChange?.();
    }
    processEraMilestones() {
      const era = getEraForYear(this.year);
      if (!this.shownEras.has(era.id)) {
        this.shownEras.add(era.id);
        this.playing = false;
        this.activePopup = {
          eyebrow: era.eyebrow,
          title: era.title,
          body: era.body,
          callout: era.callout
        };
        this.callbacks.onSfx?.("unlock");
        if (era.id === "railways") {
          const paris = this.regions.paris;
          paris.liberal += 16;
          paris.agitation = clamp(paris.agitation + 30, 0, 100);
          normalizeIdeologies(paris);
          this.spawnRipple("paris", "liberal", 190);
        } else if (era.id === "springtime") {
          const waveCapitals = [
            { id: "paris", ideo: "liberal" },
            { id: "vienna", ideo: "liberal" },
            { id: "berlin", ideo: "liberal" },
            { id: "budapest", ideo: "nationalist" },
            { id: "italy", ideo: "nationalist" }
          ];
          for (const w of waveCapitals) {
            const r = this.regions[w.id];
            if (w.ideo === "liberal") r.liberal += 15;
            else r.nationalist += 16;
            r.agitation = clamp(r.agitation + 32, 0, 100);
            normalizeIdeologies(r);
            this.spawnRipple(w.id, w.ideo, 175);
          }
        } else if (era.id === "unification") {
          for (const id of ["italy", "berlin", "frankfurt"]) {
            const r = this.regions[id];
            r.nationalist += 14;
            r.agitation = clamp(r.agitation + 24, 0, 100);
            normalizeIdeologies(r);
            this.spawnRipple(id, "nationalist", 165);
          }
        }
      }
    }
    processConservativeAI() {
      if (this.year < 1822) return;
      const cadence = this.year >= 1849 ? 3 : 4;
      if ((this.year - 1822) % cadence !== 0) return;
      const candidates = REGIONS.filter(
        (d) => d.isTargetCapital && !this.regions[d.id].reformLocked && this.regions[d.id].crackdownTurns === 0
      ).sort((a, b) => this.regions[b.id].agitation - this.regions[a.id].agitation);
      const targetDef = candidates[0];
      if (!targetDef) return;
      const r = this.regions[targetDef.id];
      r.crackdownTurns = 3;
      r.crackdownCount += 1;
      r.conservative += 14;
      r.freedom = clamp(r.freedom - 8, 8, 100);
      r.economy = clamp(r.economy - 6, 10, 100);
      r.agitation = clamp(r.agitation - 18, 0, 100);
      normalizeIdeologies(r);
      this.spawnRipple(targetDef.id, "conservative", 145, true);
      this.callbacks.onSfx?.("crackdown");
      this.callbacks.onToast?.(
        `Conservative Crackdown in ${targetDef.capital}! Censorship hurts Freedom & Economy.`
      );
      if (!this.shownCrackdownPopup && !this.activePopup) {
        this.shownCrackdownPopup = true;
        this.playing = false;
        this.activePopup = { ...CRACKDOWN_POPUP };
      }
    }
    checkEndConditions() {
      const avgFreedom = this.getAvgFreedom();
      const avgEconomy = this.getAvgEconomy();
      const reformedTargets = this.getReformedTargetCount();
      if (this.reformGoalYears >= REFORM_GOAL_TARGET) {
        this.finishGame(
          "victory",
          "Constitutional Triumph!",
          `By ${this.year}, your analysis and civic networks kept Liberal and Nationalist reforms alive across ${reformedTargets} major European capitals for ${this.reformGoalYears} years. Just as 19th-century print culture, railways, and parliaments reshaped Europe, open societies paired political freedom (${avgFreedom}%) with steady economic growth (${avgEconomy}%).`
        );
        return;
      }
      if (avgFreedom < 22 || avgEconomy < 22) {
        this.finishGame(
          "defeat",
          "Age of Censorship & Stagnation",
          `By ${this.year}, repeated conservative crackdowns drove Europe's Political Freedom (${avgFreedom}%) and Economic Growth (${avgEconomy}%) into crisis. Historically, regimes that relied solely on censorship struggled to modernize\u2014try building Rail Links and Constitutional Conventions to protect capitals from backlash!`
        );
        return;
      }
      if (this.year >= END_YEAR) {
        if (reformedTargets >= 3 && avgFreedom >= 48) {
          this.finishGame(
            "victory",
            "1871: A Reshaped Europe",
            `You guided Europe from the 1815 Congress of Vienna to 1871 with ${reformedTargets} of 5 target capitals transformed by reform and ${avgFreedom}% average Political Freedom. Even when conservative monarchies pushed back, railways, constitutions, and national identity permanently changed the continent.`
          );
        } else {
          this.finishGame(
            "defeat",
            "1871: The Old Order Endures",
            `Europe reached 1871 with only ${reformedTargets} of 5 target capitals reformed and ${avgFreedom}% Political Freedom. Try using Printing Presses early, connecting capitals with Rail Links in 1830, and locking in Constitutional Conventions starting in 1848!`
          );
        }
      }
    }
    finishGame(outcome, title, reflection) {
      this.screen = "gameover";
      this.playing = false;
      this.outcome = outcome;
      this.outcomeTitle = title;
      this.outcomeReflection = reflection;
      this.activePopup = null;
      this.callbacks.onSfx?.(outcome === "victory" ? "victory" : "defeat");
    }
    update(dt) {
      const safeDt = Math.min(dt, 0.1);
      this.simTime += safeDt;
      if (this.screen === "title") {
        this.titleAmbientTimer += safeDt;
        if (this.titleAmbientTimer >= 1.7) {
          this.titleAmbientTimer = 0;
          const sampleIds = ["paris", "vienna", "berlin", "budapest", "italy"];
          const pick = sampleIds[Math.floor(this.simTime) % sampleIds.length];
          const ideo = pick === "budapest" || pick === "italy" ? "nationalist" : "liberal";
          this.spawnRipple(pick, ideo, 130);
        }
      }
      if (this.screen === "playing" && this.playing && !this.activePopup) {
        this.yearTimer += safeDt;
        if (this.yearTimer >= YEAR_INTERVAL_SEC) {
          this.yearTimer -= YEAR_INTERVAL_SEC;
          this.stepYear();
        }
      }
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const rp = this.ripples[i];
        if (rp.inward) {
          rp.radius -= safeDt * 92;
          rp.alpha = clamp(rp.radius / (rp.maxRadius * 0.75), 0, 0.9);
          if (rp.radius <= 10) this.ripples.splice(i, 1);
        } else {
          rp.radius += safeDt * 115;
          rp.alpha = clamp(1 - rp.radius / rp.maxRadius, 0, 0.9);
          if (rp.radius >= rp.maxRadius) this.ripples.splice(i, 1);
        }
      }
      for (let i = this.railPulses.length - 1; i >= 0; i--) {
        this.railPulses[i].progress += safeDt * 0.85;
        if (this.railPulses[i].progress >= 1) {
          this.railPulses.splice(i, 1);
        }
      }
    }
    sim(seconds) {
      const step = 1 / 60;
      const steps = Math.max(1, Math.round(seconds / step));
      for (let i = 0; i < steps; i++) {
        this.update(step);
      }
    }
    getAvgFreedom() {
      let total = 0;
      for (const d of REGIONS) total += this.regions[d.id].freedom;
      return Math.round(total / REGIONS.length);
    }
    getAvgEconomy() {
      let total = 0;
      for (const d of REGIONS) total += this.regions[d.id].economy;
      return Math.round(total / REGIONS.length);
    }
    getReformedTargetCount() {
      let count = 0;
      for (const d of REGIONS) {
        if (d.isTargetCapital && this.regions[d.id].dominant !== "conservative") {
          count += 1;
        }
      }
      return count;
    }
    getRailCount() {
      let links = 0;
      for (const d of REGIONS) links += this.regions[d.id].railLinks.length;
      return Math.floor(links / 2);
    }
    getScore() {
      const freedom = this.getAvgFreedom();
      const economy = this.getAvgEconomy();
      const targets = this.getReformedTargetCount();
      return Math.round(
        this.reformGoalYears * 120 + targets * 150 + freedom * 6 + economy * 4 + this.getRailCount() * 50
      );
    }
    getSnapshot() {
      return {
        screen: this.screen,
        year: this.year,
        eraName: getEraForYear(this.year).shortName,
        playing: this.playing,
        influence: this.influence,
        maxInfluence: this.maxInfluence,
        avgFreedom: this.getAvgFreedom(),
        avgEconomy: this.getAvgEconomy(),
        reformedTargetCount: this.getReformedTargetCount(),
        targetCapitalTotal: 5,
        reformGoalYears: this.reformGoalYears,
        reformGoalTarget: REFORM_GOAL_TARGET,
        railCount: this.getRailCount(),
        score: this.getScore(),
        outcome: this.outcome,
        outcomeTitle: this.outcomeTitle,
        outcomeReflection: this.outcomeReflection,
        selectedRegion: this.selectedRegion,
        tutorialStep: this.tutorialStep,
        unlockedTools: this.getUnlockedTools(),
        activePopup: this.activePopup
      };
    }
  };

  // src/ui.ts
  var AtlasUI = class {
    sim;
    audio;
    toastTimer = null;
    hudYear = document.getElementById("hud-year");
    hudEraName = document.getElementById("hud-era-name");
    valFreedom = document.getElementById("val-freedom");
    valEconomy = document.getElementById("val-economy");
    valReform = document.getElementById("val-reform");
    valInfluence = document.getElementById("val-influence");
    metricFreedom = document.getElementById("metric-freedom");
    metricEconomy = document.getElementById("metric-economy");
    btnPlay = document.getElementById("btn-play");
    btnStep = document.getElementById("btn-step");
    btnMute = document.getElementById("btn-mute");
    btnGlossary = document.getElementById("btn-glossary");
    timelineFill = document.getElementById("timeline-fill");
    timelineMarkers = document.getElementById("timeline-markers");
    tutBanner = document.getElementById("tutorial-banner");
    tutBadge = document.getElementById("tut-step-badge");
    tutText = document.getElementById("tut-step-text");
    btnTutSkip = document.getElementById("btn-tut-skip");
    dossierPanel = document.getElementById("dossier-panel");
    dossierName = document.getElementById("dossier-name");
    dossierCapital = document.getElementById("dossier-capital");
    dossierBody = document.getElementById("dossier-body");
    btnCloseDossier = document.getElementById("btn-close-dossier");
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start");
    popupModal = document.getElementById("popup-modal");
    popupEyebrow = document.getElementById("popup-eyebrow");
    popupTitle = document.getElementById("popup-title");
    popupBody = document.getElementById("popup-body");
    popupCallout = document.getElementById("popup-callout");
    btnPopupOk = document.getElementById("btn-popup-ok");
    glossaryModal = document.getElementById("glossary-modal");
    glossaryList = document.getElementById("glossary-list");
    btnGlossaryClose = document.getElementById("btn-glossary-close");
    summaryModal = document.getElementById("summary-modal");
    summaryEyebrow = document.getElementById("summary-eyebrow");
    summaryTitle = document.getElementById("summary-title");
    summaryGrid = document.getElementById("summary-grid");
    summaryReflection = document.getElementById("summary-reflection");
    btnRestart = document.getElementById("btn-restart");
    toastEl = document.getElementById("event-toast");
    constructor(sim, audio) {
      this.sim = sim;
      this.audio = audio;
      this.populateGlossary();
      this.bindEvents();
      this.sync();
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.startGame();
      });
      this.btnPlay.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.togglePlay();
      });
      this.btnStep.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.stepYear();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "Muted" : "Sound On";
      });
      this.btnGlossary.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("click");
        this.glossaryModal.classList.add("open");
      });
      this.btnGlossaryClose.addEventListener("click", () => {
        this.audio.play("click");
        this.glossaryModal.classList.remove("open");
      });
      this.btnCloseDossier.addEventListener("click", () => {
        this.audio.play("click");
        this.sim.selectRegion(null);
      });
      this.btnTutSkip.addEventListener("click", () => {
        this.sim.skipTutorial();
      });
      this.btnPopupOk.addEventListener("click", () => {
        this.sim.dismissPopup();
      });
      this.btnRestart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.startGame();
      });
    }
    populateGlossary() {
      this.glossaryList.innerHTML = "";
      for (const entry of Object.values(GLOSSARY)) {
        const div = document.createElement("div");
        div.className = "term-card";
        div.innerHTML = `<strong>${entry.term}:</strong> ${entry.definition}`;
        this.glossaryList.appendChild(div);
      }
    }
    showToast(msg) {
      this.toastEl.textContent = msg;
      this.toastEl.classList.add("visible");
      if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
      this.toastTimer = window.setTimeout(() => {
        this.toastEl.classList.remove("visible");
      }, 3200);
    }
    sync() {
      const snap = this.sim.getSnapshot();
      this.titleOverlay.classList.toggle("hidden", snap.screen !== "title");
      this.hudYear.textContent = String(snap.year);
      this.hudEraName.textContent = snap.eraName;
      this.valFreedom.textContent = `${snap.avgFreedom}%`;
      this.valEconomy.textContent = `${snap.avgEconomy}%`;
      this.valReform.textContent = `${snap.reformGoalYears}/${snap.reformGoalTarget} yrs`;
      this.valInfluence.textContent = `${snap.influence}/${snap.maxInfluence}`;
      this.metricFreedom.classList.toggle("warn", snap.avgFreedom < 32);
      this.metricEconomy.classList.toggle("warn", snap.avgEconomy < 32);
      this.btnMute.textContent = this.audio.isMuted() ? "Muted" : "Sound On";
      this.btnPlay.textContent = snap.playing ? "Pause" : "Play";
      this.btnPlay.classList.toggle("playing", snap.playing);
      const pct = (snap.year - START_YEAR) / (END_YEAR - START_YEAR) * 100;
      this.timelineFill.style.width = `${Math.max(0, Math.min(100, pct))}%`;
      const spans = this.timelineMarkers.querySelectorAll("span");
      spans.forEach((sp) => {
        const yr = Number(sp.getAttribute("data-yr") || 1815);
        sp.classList.toggle("active", snap.year >= yr);
      });
      const showTut = snap.screen === "playing" && snap.tutorialStep < 3 && !snap.activePopup;
      this.tutBanner.classList.toggle("visible", showTut);
      if (showTut) {
        if (snap.tutorialStep === 0) {
          this.tutBadge.textContent = "Step 1 of 3";
          this.tutText.textContent = "Click any European region (try Paris!) on the map to read its Historical Dossier.";
        } else if (snap.tutorialStep === 1) {
          this.tutBadge.textContent = "Step 2 of 3";
          this.tutText.textContent = 'Deploy "Printing Press" in the dossier to send a Liberalism ripple across borders!';
        } else {
          this.tutBadge.textContent = "Step 3 of 3";
          this.tutText.textContent = "Press Play or +1 Yr at the bottom to advance history and watch ideological waves spread!";
        }
      }
      if (snap.activePopup && snap.screen === "playing") {
        this.popupEyebrow.textContent = snap.activePopup.eyebrow;
        this.popupTitle.textContent = snap.activePopup.title;
        this.popupBody.textContent = snap.activePopup.body;
        this.popupCallout.textContent = snap.activePopup.callout;
        this.popupModal.classList.add("open");
      } else {
        this.popupModal.classList.remove("open");
      }
      if (snap.screen === "gameover") {
        this.summaryEyebrow.textContent = snap.outcome === "victory" ? "Historical Victory" : "Historical Setback";
        this.summaryTitle.textContent = snap.outcomeTitle;
        this.summaryReflection.textContent = snap.outcomeReflection;
        this.summaryGrid.innerHTML = `
        <div class="summary-stat"><div class="k">Final Year</div><div class="v">${snap.year}</div></div>
        <div class="summary-stat"><div class="k">Reformed Target Capitals</div><div class="v">${snap.reformedTargetCount} / ${snap.targetCapitalTotal}</div></div>
        <div class="summary-stat"><div class="k">Avg Political Freedom</div><div class="v">${snap.avgFreedom}%</div></div>
        <div class="summary-stat"><div class="k">Avg Economic Growth</div><div class="v">${snap.avgEconomy}%</div></div>
      `;
        this.summaryModal.classList.add("open");
      } else {
        this.summaryModal.classList.remove("open");
      }
      if (snap.selectedRegion && snap.screen === "playing") {
        this.renderDossier(snap.selectedRegion);
        this.dossierPanel.classList.add("open");
      } else {
        this.dossierPanel.classList.remove("open");
      }
    }
    renderDossier(regionId) {
      const def = REGION_MAP[regionId];
      const state = this.sim.regions[regionId];
      const unlocked = this.sim.getUnlockedTools();
      const nextRail = this.sim.getNextUnlinkedNeighbor(regionId);
      this.dossierName.textContent = def.name;
      this.dossierCapital.textContent = `Capital: ${def.capital} \xB7 Dominant: ${IDEOLOGY_COLORS[state.dominant].label}`;
      const chips = [];
      if (def.isTargetCapital) {
        chips.push('<span class="chip target">\u2605 Target Capital</span>');
      }
      if (state.reformLocked) {
        chips.push('<span class="chip reformed">\u2713 Constitutional Reform Locked</span>');
      }
      if (state.crackdownTurns > 0) {
        chips.push(`<span class="chip crackdown">! Censorship (${state.crackdownTurns} yrs)</span>`);
      }
      if (state.agitation >= 45) {
        chips.push('<span class="chip agitation">High Agitation</span>');
      }
      const termsHtml = def.keyTerms.map((t) => {
        const entry = GLOSSARY[t];
        if (!entry) return "";
        return `<div class="term-card"><strong>${entry.term}:</strong> ${entry.definition}</div>`;
      }).join("");
      const canConvention = unlocked.convention && !state.reformLocked && state.liberal + state.nationalist >= 45;
      const toolSpecs = [
        {
          id: "press",
          name: "Printing Press & Pamphlets",
          cost: 1,
          desc: "Boosts Liberalism (+18), raises Freedom, and sends a ripple wave to neighboring capitals.",
          enabled: this.sim.influence >= 1,
          highlight: this.sim.tutorialStep === 1
        },
        {
          id: "rally",
          name: "Nationalist Civic Coalition",
          cost: 1,
          desc: "Boosts Nationalism (+19) and spreads self-determination momentum across borders.",
          enabled: this.sim.influence >= 1
        },
        {
          id: "rail",
          name: "Rail & Telegraph Link",
          cost: 2,
          desc: !unlocked.rail ? "Unlocks in 1830 (Age of Reform & Railways)." : nextRail ? `Connects ${def.capital} to ${REGION_MAP[nextRail].capital}: +60% ripple spread & Economic Growth.` : "All neighboring rail lines already completed.",
          enabled: unlocked.rail && !!nextRail && this.sim.influence >= 2
        },
        {
          id: "convention",
          name: "Constitutional Convention",
          cost: 2,
          desc: !unlocked.convention ? "Unlocks in 1848 (Springtime of Nations)." : state.reformLocked ? "Constitutional reform is already locked in here." : "Requires 45%+ Liberal + Nationalist support. Locks reform & shields against crackdowns.",
          enabled: canConvention && this.sim.influence >= 2
        }
      ];
      const toolsHtml = toolSpecs.map(
        (t) => `
      <button
        type="button"
        class="tool-btn${t.highlight ? " highlight-pulse" : ""}"
        data-tool="${t.id}"
        ${t.enabled ? "" : "disabled"}
      >
        <div class="tool-top">
          <span>${t.name}</span>
          <span class="tool-cost">${t.cost} Inf</span>
        </div>
        <div class="tool-desc">${t.desc}</div>
      </button>
    `
      ).join("");
      this.dossierBody.innerHTML = `
      <div class="status-chips">${chips.join("")}</div>

      <div class="ideology-bars">
        <div class="bar-row">
          <span class="bar-label">Conservative</span>
          <div class="bar-track"><div class="bar-fill" style="width:${state.conservative}%;background:#5b4b7a"></div></div>
          <span class="bar-val">${state.conservative}%</span>
        </div>
        <div class="bar-row">
          <span class="bar-label">Liberal</span>
          <div class="bar-track"><div class="bar-fill" style="width:${state.liberal}%;background:#c88a1e"></div></div>
          <span class="bar-val">${state.liberal}%</span>
        </div>
        <div class="bar-row">
          <span class="bar-label">Nationalist</span>
          <div class="bar-track"><div class="bar-fill" style="width:${state.nationalist}%;background:#c24136"></div></div>
          <span class="bar-val">${state.nationalist}%</span>
        </div>
      </div>

      <div class="mini-stats">
        <div class="mini-stat-box"><div class="k">Political Freedom</div><div class="v">${Math.round(state.freedom)}%</div></div>
        <div class="mini-stat-box"><div class="k">Economic Growth</div><div class="v">${Math.round(state.economy)}%</div></div>
      </div>

      <div>
        <h3 class="dossier-section-title">Deploy Analyst Tool</h3>
        <div class="tool-list">${toolsHtml}</div>
      </div>

      <div>
        <h3 class="dossier-section-title">Historical Guide</h3>
        <p class="dossier-prose">${def.summary} ${def.eraNote}</p>
      </div>

      <div>
        <h3 class="dossier-section-title">Key Terms</h3>
        <div class="term-cards">${termsHtml}</div>
      </div>
    `;
      this.dossierBody.querySelectorAll("[data-tool]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const toolId = btn.getAttribute("data-tool");
          this.audio.unlockAndStartBgm();
          this.sim.deployTool(regionId, toolId);
        });
      });
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const canvas = document.getElementById("atlas-canvas");
    if (!canvas) throw new Error("Missing #atlas-canvas element");
    const audio = new AtlasAudio();
    void audio.init();
    let ui = null;
    const sim = new AtlasSimulation({
      onSfx: (key) => audio.play(key),
      onToast: (msg) => ui?.showToast(msg),
      onStateChange: () => ui?.sync()
    });
    const renderer = new AtlasRenderer(canvas);
    renderer.resize();
    ui = new AtlasUI(sim, audio);
    canvas.addEventListener("pointermove", (e) => {
      if (sim.screen !== "playing") {
        renderer.setHovered(null);
        return;
      }
      renderer.setHovered(renderer.hitTest(e.clientX, e.clientY));
    });
    canvas.addEventListener("pointerdown", (e) => {
      audio.unlockAndStartBgm();
      if (sim.screen !== "playing" || sim.activePopup) return;
      const hit = renderer.hitTest(e.clientX, e.clientY);
      sim.selectRegion(hit);
    });
    window.addEventListener("keydown", (e) => {
      if (sim.screen === "title" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        audio.unlockAndStartBgm();
        sim.startGame();
        return;
      }
      if (sim.screen !== "playing") return;
      if (e.key === "Escape") {
        if (sim.activePopup) sim.dismissPopup();
        else if (sim.selectedRegion) sim.selectRegion(null);
      } else if (e.key === " ") {
        e.preventDefault();
        audio.unlockAndStartBgm();
        sim.togglePlay();
      } else if (e.key === "Enter") {
        if (sim.activePopup) sim.dismissPopup();
        else {
          audio.unlockAndStartBgm();
          sim.stepYear();
        }
      } else if (e.key.toLowerCase() === "m") {
        audio.toggleMute();
        ui?.sync();
      }
    });
    window.addEventListener("resize", () => renderer.resize());
    const handle = {
      get state() {
        const s = sim.getSnapshot();
        return {
          screen: s.screen,
          score: s.score,
          year: s.year,
          lives: Math.max(0, Math.round(s.avgFreedom / 20)),
          player: {
            influence: s.influence,
            reformGoalYears: s.reformGoalYears,
            reformedTargetCount: s.reformedTargetCount,
            avgFreedom: s.avgFreedom,
            avgEconomy: s.avgEconomy
          },
          selectedRegion: s.selectedRegion,
          tutorialStep: s.tutorialStep,
          outcome: s.outcome
        };
      },
      sim: (seconds) => {
        sim.sim(seconds);
        renderer.render(sim, 0);
        ui?.sync();
      },
      pause: () => sim.setPlaying(false),
      resume: () => sim.setPlaying(true),
      selectRegion: (id) => sim.selectRegion(id),
      deployTool: (regionId, toolId) => sim.deployTool(regionId, toolId),
      stepYear: () => sim.stepYear()
    };
    window.game = handle;
    let lastTime = performance.now();
    const frame = (now) => {
      const dt = Math.min((now - lastTime) / 1e3, 0.1);
      lastTime = now;
      sim.update(dt);
      renderer.render(sim, dt);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS9lcmFzLnRzIiwgIi4uL3NyYy9kYXRhL3JlZ2lvbnMudHMiLCAiLi4vc3JjL3JlbmRlcmVyLnRzIiwgIi4uL3NyYy9zaW11bGF0aW9uLnRzIiwgIi4uL3NyYy91aS50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdjbGljaydcbiAgfCAncmlwcGxlJ1xuICB8ICd0aWNrJ1xuICB8ICdjcmFja2Rvd24nXG4gIHwgJ3VubG9jaydcbiAgfCAndmljdG9yeSdcbiAgfCAnZGVmZWF0JztcblxuZXhwb3J0IGNsYXNzIEF0bGFzQXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zMixcbiAgICAgIHNmeFZvbHVtZTogMC41NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAncmlwcGxlczE4NDhfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA2NSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2NoYW1iZXJfYXRsYXMubXAzJyxcbiAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL2NsaWNrLndhdicsXG4gICAgICByaXBwbGU6ICdhc3NldHMvYXVkaW8vcmlwcGxlLndhdicsXG4gICAgICB0aWNrOiAnYXNzZXRzL2F1ZGlvL3RpY2sud2F2JyxcbiAgICAgIGNyYWNrZG93bjogJ2Fzc2V0cy9hdWRpby9jcmFja2Rvd24ud2F2JyxcbiAgICAgIHVubG9jazogJ2Fzc2V0cy9hdWRpby91bmxvY2sud2F2JyxcbiAgICAgIHZpY3Rvcnk6ICdhc3NldHMvYXVkaW8vdmljdG9yeS53YXYnLFxuICAgICAgZGVmZWF0OiAnYXNzZXRzL2F1ZGlvL2RlZmVhdC53YXYnLFxuICAgIH0pO1xuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdm9pZCB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5KGtleTogU2Z4S2V5LCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXIgfSk6IHZvaWQge1xuICAgIHZvaWQgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgdGhpcy5tZ3IucGxheVNmeChrZXksIHtcbiAgICAgIHZvbHVtZTogb3B0cz8udm9sdW1lID8/IDAuNixcbiAgICAgIHJhdGU6IG9wdHM/LnJhdGUgPz8gMSxcbiAgICAgIGppdHRlcjoga2V5ID09PSAndGljaycgfHwga2V5ID09PSAnY2xpY2snID8gMC4wNSA6IDAuMDIsXG4gICAgfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5tZ3IudG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgRXJhRGVmLCBHbG9zc2FyeUVudHJ5LCBJZGVvbG9neSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFNUQVJUX1lFQVIgPSAxODE1O1xuZXhwb3J0IGNvbnN0IEVORF9ZRUFSID0gMTg3MTtcbmV4cG9ydCBjb25zdCBSRUZPUk1fR09BTF9UQVJHRVQgPSAxMDtcblxuZXhwb3J0IGNvbnN0IElERU9MT0dZX0NPTE9SUzogUmVjb3JkPFxuICBJZGVvbG9neSxcbiAgeyBtYWluOiBzdHJpbmc7IGdsb3c6IHN0cmluZzsgZmlsbDogc3RyaW5nOyBsYWJlbDogc3RyaW5nIH1cbj4gPSB7XG4gIGNvbnNlcnZhdGl2ZToge1xuICAgIG1haW46ICcjNWI0YjdhJyxcbiAgICBnbG93OiAncmdiYSgxMTAsIDkwLCAxNTAsIDAuNTUpJyxcbiAgICBmaWxsOiAncmdiYSg5MSwgNzUsIDEyMiwgMC4yNCknLFxuICAgIGxhYmVsOiAnQ29uc2VydmF0aXNtJyxcbiAgfSxcbiAgbGliZXJhbDoge1xuICAgIG1haW46ICcjYzg4YTFlJyxcbiAgICBnbG93OiAncmdiYSgyMjQsIDE2NSwgNTAsIDAuNjIpJyxcbiAgICBmaWxsOiAncmdiYSgyMDAsIDEzOCwgMzAsIDAuMjcpJyxcbiAgICBsYWJlbDogJ0xpYmVyYWxpc20nLFxuICB9LFxuICBuYXRpb25hbGlzdDoge1xuICAgIG1haW46ICcjYzI0MTM2JyxcbiAgICBnbG93OiAncmdiYSgyMTgsIDgyLCA3MCwgMC42MCknLFxuICAgIGZpbGw6ICdyZ2JhKDE5NCwgNjUsIDU0LCAwLjI1KScsXG4gICAgbGFiZWw6ICdOYXRpb25hbGlzbScsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgRVJBUzogRXJhRGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ3ZpZW5uYScsXG4gICAgc3RhcnRZZWFyOiAxODE1LFxuICAgIG5hbWU6ICdDb25ncmVzcyBvZiBWaWVubmEnLFxuICAgIHNob3J0TmFtZTogJ0NvbmdyZXNzIG9mIFZpZW5uYScsXG4gICAgZXllYnJvdzogJ0VyYSBJIFx1MDBCNyAxODE1XHUyMDEzMTgyOScsXG4gICAgdGl0bGU6ICdUaGUgQ29uZ3Jlc3Mgb2YgVmllbm5hJyxcbiAgICBib2R5OiAnQWZ0ZXIgZGVjYWRlcyBvZiB3YXIsIEV1cm9wZWFuIG1vbmFyY2hzIG1ldCBpbiBWaWVubmEgdG8gcmVkcmF3IGJvcmRlcnMgYW5kIHJlc3RvcmUgcm95YWwgcnVsZS4gWWV0IG5ldyBpZGVhc1x1MjAxNGZyZWUgc3BlZWNoLCB3cml0dGVuIGNvbnN0aXR1dGlvbnMsIGFuZCBuYXRpb25hbCBpZGVudGl0eVx1MjAxNHdlcmUgYWxyZWFkeSBjaXJjdWxhdGluZyBpbiBjb2ZmZWVob3VzZXMgYW5kIHByaW50IHNob3BzLicsXG4gICAgY2FsbG91dDpcbiAgICAgICdHb2FsOiBHdWlkZSBFdXJvcGUgZnJvbSAxODE1IHRvIDE4NzEgYnkgc3ByZWFkaW5nIExpYmVyYWxpc20gb3IgTmF0aW9uYWxpc20gdG8gYXQgbGVhc3QgNCBvZiB0aGUgNSBUYXJnZXQgQ2FwaXRhbHMgKHN0YXJyZWQgb24gdGhlIG1hcCkgYW5kIGtlZXBpbmcgcmVmb3JtIGFsaXZlIGZvciAxMCB5ZWFycywgd2hpbGUgcHJvdGVjdGluZyBQb2xpdGljYWwgRnJlZWRvbSBhbmQgRWNvbm9taWMgR3Jvd3RoLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3JhaWx3YXlzJyxcbiAgICBzdGFydFllYXI6IDE4MzAsXG4gICAgbmFtZTogJ0FnZSBvZiBSZWZvcm0gJiBSYWlsd2F5cycsXG4gICAgc2hvcnROYW1lOiAnUmVmb3JtICYgUmFpbHdheXMnLFxuICAgIGV5ZWJyb3c6ICdFcmEgSUkgXHUwMEI3IDE4MzBcdTIwMTMxODQ3IFx1MDBCNyBOZXcgVG9vbCBVbmxvY2tlZCcsXG4gICAgdGl0bGU6ICdSYWlsd2F5cywgVGVsZWdyYXBocyAmIENyYWNrZG93bnMnLFxuICAgIGJvZHk6ICdJbiAxODMwLCBzdHJlZXQgcHJvdGVzdHMgaW4gUGFyaXMgdG9wcGxlZCBhbiBhYnNvbHV0aXN0IGtpbmcgYW5kIHNlbnQgc2hvY2t3YXZlcyBhY3Jvc3MgRXVyb3BlLiBBdCB0aGUgc2FtZSB0aW1lLCBzdGVhbSByYWlsd2F5cyBhbmQgdGVsZWdyYXBoIHdpcmVzIGJlZ2FuIGxpbmtpbmcgZGlzdGFudCBjYXBpdGFsc1x1MjAxNGNhcnJ5aW5nIGJvdGggY29tbWVyY2UgYW5kIG5ld3MgaW4gaG91cnMgaW5zdGVhZCBvZiB3ZWVrcyEnLFxuICAgIGNhbGxvdXQ6XG4gICAgICAnVW5sb2NrZWQ6IFJhaWwgJiBUZWxlZ3JhcGggTGlua3MhIEJ1aWxkIHJhaWwgY29ycmlkb3JzIGJldHdlZW4gbmVpZ2hib3JpbmcgY2FwaXRhbHMgdG8gc3BlZWQgdXAgaWRlb2xvZ2ljYWwgcmlwcGxlcyAoKzYwJSBzcHJlYWQpIGFuZCBib29zdCBFY29ub21pYyBHcm93dGguIFdhdGNoIG91dDogY29uc2VydmF0aXZlIG1vbmFyY2hpZXMgY2FuIG5vdyBsYXVuY2ggQ3JhY2tkb3ducyAmIENlbnNvcnNoaXAuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3ByaW5ndGltZScsXG4gICAgc3RhcnRZZWFyOiAxODQ4LFxuICAgIG5hbWU6ICdTcHJpbmd0aW1lIG9mIE5hdGlvbnMnLFxuICAgIHNob3J0TmFtZTogJ1NwcmluZ3RpbWUgb2YgTmF0aW9ucycsXG4gICAgZXllYnJvdzogJ0VyYSBJSUkgXHUwMEI3IDE4NDhcdTIwMTMxODU4IFx1MDBCNyBIaXN0b3JpYyBXYXZlJyxcbiAgICB0aXRsZTogJzE4NDg6IFRoZSBTcHJpbmd0aW1lIG9mIE5hdGlvbnMhJyxcbiAgICBib2R5OiAnU3luY2hyb25pemVkIHJldm9sdXRpb25zIGhhdmUgZXJ1cHRlZCBmcm9tIFBhcmlzIHRvIFZpZW5uYSwgQmVybGluLCBCdWRhcGVzdCwgYW5kIE1pbGFuISBQcmludGVycywgc3R1ZGVudHMsIGFydGlzYW5zLCBhbmQgbWlkZGxlLWNsYXNzIHJlZm9ybWVycyBhcmUgZGVtYW5kaW5nIHdyaXR0ZW4gY29uc3RpdHV0aW9ucywgcGFybGlhbWVudHMsIGFuZCBuYXRpb25hbCBzZWxmLXJ1bGUuJyxcbiAgICBjYWxsb3V0OlxuICAgICAgJ1VubG9ja2VkOiBDb25zdGl0dXRpb25hbCBDb252ZW50aW9uISBVc2UgaXQgaW4gYW55IGNhcGl0YWwgd2hlcmUgTGliZXJhbGlzbSArIE5hdGlvbmFsaXNtIGlzIGF0IGxlYXN0IDQ1JSB0byBsb2NrIGluIGNvbnN0aXR1dGlvbmFsIHJlZm9ybSwgYm9vc3QgUG9saXRpY2FsIEZyZWVkb20sIGFuZCByZXNpc3QgQ29uc2VydmF0aXZlIENyYWNrZG93bnMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAndW5pZmljYXRpb24nLFxuICAgIHN0YXJ0WWVhcjogMTg1OSxcbiAgICBuYW1lOiAnRXJhIG9mIFVuaWZpY2F0aW9uJyxcbiAgICBzaG9ydE5hbWU6ICdFcmEgb2YgVW5pZmljYXRpb24nLFxuICAgIGV5ZWJyb3c6ICdFcmEgSVYgXHUwMEI3IDE4NTlcdTIwMTMxODcxIFx1MDBCNyBGaW5hbCBDaGFwdGVyJyxcbiAgICB0aXRsZTogJ0l0YWxpYW4gJiBHZXJtYW4gVW5pZmljYXRpb24nLFxuICAgIGJvZHk6ICdFdmVuIGFmdGVyIGNvbnNlcnZhdGl2ZSBiYWNrbGFzaCBzbG93ZWQgdGhlIDE4NDggcmV2b2x1dGlvbnMsIE5hdGlvbmFsaXNtIGtlcHQgcmVzaGFwaW5nIHRoZSBtYXAuIEJldHdlZW4gMTg1OSBhbmQgMTg3MSwgc2NhdHRlcmVkIEl0YWxpYW4ga2luZ2RvbXMgYW5kIEdlcm1hbiBzdGF0ZXMgZm9yZ2VkIHVuaWZpZWQgbmF0aW9uLXN0YXRlcyB0aGF0IHRyYW5zZm9ybWVkIG1vZGVybiBFdXJvcGUuJyxcbiAgICBjYWxsb3V0OlxuICAgICAgJ0ZpbmFsIFB1c2g6IE5hdGlvbmFsaXN0IHJpcHBsZXMgbm93IGNhcnJ5IGV4dHJhIG1vbWVudHVtIGluIHRoZSBJdGFsaWFuIFN0YXRlcywgUHJ1c3NpYSwgYW5kIEZyYW5rZnVydC4gS2VlcCBQb2xpdGljYWwgRnJlZWRvbSBzdHJvbmcgYW5kIGhvbGQgcmVmb3JtZWQgY2FwaXRhbHMgdGhyb3VnaCAxODcxIScsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ1JBQ0tET1dOX1BPUFVQID0ge1xuICBleWVicm93OiAnTW9uYXJjaHkgQ291bnRlci1QcmVzc3VyZScsXG4gIHRpdGxlOiAnQ29uc2VydmF0aXZlIENyYWNrZG93biAmIENlbnNvcnNoaXAnLFxuICBib2R5OiAnUm95YWwgbWluaXN0ZXJzIGhhdmUgb3JkZXJlZCBwb2xpY2UgY2Vuc29yc2hpcCBhbmQgY2xvc2VkIGluZGVwZW5kZW50IG5ld3NwYXBlcnMgdG8gcXVpZXQgdW5yZXN0LiBDcmFja2Rvd25zIHRlbXBvcmFyaWx5IHJhaXNlIENvbnNlcnZhdGlzbSwgYnV0IHNpbGVuY2luZyBjaXRpemVucyBhbmQgcmVzdHJpY3RpbmcgY29tbWVyY2UgY2F1c2VzIGxhc3RpbmcgaGFybS4nLFxuICBjYWxsb3V0OlxuICAgICdLZXkgVGFrZWF3YXk6IEV2ZXJ5IHN1cHByZXNzZWQgcmVnaW9uIGxvc2VzIFBvbGl0aWNhbCBGcmVlZG9tIGFuZCBFY29ub21pYyBHcm93dGggb3ZlciB0aW1lLiBDb3VudGVyIGNyYWNrZG93bnMgd2l0aCBQcmludGluZyBQcmVzc2VzLCBSYWlsIExpbmtzLCBhbmQgQ29uc3RpdHV0aW9uYWwgQ29udmVudGlvbnMhJyxcbn07XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWTogUmVjb3JkPHN0cmluZywgR2xvc3NhcnlFbnRyeT4gPSB7XG4gICdDb25jZXJ0IG9mIEV1cm9wZSc6IHtcbiAgICB0ZXJtOiAnQ29uY2VydCBvZiBFdXJvcGUnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQW4gYWdyZWVtZW50IG1hZGUgaW4gMTgxNSBieSBFdXJvcGVcdTIwMTlzIGdyZWF0IG1vbmFyY2hpZXMgKEF1c3RyaWEsIFBydXNzaWEsIFJ1c3NpYSwgQnJpdGFpbiwgYW5kIEZyYW5jZSkgdG8gY29vcGVyYXRlIGFuZCBzdG9wIG5ldyByZXZvbHV0aW9ucyBmcm9tIHVwc2V0dGluZyByb3lhbCBib3JkZXJzLicsXG4gIH0sXG4gIENvbnNlcnZhdGlzbToge1xuICAgIHRlcm06ICdDb25zZXJ2YXRpc20nLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSBwb2xpdGljYWwgb3V0bG9vayBmYXZvcmluZyBtb25hcmNoeSwgdHJhZGl0aW9uYWwgaW5zdGl0dXRpb25zLCBzb2NpYWwgb3JkZXIsIGFuZCBzbG93IGNoYW5nZVx1MjAxNG9mdGVuIHVzaW5nIGNlbnNvcnNoaXAgdG8gcHJldmVudCByYXBpZCB1cGhlYXZhbC4nLFxuICB9LFxuICBMaWJlcmFsaXNtOiB7XG4gICAgdGVybTogJ0xpYmVyYWxpc20nLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSAxOXRoLWNlbnR1cnkgbW92ZW1lbnQgY2FsbGluZyBmb3Igd3JpdHRlbiBjb25zdGl0dXRpb25zLCBlbGVjdGVkIHBhcmxpYW1lbnRzLCBmcmVlIHNwZWVjaCwgYSBmcmVlIHByZXNzLCBhbmQgbGVnYWwgZXF1YWxpdHkgZm9yIGNpdGl6ZW5zLicsXG4gIH0sXG4gIE5hdGlvbmFsaXNtOiB7XG4gICAgdGVybTogJ05hdGlvbmFsaXNtJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ1RoZSBiZWxpZWYgdGhhdCBwZW9wbGUgd2hvIHNoYXJlIGEgY29tbW9uIGxhbmd1YWdlLCBjdWx0dXJlLCBvciBoaXN0b3J5IHNob3VsZCBnb3Zlcm4gdGhlbXNlbHZlcyBpbiBhIHVuaWZpZWQgbmF0aW9uLXN0YXRlIHJhdGhlciB0aGFuIGxpdmUgdW5kZXIgYSBkaXN0YW50IGVtcGlyZS4nLFxuICB9LFxuICAnQ29uc3RpdHV0aW9uYWwgTW9uYXJjaHknOiB7XG4gICAgdGVybTogJ0NvbnN0aXR1dGlvbmFsIE1vbmFyY2h5JyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0EgZ292ZXJubWVudCB3aGVyZSBhIGtpbmcgb3IgcXVlZW4gcmVtYWlucyBoZWFkIG9mIHN0YXRlLCBidXQgdGhlaXIgcG93ZXIgaXMgbGltaXRlZCBieSBhIHdyaXR0ZW4gY29uc3RpdHV0aW9uIGFuZCBhbiBlbGVjdGVkIHBhcmxpYW1lbnQuJyxcbiAgfSxcbiAgU3VmZnJhZ2U6IHtcbiAgICB0ZXJtOiAnU3VmZnJhZ2UnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnVGhlIGxlZ2FsIHJpZ2h0IHRvIHZvdGUgaW4gcHVibGljIGVsZWN0aW9ucy4gSW4gdGhlIDE4MDBzLCBtaWRkbGUtY2xhc3MgY2l0aXplbnMgYW5kIGxhdGVyIHdvcmtpbmctY2xhc3MgcGVvcGxlIGNhbXBhaWduZWQgdG8gZXhwYW5kIHN1ZmZyYWdlLicsXG4gIH0sXG4gIENlbnNvcnNoaXA6IHtcbiAgICB0ZXJtOiAnQ2Vuc29yc2hpcCcsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdPZmZpY2lhbCBnb3Zlcm5tZW50IGNvbnRyb2wgb3ZlciBuZXdzcGFwZXJzLCBwYW1waGxldHMsIGFuZCBzcGVlY2hlcyB0byBiYW4gaWRlYXMgdGhhdCBjaGFsbGVuZ2UgdGhlIHJ1bGVycy4nLFxuICB9LFxuICAnU2VsZi1EZXRlcm1pbmF0aW9uJzoge1xuICAgIHRlcm06ICdTZWxmLURldGVybWluYXRpb24nLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnVGhlIGlkZWEgdGhhdCBhIGNvbW11bml0eSBvciBjdWx0dXJhbCBncm91cCBzaG91bGQgZGVjaWRlIGl0cyBvd24gbGF3cyBhbmQgcG9saXRpY2FsIGZ1dHVyZSBpbnN0ZWFkIG9mIGJlaW5nIHJ1bGVkIGJ5IGFuIG91dHNpZGUgZW1waXJlLicsXG4gIH0sXG4gIFVuaWZpY2F0aW9uOiB7XG4gICAgdGVybTogJ1VuaWZpY2F0aW9uJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0pvaW5pbmcgc2VwYXJhdGUgc21hbGwga2luZ2RvbXMsIGR1Y2hpZXMsIG9yIHN0YXRlcyBpbnRvIG9uZSBzaGFyZWQgY291bnRyeVx1MjAxNHN1Y2ggYXMgdGhlIHVuaWZpY2F0aW9uIG9mIEl0YWx5ICgxODYxKSBhbmQgR2VybWFueSAoMTg3MSkuJyxcbiAgfSxcbiAgJ0luZHVzdHJpYWwgUmFpbHdheXMnOiB7XG4gICAgdGVybTogJ0luZHVzdHJpYWwgUmFpbHdheXMnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnU3RlYW0tcG93ZXJlZCB0cmFpbiBuZXR3b3JrcyBidWlsdCBhY3Jvc3MgMTl0aC1jZW50dXJ5IEV1cm9wZSB0aGF0IGNvbm5lY3RlZCBjaXRpZXMsIGJvb3N0ZWQgdHJhZGUsIGFuZCBjYXJyaWVkIG5ld3NwYXBlcnMgYW5kIGlkZWFzIHJhcGlkbHkgYWNyb3NzIGJvcmRlcnMuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRFcmFGb3JZZWFyKHllYXI6IG51bWJlcik6IEVyYURlZiB7XG4gIGxldCBjdXJyZW50ID0gRVJBU1swXTtcbiAgZm9yIChjb25zdCBlcmEgb2YgRVJBUykge1xuICAgIGlmICh5ZWFyID49IGVyYS5zdGFydFllYXIpIGN1cnJlbnQgPSBlcmE7XG4gIH1cbiAgcmV0dXJuIGN1cnJlbnQ7XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBSZWdpb25EZWYsIFJlZ2lvbklkLCBWZWMyIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTUFQX1dJRFRIID0gMTAwMDtcbmV4cG9ydCBjb25zdCBNQVBfSEVJR0hUID0gNjIwO1xuXG4vLyBSZWZpbmVkIG9yZ2FuaWMgMTl0aC1jZW50dXJ5IEV1cm9wZWFuIGNvbnRleHQgY29hc3RsaW5lc1xuZXhwb3J0IGNvbnN0IENPTlRFWFRfTEFORE1BU1NFUzogeyBuYW1lOiBzdHJpbmc7IHBvbHlnb246IFZlYzJbXSB9W10gPSBbXG4gIHtcbiAgICBuYW1lOiAnSWJlcmlhJyxcbiAgICBwb2x5Z29uOiBbXG4gICAgICB7IHg6IDExMiwgeTogNDE2IH0sXG4gICAgICB7IHg6IDE2NCwgeTogNDEyIH0sXG4gICAgICB7IHg6IDIxNCwgeTogNDE4IH0sXG4gICAgICB7IHg6IDI1NiwgeTogNDI4IH0sXG4gICAgICB7IHg6IDI2NCwgeTogNDQ2IH0sXG4gICAgICB7IHg6IDI0MiwgeTogNDcyIH0sXG4gICAgICB7IHg6IDIyNiwgeTogNTA0IH0sXG4gICAgICB7IHg6IDE5NCwgeTogNTI2IH0sXG4gICAgICB7IHg6IDE1MiwgeTogNTMwIH0sXG4gICAgICB7IHg6IDEyMCwgeTogNTE2IH0sXG4gICAgICB7IHg6IDEwNiwgeTogNDg2IH0sXG4gICAgICB7IHg6IDExMiwgeTogNDU0IH0sXG4gICAgICB7IHg6IDEwMCwgeTogNDM0IH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIG5hbWU6ICdTY2FuZGluYXZpYScsXG4gICAgcG9seWdvbjogW1xuICAgICAgeyB4OiA0MTYsIHk6IDE1OCB9LFxuICAgICAgeyB4OiA0MzIsIHk6IDExMiB9LFxuICAgICAgeyB4OiA0NjgsIHk6IDY4IH0sXG4gICAgICB7IHg6IDUyNCwgeTogNDAgfSxcbiAgICAgIHsgeDogNTc2LCB5OiA0NiB9LFxuICAgICAgeyB4OiA2MDIsIHk6IDc0IH0sXG4gICAgICB7IHg6IDU3OCwgeTogMTA4IH0sXG4gICAgICB7IHg6IDU1NCwgeTogMTM4IH0sXG4gICAgICB7IHg6IDUzMCwgeTogMTY4IH0sXG4gICAgICB7IHg6IDQ5MiwgeTogMTkyIH0sXG4gICAgICB7IHg6IDQ2MiwgeTogMTkyIH0sXG4gICAgICB7IHg6IDQ0NCwgeTogMTY2IH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIG5hbWU6ICdEZW5tYXJrJyxcbiAgICBwb2x5Z29uOiBbXG4gICAgICB7IHg6IDQxNiwgeTogMjA0IH0sXG4gICAgICB7IHg6IDQ0MCwgeTogMjAwIH0sXG4gICAgICB7IHg6IDQ0NCwgeTogMjMwIH0sXG4gICAgICB7IHg6IDQyMCwgeTogMjM0IH0sXG4gICAgICB7IHg6IDQxMCwgeTogMjIwIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIG5hbWU6ICdPdHRvbWFuIEJhbGthbnMnLFxuICAgIHBvbHlnb246IFtcbiAgICAgIHsgeDogNTYwLCB5OiA0MzggfSxcbiAgICAgIHsgeDogNjE2LCB5OiA0NDIgfSxcbiAgICAgIHsgeDogNjc4LCB5OiA0MzggfSxcbiAgICAgIHsgeDogNzI2LCB5OiA0NTIgfSxcbiAgICAgIHsgeDogNzQ4LCB5OiA0ODIgfSxcbiAgICAgIHsgeDogNzI4LCB5OiA1MTYgfSxcbiAgICAgIHsgeDogNjk2LCB5OiA1MzQgfSxcbiAgICAgIHsgeDogNjc4LCB5OiA1NzIgfSxcbiAgICAgIHsgeDogNjUwLCB5OiA1ODYgfSxcbiAgICAgIHsgeDogNjI2LCB5OiA1NjIgfSxcbiAgICAgIHsgeDogNjA0LCB5OiA1MjIgfSxcbiAgICAgIHsgeDogNTgwLCB5OiA0ODYgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgbmFtZTogJ05vcnRoIEFmcmljYScsXG4gICAgcG9seWdvbjogW1xuICAgICAgeyB4OiA5NCwgeTogNTY2IH0sXG4gICAgICB7IHg6IDE4NiwgeTogNTYyIH0sXG4gICAgICB7IHg6IDI4OCwgeTogNTY2IH0sXG4gICAgICB7IHg6IDM5NCwgeTogNTcyIH0sXG4gICAgICB7IHg6IDQ3MiwgeTogNTg0IH0sXG4gICAgICB7IHg6IDUyNiwgeTogNjEyIH0sXG4gICAgICB7IHg6IDk0LCB5OiA2MTIgfSxcbiAgICBdLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFJFR0lPTlM6IFJlZ2lvbkRlZltdID0gW1xuICB7XG4gICAgaWQ6ICdsb25kb24nLFxuICAgIG5hbWU6ICdHcmVhdCBCcml0YWluJyxcbiAgICBjYXBpdGFsOiAnTG9uZG9uJyxcbiAgICBpc1RhcmdldENhcGl0YWw6IGZhbHNlLFxuICAgIHBvbHlnb25zOiBbXG4gICAgICBbXG4gICAgICAgIHsgeDogMjM4LCB5OiAxNDggfSxcbiAgICAgICAgeyB4OiAyNjQsIHk6IDE1OCB9LFxuICAgICAgICB7IHg6IDI3NCwgeTogMTk0IH0sXG4gICAgICAgIHsgeDogMjkyLCB5OiAyMjQgfSxcbiAgICAgICAgeyB4OiAzMDYsIHk6IDI1NiB9LFxuICAgICAgICB7IHg6IDMxMCwgeTogMjgyIH0sXG4gICAgICAgIHsgeDogMjkyLCB5OiAyOTggfSxcbiAgICAgICAgeyB4OiAyNTIsIHk6IDMwNCB9LFxuICAgICAgICB7IHg6IDIxNCwgeTogMzA2IH0sXG4gICAgICAgIHsgeDogMjMyLCB5OiAyODIgfSxcbiAgICAgICAgeyB4OiAyMjIsIHk6IDI1NiB9LFxuICAgICAgICB7IHg6IDIzNCwgeTogMjMyIH0sXG4gICAgICAgIHsgeDogMjE4LCB5OiAyMDQgfSxcbiAgICAgICAgeyB4OiAyMjIsIHk6IDE3NCB9LFxuICAgICAgXSxcbiAgICAgIC8vIElyZWxhbmRcbiAgICAgIFtcbiAgICAgICAgeyB4OiAxNzYsIHk6IDIxNCB9LFxuICAgICAgICB7IHg6IDIwMiwgeTogMjEyIH0sXG4gICAgICAgIHsgeDogMjA2LCB5OiAyNDIgfSxcbiAgICAgICAgeyB4OiAxOTgsIHk6IDI3MiB9LFxuICAgICAgICB7IHg6IDE2OCwgeTogMjc2IH0sXG4gICAgICAgIHsgeDogMTU0LCB5OiAyNTYgfSxcbiAgICAgICAgeyB4OiAxNjAsIHk6IDIzMCB9LFxuICAgICAgXSxcbiAgICBdLFxuICAgIGNhcGl0YWxQb3M6IHsgeDogMjc0LCB5OiAyODAgfSxcbiAgICBsYWJlbFBvczogeyB4OiAyNDYsIHk6IDIzOCB9LFxuICAgIG5laWdoYm9yczogWydwYXJpcycsICdmcmFua2Z1cnQnXSxcbiAgICBpbml0aWFsOiB7XG4gICAgICBjb25zZXJ2YXRpdmU6IDM2LFxuICAgICAgbGliZXJhbDogNTQsXG4gICAgICBuYXRpb25hbGlzdDogMTAsXG4gICAgICBmcmVlZG9tOiA2OCxcbiAgICAgIGVjb25vbXk6IDc0LFxuICAgIH0sXG4gICAgc3VtbWFyeTpcbiAgICAgICdBbiBpbmR1c3RyaWFsIHBvd2VyaG91c2Ugd2l0aCBhIFBhcmxpYW1lbnQgYW5kIHJlbGF0aXZlbHkgZnJlZSBwcmVzcy4gQnJpdGlzaCByZWZvcm1lcnMgZ3JhZHVhbGx5IGV4cGFuZGVkIHZvdGluZyByaWdodHMgdGhyb3VnaCBsYXdzIGxpa2UgdGhlIDE4MzIgUmVmb3JtIEFjdCByYXRoZXIgdGhhbiBzdWRkZW4gcmV2b2x1dGlvbi4nLFxuICAgIGVyYU5vdGU6XG4gICAgICAnSW5kdXN0cmlhbCByYWlsd2F5cyBhbmQgcHJpbnRlZCBuZXdzcGFwZXJzIHNwcmVhZCBxdWlja2x5IGZyb20gQnJpdGFpbiBhY3Jvc3MgdGhlIEVuZ2xpc2ggQ2hhbm5lbC4nLFxuICAgIGtleVRlcm1zOiBbJ0NvbnN0aXR1dGlvbmFsIE1vbmFyY2h5JywgJ1N1ZmZyYWdlJywgJ0luZHVzdHJpYWwgUmFpbHdheXMnXSxcbiAgfSxcbiAge1xuICAgIGlkOiAncGFyaXMnLFxuICAgIG5hbWU6ICdGcmFuY2UnLFxuICAgIGNhcGl0YWw6ICdQYXJpcycsXG4gICAgaXNUYXJnZXRDYXBpdGFsOiB0cnVlLFxuICAgIHBvbHlnb25zOiBbXG4gICAgICBbXG4gICAgICAgIHsgeDogMjU0LCB5OiAzMjYgfSxcbiAgICAgICAgeyB4OiAyOTYsIHk6IDMxNiB9LFxuICAgICAgICB7IHg6IDM0MCwgeTogMzE0IH0sXG4gICAgICAgIHsgeDogMzc0LCB5OiAzMzYgfSxcbiAgICAgICAgeyB4OiAzODIsIHk6IDM2NiB9LFxuICAgICAgICB7IHg6IDM3NiwgeTogNDA0IH0sXG4gICAgICAgIHsgeDogMzY2LCB5OiA0MzIgfSxcbiAgICAgICAgeyB4OiAzMzIsIHk6IDQ0NCB9LFxuICAgICAgICB7IHg6IDI5NCwgeTogNDQyIH0sXG4gICAgICAgIHsgeDogMjU2LCB5OiA0MjggfSxcbiAgICAgICAgeyB4OiAyNDQsIHk6IDM5NCB9LFxuICAgICAgICB7IHg6IDIyMiwgeTogMzY4IH0sXG4gICAgICAgIHsgeDogMjA2LCB5OiAzNTAgfSxcbiAgICAgICAgeyB4OiAyMzQsIHk6IDMzOCB9LFxuICAgICAgXSxcbiAgICBdLFxuICAgIGNhcGl0YWxQb3M6IHsgeDogMzAwLCB5OiAzNTYgfSxcbiAgICBsYWJlbFBvczogeyB4OiAyOTYsIHk6IDM5NCB9LFxuICAgIG5laWdoYm9yczogWydsb25kb24nLCAnZnJhbmtmdXJ0JywgJ2l0YWx5J10sXG4gICAgaW5pdGlhbDoge1xuICAgICAgY29uc2VydmF0aXZlOiA1NixcbiAgICAgIGxpYmVyYWw6IDMyLFxuICAgICAgbmF0aW9uYWxpc3Q6IDEyLFxuICAgICAgZnJlZWRvbTogNDgsXG4gICAgICBlY29ub215OiA1OCxcbiAgICB9LFxuICAgIHN1bW1hcnk6XG4gICAgICAnQWZ0ZXIgMTgxNSwgdGhlIEJvdXJib24gbW9uYXJjaHkgcmV0dXJuZWQgdW5kZXIgYSBsaW1pdGVkIGNoYXJ0ZXIuIFBhcmlzIHJlbWFpbmVkIHRoZSBzcGFyayBvZiBFdXJvcGVhbiBwb2xpdGljc1x1MjAxNHdoZW4gUGFyaXNpYW5zIHJvc2UgaW4gMTgzMCBhbmQgRmVicnVhcnkgMTg0OCwgcmlwcGxlcyByYWNlZCBhY3Jvc3MgdGhlIGNvbnRpbmVudC4nLFxuICAgIGVyYU5vdGU6XG4gICAgICAnVGFyZ2V0IENhcGl0YWw6IEtlZXAgTGliZXJhbCBvciBOYXRpb25hbGlzdCByZWZvcm0gdGhyaXZpbmcgaW4gUGFyaXMgdG8gaW5zcGlyZSBuZWlnaGJvcmluZyBzdGF0ZXMuJyxcbiAgICBrZXlUZXJtczogWydMaWJlcmFsaXNtJywgJ1N1ZmZyYWdlJywgJ0NlbnNvcnNoaXAnXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZnJhbmtmdXJ0JyxcbiAgICBuYW1lOiAnR2VybWFuIENvbmZlZGVyYXRpb24nLFxuICAgIGNhcGl0YWw6ICdGcmFua2Z1cnQnLFxuICAgIGlzVGFyZ2V0Q2FwaXRhbDogZmFsc2UsXG4gICAgcG9seWdvbnM6IFtcbiAgICAgIFtcbiAgICAgICAgeyB4OiAzNDQsIHk6IDI5NiB9LFxuICAgICAgICB7IHg6IDM3MCwgeTogMjY2IH0sXG4gICAgICAgIHsgeDogNDE0LCB5OiAyNDIgfSxcbiAgICAgICAgeyB4OiA0NDIsIHk6IDI0OCB9LFxuICAgICAgICB7IHg6IDQ1NCwgeTogMjgyIH0sXG4gICAgICAgIHsgeDogNDY4LCB5OiAzMjIgfSxcbiAgICAgICAgeyB4OiA0NjIsIHk6IDM2NCB9LFxuICAgICAgICB7IHg6IDQzNCwgeTogMzkwIH0sXG4gICAgICAgIHsgeDogMzk0LCB5OiAzOTAgfSxcbiAgICAgICAgeyB4OiAzNzgsIHk6IDM2NCB9LFxuICAgICAgICB7IHg6IDM3NCwgeTogMzM0IH0sXG4gICAgICAgIHsgeDogMzQ0LCB5OiAzMTQgfSxcbiAgICAgIF0sXG4gICAgXSxcbiAgICBjYXBpdGFsUG9zOiB7IHg6IDQxNCwgeTogMzI2IH0sXG4gICAgbGFiZWxQb3M6IHsgeDogNDA4LCB5OiAyOTIgfSxcbiAgICBuZWlnaGJvcnM6IFsnbG9uZG9uJywgJ3BhcmlzJywgJ2JlcmxpbicsICd2aWVubmEnLCAnaXRhbHknXSxcbiAgICBpbml0aWFsOiB7XG4gICAgICBjb25zZXJ2YXRpdmU6IDU0LFxuICAgICAgbGliZXJhbDogMjQsXG4gICAgICBuYXRpb25hbGlzdDogMjIsXG4gICAgICBmcmVlZG9tOiA0NixcbiAgICAgIGVjb25vbXk6IDU2LFxuICAgIH0sXG4gICAgc3VtbWFyeTpcbiAgICAgICdBIGxvb3NlIGFzc29jaWF0aW9uIG9mIDM5IEdlcm1hbiBzdGF0ZXMgY3JlYXRlZCBhdCB0aGUgQ29uZ3Jlc3Mgb2YgVmllbm5hLiBJbiAxODQ4LCBkZWxlZ2F0ZXMgbWV0IGF0IHRoZSBGcmFua2Z1cnQgUGFybGlhbWVudCBob3BpbmcgdG8gZHJhZnQgYSBjb25zdGl0dXRpb24gZm9yIGEgdW5pdGVkIEdlcm1hbnkuJyxcbiAgICBlcmFOb3RlOlxuICAgICAgJ0NlbnRyYWwgY3Jvc3Nyb2FkczogUmFpbCBsaW5rcyB0aHJvdWdoIEZyYW5rZnVydCByYXBpZGx5IGNhcnJ5IGlkZW9sb2dpY2FsIHdhdmVzIGJldHdlZW4gV2VzdCBhbmQgRWFzdC4nLFxuICAgIGtleVRlcm1zOiBbJ1VuaWZpY2F0aW9uJywgJ0xpYmVyYWxpc20nLCAnTmF0aW9uYWxpc20nXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnYmVybGluJyxcbiAgICBuYW1lOiAnUHJ1c3NpYScsXG4gICAgY2FwaXRhbDogJ0JlcmxpbicsXG4gICAgaXNUYXJnZXRDYXBpdGFsOiB0cnVlLFxuICAgIHBvbHlnb25zOiBbXG4gICAgICBbXG4gICAgICAgIHsgeDogNDQwLCB5OiAyMzggfSxcbiAgICAgICAgeyB4OiA0ODYsIHk6IDIyNCB9LFxuICAgICAgICB7IHg6IDUzOCwgeTogMjEyIH0sXG4gICAgICAgIHsgeDogNTg2LCB5OiAyMTQgfSxcbiAgICAgICAgeyB4OiA2MTYsIHk6IDIyOCB9LFxuICAgICAgICB7IHg6IDYxMiwgeTogMjY0IH0sXG4gICAgICAgIHsgeDogNTk4LCB5OiAyOTQgfSxcbiAgICAgICAgeyB4OiA1NTIsIHk6IDMwOCB9LFxuICAgICAgICB7IHg6IDQ5NiwgeTogMzE0IH0sXG4gICAgICAgIHsgeDogNDY2LCB5OiAzMTAgfSxcbiAgICAgICAgeyB4OiA0NTIsIHk6IDI3NCB9LFxuICAgICAgXSxcbiAgICBdLFxuICAgIGNhcGl0YWxQb3M6IHsgeDogNTE2LCB5OiAyNjQgfSxcbiAgICBsYWJlbFBvczogeyB4OiA1MjIsIHk6IDIzOCB9LFxuICAgIG5laWdoYm9yczogWydmcmFua2Z1cnQnLCAndmllbm5hJywgJ3N0cGV0ZXJzYnVyZyddLFxuICAgIGluaXRpYWw6IHtcbiAgICAgIGNvbnNlcnZhdGl2ZTogNjQsXG4gICAgICBsaWJlcmFsOiAxOCxcbiAgICAgIG5hdGlvbmFsaXN0OiAxOCxcbiAgICAgIGZyZWVkb206IDQwLFxuICAgICAgZWNvbm9teTogNjAsXG4gICAgfSxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0EgZGlzY2lwbGluZWQgbm9ydGhlcm4gR2VybWFuIGtpbmdkb20gd2l0aCBzdHJvbmcgdW5pdmVyc2l0aWVzLCBncm93aW5nIGluZHVzdHJ5LCBhbmQgYSBwb3dlcmZ1bCByb3lhbCBhcm15LiBJbiBNYXJjaCAxODQ4LCBjaXRpemVucyBpbiBCZXJsaW4gZGVtYW5kZWQgYSB3cml0dGVuIGNvbnN0aXR1dGlvbiBhbmQgcGFybGlhbWVudC4nLFxuICAgIGVyYU5vdGU6XG4gICAgICAnVGFyZ2V0IENhcGl0YWw6IFBydXNzaWEgcGxheXMgYSBkZWNpc2l2ZSByb2xlIGluIGJvdGggMTg0OCBjb25zdGl0dXRpb25hbCBkZWJhdGVzIGFuZCAxODcxIEdlcm1hbiBVbmlmaWNhdGlvbi4nLFxuICAgIGtleVRlcm1zOiBbJ0NvbnNlcnZhdGlzbScsICdVbmlmaWNhdGlvbicsICdJbmR1c3RyaWFsIFJhaWx3YXlzJ10sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3ZpZW5uYScsXG4gICAgbmFtZTogJ0F1c3RyaWFuIEVtcGlyZScsXG4gICAgY2FwaXRhbDogJ1ZpZW5uYScsXG4gICAgaXNUYXJnZXRDYXBpdGFsOiB0cnVlLFxuICAgIHBvbHlnb25zOiBbXG4gICAgICBbXG4gICAgICAgIHsgeDogNDY2LCB5OiAzMTQgfSxcbiAgICAgICAgeyB4OiA1MjIsIHk6IDMxMCB9LFxuICAgICAgICB7IHg6IDU3OCwgeTogMzA0IH0sXG4gICAgICAgIHsgeDogNjA2LCB5OiAzMzIgfSxcbiAgICAgICAgeyB4OiA1OTAsIHk6IDM2OCB9LFxuICAgICAgICB7IHg6IDU2OCwgeTogNDA2IH0sXG4gICAgICAgIHsgeDogNTMwLCB5OiA0MTYgfSxcbiAgICAgICAgeyB4OiA0ODYsIHk6IDQxNCB9LFxuICAgICAgICB7IHg6IDQ1NiwgeTogMzkyIH0sXG4gICAgICAgIHsgeDogNDYyLCB5OiAzNTYgfSxcbiAgICAgIF0sXG4gICAgXSxcbiAgICBjYXBpdGFsUG9zOiB7IHg6IDU0MCwgeTogMzYwIH0sXG4gICAgbGFiZWxQb3M6IHsgeDogNTE0LCB5OiAzMzggfSxcbiAgICBuZWlnaGJvcnM6IFsnZnJhbmtmdXJ0JywgJ2JlcmxpbicsICdidWRhcGVzdCcsICdpdGFseScsICdzdHBldGVyc2J1cmcnXSxcbiAgICBpbml0aWFsOiB7XG4gICAgICBjb25zZXJ2YXRpdmU6IDcyLFxuICAgICAgbGliZXJhbDogMTYsXG4gICAgICBuYXRpb25hbGlzdDogMTIsXG4gICAgICBmcmVlZG9tOiAzNCxcbiAgICAgIGVjb25vbXk6IDUwLFxuICAgIH0sXG4gICAgc3VtbWFyeTpcbiAgICAgICdUaGUgZGlwbG9tYXRpYyBjZW50ZXIgb2YgdGhlIENvbmNlcnQgb2YgRXVyb3BlLiBSdWxpbmcgYSBtdWx0aS1ldGhuaWMgZW1waXJlLCBWaWVubmEgcmVsaWVkIGhlYXZpbHkgb24gY2Vuc29yc2hpcFx1MjAxNHVudGlsIE1hcmNoIDE4NDggcHJvdGVzdHMgZm9yY2VkIHJhcGlkIGNvbnN0aXR1dGlvbmFsIHByb21pc2VzLicsXG4gICAgZXJhTm90ZTpcbiAgICAgICdUYXJnZXQgQ2FwaXRhbDogUmVmb3JtaW5nIFZpZW5uYSB3ZWFrZW5zIGNvbnNlcnZhdGl2ZSBjZW5zb3JzaGlwIGFjcm9zcyBhbGwgb2YgQ2VudHJhbCBFdXJvcGUuJyxcbiAgICBrZXlUZXJtczogWydDb25jZXJ0IG9mIEV1cm9wZScsICdDZW5zb3JzaGlwJywgJ0NvbnNlcnZhdGlzbSddLFxuICB9LFxuICB7XG4gICAgaWQ6ICdidWRhcGVzdCcsXG4gICAgbmFtZTogJ0tpbmdkb20gb2YgSHVuZ2FyeScsXG4gICAgY2FwaXRhbDogJ0J1ZGFwZXN0JyxcbiAgICBpc1RhcmdldENhcGl0YWw6IHRydWUsXG4gICAgcG9seWdvbnM6IFtcbiAgICAgIFtcbiAgICAgICAgeyB4OiA1ODYsIHk6IDM0MCB9LFxuICAgICAgICB7IHg6IDYzNiwgeTogMzMyIH0sXG4gICAgICAgIHsgeDogNjgyLCB5OiAzNDQgfSxcbiAgICAgICAgeyB4OiA3MTIsIHk6IDM3OCB9LFxuICAgICAgICB7IHg6IDcwNCwgeTogNDE2IH0sXG4gICAgICAgIHsgeDogNjc0LCB5OiA0MzggfSxcbiAgICAgICAgeyB4OiA2MTYsIHk6IDQ0MCB9LFxuICAgICAgICB7IHg6IDU2OCwgeTogNDMyIH0sXG4gICAgICAgIHsgeDogNTY4LCB5OiAzOTYgfSxcbiAgICAgICAgeyB4OiA1ODQsIHk6IDM2NiB9LFxuICAgICAgXSxcbiAgICBdLFxuICAgIGNhcGl0YWxQb3M6IHsgeDogNjI4LCB5OiAzODYgfSxcbiAgICBsYWJlbFBvczogeyB4OiA2MzYsIHk6IDM2MiB9LFxuICAgIG5laWdoYm9yczogWyd2aWVubmEnLCAnc3RwZXRlcnNidXJnJywgJ2l0YWx5J10sXG4gICAgaW5pdGlhbDoge1xuICAgICAgY29uc2VydmF0aXZlOiA1NCxcbiAgICAgIGxpYmVyYWw6IDE4LFxuICAgICAgbmF0aW9uYWxpc3Q6IDI4LFxuICAgICAgZnJlZWRvbTogMzgsXG4gICAgICBlY29ub215OiA0NixcbiAgICB9LFxuICAgIHN1bW1hcnk6XG4gICAgICAnUGFydCBvZiB0aGUgSGFic2J1cmcgbGFuZHMgd2l0aCBhIHByb3VkIHBhcmxpYW1lbnRhcnkgdHJhZGl0aW9uLiBJbiAxODQ4LCBIdW5nYXJpYW4gcmVmb3JtZXJzIHB1c2hlZCBmb3IgcHJlc3MgZnJlZWRvbSwgYW4gZW5kIHRvIHNlcmZkb20sIGFuZCBuYXRpb25hbCBzZWxmLXJ1bGUuJyxcbiAgICBlcmFOb3RlOlxuICAgICAgJ1RhcmdldCBDYXBpdGFsOiBTdHJvbmcgTmF0aW9uYWxpc3QgZW5lcmd5IGhlcmUgcmVzcG9uZHMgcXVpY2tseSB0byByaXBwbGVzIGZyb20gVmllbm5hLicsXG4gICAga2V5VGVybXM6IFsnU2VsZi1EZXRlcm1pbmF0aW9uJywgJ05hdGlvbmFsaXNtJywgJ0xpYmVyYWxpc20nXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnaXRhbHknLFxuICAgIG5hbWU6ICdJdGFsaWFuIFN0YXRlcycsXG4gICAgY2FwaXRhbDogJ01pbGFuICYgUm9tZScsXG4gICAgaXNUYXJnZXRDYXBpdGFsOiB0cnVlLFxuICAgIHBvbHlnb25zOiBbXG4gICAgICAvLyBDbGFzc2ljIEl0YWxpYW4gYm9vdFxuICAgICAgW1xuICAgICAgICB7IHg6IDM4NCwgeTogNDA2IH0sXG4gICAgICAgIHsgeDogNDI0LCB5OiAzOTYgfSxcbiAgICAgICAgeyB4OiA0NjYsIHk6IDQwNCB9LFxuICAgICAgICB7IHg6IDQ3OCwgeTogNDI4IH0sXG4gICAgICAgIHsgeDogNDk2LCB5OiA0NTggfSxcbiAgICAgICAgeyB4OiA1MjIsIHk6IDQ4NiB9LFxuICAgICAgICB7IHg6IDU0NCwgeTogNTA2IH0sXG4gICAgICAgIHsgeDogNTM4LCB5OiA1MjAgfSxcbiAgICAgICAgeyB4OiA1MjIsIHk6IDUxNCB9LFxuICAgICAgICB7IHg6IDUyNCwgeTogNTQyIH0sXG4gICAgICAgIHsgeDogNTA2LCB5OiA1NTAgfSxcbiAgICAgICAgeyB4OiA0OTgsIHk6IDUyNCB9LFxuICAgICAgICB7IHg6IDQ3NCwgeTogNDk2IH0sXG4gICAgICAgIHsgeDogNDQ4LCB5OiA0NjYgfSxcbiAgICAgICAgeyB4OiA0MjIsIHk6IDQ0NCB9LFxuICAgICAgICB7IHg6IDM5MiwgeTogNDM2IH0sXG4gICAgICBdLFxuICAgICAgLy8gU2ljaWx5XG4gICAgICBbXG4gICAgICAgIHsgeDogNDY0LCB5OiA1NDggfSxcbiAgICAgICAgeyB4OiA1MDIsIHk6IDU0OCB9LFxuICAgICAgICB7IHg6IDQ5NCwgeTogNTcwIH0sXG4gICAgICAgIHsgeDogNDYwLCB5OiA1NjIgfSxcbiAgICAgIF0sXG4gICAgICAvLyBTYXJkaW5pYVxuICAgICAgW1xuICAgICAgICB7IHg6IDQwMCwgeTogNDg0IH0sXG4gICAgICAgIHsgeDogNDIwLCB5OiA0ODQgfSxcbiAgICAgICAgeyB4OiA0MTgsIHk6IDUyNiB9LFxuICAgICAgICB7IHg6IDM5OCwgeTogNTIyIH0sXG4gICAgICBdLFxuICAgIF0sXG4gICAgY2FwaXRhbFBvczogeyB4OiA0NjIsIHk6IDQ2MiB9LFxuICAgIGxhYmVsUG9zOiB7IHg6IDQ0MCwgeTogNDI0IH0sXG4gICAgbmVpZ2hib3JzOiBbJ3BhcmlzJywgJ2ZyYW5rZnVydCcsICd2aWVubmEnLCAnYnVkYXBlc3QnXSxcbiAgICBpbml0aWFsOiB7XG4gICAgICBjb25zZXJ2YXRpdmU6IDYwLFxuICAgICAgbGliZXJhbDogMTgsXG4gICAgICBuYXRpb25hbGlzdDogMjIsXG4gICAgICBmcmVlZG9tOiAzNixcbiAgICAgIGVjb25vbXk6IDQ4LFxuICAgIH0sXG4gICAgc3VtbWFyeTpcbiAgICAgICdEaXZpZGVkIGFmdGVyIDE4MTUgaW50byBzZXBhcmF0ZSBraW5nZG9tcywgZHVjaGllcywgYW5kIEF1c3RyaWFuLWNvbnRyb2xsZWQgbm9ydGhlcm4gcHJvdmluY2VzLiBUaGUgUmlzb3JnaW1lbnRvIChcIlJlc3VyZ2VuY2VcIikgdW5pdGVkIGNpdGl6ZW5zIGRyZWFtaW5nIG9mIG9uZSBjb25zdGl0dXRpb25hbCBJdGFseS4nLFxuICAgIGVyYU5vdGU6XG4gICAgICAnVGFyZ2V0IENhcGl0YWw6IEJvdGggTWlsYW4gKG5vcnRoKSBhbmQgUm9tZSAoY2VudGVyKSBiZWNhbWUgaWNvbmljIHN5bWJvbHMgb2YgSXRhbGlhbiBVbmlmaWNhdGlvbi4nLFxuICAgIGtleVRlcm1zOiBbJ1VuaWZpY2F0aW9uJywgJ1NlbGYtRGV0ZXJtaW5hdGlvbicsICdOYXRpb25hbGlzbSddLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzdHBldGVyc2J1cmcnLFxuICAgIG5hbWU6ICdSdXNzaWFuIEVtcGlyZScsXG4gICAgY2FwaXRhbDogJ1N0LiBQZXRlcnNidXJnJyxcbiAgICBpc1RhcmdldENhcGl0YWw6IGZhbHNlLFxuICAgIHBvbHlnb25zOiBbXG4gICAgICBbXG4gICAgICAgIHsgeDogNjI2LCB5OiAxMjYgfSxcbiAgICAgICAgeyB4OiA2OTgsIHk6IDExMiB9LFxuICAgICAgICB7IHg6IDc4NCwgeTogMTA4IH0sXG4gICAgICAgIHsgeDogODU2LCB5OiAxMjAgfSxcbiAgICAgICAgeyB4OiA4NzQsIHk6IDE5NiB9LFxuICAgICAgICB7IHg6IDg2OCwgeTogMjkyIH0sXG4gICAgICAgIHsgeDogODU0LCB5OiAzNzQgfSxcbiAgICAgICAgeyB4OiA3ODYsIHk6IDQwNiB9LFxuICAgICAgICB7IHg6IDcyNiwgeTogMzkyIH0sXG4gICAgICAgIHsgeDogNzA2LCB5OiAzNTYgfSxcbiAgICAgICAgeyB4OiA2NjgsIHk6IDMzMiB9LFxuICAgICAgICB7IHg6IDYxMCwgeTogMzE2IH0sXG4gICAgICAgIHsgeDogNjE2LCB5OiAyNTYgfSxcbiAgICAgICAgeyB4OiA2MTgsIHk6IDIwNCB9LFxuICAgICAgICB7IHg6IDYzOCwgeTogMTcwIH0sXG4gICAgICBdLFxuICAgIF0sXG4gICAgY2FwaXRhbFBvczogeyB4OiA3MjQsIHk6IDE4NCB9LFxuICAgIGxhYmVsUG9zOiB7IHg6IDc2NCwgeTogMjU4IH0sXG4gICAgbmVpZ2hib3JzOiBbJ2JlcmxpbicsICd2aWVubmEnLCAnYnVkYXBlc3QnXSxcbiAgICBpbml0aWFsOiB7XG4gICAgICBjb25zZXJ2YXRpdmU6IDgyLFxuICAgICAgbGliZXJhbDogMTAsXG4gICAgICBuYXRpb25hbGlzdDogOCxcbiAgICAgIGZyZWVkb206IDI0LFxuICAgICAgZWNvbm9teTogNDAsXG4gICAgfSxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0EgdmFzdCBjb25zZXJ2YXRpdmUgbW9uYXJjaHkgdGhhdCBhY3RlZCBhcyB0aGUgc3Ryb25nZXN0IGRlZmVuZGVyIG9mIHRoZSAxODE1IG9yZGVyLCBzb21ldGltZXMgc2VuZGluZyB0cm9vcHMgdG8gaGVscCBuZWlnaGJvcmluZyBtb25hcmNocyBzdXBwcmVzcyByZXZvbHV0aW9ucy4nLFxuICAgIGVyYU5vdGU6XG4gICAgICAnRXZlbiBpbiBSdXNzaWEsIGdyb3dpbmcgZGViYXRlIG92ZXIgbW9kZXJuaXphdGlvbiBldmVudHVhbGx5IGxlZCB0byBtYWpvciByZWZvcm1zIGxpa2UgdGhlIDE4NjEgZW1hbmNpcGF0aW9uIG9mIHRoZSBzZXJmcy4nLFxuICAgIGtleVRlcm1zOiBbJ0NvbnNlcnZhdGlzbScsICdDb25jZXJ0IG9mIEV1cm9wZScsICdDZW5zb3JzaGlwJ10sXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgUkVHSU9OX01BUDogUmVjb3JkPFJlZ2lvbklkLCBSZWdpb25EZWY+ID0gUkVHSU9OUy5yZWR1Y2UoXG4gIChhY2MsIHIpID0+IHtcbiAgICBhY2Nbci5pZF0gPSByO1xuICAgIHJldHVybiBhY2M7XG4gIH0sXG4gIHt9IGFzIFJlY29yZDxSZWdpb25JZCwgUmVnaW9uRGVmPlxuKTtcbiIsICJpbXBvcnQgeyBJREVPTE9HWV9DT0xPUlMgfSBmcm9tICcuL2RhdGEvZXJhcyc7XG5pbXBvcnQgeyBDT05URVhUX0xBTkRNQVNTRVMsIE1BUF9IRUlHSFQsIE1BUF9XSURUSCwgUkVHSU9OX01BUCwgUkVHSU9OUyB9IGZyb20gJy4vZGF0YS9yZWdpb25zJztcbmltcG9ydCB0eXBlIHsgQXRsYXNTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB0eXBlIHsgUmVnaW9uSWQsIFZlYzIgfSBmcm9tICcuL3R5cGVzJztcblxuZnVuY3Rpb24gcG9pbnRJblBvbHlnb24ocHQ6IFZlYzIsIHBvbHk6IFZlYzJbXSk6IGJvb2xlYW4ge1xuICBsZXQgaW5zaWRlID0gZmFsc2U7XG4gIGZvciAobGV0IGkgPSAwLCBqID0gcG9seS5sZW5ndGggLSAxOyBpIDwgcG9seS5sZW5ndGg7IGogPSBpKyspIHtcbiAgICBjb25zdCB4aSA9IHBvbHlbaV0ueDtcbiAgICBjb25zdCB5aSA9IHBvbHlbaV0ueTtcbiAgICBjb25zdCB4aiA9IHBvbHlbal0ueDtcbiAgICBjb25zdCB5aiA9IHBvbHlbal0ueTtcbiAgICBjb25zdCBpbnRlcnNlY3QgPVxuICAgICAgeWkgPiBwdC55ICE9PSB5aiA+IHB0LnkgJiYgcHQueCA8ICgoeGogLSB4aSkgKiAocHQueSAtIHlpKSkgLyAoeWogLSB5aSArIDFlLTkpICsgeGk7XG4gICAgaWYgKGludGVyc2VjdCkgaW5zaWRlID0gIWluc2lkZTtcbiAgfVxuICByZXR1cm4gaW5zaWRlO1xufVxuXG5leHBvcnQgY2xhc3MgQXRsYXNSZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBwYXJjaG1lbnRJbWc6IEhUTUxJbWFnZUVsZW1lbnQ7XG4gIHByaXZhdGUgcGFyY2htZW50TG9hZGVkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSB3aWR0aCA9IDEyODA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gNzIwO1xuICBwcml2YXRlIHNjYWxlID0gMTtcbiAgcHJpdmF0ZSBvZmZzZXRYID0gMDtcbiAgcHJpdmF0ZSBvZmZzZXRZID0gMDtcbiAgcHJpdmF0ZSBob3ZlcmVkUmVnaW9uOiBSZWdpb25JZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGFuaW1UaW1lID0gMDtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGluaXRpYWxpemUgMkQgY29udGV4dCcpO1xuICAgIHRoaXMuY3R4ID0gY3R4O1xuXG4gICAgdGhpcy5wYXJjaG1lbnRJbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICB0aGlzLnBhcmNobWVudEltZy5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICB0aGlzLnBhcmNobWVudExvYWRlZCA9IHRydWU7XG4gICAgfTtcbiAgICB0aGlzLnBhcmNobWVudEltZy5zcmMgPSAnYXNzZXRzL3BhcmNobWVudF9iZy5wbmcnO1xuICB9XG5cbiAgcmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSB3aW5kb3cuaW5uZXJXaWR0aDtcbiAgICB0aGlzLmhlaWdodCA9IHdpbmRvdy5pbm5lckhlaWdodDtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IodGhpcy53aWR0aCAqIGRwcikpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IodGhpcy5oZWlnaHQgKiBkcHIpKTtcbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0oZHByLCAwLCAwLCBkcHIsIDAsIDApO1xuXG4gICAgLy8gUmVzZXJ2ZSBjbGVhbiBzYWZlIG1hcmdpbnMgZm9yIHRvcCBIVUQgYW5kIGJvdHRvbSB0aW1lbGluZSBiYXJcbiAgICBjb25zdCB0b3BTYWZlID0gdGhpcy5oZWlnaHQgPCA0NTAgPyA1MCA6IDY2O1xuICAgIGNvbnN0IGJvdHRvbVNhZmUgPSB0aGlzLmhlaWdodCA8IDQ1MCA/IDU2IDogNzQ7XG4gICAgY29uc3Qgc2lkZVBhZCA9IHRoaXMud2lkdGggPCA2NDAgPyAxMCA6IDI2O1xuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDIwMCwgdGhpcy53aWR0aCAtIHNpZGVQYWQgKiAyKTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxODAsIHRoaXMuaGVpZ2h0IC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpO1xuXG4gICAgdGhpcy5zY2FsZSA9IE1hdGgubWluKGF2YWlsVyAvIE1BUF9XSURUSCwgYXZhaWxIIC8gTUFQX0hFSUdIVCk7XG4gICAgdGhpcy5vZmZzZXRYID0gKHRoaXMud2lkdGggLSBNQVBfV0lEVEggKiB0aGlzLnNjYWxlKSAqIDAuNTtcbiAgICB0aGlzLm9mZnNldFkgPSB0b3BTYWZlICsgKGF2YWlsSCAtIE1BUF9IRUlHSFQgKiB0aGlzLnNjYWxlKSAqIDAuNTtcbiAgfVxuXG4gIHNjcmVlblRvTWFwKGNsaWVudFg6IG51bWJlciwgY2xpZW50WTogbnVtYmVyKTogVmVjMiB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IHggPSAoY2xpZW50WCAtIHJlY3QubGVmdCAtIHRoaXMub2Zmc2V0WCkgLyB0aGlzLnNjYWxlO1xuICAgIGNvbnN0IHkgPSAoY2xpZW50WSAtIHJlY3QudG9wIC0gdGhpcy5vZmZzZXRZKSAvIHRoaXMuc2NhbGU7XG4gICAgcmV0dXJuIHsgeCwgeSB9O1xuICB9XG5cbiAgaGl0VGVzdChjbGllbnRYOiBudW1iZXIsIGNsaWVudFk6IG51bWJlcik6IFJlZ2lvbklkIHwgbnVsbCB7XG4gICAgY29uc3QgcHQgPSB0aGlzLnNjcmVlblRvTWFwKGNsaWVudFgsIGNsaWVudFkpO1xuXG4gICAgLy8gQ2hlY2sgY2FwaXRhbCBiYWRnZSBoaXRib3hlcyBmaXJzdCBmb3IgZWFzeSB0YXBwaW5nIG9uIG1vYmlsZVxuICAgIGZvciAoY29uc3QgZGVmIG9mIFJFR0lPTlMpIHtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KHB0LnggLSBkZWYuY2FwaXRhbFBvcy54LCBwdC55IC0gZGVmLmNhcGl0YWxQb3MueSk7XG4gICAgICBpZiAoZGlzdCA8PSAyOCkgcmV0dXJuIGRlZi5pZDtcbiAgICB9XG5cbiAgICAvLyBDaGVjayByZWdpb24gcG9seWdvbnNcbiAgICBmb3IgKGNvbnN0IGRlZiBvZiBSRUdJT05TKSB7XG4gICAgICBmb3IgKGNvbnN0IHBvbHkgb2YgZGVmLnBvbHlnb25zKSB7XG4gICAgICAgIGlmIChwb2ludEluUG9seWdvbihwdCwgcG9seSkpIHJldHVybiBkZWYuaWQ7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBudWxsO1xuICB9XG5cbiAgc2V0SG92ZXJlZChpZDogUmVnaW9uSWQgfCBudWxsKTogdm9pZCB7XG4gICAgdGhpcy5ob3ZlcmVkUmVnaW9uID0gaWQ7XG4gICAgdGhpcy5jYW52YXMuc3R5bGUuY3Vyc29yID0gaWQgPyAncG9pbnRlcicgOiAnZGVmYXVsdCc7XG4gIH1cblxuICByZW5kZXIoc2ltOiBBdGxhc1NpbXVsYXRpb24sIGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmFuaW1UaW1lICs9IE1hdGgubWluKGR0LCAwLjEpO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuXG4gICAgLy8gMS4gV2FybSB2ZWxsdW0vcGFyY2htZW50IGJhc2VcbiAgICBjdHguZmlsbFN0eWxlID0gJyNlYWRlYzUnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG5cbiAgICBpZiAodGhpcy5wYXJjaG1lbnRMb2FkZWQpIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjkyO1xuICAgICAgLy8gQ292ZXIgdmlld3BvcnQgcHJlc2VydmluZyBhc3BlY3QgcmF0aW9cbiAgICAgIGNvbnN0IGltZ1JhdGlvID0gdGhpcy5wYXJjaG1lbnRJbWcud2lkdGggLyB0aGlzLnBhcmNobWVudEltZy5oZWlnaHQ7XG4gICAgICBjb25zdCB2aWV3UmF0aW8gPSB0aGlzLndpZHRoIC8gdGhpcy5oZWlnaHQ7XG4gICAgICBsZXQgZHJhd1cgPSB0aGlzLndpZHRoO1xuICAgICAgbGV0IGRyYXdIID0gdGhpcy5oZWlnaHQ7XG4gICAgICBsZXQgZHggPSAwO1xuICAgICAgbGV0IGR5ID0gMDtcbiAgICAgIGlmICh2aWV3UmF0aW8gPiBpbWdSYXRpbykge1xuICAgICAgICBkcmF3SCA9IHRoaXMud2lkdGggLyBpbWdSYXRpbztcbiAgICAgICAgZHkgPSAodGhpcy5oZWlnaHQgLSBkcmF3SCkgKiAwLjU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBkcmF3VyA9IHRoaXMuaGVpZ2h0ICogaW1nUmF0aW87XG4gICAgICAgIGR4ID0gKHRoaXMud2lkdGggLSBkcmF3VykgKiAwLjU7XG4gICAgICB9XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMucGFyY2htZW50SW1nLCBkeCwgZHksIGRyYXdXLCBkcmF3SCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSBzZWEgd2FzaCB0aW50XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE4MiwgMjAyLCAyMDYsIDAuMTcpJztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKHRoaXMub2Zmc2V0WCwgdGhpcy5vZmZzZXRZKTtcbiAgICBjdHguc2NhbGUodGhpcy5zY2FsZSwgdGhpcy5zY2FsZSk7XG5cbiAgICAvLyAyLiBTdWJ0bGUgb2NlYW4gbGFiZWxzICYgY29tcGFzcyByb3NlXG4gICAgdGhpcy5kcmF3QXRsYXNEZWNvcihjdHgpO1xuXG4gICAgLy8gMy4gQ29udGV4dCBsYW5kbWFzc2VzIChub24tcGxheWFibGUgbmVpZ2hib3JzIGluIHNvZnQgcGFyY2htZW50IGluaylcbiAgICBmb3IgKGNvbnN0IGxhbmQgb2YgQ09OVEVYVF9MQU5ETUFTU0VTKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgdGhpcy50cmFjZVBvbHlnb24oY3R4LCBsYW5kLnBvbHlnb24pO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDIyNiwgMjE0LCAxODgsIDAuNzIpJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMTYsIDk0LCA2OCwgMC40NSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gNC4gUGxheWFibGUgRXVyb3BlYW4gcmVnaW9ucyB3aXRoIHNvZnQgaWRlb2xvZ2ljYWwgYm9yZGVyIGdsb3dzICYgd2F0ZXJjb2xvciB3YXNoZXNcbiAgICBmb3IgKGNvbnN0IGRlZiBvZiBSRUdJT05TKSB7XG4gICAgICBjb25zdCBzdGF0ZSA9IHNpbS5yZWdpb25zW2RlZi5pZF07XG4gICAgICBjb25zdCBwYWxldHRlID0gSURFT0xPR1lfQ09MT1JTW3N0YXRlLmRvbWluYW50XTtcbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSBzaW0uc2VsZWN0ZWRSZWdpb24gPT09IGRlZi5pZDtcbiAgICAgIGNvbnN0IGlzSG92ZXJlZCA9IHRoaXMuaG92ZXJlZFJlZ2lvbiA9PT0gZGVmLmlkO1xuICAgICAgY29uc3QgaXNUdXRvcmlhbFRhcmdldCA9IHNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiBzaW0udHV0b3JpYWxTdGVwID09PSAwICYmIGRlZi5pZCA9PT0gJ3BhcmlzJztcblxuICAgICAgZm9yIChjb25zdCBwb2x5IG9mIGRlZi5wb2x5Z29ucykge1xuICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICB0aGlzLnRyYWNlUG9seWdvbihjdHgsIHBvbHkpO1xuXG4gICAgICAgIC8vIFdhcm0gcGFyY2htZW50IGxhbmRtYXNzIHVuZGVyY29hdFxuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNmNWVjZDknO1xuICAgICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAgIC8vIENvbG9yLWNvZGVkIGlkZW9sb2dpY2FsIHdhc2hcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IHBhbGV0dGUuZmlsbDtcbiAgICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgICAvLyBTb2Z0IGJvcmRlciBnbG93IGJhc2VkIG9uIGRvbWluYW50IGlkZW9sb2d5IChpbnRlbnNpZmllcyBvbiBzZWxlY3Rpb24gb3IgaGlnaCBhZ2l0YXRpb24pXG4gICAgICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDMuMiArIGRlZi5jYXBpdGFsUG9zLnggKiAwLjAxKTtcbiAgICAgICAgY3R4LnNoYWRvd0NvbG9yID0gcGFsZXR0ZS5nbG93O1xuICAgICAgICBjdHguc2hhZG93Qmx1ciA9IGlzU2VsZWN0ZWQgPyAyMiA6IGlzSG92ZXJlZCB8fCBpc1R1dG9yaWFsVGFyZ2V0ID8gMTYgOiA4ICsgKHN0YXRlLmFnaXRhdGlvbiAvIDEwMCkgKiA4O1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc1NlbGVjdGVkID8gJyMyYTIwMTcnIDogcGFsZXR0ZS5tYWluO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gaXNTZWxlY3RlZCA/IDMuMiA6IGlzSG92ZXJlZCA/IDIuNiA6IDEuOTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgIC8vIENyaXNwIGlubmVyIGluayBjb2FzdGxpbmVcbiAgICAgICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NCwgNDAsIDI2LCAwLjc4KSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjE7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgICAvLyBUdXRvcmlhbCBoaWdobGlnaHQgcmluZyBvbiBQYXJpc1xuICAgICAgICBpZiAoaXNUdXRvcmlhbFRhcmdldCkge1xuICAgICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDIwMCwgMTM4LCAzMCwgJHswLjQ1ICsgcHVsc2UgKiAwLjQ1fSlgO1xuICAgICAgICAgIGN0eC5saW5lV2lkdGggPSAzLjU7XG4gICAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICB9XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gTmVpZ2hib3IgYm9yZGVyIHRyYWRlIHJvdXRlcyAoZmFpbnQgZGFzaGVkKSAmIGFjdGl2ZSBSYWlsL1RlbGVncmFwaCBsaW5rc1xuICAgIHRoaXMuZHJhd1JhaWxOZXR3b3JrKGN0eCwgc2ltKTtcblxuICAgIC8vIDYuIEFuaW1hdGVkIGV4cGFuZGluZyBpZGVvbG9naWNhbCByaXBwbGUgd2F2ZXNcbiAgICBmb3IgKGNvbnN0IHJwIG9mIHNpbS5yaXBwbGVzKSB7XG4gICAgICBjb25zdCBjb2wgPSBJREVPTE9HWV9DT0xPUlNbcnAuaWRlb2xvZ3ldO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocnAueCwgcnAueSwgTWF0aC5tYXgoMiwgcnAucmFkaXVzKSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gY29sLm1haW47XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBycC5hbHBoYSAqIDAuODU7XG4gICAgICBjdHgubGluZVdpZHRoID0gcnAuaW53YXJkID8gMy4yIDogMi42O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBTZWNvbmRhcnkgaW5uZXIgZWNobyByaW5nXG4gICAgICBpZiAoIXJwLmlud2FyZCAmJiBycC5yYWRpdXMgPiAyMCkge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocnAueCwgcnAueSwgcnAucmFkaXVzICogMC43MiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZ2xvYmFsQWxwaGEgPSBycC5hbHBoYSAqIDAuNDtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyA3LiBDYXBpdGFsICYgRGlzdHJpY3QgQmFkZ2VzXG4gICAgZm9yIChjb25zdCBkZWYgb2YgUkVHSU9OUykge1xuICAgICAgdGhpcy5kcmF3Q2FwaXRhbEJhZGdlKGN0eCwgc2ltLCBkZWYuaWQpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIHRyYWNlUG9seWdvbihjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgcHRzOiBWZWMyW10pOiB2b2lkIHtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgcHRzLmZvckVhY2goKHAsIGlkeCkgPT4ge1xuICAgICAgaWYgKGlkeCA9PT0gMCkgY3R4Lm1vdmVUbyhwLngsIHAueSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8ocC54LCBwLnkpO1xuICAgIH0pO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0F0bGFzRGVjb3IoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIC8vIFN1YnRsZSBvY2VhbiB0eXBvZ3JhcGh5XG4gICAgY3R4LmZvbnQgPSAnaXRhbGljIDE2cHggQXRsYXNTZXJpZiwgR2VvcmdpYSwgc2VyaWYnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg3MiwgNjIsIDQ4LCAwLjQ1KSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC5maWxsVGV4dCgnQVRMQU5USUMgT0NFQU4nLCAxMDUsIDMxMCk7XG4gICAgY3R4LmZpbGxUZXh0KCdOT1JUSCBTRUEnLCAzNDQsIDIxMik7XG4gICAgY3R4LmZpbGxUZXh0KCdNRURJVEVSUkFORUFOIFNFQScsIDM1NCwgNTIwKTtcblxuICAgIC8vIENsYXNzaWMgZW5ncmF2ZWQgY29tcGFzcyByb3NlIGluIGJvdHRvbS1sZWZ0IHNlYVxuICAgIGNvbnN0IGN4ID0gODY7XG4gICAgY29uc3QgY3kgPSAxMTI7XG4gICAgY29uc3QgciA9IDM0O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDkyLCA3NSwgNTUsIDAuNDUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIHIgKiAwLjc4LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IChpICogTWF0aC5QSSkgLyA0O1xuICAgICAgY29uc3QgbGVuID0gaSAlIDIgPT09IDAgPyByICogMC45MiA6IHIgKiAwLjY7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGN4LCBjeSk7XG4gICAgICBjdHgubGluZVRvKGN4ICsgTWF0aC5jb3MoYW5nKSAqIGxlbiwgY3kgKyBNYXRoLnNpbihhbmcpICogbGVuKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LmZvbnQgPSAnYm9sZCAxMXB4IEF0bGFzU2VyaWYsIEdlb3JnaWEsIHNlcmlmJztcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNzIsIDU2LCAzOCwgMC43MiknO1xuICAgIGN0eC5maWxsVGV4dCgnTicsIGN4LCBjeSAtIHIgLSA1KTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UmFpbE5ldHdvcmsoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHNpbTogQXRsYXNTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgY29uc3QgZHJhd24gPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgICBmb3IgKGNvbnN0IGRlZiBvZiBSRUdJT05TKSB7XG4gICAgICBjb25zdCBzdGF0ZSA9IHNpbS5yZWdpb25zW2RlZi5pZF07XG4gICAgICBmb3IgKGNvbnN0IG5JZCBvZiBzdGF0ZS5yYWlsTGlua3MpIHtcbiAgICAgICAgY29uc3QgcGFpcktleSA9IFtkZWYuaWQsIG5JZF0uc29ydCgpLmpvaW4oJy0nKTtcbiAgICAgICAgaWYgKGRyYXduLmhhcyhwYWlyS2V5KSkgY29udGludWU7XG4gICAgICAgIGRyYXduLmFkZChwYWlyS2V5KTtcblxuICAgICAgICBjb25zdCBhID0gZGVmLmNhcGl0YWxQb3M7XG4gICAgICAgIGNvbnN0IGIgPSBSRUdJT05fTUFQW25JZF0uY2FwaXRhbFBvcztcbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgLy8gV2FybSBicmFzcyB1bmRlci1nbG93XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIwMCwgMTM4LCAzMCwgMC4zNSknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gNjtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKGEueCwgYS55KTtcbiAgICAgICAgY3R4LmxpbmVUbyhiLngsIGIueSk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgICAvLyBDcmlzcCBkYXJrIGluayByYWlsd2F5IGxpbmUgd2l0aCBjcm9zc3RpZSBkYXNoZXNcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMzYjJjMWQnO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMi4yO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oYS54LCBhLnkpO1xuICAgICAgICBjdHgubGluZVRvKGIueCwgYi55KTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmFmM2U1JztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICAgICAgY3R4LnNldExpbmVEYXNoKFs1LCA1XSk7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyhhLngsIGEueSk7XG4gICAgICAgIGN0eC5saW5lVG8oYi54LCBiLnkpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRHJhdyBtb3ZpbmcgdGVsZWdyYXBoL3JhaWwgaWRlb2xvZ2ljYWwgcHVsc2VzXG4gICAgZm9yIChjb25zdCBwIG9mIHNpbS5yYWlsUHVsc2VzKSB7XG4gICAgICBjb25zdCBhID0gUkVHSU9OX01BUFtwLmZyb21dLmNhcGl0YWxQb3M7XG4gICAgICBjb25zdCBiID0gUkVHSU9OX01BUFtwLnRvXS5jYXBpdGFsUG9zO1xuICAgICAgY29uc3QgeCA9IGEueCArIChiLnggLSBhLngpICogcC5wcm9ncmVzcztcbiAgICAgIGNvbnN0IHkgPSBhLnkgKyAoYi55IC0gYS55KSAqIHAucHJvZ3Jlc3M7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IElERU9MT0dZX0NPTE9SU1twLmlkZW9sb2d5XS5tYWluO1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gSURFT0xPR1lfQ09MT1JTW3AuaWRlb2xvZ3ldLmdsb3c7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDEwO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyh4LCB5LCA0LjYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NhcGl0YWxCYWRnZShjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2ltOiBBdGxhc1NpbXVsYXRpb24sIGlkOiBSZWdpb25JZCk6IHZvaWQge1xuICAgIGNvbnN0IGRlZiA9IFJFR0lPTl9NQVBbaWRdO1xuICAgIGNvbnN0IHN0YXRlID0gc2ltLnJlZ2lvbnNbaWRdO1xuICAgIGNvbnN0IGNvbCA9IElERU9MT0dZX0NPTE9SU1tzdGF0ZS5kb21pbmFudF07XG4gICAgY29uc3QgeyB4LCB5IH0gPSBkZWYuY2FwaXRhbFBvcztcbiAgICBjb25zdCBpc1NlbGVjdGVkID0gc2ltLnNlbGVjdGVkUmVnaW9uID09PSBpZDtcblxuICAgIGN0eC5zYXZlKCk7XG5cbiAgICAvLyBBZ2l0YXRpb24gcHVsc2UgaGFsbyB3aGVuIHN0aXJyZWRcbiAgICBpZiAoc3RhdGUuYWdpdGF0aW9uID49IDQwKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiA0LjUgKyB4ICogMC4wMik7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHgsIHksIDEzICsgcHVsc2UgKiA2LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBjb2wubWFpbjtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuNCArIHB1bHNlICogMC4zO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICAgIH1cblxuICAgIC8vIENhcGl0YWwgY2lyY3VsYXIgbWVkYWxsaW9uXG4gICAgY29uc3QgcmFkaXVzID0gZGVmLmlzVGFyZ2V0Q2FwaXRhbCA/IDEwIDogODtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyh4LCB5LCByYWRpdXMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmYmY1ZTYnO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IGlzU2VsZWN0ZWQgPyAzIDogMi4yO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbC5tYWluO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIElubmVyIGlkZW9sb2dpY2FsIGNvcmUgb3Igc3RhciBmb3IgVGFyZ2V0IENhcGl0YWxzXG4gICAgY3R4LmZpbGxTdHlsZSA9IGNvbC5tYWluO1xuICAgIGlmIChkZWYuaXNUYXJnZXRDYXBpdGFsKSB7XG4gICAgICB0aGlzLmRyYXdTdGFyKGN0eCwgeCwgeSwgNSwgNS44LCAyLjcpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyh4LCB5LCA0LjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgLy8gU3RhdHVzIGljb24gcGlsbCBuZXh0IHRvIGNhcGl0YWwgKFJlZm9ybSBMb2NrZWQgc2hpZWxkIG9yIENyYWNrZG93biBzZWFsKVxuICAgIGlmIChzdGF0ZS5yZWZvcm1Mb2NrZWQpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzJiNmUzZic7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHggKyAxMiwgeSAtIDksIDYuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZic7XG4gICAgICBjdHguZm9udCA9ICdib2xkIDlweCBBdGxhc1VJLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsVGV4dCgnXHUyNzEzJywgeCArIDEyLCB5IC0gOC41KTtcbiAgICB9IGVsc2UgaWYgKHN0YXRlLmNyYWNrZG93blR1cm5zID4gMCkge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjNWI0YjdhJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoeCArIDEyLCB5IC0gOSwgNi41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmJztcbiAgICAgIGN0eC5mb250ID0gJ2JvbGQgOXB4IEF0bGFzVUksIHNhbnMtc2VyaWYnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY3R4LmZpbGxUZXh0KCchJywgeCArIDEyLCB5IC0gOC41KTtcbiAgICB9XG5cbiAgICAvLyBDbGVhbiBsZWdpYmxlIGNhcGl0YWwgYmFkZ2UgcGxhdGVcbiAgICBjb25zdCBsYWJlbFRleHQgPSBkZWYuY2FwaXRhbDtcbiAgICBjdHguZm9udCA9ICc3MDAgMTNweCBBdGxhc1NlcmlmLCBHZW9yZ2lhLCBzZXJpZic7XG4gICAgY29uc3QgdGV4dFcgPSBjdHgubWVhc3VyZVRleHQobGFiZWxUZXh0KS53aWR0aDtcbiAgICBjb25zdCBwYWRYID0gNztcbiAgICBjb25zdCBib3hXID0gdGV4dFcgKyBwYWRYICogMjtcbiAgICBjb25zdCBib3hIID0gMjA7XG4gICAgY29uc3QgYnggPSB4IC0gYm94VyAqIDAuNTtcbiAgICBjb25zdCBieSA9IHkgKyByYWRpdXMgKyA1O1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9IGlzU2VsZWN0ZWQgPyAnIzNkMmQxZScgOiAncmdiYSgyNTEsIDI0NSwgMjMwLCAwLjkyKSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gaXNTZWxlY3RlZCA/ICcjYzg4YTFlJyA6IGNvbC5tYWluO1xuICAgIGN0eC5saW5lV2lkdGggPSBpc1NlbGVjdGVkID8gMS44IDogMS4yO1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgYngsIGJ5LCBib3hXLCBib3hILCA2KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBpc1NlbGVjdGVkID8gJyNmYmY1ZTYnIDogJyMyYTIwMTcnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KGxhYmVsVGV4dCwgeCwgYnkgKyBib3hIICogMC41ICsgMC41KTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTdGFyKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICBzcGlrZXM6IG51bWJlcixcbiAgICBvdXRlclI6IG51bWJlcixcbiAgICBpbm5lclI6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBsZXQgcm90ID0gKE1hdGguUEkgLyAyKSAqIDM7XG4gICAgY29uc3Qgc3RlcCA9IE1hdGguUEkgLyBzcGlrZXM7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oY3gsIGN5IC0gb3V0ZXJSKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNwaWtlczsgaSsrKSB7XG4gICAgICBjdHgubGluZVRvKGN4ICsgTWF0aC5jb3Mocm90KSAqIG91dGVyUiwgY3kgKyBNYXRoLnNpbihyb3QpICogb3V0ZXJSKTtcbiAgICAgIHJvdCArPSBzdGVwO1xuICAgICAgY3R4LmxpbmVUbyhjeCArIE1hdGguY29zKHJvdCkgKiBpbm5lclIsIGN5ICsgTWF0aC5zaW4ocm90KSAqIGlubmVyUik7XG4gICAgICByb3QgKz0gc3RlcDtcbiAgICB9XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICB9XG5cbiAgcHJpdmF0ZSByb3VuZFJlY3QoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIHI6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh4ICsgciwgeSk7XG4gICAgY3R4LmxpbmVUbyh4ICsgdyAtIHIsIHkpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHggKyB3LCB5LCB4ICsgdywgeSArIHIpO1xuICAgIGN0eC5saW5lVG8oeCArIHcsIHkgKyBoIC0gcik7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHkgKyBoLCB4ICsgdyAtIHIsIHkgKyBoKTtcbiAgICBjdHgubGluZVRvKHggKyByLCB5ICsgaCk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCwgeSArIGgsIHgsIHkgKyBoIC0gcik7XG4gICAgY3R4LmxpbmVUbyh4LCB5ICsgcik7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCwgeSwgeCArIHIsIHkpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7XG4gIENSQUNLRE9XTl9QT1BVUCxcbiAgRU5EX1lFQVIsXG4gIEVSQVMsXG4gIFJFRk9STV9HT0FMX1RBUkdFVCxcbiAgU1RBUlRfWUVBUixcbiAgZ2V0RXJhRm9yWWVhcixcbn0gZnJvbSAnLi9kYXRhL2VyYXMnO1xuaW1wb3J0IHsgUkVHSU9OX01BUCwgUkVHSU9OUyB9IGZyb20gJy4vZGF0YS9yZWdpb25zJztcbmltcG9ydCB0eXBlIHtcbiAgR2FtZVNuYXBzaG90LFxuICBJZGVvbG9neSxcbiAgUG9wdXBEYXRhLFxuICBSYWlsUHVsc2UsXG4gIFJlZ2lvbklkLFxuICBSZWdpb25TdGF0ZSxcbiAgUmlwcGxlV2F2ZSxcbiAgU2NyZWVuTW9kZSxcbiAgVG9vbElkLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTaW1DYWxsYmFja3Mge1xuICBvblNmeD86IChcbiAgICBrZXk6ICdjbGljaycgfCAncmlwcGxlJyB8ICd0aWNrJyB8ICdjcmFja2Rvd24nIHwgJ3VubG9jaycgfCAndmljdG9yeScgfCAnZGVmZWF0J1xuICApID0+IHZvaWQ7XG4gIG9uVG9hc3Q/OiAobXNnOiBzdHJpbmcpID0+IHZvaWQ7XG4gIG9uU3RhdGVDaGFuZ2U/OiAoKSA9PiB2b2lkO1xufVxuXG5jb25zdCBZRUFSX0lOVEVSVkFMX1NFQyA9IDIuNDtcblxuZnVuY3Rpb24gY2xhbXAodjogbnVtYmVyLCBsbzogbnVtYmVyLCBoaTogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KGxvLCBNYXRoLm1pbihoaSwgdikpO1xufVxuXG5mdW5jdGlvbiBub3JtYWxpemVJZGVvbG9naWVzKHI6IFJlZ2lvblN0YXRlKTogdm9pZCB7XG4gIHIuY29uc2VydmF0aXZlID0gTWF0aC5tYXgoNCwgci5jb25zZXJ2YXRpdmUpO1xuICByLmxpYmVyYWwgPSBNYXRoLm1heCg0LCByLmxpYmVyYWwpO1xuICByLm5hdGlvbmFsaXN0ID0gTWF0aC5tYXgoNCwgci5uYXRpb25hbGlzdCk7XG4gIGNvbnN0IHN1bSA9IHIuY29uc2VydmF0aXZlICsgci5saWJlcmFsICsgci5uYXRpb25hbGlzdDtcbiAgci5jb25zZXJ2YXRpdmUgPSBNYXRoLnJvdW5kKChyLmNvbnNlcnZhdGl2ZSAvIHN1bSkgKiAxMDApO1xuICByLmxpYmVyYWwgPSBNYXRoLnJvdW5kKChyLmxpYmVyYWwgLyBzdW0pICogMTAwKTtcbiAgci5uYXRpb25hbGlzdCA9IE1hdGgubWF4KDQsIDEwMCAtIHIuY29uc2VydmF0aXZlIC0gci5saWJlcmFsKTtcblxuICBpZiAoci5saWJlcmFsID49IHIuY29uc2VydmF0aXZlICYmIHIubGliZXJhbCA+PSByLm5hdGlvbmFsaXN0KSB7XG4gICAgci5kb21pbmFudCA9ICdsaWJlcmFsJztcbiAgfSBlbHNlIGlmIChyLm5hdGlvbmFsaXN0ID49IHIuY29uc2VydmF0aXZlICYmIHIubmF0aW9uYWxpc3QgPj0gci5saWJlcmFsKSB7XG4gICAgci5kb21pbmFudCA9ICduYXRpb25hbGlzdCc7XG4gIH0gZWxzZSB7XG4gICAgci5kb21pbmFudCA9ICdjb25zZXJ2YXRpdmUnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBBdGxhc1NpbXVsYXRpb24ge1xuICBzY3JlZW46IFNjcmVlbk1vZGUgPSAndGl0bGUnO1xuICB5ZWFyID0gU1RBUlRfWUVBUjtcbiAgcGxheWluZyA9IGZhbHNlO1xuICBpbmZsdWVuY2UgPSA0O1xuICByZWFkb25seSBtYXhJbmZsdWVuY2UgPSA2O1xuICByZWZvcm1Hb2FsWWVhcnMgPSAwO1xuICBzZWxlY3RlZFJlZ2lvbjogUmVnaW9uSWQgfCBudWxsID0gbnVsbDtcbiAgdHV0b3JpYWxTdGVwID0gMDsgLy8gMDogY2xpY2sgcmVnaW9uLCAxOiBkZXBsb3kgdG9vbCwgMjogYWR2YW5jZSB0aW1lbGluZSwgMzogZG9uZVxuICBvdXRjb21lOiAnbm9uZScgfCAndmljdG9yeScgfCAnZGVmZWF0JyA9ICdub25lJztcbiAgb3V0Y29tZVRpdGxlID0gJyc7XG4gIG91dGNvbWVSZWZsZWN0aW9uID0gJyc7XG4gIGFjdGl2ZVBvcHVwOiBQb3B1cERhdGEgfCBudWxsID0gbnVsbDtcblxuICByZWdpb25zOiBSZWNvcmQ8UmVnaW9uSWQsIFJlZ2lvblN0YXRlPjtcbiAgcmlwcGxlczogUmlwcGxlV2F2ZVtdID0gW107XG4gIHJhaWxQdWxzZXM6IFJhaWxQdWxzZVtdID0gW107XG5cbiAgcHJpdmF0ZSBuZXh0UmlwcGxlSWQgPSAxO1xuICBwcml2YXRlIHllYXJUaW1lciA9IDA7XG4gIHByaXZhdGUgdGl0bGVBbWJpZW50VGltZXIgPSAwO1xuICBwcml2YXRlIHNpbVRpbWUgPSAwO1xuICBwcml2YXRlIHNob3duRXJhcyA9IG5ldyBTZXQ8c3RyaW5nPihbJ3ZpZW5uYSddKTtcbiAgcHJpdmF0ZSBzaG93bkNyYWNrZG93blBvcHVwID0gZmFsc2U7XG4gIHByaXZhdGUgY2FsbGJhY2tzOiBTaW1DYWxsYmFja3M7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBTaW1DYWxsYmFja3MgPSB7fSkge1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuICAgIHRoaXMucmVnaW9ucyA9IHRoaXMuY3JlYXRlSW5pdGlhbFJlZ2lvbnMoKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSW5pdGlhbFJlZ2lvbnMoKTogUmVjb3JkPFJlZ2lvbklkLCBSZWdpb25TdGF0ZT4ge1xuICAgIGNvbnN0IG1hcCA9IHt9IGFzIFJlY29yZDxSZWdpb25JZCwgUmVnaW9uU3RhdGU+O1xuICAgIGZvciAoY29uc3QgZGVmIG9mIFJFR0lPTlMpIHtcbiAgICAgIGNvbnN0IHN0YXRlOiBSZWdpb25TdGF0ZSA9IHtcbiAgICAgICAgaWQ6IGRlZi5pZCxcbiAgICAgICAgY29uc2VydmF0aXZlOiBkZWYuaW5pdGlhbC5jb25zZXJ2YXRpdmUsXG4gICAgICAgIGxpYmVyYWw6IGRlZi5pbml0aWFsLmxpYmVyYWwsXG4gICAgICAgIG5hdGlvbmFsaXN0OiBkZWYuaW5pdGlhbC5uYXRpb25hbGlzdCxcbiAgICAgICAgZG9taW5hbnQ6ICdjb25zZXJ2YXRpdmUnLFxuICAgICAgICBhZ2l0YXRpb246IGRlZi5pZCA9PT0gJ3BhcmlzJyA/IDI4IDogMTQsXG4gICAgICAgIGZyZWVkb206IGRlZi5pbml0aWFsLmZyZWVkb20sXG4gICAgICAgIGVjb25vbXk6IGRlZi5pbml0aWFsLmVjb25vbXksXG4gICAgICAgIHJlZm9ybUxvY2tlZDogZmFsc2UsXG4gICAgICAgIGNyYWNrZG93blR1cm5zOiAwLFxuICAgICAgICBjcmFja2Rvd25Db3VudDogMCxcbiAgICAgICAgcmVmb3JtWWVhcnM6IDAsXG4gICAgICAgIHJhaWxMaW5rczogW10sXG4gICAgICAgIGxhc3RTdXJnZUF0OiAtMTAsXG4gICAgICB9O1xuICAgICAgbm9ybWFsaXplSWRlb2xvZ2llcyhzdGF0ZSk7XG4gICAgICBtYXBbZGVmLmlkXSA9IHN0YXRlO1xuICAgIH1cbiAgICByZXR1cm4gbWFwO1xuICB9XG5cbiAgcmVzZXQoc3RhcnRJbW1lZGlhdGVseSA9IHRydWUpOiB2b2lkIHtcbiAgICB0aGlzLnllYXIgPSBTVEFSVF9ZRUFSO1xuICAgIHRoaXMucGxheWluZyA9IGZhbHNlO1xuICAgIHRoaXMuaW5mbHVlbmNlID0gNDtcbiAgICB0aGlzLnJlZm9ybUdvYWxZZWFycyA9IDA7XG4gICAgdGhpcy5zZWxlY3RlZFJlZ2lvbiA9IG51bGw7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAwO1xuICAgIHRoaXMub3V0Y29tZSA9ICdub25lJztcbiAgICB0aGlzLm91dGNvbWVUaXRsZSA9ICcnO1xuICAgIHRoaXMub3V0Y29tZVJlZmxlY3Rpb24gPSAnJztcbiAgICB0aGlzLmFjdGl2ZVBvcHVwID0gbnVsbDtcbiAgICB0aGlzLnllYXJUaW1lciA9IDA7XG4gICAgdGhpcy5zaG93bkVyYXMgPSBuZXcgU2V0PHN0cmluZz4oWyd2aWVubmEnXSk7XG4gICAgdGhpcy5zaG93bkNyYWNrZG93blBvcHVwID0gZmFsc2U7XG4gICAgdGhpcy5yZWdpb25zID0gdGhpcy5jcmVhdGVJbml0aWFsUmVnaW9ucygpO1xuICAgIHRoaXMucmlwcGxlcyA9IFtdO1xuICAgIHRoaXMucmFpbFB1bHNlcyA9IFtdO1xuICAgIHRoaXMuc2NyZWVuID0gc3RhcnRJbW1lZGlhdGVseSA/ICdwbGF5aW5nJyA6ICd0aXRsZSc7XG4gICAgdGhpcy5zcGF3blJpcHBsZSgncGFyaXMnLCAnbGliZXJhbCcsIDExMCk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25TdGF0ZUNoYW5nZT8uKCk7XG4gIH1cblxuICBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5yZXNldCh0cnVlKTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblNmeD8uKCd1bmxvY2snKTtcbiAgfVxuXG4gIGdldFVubG9ja2VkVG9vbHMoKTogUmVjb3JkPFRvb2xJZCwgYm9vbGVhbj4ge1xuICAgIHJldHVybiB7XG4gICAgICBwcmVzczogdHJ1ZSxcbiAgICAgIHJhbGx5OiB0cnVlLFxuICAgICAgcmFpbDogdGhpcy55ZWFyID49IDE4MzAsXG4gICAgICBjb252ZW50aW9uOiB0aGlzLnllYXIgPj0gMTg0OCxcbiAgICB9O1xuICB9XG5cbiAgc2VsZWN0UmVnaW9uKGlkOiBSZWdpb25JZCB8IG51bGwpOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdGVkUmVnaW9uID0gaWQ7XG4gICAgaWYgKGlkKSB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblNmeD8uKCdjbGljaycpO1xuICAgICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAwICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAxO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXRlQ2hhbmdlPy4oKTtcbiAgfVxuXG4gIHNraXBUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDM7XG4gICAgdGhpcy5jYWxsYmFja3Mub25TZng/LignY2xpY2snKTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXRlQ2hhbmdlPy4oKTtcbiAgfVxuXG4gIGRpc21pc3NQb3B1cCgpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZVBvcHVwID0gbnVsbDtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblNmeD8uKCdjbGljaycpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhdGVDaGFuZ2U/LigpO1xuICB9XG5cbiAgdG9nZ2xlUGxheSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmFjdGl2ZVBvcHVwKSByZXR1cm47XG4gICAgdGhpcy5wbGF5aW5nID0gIXRoaXMucGxheWluZztcbiAgICB0aGlzLmNhbGxiYWNrcy5vblNmeD8uKCdjbGljaycpO1xuICAgIGlmICh0aGlzLnBsYXlpbmcgJiYgdGhpcy50dXRvcmlhbFN0ZXAgPT09IDIpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMztcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVG9hc3Q/LignVHV0b3JpYWwgY29tcGxldGUhIEd1aWRlIEV1cm9wZSB0b3dhcmQgcmVmb3JtIHRocm91Z2ggMTg3MS4nKTtcbiAgICB9XG4gICAgdGhpcy5jYWxsYmFja3Mub25TdGF0ZUNoYW5nZT8uKCk7XG4gIH1cblxuICBzZXRQbGF5aW5nKHZhbHVlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5aW5nID0gdmFsdWU7XG4gICAgdGhpcy5jYWxsYmFja3Mub25TdGF0ZUNoYW5nZT8uKCk7XG4gIH1cblxuICBnZXROZXh0VW5saW5rZWROZWlnaGJvcihyZWdpb25JZDogUmVnaW9uSWQpOiBSZWdpb25JZCB8IG51bGwge1xuICAgIGNvbnN0IGRlZiA9IFJFR0lPTl9NQVBbcmVnaW9uSWRdO1xuICAgIGNvbnN0IHN0YXRlID0gdGhpcy5yZWdpb25zW3JlZ2lvbklkXTtcbiAgICBsZXQgYmVzdDogUmVnaW9uSWQgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSBJbmZpbml0eTtcbiAgICBmb3IgKGNvbnN0IG5JZCBvZiBkZWYubmVpZ2hib3JzKSB7XG4gICAgICBpZiAoc3RhdGUucmFpbExpbmtzLmluY2x1ZGVzKG5JZCkpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgbkRlZiA9IFJFR0lPTl9NQVBbbklkXTtcbiAgICAgIGNvbnN0IGR4ID0gbkRlZi5jYXBpdGFsUG9zLnggLSBkZWYuY2FwaXRhbFBvcy54O1xuICAgICAgY29uc3QgZHkgPSBuRGVmLmNhcGl0YWxQb3MueSAtIGRlZi5jYXBpdGFsUG9zLnk7XG4gICAgICBjb25zdCBkID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgaWYgKGQgPCBiZXN0RGlzdCkge1xuICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgIGJlc3QgPSBuSWQ7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0O1xuICB9XG5cbiAgZGVwbG95VG9vbChyZWdpb25JZDogUmVnaW9uSWQsIHRvb2xJZDogVG9vbElkKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5hY3RpdmVQb3B1cCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHVubG9ja2VkID0gdGhpcy5nZXRVbmxvY2tlZFRvb2xzKCk7XG4gICAgaWYgKCF1bmxvY2tlZFt0b29sSWRdKSByZXR1cm4gZmFsc2U7XG5cbiAgICBjb25zdCByID0gdGhpcy5yZWdpb25zW3JlZ2lvbklkXTtcbiAgICBjb25zdCBkZWYgPSBSRUdJT05fTUFQW3JlZ2lvbklkXTtcbiAgICBjb25zdCBjb3N0czogUmVjb3JkPFRvb2xJZCwgbnVtYmVyPiA9IHtcbiAgICAgIHByZXNzOiAxLFxuICAgICAgcmFsbHk6IDEsXG4gICAgICByYWlsOiAyLFxuICAgICAgY29udmVudGlvbjogMixcbiAgICB9O1xuICAgIGNvbnN0IGNvc3QgPSBjb3N0c1t0b29sSWRdO1xuICAgIGlmICh0aGlzLmluZmx1ZW5jZSA8IGNvc3QpIHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVG9hc3Q/LignTm90IGVub3VnaCBJbmZsdWVuY2UuIEFkdmFuY2UgdGhlIHRpbWVsaW5lICgrMSBZcikgdG8gZWFybiBtb3JlLicpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIGlmICh0b29sSWQgPT09ICdwcmVzcycpIHtcbiAgICAgIHRoaXMuaW5mbHVlbmNlIC09IGNvc3Q7XG4gICAgICBjb25zdCBjcmFja2Rvd25Nb2QgPSByLmNyYWNrZG93blR1cm5zID4gMCA/IDAuNzIgOiAxO1xuICAgICAgci5saWJlcmFsICs9IE1hdGgucm91bmQoMTggKiBjcmFja2Rvd25Nb2QpO1xuICAgICAgci5uYXRpb25hbGlzdCArPSBNYXRoLnJvdW5kKDUgKiBjcmFja2Rvd25Nb2QpO1xuICAgICAgci5jb25zZXJ2YXRpdmUgLT0gTWF0aC5yb3VuZCgxNCAqIGNyYWNrZG93bk1vZCk7XG4gICAgICByLmFnaXRhdGlvbiA9IGNsYW1wKHIuYWdpdGF0aW9uICsgMjIsIDAsIDEwMCk7XG4gICAgICByLmZyZWVkb20gPSBjbGFtcChyLmZyZWVkb20gKyA1LCAwLCAxMDApO1xuICAgICAgci5sYXN0U3VyZ2VBdCA9IHRoaXMuc2ltVGltZTtcbiAgICAgIG5vcm1hbGl6ZUlkZW9sb2dpZXMocik7XG4gICAgICB0aGlzLnNwYXduUmlwcGxlKHJlZ2lvbklkLCAnbGliZXJhbCcsIDE1NSk7XG4gICAgICB0aGlzLnNwcmVhZFRvTmVpZ2hib3JzKHJlZ2lvbklkLCAnbGliZXJhbCcsIDkpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TZng/LigncmlwcGxlJyk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblRvYXN0Py4oYFByaW50aW5nIFByZXNzIGRpc3RyaWJ1dGVkIHJlZm9ybSBwYW1waGxldHMgZnJvbSAke2RlZi5jYXBpdGFsfSFgKTtcbiAgICB9IGVsc2UgaWYgKHRvb2xJZCA9PT0gJ3JhbGx5Jykge1xuICAgICAgdGhpcy5pbmZsdWVuY2UgLT0gY29zdDtcbiAgICAgIGNvbnN0IHVuaWZpY2F0aW9uQm9udXMgPVxuICAgICAgICB0aGlzLnllYXIgPj0gMTg1OSAmJiAocmVnaW9uSWQgPT09ICdpdGFseScgfHwgcmVnaW9uSWQgPT09ICdiZXJsaW4nIHx8IHJlZ2lvbklkID09PSAnZnJhbmtmdXJ0JylcbiAgICAgICAgICA/IDEuMzVcbiAgICAgICAgICA6IDE7XG4gICAgICByLm5hdGlvbmFsaXN0ICs9IE1hdGgucm91bmQoMTkgKiB1bmlmaWNhdGlvbkJvbnVzKTtcbiAgICAgIHIubGliZXJhbCArPSA1O1xuICAgICAgci5jb25zZXJ2YXRpdmUgLT0gTWF0aC5yb3VuZCgxNSAqIHVuaWZpY2F0aW9uQm9udXMpO1xuICAgICAgci5hZ2l0YXRpb24gPSBjbGFtcChyLmFnaXRhdGlvbiArIDI0LCAwLCAxMDApO1xuICAgICAgci5sYXN0U3VyZ2VBdCA9IHRoaXMuc2ltVGltZTtcbiAgICAgIG5vcm1hbGl6ZUlkZW9sb2dpZXMocik7XG4gICAgICB0aGlzLnNwYXduUmlwcGxlKHJlZ2lvbklkLCAnbmF0aW9uYWxpc3QnLCAxNjApO1xuICAgICAgdGhpcy5zcHJlYWRUb05laWdoYm9ycyhyZWdpb25JZCwgJ25hdGlvbmFsaXN0JywgOSk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblNmeD8uKCdyaXBwbGUnKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVG9hc3Q/LihgQ2l2aWMgQ29hbGl0aW9uIHJhbGxpZWQgbmF0aW9uYWwgdW5pdHkgaW4gJHtkZWYubmFtZX0hYCk7XG4gICAgfSBlbHNlIGlmICh0b29sSWQgPT09ICdyYWlsJykge1xuICAgICAgY29uc3QgdGFyZ2V0TmVpZ2hib3IgPSB0aGlzLmdldE5leHRVbmxpbmtlZE5laWdoYm9yKHJlZ2lvbklkKTtcbiAgICAgIGlmICghdGFyZ2V0TmVpZ2hib3IpIHtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25Ub2FzdD8uKGAke2RlZi5jYXBpdGFsfSBpcyBhbHJlYWR5IGxpbmtlZCBieSByYWlsIHRvIGFsbCBuZWlnaGJvcnMuYCk7XG4gICAgICAgIHJldHVybiBmYWxzZTtcbiAgICAgIH1cbiAgICAgIHRoaXMuaW5mbHVlbmNlIC09IGNvc3Q7XG4gICAgICByLnJhaWxMaW5rcy5wdXNoKHRhcmdldE5laWdoYm9yKTtcbiAgICAgIHRoaXMucmVnaW9uc1t0YXJnZXROZWlnaGJvcl0ucmFpbExpbmtzLnB1c2gocmVnaW9uSWQpO1xuICAgICAgci5lY29ub215ID0gY2xhbXAoci5lY29ub215ICsgOSwgMCwgMTAwKTtcbiAgICAgIHRoaXMucmVnaW9uc1t0YXJnZXROZWlnaGJvcl0uZWNvbm9teSA9IGNsYW1wKHRoaXMucmVnaW9uc1t0YXJnZXROZWlnaGJvcl0uZWNvbm9teSArIDgsIDAsIDEwMCk7XG4gICAgICByLmxpYmVyYWwgKz0gNjtcbiAgICAgIHRoaXMucmVnaW9uc1t0YXJnZXROZWlnaGJvcl0ubGliZXJhbCArPSA2O1xuICAgICAgbm9ybWFsaXplSWRlb2xvZ2llcyhyKTtcbiAgICAgIG5vcm1hbGl6ZUlkZW9sb2dpZXModGhpcy5yZWdpb25zW3RhcmdldE5laWdoYm9yXSk7XG4gICAgICB0aGlzLnNwYXduUmFpbFB1bHNlKHJlZ2lvbklkLCB0YXJnZXROZWlnaGJvciwgJ2xpYmVyYWwnKTtcbiAgICAgIHRoaXMuc3Bhd25SaXBwbGUocmVnaW9uSWQsICdsaWJlcmFsJywgMTIwKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2Z4Py4oJ3VubG9jaycpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Ub2FzdD8uKFxuICAgICAgICBgUmFpbCAmIFRlbGVncmFwaCBsaW5rZWQgJHtkZWYuY2FwaXRhbH0gdG8gJHtSRUdJT05fTUFQW3RhcmdldE5laWdoYm9yXS5jYXBpdGFsfSFgXG4gICAgICApO1xuICAgIH0gZWxzZSBpZiAodG9vbElkID09PSAnY29udmVudGlvbicpIHtcbiAgICAgIGlmIChyLnJlZm9ybUxvY2tlZCkge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblRvYXN0Py4oYCR7ZGVmLmNhcGl0YWx9IGFscmVhZHkgaGFzIGEgQ29uc3RpdHV0aW9uYWwgQ29udmVudGlvbiBhY3RpdmUuYCk7XG4gICAgICAgIHJldHVybiBmYWxzZTtcbiAgICAgIH1cbiAgICAgIGlmIChyLmxpYmVyYWwgKyByLm5hdGlvbmFsaXN0IDwgNDUpIHtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25Ub2FzdD8uKCdOZWVkIGF0IGxlYXN0IDQ1JSBjb21iaW5lZCBMaWJlcmFsICsgTmF0aW9uYWxpc3Qgc3VwcG9ydCBmaXJzdC4nKTtcbiAgICAgICAgcmV0dXJuIGZhbHNlO1xuICAgICAgfVxuICAgICAgdGhpcy5pbmZsdWVuY2UgLT0gY29zdDtcbiAgICAgIHIucmVmb3JtTG9ja2VkID0gdHJ1ZTtcbiAgICAgIHIuY3JhY2tkb3duVHVybnMgPSAwO1xuICAgICAgci5mcmVlZG9tID0gY2xhbXAoci5mcmVlZG9tICsgMTQsIDAsIDEwMCk7XG4gICAgICByLmVjb25vbXkgPSBjbGFtcChyLmVjb25vbXkgKyA2LCAwLCAxMDApO1xuICAgICAgci5saWJlcmFsICs9IDEwO1xuICAgICAgci5uYXRpb25hbGlzdCArPSA2O1xuICAgICAgbm9ybWFsaXplSWRlb2xvZ2llcyhyKTtcbiAgICAgIGNvbnN0IHdhdmVUeXBlOiBJZGVvbG9neSA9IHIubmF0aW9uYWxpc3QgPiByLmxpYmVyYWwgPyAnbmF0aW9uYWxpc3QnIDogJ2xpYmVyYWwnO1xuICAgICAgdGhpcy5zcGF3blJpcHBsZShyZWdpb25JZCwgd2F2ZVR5cGUsIDE4NSk7XG4gICAgICB0aGlzLnNwcmVhZFRvTmVpZ2hib3JzKHJlZ2lvbklkLCB3YXZlVHlwZSwgMTIpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TZng/LigndW5sb2NrJyk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblRvYXN0Py4oYENvbnN0aXR1dGlvbmFsIENvbnZlbnRpb24gcmF0aWZpZWQgaW4gJHtkZWYuY2FwaXRhbH0hYCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAxKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDI7XG4gICAgfVxuXG4gICAgdGhpcy5jYWxsYmFja3Mub25TdGF0ZUNoYW5nZT8uKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIHNwcmVhZFRvTmVpZ2hib3JzKHNvdXJjZUlkOiBSZWdpb25JZCwgaWRlb2xvZ3k6IElkZW9sb2d5LCBiYXNlU3RyZW5ndGg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNvdXJjZSA9IHRoaXMucmVnaW9uc1tzb3VyY2VJZF07XG4gICAgY29uc3QgZGVmID0gUkVHSU9OX01BUFtzb3VyY2VJZF07XG4gICAgZm9yIChjb25zdCBuSWQgb2YgZGVmLm5laWdoYm9ycykge1xuICAgICAgY29uc3QgbiA9IHRoaXMucmVnaW9uc1tuSWRdO1xuICAgICAgY29uc3QgaGFzUmFpbCA9IHNvdXJjZS5yYWlsTGlua3MuaW5jbHVkZXMobklkKTtcbiAgICAgIGNvbnN0IG11bHQgPSBoYXNSYWlsID8gMS42IDogMS4wO1xuICAgICAgY29uc3QgZGVsdGEgPSBNYXRoLnJvdW5kKGJhc2VTdHJlbmd0aCAqIG11bHQpO1xuICAgICAgaWYgKGlkZW9sb2d5ID09PSAnbGliZXJhbCcpIHtcbiAgICAgICAgbi5saWJlcmFsICs9IGRlbHRhO1xuICAgICAgICBuLmNvbnNlcnZhdGl2ZSAtPSBNYXRoLnJvdW5kKGRlbHRhICogMC43KTtcbiAgICAgIH0gZWxzZSBpZiAoaWRlb2xvZ3kgPT09ICduYXRpb25hbGlzdCcpIHtcbiAgICAgICAgbi5uYXRpb25hbGlzdCArPSBkZWx0YTtcbiAgICAgICAgbi5jb25zZXJ2YXRpdmUgLT0gTWF0aC5yb3VuZChkZWx0YSAqIDAuNyk7XG4gICAgICB9XG4gICAgICBuLmFnaXRhdGlvbiA9IGNsYW1wKG4uYWdpdGF0aW9uICsgTWF0aC5yb3VuZCgxNCAqIG11bHQpLCAwLCAxMDApO1xuICAgICAgbm9ybWFsaXplSWRlb2xvZ2llcyhuKTtcbiAgICAgIGlmIChoYXNSYWlsKSB7XG4gICAgICAgIHRoaXMuc3Bhd25SYWlsUHVsc2Uoc291cmNlSWQsIG5JZCwgaWRlb2xvZ3kpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHNwYXduUmlwcGxlKHJlZ2lvbklkOiBSZWdpb25JZCwgaWRlb2xvZ3k6IElkZW9sb2d5LCBtYXhSYWRpdXMgPSAxNTAsIGlud2FyZCA9IGZhbHNlKTogdm9pZCB7XG4gICAgY29uc3QgcG9zID0gUkVHSU9OX01BUFtyZWdpb25JZF0uY2FwaXRhbFBvcztcbiAgICB0aGlzLnJpcHBsZXMucHVzaCh7XG4gICAgICBpZDogdGhpcy5uZXh0UmlwcGxlSWQrKyxcbiAgICAgIHg6IHBvcy54LFxuICAgICAgeTogcG9zLnksXG4gICAgICBpZGVvbG9neSxcbiAgICAgIHJhZGl1czogaW53YXJkID8gbWF4UmFkaXVzICogMC43NSA6IDE0LFxuICAgICAgbWF4UmFkaXVzLFxuICAgICAgYWxwaGE6IDAuOSxcbiAgICAgIGlud2FyZCxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25SYWlsUHVsc2UoZnJvbTogUmVnaW9uSWQsIHRvOiBSZWdpb25JZCwgaWRlb2xvZ3k6IElkZW9sb2d5KTogdm9pZCB7XG4gICAgdGhpcy5yYWlsUHVsc2VzLnB1c2goeyBmcm9tLCB0bywgcHJvZ3Jlc3M6IDAsIGlkZW9sb2d5IH0pO1xuICB9XG5cbiAgc3RlcFllYXIoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5hY3RpdmVQb3B1cCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMikge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAzO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Ub2FzdD8uKCdHcmVhdCEgS2VlcCBzcHJlYWRpbmcgcmVmb3JtIGFuZCB3YXRjaCBmb3IgZXJhIG1pbGVzdG9uZXMuJyk7XG4gICAgfVxuXG4gICAgdGhpcy55ZWFyICs9IDE7XG4gICAgdGhpcy55ZWFyVGltZXIgPSAwO1xuICAgIHRoaXMuaW5mbHVlbmNlID0gTWF0aC5taW4odGhpcy5tYXhJbmZsdWVuY2UsIHRoaXMuaW5mbHVlbmNlICsgMik7XG4gICAgdGhpcy5jYWxsYmFja3Mub25TZng/LigndGljaycpO1xuXG4gICAgLy8gMS4gQ2hlY2sgaGlzdG9yaWNhbCBlcmEgbWlsZXN0b25lcyAmIHNjcmlwdGVkIHN1cmdlc1xuICAgIHRoaXMucHJvY2Vzc0VyYU1pbGVzdG9uZXMoKTtcblxuICAgIC8vIDIuIFBhc3NpdmUgc3ByZWFkIGZyb20gaGlnaC1hZ2l0YXRpb24gLyByZWZvcm1lZCByZWdpb25zICsgY3JhY2tkb3duIHBlbmFsdGllc1xuICAgIGNvbnN0IG5laWdoYm9yQm9vc3RzOiBSZWNvcmQ8UmVnaW9uSWQsIHsgbGliOiBudW1iZXI7IG5hdDogbnVtYmVyOyBhZ2l0OiBudW1iZXIgfT4gPSB7XG4gICAgICBwYXJpczogeyBsaWI6IDAsIG5hdDogMCwgYWdpdDogMCB9LFxuICAgICAgbG9uZG9uOiB7IGxpYjogMCwgbmF0OiAwLCBhZ2l0OiAwIH0sXG4gICAgICBmcmFua2Z1cnQ6IHsgbGliOiAwLCBuYXQ6IDAsIGFnaXQ6IDAgfSxcbiAgICAgIGJlcmxpbjogeyBsaWI6IDAsIG5hdDogMCwgYWdpdDogMCB9LFxuICAgICAgdmllbm5hOiB7IGxpYjogMCwgbmF0OiAwLCBhZ2l0OiAwIH0sXG4gICAgICBidWRhcGVzdDogeyBsaWI6IDAsIG5hdDogMCwgYWdpdDogMCB9LFxuICAgICAgaXRhbHk6IHsgbGliOiAwLCBuYXQ6IDAsIGFnaXQ6IDAgfSxcbiAgICAgIHN0cGV0ZXJzYnVyZzogeyBsaWI6IDAsIG5hdDogMCwgYWdpdDogMCB9LFxuICAgIH07XG5cbiAgICBmb3IgKGNvbnN0IGRlZiBvZiBSRUdJT05TKSB7XG4gICAgICBjb25zdCByID0gdGhpcy5yZWdpb25zW2RlZi5pZF07XG5cbiAgICAgIC8vIEFjdGl2ZSBjcmFja2Rvd24gaW5mbGljdHMgbG9uZy10ZXJtIEZyZWVkb20gJiBFY29ub215IHBlbmFsdGllc1xuICAgICAgaWYgKHIuY3JhY2tkb3duVHVybnMgPiAwKSB7XG4gICAgICAgIHIuY3JhY2tkb3duVHVybnMgLT0gMTtcbiAgICAgICAgci5mcmVlZG9tID0gY2xhbXAoci5mcmVlZG9tIC0gNSwgOCwgMTAwKTtcbiAgICAgICAgci5lY29ub215ID0gY2xhbXAoci5lY29ub215IC0gNCwgMTAsIDEwMCk7XG4gICAgICAgIHIuY29uc2VydmF0aXZlICs9IDQ7XG4gICAgICAgIHIuYWdpdGF0aW9uID0gY2xhbXAoci5hZ2l0YXRpb24gLSAxMCwgMCwgMTAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEdlbnRsZSByZWNvdmVyeSB3aGVuIG5vdCBzdXBwcmVzc2VkXG4gICAgICAgIGlmIChyLmRvbWluYW50ICE9PSAnY29uc2VydmF0aXZlJykge1xuICAgICAgICAgIHIuZnJlZWRvbSA9IGNsYW1wKHIuZnJlZWRvbSArIDIsIDAsIDEwMCk7XG4gICAgICAgICAgci5lY29ub215ID0gY2xhbXAoci5lY29ub215ICsgMS41LCAwLCAxMDApO1xuICAgICAgICAgIHIucmVmb3JtWWVhcnMgKz0gMTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByLmZyZWVkb20gPSBjbGFtcChyLmZyZWVkb20gLSAwLjUsIDEwLCAxMDApO1xuICAgICAgICB9XG4gICAgICAgIC8vIFJhaWwgbGlua3MgZ3JvdyBlY29ub215IG9yZ2FuaWNhbGx5XG4gICAgICAgIGlmIChyLnJhaWxMaW5rcy5sZW5ndGggPiAwKSB7XG4gICAgICAgICAgci5lY29ub215ID0gY2xhbXAoci5lY29ub215ICsgci5yYWlsTGlua3MubGVuZ3RoICogMS4yLCAwLCAxMDApO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIExvY2tlZCBjb25zdGl0dXRpb25hbCBjb252ZW50aW9ucyByZXNpc3QgY29uc2VydmF0aXZlIGRyaWZ0XG4gICAgICBpZiAoci5yZWZvcm1Mb2NrZWQpIHtcbiAgICAgICAgci5jb25zZXJ2YXRpdmUgPSBNYXRoLm1heCg4LCByLmNvbnNlcnZhdGl2ZSAtIDMpO1xuICAgICAgICByLmZyZWVkb20gPSBjbGFtcChyLmZyZWVkb20gKyAxLjUsIDAsIDEwMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIE5hdHVyYWwgcmlwcGxlIHNwaWxsb3ZlciB0byBuZWlnaGJvcnMgd2hlbiBhZ2l0YXRpb24gaXMgaGlnaCBvciByZWdpb24gaXMgcmVmb3JtZWRcbiAgICAgIGlmIChyLmRvbWluYW50ICE9PSAnY29uc2VydmF0aXZlJyAmJiByLmFnaXRhdGlvbiA+PSAyOCkge1xuICAgICAgICBmb3IgKGNvbnN0IG5JZCBvZiBkZWYubmVpZ2hib3JzKSB7XG4gICAgICAgICAgY29uc3QgaGFzUmFpbCA9IHIucmFpbExpbmtzLmluY2x1ZGVzKG5JZCk7XG4gICAgICAgICAgY29uc3QgcmF0ZSA9IGhhc1JhaWwgPyA0LjUgOiAyLjU7XG4gICAgICAgICAgaWYgKHIuZG9taW5hbnQgPT09ICdsaWJlcmFsJykgbmVpZ2hib3JCb29zdHNbbklkXS5saWIgKz0gcmF0ZTtcbiAgICAgICAgICBlbHNlIG5laWdoYm9yQm9vc3RzW25JZF0ubmF0ICs9IHJhdGU7XG4gICAgICAgICAgbmVpZ2hib3JCb29zdHNbbklkXS5hZ2l0ICs9IGhhc1JhaWwgPyA4IDogNDtcbiAgICAgICAgICBpZiAoaGFzUmFpbCkge1xuICAgICAgICAgICAgdGhpcy5zcGF3blJhaWxQdWxzZShkZWYuaWQsIG5JZCwgci5kb21pbmFudCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEFnaXRhdGlvbiBjb29scyBzbGlnaHRseSBlYWNoIHllYXJcbiAgICAgIHIuYWdpdGF0aW9uID0gY2xhbXAoci5hZ2l0YXRpb24gLSA1LCA2LCAxMDApO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgZGVmIG9mIFJFR0lPTlMpIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLnJlZ2lvbnNbZGVmLmlkXTtcbiAgICAgIGNvbnN0IGIgPSBuZWlnaGJvckJvb3N0c1tkZWYuaWRdO1xuICAgICAgci5saWJlcmFsICs9IGIubGliO1xuICAgICAgci5uYXRpb25hbGlzdCArPSBiLm5hdDtcbiAgICAgIHIuYWdpdGF0aW9uID0gY2xhbXAoci5hZ2l0YXRpb24gKyBiLmFnaXQsIDAsIDEwMCk7XG4gICAgICBub3JtYWxpemVJZGVvbG9naWVzKHIpO1xuICAgIH1cblxuICAgIC8vIDMuIEFJIE1vbmFyY2h5IENvdW50ZXItUHJlc3N1cmUgKENvbnNlcnZhdGl2ZSBDcmFja2Rvd24pXG4gICAgdGhpcy5wcm9jZXNzQ29uc2VydmF0aXZlQUkoKTtcblxuICAgIC8vIDQuIENoZWNrIFJlZm9ybSBHb2FsIGNvdW50ZXIgKDQrIHRhcmdldCBjYXBpdGFscyByZWZvcm1lZClcbiAgICBjb25zdCByZWZvcm1lZFRhcmdldHMgPSB0aGlzLmdldFJlZm9ybWVkVGFyZ2V0Q291bnQoKTtcbiAgICBpZiAocmVmb3JtZWRUYXJnZXRzID49IDQpIHtcbiAgICAgIHRoaXMucmVmb3JtR29hbFllYXJzICs9IDE7XG4gICAgfVxuXG4gICAgLy8gNS4gRXZhbHVhdGUgV2luIC8gTG9zcyBjb25kaXRpb25zXG4gICAgdGhpcy5jaGVja0VuZENvbmRpdGlvbnMoKTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXRlQ2hhbmdlPy4oKTtcbiAgfVxuXG4gIHByaXZhdGUgcHJvY2Vzc0VyYU1pbGVzdG9uZXMoKTogdm9pZCB7XG4gICAgY29uc3QgZXJhID0gZ2V0RXJhRm9yWWVhcih0aGlzLnllYXIpO1xuICAgIGlmICghdGhpcy5zaG93bkVyYXMuaGFzKGVyYS5pZCkpIHtcbiAgICAgIHRoaXMuc2hvd25FcmFzLmFkZChlcmEuaWQpO1xuICAgICAgdGhpcy5wbGF5aW5nID0gZmFsc2U7XG4gICAgICB0aGlzLmFjdGl2ZVBvcHVwID0ge1xuICAgICAgICBleWVicm93OiBlcmEuZXllYnJvdyxcbiAgICAgICAgdGl0bGU6IGVyYS50aXRsZSxcbiAgICAgICAgYm9keTogZXJhLmJvZHksXG4gICAgICAgIGNhbGxvdXQ6IGVyYS5jYWxsb3V0LFxuICAgICAgfTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2Z4Py4oJ3VubG9jaycpO1xuXG4gICAgICBpZiAoZXJhLmlkID09PSAncmFpbHdheXMnKSB7XG4gICAgICAgIC8vIDE4MzAgSnVseSBSZXZvbHV0aW9uIHN1cmdlIGluIFBhcmlzIVxuICAgICAgICBjb25zdCBwYXJpcyA9IHRoaXMucmVnaW9ucy5wYXJpcztcbiAgICAgICAgcGFyaXMubGliZXJhbCArPSAxNjtcbiAgICAgICAgcGFyaXMuYWdpdGF0aW9uID0gY2xhbXAocGFyaXMuYWdpdGF0aW9uICsgMzAsIDAsIDEwMCk7XG4gICAgICAgIG5vcm1hbGl6ZUlkZW9sb2dpZXMocGFyaXMpO1xuICAgICAgICB0aGlzLnNwYXduUmlwcGxlKCdwYXJpcycsICdsaWJlcmFsJywgMTkwKTtcbiAgICAgIH0gZWxzZSBpZiAoZXJhLmlkID09PSAnc3ByaW5ndGltZScpIHtcbiAgICAgICAgLy8gMTg0OCBzeW5jaHJvbml6ZWQgd2F2ZSBhY3Jvc3MgRXVyb3BlIVxuICAgICAgICBjb25zdCB3YXZlQ2FwaXRhbHM6IHsgaWQ6IFJlZ2lvbklkOyBpZGVvOiBJZGVvbG9neSB9W10gPSBbXG4gICAgICAgICAgeyBpZDogJ3BhcmlzJywgaWRlbzogJ2xpYmVyYWwnIH0sXG4gICAgICAgICAgeyBpZDogJ3ZpZW5uYScsIGlkZW86ICdsaWJlcmFsJyB9LFxuICAgICAgICAgIHsgaWQ6ICdiZXJsaW4nLCBpZGVvOiAnbGliZXJhbCcgfSxcbiAgICAgICAgICB7IGlkOiAnYnVkYXBlc3QnLCBpZGVvOiAnbmF0aW9uYWxpc3QnIH0sXG4gICAgICAgICAgeyBpZDogJ2l0YWx5JywgaWRlbzogJ25hdGlvbmFsaXN0JyB9LFxuICAgICAgICBdO1xuICAgICAgICBmb3IgKGNvbnN0IHcgb2Ygd2F2ZUNhcGl0YWxzKSB7XG4gICAgICAgICAgY29uc3QgciA9IHRoaXMucmVnaW9uc1t3LmlkXTtcbiAgICAgICAgICBpZiAody5pZGVvID09PSAnbGliZXJhbCcpIHIubGliZXJhbCArPSAxNTtcbiAgICAgICAgICBlbHNlIHIubmF0aW9uYWxpc3QgKz0gMTY7XG4gICAgICAgICAgci5hZ2l0YXRpb24gPSBjbGFtcChyLmFnaXRhdGlvbiArIDMyLCAwLCAxMDApO1xuICAgICAgICAgIG5vcm1hbGl6ZUlkZW9sb2dpZXMocik7XG4gICAgICAgICAgdGhpcy5zcGF3blJpcHBsZSh3LmlkLCB3LmlkZW8sIDE3NSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZXJhLmlkID09PSAndW5pZmljYXRpb24nKSB7XG4gICAgICAgIC8vIDE4NTkgTmF0aW9uYWxpc3QgbW9tZW50dW0gaW4gSXRhbHkgJiBHZXJtYW55XG4gICAgICAgIGZvciAoY29uc3QgaWQgb2YgWydpdGFseScsICdiZXJsaW4nLCAnZnJhbmtmdXJ0J10gYXMgUmVnaW9uSWRbXSkge1xuICAgICAgICAgIGNvbnN0IHIgPSB0aGlzLnJlZ2lvbnNbaWRdO1xuICAgICAgICAgIHIubmF0aW9uYWxpc3QgKz0gMTQ7XG4gICAgICAgICAgci5hZ2l0YXRpb24gPSBjbGFtcChyLmFnaXRhdGlvbiArIDI0LCAwLCAxMDApO1xuICAgICAgICAgIG5vcm1hbGl6ZUlkZW9sb2dpZXMocik7XG4gICAgICAgICAgdGhpcy5zcGF3blJpcHBsZShpZCwgJ25hdGlvbmFsaXN0JywgMTY1KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcHJvY2Vzc0NvbnNlcnZhdGl2ZUFJKCk6IHZvaWQge1xuICAgIC8vIENyYWNrZG93bnMgYmVnaW4gYWZ0ZXIgMTgyMSBhbmQgaGFwcGVuIHBlcmlvZGljYWxseSBvbiBhZ2l0YXRlZCwgdW5sb2NrZWQgY2FwaXRhbHNcbiAgICBpZiAodGhpcy55ZWFyIDwgMTgyMikgcmV0dXJuO1xuICAgIGNvbnN0IGNhZGVuY2UgPSB0aGlzLnllYXIgPj0gMTg0OSA/IDMgOiA0O1xuICAgIGlmICgodGhpcy55ZWFyIC0gMTgyMikgJSBjYWRlbmNlICE9PSAwKSByZXR1cm47XG5cbiAgICAvLyBQaWNrIHRoZSBtb3N0IGFnaXRhdGVkIHRhcmdldCBjYXBpdGFsIHRoYXQgaXMgbm90IGxvY2tlZCBhbmQgbm90IGFscmVhZHkgdW5kZXIgY3JhY2tkb3duXG4gICAgY29uc3QgY2FuZGlkYXRlcyA9IFJFR0lPTlMuZmlsdGVyKFxuICAgICAgKGQpID0+XG4gICAgICAgIGQuaXNUYXJnZXRDYXBpdGFsICYmXG4gICAgICAgICF0aGlzLnJlZ2lvbnNbZC5pZF0ucmVmb3JtTG9ja2VkICYmXG4gICAgICAgIHRoaXMucmVnaW9uc1tkLmlkXS5jcmFja2Rvd25UdXJucyA9PT0gMFxuICAgICkuc29ydCgoYSwgYikgPT4gdGhpcy5yZWdpb25zW2IuaWRdLmFnaXRhdGlvbiAtIHRoaXMucmVnaW9uc1thLmlkXS5hZ2l0YXRpb24pO1xuXG4gICAgY29uc3QgdGFyZ2V0RGVmID0gY2FuZGlkYXRlc1swXTtcbiAgICBpZiAoIXRhcmdldERlZikgcmV0dXJuO1xuXG4gICAgY29uc3QgciA9IHRoaXMucmVnaW9uc1t0YXJnZXREZWYuaWRdO1xuICAgIHIuY3JhY2tkb3duVHVybnMgPSAzO1xuICAgIHIuY3JhY2tkb3duQ291bnQgKz0gMTtcbiAgICByLmNvbnNlcnZhdGl2ZSArPSAxNDtcbiAgICByLmZyZWVkb20gPSBjbGFtcChyLmZyZWVkb20gLSA4LCA4LCAxMDApO1xuICAgIHIuZWNvbm9teSA9IGNsYW1wKHIuZWNvbm9teSAtIDYsIDEwLCAxMDApO1xuICAgIHIuYWdpdGF0aW9uID0gY2xhbXAoci5hZ2l0YXRpb24gLSAxOCwgMCwgMTAwKTtcbiAgICBub3JtYWxpemVJZGVvbG9naWVzKHIpO1xuXG4gICAgdGhpcy5zcGF3blJpcHBsZSh0YXJnZXREZWYuaWQsICdjb25zZXJ2YXRpdmUnLCAxNDUsIHRydWUpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uU2Z4Py4oJ2NyYWNrZG93bicpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uVG9hc3Q/LihcbiAgICAgIGBDb25zZXJ2YXRpdmUgQ3JhY2tkb3duIGluICR7dGFyZ2V0RGVmLmNhcGl0YWx9ISBDZW5zb3JzaGlwIGh1cnRzIEZyZWVkb20gJiBFY29ub215LmBcbiAgICApO1xuXG4gICAgaWYgKCF0aGlzLnNob3duQ3JhY2tkb3duUG9wdXAgJiYgIXRoaXMuYWN0aXZlUG9wdXApIHtcbiAgICAgIHRoaXMuc2hvd25DcmFja2Rvd25Qb3B1cCA9IHRydWU7XG4gICAgICB0aGlzLnBsYXlpbmcgPSBmYWxzZTtcbiAgICAgIHRoaXMuYWN0aXZlUG9wdXAgPSB7IC4uLkNSQUNLRE9XTl9QT1BVUCB9O1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tFbmRDb25kaXRpb25zKCk6IHZvaWQge1xuICAgIGNvbnN0IGF2Z0ZyZWVkb20gPSB0aGlzLmdldEF2Z0ZyZWVkb20oKTtcbiAgICBjb25zdCBhdmdFY29ub215ID0gdGhpcy5nZXRBdmdFY29ub215KCk7XG4gICAgY29uc3QgcmVmb3JtZWRUYXJnZXRzID0gdGhpcy5nZXRSZWZvcm1lZFRhcmdldENvdW50KCk7XG5cbiAgICBpZiAodGhpcy5yZWZvcm1Hb2FsWWVhcnMgPj0gUkVGT1JNX0dPQUxfVEFSR0VUKSB7XG4gICAgICB0aGlzLmZpbmlzaEdhbWUoXG4gICAgICAgICd2aWN0b3J5JyxcbiAgICAgICAgJ0NvbnN0aXR1dGlvbmFsIFRyaXVtcGghJyxcbiAgICAgICAgYEJ5ICR7dGhpcy55ZWFyfSwgeW91ciBhbmFseXNpcyBhbmQgY2l2aWMgbmV0d29ya3Mga2VwdCBMaWJlcmFsIGFuZCBOYXRpb25hbGlzdCByZWZvcm1zIGFsaXZlIGFjcm9zcyAke3JlZm9ybWVkVGFyZ2V0c30gbWFqb3IgRXVyb3BlYW4gY2FwaXRhbHMgZm9yICR7dGhpcy5yZWZvcm1Hb2FsWWVhcnN9IHllYXJzLiBKdXN0IGFzIDE5dGgtY2VudHVyeSBwcmludCBjdWx0dXJlLCByYWlsd2F5cywgYW5kIHBhcmxpYW1lbnRzIHJlc2hhcGVkIEV1cm9wZSwgb3BlbiBzb2NpZXRpZXMgcGFpcmVkIHBvbGl0aWNhbCBmcmVlZG9tICgke2F2Z0ZyZWVkb219JSkgd2l0aCBzdGVhZHkgZWNvbm9taWMgZ3Jvd3RoICgke2F2Z0Vjb25vbXl9JSkuYFxuICAgICAgKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoYXZnRnJlZWRvbSA8IDIyIHx8IGF2Z0Vjb25vbXkgPCAyMikge1xuICAgICAgdGhpcy5maW5pc2hHYW1lKFxuICAgICAgICAnZGVmZWF0JyxcbiAgICAgICAgJ0FnZSBvZiBDZW5zb3JzaGlwICYgU3RhZ25hdGlvbicsXG4gICAgICAgIGBCeSAke3RoaXMueWVhcn0sIHJlcGVhdGVkIGNvbnNlcnZhdGl2ZSBjcmFja2Rvd25zIGRyb3ZlIEV1cm9wZSdzIFBvbGl0aWNhbCBGcmVlZG9tICgke2F2Z0ZyZWVkb219JSkgYW5kIEVjb25vbWljIEdyb3d0aCAoJHthdmdFY29ub215fSUpIGludG8gY3Jpc2lzLiBIaXN0b3JpY2FsbHksIHJlZ2ltZXMgdGhhdCByZWxpZWQgc29sZWx5IG9uIGNlbnNvcnNoaXAgc3RydWdnbGVkIHRvIG1vZGVybml6ZVx1MjAxNHRyeSBidWlsZGluZyBSYWlsIExpbmtzIGFuZCBDb25zdGl0dXRpb25hbCBDb252ZW50aW9ucyB0byBwcm90ZWN0IGNhcGl0YWxzIGZyb20gYmFja2xhc2ghYFxuICAgICAgKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy55ZWFyID49IEVORF9ZRUFSKSB7XG4gICAgICBpZiAocmVmb3JtZWRUYXJnZXRzID49IDMgJiYgYXZnRnJlZWRvbSA+PSA0OCkge1xuICAgICAgICB0aGlzLmZpbmlzaEdhbWUoXG4gICAgICAgICAgJ3ZpY3RvcnknLFxuICAgICAgICAgICcxODcxOiBBIFJlc2hhcGVkIEV1cm9wZScsXG4gICAgICAgICAgYFlvdSBndWlkZWQgRXVyb3BlIGZyb20gdGhlIDE4MTUgQ29uZ3Jlc3Mgb2YgVmllbm5hIHRvIDE4NzEgd2l0aCAke3JlZm9ybWVkVGFyZ2V0c30gb2YgNSB0YXJnZXQgY2FwaXRhbHMgdHJhbnNmb3JtZWQgYnkgcmVmb3JtIGFuZCAke2F2Z0ZyZWVkb219JSBhdmVyYWdlIFBvbGl0aWNhbCBGcmVlZG9tLiBFdmVuIHdoZW4gY29uc2VydmF0aXZlIG1vbmFyY2hpZXMgcHVzaGVkIGJhY2ssIHJhaWx3YXlzLCBjb25zdGl0dXRpb25zLCBhbmQgbmF0aW9uYWwgaWRlbnRpdHkgcGVybWFuZW50bHkgY2hhbmdlZCB0aGUgY29udGluZW50LmBcbiAgICAgICAgKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZmluaXNoR2FtZShcbiAgICAgICAgICAnZGVmZWF0JyxcbiAgICAgICAgICAnMTg3MTogVGhlIE9sZCBPcmRlciBFbmR1cmVzJyxcbiAgICAgICAgICBgRXVyb3BlIHJlYWNoZWQgMTg3MSB3aXRoIG9ubHkgJHtyZWZvcm1lZFRhcmdldHN9IG9mIDUgdGFyZ2V0IGNhcGl0YWxzIHJlZm9ybWVkIGFuZCAke2F2Z0ZyZWVkb219JSBQb2xpdGljYWwgRnJlZWRvbS4gVHJ5IHVzaW5nIFByaW50aW5nIFByZXNzZXMgZWFybHksIGNvbm5lY3RpbmcgY2FwaXRhbHMgd2l0aCBSYWlsIExpbmtzIGluIDE4MzAsIGFuZCBsb2NraW5nIGluIENvbnN0aXR1dGlvbmFsIENvbnZlbnRpb25zIHN0YXJ0aW5nIGluIDE4NDghYFxuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoR2FtZShvdXRjb21lOiAndmljdG9yeScgfCAnZGVmZWF0JywgdGl0bGU6IHN0cmluZywgcmVmbGVjdGlvbjogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMucGxheWluZyA9IGZhbHNlO1xuICAgIHRoaXMub3V0Y29tZSA9IG91dGNvbWU7XG4gICAgdGhpcy5vdXRjb21lVGl0bGUgPSB0aXRsZTtcbiAgICB0aGlzLm91dGNvbWVSZWZsZWN0aW9uID0gcmVmbGVjdGlvbjtcbiAgICB0aGlzLmFjdGl2ZVBvcHVwID0gbnVsbDtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblNmeD8uKG91dGNvbWUgPT09ICd2aWN0b3J5JyA/ICd2aWN0b3J5JyA6ICdkZWZlYXQnKTtcbiAgfVxuXG4gIHVwZGF0ZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc2FmZUR0ID0gTWF0aC5taW4oZHQsIDAuMSk7XG4gICAgdGhpcy5zaW1UaW1lICs9IHNhZmVEdDtcblxuICAgIC8vIEdlbnRsZSBhbWJpZW50IHJpcHBsZXMgb24gdGl0bGUgc2NyZWVuIHNvIHRoZSBsaXZlIG1hcCBmZWVscyBhbGl2ZVxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy50aXRsZUFtYmllbnRUaW1lciArPSBzYWZlRHQ7XG4gICAgICBpZiAodGhpcy50aXRsZUFtYmllbnRUaW1lciA+PSAxLjcpIHtcbiAgICAgICAgdGhpcy50aXRsZUFtYmllbnRUaW1lciA9IDA7XG4gICAgICAgIGNvbnN0IHNhbXBsZUlkczogUmVnaW9uSWRbXSA9IFsncGFyaXMnLCAndmllbm5hJywgJ2JlcmxpbicsICdidWRhcGVzdCcsICdpdGFseSddO1xuICAgICAgICBjb25zdCBwaWNrID0gc2FtcGxlSWRzW01hdGguZmxvb3IodGhpcy5zaW1UaW1lKSAlIHNhbXBsZUlkcy5sZW5ndGhdO1xuICAgICAgICBjb25zdCBpZGVvOiBJZGVvbG9neSA9IHBpY2sgPT09ICdidWRhcGVzdCcgfHwgcGljayA9PT0gJ2l0YWx5JyA/ICduYXRpb25hbGlzdCcgOiAnbGliZXJhbCc7XG4gICAgICAgIHRoaXMuc3Bhd25SaXBwbGUocGljaywgaWRlbywgMTMwKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBZHZhbmNlIHRpbWVsaW5lIGlmIHBsYXlpbmdcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnBsYXlpbmcgJiYgIXRoaXMuYWN0aXZlUG9wdXApIHtcbiAgICAgIHRoaXMueWVhclRpbWVyICs9IHNhZmVEdDtcbiAgICAgIGlmICh0aGlzLnllYXJUaW1lciA+PSBZRUFSX0lOVEVSVkFMX1NFQykge1xuICAgICAgICB0aGlzLnllYXJUaW1lciAtPSBZRUFSX0lOVEVSVkFMX1NFQztcbiAgICAgICAgdGhpcy5zdGVwWWVhcigpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEFuaW1hdGUgcmlwcGxlIHdhdmVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucmlwcGxlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcnAgPSB0aGlzLnJpcHBsZXNbaV07XG4gICAgICBpZiAocnAuaW53YXJkKSB7XG4gICAgICAgIHJwLnJhZGl1cyAtPSBzYWZlRHQgKiA5MjtcbiAgICAgICAgcnAuYWxwaGEgPSBjbGFtcChycC5yYWRpdXMgLyAocnAubWF4UmFkaXVzICogMC43NSksIDAsIDAuOSk7XG4gICAgICAgIGlmIChycC5yYWRpdXMgPD0gMTApIHRoaXMucmlwcGxlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBycC5yYWRpdXMgKz0gc2FmZUR0ICogMTE1O1xuICAgICAgICBycC5hbHBoYSA9IGNsYW1wKDEgLSBycC5yYWRpdXMgLyBycC5tYXhSYWRpdXMsIDAsIDAuOSk7XG4gICAgICAgIGlmIChycC5yYWRpdXMgPj0gcnAubWF4UmFkaXVzKSB0aGlzLnJpcHBsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEFuaW1hdGUgcmFpbCBwdWxzZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5yYWlsUHVsc2VzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICB0aGlzLnJhaWxQdWxzZXNbaV0ucHJvZ3Jlc3MgKz0gc2FmZUR0ICogMC44NTtcbiAgICAgIGlmICh0aGlzLnJhaWxQdWxzZXNbaV0ucHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICB0aGlzLnJhaWxQdWxzZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwID0gMSAvIDYwO1xuICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzIC8gc3RlcCkpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgdGhpcy51cGRhdGUoc3RlcCk7XG4gICAgfVxuICB9XG5cbiAgZ2V0QXZnRnJlZWRvbSgpOiBudW1iZXIge1xuICAgIGxldCB0b3RhbCA9IDA7XG4gICAgZm9yIChjb25zdCBkIG9mIFJFR0lPTlMpIHRvdGFsICs9IHRoaXMucmVnaW9uc1tkLmlkXS5mcmVlZG9tO1xuICAgIHJldHVybiBNYXRoLnJvdW5kKHRvdGFsIC8gUkVHSU9OUy5sZW5ndGgpO1xuICB9XG5cbiAgZ2V0QXZnRWNvbm9teSgpOiBudW1iZXIge1xuICAgIGxldCB0b3RhbCA9IDA7XG4gICAgZm9yIChjb25zdCBkIG9mIFJFR0lPTlMpIHRvdGFsICs9IHRoaXMucmVnaW9uc1tkLmlkXS5lY29ub215O1xuICAgIHJldHVybiBNYXRoLnJvdW5kKHRvdGFsIC8gUkVHSU9OUy5sZW5ndGgpO1xuICB9XG5cbiAgZ2V0UmVmb3JtZWRUYXJnZXRDb3VudCgpOiBudW1iZXIge1xuICAgIGxldCBjb3VudCA9IDA7XG4gICAgZm9yIChjb25zdCBkIG9mIFJFR0lPTlMpIHtcbiAgICAgIGlmIChkLmlzVGFyZ2V0Q2FwaXRhbCAmJiB0aGlzLnJlZ2lvbnNbZC5pZF0uZG9taW5hbnQgIT09ICdjb25zZXJ2YXRpdmUnKSB7XG4gICAgICAgIGNvdW50ICs9IDE7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBjb3VudDtcbiAgfVxuXG4gIGdldFJhaWxDb3VudCgpOiBudW1iZXIge1xuICAgIGxldCBsaW5rcyA9IDA7XG4gICAgZm9yIChjb25zdCBkIG9mIFJFR0lPTlMpIGxpbmtzICs9IHRoaXMucmVnaW9uc1tkLmlkXS5yYWlsTGlua3MubGVuZ3RoO1xuICAgIHJldHVybiBNYXRoLmZsb29yKGxpbmtzIC8gMik7XG4gIH1cblxuICBnZXRTY29yZSgpOiBudW1iZXIge1xuICAgIGNvbnN0IGZyZWVkb20gPSB0aGlzLmdldEF2Z0ZyZWVkb20oKTtcbiAgICBjb25zdCBlY29ub215ID0gdGhpcy5nZXRBdmdFY29ub215KCk7XG4gICAgY29uc3QgdGFyZ2V0cyA9IHRoaXMuZ2V0UmVmb3JtZWRUYXJnZXRDb3VudCgpO1xuICAgIHJldHVybiBNYXRoLnJvdW5kKFxuICAgICAgdGhpcy5yZWZvcm1Hb2FsWWVhcnMgKiAxMjAgKyB0YXJnZXRzICogMTUwICsgZnJlZWRvbSAqIDYgKyBlY29ub215ICogNCArIHRoaXMuZ2V0UmFpbENvdW50KCkgKiA1MFxuICAgICk7XG4gIH1cblxuICBnZXRTbmFwc2hvdCgpOiBHYW1lU25hcHNob3Qge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgeWVhcjogdGhpcy55ZWFyLFxuICAgICAgZXJhTmFtZTogZ2V0RXJhRm9yWWVhcih0aGlzLnllYXIpLnNob3J0TmFtZSxcbiAgICAgIHBsYXlpbmc6IHRoaXMucGxheWluZyxcbiAgICAgIGluZmx1ZW5jZTogdGhpcy5pbmZsdWVuY2UsXG4gICAgICBtYXhJbmZsdWVuY2U6IHRoaXMubWF4SW5mbHVlbmNlLFxuICAgICAgYXZnRnJlZWRvbTogdGhpcy5nZXRBdmdGcmVlZG9tKCksXG4gICAgICBhdmdFY29ub215OiB0aGlzLmdldEF2Z0Vjb25vbXkoKSxcbiAgICAgIHJlZm9ybWVkVGFyZ2V0Q291bnQ6IHRoaXMuZ2V0UmVmb3JtZWRUYXJnZXRDb3VudCgpLFxuICAgICAgdGFyZ2V0Q2FwaXRhbFRvdGFsOiA1LFxuICAgICAgcmVmb3JtR29hbFllYXJzOiB0aGlzLnJlZm9ybUdvYWxZZWFycyxcbiAgICAgIHJlZm9ybUdvYWxUYXJnZXQ6IFJFRk9STV9HT0FMX1RBUkdFVCxcbiAgICAgIHJhaWxDb3VudDogdGhpcy5nZXRSYWlsQ291bnQoKSxcbiAgICAgIHNjb3JlOiB0aGlzLmdldFNjb3JlKCksXG4gICAgICBvdXRjb21lOiB0aGlzLm91dGNvbWUsXG4gICAgICBvdXRjb21lVGl0bGU6IHRoaXMub3V0Y29tZVRpdGxlLFxuICAgICAgb3V0Y29tZVJlZmxlY3Rpb246IHRoaXMub3V0Y29tZVJlZmxlY3Rpb24sXG4gICAgICBzZWxlY3RlZFJlZ2lvbjogdGhpcy5zZWxlY3RlZFJlZ2lvbixcbiAgICAgIHR1dG9yaWFsU3RlcDogdGhpcy50dXRvcmlhbFN0ZXAsXG4gICAgICB1bmxvY2tlZFRvb2xzOiB0aGlzLmdldFVubG9ja2VkVG9vbHMoKSxcbiAgICAgIGFjdGl2ZVBvcHVwOiB0aGlzLmFjdGl2ZVBvcHVwLFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IEF0bGFzQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEVORF9ZRUFSLCBHTE9TU0FSWSwgSURFT0xPR1lfQ09MT1JTLCBTVEFSVF9ZRUFSIH0gZnJvbSAnLi9kYXRhL2VyYXMnO1xuaW1wb3J0IHsgUkVHSU9OX01BUCB9IGZyb20gJy4vZGF0YS9yZWdpb25zJztcbmltcG9ydCB0eXBlIHsgQXRsYXNTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB0eXBlIHsgVG9vbElkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBBdGxhc1VJIHtcbiAgcHJpdmF0ZSBzaW06IEF0bGFzU2ltdWxhdGlvbjtcbiAgcHJpdmF0ZSBhdWRpbzogQXRsYXNBdWRpbztcbiAgcHJpdmF0ZSB0b2FzdFRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIGh1ZFllYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXllYXInKSE7XG4gIHByaXZhdGUgaHVkRXJhTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZXJhLW5hbWUnKSE7XG4gIHByaXZhdGUgdmFsRnJlZWRvbSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtZnJlZWRvbScpITtcbiAgcHJpdmF0ZSB2YWxFY29ub215ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1lY29ub215JykhO1xuICBwcml2YXRlIHZhbFJlZm9ybSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtcmVmb3JtJykhO1xuICBwcml2YXRlIHZhbEluZmx1ZW5jZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtaW5mbHVlbmNlJykhO1xuICBwcml2YXRlIG1ldHJpY0ZyZWVkb20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWV0cmljLWZyZWVkb20nKSE7XG4gIHByaXZhdGUgbWV0cmljRWNvbm9teSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtZXRyaWMtZWNvbm9teScpITtcblxuICBwcml2YXRlIGJ0blBsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBsYXknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TdGVwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGVwJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkdsb3NzYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRpbWVsaW5lRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aW1lbGluZS1maWxsJykhO1xuICBwcml2YXRlIHRpbWVsaW5lTWFya2VycyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aW1lbGluZS1tYXJrZXJzJykhO1xuXG4gIHByaXZhdGUgdHV0QmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLWJhbm5lcicpITtcbiAgcHJpdmF0ZSB0dXRCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtc3RlcC1iYWRnZScpITtcbiAgcHJpdmF0ZSB0dXRUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1zdGVwLXRleHQnKSE7XG4gIHByaXZhdGUgYnRuVHV0U2tpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LXNraXAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGRvc3NpZXJQYW5lbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkb3NzaWVyLXBhbmVsJykhO1xuICBwcml2YXRlIGRvc3NpZXJOYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Rvc3NpZXItbmFtZScpITtcbiAgcHJpdmF0ZSBkb3NzaWVyQ2FwaXRhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkb3NzaWVyLWNhcGl0YWwnKSE7XG4gIHByaXZhdGUgZG9zc2llckJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZG9zc2llci1ib2R5JykhO1xuICBwcml2YXRlIGJ0bkNsb3NlRG9zc2llciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtZG9zc2llcicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBwb3B1cE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BvcHVwLW1vZGFsJykhO1xuICBwcml2YXRlIHBvcHVwRXllYnJvdyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwb3B1cC1leWVicm93JykhO1xuICBwcml2YXRlIHBvcHVwVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncG9wdXAtdGl0bGUnKSE7XG4gIHByaXZhdGUgcG9wdXBCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BvcHVwLWJvZHknKSE7XG4gIHByaXZhdGUgcG9wdXBDYWxsb3V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BvcHVwLWNhbGxvdXQnKSE7XG4gIHByaXZhdGUgYnRuUG9wdXBPayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcG9wdXAtb2snKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGdsb3NzYXJ5TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktbW9kYWwnKSE7XG4gIHByaXZhdGUgZ2xvc3NhcnlMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LWxpc3QnKSE7XG4gIHByaXZhdGUgYnRuR2xvc3NhcnlDbG9zZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnktY2xvc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHN1bW1hcnlNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LW1vZGFsJykhO1xuICBwcml2YXRlIHN1bW1hcnlFeWVicm93ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktZXllYnJvdycpITtcbiAgcHJpdmF0ZSBzdW1tYXJ5VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS10aXRsZScpITtcbiAgcHJpdmF0ZSBzdW1tYXJ5R3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LWdyaWQnKSE7XG4gIHByaXZhdGUgc3VtbWFyeVJlZmxlY3Rpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1yZWZsZWN0aW9uJykhO1xuICBwcml2YXRlIGJ0blJlc3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHRvYXN0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXZlbnQtdG9hc3QnKSE7XG5cbiAgY29uc3RydWN0b3Ioc2ltOiBBdGxhc1NpbXVsYXRpb24sIGF1ZGlvOiBBdGxhc0F1ZGlvKSB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMucG9wdWxhdGVHbG9zc2FyeSgpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMuc3luYygpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNpbS5zdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUGxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc2ltLnRvZ2dsZVBsYXkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU3RlcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc2ltLnN0ZXBZZWFyKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTXV0ZWQnIDogJ1NvdW5kIE9uJztcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR2xvc3NhcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnb3BlbicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5HbG9zc2FyeUNsb3NlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ29wZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ2xvc2VEb3NzaWVyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5zaW0uc2VsZWN0UmVnaW9uKG51bGwpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5UdXRTa2lwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zaW0uc2tpcFR1dG9yaWFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blBvcHVwT2suYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNpbS5kaXNtaXNzUG9wdXAoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmVzdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc2ltLnN0YXJ0R2FtZSgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBwb3B1bGF0ZUdsb3NzYXJ5KCk6IHZvaWQge1xuICAgIHRoaXMuZ2xvc3NhcnlMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgZW50cnkgb2YgT2JqZWN0LnZhbHVlcyhHTE9TU0FSWSkpIHtcbiAgICAgIGNvbnN0IGRpdiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgZGl2LmNsYXNzTmFtZSA9ICd0ZXJtLWNhcmQnO1xuICAgICAgZGl2LmlubmVySFRNTCA9IGA8c3Ryb25nPiR7ZW50cnkudGVybX06PC9zdHJvbmc+ICR7ZW50cnkuZGVmaW5pdGlvbn1gO1xuICAgICAgdGhpcy5nbG9zc2FyeUxpc3QuYXBwZW5kQ2hpbGQoZGl2KTtcbiAgICB9XG4gIH1cblxuICBzaG93VG9hc3QobXNnOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0RWwudGV4dENvbnRlbnQgPSBtc2c7XG4gICAgdGhpcy50b2FzdEVsLmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICBpZiAodGhpcy50b2FzdFRpbWVyICE9PSBudWxsKSB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMudG9hc3RUaW1lcik7XG4gICAgdGhpcy50b2FzdFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy50b2FzdEVsLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB9LCAzMjAwKTtcbiAgfVxuXG4gIHN5bmMoKTogdm9pZCB7XG4gICAgY29uc3Qgc25hcCA9IHRoaXMuc2ltLmdldFNuYXBzaG90KCk7XG5cbiAgICAvLyBUaXRsZSBvdmVybGF5XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc25hcC5zY3JlZW4gIT09ICd0aXRsZScpO1xuXG4gICAgLy8gVG9wIEhVRFxuICAgIHRoaXMuaHVkWWVhci50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLnllYXIpO1xuICAgIHRoaXMuaHVkRXJhTmFtZS50ZXh0Q29udGVudCA9IHNuYXAuZXJhTmFtZTtcbiAgICB0aGlzLnZhbEZyZWVkb20udGV4dENvbnRlbnQgPSBgJHtzbmFwLmF2Z0ZyZWVkb219JWA7XG4gICAgdGhpcy52YWxFY29ub215LnRleHRDb250ZW50ID0gYCR7c25hcC5hdmdFY29ub215fSVgO1xuICAgIHRoaXMudmFsUmVmb3JtLnRleHRDb250ZW50ID0gYCR7c25hcC5yZWZvcm1Hb2FsWWVhcnN9LyR7c25hcC5yZWZvcm1Hb2FsVGFyZ2V0fSB5cnNgO1xuICAgIHRoaXMudmFsSW5mbHVlbmNlLnRleHRDb250ZW50ID0gYCR7c25hcC5pbmZsdWVuY2V9LyR7c25hcC5tYXhJbmZsdWVuY2V9YDtcblxuICAgIHRoaXMubWV0cmljRnJlZWRvbS5jbGFzc0xpc3QudG9nZ2xlKCd3YXJuJywgc25hcC5hdmdGcmVlZG9tIDwgMzIpO1xuICAgIHRoaXMubWV0cmljRWNvbm9teS5jbGFzc0xpc3QudG9nZ2xlKCd3YXJuJywgc25hcC5hdmdFY29ub215IDwgMzIpO1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ011dGVkJyA6ICdTb3VuZCBPbic7XG5cbiAgICAvLyBCb3R0b20gdGltZWxpbmUgYmFyXG4gICAgdGhpcy5idG5QbGF5LnRleHRDb250ZW50ID0gc25hcC5wbGF5aW5nID8gJ1BhdXNlJyA6ICdQbGF5JztcbiAgICB0aGlzLmJ0blBsYXkuY2xhc3NMaXN0LnRvZ2dsZSgncGxheWluZycsIHNuYXAucGxheWluZyk7XG4gICAgY29uc3QgcGN0ID0gKChzbmFwLnllYXIgLSBTVEFSVF9ZRUFSKSAvIChFTkRfWUVBUiAtIFNUQVJUX1lFQVIpKSAqIDEwMDtcbiAgICB0aGlzLnRpbWVsaW5lRmlsbC5zdHlsZS53aWR0aCA9IGAke01hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgcGN0KSl9JWA7XG4gICAgY29uc3Qgc3BhbnMgPSB0aGlzLnRpbWVsaW5lTWFya2Vycy5xdWVyeVNlbGVjdG9yQWxsKCdzcGFuJyk7XG4gICAgc3BhbnMuZm9yRWFjaCgoc3ApID0+IHtcbiAgICAgIGNvbnN0IHlyID0gTnVtYmVyKHNwLmdldEF0dHJpYnV0ZSgnZGF0YS15cicpIHx8IDE4MTUpO1xuICAgICAgc3AuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc25hcC55ZWFyID49IHlyKTtcbiAgICB9KTtcblxuICAgIC8vIEludGVyYWN0aXZlIDMtc3RlcCB0dXRvcmlhbCBiYW5uZXJcbiAgICBjb25zdCBzaG93VHV0ID0gc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiBzbmFwLnR1dG9yaWFsU3RlcCA8IDMgJiYgIXNuYXAuYWN0aXZlUG9wdXA7XG4gICAgdGhpcy50dXRCYW5uZXIuY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScsIHNob3dUdXQpO1xuICAgIGlmIChzaG93VHV0KSB7XG4gICAgICBpZiAoc25hcC50dXRvcmlhbFN0ZXAgPT09IDApIHtcbiAgICAgICAgdGhpcy50dXRCYWRnZS50ZXh0Q29udGVudCA9ICdTdGVwIDEgb2YgMyc7XG4gICAgICAgIHRoaXMudHV0VGV4dC50ZXh0Q29udGVudCA9XG4gICAgICAgICAgJ0NsaWNrIGFueSBFdXJvcGVhbiByZWdpb24gKHRyeSBQYXJpcyEpIG9uIHRoZSBtYXAgdG8gcmVhZCBpdHMgSGlzdG9yaWNhbCBEb3NzaWVyLic7XG4gICAgICB9IGVsc2UgaWYgKHNuYXAudHV0b3JpYWxTdGVwID09PSAxKSB7XG4gICAgICAgIHRoaXMudHV0QmFkZ2UudGV4dENvbnRlbnQgPSAnU3RlcCAyIG9mIDMnO1xuICAgICAgICB0aGlzLnR1dFRleHQudGV4dENvbnRlbnQgPVxuICAgICAgICAgICdEZXBsb3kgXCJQcmludGluZyBQcmVzc1wiIGluIHRoZSBkb3NzaWVyIHRvIHNlbmQgYSBMaWJlcmFsaXNtIHJpcHBsZSBhY3Jvc3MgYm9yZGVycyEnO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy50dXRCYWRnZS50ZXh0Q29udGVudCA9ICdTdGVwIDMgb2YgMyc7XG4gICAgICAgIHRoaXMudHV0VGV4dC50ZXh0Q29udGVudCA9XG4gICAgICAgICAgJ1ByZXNzIFBsYXkgb3IgKzEgWXIgYXQgdGhlIGJvdHRvbSB0byBhZHZhbmNlIGhpc3RvcnkgYW5kIHdhdGNoIGlkZW9sb2dpY2FsIHdhdmVzIHNwcmVhZCEnO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEVyYSAvIGNvbmNlcHQgZXhwbGFuYXRpb24gcG9wdXBcbiAgICBpZiAoc25hcC5hY3RpdmVQb3B1cCAmJiBzbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnBvcHVwRXllYnJvdy50ZXh0Q29udGVudCA9IHNuYXAuYWN0aXZlUG9wdXAuZXllYnJvdztcbiAgICAgIHRoaXMucG9wdXBUaXRsZS50ZXh0Q29udGVudCA9IHNuYXAuYWN0aXZlUG9wdXAudGl0bGU7XG4gICAgICB0aGlzLnBvcHVwQm9keS50ZXh0Q29udGVudCA9IHNuYXAuYWN0aXZlUG9wdXAuYm9keTtcbiAgICAgIHRoaXMucG9wdXBDYWxsb3V0LnRleHRDb250ZW50ID0gc25hcC5hY3RpdmVQb3B1cC5jYWxsb3V0O1xuICAgICAgdGhpcy5wb3B1cE1vZGFsLmNsYXNzTGlzdC5hZGQoJ29wZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wb3B1cE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ29wZW4nKTtcbiAgICB9XG5cbiAgICAvLyBFbmQtb2YtZ2FtZSBzdW1tYXJ5IG1vZGFsXG4gICAgaWYgKHNuYXAuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICB0aGlzLnN1bW1hcnlFeWVicm93LnRleHRDb250ZW50ID1cbiAgICAgICAgc25hcC5vdXRjb21lID09PSAndmljdG9yeScgPyAnSGlzdG9yaWNhbCBWaWN0b3J5JyA6ICdIaXN0b3JpY2FsIFNldGJhY2snO1xuICAgICAgdGhpcy5zdW1tYXJ5VGl0bGUudGV4dENvbnRlbnQgPSBzbmFwLm91dGNvbWVUaXRsZTtcbiAgICAgIHRoaXMuc3VtbWFyeVJlZmxlY3Rpb24udGV4dENvbnRlbnQgPSBzbmFwLm91dGNvbWVSZWZsZWN0aW9uO1xuICAgICAgdGhpcy5zdW1tYXJ5R3JpZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXRcIj48ZGl2IGNsYXNzPVwia1wiPkZpbmFsIFllYXI8L2Rpdj48ZGl2IGNsYXNzPVwidlwiPiR7c25hcC55ZWFyfTwvZGl2PjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdGF0XCI+PGRpdiBjbGFzcz1cImtcIj5SZWZvcm1lZCBUYXJnZXQgQ2FwaXRhbHM8L2Rpdj48ZGl2IGNsYXNzPVwidlwiPiR7c25hcC5yZWZvcm1lZFRhcmdldENvdW50fSAvICR7c25hcC50YXJnZXRDYXBpdGFsVG90YWx9PC9kaXY+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXRcIj48ZGl2IGNsYXNzPVwia1wiPkF2ZyBQb2xpdGljYWwgRnJlZWRvbTwvZGl2PjxkaXYgY2xhc3M9XCJ2XCI+JHtzbmFwLmF2Z0ZyZWVkb219JTwvZGl2PjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdGF0XCI+PGRpdiBjbGFzcz1cImtcIj5BdmcgRWNvbm9taWMgR3Jvd3RoPC9kaXY+PGRpdiBjbGFzcz1cInZcIj4ke3NuYXAuYXZnRWNvbm9teX0lPC9kaXY+PC9kaXY+XG4gICAgICBgO1xuICAgICAgdGhpcy5zdW1tYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnb3BlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN1bW1hcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gICAgfVxuXG4gICAgLy8gUmVnaW9uIERvc3NpZXIgZHJhd2VyXG4gICAgaWYgKHNuYXAuc2VsZWN0ZWRSZWdpb24gJiYgc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5yZW5kZXJEb3NzaWVyKHNuYXAuc2VsZWN0ZWRSZWdpb24pO1xuICAgICAgdGhpcy5kb3NzaWVyUGFuZWwuY2xhc3NMaXN0LmFkZCgnb3BlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmRvc3NpZXJQYW5lbC5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJEb3NzaWVyKHJlZ2lvbklkOiBrZXlvZiB0eXBlb2YgUkVHSU9OX01BUCk6IHZvaWQge1xuICAgIGNvbnN0IGRlZiA9IFJFR0lPTl9NQVBbcmVnaW9uSWRdO1xuICAgIGNvbnN0IHN0YXRlID0gdGhpcy5zaW0ucmVnaW9uc1tyZWdpb25JZF07XG4gICAgY29uc3QgdW5sb2NrZWQgPSB0aGlzLnNpbS5nZXRVbmxvY2tlZFRvb2xzKCk7XG4gICAgY29uc3QgbmV4dFJhaWwgPSB0aGlzLnNpbS5nZXROZXh0VW5saW5rZWROZWlnaGJvcihyZWdpb25JZCk7XG5cbiAgICB0aGlzLmRvc3NpZXJOYW1lLnRleHRDb250ZW50ID0gZGVmLm5hbWU7XG4gICAgdGhpcy5kb3NzaWVyQ2FwaXRhbC50ZXh0Q29udGVudCA9IGBDYXBpdGFsOiAke2RlZi5jYXBpdGFsfSBcdTAwQjcgRG9taW5hbnQ6ICR7SURFT0xPR1lfQ09MT1JTW3N0YXRlLmRvbWluYW50XS5sYWJlbH1gO1xuXG4gICAgY29uc3QgY2hpcHM6IHN0cmluZ1tdID0gW107XG4gICAgaWYgKGRlZi5pc1RhcmdldENhcGl0YWwpIHtcbiAgICAgIGNoaXBzLnB1c2goJzxzcGFuIGNsYXNzPVwiY2hpcCB0YXJnZXRcIj5cdTI2MDUgVGFyZ2V0IENhcGl0YWw8L3NwYW4+Jyk7XG4gICAgfVxuICAgIGlmIChzdGF0ZS5yZWZvcm1Mb2NrZWQpIHtcbiAgICAgIGNoaXBzLnB1c2goJzxzcGFuIGNsYXNzPVwiY2hpcCByZWZvcm1lZFwiPlx1MjcxMyBDb25zdGl0dXRpb25hbCBSZWZvcm0gTG9ja2VkPC9zcGFuPicpO1xuICAgIH1cbiAgICBpZiAoc3RhdGUuY3JhY2tkb3duVHVybnMgPiAwKSB7XG4gICAgICBjaGlwcy5wdXNoKGA8c3BhbiBjbGFzcz1cImNoaXAgY3JhY2tkb3duXCI+ISBDZW5zb3JzaGlwICgke3N0YXRlLmNyYWNrZG93blR1cm5zfSB5cnMpPC9zcGFuPmApO1xuICAgIH1cbiAgICBpZiAoc3RhdGUuYWdpdGF0aW9uID49IDQ1KSB7XG4gICAgICBjaGlwcy5wdXNoKCc8c3BhbiBjbGFzcz1cImNoaXAgYWdpdGF0aW9uXCI+SGlnaCBBZ2l0YXRpb248L3NwYW4+Jyk7XG4gICAgfVxuXG4gICAgY29uc3QgdGVybXNIdG1sID0gZGVmLmtleVRlcm1zXG4gICAgICAubWFwKCh0KSA9PiB7XG4gICAgICAgIGNvbnN0IGVudHJ5ID0gR0xPU1NBUllbdF07XG4gICAgICAgIGlmICghZW50cnkpIHJldHVybiAnJztcbiAgICAgICAgcmV0dXJuIGA8ZGl2IGNsYXNzPVwidGVybS1jYXJkXCI+PHN0cm9uZz4ke2VudHJ5LnRlcm19Ojwvc3Ryb25nPiAke2VudHJ5LmRlZmluaXRpb259PC9kaXY+YDtcbiAgICAgIH0pXG4gICAgICAuam9pbignJyk7XG5cbiAgICBjb25zdCBjYW5Db252ZW50aW9uID1cbiAgICAgIHVubG9ja2VkLmNvbnZlbnRpb24gJiYgIXN0YXRlLnJlZm9ybUxvY2tlZCAmJiBzdGF0ZS5saWJlcmFsICsgc3RhdGUubmF0aW9uYWxpc3QgPj0gNDU7XG5cbiAgICBjb25zdCB0b29sU3BlY3M6IHtcbiAgICAgIGlkOiBUb29sSWQ7XG4gICAgICBuYW1lOiBzdHJpbmc7XG4gICAgICBjb3N0OiBudW1iZXI7XG4gICAgICBkZXNjOiBzdHJpbmc7XG4gICAgICBlbmFibGVkOiBib29sZWFuO1xuICAgICAgaGlnaGxpZ2h0PzogYm9vbGVhbjtcbiAgICB9W10gPSBbXG4gICAgICB7XG4gICAgICAgIGlkOiAncHJlc3MnLFxuICAgICAgICBuYW1lOiAnUHJpbnRpbmcgUHJlc3MgJiBQYW1waGxldHMnLFxuICAgICAgICBjb3N0OiAxLFxuICAgICAgICBkZXNjOiAnQm9vc3RzIExpYmVyYWxpc20gKCsxOCksIHJhaXNlcyBGcmVlZG9tLCBhbmQgc2VuZHMgYSByaXBwbGUgd2F2ZSB0byBuZWlnaGJvcmluZyBjYXBpdGFscy4nLFxuICAgICAgICBlbmFibGVkOiB0aGlzLnNpbS5pbmZsdWVuY2UgPj0gMSxcbiAgICAgICAgaGlnaGxpZ2h0OiB0aGlzLnNpbS50dXRvcmlhbFN0ZXAgPT09IDEsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3JhbGx5JyxcbiAgICAgICAgbmFtZTogJ05hdGlvbmFsaXN0IENpdmljIENvYWxpdGlvbicsXG4gICAgICAgIGNvc3Q6IDEsXG4gICAgICAgIGRlc2M6ICdCb29zdHMgTmF0aW9uYWxpc20gKCsxOSkgYW5kIHNwcmVhZHMgc2VsZi1kZXRlcm1pbmF0aW9uIG1vbWVudHVtIGFjcm9zcyBib3JkZXJzLicsXG4gICAgICAgIGVuYWJsZWQ6IHRoaXMuc2ltLmluZmx1ZW5jZSA+PSAxLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyYWlsJyxcbiAgICAgICAgbmFtZTogJ1JhaWwgJiBUZWxlZ3JhcGggTGluaycsXG4gICAgICAgIGNvc3Q6IDIsXG4gICAgICAgIGRlc2M6ICF1bmxvY2tlZC5yYWlsXG4gICAgICAgICAgPyAnVW5sb2NrcyBpbiAxODMwIChBZ2Ugb2YgUmVmb3JtICYgUmFpbHdheXMpLidcbiAgICAgICAgICA6IG5leHRSYWlsXG4gICAgICAgICAgICA/IGBDb25uZWN0cyAke2RlZi5jYXBpdGFsfSB0byAke1JFR0lPTl9NQVBbbmV4dFJhaWxdLmNhcGl0YWx9OiArNjAlIHJpcHBsZSBzcHJlYWQgJiBFY29ub21pYyBHcm93dGguYFxuICAgICAgICAgICAgOiAnQWxsIG5laWdoYm9yaW5nIHJhaWwgbGluZXMgYWxyZWFkeSBjb21wbGV0ZWQuJyxcbiAgICAgICAgZW5hYmxlZDogdW5sb2NrZWQucmFpbCAmJiAhIW5leHRSYWlsICYmIHRoaXMuc2ltLmluZmx1ZW5jZSA+PSAyLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjb252ZW50aW9uJyxcbiAgICAgICAgbmFtZTogJ0NvbnN0aXR1dGlvbmFsIENvbnZlbnRpb24nLFxuICAgICAgICBjb3N0OiAyLFxuICAgICAgICBkZXNjOiAhdW5sb2NrZWQuY29udmVudGlvblxuICAgICAgICAgID8gJ1VubG9ja3MgaW4gMTg0OCAoU3ByaW5ndGltZSBvZiBOYXRpb25zKS4nXG4gICAgICAgICAgOiBzdGF0ZS5yZWZvcm1Mb2NrZWRcbiAgICAgICAgICAgID8gJ0NvbnN0aXR1dGlvbmFsIHJlZm9ybSBpcyBhbHJlYWR5IGxvY2tlZCBpbiBoZXJlLidcbiAgICAgICAgICAgIDogJ1JlcXVpcmVzIDQ1JSsgTGliZXJhbCArIE5hdGlvbmFsaXN0IHN1cHBvcnQuIExvY2tzIHJlZm9ybSAmIHNoaWVsZHMgYWdhaW5zdCBjcmFja2Rvd25zLicsXG4gICAgICAgIGVuYWJsZWQ6IGNhbkNvbnZlbnRpb24gJiYgdGhpcy5zaW0uaW5mbHVlbmNlID49IDIsXG4gICAgICB9LFxuICAgIF07XG5cbiAgICBjb25zdCB0b29sc0h0bWwgPSB0b29sU3BlY3NcbiAgICAgIC5tYXAoXG4gICAgICAgICh0KSA9PiBgXG4gICAgICA8YnV0dG9uXG4gICAgICAgIHR5cGU9XCJidXR0b25cIlxuICAgICAgICBjbGFzcz1cInRvb2wtYnRuJHt0LmhpZ2hsaWdodCA/ICcgaGlnaGxpZ2h0LXB1bHNlJyA6ICcnfVwiXG4gICAgICAgIGRhdGEtdG9vbD1cIiR7dC5pZH1cIlxuICAgICAgICAke3QuZW5hYmxlZCA/ICcnIDogJ2Rpc2FibGVkJ31cbiAgICAgID5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRvb2wtdG9wXCI+XG4gICAgICAgICAgPHNwYW4+JHt0Lm5hbWV9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwidG9vbC1jb3N0XCI+JHt0LmNvc3R9IEluZjwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0b29sLWRlc2NcIj4ke3QuZGVzY308L2Rpdj5cbiAgICAgIDwvYnV0dG9uPlxuICAgIGBcbiAgICAgIClcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIHRoaXMuZG9zc2llckJvZHkuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInN0YXR1cy1jaGlwc1wiPiR7Y2hpcHMuam9pbignJyl9PC9kaXY+XG5cbiAgICAgIDxkaXYgY2xhc3M9XCJpZGVvbG9neS1iYXJzXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJiYXItcm93XCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJiYXItbGFiZWxcIj5Db25zZXJ2YXRpdmU8L3NwYW4+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImJhci10cmFja1wiPjxkaXYgY2xhc3M9XCJiYXItZmlsbFwiIHN0eWxlPVwid2lkdGg6JHtzdGF0ZS5jb25zZXJ2YXRpdmV9JTtiYWNrZ3JvdW5kOiM1YjRiN2FcIj48L2Rpdj48L2Rpdj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImJhci12YWxcIj4ke3N0YXRlLmNvbnNlcnZhdGl2ZX0lPC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImJhci1yb3dcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImJhci1sYWJlbFwiPkxpYmVyYWw8L3NwYW4+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImJhci10cmFja1wiPjxkaXYgY2xhc3M9XCJiYXItZmlsbFwiIHN0eWxlPVwid2lkdGg6JHtzdGF0ZS5saWJlcmFsfSU7YmFja2dyb3VuZDojYzg4YTFlXCI+PC9kaXY+PC9kaXY+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJiYXItdmFsXCI+JHtzdGF0ZS5saWJlcmFsfSU8L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiYmFyLXJvd1wiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYmFyLWxhYmVsXCI+TmF0aW9uYWxpc3Q8L3NwYW4+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImJhci10cmFja1wiPjxkaXYgY2xhc3M9XCJiYXItZmlsbFwiIHN0eWxlPVwid2lkdGg6JHtzdGF0ZS5uYXRpb25hbGlzdH0lO2JhY2tncm91bmQ6I2MyNDEzNlwiPjwvZGl2PjwvZGl2PlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYmFyLXZhbFwiPiR7c3RhdGUubmF0aW9uYWxpc3R9JTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cblxuICAgICAgPGRpdiBjbGFzcz1cIm1pbmktc3RhdHNcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1pbmktc3RhdC1ib3hcIj48ZGl2IGNsYXNzPVwia1wiPlBvbGl0aWNhbCBGcmVlZG9tPC9kaXY+PGRpdiBjbGFzcz1cInZcIj4ke01hdGgucm91bmQoc3RhdGUuZnJlZWRvbSl9JTwvZGl2PjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWluaS1zdGF0LWJveFwiPjxkaXYgY2xhc3M9XCJrXCI+RWNvbm9taWMgR3Jvd3RoPC9kaXY+PGRpdiBjbGFzcz1cInZcIj4ke01hdGgucm91bmQoc3RhdGUuZWNvbm9teSl9JTwvZGl2PjwvZGl2PlxuICAgICAgPC9kaXY+XG5cbiAgICAgIDxkaXY+XG4gICAgICAgIDxoMyBjbGFzcz1cImRvc3NpZXItc2VjdGlvbi10aXRsZVwiPkRlcGxveSBBbmFseXN0IFRvb2w8L2gzPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidG9vbC1saXN0XCI+JHt0b29sc0h0bWx9PC9kaXY+XG4gICAgICA8L2Rpdj5cblxuICAgICAgPGRpdj5cbiAgICAgICAgPGgzIGNsYXNzPVwiZG9zc2llci1zZWN0aW9uLXRpdGxlXCI+SGlzdG9yaWNhbCBHdWlkZTwvaDM+XG4gICAgICAgIDxwIGNsYXNzPVwiZG9zc2llci1wcm9zZVwiPiR7ZGVmLnN1bW1hcnl9ICR7ZGVmLmVyYU5vdGV9PC9wPlxuICAgICAgPC9kaXY+XG5cbiAgICAgIDxkaXY+XG4gICAgICAgIDxoMyBjbGFzcz1cImRvc3NpZXItc2VjdGlvbi10aXRsZVwiPktleSBUZXJtczwvaDM+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0ZXJtLWNhcmRzXCI+JHt0ZXJtc0h0bWx9PC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy5kb3NzaWVyQm9keS5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtdG9vbF0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgdG9vbElkID0gYnRuLmdldEF0dHJpYnV0ZSgnZGF0YS10b29sJykgYXMgVG9vbElkO1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuc2ltLmRlcGxveVRvb2wocmVnaW9uSWQsIHRvb2xJZCk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEF0bGFzQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEF0bGFzUmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlcmVyJztcbmltcG9ydCB7IEF0bGFzU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBBdGxhc1VJIH0gZnJvbSAnLi91aSc7XG5pbXBvcnQgdHlwZSB7IEdhbWVIYW5kbGUgfSBmcm9tICcuL3R5cGVzJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3IgYnVuZGxlZCBPRkwgZm9udHMgYmVmb3JlIHJlbmRlcmluZyBjYW52YXMgbGFiZWxzXG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgZ3JhY2VmdWxseSBpZiBmb250cyBBUEkgcmVqZWN0c1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhdGxhcy1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudCB8IG51bGw7XG4gIGlmICghY2FudmFzKSB0aHJvdyBuZXcgRXJyb3IoJ01pc3NpbmcgI2F0bGFzLWNhbnZhcyBlbGVtZW50Jyk7XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgQXRsYXNBdWRpbygpO1xuICB2b2lkIGF1ZGlvLmluaXQoKTtcblxuICBsZXQgdWk6IEF0bGFzVUkgfCBudWxsID0gbnVsbDtcbiAgY29uc3Qgc2ltID0gbmV3IEF0bGFzU2ltdWxhdGlvbih7XG4gICAgb25TZng6IChrZXkpID0+IGF1ZGlvLnBsYXkoa2V5KSxcbiAgICBvblRvYXN0OiAobXNnKSA9PiB1aT8uc2hvd1RvYXN0KG1zZyksXG4gICAgb25TdGF0ZUNoYW5nZTogKCkgPT4gdWk/LnN5bmMoKSxcbiAgfSk7XG5cbiAgY29uc3QgcmVuZGVyZXIgPSBuZXcgQXRsYXNSZW5kZXJlcihjYW52YXMpO1xuICByZW5kZXJlci5yZXNpemUoKTtcbiAgdWkgPSBuZXcgQXRsYXNVSShzaW0sIGF1ZGlvKTtcblxuICAvLyBQb2ludGVyICYgdG91Y2ggbWFwIHNlbGVjdGlvblxuICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICAgIGlmIChzaW0uc2NyZWVuICE9PSAncGxheWluZycpIHtcbiAgICAgIHJlbmRlcmVyLnNldEhvdmVyZWQobnVsbCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHJlbmRlcmVyLnNldEhvdmVyZWQocmVuZGVyZXIuaGl0VGVzdChlLmNsaWVudFgsIGUuY2xpZW50WSkpO1xuICB9KTtcblxuICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgaWYgKHNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCBzaW0uYWN0aXZlUG9wdXApIHJldHVybjtcbiAgICBjb25zdCBoaXQgPSByZW5kZXJlci5oaXRUZXN0KGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICBzaW0uc2VsZWN0UmVnaW9uKGhpdCk7XG4gIH0pO1xuXG4gIC8vIEtleWJvYXJkIHNob3J0Y3V0cyBmb3IgZGVza3RvcCBwbGF5ZXJzXG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICBpZiAoc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBzaW0uc3RhcnRHYW1lKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChzaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIGlmIChlLmtleSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgIGlmIChzaW0uYWN0aXZlUG9wdXApIHNpbS5kaXNtaXNzUG9wdXAoKTtcbiAgICAgIGVsc2UgaWYgKHNpbS5zZWxlY3RlZFJlZ2lvbikgc2ltLnNlbGVjdFJlZ2lvbihudWxsKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnICcpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBzaW0udG9nZ2xlUGxheSgpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdFbnRlcicpIHtcbiAgICAgIGlmIChzaW0uYWN0aXZlUG9wdXApIHNpbS5kaXNtaXNzUG9wdXAoKTtcbiAgICAgIGVsc2Uge1xuICAgICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBzaW0uc3RlcFllYXIoKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdtJykge1xuICAgICAgYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdWk/LnN5bmMoKTtcbiAgICB9XG4gIH0pO1xuXG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiByZW5kZXJlci5yZXNpemUoKSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyBhbmQgaW5zcGVjdGlvblxuICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgY29uc3QgcyA9IHNpbS5nZXRTbmFwc2hvdCgpO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuOiBzLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IHMuc2NvcmUsXG4gICAgICAgIHllYXI6IHMueWVhcixcbiAgICAgICAgbGl2ZXM6IE1hdGgubWF4KDAsIE1hdGgucm91bmQocy5hdmdGcmVlZG9tIC8gMjApKSxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgaW5mbHVlbmNlOiBzLmluZmx1ZW5jZSxcbiAgICAgICAgICByZWZvcm1Hb2FsWWVhcnM6IHMucmVmb3JtR29hbFllYXJzLFxuICAgICAgICAgIHJlZm9ybWVkVGFyZ2V0Q291bnQ6IHMucmVmb3JtZWRUYXJnZXRDb3VudCxcbiAgICAgICAgICBhdmdGcmVlZG9tOiBzLmF2Z0ZyZWVkb20sXG4gICAgICAgICAgYXZnRWNvbm9teTogcy5hdmdFY29ub215LFxuICAgICAgICB9LFxuICAgICAgICBzZWxlY3RlZFJlZ2lvbjogcy5zZWxlY3RlZFJlZ2lvbixcbiAgICAgICAgdHV0b3JpYWxTdGVwOiBzLnR1dG9yaWFsU3RlcCxcbiAgICAgICAgb3V0Y29tZTogcy5vdXRjb21lLFxuICAgICAgfTtcbiAgICB9LFxuICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgc2ltLnNpbShzZWNvbmRzKTtcbiAgICAgIHJlbmRlcmVyLnJlbmRlcihzaW0sIDApO1xuICAgICAgdWk/LnN5bmMoKTtcbiAgICB9LFxuICAgIHBhdXNlOiAoKSA9PiBzaW0uc2V0UGxheWluZyhmYWxzZSksXG4gICAgcmVzdW1lOiAoKSA9PiBzaW0uc2V0UGxheWluZyh0cnVlKSxcbiAgICBzZWxlY3RSZWdpb246IChpZCkgPT4gc2ltLnNlbGVjdFJlZ2lvbihpZCksXG4gICAgZGVwbG95VG9vbDogKHJlZ2lvbklkLCB0b29sSWQpID0+IHNpbS5kZXBsb3lUb29sKHJlZ2lvbklkLCB0b29sSWQpLFxuICAgIHN0ZXBZZWFyOiAoKSA9PiBzaW0uc3RlcFllYXIoKSxcbiAgfTtcbiAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG5cbiAgLy8gTWFpbiA2MGZwcyBhbmltYXRpb24gbG9vcFxuICBsZXQgbGFzdFRpbWUgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgY29uc3QgZnJhbWUgPSAobm93OiBudW1iZXIpID0+IHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKChub3cgLSBsYXN0VGltZSkgLyAxMDAwLCAwLjEpO1xuICAgIGxhc3RUaW1lID0gbm93O1xuICAgIHNpbS51cGRhdGUoZHQpO1xuICAgIHJlbmRlcmVyLnJlbmRlcihzaW0sIGR0KTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoZnJhbWUpO1xuICB9O1xuICByZXF1ZXN0QW5pbWF0aW9uRnJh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QUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsTUFDbkI7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sU0FBUztBQUFBLFFBQ1AsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxHQUFHO0FBQUEsUUFDaEIsRUFBRSxHQUFHLEtBQUssR0FBRyxHQUFHO0FBQUEsUUFDaEIsRUFBRSxHQUFHLEtBQUssR0FBRyxHQUFHO0FBQUEsUUFDaEIsRUFBRSxHQUFHLEtBQUssR0FBRyxHQUFHO0FBQUEsUUFDaEIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsTUFDbkI7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sU0FBUztBQUFBLFFBQ1AsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsTUFDbkI7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sU0FBUztBQUFBLFFBQ1AsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsTUFDbkI7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sU0FBUztBQUFBLFFBQ1AsRUFBRSxHQUFHLElBQUksR0FBRyxJQUFJO0FBQUEsUUFDaEIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLElBQUksR0FBRyxJQUFJO0FBQUEsTUFDbEI7QUFBQSxJQUNGO0FBQUEsRUFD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Q04sU0FBUztBQUFBLE1BQ1QsaUJBQWlCO0FBQUEsTUFDakIsVUFBVTtBQUFBO0FBQUEsUUFFUjtBQUFBLFVBQ0UsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsVUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsVUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsVUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsVUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsVUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsVUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsVUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsVUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsVUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsVUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsVUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsVUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsVUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsVUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsVUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDbkI7QUFBQTtBQUFBLFFBRUE7QUFBQSxVQUNFLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFVBQ2pCLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFVBQ2pCLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFVBQ2pCLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFFBQ25CO0FBQUE7QUFBQSxRQUVBO0FBQUEsVUFDRSxFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxVQUNqQixFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFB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
